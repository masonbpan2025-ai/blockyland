import { E, END, S, atPair } from './timeline.js';

// Clip 19's sound (the speed process, 2026-12-11; B-35, 2026-12-15): the voices (ha-boast smug, ga-cost low, ha-gloat with its laugh choked off by the blade, ke-knife raw and low, ha-ke through his teeth).
// Under the war years: the battles' roar, each battle its own charge or rout; the treasury's hush; the wounded's tired feet on the road; the banner snapping over the wheat. At Kestrel: the hilltop wind, Haldor's boots,
// armour and buckle, Qi's party behind him, the seal slammed on the treaty and the sheet slid across the stone, Corin's boots round the altar, the paper under his sleeve, the steel, the grab, the three draws each on its
// own frame, the hill's one breath in, the frozen wind, a hawk, a creak of steel. Every take is one the library has; each is cut inside the clip, no fade at a seam.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  const [d0, d1, d2] = E.DRAW, DOWN = E.STAMP + 18 / 30;
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.est, to: S.tre, take: 'sfx-summit-wind', gain: -26, lp: 3200, what: 'Wind over the hilltop', meaningful: false },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.stamp, to: END, take: 'sfx-summit-wind', gain: -26, lp: 3200, what: 'Wind over the hilltop, held', meaningful: false },
    // ---- the war years (B-35): a bed of battle under them all, each battle its own cry
    fx(0, 'sfx-c26-roarbed', S.est, -21, 'The years of battle, a roar under them', { offset: .2 }),
    fx(0, 'sfx-c15r10-wardrums', S.est, -24, 'War drums under the years', { offset: 1.0 }),
    // (B-44, 2026-12-17: eight flashes of battles, each sound on its picture's hit; the takes are clips 13-17's battle recordings, cut inside the clip; a transient is placed by its onset in the take)
    fx(0, 'sfx-ls14-hack', S.duelA + .1, -11, 'war1: a melee line, blades on boards and blades', { offset: 2.15 }),
    fx(atPair('duelA', 14) - .09, 'sfx-swords-shields-2', 1.0, -7, 'duelA: the Luvale cut laid on the Qi man\'s board', { offset: .96 }),
    fx(atPair('duelA', 14) - .1, 'sfx-c15r4-bash', .8, -11, 'duelA: the board takes it, a wooden thud', { offset: 0 }),
    fx(atPair('duelB', 40) - .09, 'sfx-c16-steel', 1.0, -8, 'duelB: the Qi man\'s cut answers', { offset: .56 }),
    fx(atPair('duelB', 40) - .08, 'sfx-c16-grunt', .9, -10, 'duelB: the Luvale man grunts as it lands', { offset: 1.22 }),
    fx(atPair('duelB', 51) - .1, 'sfx-c17-fall', 1.3, -9, 'duelB: he goes over backwards where he stood', { offset: .25 }),
    fx(atPair('cost', 40) - .09, 'sfx-ls14-hack', 1.0, -8, 'cost: the Luvale cut into the Qi man\'s side', { offset: .86 }),
    fx(atPair('cost', 40) - .08, 'sfx-c16-grunt', .9, -10, 'cost: the Qi man grunts, struck', { offset: 1.87 }),
    fx(atPair('cost', 53) - .1, 'sfx-c17-fall', 1.3, -9, 'cost: he folds where he stood, sword and board let go', { offset: .25 }),
    fx(S.riders - .05, 'sfx-ls16-gallop', S.rout - S.riders + .05, -9, 'riders: Qi\'s riders at the gallop at Luvale\'s line', { offset: 1.9 }),
    fx(S.riders + .03, 'sfx-c15r10-warhorn', S.rout - S.riders, -16, 'riders: a horn behind the charge', { offset: 0 }),
    fx(S.riders + .05, 'sfx-ls16-roar', 1.5, -15, 'riders: the charge\'s cry', { offset: 1.0 }),
    fx(S.rout, 'sfx-ls16-rout', S.knees - S.rout + .2, -12, 'rout: Luvale\'s line breaks, men running, steel dropped', { offset: .8 }),
    fx(S.rout + .12, 'sfx-ls16-charge', S.knees - S.rout, -17, 'rout: Qi\'s ranks come on after them', { offset: 4.0 }),
    fx(atPair('knees', 40) - .09, 'sfx-c16-steel', 1.0, -8, 'knees: Qi\'s level cut', { offset: .56 }),
    fx(atPair('knees', 40) - .08, 'sfx-c16-grunt', 1.0, -10, 'knees: the Luvale man cries out', { offset: 2.77 }),
    fx(atPair('knees', 44) - .1, 'sfx-c15r4-bash', .8, -10, 'knees: his knees strike the ground', { offset: 0 }),
    fx(atPair('knees', 47), 'sfx-c16-steel', .7, -15, 'knees: his sword let go in the grass', { offset: 0 }),
    fx(S.bnr, 'sfx-ls15-rout', S.est - S.bnr, -14, 'bnr: the rout over her banner in the grass', { offset: 2.0 }),
    fx(S.bnr + .2, 'sfx-ls16-banner', 1.2, -18, 'Cloth flapping in the grass', { offset: 1.5 }),
    // ---- Kestrel: Haldor's strut, his boots, his plates, the buckle's buffing
    fx(S.est, 'sfx-c16-boots', 3.0, -14, 'Haldor\'s boots up the path', { offset: .3 }),
    fx(S.strut, 'sfx-c16-boots', 3.1, -13, 'Haldor\'s boots to the altar', { offset: 1.4 }),
    fx(S.est + .2, 'sfx-armor-run', 2.2, -21, 'His gilded plates, walking', { offset: .4 }),
    fx(S.strut + .1, 'sfx-armor-run', 3.0, -21, 'His gilded plates, walking', { offset: 3.0 }),
    fx(S.est + .3, 'sfx-c19-buckle', 2.1, -3, 'Haldor buffs his buckle with the heel of his hand', { offset: .15 }),
    fx(S.strut + .4, 'sfx-c19-buckle', 2.6, -3, 'Haldor buffs his buckle', { offset: 2.4 }),
    fx(S.est + .1, 'sfx-c15r3-feet', 2.4, -23, 'Qi\'s party behind him', { offset: .2 }),
    fx(S.strut + .3, 'sfx-c15r4-feet', 2.9, -24, 'Qi\'s party, climbing onto the platform', { offset: .2 }),
    fx(E.PUFF - .2, 'sfx-cloth-squeaks', 1.4, -18, 'Haldor\'s chest goes out: leather and plate creak', { offset: 1.4 }),
    fx(S.gal + .4, 'sfx-c15r3-feet', 1.6, -24, 'The party halts behind him', { offset: 2.1 }),
    fx(S.gal + 1.3, 'sfx-cloth-squeaks', 1.4, -22, 'Galen shifts his weight', { offset: 3.3 }),
    fx(S.gal + 2.6, 'sfx-hawk-3', 1.1, -21, 'A hawk over the hill', { offset: .1 }),
    // ---- the cost (B-35)
    fx(S.tre, 'sfx-hall-hush', S.trudge - S.tre, -17, 'The treasury\'s hush, half its gold gone', { offset: 1.0 }),
    fx(S.tre + .5, 'sfx-c17-chest', 1.2, -22, 'An empty chest\'s lid creaks', { offset: .2 }),
    fx(S.trudge, 'sfx-c15r3-feet', S.plant - S.trudge, -14, 'The wounded\'s tired feet on the gravel road home', { offset: .3 }),
    fx(S.trudge, 'sfx-c19-wind', S.plant - S.trudge, -22, 'Wind over Luvale\'s highway', { offset: 1.2 }),
    fx(S.plant, 'sfx-banners', S.stamp - S.plant, -13, 'Qi\'s banner snapping over Luvale\'s wheat, new in the ground', { offset: 3.0 }),
    // ---- the signing (B-35)
    fx(E.STAMP + .1, 'sfx-cloth-squeaks', .8, -17, 'Haldor\'s arm goes up with the seal', { offset: 1.4 }),
    fx(DOWN - .04, 'sfx-c18-stamp', .9, -5, 'Qi\'s seal slammed onto the treaty', { offset: .55 }),
    fx(E.PUSH + .28, 'sfx-c18-paper', .9, -11, 'The treaty slid across the stone', { offset: 2.3 }),
    fx(E.BACK0, 'sfx-c16-boots', .9, -17, 'Haldor steps back from the altar', { offset: 1.4 }),
    fx(S.luc + .2, 'sfx-hawk-3', 1.2, -21, 'A hawk over the hill', { offset: .1 }),
    fx(S.luc + .8, 'sfx-cloth-squeaks', 1.0, -22, 'Lucian\'s hands close at his sides', { offset: 3.3 }),
    fx(E.STEP, 'sfx-c16-boots', 3.0, -15, 'Corin\'s boots round the altar, calm', { offset: .3 }),
    fx(E.STEP + 2.1, 'sfx-c07-steps', 1.0, -22, 'The stone under his feet', { offset: .5 }),
    fx(S.gloat + .3, 'sfx-c19-buckle', 2.2, -4, 'Haldor buffs his buckle, smugly', { offset: .15 }),
    fx(E.REACH - .1, 'sfx-c18-paper', 1.0, -18, 'Corin\'s sleeve over the treaty', { offset: .2 }),
    fx(S.gloat2 + .6, 'sfx-c19-buckle', 2.4, -5, 'Haldor buffs his buckle, savouring it', { offset: 2.4 }),
    // ---- the reveal: the blade, the grab
    fx(E.BLADE1 - .3, 'sfx-c16-steel', 1.1, -10, 'The bronze blade comes up under his chin', { offset: .1 }),
    fx(E.GRAB - .25, 'sfx-c13-grab', 1.0, -7, 'Corin\'s hand takes Haldor\'s sleeve', { offset: 2.55 }),
    fx(E.GRAB + .2, 'sfx-c16-grunt2', .9, -11, 'Haldor jerks, a choked breath', { offset: 1.0 }),
    fx(S.field, 'sfx-banners', 1.5, -15, 'Qi\'s banner snapping over Luvale\'s wheat (B-33, the field\'s cutaway)', { meaningful: true }),
    fx(S.snap + 10 / 30 - .03, 'sfx-c16-steel', 1.0, -14, 'The edge at his throat rings as the lens snaps in on it (B-28)', { offset: .1 }),
    // the draws, each on its own frame
    fx(d0 + .0, 'sfx-c15r3-draw-sword', .9, -9, 'The first guard draws', { offset: .4 }),
    fx(d1 + .0, 'sfx-c15r4-steel', 1.1, -11, 'The second guard draws', { offset: .05 }),
    fx(d2 - .05, 'sfx-c15r3-draw-sword', .9, -9, 'The third guard draws', { offset: .4 }),
    fx(d2 + .7, 'sfx-c15r4-draw', 1.6, -16, 'Steel on steel, the line settles', { offset: 1.9 }),
    // the line ends: the crowd draws one breath
    fx(E.KN + 8.78, 'sfx-c19-gasp', 1.5, -9, 'The whole hill draws one breath', { offset: .75 }),
    // after ha-ke: his gulp, the wind, a hawk, a creak of steel
    fx(E.HA + 5.0 + .1, 'sfx-c19-gulp', 1.3, -9, 'Haldor swallows', { offset: 2.55 }),
    fx(S.wide + .2, 'sfx-c19-wind', 2.8, -17, 'A gust over the frozen hill', { offset: 4.2 }),
    fx(S.wide + 1.4, 'sfx-hawk-3', 1.4, -22, 'A hawk, far off', { offset: .1 }),
    fx(S.wide + 1.9, 'sfx-c16-steel', 1.0, -19, 'A drawn blade shifts in a fist', { offset: .1 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -23, attack: 1.2, release: 1.8, bright: .1,
      chords: [[E.GRAB, END - E.GRAB - .2, ['D2', 'A2', 'F3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -14, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
