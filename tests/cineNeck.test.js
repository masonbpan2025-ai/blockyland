// The head turns above what the shoulders wear (film/README.md, general guideline 8; src/cinema/cineBodies.js
// neckClashes). The user, 2026-11-27, on a northern lord's fur collar: "when people turn the head the scarf looks like
// something stuck in the neck and penetrate throught the head". Expected depths are worked by hand from the boxes.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';

// the cast paints its faces and cloth on canvases: one that takes the paint and keeps nothing is enough here
class Ctx { getImageData(x, y, w, h) { return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } createImageData(w, h) { return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } measureText() { return { width: 1 }; } createLinearGradient() { return { addColorStop() {} }; } createRadialGradient() { return { addColorStop() {} }; } createPattern() { return null; } }
class Canvas { constructor() { this.width = 300; this.height = 150; this.style = {}; } getContext() { return this._c ??= new Proxy(new Ctx(), { get: (t, k) => (k in t ? t[k] : typeof k === 'string' ? () => {} : undefined), set: (t, k, v) => { t[k] = v; return true; } }); } toDataURL() { return ''; } addEventListener() {} }
const before = globalThis.document;
globalThis.document = { createElement: () => new Canvas(), createElementNS: () => new Canvas() };
test.after(() => { globalThis.document = before; });
const { makeFigure, poseFigure, part } = await import('../src/cinema/ironFigure.js');
const { neckClashes } = await import('../src/cinema/cineBodies.js');
const C = await import('../src/cinema/brokenCastGemini4.js');

// the cast's person: torso 0.5 x 0.75 x 0.3 bending at 0.3 of its height, so the shoulder line is 0.525 above the chest
// bone and the head (0.5 x 0.625 x 0.5) sits on a pivot 1 cm above it
const figure = () => {
  const f = makeFigure({ name: 'lord', leg: { size: [.24, .75, .24], faces: { all: '#444444' } }, torso: { size: [.5, .75, .3], waist: .3, faces: { all: '#555555' } },
    arm: { size: [.22, .75, .22], faces: { all: '#666666' } }, head: { size: [.5, .625, .5], neck: .01, faces: { all: '#888888' } } });
  poseFigure(f, { x: 0, z: 0, yaw: 0, phase: 0, stride: 0 });
  return f;
};

test('a collar standing round the bottom of the head is entered by the head, as deep as the collar is wider than it', () => {
  const f = figure();
  part(f.chest, [.66, .16, .44], [0, .66, 0], '#eeeeee'); // the old fur collar: y 0.58-0.74, 8 cm past each side of the head
  const c = neckClashes(f);
  assert.equal(c.length, 1);
  // facing ahead the head's sides (x = ±0.25) are 8 cm inside the collar's sides (±0.33), 8 cm from its top and bottom
  assert.ok(Math.abs(c[0].depth - .08) < .01, `depth ${c[0].depth}`);
});

test('a mantle whose top is 4 cm under the shoulder line is clear of every turn and nod a face gives the head', () => {
  const f = figure();
  part(f.chest, [.56, .14, .42], [0, .525 - .04 - .07, 0], '#eeeeee');
  assert.deepEqual(neckClashes(f), []);
});

test('a mantle at the shoulder line is caught by a nod: the head drops 4 cm at its front edge', () => {
  const f = figure();
  part(f.chest, [.56, .14, .42], [0, .525 - .07, 0], '#eeeeee'); // top exactly at the shoulder line
  const c = neckClashes(f);
  assert.equal(c.length, 1);
  // a nod of 0.2 rad lowers the head's bottom by 0.21 * sin(0.2) = 4.2 cm at the mantle's front (z = -0.21), less the
  // 1 cm the head's pivot stands above the line: about 3 cm inside
  assert.ok(c[0].pitch < 0 && c[0].depth > .02 && c[0].depth < .045, JSON.stringify(c[0]));
});

test('what stands beside the head outside the circle its corners sweep (0.354 m) is clear; inside it is struck by a turn', () => {
  const out = figure(); part(out.chest, [.03, .2, .03], [.33, .62, .22], '#eeeeee'); // radius 0.397
  assert.deepEqual(neckClashes(out), []);
  const near = figure(); part(near.chest, [.03, .2, .03], [.22, .62, .22], '#eeeeee'); // radius 0.311: facing ahead it is clear,
  const c = neckClashes(near);                                                         // a turn brings a corner through it
  assert.equal(c.length, 1);
  assert.notEqual(c[0].yaw, 0);
});

test('a glow and what the head itself wears are not counted as things the shoulders wear', () => {
  const f = figure();
  const glow = new T.Mesh(new T.BoxGeometry(.6, .3, .6), new T.MeshBasicMaterial({ transparent: true, opacity: .3 }));
  glow.position.y = .7; f.chest.add(glow);
  part(f.head, [.58, .7, .58], [0, .3, 0], '#333333'); // a hood on the head turns with it
  assert.deepEqual(neckClashes(f), []);
});

test('every figure of episode 1\'s cast turns its head clear of what its shoulders wear', () => {
  const makers = [C.emperor, C.consort, C.vesper, C.bram, C.pell, C.herald, C.jester, C.maren, C.mordrek, C.princeIlian, C.princeValen,
    C.ignis, C.vira, C.bogAssassin, C.florin, C.aaron, C.george, C.tusker, () => C.jinWarden(0), C.jinZhaoRider, C.jinHanSmith, C.vexAhl,
    ...[0, 1, 7, 11].map(i => () => C.citadelGuard(i, i < 7 ? 'spear' : 'sword')), () => C.courtier(0), () => C.qinSoldier(0, 'crossbow'),
    () => C.qinSoldier(5, 'pike'), () => C.bogArcher(0), () => C.bogBoatman(0), () => C.qiScholar(0), () => C.qiMariner(0), () => C.yanScout(0),
    () => C.yanScout(1), () => C.piglinBrute(0), () => C.witherCultist(0), () => C.endWalker(1)];
  const found = [];
  for (const make of makers) {
    const f = make(); poseFigure(f, { x: 0, z: 0, yaw: 0, phase: 0, stride: 0 });
    for (const c of neckClashes(f)) found.push(`${f.name}: ${c.piece} ${(c.depth * 100).toFixed(1)} cm at yaw ${c.yaw}, pitch ${c.pitch}`);
  }
  assert.deepEqual(found, []);
});
