import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { createBake } from '../../../cineBake.js';
import { createLookRig } from '../../../cineLook.js';
import { faceScript } from '../../../cineFaceAct.js';
import { route } from '../../../cineGait.js';
import { travelCam } from '../../../cineShots.js';
import * as A from '../../../cineActing.js';
import * as R from '../../../cineRide.js';
import * as CS from '../../../cineCrowdShots.js';
import * as EC from '../../episode-2/cast.js';
import { groundY as testGround } from '../../../skillTests/allianceRushPlan.js';
import * as K from './common.js';
import { keepFaceSteps } from './faceSteps.js';
import { mixClip } from './sound.js';
import { makeVariant as MKV } from './variants.js';
import { createAllyWorld } from './reedBattle/allyWorld.js';
import { makeField, LIGHT_MORNING } from './reedBattle/field.js';
import { dressHaldor, dressBors } from './reedBattle/kit.js';
import { REED_HAZE, REED_HAZE_HIGH } from './reedBattle/haze.js';
import * as Kit from './westmarchBattle/kit.js';
import { CUT, E, END, FPS, FRAMES, LINES, S, S_FIGHT } from './clip19/timeline.js';
import { makeShy } from './clip19/shy.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { MIX, makeSound } from './clip19/sound.js';
// (the crowd's fear as clip 18 draws it, clip18.js: the brows' inner ends high, eyes wide, the mouth open; set before the armies are made)
Object.assign(EXPRESSIONS.dread, { browTilt: -1.9, browY: -2.2, eyeOpen: 1.35, mouthOpen: 1.0, round: .15, teeth: 1, smile: -.85 });
export { END, E, FPS, FRAMES, LINES, S, MIX };
export const SHOTS = CUT;

// Clip 19 (III.5 The Rout Across the Heron, first half: the impact; the full order, 2026-12-19). On the battle's one field (reedBattle/field.js), the alliance-rush test's world (reedBattle/allyWorld.js):
//   - `into`, `saddle`, `bowl`: the test's Act V on Chu's south block: three of Qi's riders through the backs of its men, a cut from the saddle (its `saddleCut`), a man bowled by a horse's shoulder (`bowl`); the
//     first shot is the magic-vfx test's S20 `into` kind of lens (the horses come at the lens, Chu's faces behind them) on the test's riders at their own seconds;
//   - `through`: the magic-vfx test's S23 `through` (HORSE_RIDING S12 `held5`): Haldor hauls in beyond the line (cineRide skid), the horse rears, his sword goes up, the lens orbits from 50 to 95 degrees to
//     his right; a second rider gallops on past and pulls up wider; Chu's centre breaks and runs past on both sides (the engine's men taken out of their lines by `alter`, each his own way);
//   - `pour`, `runin`: the magic-vfx test's S24 (CROWD_SHOTS S4's turning wide, the foot at the run into the breach) and S25 (the lens ahead of five at the run, at the knee);
//   - `block` ... `up3`: the sword-fight test's Act III on the alliance-rush test's own board pair (Q1 against CL2: `reedBattle/allyWorld.js` ctx.pairs), Bors in Q1's place (every pose the world gives Q1 is
//     given to Bors too, as clip 16 gives Tusker PG1's): his cut laid across the board, the level cut leant out of, the sweep at the legs on the board, the bash, the kick, the man on his back.
// The group-frame rule (clips 13-18): everything is made and posed with the group at the origin (place(false)) and drawn moved (place(true)); every lens through camW.
const F = await makeField();
const { stage, scene, mg, stage2, OX, OZ, LIFT } = F;
const { PI, sin, cos, min, max, abs, hypot, atan2 } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z), OFF = V(OX, LIFT, OZ), FR = 1 / FPS, D2R = PI / 180;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, sm = (a, b, x) => ease((x - a) / (b - a));
const hash = (i, k) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const place = on => { if (on) mg.position.copy(OFF); else mg.position.set(0, 0, 0); mg.updateMatrixWorld(true); };
const toW = p => p.clone().add(OFF);
const camW = c => { const o = { ...c, pos: toW(c.pos), look: toW(c.look) }; if (c.lens?.focus?.isVector3) o.lens = { ...c.lens, focus: toW(c.lens.focus) }; return o; };
const cam = (pos, look, fov = 40, roll = 0) => ({ pos: V(...pos), look: V(...look), fov, roll: roll * D2R });
const headOf = (f, up = .32) => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, up, 0)); };
const few = (c, figs, behind = 8, soft = .9) => CS.fewSharp(c, figs.filter(f => f && f.visible !== false).map(f => headOf(f)), { behind, soft, share: .18, min: .22 });
const yawTo = (dx, dz) => atan2(-dx, -dz), EAST = yawTo(1, 0);

// ================================================================== the people the clip adds
const mk = (id, name) => K.makeFigure(id, { name });
const STRIP = ['sword', 'weapon', 'shield', 'axe', 'trident', 'dagger', 'spear', 'bow', 'staff', 'stick', 'mace', 'crossbow'];
const strip = f => { for (const k of STRIP) if (f.props?.[k]) { f.props[k].removeFromParent(); f.props[k] = null; } };
// Bors (the kite shield and the sword), four Westmarch men to run with him; two more of Qi's horse for Haldor's pull-up
const runners = await Promise.all([0, 1, 2, 3].map(k => MKV('westmarchGuard', k, 'run' + k)));
const troop = await Promise.all([MKV('qiCavalry', 1, 'trQ1'), MKV('qiCavalry', 2, 'trQ2')]);
for (const f of troop) { Kit.emptyHands(f); strip(f); }
const horses = [EC.warhorse({ name: 'horse trQ1', coat: 'gray' }), EC.warhorse({ name: 'horse trQ2', coat: 'chestnut' })];
const MINE = [...runners, ...troop];

// ================================================================== the test's world, on the field
const story = { id: 'broken-blocks-3-clip19', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Rout Across the Heron', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.through + 1, duration: END, fps: FPS, lines: LINES, labels: [] };
let D = null, NOW = 0;
const was = stage.groundAt; stage.groundAt = x => testGround(x); place(false);
// Bors is the test's Q1 in the board pair (the `dress` hook, before the pairs are made: his kite board and his sword, as clip 10 has them), so every blow the sword-fight kit solves for Q1 is his
const dress = async env => { await dressHaldor(env); await dressBors(env); };
const W = await createAllyWorld({ stage: stage2, group: mg, root: scene, only: ['saddleCut', 'bowl', 'bash', 'kick'], dress, quiet: true,
  makeDirector: async cast => { D = await createDirector({ story, stage, cast: [...cast, ...MINE], audioDir: K.AUDIO_DIR }); return D; } });
stage.groundAt = was; place(true);
for (const a of [...W.cast, ...W.beasts, W.dragon, ...MINE, ...horses]) if (!/^pair /.test(a.parent?.name ?? '')) mg.add(a);
for (const h of horses) h.visible = false;
const { P, H, GY, B, TT, S0 } = W, bors = P.Q1, RUNNERS = [bors, ...runners];
// the dragon is DOWN (clip 17: it came down on the second line, the arrows in its hide; clip 18 leaves it at about (-11.5, 51)): wherever a piece of the test draws it, it lies as the test's `dragonGround` leaves it
{ const down = W.DP.at(TT.dragonGround + 3.0); W.DP.at = () => down; }
const act = (f, w, t, q = {}) => D.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const gT = (x, z) => F.groundY(x, z) - LIFT;
// Bors takes Q1's place in the board pair: every pose the world gives Q1 is given to Bors too, and he stands in the pair's own group (the pair is solved in its frame)
const Q1 = bors, CL2 = P.CL2;
const PS = W.ctx.pairs.find(p => p.k === 'shield'), PAIRG = Q1.parent;
const ST3 = PS.clock(TT.bash) - 84 * FR;                                   // the sword-fight test's second of the board act's frame 0
const frT = n => ST3 + n * FR;
const filmT = tt => { const sg = PS.segs.findLast(x => tt >= x.k0 - 1e-9) ?? PS.segs[0]; return sg.from + (tt - sg.k0) / sg.rate; };
PS.last = filmT(frT(230));                                                  // (the test's pair goes on past the kick: the man on his back is a shot of this clip)
place(false);

// ================================================================== where the wedge is (the test's Act V, bearing 250: west-south-west, 11.4 m/s)
const BEAR = 250 * D2R, FW = [sin(BEAR), -cos(BEAR)], RT = [-FW[1], FW[0]], VV = 11.4, TC = S0.saddleCut + 22 * FR, M8 = { x: 4.0, z: 39.6 };
const qc1At = s => ({ x: M8.x - FW[0] * .9 - RT[0] * 1.25 + FW[0] * VV * (s - TC), z: M8.z - FW[1] * .9 - RT[1] * 1.25 + FW[1] * VV * (s - TC) });

// ---- Chu's men taken out of their lines: from a second `sR` each man within `rad` of `ctr` runs his own way (east, fanned north and south), the nearer first
function routAlter({ sR, ctr, rad, side = 'chu', fan = 1.2, speed = [4.6, 6.2], from = 0 }) {
  return (st, s) => {
    if (st.side !== side || st.kind === 'horse' || s < sR || (st.dead ?? 0) > 0) return null;
    const p0 = B.state(st.idx, sR); if (p0.dead > 0 || p0.hidden) return null;
    const d = hypot(p0.x - ctr[0], p0.z - ctr[1]); if (d > rad) return null;
    const h1 = hash(st.idx, 3), h2 = hash(st.idx, 4), h3 = hash(st.idx, 5), go = sR + from + .55 * d / rad + .5 * h1;
    if (s < go) return null;
    const sp = lerp(speed[0], speed[1], h2), dir = EAST + (h3 - .5) * 2 * fan, k = s - go, fx = -sin(dir), fz = -cos(dir), run = min(1, k / .35);
    return { ...p0, x: p0.x + fx * sp * (k - .17 * run), z: p0.z + fz * sp * (k - .17 * run), yaw: dir, speed: sp * run, phase: (p0.phase ?? 0) + PI * 3.1 * k, stride: (.45 + .55 * min(1, (sp - 1.6) / 3.6)) * run, attack: 0, guard: 0, blowAt: null, fighting: false, lean: .2, expr: 'fear' };
  };
}
// ---- the foot in the breach: the alliance's men within `rad` of `ctr` run east from `sR`, a moment behind the first of Chu's
function pourAlter({ sR, ctr, rad, speed = [5.2, 6.0] }) {
  return (st, s) => {
    if (st.side === 'chu' || st.kind === 'horse' || s < sR || (st.dead ?? 0) > 0 || st.unit?.startsWith('wing')) return null;
    const p0 = B.state(st.idx, sR); if (p0.dead > 0 || p0.hidden) return null;
    const d = hypot(p0.x - ctr[0], p0.z - ctr[1]); if (d > rad) return null;
    const h1 = hash(st.idx, 13), h2 = hash(st.idx, 14), go = sR + .3 * d / rad + .5 * h1, sp = lerp(speed[0], speed[1], h2);
    if (s < go) return null;
    const k = s - go, run = min(1, k / .3), dir = EAST + (hash(st.idx, 15) - .5) * .25;
    return { ...p0, x: p0.x - sin(dir) * sp * (k - .15 * run), z: p0.z - cos(dir) * sp * (k - .15 * run), yaw: dir, speed: sp * run, phase: (p0.phase ?? 0) + PI * 3.1 * k, stride: (.45 + .55 * min(1, (sp - 1.6) / 3.6)) * run, attack: 0, guard: 0, blowAt: null, fighting: false, lean: .2, expr: 'angry' };
  };
}

// ================================================================== `through`: Haldor hauls in beyond the line and his horse rears, sword up (MV S23 `through`, HORSE_RIDING S12 `held5`); a trooper on past, wider
const HAL = P.HALDOR, HORSE = H.HALDOR;
const T0 = S.through, HYAW = yawTo(FW[0], FW[1]);
const STOP = [-.5, 41.2], SK = 3.7, SK0 = [STOP[0] - FW[0] * SK, STOP[1] - FW[1] * SK], G0 = [SK0[0] - FW[0] * VV * 1.1, SK0[1] - FW[1] * VV * 1.1];
const tSk = T0 + .45, tStop = T0 + 1.15;
const haldorPath = R.ridePath([[T0 - .65, G0[0], G0[1]], [tSk, SK0[0], SK0[1]], [tStop, STOP[0], STOP[1], { stop: true }], [END + 3, STOP[0], STOP[1]]],
  { horse: HORSE, groundAt: gT, phase: .2, yaw0: HYAW, skids: [[tSk, tStop]], rears: [{ at: tStop + .12, up: 9, hold: 20, down: 7 }] });
const lane = (k, wide, late) => { const sx = RT[0] * wide, sz = RT[1] * wide, a = [G0[0] + sx - FW[0] * 1.5 * (k + 1), G0[1] + sz - FW[1] * 1.5 * (k + 1)], p1 = [SK0[0] + sx - FW[0] * 1.4, SK0[1] + sz - FW[1] * 1.4], p2 = [STOP[0] + sx - FW[0] * 3.2, STOP[1] + sz - FW[1] * 3.2];
  return R.ridePath([[T0 - .65, a[0], a[1]], [tSk + late, p1[0], p1[1]], [tStop + late + .5, p2[0], p2[1], { stop: true }], [END + 3, p2[0], p2[1]]], { horse: horses[k], groundAt: gT, phase: .5 + .3 * k, yaw0: HYAW, skids: [[tSk + late, tStop + late + .5]] }); };
const troopPaths = [lane(0, -3.2, .5), lane(1, -6.3, .8)];       // (round 01, F4: the far side from the lens, which is on his right)
const ctxPose = rider => q => { const { x, z, yaw, ...rest } = q; W.ctx.pose(rider, { x, z, yaw, phase: 0, stride: 0 }, W.ctx.now, { y: GY, ...rest }); };
const MH = R.createMount(HORSE, HAL, ctxPose(HAL));
const myMounts = troop.map((f, k) => R.createMount(horses[k], f, q => { const { x, z, yaw, ...rest } = q; act(f, { x, z, yaw }, NOW, rest); }));
const ARM = { carry: A.reach(HAL, {}, { side: 'R', toward: [.3, .55, 1], extend: 1, blade: 'arm' }), up: A.reach(HAL, {}, { side: 'R', toward: [.45, .95, -.28], extend: 1, blade: 'arm' }) };
const SW_UP = tStop + .2;                                                  // up with the forelegs
const halArm = t => A.blendPose(ARM.carry, ARM.up, ease((t - SW_UP) / .3), HAL, true);
function throughAt(t) {
  const st = haldorPath.at(clamp(t, haldorPath.t0, haldorPath.t1 - 1e-3)); HORSE.visible = true; HAL.visible = true;
  MH.ride(st, { path: haldorPath, hands: 'left', extra: halArm(t) });
  troop.forEach((f, k) => { const p = troopPaths[k]; horses[k].visible = true; f.visible = true; myMounts[k].ride(p.at(clamp(t, p.t0, p.t1 - 1e-3)), { path: p, hands: 'reins', extra: { lean: .08 * (1 - sm(tSk, tStop + .5, t)) } }); });
}

// ================================================================== `runin`: five at the run, the lens ahead of them at the knee (MV S25)
const LANE = [[0, 0], [-2.4, 1.9], [-2.9, 3.4], [-5.4, 2.6], [-5.9, 4.2]];       // [metres behind the lead, metres off his line]
const RUN0 = -24, RUNZ = 33.5;                      // (north of the dragon, who lies at about (-11.5, 51); round 01: 4 m further, so its wing is out of the lens)
const runRoutes = RUNNERS.map((f, i) => { const [b, r] = LANE[i], x0 = RUN0 - 7 + b, z = RUNZ + r, x1 = x0 + 26;       // (round 01, S-04: 26 m in 4.4 s, 5.9 m/s: the MV bar)
  
  return route([[S.runin - 1.4, x0, z, { yaw: EAST }], [S.runin + 3, x1, z, { yaw: EAST }]]); });

// ================================================================== faces
const actors = { Q1: bors, ...Object.fromEntries([...runners, ...troop].map(f => [f.name, f])) };
const face = faceScript({ cast: actors, duration: END, cuts: CUT.slice(1).map(s => s.at), opening: { Q1: 'resolve', ...Object.fromEntries([...runners, ...troop].map(f => [f.name, 'fury'])) },
  beats: [{ t: S.runin, who: 'Q1', emotion: 'shout', amount: .9, blink: false }, ...runners.map((f, i) => ({ t: S.runin + .12 * i, who: f.name, emotion: i % 2 ? 'shout' : 'fury', amount: .8 + .2 * hash(i, 9), blink: false })),
    { t: S.block - .2, who: 'Q1', emotion: 'fury', amount: .9 }, { t: E.BLOCK, who: 'Q1', emotion: 'fury', amount: .6 }, { t: E.LEAN - .1, who: 'Q1', emotion: 'fury', amount: 1 },
    { t: E.BASH - .1, who: 'Q1', emotion: 'shout', amount: 1, blink: false }, { t: E.KICK - .1, who: 'Q1', emotion: 'shout', amount: 1, blink: false }, { t: E.FALL + .5, who: 'Q1', emotion: 'fury', amount: .55 },
    ...troop.map((f, i) => ({ t: S.through + .2 + .3 * i, who: f.name, emotion: 'shout', amount: .8 }))],
  lines: [] });
const faceH = faceScript({ cast: { haldor: HAL }, duration: END, cuts: CUT.slice(1).map(s => s.at), opening: { haldor: 'fury' },
  beats: [{ t: tStop, who: 'haldor', emotion: 'shout', amount: 1, blink: false }, { t: tStop + 1.1, who: 'haldor', emotion: 'fury', amount: .9 }], lines: [] });

// ================================================================== the director
const shotOf = t => CUT.findLast(c => t >= c.at - 1e-6) ?? CUT[0];
const qiCav = new Set(B.men.filter(m => m.unit === 'qiCav').map(m => m.id));
const ALT = {
  into: routAlter({ sR: S0.saddleCut - 1.0, ctr: [4, 40], rad: 14, from: .2 }),
  through: null,       // (throughRout, set below)
  pour: routAlter({ sR: S0.bowl + 2.4, ctr: [-2, 38], rad: 40, speed: [4.8, 6.2] }),
  runin: routAlter({ sR: S0.bowl + 2.4, ctr: [-2, 38], rad: 40, speed: [4.8, 6.2], fan: .03 }),
};
// `through` (round 01, F5): Chu's centre is mostly down by now, so the men still on their feet run past the lens. E, 2026-12-22 (the lead: Haldor pulls up with Chu's men a few metres off and nobody reacts):
// they shy from him: a runner sees him and swerves wide, a man who stood there turns and runs, each looking back at him afraid; nobody within 4 m of him, nor within the lens's reach (clip19/shy.js)
const throughS = t => S0.bowl + CUT.find(c => c.id === 'through').off + (t - S.through), onPath = (p, t) => { const q = p.at(clamp(t, p.t0, p.t1 - 1e-3)); return { x: q.x, z: q.z }; };
const throughRout = makeShy({ B, sAt: throughS, tAt: s => S.through + s - throughS(S.through), him: t => onPath(haldorPath, t), two: troopPaths.map(p => t => onPath(p, t)), lens: t => { const p = throughRaw(t).pos; return { x: p.x, z: p.z }; }, from: S.through, to: S.pour, stop: STOP, solids: [{ x: -11.5, z: 51, r: 7.5 }] });       // (the dragon lies there)
ALT.through = throughRout;
const ALTA = { pour: pourAlter({ sR: S0.bowl + 3.0, ctr: [-30, 30], rad: 70 }), runin: pourAlter({ sR: S0.bowl + 3.0, ctr: [-30, 30], rad: 70 }) };
const both = (...f) => (st, s) => { for (const g of f) { const r = g?.(st, s); if (r) return r; } return null; };
const clockOf = (sh, t) => {
  if (sh.kind === 'fight') { const n = sh.off + (t - sh.at) * FPS; return { s: S_FIGHT + (t - S.block), ta: filmT(frT(n)) }; }
  const k = t - sh.at; return { s: S0[sh.pid] + sh.off + k, ta: TT[sh.pid] + sh.off + k };
};
// the test's named men who stand where a lens of this clip looks are stood down for that shot (the cut before and after show them)
function clearNamed(pred) { for (const f of W.cast) { if (!f.visible || f === bors || f === CL2 || MINE.includes(f)) continue; const p = f.getWorldPosition(V(0, 0, 0)); if (pred(p)) f.visible = false; } }
function hideMine() { for (const f of MINE) f.visible = false; for (const h of horses) h.visible = false; }
const POSED = { t: -1 };
const DRAGON_ARROWS = W.W.dragonArrows, FIGHT = ['block', 'lean', 'sweep', 'bash', 'kick', 'up3'], SFLENS = ['block', 'lean', 'sweep', 'up3'];
const FACED = [...W.cast, ...MINE];
const directors = { battle: t => { NOW = t; const sh = shotOf(t), { s, ta } = clockOf(sh, t);
  place(false);
  try {
    hideMine();
    const o = {};
    W.W.dragonArrows = ['through', 'pour', 'runin'].includes(sh.id) ? () => [] : DRAGON_ARROWS;                    // (round 01, F6: the test's second volley is not this story's)
    if (sh.id === 'through' || sh.id === 'pour') { o.hide = new Set([...(W.HIDE[sh.pid] ?? []), ...qiCav]); }
    if (ALT[sh.id]) o.alter = both(ALT[sh.id], ALTA[sh.id]);
    if (sh.kind === 'fight') o.drop = e => hypot(e.x - PS.at[0], e.z - PS.at[1]) < 7;
    if (sh.id === 'into') { const L = intoRaw(t).pos; o.drop = e => hypot(e.x - L.x, e.z - L.z) < 2.3; }                  // (the lens stands among Chu's braced men: none within a stride of it)
    if (sh.id === 'through') { const Ls = throughRout.track; o.drop = e => Ls.some(L => hypot(e.x - L.x, e.z - L.z) < 4.6) || hypot(e.x - STOP[0], e.z - STOP[1]) < 3.4; }       // (round 01: only the lens's own reach and the horse's, so Chu's men run past in view; E, 2026-12-22: the lens's whole way, so a man is out for the whole shot or in it for the whole shot)
    if (sh.id === 'runin') { const lx = runRoutes[0](t).x; o.drop = e => e.z > RUNZ - 1.6 && e.z < RUNZ + 6.2 && e.x > lx - 8; }       // (round 01, F1/F9: the lane between the five and the lens and beyond is clear; the foot runs in behind them)
    W.drawAt(sh.pid, s, ta, o);
    if (sh.id === 'into') { const L = intoRaw(t).pos; clearNamed(p => hypot(p.x - L.x, p.z - L.z) < 2.3); }
    if (sh.id === 'through') { const L = throughRaw(t).pos; clearNamed(p => hypot(p.x - L.x, p.z - L.z) < 4.6); }
    if (P.CAP) P.CAP.visible = false;
    // the test's backdrop pairs fight beside Bors's pair and in the foot's lane: gone from the sword-fight lenses (all four, a cut each side) and from `runin` (one stood in the lane: the man who "ran into Bors")
    if (SFLENS.includes(sh.id)) { W.back.hide(); clearNamed(p => hypot(p.x - PS.at[0], p.z - PS.at[1]) < 10); }
    if (sh.id === 'runin') { W.back.hide(); clearNamed(p => abs(p.z - RUNZ) < 8 && p.x > -46 && p.x < 22); }
    if (FIGHT.includes(sh.id)) W.dragon.visible = false;                                                                // (a corner of its wing at the frame's edge in five of the board shots; it is down at (-11.5, 51), seen whole in `pour`)
    if (sh.id === 'through' || sh.id === 'pour' || sh.id === 'runin') { for (const k of [1, 2, 3]) { H['QC' + k].visible = false; P['QC' + k].visible = false; } H.HALDOR.visible = false; HAL.visible = false; }
    if (sh.id === 'through' || sh.id === 'pour') { throughAt(t); faceH.apply(t, ['haldor'], { headShare: .45 }); face.apply(t, troop.map(f => f.name), { headShare: .45 }); }
    if (sh.id === 'runin') { if (bors.parent !== mg) mg.add(bors); RUNNERS.forEach((f, i) => { f.visible = true; const p = runRoutes[i](t); act(f, p, t, { y: gT(p.x, p.z) }); }); face.apply(t, RUNNERS.map(f => f.name), { headShare: .45 }); }
    if (sh.kind === 'fight') { if (bors.parent !== PAIRG) PAIRG.add(bors); bors.visible = true; bors.updateMatrixWorld(true); face.apply(t, ['Q1'], { headShare: .45 }); }
    for (const f of MINE) if (f.visible) f.updateMatrixWorld(true);
  } finally { place(true); }
  keepFaceSteps(FACED);   // (2026-12-24: last, after the layers' watch and the faces: a face's pieces before its skin, the hair before the head: faceSteps.js)
  POSED.t = t;
} };
const poseAt = t => { if (POSED.t !== t) directors.battle(t); mg.updateMatrixWorld(true); };
const reset = t => { NOW = t; place(false); try { W.reset(); } finally { place(true); } };

// ================================================================== the lenses (the group's frame; each through the group's offset)
const u = (t, id) => { const i = CUT.findIndex(c => c.id === id); return clamp((t - CUT[i].at) / ((CUT[i + 1]?.at ?? END) - CUT[i].at)); };
const sOfT = (id, t) => clockOf(CUT.find(c => c.id === id), t).s;
// the lens of MV S20 `into` (round 04-07: 3.2 m behind the man cut down and the man who braces, 1.25 m up, the riders coming at them): beyond Chu's braced men, on the side the riders come on, looking at the lead as he closes
const intoRaw = t => { const k = u(t, 'into'), m = M8, q = qc1At(sOfT('into', t)), px = m.x + FW[0] * (1.8 - .5 * k) + RT[0] * 1.9, pz = m.z + FW[1] * (1.8 - .5 * k) + RT[1] * 1.9, g = gT(px, pz), lx = lerp(m.x, q.x, .45), lz = lerp(m.z, q.z, .45);
  return cam([px, g + 1.3, pz], [lx, g + 1.75, lz], 48); };
// MV S23 `through`: low beyond Chu's centre, orbiting round the lead's right as he pulls up, so his face is clear of the rearing head (round 01: 48 to 80 degrees, the troopers on the far side)
const throughRaw = t => { const k = u(t, 'through'), az = lerp(48, 80, k) * D2R, d = 6.4, fx = FW[0], fz = FW[1], rx = RT[0], rz = RT[1], L = haldorPath.at(clamp(t, haldorPath.t0, haldorPath.t1 - 1e-3)), g = gT(STOP[0], STOP[1]);
  const cx = lerp(L.x, STOP[0], .7), cz = lerp(L.z, STOP[1], .7);
  return cam([cx + fx * d * cos(az) + rx * d * sin(az), g + lerp(1.0, 1.15, k), cz + fz * d * cos(az) + rz * d * sin(az)], [cx + fx * .1, g + lerp(1.9, 2.6, sm(.5, 1, k)), cz + fz * .1], 45, -2.3); };
const OWN = {
  into: t => few(intoRaw(t), [P.QC1, P.C8], 9, .8),
  through: t => few(throughRaw(t), [HAL, troop[0]], 9, .8),
  // MV S24 `pour` (CROWD_SHOTS S4's turning wide, 26 degrees in 2.6 s): from the valley floor, high, the foot running into the breach the wedge made (Haldor and his two stand at it)
  pour: (() => { const c = [-2, GY, 36], w = CS.turningWide({ at: S.pour, len: S.runin - S.pour, centre: c, az: [112, 86], r: [78, 70], h: [28, 25], fov: 38, roll: [2, -2], drift: [8, 0] });
    return t => CS.deepLens(w(t), V(c[0], GY + 1, c[2]), 6); })(),
  // MV S25 `runin`: ahead of them at the knee, backing with them (round 01: 6 m ahead, so the five are bigger; 1.2 m aside, 0.7 m up, fov 50, a few degrees of roll)
  runin: (() => { const lens = travelCam(t => runRoutes[0](t), { side: 1, dist: 1.2, height: .7, ground: GY, lookUp: 1.35, ahead: 6.2, gain: -1.2, aim: 1, fov: 50, from: S.runin, tilt: 2.3 });
    return t => few(lens(t), RUNNERS, 7, .8); })(),
};
// the board fight: the sword-fight test's own lenses (PS.MV.cams) on the pair where the alliance-rush test has it; bash and kick are the test's pieces (its whip and smear)
const CAMOF = { block: 'block', lean: 'lean', sweep: 'lean', up3: 'up3' };       // (round 01: block and sweep go to CAMERA_SHOTS S18 `board3` below)       // (the test's `sweep` lens is a 0.7 m insert on the board arm, over Bors's head: the `lean` lens, a low three-quarter, goes on through the sweep)
for (const id of ['lean', 'up3']) OWN[id] = t => { const c = PS.MV.cams[CAMOF[id]](PS.clock(clockOf(CUT.find(x => x.id === id), t).ta), 0), o = V(PS.at[0], 0, PS.at[1]);
  return CS.fewSharp({ pos: c.pos.clone().add(o), look: c.look.clone().add(o), fov: c.fov, roll: c.roll ?? 0 }, [headOf(bors), headOf(CL2)], { behind: 4, soft: .9, share: .18, min: .22 }); };
// CAMERA_SHOTS S18 `board3` (cameraShotsFight.js: shown(.., PI + .72, 3.0, 1.7, 34): 3.0 m out and 1.7 m up, behind the attacker, 41 degrees off the fight line, on the side his blade points to, the board and the face behind it in the picture)
const board3 = id => t => { const sh = CUT.find(x => x.id === id), k = clamp(t - sh.at, 0, 2), b = bors.props.shield.getWorldPosition(V(0, 0, 0)), a = CL2.getWorldPosition(V(0, 0, 0)), hd = headOf(bors), n = hypot(a.x - b.x, a.z - b.z) || 1, dx = (a.x - b.x) / n, dz = (a.z - b.z) / n;
  const lx = -dz, lz = dx, hand = CL2.userData?.raiderHand ?? 'L', sg = hand === 'L' ? 1 : -1, az = .95 + .05 * k, d = 4.0 - .1 * k, ox = dx * cos(az) + lx * sg * sin(az), oz = dz * cos(az) + lz * sg * sin(az), g = gT(PS.at[0], PS.at[1]);
  const look = V((b.x + hd.x) / 2, (b.y + hd.y) / 2, (b.z + hd.z) / 2);
  return CS.fewSharp({ pos: V(b.x + ox * d, g + 1.6, b.z + oz * d), look, fov: 36, roll: 0 }, [hd, headOf(CL2)], { behind: 4, soft: .9, share: .18, min: .22 }); };
OWN.block = board3('block'); OWN.sweep = board3('sweep');
for (const id of ['bash', 'kick']) OWN[id] = t => W.pieces[id].cam(clockOf(CUT.find(x => x.id === id), t).ta);
const SUN = { dir: LIGHT_MORNING.sun, color: '#ffe6c2', intensity: 2.8 };   // the battle's one haze (reedBattle/haze.js, terrain: true: the game's fog no longer covers it on the ridge)
const SUBJ = { into: [P.QC1], saddle: [P.QC1, P.C8], bowl: [P.C9, P.QC2], through: [HAL], pour: null, runin: RUNNERS, block: [bors, CL2], lean: [bors, CL2], sweep: [bors, CL2], bash: [bors, CL2], kick: [bors, CL2], up3: [CL2] };
const LENS = {}, LOOK = {};
for (const sh of CUT) {
  if (OWN[sh.id]) LENS[sh.id] = t => { poseAt(t); place(false); let c; try { c = OWN[sh.id](t); if (![c.pos.x, c.pos.y, c.pos.z, c.look.x, c.look.y, c.look.z, c.fov].every(Number.isFinite)) c = cam([6, GY + 1.2, 3], [12, GY + 1.8, 0], 42); } finally { place(true); } return camW(c); };
  else { const pc = W.pieces[sh.pid]; LENS[sh.id] = t => { poseAt(t); place(false); let c; try { c = pc.cam(clockOf(sh, t).ta); } finally { place(true); } return camW(c); }; }
  const subj = SUBJ[sh.id];
  LOOK[sh.id] = { name: 'natural', time: 'day', sun: SUN, subject: subj ?? (t => LENS[sh.id](t).look), ...(subj ? { side: 'face' } : {}), haze: sh.id === 'pour' ? REED_HAZE_HIGH : REED_HAZE, ...(subj ? {} : { air: { strength: .06 } }) };
}
const rig = createLookRig(stage, { default: 'natural' });
const shots = rig.shots(CUT.map(sh => ({ at: sh.at, scene: 'battle', name: sh.id, cam: LENS[sh.id], look: LOOK[sh.id] })));
compactCast([...W.cast, ...W.beasts, ...MINE, ...horses], { rig, skipHidden: true });
directors.battle = W.steady(directors.battle, CUT, END);      // (nobody of the crowds comes or goes inside a shot: reedBattle/allyWorld.js)
const physics = createBake({ duration: END, from: 0 });

// ================================================================== the sound
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: makeSound(), seed: 319, ...MIX, ...opts });
await D.mount({ shots, directors, reset, light: () => F.light(LIGHT_MORNING), physics, soundtrack, wavBase64, watch: [] });
Object.assign(window.pilot, { cast: [...W.cast, ...MINE], fps: FPS, sound: makeSound(), solidsAllow: [], compact: compactPilot(), times: { ...S, ...E }, shotsList: CUT, debug: { W, D, mg, stage, F, camW, bors, runners, troop, PS, haldorPath, troopPaths, qc1At, filmT, frT, B, shy: throughRout },
  probe: () => { const r = p => p && [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)], out = { t: NOW, shot: shotOf(NOW).id };
    place(false); try { { const ch = B.men.filter(m => m.side === 'chu' && m.kind !== 'horse'), sel = ch.filter(m => hash(m.idx, 31) <= .075), s5 = S0.bowl + 2.6; out.rout = { chu: ch.length, sel: sel.length, alive: sel.filter(m => !(B.state(m.idx, S0.bowl + 1.0).dead > 0)).length, lens: r(throughRaw(S.through + 1.2).pos), stop: STOP, at: sel.slice(0, 6).map(m => { const q = throughRout(B.state(m.idx, s5), s5); return q ? [+q.x.toFixed(1), +q.z.toFixed(1)] : null; }), keys: Object.keys(B.state(sel[0].idx, s5)).join(',') }; } poseAt(NOW); out.bors = r(bors.getWorldPosition(V(0, 0, 0))); out.hal = r(HAL.getWorldPosition(V(0, 0, 0))); out.q1 = r(Q1.getWorldPosition(V(0, 0, 0))); out.cl2 = r(CL2.getWorldPosition(V(0, 0, 0))); out.drag = r(W.dragon.getWorldPosition(V(0, 0, 0))); out.dragVis = W.dragon.visible; out.ls1 = r(P.LS1.getWorldPosition(V(0, 0, 0))); out.run0 = r(RUNNERS[0].getWorldPosition(V(0, 0, 0))); out.near = [...W.cast, ...MINE].filter(f => f.visible).map(f => [f.name, f.getWorldPosition(V(0, 0, 0))]).filter(([, p]) => hypot(p.x - PS.at[0], p.z - PS.at[1]) < 9).map(([n, p]) => n + ' ' + r(p)); out.ST3 = ST3; out.pairAt = PS.at; } finally { place(true); }
    return out; } });
