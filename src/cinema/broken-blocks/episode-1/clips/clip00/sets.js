import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { ItemVisuals } from '../../../../../itemVisuals.js';
import { blockMaterial, blockTex, texBox } from '../../../../claudeStage.js';
import { beam, EMBLEMS, fire, flag } from '../../../../brokenSetsGemini4.js';
import * as K from '../common.js';
import { buildGate } from '../clip16/gate.js';
import { buildStudioFloor, createBlockStudioLogo } from '../../../../cineStudioLogo.js';

// Clip 0's world (B-64, 2026-12-09): clip 17's, copied (its sets are not exported): the Citadel at the siege's night, the gate (clip 16's, built here with its own blows), the ram, the fires, the beacon's pillar;
// and, far from every place of the episode (x 5000, z 5000), the Blocky Studio's own soundstage (cineStudioLogo.js buildStudioFloor and createBlockStudioLogo, as the skill test builds them). Clip 17's world: the Citadel only (clip 16's siege, after the burst): the gate open, the ram's head in the gap, the
// passage, the avenue, the forum's dais. Clip 16's gate (clip16/gate.js) is built again and held at its end: its four
// blows long past, the leaves against the jambs, the bar's halves and the splinters where they fell.
export const BASIN = [-81.5, 46.02, -81.5]; // the Great Beacon's fire
export const WALK = 14, PLAIN = 4;
export const ROOF_FIRES = [[0, 16.2, 62, 1.23], [16, 17.2, 63, 1.31], [18.0, 16.4, 63.5, 1.0], [16, 17.1, 29, 1.15], [39, 15.1, 28, 1.05]]; // (clip 15's three on the avenue; two by the forum)
export const RAM_Z = 80.05;                      // the ram's middle as clip 16 leaves it (its head in the gap)
export const CHEST = [29.3, 5, 6.55];            // the chest bursts on the dais's first step (its top y 5; the forum floor y 4 from z 7)
const SIEGE = { sun: [.58, .38, -.68], sunColor: 0xaab8ea, sunI: 1.15, exposure: 1.22, hemiSky: 0x9baed9, hemiGround: 0x74636a, hemiI: 1.12,
  top: 0x1c2446, fog: 0x3a2c36, glow: 0x9a5038, hills: 0x30344e };
// the forum: the key is the burning roofs to the south, low, behind the End-Walker (CINEMATIC_LOOK N5: one declared source), so his own
// shadow falls north across Vesper; the moon is the fill
const FORUM = { ...SIEGE, sun: [-.12, .3, .95], sunColor: 0xff9a52, sunI: 1.55, hemiI: .95, exposure: 1.18 };
const siegeMoon = new T.Vector3(.58, -.18, -.78).normalize();

export const STUDIO = [5000, 3, 5000];
function edit(stage) {
  for (let cx = Math.floor((STUDIO[0] - 20) / 16); cx <= Math.floor((STUDIO[0] + 20) / 16); cx++) for (let cz = Math.floor((STUDIO[2] - 20) / 16); cz <= Math.floor((STUDIO[2] + 20) / 16); cz++) stage.world.getOrCreateChunk(cx, cz); // (the stage makes only the chunks round the origin: the studio's own are made here, or put() drops the floor)
  { const put = stage.put; stage.put = (x, y, z, b) => put(x + STUDIO[0], y, z + STUDIO[2], b); try { buildStudioFloor(stage, { gy: STUDIO[1], radius: 18 }); } finally { stage.put = put; } } // (the floor of the skill test, moved to the studio's own ground)
  const put = (x, y, z, block) => stage.put(...K.placeAt('citadel', [x, y, z], stage.layout), block);
  for (let x = 25; x <= 33; x++) for (let z = 76; z <= 77; z++) { put(x, 13, z, B.STONE_BRICKS); for (let y = 14; y <= 16; y++) put(x, y, z, B.AIR); } // (clip 15's: the walk clear and flat)
  for (const z of [70, 73]) put(23, PLAIN, z, B.AIR); // (round 02: two bushes of the cross street's west verge stood between the lens and the fights at the line's west end)
}

/** The ram (clip 15's and 16's): a trunk of dark oak capped with blackstone, roofed with planks, on four wheels. */
async function buildRam(scene) {
  const [log, roof, iron] = await Promise.all(['dark_oak_log', 'oak_planks', 'blackstone'].map(async key => blockMaterial(await blockTex(key + '.png'))));
  const frame = new T.Group(), trunk = new T.Group();
  scene.add(frame); frame.add(trunk); frame.name = 'batteringRam';
  texBox(trunk, [.68, .68, 5.4], [0, 1.45, 0], log);
  texBox(trunk, [.86, .86, .95], [0, 1.45, -2.95], iron);
  for (const side of [-1, 1]) {
    texBox(frame, [.24, .24, 4.6], [1.25 * side, 3.05, 0], log);
    texBox(frame, [1.9, .18, 5.4], [.78 * side, 3.35, 0], roof).rotation.z = -.48 * side;
    for (const z of [-2, 2]) texBox(frame, [.28, 2.75, .28], [1.25 * side, 1.75, z], log);
  }
  for (const z of [-1.9, 1.9]) for (const x of [-1.38, 1.38]) {
    const pivot = new T.Group(); pivot.position.set(x, .62, z); frame.add(pivot);
    const wheel = new T.Mesh(new T.CylinderGeometry(.62, .62, .24, 12), log); wheel.rotation.z = Math.PI / 2; wheel.castShadow = true; pivot.add(wheel);
  }
  const torches = [-1, 1].map(side => { const fl = fire(scene, [0, 0, 0], { size: .32, light: 0 }); scene.remove(fl); frame.add(fl); fl.position.set(1.25 * side, 3.25, -2.0); return fl; });
  return { frame, torches };
}

const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
/** Bits that fly from a place at a time and lie where they land (the game's block particles: small cubes of the thing broken). */
function makeBits(scene, { n, colors, size = [.05, .09] }) {
  const mats = colors.map(c => new T.MeshStandardMaterial({ color: c, roughness: .85 }));
  const bits = Array.from({ length: n }, (_, i) => { const s = size[0] + (size[1] - size[0]) * hash(i, 1), m = new T.Mesh(new T.BoxGeometry(s, s * .6, s * 1.6), mats[i % mats.length]); m.castShadow = true; m.visible = false; scene.add(m); return m; });
  let spec = null; // { t0, at: [x, y, z], dir: [x, z], up, spread, ground }
  return {
    set(s) { spec = s; },
    update(t, on = true) {
      bits.forEach((m, i) => {
        if (!on || !spec || t < spec.t0) { m.visible = false; return; }
        const u = t - spec.t0, a = hash(i, 2) * Math.PI * 2, sp = spec.spread * (.4 + .8 * hash(i, 3));
        const vx = Math.cos(a) * sp + spec.dir[0] * (1 + hash(i, 4)), vz = Math.sin(a) * sp + spec.dir[1] * (1 + hash(i, 4)), vy = spec.up * (.5 + hash(i, 5));
        const g = spec.ground ?? spec.at[1] - 1, tl = (vy + Math.sqrt(vy * vy + 2 * 18 * Math.max(0, spec.at[1] - g))) / 18, w = Math.min(u, tl);
        m.visible = true; m.position.set(spec.at[0] + vx * w, Math.max(g + .03, spec.at[1] + vy * w - 9 * w * w), spec.at[2] + vz * w);
        m.rotation.set(8 * w * (hash(i, 6) - .5) * 4, 3 * w, 5 * w * (hash(i, 7) - .5) * 4);
      });
    },
  };
}
/** Sparks off steel (sword-fight's sparks on a blade or a pauldron): bright short streaks out from the contact, a quarter second. */
function makeSparks(scene, n = 16) {
  const mat = new T.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, blending: T.AdditiveBlending, depthWrite: false });
  const pool = Array.from({ length: n * 3 }, () => { const m = new T.Mesh(new T.BoxGeometry(.018, .018, .12), mat); m.visible = false; scene.add(m); return m; });
  return {
    update(t, bursts) {
      let k = 0;
      for (const b of bursts) {
        const u = t - b.t; if (u < 0 || u > .3) continue;
        for (let i = 0; i < n && k < pool.length; i++, k++) {
          const m = pool[k], a = hash(i + b.seed * 31, 1) * Math.PI * 2, e = (hash(i + b.seed * 31, 2) - .3) * 1.4, sp = 3 + 4 * hash(i + b.seed * 31, 3);
          const d = new T.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e) + .3, Math.sin(a) * Math.cos(e)).normalize();
          m.visible = u < .12 + .18 * hash(i, 9); m.position.set(b.at[0] + d.x * sp * u, b.at[1] + d.y * sp * u - 4.9 * u * u, b.at[2] + d.z * sp * u);
          m.lookAt(m.position.x + d.x, m.position.y + d.y - 9.8 * u * .2, m.position.z + d.z); m.scale.setScalar(Math.max(.2, 1 - u * 3) * (b.size ?? 1));
        }
      }
      for (; k < pool.length; k++) pool[k].visible = false;
    },
  };
}

/** The chest and its emeralds (VII.18): the game's chest and the game's emerald drops, thrown as src/entities.js throws a
 *  dropped item (3.5 m/s up, up to 1 m/s across, gravity 18 m/s², stopped by a wall at a quarter of its speed, still once
 *  it lands, spinning 2.5 rad/s, bobbing 0.045 m), with the way the falling chest was going (+z, down the step) in them;
 *  the dais's steps are their ground. Worked out once, at 120 steps a second. */
function makeGems(scene, at, textures, n = 16) {
  const iv = new ItemVisuals(textures), chest = iv.create(B.CHEST, true, .82);
  chest.position.set(...at('citadel', CHEST[0], CHEST[1] + .41, CHEST[2])); chest.visible = false; scene.add(chest);
  const ground = (x, z) => (x >= 23 && x < 36 && z < 7 ? (z >= 6 ? 5 : 7) : PLAIN);
  const gems = Array.from({ length: n }, () => { const g = iv.create('emerald', false, .3); g.visible = false; scene.add(g); return g; });
  const paths = gems.map((_, i) => {
    let x = CHEST[0] + (hash(i, 1) - .5) * .5, y = CHEST[1] + .45, z = CHEST[2] + (hash(i, 2) - .5) * .4;
    let vx = (hash(i, 3) - .5) * 2, vy = 3.5 * (.75 + .5 * hash(i, 4)), vz = (hash(i, 5) - .5) * 2 + 1.1 + .9 * hash(i, 6);
    const out = [], dt = 1 / 120;
    for (let s = 0; s < 360; s++) {
      if (s % 4 === 0) out.push([x, y, z]);
      vy -= 18 * dt; const nx = x + vx * dt, nz = z + vz * dt;
      if (ground(nx, z) > y - .05) vx *= -.25; else x = nx;
      if (ground(x, nz) > y - .05) vz *= -.25; else z = nz;
      y += vy * dt; const g = ground(x, z) + .14; if (y <= g) { y = g; vy = 0; vx *= .82; vz *= .82; }
    }
    return out;
  });
  const T0 = { burst: null, taken: new Map() };
  return {
    chest, paths, ground,
    /** where gem i lies at time u after the burst ([x, y, z], place coordinates) */
    at: (i, u) => paths[i][Math.max(0, Math.min(paths[i].length - 1, Math.round(u * 30)))],
    setBurst(t) { T0.burst = t; },
    take(i, fn) { T0.taken.set(i, fn); },     // a gem in a hand: fn(t) -> world position, or null while it still lies
    update(t, on) {
      chest.visible = on && T0.burst !== null && t < T0.burst;
      if (chest.visible) { const u = T0.burst - t; chest.position.y = at('citadel', 0, CHEST[1] + .41 + Math.max(0, u - .15) * 4, 0)[1]; chest.rotation.set(.06, .3, 0); }
      gems.forEach((g, i) => {
        if (!on || T0.burst === null || t < T0.burst) { g.visible = false; return; }
        const held = T0.taken.get(i)?.(t); g.visible = true;
        if (held) { g.position.copy(held); g.rotation.y = 0; return; }
        const u = t - T0.burst, p = paths[i][Math.min(paths[i].length - 1, Math.round(u * 30))], bob = u > .5 ? .045 * Math.sin(u * 3 + i) : 0;
        g.position.set(...at('citadel', p[0], p[1] + bob, p[2])); g.rotation.y = 2.5 * u + i;
      });
    },
  };
}

export async function makeSets() {
  const { stage, layout } = await K.buildWorld({ places: ['citadel'], edit, gameLand: true, surfaceChunks: (cx, cz) => Math.abs(cx - STUDIO[0] / 16) < 4 && Math.abs(cz - STUDIO[2] / 16) < 4 });
  const { scene } = stage;
  const at = (realm, x, y, z) => K.placeAt(realm, [x, y, z], layout);
  const point = (pos, color, intensity, reach) => { const l = new T.PointLight(color, intensity, reach, 2); l.position.set(...at('citadel', ...pos)); scene.add(l); return l; };

  // the gate and the passage: clip 16's torches by the gatehouse and on the walk
  flag(scene, at('citadel', 25.4, WALK, 76.5), '#b82424', EMBLEMS.citadel, 4.2);
  point([24.6, 6.7, 75.2], 0xffab68, 61, 23); point([33.8, 6.7, 72.8], 0xffa973, 61, 23); // (2026-12-11, the glare fix, I-274: the lamp stood in the stone it lit; here 2 m out and 1.13 times as strong: the Harbinger's face at 9.6-11 s reads 88-91, was 185 in a white ball) point([28.5, 6.3, 85.5], 0xffb87e, 34, 21);
  point([29.5, 7.2, 70.5], 0xffa060, 26, 16); // (the passage's inner torches: the line's faces from the city side)
  for (const x of [-12, -2, 8, 16]) point([x, 16.4, 75.6], 0xffb276, 26, 16);
  const roofFires = ROOF_FIRES.map(([x, y, z, size]) => fire(scene, at('citadel', x, y, z), { size, light: 0 }));
  point([9, 19, 63], 0xff8a3c, 90, 40); point([16, 19, 29.5], 0xff8a3c, 70, 34); point([39, 17, 28.5], 0xff8a3c, 60, 30);
  const basin = fire(scene, at('citadel', ...BASIN), { size: 1.04, light: 18 });
  const pillar = beam(scene, at('citadel', ...BASIN), { width: 1.04, height: 170, light: 20 });
  basin.visible = false; pillar.visible = false; // (clip 0: the Great Beacon is not lit yet in the opening's hooks, so its fire and pillar are never shown)
  const ram = await buildRam(scene);
  ram.frame.position.set(...at('citadel', 29.5, PLAIN, RAM_Z));
  const gate = await buildGate(scene, (x, y, z) => at('citadel', x, y, z));
  const PAST = [-40, -37.4, -34.8, -32.2]; // (clip 16's four blows, long before this clip: the gate as it lies after the burst)
  const gems = makeGems(scene, at, stage.textures);
  const chips = makeBits(scene, { n: 14, colors: [0x8a5a2b, 0x6b4420, 0x9c6a35] });      // the chest's planks
  const board = makeBits(scene, { n: 16, colors: [0x7a1c1c, 0x5a1212, 0xe2c258, 0x3a2212] }); // Bram's board, shattered
  const sparks = makeSparks(scene);
  const logo = await createBlockStudioLogo(stage, { origin: STUDIO, duration: 4.0 }); logo.group.visible = false;

  const look = K.gameLook(stage, { renderDistance: { citadel: 12, default: 9 }, sunDirection: () => siegeMoon });
  // the logo is the test's picture: its own dark soundstage, with none of the game's sky, fog or composite pass (they belong to the siege's night)
  let onLogo = false; const gl = { before: scene.onBeforeRender, after: scene.onAfterRender };
  scene.onBeforeRender = (...a) => { look.sky.mesh.visible = !onLogo; if (!onLogo) gl.before?.(...a); else for (const o of [stage.sky, stage.mountains, stage.clouds, scene.getObjectByName('look-sky')]) if (o) o.visible = false; };
  scene.onAfterRender = (...a) => { if (!onLogo) gl.after?.(...a); };
  let lastSite = null;
  function light(site, t) {
    if (site !== lastSite) { lastSite = site; onLogo = site === 'logo'; logo.group.visible = onLogo; if (site === 'logo') logo.lightStage(); else { scene.background = null; K.applyLight(stage, SIEGE, 'avenue'); } }
    roofFires.forEach(g => g.userData.update(t, 1));

    ram.torches.forEach(f => f.userData.update?.(t, 1));
  }
  return { stage, scene, at, light, look, gate, ram, gems, chips, board, sparks, logo, roofFires };
}
