// The cast kit's painted face, cleaned by surfaceFigure (src/cinema/cineFigureSurface.js; CHARACTER_SURFACE.md section 4),
// is redrawn as noise by the kit whenever its expression changes and cleaned again. An expression that comes round
// again (a blink, a line spoken twice) must show exactly the pixels it had the first time, and the pixels of a face
// set to that expression afresh: the cleaned picture of an expression is kept instead of being worked out again
// (outputs/skill-tests/theater-speed/round-01: twelve soldiers' faces were 3-5 ms a frame of a 13-figure shot).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { makeFigure } from '../src/cinema/ironFigure.js';

// a canvas for Node that behaves like a browser's where it matters here: getImageData hands back a COPY, putImageData writes
class Canvas {
  constructor() { this._w = 1; this._h = 1; this.data = new Uint8ClampedArray(4); }
  get width() { return this._w; } set width(v) { this._w = Math.max(1, v | 0); this.data = new Uint8ClampedArray(this._w * this._h * 4); }
  get height() { return this._h; } set height(v) { this._h = Math.max(1, v | 0); this.data = new Uint8ClampedArray(this._w * this._h * 4); }
  getContext() {
    const c = this;
    return this._ctx ??= {
      fillStyle: '#000', imageSmoothingEnabled: false, reads: 0,
      fillRect(x, y, w, h) {
        const s = String(this.fillStyle); let rgb;
        if (s[0] === '#') { const n = parseInt(s.slice(1), 16); rgb = [n >> 16, n >> 8 & 255, n & 255]; } else rgb = s.match(/[\d.]+/g).slice(0, 3).map(Number);
        const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y)), x1 = Math.min(c._w, Math.round(x + w)), y1 = Math.min(c._h, Math.round(y + h));
        for (let v = y0; v < y1; v++) for (let u = x0; u < x1; u++) { const i = (v * c._w + u) * 4; c.data[i] = rgb[0]; c.data[i + 1] = rgb[1]; c.data[i + 2] = rgb[2]; c.data[i + 3] = 255; }
      },
      clearRect() { c.data.fill(0); },
      getImageData(x, y, w, h) { this.reads++; return { data: c.data.slice(), width: w, height: h }; },
      createImageData(w, h) { return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; },
      putImageData(im) { c.data.set(im.data); },
    };
  }
}
const before = globalThis.document;
globalThis.document = { createElement: () => new Canvas() };
const S = await import('../src/cinema/cineFigureSurface.js');
test.after(() => { globalThis.document = before; });

const rnd = (a, b, s) => { let h = Math.imul(a * 73856093 ^ b * 19349663 ^ s * 83492791, 2654435761); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
/** A block person with the kit's kind of face: skin as noise on 16 x 20, eyes, brows and a mouth on one plane, redrawn by set(e). */
function kitFigure() {
  const f = makeFigure({ name: 'soldier', leg: { size: [.24, .75, .24], faces: { all: '#353c52' } }, torso: { size: [.5, .75, .3], waist: .3, faces: { all: '#3a4258' } },
    arm: { size: [.23, .75, .23], faces: { all: '#3a4258' }, hand: { size: [.22, .12, .22], faces: { all: '#c58a66' } } }, head: { size: [.5, .625, .5], neck: .01, faces: { all: '#c58a66' } } });
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 160;
  const ctx = cv.getContext('2d'), tex = new T.CanvasTexture(cv), skin = [190, 142, 110];
  const plane = new T.Mesh(new T.PlaneGeometry(.5, .625), new T.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: .5 })); f.head.add(plane);
  const P = (x, y, c, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(x * 8, y * 8, w * 8, h * 8); };
  let last = null, drawn = 0;
  f.face = { plane, get drawn() { return drawn; }, set(e = {}) {
    const key = JSON.stringify(e); if (key === last) return; last = key; drawn++;          // (as the kit: nothing is drawn when nothing changed)
    for (let y = 0; y < 20; y++) for (let x = 0; x < 16; x++) P(x, y, 'rgb(' + skin.map(v => Math.round(v * (1 + .12 * (rnd(x, y, 7) - .5)))).join(',') + ')');
    const open = e.eyeOpen ?? 1;
    for (const x0 of [2, 10]) { if (open > .5) { P(x0, 8, '#ebe6de', 4, 2); P(x0 + 1, 8, '#2a7e56', 2, 2); } else P(x0, 9, '#3a2010', 4, 1); P(x0, 6, '#3a2010', 4, 1); }
    P(5, 17, e.mouthOpen ? '#2a0e0a' : '#7a5844', 6, e.mouthOpen ? 2 : 1);
    tex.needsUpdate = true;
  } };
  return { f, cv, ctx, plane };
}

test('an expression that comes round again shows the pixels it had the first time, without the canvas being read again', () => {
  const A = kitFigure(); A.f.face.set({});
  S.surfaceFigure(A.f, { skin: '#be8e6e' });
  const pic = k => k.cv.data.slice(), floor = k => k.plane.material.emissiveMap.image.data.slice(), same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  A.f.face.set({ eyeOpen: 1 }); const open = pic(A), openFloor = floor(A);
  // the eyes shut: the picture changes (the whites at (2..5, 8) give way to skin tones and a lid line)
  A.f.face.set({ eyeOpen: 0 }); const shut = pic(A);
  assert.equal(same(open, shut), false);
  const i = (8 * 8 + 4) * 128 * 4 + (3 * 8 + 4) * 4; assert.deepEqual([...open.slice(i, i + 3)], [42, 126, 86], 'open: the iris #2a7e56'); assert.notDeepEqual([...shut.slice(i, i + 3)], [42, 126, 86], 'shut: no iris');
  // open again: the kit redraws its noise; the picture and the floor are the first ones, and the canvas was not read to make them
  const reads = A.ctx.reads, drawn = A.f.face.drawn;
  A.f.face.set({ eyeOpen: 1 });
  assert.equal(A.f.face.drawn, drawn + 1, 'the kit did redraw the face');
  assert.equal(same(pic(A), open), true, 'the picture of the open eyes'); assert.equal(same(floor(A), openFloor), true, 'and its floor');
  assert.equal(A.ctx.reads, reads, 'put back from what was kept');
  // and they are the pixels of a face that is set to that expression afresh
  const B = kitFigure(); B.f.face.set({});
  S.surfaceFigure(B.f, { skin: '#be8e6e' }); B.f.face.set({ eyeOpen: 1 });
  assert.equal(same(pic(B), open), true);
  // an expression never seen is worked out: its skin is clean (no more than six skin tones on the face, where the kit's noise has dozens)
  A.f.face.set({ eyeOpen: 1, mouthOpen: 1 });
  const tones = new Set(); for (let y = 0; y < 20; y++) for (let x = 0; x < 16; x++) { const k = ((y * 8 + 4) * 128 + x * 8 + 4) * 4, d = A.cv.data; tones.add(d[k] << 16 | d[k + 1] << 8 | d[k + 2]); }
  assert.ok(tones.size <= 6 + 5, `${tones.size} colours on the face`);   // six skin tones at most, and white, iris, brow, lips, the open mouth
  // seventeen more expressions push the first out of the sixteen kept: it is worked out again, to the same pixels
  for (let k = 1; k <= 17; k++) A.f.face.set({ eyeOpen: 1, browY: k });
  const r2 = A.ctx.reads; A.f.face.set({ eyeOpen: 1 });
  assert.ok(A.ctx.reads > r2, 'worked out again'); assert.equal(same(pic(A), open), true);
});
