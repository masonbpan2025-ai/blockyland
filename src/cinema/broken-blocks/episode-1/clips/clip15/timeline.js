import { sequence } from '../../../../cineShots.js';
import { archerShotTimes } from '../../../../cineArcherShot.js';

// Clip 15 (VII.6-VII.11), round 04 (B-43, B-44): the shots, the times of what happens, the lines.
// Film time is what the viewer sees; the battle's own clock (the scene's) runs slow through the boy's shot (archerShot's
// slow motion, CAMERA_SHOTS S13 / ARCHERY S2), and is behind the film's by DELTA after it.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the boy's shot, the test's own times (archerShotTimes: draw 18 frames, slow 53, ...), with a held breath of 24 frames
export const SHOT_AT = 10.6, BOY_DIST = 17.6; // (the boy at x -10.5 on the walk, y 15.45; the leading End-Walker's chest at (-20, 6.3, 89))
export const TM = archerShotTimes({ at: SHOT_AT, distance: BOY_DIST, hold: 24 });
const STOP = 3; // archerShot's hit-stop, frames
export const DELTA = TM.hit - (TM.release + TM.flight) + STOP / FPS; // film - scene, after the hit
/** The scene's (battle's) time of a film time outside the boy's slow motion. */
export const SC = t => (t < TM.cut ? t : t - DELTA);

const parts = [
  ['bells', 'citadel', 2.0], ['horde', 'citadel', 2.2], ['ram', 'citadel', 1.8], ['walls', 'citadel', 2.2], ['nock', 'citadel', 1.2],
  ['boy', 'citadel', TM.at - 9.4],
  ['draw', 'citadel', null, TM.shots[0].frames], ['loose', 'citadel', null, TM.shots[1].frames], ['hit', 'citadel', null, TM.shots[2].frames],
  ['rain', 'citadel', 1.8], ['cheer', 'citadel', 2.0],
  ['volleys', 'citadel', 1.8], ['cultists', 'citadel', 2.0], ['roofs', 'citadel', 2.4], ['skyFire', 'citadel', 1.4],
  ['blink', 'citadel', 1.5], ['block', 'citadel', 1.0], ['lean', 'citadel', .9], ['shot2', 'citadel', 1.5], ['face5', 'citadel', .5], ['cut5', 'citadel', 1.7], // (round 08: the guard's face, then the cut in slow motion and his fall)
  ['bash', 'citadel', .6], ['kick', 'citadel', .8], ['fall', 'citadel', 1.7],
  ['emperor', 'citadel', 2.0], ['signal', 'citadel', 3.0], // (round 08, G-05: the cry and its subtitle's 0.45 s end before the summit. Round 09: k-help-2, Young Aurelian's own voice, 4.30 s: each shot 0.3 s longer)
  ['summit', 'summit', 1.0], ['light', 'summit', 1.2], ['pillar', 'summit', 4.0], // (round 08: his face through his whole line, 3.7 s)
];
export const SHOTS = sequence(0, parts.map(([name, scene, len, frames]) => ({ name, scene, frames: frames ?? fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));

// what happens, in FILM time (the page converts with SC where the battle's clock is meant)
export const E = {
  BELLS: .15,
  RUN_IN: S.walls - .6,                // the archers run along the walk to their places
  WALLS: S.walls + .3,                 // "To the walls!"
  NOCK: S.nock + .05,                  // the rank's hands go to the quivers (the boy's a little later)
  DRAW_ORDER: S.boy + .35,             // "Draw!"
  LOOSE_ORDER: TM.release - .45,       // "Loose!" (the boy's release 0.45 s after the word begins)
  RANK1: TM.release + .3,              // scene time: the first of the rank looses; the others 0.2-0.5 s apart
  CHEER: S.cheer + .25,                // the rank reaches for the next arrow, cheering
  RANK2: S.volleys + .15,              // film: the second volley's first release (the followed arrow: 1.1 s in the air, its man down 0.55 s before the cut)
  FIRE_LOOSE: S.cultists + .9,         // film: the cultists' first fire arrow
  BLINK: S.blink + .2,                 // film: the End-Walkers appear on the walk
  BLOCK: S.block + .45,                // film: duel A's cut on the board (the test's block)
  SHOT2: S.shot2 + .85,                // film: the archer's release into the End-Walker beside him
  CUT5: S.face5 + 1.15,                // film: the guard is cut across the chest (the test's T_CUT; round 08: his face first, S.face5)
  KICK: S.kick + .25,                  // film: the kick (the test's kick)
  SPLASH: S.kick + .25 + 1.49,         // film: the body in the moat (the page's SPLASH_T 36.174, round 05b: the fall from the gap on the kick's line)
  CRY: S.emperor + .15,                // k-help
  POINT: S.signal + .05,               // Bram turns and points with his sword arm (round 08: on the signal shot, filmed from the front)
  ROAR: S.signal + 1.25,               // the signal brazier catches (round 08: after Bram's point; 2.95 s after the cry begins)
  BEACON: S.light + .7,                // the beacon catches (S.light - ROAR + .7 <= 3 s)
  PELL: S.pillar + .1,                 // (round 08, F9: on his close-up, turned back to the city)
};
export const LINES = [
  { id: 'c15r4-walls', start: E.WALLS, en: 'To the walls!', zh: '上城墙！' },
  { id: 'c15r4-draw', start: E.DRAW_ORDER, en: 'Draw!', zh: '拉弓！' },
  { id: 'c15r4-loose', start: E.LOOSE_ORDER, en: 'Loose!', zh: '放箭！' },
  { id: 'n-walls', start: S.volleys - .35, en: 'Vex-Ahl’s shadow horde fell upon the walls as Praetorian arrows filled the burning sky.',
    zh: '犬戎大军扑上城墙，王城禁军的箭雨划破了燃烧的夜空。' },
  { id: 'c15r4-swords', start: E.BLINK - .05, en: 'On the wall! Swords!', zh: '上城了！拔剑！' },
  { id: 'k-help-2', face: 'emperor', start: E.CRY, en: 'Light the Great Beacon! Call the five realms! Save me!', zh: '快点大烽火台！叫诸侯来！救我！' },
  { id: 'pell-anyone', face: 'pell', start: E.PELL, en: 'It’s lit, Majesty... but will anyone come?', zh: '点了，陛下……可是，还会有人来吗？' },
];
