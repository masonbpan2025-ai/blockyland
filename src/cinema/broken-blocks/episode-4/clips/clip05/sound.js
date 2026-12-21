import { DRUMS, E, END, S } from './timeline.js';

// Clip 5's sound (the full order, 2026-12-19): Chu's war drums playing on from clip 4 (the drumming kit's own strikes, cineDrum's drumCorps: no fade at
// the seam), the BOOM (all four on one stroke), and what the pictures show: Chu's charge (its roar and its feet), Sorrel's thinner cry as they run to meet
// it, the lines meeting, the din of the line; the pair (the cut at the head, ducked, the cut across the chest, the fall), Milo's fight (the cut on the
// board, the level cut through the air, the sweep, the bash); the rout and the crowd line ep4-crowd-through. New takes (clip05/sfxTakes.mjs, a prompt
// only, every one a new id): sfx-e5-charge, -sorcry, -clash, -board, -cut, -bash, -rout; each blow's take placed by its loudest moment (clip05/onsets.mjs)
// on the blow's own frame. Never more than 3 s without a meaningful sound (the drums all clip); no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
const PEAK = { board: .38, cut: .64, clash: .78, bash: 2.6, thud: 1.22 };   // (onsets.mjs: where in each take its blow is)
const part = (from, to) => DRUMS.map(d => ({ ...d, strikes: d.strikes.filter(s => s.t >= from && s.t < to).map(s => (s.t < .012 && s.t > -.12 ? { ...s, t: .012 } : s)) }));   // (the stroke on clip 4's last frame, which clip 4 does not play, is heard on clip 5's first: no beat lost at the seam)
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3-river-bank', gain: -19, lp: 7000, what: 'The Redwater behind them, all clip' },
    { kind: 'SFX', recipe: 'drumCorps', drums: part(-1, E.MEET), gain: 0, until: E.MEET, what: 'Chu\'s war drums, the doubled beat run on from clip 4, and the BOOM: all four on one stroke (ep4-chu-drums)', ...M },
    { kind: 'SFX', recipe: 'drumCorps', drums: part(E.MEET, END), gain: -9, until: END - .05, what: 'The drums beating on behind the fight, from the far bank', ...M },
    // the charge, and Sorrel's men running to meet it
    fx(E.BOOM + .12, 'sfx-e5-charge', E.MEET - E.BOOM - .1, -2, 'Chu\'s charge: hundreds of men roaring as they break into a run, their feet, boards and mail', { offset: 0, ...M }),
    fx(S.grass - .15, 'sfx-e5-sorcry', E.MEET - S.grass + .1, -4, 'Sorrel\'s cry as their line runs to meet it, boots on the grass', { offset: 1.0, ...M }),
    fx(E.MEET - PEAK.clash, 'sfx-e5-clash', 4.6, -1, 'The lines meet: boards on boards, bodies, then steel all along the line', { offset: 0, ...M }),
    fx(E.MEET + 2.8, 'sfx-ls13-hits', S.borne - E.MEET - 2.8, -13, 'The din of the line behind the pairs (a bed)', { offset: .2 }),
    // the pair (round 02): two clashes, the bind, the cut at the head ducked (its swing), the cut across the chest (the finisher, in the test's slow motion), the fall
    fx(E.CLASH1 - .14, 'sfx-swords-shields-2', .5, -3, 'The pair\'s first clash: steel on steel', { offset: 0, ...M }),
    fx(E.CLASH2 - .14, 'sfx-swords-shields-2', .55, -4, 'The second clash', { offset: .9, ...M }),
    fx(E.BIND - .14, 'sfx-swords-shields-2', .8, -2, 'His overhead on the high blade: the bind, steel grinding on steel', { offset: 0, ...M }),
    fx(E.DUCK - .3, 'sfx-e5-cut', .4, -8, 'The Chu man\'s blade swung over the ducked head', { offset: 0, ...M }),
    fx(E.CUT - PEAK.cut, 'sfx-e5-cut', 1.0, -3, 'The cut across the Chu man\'s chest', { offset: 0, ...M }),
    fx(E.FALL - .2, 'sfx-e3c-thuds', .9, -6, 'He goes down where he stands: a body on the ground', { offset: PEAK.thud - .2, ...M }),
    // Milo and the Chu captain (the sweep is cut, F-11)
    fx(E.BLOCK - PEAK.board, 'sfx-e5-board', 1.2, -2, 'The captain\'s cut on Milo\'s board', { offset: 0, ...M }),
    fx(E.LEAN - .55, 'sfx-e5-cut', .56, -6, 'Milo\'s level cut through the air as the captain leans out of it', { offset: 0, ...M }),
    fx(E.BASH - .15, 'sfx-e5-bash', 1.3, 0, 'Milo bashes him with the board: a hollow wooden thump, mail, a winded grunt', { offset: PEAK.bash - .15, ...M }),
    // borne back, the break, the rout
    fx(S.borne, 'sfx-e5-clash', 3.0, -6, 'Sorrel\'s line borne back: boards and steel all along it', { offset: 1.6, ...M }),
    fx(E.ROUT - .25, 'sfx-e5-rout', 6.0, -3, 'The break: frightened shouts, men running, a board dropped, the din behind them', { offset: 0, ...M }),
    fx(S.three - .1, 'sfx-e4-mudsteps', S.past - S.three + .2, -6, 'The three\'s feet running hard on the wet grass', { offset: 0, ...M }),
    fx(S.past, 'sfx-e5-rout', END - S.past - .02, -11, 'The rout running past the knoll (a bed)', { offset: 1.5 }),
    // the runners' own cries past the knoll (round 02, the lead's point 5): each his own voice, wordless
    fx(S.past + .45, 'sfx-e5-cry1', 1.6, -5, 'A young runner\'s frightened shouts', { offset: 0, ...M }),
    fx(S.past + 1.9, 'sfx-e5-cry2', 1.7, -6, 'An older runner gasping, hoarse', { offset: 0, ...M }),
    fx(S.past + 3.05, 'sfx-e5-cry3', END - S.past - 3.07, -6, 'A runner\'s strained yell breaking into gasps', { offset: 0, ...M }),
    fx(S.past + .1, 'sfx-c19-wind', END - S.past - .12, -15, 'The wind on the knoll', { offset: .5 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -17, attack: .9, release: 1.2, bright: .2,
      chords: [[.3, 5.2, ['D2', 'A2', 'F3']], [S.meet, S.borne - S.meet, ['Bb1', 'F2', 'D3']], [S.borne, S.three - S.borne, ['G1', 'D2', 'Bb2']], [S.three, END - S.three - .3, ['A1', 'E2', 'C#3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
