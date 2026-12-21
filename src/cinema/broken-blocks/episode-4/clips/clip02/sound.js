import { E, END, S } from './timeline.js';

// Clip 2's sound (the speed process, 2026-12-18; B-06 the flight lines and I.1b): midday in the palace yard. The sons' screech over the buckle (ep4-qi-chaos, the voice) first; under it the buckle clanking between fists, boots scraping on
// the paving, cloth, the swords and boards of the brawl (episode 2's swords, episode 3's thuds and buckle, the new takes), the kick's thump and the son thudding onto his back (ep4 sfx-e4-kick), the two men's steps, their lines (Yorick's
// ep4-yo-flee with episode 3's brick scrape under the FLASH, Slythe's ep4-sl-flee as they run), the vault (sfx-e4-mount), the gallop (episode 2's, then the hooves under the gate, sfx-e4-gate). Then 642 BC: Sorrel's column in step
// (episode 1's march, sfx-c15r10-march1) through the gate and across the yard, the halt (a stamp), the buckle from fist to fist (sfx-gold-tink, sfx-e3-buckle), the court's cloth as it bows, Sorin's claim (ep4-so-claim) and the
// cheer (ep4-sorrel-cheer, with the roar of episode 3's cheer under it). New takes are public/cinema-broken-e4/sfx/sfx-e4-*.wav (clip02/sfxTakes.mjs, an SFX prompt only); the rest are the library's, copied there. Never more than
// 3 s without a meaningful sound (the marks are story sounds only: lines, the cheer, the buckle, hooves, boots, the stamp), and no fade at a seam; no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    fx(.0, 'sfx-e4-wrestle', 5.0, -5, 'The buckle between two fists: leather, boots scraping, a metallic clank (ep4-qi-chaos under it)', { offset: 0, ...M }),
    fx(.9, 'sfx-e3-buckle', 3.4, -9, 'The gold buckle knocking in their grip', { offset: .6, ...M }),
    fx(.4, 'sfx-e4-yardbrawl', 7.0, -10, 'The brawl across the yard behind them: boots, cloth, shoves', { offset: 0, ...M }),
    fx(4.6, 'sfx-e4-wrestle', 4.0, -6, 'The struggle goes on, the buckle twisted', { offset: 1.0, ...M }),
    fx(6.1, 'sfx-gold-tink', .5, -8, 'The buckle clinks against a fist', { offset: 0, ...M }),
    fx(7.4, 'sfx-e4-yardbrawl', 5.0, -7, 'The brawl: a shove with the empty hand, boots', { offset: 1.5, ...M }),
    fx(S.brawl + .4, 'sfx-c20-swords', 6.0, -9, 'Swords and boards clashing across the yard', { offset: 1.0, ...M }),
    fx(S.brawl + 2.2, 'sfx-swords-shields-2', 1.8, -5, 'A cut, and a step back from it', { offset: 0, ...M }),
    fx(S.brawl + 3.6, 'sfx-e3c-thuds', 2.2, -9, 'Bodies and boards thudding', { offset: 0, ...M }),
    fx(S.kick - .2, 'sfx-e4-yardbrawl', 5.5, -9, 'The brawl behind the kick', { offset: 3.0, ...M }),
    fx(E.FK - .55, 'sfx-e4-kick', 3.0, -1, 'The kick into his chest and the son thudding flat onto his back (ep4-qi-chaos)', { offset: 0, ...M }),
    // the flight (B-06): the brawl behind them, Yorick's quick steps, his line (ep4-yo-flee) and the brick scrape of the FLASH under it
    fx(S.slip + .0, 'sfx-e4-yardbrawl', 5.0, -14, 'The brawl goes on behind the two slipping away', { offset: 2.5, ...M }),
    fx(S.slip + .9, 'sfx-c07-steps', 3.6, -9, 'Yorick and Slythe\'s quick steps on the paving', { offset: 1.0, ...M }),
    fx(S.flash - .08, 'sfx-e3-bricks', 1.3, -2, 'The FLASH: a brick set down on the row in front of the door, a drag and a dull stone thump (episode 3\'s)', { offset: 2.2, ...M }),
    fx(S.slip2 + .2, 'sfx-c07-steps', 2.6, -8, 'Their steps hurry on', { offset: 3.0, ...M }),
    fx(S.sface + .0, 'sfx-c07-steps', 2.6, -7, 'Slythe\'s quick steps as he goes toward the horses', { offset: 1.0, ...M }),
    fx(S.mount - .1, 'sfx-c07-steps', 3.4, -6, 'Their run to the horses (ep4-sl-flee over it)', { offset: 2.5, ...M }),
    fx(E.MOUNT_Y - .9, 'sfx-e4-mount', 3.6, -3, 'The vault into the saddles: slapping leather, stamping hooves (sfx-e4-mount)', { offset: 0, ...M }),
    fx(S.gallop - .6, 'sfx-ls13-gallop', 5.0, -3, 'The gallop across the yard', { offset: 1.0, ...M }),
    fx(S.gate - .9, 'sfx-e4-gate', S.gatein - S.gate + .9, -1, 'The hooves clatter through the gate and away (sfx-e4-gate)', { offset: 0, ...M }),
    // I.1b, 642 BC: the column in step, the halt, the buckle, the bow, the claim, the roar
    fx(S.gatein, 'sfx-c15r10-march1', S.hand1 - S.gatein - .05, -7, 'Sorrel\'s column marching in step through the gate and across the yard: boots, mail, scabbards (episode 1\'s march)', { offset: 0, ...M }),
    fx(E.HALT - .05, 'sfx-ls12-stamp', 2.85, -4, 'The column halts: boots stamped together once, mail settling', { offset: 0, ...M }),
    fx(E.TAKE1 + .5, 'sfx-gold-tink', .47, -4, 'The buckle changes from fist to fist: a gold tink', { offset: 0, ...M }),
    fx(E.TAKE1 + .55, 'sfx-e3-buckle', 1.8, -11, 'Gold knocking in a fist', { offset: .9, ...M }),
    fx(E.GIVE2 + .3, 'sfx-gold-tink', .47, -4, 'The buckle passes to Zane: a second tink', { offset: 0, ...M }),
    fx(E.GIVE2 + .35, 'sfx-e3-buckle', 1.8, -11, 'Gold knocking in a fist', { offset: 1.8, ...M }),
    fx(S.bow + .1, 'sfx-ls15-cloth', 2.3, -7, 'The court bows: cloth and mail shifting on the kneeling sons and the guards', { offset: 0, ...M }),
    fx(E.RAISE - .1, 'sfx-ls15-cloth', 1.0, -10, 'Sorin\'s cape swinging round as he turns and lifts the book', { offset: .6, ...M }),
    fx(S.cheer - .25, 'sfx-e3g-cheer', END - S.cheer + .25, -7, 'The roar of Sorrel\'s soldiers under their shout (ep4-sorrel-cheer)', { offset: 0, ...M }),
    { kind: 'MUSIC', recipe: 'strings', gain: -16, attack: .6, release: 1.0, bright: .5,
      chords: [[.2, 3.6, ['E3', 'G3', 'B3']], [S.brawl, 3.8, ['A2', 'C3', 'E3']], [S.kick, 3.0, ['B2', 'D3', 'F#3']], [S.slip, 3.4, ['E3', 'G3', 'B3']], [S.mount, 3.4, ['A2', 'C3', 'E3', 'A3']], [S.gallop, 3.0, ['D3', 'F#3', 'A3']],
        [S.gate, 2.2, ['E3', 'G3', 'B3', 'E4']], [S.gatein, 4.0, ['D3', 'F3', 'A3']], [S.kneel, 3.6, ['Bb2', 'D3', 'F3']], [S.hand2, 3.6, ['G2', 'Bb2', 'D3']], [S.hero, 4.2, ['F3', 'A3', 'C4']], [S.hero + 4.2, 4.0, ['F3', 'A3', 'C4', 'F4']],
        [S.cheer, 3.0, ['F3', 'A3', 'C4', 'F4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
