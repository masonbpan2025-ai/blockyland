// A person in the picture whose whole pose stands still (FROZEN: film/scripts/lensPass.mjs reads it in the posed pass,
// src/cinema/cineStill.js stillFound judges it). The user, 2026-12-16, on Broken Blocks episode 2, clip 24's `fin`: "a
// bunch of raiders on the ladder not moving. Just don't show them" (NOTES B-42): crowd copies frozen on the ladders.
// The pass runs here as it runs in a page: a window.pilot over a three.js scene, the cast made by ironFigure.js, the crowd
// as instanced meshes of body-part pieces (src/cinema/cineCrowd.js modelCrowd's way: one instanced mesh a segment).
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { makeFigure, poseFigure } from '../src/cinema/ironFigure.js';
import { lensTrackInPage } from '../film/scripts/lensPass.mjs';
import { stillFound, FROZEN } from '../src/cinema/cineStill.js';

const figure = name => makeFigure({
  name, scale: 1,
  leg: { size: [.24, .75, .24], gap: .125, faces: { all: '#555555' }, foot: { size: [.25, .1, .29], faces: { all: '#222222' } } },
  torso: { size: [.5, .75, .3], waist: .3, faces: { all: '#666666' } },
  arm: { size: [.23, .75, .23], faces: { all: '#777777' }, hand: { size: [.22, .12, .22], faces: { all: '#aa8866' } } },
  head: { size: [.5, .625, .5], neck: .01, faces: { all: '#888888' } },
});

/** A page: shots [{ at, end, name }], people { name: { x, z, act: t => pose keys | null (still), lie } }, a crowd of copies. */
function page({ dur = 3, people = {}, crowd = null, herd = null, tag = false, clock = null, camAt = [0, 1.6, 8], lookAt = [0, 1, 0], stillAllow = [], wall = null } = {}) {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 16 / 9, .1, 500), cast = [];
  if (wall) { const m = new T.Mesh(new T.BoxGeometry(...wall.size), new T.MeshBasicMaterial()); m.position.set(...wall.at); scene.add(m); }
  cam.position.set(...camAt); cam.lookAt(...lookAt); cam.updateMatrixWorld(); scene.add(cam);
  for (const [name, p] of Object.entries(people)) { const f = figure(name); f.position.set(p.x, 0, p.z ?? 0); scene.add(f); cast.push(f); f.userData.spec = p; }
  // the crowd: four pieces a man (a trunk, a head, an arm, the legs), one instanced mesh a piece; each man still or moving
  const pieces = crowd ? [[.5, .7, .3, 1.1], [.44, .44, .42, 1.75], [.22, .7, .22, 1.2], [.5, .75, .24, .4]].map(([w, h, d, y]) => { const im = new T.InstancedMesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial(), crowd.length); im.userData.y = y; if (tag) im.userData.crowd = 'man'; scene.add(im); return im; }) : [];
  // a herd of its own (cineCrowd.js marks its meshes 'beast'): four pieces a horse, a leg, the body's ends, the head
  const hp = herd ? [[.3, .9, .3, .5, -.9], [.6, .6, 1.2, 1.4, -.3], [.6, .6, 1.2, 1.4, .5], [.4, .5, .8, 2.2, 1.1]].map(([w, h, d, y, x]) => { const im = new T.InstancedMesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial(), herd.length); Object.assign(im.userData, { y, x, crowd: 'beast' }); scene.add(im); return im; }) : [];
  const m = new T.Matrix4(), q = new T.Quaternion();
  const renderFrame = t => {
    for (const f of cast) { const p = f.userData.spec; poseFigure(f, { y: 0, phase: 0, stride: 0, x: p.x, z: p.z ?? 0, ...(p.lie ? { lie: 'back' } : {}) }); if (p.act) p.act(t, f); f.updateMatrixWorld(true); }
    crowd?.forEach((c, j) => pieces.forEach((im, k) => { q.setFromAxisAngle(new T.Vector3(1, 0, 0), k === 2 && (c.moves || c.arm) ? .4 * Math.sin(t * 6) : 0); const rd = c.rider ? [[-.9, .6], [-.3, 1.3], [.3, 2.1], [.4, 2.9]][k] : c.big ? [[-1.3, .5], [-.43, 1.27], [.43, 2.03], [1.3, 2.8]][k] : null;   // (a rider on his horse: the horse's pieces low and long, his own up to 2.9 m; big: a riderless horse bigger than the game's, 2.6 m long, its head 2.8 m up)
      m.compose(new T.Vector3(c.x + (rd ? rd[0] : c.horse ? (k - 1.5) * .6 : k === 2 ? .35 : 0) + (c.moves ? .3 * Math.sin(t * 2) : 0), rd ? rd[1] : im.userData.y + (c.y ?? 0), c.z ?? 0), q, new T.Vector3(1, 1, 1)); im.setMatrixAt(j, m); }));
    for (const im of pieces) { im.count = crowd.length; im.instanceMatrix.needsUpdate = true; }
    herd?.forEach((h, j) => hp.forEach(im => { q.identity(); m.compose(new T.Vector3(h.x + im.userData.x + (h.moves ? .3 * Math.sin(t * 2) : 0), im.userData.y, h.z ?? 0), q, new T.Vector3(1, 1, 1)); im.setMatrixAt(j, m); }));
    for (const im of hp) { im.count = herd.length; im.instanceMatrix.needsUpdate = true; }
  };
  return { camera: cam, scene, cast, renderFrame, THREE: T, story: { fps: 30, duration: dur }, shots: () => [{ at: 0, end: dur, name: 'shot' }], stillAllow, ...(clock ? { sceneTime: clock } : {}) };
}
const run = async p => { globalThis.window = { pilot: p }; return lensTrackInPage({}); };

describe('FROZEN: a cast figure', () => {
  after(() => { delete globalThis.window; });
  it('one who stands without a joint turning for 3 s is found; one who breathes is not', async () => {
    const tr = await run(page({ people: { stone: { x: -1 }, alive: { x: 1, act: (t, f) => { f.chest.rotation.x = .02 * Math.sin(t * 2.4); f.head.rotation.y = .05 * Math.sin(t * .9); } } } }));
    const r = stillFound(tr);
    assert.deepEqual(r.found.flatMap(s => s.frozen.map(x => x.who)), ['stone']);
    const f = r.found[0].frozen[0];
    assert.ok(f.seconds >= 2.9 && f.size >= FROZEN.size, JSON.stringify(f));
  });
  it('not: a body lying (the fallen, settled), a declared still, one too small to read (5% of the picture)', async () => {
    const tr = await run(page({ people: { fallen: { x: -1, lie: true }, statue: { x: 1 } }, stillAllow: [{ who: 'statue', from: 0, to: 3, why: 'a statue' }] }));
    assert.deepEqual(stillFound(tr).found, []);
    const far = await run(page({ people: { tiny: { x: 0, z: -60 } } }));
    assert.deepEqual(stillFound(far).found, []);
  });
  it('not: one the set hides (a frozen man behind a wall)', async () => {
    const tr = await run(page({ people: { behind: { x: 0, z: -2 } }, wall: { at: [0, 1.5, 1], size: [3, 3, .4] } }));
    assert.ok(tr.still.some(r => r.who === 'behind' && r.hidden), JSON.stringify(tr.still));
    assert.deepEqual(stillFound(tr).found, []);
  });
  it('held through a slow motion: judged on the scene\'s clock (pilot.sceneTime), 1.5 s of film at a tenth is 0.15 s of his', async () => {
    const act = (t, f) => { f.chest.rotation.x = t < .5 || t > 2 ? .1 * Math.sin(t * 3) : .1 * Math.sin(1.5); };
    const slow = t => t < .4 ? t : t < 2.2 ? .4 + (t - .4) * .1 : .58 + (t - 2.2);
    assert.deepEqual(stillFound(await run(page({ people: { archer: { x: 0, act } }, clock: slow }))).found, []);
    assert.equal(stillFound(await run(page({ people: { archer: { x: 0, act } } }))).found.length, 1);
  });
  it('one still for 0.8 s is not found (a held pose is not a frozen man)', async () => {
    const tr = await run(page({ people: { pause: { x: 0, act: (t, f) => { if (t < 1 || t > 1.8) f.chest.rotation.x = .1 * Math.sin(t * 3); else f.chest.rotation.x = .1 * Math.sin(3); } } } }));
    assert.deepEqual(stillFound(tr).found, []);
  });
});

describe('FROZEN: the crowd\'s copies', () => {
  after(() => { delete globalThis.window; });
  it('copies frozen on a ladder are found, one man each; copies that move are not, nor one standing whose arm swings', async () => {
    const tr = await run(page({ crowd: [{ x: -2, y: .2 }, { x: -2, y: 1.9 }, { x: 2, moves: true }, { x: 3.5, moves: true }, { x: .5, arm: true }], camAt: [0, 2, 10], lookAt: [0, 1.8, 0] }));
    const r = stillFound(tr), fz = r.found.flatMap(s => s.frozen);
    assert.equal(fz.length, 1, JSON.stringify(fz));
    assert.equal(fz[0].who, 'copies'); assert.equal(fz[0].men, 2);
    assert.ok(fz[0].seconds >= 2.9);
  });
  it('a crowd none of whose pieces ever moves (scenery made of instances) is not judged', async () => {
    const tr = await run(page({ crowd: [{ x: -2 }, { x: 2 }] }));
    assert.deepEqual(stillFound(tr).found, []);
  });
  it('a still horse (its pieces spread 1.8 m) is no person: a note in the shot\'s horses, not found', async () => {
    const tr = await run(page({ crowd: [{ x: -1, horse: true }, { x: 2, moves: true }] })), r = stillFound(tr);
    assert.deepEqual(r.found, []); assert.equal(r.shots[0].horses.length, 1);
  });
  it('a still rider on his horse (one figure 2.85 m high) is a person: found', async () => {
    const tr = await run(page({ crowd: [{ x: -1, horse: true, rider: true }, { x: 2, moves: true }], camAt: [0, 2, 10], lookAt: [0, 1.8, 0] }));
    assert.equal(stillFound(tr).found.length, 1);
  });
  it('a still riderless horse bigger than the game\'s (2.3 m high, as long or longer: the riding kit\'s 1.68 size is 3.2 m by 2.7-3.05) is a note too', async () => {
    const tr = await run(page({ crowd: [{ x: -1, big: true }, { x: 3, moves: true }], camAt: [0, 2, 12], lookAt: [0, 1.6, 0] })), r = stillFound(tr);
    assert.deepEqual(r.found, []); assert.equal(r.shots[0].horses.length, 1, JSON.stringify(tr.still));
  });
  it('a crowd that names its copies (cineCrowd.js userData.crowd): the horse a note, the man still on it found, never one copy', async () => {
    const tr = await run(page({ crowd: [{ x: -1, y: 1.2 }, { x: 3, moves: true }], herd: [{ x: -1 }, { x: 4, moves: true }], tag: true, camAt: [0, 2, 10], lookAt: [0, 1.8, 0] })), r = stillFound(tr);
    assert.equal(r.found.flatMap(s => s.frozen).length, 1, JSON.stringify(tr.still)); assert.equal(r.shots[0].horses.length, 1);
    assert.ok(tr.still.every(x => x.beast !== undefined), JSON.stringify(tr.still));
  });
  it('declared: pilot.stillAllow with who "copies"', async () => {
    const tr = await run(page({ crowd: [{ x: -2 }, { x: 2, moves: true }], stillAllow: [{ who: 'copies', from: 0, to: 3, why: 'the dead of the first charge' }] }));
    assert.deepEqual(stillFound(tr).found, []);
  });
});
