import { sequence } from '../../../../cineShots.js';

// Clip 24 (V.1, "Since when does snow run?", Yan's Frost-Iron Keep), the speed process, 2026-12-12. The real takes set the length: ys-snow 9.81 s, ys-raid 5.36 s, aa-read 6.86 s, aa-help 9.05 s, ch-taunt 13.52 s.
// PLAN (film seconds).
//   0 w0 the keep at winter dawn, wind (silence but for the wind and a creak)   2.4 sc1 the sentry half asleep (ys-snow)   7.0 pov his eyes: the white hills, the snowdrifts begin to move   9.6 sc2 "Since when does snow run?"
//   12.3 sc3 his shriek (ys-raid from 13.4), bow in his hands   16.3 rw the white mass breaks into a run (from 13.7)   19.5 rm1 THUD THUD (the ram's first two hits)   21.7 rc a cloaked raider at the wall (the third THUD, 22.4)
//   23.0 ar0 Aaron races barefoot along the wall, the fire arrows set the tower roof ablaze   25.4 ar1 he unrolls the scroll and reads (aa-read)   32.3 ar2 the wall   33.4 ah1 aa-help over the ram's booms
//   37.0 tw the roof burning, the gate shuddering   40.0 ah2 Aaron   42.5 ct1 the Chief's laugh from below (ch-taunt from 44.0)   49.0 ct2 his axe up at the wall   56.0 fin the wall, the burning tower, the booms
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// (B-21 skills round, 2026-12-14: the rush's wide is CROWD S4's turning wide, at most 2.7 s: rw 3.2 -> 2.7, the half second to rm1, the ram seen coming before its first blow; no event moves)
// (B-21 follow-up, 2026-12-14, the lead: the fire archers seen loosing: fa, 0.8 s cut from the head of ar0, 23.0-23.8)
// (B-28, 2026-12-14: the lens rides one fire arrow to the watchtower roof as it catches, CAMERA S21 follow: fol, 1.2 s of new time after fa; every beat after 23.8 s moves 1.2 s later (sh()),
//  the volley, the ram's blows and the roof's fire keep their times; Aaron leaves the tower door 1.2 s later, so his barefoot race is seen in ar0 after the arrow lands)
export const SHIFT = 1.2, AFTER = 23.8;
export const sh = t => (t >= AFTER ? +(t + SHIFT).toFixed(3) : t);
export const parts = [['w0', 2.4], ['sc1', 2.3], ['sc1b', 2.3], ['pov', 2.6], ['sc2', 2.7], ['sc3', 2.0], ['sc3b', 2.0], ['rw', 2.7], ['rm1', 2.7], ['rc', 1.3], ['fa', .8], ['fol', SHIFT], ['ar0', 1.6], ['ar1', 3.4], ['ar1b', 3.5], ['ar2', 1.1], ['ah1', 4.0], ['emp', .9, 'hall'], ['tw', 1.7], ['ah2', 2.5], ['ct1', 4.9], ['toss', 1.1, 'toss'], ['ct2', 7.5], ['fin', 3.6]];
// (B-33, 2026-12-15, the captions-dialogue audit, AUDIT.md §B ch-taunt p2, and STORY_CONSISTENCY rule 15: the Chief's 13 s had nothing cut in. Under "Nobody listens to your Emperor" a 1.1 s flash of
//  clip 1's toss, a realm's lord tossing the Emperor's sealed decree back unopened (ARM_ACTING VI; clip01/flash.js, built, on East-Hollow's own ground): ct1 6.5 -> 4.9, ct2 7.0 -> 7.5, the length kept)
// (B-34 follow-up, 2026-12-15, the coordinator's list item 2: under "East-Hollow only sent a prayer scroll" (aa-help p2, the voice from 38.65) Emperor Ilian in his wooden hall, clip 22's `emp`
//  (FACIAL_ACTING S6, clip22/seen.js) as clip 25 flashes it, .9 s; ah1 3.6 -> 4.0 so the cut lands on "East-Hollow", tw 3.0 -> 1.7; ah2 and the clip's length kept, no cue moves)
export const SHOTS = sequence(0, parts.map(([name, len, scene]) => ({ name, scene: scene ?? 'yan', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const TAKE = { snow: 9.81, raid: 5.36, read: 6.86, help: 9.05, taunt: 13.52 };   // the real takes (OpenRouter, 2026-12-12)
export const E = {
  SN: 2.9, RD: 13.4,    // (SN 2.4 -> 2.9, B-33, CONTINUITY §7: the sentry's first words after the place's caption, not under it)
  AR: sh(25.4), AH: sh(33.4), CT: sh(44.0),
  RUN: 13.7,                    // the white mass breaks into a run on the shriek
  HIT0: 19.6, GAP: 1.4,         // the ram's first hit, and one every 1.4 s after it
  AARON0: 23.2 + SHIFT,         // Aaron comes out of the tower door (B-28: 1.2 s later, after the followed arrow lands)
  VOLLEY: 23.2,                 // the first fire arrows leave
  IGNITE: 24.4,                 // the first lands: the roof catches
  UNROLL: sh(25.0),             // his hands part on the scroll
};
export const HITS = Array.from({ length: Math.floor((END - E.HIT0 - .3) / E.GAP) + 1 }, (_, k) => +(E.HIT0 + k * E.GAP).toFixed(2));
// the captions (B-33, 2026-12-15, STORY_CONSISTENCY rule 16, CONTINUITY §7: a place and each important person named on first appearance, English and Chinese, as clip 11)
export const LABELS = [
  { from: .2, to: 2.85, text: 'Yan  \u00b7  Eighteen years later  \u00b7  663 BC  /  燕国 · 十八年后 · 公元前663年' },
  { from: 26.65, to: 29.85, text: 'Aaron, Lord of Yan  /  燕君' },
  { from: 45.45, to: 47.9, text: 'The Raider Chief, war-leader of the Mountain Raiders  /  山戎首领' },
];
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ys-snow', who: 'sentry', face: 'sentry', start: E.SN, en: 'Snow... snow... more snow. Huh. Since when does snow run?', parts: [phr(0, 'Snow... snow... more snow.', '雪……雪……还是雪。'), phr(4.65, 'Huh.', '嗯？'), phr(7.7, 'Since when does snow run?', '雪什么时候会跑了？')] },
  { id: 'ys-raid', who: 'sentry', face: 'sentry', start: E.RD, en: 'RAIDERS! Mountain Raiders—hundreds of them! General! GENERAL!', parts: [phr(0, 'RAIDERS!', '山戎！'), phr(.9, 'Mountain Raiders—hundreds of them!', '山戎来了——好几百个！'), phr(3.35, 'General! GENERAL!', '将军！将军——！')] },
  { id: 'aa-read', who: 'aaron', face: 'aaron', start: E.AR, en: '"Thoughts and prayers. P.S.—please keep sending taxes."', parts: [phr(0, '"Thoughts and prayers.', '「天子赐福，祝君安好。'), phr(3.3, 'P.S.—please keep sending taxes."', '附：今年税银请按时上缴。」')] },
  { id: 'aa-help', who: 'aaron', face: 'aaron', start: E.AH, en: 'Mountain Raiders are battering the north gate! East-Hollow only sent a prayer scroll—is anyone actually marching?!', parts: [phr(0, 'Mountain Raiders are battering the north gate!', '山戎正在猛攻北门！'), phr(4.05, 'East-Hollow only sent a prayer scroll—is anyone actually marching?!', '周室只寄来一道空口祈福——到底还有没有人发兵救援？！')] },
  { id: 'ch-taunt', who: 'chief', face: 'chief', start: E.CT, en: 'Marching? Ha! Nobody listens to your Emperor anymore, little lord! Let him beg every realm under heaven—not one will come to save you!', parts: [phr(0.2, 'Marching? Ha!', '发兵？哈！'), phr(2.75, 'Nobody listens to your Emperor anymore, little lord!', '如今谁还听你们天子的话，小领主？'), phr(7.55, 'Let him beg every realm under heaven—not one will come to save you!', '就让他去求遍天下诸侯——没有一个会来救你们！')] },
];

// the fire archers' releases (clip24.js: AR.rankOrder(4, { order: VOLLEY - .25, react: [.2, .5], seed: 11 }), each at his own moment; the clip throws if they differ): the sound's loose cues sit on them
export const FA_REL = [[23.217, 23.25, 23.283, 23.417]];   // (one volley: the archery kit needs 2.2 s between a man's releases)
