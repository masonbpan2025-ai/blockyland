import * as T from 'three';
import * as A from '../../../../cineActing.js';
import * as SF from '../../../../cineSwordFight.js';
import * as R from '../../../../cineRide.js';
import { hitStop, impactCam } from '../../../../cineCamera.js';
import { route } from '../../../../cineGait.js';
import { lowestBody } from '../../../../skillTests/bodyGround.js';

// Clip 22's charge: HORSE S12 (horseRidingMoves.js Act VIII, `line5` to `held5`, HORSE:324-445 and its lenses :583-599) as the test has it, on East-Hollow's square.
// A line of six of the Horde's raiders with boards; Jin's riders come through it in lanes laid between them (cineRide.passLane: each man his own room, 0.6 m, clear of a
// horse's half-lane): the captain's lane beside the man he cuts down, a trooper's beside the man his horse's shoulder bowls over, a second trooper's between them, and two
// more round the line's ends (the many: the test's archer's lane is not used, Jin's riders carry swords). The cut is solved on the posed figures (the blade's last tenth at
// the top of the man's head, the man put where it falls, 3-7 cm in him); a struck man drops where he stands (A.collapse), a bowled man is thrown (SF.knockdown); both stay down.
// Four more raiders stand behind the line, out of every lane: they give way, each his own way, and two are by the captain when he pulls up and rears.
// Everything is in world coordinates; the times come from clip22/timeline.js (E.CUT is the test's TC8, E.BOWL its TB8).
const PI = Math.PI, FPS = 30, F = 1 / FPS, WEST = PI / 2, EAST = -PI / 2;
const v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, smooth = (a, b, x) => ease((x - a) / (b - a));
const frameAt = t => Math.round(t * FPS) / FPS;
const _box = new T.Box3();
const sceneOf = o => { while (o.parent) o = o.parent; return o; };
const fovFor = (height, dist) => 2 * Math.atan(height / 2 / dist) * 180 / PI;

/**
 * makeCharge({ cap, riders: [a, b, c, d], horses: { cap, a, b, c, d }, foot[6], behind[4], pose, GY, O: [ox, oz] (own -> world), LX, LZ0 (own), E, S, LEN (shot lengths), END, CH0 })
 *  -> { at(t), impacts, events, warp, cams, marks, sizes }
 */
export function makeCharge({ cap, riders, horses, foot, behind, pose, GY, O, LX: LXo, LZ0: LZo, E, S, LEN, END, CH0 }) {
  const [ox, oz] = O, LX = LXo + ox, LZ0 = LZo + oz, groundAt = () => GY;
  let now = 0;
  const poser = fig => q => { const { x, z, yaw, ...rest } = q; pose(fig, { x, z, yaw, phase: 0, stride: 0 }, now, rest); };
  const M = { cap: R.createMount(horses.cap, cap, poser(cap)), ...Object.fromEntries(['a', 'b', 'c', 'd'].map((k, i) => [k, R.createMount(horses[k], riders[i], poser(riders[i]))])) };
  const path = (keys, horse, o = {}) => R.ridePath(keys, { groundAt, horse, ...o });
  const run = (t0, x0, z, vx, dur, horse, o) => path([[t0, x0, z], [t0 + dur, x0 + vx * dur, z]], horse, o);
  const ms = m => R.mountMeasure(m.horse, m.rider);
  const impacts = [], events = [];
  const dust = (p, from, to, amount = 1) => events.push(...R.dustEvents(p, { from, to, amount }));
  // ---- blows from the saddle (horseRidingMoves.js cutPoses, cutAt)
  const reach = (fig, base, o) => ({ ...base, ...A.reach(fig, base, { side: 'R', ...o }) });
  const cutPoses = (fig, hit, { lean = .14, twist = .28, tilt = -.1 } = {}) => ({
    carry: reach(fig, { lean: 0 }, { toward: [.45, -.1, .75], extend: .5, blade: [.1, .97, .15] }),
    wind: reach(fig, { lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] }),
    hit: reach(fig, { lean, twist, tilt }, { toward: hit, extend: 1, blade: 'arm' }),
    thru: reach(fig, { lean: lean + .03, twist: twist + .25, tilt: tilt * .6 }, { toward: [hit[0] * .55, hit[1] - .28, -.7], extend: .96, blade: 'arm' }) });
  const cutAt = (fig, C, tc) => s => { const f = (s - tc) * FPS, mix = (a, b, k) => A.blendPose(a, b, k, fig, true);
    return f < -13 ? C.carry : f < -4 ? mix(C.carry, C.wind, ease((f + 13) / 9)) : f < -3 ? C.wind : f <= 0 ? mix(C.wind, C.hit, ((f + 3) / 3) ** 1.4) : f < 5 ? mix(C.hit, C.thru, 1 - (1 - f / 5) ** 2) : f < 26 ? mix(C.thru, C.carry, ease((f - 9) / 16)) : C.carry; };
  // the troopers' swords are carried up as the test's captain carries his (the carry of the kit: blade up, no move the story does not name)
  const CARRY = riders.map(f => cutPoses(f, [.5, -.85, .16]).carry);

  // ---- the lanes (Act VIII's, plus one round each end of the line)
  const ROOM8 = .6, half8 = m => R.passLane(m.horse, m.horse, { riderA: m.rider, riderB: m.rider, room: 0 }) / 2;
  const LZ = [], LANE = {};
  { let z = LZ0; LZ.push(z); z += ROOM8 + half8(M.a); LANE.a = z; z += half8(M.a) + ROOM8; LZ.push(z); z += ROOM8 + half8(M.b); LANE.b = z; z += half8(M.b) + ROOM8; LZ.push(z);
    z += ROOM8 + half8(M.cap); LANE.cap = z; z += half8(M.cap) + ROOM8; LZ.push(z); z += 2.4; LZ.push(z); z += 2.4; LZ.push(z);
    LANE.c = LZ[0] - ROOM8 - half8(M.c) - .8; LANE.d = LZ[5] + ROOM8 + half8(M.d) + .8; }
  const V8 = R.sharedSpeed(Object.values(horses), 'gallop', .3), pY = R.paceOf(horses.cap.size);
  const TC8 = frameAt(E.CUT), T8 = TC8 - 2.467;
  const FOOT = foot.map((f, i) => ({ fig: f, x: LX + .25 * ((i * 3) % 2), z: LZ[i], P: A.posesFor(f) }));
  const STRUCK = 3, BOWLED = 0;
  const TB8 = frameAt(E.BOWL);
  // the paths: the captain's is the test's (to the line at the cut, on 25 m, sliding to a stop and rearing), drawn back at the same speed to the shot that sees them come in
  // (a trooper gallops through at the shared speed and pulls up beyond the line over 2.4 s, each at his own place, clear of the captain's stop)
  function stopRun(z, tLine, xStop, horse, phase) { const x1 = xStop - V8 * 1.2, T1 = tLine + (x1 - LX) / V8;
    return path([[CH0 - .5, LX - V8 * (tLine - CH0 + .5), z], [tLine, LX, z], [T1, x1, z], [T1 + 2.4, xStop, z, { stop: true }], [END + 1, xStop, z]], horse, { phase }); }
  const P8 = {
    cap: path([[CH0 - .5, LX - .2 - V8 * (TC8 - CH0 + .5), LANE.cap], [TC8, LX - .2, LANE.cap], [T8 + 3.6, LX + 13 * pY, LANE.cap], [T8 + 4.7, LX + 22.7 * pY, LANE.cap - 1 * pY], [T8 + 5.45, LX + 25.4 * pY, LANE.cap - 1.6 * pY, { stop: true }], [END + 1, LX + 25.4 * pY, LANE.cap - 1.6 * pY]],
      horses.cap, { skids: [[T8 + 4.75, T8 + 5.45]], rears: [{ at: T8 + 5.55, up: 9, hold: 40, down: 7 }], phase: .3 }),
    // (round 02, M7: the troopers gallop on past the captain's rear and out of the shot, pulling up on the meadow beyond the square (levelled to x 112), never standing in it)
    a: stopRun(LANE.a, TB8 + (LX - FOOT[BOWLED].x + .9 * R.paceOf(horses.a.size)) / V8, LX + 44, horses.a, .62),
    b: stopRun(LANE.b, TC8 - .17, LX + 45, horses.b, .93),
    c: stopRun(LANE.c, TC8 + .55, LX + 43, horses.c, .18),
    d: stopRun(LANE.d, TC8 + .35, LX + 46, horses.d, .47),
  };
  for (const p of Object.values(P8)) dust(p, CH0, S.flee + 1, .9);
  // ---- the cut: down from the captain's saddle onto the man beside his lane (the test's search, unchanged)
  const footMark = i => ({ x: FOOT[i].x, z: FOOT[i].z, yaw: WEST, y: GY });
  const posed = (i, q) => { const r = A.resolve(FOOT[i].fig, footMark(i), q); pose(FOOT[i].fig, r, now, { ...r.q, y: GY }); FOOT[i].fig.updateMatrixWorld(true); };
  let CUT8 = null, contact8 = null, fall8 = null, cutHeight8 = null;
  now = TC8;
  { const headTop = () => { posed(STRUCK, FOOT[STRUCK].P.shieldBrace); return FOOT[STRUCK].fig.head.localToWorld(v(0, .6, 0)).y; };
    const want = headTop() - .05, body = { lean: .2, twist: .3, tilt: -.5 }; cutHeight8 = want - GY;
    let out = [.5, -.85, .16];
    for (let n = 0; n < 8; n++) { CUT8 = cutPoses(cap, out, body); M.cap.ride(P8.cap.at(TC8), { hands: 'left', path: P8.cap, extra: CUT8.hit }); cap.updateMatrixWorld(true);
      const at = cap.props.weapon.localToWorld(v(0, cap.props.tip.position.y * .9, 0)), err = at.y - want; if (Math.abs(err) < .03) break; out = [out[0], out[1] - err / 1.6, out[2]]; }
    M.cap.ride(P8.cap.at(TC8), { hands: 'left', path: P8.cap, extra: CUT8.hit }); cap.updateMatrixWorld(true);
    const at = cap.props.weapon.localToWorld(v(0, cap.props.tip.position.y * .9, 0));
    { FOOT[STRUCK].x = at.x; FOOT[STRUCK].z = at.z; posed(STRUCK, FOOT[STRUCK].P.shieldBrace); const h = FOOT[STRUCK].fig.head.localToWorld(v(0, .6, 0)); FOOT[STRUCK].x += at.x - h.x; FOOT[STRUCK].z += at.z - h.z + .05; }
    for (let n = 0; n < 14; n++) { posed(STRUCK, FOOT[STRUCK].P.shieldBrace); const c = SF.contact(cap, FOOT[STRUCK].fig, { hands: false }); contact8 = c.depth; if (c.depth >= .03 && c.depth <= .07) break; FOOT[STRUCK].z -= (.05 - clamp(c.depth, -.5, .5)) * .8; }
    fall8 = A.collapse(FOOT[STRUCK].fig, { at: TC8, kind: 'back', from: FOOT[STRUCK].P.shieldBrace, mark: footMark(STRUCK), dir: [1, -.2], ground: GY });
    // (round 02: the shake at the kit's strength for a blow, weight 2, so the blade over the board reads on its frame; the hit-stop kept at 3 frames)
    impacts.push({ t: TC8, weight: 2, stop: 3 / 30, at: [FOOT[STRUCK].x, GY + 1.6, FOOT[STRUCK].z], dir: [1, -.3, 0], by: cap.name, to: FOOT[STRUCK].fig.name, res: 'hit' });
    for (const e of fall8.events ?? []) events.push({ n: e.kind === 'land' ? 12 : 4, low: .3, back: .2, size: .5, ...e }); }
  const cut8 = cutAt(cap, CUT8, TC8);
  const warp = hitStop(impacts.filter(i => i.t === TC8));
  // ---- the bowl: the trooper of the northern lane passes the man shoulder to shoulder (a shove throws a man, a blade does not)
  FOOT[BOWLED].z = LANE.a - (R.MODEL.barrelHalf * horses.a.size + .27);
  const rb0 = A.resolve(FOOT[BOWLED].fig, footMark(BOWLED), FOOT[BOWLED].P.shieldBrace);
  const bowl8 = SF.knockdown(FOOT[BOWLED].fig, { at: TB8, from: [FOOT[BOWLED].x, FOOT[BOWLED].z], dir: [.75, -.66], dist: 1.9, apex: .35, slide: .5, ground: GY, yaw: WEST, air: 10, from0: { x: rb0.x, z: rb0.z, yaw: rb0.yaw, y: GY, ...rb0.q } });
  impacts.push({ t: TB8, weight: 2, stop: 0, at: [FOOT[BOWLED].x, GY + 1.2, FOOT[BOWLED].z], dir: [1, 0, -.6], by: riders[0].name, to: FOOT[BOWLED].fig.name, res: 'hit' });
  for (const e of bowl8.events ?? []) events.push({ n: e.kind === 'land' ? 14 : 5, low: .3, back: .2, size: .55, ...e });
  // ---- the line's men: the board up, each on his own frame; then each takes the riders coming through his own way (the test's two beats, an idle over each)
  const LANEKEYS = ['a', 'b', 'cap', 'c', 'd'];
  const passAt = i => { const key = LANEKEYS.reduce((a, k) => (Math.abs(LANE[k] - FOOT[i].z) < Math.abs(LANE[a] - FOOT[i].z) ? k : a), 'a'), p = P8[key]; let t = CH0; while (t < END && p.sample(t).x < FOOT[i].x - 1.2) t += F; return { t, side: Math.sign(LANE[key] - FOOT[i].z) || 1 }; };
  const footActs = FOOT.map((m, i) => { const pass = passAt(i), P = m.P;
    return A.act(m.fig, { base: A.idle(31 + i * 7, { base: P.ready, kinds: ['shiftFoot', 'glance'], period: 1.2 + .1 * i }), beats: [
      { name: 'the board up', at: E.BOARDS + (2 + 4 * ((i * 5) % 3)) * F, wind: P.ready, hit: P.shieldBrace, anticipation: 2, top: 0, strike: 5, hold: 10, settle: 6, then: A.idle(32 + i * 7, { base: A.blendPose(P.shieldBrace, P.shieldCrush, .25 + .1 * (i % 2)), kinds: ['shiftFoot', 'glance'], period: 1.2 + .1 * i }), show: false },
      { name: 'they come through', at: pass.t, wind: P.shieldBrace, hit: A.addPose(P.shieldCrush, { twist: -.3 * pass.side, lean: .1 }), anticipation: 2, top: 0, strike: 4, hold: 12, settle: 10, then: A.idle(33 + i * 7, { base: A.addPose(P.shieldBrace, { twist: -.5 * pass.side, headYaw: -.5 * pass.side }), kinds: ['shiftFoot', 'glance'], period: 1.3 + .1 * i }), show: false },
      // (round 02, M6: the two nearest the struck man answer his fall, each his own way: the one turns to see him go down, the other shrinks behind his board)
      ...(i === 2 ? [{ name: 'he turns to the man cut down', at: TC8 + .45, wind: A.addPose(P.shieldBrace, { twist: -.5 * pass.side, headYaw: -.5 * pass.side }), hit: A.addPose(P.shieldBrace, { twist: .3, lean: -.12, headYaw: .65, headPitch: .12 }), anticipation: 1, top: 0, strike: 5, hold: 14, settle: 12, then: A.idle(34 + i * 7, { base: A.addPose(P.shieldBrace, { twist: .2, lean: -.05, headYaw: .45 }), kinds: ['glance'], period: 1.0 }), show: false }] : []),
      ...(i === 4 ? [{ name: 'he shrinks behind his board', at: TC8 + .22, wind: A.addPose(P.shieldBrace, { twist: -.5 * pass.side, headYaw: -.5 * pass.side }), hit: A.addPose(P.shieldCrush, { lean: .22, twist: -.22, headYaw: -.4, headPitch: -.06 }), anticipation: 1, top: 0, strike: 4, hold: 16, settle: 12, then: A.idle(35 + i * 7, { base: A.addPose(P.shieldCrush, { lean: .14, headYaw: -.3 }), kinds: ['shiftFoot', 'glance'], period: .9 }), show: false }] : [])] }); });
  const DROP = new Map(), _q = new T.Quaternion(), _m = new T.Matrix4();
  const dropAt = fn => (fn?.events ?? []).filter(e => e.kind === 'land').map(e => e.t).sort((a, b) => b - a)[0];
  function holdAxe(m, dropT, s, scene) {
    if (!DROP.has(m)) { const w0 = m.fig.props?.weapon; if (!w0) return; DROP.set(m, { w: w0, parent: w0.parent, p: w0.position.clone(), q: w0.quaternion.clone(), at: null }); }
    const d = DROP.get(m), w = d.w;
    if (!(s >= dropT)) { if (w.parent !== d.parent) { d.parent.add(w); w.position.copy(d.p); w.quaternion.copy(d.q); m.fig.props.weapon = w; } return; }
    delete m.fig.props.weapon;                                             // (let go: it is on the ground, no longer held)
    if (!d.at) { m.fig.updateMatrixWorld(true); const h = m.fig.handR.getWorldPosition(v(0, 0, 0)), b = m.fig.hips.getWorldPosition(v(0, 0, 0)), dir = v(h.x - b.x, 0, h.z - b.z).normalize();
      const up = v(0, 1, 0), x = new T.Vector3().crossVectors(dir, up).normalize(); d.at = { pos: v(h.x + dir.x * .1, GY + .035, h.z + dir.z * .1), q: _q.setFromRotationMatrix(_m.makeBasis(x, dir, up)).clone() }; }
    if (w.parent !== scene) scene.add(w); w.position.copy(d.at.pos); w.quaternion.copy(d.at.q); w.updateMatrixWorld(true);
  }
  function footAt(i, s, t) {
    const m = FOOT[i];
    for (const [who, at, fn] of [[STRUCK, TC8, fall8], [BOWLED, TB8, bowl8]]) if (i === who && fn && s >= at) { const q = fn(s), { x, z, yaw, ...rest } = q, at0 = { x, z, yaw, phase: 0, stride: 0 }; pose(m.fig, at0, t, rest);
      const sh = m.fig.props?.shield, shMin = sh ? _box.setFromObject(sh).min.y : Infinity;
      const under = Math.max(GY - lowestBody(m.fig, { headSink: 'rig' }).y, GY + .008 - shMin); if (under > .012) pose(m.fig, at0, t, { ...rest, y: (rest.y ?? GY) + under - .004 });   // (a man struck down or bowled over lies on the ground, his board on it, neither in it)
      holdAxe(m, (dropAt(fn) ?? at + .7), s, sceneOf(m.fig)); return; }
    if (i === STRUCK || i === BOWLED) holdAxe(m, Infinity, s, sceneOf(m.fig));
    const r = A.resolve(m.fig, { x: m.x, z: m.z, yaw: WEST, y: GY }, footActs[i](s)); pose(m.fig, r, t, { ...r.q, y: GY });
  }
  // ---- the four behind the line, out of every lane (the band between the captain's lane and the southern trooper's): each gives way his own way
  const band = [LANE.cap + 1.6, LANE.d - 1.5];
  const BZ = [lerp(band[0], band[1], .15), lerp(band[0], band[1], .7), lerp(band[0], band[1], .4), lerp(band[0], band[1], .95)];
  const BP = behind.map(f => A.posesFor(f));
  // they run from the line east as the riders come through; the captain passes them and pulls up in front of them, rearing; they stop short of him, each his own way, and face him
  const OW = (x, z) => [x + ox, z + oz], CST = P8.cap.sample(END - .1), faceCap = (x, z) => Math.atan2(-(CST.x - x), -(CST.z - z));
  const runTo = (fig, keys, [ex, ez], tArrive) => route([...keys, [tArrive, ex, ez], [tArrive + .5, ex, ez, { yaw: faceCap(ex, ez) }], [END, ex, ez]], { leg: fig, accel: .35, turnTime: .4 });
  const BEND = [OW(89.4, -10.2), OW(93.2, -10.0), OW(91.6, -11.6), OW(95.4, -10.9)];
  const BR = [
    // [0] turns and runs east at once as the line breaks
    runTo(behind[0], [[CH0, LX + 5.5, BZ[0], { yaw: WEST }], [TC8 - .35, LX + 5.5, BZ[0]], [TC8 + .05, LX + 5.6, BZ[0], { yaw: EAST }]], BEND[0], TC8 + 3.95),
    // [1] backs off with his board up, then turns and runs
    runTo(behind[1], [[CH0, LX + 7.5, BZ[1], { yaw: WEST }], [TC8 - .2, LX + 7.5, BZ[1]], [TC8 + 1.0, LX + 8.9, BZ[1], { yaw: WEST }], [TC8 + 1.3, LX + 9.0, BZ[1], { yaw: EAST }]], BEND[1], TC8 + 5.0),
    // [2] runs before the riders reach the line
    runTo(behind[2], [[CH0, LX + 9.5, BZ[2], { yaw: WEST }], [TC8 - .7, LX + 9.5, BZ[2]], [TC8 - .4, LX + 9.6, BZ[2], { yaw: EAST }]], BEND[2], TC8 + 3.4),
    // [3] holds, steps back from the captain going by, then runs after him
    runTo(behind[3], [[CH0, LX + 12, BZ[3], { yaw: WEST }], [TC8 + .5, LX + 12, BZ[3]], [TC8 + 1.3, LX + 12.9, BZ[3], { yaw: WEST }], [TC8 + 1.6, LX + 13, BZ[3], { yaw: EAST }]], BEND[3], TC8 + 5.1),
  ];
  const REAR = T8 + 5.55;
  const bAct = behind.map((f, i) => A.act(f, { base: A.idle(71 + i * 5, { base: BP[i].shieldBrace, kinds: ['shiftFoot', 'glance'], period: 1.1 + .13 * i }), beats: i === 2
    ? [{ name: 'down behind the board', at: REAR + .15, wind: BP[i].shieldBrace, hit: A.addPose(BP[i].shieldBrace, { lean: .12 }), anticipation: 2, top: 0, strike: 5, hold: 30, settle: 10, then: A.idle(75, { base: A.addPose(BP[i].shieldBrace, { lean: .08 }), kinds: ['glance'], period: 1.4 }), show: false }]
    : [{ name: 'flinch from the rear', at: REAR + .1 + .08 * i, wind: BP[i].shieldBrace, hit: A.addPose(BP[i].shieldCrush, { twist: .25 * (i % 2 ? 1 : -1), lean: .12 }), anticipation: 2, top: 0, strike: 4, hold: 10, settle: 10, then: A.idle(76 + i, { base: BP[i].shieldBrace, kinds: ['shiftFoot', 'glance'], period: 1.2 }), show: false }] }));
  // (on the move the gait has the legs: the pose's stance is left out; standing, the stance is solved onto the legs as the line's men's)
  const LEGKEY = /^(leg|knee|ankle|foot|hips|stance|shin|thigh|off$)/, upperOnly = q => Object.fromEntries(Object.entries(q).filter(([k]) => !LEGKEY.test(k)));
  function behindAt(i, s, t) { const w = BR[i](s), q = bAct[i](s);
    if ((w.stride ?? 0) > .05) { pose(behind[i], { ...w, y: GY }, t, { ...upperOnly(q), y: GY }); return; }
    const r = A.resolve(behind[i], { x: w.x, z: w.z, yaw: w.yaw, y: GY }, q); pose(behind[i], { ...r, phase: w.phase ?? 0, stride: 0 }, t, { ...r.q, y: GY }); }

  // ---- one frame
  const capAt = s => M.cap.ride(P8.cap.at(s), { hands: 'left', path: P8.cap, extra: cut8(s) });
  function at(t) {
    now = t; const s = warp(t);
    for (let i = 0; i < FOOT.length; i++) footAt(i, s, t);
    for (let i = 0; i < behind.length; i++) behindAt(i, s, t);
    capAt(s);
    ['a', 'b', 'c', 'd'].forEach((k, i) => M[k].ride(P8[k].at(s), { hands: 'left', path: P8[k], extra: CARRY[i] }));
  }

  // ---- the lenses: the test's (horseRidingMoves.js :583-599), in the measures of the captain's mount
  const Y = ms(M.cap), hY = Y.head;
  const cam = (pos, look, fov) => ({ pos: v(...pos), look: v(...look), fov });
  const u = (t, id) => clamp((t - S[id]) / LEN[id]);
  const hitsOn = name => impacts.filter(i => i.to === name);
  const zm = (LZ[0] + LZ[5]) / 2;
  const y8 = t => P8.cap.sample(warp(t));
  const cams = {
    line5: t => cam([LX + 3.6, GY + 1.25 + .1 * u(t, 'line5'), zm + 2.9], [LX - 9, GY + 1.5, zm - .6], 44),
    cut5: impactCam(t => { const lookY = GY + (.6 * 1.85 + .4 * Y.shoulders), d = 6.6 - .5 * u(t, 'cut5'), side = FOOT[STRUCK].z - LANE.cap;   /* (round 02: the test's own offset, a value, not a sign: the lens stands off the lane, the flank out of the frame) */ return cam([FOOT[STRUCK].x - d, GY + 1.75, FOOT[STRUCK].z + side * 1.4], [FOOT[STRUCK].x - .1, lookY, FOOT[STRUCK].z - .3 * side], Math.max(38, fovFor((Y.shoulders + .5 - 1.2) * 1.2, d))); }, hitsOn(foot[STRUCK].name)),
    bowl8: impactCam(t => cam([FOOT[BOWLED].x - 4.6 + .4 * u(t, 'bowl8'), GY + 1.0, FOOT[BOWLED].z - 3.4], [FOOT[BOWLED].x + .6, GY + 2.0, FOOT[BOWLED].z + .2], 52), hitsOn(foot[BOWLED].name)),   // (round 02: the look up and wider, the rider's head whole)
    held5: t => { const e = P8.cap.sample(END - .1); return cam([e.x + (1.68 - .1 * u(t, 'held5')) * hY, GY + .23 * hY, e.z + 1.35 * hY], [lerp(y8(t).x, e.x, .7), GY + .68 * hY, e.z], 46); },
  };
  const sizes = { V8: +V8.toFixed(2), pace: +pY.toFixed(3), lanes: Object.fromEntries(Object.entries(LANE).map(([k, z]) => [k, +(z - oz).toFixed(2)])), foot: FOOT.map(f => [+(f.x - ox).toFixed(2), +(f.z - oz).toFixed(2)]), contact: contact8, cutHeight: cutHeight8 && +cutHeight8.toFixed(2), TC8, TB8, REAR: +REAR.toFixed(2), stop: (() => { const e = P8.cap.sample(END - .1); return [+(e.x - ox).toFixed(1), +(e.z - oz).toFixed(1)]; })(),
    stops: Object.fromEntries(Object.entries(P8).map(([k, p]) => { const e = p.sample(END - .1); return [k, [+(e.x - ox).toFixed(1), +(e.z - oz).toFixed(1)]]; })), BZ: BZ.map(z => +(z - oz).toFixed(2)), hY: +hY.toFixed(2) };
  const firstLand = fn => (fn?.events ?? []).filter(e => e.kind === 'land').map(e => e.t).sort((a, b) => a - b)[0];
  const lands = { fall: firstLand(fall8), bowl: firstLand(bowl8) };   // (round 02, m7: the thuds on the first touch of the stones)
  const droppable = [FOOT[STRUCK].fig.props.weapon, FOOT[BOWLED].fig.props.weapon];
  return { droppable, at, impacts, events, warp, cams, sizes, lands, marks: { FOOT, LANE, LZ, STRUCK, BOWLED, P8, BZ }, M, TC8, TB8, REAR, hY, measures: Y };
}
