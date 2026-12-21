import { E, END, LEN, MEN_PLAN, S, SIM } from './timeline.js';

// Clip 32's sound (the speed process, 2026-12-17): the dark bedchamber (the old man's breath, the bedclothes), the courtyard far off (swords: `ep3-betray2-sfx`, new take sfx-e3-courtyard: heard, never seen, R28),
// the corridor's torches through the door, the oak door shut (new take sfx-e3-doorshut), then the corridor's three men (soft steps, the stone lifted and set down: clip 1's takes), the swords still faint behind the
// bricks, and a thin low score. Voices: ep3-betray1 (Yorick), ep3-betray2 (Slythe). New takes are public/cinema-broken-e3/sfx/ (clip32/sfxTakes.mjs: an SFX prompt only); the rest are the library's.
// Never more than 3 s without a meaningful sound, and no fade at a seam; no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
// a sim event (the men's steps, lifts and sets) heard where its shot shows it: the film time of sim time `ts` in the shot whose window holds it, else null
const SHOT_LEN = LEN;
const shotOf = (ts, pad = 0) => { for (const name of Object.keys(SIM)) { if (ts >= SIM[name] - pad && ts < SIM[name] + SHOT_LEN[name]) return name; } return null; };
const filmOf = (ts, pad = 0) => { const n = shotOf(ts, pad); return n === null ? null : S[n] + (ts - SIM[n]); };
export function makeSound() {
  const bricks = [], steps = [];
  const BO = [0, 2.2, 3.4, 4.2, 5.5, 6.7];
  MEN_PLAN.forEach((m, i) => m.trips.forEach(tr => {
    const g = filmOf(tr.grab); if (g !== null) bricks.push(fx(g - .1, 'sfx-e3-bricks', .9, -9, `${m.id} lifts a stone brick off the stack: a gritty scrape`, { offset: 0, ...M }));
    const d = filmOf(tr.down); if (d !== null) bricks.push(fx(d - .55, 'sfx-e3-bricks', 1.3, -3, `${m.id} sets a brick on the wall in the doorway: a drag and a dull stone thump`, { offset: BO[(i + tr.j * 2) % 3 + (tr.j > 1 ? 3 : 0)], ...M }));
    for (const [w0, w1] of [[tr.toStack, tr.pick], [tr.walk0, tr.arrive]]) for (const name of Object.keys(SIM)) {
      const lo = Math.max(w0, SIM[name]), hi = Math.min(w1, SIM[name] + SHOT_LEN[name]);
      if (hi - lo > .35) steps.push(fx(S[name] + lo - SIM[name], 'sfx-e3-slippers', hi - lo, -8, `${m.id}'s soft shoes in the corridor${w1 === tr.arrive ? ', a brick in his arms' : ''}`, { offset: 7.6 + i * .6 + tr.j * .35, ...M }));
    }
  }));
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c19-wind', gain: -25, lp: 900, what: 'Night wind round the shutter and the corridor' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: E.SHUT, take: 'sfx-c20-hall', gain: -20, lp: 800, what: 'The dark bedchamber: boards and beams settling' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3-torch', gain: -18, what: 'The corridor\'s wall torches' },
    fx(0, 'sfx-e3-breath', S.line - 0.2, -8, 'The old man\'s laboured breath in his bed', M),
    fx(S.line - .2, 'sfx-e3-breath', E.SHUT - S.line + .4, -14, 'His breath, small under the three men\'s silence', { offset: 6, ...M }),
    // the courtyard, far off through the stone: ep3-betray2-sfx, heard and never seen
    fx(0, 'sfx-e3-courtyard', 7.0, -10, 'Swords clashing far off in the courtyard (ep3-betray2-sfx): his sons, heard only', { lp: 2600, ...M }),
    fx(6.9, 'sfx-e3-courtyard', 7.0, -11, 'The brawl goes on, a few blows (ep3-betray2-sfx)', { offset: 0, lp: 2400, rate: .97, ...M }),
    fx(13.8, 'sfx-e3-courtyard', E.SHUT - 13.8 + .15, -12, 'Still the swords, as the door is pushed (ep3-betray2-sfx)', { offset: 2.0, lp: 2400, ...M }),
    fx(E.SHUT + .1, 'sfx-e3-courtyard', 7.0, -19, 'The swords behind the shut oak, thin and far (ep3-betray2-sfx)', { offset: 0, lp: 700, ...M }),
    fx(E.SHUT + 7.1, 'sfx-e3-courtyard', 7.0, -20, 'And still, fainter (ep3-betray2-sfx)', { offset: 0, lp: 650, ...M }),
    fx(E.SHUT + 14.1, 'sfx-e3-courtyard', END - E.SHUT - 14.1 + .1, -21, 'And a last clash, far off (ep3-betray2-sfx)', { offset: 2.0, lp: 600, ...M }),
    // the door
    fx(E.PUSH - .25, 'sfx-cloth-squeaks', .5, -22, 'Kaelen\'s hand meets the leaf: a hinge\'s small creak', { rate: .9, lp: 3500, ...M }),
    fx(E.SHUT - .75, 'sfx-e3-doorshut', 2.6, -3, 'The oak door shuts on him: a creak, then the thud (ep3-betray2-sfx)', { offset: 1.5, ...M }),
    ...steps, ...bricks,
    { kind: 'MUSIC', recipe: 'strings', gain: -16, attack: .8, release: 1.4, bright: .3,
      chords: [[.1, S.line - .1, ['D2', 'A2', 'F3']], [S.line, S.watch - S.line, ['Bb1', 'F2', 'Db3'], ['F3', 'A3']], [S.watch, S.carry - S.watch, ['G1', 'D2', 'Bb2']], [S.carry, END - S.carry - .1, ['D2', 'A2', 'F3']]] },
  ];
}
export const MIX = { levels: { voice: 3, story: 0, amb: -10, music: -12, master: 1.4 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
