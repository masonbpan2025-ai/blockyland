// The fight act of the camera-shots skill test (film/guides/CAMERA_SHOTS.md, "Where the lens stands in a fight", sections
// 17-19): what the sword-fight rework of 2026-11-27 put into src/cinema/cineShots.js and cineCamera.js, each on its own.
// One short exchange between two fighters, written with the sword kit (src/cinema/cineSwordFight.js: kit.cut, standCut,
// PARRIES) on cineActing.swing(), and filmed several ways for comparison:
//   W  a two-shot seen three-quarter: with the look's own lens (BEFORE: one face sharp, one soft), then under twoSharp
//   X  the exchange at the battle pace with a 2-frame hit-stop on every contact (BEFORE: the guide's older battle rules),
//      then the same exchange at FIGHT_PACE: no stop on steel (fightTier), slow motion on the blow that decides
//      (finisherSlowMo: 15 frames at a fifth)
//   Y  a blade laid across a board, three ways: from the side and over the sword shoulder (BEFORE: both hide it), and
//      from the side the blade points to
//   Z  a whip between two set-ups (fightWhip), smeared on the whip's own frames only (whipSmear); the blow that lands
//      in the same shot is drawn sharp
// The exchange (30 frames a second, f from its start; the fight line is +x, the lens mostly on the +z side):
//   14  her diagonal cut, met on his blade held upright          30  his level cut, met on her blade held low
//   46  her diagonal laid across his board                       64  her overhead cut reaches him: he goes down where he
//                                                                    stands (cineActing.collapse), his sword out of his hand
// This module knows nothing of how a figure is dressed or drawn: the film (cameraShotsFilm.js) and a browser-free study
// (outputs/skill-tests/camera-shots/round-03/tools/fight-study.mjs) both play it.
//
//   createFight({ a, b }, { GY, pose, at, centre: [x, z] }) -> { direct(t), away(), shots, cams, plan, labels, impacts, blows,
//     combat, times, set, cast, sceneAt(t), report(render) }
//   a: right-handed, fig.props.weapon / tip in handR; b: the same, with fig.props.shield on handL
import * as T from 'three';
import * as A from '../cineActing.js';
import * as S from '../cineSwordFight.js';
import { hitStop, impactCam, impactTier, fightTier, finisherSlowMo, frameFor, pushIn, fightWhip, whipSmear, twoSharp, FIGHT_PACE } from '../cineCamera.js';
import { FIGHT_FRAMES } from './cameraShotsStory.js';

const PI = Math.PI, F = 1 / 30;
const v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, smooth = (a, b, x) => ease((x - a) / (b - a));

export function createFight({ a: FA, b: FB }, { GY = 3, pose, at: T0, centre = [26, -8], frames: LEN = FIGHT_FRAMES }) {
  const KA = S.swordKit(FA, { hand: 'R' }), KB = S.swordKit(FB, { hand: 'R', shield: true });
  const HA = FA.height * (FA.baseScale ?? 1), HB = FB.height * (FB.baseScale ?? 1);
  const play = (fig, p, t, extra) => { const r = A.resolve(fig, { y: GY }, p); pose(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
  /** ... and lifted by whatever of it is under the ground on this frame (cineActing.collapse on a man struck in a wide stance: BODY_ACTING.md, Known limits round 08). */
  const grounded = (fig, p, t, extra) => { const r = play(fig, p, t, extra); fig.updateMatrixWorld(true); const under = GY - A.lowestOf(fig); if (under > .012) play(fig, p, t, { ...extra, crouch: (r.q.crouch ?? 0) - (under - .008) }); return r; };
  const place = (fig, p, mark, t = 0) => play(fig, { ...p, x: mark.x, z: mark.z, yaw: mark.yaw }, t); // (how a stand poses a figure: as the film does)
  const live = (kit, seed, base = kit.guard) => A.idle(seed, { base, kinds: ['shiftFoot', 'adjust'], energy: .6, alive: 1.5, rate: .55, period: 1.1, arms: .3, carry: kit.hand });
  const liveA = live(KA, 5), liveB = live(KB, 9), lowA = live(KA, 7, KA.low); // (until the exchange she stands on a low guard: in the guard itself her blade is across her own face from the two-shot's lens)

  // ---------------------------------------------------------------- the exchange, in its own time (s: seconds from its start; it is played before 0 too: the two on guard)
  const F1 = 14, F2 = 30, F3 = 46, F4 = 64, fs = n => n * F, START = -60, END = 100, add = A.addPose;
  const cuts = { diagonal: KA.cuts.diagonal, level: null, across: KA.cut('diagonal', { close: true, tall: .64, across: 3 }), overhead: KA.cut('overhead', { tall: .9 }) };
  const B0 = { x: centre[0] + 1.05, z: centre[1] }, L = { ground: GY, show: place };
  /** One fighter's keys: a phrase of key poses (the kit's way to play a cut: a close cut driven in by act() arrives 41 degrees off its own
   *  length), the blade kept to the short way between any two keys, on feet that step (cineSwordFight.phrase, keepBlade, footwork). After
   *  swordFightMoves.js `script`. */
  function script(fig, seed) {
    const keys = []; let played = null;
    const body = () => { if (played) return played; const ph = S.phrase(fig, keys, { t0: 0, life: S.breath(seed, .6), leads: A.SWING_LEAD });
      const K = [...keys].sort((a, b) => a.f - b.f), all = []; for (let i = 1; i < K.length; i++) if (K[i].f > K[i - 1].f && K[i].pose !== K[i - 1].pose) all.push({ from: K[i - 1].f * F, to: K[i].f * F, ease: K[i].ease ?? 'smooth' });
      return (played = S.keepBlade(fig, ph, all)); };
    const api = {
      key(f, p, e, name) { keys.push({ f, pose: p, ease: e, name }); return api; },
      cut(c, f, { from, then = from, stopped = false, hold = 2, settle = 4, wind, top } = {}) { keys.push(...S.blowKeys(c, f, { from, then, stopped, hold, press: stopped ? 0 : .03, frames: { settle, ...(wind !== undefined ? { wind } : {}), ...(top !== undefined ? { top } : {}) } })); return api; },
      pose: t => body()(t),
      perf(mark) { const fw = S.footwork(fig, body(), mark, { from: fs(START), to: fs(END) }); return t => { const p = fw(t); if (p.x !== undefined) return p; const m = mark(t); return { ...p, x: m.x, z: m.z, yaw: m.yaw }; }; },
    };
    return api;
  }
  const mk = (f, m, o = {}) => ({ f, x: m.x, z: m.z, ...(m.turn !== undefined ? { yaw: m.turn } : {}), ...o }), inAt = (f, m) => [mk(f - 5, m, { ease: 'smooth' }), mk(f, m)];
  // under a blow on his guard the knees give and the trunk goes back, on the frames after the contact (the struck man waits for the blow)
  const given = (p, k = .06) => add(p, { hips: [0, -.04, k], lean: -.13, spine: -.07, headPitch: .1 });
  const RAISED = add(KB.guard, { lean: -.06, hips: [0, -.02, .03], headPitch: .2 });            // he has come up from behind his board to strike, and she is first
  /** The stands and the two performances. Found three times: by the kit's own poses, then twice by the bodies as they are played on their feet. */
  const build = prev => {
    const pA = (f, p) => (prev ? prev.A(fs(f)) : p), pB = (f, p) => (prev ? prev.B(fs(f)) : p);
    // every pair is stood by the kit (nobody types a mark): he stays where he is through all four, she comes to each
    const st1 = S.standCut(FA, cuts.diagonal, FB, { on: 'blade', parry: 'upright', body: KB.guard, pose: pA(F1, cuts.diagonal.hit), mark: B0, line: [1, 0], at: fs(F1), ...L });
    const st2 = S.standCut(FB, cuts.level, FA, { on: 'blade', parry: PARRY2, body: KA.guard, pose: pB(F2, cuts.level.hit), stay: 'attacker', mark: B0, line: [-1, 0], at: fs(F2), ...L });
    const st3 = S.standCut(FA, cuts.across, FB, { on: 'board', pose: pA(F3, cuts.across.hit), taking: pB(F3, KB.takes.braced), mark: B0, line: [1, 0], at: fs(F3), ...L });
    const st4 = S.standCut(FA, cuts.overhead, FB, { on: 'body', parts: ['head', 'chest'], pose: pA(F4, cuts.overhead.hit), taking: pB(F4, RAISED), mark: B0, line: [1, 0], at: fs(F4), ...L });
    const up1 = st1.taking, low2 = st2.taking, A1 = st1.attacker, A2 = st2.target, A3 = st3.attacker, A4 = st4.attacker;
    const OFF = add(cuts.across.hit, { hips: [0, -.06, -.04], lean: -.1, spine: -.04 });
    const sA = script(FA, 3).key(START, lowA).key(-14, lowA).key(-5, liveA, 'smooth', 'her guard comes up').key(F1 - 9, liveA)
      .cut(cuts.diagonal, F1, { from: liveA, then: cuts.diagonal.hit, stopped: true, hold: 1, settle: 0, wind: 4 })
      .key(F2 - 6, KA.guard, 'smooth', 'back to her guard').key(F2 - 1, low2, 'out', 'her parry').key(F2, low2).key(F2 + 2, given(low2, .05), 'out', 'her knees give')
      .key(F3 - 10, liveA, 'smooth', 'her guard again')
      .cut(cuts.across, F3, { from: liveA, then: cuts.across.hit, stopped: true, hold: 4, settle: 0, wind: 4, top: 2 })
      .key(F3 + 9, OFF, 'out', 'off the board')
      .cut(cuts.overhead, F4, { from: OFF, then: cuts.overhead.through, hold: 5, settle: 0, wind: 5 })
      .key(F4 + 18, KA.guard, 'smooth').key(F4 + 26, liveA, 'smooth').key(END, liveA);
    const sB = script(FB, 4).key(START, liveB).key(F1 - 6, liveB)
      .key(F1 - 1, up1, 'out', 'his upright parry').key(F1, up1).key(F1 + 2, given(up1, .04), 'out', 'his knees give')
      .cut(cuts.level, F2, { from: given(up1, .04), then: cuts.level.hit, stopped: true, hold: 1, settle: 0, wind: 4 })
      .key(F3 - 7, KB.guard, 'smooth').key(F3 - 1, KB.takes.braced, 'out', 'his board braced').key(F3, KB.takes.braced).key(F3 + 2, given(KB.takes.braced, .07), 'out', 'driven on to his heels')
      .key(F4 - 7, given(KB.takes.braced, .04), 'smooth').key(F4 - 2, RAISED, 'smooth', 'he comes up to strike').key(F4, RAISED).key(END, RAISED);
    const A_START = { x: A1.x - .55, z: A1.z + .1 };
    const keysA = [mk(START, A_START), mk(0, A_START), ...inAt(F1, A1), ...inAt(F2 - 1, A2), ...inAt(F3, A3), ...inAt(F4, A4), mk(END, A4)];
    const TT = st => ({ ...B0, turn: st.turn });
    const keysB = [mk(START, { ...B0, turn: 0 }), mk(0, { ...B0, turn: 0 }), mk(F1, TT(st1.target)), mk(F2, TT(st2.attacker)), mk(F3, TT(st3.target)), mk(F4, TT(st4.target)), mk(END, TT(st4.target))];
    const pathA0 = S.markPath(keysA), pathB0 = S.markPath(keysB);
    const markA = S.markPath(keysA, { face: t => { const p = pathB0(t); return [p.x, p.z]; } }), markB = S.markPath(keysB, { face: t => { const p = pathA0(t); return [p.x, p.z]; } });
    return { st1, st2, st3, st4, markA, markB, A: sA.perf(markA), B: sB.perf(markB) };
  };
  // his cut and her parry: the first pair of these that the kit can stand with her blade ON his (a board on his arm and her longer sword rule some out;
  // the result's lands says which). cuts.level keeps its name whichever it is: HIS_CUT says what it is.
  const HIS = [['level', { tall: .5 }, 'low'], ['backhand', { tall: .6 }, 'hanging'], ['overhead', { tall: .9, step: .3 }, 'high'], ['diagonal', {}, 'upright'], ['level', { tall: .68 }, 'upright'], ['diagonal', {}, 'hanging']];
  let PARRY2 = 'low', HIS_CUT = 'level', tried = [];
  for (const [plane, o, kind] of HIS) { const c = KB.cut(plane, o), st = S.standCut(FB, c, FA, { on: 'blade', parry: kind, body: KA.guard, stay: 'attacker', mark: B0, line: [-1, 0], at: fs(F2), ...L }); tried.push(`${plane}/${kind}: ${st.lands ? 'lands' : 'no'} (${((st.taking?.miss ?? 9) * 100).toFixed(0)} cm)`); if (st.lands) { cuts.level = c; PARRY2 = kind; HIS_CUT = plane; break; } }
  if (!cuts.level) { cuts.level = KB.cut('level', { tall: .5 }); }
  let built = build(null); for (let i = 0; i < 2; i++) built = build(built);
  const { st1, st2, st3, st4, markA, markB } = built, perfA = built.A, perfB = built.B;
  const stands = { 'her diagonal on his upright blade': st1, [`his ${HIS_CUT} cut on her blade (${PARRY2}; tried: ${tried.join(', ')})`]: st2, 'her diagonal across his board': st3, 'her overhead on him': st4 };
  // the blade that reaches him puts him down where he stands; what he held leaves his hand two frames after (the board is strapped to his arm)
  const S_DOWN = fs(F4), mB4 = markB(S_DOWN), away = [Math.cos(0), 0]; // the blow drives him back along the line (+x)
  const fall = A.collapse(FB, { at: S_DOWN, kind: 'back', from: t => perfB(t), mark: mB4, dir: [1, .12], ground: GY, drop: true });
  // (the first build's frames: kept on his braced arm, his board stood 82 cm up over him on an upper arm pointing at the sky, a lid on a post;
  //  on the library's arm, thrown out, it stood on its edge in the ground. He lets go of it as of his sword: it falls beside him, face down. His legs straight: with the library's bent knee his heel is 12 cm in the ground)
  const lain = p => (p.lie === 'back' || p.down ? { ...p, kneeL: 0, kneeR: 0 } : p);
  const set = new T.Group(), S_LET = S_DOWN + 2 * F;
  const dropSword = (() => { // what he held, from the frame it leaves his hand: down cineActing.dropPath, turned onto its flat, lying in `set`
    const W = FB.props.weapon, hand = W.parent, home = { p: W.position.clone(), q: W.quaternion.clone(), s: W.scale.clone() };
    const r = A.resolve(FB, { y: GY }, fall(S_LET)); FB.poseFn(FB, { ...r, ...r.q }); FB.updateMatrixWorld(true);
    const pos = W.getWorldPosition(v(0, 0, 0)), quat = W.getWorldQuaternion(new T.Quaternion()), scale = W.getWorldScale(v(1, 1, 1));
    const path = A.dropPath({ from: { pos, quat }, at: S_LET, ground: GY, dir: [.3, -1], frames: 9, far: .55 }), end = path(S_LET + 9).quat;
    const len = v(0, 1, 0).applyQuaternion(end), flat = v(0, 0, 1).applyQuaternion(end), up = v(0, 1, 0), want = up.clone().addScaledVector(len, -up.dot(len)).normalize();
    const laid = new T.Quaternion().setFromAxisAngle(len, Math.atan2(v(0, 0, 0).crossVectors(flat, want).dot(len), flat.dot(want))).multiply(end);
    return s => { const d = path(s);
      if (!d) { if (W.parent !== hand) { hand.add(W); W.position.copy(home.p); W.quaternion.copy(home.q); W.scale.copy(home.s); } return; }
      if (W.parent !== set) set.add(W);
      W.position.copy(d.pos); W.position.y = Math.max(d.pos.y, GY + .04); W.quaternion.copy(quat).slerp(laid, ease((s - S_LET) / (9 * F))); W.scale.copy(scale); };
  })();
  /** His board, from the frame it leaves his hand (3 frames after the blow): it falls 9 frames to his left, turned over onto its face, and lies there in `set`. */
  const dropBoard = (() => {
    const W = FB.props.shield, hand = W.parent, home = { p: W.position.clone(), q: W.quaternion.clone(), s: W.scale.clone() }, S_GO = S_DOWN + 3 * F, N = 9;
    const r = A.resolve(FB, { y: GY }, fall(S_GO)); FB.poseFn(FB, { ...r, ...r.q }); FB.updateMatrixWorld(true);
    const pos = W.getWorldPosition(v(0, 0, 0)), quat = W.getWorldQuaternion(new T.Quaternion()), scale = W.getWorldScale(v(1, 1, 1));
    // at rest: its handle side up (the board's face on the ground), turned as it was about the upright; its grip 0.125 + 0.06 m above the ground
    const up = v(0, 1, 0).applyQuaternion(quat), flip = new T.Quaternion().setFromUnitVectors(up, v(0, 1, 0)), laid = flip.multiply(quat.clone());
    const d = [.15, 1], dn = Math.hypot(...d), to = v(pos.x + d[0] / dn * .45, GY + (.125 + .06) * scale.y + .015, pos.z + d[1] / dn * .45);
    return s => { const k = (s - S_GO) / (N * F);
      if (!(k >= 0)) { if (W.parent !== hand) { hand.add(W); W.position.copy(home.p); W.quaternion.copy(home.q); W.scale.copy(home.s); } return; }
      if (W.parent !== set) set.add(W);
      const e = clamp(k); W.position.set(lerp(pos.x, to.x, e), lerp(pos.y, to.y, e * e), lerp(pos.z, to.z, e)); W.quaternion.copy(quat).slerp(laid, ease(e)); W.scale.copy(scale); };
  })();
  /** Both fighters at the exchange's time s. */
  function exchange(s, t) {
    play(FA, perfA(s), t);
    if (s <= S_DOWN) play(FB, perfB(s), t); else { const p = fall(s); grounded(FB, lain(!p.lie && Math.abs(p.fly ?? 0) > 1.1 ? fall(Math.max(s + F, fall.flat + 1e-4)) : p), t); }
    dropSword(s); dropBoard(s);
  }
  // the blows, for the checks, the lens and the sound (the exchange's own times; each stretch maps them into the film)
  const BLOWS = [
    { f: F1, by: FA, to: FB, kind: 'cut', plane: 'diagonal', on: 'blade', name: 'her diagonal on his upright blade', stopped: true, weight: 2, dir: [1, -.4, 0], st: st1 },
    { f: F2, by: FB, to: FA, kind: 'cut', plane: HIS_CUT, on: 'blade', name: `his ${HIS_CUT} cut on her blade`, stopped: true, weight: 2, dir: [-1, 0, .3], st: st2 },
    { f: F3, by: FA, to: FB, kind: 'cut', plane: 'diagonal', close: true, on: 'board', name: 'her diagonal across his board', stopped: true, weight: 2, hold: 4, dir: [1, -.3, 0], st: st3 },
    { f: F4, by: FA, to: FB, kind: 'cut', plane: 'overhead', on: 'body', name: 'her overhead on him', weight: 3, finisher: true, dir: [.4, -1, 0], st: st4 },
  ];
  const pointOf = b => { exchange(fs(b.f), 0); b.by.updateMatrixWorld(true); const w = b.by.props.weapon; return w.localToWorld(v(0, b.by.props.tip.position.y * .5, 0)).toArray(); };
  for (const b of BLOWS) b.point = pointOf(b);

  // ---------------------------------------------------------------- the stretches of the act: each maps film time to the exchange's
  const names = Object.keys(LEN), AT = {}; { let n = 0; for (const k of names) { AT[k] = T0 + n * F; n += LEN[k]; } AT.end = T0 + n * F; }
  const endOf = k => AT[names[names.indexOf(k) + 1]] ?? AT.end;
  const impactsAt = (t0, s0, o = {}) => BLOWS.map(b => ({ t: t0 + fs(b.f) - s0, weight: b.weight, by: b.by.name, to: b.to.name, at: b.point, dir: b.dir, on: b.on, res: b.on === 'blade' ? 'parry' : b.on === 'board' ? 'block' : undefined, finisher: b.finisher, felt: true, ...o }));
  // X before: the battle rules of the guide's older table: every contact freezes 2 frames and the bodies catch up
  const XB = AT.battle1, impB = impactsAt(XB, 0, { stop: 2 * F, finisher: false, weight: 2 }), stopB = hitStop(impB); // (every one a medium blow with a 2-frame stop: the battle table)
  // X after: the fight's rules: no stop on steel (fightTier), and the scene's clock at a fifth for 15 frames on the blow that decides (finisherSlowMo)
  const XF = AT.fight1, impF = impactsAt(XF, 0), stopF = hitStop(impF, { tier: fightTier }), slowF = finisherSlowMo(impF);
  const lostF = slowF.lost(AT.end + 9);                                    // film seconds the slow motion adds (0.4)
  // Y: the blow on the board, three times; Z: the first blow, the lens whipped onto it
  const S_Y = fs(F3 - 13), S_Z = fs(F1 - 26), S_W = fs(-40);
  const STRETCH = {
    two1: t => S_W + (t - AT.two1), two2: t => S_W + (t - AT.two2),
    battle1: t => stopB(t) - XB, battle2: t => stopB(t) - XB,
    fight1: t => slowF(stopF(t)) - XF, fight2: t => slowF(stopF(t)) - XF, fight3: t => slowF(stopF(t)) - XF, fight4: t => slowF(stopF(t)) - XF, fight5: t => slowF(stopF(t)) - XF,
    board1: t => S_Y + (t - AT.board1), board2: t => S_Y + (t - AT.board2), board3: t => S_Y + (t - AT.board3),
    whip1: t => S_Z + (t - AT.whip1), whip2: t => S_Z + (t - AT.whip1),
  };
  const stretchAt = t => names.findLast(k => t >= AT[k] - 1e-9) ?? names[0];
  /** The exchange's time at film time t. */
  const sceneAt = t => STRETCH[stretchAt(t)](t);
  function direct(t) { exchange(sceneAt(t), t); }
  /** Outside the act: his sword is put back in his hand. */
  function awayFn() { dropSword(-1e9); dropBoard(-1e9); }
  // where a blow of the exchange is in the film, in each stretch that shows it
  const filmOf = { battle: f => XB + fs(f) /* (each stop is caught up 0.12 s after it, long before the next contact: the contacts are on time) */, fight: f => slowF.film(XF + fs(f)), board: (f, n) => AT['board' + n] + fs(f) - S_Y, whip: f => AT.whip1 + fs(f) - S_Z };

  // ---------------------------------------------------------------- the lenses (every one a call of the shot grammar; found for the pose its shot is about)
  const at = (s, fn) => { exchange(s, 0); FA.updateMatrixWorld(true); FB.updateMatrixWorld(true); return fn(); };
  const cx = (st1.attacker.x + B0.x) / 2, cz = centre[1], SOUTH = { facing: PI, side: 'front' };       // (facing: PI: "front" is the +z side, where her sword hand is)
  const pair = [FA, FB];
  // W: three-quarter and close, from his side of the line: her face (the look's subject) the further, his head a metre nearer the lens
  const C_TWO = at(S_W + fs(16), () => frameFor(pair, { ...SOUTH, side: -24, size: 1.2, height: 'chest', fov: 40, margin: .03 }));
  // X before: two shots at the battle pace, side-on and three-quarter
  const C_B1 = at(fs(F1), () => frameFor(pair, { ...SOUTH, size: .56, height: .9, fov: 38, weapon: 1, margin: .05 }));
  const C_B2 = at(fs(F3), () => frameFor(pair, { ...SOUTH, side: -28, size: .5, height: .7, fov: 38, weapon: 1, margin: .05, also: [[B0.x + 3.5, GY + .1, cz], [B0.x + 3.5, GY + .6, cz]] })); // (where he will lie is inside the picture)
  // X after: five shots at the fight's pace: her face as she winds up; the clash from her side; his cut from behind her; the board from the side
  // (the blow that decides is seen from the side the board shot is on, a little high: from the other side (the first build) his board, still on his arm for the
  //  15 film frames of the slow motion, stood between the lens and her blade, and nothing of the blow was seen but its flash)
  // her blade points to; the blow that decides, side-on, where he will fall
  const C_F1 = at(fs(F1 - 5), () => frameFor(FA, { ...SOUTH, side: -128, size: 1.25, height: 'chest', fov: 36, x: .15, tilt: 6 })); // (in front of her on her free side, across the line of the fight: from her sword side her blade is across the lens, and from beside her the real figure's hair hides her face)
  const C_F2 = at(fs(F1), () => frameFor(pair, { ...SOUTH, side: 20, size: .78, height: .8, fov: 38, weapon: 1, margin: .04, tilt: -5 }));
  const C_F3 = at(fs(F2), () => frameFor(pair, { ...SOUTH, side: 14, size: .72, height: 'over', fov: 38, weapon: 1, margin: .04, tilt: 5 })); // (from over their heads: from any lower on this side his own board is in front of his cut)
  const BOARD = () => { const sh = FB.props.shield; return sh.getWorldPosition(v(0, 0, 0)); };
  const shown = (s, az, d, h, fov = 38, up = 0) => at(s, () => { const b = BOARD(), look = b.clone().add(v(-.25, up, 0)); return { pos: v(look.x + Math.cos(az) * d, GY + h, look.z + Math.sin(az) * d), look, fov }; }); // az: the lens's bearing from the board (0: +x, PI/2: +z)
  const C_F4 = shown(fs(F3), PI + .72, 3.6, 1.75, 38), C_F5 = at(fs(F4), () => frameFor(pair, { ...SOUTH, side: 168, size: .52, height: 1.6, fov: 38, weapon: 1, margin: .05, also: [[B0.x + 3.5, GY + .1, cz], [B0.x + 3.5, GY + .5, cz]] }));
  // Y: the blade on the board from the side (end-on), over her sword shoulder (her back and arm in front of it), and from the side it points to
  const C_Y1 = shown(fs(F3), PI / 2, 4.2, 1.3, 34), C_Y2 = shown(fs(F3), PI - .5, 3.3, 1.95, 36), C_Y3 = shown(fs(F3), PI + .72, 3.0, 1.7, 34);
  // Z: her face; then the lens whipped onto him as her cut arrives on his blade
  const C_Z1 = at(fs(F1 - 8), () => frameFor(FA, { ...SOUTH, side: -128, size: 1.2, height: 'chest', fov: 36, x: .1 }));
  const C_Z2 = at(fs(F1), () => frameFor(FB, { ...SOUTH, side: -30, size: .95, height: 'eye', fov: 36, x: .15, weapon: 1 })); // (from his side of the line: from hers the two blades cross in front of his face)
  const hold = (c, from, rate = .05, arc = 0) => pushIn(() => c, { from, rate, arc });
  const impW = impactsAt(AT.whip1, S_Z).slice(0, 1);
  const cams = {
    two1: hold(C_TWO, AT.two1, .06, 2), two2: twoSharp(hold(C_TWO, AT.two2, .06, 2), FA, FB),
    battle1: impactCam(hold(C_B1, AT.battle1, .04, 1.5), impB), battle2: impactCam(hold(C_B2, AT.battle2, .05, -3), impB),
    fight1: hold(C_F1, AT.fight1, .12, -6), fight2: impactCam(hold(C_F2, AT.fight2, .08, 4), impF, { tier: fightTier }), fight3: impactCam(hold(C_F3, AT.fight3, .08, -5), impF, { tier: fightTier }),
    fight4: impactCam(hold(C_F4, AT.fight4, .08, 5), impF, { tier: fightTier }), fight5: twoSharp(impactCam(hold(C_F5, AT.fight5, .04, -2), impF, { tier: fightTier }), FA, FB),
    board1: hold(C_Y1, AT.board1, .06, 2), board2: hold(C_Y2, AT.board2, .06, -2), board3: hold(C_Y3, AT.board3, .06, 3),
    whip1: hold(C_Z1, AT.whip1, .1, -4),
    whip2: impactCam(fightWhip(hold(C_Z2, AT.whip2, .06, 2), { at: AT.whip2, pan: 55, up: 4 }), impW, { tier: fightTier }),
  };
  const WHAT = {
    two1: ['Before: a two-shot three-quarter, the look’s own lens', 'natural', pair], two2: ['F: the same two-shot under twoSharp', 'natural', pair],
    battle1: ['Before: the exchange at the battle pace, a stop on every contact', 'natural', pair], battle2: ['Before: the battle pace, the second shot', 'natural', pair],
    fight1: ['F: the fight’s pace: her wind-up', 'natural', FA], fight2: ['F: the clash', 'natural', pair], fight3: ['F: his cut, from behind her', 'natural', pair], fight4: ['F: the board, from the side her blade points to', 'natural', pair], fight5: ['F: the blow that decides, in slow motion', 'natural', pair],
    board1: ['Before: a blade across a board, from the side', 'natural', pair], board2: ['Before: a blade across a board, over the sword shoulder', 'natural', pair], board3: ['F: a blade across a board, from the side it points to', 'natural', pair],
    whip1: ['F: before the whip: her face', 'natural', FA], whip2: ['F: a whip onto him, smeared on its own frames only', 'natural', FB],
  };
  const shots = names.map(k => ({ at: AT[k], id: k, scene: 'fight', name: WHAT[k][0], cam: cams[k], look: WHAT[k][1], subject: WHAT[k][2], ...(k === 'whip2' ? { smear: whipSmear(cams.whip2) } : {}) }));
  // what the camera check holds each shot to (auditCamera's plan): each states its own size and lens
  const free = (subject, o = {}) => ({ kind: 'free', subject, size: [.3, 2.2], lens: [0, 1.2], ...o });
  const plan = Object.fromEntries(shots.map(s => [s.name, free(s.id === 'whip2' ? FB : FA, { ...(s.id === 'whip2' ? { whip: true } : {}) })]));
  const times = { AT, F1, F2, F3, F4, S_DOWN, S_LET, FLAT: fall.flat, lostF, XB, XF,
    battle: BLOWS.map(b => filmOf.battle(b.f)), fight: BLOWS.map(b => filmOf.fight(b.f)), slow: slowF.keys?.map(k => k.t) ?? [], board: [1, 2, 3].map(n => filmOf.board(F3, n)), whip: { from: cams.whip2.whip?.from, to: cams.whip2.whip?.to, blow: filmOf.whip(F1) }, end: AT.end };
  // for check-film-camera: the blows as the film plays them (the "before" stretch's stops are on purpose), and the stretches that are combat
  const impacts = [...impB.map(i => ({ ...i, before: true })), ...impF, ...impW];
  const combat = [{ name: 'the exchange, the battle pace (before)', from: AT.battle1, to: AT.fight1, holds: [] }, { name: 'the exchange, the fight pace', from: AT.fight1, to: AT.board1, holds: [WHAT.fight5[0]], pace: FIGHT_PACE }];

  /** What a viewer could measure, as it is played (the study prints it; the delivery quotes it). `render(s)` poses the exchange at its own time s. */
  function report() {
    const out = [], say = x => out.push(x), render = s => exchange(s, 0);
    for (const [name, st] of Object.entries(stands)) say(`stand: ${name}: lands ${st.lands}, ${st.apart.toFixed(2)} m apart${st.along !== undefined && st.along !== null ? `, on the blade at ${(+st.along).toFixed(2)}` : ''}${st.depth !== undefined && st.depth !== null ? `, ${(st.depth * 100).toFixed(1)} cm in` : ''}${st.taking?.miss !== undefined ? `, his blade passes ${(st.taking.miss * 100).toFixed(1)} cm from the point` : ''}`);
    for (const b of BLOWS) { const m = S.measureCut({ render, at: fs(b.f), by: b.by, to: b.to, on: b.on }); say(`cut: ${b.name}: meets at ${m.along === null || m.along === undefined ? '?' : (+m.along).toFixed(2)} of the blade (span ${JSON.stringify(m.span)}), depth ${m.depth === null || m.depth === undefined ? '-' : (m.depth * 100).toFixed(1) + ' cm'}${m.part ? ' (' + m.part + ')' : ''}, edge ${Math.round(m.edge)} deg, sweep ${Math.round(m.sweep)} deg, through ${Math.round(m.through)} deg`); }
    const blows = BLOWS.map(b => ({ ...b, at: fs(b.f) })), fighters = [FA, FB];
    const a1 = S.auditBlows({ render, blows, fighters, swords: true }), a2 = S.auditSwords({ render, blows });
    for (const o of [...a1, ...a2]) say(`${o.report ? 'report' : 'FINDING'}: ${o.kind} ${o.who ?? ''} ${o.name ?? ''}: ${o.why ?? ''}`);
    say(`auditBlows({ swords: true }): ${a1.filter(o => !o.report).length} finding(s); auditSwords: ${a2.filter(o => !o.report).length} finding(s), ${a2.filter(o => o.report).length} report(s)`);
    awayFn(); return out;
  }
  return { direct, away: awayFn, shots, cams, plan, impacts, blows: BLOWS, combat, times, set, cast: [FA, FB], sceneAt, exchange, report, stands, marks: { B0, cx, cz } };
}
