import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn, truck, travelCam } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import { createModelArmy } from '../../../cineArmy.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import { makeUnit } from '../../../cineArmyBattle.js';
import { poseFigure } from '../../../ironFigure.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import * as EC from '../../episode-2/cast.js';
import * as E3 from '../cast.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets, BEAM } from './clip11/sets.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip11/timeline.js';
import { MIX, makeSound } from './clip11/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 11 (row 10 of PLAN.md, II.3a: Rebuilding Home at Stonehill, to the beam), the speed process, 2026-12-15. Stonehill (clip11/sets.js, which clip 12 imports) on a soft morning. Shots are the tests' scenes on this cast: CROWD crane over the hill (the families among their belongings, grey smoke far north), HORSE S13 `off` (getOff, calm, for Haldor and Galen),
// ARM G6 (the map in Galen's fist, held out to the elder: G.give) and G4 (the bent-arm point at a place on it) then G3 (the straight arm down the road), CROWD S10-S12 marchCrane (the convoy from high, craneInto: donkeys and llamas led by masons, Bors, a column of masons as an instanced crowd), FACE S4 (grief to joy on the elder over `ep3-elder`;
// each of the families its own emotion), cutaways to what the elder names (the chests and masons; the empty plots under the smoke), and the HERO: BODY S10's two-handed lift (both hands on the beam, the elbows first) into guideline 10's carry (the beam on a shoulder, the hands on it), FACE S4 `pain` on the groan under `ep3-beam`,
// Bors takes the other end, and they walk it off. Every move over the ground is walked (route + runStyle); arms at rest except what the story names. A draft: lenses and timings are the first, nothing is scouted.
const sets = await makeSets();
const { stage, scene, at } = sets;
const { PI, sin, cos, min, max, hypot, atan2, sqrt } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const [OX, , OZ] = at(0, 0, 0);
const WEST = PI / 2, EAST = -PI / 2;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const W = (x, z) => ({ x: x + OX, z: z + OZ });
const headingOf = (dx, dz) => atan2(-dx, -dz);
const gAt = (wx, wz) => stage.groundAt(wx, wz);
const KER = []; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) KER.push([i * 1.5, j * 1.5]);
const gSm = (wx, wz) => { let a = 0; for (const [dx, dz] of KER) a += gAt(wx + dx, wz + dz); return a / KER.length; };       // (the hill is stepped voxels: a mean over a 9 m square, 49 samples, so a walker rises a few cm a frame, not a block)      // (the hill is stepped voxels: a mean over a horse's length, as clip 3's)
const GYT = gAt(OX + 6.5, OZ - 6.5);                                                                                                                                         // the hilltop's level (11)
const KG = []; for (let dx = -2; dx <= 2.01; dx += .25) for (const dz of [-.4, 0, .4]) KG.push([dx, dz, hypot(dx, dz)]);
const gRamp = (wx, wz) => { let m = -1e9; for (const [dx, dz, d] of KG) m = max(m, gAt(wx + dx, wz + dz) - d); return m; };   // the ground as a walker meets it: never below the block under him, a step of the hill climbed over a metre of run, not in one frame
const gY = (wx, wz) => (hypot(wx - OX, (wz - OZ) * 1.2) <= 12.5 ? GYT : gRamp(wx, wz));      // (a walker never stands inside the block under him: up a step he steps up, as in the game)
const G_ = GYT;

// ================================================================== the cast
const mk = (id, name) => K.makeFigure(id, { name });
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const all = ps => Promise.all(ps);
const [haldor, galen, bors, elder] = await all([mk('haldor', 'haldor'), mk('galen', 'galen'), mk('bors', 'bors'), mk('westmarchElder', 'elder')]);
const [vill, kids, leaders] = await all([all([0, 1, 2, 3].map(i => copy('westmarchVillager0', () => E3.westmarchVillager(i), 'v' + i))), all([0, 1].map(i => copy('westmarchChild0', () => E3.westmarchChild(i), 'k' + i))), all([0, 1, 2, 3].map(i => copy('qiMason0', () => E3.qiMason(i), 'm' + i)))]);
const HANDS_OFF = ['sword', 'weapon', 'bow', 'shield', 'axe', 'spear', 'arrow', 'quiver', 'stick'];
for (const f of [haldor, galen, bors, ...leaders]) for (const k of HANDS_OFF) if (f.props?.[k]) f.props[k].visible = false;                                                      // (nobody draws a weapon on the hill)
const horseH = EC.warhorse({ name: 'hhaldor', coat: 'white' }), horseG = R.createRideHorse({ name: 'hgalen', coat: 'brown', size: 1.68 }); scene.add(horseH); scene.add(horseG);
EC.addLlama();
const BEAST_SPEC = [['donkey', 0, -.85], ['llama', 4.8, .95], ['donkey', 9.6, -.85], ['llama', 14.4, .95]];
const beasts = BEAST_SPEC.map(([kind, , ], i) => { const b = kind === 'donkey' ? EC.donkey({ name: 'donkey' + i }) : R.createRideBeast({ kind: 'llama', name: 'llama' + i }); scene.add(b); b.visible = false; return b; });
const cast = [haldor, galen, bors, elder, ...vill, ...kids, ...leaders];
const story = { id: 'broken-blocks-3-clip11', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · Rebuilding Home at Stonehill', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: E.HEAVE1 + .8, duration: END, fps: FPS, lines: LINES,
  labels: [{ from: .4, to: 3.9, text: 'Stonehill  ·  楚丘' }, { from: S.meet + .1, to: S.meet + 3.1, text: 'Galen, Prime Minister of Qi  ·  管仲，齐国宰相' }, { from: S.elderA + .2, to: S.elderA + 3.6, text: 'The elder of Westmarch  ·  卫国的长老' }] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
let tNow = 0;
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const lvl = p => ({ ...p, headRoll: 0, tilt: 0, headYaw: 0 });
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base: lvl(base), energy, kinds: ['adjust', 'glance'] }); return t => i(t); };
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const mixP = (a, b, k, fig) => (k <= 0 ? a : k >= 1 ? b : A.blendPose(a, b, k, fig));

// ================================================================== the places (local Stonehill: x east, z south; the road along z 0 up from the east edge; the top is flat to about 12 m from its middle)
const ELD = { x: 4.8, z: -2.0 };                                                                  // where the elder stands, facing east
const FAM = { v0: [5.4, -5.2, 'kneel'], k0: [4.7, -4.2, 'stand'], v1: [9.4, -4.6, 'hunch'], v2: [4.5, 7.1, 'kneel'], k1: [5.0, 7.8, 'stand'], v3: [10.0, -6.2, 'hunch'] };       // the families among their belongings (hay, barrels and a chest at x 6-9, z -9..-8)
const GM = { x: 6.6, z: -1.7 }, HM = { x: 8.2, z: 2.0 };                                           // Galen's and Haldor's marks by the elder
const STOPX = 11.6, LANE = { haldor: 1.4, galen: -1.4 };                                          // the horses halted at the top of the road, side by side
const KNEEL = A.addPose(A.POSES.kneelBeside, {}), HUNCH = A.addPose(A.POSES.hunch, { headPitch: .3 }), STANDK = A.addPose(REST, { lean: .12, spine: .08, headPitch: .18 });
const famBase = { kneel: KNEEL, hunch: HUNCH, stand: STANDK };
const idle = Object.fromEntries([haldor, galen, bors, elder, ...vill, ...kids, ...leaders].map((f, i) => [f.name, live(70 + i)]));
const famFig = { v0: vill[0], v1: vill[1], v2: vill[2], v3: vill[3], k0: kids[0], k1: kids[1] };
const yawFam = (n) => { const [x, z] = FAM[n]; return headingOf(ELD.x + 2.2 - x, ELD.z + .6 - z); };

// ---- stand or walk a figure along its route, through its performer; the standers are on the hilltop's level, the walkers on the hill's mean
function figAt(fig, rt, Pf, base, t) {
  const g = rt(t), gy = gY(g.x, g.z), moving = (g.stride ?? 0) > .01; fig.visible = true;
  if (moving) { const q = A.runStyle(g, {}), q2 = Pf ? Pf.pose(t, { x: g.x, z: g.z, yaw: g.yaw, y: gy }, { ...q, y: gy }) : q; act(fig, { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase ?? 0, stride: g.stride ?? 0, run: g.run, y: gy }, t, { ...q2, y: gy }); }
  else { const r = A.resolve(fig, { x: g.x, z: g.z, yaw: g.yaw, y: gy }, base), q = Pf ? Pf.pose(t, r, r.q) : r.q; act(fig, { x: r.x, z: r.z, yaw: r.yaw, y: gy }, t, { ...q, y: gy }); }
}
const still = (fig, x, z, yaw) => { const w = W(x, z); return route([[0, w.x, w.z, { yaw }], [END + 30, w.x, w.z, { yaw }]], { leg: fig }); };

// ================================================================== the riders (HORSE S13 off, as clip 8): up the road, halted at the top, down on the near side
const ridersOf = { haldor: { fig: haldor, horse: horseH, off: E.OFF_H, lane: LANE.haldor }, galen: { fig: galen, horse: horseG, off: E.OFF_G, lane: LANE.galen } };
for (const [k, r] of Object.entries(ridersOf)) {
  const ph = k === 'haldor' ? .3 : .55, w0 = W(24.5, r.lane), w1 = W(15.6, r.lane), w2 = W(STOPX, r.lane);
  r.path = R.ridePath([[0, w0.x, w0.z], [E.STOP - 1.5, w1.x, w1.z], [E.STOP, w2.x, w2.z, { stop: true }], [END + 10, w2.x, w2.z, { stop: true }]], { horse: r.horse, groundAt: gSm, yaw0: WEST, phase: ph });
  r.OFF = R.getOff(r.horse, r.fig, r.path, { at: r.off, groundAt: gSm, wide: true });
  r.mount = R.createMount(r.horse, r.fig, q => { const { x, z, yaw, ...rest } = q; act(r.fig, { x, z, yaw }, tNow, rest); });
  r.tLand = r.OFF.stand + .1; r.land = (() => { const o = r.OFF(r.tLand); return { x: o.x, z: o.z, yaw: o.yaw }; })();
}
const GMw = W(GM.x, GM.z), HMw = W(HM.x, HM.z), yawE = headingOf(ELD.x - GM.x, ELD.z - GM.z), yawE2 = headingOf(ELD.x - HM.x, ELD.z - HM.z + .2);
const rLand = ridersOf.galen.land, hLand = ridersOf.haldor.land;
const routeG = route([[0, rLand.x, rLand.z, { yaw: rLand.yaw }], [ridersOf.galen.tLand + .3, rLand.x, rLand.z, { yaw: rLand.yaw }], [ridersOf.galen.tLand + .3 + hypot(GMw.x - rLand.x, GMw.z - rLand.z) / 1.45, GMw.x, GMw.z, { yaw: yawE }], [END + 30, GMw.x, GMw.z, { yaw: yawE }]], { leg: galen, turnTime: 1.0 });
// Haldor: down, walks to the elder's side; stands; at 38.6 s walks to the beam (the south-east of the top)
const HX = 7.5, HZ = 4.6, ZT = HZ + .86, BX = HX + BEAM.L;                                              // Haldor's carry place (the beam's head end 1.7 m west of it), the beam's axis z (south of the men: it is on their left shoulders), Bors's carry place
const tH = ridersOf.haldor.tLand + .2, tWalkH = S.elderB - .3;
const WALK_T = 3.2, WALK_D = 2.7;
const routeH = (() => { const hw = HMw, bw = W(HX, HZ), lw = W(HX - WALK_D, HZ); return route([[0, hLand.x, hLand.z, { yaw: hLand.yaw }], [tH, hLand.x, hLand.z, { yaw: hLand.yaw }], [tH + hypot(hw.x - hLand.x, hw.z - hLand.z) / 1.45, hw.x, hw.z, { yaw: yawE2 }], [tWalkH, hw.x, hw.z, { yaw: yawE2 }], [tWalkH + hypot(bw.x - hw.x, bw.z - hw.z) / 1.5, bw.x, bw.z, { yaw: WEST }],
  [E.WALK, bw.x, bw.z, { yaw: WEST }], [E.WALK + WALK_T, lw.x, lw.z, { yaw: WEST }], [END + 30, lw.x, lw.z, { yaw: WEST }]], { leg: haldor, turnTime: 1.0 }); })();
const T_CONV = 32 - 8.4;                                                                                // (the head is at x 14 at this second: it was 32 before the map and road shots were cut, B-16)
const xHead = t => 14 - 1.5 * (t - T_CONV);                                                                // the convoy's head, on the road (the first of the column), walking west at 1.5 m/s
const routeB = (() => { const t1 = T_CONV + (14 + 7.4 - 14.5) / 1.5, t2 = t1 + 2.5, pts = [[0, W(xHead(0) + 7.4, 2.0), WEST], [t1, W(14.5, 2.0), WEST], [t2, W(11.7, HZ), WEST], [E.BORS - .05, W(11.7, HZ), WEST], [E.LIFT0, W(BX - .57, HZ), WEST], [E.LIFT1, W(BX, HZ), WEST], [E.WALK, W(BX, HZ), WEST], [E.WALK + WALK_T, W(BX - WALK_D, HZ), WEST], [END + 30, W(BX - WALK_D, HZ), WEST]];
  return route(pts.map(([t, w, yaw]) => [t, w.x, w.z, { yaw }]), { leg: bors, turnTime: 1.0 }); })();

// ================================================================== the arms (cineGesture: each performer's own track)
const Ph = G.perform(haldor), Pb = G.perform(bors);       // (B-16: Galen's map and his two points are cut: his arms are at rest on the hill)
// ---- the beam: the ram's trunk (I-8) on two left shoulders. Its two carry points H (Haldor's) and T (Bors's) are 3.45 m apart along its axis; H.y rises as he heaves, T.y as Bors lifts
const SHY = (() => { haldor.visible = true; act(haldor, { x: GMw.x, z: GMw.z, yaw: WEST, y: GYT }, 0, { ...A.resolve(haldor, { x: GMw.x, z: GMw.z, yaw: WEST, y: GYT }, REST).q, y: GYT }); haldor.updateMatrixWorld(true); return haldor.armL.getWorldPosition(V(0, 0, 0)).y - GYT; })();     // Haldor's shoulder above the ground
const CARRY_Y = GYT + SHY + .34 + .04, LOW_Y = GYT + .34;
const beamNow = (t) => { const k1 = sm(E.HEAVE0 + .3, E.HEAVE1, t), k2 = sm(E.LIFT0 + .25, E.LIFT1, t);
  const hx = t < tWalkH + 2.5 ? OX + HX : routeH(t).x, z = OZ + ZT;
  const hy = lerp(LOW_Y, CARRY_Y, k1) + .05 * sin(PI * k1), ty = lerp(LOW_Y, CARRY_Y, k2);
  const dy = hy - ty, tx = t >= E.LIFT1 ? routeB(t).x : hx + sqrt(max(.1, BEAM.L * BEAM.L - dy * dy));
  return { H: V(hx, hy, z), T: V(tx, ty, z) }; };
let BS = beamNow(0);
function placeBeam(t) { BS = beamNow(t); const u = BS.H.clone().sub(BS.T).normalize(), q = new T.Quaternion().setFromUnitVectors(V(0, 0, -1), u); sets.beam.quaternion.copy(q);
  sets.beam.position.copy(BS.H).addScaledVector(u, BEAM.hand); sets.beam.visible = true; sets.beam.updateMatrixWorld(true); }
const onBeam = (zLocal, ox, oy, oz) => () => { const m = sets.beam.matrixWorld; return V(ox, oy, zLocal).applyMatrix4(m).add(V(0, 0, oz ?? 0)); };       // a point of the beam (its local z along its axis, x across, y up); oz: world metres
const carryGesture = (zc, t0, t1) => {                                                                          // both hands on the beam: the left on its top ahead of the shoulder, the right across the body on its north face; the elbows first (BODY S10's lift)
  const L = onBeam(zc - .35, 0, .36, 0), Rh = onBeam(zc + .45, 0, .02, -.4), f1 = Math.round((t1 - t0) * FPS);
  return { L: [{ f: 0, rest: true }, { f: 12, world: L, ease: 'inout', bow: .1, through: true }, { f: f1 + 600, world: L, through: true, drag: 0 }, { f: f1 + 612, rest: true }],
    R: [{ f: 0, rest: true }, { f: 12, world: Rh, ease: 'inout', bow: .1, through: true }, { f: f1 + 600, world: Rh, through: true, drag: 0 }, { f: f1 + 612, rest: true }], marks: { on: 12 }, frames: f1 + 612 }; };
Ph.add(E.HEAVE0 - .4, carryGesture(BEAM.hand, E.HEAVE0 - .4, E.HEAVE1));
Pb.add(E.LIFT0 - .4, carryGesture(BEAM.back, E.LIFT0 - .4, E.LIFT1));
const AHEAD = () => P(HX - 3.2, GYT + 1.5, HZ - 1.4);   // (where he looks under the beam, past the lens: Bors is straight behind him, and a head turned for him went into the beam and hid his face as he spoke; B-39)
const LOW = A.addPose(REST, { lean: .42, spine: .2, hips: [0, 0, .3], headPitch: .1 }), UPR = A.addPose(REST, { lean: -.1, spine: -.04, hips: [0, 0, .08], tilt: -.12, headRoll: -.06, headPitch: -.04 });
const poseHeave = (fig, t0, t1, t) => (t < t0 ? idle[fig.name](t) : t < t0 + .5 ? mixP(REST, LOW, sm(t0, t0 + .5, t), fig) : mixP(LOW, UPR, sm(t0 + .5, t1, t), fig));

// ================================================================== the convoy (CROWD S10-S12 marchCrane; the donkey and llama led, I-12): beasts and their leaders on routes, the foot an instanced crowd
const BEAST_RT = BEAST_SPEC.map(([, b, lane], i) => { const x0 = xHead(0) + b, x1 = xHead(END + 2) + b, w0 = W(x0, lane), w1 = W(x1, lane); return R.ridePath([[0, w0.x, w0.z], [END + 2, w1.x, w1.z]], { horse: beasts[i], groundAt: gSm, yaw0: WEST, phase: .13 * i }); });
const LEAD_RT = BEAST_SPEC.map(([, b, lane], i) => { const x0 = xHead(0) + b - 2.2, x1 = xHead(END + 2) + b - 2.2, z = lane > 0 ? lane - 1.05 : lane + 1.05, w0 = W(x0, z), w1 = W(x1, z); return route([[0, w0.x, w0.z, { yaw: WEST }], [END + 2, w1.x, w1.z, { yaw: WEST }]], { leg: leaders[i] }); });
const foot = await (async () => {                                                                                                    // eighteen masons walking behind (the CROWD kit: one template, surfaced as the clip 6 of episode 2 does)
  const tpl = await copy('qiMason0', () => E3.qiMason(6), 'mt'), cached = new Map();
  for (const o of Object.values(tpl.props ?? {})) if (o) o.visible = false;
  tpl.traverse(o => { if (!o.isMesh) return; const make = m => { if (!m?.isMeshStandardMaterial || m.transparent || m.alphaTest || m.emissiveMap) return m; if (!cached.has(m)) { const mat = m.clone(); mat.normalMap = mat.roughnessMap = mat.metalnessMap = null; mat.metalness = 0; mat.roughness = .82; cached.set(m, mat); } return cached.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material); });
  { const planes = []; tpl.traverse(o => { if (!o.isMesh || o.name || o.parent?.name === 'actingFace') return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (Math.abs(b.max.z - b.min.z) < 1e-4 && b.max.y - b.min.y > .5) planes.push(o); }); for (const o of planes.slice(1)) o.visible = false; }
  { let k = 0; tpl.traverse(o => { if (o.isMesh && o.parent?.name === 'actingFace' && o.name !== 'face:brow-1' && o.name !== 'face:brow1') { o.geometry = o.geometry.clone().translate(0, 0, ++k * .004); } }); }
  poseFigure(tpl, {});
  const { army, meshes } = createSurfacedArmy(scene, createModelArmy, { n: 24, figures: [() => tpl], weapon: null }); for (const m of meshes) m.frustumCulled = false;
  return { army, unit: makeUnit({ id: 'masons', side: 'ally', rows: 6, cols: 3, anchor: [0, 0], facing: [-1, 0], spacing: 1.25, rowGap: 1.7, jitter: .12, seed: 77 }) };
})();
const ROADP = Camera.pathOf([[OX + 75, OZ], [OX - 20, OZ]]);                                                                         // the road, from the far east to the west, in world coordinates
const sHeadAt = t => 75 - (xHead(t) + 21.0);                                                                                           // the crowd's head: 23.5 m behind the first beast
function convoyAt(t) {
  beasts.forEach((b, i) => { b.visible = true; b.pose(BEAST_RT[i].at(t)); }); leaders.forEach((f, i) => figAt(f, LEAD_RT[i], null, idle[f.name](t), t));
  foot.army.draw(Camera.marching(ROADP, foot.unit, sHeadAt(t), t, { y: 0, speed: 1.5, t0: 0 }).map(f => ({ ...f, y: gSm(f.x, f.z) })));
}

// ================================================================== bodies
const T_ALL = ['haldor', 'galen', 'elder', 'v0', 'v1', 'v2', 'v3', 'k0', 'k1'];
const VIS = { crane: T_ALL, off: T_ALL, meet: [...T_ALL, 'convoy'], convoy: [...T_ALL, 'bors', 'convoy'], elderA: T_ALL, chests: [...T_ALL, 'bors', 'convoy'], plots: [...T_ALL, 'bors'], elderB: [...T_ALL, 'bors'], lay: [...T_ALL, 'bors', 'beam'], heave: [...T_ALL, 'bors', 'beam'], under: [...T_ALL, 'bors', 'beam'], bors: [...T_ALL, 'bors', 'beam'], carry: [...T_ALL, 'bors', 'beam'] };
const byName = Object.fromEntries(cast.map(f => [f.name, f]));
function haldorAt(t) {
  const R_ = ridersOf.haldor; R_.horse.visible = true;
  if (t < R_.off) { const st = R_.path.at(t); R_.horse.pose(st); R_.mount.ride(st, { hands: 'reins', path: R_.path, extra: { ...A.addPose(idle.haldor(t), { lean: -.05 }) } }); return; }
  const q = t < R_.tLand ? R_.OFF(t) : null; if (q) { R_.horse.pose(R_.OFF.horse(R_.path.at(t), t)); const { x, z, yaw, y, phase, stride, run, back, ...rest } = q; act(haldor, { x, z, yaw, y: y ?? GYT, phase: phase ?? 0, stride: stride ?? 0, run, back }, t, rest); R_.OFF.finish(q); return; }
  R_.horse.pose(R_.path.at(t));
  const base = t < E.HEAVE0 - .4 ? idle.haldor(t) : poseHeave(haldor, E.HEAVE0 - .4, E.HEAVE1, t);
  figAt(haldor, routeH, Ph, base, t);
}
function galenAt(t) {
  const R_ = ridersOf.galen; R_.horse.visible = true;
  if (t < R_.off) { const st = R_.path.at(t); R_.horse.pose(st); R_.mount.ride(st, { hands: 'reins', path: R_.path, extra: { ...A.addPose(idle.galen(t), { lean: -.05 }) } }); return; }
  const q = t < R_.tLand ? R_.OFF(t) : null; if (q) { R_.horse.pose(R_.OFF.horse(R_.path.at(t), t)); const { x, z, yaw, y, phase, stride, run, back, ...rest } = q; act(galen, { x, z, yaw, y: y ?? GYT, phase: phase ?? 0, stride: stride ?? 0, run, back }, t, rest); R_.OFF.finish(q); return; }
  R_.horse.pose(R_.path.at(t));
  figAt(galen, routeG, null, idle.galen(t), t);
}
function borsAt(t) {
  const base = t < E.LIFT0 - .4 ? idle.bors(t) : poseHeave(bors, E.LIFT0 - .4, E.LIFT1, t);
  figAt(bors, routeB, Pb, base, t);
}
const ST_ELDER = still(elder, ELD.x, ELD.z, EAST), ST_FAM = Object.fromEntries(Object.entries(FAM).map(([n, [x, z]]) => [n, still(famFig[n], x, z, yawFam(n))]));
function bodiesAt(t) {
  tNow = t; const nm = shotAt(t).name, vis = new Set(VIS[nm] ?? []);
  for (const f of cast) f.visible = false; for (const b of beasts) b.visible = false; horseH.visible = horseG.visible = false; sets.beam.visible = false;
  sets.smokeAt(t);
  if (vis.has('beam')) placeBeam(t);                                                                  // (the beam first: the men's hands are solved onto it)
  haldorAt(t); galenAt(t);
  if (t >= S.convoy) horseH.visible = horseG.visible = false;                                          // (the horses are led off at the cut: nobody sees them go)
  figAt(elder, ST_ELDER, null, mixP(idle.elder(t), HUNCH, .6, elder), t);
  for (const n of Object.keys(FAM)) figAt(famFig[n], ST_FAM[n], null, mixP(idle[n](t), famBase[FAM[n][2]], .85, famFig[n]), t);
  if (vis.has('bors')) borsAt(t);
  if (vis.has('convoy')) convoyAt(t); else foot.army.draw([]);
  sets.beam.visible = vis.has('beam');
}

// ================================================================== faces (FACE S4: the elder grief to joy; each of the families its own; Haldor's pain on the groan)
const actors = { haldor, galen, bors, elder, v0: vill[0], v1: vill[1], v2: vill[2], v3: vill[3], k0: kids[0], k1: kids[1] };
const toE = () => headOf(elder), toG = () => headOf(galen), toRoad = () => P(40, GYT, 0);
const E_ = E.ELDER;
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'smile', galen: 'calm', bors: 'resolve', elder: 'grief', v0: 'grief', v1: 'pain', v2: 'fear', v3: 'doubt', k0: 'fear', k1: 'calm' },
  beats: [
    { who: 'elder', t: 0, emotion: 'grief', amount: .8, look: () => P(14, GYT + 1.5, 0), snap: true }, { who: 'v0', t: 0, emotion: 'grief', amount: .9, look: () => P(10, GYT + 1.5, 0), snap: true }, { who: 'v1', t: 0, emotion: 'pain', amount: .7, look: () => P(6, GYT, 0), snap: true },
    { who: 'v2', t: 0, emotion: 'fear', amount: .6, look: () => P(10, GYT + 1.5, 0), snap: true }, { who: 'v3', t: 0, emotion: 'doubt', amount: .8, look: () => P(12, GYT + 1.5, 0), snap: true }, { who: 'k0', t: 0, emotion: 'fear', amount: .8, look: toG, snap: true }, { who: 'k1', t: 0, emotion: 'calm', amount: .7, look: () => P(8, GYT + 1, 0), snap: true },
    { who: 'haldor', t: 0, emotion: 'calm', amount: 1, look: () => P(5, GYT + 1.6, -1), snap: true }, { who: 'galen', t: 0, emotion: 'calm', amount: 1, look: () => P(5, GYT + 1.6, -1), snap: true },
    { who: 'haldor', t: S.meet, emotion: 'smile', amount: .7, look: toE }, { who: 'galen', t: S.meet, emotion: 'resolve', amount: .6, look: toE }, { who: 'elder', t: S.meet + .4, emotion: 'alarm', amount: .6, look: toG },
    { who: 'galen', t: S.meet + 1.6, emotion: 'smile', amount: .5, look: toE }, { who: 'galen', t: S.meet + 2.4, emotion: 'resolve', amount: .7, look: toRoad },      // (B-16: the road is only looked down: eyes and head, no arm)
    { who: 'elder', t: S.meet + 2.5, emotion: 'surprise', amount: .8, look: toRoad }, { who: 'v0', t: S.meet + 2.8, emotion: 'notice', amount: .8, look: toRoad }, { who: 'v1', t: S.meet + 3.0, emotion: 'surprise', amount: .6, look: toRoad },
    { who: 'k0', t: S.convoy + 1.0, emotion: 'surprise', amount: .9, look: toRoad }, { who: 'k1', t: S.convoy + 1.4, emotion: 'smile', amount: .6, look: toRoad },
    { who: 'elder', t: E_, emotion: 'grief', amount: 1, look: toG, blink: false }, { who: 'elder', t: E_ + 4.9, emotion: 'surprise', amount: .6, look: toG }, { who: 'elder', t: E_ + 9.7, emotion: 'joy', amount: 1, look: toG, blink: false },
    { who: 'v0', t: E_ + 5.0, emotion: 'notice', amount: .8 }, { who: 'v0', t: E_ + 9.9, emotion: 'joy', amount: .8 }, { who: 'v1', t: E_ + 6.0, emotion: 'doubt', amount: .6 }, { who: 'v1', t: E_ + 10.2, emotion: 'smile', amount: .7 },
    { who: 'v2', t: E_ + 5.2, emotion: 'surprise', amount: .7 }, { who: 'v2', t: E_ + 10.0, emotion: 'joy', amount: .9 }, { who: 'v3', t: E_ + 6.2, emotion: 'notice', amount: .8 }, { who: 'v3', t: E_ + 10.4, emotion: 'resolve', amount: .8 },
    { who: 'k0', t: E_ + 5.5, emotion: 'smile', amount: .9 }, { who: 'k1', t: E_ + 9.5, emotion: 'joy', amount: 1 },
    { who: 'haldor', t: S.lay, emotion: 'resolve', amount: .8, look: () => P(HX - 1, GYT, ZT) }, { who: 'haldor', t: E.HEAVE0 + .3, emotion: 'resolve', amount: 1, blink: false }, { who: 'haldor', t: E.HEAVE1 - .15, emotion: 'pain', amount: 1, blink: false, look: AHEAD },
    { who: 'haldor', t: E.BEAM + 3.0, emotion: 'pain', amount: .8, look: AHEAD }, { who: 'haldor', t: E.LIFT1, emotion: 'smile', amount: 1 },
    { who: 'bors', t: S.lay, emotion: 'resolve', amount: .6, look: () => headOf(haldor) }, { who: 'bors', t: E.BEAM + 3.9, emotion: 'smile', amount: .8, look: () => headOf(haldor) }, { who: 'bors', t: E.LIFT0, emotion: 'resolve', amount: 1 }, { who: 'bors', t: E.LIFT1, emotion: 'smile', amount: .9 },
  ],
  lines: LINES.map(l => ({ ...l, to: l.who === 'wmElder' ? 'galen' : AHEAD, emotion: l.who === 'wmElder' ? 'grief' : 'pain', amount: l.who === 'wmElder' ? .9 : .7, after: l.who === 'wmElder' ? 'joy' : 'smile' })) });
const FACES = { crane: [], off: [], meet: ['elder', 'galen', 'haldor', 'v0', 'v1', 'k0'], convoy: [], elderA: ['elder'], chests: [], plots: ['v0', 'k0'], elderB: ['elder'], lay: ['haldor', 'bors'], heave: ['haldor'], under: ['haldor'], bors: ['haldor', 'bors'], carry: ['haldor', 'bors'] };
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); }
const directors = { stonehill: t => { bodiesAt(t); applyFaces(t, FACES[shotAt(t).name] ?? []); sets.light(); } };

// ================================================================== the lenses
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const fl = keys => Camera.flight(keys.map(k => ({ t: k[0], pos: P(...k[1]).toArray(), look: P(...k[2]).toArray(), fov: k[3], roll: 0 })));
const craneF = fl([[0, [31, G_ + 15, -12], [2, G_ + 1, -1], 42], [2.3, [26, G_ + 11.5, -9], [3, G_ + 1.2, -1], 40], [4.6, [21, G_ + 8.5, -7], [3.5, G_ + 1.2, -1], 38]]);
const convHigh = fl([[S.convoy, [-6, G_ + 17, 6], [27, G_ + 2, 0], 36], [S.convoy + 2.9, [-2, G_ + 14, 5], [26, G_ + 2, 0], 36], [S.convoy + 5.8, [2, G_ + 11, 5], [24, G_ + 2, 0], 36]]);
const convClose = t => { const xh = xHead(t), a = at(xh - 5.6, 0, 3.4), b = at(xh + 2.0, 0, 0); return { pos: V(a[0], gY(a[0], a[2]) + 1.6, a[2]), look: V(b[0], gY(b[0], b[2]) + 1.3, b[2]), fov: 40, roll: 0 }; };
const crane2 = Camera.craneInto(convHigh, convClose, { from: S.convoy + 1.0, to: S.convoy + 4.8 });
const CAMS = {
  crane: t => craneF(t),
  off: fixed(P(16.6, G_ + 1.3, 6.8), P(11.4, G_ + 1.3, .4), 42, .008, S.off),
  meet: fl([[S.meet, [2.2, G_ + 1.5, -4.0], [7.0, G_ + 1.25, -.5], 40], [S.meet + 3.4, [2.2, G_ + 1.5, 5.0], [7.0, G_ + 1.25, 3.5], 40]]),      // CAMERA S2 `line`: a low dolly along the line of families
  convoy: t => crane2(t),
  elderA: fixed(P(6.4, G_ + 1.65, -3.8), P(4.8, G_ + 1.65, -2.0), 28, .008, S.elderA),
  chests: Camera.craneInto(fixed(P(15.0, G_ + 3.4, 6.6), P(8.5, G_ + 1.2, 1.5), 44, 0, S.chests), fixed(P(12.0, G_ + 1.0, 4.4), P(9.0, G_ + 1.1, .2), 44, 0, S.chests), { from: S.chests + .3, to: S.chests + 4.4 }),      // CROWD marchCrane's crane down into a few
  plots: (() => { const c = truck(fixed(P(6.0, G_ + 2.7, .8), P(-2, G_ + 2.0, -70), 52, 0, S.plots), { from: S.plots, across: .65 }); return (t, k) => ({ ...c(t, k), lens: { fstop: 9, focus: 5.5 } }); })(),      // (focused on the villagers and stopped down: on the far plots, everyone near the lens was a blur)
          // CAM S2 `line`: a dolly of .65 m/s along the line of plots
  elderB: fixed(P(6.2, G_ + 1.65, -3.2), P(4.8, G_ + 1.65, -2.0), 26, .006, S.elderB),
  lay: truck(fixed(P(4.6, G_ + 1.5, 1.2), P(8.4, G_ + .9, 4.9), 42, 0, S.lay), { from: S.lay, across: .65 }),      // CAM S2 `line`: a dolly of .65 m/s along the line (Haldor and the beam lying in the grass)
  heave: fixed(P(5.2, G_ + 1.3, 1.4), P(6.9, G_ + 1.4, 4.8), 42, .008, S.heave),
  under: fixed(P(4.4, G_ + 1.75, 2.0), P(7.4, G_ + 1.75, 4.6), 32, .008, S.under),
  bors: fixed(P(9.6, G_ + 1.5, 1.0), P(9.2, G_ + 1.6, 4.8), 44, .004, S.bors),
  carry: (tc => t => tc(Math.min(t, S.carry + 3.0)))(travelCam(t => routeH(t), { side: 1, dist: 4.4, height: 1.4, ground: G_, lookUp: 1.4, ahead: -.8, gain: .25, aim: 0, lookAhead: 1.2, fov: 44, from: S.carry })),      // CAM S7 `travel`: beside the two who carry, level, the beam going by
};
const NEAR = { elderA: .3, elderB: .3, under: .3, off: .3, meet: .3 };
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const nn = NEAR[shot.name] ?? .3; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));
const SUBJ = { crane: [haldor, galen], off: [haldor, galen], meet: [galen, elder], convoy: [leaders[0], leaders[1]], elderA: [elder], chests: [leaders[0]], plots: [], elderB: [elder], lay: [haldor, bors], heave: [haldor], under: [haldor], bors: [haldor, bors], carry: [haldor, bors] };
const CLOSE = ['off', 'meet', 'elderA', 'elderB', 'under', 'heave', 'lay'];
const SUN_AM = { dir: [.62, .5, .32], color: '#ffe6c0', intensity: 2.1, shadow: .9, soft: .05 };                       // LOOK N1: a soft, warm morning
const EXPO = { crane: 1.1, convoy: 1.1, plots: 1.0, elderA: 1.15, elderB: 1.15 };
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: SUN_AM, subject: SUBJ[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: EXPO[sh.name] ?? 1.2 } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 1111, ...MIX, ...opts });
console.log('clip11', JSON.stringify({ GYT, SHY: +SHY.toFixed(2), halLand: hLand, galLand: rLand, tLand: [+ridersOf.haldor.tLand.toFixed(2), +ridersOf.galen.tLand.toFixed(2)] }));
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t), directors, soundtrack, wavBase64, reset() { horseH.visible = horseG.visible = true; } });
Object.assign(window.pilot, { solidsAllow: [{ a: 'hhaldor', b: 'haldor', from: E.OFF_H, to: E.OFF_H + 5.4, why: 'getOff’s own end pose: the reins in his near hand at the withers, then he steps out' }, { a: 'hgalen', b: 'galen', from: E.OFF_G, to: E.OFF_G + 5.4, why: 'getOff’s own end pose' }], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, haldor, galen, bors, elder, vill, kids, leaders, beasts, horses: [horseH, horseG], bodiesAt, ridersOf, BS: () => BS, beamNow, GYT, SHY, routeH, routeG, routeB, headOf } });
