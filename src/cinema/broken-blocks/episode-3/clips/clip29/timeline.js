import { sequence } from '../../../../cineShots.js';

// Clip 29 (row 25 of PLAN.md, VI.1a: Without the Ballast Stone, the first half; file number 29), the speed process, 2026-12-17. Goldport: the Gilded Throne Hall (clip26/hall.js) and the front gate (clip28/gateOut.js), one world.
// Haldor points the three out (ARM G3) and the guards walk them down the hall; the gate: the two guards at it (BODY S1) and the three walked out between guards (the crowd), Slythe lingering until a guard takes him by the forearm (BODY S11);
// back in the hall: the soup sipped, spat, the mouth wiped (ARM G8-G10); the buckle joke and the honest minister's blank face (FACIAL S3b), dead silence; `ep3-cave` (14.45 s) tossing the bowl down, with a 9-frame FLASH of the gate and the three
// walking back in (the same staging, `dir: 'in'`). About 49 s (the PLAN's 50).
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const parts = [['wide', 3.4], ['point', 3.4], ['walk', 3.6], ['gateIdle', 2.2], ['gate', 3.8], ['grab', 2.8], ['sip', 1.7], ['spit', 1.6], ['wipe', 2.6], ['joke', 3.4], ['blank', 3.2], ['cave1', 5.5], ['cave2', 6.2], ['flashIn', 9 / FPS], ['cave3', 2.95], ['end', 2.4]];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'goldport', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  POINT: S.point + .3,          // ARM G3: Haldor points the three to the door
  GO: S.walk - .9,              // the five turn to the door and walk (BODY S1's step: feet planted)
  GATE: S.gate + 1.6,           // the lead stands in the gate's mouth; Slythe stops there and looks back (clip29.js computes the time); a guard steps up and takes his forearm (BODY S11) at S.grab + .3
  VOICE_O: S.point + .3,        // ha-out-b (3.39 s; B-16, 2026-12-20): "Out!" .29-.65; "All three of you," 1.15-2.0; "out of my sight!" 2.27-3.25
  VOICE_SL: S.gate + 2.6,       // sl-linger (4.18 s): "He will send for us." .27-1.96; "He always does." 2.5-4.06
  SIP: S.sip,                   // ARM G8: the bowl taken up and lifted to his mouth (G9: the sip)
  SPIT: S.spit + .12,           // the spit
  WIPE: S.wipe - .2,            // ARM G10: the back of the hand across the mouth (the left arm; the bowl goes down in the right)
  PICK: S.blank + 1.7,          // he takes the bowl up again
  CAVE: S.cave1,                // ep3-cave (14.45 s): "This soup tastes like rainwater!" 0-2.74; "My slippers are freezing!" 3.24-5.14; "Nobody laughs at my jokes!" 5.52-7.52; "Galen was just being a grumpy old man" 8.62-11.0; "bring Yorick, Slythe, and Kaelen back!" 11.74-14.44
  TOSS: S.cave1 + .3,           // the bowl flung down on the throne's arm
  FLASHIN: S.flashIn,
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ha-out-b', who: 'haldorGrief', face: 'haldor', start: E.VOICE_O, to: 'yorick', emotion: 'fury', after: 'grief', en: 'Out! All three of you, out of my sight!',
    parts: [phr(.29, 'Out!', '滚出去！'), phr(1.15, 'All three of you, out of my sight!', '你们三个，统统给寡人滚出去！')], zh: '滚出去！你们三个，统统给寡人滚出去！' },
  { id: 'sl-linger', who: 'slythe', face: 'slythe', start: E.VOICE_SL, to: 'haldor', emotion: 'calm', after: 'calm', en: 'He will send for us. He always does.',
    parts: [phr(.27, 'He will send for us.', '他会召我们回来的。'), phr(2.5, 'He always does.', '他向来如此。')], zh: '他会召我们回来的。他向来如此。' },
  { id: 'ep3-cave', who: 'haldorSoft', face: 'haldor', start: E.CAVE, en: 'This soup tastes like rainwater! My slippers are freezing! Nobody laughs at my jokes! Galen was just being a grumpy old man\u2014bring Yorick, Slythe, and Kaelen back!',
    parts: [phr(0, 'This soup tastes like rainwater!', '这汤淡得像雨水！'), phr(3.24, 'My slippers are freezing!', '拖鞋冰得像雪块！'), phr(5.52, 'Nobody laughs at my jokes!', '连个捧场笑的人都没有！'), phr(8.62, 'Galen was just being a grumpy old man\u2014', '管仲就是老糊涂多心——'), phr(11.74, 'bring Yorick, Slythe, and Kaelen back!', '把易牙、竖刁、开方全给我召回来！')],
    zh: '这汤淡得像雨水！拖鞋冰得像雪块！连个捧场笑的人都没有！管仲就是老糊涂多心——把易牙、竖刁、开方全给我召回来！' },
];

LINES.sort((a, b) => a.start - b.start);      // (lines in time order: the mixer refuses a line that runs into the one before it; B-16 additions, 2026-12-20)
