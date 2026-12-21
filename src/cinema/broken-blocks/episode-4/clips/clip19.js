import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn } from '../../../cineShots.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import * as AR from '../../../cineArchery.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import * as CAST from '../cast.js';
import { CAST as CASTX, buildEntry } from '../castIndex.js';
import * as EC from '../../episode-2/cast.js';
import { makeSets, JP, JW, F, GRAN } from './clip19/sets.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip19/timeline.js';
import { MIX, makeSound } from './clip19/sound.js';
import { seatSize, dayHorse, bake } from './qinHost.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 19 (III.1b, the montage of Jin's rise, 635 BC), the speed process, 2026-12-20. Every beat is its skill's: the pack train and the farmers' fists are ARM G21 (the cheer: a fist driven up straight, pumped twice, brought down; no two together, each farmer starting as the train
// reaches him) over the donkeys and llamas of episode 2 with the game's chests on their packsaddles (walked on cineRide's beast paths); Xavier's drill is the HERO, BODY S12-S13 (A.swing and A.chain on the post: one cut, then four in four planes with no guard between, every cut's
// middle of the blade on the post, edge first, on its contact frame; then five of the foot copying the one cut, each on his own frame); George's archers are ARCH S3 (rankOrder: the rank draws at its own pace, George's straight arm goes up and comes down, every man looses on his own frame;
// the arrows fly to the butts and stay in them); Tusker-Khan's piglins lifting their golden axes are ARM G21 again; the wedge is HORSE S9 (R.wedge and R.troopKeys at the low end of the gallop band); the three armies are CROWD S1 and CAM S2-S3 (full figures in the front rank,
// the rest painted copies baked once and drawn instanced, three stances to a kind, each man his own turn; a crane up from the front rank).
// Nobody makes an arm move the story does not name: the farmers' and piglins' arms hang until their fist goes up; the foot's arms are in guard only for their own cut; the riders' hands are on their reins.
// Hand-made (INVENTIONS.md): the granary and its double doors; the post with its cut marks; the straw butts with painted targets; the painted ranks.
const sets = await makeSets();
const { stage } = sets;
const { scene } = stage;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, h, z) => V(...JP(x, F + h, z));                      // a point of Jin's place, own coordinates, the height h over the ground
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const EAST = -PI / 2, SOUTH = PI;
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const wxz = (x, z) => JW(x, z);                                      // (the world's x, z of a place mark)

// ================================================================== the cast
const mk = (id, name) => K.makeFigure(id, { name });
const [xavier, george, tusker] = await Promise.all([mk('xavier', 'xavier'), mk('george', 'george'), mk('tusker', 'tusker')]);
const piglins = await Promise.all([0, 1, 2, 3].map(i => mk('piglinBrute0', 'piglin' + i)));
const axemen = await Promise.all([0, 1, 2, 3, 4].map(i => mk('jinAxeman0', 'axeman' + i)));
const archers = await Promise.all([0, 1, 2, 3, 4].map(i => mk('jinArcher0', 'archer' + i)));
const riders = await Promise.all([0, 1, 2, 3, 4, 5, 6].map(i => mk('jinRider0', 'rider' + i)));
// the three near farmers are farmerCopy(0..2): the Five-Deer farmer's clothes in other cloths, each with his own face (cast.js LATE_COPIES)
const farmCopy = async (k, name) => { const { figure } = await buildEntry({ ...CASTX.find(e => e.id === 'farmerCopy0'), make: () => CAST.farmerCopy(k) }); figure.name = name; return figure; };
const farmers = await Promise.all([farmCopy(0, 'farmer0'), farmCopy(1, 'farmer1'), farmCopy(2, 'farmer2'), mk('jinSmith', 'smith'), mk('courier0', 'lad')]);
// the piglins' faces: each his own tint of skin, snout and tusks (the model's face is one; its parts are scaled and tinted per man, on materials of his own)
const PIGLOOK = [{ tint: [1.0, .86, .84], tusk: [1.5, 1.35], snout: [1.12, 1.1, 1.1] }, { tint: [.86, .92, 1.0], tusk: [.7, .75], snout: [.9, .92, .95] }, { tint: [1.0, 1.0, .82], tusk: [1.2, 1.7], snout: [1.0, 1.15, 1.2] }, { tint: [.92, .84, .92], tusk: [.9, 1.1], snout: [1.15, .9, 1.0] }];
function pigVariety(f, look) {
  f.head.traverse(o => { if (!o.isMesh) return; o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone(); });
  for (const o of f.head.children) {
    if (!o.isMesh) continue;
    const tusk = Math.abs(Math.abs(o.position.x) - .19) < .02 && Math.abs(o.position.z + .28) < .03 && o.position.y < .2;
    if (tusk) { o.scale.set(look.tusk[0], look.tusk[1], look.tusk[0]); o.position.y += (look.tusk[1] - 1) * .06; o.rotation.z += Math.sign(o.position.x) * .12 * (look.tusk[0] - 1); continue; }
    for (const m of [].concat(o.material)) m.color?.multiply(new T.Color(...look.tint));
  }
  const sn = f.props.snout; if (sn) sn.scale.set(...look.snout);
}

// (a weapon the swing solver can read: props.weapon and its tip)
function armed(f, ...names) {
  const w = f.props.weapon ?? names.map(n => f.props[n]).find(Boolean); if (!w) throw new Error('clip19: no weapon on ' + f.name);
  f.props.weapon = w;
  if (!f.props.tip) {
    f.updateMatrixWorld(true); const inv = new T.Matrix4().copy(w.matrixWorld).invert(); let top = 0;
    w.traverse(o => { if (o.isMesh) { o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld)); top = Math.max(top, b.max.y); } });
    const tip = new T.Object3D(); tip.position.y = top * .98; w.add(tip); f.props.tip = tip;
  }
}
armed(xavier, 'sword', 'axe'); for (const m of axemen) armed(m, 'axe', 'sword');
// the archers: the cast's own bow comes off, createArcher's goes on (it is the one that puts the arrows in the scene)
for (const a of archers) { a.props.bow?.parent?.remove(a.props.bow); delete a.props.bow; }
const ARCHER = archers.map((a, i) => ({ fig: a, t: 0, archer: null }));
ARCHER.forEach(k => { k.archer = AR.createArcher(k.fig, { hand: 'L', root: scene, quiver: false, fists: false, cheek: k.fig.userData.cheek ?? .04, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, back, ...rest } = q; act(k.fig, { x, z, yaw, phase, stride, run, back }, k.t, rest); } }); });

// the beasts: three donkeys and two llamas, the game's chests on their packsaddles (episode 2's, each model's own)
EC.addLlama();
const BEASTS = [0, 1, 2, 3, 4].map(i => { const b = i % 2 === 0 ? EC.donkey({ name: 'donkey' + i }) : R.createRideBeast({ kind: 'llama', name: 'llama' + i }); scene.add(b); return b; });
// the horses and their mounts (Jin's warhorse: dark bay, copper barding, Jin's red at the hem)
const SIZE = Math.min(...riders.map(r => seatSize(r)));
const HOR = riders.map((r, i) => { const h = CAST.jinWarhorse({ name: 'warhorse' + i, size: SIZE }); dayHorse(h); scene.add(h); return h; });

const story = { id: 'broken-blocks-4-clip19', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 The Rise of Jin', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.army + 1.5, duration: END, fps: FPS, lines: LINES, labels: [] };
const cast = [xavier, george, tusker, ...piglins, ...axemen, ...archers, ...riders, ...farmers];
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
let NOW = 0;
const MNT = riders.map((f, i) => R.createMount(HOR[i], f, q => { const { x, z, yaw, ...rest } = q; act(f, { x, z, yaw }, NOW, rest); }));

// ---- standing bodies: arms hanging, a breath, nothing more (the story names no other arm move)
const REST = A.addPose(A.POSES.restStand, { lean: .05, spine: .05, headPitch: .03 });
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const live = (seed, energy = .05) => { const i = A.idle(seed, { base: REST, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const bodyAt = (f, x, z, yaw) => ({ x: wxz(x, z)[0], z: wxz(x, z)[1], yaw, y: F });

// ================================================================== 1: the granary and the pack train (ARM G21)
const grain = new T.Group(); scene.add(grain);
const doorMat = new T.MeshStandardMaterial({ color: 0x6a4524, roughness: .9 }), bandMat = new T.MeshStandardMaterial({ color: 0x26262a, roughness: .6, metalness: .5 });
const hinge = (x, sign) => { const g = new T.Group(); g.position.set(...JP(x, F, GRAN.z1 + .8)); g.userData.sign = sign;
  const w = 3.0, hgt = 3.9, board = new T.Mesh(new T.BoxGeometry(w, hgt, .16), doorMat); board.position.set(sign * w / 2, hgt / 2, 0); g.add(board);
  for (const y of [.5, 1.95, 3.4]) { const band = new T.Mesh(new T.BoxGeometry(w * .98, .14, .19), bandMat); band.position.set(sign * w / 2, y, 0); g.add(band); }
  grain.add(g); return g; };
const DOORS = [hinge(GRAN.door[0], 1), hinge(GRAN.door[1] + 1, -1)];
const doorAt = t => { const k = smooth(E.DOOR0, E.DOOR1, t); DOORS[0].rotation.y = -1.8 * k; DOORS[1].rotation.y = 1.8 * k; };
// the train's way: out of the doors, round, west along the lane z -45.5 (own coordinates); one beast every E.BEAST_GAP s
const WAY = [[42.4, -55.5], [42.4, -51.4], [40.5, -47.0], [34, -45.5], [24, -45.4], [-14, -45.4]];
const keysFor = (pts, v, t0, dz) => { let t = t0; return pts.map(([x, z], i) => { if (i) t += Math.hypot(x - pts[i - 1][0], z - pts[i - 1][1]) / v; const [wx, wz] = wxz(x, z + (i > 3 ? dz : 0)); return [t, wx, wz]; }); };
const PATHS = BEASTS.map((b, i) => R.ridePath(keysFor(WAY, E.V_BEAST, E.BEAST0 + i * E.BEAST_GAP, (i % 2 ? .25 : -.25)), { horse: b, groundAt: () => F, yaw0: SOUTH, phase: .3 * i }));
// the farmers on both sides of the lane, each cheering as the first beast reaches him (his own start, a fist by his own hand)
const laneX = t => { const p = PATHS[0].at(clamp(t, PATHS[0].t0, PATHS[0].t1 - 1e-3)); return p.x - wxz(0, 0)[0]; };           // (the first beast's x, in the place's own coordinates, at a time)
const FARM = [[37.4, -48.6, SOUTH + .12, 'R', 0], [34.2, -49.3, SOUTH - .1, 'L', 1], [31.2, -48.7, SOUTH + .07, 'R', 2], [28.2, -49.2, SOUTH - .06, 'L', 3], [25.4, -48.8, SOUTH + .1, 'R', 4]].map(([x, z, yaw, side, fi], i) => ({ f: farmers[fi], x, z, yaw, side, seed: 11 + i * 5 }));
const reach = x => { for (let t = E.BEAST0; t < E.BEAST0 + 14; t += .05) { if (laneX(t) <= x + 1.0) return t; } return E.BEAST0 + 8; };
for (const fm of FARM) {
  fm.tc = reach(fm.x) - .15 + (hash(fm.seed, 1) - .3) * .6; fm.pf = G.perform(fm.f);
  fm.m = fm.pf.add(fm.tc, G.cheer(fm.f, { side: fm.side, pumps: 2, hold: 12 + Math.round(8 * hash(fm.seed, 2)), tempo: .95 + .12 * hash(fm.seed, 3) })); fm.base = live(fm.seed);
}
console.info('clip19 farmers', JSON.stringify(FARM.map(f => [f.f.name, +f.tc.toFixed(2), +f.m.up.toFixed(2)])));
function grainAt(t) {
  doorAt(t);
  BEASTS.forEach((b, i) => { const p = PATHS[i], on = t >= p.t0; b.visible = on; if (on) b.pose(p.at(clamp(t, p.t0, p.t1 - 1e-3))); });
  for (const fm of FARM) { const w = bodyAt(fm.f, fm.x, fm.z, fm.yaw); act(fm.f, w, t, fm.pf.pose(t, w, { ...fm.base(t), y: F })); }
}

// ================================================================== 2: Xavier's drill (HERO, BODY S12-S13)
const drill = new T.Group(); scene.add(drill);
const PX = 11.6, PZ = -50.0;                                          // Xavier's post (own coordinates)
const postMesh = (x, z, h = 1.7) => { const g = new T.Group(); const m = new T.Mesh(new T.BoxGeometry(.3, h, .3), new T.MeshStandardMaterial({ color: 0x70491f, roughness: .95 })); m.position.y = h / 2; g.add(m);
  for (const y of [.35, 1.05]) { const r = new T.Mesh(new T.BoxGeometry(.33, .07, .33), new T.MeshStandardMaterial({ color: 0x3c2812, roughness: .95 })); r.position.y = y; g.add(r); }
  g.position.set(...JP(x, F, z)); drill.add(g); return g; };
const gashAt = (post, h, ang) => { const m = new T.Mesh(new T.BoxGeometry(.34, .035, .035), new T.MeshStandardMaterial({ color: 0xd8b07a, roughness: .9 })); m.position.set(0, h, 0); m.rotation.z = ang; m.visible = false; post.add(m); return m; };
const HS = xavier.height * (xavier.baseScale ?? 1);
const PSx = A.posesFor(xavier), front = p => ({ ...p, headYaw: (p.headYaw ?? 0) * .3 });
const alive = (p, t, k = 1) => A.addPose(p, { spine: -.02 * k * Math.sin(t * 3.1), headYaw: .05 * k * Math.sin(t * 1.9), headPitch: .02 * k * Math.sin(t * 1.3), hips: [.006 * k * Math.cos(t * 2.1), 0, 0] });
const guardX = A.carryArm(xavier, front(PSx.ready), 'guard');
const arms0 = p => { const { footL, footR, hips, ...rest } = p; return rest; };
const p0X = t => arms0(alive(guardX, t));
const cutS = A.swing(xavier, { plane: 'diagonalR', tall: .6 });
const CHAIN = [['level', .76], ['backhand', .65], ['rising', .54], ['diagonalL', .44]];
const cuts = CHAIN.map(([plane, tall]) => A.swing(xavier, { plane, tall }));
const post = postMesh(PX, PZ);
const PM = { x: wxz(PX, PZ)[0] - cuts[0].meet[2], z: wxz(PX, PZ)[1] - cuts[0].meet[0] };      // (his mark in the world: the first chained cut's middle on the post)
const bearing = Math.atan2(wxz(PX, PZ)[1] - PM.z, wxz(PX, PZ)[0] - PM.x);
const yawFor = c => EAST - (bearing - Math.atan2(c.meet[0], c.meet[2]));
const TC = [E.CUT1, ...cuts.map((_, i) => E.CHAIN0 + i * E.EVERY / FPS)];
const actX = A.act(xavier, { base: t => alive(guardX, t), leads: A.SWING_LEAD, beats: [cutS.beat(E.CUT1, { name: 'the cut', hold: 6, settle: 9 }), ...A.chain(cuts.map((c, i) => c.beat(0, { name: `cut ${i + 1}: ${CHAIN[i][0]}` })), { at: E.CHAIN0, every: E.EVERY })] });
const yawX = t => {
  let y = EAST; y = lerp(y, yawFor(cutS), smooth(TC[0] - .3, TC[0] - .1, t)); y = lerp(y, EAST, smooth(TC[0] + .3, TC[0] + .6, t));
  cuts.forEach((c, i) => { y = lerp(y, yawFor(c), smooth(TC[i + 1] - .28, TC[i + 1] - .08, t)); }); return lerp(y, EAST, smooth(TC[4] + .25, TC[4] + .5, t));
};
const gashes = [gashAt(post, .6 * HS, .5), ...CHAIN.map(([pl, tall], i) => gashAt(post, tall * HS, [0, -.6, .9, -.3][i]))];
const T_WALK0 = E.XAV_IN - 1.4, T_ARR = E.XAV_STAND, x0w = PM.x - 3.2;
const walkX = route([[T_WALK0, x0w, PM.z, { yaw: EAST }], [T_ARR, PM.x, PM.z, { yaw: EAST }]], { leg: xavier, accel: .3 });
const tEnd = TC[4];
function xavierAt(t) {
  if (t < T_ARR) { const g = walkX(t); act(xavier, { ...g, y: F }, t, { ...upper(p0X(t)), y: F }); return; }
  const k = smooth(T_ARR, T_ARR + .5, t), k2 = smooth(tEnd + .9, tEnd + 1.6, t);
  let p = actX(t); p = A.blendPose(p0X(t), p, k * (1 - k2) + 0 * k2, xavier);
  const r = A.resolve(xavier, { x: PM.x, z: PM.z, yaw: yawX(t), y: F }, p); act(xavier, r, t, r.q);
}
// the foot copying him: five axemen, each at his own post, his own moment (a cut each: ARM/BODY, the same plane)
const LINEM = [[-24.2, -49.1], [-20.0, -50.3], [-15.1, -49.2], [-11.2, -50.6], [-6.4, -49.4]].map(([x, z], i) => {
  const m = axemen[i], cut = A.swing(m, { plane: 'diagonalR', tall: .6 }), pxz = wxz(x + 2.15 + .2 * hash(i, 3), z + .1 * (hash(i, 4) - .5)), Q = PS => PS;
  const mark = { x: pxz[0] - cut.meet[2], z: pxz[1] - cut.meet[0] }, brg = Math.atan2(pxz[1] - mark.z, pxz[0] - mark.x), yaw = EAST - (brg - Math.atan2(cut.meet[0], cut.meet[2]));
  const ps = A.posesFor(m), guard = A.carryArm(m, front(ps.ready), 'guard'), act0 = A.act(m, { base: t => alive(guard, t + i), leads: A.SWING_LEAD, beats: [cut.beat(E.LINE[i], { name: 'the foot copy ' + i, hold: 6, settle: 9 })] });
  const pm = new T.Group(); drill.add(pm); const pp = postMesh(x + 2.15 + .2 * hash(i, 3), z + .1 * (hash(i, 4) - .5)), gash = gashAt(pp, .6 * m.height * (m.baseScale ?? 1), .5);
  return { m, cut, mark, yaw, guard, act0, pp, gash, tc: E.LINE[i], ps };
});
const lineAt = t => LINEM.forEach(L => {
  const kk = smooth(L.tc - 1.0, L.tc - .45, t) * (1 - smooth(L.tc + .8, L.tc + 1.5, t)), p = A.blendPose(arms0(alive(L.guard, t)), L.act0(t), kk, L.m);
  const r = A.resolve(L.m, { x: L.mark.x, z: L.mark.z, yaw: L.yaw + .0, y: F }, p); act(L.m, r, t, r.q);
});
function drillAt(t) {
  xavierAt(t); lineAt(t);
  gashes.forEach((g, i) => { g.visible = t >= TC[i] + .02; });
  LINEM.forEach(L => { L.gash.visible = t >= L.tc + .02; });
}

// ================================================================== 3: George's archers (ARCH S3: rank and order), the butts
const bow = new T.Group(); scene.add(bow);
const BX = 22, BZ = [-47.6, -44.0, -40.4];
const targetTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#d6b45a'; g.fillRect(0, 0, 128, 128);
  [[60, '#e8e0c8'], [46, '#b02a22'], [32, '#e8e0c8'], [18, '#b02a22'], [7, '#e8c040']].forEach(([r, col]) => { g.fillStyle = col; g.beginPath(); g.arc(64, 64, r, 0, 7); g.fill(); }); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
const straw = new T.MeshStandardMaterial({ color: 0xc9a74e, roughness: 1 }), face = new T.MeshStandardMaterial({ map: targetTex, roughness: 1 });
const BUTTS = BZ.map((z, i) => { const m = new T.Mesh(new T.BoxGeometry(.5, 1.5, 1.6), [straw, face, straw, straw, straw, straw]); const x = BX + .35 * (i % 2); m.position.set(...JP(x, F + .75, z)); bow.add(m); m.updateMatrixWorld(true); return { m, x, z }; });
const BOXB = { min: [-.25, -.75, -.8], max: [.25, .75, .8] };
const RANKZ = [-51.2, -48.1, -44.7, -41.5, -38.3], RANKX = -31;
const sideOn = (from, to) => Math.atan2(-(to[1] - from.z), to[0] - from.x);    // (the bow hand left: the yaw of an archer side-on to a target)
const rankBody = ARCHER.map((k, i) => { const mk0 = { x: wxz(RANKX + .35 * ((i * 5) % 3 - 1), RANKZ[i])[0], z: wxz(RANKX, RANKZ[i])[1] }, kneel = i === 0 || i === 3;
  const tw = wxz(BX, RANKZ[i]);
  const KN = { footL: [-.19, .12, 0], footR: [.17, -.2, 0], hips: [0, -.03, .44] }, ST = { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] };
  const r = A.resolve(k.fig, { x: mk0.x, z: mk0.z, yaw: Math.atan2(tw[1] - mk0.z, -(tw[0] - mk0.x)), y: F }, kneel ? KN : ST);
  return s => ({ ...r.q, x: r.x, z: r.z, yaw: r.yaw, y: F, lean: (kneel ? .05 : 0) + .012 * Math.sin(s * 1.7 + i), tilt: .012 * Math.sin(s * 1.3 + i * 2.1), spine: -.012 * Math.sin(s * 2.3 + i * 3.3) }); });
const ORD = AR.rankOrder(5, { order: E.ORDER, react: [.25, .95], seed: 5, since: S.rank });
const OFFS = [[-.2, .3], [.25, -.15], [.0, .45], [-.3, -.3], [.3, .2]];
const SEQ = ARCHER.map((k, i) => { const bi = [0, 1, 2, 1, 0][i], b = BUTTS[bi], o = OFFS[i], tgt = P(b.x - .25 - .02, .75 + o[1] * .9, b.z + o[0] * 1.3);
  return k.archer.shots([{ release: ORD[i].release, speed: 40 + 4 * hash(i, 9), arc: 'low', beats: { ...ORD[i].beats }, bodyAt: rankBody[i], sink: .12, name: 'volley ' + i, target: [tgt.x, tgt.y, tgt.z],
    stick: { part: b.m, poseAt: () => {}, box: BOXB, sink: .1 } }]); });
SEQ.forEach(q => q.solveAll());
console.info('clip19 releases', JSON.stringify(ORD.map(o => +o.release.toFixed(2))), 'arrive', JSON.stringify(SEQ.map(q => +(q.list[0].flight?.hit ?? 0).toFixed(2))));
// George: his straight arm up, then down toward the butts: "Loose!"
const GP = { x: wxz(RANKX - .4, -55.2)[0], z: wxz(RANKX - .4, -55.2)[1], yaw: EAST };
const pg = G.perform(george);
const mDown = pg.add(E.ORDER - .45, G.point(george, { side: 'R', at: P(BX, 1.9, -44), hold: 46, jab: true, lean: .05 }));       // his straight arm out at the butts: the order
const mUp = mDown;
const gBase = live(61);
function bowAt(t) {
  const w = { x: GP.x, z: GP.z, yaw: GP.yaw, y: F }; act(george, w, t, pg.pose(t, w, { ...gBase(t), y: F }));
  ARCHER.forEach((k, i) => { k.t = t; SEQ[i].at(t, rankBody[i](t)); });
}

// ================================================================== 4: Tusker-Khan's piglins lift their golden axes (ARM G21)
const PIG = [[tusker, 8.4, -45.2, SOUTH + .05], [piglins[0], 1.6, -44.0, SOUTH - .12], [piglins[1], 4.9, -47.4, SOUTH + .1], [piglins[2], 12.1, -46.6, SOUTH - .06], [piglins[3], 15.4, -43.6, SOUTH + .16]];
const ROARORD = [1, 3, 0, 2, 4];
piglins.forEach((p, i) => pigVariety(p, PIGLOOK[i]));
const handOf = f => (Object.values(f.props).some(p => p?.parent === f.handL && /axe/i.test(p.userData?.gameItem ?? p.name ?? '')) ? 'L' : (f.userData.hand ?? 'R'));
const pigs = PIG.map(([f, x, z, yaw], i) => { const pf = G.perform(f), tc = E.ROAR[ROARORD.indexOf(i)] ?? E.ROAR[i], side = handOf(f); const m = pf.add(tc, G.cheer(f, { side, pumps: 2, hold: 18, tempo: .95 + .1 * hash(i, 5) })); return { f, x, z, yaw, pf, m, base: live(70 + i * 3), tc }; });
function pigAt(t) { for (const p of pigs) { const w = bodyAt(p.f, p.x, p.z, p.yaw); act(p.f, w, t, p.pf.pose(t, w, { ...p.base(t), y: F })); } }

// ================================================================== 5: Jin's riders in a wedge (HORSE S9)
const VG = R.sharedSpeed([SIZE], 'gallop', .08), T_R0 = E.RIDE0 - 1.2, T_R1 = S.gallop2 + 2.4 + .6, LZ = -41;
const lx = t => E.LEAD_X + VG * (t - E.LEAD_AT);
const LEADK = [[T_R0, ...wxz(lx(T_R0), LZ)], [T_R1, ...wxz(lx(T_R1), LZ)]];
const SLOTS = R.wedge(7, { horses: Array(7).fill(SIZE), gap: 1.04, depth: 1.41, seed: 4 });
const TK = R.troopKeys(LEADK, SLOTS, { groundAt: () => F, size: SIZE });
const WEDGE = SLOTS.map((sl, i) => ({ it: i, path: R.ridePath(i ? TK[i] : LEADK, { horse: HOR[i], groundAt: () => F, phase: sl.phase ?? .17 * i, tempo: 1 + (((i * 7) % 10) / 9 - .5) * .09, yaw0: EAST }) }));
const LEAD = WEDGE[0].path;
const dust = A.createDustInstanced(scene, { color: 0xcdb78c, max: 900, life: .8, opacity: .34 });
for (const w of WEDGE) for (const e of R.dustEvents(w.path, { from: T_R0 + .5, to: T_R1 - .5, amount: .85 })) dust.burst({ ...e, size: e.size * .5, low: e.low * .55, strength: e.strength * .7 }, Math.max(2, Math.round(e.n * .6)));
console.info('clip19 wedge', JSON.stringify({ size: SIZE, gallop: +VG.toFixed(2), x0: +lx(S.gallop1).toFixed(1), x1: +lx(S.gallop2 + 2.4).toFixed(1) }));
function rideAt(t) { for (const w of WEDGE) { MNT[w.it].ride(w.path.at(clamp(t, w.path.t0, w.path.t1 - 1e-3)), { path: w.path, hands: 'reins' }); } }

// ================================================================== 6: the Three Armies (CROWD S1, CAM S2-S3): full figures in the front rank, painted copies behind
const army = new T.Group(); scene.add(army);
const BLOCKS = [{ xc: -38, kind: 'foot' }, { xc: -10, kind: 'archer' }, { xc: 18, kind: 'piglin' }];
const NF = 5, FILES = 14, ROWS = 8, DX = 1.55, DZ = 2.1, ZF = -39.0;
const frontMan = { foot: axemen, archer: archers, piglin: [piglins[0], piglins[1], tusker, piglins[2], piglins[3]] };
const FRONT = BLOCKS.flatMap((b, bi) => frontMan[b.kind].map((f, k) => ({ f, x: b.xc + (k - 2) * (FILES * DX / NF) * .92 + (hash(bi * 9 + k, 2) - .5) * .5, z: ZF + .35 * (hash(bi * 9 + k, 3) - .5), yaw: SOUTH + (hash(bi * 9 + k, 4) - .5) * .22, base: live(200 + bi * 20 + k * 3), kind: b.kind })));
const GEN = [[xavier, -38, ZF + 2.7, SOUTH + .0], [george, -10, ZF + 2.7, SOUTH - .03], [tusker, 18, ZF + 3.0, SOUTH + .05]];
const stanceOf = (fig, v) => { const ps = A.posesFor(fig), r = A.resolve(fig, { x: 0, z: 0, yaw: 0, y: 0 }, A.addPose(ps.restStand, { lean: .02 + .05 * hash(v, 1), spine: .04 * (hash(v, 2) - .5), tilt: .06 * (hash(v, 3) - .5), twist: .12 * (hash(v, 4) - .5), headYaw: .35 * (hash(v, 5) - .5), headPitch: .04 * hash(v, 6) }));
  act(fig, { x: 0, z: 0, yaw: 0, y: 0 }, 0, r.q); fig.updateMatrixWorld(true); return { parts: bake(fig) }; };
const TPL = { foot: [0, 1, 2].map(v => stanceOf(axemen[0], v + 3)), archer: [0, 1].map(v => stanceOf(archers[0], v + 13)), piglin: [0, 1].map(v => stanceOf(piglins[0], v + 23)) };
const PAINT = []; { const M = new T.Matrix4(), Qr = new T.Quaternion(), Sc = new T.Vector3(), Pp = new T.Vector3(), up = V(0, 1, 0);
  for (const kind of ['foot', 'archer', 'piglin']) {
    const b = BLOCKS.find(x => x.kind === kind), bi = BLOCKS.indexOf(b), slots = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < FILES; c++) { const n = r === 0 ? FILES - NF : FILES; if (r === 0 && c % 2 === 0 && false) continue; slots.push({ x: b.xc + (c - (FILES - 1) / 2) * DX + (hash(r * 7 + c, bi) - .5) * .3, z: ZF - 1.55 - DZ * r + (hash(c, r + 40) - .5) * .35, yaw: SOUTH + (hash(r + 3, c) - .5) * .3 + (kind === 'archer' ? .1 : 0), k: Math.floor(hash(r * 13 + c, 8) * TPL[kind].length) }); }
    TPL[kind].forEach((tpl, k) => { const mine = slots.filter(s => s.k === k); for (const { geo, mat } of tpl.parts) {
      const im = new T.InstancedMesh(geo, mat, mine.length); im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false;
      mine.forEach((s, j) => { const [wx, wz] = wxz(s.x, s.z), sc = 1 + .05 * (hash(j, 9 + k) - .5); Qr.setFromAxisAngle(up, s.yaw); Sc.set(sc, sc, sc); Pp.set(wx, F, wz); M.compose(Pp, Qr, Sc); im.setMatrixAt(j, M); });
      im.instanceMatrix.needsUpdate = true; army.add(im); PAINT.push(im); } });
  } }
function armyAt(t) {
  for (const o of FRONT) { const w = bodyAt(o.f, o.x, o.z, o.yaw); act(o.f, w, t, { ...o.base(t), y: F }); }
  for (const [f, x, z, yaw] of GEN) { const w = bodyAt(f, x, z, yaw), b = live(300 + x)(t); act(f, w, t, { ...b, y: F }); }
}

// ================================================================== what is shown when
const lists = {
  grain: [grain, ...BEASTS, ...farmers],
  drill: [drill, xavier, ...axemen],
  bow: [bow, george, ...archers, ...ARCHER.flatMap(k => []), ],
  pig: [tusker, ...piglins],
  ride: [...HOR, ...riders],
  army: [army, xavier, george, tusker, ...piglins, ...axemen, ...archers],
};
const every = new Set(Object.values(lists).flat());
const EX = (o = {}) => ({ eyeOpen: 1, browY: 0, browTilt: 0, mouthOpen: 0, smile: 0, happy: 0, round: 0, teeth: 0, gazeX: 0, gazeY: 0, tears: 0, ...o });
const mix = (a, b, u) => { const o = {}; for (const k in a) o[k] = a[k] + (b[k] - a[k]) * u; return o; };
const FBASE = [EX({ eyeOpen: 1.08, browY: -.15, smile: .1 }), EX({ eyeOpen: .88, browY: .05, browTilt: -.15, smile: .22 }), EX({ eyeOpen: 1.0, browY: -.05, browTilt: .12, smile: .05 }), EX({ eyeOpen: .95, smile: .15 }), EX({ eyeOpen: 1.05, browY: -.1, smile: .12 })];
const FGLAD = [{ smile: .85, happy: .7, mouthOpen: .5, browY: -.3 }, { smile: .7, happy: .5, mouthOpen: .3, browY: -.05, eyeOpen: .8 }, { smile: .95, happy: .8, mouthOpen: .6, browY: -.15 }, { smile: .8, happy: .6, mouthOpen: .4 }, { smile: .75, happy: .55, mouthOpen: .45, browY: -.2 }];
const PBASE = [EX({ eyeOpen: .8, browTilt: .35, browY: .1 }), EX({ eyeOpen: 1.1, browTilt: -.1, browY: -.12, gazeX: .1 }), EX({ eyeOpen: .7, browTilt: .5, browY: .08, gazeX: -.1 }), EX({ eyeOpen: .95, browTilt: .15, browY: .02 }), EX({ eyeOpen: .9, browTilt: .3 })];
const calm = EX({ eyeOpen: .98 }), glad = EX({ eyeOpen: 1, smile: .8, happy: .6, mouthOpen: .45, browY: -.1 }), roar = EX({ eyeOpen: .8, browTilt: .5, browY: .1, mouthOpen: 1, teeth: .8, happy: 0 }), stern = EX({ eyeOpen: .92, browTilt: .3, browY: .05 });
function faces(site, t) {
  if (site === 'grain') FARM.forEach((fm, i) => { fm.f.userData.faceOverride = mix(FBASE[i], { ...glad, ...FGLAD[i] }, smooth(fm.m.up - .35, fm.m.up - .05, t) * (1 - smooth(fm.m.down + .1, fm.m.end + .3, t))); });
  else if (site === 'pig') pigs.forEach((p, i) => { p.f.userData.faceOverride = mix(PBASE[i], { ...roar, eyeOpen: PBASE[i].eyeOpen * .9, browTilt: PBASE[i].browTilt + .25 }, smooth(p.m.up - .35, p.m.up - .08, t) * (1 - smooth(p.m.down - .1, p.m.end, t))); });
  else if (site === 'drill') { xavier.userData.faceOverride = stern; for (const m of axemen) m.userData.faceOverride = stern; }
  else if (site === 'army') for (const f of cast) f.userData.faceOverride = stern;
  else for (const f of cast) f.userData.faceOverride = site === 'ride' ? stern : calm;
}
function sceneAt(t, site) {
  NOW = t; dust.update(t); if (site !== 'bow') SEQ.forEach(q => q.hideArrows?.());
  for (const o of every) o.visible = false;
  for (const o of lists[site]) o.visible = true;
  if (site === 'grain') { grainAt(t); } else if (site === 'drill') { drillAt(t); } else if (site === 'bow') { bowAt(t); for (const k of ARCHER) k.fig.visible = true; } else if (site === 'pig') pigAt(t);
  else if (site === 'ride') { for (let i = 0; i < 7; i++) { HOR[i].visible = riders[i].visible = true; } rideAt(t); } else armyAt(t);
  faces(site, t);
  const act0 = lists[site].filter(o => cast.includes(o));
  for (const f of act0) { if (site === 'pig') K.holdHead(f.head, { pitch: [-.3, .6] }); else K.holdHead(f.head); }
  for (const o of lists[site]) if (o.isObject3D) o.updateMatrixWorld(true);
}
const directors = Object.fromEntries(Object.keys(lists).map(s => [s, t => sceneAt(t, s)]));
for (const [id, list] of Object.entries(lists)) void id, list;

// ================================================================== the lenses
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list) => (t, k) => Camera.fewSharp(cam(t, k), (typeof list === 'function' ? list(t) : list).map(f => (typeof f === 'function' ? f() : f.isVector3 ? f : headOf(f))), { behind: 6 });
const beastPt = i => () => { const p = PATHS[i].at(clamp(NOW, PATHS[i].t0, PATHS[i].t1 - 1e-3)); return V(p.x, F + 1.2, p.z); };
const leadAt = t => LEAD.at(clamp(t, LEAD.t0, LEAD.t1 - 1e-3));
const aimBy = (t, a, b) => V(lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.z, b.z, t));
const CAMS = {
  doors: few(fixed(P(33.5, 1.7, -43.6), P(43.0, 1.5, -52.5), 40, .006, S.doors), [beastPt(0), beastPt(1)]),
  road: few((t, k) => ({ pos: P(41.0 - .9 * (t - S.road), 3.0, -40.6), look: P(34.0 - .9 * (t - S.road), 1.35, -48.6), fov: 36 }), () => FARM.map(f => f.f)),
  cut: few((t, k) => { const h = headOf(xavier); return { pos: P(PX - .9, 0, PZ + 4.9).setY(h.y - .1), look: V(...JP(PX - 1.4, F + 1.3, PZ)).setY(h.y - .55), fov: 33 - 1.2 * k }; }, [xavier]),
  chain: few((t, k) => { const h = headOf(xavier); return { pos: P(PX - 2.4, 0, PZ + 5.4).setY(h.y - .05), look: V(...JP(PX - 1.0, F + 1.3, PZ)).setY(h.y - .6), fov: 36 }; }, [xavier]),
  line: few(fixed(P(-14.5, 1.5, -35.0), P(-15.0, 1.4, -49.8), 54, .004, S.line), () => LINEM.map(L => L.m)),
  rank: few((t, k) => ({ pos: P(RANKX + 6.6 - .8 * k, .85, -34.4), look: P(RANKX - .8, 1.45, -44.4), fov: 44 }), () => ARCHER.map(k => k.fig)),
  butts: few((t, k) => ({ pos: P(BX - 12.5 + .8 * k, 1.1, -36.2), look: P(BX - .5, 1.25, -44.2), fov: 38 }), [() => P(BX - 1, 1.1, -44)]),
  roar: few((t, k) => ({ pos: P(8.4 + .6 * k, .9, -36.6), look: P(8.4, 1.75, -45.2), fov: 46 }), () => pigs.map(p => p.f).slice(0, 5)),
  gallop1: few((t, k) => { const s = leadAt(t); return { pos: P(-17, 1.0, -28.6), look: V(s.x - 3.5, F + 1.7, s.z - 1.0), fov: 40 }; }, () => { const s = leadAt(NOW); return [V(s.x, F + 3.0, s.z)]; }),
  gallop2: few((t, k) => { const s = leadAt(t); return { pos: P(21, .9, -28.4), look: V(s.x - 3.0, F + 1.6, s.z - 1.0), fov: 40 }; }, () => { const s = leadAt(NOW); return [V(s.x, F + 3.0, s.z)]; }),
  army: few((t, k) => { const u = smooth(0, 1, (t - S.army) / 6.6), c = aimBy(u, P(-10, 1.9, -30.5), P(-10, 31, -21.0)), l = aimBy(u, P(-10, 1.5, -44), P(-10, 0, -47.0)); return { pos: c, look: l, fov: lerp(46, 54, u) }; }, () => [headOf(george), headOf(xavier)]),
};
const CLOSE = ['doors', 'road', 'cut', 'chain', 'line', 'roar'];
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => {
  if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); }
  const c = CAMS[shot.name](t, k); sets.fill.position.copy(c.pos).add(V(0, .12, 0)); sets.fill.intensity = ['cut', 'chain'].includes(shot.name) ? 1.5 : 0; return c; } }));

// ---- the light: cinematic-look's natural, a late-morning sun from the south-south-east
const rig = createLookRig(stage, { default: 'natural' });
const SUBJ = { doors: [], road: farmers, cut: [xavier], chain: [xavier], line: axemen, rank: archers, butts: [], roar: [tusker, ...piglins], gallop1: [], gallop2: [], army: [george, xavier] };
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: sets.SUN, subject: SUBJ[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: .9 } })));
function overlay() {}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound({ rel: ORD.map(o => o.release), hit: SEQ.map(q => q.list[0].flight?.hit ?? 0), farm: FARM.map(f => f.m.up - .1), pig: pigs.map(p => p.m.up - .05) });
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 419, ...MIX, ...opts });
await director.mount({ shots: litShots, light: s => sets.light(s), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { headOf, F, stage, sets, xavier, george, tusker, FARM, LINEM, pigs, WEDGE, PATHS, ORD, SEQ, CAMS, marks: { mUp, mDown } } });
