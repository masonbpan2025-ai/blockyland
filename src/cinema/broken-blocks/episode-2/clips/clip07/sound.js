import { E, END, S, TM, AFTER } from './timeline.js';

// Clip 7's sound (the speed process, 2026-12-10): Luvale's column under the walk and the ask; the bow's creak under "borrow a bow"; Jura's wind and the pair's gallop; the draw's creak, the release at full speed,
// one long low breath of air through the slow motion, the CLANG on gold with the arrow's thock; the body in the clay, the horse running on, the slide, Bors's boots, the berries squashed in a fist, the horse's
// return and its graze. The takes are episode 1's library (public/cinema-broken-e2/sfx/), none newly recorded. Never more than 3 s without a meaningful sound; no fade at a seam.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.ledge, take: 'sfx-c19-wind', gain: -26, lp: 2400, what: 'Open air over the highway' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.ledge, to: END, take: 'sfx-summit-wind', gain: -22, lp: 2600, what: 'Wind in the red-clay gorge' },
    fx(0, 'sfx-c15r10-march1', S.ledge + .2, -12, 'The column\'s boots and gear, marching past', { offset: .3, ...M }),
    fx(0, 'sfx-c15r10-wardrums', 12.2, -15, 'Luvale\'s war drums, far under it', M),
    fx(12.0, 'sfx-c15r10-wardrums', S.ledge - 12.0 + .2, -15, 'Luvale\'s war drums', { offset: .4, ...M }),
    fx(.3, 'sfx-c07-sandals', 3.0, -13, 'Galen\'s steps on the verge', M),
    fx(E.GIVE - .4, 'sfx-c15r4-draw', 3.2, -15, 'A bow creaking as it is handed over', M),
    fx(S.ledge, 'sfx-c15r3-feet', 1.4, -13, 'Galen\'s steps out on the shelf', M),
    fx(S.nock + .05, 'sfx-c07-robe', .9, -13, 'His hand to the quiver at his back: cloth and the shafts', M),
    fx(S.nock + .5, 'sfx-c15r4-thock', .5, -19, 'The arrow\'s nock onto the string', { lp: 3200, ...M }),
    fx(S.race, 'sfx-c20-hooves', 1.2, -8, 'Haldor and Bors at the gallop in the gorge (rule 15: the cutaway under "if Haldor enters Goldport first")', { offset: 2.0, ...M }),
    fx(S.ledge + .6, 'sfx-c15r10-march2', S.draw - S.ledge, -15, 'Two horses at the gallop, far down the gorge, coming on', { offset: .5, ...M }),
    fx(S.draw - .3, 'sfx-c15r4-draw', 2.4, -9, 'The bowstring creaking under the draw', M),
    fx(TM.release, 'sfx-c15r3-loose', 1.0, -4, 'The release, at full speed', M),
    fx(TM.cut, 'sfx-c15-whiz', 1.2, -9, 'One long low breath of air: the arrow in slow motion', { lp: 700, ...M }),
    fx(TM.cut + 1.0, 'sfx-c20-hooves', TM.hit - TM.cut - .9, -20, 'Hooves, slowed, under the arrow', M),
    fx(TM.hit, 'sfx-gold-tink', 1.2, -1, 'The CLANG on gold', M),
    fx(TM.hit, 'sfx-c16-steel', 1.5, -6, 'The ring of it', M),
    fx(TM.hit + .03, 'sfx-c15r4-thock', 1.0, -9, 'The arrow standing in the buckle', M),
    fx(AFTER(E.LAND), 'sfx-c17-fall', 1.6, -7, 'The body thudding into the clay', M),
    fx(AFTER(0), 'sfx-c20-hooves', 5.0, -10, 'His horse running on, riderless', M),
    fx(AFTER(.3), 'sfx-c15r10-march2', 1.6, -9, 'Bors\'s horse braking hard', { offset: 1.0, ...M }),
    fx(AFTER(.95), 'sfx-c07-slip', 1.0, -9, 'Hooves sliding in the clay', M),
    fx(AFTER(3.0), 'sfx-c16-boots', 4.1, -11, 'Bors\'s boots running', M),
    fx(AFTER(5.55), 'sfx-c12-squash', 1.4, -7, 'Berries squashed in a fist', M),   // (round 02 fix: the wipe is later, after the shot of Galen he spots)
    fx(AFTER(5.5), 'sfx-c20-hooves', 12.3, -12, 'The horse galloping back past him, then walking round', { offset: 1.0, ...M }),
    fx(E.HD + E.DEATH, 'sfx-c07-robe', .7, -14, 'His arm falling back to the clay ("blaaagh")', M),
    fx(AFTER(17.6), 'sfx-c20-crunch', END - AFTER(17.6), -15, 'The horse grazing', M),
    { kind: 'MUSIC', recipe: 'strings', gain: -18, attack: .8, release: 1.4, bright: .5,
      chords: [[0, S.ledge, ['A2', 'E3', 'C4']], [S.ledge, TM.hit - S.ledge, ['D3', 'A3', 'F4']], [TM.hit, S.dying - TM.hit, ['D3', 'F3', 'A3']], [S.dying, END - S.dying, ['A2', 'E3', 'C4'], ['G4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
