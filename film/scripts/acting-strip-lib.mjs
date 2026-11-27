// The pieces of film/scripts/acting-strip.mjs a study imports: plain box figures with the cast's proportions, a
// blade, a shield and a cape for them, and the software rasteriser that draws them without a browser.
import * as T from 'three';
import zlib from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { makeFigure } from '../../src/cinema/ironFigure.js';
import { buildExtrudedSwordGeometry, markHeldItem, faceHeld } from '../../src/cinema/minecraftWeapons.js';

// ------------------------------------------------------------------ plain figures for a study
const C = { skin: '#d9a47c', torso: '#7a8a9a', L: '#c0603a', R: '#3a78b8', footL: '#7a3418', footR: '#1e4470', steel: '#f2f2f2', wood: '#8a5a2c', cape: '#a02030', hair: '#4a2a18' };
/**
 * A figure with the cast's proportions (brokenCastGemini4.js person(): legs 0.75, torso 0.75, arms 0.75, head
 * 0.5 x 0.625) in flat colours: boxFigure({ name, tall, wide = .5, skirt = .45 | 0, torso: colour }).
 */
export function boxFigure({ name = 'fig', tall = 1, wide = .5, skirt = .45, torso = C.torso, legLen = .75, armLen = .75 } = {}) {
  return makeFigure({
    name, scale: tall,
    leg: { size: [.24, legLen, .24], gap: wide / 2 - .125, faces: s => ({ all: s < 0 ? C.L : C.R }), foot: { size: [.25, .1, .29], faces: { all: '#2a2a2a' } } },
    hips: skirt ? { size: [wide + .06, skirt, .38], at: -skirt / 2 + .14, faces: { all: torso } } : undefined,
    torso: { size: [wide, .75, .3], waist: .3, faces: { all: torso, front: '#98a8b8' } },
    arm: { size: [.23, armLen, .23], faces: s => ({ all: s < 0 ? C.L : C.R }), hand: { size: [.22, .12, .22], faces: { all: C.skin } } },
    head: { size: [.5, .625, .5], neck: .01, faces: { all: C.skin, front: '#f0c8a0', back: C.hair, top: C.hair } },
    extras: f => { // a nose, so the way the head faces can be read
      const n = new T.Mesh(new T.BoxGeometry(.12, .2, .12), new T.MeshBasicMaterial({ color: '#b07850' })); n.position.set(0, .28, -.31); f.head.add(n);
    },
  });
}
const box = (size, at, color) => { const m = new T.Mesh(new T.BoxGeometry(...size), new T.MeshBasicMaterial({ color })); m.position.set(...at); return m; };
/** A blade `length` m long along the grip's +Y in a hand, with a guard; fig.props.weapon and fig.props.tip are set. */
export function blade(fig, hand = 'R', length = 1, { width = .1, color = C.steel } = {}) {
  const g = new T.Group(); g.name = 'weapon';
  // (flat across the grip's X, as the item sprites of minecraftWeapons.js are: the broad face looks along ±X)
  g.add(box([.03, length - .16, width], [0, .16 + (length - .16) / 2, 0], color), box([.06, .05, .3], [0, .15, 0], C.wood), box([.05, .2, .05], [0, .04, 0], C.wood));
  const tip = new T.Object3D(); tip.position.y = length; g.add(tip);
  fig['hand' + hand].add(g); fig.props.weapon = g; fig.props.tip = tip; return g;
}
/**
 * One of the game's items as the films hold it (minecraftWeapons.js createMinecraftSword: the 16 x 16 sprite of
 * public/assets/items/<item>.png extruded, the blade along the grip's +Y), so a study shows the real blade and the
 * checks' bounding boxes are the film's. itemWeapon(fig, 'R', 'iron_sword', { length, depth }).
 * { edge: 'lead' }: turned the right way round for that hand, as createMinecraftSword's { hand } does (an axe's edge
 * forward and down in a carry: minecraftWeapons.js faceHeld); without it the item is as the films built it before
 * 2026-11-27, and says which side its edge is on (userData.edgeDir) either way.
 */
export function itemWeapon(fig, hand = 'R', item = 'iron_sword', { length = 1.02, depth = .062, as = 'weapon', edge = null } = {}) {
  const r = spawnSync('ffmpeg', ['-loglevel', 'error', '-i', `public/assets/items/${item}.png`, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { encoding: 'buffer' });
  if (r.status !== 0 || r.stdout.length !== 16 * 16 * 4) throw new Error(`itemWeapon: cannot read public/assets/items/${item}.png`);
  const m = new T.Mesh(buildExtrudedSwordGeometry({ width: 16, height: 16, data: r.stdout }, { length, depth }), new T.MeshBasicMaterial({ vertexColors: true }));
  m.name = item; const g = new T.Group(); g.name = as; g.add(m);
  markHeldItem(g, item, { width: 16, height: 16, data: r.stdout }, { length }); if (edge) faceHeld(g, { hand, edge, own: true });
  const tip = new T.Object3D(); tip.position.y = length; g.add(tip);
  fig['hand' + hand].add(g); fig.props[as] = g; if (as === 'weapon') fig.props.tip = tip; return g;
}
/**
 * A helmet with a brim, pauldrons and bracers (or a heavy's gauntlets), as the cast kit builds them: they are part of
 * the body for the grip check, and a sword's guard reaches a bracer when the wrist is cocked far back.
 */
export function armour(fig, { helmet = true, pauldrons = [-1, 1], k = 1, bracers = true, gauntlets = false } = {}) {
  for (const fore of [fig.foreL, fig.foreR]) {
    if (gauntlets) fore.add(box([.29, .36, .29], [0, -.16, 0], '#6a6e76'), box([.3, .08, .3], [0, -.38, 0], '#50545c'));
    else if (bracers) fore.add(box([.26, .22, .26], [0, -.2, 0], '#5a4030'));
  }
  if (helmet) fig.head.add(box([.56, .2, .56], [0, .555, 0], '#9aa0a8'));
  for (const side of pauldrons) { const arm = side < 0 ? fig.armL : fig.armR; arm.add(box([.33 * k, .17 * k, .35 * k], [side * .03, .03, 0], '#9aa0a8'), box([.31 * k, .12 * k, .33 * k], [side * .04, -.12 * k, 0], '#858b93')); }
}
/** A shield board on a hand, as minecraftWeapons.js createMinecraftShield lays it (board ahead of the knuckles, height along Z). */
export function shieldBoard(fig, hand = 'L', { width = .62, height = .94, gripGap = .125 } = {}) {
  const g = new T.Group(); g.name = 'shield'; g.userData.hold = 'shield';
  g.add(box([width, .06, height], [0, -gripGap - .03, 0], C.wood));
  fig['hand' + hand].add(g); fig.props.shield = g; return g;
}
/** A cape hinged on the chest (the cast kit's cape()); fig.props.cape is set. */
export function cloak(fig, { w = .58, len = 1.2 } = {}) {
  const g = new T.Group(); g.position.set(0, .7, .19); g.add(box([w, len, .05], [0, -len / 2, 0], C.cape));
  fig.chest.add(g); fig.props.cape = g; return g;
}

// ------------------------------------------------------------------ the rasteriser
const _v = new T.Vector3(), _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3(), _n = new T.Vector3(), _col = new T.Color();
const LIGHT = new T.Vector3(.45, .8, .4).normalize();
function drawMesh(m, cam, buf, zb, id, ids, W, H) {
  const g = m.geometry, pos = g.attributes.position, idx = g.index, n = pos.count, P = new Float32Array(n * 3), S = new Float32Array(n * 3);
  if (m.isSkinnedMesh) m.skeleton.update();
  for (let i = 0; i < n; i++) {
    _v.fromBufferAttribute(pos, i); if (m.isSkinnedMesh) m.applyBoneTransform(i, _v);
    _v.applyMatrix4(m.matrixWorld); P[i * 3] = _v.x; P[i * 3 + 1] = _v.y; P[i * 3 + 2] = _v.z;
    _v.applyMatrix4(cam.matrixWorldInverse); const zc = -_v.z; _v.applyMatrix4(cam.projectionMatrix);
    S[i * 3] = (_v.x * .5 + .5) * W; S[i * 3 + 1] = (1 - (_v.y * .5 + .5)) * H; S[i * 3 + 2] = zc;
  }
  const mats = Array.isArray(m.material) ? m.material : [m.material], groups = g.groups.length ? g.groups : [{ start: 0, count: idx ? idx.count : n, materialIndex: 0 }];
  for (const gr of groups) {
    const mat = mats[gr.materialIndex] ?? mats[0]; if (!mat || mat.visible === false) continue;
    _col.copy(mat.color ?? _col.set('#888'));
    const vc = mat.vertexColors ? g.attributes.color : null;
    for (let k = gr.start; k < gr.start + gr.count; k += 3) {
      const i0 = idx ? idx.getX(k) : k, i1 = idx ? idx.getX(k + 1) : k + 1, i2 = idx ? idx.getX(k + 2) : k + 2;
      if (vc) _col.setRGB(vc.getX(i0), vc.getY(i0), vc.getZ(i0)).convertLinearToSRGB();
      const z0 = S[i0 * 3 + 2], z1 = S[i1 * 3 + 2], z2 = S[i2 * 3 + 2]; if (z0 < .05 || z1 < .05 || z2 < .05) continue;
      const x0 = S[i0 * 3], y0 = S[i0 * 3 + 1], x1 = S[i1 * 3], y1 = S[i1 * 3 + 1], x2 = S[i2 * 3], y2 = S[i2 * 3 + 1];
      const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (Math.abs(area) < 1e-6) continue;
      _a.fromArray(P, i0 * 3); _b.fromArray(P, i1 * 3); _c.fromArray(P, i2 * 3);
      _n.crossVectors(_b.sub(_a), _c.sub(_a)).normalize();
      const sh = m.userData.flat ? 1 : .55 + .45 * Math.abs(_n.dot(LIGHT)) * (_n.dot(LIGHT) > 0 ? 1 : .55);
      const r = Math.min(255, _col.r * 255 * sh), gg = Math.min(255, _col.g * 255 * sh), b = Math.min(255, _col.b * 255 * sh);
      const xa = Math.max(0, Math.floor(Math.min(x0, x1, x2))), xb = Math.min(W - 1, Math.ceil(Math.max(x0, x1, x2)));
      const ya = Math.max(0, Math.floor(Math.min(y0, y1, y2))), yb = Math.min(H - 1, Math.ceil(Math.max(y0, y1, y2)));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const px = x + .5, py = y + .5;
        const w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) / area, w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) / area, w2 = 1 - w0 - w1;
        if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        const z = 1 / (w0 / z0 + w1 / z1 + w2 / z2), o = y * W + x; if (z >= zb[o]) continue;
        zb[o] = z; ids[o] = id; buf[o * 4] = r; buf[o * 4 + 1] = gg; buf[o * 4 + 2] = b; buf[o * 4 + 3] = 255;
      }
    }
  }
}
let _ground = null;
function groundMeshes(y) {
  if (_ground) { _ground.position.y = y; _ground.updateMatrixWorld(true); return _ground.children; }
  _ground = new T.Group();
  for (const [k, color] of [[0, '#8f9a82'], [1, '#7c8872']]) {
    const pts = [];
    for (let x = -30; x < 30; x++) for (let z = -30; z < 30; z++) if (((x + z) & 1) === k) pts.push(x, 0, z, x, 0, z + 1, x + 1, 0, z + 1, x, 0, z, x + 1, 0, z + 1, x + 1, 0, z);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ color })); m.userData.flat = true; _ground.add(m);
  }
  _ground.position.y = y; _ground.updateMatrixWorld(true); return _ground.children;
}
/**
 * One frame: draw(figures, cam, { w, h, ground, centre: [x, z] (the checkerboard follows it) }) -> RGBA Uint8Array.
 * cam: { pos, look, fov (degrees), roll (rad) }. Every part gets a dark outline where it meets another part or the
 * background, so a limb in front of a body can be told from it.
 */
export function draw(figures, cam, { w = 320, h = 240, ground = 0, centre = null, sky = [196, 208, 224] } = {}) {
  const camera = new T.PerspectiveCamera(cam.fov ?? 40, w / h, .05, 400), v3 = p => (p.isVector3 ? p : new T.Vector3(...p));
  camera.position.copy(v3(cam.pos)); camera.lookAt(v3(cam.look)); if (cam.roll) camera.rotateZ(cam.roll);
  camera.updateMatrixWorld(true); camera.updateProjectionMatrix();
  const buf = new Uint8Array(w * h * 4), zb = new Float32Array(w * h).fill(1e9), ids = new Int32Array(w * h);
  for (let i = 0; i < w * h; i++) { buf[i * 4] = sky[0]; buf[i * 4 + 1] = sky[1]; buf[i * 4 + 2] = sky[2]; buf[i * 4 + 3] = 255; }
  if (ground !== null) { const G = groundMeshes(ground); centre ??= [v3(cam.look).x, v3(cam.look).z]; if (centre) { _ground.position.x = Math.round(centre[0] / 2) * 2; _ground.position.z = Math.round(centre[1] / 2) * 2; _ground.updateMatrixWorld(true); } for (const m of G) drawMesh(m, camera, buf, zb, 1, ids, w, h); }
  let id = 2;
  for (const f of figures) {
    if (!f || f.visible === false) continue; f.updateMatrixWorld(true);
    f.traverse(m => { if (!m.isMesh) return; for (let x = m; x; x = x.parent) if (x.visible === false) return; drawMesh(m, camera, buf, zb, id++, ids, w, h); });
  }
  // outlines: a pixel whose neighbour belongs to another part (not the ground against the sky)
  const out = new Uint8Array(buf);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const o = y * w + x, a = ids[o]; if (a < 2 && ids[o + 1] < 2 && ids[o + w] < 2) continue;
    if (a !== ids[o + 1] || a !== ids[o + w]) { out[o * 4] = 24; out[o * 4 + 1] = 22; out[o * 4 + 2] = 28; }
  }
  return out;
}

const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = b => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
export function png(rgba, w, h) {
  const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 3 })), chunk('IEND', Buffer.alloc(0))]);
}
