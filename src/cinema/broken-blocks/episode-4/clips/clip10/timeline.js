import { sequence } from '../../../../cineShots.js';

// Clip 10 (II.2b, Lady Jessamine's last cup in Qi's rose garden, 644-639 BC), the speed process, 2026-12-19: the shots, the times of what happens, the line.
// The times of the arm moves are the moves' own frame counts (cineGesture.js: pickUp grab 20 f / carried 32 f, putDown down 15 f / end 32 f, give out 11 f / taken 19 f, take taken 16 f; drink's mouth at frame 36); clip10.js asserts them on the page.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the take (public/cinema-broken-e4/audio/manifest.json; clip02/takeParts.mjs): ep4-jess 6.40 s: "One more cup, my love." 0-1.92; "You've earned your rest." 2.20-3.60; (a breath) "He's all yours, Uncle Hugh." 4.76-6.28
export const TAKE = { jess: 6.40, p2: 4.7 };
const parts = [
  ['couple', 5.5],     // FACE S7: Caspian at ease with Jessamine at the pavilion's table; captions 1 and 2
  ['arch', 2.7],       // FACE S3e: under the garden's arch Hugh and Jessamine trade a look (the cheated two-shot)
  ['pour', 3.2],       // she lifts the jug, pours his cup full, sets the jug down (ARM: pickUp, a pour, putDown), framed close
  ['hand', 1.9],       // she lifts the cup and hands it to him (ARM G7: give / take), framed close
  ['drink', 3.5],      // he drinks deep, wipes his mouth, sets the cup down smiling (ARM G8-G10), the test's 3/4 lens
  ['aside', 1.6],      // the aside: her head turns aside at the table
  ['hughnod', 1.5],    // Hugh's deadpan nod at the arch
  ['end', 3.1],        // his smile goes slack, his lids heavy, to the end
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: name === 'arch' || name === 'hughnod' ? 'arch' : 'table', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  CAP1: .3, CAP2: 3.0,                        // the captions, one at a time, 2.5 s each
  JUG: 8.3, POUR: 9.03, PUTJ: 10.72,          // her right hand: the jug lifted (tempo .67), the pour (1.7 s), the jug set down (tempo .67)
  CUPPICK: 11.45, GIVE: 12.32,                // her left hand: the cup lifted (tempo .8), handed over
  TAKE: 12.35, DRINK: 13.3,                   // his right hand: takes it, drinks
  LINE: 12.32,                                // ep4-jess (6.40 s): "One more cup, my love." as she holds it out
  LINE_END: 12.32 + 6.4,
  ASIDE: 12.32 + 4.7,
  CUPDOWN: 16.17,                             // the cup set on the table again (drink's `down`)
};
export const LINES = [
  { id: 'ep4-jess', who: 'jessamine', face: 'jess', start: E.LINE, en: 'One more cup, my love. You\u2019ve earned your rest. (aside) He\u2019s all yours, Uncle Hugh.', zh: '夫君，再饮一杯。你该好好歇歇了。（低声）舅舅，人交给你了。',
    parts: [{ at: 0, en: 'One more cup, my love. You\u2019ve earned your rest.', zh: '夫君，再饮一杯。你该好好歇歇了。' }, { at: TAKE.p2, en: '(aside) He\u2019s all yours, Uncle Hugh.', zh: '（低声）舅舅，人交给你了。' }] },
];
