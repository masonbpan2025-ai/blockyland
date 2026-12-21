// The pocket kit (src/cinema/cinePocket.js): cutaways copied from a skill test's scene, far from the clip's own set.
// The expected values come from the film's rules, not from the code: every place more than 1.5 km from every other
// (film/README.md, "places far apart"); a flash is exactly 9 frames (CAMERA_SHOTS section 13); a pocket shows only in its
// own windows, which change on cuts (no pop-in); its light and the game sky's sun are its own on its frames and the
// clip's again at the cut back (episode 2's clip 18: the flash kept the treasury's night sky). Distances by hand.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { placePocket, placePockets, gapBetween, flashWindows, flashParts, windowsOf, windowAt, checkWindows, createPockets, pocketFrame, pocketLens, flashSizes, hostLayout, fitLayout, facingOf, rightOf, holdingSides, castHold, heldOverHead, FLASH_CLOSE, FLASH_SIZES } from '../src/cinema/cinePocket.js';

const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a}, expected ${b} ± ${tol}`);

describe('a pocket is placed far from the set and from every other place', () => {
  // a set 200 m square round the origin, and a second place 2 km east of it (episode 2's world has places 1.5-5 km apart)
  const SET = [-100, -100, 100, 100], EAST = [1900, -60, 2100, 60];
  it('is at least 1.5 km from every place taken', () => {
    const p = placePocket({ taken: [SET, EAST], half: 32 });
    assert.ok(gapBetween(p.box, SET) >= 1500, `gap to the set ${gapBetween(p.box, SET)}`);
    assert.ok(gapBetween(p.box, EAST) >= 1500, `gap to the east place ${gapBetween(p.box, EAST)}`);
    assert.equal(p.box[2] - p.box[0], 64, 'its box is half 32 each way');
  });
  it('stands on a chunk-aligned centre', () => {
    const p = placePocket({ taken: [SET], from: [7, 3] });
    assert.equal(p.centre[0] % 16, 0); assert.equal(p.centre[1] % 16, 0);
  });
  it('takes the place it prefers (a realm\'s own place) when that is far enough, and refuses it when not', () => {
    const yes = placePocket({ taken: [SET], prefer: [0, -2600] });
    assert.deepEqual(yes.centre, [0, -2592]); assert.equal(yes.preferred, true);   // (-2600 snapped to 16 m: -162.5 chunks rounds up to -162, -2592)
    const no = placePocket({ taken: [SET], prefer: [0, -900] });                     // 900 m from the set's middle: 800 from its edge
    assert.equal(no.preferred, false); assert.ok(no.gap >= 1500);
  });
  it('places several pockets, each 1.5 km from the set and from each other', () => {
    const ps = Object.values(placePockets({ jin: {}, qin: {}, chu: {} }, { taken: [SET] }));
    for (const p of ps) assert.ok(gapBetween(p.box, SET) >= 1500);
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) assert.ok(gapBetween(ps[i].box, ps[j].box) >= 1500, `${ps[i].name} and ${ps[j].name}`);
  });
  it('is the same place every time (a render and its re-render agree)', () => {
    assert.deepEqual(placePocket({ taken: [SET, EAST] }).centre, placePocket({ taken: [SET, EAST] }).centre);
  });
});

describe('flash windows', () => {
  it('three flashes in a row, each exactly 9 frames at 30 fps (0.3 s), edge to edge', () => {
    const w = flashWindows(25.3, ['a', 'b', 'c']);
    assert.equal(w.length, 3);
    for (const x of w) near((x.end - x.at) * 30, 9, 1e-9, `${x.name} frames`);
    near(w[0].at, 25.3, 1e-9, 'first start'); assert.equal(w[1].at, w[0].end); assert.equal(w[2].at, w[1].end);
  });
  it('9 frames at 24 fps is 0.375 s; the start is snapped to a frame', () => {
    const w = flashWindows(1.01, ['x'], { fps: 24 });
    near(w[0].at, 1, 1e-9, 'snapped start (1.01 s is frame 24)'); near(w[0].end - w[0].at, .375, 1e-9, 'length');
    assert.deepEqual(flashParts(['a', 'b'], { fps: 24 }), [['a', .375], ['b', .375]]);
  });
  it('a window holds its start and not its end (the next shot owns the cut)', () => {
    const w = [{ name: 'f', at: 1, end: 1.3 }];
    assert.equal(windowAt(w, 1)?.name, 'f'); assert.equal(windowAt(w, 1.29)?.name, 'f');
    assert.equal(windowAt(w, 1.3), null); assert.equal(windowAt(w, .99), null);
  });
  it('the windows of a cut list follow its shots', () => {
    const shots = [{ name: 'room', at: 0 }, { name: 'fA', at: 2 }, { name: 'fB', at: 2.3 }, { name: 'room2', at: 2.6 }]; shots.end = 5;
    assert.deepEqual(windowsOf(shots, { fA: 'jin', fB: 'qin' }), [{ name: 'fA', pocket: 'jin', at: 2, end: 2.3 }, { name: 'fB', pocket: 'qin', at: 2.3, end: 2.6 }]);
  });
  it('a window whose edge is not a cut is a pop-in; overlapping windows and a 10-frame flash are found', () => {
    const cuts = [0, 2, 2.3, 2.6, 5];
    assert.deepEqual(checkWindows([{ name: 'fA', at: 2, end: 2.3, flash: true }], cuts), []);
    const bad = checkWindows([{ name: 'fA', at: 2.1, end: 2.3 }, { name: 'fB', at: 2.25, end: 2.6, flash: true }], cuts);
    assert.ok(bad.some(p => p.kind === 'edge' && p.name === 'fA'), 'the start at 2.1 s is inside a shot');
    assert.ok(bad.some(p => p.kind === 'overlap'), 'fB starts inside fA');
    assert.ok(bad.some(p => p.kind === 'flash' && p.name === 'fB'), 'fB is 10 frames, not 9');
  });
});

describe('a clip\'s pockets: what is drawn and the light', () => {
  const W = [{ name: 'fJin', pocket: 'jin', at: 2, end: 2.3 }, { name: 'fQin', pocket: 'qin', at: 2.3, end: 2.6 }];
  const thing = () => ({ isObject3D: true, visible: true });
  it('shows a pocket\'s things only in its own windows and hides them everywhere else', () => {
    const a = thing(), b = thing(), crowd = { on: null, show(on) { this.on = on; } };
    const pk = createPockets({ windows: W }).add('jin', { things: [a, crowd] }).add('qin', { things: [b] });
    assert.equal(a.visible, false, 'hidden from the start'); assert.equal(crowd.on, false);
    for (const [t, ja, qb] of [[0, false, false], [2, true, false], [2.29, true, false], [2.3, false, true], [2.6, false, false], [9, false, false]]) {
      pk.sync(t); assert.equal(a.visible, ja, `jin at ${t}`); assert.equal(crowd.on, ja, `jin's crowd at ${t}`); assert.equal(b.visible, qb, `qin at ${t}`);
    }
  });
  it('never changes what is drawn inside one window (no pop-in): frames inside a window agree', () => {
    const a = thing(), pk = createPockets({ windows: W }).add('jin', { things: [a] });
    const seen = []; for (let f = 60; f < 69; f++) { pk.sync(f / 30); seen.push(a.visible); }
    assert.deepEqual(seen, Array(9).fill(true));
  });
  it('a thing held after the pocket is shown takes the pocket\'s state at once', () => {
    const late = thing(), pk = createPockets({ windows: W }).add('jin', {});
    pk.sync(2.1); pk.hold('jin', late); assert.equal(late.visible, true);
    pk.sync(3); assert.equal(late.visible, false);
  });
  it('lights a pocket\'s frames with its own light and the clip\'s again at the cut back', () => {
    const calls = [], forgot = [];
    const pk = createPockets({ windows: W }).add('jin', { light: (s, t) => calls.push(['jin', t]) }).add('qin', { light: (s, t) => calls.push(['qin', t]) });
    const light = pk.light((s, t) => calls.push(['clip', t]), { forget: () => forgot.push(calls.length) });
    for (const t of [1.9, 2.0, 2.1, 2.3, 2.6]) light('war', t);
    assert.deepEqual(calls.map(c => c[0]), ['clip', 'jin', 'jin', 'qin', 'clip']);
    assert.equal(forgot.length, 4, 'the clip\'s own light is told to set itself again on every change: into the clip, into jin, into qin, back to the clip');
  });
  it('aims the game sky at the pocket\'s sun on its frames, and at the clip\'s own (or the stage\'s) outside them', () => {
    const night = { x: .5, y: -.2, z: -.8, isVector3: true };
    const pk = createPockets({ windows: W }).add('jin', { sun: [0, 3, 4] }).add('qin', {});
    const sky = pk.sky(() => night), plain = pk.sky();
    const d = sky(2.1); near(d.x, 0, 1e-9, 'x'); near(d.y, .6, 1e-9, 'y'); near(d.z, .8, 1e-9, 'z (normalized 0, 3, 4)');
    assert.equal(sky(1), night, 'the clip\'s night sky outside the flash');
    assert.equal(sky(2.4), night, 'a pocket with no sun of its own keeps the clip\'s');
    assert.equal(plain(1), null, 'no sky of the clip\'s own: the stage\'s light sun (gameLook\'s default)');
  });
  it('gives a pocket shot its look: the pocket\'s settings and the shot\'s subject', () => {
    const pk = createPockets().add('jin', { look: { time: 'day', sun: { dir: [.3, .8, .5] } } });
    const L = pk.look('jin', { subject: 'george', close: true });
    assert.equal(L.name, 'natural'); assert.equal(L.time, 'day'); assert.deepEqual(L.sun.dir, [.3, .8, .5]); assert.equal(L.subject, 'george'); assert.equal(L.close, true);
  });
});

describe('a test scene copied into the pocket', () => {
  it('moves the test\'s marks by the pocket\'s origin', () => {
    const F = pocketFrame({ origin: [1000, 4, -2000] }), p = F.at(2, 1.6, -3);
    assert.deepEqual([p.x, p.y, p.z], [1002, 5.6, -2003]);
  });
  it('turns the test about the vertical as a figure\'s yaw turns it: a quarter turn takes south (+z) to east (+x)', () => {
    const F = pocketFrame({ origin: [0, 0, 0], yaw: Math.PI / 2 }), [x, z] = F.xz(0, 1);
    near(x, 1, 1e-9, 'x'); near(z, 0, 1e-9, 'z');
    // a figure at the test's (0, 1) facing yaw 0 (south, +z) faces east after the turn: yaw PI/2 (sin, cos) = (1, 0)
    const m = F.mark({ x: 0, z: 1, yaw: 0 }); near(Math.sin(m.yaw), 1, 1e-9, 'faces +x'); near(Math.cos(m.yaw), 0, 1e-9, 'not +z');
    // a direction keeps its length and turns the same way
    const [dx, dz] = F.dir(3, 4); near(Math.hypot(dx, dz), 5, 1e-9, 'length'); near(dx, 4, 1e-9, 'dx'); near(dz, -3, 1e-9, 'dz');
  });
  it('copies a test\'s lens on the test\'s clock: position, aim and focus point moved, fov and roll kept', () => {
    const F = pocketFrame({ origin: [500, 0, 500] });
    const testCam = t => ({ pos: { x: t, y: 2, z: -5, isVector3: true }, look: [0, 1.6, 0], fov: 30, roll: .05, lens: { fstop: 2.8, focus: { x: 0, y: 1.6, z: 0, isVector3: true } } });
    const cam = pocketLens(F, testCam, { shift: 10 }), c = cam(11.5);   // film 11.5 s is the test's 1.5 s
    assert.deepEqual([c.pos.x, c.pos.y, c.pos.z], [501.5, 2, 495]);
    assert.deepEqual([c.look.x, c.look.y, c.look.z], [500, 1.6, 500]);
    assert.deepEqual([c.lens.focus.x, c.lens.focus.z], [500, 500]); assert.equal(c.fov, 30); assert.equal(c.roll, .05); assert.equal(c.lens.fstop, 2.8);
  });
  it('gives flash sizes from the reference montage with no two neighbours within 30%', () => {
    assert.deepEqual(flashSizes(3), [.5, 2.1, 1.0]);
    assert.throws(() => flashSizes(2, [1, 1.2]), /within 30%/);
  });
});

describe('a host on the ground: the CROWD test\'s layout, and a place where it fits', () => {
  const SOUTH = Math.PI;
  it('stands the two beside the ruler as the test does: one 2.4 m to his right and 1 m ahead, one 2.5 m to his left, each turned in', () => {
    // the CROWD test (crowdShotsFilm.js:170): Galen at (0, -38) facing south; Balin (-2.4, -37.0, south + .2), Tusker (2.5, -36.9, south - .22)
    const L = hostLayout({ x: 0, z: -38, yaw: SOUTH });
    near(L.aides[0].x, -2.4, 1e-9, 'Balin x'); near(L.aides[0].z, -37, 1e-9, 'Balin z'); near(L.aides[0].yaw, SOUTH + .2, 1e-9, 'Balin turned');
    near(L.aides[1].x, 2.5, 1e-9, 'Tusker x'); near(L.aides[1].z, -36.9, 1e-9, 'Tusker z'); near(L.aides[1].yaw, SOUTH - .22, 1e-9, 'Tusker turned');
    const [fx] = facingOf(L.aides[0].yaw); assert.ok(fx > 0, 'Balin, on the west, turns east, toward the ruler');
  });
  it('puts the host behind him, its front 9 m back, 12 men a rank 1.3 m apart, ranks 1.5 m apart', () => {
    const L = hostLayout({ x: 0, z: 0, yaw: SOUTH });
    assert.equal(L.slots.length, 48);
    near(L.anchor[1], -9, 1e-9, 'front 9 m behind him (he faces +z)');
    near(Math.max(...L.slots.map(s => s[1])), -9, 1e-9, 'no man nearer than the front');
    near(Math.min(...L.slots.map(s => s[1])), -13.5, 1e-9, 'the fourth rank 4.5 m behind the front');
    near(L.slots[1][0] - L.slots[0][0], -1.3, 1e-9, 'men 1.3 m apart (along his right, -x)');
    assert.equal(L.banners.length, 2); assert.ok(L.banners.every(b => b.z < -13.5), 'banners behind the last rank');
    assert.ok(L.lens.every(([, z]) => z > 1), 'the lens corridor is in front of him');
  });
  it('turns with him: a quarter turn keeps every man at his distance', () => {
    const a = hostLayout({ x: 0, z: 0, yaw: SOUTH }), b = hostLayout({ x: 0, z: 0, yaw: SOUTH + Math.PI / 2 });
    a.slots.forEach(([x, z], i) => near(Math.hypot(...b.slots[i]), Math.hypot(x, z), 1e-9, `man ${i} distance`));
    assert.deepEqual(rightOf(0).map(v => Math.round(v) + 0), [1, 0]);   // (+ 0: -0 is not 0 to deepEqual)
  });
  it('keeps the mark asked for when it is clear, and moves to the nearest clear ground when a wall stands in it', () => {
    assert.equal(fitLayout({ x: 0, z: 0, yaw: SOUTH }, () => true).moved, 0);
    const wall = (x, z) => !(Math.abs(z + 12) < 1 && Math.abs(x) < 40);        // a wall along z -12, x -40..40, through the host's ranks
    const fit = fitLayout({ x: 0, z: 0, yaw: SOUTH }, wall);
    assert.ok(fit.blocked.length > 0, 'the mark asked for is blocked'); assert.ok(fit.mark, 'a place was found');
    assert.ok(fit.layout.slots.every(([x, z]) => wall(x, z)), 'no man in the wall'); assert.ok(fit.moved > 0 && fit.moved <= 40);
  });
  it('says so when nowhere fits', () => {
    assert.equal(fitLayout({ x: 0, z: 0, yaw: SOUTH }, () => false, { rings: 2 }).mark, null);
  });
});

describe('a pocket posed off its window', () => {
  it('is hidden again on the next frame (a lens made on its first call poses the pocket\'s people at its own time)', () => {
    const W = [{ name: 'fJin', pocket: 'jin', at: 2, end: 2.3 }], man = { isObject3D: true, visible: false };
    const pk = createPockets({ windows: W }).add('jin', { things: [man] });
    pk.sync(1); man.visible = true;          // (a lens posed him while the clip was being mounted)
    pk.sync(1.0333); assert.equal(man.visible, false, 'the next frame off the window hides him');
  });
});

// A block figure as ironFigure builds one, reduced to what the hold rules read: a head with its skull (a 0.5 m block, its
// chin at 1.6 m), two hands whose children are what they hold. It faces +z; the lens stands 4 m in front, at the eyes.
function holder() {
  const fig = new T.Group(), head = new T.Object3D(), handR = new T.Object3D(), handL = new T.Object3D();
  head.position.set(0, 1.6, 0); fig.add(head);
  const skull = new T.Mesh(new T.BoxGeometry(.5, .5, .5)); skull.position.set(0, .25, 0); head.add(skull);
  fig.add(handR, handL); Object.assign(fig, { head, skull, handR, handL });
  const staff = new T.Mesh(new T.BoxGeometry(.065, 1.9, .065)); handR.add(staff);
  return { fig, staff };
}
const LENS = { pos: new T.Vector3(0, 1.85, 4), look: new T.Vector3(0, 1.85, 0), fov: 30 };

describe('what a ruler holds is held as on his cast page, and never over his face', () => {
  it('finds the hands that hold something shown, and leaves those arms to the rig', () => {
    const { fig } = holder();
    assert.deepEqual(holdingSides(fig), ['R'], 'the staff in the right hand; the left is empty');
    const potion = new T.Mesh(new T.BoxGeometry(.1, .1, .1)); potion.visible = false; fig.handL.add(potion);
    assert.deepEqual(holdingSides(fig), ['R'], 'a hidden thing (Vira\'s potion put away) is not held');
    // the CROWD test's heroStand: the right wrist lays the leader's blade on his shoulder (cineActing.js POSES.heroStand)
    const hero = { lean: -.06, twist: .2, headYaw: -.24, armR: [-.22, .52], elbowR: .35, wristR: [-2.58, 0, -.5], armL: [-.3, -.62], elbowL: 1.5, ikR: [0, 1, 0] };
    const q = castHold(hero, ['R']);
    for (const k of ['armR', 'elbowR', 'wristR', 'ikR']) assert.equal(q[k], undefined, `${k}: the hand that holds is the rig's`);
    assert.deepEqual([q.armL, q.elbowL, q.lean, q.twist, q.headYaw], [[-.3, -.62], 1.5, -.06, .2, -.24], 'the stand, the trunk, the head and the empty hand kept');
    assert.ok(hero.wristR, 'the pose given is not changed');
  });
  it('a staff held across the face is over it; beside the head, below the chin or behind the head it is not', () => {
    const { fig, staff } = holder();
    // across the face: 0.4 m in front of it, from the chest to above the head
    fig.handR.position.set(0, 1.2, .4); staff.position.set(0, .7, 0);
    const across = heldOverHead([fig], fig, LENS);
    assert.ok(across.over > 0 && across.share > .1, `across the face: ${across.over} of ${across.of} points over it`);
    // beside the head (the cast page's carry: the fist out from the body, the staff standing at the side)
    fig.handR.position.set(.75, 1.0, .3); fig.updateMatrixWorld(true);
    assert.equal(heldOverHead([fig], fig, LENS).over, 0, 'beside the head');
    // below the chin line: the whole staff under 1.6 m
    fig.handR.position.set(0, .5, .4); staff.position.set(0, 0, 0); fig.updateMatrixWorld(true);
    assert.equal(heldOverHead([fig], fig, LENS).over, 0, 'below the chin');
    // behind the head (a staff on the back): hidden by the head, not over it
    fig.handR.position.set(0, 1.2, -.5); staff.position.set(0, .7, 0); fig.updateMatrixWorld(true);
    assert.equal(heldOverHead([fig], fig, LENS).over, 0, 'behind the head');
    // a thing another holds counts too (an aide's raised blade in front of the ruler's face)
    const { fig: aide } = holder(); aide.handR.position.set(0, 1.2, .9); aide.handR.children[0].position.set(0, .7, 0); aide.updateMatrixWorld(true);
    assert.ok(heldOverHead([fig, aide], fig, LENS).over > 0, 'an aide\'s blade before his face');
  });
  it('a plate on his own chest that rises before his jaw covers his face; an aide\'s chest plate is not his body', () => {
    const { fig } = holder();
    fig.handR.children[0].visible = false;
    const plate = new T.Mesh(new T.BoxGeometry(.3, .25, .1)); fig.add(plate);
    plate.position.set(.05, 1.72, .35); fig.updateMatrixWorld(true);       // (its top before his mouth)
    const r = heldOverHead([fig], fig, LENS);
    assert.ok(r.body > 0 && r.over === r.body, 'the plate counts as his body');
    assert.equal(heldOverHead([fig], fig, LENS, { body: false }).over, 0);
    plate.position.set(.05, 1.2, .2); fig.updateMatrixWorld(true);        // (on his chest, under the chin line)
    assert.equal(heldOverHead([fig], fig, LENS).over, 0, 'the plate on his chest');
    plate.position.set(.05, 1.55, .3); fig.updateMatrixWorld(true);       // (a collar: its top just over his chin, under his mouth)
    assert.equal(heldOverHead([fig], fig, LENS).over, 0, 'a collar at his chin');
    const head = fig.head, crown = new T.Mesh(new T.BoxGeometry(.4, .1, .4)); head.add(crown); crown.position.set(0, .3, .2); fig.updateMatrixWorld(true);
    assert.equal(heldOverHead([fig], fig, LENS).over, 0, 'what is on his own head is his head');
  });
  it('a fist before his chin covers his face too; at his waist it does not', () => {
    const { fig } = holder();
    fig.handR.children[0].visible = false;                          // (nothing held: only the arm is looked at)
    const foreL = new T.Object3D(), handL = new T.Object3D(), fist = new T.Mesh(new T.BoxGeometry(.2, .2, .2));
    fig.add(foreL); foreL.add(handL); foreL.add(fist); fist.position.set(0, -.3, 0); handL.position.set(0, -.3, 0);
    Object.assign(fig, { foreL, handL, fistL: fist });
    foreL.position.set(.05, 1.95, .45); fig.updateMatrixWorld(true);   // (the fist at the mouth's height, in front of the face)
    assert.ok(heldOverHead([fig], fig, LENS).over > 0, 'a fist before the face');
    assert.equal(heldOverHead([fig], fig, LENS, { arms: false }).over, 0, 'arms: false looks at held things only');
    foreL.position.set(.05, 1.25, .45); fig.updateMatrixWorld(true);   // (at the waist, under the chin line)
    assert.equal(heldOverHead([fig], fig, LENS).over, 0, 'a fist at the waist');
  });
  it('his armoured near shoulder over his jaw covers his face (Ignis from a low lens at his left-front); at his side it does not', () => {
    const { fig } = holder();
    fig.handR.children[0].visible = false;
    const armL = new T.Group(), pauldron = new T.Mesh(new T.BoxGeometry(.3, .3, .3)); armL.add(pauldron); fig.add(armL); fig.armL = armL;
    armL.position.set(.3, 1.6, .35); fig.updateMatrixWorld(true);       // (its top before the jaw, as the low lens saw it)
    assert.ok(heldOverHead([fig], fig, LENS).over > 0, 'the shoulder piece before the jaw');
    armL.position.set(.6, 1.3, 0); fig.updateMatrixWorld(true);         // (at his side, under the chin line)
    assert.equal(heldOverHead([fig], fig, LENS).over, 0, 'the shoulder at his side');
  });
  it('the close of a flash to a place is wider than the montage\'s, and still a size apart from its neighbours', () => {
    assert.ok(FLASH_CLOSE < FLASH_SIZES[1] && FLASH_CLOSE >= 1.3, `${FLASH_CLOSE}: wider than 2.1, still a close`);
    assert.deepEqual(flashSizes(3, [.54, FLASH_CLOSE, 1.0]), [.54, FLASH_CLOSE, 1.0]);
  });
});
