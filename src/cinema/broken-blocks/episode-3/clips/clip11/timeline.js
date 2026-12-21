import { sequence } from '../../../../cineShots.js';

// Clip 11 (row 10 of PLAN.md, II.3a: Rebuilding Home at Stonehill, to the beam; file number 11), the speed process, 2026-12-15. Stonehill, a soft morning: the families on the hilltop among their bundles, grey smoke far north (CROWD crane over the hill), Haldor and Galen ride up the road and dismount (HORSE S13 off), they walk to the elder,
// Galen shows him the map (ARM G6 held, G4 a place on it) and points down the road (G3), the convoy comes up it from high (CROWD S10-S12 marchCrane: donkeys and llamas led, masons behind), the elder's tears over `ep3-elder` (FACE S4 grief to joy) cut to what he names (the chests and masons, the empty plots under the smoke),
// and HERO: Haldor heaves the ram up as the roof-beam onto his shoulder (BODY S10's two-handed lift, the carry as guideline 10's), groans (FACE S4 pain) under `ep3-beam`, Bors takes the other end, and they carry it off.
// B-16 (the user, 2026-12-19; the lead, 2026-12-20): the `map` (11.6-16.6) and `road` (16.6-20.0) shots are cut (no line there; Galen's arm into empty air): 8.4 s shorter, everything after them 8.4 s earlier.
// PLAN (film seconds): 0 crane | 4.6 off | 8.2 meet | 11.6 convoy | 17.4 elderA (`ep3-elder` from 17.5) | 21.8 chests | 26.4 plots | 30.2 elderB | 32.4 lay | 34.2 heave | 36.6 under (`ep3-beam` from 36.6) | 40.2 bors | 44.0 carry | 47.8
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const parts = [['crane', 4.6], ['off', 3.6], ['meet', 3.4], ['convoy', 5.8], ['elderA', 4.4], ['chests', 4.6], ['plots', 3.8], ['elderB', 2.2], ['lay', 1.8], ['heave', 2.4], ['under', 3.6], ['bors', 3.8], ['carry', 3.8]];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'stonehill', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  STOP: 4.0,                    // the two horses are halted at the top of the road
  OFF_H: S.off + .2,            // Haldor swings down (getOff at)
  OFF_G: S.off + .8,            // Galen swings down
  ELDER: S.elderA + .1,         // ep3-elder (12.88 s): "Wait..." .06-.88; "you aren't conquering our ruins?" 1.36-4.28; "You brought timber, grain, and masons..." 4.96-8.96; "to rebuild our homes from ash?!" 9.82-12.64
  BEAM: S.under,                // ep3-beam (7.20 s): "Qi doesn't leave its neighbors in ashes!" .10-2.72; "Here--" 3.12-3.42; "grab the other end, Bors," 3.82-5.12; "this beam is heavier than it looks!" 5.46-7.18
  HEAVE0: S.heave + .2,         // his hands go to the beam's head end
  HEAVE1: S.heave + 1.9,        // the end is on his shoulder
  BORS: S.under + 3.9,          // Bors steps in at "Bors" (3.82 s into the line)
  LIFT0: S.bors + 1.3,          // his hands go to the tail
  LIFT1: S.bors + 2.8,          // the beam is level on both shoulders
  WALK: S.carry + .2,           // they carry it off west
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ep3-elder', who: 'wmElder', face: 'elder', start: E.ELDER, en: 'Wait... you aren’t conquering our ruins? You brought timber, grain, and masons... to rebuild our homes from ash?!',
    parts: [phr(.06, 'Wait...', '等等……'), phr(1.36, 'you aren’t conquering our ruins?', '齐国不是来吞并我们的？'), phr(4.96, 'You brought timber, grain, and masons...', '你们运来木石、粮草和工匠……'), phr(9.82, 'to rebuild our homes from ash?!', '是要帮我们从灰烬里重建家园？！')], zh: '等等……齐国不是来吞并我们的？你们运来木石、粮草和工匠……是要帮我们从灰烬里重建家园？！' },
  { id: 'ep3-beam', who: 'haldorYoung', face: 'haldor', start: E.BEAM, en: 'Qi doesn’t leave its neighbors in ashes! Here—grab the other end, Bors, this beam is heavier than it looks!',
    parts: [phr(.10, 'Qi doesn’t leave its neighbors in ashes!', '齐国可不会把邻邦丢在焦土里！'), phr(3.12, 'Here—', '喂——'), phr(3.82, 'grab the other end, Bors,', '鲍叔，搭把手，'), phr(5.46, 'this beam is heavier than it looks!', '这根大梁比看着沉多了！')], zh: '齐国可不会把邻邦丢在焦土里！喂——鲍叔，搭把手，这根大梁比看着沉多了！' },
];
