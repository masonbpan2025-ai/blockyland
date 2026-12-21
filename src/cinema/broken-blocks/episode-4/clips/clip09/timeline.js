import { sequence } from '../../../../cineShots.js';

// Clip 9 (II.2a, Five-Deer at night, the last bread, 644 BC), the speed process, 2026-12-19: the shots, the times of what happens, the line.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the take (public/cinema-broken-e4/audio/manifest.json; clip02/takeParts.mjs): ep4-jorah 4.81 s, quiet: "It's the last of it, my lord. Eat." 0-2.60 (2.08 "my lord", 2.22 "Eat."); a pause; "I'm not hungry." 3.92-4.80
export const TAKE = { jorah: 4.81, p2: 3.92 };
const parts = [
  ['flash', .3],         // CAM S12's 9-frame flash of clip 1's drop (the block into the bowl, by day, in the rain): the squelch under it
  ['camp', 4.5],         // the camp: the fire, the rain, the oak, the two on their bench, the horses beyond; caption; the bread by Jorah's knee
  ['two', 2.2],          // FACE S9: the two close; Caspian ashamed, Jorah takes up the bread (ARM G6) and turns to him
  ['jorah', 2.6],        // single on Jorah, the bread held out (ARM G7): "It's the last of it, my lord. Eat."
  ['caspian', 1.3],      // single on Caspian: ashamed, his eyes on the bread; the pause; he reaches and takes it (ARM G8)
  ['eat', 4.6],          // the two-shot, close: he bites and chews (ARM G8-G10, the bread in the cup's place); Jorah watches
  ['jorahEnd', 4.0],     // Jorah's single: his stomach growls; a glance down, then a small embarrassed smile that hides the hunger
  ['caspianEnd', 5.5],   // Caspian, grateful; the end on his face in the firelight
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: name === 'flash' ? 'flash' : 'camp', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const LS = 6.95;                                   // the line starts as the bread is held out
export const E = {
  CAP: S.camp + .35,                                      // the caption, 2.9 s, top left
  SNORT: S.camp + 1.5,                                    // a tethered horse blows
  LOG: S.camp + 3.0,                                      // a log settles in the fire
  PICK: 4.95,                                             // Jorah's right... left hand takes up the bread (ARM G6 pickUp: grab at +20 f, carried at +32 f)
  GIVE: 6.5,                                              // his hand-out (G7 give: out at +11 f)
  LINE: LS, LINE_END: LS + TAKE.jorah,
  GRAB: 10.45,                                            // Caspian's hand closes on the bread (G8's grab, +19 f of the drink, so the drink starts at GRAB - 19/30)
  GROWL: 16.35,                                           // Jorah's stomach, as Caspian chews
  SIGH: 22.3,                                             // Caspian's slow grateful breath
};
E.DRINK = E.GRAB - 19 / FPS;
export const LINES = [
  { id: 'ep4-jorah', who: 'jorah', face: 'jorah', start: E.LINE, en: 'It\u2019s the last of it, my lord. Eat. I\u2019m not hungry.', zh: '公子，就剩这一块了。您吃吧，我不饿。',
    parts: [{ at: 0, en: 'It\u2019s the last of it, my lord. Eat.', zh: '公子，就剩这一块了。您吃吧。' }, { at: TAKE.p2 - .05, en: 'I\u2019m not hungry.', zh: '我不饿。' }] },
];
