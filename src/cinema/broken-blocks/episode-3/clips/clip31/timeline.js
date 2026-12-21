import { sequence } from '../../../../cineShots.js';

// Clip 31 (row 27 of PLAN.md, VI.1c: the war room's door; file number 31), the speed process, 2026-12-17. Goldport's Gilded Throne Hall as clip 30 left it (clip30/warRoom.js). `ep3-excess-ha`: Haldor roars with laughter and tosses the palace key
// to Slythe (ARM G11 `toss` and the two-hand `catchIt`); Slythe glides down the hall to the door (the walk, feet planted); `ep3-bors-door`: Bors in the doorway steps forward in horror, Slythe sets a straight arm on his chest and eases him back
// over the threshold (BODY S11's shove, gentle), the big oak door swings shut in his face (the game's door textures) on a 9-frame FLASH of the brick wall across a doorway (clip 1's). The clip ends on the shut door; clip 32 opens two years later.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const parts = [['wide', 3.4], ['hal1', 3.5], ['toss', 2.3], ['catch', 2.2], ['hal2', 4.2], ['glide', 3.0], ['door0', 2.4], ['glide2', 2.3], ['shove', 1.6], ['bors', .7], ['shut', 1.7], ['flashB', 9 / FPS], ['end', 3.3]];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'goldport', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
// Slythe reaches Bors at TA; everything at the door is timed from it
export const TA = S.shove + .5;
export const WALK = { x0: 8.9, x1: -15.45, speed: 1.9 }, TW = TA - (WALK.x0 - WALK.x1) / WALK.speed, FLY = .8;   // Slythe's glide: from the dais foot to Bors, a brisk walk, starting after the catch
export const E = {
  HA: 1.0,                       // ep3-excess-ha (14.55 s): "Hahaha!" .27-3.33; "That's the respect a Hegemon deserves!" 3.58-6.96; "Here--you three" 7.25-8.31; "take the palace keys." 8.67-9.46; "Handle all the boring state business" 9.98-12.02; "while I enjoy my peace!" 12.29-14.31
  TOSS: 8.25,                    // ARM G11: the key tossed on "Here--"
  CAUGHT: 8.25 + 14 / 30 + FLY,   // the key lands in Slythe's two hands (the toss releases 14 frames after it starts)
  VOICE_SL: S.door0 + .2,        // sl-rest (4.92 s; B-16, 2026-12-20): "The Hegemon is resting, General." .33-2.71; "Do not trouble him." 3.5-4.77
  BORS: TA + .1,                 // ep3-bors-door (3.12 s): "My lord," .21-.65; "you're handing them the entire palace--" 1.08-2.85
  SHUT: TA + 3.4,                // the door's thud
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'sl-rest', who: 'slythe', face: 'slythe', start: E.VOICE_SL, to: 'bors', emotion: 'smile', after: 'smile', en: 'The Hegemon is resting, General. Do not trouble him.',
    parts: [phr(.33, 'The Hegemon is resting, General.', '霸主正在休息，将军。'), phr(3.5, 'Do not trouble him.', '莫去打扰。')], zh: '霸主正在休息，将军。莫去打扰。' },
  { id: 'ep3-excess-ha', who: 'haldorSoft', face: 'haldor', start: E.HA, en: 'Hahaha! That\u2019s the respect a Hegemon deserves! Here\u2014you three take the palace keys. Handle all the boring state business while I enjoy my peace!',
    parts: [phr(.27, 'Hahaha! That\u2019s the respect a Hegemon deserves!', '哈哈哈！这才像伺候霸主的样子！'), phr(7.25, 'Here\u2014you three take the palace keys.', '拿着——宫门钥匙全交给你们三个！'), phr(9.98, 'Handle all the boring state business while I enjoy my peace!', '烦人的国政你们替寡人管着，寡人只管享福！')],
    zh: '哈哈哈！这才像伺候霸主的样子！拿着——宫门钥匙全交给你们三个！烦人的国政你们替寡人管着，寡人只管享福！' },
  { id: 'ep3-bors-door', who: 'bors', face: 'bors', start: E.BORS, en: 'My lord, you\u2019re handing them the entire palace\u2014',
    parts: [phr(.21, 'My lord,', '君上，'), phr(1.08, 'you\u2019re handing them the entire palace\u2014', '您这是把整座王宫都交给他们了——')],
    zh: '君上，您这是把整座王宫都交给他们了——' },
];

LINES.sort((a, b) => a.start - b.start);      // (lines in time order: the mixer refuses a line that runs into the one before it; B-16 additions, 2026-12-20)
