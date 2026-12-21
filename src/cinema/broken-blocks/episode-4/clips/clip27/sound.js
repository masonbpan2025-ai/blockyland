import { DRUMS, E, END, S, W0 } from './timeline.js';

// Clip 27's sound (IV.2a, Wallsford at dawn; the full order, round 01, 2026-12-20). The bed is the dawn wind over the plain (ambience: it does not count); the
// story's own sounds carry every second: Chu's drums at a march as its host comes on across the terrace, silent from the halt, at the double from the order;
// the host's march and its halt; the banner's butt driven down; Zoltan's horse and his sword; the roar and the leap off the bank and the run at the double; the
// ridge's wind and Hugh's sleeve; the allies shifting and a horse; the hoglins in the hollow; Caspian's sword; the rank of bows drawn and loosed; the flight
// overhead; the hail on the boards and the earth; the men under the boards. New takes are public/cinema-broken-e4/sfx/sfx-e27-*.wav (clip27/sfxTakes.mjs:
// a prompt only, every one a new id); the rest are the library's. Never more than 3 s without a meaningful sound, no fade at a seam, no cue past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: Math.min(len, END - at), gain, what, meaningful: true, ...extra });
const part = (a, b) => DRUMS.map(d => ({ ...d, strikes: d.strikes.filter(s => s.t >= a && s.t < b) }));
const drumCue = (a, b, gain, what) => ({ kind: 'SFX', recipe: 'drumCorps', drums: part(a, b), gain, until: Math.min(b, END - .05), what, meaningful: true });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c19-wind', gain: -18, lp: 8000, what: 'The dawn wind over the open plain (sfx-c19-wind)' },
    // Chu comes on and halts
    drumCue(0, S.chuHost, -11, 'Chu\u2019s war drums far below, a march at 90, as its host comes on across its terrace'),
    drumCue(S.chuHost, E.BUTT, -4, 'Chu\u2019s drums close, the march, the host coming on behind them'),
    fx(.2, 'sfx-e4-armyroll', 5.8, -13, 'The host\u2019s march far below: thousands of feet, mail (sfx-e4-armyroll)', { offset: 0 }),
    fx(S.chuHost, 'sfx-e4-armystamp', E.BUTT - S.chuHost - .3, -6, 'Chu\u2019s centre marching up to the bank: boots, mail, boards (sfx-e4-armystamp)', { offset: 0 }),
    fx(E.BUTT - .05, 'sfx-e27-butt', 1.4, -1, 'The banner\u2019s butt driven down into the dry earth: the host halts (sfx-e27-butt)', { offset: 0 }),
    fx(E.BUTT + .6, 'sfx-e4-armywait', S.bank - E.BUTT - .6, -12, 'The halted host: leather creaking, feet shifting, the banner in the wind (sfx-e4-armywait)', { offset: 1.0 }),
    fx(S.zoltan + .1, 'sfx-e4-horsestand', 2.4, -9, 'Zoltan\u2019s dark bay stamps and blows under him (sfx-e4-horsestand)', { offset: 0 }),
    fx(E.ZO_UP - .08, 'sfx-e4-swordsup', 2.0, -6, 'Zoltan\u2019s sword up: the rasp and ring of steel (sfx-e4-swordsup)', { offset: 0 }),
    // the order: the roar, the leap, the double
    drumCue(W0, S.ridge, -3, 'Chu\u2019s drums at the double (180) as the centre goes'),
    drumCue(S.ridge, S.archersReady, -15, 'Chu\u2019s drums at the double, far off across the plain'),
    fx(W0 + .05, 'sfx-e5-charge', S.ridge - W0 - .05, -2, 'Chu\u2019s centre roars as it breaks into a run (sfx-e5-charge)', { offset: 0 }),
    fx(S.bank + .25, 'sfx-e27-leap', 2.0, -3, 'The centre leaps down the bank: boots thudding on the plain, mail and boards rattling (sfx-e27-leap)', { offset: 0 }),
    fx(S.bank + 1.2, 'sfx-e4-churun', S.ridge - S.bank - 1.2, -6, 'The centre on at the double (sfx-e4-churun)', { offset: 0 }),
    // the ridge and what Hugh's line tells
    fx(E.POINT - .08, 'sfx-e4-swish', 1.0, -9, 'Hugh\u2019s sleeve as his arm goes out (sfx-e4-swish)', { offset: 0 }),
    fx(S.ridge + .1, 'sfx-e4-qinwind', S.centre - S.ridge, -14, 'The wind on the ridge (sfx-e4-qinwind)', { offset: 0 }),
    fx(S.centre, 'sfx-e4-churun', S.rightWing - S.centre, -5, 'Chu\u2019s centre at the double, boards before them (sfx-e4-churun)', { offset: 1.0 }),
    fx(S.rightWing + .1, 'sfx-e4-linewait', S.hughPoint - S.rightWing - .1, -8, 'The allies\u2019 line at the bank, shifting its feet, a shield knocking a hilt (sfx-e4-linewait)', { offset: 0 }),
    fx(S.rightWing + 1.2, 'sfx-e4-horsestand', 2.0, -10, 'An allied horse tossing its head and stamping (sfx-e4-horsestand)', { offset: .6 }),
    fx(S.hughPoint, 'sfx-e4-churun', S.tusker - S.hughPoint, -17, 'Chu\u2019s centre at the double, far below the ridge (sfx-e4-churun)', { offset: 2.5 }),
    fx(S.hughPoint + .2, 'sfx-e4-qinwind', S.tusker - S.hughPoint - .2, -15, 'The wind on the ridge (sfx-e4-qinwind)', { offset: 1.5 }),
    fx(S.tusker - .1, 'sfx-e27-hogs', S.caspianFace - S.tusker + .1, -3, 'The hoglins in the hollow: snorts, grunts, hooves pawing the earth (sfx-e27-hogs)', { offset: 0 }),
    // Caspian's order, the archers, the volley
    fx(S.caspianFace, 'sfx-e4-qinwind', S.order - S.caspianFace + .3, -13, 'The wind on the ridge (sfx-e4-qinwind)', { offset: 3.0 }),
    fx(E.CAS_UP - .08, 'sfx-e4-swordsup', 2.0, -5, 'Caspian\u2019s sword up: the rasp and ring of steel (sfx-e4-swordsup)', { offset: 0 }),
    fx(S.archersReady + .15, 'sfx-e27-draw', 2.0, -4, 'The rank of bows drawn, each at his own moment: wood creaking under the strain (sfx-e27-draw)', { offset: 0 }),
    fx(E.GEO_DOWN + .15, 'sfx-e27-loose', 2.0, -2, 'The archers loose: forty strings in a ragged ripple, the flight leaving (sfx-e27-loose)', { offset: 0 }),
    fx(S.volleySky - .1, 'sfx-e27-sky', 1.9, -3, 'The flight of arrows overhead, a rushing hiss (sfx-e27-sky)', { offset: 0 }),
    fx(S.volleyLands + .05, 'sfx-e27-hail', 3.0, -2, 'The arrows hail down on the boards and the earth (sfx-e27-hail)', { offset: 0 }),
    fx(S.peek - .2, 'sfx-e4-linewait', S.end - S.peek + .2, -9, 'The men under their boards breathing, shifting, a board knocking a hilt (sfx-e4-linewait)', { offset: 2.0 }),
    fx(S.peek + .9, 'sfx-e4-breath', 1.4, -8, 'The man under the board lets out his breath (sfx-e4-breath)', { offset: 0 }),
    fx(S.end, 'sfx-e4-qinwind', END - S.end, -12, 'The wind on the ridge as Caspian waits (sfx-e4-qinwind)', { offset: 0 }),
    fx(S.end + .2, 'sfx-e27-hogs', END - S.end - .2, -16, 'Far off in the hills, the hoglins grunting (sfx-e27-hogs)', { offset: 1.0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -19, attack: 1.2, release: 1.6, bright: .45,
      chords: [[.1, 10.3, ['D2', 'A2', 'F3']], [S.zoltan - .1, 5.6, ['C2', 'G2', 'Eb3']], [S.ridge - .1, 13.1, ['G2', 'D3', 'Bb3']], [S.caspianFace - .1, 5.7, ['A2', 'E3', 'C#4']], [S.firstVolley - .1, END - S.firstVolley + .1, ['D2', 'A2', 'D3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
