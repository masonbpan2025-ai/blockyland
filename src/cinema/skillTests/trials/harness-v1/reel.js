// BUILD_TRIALS harness: the benchmark reel's cut list (film/guides/tests/BUILD_TRIALS/BENCH_STORY.md) and its clocks.
// Twelve shots of The Hammer and Anvil, each at its own moment of the one battle (the plan's film time, hammerAnvilStory.js
// CUT), one after another: 501 frames, 16.7 s. Pure: the film (harness/film.js), probe.mjs and the unit test read it.
//   reel time  tau: 0 .. REEL_END, the reel's own seconds (the Theater's clock, the face script's, the captions')
//   plan time  t:   the plan's film seconds (S07's first frame is 10.00): t = planAt + (tau - at)
//   battle     s:   the battle's (scene) time: s = t, except in R10, whose slow motion runs s at a fifth (CAMERA_SHOTS 17)
export const FPS = 30;
const F = 1 / FPS;

/** The reel (BENCH_STORY.md): id, the plan shots it is, their first frame and frames (plan frames at 30 fps), the caption. */
const ROWS = [
  ['R01', ['plan'], 0, 81, 'I · The two hosts and the two lines of attack', 'a big view', 'CROWD_SHOTS S4'],
  ['R02', ['order'], 111, 60, 'I · The order', 'five filling the frame, an order', 'BODY_ACTING S1-S3; CROWD_SHOTS S3'],
  ['R03', ['firstVolley'], 300, 42, 'II · Loose!', 'a rank ordered and loosing', 'ARCHERY S3 order'],
  ['R04', ['volleyLands'], 405, 48, 'II · It comes down on their line', 'a volley onto boards', 'ARCHERY S4 rain'],
  ['R05', ['champPass'], 573, 18, 'II · A blade ridden into a board', 'a blow from the saddle into a board', 'HORSE_RIDING S10 pass6; CAMERA_SHOTS S18'],
  ['R06', ['champFall'], 591, 30, 'II · Back over the croup; his horse runs on', 'a fall from the saddle', 'HORSE_RIDING S10 fall6, on6'],
  ['R07', ['hammerCharge'], 621, 27, 'II · The hammer charges', 'riders at the lens', 'HORSE_RIDING S9 ahead4'],
  ['R08', ['f1a'], 1035, 16, 'III · A diagonal on an upright blade', 'a sword exchange in a two-shot', 'SWORD_FIGHT S3 clashA'],
  ['R09', ['f2a'], 1067, 20, 'III · His cut across the board', 'a cut on a board', 'SWORD_FIGHT S6 block; CAMERA_SHOTS S18'],
  ['R10', ['f3b', 'f3c'], 1176, 36, 'III · The cut across his chest; slow: he goes down', 'the blow that decides, in slow motion', 'SWORD_FIGHT S10 cut5, slow5'],
  ['R11', ['saddleCut'], 1293, 45, 'IV · The cut from the saddle', 'a cut from the saddle among five', 'HORSE_RIDING S12 cut5'],
  ['R12', ['haldorEnd'], 1542, 78, 'IV · Haldor', 'a face at the end', 'CAMERA_SHOTS S14; CROWD_SHOTS S3; FACIAL_ACTING'],
];

/**
 * R10's slow motion (SWORD_FIGHT S10 `slow5`, cineCamera.finisherSlowMo: 15 film frames at a fifth). `at` is the plan time it
 * starts: by default the cut into S38 (`f3c`, plan frame 1184), where the plan's slow shot begins. BENCH_ANNOTATED.md may
 * settle another frame; change it here only (every arm reads it).
 */
export const SLOW = { R10: { at: 1184 / FPS, frames: 15, rate: .2 } };

let acc = 0;
/** The reel's shots: { id, plan, planFrame, frames, at, end (reel s), planAt, planEnd (plan s), len, name, kind, model, slow }. */
export const REEL = ROWS.map(([id, plan, planFrame, frames, name, kind, model]) => {
  const at = acc * F; acc += frames;
  return { id, plan, planFrame, frames, at: +at.toFixed(6), end: +(acc * F).toFixed(6), planAt: +(planFrame * F).toFixed(6), planEnd: +((planFrame + frames) * F).toFixed(6), len: +(frames * F).toFixed(6), name: `${id} · ${name}`, kind, model, slow: SLOW[id] ?? null };
});
export const REEL_FRAMES = acc;               // 501
export const REEL_END = +(acc * F).toFixed(6); // 16.7

/** The shot a reel time is in (the last shot whose first frame is at or before it). */
export const shotAt = tau => { let i = 0; for (let k = 0; k < REEL.length; k++) if (tau >= REEL[k].at - 1e-6) i = k; return REEL[i]; };

/** The battle's time for a plan time in a shot: the identity, or the shot's slow motion (s at `rate` for `frames` film frames from `at`). */
export function clockOf(shot) {
  const sl = shot.slow; if (!sl) return t => t;
  const a = sl.at, L = sl.frames * F, r = sl.rate;
  const fn = t => (t < a ? t : t < a + L ? a + (t - a) * r : a + L * r + (t - a - L));
  fn.slow = { from: a, to: a + L, rate: r, lost: L * (1 - r) };
  return fn;
}

/** Everything about a reel time: { shot, i, f (frame from the shot's first, fractional), t (plan s), s (battle s) }. */
export function reelAt(tau) {
  const shot = shotAt(tau), i = REEL.indexOf(shot), f = (tau - shot.at) * FPS, t = shot.planAt + f * F;
  return { shot, i, f, t, s: clockOf(shot)(t) };
}

/** A reel time for a shot's frame f. */
export const tauOf = (shot, f) => shot.at + f * F;
