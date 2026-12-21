// The ravager, the hoglin, the zoglin and the frog as vanilla draws them, in the game (src/mobs.js) and in the films
// (src/cinema/cineRide.js): the user, 2026-12-03: "apply Ravager and hoglin textures"; "the hoglin has a weird texture
// and has no eyes ... both should be fixed and achieve parity to the wiki"; "Do the same fix for Zoglin"; "why use flag
// color? The Minecraft frog has texture"; "In the story the frog should be green with texture like
// https://minecraft.wiki/w/Frog#Cold".
//
// Expected values come from the Minecraft Wiki (its pages Ravager, Hoglin, Zoglin and Frog, and the sizes of its
// "(texture).png" files), written here, and from hand calculations on vanilla's box layout written beside them.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import * as THREE from 'three';
import { MobManager } from '../src/mobs.js';
import { createRideBeast } from '../src/cinema/cineRide.js';

/** A PNG as { width, height, data } (8-bit RGBA, RGB or a palette: what vanilla's entity sheets are). */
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
const sheet = path => readPng(`public${path}`);
const pixel = (png, x, y) => { const i = (y * png.width + x) * 4; return png.data.subarray(i, i + 4); };

function fixture() {
  const manager = Object.assign(Object.create(MobManager.prototype), {
    scene: new THREE.Scene(), world: { getVoxel: () => 0 }, sounds: {}, mobs: [], arrows: [], customProjectiles: [], entities: null
  });
  manager.textures = {};
  return manager;
}
const meshes = root => { const out = []; root.traverse(o => { if (o.isMesh) out.push(o); }); return out; };
/** A box face's corners (BoxGeometry: four vertices a face, top-left, top-right, bottom-left, bottom-right) in the world and on the sheet. */
function face(mesh, f, png) {
  const pos = mesh.geometry.attributes.position, uv = mesh.geometry.attributes.uv, n = mesh.geometry.attributes.normal;
  const corners = [0, 1, 2, 3].map(k => ({ p: new THREE.Vector3().fromBufferAttribute(pos, f * 4 + k).applyMatrix4(mesh.matrixWorld), u: uv.getX(f * 4 + k) * png.width, v: (1 - uv.getY(f * 4 + k)) * png.height }));
  const normal = new THREE.Vector3().fromBufferAttribute(n, f * 4).transformDirection(mesh.matrixWorld);
  const us = corners.map(c => c.u), vs = corners.map(c => c.v);
  return { corners, normal, x0: Math.round(Math.min(...us)), x1: Math.round(Math.max(...us)), y0: Math.round(Math.min(...vs)), y1: Math.round(Math.max(...vs)) };
}

describe('the sheets are vanilla\'s, at the sizes the Minecraft Wiki gives', () => {
  it('ravager.png 128 x 128; hoglin.png and zoglin.png 128 x 64; each frog 48 x 48', () => {
    // Wiki: File:Ravager (texture).png 128 x 128; File:Hoglin (texture).png and File:Zoglin (texture).png 128 x 64;
    // File:Temperate Frog (texture).png, Warm Frog, Cold Frog: 48 x 48.
    for (const [path, w, h] of [['/assets/entity/illager/ravager.png', 128, 128], ['/assets/entity/hoglin/hoglin.png', 128, 64], ['/assets/entity/hoglin/zoglin.png', 128, 64],
      ['/assets/entity/frog/temperate_frog.png', 48, 48], ['/assets/entity/frog/warm_frog.png', 48, 48], ['/assets/entity/frog/cold_frog.png', 48, 48]]) {
      const png = sheet(path); assert.deepEqual([png.width, png.height], [w, h], path);
    }
  });
  it('the game lays each mob\'s own sheet on it: the ravager\'s, the hoglin\'s, the zoglin\'s, and each frog variant\'s', () => {
    const manager = fixture();
    const maps = mob => new Set(meshes(mob.mesh).map(m => m.material.map?.assetPath));
    assert.deepEqual([...maps(manager.spawnMob('ravager', 0, 0, 0))], ['/assets/entity/illager/ravager.png']);
    assert.deepEqual([...maps(manager.spawnMob('hoglin', 0, 0, 0))], ['/assets/entity/hoglin/hoglin.png']);
    assert.deepEqual([...maps(manager.spawnMob('zoglin', 0, 0, 0))], ['/assets/entity/hoglin/zoglin.png']);
    // Wiki (Frog): "There are three variants of frogs: temperate, warm, and cold", each with its own texture.
    for (const v of ['temperate', 'warm', 'cold']) assert.deepEqual([...maps(manager.spawnFrog(0, 0, 0, { variant: v }))], [`/assets/entity/frog/${v}_frog.png`], v);
  });
});

describe('the models stand at the wiki\'s sizes', () => {
  const box = mob => { mob.mesh.updateMatrixWorld(true); return new THREE.Box3().setFromObject(mob.mesh); };
  it('the ravager: its head\'s top 2.2 blocks up, within the wiki\'s 1.95 width', () => {
    // Wiki: height 2.2, width 1.95 (its hitbox). Vanilla's head box reaches 35 texels up (2.1875): within a texel.
    const m = fixture().spawnMob('ravager', 0, 0, 0), b = box(m), head = new THREE.Box3().setFromObject(meshes(m.head).find(o => o.name === 'head'));
    assert.ok(Math.abs(b.min.y) < 1e-6, `its feet ${b.min.y} off the ground`);
    assert.ok(Math.abs(head.max.y - 2.2) <= 1 / 16, `its head's top ${head.max.y.toFixed(3)}`);
    assert.ok(b.max.x - b.min.x <= 1.95, `${(b.max.x - b.min.x).toFixed(3)} wide`);
  });
  it('the hoglin and the zoglin: on the ground, no wider than the wiki\'s 1.3965 (to a texel)', () => {
    // Wiki: an adult is 1.3965 wide in Java Edition (1.4 in Bedrock). Vanilla's ears stand out to 1.404.
    for (const type of ['hoglin', 'zoglin']) {
      const b = box(fixture().spawnMob(type, 0, 0, 0));
      assert.ok(Math.abs(b.min.y) < 1e-6, `${type}: its feet ${b.min.y} off the ground`);
      assert.ok(b.max.x - b.min.x <= 1.3965 + 1 / 16, `${type}: ${(b.max.x - b.min.x).toFixed(3)} wide`);
    }
  });
  it('the frog: the top of its eyes 0.5 blocks up, its body no wider than the wiki\'s 0.5', () => {
    // Wiki: height 0.5, width 0.5. Vanilla's eyes reach 8 texels up; its body is 7 texels wide (its splayed feet are wider).
    const f = fixture().spawnFrog(0, 0, 0, { variant: 'cold' }), b = box(f), body = new THREE.Box3().setFromObject(meshes(f.mesh).find(m => m.name === 'body'));
    assert.ok(Math.abs(b.min.y) < 1 / 64, `its lowest point ${b.min.y}`);
    assert.ok(Math.abs(b.max.y - .5) < 1 / 64, `its top ${b.max.y.toFixed(3)}`);
    assert.ok(body.max.x - body.min.x <= .5, `its body ${(body.max.x - body.min.x).toFixed(3)} wide`);
  });
});

describe('the model shows what vanilla paints on its sheet', () => {
  // Vanilla's sheets are patches with clear pixels between them, and its artists paint only what a box shows: laid out
  // as vanilla lays it, the model's faces cover (nearly) every painted pixel of the sheet; a face on the wrong part of
  // the sheet leaves a painted patch unshown. (The zoglin's mane patch is clear and its right hind leg has holes: those
  // are cut-outs by design, so a face is not required to land on paint, only the paint to be shown.)
  const cases = [['ravager', {}, '/assets/entity/illager/ravager.png'], ['hoglin', {}, '/assets/entity/hoglin/hoglin.png'], ['zoglin', {}, '/assets/entity/hoglin/zoglin.png'],
    ['frog', { variant: 'temperate' }, '/assets/entity/frog/temperate_frog.png'], ['frog', { variant: 'warm' }, '/assets/entity/frog/warm_frog.png'], ['frog', { variant: 'cold' }, '/assets/entity/frog/cold_frog.png']];
  for (const [type, opts, path] of cases) it(`${type}${opts.variant ? ` (${opts.variant})` : ''}`, () => {
    const png = sheet(path), mob = fixture().spawnMob(type, 0, 0, 0, opts); mob.mesh.updateMatrixWorld(true);
    const shown = new Uint8Array(png.width * png.height);
    for (const m of meshes(mob.mesh)) for (let f = 0; f < 6; f++) { const r = face(m, f, png); for (let y = r.y0; y < r.y1; y++) for (let x = r.x0; x < r.x1; x++) shown[y * png.width + x] = 1; }
    let painted = 0, unshown = 0; for (let i = 0; i < shown.length; i++) if (png.data[i * 4 + 3] >= 128) { painted++; if (!shown[i]) unshown++; }
    assert.ok(unshown / painted < .03, `${unshown} of ${painted} painted pixels are on no face`);
  });
});

describe('the hoglin and the zoglin look forward with two eyes', () => {
  // Wiki (Hoglin, Zoglin): the eyes are on the head's sides near its middle, white. Vanilla tilts the head 50 degrees
  // nose-down (HoglinModel: head xRot 0.87266463), so the face that looks forward is the head box's top (its patch at
  // u 61 + 19 = 80, v 1, 14 by 19 texels): two white eyes, one each side of the face's middle line.
  for (const [type, path] of [['hoglin', '/assets/entity/hoglin/hoglin.png'], ['zoglin', '/assets/entity/hoglin/zoglin.png']]) it(type, () => {
    const png = sheet(path), mob = fixture().spawnMob(type, 0, 0, 0); mob.mesh.updateMatrixWorld(true);
    const head = meshes(mob.head).find(m => m.name === 'head'), fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(mob.mesh.quaternion);
    let best = null; for (let f = 0; f < 6; f++) { const r = face(head, f, png); if (!best || r.normal.dot(fwd) > best.normal.dot(fwd)) best = r; }
    assert.deepEqual([best.x0, best.y0, best.x1 - best.x0, best.y1 - best.y0], [80, 1, 14, 19], 'the head box\'s top patch faces forward');
    // which side of the head each column of the patch is on (the face's top-left and top-right corners in the world)
    const [tl, tr] = best.corners, side = { L: 0, R: 0 }, centre = mob.head.getWorldPosition(new THREE.Vector3());
    const across = new THREE.Vector3(1, 0, 0).applyQuaternion(mob.mesh.quaternion);
    for (let y = best.y0; y < best.y1; y++) for (let x = best.x0; x < best.x1; x++) {
      const [r, g, b, a] = pixel(png, x, y); if (a < 128 || r * .3 + g * .59 + b * .11 < 200) continue;
      const k = (x + .5 - tl.u) / (tr.u - tl.u), at = tl.p.clone().lerp(tr.p, k).sub(centre).dot(across);
      side[at > 0 ? 'L' : 'R']++;
    }
    assert.ok(side.L >= 4 && side.R >= 4, `${type}: white eye pixels left ${side.L}, right ${side.R}`);
  });
});

describe('the films ride the game\'s own models', () => {
  // One model, two users: the film's beast is the game's mob box for box (the film cuts each leg at its knee and
  // above its hoof so the route can bend it; together the slices are the game's leg).
  const sig = m => ({ size: [m.geometry.parameters.width, m.geometry.parameters.height, m.geometry.parameters.depth].map(v => +v.toFixed(6)), uv: Array.from(m.geometry.attributes.uv.array, v => +v.toFixed(6)) });
  for (const [type, kind, opts] of [['ravager', 'ravager', {}], ['hoglin', 'hoglin', {}], ['zoglin', 'hoglin', { variant: 'zoglin' }], ['frog', 'frog', { variant: 'cold' }]]) it(type, () => {
    const mob = fixture().spawnMob(type, 0, 0, 0, type === 'frog' ? { variant: 'cold' } : {}), film = createRideBeast({ kind, ...opts });
    const legs = new Set(mob.legs?.map?.(l => l?.mesh ?? l) ?? [mob.legFL, mob.legFR, mob.legBL, mob.legBR]);
    const legNames = new Set([...legs].flatMap(l => meshes(l).map(m => m.name)));
    const gameBoxes = meshes(mob.mesh).filter(m => type === 'frog' || !legNames.has(m.name));
    for (const m of gameBoxes) {
      const twin = film.parts[m.name]; assert.ok(twin, `${type}: the film has no ${m.name}`);
      assert.deepEqual(sig(twin), sig(m), `${type}: ${m.name}`);
    }
    if (type !== 'frog') for (const name of legNames) {
      const slices = meshes(film).filter(m => m.name.startsWith(name + ' ')), game = meshes(mob.mesh).find(m => m.name === name);
      assert.equal(slices.length, 3, `${type}: ${name} cut in three`);
      const total = slices.reduce((t, m) => t + m.geometry.parameters.height, 0);
      assert.ok(Math.abs(total - game.geometry.parameters.height) < 1e-9, `${type}: ${name} is ${total} tall in the film, ${game.geometry.parameters.height} in the game`);
    }
    assert.equal(film.userData.gameMob.sheet, { ravager: 'assets/entity/illager/ravager.png', hoglin: 'assets/entity/hoglin/hoglin.png', zoglin: 'assets/entity/hoglin/zoglin.png', frog: 'assets/entity/frog/cold_frog.png' }[type]);
  });
  it('the film\'s frog is the cold frog unless asked for another', () => {
    assert.equal(createRideBeast({ kind: 'frog' }).userData.gameMob.sheet, 'assets/entity/frog/cold_frog.png');
    assert.equal(createRideBeast({ kind: 'frog', variant: 'warm' }).userData.gameMob.sheet, 'assets/entity/frog/warm_frog.png');
  });
});
