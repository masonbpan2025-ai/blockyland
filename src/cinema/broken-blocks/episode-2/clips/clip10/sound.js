import { E, END, S, MARCH_LEN } from './timeline.js';
import { murderSounds } from '../flashes/murderTimes.js';
import { marchSounds } from '../flashes/marchTimes.js';

// Clip 10's sound (the speed process, 2026-12-10): the war room by morning (room tone, a draught, the court's murmur beyond the doors), armoured boots on the stone, the silk and gold tinks of the polish, Galen's cloth,
// the markers clattering off the map and onto the floor, the helmet slammed down on the map and snatched up, the helmet's clang on his head, the long line's quiet room, his strides to the doors and the doors banging
// open. The takes are episode 1's library (public/cinema-broken-e2/sfx/), none newly recorded. Never more than 3 s without a meaningful sound; no fade at a seam.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));   // (a cue must end inside the clip: the joining rule)
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c20-hall', gain: -26, lp: 2600, what: 'A stone room by morning' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-court-murmur', gain: -29, lp: 2200, what: 'The palace murmurs beyond the doors', meaningful: true },
    fx(.1, 'sfx-c15r4-feet', 3.4, -9, 'Haldor struts round the map table in armour', M),
    fx(.2, 'sfx-armor-run', 3.2, -17, 'Plate and mail', M),
    fx(E.POL + .5, 'sfx-silk-swish', 1.8, -12, 'He polishes the dent with his sleeve', M),
    fx(E.POL + 1.5, 'sfx-gold-tink', .5, -9, 'A gold tink on the buckle', M),
    fx(E.WINCE, 'sfx-cloth-squeaks', 1.4, -14, 'Galen winces and shifts', M),
    fx(E.SW + .35, 'sfx-c17-clatter', 1.8, -3, 'The markers clatter off the map', M),
    fx(E.SW + .7, 'sfx-gold-tink', .5, -7, 'A gold ingot rings on the stone', M),
    fx(E.SW + .95, 'sfx-c17-chest', 1.2, -9, 'An iron ingot skids', M),
    fx(E.SW + 1.2, 'sfx-gold-tink', .5, -11, 'An emerald ticks across the floor', M),
    fx(E.LIFT - .03, 'sfx-c16-steel', .9, -10, 'He lifts the gilded helmet off his head in both hands', M),
    fx(E.SLAM - .03, 'sfx-chest-drop', 1.2, -4, 'The golden helmet slams down on the map', M),
    fx(E.SLAM, 'sfx-c16-steel', 1.2, -6, 'The gilded plates ring', M),
    fx(E.HL + 8.0, 'sfx-c15r4-feet', 3.0, -17, 'He struts', M),
    fx(E.GN - .5, 'sfx-hall-hush', 2.6, -14, 'The room goes quiet for Galen', M),
    fx(E.GN + 12.4, 'sfx-hall-hush-2', 2.6, -16, 'Cloth and quiet', M),
    ...marchSounds(fx, E.MARCH, MARCH_LEN),   // (the lead 2026-12-15: Luvale's column marching under 'march an army')
    fx(E.LORDS, 'sfx-court-murmur', 2.4, -13, 'The realms\' lords murmur, unimpressed', M),
    fx(E.LORDS + 1.0, 'sfx-cloth-squeaks', 1.2, -15, 'A lord shifts and scoffs', M),
    ...murderSounds(fx, S.murder),   // (B-28: the shared flash of Luvale's duke cut down at Xander's table)
    fx(E.GN + 22.0, 'sfx-cloth-squeaks', 1.4, -16, 'Galen shifts his weight', M),
    fx(E.SNATCH + .4, 'sfx-c16-steel', 1.0, -6, 'The helmet is snatched up off the map in both hands', M),
    fx(E.HS + 1.3, 'sfx-c07-circlet', 1.2, -5, 'The helmet slams onto his head', M),
    fx(E.HS + 1.35, 'sfx-chest-drop', 1.0, -8, 'A thud', M),
    fx(E.GO, 'sfx-c15r4-feet', 4.0, -7, 'He strides to the doors', M),
    fx(E.GO + .1, 'sfx-armor-run', 3.9, -13, 'Plate and mail at a stride', M),
    fx(E.DOORS - .38, 'sfx-armor-run', .7, -11, 'Plate shifts as he sets himself to shove', M),
    fx(E.THRU, 'sfx-c15r4-feet', room(E.THRU, 1.6), -8, 'He strides on through the open doors', M),
    fx(E.DOORS - .05, 'sfx-c07-gate-bar', room(E.DOORS - .05, 1.6), -3, 'The doors bang open', M),
    fx(E.DOORS, 'sfx-chest-drop', room(E.DOORS, 1.4), -3, 'A bang', M),
    fx(E.DOORS + .08, 'sfx-gate-open', room(E.DOORS + .08, 2.4), -7, 'The leaves swing wide', M),
    fx(E.DOORS + 1.2, 'sfx-hall-hush', room(E.DOORS + 1.2, 2.8), -14, 'A silence behind him', M),
    { kind: 'MUSIC', recipe: 'strings', gain: -18, attack: .6, release: 1.4, bright: .45,
      chords: [[.1, 8.2, ['D2', 'A2', 'F3']], [E.HL, 15.2, ['D2', 'A2', 'F3'], ['A3']], [E.GN, 27.2, ['G2', 'D3', 'B3']], [E.HS, 13.6, ['B1', 'F2', 'D3'], ['A3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
