// Facial acting for film figures (src/cinema/cineFaceAct.js; film/guides/FACIAL_ACTING.md).
// Expected values are not taken from the code. They come from:
//   - the reference animation outputs/references/pillager-invasion, shots 1 and 11, read frame by frame at 30 fps
//     (NOTES.md; FACIAL_ACTING.md "What the reference does"): on its 8-pixel-wide faces an eye is 2 pixels wide (a
//     quarter of the face) and 2 tall when wide open, an iris half the eye's width, a brow as wide as the eye and about
//     half a pixel thick; a change of expression begins with the eyes (a blink of 4 frames, or a dart), the brows and
//     mouth follow 2-4 frames later and have arrived 6-9 frames after the eyes began; the head follows;
//   Round 02 re-read both shots frame by frame (outputs/skill-tests/facial-acting/round-01/critic/reference-notes.md
//   and the builder's own sheets agree): a set face moves brows, lids and head together over 4 frames, each frame about
//   a quarter of the way; a jolt goes mouth (frame 56), brows (57), blink (60-62), wide eyes (64), the mouth open 8
//   frames and shut by 72; only a look is led by the eyes. Features are near black on the skin (brow luma 22, mouth 26
//   on skin 65-114) and a wide eye is 1.35-1.5 px of the square face's 8 (17-19 % of its height).
//   - people: 12-30 blinks a minute at rest (0.2-0.5 a second), each 0.1-0.2 s (3-5 frames at 24 fps); an eye turns
//     about 35 degrees to the side before the head must.
// Faces are measured on the built geometry (bounding boxes of the pieces), as a viewer would measure a frame.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {
  createActingFace, installActingFace, emotionPose, EMOTIONS, faceTrack, applyFace, faceScript, auditFaces,
  poseFromExpression, eyeDirection, eyePoint, nearestEmotion, skinPixels, faceKeySide, faceKey, faceLook, auditPaintedFaces,
  replacePaintedFace, WHITE_CAP, auditFaceDesign, hairMask, beardColour, browColour, luma, contrastFaults, FACE_TIMING, FACE_RULES, saturationOf, hueGap,
  faceFor, faceDistance, auditCastVariety, VARIETY_RULES, ORIGINS, auditFaceClosed, facePieces, headPieces, CLOSED,
} from '../src/cinema/cineFaceAct.js';
import { lightDirection } from '../src/cinema/cineLook.js';
import { EXPRESSIONS, mixExpression } from '../src/cinema/claudeFace.js';
import { layerConflicts, watchLayers } from '../src/outfitLayers.js';

const FPS = 24, F = 1 / FPS;
const W = .5, PX = W / 8;

// ---- measuring a built face: boxes of its pieces in the face's own frame, in face pixels
function boxOf(face, name) {
  const m = face.group.getObjectByName('face:' + name); if (!m || !m.visible) return null;
  face.group.updateMatrixWorld(true);
  const b = new T.Box3().setFromObject(m), inv = face.group.matrixWorld.clone().invert(); b.applyMatrix4(inv);
  return { x0: b.min.x / PX, x1: b.max.x / PX, y0: b.min.y / PX, y1: b.max.y / PX, w: (b.max.x - b.min.x) / PX, h: (b.max.y - b.min.y) / PX, cy: (b.min.y + b.max.y) / 2 / PX, z0: b.min.z, z1: b.max.z, mesh: m };
}
/** The height of the visible eye (between the lids), px. */
function eyeOpening(face, s = 1) {
  const white = boxOf(face, 'white' + s), up = boxOf(face, 'lidU' + s), lo = boxOf(face, 'lidL' + s);
  return Math.max(0, (up ? up.y0 : white.y1) - (lo ? lo.y1 : white.y0));
}
/** A brow's centre height, and how far its inner end sits below its outer end (px; > 0: a scowl). */
function brow(face, s = 1) {
  const m = face.group.getObjectByName('face:brow' + s); face.group.updateMatrixWorld(true);
  const inv = face.group.matrixWorld.clone().invert(), end = x => new T.Vector3(x, 0, 0).applyMatrix4(m.matrixWorld).applyMatrix4(inv);
  const a = end(-.5), b = end(.5), inner = Math.abs(a.x) < Math.abs(b.x) ? a : b, outer = inner === a ? b : a;
  return { y: (a.y + b.y) / 2 / PX, innerDrop: (outer.y - inner.y) / PX };
}
/** The lip line as it is drawn: its cross-sections from the figure's left corner to its right, px ({ x, top, bot, mid }). */
function lipLine(face, name = 'lip') {
  const m = face.group.getObjectByName('face:' + name), pos = m.geometry.attributes.position, out = [];
  for (let i = 0; i < pos.count; i += 2) out.push({ x: pos.getX(i) / PX, top: pos.getY(i) / PX, bot: pos.getY(i + 1) / PX, mid: (pos.getY(i) + pos.getY(i + 1)) / 2 / PX });
  return out;
}
/** How far the corners of the mouth stand above its middle (px; < 0: below), each corner on its own. */
function corners(face) { const l = lipLine(face), n = l.length, mid = l[n >> 1].mid; return [l[0].mid - mid, l[n - 1].mid - mid]; }
const faceOf = name => { const f = createActingFace({}, { size: [W, W] }); f.pose(emotionPose(name)); return f; };

/** A stand-in figure: a head on a body, with an acting face (the parts applyFace and the audit use). */
function figure(name = 'a', at = [0, 0, 0], yaw = 0) {
  const fig = new T.Group(); fig.name = name; fig.position.set(...at); fig.rotation.y = yaw;
  fig.head = new T.Group(); fig.head.position.y = 1.4; fig.head.rotation.order = 'YXZ'; fig.add(fig.head);
  fig.spec = { head: { size: [.5, .5, .5] } };
  const skull = new T.Mesh(new T.BoxGeometry(.5, .5, .5), new T.MeshStandardMaterial({ color: '#d9a47c' })); skull.position.y = .25; fig.head.add(skull);
  installActingFace(fig, { skin: '#d9a47c' }, { surface: 0 });
  fig.reset = () => fig.head.rotation.set(0, 0, 0); // a film's rig poses the head from scratch each frame
  fig.updateMatrixWorld(true);
  return fig;
}

describe('a face that reads at film distance', () => {
  it('has eyes, irises and brows as large as the reference: an eye a quarter of the face wide, a fifth of its height wide open', () => {
    for (const [size, rows] of [[[W, W], 8], [[W, W * 1.25], 10]]) { // a square head and the cast's tall one
      const f = createActingFace({}, { size }); f.pose(emotionPose('alarm'));
      const white = boxOf(f, 'white1'), iris = boxOf(f, 'iris1'), b = boxOf(f, 'brow1');
      assert.ok(white.w / 8 >= .22 && white.w / 8 <= .3, `eye width ${(white.w / 8).toFixed(2)} of the face (reference 0.24)`);
      const tall = eyeOpening(f) / rows;
      assert.ok(tall >= .16 && tall <= .22, `${rows} rows: a wide-open eye is ${eyeOpening(f).toFixed(2)} px, ${(tall * 100).toFixed(0)} % of the face's height (reference 17-19 %)`);
      assert.ok(iris.w / white.w >= .4 && iris.w / white.w <= .6, `iris ${(iris.w / white.w).toFixed(2)} of the eye's width (reference 0.5)`);
      assert.ok(iris.h >= iris.w, 'the iris is as tall as it is wide or taller (reference 0.9 x 1.2)');
      assert.ok(b.w >= white.w, 'a brow is at least as wide as its eye');
      f.pose(emotionPose('neutral')); const fb = boxOf(f, 'brow1');
      assert.ok(fb.h >= .35 && fb.h <= .75, `a brow is ${fb.h.toFixed(2)} px thick (reference 0.35-0.45)`);
    }
  });

  it('has whites, an iris and a pupil per eye, two brows and a mouth, each its own piece', () => {
    const f = faceOf('surprise');
    for (const n of ['white-1', 'white1', 'iris-1', 'iris1', 'pupil-1', 'pupil1', 'brow-1', 'brow1', 'mouth']) assert.ok(boxOf(f, n), `piece ${n}`);
    const iris = boxOf(f, 'iris1'), pupil = boxOf(f, 'pupil1'), white = boxOf(f, 'white1');
    assert.ok(pupil.w < iris.w && pupil.h < iris.h, 'the pupil sits inside the iris');
    assert.ok(iris.x0 >= white.x0 - 1e-6 && iris.x1 <= white.x1 + 1e-6, 'the iris sits inside the white');
  });

  it('alarm: the eyes open taller and the brows stand higher than neutral', () => {
    const n = faceOf('neutral'), a = faceOf('alarm');
    assert.ok(eyeOpening(a) >= eyeOpening(n) * 1.3, `eye opening ${eyeOpening(a).toFixed(2)} vs ${eyeOpening(n).toFixed(2)} px`);
    assert.ok(brow(a).y - brow(n).y >= .3, `brows ${(brow(a).y - brow(n).y).toFixed(2)} px higher`);
  });

  it('groggy: the lids hang over half the eye and the mouth is open', () => {
    const n = faceOf('neutral'), g = faceOf('groggy');
    assert.ok(eyeOpening(g) <= eyeOpening(n) * .6, `eye opening ${eyeOpening(g).toFixed(2)} vs ${eyeOpening(n).toFixed(2)} px`);
    assert.ok(boxOf(g, 'mouth')?.h >= .2, 'the mouth hangs open');
    assert.ok(brow(g).y < brow(n).y, 'the brows are low');
  });

  it('resolve: the brows drop and their inner ends dip (a scowl), and one corner of the mouth is up', () => {
    const n = faceOf('neutral'), r = faceOf('resolve');
    assert.ok(brow(n).y - brow(r).y >= .3, `brows ${(brow(n).y - brow(r).y).toFixed(2)} px lower`);
    // the reference's scowl tilts each brow about 20 degrees: the inner end 0.7 px under the outer on a 2.3 px brow
    for (const s of [-1, 1]) assert.ok(brow(r, s).innerDrop >= .5, `brow ${s}: inner end ${brow(r, s).innerDrop.toFixed(2)} px below the outer`);
    assert.ok(Math.abs(brow(n).innerDrop) < .05, 'neutral brows are level');
    const [a, b] = corners(r); assert.ok(Math.abs(a - b) >= .25, `a half-smile: one corner ${Math.abs(a - b).toFixed(2)} px higher than the other`);
    assert.equal(boxOf(r, 'mouth'), null, 'the mouth is closed');
  });

  it('grief and fear lift the inner ends of the brows; fury shows teeth in an open mouth', () => {
    assert.ok(brow(faceOf('grief')).innerDrop <= -.5); assert.ok(brow(faceOf('fear')).innerDrop <= -.4);
    const f = faceOf('fury'); assert.ok(boxOf(f, 'mouth').h >= .8); assert.ok(boxOf(f, 'teeth'));
  });

  it('a smile lifts both corners of the mouth above its middle, a frown drops them', () => {
    const s = faceOf('smile'), g = faceOf('grief');
    assert.ok(corners(s).every(c => c >= .15), `smile corners ${corners(s).map(c => c.toFixed(2))} px above the middle`);
    assert.ok(corners(g).every(c => c <= -.15), `grief corners ${corners(g).map(c => c.toFixed(2))} px`);
  });

  it('the irises move with the gaze and stay inside the whites', () => {
    const f = createActingFace({}, { size: [W, W] });
    f.pose({ gazeX: 0, gazeY: 0, lidU: 0, lidL: 0 }); const c = boxOf(f, 'iris1');
    f.pose({ gazeX: 1, gazeY: 1, lidU: 0, lidL: 0 }); const a = boxOf(f, 'iris1'), wh = boxOf(f, 'white1');
    assert.ok(Math.abs(a.x0 - c.x0) >= .4, 'the iris travels sideways'); assert.ok(a.cy - c.cy >= .15, 'and up');
    assert.ok(a.x0 >= wh.x0 - 1e-6 && a.x1 <= wh.x1 + 1e-6 && a.y1 <= wh.y1 + 1e-6);
    f.pose({ gazeX: -1 }); const l = boxOf(f, 'iris-1'), r = boxOf(f, 'iris1');
    assert.ok(l.x0 > boxOf(f, 'white-1').x0 + .5 && r.x0 > boxOf(f, 'white1').x0 + .5, 'both eyes turn the same way');
  });

  it('no piece lies flush with another or with the head (nothing to flicker), in any emotion', () => {
    for (const name of Object.keys(EMOTIONS)) {
      const fig = figure(); fig.face.pose(emotionPose(name)); fig.updateMatrixWorld(true);
      const k = layerConflicts(fig);
      assert.equal(k.length, 0, `${name}: ${k.map(c => `${c.a.name}/${c.b.name} ${(c.gap * 1000).toFixed(1)} mm`).join(', ')}`);
    }
    // and every layer stands further out than the one it covers: white < iris < pupil < lid < brow
    const f = faceOf('neutral'), front = n => -boxOf(f, n).z0;
    assert.ok(front('white1') < front('iris1') && front('iris1') < front('pupil1') && front('pupil1') < front('lidU1') && front('lidU1') < front('brow1'));
  });

  it('the eyes and the mouth lie in the face like paint: no piece floats, and a lid hides the eye under it from 70 degrees', () => {
    // The reference's eyes and mouths are flat in the face; only the brows are ridges. A piece standing millimetres off
    // the face lets what is under it show past its edge from a low or a side camera (the first version of the skill
    // test: a dotted white line under each lower lid, the lid floating 6 mm in front of the white). 1 px is 62.5 mm here.
    for (const name of Object.keys(EMOTIONS)) {
      const f = faceOf(name);
      for (const m of f.group.children) {
        if (!m.visible) continue; const b = boxOf(f, m.name.slice(5)), off = -b.z0 * 1000;
        if (/brow/.test(m.name)) { assert.ok(Math.abs(b.z1) < 1e-6 && off >= 3 && off <= 6, `${name}: a brow is a solid ridge of ${off.toFixed(1)} mm from the face (3-6: at 12 mm its side wall took the key as a pale line along the brow)`); continue; }
        assert.ok(off <= 1.5, `${name}: ${m.name} stands ${off.toFixed(2)} mm off the face (1.5 mm at most)`);
      }
      // seen 70 degrees off the face, a lid shifts against the white beneath it by their gap x tan(70): it must reach
      // further than that past the eye on every side
      for (const s of [-1, 1]) for (const lid of ['lidU', 'lidL']) {
        const l = boxOf(f, lid + s), w = boxOf(f, 'white' + s); if (!l) continue;
        const shift = (w.z0 - l.z0) * Math.tan(70 * Math.PI / 180) / PX, reach = Math.min(w.x0 - l.x0, l.x1 - w.x1, lid === 'lidU' ? l.y1 - w.y1 : w.y0 - l.y0);
        assert.ok(reach > shift, `${name}: ${lid} reaches ${reach.toFixed(3)} px past the eye; at 70 degrees it shifts ${shift.toFixed(3)} px`);
      }
    }
  });

  it('a lid covers the eye beneath it to its edges and beyond: no white shows round a lid', () => {
    for (const name of ['groggy', 'resolve', 'joy', 'pain', 'asleep', 'grief']) {
      const f = faceOf(name);
      for (const s of [-1, 1]) {
        const white = boxOf(f, 'white' + s), up = boxOf(f, 'lidU' + s), lo = boxOf(f, 'lidL' + s);
        if (up) assert.ok(up.x0 < white.x0 && up.x1 > white.x1 && up.y1 > white.y1, `${name}: the upper lid reaches past the eye's sides and top`);
        if (lo) assert.ok(lo.x0 < white.x0 && lo.x1 > white.x1 && lo.y0 < white.y0, `${name}: the lower lid reaches past the eye's sides and bottom`);
      }
    }
  });

  it('the mouth is one smooth shape in every emotion, closed or open: no step along it (the reference has none at 500 px)', () => {
    // round 02 drew 8 axis-aligned steps: a speaking smirk was a box with three loose squares climbing off its corner
    for (const name of Object.keys(EMOTIONS)) for (const open of [null, .2, .6, 1]) {
      const f = createActingFace({}, { size: [W, W] }); f.pose({ ...emotionPose(name), ...(open === null ? {} : { mouthOpen: open }) });
      const l = lipLine(f), thick = l[0].top - l[0].bot;
      assert.ok(l.length >= 12 && thick >= .12 && thick <= .22, `${name}: a line ${thick.toFixed(2)} px thick in ${l.length - 1} pieces (the reference: 0.12-0.18 px)`);
      // one strip: each piece ends where the next begins (they share their end), and the line turns by no more than 15
      // degrees from one piece to the next and never climbs steeper than 45 degrees: a curve, not a staircase
      const idx = f.group.getObjectByName('face:lip').geometry.index.array; for (let q = 0; q + 6 < idx.length; q += 6) assert.ok(idx[q + 1] === idx[q + 6] && idx[q + 4] === idx[q + 8], `${name}: pieces ${q / 6} and ${q / 6 + 1} share their ends`);
      const ang = i => Math.atan2(l[i].mid - l[i - 1].mid, l[i].x - l[i - 1].x) * 180 / Math.PI;
      for (let i = 1; i < l.length; i++) { assert.ok(l[i].x > l[i - 1].x && Math.abs(ang(i)) <= 45, `${name}${open ? ' open ' + open : ''}: piece ${i} climbs at ${ang(i).toFixed(0)} degrees`); if (i > 1) assert.ok(Math.abs(ang(i) - ang(i - 1)) <= 15, `${name}${open ? ' open ' + open : ''}: a corner of ${Math.abs(ang(i) - ang(i - 1)).toFixed(0)} degrees at piece ${i}`); }
      if (open) { // the open mouth hangs from the lip line all along it and is as tall everywhere: a sheared box
        const c = lipLine(f, 'mouth');
        for (let i = 0; i < c.length; i++) { assert.ok(Math.abs(c[i].top - l[i].mid) < 1e-4, `${name}: the box's top is the lip line`); assert.ok(Math.abs(c[i].top - c[i].bot - open) < 1e-4, `${name}: the box is ${open} px tall all along`); }
      }
    }
  });

  it('a smirk hooks its corner on a closed mouth and is a straight slant on an open one: no tail on a speaking mouth', () => {
    const bow = f => { const l = lipLine(f), n = l.length - 1; let worst = 0; for (let i = 0; i <= n; i++) worst = Math.max(worst, Math.abs(l[i].mid - (l[0].mid + (l[n].mid - l[0].mid) * i / n))); return worst; }; // furthest from the straight line between the two ends
    const f = createActingFace({}, { size: [W, W] });
    f.pose(emotionPose('resolve')); assert.ok(bow(f) >= .15, `closed: the corner hooks (${bow(f).toFixed(2)} px off straight)`);
    const [a, b] = corners(f); assert.ok(Math.abs(a - b) >= .3, 'and one end is higher: the whole line slants (the reference, shot 11)');
    for (const open of [.3, .45, .6]) { f.pose({ ...emotionPose('resolve'), mouthOpen: open }); assert.ok(bow(f) <= .1, `open ${open}: the top is a straight slant (${bow(f).toFixed(2)} px off)`); }
  });

  it('the skin under the pieces is drawn like a skin: flat pixels placed by hand, mirrored, no noise, no features', () => {
    const lum = c => { const n = parseInt(c.slice(1), 16); return (.2126 * (n >> 16) + .7152 * (n >> 8 & 255) + .0722 * (n & 255)) / 255; };
    for (const rows of [8, 10]) {
      const g = skinPixels({ skin: '#c98f66' })(rows), base = lum('#c98f66');
      assert.equal(g.length, rows); assert.ok(g.every(r => r.length === 8));
      for (const row of g) for (let x = 0; x < 4; x++) assert.equal(row[x], row[7 - x], 'the left half mirrors the right: placed, not noise');
      // every pixel is skin: nothing as light as an eye's white (over 1.4 of the skin) or as dark as a brow, a lash or a
      // lip line (under half of it) is painted on it
      for (const c of g.flat()) assert.ok(lum(c) > base * .72 && lum(c) < base * 1.12, `pixel ${c} against skin ${base.toFixed(2)}`);
      // but it is not one flat colour either: the reference's skins step about 15 % between their lightest and darkest neighbours
      const all = g.flat().map(lum), spread = (Math.max(...all) - Math.min(...all)) / base;
      assert.ok(spread >= .1 && spread <= .3, `lightest to darkest pixel ${(spread * 100).toFixed(0)} % of the skin's brightness`);
      // a nose under the eye line, darker than the cheeks beside it; a jaw darker than the forehead
      const eye = Math.round(rows * (rows > 8 ? .45 : .5));
      assert.ok(lum(g[eye + 1][3]) < lum(g[eye + 1][1]) - .02, 'the nose is a shade down from the cheek');
      assert.ok(lum(g[rows - 1][3]) < lum(g[1][3]) - .03, 'the jaw is darker than the forehead');
      assert.equal(new Set(skinPixels({ skin: '#c98f66', nose: false })(rows)[eye + 1].slice(2, 6)).size <= 2, true, 'nose: false leaves the middle of that row plain');
    }
    const bearded = skinPixels({ skin: '#b98a6a', beard: '#9a948c', hair: ['#8a8480', 1] })(10);
    const chroma = c => { const n = parseInt(c.slice(1), 16), v = [n >> 16, n >> 8 & 255, n & 255]; return Math.max(...v) - Math.min(...v); }; // grey is under 30, this skin 79
    assert.ok(chroma(bearded[9][3]) < 30 && chroma(bearded[8][0]) < 30, 'a grey beard along the jaw and up the cheeks'); assert.ok(chroma(bearded[7][3]) > 50 && chroma(bearded[8][3]) > 50, 'the mouth is left on skin, so the lip line reads');
  });

  it('faceKeySide: the key light goes to the side the face is turned to, where it lights the front of the face', () => {
    // a head turned 35 degrees to the camera's right; the camera 3 m in front of the figure (which faces -z)
    const cam = [0, 1.65, -3];
    for (const yaw of [35, -35]) {
      const fig = figure('a', [0, 0, 0], yaw * Math.PI / 180); fig.updateMatrixWorld(true);
      const normal = new T.Vector3(0, 0, -1).applyQuaternion(fig.head.getWorldQuaternion(new T.Quaternion()));
      const side = faceKeySide(fig, cam), lit = s => new T.Vector3(...lightDirection(cam, [0, 1.65, 0], 40, 20, s)).dot(normal);
      assert.ok(Math.abs(side) === 1);
      assert.ok(lit(side) > .8, `yaw ${yaw}: a key at 40 degrees on that side meets the face at cos ${lit(side).toFixed(2)}`);
      assert.ok(lit(-side) < .35, `yaw ${yaw}: on the other side it only grazes the face (cos ${lit(-side).toFixed(2)})`);
    }
    // a face straight at the lens has no side: the shot's default stands
    assert.equal(faceKeySide(figure('b'), cam, -1), -1); assert.equal(faceKeySide(figure('c'), cam, 1), 1);
  });

  it('faceKey: the key stands past the face, so the face is lit and the side of the head toward the lens is not', () => {
    // the first skill test lit its singles 38 degrees from the lens whatever the face did: a face turned 27 degrees to
    // its partner got less light than the side of its own head. Wanted: the face plane at cos 0.8 or more to the key,
    // the head's lens-side plane at 0.25 or less
    const cam = [0, 1.65, -3];
    for (const yaw of [0, 12, 27, -27, 40]) {
      const fig = figure('a', [0, 0, 0], yaw * Math.PI / 180); fig.updateMatrixWorld(true);
      const q = fig.head.getWorldQuaternion(new T.Quaternion()), face = new T.Vector3(0, 0, -1).applyQuaternion(q);
      const k = faceKey(fig, cam), light = new T.Vector3(...lightDirection(cam, [0, 1.65, 0], k.az, 0, k.side));
      // the side of the head the lens sees more of: the one whose normal points nearer the camera
      const toCam = new T.Vector3(0, 0, -1), sides = [new T.Vector3(1, 0, 0).applyQuaternion(q), new T.Vector3(-1, 0, 0).applyQuaternion(q)];
      const nearSide = sides[0].dot(toCam) > sides[1].dot(toCam) ? sides[0] : sides[1];
      assert.ok(light.dot(face) >= .8, `yaw ${yaw}: the key (az ${k.az}, side ${k.side}) meets the face at cos ${light.dot(face).toFixed(2)}`);
      if (yaw) assert.ok(light.dot(nearSide) <= .25, `yaw ${yaw}: and the lens side of the head at cos ${light.dot(nearSide).toFixed(2)}`);
      assert.ok(Math.abs(k.turned - Math.abs(yaw)) <= 1, `it reads the face as turned ${k.turned} degrees`);
    }
  });

  it('faceKey: the key never comes from behind someone standing beside the face', () => {
    // two people facing each other 1.4 m apart, filmed over one's shoulder: where does the other's key come from?
    const speaker = figure('s', [.7, 0, 0], Math.PI / 2), partner = figure('p', [-.7, 0, 0], -Math.PI / 2), cam = [-1.4, 1.5, -2]; // a figure faces -z at yaw 0
    for (const f of [speaker, partner]) f.updateMatrixWorld(true);
    const eye = speaker.head.getWorldPosition(new T.Vector3()), toPartner = partner.head.getWorldPosition(new T.Vector3()).sub(eye).setY(0).normalize();
    const angle = k => Math.acos(Math.max(-1, Math.min(1, new T.Vector3(...lightDirection(cam, eye.toArray(), k.az, 0, k.side)).dot(toPartner)))) * 180 / Math.PI;
    const face = new T.Vector3(0, 0, -1).applyQuaternion(speaker.head.getWorldQuaternion(new T.Quaternion()));
    assert.ok(face.dot(toPartner) > .99, 'the speaker faces the partner');
    const dirOf = k => new T.Vector3(...lightDirection(cam, eye.toArray(), k.az, 0, k.side));
    const free = faceKey(speaker, cam, { avoid: [partner] });
    assert.ok(angle(free) >= 28, `the key passes ${angle(free).toFixed(0)} degrees from the partner he is looking at (28 or more)`);
    assert.ok(dirOf(free).dot(face) >= .8, 'and lights his face');
    // a third figure standing 1.2 m away exactly where that key comes from: the key moves off him and still lights the face
    const third = figure('t', eye.clone().add(dirOf(free).multiplyScalar(1.2)).setY(0).toArray()); third.updateMatrixWorld(true);
    const kept = faceKey(speaker, cam, { avoid: [partner, third] });
    const toThird = third.head.getWorldPosition(new T.Vector3()).sub(eye).setY(0).normalize(), off = Math.acos(Math.min(1, dirOf(kept).dot(toThird))) * 180 / Math.PI;
    assert.ok(off >= 28, `with someone standing in the key's line it passes ${off.toFixed(0)} degrees from him`);
    assert.ok(angle(kept) >= 28 && dirOf(kept).dot(face) >= .6, 'still clear of the partner, still on the face');
    // a partner too far away to matter changes nothing
    const far = figure('f', [-9, 0, 0]); far.updateMatrixWorld(true);
    assert.deepEqual(faceKey(speaker, cam, { avoid: [far] }), free);
  });

  it("after a film's layer settling, every piece is still drawn in front of the skin under it", () => {
    // A film settles each figure's layers every frame (outfitLayers.js watchLayers): every piece on the head gets a
    // depth step, the deeper in the rig the closer it is drawn, and a plane on the head ends at -3 or lower here. The
    // face's pieces must then be drawn closer than that plane, each layer closer than the one it covers, or the plane
    // wins from any camera that is not head-on (the whites of the eyes vanished in a three-quarter view).
    const fig = new T.Group(), hips = new T.Group(), chest = new T.Group(); fig.add(hips); hips.add(chest);
    fig.head = new T.Group(); fig.head.position.y = 1.4; chest.add(fig.head); fig.spec = { head: { size: [.5, .5, .5] } };
    const skull = new T.Mesh(new T.BoxGeometry(.5, .5, .5), new T.MeshStandardMaterial({ color: '#d9a47c' })); skull.position.y = .25; fig.head.add(skull);
    const plane = new T.Mesh(new T.PlaneGeometry(.5, .5), new T.MeshStandardMaterial({ color: '#c98f66', map: new T.Texture() })); plane.position.set(0, .25, -.2535); plane.rotation.y = Math.PI; fig.head.add(plane);
    installActingFace(fig, { skin: '#d9a47c' });
    fig.face.pose(emotionPose('neutral')); fig.updateMatrixWorld(true); watchLayers(fig); fig.face.pose(emotionPose('alarm'));
    const step = n => fig.face.group.getObjectByName('face:' + n).userData.depthStep, surface = Math.min(plane.userData.depthStep ?? 0, skull.userData.depthStep ?? 0);
    assert.ok(surface <= -3, `the settling drew the head's surface at step ${surface}`);
    for (const m of fig.face.group.children) assert.ok(m.userData.depthStep < surface, `${m.name} at step ${m.userData.depthStep}, the skin at ${surface}`);
    assert.ok(step('white1') > step('iris1') && step('iris1') > step('pupil1') && step('pupil1') > step('lidU1') && step('lidU1') > step('lash1'), 'white, iris, pupil, lid, lash: each drawn closer than the last');
    assert.ok(step('mouth') > step('teeth') && step('teeth') > step('lip'));
  });

  it("the director's old expressions still drive it: angry scowls, surprised opens the eyes", () => {
    const f = createActingFace({}, { size: [W, W] }), set = n => { f.pose(poseFromExpression(mixExpression([[n, 1]]))); return f; };
    const calmOpen = eyeOpening(set('calm')), calmBrow = brow(f).y;
    assert.ok(eyeOpening(set('surprised')) > calmOpen * 1.2); assert.ok(brow(f).y > calmBrow + .3); assert.ok(boxOf(f, 'mouth'));
    set('angry'); assert.ok(brow(f).innerDrop > .4); assert.ok(brow(f).y < calmBrow);
    set('sleepy'); assert.ok(eyeOpening(f) < .2);
    assert.ok(Object.keys(EXPRESSIONS).length > 20);
  });
});

describe('an expression track', () => {
  const quiet = { micro: 0, blinks: false, darts: false };
  /** The first frame (24 fps, counted from the beat) at which `read` differs from its value before the beat. */
  const firstMove = (track, at, read, eps) => { const before = read(track(at - F)); for (let i = 0; i < 40; i++) if (Math.abs(read(track(at + i * F)) - before) > eps) return i; return Infinity; };
  /** The first frame from which `read` stays within 5 % of the change of its final value. */
  const arrived = (track, at, read) => { const a = read(track(at - F)), b = read(track(at + 3)), tol = Math.abs(b - a) * .05 + 1e-6; let last = 0; for (let i = 0; i < 72; i++) if (Math.abs(read(track(at + i * F)) - b) > tol) last = i + 1; return last; };

  /** The first frame, counted from the beat (it may be negative), at which `read` has left its value of 8 frames before. */
  const starts = (track, at, read, eps) => { const before = read(track(at - 8 * F)); for (let i = -7; i < 40; i++) if (Math.abs(read(track(at + i * F)) - before) > eps) return i; return Infinity; };

  it('a set face (reference shot 11, the scowl): brows, lids and the head move together, the mouth within a frame', () => {
    for (const [from, to] of [['calm', 'resolve'], ['neutral', 'fury'], ['listening', 'doubt']]) {
      const tr = faceTrack([{ t: 0, emotion: from }, { t: 2, emotion: to }], quiet);
      const brows = starts(tr, 2, p => p.browY - p.browTilt / 40, .02), lids = starts(tr, 2, p => p.lidU + p.lidL, .01), head = starts(tr, 2, p => Math.abs(p.headPitch) + Math.abs(p.headYaw) + Math.abs(p.headRoll), .003), mouth = starts(tr, 2, p => p.mouthOpen + p.smile + p.smirk + p.mouthW, .02);
      assert.ok(brows >= 0 && brows <= 2, `${from} -> ${to}: the brows start at frame ${brows}`);
      assert.ok(Math.abs(lids - brows) <= 1, `${from} -> ${to}: lids at frame ${lids}, brows at ${brows} (the same frames in the reference)`);
      assert.ok(Math.abs(head - brows) <= 1, `${from} -> ${to}: the head at frame ${head}, brows at ${brows} (the head dips in the same four frames)`);
      assert.ok(mouth - brows >= 0 && mouth - brows <= 2, `${from} -> ${to}: the mouth at frame ${mouth}, brows at ${brows}`);
    }
  });

  it('a jolt (reference shot 1, the alarm): the mouth first, the brows next, then the blink, and the eyes wide 3-5 frames after it begins', () => {
    const tr = faceTrack([{ t: 0, emotion: 'neutral' }, { t: 2, emotion: 'alarm' }], quiet), f = createActingFace({}, { size: [W, W] });
    const mouth = starts(tr, 2, p => p.mouthOpen, .08), brows = starts(tr, 2, p => p.browY, .04), lids = starts(tr, 2, p => p.lidU, .05), head = starts(tr, 2, p => p.headPitch, .004);
    // the reference at 30 fps: mouth 4 frames before the blink, brows 3 (3.2 and 2.4 frames of 24 fps)
    assert.ok(mouth >= -5 && mouth <= -2, `the mouth starts ${-mouth} frames before the blink`);
    assert.ok(brows >= mouth && brows < 0, `the brows start at frame ${brows}, after the mouth (${mouth}) and before the blink`);
    assert.ok(lids >= 0 && lids <= 1, `the blink begins at the beat (frame ${lids})`);
    assert.ok(head < 0 && head >= mouth, `the head goes with the brows (frame ${head}), not after the face`);
    const open = t => { f.pose(tr(t)); return eyeOpening(f); }, wide = open(4);
    let first = Infinity; for (let i = 1; i < 12; i++) if (open(2 + i * F) > wide * .9 && first === Infinity) first = i;
    assert.ok(first >= 3 && first <= 5, `the eyes are wide ${first} frames after the blink begins (reference: 4 at 30 fps)`);
    // the mouth: open 0.4 px or more for 8 frames of 30 fps (6.4 of 24), visibly open for 11 (8.8), 2.1 px wide, shut again
    let held = 0, widest = 0; for (let i = -6; i < 20; i++) { const q = tr(2 + i * F); if (q.mouthOpen >= .4) { held++; f.pose(q); widest = Math.max(widest, boxOf(f, 'mouth').w); } }
    assert.ok(held >= 6 && held <= 10, `the mouth is 0.4 px or more open for ${held} frames at 24 fps (reference 6.4)`);
    assert.ok(widest >= 2.0, `the open mouth is ${widest.toFixed(2)} px wide (reference 2.1: a quarter of the face)`);
    assert.ok(tr(2 + 14 * F).mouthOpen < .2, 'and it has closed to a line again');
    // a film can write the other order
    const eyesFirst = faceTrack([{ t: 0, emotion: 'neutral' }, { t: 2, emotion: 'alarm', order: 'eyes' }], quiet);
    assert.ok(starts(eyesFirst, 2, p => p.mouthOpen, .08) >= 1, "order: 'eyes' opens the mouth after the blink has begun");
  });

  it('no frame carries more than 45 % of a change (the reference: a quarter a frame over four), however fast the emotion', () => {
    // round 01 put 82 % of a scowl's brow travel into one frame (an ease that is at 80 % after 30 % of its time)
    for (const [from, to, tempo] of [['calm', 'resolve'], ['neutral', 'fury'], ['doubt', 'smile'], ['neutral', 'surprise'], ['calm', 'resolve', .5], ['neutral', 'notice', .6]]) {
      const tr = faceTrack([{ t: 0, emotion: from }, { t: 2, emotion: to, ...(tempo ? { tempo } : {}) }], quiet);
      for (const [what, read] of [['brow height', p => p.browY], ['brow tilt', p => p.browTilt], ['mouth corners', p => p.smile], ['mouth width', p => p.mouthW], ['head', p => p.headPitch]]) {
        const v = []; for (let i = -8; i < 30; i++) v.push(read(tr(2 + i * F)));
        const range = Math.max(...v) - Math.min(...v); if (range < 1e-3) continue;
        let worst = 0; for (let i = 1; i < v.length; i++) worst = Math.max(worst, Math.abs(v[i] - v[i - 1]));
        assert.ok(worst <= .45 * range, `${from} -> ${to}${tempo ? ' at tempo ' + tempo : ''}: ${what} moves ${Math.round(worst / range * 100)} % of its way in one frame`);
      }
    }
  });

  it('a change of expression has arrived on the face in 4-9 frames at 24 fps, and then holds', () => {
    for (const [from, to] of [['neutral', 'alarm'], ['calm', 'resolve'], ['neutral', 'fury'], ['doubt', 'smile']]) {
      const tr = faceTrack([{ t: 0, emotion: from }, { t: 2, emotion: to }], quiet);
      for (const [what, read] of [['lids', p => p.lidU], ['brows', p => p.browY * 10 - p.browTilt], ['mouth', p => p.smile * 2 + p.smirk + p.mouthW]]) {
        const n = arrived(tr, 2, read);
        assert.ok(n >= 4 && n <= 9, `${from} -> ${to}: ${what} arrived at frame ${n} (reference: 4 frames at 30 fps for a scowl, 8 for an alarm)`);
      }
      const p1 = tr(2 + 1.2), p2 = tr(2 + 1.9);
      assert.ok(Math.abs(p1.browY - p2.browY) < 1e-6 && Math.abs(p1.lidU - p2.lidU) < 1e-6, 'then it holds');
    }
  });

  it('a slow emotion takes longer: a groggy face changes at half the speed or less', () => {
    const fast = faceTrack([{ t: 0, emotion: 'neutral' }, { t: 2, emotion: 'alarm' }], quiet), slow = faceTrack([{ t: 0, emotion: 'neutral' }, { t: 2, emotion: 'groggy' }], quiet);
    assert.ok(arrived(slow, 2, p => p.browY) >= 2 * arrived(fast, 2, p => p.browY) - 2);
  });

  it('brows and mouth arrive, go no more than 6 % past their mark, and come back', () => {
    // the reference shows no overshoot at all on the scowl; a trace of one keeps the stop from being dead
    for (const [to, read] of [['fear', p => p.browY], ['smile', p => p.smile]]) {
      const tr = faceTrack([{ t: 0, emotion: 'neutral' }, { t: 2, emotion: to, blink: false }], quiet), final = read(tr(5));
      let peak = 0; for (let i = 0; i < 24; i++) peak = Math.max(peak, read(tr(2 + i * F)));
      assert.ok(peak >= final && peak <= final * 1.06, `${to}: peak ${peak.toFixed(3)} over ${final.toFixed(3)}`);
    }
  });

  it('alarm arrives under a blink: the eyes shut within 2 frames and open wider than they were (reference shot 1)', () => {
    const tr = faceTrack([{ t: 0, emotion: 'neutral' }, { t: 2, emotion: 'alarm' }], quiet), f = createActingFace({}, { size: [W, W] });
    const open = t => { f.pose(tr(t)); return eyeOpening(f); };
    const before = open(2 - F), shut = Math.min(open(2 + F), open(2 + 2 * F));
    assert.ok(shut < before * .35, `shut to ${shut.toFixed(2)} px from ${before.toFixed(2)}`);
    assert.ok(open(2 + 6 * F) > before * 1.3, `6 frames on the eyes are ${open(2 + 6 * F).toFixed(2)} px (were ${before.toFixed(2)})`);
    // (the mouth of the alarm is in the test of the jolt above)
  });

  it('blinks at a human rate (0.2-0.5 a second), each 3-5 frames long', () => {
    for (const seed of [1, 2.7, 5.1, 9.3]) {
      const tr = faceTrack([{ t: 0, emotion: 'neutral' }], { seed, duration: 62 }), f = createActingFace({}, { size: [W, W] });
      const rest = eyeOpening((f.pose(emotionPose('neutral')), f));
      let blinks = 0, run = 0; const lengths = [];
      for (let i = 0; i < 60 * FPS; i++) {
        f.pose(tr(1 + i * F)); const dipped = eyeOpening(f) < rest * .8;
        if (dipped) run++; else if (run) { blinks++; lengths.push(run); run = 0; }
      }
      const rate = blinks / 60;
      assert.ok(rate >= .2 && rate <= .5, `seed ${seed}: ${rate.toFixed(2)} blinks a second`);
      assert.ok(Math.min(...lengths) >= 2 && Math.max(...lengths) <= 5, `seed ${seed}: blink lengths ${Math.min(...lengths)}-${Math.max(...lengths)} frames`);
      assert.ok(lengths.filter(n => n >= 3).length >= lengths.length * .8, 'most blinks are 3 frames or more');
    }
  });

  it('two faces do not blink together', () => {
    const a = faceTrack([{ t: 0, emotion: 'neutral' }], { seed: 1.7 }).blinks(0, 30), b = faceTrack([{ t: 0, emotion: 'neutral' }], { seed: 4 }).blinks(0, 30);
    assert.ok(a.filter(x => b.some(y => Math.abs(x - y) < .1)).length <= 1);
  });

  it('a held face is never the same a second later, and something moves visibly every 3 seconds', () => {
    const tr = faceTrack([{ t: 0, emotion: 'resolve' }], { seed: 3 }), f = createActingFace({}, { size: [W, W] });
    const read = t => { f.pose(tr(t)); const m = f.metrics(); return [m.eyeOpen, m.browHeight, m.irisX, m.irisY, m.mouthCurve, m.browAsym]; };
    for (let t = 5; t < 25; t += .37) { const a = read(t), b = read(t + 1); assert.ok(a.some((x, i) => Math.abs(x - b[i]) > .005), `identical at ${t.toFixed(2)} and a second later`); }
    for (let t = 5; t < 23; t += 1) { let big = 0; const a = read(t); for (let d = F; d <= 3; d += F) { const b = read(t + d); big = Math.max(big, ...a.map((x, i) => Math.abs(x - b[i]))); } assert.ok(big >= .1, `nothing moved a tenth of a pixel in 3 s from ${t}`); }
    // but it is still the same expression: a scowl stays a scowl
    for (let t = 5; t < 25; t += .5) { f.pose(tr(t)); if (tr(t).blinking > .2) continue; assert.equal(nearestEmotion(f.metrics()).name, 'resolve'); }
  });

  it('is a pure function of time: a film can seek', () => {
    const tr = faceTrack([{ t: 0, emotion: 'calm' }, { t: 3, emotion: 'fear' }, { t: 6, emotion: 'smile' }], { seed: 2 });
    const a = tr(7.3); tr(1); tr(12); const b = tr(7.3);
    for (const k of ['lidU', 'browY', 'gazeX', 'mouthOpen', 'headPitch']) assert.equal(a[k], b[k]);
  });

  it('a snap beat is already there at its time (a cut to a new scene)', () => {
    const tr = faceTrack([{ t: 0, emotion: 'neutral' }, { t: 2, emotion: 'fury', snap: true }], quiet);
    assert.equal(tr(2 - F).mouthOpen, 0); assert.ok(Math.abs(tr(2).mouthOpen - emotionPose('fury').mouthOpen) < 1e-6);
  });
});

describe('eyes and head to a target', () => {
  const quiet = { micro: 0, blinks: false, darts: false };
  it('the eyes reach the target before the head has begun to turn; the head then takes over part of it', () => {
    const fig = figure(), target = new T.Vector3(-3, 1.65, -3); // 45 degrees to the figure's left at eye height
    const tr = faceTrack([{ t: 0, emotion: 'neutral' }, { t: 1, emotion: 'neutral', look: target, blink: false }], quiet);
    const at = t => { fig.reset(); const p = applyFace(fig, tr, t); fig.updateMatrixWorld(true); return { gaze: p.gazeX, yaw: fig.head.rotation.y }; };
    const end = at(3), f3 = at(1 + 3 * F);
    assert.ok(end.yaw > .25, `the head turns toward it (${end.yaw.toFixed(2)} rad)`);
    assert.ok(f3.gaze >= .85, `3 frames in, the eyes are at ${f3.gaze.toFixed(2)} of their reach`);
    assert.ok(f3.yaw < end.yaw * .1, `3 frames in, the head has turned ${(f3.yaw / end.yaw * 100).toFixed(0)} %`);
    assert.ok(end.gaze < f3.gaze, 'as the head arrives the eyes come back toward the centre');
    at(3);
    const dir = eyeDirection(fig), want = target.clone().sub(eyePoint(fig)).normalize();
    assert.ok(Math.acos(Math.min(1, dir.dot(want))) * 180 / Math.PI < 6, 'and the eyes end on the target');
  });

  it('a new beat before the head has arrived does not jump the head', () => {
    const fig = figure(), target = new T.Vector3(-3, 1.65, -3);
    const tr = faceTrack([{ t: 0, emotion: 'neutral' }, { t: 1, emotion: 'notice', look: target, blink: false }, { t: 1.4, emotion: 'alarm' }], quiet);
    let last = null, worst = 0;
    for (let t = .9; t < 2.6; t += F) { fig.reset(); applyFace(fig, tr, t); const y = fig.head.rotation.y; if (last !== null) worst = Math.max(worst, Math.abs(y - last)); last = y; }
    // a head turns at most about 300 degrees a second: 0.22 rad a frame
    assert.ok(worst < .12, `the head turned ${(worst * 57.3).toFixed(1)} degrees in one frame`);
  });

  it('a target straight ahead moves neither eyes nor head; one above lifts both', () => {
    const fig = figure(), ahead = new T.Vector3(0, 1.65, -5), up = new T.Vector3(0, 4.5, -4);
    const tr = faceTrack([{ t: 0, emotion: 'neutral', look: ahead }, { t: 1, emotion: 'neutral', look: up, blink: false }], quiet);
    fig.reset(); const a = applyFace(fig, tr, .9); assert.ok(Math.abs(a.gazeX) < .05 && Math.abs(a.gazeY) < .1 && Math.abs(fig.head.rotation.y) < .01);
    fig.reset(); const b = applyFace(fig, tr, 3); assert.ok(b.gazeY > .3 && fig.head.rotation.x > .15, 'eyes and head go up');
  });
});

describe('faces written from the story', () => {
  const cast = () => ({ ann: figure('ann', [-.8, 0, 0], -Math.PI / 2), ben: figure('ben', [.8, 0, 0], Math.PI / 2) }); // facing each other
  const lines = [{ id: 'A', face: 'ann', start: 2, duration: 2, emotion: 'fear', to: 'ben', react: [{ who: 'ben', emotion: 'surprise', at: .8 }, { who: 'ben', emotion: 'doubt', at: 1.6 }] }];

  it('the speaker has the emotion of the line before the first word and a moving mouth during it', () => {
    const c = cast(), s = faceScript({ cast: c, lines });
    assert.equal(s.declared('ann', 1.9).emotion, 'fear');
    let open = 0, shut = 0; for (let t = 2.1; t < 3.9; t += F) { const m = s.track('ann')(t).mouthOpen; if (m > .42) open++; if (m < .4) shut++; }
    assert.ok(open > 5 && shut > 5, `the mouth opens and closes with the syllables (${open} open frames, ${shut} closed)`);
    assert.ok(s.track('ann')(5).mouthOpen < .2, 'and is shut after the line');
  });

  it('the listener looks at the speaker and reacts when the line says so', () => {
    const c = cast(), s = faceScript({ cast: c, lines });
    assert.equal(s.declared('ben', 2.5).emotion, 'listening'); assert.equal(s.declared('ben', 2.5).look, c.ann);
    assert.equal(s.declared('ben', 3.2).emotion, 'surprise'); assert.equal(s.declared('ben', 3.9).emotion, 'doubt');
    for (const f of Object.values(c)) f.reset(); s.apply(3.3);
    const dir = eyeDirection(c.ben), want = eyePoint(c.ann).sub(eyePoint(c.ben)).normalize();
    assert.ok(Math.acos(dir.dot(want)) * 180 / Math.PI < 8, "the listener's eyes are on the speaker");
    assert.ok(c.ben.face.metrics().eyeOpen > 1.3, 'and wide with surprise (1.5 px on this square face)');
  });

  it('in a two-shot the heads can take less of each look: the faces stay open to the lens, the eyes still meet', () => {
    // two people 1.6 m apart, each turned 30 degrees in from square to the camera (the cheat of a two-shot)
    const c = { ann: figure('ann', [-.8, 0, 0], -Math.PI / 6), ben: figure('ben', [.8, 0, 0], Math.PI / 6) };
    const s = faceScript({ cast: c, beats: [{ t: 0, who: 'ann', emotion: 'calm', look: 'ben' }, { t: 0, who: 'ben', emotion: 'calm', look: 'ann' }], micro: 0 });
    const turn = share => { for (const f of Object.values(c)) f.reset(); s.apply(4, undefined, share === undefined ? undefined : { headShare: share }); for (const f of Object.values(c)) f.updateMatrixWorld(true); return Math.abs(c.ann.head.rotation.y) * 180 / Math.PI; };
    const full = turn(), less = turn(.3);
    assert.ok(full >= 25 && less <= full * .6, `the head turns ${less.toFixed(0)} degrees with a share of 0.3, ${full.toFixed(0)} by default`);
    const dir = eyeDirection(c.ann), want = eyePoint(c.ben).sub(eyePoint(c.ann)).normalize();
    assert.ok(Math.acos(Math.min(1, dir.dot(want))) * 180 / Math.PI < 12, 'and the eyes are still on the partner (the check allows 12 degrees)');
  });

  it('refuses a name that is not in the cast', () => {
    assert.throws(() => faceScript({ cast: cast(), beats: [{ t: 1, who: 'zed', emotion: 'joy' }] }), /not in the cast/);
    assert.throws(() => faceTrack([{ t: 0, emotion: 'smug' }]), /no emotion/);
    assert.throws(() => faceScript({ cast: cast(), lines: [{ id: 'X', face: 'ann', start: 1 }] }), /no duration/);
  });
});

describe('the check (auditFaces)', () => {
  const lines = [{ id: 'A', face: 'ann', start: 2, duration: 2, emotion: 'fear', to: 'ben', react: [{ who: 'ben', emotion: 'surprise', at: .8 }] }];
  function film({ apply = true, wrong = false, camZ = -1.6, push = 0 } = {}) {
    const c = { ann: figure('ann', [-.5, 0, 0], -.5), ben: figure('ben', [.5, 0, 0], .5) }; // turned a little toward each other, faces to the camera
    const s = faceScript({ cast: c, lines, beats: [{ t: 0, who: 'ann', emotion: 'calm', look: new T.Vector3(0, 1.6, -4) }] });
    const camera = new T.PerspectiveCamera(30, 16 / 9, .1, 100); camera.position.set(0, 1.6, camZ); camera.lookAt(0, 1.6, 0); camera.updateMatrixWorld(true);
    const renderFrame = t => { if (push) { camera.position.z = camZ + push * t; camera.updateMatrixWorld(true); } for (const f of Object.values(c)) f.reset(); if (apply) s.apply(t); if (wrong) c.ben.face.pose(emotionPose('grief')); for (const f of Object.values(c)) f.updateMatrixWorld(true); };
    return auditFaces({ script: s, renderFrame, camera, duration: 9, fps: 24 });
  }
  const kinds = r => [...new Set(r.findings.map(f => f.kind + ':' + f.actor))].sort();

  it('passes faces that act as declared', () => {
    const r = film(); assert.deepEqual(r.findings.map(f => `${f.kind} ${f.actor} ${f.text}`), []);
    assert.ok(r.stats.ann.blinkRate >= .1 && r.stats.ann.blinkRate <= .6);
  });
  it('reports a face that never moves, never blinks and does not show its line', () => {
    const k = kinds(film({ apply: false }));
    for (const want of ['FROZEN:ann', 'FROZEN:ben', 'BLINK:ann', 'EMOTION:ann', 'EMOTION:ben']) assert.ok(k.includes(want), `${want} in ${k}`);
  });
  it('a camera pushing in on a still face does not hide that it is frozen', () => {
    // the reference pushes in on every held face, and so do our close-ups: 2.4 m to 1.5 m here over 9 s. The face on
    // screen grows by a pixel every few frames; the face itself has not moved
    const k = kinds(film({ apply: false, camZ: -2.4, push: .1 }));
    assert.ok(k.includes('FROZEN:ann') && k.includes('FROZEN:ben'), `FROZEN for both in ${k}`);
    // and faces that act are still clean under the same push-in
    assert.deepEqual(film({ camZ: -2.4, push: .1 }).findings.map(f => `${f.kind} ${f.actor} ${f.text}`), []);
  });
  it('reports a face that shows another emotion than the story says', () => {
    const r = film({ wrong: true }), e = r.findings.filter(f => f.kind === 'EMOTION');
    assert.ok(e.some(f => f.actor === 'ben' && /grief/.test(f.text)), JSON.stringify(r.findings.map(f => f.text)));
    assert.ok(!e.some(f => f.actor === 'ann'));
  });
  it('reports faces too small to read: at 14 m with a 30 degree lens an eye is under 14 px', () => {
    const r = film({ camZ: -14 }); assert.ok(r.findings.some(f => f.kind === 'SMALL'), JSON.stringify(kinds(r)));
  });
});

describe('faces with no script (auditPaintedFaces): the painted faces of the older films', () => {
  // A figure as those films build it: all its face has is set(expression), called by the director every frame. The
  // user of episodes 1-2: "one expression held". People blink 0.2-0.5 times a second.
  function film(drive, { camZ = -1.6, seconds = 8 } = {}) {
    const fig = new T.Group(); fig.name = 'old'; fig.head = new T.Group(); fig.head.position.y = 1.4; fig.add(fig.head); fig.spec = { head: { size: [.5, .5, .5] } };
    fig.face = { set() {} };
    const camera = new T.PerspectiveCamera(30, 16 / 9, .1, 100); camera.position.set(0, 1.6, camZ); camera.lookAt(0, 1.6, 0); camera.updateMatrixWorld(true);
    return auditPaintedFaces({ cast: [fig], camera, duration: seconds, fps: 24, renderFrame: t => { fig.updateMatrixWorld(true); fig.face.set(drive(t)); } });
  }
  const blink = t => (t % 3) < .15 ? 0 : 1, talk = t => .5 + .5 * Math.sin(t * 20);
  const kinds = r => [...new Set(r.findings.map(f => f.kind))].sort();

  it('one expression through a close-up of 8 s is HELD, even though the face blinks and its mouth moves with the voice', () => {
    const r = film(t => ({ browY: .4, browTilt: -.75, smile: -.25, eyeOpen: blink(t), mouthOpen: talk(t) }));
    assert.deepEqual(kinds(r), ['HELD'], JSON.stringify(r.findings.map(f => f.text)));
    assert.ok(/8.0 s/.test(r.findings[0].text) && r.findings[0].actor === 'old');
    assert.ok(r.stats.old.blinkRate >= .2 && r.stats.old.blinkRate <= .5, `${r.stats.old.blinkRate} blinks a second counted (one every 3 s was set)`);
  });
  it('a face that never blinks or changes is FROZEN, and its blinks are not human', () => {
    const k = kinds(film(() => ({ browY: 0, smile: 0, eyeOpen: 1 })));
    for (const want of ['BLINK', 'FROZEN', 'HELD']) assert.ok(k.includes(want), `${want} in ${k}`);
  });
  it('a face whose brows drop and whose mouth turns inside the shot is not reported', () => {
    const r = film(t => ({ browY: t < 4 ? -.5 : .6, browTilt: t < 4 ? 0 : 1, smile: t < 4 ? .3 : -.4, eyeOpen: blink(t), mouthOpen: talk(t) }));
    assert.deepEqual(r.findings.map(f => f.kind + ' ' + f.text), []);
  });
  it('a face too far away to read is not judged: at 14 m it is under a tenth of the frame', () => {
    assert.deepEqual(film(() => ({ eyeOpen: 1 }), { camZ: -14 }).findings, []);
  });
});

describe('a face that can act: the design audit and what the check sees on screen', () => {
  const R01 = { // the round-01 cast, as the critic measured it (REVIEW.md FA-02, FA-03, FA-04)
    wren: { skin: '#cf9670', iris: '#1f8f9c', brow: '#1c120e', hair: ['#2a1b15', 2], fringe: [7, 3, 2, 2, 2, 2, 3, 7], lashes: true, lip: '#5e2a24', browW: 2.3 },
    bram: { skin: '#b47e58', iris: '#3d8a48', brow: '#35312f', hair: ['#77726e', 1], fringe: [4, 2, 1, 1, 1, 1, 2, 4], beard: '#89847e', browThick: .58, browW: 2.3, lip: '#36261a' },
  };
  const kindsOf = l => [...new Set(l.map(f => f.kind))].sort();

  it('the round-01 faces fail it: brows over the fringe when they rise, pale brows, lip and iris', () => {
    const w = auditFaceDesign(R01.wren, { size: [.5, .625] }), b = auditFaceDesign(R01.bram, { size: [.5, .625] });
    assert.ok(w.some(f => f.kind === 'BROW' && /alarm|surprise|fear/.test(f.emotion)), JSON.stringify(w.map(f => f.text)));
    assert.ok(w.some(f => f.kind === 'CONTRAST' && /lip/.test(f.text)), 'her lip line (#5e2a24 on #cf9670) is too pale');
    assert.ok(b.some(f => f.kind === 'CONTRAST' && /brows/.test(f.text)) && b.some(f => /lip/.test(f.text)) && b.some(f => /irises/.test(f.text)), JSON.stringify(b.map(f => f.text)));
  });

  it("the test cast passes it, on its tall heads, and the defaults pass on a square head", async () => {
    const { FACES } = await import('../src/cinema/skillTests/facialActingCast.js');
    for (const [name, look] of Object.entries(FACES)) assert.deepEqual(auditFaceDesign(look, { size: [.5, .625], hairline: 1.45 }).map(f => f.text), [], name);
    assert.deepEqual(auditFaceDesign({ skin: '#c98f66', hair: ['#2a1b15', 1] }, { size: [.5, .5] }).map(f => f.text), []);
  });

  it('by default only the mouth is black: brows are the hair\'s colour at a fifth to a third of the skin, the iris is saturated', () => {
    // the reference, measured on its frames (round-03/checks/reference-frames.txt): brow (40,16,36) = 0.19 of the cheek,
    // lip core 0.02, iris (83,0,153) saturation 1.0. Round 02 made every feature black: brows at 0.06, an iris of (17,21,9)
    const skin = '#c98f66', f = createActingFace({ skin, hair: ['#2a1b15', 1] }, { size: [W, W] }), L = f.layout, ls = luma(skin);
    assert.ok(luma(L.lip) <= .15 * ls && luma(L.mouth) <= .15 * ls, 'lip and open mouth near black');
    const kb = luma(L.brow) / ls; assert.ok(kb >= .15 && kb <= .35, `brow ${L.brow}: ${kb.toFixed(2)} of the skin`);
    const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
    assert.ok(hueGap(rgb(L.brow), rgb('#2a1b15')) <= 12, 'and of the hair\'s hue');
    assert.ok(saturationOf(rgb(L.iris)) >= .6 && Math.max(...rgb(L.iris)) >= 100, `iris ${L.iris}`);
    assert.ok(L.browThick >= .35 && L.browThick <= .45, `brow ${L.browThick} px thick (the reference: 0.35-0.45)`);
    assert.equal(createActingFace({ browThick: .8 }, { size: [W, W] }).layout.browThick, .5, 'never a plank');
    // black pieces take no shine; the brow and the iris take light as the skin does
    for (const n of ['lip', 'mouth', 'lash1']) { const m = f.group.getObjectByName('face:' + n).material; assert.ok(m.roughness === 1 && m.envMapIntensity === 0, n); }
    assert.equal(f.group.getObjectByName('face:brow1').receiveShadow, false, 'a brow takes no cast shadow (a fringe above it turned it black)');
    assert.ok(f.group.getObjectByName('face:brow1').material.envMapIntensity !== 0 && f.group.getObjectByName('face:iris1').material.emissiveIntensity >= .05);
    // fair or red hair: the brow keeps the hair's brightness when its hue stands off the skin's (the reference's second face)
    const fair = browColour('#f0703a', '#bb6d82'); assert.ok(luma(fair) / luma('#bb6d82') > .5, fair);
  });

  it('the design audit: the reference\'s two faces pass; a black iris, black brows, grey whites and a thick brow fail', () => {
    // colours read off the reference's frames at full size (round-03/reference-check.mjs)
    const his = { skin: '#bf6074', brow: '#281024', iris: '#530099', sclera: '#eccdf8' }, hers = { skin: '#bb6d82', brow: '#bf4e25', iris: '#14521b' };
    assert.deepEqual(auditFaceDesign(his, { size: [W, W] }).map(f => f.text), []); assert.deepEqual(auditFaceDesign(hers, { size: [W, W] }).map(f => f.text), []);
    const base = { skin: '#b47e58', hair: ['#3a383e', 1] }, texts = look => auditFaceDesign({ ...base, ...look }, { size: [.5, .625] }).map(f => f.text).join(' | ');
    assert.equal(texts({}), '', 'the defaults pass');
    assert.match(texts({ iris: '#0a3f1e' }), /irises .* no colour/, 'round 02\'s Bram: a green that is nearly black');
    assert.match(texts({ iris: '#000000' }), /irises/); assert.match(texts({ brow: '#000000' }), /brows .* black tape/);
    assert.match(texts({ brow: '#140c0a' }), /black tape/, 'round 02\'s default brow');
    assert.match(texts({ sclera: '#8a8680' }), /grey whites/); assert.match(texts({ iris: '#3fbf5f' }), /irises .* brightness/, 'a pale green: 1.1 of the skin'); assert.match(texts({ browThick: .58 }), /px thick/);
    assert.match(texts({ brow: '#9a7a5a' }), /will not read/, 'a brow of the skin\'s own hue at 0.9 of it');
  });

  it('a beard is never the brightness of the skin, and lies along the jaw only', () => {
    // round 01: skin #b47e58 (luma 135) and beard #89847e (133): an orange patch on a grey block
    const beard = beardColour('#89847e', '#b47e58');
    assert.ok(Math.abs(luma(beard) - luma('#b47e58')) >= 35, `beard ${beard}: luma ${luma(beard).toFixed(0)} against skin ${luma('#b47e58').toFixed(0)}`);
    assert.equal(beardColour('#2a1c14', '#b47e58'), '#2a1c14', 'a beard that already stands off the skin is kept');
    const mask = hairMask({ skin: '#b47e58', beard: '#89847e' })(10);
    for (let y = 0; y < 8; y++) assert.ok(mask[y].every(v => !v), `row ${y} is skin from temple to cheek`);
    assert.ok(mask[9].every(v => v) && !mask[8][3] && !mask[8][4], 'the jaw row is beard; the mouth above it stays on skin');
  });

  it('a glint only in a wide eye; no blush pieces in a smile; a shut eye has a dark line', () => {
    const f = createActingFace({}, { size: [W, W] }), vis = n => f.group.getObjectByName('face:' + n).visible;
    f.pose(emotionPose('smile')); assert.ok(!vis('glint1') && !vis('cheek1'), 'smile: no glint under the lid, no blush');
    f.pose(emotionPose('alarm')); assert.ok(vis('glint1'));
    f.pose(emotionPose('asleep')); const lash = boxOf(f, 'lash1'); assert.ok(lash && lash.h >= .14 && luma('#' + f.group.getObjectByName('face:lash1').material.color.getHexString()) < 40, 'the lid edge is a dark line 0.15 px thick on every face');
  });

  it('contrastFaults: the reference\'s faces pass; black tape, a black iris, a pale lip and grey whites fail', () => {
    // read off the reference's frames at full size (round-03/checks/reference-frames.txt)
    const ref1 = { skin: 117, brow: 22, lip: 2, white: 214, rgb: { skin: [191, 96, 116], brow: [40, 16, 36], iris: [83, 0, 153] } };
    const ref1her = { skin: 127, brow: 99, rgb: { skin: [187, 109, 130], brow: [191, 78, 37], iris: [20, 82, 27] } }; // orange brows at 0.78: read by hue
    const ref11 = { skin: 114, brow: 20, lip: 2, white: 205, rgb: { skin: [209, 90, 78], brow: [31, 18, 7], iris: [68, 0, 78] } }; // the iris under the brow's shadow
    for (const [n, l] of Object.entries({ ref1, ref1her, ref11 })) assert.deepEqual(contrastFaults(l), [], n);
    // round 02 on screen (the critic): brow 9 on a cheek of 137, Bram's iris (17, 21, 9)
    assert.match(contrastFaults({ skin: 137, brow: 9 }).join(), /black tape/);
    assert.match(contrastFaults({ skin: 137, rgb: { iris: [17, 21, 9] } }).join(), /lost their colour/);
    // round 01 on screen: a mouth of 70 on skin 131; and brows as pale as the skin with the skin's own hue
    assert.equal(contrastFaults({ skin: 131, lip: 70 }).length, 1);
    assert.match(contrastFaults({ skin: 140, brow: 90, rgb: { skin: [200, 130, 100], brow: [130, 85, 62] } }).join(), /too pale/);
    assert.equal(contrastFaults({ skin: 160, white: 170 }).length, 1, 'whites no brighter than the skin');
    assert.equal(contrastFaults({ skin: 136, white: 166 }).length, 1, 'dull whites: 1.22 x (the reference 1.8)');
    assert.deepEqual(contrastFaults({ skin: 160, white: 222 }), [], 'a white on a light skin: 1.39 x');
    // a cheek at 180 of 255 leaves no room for 1.3 x: there the white must take half the way to the frame's white
    assert.deepEqual(contrastFaults({ skin: 160, white: 206 }), [], '1.29 x, half the room (the reference: 0.67-0.72 of it)');
    assert.equal(contrastFaults({ skin: 160, white: 180 }).length, 1, '1.13 x and a fifth of the room');
    // over a cheek the look has over-exposed (the reference's is 112-120) the whites are not judged: nothing can stand 1.3 x over 180
    assert.deepEqual(contrastFaults({ skin: 180, white: 195 }), []); assert.ok(FACE_RULES.whiteSkinMax >= 150 && FACE_RULES.whiteSkinMax <= 170);
  });

  it('the body gets a cue from the face: up and back on a start, down and forward on a set jaw, nothing on a calm line', () => {
    const tr = n => faceTrack([{ t: 0, emotion: 'neutral' }, { t: 2, emotion: n }], { micro: 0, blinks: false, darts: false });
    const peak = n => { let hi = 0, lo = 0; for (let i = -6; i < 30; i++) { const v = tr(n).impulse(2 + i * F); hi = Math.max(hi, v); lo = Math.min(lo, v); } return [hi, lo]; };
    assert.ok(peak('surprise')[0] >= .9 && peak('surprise')[1] === 0); assert.ok(peak('resolve')[1] <= -.7 && peak('resolve')[0] === 0);
    assert.deepEqual(peak('calm'), [0, 0]); assert.ok(Math.abs(tr('surprise').impulse(4)) < 1e-6, 'and lets go within a second');
  });

  // a film for the check: two faces to the lens (as in the audit tests above), posed by a script
  const lines = [{ id: 'A', face: 'ann', start: 2, duration: 2, emotion: 'fear', to: 'ben', react: [{ who: 'ben', emotion: 'resolve', at: .8 }] }];
  function film({ pop = false, still = false, hold = false, hand = false, push = .06, beats = [], cut = null, tell = false, block = false, spin = 0 } = {}) {
    const c = { ann: figure('ann', [-.5, 0, 0], -.5), ben: figure('ben', [.5, 0, 0], .5) };
    const sc = faceScript({ cast: c, lines, beats: [{ t: 0, who: 'ann', emotion: 'calm', look: new T.Vector3(0, 1.6, -4) }, ...beats], ...(still || hold ? { micro: 0 } : {}), ...(cut && tell ? { cuts: [cut] } : {}) }); // hold: the heads do not drift, the camera still moves
    const camera = new T.PerspectiveCamera(30, 16 / 9, .1, 100); camera.position.set(0, 1.6, -1.9); camera.lookAt(0, 1.6, 0); camera.updateMatrixWorld(true);
    const fist = new T.Mesh(new T.BoxGeometry(.22, .22, .22), new T.MeshBasicMaterial()); fist.name = 'fist'; c.ben.add(fist); fist.position.set(0, 1.62, -.5); fist.visible = hand; // in front of his mouth and eyes
    const snap = emotionPose('resolve'), calm = emotionPose('listening');
    // a third man's head between the lens and ann's face, for 0.45 s round her line's beat (2 s: the fear has arrived by
    // 2.6 s): under the half second OCCLUDED waits for
    const other = new T.Mesh(new T.BoxGeometry(.4, .4, .4), new T.MeshBasicMaterial()); other.name = "the third man's head"; other.position.set(-.16, 1.65, -1.35); other.visible = false;
    const renderFrame = t => {
      if (!still) { camera.position.z = -1.9 + push * t; camera.updateMatrixWorld(true); }
      for (const f of Object.values(c)) f.reset(); sc.apply(t);
      if (pop) c.ben.face.pose(t < 2.8 + 2 * F ? calm : snap); // the whole change between two frames
      if (spin) c.ben.head.rotation.y += Math.sin(t * spin) * 1.2; // a head turned by something that is not a person's turn
      other.visible = block && t >= 2.3 && t < 2.75; other.updateMatrixWorld(true);
      for (const f of Object.values(c)) f.updateMatrixWorld(true);
    };
    return auditFaces({ script: sc, renderFrame, camera, duration: 9, fps: 24, occluders: [other], ...(cut ? { shotAt: t => (t >= cut ? cut : 0) } : {}) });
  }
  const got = (r, kind, who) => r.findings.filter(f => f.kind === kind && (!who || f.actor === who));

  it('the check passes faces that ease, drift and are in the clear', () => {
    assert.deepEqual(film().findings.map(f => `${f.kind} ${f.actor} ${f.text}`), []);
  });
  it('POP: a change made between two frames is reported', () => {
    const r = film({ pop: true }); assert.ok(got(r, 'POP', 'ben').some(f => /brows/.test(f.text)), JSON.stringify(r.findings.map(f => f.kind + ' ' + f.text)));
  });
  it('POP: a jolt that follows another beat within half a second is measured whole, not cut at the beat before it', () => {
    // the skill test's own act I: she notices, and 0.5 s later the alarm's mouth drops open 3 frames BEFORE its beat.
    // A window cut at the alarm's time saw half of that opening and called it 64 % in one frame
    for (const dt of [.5, .52, .54, .56]) {
      const r = film({ beats: [{ t: 6, who: 'ann', emotion: 'groggy' }, { t: 7.2, who: 'ann', emotion: 'notice', blink: false, tempo: 1.4 }, { t: 7.2 + dt, who: 'ann', emotion: 'alarm', amount: .9 }] });
      assert.deepEqual(got(r, 'POP').map(f => f.text), [], `the alarm ${dt} s after the notice`);
    }
  });
  it('STILL: a close-up in which only the features move after the change is reported', () => {
    const r = film({ still: true }); assert.ok(got(r, 'STILL').length >= 1, JSON.stringify(kindsOf(r.findings)));
    assert.equal(got(film(), 'STILL').length, 0, 'a drifting head under a push-in is not');
  });
  it('STILL: a push-in must be one a viewer sees: 8 % in 1.5 s on a still head is reported, 17 % is not', () => {
    // the reference's hold grows the face x 1.35 in 2.6 s (19 % in 1.5 s); round 02's limit of 5 % passed a creep
    assert.ok(got(film({ hold: true, push: .09 }), 'STILL').length >= 1, 'a creep of 0.09 m a second from 1.7 m');
    assert.equal(got(film({ hold: true, push: .17 }), 'STILL').length, 0, 'a push-in of 0.17 m a second');
  });
  it('OCCLUDED: a fist in front of the mouth and an eye is reported with what covers them', () => {
    const r = film({ hand: true }), o = got(r, 'OCCLUDED', 'ben');
    assert.ok(o.some(f => /mouth/.test(f.text) && /fist/.test(f.text)), JSON.stringify(r.findings.map(f => f.kind + ' ' + f.text)));
    assert.equal(got(r, 'OCCLUDED', 'ann').length, 0);
  });
  it('BLOCKED: another head between the lens and the face when its beat arrives is reported, though it is gone within half a second', () => {
    // the user, 2026-12-04, on act IV of the test: "this person's head is blocking the other person's facial expression test"
    const r = film({ block: true }), b = got(r, 'BLOCKED', 'ann');
    assert.ok(b.length === 1 && /third man's head/.test(b[0].text) && /fear/.test(b[0].text), JSON.stringify(r.findings.map(f => f.kind + ' ' + f.text)));
    assert.equal(got(r, 'OCCLUDED').length, 0, 'under half a second: OCCLUDED alone did not see it');
    assert.equal(got(film(), 'BLOCKED').length, 0);
  });
  it('TURN: a head turning faster than a person can is reported; a look round at a person\'s rate is not', () => {
    // the user, 2026-12-04: "this person's head is still in the view and is turning crazy". A head swung 1.2 rad either
    // way: at 6 rad a second of phase it turns up to 7.2 rad a second (410 degrees), at 2 rad 2.4 (138 degrees)
    const fast = got(film({ spin: 6 }), 'TURN', 'ben');
    assert.ok(fast.length >= 1 && +fast[0].text.match(/turns (\d+) degrees/)[1] > FACE_RULES.turnMax, JSON.stringify(fast));
    assert.equal(got(film({ spin: 2 }), 'TURN').length, 0);
    assert.equal(got(film(), 'TURN').length, 0);
  });
  it('faceLook: the piece of a look for a face: the rig\'s own side and the angle past the face', () => {
    const fig = figure('a', [0, 0, 0], 27 * Math.PI / 180); fig.updateMatrixWorld(true);
    const l = faceLook(fig, [0, 1.65, -3]);
    assert.equal(l.side, 'face'); assert.ok(l.key.az >= 50 && l.key.az <= 62 && l.key.el === 24, JSON.stringify(l));
  });
});

describe('a face that can act: brows that bend', () => {
  /** How far (px) the outer end of a brow's lower edge hangs below its inner end, in the brow's own frame. */
  const hang = (f, n) => {
    const m = f.group.getObjectByName('face:' + n), pos = m.geometry.attributes.position, side = Math.sign(m.position.x);
    let inner = Infinity, outer = Infinity;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) * side, y = pos.getY(i); if (x < -.49) inner = Math.min(inner, y); if (x > .49) outer = Math.min(outer, y); }
    return (inner - outer) * m.scale.y / (W / 8);
  };
  it("a start's open mouth is a black box (the reference's alarm); a tongue shows only in a shout or a roar", () => {
    const f = createActingFace({}, { size: [W, W] }), tongue = () => f.group.getObjectByName('face:tongue').visible;
    const still = { micro: 0, blinks: false, darts: false };
    for (const tr of [faceTrack([{ t: 0, emotion: 'neutral' }, { t: 2, emotion: 'alarm' }], still), faceTrack([{ t: 0, emotion: 'neutral' }, { t: 2, emotion: 'surprise' }], still)])
      for (let i = -6; i < 30; i++) { f.pose(tr(2 + i * F)); assert.ok(!tongue(), `frame ${i}: a red tongue in a mouth ${tr(2 + i * F).mouthOpen.toFixed(2)} px open`); }
    f.pose(emotionPose('shout')); assert.ok(tongue());
  });
  it('a raised brow arches, its outer end lower (the reference); a scowling or resting brow is a straight bar', () => {
    const f = createActingFace({}, { size: [W, W] });
    for (const e of ['surprise', 'alarm']) { f.pose(emotionPose(e)); for (const n of ['brow1', 'brow-1']) { const h = hang(f, n); assert.ok(h >= .15 && h <= .5, `${e} ${n}: the outer end hangs ${h.toFixed(2)} px (0.15 to the brow's own thickness)`); } }
    for (const e of ['neutral', 'resolve', 'fury']) { f.pose(emotionPose(e)); assert.ok(Math.abs(hang(f, 'brow1')) < .01 && Math.abs(hang(f, 'brow-1')) < .01, e); }
  });
});

describe('faces and cuts (the reference: no blink in a shot\'s first or last 4 frames; a face held 4 frames before the camera leaves)', () => {
  const still = { micro: 0, darts: false };
  it('no blink starts from 6 frames before a cut to 4 after it, whatever the seed', () => {
    const cuts = [3.2, 7.2, 9.5, 10.8, 14.8, 16.5, 17.6, 19.5];
    for (let seed = 1; seed <= 40; seed++) {
      const tr = faceTrack([{ t: 0, emotion: 'calm' }], { seed, cuts, duration: 24 }), free = faceTrack([{ t: 0, emotion: 'calm' }], { seed, duration: 24 });
      for (const b of tr.blinks(0, 24)) for (const c of cuts) assert.ok(!(b > c - 6 * F && b < c + 4 * F), `seed ${seed}: a blink starts at ${b.toFixed(3)}, the cut is at ${c}`);
      const n = tr.blinks(0, 24).length, m = free.blinks(0, 24).length; assert.ok(n >= m - 4 && n <= m + 2, 'blinks are moved, not dropped');
    }
    // and without the cuts some seed does blink on one: the rule does something
    let hit = 0; for (let seed = 1; seed <= 40; seed++) for (const b of faceTrack([{ t: 0, emotion: 'calm' }], { seed, duration: 24 }).blinks(0, 24)) if (cuts.some(c => b > c - 6 * F && b < c + 4 * F)) hit++;
    assert.ok(hit > 0);
  });

  it('a change that would be in the frames round a cut is there when the shot begins, and does not move in its first 4 frames', () => {
    // a line that starts on a cut: the speaker's face comes 0.25 s before the word, in the outgoing shot's last frames
    const read = (tr, t) => { const q = tr(t); return [q.browY, q.browTilt / 40, q.lidU, q.smirk]; }, dist = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
    for (const at of [2 - .25, 2 - .1, 2 - .4, 2 + .05, 2 + .12]) {
      const tr = faceTrack([{ t: 0, emotion: 'calm' }, { t: at, emotion: 'resolve' }], { ...still, blinks: false, cuts: [2] }), end = read(tr, 4);
      assert.ok(dist(read(tr, 2), end) < .02, `a scowl due at ${at}: on the cut's own frame the face is there`);
      assert.ok(dist(read(tr, 2 - F), read(tr, 2 - 5 * F)) < .02, 'and nothing moved in the 4 frames before the cut');
      assert.equal(tr.moved.length, 1); assert.equal(tr.moved[0].to, 2);
    }
    // a change that has arrived and been held 4 frames before the cut, or begins 4 frames after it, is left alone
    for (const at of [2 - .45, 2 + .2]) assert.equal(faceTrack([{ t: 0, emotion: 'calm' }, { t: at, emotion: 'resolve' }], { cuts: [2] }).moved.length, 0, String(at));
    // a jolt carries a blink and a lead: it needs 0.14 s more after a cut
    assert.equal(faceTrack([{ t: 0, emotion: 'calm' }, { t: 2.25, emotion: 'alarm' }], { cuts: [2] }).moved.length, 1);
  });

  it('faceScript takes the film\'s cuts and says what it moved', () => {
    const c = { ann: figure('ann', [-.8, 0, 0], -Math.PI / 2), ben: figure('ben', [.8, 0, 0], Math.PI / 2) };
    const lines = [{ id: 'A', face: 'ann', start: 2, duration: 2, emotion: 'resolve', to: 'ben', react: [{ who: 'ben', emotion: 'smile', at: 1.9 }] }];
    const sc = faceScript({ cast: c, lines, cuts: [2, 4] });
    assert.ok(sc.moved.some(m => m.who === 'ann' && m.role === 'speaker' && m.to === 2) && sc.moved.some(m => m.who === 'ben' && m.role === 'reaction' && m.to === 4), JSON.stringify(sc.moved));
    assert.equal(sc.declared('ann', 2).emotion, 'resolve');
  });
});

describe('the check and cuts, gaze, and what the critic\'s probe got through', () => {
  const lines = [{ id: 'A', face: 'ann', start: 2, duration: 2, emotion: 'fear', to: 'ben', react: [{ who: 'ben', emotion: 'resolve', at: .8 }] }];
  function film({ beats = [], cut = null, tell = false, seeds, cheat } = {}) {
    const c = { ann: figure('ann', [-.5, 0, 0], -.5), ben: figure('ben', [.5, 0, 0], .5) };
    const sc = faceScript({ cast: c, lines, beats: [{ t: 0, who: 'ann', emotion: 'calm', look: new T.Vector3(0, 1.6, -4) }, ...beats], ...(cut && tell ? { cuts: [cut] } : {}), ...(seeds ? { seeds } : {}) });
    const camera = new T.PerspectiveCamera(30, 16 / 9, .1, 100); camera.position.set(0, 1.6, -1.9); camera.lookAt(0, 1.6, 0); camera.updateMatrixWorld(true);
    const renderFrame = t => { camera.position.z = -1.9 + .06 * t; camera.updateMatrixWorld(true); for (const f of Object.values(c)) f.reset(); sc.apply(t, undefined, cheat ? { cheat } : undefined); for (const f of Object.values(c)) f.updateMatrixWorld(true); };
    return auditFaces({ script: sc, renderFrame, camera, duration: 9, fps: 24, ...(cut ? { shotAt: t => (t >= cut ? cut : 0) } : {}) });
  }
  const got = (r, kind, who) => r.findings.filter(f => f.kind === kind && (!who || f.actor === who));

  it('GAZE: a two-shot cheat is judged at the point it aims at, and a cheat of more than 30 degrees is reported', () => {
    const lens = new T.Vector3(0, 1.6, -1.9), look = [{ t: 5, who: 'ben', emotion: 'listening', look: 'ann' }];
    assert.deepEqual(got(film({ beats: look, cheat: { toward: lens, by: .3 } }), 'GAZE').map(f => f.text), [], 'a cheat of 0.3 m: about 15 degrees');
    const far = got(film({ beats: look, cheat: { toward: lens, by: 1.4 } }), 'GAZE', 'ben');
    assert.ok(far.some(f => /cheated/.test(f.text)), JSON.stringify(far.map(f => f.text)));
  });

  it('CUT: a change that arrives on a cut is reported from both sides, and not when the script knows the cut', () => {
    // her scowl begins 2 frames after the cut (a twitch on it); his begins 5 frames before it (not held)
    const beats = [{ t: 6 + 2 * F, who: 'ann', emotion: 'resolve' }, { t: 6 - 5 * F, who: 'ben', emotion: 'fury' }];
    const r = film({ beats, cut: 6 });
    assert.ok(got(r, 'CUT', 'ann').some(f => /first/.test(f.text)), JSON.stringify(r.findings.map(f => f.kind + ' ' + f.actor + ' ' + f.text.slice(0, 60))));
    assert.ok(got(r, 'CUT', 'ben').some(f => /still arriving/.test(f.text)), JSON.stringify(got(r, 'CUT').map(f => f.actor + ' ' + f.text.slice(0, 60))));
    assert.deepEqual(got(film({ beats, cut: 6, tell: true }), 'CUT').map(f => f.text), [], 'told of the cut, the script snaps both at it');
  });

  it('CUT: eyes shut on the first frames of a shot are reported, and a film whose script knows its cuts has none', () => {
    // a start whose blink lands on the cut
    const r = film({ beats: [{ t: 6 - F, who: 'ann', emotion: 'surprise' }], cut: 6 });
    assert.ok(got(r, 'CUT', 'ann').some(f => /blink on a cut|first/.test(f.text)), JSON.stringify(r.findings.map(f => f.kind + ' ' + f.text.slice(0, 50))));
    // natural blinks: over many seeds a cut is blinked on by someone; with the cuts told, never
    let wild = 0; for (let k = 0; k < 12; k++) { const seeds = { ann: 1 + k * .37, ben: 2 + k * .41 }; wild += got(film({ cut: 6, seeds }), 'CUT').length; assert.deepEqual(got(film({ cut: 6, tell: true, seeds }), 'CUT').map(f => f.text), [], 'seed ' + k); }
    assert.ok(wild > 0, 'untold, some seed blinks on the cut');
  });

  it('GAZE: eyes that cannot reach what the story says they look at are reported', () => {
    const r = film({ beats: [{ t: 5, who: 'ben', emotion: 'listening', look: new T.Vector3(-2.8, 1.6, 3.75) }] }); // 110 degrees round to his side: the head takes 57, the eyes reach 35
    assert.ok(got(r, 'GAZE', 'ben').length >= 1, JSON.stringify(r.findings.map(f => f.kind)));
    assert.equal(got(film(), 'GAZE').length, 0);
    assert.ok(FACE_RULES.gazeError <= 12, 'and the limit is a few degrees, not a quarter turn');
  });

  it('two faces never change on the same frame: the speaker, then each listener 2 frames or more apart', () => {
    const c = { ann: figure('ann', [-.8, 0, 0], 0), ben: figure('ben', [0, 0, 0], 0), cy: figure('cy', [.8, 0, 0], 0) };
    const sc = faceScript({ cast: c, lines: [{ id: 'A', face: 'ann', start: 2, duration: 2, emotion: 'fear', to: ['ben', 'cy'] }] });
    const at = n => sc.beatsOf(n).find(b => b.line === 'A' && (b.role === 'speaker' || b.role === 'listener')).t, ts = ['ann', 'ben', 'cy'].map(at);
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) assert.ok(Math.abs(ts[i] - ts[j]) >= 2 * F - 1e-9, `beats at ${ts.map(t => t.toFixed(3))}`);
    assert.ok(ts[1] > 2 && ts[2] > 2, 'listeners turn after the first word');
  });

  it('a jolt\'s open mouth is never added to a mouth that is open already (a start in mid-word; surprise into alarm)', () => {
    const quiet = { micro: 0, blinks: false, darts: false }, f = createActingFace({}, { size: [W, W] });
    const peakOf = tr => { let hi = 0, tongue = false; for (let i = -8; i < 30; i++) { const q = tr(2.3 + i * F); hi = Math.max(hi, q.mouthOpen); f.pose(q); tongue ||= f.group.getObjectByName('face:tongue').visible; } return [hi, tongue]; };
    const alone = peakOf(faceTrack([{ t: 0, emotion: 'neutral' }, { t: 2.3, emotion: 'alarm' }], quiet))[0];
    const [stacked, tongue] = peakOf(faceTrack([{ t: 0, emotion: 'neutral' }, { t: 2, emotion: 'surprise' }, { t: 2.3, emotion: 'alarm' }], quiet));
    assert.ok(stacked <= alone + .02 && !tongue, `after a surprise the alarm's mouth is ${stacked.toFixed(2)} px (alone ${alone.toFixed(2)})`);
    const [talking] = peakOf(faceTrack([{ t: 0, emotion: 'neutral' }, { t: 2.3, emotion: 'alarm' }], { ...quiet, speaking: () => 1 }));
    assert.ok(talking <= alone + .02, `in mid-word: ${talking.toFixed(2)} px`);
  });

  it('surprise opens its mouth for 5-9 frames and parts it after (the reference never holds an open mouth past 8 frames)', () => {
    const tr = faceTrack([{ t: 0, emotion: 'neutral' }, { t: 2, emotion: 'surprise' }], { micro: 0, blinks: false, darts: false });
    let open = 0; for (let i = -6; i < 40; i++) if (tr(2 + i * F).mouthOpen >= .4) open++;
    assert.ok(open >= 5 && open <= 9, `${open} frames with the mouth 0.4 px or more open (round 02: 27)`);
    assert.ok(tr(2.8).mouthOpen >= .1 && tr(2.8).mouthOpen <= .25, 'then parted');
  });

  it('a speaking mouth is the size of the reference\'s open mouths (0.4-0.7 px tall, 1.5-2.1 px wide of 8), whatever the emotion', () => {
    for (const emotion of ['speaking', 'resolve', 'fear']) {
      const tr = faceTrack([{ t: 0, emotion }], { micro: 0, blinks: false, darts: false, speaking: () => 1 }), f = createActingFace({}, { size: [W, W] }); f.pose(tr(1));
      const c = lipLine(f, 'mouth'), tall = c[0].top - c[0].bot, wide = c[c.length - 1].x - c[0].x;
      assert.ok(tall >= .4 && tall <= .7 && wide >= 1.5 && wide <= 2.1, `${emotion}: ${wide.toFixed(2)} x ${tall.toFixed(2)} px (round 02: 2.35 x 1.18)`);
    }
  });

  it('tears are wet skin, not white bars', () => {
    const skin = '#cf9670', f = createActingFace({ skin }, { size: [W, W] }); f.pose(emotionPose('grief'));
    const t = boxOf(f, 'tear1'); assert.ok(t && t.w <= .35, 'a tear is there, a third of a pixel wide');
    const k = luma('#' + t.mesh.material.color.getHexString()) / luma(skin);
    assert.ok(k > 1.02 && k <= 1.25, `a tear is ${k.toFixed(2)} x the skin (round 02: white bars at 1.58 x)`);
  });

  it('a lid is the skin\'s own pixel at the eye, not a paler patch', () => {
    const look = { skin: '#cf9670' }, f = createActingFace(look, { size: [.5, .625] }); f.pose(emotionPose('asleep'));
    const lid = luma('#' + f.group.getObjectByName('face:lidU1').material.color.getHexString()), at = luma(skinPixels(look)(10)[4][2]);
    assert.ok(Math.abs(lid - at) <= .06 * at, `lid ${lid.toFixed(0)} on a skin pixel of ${at.toFixed(0)}`);
  });
});

describe('an acting face in place of a painted one', () => {
  it('replacePaintedFace hides the painted plane and a box nose, adds a skin plane with the pieces, and can put the old face back', () => {
    // a figure as the cast kit builds it: a head, a painted face plane with set(), a nose box among its props
    const fig = new T.Group(); fig.head = new T.Group(); fig.add(fig.head); fig.spec = { head: { size: [.5, .625, .5] } };
    const painted = new T.Mesh(new T.PlaneGeometry(.5, .625)), nose = new T.Mesh(new T.BoxGeometry(.1, .1, .05)); fig.head.add(painted, nose);
    fig.face = { plane: painted, set() {} }; fig.props = { nose };
    const calls = [], paintedFace = (size, at, paint) => { calls.push({ size, at, paint }); const plane = new T.Mesh(new T.PlaneGeometry(...size)); plane.position.set(...at); return { plane, set() {} }; };
    const swap = replacePaintedFace(fig, { skin: '#cf9670', hair: ['#2a1b15', 1] }, paintedFace);
    assert.equal(calls.length, 1); assert.deepEqual(calls[0].size, [.5, .625]); assert.equal(typeof calls[0].paint, 'function');
    assert.ok(!painted.visible && !nose.visible && swap.skinPlane.visible && swap.skinPlane.parent === fig.head);
    assert.ok(fig.face.acting && fig.head.getObjectByName('face:lip'), 'the pieces are on the head');
    fig.face.pose(emotionPose('alarm')); assert.ok(fig.face.metrics().eyeOpen > 1.5);
    swap.show(false); assert.ok(painted.visible && !swap.skinPlane.visible && !fig.face.acting.group.visible, 'the old face is back');
    swap.show(true); assert.ok(!painted.visible && fig.face.acting.group.visible);
  });
});

describe('a two-shot: looks cheated toward the lens', () => {
  // two who face the lens side by side, 1.4 m apart, the lens 2.5 m in front of the middle
  const pair = () => ({ ann: figure('ann', [-.7, 0, 0], Math.PI), ben: figure('ben', [.7, 0, 0], Math.PI) }); // facing +z
  const lens = new T.Vector3(0, 1.6, 2.5);
  const offLens = fig => { const fwd = new T.Vector3(0, 0, -1).applyQuaternion(fig.head.getWorldQuaternion(new T.Quaternion())), to = lens.clone().sub(fig.head.getWorldPosition(new T.Vector3())); to.y = 0; fwd.y = 0; return Math.acos(clamp1(fwd.normalize().dot(to.normalize()))) * 180 / Math.PI; };
  const clamp1 = v => Math.max(-1, Math.min(1, v));
  const pose = (opts) => { const c = pair(), sc = faceScript({ cast: c, beats: [{ t: 0, who: 'ann', emotion: 'calm', look: 'ben' }, { t: 0, who: 'ben', emotion: 'calm', look: 'ann' }] }); for (const f of Object.values(c)) f.reset(); sc.apply(3, undefined, opts); for (const f of Object.values(c)) f.updateMatrixWorld(true); return c; };

  it('cheated 0.7 m toward the lens, each head is 8 degrees or more nearer the lens than when they look squarely at each other, and the eyes go to the aim', () => {
    const plain = pose({ headShare: .45 }), cheated = pose({ headShare: .45, cheat: { toward: lens, by: .7 } });
    // (hand calculation: the partner is 90 degrees round from straight ahead and the aim point 62; the head takes 0.45 of each: 40 and 28 degrees, less the 16 degrees at which the lens stands)
    for (const n of ['ann', 'ben']) assert.ok(offLens(plain[n]) >= 20 && offLens(cheated[n]) <= offLens(plain[n]) - 8 && offLens(cheated[n]) <= 16, `${n}: ${offLens(plain[n]).toFixed(0)} degrees off the lens uncheated, ${offLens(cheated[n]).toFixed(0)} cheated`);
    for (const f of [cheated.ann, cheated.ben]) {
      const act = f.userData.faceAct; assert.ok(act.cheated && act.aim);
      const dir = eyeDirection(f, new T.Vector3()), want = act.aim.clone().sub(eyePoint(f, new T.Vector3())).normalize();
      assert.ok(Math.acos(clamp1(dir.dot(want))) * 180 / Math.PI < 6, 'the eyes are on the point they aim at');
      assert.ok(Math.abs(f.face.acting.current.gazeX) > .3, 'and they go across, toward the other');
    }
    assert.ok(!plain.ben.userData.faceAct.cheated);
  });
  it('a point, a prop or the lens is never cheated: only a look at another figure', () => {
    const c = pair(), pt = new T.Vector3(3, 1.6, 1), sc = faceScript({ cast: c, beats: [{ t: 0, who: 'ann', emotion: 'calm', look: pt }] });
    for (const f of Object.values(c)) f.reset(); sc.apply(3, undefined, { cheat: { toward: lens, by: .7 } });
    assert.ok(!c.ann.userData.faceAct.cheated && c.ann.userData.faceAct.aim.distanceTo(pt) < 1e-6);
  });
});

describe('the whites of the eyes never glow', () => {
  it("the white's light is capped under a look's bloom threshold, in this three.js's own shader", () => {
    // the looks bloom from 0.92-1.05 of linear light (cineLook.js LOOKS); the cap must sit under them and well above a lit skin (0.35-0.5)
    assert.ok(WHITE_CAP >= .8 && WHITE_CAP < .92);
    const f = createActingFace({}, { size: [W, W] }), m = f.group.getObjectByName('face:white1').material;
    assert.ok(T.ShaderLib.physical.fragmentShader.includes('#include <opaque_fragment>'), 'the chunk the cap hangs on exists in this three.js');
    const sh = { fragmentShader: T.ShaderLib.physical.fragmentShader }; m.onBeforeCompile(sh);
    const at = sh.fragmentShader.indexOf('min( gl_FragColor.rgb, vec3( ' + WHITE_CAP.toFixed(2) + ' ) )');
    assert.ok(at > sh.fragmentShader.indexOf('#include <opaque_fragment>') && at < sh.fragmentShader.indexOf('#include <tonemapping_fragment>'), 'after the colour is composed, before tone mapping');
    assert.ok(m.emissiveIntensity <= .05, 'and the white adds almost no light of its own');
    // only the whites: the skin and the teeth are not capped
    assert.equal(f.group.getObjectByName('face:lidU1').material.userData.whiteCap, undefined);
  });
});


describe('a bearing: how a face carries itself under every expression (the lords, 2026-11-27)', () => {
  // the user: the lords of the five realms "looks too cute. They should look authorative like lords"
  const LORD = { bearing: { lidU: .16, browY: -.22, browTilt: 8, smile: -.12 } };
  it('rests with heavier lids and lower brows than the same face without it', () => {
    const plain = createActingFace({}, { size: [.5, .625] }), lord = createActingFace(LORD, { size: [.5, .625] });
    plain.pose(emotionPose('calm')); lord.pose(emotionPose('calm'));
    const a = plain.metrics(), b = lord.metrics();
    // calm's upper lid covers 0.32 of the eye; the bearing adds 0.16 of the 0.68 still showing: 0.43, about a sixth less open
    assert.ok(b.eyeOpen < a.eyeOpen * .9 && b.eyeOpen > a.eyeOpen * .7, `${b.eyeOpen} against ${a.eyeOpen}`);
    assert.ok(b.browHeight < a.browHeight - .15, `${b.browHeight} against ${a.browHeight}`);
  });
  it('still opens wide when surprised and still shuts in a blink', () => {
    const lord = createActingFace(LORD, { size: [.5, .625] });
    lord.pose(emotionPose('calm')); const rest = lord.metrics().eyeOpen;
    lord.pose(emotionPose('surprise')); assert.ok(lord.metrics().eyeOpen > rest * 1.3);
    lord.pose({ ...emotionPose('calm'), lidU: 1 }); assert.ok(lord.metrics().eyeOpen < .05);
  });
  it('is read by the check as the emotion it plays, against faces that carry the same bearing', () => {
    const lord = createActingFace(LORD, { size: [.5, .5] });
    for (const e of ['calm', 'resolve', 'fury', 'surprise', 'grief']) {
      lord.pose(emotionPose(e));
      assert.equal(nearestEmotion(lord.metrics(), { layout: LORD }).name, e);
    }
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// Every face its own, fitted to the character (round 04; the user, 2026-12-04: "The faces of different people are too
// similar ... the emperor and the person next to him has almost the same face ... Selene and Queen Maren, they are the
// same face just with a different outfit. You need to have more variations in faces and the faces should fit the setup
// of the character"). Expected values come from the rules written here and from the reference trailer measured in face
// pixels (outputs/skill-tests/facial-acting/round-04/ref-frames; FACIAL_ACTING.md "Every face its own").
describe('every face its own: old faces are unchanged', () => {
  it('a look with none of the new fields builds the face it built before round 04: metrics in every emotion, every skin pixel', async () => {
    const { readFileSync } = await import('node:fs');
    // written from the module before round 04 (outputs/skill-tests/facial-acting/round-04/snapshot-old-faces.mjs): the
    // test's Wren and Bram, episode 1's emperor, Vesper, Selene, Maren and a lord, a square head, every old skin field
    const snap = JSON.parse(readFileSync(new URL('./fixtures/actingFaces-before-round04.json', import.meta.url), 'utf8')).faces;
    const asJson = v => JSON.parse(JSON.stringify(v)); // exactly as the fixture holds it (no rounding; -0 is 0)
    assert.ok(Object.keys(snap).length >= 9);
    for (const [name, s] of Object.entries(snap)) {
      const face = createActingFace(s.look, { size: s.size });
      for (const [e, m] of Object.entries(s.metrics)) { face.pose(emotionPose(e)); assert.deepEqual(asJson(face.metrics()), m, `${name} ${e}`); }
      assert.deepEqual(skinPixels(s.look)(s.skin.length), s.skin, `${name}: skin pixels`);
      assert.deepEqual(hairMask(s.look)(s.skin.length).map(r => r.map(Number).join('')), s.hair, `${name}: hair`);
    }
  });
});

describe('a face is one closed shape on one head (auditFaceClosed, headPieces)', () => {
  // the user, 2026-12-04, on the queen at 0:47: "some people's face has noticeable gap in there face like this one. This
  // needs to be avoided ... I think it is caused by the head is made using more than one piece ... let's make sure we
  // don't make the head using more than one piece"
  const HEAD = [.5, .625, .5];
  // the hair shell of the 03:53 bundle, as hairShell built it then (a hand description of its boxes): a cap 2.5 cm proud
  // all round, side pieces 5.5 cm wide centred 3.5 mm inside the head's side, 0.66 of the head's height under the cap
  const shell = len => [{ name: 'the cap of hair', size: [.55, .115, .55], at: [0, .5725, 0] }, ...[-1, 1].map(s => ({ name: 'a side lock', size: [.055, .625 * len, .509], at: [s * .2465, .625 - .09 - .625 * len / 2 + .01, 0] }))];
  it("the queen's head as the bundle built it fails: side locks 0.38 px outside her face that end at row 7.9, beside her mouth", async () => {
    const { COURT_FACES } = await import('../src/cinema/skillTests/facialActingCast.js');
    const f = auditFaceClosed(COURT_FACES.queen, { pieces: facePieces(HEAD, shell(.66)) }), kinds = f.map(x => x.kind);
    assert.ok(kinds.includes('PIECES'), 'more than one piece');
    const notch = f.filter(x => x.kind === 'NOTCH');
    assert.equal(notch.length, 2, JSON.stringify(f)); assert.match(notch[0].text, /0\.38 px outside/); assert.match(notch[0].text, /row 7\.88 of 10/); // (0.09 - 0.01 + 0.4125) / 0.0625
  });
  it('the court, Wren and Bram as the test builds them now: one head each, only worn things round it, and closed', async () => {
    const { COURT_FACES, FACES } = await import('../src/cinema/skillTests/facialActingCast.js');
    // what each wears above the brows: the queen's and the consort's bands (7 cm under the head's top, 4.5 and 3.5 cm
    // tall, 4 cm proud), Wren's red band
    const band = (h, low = .07, w = .58) => ({ name: 'a band', worn: true, size: [w, h, .58], at: [0, .625 - low + h / 2, 0] });
    const wear = { queen: [band(.045)], consort: [band(.035)], wren: [band(.04, .07, .565)] };
    const cast = Object.fromEntries([...Object.entries(COURT_FACES), ['wren', FACES.wren], ['bram', FACES.bram]].map(([n, look]) => [n, { look, pieces: facePieces(HEAD, wear[n] ?? []) }]));
    const found = auditCastVariety(cast).filter(f => f.kind !== 'ALIKE');
    assert.deepEqual(found.map(f => f.text), []);
  });
  it('a thing worn that stands outside the face and ends on the cheek is a notch; one above the brows or down to the jaw is not', () => {
    const look = { skin: '#c98f66', hair: ['#2a1b15', 1] }, at = (y1, y0 = -.5) => [{ name: 'a hood', worn: true, x0: -.5, x1: 8.5, y0, y1 }];
    assert.equal(auditFaceClosed(look, { pieces: at(1.2) }).length, 0, 'a brim over the brows');
    assert.equal(auditFaceClosed(look, { pieces: at(10.3) }).length, 0, 'down past the jaw');
    assert.deepEqual(auditFaceClosed(look, { pieces: at(6) }).map(f => f.kind), ['NOTCH']);
    assert.equal(auditFaceClosed(look, { pieces: [{ name: 'a lock inside', worn: true, x0: -.05, x1: .5, y0: 1, y1: 6 }] }).length, 0, 'inside the outline (a layer off the head)');
  });
  it('headPieces reads a built head: its box, its skin and its acting face are the head; a box beside it is a piece; a band is worn', () => {
    const fig = figure('a'); assert.deepEqual(headPieces(fig), []);
    const lock = new T.Mesh(new T.BoxGeometry(.06, .3, .5), new T.MeshBasicMaterial()); lock.name = 'a side lock'; lock.position.set(.26, .3, 0); fig.head.add(lock);
    const band = new T.Mesh(new T.BoxGeometry(.56, .04, .56), new T.MeshBasicMaterial()); band.position.set(0, .45, 0); band.userData.worn = true; fig.head.add(band);
    const got = headPieces(fig);
    assert.deepEqual(got.map(p => [p.name, p.worn]), [['a side lock', false], ['a box', true]]);
    assert.deepEqual(auditFaceClosed({ skin: '#d9a47c' }, { size: [.5, .5], pieces: got }).map(f => f.kind).sort(), ['NOTCH', 'PIECES']);
  });
  it('no face faceFor makes has a hole or a pixel cut from its edge; a narrow jaw is a shade that keeps 0.91 of the pixel inside', () => {
    let n = 0;
    for (const role of ['emperor', 'chancellor', 'queen', 'lord', 'regent', 'veteran', 'recruit', 'soldier']) for (const origin of Object.keys(ORIGINS)) for (const age of [17, 45, 75]) for (const sex of ['m', 'f']) {
      const l = faceFor({ role, origin, age, sex, life: age > 40 ? 'war' : 'court' }, { seed: n++ % 3 + 1 });
      assert.deepEqual(auditFaceClosed(l).map(f => f.text), [], JSON.stringify(l));
    }
    const lum = c => { const v = parseInt(c.slice(1), 16); return .299 * (v >> 16) + .587 * (v >> 8 & 255) + .114 * (v & 255); };
    const plain = skinPixels({ skin: '#c98f66', nose: { w: 2, len: 1 } })(10), narrow = skinPixels({ skin: '#c98f66', nose: { w: 2, len: 1 }, jaw: -1 })(10);
    assert.ok(lum(narrow[9][0]) < lum(plain[9][0]) - 3, 'the jaw is narrower: its corners darker');
    assert.ok(lum(narrow[9][0]) >= CLOSED.keep * lum(narrow[9][1]) - 1 && lum(narrow[9][0]) >= CLOSED.keep * lum(narrow[8][0]) - 1, 'and still the face: not a pixel cut away');
  });
  it("an old man's stubble is whole: the hollows under his eyes and a scar stop where it starts", () => {
    const l = { skin: '#d1a48d', hair: ['#1a1410', 1], nose: { w: 2, len: 1 }, age: 2, mouthY: .745, stubble: '#5a4a40', scar: 'L' };
    const g = skinPixels(l)(10), row = 6; // the stubble's first row (0.745 + 0.035 of 10, less one) is the hollows' row
    const lum = c => { const v = parseInt(c.slice(1), 16); return .299 * (v >> 16) + .587 * (v >> 8 & 255) + .114 * (v & 255); };
    const spread = Math.max(...g[row].map(lum)) - Math.min(...g[row].map(lum));
    assert.ok(spread < 22, `row ${row} under the stubble: ${g[row].join(' ')}`);
    assert.deepEqual(auditFaceClosed(l), []);
  });
});

describe('every face its own: the cast check (auditCastVariety)', () => {
  // the user's failing pairs, as episode 1 builds them today (brokenDressGemini4.js actingLookOf on the kit's figures;
  // round-04/verify-lead.mjs prints them): one layout, the same skin rule, colours apart
  const EPISODE = {
    emperor: { skin: '#be8e6e', iris: '#1e562c', hair: ['#684830', 1], age: 1 },
    vesper: { skin: '#cbb8ae', iris: '#2f6485', hair: ['#2a1c14', 1], goatee: '#2a2a36' },
    selene: { skin: '#cfa894', iris: '#7c42bc', hair: ['#181216', 1], lashes: true },
    maren: { skin: '#cfa894', iris: '#345b95', hair: ['#5a3418', 1], lashes: true },
  };
  // The trailer's own people, measured on full frames (round-04/ref-frames) in pixels of the face's grid (8 x 8): the
  // white of an eye at rest (eyeH is the wide-open height, rest / 0.7), the eye centres from the middle, the eye line
  // down the face, the iris and where it sits, the brow, the nose, the mouth line, the skin in the frame's light
  const REFERENCE = {
    // shot 1 (2.40 s) and shot 8 (17.20 s): tan (206,100,108 at 17.2), eyes 1.8 x 1.0 at rest, 1.9 out, 0.6 down under
    // the helmet, violet irises 1 x 1 on the inner side, brows 1.9 x 0.4, a painted nose 2 x 1 a fifth darker, a mouth
    // line of 2 px, the lower face stubbled
    steve: { skin: '#ce646c', iris: '#5a10a0', eyeW: 1.8, eyeH: 1.45, eyeDX: 1.9, eyeY: .6, irisW: 1, irisH: 1.05, irisIn: .4, browW: 1.9, browThick: .4, mouthScale: 1, mouthY: .86, nose: { w: 2, len: 1, tone: .8 }, stubble: '#5a3020' },
    // shots 1 and 8: fair (242,162,171 at 17.2: 1.46 x his luma in the same frame), eyes 2.2 x 1.6, 2.1 out, 0.55 down,
    // green irises 1.3 x 1.5, brows of her orange hair 2 x 0.3, no nose, a mouth line of 1.4 px, a slanted fringe
    alex: { skin: '#f2a2ab', iris: '#106020', hair: ['#d86a30', 2], fringe: [3, 3, 2, 2, 1, 1, 1, 3], eyeW: 2.2, eyeH: 2.25, eyeDX: 2.1, eyeY: .55, irisW: 1.3, irisH: 1.5, irisIn: .3, browW: 2, browThick: .3, mouthScale: .7, nose: false, lashes: true },
    // shot 8 (17.20 s), the back row: eyes 2 x 2 white and iris side by side, 1.55 out, low (0.64 down) under a fringe of
    // 4 rows, no nose, no mouth drawn
    blond: { skin: '#b97b86', iris: '#4040d0', hair: ['#8a6a3a', 4], eyeW: 2, eyeH: 2.6, eyeDX: 1.55, eyeY: .64, irisW: 1, irisH: 1.8, irisIn: .5, browW: 1.6, browThick: .3, mouthScale: .5, nose: false },
    // shot 7 (14.00 s): ruddy (134,64,72; the goggled man beside him 221,116,135), small eyes 2 x 1, 2.2 out (a gap of
    // 2.7), high (0.42 down), a nose 2 px wide and 2 long, an open grin 3 px wide, hair down the sides of the face
    red: { skin: '#864048', iris: '#201010', hair: ['#5a2a20', 2], fringe: [7, 7, 2, 2, 2, 2, 7, 7], eyeW: 2, eyeH: 1.45, eyeDX: 2.2, eyeY: .42, irisW: 1, irisH: 1, irisIn: .5, browW: 1.6, browThick: .3, mouthScale: 1.5, mouthY: .7, nose: { w: 2, len: 2, tone: .78 } },
    // shot 7 (14.00 s): goggles over the brow, eyes 2 x 0.8, blue irises, a nose 2 x 2, a short line of a mouth
    goggles: { skin: '#dd7487', iris: '#2050c0', hair: ['#3a2a22', 3], eyeW: 2, eyeH: 1.15, eyeDX: 2, eyeY: .5, irisW: 1, irisH: .8, irisIn: .5, browW: 1.6, browThick: .3, mouthScale: .8, nose: { w: 2, len: 2, tone: .8 } },
    // shot 8 (17.20 s): grey (96,89,117), eyes 2 x 1 set wide (2.5 out) either side of a nose 2 px wide and 4 long, heavy
    // brows 3 x 1 stepped down at the inner end
    pillager: { skin: '#605975', iris: '#203a50', eyeW: 2, eyeH: 1.45, eyeDX: 2.5, eyeY: .45, irisW: 1, irisH: 1, browW: 3, browThick: 1, mouthScale: .5, nose: { w: 2, len: 4, tone: .75 }, bearing: { browTilt: 14 } },
  };
  it("reports the user's pairs as one face: Selene and Maren, the emperor and Vesper", () => {
    const found = auditCastVariety(EPISODE);
    const pair = (a, b) => found.find(f => (f.a === a && f.b === b) || (f.a === b && f.b === a));
    assert.ok(pair('selene', 'maren'), 'Selene and Maren');
    assert.ok(pair('emperor', 'vesper'), 'the emperor and Vesper');
    // the same layout, so nothing of shape between Selene and Maren; colour alone does not count
    assert.equal(pair('selene', 'maren').shape.length, 0);
    assert.ok(pair('selene', 'maren').colour.includes('hair') && pair('selene', 'maren').colour.includes('iris'));
  });
  it("the trailer's people come out as different people", () => {
    const found = auditCastVariety(Object.fromEntries(Object.entries(REFERENCE).map(([k, look]) => [k, { look, size: [.5, .5] }])));
    assert.deepEqual(found.map(f => f.text), []);
  });
  it("the skill test's court passes it, every pair, and each face passes the design audit under its hair; the same people on one layout do not", async () => {
    const { COURT_FACES, BEFORE_FACES } = await import('../src/cinema/skillTests/facialActingCast.js');
    assert.ok(Object.keys(COURT_FACES).length >= 6);
    assert.deepEqual(auditCastVariety(COURT_FACES).map(f => f.text), []);
    for (const [name, look] of Object.entries(COURT_FACES)) assert.deepEqual(auditFaceDesign(look, { size: [.5, .625], hairline: 1.45 }).map(f => f.text), [], name);
    // the user's own pairs among them, on today's one layout: the emperor and the man at his shoulder, the two women
    const before = auditCastVariety(BEFORE_FACES), has = (a, b) => before.some(f => (f.a === a && f.b === b) || (f.a === b && f.b === a));
    assert.ok(has('emperor', 'chancellor') && has('queen', 'consort'), JSON.stringify(before.map(f => f.a + '/' + f.b)));
  });
  it('the same face in another skin, hair and iris colour is reported: colour is the last lever, never the only one', () => {
    const a = { skin: '#cf9670', iris: '#00468c', hair: ['#2a1b15', 1], eyeDX: 2.2, nose: { w: 4, len: 2 }, jaw: .6 };
    const b = { ...a, skin: '#9c6a48', iris: '#4a1a8a', hair: ['#a86838', 1] };
    assert.equal(auditCastVariety({ a, b }).length, 1);
  });
});

describe('every face its own: from a setup to a face (faceFor)', () => {
  const SOLDIER = { role: 'soldier', age: 28, sex: 'm', life: 'war', origin: 'south' };
  it('two soldiers of one setup are two people; a squad made apart passes the cast check', () => {
    const a = faceFor(SOLDIER, { seed: 1 }), b = faceFor(SOLDIER, { seed: 2 });
    assert.ok(faceDistance(a, b).shape.length >= VARIETY_RULES.minShape, JSON.stringify(faceDistance(a, b)));
    const squad = {};
    for (let i = 0; i < 6; i++) squad['s' + i] = faceFor(SOLDIER, { seed: 10 + i, apart: Object.values(squad) });
    assert.deepEqual(auditCastVariety(squad).map(f => f.text), []);
  });
  it('an older face carries its lines and greyer hair (the same person at 30 and at 70)', () => {
    const at = age => faceFor({ role: 'lord', age, sex: 'm', life: 'court', origin: 'heartland' }, { seed: 4 });
    const young = at(30), old = at(70), rows = 10, eye = Math.round(rows * (old.eyeY ?? .45));
    const corner = look => { const g = skinPixels(look)(rows), lum = g.flat().map(luma).sort((x, y) => x - y), med = lum[40]; return luma(g[eye][0]) / med; };
    // crow's feet: the outer pixel of the eye row a tenth darker against the face's own skin
    assert.ok(corner(old) < corner(young) - .06, `${corner(old)} against ${corner(young)}`);
    assert.ok(luma(old.hair[0]) > luma(young.hair[0]) + 30 && saturationOf([...old.hair[0].slice(1).match(/../g)].map(h => parseInt(h, 16))) < .3, 'grey hair');
    assert.ok(!old.hair || old.fringe.slice(2, 6).every(n => n === 0) || old.fringe.reduce((s, n) => s + n) < young.fringe.reduce((s, n) => s + n), 'a hairline that recedes');
  });
  it("a ruler's eyes are narrower than a recruit's, with no glint, and the chin carried up (film/README.md guideline 9)", () => {
    const ruler = faceFor({ role: 'emperor', age: 40, sex: 'm', life: 'court', origin: 'heartland' }, { seed: 3 });
    const recruit = faceFor({ role: 'recruit', age: 17, sex: 'm', life: 'war', origin: 'heartland' }, { seed: 3 });
    const open = l => { const f = createActingFace(l, { size: [.5, .625] }); f.pose(emotionPose('neutral')); return f.metrics().eyeOpen; };
    assert.ok(open(ruler) < open(recruit) - .3, `${open(ruler)} against ${open(recruit)}`);
    assert.equal(ruler.glint, false);
    assert.ok(ruler.bearing.headPitch > 0);
  });
  it('a life outdoors darkens and warms the skin; a court life does not', () => {
    const one = { skin: ['#c08a64'], hair: ['#2a1b15'], iris: ['#00468c'] }; // one skin to choose from: the life makes the difference
    const veteran = faceFor({ role: 'veteran', age: 44, sex: 'm', life: 'war', origin: one }, { seed: 5 });
    const courtier = faceFor({ role: 'courtier', age: 44, sex: 'm', life: 'court', origin: one }, { seed: 5 });
    // the bare forehead (rows 2-3, the middle four columns): the base skin 146.7 of luma; at court x1.04 + 3: 155.6; weathered
    // (0.85: 6 % darker, 8.5 % of the way to a warm red of luma 129): 137.1 (hand calculation; the pixels' own shading is the same on both)
    const forehead = l => { const g = skinPixels(l)(10), m = hairMask(l)(10), v = []; for (let y = 2; y < 4; y++) for (let x = 2; x < 6; x++) if (!m[y][x]) v.push(luma(g[y][x])); return v.reduce((a, b) => a + b, 0) / v.length; };
    const red = l => { const c = skinPixels(l)(10)[3][3], n = parseInt(c.slice(1), 16); return (n >> 16) / (n >> 8 & 255); };
    assert.ok(veteran.weathered > .5 && !courtier.weathered);
    assert.ok(forehead(veteran) < forehead(courtier) - 12, `${forehead(veteran)} against ${forehead(courtier)}`);
    assert.ok(red(veteran) > red(courtier) + .02, 'warmer');
    assert.ok(veteran.scar, 'a veteran of the wars carries a scar');
  });
  it("the temperament shows at rest: a schemer's mouth is up at one corner, a grim man's brows sit low, a wary one's lids narrow the eye, an eager one's open it", () => {
    // each face at rest against the same face with no bearing (the temperament is all that differs)
    const base = { role: 'common', age: 35, sex: 'm', life: 'field', origin: 'heartland' };
    const rest = look => { const f = createActingFace(look, { size: [.5, .625] }); f.pose(emotionPose('neutral')); return f.metrics(); };
    const pair = t => { const look = faceFor({ ...base, temperament: t }, { seed: 2 }); return [rest(look), rest({ ...look, bearing: undefined })]; };
    const [cun, cun0] = pair('cunning'), [grim, grim0] = pair('grim'), [kind, kind0] = pair('kind'), [wary, wary0] = pair('wary'), [eager, eager0] = pair('eager');
    assert.ok(cun.mouthCurve > cun0.mouthCurve + .05 && Math.abs(cun.mouthSkew) > .1, 'a thin smile, to one side');
    assert.ok(grim.browHeight < grim0.browHeight - .15 && grim.eyeOpen < grim0.eyeOpen * .8, 'brows down, a squint');
    assert.ok(kind.mouthCurve > kind0.mouthCurve + .03 && kind.browHeight > kind0.browHeight, 'a smile at rest, brows up');
    assert.ok(wary.eyeOpen < wary0.eyeOpen * .9, 'lids drawn in');
    assert.ok(eager.eyeOpen > eager0.eyeOpen * 1.05 && eager.browHeight > eager0.browHeight, 'eyes and brows up');
  });
  it("a woman's brows are finer than a man's of the same setup, and she has lashes and no facial hair", () => {
    for (const seed of [1, 2, 3]) {
      const s = { role: 'lord', age: 40, life: 'court', origin: 'east' }, m = faceFor({ ...s, sex: 'm' }, { seed }), f = faceFor({ ...s, sex: 'f' }, { seed });
      assert.ok(f.browThick < m.browThick, `${f.browThick} against ${m.browThick}`);
      assert.ok(f.lashes && !f.beard && !f.moustache && !f.stubble && !f.goatee);
    }
  });
  it('every face it makes can act: the design audit passes for every role, age and origin', () => {
    const roles = ['emperor', 'queen', 'consort', 'chancellor', 'lord', 'regent', 'veteran', 'recruit', 'farmer'];
    for (const role of roles) for (const origin of Object.keys(ORIGINS)) for (const [age, sex] of [[18, 'm'], [34, 'f'], [58, 'm'], [75, 'f']]) {
      const look = faceFor({ role, origin, age, sex }, { seed: age });
      assert.deepEqual(auditFaceDesign(look, { size: [.5, .625] }).map(f => f.text), [], `${role} ${origin} ${age} ${sex}`);
    }
  });
  it("a painted nose ends above the mouth's line: one that runs into its row is reported, and faceFor's long noses bring the mouth down", () => {
    // a tall face: the eye row is 5 (0.45 of 10 rows), the nose starts a row under it, the mouth's line is in row 7 (0.765)
    const kinds = l => auditFaceDesign(l, { size: [.5, .625] }).map(f => f.kind);
    assert.ok(kinds({ skin: '#c98f66', hair: ['#2a1b15', 1], nose: { w: 2, len: 3 } }).includes('NOSE'), 'rows 6-8 over the line in row 7');
    assert.ok(!kinds({ skin: '#c98f66', hair: ['#2a1b15', 1], nose: { w: 2, len: 1 } }).includes('NOSE'), 'row 6 only');
    assert.ok(!kinds({ skin: '#c98f66', hair: ['#2a1b15', 1], nose: { w: 2, len: 3 }, eyeY: .425, mouthY: .83 }).includes('NOSE'), 'rows 5-7, the line in row 8');
    const long = [1, 2, 3, 4, 5, 6].map(seed => faceFor({ role: 'chancellor', age: 50, sex: 'm', life: 'study', origin: 'heartland' }, { seed })).filter(l => l.nose.len >= 2);
    assert.ok(long.length >= 2, 'counsel asks for a long nose');
    for (const l of long) assert.ok(!kinds(l).includes('NOSE') && l.mouthY > .765, JSON.stringify([l.nose, l.eyeY, l.mouthY]));
  });
  it('the iris rests toward the nose (irisIn) and never leaves the white, whatever the gaze', () => {
    const f = createActingFace({ irisIn: .4, eyeW: 2 }, { size: [.5, .625] });
    for (const gazeX of [-1, -.5, 0, .5, 1]) {
      f.pose({ gazeX });
      for (const s of [-1, 1]) { const w = boxOf(f, 'white' + s), i = boxOf(f, 'iris' + s); assert.ok(i.x0 >= w.x0 - 1e-6 && i.x1 <= w.x1 + 1e-6, `gaze ${gazeX}, eye ${s}`); }
    }
    f.pose({}); const l = boxOf(f, 'iris-1'), wl = boxOf(f, 'white-1');
    assert.ok((l.x0 + l.x1) / 2 > (wl.x0 + wl.x1) / 2 + .3, 'at rest the left iris sits toward the nose');
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// Episode 1 of The Age of Broken Blocks, its faces redesigned (2026-12-04). The user, after round 04: "Now re-design the
// faces of the characters"; the note that started round 04: "the emperor and the person next to him has almost the same
// face ... Selene and Queen Maren, they are the same face just with a different outfit ... the faces should fit the setup
// of the character"; and on the queen of the test: "let's make sure we don't make the head using more than one piece".
// The cast is built as its cast page builds it (buildEntry), and its extras as the clips build them (a copy's own index).
describe('episode 1: every face its own, on a head of one box', () => {
  // a canvas that takes the paint and keeps nothing, and item pictures that load blank: the cast builds without a browser
  class Ctx { getImageData(x, y, w, h) { return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } createImageData(w, h) { return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } measureText() { return { width: 1 }; } }
  class Canvas { constructor() { this.width = 300; this.height = 150; this.style = {}; } getContext() { return this._c ??= new Proxy(new Ctx(), { get: (t, k) => (k in t ? t[k] : typeof k === 'string' ? () => {} : undefined), set: (t, k, v) => { t[k] = v; return true; } }); } toDataURL() { return ''; } }
  class Img { constructor() { this.width = this.naturalWidth = 16; this.height = this.naturalHeight = 16; } set src(u) { this._u = u; setTimeout(() => this.onload?.()); } get src() { return this._u; } addEventListener(k, f) { if (k === 'load') this.onload = f; if (k === 'error') this.onerror = f; } removeEventListener() {} decode() { return Promise.resolve(); } }
  let built = null;
  async function cast() {
    if (built) return built;
    const prev = [globalThis.document, globalThis.Image];
    globalThis.document = { createElement: () => new Canvas(), createElementNS: () => new Canvas() }; globalThis.Image = Img;
    try {
      const { CAST, buildEntry } = await import('../src/cinema/broken-blocks/episode-1/brokenCastIndexGemini4.js');
      const D = await import('../src/cinema/broken-blocks/episode-1/brokenDressGemini4.js'), C = await import('../src/cinema/brokenCastGemini4.js');
      const figs = {};
      for (const e of CAST) { if (e.id === 'florinNight' || e.id === 'florinPig') continue; const { figure } = await buildEntry(e); if (figure.userData.actingLook) figs[figure.name] = figure; }
      // six copies of each of the extras' templates (the clips: praetorians, courtiers, Qin's crossbowmen, Qi's mariners, Yan's scouts, Jin's wardens)
      for (const make of [k => C.citadelGuard(k, 'sword'), C.courtier, C.qinSoldier, C.qiMariner, C.yanScout, C.jinWarden]) for (let k = 0; k < 6; k++) {
        const f = await make(k); if (figs[f.name]) continue; await D.gameItems(f); D.dressFigure(f); if (f.userData.actingLook) figs[f.name] = f;
      }
      return (built = figs);
    } finally { [globalThis.document, globalThis.Image] = prev; }
  }
  it('no two people share a face (4+ features of shape apart, colour aside), and every head is closed', async () => {
    const figs = await cast(), names = Object.keys(figs);
    assert.ok(names.length >= 50, `${names.length} faces`);
    const found = auditCastVariety(Object.fromEntries(names.map(n => [n, { look: figs[n].userData.actingLook, size: figs[n].spec.head.size.slice(0, 2), pieces: headPieces(figs[n]) }])));
    assert.deepEqual(found.map(f => f.text), []);
    // the two pairs the user named, by name
    for (const [a, b] of [['emperor', 'vesper'], ['consort', 'maren']]) assert.ok(faceDistance(figs[a].userData.actingLook, figs[b].userData.actingLook).shape.length >= 4, `${a} / ${b}`);
  });
  it('a head is one box: hair painted on it (Selene and Maren to the jaw, Old Pell grey), nothing on it but what is worn', async () => {
    const figs = await cast();
    for (const n of ['consort', 'maren', 'pell', 'emperor', 'vesper', 'george']) {
      assert.deepEqual(headPieces(figs[n]).filter(p => !p.worn).map(p => p.name), [], `${n}: pieces of its head's shape`);
      assert.ok(figs[n].userData.hairOnBox, `${n}: hair painted on the box`);
    }
    // long hair is painted the whole way down the head's sides, a man's cropped hair a quarter of the way (the game's Steve)
    assert.equal(figs.consort.userData.hairOnBox.rows, 10); assert.equal(figs.maren.userData.hairOnBox.rows, 10);
    assert.ok(figs.emperor.userData.hairOnBox.rows <= 4, `the emperor's hair: ${figs.emperor.userData.hairOnBox.rows} rows`);
  });
  it('the rulers and the lords look like they rule (N-02): no glint, eyes no taller than 1.6 px, full brows, brows low, lids heavy', async () => {
    const figs = await cast();
    for (const n of ['emperor', 'maren', 'mordrek', 'florin', 'aaron', 'george']) {
      const l = figs[n].userData.actingLook;
      assert.equal(l.glint, false, n); assert.ok(l.eyeH <= 1.6, `${n}: eyeH ${l.eyeH}`); assert.ok(l.browThick >= .45, `${n}: brows ${l.browThick}`);
      assert.ok((l.bearing?.browY ?? 0) <= -.1 && (l.bearing?.lidU ?? 0) >= .12, `${n}: bearing ${JSON.stringify(l.bearing)}`);
    }
  });
  it('the faces fit the people: the old are lined and the young are not; the boy archer and the small prince have the widest eyes of their ranks', async () => {
    const figs = await cast(), L = n => figs[n].userData.actingLook;
    for (const n of ['pell', 'george', 'mordrek']) assert.ok((L(n).age ?? 0) >= 2, `${n} (over 65): age ${L(n).age}`);
    for (const n of ['emperor', 'consort', 'princeIlian', 'princeValen', 'praetorian11']) assert.ok(!L(n).age, `${n} (under 25): age ${L(n).age}`);
    // the young archer of the west wall (praetorian11) among the guards; Prince Valen among the royal house
    const guards = Object.keys(figs).filter(n => /^praetorian\d+$/.test(n) && n !== 'praetorian11');
    assert.ok(guards.length >= 4 && guards.every(n => L(n).eyeH < L('praetorian11').eyeH), 'the boy archer');
    assert.ok(['emperor', 'maren', 'consort', 'princeIlian'].every(n => L(n).eyeH < L('princeValen').eyeH), 'the small prince');
  });
});
