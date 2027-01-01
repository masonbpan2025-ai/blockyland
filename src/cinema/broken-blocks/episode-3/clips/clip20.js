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
import { keepFaceSteps } from './faceSteps.js';
import { mixClip } from './sound.js';
import { makeVariant as MKV } from './variants.js';
import { createAllyWorld } from './reedBattle/allyWorld.js';
import { makeField, LIGHT_MORNING } from './reedBattle/field.js';
import { dressHaldor } from './reedBattle/kit.js';
import { REED_HAZE, REED_HAZE_HIGH } from './reedBattle/haze.js';
import { emptyHands } from './yanBattle/kit.js';
import { makeBearers, BAN } from './reedHammer/bearers.js';
import { makeBoats, makeDrummer, WATER } from './reedHammer/boats.js';
import { makeFleet } from './reedHammer/fleet.js';
import * as SF from '../../../cineFigureSurface.js';
import { createModelArmy } from '../../../cineArmy.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { CUT, E, END, FPS, FRAMES, LINES, S, S_BATTLE } from './clip20/timeline.js';
import { makeRout, boatAt, oarsAt, seatIn, crewAt, hopAt, leapY, hullGap, hullCorners, treadY, FLEET, HERO, CREW, SEATS, ROWER, DECK, HOP, LEAP, BED } from './clip20/rout.js';
import { MIX, makeSound, FALTER } from './clip20/sound.js';
export { END, E, FPS, FRAMES, LINES, S, MIX };
export const SHOTS = CUT;

// Clip 20 (III.5 The Rout Across the Heron, second part; the full order, builder E, 2026-12-20). On the battle's one field
// (reedBattle/field.js), the test's battle at its last second (38) and from there the clip's own rout (ROUT: each man of Chu runs for the river on his own heading, speed and start; the
// coalition's foot follows at a walk):
//   - `away`: the test's dragon on a flown path (cineDragon.flight), the second volley's arrows in its hide (allyWorld STUCK), low over the levee and the Heron into the mist;
//   - `split`: the magic-vfx test's `split` lens (cineCrowdShots.turningWide, its numbers) over the breach;
//   - `off`: the horse-riding test's S14 `hurryOff2` (cineRide.getOff { quick, armed }) and its lens; `parry`: the magic-vfx test's `duel` first beat (a diagonal on an upright blade);
//   - `castoff` (B-24, 2026-12-21): Vira rowed off the spit as her host breaks: she, the drummer, the drum and the tribute in the lead boat, her two shamans in the next; from here on they are on the
//     water, ten metres of it between her and Haldor;
//   - `standard`: the arm-acting test's G6-G7 (cineGesture give, take, putDown) with the Emperor's crimson standard (reedHammer/bearers.js), set in the mud at the water's edge, a challenge across the water;
//   - `drums`, `vira`: the drumming test's S9-S12 (cineDrum humanize: full, flat, late, weak; the warden's doubt to fury) on clip 13's drummer (reedHammer/boats.js) and on Vira, beside each other in her boat;
//   - `runners`: the magic-vfx test's `runners` lens on three of Chu into the shallows; `row`: the fleet rowed away (clip20/rout.js FLEET, twenty-three boats, B-26; reedHammer/fleet.js draws them), the routed men in it;
//     every man's way is over the ground there is: up the step, off the levee's edge in a leap through the reeds' gaps, through the shallows and over a boat's side (clip20/rout.js, B-25);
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
const BREACH_Z = 6;
// Chu's men and the coalition's foot on the ground there is, and Chu's boats (B-25, B-26): clip20/rout.js, worked out once over the whole clip. One seat of the boat by the spit is kept for the man of the parry.
const RT = makeRout({ base: BASE, E, S, END, keep: { 4: [2] }, log: s => console.warn(s) });
console.log('clip20 rout', JSON.stringify(RT.boarded));
const THROWN = new Map(), thrown = m => { if (!THROWN.has(m.id)) { const p = RT.at(m.id, m.td); THROWN.set(m.id, { x: p.x + cos(p.yaw) * .55, z: p.z - sin(p.yaw) * .55, y: treadY(p.x, p.z), yaw: p.yaw + 1.2 * m.h }); } return THROWN.get(m.id); };
/** The arms and the head of a man crouched in a boat: hugging his knees, a hand on the gunwale, looking back at the bank, his head down; when another comes over the side he turns and holds out an arm to him. */
const aboardPose = (h, h2, t, help = 0) => { const k = Math.floor(h * 4), b = .05 * sin(t * (.9 + .5 * h2) + 9 * h), q = [{ armR: .75, elbowR: .9, armL: .85, elbowL: .8, headPitch: -.35, lean: .32 }, { armR: .35, elbowR: .5, armL: .95, elbowL: .5, headPitch: .06, headYaw: .5, lean: .14 }, { armR: .9, elbowR: 1.1, armL: .5, elbowL: .6, headPitch: -.1, headYaw: -.45, lean: .22 }, { armR: .6, elbowR: .7, armL: .6, elbowL: .75, headPitch: .1, lean: .08 }][k];
  return { ...q, armR: lerp(q.armR, 1.25, help), elbowR: lerp(q.elbowR, .25, help), headPitch: q.headPitch + b, headYaw: (q.headYaw ?? 0) + .2 * sin(t * .5 + 20 * h2), lean: q.lean + b * .5 + .1 * help, crouch: .86 + .1 * h2, stride: 0, guard: 0 }; };
/** 0..1: someone is coming over the side of boat i at t. */
const coming = (i, t) => { let k = 0; for (const m of RT.chu) if (m.boat === i && m.th !== undefined) k = max(k, sm(m.th - .5, m.th, t) * (1 - sm(m.th + HOP * .8, m.th + HOP + .4, t))); return k; };
const ROUT = st => { const r = RT.at(st.id, NOW); if (!r) return null; const m = r.m, b = BASE.get(st.id), chu = m.side === 'chu';
  if (r.mode === 'wait') return chu ? null : { ...b, attack: 0, blowAt: null, fighting: false };
  const gone = chu && NOW >= m.td, th = gone ? thrown(m) : null, arms = gone ? { drop: { x: th.x, z: th.z, yaw: th.yaw, u: 1 }, dropY: th.y } : {}, seat = r.mode === 'seat';
  const stride = seat ? 0 : r.mode === 'leap' ? .55 : r.mode === 'hop' ? .3 : r.mode === 'wade' || r.mode === 'land' ? .5 + .1 * m.h2 : chu ? min(1, r.sp / 3.4) : r.sp < .15 ? 0 : min(.66, .28 + .15 * r.sp);
  const cry = chu ? 0 : sm(0, .3, NOW - (E.ROAR - .12 + .8 * m.h));       // (the coalition's swords go up with the roar, no two together)
  const own = seat ? aboardPose(m.h, m.h2, NOW, m.h3 > .4 && r.aboard > .5 ? coming(m.boat, NOW) : 0) : r.mode === 'hop' ? { crouch: r.crouch, stride, lean: r.lean, armR: 1.35, armL: 1.45, elbowR: .4, elbowL: .35 } : r.mode === 'leap' ? { crouch: r.crouch, stride, lean: r.lean, armR: .5, armL: .7, elbowR: .5, elbowL: .6 } : { crouch: r.crouch, stride, ...(cry > 0 ? { armR: lerp(.5, 2.8, cry), elbowR: lerp(.5, .1, cry), headPitch: .18 * cry } : {}) };
  return { ...b, x: r.x, z: r.z, yaw: r.yaw, speed: r.sp, stride, phase: r.ph, attack: 0, guard: 0, blowAt: null, fighting: false, startle: null, crouch: 0, lean: r.lean, headYaw: 0, headPitch: 0, roll: 0, lift: 0,
    expr: chu ? (seat && m.h2 < .3 ? 'grim' : 'fear') : 'fierce', ...arms, _o: { ...own, y: r.y, ...arms }, _far: chu && abs(r.z) > 86 }; };
/** The last word on a copy (the crowd's own hook): its height on the ground, in the water or in its boat, and its limbs there; and who is not drawn: those run off the field north and south. */
const HOOK = lens => e => { if (e._o) Object.assign(e, e._o); return !!e._far || (lens ? hypot(e.x - lens.x, e.z - lens.z) < 3.2 : false); };
const hideFor = () => new Set(W.HIDE.end ?? []);
// the boats' own men: a rower in each, and those already aboard the ones that lie off
const BM = SF.createSurfacedArmy(mg, createModelArmy, { n: 72, figures: await all([1, 4].map(async k => { const f = emptyHands(await MKV('chuSwordsman', k, 'boatmen' + k)); return () => f; })), weapon: 'sword', faceSets: EXPRESSIONS, expressions: ['shock', 'angry', 'grim', 'pain'] });
const FL = makeFleet({ parent: mg, n: FLEET.length - HERO });
const COPY_BOATS = FLEET.map((_, i) => i).slice(HERO);
function fleetAt(t) {
  FL.draw(COPY_BOATS.map(i => { const b = boatAt(i, t); return { ...b, oars: oarsAt(b) }; }), t, { splashes: SPLASHES.filter(a => t >= a.t && t - a.t < 1.05), wakes: [0, 1, 2, 3].map(i => { const b = boatAt(i, t); return { ...b, oars: oarsAt(b) }; }) });
  const list = CREW.map((c, k) => { const p = crewAt(c, t), h = hash(c.seed, 71), h2 = hash(c.seed, 72), e = { key: c.key, template: k % 2, x: p.x, y: p.y, z: p.z, yaw: p.yaw, phase: 6 * h, tall: .97 + .06 * h2 };
    if (!c.rower) return { ...e, ...aboardPose(h, h2, t), expr: h2 < .35 ? 'grim' : 'fear' };
    // (the rower: his fists follow the two handles, his back goes with the pull: forward to the catch, back on the drive)
    const o = oarsAt(p.b), w = p.b.rowing ? sin(p.b.ph) : 0; return { ...e, crouch: .8, stride: 0, lean: p.b.up > .5 ? .1 : .2 - .24 * w * .8, armR: p.b.up > .5 ? .6 : .95 - .3 * w, armL: p.b.up > .5 ? .6 : .95 - .3 * w, elbowR: p.b.up > .5 ? .8 : .45 + .4 * max(0, w), elbowL: p.b.up > .5 ? .8 : .45 + .4 * max(0, w), headPitch: .05, headYaw: .1 * sin(t * .6 + 9 * h), expr: 'grim' }; });
  BM.army.draw(list); for (const m of BM.meshes) m.visible = true;
}

// ================================================================== the dragon away: up off the meadow and low over the levee and the Heron, into the mist
const DR0 = W.DP.at(W.S0.end + 3.9);
// the man of Chu the first lens runs beside (ALLIANCE_RUSH `chuLift`: inside Chu's run): the nearest to where the dragon lay, on his own rout
const LIFT_ID = (() => { let best = null; for (const [id, b] of BASE) { if (b.side !== 'chu' || (b.dead ?? 0) > 0 || b.kind === 'horse') continue; const d = hypot(b.x - (DR0.x - 3), b.z - (DR0.z + 4)); if (!best || d < best.d) best = { id, d }; } return best?.id; })();
const awayDir = () => { const w = LIFT_MAN(S.away), dx = w.x - DR0.x, dz = w.z - DR0.z, n = hypot(dx, dz) || 1; return { x: dx / n, z: dz / n }; };   // from the dragon through the running man: the lens stands behind him on that line, the dragon beyond
const awayPos = t => { const w = LIFT_MAN(t), k = clamp((t - S.away) / (CUT[1].at - S.away)), a = awayDir(); return V(w.x + a.x * (3.4 - .4 * k) - a.z * 1.0, GY + lerp(.95, .7, k), w.z + a.z * (3.4 - .4 * k) + a.x * 1.0); };
const LIFT_MAN = t => { const p = RT.at(LIFT_ID, t); return { x: p.x, z: p.z }; };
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
const HPATH = R.ridePath([[0, 50.6, 3.0, { stop: true }], [S.off - 2.9, 50.6, 3.0], [S.off - 1.0, 60, 2], [S.off - .2, 63.4, .4], [S.off + .4, 67.6, -1.55], [S.off + 1.0, 71.5, -3.35], [S.off + 1.5, 73.8, -4.45],
  [S.off + 2.0, 75.0, -5.0], [S.off + 2.5, 75.35, -5.18, { stop: true }], [END + 1, 75.35, -5.18]], { horse: H.HALDOR, groundAt: gT, phase: .3, yaw0: HY });
const HSTAND = (() => { const p = R.ridePath([[0, 63.0, 9.7, { stop: true }], [END + 1, 63.0, 9.7]], { horse: H.HALDOR, groundAt: gT, phase: .3, yaw0: HY }); return () => { H.HALDOR.visible = true; H.HALDOR.pose(p.at(clamp(NOW, p.t0, p.t1 - 1e-3))); }; })();      // (led back to the spit's south corner while he fights: from `parry` on it stands there, its hooves under it)
const ctxPose = rider => q => { const { x, z, yaw, ...rest } = q; W.ctx.pose(rider, { x, z, yaw, phase: 0, stride: 0 }, W.ctx.now, { y: gT(x, z), ...rest }); };
const MH = R.createMount(H.HALDOR, HAL, ctxPose(HAL));
const OFFQ = (() => { for (let at = S.off + .9; at < S.off + 2.6; at += FR) { try { const f = R.getOff(H.HALDOR, HAL, HPATH, { at: Math.round(at * FPS) / FPS, quick: true, armed: true, groundAt: gT, run: { speed: 3.4 } }); if (f.speed <= 5.4) return f; } catch (e) { if (!/would land at/.test(e.message)) throw e; } } return null; })();
console.log('clip20 off', OFFQ ? JSON.stringify({ at: OFFQ.at, release: OFFQ.release, drop: OFFQ.dropAt, land: OFFQ.land, speed: OFFQ.speed, spot: OFFQ.spot }) : 'none');
const T_ON_FOOT = OFFQ ? OFFQ.land + .5 : S.off + 2;
const TP = OFFQ ? OFFQ.track(T_ON_FOOT) : { x: 75, z: -6.4 };
// the parry: MAGIC_VFX `duel`'s own first beats (createDuel on Haldor and the Chu man: a diagonal on an upright blade, the two a blade's length apart, the test's kit and its lens), laid on the line to the
// water so that its first blow lands on E.CUT1; played to E.CRUN, then the Chu man runs for the boats and Haldor lowers his sword (kept in his fist, held low: H_DOWN)
const PLANT = { x: 78.35, z: -8.35 };
const [hux, huz] = unit(PLANT.x - TP.x, PLANT.z - TP.z), lux = huz, luz = -hux, HPY = yawTo(hux, huz);          // (forward, and his left)
chuMan.userData.raiderHand = 'R';
for (const f of [HAL, chuMan]) if (!f.props.weapon && f.props.sword) { const w = f.props.sword, tip = new T.Object3D(); tip.position.y = .98; w.add(tip); f.props.weapon = w; f.props.tip = tip; A.gripAtGuard?.(w); }       // (the sword kit reads fig.props.weapon and tip, as episode 1's armForKit gives them)
const HAL_BOARD = HAL.props.shield ?? null;
for (const f of [HAL, chuMan]) if (!f.props.shield) { const sh = new T.Mesh(new T.BoxGeometry(.62, .94, .06), new T.MeshLambertMaterial({ color: 0x3a3a3a })); sh.visible = false; f.handL.add(sh); f.props.shield = sh; }       // (createMoves builds all the test's acts: the board fight's too: a hidden board for whoever has none)
console.log('clip20 props', JSON.stringify({ hal: Object.keys(HAL.props), chu: Object.keys(chuMan.props) }));
const LASTK = {};
const duelPose = (fig, w, t, k) => { const y = gT(w.x, w.z); LASTK[fig.name] = { ...k }; return act(fig, { ...w, y }, t, { ...k, y }); };
const HP0 = { x: TP.x - hux * .65, z: TP.z - huz * .65 }, GYD = gT(HP0.x, HP0.z);
const mkDuel = (at, th, off) => createDuel({ id: 'parry', q: HAL, r: chuMan, at, th, acts: ['duel'], segs: [{ from: -1e9, act: 'duel', off }] }, { GY: GYD, pose: duelPose });
const PD0 = mkDuel([0, 0], 0, 0), BL0 = PD0.MV.blows[0].at, W0 = PD0.where(BL0, BL0);
const TH = atan2(W0.b.z - W0.a.z, W0.b.x - W0.a.x) - atan2(huz, hux), ct = cos(TH), sn = sin(TH);
const PD = mkDuel([HP0.x - (W0.a.x * ct + W0.a.z * sn), HP0.z - (-W0.a.x * sn + W0.a.z * ct)], TH, E.CUT1 - BL0);
const WS = PD.where(S.parry, S.parry), WE = PD.where(E.CRUN, E.CRUN), A0 = WS.a, B0 = WS.b, AE = WE.a, BE = WE.b;
console.log('clip20 duel', JSON.stringify({ BL0, off: E.CUT1 - BL0, TH, A0, B0, AE, BE, sep: hypot(BE.x - AE.x, BE.z - AE.z) }));
PD.pose(E.CRUN, E.CRUN); if (HAL_BOARD) HAL_BOARD.visible = true; const DUEL_END = { hal: upper(LASTK[HAL.name] ?? {}), chu: upper(LASTK[chuMan.name] ?? {}) };
const HS = { x: AE.x + 1.35 * hux, z: AE.z + 1.35 * huz, yaw: AE.yaw };       // (he goes three steps after the man he has thrown off, to the water's edge, and waits there for the standard)
const halWalk = route([[T_ON_FOOT, TP.x, TP.z], [max(T_ON_FOOT + .3, S.parry), A0.x, A0.z, { yaw: A0.yaw }], [E.CRUN, AE.x, AE.z, { yaw: AE.yaw }], [E.CRUN + .3, AE.x, AE.z, { yaw: AE.yaw }], [E.CRUN + 1.5, HS.x, HS.z, { yaw: HS.yaw }], [E.TAKE - .45, HS.x, HS.z, { yaw: HS.yaw }],
  [E.PLANT - .45, PLANT.x - .62 * hux - .3 * lux, PLANT.z - .62 * huz - .3 * luz, { yaw: HPY }], [END + 5, PLANT.x - .62 * hux - .3 * lux, PLANT.z - .62 * huz - .3 * luz, { yaw: HPY }]]);
const sw = (fig, body, o) => SW.armed(fig, body, { side: 'R', blade: [0, 1, 0], ...o });
const H_DOWN = sw(HAL, REST, { toward: [.3, -1, .25], extend: .9, blade: [.14, -.4, .9] });       // (the sword in his fist, low and forward as the cast's rest holds it: its point is a hand's breadth and more over the mud, B-25)
const haldorQ = t => { const k = sm(E.CRUN, E.CRUN + .35, t); return k >= 1 ? H_DOWN : A.blendPose(DUEL_END.hal, H_DOWN, k, HAL); };
// the Chu man stands watch on the spit's east side, runs in to his mark (the end of `off`), plays the duel, is thrown off it and flees (B-25): to the spit's north edge, off it in a leap, and through the
// deep water to the boat that lies nearest (rout.js boat 4), over whose side he climbs; his sword and board go in the river
const chuIn = route([[S.castoff - 1, 79.0, -2.0], [S.parry - 1.5, 79.0, -2.0], [S.parry - .05, B0.x, B0.z, { yaw: B0.yaw }]]);
const EDGE = { x: 76.75, z: -10.66, t: E.CRUN + 1.2 }, SWIM_Y = WATER - 1.5, C_T = (1.5 + Math.sqrt(1.5 * 1.5 + 2 * 9.8 * (5 - SWIM_Y))) / 9.8, C_IN = EDGE.t + (1.5 + Math.sqrt(1.5 * 1.5 + 2 * 9.8 * 2)) / 9.8;
const chuRun = route([[E.CRUN, BE.x, BE.z, { yaw: BE.yaw }], [E.CRUN + .45, BE.x + hux * .75 + lux * .3, BE.z + huz * .75 + luz * .3], [EDGE.t, EDGE.x, EDGE.z], [EDGE.t + 1, EDGE.x, EDGE.z - 4]]);
const C_WET = { x: EDGE.x - .1, z: EDGE.z - 3.6 * C_T }, C_BOAT = 4, C_SEAT = SEATS[2], C_ST = { x: FLEET[4][0] + C_SEAT[0], z: FLEET[4][1] + 1.72 }, C_UP = EDGE.t + C_T + .3 + hypot(C_ST.x - C_WET.x, C_ST.z - C_WET.z) / 1.0;
const swimY = x => lerp(BED, SWIM_Y, sm(70.5, 72.0, x));       // (the bed rises to the shallows at x 70: he finds his feet there)
const chuSwim = route([[EDGE.t + C_T, C_WET.x, C_WET.z], [EDGE.t + C_T + .3, C_WET.x, C_WET.z], [C_UP, C_ST.x, C_ST.z, { yaw: 0 }]]);
const chuQ = t => { const k = sm(E.CRUN, E.CRUN + .3, t); return k >= 1 ? { lean: .12 } : A.blendPose(DUEL_END.chu, upper({ ...A.POSES.ready, lean: .12 }), k, chuMan); };

// ================================================================== the standard: the bearer runs up beside him, holds it out, Haldor takes it in his left hand and sets it in the mud (ARM_ACTING G6-G7: side by side at arm's length, the hands meet between and ahead of them, as the test's Ilsa and Tam)
const BEARER = bearers[3];
const BP = { x: HS.x + lux * 1.45 + hux * .1, z: HS.z + luz * 1.45 + huz * .1 }, MEET = V(HS.x + lux * .72 + hux * .62, 0, HS.z + luz * .72 + huz * .62);
MEET.y = gT(MEET.x, MEET.z) + 1.3;
const bearerRun = route([[S.standard - .2, 69.2, -2.6], [E.GIVE - .55, BP.x, BP.z, { yaw: AE.yaw }], [S.viraB + .1, BP.x, BP.z, { yaw: AE.yaw }], [S.aboard, 67.2, -9.5], [S.aboard + .5, 67.2, -9.5, { yaw: EAST }], [END + 5, 67.2, -9.5, { yaw: EAST }]]);      // (his standard given, he walks back to the line)
const GB = G.perform(BEARER), GH = G.perform(HAL);
const GIVE = G.give(BEARER, { side: 'R', to: MEET, from: { arm: [.08, .92, .2] }, turn: -.3, wait: 8 });
GB.add(E.TAKE - GIVE.marks.taken * FR, GIVE);
const TAKE = G.take(HAL, { side: 'L', at: MEET, off: [0, .22, 0], carry: [-.05, -.3, .55], turn: .3, wait: 5 });
GH.add(E.TAKE - TAKE.marks.taken * FR, TAKE);
const PLANT_HAND = V(PLANT.x, gT(PLANT.x, PLANT.z) + 1.15, PLANT.z);
const PUT = G.putDown(HAL, { side: 'L', at: PLANT_HAND, from: { arm: [-.05, -.3, .55] }, lean: .15 });
GH.add(E.PLANT - PUT.marks.down * FR, PUT);
const T_LET_GO = E.PLANT + (18 - PUT.marks.down) * FR;
console.log('clip20 standard', JSON.stringify({ HS, BP, MEET, PLANT, letGo: T_LET_GO, giveAt: E.TAKE - GIVE.marks.taken * FR }));
let stdFixed = null;
const stdAt = t => { STD.visible = true; const gyP = gT(PLANT.x, PLANT.z);
  if (t >= T_LET_GO && stdFixed) { STD.position.copy(stdFixed); return; }
  const hand = t < E.TAKE ? BEARER.handR : HAL.handL; hand.updateMatrixWorld(true); const p = hand.getWorldPosition(V(0, 0, 0));
  p.y = max(p.y - STD_GRIP, gyP + STD_FOOT - .42); STD.position.copy(p);
  if (t >= T_LET_GO - FR) stdFixed = V(PLANT.x, max(p.y, gyP + STD_FOOT - .42), PLANT.z); };
const STD_PLANTED = () => V(PLANT.x, gT(PLANT.x, PLANT.z) + STD_FOOT - .42, PLANT.z);

// ================================================================== the boats: halted, the drum failing, pushed off and rowed away (reedHammer/boats.js)
// (he is at the oars while Vira is rowed off the spit, at his drum from 9.4 s, his boat lying still off the spit; at the oars again from `runners` on)
const STROKES = [...Array(Math.floor((FALTER[0].t - .05) / .5))].map((_, k) => ({ t: .45 + .5 * k, hand: 'R', power: 1, bpm: 120 })).filter(x => x.t > 9.4 && x.t < FALTER[0].t - .3)
  .concat(FALTER.map(x => ({ t: x.t, hand: 'R', power: x.power, bpm: 120 })));
place(false);
const drumPlay = makeDrummer(BOATS, mg, STROKES);
const [b0] = BOATS.boats, LOCK = [-.3, -.12, -.12, -.12];     // (the oarlocks: a hand's breadth from amidships, so that a man at the oars has room; in Vira's boat a little further from the drum)
BOATS.boats.forEach((b, i) => { for (const o of [b.bm.leftOar, b.bm.rightOar]) o.position.z = LOCK[i] / 2.5; });
for (const b of BOATS.boats) for (const o of b.g.children) if (Math.abs(Math.abs(o.position.x) - 2.3) < .02) { o.position.x *= 2.16 / 2.3; if (o.isMesh) { o.scale.y = .8; o.position.y = .72; } }       // (the lanterns' posts stand on the hull's ends, not in the water before them)
/** One of clip 13's four boats on its place (rout.js FLEET 0-3), its oars as rout.js oarsAt has them (sw: the handle toward +x, the way the boat goes; tilt: the blade down to the water, or stood up out of the way). */
function heroBoat(i, t) { const b = BOATS.boats[i], st = boatAt(i, t), o = oarsAt(st, i ? .5 : .42);
  b.g.position.set(st.x, st.y, st.z); b.g.rotation.order = 'YXZ'; b.g.rotation.set(st.roll, st.yaw, st.pitch); b.g.visible = true;
  for (const [oar, sg] of [[b.bm.leftOar, -1], [b.bm.rightOar, 1]]) oar.rotation.set(0, sg * Math.asin(clamp(.6 * sin(o.sw), -1, 1)), -sg * o.tilt);
  return { b, st, o }; }
const CROUCH = A.addPose(REST, { lean: .17, spine: .1, headPitch: .16, hips: [0, -.02, .46] }), ROWSIT = A.addPose(REST, { hips: [0, -.03, .42], headPitch: .1 });
/** A full figure at the oars: low on his thwart, his two fists on the handles, his body going with them. at: [x, z, yaw] in the boat; he faces the way his yaw says. */
function rowFigure(f, B_, t, [x, z, yaw], y = DECK) { const { b, st, o } = B_, face = -sin(yaw), k = st.rowing ? sin(st.ph) * face : 0, body = A.addPose(ROWSIT, { lean: .1 + .2 * k, spine: .05 * k, headPitch: .1 * k });
  f.visible = true; if (f.parent !== b.g) b.g.add(f); const w = { phase: 0, stride: 0, x, z, yaw, y }; act(f, w, t, { ...body, y }); f.updateMatrixWorld(true); b.g.updateMatrixWorld(true);
  const ht = f.height ?? 2.125, out = { ...body }, right = -sin(yaw) > 0 ? b.bm.leftOar : b.bm.rightOar, left = right === b.bm.leftOar ? b.bm.rightOar : b.bm.leftOar;       // (leftOar is on +z)
  if (st.up < .5) for (const [side, oar] of [['L', left], ['R', right]]) { const p = f.worldToLocal(oar.userData.grip.getWorldPosition(new T.Vector3())); Object.assign(out, A.reach(f, out, { side, at: [p.x / ht, p.y / ht, -p.z / ht], blade: null })); }
  act(f, w, t, { ...out, y }); }
const idleCrew = BOATS.crew.map((_, i) => live(70 + i, REST, .03)), MALLET = () => BOATS.drummer.props?.stickR;
// who is in which: Vira, the drummer, the drum and the tribute in the lead boat; her two shamans and a boatman in the next; a boatman in the runners' boat; a boatman and three men in the fourth
const RIDERS = [[BOATS.crew[1], 0], [BOATS.crew[3], 1], [BOATS.crew[5], 3]];
function boatsAt(t) {
  const H4 = [0, 1, 2, 3].map(i => heroBoat(i, t)); mg.updateMatrixWorld(true); fleetAt(t);
  rowFigure(BOATS.crew[0], H4[1], t, ROWER); rowFigure(BOATS.crew[2], H4[2], t, ROWER); rowFigure(BOATS.crew[4], H4[3], t, ROWER);
  for (const [f, k] of RIDERS) { const g = H4[3].b.g, [x, z, yaw] = SEATS[k]; f.visible = true; if (f.parent !== g) g.add(f); act(f, { x, z, yaw, y: DECK }, t, { ...CROUCH, headYaw: .3 * sin(t * .5 + k), y: DECK }); }
  const d = BOATS.drummer, rows = t < 8.95 || t >= S.runners, m = MALLET(); d.visible = true; if (m) m.visible = !rows;
  if (rows) rowFigure(d, H4[0], t, [-.95, 0, -PI / 2], .3); else drumPlay(t);
  viraInBoat(t);
}

// ================================================================== Vira in the lead boat, at the end nearer the bank, looking back at it (B-24: ten metres of deep water between her and Haldor); her two shamans in the next boat
const VYAW = yawTo(-.75, .66), VI = { x: -1.75, z: -.45 };       // (her mark in the boat's own frame; she faces the spit and the bank from there)
const HALD = () => headOf(HAL), BANKMEN = V(63, 5.4, -23);
const viraIdle = live(83, REST, .02), shIdle = [live(84, REST, .03), live(85, REST, .03)], SH_IN = [[-1.55, .1, yawTo(-1, .35)], [1.5, -.05, yawTo(-1, .7)]];
function viraInBoat(t) { const b = b0.g, bb = BOATS.boats[1].g; VIRA.visible = true; if (VIRA.parent !== b) b.add(VIRA);
  const sway = .03 * sin(t * 1.05 + .4), roll = .025 * sin(t * .92 + 1.0);                                       // (she gives with the boat: her weight against its rock)
  act(VIRA, { x: VI.x, z: VI.z, yaw: VYAW, y: DECK }, t, { ...A.addPose(viraIdle(t), { lean: sway, tilt: roll }), y: DECK });
  SHAM.forEach((f, k) => { const [x, z, yaw] = SH_IN[k]; f.visible = true; if (f.parent !== bb) bb.add(f); act(f, { x, z, yaw, y: DECK }, t, { ...A.addPose(shIdle[k](t), { lean: .025 * sin(t * 1.1 + k), tilt: .02 * sin(t * .9 + 2 * k) }), y: DECK }); }); }
const backToGroup = f => { if (f.parent !== mg) { mg.add(f); } };

// ================================================================== three of Chu into the shallows (MAGIC_VFX `runners`: each his own start, speed and way) and over the lead boat's side (B-11: "scramble aboard" is seen)
// B-25: over the levee, off its edge through a gap in the reeds (no cane stands on z -22.9..-21.1 and -19.9..-18.1), down into a metre of water with a splash, through it, and over the side of the boat
// that lies there (rout.js boat 2, its own bed under it): never through the spit, whose side is seven metres off
const RB = 2, R_SEAT = [2, 0, 1], R_LANE = [-22.35, -19.2, -21.75], R_UP = [2.0, 2.45, 2.15], R_V = [4.7, 4.9, 4.6];           // each one's seat, his gap, when he is at the boat's side (from S.runners), how fast he comes over the levee
const RUNS = runners.map((f, k) => { const seat = SEATS[R_SEAT[k]], tb = S.runners + R_UP[k], bx = FLEET[RB][0] + seat[0], bz = FLEET[RB][1] + 1.66, xl = LEAP.x + R_V[k] * LEAP.T, zl = R_LANE[k], d = hypot(bx - xl, bz - zl);
  const tl = tb - (d / 2.75 + .32), t0 = tl - LEAP.T;      // (down in the water .32 s before he is under way again)
  const land = route([[t0 - 3.2, LEAP.x - R_V[k] * 3.2, zl - 4.5 * (k === 1 ? -.6 : -.3)], [t0 - 1.2, LEAP.x - R_V[k] * 1.2, zl], [t0, LEAP.x, zl], [t0 + 1, LEAP.x + R_V[k], zl]], { leg: f, turnTime: .4 });
  const wade = route([[tl, xl, zl, { yaw: -PI / 2 }], [tl + .32, xl + .15, zl], [tb, bx, bz], [tb + .01, bx, bz, { yaw: 0 }], [END + 5, bx, bz, { yaw: 0 }]], { leg: f, turnTime: .25, accel: .3 });
  return { k, seat, tb, bx, bz, xl, zl, tl, t0, land, wade }; });
console.log('clip20 runners', JSON.stringify(RUNS.map(q => ({ edge: +q.t0.toFixed(2), lands: +q.tl.toFixed(2), atBoat: +q.tb.toFixed(2), aboard: +(q.tb + HOP).toFixed(2), x: +q.bx.toFixed(2) }))));
const AIR = A.addPose(REST, { lean: .16, spine: .06, hips: [0, .02, .3] }), LANDED = A.addPose(REST, { lean: .28, spine: .12, hips: [0, 0, .34] }), WADING = A.addPose(REST, { lean: .08, spine: .02, headPitch: .06 }), CLIMB = A.addPose(REST, { lean: .34, spine: .14, hips: [0, .02, .44] });
/** Where runner k is: { p (x, z, yaw, phase, stride), y, q (pose), seat } */
function runnerAt(k, t) { const u = RUNS[k];
  if (t < u.t0) { const p = u.land(t); return { p, y: 5, q: A.addPose(REST, { lean: .22 }) }; }
  if (t < u.tl) { const a = t - u.t0, h = a / LEAP.T, last = u.land(u.t0 - .01); return { p: { ...last, x: LEAP.x + R_V[k] * a, z: u.zl, yaw: -PI / 2, speed: 0, stride: .5 * (1 - h) }, y: leapY(a), q: A.blendPose(upper(A.addPose(REST, { lean: .22 })), upper(AIR), sm(0, .35, h), runners[k]), air: h }; }
  if (t < u.tb) { const p = u.wade(t), d = t - u.tl; return { p, y: BED, q: d < .5 ? A.blendPose(upper(LANDED), upper(WADING), sm(.08, .5, d), runners[k]) : WADING, low: 1 - sm(.08, .5, d) }; }
  const b = boatAt(RB, t), s = seatIn(b, u.seat), h = clamp((t - u.tb) / HOP); if (h >= 1) return { p: { x: s.x, z: s.z, yaw: s.yaw, phase: 0, stride: 0 }, y: s.y, q: CROUCH, seat: true };
  const c = hopAt(h, BED, s.y), w0 = u.wade(u.tb), turn = sm(.8, 1, h), yaw = atan2(sin(s.yaw), cos(s.yaw)) * turn;
  return { p: { x: lerp(u.bx, s.x, c.across), z: lerp(u.bz, s.z, c.across), yaw, phase: w0.phase ?? 0, stride: 0 }, y: c.y, q: h < .8 ? A.blendPose(upper(WADING), upper(CLIMB), sm(0, .3, h), runners[k]) : A.blendPose(upper(CLIMB), upper(CROUCH), turn, runners[k]) }; }
const runnerPose = (k, t) => { const f = runners[k], r = runnerAt(k, t); f.visible = true; backToGroup(f); act(f, { ...r.p, y: r.y }, t, { ...r.q, y: r.y }); };
// every splash of the clip: the routed men's and the three runners' feet and landings, the fleeing man's plunge (drawn by reedHammer/fleet.js, a pure function of t)
const SPLASHES = [...RT.splashes, { t: C_IN, x: C_WET.x, z: C_WET.z + .5, big: 1 }, ...RUNS.flatMap(u => { const out = [{ t: u.tl, x: u.xl, z: u.zl, big: 1 }]; for (let a = u.tl + .4; a < u.tb; a += .24) { const p = u.wade(a); out.push({ t: a, x: p.x, z: p.z, big: 0 }); } return out; })].sort((a, b) => a.t - b.t);

// ================================================================== Bors over the man he put down (MAGIC_VFX `last`): he lowers the sword and looks across the field
const BO = { x: 7.2, z: 49.6 }, FALL = { x: 8.75, z: 49.95 };       // (where clip 19 leaves him, over his man)
const B_GUARD = sw(bors, A.addPose(A.POSES.ready, { lean: .04 }), { toward: [.15, .45, 1], extend: .55, blade: [-.1, 1, .2] });
const B_LOW = sw(bors, A.addPose(REST, { headPitch: .04 }), { toward: [.3, -1, .25], extend: .9, blade: [.14, -.4, .9] });
const borsAct = A.act(bors, { base: B_GUARD, beats: [{ name: 'the sword comes down', at: S.last + .45, wind: B_GUARD, hit: B_LOW, anticipation: 4, top: 0, strike: 12, hold: 60, settle: 12, then: B_LOW }], leads: { ...A.LEAD, fore: .6, wrist: .6 }, life: t => ({ headRoll: .02 * sin(t * 1.3), keepIn: true }) });
const FALLEN_Q = (() => { try { const c = A.collapse(fallen, { at: -5, kind: 'back', mark: { x: FALL.x, z: FALL.z, yaw: yawTo(-1, 0) }, ground: gT(FALL.x, FALL.z), stay: true }); return t => c(t + 30); } catch (e) { console.error('clip20 fallen', e.message); return () => ({}); } })();

// ================================================================== the roar: the coalition's front rank on the spit, each man's sword at the sky on a straight arm, each in his own time (BODY_ACTING S7's salute, ARM_ACTING G21's stagger), at two and three depths
const RANK_X = [69.0, 71.9, 70.4, 68.6, 72.6, 70.0, 71.3, 68.9, 72.2, 70.6], RANK_Z = [-5.4, -3.4, -1.6, .2, 1.8, 3.2, 4.4, 5.9, 7.2, 8.6];
const RANK_AT = rank.map((f, i) => ({ x: RANK_X[i] + .25 * (hash(i, 21) - .5), z: RANK_Z[i] + .3 * hash(i, 22), yaw: EAST + .3 * (hash(i, 23) - .5) }));
const SKY_WIND = f => A.carryArm(f, A.addPose(A.POSES.cheerWind, { hips: [0, 0, .04] }), { toward: [.35, -1, -.12], extend: .9, blade: [.3, -.42, .86] });
const SKY_HIT = f => ({ ...A.pointArm(f, A.POSES.cheer, [.1, 1, .08], { via: 'front' }), ...A.reach(f, A.POSES.cheer, { side: 'L', toward: [-.8, -.55, -.25], extend: .985, blade: null }) });
const SALUTE = rank.map((f, i) => { const low = A.idle(130 + i, { base: A.carryArm(f, A.POSES.restStand, A.REACHES.restStand.R), kinds: ['glance', 'shiftFoot'], period: 1.7 }), hit = SKY_HIT(f);
  return A.act(f, { base: low, beats: [{ name: 'the sword at the sky', at: E.ROAR - .15 + .55 * hash(i, 24), wind: SKY_WIND(f), hit, anticipation: 5, top: 0, strike: 6, hold: 170, settle: 6, over: .04, give: .2, then: hit }],
    leads: { ...A.LEAD, armL: -5, elbowL: -5, elbowR: 2.5 }, life: t => ({ headYaw: .05 * sin(t * 2.3 + i), spine: -.02 * sin(t * 3.1 + i) }) }); });
const BANK_BEAR = [[66.8, -4.2], [66.6, -.9], [66.9, 2.4], [66.5, 5.7], [66.8, 9.0]];      // (none of the cloths before Vira's boat in `roarB`)

// ================================================================== the director: each shot draws its own
const shotOf = t => CUT.findLast(c => t >= c.at - 1e-6) ?? CUT[0];
function hideMine() { for (const f of MINE) f.visible = false; STD.visible = false; for (const b of [...BOATS.boats, ...BOATS.FAR]) b.g.visible = false; BOATS.drum.visible = true; FL.hide(); BM.army.hide(); for (const m of BM.meshes) m.visible = false; }
function battle(sh, t, o = {}) {
  const lensAt = sh.id === 'away' ? awayPos(t) : null;      // (ALLIANCE_RUSH chuLift's lensClear 2.2: nobody of the host stands within 3 m of the lens inside the run)
  W.drawAt('end', S_BATTLE, W.TT.end + (S_BATTLE - W.S0.end), { alter: ROUT, hide: hideFor(sh), ...o, drop: e => HOOK(lensAt)(e) || !!o.drop?.(e) });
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
  if (t >= S.parry) HSTAND(); else H.HALDOR.pose?.({ ...HPATH.at(clamp(t, HPATH.t0, HPATH.t1 - 1e-3)) });
  if (t >= S.parry && t < E.CRUN) { PD.pose(t, t); if (HAL_BOARD) HAL_BOARD.visible = true; return; }                       // (the test's duel poses both men)
  const p = halWalk(t), y = gT(p.x, p.z), mark = { x: p.x, z: p.z, yaw: p.yaw, y };
  let q2 = { ...(t < S.parry ? H_DOWN : haldorQ(t)), y };
  if (t >= S.standard - .5) q2 = GH.pose(t, mark, q2);
  act(HAL, { ...mark, phase: p.phase ?? 0, stride: p.stride ?? 0 }, t, q2);
};
function chuPose(t) { if (t < S.castoff) return; chuMan.visible = true; backToGroup(chuMan); const wet = t >= C_IN; for (const k of ['weapon', 'sword', 'shield']) if (chuMan.props[k] && t >= E.CRUN) chuMan.props[k].visible = !wet; if (t < E.CRUN) for (const k of ['weapon', 'sword', 'shield']) if (chuMan.props[k]) chuMan.props[k].visible = true;
  if (t < S.parry) { const p = chuIn(t), y = gT(p.x, p.z); act(chuMan, p, t, { ...upper(A.POSES.ready), y }); return; }
  if (t < E.CRUN) return;                                                              // (the test's duel poses him)
  if (t < EDGE.t) { const p = chuRun(t), y = gT(p.x, p.z); act(chuMan, p, t, { ...chuQ(t), y }); return; }
  if (t < EDGE.t + C_T) { const a = t - EDGE.t, p = chuRun(EDGE.t - .01), y = 5 + 1.5 * a - 4.9 * a * a; act(chuMan, { ...p, x: EDGE.x - .1 * a / C_T, z: EDGE.z - 3.6 * a, yaw: 0, stride: .5 * (1 - a / C_T), speed: 0 }, t, { ...upper(AIR), y }); return; }
  if (t < C_UP) { const p = chuSwim(t), w = sm(70.5, 72.0, p.x), y = swimY(p.x) + .06 * w * sin(t * 3.1); act(chuMan, { ...p, stride: (p.stride ?? 0) * (1 - .5 * w) }, t, { lean: .14 + .28 * w, headPitch: .3 * w, y }); return; }
  const b = boatAt(C_BOAT, t), s = seatIn(b, C_SEAT), h = clamp((t - C_UP) / 1.0), c = hopAt(h, BED, s.y);
  act(chuMan, { x: lerp(C_ST.x, s.x, c.across), z: lerp(C_ST.z, s.z, c.across), yaw: atan2(sin(s.yaw), cos(s.yaw)) * sm(.8, 1, h), phase: 0, stride: 0, y: c.y }, t, { ...(h < 1 ? A.blendPose(upper(CLIMB), upper(CROUCH), sm(.7, 1, h), chuMan) : CROUCH), y: c.y }); }
/** The bearer who brings the standard: from `standard` on he stands where he gave it up. */
function bearerPose(t) { BEARER.visible = true; const p = bearerRun(t), y = gT(p.x, p.z), mark = { x: p.x, z: p.z, yaw: p.yaw, y }, base = t < E.TAKE - GIVE.marks.taken * FR ? { ...REST, ...BR.UPS[3] } : REST;
  act(BEARER, { ...mark, phase: p.phase ?? 0, stride: p.stride ?? 0 }, t, GB.pose(t, mark, { ...base, y })); }
const planted = () => { STD.visible = true; STD.position.copy(stdFixed ?? STD_PLANTED()); };
function waterline(sh, t) { battle(sh, t); boatsAt(t); halPose(t); chuPose(t); if (t >= S.standard - .4) { bearerPose(t); stdAt(t); } }
// from the standard in the mud to the last oar: everyone where he is, whatever the lens looks at (Haldor and the bearer by the standard, the man in the river, the three on their way)
function riverShot(sh, t) { battle(sh, t); boatsAt(t); halPose(t); chuPose(t); bearerPose(t); planted(); if (t > RUNS[0].t0 - 3) runners.forEach((f, k) => { if (t > RUNS[k].t0 - 3.1) runnerPose(k, t); }); }
function lastShot(sh, t) { battle(sh, t, { drop: e => hypot(e.x - BO.x, e.z - BO.z) < 8 });
  { bors.visible = true; act(bors, { x: BO.x, z: BO.z, yaw: EAST, y: gT(BO.x, BO.z) }, t, { ...borsAct(t), y: gT(BO.x, BO.z) }); }
  fallen.visible = true; const q = FALLEN_Q(t); act(fallen, { x: q.x ?? FALL.x, z: q.z ?? FALL.z, yaw: q.yaw ?? yawTo(-1, 0), y: gT(FALL.x, FALL.z) }, t, { ...q, y: (q.y ?? gT(FALL.x, FALL.z)) + .08 }); }
function roarShot(sh, t) { battle(sh, t); boatsAt(t); chuPose(t); runners.forEach((f, k) => runnerPose(k, t)); planted();
  bearerPose(t);
  HAL.visible = true; HSTAND();
  { const p = halWalk(END), y = gT(p.x, p.z); act(HAL, { x: p.x, z: p.z, yaw: EAST, y }, t, { ...H_DOWN, y }); }
  rank.forEach((f, i) => { const m = RANK_AT[i], y = gT(m.x, m.z), mark = { x: m.x, z: m.z, yaw: m.yaw, y }; f.visible = true; act(f, mark, t, { ...SALUTE[i](t), y }); });
  BAN.forEach((b, k) => { const f = bearers[b], [x, z] = BANK_BEAR[k], y = gT(x, z); f.visible = true; act(f, { x, z, yaw: EAST, y }, t, { ...BR.idles[b](t), ...BR.UPS[b], y }); });
}

// ================================================================== faces
const actors = { haldor: HAL, vira: VIRA, bors, chuParry: chuMan, drummer: BOATS.drummer, sh1: SHAM[0], sh2: SHAM[1], ...Object.fromEntries([...runners, ...rank, BEARER].map(f => [f.name, f])) }, NAMES = Object.keys(actors).filter(n => actors[n]);
const river = V(100, WATER + 2, -10), field = V(10, GY + 2, 8), stdTop = () => V(PLANT.x, gT(PLANT.x, PLANT.z) + 3.2, PLANT.z), toDrum = () => headOf(BOATS.drummer), toSkin = () => BOATS.drum.getWorldPosition(V(0, 0, 0)).add(V(2.4, .9, -.9)), toPlant = () => V(PLANT.x, gT(PLANT.x, PLANT.z) + 1.5, PLANT.z);
const SHOUTS = ['shout', 'joy', 'shout', 'fury', 'shout', 'joy', 'shout', 'fury', 'shout', 'joy'], SHAMT = [1, .8, 1, .9, 1, .85, 1, .95, 1, .8];
const face = faceScript({ cast: actors, duration: END, cuts: CUT.slice(1).map(s => s.at),
  opening: { haldor: 'fury', vira: 'contempt', sh1: 'resolve', sh2: 'resolve', bors: 'resolve', chuParry: 'fury', drummer: 'resolve', ...Object.fromEntries(runners.map(f => [f.name, 'fear'])), ...Object.fromEntries(rank.map(f => [f.name, 'joy'])), [BEARER.name]: 'resolve' },
  beats: [{ t: E.THROW, who: 'chuParry', emotion: 'fear', amount: 1, snap: true }, { t: S.standard + .2, who: 'haldor', emotion: 'resolve', amount: .9 },
    // Vira is rowed off as her host breaks (B-24); from the water she and her shamans watch the hero: the standard is taken, it goes into the mud at the water's edge (the cause of `vira`)
    { t: S.castoff - .1, who: 'vira', emotion: 'alarm', amount: .75, look: BANKMEN }, { t: E.CUT1 + .05, who: 'vira', emotion: 'alarm', amount: .8, look: HALD }, { t: E.CUT1 + .1, who: 'sh1', emotion: 'fear', amount: .9, look: HALD }, { t: E.CUT1 + .15, who: 'sh2', emotion: 'alarm', amount: .9, look: HALD },
    { t: E.TAKE, who: 'vira', emotion: 'contempt', amount: .7, look: toPlant }, { t: E.PLANT, who: 'sh1', emotion: 'fear', amount: 1, look: toPlant }, { t: E.PLANT + .1, who: 'sh2', emotion: 'surprise', amount: .9, look: toPlant },
    { t: E.DOUBT, who: 'vira', emotion: 'doubt', amount: 1, look: stdTop },
    { t: E.FLAT + .1, who: 'drummer', emotion: 'doubt', amount: .8, look: toDrum }, { t: E.WEAK + .1, who: 'drummer', emotion: 'fear', amount: .8, look: toSkin }, { t: E.LATE + .12, who: 'drummer', emotion: 'pain', amount: .8, look: toSkin }, { t: E.LATE + .4, who: 'drummer', emotion: 'groggy', amount: .7, look: toSkin },
    { t: S.drums + .15, who: 'drummer', emotion: 'shout', amount: .9, snap: true }, { t: S.drums + .65, who: 'drummer', emotion: 'shout', amount: 1 },
    { t: E.V - .05, who: 'vira', emotion: 'fury', amount: 1, snap: true, look: BANKMEN },
    { t: S.viraB - .1, who: 'vira', emotion: 'fury', amount: 1, look: BANKMEN },      // (B-24: called over the water to the men on the bank; the lens is on that side of her)
    { t: S.last, who: 'bors', emotion: 'resolve', amount: .9, look: () => headOf(fallen, 0) }, { t: S.last + .9, who: 'bors', emotion: 'calm', amount: .9, look: river }].sort((a, b) => a.t - b.t),
  lines: [{ ...LINES[0], emotion: 'fury', amount: 1, after: 'fury' }, ...rank.map((f, i) => ({ ...LINES[1], who: f.name, emotion: SHOUTS[i], amount: SHAMT[i], after: 'joy' }))] });

// a blade's point (and a board's edge) stays over the ground its man stands on: turned in his fist (lifted on his arm) by what it would go in, frame by frame, and put back before the next (B-25)
const TURNED = [], GV = V(0, 0, 0);
const lowestOf = o => { let low = null; o.traverse(m => { if (!m.isMesh || !m.visible) return; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { GV.set(x, y, z).applyMatrix4(m.matrixWorld); if (!low || GV.y < low.y) low = GV.clone(); } }); return low; };
function overGround(f, gy) { const w = f.props?.weapon ?? f.props?.sword, sh = f.props?.shield, pq = new T.Quaternion(), q = new T.Quaternion(); f.updateMatrixWorld(true);
  if (w?.visible) for (let k = 0; k < 12; k++) { const low = lowestOf(w); if (!low || low.y >= gy + .015) break; const at = w.getWorldPosition(V(0, 0, 0)), d = low.sub(at), L = d.length(), hy = min(gy + .03 - at.y, L * .98), n = hypot(d.x, d.z) || 1, h = Math.sqrt(max(0, L * L - hy * hy));
    if (!k) TURNED.push([w, w.quaternion.clone(), w.position.clone()]); q.setFromUnitVectors(d.clone().normalize(), V(d.x / n * h, hy, d.z / n * h).normalize()); w.parent.getWorldQuaternion(pq); w.quaternion.premultiply(pq).premultiply(q).premultiply(pq.clone().invert()); w.updateMatrixWorld(true); }
  if (sh?.visible) { const low = lowestOf(sh); if (low && low.y < gy + .015) { TURNED.push([sh, sh.quaternion.clone(), sh.position.clone()]); const s = sh.parent.getWorldScale(V(0, 0, 0)); sh.parent.getWorldQuaternion(pq); sh.position.add(V(0, gy + .03 - low.y, 0).applyQuaternion(pq.invert()).divide(s)); sh.updateMatrixWorld(true); } } }
const POSED = { t: -1 };
const FACED = [...W.cast, ...MINE];
const directors = { battle: t => { NOW = t; const sh = shotOf(t);
  place(false); for (const [o, q, p] of TURNED.splice(0).reverse()) { o.quaternion.copy(q); o.position.copy(p); }
  try {
    hideMine(); for (const f of [VIRA, ...SHAM, ...runners]) backToGroup(f);
    if (sh.id === 'away' || sh.id === 'follow' || sh.id === 'split') { battle(sh, t); boatsAt(t); }
    else if (['castoff', 'off', 'parry', 'standard'].includes(sh.id)) waterline(sh, t);
    else if (['drums', 'vira', 'viraStd', 'viraB', 'runners', 'aboard', 'row'].includes(sh.id)) riverShot(sh, t);
    else if (sh.id === 'last') lastShot(sh, t);
    else roarShot(sh, t);
    for (const f of [HAL, bors, chuMan, fallen, ...rank]) if (f.visible && !(f === HAL && t < T_ON_FOOT) && !(f === chuMan && t >= EDGE.t)) { const p = f.position; overGround(f, gT(p.x, p.z)); }
    for (const f of MINE) if (f.visible) f.updateMatrixWorld(true);
    face.apply(t, NAMES.filter(n => actors[n]?.visible), { headShare: .45 });
  } finally { place(true); }
  keepFaceSteps(FACED);   // (2026-12-24: last, after the layers' watch and the faces: a face's pieces before its skin, the hair before the head: faceSteps.js)
  POSED.t = t;
} };
const poseAt = t => { if (POSED.t !== t) directors.battle(t); mg.updateMatrixWorld(true); };
const reset = t => { NOW = t; place(false); try { W.reset(); } finally { place(true); } };

// ================================================================== the lenses (the group's frame; each through the group's offset)
const u = (t, id) => { const i = CUT.findIndex(c => c.id === id); return clamp((t - CUT[i].at) / ((CUT[i + 1]?.at ?? END) - CUT[i].at)); };
const wp = o => o.getWorldPosition(V(0, 0, 0));
const drumGeo = () => { const d = BOATS.drum.getWorldPosition(V(0, 0, 0)), p = BOATS.drummer.getWorldPosition(V(0, 0, 0)), f = V(d.x - p.x, 0, d.z - p.z).normalize(); return { d, f, r: V().crossVectors(f, V(0, 1, 0)), skin: DR.drumHead(BOATS.drum).C }; };
// DRUMMING S9-S11 as clip 13 flies them: three-quarter from the front (the drum between the lens and the drummer), the skin as sharp as his face, in on him
const drumLens = (from, { aside = 1.7, rate = .03, arc = -2, dist = 4.1, fov = 34 } = {}) => t => { const g = drumGeo(), h = headOf(BOATS.drummer), m = h.clone().add(g.skin).multiplyScalar(.5),
  base = pushIn(() => ({ pos: m.clone().addScaledVector(g.f, dist).addScaledVector(g.r, aside).add(V(0, .1, 0)), look: m.clone().add(V(0, .05, 0)), fov, roll: 0 }), { from, rate, arc })(t);
  return CS.fewSharp(base, [h, g.skin], { behind: 3.6, soft: 2.5, share: .18 }); };
// DRUMMING S12: in on her face from the side she looks to, the whole head in the frame (the lens aims at her head, not at a height)
const viraLens = (from, { ahead = 1.0, aside = 1.2, fov = 25, rate = .05, arc = 0, pan = 0 } = {}) => t => { const hv = headOf(VIRA, .22), fx = -sin(VYAW), fz = -cos(VYAW), rx = cos(VYAW), rz = -sin(VYAW);
  const base = pushIn(() => ({ pos: V(hv.x + fx * ahead + rx * aside, hv.y + .02, hv.z + fz * ahead + rz * aside), look: hv.clone().add(V(-pan * (fz * ahead + rz * aside), .16, pan * (fx * ahead + rx * aside))), fov, roll: 0 }), { from, rate, arc })(t);      // (pan: she stands that much right of the middle; the look .16 above her head's centre: the hat's brim is in the frame)
  return few(base, [VIRA], 6, .8); };
const OWN = {
  // ALLIANCE_RUSH `chuLift`: low inside Chu's run, tilted, a man of Chu running before the lens, the dragon taking wing behind him
  away: t => { const s = t - S.away, k = clamp(s / (CUT[1].at - S.away)), d = W.dragon.visible ? wp(W.dragon) : V(DR0.x, GY + 3, DR0.z), up = sm(.2, 1.1, s), w = LIFT_MAN(t);
    return cam([awayPos(t).x, awayPos(t).y, awayPos(t).z], [lerp(w.x, d.x, .55 + .3 * up), lerp(GY + 1.9, d.y + .6, .3 + .5 * up), lerp(w.z, d.z, .55 + .3 * up)], 46, lerp(-5, -11, k)); },
  // CAMERA_SHOTS S21: the lens travels with what flies (arrowCam, `side`): the dragon labouring away east, the levee and the Heron ahead
  follow: t => { const f = arrowCam(() => { const d = W.dragon.visible ? wp(W.dragon) : V(DR0.x + 30, GY + 10, DR0.z); return d; }, () => V(1, .12, -.25), { mode: 'side', dist: 17, up: 2.5, fov: 46 })(t);
    return { ...f, look: f.look.clone().add(V(6, -.6, -1.4)), roll: 0 }; },
  // MAGIC_VFX `split` on the test's own numbers: its turningWide over the breach
  split: (() => { const w = CS.turningWide({ at: S.split, len: 2.7, /* (the test's own length: `castoff` cuts in on it) */ centre: [26, GY, BREACH_Z + 2], az: [97, 83], r: [60, 55], h: [27, 24], fov: 40, roll: [-2, 2], drift: [-8, 0] }); return t => CS.deepLens(w(t), V(22, GY + 1, BREACH_Z + 2), 6); })(),
  // B-24: Vira rowed off: from the spit's north edge, over the mud and the water that opens between it and her (CAMERA_SHOTS S1 `pushIn`, slow)
  castoff: t => { const h = headOf(VIRA, .1); return few(pushIn(() => cam([78.7, 6.4, -7.2], [lerp(h.x, b0.g.position.x, .3), h.y - .55, h.z], 31), { from: S.castoff, rate: .02 })(t), [VIRA], 7, .8); },
  // HORSE_RIDING S14 `hurryOff2`: beside the horse on the side he gets off, following him down and on
  off: t => { const st = HPATH.at(clamp(t, HPATH.t0, HPATH.t1 - 1e-3)), px = -.423, pz = -.906, h = gT(st.x, st.z), hx = HAL.visible ? wp(HAL) : V(st.x, h, st.z), k = sm(S.off + 1.4, S.off + 2.6, t), up = 1 - sm(S.off + 1.1, S.off + 2.1, t);      // (up: while he is in the saddle his helmet and his sword are in the picture)
    const lx = lerp(st.x, hx.x, k), lz = lerp(st.z, hx.z, k);
    return few(cam([lx + px * 7.2 - .9, h + 1.7, lz + pz * 7.2], [lx + .3, h + 1.55 + .5 * up, lz], 40 + 4 * up), [HAL], 6, .8); },
  // MAGIC_VFX `duel`: the test's own lens (PD.cam('clashA'): the two in profile, low at the side), on the field
  parry: t => { const c = PD.cam('clashA')(t, u(t, 'parry'), t); return few(c, [HAL, chuMan], 6, .8); },
  // the hand-over and the planting from the spit's south side: Haldor at the water's edge on the left, Vira's boat across the water on the right, the whole pole and the cloth between them in the picture (B-24)
  standard: t => { const k = sm(E.TAKE - .2, E.PLANT, t); return few(cam([79.0, 6.75, -.35 - .25 * k], [lerp(79.05, 79.85, k), 7.4, -9.2], 50), [HAL, VIRA], 9, .8); },
  // DRUMMING S9-S11
  drums: drumLens(S.drums, { aside: -1.95, dist: 4.4, fov: 37, arc: 1.5 }),
  // DRUMMING S12: her face; then the standard she has seen; then her face again, a little round
  vira: viraLens(S.vira, { ahead: 2.3, aside: 1.2, fov: 28 }),
  viraStd: t => { const v = V(b0.g.position.x + VI.x, 0, b0.g.position.z + VI.z), [dx, dz] = unit(PLANT.x - v.x, PLANT.z - v.z);       // (over her right shoulder, across the water)
    return pushIn(() => cam([v.x - dx * 1.8 - dz * .95, 5.45, v.z - dz * 1.8 + dx * .95], [PLANT.x + .5, 6.7, PLANT.z], 42), { from: S.viraStd, rate: .02 })(t); },
  viraB: viraLens(S.viraB, { ahead: 4.1, aside: -1.5, fov: 32, rate: .03, arc: 2, pan: .2 }),
  // MAGIC_VFX S25 `runners`: runLens, the lens low over the water ahead of the three, giving way as they come at it: off the levee's edge, down through the reeds, through the shallows (B-25: the levee is twelve metres off, no wall fills the frame)
  runners: t => { const k = u(t, 'runners'), a = runnerAt(0, t).p, b = runnerAt(2, t).p, mx = (a.x + b.x) / 2;
    return few(cam([lerp(74.4, 73.4, k), WATER + lerp(1.35, 1.1, k), -20.4], [clamp(mx, 62, 67.6), WATER + lerp(2.0, 1.15, sm(0, .75, k)), lerp(-21.0, -22.0, k)], 46, .05), runners, 7, .8); },
  // they scramble over the boat's side: from the river side of it, low, the three coming over the far gunwale at the lens, the standard beyond them on the spit
  aboard: t => { const k = u(t, 'aboard'); return few(pushIn(() => cam([FLEET[RB][0] + 5.0, WATER + 1.55, FLEET[RB][1] - 3.9], [FLEET[RB][0] + .75, WATER + 1.05, FLEET[RB][1] + .7], 41), { from: S.aboard, rate: .04 })(t, k), runners, 7, .9); },
  // CAMERA_SHOTS S1: the focus pulled from the planted standard (the crimson cloth) to Vira's boat going away among the others
  row: t => { const h = gT(PLANT.x, PLANT.z), b = b0.g.position;
    // (E, 2026-12-22, the lead: the boat hardly changed its place in the picture, its stern behind the bank's corner.) From the spit's middle, over the water's edge: Haldor and the standard at the left, her boat going from the middle to the right and away, the water between them open
    const L = { pos: [77.0, h + 2.9, -1.0], look: [80.5, h + 1.75, -8.2], fov: 39 };
    return rackFocus(pushIn(() => cam(L.pos, L.look, L.fov), { from: S.row, rate: .012 }), { from: () => V(PLANT.x, h + 1.6, PLANT.z), to: () => V(b.x, WATER + 1.4, b.z), at: S.row + .2, frames: 12, fstop: 1.6 })(t); },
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
const SUBJ = { away: null, follow: null, split: null, castoff: [VIRA], off: [HAL], parry: [HAL, chuMan], standard: [HAL, BEARER], drums: [BOATS.drummer], vira: [VIRA], viraStd: null, viraB: [VIRA], runners, aboard: runners, row: null, last: [bors], roarA: rank.slice(3, 8), roarB: null };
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
directors.battle = W.steady(directors.battle, CUT, END);      // (nobody of the crowds comes or goes inside a shot: reedBattle/allyWorld.js)
const physics = createBake({ duration: END, from: 0 });

// ================================================================== the sound
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: makeSound({}), seed: 320, ...MIX, ...opts });
await D.mount({ shots, directors, reset, light: () => F.light(LIGHT_MORNING), physics, soundtrack, wavBase64, watch: [] });
Object.assign(window.pilot, { cast: [...W.cast, ...MINE], fps: FPS, sound: makeSound({}), solidsAllow: [], compact: compactPilot(), times: { ...S, ...E }, shotsList: CUT, debug: { W, D, mg, stage, F, camW, BOATS, HAL, VIRA, bors },
  // B-25's proof, no drawing: every body that moves near the spit, the levee, the step and the shallows (limbs, weapon and board), and every hull, against the world's own blocks, frame by frame.
  // A point counts as in a block when it is more than 14 cm under that block's top or the block has another on it; water, air and the reeds' cane are not blocks (cane is told apart).
  sampler: ({ from = 0, to = END, step = 1, crowds = true } = {}) => { const hits = new Map(), cane = new Map(), gaps = [], v = V(0, 0, 0), m4 = new T.Matrix4();
    const vox = (x, y, z) => stage.world.getVoxel(Math.floor(x + OX), Math.floor(y + LIFT), Math.floor(z + OZ)), OPEN = new Set([0, 12]), CANE = 676;
    const put = (map, who, t, x, y, z) => { const o = map.get(who); if (!o) map.set(who, { who, n: 1, from: t, to: t, first: [+x.toFixed(2), +y.toFixed(2), +z.toFixed(2)], deep: +(Math.floor(y) + 1 - y).toFixed(2), frames: new Set([Math.round(t * FPS)]) }); else { o.deep = Math.max(o.deep, +(Math.floor(y) + 1 - y).toFixed(2)); o.n++; o.to = t; o.frames.add(Math.round(t * FPS)); } };
    const test = (who, t, x, y, z) => { const id = vox(x, y, z); if (OPEN.has(id)) return; if (id === CANE) { put(cane, who, t, x, y, z); return; } const up = vox(x, y + .14, z); if (OPEN.has(up) || up === CANE) return; put(hits, who, t, x, y, z); };
    const pts = g => { if (!g.userData.pts20) { g.computeBoundingBox(); const b = g.boundingBox, c = b.getCenter(V(0, 0, 0)), out = []; for (const x of [b.min.x, c.x, b.max.x]) for (const y of [b.min.y, c.y, b.max.y]) for (const z of [b.min.z, c.z, b.max.z]) out.push(V(x, y, z)); g.userData.pts20 = out; } return g.userData.pts20; };
    const figs = [HAL, H.HALDOR, BEARER, bors, fallen, chuMan, ...runners, VIRA, ...SHAM, BOATS.drummer, ...BOATS.crew, ...rank, ...BAN.map(b => bearers[b])], armies = crowds ? [['chu', W.crowds.C.chuFoot], ['qi', W.crowds.C.qiFoot], ['luvale', W.crowds.C.luFoot], ['boatmen', BM]] : [];
    let frames = 0;
    for (let f = Math.round(from * FPS); f <= Math.min(FRAMES - 1, Math.round(to * FPS)); f += step) { const t = f / FPS; frames++; directors.battle(t); place(false);
      try {
        for (const a of figs) { if (!a.visible) continue; a.updateMatrixWorld(true); const name = a.name || 'horse';
          a.traverse(o => { if (!o.isMesh || !o.geometry) return; for (let q = o; q && q !== a.parent; q = q.parent) if (!q.visible) return;
            if (o.isSkinnedMesh) { const n = o.geometry.attributes.position.count; for (let k = 0; k < n; k += 3) { o.getVertexPosition(k, v); v.applyMatrix4(o.matrixWorld); test(name, t, v.x, v.y, v.z); } return; }
            for (const q of pts(o.geometry)) { v.copy(q).applyMatrix4(o.matrixWorld); test(name, t, v.x, v.y, v.z); } }); }
        if (STD.visible) { STD.updateMatrixWorld(true); STD.traverse(o => { if (o.isMesh && t < E.PLANT - .75) for (const q of pts(o.geometry)) { v.copy(q).applyMatrix4(o.matrixWorld); test('the standard', t, v.x, v.y, v.z); } }); }
        for (const [nm, c] of armies) for (const m of c.meshes) { if (!m.visible || !m.count) continue; const P0 = pts(m.geometry); for (let k = 0; k < m.count; k++) { m.getMatrixAt(k, m4); const e = m4.elements; if (e[12] < 43 || (Math.abs(e[0]) + Math.abs(e[1]) + Math.abs(e[2]) < 1e-6)) continue; for (const q of P0) { v.copy(q).applyMatrix4(m4); test(nm, t, v.x, v.y, v.z); } } }
        const bs = FLEET.map((_, i) => boatAt(i, t)); bs.forEach((b, i) => { for (const [x, z] of hullCorners(b)) { if (x > 109.95 || x < 64) put(hits, 'hull ' + i + ' off the water', t, x, b.y, z); for (const y of [b.y + .1, b.y + .5]) { const id = vox(x, y, z); if (!OPEN.has(id)) put(hits, 'hull ' + i, t, x, y, z); } } for (let j2 = i + 1; j2 < bs.length; j2++) { const g = hullGap(b, bs[j2]); if (g < 3) gaps.push([+t.toFixed(2), i, j2, +g.toFixed(2)]); } });
      } finally { place(true); } }
    const list = map => [...map.values()].map(o => ({ ...o, from: +o.from.toFixed(2), to: +o.to.toFixed(2), frames: o.frames.size })).sort((a, b) => b.n - a.n);
    return { frames, inBlocks: list(hits), inCane: list(cane), hullsNearerThan3m: gaps }; },
  probe: () => { const r = p => p && [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)], out = { t: +NOW.toFixed(2), shot: shotOf(NOW).id }, sh = shotOf(NOW).id;
    place(false); try { poseAt(NOW); place(false); const see = (k, f) => { if (f.visible) { f.updateMatrixWorld(true); out[k] = r(wp(f)); } }; see('hal', HAL); see('horse', H.HALDOR); see('bearer', BEARER); see('chu', chuMan); see('vira', VIRA); SHAM.forEach((f, k) => see('sh' + k, f)); see('drummer', BOATS.drummer); runners.forEach((f, k) => see('r' + k, f)); if (STD.visible) out.std = r(STD.position);
      out.b0 = r(b0.g.position); const c = OWN[sh](NOW); out.lens = { pos: r(c.pos), look: r(c.look), fov: c.fov }; if (VIRA.visible && STD.visible) out.viraToStd = +hypot(wp(VIRA).x - STD.position.x, wp(VIRA).z - STD.position.z).toFixed(1); out.dragon = W.dragon.visible ? r(wp(W.dragon)) : null; } finally { place(true); }
    return out; } });
