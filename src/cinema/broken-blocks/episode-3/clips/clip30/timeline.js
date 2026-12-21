import { sequence } from '../../../../cineShots.js';

// Clip 30 (row 26 of PLAN.md, VI.1b: the war room of excess; file number 30), the speed process, 2026-12-17. Goldport's Gilded Throne Hall dressed as the war room of excess (clip30/warRoom.js): Yorick's ten cakes, the last one set down (ARM G7), `ep3-excess-yo` with a 9-frame FLASH of a watch-bell
// taken down off its post (ARM G6); Slythe tosses the dispatches into the fire (ARM G11), `ep3-excess-sl` with a FLASH of a border village burning (Westmarch's roofs, clip 9's); Kaelen in the pumpkin: the snap zoom onto him (CAMERA S11), the slow-motion
// charge (BODY S4's run slowed as CAMERA S22 slows a face: the HERO), Haldor's poke with the golden carrot (ARM G14), the fall (BODY S17), `ep3-excess-ka`. Haldor's laugh (FACIAL S4 `joy`). About 57 s (the PLAN's 60).
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const parts = [['wide', 3.5], ['table', 3.2], ['yo1', 3.4], ['flashBell', 9 / FPS], ['yo3', 3.3], ['yo4', 3.6], ['lounge', 2.4], ['sl1', 3.0], ['flashVil', 9 / FPS], ['sl2', 2.1], ['sl3', 3.8], ['bored', 2.2],
  ['ka1', 2.4], ['charge', 7.0], ['poke', 1.8], ['fall', 2.0], ['ka2', 4.4], ['joy', 2.6], ['ka3', 2.4], ['end', 3.5]];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'goldport', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  YO: S.yo1,                    // ep3-excess-yo (10.61 s): "Behold, my lord!" 0.02-1.63; "I melted down two bronze frontier watch-bells" 2.46-6.31; "just to forge a pan big enough for your midnight roast!" 6.73-10.63
  CAKE: S.yo1 + 1.35,           // ARM G7: the tenth cake set down on the tower, in the pause after "Behold, my lord!"
  BELL: S.flashBell,            // FLASH (CAMERA S12), 9 frames, voice 3.4 s: "watch-bells"; ARM G6: the bell lifted off its post
  SL: S.sl1,                    // ep3-excess-sl (9.18 s): "Why trouble the First Hegemon with boring border complaints" 0.15-4.75; "when your royal slippers need a warmer fire?" 5.33-8.94
  VIL: S.flashVil,              // FLASH, 9 frames, voice 3.0 s: "boring border complaints": Westmarch's roofs burning
  TOSS: S.sl1 + 4.5,            // ARM G11: the dispatches tossed into the fire, in the pause between the phrases
  SNAP: S.ka1 + 1.0,            // CAMERA S11: the snap onto Kaelen
  RUN: S.charge,                // BODY S4 slowed: the charge
  CARROT: S.bored + .2,         // Haldor takes the golden carrot up
  POKE: S.poke + .1,            // ARM G14: the poke
  VOICE_HP: S.bored + .1,       // ha-pumpkin-b (3.93 s; B-16, 2026-12-20): "Kaelen..." .02-.75; "why the pumpkin?" 2.33-3.63
  VOICE_KP: S.charge - .2,      // ka-pumpkin (6.61 s): "Behold, my lord, the Pumpkin Warrior of Goldport!" .29-4.23; "Stand clear, I charge!" 4.63-6.48
  KA: S.fall + .9,              // ep3-excess-ka (9.36 s): "Aaaagh! Struck down by a single flick of the Hegemon's mighty golden carrot!" 0.02-4.35; "Still the deadliest warrior under heaven!" 4.6-9.38
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ha-pumpkin-b', who: 'haldorSoft', face: 'haldor', start: E.VOICE_HP, to: 'kaelen', emotion: 'doubt', after: 'calm', en: 'Kaelen... why the pumpkin?',
    parts: [phr(.02, 'Kaelen...', '开方……'), phr(2.33, 'why the pumpkin?', '顶个南瓜做什么？')], zh: '开方……顶个南瓜做什么？' },
  { id: 'ka-pumpkin', who: 'kaelen', face: 'kaelen', start: E.VOICE_KP, to: 'haldor', emotion: 'joy', after: 'joy', en: 'Behold, my lord, the Pumpkin Warrior of Goldport! Stand clear, I charge!',
    parts: [phr(.29, 'Behold, my lord, the Pumpkin Warrior of Goldport!', '君上请看，金都的南瓜勇士！'), phr(4.63, 'Stand clear, I charge!', '闪开，末将要冲锋了！')], zh: '君上请看，金都的南瓜勇士！闪开，末将要冲锋了！' },
  { id: 'ep3-excess-yo', who: 'yorick', face: 'yorick', start: E.YO, en: 'Behold, my lord! I melted down two bronze frontier watch-bells just to forge a pan big enough for your midnight roast!',
    parts: [phr(.02, 'Behold, my lord!', '君上请看！'), phr(2.46, 'I melted down two bronze frontier watch-bells', '小人把边关两口青铜警钟都熔了，'), phr(6.73, 'just to forge a pan big enough for your midnight roast!', '才打出一口配得上您夜宵烤肉的大锅！')],
    zh: '君上请看！小人把边关两口青铜警钟都熔了，才打出一口配得上您夜宵烤肉的大锅！' },
  { id: 'ep3-excess-sl', who: 'slythe', face: 'slythe', start: E.SL, en: 'Why trouble the First Hegemon with boring border complaints when your royal slippers need a warmer fire?',
    parts: [phr(.15, 'Why trouble the First Hegemon with boring border complaints', '边关那些烦人的急报哪配劳烦第一霸主？'), phr(5.33, 'when your royal slippers need a warmer fire?', '不如拿来添把火，给君上烘烘拖鞋！')],
    zh: '边关那些烦人的急报哪配劳烦第一霸主？不如拿来添把火，给君上烘烘拖鞋！' },
  { id: 'ep3-excess-ka', who: 'kaelen', face: 'kaelen', start: E.KA, en: 'Aaaagh! Struck down by a single flick of the Hegemon\u2019s mighty golden carrot! Still the deadliest warrior under heaven!',
    parts: [phr(.02, 'Aaaagh! Struck down by a single flick of the Hegemon\u2019s mighty golden carrot!', '啊——！竟被霸主一根金胡萝卜一招击败！'), phr(4.6, 'Still the deadliest warrior under heaven!', '君上神威不减当年，天下无敌！')],
    zh: '啊——！竟被霸主一根金胡萝卜一招击败！君上神威不减当年，天下无敌！' },
];

LINES.sort((a, b) => a.start - b.start);      // (lines in time order: the mixer refuses a line that runs into the one before it; B-16 additions, 2026-12-20)
