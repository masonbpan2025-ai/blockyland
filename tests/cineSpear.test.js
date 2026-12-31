// The cavalry spear kit (src/cinema/cineSpear.js; film/guides/HORSE_RIDING.md, "Cavalry spear fights"). What a viewer
// would see on a paused frame is measured on posed figures, a horse and bare spears put at places written out here.
// The expected numbers are the reference's (film/guides/tests/HORSE_RIDING/spear/REFERENCE_STUDY.md: horse-archery
// 37.0-43.5 s read frame by frame: a spear of 2.6-2.8 m held a fifth from its butt; a struck rider thrown about a metre
// up, turning over backwards; a spear that comes down and stands in the ground), the project's fight rules (a point
// that has reached a chest is in it by a few centimetres, never short and never through; a shaft lies ON a body or a
// board; nothing held passes through its holder or a horse; a spear is a rider's), or arithmetic written out in each
// test (a figure built from boxes of known sizes at a known place; a body thrown up at v rises v^2 / 2g), or the game's
// own numbers for its spear (Minecraft 1.21.11: the held picture <tier>_spear_in_hand.png is 32 x 32 with its head at
// the top LEFT, and the item model spear_in_hand draws it in a third-person hand at scale [1.7, 1.7, 0.85]: 1.7 blocks
// across the picture, 0.85 of a sixteenth of a block thick, so 2.40 m along its diagonal). Nothing is taken from the
// code under test.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { makeFigure, poseFigure, wristFists } from '../src/cinema/ironFigure.js';
import { createMinecraftShield } from '../src/cinema/minecraftWeapons.js';
import * as R from '../src/cinema/cineRide.js';
import * as SP from '../src/cinema/cineSpear.js';

const F = 1 / 30, DEG = Math.PI / 180, G = 9.8, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a.toFixed(4)}, expected ${b.toFixed(4)} (within ${tol})`);
const W = o => { o.updateWorldMatrix(true, false); return o.getWorldPosition(V()); };
/** A figure with the cast's proportions (legs, torso and arms 0.75 long, a torso 0.5 wide and 0.3 deep, a head 0.5 x 0.625 x 0.5). */
const figure = (name, tall = 1) => { const f = makeFigure({
  name, scale: tall,
  leg: { size: [.24, .75, .24], gap: .125, faces: { all: '#555555' }, foot: { size: [.25, .1, .29], faces: { all: '#222222' } } },
  torso: { size: [.5, .75, .3], waist: .3, faces: { all: '#666666' } },
  arm: { size: [.23, .75, .23], faces: { all: '#777777' }, hand: { size: [.22, .12, .22], faces: { all: '#aa8866' } } },
  head: { size: [.5, .625, .5], neck: .01, faces: { all: '#888888' } },
}); f.props ??= {}; wristFists(f); return f; };
/**
 * A spear's picture as the game draws its items: 16 x 16, the butt at the lower left, a shaft two pixels wide up the
 * diagonal, a head five pixels wide at the upper right. (y runs down; alpha 255 where there is spear.)
 */
function picture() {
  const w = 16, h = 16, data = new Uint8ClampedArray(w * h * 4);
  const put = (x, y, c) => { if (x < 0 || y < 0 || x >= w || y >= h) return; data.set([...c, 255], (y * w + x) * 4); };
  for (let i = 0; i <= 10; i++) { put(i, 15 - i, [120, 85, 50]); put(i + 1, 15 - i, [95, 65, 38]); }
  for (let x = 9; x < 16; x++) for (let y = 0; y < 7; y++) if (Math.abs(x - (15 - y)) <= 2) put(x, y, [200, 200, 210]);
  return { width: w, height: h, data };
}
const bare = async (o = {}) => SP.createSpear(null, { pixels: picture(), ...o });
/**
 * A picture drawn the way the game draws a spear in a hand: 32 x 32, the head at the top LEFT (a leaf up to seven pixels
 * wide over the first eight rows, white with a grey rim), a shaft three pixels wide down the diagonal (brown, a lighter
 * middle; rows 16-21 a darker wrap, as the game's spear has a leather one in the middle of its shaft), and one red
 * pixel of butt cap in the bottom right corner.
 */
const WOOD = [110, 80, 40], WOOD_MID = [140, 105, 55], WRAP = [90, 40, 20], RIM = [150, 150, 150], WHITE = [255, 255, 255], CAP = [200, 30, 30];
function heldPicture() {
  const n = 32, data = new Uint8ClampedArray(n * n * 4);
  const put = (x, y, c) => { if (x < 0 || y < 0 || x >= n || y >= n) return; data.set([...c, 255], (y * n + x) * 4); };
  for (let i = 8; i < n; i++) { put(i - 1, i, WOOD); put(i, i, i >= 16 && i <= 21 ? WRAP : WOOD_MID); put(i + 1, i, WOOD); }
  for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) { const across = Math.abs(x - y), along = x + y; if (across <= Math.min(3, 1 + along / 3) && along <= 14) put(x, y, across <= 1 ? WHITE : RIM); }
  put(31, 31, CAP);
  return { width: n, height: n, data };
}
const rgbAt = (p, x, y) => (p.data[(y * p.width + x) * 4 + 3] > 128 ? [...p.data.slice((y * p.width + x) * 4, (y * p.width + x) * 4 + 3)] : null);
/** The luminance of every corner of a built spear's picture, as it is drawn under white light (the vertex colours are linear). */
const drawn = s => { const c = s.children[0].geometry.attributes.color, out = []; for (let i = 0; i < c.count; i++) out.push(.2126 * c.getX(i) + .7152 * c.getY(i) + .0722 * c.getZ(i)); return out; };
/**
 * A bare spear put in the world: its fist at `at`, its point along `dir`. `thin`: the way its picture is thin (the
 * spear is a flat picture: SPEAR.depth thick that way, its shaft's width across the other); whichever way unless given.
 */
function place(spear, at, dir, thin = null) {
  const y = dir.clone().normalize(); spear.position.copy(at);
  if (thin) { const x = thin.clone().addScaledVector(y, -thin.dot(y)).normalize(); spear.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, x.clone().cross(y))); }
  else spear.quaternion.setFromUnitVectors(V(0, 1, 0), y);
  spear.updateMatrixWorld(true); return spear;
}
/** How far the corners of a spear's shaft (not its head) reach across its picture, each way from its axis, in its own space: [least z, most z]. */
const shaftAcross = s => { let a = Infinity, b = -Infinity; for (const q of SP.spearShape(s)) if (q.y < s.userData.ahead - s.userData.head) { a = Math.min(a, q.z); b = Math.max(b, q.z); } return [a, b]; };
/** A man standing at the origin: he faces -z (the rig's forward), his feet on y = 0. */
function standing(name = 'man') { const f = figure(name); poseFigure(f, { x: 0, y: 0, z: 0, yaw: 0, phase: 0, stride: 0 }); f.updateMatrixWorld(true); return f; }
function mounted(size, name = 'rider') {
  const horse = R.createRideHorse({ name: 'horse of ' + name, coat: 'brown', size }), rider = figure(name);
  const mount = R.createMount(horse, rider, q => poseFigure(rider, { phase: 0, stride: 0, ...q }));
  // a straight gallop east at the speed the two film horses share with their riders (14.5 m/s)
  const path = R.ridePath([[0, 0, 0], [6, 14.5 * 6, 0]], { size, horse });
  return { horse, rider, mount, path };
}

describe('the spear itself', () => {
  it('measures a picture along its diagonal, and carries the shaft on without changing the head', () => {
    // four pixels up the diagonal of a 4 x 4 picture: four pixel diagonals, which is eight half diagonals
    const data = new Uint8ClampedArray(64); for (const [x, y] of [[0, 3], [1, 2], [2, 1], [3, 0]]) data[(y * 4 + x) * 4 + 3] = 255;
    const p = { width: 4, height: 4, data };
    assert.equal(SP.pictureSpan(p), 8);
    // three pixels more of shaft: seven pixels up the diagonal of a 7 x 7 picture, one in every row
    const q = SP.lengthenShaft(p, 3);
    assert.deepEqual([q.width, q.height], [7, 7]);
    assert.equal(SP.pictureSpan(q), 14);
    for (let y = 0; y < 7; y++) { let n = 0; for (let x = 0; x < 7; x++) if (q.data[(y * 7 + x) * 4 + 3] > 128) n++; assert.equal(n, 1, `row ${y}`); }
  });

  it('is a cavalry spear of 2.6-2.8 m held a fifth from its butt, and carries the mark the weapons check asks for', async () => {
    const man = figure('holder'), s = await SP.createSpear(man, { pixels: picture() }), U = s.userData;
    assert.ok(U.length >= 2.6 && U.length <= 2.8, `it is ${U.length.toFixed(2)} m long`);
    near(U.behind / U.length, .2, .01, 'the share of it behind the fist');
    near(U.ahead + U.behind, U.length, 1e-6, 'ahead and behind make its length');
    assert.equal(U.cavalrySpear, true);
    assert.equal(s.parent, man.handR, 'it is in his right hand');
    assert.equal(man.props.spear, s);
    // the picture's head is 7 of the 16 rows: under half the game's item, which the game draws about a metre long
    assert.ok(U.head > .15 && U.head < .6, `a head of ${U.head.toFixed(2)} m`);
    assert.ok(U.half > .02 && U.half < .1, `a shaft ${(2 * U.half * 100).toFixed(0)} cm thick`);
    // its line is the prop's +Y: the point marker is `ahead` up it, the butt `behind` down it
    near(man.props.spearTip.position.y, U.ahead, 1e-6, 'the point marker');
    const L = SP.spearLine(place(await bare(), V(1, 2, 3), V(0, 0, -1)));
    near(L.tip.distanceTo(V(1, 2, 3 - L.ahead)), 0, .03, 'the point is ahead of the fist along the line');
    near(L.butt.distanceTo(V(1, 2, 3 + L.behind)), 0, 1e-6, 'the butt is behind it');
  });

  it('is a flat picture, not a round bar: thin one way, its shaft several times wider the other', async () => {
    const s = await bare(), pts = SP.spearShape(s), U = s.userData;
    // every corner is on one of the picture's two faces, half its thickness (SPEAR.depth 0.05) each side of the axis
    for (const q of pts) near(Math.abs(q.x), SP.SPEAR.depth / 2, 1e-6, 'a corner off the picture\'s faces');
    near(U.thin, SP.SPEAR.depth / 2, 1e-9, 'half its thickness');
    // the corners run from the butt to the point
    near(Math.min(...pts.map(q => q.y)), -U.behind, 1e-6, 'the lowest corner is the butt'); near(Math.max(...pts.map(q => q.y)), U.ahead, 1e-6, 'the highest is the point');
    // a shaft two pixels wide on the diagonal: wider than it is thick, and no wider than the mark the kit keeps (half)
    const [a, b] = shaftAcross(s); assert.ok(b - a > 1.5 * SP.SPEAR.depth, `the shaft is ${((b - a) * 100).toFixed(1)} cm across its picture`);
    assert.ok(Math.max(-a, b) <= U.half + 1e-6, 'the shaft reaches further from its axis than userData.half');
  });

  it('draws the picture the game draws in a hand: a spear\'s own held picture, a trident\'s icon', () => {
    for (const tier of ['wooden', 'stone', 'copper', 'iron', 'golden', 'diamond', 'netherite']) assert.equal(SP.heldPictureOf(tier + '_spear'), tier + '_spear_in_hand');
    assert.equal(SP.heldPictureOf('trident'), 'trident'); assert.equal(SP.heldPictureOf('iron_sword'), 'iron_sword');
  });

  it('turns a picture so that its head is at the top right, whichever way it was drawn', () => {
    // the game's held spear has its head at the top left: it is mirrored left to right, pixel for pixel
    const held = heldPicture(), up = SP.pictureHeadUp(held);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) assert.deepEqual(rgbAt(up, 31 - x, y), rgbAt(held, x, y), `pixel ${x}, ${y}`);
    assert.deepEqual(rgbAt(up, 30, 0), WHITE, 'the head is at the top right'); assert.deepEqual(rgbAt(up, 0, 31), CAP, 'the butt cap is at the bottom left');
    // an icon already runs that way: it is given back as it is
    const icon = picture(); assert.equal(SP.pictureHeadUp(icon), icon);
    // and one drawn with its head at the bottom left is turned end for end
    const down = { width: 16, height: 16, data: new Uint8ClampedArray(icon.data.length) };
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) for (let i = 0; i < 4; i++) down.data[((15 - y) * 16 + (15 - x)) * 4 + i] = icon.data[(y * 16 + x) * 4 + i];
    assert.deepEqual([...SP.pictureHeadUp(down).data], [...icon.data]);
  });

  it('is the game\'s spear at the game\'s size, and a longer shaft changes neither its head nor its butt', async () => {
    // the game: 32 pixels across 1.7 blocks, so 32 pixel diagonals of 1.7 / 32 * sqrt(2) m are 2.404 m; 0.85 / 16 thick
    const own = await SP.createSpear(null, { pixels: heldPicture(), length: 0 }), U = own.userData;
    near(U.length, 1.7 * Math.SQRT2, .002, 'the game\'s spear along its diagonal');
    near(2 * U.thin, .85 / 16, 1e-9, 'its thickness');
    near(SP.SPEAR.pixel, 1.7 / 32, 1e-12, 'its pixel');
    // its head is at the point's end: the picture is widest within the first eight rows (0.6 m) of the point, three
    // pixels and more each side of its line, and the shaft is half that
    const pts = SP.spearShape(own), widest = pts.reduce((a, q) => (Math.abs(q.z) > Math.abs(a.z) ? q : a));
    assert.ok(widest.y > U.ahead - .62, `its widest place is ${(U.ahead - widest.y).toFixed(2)} m from the point`);
    assert.ok(Math.abs(widest.z) > 2.5 * SP.SPEAR.pixel && U.half < 1.6 * SP.SPEAR.pixel, 'a leaf wider than its shaft');
    assert.ok(U.head > .35 && U.head < .65, `a head of ${U.head.toFixed(2)} m`);
    // the rider's spear (2.6-2.8 m): the same picture with whole pixels of its own shaft more
    const long = await SP.createSpear(null, { pixels: heldPicture() }), more = (long.userData.length - U.length) / (SP.SPEAR.pixel * Math.SQRT2);
    assert.ok(long.userData.length >= 2.6 && long.userData.length <= 2.8, `it is ${long.userData.length.toFixed(2)} m long`);
    near(more, Math.round(more), 1e-6, 'whole pixels of shaft'); assert.ok(more >= 3 && more <= 5);
    near(long.userData.head, U.head, 1e-6, 'the head keeps its size'); near(long.userData.headHalf, U.headHalf, 1e-6, 'and its width');
    // the lengthened picture itself. The pixels added are plain wood just under the head (the first row of shaft
    // that is drawn again one row down: row 8 here): the head moves right by the pixels added, and everything under
    // that row (the wrap the game drew near the hand, the butt and its cap) is as it was, pixel for pixel
    const up = SP.pictureHeadUp(heldPicture()), q = SP.lengthenShaft(up, 4);
    assert.equal(SP.shaftRow(up), 8, 'the row the shaft is carried on from');
    assert.deepEqual([q.width, q.height], [36, 36]);
    for (let y = 0; y <= 8; y++) for (let x = 0; x < 32; x++) assert.deepEqual(rgbAt(q, x + 4, y), rgbAt(up, x, y), `head pixel ${x}, ${y}`);
    for (let k = 1; k <= 4; k++) assert.deepEqual(rgbAt(q, 23 + 4 - k, 8 + k), WOOD_MID, `added row ${k} is plain wood`);
    for (let y = 9; y < 32; y++) for (let x = 0; x < 32; x++) assert.deepEqual(rgbAt(q, x, y + 4), rgbAt(up, x, y), `shaft pixel ${x}, ${y}`);
    assert.deepEqual(rgbAt(q, 0, 35), CAP, 'the butt cap is in the new corner');
    let wrap = 0; for (let y = 0; y < 36; y++) for (let x = 0; x < 36; x++) if (String(rgbAt(q, x, y)) === String(WRAP)) wrap++; assert.equal(wrap, 6, 'the wrap is no longer than it was');
    for (let y = 9; y < 36; y++) { let n = 0; for (let x = 0; x < 36; x++) if (rgbAt(q, x, y)) n++; assert.ok(n >= 1 && n <= 3, `row ${y} of the shaft has ${n} pixels`); }
    assert.equal(SP.lengthenShaft(up, 0), up, 'nothing to add: the picture itself');
    // a row can be named; and an icon's shaft is found under its head too (this file's: rows 0-6 are head)
    assert.deepEqual(rgbAt(SP.lengthenShaft(up, 2, 29), 0, 33), CAP); assert.equal(SP.shaftRow(picture()), 7);
  });

  it('is toned down until its lightest pixel does not bloom in the sun: the head, and not the wood', async () => {
    // the game's iron spear has a white head. Under white light white is luminance 1; the lightest thing in the films
    // that does not bloom under a noon sun is a figure's pale armour, about 0.6: a spear's lightest pixel is drawn
    // between 0.5 and 0.65. The wood of its shaft (0.08-0.15) is drawn as the game has it, and a rim that was darker
    // than the white is still darker than it.
    const held = heldPicture(); near(SP.pictureBrightest(held), 1, 1e-9, 'a white pixel');
    const toned = await SP.createSpear(null, { pixels: held }), asIs = await SP.createSpear(null, { pixels: held, tone: 1 });
    const a = drawn(toned), b = drawn(asIs); assert.equal(a.length, b.length);
    near(Math.max(...b), 1, .01, 'the picture\'s own white'); assert.ok(Math.max(...a) >= .5 && Math.max(...a) <= .65, `its white is drawn at ${Math.max(...a).toFixed(2)}`);
    let wood = 0, rim = 0;
    for (let i = 0; i < a.length; i++) {
      if (b[i] < .2) { wood++; near(a[i], b[i], .01, 'a pixel of wood'); }
      else if (b[i] < .9) { rim++; assert.ok(a[i] < b[i] && a[i] < Math.max(...a) - .05 && a[i] > .2, `a rim pixel of ${b[i].toFixed(2)} is drawn at ${a[i].toFixed(2)}`); }
    }
    assert.ok(wood > 100 && rim > 20, 'the picture has wood and a rim');
    assert.equal(toned.children[0].material.color.r, 1, 'nothing is laid over the whole picture'); near(toned.userData.tone, .62, .03, 'what the white was multiplied by');
    // hue: the red cap keeps its red (it is darker than the knee, and untouched)
    const P = SP.tonePicture(SP.pictureHeadUp(held)); assert.deepEqual(rgbAt(P, 0, 31), CAP);
    // this file's icon: its lightest pixel is the head's (200, 200, 210), 0.59 in linear light: given back as it is
    const icon = picture(); assert.ok(SP.pictureBrightest(icon) > .55 && SP.pictureBrightest(icon) < .62); assert.equal(SP.tonePicture(icon), icon);
    assert.equal((await bare()).userData.tone, 1);
    // a number is laid over the whole picture instead (the picture's own values under it)
    const half = await SP.createSpear(null, { pixels: held, tone: .5 }); assert.equal(half.children[0].material.color.r, .5); near(Math.max(...drawn(half)), 1, .01, 'its own white under the tone');
  });

  it('can be made longer or held elsewhere', async () => {
    const s = await bare({ length: 3.4, grip: .33 });
    near(s.userData.length, 3.4, .09, 'its length');
    near(s.userData.behind / s.userData.length, .33, .01, 'the share behind the fist');
  });
});

describe('a rider\'s frame and his holds', () => {
  it('counts right, up and forward from his hips, whichever way he rides', () => {
    const man = figure('framed');
    // heading -z (yaw 0): his right is +x. Two to his right, three up, four ahead of hips at (10, 5, 20) is (12, 8, 16).
    const A = SP.riderFrame({ yaw: 0, _seat: { hipsW: V(10, 5, 20) } }, man);
    near(SP.framePoint(A, [2, 3, 4]).distanceTo(V(12, 8, 16)), 0, 1e-9, 'heading -z');
    // a quarter turn to his left (yaw +90 degrees): he heads -x and his right is -z. The same place is (6, 8, 18).
    const B = SP.riderFrame({ yaw: Math.PI / 2, _seat: { hipsW: V(10, 5, 20) } }, man);
    near(SP.framePoint(B, [2, 3, 4]).distanceTo(V(6, 8, 18)), 0, 1e-9, 'heading -x');
    SP.wayInFrame(B, V(-1, 0, 0)).forEach((x, i) => near(x, [0, 0, 1][i], 1e-9, 'the way he heads is "forward"'));
    // banked in a turn, the frame banks with him: it stays square, and its up leans by the bank
    const C = SP.riderFrame({ yaw: .7, roll: .3, _seat: { hipsW: V() } }, man);
    near(C.u.y, Math.cos(.3), 1e-9, 'his up, banked 0.3 rad');
    for (const [a, b] of [[C.r, C.u], [C.u, C.f], [C.f, C.r]]) near(a.dot(b), 0, 1e-9, 'the frame is square');
  });

  it('mixes two holds: the fist on a straight line, the spear turned evenly, the body half way', () => {
    const a = { fist: [.4, .2, 0], dir: [0, 0, 1], pole: [0, 0, 1], body: { lean: .08 } }, b = { fist: [0, 1, .4], dir: [0, 1, 0], pole: [1, 0, 0], body: {} };
    const m = SP.mixHold(a, b, .5);
    assert.deepEqual(m.fist.map(x => +x.toFixed(6)), [.2, .6, .2]);
    // level and ahead to straight up is a quarter turn: half of it is 45 degrees up
    const s = Math.SQRT1_2; near(V(...m.dir).distanceTo(V(0, s, s)), 0, 1e-6, 'the line half way');
    near(m.body.lean, .04, 1e-9, 'the lean');
    assert.equal(SP.mixHold(a, b, 0), a); assert.equal(SP.mixHold(a, b, 1), b);
  });

  for (const size of [1.22, 1.65]) for (const name of Object.keys(SP.HOLDS)) it(`${name} on a horse of ${size}: the fist where the hold says, the spear on its line, and through nothing`, async () => {
    const { horse, rider, mount, path } = mounted(size); await SP.createSpear(rider, { pixels: picture() });
    for (const t of [1, 1 + 4 * F, 1 + 8 * F]) {                                                  // three frames of a gallop stride
      const hold = SP.HOLDS[name], r = SP.rideWithSpear(mount, path.at(t), hold, { path }); horse.updateMatrixWorld(true); rider.updateMatrixWorld(true);
      // he rides east (+x), so his right is +z: the hold's [right, up, forward] from his hips is [forward, up, right] in x, y, z
      const hips = r.frame.o, want = V(hips.x + hold.fist[2], hips.y + hold.fist[1], hips.z + hold.fist[0]), L = SP.spearLine(rider);
      near(L.grip.distanceTo(want), 0, .02, 'the fist');
      const dir = V(hold.dir[2], hold.dir[1], hold.dir[0]).normalize();
      assert.ok(L.dir.angleTo(dir) < 1.5 * DEG, `the spear is ${(L.dir.angleTo(dir) / DEG).toFixed(1)} degrees off its line`);
      near(W(rider.hips).distanceTo(hips), 0, .02, 'the frame starts at his hips');
      assert.deepEqual(SP.spearClear(rider, { horses: [horse] }), [], 'the spear is through its holder or his horse');
    }
  });

  it('lowers from the carry to the couch through nothing, and a straight mix of the two does not', async () => {
    for (const size of [1.22, 1.65]) {
      const { horse, rider, mount, path } = mounted(size); await SP.createSpear(rider, { pixels: picture() });
      const inHim = hold => { SP.rideWithSpear(mount, path.at(1), hold, { path }); horse.updateMatrixWorld(true); rider.updateMatrixWorld(true); return SP.spearClear(rider, { horses: [horse] }); };
      for (let k = 0; k <= 1.0001; k += .05) assert.deepEqual(inHim(SP.lowerHold(k)), [], `on a horse of ${size}, ${(k * 100).toFixed(0)}% of the way down`);
      // the reason the path is there: straight from one to the other the flat of the shaft is in his upper arm on the way
      const straight = [.2, .25, .3, .35, .4, .45, .5].flatMap(k => inHim(SP.mixHold(SP.HOLDS.upright, SP.HOLDS.couch, k)));
      assert.ok(straight.some(c => c.part === 'armR'), 'a straight mix was expected to pass through his upper arm');
    }
    // its ends are the two holds, and it goes down all the way: the point lower at every step
    assert.equal(SP.lowerHold(0), SP.HOLDS.upright); assert.equal(SP.lowerHold(1), SP.HOLDS.couch);
    let last = Infinity; for (let k = 0; k <= 1.0001; k += .1) { const d = V(...SP.lowerHold(k).dir).normalize(); assert.ok(d.y <= last + 1e-9, `the point rose at ${k.toFixed(1)}`); last = d.y; }
  });

  it('goes from one hold to another through others, each stretch the same share', () => {
    const a = { fist: [0, 0, 0], dir: [0, 0, 1], body: {} }, b = { fist: [1, 0, 0], dir: [0, 0, 1], body: {} }, c = { fist: [1, 1, 0], dir: [0, 0, 1], body: {} };
    assert.deepEqual(SP.mixVia([a, b, c], .25).fist, [.5, 0, 0]); assert.deepEqual(SP.mixVia([a, b, c], .75).fist, [1, .5, 0]);
    assert.equal(SP.mixVia([a, b, c], 0), a); assert.equal(SP.mixVia([a, b, c], .5), b); assert.equal(SP.mixVia([a, b, c], 1), c);
  });

  it('holds a board out on the other arm, its face the way it is told', async () => {
    const { horse, rider, mount, path } = mounted(1.22); await SP.createSpear(rider, { pixels: picture() });
    rider.props.shield = createMinecraftShield(rider.handL, { width: .62, height: .94, gripGap: .125 }); rider.props.shield.userData.face = .185;
    const r = SP.rideWithSpear(mount, path.at(1), { ...SP.HOLDS.couch, board: { centre: [-.1, .55, .5], out: [0, 0, 1], pole: [-.6, -.5, .6] } }, { path, hands: 'none' });
    horse.updateMatrixWorld(true); rider.updateMatrixWorld(true);
    // "out" was straight ahead, and he rides east: the board's outward face (its own -y) looks along +x, its top (its own -z) is up
    const sh = rider.props.shield, out = V(0, -1, 0).transformDirection(sh.matrixWorld), top = V(0, 0, -1).transformDirection(sh.matrixWorld);
    assert.ok(out.angleTo(V(1, 0, 0)) < 2 * DEG, `its face is ${(out.angleTo(V(1, 0, 0)) / DEG).toFixed(1)} degrees off`);
    assert.ok(top.y > .99, 'its top is up');
    // and the fist that holds it is behind its face, 12-19 cm (the board stands off the fist by its grip)
    const fist = SP.boardFist(sh, V(5, 2, 1), V(1, 0, 0), 1);
    assert.ok(fist.x < 5 - .12 && fist.x > 5 - .19 && fist.y === 2 && fist.z === 1, `the fist at ${fist.toArray()}`);
    assert.ok(r.out.angleTo(V(1, 0, 0)) < 1e-6);
  });
});

describe('what a paused frame shows', () => {
  // The standing man's chest is the upper part of a torso 0.3 deep on his own axis: its front is the plane z = -0.15,
  // its back z = +0.15; it is 0.5 wide; with legs of 0.75 under it, 1.2 m up is in his chest.
  it('a point in a chest: how deep along the spear, short of it, or through', async () => {
    const man = standing(), s = await bare(), a = s.userData.ahead;
    const at = d => SP.pointIn(place(s, V(0, 1.2, -.15 - a + d), V(0, 0, 1)), man, { parts: ['chest', 'torso'] });
    near(at(.05).depth, .05, .012, 'a point 5 cm past the front of his chest');
    assert.equal(at(.05).through, false);
    near(at(-.08).depth, -.08, .012, 'a point 8 cm short of it');
    assert.equal(at(.45).through, true, 'a point 45 cm past the front of a chest 30 cm deep is out of his back');
    // beside him, a metre to his right: the line misses him
    assert.equal(SP.pointIn(place(s, V(1, 1.2, -.15 - a + .05), V(0, 0, 1)), man).part, null);
  });

  it('a shaft across a chest: how far its own surface is into it, flat on or edge on, and whether that is wood or the head', async () => {
    const man = standing(), s = await bare(), thin = s.userData.thin, parts = ['chest', 'torso'];
    // the spear level across his front, pointing to his left (-x), its fist a metre to his right, its picture FLAT to his
    // chest (thin along z): its face is half its thickness from its axis, so with the axis that much less 2 cm before the
    // chest's front its surface is 2 cm in
    const c = SP.shaftOn(place(s, V(1, 1.2, -.15 - thin + .02), V(-1, 0, 0), V(0, 0, 1)), man, { parts });
    near(c.depth, .02, .002, 'the shaft, flat on, 2 cm into his chest');
    assert.ok(c.at > .7 && c.at < 1.3, `it lies on him ${c.at.toFixed(2)} m from the fist (he is 0.75-1.25 m from it)`);
    assert.equal(c.wood, true, 'that far from the fist is shaft');
    // 10 cm further from him it does not touch, by 8 cm
    near(SP.shaftOn(place(s, V(1, 1.2, -.15 - thin - .08), V(-1, 0, 0), V(0, 0, 1)), man, { parts }).depth, -.08, .002, 'the shaft 8 cm off his chest');
    // the same axis with the picture EDGE on to him (thin along y, so its width is along z: with x = +y and y = -x the
    // picture's own +z is the world's +z, toward him): the edge reaches further, by the shaft's own width that side
    const [, most] = shaftAcross(s), edge = SP.shaftOn(place(s, V(1, 1.2, -.15 - thin + .02), V(-1, 0, 0), V(0, 1, 0)), man, { parts });
    near(edge.depth, .02 + most - thin, .002, 'edge on, the same axis is deeper by the difference of its half width and half thickness');
    assert.ok(edge.depth > c.depth + .01, 'a round bar would read both alike');
    // and with the fist 2.3 m to his right only the head reaches him
    const far = SP.shaftOn(place(s, V(s.userData.ahead - .1, 1.2, -.15 - thin + .02), V(-1, 0, 0), V(0, 0, 1)), man, { parts });
    assert.equal(far.wood, false, 'the last of the spear is its head');
  });

  it('a point on a board and a shaft on a board, measured from the board\'s outward face', async () => {
    // a board in a holder at the origin with no turn: its outward face is the plane y = -0.185 (its own -y), 0.62 wide (x), 0.94 high (z)
    const holder = new T.Object3D(), def = { props: { shield: createMinecraftShield(holder, { width: .62, height: .94, gripGap: .125 }) } }; def.props.shield.userData.face = .185;
    holder.updateMatrixWorld(true); const face = W(def.props.shield).y - .185, s = await bare(), a = s.userData.ahead, thin = s.userData.thin;
    const p = SP.pointOnBoard(place(s, V(.1, face - a + .015, .2), V(0, 1, 0)), def);
    near(p.depth, .015, .004, 'a point 1.5 cm past its face');
    assert.equal(p.over, true, '10 cm and 20 cm from its middle is inside its outline'); assert.equal(p.outside, true, 'the spear comes at its face');
    assert.equal(SP.pointOnBoard(place(s, V(.5, face - a + .015, 0), V(0, 1, 0)), def).over, false, 'half a metre to the side is past its edge (0.31)');
    assert.equal(SP.pointOnBoard(place(s, V(0, face + a + .3, 0), V(0, -1, 0)), def).outside, false, 'from behind it');
    // a shaft lying flat across the face (thin along y), its surface 2 cm into it; and only its wood, when asked
    near(SP.shaftOnBoard(place(s, V(1, face - thin + .02, 0), V(-1, 0, 0), V(0, 1, 0)), def).depth, .02, .002, 'the shaft 2 cm into the board');
    const tipOnly = place(s, V(a + .25, face - thin + .02, 0), V(-1, 0, 0), V(0, 1, 0));           // only its head is over the board (the board's edge is 0.31 from its middle)
    assert.equal(SP.shaftOnBoard(tipOnly, def).wood, false); assert.ok(SP.shaftOnBoard(tipOnly, def, { wood: true }).depth < -.05, 'its wood is nowhere near the board');
  });

  it('two shafts: the gap between their own surfaces, and a point against a shaft', async () => {
    const a = await bare(), b = await bare(), thin = a.userData.thin, up = V(0, 1, 0);
    // one level along x at 1 m up, the other level along z, 30 cm higher, crossing over it, both lying flat (thin up and
    // down): their axes are 0.3 apart and each is half its thickness thick toward the other
    place(a, V(-1, 1, 0), V(1, 0, 0), up); place(b, V(0, 1.3, -1), V(0, 0, 1), up);
    const g = SP.shaftGap(a, b);
    near(g.gap, .3 - 2 * thin, .002, 'between their faces');
    near(g.at[0], 1, .12, 'a metre along the first from its fist'); near(g.at[1], 1, .12, 'and a metre along the second');
    // lowered until the axes are one thickness apart, they touch; lowered onto it, one is through the other
    place(b, V(0, 1 + 2 * thin, -1), V(0, 0, 1), up); near(SP.shaftGap(a, b).gap, 0, .002, 'touching');
    place(b, V(0, 1, -1), V(0, 0, 1), up); assert.ok(SP.shaftGap(a, b).gap < -thin + .002, 'through each other');
    // the same crossing with the second standing on edge (thin along x): its edge reaches down to the first sooner
    place(b, V(0, 1.3, -1), V(0, 0, 1), V(1, 0, 0));
    assert.ok(SP.shaftGap(a, b).gap < .3 - 2 * thin - .01, 'on edge it is nearer than lying flat');
    // a point against a shaft: the second pulled back until only its head is over the first, 10 cm above it
    place(b, V(0, 1.1 + 2 * thin, -b.userData.ahead + .1), V(0, 0, 1), up);
    const p = SP.shaftGap(a, b); near(p.gap, .1, .003, 'the head 10 cm over the shaft'); assert.ok(p.at[1] > b.userData.ahead - b.userData.head, 'that place is on its head');
  });

  it('a thrown man through a horse is found, and beside it he is clear', () => {
    const { horse, path } = mounted(1.22), man = figure('thrown');
    horse.pose(path.at(1)); horse.updateMatrixWorld(true); const seat = horse.seatWorld();
    // his hips at the height of the horse's back, in the middle of it: his legs and trunk are in its barrel
    poseFigure(man, { x: seat.x, y: seat.y - 1.1, z: seat.z, yaw: 0, phase: 0, stride: 0 }); man.updateMatrixWorld(true);
    const hit = SP.bodyClear(man, { horses: [horse] });
    assert.equal(hit.length, 1); assert.ok(hit[0].depth > .1, `he is ${(hit[0].depth * 100).toFixed(0)} cm into it`);
    // three metres to the side
    poseFigure(man, { x: seat.x, y: 0, z: seat.z + 3, yaw: 0, phase: 0, stride: 0 }); man.updateMatrixWorld(true);
    assert.deepEqual(SP.bodyClear(man, { horses: [horse] }), []);
  });
});

describe('a spear is a rider\'s', () => {
  it('is allowed in the hand of a man in a saddle on a shown horse, and nowhere else', async () => {
    const { horse, rider, mount, path } = mounted(1.22); await SP.createSpear(rider, { pixels: picture() });
    assert.equal(SP.mountedSpear(rider), false, 'on foot: he has never been seated');
    SP.rideWithSpear(mount, path.at(1), SP.HOLDS.couch, { path }); horse.updateMatrixWorld(true);
    assert.equal(SP.mountedSpear(rider), true, 'in his saddle');
    horse.visible = false; assert.equal(SP.mountedSpear(rider), false, 'his horse is not shown'); horse.visible = true;
    rider.props.spear.userData.cavalrySpear = false; assert.equal(SP.mountedSpear(rider), false, 'a spear that is not this kit\'s'); rider.props.spear.userData.cavalrySpear = true;
    // off his horse: thrown, he is posed by his fall and his mount is cleared
    const fall = SP.throwRider(horse, rider, path, { at: 1, vel: [10, 3.5, 0] }), q = fall(1.5); poseFigure(rider, { phase: 0, stride: 0, ...q }); R.finishFall(rider, q);
    assert.equal(SP.mountedSpear(rider), false, 'thrown from his saddle');
  });
});

describe('thrown from the saddle by a shaft', () => {
  for (const size of [1.22, 1.65]) it(`on a horse of ${size}: up about a metre at most, over backwards, carried the way he was thrown, down on his back and still`, () => {
    const { horse, rider, path } = mounted(size), vx = 10, vy = 3.5, fall = SP.throwRider(horse, rider, path, { at: 1, vel: [vx, vy, 0], flips: 1 });
    assert.equal(fall(1 - F), null, 'before the blow he is in his saddle');
    assert.equal(fall.kind, 'throw'); assert.equal(fall.at, 1);
    const hipsAt = t => { const q = fall(t); poseFigure(rider, { phase: 0, stride: 0, ...q }); R.finishFall(rider, q); rider.updateMatrixWorld(true); return W(rider.hips); };
    const h0 = hipsAt(1), ts = []; for (let t = 1; t <= fall.rest + .5; t += F) ts.push(t);
    // thrown up at 3.5 m/s he rises 3.5^2 / (2 x 9.8) = 0.625 m (the reference: about a metre at most)
    const top = Math.max(...ts.map(t => hipsAt(t).y));
    near(top - h0.y, vy * vy / (2 * G), .03, 'how far he rises');
    // real gravity: from hips h0 up, rising 0.625 m and falling to a man lying on his back (his hips 0.1-0.3 m up): the time by hand
    const lo = (vy + Math.sqrt(vy * vy + 2 * G * (h0.y - .3))) / G, hi = (vy + Math.sqrt(vy * vy + 2 * G * (h0.y - .1))) / G, air = fall.land - fall.at;
    assert.ok(air >= lo - .01 && air <= hi + .01, `in the air ${air.toFixed(2)} s (${lo.toFixed(2)}-${hi.toFixed(2)} by hand)`);
    // carried: 10 m/s for that time
    const landed = hipsAt(fall.land);
    near(landed.x - h0.x, vx * air, .1, 'how far the throw carries him');
    assert.ok(landed.y < .35, `his hips ${landed.y.toFixed(2)} m up as he lands`);
    // over backwards: by the time he lands he has turned a whole turn and the quarter that lays him on his back
    const turned = Math.abs(fall(fall.land - F).fly);
    assert.ok(turned > 2 * Math.PI && turned < 2.6 * Math.PI, `turned ${(turned / DEG).toFixed(0)} degrees`);
    // he slides a little the same way, and then he does not move again: he stays down where he came to rest
    const rest = hipsAt(fall.rest), later = hipsAt(fall.rest + .5);
    assert.ok(rest.x >= landed.x && rest.x - landed.x < 4, `a slide of ${(rest.x - landed.x).toFixed(2)} m`);
    near(later.distanceTo(rest), 0, .001, 'he lies still (to a millimetre)');
    rider.updateMatrixWorld(true); assert.ok(W(rider.chest).y < .45, 'his chest is on the ground');
    near(V(...fall.spot).distanceTo(V(rest.x, 0, rest.z)), 0, .05, 'the spot it reports is where he lies');
    assert.ok(fall.events.some(e => e.kind === 'land' && Math.abs(e.t - fall.land) < 1e-9), 'dust where he lands');
  });
});

describe('a spear out of a struck man\'s hand', () => {
  for (const stands of [true, false]) it(stands ? 'comes down and stands in the ground, leaning the way it flew' : 'comes down and lies along the way it flew', async () => {
    const root = new T.Object3D(), hand = new T.Object3D(); root.add(hand); hand.position.set(0, 2, 0);
    const s = await bare(); hand.add(s); root.updateMatrixWorld(true);
    const drop = SP.dropSpear(s, { root, poseAt: () => {}, at: 1, vel: [3, 2, 0], groundAt: () => 0, stands, lean: .2, turns: 1 });
    assert.equal(drop(.9), false); assert.equal(s.visible, true, 'before the blow it is in his hand');
    assert.equal(drop(1 + F), true); assert.equal(s.visible, false); assert.equal(drop.loose.visible, true, 'after it a loose one flies');
    assert.equal(drop.loose.userData.cavalrySpear, false, 'the loose one is nobody\'s weapon');
    // thrown up at 2 m/s from 2 m: down in (2 + sqrt(4 + 2 x 9.8 x drop)) / 9.8 s, where it drops 1.6-2 m (it ends standing on its butt, or flat)
    const lo = (2 + Math.sqrt(4 + 2 * G * 1.5)) / G, hi = (2 + Math.sqrt(4 + 2 * G * 2.0)) / G, air = drop.land - 1;
    assert.ok(air >= lo && air <= hi, `in the air ${air.toFixed(2)} s (${lo.toFixed(2)}-${hi.toFixed(2)} by hand)`);
    near(drop.spot()[0], 3 * air, 1e-6, 'it comes down 3 m/s x that time away');
    drop(drop.land + 2); const L = SP.spearLine(drop.loose);
    if (stands) {
      assert.ok(L.tip.y > L.butt.y + 2, 'its point is up');
      near(L.dir.angleTo(V(0, 1, 0)), .2, .03, 'it leans 0.2 rad');
      assert.ok(L.dir.x > 0, 'the way it flew');
      assert.ok(L.butt.y < 0 && L.butt.y > -.3, `its butt is ${(-L.butt.y * 100).toFixed(0)} cm in the ground`);
    } else {
      near(L.dir.y, 0, 1e-6, 'it lies flat'); assert.ok(L.dir.x > .99, 'along the way it flew');
      assert.ok(L.grip.y > 0 && L.grip.y < .12, `on the ground (its axis ${(L.grip.y * 100).toFixed(0)} cm up)`);
    }
    drop.hide(); assert.equal(drop.loose.visible, false);
  });
});
