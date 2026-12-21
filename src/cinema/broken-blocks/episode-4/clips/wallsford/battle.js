// The Battle of Wallsford (STORY.md IV.2-IV.4; clips 27-32): the hosts, man by man, on one clock, played once per page by cineArmyBattle, so every clip
// of the battle draws the same men in the same places (PLAN.md 3-4). A clip plays the battle forward from PT.from to its own window's end (battle({ to })):
// the run is the same simulation as far as it goes, so clip 28's first second is clip 27's last.
//
// The clock is `w` (seconds): 0 is the last word of Zoltan's "Chu—forward!" (clip 27, t 15.5). CLIPS gives each clip's window.
//
// What changed from the alliance-rush test's plan (allianceRushPlan.js): the alliance's blocks are Jin's (the anvil of axemen, the archers, the Upper Army's
// riders in sight; the Lower Army behind the north-west hills and the Central Army in the south-west fold, unseen); Chu keeps its terrace and its bank, its
// three blocks are its centre (two) and its reserve, with its wings as the story sets them (the allies on the right, north; Chu's own on the left);
// Chu's whole host comes on across its terrace and halts at the bank's edge (the test's chuIn and chuHalt); at the order only the centre goes, down the
// bank and on at the double behind its boards to a stand 35 m from the anvil, where the first volley falls on it. The volleys are the film's own (volley()),
// not the engine's: each arrow ends in a board or in the earth between the men, none in a man (the story: the boards go up; an arrow stands in a board).
import * as AB from '../../../../cineArmyBattle.js';
import * as R from '../../../../cineRide.js';
import { flightArc } from '../../../../cineArchery.js';
import { copyY, standY, G0 } from './field.js';
import { HORSE_SIZE } from './hosts.js';

export const FPS = 30;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

/** The battle's clock (w). Only what clip 27 plays is in the plans yet; the rest are PLAN.md 4's marks for clips 28-32. */
export const PT = {
  from: -16, chuIn: -15, chuHalt: -5.3, butt: -5.0, order: 0,
  cenGo: .3, cenStand: 21.8, cenStandX: -14,     // the centre: steps off, leaps the bank (w 0.6-1.8), on at the double (3 m/s) to its stand
  volley1: 21.7, flight: 2.3,                    // George's arm down; each arrow's time in the air
  lowerOut: 30.5, hogHit: 40.5, rightBreak: 48, zoBait: 70, hughFist: 73.5, upperWheel: 75, struck: 83, pursuitEnd: 100,
  casOrder: 106, wedge: 124, upperBack: 131, anvilCharge: 141, meet: 147, leap: 148, drumsTire: 166, bearer: 175, rout: 185, end: 215,
};
export const CLIPS = { 27: [-15.5, 30.5], 28: [30.5, 68], 29: [68, 105], 30: [105, 140], 31: [140, 185], 32: [185, 215] };
/** The men who have fallen (from clip 28 on): { id, at: w, x, z, yaw } ... a man seen down stays where he fell in every later clip. Clip 27: none. */
export const FALLEN = [];

// ------------------------------------------------------------------ the hosts (PLAN.md 3)
export const HORSE_BODY = size => ({ length: 2.3 * size / 1.12, width: 1.0 * size / 1.12 });
const HOG_BODY = { length: 2.6, width: 1.5 };
export const HOGS = [['hog0', -84.5, -90], ['hog1', -84.8, -93.4], ['hog2', -84.8, -86.6], ['hog3', -85.6, -96.6], ['hog4', -85.6, -83.4]];   // (hog0 is Tusker-Khan's)
export const CHU_BACK = 15;   // m Chu's host comes on across its terrace before it halts
const JIN_FOOT = [['jinAnvilN', -49, -8, 12, 5, 21], ['jinAnvilS', -49, 8, 12, 5, 22]];
const CHU_CEN = [['chuCenN', 51, -12, 14, 6, 41], ['chuCenS', 51, 12, 14, 6, 42]];
const CHU_WINGS = [['allyFoot', 51, -31, 12, 4, 43], ['chuLeft', 51, 31, 12, 4, 45], ['chuRes', 64, 0, 16, 4, 47]];
export function makeUnits() {
  const foot = (id, side, x, z, cols, rows, facing, seed, o = {}) => AB.makeUnit({ id, side, rows, cols, anchor: [x, z], facing, spacing: 1.4, seed, strength: 1, jitter: .2, knots: { share: 0, size: [4, 6], ahead: [0, 0] }, ...o });
  const horse = (id, side, x, z, cols, rows, facing, seed, o = {}) => AB.makeUnit({ id, side, kind: 'horse', rows, cols, anchor: [x, z], facing, spacing: 3.0, rowGap: 4.4, seed, jitter: .2, knots: { share: 0, size: [2, 3], ahead: [0, 0] }, strength: 1.1, body: HORSE_BODY(HORSE_SIZE), ...o });
  return [
    ...JIN_FOOT.map(([id, x, z, c, r, seed]) => foot(id, 'jin', x, z, c, r, [1, 0], seed, { weapon: 'axe' })),
    AB.makeUnit({ id: 'jinArch', side: 'jin', rows: 2, cols: 20, anchor: [-61, 0], facing: [1, 0], spacing: 1.5, seed: 26, jitter: .12, knots: { share: 0, size: [4, 6], ahead: [0, 0] }, weapon: 'bow', shield: false }),
    horse('jinUpper', 'jin', -52, 46, 6, 3, [1, 0], 28),
    foot('jinPigs', 'jin', -95, -90, 6, 5, [1, 0], 30, { spacing: 1.5, weapon: 'axe', shield: false }),
    ...HOGS.map(([id, x, z], k) => AB.makeUnit({ id, side: 'jin', kind: 'horse', rows: 1, cols: 1, anchor: [x, z], facing: [1, 0], seed: 61 + k, knots: { share: 0, size: [1, 1], ahead: [0, 0] }, jitter: 0, strength: 1.3, body: HOG_BODY })),
    horse('jinCentralR', 'jin', -94, 98, 6, 2, [0, -1], 33),
    foot('jinCentralF', 'jin', -96, 109, 6, 5, [0, -1], 34, { weapon: 'axe' }),
    ...CHU_CEN.map(([id, x, z, c, r, seed]) => foot(id, 'chu', x + CHU_BACK, z, c, r, [-1, 0], seed)),
    ...CHU_WINGS.map(([id, x, z, c, r, seed]) => foot(id, 'chu', x + CHU_BACK, z, c, r, [-1, 0], seed)),
    horse('allyRiders', 'chu', 52 + CHU_BACK, -51, 8, 2, [-1, 0], 44, { spacing: 2.8 }),
    horse('chuRiders', 'chu', 52 + CHU_BACK, 48, 5, 2, [-1, 0], 46),
  ];
}
export const UNITS = makeUnits();
/** Every man, in the battle's order (cineArmyBattle numbers them unit by unit, slot by slot). */
export const MEN = UNITS.flatMap(u => u.slots).map((s, idx) => ({ ...s, idx }));

/** The plans: Chu comes on across its terrace at 1.55 m/s and halts at its edge; at the order its centre goes; everything else stands (clip 27). */
export function makePlans() {
  const S = PT.from, stand = (x, z) => ({ route: [[S, x, z], [PT.end, x, z]] });
  const chuOn = (x, z) => [[S, x + CHU_BACK, z], [PT.chuIn, x + CHU_BACK, z], [PT.chuHalt, x, z]];
  const plans = {};
  for (const u of UNITS) plans[u.id] = stand(...u.anchor);
  for (const [id, x, z] of CHU_CEN) plans[id] = { route: [...chuOn(x, z), [PT.cenGo, x, z], [PT.cenGo + .5, x - .8, z], [PT.cenStand, PT.cenStandX, z], [PT.end, PT.cenStandX, z]] };
  for (const [id, x, z] of CHU_WINGS) plans[id] = { route: [...chuOn(x, z), [PT.end, x, z]] };
  plans.allyRiders = { route: [...chuOn(52, -51), [PT.end, 52, -51]] };
  plans.chuRiders = { route: [...chuOn(52, 48), [PT.end, 52, 48]] };
  plans.jinArch.hold = true;
  return plans;
}
const BATTLES = new Map();
/** The battle, played forward once from PT.from to `to` (a clip's window's end and a second more). */
export function battle({ to = CLIPS[27][1] + 1 } = {}) {
  if (!BATTLES.has(to)) BATTLES.set(to, AB.createBattle({ units: UNITS, plans: makePlans(), from: PT.from, to }));
  return BATTLES.get(to);
}

// ------------------------------------------------------------------ the crowds of hosts.js, from the battle's record
export const CROWDS = { jinFoot: ['jinAnvilN', 'jinAnvilS', 'jinCentralF'], jinArch: ['jinArch'], pigs: ['jinPigs'], chuFoot: ['chuCenN', 'chuCenS', 'chuLeft', 'chuRes'],
  allyFoot: ['allyFoot'], jinRider: ['jinUpper', 'jinCentralR'], chuRider: ['chuRiders'], allyRider: ['allyRiders'] };
const RIDERS = new Set(['jinRider', 'chuRider', 'allyRider']);
const PHASES = new WeakMap();
/** A rider's horse's stride phase at w, integrated once over the record (allianceRushCrowds.js). */
function phaseOf(B, idx, w) {
  if (!PHASES.has(B)) PHASES.set(B, new Map());
  const P = PHASES.get(B);
  if (!P.has(idx)) { const a = new Float32Array(B.NF); let p = AB.rnd(idx, 5) * 2 * Math.PI; for (let f = 0; f < B.NF; f++) { const sp = B.record.SPD[f * B.N + idx]; if (sp > .3) p += 2 * Math.PI / B.fps / R.strideTime(Math.max(.6, sp), HORSE_SIZE); a[f] = p; } P.set(idx, a); }
  const arr = P.get(idx), fr = clamp((w - B.from) * B.fps, 0, B.NF - 1), f0 = Math.floor(fr), f1 = Math.min(B.NF - 1, f0 + 1);
  return arr[f0] + (arr[f1] - arr[f0]) * (fr - f0);
}
/**
 * Every copy's entry at w (the place's own coordinates, y set): { jinFoot: [...], ... }. o.hide(id): the men a full figure stands in for; o.only: crowds;
 * o.mod(e, st, w): a clip's own change to an entry; o.volley: the volley whose archers draw (their e.draw) and whose target boards go up.
 */
export function lists(B, w, { hide = () => false, only = null, mod = null, volley = null } = {}) {
  const L = {};
  for (const [crowd, units] of Object.entries(CROWDS)) {
    L[crowd] = [];
    if (only && !only.includes(crowd)) continue;
    for (const u of units) for (const st of B.list(u, w)) {
      if (hide(st.id)) continue;
      const sp = st.speed ?? 0;
      let e;
      if (RIDERS.has(crowd)) e = { ...AB.copyPose(st, { i: st.idx, t: w }), key: st.id, phase: phaseOf(B, st.idx, w), stride: clamp(sp / 10), gallop: clamp((sp - 6) / 6), y: standY(st.x, st.z) };
      else { e = { ...AB.copyPose(st, { i: st.idx, t: w }), key: st.id, expr: 'grim' }; e.y = copyY(e.x, e.z, sp); }
      if (crowd === 'jinArch') { if (B.byId(st.id).row === 0) e.crouch = .75; if (volley) e.draw = volley.drawOf(st.id, w); }
      if (volley && (u === 'chuCenN' || u === 'chuCenS')) { const k = volley.boardsOf(st.id, w); if (k > 0) { e.armL = lerp(e.armL ?? .62, 2.62, k); e.elbowL = lerp(e.elbowL ?? .62, .42, k); e.headPitch = (e.headPitch ?? 0) - .14 * k; e.guard = 0; e.crouch = Math.max(e.crouch ?? 0, .12 * k); } }
      // (the bank: a man in the air off its edge tucks his legs, and lands in a crouch: allianceRushCrowds.js)
      if (sp > 1.5 && e.x < 48 && e.x > 43.5) { const d = 48 - e.x, air = e.y > G0 + .02; e.crouch = Math.max(e.crouch ?? 0, air ? .3 * smooth(0, 1, d) : .45 * (1 - smooth(2.2, 4.2, d))); }
      if (mod) mod(e, st, w);
      L[crowd].push(e);
    }
  }
  return L;
}
/** The hoglins' places at w (the place's own coordinates): [{ id, x, z, yaw, speed }]. */
export const hogsAt = (B, w) => HOGS.map(([id]) => { const st = B.list(id, w)[0]; return { id, x: st.x, z: st.z, yaw: st.yaw, speed: st.speed ?? 0 }; });

// ------------------------------------------------------------------ the volleys: the film's own
/**
 * One volley of Jin's archers on Chu's centre: each archer draws at a moment of his own in the seconds before the order (`draws`: from how long before),
 * looses 0.2-0.5 s after it, each on his own frame, and his arrow flies its arc (cineArchery.flightArc, `flight` s) into a board raised over a man's head
 * (62%) or into the earth between two men. The centre's boards go up as the arrows come over the top of their arc, each man at his own moment.
 * -> { arrows: [{ by, release, hit, f, tip, dir, kind, on }], drawOf(id, w), boardsOf(id, w), at(w) -> [{ tip, d, streak, len }] (the place's own) }.
 */
export function volley(B, { order = PT.volley1, flight = PT.flight, seed = 5, draws = 1.6, near = [] } = {}) {
  const tLand = order + .5 + flight, targets = [...B.list('chuCenN', tLand), ...B.list('chuCenS', tLand)];
  const archers = B.list('jinArch', order), used = new Set(), arrows = [];
  archers.forEach((st, i) => {
    let fr = Math.round((.2 + .3 * AB.rnd(i, seed)) * FPS); while (used.has(fr) && fr < 16) fr++; used.add(fr);
    const release = order + fr / FPS, m = targets[Math.floor(AB.rnd(i, seed + 1) * targets.length)], board = AB.rnd(i, seed + 2) < .62;
    const tip = board ? [m.x - .04 + .2 * (AB.rnd(i, seed + 3) - .5), G0 + 2.06 + .05 * AB.rnd(i, seed + 4), m.z + .1 + .3 * (AB.rnd(i, seed + 5) - .5)]
      : (() => { const x = m.x + .7 * (AB.rnd(i, seed + 6) < .5 ? 1 : -1), z = m.z + .7 + .3 * (AB.rnd(i, seed + 7) - .5); return [x, standY(x, z) - .1, z]; })();
    const from = [st.x + .4, standY(st.x, st.z) + (B.byId(st.id).row === 0 ? 1.05 : 1.48), st.z], f = flightArc({ from, to: tip, release, time: flight + .3 * (AB.rnd(i, seed + 8) - .5) });
    const d = f.at(f.hit - 1e-3).dir;
    arrows.push({ by: st.id, release, hit: f.hit, f, tip, dir: [d.x, d.y, d.z], kind: board ? 'board' : 'earth', on: board ? m.id : null, near: near.includes(st.id) });
  });
  const byArcher = new Map(arrows.map(a => [a.by, a]));
  const drawStart = id => { const a = byArcher.get(id); return a.release - .45 - draws * AB.rnd(id.length + a.release * 7, seed + 9); };
  const top = Math.min(...arrows.map(a => a.release + (a.hit - a.release) * .45));
  return {
    arrows, order, top,
    /** an archer copy's draw (0..1): up over 0.4 s at his own moment, held, loosed at his release, then the next arrow not yet nocked */
    drawOf(id, w) { const a = byArcher.get(id); if (!a) return 0; if (w >= a.release) return 0; const s = drawStart(id); return smooth(s, s + .4, w); },
    /** a man of the centre's board over his head (0..1): up as the arrows come over the top of their arc, each at his own moment, and kept up */
    boardsOf(id, w) { const s = top - .25 + .55 * AB.rnd(B.byId(id)?.idx ?? 0, seed + 11); return smooth(s, s + .35, w); },
    /** the arrows at w: in the air (with a streak behind), or standing where they ended */
    at(w, { skip = () => false } = {}) {
      const out = [];
      for (const a of arrows) {
        if (w < a.release || skip(a)) continue;
        if (w < a.hit) { const p = a.f.at(w); out.push({ tip: [p.pos.x + p.dir.x * .47, p.pos.y + p.dir.y * .47, p.pos.z + p.dir.z * .47], d: [p.dir.x, p.dir.y, p.dir.z], streak: clamp(p.vel.length() * .045, 0, 1.6) }); }
        else out.push({ tip: a.tip, d: a.dir, streak: 0, len: a.kind === 'earth' ? .82 : .9 });
      }
      return out;
    },
  };
}
