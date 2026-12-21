import { sequence, timeRamp } from '../../../../cineShots.js';

// Clip 0 (the opening, B-64, 2026-12-09): the Blocky Studio logo (4.0 s, the skill's own picture, light and sound), then the siege's highlights at trailer pace (the cold open's P.1-P.6, each cut from the
// clip that built it), then black and the title card (P.7). The shots, the times of what happens, the lines, the cards.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
const parts = [
  ['logo', 'logo', 4.0],
  ['gate', 'siege', 1.5],        // P.1 (clip 16's burst): the fourth blow, the leaves burst inward
  ['boyDraw', 'siege', 0.8],     // P.2 (clip 15's boy): the bow at full draw, the string let go
  ['boyHit', 'siege', 0.7],      // the arrow into the leading End-Walker
  ['fire', 'siege', 1.1],        // P.3 (clip 15's fire arrows): fire arcs over the battlements onto the roofs
  ['emperor', 'siege', 1.5],     // P.4 (clip 15's emperor): his cry
  ['sweep', 'siege', 1.4],       // P.5 (clip 17's sweep): Vex-Ahl's blade into two raised shields
  ['shatter', 'siege', 1.3],     // P.6 (clip 17's overhead): the shield bursts apart
  ['black', 'siege', 1.0],       // P.7: black, the ringing dies away
  ['title', 'siege', 3.4],       // the title card, the main theme alone
];
export const SHOTS = sequence(0, parts.map(([name, scene, len]) => ({ name, scene, frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));

// what happens, in film time
export const B4 = S.gate + .5;                    // the gate's fourth blow (clip 16's E.B[3]); the three before it long past
export const BLOWS = [B4 - 7.8, B4 - 5.2, B4 - 2.6, B4];
// (clip 16's burst: from the frame after the fourth blow, 10 frames at a quarter speed, back to full speed over 6 more)
export const BURST = timeRamp([{ t: B4 + 1 / FPS, rate: .25, cut: true }, { t: B4 + 11 / FPS, rate: .25 }, { t: B4 + 17 / FPS, rate: 1 }]);
export const E = {
  CRY: S.emperor + .12,             // k-help-2 (4.3 s): "Light the Great Beacon! Call the five realms! Save me!", over the emperor, the sweep and the shield
  CARD: S.title + .15, CARD_LEN: 3.0,
};
export const LINES = [
  { id: 'k-help-2', face: 'emperor', start: E.CRY, en: 'Light the Great Beacon! Call the five realms! Save me!', zh: '快点大烽火台！叫诸侯来！救我！' },
];
