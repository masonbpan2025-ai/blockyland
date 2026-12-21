import { sequence } from '../../../../cineShots.js';

// Clip 8 (II.1b, the night garden and the flight, Copper Keep, 655 BC), the speed process, 2026-12-19: the shots, the times of what happens, the lines.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the takes (public/cinema-broken-e4/audio/manifest.json): ep4-flee 7.03 s (phrases 0.22-2.38 "My own father's palace... closed to me.", 3.14-7.03 "Where do we even go, Uncle?"),
// ep4-flee2 7.70 s (0-1.94 "Anywhere we stay alive.", 2.58-4.44 "A soft prince breaks", 5.16-7.70 "the road will forge you into steel.")
export const TAKE = { flee: 7.03, flee2: 7.70, f2p: 3.14, g2p: 2.58, g3p: 5.16 };
const F = n => n / FPS;   // frames of the fight's own clock (fightScenesMoves II: 216 frames, six shots)
const parts = [
  ['wall', 1.4],          // the night garden: Caspian's friends turn to the wall, three hooded men crouched on its walk; the first drops, the others wait their turn; Xavier steps out
  ['drop', 3.0],          // the first man drops from the wall walk, low and close, and runs to Xavier
  ['comeOn', F(51)],      // FIGHT II: the first comes on, from the front: a cut on the board, Xavier's cut ends him
  ['cut1', F(29)],        // the cut that ends the first (his face, the contact)
  ['second', F(34)],      // the second from his left: a cut voided, the rising cut
  ['rise2', F(24)],       // the rising cut that ends the second
  ['third', F(44)],       // the third from behind: a cut caught on the blade, the overhead cut
  ['over3', F(34)],       // the overhead cut that ends the third
  ['after', 1.4],         // Xavier stands over them
  ['fourth', 4.2],        // out of the dark at Caspian: a cut at his head, the lean back, the miss; the fourth runs
  ['gate', 3.6],          // Hugh throws open the garden gate; Jorah in the lane with the horses
  ['mount', 4.5],         // they run out, and vault on
  ['gallop', 4.0],        // they gallop down the lane; the wall's guards loose after them
  ['gateArrows', 3.4],    // the arrows thunk into the oak of the gate: "My own father's palace... closed to me."
  ['ride1', 4.1],         // Caspian's face, riding: "Where do we even go, Uncle?"
  ['ride2', 3.3],         // Hugh's face, steady: "Anywhere we stay alive. A soft prince breaks..."
  ['last', 4.9],          // the four ride on into the dark: "the road will forge you into steel."
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: name === 'wall' || /^(drop|comeOn|cut1|second|rise2|third|over3|after|fourth)$/.test(name) ? 'garden' : name === 'gate' ? 'gate' : 'lane', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  T2: S.comeOn,                          // the fight's clock: f2(n) = T2 + n / 30
  CAP_X: S.comeOn + .15,                 // caption: Xavier
  FOURTH: S.fourth + 1.9,                // the fourth is in reach; his cut 1.13 s on
  CAP_J: S.gate + .8,                    // caption: Jorah
  HUGH: S.gate + .35,                    // Hugh at the leaves
  LEAF0: S.gate + .6, LEAF1: S.gate + 1.3,   // the leaves swung open
  LINE1: S.gateArrows + .3,              // ep4-flee
  LINE2: S.ride2 + .35,                  // ep4-flee2
};
export const LINES = [
  { id: 'ep4-flee', who: 'caspian', face: 'caspian', start: E.LINE1, duration: TAKE.flee, en: 'My own father\u2019s palace... closed to me. Where do we even go, Uncle?', zh: '我父亲的宫门……竟对我紧闭。舅父，我们还能去哪里？',
    parts: [{ at: 0, en: 'My own father\u2019s palace... closed to me.', zh: '我父亲的宫门……竟对我紧闭。' }, { at: TAKE.f2p, en: 'Where do we even go, Uncle?', zh: '舅父，我们还能去哪里？' }] },
  { id: 'ep4-flee2', who: 'hugh', face: 'hugh', start: E.LINE2, duration: TAKE.flee2, en: 'Anywhere we stay alive. A soft prince breaks\u2014the road will forge you into steel.', zh: '只要活着，哪里都行。软弱的公子会折断——这条路会把你锻成钢。',
    parts: [{ at: 0, en: 'Anywhere we stay alive.', zh: '只要活着，哪里都行。' }, { at: TAKE.g2p, en: 'A soft prince breaks\u2014', zh: '软弱的公子会折断——' }, { at: TAKE.g3p, en: 'the road will forge you into steel.', zh: '这条路会把你锻成钢。' }] },
];
