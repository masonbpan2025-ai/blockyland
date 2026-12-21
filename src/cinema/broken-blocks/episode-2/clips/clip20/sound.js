import { E, END, S } from './timeline.js';

// Clip 20's sound (B-36, 2026-12-15; the speed process: library takes only, no new SFX): the hilltop's wind under the forced seal (Lucian's boots, the sheet out of his robe and laid, the held hush, Haldor's gulp, the seal's thud, the blade
// coming down, Corin's boots back, the scramble behind the board, the rasp at his throat, Luvale's host muttering below), Haldor's plates and boots as he storms off and the company's gallop home; Goldport's war room (its hush, his pacing, the knife's steel, the banner
// in the wheat, Galen's boots, the realms' rulers listening, the silence of 3 s at most carried by the hush, a gulp, the belt and the deeds' slap), the messenger's gallop out of the gate, the banner pulled from the wheat and the march off,
// the envoys' canter in under their banners. Never more than 3 s without a meaningful sound; no fade at a seam.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.rideA, take: 'sfx-summit-wind', gain: -26, lp: 3200, what: 'Wind over the hilltop, held', meaningful: false },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.rideA, to: S.wr0, take: 'sfx-c19-wind', gain: -27, lp: 2800, what: 'Open air on the hill road', meaningful: false },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.wr0, to: S.gallop, take: 'sfx-hall-hush-2', gain: -30, lp: 2400, what: 'The war room\'s still air', meaningful: false },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.gallop, to: END, take: 'sfx-c19-wind', gain: -27, lp: 2800, what: 'Open air over the road', meaningful: false },
    // ---- Kestrel: the second sheet laid, "Now seal it", the seal
    fx(.2, 'sfx-c16-boots', 3.2, -14, 'Lucian\'s boots round the altar\'s east end', { offset: .3 }),
    fx(.3, 'sfx-c20-parchment', 1.4, -16, 'The second sheet out of his robe', { offset: .5 }),
    fx(1.9, 'sfx-c19-gasp', 1.4, -21, 'The hill holds its breath', { offset: .75 }),
    fx(3.4, 'sfx-c18-paper', 1.2, -12, 'The second sheet laid on the altar', { offset: 1.0 }),
    fx(4.5, 'sfx-hall-hush', 2.8, -25, 'A hush on the hill', { offset: 1.0 }),
    fx(E.MOVE, 'sfx-c16-boots', 1.2, -15, 'Haldor\'s short, unwilling steps to the altar', { offset: 1.5 }),
    fx(E.PICK + .55, 'sfx-c19-gulp', 1.3, -11, 'Haldor swallows', { offset: 2.55 }),
    fx(E.HOVER ?? 6.9, 'sfx-cloth-squeaks', 1.3, -19, 'His gilded plates tremble with his hand', { offset: 1.0 }),
    fx(E.DOWN - .04, 'sfx-c18-stamp', 1.0, -5, 'Qi\'s seal stamped on the second sheet', { offset: .55 }),
    fx(E.DOWN + 1.0, 'sfx-c19-wind', 2.0, -20, 'A gust over the hill', { offset: 1.0 }),
    // ---- the blade comes down; Corin steps back; Haldor behind Bors's board; the guard and the host
    fx(E.LOWER - .1, 'sfx-c16-steel', 1.0, -13, 'The copper blade comes down from his chin', { offset: .1 }),
    fx(E.BACK, 'sfx-c16-boots', 1.6, -15, 'Corin\'s boots, stepping back', { offset: .3 }),
    fx(E.SHIELD, 'sfx-ls13-grip', .9, -11, 'Bors\'s board comes up', { offset: .3 }),
    fx(E.DIVE, 'sfx-c20-scramble', 3.2, -9, 'Haldor scrambles in his plates behind Bors\'s board', { offset: .5 }),
    fx(E.CLUTCH, 'sfx-c19-gasp', 1.6, -14, 'A rasp at his throat', { offset: 3.0 }),
    fx(12.3, 'sfx-c16-grunt2', .9, -14, 'Haldor\'s breath', { offset: 1.0 }),
    fx(12.9, 'sfx-court-murmur', 2.6, -27, 'Luvale\'s guard shifts round the platform', { offset: 1.0 }),
    fx(S.host, 'sfx-ls12-host', 2.2, -22, 'Luvale\'s host muttering at the hill\'s foot', { offset: 2.0 }),
    fx(S.host + 1.8, 'sfx-hall-hush', 1.8, -24, 'A held hush', { offset: 1.0 }),
    // ---- the rage: "Back to Goldport. NOW!", the stride off the hill, the ride home
    fx(S.storm + .1, 'sfx-c16-grunt', 1.2, -13, 'A growl through his teeth', { offset: 1.0 }),
    fx(E.GO, 'sfx-ls16-walk', 3.2, -12, 'Haldor\'s boots, a stride off the platform', { offset: .3 }),
    fx(E.GO + .1, 'sfx-armor-run', 2.2, -17, 'His gilded plates', { offset: .4 }),
    fx(E.GO + .6, 'sfx-c15r4-feet', 3.0, -18, 'His party after him', { offset: .3 }),
    fx(S.rideA - .1, 'sfx-ls13-gallop', 3.3, -8, 'Qi\'s company riding down the hill', { offset: .5 }),
    fx(S.rideA + .2, 'sfx-c12-horses', 3.0, -19, 'Horses, tack and mail', { offset: 1.0 }),
    fx(S.rideA + 3.2, 'sfx-ls13-gallop', 3.4, -8, 'Hooves, hard', { offset: 4.0 }),
    fx(S.rideB, 'sfx-ls13-gallop', 2.8, -9, 'Hooves, hard, on the road home', { offset: 6.5 }),
    fx(S.rideB + .5, 'sfx-c26-neigh', 1.0, -18, 'A horse snorts', { offset: 2.0 }),
    // ---- Goldport's war room
    fx(S.wr0, 'sfx-c16-boots', 3.0, -14, 'Haldor\'s boots, pacing the war room', { offset: .3 }),
    fx(S.wr0 + .2, 'sfx-armor-run', 2.0, -22, 'His plates', { offset: .4 }),
    fx(S.wr0 + 2.8, 'sfx-hall-hush-2', 1.6, -26, 'The hall\'s hush', { offset: 1.0 }),
    fx(S.knife - .02, 'sfx-c16-steel', .5, -9, 'The blade at his throat', { offset: .1 }),
    fx(S.knife, 'sfx-c19-gasp', .6, -14, 'His breath stops', { offset: .75 }),
    fx(S.wr1 + .1, 'sfx-c16-boots', 2.4, -14, 'His boots, back and forth', { offset: 3.0 }),
    fx(S.fld1, 'sfx-banners', 1.5, -16, 'Qi\'s banner snapping over Luvale\'s wheat', { offset: 3.0 }),
    fx(S.fld1 + .1, 'sfx-c19-wind', 1.4, -22, 'Wind in the wheat', { offset: 1.0 }),
    fx(E.GALEN, 'sfx-c16-boots', 2.2, -14, 'Galen\'s boots, stepping squarely between', { offset: .3 }),
    fx(S.h1, 'sfx-hall-hush', 1.3, -22, 'The war room, struck still', { offset: 3.0 }),
    fx(S.patch, 'sfx-c19-wind', 1.4, -23, 'Wind over a patch of dirt', { offset: 3.0 }),
    fx(S.fJin, 'sfx-court-murmur', 3.0, -22, 'The rulers\' men, a murmur going cold', { offset: 2.0 }),
    fx(S.fChu + .2, 'sfx-hall-hush', 1.4, -22, 'A hush over Chu\'s host', { offset: 6.0 }),
    fx(S.map, 'sfx-hall-hush-2', 2.4, -25, 'The carved map\'s hush', { offset: 1.0 }),
    fx(S.map + 2.8, 'sfx-cloth-squeaks', 1.2, -22, 'Haldor shifts, plate on plate', { offset: 2.5 }),
    // ---- the silence: the hush, the gulp, the belt, the deeds' slap
    fx(S.throat - .3, 'sfx-hall-hush', 1.9, -18, 'The room holds its breath', { offset: 2.0 }),
    fx(S.throat + .3, 'sfx-c19-gulp', 1.3, -10, 'Haldor swallows', { offset: 2.55 }),
    fx(E.TAKE - .2, 'sfx-cloth-squeaks', 1.0, -16, 'His hand to his belt', { offset: 1.0 }),
    fx(E.PUT + .46, 'sfx-c20-deeds', 1.8, -4, 'The wax-sealed deeds slapped on the war table', { offset: 2.0 }),
    fx(S.give + 1.5, 'sfx-c19-gasp', 1.4, -17, 'The room lets its breath go', { offset: .75 }),
    fx(E.MSG, 'sfx-c20-parchment', 1.4, -13, 'The messenger takes up the deeds', { offset: 2.0 }),
    // ---- the messenger gallops out of the gate; Qi's banner out of the wheat; the envoys ride in
    fx(S.gallop - .1, 'sfx-ls16-gallop', 2.7, -7, 'The messenger\'s gallop out of the gate', { offset: .2 }),
    fx(S.gallop + .2, 'sfx-c20-hooves', 2.6, -11, 'Hooves on the sand road', { offset: 0 }),
    fx(S.leave + .1, 'sfx-c19-wind', 3.0, -21, 'Wind in Luvale\'s wheat', { offset: 2.0 }),
    fx(S.leave + 2.0, 'sfx-ls13-grip', .9, -9, 'A fist closes on the pole', { offset: .3 }),
    fx(S.leave + 2.5, 'sfx-banners', 2.2, -13, 'Qi\'s banner comes up out of the ground', { offset: 5.0 }),
    fx(S.leave + 3.4, 'sfx-c16-boots', 3.0, -15, 'The swordsmen\'s boots, marching off down the highway', { offset: 1.0 }),
    fx(S.leave + 3.5, 'sfx-c15r4-feet', 2.4, -17, 'Their mail', { offset: .3 }),
    fx(S.leave + 4.2, 'sfx-c19-gasp', 1.2, -17, 'The farmer lets out a breath', { offset: .75 }),
    fx(S.gate1 - .1, 'sfx-c20-hooves', 8.4, -12, 'The envoys\' horses, a canter on the road', { offset: 0 }),
    fx(S.gate1 + 8.3, 'sfx-c20-hooves', 4.4, -12, 'The envoys\' horses, riding in', { offset: .2 }),
    fx(S.gate1 + .6, 'sfx-banners', 3.6, -17, 'Banners snapping over the riders', { offset: 2.9 }),
    fx(S.gate2 + .8, 'sfx-banners', 3.6, -17, 'Banners rising over the road', { offset: 7.0 }),
    fx(S.gate3 + .2, 'sfx-banners', 4.0, -18, 'Banners in the wind', { offset: 8.0 }),
    fx(S.gate1 + 1.0, 'sfx-avenue-bustle', 3.0, -24, 'Goldport\'s gate, a city beyond it', { offset: .5 }),
    fx(S.gate2 + .1, 'sfx-avenue-bustle', 4.4, -23, 'The gate\'s bustle', { offset: 3.5 }),
    fx(S.gate3 + .1, 'sfx-avenue-bustle', 4.4, -22, 'The gate\'s bustle, swelling', { offset: 5.5 }),
    fx(S.gate1 + 2.4, 'sfx-armor-run', 1.8, -26, 'Tack and mail on the saddles', { offset: 1.0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -21, attack: .8, release: 1.4, bright: .15,
      chords: [[0, 8.9, ['D2', 'A2', 'F3']], [8.9, 7.4, ['D2', 'A2', 'C#3']], [S.storm, S.wr0 - S.storm, ['D2', 'A2', 'D3', 'F3']], [S.wr0, E.GK - S.wr0, ['A2', 'E3', 'C4']], [E.GK, 15.6, ['D2', 'A2', 'F3']]] },
    { kind: 'MUSIC', recipe: 'strings', gain: -17, attack: 1.2, release: 1.6, bright: .6,
      chords: [[E.HG + .6, S.gallop - E.HG - .6, ['D3', 'A3', 'F#4']], [S.gallop, END - S.gallop, ['D3', 'A3', 'F#4'], ['A4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -13, master: -3.0 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
