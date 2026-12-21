import { E, END, S } from './timeline.js';

// Clip 6's sound (I.4a, 2026-12-18; round 02, the Opus critic's M-02 and Gemini's F-12: a sound on each blow's frame). The battle's own, no line: Galen's archers
// draw and loose (a loose on each archer's own release frame), the volley in the air and coming down into the north block (thuds in boards and snow, RF12's grunt
// on his own frame), the two lines of foot charging with a roar and crashing together, then the single fights, each contact on its own frame as the test's sound
// lays them (hammerAnvilFilm.js 1244-1246: DU.blows and DU.events, through the generated world): a clang where steel meets steel, a thock on a board, a swish on
// a cut that meets air, the bash, the kick, a body on the snow at each landing, the sword into the snow; the cut across the chest in the test's slow motion.
// Each cue is cut out of a take already made (sfx-e3f-*, clip06/sfxTakes.mjs) with its offset on the take's own transient and a len of 0.25-0.5 s, so the
// transient plays on the frame. `hits` (clip06.js) gives the contact times in clip seconds; without it (a static read of the plan) the planned marks of E stand.
// Never more than 3 s without a meaningful sound (the wind and the hosts are ambience and are not counted); no fade at a seam; no cue runs past the end.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const LIFT = 6;
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at: +Math.max(0, at).toFixed(3), take, len: room(Math.max(0, at), len), gain: gain + LIFT, what, meaningful: true, ...extra });
/** A cut out of a take whose transient is at `peak` s in it, laid so that the transient plays at `t`. */
const hit = (t, take, peak, len, gain, what, o = {}) => fx(t - .03, take, len, gain, what, { offset: +(peak - .03).toFixed(3), ...o });
const FALLBACK = {
  blows: [{ t: 6.90, on: 'blade', kind: 'cut' }, { t: 7.13, on: 'blade', kind: 'cut' }, { t: 7.37, on: 'blade', kind: 'cut' }, { t: 7.97, on: 'board', kind: 'cut' }, { t: 8.63, on: 'air', kind: 'cut' },
    { t: 9.10, on: 'board', kind: 'cut' }, { t: 9.63, on: 'body', kind: 'bash' }, { t: 10.10, on: 'body', kind: 'kick' }, { t: 11.17, on: 'air', kind: 'cut' }, { t: 11.43, on: 'body', kind: 'cut', slow: true }],
  lands: [{ t: 10.30 }, { t: 12.30, slow: true }], drops: [12.13], looses: [.37, .45, .55, .63], struck: 3.10,
};
export function makeSound(hits = null) {
  const H = hits ?? FALLBACK;
  const blows = [];
  for (const b of H.blows) {
    const cut = b.kind === 'cut' || b.kind === 'thrust';
    if (cut && !b.slow) blows.push(hit(b.t - .1, 'sfx-e3f-board', 1.25, .2, -16, 'the blade cuts the air'));
    if (b.kind === 'bash') blows.push(hit(b.t, 'sfx-e3f-bash', .30, .4, -6, 'the bash: the board in his chest'));
    else if (b.kind === 'kick') blows.push(hit(b.t, 'sfx-e3f-bash', 1.08, .35, -6, 'the kick'));
    else if (b.slow) blows.push(fx(b.t - .7, 'sfx-e3f-slow', 1.0, -4, 'the cut across the chest, slow', { offset: .3 }));
    else if (b.on === 'blade') blows.push(hit(b.t, 'sfx-e3f-parry', .21, .35, -6, 'steel on steel'));
    else if (b.on === 'board') blows.push(hit(b.t, 'sfx-e3f-board', .46, .35, -6, 'the blade on the board: a thock'));
    else if (b.on === 'air') blows.push(hit(b.t, 'sfx-e3f-board', 1.25, .3, -9, 'a cut that meets air'));
    else blows.push(hit(b.t, 'sfx-e3f-bash', .30, .3, -8, 'a blade into a body'));
  }
  const lands = H.lands.map(l => l.slow ? hit(l.t, 'sfx-e3f-slow', 2.51, .45, -5, 'he lands, slow') : hit(l.t, 'sfx-e3y-fall', .80, .45, -3, 'a body thrown down on the snow'));   // (2026-12-19: the battle's own take; was sfx-e3-fall, a fall on a hall's carpet)
  const drops = H.drops.map(t => hit(t, 'sfx-e3f-slow', 2.34, .2, -7, 'his sword drops into the snow'));
  const looses = H.looses.map((t, i) => hit(t, 'sfx-c15r3-loose', .16, .4, i ? -12 : -9, 'a bow looses on its own frame'));
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-summit-wind', gain: -21, lp: 3000, what: 'The wind over the snowfield' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3b-host2', gain: -26, lp: 5000, what: 'Two hosts on the field: horses, harness, banners in the wind' },
    fx(E.CREAK, 'sfx-c15-creak', .6, -10, 'The rank draws on Galen\'s order', { offset: .5 }),
    ...looses,
    fx(E.VOLLEY, 'sfx-e3c-volley', 2.4, -8, 'The volley in the air, hissing over', { offset: .4 }),
    fx(E.LANDS, 'sfx-e3c-thuds', 1.6, -7, 'The arrows come down into the north block: thuds in the boards', { offset: 0 }),
    fx(E.LANDS + .05, 'sfx-c15-arrows-land', 1.4, -8, 'Arrows in the snow', { offset: 0 }),
    hit(H.struck ?? 3.10, 'sfx-e3y-grunt', .39, .7, -5, 'RF12 struck, on his own frame'),   // (2026-12-19: the battle's own take; was sfx-c16-grunt, four men hauling a ram on stone)
    fx(E.CHARGE, 'sfx-e3f-meet', 4.0, -5, 'The anvil charges with a roar, the raiders run to meet it; the lines crash together', { offset: 0 }),
    ...blows, ...lands, ...drops,
    { kind: 'MUSIC', recipe: 'strings', gain: -9, attack: .8, release: 1.0, bright: .4,
      chords: [[.05, S.footCharge - .05, ['D2', 'A2', 'D3', 'F3']], [S.footCharge - .05, S.f3b - S.footCharge, ['Bb1', 'F2', 'D3', 'F3']], [S.f3b - .05, END - S.f3b - .05, ['G2', 'D3', 'G3', 'Bb3', 'D4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -10, master: -2.5 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
