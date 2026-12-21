import * as DR from '../../../../cineDrum.js';
import { RECIPES } from '../sound.js';
import { E, END, S, QI_STRIKES, LORD_STRIKES, LU_STRIKES } from './timeline.js';

// Clip 15's sound (the full order, 2026-12-12; the re-made Longspoon, III.5). The story's own sounds: the ragged third drum; heavy breathing in the mud; Luvale's drum-chorus exploding off the cliffs; the shields
// swinging open; horses floundering in the mud. Every drum stroke is a strike of the list its drummer's arm is keyed by (cineDrum playDrums: timeline.js QI_STRIKES, LORD_STRIKES, LU_STRIKES), never a typed time; the
// chorus's echo off the two ridges is the same lists again, later and lower. Takes: sfx-ls15-* recorded for this clip (clip15/sfxTakes.mjs), sfx-ls12-* of clip 12, the rest the episode's library; nothing of the
// old Longspoon clips' takes (sfx-c12-*, sfx-c13-* of episode 2). Never more than 3 s without a meaningful sound; no fade at either seam (Luvale's drums beat on into clip 16: 150 to the minute, the last stroke here 0.2 s before the cut).
const LISTS = { ...Object.fromEntries(QI_STRIKES.map((l, i) => ['qi' + i, l])), lord: LORD_STRIKES, ...Object.fromEntries(LU_STRIKES.map((l, i) => ['lu' + i, l])) };
RECIPES.drumList15 = (M, c) => { const strikes = LISTS[c.list].map(s => ({ ...s, t: s.t + (c.delay ?? 0), power: s.power * (c.powerK ?? 1) })).filter(s => s.t >= (c.from ?? 0) && s.t < Math.min(END - .06, c.until ?? 1e9));
  if (!strikes.length) return; DR.playDrums(M.K.fx, strikes, { gain: c.gain ?? .5, pitch: c.pitch ?? 1, p: c.pan ?? 0 }); if (c.bass) for (const s of strikes) M.K.fx.explosionBass?.(s.t, { gain: c.bass * s.power, len: .5 });
  M.cues.push({ from: strikes[0].t, to: Math.min(M.dur, strikes.at(-1).t + .5), what: c.what }); };
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
const loop = (from, to, take, gain, what, lp = 5200, meaningful = true) => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', from, to, take, gain, lp, what, meaningful });
const drum = (list, gain, pitch, pan, what, extra = {}) => ({ kind: 'SFX', recipe: 'drumList15', list, gain, pitch, pan, what, meaningful: true, ...extra });
export function makeSound(at = {}) {
  const TB = E.TB;
  return [
    // ---- Qi's side (0-15.5): what is left of the host on the plain, the ragged third drum, the men in the mud
    loop(0, S.gasp, 'sfx-ls12-host', -20, 'Qi\'s plain: a few horses, barding, a banner', 5200, false),
    loop(S.gasp, S.ha1, 'sfx-ls15-gasp', -4, 'Qi\'s swordsmen gasping in the mud, leaning on their shields'),
    loop(S.ha1, S.trudge, 'sfx-ls12-host', -18, 'Qi\'s plain behind the two who lead', 5200, false),
    loop(S.trudge, S.sees, 'sfx-ls15-gasp', -8, 'The foot comes on at a walk, gasping', 4200),
    loop(0, END, 'sfx-c19-wind', -27, 'The morning wind', 1600, false),
    ...[[0, .56, -.5], [1, .6, -.3], [2, .52, -.1], [3, .58, .5], [4, .5, .3], [5, .62, .1]].flatMap(([i, pitch, pan]) => [drum('qi' + i, i < 2 ? .9 : .58, pitch, pan, `Qi's third drum, ragged: drum ${i + 1}`, { bass: i < 2 ? .16 : 0, until: S.c1 }), drum('qi' + i, i < 2 ? .55 : .36, pitch, pan, `Qi's drums under Corin's three lines (f1-f3): drum ${i + 1}`, { bass: i < 2 ? .08 : 0, from: S.c1 })]),   // (B-28: the drums the cutaways show, under his voice)   // (the sound pass, B-06: .62/.4 -> .9/.58: the opening measured -34.8 dB RMS; still the weakest of the three drums, as the story asks)
    fx(.9, 'sfx-ls12-blow', 2.0, -16, 'A spent horse blows', { offset: 4.4 }),
    fx(S.gasp + .1, 'sfx-c07-squelch', 1.6, -10, 'A boot shifts in the mud'),
    fx(S.gasp + 1.5, 'sfx-armor-run', 1.2, -18, 'Clay-caked armour as a chest heaves', { offset: .3 }),
    fx(S.gasp + 2.3, 'sfx-c07-squelch', 1.2, -12, 'Mud'),
    fx(E.UP - .05, 'sfx-ls12-mace', 1.4, -8, 'Haldor\'s sword arm thrown up: plate rattling'),
    ...E.HORSE_TOSS.map((t, i) => fx(t, i === 1 ? 'sfx-ls12-stamp' : 'sfx-ls12-blow', i === 1 ? 1.1 : 2.0, -12, 'His horse throws its head and stamps', { offset: i === 2 ? 4.4 : .2 })),
    fx(E.KILL - .1, 'sfx-ls12-mace', 1.4, -9, 'The sword cut down toward the wall'),
    fx(S.trudge, 'sfx-c07-squelch', 2.5, -9, 'Feet dragging through the mud'),
    fx(S.trudge + .9, 'sfx-armor-run', 1.6, -15, 'Armour, slow', { offset: .2 }),
    fx(S.trudge + 1.6, 'sfx-c07-squelch', 1.0, -10, 'Mud'),
    // ---- Luvale's side (15.5-32.7): the silent valley, Qi's feeble blows on the boards far off; the cloth, the mallet
    loop(S.sees, TB, 'sfx-ls12-mist', -14, 'The valley holding its breath', 5200, false),
    loop(S.sees, TB, 'sfx-swords-shields-2', -23, 'Qi\'s blows on the boards, feeble and far (a bed)', 1800, false),
    fx(S.sees + .2, 'sfx-water-drip', 1.2, -5, 'A drip off the mound'),
    fx(E.FLASH + .1, 'sfx-ls12-blow', 1.6, -10, 'Corin\'s horse behind him', { offset: .2 }),
    fx(E.PULL + .3, 'sfx-ls15-cloth', 1.5, -3, 'The cloth ripped off the drum and flung'),
    fx(E.TAKE_M + .48, 'sfx-c15r4-thock', .5, -10, 'His fist closes on the drumstick on the cloth'),
    fx(E.FADES - .3, 'sfx-ls12-blow', 1.6, -11, 'Lucian\'s horse shifts', { offset: 4.4 }),
    fx(E.SPENT + 1.7, 'sfx-ls12-stamp', 1.0, -11, 'A hoof'),
    fx(E.RISE, 'sfx-armor-run', 1.4, -13, 'The reserves\' heads come up; hands close on hilts', { offset: .1 }),
    // (the sound pass, 2026-12-14: drawn on theater15 the first cloth leaves its drum at 32.88, the others at 32.95-33.0; the rip in the take is ~0.1 s in (as the cloth at 19.05 for the lift at 19.15): +.32/.44/.55 -> +.45/.55/.62)
    fx(E.UNC + .45, 'sfx-ls15-cloth', 1.3, -5, 'The drummers rip the cloths off the drums'),
    fx(E.UNC + .55, 'sfx-ls15-cloth', 1.2, -8, 'A second cloth', { offset: .12 }),
    fx(E.UNC + .62, 'sfx-ls15-cloth', 1.2, -10, 'A third', { offset: .06 }),
    // ---- Luvale's drum (32.7) and the countercharge
    drum('lord', 1.0, .72, 0, 'Corin beats the command drum: one blow, then one every 0.8 s, until he leaves it for his horse', { bass: .42 }),
    // (the kit's war drum is seven tuned filters a stroke, and the offline mix takes about a third of a second of this machine for each: the row's ten lists and their echoes, 900 strokes, took it over ten
    //  minutes a pass. So the mix sounds the row's middle drum from its own list to the end, the two beside it while the lens is on the row, and the mass of ten is a recording under them)
    drum('lu5', 1.0, 1.14, 0, 'Luvale\'s drums answer as one: the row\'s middle drum, on its drummer\'s own strokes (two sticks; doubled at the leap), to the end', { bass: .1 }),
    ...[4, 6].map((i, k) => drum('lu' + i, .75, [1.2, 1.26][k], [-.5, .5][k], 'The drums either side of it, to the gates', { until: S.thru })),
    { ...loop(TB + .8, END - .03, 'sfx-c15r10-wardrums', -5, 'Ten drums on ten drums, off both ridges: the valley full of them'), kind: 'SFX', stem: 'story' },
    drum('lord', .3, .6, -.8, 'The command drum\'s echo', { delay: .31, powerK: .8, meaningful: false }),
    // (change 3, the Kill Zone: the cavalry hidden behind the wall and the mounds rides out on Corin's word; the reserves no longer leap)
    fx(S.gates - .4, 'sfx-ls15-stir', 2.4, -7, 'Luvale\'s hidden cavalry stirring behind the bank: snorts, hooves in mud, swords drawn', { offset: 1.2 }),
    fx(S.gates + .9, 'sfx-ls15-cavalry', 1.9, -6, 'The first files break out behind the wall at the gallop (round 02: the record gallops them, X-1; the three cavalry takes one after another, not stacked, M-10)'),
    fx(E.GATES - .1, 'sfx-ls15-gates', 3.0, -4, 'Two sections of the shield wall swing out like gates'),
    fx(E.GATES + 1.9, 'sfx-c26-roarbed', 5.5, -9, 'Luvale\'s swordsmen through the gates'),
    fx(S.thru - .1, 'sfx-ls15-cavalry', 2.6, -2, 'The cavalry thunders out through the gate, past the lens', { offset: 2.2 }),
    fx(S.thru, 'sfx-c15r4-feet', 2.6, -10, 'Running feet in the mud'),
    fx(S.leap - .2, 'sfx-ls15-cavalry', 2.0, -3, 'The charge through the gap at the lens, at the gallop (round 01: ARMY_RUSH S9)', { offset: 1.0 }),
    fx(S.thru + .5, 'sfx-c20-swords', 2.4, -9, 'Blades on Qi\'s boards'),
    fx(E.CUTAT - .12, 'sfx-c15r4-steel', .8, -5, 'The cut that takes the banner\'s bearer'),
    fx(E.CUTAT + .3, 'sfx-c17-fall', 1.2, -8, 'He goes down where he stands; the banner topples'),
    fx(E.CUTAT + .75, 'sfx-banners', 1.4, -9, 'The azure banner into the mud', { offset: .3 }),
    // (B-27/B-28: the flank's cues are gone with it; the new shots' sounds on the clip times the kits solve, handed in by clip15.js (`at`), never typed)
    ...(at.rise != null ? [fx(S.rise, 'sfx-ls15-stir', 1.6, -7, 'The hidden riders sit up from their horses\' necks: snorts, leather, a blade', { offset: .4 }), fx(at.rise, 'sfx-ls16-gallop', 1.3, -4, 'He pushes off', { offset: .6 }), fx(at.rise + .08, 'sfx-c07-squelch', .9, -7, 'Clods of mud thrown up')] : []),
    fx(S.wheel, 'sfx-c20-hooves', 1.9, -4, 'Qi\'s last riders come on at the gallop'), fx(S.wheel + .4, 'sfx-ls16-gallop', 1.4, -8, 'The reserve\'s horses', { offset: .3, pan: -.3 }),
    fx(S.meet, 'sfx-ls15-cavalry', 1.6, -6, 'The two troops at the gallop', { offset: 1.5 }),
    ...(at.blowA != null ? [fx(at.blowA - .03, 'sfx-c15r4-steel', .5, -3, 'Luvale\'s blade on the Qi rider\'s board'), fx(at.blowA + .06, 'sfx-c16-groan', .8, -9, 'He is knocked back', { offset: 1.0 })] : []),
    fx(S.clash, 'sfx-c20-swords', 2.0, -8, 'Blades as the troops pass through each other'),
    ...(at.landA != null ? [fx(at.landA, 'sfx-c17-fall', .7, -6, 'He goes back over his horse\'s croup into the mud', { offset: .15 })] : []),
    ...(at.blowC != null ? [fx(at.blowC - .03, 'sfx-c15r4-steel', .45, -4, 'A Qi blade takes a Luvale rider')] : []),
    ...(at.landC != null ? [fx(at.landC, 'sfx-c17-fall', .7, -7, 'He comes off the far side', { offset: .15 })] : []),
    ...(at.rel7 != null ? [fx(at.rel7, 'sfx-c15r3-loose', .6, -6, 'Ren looses at the gallop'), fx(at.rel7 + .05, 'sfx-c15-whiz', .4, -9, 'The arrow')] : []),
    ...(at.hit7 != null ? [fx(at.hit7, 'sfx-c15r4-thock', .5, -4, 'The arrow in the Qi rider')] : []),
    ...(at.hit7s != null ? [fx(at.hit7s + .05, 'sfx-c16-groan', .8, -7, 'He cries out', { offset: 1.0 })] : []), fx(S.struck, 'sfx-ls16-gallop', 1.3, -9, 'His horse runs on', { offset: .8 }),
    ...(at.landD != null ? [fx(at.landD, 'sfx-c17-fall', .7, -5, 'He falls from the saddle', { offset: .15 })] : []),
    fx(S.draw, 'sfx-ls16-gallop', 1.2, -8, 'The archer along Qi\'s flank at the gallop', { offset: 1.2, pan: .3 }),
    ...(at.rel2 != null ? [fx(at.rel2 - .55, 'sfx-ls12-bows', .7, -9, 'The bow drawn'), fx(at.rel2, 'sfx-c15r3-loose', .6, -4, 'He looses'), fx(at.rel2 + .05, 'sfx-c15-whiz', .4, -7, 'The arrow')] : []),
    fx(S.felled, 'sfx-c07-squelch', 1.0, -12, 'A spent man\'s feet in the mud'),
    ...(at.hit2 != null ? [fx(at.hit2, 'sfx-c15r4-thock', .5, -3, 'The arrow in his chest'), fx(at.hit2 + .1, 'sfx-c16-groan', .9, -6, 'He gasps', { offset: 1.0 })] : []),
    ...(at.land2 != null ? [fx(at.land2, 'sfx-c17-fall', .8, -5, 'He goes down where he stands', { offset: .15 })] : []),
    loop(E.BREAKS, END, 'sfx-ls15-rout', -9, 'Qi breaks: shouts, feet, weapons dropped'),
    fx(S.run3, 'sfx-ls15-rout', 1.4, -3, 'Three of Qi\'s run', { offset: 2.0 }),
    fx(S.run3 + .2, 'sfx-c15r4-feet', 1.2, -9, 'Their feet'),
    fx(E.REAR - .1, 'sfx-ls15-rear', 2.6, -2, 'Haldor\'s warhorse rears, screaming'),
    fx(E.WHEEL, 'sfx-c20-hooves', 1.4, -6, 'It wheels and goes'),
    fx(S.rout, 'sfx-c20-hooves', 3.7, -10, 'Qi\'s horse in flight'),
    fx(S.rout + .1, 'sfx-c19-cheer', 3.6, -9, 'Luvale\'s roar on their backs'),
    fx(S.rout + 1.5, 'sfx-banners', 1.6, -12, 'Banners dropped in the dirt', { offset: .2 }),
    fx(S.chase - .1, 'sfx-ls15-cavalry', 1.9, -6, 'Luvale\'s riders on their heels (round 02: the chase, CROWD_SHOTS S7)', { offset: 3.0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -20, attack: .8, release: 1.0, bright: .35,
      chords: [[.1, S.sees - .3, ['D2', 'A2', 'F3']], [S.sees, TB - S.sees - .25, ['G2', 'D3', 'A3']], [TB, END - TB - .05, ['C3', 'G3', 'E4'], ['G4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
