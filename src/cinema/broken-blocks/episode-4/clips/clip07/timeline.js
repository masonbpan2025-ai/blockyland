import { sequence } from '../../../../cineShots.js';

// Clip 7 (II.1a, Livia's whisper in the old duke's chamber, Copper Keep, 655 BC), the speed process, 2026-12-19: the shots, the times of what happens, the line.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the take (public/cinema-broken-e4/audio/manifest.json; clip02/takeParts.mjs): ep4-livia 10.49 s, a whisper: "Your son Caspian has friends in every realm, my lord." 0-4.74; "A prince with that many friends doesn't wait for his father's crown." 5.18-10.48
export const TAKE = { livia: 10.49, p1: 4.74, p2: 5.18 };
const LS = 7.4;                                  // the line starts (film time)
const parts = [
  ['title', 3.0],                                // "Nineteen years earlier" on black: a hard cut in, the card fades in; her slippered steps in the dark
  ['room', 4.2],                                 // the chamber, one brazier (FACE S7, CAM S1's hold): she comes in, the old duke in his chair, she leans to his ear; captions 1 and 2
  ['whisper', LS + 2.1 - 7.2],                   // CAM S1: the held two-shot, a push of 9% a second, the focus from her to him (rackFocus): "Your son Caspian has" (the line starts at LS)
  ['garden', 2.6],                               // "friends in every realm": Caspian with Hugh, Xavier and Jorah in the night garden, at ease, low laughter
  ['livia', 3.0],                                // "my lord. A prince with that many friends": her cold face, the faint smile
  ['face', 5.4],                                 // "doesn't wait for his father's crown": his face hardens, slowly; the exhale; the end on it
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: name === 'garden' ? 'garden' : 'chamber', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  STEPS: .1,                       // the slippered steps in the dark (sfx-e4-slippers, 4 s): the last of them as the room opens
  WALK0: S.room + .0, WALK1: S.room + 2.4,   // Livia's last steps to the old duke's side (walked)
  LEAN0: S.room + 2.6, LEAN1: S.room + 3.9,  // she leans to his ear (body and head, no arm)
  LOG: S.room + 2.9,               // a log settles in the brazier (shown in the room's wide)
  LINE: LS,                        // ep4-livia (10.49 s)
  CAP1: S.room + .25, CAP2: S.room + 3.0,   // the two captions, one at a time, 2.7 s each (the second runs into the two-shot)
  LAUGH: S.garden - .1,            // the companions' low laughter (sfx-e4-laugh)
  LINE_END: LS + 10.49,
  HARD0: LS + 5.2, HARD1: LS + 9.6,// his face hardens slowly through the second sentence
  EXHALE: LS + 10.49 + .15,        // the old duke's slow exhale, ending in a grunt
};
export const LINES = [
  { id: 'ep4-livia', who: 'livia', face: 'livia', start: E.LINE, en: 'Your son Caspian has friends in every realm, my lord. A prince with that many friends doesn\u2019t wait for his father\u2019s crown.', zh: '君上，您那位公子重耳在列国都有朋友。朋友这么多的公子，可不会安安分分等着父君的王位。',
    parts: [{ at: 0, en: 'Your son Caspian has friends in every realm, my lord.', zh: '君上，您那位公子重耳在列国都有朋友。' }, { at: TAKE.p2, en: 'A prince with that many friends doesn\u2019t wait for his father\u2019s crown.', zh: '朋友这么多的公子，可不会安安分分等着父君的王位。' }] },
];
