import * as T from 'three';
import { blockTex, blockMaterial, texBox } from '../../../../claudeStage.js';
import { gateLeaves, fire } from '../../../../brokenSetsGemini4.js';
import { buildWatchtower } from '../../sets.js';
import * as K from '../common.js';
import { BLOCKS as B } from '../../../../../blocks.js';
import { HITS } from './timeline.js';
import { DAWN } from '../clip01/sets.js';
import { createMinecraftSword } from '../../../../minecraftWeapons.js';
import { standItem } from '../../../../skillTests/armActingMoves.js';

// Clip 24's place (V.1): Yan's Frost-Iron Keep by episode 1's own sets, unchanged (its walls x 87..105, z -79..-61, the walk at y 12, the gate a 3 x 3 m opening in the wall's south face, which the story calls the north gate), with episode 2's
// watchtower on its south-east corner (sets.js watchtower, CONTINUITY 2.8), the game's land to the horizon, winter dawn. Hand-made (clips/INVENTIONS.md I24-1..): the snow cloaks (snowCloak.js), the gate's leaves (episode 1's gateLeaves, as its clip 2 hangs them),
// the ram (episode 1's clip 16 ram, copied: its sets are not exported), four ladders, the raid banner, the fire arrows and the roof fire (episode 1's burningRoofs fire patch on fixed sites: its own sites are the Citadel's roofs), the scroll.
export const F = 12;                                                      // the wall's walk
export const GATE = { x: 96.5, z: -59.9 };                                // the gate's leaves (episode 1's clip 2 hangs them here)
export const RAM_HIT = -56.47, RAM_PULL = 1.15;                           // the ram's middle (z) when its head meets the oak, and drawn back
export const BANNER_AT = [89.3, -53.2];                                   // the raid banner, beside the Chief
K.SCENE_LIGHT.e2Yan = { place: 'yan', focus: [97, 8, -50], fogNear: 120, fogFar: 520, horizon: 0xe6edf4, shadow: 54 };
/** Yan's own weather at dawn (episode 1 clip 2's LIGHT_YAN, the sun low and warm in the east). */
export const LIGHT_DAWN = { ...K.LIGHT_I, sun: [.82, .27, .36], sunColor: 0xffe2bc, sunI: 2.3, hemiSky: 0xd2e2ff, hemiGround: 0xc4ccd8, hemiI: .95, top: 0x6f94c8, glow: 0xf6efe6, fog: 0xe6edf4 };
export const ROOF_FIRES = [[103.4, 24.9, -61.0, 1.35], [105.5, 25.1, -61.0, 1.6], [107.4, 24.7, -61.0, 1.35], [104.2, 23.2, -63.4, 1.2], [106.8, 23.2, -63.4, 1.2], [104.6, 23.2, -58.7, 1.2], [106.6, 23.2, -58.7, 1.2]];   // the roof's ridge and slopes (yan coordinates)

// East-Hollow's hall's two torches (clip22/sets.js LANTERNS) and its light key (clip22/sets.js e2Hall22, copied: in this page's memory only)
const HALL_TORCHES = [[70.5, 5, -37.5], [65.5, 5, -37.5]];
K.SCENE_LIGHT.e2Hall24 = { place: 'eastPalace', focus: [68, 4, -36], fogNear: 90, fogFar: 420, horizon: 0xd6e2ea, shadow: 18 };

/**
 * The white field before Yan's keep (places.js `yanSnow`; exported 2026-12-15 so another clip's world raises it, as clip 25's Chief flash does): from the keep's
 * south side out (own x 58..116, z -56..62) every tree, bush and snow layer cleared and the ground the game's snow block (the review: the joke needs white ground).
 * st: the world's edit context (buildWorld's `edit`); the caller relights.
 */
export function snowField(st) {
  const [fox, , foz] = K.placeAt('yan', [0, 0, 0]);
  const ch = (x, z) => st.world.getChunk(Math.floor(x / 16), Math.floor(z / 16)), vox = (x, y, z) => ch(x, z)?.getVoxel((x % 16 + 16) % 16, y, (z % 16 + 16) % 16);
  for (let x = 58; x <= 116; x++) for (let z = -56; z <= 62; z++) {
    const wx = x + fox, wz = z + foz, top = vox(wx, 3, wz);
    if (top === undefined || top === B.AIR) continue;
    for (let y = 4; y <= 34; y++) { const id = vox(wx, y, wz); if (id && /LEAVES|LOG|SNOW|ICE|FERN|GRASS|BUSH|MOSS/.test(Object.keys(B).find(k => B[k] === id) ?? '')) st.put(wx, y, wz, B.AIR); }
    st.put(wx, 3, wz, B.SNOW);
  }
}

async function buildRam(scene) {
  const [log, roof, iron] = await Promise.all(['dark_oak_log', 'oak_planks', 'blackstone'].map(async key => blockMaterial(await blockTex(key + '.png'))));
  const frame = new T.Group(), trunk = new T.Group();
  scene.add(frame); frame.add(trunk); frame.name = 'batteringRam';
  texBox(trunk, [.68, .68, 5.4], [0, 1.45, 0], log);
  texBox(trunk, [.86, .86, .95], [0, 1.45, -2.95], iron);
  for (const side of [-1, 1]) {
    texBox(frame, [.24, .24, 4.6], [1.25 * side, 3.05, 0], log);
    texBox(frame, [1.9, .18, 5.4 - (side > 0 ? .04 : 0)], [.78 * side, 3.35, 0], roof).rotation.z = -.48 * side;
    for (const z of [-2, 2]) texBox(frame, [.28, 2.75, .28], [1.25 * side, 1.75, z], log);
  }
  const wheels = [-1.9, 1.9].flatMap(z => [-1.38, 1.38].map(x => {
    const pivot = new T.Group(); pivot.position.set(x, .62, z); frame.add(pivot);
    const wheel = new T.Mesh(new T.CylinderGeometry(.62, .62, .24, 12), log); wheel.rotation.z = Math.PI / 2; wheel.castShadow = true; pivot.add(wheel);
    return pivot;
  }));
  return { frame, trunk, wheels };
}

export async function makeSets() {
  // the field before the keep is bare white snow (the review: the joke needs white ground, no spruce, no dark rock): its trees cleared and its surface the snow block, from the keep's south side out to 60 m
  const edit = st => {
    buildWatchtower(st);
    snowField(st);
    // B-34 follow-up (2026-12-15): the Ilian flash under aa-help p2 is clip 22's hall (clip22/sets.js seenWorld, copied): East-Hollow's hall door 5 m wide and 4 m high, the game's torch at each end of the dais
    const eput = (x, y, z, id) => { const [wx, , wz] = K.placeAt('eastPalace', [x + .5, 0, z + .5]).map(Math.floor); st.put(wx, y, wz, id); };
    for (let x = 66; x <= 70; x++) for (let y = 4; y <= 7; y++) eput(x, y, -34, B.AIR);
    for (const [x, y, z] of HALL_TORCHES) eput(Math.floor(x), y, Math.floor(z), B.TORCH);
    // B-33 (2026-12-15): the toss flash under the Chief's "Nobody listens to your Emperor" is clip 1's, on its own ground (clip01/sets.js:22-27): East-Hollow's yard where a realm's lord
    // tosses the decree back (own x 38..54, z -24..-8), cleared of anything standing and grassed, its ground at y 4
    for (let x = 38; x <= 54; x++) for (let z = -24; z <= -8; z++) { const [wx, , wz] = K.placeAt('eastPalace', [x + .5, 0, z + .5]).map(Math.floor); st.put(wx, 2, wz, B.DIRT); st.put(wx, 3, wz, B.GRASS); for (let y = 4; y <= 16; y++) st.put(wx, y, wz, B.AIR); }
    st.world.light?.relightAll?.();
  };
  const W = await K.buildWorld({ gameLand: true, merge: true, places: ['yan', 'eastPalace'], edit });
  const { stage } = W, { scene } = stage;
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  K.gameLook(stage);
  const at = (x, y, z) => K.placeAt('yan', [x, y, z]);
  const [OX, , OZ] = at(0, 0, 0);
  const groundY = (x, z) => { const g = stage.groundAt?.(x + OX, z + OZ); return typeof g === 'number' && isFinite(g) ? g : 4; };
  let key = null;
  // (B-33: the toss flash is lit as clip 1 lights it, East-Hollow's grey dawn, clip01/sets.js:43-45; Yan's snow dawn everywhere else)
  K.SCENE_LIGHT.e2Toss = { place: 'eastPalace', focus: [46, 4, -16], fogNear: 90, fogFar: 420, horizon: 0xd6e2ea, shadow: 26 };
  const light = (site = 'yan') => { const k = site === 'toss' ? 'e2Toss' : site === 'hall' ? 'e2Hall24' : 'e2Yan'; if (key === k) return; key = k; stage.groundPlane.material.color.set(k === 'e2Yan' ? 0xe8eef4 : 0x5d7a3e); K.applyLight(stage, k === 'e2Toss' ? DAWN : k === 'e2Hall24' ? K.LIGHT_I : LIGHT_DAWN, k); };
  // the hall's light (clip22/sets.js:95-98, copied): its door's grey light, a fill, a lamp's warmth at each torch, declared to the look
  const eastAt = (x, y, z) => K.placeAt('eastPalace', [x, y, z]), hallSources = [];
  const pl = (c, i, r, d, p, kind) => { const l = new T.PointLight(c, i, r, d); l.position.set(...p); scene.add(l); hallSources.push({ at: p, kind, color: '#' + new T.Color(c).getHexString(), intensity: i }); return l; };
  pl(0xcfd9e8, 10, 9, 1.5, eastAt(68.5, 4 + 2.2, -33.4), 'window'); pl(0xdfe4ee, 5, 10, 1.4, eastAt(68.5, 4 + 2.9, -35.6), 'lamp');
  for (const [x, y, z] of HALL_TORCHES) pl(0xffb066, 5.5, 6.5, 1.6, eastAt(Math.floor(x) + .5, y + .6, Math.floor(z) + .5), 'torch');
  // the sealed decree of the toss flash (clip01/sets.js:60-66, 84: one sheet of the game's paper, its red wax on its face)
  const decree = new T.Group(); { const g = await createMinecraftSword(null, 'paper', { length: 1, depth: .05, metalness: 0, roughness: .9 }), src = g.children[0]; standItem(src.geometry, .3);
    const m = new T.Mesh(src.geometry, src.material); m.castShadow = true; decree.add(m); const w = new T.Mesh(new T.CylinderGeometry(.045, .05, .014, 14), new T.MeshStandardMaterial({ color: 0xb02a22, roughness: .45 })); w.rotation.x = Math.PI / 2; w.position.set(0, -.02, .012); decree.add(w); }
  decree.visible = false; scene.add(decree);
  const mat = (c, r = .85) => new T.MeshStandardMaterial({ color: c, roughness: r });
  const box = (g, sz, p, c, r) => { const m = new T.Mesh(new T.BoxGeometry(...sz), mat(c, r)); m.position.set(...p); m.castShadow = m.receiveShadow = true; g.add(m); return m; };

  // ---- the gate's leaves (episode 1's, the opening's own 3 m): closed, they shudder on each hit
  const gate = gateLeaves(scene, at(GATE.x, 4, GATE.z)); gate.scale.setScalar(3 / 7);
  // ---- the ram (episode 1 clip 16's, copied) with its torches' flames
  const ram = await buildRam(scene);
  // ---- four ladders (I24-3): two rails and rungs, 9.4 m, lying along +z from the base, raised against the wall on arrival
  const LADDER_L = 9.4, ladders = [86.4, 87.9, 89.5].map(x => {   // (B-21 skills round: 86.8, 88.9, 91.0 -> 86.4, 87.9, 89.5, out of CROWD S3's line to the Chief in ct2)
    const g = new T.Group(); g.name = 'ladder'; scene.add(g);
    for (const s of [-1, 1]) box(g, [.09, .09, LADDER_L], [s * .32, 0, LADDER_L / 2], 0x7a5a34);
    for (let i = 1; i < 21; i++) box(g, [.64, .06, .06], [0, 0, i * LADDER_L / 21], 0x8a6a3e);
    g.userData.x = x; g.visible = false; return g;
  });
  // ---- the raid banner (I24-2): the game's banner shape (a 2/16 pole, a 14/16 by 12/16 cloth, one plain tinted cloth) at 3.2 times its size in a dark, tattered tint, a ragged hem
  const banner = new T.Group(); banner.name = 'raid banner'; scene.add(banner);
  { const H = 3.4, b = (sz, p, c) => box(banner, sz, p, c, .95);
    b([.09, H, .09], [0, H / 2, 0], 0x4a3220); b([.14, .14, .14], [0, H + .05, 0], 0x1c1a20);
    b([.04, 1.6, 1.12], [0, H - .95, .02], 0x26202e);
    [[-.46, .5], [-.2, .72], [.06, .38], [.3, .62], [.5, .3]].forEach(([z, l], i) => b([.038, l, .2], [0, H - 1.75 - l / 2 + .02, z + .02], i % 2 ? 0x2c2434 : 0x201a28));
    const [bx, bz] = BANNER_AT; banner.position.set(...at(bx, groundY(bx, bz), bz)); banner.rotation.y = -.18; banner.userData.base = banner.position.clone(); }
  // ---- the roof fire (episode 1's burningRoofs patch: the game's fire cross and texture, seven to a patch, flickering on the film's clock) on fixed sites of the watchtower's roof, and a light on three of them
  const fireTex = await blockTex('fire.svg'), cross = (() => {
    const a = new T.PlaneGeometry(1, 1).translate(0, .5, 0).toNonIndexed(), b2 = a.clone(); a.rotateY(Math.PI / 4); b2.rotateY(-Math.PI / 4);
    const g = new T.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(k, new T.Float32BufferAttribute([...a.attributes[k].array, ...b2.attributes[k].array], n)); return g; })();
  const fireMat = new T.MeshBasicMaterial({ map: fireTex, alphaTest: .3, side: T.DoubleSide, color: new T.Color(1.5, 1.35, 1.2) }), fireMatB = fireMat.clone();
  fireMatB.map = fireTex.clone(); fireMatB.map.repeat.set(-1, 1); fireMatB.map.offset.set(1, 0); fireMatB.map.needsUpdate = true;
  const roofLights = [];
  const fires = ROOF_FIRES.map(([x, y, z, size], i) => {
    const g = new T.Group(); g.position.set(...at(x, y, z)); scene.add(g);
    for (let j = 0; j < 7; j++) { const a = j * 2.4 + i, d = j ? .5 + .4 * ((j * 7 + i) % 3) / 2 : 0, sz = (1.9 + .5 * ((i * 37) % 5) / 5) * size * (j ? .8 + .1 * (j % 3) : 1);
      const m = new T.Mesh(cross, fireMat); m.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); m.scale.setScalar(sz); m.userData.sz = sz; m.castShadow = false; g.add(m); }
    g.visible = false;
    if (i % 2 === 0) { const l = new T.PointLight(0xff7a2a, 0, 26, 2); l.position.set(...at(x, y + 1.6, z)); scene.add(l); roofLights.push(l); }
    return { g, x, y, z };
  });
  const roofFire = { fires, update(t, t0) {
    const k = t0 === null || t < t0 ? 0 : Math.min(1, (t - t0) / 1.6), ease = k * k * (3 - 2 * k);
    fires.forEach((f, i) => { const tt = t + 2.3 * i, on = k > 0 && t >= t0 + .12 * i; f.g.visible = on; if (!on) return;
      const grow = Math.min(1, (t - t0 - .12 * i) / 1.2); f.g.children.forEach((m, j) => { const u = tt + j * .7; m.scale.set(m.userData.sz * grow * (1 + Math.sin(u * 23) * .06), m.userData.sz * grow * (1 + Math.sin(u * 17) * .1), m.userData.sz * grow); m.material = Math.floor(u * 8) % 2 ? fireMatB : fireMat; }); });
    roofLights.forEach((l, i) => { l.intensity = 46 * ease * (.85 + .15 * Math.sin(t * 17 + i)); });
  } };
  // ---- the fire arrows (I24-4): a 0.85 m shaft with a small flame, on a ballistic arc from the raiders' crossbows to the roof; the landed ones stand in the spruce
  const ARROWS = Array.from({ length: 22 }, (_, i) => {
    const g = new T.Group(); g.name = 'fire arrow'; scene.add(g); box(g, [.035, .035, .85], [0, 0, 0], 0x5a3a1a); box(g, [.06, .06, .14], [0, 0, -.46], 0x6a6e74);
    const fl = new T.Mesh(cross, fireMat); fl.scale.set(.5, .5, .5); fl.position.set(0, -.05, -.55); fl.rotation.x = 0; g.add(fl); g.visible = false; g.userData.fl = fl;
    const from = [97 + ((i * 53) % 17) - 8 + 8, 5, -44 + ((i * 29) % 7)], to = [103.2 + (i * 1.37) % 5.2, 21.4 + (i % 3) * .6, -63.8 + (i % 4) * .9];
    return { g, t0: 23.2 + (i % 11) * .11 + Math.floor(i / 11) * .95, dur: 1.15 + (i % 3) * .08, from: [from[0] - 6 + (i % 5) * 2.5, from[1], from[2]], to };
  });
  const arrowAt = t => ARROWS.forEach(a => { const u = (t - a.t0) / a.dur; if (u < 0) { a.g.visible = false; return; }
    const k = Math.min(1, u), ap = at(...a.from), bp = at(...a.to), p = new T.Vector3().lerpVectors(new T.Vector3(...ap), new T.Vector3(...bp), k); p.y += 7 * 4 * k * (1 - k) * .55;
    const v = new T.Vector3().lerpVectors(new T.Vector3(...ap), new T.Vector3(...bp), 1).sub(new T.Vector3(...ap)); v.y += 7 * 4 * (1 - 2 * k) * .55; v.normalize();
    a.g.visible = true; a.g.position.copy(p); a.g.quaternion.setFromUnitVectors(new T.Vector3(0, 0, -1), v); a.g.userData.fl.visible = u < 1; });
  // ---- the scroll (I24-5): East-Hollow's crimson scroll, two gold rods and a crimson sheet; the clip sizes it between his hands
  const scroll = new T.Group(); scroll.name = 'scroll'; scene.add(scroll);
  const sheet = box(scroll, [.012, .34, 1], [0, 0, 0], 0xa8281e, .8), rods = [-1, 1].map(s => box(scroll, [.04, .42, .04], [0, 0, s * .5], 0xd8b040, .45)); rods.forEach(r => r.castShadow = true);
  // ---- snow dust shaken from the lintel on each hit (I24-3): white specks that fall and fade over a second
  const DUST_N = 70, dgeo = new T.BufferGeometry(), dpos = new Float32Array(DUST_N * 3), dmat = new T.PointsMaterial({ color: 0xffffff, size: .11, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false });
  dgeo.setAttribute('position', new T.BufferAttribute(dpos, 3)); const dust = new T.Points(dgeo, dmat); dust.frustumCulled = false; scene.add(dust);
  const hs = (i, k) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  const dustAt = t => { let k = -1; for (let i = 0; i < HITS.length; i++) if (HITS[i] <= t) k = i; const d = k < 0 ? 9 : t - HITS[k]; dmat.opacity = d < 1.4 ? Math.max(0, 1 - d / 1.4) * .95 : 0; if (d >= 1.4) return;
    for (let i = 0; i < DUST_N; i++) { const [x, y, z] = at(GATE.x - 1.6 + 3.2 * hs(i, 1) + (hs(i, 4) - .5) * .6 * d, 7.6 - .4 * hs(i, 2) - (1.2 + 2.6 * hs(i, 3)) * d - 4.2 * d * d * .5, GATE.z - .15 + .5 * hs(i, 5) * d); dpos[i * 3] = x; dpos[i * 3 + 1] = Math.max(y, 4.05); dpos[i * 3 + 2] = z; } dgeo.attributes.position.needsUpdate = true; };
  // ---- crossbow bolts: a pool of 14 that loose from the raiders' line at the wall's top, one flight .7 s, again and again from 29 s (I24-4)
  const BOLTS = Array.from({ length: 14 }, (_, i) => { const g = new T.Group(); g.name = 'bolt'; scene.add(g); box(g, [.04, .04, .55], [0, 0, 0], 0x4a3220); box(g, [.07, .07, .1], [0, 0, -.3], 0x6a6e74); g.visible = false; return g; });
  const boltAt = t => BOLTS.forEach((g, i) => { const tt = t - 29 - i * .17, c = Math.floor(tt / 1.9), u = (tt - c * 1.9) / .75; if (tt < 0 || u > 1) { g.visible = false; return; }
    const fx = 84 + 26 * hs(i, c), fz = -47 + 3 * hs(i, c + 7), tx = 86 + 20 * hs(i, c + 3), ty = 9.5 + 3.6 * hs(i, c + 5), tz = -60.4,
      a = new T.Vector3(...at(fx, 5.6, fz)), b = new T.Vector3(...at(tx, ty, tz)), p = new T.Vector3().lerpVectors(a, b, u); p.y += 3.2 * 4 * u * (1 - u);
    const v = b.clone().sub(a); v.y += 3.2 * 4 * (1 - 2 * u); g.visible = true; g.position.copy(p); g.quaternion.setFromUnitVectors(new T.Vector3(0, 0, -1), v.normalize()); });
  const sources = [...ROOF_FIRES.filter((_, i) => i % 2 === 0).map(([x, y, z]) => ({ at: at(x, y + 1.6, z), kind: 'fire', color: '#ff8a3c', intensity: 6 }))];
  return { hallSources, eastAt, decree, dustAt, boltAt, stage, scene, W, light, at, groundY, gate, ram, ladders, LADDER_L, banner, roofFire, arrowAt, scroll, sheet, rods, lightSources: sources, OX, OZ };
}
