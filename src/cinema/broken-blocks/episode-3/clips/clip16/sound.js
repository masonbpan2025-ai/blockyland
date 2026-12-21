import { E, END, S } from './timeline.js';

// Clip 16's sound (III.3 The Rush, part 2: the meeting; the full order, 2026-12-19): the din of the hosts, Chu's war-drums (clip 15's prompted take sfx-e3r-wardrums, looped) until the cut after Vira's order, then the drums doubled (sfx-e3s-drums2, from its own break at 2.2 s, so the fast beat lands on the cut); the
// cavalry, the charge closing, the meeting, the duel, the hoglin through the second rank, the dragon's fire and roar. The voice is Vira's ep3-vira-push (voices.js). New takes sfx-e3s-* (clip16/sfxTakes.mjs: a
// prompt each, nothing else sent); a take is used only where its prompt fits. Never more than 3 s without a meaningful sound (the ambience is not counted); no fade at a seam; no cue runs past the end.
const room = (at, len) => Math.min(len, +(END - Math.max(0, at) - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at: Math.max(0, at), take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3r-din', gain: -17, lp: 5200, what: 'The din of the hosts on the meadow, horns and drums, wind' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: E.DOUBLE, take: 'sfx-e3r-wardrums', gain: -15, lp: 6000, what: 'Chu\'s war-drums beat on behind the levee, at their first tempo (looped up to the cut)' },
    fx(S.cavalry - .05, 'sfx-e3s-gallop', 3.0, -5, 'Qi\'s heavy horse at the gallop', { offset: 0 }),
    fx(S.aerial + .2, 'sfx-e3r-charge', 4.2, -8, 'Both hosts at the run, closing', { offset: 1.0 }),
    fx(S.meet - .55, 'sfx-e3s-meet', 5.0, -3, 'The hosts meet: shields and steel along the whole line', { offset: 0 }),
    fx(S.clashB - .1, 'sfx-e3s-duel', 5.0, -4, 'The duel: blade on blade, bound blades, the duck, the cut, the man down', { offset: 0 }),
    fx(S.tossed - .15, 'sfx-e3s-hogline', 3.0, -3, 'A hoglin through Chu\'s second rank: a man thrown, another bowled over', { offset: 0 }),
    fx(E.CRACK - 1.55, 'sfx-e3s-board', 4.0, -3, 'Tusker leaps and his axe splits the board into planks (the take\'s crack, 1.55 s into it, is on the frame the board goes); the man thrown flat; Tusker roars over him', { offset: 0 }),
    fx(S.viraA, 'sfx-e3r-charge', 3.9, -10, 'The two hosts locked together, roaring; the coalition\'s front gives ground', { offset: 2.0 }),
    fx(E.DOUBLE, 'sfx-e3s-drums2', 3.8, -5, 'Chu\'s war-drums DOUBLED on Vira\'s order: the fast beat is on the cut (the take\'s own break is at 2.2 s)', { offset: 2.2 }),
    fx(E.DOUBLE + 3.7, 'sfx-e3s-drums2', 1.0, -6, 'The doubled drums go on to the end', { offset: 3.6 }),
    fx(S.breath - .1, 'sfx-e3s-fire', 4.0, -4, 'The dragon\'s fire sweeps over the coalition\'s second line', { offset: 0 }),
    fx(E.ROAR, 'sfx-e3m-dragonroar', 3.0, -6, 'The dragon roars over the fire', { offset: 0 }),
    fx(S.viraB, 'sfx-e3r-charge', 2.7, -9, 'The host roars on under the drums', { offset: 3.2 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -9, attack: 1.2, release: 1.2, bright: .32,
      chords: [[.1, S.meet - .2, ['C2', 'G2', 'Eb3']], [S.meet, S.viraA - S.meet - .1, ['Bb1', 'F2', 'Db3', 'F3']], [S.viraA, S.breath - S.viraA - .1, ['C2', 'G2', 'C3', 'Eb3']], [S.breath, END - S.breath - .1, ['C2', 'G2', 'Eb3', 'G3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: 0 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
