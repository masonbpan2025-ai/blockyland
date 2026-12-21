import { sequence } from '../../../../cineShots.js';

// Clip 33 (VI.3, "The Last Word", PLAN row 29, R48), the speed process, 2026-12-17: the shots, the times of what happens, the lines. The episode's last clip.
// Haldor slumped against the door; the maid at the hatch (ep3-maid) with a flash of the bricks; the buckle; the canyon arrow as a flash; the hand over his eyes; ep3-death with three flashes of Galen;
// the buckle falls into the moonlight; the END card.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the takes' lengths (public/cinema-broken-e3/audio/manifest.json): ep3-maid 8.119, ep3-death 13.44
export const TAKE = { maid: 8.119, death: 13.44 };
// the line's phrases, from the take's envelope (seconds into the take): "Prime Minister Galen..." 0-1.5 | "you were right" 2.52-3.25 | "to the very last word." 3.6-5.4 | a held silence 5.4-7.4 | "If the dead can still see..." 7.4-9.6 | "how can I ever face you on the other side?" 10.4-12.5
export const PH = { galen: 0, right: 2.52, last: 3.6, lastEnd: 5.43, dead: 7.36, face: 10.38, end: 12.55 };
const parts = [
  ['slump', 5.6],                                              // the dark room: the old man slumped against the door, the bar of moonlight at his feet
  ['maidA', 3.6], ['flashB', .3], ['maidB', 4.6],              // the maid's face in the hatch (ep3-maid); under "sealed every door with brick" the bricks (a flash); the old man hears
  ['buckle', 4.0], ['flashA', 1.25], ['eyes', 4.5],              // the buckle in his fist; the canyon arrow (a flash); his hand over his eyes
  ['d1', 2.5], ['flashG1', .3], ['d2', .9], ['flashG2', .3], ['d3', .7], ['flashG3', .3],   // ep3-death: "Prime Minister Galen..."; Galen's three warnings, one under each of "you were right to the very last word"
  ['last', 7.6],                                               // CAMERA S14 `last`: the slow close face, to the end of the line
  ['drop', 4.4], ['fade', 6.5], ['end', 5.0],                  // the buckle falls into the moonlight; the courtyard fades to the wind; the END card over black
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'chambers', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const LEN = Object.fromEntries(parts);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));

// what happens, in film time
export const E = {
  MAID: S.maidA + .3,                  // ep3-maid (8.119 s): the whisper begins; "sealed every door with brick" at +2.5..+4.1 (the flash of the bricks at +3.3)
  SHADE: S.eyes + .2,                  // the left hand goes up over his eyes (it stays 4.2 s, over the start of the line)
  DEATH: S.d1,                         // ep3-death (13.44 s)
  SLIP: S.d1 + PH.end + .1,            // the fist opens; the buckle falls (8 frames) and rings on the stone
  TITLE: S.end + .3,                   // the END card fades in
};
E.LAND = E.SLIP + .3;
export const LINES = [
  { id: 'ep3-maid', who: 'maid', face: 'maid', start: E.MAID, en: 'My lord... Yorick and Slythe sealed every door with brick... your sons are fighting in the courtyard... nobody is coming!', zh: '君上……易牙和竖刁拿砖把宫门全封死了……公子们在院里刀兵相见……没人敢进来救您！',
    parts: [{ at: 0, en: 'My lord...', zh: '君上……' }, { at: 1.7, en: 'Yorick and Slythe sealed every door with brick...', zh: '易牙和竖刁拿砖把宫门全封死了……' }, { at: 4.8, en: 'your sons are fighting in the courtyard...', zh: '公子们在院里刀兵相见……' }, { at: 6.9, en: 'nobody is coming!', zh: '没人敢进来救您！' }] },
  { id: 'ep3-death', who: 'haldor', face: 'haldor', start: E.DEATH, en: 'Prime Minister Galen... you were right to the very last word. If the dead can still see... how can I ever face you on the other side?', zh: '国相……你说到最后一字都没错。若九泉之下真有灵……寡人还有何颜面去见你？',
    parts: [{ at: 0, en: 'Prime Minister Galen...', zh: '国相……' }, { at: 2.5, en: 'you were right to the very last word.', zh: '你说到最后一字都没错。' }, { at: 7.4, en: 'If the dead can still see...', zh: '若九泉之下真有灵……' }, { at: 10.4, en: 'how can I ever face you on the other side?', zh: '寡人还有何颜面去见你？' }] },
];
