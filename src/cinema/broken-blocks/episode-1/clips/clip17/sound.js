import { E, END, S } from './timeline.js';

// Clip 17's sound (round 01; round 02: the duel's new times, the giant's steps and Bram's breath before the first clash): every story sound a new take (sfx-c17-*, CLIP17_SFX) or one of clips 15 and 16's where the
// sound is the same; the sergeant's two orders, Vesper's line, Bram's oath, cry and last breath, the narrator after his
// fall. The blows are laid on the frames the fights land them (makeSound is given them by clip17.js). Never more than 3 s
// without a meaningful sound, and no fade at a seam.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const bed = (from, to, take, gain, what, extra = {}) => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', from, to, take, gain, what, ...extra });
const voice = (id, at, gain, what) => ({ kind: 'VOICE', recipe: 'voice', id, at, gain, room: .25, meaningful: true, who: 'Bram', what });
const M = { meaningful: true };
const BLOW = { board: ['sfx-c16-board', .9, -4, 'A blade bites a board'], blade: ['sfx-c15-steel', .8, -5, 'Steel rings on steel'], body: ['sfx-c17-hit', .9, -5, 'A blade cuts into a body'], air: ['sfx-c16-steel', .8, -9, 'A blade whooshes over a ducked head'] };
export function makeSound({ blows, thrown, shieldBreak, find, grabs, kneelFall }) {
  const hits = blows.filter(b => b.at > 0 && b.at < END - .2).map(b => {
    if (b.on === 'board' && b.weight >= 3 && b.at < S.alone) return fx(b.at - .3, 'sfx-c17-sweep', 1.6, -2, 'The giant’s blade crashes into a board', M);
    if (b.kind === 'bash') return fx(b.at - .02, 'sfx-c17-bash', 1.0, -4, 'A board bashed into a body', M);
    if (b.on === 'body' && b.stopped) return fx(b.at - .02, 'sfx-c17-pauldron', 1.0, -4, 'The blade scrapes the Harbinger’s pauldron in sparks', M);
    const [take, len, gain, what] = BLOW[b.on] ?? BLOW.blade;
    return fx(b.at - .02, take, len, gain + (b.weight >= 3 ? 2 : 0), what, M);
  });
  return [
    // VII.16 the pour, the line
    bed(0, S.chest, 'sfx-c16-siege', -14, 'The siege at the gate: the horde, fires, steel'),
    fx(.0, 'sfx-c15-horde', 2.4, -6, 'The End-Walkers pour through the gap, rasping', M),
    fx(.15, 'sfx-c15-feet', 1.8, -10, 'Their feet on the stones of the passage'),
    fx(E.RISE + .15, 'sfx-c16-groan', 1.3, -10, 'The thrown men get up, groaning', M),
    fx(E.BOARDS - .02, 'sfx-c16-boards', 1.2, -5, 'The boards come up together: wood on wood', M),
    fx(E.BOARDS + .45, 'sfx-c17-roar', 1.5, -8, 'The line roars', M),
    // VII.17
    fx(S.runDown, 'sfx-c15-feet', 2.0, -8, 'He runs down from the gatehouse', M),
    fx(S.flight, 'sfx-c15-feet', 2.0, -8, 'Running feet on the avenue', M),
    bed(S.flight, S.chest, 'sfx-c16-brazier', -14, 'The burning avenue'),
    // VII.18
    bed(S.chest, S.struck, 'sfx-c16-brazier', -11, 'The forum: burning roofs crackling'),
    bed(S.chest, S.struck, 'sfx-c16-siege', -22, 'The siege far off', { lp: 1200 }),
    fx(E.BURST - .03, 'sfx-c17-chest', 1.0, -3, 'The chest bursts on the step', M),
    fx(E.BURST + .06, 'sfx-c17-gems', 2.2, -4, 'Emeralds cascade down the marble', M),
    ...grabs.map(g => fx(g - .02, 'sfx-c17-gems', .35, -12, 'A gem snatched up', { offset: 1.2, ...M })),
    fx(E.LOOMS - .5, 'sfx-c17-stride', 1.5, -7, 'Heavy steps behind him; they stop', M),
    // VII.19 the melee
    bed(S.struck, END, 'sfx-c16-siege', -14, 'The siege at the gate'),
    fx(S.struck - .05, 'sfx-c17-roar', 1.3, -11, 'The gateway’s roar', M),
    fx(S.thins + .1, 'sfx-c16-groan', 1.4, -10, 'The fallen groan in the passage', M),
    // VII.20 the Harbinger
    fx(S.harbinger + .05, 'sfx-c17-stride', 2.2, -4, 'The giant’s slow heavy steps on stone', M),
    fx(E.LOCK + .5, 'sfx-c16-boards', .9, -5, 'Two boards lock together', M),
    ...thrown.map(t => fx(t - .02, 'sfx-c17-clatter', 1.2, -4, 'A man hurled across the stones, his armour clattering', M)),
    // VII.21 alone
    fx(S.alone + .15, 'sfx-c17-stride', 2.4, -6, 'The giant comes on among the fallen: slow heavy steps', M),
    fx(S.faceB, 'sfx-c15-breath', 1.1, -9, 'Bram’s breath, set', M),
    fx(shieldBreak - .03, 'sfx-c17-shatter', 1.3, -2, 'His shield bursts: wood cracking, the iron rim ringing', M),
    fx(shieldBreak + .2, 'sfx-c17-clatter', 1.0, -6, 'He is thrown down onto the stones', M),
    fx(S.rises + .25, 'sfx-c15-breath', 1.4, -8, 'His ragged breath as he gets up', M),
    voice('b-cry', E.CRY, -2, 'Bram’s hoarse battle cry as he charges (no words)'),
    fx(find - .02, 'sfx-c17-hit', 1.2, -2, 'The Harbinger’s blade finds him', M),
    voice('b-breath', E.BREATH, -4, 'His last breath goes out of him (no words)'),
    fx(kneelFall - 1.2, 'sfx-c17-fall', 3.0, -4, 'His armour strikes the stones as he falls forward', M),
    // VII.22
    fx(S.over + .3, 'sfx-c17-stride', 2.6, -7, 'Vex-Ahl steps over him and walks on', M),
    fx(S.pours, 'sfx-c15-horde', 3.0, -10, 'The horde pours past up the avenue', M),
    fx(S.pours + .2, 'sfx-c15-feet', 2.6, -11, 'Their running feet'),
    ...hits,
    // the score: dark strings through the line; brass for the Harbinger; everything at once, then one high string note as he falls
    { kind: 'MUSIC', recipe: 'strings', gain: -13, attack: .6, release: 1.2, bright: .4,
      chords: [[.1, S.lookUp - .2, ['D2', 'A2', 'F3']], [S.lookUp, S.chest - S.lookUp - .2, ['Bb1', 'F2', 'D3']], [S.chest + .1, S.struck - S.chest - .3, ['G1', 'D2', 'Bb2']],
        [S.struck, S.harbinger - S.struck - .2, ['D2', 'A2', 'F3', 'A3']], [S.harbinger, S.alone - S.harbinger - .1, ['C2', 'G2', 'Eb3'], ['C3', 'G3']],
        [S.alone, S.charge - S.alone - .1, ['D2', 'A2', 'D3', 'F3'], ['D3', 'A3']], [S.charge, find - S.charge, ['Bb1', 'F2', 'D3', 'F3', 'Bb3'], ['F3', 'Bb3']],
        [S.falls, S.over + 1.6 - S.falls, ['A5']], [S.over + 1.6, END - S.over - 1.8, ['D2', 'A2', 'F3']]] },
    { kind: 'MUSIC', recipe: 'pulse', gain: -14, drums: [...range(S.shields, S.lookUp, .5), ...range(S.struck, S.harbinger, .5), ...range(S.clashA, S.finds, .42)] },
  ];
}
function range(a, b, step) { const out = []; for (let t = a; t < b - .05; t += step) out.push(+t.toFixed(3)); return out; }
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
