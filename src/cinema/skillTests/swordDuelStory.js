// The sword-duel skill test (film/guides/tests/SWORD_FIGHT/duel/PLAN.md): one duel at the pace of two reference fights
// (REFERENCE_STUDY.md in that folder: rescue-of-herobrine 0:00-0:20 and herobrine-vs-steve 1:00-1:15, read at 60 fps
// sheets). This file is the clock: the fight's moments in SCENE frames (30 a second, the unit the sword kits key in),
// the slow-motion stretches, and from them the film's times (cineShots.timeRamp: the scene clock on a ramp of rates).
//   FR            the scene frame of every moment the moves, the cameras, the faces and the sound share
//   SLOW          the slow stretches: { name, from (scene frame), film (film frames at 30 fps), rate }
//   warp(t)       scene seconds at film time t; warp.film(s): the film time of scene second s
//   filmOf(f)     the film time of scene frame f
// The film is drawn at 60 frames a second (story.fps): every pose is a function of time, so a displayed frame between
// two keys is its own pose, not a copy. (Theater Mode plays on the display's own clock: 60 on a 60 Hz screen.)
import { timeRamp } from '../cineShots.js';

export const FPS = 60, KF = 30;
export const FR = {
  open: -36,        // the film opens 36 frames before the scene's clock reads 0: the two stand, alive (the Theater's own fade-in takes 0.45 s of it)
  wide: 18,         // the yard, wide and low from behind her: he bars the gate (the cut to his face)
  raise: 40,        // she brings her blade up
  go: 62,           // she runs
  lunge: 78,        // 1: her diagonal on arrival of a run; he spins off the line
  r1: [90, 96, 102, 109], off1: 117, // 2-5: his backhand out of the spin, her level cut, his diagonal, her overhead: a bind of 8, thrown off
  hop: 127,         // 6: his low sweep from a crouch; she turns over backwards, over it (a back somersault, 10 frames in the air)
  dash2: 156,       // 7: his level cut off a dash; she ducks
  r2: [164, 171, 177, 184, 190, 197], // 8-13: her rising cut out of the duck, his overhead, her backhand, his diagonal, his backhand, his level cut (leant out of)
  r2b: [208, 214, 221, 233],          // 14-16: her diagonal, level, backhand (she drives him); 17: her level cut at his thighs, which he leaps over (he is off the ground 3 frames before it arrives)
  leap: 242,        // 18: his overhead out of that leap (12 frames in the air), on her blade; a bind
  shove: 251,       // 19: the shove off the bind: she is thrown back, turns the flight into a back somersault, lands on three points (+10), skids (+18)
  whirl: 274,       // he whirls his blade back to his shoulder
  dash3: 296,       // 20: her diagonal off a dash
  r3: [302, 309, 319, 325, 332],      // 21-25: her backhand, his level cut (she ducks and spins), her cut out of the spin, her overhead, his diagonal (a bind)
  kick: 339,        // 26: her kick; he is thrown, rolls backwards over his shoulders, comes up on three points (+15), is up (+27)
  r4: [368, 374, 381, 389, 395, 401, 407], off4: 415, // 27-33: one moving take; a bind of 8
  barrel: 427,      // 34: her level cut at his thighs off the throw-off; he is off the ground 3 frames before it arrives and goes over it and over her, flat in the air, turning; 35 (+6): she follows through to her left and ducks under his blade
  roll: 466,        // 36: his low spinning slash out of his landing (a whole turn of his body on the way in); she turns from it and dives away, head first, over a shoulder, and comes up on a hand and a knee (+12) (the user's third picture)
  vault: 490,       // 37: his level cut at her as she kneels; she springs over it and over his head (a forward somersault, 18 frames in the air from 4 frames before it arrives)
  chop: 520,        // 38: his overhead off a long step (no jump: nothing is swung at him); she dives aside, rolls over a shoulder, and is up
  spin2: 540,       // 39: his back-diagonal as she rises; she spins away, two metres
  stare: 550,       // they stand apart: the one long stillness of the fight (HS 1:01.2: slow by acting, not by the clock)
  charge: 606,      // 40: his level cut off a charge; she ducks under it and holds the low wind-up
  cut: 614,         // 41: her cut across his breastplate: he is lifted off his feet and thrown back (11 frames in the air), lands in a wide crouch that faces her, skids on his heels (the user's fourth picture: HS 1:09.4-1:10.9)
  stands: 668,      // he stands again
  lowers: 682,      // he lowers his blade
  bow: 738,         // he bows his head: the way is hers
  end: 796,
};
// Where the references put slow motion (REFERENCE_STUDY.md section 5): the top of a leap, the locked blades, a kick, a body passing over a body (twice), the cut that decides.
export const SLOW = [
  { name: 'her blade under his leap', from: FR.leap - 9.6, film: 22, rate: 1 / 8 },
  { name: 'the locked blades', from: FR.leap + 2.5, film: 16, rate: 1 / 5 },
  { name: 'her sole on him', from: FR.kick - .6, film: 15, rate: 1 / 8 },
  { name: 'he is over her', from: FR.barrel + 5.2, film: 22, rate: 1 / 8 },
  { name: 'she is over his head', from: FR.vault + 5.2, film: 12, rate: 1 / 6 },
  { name: 'the cut that decides, and he is thrown back', from: FR.cut - 2.4, film: 48, rate: 1 / 7 }, // (HS 1:09.37-1:10.57: the close shot of the cut 0.6 s, then the low wide of the thrown body 0.55 s, both slowed)
];
const OUT = 2; // frames in which full speed comes back (the references: 1-2, on the next blow or a whip)
export const warp = (() => {
  const keys = [{ t: 0, rate: 1, back: -FR.open / KF }]; // (film time 0 is scene frame FR.open)
  for (const s of SLOW) { const t0 = timeRamp(keys).film(s.from / KF); s.t0 = t0; s.t1 = t0 + s.film / KF; keys.push({ t: t0, rate: s.rate, cut: true }, { t: s.t1, rate: s.rate }, { t: s.t1 + OUT / KF, rate: 1 }); }
  return timeRamp(keys);
})();
export const filmOf = f => warp.film(f / KF);
export const DURATION = +(filmOf(FR.end) + .02).toFixed(2);
const L = (from, to, text) => ({ from: filmOf(from), to: filmOf(to), text });

export const SWORD_DUEL_STORY = {
  id: 'skilltest-sword-duel',
  title: '越女 · THE MAIDEN OF YUE', englishTitle: 'SWORD DUEL SKILL TEST',
  tagline: 'One duel at the pace of the two reference fights: runs of blows a fifth of a second apart, bodies that leave the ground, a lens that never stands still, slow motion where the fight turns.',
  brand: 'Blockyland Studios',
  duration: DURATION, fps: FPS, posterTime: filmOf(FR.leap - 6),
  noTitle: true, noEndCard: true, audioDir: null,
  lens: { fstop: 3.2 },
  lines: [],
  labels: [
    L(FR.open, FR.go, 'The gate of Wu: Tao bars it, the Maiden of Yue has come to pass · first blade on armour'),
    L(FR.go, FR.hop + 7, 'I · A running lunge he spins away from; four contacts in 0.6 s; a bind, thrown off; his low sweep, and she turns over backwards over it · ref HS 1:02.3-1:04.3, RH 2.87-3.20'),
    L(FR.hop + 7, FR.r2b[3] - 7, 'II · His dash; she ducks, and the duck is her wind-up; he drives her, she drives him · ref HS 1:04.5-1:08.7'),
    L(FR.r2b[3] - 7, FR.shove + 17, 'III · Her level cut; he leaps over it (slow motion: her blade under him) and his overhead comes down out of the leap; the blades locked (slow motion), the shove: she is thrown back, turns the flight into a back somersault, and lands on three points, skidding · ref RH 10.5, 13.1-14.6'),
    L(FR.shove + 17, FR.kick + 22, 'IV · She comes again: a duck under his cut, a spin, and what throws a man: a kick (slow motion): he rolls backwards over his shoulders and comes up on hand and knee · ref RH 15.0-18.67'),
    L(FR.kick + 22, FR.off4 + 4, 'V · One moving take: seven blows, a sweep he jumps, a bind · ref HS 1:07.0-1:08.7'),
    L(FR.off4 + 4, FR.roll - 11, 'VI · He leaps over her level cut. She follows through to her left and ducks under his blade as he spins overhead in slow motion. He lands on three points and skids. · ref RH 10.43-11.63'),
    L(FR.roll - 11, FR.vault - 10, 'VII · He whirls, and his blade comes round low at her; she turns from it and dives away, head first, a hand down, over a shoulder, and is up on a hand and a knee · ref RH 17.53-18.67'),
    L(FR.vault - 10, FR.chop - 8, 'VIII · His level cut at her as she kneels; she springs over it and over his head (slow motion at the top) and lands behind him · ref RH 8.03-9.40'),
    L(FR.chop - 8, FR.charge - 10, 'IX · His overhead: she dives aside, rolls over a shoulder and is up; she spins away; they stand apart: the one stillness of the fight · ref RH 16.83-17.33, HS 1:01.2'),
    L(FR.charge - 10, FR.end, 'X · His charge; she ducks under it and winds up out of the duck; her cut across his armour in slow motion: he is lifted off his feet and thrown back, lands crouched and skids; a hero is hurt, stands again, and bows: the way is hers · ref HS 1:09.0-1:11.2'),
  ],
  moral: 'A blade is fast; the fight is in the feet.',
};
