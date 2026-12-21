// What a hand carries stays out of the body as it moves, and people have hair (film/guides/CHARACTER_DESIGN.md). The
// user, 2026-11-27: "they didn't hold their weapons in a natural way, for example End-Walker's sword is held in his arm
// ... when Ignis walk, the cross bow can go through his leg, as the Qin soldier walk the spear can go through his arm",
// and "most characters should have hair like Steve ... unless the story suggested that the character should not".
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';

class Ctx { getImageData(x, y, w, h) { return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } createImageData(w, h) { return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } measureText() { return { width: 1 }; } createLinearGradient() { return { addColorStop() {} }; } createRadialGradient() { return { addColorStop() {} }; } createPattern() { return null; } }
class Canvas { constructor() { this.width = 300; this.height = 150; this.style = {}; } getContext() { return this._c ??= new Proxy(new Ctx(), { get: (t, k) => (k in t ? t[k] : typeof k === 'string' ? () => {} : undefined), set: (t, k, v) => { t[k] = v; return true; } }); } toDataURL() { return ''; } addEventListener() {} }
const before = globalThis.document;
globalThis.document = { createElement: () => new Canvas(), createElementNS: () => new Canvas() };
test.after(() => { globalThis.document = before; });
const { makeFigure, poseFigure, part } = await import('../src/cinema/ironFigure.js');
const { carryClashes } = await import('../src/cinema/cineBodies.js');
const C = await import('../src/cinema/brokenCastGemini4.js');
const { carryAsDesigned } = await import('../src/cinema/broken-blocks/episode-1/brokenDressGemini4.js');

const figure = () => makeFigure({ name: 'soldier', leg: { size: [.24, .75, .24], faces: { all: '#444444' } }, torso: { size: [.5, .75, .3], waist: .3, faces: { all: '#555555' } },
  arm: { size: [.22, .75, .22], faces: { all: '#666666' } }, head: { size: [.5, .625, .5], neck: .01, faces: { all: '#888888' } } });
const pose = f => q => poseFigure(f, q);
/** A 2 m pole in the right fist: 0.5 m of it below the grip, 1.5 m above. */
const pole = f => { const g = new T.Group(); f.handR.add(g); part(g, [.06, 2, .06], [0, .5, 0], '#5a3a22'); g.userData.hold = 'upright'; return g; };
/** A 0.9 m blade straight out of the fist along the hand's +Y, as the kit's swords are built. */
const blade = f => { const g = new T.Group(); f.handR.add(g); part(g, [.08, .9, .02], [0, .5, 0], '#c8ccd0'); return g; };

test('a pole stood upright in a hanging fist runs up through its own arm (the arm the older check left out)', () => {
  const f = figure(); pole(f);
  const c = carryClashes(f, pose(f));
  // the fist hangs under the shoulder, so the upright shaft stands in the arm's own line: the upper arm is 0.22 thick
  // round it, the shaft's points 11 cm inside at most
  assert.ok(c.some(x => x.part === 'armR' && x.depth > .06), JSON.stringify(c));
});

test('carried as designed (the forearm level, the fist ahead of the shoulder) the pole stands in front of the arm', () => {
  const f = figure(); pole(f); f.userData.carryArms = true;
  assert.deepEqual(carryClashes(f, pose(f)), []);
});

test('a blade built along the hand lies up the forearm; carried as a blade it points forward and down, clear', () => {
  const f = figure(), b = blade(f);
  assert.ok(carryClashes(f, pose(f)).some(x => x.part === 'foreR'));
  b.userData.hold = 'blade'; f.userData.carryArms = true;
  assert.deepEqual(carryClashes(f, pose(f)), []);
  // and its point stays above the ground standing: forward and down at 35 degrees from a fist 0.69 m up
  poseFigure(f, { x: 0, z: 0, yaw: 0 }); f.updateWorldMatrix(true, true);
  const tip = b.localToWorld(new T.Vector3(0, .95, 0));
  assert.ok(tip.y > .05 && tip.z < -.5, tip.toArray().join(', '));
});

test('a scene that poses the arm owns it: the carry does not move an arm it was given', () => {
  const f = figure(); pole(f); f.userData.carryArms = true;
  poseFigure(f, { x: 0, z: 0, yaw: 0, armR: [1.4, .2], elbowR: .3 });
  assert.equal(+f.armR.rotation.x.toFixed(2), 1.4);
});

const CAST = { emperor: C.emperor, consort: C.consort, vesper: C.vesper, bram: C.bram, pell: C.pell, herald: C.herald, jester: C.jester, maren: C.maren, mordrek: C.mordrek,
  princeIlian: C.princeIlian, princeValen: C.princeValen, ignis: C.ignis, vira: C.vira, bogAssassin: C.bogAssassin, florin: C.florin, aaron: C.aaron, george: C.george, tusker: C.tusker,
  jinWarden: () => C.jinWarden(0), jinZhaoRider: C.jinZhaoRider, jinHanSmith: C.jinHanSmith, vexAhl: C.vexAhl, guardSpear: () => C.citadelGuard(1, 'spear'), guardSword: () => C.citadelGuard(8, 'sword'),
  courtier: () => C.courtier(0), qinCrossbow: () => C.qinSoldier(0, 'crossbow'), qinPike: () => C.qinSoldier(5, 'pike'), bogArcher: () => C.bogArcher(0), bogBoatman: () => C.bogBoatman(0),
  qiScholar: () => C.qiScholar(0), qiMariner: () => C.qiMariner(0), yanScout: () => C.yanScout(1), piglinBrute: () => C.piglinBrute(0), witherCultist: () => C.witherCultist(0), endWalker: () => C.endWalker(1) };

test('every figure of episode 1, carrying as the film dresses it, keeps what it holds out of its body standing, walking and running', () => {
  const found = [];
  for (const [n, make] of Object.entries(CAST)) {
    const f = make(); carryAsDesigned(f);
    for (const c of carryClashes(f, pose(f))) found.push(`${n}: ${c.prop} in ${c.part} ${(c.depth * 100).toFixed(0)} cm (${c.gait})`);
  }
  assert.deepEqual(found, []);
});

// who has no hair, and why (the story's, not an accident of the build): the game's illagers, piglins, endermen and
// wither skeletons have none; a hood, a helmet or a cap covers the head
// (the Qin soldiers had 'a pillager' here until the user, 2026-12-03, on the cast page: "Qin soldier doesn't have hair")
const HAIRLESS = { ignis: 'a pillager', tusker: 'a piglin', piglinBrute: 'a piglin', vexAhl: 'the End-Walkers\' lord',
  endWalker: 'an End-Walker', witherCultist: 'a hooded wither cultist', bram: 'a helmet', guardSpear: 'a helmet', guardSword: 'a helmet', aaron: 'a hood', bogAssassin: 'a hood',
  bogArcher: 'a hood', bogBoatman: 'a hood', jester: 'a jester\'s cap', vira: 'a witch\'s hat' };
test('every person of episode 1 has hair like Steve\'s, on the head and across the top of the face, unless the story says otherwise', () => {
  const bald = [];
  for (const [n, make] of Object.entries(CAST)) {
    if (HAIRLESS[n]) continue;
    const k = make().userData.kit ?? {};
    if (!k.hair || !k.face?.hair) bald.push(n);
  }
  assert.deepEqual(bald, []);
});

// ------------------------------------------------------------------ what a hand carries stays off the face
// (build-critic round 01, cast-01: carried 0.6 m ahead of the shoulder inside its line, every long thing crossed the
// face from a three-quarter lens: Tusker's axe as the user saw it at 8:43, "His arm should be more forward"). The game's
// own items are built from their pictures here, as the cast page builds them.
const { faceClear, FACE_LENSES } = await import('../src/cinema/cineBodies.js');
const { CARRY } = await import('../src/cinema/ironFigure.js');
const fs = await import('node:fs'), zlib = await import('node:zlib'), nodePath = await import('node:path');
function readItemPng(file) {
  const b = fs.readFileSync(file); let o = 8, ihdr = null, plte = null, trns = null; const idat = [];
  while (o < b.length) { const len = b.readUInt32BE(o), type = b.toString('ascii', o + 4, o + 8), body = b.subarray(o + 8, o + 8 + len); if (type === 'IHDR') ihdr = body; if (type === 'PLTE') plte = body; if (type === 'tRNS') trns = body; if (type === 'IDAT') idat.push(body); o += 12 + len; }
  const w = ihdr.readUInt32BE(0), h = ihdr.readUInt32BE(4), depth = ihdr[8], kind = ihdr[9];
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

test('a pole carried 0.6 m ahead of the shoulder inside its line hides the face from the three-quarter lens on its side', () => {
  // by hand: the shaft stands about 0.4 m out and 0.6 m ahead of the head's middle, so from a lens atan(0.4 / 0.6) =
  // 34 degrees round to its side it is in line with the face; seen straight on it stands outside the 0.25 m half-face
  const f = figure(); pole(f); f.userData.carryArms = true; f.userData.carry = { upright: CARRY.upright };
  const seen = faceClear(f, pose(f), { limit: 0 });
  assert.ok(seen.some(c => c.angle === 30 || c.angle === 45), JSON.stringify(seen));
  assert.ok(!faceClear(f, pose(f), { angles: [0, -30, -45], limit: .02 }).length, 'straight on and from the other side the face is clear');
});

test('every armed figure of episode 1, with the game\'s own items, keeps them off its face and out of its body (0, 30, 45 degrees; stand, walk, run)', async () => {
  // the cast page's own build (brokenCastIndexGemini4.js buildEntry: the kit, the game's items, the dressing), with
  // the item pictures read from public/assets/items
  const prevDoc = globalThis.document, hadImage = 'Image' in globalThis, prevImage = globalThis.Image;
  const root = nodePath.resolve(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
  globalThis.Image = class { set src(u) { this._u = u; setTimeout(() => { try { this._px = readItemPng(nodePath.join(root, 'public', u.replace(/^\/+/, ''))); this.naturalWidth = this._px.width; this.naturalHeight = this._px.height; this.onload?.(); } catch (e) { this.onerror?.(e); } }); } get src() { return this._u; } };
  const canvas = () => { const c = new Canvas(), ctx = c.getContext(); ctx.drawImage = img => { ctx._img = img; }; ctx.getImageData = (x, y, w, h) => ctx._img?._px ?? { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; return c; };
  globalThis.document = { createElement: canvas, createElementNS: canvas };
  try {
    const { CAST: ENTRIES, buildEntry } = await import('../src/cinema/broken-blocks/episode-1/brokenCastIndexGemini4.js');
    const found = [];
    let armed = 0;
    for (const e of ENTRIES) {
      const { figure: f } = await buildEntry(e);
      if (!f.spec?.torso || !['L', 'R'].some(k => f['hand' + k]?.children.some(c => c.visible !== false))) continue;
      armed++;
      // (an archer of the archery kit carries its bow by archer.carry, as the film and the cast page pose it: fig.userData.castPose)
      const P = f.userData?.castPose ?? pose(f);
      for (const c of faceClear(f, P)) found.push(`${e.id}: ${c.prop} hides ${(c.covered * 100).toFixed(0)}% of the face from ${c.angle} degrees (${c.gait})`);
      for (const c of carryClashes(f, P)) found.push(`${e.id}: ${c.prop} in ${c.part} ${(c.depth * 100).toFixed(0)} cm (${c.gait})`);
    }
    assert.ok(armed >= 25, `only ${armed} armed figures were built`);
    assert.equal(FACE_LENSES.length, 5);
    assert.deepEqual(found, []);
  } finally { if (hadImage) globalThis.Image = prevImage; else delete globalThis.Image; globalThis.document = prevDoc; } // (the runner shares one process between test files)
});
