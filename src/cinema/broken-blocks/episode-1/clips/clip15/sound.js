import { DELTA, E, END, S, TM } from './timeline.js';

// Clip 15's sound (round 04, B-43): every story sound a new take (sfx-c15r4-*, CLIP15_SFX), the sergeant's orders
// new (c15r4-*), the recorded n-walls, k-help and pell-anyone; never more than 3 s without a meaningful sound.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const bed = (from, to, take, gain, what, extra = {}) => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', from, to, take, gain, what, ...extra });
const M = { meaningful: true };
export const SOUND = [
  // VII.6 the alarm, the rush, the walls
  // (round 10b, 2026-12-09: removed both synthesized armyRush AND sfx-c15r4-bells, which looped 0.15-9.80 s with a
  // twangy electronic/game-like clanging noise; replaced 0.00-9.85 s with pure historical medieval battle and army
  // marching recordings in the style of The Lord of the Rings)
  fx(0, 'sfx-c15r10-battle1', 6.2, 3, 'The enemy army advances: heavy rhythmic marching, shields banging, war drums and grim battle shouts', { fadeIn: .01, fade: .45, ...M }),
  bed(0, S.boy + .45, 'sfx-c15r10-wardrums', -8, 'Deep historical war drums beating the siege march', { hp: 50, dips: [[5.9, S.boy + .45, -5, .3]] }),
  fx(S.horde + .02, 'sfx-c15r10-march1', 2.35, 2, 'Enemy warriors rush past the lens: thunderous iron-shod boots and clanking armour', { offset: .2, fadeIn: .08, fade: .25, ...M }),
  fx(S.ram + .05, 'sfx-c15r10-ram', 1.95, 0, 'The heavy wooden battering ram rolls forward on iron-rimmed wheels, timber groaning', { fadeIn: .08, fade: .25, ...M }),
  bed(5.8, S.boy + .45, 'sfx-c15r10-battle2', -10, 'The enemy army marching and shouting on the plain below the walls', { lp: 2800 }),
  bed(S.boy + .45, S.blink, 'sfx-c15r10-battle2', -22, 'The enemy host advancing across the plain below', { lp: 1500, loopAt: 7.5, loopTo: .5 }),
  fx(E.RUN_IN + .55, 'sfx-c15r4-feet', 2.5, -4, 'Praetorians running on the stone walk', M),
  fx(E.NOCK, 'sfx-c15r4-nock', 2.4, -3, 'Arrows drawn from quivers and nocked', M),
  // VII.7 the boy's shot, the volley, the cheer
  fx(TM.drawAt, 'sfx-c15r4-draw', 1.45, -5, 'The boy’s bow creaks at full draw', M),
  fx(TM.release - .01, 'sfx-c15r4-loose', .5, -2, 'The string let go', M),
  fx(TM.cut, 'sfx-c15r4-loose', 2.4, -9, 'The arrow’s hiss, slowed', { rate: .55, lp: 2400 }),
  fx(TM.hit - .03, 'sfx-c15r4-thock', 2.3, -3, 'Thock: the arrow in the leading End-Walker; it folds onto the grass', M),
  fx(TM.hit + .2, 'sfx-c15r4-volley2', 2.0, -5, 'The rank looses, one after another', M),
  fx(S.rain + .15, 'sfx-c15r4-rain', 1.9, -5, 'Arrows falling on the horde', M),
  fx(E.CHEER, 'sfx-c15r4-cheer', 2.1, -3, 'The wall cheers', M),
  // VII.8 volley after volley; the fire arrows; the roofs catch
  fx(E.RANK2 - .15, 'sfx-c15r4-volleys2', 3.4, -9, 'Volley after volley hissing out', M),
  fx(E.FIRE_LOOSE - .1, 'sfx-c15r4-fire', 3.6, -7, 'Flame tearing through the air', M),
  fx(E.FIRE_LOOSE + 2.0, 'sfx-c15r4-roofs', 4.6, -6, 'Arrows striking into the roofs; timbers catching with a roar', M),
  // VII.9 the blink and the fights on the wall
  fx(E.BLINK - .43, 'sfx-c15r4-blink', 1.3, -3, 'A blink: a sharp rush of displaced air', M), // (round 08, m4: its rush 0.55 s into the take, heard on the blink's first frame, E.BLINK + 0.12)
  fx(E.BLINK - .03, 'sfx-c15r4-blink', 1.3, -6, 'A second blink', { rate: 1.1 }), // (on its first frame, E.BLINK + 0.47)
  bed(S.blink + .4, S.emperor + .2, 'sfx-c15r4-wall', -15, 'The wall: shouts, grunts of effort, steel'),
  fx(E.BLOCK - .02, 'sfx-c15r4-board', .9, -3, 'An End-Walker’s blade on the Praetorian’s shield', M),
  fx(E.BLOCK + 26 / 30 - .02, 'sfx-c16-steel', 1.1, -6, 'The End-Walker’s level cut whooshes past as the guard leans out of it', M), // (round 07: the kit's duel, clip 16's; was the cut back, steel scraping)
  fx(E.SHOT2 - .55, 'sfx-c15r4-draw', .55, -8, 'The archer draws on the End-Walker along the wall'),
  fx(E.SHOT2, 'sfx-c15r4-loose', .5, -3, 'He looses', M),
  fx(S.shot2, 'sfx-c15r4-feet', 1.0, -8, 'The End-Walker’s run along the stone walk, at the archer', { rate: 1.15, ...M }), // (round 06, B-46 note 3: it runs from the cut to the arrow)
  fx(E.SHOT2 + .07, 'sfx-c15r4-thock', 1.9, -4, 'Into the End-Walker; it goes down on the stone', M), // (round 06: the arrow flies 4.8 m, not 7: it strikes 0.1 s after the loose, at 31.59)
  fx(E.CUT5 - 10 / 30 - .02, 'sfx-c16-steel', .6, -8, 'His cut whooshes over the ducked guard', M), // (round 07: duel C's first cut, ducked)
  fx(E.CUT5 - .02, 'sfx-c15r4-cry', 1.75, -4, 'A guard’s cry cut short; he falls', M),
  fx(E.KICK - .47, 'sfx-c15r4-bash', 1.25, -3, 'The shield driven into it', M),
  fx(E.KICK - .02, 'sfx-c15r4-bash', .55, -6, 'The kick (round 07: the sole meets him at E.KICK, 14 frames after the bash, as the test spaces them)', { rate: 1.15 }),
  fx(E.SPLASH - .8, 'sfx-c15r4-splash', 3.0, -4, 'The body falls from the wall into the moat', M),
  // VII.10 the gatehouse; VII.11 the summit
  fx(S.emperor - .05, 'sfx-c15r4-hiss', 1.5, -6, 'Arrows hiss past the emperor', M),
  fx(E.ROAR - .12, 'sfx-c15r4-brazier', 3.0, -3, 'The signal brazier catches with a roar', M),
  bed(S.summit, END, 'sfx-summit-wind', -15, 'Wind on the summit', { lp: 1800 }),
  fx(E.BEACON - .1, 'sfx-c15r4-beacon', 4.0, -5, 'The beacon’s fire catches; the pillar climbs', M),
  // the music (round 06, B-46 note 1): none under the opening, the walls or the fights; only the summit's held chord under the beacon, where the clip
  // ends (a different chord, after 39 s with none: not the opening's drive)
  { kind: 'MUSIC', recipe: 'strings', gain: -11, attack: .6, release: 1.2, bright: .5, chords: [[S.summit + .2, END - S.summit - .4, ['Bb1', 'F2', 'D3'], ['F3', 'A3']]] },
];
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -2.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
export const SFX_DELTA = DELTA;
