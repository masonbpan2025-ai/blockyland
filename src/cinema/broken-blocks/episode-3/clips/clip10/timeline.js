import { sequence } from '../../../../cineShots.js';
import { END as END9 } from '../clip09/timeline.js';

// Clip 10's timeline (PLAN row 9, II.2 Qi's Shield-Wall, re-told as the chase; B-12, 2026-12-19, the full order). The shots in order (clip10/ANNOTATED_STORY.md has each one's Mark):
//   run      the families run at the lens down the east road, the Horde at their heels (clip 9's `flee`, on)        turn     the raider at the head of the pursuit turns his head to the horns; the next two after him
//   horns    war-horns: Qi's riders come in along the north of the road, side-on (HORSE_ARCHERY II)                 cut      a rider cuts down a raider from the saddle (HORSE_RIDING VIII cut5)
//   bowl     another rides a raider down (HORSE_RIDING VIII bowl8)             order    Bors's flourish and the order (SWORD_FIGHT S1; ba-charge)           wall     the shield-wall closes across the road, axes on boards
//   comeOn..cut3  Bors against three (SWORD_FIGHT S2, S6, S10, S5, S7, S9: bors.js)          charge, rear  Haldor's gallop, the braking stop and the rear (HORSE_RIDING S5; HORSE_ARCHERY III)
//   torch    his golden sword knocks the torch into the cauldron (BODY_ACTING S12's cut on a held thing, dropPath)   break    the Horde breaks, riders overtaking (CROWD_SHOTS S7)
//   last     the last three run at the lens       safe    the families stop; the mother crouches over her child (ARM_ACTING G16)      hand     Bors's hand on her shoulder (G17-G18)
export const FPS = 30;
const fr = t => Math.round(t * FPS);
/** Clip 9's last frame (its END): the Horde's and the families' clock continues from here (clip time t = story time t - OFF). */
export const OFF = END9;
export const parts = [
  ['run', fr(3.4)], ['turn', fr(2.2)], ['horns', fr(2.4)], ['cut', fr(2.4)], ['bowl', fr(2.2)], ['order', fr(3.4)], ['wall', fr(3.5)],
  ['comeOn', 51], ['cut1', 29], ['second', 34], ['bash2', 24], ['third', 44], ['cut3', 34],
  ['charge', fr(1.7)], ['rear', fr(1.9)], ['torch', fr(3.6)], ['break', fr(3.6)], ['last', fr(3.4)], ['safe', fr(6.5)], ['hand', fr(6.0)],
];
export const SHOTS = sequence(0, parts.map(([name, frames]) => ({ name, scene: 'battle', frames })), { fps: FPS });
export const CUT = SHOTS.map(s => ({ ...s, id: s.name }));
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
/** Bors against three: the fight-scenes test's Act II at its own frames (its clock starts at S.comeOn); his flourish (the sword-fight test's S1) starts with the order. */
export const T2 = S.comeOn, f2 = n => T2 + n / FPS;
export const E = {
  TURN: S.turn + .25,                                   // the head man's head turns (and the next two, a beat apart)
  HORNS: S.turn + 1.2,
  CUT: S.cut + .95, BOWL: S.bowl + .6,                  // the rider's blade lands; the horse's shoulder
  ORDER: S.order + .1,                                  // ba-charge (7.07 s) starts
  KNOCK: S.torch + 1.0,                                 // Haldor's blade meets the torch
  HISS: S.torch + 1.55,                                 // the torch in the water
  BREAK: S.torch + 1.2,                                 // the Horde turns and runs (the back ranks first)
  SAFE: S.safe + .4, HAND: S.hand + 1.0,
  WIN: S.charge + .2,                                   // ep3-westmarch-win (5.14 s)
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ba-charge', who: 'bors', face: 'bors', start: E.ORDER, en: 'Shield-wedge\u2014FORM UP! Protect the families! Drive the Dire Horde out of Westmarch!', zh: '锋矢盾阵——结阵！护住百姓！把狄人全赶出卫国！',
    parts: [phr(0, 'Shield-wedge\u2014FORM UP!', '锋矢盾阵——结阵！'), phr(2.55, 'Protect the families!', '护住百姓！'), phr(4.2, 'Drive the Dire Horde out of Westmarch!', '把狄人全赶出卫国！')] },
  { id: 'ep3-westmarch-win', who: 'haldor', face: 'haldor', start: E.WIN, en: 'Hands off their homes! Qi\u2019s banner stands here\u2014RUN!', zh: '别碰百姓的房子！齐旗在此——滚出去！',
    parts: [phr(.05, 'Hands off their homes!', '别碰百姓的房子！'), phr(1.9, 'Qi\u2019s banner stands here\u2014', '齐旗在此——'), phr(4.35, 'RUN!', '滚出去！')] },
];
