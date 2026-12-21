import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route, timed } from '../../../cineGait.js';
import { framedShot, pushIn, shotKind, truck } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { placeAt3 } from '../sets.js';
import { propped } from './clip26/sickroom.js';
import { makeSets, STACK, BRICK, HINGE, OPEN } from './clip32/sets.js';
import { E, END, FPS, FRAMES, LINES, MEN_PLAN, S, SHOTS, SIM, simOf, PUT_END, LINE_X, STOPX, WALL_DONE } from './clip32/timeline.js';
import { MIX, makeSound } from './clip32/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 32 (VI.2, "The Wall Across the Door"; PLAN row 28; R48; R28), the speed process, 2026-12-17: two years on, the old man in his bed, his sons heard (never seen) in the courtyard; Yorick, Slythe and Kaelen in a line
// outside the open door drop their smiles; they shut the oak door and brick up the doorway. Every moment is its skill's, and every shot is marked (clip32/ANNOTATED_STORY.md, `Mark` column):
// the three stand as clip 1's line again (BODY S1), each face lifts a brow and then sets (FACIAL S2, each in turn), the bricks are lifted and set down as arm-acting's pickUp / putDown (G6-G7: both arms, the carry
// [.02, -.5, .5]), the door is shut by Kaelen's one pushing hand (arm-acting's point with its jab; the story names it), the old man is seen from the three's side only in one close-up and otherwise as the eyes the camera
// is (CAMERA S1 `watch`: from the bed through the door), the light is cinematic-look's natural over clip 1's siege night with its two torches (N5). Clip 1's chambers, bricks and figures, imported and never edited.
const sets = await makeSets();
const { stage, scene, at, F } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const EAST = -PI / 2, WEST = PI / 2, SOUTH = PI, NORTH = 0;
const P = (x, y, z) => V(...at(x, y, z));
const W2 = (x, z) => placeAt3('chambers', x, z);
const M = (x, z, yaw, y = F) => { const [wx, wz] = W2(x, z); return { x: wx, z: wz, yaw, y }; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const headingOf = (dx, dz) => Math.atan2(-dx, -dz);

// ================================================================== the cast (cast.html's figures, made by the same calls)
const [haldor, yorick, slythe, kaelen] = await Promise.all([K.makeFigure('haldorOld', { name: 'haldor' }), K.makeFigure('yorick', { name: 'yorick' }), K.makeFigure('slythe', { name: 'slythe' }), K.makeFigure('kaelen', { name: 'kaelen' })]);
for (const f of [haldor, yorick, slythe, kaelen]) K.robeWalking(f);
if (slythe.props?.key) slythe.props.key.visible = false;              // (the palace key is his on cast.html; both his hands carry a brick here)
const cast = [haldor, yorick, slythe, kaelen];
const story = { id: 'broken-blocks-3-clip32', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Wall Across the Door', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.line + 1.5, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .04, spine: .04, headPitch: .02 });
const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
const CARRY = [.02, -.5, .5];                                          // (armActingMoves.js: where a hand carries a thing)

// ================================================================== Haldor: propped on his pillows in the red bed, his face to the door (clip 26's sickroom helper `propped`, the bed's mirror: head to the west wall)
const HB = { ...M(-18.35, 1.5, EAST), y: F + .5625 };
const idleH = live(71, REST, .03);
const DOOR_LOOK = () => P(-6, F + 1.4, -1.5);
function haldorAct(t) {
  const q = idleH(t), br = .012 * Math.sin(t * 1.7);
  act(haldor, HB, t, { ...REST, ...q, ...propped(haldor), headPitch: (q.headPitch ?? .02) + .05, lean: -.22 + br, y: HB.y });
}

// ================================================================== the door: Kaelen's one hand on the leaf, then the leaf turns shut (0.8 s), the thud
const DOOR_ANGLE = t => t < E.PUSH ? OPEN : t >= E.SHUT ? 0 : OPEN * (1 - T.MathUtils.smootherstep(t, E.PUSH, E.SHUT));
const dirLeaf = a => [Math.sin(a), Math.cos(a)];
const PUSH_C = (() => { const [dx, dz] = dirLeaf(OPEN), s = .8, n = [dz, -dx]; return P(HINGE[0] + dx * s + n[0] * .11, F + 1.05, HINGE[1] + dz * s + n[1] * .11); })();   // the leaf's north face, 0.8 along, waist high

// ================================================================== the three: in a line before the open door, then the job (clip 1's P.2 four times): to the stack, a brick in both arms, up the lane, down on a knee, the brick set, back
const FIG = { kaelen, yorick, slythe };
const MEN = MEN_PLAN.map((m, i) => ({ ...m, fig: FIG[m.id], i }));
const KNEEL_K = [.9, .5, .12, 0], PUT_LEAN = [.3, .2, .12, .1];
const KNEEL_POSE = fig => A.posesFor(fig).kneelBeside;
const spotOf = (m, j) => { const [sx, sz] = [-4.75, -1.0 - .5 * (2 - m.i)]; return { x: sx, z: sz, y: F + BRICK / 2 + j * BRICK }; };   // (ROW: kaelen z -2.0, yorick z -1.5, slythe z -1.0)
for (const m of MEN) {
  m.idle = live(81 + m.i, REST, .04);
  m.pm = G.perform(m.fig);
}
// Kaelen's push: he steps from the line to where his left hand meets the leaf, the jab, back into the line (the stand found, as clip 1's knock: the shoulder to the contact at 0.93 of the arm)
const pushStand = (() => {
  const m = MEN[0], len = G.armDims(kaelen).R * kaelen.baseScale, sp = W2(...m.spot0), c = PUSH_C;
  const ux = sp[0] - c.x, uz = sp[1] - c.z, un = Math.hypot(ux, uz); let r = .8, w = null;
  for (let i = 0; i < 9; i++) {
    w = { x: c.x + ux / un * r, z: c.z + uz / un * r, yaw: headingOf(c.x - (c.x + ux / un * r), c.z - (c.z + uz / un * r)), y: F };
    act(kaelen, w, E.PUSH, { ...REST, y: F }); kaelen.updateMatrixWorld(true);
    const sh = kaelen.armL.getWorldPosition(V(0, 0, 0)), d = sh.distanceTo(c);
    if (Math.abs(d - .93 * len) < .008) break; r += (d - .93 * len) * .9;
  }
  const sh = kaelen.armL.getWorldPosition(V(0, 0, 0)), ext = clamp(sh.distanceTo(c) / len, .55, .997);
  return { ...w, ext };
})();
{
  const m = MEN[0], TEMPO = 1.0, CONTACT = 29;                          // (point's jab touches at frame 29 for hold 20)
  m.push = m.pm.add(E.PUSH - CONTACT * TEMPO / FPS, G.point(kaelen, { side: 'L', at: PUSH_C, jab: true, hold: 20, extend: pushStand.ext, lean: .04, tempo: TEMPO }));
}
const FINAL = { kaelen: [-3.1, -2.9], yorick: [-3.6, -1.5], slythe: [-4.1, -.1] };      // (a diagonal before the wall: 0.5 m across and 1.4 m along between neighbours, so a lens from the corridor's south end sees the three apart)
for (const m of MEN) {
  const [x0, z0] = W2(...m.spot0), keys = [[0, x0, z0, { yaw: WEST }]];
  if (m.i === 0) {
    const dist = Math.hypot(pushStand.x - x0, pushStand.z - z0), a = E.PUSH - 1.3, b = a + Math.max(.5, dist / .9), c = E.PUSH + .5, d = c + Math.max(.5, dist / .9);      // (a step at a walking pace: 0.9 m/s, never a slow slide)
    keys.push([a, x0, z0, { yaw: WEST }], ...timed(a, b, [[x0, z0], [pushStand.x, pushStand.z]], { yaw: pushStand.yaw }).slice(1), [c, pushStand.x, pushStand.z, { yaw: pushStand.yaw }], ...timed(c, d, [[pushStand.x, pushStand.z], [x0, z0]], { yaw: WEST }).slice(1));
  }
  for (const tr of m.trips) {
    keys.push(...timed(tr.toStack, tr.pick, tr.back.map(p => W2(...p)), { yaw: SOUTH }), ...timed(tr.walk0, tr.arrive, tr.out.map(p => W2(...p)), { yaw: tr.yaw }));
    keys.push([tr.end, ...W2(...tr.stop), { yaw: tr.yaw }]);
  }
  { const last = m.trips.at(-1), [fx, fz] = FINAL[m.id], dist = Math.hypot(fx - last.stop[0], fz - m.z), t0 = WALL_DONE + .45;      // the last steps, after the last brick: each steps to his place for the line before the wall (staggered 0.5 m across the corridor, 1.4 m along it), at a walking pace
    keys.push([t0, ...W2(last.stop[0], m.z), { yaw: WEST }], ...timed(t0, t0 + Math.max(.5, dist / .9), [W2(last.stop[0], m.z), W2(fx, fz)], { yaw: WEST }).slice(1)); }
  keys.sort((p, q) => p[0] - q[0]);
  const ok = keys.filter((k, i) => i === 0 || k[0] > keys[i - 1][0] + 1e-6);
  m.route = route(ok, { leg: m.fig });
  for (const tr of m.trips) {
    const j = tr.j, [bx, bz] = [tr.x0, STACK.z[0]], by = tr.y;
    tr.brick = sets.bricks.get(`${bx}:${bz}:${by}`); tr.brick.userData.home = tr.brick.position.clone();
    const hR = P(bx - .27, F + by + .02, bz - .06), hL = P(bx + .27, F + by + .02, bz - .06);          // (facing south, his right is west)
    tr.pickR = m.pm.add(tr.pick, G.pickUp(m.fig, { side: 'R', at: hR, lean: j < 2 ? .1 : .3, carry: CARRY }));
    tr.pickL = m.pm.add(tr.pick, G.pickUp(m.fig, { side: 'L', at: hL, lean: j < 2 ? .1 : .3, carry: CARRY }));
    const sp = spotOf(m, j), ry = sp.y;
    const spotR = P(sp.x + .03, ry + .04, sp.z - .27), spotL = P(sp.x + .03, ry + .04, sp.z + .27);   // (facing west, his right is north)
    tr.putR = m.pm.add(tr.arrive, G.putDown(m.fig, { side: 'R', at: spotR, from: { arm: CARRY }, lean: PUT_LEAN[j] }));
    tr.putL = m.pm.add(tr.arrive, G.putDown(m.fig, { side: 'L', at: spotL, from: { arm: CARRY }, lean: PUT_LEAN[j] }));
    tr.spotP = P(sp.x, ry, sp.z);
  }
  m.stand = M(...FINAL[m.id], WEST);
}
function menAct(m, st) {
  const w = m.route(st);
  let k = 0;
  for (const tr of m.trips) k = Math.max(k, KNEEL_K[tr.j] * smooth(tr.arrive - .2, tr.arrive + .5, st) * (1 - smooth(tr.down + .15, tr.down + .75, st)));
  const base = k > .002 ? A.blendPose(REST, KNEEL_POSE(m.fig), k, m.fig) : m.idle(st);
  const q = m.pm.pose(st, { ...w, y: F }, { ...base, y: F });
  act(m.fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y: F }, st, q);
}
function bricksAt(st) {
  for (const m of MEN) for (const tr of m.trips) {
    const b = tr.brick;
    if (st < tr.grab + .02) { b.position.copy(tr.brick.userData.home); continue; }
    if (st < tr.down) {
      const mid = handOf(m.fig, 'R').lerp(handOf(m.fig, 'L'), .5); mid.y -= .02;
      b.position.copy(mid).lerp(tr.spotP, smooth(tr.down - .3, tr.down, st) * smooth(tr.arrive, tr.down, st)); continue;
    }
    b.position.copy(tr.spotP);
  }
}
function pose(name, t) { const st = simOf(name, t); sets.update?.(t); haldorAct(t); for (const m of MEN) menAct(m, st); bricksAt(st); sets.setDoor(DOOR_ANGLE(t)); }

// ================================================================== faces (facial-acting S2: an open smile, then the brow lifts, then the face sets, each man in his turn; the speakers' own beats)
const actors = { haldor, yorick, slythe, kaelen };
const BROW = { lidU: .12, browY: .35, browAsym: .6, browTilt: -4 };                    // the face before the scowl (FACIAL_ACTING: a cocked brow, a half-lidded eye)
const SET = { lidU: .24, lidL: .2, browY: -.5, browTilt: 15, smile: -.35, mouthW: 1.7, headPitch: -.06, stare: 1 };       // the scowl, flat and hard: the brows drop into a V, the lids squint, the mouth a straight line
const LINE_LOOK = () => P(-7.0, F + 1.1, 1.2);                                     // into the room, toward the bed
const turns = [['kaelen', S.line + .6], ['yorick', S.line + 1.5], ['slythe', S.line + 2.4]];
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { haldor: 'pain', yorick: 'smile', slythe: 'smile', kaelen: 'smile' },
  beats: [
    { who: 'haldor', t: .2, emotion: 'pain', amount: .3, look: DOOR_LOOK },
    { who: 'haldor', t: S.listen + .3, emotion: 'grief', amount: .55, look: () => P(-18.0, F + 1.6, 4.0) },
    { who: 'haldor', t: E.PUSH, emotion: 'alarm', amount: .5, look: DOOR_LOOK },
    { who: 'haldor', t: E.SHUT, emotion: 'grief', amount: .8, look: DOOR_LOOK },
    ...['kaelen', 'yorick', 'slythe'].map((n, i) => ({ who: n, t: .3 + .1 * i, emotion: 'smile', amount: .6 - .05 * i, look: LINE_LOOK })),
    ...turns.flatMap(([n, t0]) => [{ who: n, t: t0 - .5, emotion: 'smile', amount: .75, look: LINE_LOOK }, { who: n, t: t0, emotion: BROW, amount: 1, look: LINE_LOOK }, { who: n, t: t0 + .55, emotion: SET, amount: 1, look: LINE_LOOK }]),
    { who: 'kaelen', t: E.PUSH - 1.0, emotion: SET, amount: 1, look: () => PUSH_C },
    ...['kaelen', 'yorick', 'slythe'].map((n, i) => ({ who: n, t: E.GO + .2 + .2 * i, emotion: SET, amount: .9, look: () => P(-3.0, F + 1.0, 2.2) })),
    ...['kaelen', 'yorick', 'slythe'].map((n, i) => ({ who: n, t: S.set + .2 + .1 * i, emotion: SET, amount: .85, look: () => P(-4.75, F + .5, -1.0 - .5 * (2 - i)) })),
    ...['kaelen', 'yorick', 'slythe'].map((n, i) => ({ who: n, t: S.wall2 + .1 * i, emotion: SET, amount: .85, look: () => P(-4.75, F + 1.1, -1.0 - .5 * (2 - i)) })),
  ],
  lines: LINES.map(l => l.id === 'ep3-betray1' ? { ...l, emotion: 'resolve', amount: .4, after: 'contempt' } : l.id === 'ep3-betray2' ? { ...l, emotion: 'contempt', amount: .4, after: 'contempt' } : l.who === 'haldor' ? { ...l, emotion: 'grief', amount: .55, after: 'grief' } : { ...l, emotion: 'resolve', amount: .35, after: 'contempt' }) });
const ALL3 = ['kaelen', 'yorick', 'slythe'];
const FACES = { bed: ['haldor', ...ALL3], listen: ['haldor'], line: ALL3, yorick: ALL3, watch: ['haldor', ...ALL3], push: ALL3, watchB: ['haldor', ...ALL3], carry: ALL3, set: ALL3, slythe: ALL3, wall2: ALL3, wall3: ALL3, done: [] };
const ROLL_MAX = 10 * PI / 180, _hr = new T.Vector3(), _hq = new T.Quaternion();
const eyeRoll = h => { _hr.set(1, 0, 0).applyQuaternion(h.getWorldQuaternion(_hq)); return Math.asin(Math.max(-1, Math.min(1, _hr.y))); };
function holdRoll(h) { for (let i = 0; i < 3; i++) { const r = eyeRoll(h), over = r - Math.max(-ROLL_MAX, Math.min(ROLL_MAX, r)); if (Math.abs(over) < .003) return; const z0 = h.rotation.z; h.rotation.z = z0 - over; if (Math.abs(eyeRoll(h)) > Math.abs(r)) h.rotation.z = z0 + over; } }
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); for (const n of on) if (actors[n].head) holdRoll(actors[n].head); }

// ================================================================== the scene, shot by shot
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const scene_ = () => t => { const n = shotAt(t).name; pose(n, t); applyFaces(t, FACES[n] ?? []); };
const directors = { chambers: scene_() };

// ================================================================== the lenses (camera-shots' own calls: framedShot with a shotKind, pushIn on every hold; the POV and the corridor's are fixed lenses with their numbers named)
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); pose(shotAt(t).name, t); } return c(t, k); }; };
const LENSES = [];
const framed = (what, shot, subject, keys, { rate = .05, arc = 0, ease = true } = {}) => lazy(() => {
  const c = framedShot({ pose: t => pose(shot, t), subject, keys, ease });
  LENSES.push({ what, keys: c.keys.map(q => ({ t: +q.of.toFixed(2), pos: q.c.pos.toArray().map(v => +v.toFixed(2)), size: +q.c.fit.size.toFixed(2), dist: +q.c.fit.dist.toFixed(2), short: q.c.fit.short })) });
  console.info('clip32 lens', what, JSON.stringify(LENSES.at(-1).keys));
  return pushIn(c, { from: S[shot], rate, arc });
});
const fixed = (shot, pos, look, fov, rate = .012) => pushIn(() => ({ pos, look, fov }), { from: S[shot], rate });
const CAMS = {
  // bed: CAMERA S1 `watch`: from the bed, the old man's eyes, through the open door: the torchlit corridor, a man's shape in the doorway; the courtyard's swords far off (R28: heard, never seen)
  bed: fixed('bed', P(-17.45, F + 1.5, .5), P(-6.0, F + 1.2, -1.35), 30, .03),
  // listen: his face from the door's side: the old man hearing his sons (CAMERA S22's slow close-up)
  listen: framed('listen', 'listen', haldor, [{ t: S.listen + .5, ...shotKind('closeUp'), size: 1.1, height: 'eye', fov: 30, side: -48 }], { rate: .06 }),
  // line: from the doorway's own cell, the three in a line before it, smiling, then each brow, each scowl (BODY S1 / FACE S2)
  line: fixed('line', P(-5.2, F + 1.5, -1.5), P(LINE_X, F + 1.5, -1.5), 50, .015),
  // yorick: his face, low and level, as he says it
  yorick: fixed('yorick', P(-5.2, F + 1.65, -1.2), P(LINE_X, F + 1.7, -1.5), 38, .02),
  // watch: the bed again: the door pushed shut, the strip of torchlight narrowing to nothing
  watch: fixed('watch', P(-17.3, F + 1.45, .35), P(-6.0, F + 1.1, -1.4), 32, .012),
  // push (B-17, 2026-12-20): from the corridor's north end, Kaelen's left hand on the leaf's north face and the leaf swinging shut under it
  push: fixed('push', P(-2.5, F + 1.6, -5.3), P(-4.9, F + 1.25, -1.9), 38, .012),
  watchB: fixed('watchB', P(-17.3, F + 1.45, .35), P(-6.0, F + 1.1, -1.4), 32, .012),
  // carry: from the corridor's south end over the stack: the three lift a brick each, in both arms, and turn up the lane
  carry: fixed('carry', P(-2.75, F + 1.95, 4.7), P(-2.75, F + 1.6, 1.2), 46, .012),     // (look 1: level with the work, the three at the stack over the bricks, BODY S1's line: the high lens made them small)
  // set: from the doorway's cell, over the first row: the three kneeling, the bricks coming down
  set: fixed('set', P(-5.2, F + 1.45, -1.5), P(-4.0, F + 1.2, -1.5), 64, .006),
  // slythe: his face and the brick going into the wall, from the south
  slythe: fixed('slythe', P(-4.65, F + 1.7, -3.9), P(-4.15, F + 1.4, -.9), 44, .01),      // (look 1: from the south, past Yorick, Slythe in profile at the wall)
  wall2: fixed('wall2', P(-3.0, F + 2.0, 4.6), P(-4.2, F + 1.0, -1.3), 40, .01),     // (look 1: along the wall from the south: the three kneeling in a row, the wall rising at the left)
  wall3: fixed('wall3', P(-2.2, F + 1.7, -6.6), P(-4.3, F + 1.0, -1.3), 40, .01),    // (the same from the north end)
  done: truck(fixed('done', P(-2.4, F + 1.6, 2.6), P(-3.7, F + 1.15, -1.5), 40, 0), { from: S.done, across: .12 }),      // CAMERA S2 `line`: from the corridor's south end, a dolly of .3 m/s across the three in their V before the bricked doorway (the corridor is two metres wide: a lens along it stacks them, so they stand staggered)
};
const THREE = [kaelen, yorick, slythe];
const shots = SHOTS.map(shot => ({ ...shot, cam: CAMS[shot.name] }));
// ---- the light: cinematic-look's natural over the siege night, each close shot naming its subject
const SUBJECT = { bed: yorick, listen: haldor, line: THREE, yorick: yorick, watch: THREE, push: kaelen, watchB: THREE, carry: THREE, set: THREE, slythe: slythe, wall2: THREE, wall3: THREE, done: THREE };
const CLOSE = ['listen', 'yorick', 'slythe'];
const litShots = sets.night.rig.shots(shots.map(sh => ({ ...sh, look: sets.night.look({ subject: SUBJECT[sh.name], close: CLOSE.includes(sh.name) }) })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 3201, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t), directors, soundtrack, wavBase64, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, haldor, yorick, slythe, kaelen, MEN, LENSES, SIM, pushStand, PUSH_C, pose } });
