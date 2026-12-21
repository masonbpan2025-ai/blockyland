import { sequence } from '../../../../cineShots.js';

// Clip 19 (VIII.1-VIII.4, "Ashes"), the speed process (2026-12-08): the shots, the times of what happens, the lines.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the takes' lengths (public/cinema-broken-g4/audio/manifest.json)
export const TAKE = { ruins: 7.639, crowned: 10.764, east: 8.105 };
const parts = [
  // VIII.1 dawn over the summit and the ruins (n-ruins, 7.6 s), the avenue, the three come in at the line's end
  ['dawn', 2.8], ['smoke', 2.6], ['avenue', 2.9],
  // VIII.2 under the arch: Bram, Maren kneeling; Mordrek's horror (2.5 s in all)
  ['gate', 1.7], ['horror', .9],
  // VIII.3 the forum (n-ilian-crowned, 10.8 s): the hosts in ranks, Ignis, Maren's tears, the laurel, the few survivors' cheer
  ['hosts', 2.6], ['ignis', 1.8], ['maren', 1.7], ['laurel', 3.1], ['cheer', 2.3],
  // VIII.4 the column leaves by the east road (n-move-east, 8.1 s): from above, Ilian at its head looks back once, the smoke
  ['column', 2.7], ['head', 3.2], ['back', 2.6],
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: name === 'dawn' || name === 'smoke' ? 'summit' : 'ruins', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));

// what happens, in film time
export const E = {
  RUINS: .2,                          // n-ruins (7.6 s): the line starts on the cut
  COME: S.avenue,                     // Mordrek, Maren and Ilian come in through the broken gate (7.8-8.3 s)
  KNEEL: S.gate + .35,                // Maren kneels by Bram
  CROWNED: S.hosts + .1,              // n-ilian-crowned (10.8 s): Ilian is already kneeling
  LAUREL: S.laurel + .4,              // "crowned": Mordrek sets the laurel on his head
  CHEER: S.cheer + .15,               // the few survivors raise their fists
  EAST: S.column + .15,               // n-move-east (8.1 s)
  LOOK: S.head + 1.1,                 // Ilian looks back once at the smoke
};
export const LINES = [
  { id: 'n-ruins', start: E.RUINS, en: 'The grand Hallowed Citadel lay in ruins, its marble halls blackened by fire.', zh: '昔日辉煌的镐京化作一片焦土，大理石殿堂惨遭焚毁。' },
  { id: 'n-ilian-crowned', start: E.CROWNED, en: 'Amid the wreckage, Mordrek and the lords of Qin and Jin crowned Maren\'s displaced son, Prince Ilian, as Emperor.', zh: '废墟之上，申侯与秦襄公、晋文侯拥立昔日的废太子宜臼即位，是为周平王。' },
  { id: 'n-move-east', start: E.EAST, en: 'Too close to the raiders in a ruined capital, the young Emperor moved his court far to the east—', zh: '旧都残破且紧邻犬戎，年轻的平王只得放弃镐京，东迁洛邑——' },
];
