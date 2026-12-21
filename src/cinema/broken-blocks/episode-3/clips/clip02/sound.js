import { E, END, S } from './timeline.js';

// Clip 2's sound (I.1, B-10, 2026-12-18): the blizzard over the keep; the ram run at the oak three times, the third bursting it; the garrison loosing from the wall
// and the arrows thudding into the rammers' boards; the host's roar; the champion's heavy steps, the arrows striking him, his knees, his roar up again; Aaron's
// draw and the slow release; the arrow in his chest, the fall and the axe in the snow; the Chief's strides; the host's laughter at the taunt; the next arrow
// nocked; the boards up and locked (`ep3-stand-sfx`). New takes sfx-e3a-* (clip02/sfxTakes.mjs, a prompt each, nothing else sent); the wind is the library's.
// Each take's own loud moment (its peak, measured: PEAK) is laid on the picture's moment. Never more than 3 s without a meaningful sound (the ambience is not
// counted); no fade at a seam; no cue runs past the end. The story's sounds sit 6 dB over episode 3's usual (story +3): the battle is as loud as the taunt,
// and the cues under the lines are 4-6 dB lower than in the battle. The music's last chord is clip 3's first (D2 A2 C3), so the join is one sound.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
// where in each new take its own hit is (seconds from the take's start; round-01/work/peaks.py)
export const PEAK = { 'sfx-e3a-ram': 2.76, 'sfx-e3a-burst': .26, 'sfx-e3a-loose': .38, 'sfx-e3a-hits': .2, 'sfx-e3a-kneel': .5, 'sfx-e3a-slow': .62, 'sfx-e3a-fall': .06, 'sfx-e3a-lock': 1.06, 'sfx-e3a-nock': .3, 'sfx-e3a-boardhit': .16 };   // (the boom, the crack, the first string, the first thunk, the knees, the twang, the thunk, the clack, the click)
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
/** A take laid so that its own hit falls on the picture's second `hit` (as much of the take before it as `pre` allows). */
const onHit = (hit, take, len, gain, what, pre = .6) => { const p = PEAK[take] ?? 0, lead = Math.min(pre, p); return fx(+(hit - lead).toFixed(3), take, len, gain, what, { offset: +(p - lead).toFixed(3) }); };
export function makeSound() {
  const B = E.BLOWS;
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-summit-wind', gain: -16, lp: 3000, what: 'The wind over the keep and the snowfield' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3a-storm', gain: -19, lp: 3200, what: 'The blizzard\'s gusts over the burnt wall, embers ticking in charred timber' },   // (round 02: was sfx-c19-wind, a burnt marble city\'s dawn wind)
    fx(.05, 'sfx-e3a-roar', 2.4, -10, 'The raider host before the gate, a low roar in the storm', { offset: .8 }),
    onHit(B[0], 'sfx-e3a-ram', 2.6, -4, 'The ram run at the oak: the first blow'),
    onHit(B[1], 'sfx-e3a-ram', 2.3, -2, 'The second blow, the leaves shuddering'),
    fx(S.sky - .3, 'sfx-e3c-draw', 1.4, -12, 'The garrison on the wall draws, a dozen bows creaking'),
    onHit(S.sky + .75, 'sfx-e3a-loose', 2.0, -5, 'The bowstrings snap one after another, the arrows hiss down', .4),
    // (round 03, the lead: three arrows go into the boards and four into the snow (the rank re-laid), so a thud for each board hit and a soft thump for each
    //  in the snow, on the frames `rain` shows them: the probe's hits on the test clock, read through rain's window (win 15.55, rate 1). Was sfx-e3c-thuds, dozens of hits)
    onHit(6.927, 'sfx-e3a-boardhit', .9, -5, 'An arrow thuds into the board of the Chief\'s man', .14),
    onHit(6.938, 'sfx-e3a-boardhit', .9, -10, 'A second arrow into the board man\'s board on the same instant', .14),
    onHit(7.046, 'sfx-e3a-boardhit', 1.0, -5, 'A third arrow thuds into the same board man\'s board', .14),
    ...[[6.867, .4, .32, -12], [6.911, .88, .25, -12], [7.041, 1.32, .35, -16], [7.138, 1.7, .22, -12]].map(([hit, off, len, g]) =>   // (each a bump of sfx-e3a-snowhits, its own thump .07-.13 s in)
      fx(+(hit - .1).toFixed(3), 'sfx-e3a-snowhits', len, g, 'An arrow drops into the snow by the boards, a soft thump', { offset: off })),
    fx(S.peek + .5, 'sfx-e3a-shift', 1.4, -14, 'A board man shifts behind his board, mail and leather'),   // (round 02: was sfx-cloth-squeaks, a cloth on glass)
    fx(E.ORDER + .35, 'sfx-e3a-roar', 2.0, -9, 'The host answers the Chief\'s raised axe', { offset: .4 }),
    onHit(B[2], 'sfx-e3a-burst', 3.2, -1, 'BOOM: the crossbeam snaps, the leaves fly in, splinters over the snow'),
    fx(E.ROAR0, 'sfx-e3a-roar', 2.4, -5, 'The host roars as the gate goes, weapons up'),
    fx(S.comes - .1, 'sfx-e3a-steps', 6.2, -8, 'The champion\'s heavy steps in the snow, his iron clanking'),
    onHit(S.line + .25, 'sfx-e3a-loose', 1.6, -9, 'The kneeling line looses, each at his own moment', .3),
    onHit(S.comes + 1.4, 'sfx-e3a-hits', 3.4, -5, 'The arrows strike him one after another; he grunts and comes on', .2),
    onHit(S.through + .2, 'sfx-e3a-hits', 2.6, -6, 'Arrow after arrow in his iron', .2),
    onHit(S.knee + .64, 'sfx-e3a-kneel', 2.4, -3, 'He goes down on his knees in the snow, groans, and gets up again with a roar'),
    fx(S.draw + .05, 'sfx-e3a-draw1', 1.3, -9, 'Aaron draws one of his last arrows'),   // (round 02: was sfx-e3c-draw, a rank of bows at once)
    onHit(S.slow + .45, 'sfx-e3a-slow', 1.9, -3, 'The release again, slow: the long twang and the arrow\'s whistle', .45),
    onHit(S.falls + .05, 'sfx-e3a-fall', 3.0, -2, 'The arrow in his chest; he goes back into the snow, his axe spinning down', .1),
    fx(S.chiefIn + .1, 'sfx-e3a-steps', 3.2, -13, 'The Chief strides up to the breach, his axe dragging', { offset: .5 }),
    fx(S.chiefIn + .6, 'sfx-e3a-laugh', 2.7, -16, 'Behind the Chief striding up, the host jeers, axes up', { offset: 1.0 }),   // (B-11 sweep: the story's jeer, seen in chiefIn)
    fx(S.tauntB + .9, 'sfx-e3a-laugh', 3.0, -19, 'The host laughs and jeers behind the Chief'),
    fx(S.tauntB + 3.4, 'sfx-e3a-roar', 1.8, -16, 'A roar along the host', { offset: .6 }),
    onHit(E.NOCK + .5, 'sfx-e3a-nock', 1.6, -12, 'The next arrow from the quiver onto the string', .5),
    onHit(E.BOARDS + .3, 'sfx-e3a-lock', 1.4, -11, '"Shields up": the guards\' boards come up', .3),
    onHit(E.LOCK0 + .3, 'sfx-e3a-lock', 1.2, -10, 'The first guard steps up into the breach, his board knocking on the leaf', .3),
    onHit(E.LOCK1 - .2, 'sfx-e3a-lock', 1.2, -6, 'The boards locked edge to edge in the breach (ep3-stand-sfx)', .3),
    fx(END - 1.4, 'sfx-e3a-roar', 1.3, -20, 'A low growl along the host', { offset: 1.2 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -10, attack: 1.2, release: 1.4, bright: .3,
      chords: [[.1, S.comes - .3, ['D2', 'A2', 'C3']], [S.comes - .1, S.chiefIn - S.comes - .2, ['D2', 'A2', 'D3', 'F3']], [S.chiefIn, S.stand - S.chiefIn - .1, ['C2', 'G2', 'Eb3', 'G3']], [S.stand, END - S.stand - .02, ['D2', 'A2', 'C3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 3, amb: -12, music: -10, master: -2.5 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
