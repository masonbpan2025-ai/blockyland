import { sequence } from '../../../../cineShots.js';

// Clip 4 (I.4's first half, "The midnight escape"), the speed process, 2026-12-09: the shots, the times of what happens, the lines.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the takes' lengths (public/cinema-broken-e2/audio/manifest.json): ba-warn 8.65, ga-flee 7.76
export const TAKE = { ba: 8.65, ga: 7.76 };
const parts = [
  ['plaza', 3.4],                         // the moonlit plaza: Bors has Haldor by the arm and hurries him off; Galen and Jasper wait (rule 15, 2026-12-15: 3.0 -> 3.4, to the pause before "rebellion")
  ['plot', 1.5],                          // (rule 15, 2026-12-15) under "rebellion is already at the gate": Wylan and the two captains on the dark palace terrace, eyes on the hall (clip04/plot.js)
  ['bors1', 1.7], ['bors2', 3.4],         // ba-warn: the two walking toward the lens; the grip, from the front and the side
  ['galen1', 3.3], ['luF', .3], ['puddle', 3.0],   // (luF, 2026-12-15: the pocket kit's flash of Luvale's gate on '...to LUVALE' (ga-flee's take 3.1-3.6 s: the film's 13.1-13.6); puddle 0.2 s sooner)
        // ga-flee: Galen's hand on Jasper's shoulder, the two walking west; the puddle they step round
  ['galen2', 2.0], ['mount', 3.8],        // the prince's pot, close; (B-28, 2026-12-14: was the empty plaza, 1.6 s) Bors and Haldor run to their horses on the parade square, vault on and are away (clip04/mount.js)
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'keep', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));

export const E = {
  BA: .8, GA: 10.0,        // the lines' starts (ba-warn to 9.45, ga-flee to 17.76)
  GRAB: .45,               // Bors's hand on Haldor's arm (BODY S11's grab: its arrival frame; the skills-fix round, 2026-12-14)
  A_GO: .75,               // Bors and Haldor set off south (after the grab: it was .3, with the hand on the arm from frame 0; the routes and speeds are as they were)
  B_GO: 5.5,               // Galen and Jasper set off west
  PUDDLE: 14.4,            // Jasper is at the puddle's side
  MOUNT_B: S.mount + 1.7,  // (B-28) Bors's hands on his saddle (the quick mount's at); he runs into the frame from S.mount + .15; seated about 0.85 s after his hands, and his horse goes
  MOUNT_H: S.mount + 2.05, // Haldor's, behind him
};
// the captions (rule 16; CONTINUITY.md 7, 2026-12-15): each prince on his first clear shot, 2.5-4 s, inside one subtitle (ba-warn's second part 5.3-9.45; ga-flee 10.0-17.76)
export const LABELS = [
  { from: 6.65, to: 9.4, text: 'Haldor, a prince of Qi, the Duke\'s younger brother  /  公子小白' },
  { from: 10.05, to: 13.05, text: 'Jasper, a prince of Qi, Haldor\'s elder brother  /  公子纠' },
];
export const LINES = [
  { id: 'ba-warn', who: 'bors', face: 'bors', start: E.BA, en: 'When a lord scorns his own knights, rebellion is already at the gate. Come, Haldor—we flee south to the neighbor state Jura tonight!', zh: '君上轻慢臣民，大乱将起！小白，快随我南逃莒国！', parts: [{ at: 0, en: "When a lord scorns his own knights, rebellion is already at the gate.", zh: "君上轻慢臣民，大乱将起！" }, { at: 4.5, en: "Come, Haldor—we flee south to the neighbor state Jura tonight!", zh: "小白，快随我南逃莒国！" }] },
  { id: 'ga-flee', who: 'galen', face: 'galen', start: E.GA, en: 'And Prince Jasper rides west with me to Luvale. If Qi burns, both princes must live.', zh: '公子纠随我西奔鲁国。齐乱将作，两位公子都得保命。' },
];
