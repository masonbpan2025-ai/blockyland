import { sequence } from '../../../../cineShots.js';
import * as DR from '../../../../cineDrum.js';

// Clip 23 (IV.5, the banner raised, the war room), the speed process, 2026-12-12. Clip 22's room as it ends (the standard, the turned pins, the emeralds, the markers, the helmet on its side, the pointer in Galen's right fist).
// The real takes set the length: ha-climax 15.81 s, ba-end 4.90 s, ga-end 10.92 s, so the clip runs 39.6 s.
// PLAN (film seconds).
//   0-2.2 hg0   in silence a slow fierce grin spreads on Haldor's face (resolve into joy, S4)   2.2-5.6 wide  Galen and Haldor change places along the table's rim; Bors comes in at the north door   ha-climax starts at 5.0
//   5.6-9.0 hs1 Haldor ("Public righteousness and Qi's rise")   9.0-12.6 slam: his left fist brings Qi's azure banner down on the map beside the crimson standard on "forged into one blade" (10.0); the emeralds and markers jump and settle
//   12.6-16.6 hs2 Haldor   16.6-20.4 b2 the two banners side by side, a slow push-in ("Honor the Emperor, and Repel the Raiders!")   20.4-26.4 bo Bors proud, his right hand to his sword's hilt (20.9; ba-end from 21.41)
//   26.4-30.8 gl Galen's dry smile (ga-end from 26.86)   30.8-33.2 hl Haldor listens   33.2-39.6 fin the two banners; the forge's hammers and the drill drums swell into clip 24
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// (B-21 skills round, 2026-12-14: the 2.6 s bh insert, a blue blur of sleeve, is dropped; its time goes to bo, where his hand goes to the hilt by G.handOn (ARM_ACTING G17) in the same picture as his proud face)
// (B-28 round, 2026-12-14: Haldor's plan seen. hs2 gives its last 2.4 s to col, the relief column under the azure banner and the Emperor's crimson standard on Luvale's highway, on "then we raise the banner across every
// frontier" (14.05); fin gives its last 3.8 s to dril, the drill drums seen: a corps of four beating the march on Goldport's parade square, the citizen-soldiers' block at drill behind, the lens coming down to them from high
// over the square (CROWD S10 marchCrane into DRUMMING S5). The lines, their times and the length are unchanged.)
export const parts = [['hg0', 2.2, 'war'], ['wide', 3.4, 'war'], ['hs1', 3.4, 'war'], ['slam', 3.6, 'war'], ['fTre', .3, 'treasury'], ['hs2', 1.3, 'war'], ['col', 2.4, 'march'], ['b2', 3.8, 'war'], ['bo', 6.0, 'war'], ['gl', 2.4, 'war'], ['gl2', 2.0, 'war'], ['hl', 2.4, 'war'], ['fin', 2.6, 'war'], ['dril', 3.8, 'drill']];
// (B-34 follow-up, 2026-12-15, the coordinator's list item 1: under "First we build our vaults" ("our vaults" 12.17-12.93) a 9-frame flash of Goldport's treasury, its gold and chests
//  (places.js `goldportTreasury`, the same building), hs2 1.6 -> 1.3 s; S.col and the clip's length kept, no cue moves)
export const SHOTS = sequence(0, parts.map(([name, len, scene]) => ({ name, scene, frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const TAKE = { ha: 15.81, ba: 4.9, ga: 10.92 };     // the real takes (OpenRouter, 2026-12-12)
const HA = 5.0, BA = HA + 15.81 + .6, GA = BA + 4.9 + .55;
export const E = {
  HA, BA, GA,
  SLAM: HA + 5.0,         // the banner's foot lands on the map ("forged into one blade!")
  HILT: BA - .5,          // Bors's right hand closes on his sword's hilt
  WALK0: 2.2,             // Galen and Haldor change places (Haldor's stride east 2.55-4.0)
  DRUM0: 33.6,            // (B-28) the drill drums come in far and soft under the banners, and swell to the end (heard before they are seen at S.dril)
  DRUM1: END + .5,
  COL_MID: S.col + 1.2,   // (B-28) the relief column's van at clip 22's place on the highway (clip22/seen.js headX)
};
// the drill corps' four drummers: a march of 90 (DRUMMING S5, drummingMoves.js:37-38), from soft to full (drumBeats' power [first, last]: the swell)
export const drillBeat = i => DR.humanize(DR.drumBeats([{ from: E.DRUM0, to: E.DRUM1, bpm: 90, power: [.35, 1] }]), { seed: [11, 23, 37, 53][i], spread: .01 });
export const LINES = [
  { id: 'ha-climax', who: 'haldor', face: 'haldor', start: E.HA, en: 'Public righteousness and Qi\u2019s rise\u2014forged into one blade! First we build our vaults and armies, then we raise the banner across every frontier: Honor the Emperor, and Repel the Raiders!',
    parts: [{ at: 0, en: 'Public righteousness and Qi\u2019s rise\u2014', zh: '天下公义与齐国霸业——' }, { at: 3.75, en: 'forged into one blade!', zh: '合二为一！' }, { at: 6.25, en: 'First we build our vaults and armies,', zh: '先富国强兵，' },
      { at: 9.05, en: 'then we raise the banner across every frontier:', zh: '随后高举大旗号令四方：' }, { at: 12.85, en: 'Honor the Emperor, and Repel the Raiders!', zh: '尊王攘夷！' }] },
  { id: 'ba-end', who: 'bors', face: 'bors', start: E.BA, en: 'Now that is a Hegemon worth following!', zh: '这——才是值得追随的天下霸主！' },
  { id: 'ga-end', who: 'galen', face: 'galen', start: E.GA, en: 'Good. Build our vaults and drill our citizen-soldiers first, my lord\u2014because when the raiders strike, Qi must be ready to answer.',
    parts: [{ at: 0, en: 'Good.', zh: '很好。' }, { at: 1.05, en: 'Build our vaults and drill our citizen-soldiers first, my lord\u2014', zh: '先富国库、练精兵，君上——' }, { at: 6.3, en: 'because when the raiders strike, Qi must be ready to answer.', zh: '等北方戎狄南下之时，齐国才能一举亮剑。' }] },
];
