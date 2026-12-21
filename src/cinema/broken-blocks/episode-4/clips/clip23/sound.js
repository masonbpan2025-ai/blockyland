import { E, END, S } from './timeline.js';

// Clip 23's sound (the speed process, 2026-12-20): the siege's far edge (drums, shouts: sfx-e4-siegefar, new) and the volleys (a bowstring at each man's own release, an arrow's thud at each arrival, the rain on the stone: sfx-e4-stonehit, new), then Copper Keep's yard by day:
// the gallop, the skid, the horse blowing, the saddle, his running steps, the knee going down in armour, the cloth and plate as he is lifted, the horses of the flash, and the horse standing behind them to the end. The yard's breeze is the bed (ambience: it
// does not count); every other second is a story sound. The voices ep4-milo-plea and ep4-ca-sorrel carry the middle. No fade at a seam.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: Math.min(len, END - at), gain, what, meaningful: true, ...extra });
export function makeSound({ rel = [], hit = [], kneel = 0, land = 0 } = {}) {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.gallop - .3, to: END, take: 'sfx-e4-townday', gain: -20, lp: 7000, what: 'The yard of Copper Keep by day, a breeze (sfx-e4-townday)' },
    fx(0, 'sfx-e4-siegefar', 6.0, -11, 'The far edge of the siege: a slow drum and distant shouts (sfx-e4-siegefar)', { offset: 0 }),
    ...rel.map((t, i) => fx(t - .05, 'sfx-e6-bow', 1.0, -8 - (i % 3), `Archer ${i + 1}\u2019s bowstring (sfx-e6-bow)`, { offset: 0 })),
    ...hit.map((t, i) => fx(t - .02, 'sfx-e4-thunk', .6, -10 - (i % 2), `Arrow ${i + 1} thuds into the stone (sfx-e4-thunk)`, { offset: 0 })),
    fx(E.ORDER1 + 1.5, 'sfx-e4-stonehit', 2.6, -9, 'The volley rains on the boards and the battlements: hisses, ticks and thuds (sfx-e4-stonehit)', { offset: 0 }),
    fx(E.ORDER2 + 1.5, 'sfx-e4-stonehit', 2.6, -9, 'The second volley on the boards (sfx-e4-stonehit)', { offset: 0 }),
    fx(E.ORDER3 + 1.4, 'sfx-e4-stonehit', 2.2, -10, 'The third volley under the plea (sfx-e4-stonehit)', { offset: 0 }),
    fx(S.gallop - .5, 'sfx-e6-gallop', 3.6, -4, 'One horse galloping up the lane into the yard (sfx-e6-gallop)', { offset: .6 }),
    fx(E.T0 + 2.85 - .1, 'sfx-e6-skid', 3.0, -5, 'The horse slides to a stop on dust and stone (sfx-e6-skid)', { offset: 0 }),
    fx(E.T0 + 3.95 + .4, 'sfx-e4-snort', 2.0, -9, 'The horse blowing hard after the gallop (sfx-e4-snort)', { offset: 0 }),
    fx(E.OFF - .05, 'sfx-e4-saddle', 3.0, -8, 'The saddle creaking and his boots landing (sfx-e4-saddle)', { offset: 0 }),
    fx(land + .1, 'sfx-armor-run', 2.0, -10, 'His armour on the run to the duke (sfx-armor-run)', { offset: 0 }),
    fx(kneel - .1, 'sfx-e3a-kneel', 1.6, -7, 'He drops to one knee in his armour (sfx-e3a-kneel)', { offset: 0 }),
    fx(S.pleaB + .6, 'sfx-e4-horsestand', 3.0, -14, 'His horse standing behind him, blowing (sfx-e4-horsestand)', { offset: .6 }),
    fx(S.casL + .5, 'sfx-ls15-cloth', 1.4, -13, 'Caspian\u2019s robe as he steps in', { offset: 1.0 }),
    fx(E.GRIP - .1, 'sfx-ls15-cloth', 1.6, -9, 'The hand on the forearm, plate and cloth (sfx-ls15-cloth)', { offset: .3 }),
    fx(E.RISE - .05, 'sfx-armor-run', 1.4, -9, 'Milo rises in his armour (sfx-armor-run)', { offset: .4 }),
    fx(S.horsesF - .08, 'sfx-c12-horses', 1.8, -5, 'FLASH: the twenty horses led into Sorrel\u2019s yard, hooves on the paving (sfx-c12-horses)', { offset: 1.0 }),
    fx(S.casF + .6, 'sfx-e4-helmet', 1.6, -12, 'Plate shifting as they stand together', { offset: 0 }),
    fx(S.rides + .2, 'sfx-e4-horsestand', 3.0, -12, 'The horse stamping, the yard waiting (sfx-e4-horsestand)', { offset: .8 }),
    fx(E.NOD - .1, 'sfx-ls15-cloth', 1.6, -9, 'His robe as he sets his jaw', { offset: .4 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -22, attack: 1.8, release: 2.2, bright: .3,
      chords: [[0, S.gallop, ['D2', 'A2', 'F3']], [S.gallop - .3, S.lift - S.gallop + .3, ['Bb1', 'F2', 'D3']], [S.lift - .2, END - S.lift + .2, ['G2', 'D3', 'Bb3', 'D4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
