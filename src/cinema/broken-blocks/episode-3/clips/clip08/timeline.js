import { sequence } from '../../../../cineShots.js';

// Clip 8 (row 7 of PLAN.md, I.5: the Fifteen-Mile Border Gift; file number 8), the speed process, 2026-12-15. The shots are the tests' own scenes on this cast: CROWD S10-S12 marchCrane (the column from high, craneInto down to the lead rider), HORSE S13 `off` (the calm dismount),
// ARM G4 (the bent-arm point: point extend .7) over `ha-valley-mi`, FACE S3a-S3e on the two lines (listen / smile close-ups), the kneel (cineActing POSES.kneelBeside) under `ep3-aaron-awe` with three 9-frame FLASHes cut in (Qi on the ridge: clip 3's line of riders;
// the charge: clip 5's gallop at the lens; the axe on the buckle: clip 7's blow), ARM G17 (handOn the kneeling shoulder), HORSE S1 `on` (the calm remount), ARM G2 (Aaron's big wave from far) and G1 (Haldor's small answer, looking back), BODY S3 (the column's cheer: no two together).
// PLAN (film seconds): 0 crane | 6.6 off | 11.2 point (`ha-valley-mi` from 11.7) | 16.2 listen | 19.8 smile | 23.7 kneel (`ep3-aaron-awe` from 24.0; flashes at line 1.5, 2.5, 3.4 s) | 31.0 face | 35.6 shoulder | 40.0 remount | 45.4 wave | 49.0 answer | 51.8 cheerA (the column) | 54.3 cheerB (Yan at the stone)
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const parts = [['crane', 6.6], ['off', 4.6], ['point', 5.0], ['listen', 3.6], ['smile', 3.9], ['kneelA', 1.8], ['flashA', .3], ['kneelB', .7], ['flashB', .3], ['kneelC', .6], ['flashC', .3], ['kneelD', 3.3], ['face', 4.6], ['shoulder', 4.4], ['remount', 5.4], ['wave', 3.6], ['answer', 2.8], ['cheerA', 2.5], ['cheerB', 2.1]];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'valley', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const TAKE = { valley: 11.68, awe: 11.275 };
export const E = {
  STOP: 6.3,                    // the lead horse is stopped
  OFF: 6.7,                     // Haldor swings down (getOff at)
  VALLEY: S.point + .5,         // ha-valley-mi (11.68 s; B-15, 2026-12-19: "fifteen miles": a new take, re-voiced from ha-valley with the same voice): "You walked ... Aaron" 0.08-5.80; "Qi doesn't keep a friend's dirt" 6.38-8.27; "Every pace you crossed is Yan's now!" 8.78-11.65
  AWE: S.kneelA + .3,           // ep3-aaron-awe (11.28 s): "You rode through fire and snow to save us," 0.46-3.74; "and you're giving us land?!" 4.39-6.05; "From this day on," 7.14-8.22; "Yan's banner" 8.61-9.63; "belongs to Qi!" 9.82-11.27
  SHIFT: S.face + .4,           // (B-15) Haldor's riderless horse walks 2.6 m on behind the lens (face: the lens is on Aaron, its back to the horse), to where it stands for the mount
  KNEEL: S.kneelA + .25,        // Aaron drops to one knee as he begins to speak
  HAND: S.shoulder + .2,        // Haldor's hand on his shoulder; he rises
  MOUNT: S.remount + .1,        // getOn at (the walk to the stirrup is before it)
  WAVE: S.wave + .35,           // Aaron's big wave
  ANSWER: S.answer + .5,        // Haldor's small answer
  CHEER: S.cheerA + .2,          // the column's cheer begins
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ha-valley-mi', who: 'haldor', face: 'haldor', start: E.VALLEY, en: 'You walked fifteen miles past your own frontier stone to see me off, Aaron—Qi doesn’t keep a friend’s dirt. Every pace you crossed is Yan’s now!',
    parts: [phr(.08, 'You walked fifteen miles past your own frontier stone to see me off, Aaron—', '燕君，你送寡人送出界石五十里——'), phr(6.38, 'Qi doesn’t keep a friend’s dirt.', '齐国出兵只为安邻，不夺盟友一寸土。'), phr(8.78, 'Every pace you crossed is Yan’s now!', '你走过的这片山谷，全归燕国！')] },
  { id: 'ep3-aaron-awe', who: 'aaron', face: 'aaron', start: E.AWE, en: 'You rode through fire and snow to save us, and you’re giving us land?! From this day on, Yan’s banner belongs to Qi!',
    parts: [phr(.46, 'You rode through fire and snow to save us,', '冒雪万里来救我们，'), phr(4.39, 'and you’re giving us land?!', '还要割地相赠？！'), phr(7.14, 'From this day on, Yan’s banner belongs to Qi!', '从此燕国铁骑，唯齐国马首是瞻！')] },
];
