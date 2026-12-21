import { E, END, S, KIT } from './timeline.js';

// Clip 16's sound (the full order, 2026-12-12; the re-made Longspoon). Three places in sound: the rout (0-7.4: a beaten host running, hooves, panic, banners thrown down; loud), the mud's edge (7.4-32: the field after the
// fighting, quiet, the rout fading far off, so every small thing Corin does is heard: the skid, the hand on the wrist, boots into the mud, a hand in the mud, the saddle), and the pursuit (from 32.0: Luvale's horn, the
// host's roar, its charge to the last frame). Every story sound is on the frame the picture makes it (timeline.js E and KIT). Takes: sfx-ls16-* recorded for this clip (clip16/sfxTakes.mjs), the rest the episode's
// library. Nothing of the old Longspoon clips' takes (sfx-c12-* .. sfx-c16-*). Never more than 3 s without a meaningful sound; no fade at a seam: the clip opens on the rout and ends on the charge, cut hard.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));    // (a cue must end inside the clip: the joining rule)
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at: Math.max(.02, at), take, len: room(Math.max(.02, at), len), gain, what, meaningful: true, ...extra });
const loop = (from, to, take, gain, what, lp = 5200, meaningful = true) => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', from, to, take, gain, lp, what, meaningful });
const BT = 96, f = bt => bt - BT;
export function makeSound() {
  return [
    // ---- the rout (0-7.4)
    loop(0, S.flee, 'sfx-ls16-rout', -14, 'Qi\'s host in flight, far behind its prince', 2600),
    loop(S.flee, S.halt, 'sfx-ls16-rout', -9, 'Qi\'s host in flight: feet, gear, cries'),
    loop(0, END, 'sfx-c19-wind', -27, 'The morning wind', 1600, false),
    fx(.03, 'sfx-ls16-gallop', 2.6, -3, 'Haldor\'s warhorse at a flat gallop, its barding rattling'),
    fx(.12, 'sfx-ls16-cling', 2.45, -5, 'Haldor, clinging to its neck: panting, a yelp'),
    fx(S.flee, 'sfx-ls16-gallop', 2.6, -7, 'Qi\'s riders at the gallop', { offset: 1.1 }),
    fx(S.flee + .25, 'sfx-ls16-pant', 2.3, -5, 'Men running for their lives'),
    ...Object.values(E.FLEE).map((bt, i) => fx(f(bt) + E.FALL - .48, 'sfx-ls16-banner', 1.3, -1.5 - .5 * i, 'A banner thrown down: cloth, the pole on the dirt', { offset: i % 2 ? 3.2 : 0 })),
    fx(S.banner + .05, 'sfx-ls16-pant', 2.1, -6, 'The last of Qi\'s foot, gasping', { offset: .4 }),
    fx(f(E.LOW_AT) + E.FALL - .48, 'sfx-ls16-banner', 1.5, 0, 'His banner flung down in the dirt'),
    // ---- the mud's edge (7.4-32)
    loop(S.halt, E.HORN, 'sfx-ls16-field', -9, 'The field after the fighting: wind, a riderless horse, the rout fading far off'),
    loop(S.halt, S.rise, 'sfx-ls16-rout', -24, 'Qi\'s host, running, farther and farther', 1500, false),
    fx(S.halt, 'sfx-ls16-walk', 1.2, -5, 'Two horses come up through the mud', { offset: .9 }),
    fx(E.SKID_LU[0] - 1.05, 'sfx-ls16-skid', 2.6, 0, 'Hooves skidding in the mud: the Duke pulls up'),
    fx(E.SKID_CO[0] - .1, 'sfx-c07-squelch', 1.2, -8, 'Corin\'s horse slides to a stand beside him'),
    fx(E.WHIP + .1, 'sfx-ls16-catch', .32, -9, 'The riding whip thrown up', { offset: 1.2 }),
    fx(E.PUMP + .02, 'sfx-ls16-catch', .32, -11, 'The whip shaken', { offset: 1.2 }),
    fx(E.CATCH - .36, 'sfx-ls16-catch', 1.9, -1, 'The whip comes down; Corin\'s hand closes on the wrist', { offset: 1.2 }),
    fx(E.CATCH + 1.0, 'sfx-ls12-blow', 1.6, -10, 'The Duke\'s horse blows', { offset: .2 }),
    fx(E.LET_GO, 'sfx-armor-run', .7, -12, 'He lets the wrist go', { offset: .3 }),
    fx(E.GO - .95, 'sfx-ls16-walk', 2.3, -4, 'Corin\'s horse walks on'),
    fx(KIT.LAND - 1.48, 'sfx-ls16-leap', 2.3, 0, 'He swings down: leather, two boots into the mud'),
    fx(KIT.STEPS, 'sfx-ls16-leap', 1.1, -5, 'Three steps in the mud', { offset: 2.95 }),
    fx(KIT.KNEE - .18, 'sfx-ls16-mud', 1.3, -1, 'A knee into the mud'),
    fx(KIT.HAND, 'sfx-ls16-mud', 1.7, -2, 'He settles on his knee over the hoof prints', { offset: 2.1 }),
    fx(E.LU_WALK[0], 'sfx-ls16-walk', 2.2, -13, 'The Duke walks his horse up behind him'),
    fx(S.prints + 2.6, 'sfx-ls12-stamp', 1.1, -9, 'His horse stamps behind him'),
    fx(S.rise, 'sfx-c07-squelch', 1.0, -8, 'He rises out of the mud'),
    fx(KIT.UP - 2.22, 'sfx-ls16-vault', 3.6, -3, 'Two steps, his hands on the saddle, and up, behind the Duke\'s look: leather, the irons'),
    fx(KIT.SEATED + .15, 'sfx-ls12-blow', 1.5, -9, 'The horse blows under him', { offset: 4.4 }),
    fx(E.STAND + .1, 'sfx-armor-run', .8, -11, 'The stirrup leathers take his weight', { offset: .3 }),
    fx(S.pov + .05, 'sfx-banners', 1.6, -8, 'Cloth stirring on the ground: the banners in the dirt', { lp: 2600 }),
    fx(S.pov + .5, 'sfx-c26-neigh', 1.2, -16, 'A horse, far off across the plain', { lp: 1500 }),
    fx(E.WHIP2 + .1, 'sfx-ls16-catch', .32, -7, 'The whip goes up again', { offset: 1.2 }),
    fx(E.WHIP2 + .45, 'sfx-ls16-cheer', 2.3, -13, 'The riders behind him answer "Now we pursue": weapons up, a ragged shout under his last words'),   // (round 03 of the Opus Longspoon builder: O16-22, the host answers before the horn; the clip\'s own take, a second use)
    // ---- the pursuit (32.0-42)
    fx(E.HORN, 'sfx-ls16-horn', 4.2, -1, 'Luvale\'s horn: one long triumphant blast', { offset: 2.15 }),
    fx(E.HORN + .45, 'sfx-ls16-roar', 7.5, -4, 'The host of Luvale roars and breaks into its run'),
    loop(E.HORN + 1.2, END, 'sfx-ls16-charge', -8, 'The host charging: feet, boards, shouts'),
    fx(E.HORN + 1.35, 'sfx-ls16-gallop', 1.25, -5, 'The two horses spring away', { offset: 1.2 }),
    loop(S.charge, S.dirt, 'sfx-ls16-gallop', -2, 'Lucian and Corin at the gallop (they ease to a stand at x 100 as the shot ends)', 7000),
    fx(S.charge - .4, 'sfx-ls15-cavalry', 4.2, -7, 'Luvale\'s own cavalry, forty-eight horse, at the gallop beside the two and past (the Kill Zone\'s hidden cavalry, riding in the pursuit)', { offset: .6 }),
    fx(S.charge + 1.2, 'sfx-ls16-cheer', 2.3, -3, 'Luvale\'s men whooping as they run'),
    fx(S.dirt + .3, 'sfx-armor-run', 2.2, -1, 'The reserves\' feet pound past the banner at the lens'),
    fx(S.dirt + 1.1, 'sfx-ls16-cheer', 2.65, -2, 'The host pours over the banner'),
    // ---- the score: the rout in a falling minor, a held unresolved chord while Corin doubts, then C major at "Now we pursue" into the horn
    { kind: 'MUSIC', recipe: 'strings', gain: -20, attack: .5, release: 1.0, bright: .4,
      chords: [[.05, S.halt - .15, ['D2', 'A2', 'F3']], [S.halt, E.CATCH - S.halt - .1, ['G2', 'D3', 'B3']], [E.CATCH, S.scan - E.CATCH - .1, ['E2', 'B2', 'G3'], ['F#4']], [S.scan, E.CO2 + 3.7 - S.scan - .1, ['A2', 'E3', 'C4']],
        [E.CO2 + 3.7, E.HORN - E.CO2 - 3.8, ['G2', 'D3', 'B3'], ['D4']], [E.HORN, END - E.HORN - .08, ['C3', 'G3', 'E4'], ['G4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -.6 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
