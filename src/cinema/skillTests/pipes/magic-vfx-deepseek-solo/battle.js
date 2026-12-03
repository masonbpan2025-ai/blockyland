// The battle of Reedford, as the film's crowds stand it: where each unit is at a film time, so the wide shots
// read as two hosts and a gap, the barrage thins Chu's centre, the wedge rides through it and the foot pours in.
// Pure numbers (no three.js, no DOM): it plays in node, so the plan can be checked before a page is built.
// Every place is the plan's (ANNOTATED_STORY.md section 2.5); metres, x east, z south, feet at G0 = 4.
import { T, TM, SHOTS, SHOT_AT, DURATION, FPS } from './story.js';

export const G0 = 4;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

export const PLACES = {
  witch: { x: -9.5, z: 8.0 }, thrower: { x: -9.5, z: 8.0 }, staffPlanted: { x: -10.2, z: 7.5 },
  bolt: { x: 12.4, z: -15.2 }, fire: { x: 7.6, z: 19.8 },
  deck: { x: -62.5, z: -25.0 },
  galen: { x: 9.6, z: 14.0 }, balin: { x: 9.0, z: 16.6 },
  duel: { x: -21.4, z: 2.5 }, board: { x: -22.5, z: -5.5 }, boardBehind: { x: -23.74, z: -11.44 },
  lastBody: { x: -18.5, z: -1.9 }, lastBalin: { x: -21.9, z: -4.8 },
};
export const CHU_X = -18.2, SHIELD_X = 9.2, ARCHER_X = [10.6, 12.2, 13.8, 15.4];

/** A block of men: rows (along z), cols (along x), the front rank's middle at (x, z). */
function block(id, { x, z, rows, cols, dx = 1.9, dz = 1.8, yaw = -Math.PI / 2, seed = 1, jitter = .18, ...extra }) {
  const out = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const h = Math.sin((r * 7.31 + c * 13.7 + seed) * 12.9898) * 43758.5453, k = h - Math.floor(h);
    out.push({ key: `${id}:${r * cols + c}`, x: x + r * dx + (k - .5) * jitter, z: z + (c - (cols - 1) / 2) * dz + (k * .7 - .35) * jitter, yaw, phase: k * 6.283, stride: 0, dead: 0, ...extra });
  }
  return out;
}
/** A unit's men at a film time. */
const UNITS = {
  // ---- the alliance: three archer blocks, their shields, two blocks of foot, the wedge (the riders are full mounts)
  fa1: t => archers('fa1', 19.8, t), fa2: t => archers('fa2', 7.8, t), fa3: t => archers('fa3', -16.2, t),
  fs1: t => shields('fs1', 19.8, t), fs3: t => shields('fs3', -16.2, t),
  fi1: t => foot('fi1', 5, 18.2, t), fi2: t => foot('fi2', -5, -18.9, t),
  // ---- Chu: the outer blocks, the centre (front two ranks a unit of their own), its rear
  ei1: t => chu('ei1', 20.56, 30, t), ei4: t => chu('ei4', -23.52, 30, t),
  ei2: t => chuCentre('ei2', 5.48, 12, t), ei3: t => chuCentre('ei3', -8.44, 12, t),
  ei2r: t => chuRear('ei2r', 5.48, 18, t), ei3r: t => chuRear('ei3r', -8.44, 18, t),
};

function archers(id, z0, t) {
  const knee = block(id + 'k', { x: ARCHER_X[0], z: z0 - 1.2, rows: 1, cols: 4, dx: 0, dz: 2.37, seed: 3, yaw: Math.PI / 2 });
  const stand = block(id + 's', { x: ARCHER_X[1], z: z0 + 1.2, rows: 1, cols: 4, dx: 0, dz: 2.37, seed: 5, yaw: Math.PI / 2 });
  const rear = block(id + 'r', { x: ARCHER_X[2], z: z0, rows: 1, cols: 4, dx: 0, dz: 2.37, seed: 7, yaw: Math.PI / 2 });
  const back = block(id + 'b', { x: ARCHER_X[3], z: z0, rows: 1, cols: 4, dx: 0, dz: 2.37, seed: 9, yaw: Math.PI / 2 });
  const vol = volleyK(t);
  return [...knee, ...stand, ...rear, ...back].map((m, i) => ({ ...m, crouch: i < 4 || (i >= 8 && i < 12) ? .55 : 0, guard: 0, draw: vol(i, t), look: -Math.PI / 2 + (i % 3 - 1) * .12 }));
}
function shields(id, z0, t) {
  return block(id, { x: SHIELD_X, z: z0, rows: 1, cols: 4, dx: 0, dz: 2.4, seed: 11, yaw: Math.PI / 2 }).map(m => ({ ...m, guard: .7, crouch: .18 }));
}
/** The engine's volleys: a rank's draws and releases, each man his own moment. */
function volleyK(t) {
  return (i, time) => {
    const from = T.galen + .3, every = 1.9, off = ((i * 7) % 11) / 11 * .55;
    const s = (time - from - off) / every;
    if (time < from) return 0;
    const f = s - Math.floor(s);
    return f < .18 ? 1 : f < .55 ? 1 - (f - .18) / .37 : f < .9 ? (f - .55) / .35 * .9 : .9;
  };
}

function foot(id, zSide, z0, t) {
  const xs = (time) => {
    if (time < 30.2) return 31;
    if (time < 36.6) return lerp(31, 10.4, smooth(30.2, 36.6, time));
    if (time < 47.8) return lerp(10.4, 8.0, smooth(36.6, 39.4, time));
    if (time < 56.5) return lerp(8.0, -19.4, smooth(47.8, 56.5, time));
    return -19.4 + (time - 56.5) * .25;
  };
  const speed = time => (time < 30.2 ? 0 : time < 36.6 ? 5.8 : time < 47.8 ? 0 : time < 56.5 ? 5.8 : .4);
  const b = block(id, { x: xs(t), z: z0, rows: 6, cols: 5, dx: -2.4, dz: 2.4, seed: zSide > 0 ? 13 : 17, jitter: .5, yaw: Math.PI / 2 });
  return b.map((m, i) => ({ ...m, stride: speed(t) > .2 ? .92 : 0, guard: speed(t) > .2 ? .35 : .55, crouch: 0, run: speed(t) > 3 ? 1 : 0, v: speed(t) }));
}

function chu(id, z0, n, t) {
  // outer blocks: hold, then at T(.68) run back and aside to the simulator's last squares; from T(1) the rout
  const dx = t < 48.9 ? 0 : t < 62.4 ? 0 : -3.2;
  const run = t >= T.pour ? .7 : 0;
  return block(id, { x: CHU_X - 3.8 + dx, z: z0, rows: 5, cols: 6, dx: 1.9, dz: 1.8, seed: id === 'ei1' ? 21 : 23 }).map((m, i) => ({ ...m, stride: run, v: run ? 4.8 : 0, guard: .5 }));
}
function chuCentre(id, z0, n, t) {
  const shock = 43.6, rout = shock + .25;
  const back = t < rout ? 0 : Math.min(1, (t - rout) / 3.4);
  const b = block(id, { x: CHU_X, z: z0, rows: 2, cols: 6, dx: 1.9, dz: 1.8, seed: id === 'ei2' ? 25 : 27 });
  return b.map((m, i) => {
    // the front rank braces, the second goes back and aside
    const rear = i >= 6, k = rear ? back : back * .15;
    return { ...m, x: m.x - k * 18, z: m.z + (rear ? (z0 > 0 ? 1 : -1) * k * 3 : 0), stride: rear ? k * .7 : 0, v: rear ? k * 5.4 : 0, guard: rear ? .3 : .95, crouch: rear ? 0 : .1, dead: frontDead(i, t) };
  });
}
function chuRear(id, z0, n, t) {
  const rout = 43.85, k = Math.min(1, Math.max(0, (t - rout) / 3.2));
  const b = block(id, { x: CHU_X - 4, z: z0 + (z0 > 0 ? 2.4 : -2.4), rows: 2, cols: 6, dx: 1.9, dz: 1.8, seed: id === 'ei2r' ? 29 : 31 });
  return b.map(m => ({ ...m, x: m.x - k * 20, stride: k * .8, v: k * 5.4, guard: .2 }));
}
// men the alliance's volleys have put down (they lie where they stood)
function frontDead(i, t) {
  if (t < T.land) return 0;
  const k = (i * 37) % 100;
  return t > T.land + (k / 100) * .9 ? 1 : 0;
}

/** Chu's rout (C8): after T(1) every man of Chu runs for the river, each his own heading. */
export function routOf(id, t) {
  return t >= TM.splitRun;
}
export function unitMen(id, t) {
  const u = UNITS[id]; if (!u) throw new Error(`battle: no unit "${id}"`);
  const men = u(t);
  if (t >= TM.splitRun && id.startsWith('ei')) {
    // no rank, no block: every man his own way, west-north-west or west-south-west (C8)
    return men.map((m, i) => {
      const north = (id === 'ei4' || id === 'ei3' || id === 'ei3r'), k = Math.min(1, (t - TM.splitRun) / 3.6), h = Math.sin(i * 12.9898) * 43758.5453, r = h - Math.floor(h);
      const way = north ? [-.9, -.43] : [-.9, .43], sp = 4.8 + r * 1.4;
      return { ...m, x: m.x + way[0] * sp * (t - TM.splitRun) * k, z: m.z + way[1] * sp * (t - TM.splitRun) * k + Math.sin(t * 1.3 + i) * .5 * k, stride: .85, v: sp, guard: 0, drop: r < .3 ? { x: m.x - 1.2, z: m.z + .4, yaw: r * 6, u: .5 } : null, yaw: Math.atan2(-way[0], -way[1]) };
    });
  }
  return men;
}
/** Every unit of a side, in the film's order (for a crowd's draw list). */
export const ALLY_UNITS = ['fa1', 'fa2', 'fa3', 'fs1', 'fs3', 'fi1', 'fi2'];
export const CHU_UNITS = ['ei1', 'ei2', 'ei3', 'ei4', 'ei2r', 'ei3r'];
/** The full figures that replace a copy: their key is dropped from the crowd's list near their mark. */
export function clearAround(list, x, z, r = 1.5) { return list.filter(m => Math.hypot(m.x - x, m.z - z) > r); }

/** A horse's route on the field, in the plan's lanes (the five full mounts share these paths). */
export const RIDE = {
  // [time, x, z, opts]; the first and last are standing still
  0: [[30, 21.5, -4.8, { stop: true }], [TM.wedgeGo, 21.5, -4.8], [TM.wedgeGo + 1.4, 8, -4.8], [43.6, -18.6, -4.8], [45.5, -30, -4.6], [47.0, -43, -4.4, { stop: true }]],
  1: [[30, 25.5, -3.6, { stop: true }], [TM.wedgeGo + 1 / FPS, 25.5, -3.6], [TM.wedgeGo + 1.5, 12, -3.6], [44.1, -17, -13.0], [46.6, -36, -14.2, { stop: true }]],
  2: [[30, 26.1, -6.2, { stop: true }], [TM.wedgeGo + 3 / FPS, 26.1, -6.2], [TM.wedgeGo + 1.5, 12, -6.2], [45.0, -16, 4.4], [46.4, -34, 8.0, { stop: true }]],
  3: [[30, 21.7, -2.4, { stop: true }], [TM.wedgeGo + 2 / FPS, 21.7, -2.4], [TM.wedgeGo + 1.4, 9, -2.4], [44.0, -19, -8.4], [46.2, -37, -9.8, { stop: true }]],
  4: [[30, 22.1, .3, { stop: true }], [TM.wedgeGo + 4 / FPS, 22.1, .3], [TM.wedgeGo + 1.5, 9, .3], [43.9, -20, -1.5], [46.8, -40, -1.0, { stop: true }]],
};
export const HORSE_COATS = ['chestnut', 'creamy', 'gray', 'brown', 'white'];

/** The arrow volleys of the film, as flight times (film seconds) and where each comes down. */
export const VOLLEYS = {
  first: { release: [T.shamans + 16 / 30, T.shamans + 19 / 30, T.shamans + 23 / 30, T.shamans + 26 / 30, T.shamans + 34 / 30], hit: [5.97, 6.11, 6.29, 6.43, 6.68] },
  second: { release: [14.9, 14.93, 14.97], hit: [17.70, 17.733, 17.767] },
  hero: { release: [T.loose + 2 / 30, T.loose + 5 / 30, T.loose + 9 / 30, T.loose + 12 / 30], hit: [T.sky + 2 / 30, T.sky + 6 / 30, T.sky + 11 / 30, T.sky + 14 / 30] },
};

export { T, TM, SHOTS, SHOT_AT, DURATION, FPS };
