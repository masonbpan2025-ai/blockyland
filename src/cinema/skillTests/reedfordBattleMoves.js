// THE ANNOTATED BUILD (2026-12-01): a copy of magicVfxMoves.js changed as film/guides/tests/MAGIC_VFX/ANNOTATED_STORY.md says (its C1-C9; each change is
// marked "the annotated build" below). The magic-vfx test's own film is magicVfxMoves.js, which this never touches.
//
// The heroes' moves and the cameras of the magic-vfx skill test (the battle of Reedford as the simulator's Fire-and-Shock),
// apart from its set, its dress, its crowds and its light, so they can be played two ways: by the film (magicVfxFilm.js, in a
// browser) and on box figures in node (film/guides/tests/MAGIC_VFX/study.mjs). The crowds, the volleys of the archers' blocks,
// the wedge and the fights in the breach are the battle (magicVfxPlan.makeBattle: the army-rush-battle skill's engine), handed in.
// Everything a body does comes from the skills' own modules: archers from cineArchery.js (createArcher, rankOrder, IN what they
// hit, the shield line that takes a volley, as archeryMoves.js) and cineArcherShot.js (one archer's shot), blows from
// cineSwordFight.js (swordKit, kit.cut, standCut, blowKeys, phrase, keepBlade, footwork, goDown: a blade in a body puts a regular
// soldier down where he stands; only a blast, a kick or a horse throws a man), bodies from cineActing.js, riders from cineRide.js
// (read only; the cut from the saddle and the man bowled over as horseRidingMoves.js act VIII), the lens from cineCamera.js /
// cineShots.js. The magic (the shamans' glowing arrows, the staff, the bolt, the fire) is cineMagicFx.js.
//
// Two clocks (magicVfxStory.js): a director is handed (b, t): b the battle's time (where every body is), t the film's (which
// shot is on); a lens is handed film time and reads its subjects at battle(t).
//
//   createMoves(C, { pose, root, fault, battle }) -> { direct: { strike, archers, foot, wedge, breach }, shots, cams, cuts, times,
//     impacts, events, audit, glow, blows, hidden, ... }
//   C: { galen, balin, tusker, archers[8], shamans[5], thrower, witch, bogs[10], allies[10], jins[2], riders[5], horses[5] }
//   pose(fig, w, t, q): how the caller poses a figure (the director's act)
import * as T from 'three';
import * as A from '../cineActing.js';
import * as AR from '../cineArchery.js';
import * as S from '../cineSwordFight.js';
import * as R from '../cineRide.js';
import { clearSpot, atTheLens, arrowAt as AB_arrowAt } from '../cineArmyBattle.js';
import { route } from '../cineGait.js';
import { impactCam, fightTier, camAxes, toScreen, LETTERBOX } from '../cineCamera.js';
import { blurAt } from './cameraShotsAttack.js';
import { LOOKS, lookLens, shotSize } from '../cineLook.js';
import { twoSharp, travelCam as travelCamS, smearOf, timeRamp } from '../cineShots.js';
import * as CS from '../cineCrowdShots.js';
import { archerShot } from '../cineArcherShot.js';
import { twirlTurn, blastThrow } from '../cineMagicFx.js';
import { CUT, T as ST, B as SB, TM2, battle as BT, filmAt, SHOT2, ATTACK_FRAMES, ATTACK_IDS, FINISH, attackClock } from './reedfordBattleStory.js';
import { createAttack } from './cameraShotsAttack.js';
import * as P from './reedfordBattlePlan.js';
import { createDuel, SW as SWT } from './reedfordBattleDuels.js';

const PI = Math.PI, F = 1 / 30, v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, smooth = (a, b, x) => ease((x - a) / (b - a));
const hash = P.hash, G = P.groundAt, G0 = P.G0, TM = P.TIMES, EAST = P.EAST, WEST = P.WEST;
const yawTo = (fx, fz, tx, tz) => Math.atan2(-(tx - fx), -(tz - fz)), wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
const sideOn = (hand, from, to) => (hand === 'L' ? Math.atan2(to[1] - from.z, -(to[0] - from.x)) : Math.atan2(-(to[1] - from.z), to[0] - from.x));
const boardOf = fig => { const f = fig.props.shield?.userData.face ?? .185; return { min: [-.31, -f, -.47], max: [.31, -f + .06, .47] }; };
const STANCE = { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] }, KNEEL = { footL: [-.19, .12, 0], footR: [.17, -.2, 0], hips: [0, -.03, .44] };
const idAt = t => CUT[Math.max(0, CUT.findLastIndex(s => t >= s.at - 1e-6))].id;
const FIGHT = Object.fromEntries(P.FIGHTS.map(f => [f.key, f]));
/** Round 06 (CAMERA_SHOTS.md 21): the f-number a shot is opened to, so the few are sharp and the rest soft (a renderer's lens: cameraShotsAttack.fstopFor's floor). */
const D2R = PI / 180, FOCUS_F = .22;
/** Round 07: who a viewer reads, set from the round-06 frames (1600 x 900, the critics' 1280 x 720) against what both critics read on them.
 *  A head READ_BIG px or more of a 1080-line frame is read when sharp (the sky shot's men, 22-34 px and sharp, read with their faces, and both
 *  critics read follow's, sky's, pour's and thin's men at 22-38 px; the split's nearest men from 37 m up, 17 px, were read by neither: a mass,
 *  every man a few pixels), and a soft one is read until the lens blurs it by READ_SOFT of its own
 *  width (follow's front row, blurred by 0.16-0.24 of a head, read as men with faces and shields; glowhit's rank behind its shield line, 0.13-0.28,
 *  read as men with swords up; the grass shot's band, 0.18-0.25, as men with a board, faces gone; duel3's band, blurred past half a head by the
 *  look's far blur, as a soft band). The blur is the renderer's (blurOf), not the round-06 count's: that read the far blur of a close shot as none
 *  and the look's own lens as no lens, so a shot that set no lens of its own (sky) was sharp and counted, and a fight's band soft and counted. */
// (round 09, both critics: at 0.4 a man 3-15 m behind the few, blurred by 10-16 px of a 90 px head, counted as read and was hidden: the shots of a
//  few were empty fields. A man is soft, not read, from 0.2 of his head: the crowd-shots skill's fewLens bar (0.18, its S3 and S8, the user's
//  accepted crowd test) and above round 07's calibration (follow's calm row, 0.16-0.24, read by both critics, is still counted below 0.2))
const READ_BIG = 18, READ_SOFT = .2;

// ---- round 12 (Opus M5, Gemini B2; asked three rounds running): the arrows at a war bow's speed. On this field Chu stands 30-70 m from the bows, and
// a 45-52 m/s arrow comes down steep only from about 200 m off (no drag: the range of a 48 m/s arrow loosed 40 degrees up is 232 m, its flight 6.3 s).
// So the flight is covered by cuts, as ARCHERY S3 to S4 cuts it (the release, the sky, the arrival): each arrow leaves the bow on its own real arc
// (REAL.speed, REAL.up degrees up) for as long as a picture can hold it (REAL.out s), and arrives on a real arc that ends IN what it strikes
// (REAL.speed, REAL.down degrees down: the arc of a bow 200 m back) for its last REAL.inWin s, its streak behind it; between the two it is in no
// picture. The arrivals keep the times the battle and the moves have always had, so who is struck, and when, is as before.
export const REAL = { speed: 48, up: 40, down: 52, out: .5, inWin: 1.8 }, REAL_GLOW = { speed: 50, up: 42, down: 50 }, REAL_CROWD = { speed: 47, up: 40, down: 50, out: .5, inWin: 1.7 };
// (round 14, both critics' B1: an arrow that came down at 52 degrees into a man's chest went in by the chest box's TOP (cineArchery faceOf takes the face square
//  to the way it flies, and at 52 degrees down that is the top: the neck), and its shaft stood up through his face and out of his hood. A falling arrow that
//  strikes a man: in by the chest's FRONT (stick.face), low in it and to the side away from the lens, at 40 degrees down (still out of the sky; seatArrow's
//  40 degrees off square, so it is not turned on the hit frame), the man a little turned so the shaft stands out past his shoulder, never across his face)
const B1_ENV = (globalThis.process?.env?.B1 ?? '').split(',').filter(Boolean).map(Number);
export const REAL_BODY = { ...REAL, down: B1_ENV[3] ?? 40 }, REAL_GLOW_BODY = { ...REAL_GLOW, down: 40 };
/** The front of the chest a falling arrow goes in by, low and to one side (side: +1 his right, -1 his left; the chest box's own frame: front is -z). */
const CHEST_FRONT = { face: [0, 0, -1], maxOff: (+(globalThis.process?.env?.MAXOFF ?? 40)) * Math.PI / 180 };
const GRAV = 9.8, D2R_ = Math.PI / 180, HID = () => ({ pos: new T.Vector3(0, -1e4, 0), dir: new T.Vector3(0, -1, 0), vel: new T.Vector3(0, -1, 0), k: .5, on: true, done: false });
/** Where an arrow loosed from `from` at `speed`, `up` degrees up, comes down, the way `to` is (the far point a lob is aimed at). */
export const farPoint = (from, to, speed = REAL.speed, up = REAL.up, ground = 0) => { const R = speed * speed * Math.sin(2 * up * D2R_) / GRAV, dx = to[0] - from[0], dz = to[2] - from[2], n = Math.hypot(dx, dz) || 1; return [from[0] + dx / n * R, ground, from[2] + dz / n * R]; };
/** A battle arrow (cineArmyBattle's: { t0, T, hitAt, from, to (y over the ground), into, who }) at battle time b, at a real speed: its release on
 *  its own arc, nothing in between, its arrival on the arc that ends where the battle has it end (the same moment). As AB.arrowAt: { p, d, flying, stuck }. */
export function realArrowAt(a, b, { battle = null, ground = 0, R = REAL_CROWD } = {}) {
  if (b < a.t0) return null;
  const [x0, y0, z0] = a.from, [x1, y1, z1] = a.to, dx = x1 - x0, dz = z1 - z0, n = Math.hypot(dx, dz) || 1, hx = dx / n, hz = dz / n;
  const vhO = R.speed * Math.cos(R.up * D2R_), vyO = R.speed * Math.sin(R.up * D2R_), vhI = R.speed * Math.cos(R.down * D2R_), vyI = R.speed * Math.sin(R.down * D2R_);
  const unit = q => { const m = Math.hypot(...q) || 1; return q.map(c => c / m); }, dIn = unit([hx * vhI, -vyI, hz * vhI]);
  const s = b - a.t0, tau = (a.hitAt ?? a.t0 + a.T) - b, win = Math.min(R.inWin, a.T - R.out);
  if (tau > 0) {
    if (s < R.out) return { p: [x0 + hx * vhO * s, y0 + vyO * s - GRAV * s * s / 2 + ground, z0 + hz * vhO * s], d: unit([hx * vhO, vyO - GRAV * s, hz * vhO]), flying: true, stuck: false, speed: R.speed };
    if (tau < win) return { p: [x1 - hx * vhI * tau, y1 + vyI * tau - GRAV * tau * tau / 2 + ground, z1 - hz * vhI * tau], d: unit([hx * vhI, -(vyI - GRAV * tau), hz * vhI]), flying: true, stuck: false, speed: R.speed };
    return null;
  }
  if (a.into === 'body' && battle && a.who) { const e = AB_arrowAt(a, b, { battle, ground }); return e ? { ...e, d: dIn } : null; }
  return { p: [x1 + dIn[0] * .15, y1 + dIn[1] * .15 + ground, z1 + dIn[2] * .15], d: dIn, flying: false, stuck: true };
}
/** A kit shot (cineArchery shots: solved toward its far point) given its real flight: the release on the solved arc, the arrival on a real arc that ends IN
 *  sh.real (a point, or s => point) at sh.release + sh.dur; sh.sw: the film's cut it changes over on (else REAL.out after the release, and the last
 *  REAL.inWin s). The kit seats it, streaks it and keeps it where it struck, as any shot. */
function realize(sh, R = REAL) {
  const OUT = sh.flight, hit = sh.release + sh.dur, len = sh.mesh?.userData.length ?? .98, vec3 = p => (p?.isVector3 ? p.clone() : new T.Vector3(...p));
  const tp = vec3(typeof sh.real === 'function' ? sh.real(hit) : sh.real), hx0 = tp.x - OUT.from.x, hz0 = tp.z - OUT.from.z, n = Math.hypot(hx0, hz0) || 1, hx = hx0 / n, hz = hz0 / n;
  const vh = R.speed * Math.cos(R.down * D2R_), vy = R.speed * Math.sin(R.down * D2R_), dIn = new T.Vector3(hx * vh, -vy, hz * vh).normalize();
  const mid = tp.clone().addScaledVector(dIn, -(len / 2 - (sh.sink ?? .12))), T_in = 2 * vy / GRAV, from = new T.Vector3(mid.x - hx * vh * T_in, mid.y, mid.z - hz * vh * T_in);
  const IN = AR.flightArc({ from, to: mid, release: hit - T_in, time: T_in }), outEnd = sh.sw ?? sh.release + (R.out ?? REAL.out), inFrom = sh.sw ?? Math.max(outEnd, hit - (R.inWin ?? REAL.inWin));
  const at = s => (s >= inFrom ? IN.at(s) : s < outEnd ? { ...OUT.at(s), done: false } : HID());
  sh.flight = { at, release: sh.release, hit, time: sh.dur, speed: R.speed, launch: OUT.launch, elevation: OUT.elevation, apex: OUT.apex, from: OUT.from, to: mid, range: IN.range, out: OUT, in: IN, outEnd, inFrom, arrival: dIn };
  sh.target = sh.real; sh.to = tp; sh.look ??= OUT.from.clone().addScaledVector(OUT.launch, 30);
  return sh;
}
/** A shot spec loosed at a real speed: aimed at its far point (`from`: where the archer stands), its true target and flight time kept for realize. */
function realShot(sp, from, R = REAL) {
  const { time: dur, target: real, onSolved, ...rest } = sp, hit = sp.release + dur, t0 = typeof real === 'function' ? real(hit) : real, to = t0?.isVector3 ? t0.toArray() : t0;
  return { ...rest, speed: R.speed, arc: 'low', target: farPoint(from, to, R.speed, R.up, from[1]), real, dur, onSolved: sh => { realize(sh, R); onSolved?.(sh); } };
}

export function createMoves(C, { pose, root = null, fault = null, battle }) {
  const add = A.addPose, impacts = [], events = [], audit = [], blows = [], hidden = [];
  let NOW_B = 0;   // (round 12: the battle time of the frame being drawn in act I: the glowing train follows the arc its arrow is on)
  const play = (fig, mark, p, t, extra) => { const r = A.resolve(fig, { ...mark, y: mark.y ?? G(mark.x, mark.z) }, p); pose(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
  const placed = (fig, p, t, extra) => { const r = A.resolve(fig, { y: p.y ?? G(p.x, p.z) }, p); pose(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };   // a pose that carries its own place (collapse, knockdown)
  const runner = (fig, keys, o = {}) => { const g = route(keys, { leg: fig }); return Object.assign((t, extra = {}) => { const w = g(t), rs = A.runStyle(w, { carry: o.carry ?? 'pump', weight: o.weight ?? 0 }); pose(fig, { ...w, y: G(w.x, w.z) }, t, { ...rs, ...(o.keys ?? {}), ...extra }); return w; }, { at: g }); };
  const W_ = id => battle.where(id, 0);

  // ================================================================== I · Chu strikes first
  // ---- the shamans: four on the deck, staggered; a fifth in the foreground never looses (PI 33.17-34.30)
  const SH = C.shamans.map((f, i) => ({ fig: f, mark: P.EFFECTS.shamans[i], t: 0 }));
  const shamanKit = (k, i) => { k.archer = AR.createArcher(k.fig, { hand: 'L', root, fault, cheek: .055, arrow: { glow: 3.6, shaft: '#a47cff', head: '#e4d4ff', fletch: '#f04cff' }, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, back, ...rest } = q; pose(k.fig, { x, z, yaw, phase, stride, run, back }, k.t, rest); } }); return k; };
  SH.forEach(shamanKit);
  const DECK = G0 + 2;
  const standBody = (k, mark, toward, { kneel = false, seed = 1, y = null } = {}) => {
    const R0 = A.resolve(k.fig, { x: mark.x, z: mark.z, yaw: sideOn(k.archer?.hand ?? 'L', mark, toward), y: y ?? G(mark.x, mark.z) }, kneel ? KNEEL : STANCE);
    return s => ({ ...R0.q, x: R0.x, z: R0.z, yaw: R0.yaw, y: y ?? G(mark.x, mark.z), lean: (kneel ? .05 : 0) + .012 * Math.sin(s * 1.7 + seed), tilt: .012 * Math.sin(s * 1.3 + seed * 2.1), spine: -.012 * Math.sin(s * 2.3 + seed * 3.3) });
  };
  // ---- fa2's shield line (ARCHERY.md: a shield line that takes a volley): four men, each before a file of the hero archers. The glowing arrows
  // go into three boards and one man's chest; his board came up late (FR 10:12.83: the arrows already over them, each in what it hits)
  const GLOW_MEN = [C.allies[3], C.allies[4], C.allies[5], C.allies[6]], GT = P.SHIELD_MEN;
  const PGM = GLOW_MEN.map(f => A.posesFor(f)), glowHits = GLOW_MEN.map(() => []);
  const T_SEE = TM.shamans[0] + .35;                                                    // they see the glow on the deck
  // ---- the annotated build (ANNOTATED_STORY.md shots 4, 11, 12; C2, C3): what each of the four does, volley by volley.
  //  The first glowing volley (glowhit): ALL FOUR take it on boards held over their heads (the user's note of 18:40: a board at the knees or the chest while
  //  arrows fall is the fault). 0 throws his up high and turns his face from it; 1 holds his at his head and drops deep behind it; 2 nearly level, onto his back
  //  knee; 3 stands looking up, his board still low, and throws it over his head in 5 frames, late but in time. Each holds it there until his own arrow is in
  //  it (the copy's boards came up at 3.8-4.0 s and were let down again at 4.3 s, 1.7 s before the arrows landed). Nobody is struck.
  //  The second volley (behind): 2 rises to look over his rim, sees it come and is back under his board when an arrow goes into it; 3, who had let his board
  //  down to look at the fire burning beside him, looks up too late and takes one in the chest; 1 goes under his again and stays there.
  const gh = n => SB.glowhit + n * F, bh = n => SB.behind + n * F, gl = n => SB.galen + n * F;
  const HALF_SOUTH = +(globalThis.process?.env?.HALF_SOUTH ?? .3);   // (how far Ally 6 has turned toward the fire burning 8 m south of him, rad)
  const GLOW_T = 2.8;
  const ARRIVE1 = j => TM.shamans[j] + GLOW_T + .04 * (j - 1.5);     // (when each man's own arrow of the first volley arrives: the shots below)
  const shieldAct = GLOW_MEN.map((f, j) => { const Pj = PGM[j], up = T_SEE + (6 + 4 * ((j * 5) % 4)) * F;
    const tip = (p, a) => S.aimBoard(f, p, { normal: [0, Math.sin(a), Math.cos(a)], up: [0, Math.cos(a), -Math.sin(a)] });
    const TIP = [.92, .95, .95, .9][j];   // (the plan's table has .8 for Ally 4 and .88 for Ally 6; its rule (2.8) is .9-1.15: the rule)
    const base = A.idle(41 + j * 7, { base: [Pj.restStand, Pj.heroStand, Pj.ready, Pj.restStand][j], kinds: ['shiftFoot', 'glance'], period: 1.3 + .15 * j });
    if (j === 3) {   // Ally 6
      const LOOKUP = A.addPose(A.blendPose(Pj.restStand, Pj.shieldBrace, .25, f), { headPitch: .38, lean: -.08, twist: .1 });   // (a positive headPitch looks up: the plan's -.38, the copy's, bowed his head 27 degrees)   // he sees it come: his head up, his board still low
      const HIGH3 = tip(A.addPose(A.blendPose(Pj.shieldHigh, Pj.shieldBrace, .3), { headPitch: .16 }), TIP);                    // over his head, late but in time
      const CHEST3 = A.addPose(A.blendPose(Pj.restStand, Pj.shieldBrace, .55, f), { headPitch: .02 });                            // let down to his chest; he stands
      const FIRE3 = A.addPose(CHEST3, { headYaw: .72, twist: .14, headPitch: -.07, lean: .03 });                                   // (behind) he looks at the fire burning south of him
      const SKY3 = A.addPose(A.blendPose(CHEST3, Pj.shieldHigh, .5, f), { headPitch: .42, lean: -.1, twist: -.25 });             // too late: his head up to the sky, the board starting up
      const fireAt = TM.fireA + 1.3, fireHold = Math.max(4, Math.round((bh(20) - fireAt) * 30));
      return A.act(f, { base, beats: [
        { name: 'he looks up', at: gh(12), wind: Pj.restStand, hit: LOOKUP, anticipation: 2, top: 0, strike: 6, hold: 8, settle: 1, then: LOOKUP, show: false },
        { name: 'the board up, late', at: gh(26), wind: LOOKUP, hit: HIGH3, anticipation: 1, top: 0, strike: 5, hold: 13, settle: 12, then: CHEST3, show: false },
        { name: 'he looks at the fire', at: fireAt, wind: CHEST3, hit: FIRE3, anticipation: 3, top: 0, strike: 8, hold: fireHold, settle: 1, then: FIRE3, show: false },
        { name: 'the sky, too late', at: bh(28), wind: FIRE3, hit: SKY3, anticipation: 2, top: 0, strike: 6, hold: 400, settle: 8, then: SKY3, show: false }] });
    }
    // (headYaw +.42: a man who faces west looks SOUTH along the line with his head turned to his left; the copy had -.42, out of the frame to the north)
    const HIT = tip(A.addPose([Pj.shieldHigh, A.blendPose(Pj.shieldBrace, Pj.shieldHigh, .78)   /* (at .5 the board stood upright before his face, on the box figures) */, A.addPose(A.blendPose(Pj.shieldHigh, Pj.shieldCrush, .45), { twist: -.28 })][j], { headPitch: -.12 }), TIP);
    const THEN = tip([A.addPose(A.blendPose(Pj.shieldHigh, Pj.shieldBrace, .35), { headYaw: .42, headPitch: .1, lean: -.08 }), A.blendPose(Pj.shieldBrace, Pj.shieldCrush, .85), A.addPose(A.blendPose(Pj.shieldHigh, Pj.shieldCrush, .85), { twist: -.22, headPitch: .14 })][j], TIP * .9);
    const holdUp = Math.round((ARRIVE1(j) - up) * 30) + [7, 5, 8][j];   // (held over his head until his own arrow is in it, and 5-8 frames more)
    // (cycle 2: let down to the chest 9 frames after his own arrow, a board was down while the volley's last two arrows fell. After his arrow each does what the plan
    //  has him do UNDER his board (0 looks along the line, 1 sinks lower, 2 stays down), and lets it down only when the last arrow of the volley is in the ground)
    const AFTER = tip([A.addPose(A.blendPose(Pj.shieldHigh, Pj.shieldBrace, .15), { headYaw: .42, headPitch: -.05, lean: -.06 }), A.addPose(A.blendPose(Pj.shieldHigh, Pj.shieldCrush, .6), { headPitch: .05 }), A.addPose(A.blendPose(Pj.shieldHigh, Pj.shieldCrush, .6), { twist: -.25, headPitch: -.08 })][j], TIP);
    const LAST1 = TM.shamans[3] + 8 * F + GLOW_T + .05;   // (the fifth shaman's arrow, into the ground: the volley's last)
    const beats = [{ name: 'the board up', at: up, wind: Pj.ready, hit: HIT, anticipation: [3, 5, 2][j], top: 0, strike: [5, 7, 4][j], hold: holdUp, settle: [8, 6, 10][j], then: AFTER, show: false },
      { name: 'the volley is over', at: LAST1 + (9 + 3 * j) * F, wind: AFTER, hit: THEN, anticipation: 1, top: 0, strike: 6, hold: 4, settle: 1, then: THEN, show: false }];
    // (ARCHERY S4's look over the rim in "Volley after volley": he comes up over his board to watch the volleys go over, and down again)
    if (j === 0) beats.push({ name: 'over the board', at: SB.volleys + .3, wind: THEN, hit: tip(A.addPose(Pj.shieldBrace, { headPitch: -.28, lean: -.1, twist: .18 }), TIP * .9), anticipation: 4, top: 0, strike: 7, hold: 14, settle: 10, then: A.addPose(THEN, { headYaw: .25 }), show: false });
    if (j === 1) {   // Ally 4: under his board again while the second volley falls, and he stays behind it
      const UNDER = tip(A.addPose(A.blendPose(Pj.shieldHigh, Pj.shieldCrush, .55), { headPitch: -.06 }), .9);
      beats.push({ name: 'under the second volley', at: bh(21), wind: THEN, hit: UNDER, anticipation: 2, top: 0, strike: 5, hold: 24, settle: 10, then: THEN, show: false });
    }
    if (j === 2) {   // Ally 5: the peek, back under it, the look to the man beside him, lower; then Galen's order, and the arrows going over
      const over = (k, q, a = .95) => tip(A.addPose(A.blendPose(Pj.shieldHigh, Pj.shieldCrush, k), q), a);
      const PEEK = tip(A.addPose(Pj.shieldBrace, { headPitch: .12, lean: -.07, twist: .1 }), TIP * .9);                // S4's peek: up over his rim, toward Chu
      const UNDER = over(.5, { twist: -.2, headPitch: -.05 }), BESIDE = over(.52, { twist: .16, headYaw: .92, headPitch: -.14 });   // (his left is south: the man beside him)
      const LOWER = over(.8, { twist: -.2, headPitch: -.1 }), TO_GALEN = over(.78, { twist: .22, headYaw: 1.0, headPitch: .24 }), WATCH = over(.72, { twist: -.1, headPitch: .3 });
      beats.push(
        { name: 'over the rim', at: bh(14), wind: THEN, hit: PEEK, anticipation: 4, top: 0, strike: 8, hold: 1, settle: 1, then: PEEK, show: false },
        { name: 'back under it', at: bh(20), wind: PEEK, hit: UNDER, anticipation: 1, top: 0, strike: 4, hold: 8, settle: 1, then: UNDER, show: false },
        { name: 'the man beside him', at: bh(32), wind: UNDER, hit: BESIDE, anticipation: 0, top: 0, strike: 3, hold: 7, settle: 1, then: BESIDE, show: false },
        { name: 'to the front, lower', at: bh(46), wind: BESIDE, hit: LOWER, anticipation: 1, top: 0, strike: 5, hold: 20, settle: 1, then: LOWER, show: false },
        { name: 'he looks to Galen', at: gl(17), wind: LOWER, hit: TO_GALEN, anticipation: 0, top: 0, strike: 3, hold: 12, settle: 1, then: TO_GALEN, show: false },
        { name: 'the front again', at: gl(34), wind: TO_GALEN, hit: LOWER, anticipation: 0, top: 0, strike: 4, hold: 8, settle: 1, then: LOWER, show: false },
        { name: 'he watches them go over', at: SB.loose + 9 * F, wind: LOWER, hit: WATCH, anticipation: 2, top: 0, strike: 5, hold: 400, settle: 8, then: WATCH, show: false });
    }
    return A.act(f, { base, beats }); });
  let glowDown = null, glowLie = null;
  // (he turns back toward the volley as he looks up: the kit's fall onto the knees goes forward the way he faces, and he must go down in his own file's line,
  //  1.2 m from the lanes the foot runs through on either side of it)
  const glowYaw = (j, s) => WEST + (j === 3 ? HALF_SOUTH * smooth(TM.fireA + .8, TM.fireA + 1.7, s) * (1 - .6 * smooth(bh(20), bh(27), s)) : 0);
  /** Ally 6 once he is struck: on his knees, bowed, through 'behind'; lying on his side where he knelt from the cut to Galen on. */
  const glowRest = s => { if (glowLie && s >= SB.galen - 1e-6) return glowLie(Math.max(s, glowLie.at + 1.2)); const p = glowDown(s), up = smooth(glowDown.at + 3 * F, glowDown.at + 9 * F, s), sag = smooth(glowDown.at + 16 * F, glowDown.at + 34 * F, s);
    return { ...p, headPitch: (p.headPitch ?? 0) + (+(globalThis.process?.env?.KNEEL_HEAD ?? .95)) * up - .3 * sag, lean: (p.lean ?? 0) + .06 * sag }; };
  const glowManAt = (j, s, t = s) => {
    const m = GT[j], st = AR.stagger(glowHits[j], s, { mass: 1, facing: WEST });
    // (down where he stood, still but for a breath)
    if (j === 3 && glowDown && s >= glowDown.at) { const p = glowRest(s); placed(GLOW_MEN[j], { ...p, spine: (p.spine ?? 0) + .012 * Math.sin(s * 2.4) }, t); return; }
    const life = s > T_SEE + 1 ? { yaw: .16 * Math.sin(s * (.7 + .13 * j) + j * 1.9) + .08 * Math.sin(s * 2.3 + j), pitch: .04 * Math.sin(s * 1.1 + j * 2.7), lean: .018 * Math.sin(s * 1.6 + j) } : { yaw: 0, pitch: 0, lean: 0 };   // (round 07: a look round, a breath)
    const lk = s > SB.behind - 1 && s < SB.loose ? .35 : 1;   // (in 'behind' and 'galen' each head is where its beat puts it: the look round is a third)
    play(GLOW_MEN[j], { x: m.x + st.push[0], z: m.z + st.push[1], yaw: glowYaw(j, s) }, add(shieldAct[j](s), { lean: st.lean + life.lean, twist: st.twist, spine: st.spine, headPitch: st.headPitch + life.pitch, headYaw: life.yaw * lk }), t);
  };
  const shieldPoint = (fig, at) => fig.props.shield.localToWorld(v(at[0], -(fig.props.shield.userData.face ?? .185), at[1]));
  // (round 10, the user at 0:04, both critics' B2: at 54 m/s over 77 m the arrows rose 7 degrees and came in flat at the knee. Lobbed: 2.8 s on
  //  flightArc's `time`, about 37 degrees up off the deck, 8-9 m over the field at the top, in at 26-28 degrees: down out of the sky onto the boards)
  // (GLOW_T, the glowing volley's 2.8 s of flight, is declared with the shield line's acts above, which hold each board up until its arrow lands)
  // (the annotated build, C3: where in Ally 6's chest the second volley's arrow goes: low, and on the side away from the 'behind' lens (his right: +x), so the shaft
  //  stands out past his shoulder and never across his face. He is turned HALF_SOUTH from the arrow's way, so it goes in by the chest's front at up to 58 degrees)
  const GLOW_SEAT = (globalThis.process?.env?.GSEAT ?? '.14,.1').split(',').map(Number), CHEST6 = { ...CHEST_FRONT, maxOff: (+(globalThis.process?.env?.MAXOFF6 ?? 58)) * Math.PI / 180 };
  // (round 12: each glowing arrow at a real speed, REAL_GLOW: up 42 degrees off the deck on its own arc in the shamans' shot, and from the cut to the arc on the
  //  arc that ends IN its board, 50 degrees down at 50 m/s; the arrival at the same moment as before)
  // (the annotated build, C2: shaman 3's arrow goes into the upper half of Ally 6's board, thrown up late: nobody is struck by the first volley)
  const glow1 = i => realShot({ release: AR.releaseAt(TM.shamans[i]), time: ARRIVE1(i) - TM.shamans[i], sw: ST.arc, beats: { take: false, set: 24, hold: 16 }, bodyAt: standBody(SH[i], SH[i].mark, [GT[i].x, GT[i].z], { seed: 3 + i, y: DECK }), sink: .04, name: `I: shaman ${i}'s glowing arrow`, into: 'board', man: i,
    target: s => (glowManAt(i, s), shieldPoint(GLOW_MEN[i], i === 3 ? [.2, .1] : [(i - 1) * .1, .1])),
    stick: { part: GLOW_MEN[i].props.shield, poseAt: s => glowManAt(i, s), box: boardOf(GLOW_MEN[i]), sink: .035 },
    onSolved: sh => { glowHits[i].push({ t: sh.flight.hit, dir: [1, 0], w: .8, side: 0 }); impacts.push({ t: sh.flight.hit, weight: 1, stop: 0, at: sh.to.toArray(), dir: [1, -.1, 0], by: SH[i].fig.name, to: GLOW_MEN[i].name, res: 'block' }); } }, [SH[i].mark.x, DECK + 1.4, SH[i].mark.z], REAL_GLOW);
  // (the annotated build, C3; ANNOTATED_STORY.md 5.4: the second glowing volley, loosed off screen under 'landing', each a second shot on that shaman's own archer.
  //  It changes over to its arriving arc at the cut into 'behind', on the battle's clock (the plan says film time: the kit's flights are on the battle's, and
  //  after the attack act the two differ by 2.23 s). Its arrival is on the frame the plan names)
  const glow2 = q => { const k = SH[q.sh], rel = AR.releaseAt(q.at - GLOW_T), a5 = GLOW_MEN[2], a6 = GLOW_MEN[3];
    return realShot({ release: rel, time: q.at - rel, sw: SB.behind, beats: { take: true, set: 24, hold: 16 }, bodyAt: standBody(k, k.mark, [GT[2].x, GT[2].z], { seed: 23 + q.sh, y: DECK }), sink: q.to === 'ground' ? .16 : .04, name: `II: shaman ${q.sh}'s second glowing arrow (${q.to})`, into: q.to, second: true, man: q.to === 'board' ? 2 : q.to === 'chest' ? 3 : null,
      target: q.to === 'ground' ? [GT[2].x - 1.2, G0, GT[2].z + .3] : q.to === 'board' ? s => (glowManAt(2, s), shieldPoint(a5, [-.16, -.14])) : s => (glowManAt(3, s), a6.chest.localToWorld(v(GLOW_SEAT[0], GLOW_SEAT[1], -.2))),
      stick: q.to === 'chest' ? { ...AR.bodyBox(a6, 'chest', { armour: .03 }), ...CHEST6, poseAt: s => glowManAt(3, s), sink: .1 } : q.to === 'board' ? { part: a5.props.shield, poseAt: s => glowManAt(2, s), box: boardOf(a5), sink: .035 } : null,
      onSolved: sh => { const hit = sh.flight.hit;
        if (q.to === 'board') { glowHits[2].push({ t: hit, dir: [1, 0], w: .7, side: 0 }); impacts.push({ t: hit, weight: 1, stop: 0, at: sh.to.toArray(), dir: [1, -.1, 0], by: k.fig.name, to: a5.name, res: 'block', second: true }); }
        if (q.to === 'chest') { glowHits[3].push({ t: hit, dir: [1, 0], w: 1.4, side: 0 }); impacts.push({ t: hit, weight: 2, stop: 0, at: sh.to.toArray(), dir: [1, -.1, 0], by: k.fig.name, to: a6.name, res: 'hit', second: true });
          const { x: _x, z: _z, yaw: _y, ...from } = shieldAct[3](hit);
          glowDown = A.collapse(a6, { at: hit + F, kind: 'knees', stay: true, from, mark: { x: GT[3].x, z: GT[3].z, yaw: glowYaw(3, hit) }, dir: [1, 0], ground: G });
          // (over onto his right side, his head to the west, his chest and the arrow in it to the south: in his own file's line, clear of the foot's lanes)
          const kn = glowDown(SB.galen - .2), { x: kx, z: kz, yaw: _ky, y: _kyy, ...knees } = kn, LIE = (globalThis.process?.env?.LIE6 ?? '3.14,-1,0,1.6').split(',').map(Number);
          glowLie = A.collapse(a6, { at: SB.galen - 1.5, kind: 'side', from: PGM[3].restStand, mark: { x: (kx ?? GT[3].x) + LIE[3], z: kz ?? GT[3].z, yaw: LIE[0] }, dir: [LIE[1], LIE[2]], ground: G }); } } },
      [k.mark.x, DECK + 1.4, k.mark.z], q.to === 'chest' ? REAL_GLOW_BODY : REAL_GLOW); };
  const second = sh => TM.glow2.filter(q => q.sh === sh).map(glow2);
  const glowSeqs = SH.slice(0, 4).map((k, i) => k.archer.shots([glow1(i), ...second(i)]));
  // the foreground shaman aims and never looses: a body with a bow held at the full draw, breathing
  const foreBody = standBody(SH[4], SH[4].mark, [10, 6], { seed: 9, y: DECK });
  // (round 11, Gemini B2: he held his bow down and never drew, four of five drawing: he looses last, his arrow into the ground before the shield line)
  const foreSeq = SH[4].archer.shots([realShot({ release: AR.releaseAt(TM.shamans[3] + 8 * F), time: GLOW_T + .05, sw: ST.arc, target: [GT[2].x - 3.4, G0, GT[2].z - .8], beats: { take: false, set: 24, hold: 16 }, bodyAt: foreBody, sink: .16, name: 'I: the foreground shaman, his glowing arrow', into: 'ground' }, [SH[4].mark.x, DECK + 1.4, SH[4].mark.z], REAL_GLOW), ...second(4)]);

  // ---- round 06 (CAMERA_SHOTS.md section 21; the user, 2026-11-30: "re-do magic-vfx according to the new rules"): the witch's staff, lightning
  // among five archers, the fire thrown, with it, one face in slow motion, the landing are the camera-shots test's attack act as the user approved
  // it (cameraShotsAttack.createAttack: its bodies, its lenses, its clock, its faces), staged on this field: the witch on the shamans' deck, the
  // bolt onto fa3's archers, the fire before fa1's shield line, the thrower out before Chu's centre. Its twelve men are full figures (C.attack);
  // the battle's men within its blasts' reach are not drawn all film long (they are these men), and these men stand in as copies elsewhere.
  const E_ = P.EFFECTS;
  // (the annotated build, shot 10: in 'landing' the leader held his elbow pose for 0.83 s. From 16.0 s to the cut his chest heaves and his head goes on turning
  //  toward where his men lie: laid on the closed act's pose for this figure in this shot, through the pose callback)
  const LEADER = C.attack.shields[0], poseAtk = (fig, w, t, q) => pose(fig, w, t, fig === LEADER && t >= 16.0 && t < ST.behind ? { ...q, lean: (q?.lean ?? 0) + .015 * Math.sin(2 * PI * t / 1.1), spine: (q?.spine ?? 0) + .015 * Math.sin(2 * PI * t / 1.1 + 1.2), headYaw: (q?.headYaw ?? 0) + .25 * smooth(16.0, ST.behind, t) } : q);
  const ATK = createAttack(C.attack, { GY: G0, pose: poseAtk, at: ST.staff, root, frames: ATTACK_FRAMES,
    places: { bolt: [E_.bolt.x, E_.bolt.z], fire: [E_.fireA.x, E_.fireA.z], witch: [E_.witch.x, E_.witch.z, G(E_.witch.x, E_.witch.z)], thrower: [E_.thrower.x, E_.thrower.z] } });
  for (let t = ST.staff - .5; t < ST.behind + .5; t += F / 3) if (Math.abs(ATK.clock(t) - BT(t)) > 1e-6) throw new Error(`reedfordBattleMoves: the attack act's clock and the film's battle clock disagree at ${t.toFixed(3)}: ${ATK.clock(t)} vs ${BT(t)}`);
  if (Math.abs(ATK.times.TB - TM.bolt) > 1e-6 || Math.abs(ATK.times.TFs - TM.fireA) > 1e-6) throw new Error('reedfordBattleMoves: the bolt and fire of the plan are not those of the attack act');
  ATK.effects.fireFx.stem = 22;   // (round 06, the Gemini critic's G3: its column as one column, not five balls with sky between: the kit's opt-in stem)
  // (round 07, both critics, the approved act's faults not to be copied: the scorch was black cubes with no shape (cineMagicFx's opt-in scarCol: burnt
  //  earth, dark browns and an ash grey); the bolt's channel stood frozen through its slowed frames (opt-in crackle: a new channel every half frame of
  //  its clock, every two frames of the film at a quarter speed))
  const SCORCH = [0x3b2c22, 0x4a382a, 0x2f2620, 0x5b5148];
  ATK.effects.fireFx.flashHold = true;   // (round 08, both critics: the burst's third frame showed grass and a hard yellow edge: the white held through it, cineMagicFx's opt-in)
  ATK.effects.fireFx.scarCol = SCORCH; ATK.effects.boltFx.scarCol = SCORCH; ATK.effects.boltFx.crackle = .5;
  const ATK_MEN = [...ATK.archers.map(m => ({ ...m, crowd: 'archers', t: ATK.times.TB })), ...ATK.men.map(m => ({ ...m, crowd: 'qi', t: ATK.times.TFs }))];
  // where each lies once it is over (the scene's time 5 s after its blast), for his copy in the shots after
  const restOf = m => { m.at(m.t + 5); m.fig.updateMatrixWorld(true); const p = m.fig.position; return { x: p.x, z: p.z, yaw: m.fig.rotation.y }; };
  for (const m of ATK_MEN) m.rest = restOf(m);
  // (the battle's own men where these twelve are: inside a blast's reach, or within a metre of one of them, are not drawn all film long)
  for (const bm of battle.men) { if (bm.kind === 'horse') continue; const w = W_(bm.idx), near = P.BLASTS.some(q => Math.hypot(w.x - q.at[0], w.z - q.at[2]) < (q.kind === 'bolt' ? 3.2 : 4.4)) || ATK_MEN.some(m => Math.hypot(w.x - m.mark.x, w.z - m.mark.z) < 1.1);
    if (near) hidden.push({ id: bm.id, from: 0, to: 1e3 }); }
  events.push(...ATK.events.map(e => ({ ...e, n: e.kind === 'land' ? 10 : 6 })));

  function strike(b, t) {
    const id = idAt(t); NOW_B = b;
    // (the annotated build: the men first, so the arrows in their boards are placed on the boards as they are posed this frame)
    if (id === 'glowhit' || id === 'open' || id === 'arc') for (let j = 0; j < 4; j++) glowManAt(j, b);
    if (id === 'shamans') { for (const k of SH) k.t = b; glowSeqs.forEach((q, i) => q.at(b, standBody(SH[i], SH[i].mark, [GT[i].x, GT[i].z], { seed: 3 + i, y: DECK })(b))); foreSeq.at(b, foreBody(b)); }
    else { glowSeqs.forEach(q => q.arrowsAt(b)); foreSeq.arrowsAt(b); }
    // (round 16, Opus m4, Gemini m3: in 'arc' the lens flies with the glowing arrows at their own speed, and the archery kit's streak, laid back for as far as each
    //  went in a frame in the world, was a white rod a third of the frame long behind the near one. Against the lens they hardly move: no streak; MAGIC_VFX's own
    //  glowing arrow streaks for its first 3 frames only and then carries its train of stars, which stays)
    if (id === 'arc') for (const q of glowSeqs) for (const o of q.list ?? []) if (o.streak) o.streak.visible = false;
    if (id === 'glowhit') { AK[3].t = b; archerSeqs[3].at(b, glowBody3(b)); }   // (round 11: a kneeling archer of the rank behind the boards, the fifth at another depth)
  }

  /** The attack act's shots: its own bodies, effects and clock (its direct() poses only the men its shot shows). */
  // (round 06: in the slow motion the fire's billow is drawn a little smaller (the act's show 0.6 -> FACE_SHOW): at 0.6 its bright yellow, 1.5 m
  //  behind the leader's legs, bled over his blue in the lens's gather blur at f/0.15 for the shot's first 0.7 s and turned them green (camera-shots
  //  round 04's own limit). Its reach and who it throws are its size's, as before; a less open lens made the four men behind him readable)
  const FIRE_SHOW = ATK.effects.fireFx.show, FACE_SHOW = .42;
  // (round 07, both critics: the leader's boots and the ground by them went lime green in the slowed face shot for 0.7 s: the fire's lemon frames,
  //  held 16 times as long, under the dusk grade. In that shot the fire's frames 3-11 are a warmer yellow (cineMagicFx's opt-in ramp))
  const WARM_RAMP = [[0, [252, 252, 212]], [2, [253, 250, 200]], [3, [253, 232, 150]], [5, [253, 218, 100]], [7, [253, 210, 88]], [11, [252, 200, 83]], [12, [252, 191, 83]], [13, [250, 167, 80]], [14, [240, 149, 78]], [16, [205, 112, 62]], [20, [170, 92, 58]], [40, [150, 96, 70]]];
  function attack(b, t) { NOW_B = b; const face = idAt(t) === 'face'; ATK.effects.fireFx.show = face ? FACE_SHOW : FIRE_SHOW; ATK.effects.fireFx.ramp = face ? WARM_RAMP : undefined; ATK.direct(t); }

  // ================================================================== II · behind the boards; Galen's order; the answer
  // Galen on fa2's south flank: an arm straight up ("Draw!"), and down at Chu's centre ("Loose!") (ARCHERY.md, the captain)
  const PG = A.posesFor(C.galen), GAL = { x: P.GALEN.x, z: P.GALEN.z, yaw: WEST - .35 };
  const UP_G = A.pointArm(C.galen, add(PG.heroStand, { lean: -.06, headPitch: .12 }), [.2, 1, .1], { side: 'R', via: 'side' });
  const DOWN_G = A.pointArm(C.galen, add(PG.commandPoint ?? PG.heroStand, { lean: .12 }), [.1, .02, 1], { side: 'R' });
  const galenAct = A.act(C.galen, { base: A.idle(8, { base: PG.heroStand, kinds: ['chinUp', 'glance'], period: 1.6 }), beats: [
    { name: 'archers: up', at: TM.armUp, wind: add(PG.heroStand, { lean: .1, hips: [0, 0, .04] }), hit: UP_G, anticipation: 5, top: 0, strike: 4, hold: Math.round((TM.order - TM.armUp) / F) - 11, settle: 2, over: .05, give: .2, then: UP_G, show: false },
    { name: 'loose!', at: TM.order, wind: add(UP_G, { lean: -.1, spine: -.06 }), hit: DOWN_G, anticipation: 4, top: 1, strike: 4, hold: 16, settle: 10, over: .05, give: .2, then: add(PG.heroStand, { headPitch: .12 }), show: false }] });
  const galenAt = (b, t = b) => { const r = A.resolve(C.galen, { ...GAL, y: G(GAL.x, GAL.z) }, galenAct(b)); pose(C.galen, r, t, r.q); };
  // the hero archers: fa2's two front ranks (4 kneeling, 4 standing), the rank's order spread over the wait (rankOrder, since)
  const AK = C.archers.map((fig, i) => { const k = { fig, t: 0, mark: P.HERO_ARCHERS[i] }; k.archer = AR.createArcher(fig, { hand: 'L', root, fault, cheek: fig.userData.cheek ?? .04, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, back, ...rest } = q; pose(fig, { x, z, yaw, phase, stride, run, back }, k.t, rest); } }); return k; });
  const ORDER = TM.order + 5 * F, ORD = AR.rankOrder(AK.length, { order: ORDER, react: [.2, .55], seed: 5, since: SB.galen });
  const CHU_FRONT_X = -22 + 2 * 1.9 + 1.2;                                               // a step before Chu's front rank (x -18.2)
  const rankBody = AK.map((k, i) => standBody(k, k.mark, [CHU_FRONT_X, k.mark.z], { kneel: k.mark.kneel, seed: 5 + i }));
  // ---- the annotated build (C3, C4; shots 4, 11, 12): the three archers of 'behind' and 'galen' on the plan's own frames. Their releases stay the rank's; when
  //  each takes his arrow and starts his draw is the plan's: Archer 2 takes at 34 frames into 'behind' and draws from 20 into 'galen'; Archer 7 at 46 and 15;
  //  Archer 3, who carries his bow through 'behind', takes his arrow as the film cuts to Galen and draws from 11 (the plan: nocks at 2, draws from 10: a
  //  nock of 8 frames and a raise of 5 do not fit between them)
  const beatsFor = (i, takeAt, drawAt) => { const rel = ORD[i].release, hold = Math.max(8, Math.round((rel - drawAt) * 30) - AR.SHOT.draw), raise = drawAt + (AR.SHOT.overlap - AR.SHOT.raise) * F; return { hold, set: Math.max(2, Math.round((raise - takeAt) * 30) - (AR.SHOT.take + AR.SHOT.grasp + AR.SHOT.nock)) }; };
  ORD[2].beats = beatsFor(2, bh(34), gl(20)); ORD[7].beats = beatsFor(7, bh(46), gl(15)); ORD[3].beats = beatsFor(3, bh(51), gl(11));
  const pulse = (s, at, up, hold, down) => smooth(at, at + up * F, s) * (1 - smooth(at + (up + hold) * F, at + (up + hold + down) * F, s));
  // Archer 3 kneeling behind Ally 6 in 'glowhit': he looks up at the arrows, ducks his head as the last one comes in, then looks at it standing in the board before him
  const glowBody3 = s => { const q = rankBody[3](s), upK = smooth(gh(8), gh(13), s) * (1 - smooth(gh(26), gh(28), s)), duck = pulse(s, gh(27), 2, 3, 6), after = smooth(gh(34), gh(40), s);
    return { ...q, headPitch: (q.headPitch ?? 0) + .34 * upK - .32 * duck + .14 * after, lean: (q.lean ?? 0) + .12 * duck, spine: (q.spine ?? 0) + .05 * duck }; };
  const behindBody = {
    // Archer 2: his head down under the rim; a flinch of 4 frames as the man beside his file is struck, and he does not look round; then he takes an arrow
    2: s => { const q = rankBody[2](s), down = 1 - smooth(bh(34), bh(42), s), fl = pulse(s, bh(28), 2, 2, 6); return { ...q, headPitch: (q.headPitch ?? 0) - .24 * down - .2 * fl, lean: (q.lean ?? 0) + .05 * down + .14 * fl, spine: (q.spine ?? 0) + .07 * fl }; },
    // Archer 7: he watches the sky; ducks his head and rocks back, his knees giving, as the arrows land before him (the plan's step back: his feet stay, so
    //  nothing slides); straightens, and takes an arrow
    7: s => { const q = rankBody[7](s), sky = 1 - smooth(bh(31), bh(34), s), duck = pulse(s, bh(33), 3, 7, 6); return { ...q, headPitch: (q.headPitch ?? 0) + .3 * sky - .36 * duck, lean: (q.lean ?? 0) - .1 * duck, spine: (q.spine ?? 0) + .1 * duck, crouch: (q.crouch ?? 0) + .12 * duck }; },
  };
  // Archer 3 carries his bow through 'behind' (the kit's carry: the arms are the pose's): he starts back from the man falling before him (the chest up and back,
  // the bow dipping), leans in with his free hand out to the man's shoulder on a straight arm, and his head comes up toward Chu
  const behind3 = (() => { const fig = AK[3].fig; let R = null;
    const make = () => { const { x, z, yaw, y, ...kn } = rankBody[3](bh(40)), fw = [-Math.sin(yaw), -Math.cos(yaw)], rt = [Math.cos(yaw), -Math.sin(yaw)];
      // where the fallen man's chest is from his own shoulder, in his mark's frame [right, up, forward]
      let toward = [-1, -.5, .1];
      if (glowDown) { glowManAt(3, bh(41));   /* (on his knees, about to go over) */ GLOW_MEN[3].updateMatrixWorld(true); const c = GLOW_MEN[3].chest.getWorldPosition(v(0, 0, 0)), dx = c.x - x, dz = c.z - z, to = [dx * rt[0] + dz * rt[1], c.y - (y + .95), dx * fw[0] + dz * fw[1]], n = Math.hypot(...to) || 1; toward = to.map(q => q / n); }
      const tw = clamp(Math.atan2(-toward[0], Math.max(.2, toward[2])), -1, 1), west = wrapA(WEST - yaw);   // (Chu is to the west: his head is turned there, as the kit turns it)
      const LOW = { ...kn, ...A.reach(fig, kn, { side: 'L', toward: [-.3, -1, .3], extend: .9, blade: null }), ...A.reach(fig, kn, { side: 'R', toward: [.2, -1, .15], extend: .9, blade: null }), headYaw: clamp(west, -1.3, 1.3) };
      const BACK = add(LOW, { lean: -.2, spine: -.1, headPitch: .05 });
      const INB = { ...add(LOW, { lean: .3, spine: .1, headPitch: -.12, twist: tw * .8 }), headYaw: clamp(west - tw * .8, -1.3, 1.3) }, IN = { ...INB, ...A.reach(fig, INB, { side: 'R', toward, extend: 1, blade: null }) };
      const UP = add(LOW, { lean: .03, headPitch: .1 });
      return { LOW, BACK, IN, UP }; };
    return s => { R ??= make(); const live = rankBody[3](s), kB = pulse(s, bh(31), 3, 3, 4), kIn = smooth(bh(38), bh(46), s) * (1 - smooth(bh(49), bh(56), s)), kUp = smooth(bh(50), bh(56), s);
      let p = A.blendPose(R.LOW, R.BACK, kB, fig); p = A.blendPose(p, R.IN, kIn, fig); p = A.blendPose(p, R.UP, kUp, fig);
      return { ...p, x: live.x, z: live.z, yaw: live.yaw, y: live.y, lean: (p.lean ?? 0) + (live.lean - .05), tilt: live.tilt, spine: (p.spine ?? 0) + live.spine }; }; })();
  // Chu's men a step before their front, whom the heroes' arrows strike: down where they stand (ARCHERY.md, the struck body answers on the hit frame)
  const SHOOTER = 5, SK = AK[SHOOTER];
  const SLOW5 = (globalThis.process?.env?.SLOW5 ?? "5,0,1,6,3").split(",").map(Number).map(i => AK[i]);   // (round 12, M1: the archer and four of his rank in the slow motion: kneeling before him, standing and kneeling beyond)
  // (round 14, B1: the man the archer shoots turned 20 degrees toward the arrival lens, so the arrow comes across his chest from his right and its shaft stands out past his right shoulder)
  const STRUCK = [C.bogs[2], C.bogs[3], C.bogs[4]].map((fig, j) => ({ fig, x: CHU_FRONT_X + .3 * (j - 1) ** 2, z: [3.0   /* (the annotated build, shot 19: 3.4 put Bog 2's helmet 0.6 head-widths from Bog 9's face from the land lens, on the box figures) */, SK.mark.z, 9.8][j], yaw: EAST + (j - 1) * .18 + (j === 1 ? B1_ENV[2] ?? .6 : 0) }));
  STRUCK[1].x = SK.mark.x - SHOT2.distance;                                               // the archer's shot's man: its distance away on its line
  for (const m of STRUCK) { m.P = A.posesFor(m.fig); m.hits = []; }
  const struckAt = (j, s, t = s) => { const m = STRUCK[j]; if (m.down && s >= m.down.at) { const p = m.down(s), up = j === 1 ? 1.05 * smooth(m.down.at + 2 * F, m.down.at + 9 * F, s) : 0; placed(m.fig, up ? { ...p, headPitch: (p.headPitch ?? 0) + up } : p, t); return; }   /* (cycle 2: the archer's man, on his knees: his face up to the lens, in pain) */ const st = AR.stagger(m.hits, s, { mass: 1, facing: m.yaw }); play(m.fig, { x: m.x + st.push[0], z: m.z + st.push[1], yaw: m.yaw }, add(A.idle(50 + j, { base: j === 1 ? A.blendPose(m.P.ready, m.P.restStand, .65) : m.P.ready, kinds: ['shiftFoot', 'glance'], period: 1.1 })(s), { lean: st.lean, twist: st.twist, spine: st.spine, headPitch: st.headPitch }), t); };
  // ---- the archer's shot (cineArcherShot.archerShot; CAMERA_SHOTS.md section 17): archer 5 at the man in the middle, through his own kit's shooter
  const S2 = STRUCK[1], shooterBody = rankBody[SHOOTER];
  S2.fig.updateMatrixWorld(true);
  const depthOf = fig => fig.spec?.torso?.size?.[2] ?? .3;
  struckAt(1, TM2.hit - F); S2.fig.updateMatrixWorld(true);
  // (round 07: high in his chest, on his board's side, clear of his sword hand) (round 14, B1: low in his chest and on his right, so the shaft that comes down out of
  //  the sky stands out past his shoulder: high in it, it rose in front of his face)
  const AIM2 = S2.fig.chest.localToWorld(v(B1_ENV[0] ?? .18, B1_ENV[1] ?? .05, -depthOf(S2.fig) / 2 - .03));
  const LOST2 = attackClock.lost(ST.behind);   // (the archer's shot's scene clock is the battle's plus the attack act's lost time: cineArcherShot's ramp is the story's base)
  // (round 13, Opus B1, the user's 0:04 fault in another shot: his arrow went straight at the chest and came in flat at chest height while his rank's came
  //  down from the sky. He looses with his rank: the shot is aimed at its far point, 40 degrees up as the rank aims (REAL), and arrives on the real arc that
  //  ends IN the chest, 52 degrees down, its tail high; out of the bow on its own arc until the cut to the arrival, on the arrival's arc from the cut. The
  //  archer's shot's lenses and clock are as they were (CAMERA S13): only the aim and the flight change)
  const SW2 = timeRamp(TM2.keys)(TM2.cutToHit);   // (the archer's shot's scene time at the cut to the arrival)
  const realShooter = (inner, from, real, R = REAL, sw = null) => args => {
    const half = .5 / (args.fps ?? 30), to = real?.isVector3 ? real.toArray() : real, res = inner({ ...args, target: farPoint(from, to, R.speed, R.up, from[1]), time: null, speed: R.speed }), sh = res.shots.list[0];
    Object.assign(sh, { real, dur: args.time + half, sw }); realize(sh, R);
    return { ...res, flight: sh.flight, times: { ...res.times, hit: sh.flight.hit } }; };
  const SEQ2 = archerShot({ archer: SK.fig, base: { x: SK.mark.x, z: SK.mark.z }, target: S2.fig, aim: AIM2, times: TM2, side: 1,
    shooter: realShooter(SK.archer.shooter({ body: shooterBody, stick: { ...AR.bodyBox(S2.fig, 'chest', { armour: .03 }), ...CHEST_FRONT, poseAt: sc => struckAt(1, sc - LOST2), sink: .1 }, sink: .14, clear: .3 }), [SK.mark.x, G0 + 1.4, SK.mark.z], AIM2.clone(), REAL_BODY, SW2) });
  SEQ2.loose.shots.solveAll();
  { const a = SEQ2.flight.arrival; if (a) SEQ2.impact.dir = [a.x, a.y, a.z]; }   // (the shake goes the way the arrow came: down out of the sky)
  // (round 12, Gemini M2: he was struck on the archer's shot's own clock and posed on the battle's after it, 2.23 s behind: in 'Into Chu's centre' he stood up
  //  again for 1.1 s and went down a second time. Everything of his on the battle's clock; the shot's own scene time less the attack act's lost time)
  // (round 13: the struck men of Chu answer the way the blow went: the alliance's arrows fly west, and dir [1, 0] had them answer as if struck from behind)
  S2.hits.push({ t: BT(TM2.hit), dir: [-1, 0], w: 1.3, side: 0 });
  // (round 13, Opus B1: struck from above, his head and chest go down and back: over backwards (BODY S17's 'back', flat 13 frames after), the arrow standing up out of
  //  his chest; on his knees and then onto his face it was pushed into the ground under him)
  const B1K = (globalThis.process?.env?.B1K ?? 'knees,-1,0,1').split(',');
  S2.down = A.collapse(S2.fig, { at: BT(TM2.hit) + F, kind: B1K[0], from: S2.P.ready, mark: { x: S2.x, z: S2.z, yaw: S2.yaw }, dir: [+B1K[1], +B1K[2]], stay: B1K[3] === '1', ground: G });
  const sc2 = SEQ2.clock;
  impacts.push({ ...SEQ2.impact, t: BT(TM2.hit) });   // (round 07, Gemini M3: SEQ2's times are its own clock's, before the attack act's lost time; the battle's is BT of the film's arrival)
  // ---- the rank's shots: the volley at the order (into the ground and the boards before Chu's front: 29 m on a low arc), the second volley
  // into the two men left and the ground, the third (in "Volley after volley") into Chu's centre. Archer 5 looses only in the archer's shot.
  // (round 10, the user at 0:04 and 0:21: the rank lobs its arrows (time, 2.0-2.3 s: 35-45 degrees up, in steep), and the second volley is loosed by his
  //  neighbours round the archer's shot (draw, slow: ARCHERY S3, the rank each at his own moment), up over sky and down into land)
  const V2 = SB.slow - .05, V3 = SB.volleys + .55, ORD2 = AR.rankOrder(AK.length, { order: V2, react: [.05, .45], seed: 9 }), ORD3 = AR.rankOrder(AK.length, { order: V3, react: [.05, .5], seed: 13 });
  const groundNear = (i, n) => [CHU_FRONT_X - 1.5 - 7 * hash(i, 4 + n), G0, 2.4 + 9 * hash(i, 5 + n)];
  const LK = (globalThis.process?.env?.LK ?? 'knees,-1,0,1;knees,-1,0,0;knees,-1,0,1').split(';').map(q => q.split(','));
  const STRUCK_SEAT = (globalThis.process?.env?.SEAT ?? '-.18,.05;0,.1;-.18,.05').split(';').map(q => q.split(',').map(Number));   // (round 14: [x, y] in the chest's frame; +x his right)
  // (round 11, Opus M5, Gemini B1 and B3: the man the archer's arrow strikes stood among battle copies kept in front of the lens, an arrow through one's board,
  //  and in "Into Chu's centre" the three struck went down and left an empty field. Two of his own rank stand beside him, full figures (the five of Chu's
  //  front: Bog 2, these two, Bog 3, Bog 4), a pace back and 1.7 m to each side, off his arrow's line: each turns to him on the frame he is struck, and
  //  tips his board up to the sky as the next volley comes down, as ARCHERY S4's shield line does, and stays on his feet behind it)
  // (round 14, Gemini M2: in 'land' their boards were held high and square over their heads, black backs over both faces for 0.73 s, and no arrow struck them.
  //  ARCHERY S4's rain: crouched behind boards tipped up to the arrows at chest height, the face over the rim; the second volley puts an arrow in each board
  //  (archers 2 and 7), and each answers it (AR.stagger) and sinks lower behind it)
  const BOARD_SHOTS = { 2: 0, 7: 1 };
  const BSEAT = (globalThis.process?.env?.BSEAT ?? '.24,.38;.2,.3').split(';').map(q => q.split(',').map(Number));   // (round 14: where in the board each goes: low in it and to its outer side (tools/shaft.mjs against the face over the rim), so the shaft stands below and beside the face that looks over it)   // (round 14: archer -> the comrade whose board his second arrow goes into)
  const boardHitAt = cj => { const i = +Object.keys(BOARD_SHOTS).find(k => BOARD_SHOTS[k] === cj); return ORD2[i].release + 2.05 + .2 * hash(i, 6); };   // (its arrival: the shot's release and time below)
  // (the annotated build, C6; the user's note of 18:40, point 1, applied to Chu: while the volley lands each holds his board level over his head, his face seen
  //  under it from the low lens; an arrow goes into each board; then Bog 9 lets his down to his chest and looks over its rim (ARCHERY S4's peek), and Bog 11 stays
  //  under his, lower. And each turns his head and trunk TO the struck man, starting 2 and 4 frames after the hit (the copy's turned away from him, and began
  //  3 frames and 1 frame before the blow))
  const COMRADES = [C.bogs[9], C.bogs[11]].map((fig, j) => { const Pf = A.posesFor(fig), side = j ? 1 : -1, hitT = BT(TM2.hit), peek = boardHitAt(j) + .3 + .12 * j;
    const tipUp = (a, base) => S.aimBoard(fig, base, { normal: [0, Math.sin(a), Math.cos(a)], up: [0, Math.cos(a), -Math.sin(a)] });
    const X = S2.x - [.9, .7][j], Z = S2.z + 1.7 * side, YAW = EAST + [.1, -.12][j], toHim = clamp(wrapA(yawTo(X, Z, S2.x, S2.z) - YAW), -1.2, 1.2);
    const OVER = tipUp([1.05, 1.1][j], A.addPose(A.blendPose(Pf.shieldHigh, Pf.shieldCrush, .3 + .12 * j), { headPitch: .1, lean: -.03 }));     // over his head, nearly level
    const LOWER = tipUp(1.05, A.addPose(A.blendPose(Pf.shieldHigh, Pf.shieldCrush, .62), { headPitch: .04 }));                                 // lower under it, after the blow
    const PEEK = tipUp(.56, A.addPose(Pf.shieldBrace, { headPitch: .04, lean: -.06, headYaw: .2 * side }));                                     // let down to his chest: his eyes over the rim
    const TURN = A.addPose(A.blendPose(Pf.ready, Pf.shieldBrace, .45, fig), { headYaw: toHim * .62, twist: toHim * .22, lean: -.12 }), STARE = A.addPose(A.blendPose(Pf.ready, Pf.shieldBrace, .55, fig), { headYaw: toHim * .5, twist: toHim * .15 });
    const upAt = V2 + 1.6 + .2 * j, upHold = Math.max(6, Math.round((peek - upAt) * 30) - (j ? 0 : 12));
    const act = A.act(fig, { base: A.idle(120 + j, { base: Pf.ready, kinds: ['shiftFoot', 'glance'], period: 1.0 + .2 * j }), beats: [
      { name: 'he sees him struck', at: hitT + (7 + 2 * j) * F, wind: Pf.ready, hit: TURN, anticipation: 1, top: 0, strike: 4, hold: 10, settle: 8, then: STARE, show: false },
      { name: 'the board up to the volley', at: upAt, wind: Pf.shieldBrace, hit: OVER, anticipation: 3, top: 0, strike: 6, hold: upHold, settle: 4, then: LOWER, show: false },
      ...(j === 0 ? [{ name: 'over the rim', at: peek, wind: LOWER, hit: PEEK, anticipation: 4, top: 0, strike: 8, hold: 400, settle: 8, then: PEEK, show: false }] : [])] });
    return { fig, x: X, z: Z, yaw: YAW, act, hits: [] }; });
  const comradeAt = (j, b, t = b) => { const c = COMRADES[j], st = AR.stagger(c.hits, b, { mass: 1, facing: c.yaw }); play(c.fig, { x: c.x + st.push[0], z: c.z + st.push[1], yaw: c.yaw }, add(c.act(b), { lean: st.lean, twist: st.twist, spine: st.spine, headPitch: st.headPitch }), t); };
  const comradesAt = b => { for (let j = 0; j < COMRADES.length; j++) comradeAt(j, b); };
  // (round 15, Gemini M2: in 'slow' the four beside him held their full draw 2.4 s and loosed in its last 0.7 s. Each looses inside the slow stretch at his own moment
  //  (film time: ARCHERY S3, nobody together): the release comes that many frames earlier in his hold; his anchor, and where and when his arrow arrives, as before)
  // (the annotated build: act II starts half a second later in the film (C3), and so does each of these)
  const SLOW_REL = { 6: 23.05, 0: 23.55, 3: 24.05, 1: 24.6 };
  const slowEarly = i => (SLOW_REL[i] ? clamp(Math.round((ORD2[i].release - BT(SLOW_REL[i])) * 30), 0, ORD2[i].beats.hold - 4) : 0);
  const archerSeqs = AK.map((k, i) => {
    if (i === SHOOTER) return { list: [], at: () => {}, arrowsAt: () => {}, hideArrows: () => {} };
    const list = [{ release: ORD[i].release, time: 2.1 + .2 * hash(i, 3),   /* (round 08, both critics: archer 2's flat shot went through the kneeling shield man's helmet: a slower, higher one) */ beats: { ...ORD[i].beats }, bodyAt: rankBody[i], sink: .16, name: `II: archer ${i}, the volley`, target: groundNear(i, 0) }];
    const j = i === 1 ? 0 : i === 6 ? 2 : -1, cj = BOARD_SHOTS[i] ?? -1;
    const d2 = slowEarly(i);
    list.push({ release: ORD2[i].release - d2 * F, time: (j >= 0 ? 2.0 : 2.05 + .2 * hash(i, 6)) + d2 * F, beats: { ...ORD2[i].beats, hold: ORD2[i].beats.hold - d2, take: true, set: 3 }, bodyAt: rankBody[i], sink: j >= 0 ? .12 : .16, name: j >= 0 ? `II: archer ${i} into a man of Chu` : cj >= 0 ? `II: archer ${i} into a board of Chu` : `II: archer ${i}, the second volley`,
      // (round 14, B1: low in the chest and to the side away from the land lens, in by its front, at 40 degrees down: high in it at 52, the shaft stood up out of Bog 2's face)
      target: j >= 0 ? s => (struckAt(j, s), STRUCK[j].fig.chest.localToWorld(v(STRUCK_SEAT[j][0], STRUCK_SEAT[j][1], -.2))) : cj >= 0 ? s => (comradeAt(cj, s), shieldPoint(COMRADES[cj].fig, BSEAT[cj])) : groundNear(i, 1), R: j >= 0 ? REAL_BODY : REAL,
      stick: j >= 0 ? { ...AR.bodyBox(STRUCK[j].fig, 'chest', { armour: .03 }), ...CHEST_FRONT, poseAt: s => struckAt(j, s), sink: .1 } : cj >= 0 ? { part: COMRADES[cj].fig.props.shield, poseAt: s => comradeAt(cj, s), box: boardOf(COMRADES[cj].fig), sink: .035 } : null,
      onSolved: sh => { if (cj >= 0) { COMRADES[cj].hits.push({ t: sh.flight.hit, dir: [-1, 0], w: .7, side: 0 }); impacts.push({ t: sh.flight.hit, weight: 1, stop: 0, at: sh.to.toArray(), dir: [-1, -.4, 0], by: k.fig.name, to: COMRADES[cj].fig.name, res: 'block' }); return; } if (j < 0) return; const m = STRUCK[j]; m.hits.push({ t: sh.flight.hit, dir: [-1, 0], w: 1.2, side: 0 }); m.down = A.collapse(m.fig, { at: sh.flight.hit + F, kind: LK[j][0], from: m.P.ready, mark: { x: m.x, z: m.z, yaw: m.yaw }, dir: [+LK[j][1], +LK[j][2]], stay: LK[j][3] === '1', ground: G });   /* (round 13, Opus M2: in 'land' Bog 2 folded forward over the line of his comrade in the picture: over backwards and away from him, Bog 4 onto his side away from his; the arrows in them stand up out of them) */ impacts.push({ t: sh.flight.hit, weight: 2, stop: 0, at: sh.to.toArray(), dir: [1, -.1, 0], by: k.fig.name, to: m.fig.name, res: 'hit' }); } });
    list.push({ release: ORD3[i].release, time: 2.1 + .2 * hash(i, 7), beats: { ...ORD3[i].beats, take: true, set: 3 }, bodyAt: rankBody[i], sink: .16, name: `II: archer ${i}, volley after volley`, target: [CHU_FRONT_X - 4 - 8 * hash(i, 8), G0, 1 + 10 * hash(i, 9)] });
    return k.archer.shots(list.map(({ R, ...sp }) => realShot(sp, [k.mark.x, G0 + 1.4, k.mark.z], R ?? REAL)));   // (round 12: at a real speed, REAL; round 14: into a man, REAL_BODY)
  });
  AR.solveShots([...glowSeqs, foreSeq, ...archerSeqs]);
  // (round 10, the user at 0:21: 'this archer is just shooting here by himself which doesn't make sense': the archer's shot is shot in his rank, his
  //  neighbours drawing and loosing the second volley at their own moments round him (ARCHERY S3), full figures in draw and slow)
  const RANK_SHOTS = new Set(['behind', 'galen', 'loose', 'draw', 'slow', 'up', 'volleys']), SHOT3 = ['draw', 'slow', 'up', 'hit2'];   // (the annotated build, C5: 'up', the archer's shot's third of four)
  const rateOf = t => Math.max(0, (BT(t + F / 4) - BT(t)) / (F / 4));
  function archers(b, t) {
    const id = idAt(t); NOW_B = b;
    if (id === 'galen') galenAt(b, b);   // (not in "Behind the boards": thirteen figures there were 792 draws)
    // (the men are posed first: the arrows in them ride on their parts as posed this frame)
    if (['land', 'hit2', 'slow', 'up', 'draw', 'sky'].includes(id)) for (let j = 0; j < 3; j++) struckAt(j, b);
    if (['land', 'hit2', 'slow', 'up', 'sky'].includes(id)) comradesAt(b);   // (round 11: his two neighbours of Chu's front)
    if (SHOT3.includes(id)) { SK.t = b; SEQ2.directAt(t); }
    else if (['sky', 'land'].includes(id)) SEQ2.loose.shots.arrowsAt(SEQ2.clock(t));   // (round 14: the archer's arrow stays in the man it struck, where he is in the picture)
    // (archer 5 carries his bow until his own shot: the shot's draw needs the time a take and a nock take, 1.6 s, after any release of his)
    // (the annotated build: in 'behind' Archers 2 and 7 act on the kit's body and Archer 3 carries his bow, shot 11; in the slow motion and after it ('slow', 'up')
    //  the rank's arrows are streaked by the shot's own clock: none under a quarter speed)
    const rate = id === 'slow' || id === 'up' ? rateOf(t) : 1;
    AK.forEach((k, i) => { k.t = b; if (i === SHOOTER) { if (!SHOT3.includes(id) && RANK_SHOTS.has(id)) k.archer.carry(rankBody[i](b)); return; }
      if (!RANK_SHOTS.has(id)) { archerSeqs[i].arrowsAt(b); return; }
      if (id === 'behind' && i === 3) { k.archer.carry(behind3(b)); archerSeqs[i].arrowsAt(b); return; }
      archerSeqs[i].at(b, id === 'behind' && behindBody[i] ? behindBody[i](b) : rankBody[i](b), { rate }); });
    if (RANK_SHOTS.has(id) || id === 'behind') for (let j = 0; j < 4; j++) glowManAt(j, b);
    glowSeqs.forEach(q => q.arrowsAt(b)); foreSeq.arrowsAt(b);
  }

  // ================================================================== III · the foot moves on (the crowd: the battle's fi1 and fi2 through the archers' files)
  function foot(b, t) { const id = idAt(t); NOW_B = b; glowSeqs.forEach(q => q.arrowsAt(b)); foreSeq.arrowsAt(b); archerSeqs.forEach(q => q.arrowsAt(b)); if (id === 'march' || id === 'files') for (let j = 0; j < 4; j++) glowManAt(j, b); if (id === 'march') for (const q of MARCH5) q.run(b); if (id === 'files') for (const q of FILES5) q.run(b); }

  // ================================================================== IV · the wedge (HORSE_RIDING.md acts II, V and VIII)
  // Round 04 (the critic's F1-F3): the wedge is ridden at the riding kit's gallop (magicVfxPlan: pushed off at 30.6, 14-15 m/s over the last 25 m
  // and through), and Chu's men see it coming (cineArmyBattle's plan.react). The three hero riders are the point troop's north file (the shock),
  // the right troop's back-row man (the cut from the saddle) and the left troop's first (the man bowled over): each rides his copy's own track
  // (sampled every 0.2 s, ridden by cineRide.ridePath at its gaits) and is a full figure only in the shots that need him close (HEROES; his copy
  // is hidden there, as army-rush-battle's joust does). The blows they strike are the battle's own (its riders' strikes at men on foot), on full
  // figures who stand where the battle's struck men were and brace as act VIII's line does.
  const HORSE_SIZE = P.ALLY_HORSE;
  const RIDER_IDS = ['fc1:2', 'fc3:5', 'fc2:0'];   // (the point troop's north file: the lens among the hooves stands off his side, so the horse nearest it is a full figure)
  const T_R0 = P.TIMES.wedge - 1, T_R1 = P.TIMES.through + 3;
  // (round 12, Gemini B1: in 'through' the rearing lead's forelegs came down on the trooper pulling up beside him: the two pulling up beside him are held off
  //  `wide` m more from the lead's track as they pull up)
  const track = (id, hold = Infinity, wide = 0) => { const keys = []; for (let b = T_R0; b <= T_R1 + 1e-6; b += .2) { const w = battle.horseOf(id, Math.min(b, hold)); let x = w.x, z = w.z; if (wide) { const L = battle.horseOf(RIDER_IDS[0], Math.min(b, hold)), dx = x - L.x, dz = z - L.z, n = Math.hypot(dx, dz) || 1, k = wide * smooth(hold - 1.6, hold, b); x += dx / n * k; z += dz / n * k; } keys.push([+b.toFixed(3), x, z]); } return keys; };
  // (round 10, both critics' M5: the lead stood frozen at his stop for the last 0.7 s of 'through'. HORSE_RIDING S12's end: pulled up, he rears, the forelegs
  //  up 9 frames, held 20, down 7 (ridePath's rears), where he stopped; the battle's horse turns about after, out of the picture)
  const STOP0 = BT(ST.through + .48), PATHS = RIDER_IDS.map((id, i) => R.ridePath(track(id, i === 0 ? STOP0 : Infinity), { groundAt: G, size: HORSE_SIZE, horse: C.horses[i], phase: hash(i, 77), tempo: 1 + (((i * 7) % 10) / 9 - .5) * .09, ...(i === 0 ? { rears: [{ at: STOP0 + 2 * F, up: 9, hold: 20, down: 7 }] } : {}) }));
  const MOUNTS = C.riders.map((r, i) => R.createMount(C.horses[i], r, q => pose(r, { x: q.x ?? 0, z: q.z ?? 0, yaw: q.yaw ?? 0, phase: 0, stride: 0 }, now, q)));
  let now = 0;
  const CAV_SHOTS = new Set(['horse', 'above', 'atlens', 'into', 'saddle', 'bowled', 'through']);
  const HEROES = { horse: [0] /* (round 05: rider1 out of act II's start: standing gathered, his rein arm came 0.11-0.19 m off his shoulder at 34.0, check-film-bodies; his copy stands in) */, above: [], atlens: [0], into: [0], saddle: [1], bowled: [2], through: [0] };
  const spanOf = id => { const i = CUT.findIndex(c => c.id === id); return [BT(CUT[i].at), BT(CUT[i + 1]?.at ?? CUT.end)]; };
  for (const s of CUT.filter(c => CAV_SHOTS.has(c.id))) for (const i of HEROES[s.id]) hidden.push({ id: RIDER_IDS[i], from: BT(s.at), to: BT(CUT[CUT.indexOf(s) + 1]?.at ?? ST.end) });
  // (round 11, both critics' B1 / B4, reported three rounds: the lead alone on an empty field. HORSE_RIDING S9's troop: the riders round the one in
  //  the lens are full figures too, each on his own battle man's track, at his own phase: the lead's front row (fc1:1, fc1:0) and two of its back row in
  //  the start and the gallop; his two neighbours pulling up beside him at the end (S12's held5: the troop never stops dead round the rear); a second
  //  rider through the line beside the one who bowls a man over (S12's bowl8, its troopers past). [rider (figure and horse), battle man])
  const TROOP = C.riders.length > 4 ? { horse: [[3, 'fc1:1'], [4, 'fc1:0'], [1, 'fc1:4'], [2, 'fc1:5']], atlens: [[3, 'fc1:1'], [4, 'fc1:0'], [1, 'fc1:4'], [2, 'fc1:5']], saddle: [[3, 'fc3:4']], bowled: [[3, 'fc2:1']], through: [[3, 'fc1:1']] } : {};
  // (round 15, Gemini M4: in 'through' the lens is off his right side, square to the troop's files: fc1:1 and fc1:0, pulled up one behind the other, stood on one line of
  //  sight and read as one horse with two heads and six legs. One trooper pulled up behind him (S12's held5); fc1:0 is kept out of the shot, not drawn as a copy either)
  if (C.riders.length > 4) { const i = CUT.findIndex(c => c.id === 'through'); hidden.push({ id: 'fc1:0', from: BT(CUT[i].at), to: BT(CUT[i + 1]?.at ?? ST.end) }); }
  for (const s of CUT.filter(c => TROOP[c.id])) for (const [, id] of TROOP[s.id]) hidden.push({ id, from: BT(s.at), to: BT(CUT[CUT.indexOf(s) + 1]?.at ?? ST.end) });
  // (their paths: each rider's track ridden by cineRide.ridePath at its gaits, his own phase and tempo; at the end held where the troop pulls up beside the lead)
  // (round 14, Gemini M3, Opus m2: a trooper pulled up under the rearing horse's belly and read as inside its chest: they ride on past him, as S12's held5 has its
  //  troopers gallop past, and pull up 0.9 s later and 3 m wider)
  const THROUGH_ON = (globalThis.process?.env?.THROUGH_ON ?? '-1.3').split(',').map(Number), THROUGH_WIDE = (globalThis.process?.env?.THROUGH_WIDE ?? '3.6')   /* (round 16, Opus m3, Gemini m4: 2.2 m showed his head at the lead's knee, then his horse out of the left edge) */.split(',').map(Number), onOf = (L, n) => L[n % L.length];   // (round 15: a list, a trooper each)
  const troopKey = (shot, i, id) => `${i}:${id}${shot === 'through' ? ':held' : ''}`, XP = new Map();
  for (const [shot, list] of Object.entries(TROOP)) for (const [n, [i, id]] of list.entries()) { const k = troopKey(shot, i, id); if (!XP.has(k)) XP.set(k, R.ridePath(track(id, shot === 'through' ? STOP0 + onOf(THROUGH_ON, n) : Infinity, shot === 'through' ? onOf(THROUGH_WIDE, n) : 0), { groundAt: G, size: HORSE_SIZE, horse: C.horses[i], phase: hash(i + 7 * XP.size, 81), tempo: 1 + (((i * 3 + XP.size) % 10) / 9 - .5) * .09 })); }
  const troopOf = (shot, b) => (TROOP[shot] ?? []).map(([i, id]) => ({ i, id, path: XP.get(troopKey(shot, i, id)), st: XP.get(troopKey(shot, i, id)).at(b) }));
  // the battle's own strikes by the hero riders, one in each of the three shots of horse against foot
  const blowIn = (i, shot, kinds, side) => { const [a, b] = spanOf(shot), q = battle.blowsBy(RIDER_IDS[i]).find(x => x.mounted && x.t >= a + .25 && x.t < b - .2 && kinds.includes(x.on) && (side === undefined || x.side === side));
    if (!q) throw new Error(`reedfordBattleMoves: ${RIDER_IDS[i]} strikes no man in "${shot}" (${a.toFixed(2)}-${b.toFixed(2)}): re-time the wedge (magicVfxPlan WEDGE_GO)`); return q; };
  const B_SHOCK = blowIn(0, 'into', ['body'], 1), B_SADDLE = blowIn(1, 'saddle', ['body'], 1), B_BOWL = blowIn(2, 'bowled', ['shove', 'body'], -1);
  // The cut from the saddle, as horseRidingMoves.js act VIII does it (its helpers as they are): the arm carried, wound up over the shoulder in
  // 9 frames, down in 3, through behind in 5, back to the carry; the arm aimed until the blade's last tenth is at the top of the man's head; the
  // man put under it so the blade is 3-7 cm in him (cineSwordFight.contact); a blade in a body puts him down where he stands (collapse, back).
  const reachR = (fig, base, o) => ({ ...base, ...A.reach(fig, base, { side: 'R', ...o }) });
  const cutPoses = (fig, hit, { lean = .14, twist = .28, tilt = -.1 } = {}, thru = null) => ({
    // (round 11, Gemini B4: the blade carried straight up read as a flagpole: carried forward and up at the charge, its point ahead of the horse's head)
    carry: reachR(fig, { lean: .04 }, { toward: [.42, -.25, .8], extend: .56, blade: [.12, .5, .86] }),
    wind: reachR(fig, { lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] }),
    hit: reachR(fig, { lean, twist, tilt }, { toward: hit, extend: 1, blade: 'arm' }),
    thru: reachR(fig, { lean: lean + .03, twist: twist + .25, tilt: tilt * .6 }, { toward: thru ?? [hit[0] * .55, hit[1] - .28, -.7], extend: .96, blade: 'arm' }),
  });
  const cutAt = (fig, CP, tc) => (s, carry = null) => { const f = (s - tc) * 30, mix = (a, b, k) => A.blendPose(a, b, k, fig, true), CA = carry ? carry(s) : CP.carry;   // (round 13: carry: the rider's own living carry outside the cut)
    return f < -13 ? CA : f < -4 ? mix(CA, CP.wind, ease((f + 13) / 9)) : f < -3 ? CP.wind : f <= 0 ? mix(CP.wind, CP.hit, ((f + 3) / 3) ** 1.4) : f < 5 ? mix(CP.hit, CP.thru, 1 - (1 - f / 5) ** 2) : f < 26 ? mix(CP.thru, CA, ease((f - 9) / 16)) : CA; };
  const CARRY_R = C.riders.map(r => cutPoses(r, [.5, -.85, .16]).carry);
  // (round 15, Gemini M4: from the lens off his right side the arm straight up stood over his whole face for the rear: up, out and a little back, the blade in its line, and his
  //  head turned to the lens as he shouts (tools/heads.mjs on the box figures: face 4/5 hidden before, 0/5 after, 64 degrees from the lens))
  const ALOFT = reachR(C.riders[0], { lean: -.06, twist: .12, headYaw: +(globalThis.process?.env?.ALOFT_HEAD ?? -.6) }, { toward: (globalThis.process?.env?.ALOFT_TO ?? '.45,.95,-.28').split(',').map(Number), extend: 1, blade: 'arm' });
  // (round 15: the trooper pulled up behind him answers the rear with his own sword up, 6 frames after it: nobody in the troop freezes, S12's held5)
  const ALOFT3 = C.riders[3] ? reachR(C.riders[3], { lean: -.04, twist: .08, headYaw: -.3 }, { toward: [.45, .95, -.2], extend: 1, blade: 'arm' }) : null;   // (round 14: the arm straight up, the blade in its line)
  // (round 13, Gemini round 12 M3, open: the five riders held their swords in one frozen pose, like figurines on galloping horses. Each his own carry, between two of
  //  his own (the point ahead of the horse's head, and higher and further out), and the fist going with the stride: a quarter of the way between them and back once a
  //  stride, each at his own phase of it)
  const CARRY_V = C.riders.map((r, i) => [cutPoses(r, [.5, -.85, .16]).carry, reachR(r, { lean: .06 + .02 * (i % 3) }, { toward: [.36 + .08 * ((i * 7) % 3 - 1), -.1 + .1 * ((i * 5) % 3 - 1), .84], extend: .62 + .05 * (i % 2), blade: [.16 * ((i * 3) % 3 - 1), .64, .76] })]);
  const carryOf = (i, st, b) => { const [p, q] = CARRY_V[i], k = .3 + .12 * (i % 3) + .2 * Math.sin(2 * PI * ((st?.phase ?? b * 2.4) + .31 * i)); return A.blendPose(p, q, clamp(k), C.riders[i], true); };
  // act VIII's line (horseRidingMoves.js footActs): over an idle that shifts its feet and glances, "the board up" (anticipation 2, strike 5, hold
  // 10, then braced, leaning into it) when he sees them coming (the battle's react.up), and "they come through" on the frame the horse passes him
  // (the trunk turned 0.3 off the horse's side, the head following 0.5). side: +1 the horse passes on his left
  const reactOfMan = id => (battle.byId(id)?.reacts ?? [])[0] ?? null;
  const lineAct = (fig, seed, up, pass = null, see = null) => { const Pf = A.posesFor(fig), sy = see ? clamp(see.yaw, -1.2, 1.2) : 0;
    return A.act(fig, { base: A.idle(seed, { base: Pf.ready, kinds: ['shiftFoot', 'glance'], period: 1.1 + .1 * (seed % 3) }), beats: [
      { name: 'the board up', at: up, wind: Pf.ready, hit: Pf.shieldBrace, anticipation: 2, top: 0, strike: 5, hold: 10, settle: 6, then: A.blendPose(Pf.shieldBrace, Pf.shieldCrush, .3), show: false },
      ...(pass ? [{ name: 'they come through', at: pass.t, wind: Pf.shieldBrace, hit: A.addPose(Pf.shieldCrush, { twist: -.3 * pass.side, lean: .1 }), anticipation: 2, top: 0, strike: 4, hold: 12, settle: 10, then: A.addPose(Pf.shieldBrace, { twist: -.5 * pass.side, headYaw: -.5 * pass.side }), show: false }] : []),
      ...(see ? [{ name: 'he turns to the man cut down', at: see.t + 3 * F, hit: A.addPose(A.blendPose(Pf.shieldBrace, Pf.shieldCrush, .25), { headYaw: sy * .75, twist: sy * .25, lean: -.08 }), anticipation: 0, top: 0, strike: 3, hold: 400, settle: 8, show: false }] : [])] }); };
  const riderCut = (i, blow, victim) => {
    const fig = C.riders[i], path = PATHS[i], m = MOUNTS[i], hit = BT(Math.round(filmAt(blow.t) * 30) / 30),   /* (round 10, Gemini B2: at 12 m/s a blow between two frames was drawn 0.4 m before or past the man: the contact on a frame of the film) */ st = path.at(hit), PV = A.posesFor(victim), seen = reactOfMan(battle.men[blow.to].id);
    const fwd = [-Math.sin(st.yaw), -Math.cos(st.yaw)], right = [Math.cos(st.yaw), -Math.sin(st.yaw)];
    // (he faces the horses' way in: braced at them as they came; the board up when the battle's man saw them, 4-11 frames after)
    const mark = { x: st.x + right[0] * 1.3, z: st.z + right[1] * 1.3, yaw: Math.atan2(fwd[0], fwd[1]) };
    const act = lineAct(victim, 70 + i, Math.min(seen?.up ?? hit - 1.6, hit - 1.0));
    const stand = () => { const r = A.resolve(victim, { ...mark, y: G(mark.x, mark.z) }, act(hit)); pose(victim, r, hit, r.q); victim.updateMatrixWorld(true); };
    // (the blade's last tenth aimed 8 cm under the top of his head: at 5, from this saddle, the search below found it 2-3 cm in him at most)
    now = hit; stand(); const want = victim.head.localToWorld(v(0, .6, 0)).y - (globalThis.process?.env?.CUT_IN ? +globalThis.process.env.CUT_IN : .08), body = { lean: .2, twist: .3, tilt: -.5 };
    let out = [.5, -.85, .16], CP = null, at = null;
    for (let n = 0; n < 8; n++) { CP = cutPoses(fig, out, body); m.ride(st, { hands: 'left', path, extra: CP.hit }); fig.updateMatrixWorld(true); at = fig.props.weapon.localToWorld(v(0, fig.props.tip.position.y * .9, 0)); const err = at.y - want; if (Math.abs(err) < .03) break; out = [out[0], out[1] - err / 1.6, out[2]]; }
    stand(); { const h = victim.head.localToWorld(v(0, .6, 0)); mark.x += at.x - h.x; mark.z += at.z - h.z; }
    let depth = null;
    for (let n = 0; n < 14; n++) { stand(); const c = S.contact(fig, victim, { hands: false }); depth = c.depth; if (globalThis.process?.env?.CUT_DEBUG) console.log('  cut: try', n, 'mark', mark.x.toFixed(2), mark.z.toFixed(2), 'depth', c.depth.toFixed(3), c.part); if (c.depth >= .03 && c.depth <= .07) break; const d = (.05 - clamp(c.depth, -.5, .5)) * .8; mark.x -= right[0] * d; mark.z -= right[1] * d; }
    const { x: _x, z: _z, yaw: _y, ...from } = act(hit), down = A.collapse(victim, { at: hit, kind: 'back', from, mark, dir: [fwd[0] * .9 + right[0] * .3, fwd[1] * .9 + right[1] * .3], ground: G });
    blows.push({ at: hit, by: fig.name, to: victim.name, on: 'body', kind: 'cut', lands: depth >= .02, depth });
    impacts.push({ t: hit, weight: 3, stop: 0, at: at.toArray(), dir: [fwd[0], -.3, fwd[1]], by: fig.name, to: victim.name, res: 'hit', felt: true });
    events.push(...(down.events ?? []));
    hidden.push({ id: battle.men[blow.to].id, from: spanOf(i ? 'saddle' : 'into')[0] - 1e-3, to: 1e3 });   // (the battle's struck man: the full figure is him from this shot on, his body a stand-in after)
    return { i, hit, victim, mark, down, PV, act, cut: cutAt(fig, CP, hit), depth, battleMan: battle.men[blow.to].id };
  };
  // the shock: the point's middle rider cuts down a man of Chu's front who braced in his lane (act VIII's cut, at the gallop)
  const CUT0 = riderCut(0, B_SHOCK, C.bogs[10]);
  // ... and near him a man who braced and stays on his feet as they come through (act VIII's line): where no horse's track comes within 1.15 m
  // of him over the shot (the nearer the better), 1.5-4.5 m from the man cut down
  const [I0, I1] = spanOf('into');
  const BRACER = (() => { const horses = battle.men.filter(m => m.kind === 'horse'), V0 = CUT0.mark;
    let best = null;
    for (let dx = -2.5; dx <= 2.51; dx += .5) for (let dz = -4.5; dz <= 4.51; dz += .3) { if (Math.abs(dz) < 1.5) continue; const x = V0.x + dx, z = V0.z + dz; let near = 99, when = null, hz = 0;
      for (let b = I0; b <= I1 + .15; b += 1 / 30) for (const h of horses) { const w = battle.horseOf(h.idx, b), d = Math.hypot(w.x - x, w.z - z); if (d < near) { near = d; when = b; hz = w.z - z; } }
      const score = Math.min(near, 2.2) - .2 * Math.hypot(dx, dz); if (near >= 1.15 && (!best || score > best.score)) best = { x, z, near, when, hz, score }; }
    if (!best) return null;
    const fig = C.bogs[17] ?? C.bogs[11]   /* (the annotated build, C7: Bog 17; Bog 11 stood in Chu's front under the volley 20 s before) */, yaw = EAST, left = [-Math.cos(yaw), Math.sin(yaw)], hs = Math.sign(left[1] * best.hz) || 1;
    return { fig, x: best.x, z: best.z, yaw, near: best.near, act: lineAct(fig, 81, B_SHOCK.t - 1.75 + 4 * F, { t: best.when, side: hs }, { t: CUT0.hit + 8 * F, yaw: wrapA(yawTo(best.x, best.z, V0.x, V0.z) - yaw) }) };   // (the annotated build, shot 27: he answers the cut too, 8 frames after it)
  })();
  const bracerAt = (b, t = b) => { if (BRACER) play(BRACER.fig, { x: BRACER.x, z: BRACER.z, yaw: BRACER.yaw }, BRACER.act(b), t); };
  // the cut from the saddle: the right troop's back-row rider, through the block at the gallop
  const CUT1 = riderCut(1, B_SADDLE, C.bogs[5]);
  const tSaddle = CUT1.hit;
  // a man bowled over by a horse's shoulder (act VIII): the left troop's first rider passes him shoulder to shoulder at the gallop; a shove throws a
  // man, a blade does not. He stands where the battle's man stood when the horse took him, and is thrown on its frame.
  const BOWLER = 2, BP = PATHS[BOWLER], tBowl = B_BOWL.t;
  const BOWLED = (() => { const st = BP.at(tBowl), fwd = [-Math.sin(st.yaw), -Math.cos(st.yaw)], left = [-Math.cos(st.yaw), Math.sin(st.yaw)], off = R.MODEL.barrelHalf * HORSE_SIZE + .27, ahead = .9 * R.paceOf(HORSE_SIZE);
    const x = st.x + fwd[0] * ahead + left[0] * off, z = st.z + fwd[1] * ahead + left[1] * off, fig = C.bogs[6], PB = A.posesFor(fig), yaw = Math.atan2(fwd[0], fwd[1]);
    const carry = A.carryArm(fig, {}, { toward: [.3, -1, .25], extend: .86, blade: [.2, .3, .93] }), r0 = A.resolve(fig, { x, z, yaw, y: G(x, z) }, { ...PB.ready, ...carry });
    const dir = [fwd[0] * .75 + left[0] * .66, fwd[1] * .75 + left[1] * .66], n = Math.hypot(...dir);
    const fall = S.knockdown(fig, { at: tBowl, from: [x, z], dir: [dir[0] / n, dir[1] / n], dist: 1.9, apex: .35, slide: .5, ground: G, yaw, air: 10, from0: { x: r0.x, z: r0.z, yaw: r0.yaw, y: G(x, z), ...r0.q } });
    impacts.push({ t: tBowl, weight: 2, stop: 0, at: [x, G0 + 1.2, z], dir: [dir[0] / n, 0, dir[1] / n], by: C.horses[BOWLER].name, to: fig.name, res: 'hit' });   // (by the horse: its shoulder throws him; the rider strikes no blow, and the sword check reads a blow by a man)
    events.push(...(fall.events ?? []).map(e => ({ n: e.kind === 'land' ? 14 : 5, low: .3, back: .2, size: .55, ...e })));
    hidden.push({ id: battle.men[B_BOWL.to].id, from: spanOf('bowled')[0] - 1e-3, to: 1e3 });
    return { fig, x, z, yaw, P: PB, fall, at: tBowl, carry, battleMan: battle.men[B_BOWL.to].id };
  })();
  // (his axe carried low before him, its head off the ground and its edge forward: in the kit's ready pose its edge faced his own face, check-film-grips --only=facing)
  const BOWL_WRIST = (globalThis.process?.env?.BOWL_WRIST ?? '0,3.1416,0').split(',').map(Number);   // (the hand turned over in the fall: the knockdown throws the arms wide and the axe's edge came round at his face, check-film-grips --only=facing)
  const bowledAt = (b, t = b) => { const B_ = BOWLED; if (b >= B_.at) { placed(B_.fig, { ...B_.fall(b), wristR: BOWL_WRIST }, t); return; } play(B_.fig, { x: B_.x, z: B_.z, yaw: B_.yaw }, add({ ...A.idle(66, { base: B_.P.ready, kinds: ['shiftFoot', 'glance'], period: .9 })(b), ...B_.carry }, { headPitch: -.05, lean: .12 * smooth(tBowl - 1.4, tBowl - 1.1, b) }), t); };
  function victimAt(c, b, t = b) { if (b >= c.down.at) { placed(c.victim, c.down(b), t); return; } play(c.victim, c.mark, c.act(b), t); }
  // (round 11, both critics' B1 / B4: the shock and the cut from the saddle were one or two men of Chu on an empty field. HORSE_RIDING S12's line: the man
  //  struck stands in a line of boards with his neighbours (act VIII's line5), each braced on his own beat as the riders come (lineAct: the board up),
  //  turning as a horse passes him; across the riders' way, 1.6-1.9 m apart, where no horse's track comes within 1.2 m of him over the shot)
  // (round 12, Gemini B1: in 'saddle' a horse galloped through a man of the line (1.2 m from a battle horse's middle is inside a horse's flank: 1.45 m half its length and
  //  a man), and the ridden horses' own paths were not asked at all; in 'bowled' the man thrown went into a man of the line. A man of the line stands 1.7 m and more
  //  from every battle horse, 2.1 m and more from every hero's and trooper's ridden path over the shot, and off `avoid` ([ax, az, bx, bz, r]: the thrown man's way))
  const segD = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz, k = L2 ? clamp(((x - ax) * dx + (z - az) * dz) / L2) : 0; return Math.hypot(ax + k * dx - x, az + k * dz - z); };
  const lineFor = (shot, V0, yaw, figs, seed, also = [], lens = null, avoid = [], cutDown = null) => {   // (lens: where the shot's lens stands; nobody of the line within 4.6 m of it: at the frame's edge, big and cut)
    const [I0, I1] = spanOf(shot), horses = battle.men.filter(m => m.kind === 'horse'), r = [Math.cos(yaw), -Math.sin(yaw)], f = [-Math.sin(yaw), -Math.cos(yaw)], out = [], taken = [[V0.x, V0.z], ...also];
    const cands = []; for (const k of [1, -1, 2, -2, 3, -3, 4, -4]) for (const dz of [0, .55, -.55, 1.1, -1.1]) cands.push([V0.x + r[0] * 1.75 * k + f[0] * dz, V0.z + r[1] * 1.75 * k + f[1] * dz, Math.abs(k)]);
    for (const [x, z] of cands) { if (out.length >= figs.length) break; if (taken.some(([px, pz]) => Math.hypot(px - x, pz - z) < 1.45) || (lens && Math.hypot(lens[0] - x, lens[1] - z) < 4.6)) continue;
      let near = 99, when = null, hz = 0; for (let b = I0 - .6; b <= I1 + .15; b += 1 / 30) for (const h of horses) { const w = battle.horseOf(h.idx, b), d = Math.hypot(w.x - x, w.z - z); if (d < near) { near = d; when = b; hz = (w.x - x) * r[0] + (w.z - z) * r[1]; } }
      if (near < 1.7) continue;
      if (avoid.some(([ax, az, bx, bz, rr]) => segD(x, z, ax, az, bx, bz) < rr)) continue;
      { let hn = 99; for (let b = I0 - .6; b <= I1 + .15; b += 1 / 30) for (const p of [...PATHS.map(P_ => P_.at(b)), ...troopOf(shot, b).map(q => q.st)]) hn = Math.min(hn, Math.hypot(p.x - x, p.z - z)); if (hn < 2.1) continue; }
      const j = out.length, fig = figs[j], my = Math.atan2(f[0], f[1]) + .12 * (hash(seed, j) - .5);
      out.push({ fig, x, z, yaw: my, near, act: lineAct(fig, seed + 3 * j, I0 + .1 + (.12 + .1 * j) * (hash(seed + j, 2) + .5), when !== null && near < 3.2 ? { t: when, side: -Math.sign(hz) || 1 } : null, cutDown ? { t: cutDown.t + [6, 10, 8][j % 3] * F, yaw: wrapA(yawTo(x, z, cutDown.at[0], cutDown.at[1]) - my) } : null) }); taken.push([x, z]); }
    return out; };
  const LINES = (() => { const st0 = PATHS[0].at(CUT0.hit), st1 = PATHS[1].at(CUT1.hit), st2 = BP.at(tBowl);
    // (where each shot's lens stands, as the lenses below place it: back along the horses' way from the man struck, out on his side of the lane)
    const lensNear = (m, st, back, out) => { const fx = -Math.sin(st.yaw), fz = -Math.cos(st.yaw), sx = m.x - st.x, sz = m.z - st.z; return [m.x - fx * back + sx * out, m.z - fz * back + sz * out]; };
    const lensB = (() => { const fx = -Math.sin(st2.yaw), fz = -Math.cos(st2.yaw), lx = -Math.cos(st2.yaw), lz = Math.sin(st2.yaw); return [BOWLED.x - fx * 5.6 + lx * 4.0, BOWLED.z - fz * 5.6 + lz * 4.0]; })();
    // (round 12, Opus B1: 'bowled' re-used the men of 'saddle''s line one shot before, and 'into' had the man cut down in 'saddle' a second later: each line its own men)
    const own = (i, j) => [C.bogs[i] ?? C.bogs[9], C.bogs[j] ?? C.bogs[11]], land = BOWLED.fall(tBowl + 1.4), throwWay = [[BOWLED.x, BOWLED.z, land.x, land.z, 1.9], [lensB[0], lensB[1], BOWLED.x, BOWLED.z, 1.3], [lensB[0], lensB[1], land.x, land.z, 1.3]];   // (and nobody of the line between the lens and the man thrown, where he stands and where he lands)
    return { into: lineFor('into', CUT0.mark, st0.yaw, own(15, 16), 91, BRACER ? [[BRACER.x, BRACER.z]] : [], lensNear(CUT0.mark, st0, 7.3, 1.6), [], { t: CUT0.hit, at: [CUT0.mark.x, CUT0.mark.z] }), saddle: lineFor('saddle', CUT1.mark, st1.yaw, [C.bogs[18] ?? C.bogs[9], C.bogs[19] ?? C.bogs[11]]   /* (the annotated build, C7: Bogs 18 and 19, its own men) */, 95, [], lensNear(CUT1.mark, st1, 7.2, 1.4), [], { t: CUT1.hit, at: [CUT1.mark.x, CUT1.mark.z] }), bowled: lineFor('bowled', { x: BOWLED.x, z: BOWLED.z }, st2.yaw, own(13, 14), 99, [], lensB, throwWay) }; })();
  // (round 07, Gemini M2: in 'through' the lead stopped at 44.5 and turned about on the spot, the horse leaning 30 degrees: he is held at his stop)
  const THROUGH_STOP = BT(ST.through + .48);
  // (round 14: HORSE S5's start is a standing troop, the croup down 6 frames, then the push-off and the surge; the battle's push-off came 0.65 s into the 1.3 s shot, and the shot
  //  ended on its first strides. The five full figures of the shot (their copies hidden) ride their own paths 0.45 s on; the cut after is the high wide, where they are copies)
  const HORSE_AHEAD = +(globalThis.process?.env?.HORSE_AHEAD ?? .45);   // (round 08, Gemini B2: at 0.56 s he was already 15 degrees into the turn about)
  // (round 15, Opus m2, open since round 08; Gemini m8: the five walked off. HORSE_RIDING S5's start, its keys (horseRidingMoves.js P2) in this horse's strides: each
  //  rider stands where the battle has him at the shot's start, gathers, and pushes off along the wedge's way, 12 m in 1.6 s; the lead at GO0 (film time),
  //  the four of his row 1-4 frames after him (nobody together); paths on the film's clock: the shot has no slow motion)
  const GO0 = ST.horse + +(globalThis.process?.env?.HORSE_GO ?? .35), GO_OFF = { 0: 0, 3: 2, 4: 4, 1: 1, 2: 3 }, HSTART = new Map();
  { const b0 = BT(ST.horse) + HORSE_AHEAD, a = PATHS[0].at(b0), z = PATHS[0].at(b0 + 2.5), n = Math.hypot(z.x - a.x, z.z - a.z) || 1, hx = (z.x - a.x) / n, hz = (z.z - a.z) / n, pY = R.paceOf(HORSE_SIZE);
    const starts = [[0, a], ...(TROOP.horse ?? []).map(([i, id]) => [i, XP.get(troopKey('horse', i, id)).at(b0)])];
    for (const [i, st] of starts) { const go = GO0 + GO_OFF[i] * F, keys = [[ST.horse - 1, st.x, st.z, { stop: true }], [go, st.x, st.z], [go + 1.6, st.x + hx * 12 * pY, st.z + hz * 12 * pY], [go + 2.6, st.x + hx * 26 * pY, st.z + hz * 26 * pY]];
      const p = R.ridePath(keys, { groundAt: G, size: HORSE_SIZE, horse: C.horses[i], phase: hash(i, 91), tempo: 1 + (((i * 7) % 10) / 9 - .5) * .09, yaw0: R.headingOf(hx, hz) });
      HSTART.set(i, p); events.push(...R.dustEvents(p, { from: go - .3, to: ST.above, amount: 1.2 }).map(e => ({ ...e, t: BT(e.t), hoof: true }))); } }
  function wedge(b, t) {
    now = b; const id = idAt(t);
    if (id === 'horse') { b += HORSE_AHEAD; now = b; }   // (round 14, both critics' m1/M3: the five of the start on their own push-off a half second on: the gather and the surge in the shot)
    NOW_B = b; glowSeqs.forEach(q => q.arrowsAt(b)); foreSeq.arrowsAt(b); archerSeqs.forEach(q => q.arrowsAt(b));
    if (!CAV_SHOTS.has(id)) return;
    // both reins in the left fist (hands 'left'), the sword carried up before the right shoulder; the cut in its moment
    const pathOf = i => (id === 'horse' && HSTART.has(i) ? HSTART.get(i) : PATHS[i]), whenOf = i => (id === 'horse' && HSTART.has(i) ? t : b);   // (round 15: the start, S5's)
    for (const i of HEROES[id]) { const m = MOUNTS[i], st = pathOf(i).at(whenOf(i)); C.horses[i].pose(st); let ex = i === 0 ? CUT0.cut(b, s => carryOf(0, st, s)) : i === 1 ? CUT1.cut(b, s => carryOf(1, st, s)) : carryOf(i, st, b);
      if (i === 0 && id === 'through') ex = A.blendPose(ex, ALOFT, smooth(STOP0 - .2, STOP0 + 4 * F, b), C.riders[0], true);   // (round 14, Gemini M3: S12's held5, the sword raised as he rears)
      m.put(m.keys(st, { hands: 'left', path: pathOf(i), extra: ex })); }
    for (const q0 of troopOf(id, b)) { const q = id === 'horse' && HSTART.has(q0.i) ? { ...q0, path: HSTART.get(q0.i), st: HSTART.get(q0.i).at(t) } : q0, m = MOUNTS[q.i]; C.horses[q.i].pose(q.st); let ex = carryOf(q.i, q.st, b); if (id === 'through' && q.i === 3 && ALOFT3) ex = A.blendPose(ex, ALOFT3, smooth(STOP0 + 4 * F, STOP0 + 12 * F, b), C.riders[3], true); m.put(m.keys(q.st, { hands: 'left', path: q.path, extra: ex })); }   // (round 11: the troop round him)
    if (id === 'into') { victimAt(CUT0, b, b); bracerAt(b); }
    if (id === 'saddle') victimAt(CUT1, b, b);
    if (id === 'bowled') bowledAt(b);
    for (const L of LINES[id] ?? []) play(L.fig, { x: L.x, z: L.z, yaw: L.yaw }, L.act(b), b);   // (round 11: the shield line round the man struck)
  }
  // the lead rider's path (the lenses of the wedge read it)
  const lead = b => PATHS[0].sample(b);

  // ================================================================== V · into the breach
  const script = (fig, t0, to, seed = 1, leads = A.SWING_LEAD) => {
    const keys = []; let played = null;
    const body = () => { if (played) return played; const ph = S.phrase(fig, keys, { t0, life: S.breath(seed, .6), leads }); const K = [...keys].sort((a, b) => a.f - b.f), all = []; for (let i = 1; i < K.length; i++) if (K[i].f > K[i - 1].f && K[i].pose !== K[i - 1].pose) all.push({ from: t0 + K[i - 1].f * F, to: t0 + K[i].f * F, ease: K[i].ease ?? 'smooth' }); return (played = S.keepBlade(fig, ph, all)); };
    const api = { key(f, p, e) { keys.push({ f, pose: p, ease: e }); return api; }, cut(c, f, o) { keys.push(...S.blowKeys(c, f, { hold: 3, press: .03, frames: { settle: 6 }, ...o })); return api; }, pose: t => body()(t),
      perf(mark, { free = null } = {}) { const fw = S.footwork(fig, body(), mark, { from: t0, to }); return t => { const p = free && t >= free[0] && t < free[1] ? body()(t) : fw(t); if (p.x !== undefined) return p; const m = mark(t); return { ...p, x: m.x, z: m.z, yaw: m.yaw }; }; } };   // (round 07: free: a window the phrase plays without the footwork's planted feet)
    return api;
  };
  // an axe is swung as the kit swings a sword, the right way round: its edge leads (round 02: check-film-grips --only=facing found the flat leading;
  // flat [0, 1, 0] took the study's flat-first and back-first frames from 9 to 6; AXE_FLAT=x,y,z tries another)
  const AXE_FLAT = (globalThis.process?.env?.AXE_FLAT ?? '0,1,0').split(',').filter(Boolean).map(Number);
  const axeFlat = f => (/axe/.test(f.props.weapon?.userData?.item ?? f.props.weapon?.name ?? '') && AXE_FLAT.length === 3 ? { flat: AXE_FLAT } : {});
  /** One man cut down by another (FR 10:13.23; SWORD_FIGHT.md: a cut by the middle of its blade, through; down where he stands); parried: the other's
   *  cut on his board first. Round 04 (F6, as SWORD_FIGHT.md's test does it): duck: { at } the other's level cut at his head, ducked
   *  (cineActing.dodge 'duck', act V: the duck is the wind-up of the cut that decides, which is made across the other's chest as he is at the end of
   *  his own missed cut); kick: { at } his front kick (cineActing.kick: the sole on the belly) drives the other back DRIVE m (whatBlowDoes: a kick
   *  drives or throws a man; a blade never does), and he steps after him and cuts. */
  const DRIVE = .85;
  function cutDown({ who, victim, hit, plane = 'diagonal', from, mark, line, kind = 'fold', runIn = 1.0, parried = null, duck = null, kick = null, carry = null }) {
    const KA = S.swordKit(who, { hand: 'R', shield: !!who.props.shield, ...axeFlat(who) }), KV = S.swordKit(victim, { hand: 'R', shield: !!victim.props.shield, ...axeFlat(victim) });
    const t0 = Math.min(hit - runIn - .6 - (parried ? .7 : 0), (parried?.at ?? hit) - .8), fH = Math.round((hit - t0) / F), back = [-line[0], -line[1]];
    // (round 05, critic 2's R3: two men with boards at a sword's reach met board to board, 0.07-0.31 m: in a cut the man who cuts draws his board back to
    //  his side as his trunk turns into it, SWORD_FIGHT.md: boards never within 0.6 m)
    const sideBoard = (fig, p) => ({ ...p, ...A.reach(fig, p, { side: 'L', toward: [-.82, -.42, .12], extend: .74, blade: null }) });
    const BOARDED = !!who.props.shield && (duck || kick);
    // (both men with boards: each holds his board out to his side, not before him, so the two never come within 0.6 m at a sword's reach)
    const BOTH = !!who.props.shield && !!victim.props.shield && !!(duck || kick);
    const GA = BOTH ? sideBoard(who, KA.guard) : KA.guard, GV = BOTH ? sideBoard(victim, KV.guard) : KV.guard;
    const c = duck ? KA.cut('level', { tall: .55, ...(BOARDED ? { base: sideBoard(who, KA.guard) } : {}) }) : KA.cut(plane, { tall: kick ? .8 : .62,   /* (round 07: after the kick, the cut at his chest: at .62 its wind sank Balin 0.5 m for two frames) */ ...(BOARDED ? { base: sideBoard(who, KA.guard) } : {}) });
    const show = (f, p, m, at) => play(f, m, p, at);
    // what the struck man is doing on the frame of the cut that decides: in his guard; at the end of his own missed cut (duck); getting his guard back (kick)
    const cHead = duck ? KV.cut('level', { tall: .86, ...(BOTH ? { base: GV } : {}) }) : null, STAG = A.addPose(GV, { lean: -.32, spine: -.12, headPitch: .25, hips: [0, -.03, 0] }), RECOV = A.addPose(GV, { lean: -.08, headPitch: .06 });
    const taking = duck ? cHead.through : kick ? RECOV : GV;
    const st = S.standCut(who, c, victim, { on: 'body', taking, mark, line, ground: G0, show, at: hit });
    const A0 = st.attacker, vMark = { x: st.target.x, z: st.target.z, yaw: st.target.yaw }, sa = script(who, t0, hit + 1.2, 3).key(0, GA);
    const VB = kick ? { x: vMark.x - line[0] * DRIVE, z: vMark.z - line[1] * DRIVE } : { x: vMark.x, z: vMark.z };   // (where he stands before the kick drives him back)
    const keysA = [{ f: 0, x: from[0], z: from[1] }], keysV = [{ f: 0, x: VB.x, z: VB.z }], beats = {};
    const sv = (parried || duck || kick) ? script(victim, t0, hit + .1, 7).key(0, GV) : null;
    let stB = null;
    if (parried) {
      const fB = Math.round((parried.at - t0) / F), cB = KV.cut(parried.plane ?? 'diagonal', { close: true, across: 3, ...(victim.props.shield && (duck || kick) ? { base: sideBoard(victim, KV.guard) } : {}) });
      stB = S.standCut(victim, cB, who, { on: 'board', taking: KA.takes.braced, mark: VB, stay: 'attacker', line: back, ground: G0, show, at: parried.at });
      sa.key(fB - 6, GA).key(fB, KA.takes.braced, 'in').key(fB + (duck || kick ? 7 : 10), KA.takes.braced, 'out');
      sv.cut(cB, fB, { from: GV, then: GV, stopped: true, ...(duck ? { hold: 2, frames: { settle: 3 } } : {}) });   // (a second cut of his follows 13 frames after: this one settles in 3)
      const B0 = stB.target, bk = [line[0] * -.35, line[1] * -.35];
      keysA.push({ f: fB - 5, x: B0.x, z: B0.z, yaw: B0.turn ?? 0, ease: 'smooth' }, { f: fB, x: B0.x, z: B0.z, yaw: B0.turn ?? 0 }, { f: fB + 8, x: B0.x + bk[0], z: B0.z + bk[1], yaw: B0.turn ?? 0, ease: 'out' });
      blows.push({ at: parried.at, by: victim.name, to: who.name, on: 'board', kind: 'cut', plane: parried.plane ?? 'diagonal', lands: stB.lands, depth: stB.depth });
      impacts.push({ t: parried.at, weight: 2, stop: 0, at: [B0.x, G0 + 1.3, B0.z], dir: [-line[0], 0, -line[1]], by: victim.name, to: who.name, res: 'block', felt: true });
      beats.board = parried.at;
    }
    if (duck) {
      // his cut at the head, stood for the attacker's head as he stands a little back (he stays; the other steps in), meets the air: the attacker ducks
      const fD = Math.round((duck.at - t0) / F), A_DUCK = { x: A0.x - line[0] * .8, z: A0.z - line[1] * .8 }   /* (round 08, both critics: at 0.34 m back his helmet went into the other's chest) */;
      const stH = S.standCut(victim, cHead, who, { on: 'body', parts: ['head'], taking: GA, mark: A_DUCK, line: back, ground: G0, show, at: duck.at }), B_H = stH.attacker;
      const dd = A.dodge(who, { kind: 'duck', base: GA, then: false }), heldLow = A.addPose(dd.pose, { hips: [0, 0, .02], twist: -.08 });
      sa.key(fD + dd.start, GA, 'smooth'); for (const k of dd.keys.slice(1)) sa.key(fD + k.f, k.pose, k.ease); sa.key(fH - 4, heldLow, 'smooth');
      sv.cut(cHead, fD, { from: GV, then: cHead.through, hold: 8, settle: 0, wind: 4 }).key(fH + 6, cHead.through);
      keysA.push({ f: fD - 6, x: A_DUCK.x, z: A_DUCK.z, ease: 'smooth' }, { f: fH - 3, x: A_DUCK.x, z: A_DUCK.z });
      keysV.push({ f: fD - 9, x: B_H.x + line[0] * .5, z: B_H.z + line[1] * .5, ease: 'smooth' }, { f: fD, x: B_H.x, z: B_H.z, ease: 'in' }, { f: fH - 2, x: vMark.x, z: vMark.z, ease: 'smooth' });
      blows.push({ at: duck.at, by: victim.name, to: who.name, on: 'air', kind: 'cut', plane: 'level', dodge: { who: who.name, kind: 'duck' }, lands: false, unfelt: true });
      sa.cut({ ...c, wind: heldLow }, fH, { from: heldLow, then: A.addPose(GA, { lean: .2, hips: [0, .05, .05] }), hold: 2, settle: 7, wind: 1 });
      beats.duck = duck.at;
    } else if (kick) {
      // his front kick, the sole on the other's belly (the kick stands him its reach from the man), then after him and the cut
      const fK = Math.round((kick.at - t0) / F), kk = A.kick(who, { side: 'R', tall: .5 }), A_K = { x: VB.x - line[0] * (.14 + kk.sole.ahead), z: VB.z - line[1] * (.14 + kk.sole.ahead) };
      sa.key(fK - 5, GA, 'smooth'); for (const k of kk.keys.slice(1, -1)) sa.key(fK + k.f, (({ y, airborne, ...q }) => ({ ...q, crouch: -.02, armR: GA.armR, elbowR: GA.elbowR, wristR: GA.wristR, ...(who.props.shield ? (({ armL, elbowL, wristL }) => ({ armL, elbowL, wristL }))(sideBoard(who, KA.guard)) : {}) }))(k.pose), k.ease); sa.key(fK + 9, GA, 'smooth').key(fH - 12, GA);
      sv.key(fK, GV).key(fK + 4, STAG, 'out').key(fH - 4, RECOV, 'smooth');
      keysA.push({ f: fK - 5, x: A_K.x, z: A_K.z, ease: 'smooth' }, { f: fK + 3, x: A_K.x, z: A_K.z }, { f: fH - 1, x: A0.x, z: A0.z, ease: 'smooth' });
      keysV.push({ f: fK, x: VB.x, z: VB.z }, { f: fK + 9, x: vMark.x, z: vMark.z, ease: 'out' });
      blows.push({ at: kick.at, by: who.name, to: victim.name, on: 'body', kind: 'kick', weight: 3, drives: DRIVE });
      impacts.push({ t: kick.at, weight: 3, stop: 0, at: [VB.x, G0 + .95, VB.z], dir: [line[0], 0, line[1]], by: who.name, to: victim.name, res: 'hit', felt: true });
      beats.kick = kick.at;
      sa.cut(c, fH, { from: GA, then: GA });
    } else {
      // (round 07, both critics: the two stood face to face in their guards for 0.6-1.4 s before the cut, a bind held as statues: a feint first, half a
      //  wind-up that he takes back, 30 to 17 frames before the cut)
      if (fH > 34) sa.key(fH - 30, GA).key(fH - 24, A.blendPose(GA, c.wind ?? GA, .45, who), 'smooth').key(fH - 17, GA, 'smooth');
      sa.key(fH - 14, GA);   // (as round 03 had it: with 'smooth' here check-film-grips --only=facing found Tusker's axe edge-backward 5 frames after his cut)
      // (an axe comes back to the guard slowly, in 18 frames: in 6 its head swung back past the holder's forearm, back first, check-film-grips --only=facing)
      sa.cut(c, fH, { from: GA, then: GA, ...(axeFlat(who).flat ? { stopped: true, frames: { settle: +(globalThis.process?.env?.AXE_SETTLE ?? 18) } } : {})   /* (round 05, critic 2's R5: an axe's chop bites and stops in the body: in its follow-through the head turned its edge back up the forearm, 5-9 frames, check-film-grips --only=facing; on the study no follow-through leaves it clean) */ });
    }
    if (!duck && !kick) keysA.push({ f: fH - 8, x: A0.x, z: A0.z, yaw: A0.turn ?? 0, ease: 'smooth' });
    keysA.push({ f: fH, x: A0.x, z: A0.z, yaw: A0.turn ?? 0 }, { f: fH + 40, x: A0.x, z: A0.z, yaw: A0.turn ?? 0 });
    keysV.push({ f: fH + 10, x: vMark.x, z: vMark.z });
    const sortF = ks => ks.sort((p, q) => p.f - q.f).filter((k, i, a) => i === 0 || k.f > a[i - 1].f);
    const markA = S.markPath(sortF(keysA), { t0, face: () => [vMark.x, vMark.z] }), perfA = sa.perf(markA, kick ? { free: [kick.at + 5 * F, kick.at + 12 * F] } : {});   // (round 07, Gemini M2: the footwork kept the kick's feet planted far behind his hips as the phrase went from the kick into the cut, and Balin sank 0.65 m onto his knees for four frames; for those frames the phrase's own stance)
    const perfV = sv ? sv.perf(S.markPath(sortF(keysV), { t0, face: () => [A0.x, A0.z] })) : null;
    const fromV = perfV ? (({ x, z, yaw, ...q }) => q)(perfV(hit)) : GV;
    const down = S.goDown(victim, { kind: 'cut', on: 'body', weight: 3 }, { kind, at: hit + F, from: fromV, mark: vMark, dir: line, ground: G });
    blows.push({ at: hit, by: who.name, to: victim.name, on: 'body', kind: 'cut', plane: duck ? 'level' : plane, lands: st.lands, depth: st.depth, ...(duck || kick ? { finisher: true } : {}) });
    impacts.push({ t: hit, weight: 3, stop: 0, at: [st.target.x, G0 + 1.3, st.target.z], dir: [line[0], 0, line[1]], by: who.name, to: victim.name, res: 'hit', felt: true, ...(duck || kick ? { finisher: true } : {}) });
    events.push(...(down.events ?? []));
    const stand = t => { const p0 = perfV ? perfV(t) : A.idle(61, { base: GV, kinds: ['shiftFoot'], period: .8, energy: 1 })(t);   /* (round 07: his guard lives while the other comes on) */ if (perfV) placed(victim, { ...p0, y: G(p0.x, p0.z) }, t); else play(victim, vMark, p0, t); };
    const fn = t => { placed(who, perfA(t), t); if (t >= down.at) placed(victim, down(t), t); else stand(t); };
    fn.st = st; fn.stB = stB; fn.down = down; fn.hit = hit; fn.who = who; fn.victim = victim; fn.beats = beats; fn.vMark = vMark; fn.markA = markA; return fn;
  }
  /** A fight of the battle's (magicVfxPlan.FIGHTS): the full figures stand where the engine has its two men at the last blow, the victim on his
   *  man's place, the line from the alliance's man to him; the attacker steps in from 0.9 m back. Their copies are hidden from 2 s before the
   *  first blow (the close shots) to the end. A blow marked ducked is the other's cut at his head; one 'kick' is his kick. */
  const fightOf = (key, who, victim, o = {}) => {
    const fg = FIGHT[key], hit = fg.blows.at(-1).t, a = battle.where(fg.a, hit), b = battle.where(fg.b, hit), d = Math.hypot(b.x - a.x, b.z - a.z) || 1, line = [(b.x - a.x) / d, (b.z - a.z) / d];
    const parried = fg.blows.length > 1 && fg.blows[0].on === 'board' ? { at: fg.blows[0].t, plane: o.parryPlane ?? 'diagonal' } : null;
    const dk = fg.blows.find(q => q.ducked), kq = fg.blows.find(q => q.on === 'kick');
    hidden.push({ id: fg.a, from: fg.blows[0].t - 2.2, to: hit + 2 }, { id: fg.b, from: fg.blows[0].t - 2.2, to: 1e3 });
    return cutDown({ who, victim, hit, from: [a.x - line[0] * .9, a.z - line[1] * .9], mark: { x: b.x, z: b.z }, line, parried, duck: dk ? { at: dk.t } : null, kick: kq ? { at: kq.t } : null, runIn: o.runIn ?? .5, plane: o.plane ?? 'diagonal', kind: o.kind ?? 'fold' });
  };
  // (the axes' planes: check-film-grips --only=facing found Jin's level cut and Tusker's diagonal led by the back of the head for 4-9 frames; on the study,
  //  tools/facing.mjs, these two lead with the edge. PLANES=a,b,c tries others: Jin's, Tusker's, the parry on Ally 0's board)
  const PLANE = (globalThis.process?.env?.PLANES ?? 'diagonal,overhead,level').split(',');   // (a close cut on a board is 'diagonal' or 'level' only)
  // ================================================================== round 10: the close fights, re-staged from the sword-fight test
  // (the user, 2026-12-01: "Looking at the zoomed in sword fight, they are also not as good as those in the sword fight skill tests"; both critics' B4:
  //  one parried blow and a long hold, clinches, the deciding cut and the kick unseen). Each fight is now written with swordFightMoves.js's own calls,
  //  step for step: its clash run (S3: three cuts on three parries 7 frames apart, standCut on: 'blade'), its bind (S4: an overhead on a blade held
  //  high, the knees giving, 9 frames, thrown off), its cut laid across the board (S6, rebound), its bash and its kick (S7: a bash drives a man 1 m, a
  //  kick throws him 2.6 m, S.throwDown), its duck as the wind-up (S9) and its finisher (S10: a long level cut across the chest, S.goDown where he
  //  stands). The marks are found as the test finds them: by the kit's poses, then twice more by the bodies as they are played on their feet (settle).
  //  bout({ a (who wins), b, line (a -> b), steps: [{ kind, f... }], t0, end }) -> fn(t) as cutDown's, with whereA / whereB (the marks) for the lenses.
  const LIVE = (kit, seed) => A.idle(seed, { base: kit.guard, kinds: ['shiftFoot', 'adjust'], energy: .6, alive: 1.5, rate: .55, period: 1.1, arms: .3, carry: kit.hand });
  const GIVEN = (p, k = .07) => add(p, { hips: [0, -.04, k], lean: -.15, spine: -.08, headPitch: .1 });   // (under a blow on his guard the knees give and the trunk goes back)
  function script2(fig, t0, to, seed = 1, leads = A.SWING_LEAD) {
    const keys = []; let played = null;
    const body = () => { if (played) return played; const ph = S.phrase(fig, keys, { t0, life: S.breath(seed, .6), leads }); const K = [...keys].sort((a, b) => a.f - b.f), all = []; for (let i = 1; i < K.length; i++) if (K[i].f > K[i - 1].f && K[i].pose !== K[i - 1].pose) all.push({ from: t0 + K[i - 1].f * F, to: t0 + K[i].f * F, ease: K[i].ease ?? 'smooth' }); return (played = S.keepBlade(fig, ph, all)); };
    const api = {
      key(f, p, e, name) { keys.push({ f, pose: p, ease: e, name }); return api; },
      keys(list, f0 = 0) { for (const k of list) keys.push({ ...k, f: f0 + k.f }); return api; },
      cut(c, f, { from, then = from, stopped = false, hold = 2, settle = 4, wind, top, rebound = false } = {}) {
        const fr = { ...(wind !== undefined ? { wind } : {}), ...(top !== undefined ? { top } : {}) };
        if (!rebound) keys.push(...S.blowKeys(c, f, { from, then, stopped, hold, press: stopped ? 0 : .03, frames: { settle, ...fr } }));
        else keys.push(...S.blowKeys(c, f, { from, then: c.hit, stopped: true, hold, press: 0, frames: { settle: 0, ...fr } }).slice(0, -1), { f: f + hold + 5, pose: add(c.hit, { hips: [0, -.06, -.04], lean: -.1, spine: -.04 }), ease: 'out', name: 'rebound' }, { f: f + hold + 5 + settle, pose: then, ease: 'smooth', name: 'end' });
        return api; },
      blow(bl, f, o) { keys.push(...S.blowKeys(bl, f, o)); return api; },
      pose: t => body()(t),
      perf(mark) { const fw = S.footwork(fig, body(), mark, { from: t0, to }); return t => { const p = fw(t); if (p.x !== undefined) return p; const m = mark(t); return { ...p, x: m.x, z: m.z, yaw: m.yaw }; }; },
    };
    return api;
  }
  const facingMarks = (keysA, keysB, t0) => { const pa = S.markPath(keysA, { t0 }), pb = S.markPath(keysB, { t0 }); return [S.markPath(keysA, { t0, face: t => { const p = pb(t); return [p.x, p.z]; } }), S.markPath(keysB, { t0, face: t => { const p = pa(t); return [p.x, p.z]; } })]; };
  const MK = (f, m, o = {}) => ({ f, x: m.x, z: m.z, ...(m.turn !== undefined ? { yaw: m.turn } : {}), ...o });
  const IN_AT = (f, m) => [MK(f - 5, m, { ease: 'smooth' }), MK(f, m)];
  const TT = (m, st) => ({ ...m, turn: st.target.turn });
  const showAt = (f, p, m, at) => placed(f, { ...p, x: m.x, z: m.z, yaw: m.yaw, y: G0 }, at);
  function bout({ a, b, line, start, t0, end, steps, fall: downKind = 'back', seed = 3, fallDir = null, kickTurn = 0 }) {
    const KA = S.swordKit(a, { hand: 'R', shield: !!a.props.shield, ...axeFlat(a) }), KB = S.swordKit(b, { hand: 'R', shield: !!b.props.shield, ...axeFlat(b) });
    const liveA = LIVE(KA, seed), liveB = LIVE(KB, seed + 4), L = line, BK = [-L[0], -L[1]], fr = t => Math.round((t - t0) / F), sT = f => t0 + f * F;
    const off = (m, du, dv = 0) => ({ x: m.x + L[0] * du - L[1] * dv, z: m.z + L[1] * du + L[0] * dv });
    const braced = a.props.shield ? A.idle(seed + 8, { base: KA.takes.braced, kinds: ['shiftFoot'], energy: .5, alive: 1.4, arms: .3, carry: KA.hand }) : liveA;
    const stage = prev => {
      const pA = (f, p) => (prev ? prev.A(sT(f)) : p), pB = (f, p) => (prev ? prev.B(sT(f)) : p), Lg = { ground: G0, show: showAt };
      const sA = script2(a, t0, end, seed), sB = script2(b, t0, end, seed + 4), kA = [], kB = [], beats = {}, rec = [], stood = {};
      let mA = { ...start }, mB = off(start, 2.2);   // (a sword's reach and a pace apart, as the test's ring)
      kA.push(MK(0, mA)); kB.push(MK(0, mB)); sA.key(0, liveA); sB.key(0, liveB);
      let lastA = liveA, lastB = liveB, fCut = null, fall0 = null, kick = null;
      for (const s of steps) {
        if (s.kind === 'clash') {   // S3: his diagonal on the upright blade, the level cut on his low blade, his backhand on the hanging blade
          if (s.f.length === 1) {   // (one contact: his diagonal on the upright blade, and apart)
            const f1 = s.f[0], cB1 = KB.cuts.diagonal, A1 = mA, st1 = S.standCut(b, cB1, a, { on: 'blade', parry: 'upright', pose: pB(f1, cB1.hit), mark: A1, line: BK, at: sT(f1), ...Lg }), R1 = st1.attacker, up1 = st1.taking;
            kA.push(MK(f1 - 4, A1), MK(f1, TT(A1, st1)), MK(f1 + 3, TT(A1, st1))); kB.push(MK(f1 - 9, off(R1, .6)), ...IN_AT(f1, R1), MK(f1 + 3, R1), MK(f1 + 12, off(R1, .4), { ease: 'smooth' }));
            sA.key(f1 - 5, lastA).key(f1 - 1, up1, 'out').key(f1, up1).key(f1 + 2, GIVEN(up1, .04), 'out').key(f1 + 12, KA.guard, 'smooth');
            sB.key(f1 - 9, lastB).cut(cB1, f1, { from: lastB, then: cB1.hit, stopped: true, hold: 1, settle: 0, wind: 4 }).key(f1 + 12, KB.guard, 'smooth');
            rec.push({ f: f1, t: s.t[0], by: b, to: a, on: 'blade', plane: 'diagonal', parry: 'upright', st: st1 }); mA = A1; mB = off(R1, .4); lastA = KA.guard; lastB = KB.guard; beats.clash = sT(f1); continue;
          }
          const [f1, f2, f3] = s.f, cB1 = KB.cuts.diagonal, cA2 = KA.cut('level', { tall: .5 }), cB3 = KB.cut('backhand', { tall: .5 });   /* (at .6 the backhand passed 10 cm off the hanging blade on these bodies; at .5 it is on it) */
          const A1 = mA, st1 = S.standCut(b, cB1, a, { on: 'blade', parry: 'upright', pose: pB(f1, cB1.hit), mark: A1, line: BK, at: sT(f1), ...Lg }), R1 = st1.attacker;
          const st2 = S.standCut(a, cA2, b, { on: 'blade', parry: 'low', pose: pA(f2, cA2.hit), mark: R1, line: L, at: sT(f2), ...Lg }), A2 = st2.attacker;
          const st3 = S.standCut(b, cB3, a, { on: 'blade', parry: 'hanging', pose: pB(f3, cB3.hit), mark: A2, line: BK, at: sT(f3), ...Lg }), R3 = st3.attacker;
          kA.push(MK(f1 - 4, A1), MK(f1, TT(A1, st1)), ...IN_AT(f2, A2), MK(f3, TT(A2, st3)), MK(f3 + 3, TT(A2, st3)));
          kB.push(MK(f1 - 9, off(R1, .6)), ...IN_AT(f1, R1), MK(f2, TT(R1, st2)), ...IN_AT(f3, R3), MK(f3 + 3, R3));
          const up1 = st1.taking, lowB = st2.taking, hang = st3.taking;
          sA.key(f1 - 5, lastA).key(f1 - 1, up1, 'out').key(f1, up1).key(f1 + 2, GIVEN(up1, .04), 'out').cut(cA2, f2, { from: GIVEN(up1, .04), then: cA2.hit, stopped: true, hold: 1, settle: 0, wind: 1 })
            .key(f3 - 1, hang, 'out').key(f3, hang).key(f3 + 2, GIVEN(hang), 'out').key(f3 + 12, KA.guard, 'smooth');
          sB.cut(cB1, f1, { from: lastB, then: cB1.hit, stopped: true, hold: 1, settle: 0, wind: 4 }).key(f2 - 1, lowB, 'out').key(f2, lowB).key(f2 + 2, GIVEN(lowB, .05), 'out')
            .cut(cB3, f3, { from: GIVEN(lowB, .05), then: add(cB3.hit, { lean: .04 }), stopped: true, hold: 3, settle: 0, wind: 1 }).key(f3 + 12, KB.guard, 'smooth');
          rec.push({ f: f1, t: s.t[0], by: b, to: a, on: 'blade', plane: 'diagonal', parry: 'upright', st: st1 }, { f: f2, t: s.t[1], by: a, to: b, on: 'blade', plane: 'level', parry: 'low', st: st2 }, { f: f3, t: s.t[2], by: b, to: a, on: 'blade', plane: 'backhand', parry: 'hanging', st: st3 });
          mA = A2; mB = off(R3, .5); kB.push(MK(f3 + 12, mB, { ease: 'smooth' })); lastA = KA.guard; lastB = KB.guard; beats.clash = sT(f1);
        } else if (s.kind === 'bind') {   // S4: his overhead on the blade held level over the head; the knees give; 9 frames; thrown off
          const f1 = s.f, fo = f1 + 11, cB = KB.cut('overhead', { tall: .9, step: .3 }), A4 = mA;
          const st4 = S.standCut(b, cB, a, { on: 'blade', parry: axeFlat(a).flat ? 'upright' : 'high', parryAlong: .32,   /* (an axe's haft held over the head was 29 cm off his overhead: stood up before him it takes it) */ pose: pB(f1, cB.hit), mark: A4, line: BK, at: sT(f1), ...Lg }), R4 = st4.attacker, high = st4.taking;
          kA.push(MK(f1 - 6, A4), MK(f1, TT(A4, st4)), MK(f1 + 9, TT(A4, st4)));
          kB.push(MK(f1 - 9, off(R4, .7)), ...IN_AT(f1, R4), MK(fo + 2, R4), MK(fo + 12, off(R4, .45), { ease: 'smooth' }));
          sA.key(f1 - 6, lastA).key(f1 - 1, high, 'out').key(f1, high).key(f1 + 3, GIVEN(high, .12), 'out').key(f1 + 9, GIVEN(high, .05), 'smooth').key(fo, KA.out.throwOff, 'in').key(fo + 10, KA.guard, 'smooth');
          sB.key(f1 - 9, lastB).cut(cB, f1, { from: lastB, then: add(cB.hit, { lean: .05, hips: [0, .01, .03] }), stopped: true, hold: 9, settle: 0, wind: 5, top: 2 }).key(fo, add(KB.out.thrown, { headPitch: .05 }), 'out').key(fo + 10, KB.guard, 'smooth');
          rec.push({ f: f1, t: s.t, by: b, to: a, on: 'blade', plane: 'overhead', parry: 'high', bind: 9, weight: 3, st: st4 }); mA = A4; mB = off(R4, .45); lastA = KA.guard; lastB = KB.guard; beats.bind = sT(f1);
        } else if (s.kind === 'board') {   // S6: his diagonal LAID ACROSS the board's face; the bearer driven back 0.35 m; the blade rebounds
          const f1 = s.f, cB = KB.cut('diagonal', { close: true, tall: .64, across: 3 }), A_C = mA;
          const stC = S.standCut(b, cB, a, { on: 'board', pose: pB(f1, cB.hit), taking: pA(f1, KA.takes.braced), mark: A_C, line: BK, at: sT(f1), ...Lg }), B_C = stC.attacker, A_D = off(A_C, -.35);
          const pressed = A.blendPose(KA.takes.braced, KA.takes.crushed, .4);
          kA.push(MK(f1 - 8, A_C), MK(f1, TT(A_C, stC)), MK(f1 + 8, A_D, { ease: 'out' }));
          kB.push(MK(f1 - 9, off(B_C, .6)), ...IN_AT(f1, B_C), MK(f1 + 2, B_C), MK(f1 + 12, off(B_C, .6), { ease: 'smooth' }));   /* (round 11, Opus M2: at 0.15 m the two stayed pressed together into the cut that decides, a clinch: apart a pace after the rebound, as S6 and the clash) */
          sA.key(f1 - 8, lastA).key(f1 - 3, braced, 'smooth').key(f1, add(KA.takes.braced, { lean: -.05 }), 'in').key(f1 + 2, pressed, 'out').key(f1 + 8, add(pressed, { lean: .04 }), 'out').key(f1 + 16, KA.takes.braced, 'smooth');
          sB.key(f1 - 9, lastB).cut(cB, f1, { from: lastB, then: KB.high, rebound: true, hold: 2, settle: 5, wind: 4, top: 2 }).key(f1 + 16, KB.guard, 'smooth');
          rec.push({ f: f1, t: s.t, by: b, to: a, on: 'board', plane: 'diagonal', close: true, st: stC }); mA = A_D; mB = off(B_C, .6); lastA = KA.takes.braced; lastB = KB.guard; beats.board = sT(f1);
        } else if (s.kind === 'bash') {   // S7: the board's face in his chest drives him a metre; he stays on his feet
          const f1 = s.f, B_B = mB, stB = S.standFor(a, pA(f1, KA.blows.bash.hit), b, { taking: pB(f1, KB.drawn), with: 'board', bite: -.005, stay: 'target', mark: B_B, aim: false, ground: G0, show: showAt, at: sT(f1) }), A_B = stB.attacker, B_D = off(B_B, 1.0);
          kA.push(MK(f1 - 6, mA), MK(f1, A_B, { ease: 'in' }), MK(f1 + 4, A_B));
          kB.push(MK(f1, B_B), MK(f1 + 8, B_D, { ease: 'out' }));
          sA.key(f1 - 8, lastA).blow(KA.blows.bash, f1, { from: KA.takes.braced, then: KA.takes.braced, hold: 4, frames: { settle: 5 } });
          const setB = add(KB.drawn, { lean: -.02 });
          sB.key(f1 - 4, setB, 'smooth').key(f1 + 1, setB).key(f1 + 3, KB.takes.bash, 'out').key(f1 + 8, add(KB.takes.bash, { lean: .1, headPitch: -.4 }), 'out');
          rec.push({ f: f1, t: s.t, by: a, to: b, on: 'body', kind: 'bash', drives: 1.0, weight: 2, st: stB }); mA = A_B; mB = B_D; lastA = KA.takes.braced; lastB = add(KB.takes.bash, { lean: .1, headPitch: -.4 }); beats.bash = sT(f1);
        } else if (s.kind === 'kick') {   // S7: his sole on the other's chest; it throws him 2.6 m onto his back (whatBlowDoes: a kick throws; a blade never does)
          const f1 = s.f, kk = A.kick(a, { side: 'R', tall: .5 }), B_D = mB;
          const A_K = off(B_D, -(.14 + kk.sole.ahead), -kk.sole.side), S_K = off(A_K, -.19 * (a.height ?? 2) * (a.baseScale ?? 1), .13 * (a.height ?? 2) * (a.baseScale ?? 1));
          const kicks = kk.keys.slice(1, -1).map(k => ({ ...k, pose: (({ y, airborne, ...q }) => ({ ...q, crouch: -.02, armR: KA.guard.armR, elbowR: KA.guard.elbowR, wristR: KA.guard.wristR }))(k.pose) }));
          kA.push(MK(f1 - 8, mA), MK(f1 - 5, S_K, { ease: 'smooth' }), MK(f1 - 1, A_K, { ease: 'smooth' }), MK(f1 + 5, A_K), MK(f1 + 9, S_K, { ease: 'smooth' }));
          kB.push(MK(f1 - 6, B_D), MK(f1, B_D));
          sA.key(f1 - 8, lastA).key(f1 - 3, add(KA.guard, { hips: [0, .02, .05], lean: .06, spine: .02 }), 'smooth').keys(kicks, f1).key(f1 + 9, liveA, 'smooth');
          sB.key(f1 - 6, lastB, 'smooth').key(f1, add(KB.guard, { lean: -.06, hips: [0, -.03, 0] }), 'smooth');
          rec.push({ f: f1, t: s.t, by: a, to: b, on: 'body', kind: 'kick', weight: 3, throws: 2.6 }); kick = { t: s.t, B_D }; beats.kick = sT(f1); mA = S_K;
        } else if (s.kind === 'duck') {   // S9: his cut at the head; the other is under it, the duck held as the wind-up of the cut that decides
          beats.duckF = s.f; beats.duckT = s.t;
        } else if (s.kind === 'finish') {   // S10: the cut that decides: a long level cut across the chest (from a duck), or the plane given; through; down where he stands
          const fC = s.f, fH = beats.duckF ?? null, duck = fH !== null ? A.dodge(a, { kind: 'duck', base: KA.guard, then: false }) : null, B5 = mB;
          const cHead = fH !== null ? KB.cut('level', { tall: .86 }) : null, takingB = cHead ? cHead.through : s.taking === 'recover' ? add(KB.guard, { lean: -.08, headPitch: .06, hips: [0, -.03, 0] }) : KB.guard;
          let cA; { showAt(b, takingB, { ...B5, yaw: S.facing(-L[0], -L[1]) }, sT(fC)); b.updateMatrixWorld(true); const y = b.chest.localToWorld(v(0, .38, 0)).y - G0, H = (a.height ?? 2) * (a.baseScale ?? 1); cA = s.plane && s.plane !== 'level' ? KA.cut(s.plane, { tall: .62 }) : KA.cut('level', { tall: +clamp(y / H, .45, .75).toFixed(2) }); }
          const stCut = S.standCut(a, cA, b, { on: 'body', pose: pA(fC, cA.hit), taking: pB(fC, takingB), mark: B5, line: L, at: sT(fC), ...Lg }), A_CUT = stCut.attacker;
          if (fH !== null) {
            const A_DUCK = off(A_CUT, -.34), stH = S.standCut(b, cHead, a, { on: 'body', parts: ['head'], taking: KA.guard, mark: A_DUCK, line: BK, at: sT(fH), ...Lg }), B_H = stH.attacker;
            kA.push(MK(fH - 8, mA, { ease: 'smooth' }), MK(fH - 6, A_DUCK, { ease: 'smooth' }), MK(fC - 3, A_DUCK), MK(fC, A_CUT, { ease: 'in' }), MK(fC + 24, off(A_CUT, .35, -.5), { ease: 'smooth' }));
            kB.push(MK(fH - 9, off(B_H, .5), { ease: 'smooth' }), ...IN_AT(fH, B_H), MK(fC - 2, B5, { ease: 'smooth' }));
            const heldLow = add(duck.pose, { hips: [0, 0, .02], twist: -.08 }), carried = add(KA.guard, { lean: .2, hips: [0, .05, .05] });
            sA.key(fH + duck.start - 2, lastA, 'smooth').key(fH + duck.start, KA.guard, 'smooth').keys(duck.keys.slice(1), fH).key(fC - 4, heldLow, 'smooth').cut({ ...cA, wind: heldLow }, fC, { from: heldLow, then: carried, hold: 2, settle: 7, wind: 1 }).key(fC + 27, KA.guard, 'smooth');
            sB.key(fH - 9, lastB, 'smooth').cut(cHead, fH, { from: KB.guard, then: cHead.through, hold: 8, settle: 0, wind: 4 }).key(fC + 6, cHead.through);
            rec.push({ f: fH, t: beats.duckT, by: b, to: a, on: 'air', plane: 'level', dodge: 'duck', st: stH });
          } else {
            kA.push(MK(fC - 16, mA, { ease: 'smooth' }), MK(fC - 5, A_CUT, { ease: 'smooth' }), MK(fC, A_CUT), MK(fC + 20, off(A_CUT, -.2, .45), { ease: 'smooth' }));   /* (on through, to his side: a step on along the line put him over the man folding at his feet) */
            kB.push(MK(fC - 9, mB, { ease: 'smooth' }), MK(fC, B5));
            sA.key(fC - 9, lastA, 'smooth').cut(cA, fC, { from: KA.guard, then: add(KA.guard, { lean: .16, hips: [0, .04, .05] }), hold: 2, settle: 8, wind: 5 }).key(fC + 26, KA.guard, 'smooth');
            sB.key(fC - 10, lastB, 'smooth').key(fC, takingB, 'smooth');
          }
          rec.push({ f: fC, t: s.t, by: a, to: b, on: 'body', plane: s.plane ?? 'level', finisher: true, weight: 3, st: stCut }); fCut = s.t; fall0 = { B5, stCut, cA };
        }
      }
      const [mAp, mBp] = facingMarks(kA, kB, t0), perfA = sA.perf(mAp), perfB = sB.perf(mBp);
      return { A: perfA, B: perfB, mAp, mBp, rec, beats, fCut, fall0, kick };
    };
    let P_ = stage(null); for (let i = 0; i < 2; i++) P_ = stage(P_);
    const { A: perfA, B: perfB, mAp, mBp, rec, beats, fCut, fall0, kick } = P_;
    let down = null, hit = null; const myBlows = [], myImpacts = [], myEvents = [];
    if (fCut !== null) { hit = fCut; const P0 = (({ x, z, yaw, ...q }) => q)(perfB(hit));
      if (downKind !== 'back') down = S.goDown(b, { kind: 'cut', on: 'body', weight: 3 }, { kind: downKind, at: hit + F, from: P0, mark: mBp(hit), dir: fallDir ?? L, ground: G });
      else {
        // (round 13, Opus M3: the fall began from the bout's pose on the hit frame, a long step with the front knee up, and collapse('back')'s stumble and tip about the
        //  heels swung that leg up: over backwards with his feet in the air. BODY S17's fall, as bodyActingBasics plays it: collapse('back') from his stance in a narrow
        //  stance (his feet come together in the stumbled step, over its first 5 frames), flat 13 frames after the blow, on his back with his legs straight, lifted
        //  by whatever of him is under the ground on a frame)
        const LEGS = { legL: 0, legR: 0, kneeL: 0, kneeR: 0, crouch: 0 }, narrow = { ...P0, ...LEGS, hips: [0, 0, 0], lean: Math.max(0, P0.lean ?? 0), spine: Math.max(0, P0.spine ?? 0) }; delete narrow.ankles;   // (round 14, Opus m5: from the bout's lean back his front leg swung up to the standing man's head height: S17 tips him from upright)
        const fall0 = S.goDown(b, { kind: 'cut', on: 'body', weight: 3 }, { kind: 'back', at: hit + F, from: narrow, mark: mBp(hit), dir: fallDir ?? L, ground: G, drop: true });
        down = Object.assign(t => { const p = fall0(t), k = smooth(hit + F, hit + 6 * F, t); if (p.lie === 'back') return { ...p, kneeL: 0, kneeR: 0 }; if (k >= 1) return p; const q = { ...p }; for (const key of Object.keys(LEGS)) q[key] = lerp(P0[key] ?? 0, p[key] ?? 0, k); const h0 = P0.hips ?? [0, 0, 0], h1 = p.hips ?? [0, 0, 0]; q.hips = h0.map((c, i) => lerp(c, h1[i] ?? 0, k)); return q; }, fall0, { grounded: true });
      } }
    else if (kick) { hit = kick.t; const m = mBp(hit), kc = Math.cos(kickTurn), ks = Math.sin(kickTurn); down = S.throwDown(b, { kind: 'kick', on: 'body', weight: 3 }, { at: hit, from: [m.x, m.z], dir: kickTurn ? [L[0] * kc - L[1] * ks, L[0] * ks + L[1] * kc] : L, dist: 2.6, apex: .4, slide: .5, ground: G0, yaw: m.yaw, from0: { ...perfB(hit), y: G0 } }); }
    if (down && down.at === undefined) down.at = hit;
    for (const r of rec) { const at = r.t ?? sT(r.f), st = r.st, by = r.by, to = r.to;
      myBlows.push({ at, by: by.name, to: to.name, on: r.on, kind: r.kind ?? 'cut', plane: r.plane, parry: r.parry, lands: r.on === 'air' ? false : st?.lands ?? true, depth: st?.depth ?? null, ...(r.finisher ? { finisher: true } : {}), ...(r.dodge ? { dodge: { who: to.name, kind: r.dodge }, unfelt: true } : {}), ...(r.drives ? { drives: r.drives } : {}), ...(r.throws ? { throws: r.throws } : {}), ...(r.bind ? { bind: r.bind } : {}) });
      if (r.on !== 'air') { const p = st?.point ?? null, m = mBp(at); myImpacts.push({ t: at, weight: r.weight ?? (r.on === 'body' ? 3 : 2), stop: 0, at: p ?? [m.x, G0 + 1.3, m.z], dir: by === a ? [L[0], 0, L[1]] : [BK[0], 0, BK[1]], by: by.name, to: to.name, res: r.on === 'body' ? 'hit' : 'block', felt: true, ...(r.finisher ? { finisher: true } : {}) }); } }
    myEvents.push(...(down?.events ?? []));
    const fn = t => { placed(a, perfA(t), t); if (down && t >= down.at) { const p = down(t), r = placed(b, p, t); if (down.grounded) { b.updateMatrixWorld(true); const under = G(r.x ?? p.x, r.z ?? p.z) - A.lowestOf(b); if (under > .012) placed(b, p, t, { crouch: (r.q.crouch ?? 0) - (under - .008) }); } } else placed(b, perfB(t), t); };
    const vM = fall0 ? fall0.B5 : kick.B_D, aM = fall0 ? fall0.stCut.attacker : mAp(hit);
    Object.assign(fn, { st: { target: { ...vM, yaw: mBp(hit).yaw }, attacker: { ...aM, yaw: mAp(hit).yaw }, lands: true, depth: fall0?.stCut.depth ?? null }, stB: null, down, hit, who: a, victim: b, beats, vMark: { x: vM.x, z: vM.z, yaw: mBp(hit).yaw }, markA: mAp, whereA: mAp, whereB: t => (down && t >= (down.at ?? hit) && down.place ? { ...mBp(hit), ...down.place(t) } : mBp(t)), rec: rec.map(r => ({ ...r, at: r.t ?? sT(r.f) })), myBlows, myImpacts, myEvents });
    return fn;
  }
  /** A fight of the battle's (magicVfxPlan.FIGHTS), as a bout: b where the engine has its man at the last blow, the line from the alliance's man to
   *  him; the bout's own steps (its first starts the shot's fight 1.1 s in, the pair already a sword's reach and a pace apart, in guards that live). */
  const boutOf = (key, a, b, steps, o = {}) => {
    const fg = FIGHT[key], hit = fg.blows.at(-1).t, A_ = battle.where(fg.a, hit), B_ = battle.where(fg.b, hit), d = Math.hypot(B_.x - A_.x, B_.z - A_.z) || 1, line = o.line ?? [(B_.x - A_.x) / d, (B_.z - A_.z) / d];
    const t0 = fg.blows[0].t - (o.lead ?? 1.1), end = hit + 3, fOf = t => Math.round((t - t0) / F);
    const st = steps.map(s => ({ ...s, f: Array.isArray(s.t) ? s.t.map(fOf) : fOf(s.t) }));
    hidden.push({ id: fg.a, from: t0 - .5, to: hit + 2 }, { id: fg.b, from: t0 - .5, to: 1e3 });
    // (first built from a start a sword's reach short of the battle's man; then moved so that the man who goes down is where the battle has him)
    const start0 = { x: B_.x - line[0] * 2.2, z: B_.z - line[1] * 2.2 };
    let fn = bout({ a, b, line, start: start0, t0, end, steps: st, ...o });
    const dx = B_.x - fn.vMark.x, dz = B_.z - fn.vMark.z;
    if (Math.hypot(dx, dz) > .05) { fn = bout({ a, b, line, start: { x: start0.x + dx, z: start0.z + dz }, t0, end, steps: st, ...o }); }
    blows.push(...fn.myBlows); impacts.push(...fn.myImpacts); events.push(...fn.myEvents); fn.key = key; return fn;
  };

  const FB = key => FIGHT[key].blows, SBf = (shot, n) => SB[shot] + n * F;
  // (the grass: two pairs. Ally 0 takes Bog 8's axe across his board, then cuts him down; Jin 0 takes Bog 9's diagonal on his haft, then kicks him 2.6 m onto his back)
  // (round 12, Opus M3: folded forward, Bog 8 went down onto Ally 0, two bodies in one: down where he stands and back, away from the blade, as SWORD S10's raider)
  const MEET = [boutOf('meetA', C.allies[0], C.bogs[8], [{ kind: 'board', t: FB('meetA')[0].t }, { kind: 'finish', t: FB('meetA')[1].t, plane: 'diagonal' }], { fall: 'back', seed: 11, line: [.8, -.6] }),   // (round 11, Gemini B5: from the grass lens Ally 0's back hid the cut that decides: he comes at Bog 8 from the south-west, side-on to the lens with the lens a little before him on his sword side, as the test's two-shots stand to its winner)
    boutOf('meetB', C.jins[0], C.bogs[20] ?? C.bogs[9]   /* (the annotated build, C7: Bog 20; Bog 9 stood in Chu's front under the volley) */, [{ kind: 'clash', t: [FB('meetB')[0].t] }, { kind: 'kick', t: FB('meetB')[1].t }], { seed: 15, kickTurn: +(globalThis.process?.env?.KICK_TURN ?? .5) })];   // (round 14, Gemini m3: the kicked man was thrown into the falling man's column of the picture: thrown aside)
  // (the axes, as the test's act II B: his overhead on Tusker's haft held over his head, the knees giving, a bind of 9 frames, thrown off; Tusker's cut through him)
  // (round 12, Opus M6: the axe fight, still typed by hand, is out: its time is the duel's own act II run, the test's apart, bind and off)
  // ================================================================== round 11: the duel and the board fight ARE the sword-fight test's (magicVfxDuels.js)
  // (both critics, round 11: the bouts re-typed from the test were below it: the lens on the winner's back, the fall after the slow motion, no sword let go,
  //  no pair behind. One failed fix: the method changes. Each pair plays the test's own acts by its own moves (swordFightMoves.createMoves), at its own
  //  lengths and lenses, put on the field: the duel (Ally 7, Bog 7 with his sword in his left hand) act II's clash run, then act V; the board fight (Balin,
  //  Bog 1 left-handed) act III, act II's bind and thrust before it behind the duel; a third pair (Ally 2, Bog 12) act II behind the board fight.
  //  Placed by builder/tools/duels-layout.mjs: every lens of a fight with the next pair 3-10 m behind its own, none within 3 m of a lens or before its
  //  pair, none looking into the low sun, clear of the axe fight and the grass's fallen)
  // (round 12, Opus M4 and Gemini B3: at th 20 and 200 the low sun stood 57 degrees round from where the test's sun stands to its lenses, behind the fighters, and
  //  every face of the fights was in shadow; and the pair behind stood between the two of the duel. The sun's azimuth in a pair's frame is the world's less th (the
  //  test's sun at 129.8 degrees, the film's at 166.9): each pair turned within 8 degrees of -37 (builder/tools/duels-layout.mjs of round 12), the pair behind
  //  never in the air between the two fighters, the duel's act V shift found again for its act II run on through the bind)
  const LAYOUT = { duel: { at: [-21.40, 2.50], th: -30 * PI / 180 }, board: { at: [-22.5, -5.5], th: -45 * PI / 180 }, behind: { at: [-23.74, -11.44], th: -50 * PI / 180 } };
  const PD = createDuel({ id: 'duel', q: C.allies[7], r: C.bogs[7], ...LAYOUT.duel, acts: ['duel', 'down'], from: BT(ST.duel) - .3,
    segs: [{ from: -1e9, act: 'duel', off: BT(ST.duel) - SWT.clashA }, { from: ST.duel2 - 1e-4, act: 'down', off: BT(ST.duel2) - SWT.duck5, shift: [-1.60, -1.01] }] }, { GY: G0, pose, film: filmAt });   // (act V a metre aside, so the pair's middle does not move at the cut from act II's clash run: each man moves half as much)
  const PB = createDuel({ id: 'board', q: C.balin, r: C.bogs[1], ...LAYOUT.board, acts: ['duel', 'shield'], from: BT(ST.board) - .5, segs: [{ from: -1e9, off: BT(ST.board) - SWT.block }] }, { GY: G0, pose, film: filmAt });
  const PX = C.bogs[12] ? createDuel({ id: 'behind', q: C.allies[2], r: C.bogs[12], ...LAYOUT.behind, acts: ['duel'], from: Infinity, segs: [{ from: -1e9, act: 'duel', off: BT(ST.board) - 5.3 }] }, { GY: G0, pose }) : null;
  if (Math.abs(PD.tau(BT(FINISH.duel), FINISH.duel) - SWT.cut) > 1e-3) throw new Error(`reedfordBattleMoves: the duel's cut is at scene ${PD.tau(BT(FINISH.duel), FINISH.duel).toFixed(3)}, the test's at ${SWT.cut}: magicVfxStory FINISH`);
  for (const [fg, from] of [['duel', BT(ST.duel) - .6], ['board', BT(ST.duel) - .6]]) hidden.push({ id: FIGHT[fg].a, from, to: 1e3 }, { id: FIGHT[fg].b, from, to: 1e3 });
  for (const Q of [PD, PB]) { blows.push(...Q.blows.map(x => ({ ...x, by: x.by.name, to: x.to.name }))); events.push(...Q.events.map(e => ({ n: 10, low: .3, size: .5, ...e })));
    impacts.push(...Q.blows.filter(x => x.on !== 'air').map(x => ({ t: x.at, weight: x.weight ?? 2, stop: 0, at: x.point ?? [Q.spec.at[0], G0 + 1.3, Q.spec.at[1]], dir: x.dir ?? [0, 0, 0], by: x.by.name, to: x.to.name, res: x.on === 'body' ? 'hit' : 'block', felt: true, ...(x.finisher ? { finisher: true } : {}) }))); }
  /** The two pairs as the rest of this file and the film read a fight (round 10's bouts): fn(b, t) poses it; who, victim, hit, down (where he lies), beats. */
  const pairFn = (Q, { hit, beats, hold = Infinity }) => {
    const fn = (b, t = filmAt(b)) => Q.pose(b, t, { hold }), W = b => Q.where(b, filmAt(b));
    const down = Object.assign(b => { const w = W(b).b; return { x: w.x, z: w.z, yaw: w.yaw }; }, { at: hit });
    const at = W(hit);
    return Object.assign(fn, { who: Q.q, victim: Q.r, hit, down, beats, whereA: b => W(b).a, whereB: b => W(b).b, markA: b => W(b).a, st: { attacker: at.a, target: at.b, lands: true }, vMark: at.b, pair: Q,
      standIns: b => { const w = W(b), lying = b >= hit; return [{ fig: Q.q, crowd: 'qi', state: { x: w.a.x, z: w.a.z, yaw: w.a.yaw, dead: 0, stride: 0, phase: 0, guard: .6 } }, { fig: Q.r, crowd: 'chu', state: lying ? { x: w.b.x, z: w.b.z, yaw: w.b.yaw, dead: 1, fallDir: 1, stride: 0 } : { x: w.b.x, z: w.b.z, yaw: w.b.yaw, dead: 0, stride: 0, phase: 0, guard: .6 } }]; } });
  };
  const DUEL = pairFn(PD, { hit: PD.battleOf(SWT.cut), beats: { duck: PD.battleOf(PD.times.T_DUCK) } });
  const BOARD = pairFn(PB, { hit: PB.battleOf(PB.times.T_KICK), beats: { board: PB.battleOf(PB.times.T_BLOCK), lean: PB.battleOf(PB.times.T_LEAN), sweep: PB.battleOf(PB.times.T_SWEEP), bash: PB.battleOf(PB.times.T_BASH), kick: PB.battleOf(PB.times.T_KICK) } });
  /** The test's own face beats for Balin in act III (swordFightFilm's, as army-rush-battle's duels take them), on the battle's clock. */
  const BOARD_FACES = [[SWT.block, 'resolve'], [PB.times.T_BLOCK, 'pain'], [PB.times.T_LEAN - .15, 'shout'], [PB.times.T_SWEEP, 'fury'], [PB.times.T_BASH - .12, 'shout'], [PB.times.T_KICK + .5, 'resolve']].map(([s, e]) => [PB.battleOf(s), e]);
  // the sword let go in the duel's fall (the test's drops: cineActing.dropPath), for the film to draw
  // (round 11, Gemini B5: no struck man let go of his weapon: the duel's, the test's own drop; the two cut down in the grass and by the axe fold and let go 4 frames after the blow
  //  (cineActing.collapse's release). poseAt: poses the man at a battle time, for the film to find the weapon in his hand on the frame he lets go)
  const boutDrop = fn => { const r = fn.down?.release; if (!(r > 0)) return null; const t = fn.st.target, a = fn.st.attacker, dx = t.x - a.x, dz = t.z - a.z, n = Math.hypot(dx, dz) || 1; return { fig: fn.victim, at: r, dir: [dx / n, dz / n], hand: 'R', poseAt: b => fn(b) }; };
  const DROPS = [PD.drop ? { ...PD.drop, fig: C.bogs[7], hand: 'L', poseAt: b => PD.pose(b, filmAt(b)) } : null, boutDrop(MEET[0])].filter(Boolean);
  const TEST_PAIRS = [PD, PB, PX].filter(Boolean);
  // (the last shot: the board fight held where act III leaves it, Balin over the man he kicked onto his back)
  const LAST_HOLD = SWT.up3 + .7, LAST_B = PB.battleOf(LAST_HOLD), LAST_W = PB.where(LAST_B, filmAt(LAST_B)), LAST_A = LAST_W.a, LAST_V = LAST_W.b;

  // ---- the annotated build, C9 (ANNOTATED_STORY.md shot 49): "The battle is won". Balin over the man he put down: breathing hard, his eyes on the man; his eyes and
  //  then his head come up to the field, where Chu's southern half runs for the river; his sword comes down to a hanging arm and his shoulders drop. The duel's
  //  winner runs up from the duel's place and stops at his right shoulder, a little nearer the lens, and looks where he looks.
  //  (The plan has Balin look due west, (-45, 0): from its own lens, which stands beyond the body to his south-east, that is behind him. He looks as far round to
  //  his right as a neck and a trunk go, to the south-west, where the southern half of Chu is running: his face stays in the picture.)
  const lf = n => SB.last + n * F, LAST_LOOK = [+(globalThis.process?.env?.LAST_LOOK_X ?? -30), +(globalThis.process?.env?.LAST_LOOK_Z ?? 18)];
  const LASTB = (() => { const fig = C.balin, Pb = A.posesFor(fig), base = A.blendPose(Pb.ready, Pb.restStand, .55, fig), low = A.carryArm(fig, base, 'low');
    const turn = clamp(wrapA(yawTo(LAST_A.x, LAST_A.z, LAST_LOOK[0], LAST_LOOK[1]) - LAST_A.yaw), -1.05, 1.05), idle = A.idle(77, { base, kinds: ['shiftFoot'], period: 1.0, energy: 1 });   // (no glance of the idle's own: his look is the shot's)
    return b => { const up = smooth(lf(25), lf(31), b), down = smooth(lf(36), lf(50), b), hard = 1 - .55 * down;
      let p = add(idle(b), { lean: (.08 + .03 * Math.sin(b * 5.2)) * hard - .03 * down, spine: .04 * Math.sin(b * 5.2 + .6) * hard, headPitch: .16 * (1 - up) + .5 * up, headYaw: turn * .6 * up, twist: turn * .28 * up, shrugL: -.04 * down, shrugR: -.04 * down });
      if (down > 0) p = { ...p, ...A.blendPose({ armR: p.armR, elbowR: p.elbowR, wristR: p.wristR }, { armR: low.armR, elbowR: low.elbowR, wristR: low.wristR }, down, fig) };
      return p; }; })();
  const LAST7 = (() => { const fig = C.allies[7], Pf = A.posesFor(fig), ux0 = LAST_V.x - LAST_A.x, uz0 = LAST_V.z - LAST_A.z, n = Math.hypot(ux0, uz0) || 1, u_ = [ux0 / n, uz0 / n], r_ = [Math.cos(LAST_A.yaw), -Math.sin(LAST_A.yaw)];
    const L7 = (globalThis.process?.env?.LAST7 ?? '1.45,1.05').split(',').map(Number), to = { x: LAST_A.x + r_[0] * L7[0] + u_[0] * L7[1], z: LAST_A.z + r_[1] * L7[0] + u_[1] * L7[1] };   // (at Balin's right shoulder, 1.8 m from him, nearer the lens)
    const from = PD.where(SB.last, ST.last).a, dx = to.x - from.x, dz = to.z - from.z, d = Math.hypot(dx, dz) || 1, T1 = lf(24), T0 = T1 - .25 - (d - .7) / 5.5, short = { x: to.x - dx / d * .7, z: to.z - dz / d * .7 };
    const go = runner(fig, [[T0, from.x, from.z], [T1 - .25, short.x, short.z], [T1, to.x, to.z]], { carry: 'weapon', weight: .6 });
    const stand0 = A.blendPose(Pf.ready, Pf.restStand, .6, fig), low = A.carryArm(fig, stand0, 'low'), stand = A.idle(93, { base: { ...stand0, armR: low.armR, elbowR: low.elbowR, wristR: low.wristR }, kinds: ['shiftFoot'], period: 1.1, energy: 1 });
    const yawS = yawTo(to.x, to.z, LAST_V.x, LAST_V.z), toMan = 0, toField = clamp(wrapA(yawTo(to.x, to.z, LAST_LOOK[0], LAST_LOOK[1]) - yawS), -1.05, 1.05);
    const UPPER = ['armL', 'armR', 'elbowL', 'elbowR', 'wristL', 'wristR', 'lean', 'spine', 'twist', 'headPitch', 'headYaw', 'tilt'];
    const at = b => { const w = go.at(Math.min(b, T1)), ks = b >= T1 ? 1 : 1 - smooth(.35, 1.5, w.speed ?? 1), look = smooth(lf(34), lf(40), b);
      const st = add(stand(b), { lean: .05 + .03 * Math.sin(b * 5.6 + 1), spine: .035 * Math.sin(b * 5.6 + 1.7), headPitch: .12 * (1 - look) + .25 * look, headYaw: toMan * (1 - look) + toField * .62 * look, twist: toField * .25 * look });
      if (ks >= 1) { play(fig, { x: to.x, z: to.z, yaw: yawS }, st, b); return; }
      const rs = A.runStyle(w, { carry: 'weapon', weight: .6 }); if (ks <= 0) { pose(fig, { ...w, y: G(w.x, w.z) }, b, rs); return; }
      const mixed = A.blendPose(rs, st, ks, fig), q = { ...rs }; for (const key of UPPER) if (mixed[key] !== undefined) q[key] = mixed[key];
      const dy = wrapA(yawS - w.yaw); pose(fig, { ...w, y: G(w.x, w.z), yaw: w.yaw + dy * ks, stride: (w.stride ?? 0) * (1 - ks) }, b, q); };
    return { at, to, from, T0, T1 }; })();
  // the grass at knee height: the two pairs, and men of each side running in past them, each in his own room (FR 9:55.9); then the lens goes
  // with the runners and one crosses it (FR 9:57.0-9:57.97)
  const MID = (() => { const a = MEET[0].st.target, b = MEET[1].st.target; return { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }; })();
  const GM4 = (() => { const p = [MEET[0].st.target, MEET[0].st.attacker, MEET[1].st.target, MEET[1].st.attacker]; return { x: p.reduce((s, q) => s + q.x, 0) / 4, z: p.reduce((s, q) => s + q.z, 0) / 4 }; })();
  // (the runners' line beyond the pairs from the grass lens: on its near side the study saw a runner pass 2.6 m before it, filling the frame)
  const RUN0 = SB.grass - .2, RUN1 = SB.runners + 1.6, RZ = MID.z - 5.2, Lx = b => lerp(MID.x + 12, MID.x - 9, clamp((b - RUN0) / (RUN1 - RUN0)));
  const runnerA = runner(C.allies[8], [[RUN0, MID.x + 12, RZ], [RUN1, MID.x - 9, RZ]], { carry: 'shield', weight: .7 });   // (round 10, Gemini m3: the sword stood up before his chest like a candle: the board and the blade carried as the archery test's runner carries them)
  const runnerB = runner(C.jins[1], [[SB.runners - .6, MID.x + 8, RZ - +(globalThis.process?.env?.RB_Z ?? 1.2)], [RUN1, MID.x - 4.5, RZ - +(globalThis.process?.env?.RB_Z ?? 1.2)]], { carry: 'weapon' });   // (round 16: 1.2 m beyond his line, not 2.4: between Ally 8 and Ally 2 in the picture, no longer behind Ally 8 (heads.mjs: apart to the wipe))
  // (round 16, the user's note of 18:40, 3: after the pairs of 'grass' one man ran sharp alone. A second of his side beside him, 2.5 m behind and 1.1 m beyond, and Jin's
  //  runner behind them in the few: three sharp, each in his own room, as CROWD_SHOTS S5's few runners)
  const RCX = +(globalThis.process?.env?.RC_X ?? 2.5), RCZ = +(globalThis.process?.env?.RC_Z ?? 1.0);   // (Ally 2 2.5 m behind Ally 8 and 1 m nearer the lens: to the right of him in the picture)
  const runnerC = runner(C.allies[2], [[SB.runners - .6, MID.x + 3 + RCX, RZ + RCZ], [RUN1, MID.x - 9.5 + RCX, RZ + RCZ]], { carry: 'shield', weight: .5 });   // (Ally 2, of the foot that ran in: Ally 9 is the man who crosses the lens)
  // the runner across the lens: 0.8 m before it on its line to the man it follows, crossing on the shot's last frames
  // (round 07, both critics: behind the runner the shot was his helmet's back for 1.1 s: now ahead of him, at his face, as he comes on)
  const lensRun = b => { const k = b - SB.runners, x = Lx(b); return [x - 3.4 + .35 * k, RZ + 2.4 - .25 * k]; };
  const T_WIPE = SB.duel - 5 * F, wipeAt = (() => { const [lx, lz] = lensRun(T_WIPE), sx = Lx(T_WIPE) + .6, sz = RZ, d = Math.hypot(sx - lx, sz - lz); return [lx + 1.5 * (sx - lx) / d, lz + 1.5 * (sz - lz) / d, (sx - lx) / d, (sz - lz) / d]; })();   // (round 07, Gemini M2: at 0.8 m the man who wipes the lens filled the whole frame: 1.5 m)
  // (he comes on 0.3 s before he crosses, 2 m to the side of the point he crosses, 68 degrees off the lens's axis: out of the picture; from 0.6 s before
//  and 3.6 m off the motion check saw him appear in it, the lens having turned with the runners)
const wiper = runner(C.allies[9], [[T_WIPE - .3, wipeAt[0] - 2.0 * wipeAt[3], wipeAt[1] + 2.0 * wipeAt[2]], [T_WIPE + .6, wipeAt[0] + 4.0 * wipeAt[3], wipeAt[1] - 4.0 * wipeAt[2]]], { carry: 'shield', weight: .6 });
  // (round 10, the user at 0:49: 'this soldier is fighting with air'; both critics' B1 and B3, Gemini M3: two crowd copies kept and their foes culled.
  //  The run at the knee is CROWD_SHOTS S5 / BODY_ACTING S4's runners: fi1's front rank as five full cast figures, each on his own battle man's track
  //  (the men the grass and the board fights are fought by among them), every one at his own phase; their copies are not drawn in the shot. It is
  //  cut before the first of them reaches a man of Chu: the meeting is the grass shot's)
  const RUN5 = [['fi1:0', C.allies[1]], ['fi1:1', C.allies[2]], ['fi1:2', C.allies[0]], ['fi1:3', C.balin], ['fi1:4', C.jins[0]]];
  const [RI0, RI1] = (() => { const i = CUT.findIndex(c => c.id === 'runin'); return [BT(CUT[i].at), BT(CUT[i + 1].at)]; })();
  /** Full figures on battle men's tracks over shot id (their copies not drawn in it): running as BODY_ACTING S4's runners, and when the track halts, a
   *  living idle of their own (S1), each his own seed (round 06's halted men were statues). */
  const onTracks = (id, list) => { const i = CUT.findIndex(c => c.id === id), b0 = BT(CUT[i].at), b1 = BT(CUT[i + 1]?.at ?? CUT.end);
    return list.map(([mid_, fig, more = null], k) => { const m = battle.byId(mid_), keys = [];   /* (more: b => pose keys laid on his stand: a look back) */ for (let b = b0 - .6; b <= b1 + .3 + 1e-6; b += .1) { const w = battle.where(m.idx, b); keys.push([+b.toFixed(3), w.x, w.z]); }
      hidden.push({ id: mid_, from: b0 - 1e-3, to: b1 }); const go = runner(fig, keys, { carry: fig.props.shield && fig.props.shield.visible !== false ? 'shield' : 'weapon', weight: .6 + .1 * k }), Pf = A.posesFor(fig), still = A.idle(90 + 7 * k, { base: A.blendPose(Pf.ready, Pf.heroStand, .3 + .1 * (k % 3), fig), kinds: ['shiftFoot', 'glance', 'chinUp'], period: .9 + .17 * k, energy: 1 });
      // (round 12, Gemini M1: at the halt all of them snapped in one frame into one stiff stand; Opus m4: three carried their swords level, out to the side, alike. As
      //  the speed falls from 1.5 m/s the body goes over from the run to his stand (the legs the gait's, the stride dying; the trunk, the arms and the head blended
      //  to the stand's), and each stands with his own carry, as BODY_ACTING S1's line-up: a long hanging arm, at the hip, a guard, the hip again turned out, a guard)
      const CAR = ['low', 'hip', 'guard', { toward: [.42, -.85, .3], extend: .84, blade: [.3, -.2, .93] }, 'guard'][k % 5], stillC = b => A.carryArm(fig, more ? add(still(b), more(b)) : still(b), CAR), runStyleO = { carry: fig.props.shield && fig.props.shield.visible !== false ? 'shield' : 'weapon', weight: .6 + .1 * k };
      const UPPER = ['armL', 'armR', 'elbowL', 'elbowR', 'wristL', 'wristR', 'lean', 'spine', 'twist', 'headPitch', 'headYaw', 'tilt'], yawS = WEST + .3 * (hash(k, 5) - .5);
      const run = Object.assign(b => { const w = go.at(b), back = Math.abs(Math.atan2(Math.sin(w.yaw - EAST), Math.cos(w.yaw - EAST))) < 1.2, ks = back ? 1 : 1 - smooth(.35, 1.5, w.speed ?? 1);   /* (a file settling back a pace in its lane does not turn its back on Chu) */
        if (ks <= 0) return go(b);
        if (ks >= 1) { play(fig, { x: w.x, z: w.z, yaw: yawS }, stillC(b), b); return w; }
        const rs = A.runStyle(w, runStyleO), st = stillC(b), mixed = A.blendPose(rs, st, ks, fig), q = { ...rs }; for (const key of UPPER) if (mixed[key] !== undefined) q[key] = mixed[key];
        const dy = Math.atan2(Math.sin(yawS - w.yaw), Math.cos(yawS - w.yaw)); pose(fig, { ...w, y: G(w.x, w.z), yaw: w.yaw + dy * ks, stride: (w.stride ?? 0) * (1 - ks) }, b, q); return w; }, { at: go.at }); return { id: mid_, fig, run }; }); };   // (halted, each faces Chu, a little his own way: on the first build the battle's halt drifted back a few cm and two turned their backs to it)   // (halted, each faces Chu, a little his own way: on the first build the battle's halt drifted back a few cm and two turned their backs to it)
  const RUNNERS5 = onTracks('runin', RUN5);
  const MARCH5 = onTracks('march', [['fi1:0', C.allies[1]], ['fi1:1', C.allies[2]], ['fi1:2', C.allies[0]], ['fi1:3', C.balin], ['fi1:4', C.jins[0]]]);
  // (the annotated build, shot 23: they wait for the riders, and it reads: Tusker's head goes back over his right shoulder toward the horse 40 frames in, Ally 8's at
  //  46, Jin 1's at 52; each returns to the front on his own frame)
  const lookBack = (a, z) => b => { const k = pulse(b, SB.files + a * F, 5, z - a - 5, 6); return { headYaw: -1.0 * k, twist: -.42 * k, headPitch: -.04 * k }; };
  const FILES5 = onTracks('files', [['fi2:0', C.tusker, lookBack(40, 58)], ['fi2:1', C.jins[1], lookBack(52, 66)], ['fi2:2', C.allies[7]], ['fi2:3', C.allies[8], lookBack(46, 60)], ['fi2:4', C.allies[9]]]);
  // Tusker runs in at the head of the axes before his fight (FR 10:13.23: through the gap)
  function breach(b, t) {
    const id = idAt(t); NOW_B = b;
    glowSeqs.forEach(q => q.arrowsAt(b)); foreSeq.arrowsAt(b); archerSeqs.forEach(q => q.arrowsAt(b));
    if (id === 'runin') for (const q of RUNNERS5) q.run(b);
    if (id === 'grass') { MEET.forEach(f => f(b)); runnerA(b); }
    // (the man who wipes the lens comes on only when his run starts, 3.6 m off its line and out of the picture: standing at his start before it,
    //  runner A ran through him, check-film-motion)
    if (id === 'runners') { runnerA(b); runnerB(b); runnerC(b); if (b >= T_WIPE - .3) wiper(b); }
    // (round 11: the sword-fight test's pairs, each on its own clock, from the duel's first shot on: the one the lens is on and the one behind it; the
    //  third pair only behind the board fight; in the last shot the board fight held where it ended, the kicked man on his back)
    if (/^duel/.test(id) || /^board/.test(id) || id === 'last') { DUEL(b, t); PB.pose(b, t, id === 'last' ? { hold: LAST_HOLD } : {}); if (PX && /^board/.test(id)) PX.pose(b, t); }
    // (round 06: the last shot is two seconds of Balin after his fight: his fight's last key held him still as a statue (hold 1's frames). He stands
    //  over the man, breathing hard, his weight shifting, and looks up to the field: BODY_ACTING's living idle on his guard)
    if (id === 'last') { play(C.balin, { x: LAST_A.x, z: LAST_A.z, yaw: LAST_A.yaw }, LASTB(b), b); LAST7.at(b); }   // (the annotated build, C9)
  }

  // ================================================================== the cameras (film time t; their subjects at battle time BT(t))
  const cam = (pos, look, fov = 40, o = {}) => ({ pos: v(...pos), look: v(...look), fov, roll: 0, ...o });
  // (round 05, the user at 0:41-0:42: "we should try not to use broad angle view which take a lot of character in the view ... keep turning the
  //  angle of the broad view camera to show the overview of the whole setup quickly": a wide of many turns all the way, the lens orbiting its
  //  look point by `deg` at an even rate over the shot and rising or sinking by `up` m, so no frame holds still on the masses; CAMERA_SHOTS 20)
  const turning = (id, fn, { deg = 40, up = 0, from = .5 } = {}) => { const i = CUT.findIndex(c => c.id === id), a0 = CUT[i].at, a1 = CUT[i + 1]?.at ?? a0 + 3;
    return t => { const c = fn(t), k = clamp((t - a0) / (a1 - a0)), a = deg * Math.PI / 180 * (k - from), dx = c.pos.x - c.look.x, dz = c.pos.z - c.look.z;
      c.pos.set(c.look.x + dx * Math.cos(a) - dz * Math.sin(a), c.pos.y + up * (k - .5), c.look.z + dx * Math.sin(a) + dz * Math.cos(a)); return c; }; };
  const u = (t, id) => t - ST[id];
  const onFilm = list => list.map(i => ({ ...i, t: filmAt(i.t) }));   // (impacts are kept in battle time; a lens's impactCam reads film time)
  const mid = (units, b) => { let x = 0, z = 0, n = 0; for (const un of units) for (const s of battle.list(un, b, { all: true })) { if (s.dead > .5) continue; x += s.x; z += s.z; n++; } return n ? { x: x / n, z: z / n } : { x: 0, z: 0 }; };
  const footFront = (unit, b) => { let x = Infinity, z = 0, n = 0; for (const s of battle.list(unit, b, { all: true })) { if (s.dead > .5) continue; if (s.x < x) x = s.x; z += s.z; n++; } return { x, z: z / Math.max(1, n) }; };
  // The breach's close lenses (CAMERA_SHOTS.md 20): each stands where no man of the battle comes near it over its shot and none walks across its
  // line to the fight (cineArmyBattle.clearSpot, the army-rush-battle skill's: round-03's first page had the grass and the duel lenses inside the
  // alliance's foot, a man 1.6 m off). prefer: the side the lens should see the fight from (degrees round it: 0 = +x, 90 = +z).
  const span = id => { const i = CUT.findIndex(c => c.id === id); return [BT(CUT[i].at), BT(CUT[i + 1]?.at ?? CUT.end)]; };
  const azOf = (dx, dz) => Math.atan2(dz, dx) * 180 / PI;
  const spotFor = (id, look, prefer, skip, o = {}) => { const [from, to] = span(id); return clearSpot(battle, { look, from, to, dists: o.dists ?? [3.6, 4.4, 5.4, 6.6], angles: 24, step: 3, prefer, spread: o.spread ?? 80, sight: { skip } }); };
  const pairOf = fn => { const m = fn.st.target, a = fn.st.attacker; return { m, a, mid: [(m.x + a.x) / 2, (m.z + a.z) / 2], dx: a.x - m.x, dz: a.z - m.z }; };
  const fightSpot = (id, fn, key, side = false) => { const q = pairOf(fn), n = Math.hypot(q.dx, q.dz) || 1, fg = FIGHT[key];
    // past the attacker's sword shoulder at the struck man's face: behind the attacker and to his right
    // (side: square to the line, a two-shot with both faces: CAMERA_SHOTS.md twoSharp. The duel's first lens, past the shoulder, had the attacker's back over the struck man)
    const r = typeof side === 'number' ? side : 0, want = side ? azOf(-q.dz / n * Math.cos(r) - q.dx / n * Math.sin(r), q.dx / n * Math.cos(r) - q.dz / n * Math.sin(r)) : azOf(q.dx / n * 3.2 - q.dz / n * 3.4, q.dz / n * 3.2 + q.dx / n * 3.4);   // (round 07: a number turns it that far toward the attacker)
    return { q, sp: spotFor(id, q.mid, want, [fg.a, fg.b], { spread: 70 }) }; };
  // (round 04, F6: the two fights cut close, each in four shots on one side of its line: a two-shot at the knee, closer for the duck or the kick,
  //  past the attacker's sword shoulder at the struck man's face for the cut that decides, low on the man down)
  const fightSpots = (base, fn, key, m = 1, mDown = m) => { const q = pairOf(fn), n = Math.hypot(q.dx, q.dz) || 1, skip = [FIGHT[key].a, FIGHT[key].b], side = azOf(-m * q.dz / n, m * q.dx / n) /* (round 06, G2: the struck man's right, his sword side: his board is on the far side of him) */, away = azOf(-q.dx / n * Math.cos(.7) - mDown * q.dz / n * Math.sin(.7), -q.dz / n * Math.cos(.7) + mDown * q.dx / n * Math.sin(.7));   /* (round 07: the man down seen from the side of the line the other three lenses are on) */   // (on the attacker's sword side; round 05: the cut that decides side-on, the man down from beyond him, critic 2's R3)
    // (the two-shot is of the exchange on the board, made where the two stand THEN: the board fight's kick drives the other back 0.85 m and the cut
    //  that decides is made a step on; on the decisive pair's middle the first rebuild's two-shot had Balin's back over half the frame)
    const e = fn.stB ? { m: fn.stB.attacker, a: fn.stB.target } : null, q2 = e ? { m: e.m, a: e.a, mid: [(e.m.x + e.a.x) / 2, (e.m.z + e.a.z) / 2], dx: e.a.x - e.m.x, dz: e.a.z - e.m.z } : q, n2 = Math.hypot(q2.dx, q2.dz) || 1, c30 = Math.cos(.52), s30 = Math.sin(.52), side2 = azOf(-m * q2.dz / n2 * c30 - q2.dx / n2 * s30, m * q2.dx / n2 * c30 - q2.dz / n2 * s30);   // (round 07, Gemini M8: on the same side of the line as the close and side lenses; it was on the other, and the cut between them flipped the pair 180 degrees)   // (round 05: 30 degrees round toward the attacker's side, so the struck man faces the lens, critic 2's R3)
    return { two: { q: q2, sp: spotFor(base, q2.mid, side2, skip, { dists: [3.8, 4.4, 5.0], spread: 20 }) }, close: { q, sp: spotFor(base + '2', q.mid, side, skip, { dists: [3.9, 4.4, 5.0], spread: 20 }) },   // (spread 20: at 40 the first rebuild's two-shot of the board fight stood 35 degrees round, Balin's back filling half the frame)
      side: { q, sp: spotFor(base + '3', q.mid, side, skip, { dists: [3.6, 4.2, 4.8], spread: 20 }) }, down: { q, sp: spotFor(base + '4', [q.m.x, q.m.z], away, skip, { dists: [4.8, 5.4, 6.0], spread: 30 }) } }; };   // (at 3.2-4.4 m the man falling back came at the lens)
  // (round 11: the duel's and the board fight's lenses are the sword-fight test's own (magicVfxDuels cam): no spots of their own)
  const SPOT = {
    grass: spotFor('grass', [MID.x, MID.z], 90,   /* (round 10: square to the two fights' lines, so the kick throws its man across the picture, not at the lens; round 09's looked along them from 180) */ [P.FIGHTS[0].a, P.FIGHTS[0].b, P.FIGHTS[1].a, P.FIGHTS[1].b], { dists: [6.5, 7.5, 8.5], spread: 90 }) };
  const lensAt = (id, S, h, lookH, fov, push = .06, look = null) => t => { const p = S.sp.pos, L = look ?? S.q.mid, k = push * u(t, id); return cam([p[0] + (L[0] - p[0]) * k, G0 + h, p[1] + (L[1] - p[1]) * k], [L[0], G0 + lookH, L[1]], fov); };
  // past the attacker's sword shoulder AT THE STRUCK MAN'S FACE: the lens looks at him, not between them (the first rebuild's looked between and the attacker's back hid him)
  const pastCam = (id, S, h = 1.25, fov = 36, push = .08) => t => { const p = S.sp.pos, L = [S.q.m.x, S.q.m.z], k = push * u(t, id); return cam([p[0] + (L[0] - p[0]) * k, G0 + h, p[1] + (L[1] - p[1]) * k], [L[0], G0 + 1.5, L[1]], fov); };
  const closeCam = (id, S, h = 1.2, fov = 38, push = .06) => t => { const p = S.sp.pos, L = S.q.mid, k = push * u(t, id); return cam([p[0] + (L[0] - p[0]) * k, G0 + h, p[1] + (L[1] - p[1]) * k], [L[0], G0 + 1.45, L[1]], fov); };
  // (round 06: a lens at the knee before one man of the battle who runs at it: ahead of him by from-to m over the shot (he grows), to his side, low,
  //  looking at his chest; it keeps a little life when he stops)
  const runLens = (id, man, { from = 5.4, to = 3.8, side = 1.2, h = .6, fov = 40, roll = .05, dir = [-1, 0] } = {}) => { const m = battle.byId(man), i = CUT.findIndex(c => c.id === id), a = CUT[i].at, e = CUT[i + 1]?.at ?? CUT.end;
    return t => { const b = BT(t), w = battle.where(m.idx, b), k = clamp((t - a) / (e - a)), d = lerp(from, to, k), r = [-dir[1], dir[0]];
      return cam([w.x + dir[0] * d + r[0] * side, G0 + h, w.z + dir[1] * d + r[1] * side], [w.x + dir[0] * .6, G0 + 1.15, w.z + dir[1] * .6], fov, { roll }); }; };
  /** Round 10: the sword-fight test's two-shot (swordFightMoves pairRaw) on a bout's marks (battle time): side +1 is the winner's sword side. at: hold the
   *  pair's middle from that battle time on (the man down and the winner over him). */
  const pairCam = (fn, { side = 1, az = 0, d = 5, h = .6, up = 1.15, fov = 40, roll = 0, turn = 0, push = 0, bias = 0, at = null } = {}, t0 = 0) => t => { const b0 = BT(t), b = at !== null ? Math.min(b0, at) : b0, A_ = fn.whereA(b), B_ = fn.whereB(b), lx = B_.x - A_.x, lz = B_.z - A_.z, n = Math.hypot(lx, lz) || 1, ux = lx / n, uz = lz / n, px = -uz * side, pz = ux * side, k = (az + turn * (t - t0)) * PI / 180, dd = d - push * (t - t0), cx = (A_.x + B_.x) / 2 + bias * lx / 2, cz = (A_.z + B_.z) / 2 + bias * lz / 2;
    return cam([cx + (px * Math.cos(k) - ux * Math.sin(k)) * dd, G0 + h, cz + (pz * Math.cos(k) - uz * Math.sin(k)) * dd], [cx, G0 + up, cz], fov, { roll }); };
  const cams = {
    // a high wide from behind the alliance's right, the sun low behind Chu: the whole field, the pattern read (the archers in a line, the wedge
    // behind their centre, the foot on the wings, Chu's four blocks)
    // (round 08, both critics, 20b case A: the opening was the same slow high turn as the other wides, dusk-dark, every man a crisp figure. Now
    //  the crowd test's pass and rise (cineCrowdShots.flight, as its passAndRise flies it, in the 2.7 s this shot has): low over the alliance's
    //  shield line and archers, smeared, then up and round over the gap until Chu's line is ahead; nobody read once the smear ends)
    // (round 09, both critics: the pass in front of the ranks showed a dozen grinning faces, and the rise ended looking straight down at the floor.
    //  Now S1's pass behind the archers' rank at head height, fast (21 m/s, the shutter's smear), then out and up the valley's open east end to
    //  S4's oblique height, 30 m up and 95 m off Chu: the two hosts, the gap and the far cliffs under the sky)
    open: (() => { const fly = CS.flight([{ t: 0, pos: [16.8, G0 + 1.9, -3], look: [10.4, G0 + 1.5, 3], fov: 46, roll: 16 }, { t: .8, pos: [17.6, G0 + 3.2, 13], look: [9.5, G0 + 1.6, 20], fov: 46, roll: 12 },
      { t: 1.45, pos: [27, G0 + 12, 22], look: [3, G0 + 1, 15], fov: 44, roll: 4 }, { t: 2.1, pos: [56, G0 + 34, 4], look: [-10, G0 + 1, 2], fov: 40, roll: 0 }, { t: 2.75, pos: [78, G0 + 32, 0], look: [-20, G0 + 1, 0], fov: 40, roll: -1 }]);
      // (in the pass the lens is shallow, focused on the rank it passes: Chu's line 30 m off is soft, not read; from the rise, deepLens)
      return t => { const c = fly(t); if (t < 1.45) { const ax = camAxes(c); return { ...c, lens: { fstop: .6, focus: c.pos.clone().addScaledVector(ax.fwd, 4.5) } }; } return CS.deepLens(c, v(-4, G0 + 1, 4), 6); }; })(),
    // the shamans from below the deck's edge, 15 degrees up, tilted (PI 33.17-34.30)
    // (round 12, Gemini M1 and Opus m10: from here shaman 1 stood behind shaman 2 on the lens's line, four in every frame: 3 m round, so each has his own place across the frame)
    shamans: t => cam([-54.4 - .3 * u(t, 'shamans'), DECK + .05, -19.9 + .15 * u(t, 'shamans')], [-61.4, DECK + 1.6, -25.6], 47, { roll: .19 }),   // (round 11, Gemini B2: four of the five in the picture, a bow cut at the top: a metre back, wider)
    // (round 10: ARCHERY S4's "under the arc" (archeryMoves sky): low before the shield line, looking up west into the glowing volley as it tops its
    //  arc and comes on at the lens; the lens tilts up with it. The arrows are the shot: focused on them, the field a soft strip at the frame's foot)
    arc: t => { const b = BT(t), fl = glowSeqs[1].list[0].flight, e = fl.at(clamp(b, fl.release + .05, fl.hit - .05)), p = e.pos, vh = v(e.vel.x, 0, e.vel.z).normalize(), sd = v(-vh.z, 0, vh.x), k = u(t, 'arc');
      // (round 10, first build: from the ground the four were specks of light. Now CAMERA_SHOTS S21's follow (the lens beside the fire at its speed): beside
      //  shaman 1's arrow, 3 m back and 2.4 m to its side, the first one ahead of it, the field far below; the shield line comes up in the last frames)
      return cam([p.x - vh.x * 3.0 + sd.x * 3.2, p.y + .8 - .3 * k, p.z - vh.z * 3.0 + sd.z * 3.2],   /* (the annotated build, shot 3: 3.2 m to its side, not 2.4: the near arrow was a thick white rod with a square of glow at its feathers) */ [p.x + vh.x * 5, p.y - .9 - 1.2 * k, p.z + vh.z * 5], 50, { roll: -.08 }); },
    // before the shield line, low, the arrows coming over the lens into the boards (FR 10:12.83)
    // (round 09, both critics: along the line the four stood 5-10 m deep, the stop that held them all sharp made the army behind readable and the
    //  cull hid it. Now across the line from the gap, the four at one depth: f/0.22-0.4 holds them, the rest of the battle a soft band behind;
    //  the glowing arrows come past the lens from Chu's deck behind it)
    glowhit: impactCam(t => { const mz = (GT[0].z + GT[3].z) / 2, mx = (GT[0].x + GT[3].x) / 2, k = u(t, 'glowhit'); return cam([mx - 7.6 + .35 * k, G0 + .95, mz - 1.1], [mx + .2, G0 + 1.3, mz - .2], 44, { roll: .04 }); }, onFilm(impacts.filter(i => !i.second && GLOW_MEN.some(f => f.name === i.to)))),
    // (round 06: the attack act's six shots, with their own lenses: cameraShotsAttack.js)
    ...Object.fromEntries(Object.entries(ATTACK_IDS).map(([k, id]) => [id, ATK.cams[k]])),
    // behind the boards: the hero archers kneeling, the glowing arrows standing in the boards before them, Galen at the end of the line
    // (round 06: before the shield line, at his board's height, close: his eyes come up over the rim, the glowing arrow in his board, the rank behind soft)
    // (the annotated build, C3; ANNOTATED_STORY.md shot 11: before the line's south end, low, looking north-east along and across the files, so the three ranks stand
    //  apart in the picture and the glowing arrows cross the frame from its top left; the sun behind the lens's left shoulder; Galen, 2.9 m off on its right, is
    //  outside the frame. BEHINDCAM = px,h,pz : lx,lh,lz : fov : roll (degrees), probed on the box figures)
    behind: impactCam((() => { const BC = (globalThis.process?.env?.BEHINDCAM ?? '4.65,1.6,14.1:9.5,1.2,9.6:44:2')   /* (the plan's start, 5.9,1.25,14.6:9.6,1.3,10.4: Ally 6's head 0.73 head-widths from Archer 2's standing and 0.11 once he is on his knees. Searched on the box figures, tools/lens-search.mjs: no lens within 1.75 m keeps the five 1.2 head-widths apart on every frame (Ally 6 is the nearest and stands in the middle of them); this one, 1.3 m west and 0.35 m higher, keeps them 0.9-1.2 apart: no head over another) */.split(':'), P0 = BC[0].split(',').map(Number), L0 = BC[1].split(',').map(Number);
      return t => { const k = u(t, 'behind'); return cam([P0[0] + .1 * k, G0 + P0[1], P0[2] - .1 * k], [L0[0], G0 + L0[1], L0[2]], +BC[2], { roll: +BC[3] * D2R }); }; })(), onFilm(impacts.filter(i => i.second))),
    // (round 06, the Gemini critic's G7: ARCHERY S3, the captain and his rank: from his south-west, low, Galen sharp in front and the rank's south end behind him, two or three of it read; round 05's looked up at him alone against the sky)
    galen: t => cam([GAL.x - 3.3 + .1 * u(t, 'galen'), G(GAL.x, GAL.z) + .85, GAL.z + 2.3], [GAL.x + .9, G(GAL.x, GAL.z) + 1.85, GAL.z - 1.6], 42, { roll: -.06 }),   // (round 07, Gemini M9: his raised sword's point was cut off by the top edge: looking 0.3 m higher, wider)
    // the rank from before its south end, low: their faces three-quarter, the arrows away to the frame's side (FR 10:13.0, PI 18349)
    // (round 11, Opus M4 and Gemini B2: from behind the rank, its backs in the right third and two-thirds of the frame empty, the end man cut in half. ARCHERY S3's
    //  rank lens (archeryMoves rank): before the rank and off its south end, low, looking back across it at the faces, a slow dolly; higher here, over the shield line)
    loose: t => cam([AK[3].mark.x - 5.6, G0 + 1.25, AK[3].mark.z + 4.4 - .3 * u(t, 'loose')], [AK[1].mark.x + .9, G0 + 1.3, AK[1].mark.z - 1.2], 42),
    // (round 13: with his rank's aim, 40 degrees up, the archer's shot's draw lens (CAMERA S13) went in to his string hand, and the hand at his jaw stood over his face
    //  (probe 1, 21.8 s); drawn back and raised, the hand still crossed it (probe 2); turned toward the way he shoots, his bow fist did (the first build). The lens
    //  that the second probe showed his face from, the slow motion's side of him (before the rank, above the bows), going in on him as he draws, his face frontal
    //  beside Archer 1 kneeling before him, the arrow going up past the frame's top)
    draw: t => { const k = smooth(ST.draw, ST.slow, t), s = lerp(1.25, 1, k), H = [SK.mark.x, SK.mark.z]; return cam([H[0] - 3.3 * s, G0 + 1.6 + .4 * s, H[1] + 2.3 * s], [H[0] - .25, G0 + 1.6, H[1]], 34); },   /* (searched with builder/tools/faceocc.mjs: off the line through Archer 1, who kneels big at the frame's lower left, the archer's face frontal, nothing over it) */
    // (round 12, Opus M1, the user's 0:21, two methods failed (S2's own slow lens in a rank of three, then one a file, and S2's pull-out to an empty field):
    //  a third. The archer's shot's clock (his release again in slow motion, 1/18 to 1/12) on ARCHERY S3's rank lens: before the rank and off its north end,
    //  low, looking back along it (builder/tools/rankview2.mjs): him in the left third at the full draw, four of his rank beyond him across the frame,
    //  Archer 1 kneeling before him, Archers 6 and 7 standing, Archer 2 kneeling, each loosing the second volley at his own moment inside the slow motion;
    //  the file nearer the lens out of the frame, the shield men before the rank bodies nearer than the focus (not drawn). No pull-out to the field: after
    //  the slow motion the lens draws back and up along the rank with the rank's arrows going up out of it, and cuts to the arrival)
    // (round 13, Opus M1: that lens stood off the rank's front-left, where the raised bow arms crossed the faces and the rank read as backs, and the shot ended on a
    //  pull-out with the rank small. A fourth method, found by search on the five heads (builder/tools/slowsearch.mjs): on the side the archers' chests face, as
    //  the archer's shot's own draw lens stands (CAMERA S13: the face three-quarter over the arrow), before the rank and above its kneeling heads, 2.3 m from every
    //  other man: him in the left third, his face at 60 degrees, the four of his rank across the frame at three depths and two heights, none behind another;
    //  a slow push-in to the end, no pull-out: the shot ends on the faces)
    // (round 13, the first probe of this lens at 2.0 m: at 40 degrees up each face was behind its own string hand, the frame a row of hands and backs of heads. Searched
    //  again asking that every face be SEEN (builder/tools/slowsearch2.mjs: rays from the lens to five points on each face, none blocked): above the heads, 2.1 m up,
    //  off the rank's chest-side end, looking down over the drawn arrows onto the faces turned up along them)
    // (round 13, the second probe: from the chest side the faces were still behind the string hands (the film's fists are bigger than the study's). ARCHERY S2's slow lens
    //  and S3's rank lens both stand on the TARGET side, three-quarter front: searched again with each face turned at most 55 degrees from the lens and seen
    //  (builder/tools/slowsearch3.mjs): before the rank, above the bows, Archer 1 kneeling big at the frame's left foot, the archer standing over him, the rank
    //  going back across the frame to the right, every face frontal (3-35 degrees), the arrows going up over the lens)
    slow: (() => { const SC = (globalThis.process?.env?.SLOWCAM ?? "6.25,2.2,12.75:11.0,1.62,9.25:40").split(":"), P0 = SC[0].split(",").map(Number), L0 = SC[1].split(",").map(Number), FOV = +SC[2], n = Math.hypot(L0[0] - P0[0], L0[2] - P0[2]), ux = (L0[0] - P0[0]) / n, uz = (L0[2] - P0[2]) / n;
      // (round 15, Gemini M2: his arrow left the top of the picture 0.6 s into the 3.2 s shot. CAMERA_SHOTS 17: the slow motion keeps the arrow, and the lens pulls out to
      //  where it is going. Over the slow stretch the lens goes back 5 m, opens from 40 to 48 degrees and tilts up and left with the arrow: the five stay in the picture on every
      //  frame with no two heads overlapping (round 14's measure; tools/slowsearch7.mjs, slowsearch8.mjs, heads.mjs on the box figures) and the arrow to frame 60 of 97;
      //  then, the clock coming up to speed, it flies out ahead)
      const [BK, TR, LF, UP, KD, FV] = (globalThis.process?.env?.SLOWMOVE ?? '5,0,3,2,1.77,48').split(',').map(Number), lx = uz, lz = -ux;
      return t => { const k = .12 * Math.max(0, t - TM2.cut), K = smooth(TM2.cut, TM2.cut + KD, t); return cam([P0[0] + ux * (k - BK * K) + lx * TR * K, G0 + P0[1] - .04 * k, P0[2] + uz * (k - BK * K) + lz * TR * K], [L0[0] + lx * LF * K, G0 + L0[1] + UP * K, L0[2] + lz * LF * K], FOV + (FV - FOV) * K); }; })(),
    // (the annotated build, C5; ANNOTATED_STORY.md shot 16, NEW: his arrow flies high with his rank's. 'slow' is cut when his arrow reaches the top of its frame;
    //  this lens stands behind the rank's south end and above its heads, on the same side of the line of fire (the arrows still go to the frame's left), and
    //  looks at a point ahead of his arrow on its path, turning with it, 28 to 36 degrees up, opening from 44 to 50 degrees; deep: the arrows are sharp. The
    //  clock is the archer's shot's own ramp going on: 1/12 at the cut, full speed at the arrival. UPCAM = x,h,z,ahead,fov0,fov1 (probed on the box figures))
    up: (() => { const UC = (globalThis.process?.env?.UPCAM ?? '14.6,2.4,13.8,3.5,38,46')   /* (the plan: 6 m ahead, 44 to 50 degrees: on the box figures the arrows were 40 px long in the frame's lower left; closer on his arrow and longer) */.split(',').map(Number);
      return t => { const e = SEQ2.flight.at(SEQ2.clock(t)), p = e.pos, d = e.vel.clone().normalize(), k = smooth(ST.up, ST.hit2, t), L = p.clone().addScaledVector(d, UC[3]);
        return CS.deepLens(cam([UC[0], G0 + UC[1], UC[2]], [L.x, L.y, L.z], lerp(UC[4], UC[5], k)), p.clone(), 8); }; })(),
    // (round 12, Opus M2: the archer's shot's arrival lens stood off his side and his deep hood hid his face. ARCHERY S2's arrival: 25 degrees off his front,
    //  on his left, his face three-quarter to the lens as the arrow goes in (his hood trimmed as the raiders' are), his two neighbours either side of him)
    hit2: impactCam(t => { const a = 25 * D2R, d = 3.6 - .15 * u(t, 'hit2'), dx = Math.cos(a), dz = -Math.sin(a), dn = .42 * smooth(TM2.hit + 3 * F, TM2.hit + 14 * F, t); return cam([S2.x + dx * d, G0 + 1.45 - dn, S2.z + dz * d], [S2.x + .25 * dx, G0 + 1.36 - .8 * dn, S2.z + .25 * dz - .55], +(globalThis.process?.env?.HIT2_FOV ?? 40)); }, [SEQ2.impact]),   /* (round 16, Opus m8, Gemini m7: at 36 degrees the left neighbour was half out of the frame; the lens and so the arrow's seat unchanged) */   // (round 14: the lens goes down with him as he sinks to his knees, his face kept in the picture)   // (the look 0.55 m toward his north neighbour, so the three stand across the frame)
    // under the arc (ARCHERY.md act III, archeryMoves.js:270, placed for this range; round 04, F7: round 03's lens looked 45 degrees up and the
    // battle's volleys, 38 m at 48 m/s and so nearly flat, passed under its frame): on the ground just before fa2's front rank, between two of
    // its files, looking 15 degrees up toward Chu's centre; the volley goes over 1-2 m above it
    // (round 07, both critics: under round 06's lens, 15 degrees up, 20-30 men stood sharp at the horizon (heads 22-34 px) and the lens was still.
    //  Now it looks 41-47 degrees up into the arc, tilting up with the volley as it comes over: the ranks 14-19 m off are under the frame's lower
    //  edge (their heads 5 degrees up, the edge 9 or more), and the shot is the sky and the arrows)
    //  (round 07, after its first rebuild: from beside the ranks, pitched up, the sky was empty: the volley flies flat there. Now low under the arc's
    //  descent, 2-4 m before Chu's front, looking back 37-45 degrees up over the ranks (out of the frame below); the arrows come down at the lens; it tilts with them)
    //  (round 07, after the second rebuild: under the arc's descent, pitched up, the sky was empty too: the volley flies low and flat. Now from the
    //  field's south side, 42 m off the flight lines and square to them, a long lens on the gap between the armies: the arrows cross the frame;
    //  the men a viewer would read beyond the gap are not drawn for these 0.8 s, the crowd hidden for the shot)
    // (round 12, Opus M5, Gemini B2: at a real speed the volley comes over Chu's front from the east at 48 m/s, 52 degrees down. ARCHERY S4's sky: a lens
    //  square to the arrows' way, on the land shot's side of it (north), low, looking up across it: the arrows cross the frame small and fast, coming down,
    //  Chu's centre a soft band along the frame's foot; it tilts down with them)
    sky: t => { const k = u(t, 'sky'); return cam([-6 + .8 * k, G0 + 1.1, -14], [-9 + 1.2 * k, G0 + 9.5 - 3 * k, 6], 52); },   /* (round 09, Gemini B3: 0.7 s of three men and no arrow: the lens looks up into the volley coming down, and comes down with it) */   // (round 08, both critics: a dark cliff with arrow specks and a nearly still lens: now the head of the land shot, its lens before the arrows come down)
    // (round 13, Opus M2: from 42 degrees round the line of Chu's front, Bog 2 stood before his comrade Bog 9 on the lens's line and fell across him in the picture. ARCHERY
    //  S4's rain lens is before the line, off its end; this one about 30 degrees round and wider: the five across the frame, a man a column, each falling in his own, and nine of the battle soft behind them (tools/faceview.mjs, tools/drawn.mjs))
    // (round 14, Gemini M2, Opus: the standing men were silhouettes against the low sun, their boards' backs over their faces. ARCHERY S4's rain lens as the test sets it
    //  (cams.rain: 3.2 m before the line, off its end, 0.9 m up, looking back along it, 42 degrees): the line across the low sun, not into it; the arrows come in from
    //  the frame's left into the boards and the two men; the five down the line at five depths)
    land: impactCam(t => { const [ax, az, lx, lz, fv, h] = (globalThis.process?.env?.LAND_LENS ?? '6.0,-1.3,-.4,1.6,54,1.2').split(',').map(Number); return cam([STRUCK[0].x + ax - .3 * u(t, 'land'), G0 + h, STRUCK[0].z + az + .08 * u(t, 'land')], [STRUCK[1].x + lx, G0 + 1.15, STRUCK[1].z + lz], fv); }, onFilm(impacts.filter(i => [STRUCK[0], STRUCK[2], ...COMRADES].some(m => m.fig.name === i.to)))),
    // among the archers' files, low, between the kneeling rank and the standing one, looking along it (FR 10:13.9-10:17.2; round 04, the lead's
    // item 6: round 03's lens stood 1.2 m behind a shield man, whose arm and blade filled a third of the frame out of focus)
    volleys: t => { const [vx, vz, lx = 0, lz = 0] = (globalThis.process?.env?.VOL ?? '-2.4,0,-.3,-4.2').split(',').map(Number); return cam([6.9 + vx - .25 * u(t, 'volleys'), G0 + 1.3, P.ARCHER_BLOCK.fa2.z - 9.1 + vz], [10.9 + lx, G0 + 1.4, P.ARCHER_BLOCK.fa2.z + 1.7 + lz], 34); },   /* (the annotated build, shot 20: from the plan's lens (6.9, -1.3) three of the five faces were 65-74 degrees from it; 2.4 m toward the way they shoot, 44-59 degrees) */   // (round 13, Opus m4: at 29.1 every face of the five was turned from the lens (60-80 degrees): 1.3 m round toward the way they shoot, 54-73)   // (5.7 m off the shield line's south end: between the ranks, the first bundle's lens had the archers' backs out of focus over the whole frame)
    // (round 07, both critics: round 06's wide of Chu's centre thinning showed the attack landing, which the exception never may, and 12-15 of Chu's
    //  men read at its lower edge. Now the exception's wide is the alliance's archers from high over the gap, every man loosing, turning on every
    //  frame, Chu behind the lens; the volleys' landing is the close shots' (land, volleys). 42 m and more from every man: a head under 18 px)
    // (round 08, both critics: from 43 m the rear foot and horse stood crisp at 15.5 px, and the archers could not be told from them. Now the crowd
    //  test's turning wide (cineCrowdShots.turningWide, FR 9:53-9:55) from 60-70 m, steep over the gap: every head about 10 px, the ranks
    //  loosing and the foot behind them one mass; Chu's line is under the lens, out of the picture)
    // (round 09, both critics: from 58 m nearly straight down it was a map of standing blocks. Now S4's oblique turning wide (27 m up, about 70 m
    //  off) from the valley's open east end behind the alliance: its foot and its archers loosing toward Chu across the gap, the far cliffs and sky)
    thin: (() => { const w = CS.turningWide({ at: ST.thin, len: 2.7, centre: [14, G0, 2], az: [50, 76],   /* (round 11, Opus m9: 16 degrees in 2.7 s barely turned: CROWD S4's 26) */   /* (round 10, both critics' M4: looking due west the haze toward the low sun (west-south-west) burnt out over the field: 25 degrees round to the south-east, across the light) */ r: [72, 66], h: [27, 25], fov: 38, roll: [-2, 2], drift: [-6, 0] }); return t => CS.deepLens(w(t), v(-4, G0 + 1, 2), 6); })(),
    // III: before fi1's front, low, as its files come through the archers' (backing at its pace)
    // (round 06: the run at the knee on one runner of fi1's front, two of his file beside him and the archers' files he runs between: CAMERA_SHOTS.md 21's five)
    march: runLens('march', 'fi1:2', { from: 8.4, to: 6.8, side: -1.4, fov: 50 }),   // (round 12, Gemini M1: four of the five fitted after 33.6 s: further back, wider)   // (round 11, Gemini M2: on the middle of the five, further back and wider: the end man was cut by the frame)
    // (round 06: fi2's front in its lane between the archers' files, boards up, then away again at a run toward Chu: the knee, on one man)
    // (round 06, the final hold's frames: two men halted for two seconds read as statues; once they have halted the lens cranes up over them and looks
    //  back to where the wedge gathers behind them, soft: the foot waits for the horse)
    // (round 10, both critics' B3: the crane drew back to three tiny men on an empty field. CROWD_SHOTS S12: the few who lead, halted at the knee, each his own
    //  idle (BODY_ACTING S1), the files soft behind; the lens rises a little and pushes in, no crane)
    files: (() => { const base = runLens('files', 'fi2:2', { from: 7.8, to: 7.0, side: -1.6, h: .75, fov: 50 })   /* (round 12, Gemini M1: the fifth's helmet off the edge: further back, wider) */   /* (round 11, Gemini M2: on the middle of the five (Tusker at their head now), further back and wider) */; return t => { const c = base(t), k = smooth(ST.files, ST.files + 2.5, t); c.pos.y += .5 * k; c.look.y += .15 * k; c.look.z += .45; c.fov = 54; return c; }; })(),   // (round 13, Opus m7: Tusker at 0.85-0.91 of the frame, cut by its right edge: the look 0.45 m toward him and wider, the five at -0.7 to 0.7)
    // IV (round 04, F3: round 03's lenses were locked to the lead at one distance, so the riders never grew in the frame): the closed horse
    // test's charge lenses. The wedge goes: act II's "At the lens" (horseRidingMoves.js `charge`): ahead of the point's north file at 10.5 m,
    // 0.85 m up, a little off its line, closing on him 1.3 m a second as the troop gathers, pushes off and comes on
    // (round 05, critic 2's R2: act II's two shots. The wedge goes: "the start" (horseRidingMoves.js start): a still lens ahead of the point and off his
    //  line on the side away from the troop, 0.9 m up: the troop gathered, pushing off and coming on at it)
    horse: (() => { const L0 = lead(P.TIMES.wedgeGo), fx = -Math.sin(L0.yaw), fz = -Math.cos(L0.yaw), rx = Math.cos(L0.yaw), rz = -Math.sin(L0.yaw), HR = +(globalThis.process?.env?.HORSE_R ?? 0), HF = +(globalThis.process?.env?.HORSE_F ?? 7.4), P0 = [L0.x + fx * HF + rx * HR, L0.z + fz * HF + rz * HR];
      // (round 11: on the middle of the lead's row (the troop of five to his left), wider: HORSE_RIDING S5's start with S9's troop in it)
      // (round 16, Gemini m1, Opus m2: the head-on lens hid S5's gather (the croup's sink, the hinds' drive), and the lead outran it at the end. HORSE_RIDING S5's
      //  cams.start (horseRidingMoves.js) stands about 42 degrees off the front: here 40 degrees off the five's middle to the lead's right, 9.4 m out, 2.15 m up,
      //  going back 0.85 of the lead's way. Searched on the box figures (round-16/builder/tools/horsecam.mjs): no two heads overlapping, no face hidden, every
      //  helmet under the caption and every hoof over the controls on every frame)
      const S16 = HSTART.get(0), H16 = String(globalThis.process?.env?.HORSE_CAM ?? '40,9.4,.85,2.15,1.55,46,-.2,.85')   /* (round 16's first build: the lead's hoof 15 px over the controls at the cut; the look 0.2 m lower) */.split(',').map(Number);
      if (S16 && H16[0] !== 0) { const [ang, D, back, h, ly, fov, lookR, lk] = H16, A0 = S16.sample(ST.horse), Z0 = S16.sample(ST.horse + 3), n = Math.hypot(Z0.x - A0.x, Z0.z - A0.z) || 1, ex = (Z0.x - A0.x) / n, ez = (Z0.z - A0.z) / n, qx = -ez, qz = ex;
        const S0 = [...HSTART.values()].map(p => p.sample(ST.horse)), mf = S0.reduce((s, q) => s + (q.x - A0.x) * ex + (q.z - A0.z) * ez, 0) / S0.length, mr = S0.reduce((s, q) => s + (q.x - A0.x) * qx + (q.z - A0.z) * qz, 0) / S0.length;
        const W = (f, r, y) => [A0.x + ex * f + qx * r, y, A0.z + ez * f + qz * r], an = ang * D2R;
        return t => { const L = S16.sample(t), go = (L.x - A0.x) * ex + (L.z - A0.z) * ez; return cam(W(mf + D * Math.cos(an) + back * go, mr + D * Math.sin(an), G0 + h), W(mf + lk * go, mr + lookR, G0 + ly), fov); }; }
      return t => { const L = HSTART.get(0)?.sample(t) ?? lead(BT(t) + HORSE_AHEAD), k = u(t, 'horse'), lx = -Math.cos(L0.yaw), lz = Math.sin(L0.yaw); const dd = .25 * k + +(globalThis.process?.env?.HORSE_BACK ?? .6) * Math.max(0, (L.x - L0.x) * fx + (L.z - L0.z) * fz); return cam([P0[0] + fx * dd, G0 + .9, P0[1] + fz * dd], [lerp(L0.x, L.x, .8) + lx * 1.8, G0 + 1.9, lerp(L0.z, L.z, .8) + lz * 1.8], 44); }; })(),   // (round 14: straight before the lead's row, all five in their lanes (tools/heads.mjs), backing 0.6 of his way as they surge at it; round 16: kept for HORSE_CAM=0)
    // ... then act II's "At the lens" (charge) at the gallop: ahead of the point at 10 m, 0.9 m up, a little off his line, closing on him 1.3 m a second
    // (round 11, both critics' B1: one rider at the lens. HORSE_RIDING S9's ahead4 (horseRidingMoves.js): 3.94 lengths ahead of the troop, closing 0.37 a
    //  second, low (0.65 m), 0.54 of a length off its middle, looking back 1.04 lengths behind the point at a rider's head height: the lead's row and the row behind)
    atlens: t => { const L = lead(BT(t)), fx = -Math.sin(L.yaw), fz = -Math.cos(L.yaw), rx = Math.cos(L.yaw), rz = -Math.sin(L.yaw), Lb = 2.3 * HORSE_SIZE / 1.12, k = u(t, 'atlens'), d = 8.6 - 1.0 * k, s = -2.6 + .54 * Lb, s2 = -1.6; return cam([L.x + fx * d + rx * s, G0 + .65, L.z + fz * d + rz * s], [L.x - fx * 1.04 * Lb + rx * s2, G0 + 1.55, L.z - fz * 1.04 * Lb + rz * s2], 46); },   // (at S9's 3.94 lengths of this smaller horse, 11.5 m, the riders were a third the size of the model's: 8.6 m, closing 1 m a second)
    // from above as it closes on Chu's centre: behind and over the point at 9 m (over the mass, FR 9:46.93; round 03's 30 m up saw no man move)
    // (round 07, both critics: round 06's wide from 24 m up was 70% standing infantry, 60 of them read, and six horses at its lower edge. Now a crane
    //  over the point itself, 7 m up and 7 m behind, coming down and in with it: the lead and the rider beside him in focus, the wedge's other
    //  riders hidden where they would be read, the field ahead soft)
    // (round 08, both critics, 20b case C: the crane over the point showed three riders' backs and a grey head in a tail. Now the crowd test's
    //  view over the mass (cineCrowdShots.overTheMass): above and behind the wedge at the gallop, gaining on it so the riders slide out under
    //  the lens while Chu's softened centre grows ahead; smeared on every frame it moves fast, as the crowd test's chaseOver)
    above: (() => { const over = CS.overTheMass(t => { const b = BT(t), m = mid(['fc1', 'fc3'], b), L = lead(b); return { x: m.x, z: m.z, dir: [-Math.sin(L.yaw), -Math.cos(L.yaw)] }; }, { at: ST.above, len: 1.0, back: [34, 28], up: [42, 40],   /* (round 11, Gemini M3 asked it 10 m lower: at 32 m up 41 of fa1's archers were read (tools/focus.mjs): kept at 42 m) */ side: [2, 0], ahead: [16, 22],   /* (round 10, Gemini B5: looking 40-46 m ahead from 35 m up put the wedge 24 degrees under the frame's middle, off its foot: now it gallops in its lower half) */ lookY: [1.2, 1.4], fov: 40, roll: [4, -2], ground: G0 }   /* (round 09, Gemini B1: at 10 m up the foot beside the wedge was read, 45 of them, while the test skipped the shot as smeared. Now 30 m up and 25 m behind: every head under 18 px, the wedge a mass galloping, counted on every frame) */);
      return t => CS.deepLens(over(t), over(t).look.clone(), 6); })(),
    // the shock (round 04, F1/F3; act VIII's `line5`: behind the line, looking past the men who brace at the riders coming): west of Chu's centre
    // and off the lanes, the point coming at the lens through the men who brace, step off and run; a slow push-in
    // (round 05, critic 2's R1: act VIII's line5: 3.2 m behind the man cut down and the man who braces, 1.25 m up, fov 44, the riders coming at them;
    //  35 degrees off the lane on the side the blade points to, CAMERA_SHOTS 19; the crowd culled for the shot round it, magicVfxFilm)
    into0: impactCam((() => { const V = CUT0.mark, Bq = BRACER ?? V, m = [(V.x + Bq.x) / 2, (V.z + Bq.z) / 2], st = PATHS[0].at(CUT0.hit), fx = -Math.sin(st.yaw), fz = -Math.cos(st.yaw), rx = Math.cos(st.yaw), rz = -Math.sin(st.yaw), a = 0 * PI / 180 /* (round 05, hold A at 37.70: 35 degrees off and 3.2 m back put the struck man between the lens and the blade, and his fall filled the frame: straight behind the two at 4.6 m, the rider 2.8 m to the side of the look line) */, dx = fx * Math.cos(a) + rx * Math.sin(a), dz = fz * Math.cos(a) + rz * Math.sin(a), P0 = [m[0] + dx * 4.6, m[1] + dz * 4.6];
      return t => { const k = .35 * u(t, 'into'); return cam([P0[0] - dx * (k + .6), G0 + 1.3, P0[1] - dz * (k + .6)], [m[0] - fx * 5, G0 + 1.85, m[1] - fz * 5], 46); }; })(),   /* (round 07: 0.6 m further back, looking 0.45 m higher and wider: the rider's head inside the frame) */   /* (the two men a little right of the middle, the riders coming on beside them) */ onFilm(impacts.filter(i => i.to === C.bogs[10].name))),
    // the cut from the saddle (round 04, F10; act VIII's `cut5`): on the side the horses come from and beyond the struck man from the lane, 1.75 m
    // up, looking past his face to the rider's shoulder, closing 0.5 m a second (round 03's stood behind him: his head hid the blade)
    // (round 07, both critics: into was filmed from behind the men who brace, their backs over the blow: now from the side the horses come from, as
    //  saddle, past the rider's shoulder at the faces of the man struck and the man who braces)
    // (round 11: the line of boards runs on from the man struck away from the lane: the lens 1.4 m further back and turned 1.3 m along it, so the line is in the picture)
    into: impactCam(t => { const m = CUT0.mark, st = PATHS[0].at(CUT0.hit), fx = -Math.sin(st.yaw), fz = -Math.cos(st.yaw), sx = m.x - st.x, sz = m.z - st.z, d = 8.3 - .5 * u(t, 'into'); return cam([m.x - fx * d + sx * 1.6, G0 + 1.7, m.z - fz * d + sz * 1.6], [m.x + fx * .1 + sx * .7, G0 + 2.35, m.z + fz * .1 + sz * .7], 48);   /* (round 11, Gemini B4: the sword's point at the top edge: higher, wider) (round 09, Gemini M1: the rider's helmet at the top edge as he came in: looking 0.3 m higher, wider) */ }, onFilm(impacts.filter(i => i.to === C.bogs[10].name))),
    saddle: impactCam(t => { const m = CUT1.mark, st = PATHS[1].at(CUT1.hit), fx = -Math.sin(st.yaw), fz = -Math.cos(st.yaw), sx = m.x - st.x, sz = m.z - st.z, d = 6.6 - .5 * u(t, 'saddle'); return cam([m.x - fx * (d + .8) + sx * 1.4, G0 + 1.75, m.z - fz * (d + .8) + sz * 1.4], [m.x + fx * .1 - sx * .3, G0 + 2.6, m.z + fz * .1 - sz * .3], 48); }, onFilm(impacts.filter(i => i.to === C.bogs[5].name))),   // (round 11, Gemini B4: the helmet and the blade at the top edge: higher, wider)   // (round 07: the rider's head and blade inside the frame)
    // a man bowled over (act VIII's `bowl8`): on the side the horse comes from, 4.6 m back and 3.4 m off its lane on his side, 1 m up, at him
    bowled: impactCam(t => { const m = BOWLED, st = BP.at(BOWLED.at), fx = -Math.sin(st.yaw), fz = -Math.cos(st.yaw), lx = -Math.cos(st.yaw), lz = Math.sin(st.yaw), k = .4 * u(t, 'bowled'); return cam([m.x - fx * (6.3 - k) + lx * 4.2, G0 + 1.1, m.z - fz * (6.3 - k) + lz * 4.2], [m.x + fx * .6 + lx * .45, G0 + 1.95, m.z + fz * .6 + lz * .45], 56);   /* (round 12: its line its own men, off the thrown man's way: a little wider and back, so both stand in the frame with him and the two riders) */   /* (round 11, Gemini B4: the rider's head cut off at the top: further back, higher, wider) */ }, onFilm(impacts.filter(i => i.to === C.bogs[6].name))),   // (round 07: further back, higher, wider: the rider's head inside the frame)
    // through (round 04, F5): low beyond Chu's centre on its north side: the point pulling up beyond it, Chu's men running back past the lens
    // (round 06; critic 2's R4: the lead's pull-up at the knee, HORSE_RIDING II's stop, Chu's routed men running past: a few in focus)
    through: (() => { const S0 = PATHS[0].at(THROUGH_STOP), fx = -Math.sin(S0.yaw), fz = -Math.cos(S0.yaw); /* (round 11, Gemini B4: head-on, the rearing horse hid him: 50 degrees round to his right) (round 13, Opus m2 and Gemini round 12 B1, open: from 50 degrees the rearing head hid his face for the last 0.4 s, and from 75 too (the first build); round him, only from 90 and more is his face clear of the rearing head (builder/tools/ringocc.mjs): the lens orbits from 50 to 95 degrees as he pulls up, CAMERA_SHOTS' move on a hold, his face beside the head as it rises) */ return t => { const TA = lerp(+(globalThis.process?.env?.THROUGH_DEG ?? 50), 95, smooth(ST.through + .25, ST.through + .78, t)) * D2R, c50 = Math.cos(TA), s50 = Math.sin(TA), L = PATHS[0].at(Math.min(BT(t), THROUGH_STOP)), k = u(t, 'through'), d = +(globalThis.process?.env?.THROUGH_D ?? 8.2) - .8 * k; return cam([L.x + (fx * c50 - fz * s50) * d, G0 + +(globalThis.process?.env?.THROUGH_H ?? 1.0), L.z + (fz * c50 + fx * s50) * d], [L.x - fz * -.9, G0 + 2.0 + .5 * smooth(STOP0 - .3, STOP0 + .2, BT(t)), L.z + fx * -.9], +(globalThis.process?.env?.THROUGH_FOV ?? 45), { roll: -.04 }); }; })(),   /* (round 16, Gemini m4: 42 to 45 degrees, the trooper's horse whole inside the left edge) */   // (round 14: the look rises with him as he rears and raises his sword)
    // V (round 04, F5): the ONE wide (CAMERA_SHOTS.md 20) for its first second, then craning down to the knee ahead of fi1's front as it runs into
    // the breach (army-rush-battle's atTheLens: backing at 0.6 of their speed, so they come at the lens)
    // (round 05, critic 2's R4: at the knee by 1.6 s in, then beside the runners as CAMERA_SHOTS 7: travelCam, 0.5 m up, gaining 0.5 m/s)
    // (round 05: the lens follows the foot's front only while it runs; after, the front is wherever the man furthest west hunts, and the lens
    //  jumped 11.7 m to the troop's other side at 46.25 as that front turned back: check-film-crowdcam, the lens inside a man)
    // (round 06: the exception's wide of the masses pouring in, 2.7 s, turning on every frame, nobody readable; then the cut in to the knee)
    // (round 08, both critics, 20b case B: from 42 m the wedge's parked troops and 55 still men of Chu read. Now the crowd test's turning wide
    //  from 60 m and more over the breach, the foot running in; the wedge's three troops, standing after the charge, out of the shot)
    // (round 09, both critics: 44 m up, the foot a grid, and the lens backed into a tree's crown on the cliff. Now S4's height from the valley's
    //  floor east-south-east of the breach: the foot running west into it, Chu's broken centre ahead)
    pour: (() => { const w = CS.turningWide({ at: ST.pour, len: 2.7, centre: [-10, G0, 0], az: [62, 78],   /* (round 10: turned off the sun, fa1's archers were read: kept, the exposure lowered) */ r: [74, 68], h: [27, 25], fov: 38, roll: [2, -2], drift: [-8, 0] }); return t => CS.deepLens(w(t), v(-14, G0 + 1, 0), 6); })(),
    // ... at the knee beside the runners of fi1's front as they run in (CAMERA_SHOTS 7: travelCam), then pushing in where the run ends
    // (round 10: CROWD_SHOTS S5 / BODY_ACTING S4: ahead of the five front runners at the knee, backing with them so they come on and grow; round 09's travelled
    //  beside them and kept one man big at the frame's edge)
    runin: runLens('runin', 'fi1:1', { from: 9.0, to: 7.2, side: -1.2, h: .7, fov: 50, roll: .04 }),
    // the grass at knee height: the two pairs each in his own room, the masses a soft band behind them (FR 9:55.9)
    // (the two men cut down in it shake and punch the lens, as every blow a shot sees: check-film-camera found it still on both)
    // (round 10: square to the two fights from their south side, at the knee, a little round toward the alliance's end: the near pair (Ally 0 and Bog 8) and
    //  the far one (Jin 0 and Bog 9) both side-on, the kick throwing its man across the picture, the runners beyond them; the battle's clearest spot
    //  (clearSpot) looked down the fights' line and the kick threw Bog 9 at the lens)
    // (round 11: on the middle of the four men as they now stand (the near pair side-on, Ally 0 from the south-west), so the near pair is not on the frame's edge)
    grass: impactCam(t => { const k = u(t, 'grass'), p = [GM4.x + 6.2 - .25 * k, GM4.z + 5.6 - .2 * k]; return cam([p[0], G0 + .6, p[1]], [GM4.x - .2, G0 + 1.1, GM4.z + .4], 46); }, onFilm(impacts.filter(i => (i.by === C.allies[0].name || i.by === C.jins[0].name) && (i.weight ?? 1) >= 3))),
    // with the runners, closing on them; a runner crosses the lens on the last frames
    runners: t => { const b = BT(t), [x, z] = lensRun(b); return cam([x, G0 + 1.1, z], [Lx(b) + .2, G0 + 1.62, RZ], 44); },   // (round 09: his helmet inside)
    // one fight, the battle soft behind (FR 9:58.4-9:58.97): past the attacker's sword shoulder, closing a little
    // (round 04, F6: SWORD_FIGHT.md's pace and shots, CAMERA_SHOTS.md 19: twoSharp two-shots at the knee, fightTier shakes, the decisive in slow motion on the battle's clock)
    // (round 10, B4: the fights' shots are the sword-fight test's: its pair lens (swordFightMoves pairRaw: square to the fight from one side, az degrees round toward
    //  the winner's end, d off, h up, turning and pushing in), both sharp (twoSharp), on the same side of the line through a fight's every shot; its own
    //  numbers: clashA for the clash run, duck5, cut5, slow5 for the duck, the cut and the fall, block, bash for the board fight; FIGHT_PACE cuts)
    // (round 11, both critics' M1 / B5: the fights' lenses had turned toward the winner's end, his back over the near half of the frame. The duel and the board
    //  fight ARE the test's now, and so are their lenses: its clashA and clashB, duck5, cut5 and slow5; block, lean, sweep, bash and kick (magicVfxDuels cam),
    //  each at its own frame of the test's clock, on the field)
    duel: (t, k) => PD.cam('clashA')(t, k, BT(t)), duel1: (t, k) => PD.cam('clashB')(t, k, BT(t)), duel2: (t, k) => PD.cam('duck5')(t, k, BT(t)), duel3: (t, k) => PD.cam('cut5')(t, k, BT(t)), duel4: (t, k) => PD.cam('slow5')(t, k, BT(t)),
    // (the axes: round 11, Opus M1 and Gemini B5: the overhead bind cut off at the top and the counter-cut over Tusker's back at az 24: the test's own side of
    //  the line for a bind and a cut, a little round toward Bog 0's end (its bind -8, its cut5 -14), further back and higher so the overhead stays in)
    duel5: (t, k) => PD.cam('apart')(t, k, BT(t)), duel6: (t, k) => PD.cam('bind')(t, k, BT(t)), duel7: (t, k) => PD.cam('off')(t, k, BT(t)),   // (round 12: the test's act II run on, its own lenses)
    board: (t, k) => PB.cam('block')(t, k, BT(t)), board2: (t, k) => PB.cam('lean')(t, k, BT(t)), board3: (t, k) => PB.cam('sweep')(t, k, BT(t)), board4: (t, k) => PB.cam('bash')(t, k, BT(t)), board5: (t, k) => PB.cam('kick')(t, k, BT(t)),
    // from high over the breach: the foot in Chu's broken centre, the two halves of Chu apart to the north and the south, the wedge behind them
    // (round 08, both critics: 18 parked riders and crisp blocks; the split did not read. Now a turning wide from about 60 m over the gap the foot
    //  has made, Chu's two halves either side of it, the parked troops out of the shot)
    // (round 09, both critics: from 46 m the split did not read. Now from behind the alliance's foot, down the gap it has made at S4's height:
    //  the foot coming on through it, Chu's two halves going away either side)
    split: (() => { const w = CS.turningWide({ at: ST.split, len: 2.7, centre: [-30, G0, 0], az: [97, 83],   /* (round 10: turned off the sun, Chu's south block was read: kept, the exposure lowered) */ r: [60, 55], h: [27, 24], fov: 40, roll: [-2, 2], drift: [-8, 0] }); return t => CS.deepLens(w(t), v(-34, G0 + 1, 0), 6); })(),
    // (round 06: the cut in after the last wide: Balin over the man he cut down, from beyond the body, low, pushing in)
    // (the annotated build, C9: 1.2 m further back (3.4 m beyond the body), a little higher and longer, so the fallen man is whole in the foreground; both men sharp
    //  (FOCUS.last: the lens is solved for the two, as twoSharp does). LASTCAM = back,side,h,lookH,fov,roll (degrees))
    last: (() => { const A0 = LAST_A, V = LAST_V, dx = V.x - A0.x, dz = V.z - A0.z, n = Math.hypot(dx, dz) || 1, ux = dx / n, uz = dz / n, LC = (globalThis.process?.env?.LASTCAM ?? '5.0,1.1,1.4,.85,36,2.9')   /* (the plan: 3.4,1.1,.9,1.45,36,2.9: only the fallen man's boots were in the frame) */.split(',').map(Number);
      return t => { const k = u(t, 'last'); return cam([V.x + ux * (LC[0] - .25 * k) - uz * LC[1], G0 + LC[2], V.z + uz * (LC[0] - .25 * k) + ux * LC[1]], [A0.x, G0 + LC[3], A0.z], LC[4], { roll: LC[5] * D2R }); }; })(),
  };
  const ATK_SHOT = Object.fromEntries(ATK.shots.map(q => [ATTACK_IDS[q.id], q]));
  const SUBJECT = { open: [], arc: [], shamans: SH.map(k => k.fig), glowhit: GLOW_MEN, ...Object.fromEntries(Object.entries(ATK_SHOT).map(([id, q]) => [id, [q.subject].flat()])),
    behind: [GLOW_MEN[2], GLOW_MEN[3], AK[2].fig, AK[3].fig, AK[7].fig], galen: [C.galen], loose: [AK[3], AK[7], AK[2], AK[6]].map(k => k.fig), draw: [SK.fig], slow: [SK.fig, AK[1].fig, AK[6].fig], up: [], hit2: [S2.fig], sky: [], land: [STRUCK[0].fig, STRUCK[2].fig], volleys: AK.map(k => k.fig), thin: [],
    march: [], files: [], horse: C.riders.slice(0, 5), atlens: C.riders.slice(0, 5), above: [], into: [C.bogs[10], BRACER?.fig, ...(LINES.into ?? []).map(L => L.fig), C.riders[0]].filter(Boolean), saddle: [C.bogs[5], ...(LINES.saddle ?? []).map(L => L.fig), C.riders[1]], bowled: [C.bogs[6], ...(LINES.bowled ?? []).map(L => L.fig), C.riders[BOWLER]],   /* (the struck man first: his face is the shot's, act VIII's cut5 and bowl8; the camera check read the rider's back) */ through: [C.riders[0], ...(C.riders.length > 4 ? [C.riders[3], C.riders[4]] : [])],
    pour: [], runin: [], last: [C.balin, C.allies[7]], grass: [C.allies[0], C.bogs[8], C.jins[0], MEET[1].victim], runners: [C.allies[8], C.allies[2], C.jins[1]], duel: [C.allies[7], C.bogs[7]], duel1: [C.allies[7], C.bogs[7]], duel2: [C.allies[7], C.bogs[7]], duel3: [C.bogs[7], C.allies[7]], duel4: [C.bogs[7], C.allies[7]], duel5: [C.allies[7], C.bogs[7]], duel6: [C.allies[7], C.bogs[7]], duel7: [C.allies[7], C.bogs[7]], board: [C.balin, C.bogs[1]], board2: [C.balin, C.bogs[1]], board3: [C.balin, C.bogs[1]], board4: [C.balin, C.bogs[1]], board5: [C.bogs[1], C.balin], split: [] };
  // ================================================================== round 06: at most five in focus on every frame (CAMERA_SHOTS.md section 21)
  // The user (2026-11-30): "limit the number of people that are in focus to no more than 5 ... use camera techniques like slow motion, zoom in,
  // focus, etc". Every shot outside the attack act (whose lenses are its own) is focused on its few and open: with an f-number f and a field of
  // view fov, a head z m from a lens focused at d m is blurred by more than 12% of its width (cameraShotsAttack.readable: no longer read) once
  // z >= d (1 + 10 f tan(fov / 2)) (blurAt's optics). So the battle's copies inside that distance of the lens, in its picture, are not drawn in
  // the shot (its clearing, decided once a shot: nobody comes or goes in view), and everyone beyond it is a soft band; past about 18 m at 40
  // degrees a head is under 40 pixels and too small to read anyway. FOCUS[id]: { f, keep (the battle's men a shot is about: they stay in its
  // clearing), focus(b) (where it is focused, else its subjects' middle), ring (the clearing, else from d and f) }.
  const headOf = (x, z, h = 1.45) => [x, G0 + h, z], manAt = (id, b, h = 1.45) => { const w = battle.where(battle.byId(id).idx, b); return headOf(w.x, w.z, h); };
  const FOCUS = {
    grass: { few: [C.allies[0], C.bogs[8], C.jins[0], MEET[1].victim].map(f => f.name) },   // (round 10, both critics: only the far pair was held sharp: both pairs, the runner soft beyond them)
    // (round 10: the sky arc's lens is on the glowing arrows themselves, f/3: they are the shot)
    arc: { open: true, f: 16, /* (round 14, Opus m3, Gemini m1: at f/2.5 on the arrow 4 m off, the whole frame was soft, the other arrows white rods in a haze: ARCHERY S4 holds its sky's arrows sharp) */ focus: b => { const fl = glowSeqs[1].list[0].flight, p = fl.at(clamp(b, fl.release + .05, fl.hit - .05)).pos; return [p.x, p.y, p.z]; } },
    face: { few: ['qiLeader'] }, landing: { few: ['qiLeader'] },   // (round 09: the attack act's one face held sharp at the face's front, not the head's middle: 3.3 px before)   // (round 09: the near pair, 5.1-5.8 m, at f/0.3; the far pair soft behind, the field kept)
    // (round 09, Opus M4: the two-shots' stop is solved again on the frame as drawn, after impactCam's punch-in narrowed the lens)
    ...Object.fromEntries(["duel", "duel1", "duel5", "duel6", "duel7", "duel2", "duel3", "duel4"].map(id => [id, { f: .12, few: [C.allies[7], C.bogs[7]].map(f => f.name), figs: [C.allies[7], C.bogs[7], C.balin, C.bogs[1]].map(f => f.name) }])),   // (round 11: the pair the lens is on, sharp; the board fight behind it, soft (two pairs and a fifth man))
    ...Object.fromEntries(["board", "board2", "board3", "board4", "board5"].map(id => [id, { f: id === 'board3' ? 1.1 : .12,   /* (round 12, Opus m3: in the sweep everything was soft, the blade and the board too: the test's frame keeps them sharp, a deeper stop) */ few: [C.balin, C.bogs[1]].map(f => f.name), figs: [C.balin, C.bogs[1], C.allies[2], C.bogs[12]].filter(Boolean).map(f => f.name) }])),   // (the third pair behind; the duel's two, done, out of these shots: six read in the lean)
    // (act II: the few nearest the lens in focus, the rest of the rank behind the depth of field)
    // (round 10, Opus M2: the board soft before his face and no arrow seen in it: the focus between the rim with the glowing arrow standing in it and his eyes
    //  coming over it, ARCHERY S4's peek (t018567), and a stop that holds both)
    // (round 11, both critics: one face for 1.5 s: the kneeling rank behind him in the picture, soft beyond his eyes (ARCHERY S4's peek has the line about it))
    // (the annotated build, C3: five in focus, staged across the frame as BODY_ACTING S1's five: the two shield men, the two archers kneeling behind them, the one
    //  standing; Ally 4 beyond them is drawn and soft)
    behind: { few: [GLOW_MEN[2], GLOW_MEN[3], AK[2].fig, AK[3].fig, AK[7].fig].map(f => f.name), figs: [GLOW_MEN[2], GLOW_MEN[3], AK[2].fig, AK[3].fig, AK[7].fig, GLOW_MEN[1]].map(f => f.name) },
    glowhit: { few: [...GLOW_MEN, AK[3].fig].map(f => f.name) },   // (round 08, Opus B1: the archers either side were big soft faces staring at the lens at its edges: his shot alone)   // (round 07: archers 4 and 5, 6 m off and soft by under 0.4 of a head, read: six in focus)
    // (round 09: the man near the lens until he is down, then a rack to the two beyond him: each band sharp at a low stop, the army soft behind)
    // (round 10, both critics' B3, Gemini: the racks left one man sharp at a time and blurred Galen mid-order: every shot of act II holds all its few sharp at once,
    //  four or five at their different depths (BODY_ACTING S1), the army soft behind)
    // (round 11, Gemini B3: the three struck went down and left an empty field: his two neighbours stay, their boards tipped up to the volley)
    land: { focus: () => headOf(STRUCK[0].x, STRUCK[0].z, 1.2), few: [...STRUCK.map(m => m.fig.name), ...COMRADES.map(c => c.fig.name)].filter(n => n !== S2.fig.name) },
    // (round 11: from ARCHERY S3's side of the rank the nearest five: the two files at its south end, kneeling and standing, and the shield man of file 2 before them)
    loose: { figs: [AK[3].fig, AK[7].fig, AK[2].fig, AK[6].fig, GLOW_MEN[2]].map(f => f.name), few: [AK[3].fig, AK[7].fig, AK[2].fig, AK[6].fig, GLOW_MEN[2]].map(f => f.name) },
    // (figs: the full figures a shot draws; the rest of the rank stand in as copies beyond its depth of field. The final hold's draws check: Galen's
    //  shot with the whole rank in it, 13 figures, 852 draws a frame; the volleys', 12, 787: the budget is 700)
    // (round 09: Galen's order, then a rack to the archers who draw on it, 6.5-8 m in one band)
    galen: { focus: () => headOf(GAL.x + .35 * (AK[3].mark.x - GAL.x), GAL.z + .35 * (AK[3].mark.z - GAL.z), 1.5), figs: [C.galen, AK[2].fig, AK[3].fig, AK[7].fig, GLOW_MEN[2], GLOW_MEN[3]].map(f => f.name), few: [C.galen, AK[2].fig, AK[3].fig, AK[7].fig, GLOW_MEN[2]].map(f => f.name) },
    volleys: { few: [GLOW_MEN[0], AK[0].fig, AK[4].fig, AK[1].fig, GLOW_MEN[1]].map(f => f.name), focus: () => headOf(AK[0].mark.x, AK[0].mark.z, 1.1), figs: [AK[0].fig, AK[1].fig, AK[4].fig, GLOW_MEN[0], GLOW_MEN[1]].map(f => f.name) },
    // (the archer's shot: its own lenses, opened; the slow motion held on the archer: the arrow's far end soft, its arrival sharp in the next shot)
    // (round 10, the user at 0:21 and both critics' B3: the archer alone on an empty field, ring 16 clearing everyone round him. Now his rank about him:
    //  the four nearest, kneeling before him and standing either side, in the few (BODY_ACTING S1's five). And M1, the white puff at his eye, open
    //  three rounds and fixed by racks and guards before: changed method, the slow motion keeps the archer's shot's own floor of f/2 (cineArcherShot),
    //  not f/0.3, so the fletching and the sparks between the lens and his eye are not blown into a disc)
    //  (figs: the lens of the draw stands beside him where archers 0 and 4 kneel and stand, and the slow motion's looks back at him from before the shield
    //  line, through archer 1 and the boards: those are not drawn in the shot, the rest of the rank is)
    // (round 11, Gemini B2: Archer 6 stood behind his bowstring, a tangle: out; one man a file, so no two stand on one line from the lens)
    draw: { f: .3, few: [SK.fig, AK[1].fig].map(f => f.name), figs: [SK, AK[1]].map(k => k.fig.name) },   /* (round 13: from the new draw lens Archer 2 stood 2.3 m off at the frame's edge for its first half: out of the shot) */   /* (the two behind him, 4.7-7 m off, were read: six; not drawn) */
    // (round 11, both critics' B1: Archers 2 and 6 stood on one line from the lens, one body with two heads. One man a file across the frame (ARCHERY S3, BODY_ACTING S1):
    //  him; Archer 6 and Archer 7 standing beyond him at their own depths; the shield man of file 2 low before them. The pull-out ends on the man he shoots among his two)
    // (round 12, M1: the archer and four of his rank, all five sharp, the whole shot; no rack to Chu)
    slow: { f: .3, few: SLOW5.map(k => k.fig.name), figs: SLOW5.map(k => k.fig.name), point: t => SEQ2.flight.at(SEQ2.clock(t)).pos },   // (round 15: his arrow sharp with the five)   /* (four of the rank and the man he shoots: five, also in the pull-out) */
    // (round 10, both critics' B3: the struck man alone: two of his rank either side of him stay drawn, the battle's own men, and answer the arrow)
    // (round 11, Opus M5 and Gemini B1: the battle's copies kept beside him stood before the lens, five heads in a jumble and an arrow through one's board:
    //  his two neighbours of Chu's front instead (COMRADES), full figures off the arrow's line, and Bog 2 and Bog 4 beyond them)
    // (the annotated build, C5: nobody is drawn but arrows; the lens is on his arrow)
    up: { open: true, f: 8, focus: b => { const p = SEQ2.flight.at(SEQ2.clock(filmAt(b))).pos; return [p.x, p.y, p.z]; }, figs: [] },
    hit2: { few: [S2.fig, ...COMRADES.map(c => c.fig)].map(f => f.name), figs: [S2.fig, ...COMRADES.map(c => c.fig), STRUCK[0].fig, STRUCK[2].fig].map(f => f.name) },
    // (act III: one runner and his neighbours, and two of the archers whose files they run between)
    // (round 10, both critics' B3 and Gemini M3: two and three crowd copies kept, clones: the front ranks are five full cast figures on their battle men's tracks)
    march: { few: MARCH5.map(q => q.fig.name), figs: MARCH5.map(q => q.fig.name) },   // (round 11, Gemini B1: Balin ran over the fallen shield man: he is left out of this shot)
    files: { few: FILES5.map(q => q.fig.name), figs: FILES5.map(q => q.fig.name) },
    // (the wedge: the hero riders and two of their troop; the lead's pull-up with two of Chu's routed men running past)
    // (round 07, Gemini M7: the copies kept beside the heroes were the game's horse on unjointed legs, sharp beside the ridden horse: now only the
    //  hero riders are kept; a copy that would be read is hidden for the shot)
    // (round 11, both critics' B1: the lead alone the few for three rounds: HORSE_RIDING S9's troop, the five nearest riders sharp)
    horse: { few: C.riders.slice(0, 5).map(f => f.name) }, atlens: { few: C.riders.slice(0, 5).map(f => f.name) },
    through: { few: [C.riders[0], ...(C.riders.length > 4 ? [C.riders[3], C.riders[4]] : [])].map(f => f.name), keepNear: { units: ['ei2', 'ei2r', 'ei3', 'ei3r'], n: 2 } },
    // (horse against foot: the man struck, the rider, and two of Chu's centre who see them come and brace or run, the user's note at 0:38)
    // (round 07, both critics: the two copies kept in each were frozen backs between the lens and the blow, and one was ridden through: none kept)
    // (round 11: the struck man, the men of his line, the rider: five)
    into: { few: [C.bogs[10], BRACER?.fig, ...(LINES.into ?? []).map(L => L.fig), C.riders[0]].filter(Boolean).slice(0, 5).map(f => f.name) }, saddle: { few: [C.bogs[5], ...(LINES.saddle ?? []).map(L => L.fig), C.riders[1], C.riders[3]].filter(Boolean).slice(0, 5).map(f => f.name) }, bowled: { few: [C.bogs[6], ...(LINES.bowled ?? []).map(L => L.fig), C.riders[BOWLER], C.riders[3]].filter(Boolean).slice(0, 5).map(f => f.name) }, runners: { few: [C.allies[8], C.allies[2], C.jins[1]].map(f => f.name) },   // (round 08: the second runner was read 31 px soft as he came on)
    runin: { few: RUNNERS5.map(q => q.fig.name) },
    // (the wides: nobody near enough to read, no clearing)
    // (pour, round 07, both critics: the wedge's troop stood parked in a line behind Chu's backs, not doing what the mass does: out of the shot)
      // (round 07: a lens on the same side as the pair's other three looked through the other fight's man standing by)
    strike: { few: C.attack.archers.map(f => f.name) },   // (round 08, Opus B1: the act's own lens left boltArcher4, 2.2 m off, 16 px soft)
    // (round 08, Gemini B1: pour hid fc1 only, and split none: the three troops of the wedge stood parked in a line in both)
    open: { ring: 0 }, thin: { ring: 0 }, above: { ring: 0, hideUnits: ['fi1', 'fi2'] }, pour: { ring: 0, hideUnits: ['fc1', 'fc2', 'fc3'] }, split: { ring: 0, hideUnits: ['fc1', 'fc2', 'fc3'], hideFigs: [C.bogs[8].name] },
    // (the annotated build, C9: Balin and the duel's winner at his shoulder, both sharp; the two fallen men drawn; C8: the wedge's parked troops are not in the rout's picture)
    last: { few: [C.balin, C.allies[7]].map(f => f.name), figs: [C.balin, C.allies[7], C.bogs[1], C.bogs[7]].map(f => f.name), hideUnits: ['fc1', 'fc2', 'fc3'] },   // (round 09: the foot beside the wedge out of above)
  };
  /** Where shot id's lens is focused at battle time b: its own, else its subjects' middle at a head's height (a rider's on a horse). */
  const focusAt = (id, b) => { const o = FOCUS[id]; if (o?.focus) return v(...o.focus(b)); const subs = subjectsAt(id, b); if (!subs.length) return null;
    let x = 0, z = 0; for (const q of subs) { x += q[0]; z += q[1]; } return v(x / subs.length, (CAV_SHOTS.has(id) ? 2.45 : 1.45) + G0, z / subs.length); };
  // ---- round 08: THE FEW SHARP (the user, 2026-11-30 23:55: "the people who are actually in focus should be clear"; CAMERA_SHOTS 21)
  // Round 07 gave every shot one aperture (FOCUS_F, f/0.1-0.22) focused on the middle of its few: whoever stood nearer or farther was blurred by
  // 3-17 px of 1080 (the Opus critic's sharp.txt), the nearest shaman and the nearest shield man the user named among them. Now a shot's lens is
  // found from its few as cineShots.twoSharp finds it for two: the focus at the harmonic mean of the nearest and the farthest of their heads in
  // the picture, the f-number that blurs those two by SHARP_PX, never under the shot's own floor (FOCUS[id].f, else FOCUS_F). The few:
  // FOCUS[id].few (names), else the full figures it draws (FOCUS[id].figs) or is about (SUBJECT[id]), and the battle's men it keeps.
  const SHARP_PX = .7, LENS_MAX = 22, SIZE_UP = new Set();
  // (round 15, Gemini M3, Opus m1, open since round 11: 'arc' has no figure in it; sized up to a medium it took the look's far blur, 7 px past 6 m, over its field
  //  and its other arrows, whatever its own lens: a wide for the look, as ARCHERY S4's sky)
  const NOT_UP = new Set(['arc', 'up']);
  const FIG = new Map(), addFig = f => { if (f?.isObject3D && f.head && f.name) FIG.set(f.name, f); };
  for (const L of Object.values(SUBJECT)) for (const f of L) addFig(f);
  for (const x of Object.values(C)) { if (Array.isArray(x)) x.forEach(addFig); else if (x?.isObject3D) addFig(x); else if (x && typeof x === 'object') for (const y of Object.values(x)) (Array.isArray(y) ? y : [y]).forEach(addFig); }
  const fewNames = id => { const o = FOCUS[id] ?? {}; return o.few ?? o.figs ?? (SUBJECT[id] ?? []).map(f => f.name); };
  /** The heads of shot id's few in the picture of camera c at film time t: [{ name, p (the head's middle), w (its width) }]. */
  const fewHeads = (id, t, c, names = fewNames(id)) => { const ax = camAxes(c), out = [], b = BT(t), seen = q => { const s2 = toScreen(c, q, 16 / 9, ax); return s2.z > .3 && Math.abs(s2.x) < 1.3 && Math.abs(s2.y) < 1.15; };   // (round 09: a man is in the few a little before he comes into the picture)
    for (const n of names) { const f = FIG.get(n); if (!f && battle.byId(n)) { const m = battle.byId(n), st = battle.state(m.idx, b); if ((st.dead ?? 0) > .5) continue; const w = battle.where(m.idx, b), p = v(w.x, G0 + 1.62, w.z); if (seen(p)) out.push({ name: n, p, w: .5 }); continue; } if (!f || f.visible === false) continue; f.updateMatrixWorld(true); const k = f.baseScale ?? f.scale?.x ?? 1, [hw, hh, hd] = f.spec?.head?.size ?? [.5, .625, .5], p = f.head.localToWorld(v(0, hh / 2, -(hd ?? .5) / 2)); if (seen(p)) out.push({ name: n, p, w: hw * k }); }   /* (round 09, Opus M3: the face's front, as cineLook's facePoint) */
    for (const id_ of !FOCUS[id]?.rack ? [...(FOCUS[id]?.keep ?? []), ...(FOCUS[id]?.keepNear ? keepOf(id) : [])] : []) { const m = battle.byId(id_); if (!m || hidden.some(h => h.id === id_ && b >= h.from && b < h.to)) continue; const st = battle.state(m.idx, b); if ((st.dead ?? 0) > .5) continue; const w = m.kind === 'horse' ? battle.horseOf(m.idx, b) : battle.where(m.idx, b), p = v(w.x, G0 + (m.kind === 'horse' ? 2.62 : 1.62), w.z); if (seen(p)) out.push({ name: id_, p, w: .5 }); }
    { const pt = FOCUS[id]?.point?.(t); if (pt && seen(pt)) out.push({ name: 'point', p: pt.clone(), w: .1 }); }
    return out; };
  /** The few the lens is on at film time t (a rack: the first few until it is done, then the second). */
  const fewAt = (id, t, c) => { const r = FOCUS[id]?.rack; return r ? fewHeads(id, t, c, t < r.at + r.frames * F ? r.from : r.to) : fewHeads(id, t, c); };
  /** The lens that keeps the few sharp (twoSharp's sum for N heads). */
  const fewSharp = (c, heads, min = FOCUS_F) => { const ax = camAxes(c), zs = heads.map(q => Math.max(.3, q.p.clone().sub(c.pos).dot(ax.fwd))), zn = Math.min(...zs), zf = Math.max(...zs), d = Math.max(2 / (1 / zn + 1 / zf), zf / 1.55), tan = Math.tan(c.fov * D2R / 2);
    // (the focus no nearer than the farthest of them over 1.55: the look's far blur, 7-18 px, rises from 1.6 times the focus, cineLook)
    const fstop = clamp((12 / tan) * (540 / tan) * Math.max(Math.abs(1 / zn - 1 / d), Math.abs(1 / zf - 1 / d)) / (2000 * SHARP_PX), min, LENS_MAX); return { ...c, lens: { fstop: +fstop.toFixed(2), focus: c.pos.clone().addScaledVector(ax.fwd, d) } }; };
  const lensed = (id, fn) => (t, k) => { const c = fn(t, k), o = FOCUS[id] ?? {};
    if (o.ring === 0) return c;
    if (o.rack) { const r = o.rack, k = smooth(r.at, r.at + r.frames * F, t), ha = fewHeads(id, t, c, r.from), hb = fewHeads(id, t, c, r.to);
      if (ha.length && hb.length) { const A_ = fewSharp(c, ha, o.f ?? FOCUS_F), B_ = fewSharp(c, hb, o.f ?? FOCUS_F); return { ...c, lens: { fstop: +(lerp(A_.lens.fstop, B_.lens.fstop, k) + (r.peak ?? 0) * Math.sin(Math.PI * k)).toFixed(2), focus: A_.lens.focus.clone().lerp(B_.lens.focus, k) } }; }
      const h = ha.length ? ha : hb; if (h.length) return fewSharp(c, h, o.f ?? FOCUS_F); }
    if (!o.open && (!c.lens || o.few)) { const heads = fewHeads(id, t, c); if (heads.length) return fewSharp(c, heads, o.f ?? FOCUS_F); }
    if (c.lens && FOCUS[id]?.open) { const ax = camAxes(c), fc = c.lens.focus, p = FOCUS[id].focus ? v(...FOCUS[id].focus(BT(t))) : typeof fc === 'number' ? c.pos.clone().addScaledVector(ax.fwd, fc) : fc?.isVector3 ? fc : c.look.clone(); return { ...c, lens: { fstop: FOCUS[id].f ?? FOCUS_F, focus: p } }; }
    if (c.lens) return c; const p = focusAt(id, BT(t)); if (!p) return c; return { ...c, lens: { fstop: FOCUS[id]?.f ?? FOCUS_F, focus: p } }; };
  for (const sh of CUT) if ((!Object.values(ATTACK_IDS).includes(sh.id) || FOCUS[sh.id]) && cams[sh.id]) cams[sh.id] = lensed(sh.id, cams[sh.id]);
  /** The clearing of shot id (m round its lens): from the farthest it is focused over the shot and its f-number. */
  /** The shot's own figures posed at film time t (what its lens reads), as its director poses them. The film computes every clearing before it plays. */
  const LIVE_CAMS = new Set(['draw', 'slow', 'up', 'hit2']);   // (the lenses that read a figure as it is posed: twoSharp, the archer's shot)
  const poseFor = (id, t) => { if (!LIVE_CAMS.has(id)) return; const sc = CUT.find(c => c.id === id).scene; ({ strike, attack, archers, foot, wedge, breach })[sc]?.(BT(t), t); };
  const CLEARING = new Map();
  const clearingOf = id => { if (CLEARING.has(id)) return CLEARING.get(id); const i = CUT.findIndex(c => c.id === id), a = CUT[i].at, e = CUT[i + 1]?.at ?? CUT.end; let r = FOCUS[id]?.ring ?? 0;
    CLEARING.set(id, r); return r; };
  /** Round 07: everyone a shot's director poses, at film time t (what its look's subject and so its far blur are measured on). */
  const poseAll = (id, t) => { const sc = CUT.find(c => c.id === id).scene; ({ strike, attack, archers, foot, wedge, breach })[sc]?.(BT(t), t); };
  /** Round 07: does shot id hide, for the whole shot, the copies its count would read (inFocus's rule)? Every shot but the wides staged so that
   *  nobody in them is read (ring 0: the exception of CAMERA_SHOTS 21, a wide whose men are a few pixels; a hole cut in the mass would show). */
  const cullsRead = id => FOCUS[id]?.ring !== 0;
  /** Round 07: a copy whose body is in the picture nearer the lens than its focus is a soft shape over the subject (board4: a man whose head was
   *  above the frame stood over a third of it, uncounted): hidden too. */
  // (round 11, Opus m8, Gemini B1: a fallen man lying near the lens was a soft orange block over the fight's corner: a body is asked at its own height)
  const before = (c, L, x, z, y = 1.0) => { const q = toScreen(c, v(x, G0 + y, z), 16 / 9, L.ax); return q.z > .2 && q.z < L.d && Math.abs(q.x) < 1.45 && Math.abs(q.y) < 1.3; };   // (round 09: to 1.45, a man at the frame's edge)
  /** The battle's men shot id does not draw, decided once for the whole shot (round 05's per-shot cull, critic 2's R1 a and R6, with round 06's
   *  clearing): a man within the clearing (else 2.6 m; 3 m under a lens below 0.6 m; 4.2 m for a horse) of the lens on any frame, within 1.5 m
   *  (1.3 m) of the line from the lens to a subject, or within 1.25 m of a subject; a man the shot keeps (FOCUS[id].keep) stays. */
  const KEEP = new Map();
  /** The battle's men a shot keeps in its clearing: FOCUS[id].keep, and keepNear's n men of its units nearest where it looks half way through. */
  const keepOf = id => { if (KEEP.has(id)) return KEEP.get(id); const o = FOCUS[id] ?? {}, out = new Set(o.keep ?? []); KEEP.set(id, out);
    if (o.keepNear) { const i = CUT.findIndex(c => c.id === id), t = (CUT[i].at + (CUT[i + 1]?.at ?? CUT.end)) / 2, b = BT(t); poseFor(id, t); const c = cams[id](t, .5);
      const near = battle.men.filter(m => o.keepNear.units.includes(m.unit) && !hidden.some(h => h.id === m.id && b >= h.from && b < h.to)).map(m => { const w = m.kind === 'horse' ? battle.horseOf(m.idx, b) : battle.where(m.idx, b); return { id: m.id, d: Math.hypot(w.x - c.look.x, w.z - c.look.z) }; }).sort((p, q) => p.d - q.d);
      for (const q of near.slice(0, o.keepNear.n)) out.add(q.id); }
    // (round 10, the user at 0:49 and both critics' B1: a kept man of a fight was drawn and the man he fought culled: he fought the air. A man kept
    //  keeps everyone he trades a blow with from a second before the shot to its end, and they keep theirs)
    { const i = CUT.findIndex(c => c.id === id), b0 = BT(CUT[i].at) - 1, b1 = BT(CUT[i + 1]?.at ?? CUT.end) + .2, idx = new Map(battle.men.map(m => [m.id, m.idx]));
      for (let pass = 0; pass < 3; pass++) for (const bl of battle.blows) { if (bl.t < b0 || bl.t > b1) continue; const A_ = battle.men[bl.by]?.id, B_ = battle.men[bl.to]?.id; if (out.has(A_) && B_) out.add(B_); if (out.has(B_) && A_) out.add(A_); } }
    return out; };
  const CULL = new Map();
  const cullOf = id => { if (CULL.has(id)) return CULL.get(id); const set = new Set(); CULL.set(id, set);
    const i = CUT.findIndex(c => c.id === id), a = CUT[i].at, e = CUT[i + 1]?.at ?? CUT.end, ring0 = clearingOf(id) || null, line = ring0 ? 1.5 : 1.3, keep = keepOf(id);
    for (let t = a; t < e + 1e-6; t += F) {
      const tt = Math.min(t, e - 1e-4), read = cullsRead(id); if (read) poseAll(id, tt); else poseFor(id, tt);
      const lc = cams[id](tt, (tt - a) / (e - a)), lx = lc.pos.x, lz = lc.pos.z, low = lc.pos.y - G0 < .6, b = BT(tt), subs = subjectsAt(id, b), L = read ? lensFor(id, lc) : null;
      for (const m of battle.men) {
        if (set.has(m.idx) || keep.has(m.id)) continue;
        if (FOCUS[id]?.hideUnits?.includes(m.unit)) { set.add(m.idx); continue; }
        const w = m.kind === 'horse' ? battle.horseOf(m.idx, b) : battle.where(m.idx, b), r = Math.max(ring0 ?? 0, m.kind === 'horse' ? 4.2 : low ? 3.0 : 2.6);
        if ((w.x - lx) ** 2 + (w.z - lz) ** 2 < r * r) { set.add(m.idx); continue; }
        if (L) { const st = m.kind === 'horse' ? null : battle.state(m.idx, b); if (readHead(lc, L, m.id, v(w.x, G0 + (m.kind === 'horse' ? 2.62 : (st.dead ?? 0) > .5 ? .25 : 1.62), w.z), .5, READ_BIG - 1, READ_SOFT + .05, 1.25) || before(lc, L, w.x, w.z, m.kind !== 'horse' && (st.dead ?? 0) > .5 ? .3 : 1.0)) { set.add(m.idx); continue; } }
        for (const q of subs) { if ((w.x - q[0]) ** 2 + (w.z - q[1]) ** 2 < 1.25 * 1.25) { set.add(m.idx); break; }
          const dx = q[0] - lx, dz = q[1] - lz, L2 = dx * dx + dz * dz, k = L2 ? ((w.x - lx) * dx + (w.z - lz) * dz) / L2 : 0; if (k <= 0 || k >= 1) continue;
          if ((lx + k * dx - w.x) ** 2 + (lz + k * dz - w.z) ** 2 < line * line) { set.add(m.idx); break; } }
      }
    }
    return set; };
  /** The heroes' copies (standIns) shot id does not draw: the same clearing, decided once a shot. */
  const SI_CULL = new Map();
  const standInCull = id => { if (SI_CULL.has(id)) return SI_CULL.get(id); const set = new Set(); SI_CULL.set(id, set);
    const i = CUT.findIndex(c => c.id === id), a = CUT[i].at, e = CUT[i + 1]?.at ?? CUT.end, ring0 = clearingOf(id) || 0;
    for (let t = a; t < e + 1e-6; t += 2 * F) {
      const tt = Math.min(t, e - 1e-4), read = cullsRead(id); if (read) poseAll(id, tt); else poseFor(id, tt);
      const lc = cams[id](tt, (tt - a) / (e - a)), lx = lc.pos.x, lz = lc.pos.z, b = BT(tt), subs = subjectsAt(id, b), r = Math.max(ring0, lc.pos.y - G0 < .6 ? 3.0 : 2.6), L = read ? lensFor(id, lc) : null;
      for (const si of standIns(b)) { if (!si.state || set.has(si.fig.name) || FOCUS[id]?.keepFigs?.includes(si.fig.name)) continue; const x = si.state.x, z = si.state.z;
        if (FOCUS[id]?.hideFigs?.includes(si.fig.name)) { set.add(si.fig.name); continue; }   // (round 11: the grass's fallen man under the split's lens, read from 25 m up)
        if ((x - lx) ** 2 + (z - lz) ** 2 < r * r) { set.add(si.fig.name); continue; }
        if (L && (readHead(lc, L, si.fig.name, v(x, G0 + ((si.state.dead ?? 0) > .5 ? .25 : 1.62), z), .5, READ_BIG - 1, READ_SOFT + .05, 1.25) || before(lc, L, x, z, (si.state.dead ?? 0) > .5 ? .3 : 1.0))) { set.add(si.fig.name); continue; }
        for (const q of subs) { const dx = q[0] - lx, dz = q[1] - lz, L2 = dx * dx + dz * dz, k = L2 ? ((x - lx) * dx + (z - lz) * dz) / L2 : 0; if (k <= 0 || k >= 1) continue; if ((lx + k * dx - x) ** 2 + (lz + k * dz - z) ** 2 < 1.3 * 1.3) { set.add(si.fig.name); break; } } }
    }
    return set; };
  /** WHO A VIEWER CAN READ on a frame (CAMERA_SHOTS.md 21: "a figure is in focus when a viewer can read his face or his body"): a head inside the
   *  picture, READ_BIG px or more of a 1080-line frame, blurred by less than READ_SOFT of its own width (round 07: the limits set from the frames, above).
   *  The blur is the one the frame is drawn with (cineRender.js, the gather blur of one render: 0.45 of the lens's disc, which is 0.9 of blurAt on a
   *  1080-line frame; plus the look's far blur, natural's 18 px on a close shot and 40% of it on a medium one, rising from 1.6 to 3.2 times the focus;
   *  at most 24 px more than that), from the shot's own lens, else the look's (cineLook.lookLens: focused on the shot's subject, the far background
   *  blurred by the look's amount for the shot's size; the size, cineLook.shotSize, from the distance to the subject). */
  const NAT_BLUR = LOOKS.natural.blur, _hp = v();
  const subjectPoint = id => { const list = (SUBJECT[id] ?? []).filter(f => f?.isObject3D && f.head); if (!list.length) return null; const out = v();
    for (const f of list) { f.updateMatrixWorld(true); f.head.getWorldPosition(_hp); _hp.y += .3 * (f.scale?.x ?? 1); out.add(_hp); } return out.divideScalar(list.length); };
  const lensFor = (id, c) => { const ax = camAxes(c), sp = id ? subjectPoint(id) : null, ds = (sp ?? c.look).distanceTo(c.pos), size = SIZE_UP.has(id) ? 'medium' : shotSize(c.fov, ds);
    let fstop, d; if (c.lens) { fstop = c.lens.fstop ?? 0; const fc = c.lens.focus; d = typeof fc === 'number' ? fc : fc?.isVector3 ? fc.clone().sub(c.pos).dot(ax.fwd) : ds; }
    else { fstop = lookLens({ blur: NAT_BLUR }, c.fov, ds, size).fstop; d = (sp ?? c.look).clone().sub(c.pos).dot(ax.fwd); }
    return { ax, tan: Math.tan(c.fov * D2R / 2), fstop, d: Math.max(.2, d), far: fstop > 0 ? (NAT_BLUR.far ?? 0) * (size === 'close' ? 1 : size === 'medium' ? .4 : 0) : 0, size }; };
  const blurOf = (c, L, z) => L.fstop > 0 ? Math.min(.9 * blurAt(c.fov, L.fstop, L.d, z) + L.far * smooth(1.6 * L.d, 3.2 * L.d, z), 24 + L.far) : 0;
  /** One head as a viewer reads it: null if it is not read. */
  const readHead = (c, L, name, p, w = .5, big = READ_BIG, softK = READ_SOFT, edge = 1) => { const s2 = toScreen(c, p, 16 / 9, L.ax); if (!(s2.z > .2) || Math.abs(s2.x) > edge || Math.abs(s2.y) > edge - 2 * LETTERBOX) return null;
    const head = w / (2 * s2.z * L.tan) * 1080, blur = blurOf(c, L, s2.z); return head >= big && blur < softK * head ? { name, head: +head.toFixed(1), blur: +blur.toFixed(1), z: +s2.z.toFixed(2) } : null; };
  const readFigs = (c, L, figs) => { const out = []; for (const fig of figs) { if (!fig || fig.visible === false || !fig.head) continue; fig.updateMatrixWorld(true);
      const k = fig.baseScale ?? fig.scale?.x ?? 1, [hw, hh] = fig.spec?.head?.size ?? [.5, .625], r = readHead(c, L, fig.name, fig.head.localToWorld(v(0, hh / 2, 0)), hw * k); if (r) out.push(r); } return out; };
  const readCopies = (c, copies, id = null, L = lensFor(id, c)) => { const out = []; for (const q of copies) { const r = readHead(c, L, q.name, v(q.x, q.y, q.z), q.w ?? .5); if (r) out.push(r); } return out; };
  /** inFocus(c, figs, copies, id): the full figures shown and the copies drawn ({ x, y (the head's middle), z, w, name }) a viewer reads in shot id's picture c. */
  const inFocus = (c, figs, copies, id = null) => { const L = lensFor(id, c); return [...readFigs(c, L, figs), ...readCopies(c, copies, id, L)]; };

  const CLOSE = new Set(['behind', 'galen', 'draw', 'hit2', 'into', 'saddle', 'bowled', 'duel', 'duel1', 'duel5', 'duel6', 'duel7', 'duel2', 'duel3', 'duel4', 'board', 'board2', 'board3', 'board4', 'board5']);
  // (round 08: the big views carry the crowd test's smear, on the frames that move fast: smearOf(cam, { flow: .6 }); open's pass and above's view over the mass)
  // (round 09: the count leaves out only the frames of open's pass the Theater smears (flow .6 picture heights a second and more, the crowd test's own: the same function draws the smear), along the men's backs at 21 m/s; above is counted)
  const CROWD_SMEAR = { open: smearOf(cams.open, { from: ST.open, to: ST.open + 2.1, flow: .6 }) }, SHOT_SMEAR = { ...CROWD_SMEAR, above: smearOf(cams.above, { samples: 3, flow: .6 }) };
  const shots = CUT.map(s => ({ at: s.at, scene: s.scene, name: s.name, id: s.id, cam: cams[s.id], subject: SUBJECT[s.id] ?? [], ...(CLOSE.has(s.id) ? { side: 'face' } : {}), ...(SHOT_SMEAR[s.id] ? { smear: SHOT_SMEAR[s.id] } : s.id === 'draw' ? { smear: SEQ2.shots[0].smear } : ATK_SHOT[s.id]?.smear ? { smear: ATK_SHOT[s.id].smear } : {}) }));

  // ---- what the archery check reads: every hero shot a viewer sees, with its archer and what it strikes (scene time; the archer's shot's own clock)
  const sceneEnd = b => { const t = filmAt(b), i = Math.max(0, CUT.findLastIndex(s => t >= s.at - 1e-6)), sc = CUT[i].scene; let j = i; while (CUT[j + 1]?.scene === sc) j++; return (CUT[j + 1]?.at ?? CUT.end) - F; };
  const sceneStart = b => { const t = filmAt(b), i = Math.max(0, CUT.findLastIndex(s => t >= s.at - 1e-6)), sc = CUT[i].scene; let j = i; while (CUT[j - 1]?.scene === sc) j--; return CUT[j].at; };
  [...glowSeqs.map((q, i) => [q, i]), [foreSeq, 4]].forEach(([q, i]) => q.list.forEach(sh => audit.push({ who: sh.name, archer: SH[i].archer, shot: sh, target: sh.man != null ? { fig: GLOW_MEN[sh.man], name: GLOW_MEN[sh.man].name } : null, ...(sh.second ? { clock: BT, film: filmAt } : {}), from: sceneStart(sh.flight.hit), until: sceneEnd(sh.flight.hit) })));
  archerSeqs.forEach((q, i) => q.list.forEach(sh => audit.push({ who: sh.name, archer: AK[i].archer, shot: sh, target: /into a man/.test(sh.name) ? { fig: STRUCK[i === 1 ? 0 : 2].fig, name: STRUCK[i === 1 ? 0 : 2].fig.name } : null, ...(sh.release > TM2.cut ? { clock: BT, film: filmAt } : {}), from: sceneStart(sh.flight.hit), until: sceneEnd(sh.flight.hit) })));
  const shot2 = SEQ2.loose.shots.list[0]; shot2.name = `II: ${SK.fig.name}, the archer's shot`;
  audit.push({ who: shot2.name, archer: SK.archer, shot: shot2, clock: SEQ2.clock, film: filmAt, target: { fig: S2.fig, name: S2.fig.name }, from: ST.draw, until: ST.sky - F });
  // (round 12: the glowing train of stars is laid back along the arc the arrow is on THIS frame: the release's before the cut to the arc, the arrival's after it)
  const fxFlight = f => (f.in ? { ...f, at: s => (NOW_B >= f.inFrom ? f.in.at(s) : s < f.outEnd ? f.out.at(s) : HID()) } : f);
  const glowShot = (sh, i) => ({ ...sh, flight: fxFlight(sh.flight), eyes: sh.second ? [] : SH[i].fig.userData.eyes, bow: sh.second ? null : s => SH[i].fig.props.bow.getWorldPosition(v(0, 0, 0)), seat: null, target: sh.man != null ? GLOW_MEN[sh.man].name : null, name: sh.name, real: sh });
  // (the annotated build: the foreground shaman's first arrow is a glowing shot too (his eyes come up, his star, his train: shot 2 has five who loose), and the
  //  second volley's three have their trains and their sparks in 'behind')
  const glow = { shots: [...glowSeqs.map((q, i) => glowShot(q.list[0], i)), glowShot(foreSeq.list[0], 4), ...[...glowSeqs.map((q, i) => [q, i]), [foreSeq, 4]].flatMap(([q, i]) => q.list.slice(1).map(sh => glowShot(sh, i)))],
    eyes: SH.map(k => k.fig.userData.eyes) };

  // ---- stand-ins: in a shot that does not pose a hero (the wides, the shots of other places), a copy of the crowd stands where he is, alive or
  // down: { crowd: 'chu' | 'qi' | 'archers', state } (cineArmy's names). A man the battle has (a fight's two men before their blows) is the battle's.
  const lying = (fig, fn, b, yaw) => { const q = fn(b); return { x: q.x, z: q.z, yaw: q.yaw ?? yaw, dead: 1, fallDir: 1, stride: 0 }; };
  const standing = (x, z, yaw, o = {}) => ({ x, z, yaw, dead: 0, stride: 0, phase: 0, ...o });
  function standIns(b) {
    const out = [];
    // (an archer's copy draws for each of his hero's releases: up to full draw in 0.9 s, held, loosed, as the battle's archers' copies)
    const drawFor = i => { const next = archerSeqs[i].list.map(sh => sh.release).find(r => r > b - .25); if (next === undefined) return 0; const q = next - b; return q > .9 ? 0 : q > .45 ? (.9 - q) / .45 : q > 0 ? 1 : clamp(1 + q / .25); };
    AK.forEach((k, i) => out.push({ fig: k.fig, crowd: 'archers', state: standing(k.mark.x, k.mark.z, WEST, { draw: drawFor(i) }) }));
    GLOW_MEN.forEach((f, j) => out.push({ fig: f, crowd: 'qi', state: j === 3 && glowDown && b >= glowDown.at + .5 ? lying(f, glowRest, b, WEST) : standing(GT[j].x, GT[j].z, WEST, { guard: b > T_SEE ? 1 : 0 }) }));
    // (round 06: the attack act's twelve, where they stood and, from their blast on, where they lie)
    for (const m of ATK_MEN) out.push({ fig: m.fig, crowd: m.crowd, state: b >= m.t ? { x: m.rest.x, z: m.rest.z, yaw: m.rest.yaw, dead: 1, fallDir: 1, stride: 0 } : standing(m.mark.x, m.mark.z, m.mark.yaw, m.crowd === 'qi' ? { guard: 1 } : {}) });
    STRUCK.forEach(m => out.push({ fig: m.fig, crowd: 'chu', state: m.down && b >= m.down.at + .6 ? lying(m.fig, m.down, b, m.yaw) : standing(m.x, m.z, m.yaw, { guard: .6 }) }));
    // (round 05: from the blow on, so the body is there from the next shot's first frame: at +0.6 and +0.8 s it appeared in view, check-film-looks)
    for (const c of [CUT0, CUT1]) if (b >= c.down.at) out.push({ fig: c.victim, crowd: 'chu', state: lying(c.victim, c.down, b, EAST) });
    if (b >= BOWLED.at) out.push({ fig: BOWLED.fig, crowd: 'chu', state: lying(BOWLED.fig, BOWLED.fall, b, BOWLED.yaw) });
    for (const fn of [...MEET, DUEL, BOARD]) {
      if (fn.standIns) { if (b >= BT(ST.duel) - .6) out.push(...fn.standIns(b)); continue; }   // (round 11: the test's pairs stand in where they are, from the duel on)
      // (round 05: lying from the blow on, under his battle man's name: at down + 0.6 s the stand-in changed name and moved 0.9 m, in view)
      if (b >= fn.down.at) { const fgv = P.FIGHTS.find(f => Math.abs(f.blows.at(-1).t - fn.hit) < 1e-6); out.push({ fig: fn.victim, crowd: 'chu', state: { ...lying(fn.victim, fn.down, b, EAST), ...(fgv ? { id: fgv.b } : {}) } }); }
      // (round 05: a stand-in only while the battle hides the man it stands for: before, his own copy was drawn as well, two men in one place
      //  all film long, which the looks check found as a copy changing template every frame at fi1:4 and fi2:2)
      else { const fg = P.FIGHTS.find(f => Math.abs(f.blows.at(-1).t - fn.hit) < 1e-6); if (fg) { const s = battle.state(fg.b, b); if (s.hidden) out.push({ fig: fn.victim, crowd: 'chu', state: s }); } }
      const fg = P.FIGHTS.find(f => Math.abs(f.blows.at(-1).t - fn.hit) < 1e-6), sa = fg && b < fn.hit + 2 ? battle.state(fg.a, b) : null; if (sa?.hidden) { const bm = battle.byId(fg.a); out.push({ fig: fn.who, crowd: bm && bm.unit === 'fi2' && bm.row < 2 ? 'jin' : 'qi', state: sa }); }   // (round 05: drawn by his own battle man's army: the Jin army for an alliance man changed his outfit in view at 45.70)
    }
    return out;
  }

  // (round 05, critic 2's R1 a and R6: where each shot's subjects stand at battle time b, [x, z]: the film culls the crowd round the lines to them, once a shot)
  const markOf = o => [o.x, o.z], pairMarks = fn => [markOf(fn.st.target), markOf(fn.st.attacker)];
  const subjectsAt = (id, b) => { const riders = [...(HEROES[id] ?? []).map(i => { const q = PATHS[i].at(id === 'through' && i === 0 ? Math.min(b, THROUGH_STOP) : b); return [q.x, q.z]; }), ...troopOf(id, b).map(q => [q.st.x, q.st.z])], lineM = (LINES[id] ?? []).map(L => [L.x, L.z]);
    if (id === 'into') return [markOf(CUT0.mark), ...(BRACER ? [[BRACER.x, BRACER.z]] : []), ...lineM, ...riders];
    if (id === 'saddle') return [markOf(CUT1.mark), ...lineM, ...riders];
    if (id === 'bowled') return [[BOWLED.x, BOWLED.z], ...lineM, ...riders];
    if (CAV_SHOTS.has(id)) return riders;
    if (id === 'grass') return [...pairMarks(MEET[0]), ...pairMarks(MEET[1])];
    // (round 11: the pair the lens is on, and the pair behind it: nobody of the battle walks through either or across the line to them)
    const qM = Q => { const w = Q.where(b, filmAt(b)); return [[w.a.x, w.a.z], [w.b.x, w.b.z]]; };
    if (/^duel/.test(id)) return [...qM(PD), ...qM(PB)];
    if (/^board/.test(id)) return [...qM(PB), ...(PX ? qM(PX) : []), ...qM(PD)];
    // (round 06: every shot with a few in it says where they are: its lens is focused there, CAMERA_SHOTS.md 21)
    if (id === 'shamans') return SH.map(k => [k.mark.x, k.mark.z]);
    if (id === 'glowhit') return GT.map(m => [m.x, m.z]);
    if (id === 'behind') return [GT[2], GT[3], AK[2].mark, AK[3].mark, AK[7].mark].map(m => [m.x, m.z]);
    if (id === 'galen') return [[GAL.x, GAL.z]];
    if (id === 'loose') return [AK[3], AK[7], AK[2], AK[6]].map(k => [k.mark.x, k.mark.z]);
    if (id === 'draw') return [[SK.mark.x, SK.mark.z]];
    if (id === 'slow') return SLOW5.map(k => [k.mark.x, k.mark.z]);
    if (id === 'hit2') return [[S2.x, S2.z], ...COMRADES.map(c => [c.x, c.z])];
    if (id === 'land') return [[STRUCK[0].x, STRUCK[0].z], [STRUCK[2].x, STRUCK[2].z], ...COMRADES.map(c => [c.x, c.z])];
    if (id === 'volleys') return AK.map(k => [k.mark.x, k.mark.z]);
    if (id === 'runners') return [runnerA, runnerB, runnerC].map(r => { const w = r.at(b); return [w.x, w.z]; });
    if (id === 'runin') return RUNNERS5.map(q => { const w = q.run.at(b); return [w.x, w.z]; });
    if (id === 'last') return [markOf(LAST_A), markOf(LAST_V), [LAST7.to.x, LAST7.to.z]];
    if (id === 'march' || id === 'files') return (id === 'march' ? MARCH5 : FILES5).map(q => { const w = q.run.at(b); return [w.x, w.z]; });
    if (id === 'staff') return [[E_.witch.x, E_.witch.z]];
    if (id === 'strike') return ATK.archers.map(m => [m.mark.x, m.mark.z]);
    if (id === 'throw') return [[E_.thrower.x, E_.thrower.z]];
    if (['follow', 'face', 'landing'].includes(id)) return ATK.men.map(m => [m.mark.x, m.mark.z]);
    return []; };
  /** Round 06 (the Gemini critic's G1: the struck men's pain came 3-4 s before the blow, keyed on the battle's clock): every man struck down, his
   *  face's keys on FILM time (the director plays expressions on it): fierce, then pained from the frame he is struck (his fall starts a frame
   *  after it: two frames before his fall on the film). [name, keys, the blow in battle time]. */
  /** Each man struck down: his face's keys on FILM time ([name, keys, the film time he is struck]). Round 07 (Gemini M3): the archer's shot's man
   *  is struck at the film's arrival (TM2.hit); round 06 took his down time from the shot's own clock through filmAt, 2.33 s late. */
  const struckFaces = () => { const out = [], key = (fig, down, hit) => out.push([fig.name, [[0, 'fierce'], [filmAt(down) - 2 * F, 'pained']], filmAt(hit)]);
    for (const m of STRUCK) if (m === S2) out.push([m.fig.name, [[0, 'fierce'], [TM2.hit - F, 'pained']], TM2.hit]); else if (m.down) key(m.fig, m.down.at, m.down.at - F);
    for (const c of [CUT0, CUT1, ...MEET, DUEL, BOARD]) if (c.down) key(c.victim, c.down.at, c.hit ?? c.down.at - F);
    key(BOWLED.fig, BOWLED.at + F, BOWLED.at);   // (the annotated build: Ally 6, struck in 'behind', is in the faces' script)
    return out; };
  /** Round 07 (both critics: glowhit's faces calm): what each of the shield line feels, on film time: the glow seen on the deck, the arrow into his board. */
  // (the annotated build, shot 4: each waits for it in fury; sees it on his own frame of 'glowhit' (surprise, a worried frown, fear, alarm); the strain of a braced
  //  arm on the frame before his arrow; 14-18 frames after it fury, fear, resolve, fury. No two of the five change on one frame. Ally 5 and Ally 6 are in the
  //  faces' script, with these same moments (the film file reads them here: glowFaceFrames); Ally 3 and Ally 4 wear tracks)
  const glowFaceFrames = [[5, 16, 33], [8, 20, 39], [11, 26, 41], [14, 30, 43]];   // [he sees it, the frame before his arrow, after it] in frames of 'glowhit'
  const glowFaces = () => [0, 1].map(j => { const [see, brace, after] = glowFaceFrames[j], g = n => ST.glowhit + n * F;
    return [GLOW_MEN[j].name, [[0, 'fierce'], [g(see), ['surprised', 'worried'][j]], [g(brace), 'strain'], [g(after), ['fierce', 'dread'][j]]]]; });
  // (round 09, both critics: with the few sharp, the army 15-35 m behind them was read and hidden, the shots empty. A shot of a few that its
  //  look would call wide gets the look's medium far blur, 7 px from 3.2 times the focus: the army there is a soft band, drawn and not read.
  //  The look's own size for the shot, cineLook.apply's `size`; the count reads it the same way, lensFor)
  for (const sh of CUT) { const i = CUT.indexOf(sh), a = sh.at, e = CUT[i + 1]?.at ?? CUT.end; if (FOCUS[sh.id]?.ring === 0 || Object.values(ATTACK_IDS).includes(sh.id) || NOT_UP.has(sh.id)) continue; const c = cams[sh.id]((a + e) / 2, .5); if (shotSize(c.fov, c.pos.distanceTo(c.look)) !== 'close') SIZE_UP.add(sh.id); }
  return {
    planted: { at: [E_.staffPlanted.x, G0 + E_.staffPlanted.up, E_.staffPlanted.z], tip: E_.staffPlanted.tip, shots: ['throw'] }, last7: LAST7,
    fireShow: FIRE_SHOW, arrowAt: (a, b) => realArrowAt(a, b, { battle, ground: G0 }), struckFaces, glowFaces, fewHeads, fewAt, lookSize: id => (SIZE_UP.has(id) ? 'medium' : undefined), sharpPx: SHARP_PX, drawnBlur: (id, c, z) => blurOf(c, lensFor(id, c), z), crowdSmear: CROWD_SMEAR, subjectsAt, cullOf, standInCull, clearingOf, inFocus, focusSpec: FOCUS, direct: { strike, attack, archers, foot, wedge, breach }, standIns, onFilm, shots, cams, cuts: CUT.map(s => s.at), impacts, events, audit, glow, blows, hidden, SEQ2, attack: ATK, attackMen: ATK_MEN,
    // the riding audit's mounts (cineRide.auditRide, as horseRidingMoves.js lists its own): the three hero riders, reins in the left fist, while they are on
    rideAudit: { mounts: C.riders.map((r, i) => ({ name: `IV: ${r.name}`, horse: C.horses[i], rider: r, from: ST.horse, to: ST.pour - F, hands: 'left', shown: t => (HEROES[idAt(t)] ?? []).includes(i) || (TROOP[idAt(t)] ?? []).some(([j]) => j === i) })), troops: [], fallen: [] },
    paths: PATHS, hstart: HSTART, mounts: MOUNTS, riderIds: RIDER_IDS,
    seqs: { shamans: glowSeqs, fore: foreSeq, archers: archerSeqs }, kits: { shamans: SH, archers: AK }, struck: STRUCK, glowMen: GLOW_MEN, bowled: BOWLED,
    fights: { MEET, DUEL, BOARD, CUT0, CUT1 }, bracer: BRACER, mid: MID, lines: LINES, pairs: { PD, PB, PX }, drops: DROPS, boardFaces: BOARD_FACES,
    // every attack the men beside it answer (round 05, the user's note at 0:11; cineArmyBattle startle): the glowing arrows on the shield line, the
    // archers' and the riders' blows on Chu (3.5 m round each; 7 m round a glowing arrow, whose sparks hang), the bolt and the two fires (4 m and 4 m a unit of size round them); the side is the
    // side attacked. (The fights' own blows are left out: a man in a fight is busy; the breach's men going down are the battle's own downs.)
    startleEvents: [...impacts.filter(q => /^(shaman|archer|rider|horse)/.test(q.by ?? '')).map(q => ({ t: q.t, at: [q.at[0], q.at[2]], r: /^shaman/.test(q.by) ? 7 : 3.5, kind: 'arrow', by: q.by, to: q.to, res: q.res, side: /^shaman/.test(q.by) ? 'ally' : 'chu' })),
      ...P.BLASTS.map(q => ({ t: q.t, at: [q.at[0], q.at[2]], r: 4 + 4 * q.size, kind: q.kind, by: q.kind === 'bolt' ? 'the bolt' : 'fire', to: null, side: 'ally' })),
      // (round 05, the user at 0:42: the defenders react too: the foot's run reaching Chu's remnant, 9 m round each front, every 0.8 s of it)
      ...['fi1', 'fi2'].flatMap(u_ => [1.6, 2.4, 3.2].map(dt => { const tt = P.TIMES.footRun + dt, f = footFront(u_, tt); return { t: tt, at: [f.x, f.z], r: 9, kind: 'charge', by: u_, to: null, side: 'chu' }; }))].sort((a, b) => a.t - b.t),
    times: { ...TM, tShock: CUT0.hit, tSaddle, tBowl, order: ORDER, wipe: T_WIPE, peek: boardHitAt(0) + .3 }, heroes: HEROES, spots: SPOT,
    // (round 12, Opus B1, Gemini B1: the men who answer with their own acts (the lines of boards, the man who braces, the struck man's two neighbours): no startle laid over
    //  them as well; in 'bowled' the two stacked made a man of the line dive flat and spring up again in a frame)
    ownActs: [...Object.values(LINES).flat().map(L => L.fig.name), BRACER?.fig.name, ...COMRADES.map(c => c.fig.name), ...GLOW_MEN.map(f => f.name), AK[2].fig.name, AK[3].fig.name, AK[7].fig.name].filter(Boolean),
    glowFaceFrames,
    hideArrows: () => { for (const q of [...glowSeqs, foreSeq, ...archerSeqs]) q.hideArrows(); SEQ2.arrow.visible = false; if (SEQ2.streak) SEQ2.streak.visible = false; },
  };
}
