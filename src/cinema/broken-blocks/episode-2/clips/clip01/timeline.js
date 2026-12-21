import { sequence } from '../../../../cineShots.js';

// Clip 1 (I.1, "The Emperor's seal"), the speed process, 2026-12-09: the shots, the times of what happens, the lines.
// B-28 (2026-12-14, the user: "use the scenes in the skill tests as much as possible"; B-24: show what a line names): under `he-news` the picture shows what the Herald names,
// each a test scene: the decree tossed back unopened (ARM_ACTING VI), the raiders over a border hamlet (CROWD_SHOTS C1-C2), Chu's ruler crowned before her host (CROWD_SHOTS A2-A3).
// The lines and their times are as before; the clip is as long as before.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the takes' lengths (public/cinema-broken-e2/audio/manifest.json): he-news 10.46, il-seal 5.17. he-news's pauses (its envelope): "Your Majesty—" 0-0.79; "every realm sent your
// decrees" 1.33-3.39; "back unopened!" 3.68-4.45; "Northern raiders are chewing up the borders," 5.07-7.24; "and southern Chu" 7.59-8.82; "just crowned itself King!" 8.98-10.46
export const TAKE = { news: 10.46, seal: 5.17 };
const parts = [
  ['hall', 3.0], ['dump', 2.0],                      // the hall at grey dawn; the Herald comes in and sets the armload on the pile
  ['news1', 3.5],                                    // he-news: the Herald, "Your Majesty—every realm sent your decrees"
  ['toss', 1.7],                                     // "...back unopened!": a realm's lord tosses the sealed decree back to the Herald, who catches it (ARM_ACTING VI)
  ['news2', 1.2],                                    // the Emperor listening
  ['raidOver', 1.2], ['raidFace', 1.0],              // "Northern raiders are chewing up the borders": over the raiders as they overrun a hamlet; the whip onto a villager's face (CROWD C1, C2)
  ['chuFace', 1.1], ['chuThree', 1.5],               // "and southern Chu just crowned itself King!": Vira crowned; she and her two, their weapons up (CROWD A2, A3)
  ['news3', .8],                                     // the two of them in the hall: his doubt (rule 16, 2026-12-15: chuThree 1.2 -> 1.5 and news3 1.1 -> 0.8, so Vira's caption has 2.5 s on her)
  ['seal1', 3.0], ['seal2', 4.6],                    // il-seal: the stamp, and his face
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'keep', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));

// what happens, in film time
export const E = {
  STAMP1: .45,                       // the signet comes down on the first decree (the thump 15 frames later: putDown's `down`)
  WALK: .3,                          // the Herald comes in at the door with his armload
  ARRIVE: 2.8,                       // he is at the pile
  DUMP: 3.0,                         // both hands set the armload on the pile (down 15 frames later: the scrolls slide)
  GO: 4.35,                          // he goes round to the front of the desk
  AT_DESK: 5.9,
  NEWS: 6.0,                         // he-news (10.46 s)
  TOSS: S.toss - .2,                 // the lord's toss begins (G.toss: back past the hip, let go at the waist; the catch is about 1.1 s into the shot)
  BREAK: S.raidFace - 2.4,           // the hamlet's people broke and ran (the mob's `from`)
  RAID_FACE: S.raidFace,             // the whip lands on the middle villager's face
  ORDER: S.chuThree + 10 / FPS,      // Chu's crowned ruler before her host: her two raise their weapons on their own beats, the host after them
  STAMP2: 17.6,                      // another decree: the signet comes down as he speaks
  SEAL: 17.4,                        // il-seal (5.17 s)
  STAMP3: 22.65,                     // and one more, as he finishes
};
// the captions (rule 16; CONTINUITY.md 7, 2026-12-15): each important person and place on the first clear shot, 2.5-4 s, never across a subtitle change
export const LABELS = [
  { from: 0.1, to: 2.9, text: "East-Hollow · the Emperor's hall · 686 BC  /  洛邑 · 天子殿 · 公元前686年" },
  { from: 3.05, to: 5.95, text: "The Herald, the Emperor's messenger  /  天子使者" },
  { from: 13.65, to: 16.15, text: "Vira of Chu, crowned King  /  维拉 · 楚王" },
  { from: 17.45, to: 20.45, text: "Ilian, the Emperor  /  周天子" },
];
export const LINES = [
  { id: 'he-news', who: 'herald', face: 'herald', start: E.NEWS, en: 'Your Majesty—every realm sent your decrees back unopened! Northern raiders are chewing up the borders, and southern Chu just crowned itself King!', zh: '陛下——各路诸侯把诏书原封不动全退回来了！北方戎狄步步紧逼，南方楚国甚至公然称王了！', parts: [{ at: 0, en: "Your Majesty—every realm sent your decrees back unopened!", zh: "陛下——各路诸侯把诏书原封不动全退回来了！" }, { at: 4.9, en: "Northern raiders are chewing up the borders, and southern Chu just crowned itself King!", zh: "北方戎狄步步紧逼，南方楚国甚至公然称王了！" }] },
  { id: 'il-seal', who: 'ilian', face: 'ilian', start: E.SEAL, en: 'Another decree unanswered... Does anyone still remember the oath?', zh: '又一道天子诏书石沉大海……天下可还守着一句旧誓？' },
];
