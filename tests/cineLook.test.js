// The look rig and its measurements (src/cinema/cineLook.js, cineLookMetrics.js; film/guides/CINEMATIC_LOOK.md),
// checked against what a viewer sees: where the lights stand round the subject for any camera (geometry worked here
// with three.js vectors), which lights are warm and which cool (hue, computed here), the lens against the optics of
// cineLens.js, and the frame measurements against synthetic frames with known contents and against the numbers
// measured on the reference (outputs/references/pillager-invasion, film/scripts/measure-look.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { LOOKS, createLookRig, lightDirection, lookLens, shotSize, blurBySize, withLook, mixLooks, softenMetals, lookShade, lookBox, edgeBand, skinTone, shadowBox, naturalLight, aroundSubject, sourceBehind, NATURAL_TIMES, LOOK_ASSUMES } from '../src/cinema/cineLook.js';
import { frameStats, sharpness, acutance, rimStats, separation, offShare, deltaE, judgeLook, roughness, edgeTeeth } from '../src/cinema/cineLookMetrics.js';
import { softShadowKernel } from '../src/cinema/cineRender.js';
import { apertureRadius, blurDiameterPx } from '../src/cinema/cineLens.js';

const DEG = 180 / Math.PI;
/** A stage with no WebGL: enough for the rig to place its lights (env: 0 skips the environment map, which needs a GPU). */
function fakeStage(world) {
  const scene = new T.Scene(); scene.fog = new T.Fog(0xffffff, 10, 100);
  const sun = new T.DirectionalLight(), hemi = new T.HemisphereLight(), camera = new T.PerspectiveCamera(36, 16 / 9, .1, 600);
  scene.add(sun, sun.target, hemi);
  return { scene, sun, hemi, camera, renderer: { toneMappingExposure: 1 }, world };
}
/** What the rig sets of the cinematic renderer (cineRender.js): its bloom and its settings. */
const fakeCine = () => ({ bloom: { strength: .32, radius: .55, threshold: .95 }, settings: { saturation: 1.04, contrast: 1.03, sunAngle: .012, shafts: 1, shaftDensity: .005, shaftG: .6, shaftDistance: 60, shaftStart: 0, lift: [0, 0, 0], gain: [1, 1, 1], grain: .022, lensFill: .5 } });
/** Luminance of a linear colour. */
const lum = c => .2126 * c.r + .7152 * c.g + .0722 * c.b;
/** The light (luminance) that falls on a plane at `at` whose normal is `n`, from the lights as they stand on the stage:
 *  the sun and the rig's lamps by Lambert's cosine and the inverse square, the hemisphere by three.js's rule (ground to
 *  sky by the normal's height). The rim is left out unless asked for: it is the edge, not the modelling. */
function irradiance(stage, rig, at, n, { rim = false } = {}) {
  const to = p => new T.Vector3().subVectors(p, at).normalize();
  let e = stage.sun.intensity * lum(stage.sun.color) * Math.max(0, n.dot(to(stage.sun.position)));
  for (const l of [rig.fill, rig.bounce, ...(rim ? [rig.rim] : [])]) e += l.intensity / l.position.distanceToSquared(at) * lum(l.color) * Math.max(0, n.dot(to(l.position)));
  const w = .5 + .5 * n.y;
  return e + stage.hemi.intensity * (lum(stage.hemi.color) * w + lum(stage.hemi.groundColor) * (1 - w));
}
/** Display brightness (Rec.709 luma of the sRGB values) of a colour as a look writes it. */
const lumaOf = hex => { const n = parseInt(hex.slice(1), 16); return (.2126 * (n >> 16) + .7152 * (n >> 8 & 255) + .0722 * (n & 255)) / 255; };
/** A light's height above the horizon as seen from the subject, in degrees. */
const elevation = (subject, lightPos) => { const d = new T.Vector3().subVectors(lightPos, subject); return Math.asin(d.y / d.length()) * DEG; };
const noEnv = look => withLook(look, { env: 0 });
/** The looks that stage a light of their own (a rim behind the shoulder, an edge on the outline). `natural` stages none: it
 *  films the light of the scene, and has an edge only where a declared source stands behind the subject (its tests are at the end). */
const STAGED = Object.keys(LOOKS).filter(n => !LOOKS[n].natural);
/** The angle at the subject, seen from above, between the way to the camera and the way to a light: 0° the light is
 *  at the lens, 180° it is straight behind the subject. Signed: positive on the camera's right. */
function roundFromLens(camera, subject, lightPos) {
  const toCam = new T.Vector3().subVectors(camera, subject).setY(0).normalize(), toLight = new T.Vector3().subVectors(lightPos, subject).setY(0).normalize();
  const right = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), toCam); // the camera's right as it looks at the subject
  return Math.atan2(toLight.dot(right), toLight.dot(toCam)) * DEG;
}
/** The hue of '#rrggbb' in degrees, by the textbook formula. */
function hueOf(hex) {
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255, mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
  if (!d) return 0;
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}
const CAMERAS = Array.from({ length: 24 }, (_, i) => { const a = i * 15 / DEG, r = 2 + (i * 7 % 11); return new T.Vector3(3 + Math.sin(a) * r, 4 + (i % 5) * .7, -2 + Math.cos(a) * r); });
const SUBJECT = new T.Vector3(3, 4.7, -2);

test('the rim light stands behind and to the side of the subject for every camera position, every look', () => {
  for (const name of STAGED) for (const cam of CAMERAS) {
    const stage = fakeStage(), rig = createLookRig(stage, { install: false });
    stage.camera.position.copy(cam);
    rig.apply(noEnv(LOOKS[name]), { subject: SUBJECT });
    const round = Math.abs(roundFromLens(cam, SUBJECT, rig.rim.position));
    // A face of a box figure is lit when the light is less than 90° from its normal. More than 95° round from the lens,
    // the rim never lights a face turned to the lens (normal 0°). A head seen three-quarter shows a side whose normal
    // is 30° to 60° round: to light every such side the rim must be within 90° of 30°, so no further round than 120°;
    // 125° is allowed, where a side at 35° is the least it reaches. A light straight behind (150°, round 1) lit no face
    // the lens could see on a figure looked at from below, and the rim was only on the tops of helmets.
    assert.ok(round > 95 && round <= 125, `${name}: rim ${round.toFixed(0)}° round from the lens at camera ${cam.toArray().map(v => v.toFixed(1))}`);
    assert.ok(rig.rim.position.y > SUBJECT.y, `${name}: the rim comes from above the subject's head`);
    assert.ok(rig.rim.intensity > 0);
    // and it follows the subject: its target is the subject
    assert.ok(rig.rim.target.position.distanceTo(SUBJECT) < 1e-6);
  }
});

test('the fill stays near the lens on the side away from the key, and the rim on the side away from the key', () => {
  for (const name of Object.keys(LOOKS)) for (const side of [-1, 1]) for (const cam of CAMERAS.slice(0, 8)) {
    const stage = fakeStage(), rig = createLookRig(stage, { install: false });
    stage.camera.position.copy(cam);
    rig.apply(noEnv(LOOKS[name]), { subject: SUBJECT, side });
    const key = roundFromLens(cam, SUBJECT, stage.sun.position), fill = roundFromLens(cam, SUBJECT, rig.fill.position), rim = roundFromLens(cam, SUBJECT, rig.rim.position);
    assert.equal(Math.sign(key), side, `${name}: the key is on the side the shot asked for`);
    assert.equal(Math.sign(fill), -side, `${name}: the fill is across the lens from the key`);
    assert.ok(Math.abs(fill) < 60, `${name}: the fill is a front light (${fill.toFixed(0)}°): it must reach the face the lens sees`);
    assert.equal(Math.sign(rim), -side, `${name}: the rim edges the side the key leaves dark`);
  }
});

test('the fill and the rim are lamps on the subject: full strength there, a small part of it on the ground far behind', () => {
  // inverse-square light from a point: irradiance = candela / distance²
  const lit = (light, at) => light.intensity / light.position.distanceToSquared(at);
  for (const name of Object.keys(LOOKS)) for (const cam of [new T.Vector3(3, 4.5, 1), new T.Vector3(9, 5, 6), new T.Vector3(-9, 4, -14)]) {
    const stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.copy(cam);
    rig.apply(noEnv(LOOKS[name]), { subject: SUBJECT });
    assert.ok(Math.abs(lit(rig.fill, SUBJECT) - LOOKS[name].fill.intensity) < 1e-6, `${name}: the subject gets the look's fill`);
    assert.ok(Math.abs(lit(rig.rim, SUBJECT) - LOOKS[name].rim.intensity) < 1e-6, `${name}: the subject gets the look's rim`);
    // a cliff 30 blocks behind the subject, away from the lens: the fill must not light it like a second sun
    const behind = SUBJECT.clone().add(new T.Vector3().subVectors(SUBJECT, cam).setY(0).normalize().multiplyScalar(30));
    assert.ok(lit(rig.fill, behind) < .2 * LOOKS[name].fill.intensity, `${name}: ${(lit(rig.fill, behind) / LOOKS[name].fill.intensity * 100).toFixed(0)}% of the fill reaches 30 blocks behind`);
    // a group standing 2 blocks to each side of the subject is lit within a quarter of it
    const beside = SUBJECT.clone().add(new T.Vector3(2, 0, 0));
    assert.ok(Math.abs(lit(rig.fill, beside) / LOOKS[name].fill.intensity - 1) < .4, `${name}: even across a group`);
  }
  // a crowd across a field asks for suns instead: local: false
  const stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.set(3, 4.5, 6);
  rig.apply(noEnv(LOOKS.goldenHour), { subject: SUBJECT, local: false });
  const far = SUBJECT.clone().add(new T.Vector3(0, 0, -30));
  assert.ok(lit(rig.rim, far) > .8 * LOOKS.goldenHour.rim.intensity);
});

test('every look sets a warm light against a cool one', () => {
  // warm: reds through yellows and the pinks next to red (hue under 70° or over 320°); cool: cyan through violet (150°-290°)
  const warm = h => h < 70 || h > 320, cool = h => h > 150 && h < 290;
  for (const [name, look] of Object.entries(LOOKS)) {
    const k = hueOf(look.key.color), f = hueOf(look.fill.color);
    assert.ok(warm(k), `${name}: the key (${look.key.color}, hue ${k.toFixed(0)}°) is warm`);
    assert.ok(cool(f), `${name}: the fill (${look.fill.color}, hue ${f.toFixed(0)}°) is cool`);
    assert.ok(look.fill.intensity < look.key.intensity, `${name}: the fill is weaker than the key`);
  }
  // the fill is what a face in shadow is lit by: it stays between blue and violet (200°-270°) and pale (HSV saturation
  // under 0.45), so skin under it is dusky, not grey-green. A teal fill (hue 187°, saturation 0.6) on the fire look made
  // a stone-grey face in round 1; teal and magenta belong in the sky, the haze and the rim.
  const satOf = hex => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255], mx = Math.max(...c); return mx ? (mx - Math.min(...c)) / mx : 0; };
  for (const [name, look] of Object.entries(LOOKS)) {
    const h = hueOf(look.fill.color), sat = satOf(look.fill.color);
    assert.ok(h >= 200 && h <= 270, `${name}: fill hue ${h.toFixed(0)}°`);
    assert.ok(sat <= .45, `${name}: fill saturation ${sat.toFixed(2)}`);
  }
  // the looks whose light is behind (fire, night) are lit from behind the subject: the key itself is a back light
  for (const name of ['backlitFire', 'blueNight', 'overcastBattle']) assert.ok(LOOKS[name].key.az > 120, `${name}: key at ${LOOKS[name].key.az}°`);
  // by day and at dusk the key is in front, off to a side: neither flat on the lens nor behind
  for (const name of ['neutral', 'goldenHour', 'pinkDusk']) assert.ok(LOOKS[name].key.az >= 30 && LOOKS[name].key.az <= 75, name);
});

test('the key is moved until it reaches the subject when something stands in its way', () => {
  // a ridge 7 blocks west of the subject, 10 high: a low key from the west is blocked by it
  const wall = { getVoxel: (x, y, z) => (x === -4 && y >= 0 && y < 10 && z > -30 && z < 30 ? 1 : 0) };
  const clear = (sub, pos) => { const d = new T.Vector3().subVectors(pos, sub).normalize(); for (let s = 1.2; s < 44; s += .25) { const p = sub.clone().addScaledVector(d, s); if (wall.getVoxel(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z))) return false; } return true; };
  const sub = new T.Vector3(3, 4.7, -2), cam = new T.Vector3(3, 4.5, 6), look = noEnv(withLook(LOOKS.goldenHour, { key: { az: 90, el: 15 } })); // key due west of a camera to the south
  const open = fakeStage(), rigOpen = createLookRig(open, { install: false }); open.camera.position.copy(cam);
  rigOpen.apply(look, { subject: sub, side: -1 });
  assert.ok(!clear(sub, open.sun.position), 'the test is set up so the look’s own key direction passes through the wall');
  const stage = fakeStage(wall), rig = createLookRig(stage, { install: false }); stage.camera.position.copy(cam);
  rig.apply(look, { subject: sub, side: -1 });
  assert.ok(clear(sub, stage.sun.position), 'with the wall in the world, the key is raised or swung clear of it');
  assert.equal(Math.sign(roundFromLens(cam, sub, stage.sun.position)), -1, 'and stays on its side');
  // inside one shot (the same memo) the answer is kept even when the subject moves, so the light does not jump
  const shot = {}; rig.apply(look, { subject: sub, side: -1, memo: shot }); const first = rig.current.keyNudge;
  rig.apply(look, { subject: new T.Vector3(40, 4.7, -2), side: -1, memo: shot });
  assert.deepEqual(rig.current.keyNudge, first);
});

test('a figure is modelled: the plane toward the key is several times the plane away from it, and the plane toward the lens falls off', () => {
  // The reference's face: lit cheek 1.7 times the shade cheek on screen, which is about 3 to 1 in light (2.2 gamma); its
  // armour 3.8 to 1 on screen, about 17 to 1 in light. Round 1's looks (ambient 1.0, fill 0.75 thirty degrees off the
  // lens, a key of 3.4) gave 1.3 to 1 between the key's plane and the lens's, and every plane of a figure read alike.
  const cam = new T.Vector3(3, 4.7, 6), level = v => v.setY(0).normalize();
  for (const name of ['neutral', 'goldenHour', 'pinkDusk']) {
    const stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.copy(cam);
    rig.apply(noEnv(LOOKS[name]), { subject: SUBJECT });
    const toKey = level(new T.Vector3().subVectors(stage.sun.position, SUBJECT)), toLens = level(new T.Vector3().subVectors(cam, SUBJECT));
    const lit = irradiance(stage, rig, SUBJECT, toKey), away = irradiance(stage, rig, SUBJECT, toKey.clone().negate()), front = irradiance(stage, rig, SUBJECT, toLens);
    assert.ok(lit / away >= 6, `${name}: the plane toward the key is ${(lit / away).toFixed(1)} times the plane away from it (at least 6)`);
    assert.ok(front / lit <= .62, `${name}: the plane toward the lens gets ${(front / lit).toFixed(2)} of the key's plane (at most 0.62)`);
    assert.ok(LOOKS[name].fill.intensity <= LOOKS[name].key.intensity / 6, `${name}: the fill is a sixth of the key or less`);
  }
});

test('night is dark: its sky, its fill, and what a figure turned to the lens gets', () => {
  const N = LOOKS.blueNight;
  // the reference's night sky is 0.15 with its top rows at 0.05-0.07
  assert.ok(lumaOf(N.sky.zenith) < .08 && lumaOf(N.sky.mid) < .16, `sky ${lumaOf(N.sky.zenith).toFixed(2)} / ${lumaOf(N.sky.mid).toFixed(2)}`);
  assert.ok(N.fill.intensity <= N.key.intensity / 3, 'the fill is under a third of the warm light behind');
  // a figure's front at night against a figure's lit side at golden hour, through each look's exposure: the reference's
  // night figures are 0.10 where its day faces are 0.45, which is under a twentieth in light; a quarter is the limit
  const cam = new T.Vector3(3, 4.7, 6), level = v => v.setY(0).normalize(), toLens = level(new T.Vector3().subVectors(cam, SUBJECT));
  const night = fakeStage(), rigN = createLookRig(night, { install: false }); night.camera.position.copy(cam); rigN.apply(noEnv(N), { subject: SUBJECT });
  const day = fakeStage(), rigD = createLookRig(day, { install: false }); day.camera.position.copy(cam); rigD.apply(noEnv(LOOKS.goldenHour), { subject: SUBJECT });
  const front = irradiance(night, rigN, SUBJECT, toLens) * night.renderer.toneMappingExposure;
  const lit = irradiance(day, rigD, SUBJECT, level(new T.Vector3().subVectors(day.sun.position, SUBJECT))) * day.renderer.toneMappingExposure;
  assert.ok(front / lit <= .25, `a night figure's front gets ${(front / lit).toFixed(2)} of a day figure's lit side`);
  // and the sky the rig shows is the look's
  assert.equal(rigN.sky.material.uniforms.zenith.value.getHexString(), N.sky.zenith.slice(1));
});

test('a look reaches the sun and the renderer: the key’s colour, the bloom, the grade', () => {
  for (const name of Object.keys(LOOKS)) {
    const stage = fakeStage(), cine = stage.cineRenderer = fakeCine(), rig = createLookRig(stage, { install: false }); stage.camera.position.set(3, 4.5, 6);
    const look = LOOKS[name]; rig.apply(noEnv(look), { subject: SUBJECT });
    assert.equal('#' + stage.sun.color.getHexString(), look.key.color, `${name}: the sun has the key's colour`);
    assert.equal(stage.sun.intensity, look.key.intensity);
    assert.deepEqual({ strength: cine.bloom.strength, radius: cine.bloom.radius, threshold: cine.bloom.threshold }, look.bloom, `${name}: bloom`);
    assert.equal(cine.settings.saturation, look.grade.saturation); assert.equal(cine.settings.contrast, look.grade.contrast);
    assert.deepEqual(cine.settings.lift, look.grade.lift); assert.deepEqual(cine.settings.gain, look.grade.gain);
    assert.equal(stage.renderer.toneMappingExposure, look.exposure);
  }
});

test('figures take the look by themselves: the shader is added on first sight, set by a look, and neutral without one', () => {
  // three's own standard shader must still hold the three places the figures' shading is written into
  const shader = { uniforms: {}, vertexShader: T.ShaderLib.standard.vertexShader, fragmentShader: T.ShaderLib.standard.fragmentShader };
  const probe = new T.MeshStandardMaterial(), U = { lookRimK: { value: 0 } };
  // (the ramp runs across the figure a vertex is nearest to: the rig hands the shader the figures' middles)
  assert.equal(lookShade(probe, U), true); assert.equal(lookShade(probe, U), false, 'once');
  probe.onBeforeCompile(shader);
  assert.ok(shader.vertexShader.includes('vLookRamp = dot(') && shader.vertexShader.includes('vLookEdge = dot('), 'the ramp and the edge are computed in the vertex shader');
  for (const piece of ['exp(lookRampG', 'lookSpecCap / (lookSpecCap +', 'mix(vLookEdge, abs(vLookEdge), lookEdgeBoth)', 'lookShadeTint', 'lookRimK * lookW']) assert.ok(shader.fragmentShader.includes(piece), `the fragment shader has "${piece}"`);
  assert.equal(shader.uniforms.lookRimK, U.lookRimK, 'the rig’s uniforms are the shader’s');
  assert.equal(lookShade(new T.MeshBasicMaterial(), U), false, 'a glowing gem is left alone');
  // a figure (anything with a head) in the scene is prepared by the rig's own frame(), with no call from the film
  const stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.set(3, 4.5, 6);
  const helmet = new T.MeshStandardMaterial({ roughness: .26, metalness: .88 }), figure = new T.Group(); figure.head = new T.Object3D(); figure.add(figure.head, new T.Mesh(new T.BoxGeometry(), helmet));
  figure.position.copy(SUBJECT); stage.scene.add(figure); figure.updateMatrixWorld(true);
  // and so is a figure the shot does not name (the helmet that burnt white in another film was nobody's subject)
  const other = new T.MeshStandardMaterial({ roughness: .3, metalness: .8 }), bystander = new T.Group(); bystander.head = new T.Object3D(); bystander.add(bystander.head, new T.Mesh(new T.BoxGeometry(), other)); stage.scene.add(bystander);
  const shot = { at: 0, name: 'x', cam: () => ({ pos: stage.camera.position.clone(), look: SUBJECT.clone(), fov: 30 }), look: { name: 'goldenHour', subject: figure, env: 0 } };
  rig.frame(0, shot, shot.cam());
  assert.equal(helmet.userData.lookShade, true, 'the helmet has the look’s shader');
  assert.equal(other.userData.lookShade, true, 'and so has the bystander’s');
  assert.equal(rig.shade.lookCount.value, 2, 'the ramp knows both figures');
  assert.ok(rig.shade.lookCenters.value[0].distanceTo(figure.head.getWorldPosition(new T.Vector3())) < 1e-6 || rig.shade.lookCenters.value[1].distanceTo(figure.head.getWorldPosition(new T.Vector3())) < 1e-6);
  assert.equal(helmet.roughness, .26, 'and is still polished metal'); assert.equal(helmet.metalness, .88);
  // under a look a mirror highlight is capped below white, the edge is on, a front key ramps the planes
  assert.ok(rig.shade.lookSpecCap.value <= 1, `cap ${rig.shade.lookSpecCap.value}`); assert.ok(rig.shade.lookRimK.value > .3); assert.ok(rig.shade.lookRampG.value > .3);
  // the probe's second frame, without the rim: no rim lamp, no edge
  rig.mute.rim = true; rig.frame(0, shot, shot.cam()); assert.equal(rig.rim.intensity, 0); assert.equal(rig.shade.lookRimK.value, 0); rig.mute.rim = false;
  // with no look the figure draws as it always did
  rig.frame(0, { at: 0, name: 'plain', cam: shot.cam }, shot.cam());
  assert.equal(rig.shade.lookRimK.value, 0); assert.equal(rig.shade.lookRampG.value, 0); assert.ok(rig.shade.lookSpecCap.value >= 1e5); assert.equal(rig.bounce.intensity, 0);
});

test('the rim goes to the side the shot says the lens sees of the head; by default the side away from the key', () => {
  const cam = new T.Vector3(3, 4.5, 6);
  for (const [side, rimSide, want] of [[1, undefined, -1], [-1, undefined, 1], [1, 1, 1], [-1, -1, -1]]) {
    const stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.copy(cam);
    const a = new T.Object3D(); a.position.copy(SUBJECT); a.updateMatrixWorld(true);
    const shot = { at: 0, name: 'x', cam: () => ({ pos: cam.clone(), look: SUBJECT.clone(), fov: 30 }), look: { name: 'goldenHour', subject: a, side, ...(rimSide ? { rimSide } : {}), env: 0 } };
    rig.frame(0, shot, shot.cam());
    assert.equal(Math.sign(roundFromLens(cam, SUBJECT, rig.rim.position)), want, `side ${side}, rimSide ${rimSide}: the rim lamp`);
    // and the edge the figures' shader adds runs toward the same side: its direction, level, has that sign across the lens
    const right = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), new T.Vector3().subVectors(cam, SUBJECT).setY(0).normalize());
    assert.equal(Math.sign(rig.shade.lookRimXZ.value.x * right.x + rig.shade.lookRimXZ.value.y * right.z), want, 'the edge');
    assert.equal(Math.sign(roundFromLens(cam, SUBJECT, stage.sun.position)), side, 'the key keeps its side');
    assert.equal(rig.shade.lookEdgeBoth.value, 0, 'a key in front: one edge, on the rim’s side');
    const tint = rig.shade.lookShadeTint.value; assert.ok(tint.b > tint.r + .2, 'the shade side goes toward the cool fill');
  }
  // a light from behind edges both outlines: the edge runs across the lens, to both sides
  for (const name of ['backlitFire', 'blueNight', 'overcastBattle']) {
    const stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.copy(cam);
    const a = new T.Object3D(); a.position.copy(SUBJECT); a.updateMatrixWorld(true);
    const shot = { at: 0, name: 'x', cam: () => ({ pos: cam.clone(), look: SUBJECT.clone(), fov: 30 }), look: { name, subject: a, env: 0 } };
    rig.frame(0, shot, shot.cam());
    const toLens = new T.Vector3().subVectors(cam, SUBJECT).setY(0).normalize();
    assert.equal(rig.shade.lookEdgeBoth.value, 1, name + ': both outlines');
    assert.ok(Math.abs(rig.shade.lookRimXZ.value.x * toLens.x + rig.shade.lookRimXZ.value.y * toLens.z) < 1e-6, name + ': the edge runs across the lens');
    assert.equal(rig.shade.lookRimK.value, LOOKS[name].key.edge, name + ': and its strength is the look’s key.edge');
  }
});

test('one figure is focused on its face, not on the middle of its head', () => {
  // a head 0.5 blocks deep whose face looks at a lens 2.5 blocks away: the face is a quarter of a block nearer than the
  // head's middle, and a lens that blurs infinity by 40 px blurs a point that much nearer than the focus by 40 * 0.25 / 2.25 = 4.4 px
  const a = new T.Object3D(); a.head = new T.Object3D(); a.head.position.y = 1.5; a.add(a.head); a.rotation.y = Math.PI; a.updateMatrixWorld(true); // faces +z
  const cam = new T.Vector3(0, 1.8, 2.5), stage = fakeStage(), rig = createLookRig(stage, { install: false });
  const [s] = rig.shots([{ at: 0, name: 'close', cam: () => ({ pos: cam.clone(), look: new T.Vector3(0, 1.8, 0), fov: 30 }), look: { name: 'goldenHour', subject: a, env: 0 } }]);
  const c = s.cam(0, 0), head = a.head.getWorldPosition(new T.Vector3());
  assert.ok(c.lens.focus.z - head.z >= .2 && c.lens.focus.z - head.z <= .35, `focus ${(c.lens.focus.z - head.z).toFixed(2)} blocks in front of the head's middle`);
  assert.ok(Math.abs(c.lens.focus.x - head.x) < .01);
});

test('a backlight is raised over what stands close behind the subject, and is not hidden by mountains beyond its reach', () => {
  const sub = new T.Vector3(3, 4.7, -2), cam = new T.Vector3(3, 4.5, 6); // the lens is south of the subject: behind the subject is north (-z)
  const ray = (world, pos, reach) => { const d = new T.Vector3().subVectors(pos, sub).normalize(); for (let k = 1.2; k < reach; k += .25) { const p = sub.clone().addScaledVector(d, k); if (world.getVoxel(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z))) return false; } return true; };
  for (const name of ['backlitFire', 'blueNight']) {
    const look = noEnv(LOOKS[name]);
    // a wall 8 blocks behind the subject whose top is 3.3 blocks above the head: it hides any light lower than atan(3.3 / 8) = 22°
    const wall = { getVoxel: (x, y, z) => (z === -10 && y < 8 ? 1 : 0) };
    assert.ok(look.key.el < 22, `${name}: the look's own key (${look.key.el}°) is behind that wall`);
    const stage = fakeStage(wall), rig = createLookRig(stage, { install: false }); stage.camera.position.copy(cam);
    rig.apply(look, { subject: sub });
    assert.ok(ray(wall, stage.sun.position, 26), `${name}: the key clears the wall`);
    assert.ok(elevation(sub, stage.sun.position) > 22, `${name}: raised to ${elevation(sub, stage.sun.position).toFixed(0)}°`);
    assert.ok(Math.abs(roundFromLens(cam, sub, stage.sun.position)) > 120, `${name}: and is still a backlight`);
    // a mountain 40 blocks behind, 30 blocks above the head (it would hide a sun up to atan(30 / 40) = 37°): the light of
    // a fire near the figures is not a sun behind that mountain, and keeps its place
    const mountain = { getVoxel: (x, y, z) => (z < -42 && y < 35 ? 1 : 0) };
    const far = fakeStage(mountain), rigFar = createLookRig(far, { install: false }); far.camera.position.copy(cam);
    rigFar.apply(look, { subject: sub });
    assert.ok(Math.abs(elevation(sub, far.sun.position) - look.key.el) < .01, `${name}: the key stays at ${look.key.el}°`);
    assert.ok(far.sun.position.distanceTo(sub) < 40, `${name}: and its shadows begin nearer than the mountain`);
  }
});

test('haze and lit air begin beyond the subject, for every look and camera, and the film gets its renderer back', () => {
  for (const name of Object.keys(LOOKS)) for (const cam of CAMERAS.slice(0, 12)) {
    const stage = fakeStage(), cine = stage.cineRenderer = fakeCine(), before = JSON.stringify(cine);
    const rig = createLookRig(stage, { install: false }); stage.camera.position.copy(cam);
    rig.apply(noEnv(LOOKS[name]), { subject: SUBJECT });
    const d = cam.distanceTo(SUBJECT);
    // the subject is never greyed: three.js fog is nothing nearer than fog.near
    assert.ok(stage.scene.fog.near >= d, `${name}: haze from ${stage.scene.fog.near.toFixed(1)} with the subject at ${d.toFixed(1)}`);
    assert.ok(stage.scene.fog.far > stage.scene.fog.near + 10, `${name}: and it thickens over a distance`);
    // the air between the lens and the subject is clear (no veil over a face), and the air behind the subject is lit
    assert.ok(cine.settings.shaftStart > d * .5 && cine.settings.shaftStart <= d, `${name}: lit air from ${cine.settings.shaftStart.toFixed(1)}`);
    assert.ok(cine.settings.shaftDistance > d + 20, `${name}: lit air reaches behind the subject`);
    assert.ok(cine.settings.shafts > 0 || LOOKS[name].night, name + ': lit air (a night has none: its warm key in the air turned the sky violet)');
    rig.off();
    assert.equal(JSON.stringify(cine), before, `${name}: off() gives the renderer back as it was`);
    assert.equal(rig.fill.intensity, 0); assert.equal(rig.rim.intensity, 0);
  }
  // a subject that walks away from the lens: the shot pins the haze in blocks instead
  const stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.set(3, 4.5, 6);
  rig.apply(noEnv(withLook(LOOKS.overcastBattle, { haze: { from: 6.5 } })), { subject: SUBJECT });
  assert.equal(stage.scene.fog.near, 6.5);
});

test('haze.terrain is opt-in: only a look that says so marks the scene to keep its haze over the land (gameLook\'s fog leaves it alone); off() clears it', () => {
  const stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.set(3, 4.5, 6);
  rig.apply(noEnv(withLook(LOOKS.overcastBattle, { haze: { from: 6.5 } })), { subject: SUBJECT });
  assert.ok(!stage.scene.userData.keepLookFog, 'by default the game\'s fog owns the land');
  rig.apply(noEnv(withLook(LOOKS.overcastBattle, { haze: { from: 6.5, terrain: true } })), { subject: SUBJECT });
  assert.equal(stage.scene.userData.keepLookFog, true);
  rig.apply(noEnv(withLook(LOOKS.overcastBattle, { haze: { from: 6.5 } })), { subject: SUBJECT });
  assert.ok(!stage.scene.userData.keepLookFog, 'a later shot that does not ask is back to the game\'s fog');
  rig.apply(noEnv(withLook(LOOKS.overcastBattle, { haze: { terrain: true } })), { subject: SUBJECT }); rig.off();
  assert.ok(!stage.scene.userData.keepLookFog, 'off() clears it');
});

test('an empty subject ("no figure to light") is no subject: the lens focuses on what the camera looks at, never on NaN (ep3 clip 21 drew black)', () => {
  const look = SUBJECT.clone().add(new T.Vector3(0, 0, -2));
  const shot = { at: 0, name: 'empty', cam: () => ({ pos: new T.Vector3(3, 4.5, 1), look: look.clone(), fov: 30 }), look: { name: 'goldenHour', subject: [], env: 0 } };
  const stage = fakeStage(), rig = createLookRig(stage, { install: false });
  const [s] = rig.shots([shot]), c = s.cam(0, 0);
  stage.camera.position.copy(c.pos); stage.camera.fov = c.fov;
  rig.frame(0, s, c);
  const f = c.lens?.focus;
  assert.ok(f && [f.x, f.y, f.z].every(Number.isFinite), 'a finite focus point');
  assert.ok(f.distanceTo(look) < 1e-6, 'focused where the camera looks');
});

test('with the looks switched off no shot is lit by the rig, and its lens is the film’s own', () => {
  const actor = new T.Object3D(); actor.position.copy(SUBJECT);
  const shot = { at: 0, name: 'close', cam: () => ({ pos: new T.Vector3(3, 4.5, 1), look: SUBJECT.clone(), fov: 30 }), look: { name: 'goldenHour', subject: actor, env: 0 } };
  for (const enabled of [true, false]) {
    const stage = fakeStage(), rig = createLookRig(stage, { install: false, enabled });
    const [s] = rig.shots([shot]), c = s.cam(0, 0);
    stage.camera.position.copy(c.pos); stage.camera.fov = c.fov;
    rig.frame(0, s, c);
    assert.equal(rig.rim.intensity > 0, enabled); assert.equal(rig.fill.intensity > 0, enabled); assert.equal(rig.sky.visible, enabled);
    assert.equal(!!c.lens, enabled, 'the look’s lens only when the look is on');
    if (enabled) assert.ok(Math.abs(c.lens.focus.distanceTo(SUBJECT)) < 1e-6, 'focused on the subject');
  }
});

test('the look’s lens blurs the far background by the look’s amount, for any field of view and distance', () => {
  for (const [fov, dist] of [[28, 2.2], [30, 2.7], [36, 5], [40, 8], [44, 14]]) {
    const size = shotSize(fov, dist), { fstop } = lookLens(LOOKS.goldenHour, fov, dist), want = LOOKS.goldenHour.blur[size];
    // cineLens.js's own optics: the blur of a point very far away, focused at `dist`, on a 1080-high frame
    const got = blurDiameterPx(1e9, dist, apertureRadius(fov, fstop), 1 / Math.tan(fov / 2 / DEG), 1080);
    assert.ok(Math.abs(got - want) / want < .03, `fov ${fov} at ${dist} m (${size}): ${got.toFixed(1)} px, look asks ${want}`);
  }
  // framing: a head and shoulders is close, a figure is medium, a group with ground and sky is wide
  assert.equal(shotSize(30, 2.7), 'close');   // 1.45 blocks of height at the subject
  assert.equal(shotSize(36, 5), 'medium');    // 3.2
  assert.equal(shotSize(44, 12), 'wide');     // 9.7
});

test('the background blur has no step where a shot goes from close to medium to wide (episode 15 clip 1)', () => {
  const stage = fakeStage(), cine = stage.cineRenderer = fakeCine(), rig = createLookRig(stage, { install: false }), look = noEnv(LOOKS.goldenHour), far = LOOKS.goldenHour.blur.far;
  const at = d => { stage.camera.fov = 40; stage.camera.position.copy(SUBJECT).add(new T.Vector3(0, 0, d)); rig.apply(look, { subject: SUBJECT }); return cine.settings.farBlur; };
  // a push of 5 cm a picture through both borders: the far blur and the lens each change a little a picture, and only one way
  let was = at(1), lens = null;
  for (let d = 1.05; d < 10; d += .05) {
    const now = at(d), blur = blurBySize(LOOKS.goldenHour.blur, 40, d);
    assert.ok(now <= was + 1e-9 && was - now < far * .08, `at ${d.toFixed(2)} m: ${was.toFixed(1)} -> ${now.toFixed(1)} px`);
    if (lens !== null) assert.ok(Math.abs(blur - lens) < 4, `the lens at ${d.toFixed(2)} m: ${lens.toFixed(1)} -> ${blur.toFixed(1)} px`);
    was = now; lens = blur;
  }
  // away from the borders each size has its own amount, as before, and a shot that names its size keeps it at any distance
  assert.equal(at(1.5), far); assert.ok(Math.abs(at(4) - far * .4) < 1e-9); assert.equal(at(10), 0);
  stage.camera.position.copy(SUBJECT).add(new T.Vector3(0, 0, 4)); rig.apply(look, { subject: SUBJECT, size: 'close' }); assert.equal(cine.settings.farBlur, far);
});

test('polished metal on a figure is made to take a rim as colour, once, and nothing else is touched', () => {
  // a GGX highlight's peak goes as 1 / roughness^4: a crown at roughness 0.26 answers a light 13 times as hard as one at
  // 0.5 ((0.5 / 0.26)^4), which is what clipped helmets and crowns to white under the rim
  const figure = new T.Group();
  const crown = new T.MeshStandardMaterial({ roughness: .26, metalness: .88 }), cloth = new T.MeshStandardMaterial({ roughness: .9, metalness: 0 }), gem = new T.MeshBasicMaterial({ color: new T.Color(2, 1, 1) });
  figure.add(new T.Mesh(new T.BoxGeometry(), crown), new T.Mesh(new T.BoxGeometry(), [cloth, cloth]), new T.Mesh(new T.BoxGeometry(), gem));
  softenMetals(figure);
  assert.ok(crown.roughness >= .5 && crown.roughness <= .7, `crown roughness ${crown.roughness}`);
  assert.ok((crown.roughness / .26) ** 4 > 12, 'its highlight is more than 12 times weaker');
  // the diffuse share of a metal's colour is 1 - metalness: at 0.88 only 12% of the crown's gold answers a light as a
  // tone; at least 40% must (metalness 0.6 or less), and it stays a metal (0.2 or more)
  assert.ok(crown.metalness <= .6 && crown.metalness >= .2, `crown metalness ${crown.metalness}`);
  assert.equal(cloth.roughness, .9); assert.equal(cloth.metalness, 0);
  assert.deepEqual(gem.color.toArray(), [2, 1, 1]);
  const first = [crown.roughness, crown.metalness];
  crown.roughness = .8; softenMetals([figure]); // a second call leaves what the film changed since
  assert.equal(crown.roughness, .8); assert.deepEqual(crown.userData.lookSoft, [.26, .88]); assert.ok(first[0] < .8);
});

test('a look can be changed and mixed without touching the table', () => {
  const hot = withLook(LOOKS.goldenHour, { rim: { intensity: 9 } });
  assert.equal(hot.rim.intensity, 9); assert.equal(hot.rim.az, LOOKS.goldenHour.rim.az); assert.notEqual(LOOKS.goldenHour.rim.intensity, 9);
  const half = mixLooks(LOOKS.goldenHour, LOOKS.blueNight, .5);
  assert.ok(Math.abs(half.key.intensity - (LOOKS.goldenHour.key.intensity + LOOKS.blueNight.key.intensity) / 2) < 1e-9);
  const sky = new T.Color(half.sky.zenith), a = new T.Color(LOOKS.goldenHour.sky.zenith), b = new T.Color(LOOKS.blueNight.sky.zenith);
  assert.ok(Math.abs(sky.b - (a.b + b.b) / 2) < .02, 'colours meet halfway');
});

// ------------------------------------------------------------------ measurements
const W = 160, H = 90;
function frame(fn) { const px = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const [r, g, b] = fn(x, y); px.set([r, g, b, 255], (y * W + x) * 4); } return px; }
const kinds = list => list.map(p => p.kind).sort();

test('colour difference and brightness agree with hand values', () => {
  assert.ok(Math.abs(deltaE([255, 255, 255], [0, 0, 0]) - 100) < .5); // L* 100 against L* 0
  assert.ok(deltaE([200, 120, 90], [200, 120, 90]) < 1e-9);
  const grey = frameStats(frame(() => [128, 128, 128]), W, H);
  assert.ok(Math.abs(grey.mean - 128 / 255) < .002); assert.equal(grey.contrast, 0); assert.equal(grey.colourfulness, 0); assert.equal(grey.saturation, 0);
});

test('the check flags a dark, crushed, one-colour frame and passes a frame built like the reference', () => {
  // as episode 2's torch-lit interior measured: mean 0.20, 13% black, every coloured pixel warm
  const cave = frame((x, y) => (x < W * .3 ? [4, 3, 2] : [Math.round(70 + 60 * x / W), Math.round(34 + 30 * x / W), 12]));
  const bad = judgeLook({ frame: frameStats(cave, W, H) });
  for (const k of ['crushed', 'one-note']) assert.ok(kinds(bad).includes(k), `${k} in ${kinds(bad)}`);
  const night = frame(() => [14, 16, 22]);
  assert.ok(kinds(judgeLook({ frame: frameStats(night, W, H) })).includes('dark'));
  const white = frame((x, y) => (y < H * .5 ? [255, 255, 255] : [250, 246, 240]));
  assert.ok(kinds(judgeLook({ frame: frameStats(white, W, H) })).some(k => k === 'burnt' || k === 'washed'));
  // warm ground against a cool sky, a ramp from 0.1 to 0.7, in five hues (a blue and violet sky, a pink glow at the
  // horizon, orange earth, green grass): the reference's kind of frame
  const dusk = frame((x, y) => {
    const k = .25 + .75 * x / W;
    if (y < H * .45) return x < W * .5 ? [90 * k + 20, 120 * k + 20, 230 * k + 20] : [150 * k + 20, 100 * k + 20, 230 * k + 20];
    if (y < H * .55) return [240 * k + 12, 110 * k + 10, 170 * k + 10];
    return x < W * .6 ? [240 * k + 12, 150 * k + 10, 80 * k + 8] : [110 * k + 10, 190 * k + 10, 70 * k + 8];
  });
  const s = frameStats(dusk, W, H);
  assert.ok(s.warm > .3 && s.cool > .3, `warm ${s.warm} cool ${s.cool}`);
  assert.equal(s.hues, 5);
  assert.deepEqual(judgeLook({ frame: s }), []);
  // the same light and dark in two hues only (blue over orange): a narrow palette, as episode 2's frames measured
  const two = frameStats(frame((x, y) => { const k = .25 + .75 * x / W; return y < H * .45 ? [90 * k + 20, 120 * k + 20, 230 * k + 20] : [240 * k + 12, 150 * k + 10, 80 * k + 8]; }), W, H);
  assert.deepEqual(kinds(judgeLook({ frame: two })), ['narrow']);
});

test('the reference’s own measured frames pass, and the episode’s measured frames do not', () => {
  // film/scripts/measure-look.mjs on the 1920-wide reference frames (film/guides/CINEMATIC_LOOK.md has the table)
  const F = (mean, p05, p95, black, white, colourfulness, warm, cool, hues) => ({ mean, p05, p95, contrast: +(p95 - p05).toFixed(2), black, white, colourfulness, warm, cool, hues, coloured: .8 });
  const region = (mean, rgb, p05 = mean * .5) => ({ n: 1000, mean, p05, rgb });
  const reference = {
    'shot 1 two-shot': { frame: F(.34, .10, .64, 0, 0, .29, .30, .41, 6), size: 'close', face: region(.363, [149, 76, 85], .246), behind: region(.345, [124, 74, 123]), rim: { n: 500, gain: .22 }, sharp: { subject: .1005, background: .0108 } },
    'shot 7 line-up': { frame: F(.41, .09, .76, .01, 0, .22, .30, .47, 8), size: 'medium', face: region(.45, [191, 95, 87], .094), behind: region(.487, [118, 128, 107]), rim: { n: 500, gain: .10 }, sharp: { subject: .121, background: .1218 } },
    'shot 9 backlit fire': { frame: F(.60, .27, .90, 0, .02, .27, .75, .21, 4), size: 'wide', subject: region(.559, [178, 136, 99]), around: region(.75, [226, 188, 122]), subjectOff: .97 },
    'shot 10 night': { frame: F(.21, .03, .58, .08, 0, .16, .23, .71, 6), size: 'wide', night: true, face: region(.118, [36, 27, 44], .041), behind: region(.609, [179, 143, 211]), subject: region(.11, [31, 24, 38]), around: region(.57, [150, 142, 190]), subjectOff: 1 },
    'shot 11 close-up': { frame: F(.32, .09, .67, .02, 0, .24, .61, .34, 7), size: 'close', face: region(.331, [145, 69, 60], .091), behind: region(.331, [100, 81, 69]), rim: { n: 500, gain: .34 }, sharp: { subject: .1214, background: .0221 } },
    'shot 24 dusk fog': { frame: F(.25, .07, .34, .03, 0, .16, .72, .20, 4), size: 'medium', subject: region(.093, [35, 19, 36]), around: region(.318, [95, 76, 89]), subjectOff: .93, sharp: { subject: .2014, background: .0791 } },
  };
  for (const [name, m] of Object.entries(reference)) assert.deepEqual(judgeLook(m), [], name);
  // Broken Blocks episode 2 at 365 s (an interior) and 95 s: measured the same way
  assert.ok(kinds(judgeLook({ frame: F(.20, .02, .54, .13, 0, .18, 1, 0, 3) })).includes('one-note'));
  assert.ok(kinds(judgeLook({ frame: F(.27, .01, .78, .16, 0, .23, .86, .01, 3) })).includes('crushed'));
  // its palette at 330 s: 2 hue bands, where the reference never has fewer than 4 (the limit leaves one band of margin)
  for (const hues of [1, 2]) assert.ok(kinds(judgeLook({ frame: F(.33, .03, .64, .07, 0, .16, .31, .67, hues) })).includes('narrow'));
  assert.ok(!kinds(judgeLook({ frame: F(.33, .03, .64, .07, 0, .16, .31, .67, 4) })).includes('narrow'));
  // and its close shot at 330 s: the face at 0.22 with a black tenth, in daylight
  assert.ok(kinds(judgeLook({ frame: F(.33, .03, .64, .07, 0, .16, .31, .67), face: region(.22, [70, 50, 44], .02), behind: region(.32, [80, 90, 100]) })).includes('face-dark'));
});

test('the limits sit at the reference, not at the test: depth, both temperatures, hues, a night’s median, cheeks, skin, silhouettes', () => {
  const F = (o = {}) => ({ mean: .34, p05: .1, p50: .3, p95: .64, contrast: .54, black: 0, white: 0, colourfulness: .29, warm: .3, cool: .41, hues: 6, coloured: .8, ...o });
  const face = (o = {}) => ({ n: 1000, mean: .4, p05: .2, p25: .3, rgb: [180, 96, 80], saturation: .55, ...o });
  const has = (m, kind) => kinds(judgeLook(m)).includes(kind);
  // depth of field in a close shot: the reference 5.5 and 9.3; round 1's test 1.7-2.3
  const sharp = r => ({ frame: F(), size: 'close', sharp: { subject: .1, background: .1 / r } });
  assert.ok(has(sharp(2.3), 'no-depth')); assert.ok(has(sharp(3.5), 'no-depth')); assert.ok(!has(sharp(5.5), 'no-depth'));
  // both temperatures: the reference's lesser share is 20-34%; round 1's day frames 8-14%
  assert.ok(has({ frame: F({ warm: .86, cool: .09 }) }, 'one-note')); assert.ok(has({ frame: F({ warm: .77, cool: .14 }) }, 'one-note')); assert.ok(!has({ frame: F({ warm: .75, cool: .21 }) }, 'one-note'));
  // hue bands: the reference 4-8; round 1's fire frame 3
  assert.ok(has({ frame: F({ hues: 3 }) }, 'narrow')); assert.ok(!has({ frame: F({ hues: 4 }) }, 'narrow'));
  // a night's median: the reference 0.155; round 1's "blue day" 0.30
  assert.ok(has({ frame: F({ p50: .3 }), night: true }, 'night-bright')); assert.ok(has({ frame: F({ p50: .214 }), night: true }, 'night-bright'), 'round 02’s night, 0.214'); assert.ok(!has({ frame: F({ p50: .155 }), night: true }, 'night-bright')); assert.ok(!has({ frame: F({ p50: .3 }) }, 'night-bright')); assert.ok(!has({ frame: F({ p50: .3 }), night: true, size: 'close' }, 'night-bright'), 'a night close-up before a lamp’s mist is bright by its framing');
  // the two cheeks: the reference 1.18-1.7; round 1's 1.01-1.06
  assert.ok(has({ frame: F(), size: 'close', face: face(), cheeks: { ratio: 1.03 } }, 'flat-face')); assert.ok(!has({ frame: F(), size: 'close', face: face(), cheeks: { ratio: 1.24 } }, 'flat-face'));
  // skin: the reference's saturation 0.46-0.71; round 1's grey faces 0.22-0.37; its night faces blue (hue 242-269)
  assert.ok(has({ frame: F(), size: 'close', face: face({ rgb: [163, 126, 136], saturation: .22 }) }, 'skin-grey')); assert.ok(!has({ frame: F(), size: 'close', face: face({ saturation: .46 }) }, 'skin-grey'));
  assert.ok(has({ frame: F(), size: 'close', night: true, face: face({ mean: .26, rgb: [75, 63, 114] }) }, 'face-blue'));
  assert.ok(!has({ frame: F(), size: 'close', night: true, face: face({ mean: .12, rgb: [73, 41, 64] }) }, 'face-blue'), 'the reference’s night face, a dark magenta-brown');
  // figures against a light: the reference's night figures are 0.10 on a mist of 0.33; round 1's 0.18 on 0.30
  const fig = (subject, around) => ({ frame: F(), size: 'wide', night: true, figureMax: LOOKS.blueNight.figure, subject: { n: 500, mean: subject, p50: subject, rgb: [40, 30, 50], white: 0 }, around: { n: 500, mean: around, rgb: [120, 110, 160] }, subjectOff: 1 });
  assert.ok(has(fig(.18, .30), 'no-silhouette')); assert.ok(!has(fig(.10, .33), 'no-silhouette'));
});

test('a face reads off its background by brightness or by colour, and merges when it has neither', () => {
  const stats = rgb => frameStats(frame(() => rgb), W, H);
  const skin = stats([196, 140, 110]);
  // the reference's way: the same brightness, another colour (shot 1: a warm face on violet haze)
  const violet = stats([150, 138, 205]), s = separation(skin, violet);
  assert.ok(Math.abs(s.dLuma) < .05 && s.dE > 18, JSON.stringify(s));
  const frameOk = frameStats(frame((x, y) => (x < W / 2 ? [196, 140, 110] : [60, 80, 150])), W, H);
  assert.ok(!kinds(judgeLook({ frame: frameOk, face: skin, behind: violet })).includes('merges'));
  // a brown face on brown planks of the same brightness: merges
  assert.ok(kinds(judgeLook({ frame: frameOk, face: skin, behind: stats([190, 144, 118]) })).includes('merges'));
  // a silhouette: darker by 0.3 against the glow
  assert.ok(!kinds(judgeLook({ frame: frameOk, subject: stats([40, 36, 50]), around: stats([230, 190, 120]) })).includes('merges'));
  // a wide shot is read by its figures against their surroundings, not by a face a few pixels wide: the same face on
  // the same planks does not fail a wide whose figures stand dark against a bright ground, and does fail a medium
  const tiny = { face: skin, behind: stats([190, 144, 118]), subject: stats([40, 36, 50]), around: stats([230, 190, 120]) };
  assert.ok(!kinds(judgeLook({ frame: frameOk, size: 'wide', ...tiny })).includes('merges'));
  assert.ok(kinds(judgeLook({ frame: frameOk, size: 'medium', ...tiny })).includes('merges'));
});

test('a group in several colours stands off a ground its mean colour matches; one that shares the ground’s colours does not', () => {
  // two figures, one red and one dark grey, on a ground of the mean of the two: by mean colour they merge (brightness
  // within 0.02, ΔE under 18), yet every pixel of them is another colour or another brightness than the ground
  const fig = (x, y) => y >= 20 && y < 70 && ((x >= 40 && x < 60) || (x >= 100 && x < 120));
  const mask = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) mask[y * W + x] = fig(x, y) ? 1 : 0;
  const red = [200, 60, 50], grey = [60, 64, 70], ground = red.map((c, i) => Math.round((c + grey[i]) / 2));
  const px = frame((x, y) => (fig(x, y) ? (x < 80 ? red : grey) : ground));
  const subject = frameStats(px, W, H, { mask }), around = frameStats(px, W, H, { mask: mask.map(v => 1 - v) });
  const s = separation(subject, around);
  assert.ok(Math.abs(s.dLuma) < .1 && s.dE < 18, `by its mean the group merges: ${JSON.stringify(s)}`);
  assert.equal(offShare(px, W, H, { mask }, around), 1);
  const ok = frameStats(frame((x, y) => (x < W / 2 ? [196, 140, 110] : [60, 80, 150])), W, H);
  assert.ok(!kinds(judgeLook({ frame: ok, size: 'wide', subject, around, subjectOff: offShare(px, W, H, { mask }, around) })).includes('merges'));
  // figures painted in the ground's own colour, a shade apart (0.03 of brightness): nothing of them stands off
  const same = frame((x, y) => (fig(x, y) ? ground.map(c => c + 8) : ground));
  const share = offShare(same, W, H, { mask }, frameStats(same, W, H, { mask: mask.map(v => 1 - v) }));
  assert.equal(share, 0);
  assert.ok(kinds(judgeLook({ frame: ok, size: 'wide', subject, around, subjectOff: share })).includes('merges'));
});

test('side "face" puts the key on the side of the lens the face is turned to, and the rim on the side of the head the lens sees', () => {
  // a figure at the origin, the lens 5 blocks south of it (+z). A head's face looks along its own -z.
  const cam = new T.Vector3(0, 1.6, 5);
  const figure = yaw => { const a = new T.Object3D(); a.head = new T.Object3D(); a.head.position.y = 1.5; a.add(a.head); a.rotation.y = yaw; a.updateMatrixWorld(true); return a; };
  const shot = a => ({ at: 0, name: 'close', cam: () => ({ pos: cam.clone(), look: new T.Vector3(0, 1.6, 0), fov: 30 }), look: { name: 'goldenHour', subject: a, side: 'face', env: 0 } });
  // yaw π faces +z, the lens; π + 0.6 turns the face toward +x, which is the right of a lens that looks north
  for (const [yaw, want] of [[Math.PI + .6, 1], [Math.PI - .6, -1]]) {
    const a = figure(yaw), stage = fakeStage(), rig = createLookRig(stage, { install: false });
    stage.camera.position.copy(cam);
    const face = new T.Vector3(0, 0, -1).applyQuaternion(a.head.getWorldQuaternion(new T.Quaternion()));
    assert.equal(Math.sign(face.x), want, 'the test turns the face to that side');
    const [s] = rig.shots([shot(a)]); rig.frame(0, s, s.cam(0, 0));
    const head = a.head.getWorldPosition(new T.Vector3());
    assert.equal(Math.sign(roundFromLens(cam, head, stage.sun.position)), want, 'the key is on the side the face is turned to');
    assert.equal(Math.sign(roundFromLens(cam, head, rig.rim.position)), -want, 'the rim is on the other side: the side of the head the lens sees');
    // a backlit look's key is behind the subject and is itself the strong edge: it takes the side the lens sees
    const back = fakeStage(), rigBack = createLookRig(back, { install: false }); back.camera.position.copy(cam);
    const [b] = rigBack.shots([{ ...shot(a), look: { name: 'backlitFire', subject: a, side: 'face', env: 0 } }]); rigBack.frame(0, b, b.cam(0, 0));
    assert.equal(Math.sign(roundFromLens(cam, head, back.sun.position)), -want, 'a backlight edges the side of the head the lens sees');
  }
});

test('a rim is a bright edge on the subject: found when there, missed when the figure is evenly lit', () => {
  // a figure 40 x 60 px of brightness 0.3 on a 0.45 ground; with a rim its outer 3 px are 0.65
  const inBody = (x, y) => x >= 60 && x < 100 && y >= 15 && y < 75, onEdge = (x, y) => inBody(x, y) && (x < 63 || x >= 97 || y < 18);
  const mask = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) mask[y * W + x] = inBody(x, y) ? 1 : 0;
  const g = v => [v, v, v].map(c => Math.round(c * 255));
  const rimmed = frame((x, y) => (onEdge(x, y) ? g(.65) : inBody(x, y) ? g(.3) : g(.45)));
  const flat = frame((x, y) => (inBody(x, y) ? g(.3) : g(.45)));
  const a = rimStats(rimmed, W, H, mask, { band: 3 }), b = rimStats(flat, W, H, mask, { band: 3 });
  assert.ok(Math.abs(a.gain - .35) < .03, `gain ${a.gain}: the edge is 0.35 brighter than the body`);
  assert.ok(a.share > .5, `share ${a.share}: the top and both sides of the outline carry it`);
  assert.ok(Math.abs(b.gain) < .02 && b.share === 0);
  const ok = frameStats(frame((x, y) => (x < W / 2 ? [196, 140, 110] : [60, 80, 150])), W, H);
  // on a picture the lit strip is judged against the body beside it: the reference's close shots are 0.18 and 0.38
  assert.ok(kinds(judgeLook({ frame: ok, rimEdge: b.gain })).includes('no-rim'));
  assert.ok(!kinds(judgeLook({ frame: ok, rimEdge: a.gain })).includes('no-rim'));
  assert.ok(kinds(judgeLook({ frame: ok, size: 'close', rimEdge: .11 })).includes('no-rim'), '0.11 is no rim in a close shot (round 1 measured 0.02-0.11)');
  assert.ok(!kinds(judgeLook({ frame: ok, size: 'wide', rimEdge: .10 })).includes('no-rim'), 'the reference’s line-up has 0.10');
  // in a film it is judged as light: what the rim adds on the outline. Flat light adds nothing, however the figure is painted
  assert.ok(kinds(judgeLook({ frame: ok, size: 'medium', rimLight: { gain: 0, share: 0, n: 0 } })).includes('no-rim'));
  assert.ok(kinds(judgeLook({ frame: ok, size: 'medium', rimLight: { gain: .3, share: .03, n: 400 } })).includes('no-rim'), 'a bright speck is not a rim: it must run along the outline');
  assert.ok(!kinds(judgeLook({ frame: ok, size: 'medium', rimLight: { gain: .2, share: .2, n: 400 } })).includes('no-rim'));
});

test('a subject burnt to white is flagged; a gem that glows on it is not', () => {
  // a figure of 40 x 60 px at brightness 0.4; its helmet top (40 x 6 px = 10% of it) clipped to white by a hot rim
  const inBody = (x, y) => x >= 60 && x < 100 && y >= 15 && y < 75;
  const mask = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) mask[y * W + x] = inBody(x, y) ? 1 : 0;
  const ok = frameStats(frame((x, y) => (x < W / 2 ? [196, 140, 110] : [60, 80, 150])), W, H);
  const burnt = frame((x, y) => (inBody(x, y) && y < 21 ? [255, 255, 255] : inBody(x, y) ? [130, 100, 90] : [90, 100, 140]));
  const gem = frame((x, y) => (x >= 78 && x < 82 && y >= 20 && y < 24 ? [255, 255, 255] : inBody(x, y) ? [130, 100, 90] : [90, 100, 140])); // 16 px of 2400: 0.7%
  const subject = px => frameStats(px, W, H, { mask });
  assert.ok(Math.abs(subject(burnt).white - .1) < .005);
  assert.ok(kinds(judgeLook({ frame: ok, subject: subject(burnt) })).includes('burnt-subject'));
  assert.ok(!kinds(judgeLook({ frame: ok, subject: subject(gem) })).includes('burnt-subject'));
});

test('depth of field is measured as sharpness: a checkered subject on a blurred ground has it, on a sharp ground it has not', () => {
  const check = (x, y) => ((Math.floor(x / 2) + Math.floor(y / 2)) % 2 ? 200 : 60);
  const sharpAll = frame((x, y) => { const v = check(x, y); return [v, v, v]; });
  const softGround = frame((x, y) => { const v = x < W / 2 ? check(x, y) : 130 + 10 * Math.sin(x / 9); return [v, v, v]; }); // right half out of focus
  const left = { x: 4, y: 4, w: W / 2 - 8, h: H - 8 }, right = { x: W / 2 + 4, y: 4, w: W / 2 - 8, h: H - 8 };
  const ratio = px => sharpness(px, W, H, { rect: left }) / sharpness(px, W, H, { rect: right });
  assert.ok(ratio(softGround) > 5); assert.ok(Math.abs(ratio(sharpAll) - 1) < .1);
  const ok = frameStats(frame((x, y) => (x < W / 2 ? [196, 140, 110] : [60, 80, 150])), W, H);
  const m = px => ({ frame: ok, size: 'close', sharp: { subject: sharpness(px, W, H, { rect: left }), background: sharpness(px, W, H, { rect: right }) } });
  assert.ok(kinds(judgeLook(m(sharpAll))).includes('no-depth'));
  assert.ok(!kinds(judgeLook(m(softGround))).includes('no-depth'));
  // the same subject lit a quarter as brightly is as sharp: acutance does not fall with the light, plain sharpness does
  const dim = frame((x, y) => { const v = Math.round(check(x, y) / 4); return [v, v, v]; });
  assert.ok(Math.abs(acutance(dim, W, H, { rect: left }) / acutance(sharpAll, W, H, { rect: left }) - 1) < .1);
  assert.ok(sharpness(dim, W, H, { rect: left }) < .3 * sharpness(sharpAll, W, H, { rect: left }));
  // a wide shot is not held to it
  assert.ok(!kinds(judgeLook({ ...m(sharpAll), size: 'wide' })).includes('no-depth'));
  // measured over cells of 3 x 3 pixels, one-pixel noise on a soft ground (a renderer that averages few lens samples,
  // video compression) is not sharpness, while a subject whose texture pixels are 6 px wide stays sharp
  const texel = (x, y) => ((Math.floor(x / 6) + Math.floor(y / 6)) % 2 ? 200 : 60);
  const noisy = frame((x, y) => { const v = x < W / 2 ? texel(x, y) : 130 + ((x * 7 + y * 13) % 2 ? 9 : -9); return [v, v, v]; });
  const fine = sharpness(noisy, W, H, { rect: left }) / sharpness(noisy, W, H, { rect: right });
  const coarse = sharpness(noisy, W, H, { rect: left, cell: 3 }) / Math.max(1e-4, sharpness(noisy, W, H, { rect: right, cell: 3 }));
  assert.ok(fine < 2, `at one pixel the noisy soft ground reads as sharp as the subject (${fine.toFixed(1)})`);
  assert.ok(coarse > 8, `at 3 x 3 the subject is ${coarse.toFixed(1)} times as sharp`);
});

// ------------------------------------------------------------------ round 03: the rim as a band, a ramp that only darkens,
// a face exposed alike under any key, the looks' own numbers, and a check that faults a flood

test('the rim is a band on the outline: 8-10% of a head wide, nothing in the middle of a plane, nothing on an edge that is not the outline', () => {
  // The reference's rim: a strip of 40 px on a face of 460 px (9%), +0.12 to +0.38 over a plane that is itself no
  // lighter (critic, round 02). A head is 0.5 blocks wide; the side plane the lens sees is half a head across (0.25).
  const head = .5, at = (q, o = {}) => edgeBand({ q, toLens: -.5, toLight: .7, onScreen: head / 2, ...o });
  assert.ok(at(1) >= .9, `at the outline the band is on (${at(1).toFixed(2)})`);
  assert.equal(at(0), 0, 'the middle of the plane gets none of it');
  // its width: where it has gone to nothing, in blocks from the outline, by bisection
  let lo = 0, hi = head / 2; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (at(1 - m / (head / 2)) > .001) lo = m; else hi = m; }
  assert.ok(lo / head >= .08 && lo / head <= .1, `the band is ${(lo / head * 100).toFixed(1)}% of the head wide`);
  assert.equal(at(1, { toLens: .3 }), 0, 'an edge whose next face looks at the lens is not on the outline: no band');
  assert.equal(at(1, { toLight: -.5 }), 0, 'the outline away from the edge light: no band');
  assert.ok(at(1, { toLight: -.5, both: 1 }) >= .6, 'a light from behind edges both outlines');
  // the shader computes the same thing (the model above is its transcription), from the part's own box
  const shader = { uniforms: {}, vertexShader: T.ShaderLib.standard.vertexShader, fragmentShader: T.ShaderLib.standard.fragmentShader };
  const m = new T.MeshStandardMaterial(); lookShade(m, {}); m.onBeforeCompile(shader);
  for (const piece of ['1.0 - smoothstep(-0.12, 0.02, dot(n, v))', 'smoothstep(-0.05, 0.45, dot(n, lookRimDirV))', '1.0 - smoothstep(w * 0.4, w, dist)', 'max(lookBandW, 1.6 * px)', 'lookBand + lookPlaneK * lookPlane', '0.7 * lookEdgeBoth * smoothstep(-0.35, 0.0, dot(n, lookUpV))']) assert.ok(shader.fragmentShader.includes(piece), `the fragment shader has "${piece}"`);
  assert.ok(shader.vertexShader.includes('attribute vec3 lookBox;') && shader.vertexShader.includes('vLookBox = vec4(lookBox'), 'and reads where a vertex is in its part’s box');
  // every look: the lamp is weak (a lamp lights whole planes: 1.0-1.6 flooded a helmet's side over 40% of the head), the
  // band is 9% of a head, the plane term is at most half of what it was
  for (const name of STAGED) {
    const stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.set(3, 4.5, 6);
    rig.apply(noEnv(LOOKS[name]), { subject: SUBJECT });
    assert.ok(LOOKS[name].rim.intensity <= .4, `${name}: the rim lamp is ${LOOKS[name].rim.intensity} (at most 0.4)`);
    const band = rig.shade.lookBandW.value / head;
    assert.ok(band >= .08 && band <= .1, `${name}: the band is ${band} of a head`);
    assert.ok(rig.shade.lookPlaneK.value <= .5, `${name}: the plane keeps ${rig.shade.lookPlaneK.value} of the old term`);
    assert.ok(rig.shade.lookRimK.value >= .4 && rig.shade.lookRimK.value <= 2, `${name}: the edge's strength ${rig.shade.lookRimK.value}`);
  }
});

test('a part knows where each of its vertices is in its own box, and the rig tells every mesh of a figure', () => {
  const g = new T.BoxGeometry(.5, .6, .4); g.translate(0, .3, 0); // a head whose pivot is at the neck
  assert.equal(lookBox(g), true); assert.equal(lookBox(g), false, 'once');
  const q = g.attributes.lookBox, h = g.attributes.lookHalf;
  for (let i = 0; i < q.count; i++) for (const v of [q.getX(i), q.getY(i), q.getZ(i)]) assert.ok(Math.abs(Math.abs(v) - 1) < 1e-6, 'every vertex of a box is a corner of it');
  assert.deepEqual([h.getX(0), h.getY(0), h.getZ(0)].map(v => +v.toFixed(3)), [.25, .3, .2]);
  const flat = new T.PlaneGeometry(.2, .1); lookBox(flat);
  assert.equal(flat.attributes.lookBox.getZ(0), 0, 'a flat piece (an eye, a mouth) has no depth: it gets no band'); assert.equal(flat.attributes.lookHalf.getZ(0), 0);
  const stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.set(3, 4.5, 6);
  const figure = new T.Group(), part = new T.Mesh(new T.BoxGeometry(.5, .5, .5), new T.MeshStandardMaterial()); figure.head = new T.Object3D(); figure.add(figure.head, part);
  figure.position.copy(SUBJECT); stage.scene.add(figure); figure.updateMatrixWorld(true);
  const shot = { at: 0, name: 'x', cam: () => ({ pos: stage.camera.position.clone(), look: SUBJECT.clone(), fov: 30 }), look: { name: 'goldenHour', subject: figure, env: 0 } };
  rig.frame(0, shot, shot.cam());
  assert.ok(part.geometry.attributes.lookBox && part.geometry.attributes.lookHalf, 'the figure’s mesh has them after the rig’s first frame');
});

test('the ramp only darkens, and shades the plane that faces the lens from its key side to its far side for any key angle', () => {
  // The reference: a lit cheek at 112-131 of 255 under three lights, the shade cheek at 0.58-0.79 of it (facial-acting
  // critic, round 03). Round 02's ramp lifted the lit side by up to 1.8 times (cheeks at 142-201), and ran along the
  // key only: with the key swung toward the lens both cheeks were past its end (1.00 between them at 5.25, 9.25, 29.5 s).
  const shader = { uniforms: {}, vertexShader: T.ShaderLib.standard.vertexShader, fragmentShader: T.ShaderLib.standard.fragmentShader };
  const m = new T.MeshStandardMaterial(); lookShade(m, {}); m.onBeforeCompile(shader);
  assert.ok(shader.fragmentShader.includes('exp(lookRampG * (clamp(vLookRamp, -1.0, 0.15) - 0.15 + clamp(vLookDepth, -1.0, 0.0)))'), 'the exponent is never above 0');
  assert.ok(shader.vertexShader.includes('vLookRamp = dot(lookOff - lookLensXZ * lookToLens, lookKeyXZ);') && shader.vertexShader.includes('vLookDepth = lookToLens * dot(lookLensXZ, lookKeyXZ);'), 'across the lens, and toward it');
  // the same arithmetic on the rig's own uniforms: the two cheeks of a face that looks at the lens (0.11 blocks either
  // side of the nose, on the head's front plane 0.25 from its middle)
  const cam = new T.Vector3(3, 4.7, 8), toLens = new T.Vector3().subVectors(cam, SUBJECT).setY(0).normalize(), right = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), toLens);
  for (const az of [68, 60, 32, 14]) {
    const stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.copy(cam);
    rig.apply(withLook(noEnv(LOOKS.goldenHour), { key: { az } }), { subject: SUBJECT, side: 1, size: 'close' });
    const U = rig.shade, K = U.lookKeyXZ.value, L = U.lookLensXZ.value, G = U.lookRampG.value;
    const factor = lateral => {
      const off = new T.Vector2(toLens.x * .25 + right.x * lateral, toLens.z * .25 + right.z * lateral), d = off.dot(L);
      const across = off.clone().sub(L.clone().multiplyScalar(d)).dot(K), depth = d * L.dot(K);
      return Math.exp(G * (Math.min(.15, Math.max(-1, across)) - .15 + Math.min(0, Math.max(-1, depth))));
    };
    const lit = factor(.11), shade = factor(-.11), onScreen = (shade / lit) ** (1 / 2.2);
    assert.ok(lit <= 1 + 1e-9 && lit >= .8, `key at ${az}: the lit cheek keeps the key's exposure (${lit.toFixed(2)})`);
    assert.ok(onScreen >= .58 && onScreen <= (az < 20 ? .93 : .86), `key at ${az}: the shade cheek is ${onScreen.toFixed(2)} of the lit one on screen (0.58-0.79; a key at the lens models little)`);
  }
});

test('a face is exposed alike under a side key and a key near the lens', () => {
  // What lights a face that looks at the lens is the key's strength times the cosine between the key and the lens. A
  // look's own key stands 62-68 degrees to the side; a shot that turns it to 14-32 degrees for a box nose or for two
  // faces lit that plane 2.1-2.6 times as hard (cheeks at 172-201 of 255).
  // The figures' own light is scaled (the shader's gain) until that plane gets the same share of the key; the sun, and so
  // the set, stays as the look writes it.
  const cam = new T.Vector3(0, 1.6, 6), headAt = new T.Vector3(0, 1.5, 0);
  const figure = (yaw, x = 0) => { const a = new T.Group(); a.head = new T.Object3D(); a.head.position.y = 1.5; a.add(a.head); a.position.x = x; a.rotation.y = yaw; a.updateMatrixWorld(true); return a; };
  /** The share of the key that reaches the face plane of a figure turned by yaw, through the rig's gain for it. */
  const onFace = (name, key, yaw = Math.PI) => {
    const stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.copy(cam);
    const a = figure(yaw); stage.scene.add(a);
    const shot = { at: 0, name: 'x', cam: () => ({ pos: cam.clone(), look: headAt.clone(), fov: 30 }), look: { name, subject: a, side: 1, key, env: 0 } };
    rig.frame(0, shot, shot.cam());
    assert.equal(stage.sun.intensity, LOOKS[name].key.intensity, 'the sun is the look’s');
    const face = new T.Vector3(0, 0, -1).applyQuaternion(a.head.getWorldQuaternion(new T.Quaternion()));
    return rig.shade.lookGains.value[0] * Math.max(0, new T.Vector3().subVectors(stage.sun.position, a.head.getWorldPosition(new T.Vector3())).normalize().dot(face));
  };
  for (const name of ['neutral', 'goldenHour', 'pinkDusk']) {
    const own = onFace(name, {}), near = onFace(name, { az: 32, el: 24 }), front = onFace(name, { az: 14, el: 28 });
    assert.ok(own >= .45 && own <= .6 && near >= .45 && near <= .6 && front >= .45 && front <= .6, `${name}: the face plane gets ${own.toFixed(2)} of the key at the look's own angle, ${near.toFixed(2)} at 32 degrees, ${front.toFixed(2)} at 14 (0.45-0.6)`);
    assert.ok(Math.abs(near - front) < .02, 'and the same at any angle near the lens');
  }
  // two faces in one shot, one turned to the key and one turned from it: each gets its own gain (the two-shot of the
  // faces film: her cheek 114 beside his 164)
  {
    const stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.copy(cam);
    const his = figure(Math.PI + .5, -1), hers = figure(Math.PI - .5, 1); stage.scene.add(his, hers);
    const shot = { at: 0, name: 'two', cam: () => ({ pos: cam.clone(), look: headAt.clone(), fov: 30 }), look: { name: 'goldenHour', subject: [his, hers], side: 1, key: { az: 30, el: 26 }, env: 0 } };
    rig.frame(0, shot, shot.cam());
    const share = (a, i) => rig.shade.lookGains.value[i] * Math.max(0, new T.Vector3().subVectors(stage.sun.position, a.head.getWorldPosition(new T.Vector3())).normalize().dot(new T.Vector3(0, 0, -1).applyQuaternion(a.head.getWorldQuaternion(new T.Quaternion()))));
    const i = rig.shade.lookCenters.value[0].distanceTo(his.head.getWorldPosition(new T.Vector3())) < 1e-6 ? 0 : 1, a = share(his, i), b = share(hers, 1 - i);
    assert.ok(Math.min(a, b) / Math.max(a, b) >= .8, `two faces: ${a.toFixed(2)} and ${b.toFixed(2)} of the key (within 0.8-1.0 of each other)`);
  }
  // key.face: 0 leaves the figures as the lights make them; with no look on, every gain is 1
  const stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.copy(cam);
  rig.apply(withLook(noEnv(LOOKS.goldenHour), { key: { az: 14, face: 0 } }), { subject: SUBJECT });
  assert.equal(rig.shade.lookGainDef.value, 1);
  rig.apply(noEnv(LOOKS.goldenHour), { subject: SUBJECT }); assert.ok(rig.shade.lookGainDef.value > 1); rig.off(); assert.equal(rig.shade.lookGainDef.value, 1); assert.ok(rig.shade.lookGains.value.every(g => g === 1));
  // a key behind the figures is not a face's light: no gain
  rig.apply(noEnv(LOOKS.backlitFire), { subject: SUBJECT }); assert.equal(rig.shade.lookGainDef.value, 1);
});

test('each look’s own numbers: weak ambient and fill, a night that stays dark and blue, a warm bounce under a backlight, bloom over a lit white', () => {
  for (const [name, L] of Object.entries(LOOKS)) {
    assert.ok(L.ambient.intensity <= .5, `${name}: ambient ${L.ambient.intensity} (round 01's 0.9-1.0 lit every plane alike)`);
    assert.ok(L.fill.intensity <= .5, `${name}: fill ${L.fill.intensity} (2.2 was the fog's flash photograph)`);
    // a lit eye white is 0.67 of linear light under the cap: bloom must begin above it
    assert.ok(L.bloom.threshold >= .8, `${name}: bloom from ${L.bloom.threshold}`);
    assert.ok((L.specCap ?? .55) <= .8);
    if (L.backlit || L.night) {
      assert.ok(L.bounce && L.bounce.intensity > 0, name + ': a backlit face has a bounce');
      const h = hueOf(L.bounce.color); assert.ok(h >= 10 && h <= 40, `${name}: and it is warm (hue ${h.toFixed(0)}); a blue one greys the skin`);
      const stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.set(3, 4.5, 6); rig.apply(noEnv(L), { subject: SUBJECT });
      assert.ok(rig.bounce.intensity > 0 && '#' + rig.bounce.color.getHexString() === L.bounce.color, name + ': the rig lights it');
    }
  }
  const N = LOOKS.blueNight;
  assert.ok(N.exposure <= .8, 'night exposure'); assert.ok(N.figure <= .35 && LOOKS.overcastBattle.figure <= .35, 'figures at most 0.35 of what is round them (the reference: 0.19 and 0.28)');
  // blue, not violet: the reference's night sky is hue 224, its mist 235-250; the pipeline carries a blue some 15-20
  // degrees toward violet, so the look writes 215-228 and more green than red in every colour (round 02: hue 273 on screen)
  for (const hex of [N.sky.mid, N.sky.horizon, N.sky.glow, N.sky.anti, N.haze.color]) {
    const n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255, h = hueOf(hex);
    assert.ok(b > g && g > r, `${hex}: blue over green over red`); assert.ok(h >= 212 && h <= 230, `${hex}: hue ${h.toFixed(0)}`);
  }
  assert.ok((N.air.strength ?? 0) === 0 && N.bloom.strength <= .6, 'no warm key in the air, a bloom that does not spread the lamps over the sky');
  assert.ok(N.practical.halo >= 4 && hueOf(N.practical.haloColor) >= 215 && hueOf(N.practical.haloColor) <= 240, 'the night’s lamp has a wide pale-blue mist round it');
  // the dusk two-shot is a look, with a blue fill for a second temperature
  const D = LOOKS.duskSmoke; assert.equal(D.name, 'duskSmoke'); assert.ok(hueOf(D.fill.color) >= 215 && hueOf(D.fill.color) <= 240 && D.key.shade >= .8);
  assert.equal(D.key.color, LOOKS.pinkDusk.key.color, 'it is pinkDusk’s light');
});

test('with no pipeline (Theater’s Fast preset) a fire’s haze takes the key’s colour and a fog keeps its own; one render gets a wide lens', () => {
  const fog = name => { const stage = fakeStage(), cine = stage.cineRenderer = fakeCine(), rig = createLookRig(stage, { install: false }); stage.camera.position.set(3, 4.5, 6); rig.apply(noEnv(LOOKS[name]), { subject: SUBJECT }); return { fog: stage.scene.fog.color, cine, direct: rig.current.direct }; };
  const fire = fog('backlitFire'), haze = new T.Color(LOOKS.backlitFire.haze.color);
  assert.equal(fire.direct, true, 'the test stage draws straight to the screen');
  assert.ok(fire.fog.r - fire.fog.b > haze.r - haze.b + .1, 'the fire’s haze is warmer than its teal');
  // the fog look: violet-grey haze, a weak rose key. Round 02 mixed it 49% toward the key: 0.58 pink, 92% warm (CL-17)
  const mist = fog('overcastBattle'), own = new T.Color(LOOKS.overcastBattle.haze.color);
  assert.ok(mist.fog.b >= mist.fog.r, `the fog stays cool (r ${mist.fog.r.toFixed(3)}, b ${mist.fog.b.toFixed(3)})`);
  assert.ok(Math.abs(lum(mist.fog) / lum(own) - 1) < .05, 'and as bright as it was');
  assert.ok(fire.cine.settings.lensTaps >= 24, 'the one-render lens gets its taps');
});

test('side "face" is read once a shot and kept, and with two faces it follows the one turned furthest from the lens', () => {
  const cam = new T.Vector3(0, 1.6, 5);
  const figure = (yaw, x = 0) => { const a = new T.Object3D(); a.head = new T.Object3D(); a.head.position.y = 1.5; a.add(a.head); a.position.x = x; a.rotation.y = yaw; a.updateMatrixWorld(true); return a; };
  const stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.copy(cam);
  const a = figure(Math.PI + .6);
  const mk = subject => rig.shots([{ at: 0, name: 'close', cam: () => ({ pos: cam.clone(), look: new T.Vector3(0, 1.6, 0), fov: 30 }), look: { name: 'goldenHour', subject, side: 'face', env: 0 } }])[0];
  const one = mk(a), keySide = () => Math.sign(roundFromLens(cam, new T.Vector3(0, 1.5, 0), stage.sun.position));
  rig.frame(0, one, one.cam(0, 0)); assert.equal(keySide(), 1);
  a.rotation.y = Math.PI - .6; a.updateMatrixWorld(true); // the head turns the other way inside the shot
  rig.frame(.5, one, one.cam(.5, .5)); assert.equal(keySide(), 1, 'the key does not swing across the lens inside a shot');
  const next = mk(a); rig.frame(1, next, next.cam(1, 0)); assert.equal(keySide(), -1, 'the next shot reads the face again');
  // two faces turned to each other: his a little to the lens's left, hers well to its right: hers decides
  const his = figure(Math.PI - .2, 1), hers = figure(Math.PI + .9, -1), two = mk([his, hers]);
  rig.frame(2, two, two.cam(2, 0)); assert.equal(keySide(), 1, 'the key goes to the side of the face turned furthest away');
});

test('the check faults a rim that floods, a hot cheek, a grey or flat or flash-lit face under a backlight, and a black figure', () => {
  const F = (o = {}) => ({ mean: .34, p05: .1, p50: .3, p95: .64, contrast: .54, black: 0, white: 0, colourfulness: .29, warm: .3, cool: .41, hues: 6, coloured: .8, ...o });
  const face = (o = {}) => ({ n: 1000, mean: .4, p05: .2, p25: .3, rgb: [180, 96, 80], saturation: .55, ...o });
  const has = (m, kind) => kinds(judgeLook(m)).includes(kind);
  // the rim: round 02's flood (0.81 on the outline, as much again 15% of a head further in) against a band
  const rim = (gain, spread, o = {}) => ({ frame: F(), size: 'close', face: face(), behind: { n: 500, mean: .38, rgb: [120, 110, 150] }, rimLight: { gain, share: .4, spread, pairs: 60 }, ...o });
  assert.ok(has(rim(.81, .9), 'rim-floods')); assert.ok(has(rim(.55, .6), 'rim-floods'), 'round 02 as delivered');
  assert.ok(!has(rim(.3, .25), 'rim-floods'), 'a band: a quarter of it is left further in'); assert.ok(!has(rim(.3, .25), 'no-rim'));
  assert.ok(has(rim(.04, undefined), 'no-rim'));
  // a bright figure 0.4 over a dark ground with no rim is still asked for one (the film with its looks off)
  assert.ok(has({ frame: F(), size: 'medium', subject: { n: 500, mean: .62, rgb: [200, 150, 120], white: 0 }, around: { n: 500, mean: .2, rgb: [40, 60, 50] }, subjectOff: 1, rimLight: { gain: 0, share: 0 } }, 'no-rim'));
  // reference shot 17: a dark figure 0.35-0.47 under a pale sky has no rim and needs none
  assert.ok(!has({ frame: F(), size: 'medium', subject: { n: 500, mean: .2, rgb: [60, 40, 50], white: 0 }, around: { n: 500, mean: .62, rgb: [200, 150, 170] }, subjectOff: 1, rimLight: { gain: .04, share: .02 } }, 'no-rim'));
  // a lit cheek: the reference 0.44-0.51; the faces film under round 02's looks 0.56-0.79
  const cheeks = (lit, o = {}) => ({ frame: F(), size: 'close', face: face(), cheeks: { lit, ratio: 1.4, paint: 1.02, ...o } });
  assert.ok(has(cheeks(.76), 'face-hot')); assert.ok(has(cheeks(.59), 'face-hot')); assert.ok(!has(cheeks(.51), 'face-hot'));
  assert.ok(!has(cheeks(.8, { paint: 1.5 }), 'face-hot'), 'a white beard on one cheek is not hot skin');
  assert.ok(!has(cheeks(.8, { paint: undefined }), 'face-hot'), 'nor is a cheek whose paint was not measured (a medium shot)');
  // under a backlight: round 01's grey face in firelight (0.30), its flat one (1.06), and the fog's flash photograph
  const back = (o = {}, c = { ratio: 1.3 }) => ({ frame: F(), size: 'close', backlit: true, face: face(o), behind: { n: 500, mean: .5, rgb: [200, 170, 120] }, cheeks: c });
  assert.ok(has(back({ saturation: .3, rgb: [150, 130, 128] }), 'skin-grey')); assert.ok(!has(back(), 'skin-grey'));
  assert.ok(has(back({}, { ratio: 1.06 }), 'flat-face')); assert.ok(!has(back({}, { ratio: 1.19 }), 'flat-face'));
  assert.ok(has(back({ mean: .62 }), 'face-flash')); assert.ok(!has(back({ mean: .33 }), 'face-flash'), 'the fog close-up as it should be: 0.66 of the fog');
  assert.ok(!has({ ...back({ saturation: .3, rgb: [60, 50, 52], mean: .12 }), night: true }, 'skin-grey'), 'a night face is not asked for colour');
  // the inside of a silhouette: the reference's figures have a median of 0.07-0.10; round 02's legs 0.02-0.03
  const fig = p50 => ({ frame: F(), size: 'wide', night: true, figureMax: .35, subject: { n: 500, mean: .08, p50, rgb: [30, 24, 38], white: 0 }, around: { n: 500, mean: .5, rgb: [150, 142, 190] }, subjectOff: 1 });
  assert.ok(has(fig(.025), 'figure-black')); assert.ok(!has(fig(.07), 'figure-black'));
});

test('the probe’s flat frame: one light from the lens, no ramp, no fill, no edge, and the look comes back after it', () => {
  const stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.set(3, 4.7, 8);
  const lit = () => rig.apply(noEnv(LOOKS.goldenHour), { subject: SUBJECT, size: 'close' });
  lit(); const key = stage.sun.position.clone(), g = rig.shade.lookRampG.value, k = rig.shade.lookRimK.value;
  rig.mute.model = true; lit();
  const toLens = new T.Vector3().subVectors(stage.camera.position, SUBJECT).setY(0).normalize(), toSun = new T.Vector3().subVectors(stage.sun.position, SUBJECT).setY(0).normalize();
  assert.ok(toLens.dot(toSun) > .999, 'the light stands at the lens'); assert.equal(rig.shade.lookRampG.value, 0); assert.equal(rig.shade.lookRimK.value, 0);
  assert.equal(rig.fill.intensity + rig.rim.intensity + rig.bounce.intensity, 0);
  rig.mute.model = false; lit();
  assert.ok(stage.sun.position.distanceTo(key) < 1e-6 && rig.shade.lookRampG.value === g && rig.shade.lookRimK.value === k && rig.fill.intensity > 0);
  assert.ok(g >= 1 && g <= 1.6, `a close shot's ramp ${g}`);
});

test('a lamp has a halo twice its radius wide, in its own colour or the one given; a backlit look’s edge is the key’s colour', () => {
  // rig.practical draws the halo on a canvas: a stand-in for the browser's is enough to see what it is given
  const had = globalThis.document, stops = [];
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop: (at, c) => stops.push([at, c]) }), fillRect() {} }) }) };
  try {
    const stage = fakeStage(), rig = createLookRig(stage, { install: false });
    const N = LOOKS.blueNight.practical, lamp = rig.practical({ ...N, at: [1, 2, 3] });
    assert.ok(lamp.halo, 'the halo is made');
    assert.equal(lamp.halo.scale.x, N.halo * 2, 'as wide as twice its radius');
    const want = new T.Color(N.haloColor).multiplyScalar(N.haloStrength);
    assert.ok(Math.abs(lamp.halo.material.color.b - want.b) < 1e-6 && lamp.halo.material.color.b > lamp.halo.material.color.r, 'pale blue mist round a warm lamp');
    assert.equal('#' + lamp.light.color.getHexString(), N.color, 'the lamp itself keeps its colour');
    // the mist is brightest over a third of its width, not at a point: at 0.4 of the radius it still has a third of its core
    const at04 = stops.find(([at]) => at === .4); assert.ok(at04 && +at04[1].match(/,([\d.]+)\)$/)[1] >= .3, 'a wide shoulder');
    const plain = rig.practical({ color: '#ff9a40', halo: 2 }); assert.equal('#' + plain.halo.material.color.clone().multiplyScalar(2).getHexString(), '#ff9a40', 'with no haloColor, the lamp’s own (at haloStrength 0.5)');
    assert.equal(rig.practical({ color: '#ff9a40' }).halo, null, 'no halo unless asked for');
    lamp.set(0); assert.equal(lamp.halo.visible, false, 'out with its lamp');
  } finally { if (had === undefined) delete globalThis.document; else globalThis.document = had; }
  for (const name of ['backlitFire', 'blueNight', 'overcastBattle']) {
    const stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.set(3, 4.5, 6);
    rig.apply(noEnv(LOOKS[name]), { subject: SUBJECT });
    assert.equal('#' + rig.shade.lookRimColor.value.getHexString(), LOOKS[name].key.color, name + ': the light behind them is what edges them');
  }
  const stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.set(3, 4.5, 6);
  rig.apply(noEnv(LOOKS.pinkDusk), { subject: SUBJECT });
  assert.equal('#' + rig.shade.lookRimColor.value.getHexString(), LOOKS.pinkDusk.rim.color, 'a key in front: the rim’s colour');
});

test('haze begins further out in a close shot, so the far ground keeps its own colours behind a face', () => {
  // goldenHour's haze began 2 subject distances from the lens: 5 blocks in a close-up, and the whole background was
  // one lilac (84% warm, 4 hues; the reference's close-up: 61 / 34, 7 hues, a background of green, peach and orange)
  const cam = new T.Vector3(3, 4.7, .6), d = cam.distanceTo(SUBJECT), H = LOOKS.goldenHour.haze;
  const near = size => { const stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.copy(cam); rig.apply(noEnv(LOOKS.goldenHour), { subject: SUBJECT, size }); return stage.scene.fog.near; };
  assert.ok(H.close >= 4 && H.close <= 5, `haze.close ${H.close}`);
  assert.ok(Math.abs(near('close') - d * H.close) < 1e-6, 'a close shot: from haze.close subject distances');
  assert.ok(Math.abs(near('medium') - d * H.start) < 1e-6, 'a medium: from haze.start');
});

test('a pale face and a ruddy one are brought toward the same cheek: each figure’s gain answers the tone of its own skin', () => {
  // At one light the skill test's pale queen read 0.60 on her lit cheek and its ruddy veteran 0.37 (the reference's
  // cheeks: 0.44-0.51 under three lights). Skin colours as painted, and their luminance in light by the sRGB formula:
  const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, tone = hex => { const n = parseInt(hex.slice(1), 16); return .2126 * lin(n >> 16) + .7152 * lin(n >> 8 & 255) + .0722 * lin(n & 255); };
  const PALE = '#e8967a', RUDDY = '#be5f3c', HAIR = '#703c28', STEEL = '#9aa0a8';
  const person = (skin, x) => {
    const a = new T.Group(); a.head = new T.Group(); a.head.position.y = 1.5; a.add(a.head); a.position.x = x; a.rotation.y = Math.PI;
    a.head.add(new T.Mesh(new T.BoxGeometry(.5, .5, .5), Array.from({ length: 6 }, () => new T.MeshStandardMaterial({ color: skin })))); // the skull: a box, a material a side
    a.head.add(new T.Mesh(new T.BoxGeometry(.56, .2, .56), new T.MeshStandardMaterial({ color: HAIR })));  // brown hair: skin's hue, darker
    a.head.add(new T.Mesh(new T.BoxGeometry(.6, .1, .6), new T.MeshStandardMaterial({ color: STEEL })));   // a helmet band
    a.updateMatrixWorld(true); return a;
  };
  const pale = person(PALE, -1), ruddy = person(RUDDY, 1);
  assert.ok(Math.abs(skinTone(pale.head) - tone(PALE)) < .01, `the pale head reads ${skinTone(pale.head).toFixed(3)} (its skin is ${tone(PALE).toFixed(3)}; hair and steel are not counted)`);
  assert.ok(Math.abs(skinTone(ruddy.head) - tone(RUDDY)) < .01);
  const helm = new T.Group(); helm.add(new T.Mesh(new T.BoxGeometry(), new T.MeshStandardMaterial({ color: STEEL })), new T.Mesh(new T.BoxGeometry(), new T.MeshStandardMaterial({ color: HAIR })));
  assert.equal(skinTone(helm), null, 'a head with no skin to see gives no reading');
  const cam = new T.Vector3(0, 1.6, 6), stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.copy(cam);
  stage.scene.add(pale, ruddy);
  const shot = key => ({ at: 0, name: 'two', cam: () => ({ pos: cam.clone(), look: new T.Vector3(0, 1.5, 0), fov: 30 }), look: { name: 'goldenHour', subject: [pale, ruddy], key, env: 0 } });
  const gains = key => { const sh = shot(key); rig.frame(0, sh, sh.cam()); const i = rig.shade.lookCenters.value[0].x < 0 ? 0 : 1; return [rig.shade.lookGains.value[i], rig.shade.lookGains.value[1 - i]]; };
  const [gp, gr] = gains({}), [fp, fr] = gains({ tone: 0 });
  assert.ok(Math.abs(fp - fr) < .02, 'with the tone off both stand in the same light');
  // what reaches the eye is skin times gain: the two cheeks' light, a factor of 2.4 apart as painted, comes within 1.35
  const apart = (tone(PALE) * gp) / (tone(RUDDY) * gr), was = tone(PALE) / tone(RUDDY);
  assert.ok(was > 2 && apart < 1.35 && apart >= 1, `pale to ruddy ${was.toFixed(2)} as painted, ${apart.toFixed(2)} as lit (each keeps its tone: the pale one stays the paler)`);
  assert.ok(gp / fp >= .7 && gr / fr <= 1.35, 'within 0.7 to 1.35 of the gain without it');
});

// ------------------------------------------------------------------ round 04: a frame drawn with one render (Theater Mode)
// The user on Theater Mode's close-up, 2026-11-26: "background is like look through a semi transparent glass, not smooth
// at all. People's look is quite rough and has a lot of small triangular spike patterns." Two measures name the two
// faults (roughness, edgeTeeth); the shadow map is fitted to the shot (shadowBox, settings.shadowFit); the shadow
// filter loses its per-pixel turn (softShadowKernel). Expected values are worked here by hand.
/** A grey picture (RGBA, 8-bit) from a function of (x, y) giving 0-255. */
const greyFrame = (w, h, f) => { const px = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = Math.round(f(x, y)), i = (y * w + x) * 4; px[i] = px[i + 1] = px[i + 2] = v; px[i + 3] = 255; } return px; };

test('roughness: a blur scores nothing, a pattern of a few pixels scores its amplitude', () => {
  const W = 40, H = 30;
  assert.equal(roughness(greyFrame(W, H, () => 128), W, H), 0, 'a flat region');
  // an even ramp: every box of 5 x 5 is centred on its own middle value, so nothing is left over
  assert.equal(roughness(greyFrame(W, H, (x, y) => 60 + 3 * x + 2 * y), W, H), 0, 'an even ramp (a soft blur seen close)');
  // a checkerboard of 128 +- 20. Round a pixel, a box of 5 x 5 holds 13 of its own colour and 12 of the other: its mean
  // is 128 +- 20/25, so the pixel stands 20 * 24/25 = 19.2 off it; over the region's mean of 128: 19.2 / 128 = 0.15.
  // With a box of 3 x 3 (5 of its own, 4 of the other): 20 * 8/9 = 17.78, over 128: 0.1389
  const checker = greyFrame(W, H, (x, y) => (x + y) % 2 ? 148 : 108);
  assert.equal(roughness(checker, W, H, { radius: 2 }), .15);
  assert.equal(roughness(checker, W, H, { radius: 1 }), .1389);
  // only pixels whose whole box lies in the mask count: with the left half masked off, the right half scores the same
  const mask = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 20; x < W; x++) mask[y * W + x] = 1;
  assert.equal(roughness(checker, W, H, { mask, radius: 2 }), .15);
  // a pattern is found under a gradient: the ramp alone is 0, the ramp with +-6 on every third column is not.
  // (not worked to a value here: a bound. It must be well over the limit a blur is held to, 0.0045)
  const grid = greyFrame(W, H, (x, y) => 100 + x + (x % 3 ? 0 : 6));
  assert.ok(roughness(grid, W, H) > .015, `a grid of 6 levels on a ramp scores ${roughness(grid, W, H)}`);
});

test('the look check names tonight’s background and passes the reference’s', () => {
  const frame = { mean: .4, contrast: .5, black: 0, white: 0, colourfulness: .3, warm: .4, cool: .4, hues: 6, coloured: .8 };
  const kinds = m => judgeLook({ frame, size: 'close', ...m }).map(p => p.kind);
  // measured on pictures, 1280 wide (outputs/skill-tests/cinematic-look/round-04): the bundle's one-render close-up at
  // 5.0 s as the user saw it 0.0177, the reference's blurred background at 0:02 0.0030-0.0034
  assert.ok(kinds({ rough: .0177 }).includes('bg-rough'), 'the frame the user called "semi transparent glass"');
  assert.ok(kinds({ rough: .0051 }).includes('bg-rough'), 'the smoothest of that night’s one-render close-ups (against the fire), by the probe');
  assert.ok(!kinds({ rough: .0032 }).includes('bg-rough'), 'the roughest of the same six close-ups drawn with the gather blur');
  assert.ok(!kinds({ rough: .0034 }).includes('bg-rough'), 'the reference');
  assert.ok(!judgeLook({ frame, size: 'medium', rough: .0177 }).some(p => p.kind === 'bg-rough'), 'a medium shot’s background is blurred by 4-5 pixels: its detail is not judged as noise');
  assert.ok(kinds({ teeth: { value: .6, flips: 120, outline: 200 } }).includes('shadow-teeth'), 'a ragged shadow edge on a face');
  assert.ok(!kinds({ teeth: { value: .05, flips: 10, outline: 200 } }).includes('shadow-teeth'), 'a clean one');
  assert.ok(!kinds({ teeth: { value: .9, flips: 18, outline: 20 } }).includes('shadow-teeth'), 'a shadow of a few pixels is not judged');
});

test('edgeTeeth: a straight edge at any angle scores 0, a comb of spikes scores the pixels a majority filter flips', () => {
  const W = 44, H = 20, rect = { x: 2, y: 2, w: 40, h: 16 };
  const shape = f => { const m = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (f(x, y)) m[y * W + x] = 1; return m; };
  // a level edge: of the 9 pixels round an edge pixel 6 are inside, round the pixel above it 3: neither flips
  assert.deepEqual(edgeTeeth(shape((x, y) => y >= 10), W, H, { rect, radius: 1 }), { value: 0, flips: 0, outline: 40 });
  // an edge at 45 degrees (x + y <= 30): round a pixel on it, 6 of 9 are inside (those with dx + dy <= 0); round the
  // pixel just outside, 3 of 9 (dx + dy <= -1): neither flips. With a box of 5 x 5: 15 and 10 of 25
  assert.equal(edgeTeeth(shape((x, y) => x + y <= 30), W, H, { rect, radius: 1 }).flips, 0);
  assert.equal(edgeTeeth(shape((x, y) => x + y <= 30), W, H, { rect, radius: 2 }).flips, 0);
  // a comb: the lower half (rows 10-19), with a spike one pixel wide and three high (rows 7-9) on every fourth column
  // (x = 4, 8, ... 40: ten spikes). With a box of 3 x 3 (inside when 5 or more of 9 are):
  //   a spike's top pixel (row 7) has 2 round it and its middle pixel (row 8) has 3: both flip to outside
  //   its foot (row 9) has itself, the pixel above and the three below: 5, it stays
  //   the two pixels beside its foot have the foot, the pixel above the foot and three below: 5, they flip to inside
  // so 4 flips a spike, 40 in all. Outline pixels (inside, a 4-neighbour outside): the 3 of each spike (30) and the
  // pixels of row 10 that are not under a spike (40 - 10 = 30): 60. 40 / 60 = 0.667
  const comb = shape((x, y) => y >= 10 || (y >= 7 && x % 4 === 0 && x >= 4 && x <= 40));
  assert.deepEqual(edgeTeeth(comb, W, H, { rect, radius: 1 }), { value: .667, flips: 40, outline: 60 });
});

test('shadowBox: the key’s shadow map covers what the shot shows of the subject, in steps', () => {
  // the frame's height at the subject: 2 · distance · tan(fov / 2). pad 2, k 2, steps 5, 7, 10, 14, 19, 24
  const tall = (fov, d) => 2 * d * Math.tan(fov / 2 / DEG);
  assert.ok(Math.abs(tall(30, 2.6) - 1.393) < .001);
  assert.equal(shadowBox(tall(30, 2.6)), 5, 'the test’s close-up: 2 + 2 x 1.39 = 4.8 blocks');
  assert.equal(shadowBox(tall(36, 5.6)), 10, 'its medium: 2 + 2 x 3.64 = 9.3');
  assert.equal(shadowBox(tall(40, 8.5)), 19, 'a wide: 2 + 2 x 6.19 = 14.4');
  assert.equal(shadowBox(12), 24, 'wider still: the stage’s own 24 blocks');
  assert.equal(shadowBox(1.5), shadowBox(1.4), 'a lens that moves in a little does not rescale the map');
  // a face half a block wide on a 2048 map: 0.5 / (48 / 2048) = 21 texels with the stage's box, 0.5 / (10 / 2048) = 102 fitted
  assert.equal(Math.round(.5 / (2 * 24 / 2048)), 21); assert.equal(Math.round(.5 / (2 * shadowBox(1.39) / 2048)), 102);
});

test('settings.shadowFit fits the key’s shadow map to the shot; without it (an export) the stage’s map is left alone', () => {
  const make = fit => {
    const stage = fakeStage(), cine = stage.cineRenderer = fakeCine(); if (fit) cine.settings.shadowFit = fit;
    const sh = stage.sun.shadow; Object.assign(sh.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 140 }); sh.camera.updateProjectionMatrix();
    sh.mapSize.set(2048, 2048); sh.bias = -.0004; sh.normalBias = .03; // as claudeStage.js makes it in Theater Mode
    const rig = createLookRig(stage, { install: false }); stage.camera.fov = 30; stage.camera.position.set(-2, 4.6, 3.3); stage.camera.updateProjectionMatrix();
    return { stage, rig, sh };
  };
  const SUB = new T.Vector3(-1.45, 4.63, .7); // 2.66 blocks from the lens: the frame is 1.43 blocks tall there
  // an export: nothing of the shadow changes
  const plain = make(null); plain.rig.apply(noEnv(LOOKS.goldenHour), { subject: SUB });
  assert.deepEqual([plain.sh.camera.right, plain.sh.bias, plain.sh.normalBias, plain.sh.radius], [24, -.0004, .03, 1]);
  // Theater Mode's presets
  const { stage, rig, sh } = make({ kernel: true }); rig.apply(noEnv(LOOKS.goldenHour), { subject: SUB });
  assert.deepEqual([sh.camera.left, sh.camera.right, sh.camera.top, sh.camera.bottom], [-5, 5, 5, -5]);
  const texel = 10 / 2048; // 4.9 mm
  // the filter: 5 mm of softness is 1.02 texels; negative, so softShadowKernel's sixteen fixed taps draw it
  assert.ok(Math.abs(sh.radius + .005 / texel) < 1e-9, `radius ${sh.radius}`);
  // depth bias: (1 + radius) texels of the 139 blocks the map's depth spans, against the stage's 0.0004 x 139 = 5.6 cm
  assert.ok(Math.abs(-sh.bias * 139 - 2.024 * texel) < 1e-6 && -sh.bias * 139 < .012, `${(-sh.bias * 139 * 1000).toFixed(1)} mm of depth bias`);
  assert.ok(sh.normalBias < .008, `${(sh.normalBias * 1000).toFixed(1)} mm along the normal (the stage: 30)`);
  // the map's texels stay on the same points of the world: the point the light aims at lies on a texel corner
  const kd = new T.Vector3().subVectors(stage.sun.position, stage.sun.target.position).normalize(), x = new T.Vector3(0, 1, 0).cross(kd).normalize(), y = new T.Vector3().crossVectors(kd, x);
  for (const axis of [x, y]) { const u = stage.sun.target.position.dot(axis) / texel; assert.ok(Math.abs(u - Math.round(u)) < 1e-6, `the target is ${u} texels along the light's axis`); }
  assert.ok(stage.sun.target.position.distanceTo(SUB) < texel, 'moved by under a texel');
  // a subject that sways by a third of a texel does not move the map
  // a subject that sways by a few tenths of a millimetre leaves the map where it is, or steps it by whole texels
  const at = stage.sun.target.position.clone(); rig.apply(noEnv(LOOKS.goldenHour), { subject: SUB.clone().add(new T.Vector3(.0003, 0, .0003)) });
  const moved = stage.sun.target.position.distanceTo(at) / texel;
  assert.ok(moved < .05 || (moved > .95 && moved < 1.46), `the map moved ${moved.toFixed(3)} texels`);
  // a shot without a look gets the stage's map back
  rig.off();
  assert.deepEqual([sh.camera.right, sh.bias, sh.normalBias, sh.radius], [24, -.0004, .03, 1]);
});

test('softShadowKernel: a negative shadow radius is drawn with sixteen fixed taps, a positive one as three.js draws it', () => {
  const stock = T.ShaderChunk.shadowmap_pars_fragment;
  try {
    assert.equal(softShadowKernel(), true, 'three.js still has the filter this replaces');
    const now = T.ShaderChunk.shadowmap_pars_fragment;
    assert.ok(now.includes('if ( shadowRadius < 0.0 )') && now.includes('vogelDiskSample( cineK, 16, 0.0 )'), 'the fixed disc: no per-pixel turn (phi is 0)');
    assert.ok(now.includes('vogelDiskSample( 4, 5, phi )'), 'three’s own five turned taps are still there for a positive radius');
    softShadowKernel(); assert.equal(T.ShaderChunk.shadowmap_pars_fragment, now, 'calling it again changes nothing');
  } finally { T.ShaderChunk.shadowmap_pars_fragment = stock; }
});

// ------------------------------------------------------------------ round 04, part 2: natural, the default look
// The user, 2026-11-26: "blueNight assumed lighting coming from the back, but if the story is just night without lighting
// coming from the back, it creates a glow around people's outline which looks weird because there is no light source
// around. Shouldn't there be a default mode ... [that] works for all kinds of settings?" natural films the scene's own
// light: these tests hold that it adds no light the scene does not declare.
const LENS = [0, 4.6, 6], WHO = [0, 4.6, 0]; // the lens 6 blocks south of the subject, level with it

test('aroundSubject is the opposite of lightDirection: where a light stands round the subject as the lens sees it', () => {
  for (const [az, el, side] of [[30, 20, 1], [80, 10, -1], [140, 35, 1], [175, 5, -1]]) {
    const r = aroundSubject(LENS, WHO, lightDirection(LENS, WHO, az, el, side));
    assert.ok(Math.abs(r.az - az) < 1e-6 && Math.abs(r.el - el) < 1e-6 && r.side === side, `${az} / ${el} / ${side} came back as ${r.az} / ${r.el} / ${r.side}`);
  }
  // worked by hand: the lens is at +z of the subject; a light due west (-x) is 90 degrees round, on the lens's left
  const west = aroundSubject(LENS, WHO, [-1, 0, 0]); assert.ok(Math.abs(west.az - 90) < 1e-9); assert.equal(west.side, -1);
  // a light straight behind the subject (-z) is 180 round; one 45 degrees up toward the lens is 0 round, 45 high
  assert.ok(Math.abs(aroundSubject(LENS, WHO, [0, 0, -1]).az - 180) < 1e-9);
  const up = aroundSubject(LENS, WHO, [0, Math.SQRT1_2, Math.SQRT1_2]); assert.ok(Math.abs(up.az) < 1e-6 && Math.abs(up.el - 45) < 1e-9);
});

test('a plain night has no light from behind and no edge on the outline; the rig draws none', () => {
  const n = naturalLight({ time: 'night' }, LENS, WHO);
  assert.ok(n.keyDir[1] > .92, 'the night sky lights from overhead');
  assert.equal(n.edged, false); assert.equal(n.motivated, false); assert.equal(n.behind.length, 0);
  assert.equal(n.look.rim.intensity, 0); assert.equal(n.look.rim.edge, 0); assert.equal(n.look.key.edge, 0);
  // through the rig, for lenses all round the subject: the rim lamp is dark, the figures' shader adds no band, and the
  // key stands above the subject, never behind it
  for (const cam of CAMERAS.slice(0, 12)) {
    const stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.copy(cam); stage.camera.lookAt(SUBJECT); stage.camera.updateMatrixWorld();
    const shot = { at: 0, name: 'night', cam: () => ({ pos: cam.clone(), look: SUBJECT.clone(), fov: 36 }), look: { name: 'natural', time: 'night', subject: SUBJECT, env: 0 } };
    rig.frame(0, shot, shot.cam());
    assert.equal(rig.rim.intensity, 0, 'no rim lamp'); assert.equal(rig.shade.lookRimK.value, 0, 'no band on the outline'); assert.equal(rig.bounce.intensity, 0);
    const toKey = stage.sun.position.clone().sub(SUBJECT).normalize();
    assert.ok(toKey.y > .92, 'the key is the sky overhead');
    // a light from straight overhead has no side: nothing darkens one side of a figure against the other (a ramp there
    // halved a torch's light on the face it lit, round 04)
    assert.equal(rig.shade.lookRampG.value, 0, 'no side is shaded under a sky overhead');
    assert.equal(rig.current.rimExpected, false, 'natural is never asked for an edge'); assert.equal(rig.current.sourceBehind, false); assert.equal(rig.current.needsSource, true);
    assert.equal(rig.current.name, 'natural');
  }
});

test('a torch lights its own side from where it stands; an edge appears only once it is behind the subject, on its side', () => {
  const torch = at => ({ at, kind: 'fire', color: '#ffa040', intensity: 8 });
  // 2 blocks west of the subject and level: 90 degrees round on the lens's left. Its light there: 8 candela / 2 squared = 2
  const side = naturalLight({ time: 'night', sources: [torch([-2, 4.6, 0])] }, LENS, WHO);
  assert.ok(Math.abs(side.look.rim.az - 90) < 1e-6 && side.rimSide === -1 && Math.abs(side.look.rim.intensity - 2) < 1e-9 && side.look.rim.from === 2);
  assert.equal(side.look.rim.color, '#ffa040'); assert.equal(side.look.rim.edge, 0, 'beside the subject: it lights that side, there is no band');
  assert.equal(side.edged, false); assert.equal(side.motivated, true);
  // 2 blocks behind-left: (-1.414, 0, -1.414) is 135 degrees round. The edge: smoothstep((135 - 100) / 50 = 0.7) = 0.784, half of it: 0.392
  // (the user, 2026-11-27: a band on the outline read as "a weird glow and outline": natural draws none unless the shot says edge: true)
  const plain = naturalLight({ time: 'night', sources: [torch([-Math.SQRT2, 4.6, -Math.SQRT2])] }, LENS, WHO);
  assert.equal(plain.look.rim.edge, 0, 'no band unless the shot asks'); assert.equal(plain.edged, false); assert.equal(plain.motivated, true);
  const back = naturalLight({ time: 'night', edge: true, sources: [torch([-Math.SQRT2, 4.6, -Math.SQRT2])] }, LENS, WHO);
  assert.ok(Math.abs(back.look.rim.az - 135) < 1e-6 && back.rimSide === -1);
  assert.ok(Math.abs(back.look.rim.edge - .5 * (.7 * .7 * (3 - 1.4))) < 1e-9, `edge ${back.look.rim.edge}`); assert.equal(back.edged, true);
  // the same torch on the right of the lens gives its edge on the right
  assert.equal(naturalLight({ time: 'night', sources: [torch([Math.SQRT2, 4.6, -Math.SQRT2])] }, LENS, WHO).rimSide, 1);
  // through the rig: the lamp stands where the torch is, with the torch's own strength, and the band is in its colour
  const stage = fakeStage(), rig = createLookRig(stage, { install: false }); stage.camera.position.set(...LENS); stage.camera.lookAt(new T.Vector3(...WHO)); stage.camera.updateMatrixWorld();
  const shot = { at: 0, name: 'torch', cam: () => ({ pos: new T.Vector3(...LENS), look: new T.Vector3(...WHO), fov: 36 }), look: { name: 'natural', time: 'night', edge: true, subject: new T.Vector3(...WHO), sources: [torch([-Math.SQRT2, 4.6, -Math.SQRT2])], env: 0 } };
  rig.frame(0, shot, shot.cam());
  assert.ok(rig.rim.position.distanceTo(new T.Vector3(-Math.SQRT2, 4.6, -Math.SQRT2)) < 1e-6, 'the lamp is at the torch');
  assert.ok(Math.abs(rig.rim.intensity - 8) < 1e-6, `${rig.rim.intensity} candela`);
  assert.ok(rig.shade.lookRimK.value > .35 && rig.shade.lookRimXZ.value.x < 0, 'the band, toward the torch');
  assert.equal('#' + rig.shade.lookRimColor.value.getHexString(), '#ffa040'); assert.equal(rig.current.sourceBehind, true);
  // the probe's frame "without the rim" keeps the torch's light (it is the scene's) and takes the band away
  rig.mute.rim = true; rig.frame(0, shot, shot.cam()); assert.ok(Math.abs(rig.rim.intensity - 8) < 1e-6 && rig.shade.lookRimK.value === 0); rig.mute.rim = false;
  // a torch that is out is no source
  assert.equal(naturalLight({ time: 'night', sources: [{ ...torch([-2, 4.6, 0]), intensity: 0 }] }, LENS, WHO).lamps.length, 0);
});

test('the sun where the set has it: in front it models the face and edges nothing; behind, its colour edges the outline', () => {
  const front = naturalLight({ time: 'day' }, LENS, WHO);
  assert.ok(front.key.az < 100 && front.look.key.edge === 0 && !front.edged);
  // the set's sun behind the subject and 30 degrees up: (0, 0.5, -0.866) is 180 round
  const unasked = naturalLight({ time: 'day', sun: [0, .5, -.866] }, LENS, WHO);
  assert.ok(unasked.look.key.edge === 0 && !unasked.edged && unasked.motivated, 'the sun behind the subject: no band unless asked');
  const back = naturalLight({ time: 'day', edge: true, sun: [0, .5, -.866] }, LENS, WHO);
  assert.ok(Math.abs(back.key.az - 180) < 1e-6 && back.edged && back.motivated && Math.abs(back.look.key.edge - .7) < 1e-9, 'a full edge: 0.25 + 0.45');
  assert.ok(Math.abs(back.look.fill.intensity - 2 * front.look.fill.intensity) < 1e-9, 'the face is in the shade of the sun: twice the fill');
  // a moon is a declared source that takes the place of the night sky
  const moon = naturalLight({ time: 'night', edge: true, sources: [{ kind: 'moon', dir: [.3, .5, -.8] }] }, LENS, WHO);
  assert.ok(moon.key.az > 150 && moon.edged && moon.look.key.color === '#c4d0f4');
  // every time of day gives a whole look: its key no brighter than the day's, its ambient its own sky's colours
  for (const [time, K] of Object.entries(NATURAL_TIMES)) {
    const L = naturalLight({ time }, LENS, WHO).look;
    assert.equal(L.time, time); assert.ok(L.key.intensity <= NATURAL_TIMES.day.sun.intensity && L.blur.close >= 40 && L.exposure > .7 && L.exposure < 1.3, time);
    assert.deepEqual(L.ambient, K.ambient); assert.ok(L.bloom.threshold >= 1, `${time}: bloom only on what gives light`);
  }
  assert.throws(() => naturalLight({ time: 'teatime' }, LENS, WHO), /no time/);
});

test('natural is the default by choice: a rig made with it lights a shot that names no look; a rig made without leaves it alone', () => {
  const shot = { at: 0, name: 'plain', cam: () => ({ pos: new T.Vector3(...LENS), look: new T.Vector3(...WHO), fov: 36 }) };
  const plain = fakeStage(), rigA = createLookRig(plain, { install: false }); plain.camera.position.set(...LENS);
  rigA.frame(0, shot, shot.cam()); assert.equal(rigA.current.on, false, 'as it always was: the film lights the shot itself');
  assert.equal(rigA.shots([shot])[0], shot, 'and no lens from the rig');
  const st = fakeStage(), rigB = createLookRig(st, { install: false, default: { name: 'natural', time: 'dusk', env: 0 } }); st.camera.position.set(...LENS);
  rigB.frame(0, shot, shot.cam()); assert.equal(rigB.current.name, 'natural'); assert.equal(rigB.current.look.time, 'dusk');
  const lens = rigB.shots([shot])[0].cam(0, 0).lens; assert.ok(lens && lens.fstop > 0, 'the default look brings its lens');
  // a shot opts out with look: false, and a look the shot names itself wins
  rigB.frame(0, { ...shot, look: false }, shot.cam()); assert.equal(rigB.current.on, false);
  rigB.frame(0, { ...shot, look: { name: 'goldenHour', subject: new T.Vector3(...WHO), env: 0 } }, shot.cam()); assert.equal(rigB.current.name, 'goldenHour');
  // a function gives each scene its own setting
  const rigC = createLookRig(fakeStage(), { install: false, default: s => ({ name: 'natural', time: s.scene === 'cellar' ? 'interior' : 'day', env: 0 }) });
  rigC.frame(0, { ...shot, scene: 'cellar' }, shot.cam()); assert.equal(rigC.current.look.time, 'interior');
});

test('the check names a rim with nothing to give it, and passes the same shot with a lamp declared or under natural', () => {
  const frame = { mean: .25, contrast: .5, black: .02, white: 0, colourfulness: .2, warm: .4, cool: .4, hues: 5, coloured: .8, p50: .12 };
  const kinds = m => judgeLook({ frame, size: 'medium', night: true, ...m }).map(p => p.kind);
  const glow = { gain: .3, share: .5 }; // what the edge of blueNight adds on the outline
  // the user's case: a plain night under blueNight, no lamp behind the figures
  assert.ok(kinds({ needsSource: true, sourceBehind: false, rimLight: glow }).includes('unmotivated-rim'));
  // the same look with the lamp behind the figures declared
  assert.ok(!kinds({ needsSource: true, sourceBehind: true, rimLight: glow }).includes('unmotivated-rim'));
  // the same night under natural: no edge is drawn, none is asked for
  const plain = kinds({ needsSource: true, sourceBehind: false, rimExpected: false, rimLight: { gain: 0, share: 0 } });
  assert.ok(!plain.includes('unmotivated-rim') && !plain.includes('no-rim'), plain.join(','));
  // the pale edge of sky light of a day look needs no declared source
  assert.ok(!kinds({ needsSource: false, sourceBehind: false, rimLight: glow }).includes('unmotivated-rim'));
  // and which looks ask: the ones that stage a light behind the figures
  assert.deepEqual(Object.keys(LOOK_ASSUMES).filter(n => LOOK_ASSUMES[n].behind).sort(), ['backlitFire', 'blueNight', 'duskSmoke', 'natural']);
  assert.deepEqual(Object.keys(LOOK_ASSUMES).sort(), Object.keys(LOOKS).sort(), 'every look says what it assumes');
  // sourceBehind: a lamp behind the subject counts, one in front of it does not, one that is out does not
  const at = z => ({ sources: [{ at: [0, 4.6, z], kind: 'lamp', intensity: 6 }] });
  assert.equal(sourceBehind(at(-3), LENS, WHO), true); assert.equal(sourceBehind(at(3), LENS, WHO), false);
  assert.equal(sourceBehind({ sources: [{ at: [0, 4.6, -3], kind: 'lamp', intensity: 0 }] }, LENS, WHO), false); assert.equal(sourceBehind({}, LENS, WHO), false);
});

test('natural keeps a film’s own light: a shot that names no time of day is lit by what the film put on the stage', () => {
  // the film's own setup, as its light() leaves the stage (claudeStage.js applyLook): a sun from the south-west, its
  // colour and strength, the sky's ambient light, the haze, the exposure
  const filmLight = stage => {
    stage.sun.position.set(-31.5, 54.6, 31.5); stage.sun.target.position.set(0, 3, 0); stage.sun.color.set('#fff0d8'); stage.sun.intensity = 2.9;
    stage.hemi.color.set('#d8e6f6'); stage.hemi.groundColor.set('#8a8a6a'); stage.hemi.intensity = 1.5;
    stage.scene.fog.color.set('#d4dde4'); stage.scene.fog.near = 30; stage.scene.fog.far = 120; stage.renderer.toneMappingExposure = 1.0;
  };
  const seen = stage => JSON.stringify([stage.sun.color.getHexString(), stage.sun.intensity, stage.sun.position.clone().sub(stage.sun.target.position).normalize().toArray().map(v => +v.toFixed(6)),
    stage.hemi.color.getHexString(), stage.hemi.groundColor.getHexString(), stage.hemi.intensity, stage.scene.fog.color.getHexString(), stage.scene.fog.near, stage.scene.fog.far, stage.renderer.toneMappingExposure]);
  const stage = fakeStage(), cine = stage.cineRenderer = fakeCine(), rig = createLookRig(stage, { install: false, default: 'natural' }); stage.camera.position.set(...LENS);
  const shot = { at: 0, name: 'plain', cam: () => ({ pos: new T.Vector3(...LENS), look: new T.Vector3(...WHO), fov: 36 }) };
  filmLight(stage); const before = seen(stage), grade = JSON.stringify([cine.bloom, cine.settings.saturation, cine.settings.contrast, cine.settings.shafts, cine.settings.sunAngle]);
  assert.equal(rig.keeps(shot), true, 'the film’s light() must go on lighting this shot');
  rig.frame(0, shot, shot.cam());
  assert.equal(seen(stage), before, 'the sun’s place, colour and strength, the ambient light, the haze and the exposure are the film’s');
  assert.equal(JSON.stringify([cine.bloom, cine.settings.saturation, cine.settings.contrast, cine.settings.shafts, cine.settings.sunAngle]), grade, 'and its bloom, grade, lit air and sun softness');
  assert.equal(rig.sky.visible, false, 'the stage’s own sky is not replaced');
  assert.equal(rig.current.name, 'natural'); assert.equal(rig.current.look.own, true);
  // what natural adds: a weak fill near the lens in the stage's own colours (a tenth of the sun: 0.29), and the lens
  const away = Math.max(9, 6 * 1.25);
  assert.ok(Math.abs(rig.fill.intensity - .29 * away * away) < 1e-6, `fill ${rig.fill.intensity}`);
  assert.equal('#' + rig.fill.color.getHexString(), '#' + new T.Color('#d8e6f6').lerp(new T.Color('#8a8a6a'), .4).getHexString());
  assert.ok(rig.shots([shot])[0].cam(0, 0).lens.fstop > 0, 'the background goes soft');
  assert.ok(cine.settings.lensTaps === 28 && cine.settings.lensFill === .95);
  // nothing of the figures' own light is changed: no gain, no ramp, no shade tint, no cap, no band, no rim lamp
  assert.equal(rig.shade.lookGainDef.value, 1); assert.equal(rig.shade.lookRampG.value, 0); assert.equal(rig.shade.lookRimK.value, 0); assert.equal(rig.rim.intensity, 0);
  assert.deepEqual(rig.shade.lookShadeTint.value.toArray(), [1, 1, 1]); assert.equal(rig.shade.lookSpecCap.value, 1e6);
  // a shot that asks for it gets each figure's exposure for its face (the film's light on the figures is then changed)
  rig.frame(0, { ...shot, look: { name: 'natural', expose: true } }, shot.cam()); assert.ok(rig.shade.lookRampG.value > 0 && rig.shade.lookSpecCap.value < 1);
  // a shot that names a time of day is lit by natural's own table, and the film's light() is not needed for it
  assert.equal(rig.keeps({ ...shot, look: { name: 'natural', time: 'night' } }), false); assert.equal(rig.keeps({ ...shot, look: { name: 'goldenHour' } }), false);
  // the film's sun behind the subject: its colour edges the outline, at 0.6 of what natural's own sun would draw (0.7 x 0.6)
  assert.equal(naturalLight({}, LENS, WHO, { dir: [0, .5, -.866], color: '#fff0d8', intensity: 2.9, ambient: { sky: '#d8e6f6', ground: '#8a8a6a', intensity: 1.5 } }).look.key.edge, 0, 'the own sun of a film behind the subject: no band unless asked');
  const back = naturalLight({ edge: true }, LENS, WHO, { dir: [0, .5, -.866], color: '#fff0d8', intensity: 2.9, ambient: { sky: '#d8e6f6', ground: '#8a8a6a', intensity: 1.5 } });
  assert.ok(Math.abs(back.look.key.edge - .42) < 1e-9 && back.look.own === true && back.look.key.color === '#fff0d8' && back.look.key.intensity === 2.9);
  // Theater Mode's fitted shadow map: the map is centred on the subject, and the light still comes from where the film put it
  filmLight(stage); cine.settings.shadowFit = { kernel: true }; const dir = stage.sun.position.clone().sub(stage.sun.target.position).normalize();
  rig.frame(0, shot, shot.cam());
  assert.ok(stage.sun.target.position.distanceTo(new T.Vector3(...WHO)) < .03, 'the map’s middle is the subject');
  assert.ok(stage.sun.position.clone().sub(stage.sun.target.position).normalize().distanceTo(dir) < 1e-6, 'the direction is the film’s');
  assert.equal(stage.sun.shadow.camera.right, 10, 'a medium shot 3.9 blocks tall: 2 + 2 x 3.9 = 9.8, the 10-block step');
});

test('under a film\'s own light, natural caps a mirror highlight only when the shot asks', () => {
  const light = { dir: [.4, .7, .5], color: '#fff0d8', intensity: 3, ambient: { sky: '#a8c8f0', ground: '#8a9468', intensity: .5 } };
  const of = setting => naturalLight(setting, [0, 1.6, 4], [0, 1.6, 0], light).look, plain = of({}), capped = of({ specCap: .55 });
  assert.equal(plain.specCap, 1e6); assert.equal(capped.specCap, .55);
  assert.deepEqual({ ...capped, specCap: 0 }, { ...plain, specCap: 0 }, 'nothing else of the look changes');
});
