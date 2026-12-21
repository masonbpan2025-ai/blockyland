import { DRUMS, E, END, S } from './timeline.js';

// Clip 4's sound (the full order, 2026-12-18): the Redwater's flow all clip (the bed: no story sound), and over it what the pictures show: Chu's men
// clambering out of the river up the bank (water pouring off them, boards knocking, the bump), Sorin's sleeve at his waves, the helmet pushed straight, the
// line dressing its ranks (boards knock, mail, boots), the captain's shove, the host waiting behind the drummers, Zoltan's horse and his arm, and Chu's
// war drums (ep4-chu-drums: the drumming kit's own strikes, cineDrum.playDrums, each drum at its drummer's own strikes: a slow march, then doubled down
// the line); the two lines; a low score until the drums take over. New takes are public/cinema-broken-e4/sfx/sfx-e4-climb, -dress, -shove, -helmet
// (clip04/sfxTakes.mjs: an SFX prompt only); the river, the wade, the line waiting, the cloth, the wind, the snort and the saddle are clip 3's. Never more
// than 3 s without a meaningful sound (only story sounds count: lines, drums, the shove, boards); no fade at a seam; no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3-river-bank', gain: -12, lp: 9000, what: 'The Redwater flowing past its banks, all clip' },
    // up the bank (the first frame: clip 3's wading heard on into the climb, no silence at the seam)
    fx(.05, 'sfx-e4-climb', 5.3, -5, 'Chu\'s men clamber out of the river up the bank: water pouring off them, boots slipping, boards knocking', { offset: 0, ...M }),
    fx(.05, 'sfx-e4-wade', 5.3, -13, 'The column still wading behind them', { offset: 3.0 }),
    fx(E.BUMP - .03, 'sfx-e4-dress', .9, -3, 'The bump: a board knocks on a board', { offset: .4, ...M }),
    fx(S.milo + .05, 'sfx-c19-wind', 4.1, -15, 'The wind on the knoll', { offset: 1.0 }),
    fx(S.milo + .1, 'sfx-e4-climb', 4.0, -17, 'Chu\'s men coming up the bank below', { offset: 5.2 }),
    // the waves and ep4-so2
    fx(E.WAVE + .05, 'sfx-ls15-cloth', 1.2, -10, 'Sorin\'s sleeve as his arm goes up and waves', { offset: .2 }),
    fx(S.helmet + .05, 'sfx-e4-climb', 3.5, -12, 'More of them coming up out of the water behind the three', { offset: 1.5 }),
    fx(E.HELM + .35, 'sfx-e4-helmet', .9, -4, 'A helmet pushed straight: a scrape and a tap', { offset: 0, ...M }),
    fx(E.WAVE2 + .05, 'sfx-ls15-cloth', 1.0, -12, 'Sorin waves again', { offset: .4 }),
    // (time passes) the line formed, the last men coming in
    fx(S.form + .05, 'sfx-e4-dress', 5.5, -5, 'Chu\'s line dressing its ranks: boards knock, mail clinks, boots stamp into place', { offset: 0, ...M }),
    fx(S.form + .3, 'sfx-e3-host', 5.2, -15, 'The host\'s murmur', { offset: 0 }),
    fx(S.shove + .05, 'sfx-e4-dress', 1.5, -9, 'The back rank: a board knocks, mail', { offset: 5.4, ...M }),
    fx(E.SHOVE - .04, 'sfx-e4-shove', 1.5, -2, 'The shove: a hand slammed on a back, two stumbling steps, a grunt', { offset: 0, ...M }),
    fx(E.SHOVE + 1.0, 'sfx-e4-dress', 1.3, -8, 'The straggler\'s board knocks into its place', { offset: 2.0, ...M }),
    // the drums
    fx(S.drums + .05, 'sfx-e4-linewait', 3.5, -9, 'The host waiting on the far bank behind the drummers: mail, a cough (bed: not a mark)', { offset: 0 }),
    fx(S.drums + .3, 'sfx-e4-drumwalk', 3.0, -5, 'The four drummers walking out to their drums: boots on the wet grass, mail, their sticks clicking (round 02)', { offset: 0, ...M }),
    fx(S.fist + .15, 'sfx-c12-snort', 1.1, -7, 'Zoltan\'s black horse snorts', { offset: .3, ...M }),
    fx(E.FIST + .02, 'sfx-ls15-cloth', 1.0, -9, 'Zoltan\'s arm goes up: mail and cloth', { offset: .3 }),
    fx(E.FIST_UP - .32, 'sfx-e4-zoshout', 1.0, 2, 'Zoltan\'s shout from the saddle as his sword reaches the sky: the order to the drums (round 02, DRUM S6\'s shout)', { offset: 0, ...M }),
    { kind: 'SFX', recipe: 'drumCorps', drums: DRUMS, gain: 0, until: END - .05, what: 'Chu\'s war drums: a slow march beat, then doubled down the line (ep4-chu-drums)', ...M },
    { kind: 'MUSIC', recipe: 'strings', gain: -16, attack: .9, release: 1.4, bright: .25,
      chords: [[.3, 5.0, ['D2', 'A2', 'F3']], [S.milo, 4.2, ['Bb1', 'F2', 'D3']], [S.wave + .2, 9.4, ['F2', 'C3', 'A3']], [S.form + .3, 9.0, ['G1', 'D2', 'Bb2']], [S.drums, 4.2, ['A1', 'E2', 'C#3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
