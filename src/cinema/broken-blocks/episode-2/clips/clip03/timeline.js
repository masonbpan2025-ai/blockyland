import { sequence } from '../../../../cineShots.js';
import { MURDER } from '../flashes/murderTimes.js';

// Clip 3 (I.3, "Xander's reign of chaos"), the speed process, 2026-12-09: the shots, the times of what happens, the lines.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the takes' lengths (public/cinema-broken-e2/audio/manifest.json): ba-whisper 10.48, ga-whisper 8.92, xa-decree 8.76
export const TAKE = { ba: 10.48, ga: 8.92, xa: 8.76 };
const parts = [
  ['hall', 2.0],                                    // the hall by day, the court's nervous laughter, Xander sprawled at the far end
  ['throne', 1.9],                                  // he kicks the protest scroll off the dais
  ['steps', 2.3],                                   // it tumbles down the half-steps; the laughter has stopped
  ['bors', .8],                                     // ba-whisper: Bors behind his pillar; then three flashes under the deeds he names (B-28, 2026-12-14; CAMERA S12):
  ['medal', 1.1], ['block', 1.3],                  //   'Gold medals at sunrise' (clip03/flash.js: ARM G7's give), 'chopping blocks by noon' (BODY VI's two-handed lift, cut before it falls)
  ['borsB', 1.0], ['murder', MURDER.len],          //   Bors again, then 'Luvale's visiting duke murdered' (flashes/murder.js, SWORD S10, shared with clip 10)
  ['captains', 1.0], ['bors2', 3.9],               // the captains kneeling with the melons; Bors: 'Xander's completely lost his mind'
  ['galen', 3.5], ['wylan', 2.6], ['captains2', 3.4], // ga-whisper: Galen behind his; Wylan, named; the captains
  ['decree1', 2.2], ['wylan2', 1.6], ['decree2', 1.4], ['yanF', .3], ['decree2B', .7], // xa-decree: Xander; Wylan's stipend halved; the wind-up, cut by
                                                    //   the pocket kit's flash (2026-12-15) of the frontier captains in the snow on '...NO RELIEF for you this winter' (the take's 5.1-5.7 s: the film's 31.5-32.1)
  ['throw', .5], ['hit', 1.1], ['out', 1.6], ['fin', 1.4], // the melon hurled (ARM G12's side-on lens) and on the helmet (its own lens: the skills-fix round, 2026-12-14); "Now get out!"; the hall, still
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'keep', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));

export const E = {
  KICK: 3.0,                  // the sole on the scroll (the kick's contact frame)
  BA: 5.9, GA: 16.9, XA: 26.4,  // the lines' starts
  RELEASE: 32.8,             // the melon leaves Xander's hand
  FLY: .55,                  // its flight to the helmet
};
E.HIT = E.RELEASE + E.FLY;   // the melon on the helmet
E.MEDAL = S.medal + .333;    // the medal leaves Xander's hand for the knight's (G.give from S.medal - .3: taken 19 frames on)
E.LIFT = S.block + 1.1;      // the headsman's sword at the top of the lift (the cut 6 frames after: before it falls)
// the captions (rule 16; CONTINUITY.md 7, 2026-12-15): each important person and place on the first clear shot, 2.5-4 s, never across a subtitle change
export const LABELS = [
  { from: 0.1, to: 3, text: "Qi · the Gilded Throne Hall, Goldport  /  齐国 · 临淄金殿" },
  { from: 13.75, to: 16.35, text: "Bors, Prince Haldor's guardian  /  鲍叔牙" },
  { from: 16.95, to: 19.35, text: "Galen, Prince Jasper's chancellor  /  管仲" },
  { from: 20.45, to: 22.95, text: "Wylan, the Duke's cousin  /  公孙无知" },
];
export const LINES = [
  { id: 'ba-whisper', who: 'bors', face: 'bors', start: E.BA, en: "Gold medals at sunrise, chopping blocks by noon—he even had Luvale's visiting duke murdered without a reason! Xander's completely lost his mind.", zh: '清晨赏金封爵，午后借故斩首——他连来访的鲁国国君都无故谋害了！齐襄公彻底疯了。', parts: [{ at: 0, en: "Gold medals at sunrise, chopping blocks by noon—", zh: "清晨赏金封爵，午后借故斩首——" }, { at: 3.5, en: "he even had Luvale's visiting duke murdered without a reason!", zh: "他连来访的鲁国国君都无故谋害了！" }, { at: 7.8, en: "Xander's completely lost his mind.", zh: "齐襄公彻底疯了。" }] },
  { id: 'ga-whisper', who: 'galen', face: 'galen', start: E.GA, en: "And Qi never even answered for it. Watch his cousin Wylan—and those captains. They haven't been relieved since last winter.", zh: '齐国至今连个交代都没给。瞧着公孙无知和那两位边将吧，他们从去年冬天就没换过防。', parts: [{ at: 0, en: "And Qi never even answered for it.", zh: "齐国至今连个交代都没给。" }, { at: 2.5, en: "Watch his cousin Wylan—and those captains. They haven't been relieved since last winter.", zh: "瞧着公孙无知和那两位边将吧，他们从去年冬天就没换过防。" }] },
  { id: 'xa-decree', who: 'xander', face: 'xander', start: E.XA, en: 'Cousin Wylan—your stipend is cut in half! Frontier captains—no relief for you this winter! Now get out!', zh: '公孙无知——你的俸禄削半！边防军官——今冬休想换防回家！全都退下！' },
];
