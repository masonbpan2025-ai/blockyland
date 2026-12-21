import { E, END, S, film } from './timeline.js';

// Clip 5's sound (the speed process, 2026-12-09): the throne hall at night (room tone, the braziers' crackle), SHING! on the first frame (the cut from clip 4's empty plaza is made on it: the plaza's last wolf-less
// night air ends clip 4 on a footstep fade at 0, and the swords come out here at 0), Xander's stumbling steps, the captain's cut and the body, the crown's ring, Wylan's coat and the jam, his cackle, the nobles'
// SHING!, their cry, the noble's cut, the fall, the crown on the cushion, the guards' shuffle, the hush. The takes are episode 1's library (public/cinema-broken-e2/sfx/), none newly recorded.
// Never more than 3 s without a meaningful sound; no fade at a seam.
// (The skills-fix round, 2026-12-14: the two finishers play in slow motion (SWORD S10), so every cue of a scene event is placed at film(event): later by what each slow motion adds.)
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export const CROWN_LANDS = film(E.T2 + .78);
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c20-hall', gain: -24, lp: 2600, what: 'The great hall at night' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c15-brazier', gain: -22, lp: 3200, what: 'The braziers crackle' },
    fx(0, 'sfx-c15r3-draw-sword', 1.28, -3, 'SHING! Wylan and the captains draw', M),
    fx(.15, 'sfx-c15-draw', 1.6, -9, 'The other blades sing out', M),
    fx(.9, 'sfx-c15r4-feet', 2.0, -5, 'Xander stumbles in on the marble', M),
    fx(E.T1 - .08, 'sfx-c16-steel', 1.5, -4, 'The captain\'s cut meets Xander', M),
    fx(film(E.T1 + .45), 'sfx-c17-fall', 1.2, -9, 'Xander drops where he stands', M),
    fx(film(E.T1 + .12), 'sfx-c18-crown', 1.6, -11, 'The crown rings as it flies', M),
    fx(film(E.CAT), 'sfx-gold-tink', .45, -6, 'Wylan catches the crown', M),
    fx(film(E.CAT + 1.0), 'sfx-c07-circlet', .9, -9, 'He jams it on sideways', M),
    fx(film(E.CACKLE), 'sfx-c07-laugh', 2.0, -7, 'Wylan\'s two-second cackle', M),
    fx(film(E.SHING2), 'sfx-c15r4-draw', 2.2, -3, 'SHING! The nobles draw', M),
    fx(film(E.SHING2 + .55), 'sfx-c15r4-draw', 1.2, -11, 'The last nobles\' blades out, one after another (B-28)', { offset: .3, ...M }),
    fx(film(E.SHING2 + 1.2), 'sfx-c20-swords', 2.4, -15, 'Blades are set to guard', M),
    fx(film(E.T2) - .08, 'sfx-c15r4-steel', 1.2, -4, 'The noble\'s cut meets Wylan', M),
    fx(film(E.T2 + .4), 'sfx-c17-fall', 1.2, -9, 'Wylan goes down', M),
    fx(CROWN_LANDS, 'sfx-c18-crown', 2.3, -5, 'The crown rings on the throne and rolls to rest', M),
    fx(S.guards + .3, 'sfx-cloth-squeaks', 2.3, -15, 'The guards shift and glance', M),
    fx(S.guards + 2.6, 'sfx-hall-hush', 2.6, -9, 'The hall holds its breath', M),
    fx(S.crown + .1, 'sfx-hall-hush-2', END - S.crown - .15, -8, 'Silence round the empty throne', M),
    { kind: 'MUSIC', recipe: 'strings', gain: -17, attack: .6, release: 1.4, bright: .4,
      chords: [[.1, film(6.1) - .1, ['D2', 'A2', 'F3']], [S.wylan, film(14.5) - S.wylan, ['B1', 'F2', 'D3'], ['A3']], [film(E.SHING2), film(24.3) - film(E.SHING2), ['G2', 'D3', 'B3']], [S.crown, END - S.crown - .1, ['D2', 'A2', 'F3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
