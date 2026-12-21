import { sequence } from '../../../../cineShots.js';
import * as DR from '../../../../cineDrum.js';

// Clip 26 (IV.1d, outside Cairnhold: Chu's host and its drums, Tusker's axe, Caspian's point "backward", ep4-tu-what, ep4-retreat (the flash of the promise at the feast under "I gave King Cyrus my word"), Jin marching back, Zoltan laughing,
// Chu at the double behind its drums, 632 BC), the speed process, 2026-12-20: the shots, the times of what happens, the lines, the drums' strikes.
// The takes (public/cinema-broken-e4/audio/manifest.json): ep4-tu-what 5.94 s; ep4-retreat 18.39 s (pauses at 1.77-2.06, 4.54-5.21, 9.73-11.18, 14.52-15.45); ep4-zo-laugh 9.34 s.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { what: 5.94, retreat: 18.39, laugh: 9.34 };
const parts = [
  ['chu', 3.4, 'road'],        // DRUM S5: Chu's corps at its drums, the host marching up the road behind it, soft (the lens west of them, low)
  ['heft', 2.4, 'road'],       // Tusker-Khan hefts his golden axe, grinning wildly; Caspian beside him (two-shot from the front, the side of the road)
  ['point', 2.8, 'road'],      // ARM G3: Caspian calmly raises one arm and points ... backward
  ['what1', 3.2, 'road'],      // FACE S3: Tusker's jaw drops: ep4-tu-what
  ['what2', 3.3, 'road'],      // the line goes on; Caspian's arm still out behind him
  ['ret1', 3.0, 'road'],       // ep4-retreat: Caspian, steady: "Years ago in Chu, I gave King Cyrus my word:"
  ['flash', .3, 'feast'],      // a 9-frame FLASH of the promise at Chu's feast (clip 14): the king across the table
  ['ret2', 6.5, 'road'],       // "if our armies ever met, Jin would fall back three days' march."
  ['ret3', 4.6, 'road'],       // "Break a promise, and we are no better than bullies." Tusker beside him, listening
  ['ret4', 4.5, 'road'],       // "Turn the army-three days back, to Wallsford!"
  ['march', 6.8, 'road'],      // HERO CROWD S10-S12: Jin marches back in a long column, the crane from high off the road down to the three at its head
  ['laugh1', 5.0, 'road'],     // FACE S4: Zoltan laughs himself breathless from the saddle: ep4-zo-laugh
  ['laugh2', 4.8, 'road'],     // the line goes on; Chu's host marches past behind him
  ['double', 5.2, 'road'],     // DRUM S7-S8: Chu at the double behind its drums, the beat doubled; the host runs into its own dust
];
export const SHOTS = sequence(0, parts.map(([name, len, scene]) => ({ name, scene, frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  HEFT: S.heft + .35, POINT: S.point + .35,
  WHAT: S.what1 + .35,                       // ep4-tu-what
  RET: S.ret1 + .35,                         // ep4-retreat
  ORDER: S.ret1 + .35 + 15.45,               // "Turn the army"
  LAUGH: S.laugh1 + .25,                     // ep4-zo-laugh
  DOUBLE: S.double,                          // the beat doubles on the cut
  FLASH_END: S.flash + .3,
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ep4-tu-what', who: 'tusker', face: 'tusker', start: E.WHAT, en: 'Wait\u2014backward?! We have three fresh armies and you want us to run away?!', zh: '等等——往后撤？！咱们三军士气正旺，您让俺们掉头跑路？！' },
  { id: 'ep4-retreat', who: 'caspian', face: 'caspian', start: E.RET, en: 'Years ago in Chu, I gave King Cyrus my word: if our armies ever met, Jin would fall back three days\u2019 march. Break a promise, and we are no better than bullies. Turn the army\u2014three days back, to Wallsford!', zh: '当年在楚国，寡人亲口许诺楚王：两军相遇，晋军先退避三舍。失信于天下，便与强盗无异。全军掉头——后撤三舍，直抵城濮！',
    parts: [phr(0, 'Years ago in Chu, I gave King Cyrus my word:', '当年在楚国，寡人亲口许诺楚王：'), phr(5.21, 'if our armies ever met, Jin would fall back three days\u2019 march.', '两军相遇，晋军先退避三舍。'), phr(11.18, 'Break a promise, and we are no better than bullies.', '失信于天下，便与强盗无异。'), phr(15.45, 'Turn the army\u2014three days back, to Wallsford!', '全军掉头——后撤三舍，直抵城濮！')] },
  { id: 'ep4-zo-laugh', who: 'zoltan', face: 'zoltan', start: E.LAUGH, en: 'Look at the old exile run! Three days\u2019 march without swinging a sword! Keep chasing\u2014crush them at Wallsford!', zh: '瞧那个老流亡犯跑得比兔子还快！一刀未动就退了三舍！全军追击——在城濮把晋军碾成粉末！' },
];
// the drums: three drummers, one list each (humanize: each his own few milliseconds off the beat); a march at 90 until the cut to the last shot, then doubled to 180 (DRUM S7-S8)
export const SLOW = 90, DRUMMERS = 3;
export const DRUMS = Array.from({ length: DRUMMERS }, (_, i) => {
  const beat = DR.drumBeats([{ from: .15 + .04 * i, to: S.double, bpm: SLOW, power: i === 0 ? [1.12, 1.05] : [1.05, 1], accent: 4, accentBy: .15 }, { from: S.double, to: END + .4, bpm: 2 * SLOW, power: 1.08, accent: 4, accentBy: .15 }]);
  return { strikes: DR.humanize(beat, { seed: 61 + 7 * i, spread: .01 }).filter(s => s.t < END + .3), pitch: [1.14, 1.22, 1.3][i], pan: [-.2, 0, .2][i] };
});
