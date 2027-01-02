// The spear-fight skill test, build "opus" (film/guides/tests/SPEAR_FIGHT/opus/PLAN.md): one duel on foot, a spear
// against a straight sword, 35 s at 60 frames a second in real time. The film's second 0 is the reference's 1:30.00, so
// a moment at 14.05 here is the moment at 1:44.05 there: every label says which shot of the study it is.
import { FPS, DURATION, T0 } from './spearFightOpusMoves.js';

const clock = s => `1:${String((s - 60).toFixed(1)).padStart(4, '0')}`, L = (from, to, text) => ({ from: from - T0, to: to - T0, text: `${text} · ref ${clock(from)}-${clock(to)}` });

export const SPEAR_FIGHT_OPUS_STORY = {
  id: 'skilltest-spear-fight-opus',
  title: '枪与剑 · SPEAR AND SWORD', englishTitle: 'SPEAR FIGHT SKILL TEST',
  tagline: 'A duel on foot between the spear of Yue and the sword of Wu: pokes, long swings, a sweep, two leaps, a table, and a shaft cut through.',
  brand: 'Blockyland Studios',
  duration: DURATION, fps: FPS, posterTime: 14.15,
  noTitle: true, noEndCard: true, audioDir: null, fadeIn: 0, fadeOut: 0,
  lens: { fstop: 4 },
  lines: [],
  labels: [
    L(90, 92.38, 'She takes a spear from the rack, sweeps it out and turns it twice'),
    L(92.38, 95.55, 'A first poke, turned aside; the shaft turned round her in figure-eights, to a still point'),
    L(95.55, 101.38, 'From above: pokes and long swings, each met at a long arm\'s reach with the trunk behind it'),
    L(101.38, 103.75, 'The low sweep out of a squat; he jumps it, one leg kicked out straight'),
    L(103.75, 105.27, 'The leap, the spear long across her back, a whole turn in the air, down into a lunge that sends it back'),
    L(105.27, 109.64, 'Level swings at the height of his head: he folds flat at the waist under them and comes up turning'),
    L(109.64, 111.94, 'Wide: an overhead smash on the level blade; a leap with the swing in the air; a long low lunge'),
    L(111.94, 115.19, 'Into the hall: she drives him back, high, low, the butt, and the kick that puts him on the table'),
    L(115.19, 117.90, 'Pinned: the point held off his face with the flat of the blade; he rolls out from under it'),
    L(117.90, 119.45, 'The leap and the smash that breaks the table'),
    L(119.45, 122.03, 'The spear used as a staff: head, butt, head; the smash met over his head'),
    L(122.03, 123.83, 'He takes hold of the shaft, and cuts it; and cuts again'),
    L(123.83, 125, 'She fights on with a half in each hand'),
  ],
  moral: 'The arm is as long as the turn behind it.',
};
