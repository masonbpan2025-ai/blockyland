import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import { pushIn, truck, framedShot } from '../../../cineShots.js';
import { faceScript, eyePoint } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import * as SW from '../../../cineSwordFight.js';
import * as DR from '../../../cineDrum.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { wristFists } from '../../../ironFigure.js';
import * as EC from '../../episode-2/cast.js';
import * as K from './common.js';
import { createSuncrownHost } from './suncrownHost.js';
import { makeBowKit, HOLD } from './bowKit.js';
import { mixClip } from './sound.js';
import { makeSets } from './clip22/sets.js';
import { flashPockets, raiseReedford } from '../pockets.js';
import { createHeronBoats, WATER as HWATER } from './heronBoats.js';
import * as E3 from '../cast.js';
import { CAST, buildEntry } from '../castIndex.js';
import { placeAt3 } from '../sets.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip24/timeline.js';
import { SEATS as SEATS20 } from './clip20/rout.js';
import { MIX, makeSound } from './clip24/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 24 (row 20 of PLAN.md, IV.1c: the Covenant), builder A, 2026-12-17, the speed process, at Suncrown Bluff (clip22/sets.js, imported unchanged; the plan is in clip24/timeline.js and ANNOTATED_STORY.md). Galen walks to the great drum, takes up the mallet
// (DRUM S13: DR.drummer, pickUp) and strikes it once for each command of `ga-five` (DRUM S14's commander's strokes, a great drum's mallet, lift 1.5); the lords pray and bow at the first stroke (ARM G20: G.pray, no two together);
// the commands cut to the Heron (OPEN: the river of Suncrown stands in), the grain in the llamas' chests (Stonehill's road, the pocket kit), Sorin, Galen (FACE S5); the six realms swear and the lords and the ring
// lift their swords to the sky (BODY S7's salute: the arm and the blade one line, ARM G21 and CROWD S3 `standThree`). No arm moves but the ones the story names. This is a draft: the lenses and the timings are the first.
const sets = await makeSets({ also: raiseReedford, places: ['reedford'] });      // (clip 22's opt-in `also`: Reedford's own land for the Heron flash)
const { stage, scene, ST, OXs, OZs } = sets;
const { PI, sin, cos, min, max, atan2 } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...ST(x, y, z));
const W = (x, z) => ({ x: x + OXs, z: z + OZs });
const NORTH = 0, SOUTH = PI, WEST = PI / 2;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const PY = sets.PLAZA_Y, ALT = PY + 2, LINE_Z = 8.6;
const gA = (wx, wz) => { const g = stage.groundAt?.(wx, wz); return typeof g === 'number' && isFinite(g) ? g : 4; };
const hash = (i, k) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

// ================================================================== the cast
const mk = (id, name) => K.makeFigure(id, { name });
const all = ps => Promise.all(ps);
const [haldor, galen, bors, lucian, corin, aaron, duke, sorin, george, tusker] = await all([['haldor', 'haldor'], ['galen', 'galen'], ['bors', 'bors'], ['lucian', 'lucian'], ['corin', 'corin'], ['aaron', 'aaron'], ['westmarchDuke', 'duke'], ['sorin', 'sorin'], ['george', 'george'], ['tusker', 'tusker']].map(([id, n]) => mk(id, n)));
const GUARD_IDS = ['qiSwordsman0', 'luShield0', 'yanScout1', 'westmarchGuard0', 'sorrelSoldier0', 'piglinBrute0'];
const guards = await all(Array.from({ length: 12 }, (_, i) => mk(GUARD_IDS[i % 6], 'g' + i)));
const hide = (f, ks) => { for (const k of ks) if (f.props?.[k]) f.props[k].visible = false; };
const LORDS_ALL = [lucian, corin, aaron, duke, sorin, george, tusker], SWORD_LORDS = [lucian, corin, aaron, duke, sorin];
// (round 5, 2026-12-24: the Heron flash's boats are manned, as clip 22's flashC: a rower at the oars of each boat the lens sees and one or two Chu men seated; 6 rowers and 8 seated, set on the boats the lens's cone holds)
const ROWH = await all(Array.from({ length: 6 }, (_, k) => mk('chuSwordsman0', 'rowH' + k))), RIDH = await all(Array.from({ length: 8 }, (_, k) => mk('chuSwordsman0', 'rideH' + k)));
for (const f of [...ROWH, ...RIDH]) for (const key of Object.keys(f.props ?? {})) if (f.props[key]) f.props[key].visible = false;
const cast = [haldor, galen, bors, ...LORDS_ALL, ...guards, ...ROWH, ...RIDH];
const byName = Object.fromEntries(cast.map(f => [f.name, f]));
for (const f of guards) hide(f, ['spear', 'bow', 'axe', 'arrow', 'quiver']);
for (const f of [haldor, galen, bors]) hide(f, ['sword', 'weapon', 'spear', 'shield', 'bow', 'crop', 'arrow', 'quiver', 'axe']);
for (const f of [...SWORD_LORDS, george]) hide(f, ['spear', 'shield', 'bow', 'crop', 'arrow', 'quiver']);
hide(tusker, ['sword', 'spear', 'shield', 'bow', 'crop', 'arrow', 'quiver']);
for (const f of SWORD_LORDS) hide(f, ['axe']);
hide(george, ['sword', 'weapon']);
{ const ax = tusker.props?.axe ?? tusker.props?.weapon; if (ax) { ax.userData.hold = 'upright'; ax.visible = true; } }
{ const st = george.props?.staff; if (st) { st.userData.hold = 'upright'; st.visible = true; } }
const swordOf = f => f.props?.sword ?? f.props?.weapon;
await all(SWORD_LORDS.map(async f => { const w = await createMinecraftSword(f.handR, 'iron_sword', { length: 1.0, depth: .06, hand: 'R', metalness: .28, roughness: .6 }); f.props.weapon = f.props.sword = w; { const o = new T.Object3D(); o.position.y = 1.0; w.add(o); f.props.tip = o; } A.gripAtGuard?.(w); wristFists?.(f); w.visible = false; }));      // (the lords carry no sword of their own: each draws one for the oath, as the crowd test arms its figures)
const story = { id: 'broken-blocks-3-clip24', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Covenant of Suncrown Bluff', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.oathB + 1.5, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const lvl = p => ({ ...p, headRoll: 0, tilt: 0, headYaw: 0 });
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base: lvl(base), energy, kinds: ['adjust', 'glance'] }); return t => i(t); };
const idle = Object.fromEntries(cast.map((f, i) => [f.name, live(220 + i, REST, f.name === 'tusker' ? .015 : .03)]));
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
function figAt(fig, mark, Pf, base, t) { const y = mark.y ?? gA(mark.x, mark.z), r = A.resolve(fig, { x: mark.x, z: mark.z, yaw: mark.yaw, y }, base), q = Pf ? Pf.pose(t, r, r.q) : r.q; fig.visible = true; act(fig, { x: r.x, z: r.z, yaw: r.yaw, y }, t, { ...q, y }); return { r, q, y }; }
const stand = (fig, mark, base, t) => figAt(fig, mark, null, base, t);
const PF = Object.fromEntries(cast.map(f => [f.name, G.perform(f)]));
const armKeys = (q, ks) => Object.fromEntries(ks.filter(k => q[k] !== undefined).map(k => [k, q[k]]));
const UPR = h => ({ ['arm' + h]: [.42, .1, 0], ['elbow' + h]: 1.25 });                       // an axe or a staff upright at the hip, the forearm up (the cast page's hold)

// ================================================================== the altar, the line of lords, the ring
const LINE_X = { corin: -6.0, lucian: -4.2, aaron: -2.4, duke: 2.4, sorin: 4.2, george: 6.0, tusker: 8.3 };
const ALTAR = { haldor: [.5, .3], bors: [2.0, .3] };
const altarMark = n => { const w = W(...ALTAR[n]); return { x: w.x, z: w.z, yaw: SOUTH, y: ALT }; };
const RING_R = 12.4, RING_A = Array.from({ length: 12 }, (_, i) => ([-135, -90, -45, 0][Math.floor(i / 3)] + [-9, 0, 9][i % 3]) * PI / 180);
const headingOf = (dx, dz) => atan2(-dx, -dz);
const ringMark = i => { const a = RING_A[i], x = cos(a) * RING_R, z = sin(a) * RING_R, w = W(x, z); return { x: w.x, z: w.z, yaw: headingOf(-x, -z) }; };

// ---- the swords to the sky (BODY S7: the arm straight up, arm and blade one line; ARM G21: each on his own delay)
const upOf = (f, i, stance = A.POSES.restStand) => { const s = SW.armed(f, stance, { toward: [.08 + .02 * (i % 3), 1, .12], extend: .98, blade: [0, 1, 0], side: 'R' }); return armKeys(s, ['armR', 'elbowR', 'wristR']); };
const hipOf = f => armKeys(A.carryArm(f, A.posesFor(f).restStand ?? A.POSES.restStand, 'hip'), ['armR', 'elbowR', 'wristR']);
const kitOf = {};
for (const g of guards) { kitOf[g.name] = SW.swordKit(g, { hand: 'R', shield: true }); if (g.props?.shield) g.props.shield.visible = true; const sw = swordOf(g); if (sw) sw.visible = true; }
const UPK = Object.fromEntries([...LORDS_ALL, ...guards].map((f, i) => [f.name, upOf(f, i)]));
const HIPK = Object.fromEntries([...SWORD_LORDS, ...guards].map(f => [f.name, hipOf(f)]));
const DELAY = {}; LORDS_ALL.forEach((f, i) => { DELAY[f.name] = [0, .22, .1, .38, .5, .3, .6][i]; }); guards.forEach((g, i) => { DELAY[g.name] = .7 + [7, 11, 16, 22][i % 4] / FPS + .1 * hash(i, 3); });
const mixK = (a, b, k) => (Array.isArray(b) ? b.map((v, i) => lerp(Array.isArray(a) ? a[i] ?? 0 : 0, v, k)) : lerp(typeof a === 'number' ? a : 0, b, k));
const lift = (f, base, t) => { const k = sm(E.SWORDS + DELAY[f.name], E.SWORDS + DELAY[f.name] + .28, t); if (k < .01) return base; const u = UPK[f.name]; return { ...base, armR: mixK(base.armR, u.armR, k), elbowR: mixK(base.elbowR, u.elbowR, k), ...(u.wristR ? { wristR: mixK(base.wristR, u.wristR, k) } : {}) }; };

// ---- the lords' bow (ARM G20: hands together, the head bows; three bow, no two together: here seven, each on his own beat after the first stroke)
const PARTED = 28.4, BOWAT = { lucian: 0, corin: .2, aaron: .38, duke: .6, sorin: .82, george: .28, tusker: .5 };
const holdOf = t0 => Math.round((PARTED - t0) * FPS - 28);
for (const f of SWORD_LORDS) PF[f.name].add(E.BOW + BOWAT[f.name], G.pray(f, { hold: holdOf(E.BOW + BOWAT[f.name]), bow: .34 }));
for (const f of [george, tusker]) { const t0 = E.BOW + BOWAT[f.name], N = Math.round((PARTED - t0) * FPS), down = { headPitch: -.34, spine: .08, lean: .03 };      // (a staff and an axe in the fists: the head bows, the hands keep them)
  PF[f.name].add(t0, { R: [{ f: 0, rest: true }, { f: N + 12, rest: true }], body: [{ f: 0, v: {} }, { f: 12, v: down, ease: 'inout' }, { f: N, v: down }, { f: N + 12, v: {}, ease: 'inout' }], marks: { end: N + 12 }, frames: N + 12 }); }
const tuskerHold = UPR(tusker.props?.axe?.parent === tusker.handL ? 'L' : 'R'), georgeHold = UPR(george.props?.staff?.parent === george.handL ? 'L' : 'R');
const POSE = {};
for (const f of LORDS_ALL) POSE[f.name] = (g, t) => {
  const w = W(LINE_X[f.name], LINE_Z), b0 = idle[f.name](t), base = f === tusker ? A.addPose(b0, tuskerHold) : f === george ? A.addPose(b0, georgeHold) : A.addPose(b0, HIPK[f.name]);
  const sw = swordOf(f); if (SWORD_LORDS.includes(f) && sw) sw.visible = t >= S.oathA - .05;
  figAt(g, { x: w.x, z: w.z, yaw: NORTH, y: PY }, PF[f.name], lift(f, base, t), t); };
POSE.bors = (g, t) => stand(g, altarMark('bors'), idle.bors(t), t);
// (2026-12-22: where the red bow went between clips 23 and 25: it stays in Haldor's right fist, the arm hanging, the bow held at his side with its dragon heads up and out, glowing; no arm move the story does not name)
POSE.haldor = (g, t) => stand(g, altarMark('haldor'), idle.haldor(t), t);
const kit = makeBowKit({ scene });
guards.forEach((g, i) => { POSE[g.name] = (f, t) => { const k = sm(E.SWORDS + DELAY[f.name] - .1, E.SWORDS + DELAY[f.name] + .4, t), b = A.addPose(A.addPose(idle[f.name](t), kitOf[f.name].takes.braced), HIPK[f.name]);
    const base = k < .01 ? b : A.blendPose(b, A.addPose(idle[f.name](t), HIPK[f.name]), k, f);      // (the ring stands straight up to the salute: the blade is one line with the arm only on an upright body)
    stand(f, ringMark(i), lift(f, base, t), t); };
});

// ================================================================== the great drum (DRUM S13: the warden's drum; S14: the commander's strokes) on the altar
const DRUM = W(-1.6, 1.4);
const great = DR.makeDrum({ name: 'great drum', radius: .8, height: .74, head: 1.02, sides: 16, shell: '#6e2018', stud: '#d8b048', seed: 9 });
great.position.set(DRUM.x, ALT, DRUM.z); great.rotation.y = PI; scene.add(great); great.updateMatrixWorld(true);      // (turned round: Galen stands on its north side, the lords south of it)
const mallet = DR.makeMallet(null); mallet.rotation.set(0, 0, 0); scene.add(mallet);
const head = DR.drumHead(great), CARRY = [.04, -.42, .46];
const AT_DRUM = { ...DR.DRUM_STANCE, footL: [-.14, .06, 0], footR: [.15, -.06, 0], hips: [0, .015, .04], lean: .07, armL: [.12, -.1], elbowL: .35, armR: [.2, .1], elbowR: .4 };
const GM = DR.standAt(galen, great, { reach: .8, stance: AT_DRUM, stickReach: mallet.userData.tip.length(), hands: 'R' });
const malletRest = { p: head.C.clone().addScaledVector(head.x, .16).addScaledVector(head.u, -.34).addScaledVector(head.n, .04), q: new T.Quaternion().setFromUnitVectors(V(0, 1, 0), head.x.clone().negate().addScaledVector(head.u, .3).normalize()) };
const take = PF.galen.add(E.TAKE, G.pickUp(galen, { side: 'R', at: malletRest.p, carry: CARRY, reach: 12, wait: 4, lean: .12, from: { arm: [.6, .48, .2] } }));
const STROKES = E.STROKES.map((t, i) => ({ t, hand: 'R', power: 1.35 + .03 * i }));
STROKES[STROKES.length - 1].power = 1.45;
const warden = DR.drummer(galen, { drum: great, strikes: STROKES, hands: 'R', sticks: { R: mallet }, perf: PF.galen, start: { R: { arm: CARRY } }, lift: 1.5, stance: () => AT_DRUM, mark: GM, keep: true, seed: 7 });
const _p = V(0, 0, 0), _q = new T.Quaternion(), _s = V(1, 1, 1);
function malletAt(t) {
  if (t < take.grab) { mallet.matrixAutoUpdate = false; mallet.matrix.compose(malletRest.p, malletRest.q, _s); mallet.matrix.decompose(mallet.position, mallet.quaternion, mallet.scale); mallet.updateMatrixWorld(true); return; }
  DR.carry(mallet, galen.handR);
  const k = sm(take.grab, take.grab + 4 / FPS, t);
  if (k < 1) { _p.copy(malletRest.p).lerp(mallet.position, k); _q.copy(malletRest.q).slerp(mallet.quaternion, k); mallet.matrix.compose(_p, _q, _s); mallet.matrix.decompose(mallet.position, mallet.quaternion, mallet.scale); mallet.updateMatrixWorld(true); }
}
const G0W = W(-.4, -1.4), WALK_END = E.WALK + 1.9;
const GROUTE = route([[0, G0W.x, G0W.z, { yaw: SOUTH }], [E.WALK, G0W.x, G0W.z, { yaw: SOUTH }], [WALK_END, GM.x, GM.z, { yaw: SOUTH }], [END + 30, GM.x, GM.z, { yaw: SOUTH }]], { leg: galen, turnTime: .5 });
POSE.galen = (f, t) => {
  if (t < WALK_END) { const g = GROUTE(t), moving = (g.stride ?? 0) > .01, base = idle.galen(t);
    act(f, { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase ?? 0, stride: g.stride ?? 0, y: ALT }, t, moving ? { ...base, ...A.runStyle(g, {}), y: ALT } : { ...base, y: ALT }); }
  else warden.play(t, (fig, r, tt, q) => { fig.visible = true; act(fig, { ...r, y: ALT }, tt, { ...q, y: ALT }); });
  f.visible = true; f.updateMatrixWorld(true); malletAt(t); mallet.visible = true; mallet.updateMatrixWorld(true);
};

// ================================================================== the two flashes at the commands (the pocket kit): the Heron (OPEN: Suncrown's own river), the grain in the llamas' chests (Stonehill's road)
EC.addLlama();
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const BEAST_SPEC = [['donkey', 0, -.85], ['llama', 4.8, .95], ['donkey', 9.6, -.85], ['llama', 14.4, .95]];      // (clip 11's convoy: donkeys and llamas led, walking west at 1.5 m/s)
const beasts = BEAST_SPEC.map(([kind], i) => { const b = kind === 'donkey' ? EC.donkey({ name: 'donkey' + i }) : R.createRideBeast({ kind: 'llama', name: 'llama' + i }); scene.add(b); b.visible = false; return b; });
const leaders = await all([0, 1, 2, 3].map(i => copy('qiMason0', () => E3.qiMason(i), 'm' + i)));
for (const f of leaders) for (const k of ['sword', 'weapon', 'bow', 'shield', 'axe', 'spear', 'arrow', 'quiver', 'stick']) if (f.props?.[k]) f.props[k].visible = false;
const [OXh, , OZh] = placeAt3('stonehill', [0, 0, 0]), SHV = (x, y, z) => V(OXh + x, y, OZh + z);
const gSm9 = (x, z) => { let a = 0; for (const [dx, dz] of [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5], [3, 0], [-3, 0], [0, 3], [0, -3]]) a += gA(x + dx, z + dz); return a / 9; };
const GH = gA(OXh + 6.5, OZh - 6.5);      // (the hilltop's level, clip 11's G_)
const XH0 = 10.0;                          // the convoy's head at the flash (clip 11's `chests` shot, the end of its crane: the first donkey at x 10)
const beastRt = BEAST_SPEC.map(([, b, lane], i) => R.ridePath([[0, OXh + XH0 + b, OZh + lane], [60, OXh + XH0 + b - 90, OZh + lane]], { horse: beasts[i], groundAt: gSm9, yaw0: WEST, phase: .13 * i }));
const leadRt = BEAST_SPEC.map(([, b, lane], i) => route([[0, OXh + XH0 + b - 2.2, OZh + (lane > 0 ? lane - 1.05 : lane + 1.05), { yaw: WEST }], [60, OXh + XH0 + b - 2.2 - 90, OZh + (lane > 0 ? lane - 1.05 : lane + 1.05), { yaw: WEST }]], { leg: leaders[i] }));
function flashG(t) { const u = t - S.flashG; beasts.forEach((b, i) => { b.visible = true; b.pose(beastRt[i].at(u)); });
  leaders.forEach((f, i) => { const g = leadRt[i](u), y = gSm9(g.x, g.z); f.visible = true; act(f, { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase ?? 0, stride: g.stride ?? 0, y }, t, { ...idle.lucian(t), ...A.runStyle(g, {}), y }); }); }
// ---- the Heron (clip 13's Reedford: its land is built into this world by clip 22's `also`; the mist sheets are clip 13's)
const [OXr, , OZr] = placeAt3('reedford', [0, 0, 0]);
// (re-pointed 2026-12-20 to the new clip 13's `boats` shot: its long boats with soul lanterns closing in through the river mist, its lens over the water, its dawn sun and `HAZE_RIVER` mist as the look's haze, not mist sheets)
const HB = createHeronBoats(scene, [OXr, OZr]), D2Rh = Math.PI / 180, lerpH = (a, b, k) => a + (b - a) * k;
const heronS = t => -20.5 + .95 * (t - S.flashH);
const ROWSIT = A.addPose(REST, { hips: [0, -.03, .42], headPitch: .1 }), CROUCH = A.addPose(REST, { lean: .17, spine: .1, headPitch: .16, hips: [0, -.02, .46] });
let HSEL = null;      // the boats the flash's lens holds, nearest first: [{ b, near, rower, seated: [seat index] }]
function pickBoats() { const tm = S.flashH + .15, c = CAMS.flashH(tm); HB.closing(heronS(tm)); const ax = c.look.clone().sub(c.pos); ax.y = 0; ax.normalize();
  const all = [...HB.boats, ...HB.far.filter(b => b.bm)].map(b => { const d = b.g.position.clone().sub(c.pos); d.y = 0; const dist = d.length(); return { b, dist, ang: Math.acos(Math.min(1, Math.max(-1, d.normalize().dot(ax)))) }; });
  HSEL = all.filter(o => o.ang < .62 && o.dist < 75).sort((p, q) => p.dist - q.dist).slice(0, 6).map((o, k) => ({ b: o.b, rower: ROWH[k], seated: k < 2 ? [0, 2] : [1], rid: k < 2 ? [2 * k, 2 * k + 1] : [4 + (k - 2)] })); HB.hide(); }
function manH(t) { if (!HSEL) pickBoats(); HB.closing(heronS(t)); const s = heronS(t);
  HSEL.forEach(({ b, rower, seated, rid }, k) => { const main = HB.boats.indexOf(b), st = main >= 0 && s < -13 ? s * 2.2 + main : null, wv = st === null ? 0 : Math.sin(st), g = b.g;
    rower.visible = true; if (rower.parent !== g) g.add(rower);
    act(rower, { x: .52, z: 0, yaw: -PI / 2, y: .3 }, t, { ...A.addPose(ROWSIT, { lean: .07 + .1 * wv, spine: .03 * wv, headPitch: -.08 - .16 * wv }), armR: .95 - .3 * wv, armL: .95 - .3 * wv, elbowR: .45 + .4 * Math.max(0, wv), elbowL: .45 + .4 * Math.max(0, wv), y: .3 });
    seated.forEach((si, j) => { const f = RIDH[rid[j]], [x, z, yaw] = SEATS20[si]; f.visible = true; if (f.parent !== g) g.add(f); act(f, { x, z, yaw, y: .3 }, t, { ...CROUCH, headYaw: .35 * Math.sin(t * .5 + k * 2.1 + j), y: .3 }); }); }); }
const FP = flashPockets({ stage, shots: SHOTS, byShot: { flashH: 'heron', flashG: 'houses' } });
FP.hold('houses', ...beasts, ...leaders); FP.hold('heron', ...HB.boats.map(b => b.g), ...HB.far.map(b => b.g));

// ================================================================== which figures are in which shot
const RINGG = guards.map(g => g.name), LN = LORDS_ALL.map(f => f.name), TR = ['haldor', 'galen', 'bors'];
const BEHIND = ['g2', 'g3', 'g4', 'g5', 'g6', 'g7'];      // (the ring's north arc stands behind Galen, as the drumming test's host stands behind its commander)
const VIS = { open: [...TR, ...LN], drumA: [...TR, ...BEHIND], flashH: [], drumB: [...TR, ...BEHIND], lordsB: LN, flashG: [], lordsC: LN, drumC: [...TR, ...BEHIND], sorin: LN, drumD: [...TR, ...BEHIND], lordsD: LN, drumE: [...TR, ...BEHIND], galenF: TR, drumF: [...TR, ...BEHIND], galenS: [...TR, ...BEHIND], oathA: LN, oathB: RINGG, oathC: [...LN, ...TR, ...RINGG.filter(n => ['g0', 'g1', 'g4', 'g5', 'g8', 'g9', 'g10'].includes(n))], end: [...TR, ...LN, ...RINGG.filter(n => !['g1', 'g4', 'g7', 'g10'].includes(n))] };
function bodiesAt(t) {
  const nm = shotAt(t).name, vis = new Set(VIS[nm] ?? []);
  for (const f of cast) f.visible = false; for (const b of beasts) b.visible = false; for (const f of leaders) f.visible = false;
  sets.bannersAt(t);
  kit.hide();
  if (nm === 'flashG') { flashG(t); return; }
  HB.hide(); if (nm === 'flashH') { HB.closing(heronS(t)); manH(t); return; }
  for (const n of vis) { const f = byName[n]; if (f) POSE[n]?.(f, t); }
  if (vis.has('haldor')) { kit.hold(haldor, HOLD.carry); kit.bow.update(t); }
  if (!vis.has('galen')) { malletAt(t); mallet.visible = true; mallet.updateMatrixWorld(true); }
}

// ================================================================== the faces
const actors = { haldor, galen, bors, lucian, corin, aaron, duke, sorin, george, tusker };
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'resolve', galen: 'calm', bors: 'resolve', lucian: 'calm', corin: 'resolve', aaron: 'calm', duke: 'calm', sorin: 'calm', george: 'calm', tusker: 'contempt' },
  beats: [{ who: 'galen', t: S.drumB, emotion: 'resolve', amount: .8 }, { who: 'sorin', t: S.sorin, emotion: 'resolve', amount: 1 }, { who: 'duke', t: S.sorin + .5, emotion: 'notice', amount: .6 }, { who: 'galen', t: S.galenF, emotion: 'resolve', amount: 1 }, { who: 'galen', t: S.galenS, emotion: 'resolve', amount: .9 },
    ...LORDS_ALL.map((f, i) => ({ who: f.name, t: E.SWORDS + DELAY[f.name], emotion: 'joy', amount: .8 })), { who: 'haldor', t: S.oathC, emotion: 'joy', amount: .8 }, { who: 'bors', t: S.oathC + .3, emotion: 'joy', amount: .9 }],
  lines: LINES.filter(l => l.face).map(l => ({ ...l, to: 'sorin', emotion: 'resolve', amount: .9, after: 'calm' })) });
const FACES = { open: ['galen'], drumA: ['galen'], drumB: ['galen'], lordsB: LN, lordsC: LN, drumC: ['galen'], sorin: ['sorin', 'duke', 'george'], drumD: ['galen'], lordsD: LN, drumE: ['galen'], galenF: ['galen'], drumF: ['galen'], galenS: ['galen'], oathA: LN, oathB: [], oathC: [...LN, ...TR], end: [] };
function applyFaces(t, names) { const on = names.filter(n => actors[n]?.visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); }

// ================================================================== the lenses
const fixed = (pos, look, fov, rate = .012, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const D = { x: -1.6, z: 1.4 }, GMl = { x: GM.x - OXs, z: GM.z - OZs };      // (the drum and Galen in the bluff's own coordinates)
const lineCam = (from, len, xa, xb, y = 1.72, fov = 30) => t => { const k = sm(from, from + len, t), x = lerp(xa, xb, k); return { pos: P(x, PY + y, LINE_Z - 3.5), look: P(x, PY + y - .06, LINE_Z), fov, roll: 0 }; };      // (FACIAL S5 `lineCam`: 3.5 m off the line, chest height 1.72, fov 30, a dolly along it)
const lordsLow = (from, len, xa, xb, cut = null) => t => { const xo = tt => lerp(xa, xb, sm(from, from + len, tt));
  // (`cut` = [t, hold, to]: round 2026-12-22 (4): the sweep from the first group to the second crossed half a second of empty sky as "HAIL THE LEADER OF ALL LORDS!" began; now the lens holds on the first group's faces until the first word and CUTS to the second group as framed at `to`, then goes on slowly)
  let x = xo(t); if (cut) x = t < cut[0] ? Math.min(xo(t), xo(cut[1])) : xo(cut[2] + (t - cut[0]) * .5);
  const z = lerp(4.6, 6.9, sm(3.4, 1.6, Math.abs(x))); return { pos: P(x, PY + .7, z), look: P(x + .3, PY + 1.95, LINE_Z), fov: 52, roll: 0 }; };      // (2026-12-22: at 31.8-32.8 s the lens, level with the altar's stairs, went through their treads (x -1..1, z 3..6): it now steps round them, 0.9 m clear)
const threeCam = t => { const k = clamp((t - S.oathB) / 3.0), a = RING_A[4], gx = cos(a) * RING_R, gz = sin(a) * RING_R, tx = lerp(-.8, .8, k); return { pos: P(gx + tx, PY + .6, gz + 6.5), look: P(gx + tx * .4, PY + 1.8, gz), fov: 40 + 3 * k, roll: 0 }; };      // (CROWD S3 `standThree`: the three from the knee, the whole raised sword inside, a small move across them and in)
const GHEAD = (() => { bodiesAt(S.galenF + 1.2); galen.updateMatrixWorld(true); return eyePoint(galen, V(0, 0, 0)); })();      // (Galen's head as the drum's stance holds it: the face lenses aim at it; the test's own 2.0 m was above this Galen's face)
const faceLens = (dx, dz, from) => { const p = P(D.x + dx, 0, D.z + dz); p.y = GHEAD.y - .02; return pushIn(() => ({ pos: p, look: GHEAD, fov: 25, roll: 0 }), { from, rate: .05 }); };
const CAMS = {
  open: pushIn(() => ({ pos: P(D.x + 1.5, ALT + 1.5, D.z + 4.4), look: P(D.x - .15, ALT + 1.3, D.z - .5), fov: 36, roll: 0 }), { from: S.open, rate: .03, arc: 2 }),      // (DRUM S13 `rip`: the cloth and the mallet taken up: the lens 4.4 m in front of the drum, from its left, fov 36, a push of 3% and an arc of 2 degrees a second; the test's numbers turned half round, as Galen stands north of his drum)
  drumA: fixed(P(D.x - .95, ALT + .95, D.z + 2.7), P(GMl.x, ALT + 1.8, GMl.z), 36, .045, S.drumA),                  // (DRUM S13: the warden from low, a push in)
  flashH: t => { const k = Math.min(1, Math.max(0, (t - S.flashH) / 3.4)), s = heronS(t), p0 = HB.mark(HB.boats[0]), p1 = HB.mark(HB.boats[1]), kk = Math.max(0, -13 - s), x0 = p0.x + 1.7 * kk, x1 = p1.x + 1.7 * kk;      // (clip 13's `boats` lens: from over the water, square on, the two lead boats crossing the frame, no bank in the picture)
    return { pos: HB.RG(lerpH(85, 88, k), HWATER + 1.7, lerpH(19, 14, k)), look: HB.RG((x0 + x1) / 2 + 1.5, HWATER + 1.3, (p0.z + p1.z) / 2), fov: lerpH(46, 40, k), roll: lerpH(2, -1, k) * D2Rh }; },
  drumB: fixed(P(D.x - 1.25, ALT + 1.78, D.z + 3.1), P(D.x, ALT + 1.5, D.z - .7), 40, .03, S.drumB),               // (DRUM S14: from above the skin, under his eyes)
  lordsB: lineCam(S.lordsB, 1.2, -4.4, -2.0), flashG: () => ({ pos: SHV(12.0, GH + 1.0, 4.4), look: SHV(9.0, GH + 1.1, .2), fov: 44, roll: 0 }),      // (clip 11's `chests` crane, its last key)
  lordsC: lineCam(S.lordsC, 1.6, 2.0, 5.6),
  drumC: fixed(P(D.x + .8, ALT + 1.6, D.z + 2.9), P(D.x, ALT + 1.5, D.z - .7), 38, .03, S.drumC),
  sorin: lineCam(S.sorin, 1.65, LINE_X.sorin - .7, LINE_X.sorin + .5),      // (FACIAL S5: the dolly's face of the court, in place)
  drumD: fixed(P(D.x - 1.5, ALT + 1.3, D.z + 2.3), P(D.x, ALT + 1.4, D.z - .6), 40, .03, S.drumD),
  lordsD: lineCam(S.lordsD, 2.1, -6.0, -1.0),
  drumE: fixed(P(D.x + 1.3, ALT + 1.9, D.z + 3.0), P(D.x, ALT + 1.5, D.z - .7), 40, .03, S.drumE),
  galenF: faceLens(1.2, 1.0, S.galenF),               // (DRUM S13's warden's face, from the side he looks to)
  drumF: fixed(P(D.x - .6, ALT + 1.2, D.z + 2.4), P(D.x, ALT + 1.45, D.z - .6), 38, .03, S.drumF),
  galenS: faceLens(1.2, 1.0, S.galenS),      // (DRUM S13's face lens again, from the other side)
  oathA: lordsLow(S.oathA, 6.0, -5.2, 7.4, [E.VOICE_S + 2.36, S.oathA + 1.9, 33.0]), oathB: threeCam,
  oathC: truck(framedShot({ pose: bodiesAt, subject: [lucian, corin, aaron], keys: [{ t: S.oathC + 1.5, size: .95, height: 'shin', side: 'back', tilt: 7, fov: 40, weapon: 1 }] }), { from: S.oathC + .4, across: .9 }),      // (CAM S5 `answer`: the men from the shin, from behind, tilted 7 degrees, a dolly across them: the altar beyond)
  end: truck(fixed(P(0, PY + 6.8, 26), P(0, PY + .9, 1.5), 46, 0, S.end), { from: S.end, up: .45, along: .2, pan: 0 }),      // (CAM S3 `crowd`: from above the heads, a crane that keeps looking at the same place)
};
const NEAR = {};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const nn = NEAR[shot.name] ?? .3; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));
const SUBJ = { open: [galen], drumA: [galen], flashH: [], drumB: [galen], lordsB: [lucian, aaron], flashG: [], lordsC: [duke, sorin], drumC: [galen], sorin: [sorin], drumD: [galen], lordsD: [lucian, sorin], drumE: [galen], galenF: [galen], drumF: [galen], galenS: [galen], oathA: [lucian, aaron], oathB: [guards[3], guards[4], guards[5]], oathC: [], end: [] };
const CLOSE = ['drumA', 'drumB', 'lordsB', 'lordsC', 'drumC', 'sorin', 'drumD', 'lordsD', 'drumE', 'galenF', 'drumF', 'galenS', 'oathA'];
const SUN_GOLD = { dir: [-.5, .36, .6], color: '#ffc884', intensity: 1.9, shadow: .9, soft: .05 };
const EXPO = { open: 1.1, oathB: 1.15, end: 1.1 };
const NOVEIL = new Set(['oathA', 'oathB']), VEIL = { air: { strength: 0 }, bloom: { strength: .1, radius: .5, threshold: 1.35 } };      // (round 5, 2026-12-24: the sun's veil over the oath shots (bloom and the lit air toward the key) washed out the lord at the right edge: lowered for those two shots only)
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: sh.name === 'flashH' || sh.name === 'flashG' ? { ...FP.look(sh.name), ...(sh.name === 'flashH' ? { time: 'dusk', haze: { color: '#d2ddd8', from: 3, reach: 34 }, air: { strength: .32 } } : {}), subject: SUBJ[sh.name], close: false } : { name: 'natural', time: 'day', sun: SUN_GOLD, subject: SUBJ[sh.name], ...(NOVEIL.has(sh.name) ? VEIL : {}), sources: sets.lightSources, close: CLOSE.includes(sh.name), exposure: EXPO[sh.name] ?? 1.2 } })));
console.log('clip24 windows', JSON.stringify(FP.windowCheck([...SHOTS.map(x => x.at), SHOTS.end])));
// the six realms' hosts round the bluff (B-32, 2026-12-21: suncrownHost.js, one module for clips 1 and 22-25: the same army stands there all day)
const host = await createSuncrownHost({ stage, scene, sets, makeFigure: mk });
const directors = { suncrown: t => { FP.sync(t); bodiesAt(t); applyFaces(t, FACES[shotAt(t).name] ?? []); if (!FP.pk.pocketAt(t)) sets.light(); host.at(t, { raise: E.SWORDS + .15, pump: [[E.VOICE_S + 3.4, END + 5]] }); } };

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 2400, ...MIX, ...opts });
await director.mount({ shots: litShots, light: FP.light((site, t) => sets.light(site, t), sets.forgetLight), directors, soundtrack, wavBase64, reset() { for (const b of beasts) b.visible = false; } });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { UPK, HIPK, DELAY, lift, stage, sets, galen, haldor, bors, lucian, guards, great, mallet, warden, take, bodiesAt, GM, beasts } });
