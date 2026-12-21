import { sequence } from '../../../../cineShots.js';

// Clip 1 (P.1-P.2, the cold open, then the title), the speed process, 2026-12-14: the shots, the times of what happens, the line.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the take's length (public/cinema-broken-e3/audio/manifest.json): ep3-open 8.007
export const TAKE = { open: 8.007 };
const parts = [
  ['bed', 3.0], ['walk', 4.2], ['face', 3.0], ['door', 4.4],      // P.1: the old man up beside the bed; the walk across the room; his face in the moonlight; the door and the knees
  ['line1', 4.4], ['line2', 4.2],                                 // ep3-open: the fist on the oak; his face
  ['corr', 2.0], ['carry', 4.2], ['set', 3.0],                    // P.2: the three at the stack in the torchlit corridor; the bricks carried; the first row set
  ['title', 4.4],                                                 // the title card over black
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'chambers', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));

// what happens, in film time
export const E = {
  WALK: 1.0,                         // Haldor leaves the bedside, slowly
  ARRIVE: 12.8,                      // he is at the door
  KNEEL: 12.9,                       // ARCH S8's fallForward: down on both knees against the oak (1.7 s)
  LINE: S.line1 + .3,                // ep3-open (8.007 s)
  KNOCK1: S.line1 + .3 + 1.55,       // the fist's contact, after "Water..."
  KNOCK2: S.line1 + .3 + 4.9,        // after "bring me water..."
  PICK: S.corr + .7,                 // Kaelen's hands reach for his brick (Yorick 1.2 s, Slythe 2.4 s after)
  SET: S.set - .1,                   // Kaelen's brick comes down on the first row
  TITLE: S.title + .2,               // the card fades in
};
export const LINES = [
  { id: 'ep3-open', who: 'haldor', face: 'haldor', start: E.LINE, en: 'Water... someone... bring me water... Yorick? Slythe?', zh: '水……来人……给寡人一点水……易牙？竖刁？',
    parts: [{ at: 0, en: 'Water... someone...', zh: '水……来人……' }, { at: 3.1, en: 'bring me water...', zh: '给寡人一点水……' }, { at: 5.3, en: 'Yorick? Slythe?', zh: '易牙？竖刁？' }] },
];

// the three at the stack (P.2): each takes a brick in both arms (arm-acting's pickUp, 32 frames), walks to the door (1.0 m/s, in single file up the lane at x -3.4), and sets it (putDown: the brick is down 15 frames in).
// The walk's length is the path's, so the arrival and the set follow from the pick (Kaelen first, then Yorick, then Slythe).
export const Z0 = 1.45, PICK_END = 32 / FPS, WALK_V = 1.0, PUT_DOWN = 15 / FPS, PUT_END = 32 / FPS;
export const MEN_PLAN = [
  { id: 'kaelen', x0: -3.75, pick: E.PICK, via: [[-3.4, .9], [-3.4, -2.1]], stop: [-3.95, -2.45] },
  { id: 'yorick', x0: -2.75, pick: E.PICK + 1.2, via: [[-3.4, .4], [-3.4, -1.15]], stop: [-3.95, -1.5] },
  { id: 'slythe', x0: -1.75, pick: E.PICK + 2.4, via: [[-2.5, .7], [-3.4, -.2]], stop: [-3.95, -.55] },
].map(m => {
  const pts = [[m.x0, Z0], ...m.via, m.stop], len = pts.slice(1).reduce((a, p, k) => a + Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]), 0);
  const walk0 = m.pick + PICK_END, arrive = walk0 + len / WALK_V;
  return { ...m, len, grab: m.pick + 20 / FPS, walk0, arrive, down: arrive + PUT_DOWN, end: arrive + PUT_END };
});
