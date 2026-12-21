import * as DR from '../../../../cineDrum.js';
import { RECIPES } from '../sound.js';
import { E, END, S } from './timeline.js';
import { MARCH, strikesOf } from './drums.js';

// (B-28, 2026-12-14) the drum corps' own strikes, each drummer's list (clip06/drums.js) played by the drumming skill's playDrums, as clip 13's (clip13/sound.js:10), so every stroke is on the frame of its sound
RECIPES.c6Drums = (Mx, c) => { const strikes = strikesOf(c.corps ?? 0).filter(s => s.t >= c.from && s.t < c.to); DR.playDrums(Mx.K.fx, strikes, { gain: c.gain ?? .5, pitch: c.pitch ?? 1, p: c.pan ?? 0 }); Mx.cues.push({ from: c.from, to: Math.min(Mx.dur, c.to), what: c.what }); };

// Clip 6's sound (the speed process, 2026-12-10): the couriers' galloping hooves and the cry over them; the cut to Luvale is made on the hooves' end and the march's boots, the banners' flap and Luvale's war
// drums under the column; the cut to Jura on a new gallop and the gorge's wind. The takes are episode 1's library (public/cinema-broken-e2/sfx/), none newly recorded. Never more than 3 s without a
// meaningful sound; no fade at a seam.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.jWide, take: 'sfx-c19-wind', gain: -26, lp: 2400, what: 'Open air over the road and the highway' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.jWide, to: END, take: 'sfx-summit-wind', gain: -22, lp: 2600, what: 'Wind down the red-clay gorge' },
    fx(0, 'sfx-c15r10-march2', S.drums + .3, -9, 'Two horses at the gallop out of the gate, armour and tack jangling', M),
    fx(S.drums, 'sfx-c15r10-march1', 9.5 + S.luWide - S.drums, -12, 'The column\'s boots and gear, marching', { offset: .2, ...M }),
    ...[[0, .74, -.5, .5], [1, .86, -.25, .5], [2, .8, .2, .5], [3, .92, .45, .5], [4, .62, 0, .62]].map(([corps, pitch, pan, gain]) => ({ kind: 'SFX', recipe: 'c6Drums', corps, from: MARCH.from, to: MARCH.to + .2, gain, pitch, pan, what: corps < 4 ? `Luvale's drummer ${corps + 1} beats the march` : 'The leader\'s great drum on every second beat', meaningful: true })),
    fx(S.luWide + .9, 'sfx-c15r10-wardrums', 11.2, -13, 'Luvale\'s war drums', { offset: 1.0, ...M }),   // (B-28: before it, the corps' own strikes)
    fx(S.esc1 + .2, 'sfx-banners', 3.6, -17, 'Banners snapping over the column', M),
    fx(S.luWide + 9.4, 'sfx-c15r10-march1', S.jWide - S.luWide - 9.4 + .1, -12, 'Boots and gear, the column crawling on', { offset: .6, ...M }),
    fx(S.jWide - .1, 'sfx-c15r10-march2', END - S.jWide + .1, -7, 'Two horses at the gallop down the gorge', M),
    fx(S.ride1 + .2, 'sfx-c20-hooves', 5.2, -12, 'Hooves close on the red clay', M),
    { kind: 'MUSIC', recipe: 'strings', gain: -18, attack: .8, release: 1.4, bright: .5,
      chords: [[0, S.luWide, ['D3', 'A3', 'F4']], [S.luWide, S.jWide - S.luWide, ['A2', 'E3', 'C4']], [S.jWide, END - S.jWide, ['D3', 'A3', 'F4'], ['A4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
