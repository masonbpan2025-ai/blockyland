import { sequence } from '../../../../cineShots.js';

// Clip 24 (IV.1b, Cairnhold taken: Jin's riders through the east gate, Tusker-Khan brings out the Duke of Cairnhold, Caspian waves him away, 632 BC), the speed process, 2026-12-20: the shots, the times of what happens, the lines.
// The takes (public/cinema-broken-e4/audio/manifest.json): ep4-cairn-duke 2.55 s; ep4-ca-bath 3.57 s.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { duke: 2.55, bath: 3.57 };
const parts = [
  ['ride', 2.4, 'gate'],       // outside the east gate, from the south: the riders gallop in from the right and through the tunnel (HORSE S9)
  ['through', 2.0, 'gate'],    // inside the gate's west mouth: the column thunders out of the tunnel and past the lens
  ['drag', 3.6, 'street'],     // BODY S11: Tusker-Khan marches the duke out of the knocked-in bathhouse door by the forearm and sets him before Caspian
  ['fear', 3.7, 'street'],     // FACE S4: the duke, trembling: ep4-cairn-duke
  ['flash', .3, 'bath'],       // a 9-frame FLASH of clip 12's peek: the giggling face at the window
  ['look', 2.4, 'street'],     // Caspian looks at him for a long moment
  ['wave', 4.0, 'street'],     // ARM G1: the wave; ep4-ca-bath
  ['scurry', 3.0, 'street'],   // the duke's relief, and the scurry off
  ['grin', 2.6, 'street'],     // Tusker-Khan's grin
];
export const SHOTS = sequence(0, parts.map(([name, len, scene]) => ({ name, scene, frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  // the troop's own clock (path time 0 = the lead at x 58, the right edge of the first shot); the second shot replays the tunnel from path time U0
  U0: 1.15, THROUGH_AT: 0,
  DRAG0: S.drag, ARRIVE: S.drag + 2.75, REL: S.drag + 3.05,    // they leave the doorway; they are at the mark; Tusker lets go
  LINE: S.fear + .45,                                          // ep4-cairn-duke
  FLASH: S.flash,
  LOOK: S.look + .2,
  LINE2: S.wave + .35,                                         // ep4-ca-bath; the wave begins on "Go home"
  WAVE: S.wave + .3,
  RUN0: S.scurry + .55,                                        // the relief, then he bolts
  GRIN: S.grin + .5,
};
export const LINES = [
  { id: 'ep4-cairn-duke', who: 'cairnholdDuke', face: 'duke', start: E.LINE, en: 'I\u2014I only wanted to see the ribs!', zh: '我、我只是想看看肋骨而已！' },
  { id: 'ep4-ca-bath', who: 'caspian', face: 'caspian', start: E.LINE2, en: 'Go home, Duke. Take a bath.', zh: '回去吧，曹伯。好好洗个澡。' },
];
