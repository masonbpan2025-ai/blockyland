import { sequence } from '../../../../cineShots.js';
import { finisherSlowMo } from '../../../../cineCamera.js';

// Clip 5 (I.4's second half, "The double coup"), the speed process, 2026-12-09: the shots, the times of what happens, the lines.
// (The skills-fix round, 2026-12-14: both killings as SWORD S10 films them, each finisher in slow motion. The bodies keep their own clock, the SCENE time of E below, as the speed build had it;
//  the film runs slow on the two finishers, so it is longer, and every shot, line and sound after a finisher is later by what its slow motion adds: warp(film t) -> scene time, film(scene s) -> film time.)
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the takes' lengths (public/cinema-broken-e2/audio/manifest.json): wy-coup 6.72, n-cry 2.89
export const TAKE = { wy: 6.72, nc: 2.89 };

// what happens, in SCENE time (the bodies' clock)
export const E = {
  DRAW: .12,               // the swords come out (SHING!, the cut from clip 4's empty plaza is made on it)
  T1: 3.5,                 // the captain's cut meets Xander (the first finisher)
  CAT: 4.4,                // Wylan catches the crown
  WY: 6.1,                 // wy-coup starts
  CACKLE: 12.9,            // two seconds
  SHING2: 14.8,            // the nobles draw
  NC: 15.1,                // n-cry starts
  T2: 17.6,                // the noble's cut meets Wylan (the second finisher)
};
// SWORD S10's clock (swordFightMoves.js 333-335; cineCamera.js finisherSlowMo): from a frame after the contact the scene runs at 1/5 for 15 film frames, and comes back to full speed over 3
const w1 = finisherSlowMo([{ t: E.T1, weight: 3, on: 'body', finisher: true }]);
const w2 = finisherSlowMo([{ t: w1.film(E.T2), weight: 3, on: 'body', finisher: true }]);
export const warp = t => w1(w2(t));
export const film = s => w2.film(w1.film(s));
const END1 = w1.keys.at(-1).t, END2 = w2.keys.at(-1).t;   // (film time: each slow motion back at full speed)

// the shots, in film time (the speed build's cuts, each carried through the warp; the finisher's shot runs to the end of its slow motion, then "the man on the ground", as S10)
const CUTS = [
  ['wide', 0],              // SHING!: the throne hall at night; Xander stumbles in; Wylan and the captains draw
  ['cut', 3.2],             // the captain's cut, past his sword shoulder at Xander's face, into the slow motion (S10 / CAMERA S17)
  ['down', END1],           // the man on the ground; the crown flies; Wylan catches it and jams it on
  ['wylan', film(6.0)], ['wylan2', film(10.4)],   // wy-coup; then the cackle
  ['nobles', film(14.8)],   // SHING!: the nobles draw; "Usurper! Cut him down!"
  ['blow', film(17.0)],     // the noble's cut, past his sword shoulder at Wylan's face, into the slow motion
  ['down2', END2],          // Wylan on the ground; the crown to the cushion
  ['guards', film(19.6)], ['crown', film(22.4)],  // the guards freeze and glance; the crown at rest on the empty throne
];
const END_AT = film(25.4);
export const SHOTS = sequence(0, CUTS.map(([name, t], i) => ({ name, scene: 'keep', frames: fr(i + 1 < CUTS.length ? CUTS[i + 1][1] : END_AT) - fr(t) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));

// the lines in film time (the voices and the subtitles); the faces read them in scene time (clip05.js)
export const LINES = [
  { id: 'wy-coup', who: 'wylan', face: 'wylan', start: +film(E.WY).toFixed(3), en: 'You cut my stipend, Xander?! Now I take your throne!', zh: '削我的俸禄？！现在王座归我了！' },
  { id: 'n-cry', who: 'nobles', face: 'noble0', start: +film(E.NC).toFixed(3), en: 'Usurper! Cut him down!', zh: '乱臣贼子！乱刃斩了他！' },
];
