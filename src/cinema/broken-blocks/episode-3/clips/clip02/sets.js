import * as T from 'three';
import { blockTex, blockMaterial, texBox } from '../../../../claudeStage.js';
import { gateLeaves } from '../../../../brokenSetsGemini4.js';
import { buildWatchtower } from '../../../episode-2/sets.js';
import { inCastle } from '../../../episode-2/yanCastle.js';
import * as K from '../common.js';
import { BLOCKS as B } from '../../../../../blocks.js';
import { E } from './timeline.js';

// Clip 2's place (I.1): Yan's Frost-Iron Keep by episode 1's own sets with episode 2's watchtower on its south-east corner (the walls x 87..105, z -79..-61, the gate a 3 m opening in the south face), the game's land to the horizon,
// the field before the keep bare snow (episode 2's clip 24 clears it the same way), a blizzard before dawn (CONTINUITY 4: grey-blue, embers). Hand-made (clips/INVENTIONS.md I-8, episode 1's ram and gate as episode 2's clip 24
// hangs them): the gate's leaves (episode 1's gateLeaves at 3/7, hung at GATE), the ram (episode 1 clip 16's, as episode 2's clip 24 copies it), the raid banner (episode 2's), the splinters of the burst, the snow and the embers.
export const GATE = { x: 96.5, z: -59.9 };                                // the gate's leaves (episode 1's clip 2 hangs them here)
export const RAM_HIT = -56.47, RAM_PULL = 1.15;                           // the ram's middle (z) when its head meets the oak, and the trunk drawn back
export const BANNER_AT = [92.0, -53.0];                                   // the raid banner, behind the Chief
K.SCENE_LIGHT.e3Yan = { place: 'yan', focus: [97, 6, -56], fogNear: 45, fogFar: 240, horizon: 0xaeb9c9, shadow: 40 };
/** Yan's blizzard before dawn (episode 1 clip 2's LIGHT_YAN turned grey-blue and dim, the sun not yet over the ridge). */
export const LIGHT_BLIZZARD = { ...K.LIGHT_I, sun: [.82, .2, .36], sunColor: 0xc4d0e6, sunI: 1.05, hemiSky: 0xaebbd2, hemiGround: 0x9aa6b8, hemiI: .8, top: 0x7a8ca8, glow: 0xc3ccd8, fog: 0xaeb9c9 };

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

export async function makeSets({ xMax = 116, zMin = -56, ridge = false, terrace = null, ramp = null, also = null, castle = true } = {}) {   // (castle: false: the keep without the castle of 2026-12-22, for clip 8, whose valley is this land's west, x 22..44, a day's march from Yan in the story)   // (also: a function of the stage, called in the same edit: clip 22 builds Suncrown Bluff and Kestrel into this world for its flashes of Yan's gate and the ridge)   // (clip 4: terrace { x: [a, b], z: [c, d] } levels the stepped crest there to its highest top, for the archers and the rank to stand on)   // (clip 3 clears the eastern ridge too: ridge: true, xMax 156, zMin -90, and snows its top)
  const [fox, , foz] = K.placeAt('yan', [0, 0, 0]);
  const edit = st => {
    buildWatchtower(st, { castle });
    const ch = (x, z) => st.world.getChunk(Math.floor(x / 16), Math.floor(z / 16)), vox = (x, y, z) => ch(x, z)?.getVoxel((x % 16 + 16) % 16, y, (z % 16 + 16) % 16);
    for (let x = 58; x <= xMax; x++) for (let z = zMin; z <= 62; z++) {
      if (castle && inCastle(x, z)) continue;   // (2026-12-22: Yan's castle: its ice, its spruce and its snow are built, not land)
      const wx = x + fox, wz = z + foz, top = vox(wx, 3, wz);
      if (top === undefined || top === B.AIR) continue;
      for (let y = 4; y <= 34; y++) { const id = vox(wx, y, wz); if (id && /LEAVES|LOG|SNOW|ICE|FERN|GRASS|BUSH|MOSS/.test(Object.keys(B).find(k => B[k] === id) ?? '')) st.put(wx, y, wz, B.AIR); }
      st.put(wx, 3, wz, B.SNOW);
      if (ridge && x > 112) { let y = 40; while (y > 3 && !vox(wx, y, wz)) y--; if (y > 3) st.put(wx, y, wz, B.SNOW); }
    }
    if (terrace) {
      const topOf = (wx, wz) => { for (let y = 44; y >= 3; y--) if (vox(wx, y, wz)) return y + 1; return 4; };
      let L = 0; for (let x = terrace.x[0]; x <= terrace.x[1]; x++) for (let z = terrace.z[0]; z <= terrace.z[1]; z++) L = Math.max(L, topOf(x + fox, z + foz));
      for (let x = terrace.x[0]; x <= terrace.x[1]; x++) for (let z = terrace.z[0]; z <= terrace.z[1]; z++) { const wx = x + fox, wz = z + foz, top = topOf(wx, wz);
        for (let y = top; y < L; y++) st.put(wx, y, wz, B.SNOW); for (let y = top - 1; y >= L; y--) st.put(wx, y, wz, B.AIR); }
    }
    if (ramp) {   // (clip 5: a stair of snow down the crest's west face for the charge: the top of column x is y0 + round((x + .5 - x0) * (y1 - y0) / (x1 + 1 - x0)), from y0 at x0 to y1 at x1 + 1; the foot is flat at y0)
      const [x0, x1] = ramp.x, n = x1 + 1 - x0;
      for (let x = x0; x <= x1; x++) for (let z = ramp.z[0]; z <= ramp.z[1]; z++) { const wx = x + fox, wz = z + foz, top = ramp.y0 + Math.round((x + .5 - x0) * (ramp.y1 - ramp.y0) / n);
        for (let y = 4; y < top; y++) st.put(wx, y, wz, B.SNOW); for (let y = top; y <= 44; y++) st.put(wx, y, wz, B.AIR); }
    }
    if (also) also(st);
    st.world.light?.relightAll?.();
  };
  const W = await K.buildWorld({ gameLand: true, merge: true, places: ['yan'], edit });
  const { stage } = W, { scene } = stage;
  stage.camera.far = 600; stage.camera.updateProjectionMatrix();
  K.gameLook(stage);
  const at = (x, y, z) => K.placeAt('yan', [x, y, z]);
  const [OX, , OZ] = at(0, 0, 0);
  const groundY = (x, z) => { const g = stage.groundAt?.(x + OX, z + OZ); return typeof g === 'number' && isFinite(g) ? g : 4; };
  let key = null;
  const light = () => { if (key) return; key = 'e3Yan'; stage.groundPlane.material.color.set(0xe8eef4); K.applyLight(stage, LIGHT_BLIZZARD, key); };
  const mat = (c, r = .85) => new T.MeshStandardMaterial({ color: c, roughness: r });
  const box = (g, sz, p, c, r) => { const m = new T.Mesh(new T.BoxGeometry(...sz), mat(c, r)); m.position.set(...p); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const hs = (i, k) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

  // ---- the gate's leaves (episode 1's, the opening's own 3 m): shut, they shudder on each blow and burst in on the third
  const gate = gateLeaves(scene, at(GATE.x, 4, GATE.z)); gate.scale.setScalar(3 / 7);
  const ram = await buildRam(scene);
  // ---- the raid banner (episode 2's I24-2: the game's banner shape at 3.2 times its size, dark and tattered)
  const banner = new T.Group(); banner.name = 'raid banner'; scene.add(banner);
  { const H = 3.4, b = (sz, p, c) => box(banner, sz, p, c, .95);
    b([.09, H, .09], [0, H / 2, 0], 0x4a3220); b([.14, .14, .14], [0, H + .05, 0], 0x1c1a20);
    b([.04, 1.6, 1.12], [0, H - .95, .02], 0x26202e);
    [[-.46, .5], [-.2, .72], [.06, .38], [.3, .62], [.5, .3]].forEach(([z, l], i) => b([.038, l, .2], [0, H - 1.75 - l / 2 + .02, z + .02], i % 2 ? 0x2c2434 : 0x201a28));
    const [bx, bz] = BANNER_AT; banner.position.set(...at(bx, groundY(bx, bz), bz)); banner.rotation.y = -.18; }
  // ---- the burst: 34 splinters and two halves of the crossbeam thrown inward from the third blow, each landing in the passage and lying there (ballistic, a function of the film's time)
  const B3 = E.BLOWS[2], FLOOR = 4.03;
  const bits = Array.from({ length: 36 }, (_, i) => { const half = i < 2, m = new T.Mesh(new T.BoxGeometry(half ? 1.5 : .05 + .05 * hs(i, 1), half ? .14 : .04, half ? .14 : .18 + .22 * hs(i, 2)), mat(half ? 0x3a2414 : 0x5a3a1e, .9)); m.castShadow = true; m.visible = false; scene.add(m); return { m, i, half }; });
  const burstAt = t => bits.forEach(({ m, i, half }) => { const u = t - B3; if (u < 0) { m.visible = false; return; }
    const x0 = GATE.x + (half ? (i ? 1 : -1) * .8 : (hs(i, 3) - .5) * 2.4), y0 = 4 + (half ? 2.2 : .6 + 1.8 * hs(i, 4)), z0 = GATE.z - .3, vx = (hs(i, 5) - .5) * (half ? 1.2 : 2.4), vy = half ? .5 : .4 + 1.6 * hs(i, 6), vz = -(half ? 1.6 : .8 + 2.4 * hs(i, 7));
    const land = (vy + Math.sqrt(vy * vy + 19.6 * (y0 - FLOOR))) / 9.8, s = Math.min(u, land), y = Math.max(FLOOR, y0 + vy * s - 4.9 * s * s);
    m.visible = true; m.position.set(...at(x0 + vx * s, y, z0 + vz * s)); m.rotation.set(s * (4 + 4 * hs(i, 8)), s * 2 * hs(i, 9), s * 3 * hs(i, 10)); });
  // ---- snow dust shaken from the lintel on each blow
  const DUST_N = 70, dgeo = new T.BufferGeometry(), dpos = new Float32Array(DUST_N * 3), dmat = new T.PointsMaterial({ color: 0xffffff, size: .11, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false });
  dgeo.setAttribute('position', new T.BufferAttribute(dpos, 3)); const dust = new T.Points(dgeo, dmat); dust.frustumCulled = false; scene.add(dust);
  const dustAt = t => { let k = -1; for (let i = 0; i < E.BLOWS.length; i++) if (E.BLOWS[i] <= t) k = i; const d = k < 0 ? 9 : t - E.BLOWS[k]; dmat.opacity = d < 1.4 ? Math.max(0, 1 - d / 1.4) * .95 : 0; if (d >= 1.4) return;
    for (let i = 0; i < DUST_N; i++) { const [x, y, z] = at(GATE.x - 1.6 + 3.2 * hs(i, 1) + (hs(i, 4) - .5) * .6 * d, 7.6 - .4 * hs(i, 2) - (1.2 + 2.6 * hs(i, 3)) * d - 4.2 * d * d * .5, GATE.z - .15 + .5 * hs(i, 5) * d); dpos[i * 3] = x; dpos[i * 3 + 1] = Math.max(y, 4.05); dpos[i * 3 + 2] = z; } dgeo.attributes.position.needsUpdate = true; };
  // ---- the blizzard's flakes and the embers: points wrapping in a box about the gate, a function of the film's time (the wind from the east, snow driven low)
  const mk = (n, size, color, additive) => { const g = new T.BufferGeometry(), p = new Float32Array(n * 3); g.setAttribute('position', new T.BufferAttribute(p, 3));
    // (round 02, Opus m3) a flake or an ember nearer the lens than 1.6 m is not drawn, and none is drawn wider than 9 px: near the lens they were large flat squares
    const mat = new T.PointsMaterial({ color, size, sizeAttenuation: true, transparent: true, opacity: .9, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending });
    mat.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n  gl_PointSize = -mvPosition.z < 1.6 ? 0.0 : min(gl_PointSize, 9.0);'); };
    const pts = new T.Points(g, mat); pts.frustumCulled = false; scene.add(pts); return { pts, p, n, g }; };
  const flakes = mk(900, .16, 0xffffff, false), embers = mk(70, .22, 0xff8a3c, true);
  const BX = [80, 114], BY = [4.1, 22], BZ = [-78, -38];
  const wrap = (v, a, b) => a + (((v - a) % (b - a)) + (b - a)) % (b - a);
  const flurryAt = t => { for (let i = 0; i < flakes.n; i++) { const x = wrap(BX[0] + hs(i, 1) * (BX[1] - BX[0]) - 5.5 * t * (.7 + .5 * hs(i, 4)) + 1.2 * Math.sin(t * 1.3 + i), ...BX), y = wrap(BY[0] + hs(i, 2) * (BY[1] - BY[0]) - (1.2 + 1.4 * hs(i, 5)) * t, ...BY), z = wrap(BZ[0] + hs(i, 3) * (BZ[1] - BZ[0]) + 1.4 * t * (hs(i, 6) - .5) + .8 * Math.cos(t * 1.1 + i * 2), ...BZ); const [ax, ay, az] = at(x, y, z); flakes.p.set([ax, ay, az], i * 3); }
    flakes.g.attributes.position.needsUpdate = true;
    for (let i = 0; i < embers.n; i++) { const x = wrap(88 + hs(i, 11) * 18 + 1.5 * Math.sin(t * .9 + i) - 2.2 * t * (.4 + hs(i, 14)), 82, 112), y = wrap(4.5 + hs(i, 12) * 9 + (1.1 + hs(i, 15)) * t, 4.5, 13.5), z = wrap(-72 + hs(i, 13) * 18 + 1.2 * Math.cos(t * .7 + i), -72, -54); const [ax, ay, az] = at(x, y, z); embers.p.set([ax, ay, az], i * 3); }
    embers.g.attributes.position.needsUpdate = true; };
  const sources = [{ at: at(96.5, 5.5, -63.5), kind: 'fire', color: '#ff9a50', intensity: 5 }];
  return { dustAt, burstAt, flurryAt, stage, scene, W, light, at, groundY, gate, ram, banner, lightSources: sources, OX, OZ };
}
