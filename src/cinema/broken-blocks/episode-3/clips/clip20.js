import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { createBake } from '../../../cineBake.js';
import { createLookRig } from '../../../cineLook.js';
import { faceScript } from '../../../cineFaceAct.js';
import { route } from '../../../cineGait.js';
import * as A from '../../../cineActing.js';
import * as R from '../../../cineRide.js';
import * as G from '../../../cineGesture.js';
import * as CS from '../../../cineCrowdShots.js';
import * as DR from '../../../cineDrum.js';
import { pushIn, truck, rackFocus } from '../../../cineShots.js';
import { arrowCam } from '../../../claudeDirector.js';
import { createDuel } from '../../../skillTests/magicVfxDuels.js';
import * as SW from '../../../cineSwordFight.js';
import { flight } from '../../../cineDragon.js';
import { SIZE as DRAGON_SIZE } from '../../../skillTests/allianceRushDragon.js';
import { groundY as testGround } from '../../../skillTests/allianceRushPlan.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeVariant as MKV } from './variants.js';
import { createAllyWorld } from './reedBattle/allyWorld.js';
import { makeField, LIGHT_MORNING } from './reedBattle/field.js';
import { dressHaldor } from './reedBattle/kit.js';
import { REED_HAZE, REED_HAZE_HIGH } from './reedBattle/haze.js';
import { emptyHands } from './yanBattle/kit.js';
import { makeBearers, BAN } from './reedHammer/bearers.js';
import { makeBoats, makeDrummer, setBoat, rowerAt, HALT, WATER } from './reedHammer/boats.js';
import { CUT, E, END, FPS, FRAMES, LINES, S, S_BATTLE } from './clip20/timeline.js';
import { MIX, makeSound, FALTER } from './clip20/sound.js';
export { END, E, FPS, FRAMES, LINES, S, MIX };
export const SHOTS = CUT;

// Clip 20 (III.5 The Rout Across the Heron, second part; the full order, builder E, 2026-12-20). DRAFT, not yet built (paused for clip 18's fix round). On the battle's one field
// (reedBattle/field.js), the test's battle at its last second (38) and from there the clip's own rout (ROUT: each man of Chu runs for the river on his own heading, speed and start; the
// coalition's foot follows at a walk):
//   - `away`: the test's dragon on a flown path (cineDragon.flight), the second volley's arrows in its hide (allyWorld STUCK), low over the levee and the Heron into the mist;
//   - `split`: the magic-vfx test's `split` lens (cineCrowdShots.turningWide, its numbers) over the breach;
//   - `off`: the horse-riding test's S14 `hurryOff2` (cineRide.getOff { quick, armed }) and its lens; `parry`: the magic-vfx test's `duel` first beat (a diagonal on an upright blade);
//   - `standard`: the arm-acting test's G6-G7 (cineGesture give, take, putDown) with the Emperor's crimson standard (reedHammer/bearers.js), set in the mud by the lead boat;
//   - `drums`, `vira`: the drumming test's S9-S12 (cineDrum humanize: full, flat, late, weak; the warden's doubt to fury) on clip 13's drummer (reedHammer/boats.js) and on Vira;
//   - `runners`: the magic-vfx test's `runners` lens on three of Chu into the shallows; `row`: clip 13's boats rowed away (reedHammer/boats.js rowerAt);
//   - `last`: the magic-vfx test's `last` on Bors; `roarA`: the arm-acting test's G21 (cineGesture cheer, no two together); `roarB`: the magic-vfx test's `open`, from behind the bank.
// The group-frame rule (clips 13-18): everything is made and posed with the group at the origin (place(false)) and drawn moved (place(true)); every lens through camW.
const F = await makeField({});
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
const gT = (x, z) => F.groundY(x, z) - LIFT;                          // the ground under the group's frame
const yawTo = (dx, dz) => atan2(-dx, -dz);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride: _s, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .03, spine: .03, headPitch: .03 });
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const unit = (x, z) => { const n = hypot(x, z) || 1; return [x / n, z / n]; };
const EAST = yawTo(1, 0);

// ================================================================== the people the clip adds
const mk = (id, name) => K.makeFigure(id, { name });
const all = ps => Promise.all(ps);
const STRIP = ['sword', 'weapon', 'shield', 'axe', 'trident', 'dagger', 'spear', 'bow', 'staff', 'stick', 'mace', 'crossbow'];
const strip = (f, keep = []) => { for (const k of STRIP) if (!keep.includes(k) && f.props?.[k]) { f.props[k].removeFromParent(); f.props[k] = null; } };
const BR = await makeBearers({ mk, MKV, emptyHands, strip }), { bearers, flags } = BR;
const BOATS = await makeBoats({ mg, MKV, emptyHands });
const [bors, chuMan, fallen, ...runners] = await all([mk('bors', 'bors'), MKV('chuSwordsman', 2, 'chuParry'), MKV('chuSwordsman', 6, 'chuFallen'), ...[1, 3, 4].map(k => MKV('chuSwordsman', k, 'runner' + k))]);
for (const f of [fallen, ...runners]) emptyHands(f);
const RANK_IDS = [['qiSwordsman', 1], ['westmarchGuard', 0], ['luShield', 1], ['qiSwordsman', 2], ['sorrelSoldier', 1], ['westmarchGuard', 2], ['qiSwordsman', 3], ['luShield', 2], ['westmarchGuard', 3], ['sorrelSoldier', 2]];
const rank = await all(RANK_IDS.map(([id, k], i) => MKV(id, k, 'rank' + i)));
for (const f of rank) strip(f, ['sword', 'weapon']);
const MINE = [...bearers, bors, chuMan, fallen, ...runners, ...rank, BOATS.drummer, ...BOATS.crew];
// the Emperor's crimson standard: out of its bearer's fist and into the group, held upright where a hand holds it (the pole through the fist), and set in the mud
const STD = flags[3]; STD.removeFromParent(); mg.add(STD); STD.rotation.set(0, PI / 4, 0); STD.scale.setScalar(1.12);
const STD_GRIP = .3, STD_FOOT = .9;            // the fist .3 m above the group's origin; the pole's foot .9 m below it

// ================================================================== the test's world, on the field
const story = { id: 'broken-blocks-3-clip20', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Rout Across the Heron', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.standard + 2.5, duration: END, fps: FPS, lines: LINES, labels: [] };
let D = null, NOW = 0;
const was = stage.groundAt; stage.groundAt = x => testGround(x); place(false);
const W = await createAllyWorld({ stage: stage2, group: mg, root: scene, only: ['end'], dress: dressHaldor, quiet: true,
  makeDirector: async cast => { D = await createDirector({ story, stage, cast: [...cast, ...MINE], audioDir: K.AUDIO_DIR }); return D; } });
stage.groundAt = was; place(true);
for (const a of [...W.cast, ...W.beasts, W.dragon, ...MINE]) if (a && !/^pair /.test(a.parent?.name ?? '') && !BOATS.boats.some(b => b.g === a.parent)) mg.add(a);       // (the director puts MINE on the scene: everything of ours stands in the group's frame, except the duel men, who stand in their pair's group)
BOATS.boats[0].g.add(BOATS.drummer);       // (the director took him off the boat: he stands by his drum in the boat's own frame, as in clip 13)
const { P, H, GY, B } = W, WW = W.W;
const act = (f, w, t, q = {}) => D.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const HAL = P.HALDOR, VIRA = P.WITCH, SHAM = [P.SH1, P.SH2].filter(Boolean);
place(false);
const GSAMPLE = {};
for (const z of [-30, -26, -22, -18, -14, -12, -9, -6, -2, 2, 6, 12]) GSAMPLE['z' + z] = [54, 58, 62, 64, 66, 68, 70, 72, 74, 76, 78, 79, 80, 82, 86].map(x => +gT(x, z).toFixed(1)).join(' ');   // x = 54 58 62 64 66 68 70 72 74 76 78 79 80 82 86
console.log('clip20 ground', JSON.stringify(GSAMPLE));

// ================================================================== the rout: every copy where the battle ends (38), then Chu runs for the river, the coalition follows
const BASE = new Map();
W.drawAt('end', S_BATTLE, W.TT.end + (S_BATTLE - W.S0.end), { alter: st => { BASE.set(st.id, { ...st }); return null; } });
const BREACH_Z = 6, BANK_X = 70, ABOARD_X = 76.5;
const routState = (st, t) => {
  const b = BASE.get(st.id) ?? st, i = b.idx ?? 0, h = hash(i, 11), h2 = hash(i, 12), h3 = hash(i, 13);
  if ((b.dead ?? 0) > 0 || b.kind === 'horse') return null;
  if (b.side === 'chu') {
    const t0 = E.ROUT + 1.2 * h, side = b.z >= BREACH_Z ? 1 : -1, [ux, uz] = unit(1, side * (.12 + .3 * h2)), v = 3.6 + 1.6 * h3;
    if (t < t0) return null;
    const u = t - t0, d = v * (u < .4 ? u * u / .8 : u - .2), dLand = max(0, (BANK_X - b.x) / ux);
    let x, z, sp = v, str = 1, ph;
    if (d <= dLand) { x = b.x + ux * d; z = b.z + uz * d; ph = (b.phase ?? 0) + d * 1.9; }
    else { const wade = (d - dLand) / v * 1.3; x = b.x + ux * (dLand + wade); z = b.z + uz * (dLand + wade) + side * .3 * wade; sp = 1.3; str = .55; ph = (b.phase ?? 0) + dLand * 1.9 + wade * 2.6; }
    return { ...b, x, z, yaw: yawTo(ux, uz), speed: sp, stride: str, phase: ph, attack: 0, guard: 0, blowAt: null, fighting: false, startle: null, expr: 'fear', crouch: 0, lean: .1 };
  }
  // the coalition: after the rout begins they come on after it at a walk, each his own start, and stop short of the levee's back
  const t0 = E.ROUT + 1.0 + 2.2 * h, u = max(0, t - t0), stop = 60 + 6 * h2, d = min(2.0 * u, max(0, stop - b.x));
  if (u <= 0) return { ...b, attack: 0, blowAt: null, fighting: false };
  const walking = d < max(0, stop - b.x) - .05;
  return { ...b, x: b.x + d, z: b.z + .15 * (h3 - .5) * d, yaw: yawTo(1, .15 * (h3 - .5)), speed: walking ? 2.0 : 0, stride: walking ? .6 : 0, phase: (b.phase ?? 0) + d * 2.6, attack: 0, guard: 0, blowAt: null, fighting: false, startle: null, expr: 'fierce' };
};
const ROUT = (st, s) => routState(st, NOW);
// a man of Chu out past the boats' bows is aboard: from the first shot that begins with him there, his copy is not drawn (he never vanishes inside a shot)
const aboardAt = new Map();
const hideFor = sh => { if (aboardAt.has(sh.id)) return aboardAt.get(sh.id); const set = new Set(W.HIDE.end ?? []);
  for (const [id, b] of BASE) { if (b.side !== 'chu') continue; const st = routState(b, sh.at); if (st && st.x > ABOARD_X) set.add(id); }
  if (sh.id === 'roarA' || sh.id === 'roarB') for (const [id, b] of BASE) if (b.side === 'chu' && !((b.dead ?? 0) > 0)) set.add(id);
  aboardAt.set(sh.id, set); return set; };

// ================================================================== the dragon away: up off the meadow and low over the levee and the Heron, into the mist
const DR0 = W.DP.at(W.S0.end + 3.9);
// the man of Chu the first lens runs beside (ALLIANCE_RUSH `chuLift`: inside Chu's run): the nearest to where the dragon lay, on his own rout
const LIFT_ID = (() => { let best = null; for (const [id, b] of BASE) { if (b.side !== 'chu' || (b.dead ?? 0) > 0 || b.kind === 'horse') continue; const d = hypot(b.x - (DR0.x - 3), b.z - (DR0.z + 4)); if (!best || d < best.d) best = { id, d }; } return best?.id; })();
const awayDir = () => { const w = LIFT_MAN(S.away), dx = w.x - DR0.x, dz = w.z - DR0.z, n = hypot(dx, dz) || 1; return { x: dx / n, z: dz / n }; };   // from the dragon through the running man: the lens stands behind him on that line, the dragon beyond
const awayPos = t => { const w = LIFT_MAN(t), k = clamp((t - S.away) / (CUT[1].at - S.away)), a = awayDir(); return V(w.x + a.x * (3.4 - .4 * k) - a.z * 1.0, GY + lerp(.95, .7, k), w.z + a.z * (3.4 - .4 * k) + a.x * 1.0); };
const LIFT_MAN = t => { const b = BASE.get(LIFT_ID), st = routState(b, t) ?? b; return { x: st.x, z: st.z }; };
console.log('clip20 lift', JSON.stringify({ DR0: [DR0.x, DR0.y, DR0.z], LIFT_ID, man: LIFT_MAN(0) }));
const DFLY = flight([[E.LIFT - .5, DR0.x, GY + 2.2, DR0.z], [E.LIFT + .8, DR0.x + 7, GY + 6.5, DR0.z - 5], [E.LIFT + 2.0, DR0.x + 22, GY + 10.5, DR0.z - 13], [E.LIFT + 3.4, 34, GY + 12.5, 24],
  [E.LIFT + 5.2, 62, GY + 12, 8], [E.LIFT + 7.5, 98, GY + 10, -8], [E.LIFT + 11, 150, GY + 10, -30], [E.LIFT + 40, 400, GY + 14, -120]], { size: DRAGON_SIZE });
// the second volley's arrows, each in the part of the hide it went into (allyWorld STUCK), riding with it
{ const shaft = new T.MeshLambertMaterial({ color: 0x6b4a2a }), fl = new T.MeshLambertMaterial({ color: 0xe8e2d0 });
  for (const a of WW.stuck ?? []) { const g = new T.Group(); const m = new T.Mesh(new T.BoxGeometry(.035, .035, .78), shaft); m.position.z = .39; g.add(m);
    const f1 = new T.Mesh(new T.BoxGeometry(.012, .1, .16), fl); f1.position.z = .7; g.add(f1); const f2 = new T.Mesh(new T.BoxGeometry(.1, .012, .16), fl); f2.position.z = .7; g.add(f2);
    const o = W.dragon.hide(a.part), dl = a.dl.clone().normalize(); g.position.set(...(a.local.isVector3 ? a.local.toArray() : a.local)); g.position.addScaledVector(dl, .12);
    g.quaternion.setFromUnitVectors(V(0, 0, 1), dl.clone().negate()); o.add(g); } }
const dragonAt = t => { const d = W.dragon; if (t > E.LIFT + 14) { d.visible = false; return; } d.visible = true; d.pose(DFLY(clamp(t, E.LIFT - .5, E.LIFT + 39))); d.updateMatrixWorld(true); };

// ================================================================== Haldor: in along the spit, pulled up by the lead boat, off on one hand with his sword out (HORSE_RIDING S14 hurryOff2)
const HY = yawTo(.906, -.423);
const HPATH = R.ridePath([[0, 60, 2, { stop: true }], [S.off - 1.0, 60, 2], [S.off - .2, 63.4, .4], [S.off + .4, 67.6, -1.55], [S.off + 1.0, 71.5, -3.35], [S.off + 1.5, 73.8, -4.45],
  [S.off + 2.0, 75.0, -5.0], [S.off + 2.5, 75.35, -5.18, { stop: true }], [END + 1, 75.35, -5.18]], { horse: H.HALDOR, groundAt: gT, phase: .3, yaw0: HY });
const ctxPose = rider => q => { const { x, z, yaw, ...rest } = q; W.ctx.pose(rider, { x, z, yaw, phase: 0, stride: 0 }, W.ctx.now, { y: gT(x, z), ...rest }); };
const MH = R.createMount(H.HALDOR, HAL, ctxPose(HAL));
const OFFQ = (() => { for (let at = S.off + .9; at < S.off + 2.6; at += FR) { try { const f = R.getOff(H.HALDOR, HAL, HPATH, { at: Math.round(at * FPS) / FPS, quick: true, armed: true, groundAt: gT, run: { speed: 3.4 } }); if (f.speed <= 5.4) return f; } catch (e) { if (!/would land at/.test(e.message)) throw e; } } return null; })();
console.log('clip20 off', OFFQ ? JSON.stringify({ at: OFFQ.at, release: OFFQ.release, drop: OFFQ.dropAt, land: OFFQ.land, speed: OFFQ.speed, spot: OFFQ.spot }) : 'none');
const T_ON_FOOT = OFFQ ? OFFQ.land + .5 : S.off + 2;
const TP = OFFQ ? OFFQ.track(T_ON_FOOT) : { x: 75, z: -6.4 };
// the parry: MAGIC_VFX `duel`'s own first beats (createDuel on Haldor and the Chu man: a diagonal on an upright blade, the two a blade's length apart, the test's kit and its lens), laid on the line to the
// boats so that its first blow lands on E.CUT1; played to E.CRUN, then the Chu man runs for the boats and Haldor lowers his sword (kept in his fist, held low: H_DOWN)
const PLANT = { x: 78.35, z: -8.35 };
const [hux, huz] = unit(PLANT.x - TP.x, PLANT.z - TP.z), lux = huz, luz = -hux, HPY = yawTo(hux, huz);          // (forward, and his left)
chuMan.userData.raiderHand = 'R';
for (const f of [HAL, chuMan]) if (!f.props.weapon && f.props.sword) { const w = f.props.sword, tip = new T.Object3D(); tip.position.y = .98; w.add(tip); f.props.weapon = w; f.props.tip = tip; A.gripAtGuard?.(w); }       // (the sword kit reads fig.props.weapon and tip, as episode 1's armForKit gives them)
const HAL_BOARD = HAL.props.shield ?? null;
for (const f of [HAL, chuMan]) if (!f.props.shield) { const sh = new T.Mesh(new T.BoxGeometry(.62, .94, .06), new T.MeshLambertMaterial({ color: 0x3a3a3a })); sh.visible = false; f.handL.add(sh); f.props.shield = sh; }       // (createMoves builds all the test's acts: the board fight's too: a hidden board for whoever has none)
console.log('clip20 props', JSON.stringify({ hal: Object.keys(HAL.props), chu: Object.keys(chuMan.props) }));
const LASTK = {};
const duelPose = (fig, w, t, k) => { const y = gT(w.x, w.z); LASTK[fig.name] = { ...k }; return act(fig, { ...w, y }, t, { ...k, y }); };
const HP0 = { x: TP.x + hux * .7, z: TP.z + huz * .7 }, GYD = gT(HP0.x, HP0.z);
const mkDuel = (at, th, off) => createDuel({ id: 'parry', q: HAL, r: chuMan, at, th, acts: ['duel'], segs: [{ from: -1e9, act: 'duel', off }] }, { GY: GYD, pose: duelPose });
const PD0 = mkDuel([0, 0], 0, 0), BL0 = PD0.MV.blows[0].at, W0 = PD0.where(BL0, BL0);
const TH = atan2(W0.b.z - W0.a.z, W0.b.x - W0.a.x) - atan2(huz, hux), ct = cos(TH), sn = sin(TH);
const PD = mkDuel([HP0.x - (W0.a.x * ct + W0.a.z * sn), HP0.z - (-W0.a.x * sn + W0.a.z * ct)], TH, E.CUT1 - BL0);
const WS = PD.where(S.parry, S.parry), WE = PD.where(E.CRUN, E.CRUN), A0 = WS.a, B0 = WS.b, AE = WE.a, BE = WE.b;
console.log('clip20 duel', JSON.stringify({ BL0, off: E.CUT1 - BL0, TH, A0, B0, AE, BE, sep: hypot(BE.x - AE.x, BE.z - AE.z) }));
PD.pose(E.CRUN, E.CRUN); if (HAL_BOARD) HAL_BOARD.visible = true; const DUEL_END = { hal: upper(LASTK[HAL.name] ?? {}), chu: upper(LASTK[chuMan.name] ?? {}) };
const halWalk = route([[T_ON_FOOT, TP.x, TP.z], [max(T_ON_FOOT + .3, S.parry), A0.x, A0.z, { yaw: A0.yaw }], [E.CRUN, AE.x, AE.z, { yaw: AE.yaw }], [E.TAKE - .45, AE.x, AE.z, { yaw: AE.yaw }],
  [E.PLANT - .45, PLANT.x - .62 * hux - .3 * lux, PLANT.z - .62 * huz - .3 * luz, { yaw: HPY }], [END + 5, PLANT.x - .62 * hux - .3 * lux, PLANT.z - .62 * huz - .3 * luz, { yaw: HPY }]]);
const sw = (fig, body, o) => SW.armed(fig, body, { side: 'R', blade: [0, 1, 0], ...o });
const H_DOWN = sw(HAL, REST, { toward: [.3, -1, .25], extend: .82, blade: [.25, -1, .35] });       // (the sword in his fist, hanging low and forward: the blade stays inside the lens when he is filmed from the front)
const haldorQ = t => { const k = sm(E.CRUN, E.CRUN + .35, t); return k >= 1 ? H_DOWN : A.blendPose(DUEL_END.hal, H_DOWN, k, HAL); };
// the Chu man runs in to his mark (the last second of `off`), plays the duel, and is thrown off it to run for the boats (B-12: he runs until the clip leaves him)
const chuIn = route([[S.parry - 1.0, B0.x + hux * 3.0 + lux * 1.6, B0.z + huz * 3.0 + luz * 1.6], [S.parry - .05, B0.x, B0.z, { yaw: B0.yaw }]]);
const chuRun = route([[E.CRUN, BE.x, BE.z, { yaw: BE.yaw }], [E.CRUN + .6, BE.x + hux * 1.0 - lux * .8, BE.z + huz * 1.0 - luz * .8], [E.CRUN + 1.6, 80.2, -11.4], [E.CRUN + 2.8, 82.0, -12.8], [END + 5, 92, -20]]);
const chuQ = t => { const k = sm(E.CRUN, E.CRUN + .3, t); return k >= 1 ? { lean: .12 } : A.blendPose(DUEL_END.chu, upper({ ...A.POSES.ready, lean: .12 }), k, chuMan); };

// ================================================================== the standard: the bearer runs up beside him, holds it out, Haldor takes it in his left hand and sets it in the mud (ARM_ACTING G6-G7: side by side at arm's length, the hands meet between and ahead of them, as the test's Ilsa and Tam)
const BEARER = bearers[3];
const HS = AE, BM = { x: HS.x + lux * 1.45 + hux * .1, z: HS.z + luz * 1.45 + huz * .1 }, MEET = V(HS.x + lux * .72 + hux * .62, 0, HS.z + luz * .72 + huz * .62);
MEET.y = gT(MEET.x, MEET.z) + 1.3;
const bearerRun = route([[S.standard - .2, 69.2, -2.6], [E.GIVE - .55, BM.x, BM.z, { yaw: AE.yaw }], [END + 5, BM.x, BM.z, { yaw: AE.yaw }]]);
const GB = G.perform(BEARER), GH = G.perform(HAL);
const GIVE = G.give(BEARER, { side: 'R', to: MEET, from: { arm: [.08, .92, .2] }, turn: -.3, wait: 8 });
GB.add(E.TAKE - GIVE.marks.taken * FR, GIVE);
const TAKE = G.take(HAL, { side: 'L', at: MEET, off: [0, .22, 0], carry: [-.05, -.3, .55], turn: .3, wait: 5 });
GH.add(E.TAKE - TAKE.marks.taken * FR, TAKE);
const PLANT_HAND = V(PLANT.x, gT(PLANT.x, PLANT.z) + 1.15, PLANT.z);
const PUT = G.putDown(HAL, { side: 'L', at: PLANT_HAND, from: { arm: [-.05, -.3, .55] }, lean: .15 });
GH.add(E.PLANT - PUT.marks.down * FR, PUT);
const T_LET_GO = E.PLANT + (18 - PUT.marks.down) * FR;
console.log('clip20 standard', JSON.stringify({ HS, BM, MEET, PLANT, letGo: T_LET_GO, giveAt: E.TAKE - GIVE.marks.taken * FR }));
let stdFixed = null;
const stdAt = t => { STD.visible = true; const gyP = gT(PLANT.x, PLANT.z);
  if (t >= T_LET_GO && stdFixed) { STD.position.copy(stdFixed); return; }
  const hand = t < E.TAKE ? BEARER.handR : HAL.handL; hand.updateMatrixWorld(true); const p = hand.getWorldPosition(V(0, 0, 0));
  p.y = max(p.y - STD_GRIP, gyP + STD_FOOT - .42); STD.position.copy(p);
  if (t >= T_LET_GO - FR) stdFixed = V(PLANT.x, max(p.y, gyP + STD_FOOT - .42), PLANT.z); };
const STD_PLANTED = () => V(PLANT.x, gT(PLANT.x, PLANT.z) + STD_FOOT - .42, PLANT.z);

// ================================================================== the boats: halted, the drum failing, pushed off and rowed away (reedHammer/boats.js)
const STROKES = [...Array(Math.floor((FALTER[0].t - .05) / .5))].map((_, k) => ({ t: .45 + .5 * k, hand: 'R', power: 1, bpm: 120 })).filter(x => x.t < FALTER[0].t - .3)
  .concat(FALTER.map(x => ({ t: x.t, hand: 'R', power: x.power, bpm: 120 })));
place(false);
const drumPlay = makeDrummer(BOATS, mg, STROKES);
const [b0, b1, b2, b3] = BOATS.boats;
const ROWV = 2.8, ROWS = .9;     // m/s at full way; strokes a second
const boatState = (b, t) => { const h = HALT[b.i], u = t - E.PUSH - .25 * b.i; if (u <= 0) return { st: { x: h.x, z: h.z, yaw: 0, s: t }, stroke: null };
  const turn = sm(0, 1.6, u), d = ROWV * (u < 1.6 ? u * u / 3.2 * .5 : .4 + (u - 1.6)), [dx, dz] = unit(1, -.12 + .05 * b.i);
  return { st: { x: h.x + dx * d, z: h.z + dz * d, yaw: PI * turn, s: t }, stroke: 2 * PI * ROWS * u }; };
const farAt = t => BOATS.FAR.forEach(b => { const u = max(0, t - E.PUSH), d = ROWV * .9 * max(0, u - 1); setBoat(b, { x: b.x0 + d, z: b.z, yaw: u > .8 ? PI : 0, s: t + b.ph }, u > .5 ? 2 * PI * ROWS * u + b.ph : null); b.g.visible = true; });
// who is in which boat once they push off: a rower in each (the lead boat's is boatman 6), Vira at the lead boat's stern, the drummer by his drum, the three runners crouched aboard
const ROWER = [BOATS.crew[5], BOATS.crew[0], BOATS.crew[2], BOATS.crew[4]];
const SITTER = [[BOATS.crew[1], 1, -1.4], [BOATS.crew[3], 2, -1.4]];
const CROUCH = A.addPose(REST, { lean: .35, spine: .2, headPitch: -.1, hips: [0, -.42, 0], kneeL: 1.0, kneeR: 1.1 });
const idleCrew = BOATS.crew.map((_, i) => live(70 + i, REST, .03)), idleV = live(81, REST, .025);
function boatsAt(t, { rowing = t >= E.PUSH } = {}) {
  BOATS.boats.forEach(b => { const { st, stroke } = boatState(b, t); setBoat(b, st, stroke); });
  mg.updateMatrixWorld(true);
  BOATS.boats.forEach((b, i) => { const r = ROWER[i]; r.visible = true; if (r.parent !== b.g) b.g.add(r);
    if (rowing && t > E.PUSH + .25 * i) rowerAt(D, r, b, t, boatState(b, t).stroke ?? 0); else act(r, { x: .55, z: 0, yaw: -PI / 2, y: .32 }, t, { ...REST, ...idleCrew[BOATS.crew.indexOf(r)](t), y: .32 }); });
  for (const [f, bi, x] of SITTER) { const b = BOATS.boats[bi]; f.visible = true; if (f.parent !== b.g) b.g.add(f); act(f, { x, z: .1, yaw: -PI / 2, y: .32 }, t, { ...(rowing ? CROUCH : REST), ...idleCrew[BOATS.crew.indexOf(f)](t), y: .32 }); }
  BOATS.drummer.visible = true; drumPlay(t);
}

// ================================================================== Vira and her two shamans on the spit, west of where the standard goes in: they face the field the hero comes from, and watch (B-11: nobody idles in view)
const VI = { x: 72.4, z: -8.0 }, VYAW = yawTo(1, -.1);       // (the spit is the ground at z -9 to 12 (y 5): north of z about -10.5 it is the river)
const SH_AT = [[70.3, -9.7], [70.2, -6.3]];
const STAND_AT = V(PLANT.x, 3.2, PLANT.z), HALD = () => headOf(HAL);
const viraIdle = live(83, REST, .02), shIdle = [live(84, REST, .03), live(85, REST, .03)];
function viraOnSpit(t) { VIRA.visible = true; act(VIRA, { x: VI.x, z: VI.z, yaw: VYAW, y: gT(VI.x, VI.z) }, t, { ...viraIdle(t), y: gT(VI.x, VI.z) });
  SHAM.forEach((f, k) => { f.visible = true; const [x, z] = SH_AT[k]; act(f, { x, z, yaw: VYAW + .2 * (k ? -1 : 1), y: gT(x, z) }, t, { ...shIdle[k](t), y: gT(x, z) }); }); }
function viraInBoat(t) { const b = b0.g; VIRA.visible = true; if (VIRA.parent !== b) b.add(VIRA);
  act(VIRA, { x: 1.95, z: .05, yaw: PI / 2, y: .32 }, t, { ...viraIdle(t), headYaw: .15 * sin(t * .7), y: .32 });
  SHAM.forEach((f, k) => { const bb = BOATS.boats[1 + k].g; f.visible = true; if (f.parent !== bb) bb.add(f); act(f, { x: 1.7, z: 0, yaw: PI / 2, y: .32 }, t, { ...shIdle[k](t), y: .32 }); }); }
const backToGroup = f => { if (f.parent !== mg) { mg.add(f); } };

// ================================================================== three of Chu into the shallows (MAGIC_VFX `runners`: each his own start, speed and way) and over the lead boat's side (B-11: "scramble aboard" is seen)
const wadeY = (x, z) => max(gT(x, z), WATER - .78);
const SPOT = [[-1.0, .42], [-1.75, -.3], [-2.4, .32]], SIDE_Z = -1.6;                 // where the three crouch in the lead boat, and the gunwale they climb (its own frame; the boat lies still at HALT[0] until E.PUSH)
const H0 = HALT[0], ARR = [2.3, 2.55, 2.1], VR = [4.6, 5.2, 4.3], FROMS = [[68.3, -12.4], [69.8, -15.9], [67.4, -18.4]], HOP = .5;
const RUNP = runners.map((f, k) => { const sx = H0.x + SPOT[k][0] - .2 * k, sz = H0.z + SIDE_Z, [fx0, fz0] = FROMS[k], d = hypot(sx - fx0, sz - fz0), ta = S.runners + ARR[k];
  return route([[ta - d / VR[k], fx0, fz0], [ta, sx, sz], [ta + HOP, H0.x + SPOT[k][0], H0.z + SPOT[k][1], { yaw: -PI / 2 }], [END + 5, H0.x + SPOT[k][0], H0.z + SPOT[k][1], { yaw: -PI / 2 }]], { leg: runners[k], turnTime: .5 }); });
const runnerPose = (k, t) => { const f = runners[k], p = RUNP[k](t), ta = S.runners + ARR[k], h = clamp((t - ta) / HOP), z0 = wadeY(p.x, p.z), deck = WATER + .32;
  const y = h > 0 ? lerp(z0, deck, ease(h)) + .45 * sin(PI * h) : z0, base = { ...REST, lean: .14 };
  const q = h > 0 ? A.blendPose(upper(base), upper(CROUCH), ease(h), f) : base;
  f.visible = true; backToGroup(f); act(f, h > 0 ? { ...p, speed: p.speed, stride: p.stride } : p, t, { ...q, y }); };
// the splash: a few drops at each wading footfall (a pure function of t)
const SPL = new T.Group(); SPL.name = 'splash'; mg.add(SPL);
const DROP = new T.MeshBasicMaterial({ color: 0xdfeaf2, transparent: true, opacity: .85, depthWrite: false });
const drops = Array.from({ length: 96 }, () => { const m = new T.Mesh(new T.BoxGeometry(.09, .09, .09), DROP); m.visible = false; SPL.add(m); return m; });
function splashAt(t) { let n = 0; for (const m of drops) m.visible = false;
  runners.forEach((f, k) => { const ta = S.runners + ARR[k], step = .27 + .02 * k, e1 = Math.floor(t / step);
    for (let e = e1 - 2; e <= e1; e++) { const te = e * step + .07 * k, age = t - te; if (age < 0 || age > .6 || te > ta - .05) continue; const p = RUNP[k](te); if (p.x < 69.5 || n > drops.length - 4) continue;
      for (let i = 0; i < 3; i++) { const m = drops[n++], hh = hash(e * 7 + k, 31 + i), h2 = hash(e * 7 + k, 41 + i), vy = 2.0 + 1.5 * hh, y = WATER - .1 + vy * age - 4.9 * age * age; if (y < WATER - .1) { n--; continue; }
        m.visible = true; m.position.set(p.x + (hh - .5) * .5 + 1.1 * age * (h2 - .2), y, p.z + (h2 - .5) * .6); } } });
  SPL.visible = true; }

// ================================================================== Bors over the man he put down (MAGIC_VFX `last`): he lowers the sword and looks across the field
const BO = { x: 7.2, z: 49.6 }, FALL = { x: 8.75, z: 49.95 };       // (where clip 19 leaves him, over his man)
const B_GUARD = sw(bors, A.addPose(A.POSES.ready, { lean: .04 }), { toward: [.15, .45, 1], extend: .55, blade: [-.1, 1, .2] });
const B_LOW = sw(bors, A.addPose(REST, { headPitch: .04 }), { toward: [.3, -1, .25], extend: .82, blade: [.25, -1, .35] });
const borsAct = A.act(bors, { base: B_GUARD, beats: [{ name: 'the sword comes down', at: S.last + .45, wind: B_GUARD, hit: B_LOW, anticipation: 4, top: 0, strike: 12, hold: 60, settle: 12, then: B_LOW }], leads: { ...A.LEAD, fore: .6, wrist: .6 }, life: t => ({ headRoll: .02 * sin(t * 1.3), keepIn: true }) });
const FALLEN_Q = (() => { try { const c = A.collapse(fallen, { at: -5, kind: 'back', mark: { x: FALL.x, z: FALL.z, yaw: yawTo(-1, 0) }, ground: gT(FALL.x, FALL.z), stay: true }); return t => c(t + 30); } catch (e) { console.error('clip20 fallen', e.message); return () => ({}); } })();

// ================================================================== the roar: the coalition's front rank on the spit, each man's sword at the sky on a straight arm, each in his own time (BODY_ACTING S7's salute, ARM_ACTING G21's stagger), at two and three depths
const RANK_X = [69.0, 71.9, 70.4, 68.6, 72.6, 70.0, 71.3, 68.9, 72.2, 70.6], RANK_Z = [-5.4, -3.4, -1.6, .2, 1.8, 3.2, 4.4, 5.9, 7.2, 8.6];
const RANK_AT = rank.map((f, i) => ({ x: RANK_X[i] + .25 * (hash(i, 21) - .5), z: RANK_Z[i] + .3 * hash(i, 22), yaw: EAST + .3 * (hash(i, 23) - .5) }));
const SKY_WIND = f => A.carryArm(f, A.addPose(A.POSES.cheerWind, { hips: [0, 0, .04] }), { toward: [.35, -1, -.12], extend: .9, blade: [.3, -.42, .86] });
const SKY_HIT = f => ({ ...A.pointArm(f, A.POSES.cheer, [.1, 1, .08], { via: 'front' }), ...A.reach(f, A.POSES.cheer, { side: 'L', toward: [-.8, -.55, -.25], extend: .985, blade: null }) });
const SALUTE = rank.map((f, i) => { const low = A.idle(130 + i, { base: A.carryArm(f, A.POSES.restStand, 'low'), kinds: ['glance', 'shiftFoot'], period: 1.7 }), hit = SKY_HIT(f);
  return A.act(f, { base: low, beats: [{ name: 'the sword at the sky', at: E.ROAR - .15 + .55 * hash(i, 24), wind: SKY_WIND(f), hit, anticipation: 5, top: 0, strike: 6, hold: 170, settle: 6, over: .04, give: .2, then: hit }],
    leads: { ...A.LEAD, armL: -5, elbowL: -5, elbowR: 2.5 }, life: t => ({ headYaw: .05 * sin(t * 2.3 + i), spine: -.02 * sin(t * 3.1 + i) }) }); });
const BANK_BEAR = [[66.8, -7.4], [66.6, -3.4], [66.9, .6], [66.5, 4.6], [66.8, 8.6]];

// ================================================================== the director: each shot draws its own
const shotOf = t => CUT.findLast(c => t >= c.at - 1e-6) ?? CUT[0];
function hideMine() { for (const f of MINE) f.visible = false; STD.visible = false; SPL.visible = false; for (const b of [...BOATS.boats, ...BOATS.FAR]) b.g.visible = false; BOATS.drum.visible = true; }
const RIVER = ['runners', 'aboard', 'row'];
function battle(sh, t, o = {}) {
  const lensAt = sh.id === 'away' ? awayPos(t) : null;      // (ALLIANCE_RUSH chuLift's lensClear 2.2: nobody of the host stands within 3 m of the lens inside the run)
  W.drawAt('end', S_BATTLE, W.TT.end + (S_BATTLE - W.S0.end), { alter: ROUT, hide: hideFor(sh), ...(RIVER.includes(sh.id) ? { drop: e => e.x > 63 } : {}), ...(lensAt ? { drop: e => hypot(e.x - lensAt.x, e.z - lensAt.z) < 3.2 } : {}), ...o });   // (the copies the rout runs out over the river stand at the test's cliff height: none of them is drawn where the river shots look)
  W.back.hide();                                                   // (the test's backdrop pairs fight on beside its board pair: the battle is over)
  for (const a of [...W.cast, ...W.beasts]) if (a) a.visible = false; if (P.CAP) P.CAP.visible = false;
  W.arrows?.show?.([]);
  dragonAt(t);
  if (sh.id === 'away') { /* (handled in the drop below) */ }
  if (sh.id === 'split') { const lp = OWN.split(t).pos; if (W.dragon.visible && wp(W.dragon).distanceTo(lp) < 14) W.dragon.visible = false; }       // (MAGIC_VFX `split` has nothing between the lens and the field)
}
const halPose = t => { HAL.visible = true; H.HALDOR.visible = true; backToGroup(HAL);
  if (t < (OFFQ?.at ?? 1e9)) { const st = HPATH.at(clamp(t, HPATH.t0, HPATH.t1 - 1e-3)); W.ctx.now = t; MH.ride(st, { path: HPATH, hands: 'left', extra: A.reach(HAL, {}, { side: 'R', toward: [.3, .6, 1], extend: .95, blade: 'arm' }) }); return; }
  const q = OFFQ(t);
  if (q && t < T_ON_FOOT) { W.ctx.now = t; ctxPose(HAL)(q); OFFQ.finish?.(q); return; }
  { const st = HPATH.at(HPATH.t1 - 1e-3), far = t >= S.parry, hx = st.x - 9.5, hz = st.z + 4.5; H.HALDOR.pose?.({ ...st, ...(far ? { x: hx, z: hz, y: gT(hx, hz) } : {}), speed: 0 }); }   // (on foot: the horse stands where it stopped, and from the standard's shot on, a few paces back along the spit)
  if (t >= S.parry && t < E.CRUN) { PD.pose(t, t); if (HAL_BOARD) HAL_BOARD.visible = true; return; }                       // (the test's duel poses both men)
  const p = halWalk(t), y = gT(p.x, p.z), mark = { x: p.x, z: p.z, yaw: p.yaw, y };
  let q2 = { ...(t < S.parry ? H_DOWN : haldorQ(t)), y };
  if (t >= S.standard - .5) q2 = GH.pose(t, mark, q2);
  act(HAL, { ...mark, phase: p.phase ?? 0, stride: p.stride ?? 0 }, t, q2);
};
function chuPose(t) { if (t < S.parry - 1 || t >= S.drums) return; chuMan.visible = true;
  if (t < S.parry) { const p = chuIn(t), y = gT(p.x, p.z); act(chuMan, p, t, { ...upper(A.POSES.ready), y }); }
  else if (t >= E.CRUN) { const p = chuRun(t), y = wadeY(p.x, p.z); act(chuMan, p, t, { ...chuQ(t), y }); } }
function waterline(sh, t) {
  battle(sh, t); boatsAt(t, { rowing: false });
  if (sh.id === 'off') { VIRA.visible = false; SHAM.forEach(f => { f.visible = false; }); }      // (`off`: the dismount is seen from the side where Vira's group stands; they are on the spit behind the cut, not between the lens and him)
  else viraOnSpit(t);
  halPose(t); chuPose(t);
  if (t >= S.standard - .4) { BEARER.visible = true; const p = bearerRun(t), y = gT(p.x, p.z), mark = { x: p.x, z: p.z, yaw: p.yaw, y };
    const base = t < E.TAKE - GIVE.marks.taken * FR ? { ...REST, ...BR.UPS[3] } : REST;
    act(BEARER, { ...mark, phase: p.phase ?? 0, stride: p.stride ?? 0 }, t, GB.pose(t, mark, { ...base, y }));
    stdAt(t); }
  else if (t >= T_LET_GO) { STD.visible = true; STD.position.copy(stdFixed ?? STD_PLANTED()); }
}
function drumsShot(sh, t) { battle(sh, t); boatsAt(t, { rowing: false }); viraOnSpit(t); halPose(t); STD.visible = true; STD.position.copy(stdFixed ?? STD_PLANTED()); }
function runnersShot(sh, t) { battle(sh, t); boatsAt(t); viraInBoat(t); STD.visible = true; STD.position.copy(stdFixed ?? STD_PLANTED());
  runners.forEach((f, k) => runnerPose(k, t)); splashAt(t); }
function rowShot(sh, t) { battle(sh, t); boatsAt(t); viraInBoat(t); farAt(t); STD.visible = true; STD.position.copy(stdFixed ?? STD_PLANTED());
  runners.forEach((f, k) => { const b = b0.g; f.visible = true; if (f.parent !== b) b.add(f); act(f, { x: SPOT[k][0], z: SPOT[k][1], yaw: -PI / 2, y: .32 }, t, { ...CROUCH, y: .32 }); }); }
function lastShot(sh, t) { battle(sh, t, { drop: e => hypot(e.x - BO.x, e.z - BO.z) < 8 });
  { bors.visible = true; act(bors, { x: BO.x, z: BO.z, yaw: EAST, y: gT(BO.x, BO.z) }, t, { ...borsAct(t), y: gT(BO.x, BO.z) }); }
  fallen.visible = true; const q = FALLEN_Q(t); act(fallen, { x: q.x ?? FALL.x, z: q.z ?? FALL.z, yaw: q.yaw ?? yawTo(-1, 0), y: gT(FALL.x, FALL.z) }, t, { ...q, y: q.y ?? gT(FALL.x, FALL.z) }); }
function roarShot(sh, t) { battle(sh, t); boatsAt(t); viraInBoat(t); farAt(t);
  STD.visible = true; STD.position.copy(stdFixed ?? STD_PLANTED());
  HAL.visible = true; H.HALDOR.visible = true; { const st = HPATH.at(HPATH.t1 - 1e-3), hx = st.x - 6.8, hz = st.z + 2.2; H.HALDOR.pose?.({ ...st, x: hx, z: hz, y: gT(hx, hz), speed: 0 }); }
  { const p = halWalk(END), y = gT(p.x, p.z); act(HAL, { x: p.x, z: p.z, yaw: EAST, y }, t, { ...H_DOWN, y }); }
  rank.forEach((f, i) => { const m = RANK_AT[i], y = gT(m.x, m.z), mark = { x: m.x, z: m.z, yaw: m.yaw, y }; f.visible = true; act(f, mark, t, { ...SALUTE[i](t), y }); });
  if (sh.id === 'roarB') BAN.forEach((b, k) => { const f = bearers[b], [x, z] = BANK_BEAR[k], y = gT(x, z); f.visible = true; act(f, { x, z, yaw: EAST, y }, t, { ...BR.idles[b](t), y }); });
}

// ================================================================== faces
const actors = { haldor: HAL, vira: VIRA, bors, chuParry: chuMan, drummer: BOATS.drummer, sh1: SHAM[0], sh2: SHAM[1], ...Object.fromEntries([...runners, ...rank, BEARER].map(f => [f.name, f])) }, NAMES = Object.keys(actors).filter(n => actors[n]);
const river = V(100, WATER + 2, -10), field = V(10, GY + 2, 8), stdTop = () => V(PLANT.x, gT(PLANT.x, PLANT.z) + 3.2, PLANT.z), toDrum = () => headOf(BOATS.drummer), toPlant = () => V(PLANT.x, gT(PLANT.x, PLANT.z) + 1.5, PLANT.z);
const SHOUTS = ['shout', 'joy', 'shout', 'fury', 'shout', 'joy', 'shout', 'fury', 'shout', 'joy'], SHAMT = [1, .8, 1, .9, 1, .85, 1, .95, 1, .8];
const face = faceScript({ cast: actors, duration: END, cuts: CUT.slice(1).map(s => s.at),
  opening: { haldor: 'fury', vira: 'contempt', sh1: 'resolve', sh2: 'resolve', bors: 'resolve', chuParry: 'fury', drummer: 'resolve', ...Object.fromEntries(runners.map(f => [f.name, 'fear'])), ...Object.fromEntries(rank.map(f => [f.name, 'joy'])), [BEARER.name]: 'resolve' },
  beats: [{ t: E.THROW, who: 'chuParry', emotion: 'fear', amount: 1, snap: true }, { t: S.standard + .2, who: 'haldor', emotion: 'resolve', amount: .9 },
    // Vira and her shamans watch the hero: the clang is heard, the standard is taken, it goes into the mud by her boat (the cause of `vira`)
    { t: E.CUT1 + .05, who: 'vira', emotion: 'alarm', amount: .8, look: HALD }, { t: E.CUT1 + .1, who: 'sh1', emotion: 'fear', amount: .9, look: HALD }, { t: E.CUT1 + .15, who: 'sh2', emotion: 'alarm', amount: .9, look: HALD },
    { t: E.TAKE, who: 'vira', emotion: 'contempt', amount: .7, look: toPlant }, { t: E.PLANT, who: 'sh1', emotion: 'fear', amount: 1, look: toPlant }, { t: E.PLANT + .1, who: 'sh2', emotion: 'surprise', amount: .9, look: toPlant },
    { t: E.DOUBT, who: 'vira', emotion: 'doubt', amount: 1, look: stdTop },
    { t: E.FLAT + .1, who: 'drummer', emotion: 'doubt', amount: .8, look: toDrum }, { t: E.WEAK + .1, who: 'drummer', emotion: 'fear', amount: .8 }, { t: E.LATE + .12, who: 'drummer', emotion: 'pain', amount: .8 }, { t: E.LATE + .4, who: 'drummer', emotion: 'groggy', amount: .7 },
    { t: S.drums + .15, who: 'drummer', emotion: 'shout', amount: .9, snap: true }, { t: S.drums + .65, who: 'drummer', emotion: 'shout', amount: 1 },
    { t: E.V - .05, who: 'vira', emotion: 'fury', amount: 1, snap: true, look: field },
    { t: S.viraB - .1, who: 'vira', emotion: 'fury', amount: 1, look: river },      // (round 02: "Pull back across the river" is called toward the river, her body's front: the lens in front of her sees her face, not the back of her head)
    { t: S.last, who: 'bors', emotion: 'resolve', amount: .9, look: () => headOf(fallen, 0) }, { t: S.last + .9, who: 'bors', emotion: 'calm', amount: .9, look: river }].sort((a, b) => a.t - b.t),
  lines: [{ ...LINES[0], emotion: 'fury', amount: 1, after: 'fury' }, ...rank.map((f, i) => ({ ...LINES[1], who: f.name, emotion: SHOUTS[i], amount: SHAMT[i], after: 'joy' }))] });

const POSED = { t: -1 };
const directors = { battle: t => { NOW = t; const sh = shotOf(t);
  place(false);
  try {
    hideMine(); for (const f of [VIRA, ...SHAM, ...runners]) backToGroup(f);
    if (sh.id === 'away' || sh.id === 'follow' || sh.id === 'split') { battle(sh, t); boatsAt(t, { rowing: false }); }
    else if (sh.id === 'off' || sh.id === 'parry' || sh.id === 'standard') waterline(sh, t);
    else if (sh.id === 'drums' || sh.id === 'vira' || sh.id === 'viraStd' || sh.id === 'viraB') drumsShot(sh, t);
    else if (sh.id === 'runners' || sh.id === 'aboard') runnersShot(sh, t);
    else if (sh.id === 'row') rowShot(sh, t);
    else if (sh.id === 'last') lastShot(sh, t);
    else roarShot(sh, t);
    for (const f of MINE) if (f.visible) f.updateMatrixWorld(true);
    face.apply(t, NAMES.filter(n => actors[n]?.visible), { headShare: .45 });
  } finally { place(true); }
  POSED.t = t;
} };
const poseAt = t => { if (POSED.t !== t) directors.battle(t); mg.updateMatrixWorld(true); };
const reset = t => { NOW = t; place(false); try { W.reset(); } finally { place(true); } };

// ================================================================== the lenses (the group's frame; each through the group's offset)
const u = (t, id) => { const i = CUT.findIndex(c => c.id === id); return clamp((t - CUT[i].at) / ((CUT[i + 1]?.at ?? END) - CUT[i].at)); };
const wp = o => o.getWorldPosition(V(0, 0, 0));
const drumGeo = () => { const d = BOATS.drum.getWorldPosition(V(0, 0, 0)), p = BOATS.drummer.getWorldPosition(V(0, 0, 0)), f = V(d.x - p.x, 0, d.z - p.z).normalize(); return { d, f, r: V().crossVectors(f, V(0, 1, 0)), skin: DR.drumHead(BOATS.drum).C }; };
// DRUMMING S9-S11 as clip 13 flies them: three-quarter from the front (the drum between the lens and the drummer), the skin as sharp as his face, in on him
const drumLens = (from, { side = 1, rate = .03, arc = -2, dist = 4.1, fov = 34 } = {}) => t => { const g = drumGeo(), h = headOf(BOATS.drummer), m = h.clone().add(g.skin).multiplyScalar(.5),
  base = pushIn(() => ({ pos: m.clone().addScaledVector(g.f, dist).addScaledVector(g.r, 1.7 * side * (side < 0 ? .6 : 1)).add(V(0, .1, 0)), look: m.clone().add(V(0, .05, 0)), fov, roll: 0 }), { from, rate, arc })(t);
  return CS.fewSharp(base, [h, g.skin], { behind: 3.6, soft: 2.5, share: .18 }); };
// DRUMMING S12: in on her face from the side she looks to, the whole head in the frame (the lens aims at her head, not at a height)
const viraLens = (from, { ahead = 1.0, aside = 1.2, fov = 25, rate = .05, arc = 0 } = {}) => t => { const hv = headOf(VIRA, .22), fx = -sin(VYAW), fz = -cos(VYAW), rx = cos(VYAW), rz = -sin(VYAW);
  const base = pushIn(() => ({ pos: V(hv.x + fx * ahead + rx * aside, hv.y + .02, hv.z + fz * ahead + rz * aside), look: hv.clone().add(V(0, .16, 0)), fov, roll: 0 }), { from, rate, arc })(t);      // (the look .16 above her head's centre: the hat's brim is in the frame)
  return few(base, [VIRA], 6, .8); };
const OWN = {
  // ALLIANCE_RUSH `chuLift`: low inside Chu's run, tilted, a man of Chu running before the lens, the dragon taking wing behind him
  away: t => { const s = t - S.away, k = clamp(s / (CUT[1].at - S.away)), d = W.dragon.visible ? wp(W.dragon) : V(DR0.x, GY + 3, DR0.z), up = sm(.2, 1.1, s), w = LIFT_MAN(t);
    return cam([awayPos(t).x, awayPos(t).y, awayPos(t).z], [lerp(w.x, d.x, .55 + .3 * up), lerp(GY + 1.9, d.y + .6, .3 + .5 * up), lerp(w.z, d.z, .55 + .3 * up)], 46, lerp(-5, -11, k)); },
  // CAMERA_SHOTS S21: the lens travels with what flies (arrowCam, `side`): the dragon labouring away east, the levee and the Heron ahead
  follow: t => { const f = arrowCam(() => { const d = W.dragon.visible ? wp(W.dragon) : V(DR0.x + 30, GY + 10, DR0.z); return d; }, () => V(1, .12, -.25), { mode: 'side', dist: 17, up: 2.5, fov: 46 })(t);
    return { ...f, look: f.look.clone().add(V(6, -.6, -1.4)), roll: 0 }; },
  // MAGIC_VFX `split` on the test's own numbers: its turningWide over the breach
  split: (() => { const w = CS.turningWide({ at: S.split, len: 2.7, centre: [26, GY, BREACH_Z + 2], az: [97, 83], r: [60, 55], h: [27, 24], fov: 40, roll: [-2, 2], drift: [-8, 0] }); return t => CS.deepLens(w(t), V(22, GY + 1, BREACH_Z + 2), 6); })(),
  // HORSE_RIDING S14 `hurryOff2`: beside the horse on the side he gets off, following him down and on
  off: t => { const st = HPATH.at(clamp(t, HPATH.t0, HPATH.t1 - 1e-3)), px = -.423, pz = -.906, h = gT(st.x, st.z), hx = HAL.visible ? wp(HAL) : V(st.x, h, st.z), k = sm(S.off + 1.4, S.off + 2.6, t);
    const lx = lerp(st.x, hx.x, k), lz = lerp(st.z, hx.z, k);
    return few(cam([lx + px * 7.2 - .9, h + 1.7, lz + pz * 7.2], [lx + .3, h + 1.55, lz], 40), [HAL], 6, .8); },
  // MAGIC_VFX `duel`: the test's own lens (PD.cam('clashA'): the two in profile, low at the side), on the field
  parry: t => { const c = PD.cam('clashA')(t, u(t, 'parry'), t); return few(c, [HAL, chuMan], 6, .8); },
  // the hand-over from the land side, in front of them: Haldor's face, the bearer at his left, the whole pole and the cloth in the picture; it eases round to the mud as he plants it
  standard: t => { const k = sm(E.TAKE + .3, E.PLANT, t), c = V(lerp(MEET.x, PLANT.x, k), 0, lerp(MEET.z, PLANT.z, k)), h = gT(c.x, c.z);
    return few(cam([c.x + hux * 1.6 - lux * 6.6, h + 1.3, c.z + huz * 1.6 - luz * 6.6], [c.x, h + 2.7 - .3 * k, c.z], 52), [HAL, BEARER], 6, .8); },
  // DRUMMING S9-S11
  drums: drumLens(S.drums),
  // DRUMMING S12: her face; then the standard she has seen; then her face again, a little round
  vira: viraLens(S.vira, { ahead: 2.3, aside: 1.2, fov: 28 }),
  viraStd: t => pushIn(() => cam([PLANT.x - 7.5, gT(PLANT.x, PLANT.z) + 1.0, PLANT.z + 3.6], [PLANT.x + 2.0, gT(PLANT.x, PLANT.z) + 2.9, PLANT.z - 1.0], 52), { from: S.viraStd, rate: .02 })(t),
  viraB: viraLens(S.viraB, { ahead: 4.0, aside: -1.1, fov: 31, rate: .03, arc: 2 }),
  // MAGIC_VFX S25 `runners`: runLens, the lens ahead of the middle runner at the knee above the water, to his side, the three running at it
  runners: t => { const k = u(t, 'runners'), p = RUNP[2](t), q = RUNP[1](t), d = lerp(6.4, 4.6, k);
    return few(cam([p.x + d, WATER + .6, -17.4], [(p.x + q.x) / 2 + .8, WATER + 1.2, (p.z + q.z) / 2], 50, .05), runners, 6, .8); },
  // they scramble over the lead boat's river side: from the river, low, the boat's side and the three coming at it
  aboard: t => { const k = u(t, 'aboard'); return few(pushIn(() => cam([H0.x + 5.0, WATER + 1.25, H0.z - 6.2], [H0.x - .6, WATER + 1.0, H0.z - 1.8], 42), { from: S.aboard, rate: .04 })(t, k), runners, 7, .9); },
  // CAMERA_SHOTS S1: the focus pulled from the planted standard (the crimson cloth) to Vira's boat going away
  row: t => { const h = gT(PLANT.x, PLANT.z), b = b0.g.position;
    return rackFocus(pushIn(() => cam([PLANT.x - 9.0, h + 1.5, PLANT.z + 3.6], [PLANT.x + 8.0, h + 2.7, PLANT.z - .8], 44), { from: S.row, rate: .015 }), { from: () => V(PLANT.x, h + 1.6, PLANT.z), to: () => V(b.x, WATER + 1.4, b.z), at: S.row + .6, frames: 14, fstop: 1.6 })(t); },
  // MAGIC_VFX `last`: 2.2 m beyond the fallen man, 1.1 m aside, 0.75 m up, looking back at Bors
  last: t => { const k = u(t, 'last'), [ux, uz] = unit(FALL.x - BO.x, FALL.z - BO.z), h = gT(BO.x, BO.z);
    return few(cam([FALL.x + ux * (2.2 - .25 * k) - uz * 1.1, h + .75, FALL.z + uz * (2.2 - .25 * k) + ux * 1.1], [BO.x, h + 1.45, BO.z], 38, 2.9), [bors, fallen], 6, .8); },
  // ARM_ACTING G21: from the water's edge, low, the rank against the sky
  roarA: t => { const k = u(t, 'roarA'); return few(cam([78.6 - .5 * k, 5.95, 4.6 - .6 * k], [70.6, 6.9, 1.6], 46), rank.slice(3, 8), 10, .7); },
  // MAGIC_VFX `open`: high behind the host, over the raised swords to the river: the standard in the mud, the banners, Vira's boat going away; its flight's kind of move (CS.flight), not a still lens
  roarB: (() => { const fly = CS.flight([{ t: 0, pos: [52, 10.5, -2], look: [76, 6.4, -4], fov: 46, roll: 0 }, { t: 1.4, pos: [51, 12.5, -1.5], look: [80, 5.8, -6], fov: 46, roll: 0 }, { t: 2.8, pos: [50, 15.5, -1], look: [86, 5.0, -8], fov: 44, roll: -1 }]);
    return t => CS.deepLens(fly(t - S.roarB), V(76, 6, -4), 6); })(),
};
const SUN = { dir: LIGHT_MORNING.sun, color: '#ffe6c2', intensity: 2.8 };
const SUBJ = { away: null, follow: null, split: null, off: [HAL], parry: [HAL, chuMan], standard: [HAL, BEARER], drums: [BOATS.drummer], vira: [VIRA], viraStd: null, viraB: [VIRA], runners, aboard: runners, row: null, last: [bors], roarA: rank.slice(3, 8), roarB: null };
const LENS = {}, LOOK = {};
for (const sh of CUT) {
  LENS[sh.id] = t => { poseAt(t); place(false); let c; try { c = OWN[sh.id](t); } finally { place(true); } return camW(c); };
  const subj = SUBJ[sh.id];
  LOOK[sh.id] = { name: 'natural', time: 'day', sun: SUN, subject: subj ?? (t => LENS[sh.id](t).look), ...(subj ? { side: 'face' } : {}), haze: sh.id === 'split' ? REED_HAZE_HIGH : sh.id === 'last' ? { ...REED_HAZE, from: 28, reach: 70 } : REED_HAZE,       // (`last`: the far ridge's brown band goes into the mist)
   ...(subj ? {} : { air: { strength: .06 } }) };
}
const rig = createLookRig(stage, { default: 'natural' });
const shots = rig.shots(CUT.map(sh => ({ at: sh.at, scene: 'battle', name: sh.id, cam: LENS[sh.id], look: LOOK[sh.id] })));
compactCast([...W.cast, ...W.beasts, ...MINE], { rig, skipHidden: true });
const physics = createBake({ duration: END, from: 0 });

// ================================================================== the sound
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: makeSound({}), seed: 320, ...MIX, ...opts });
await D.mount({ shots, directors, reset, light: () => F.light(LIGHT_MORNING), physics, soundtrack, wavBase64, watch: [] });
Object.assign(window.pilot, { cast: [...W.cast, ...MINE], fps: FPS, sound: makeSound({}), solidsAllow: [], compact: compactPilot(), times: { ...S, ...E }, shotsList: CUT, debug: { W, D, mg, stage, F, camW, BOATS, HAL, VIRA, bors },
  probe: () => { const r = p => p && [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)], out = { t: NOW, shot: shotOf(NOW).id };
    place(false); try { poseAt(NOW); out.ground = GSAMPLE; out.off = OFFQ ? { at: OFFQ.at, land: OFFQ.land, speed: OFFQ.speed } : null; out.TP = TP; out.HS = HS; out.PLANT = PLANT; out.hal = r(wp(HAL)); out.halHandL = r(wp(HAL.handL)); out.horse = r(wp(H.HALDOR)); out.chu = chuMan.visible ? r(wp(chuMan)) : null; out.std = STD.visible ? r(STD.position) : null;
      const near = [...BASE.entries()].filter(([, b]) => b.side === 'chu' && !((b.dead ?? 0) > 0) && b.kind !== 'horse').map(([id, b]) => [id, +hypot(b.x - DR0.x, b.z - DR0.z).toFixed(1), +b.x.toFixed(1), +b.z.toFixed(1)]).sort((a, b) => a[1] - b[1]).slice(0, 8);
      out.dbg = { DR0: r(DR0), LIFT_ID, lift0: LIFT_MAN(0), near, hs: r(V(HS.x, 0, HS.z)), PD: { A0, B0, AE, BE } };
      out.lens = {}; for (const [id, t0] of [['away', .5], ['follow', 2.0], ['parry', 9.2], ['standard', 12.2], ['drums', 15.0], ['vira', 17.4], ['viraStd', 19.0], ['runners', 22.6], ['aboard', 24.3], ['row', 26.0]]) { try { poseAt(t0); place(false); const c = OWN[id](t0); out.lens[id] = { t: t0, pos: r(c.pos), look: r(c.look), fov: c.fov }; } catch (e) { out.lens[id] = String(e.message).slice(0, 80); } }
      poseAt(15); place(false); out.drumChk = { parentIsB0: BOATS.drummer.parent === b0.g, local: r(BOATS.drummer.position), b0: r(b0.g.position), world: r(wp(BOATS.drummer)), auto: BOATS.drummer.matrixAutoUpdate, vis: BOATS.drummer.visible, drumWorld: r(wp(BOATS.drum)), skin: r(DR.drumHead(BOATS.drum).C) };
      out.drum = { drum: r(wp(BOATS.drum)), drummer: r(wp(BOATS.drummer)), skin: r(DR.drumHead(BOATS.drum).C) };
      out.vira = r(wp(VIRA)); out.b0 = r(b0.g.position); out.dragon = W.dragon.visible ? r(wp(W.dragon)) : null; out.runner0 = runners[0].visible ? r(wp(runners[0])) : null; } finally { place(true); }
    return out; } });
