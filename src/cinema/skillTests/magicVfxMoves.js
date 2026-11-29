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
import { clearSpot, atTheLens } from '../cineArmyBattle.js';
import { route } from '../cineGait.js';
import { impactCam, fightTier } from '../cineCamera.js';
import { twoSharp, travelCam as travelCamS } from '../cineShots.js';
import { archerShot } from '../cineArcherShot.js';
import { twirlTurn, blastThrow } from '../cineMagicFx.js';
import { CUT, T as ST, B as SB, TM2, battle as BT, filmAt, SHOT2 } from './magicVfxStory.js';
import * as P from './magicVfxPlan.js';

const PI = Math.PI, F = 1 / 30, v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, smooth = (a, b, x) => ease((x - a) / (b - a));
const hash = P.hash, G = P.groundAt, G0 = P.G0, TM = P.TIMES, EAST = P.EAST, WEST = P.WEST;
const yawTo = (fx, fz, tx, tz) => Math.atan2(-(tx - fx), -(tz - fz));
const sideOn = (hand, from, to) => (hand === 'L' ? Math.atan2(to[1] - from.z, -(to[0] - from.x)) : Math.atan2(-(to[1] - from.z), to[0] - from.x));
const boardOf = fig => { const f = fig.props.shield?.userData.face ?? .185; return { min: [-.31, -f, -.47], max: [.31, -f + .06, .47] }; };
const STANCE = { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] }, KNEEL = { footL: [-.19, .12, 0], footR: [.17, -.2, 0], hips: [0, -.03, .44] };
const idAt = t => CUT[Math.max(0, CUT.findLastIndex(s => t >= s.at - 1e-6))].id;
const FIGHT = Object.fromEntries(P.FIGHTS.map(f => [f.key, f]));

export function createMoves(C, { pose, root = null, fault = null, battle }) {
  const add = A.addPose, impacts = [], events = [], audit = [], blows = [], hidden = [];
  const play = (fig, mark, p, t, extra) => { const r = A.resolve(fig, { ...mark, y: mark.y ?? G(mark.x, mark.z) }, p); pose(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
  const placed = (fig, p, t, extra) => { const r = A.resolve(fig, { y: p.y ?? G(p.x, p.z) }, p); pose(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };   // a pose that carries its own place (collapse, knockdown)
  const runner = (fig, keys, o = {}) => { const g = route(keys, { leg: fig }); return (t, extra = {}) => { const w = g(t), rs = A.runStyle(w, { carry: o.carry ?? 'pump', weight: o.weight ?? 0 }); pose(fig, { ...w, y: G(w.x, w.z) }, t, { ...rs, ...(o.keys ?? {}), ...extra }); return w; }; };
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
  const shieldAct = GLOW_MEN.map((f, j) => { const Pj = PGM[j], up = T_SEE + (6 + 4 * ((j * 5) % 4)) * F;
    return A.act(f, { base: A.idle(41 + j * 7, { base: [Pj.restStand, Pj.heroStand, Pj.ready, Pj.restStand][j], kinds: ['shiftFoot', 'glance'], period: 1.3 + .15 * j }), beats: j === 3 ? [] : [
      { name: 'the board up', at: up, wind: Pj.ready, hit: Pj.shieldBrace, anticipation: 3, top: 0, strike: 6, hold: 8, settle: 6, then: A.blendPose(Pj.shieldBrace, Pj.shieldCrush, .45 + .1 * (j % 2)), show: false }] }); });
  let glowDown = null;
  const glowManAt = (j, s, t = s) => {
    const m = GT[j], st = AR.stagger(glowHits[j], s, { mass: 1, facing: WEST });
    if (j === 3 && glowDown && s >= glowDown.at) { placed(GLOW_MEN[j], glowDown(s), t); return; }
    play(GLOW_MEN[j], { x: m.x + st.push[0], z: m.z + st.push[1], yaw: WEST }, add(shieldAct[j](s), { lean: st.lean, twist: st.twist, spine: st.spine, headPitch: st.headPitch }), t);
  };
  const shieldPoint = (fig, at) => fig.props.shield.localToWorld(v(at[0], -(fig.props.shield.userData.face ?? .185), at[1]));
  const glowSeqs = SH.slice(0, 4).map((k, i) => k.archer.shots([{ release: AR.releaseAt(TM.shamans[i]), speed: 54, beats: { take: false, set: 24, hold: 16 }, bodyAt: standBody(k, k.mark, [GT[i].x, GT[i].z], { seed: 3 + i, y: DECK }), sink: i === 3 ? .12 : .04, name: `I: shaman ${i}'s glowing arrow`,
    target: i === 3 ? s => (glowManAt(3, s), GLOW_MEN[3].chest.localToWorld(v(.05, .25, -.2))) : s => (glowManAt(i, s), shieldPoint(GLOW_MEN[i], [(i - 1) * .1, .1])),
    stick: i === 3 ? { ...AR.bodyBox(GLOW_MEN[3], 'chest', { armour: .03 }), poseAt: s => glowManAt(3, s), sink: .1 } : { part: GLOW_MEN[i].props.shield, poseAt: s => glowManAt(i, s), box: boardOf(GLOW_MEN[i]), sink: .035 },
    onSolved: sh => { glowHits[i].push({ t: sh.flight.hit, dir: [1, 0], w: i === 3 ? 1.4 : .8, side: 0 }); impacts.push({ t: sh.flight.hit, weight: i === 3 ? 2 : 1, stop: 0, at: sh.to.toArray(), dir: [1, -.1, 0], by: SH[i].fig.name, to: GLOW_MEN[i].name, res: i === 3 ? 'hit' : 'block' });
      if (i === 3) glowDown = A.collapse(GLOW_MEN[3], { at: sh.flight.hit + F, kind: 'knees', from: PGM[3].restStand, mark: { x: GT[3].x, z: GT[3].z, yaw: WEST }, dir: [1, 0], ground: G }); } }]));
  // the foreground shaman aims and never looses: a body with a bow held at the full draw, breathing
  const foreBody = standBody(SH[4], SH[4].mark, [10, 6], { seed: 9, y: DECK });
  const foreSeq = SH[4].archer.shots([{ release: 1e3, target: [10, G0 + 1.3, 6], beats: { take: false, set: 4, hold: 600 }, bodyAt: foreBody, name: 'I: the foreground shaman (aims only)', unseen: true }]);

  // ---- the witch's staff: two turns in 24 frames, the staff across the shoulders, then raised and the burst (PI 46.0-47.17)
  const W = C.witch, WM = P.EFFECTS.witch, PW = A.posesFor(W), staff = W.props.staff;
  const STAFF_OUT = A.pointArm(W, add(PW.heroStand, { lean: .05 }), [1, .35, .1], { side: 'R', via: 'side' }), STAFF_UP = A.pointArm(W, add(PW.heroStand, { lean: -.12, headPitch: .25 }), [.12, 1, .2], { side: 'R', via: 'side' });
  const OTHER_OUT = A.pointArm(W, {}, [-1, .3, .1], { side: 'L', via: 'side' });
  function witchAt(t) {
    const s = t - TM.twirl, turn = s < 0 ? 0 : twirlTurn(s), up = smooth(TM.burst - 7 * F, TM.burst - 2 * F, t), spin = s < 0 ? 0 : s * 2;
    const base = A.blendPose(add(STAFF_OUT, { armL: OTHER_OUT.armL, elbowL: OTHER_OUT.elbowL }), STAFF_UP, up, W);
    play(W, { x: WM.x, z: WM.z, yaw: EAST + .4 + turn, y: DECK }, add(base, { lean: .06 * Math.sin(spin * 3), tilt: .08 * Math.sin(turn) * (1 - up) }), t);
    if (staff) { staff.rotation.set(0, 0, (1 - up) * (PI / 2 + Math.sin(turn * 1.5) * .6)); staff.rotation.x = (1 - up) * .3 * Math.cos(turn); }
  }
  const crystalAt = s => { witchAt(s); W.updateMatrixWorld(true); return staff.userData.crystal.getWorldPosition(v(0, 0, 0)); };

  // ---- the fire thrower: a shaman come out before Chu's centre; a wind-up of 9 frames, the release, the arm straight after it; then back into the gap
  const TH = C.thrower, THM = P.EFFECTS.thrower, PTH = A.posesFor(TH);
  const THROW_BACK = A.pointArm(TH, add(PTH.ready, { twist: -.45, lean: -.1, hips: [0, 0, .06] }), [.4, .5, -1], { side: 'R', via: 'side' }), THROW_OUT = A.pointArm(TH, add(PTH.lunge ?? PTH.ready, { twist: .35, lean: .18 }), [.05, .25, 1], { side: 'R' });
  const throwAct = A.act(TH, { base: A.idle(17, { base: PTH.ready, kinds: ['shiftFoot', 'glance'], period: 1.1 }), beats: [
    { name: 'fire A', at: TM.throwA, wind: THROW_BACK, hit: THROW_OUT, anticipation: 9, top: 1, strike: 3, hold: 10, settle: 8, then: PTH.ready, show: false }] });
  const throwYaw = yawTo(THM.x, THM.z, P.EFFECTS.fireA.x, P.EFFECTS.fireA.z);
  const thBack = route([[TM.fireB + .4, THM.x, THM.z], [TM.fireB + 5.4, THM.back[0], THM.back[1]]], { leg: TH });
  const throwerAt = t => { if (t > TM.fireB + .4) { const w = thBack(t); pose(TH, { ...w, y: G(w.x, w.z) }, t, A.runStyle(w, { carry: 'pump' })); return; } play(TH, { x: THM.x, z: THM.z, yaw: throwYaw }, throwAct(t), t); };
  const handOfThrower = t => { throwerAt(t); TH.updateMatrixWorld(true); return TH.handR.getWorldPosition(v(0, 0, 0)).toArray(); };
  // ---- fire A in fa1's shield line: the two men it throws (blastThrow: inside its 2.6 m) are full figures in the close shots (S.knockdown), their copies hidden
  const FA = P.EFFECTS.fireA, FB = P.EFFECTS.fireB;
  const thrownByA = battle.men.filter(m => m.kind !== 'horse').map(m => ({ m, at: W_(m.idx) })).map(o => ({ ...o, r: blastThrow(P.BLASTS[1], o.at, { seed: o.m.seed }) })).filter(o => o.r?.kind === 'thrown').sort((a, b) => a.r.d - b.r.d).slice(0, 2);
  const MATES = thrownByA.map((o, i) => ({ fig: [C.allies[1], C.allies[2]][i], id: o.m.id, x: o.at.x, z: o.at.z, yaw: WEST, r: o.r }));
  for (const m of MATES) {
    hidden.push({ id: m.id, from: 0, to: 1e3 });
    m.d = m.r.d; m.fall = S.knockdown(m.fig, { at: TM.fireA + F, from: [m.x, m.z], dir: m.r.dir, dist: m.r.dist, apex: m.r.apex, air: m.r.air, ground: G, yaw: yawTo(m.x, m.z, FA.x, FA.z) }); events.push(...m.fall.events);
    impacts.push({ t: TM.fireA, weight: 3, at: [m.x, G0 + 1, m.z], dir: [m.r.dir[0], .4, m.r.dir[1]], by: 'fire A', to: m.fig.name, res: 'launch', stop: 0, felt: true });
  }
  const matesAt = t => MATES.forEach((m, i) => { const PM = A.posesFor(m.fig); if (t < m.fall.at) play(m.fig, { x: m.x, z: m.z, yaw: m.yaw }, add(i ? PM.shieldBrace : A.idle(40 + i, { base: PM.ready, kinds: ['glance'], period: 1 })(t), {}), t); else placed(m.fig, m.fall(t), t); });

  function strike(b, t) {
    const id = idAt(t);
    if (id === 'shamans') { for (const k of SH) k.t = b; glowSeqs.forEach((q, i) => q.at(b, standBody(SH[i], SH[i].mark, [GT[i].x, GT[i].z], { seed: 3 + i, y: DECK })(b))); foreSeq.at(b, foreBody(b)); }
    else glowSeqs.forEach(q => q.arrowsAt(b));
    if (id === 'glowhit' || id === 'open' || id === 'fire') for (let j = 0; j < 4; j++) glowManAt(j, b);
    if (id === 'staff') witchAt(b);
    if (id === 'throw') throwerAt(b);
    if (id === 'fire') matesAt(b);
  }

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
  // Chu's men a step before their front, whom the heroes' arrows strike: down where they stand (ARCHERY.md, the struck body answers on the hit frame)
  const SHOOTER = 5, SK = AK[SHOOTER];
  const STRUCK = [C.bogs[2], C.bogs[3], C.bogs[4]].map((fig, j) => ({ fig, x: CHU_FRONT_X + .3 * (j - 1) ** 2, z: [3.4, SK.mark.z, 9.8][j], yaw: EAST + (j - 1) * .18 }));
  STRUCK[1].x = SK.mark.x - SHOT2.distance;                                               // the archer's shot's man: its distance away on its line
  for (const m of STRUCK) { m.P = A.posesFor(m.fig); m.hits = []; }
  const struckAt = (j, s, t = s) => { const m = STRUCK[j]; if (m.down && s >= m.down.at) { placed(m.fig, m.down(s), t); return; } const st = AR.stagger(m.hits, s, { mass: 1, facing: m.yaw }); play(m.fig, { x: m.x + st.push[0], z: m.z + st.push[1], yaw: m.yaw }, add(A.idle(50 + j, { base: m.P.ready, kinds: ['shiftFoot', 'glance'], period: 1.1 })(s), { lean: st.lean, twist: st.twist, spine: st.spine, headPitch: st.headPitch }), t); };
  // ---- the archer's shot (cineArcherShot.archerShot; CAMERA_SHOTS.md section 17): archer 5 at the man in the middle, through his own kit's shooter
  const S2 = STRUCK[1], shooterBody = rankBody[SHOOTER];
  S2.fig.updateMatrixWorld(true);
  const depthOf = fig => fig.spec?.torso?.size?.[2] ?? .3;
  struckAt(1, TM2.hit - F); S2.fig.updateMatrixWorld(true);
  const AIM2 = S2.fig.chest.localToWorld(v(.04, .3, -depthOf(S2.fig) / 2 - .03));
  const SEQ2 = archerShot({ archer: SK.fig, base: { x: SK.mark.x, z: SK.mark.z }, target: S2.fig, aim: AIM2, times: TM2, side: 1,
    shooter: SK.archer.shooter({ body: shooterBody, stick: { ...AR.bodyBox(S2.fig, 'chest', { armour: .03 }), poseAt: sc => struckAt(1, sc), sink: .1 }, sink: .14, clear: .3 }) });
  SEQ2.loose.shots.solveAll();
  S2.hits.push({ t: SEQ2.times.hit, dir: [1, 0], w: 1.3, side: 0 });
  S2.down = A.collapse(S2.fig, { at: SEQ2.loose.times.hit + F, kind: 'knees', from: S2.P.ready, mark: { x: S2.x, z: S2.z, yaw: S2.yaw }, dir: [1, 0], ground: G });
  const sc2 = SEQ2.clock;
  impacts.push({ ...SEQ2.impact, t: SEQ2.loose.times.hit });
  // ---- the rank's shots: the volley at the order (into the ground and the boards before Chu's front: 29 m on a low arc), the second volley
  // into the two men left and the ground, the third (in "Volley after volley") into Chu's centre. Archer 5 looses only in the archer's shot.
  const V2 = SB.sky + .1, V3 = SB.volleys + .55, ORD2 = AR.rankOrder(AK.length, { order: V2, react: [.05, .45], seed: 9 }), ORD3 = AR.rankOrder(AK.length, { order: V3, react: [.05, .5], seed: 13 });
  const groundNear = (i, n) => [CHU_FRONT_X - 1.5 - 7 * hash(i, 4 + n), G0, 2.4 + 9 * hash(i, 5 + n)];
  const archerSeqs = AK.map((k, i) => {
    if (i === SHOOTER) return { list: [], at: () => {}, arrowsAt: () => {}, hideArrows: () => {} };
    const list = [{ release: ORD[i].release, speed: 50 + 3 * hash(i, 3), beats: { ...ORD[i].beats }, bodyAt: rankBody[i], sink: .16, name: `II: archer ${i}, the volley`, target: groundNear(i, 0) }];
    const j = i === 1 ? 0 : i === 6 ? 2 : -1;
    list.push({ release: ORD2[i].release, speed: j >= 0 ? 47 : 51 + 3 * hash(i, 6), beats: { ...ORD2[i].beats, take: true, set: 3 }, bodyAt: rankBody[i], sink: j >= 0 ? .12 : .16, name: j >= 0 ? `II: archer ${i} into a man of Chu` : `II: archer ${i}, the second volley`,
      target: j >= 0 ? s => (struckAt(j, s), STRUCK[j].fig.chest.localToWorld(v(.04 * (j - 1), .25, -.2))) : groundNear(i, 1),
      stick: j >= 0 ? { ...AR.bodyBox(STRUCK[j].fig, 'chest', { armour: .03 }), poseAt: s => struckAt(j, s), sink: .1 } : null,
      onSolved: sh => { if (j < 0) return; const m = STRUCK[j]; m.hits.push({ t: sh.flight.hit, dir: [1, 0], w: 1.2, side: 0 }); m.down = A.collapse(m.fig, { at: sh.flight.hit + F, kind: ['fold', 'knees', 'side'][j], from: m.P.ready, mark: { x: m.x, z: m.z, yaw: m.yaw }, dir: [1, 0], ground: G }); impacts.push({ t: sh.flight.hit, weight: 2, stop: 0, at: sh.to.toArray(), dir: [1, -.1, 0], by: k.fig.name, to: m.fig.name, res: 'hit' }); } });
    list.push({ release: ORD3[i].release, speed: 52 + 3 * hash(i, 7), beats: { ...ORD3[i].beats, take: true, set: 3 }, bodyAt: rankBody[i], sink: .16, name: `II: archer ${i}, volley after volley`, target: [CHU_FRONT_X - 4 - 8 * hash(i, 8), G0, 1 + 10 * hash(i, 9)] });
    return k.archer.shots(list);
  });
  AR.solveShots([...glowSeqs, ...archerSeqs]);
  const RANK_SHOTS = new Set(['behind', 'galen', 'loose', 'volleys']);
  function archers(b, t) {
    const id = idAt(t);
    if (id === 'galen') galenAt(b, b);   // (not in "Behind the boards": thirteen figures there were 792 draws)
    // (the men are posed first: the arrows in them ride on their parts as posed this frame)
    if (['land', 'hit2', 'slow', 'draw', 'sky'].includes(id)) for (let j = 0; j < 3; j++) struckAt(j, b);
    if (['draw', 'slow', 'hit2'].includes(id)) { SK.t = b; SEQ2.directAt(t); }
    // (archer 5 carries his bow until his own shot: the shot's draw needs the time a take and a nock take, 1.6 s, after any release of his)
    AK.forEach((k, i) => { k.t = b; if (i === SHOOTER) { if (!['draw', 'slow', 'hit2'].includes(id) && RANK_SHOTS.has(id)) k.archer.carry(rankBody[i](b)); return; } if (RANK_SHOTS.has(id)) archerSeqs[i].at(b, rankBody[i](b)); else archerSeqs[i].arrowsAt(b); });
    if (RANK_SHOTS.has(id) || id === 'behind') for (let j = 0; j < 4; j++) glowManAt(j, b);
    glowSeqs.forEach(q => q.arrowsAt(b));
  }

  // ================================================================== III · the foot moves on (the crowd: the battle's fi1 and fi2 through the archers' files)
  function foot(b, t) { const id = idAt(t); glowSeqs.forEach(q => q.arrowsAt(b)); archerSeqs.forEach(q => q.arrowsAt(b)); if (id === 'march' || id === 'files') for (let j = 0; j < 4; j++) glowManAt(j, b); }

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
  const track = id => { const keys = []; for (let b = T_R0; b <= T_R1 + 1e-6; b += .2) { const w = battle.horseOf(id, b); keys.push([+b.toFixed(3), w.x, w.z]); } return keys; };
  const PATHS = RIDER_IDS.map((id, i) => R.ridePath(track(id), { groundAt: G, size: HORSE_SIZE, horse: C.horses[i], phase: hash(i, 77), tempo: 1 + (((i * 7) % 10) / 9 - .5) * .09 }));
  const MOUNTS = C.riders.map((r, i) => R.createMount(C.horses[i], r, q => pose(r, { x: q.x ?? 0, z: q.z ?? 0, yaw: q.yaw ?? 0, phase: 0, stride: 0 }, now, q)));
  let now = 0;
  const CAV_SHOTS = new Set(['horse', 'above', 'atlens', 'into', 'saddle', 'bowled', 'through']);
  const HEROES = { horse: [0, 2] /* (round 05: rider1 out of act II's start: standing gathered, his rein arm came 0.11-0.19 m off his shoulder at 34.0, check-film-bodies; his copy stands in) */, above: [], atlens: [0, 1], into: [0], saddle: [1], bowled: [2], through: [0] };
  const spanOf = id => { const i = CUT.findIndex(c => c.id === id); return [BT(CUT[i].at), BT(CUT[i + 1]?.at ?? CUT.end)]; };
  for (const s of CUT.filter(c => CAV_SHOTS.has(c.id))) for (const i of HEROES[s.id]) hidden.push({ id: RIDER_IDS[i], from: BT(s.at), to: BT(CUT[CUT.indexOf(s) + 1]?.at ?? ST.end) });
  // the battle's own strikes by the hero riders, one in each of the three shots of horse against foot
  const blowIn = (i, shot, kinds, side) => { const [a, b] = spanOf(shot), q = battle.blowsBy(RIDER_IDS[i]).find(x => x.mounted && x.t >= a + .25 && x.t < b - .2 && kinds.includes(x.on) && (side === undefined || x.side === side));
    if (!q) throw new Error(`magicVfxMoves: ${RIDER_IDS[i]} strikes no man in "${shot}" (${a.toFixed(2)}-${b.toFixed(2)}): re-time the wedge (magicVfxPlan WEDGE_GO)`); return q; };
  const B_SHOCK = blowIn(0, 'into', ['body'], 1), B_SADDLE = blowIn(1, 'saddle', ['body'], 1), B_BOWL = blowIn(2, 'bowled', ['shove', 'body'], -1);
  // The cut from the saddle, as horseRidingMoves.js act VIII does it (its helpers as they are): the arm carried, wound up over the shoulder in
  // 9 frames, down in 3, through behind in 5, back to the carry; the arm aimed until the blade's last tenth is at the top of the man's head; the
  // man put under it so the blade is 3-7 cm in him (cineSwordFight.contact); a blade in a body puts him down where he stands (collapse, back).
  const reachR = (fig, base, o) => ({ ...base, ...A.reach(fig, base, { side: 'R', ...o }) });
  const cutPoses = (fig, hit, { lean = .14, twist = .28, tilt = -.1 } = {}, thru = null) => ({
    carry: reachR(fig, { lean: 0 }, { toward: [.45, -.1, .75], extend: .5, blade: [.1, .97, .15] }),
    wind: reachR(fig, { lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] }),
    hit: reachR(fig, { lean, twist, tilt }, { toward: hit, extend: 1, blade: 'arm' }),
    thru: reachR(fig, { lean: lean + .03, twist: twist + .25, tilt: tilt * .6 }, { toward: thru ?? [hit[0] * .55, hit[1] - .28, -.7], extend: .96, blade: 'arm' }),
  });
  const cutAt = (fig, CP, tc) => s => { const f = (s - tc) * 30, mix = (a, b, k) => A.blendPose(a, b, k, fig, true);
    return f < -13 ? CP.carry : f < -4 ? mix(CP.carry, CP.wind, ease((f + 13) / 9)) : f < -3 ? CP.wind : f <= 0 ? mix(CP.wind, CP.hit, ((f + 3) / 3) ** 1.4) : f < 5 ? mix(CP.hit, CP.thru, 1 - (1 - f / 5) ** 2) : f < 26 ? mix(CP.thru, CP.carry, ease((f - 9) / 16)) : CP.carry; };
  const CARRY_R = C.riders.map(r => cutPoses(r, [.5, -.85, .16]).carry);
  // act VIII's line (horseRidingMoves.js footActs): over an idle that shifts its feet and glances, "the board up" (anticipation 2, strike 5, hold
  // 10, then braced, leaning into it) when he sees them coming (the battle's react.up), and "they come through" on the frame the horse passes him
  // (the trunk turned 0.3 off the horse's side, the head following 0.5). side: +1 the horse passes on his left
  const reactOfMan = id => (battle.byId(id)?.reacts ?? [])[0] ?? null;
  const lineAct = (fig, seed, up, pass = null) => { const Pf = A.posesFor(fig);
    return A.act(fig, { base: A.idle(seed, { base: Pf.ready, kinds: ['shiftFoot', 'glance'], period: 1.1 + .1 * (seed % 3) }), beats: [
      { name: 'the board up', at: up, wind: Pf.ready, hit: Pf.shieldBrace, anticipation: 2, top: 0, strike: 5, hold: 10, settle: 6, then: A.blendPose(Pf.shieldBrace, Pf.shieldCrush, .3), show: false },
      ...(pass ? [{ name: 'they come through', at: pass.t, wind: Pf.shieldBrace, hit: A.addPose(Pf.shieldCrush, { twist: -.3 * pass.side, lean: .1 }), anticipation: 2, top: 0, strike: 4, hold: 12, settle: 10, then: A.addPose(Pf.shieldBrace, { twist: -.5 * pass.side, headYaw: -.5 * pass.side }), show: false }] : [])] }); };
  const riderCut = (i, blow, victim) => {
    const fig = C.riders[i], path = PATHS[i], m = MOUNTS[i], hit = blow.t, st = path.at(hit), PV = A.posesFor(victim), seen = reactOfMan(battle.men[blow.to].id);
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
    const fig = C.bogs[11], yaw = EAST, left = [-Math.cos(yaw), Math.sin(yaw)], hs = Math.sign(left[1] * best.hz) || 1;
    return { fig, x: best.x, z: best.z, yaw, near: best.near, act: lineAct(fig, 81, B_SHOCK.t - 1.75 + 4 * F, { t: best.when, side: hs }) };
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
  function wedge(b, t) {
    now = b; const id = idAt(t);
    glowSeqs.forEach(q => q.arrowsAt(b)); archerSeqs.forEach(q => q.arrowsAt(b));
    if (!CAV_SHOTS.has(id)) return;
    // both reins in the left fist (hands 'left'), the sword carried up before the right shoulder; the cut in its moment
    for (const i of HEROES[id]) { const m = MOUNTS[i], st = PATHS[i].at(b); C.horses[i].pose(st); m.put(m.keys(st, { hands: 'left', path: PATHS[i], extra: i === 0 ? CUT0.cut(b) : i === 1 ? CUT1.cut(b) : CARRY_R[i] })); }
    if (id === 'into') { victimAt(CUT0, b, b); bracerAt(b); }
    if (id === 'saddle') victimAt(CUT1, b, b);
    if (id === 'bowled') bowledAt(b);
  }
  // the lead rider's path (the lenses of the wedge read it)
  const lead = b => PATHS[0].sample(b);

  // ================================================================== V · into the breach
  const script = (fig, t0, to, seed = 1, leads = A.SWING_LEAD) => {
    const keys = []; let played = null;
    const body = () => { if (played) return played; const ph = S.phrase(fig, keys, { t0, life: S.breath(seed, .6), leads }); const K = [...keys].sort((a, b) => a.f - b.f), all = []; for (let i = 1; i < K.length; i++) if (K[i].f > K[i - 1].f && K[i].pose !== K[i - 1].pose) all.push({ from: t0 + K[i - 1].f * F, to: t0 + K[i].f * F, ease: K[i].ease ?? 'smooth' }); return (played = S.keepBlade(fig, ph, all)); };
    const api = { key(f, p, e) { keys.push({ f, pose: p, ease: e }); return api; }, cut(c, f, o) { keys.push(...S.blowKeys(c, f, { hold: 3, press: .03, frames: { settle: 6 }, ...o })); return api; }, pose: t => body()(t),
      perf(mark) { const fw = S.footwork(fig, body(), mark, { from: t0, to }); return t => { const p = fw(t); if (p.x !== undefined) return p; const m = mark(t); return { ...p, x: m.x, z: m.z, yaw: m.yaw }; }; } };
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
    const c = duck ? KA.cut('level', { tall: .55, ...(BOARDED ? { base: sideBoard(who, KA.guard) } : {}) }) : KA.cut(plane, { tall: .62, ...(BOARDED ? { base: sideBoard(who, KA.guard) } : {}) });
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
      const fD = Math.round((duck.at - t0) / F), A_DUCK = { x: A0.x - line[0] * .34, z: A0.z - line[1] * .34 };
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
      sa.key(fH - 14, GA);   // (as round 03 had it: with 'smooth' here check-film-grips --only=facing found Tusker's axe edge-backward 5 frames after his cut)
      // (an axe comes back to the guard slowly, in 18 frames: in 6 its head swung back past the holder's forearm, back first, check-film-grips --only=facing)
      sa.cut(c, fH, { from: GA, then: GA, ...(axeFlat(who).flat ? { stopped: true, frames: { settle: +(globalThis.process?.env?.AXE_SETTLE ?? 18) } } : {})   /* (round 05, critic 2's R5: an axe's chop bites and stops in the body: in its follow-through the head turned its edge back up the forearm, 5-9 frames, check-film-grips --only=facing; on the study no follow-through leaves it clean) */ });
    }
    if (!duck && !kick) keysA.push({ f: fH - 8, x: A0.x, z: A0.z, yaw: A0.turn ?? 0, ease: 'smooth' });
    keysA.push({ f: fH, x: A0.x, z: A0.z, yaw: A0.turn ?? 0 }, { f: fH + 40, x: A0.x, z: A0.z, yaw: A0.turn ?? 0 });
    keysV.push({ f: fH + 10, x: vMark.x, z: vMark.z });
    const sortF = ks => ks.sort((p, q) => p.f - q.f).filter((k, i, a) => i === 0 || k.f > a[i - 1].f);
    const markA = S.markPath(sortF(keysA), { t0, face: () => [vMark.x, vMark.z] }), perfA = sa.perf(markA);
    const perfV = sv ? sv.perf(S.markPath(sortF(keysV), { t0, face: () => [A0.x, A0.z] })) : null;
    const fromV = perfV ? (({ x, z, yaw, ...q }) => q)(perfV(hit)) : GV;
    const down = S.goDown(victim, { kind: 'cut', on: 'body', weight: 3 }, { kind, at: hit + F, from: fromV, mark: vMark, dir: line, ground: G });
    blows.push({ at: hit, by: who.name, to: victim.name, on: 'body', kind: 'cut', plane: duck ? 'level' : plane, lands: st.lands, depth: st.depth, ...(duck || kick ? { finisher: true } : {}) });
    impacts.push({ t: hit, weight: 3, stop: 0, at: [st.target.x, G0 + 1.3, st.target.z], dir: [line[0], 0, line[1]], by: who.name, to: victim.name, res: 'hit', felt: true, ...(duck || kick ? { finisher: true } : {}) });
    events.push(...(down.events ?? []));
    const stand = t => { const p0 = perfV ? perfV(t) : A.idle(61, { base: GV, kinds: ['shiftFoot'], period: .9 })(t); if (perfV) placed(victim, { ...p0, y: G(p0.x, p0.z) }, t); else play(victim, vMark, p0, t); };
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
  const MEET = [fightOf('meetA', C.allies[0], C.bogs[8], { kind: 'fold', parryPlane: PLANE[2] }), fightOf('meetB', C.jins[0], C.bogs[9], { plane: PLANE[0], kind: 'side' })];
  const DUEL = fightOf('duel', C.allies[7], C.bogs[7], { kind: 'fold' });
  const AXE = fightOf('axe', C.tusker, C.bogs[0], { plane: PLANE[1], kind: 'fold' });
  const BOARD = fightOf('board', C.balin, C.bogs[1], { plane: 'level', kind: 'back' });
  // the grass at knee height: the two pairs, and men of each side running in past them, each in his own room (FR 9:55.9); then the lens goes
  // with the runners and one crosses it (FR 9:57.0-9:57.97)
  const MID = (() => { const a = MEET[0].st.target, b = MEET[1].st.target; return { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }; })();
  // (the runners' line beyond the pairs from the grass lens: on its near side the study saw a runner pass 2.6 m before it, filling the frame)
  const RUN0 = SB.grass - .2, RUN1 = SB.runners + 1.6, RZ = MID.z - 5.2, Lx = b => lerp(MID.x + 12, MID.x - 9, clamp((b - RUN0) / (RUN1 - RUN0)));
  const runnerA = runner(C.allies[8], [[RUN0, MID.x + 12, RZ], [RUN1, MID.x - 9, RZ]], { carry: 'weapon' });
  const runnerB = runner(C.jins[1], [[SB.runners - .6, MID.x + 8, RZ - 2.4], [RUN1, MID.x - 4.5, RZ - 2.4]], { carry: 'weapon' });
  // the runner across the lens: 0.8 m before it on its line to the man it follows, crossing on the shot's last frames
  const lensRun = b => { const k = b - SB.runners, x = Lx(b); return [x + 2.4 - .3 * k, RZ + 3.0 - .35 * k]; };
  const T_WIPE = SB.duel - 5 * F, wipeAt = (() => { const [lx, lz] = lensRun(T_WIPE), sx = Lx(T_WIPE) + .6, sz = RZ, d = Math.hypot(sx - lx, sz - lz); return [lx + .8 * (sx - lx) / d, lz + .8 * (sz - lz) / d, (sx - lx) / d, (sz - lz) / d]; })();
  // (he comes on 0.3 s before he crosses, 2 m to the side of the point he crosses, 68 degrees off the lens's axis: out of the picture; from 0.6 s before
//  and 3.6 m off the motion check saw him appear in it, the lens having turned with the runners)
const wiper = runner(C.allies[9], [[T_WIPE - .3, wipeAt[0] - 2.0 * wipeAt[3], wipeAt[1] + 2.0 * wipeAt[2]], [T_WIPE + .6, wipeAt[0] + 4.0 * wipeAt[3], wipeAt[1] - 4.0 * wipeAt[2]]], { carry: 'weapon' });
  // Tusker runs in at the head of the axes before his fight (FR 10:13.23: through the gap)
  function breach(b, t) {
    const id = idAt(t);
    glowSeqs.forEach(q => q.arrowsAt(b)); archerSeqs.forEach(q => q.arrowsAt(b));
    if (id === 'grass') { MEET.forEach(f => f(b)); runnerA(b); }
    // (the man who wipes the lens comes on only when his run starts, 3.6 m off its line and out of the picture: standing at his start before it,
    //  runner A ran through him, check-film-motion)
    if (id === 'runners') { runnerA(b); runnerB(b); if (b >= T_WIPE - .3) wiper(b); }
    if (/^duel/.test(id)) DUEL(b);
    if (id === 'axe') AXE(b);
    if (/^board/.test(id)) BOARD(b);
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
    const want = side ? azOf(-q.dz / n, q.dx / n) : azOf(q.dx / n * 3.2 - q.dz / n * 3.4, q.dz / n * 3.2 + q.dx / n * 3.4);
    return { q, sp: spotFor(id, q.mid, want, [fg.a, fg.b], { spread: 70 }) }; };
  // (round 04, F6: the two fights cut close, each in four shots on one side of its line: a two-shot at the knee, closer for the duck or the kick,
  //  past the attacker's sword shoulder at the struck man's face for the cut that decides, low on the man down)
  const fightSpots = (base, fn, key) => { const q = pairOf(fn), n = Math.hypot(q.dx, q.dz) || 1, skip = [FIGHT[key].a, FIGHT[key].b], side = azOf(q.dz / n, -q.dx / n), away = azOf(-q.dx / n * Math.cos(.7) + q.dz / n * Math.sin(.7), -q.dz / n * Math.cos(.7) - q.dx / n * Math.sin(.7));   // (on the attacker's sword side; round 05: the cut that decides side-on, the man down from beyond him, critic 2's R3)
    // (the two-shot is of the exchange on the board, made where the two stand THEN: the board fight's kick drives the other back 0.85 m and the cut
    //  that decides is made a step on; on the decisive pair's middle the first rebuild's two-shot had Balin's back over half the frame)
    const e = fn.stB ? { m: fn.stB.attacker, a: fn.stB.target } : null, q2 = e ? { m: e.m, a: e.a, mid: [(e.m.x + e.a.x) / 2, (e.m.z + e.a.z) / 2], dx: e.a.x - e.m.x, dz: e.a.z - e.m.z } : q, n2 = Math.hypot(q2.dx, q2.dz) || 1, c30 = Math.cos(.52), s30 = Math.sin(.52), side2 = azOf(q2.dz / n2 * c30 + q2.dx / n2 * s30, -q2.dx / n2 * c30 + q2.dz / n2 * s30);   // (round 05: 30 degrees round toward the attacker's side, so the struck man faces the lens, critic 2's R3)
    return { two: { q: q2, sp: spotFor(base, q2.mid, side2, skip, { dists: [3.8, 4.4, 5.0], spread: 20 }) }, close: { q, sp: spotFor(base + '2', q.mid, side, skip, { dists: [3.9, 4.4, 5.0], spread: 20 }) },   // (spread 20: at 40 the first rebuild's two-shot of the board fight stood 35 degrees round, Balin's back filling half the frame)
      side: { q, sp: spotFor(base + '3', q.mid, side, skip, { dists: [3.6, 4.2, 4.8], spread: 20 }) }, down: { q, sp: spotFor(base + '4', [q.m.x, q.m.z], away, skip, { dists: [4.8, 5.4, 6.0], spread: 30 }) } }; };   // (at 3.2-4.4 m the man falling back came at the lens)
  const FS = { duel: fightSpots('duel', DUEL, 'duel'), board: fightSpots('board', BOARD, 'board') };
  const SPOT = { duel: FS.duel.side, axe: fightSpot('axe', AXE, 'axe'), board: FS.board.side,
    grass: spotFor('grass', [MID.x, MID.z], 180, [P.FIGHTS[0].a, P.FIGHTS[0].b, P.FIGHTS[1].a, P.FIGHTS[1].b], { dists: [6.5, 7.5, 8.5], spread: 90 }) };
  const lensAt = (id, S, h, lookH, fov, push = .06, look = null) => t => { const p = S.sp.pos, L = look ?? S.q.mid, k = push * u(t, id); return cam([p[0] + (L[0] - p[0]) * k, G0 + h, p[1] + (L[1] - p[1]) * k], [L[0], G0 + lookH, L[1]], fov); };
  // past the attacker's sword shoulder AT THE STRUCK MAN'S FACE: the lens looks at him, not between them (the first rebuild's looked between and the attacker's back hid him)
  const pastCam = (id, S, h = 1.25, fov = 36, push = .08) => t => { const p = S.sp.pos, L = [S.q.m.x, S.q.m.z], k = push * u(t, id); return cam([p[0] + (L[0] - p[0]) * k, G0 + h, p[1] + (L[1] - p[1]) * k], [L[0], G0 + 1.5, L[1]], fov); };
  const closeCam = (id, S, h = 1.2, fov = 38, push = .06) => t => { const p = S.sp.pos, L = S.q.mid, k = push * u(t, id); return cam([p[0] + (L[0] - p[0]) * k, G0 + h, p[1] + (L[1] - p[1]) * k], [L[0], G0 + 1.45, L[1]], fov); };
  const cams = {
    // a high wide from behind the alliance's right, the sun low behind Chu: the whole field, the pattern read (the archers in a line, the wedge
    // behind their centre, the foot on the wings, Chu's four blocks)
    open: turning('open', t => { const k = ease(u(t, 'open') / 3); return cam([14 - 4 * k, 78 - 4 * k, 58 - 3 * k], [-6, G0, 0], 46); }, { deg: -40, up: -6, from: 0 }),   /* (from its first lens, away from the field's east edge, which a symmetric turn brought into the picture) */
    // the shamans from below the deck's edge, 15 degrees up, tilted (PI 33.17-34.30)
    shamans: t => cam([-57.4 - .3 * u(t, 'shamans'), DECK + .05, -19.2 + .15 * u(t, 'shamans')], [-61.6, DECK + 1.55, -25.4], 42, { roll: .19 }),
    // before the shield line, low, the arrows coming over the lens into the boards (FR 10:12.83)
    glowhit: impactCam(t => cam([GT[1].x - 5.4 + .25 * u(t, 'glowhit'), G0 + .9, GT[1].z - 4.6], [GT[1].x + .4, G0 + 1.3, GT[1].z + 1.4], 42, { roll: .05 }), onFilm(impacts.filter(i => GLOW_MEN.some(f => f.name === i.to)))),
    staff: t => { const k = smooth(ST.staff + .62, ST.bolt - .2, t), d = .35 * u(t, 'staff'); return cam([lerp(WM.x + 4.4 - d, WM.x + 2.8, k), DECK + lerp(1.3, .4, k), lerp(WM.z + 2.2, WM.z + 2.0, k)], [WM.x, DECK + lerp(1.75, 3.3, k), WM.z], lerp(46, 48, k)); },
    bolt: t => cam([P.EFFECTS.bolt.x - 9.5 - .4 * u(t, 'bolt'), G0 + 1.7, P.EFFECTS.bolt.z + 9.5], [P.EFFECTS.bolt.x, G0 + 4.5, P.EFFECTS.bolt.z], 50),
    throw: t => cam([THM.x + 3.2 - .2 * u(t, 'throw'), G0 + .55, THM.z - 2.4], [THM.x, G0 + 1.6, THM.z], 40, { roll: -.07 }),
    // the fire: on the ground, 15-20 degrees up, tilted (PI 49.83-51.67), the shield line beside it
    fire: t => cam([FA.x - 8.6 + .3 * u(t, 'fire'), G0 + .35, FA.z - 9.8], [FA.x + .4, G0 + 1.9, FA.z + .6], 46, { roll: .15 }),   // (13 m off: at 8 m its white frames filled the picture and its yellow measured pale)
    // behind the boards: the hero archers kneeling, the glowing arrows standing in the boards before them, Galen at the end of the line
    behind: t => cam([P.ARCHER_BLOCK.ranks[1] + 2.2 - .2 * u(t, 'behind'), G0 + 1.1, GT[1].z - 2.2], [GT[2].x, G0 + 1.0, GT[2].z + .4], 34),
    galen: t => cam([GAL.x - 2.2 + .12 * u(t, 'galen'), G(GAL.x, GAL.z) + .55, GAL.z + 2.2], [GAL.x, G(GAL.x, GAL.z) + 2.0, GAL.z], 34, { roll: -.05 }),
    // the rank from before its south end, low: their faces three-quarter, the arrows away to the frame's side (FR 10:13.0, PI 18349)
    loose: t => cam([AK[3].mark.x - 1.8 - .3 * u(t, 'loose'), G0 + .9, AK[3].mark.z + 3.6], [AK[1].mark.x - 3.5, G0 + 1.5, AK[1].mark.z - 2], 34),
    draw: SEQ2.cams.draw, slow: SEQ2.cams.loose, hit2: impactCam(SEQ2.cams.hit, [SEQ2.impact]),
    // under the arc (ARCHERY.md act III, archeryMoves.js:270, placed for this range; round 04, F7: round 03's lens looked 45 degrees up and the
    // battle's volleys, 38 m at 48 m/s and so nearly flat, passed under its frame): on the ground just before fa2's front rank, between two of
    // its files, looking 15 degrees up toward Chu's centre; the volley goes over 1-2 m above it
    sky: t => cam([-3.5 - .3 * u(t, 'sky'), G0 + .35, P.ARCHER_BLOCK.fa2.z - 2.6], [P.ARCHER_BLOCK.ranks[0] + 4, G0 + 3.6, P.ARCHER_BLOCK.fa2.z - 1.6], 64),   /* (round 05, critic 2's R8: fov 64, more of the arc's sky in the picture) */   // (the first bundle's lens just before the rank saw each arrow for a tenth of a second as it went over: half way to Chu, under the top of the arc, looking back at the archers, the volley comes at it and over it)
    land: impactCam(t => cam([STRUCK[0].x + 4.2 - .3 * u(t, 'land'), G0 + 1.15, STRUCK[0].z - 2.6], [STRUCK[1].x - .4, G0 + 1.1, STRUCK[1].z], 40), onFilm(impacts.filter(i => [STRUCK[0], STRUCK[2]].some(m => m.fig.name === i.to)))),
    // among the archers' files, low, between the kneeling rank and the standing one, looking along it (FR 10:13.9-10:17.2; round 04, the lead's
    // item 6: round 03's lens stood 1.2 m behind a shield man, whose arm and blade filled a third of the frame out of focus)
    volleys: t => cam([8.2 - .25 * u(t, 'volleys'), G0 + 1.3, P.ARCHER_BLOCK.fa2.z - 9.3], [11.0, G0 + 1.4, P.ARCHER_BLOCK.fa2.z + 1.7], 34),   // (5.7 m off the shield line's south end: between the ranks, the first bundle's lens had the archers' backs out of focus over the whole frame)
    // from high over the alliance's side: Chu's two centre blocks thinning under the barrage, the outer ones whole
    thin: turning('thin', t => { const k = ease(u(t, 'thin') / 3); return cam([-2 + 2 * k, 30 - 2 * k, 30 - 2 * k], [-25, G0, -1], 44); }, { deg: 45, up: -4 }),
    // III: before fi1's front, low, as its files come through the archers' (backing at its pace)
    march: t => { const f = footFront('fi1', BT(t)); return cam([f.x - 7.5, G0 + .7, f.z - 5.8], [f.x + 2, G0 + 1.5, f.z + 1], 42, { roll: .04 }); },
    files: t => { const f = footFront('fi2', BT(t)); return cam([P.ARCHER_BLOCK.ranks[3] + 3.4, G0 + 2.3, -9.4 - .2 * u(t, 'files')], [Math.min(f.x + 2, 10), G0 + 1.1, -14.4], 46); },
    // IV (round 04, F3: round 03's lenses were locked to the lead at one distance, so the riders never grew in the frame): the closed horse
    // test's charge lenses. The wedge goes: act II's "At the lens" (horseRidingMoves.js `charge`): ahead of the point's north file at 10.5 m,
    // 0.85 m up, a little off its line, closing on him 1.3 m a second as the troop gathers, pushes off and comes on
    // (round 05, critic 2's R2: act II's two shots. The wedge goes: "the start" (horseRidingMoves.js start): a still lens ahead of the point and off his
    //  line on the side away from the troop, 0.9 m up: the troop gathered, pushing off and coming on at it)
    horse: (() => { const L0 = lead(P.TIMES.wedgeGo), fx = -Math.sin(L0.yaw), fz = -Math.cos(L0.yaw), rx = Math.cos(L0.yaw), rz = -Math.sin(L0.yaw), P0 = [L0.x + fx * 6.6 + rx * 3.0, L0.z + fz * 6.6 + rz * 3.0];
      return t => { const L = lead(BT(t)), k = u(t, 'horse'); return cam([P0[0] + fx * .25 * k, G0 + .9, P0[1] + fz * .25 * k], [lerp(L0.x, L.x, .8), G0 + 1.9, lerp(L0.z, L.z, .8)], 40); }; })(),
    // ... then act II's "At the lens" (charge) at the gallop: ahead of the point at 10 m, 0.9 m up, a little off his line, closing on him 1.3 m a second
    atlens: t => { const L = lead(BT(t)), fx = -Math.sin(L.yaw), fz = -Math.cos(L.yaw), d = 10 - 1.3 * u(t, 'atlens'); return cam([L.x + fx * d + Math.cos(L.yaw) * 1.4, G0 + .9, L.z + fz * d - Math.sin(L.yaw) * 1.4], [L.x, G0 + 1.85, L.z], 38); },
    // from above as it closes on Chu's centre: behind and over the point at 9 m (over the mass, FR 9:46.93; round 03's 30 m up saw no man move)
    above: turning('above', t => { const L = lead(BT(t)), fx = -Math.sin(L.yaw), fz = -Math.cos(L.yaw); return cam([L.x - fx * 8 + fz * 3, G0 + 15, L.z - fz * 8 - fx * 3], [L.x + fx * 12, G0, L.z + fz * 12], 50); }, { deg: 30, up: -2 }),   // (the first bundle's, 9 m up and 13 back, had the alliance's foot over the wedge: 15 m up, 8 back, 37 degrees down)
    // the shock (round 04, F1/F3; act VIII's `line5`: behind the line, looking past the men who brace at the riders coming): west of Chu's centre
    // and off the lanes, the point coming at the lens through the men who brace, step off and run; a slow push-in
    // (round 05, critic 2's R1: act VIII's line5: 3.2 m behind the man cut down and the man who braces, 1.25 m up, fov 44, the riders coming at them;
    //  35 degrees off the lane on the side the blade points to, CAMERA_SHOTS 19; the crowd culled for the shot round it, magicVfxFilm)
    into: impactCam((() => { const V = CUT0.mark, Bq = BRACER ?? V, m = [(V.x + Bq.x) / 2, (V.z + Bq.z) / 2], st = PATHS[0].at(CUT0.hit), fx = -Math.sin(st.yaw), fz = -Math.cos(st.yaw), rx = Math.cos(st.yaw), rz = -Math.sin(st.yaw), a = 0 * PI / 180 /* (round 05, hold A at 37.70: 35 degrees off and 3.2 m back put the struck man between the lens and the blade, and his fall filled the frame: straight behind the two at 4.6 m, the rider 2.8 m to the side of the look line) */, dx = fx * Math.cos(a) + rx * Math.sin(a), dz = fz * Math.cos(a) + rz * Math.sin(a), P0 = [m[0] + dx * 4.6, m[1] + dz * 4.6];
      return t => { const k = .35 * u(t, 'into'); return cam([P0[0] - dx * k, G0 + 1.35, P0[1] - dz * k], [m[0] - fx * 5, G0 + 1.4, m[1] - fz * 5], 42); }; })(),   /* (the two men a little right of the middle, the riders coming on beside them) */ onFilm(impacts.filter(i => i.to === C.bogs[10].name))),
    // the cut from the saddle (round 04, F10; act VIII's `cut5`): on the side the horses come from and beyond the struck man from the lane, 1.75 m
    // up, looking past his face to the rider's shoulder, closing 0.5 m a second (round 03's stood behind him: his head hid the blade)
    saddle: impactCam(t => { const m = CUT1.mark, st = PATHS[1].at(CUT1.hit), fx = -Math.sin(st.yaw), fz = -Math.cos(st.yaw), sx = m.x - st.x, sz = m.z - st.z, d = 6.6 - .5 * u(t, 'saddle'); return cam([m.x - fx * d + sx * 1.4, G0 + 1.75, m.z - fz * d + sz * 1.4], [m.x + fx * .1 - sx * .3, G0 + 2.05, m.z + fz * .1 - sz * .3], 40); }, onFilm(impacts.filter(i => i.to === C.bogs[5].name))),
    // a man bowled over (act VIII's `bowl8`): on the side the horse comes from, 4.6 m back and 3.4 m off its lane on his side, 1 m up, at him
    bowled: impactCam(t => { const m = BOWLED, st = BP.at(BOWLED.at), fx = -Math.sin(st.yaw), fz = -Math.cos(st.yaw), lx = -Math.cos(st.yaw), lz = Math.sin(st.yaw), k = .4 * u(t, 'bowled'); return cam([m.x - fx * (4.6 - k) + lx * 3.4, G0 + 1.0, m.z - fz * (4.6 - k) + lz * 3.4], [m.x + fx * .6, G0 + 1.2, m.z + fz * .6], 44); }, onFilm(impacts.filter(i => i.to === C.bogs[6].name))),
    // through (round 04, F5): low beyond Chu's centre on its north side: the point pulling up beyond it, Chu's men running back past the lens
    through: turning('through', t => { const k = u(t, 'through'); return cam([-50 + .4 * k, G0 + 7.5 - .2 * k, -14], [-30, G0 + .5, -2], 44); }, { deg: 36, up: -2.5 }),   // (from the north-west, 7.5 m up: the wedge pulled up below, the centre's two halves running back and apart; the first bundle's low lens stood in the right troop as it pulled up)
    // V (round 04, F5): the ONE wide (CAMERA_SHOTS.md 20) for its first second, then craning down to the knee ahead of fi1's front as it runs into
    // the breach (army-rush-battle's atTheLens: backing at 0.6 of their speed, so they come at the lens)
    // (round 05, critic 2's R4: at the knee by 1.6 s in, then beside the runners as CAMERA_SHOTS 7: travelCam, 0.5 m up, gaining 0.5 m/s)
    // (round 05: the lens follows the foot's front only while it runs; after, the front is wherever the man furthest west hunts, and the lens
    //  jumped 11.7 m to the troop's other side at 46.25 as that front turned back: check-film-crowdcam, the lens inside a man)
    pour: (() => { const tStop = filmAt(P.TIMES.footRun + 3.3), tc = travelCamS(t => footFront('fi1', BT(t)), { side: -1, dist: 5.5, height: .5, ground: G0, lookUp: 1.05, ahead: 1.5, gain: .5, from: ST.pour, fov: 42 });
      return t => { const k = smooth(ST.pour, ST.pour + 1.4, t), q = u(t, 'pour'),   /* (round 05: down from the first frame; the user at 0:42: a held wide of many) */ lo = (() => { const c0 = tc(Math.min(t, tStop)), c = { ...c0, pos: c0.pos.clone(), look: c0.look.clone() }, go = Math.max(0, t - tStop) * .35, d = c.look.clone().sub(c.pos).setY(0).normalize(); c.pos.addScaledVector(d, go); c.look.addScaledVector(d, go); return c; })() /* (then where the run ended it pushes in 0.35 m a second: a travelling lens over a front that stops turned to the troop's other side, and a lens at rest is dead: check-film-camera) */, W = [MID.x + 18 + 1.2 * q, G0 + 9, MID.z + 18], WL = [MID.x - 2, G0, MID.z - 2], lp = [lo.pos.x, lo.pos.y, lo.pos.z], ll = [lo.look.x, lo.look.y, lo.look.z];
        return cam(W.map((x, i) => lerp(x, lp[i], k)), WL.map((x, i) => lerp(x, ll[i], k)), 42); }; })(),
    // the grass at knee height: the two pairs each in his own room, the masses a soft band behind them (FR 9:55.9)
    // (the two men cut down in it shake and punch the lens, as every blow a shot sees: check-film-camera found it still on both)
    grass: impactCam(t => { const p = SPOT.grass.pos, k = .04 * u(t, 'grass'); return cam([p[0] + (MID.x - p[0]) * k, G0 + .55, p[1] + (MID.z - p[1]) * k], [MID.x, G0 + 1.15, MID.z], 46); }, onFilm(impacts.filter(i => (i.by === C.allies[0].name || i.by === C.jins[0].name) && (i.weight ?? 1) >= 3))),
    // with the runners, closing on them; a runner crosses the lens on the last frames
    runners: t => { const b = BT(t), [x, z] = lensRun(b); return cam([x, G0 + 1.0, z], [Lx(b) + .6, G0 + 1.35, RZ], 40); },
    // one fight, the battle soft behind (FR 9:58.4-9:58.97): past the attacker's sword shoulder, closing a little
    // (round 04, F6: SWORD_FIGHT.md's pace and shots, CAMERA_SHOTS.md 19: twoSharp two-shots at the knee, fightTier shakes, the decisive in slow motion on the battle's clock)
    duel: impactCam(twoSharp(lensAt('duel', FS.duel.two, .75, 1.25, 40), C.allies[7], C.bogs[7]), onFilm(impacts.filter(i => i.by === C.allies[7].name || i.to === C.allies[7].name)), { tier: fightTier }),
    duel2: impactCam(twoSharp(lensAt('duel2', FS.duel.close, .9, 1.0, 42, .06), C.allies[7], C.bogs[7]), onFilm(impacts.filter(i => i.by === C.allies[7].name || i.to === C.allies[7].name)), { tier: fightTier }),
    duel3: impactCam(twoSharp(lensAt('duel3', FS.duel.side, .7, 1.1, 40, .04), C.allies[7], C.bogs[7]), onFilm(impacts.filter(i => i.by === C.allies[7].name)), { tier: fightTier }),   // (round 05: the cut that decides a long level cut, broadside to a side two-shot at the knee, both whole, the man folding in the slow frames: SWORD_FIGHT V)
    duel4: lensAt('duel4', FS.duel.down, .6, .5, 40, .05, [DUEL.vMark.x, DUEL.vMark.z]),   // (round 05: from beyond the man down, 0.6 m up, the attacker behind him: at 0.4 m a block of the ground filled the lower third)
    axe: impactCam(closeCam('axe', SPOT.axe, 1.2, 40, .1), onFilm(impacts.filter(i => i.by === C.tusker.name))),
    board: impactCam(twoSharp(lensAt('board', FS.board.two, .75, 1.25, 40), C.balin, C.bogs[1]), onFilm(impacts.filter(i => i.to === C.balin.name || i.by === C.balin.name)), { tier: fightTier }),
    board2: impactCam(twoSharp(lensAt('board2', FS.board.two, .6, 1.0, 42, .04), C.balin, C.bogs[1]), onFilm(impacts.filter(i => i.by === C.balin.name)), { tier: fightTier }),
    board3: impactCam(twoSharp(lensAt('board3', FS.board.side, .7, 1.1, 40, .04), C.balin, C.bogs[1]), onFilm(impacts.filter(i => i.by === C.balin.name)), { tier: fightTier }),   // (round 05: the cut that decides a long level cut, broadside to a side two-shot at the knee, both whole, the man folding in the slow frames: SWORD_FIGHT V)
    board4: lensAt('board4', FS.board.down, .6, .5, 40, .05, [BOARD.vMark.x, BOARD.vMark.z]),   // (round 05: from beyond the man down, 0.6 m up, the attacker behind him: at 0.4 m a block of the ground filled the lower third)
    // from high over the breach: the foot in Chu's broken centre, the two halves of Chu apart to the north and the south, the wedge behind them
    split: turning('split', t => { const k = ease(u(t, 'split') / 3.5); return cam([-10 + 3 * k, 40 + 3 * k, 38 - 2 * k], [-30, G0, -1], 46); }, { deg: 50, up: 4 }),
  };
  const SUBJECT = { open: [], shamans: SH.slice(0, 4).map(k => k.fig), glowhit: GLOW_MEN, staff: [W], bolt: [], throw: [TH], fire: MATES.map(m => m.fig),
    behind: AK.slice(1, 3).map(k => k.fig), galen: [C.galen], loose: AK.slice(0, 4).map(k => k.fig), draw: [SK.fig], slow: [SK.fig], hit2: [S2.fig], sky: [], land: [STRUCK[0].fig, STRUCK[2].fig], volleys: AK.map(k => k.fig), thin: [],
    march: [], files: [], horse: [C.riders[0]], atlens: [C.riders[0]], above: [], into: [C.bogs[10], C.bogs[11], C.riders[0]], saddle: [C.bogs[5], C.riders[1]], bowled: [C.bogs[6], C.riders[BOWLER]],   /* (the struck man first: his face is the shot's, act VIII's cut5 and bowl8; the camera check read the rider's back) */ through: [C.riders[0]],
    pour: [], grass: [C.allies[0], C.bogs[8], C.jins[0], C.bogs[9]], runners: [C.allies[8]], duel: [C.allies[7], C.bogs[7]], duel2: [C.allies[7], C.bogs[7]], duel3: [C.bogs[7], C.allies[7]], duel4: [C.bogs[7]], axe: [C.tusker, C.bogs[0]], board: [C.balin, C.bogs[1]], board2: [C.balin, C.bogs[1]], board3: [C.bogs[1], C.balin], board4: [C.bogs[1]], split: [] };
  const CLOSE = new Set(['behind', 'galen', 'draw', 'hit2', 'into', 'saddle', 'bowled', 'duel', 'duel2', 'duel3', 'axe', 'board', 'board2', 'board3']);
  const shots = CUT.map(s => ({ at: s.at, scene: s.scene, name: s.name, id: s.id, cam: cams[s.id], subject: SUBJECT[s.id] ?? [], ...(CLOSE.has(s.id) ? { side: 'face' } : {}), ...(s.id === 'draw' ? { smear: SEQ2.shots[0].smear } : s.id === 'slow' ? { smear: SEQ2.shots[1].smear } : {}) }));

  // ---- what the archery check reads: every hero shot a viewer sees, with its archer and what it strikes (scene time; the archer's shot's own clock)
  const sceneEnd = b => { const t = filmAt(b), i = Math.max(0, CUT.findLastIndex(s => t >= s.at - 1e-6)), sc = CUT[i].scene; let j = i; while (CUT[j + 1]?.scene === sc) j++; return (CUT[j + 1]?.at ?? CUT.end) - F; };
  const sceneStart = b => { const t = filmAt(b), i = Math.max(0, CUT.findLastIndex(s => t >= s.at - 1e-6)), sc = CUT[i].scene; let j = i; while (CUT[j - 1]?.scene === sc) j--; return CUT[j].at; };
  glowSeqs.forEach((q, i) => q.list.forEach(sh => audit.push({ who: sh.name, archer: SH[i].archer, shot: sh, target: { fig: GLOW_MEN[i], name: GLOW_MEN[i].name }, from: sceneStart(sh.flight.hit), until: sceneEnd(sh.flight.hit) })));
  archerSeqs.forEach((q, i) => q.list.forEach(sh => audit.push({ who: sh.name, archer: AK[i].archer, shot: sh, target: /into a man/.test(sh.name) ? { fig: STRUCK[i === 1 ? 0 : 2].fig, name: STRUCK[i === 1 ? 0 : 2].fig.name } : null, ...(sh.release > TM2.cut ? { clock: BT, film: filmAt } : {}), from: sceneStart(sh.flight.hit), until: sceneEnd(sh.flight.hit) })));
  const shot2 = SEQ2.loose.shots.list[0]; shot2.name = `II: ${SK.fig.name}, the archer's shot`;
  audit.push({ who: shot2.name, archer: SK.archer, shot: shot2, clock: SEQ2.clock, film: filmAt, target: { fig: S2.fig, name: S2.fig.name }, from: ST.draw, until: ST.sky - F });
  const glow = { shots: glowSeqs.map((q, i) => ({ ...q.list[0], eyes: SH[i].fig.userData.eyes, bow: s => SH[i].fig.props.bow.getWorldPosition(v(0, 0, 0)), seat: null, target: GLOW_MEN[i].name, name: q.list[0].name })),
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
    GLOW_MEN.forEach((f, j) => out.push({ fig: f, crowd: 'qi', state: j === 3 && glowDown && b >= glowDown.at + .5 ? lying(f, glowDown, b, WEST) : standing(GT[j].x, GT[j].z, WEST, { guard: b > T_SEE ? 1 : 0 }) }));
    MATES.forEach(m => out.push({ fig: m.fig, crowd: 'qi', state: b >= m.fall.at + .6 ? lying(m.fig, m.fall, b, WEST) : standing(m.x, m.z, WEST, { guard: 1 }) }));
    STRUCK.forEach(m => out.push({ fig: m.fig, crowd: 'chu', state: m.down && b >= m.down.at + .6 ? lying(m.fig, m.down, b, m.yaw) : standing(m.x, m.z, m.yaw, { guard: .6 }) }));
    // (round 05: from the blow on, so the body is there from the next shot's first frame: at +0.6 and +0.8 s it appeared in view, check-film-looks)
    for (const c of [CUT0, CUT1]) if (b >= c.down.at) out.push({ fig: c.victim, crowd: 'chu', state: lying(c.victim, c.down, b, EAST) });
    if (b >= BOWLED.at) out.push({ fig: BOWLED.fig, crowd: 'chu', state: lying(BOWLED.fig, BOWLED.fall, b, BOWLED.yaw) });
    for (const fn of [...MEET, DUEL, AXE, BOARD]) {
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
  const subjectsAt = (id, b) => { const riders = (HEROES[id] ?? []).map(i => { const q = PATHS[i].at(b); return [q.x, q.z]; });
    if (id === 'into') return [markOf(CUT0.mark), ...(BRACER ? [[BRACER.x, BRACER.z]] : []), ...riders];
    if (id === 'saddle') return [markOf(CUT1.mark), ...riders];
    if (id === 'bowled') return [[BOWLED.x, BOWLED.z], ...riders];
    if (CAV_SHOTS.has(id)) return riders;
    if (id === 'grass') return [...pairMarks(MEET[0]), ...pairMarks(MEET[1])];
    if (/^duel/.test(id)) return pairMarks(DUEL);
    if (/^board/.test(id)) return pairMarks(BOARD);
    if (id === 'axe') return pairMarks(AXE);
    return []; };
  return {
    subjectsAt, direct: { strike, archers, foot, wedge, breach }, standIns, onFilm, shots, cams, cuts: CUT.map(s => s.at), impacts, events, audit, glow, blows, hidden, crystalAt, SEQ2,
    // the riding audit's mounts (cineRide.auditRide, as horseRidingMoves.js lists its own): the three hero riders, reins in the left fist, while they are on
    rideAudit: { mounts: C.riders.map((r, i) => ({ name: `IV: ${r.name}`, horse: C.horses[i], rider: r, from: ST.horse, to: ST.pour - F, hands: 'left', shown: t => (HEROES[idAt(t)] ?? []).includes(i) })), troops: [], fallen: [] },
    handOfThrower, paths: PATHS, mounts: MOUNTS, riderIds: RIDER_IDS,
    seqs: { shamans: glowSeqs, fore: foreSeq, archers: archerSeqs }, kits: { shamans: SH, archers: AK }, struck: STRUCK, mates: MATES, glowMen: GLOW_MEN, bowled: BOWLED,
    fights: { MEET, DUEL, AXE, BOARD, CUT0, CUT1 }, bracer: BRACER, fa: FA, fb: FB, mid: MID,
    // every attack the men beside it answer (round 05, the user's note at 0:11; cineArmyBattle startle): the glowing arrows on the shield line, the
    // archers' and the riders' blows on Chu (3.5 m round each; 7 m round a glowing arrow, whose sparks hang), the bolt and the two fires (4 m and 4 m a unit of size round them); the side is the
    // side attacked. (The fights' own blows are left out: a man in a fight is busy; the breach's men going down are the battle's own downs.)
    startleEvents: [...impacts.filter(q => /^(shaman|archer|rider|horse)/.test(q.by ?? '')).map(q => ({ t: q.t, at: [q.at[0], q.at[2]], r: /^shaman/.test(q.by) ? 7 : 3.5, kind: 'arrow', by: q.by, to: q.to, res: q.res, side: /^shaman/.test(q.by) ? 'ally' : 'chu' })),
      ...P.BLASTS.map(q => ({ t: q.t, at: [q.at[0], q.at[2]], r: 4 + 4 * q.size, kind: q.kind, by: q.kind === 'bolt' ? 'the bolt' : 'fire', to: null, side: 'ally' })),
      // (round 05, the user at 0:42: the defenders react too: the foot's run reaching Chu's remnant, 9 m round each front, every 0.8 s of it)
      ...['fi1', 'fi2'].flatMap(u_ => [1.6, 2.4, 3.2].map(dt => { const tt = P.TIMES.footRun + dt, f = footFront(u_, tt); return { t: tt, at: [f.x, f.z], r: 9, kind: 'charge', by: u_, to: null, side: 'chu' }; }))].sort((a, b) => a.t - b.t),
    times: { ...TM, tShock: CUT0.hit, tSaddle, tBowl, order: ORDER, wipe: T_WIPE }, heroes: HEROES, spots: SPOT,
    hideArrows: () => { for (const q of [...glowSeqs, foreSeq, ...archerSeqs]) q.hideArrows(); SEQ2.arrow.visible = false; if (SEQ2.streak) SEQ2.streak.visible = false; },
  };
}
