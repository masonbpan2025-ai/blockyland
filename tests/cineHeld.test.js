// Held things the right way round (film/README.md, general guideline 6; film/guides/CHARACTER.md, "Holding things";
// src/cinema/minecraftWeapons.js workingSide / faceHeld, src/cinema/cineHeld.js auditHeld). The user, 2026-11-27, on a
// champion who carried his axe with its edge turned up and back at his own face: "why the axe is hold is the reverse
// way? ... make sure that no such issue in any case".
// Expected values are not the code's: the axe's picture is typed below as it was read off public/assets/items/
// iron_axe.png pixel by pixel, distances are worked out from that grid by hand, and where an edge must face comes from
// how a hand holds a hatchet (the haft level ahead of a hanging arm: the edge at the ground).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import * as T from 'three';
import { makeFigure, poseFigure } from '../src/cinema/ironFigure.js';
import { workingSide, itemKind, faceHeld, createMinecraftSword, createMinecraftShield, buildExtrudedSwordGeometry, LEAD_EDGE } from '../src/cinema/minecraftWeapons.js';
import { auditHeld, heldThings, heldFacing, declareHeld, shapeOf } from '../src/cinema/cineHeld.js';
import { gripAtGuard } from '../src/cinema/cineActing.js';

// ------------------------------------------------------------------ the pictures
// iron_axe.png, 16 x 16, row 0 at the top: '#' a pixel that is drawn, '.' an empty one. The haft runs from the bottom
// left (row 14, columns 2-3) up to the right (row 4, columns 11-12); the BLADE is the big lobe on its upper left (rows
// 1-6, columns 6-11) and the poll the small lobe on its lower right (rows 5-8, columns 10-13).
const IRON_AXE = [
  '................',
  '.........##.....',
  '........####....',
  '.......#####....',
  '......#######...',
  '......#######...',
  '.......#######..',
  '........######..',
  '.......###.##...',
  '......###.......',
  '.....###........',
  '....###.........',
  '...###..........',
  '..###...........',
  '..##............',
  '................',
];
const pixelsOf = rows => { const h = rows.length, w = rows[0].length, data = new Uint8ClampedArray(w * h * 4); rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') data.set([200, 200, 200, 255], (y * w + x) * 4); })); return { width: w, height: h, data }; };
/** A PNG of the game's item folder as { width, height, data } (8-bit RGBA or a 4/8-bit palette: what those files are). */
function readPng(file) {
  const b = fs.readFileSync(file); let o = 8, ihdr = null, plte = null, trns = null; const idat = [];
  while (o < b.length) { const len = b.readUInt32BE(o), type = b.toString('ascii', o + 4, o + 8), body = b.subarray(o + 8, o + 8 + len); if (type === 'IHDR') ihdr = body; if (type === 'PLTE') plte = body; if (type === 'tRNS') trns = body; if (type === 'IDAT') idat.push(body); o += 12 + len; }
  const w = ihdr.readUInt32BE(0), h = ihdr.readUInt32BE(4), depth = ihdr[8], kind = ihdr[9];
  assert.ok((kind === 6 && depth === 8) || kind === 3 || (kind === 2 && depth === 8), `${file}: a PNG kind this reader does not know (${kind}/${depth})`);
  const raw = zlib.inflateSync(Buffer.concat(idat)), ch = kind === 6 ? 4 : kind === 2 ? 3 : 1, bpp = Math.max(1, ch * depth / 8), stride = Math.ceil(w * ch * depth / 8), rows = [];
  for (let y = 0, prev = new Uint8Array(stride); y < h; y++) {
    const f = raw[y * (stride + 1)], line = Uint8Array.from(raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)));
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? line[i - bpp] : 0, up = prev[i], c = i >= bpp ? prev[i - bpp] : 0, p = a + up - c, pa = Math.abs(p - a), pb = Math.abs(p - up), pc = Math.abs(p - c);
      line[i] = (line[i] + (f === 1 ? a : f === 2 ? up : f === 3 ? (a + up) >> 1 : f === 4 ? (pa <= pb && pa <= pc ? a : pb <= pc ? up : c) : 0)) & 255;
    }
    rows.push(line); prev = line;
  }
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, r = rows[y];
    if (kind === 6) data.set(r.subarray(x * 4, x * 4 + 4), i);
    else if (kind === 2) data.set([r[x * 3], r[x * 3 + 1], r[x * 3 + 2], 255], i);
    else { const k = depth === 8 ? r[x] : (r[(x * depth) >> 3] >> (8 - depth - ((x * depth) & 7))) & ((1 << depth) - 1); data.set([plte[k * 3], plte[k * 3 + 1], plte[k * 3 + 2], trns && k < trns.length ? trns[k] : 255], i); }
  }
  return { width: w, height: h, data };
}
const ITEMS = 'public/assets/items', item = name => readPng(`${ITEMS}/${name}.png`);
const MATERIALS = ['wooden', 'stone', 'iron', 'golden', 'diamond', 'netherite', 'copper'];

describe('which side of its haft an item\'s head is on, read from its picture', () => {
  it('the iron axe: its blade is on the top-left of the haft, which the builder lays on the prop\'s +Z', () => {
    const s = workingSide(pixelsOf(IRON_AXE));
    assert.equal(s.side, 1);
    // by hand, on the grid: the blade's outline (row 1 column 9, row 2 column 8, row 3 column 7, row 4 column 6) is the
    // anti-diagonal column + row = 10; the haft's middle pixels (row 13 column 3, row 12 column 4 ...) are on
    // column + row = 16. Two anti-diagonals 6 apart are 6 / sqrt(2) = 4.24 px apart. The poll's far pixels (row 7
    // column 13, row 8 column 12) are on column + row = 20: 4 / sqrt(2) = 2.83 px the other way.
    assert.ok(Math.abs(s.reach[0] - 6 / Math.SQRT2) < .02, `the blade reaches ${s.reach[0].toFixed(2)} px, not 4.24`);
    assert.ok(Math.abs(s.reach[1] - 4 / Math.SQRT2) < .02, `the poll reaches ${s.reach[1].toFixed(2)} px, not 2.83`);
    assert.ok(s.lean > .5, 'the far half leans to the blade by more than half a pixel');
  });
  it('the typed grid is the game\'s picture (a changed asset is noticed here)', () => {
    const p = item('iron_axe'), rows = [];
    for (let y = 0; y < 16; y++) { let r = ''; for (let x = 0; x < 16; x++) r += p.data[(y * 16 + x) * 4 + 3] > 128 ? '#' : '.'; rows.push(r); }
    assert.deepEqual(rows, IRON_AXE);
  });
  it('the same picture mirrored about its haft has its head on the other side: the picture decides, not the name', () => {
    const rows = IRON_AXE.map((_, y) => [...IRON_AXE[0]].map((_, x) => IRON_AXE[15 - x][15 - y]).join('')); // (row, column) -> (15 - column, 15 - row): mirrored about the bottom-left to top-right diagonal
    assert.equal(workingSide(pixelsOf(rows)).side, -1);
  });
  it('every axe and hoe of the game has one working side; swords, pickaxes, shovels, the mace and the trident have none', () => {
    for (const m of MATERIALS) {
      assert.equal(workingSide(item(`${m}_axe`)).side, 1, `${m}_axe`);
      assert.equal(workingSide(item(`${m}_hoe`)).side, 1, `${m}_hoe`);
      for (const k of ['sword', 'pickaxe', 'shovel']) assert.equal(workingSide(item(`${m}_${k}`)).side, 0, `${m}_${k}`);
    }
    for (const k of ['mace', 'trident', 'stick']) assert.equal(workingSide(item(k)).side, 0, k);
  });
  it('a pickaxe is not an axe, a bowl is not a bow', () => {
    assert.equal(itemKind('netherite_pickaxe'), 'pickaxe'); assert.equal(itemKind('iron_axe'), 'axe'); assert.equal(itemKind('battleAxe'), 'axe');
    assert.equal(itemKind('stone_hoe'), 'hoe'); assert.equal(itemKind('shoe'), null); assert.equal(itemKind('bow'), 'bow'); assert.equal(itemKind('crossbow'), 'crossbow');
    assert.equal(itemKind('bowl'), null); assert.equal(itemKind('weapon'), null); assert.equal(itemKind('assets/items/golden_axe.png'), 'axe');
  });
});

// ------------------------------------------------------------------ the prop
const zRange = prop => { let lo = Infinity, hi = -Infinity; prop.updateMatrixWorld(true); const inv = new T.Matrix4().copy(prop.matrixWorld).invert(), v = new T.Vector3(); prop.traverse(m => { if (!m.isMesh) return; const p = m.geometry.attributes.position, M = new T.Matrix4().multiplyMatrices(inv, m.matrixWorld); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); lo = Math.min(lo, v.z); hi = Math.max(hi, v.z); } }); return [lo, hi]; };
const AXE = pixelsOf(IRON_AXE), SWORD = item('iron_sword');
// by hand: the builder scales the picture so that 13.5 * sqrt(2) pixels are the length, and the fist closes on the point
// 2 columns from the picture's left edge and 1.5 rows above its bottom edge. The blade's outermost corner is the
// top-left corner of the pixel at row 1, column 9: its left edge is 9 - 2 = 7 columns right of the grip, its top edge
// 15 - 1.5 = 13.5 rows above it, so it lies (13.5 - 7) / sqrt(2) pixels off the haft's line = 6.5 / 27 of the length.
// The poll's outermost corner is the bottom-right corner of the pixel at row 7, column 13: 14 - 2 = 12 right and
// 8 - 1.5 = 6.5 up, (12 - 6.5) / sqrt(2) pixels = 5.5 / 27 of the length the other way.
const BLADE = 6.5 / 27, POLL = 5.5 / 27;
// The haft's own line is not the grip's: its middle pixels (row 13 column 3, row 12 column 4) have their centres half
// a pixel-diagonal below the diagonal through the grip, 0.5 / sqrt(2) pixels = 0.5 / 27 of the length, on the poll's
// side. Turned half round ABOUT THE HAFT'S LINE, the blade's corner goes from 6.5 + 0.5 = 7 (in 27ths, from the haft)
// on one side to 7 on the other, which is 7 + 0.5 = 7.5 from the grip's line; the poll's from 5.5 - 0.5 = 5 to 5 on
// the other side, 5 - 0.5 = 4.5 from the grip's line. The haft itself is where it was.
const HAFT = .5 / 27, BLADE_TURNED = 7.5 / 27, POLL_TURNED = 4.5 / 27;
/** The z-range of a prop's vertices between two heights along it (shares of `length`). */
const zBetween = (prop, y0, y1) => { let lo = Infinity, hi = -Infinity; const v = new T.Vector3(); prop.traverse(m => { if (!m.isMesh) return; const q = m.geometry.attributes.position; for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i).add(m.position); if (v.y >= y0 && v.y <= y1) { lo = Math.min(lo, v.z); hi = Math.max(hi, v.z); } } }); return [lo, hi]; };
/** A box axe as a cast kit builds one: a haft along +Y and one head, `headZ` off the haft's line. */
const boxAxe = (headZ = -.17) => { const g = new T.Group(), box = (s, at) => { const m = new T.Mesh(new T.BoxGeometry(...s), new T.MeshBasicMaterial()); m.position.set(...at); g.add(m); return m; }; box([.065, 1.24, .065], [0, .38, 0]); box([.055, .44, .36], [0, .88, headZ]); return g; };

describe('an item with one working side is turned for the hand that holds it', () => {
  it('without the option an axe is built exactly as it always was, and says where its edge is', async () => {
    const prop = await createMinecraftSword(null, 'iron_axe', { length: 1.25, depth: .09, pixels: AXE });
    const was = buildExtrudedSwordGeometry(AXE, { length: 1.25, depth: .09 });
    assert.deepEqual([...prop.children[0].geometry.attributes.position.array], [...was.attributes.position.array]);
    assert.deepEqual(prop.userData.edgeDir, [0, 0, 1]); assert.equal(prop.userData.kind, 'axe'); assert.equal(prop.userData.item, 'iron_axe');
    const [lo, hi] = zRange(prop);
    assert.ok(Math.abs(hi - BLADE * 1.25) < 1e-3 && Math.abs(lo + POLL * 1.25) < 1e-3, `blade to ${hi.toFixed(3)}, poll to ${lo.toFixed(3)}`);
  });
  it('{ hand: \'R\' } puts the blade on the leading side (-Z) and leaves its length, its place and its rotation alone', async () => {
    const plain = await createMinecraftSword(null, 'iron_axe', { length: 1.25, depth: .09, pixels: AXE }), prop = await createMinecraftSword(null, 'iron_axe', { length: 1.25, depth: .09, pixels: AXE, hand: 'R' });
    const [lo, hi] = zRange(prop);
    assert.ok(Math.abs(lo + BLADE_TURNED * 1.25) < 1e-3 && Math.abs(hi - POLL_TURNED * 1.25) < 1e-3, `blade to ${lo.toFixed(3)}, poll to ${hi.toFixed(3)}`);
    assert.deepEqual(prop.userData.edgeDir, [...LEAD_EDGE]); assert.equal(prop.userData.heldBy, 'R');
    // the haft is where the fist had it: between a tenth and four tenths of the length (clear of the butt's odd pixel
    // and of the head) it fills the same band as before, to a hundredth of a millimetre. Turned about the grip's own
    // axis it would lie 2 * 0.5 / 27 of the length = 4.6 cm nearer the forearm, inside it (the first build of this fix)
    const was = zBetween(plain, .125, .5), is = zBetween(prop, .125, .5);
    assert.ok(Math.abs(was[0] - is[0]) < 1e-5 && Math.abs(was[1] - is[1]) < 1e-5, `the haft's band was ${was.map(x => x.toFixed(4))}, is ${is.map(x => x.toFixed(4))}`);
    assert.ok(Math.abs((was[0] + was[1]) / 2 + HAFT * 1.25) < 2e-3, 'and its middle is half a pixel off the grip\'s line, as the picture has it');
    const box = p => new T.Box3().setFromObject(p);
    assert.ok(Math.abs(box(prop).min.y - box(plain).min.y) < 1e-6 && Math.abs(box(prop).max.y - box(plain).max.y) < 1e-6, 'the same length, the same handle below the fist');
    assert.ok(prop.quaternion.angleTo(new T.Quaternion()) < 1e-9 && prop.position.length() === 0 && prop.children[0].quaternion.angleTo(new T.Quaternion()) < 1e-9, 'nothing is rotated as an object: a carry, the last guard and the grip check read the prop as before');
    const left = await createMinecraftSword(null, 'iron_axe', { pixels: AXE, hand: 'L' });
    assert.deepEqual(left.userData.edgeDir, [...LEAD_EDGE], 'a flat picture in the swing\'s plane is its own mirror image: the same side leads in the left hand');
  });
  it('an axe stays on its haft: seating a fist under a guard (gripAtGuard) leaves it where it is, turned or not', async () => {
    // (the archery film calls gripAtGuard on every weapon. An axe has no guard; turned about its haft, the search took
    //  its blade for one and moved the fist 0.40 m up a 1.25 m haft, until the axe said what it is)
    for (const o of [{}, { hand: 'R' }]) {
      const prop = await createMinecraftSword(null, 'iron_axe', { length: 1.25, depth: .09, pixels: AXE, ...o }), y0 = new T.Box3().setFromObject(prop).min.y;
      assert.equal(gripAtGuard(prop), 0); assert.ok(Math.abs(new T.Box3().setFromObject(prop).min.y - y0) < 1e-9);
    }
    const sword = await createMinecraftSword(null, 'iron_sword', { length: 1, pixels: SWORD });
    assert.ok(gripAtGuard(sword) > .02, 'a sword is still moved down through the fist toward its guard');
  });
  it('a sword has both edges alike: the option changes nothing', async () => {
    const a = await createMinecraftSword(null, 'iron_sword', { pixels: SWORD }), b = await createMinecraftSword(null, 'iron_sword', { pixels: SWORD, hand: 'R' });
    assert.deepEqual([...b.children[0].geometry.attributes.position.array], [...a.children[0].geometry.attributes.position.array]);
    assert.equal(b.userData.edgeDir, undefined); assert.equal(b.userData.kind, 'sword');
  });
  it('turning a copy leaves the prototype it was cloned from as it was, and turning twice does not turn it back', async () => {
    const proto = await createMinecraftSword(null, 'iron_axe', { pixels: AXE }), copy = proto.clone(true);
    copy.rotation.set(-1.42, .08, -.12); const q = copy.quaternion.clone(); // (an army's tilt, on the prop itself)
    faceHeld(copy, { hand: 'R' }); faceHeld(copy, { hand: 'R' });
    assert.ok(zRange(proto)[1] > BLADE * .99 && zRange(proto)[1] > -zRange(proto)[0], 'the prototype\'s blade is still on +Z');
    copy.rotation.set(0, 0, 0); assert.ok(-zRange(copy)[0] > BLADE * .99, 'the copy\'s blade is on -Z');
    copy.quaternion.copy(q); faceHeld(copy, { hand: 'R' }); assert.ok(copy.quaternion.angleTo(q) < 1e-9, 'the tilt on the prop is not touched');
  });
  it('what is in the prop, and what it declares in its own space, turns with it about the haft\'s line', async () => {
    const prop = await createMinecraftSword(null, 'iron_axe', { length: 1, pixels: AXE });
    const head = new T.Object3D(); head.position.set(0, .72, .2); prop.add(head);
    prop.userData.edge = [[0, .64, .17], [0, .72, .2], [0, .78, .15]]; // (cineMelee.js markAxe: the edge as three points)
    faceHeld(prop, { hand: 'R' });
    // a point 0.2 to one side of the grip's line is 0.2 + 1/54 from the haft's, and lands as far on the other side: -(0.2 + 1/27) from the grip's
    assert.ok(head.position.distanceTo(new T.Vector3(0, .72, -.2 - 1 / 27)) < 1e-6, `the head's marker is at ${head.position.toArray().map(x => x.toFixed(4))}`);
    assert.ok(Math.abs(prop.userData.edge[1][2] + .2 + 1 / 27) < 1e-6 && Math.abs(prop.userData.edge[1][1] - .72) < 1e-9);
    // a film's tip marker is put on after the item is built (the tipOf of every skill test): it is on the grip's line, where it always was
    const built = await createMinecraftSword(null, 'iron_axe', { length: 1, pixels: AXE, hand: 'R' }); const tip = new T.Object3D(); tip.position.y = 1; built.add(tip);
    assert.ok(tip.position.distanceTo(new T.Vector3(0, 1, 0)) < 1e-12);
  });
  it('an axe built from boxes says where its head is, and is turned the same way', () => {
    const right = declareHeld(boxAxe(-.17), { kind: 'axe' }); assert.deepEqual(right.userData.edgeDir, [0, 0, -1]);
    const wrong = declareHeld(boxAxe(.17), { kind: 'axe' }); assert.deepEqual(wrong.userData.edgeDir, [0, 0, 1]);
    faceHeld(wrong, { hand: 'R' });
    const middle = m => new T.Box3().setFromObject(m).getCenter(new T.Vector3());
    assert.ok(Math.abs(middle(wrong.children[1]).z + .17) < 1e-6 && Math.abs(middle(wrong.children[1]).y - .88) < 1e-6, 'the head box is now on -Z, at the same height'); assert.deepEqual(wrong.userData.edgeDir, [0, 0, -1]);
    assert.ok(middle(wrong.children[0]).distanceTo(new T.Vector3(0, .38, 0)) < 1e-6, 'its haft, on the grip\'s own line, has not moved');
    assert.equal(shapeOf(wrong).lean[2], -1);
  });
});

// ------------------------------------------------------------------ on the rig
/** A figure with the cast's proportions (the cast kit's person(): legs, torso and arms 0.75, a head 0.5 x 0.625 x 0.5). */
const figure = (name = 'guard') => makeFigure({
  name, scale: 1,
  leg: { size: [.24, .75, .24], gap: .125, faces: { all: '#555555' }, foot: { size: [.25, .1, .29], faces: { all: '#222222' } } },
  torso: { size: [.5, .75, .3], waist: .3, faces: { all: '#666666' } },
  arm: { size: [.23, .75, .23], faces: { all: '#777777' }, hand: { size: [.22, .12, .22], faces: { all: '#aa8866' } } },
  head: { size: [.5, .625, .5], neck: .01, faces: { all: '#888888' } },
});
const armed = async (o = {}, hand = 'R', it_ = 'iron_axe', pixels = AXE) => { const f = figure(); f.props.weapon = await createMinecraftSword(f['hand' + hand], it_, { length: 1, depth: .06, pixels, ...o }); return f; };
const pose = (f, q) => { poseFigure(f, { y: 0, phase: 0, stride: 0, keepIn: true, ...q }); f.updateMatrixWorld(true); return f; };
const facing = f => heldFacing(f, heldThings(f)[0]);
const dir = (f, v) => new T.Vector3(...v).transformDirection(f.props.weapon.matrixWorld);
const kinds = found => found.map(x => x.kind).sort();
/** A film of `frames` frames whose pose at frame n is `at(n)`. */
const film = (f, frames, at, extra = {}) => auditHeld({ render: t => pose(f, at(Math.round(t * 30))), cast: [f], duration: (frames - 1) / 30, fps: 30, ...extra });
const CARRY = { armR: [.15, .06], elbowR: .2, wristR: -1.5 }, CARRY_L = { armL: [.15, -.06], elbowL: .2, wristL: -1.5 };
// a chop: the axe held up behind the head, brought down ahead in four frames (the arm from overhead to level, the wrist square)
const UP = { armR: [2.7, .1], elbowR: .15, wristR: -1.57 }, DOWN = { armR: [1.2, .1], elbowR: .1, wristR: -1.57 };
const mix = (a, b, k) => Object.fromEntries(Object.keys(a).map(key => [key, Array.isArray(a[key]) ? a[key].map((x, i) => x + (b[key][i] - x) * k) : a[key] + (b[key] - a[key]) * k]));
const chop = n => n < 12 ? UP : n < 16 ? mix(UP, DOWN, (n - 11) / 4) : DOWN;

describe('the rule on the rig: where the edge faces in a real hand\'s holds', () => {
  it('the haft level ahead of a hanging arm: the edge faces the ground, in either hand', async () => {
    for (const hand of ['R', 'L']) {
      const f = pose(await armed({ hand }, hand), { ['arm' + hand]: [0, 0], ['elbow' + hand]: 0, ['wrist' + hand]: -Math.PI / 2 });
      assert.ok(dir(f, [0, 1, 0]).distanceTo(new T.Vector3(0, 0, -1)) < 1e-6, 'the haft points the way the figure faces');
      assert.ok(dir(f, f.props.weapon.userData.edgeDir).distanceTo(new T.Vector3(0, -1, 0)) < 1e-6, `${hand}: the edge faces ${dir(f, f.props.weapon.userData.edgeDir).toArray().map(x => x.toFixed(2))}, not the ground`);
      assert.ok(facing(f).back < -.99, 'straight away from the elbow');
    }
  });
  it('the haft in the forearm\'s line on an arm held out ahead: the edge on the little finger\'s side, down', async () => {
    const f = pose(await armed({ hand: 'R' }), { armR: [Math.PI / 2, 0], elbowR: 0, wristR: -Math.PI });
    assert.ok(dir(f, [0, 1, 0]).distanceTo(new T.Vector3(0, 0, -1)) < 1e-6); assert.ok(dir(f, f.props.weapon.userData.edgeDir).distanceTo(new T.Vector3(0, -1, 0)) < 1e-6);
  });
  it('as the builder laid it before, the same carry turns the edge straight back up the forearm, at the sky', async () => {
    const f = pose(await armed(), { armR: [0, 0], elbowR: 0, wristR: -Math.PI / 2 });
    assert.ok(dir(f, f.props.weapon.userData.edgeDir).distanceTo(new T.Vector3(0, 1, 0)) < 1e-6); assert.ok(facing(f).back > .99);
  });
});

describe('the check: every held thing, every frame', () => {
  it('edge-backward: a carry with the axe as it was built is named; turned for its hand it is clean', async () => {
    const found = await film(await armed(), 30, () => CARRY);
    assert.deepEqual(kinds(found), ['edge-backward']); assert.match(found[0].text, /back up the forearm/); assert.equal(found[0].who, 'guard'); assert.ok(found[0].n >= 28);
    assert.deepEqual(await film(await armed({ hand: 'R' }), 30, () => CARRY), []);
    assert.deepEqual(kinds(await film(await armed({}, 'L'), 30, () => CARRY_L)), ['edge-backward'], 'the left hand too');
    assert.deepEqual(await film(await armed({ hand: 'L' }, 'L'), 30, () => CARRY_L), []);
  });
  it('a sword is carried either way round without a finding', async () => {
    assert.deepEqual(await film(await armed({}, 'R', 'iron_sword', SWORD), 30, () => CARRY), []);
  });
  it('back-first: a chop with the axe as it was built strikes with the back of its head; turned, the edge leads', async () => {
    const found = await film(await armed(), 30, chop);
    assert.ok(found.some(x => x.kind === 'back-first'), `found ${kinds(found)}`);
    assert.deepEqual(await film(await armed({ hand: 'R' }), 30, chop), [], 'held up behind the head, brought down and held out ahead: nothing to report');
  });
  it('flat-first: the same chop with the head turned a quarter about the haft', async () => {
    const f = await armed({ edge: [1, 0, 0] }); // (declared truthfully: the edge is on the prop's +X, square to the swing)
    assert.ok((await film(f, 30, chop)).some(x => x.kind === 'flat-first'));
  });
  it('a wind-up is not a blow: the axe goes up and back with its edge behind it, and nothing is reported', async () => {
    const found = await film(await armed({ hand: 'R' }), 30, n => chop(27 - n)); // (the chop played backwards: from level ahead to overhead)
    assert.deepEqual(found, []);
  });
  it('one fast frame is not a blow: an axe held up whose arm settles for a frame is not struck with', async () => {
    // (the camera-shots guard holds his axe overhead for 0.3 s before he chops; in one frame of that hold its head
    //  moved at 7 m/s and the first check called it a blow led by the flat. A strike is 3 frames.)
    const ON = { armR: [2.7 - .4, .1], elbowR: .15, wristR: -1.57 }; // (the arm 0.4 rad forward in ONE frame: about half a metre at the head, 15 m/s)
    const jolt = n => n < 15 ? UP : ON;
    const f = await armed({ edge: [1, 0, 0] }); // (its edge square to the swing: any blow with it is flat-first)
    assert.deepEqual((await film(f, 30, jolt)).filter(x => x.kind === 'flat-first' || x.kind === 'back-first'), []);
    assert.ok((await film(f, 30, chop)).some(x => x.kind === 'flat-first'), 'the four-frame chop with the same axe still is');
  });
  it('wrong-end: an axe or a sword held by its working end', async () => {
    for (const [name, px] of [['iron_axe', AXE], ['iron_sword', SWORD]]) {
      const f = await armed({ hand: 'R' }, 'R', name, px); f.props.weapon.rotation.z = Math.PI; f.props.weapon.position.y = .8; // (end for end, the head in the fist)
      const found = await film(f, 10, () => CARRY);
      assert.ok(found.some(x => x.kind === 'wrong-end'), `${name}: found ${kinds(found)}`);
    }
    assert.ok(!(await film(await armed({ hand: 'R' }, 'R', 'iron_sword', SWORD), 10, () => CARRY)).length);
  });
  it('unmarked: an axe that declares nothing is named, and is still read by its shape', async () => {
    const f = figure(); f.props.axe = boxAxe(.17); f.handR.add(f.props.axe); // (head on +Z: the wrong side)
    assert.deepEqual(kinds(await film(f, 30, () => CARRY)), ['edge-backward', 'unmarked']);
    const g = figure(); g.props.axe = boxAxe(-.17); g.handR.add(g.props.axe);
    assert.deepEqual(kinds(await film(g, 30, () => CARRY)), ['unmarked']);
    declareHeld(g.props.axe, { kind: 'axe' }); assert.deepEqual(await film(g, 30, () => CARRY), []);
  });
  it('mismarked: a prop turned inside after it was marked', async () => {
    const f = await armed({ hand: 'R' }); f.props.weapon.children[0].rotation.y = Math.PI; // (the blade back on +Z; the prop still says -Z)
    assert.ok((await film(f, 5, () => CARRY)).some(x => x.kind === 'mismarked'));
  });
  it('upside-down: a torch carried flame down', async () => {
    const torch = () => { const f = figure(), g = new T.Group(); g.add(new T.Mesh(new T.BoxGeometry(.06, .7, .06), new T.MeshBasicMaterial())); g.children[0].position.y = .2; g.userData.hold = 'upright'; f.handR.add(g); f.props.torch = g; return f; };
    assert.deepEqual(await film(torch(), 10, () => ({ armR: [.3, .06], elbowR: .4 })), [], 'left to the carry it stands in the fist');
    assert.deepEqual(kinds(await film(torch(), 10, () => ({ armR: [.3, .06], elbowR: .4, wristR: -3.1 }))), ['upside-down'], 'a scene that takes the wrist and points it at the ground');
  });
  it('a shield says which way up it is; a plain board is not held to it, one with a device is carried top rim up', async () => {
    const f = figure(), s = createMinecraftShield(f.handL, {}); f.props.shield = s;
    assert.deepEqual(s.userData.up, [0, 0, -1]); assert.equal(s.userData.kind, 'shield');
    const free = q => { poseFigure(f, { y: 0, phase: 0, stride: 0, ...q }); f.updateMatrixWorld(true); }; // (the rig's own carry, not the test's keepIn)
    const top = () => new T.Vector3(...s.userData.up).transformDirection(s.matrixWorld).y, face = () => new T.Vector3(0, -1, 0).transformDirection(s.matrixWorld);
    free({ armL: [0, 0], elbowL: Math.PI / 2, wristL: 0 }); assert.ok(top() > .99, 'in a guard, the forearm level ahead, the top rim is up');
    // the side carry (no wrist posed) hangs a plain board top rim down: it is the same either way up, and nothing is reported
    free({}); assert.ok(top() < -.99); assert.ok(face().x < -.99, 'its face looks out from the left side');
    assert.deepEqual(await auditHeld({ render: () => free({}), cast: [f], duration: .3 }), []);
    // a board with a device is carried the right way up, its face still out
    s.userData.device = true; free({}); assert.ok(top() > .99, `the top rim points ${top().toFixed(2)}`); assert.ok(face().x < -.99);
    assert.deepEqual(await auditHeld({ render: () => free({}), cast: [f], duration: .3 }), []);
    // and a scene that takes the wrist and turns the board half round about its own face, top rim down, is named
    assert.deepEqual(kinds(await auditHeld({ render: () => free({ armL: [0, 0], elbowL: Math.PI / 2, wristL: [0, Math.PI, 0] }), cast: [f], duration: .3 })), ['upside-down']);
  });
  it('a crowd\'s template is read as it stands: the tilt is on the prop, and every copy carries it so', async () => {
    const tpl = async o => { const f = figure('rank'); f.props.axe = await createMinecraftSword(f.handR, 'iron_axe', { length: 1, pixels: AXE, ...o }); f.props.axe.rotation.set(-1.42, .08, -.12); return pose(f, {}); };
    const found = await auditHeld({ render: () => {}, cast: [], duration: 0, templates: [{ name: 'the rank', fig: await tpl({}) }] });
    assert.deepEqual(kinds(found), ['edge-backward']); assert.match(found[0].text, /template/);
    assert.deepEqual(await auditHeld({ render: () => {}, cast: [], duration: 0, templates: [{ name: 'the rank', fig: await tpl({ hand: 'R' }) }] }), []);
  });
});
