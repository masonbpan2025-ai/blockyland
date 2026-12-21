import { sequence } from '../../../../cineShots.js';

// Clip 18 (III.1a, Copper Keep's throne hall, the grudge book into the fire, 633 BC), the speed process, 2026-12-19: the shots, the times of what happens, the two lines. Voices (public/cinema-broken-e4/audio/manifest.json, clip02/takeParts.mjs gap 3):
// ep4-revenge 6.83 s: "Half the court expects the dungeon tonight, my lord." 0.00-3.98; "Whose name goes first?" 4.86-6.82
// ep4-reform 15.30 s: "Nobody's." 0.00-0.98; "A ruler who wastes his reign settling grudges stays small forever." 1.52-6.62; "Open the granaries, cut taxes for farmers," 7.10-8.80; "welcome merchants, and promote men by merit" 8.90-11.64; "not flattery!" 12.1-15.28
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { revenge: 6.83, reform: 15.30 };
const parts = [
  ['wide', 2.5],       // the hall from the dais end: Caspian by the hearth, white-bearded; old George comes in at the far door (caption: Caspian)
  ['cas', 2.2],        // the duke by the fire: he watches the door (FACE S9)
  ['gWalk', 3.2],      // old George crossing the hall with the fat book (caption: George)
  ['gIn', .9],         // he stops and holds the book out
  ['court', 1.6],      // under "Half the court": the old court waiting outside the hall doors, uneasy (CUTAWAY)
  ['gOTS', 5.0],       // "...tonight, my lord. Whose name goes first?": George over the duke's shoulder (FACE S9)
  ['takeIns', 2.4],    // INSERT: Caspian takes the book (ARM G6): the book sharp and lit in the two hands
  ['weigh', 1.5],      // he weighs it in his hand
  ['toss', 1.9],       // the toss into the hearth's fire (ARM G11), from the side away from his throwing hand
  ['fire', 2.0],       // the book on the coals, burning: the crackle ("Nobody's." lands here)
  ['casFirm', 4.0],    // "A ruler who wastes his reign settling grudges stays small forever." (FACE S3c)
  ['gNod', 2.4],       // George's dry face under "Open the granaries, cut taxes for farmers": a slow approving nod
  ['casFirm2', 3.0],   // "welcome merchants, and promote men by merit"
  ['gNod2', 2.4],      // "not flattery!": George again
  ['wide2', 2.4],      // the hall, the fire, the order given
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'hall', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const L1 = S.gIn + .7, L2 = S.toss + 1.15;            // the two lines start
export const E = {
  ARRIVE: S.gIn - .2,
  GIVE: L1 + 4.4,
  TAKE: S.takeIns + .1,
  WEIGH: S.takeIns + 1.35,
  TOSS: S.toss,
  NOD0: S.gNod + .3, NOD1: S.gNod2 + .1, LAND: S.toss + 1.0,
  L1, L2,
};
export const LINES = [
  { id: 'ep4-revenge', who: 'george', face: 'george', start: L1, en: 'Half the court expects the dungeon tonight, my lord. Whose name goes first?', zh: '满朝旧臣今夜都在发抖，君上。先拿谁开刀？',
    parts: [{ at: 0, en: 'Half the court expects the dungeon tonight, my lord.', zh: '满朝旧臣今夜都在发抖，君上。' }, { at: 4.7, en: 'Whose name goes first?', zh: '先拿谁开刀？' }] },
  { id: 'ep4-reform', who: 'caspian', face: 'caspian', start: L2, en: 'Nobody\u2019s. A ruler who wastes his reign settling grudges stays small forever. Open the granaries, cut taxes for farmers, welcome merchants, and promote men by merit\u2014not flattery!',
    zh: '一个不拿。满脑子只想报私仇的君王，永远成不了大器。开仓济民、通商宽农、论功行赏——绝不养一个阿谀奉承之徒！',
    parts: [{ at: 0, en: 'Nobody\u2019s. A ruler who wastes his reign settling grudges stays small forever.', zh: '一个不拿。满脑子只想报私仇的君王，永远成不了大器。' }, { at: 7.0, en: 'Open the granaries, cut taxes for farmers, welcome merchants, and promote men by merit\u2014not flattery!', zh: '开仓济民、通商宽农、论功行赏——绝不养一个阿谀奉承之徒！' }] },
];
