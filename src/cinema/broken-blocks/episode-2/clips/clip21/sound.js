import { E, END, S } from './timeline.js';
import { routSounds } from '../flashes/routs.js';

// Clip 21's sound (the speed process, 2026-12-11): the war room by morning as clip 10 gives it (room tone, the palace's murmur beyond the doors), the north door and the messenger's boots, Haldor's plate and cloth, the pointer's wood lifted off
// the rim and handed over, the belt's silk, the three markers each on its own clack on the frame it lands (a wood-on-wood thock; Chu's with the crown's ring), the pointer's tip settling at the pins, the held quiet of a room that
// listens. The takes are the library's (public/cinema-broken-e2/sfx/), none newly recorded. Never more than 3 s without a meaningful sound; no fade at a seam.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  const grab = E.PICK + 20 / 30, taken = E.GIVE + 31 / 30;
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c20-hall', gain: -26, lp: 2600, what: 'A stone room by morning', meaningful: false },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-court-murmur', gain: -29, lp: 2200, what: 'The palace murmurs beyond the doors', meaningful: true },
    fx(0, 'sfx-gate-open', 2.4, -11, 'The north door stands open; a messenger comes in', { offset: .2 }),
    fx(.1, 'sfx-c16-boots', 3.2, -17, 'The messenger\'s boots across the stone', { offset: .3 }),
    ...routSounds(fx, S.fR, S.fG),   // (B-28: the two flashes under "Two wars burned our gold")
    fx(.6, 'sfx-court-whisper', 2.6, -24, 'Murmurs from the corridor behind him', { offset: .5 }),
    fx(5.4, 'sfx-armor-run', 1.4, -24, 'Haldor\'s plates shift as he bows to the map', { offset: .4 }),
    // (2026-12-15, the pocket kit) the two memories under "one strip of dirt brought half the realms to our door": the deeds' slap on "dirt" (the take's slap at 2.09 s on the frame they land, S.deeds + .8, clip 20's), then the envoys' canter and banners
    fx(S.deeds + .69, 'sfx-c20-deeds', .7, -8, 'Memory: the wax-sealed deeds slapped on Kestrel\'s altar', { offset: 2.0 }),
    fx(S.envoys - .02, 'sfx-c20-hooves', 1.2, -12, 'Memory: the envoys\' horses canter up the road for the gate', { offset: 0 }),
    fx(S.envoys + .1, 'sfx-banners', 1.0, -18, 'Banners snapping over the envoys', { offset: 2.9 }),
    fx(9.6, 'sfx-cloth-squeaks', 1.4, -22, 'Galen shifts and listens', { offset: 1.2 }),
    fx(12.4, 'sfx-hall-hush', 2.4, -19, 'The room holds still for the prince', { offset: .6 }),
    fx(E.PICK + .1, 'sfx-cloth-squeaks', 1.2, -18, 'Haldor\'s sleeve as he reaches', { offset: 2.0 }),
    fx(grab - .02, 'sfx-c15r4-thock', .5, -15, 'The wooden pointer lifted off the table\'s rim', { offset: .05 }),
    fx(taken - .02, 'sfx-c15r4-thock', .5, -17, 'The pointer changes hands', { offset: .05 }),
    fx(taken + .05, 'sfx-cloth-squeaks', 1.2, -19, 'Galen\'s sleeve as he takes it', { offset: 1.4 }),
    fx(E.LEFT + .3, 'sfx-silk-swish', 1.2, -16, 'Galen\'s hand to his belt for the markers', { offset: .1 }),
    fx(E.JIN - .02, 'sfx-c15r4-thock', .5, -5, 'Jin lands on the map: a clack', { offset: .05 }),
    fx(E.JIN, 'sfx-gold-tink', .45, -10, 'Iron rings', { offset: 0 }),
    fx(E.QIN - .02, 'sfx-c15r4-thock', .5, -5, 'Qin lands on the map: a clack', { offset: .05 }),
    fx(E.QIN, 'sfx-gold-tink', .45, -9, 'Copper rings', { offset: 0 }),
    fx(E.CHU - .02, 'sfx-c15r4-thock', .5, -4, 'Chu lands on the map: a clack', { offset: .05 }),
    fx(E.CHU + .02, 'sfx-c07-circlet', 1.1, -10, 'The crown on Chu rings', { offset: .1 }),
    // (2026-12-15, the pocket kit) each realm's flash on its name: its host's roar as the weapons go up, under the clack (9 frames each); Chu's queen before her host on "ignore the Emperor"
    fx(S.fJin, 'sfx-ls15-roar', .4, -15, 'Flash: Jin\'s host raises its weapons', { offset: 1.0 }),
    fx(S.fQin, 'sfx-ls13-roar', .4, -15, 'Flash: Qin\'s legion roars under its red sun', { offset: 1.0 }),
    fx(S.fChu, 'sfx-ls16-roar', .4, -15, 'Flash: Chu\'s host on its deck in the swamp', { offset: 1.0 }),
    fx(S.chuKing - .02, 'sfx-ls16-cheer', 1.05, -17, 'Chu\'s host cheers the queen who crowned herself King', { offset: 1.5 }),
    fx(S.chuKing + .25, 'sfx-c07-circlet', .75, -15, 'Her crown rings', { offset: .1 }),
    fx(E.CHU + 1.3, 'sfx-hall-hush', 2.8, -19, 'The giants stand on the map; the room is still', { offset: .3 }),
    fx(26.4, 'sfx-hall-hush-2', 2.6, -19, 'Cloth and quiet', { offset: .4 }),
    fx(29.6, 'sfx-cloth-squeaks', 1.4, -21, 'Haldor leans a little closer', { offset: 3.0 }),
    fx(E.POINT + .1, 'sfx-cloth-squeaks', 1.2, -17, 'Galen\'s sleeve as the pointer comes up', { offset: 2.0 }),
    fx(E.POINT + .5, 'sfx-c15r4-thock', .5, -20, 'The pointer\'s tip comes to rest by the pins', { offset: .05 }),
    fx(34.9, 'sfx-hall-hush', 2.6, -19, 'The room, listening', { offset: .5 }),
    fx(36.4, 'sfx-court-whisper-2', 1.5, -22, 'A murmur beyond the door', { offset: .4 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -21, attack: .8, release: 1.4, bright: .3,
      chords: [[.1, E.GA - .2, ['D3', 'A3', 'F4']], [E.GA, END - E.GA - .1, ['G2', 'D3', 'B3'], ['D4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -14, master: -1.6 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
