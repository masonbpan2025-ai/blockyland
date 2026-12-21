import { sequence } from '../../../../cineShots.js';
import { MathUtils } from 'three';

export const FPS = 30;

// The staging rehearsal clock is local to the rigs. The cut uses its own frame clock.
export const PERFORMANCE = {
  FIRST_MOVEMENT: 1.15, DISMISS: 2.3, GUARDS_STEP: 3.7,
  CIRCLET_LIFT: 5.3, CIRCLET_RING: 7.4, HAND: 8.6, NARRATE_EXILE: 9.1, WALK: 9.2,
  LOOK_BACK: 17.5, GATE_WALK: 18.8, EYES_DOWN: 19.6, LEAVES: 21.3, KNOCK: 22.7, BAR: 23.3,
  HEIR_LINE: 24.25, LIFT_VALEN: 27.2, APPLAUSE: 30.3, APPLAUSE_END: 32.4,
  GIFTS: 33.2, PEACOCK_FAN: 33.6, PEACOCK_STEPS: 34.6, THOUSAND_LINE: 35.7, HANDS_UP: 37.5,
  FLING: 39.1, GASP: 41.8, MURMUR: 42.2, JUGGLE: 43.2, NARRATE_ATTEMPTS: 43.8, SLIP: 44.6,
  SPLASH: 46.1, LAUGH1: 46.3, SLIME_HOP1: 46.97, SLIME_HOP2: 47.69, SQUASH: 48.75,
  LAUGH2: 48.95, DANCE: 49.8, LAUGH3: 51.8, SILENCE: 54.7, FREEZE: 54.9, LEGS_STOP: 55.4,
  NOT_FUNNY: 57.3,
};

const RIM_Y = 5;
const WATER_Y = 3.89;
const JESTER_X = 58.42;
const STAND_Z = 3.56;
const RELEASE_Z = 4.04;
const TIP_START = 45.17;
const RELEASE = 45.58;
const RELEASE_PITCH = .42;
const BODY_CENTER = .92; // above the figure's pivot at its feet
const TIP_SPEED = 1.5 * RELEASE_PITCH / (RELEASE - TIP_START);
const SLIDE_SPEED = (RELEASE_Z - STAND_Z) / (RELEASE - PERFORMANCE.SLIP);
const RELEASE_VZ = SLIDE_SPEED + BODY_CENTER * Math.cos(RELEASE_PITCH) * TIP_SPEED;
const RELEASE_VY = -BODY_CENTER * Math.sin(RELEASE_PITCH) * TIP_SPEED;
const RELEASE_CENTER_Y = RIM_Y + BODY_CENTER * Math.cos(RELEASE_PITCH);
const RELEASE_CENTER_Z = RELEASE_Z + BODY_CENTER * Math.sin(RELEASE_PITCH);
const FLIGHT = PERFORMANCE.SPLASH - RELEASE;
const GRAVITY = 11.3;
const IMPACT_CENTER_Y = RELEASE_CENTER_Y + RELEASE_VY * FLIGHT - .5 * GRAVITY * FLIGHT ** 2;
export const JESTER_SPLASH = [JESTER_X, WATER_Y, RELEASE_CENTER_Z + RELEASE_VZ * FLIGHT];

/** Skid and tip at the boot line, then rotate about a falling centre of mass. */
export function jesterFallAt(t) {
  if (t < RELEASE) {
    const skid = MathUtils.clamp((t - PERFORMANCE.SLIP) / (RELEASE - PERFORMANCE.SLIP), 0, 1);
    const tip = MathUtils.clamp((t - TIP_START) / (RELEASE - TIP_START), 0, 1);
    return { x: JESTER_X, y: RIM_Y, z: MathUtils.lerp(STAND_Z, RELEASE_Z, skid * skid * (2 - skid)),
      pitch: RELEASE_PITCH * tip * tip * (1.5 - .5 * tip) };
  }
  const air = Math.min(t - RELEASE, FLIGHT);
  const submerged = Math.max(0, t - PERFORMANCE.SPLASH);
  const pitch = RELEASE_PITCH + TIP_SPEED * air + .55 * air ** 2 + .19 * MathUtils.smoothstep(submerged, 0, .26);
  const centerY = submerged > 0 ? IMPACT_CENTER_Y - .67 * MathUtils.smoothstep(submerged, 0, .28)
    : RELEASE_CENTER_Y + RELEASE_VY * air - .5 * GRAVITY * air ** 2;
  const centerZ = RELEASE_CENTER_Z + RELEASE_VZ * (air + .075 * (1 - Math.exp(-submerged / .075)));
  return { x: JESTER_X, y: centerY - BODY_CENTER * Math.cos(pitch), z: centerZ - BODY_CENTER * Math.sin(pitch), pitch };
}

// Event times belong to the picture. The onsets below also drive the soundtrack.
export const E = {
  FIRST_MOVEMENT: .49, DISMISS: 1.25, GUARDS_STEP: 1.88,
  CIRCLET_LIFT: 2.80, CIRCLET_RING: 4.86, HAND: 6.05, NARRATE_EXILE: 22 / FPS, WALK: 193 / FPS,
  LOOK_BACK: 8.20, GATE_WALK: 272 / FPS, EYES_DOWN: 9.47, LEAVES: 10.58, KNOCK: 11.26, BAR: 11.58,
  HEIR_LINE: 11.93, LIFT_VALEN: 14.86, APPLAUSE: 17.40, APPLAUSE_END: 18.98,
  GIFTS: 571 / FPS, PEACOCK_FAN: 19.48, PEACOCK_STEPS: 20.27, THOUSAND_LINE: 19.23, HANDS_UP: 20.03,
  FLING: 22.4, GASP: 25.12, MURMUR: 25.52, JUGGLE: 794 / FPS, NARRATE_ATTEMPTS: 26.63, SLIP: 27.43,
  SPLASH: 28.93, LAUGH1: 29.13, SLIME_HOP1: 29.80, SLIME_HOP2: 30.52, SQUASH: 31.58,
  LAUGH2: 31.78, DANCE: 979 / FPS, LAUGH3: 34.05, SILENCE: 36.31, FREEZE: 36.38, LEGS_STOP: 36.72,
  NOT_FUNNY: 35.18,
};

const P = PERFORMANCE;
// Start frame, scene, then the rehearsal interval and any action the cut keeps on a sound mark.
const EDIT = [
  ['noLook', 0, 'hall', [0, 3.4], [[E.FIRST_MOVEMENT, P.FIRST_MOVEMENT], [E.DISMISS, P.DISMISS]]],
  ['guardsPart', 52, 'gate', [3.4, 5], [[E.GUARDS_STEP, P.GUARDS_STEP]]],
  ['circlet', 75, 'hall', [5, 9.08], [[E.CIRCLET_LIFT, P.CIRCLET_LIFT], [E.CIRCLET_RING, P.CIRCLET_RING], [E.HAND, P.HAND]]],
  ['walkOut', 193, 'hall', [9.2, 14.86], [[E.LOOK_BACK, 13.5]]],
  ['bramEyes', 272, 'gate', [18.8, 21], [[E.EYES_DOWN, P.EYES_DOWN]]],
  ['seleneWatches', 296, 'hall', [9, 10.8]],
  ['gateCloses', 314, 'gate', [21, 24], [[E.LEAVES, P.LEAVES], [E.KNOCK, P.KNOCK], [E.BAR, P.BAR]]],
  ['empress', 354, 'hall', [24, 26.6]],
  ['heirUp', 430, 'hall', [26.6, 30.8], [[E.LIFT_VALEN, P.LIFT_VALEN], [E.APPLAUSE, P.APPLAUSE]]],
  ['beaming', 532, 'hall', [30.8, 33.2], [[E.APPLAUSE_END, P.APPLAUSE_END]]],
  ['gifts', 571, 'garden', [33.2, 35.6], [[E.PEACOCK_FAN, P.PEACOCK_FAN], [E.PEACOCK_STEPS, P.PEACOCK_STEPS]]],
  ['stillNothing', 627, 'garden', [35.6, 41.6], [[E.FLING, P.FLING]]],
  ['gasp', 752, 'garden', [41.6, 43.2], [[E.GASP, P.GASP], [E.MURMUR, P.MURMUR]]],
  ['juggle', 794, 'garden', [43.2, 46.6], [[E.SLIP, P.SLIP], [E.SPLASH, P.SPLASH], [E.LAUGH1, P.LAUGH1]]],
  ['slime', 883, 'garden', [46.6, 49.8], [[E.SLIME_HOP1, P.SLIME_HOP1], [E.SLIME_HOP2, P.SLIME_HOP2], [E.SQUASH, P.SQUASH], [E.LAUGH2, P.LAUGH2]]],
  ['dance', 979, 'garden', [49.8, 53.2]],
  ['nervousLaugh', 1040, 'garden', [53.2, 54.6]],
  ['notFunny', 1054, 'garden', [56.8, 58.74]],
  ['freeze', 1095, 'garden', [55.07, 56.8], [[E.LEGS_STOP, P.LEGS_STOP]]],
];
const END_FRAME = 1128;
export const CUT = EDIT.map(([id, f, scene], i) => ({ id, frames: (EDIT[i + 1]?.[1] ?? END_FRAME) - f, scene }));

export const SHOTS = sequence(0, CUT, { fps: FPS });
export const S_ = Object.fromEntries(SHOTS.map((s, i) => [s.id, [s.at, SHOTS[i + 1]?.at ?? SHOTS.end]]));
export const PERFORMANCE_SHOTS = Object.fromEntries(EDIT.map(([id, , , interval]) => [id, interval]));
const editPoints = Object.fromEntries(EDIT.map(([id, , , [a, b], keys = []]) => [id, [[S_[id][0], a], ...keys, [S_[id][1], b]]]));

export function performanceTime(id, t) {
  const points = editPoints[id];
  const i = points.findIndex(key => key[0] > t);
  if (i < 0) return points.at(-1)[1];
  if (!i) return points[0][1];
  const [start, a] = points[i - 1];
  const [end, b] = points[i];
  return a + (b - a) * (t - start) / (end - start);
}

export const LINES = [
  { id: 'n-cast-aside', start: E.NARRATE_EXILE, who: 'narrator', en: 'To win her heart, Aurelian cast out his lawful Queen Maren and disinherited their son, Crown Prince Ilian.', zh: '为了讨好她，幽王竟废黜了申后，又废掉了亲生的太子宜臼。' },
  { id: 'k-new-heir-2', start: E.HEIR_LINE, who: 'young-emperor', face: 'emperor', en: 'Selene is Empress now! And our young son Valen shall wear the laurel!', zh: '从今以后，褒姒便是王后！我与她的儿子伯服才是新太子！' },
  { id: 'k-thousand-2', start: E.THOUSAND_LINE, who: 'young-emperor', face: 'emperor', en: 'Still nothing? Fine! A thousand emeralds to whoever makes her laugh!', zh: '还不笑？行！谁能逗她一笑，赏一千颗绿宝石！' },
  { id: 'n-montage', start: E.NARRATE_ATTEMPTS, who: 'narrator', en: 'The jester tumbled into the fountain. A slime squashed the jester flat. Even the Emperor danced...', zh: '小丑栽进了喷泉；史莱姆把小丑压成了饼；连皇帝自己都跳起了舞……' },
  { id: 's-not-funny', start: E.NOT_FUNNY, who: 'consort', face: 'selene', en: '...Not funny.', zh: '……不好笑。' },
];
