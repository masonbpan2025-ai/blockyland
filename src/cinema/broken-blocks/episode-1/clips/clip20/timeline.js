import { sequence } from '../../../../cineShots.js';

// Clip 20 (VIII.5-VIII.7, "The Eastern Keep"), the speed process (2026-12-09): the shots, the times of what happens, the lines.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the takes' lengths (public/cinema-broken-g4/audio/manifest.json): n-small-palace 7.856, ilian-summon 4.801, n-no-listen 12.323
export const TAKE = { palace: 7.856, summon: 4.801, noListen: 12.323 };
const parts = [
  // VIII.5 the cramped hall: the herald stoops under the beams; Ilian is seated (the throne creaks as he settles); the whole hall
  ['hall1', 3.0, 'keep'], ['hall2', 2.6, 'keep'], ['hall3', 2.4, 'keep'],
  // VIII.6 Ilian stands and points at the door; the scribe hands a sealed scroll to a messenger; the messengers run out, vault onto their horses, ride away
  ['summon', 3.6, 'keep'], ['scroll', 2.0, 'keep'], ['ride', 2.4, 'keep'],
  // VIII.7 "not one lord obeyed": Chu, Qi, Yan, Jin; "its own gold, its own army, its own law": Florin's ledger, the Legion, Jin's banners
  ['chu', 1.7, 'chu'], ['qi', 1.5, 'qi'], ['yan', 1.1, 'yan'], ['jin', 1.4, 'jin'], ['gold', 2.3, 'qi'], ['legion', 2.7, 'qin'], ['banners', 2.2, 'jin'],
];
export const SHOTS = sequence(0, parts.map(([name, len, scene]) => ({ name, scene, frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));

// what happens, in film time
export const E = {
  PALACE: .1,                         // n-small-palace (7.86 s)
  SETTLE: S.hall2 + .5,               // Ilian settles on the throne: it creaks
  SUMMON: S.summon + .5,              // ilian-summon (4.80 s): "Send the imperial seal! Summon the realms to the new capital!"
  POINT: S.summon + 2.7,             // on "Summon the realms": he points at the door
  GIVE: S.scroll + .25,               // the scribe hands the scroll over
  RUN: S.ride - .2,                  // the messengers run out
  VAULT: S.ride + .8,                // they vault onto their horses
  NOLISTEN: S.chu + .1,               // n-no-listen (12.32 s)
  TOSS: S.chu + .55,                  // Vira tosses the summons; the frog's tongue takes it (FROG_TONGUE .35 s)
  FLORIN: S.qi + .35,                  // Florin tosses his into the fish barrel
  DROP: S.yan + .3,                   // Aaron lets his fall and walks on
  BITE: S.jin + .5,                  // Tusker bites the seal
  COUNT: S.gold + .1,                // Florin counts gold into his ledger
  ORDER: S.legion + .35,               // the captain's order: his sword up in 3 frames, held 13; the ranks after
};
export const LINES = [
  { id: 'n-small-palace', start: E.PALACE, en: 'Trading a palace of marble and gold for a cramped timber hall barely worthy of a village mayor.', zh: '告别了大理石与黄金筑就的宏伟皇宫，换来的只是一座简陋局促的木石小殿。' },
  { id: 'ilian-summon', face: 'ilian', start: E.SUMMON, en: 'Send the imperial seal! Summon the realms to the new capital!', zh: '传天子诏书！命诸侯前来东都朝见！' },
  { id: 'n-no-listen', start: E.NOLISTEN, en: 'The scrolls went out—and not one lord obeyed. Every realm kept its own gold, its own army, and its own law.', zh: '诏书传遍天下——却再无一国听令。各诸侯独揽兵权与财赋，再也不将天子放在眼里。' },
];
