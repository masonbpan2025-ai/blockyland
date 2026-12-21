import * as T from 'three';
import { BLOCKS as B } from '../../../../blocks.js';
import { buildPlaces, landPlan4, placeAt4, G0, SORREL_WALLS } from '../sets.js';
import * as A from '../../../cineActing.js';
import * as AR from '../../../cineArchery.js';
import * as K from './common.js';
import { bannerGroup, CHU_BANNER } from './redwater/props.js';

// THE SIEGE FIELD of Sorrel's capital (IV.1; built for clip 23, loaded by clip 25: Chu's camp is clip 25's). A module of the speed process, 2026-12-20.
//   makeSiegeWorld({ jin })  the game's land with episode 4's `sorrelWalls` (the wall z -10..-8 with its merlons and towers, the gate, the yard behind it and the open field south of it, z -7..39, flat) and, with `jin: true`, clip 19's Copper Keep field too (clip 23 films Milo there).
//                            -> { stage, scene, light, fill, SUN, JP, JW, SP, SW, F }. The siege's own light is a per-shot look (SIEGE_SUN below).
//   buildVolley({ scene, archers, act, orders, ... })  Chu's rank before the wall (ARCH S3: each at his own moment, rankOrder), loosing up at the wall's battlements (ARCH S4: the arrows come down, stay IN the stone: a proxy slab
//                            standing for the wall's face).  Marks in Sorrel's own coordinates (SP/SW); the wall's south face is z WALL_FACE.
export const F = G0;
export const SP = (x, y, z) => placeAt4('sorrelWalls', [x, y, z]);
export const SW = (x, z) => placeAt4('sorrelWalls', x, z);
export const JP = (x, y, z) => placeAt4('jin', [x, y, z]);
export const JW = (x, z) => placeAt4('jin', x, z);
export const WALL_FACE = -7.0, WALL_TOP = G0 + 9;                 // (the field face of the wall, z; the top of its merlons)
export const SIEGE_SUN = [.2, .7, .75];                            // from the south, high: the wall's field face lit
const JSUN = (() => { const v = new T.Vector3(.3, .55, .8).normalize(); return [v.x, v.y, v.z]; })();
const SSUN = (() => { const v = new T.Vector3(.3, .8, -.5).normalize(); return [v.x, v.y, v.z]; })();
const DAYJ = { ...K.LIGHT_I, sun: JSUN, sunColor: 0xffecc8, sunI: 3.1, hemiSky: 0xb8d0f4, hemiGround: 0x9a8a60, hemiI: .95, top: 0x86b4ea, glow: 0xf2e2c8, fog: 0xe6dccb, exposure: 1.0 };
const DAYS = { ...K.LIGHT_I, sun: SSUN, sunColor: 0xfff0d4, sunI: 3.0, hemiSky: 0xbcd6ff, hemiGround: 0x8a7a5a, hemiI: .95, top: 0x8cc0f0, glow: 0xe8f0f8, fog: 0xd8e8f4, exposure: 1.0 };
const JX0 = -47, JX1 = 62, JZ0 = -63, JZ1 = -22;

export async function makeSiegeWorld({ jin = false, mud = [], clear = [] } = {}) {
  const names = jin ? ['sorrelWalls', 'jin'] : ['sorrelWalls'];
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => {
    buildPlaces(st, names);
    for (const [x0, z0, x1, z1] of mud) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const [wx, wy, wz] = SP(x, G0 - 1, z); st.put(wx, wy, wz, (((x * 73856093) ^ (z * 19349663)) >>> 4) % 6 === 0 ? B.MUD : B.COARSE_DIRT); }   // (mud, clip 25 look: a wet patch of the game's mud among coarse dirt, as the lead asked; mud: rects [x0, z0, x1, z1] of Sorrel's cells whose top block is mud)
    for (const [x0, z0, x1, z1] of clear) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (let y = G0; y <= G0 + 12; y++) { const [wx, wy, wz] = SP(x, y, z); if (st.world.getVoxel(wx, wy, wz)) st.put(wx, wy, wz, B.AIR); }   // (clear: rects [x0, z0, x1, z1] of Sorrel's cells whose trees and anything above the ground are taken away)
    if (jin) {      // Copper Keep's field, cleared and levelled as clip 19 does (own x -47..62, z -63..-22; the lane z -46..-45)
      const [ax, az] = JW(JX0, JZ0), [bx, bz] = JW(JX1, JZ1); for (let cx = ax >> 4; cx <= bx >> 4; cx++) for (let cz = az >> 4; cz <= bz >> 4; cz++) st.world.getOrCreateChunk(cx, cz);
      for (let x = JX0; x <= JX1; x++) for (let z = JZ0; z <= JZ1; z++) {
        for (let y = G0 + 14; y >= G0; y--) { const [wx, wy, wz] = JP(x, y, z); if (st.world.getVoxel(wx, wy, wz)) st.put(wx, wy, wz, B.AIR); }
        const [wx, wy, wz] = JP(x, G0 - 1, z), lane = z >= -46 && z <= -45 && x >= 26 && x < 52;
        st.put(wx, wy, wz, lane ? B.DIRT_PATH : B.GRASS); const [bx2, by2, bz2] = JP(x, G0 - 2, z); st.put(bx2, by2, bz2, B.DIRT);
      }
    }
    st.world.light?.relightAll?.();
  } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan4(names).places);
  stage.camera.far = 500; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e4Jin = { focus: JP(10, 4, -48), fogNear: 160, fogFar: 480, horizon: 0xe6dccb, shadow: 46 };
  K.SCENE_LIGHT.e4Siege = { focus: SP(0, 4, 6), fogNear: 160, fogFar: 480, horizon: 0xd8e8f4, shadow: 46 };
  K.gameLook(stage);
  const fill = new T.PointLight(0xfff0dc, 0, 7, 2); scene.add(fill);
  let site = null;
  const light = () => { if (site) return; site = 1; if (jin) K.applyLight(stage, DAYJ, 'e4Jin'); else K.applyLight(stage, DAYS, 'e4Siege'); };
  return { stage, scene, light, fill, SUN: jin ? JSUN : SSUN, SIEGE_SUN, JSUN, SSUN, SP, SW, JP, JW, F };
}

/**
 * Chu's rank loosing up at the battlements. archers: chuArcher figures (the cast's own bow comes off, the kit's goes on); act(f, w, t, q): the clip's director.act wrapper;
 * orders: scene times of each round's order (a round per entry; rounds 2.4 s apart at least); sinces: when the rank is first seen for each round (rankOrder's `since`).
 * Marks: the rank stands at z RZ facing west (the bow hand toward the wall), x from XS; two kneel. -> { ARCHER, SEQ, ORD, at(t), hide(), proxy, hits[], releases[] }.
 */
export function buildVolley({ scene, archers, act, orders = [2], sinces = [0], xs = [-5.4, -2.7, 0, 2.7, 5.4], rz = 2.8, seed = 5, aims = null }) {
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  const proxy = new T.Object3D(); proxy.position.set(...SP(0, G0 + 6.6, -8.5)); scene.add(proxy); proxy.updateMatrixWorld(true);
  const BOX = { min: [-9, -3.4, -1.5], max: [9, 3.4, 1.5] };
  for (const a of archers) { a.props.bow?.parent?.remove(a.props.bow); delete a.props.bow; }
  const ARCHER = archers.map(fig => ({ fig, t: 0, archer: null }));
  ARCHER.forEach(k => { k.archer = AR.createArcher(k.fig, { hand: 'L', root: scene, quiver: false, fists: false, cheek: k.fig.userData.cheek ?? .04, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, back, ...rest } = q; act(k.fig, { x, z, yaw, phase, stride, run, back }, k.t, rest); } }); });
  const body = ARCHER.map((k, i) => {
    const [wx, wz] = SW(xs[i], rz + .35 * ((i * 5) % 3 - 1)), kneel = i === 0 || i === 3;
    const KN = { footL: [-.19, .12, 0], footR: [.17, -.2, 0], hips: [0, -.03, .44] }, ST = { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] };
    const r = A.resolve(k.fig, { x: wx, z: wz, yaw: Math.PI / 2, y: F }, kneel ? KN : ST);
    return s => ({ ...r.q, x: r.x, z: r.z, yaw: r.yaw, y: F, lean: (kneel ? .05 : 0) + .012 * Math.sin(s * 1.7 + i), tilt: .012 * Math.sin(s * 1.3 + i * 2.1), spine: -.012 * Math.sin(s * 2.3 + i * 3.3) });
  });
  const ORD = orders.map((o, r) => AR.rankOrder(archers.length, { order: o, react: [.25, .95], seed: seed + r, since: sinces[r] ?? 0 }));
  const SEQ = ARCHER.map((k, i) => k.archer.shots(orders.map((o, r) => {
    const tx = xs[i] * .8 + (hash(i, r + 3) - .5) * 3, ty = G0 + 5.2 + 3.0 * hash(i, r + 11), tgt = SP(tx, ty, WALL_FACE);
    const aim = aims?.(i, r), far = Math.abs(rz - WALL_FACE) > 12;
    return { release: ORD[r][i].release, speed: (far ? 36 : 30) + 3 * hash(i, 9), arc: 'low', beats: { ...ORD[r][i].beats }, bodyAt: body[i], sink: .12, name: `siege ${r}.${i}`, target: aim ? aim.target : tgt, stick: { part: aim ? aim.part : proxy, poseAt: () => {}, box: aim ? aim.box : BOX, sink: .1 } };
  })));
  SEQ.forEach(q => q.solveAll());
  const hits = SEQ.flatMap(q => q.list.map(s => s.flight?.hit ?? 0)), releases = ORD.flat().map(o => o.release);
  return { ARCHER, SEQ, ORD, proxy, hits, releases, body,
    at(t) { ARCHER.forEach((k, i) => { k.t = t; SEQ[i].at(t, body[i](t)); }); },
    hide() { SEQ.forEach(q => q.hideArrows?.()); } };
}

export const WALK = G0 + 8;                                              // the walkway's surface (the merlons stand 1 m over it on the even cells at z -8..-7)
/**
 * Sorrel's defenders crouched on the walkway behind their boards (clips 3-6's `sorrelSoldier0`, each on one knee facing south), each with a board planted in the gap between two merlons.
 * xs: the boards' x (an odd cell's middle: the gaps), z: the board's middle. -> { boards[], at(t), bodyAt[], aim(i, tx), mAim(x) }.
 * `aim(x, h)` is an arrow's target on a board at x (its face) with the part and box to stick in; `merlon(x)` the same on a merlon's south face.
 */
export function buildDefenders({ scene, soldiers, act, xs = [-20.5, -18.5, -16.5, -14.5, -12.5], bz = -7.55 }) {
  const mat = new T.MeshLambertMaterial({ color: 0x8a5a2e }), rim = new T.MeshLambertMaterial({ color: 0x6a1f1c }), bar = new T.MeshLambertMaterial({ color: 0x4b2f18 });
  const boards = xs.map(x => {
    const g = new T.Group(); g.name = 'sorrel board';
    const plank = new T.Mesh(new T.BoxGeometry(.98, 1.28, .09), mat); g.add(plank);
    for (const sx of [-.47, .47]) { const e = new T.Mesh(new T.BoxGeometry(.06, 1.3, .11), rim); e.position.x = sx; g.add(e); }
    for (const y of [-.4, .3]) { const b2 = new T.Mesh(new T.BoxGeometry(.9, .07, .11), bar); b2.position.y = y; g.add(b2); }
    g.position.set(...SP(x, WALK + .64, bz)); g.rotation.y = 0; scene.add(g); g.updateMatrixWorld(true); return g;
  });
  const KN = { footL: [-.19, .12, 0], footR: [.17, -.2, 0], hips: [0, -.03, .44] };
  const body = soldiers.map((s, i) => { const [wx, wz] = SW(xs[i] + (i % 2 ? .1 : -.1), bz - .95), r = A.resolve(s, { x: wx, z: wz, yaw: Math.PI, y: WALK }, KN); return t => ({ ...r.q, x: r.x, z: r.z, yaw: r.yaw, y: WALK, lean: .1 + .012 * Math.sin(t * 1.9 + i), spine: .05 + .01 * Math.sin(t * 1.4 + i * 2), headPitch: -.15 }); });
  const MER = new T.Object3D(); MER.position.set(...SP(0, WALK + .5, -7.5)); scene.add(MER); MER.updateMatrixWorld(true);
  return { boards, body, soldiers,
    at(t) { soldiers.forEach((s, i) => { const { x, z, yaw, ...q } = body[i](t); act(s, { x, z, yaw, y: WALK }, t, q); }); },
    aim: (i, dx = 0, h = .1) => ({ target: SP(xs[i] + dx, WALK + .64 + h, bz + .05 + 0), part: boards[i], box: { min: [-.5, -.66, -.07], max: [.5, .66, .07] } }),
    merlon: (x, h = .5) => ({ target: SP(x, WALK + h, -7.0), part: MER, box: { min: [-30, -4, -.52], max: [30, .52, .52] } }) };
}

// ------------------------------------------------------------------ Chu's camp props (clip 25): box-built tents and crates, the banner (redwater/props.js's, Chu's teal and white), all on the ground at the origin
/** A ridge tent, ridge along z, door at +z: a wall box, a stepped roof of four layers, a ridge cap, a dark doorway and two door poles. */
export function makeTent({ w = 3.2, d = 4.2, wall = 1.15, body = 0x40704a, roof = 0x2f5a3a, band = 0x1f5a62 } = {}) {
  const g = new T.Group(); g.name = 'chu tent';
  const m = c => new T.MeshLambertMaterial({ color: c }), box = (sx, sy, sz, x, y, z, c) => { const o = new T.Mesh(new T.BoxGeometry(sx, sy, sz), m(c)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  box(w, wall, d, 0, wall / 2, 0, body); box(w + .02, .22, d + .02, 0, wall - .3, 0, band);
  for (let i = 0; i < 4; i++) box(w + .3 - i * (w * .26), .3, d + .3, 0, wall + .15 + i * .3, 0, i % 2 ? roof : body);
  box(.22, .16, d + .4, 0, wall + 1.3, 0, roof);
  box(w * .26, wall * .88, .05, 0, wall * .44, d / 2 + .02, 0x15110d);
  for (const sx of [-1, 1]) box(.07, wall + .5, .07, sx * (w * .2), (wall + .5) / 2, d / 2 + .3, 0x6b4a2a);
  return g;
}
export function makeCrates(n = 3, size = .8, color = 0x8a5a2e, seed = 1) {
  const g = new T.Group(); g.name = 'crates'; const hash = a => { const v = Math.sin(a * 91.7 + seed * 13.3) * 43758.5; return v - Math.floor(v); };
  for (let i = 0; i < n; i++) { const s = size * (.8 + .4 * hash(i)), o = new T.Mesh(new T.BoxGeometry(s, s, s), new T.MeshLambertMaterial({ color: i % 2 ? color : 0x6e4824 })); o.position.set(i * (size + .1) + (hash(i + 5) - .5) * .1, s / 2 + (i === 2 ? size : 0), i === 2 ? (size + .1) / 2 : 0); o.rotation.y = (hash(i + 2) - .5) * .5; o.castShadow = true; g.add(o); }
  return g;
}
/** Chu's banner on its pole, standing on the ground at the origin (the group's origin is .8 over its foot). */
export function chuBanner(tall = 1) { const b = bannerGroup(CHU_BANNER.cloth, CHU_BANNER.trim, tall); b.userData.foot = .8 * tall; return b; }
