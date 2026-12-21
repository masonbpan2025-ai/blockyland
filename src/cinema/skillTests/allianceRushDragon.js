// Chu's dragon through the Alliance Rush (film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY-alliance-rush.md section 2.7),
// on the battle's clock: where it is and how it holds itself at any second, by cineDragon's stride and flight. Seen four
// ways, as the reference's is (PILLAGER_RUSH_NOTES.md section 7): it strides behind Chu's centre block, takes wing and
// crosses the gap as the hosts close, breathes on the alliance at the meeting, and is on the ground at the end.
//   -13 .. -9.5   comes on behind the centre block at a walk, and stands
//   -1.3 .. -.3   the order: its head rises, its wings open by half, it roars
//     0 .. 5      runs behind the centre block (off the terrace at 2.5 s)
//     5 .. 6.2    takes wing                      6 .. 10.4  crosses the gap north of the middle, climbing, and banks south
//  10.9 .. 12.5   breathes along the alliance's south end (BREATH: the stream's two ends by the second). Round 02: 1.9 s
//                 later than round 01's, after the wing's first blades have crossed (the cut shows the clash, then the fire)
//  12.6 .. 26     climbs away, round the north of the field, and comes back over the alliance
//  27.2 .. 27.7   Qi's arrows reach it (ARROWS): it throws its head back, rolls, and loses height
//  28.9 .. 29.6   comes down on the south wing (LANDS), heading south-south-west as it flew in
//  30.4 .. 31.9   rears, wings up, and roars      32 .. 32.35   takes the hoglin that charges it in its jaws and throws it
import { stride, flight, mixState, flung, DRAGON } from '../cineDragon.js';
import { GY, TERRACE, PT, FIELD } from './allianceRushPlan.js';

export const SIZE = 1.4, CYCLE = 5.6;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, sm = (a, b, x) => ease((x - a) / (b - a));
const pulse = (t, a, b, c, d) => sm(a, b, t) * (1 - sm(c, d, t));
const UP = DRAGON.stand * SIZE;
/** The ground under the dragon: where it comes down off the terrace the bank is cut into a step a block high (allianceRushField.js, STEP): its feet go down the step, its body rides a ramp over it. */
export const STEP = { x: [46, 48], z: [-9, 9] };
export const dragonFeet = x => (x >= STEP.x[1] ? GY + TERRACE : x >= STEP.x[0] ? GY + TERRACE / 2 : GY), dragonGround = x => GY + TERRACE * sm(43.5, 50.5, x);
export const LANDS = FIELD.dragonLands, T = { roar: -1.3, lift: 5.0, breath: [10.9, 12.5], hit: 27.3, touch: 29.45, rear: 30.4, snatch: 32.0, throw: 32.35 };
/** The breath's two ends: from its mouth (the film gives mouthAt, baked from the figure) to the ground it sweeps. */
export const BREATH_TO = t => { const k = clamp((t - T.breath[0]) / (T.breath[1] - T.breath[0])), a = k < .5 ? [[-2.5, 24], [-4.5, 36], k * 2] : [[-4.5, 36], [-4.5, 47.5], k * 2 - 1]; return [lerp(a[0][0], a[1][0], a[2]), GY, lerp(a[0][1], a[1][1], a[2])]; };
/** It lands along LAND_DIR (a bearing of 200 degrees). ON(m, lat): the point m metres before LANDS on its way in, lat metres to its right. */
export const LAND_DIR = [Math.sin(200 * Math.PI / 180), -Math.cos(200 * Math.PI / 180)];
export const ON = (m, lat = 0) => [LANDS[0] - LAND_DIR[0] * m - LAND_DIR[1] * lat, LANDS[1] - LAND_DIR[1] * m + LAND_DIR[0] * lat];
/** The hoglin it throws: where the beast runs at it from, and where the jaws let it go to. */
export const HOG_CHARGE = { from: [LANDS[0] + 24, LANDS[1] - 3], at: T.snatch, throwVel: [-9, 3.5, 6] };

export function createDragonPlan() {
  const g = (x) => dragonGround(x), X0 = FIELD.dragon[0];
  const walkIn = stride([[PT.chuIn, X0 + 2 * CYCLE, 0], [PT.chuIn + 1.5, X0 + 2 * CYCLE - 4.5, 0], [PT.chuHalt - .5, X0 + 2.2, 0], [PT.chuHalt + .4, X0, 0]], { size: SIZE, ground: dragonFeet, body: g, L: CYCLE, halt: true });
  const runOut = stride([[0, X0, 0], [.9, X0 - 1.8, 0], [5.0, X0 - 24.6, 0], [6.8, X0 - 34.7, 0]], { size: SIZE, ground: dragonFeet, body: g, L: CYCLE });
  const Y = h => GY + h;
  const fly = flight([
    [5.0, X0 - 24.6, Y(UP), 0], [5.7, X0 - 29, Y(5.4), 0], [6.5, X0 - 36.5, Y(9.5), -1], [7.4, 19, Y(13.5), -4], [8.4, 7, Y(16), -12], [9.4, -3, Y(17), -6], [10.2, -2, Y(16), 6], [10.9, .5, Y(15), 17], [11.8, -1.5, Y(14), 30.5],
    [12.6, -6.5, Y(14.5), 42.5], [13.7, -21, Y(18), 54], [15.3, -46, Y(26), 56], [17.6, -74, Y(34), 30], [20.2, -70, Y(38), -18], [22.8, -30, Y(36), -50], [24.7, 2, Y(30), -30], [26.0, 6, Y(25), -6],
    [27.3, ...ON(38.4), Y(20)].map((v, i, a) => (i === 3 ? a[2] : i === 2 ? a[3] : v)), [28.2, ...ON(23.4), Y(14)].map((v, i, a) => (i === 3 ? a[2] : i === 2 ? a[3] : v)), [28.9, ...ON(11.9), Y(8)].map((v, i, a) => (i === 3 ? a[2] : i === 2 ? a[3] : v)),
    [29.5, ...ON(3.4), Y(UP + .2)].map((v, i, a) => (i === 3 ? a[2] : i === 2 ? a[3] : v)), [30.2, ...ON(-2), Y(UP)].map((v, i, a) => (i === 3 ? a[2] : i === 2 ? a[3] : v)),
  ], { size: SIZE });
  // (it lands on its way in and turns to its left as it stops, toward the men who come at it from the east)
  const landed = stride([[29.3, ...ON(4.6)], [29.9, ...ON(2.2)], [30.5, ...ON(.5, -.5)], [31.1, ...ON(-.4, -1.7)]], { size: SIZE, ground: GY, L: CYCLE, halt: true });
  /** Its state at battle time s (for fig.pose). */
  function at(s) {
    let st;
    if (s < 0) st = walkIn(s);
    else if (s < T.lift) st = runOut(s);
    else if (s < T.lift + 1.2) st = mixState(runOut(s), fly(s), ease((s - T.lift) / 1.2));
    else if (s < T.touch - .55) st = fly(s);
    else if (s < T.touch + .15) st = mixState(fly(s), landed(s), ease((s - (T.touch - .55)) / .7));
    else st = landed(s);
    st = { ...st, neck: { ...(st.neck ?? {}) }, head: { ...(st.head ?? {}) }, tail: { ...(st.tail ?? {}) } };
    // standing: it breathes, the head sways, the tail moves (never a statue)
    if (s < 0 && (st.speed ?? 0) < .2) { st.neck.yaw = (st.neck.yaw ?? 0) + .12 * Math.sin(s * .9); st.neck.pitch += .04 * Math.sin(s * 1.3); st.up += .05 * Math.sin(s * 1.7); st.tail.phase = s * 1.4; st.tail.sway = .2; }
    // the order: the head up, the wings open by half, the roar
    { const k = pulse(s, T.roar - .1, T.roar + .25, -.45, .1); if (k > 0) { st.neck.pitch = lerp(st.neck.pitch, .5, k); st.head.pitch = lerp(st.head.pitch ?? 0, .3, k); st.jaw = sm(T.roar + .15, T.roar + .3, s) * (1 - sm(-.5, -.3, s)); st.fold = lerp(st.fold ?? 1, .5, k); st.flap = .5 * k; st.tipLag = -.5 * k; st.pitch = (st.pitch ?? 0) + .12 * k; } }
    // the take-off: the wings come out as it runs, two great beats before its feet leave
    if (s > T.lift - 1.0 && s < T.lift + .2) { const k = sm(T.lift - 1.0, T.lift - .3, s); st.fold = lerp(1, 0, k) * (s < T.lift ? 1 : 0); if (s < T.lift) { st.flap = .55 * Math.sin((s - T.lift) * 7) * k + .2 * k; st.tipLag = .3 * Math.sin((s - T.lift) * 7 - .9) * k; st.neck.pitch = lerp(st.neck.pitch, -.1, k); } }
    // the breath: the head drawn back, then down along its way, the jaws wide
    { const [b0, b1] = T.breath, back = pulse(s, b0 - .5, b0 - .2, b0 - .1, b0 + .05), k = pulse(s, b0 - .12, b0 + .08, b1, b1 + .3);
      if (back > 0) { st.neck.pitch = lerp(st.neck.pitch, .3, back); st.neck.curl = lerp(st.neck.curl ?? 0, 1.2, back); st.jaw = .3 * back; }
      if (k > 0) { st.neck.pitch = lerp(st.neck.pitch, -.78, k); st.head.pitch = lerp(st.head.pitch ?? 0, -.28, k); st.neck.curl = lerp(st.neck.curl ?? 0, .2, k); st.jaw = Math.max(st.jaw ?? 0, k); } }
    // the arrows: it throws its head back and roars, rolls off its line and sinks
    { const k = pulse(s, T.hit - .05, T.hit + .12, T.hit + .55, T.hit + 1.2); if (k > 0) { st.neck.pitch = lerp(st.neck.pitch, .55, k); st.head.pitch = lerp(st.head.pitch ?? 0, .35, k); st.jaw = k; st.roll = (st.roll ?? 0) + .38 * k * Math.sin((s - T.hit) * 9); st.pitch = (st.pitch ?? 0) - .18 * k; st.tail.lift = .3 * k; } }
    // the touch-down: wings high to brake, the body sinking onto its legs
    { const k = pulse(s, T.touch - .7, T.touch - .25, T.touch + .1, T.touch + .7); if (k > 0) { st.flap = lerp(st.flap ?? 0, .95, k); st.tipLag = lerp(st.tipLag ?? 0, .45, k); st.fold = Math.min(st.fold ?? 0, 1 - k); st.pitch = (st.pitch ?? 0) + .2 * k; }
      const sink = pulse(s, T.touch, T.touch + .12, T.touch + .2, T.touch + .7); if (sink > 0) st.up -= .55 * sink; }
    // on the ground: wings half open, the head high and turning on the men in front of it; then it rears and roars
    if (s >= T.touch + .15) {
      const k = sm(T.touch + .15, T.touch + .9, s), rear = pulse(s, T.rear, T.rear + .3, T.rear + 1.1, T.rear + 1.5);
      st.fold = lerp(st.fold ?? 1, .62, k); st.flap = .35 * k + .1 * Math.sin(s * 2.2) + .45 * rear; st.tipLag = -.6 * k + .5 * rear; st.sweep = .2;
      st.neck.pitch = lerp(st.neck.pitch, .12 + .08 * Math.sin(s * 1.1), k); st.neck.yaw = .22 * Math.sin(s * .8 + 1) * k; st.head.pitch = -.12 * k; st.up += .04 * Math.sin(s * 1.9); st.tail.phase = s * 1.6; st.tail.sway = .22;
      if (rear > 0) { st.pitch = (st.pitch ?? 0) + .42 * rear; st.up += .75 * rear; st.neck.pitch = lerp(st.neck.pitch, .5, rear); st.head.pitch = .25 * rear; st.jaw = sm(T.rear + .2, T.rear + .35, s) * (1 - sm(T.rear + 1.0, T.rear + 1.3, s)); st.fold = lerp(st.fold, .15, rear);
        // (its forefeet leave the ground and paw the air: the feet's targets are the film's, so they are lifted here)
        if (st.feet) st.feet = st.feet.map((p, i) => (i < 2 ? [p[0] + 1.1 * rear * LAND_DIR[0], p[1] + (1.9 + .25 * Math.sin(s * 9 + i * 2)) * rear, p[2] + 1.1 * rear * LAND_DIR[1]] : p)); }
      // the hoglin: the head goes down and left to it, the jaws close on it, the neck whips up and across, and lets go
      const reach = pulse(s, T.snatch - .35, T.snatch, T.snatch + .12, T.snatch + .3), whip = pulse(s, T.snatch + .12, T.throw, T.throw + .15, T.throw + .9);
      if (reach > 0) { st.neck.pitch = lerp(st.neck.pitch, -.62, reach); st.neck.yaw = lerp(st.neck.yaw, .42, reach); st.head.pitch = lerp(st.head.pitch, -.3, reach); st.jaw = Math.max(st.jaw ?? 0, sm(T.snatch - .3, T.snatch - .1, s) * (1 - sm(T.snatch - .03, T.snatch + .03, s)) * .9); }
      if (whip > 0) { st.neck.pitch = lerp(st.neck.pitch, .62, whip); st.neck.yaw = lerp(st.neck.yaw, -.5, whip); st.head.pitch = lerp(st.head.pitch, .2, whip); st.jaw = Math.max(st.jaw ?? 0, sm(T.throw - .02, T.throw + .05, s) * .8 * whip + .12 * (s < T.throw ? 1 : 0)); st.roll = (st.roll ?? 0) - .06 * whip; }
    }
    return st;
  }
  return { at, walkIn, runOut, fly, landed, T };
}
/** The hoglin thrown from the jaws at T.throw: flung from `from` (where the jaws are then, the film's). */
export const hogThrown = from => flung({ from, vel: HOG_CHARGE.throwVel, at: T.throw, ground: GY + .75, spin: [5.5, 1.2], slide: 2.2, rest: [0, Math.PI / 2] });
/**
 * Qi's arrows at the dragon: n arrows, each { t0 (released), t1 (it arrives), from: [x, y, z], part, local: [x, y, z]
 * (where on that part of its hide it stands, in the part's own frame; null: a miss that flies on), tip, d } by seed.
 */
export function dragonArrows({ ranks, n = 12, seed = 7 }) {
  const r = (i, k) => { const x = Math.sin((i + 1) * 127.1 + k * 311.7 + seed) * 43758.5453; return x - Math.floor(x); };
  const HITS = [['body', [.55, .5, .6]], ['body', [-.4, .62, -.9]], ['wingL', [1.6, .12, -.5]], ['neck', [.1, .3, 0]], ['body', [.2, .7, 1.4]], ['wingR', [-2.1, .1, -.8]], ['wingL', [2.9, .1, -1.2]], ['body', [-.62, .3, .2]]];
  return Array.from({ length: n }, (_, i) => { const from = ranks[i % ranks.length], t1 = T.hit - .12 + .5 * r(i, 1), hit = i < HITS.length ? HITS[i] : null;
    return { i, t0: t1 - .78 - .1 * r(i, 2), t1, from: [from[0], GY + 1.7, from[1]], part: hit?.[0] ?? null, local: hit?.[1] ?? null, miss: hit ? null : [(r(i, 3) - .5) * 9, 2 + 3 * r(i, 4), (r(i, 5) - .5) * 9] }; });
}
