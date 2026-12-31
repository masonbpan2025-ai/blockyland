// Compact figures (src/cinema/cineCompact.js; film/guides/THEATER_MODE.md, "Keeping the frame rate"): a figure drawn by
// one skinned mesh whose bones are its own pieces. What must hold, with every expected value worked here by hand:
//   - a face's picture is in its own cell of the atlas, the right way up, with its own edge colour round it;
//   - every vertex of a piece lands where the piece's own mesh would draw it, in any pose, through three.js's own
//     skinning arithmetic (bone matrix x bone inverse), and a folded limb's vertices where its own skeleton puts them;
//   - a hidden piece is not drawn; a mirrored piece keeps its faces outward;
//   - the count of draws and materials after the call; the figure's own meshes untouched and measurable.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { setDepthStep, DEPTH_STEP } from '../src/outfitLayers.js';
import { compactCast, compactFigure, compactPlan, compactable, packCells, paintAtlas, mipLevels, encode, surfaceKey, setCompact, COMPACT_LAYER, ATLAS } from '../src/cinema/cineCompact.js';

// ------------------------------------------------------------------ pictures without a canvas: { data, width, height }
const hex = c => [c >> 16, c >> 8 & 255, c & 255];
/** A picture w x h whose pixel (x, y) is colour(x, y) (0xRRGGBB); y = 0 is the first row of the data. */
function picture(w, h, colour) {
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [r, g, b] = hex(colour(x, y)); data.set([r, g, b, 255], (y * w + x) * 4); }
  const t = new T.DataTexture(data, w, h); t.colorSpace = T.SRGBColorSpace; t.flipY = true; // (as a canvas texture: v = 1 is the first row)
  return t;
}
const std = (o = {}) => new T.MeshStandardMaterial({ roughness: .9, metalness: 0, ...o });
/** The atlas pixel a uv of the compact mesh reads (nearest, as the magnified picture is drawn). */
const texel = (tex, u, v) => { const { data, width, height } = tex.image, x = Math.min(width - 1, Math.floor(u * width)), y = Math.min(height - 1, Math.floor(v * height)), i = (y * width + x) * 4; return (data[i] << 16) | (data[i + 1] << 8) | data[i + 2]; };

// ------------------------------------------------------------------ a small figure: a hip, a box on it, an arm that folds
function figure() {
  const fig = new T.Group(); fig.name = 'fig'; fig.props = {};
  const hips = new T.Group(); hips.position.set(0, 1, 0); fig.add(hips);
  // a body box, six faces of six plain colours
  const COL = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff];
  const body = new T.Mesh(new T.BoxGeometry(.5, .75, .25), COL.map(c => std({ color: c }))); body.name = 'body'; body.castShadow = true; hips.add(body);
  // a plate on a turned bone, its front painted 4 x 2: the first row red to yellow, the second blue
  const bone = new T.Group(); bone.position.set(.4, .2, 0); bone.rotation.z = .7; hips.add(bone);
  const front = picture(4, 2, (x, y) => (y === 0 ? [0xff0000, 0xff5500, 0xffaa00, 0xffff00][x] : 0x0000ff));
  const plate = new T.Mesh(new T.BoxGeometry(.2, .1, .05), [0, 1, 2, 3, 4].map(() => std({ color: 0x808080, roughness: .5, metalness: .35 })).concat(std({ map: front, roughness: .5, metalness: .35 })));
  plate.name = 'plate'; plate.position.set(0, -.3, .1); plate.castShadow = true; bone.add(plate);
  // a two-bone limb, as ironFigure.js builds one: 8 slices, the lower half bound to the second bone
  const geo = new T.BoxGeometry(.2, .8, .2, 1, 8, 1); geo.translate(0, -.4, 0);
  const pos = geo.attributes.position, si = [], sw = [];
  for (let i = 0; i < pos.count; i++) { const low = pos.getY(i) < -.4 + 1e-6 ? 1 : 0; si.push(low, 0, 0, 0); sw.push(1, 0, 0, 0); }
  geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4));
  const armGroup = new T.Group(); armGroup.position.set(-.4, .3, 0); hips.add(armGroup);
  const limb = new T.SkinnedMesh(geo, [0, 1, 2, 3, 4, 5].map(i => std({ color: 0x102030 + i }))); limb.name = 'limb'; limb.castShadow = true;
  const upper = new T.Bone(), lower = new T.Bone(); lower.position.y = -.4; upper.add(lower); limb.add(upper); armGroup.add(limb);
  fig.updateMatrixWorld(true); limb.bind(new T.Skeleton([upper, lower]));
  // a see-through piece (it stays as it is) and a prop in the hand (taken, unless the film says props: false)
  const veil = new T.Mesh(new T.BoxGeometry(.1, .1, .1), std({ transparent: true, opacity: .5 })); veil.name = 'veil'; hips.add(veil);
  const sword = new T.Mesh(new T.BoxGeometry(.05, .9, .02), std({ color: 0xcccccc })); sword.name = 'sword'; lower.add(sword); fig.props.weapon = sword;
  return { fig, hips, body, bone, plate, limb, upper, lower, armGroup, veil, sword };
}
/** Where the shader draws vertex i of a compact mesh: sum of weight x boneMatrix x position (bindMatrix is I), in the figure's
 *  own space, then the mesh's matrixWorld. */
function skinned(mesh, i, out = new T.Vector3()) {
  const g = mesh.geometry, p = new T.Vector3().fromBufferAttribute(g.attributes.position, i), si = g.attributes.skinIndex, sw = g.attributes.skinWeight, sk = mesh.skeleton, m = new T.Matrix4(), q = new T.Vector3();
  out.set(0, 0, 0);
  for (const k of ['X', 'Y', 'Z', 'W']) { const w = sw['get' + k](i); if (!w) continue; m.fromArray(sk.boneMatrices, si['get' + k](i) * 16); out.addScaledVector(q.copy(p).applyMatrix4(m), w); }
  return out.applyMatrix4(mesh.matrixWorld);
}

test('the sRGB coding is exact for every byte', () => {
  // a colour that came from a byte goes back to that byte: 0x33 is 0.0331 in linear light ((0.2 + 0.055) / 1.055)^2.4
  assert.ok(Math.abs(((0x33 / 255 + .055) / 1.055) ** 2.4 - .033105) < 1e-5);
  for (let b = 0; b < 256; b++) { const c = b / 255, lin = c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; assert.equal(encode(lin), b); }
});

test('cells are packed apart: a gutter round each, origins on the mip grid, inside the atlas', () => {
  const cells = [{ w: 32, h: 48 }, { w: 2, h: 2 }, { w: 20, h: 28 }, { w: 16, h: 16 }, { w: 2, h: 2 }, { w: 60, h: 8 }];
  const { width, height } = packCells(cells, { pad: 4, align: 4 });
  assert.ok(width % 4 === 0 && height % 4 === 0, 'every mip level of three is a whole number of pixels');
  for (const c of cells) { assert.equal(c.x % 4, 0); assert.equal(c.y % 4, 0); assert.ok(c.x - 4 >= 0 && c.y - 4 >= 0 && c.x + c.w + 4 <= width && c.y + c.h + 4 <= height, 'the gutter is inside'); }
  // no two cells closer than twice the gutter in both directions at once
  for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) { const a = cells[i], b = cells[j];
    const dx = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w)), dy = Math.max(b.y - (a.y + a.h), a.y - (b.y + b.h)); assert.ok(dx >= 8 || dy >= 8, `cells ${i} and ${j} are ${dx}, ${dy} apart`); }
  // the cells with their gutters are 40x56 + 12x12 + 28x36 + 24x24 + 12x12 + 68x16 = 5200 pixels: no more than half the atlas is empty
  assert.ok(width * height >= 5200 && width * height <= 10400, `${width} x ${height}`);
});

test('a cell is painted with its own edge colour round it, and the mip levels do not mix two cells', () => {
  // two cells side by side, 8 apart: one all (200, 0, 0), one all (0, 0, 200)
  const cells = [{ x: 4, y: 4, w: 4, h: 4, pixel: (x, y, o) => { o[0] = 200; o[1] = 0; o[2] = 0; } }, { x: 16, y: 4, w: 4, h: 4, pixel: (x, y, o) => { o[0] = 0; o[1] = 0; o[2] = 200; } }];
  const data = paintAtlas(cells, 32, 16, { pad: 4 }), at = (d, w, x, y) => [d[(y * w + x) * 4], d[(y * w + x) * 4 + 1], d[(y * w + x) * 4 + 2]];
  assert.deepEqual(at(data, 32, 0, 0), [200, 0, 0]); assert.deepEqual(at(data, 32, 11, 11), [200, 0, 0]);   // the red cell's gutter: 4 each way
  assert.deepEqual(at(data, 32, 12, 4), [0, 0, 200]); assert.deepEqual(at(data, 32, 23, 0), [0, 0, 200]);  // the blue cell's begins at 16 - 4
  assert.deepEqual(at(data, 32, 24, 4), [0, 0, 0]);                                                       // beyond both: nothing
  const lv = mipLevels(data, 32, 16, 3);
  assert.deepEqual(lv.map(l => [l.width, l.height]), [[32, 16], [16, 8], [8, 4]]);
  // level 2 (a texel is 4 pixels): the red cell is texel (1, 1), its gutter texels (0..2, 0..2) are red too; blue's are (3..5, 0..2)
  for (const [x, y] of [[0, 0], [1, 1], [2, 2]]) assert.deepEqual(at(lv[2].data, 8, x, y), [200, 0, 0]);
  for (const [x, y] of [[3, 0], [4, 1], [5, 2]]) assert.deepEqual(at(lv[2].data, 8, x, y), [0, 0, 200]);
  // averaging is in linear light: half black, half white is 188 (0.5 in linear light: 1.055 * 0.5^(1/2.4) - 0.055 = 0.7354), not 128
  const bw = new Uint8Array(2 * 2 * 4); bw.set([255, 255, 255, 255, 0, 0, 0, 255, 255, 255, 255, 255, 0, 0, 0, 255]);
  assert.deepEqual([...mipLevels(bw, 2, 2, 2)[1].data.slice(0, 3)], [188, 188, 188]);
});

test('which materials can go into the atlas', () => {
  assert.equal(compactable(std()), true);
  assert.equal(compactable(std({ transparent: true })), false);
  assert.equal(compactable(std({ alphaTest: .5 })), false);
  assert.equal(compactable(new T.MeshBasicMaterial()), false, 'unlit: a glowing trim stays a draw of its own');
  assert.equal(compactable(new T.MeshLambertMaterial()), true, 'the game\'s models are Lambert');
  assert.notEqual(surfaceKey(new T.MeshLambertMaterial(), new T.Mesh()), surfaceKey(std(), new T.Mesh()), 'and never share a material with a standard one');
  const own = std(); own.onBeforeCompile = () => {}; assert.equal(compactable(own), false, 'a shader of its own');
  own.userData.lookShade = true; assert.equal(compactable(own), true, 'the look rig\'s shader is put on the compact material again');
  const rep = picture(2, 2, () => 0xffffff); rep.repeat.set(2, 2); assert.equal(compactable(std({ map: rep })), false, 'a tiled picture');
  // two faces draw with one material when they are the same kind of surface, whatever their colour
  const mesh = new T.Mesh();
  assert.equal(surfaceKey(std({ color: 0xff0000 }), mesh), surfaceKey(std({ color: 0x00ff00 }), mesh));
  assert.notEqual(surfaceKey(std({ roughness: .5 }), mesh), surfaceKey(std({ roughness: .9 }), mesh));
});

test('a figure is one mesh, a material a kind, and its own pieces stay', () => {
  const F = figure(), h = compactFigure(F.fig, { force: true });
  assert.equal(h.pieces, 4, 'the body, the plate, the limb and the sword in the hand');
  assert.deepEqual(h.left.map(l => [l.mesh.name, l.why]), [['veil', 'see-through']]);
  // before: 6 + 6 + 6 faces and the sword's one material, each a draw. After: two kinds of surface (rough 0.9 / 0: the
  // body, the limb, the sword; steel 0.5 / 0.35: the plate), no depth steps, so two draws in the picture, and one more
  // mesh that only casts the shadow
  assert.equal(h.drawsBefore, 19);
  assert.equal(h.materials, 2);
  assert.equal(h.meshes.length, 1); assert.equal(h.meshes[0].geometry.groups.length, 2);
  assert.equal(h.shadowDraws, 1);
  assert.equal(h.draws, 3);
  // every material has a cell of its own: 6 on the body, 6 on the plate, 6 on the limb, the sword's one
  assert.equal(h.atlas.cells, 19);
  // the figure's own meshes: still there, same materials, on the layer nobody draws; the others untouched
  for (const o of [F.body, F.plate, F.limb]) { assert.equal(o.parent !== null, true); assert.equal(o.layers.mask, 1 << COMPACT_LAYER); assert.equal(Array.isArray(o.material) && o.material.length, 6); }
  assert.equal(F.veil.layers.mask, 1); assert.equal(F.sword.layers.mask, 1 << COMPACT_LAYER);
  // a film that keeps its props as they are
  const G = figure(), hg = compactFigure(G.fig, { force: true, props: false });
  assert.deepEqual(hg.left.map(l => [l.mesh.name, l.why]).sort(), [['sword', 'a prop'], ['veil', 'see-through']]); assert.equal(G.sword.layers.mask, 1); hg.dispose();
  // and back: the same frame can be drawn both ways
  setCompact(false); assert.equal(F.body.layers.mask, 1); assert.equal(h.meshes[0].visible, false);
  setCompact(true); assert.equal(F.body.layers.mask, 1 << COMPACT_LAYER); assert.equal(h.meshes[0].visible, true);
  // nothing that measures a figure by its meshes' boxes counts the compact mesh: the box of the figure is its pieces'
  const withIt = new T.Box3().setFromObject(F.fig); h.meshes[0].removeFromParent(); h.shadow.removeFromParent();
  assert.deepEqual(withIt.min.toArray().map(v => +v.toFixed(5)), new T.Box3().setFromObject(F.fig).min.toArray().map(v => +v.toFixed(5)));
  h.dispose();
});

test('every vertex is where its own piece draws it, in any pose', () => {
  const F = figure(), h = compactFigure(F.fig, { force: true }), mesh = h.meshes[0], g = mesh.geometry;
  const pose = (root, turn, fold) => { F.fig.position.set(...root); F.fig.rotation.y = turn; F.bone.rotation.z = .7 + turn; F.plate.rotation.x = turn * .5; F.lower.rotation.x = fold; F.armGroup.rotation.z = -turn; F.fig.updateMatrixWorld(true); mesh.skeleton.update(); };
  for (const [root, turn, fold] of [[[0, 0, 0], 0, 0], [[3, 1, -7], 1.1, 1.3], [[-12, 0, 40], -2.4, .4]]) {
    pose(root, turn, fold);
    // the plate's far corner on its front face (-z): local (0.1, 0.05, -0.025), carried by its own matrixWorld
    const want = new T.Vector3(.1, .05, -.025).applyMatrix4(F.plate.matrixWorld);
    let best = Infinity; const p = new T.Vector3();
    for (let i = 0; i < g.attributes.position.count; i++) best = Math.min(best, skinned(mesh, i, p).distanceTo(want));
    assert.ok(best < 1e-5, `the plate's corner is ${best} m off at pose ${turn}`);
    // the limb: its lowest vertices (y = -0.8 in the limb's frame) hang on the lower bone: 0.4 m below it
    const tip = new T.Vector3(.1, -.4, .1).applyMatrix4(F.lower.matrixWorld);
    best = Infinity; for (let i = 0; i < g.attributes.position.count; i++) best = Math.min(best, skinned(mesh, i, p).distanceTo(tip));
    assert.ok(best < 1e-5, `the limb's tip is ${best} m off at pose ${turn}, folded ${fold}`);
    // and its own skinned mesh agrees (three.js's getVertexPosition on the figure's limb)
    F.limb.skeleton.update(); const own = new T.Vector3(); let far = 0;
    for (let i = 0; i < F.limb.geometry.attributes.position.count; i++) { F.limb.getVertexPosition(i, own).applyMatrix4(F.limb.matrixWorld); let d = Infinity; for (let j = 0; j < g.attributes.position.count; j++) d = Math.min(d, skinned(mesh, j, p).distanceTo(own)); far = Math.max(far, d); }
    assert.ok(far < 1e-5, `a vertex of the limb is ${far} m from the compact mesh's`);
  }
  // normals: the plate's front face looks along -z of the plate, whatever the pose (skinning turns it by the bone)
  const nrm = g.attributes.normal, bones = g.attributes.skinIndex, plateBone = mesh.skeleton.bones.indexOf(F.plate); let fronts = 0;
  for (let i = 0; i < nrm.count; i++) if (bones.getX(i) === plateBone && nrm.getZ(i) < -.99) fronts++;
  assert.equal(fronts, 4, 'the four corners of the plate\'s front face keep the normal (0, 0, -1)');
  h.dispose();
});

test('a painted face reads its own picture, the right way up', () => {
  const F = figure(), h = compactFigure(F.fig, { force: true }), mesh = h.meshes[0], g = mesh.geometry, map = mesh.material[0].map;
  // one atlas for the figure (a picture drawn nearest when small, as this DataTexture is by default, reads it through a texture of its own)
  assert.equal(mesh.material[0].map.image.data, mesh.material[1].map.image.data, 'one atlas for the figure');
  const plateBone = mesh.skeleton.bones.indexOf(F.plate), pos = g.attributes.position, uv = g.attributes.uv, nrm = g.attributes.normal, si = g.attributes.skinIndex;
  // the plate's front face (-z): BoxGeometry lays u from +x to -x there and v up. Its top row is the picture's first
  // row (red to yellow), read from the viewer's left (+x of the box, as the face looks at -z) to the right.
  const corners = []; for (let i = 0; i < pos.count; i++) if (si.getX(i) === plateBone && nrm.getZ(i) < -.99) corners.push({ x: pos.getX(i), y: pos.getY(i), u: uv.getX(i), v: uv.getY(i) });
  assert.equal(corners.length, 4);
  const c = (sx, sy) => corners.find(k => Math.sign(k.x) === sx && Math.sign(k.y) === sy);
  const lerp = (a, b, t) => a + (b - a) * t, at = (fx, fy) => { const top = [lerp(c(1, 1).u, c(-1, 1).u, fx), lerp(c(1, 1).v, c(-1, 1).v, fx)], bot = [lerp(c(1, -1).u, c(-1, -1).u, fx), lerp(c(1, -1).v, c(-1, -1).v, fx)]; return texel(map, lerp(top[0], bot[0], fy), lerp(top[1], bot[1], fy)); };
  assert.deepEqual([.125, .375, .625, .875].map(fx => at(fx, .25)), [0xff0000, 0xff5500, 0xffaa00, 0xffff00], 'the top row');
  assert.deepEqual([.125, .875].map(fx => at(fx, .75)), [0x0000ff, 0x0000ff], 'the bottom row');
  // a plain face reads its colour: the body's +x face is 0xff0000
  const bodyBone = mesh.skeleton.bones.indexOf(F.body); let seen = 0;
  for (let i = 0; i < pos.count; i++) if (si.getX(i) === bodyBone && nrm.getX(i) > .99) { assert.equal(texel(map, uv.getX(i), uv.getY(i)), 0xff0000); seen++; }
  assert.equal(seen, 4);
  // the material's colour is white now (the atlas carries it), its kind is kept
  assert.equal(mesh.material[0].color.getHex(), 0xffffff);
  assert.deepEqual(mesh.material.map(m => [m.roughness, m.metalness]).sort(), [[.5, .35], [.9, 0]]);
  h.dispose();
});

test('a hidden piece is not drawn, a depth step is kept and followed, a mirrored piece keeps its faces outward', () => {
  const F = figure();
  setDepthStep(F.plate, -3);
  const h = compactFigure(F.fig, { force: true }), mesh = h.meshes[0];
  // the plate is the only piece of its kind and has a step: its draw carries it
  const steps = mesh.geometry.groups.map(gr => gr.step).sort((a, b) => a - b); assert.deepEqual(steps, [-3, 0]);
  const steel = mesh.geometry.groups.find(gr => gr.step === -3), mat = mesh.material[steel.materialIndex];
  mesh.onBeforeRender(null, { environment: null }, null, mesh.geometry, mat, steel);
  // outfitLayers.js draws a step k with factor min(0, -1) + 0.25 k and units k: -1.75 and -3
  assert.equal(mat.polygonOffset, true); assert.equal(mat.polygonOffsetFactor, -1 + DEPTH_STEP.factor * -3); assert.equal(mat.polygonOffsetUnits, -3);
  assert.equal(mat.polygonOffsetFactor, -1.75);
  // the body's step changes later (outfitLayers settles a new pair): its kind is drawn in two runs from the next frame
  setDepthStep(F.body, -1); F.fig.updateMatrixWorld(true);
  assert.deepEqual(mesh.geometry.groups.map(gr => gr.step).sort((a, b) => a - b), [-3, -1, 0], 'the body at -1, the limb at 0, the plate at -3');
  assert.equal(mesh.geometry.groups.reduce((n, gr) => n + gr.count, 0), mesh.geometry.index.count, 'every triangle is still in one run');
  // hidden: the plate's bone matrix is zero, so its triangles have no area
  F.plate.visible = false; F.fig.updateMatrixWorld(true); mesh.skeleton.update();
  const b = mesh.skeleton.bones.indexOf(F.plate); assert.deepEqual([...mesh.skeleton.boneMatrices.slice(b * 16, b * 16 + 16)], new Array(16).fill(0));
  F.plate.visible = true; F.fig.updateMatrixWorld(true); mesh.skeleton.update(); assert.notEqual(mesh.skeleton.boneMatrices[b * 16 + 15], 0);
  h.dispose();
  // mirrored: a piece under a bone scaled (-1, 1, 1) has its triangles turned, so their front is still outside
  const G = figure(); G.bone.scale.x = -1; G.fig.updateMatrixWorld(true);
  const h2 = compactFigure(G.fig, { force: true }), m2 = h2.meshes[0], g2 = m2.geometry, pb = m2.skeleton.bones.indexOf(G.plate); m2.skeleton.update();
  const a = new T.Vector3(), bb = new T.Vector3(), cc = new T.Vector3(), n = new T.Vector3(), mid = new T.Vector3(), centre = new T.Vector3().setFromMatrixPosition(G.plate.matrixWorld); let tris = 0;
  for (let i = 0; i < g2.index.count; i += 3) { const [i0, i1, i2] = [g2.index.getX(i), g2.index.getX(i + 1), g2.index.getX(i + 2)]; if (g2.attributes.skinIndex.getX(i0) !== pb) continue;
    skinned(m2, i0, a); skinned(m2, i1, bb); skinned(m2, i2, cc); n.crossVectors(bb.clone().sub(a), cc.clone().sub(a)); mid.copy(a).add(bb).add(cc).divideScalar(3).sub(centre);
    assert.ok(n.dot(mid) > 0, 'a triangle of the mirrored plate faces outward'); tris++; }
  assert.equal(tris, 12);
  h2.dispose();
});

test('figures painted alike share one atlas and one set of materials', () => {
  const A = figure(), B = figure(), ha = compactFigure(A.fig, { force: true }), hb = compactFigure(B.fig, { force: true });
  assert.equal(ha.meshes[0].material[0], hb.meshes[0].material[0]);
  assert.equal(ha.meshes[0].material[0].map, hb.meshes[0].material[0].map);
  assert.equal(hb.atlas.shared, true);
  // a piece whose picture cannot be read is left as it is (never painted with its plain colour)
  const D = figure(); D.plate.material[5].map.image = { width: 4, height: 2 };
  const hd = compactFigure(D.fig, { force: true }); assert.deepEqual(hd.left.map(l => `${l.mesh.name}: ${l.why}`).sort(), ['plate: a picture that cannot be read', 'veil: see-through']); assert.equal(D.plate.layers.mask, 1); hd.dispose();
  // a figure painted otherwise has its own
  const C = figure(); C.body.material[0].color.set(0x123456);
  const hc = compactFigure(C.fig, { force: true }); assert.notEqual(hc.meshes[0].material[0].map, ha.meshes[0].material[0].map);
  // a ray at a compact figure meets its own pieces
  A.fig.updateMatrixWorld(true);
  const ray = new T.Raycaster(new T.Vector3(0, 1, -5), new T.Vector3(0, 0, 1)), hits = ray.intersectObject(A.fig, true);
  assert.equal(hits[0]?.object, A.body); assert.ok(Math.abs(hits[0].distance - (5 - .125)) < 1e-6, 'the body\'s front is 0.125 m in front of the hips');
  for (const h of [ha, hb, hc]) h.dispose();
  assert.equal(ATLAS.levels >= 2, true);
});

test('the plan says what is taken and what is left, without changing the figure', () => {
  const F = figure(), plan = compactPlan(F.fig);
  assert.deepEqual(plan.take.map(o => o.name).sort(), ['body', 'limb', 'plate', 'sword']);
  assert.deepEqual(compactPlan(F.fig, { props: ['shield'] }).left.map(l => `${l.mesh.name}: ${l.why}`).sort(), ['sword: a prop', 'veil: see-through'], 'only the props named are taken');
  assert.equal(F.body.layers.mask, 1);
  F.plate.userData.compact = false;
  assert.deepEqual(compactPlan(F.fig).left.map(l => `${l.mesh.name}: ${l.why}`).sort(), ['plate: kept by the film', 'veil: see-through']);
});

test('what the film does afterwards is followed: a prop that leaves the figure, a piece that is repainted or reshaped', () => {
  const F = figure(), scene = new T.Scene(); scene.add(F.fig);
  const h = compactFigure(F.fig, { force: true }), mesh = h.meshes[0], zero = o => { const b = mesh.skeleton.bones.indexOf(o); return mesh.skeleton.boneMatrices.slice(b * 16, b * 16 + 16).every(v => v === 0); };
  const frame = () => { scene.updateMatrixWorld(true); mesh.skeleton.update(); };
  frame(); assert.equal(zero(F.sword), false); assert.equal(F.sword.layers.mask, 1 << COMPACT_LAYER);
  // the sword is dropped: it lies in the scene. Its own mesh is drawn (layer 0 again) and the compact mesh draws none of it
  scene.attach(F.sword); frame();
  assert.equal(F.sword.layers.mask, 1, 'its own mesh is drawn'); assert.equal(zero(F.sword), true, 'and not a second time');
  // picked up again: it is the compact mesh's once more
  F.lower.attach(F.sword); frame();
  assert.equal(F.sword.layers.mask, 1 << COMPACT_LAYER); assert.equal(zero(F.sword), false);
  // the body's first face is repainted (a wound): from that frame the body is its own mesh's for good, the rest stays
  F.body.material[0].color.set(0x660000); frame();
  assert.equal(F.body.layers.mask, 1); assert.equal(zero(F.body), true); assert.deepEqual(h.gone, [F.body]);
  assert.equal(F.plate.layers.mask, 1 << COMPACT_LAYER); assert.equal(zero(F.plate), false);
  // a shape rewritten every frame (cloth) goes back too
  F.plate.geometry.attributes.position.needsUpdate = true; frame();
  assert.equal(F.plate.layers.mask, 1); assert.deepEqual(h.gone, [F.body, F.plate]);
  // switching off and on again keeps what was given back with its own mesh
  h.set(false); h.set(true); frame();
  assert.equal(F.body.layers.mask, 1); assert.equal(F.limb.layers.mask, 1 << COMPACT_LAYER);
  h.dispose();
  // a prop made after the call is drawn by its own mesh; the figure is compacted again to take it in
  const G = figure(), hg = compactFigure(G.fig, { force: true });
  const pole = new T.Mesh(new T.BoxGeometry(.06, 2, .06), std({ color: 0x6a4a2a })); pole.name = 'pole'; G.lower.add(pole);
  assert.equal(pole.layers.mask, 1, 'drawn as it is'); assert.equal(hg.pieces, 4);
  hg.dispose(); assert.equal(G.body.layers.mask, 1); assert.equal(G.fig.userData.compact, undefined);
  const hg2 = compactFigure(G.fig, { force: true });
  assert.equal(hg2.pieces, 5); assert.equal(pole.layers.mask, 1 << COMPACT_LAYER); assert.equal(hg2.drawsBefore, 20);
  hg2.dispose();
});

test('a piece on a bone scaled unevenly is lit with the normal its own mesh had (a breathing chest)', () => {
  // the hips scaled along z as ironFigure.poseFigure breathes a chest (ten times as much here), and everything turned:
  // three.js turns a skinned vertex's normal by the skin matrix itself, a mesh of its own by its normal matrix
  const F = figure(), h = compactFigure(F.fig, { force: true }), mesh = h.meshes[0], g = mesh.geometry;
  assert.ok('COMPACT_NORMALS' in mesh.material[0].defines && g.attributes.compactPiece, 'the compact materials turn normals as the pieces did');
  F.hips.scale.set(1, 1, 1.15); F.bone.rotation.set(.4, .3, .7); F.plate.rotation.set(.3, -.5, .2); F.fig.rotation.y = .8; F.lower.rotation.x = .9;
  F.fig.updateMatrixWorld(true); F.limb.skeleton.update(); mesh.skeleton.update();
  const m3 = new T.Matrix3(), boneMat = j => new T.Matrix4().fromArray(mesh.skeleton.boneMatrices, j * 16);
  // a vertex's normal in the world as the compact shader works it out: three.js's skin matrix, then the COMPACT_NORMALS
  // turn (invT(P) P^-1, P the piece's bone), then the mesh's normal matrix; `exact: false` leaves out the turn
  const drawn = (i, exact = true) => {
    const S = new T.Matrix4().makeScale(0, 0, 0), si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
    for (const k of ['X', 'Y', 'Z', 'W']) { const w = sw['get' + k](i); if (w) { const b = boneMat(si['get' + k](i)).elements; S.elements.forEach((e, n) => { S.elements[n] = e + w * b[n]; }); } }
    S.premultiply(mesh.bindMatrixInverse).multiply(mesh.bindMatrix);
    const n = new T.Vector3().fromBufferAttribute(g.attributes.normal, i).applyMatrix3(m3.setFromMatrix4(S));
    if (exact) { const Pi = new T.Matrix3().setFromMatrix4(new T.Matrix4().multiplyMatrices(mesh.bindMatrixInverse, boneMat(g.attributes.compactPiece.getX(i))).multiply(mesh.bindMatrix)).invert(); n.applyMatrix3(Pi).applyMatrix3(Pi.clone().transpose()); }
    return n.applyMatrix3(m3.getNormalMatrix(mesh.matrixWorld)).normalize();
  };
  // the plate's front face (its normal (0, 0, -1)): its own mesh lights it with the plate's normal matrix
  const own = new T.Vector3(0, 0, -1).applyMatrix3(new T.Matrix3().getNormalMatrix(F.plate.matrixWorld)).normalize();
  const plateBone = mesh.skeleton.bones.indexOf(F.plate), front = [];
  for (let i = 0; i < g.attributes.normal.count; i++) if (g.attributes.skinIndex.getX(i) === plateBone && g.attributes.normal.getZ(i) < -.99) front.push(i);
  assert.equal(front.length, 4);
  for (const i of front) assert.ok(drawn(i).angleTo(own) < 1e-5, `the plate's front is lit ${(drawn(i).angleTo(own) * 180 / Math.PI).toFixed(4)} degrees off its own mesh`);
  const off = drawn(front[0], false).angleTo(own) * 180 / Math.PI;
  assert.ok(off > 1, `three.js's skinning alone leaves it ${off.toFixed(2)} degrees off (the case under test)`);
  // the limb: as its own skinned mesh lights it (its skin matrix, then its own normal matrix)
  const L = F.limb, LS = new T.Matrix4(), lb = L.skeleton.boneMatrices;
  let worst = 0;
  for (let i = 0; i < L.geometry.attributes.position.count; i++) {
    const si = L.geometry.attributes.skinIndex, sw = L.geometry.attributes.skinWeight; LS.makeScale(0, 0, 0);
    for (const k of ['X', 'Y', 'Z', 'W']) { const w = sw['get' + k](i); if (w) { const b = new T.Matrix4().fromArray(lb, si['get' + k](i) * 16).elements; LS.elements.forEach((e, n) => { LS.elements[n] = e + w * b[n]; }); } }
    LS.premultiply(L.bindMatrixInverse).multiply(L.bindMatrix);
    const want = new T.Vector3().fromBufferAttribute(L.geometry.attributes.normal, i).applyMatrix3(m3.setFromMatrix4(LS)).applyMatrix3(new T.Matrix3().getNormalMatrix(L.matrixWorld)).normalize();
    // the compact vertex at the same place with the same normal before the pose
    const p = new T.Vector3(), q = new T.Vector3(); L.getVertexPosition(i, p).applyMatrix4(L.matrixWorld);
    let best = -1, bd = Infinity;
    for (let j = 0; j < g.attributes.position.count; j++) { const d = skinned(mesh, j, q).distanceTo(p); if (d < 1e-5 && drawn(j).angleTo(want) < bd) { bd = drawn(j).angleTo(want); best = j; } }
    assert.ok(best >= 0, `limb vertex ${i} has a compact vertex where it is drawn`); worst = Math.max(worst, bd);
  }
  assert.ok(worst < 1e-5, `a limb vertex is lit ${(worst * 180 / Math.PI).toFixed(4)} degrees off its own skinned mesh`);
  h.dispose();
  // a piece already scaled unevenly when the call is made (a plate half again as tall) and one mirrored: each face lit as
  // its own mesh lights it, scaled and turned again afterwards
  const K = figure(); K.plate.scale.set(1, 1.5, .8); K.bone.scale.set(-1, 1, 1);
  const hk = compactFigure(K.fig, { force: true }), mk = hk.meshes[0], gk = mk.geometry, kb = mk.skeleton.bones.indexOf(K.plate);
  K.hips.scale.set(1.1, 1, .9); K.plate.rotation.set(.6, .2, -.4); K.fig.updateMatrixWorld(true); mk.skeleton.update();
  const drawnK = i => {
    const S = new T.Matrix4().fromArray(mk.skeleton.boneMatrices, gk.attributes.skinIndex.getX(i) * 16).premultiply(mk.bindMatrixInverse).multiply(mk.bindMatrix);
    const Pi = new T.Matrix3().setFromMatrix4(new T.Matrix4().fromArray(mk.skeleton.boneMatrices, gk.attributes.compactPiece.getX(i) * 16).premultiply(mk.bindMatrixInverse).multiply(mk.bindMatrix)).invert();
    return new T.Vector3().fromBufferAttribute(gk.attributes.normal, i).applyMatrix3(new T.Matrix3().setFromMatrix4(S)).applyMatrix3(Pi).applyMatrix3(Pi.clone().transpose()).applyMatrix3(new T.Matrix3().getNormalMatrix(mk.matrixWorld)).normalize();
  };
  let checked = 0;
  for (const [axis, sign] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) {
    const local = new T.Vector3().setComponent(axis, sign), want = local.clone().applyMatrix3(new T.Matrix3().getNormalMatrix(K.plate.matrixWorld)).normalize();
    for (let i = 0; i < gk.attributes.normal.count; i++) if (gk.attributes.skinIndex.getX(i) === kb && new T.Vector3().fromBufferAttribute(gk.attributes.normal, i).dot(local) > .99) { checked++; assert.ok(drawnK(i).angleTo(want) < 1e-5, `face ${axis}${sign > 0 ? '+' : '-'} of the scaled, mirrored plate is lit ${(drawnK(i).angleTo(want) * 180 / Math.PI).toFixed(4)} degrees off`); }
  }
  assert.equal(checked, 24, 'every corner of every face of the plate');
  hk.dispose();
  // normals: false: as three.js skins them (no define, no extra attribute)
  const G = figure(), h2 = compactFigure(G.fig, { force: true, normals: false });
  assert.ok(!('COMPACT_NORMALS' in h2.meshes[0].material[0].defines) && !h2.meshes[0].geometry.attributes.compactPiece);
  h2.dispose();
});

test('skipHidden: a hidden piece has no run of its own until it is shown again (by default its runs stay, with no area)', () => {
  for (const skip of [false, true]) {
    const F = figure(), h = compactFigure(F.fig, { force: true, skipHidden: skip }), mesh = h.meshes[0], g = mesh.geometry;
    const plateBone = mesh.skeleton.bones.indexOf(F.plate), index = g.index;
    const drawn = () => { const out = []; for (const gr of g.groups) for (let i = gr.start; i < gr.start + gr.count; i++) out.push(g.index.getX(i)); return out; };
    const plateTris = () => drawn().filter(v => g.attributes.skinIndex.getX(v) === plateBone).length / 3;
    const runs0 = g.groups.length, draws0 = h.draws, tris0 = drawn().length / 3;
    assert.equal(plateTris(), 12, 'the plate is drawn: a box, twelve triangles');
    // the plate (a kind of surface of its own: steel) is hidden for good, as a broken shield is
    F.plate.visible = false; F.fig.updateMatrixWorld(true); mesh.skeleton.update();
    if (skip) {
      assert.equal(g.groups.length, runs0 - 1, 'its run is gone'); assert.equal(h.draws, draws0 - 1, 'a draw less');
      assert.equal(plateTris(), 0, 'none of its triangles is in a run'); assert.equal(drawn().length / 3, tris0 - 12, 'every other triangle is');
    } else {
      assert.equal(g.groups.length, runs0, 'by default its run is still drawn'); assert.equal(plateTris(), 12);
      const b = mesh.skeleton.boneMatrices; assert.ok(b.slice(plateBone * 16, plateBone * 16 + 16).every(x => x === 0), 'with no area: its bone is zero');
    }
    // shown again: drawn as before, from the same index buffer
    F.plate.visible = true; F.fig.updateMatrixWorld(true); mesh.skeleton.update();
    assert.equal(g.groups.length, runs0); assert.equal(h.draws, draws0); assert.equal(plateTris(), 12); assert.equal(drawn().length / 3, tris0);
    assert.equal(g.index, index, 'the same index buffer (nothing made anew on the GPU)');
    h.dispose();
  }
});

test('a picture drawn nearest when it is small (the game\'s horse coats) stays nearest; a plain colour joins its kind', () => {
  // a horse-like piece: Lambert, a 4 x 4 coat of noise with minFilter NearestFilter, beside plain Lambert boxes of the same kind
  const coat = picture(4, 4, (x, y) => ((x * 37 + y * 53) % 7) * 0x111111 + 0x402010); coat.minFilter = coat.magFilter = T.NearestFilter;
  const horse = new T.Group(); horse.name = 'horse';
  const body = new T.Mesh(new T.BoxGeometry(1, .6, 1.4), new T.MeshLambertMaterial({ map: coat })); horse.add(body);
  const hoof = new T.Mesh(new T.BoxGeometry(.2, .1, .2), new T.MeshLambertMaterial({ color: 0x222222 })); hoof.position.y = -.5; horse.add(hoof);
  horse.updateMatrixWorld(true);
  const h = compactFigure(horse, { force: true }), mats = h.meshes[0].material;
  assert.equal(mats.length, 1, 'the coat and the plain hoof are one kind: one material');
  assert.equal(mats[0].map.minFilter, T.NearestFilter, 'read nearest, as the coat was'); assert.equal(mats[0].map.generateMipmaps, false);
  assert.equal(mats[0].map.image.width, h.atlas.width, 'the same atlas');
  h.dispose();
  // a figure's own textures (filtered) and a nearest one of the same kind: two materials, each read as its own picture was
  const F = figure(), soft = picture(4, 4, () => 0x808080); soft.minFilter = T.LinearMipmapLinearFilter;
  F.body.material[0] = std({ map: soft }); const sharp = picture(4, 4, () => 0x404040); sharp.minFilter = T.NearestFilter; F.body.material[1] = std({ map: sharp });
  const h2 = compactFigure(F.fig, { force: true }), byMap = new Map();
  for (const gr of h2.meshes[0].geometry.groups) { const m = h2.meshes[0].material[gr.materialIndex]; byMap.set(m.map.minFilter, m); }
  assert.ok(byMap.has(T.NearestFilter) && byMap.has(T.LinearMipmapLinearFilter), 'the body is drawn by a nearest and a filtered material');
  assert.equal(byMap.get(T.NearestFilter).map.image.data, byMap.get(T.LinearMipmapLinearFilter).map.image.data, 'over the same pixels');
  h2.dispose();
});

test('flush pieces of a figure 3 km from the origin stay in one plane in 32 bits (episode 9: a collar that flickered)', () => {
  // two boxes of a cloak on one chest, their fronts both at z = -0.24: the shoulder piece and a strip hanging from it
  const fig = new T.Group(), chest = new T.Group(); fig.add(chest); fig.props = {};
  const box = (size, at) => { const m = new T.Mesh(new T.BoxGeometry(...size), std({ color: 0x222222 + chest.children.length })); m.position.set(...at); chest.add(m); return m; };
  const wide = box([.6, .1, .5], [0, .45, .01]), strip = box([.17, .5, .05], [.2, .2, -.215]);
  const h = compactFigure(fig, { force: true, share: false }), mesh = h.meshes[0], sk = mesh.skeleton, f = Math.fround;
  // the shader's sum in 32 bits, with the numbers it is handed (Float32Array): bindMatrixInverse x bone x position
  const z32 = (o, p) => { const b = sk.boneMatrices.slice(sk.bones.indexOf(o) * 16), i = mesh.bindMatrixInverse.elements.map(f), w = [0, 1, 2, 3].map(r => f(f(f(b[r] * f(p[0])) + f(b[r + 4] * f(p[1]))) + f(f(b[r + 8] * f(p[2])) + b[r + 12]))); return f(f(f(i[2] * w[0]) + f(i[6] * w[1])) + f(f(i[10] * w[2]) + f(i[14] * w[3]))); };
  let worst = 0;
  for (let k = 0; k < 60; k++) {
    fig.position.set(3000 + k * .013, 60, 2100 + k * .017); fig.rotation.y = k * .37; fig.updateMatrixWorld(true); sk.update();
    worst = Math.max(worst, Math.abs(z32(wide, [.2, 0, -.25]) - z32(strip, [0, .25, -.025])));
  }
  assert.ok(worst < 1e-6, `the two fronts are ${(worst * 1e6).toFixed(1)} microns apart (a depth step at 2 m is 2.4)`);
  h.dispose();
});

test('compactCast puts flush layers in order by itself, on or off, hidden pieces too, and leaves the figure as it stood', () => {
  const F = figure(); F.fig.head = F.bone; F.bone.rotation.set(.1, .2, .3);
  const collar = new T.Mesh(F.plate.geometry, std({ color: 0xff0000 })); F.plate.parent.add(collar); collar.position.copy(F.plate.position); collar.rotation.copy(F.plate.rotation); collar.visible = false;
  assert.equal(collar.userData.depthStep ?? 0, F.plate.userData.depthStep ?? 0, 'at first nothing orders the two');
  F.fig.updateMatrixWorld(true); const was = F.bone.quaternion.toArray();
  compactCast([F.fig], { force: true });
  assert.notEqual(collar.userData.depthStep ?? 0, F.plate.userData.depthStep ?? 0, 'one of the two is drawn closer');
  assert.deepEqual(F.bone.quaternion.toArray(), was);
  F.fig.userData.compact.dispose();
});
