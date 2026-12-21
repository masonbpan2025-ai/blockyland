import { E, END, S } from './timeline.js';

// Clip 8's sound (the speed process, 2026-12-19): the night garden and the lane. The wind and the torches are the bed (ambience: they do not count); the story's own sounds carry every second: the hooded men's cloth on the wall and each drop
// (sfx-e4-drop, on its landing), every blow of the fight at the engine's own contact (a cut on the board, a cut through air, a cut that ends a man with the thud of his fall: episode 5's cut/board and episode 3's thuds, placed by their
// peaks), the sword lowered (sfx-e4-sheath), Caspian's gasp (sfx-e4-gasp) and the fourth's cut at his head, the gate flung open (sfx-e4-gateopen), the vault (sfx-e4-mount), the gallop (episode 3's), the arrows (sfx-e4-thunk into the oak,
// sfx-e4-hiss past Caspian) and the two lines (ep4-flee, ep4-flee2). New takes are public/cinema-broken-e4/sfx/sfx-e4-*.wav (clip08/sfxTakes.mjs: an SFX prompt only); the rest are the library's. Never more than 3 s without a meaningful sound,
// no fade at a seam, no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
const PEAK = { board: .39, cut: .62, thud: 1.23, drop: .67, hiss: 1.34 };   // (where in each take its sound is)
export function makeSound({ contacts = [], pair4 = [], landings = [], arrows = { thunks: [], hiss: S.gallop + 2.1 }, ride = [] } = {}) {
  const out = [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c19-wind', gain: -21, lp: 5000, what: 'A faint night wind over the garden and the lane' },
    fx(.2, 'sfx-ls15-cloth', 1.4, -9, 'Cloaks and leather shifting on the wall walk as three hooded men crouch to drop', { offset: .4, ...M }),
    fx(S.wall + 1.5, 'sfx-e4-helmet', 1.2, -9, 'Xavier\'s plate and helmet as he steps out before them', { offset: 0, ...M }),
  ];
  landings.forEach((at, i) => out.push(fx(at - PEAK.drop, 'sfx-e4-drop', 2.0, -4, `A hooded man drops from the wall onto the earth (${i + 1}/3)`, { offset: 0, ...M })));
  for (const c of contacts) {
    if (c.take === 'brace' || c.take === 'parry') out.push(fx(c.t - PEAK.board, 'sfx-e5-board', 1.2, -2, `A cut meets the board or the blade (${c.take})`, { offset: 0, ...M }));
    else if (c.take === 'void') out.push(fx(c.t - PEAK.cut, 'sfx-e5-cut', 1.0, -7, 'A cut through the air that the other steps out of', { offset: 0, ...M }));
    else { out.push(fx(c.t - PEAK.cut, 'sfx-e5-cut', 1.0, -3, 'Xavier\'s cut ends a man', { offset: 0, ...M })); out.push(fx(c.t + .12, 'sfx-e3c-thuds', .9, -6, 'The man goes down where he stands', { offset: PEAK.thud - .12, ...M })); }
  }
  for (const c of pair4) out.push(fx(c.t - PEAK.cut, 'sfx-e5-cut', 1.0, -4, 'The fourth\'s cut at Caspian\'s head, a hand\'s breadth from his face', { offset: 0, ...M }));
  out.push(
    fx(E.T2 + 7.2 + .4, 'sfx-e4-sheath', 3.0, -7, 'Xavier lowers his sword over the three: a slow breath, plate, steel shaken clean', { offset: 0, ...M }),
    fx(E.FOURTH + .1, 'sfx-e4-gasp', 2.0, -5, 'Caspian\'s sharp gasp and a stumbling step back as the fourth comes out of the dark', { offset: 0, ...M }),
    fx(E.LEAF1 - .1 - .84, 'sfx-e4-gateopen', 2.95, -2, 'Hugh flings the gate open: the leaves bang wide against the wall (sfx-e4-gateopen)', { offset: 0, ...M }),
    fx(S.gate + 1.2 - 1.25, 'sfx-e4-snort', 2.0, -9, 'The horses in the lane stamp and snort at the noise', { offset: 0, ...M }),
    fx(S.mount - .8, 'sfx-e4-mount', 5.0, -3, 'They vault into the saddles: slapping leather, stamping hooves (sfx-e4-mount)', { offset: 0, ...M }),
    fx(S.mount + 2.6, 'sfx-ls13-gallop', S.gateArrows - S.mount - 2.0, -3, 'The gallop down the lane', { offset: 1.0, ...M }),
    fx(S.gateArrows + .1, 'sfx-ls13-gallop', S.last + 3.9 - S.gateArrows - .1, -9, 'The gallop goes on under the two lines', { offset: .5, ...M }),
  );
  for (const t of arrows.thunks) out.push(fx(t - .87, 'sfx-e4-thunk', 1.4, -3, 'An arrow thunks into the oak of the gate (sfx-e4-thunk)', { offset: 0, ...M }));
  out.push(fx(arrows.hiss - PEAK.hiss, 'sfx-e4-hiss', 2.0, -4, 'An arrow hisses past Caspian\'s head as he ducks (sfx-e4-hiss)', { offset: 0, ...M }));
  out.push({ kind: 'MUSIC', recipe: 'strings', gain: -17, attack: .9, release: 1.4, bright: .45,
    chords: [[.4, 4.0, ['D2', 'A2', 'F3']], [S.comeOn, 6.6, ['Bb1', 'F2', 'D3']], [S.after, 4.0, ['G1', 'D2', 'Bb2']], [S.gate, 5.2, ['A1', 'E2', 'C3']], [S.mount, 9.0, ['D2', 'A2', 'F3', 'C4']], [S.ride1, END - S.ride1 - .1, ['Bb1', 'F2', 'D3', 'A3']]] });
  return out;
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
