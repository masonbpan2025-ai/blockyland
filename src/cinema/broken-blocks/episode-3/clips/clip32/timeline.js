import { sequence } from '../../../../cineShots.js';

// Clip 32 (VI.2, "The Wall Across the Door", PLAN row 28, R48), the speed process, 2026-12-17: the shots, the times of what happens, the lines.
// What the film shows is a montage of one long job: the film's clock (t) runs the faces, the door, the voices and the sound; the men's walking and the bricks run on a SIM clock that a cut may skip ahead
// (`simStart` below: the first row is shown in real time, the later courses are shown at their own moment, each cut on a hard cut, no fade).
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the takes' lengths (public/cinema-broken-e3/audio/manifest.json): ep3-betray1 8.108, ep3-betray2 6.52
export const TAKE = { betray1: 8.108, betray2: 6.52 };
const parts = [
  ['bed', 3.8], ['listen', 2.6],                       // the POV from the bed, through the open door (CAM S1 watch); the old man hears the courtyard (R28: heard, never seen)
  ['line', 4.0], ['yorick', 4.6], ['watch', .9], ['push', 2.2], ['watchB', .9],      // (B-17 sweep, 2026-12-20: `watch` is split: the bed's view, then the corridor's view of Kaelen's hand on the leaf, then the bed's view of the shut door; the times of E are unchanged)
       // the three in a line drop their smiles (BODY S1, FACE S2); Yorick's line; the door shut on him (from the bed again)
  ['carry', 5.4], ['set', 4.4], ['slythe', 3.6],       // the bricks lifted and carried (ARM G6); the first row set (G7); Slythe's line over his brick
  ['wall2', 3.4], ['wall3', 3.4], ['done', 4.4],       // the courses go up, a cut a course; the doorway bricked, the three in a line before it
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'chambers', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const LEN = Object.fromEntries(parts);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));

// what happens, in film time
export const E = {
  VOICE_HS: S.listen + .1,              // ha-swords (5.06 s; B-16, 2026-12-20): "My sons" .29-.54; "why do I hear swords?" 1.19-4.92
  VOICE_KC: S.wall2 + .3,               // ka-course (3.63 s): "Another course, quickly now." .29-1.56; "Before the guards come asking." 2.06-3.40
  LINE1: S.yorick + .3,                 // ep3-betray1 (Yorick, 8.108 s): runs under the door's shutting, ends as the bricks begin
  PUSH: S.watch + 1.5,                  // Kaelen's hand meets the leaf
  SHUT: S.watch + 1.5 + .8,             // the leaf meets its jamb (the thud)
  GO: S.watch + 1.5 + .8 + .7,          // the three turn from the door to the stack
  LINE2: S.set + 1.0,                   // ep3-betray2 (Slythe, 6.52 s): "Nobody in. Nobody out." as the first row goes down
};
export const LINES = [
  { id: 'ha-swords', who: 'haldor', face: 'haldor', start: E.VOICE_HS, en: 'My sons... why do I hear swords?', zh: '我的儿子们……为何我听见刀剑声？',
    parts: [{ at: .29, en: 'My sons...', zh: '我的儿子们……' }, { at: 1.19, en: 'why do I hear swords?', zh: '为何我听见刀剑声？' }] },
  { id: 'ka-course', who: 'kaelen', face: 'kaelen', start: E.VOICE_KC, en: 'Another course, quickly now. Before the guards come asking.', zh: '再砌一层，快些，趁守卫还没来问。',
    parts: [{ at: .29, en: 'Another course, quickly now.', zh: '再砌一层，快些。' }, { at: 2.06, en: 'Before the guards come asking.', zh: '趁守卫还没来问。' }] },
  { id: 'ep3-betray1', who: 'yorick', face: 'yorick', start: E.LINE1, en: 'No food for the old man. Let his sons fight over the crown while we pick the next duke.', zh: '断了老头子的粮。让公子们自己去抢王冠，下一任齐君由咱们说了算。',
    parts: [{ at: 0, en: 'No food for the old man.', zh: '断了老头子的粮。' }, { at: 2.4, en: 'Let his sons fight over the crown', zh: '让公子们自己去抢王冠，' }, { at: 5.3, en: 'while we pick the next duke.', zh: '下一任齐君由咱们说了算。' }] },
  { id: 'ep3-betray2', who: 'slythe', face: 'slythe', start: E.LINE2, en: 'Nobody in. Nobody out. Even a Hegemon can\u2019t argue with a brick wall.', zh: '只进不出。就算是天下第一霸主，也拗不过一堵砖墙。',
    parts: [{ at: 0, en: 'Nobody in. Nobody out.', zh: '只进不出。' }, { at: 2.3, en: 'Even a Hegemon can\u2019t argue with a brick wall.', zh: '就算是天下第一霸主，也拗不过一堵砖墙。' }] },
];

// the three's job (clip 1's P.2 again, and then again three times): from the line before the door to the stack, a brick in both arms (arm-acting's pickUp, 32 frames), back up the lane (1.0 m/s, in single file at x -3.4),
// down on a knee at the doorway, the brick set (putDown: down 15 frames in), up, back down the lane for the next. The last trip does not come back: they stand before the wall.
export const Z0 = 1.45, PICK_END = 32 / FPS, WALK_V = 1.0, PUT_DOWN = 15 / FPS, PUT_END = 32 / FPS, GRAB = 20 / FPS;
export const COURSES = 4;
export const LINE_X = -3.3;                     // the line before the door (standing, 1.12 m apart: at 0.95 their arms were 10 cm in one another)
export const STOPX = [-3.8, -3.9, -4.1, -4.1], STACKZ = [Z0, Z0, Z0 + .2, Z0 + .2];     // where each course's man stops at the wall (x), and stands at the stack (z): the higher courses nearer, the lower layer of the stack with the body bowed
const plen = pts => pts.slice(1).reduce((a, p, k) => a + Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]), 0);
const MEN0 = [
  { id: 'kaelen', x0: -3.75, via: [[-3.4, .9], [-3.4, -2.1]], z: -2.62 },
  { id: 'yorick', x0: -2.75, via: [[-3.4, .4], [-3.4, -1.15]], z: -1.5 },
  { id: 'slythe', x0: -1.75, via: [[-2.5, .7], [-3.4, -.2]], z: -.38 },
];
// each course: the three arrive at the wall one after another (Kaelen, Yorick, Slythe: the delays below), whoever is early waits at the stack (the pick is timed backwards from the arrival)
const DELAY = [[0, 1.4, 2.8], [0, 1.5, 3.0], [0, 1.5, 3.0], [0, 1.5, 3.0]];
export const MEN_PLAN = MEN0.map(m => ({ ...m, spot0: [LINE_X, m.z], trips: [] }));
{
  const prevEnd = MEN_PLAN.map(() => E.GO), prevStop = MEN_PLAN.map(m => [LINE_X, m.z]);
  for (let j = 0; j < COURSES; j++) {
    const legs = MEN_PLAN.map((m, i) => {
      const x0 = m.x0 + (j % 2) * .5, stack = [x0, STACKZ[j]], stop = [STOPX[j], m.z];
      const back = [prevStop[i], ...(m.id === 'slythe' ? [[-2.45, -.1], [-1.95, .9]] : [...m.via].reverse().map(p => [p[0] + 1.2, p[1]])), stack], out = [stack, ...m.via, stop];   // (Slythe, nearest the stack, goes out south-east: Kaelen's lane north is x -3.4 and he crossed it arm to arm)
      const need = plen(back) / WALK_V + PICK_END + plen(out) / WALK_V;                 // (from leaving to arriving)
      return { x0, stack, stop, back, out, need };
    });
    const base = Math.max(...legs.map((l, i) => prevEnd[i] + l.need - DELAY[j][i]));
    MEN_PLAN.forEach((m, i) => {
      const l = legs[i], arrive = base + DELAY[j][i], walk0 = arrive - plen(l.out) / WALK_V, pick = walk0 - PICK_END, toStack = pick - plen(l.back) / WALK_V;      // (whoever is early waits where he stands, not at the stack)
      const ROWZ = -1.0 - .5 * (2 - i), yaw = Math.atan2(-(-4.75 - l.stop[0]), -(ROWZ - l.stop[1]));       // he faces his own brick's place
      m.trips.push({ j, yaw, x0: l.x0, back: l.back, out: l.out, stack: l.stack, stop: l.stop, toStack, pick, grab: pick + GRAB, walk0, arrive, down: arrive + PUT_DOWN, end: arrive + PUT_END, y: j < 2 ? 1.25 : .75 });
      prevEnd[i] = arrive + PUT_END; prevStop[i] = l.stop;
    });
  }
}
// the last put of the wall
export const WALL_DONE = Math.max(...MEN_PLAN.map(m => m.trips.at(-1).end));
/** The sim clock's start for each shot: the film's clock until the door is shut, then the shot's own moment of the job (a hard cut each time). */
const tripOf = (id, j) => MEN_PLAN.find(m => m.id === id).trips[j];
export const SIM = {
  carry: tripOf('kaelen', 0).pick - .15,
  set: tripOf('kaelen', 0).arrive - .8,
  slythe: tripOf('slythe', 1).arrive - .9,
  wall2: tripOf('yorick', 2).arrive - 1.0,
  wall3: tripOf('yorick', 3).arrive - 1.0,
  done: WALL_DONE + .4,
};
export const simOf = (name, t) => (name in SIM ? SIM[name] + (t - S[name]) : t);

LINES.sort((a, b) => a.start - b.start);      // (time order, B-16 additions 2026-12-20)
