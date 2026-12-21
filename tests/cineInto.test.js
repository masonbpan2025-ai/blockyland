// One person's body inside another's (src/cinema/cineInto.js bodiesInto, the scout's INTO) and a resting body sunk into
// what it rests on, or floating over it (bodiesSunk, the scout's SUNK and FLOAT). The user, 2026-12-15, on episode 2's
// clip 21: "Galen and Haldor's bodies are too close to each other and their arms got into the other person's body"; on
// clip 25: "the person's body fell into the floor".
// Expected values from the cast kit's boxes (a head 0.5 deep, a trunk 0.3 deep, an arm 0.23 thick) and the rig's lie
// (ironFigure.js: a body on its back has its trunk's back on the ground, y + 0.15), not from the code.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { makeFigure, poseFigure } from '../src/cinema/ironFigure.js';
import { bodiesInto, INTO_DEPTH, HOLD_DEPTH, bodiesSunk, SUNK_LIMITS, restBoxes, IN_VIEW, inView, wornInSolid, WORN_DEPTH, WORN_THINGS } from '../src/cinema/cineInto.js';
import { BLOCK_DEFS } from '../src/blocks.js';

const figure = name => makeFigure({
  name, scale: 1,
  leg: { size: [.24, .75, .24], gap: .125, faces: { all: '#555555' }, foot: { size: [.25, .1, .29], faces: { all: '#222222' } } },
  torso: { size: [.5, .75, .3], waist: .3, faces: { all: '#666666' } },
  arm: { size: [.23, .75, .23], faces: { all: '#777777' }, hand: { size: [.22, .12, .22], faces: { all: '#aa8866' } } },
  head: { size: [.5, .625, .5], neck: .01, faces: { all: '#888888' } },
});
/** Two people face to face, `gap` m between their middles (a faces -Z toward b). */
const pair = (gap, qa = {}, qb = {}) => {
  const a = figure('haldor'), b = figure('galen');
  poseFigure(a, { y: 0, phase: 0, stride: 0, ...qa }); poseFigure(b, { y: 0, phase: 0, stride: 0, ...qb });
  b.position.z = -gap; b.rotation.y = Math.PI; a.updateMatrixWorld(true); b.updateMatrixWorld(true);
  return [a, b];
};

describe('bodiesInto', () => {
  it('two people a pace apart are clear; heads 0.32 m apart are 18 cm in each other (two 0.5 m heads)', () => {
    assert.deepEqual(bodiesInto(pair(1.2)), []);
    const r = bodiesInto(pair(.32));
    assert.ok(r.length >= 1);
    const head = r.find(x => x.part === 'head' && x.into === 'head');
    assert.ok(head && Math.abs(head.depth - .18) < .015, JSON.stringify(r));
  });
  it('an arm held straight out into the other\'s shoulder is found, named by its part', () => {
    const r = bodiesInto(pair(.6, { armR: [1.5, 0], elbowR: 0 }));
    assert.ok(r.some(x => x.a === 'haldor' && /forearm R|fist R/.test(x.part) && x.depth > INTO_DEPTH), JSON.stringify(r));
  });
  it('hands may overlap (B-39): a fist a few cm in the other\'s forearm or upper arm is a note; deeper than HOLD_DEPTH it counts', () => {
    assert.equal(HOLD_DEPTH, .1);
    const reach = { armR: [1.5, 0], elbowR: 0 };
    let notes = [];   // (both arms out along one line: each fist 9.5 cm in the other's forearm)
    assert.deepEqual(bodiesInto(pair(1.5, reach, { armL: [1.5, 0], elbowL: 0 }), { notes }), []);
    assert.ok(notes.length === 2 && notes.every(x => x.hand === 'hold' && x.depth <= HOLD_DEPTH), JSON.stringify(notes));
    notes = [];       // (one fist on the other's raised upper arm, 7 cm)
    assert.deepEqual(bodiesInto(pair(1.0, reach, { armL: [1.5, .9], elbowL: 0 }), { notes }), []);
    assert.equal(notes[0]?.hand, 'hold');
    const deep = bodiesInto(pair(1.3, reach, { armL: [1.5, 0], elbowL: 0 }));   // (10.4 cm: deeper than a hold)
    assert.ok(deep.some(x => x.part.startsWith('fist') && x.into.startsWith('forearm') && x.depth > HOLD_DEPTH), JSON.stringify(deep));
  });
  it('a contact the page declares is not reported, within its window only', () => {
    const figs = pair(.6, { armR: [1.5, 0], elbowR: 0 }), allow = [{ a: 'galen', b: 'haldor', from: 1, to: 2, why: 'he takes the pointer' }];
    assert.deepEqual(bodiesInto(figs, { allow, t: 1.5 }), []);
    assert.ok(bodiesInto(figs, { allow, t: 2.5 }).length > 0);
  });
  it('a body lying down is left out; one in the picture is enough to judge a pair', () => {
    const [a, b] = pair(.32); b.userData.gait.lie = 'back';
    assert.deepEqual(bodiesInto([a, b]), []);
    const [c, d] = pair(.32);
    assert.ok(bodiesInto([c, d], { names: ['galen'] }).length > 0);
    assert.deepEqual(bodiesInto([c, d], { names: ['someone else'] }), []);
  });
});

describe('bodiesSunk', () => {
  const REST = restBoxes(BLOCK_DEFS), STONE = Object.entries(BLOCK_DEFS).find(([, d]) => d.name === 'Stone')[0], CARPET = Object.entries(BLOCK_DEFS).find(([, d]) => d.name === 'Blue Carpet')[0];
  // the ground's top at y 0 (stone under it); a blue carpet on it from x 2
  const world = { getVoxel: (x, y, z) => y < 0 ? +STONE : y === 0 && x >= 2 ? +CARPET : 0 };
  const lying = (y, x = 0, name = 'courier') => { const f = figure(name); poseFigure(f, { y, phase: 0, stride: 0, lie: 'back' }); f.position.x = x; f.updateMatrixWorld(true); return f; };
  it('reads the blocks a body rests on: a full cube, a carpet\'s sixteenth, a slab\'s half; water none', () => {
    assert.deepEqual(REST[STONE], [[0, 0, 0, 1, 1, 1]]);
    assert.deepEqual(REST[CARPET], [[0, 0, 0, 1, 1 / 16, 1]]);
    const slab = Object.entries(BLOCK_DEFS).find(([, d]) => d.slab)[0], water = Object.entries(BLOCK_DEFS).find(([, d]) => d.name === 'Water')[0];
    assert.deepEqual(REST[slab], [[0, 0, 0, 1, .5, 1]]); assert.equal(REST[water], undefined);
  });
  it('a body lying on the ground is quiet (its head as deep as the rig\'s lie puts it); 12 cm lower it is sunk 12 cm', () => {
    assert.deepEqual(bodiesSunk([lying(0)], { world, solid: REST }), []);
    const [x] = bodiesSunk([lying(-.12)], { world, solid: REST });
    assert.equal(x.kind, 'sunk'); assert.ok(Math.abs(x.depth - .12) < .005, JSON.stringify(x));
  });
  it('a body lying against a step is as far in as its nearest way out, not the step\'s height', () => {
    // (a step one block high from x = 1 on: the body's side 3 cm into its face reads 3 cm, never a block deep)
    const step = { getVoxel: (x, y, z) => y < 0 || (y === 0 && x >= 1) ? +STONE : 0 }, f = lying(0);
    f.position.x = 1 + .03 - new T.Box3().setFromObject(f).max.x; f.updateMatrixWorld(true);
    const one = bodiesSunk([f], { world: step, solid: REST, tol: .01 });
    assert.equal(one.length, 1); assert.ok(one[0].depth > .02 && one[0].depth < .05, JSON.stringify(one[0]));
  });
  it('a body lying with its head in the ground no deeper than the rig\'s lie is touching, not floating', () => {
    assert.deepEqual(bodiesSunk([lying(.03)], { world, solid: REST }), [], 'trunk 3 cm up, head 7 cm in');
  });
  it('a body lying 15 cm over the ground floats 15 cm', () => {
    const [x] = bodiesSunk([lying(.15)], { world, solid: REST });
    assert.equal(x.kind, 'float'); assert.ok(Math.abs(x.gap - .15) < .005, JSON.stringify(x));
  });
  it('on a carpet the surface is the carpet\'s top: lying on it is quiet, lying on the floor under it is 6 cm in', () => {
    assert.deepEqual(bodiesSunk([lying(1 / 16, 3)], { world, solid: REST }), []);
    const [x] = bodiesSunk([lying(0, 3)], { world, solid: REST, tol: .04 });   // (a carpet's 6 cm is under the default 8)
    assert.equal(x.kind, 'sunk'); assert.ok(Math.abs(x.depth - 1 / 16) < .005, JSON.stringify(x));
    assert.deepEqual(bodiesSunk([lying(0, 3)], { world, solid: REST }), []);
  });
  it('the page\'s own floor (a mesh) is a surface too; a body the page declares in water is left alone', () => {
    const scene = new T.Scene(), floor = new T.Mesh(new T.BoxGeometry(10, .2, 10), new T.MeshLambertMaterial()); floor.position.y = -.1; floor.name = 'war room floor'; scene.add(floor);
    const f = lying(-.2); scene.add(f); scene.updateMatrixWorld(true);
    const [x] = bodiesSunk([f], { scene, THREE: T });
    assert.equal(x.kind, 'sunk'); assert.equal(x.on, 'war room floor'); assert.ok(Math.abs(x.depth - .2) < .005, JSON.stringify(x));
    assert.equal(floor.material.side, T.FrontSide, 'the floor\'s material is put back as it was');
    assert.deepEqual(bodiesSunk([f], { scene, THREE: T, allow: [{ who: 'courier', why: 'he lies in the ford' }] }), []);
  });
  it('a body still falling does not float; a sword or a horse under a body is not its floor', () => {
    const f = lying(.6, 0, 'rider'), fall = t => { poseFigure(f, { y: t < 1 ? .6 + (1 - t) : .6, phase: 0, stride: 0, lie: 'back' }); f.updateMatrixWorld(true); };
    fall(1); assert.equal(bodiesSunk([f], { world, solid: REST })[0].kind, 'float');
    assert.equal(bodiesSunk([f], { world, solid: REST, t: 1, repose: fall }).length, 0, 'it was 0.2 m higher 0.2 s before: falling');
    fall(1.5); assert.equal(bodiesSunk([f], { world, solid: REST, t: 1.5, repose: fall })[0].kind, 'float', 'still, 0.6 m up: floating');
    const scene = new T.Scene(), sword = new T.Mesh(new T.BoxGeometry(.06, .02, 1), new T.MeshLambertMaterial()), horse = new T.Group(); sword.name = 'iron_sword'; horse.isHorse = true;
    const barrel = new T.Mesh(new T.BoxGeometry(1, 1, 2), new T.MeshLambertMaterial()); barrel.name = 'torso'; horse.add(barrel); scene.add(sword, horse);
    const g = lying(0, 0, 'fallen'); scene.add(g); horse.position.set(0, .3, 1.2); sword.position.set(0, .05, .5); scene.updateMatrixWorld(true);
    assert.deepEqual(bodiesSunk([g], { world, solid: REST, scene, THREE: T }), []);
  });
  it('a sheet or a card over a body is not a solid it is in (only a closed mesh round a point is)', () => {
    const scene = new T.Scene(), sheet = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshLambertMaterial()); sheet.rotation.x = -Math.PI / 2; sheet.position.y = .5; sheet.name = 'map sheet'; scene.add(sheet);
    const f = lying(0); scene.add(f); scene.updateMatrixWorld(true);
    assert.deepEqual(bodiesSunk([f], { world, solid: REST, scene, THREE: T }), []);
  });
  it('a standing figure is not a resting one', () => {
    const f = figure('guard'); poseFigure(f, { y: -.3, phase: 0, stride: 0 }); f.updateMatrixWorld(true);
    assert.deepEqual(bodiesSunk([f], { world, solid: REST }), []);
    assert.deepEqual(SUNK_LIMITS, { sunk: .08, float: .05, ride: .14 });
  });
});

describe('inView', () => {
  it('a finding is one a viewer sees: a fifth of the picture high and 0.3 s long; a blow on a body for a frame or two is not', () => {
    assert.deepEqual(IN_VIEW, { size: .2, last: .3 });
    assert.equal(inView({ size: .45, from: 19.8, to: 20.2 }), true, 'the hand-over in a medium shot, 0.5 s');
    assert.equal(inView({ size: .45, from: 12.1, to: 12.2 }), false, 'a blade on a body for two samples');
    assert.equal(inView({ size: .08, from: 12.9, to: 16.1 }), false, 'a rank 30 m off');
    assert.equal(inView({ from: 1, to: 1.2 }), true, 'no size measured: judged by its length only');
  });
});

describe('wornInSolid', () => {
  const REST = restBoxes(BLOCK_DEFS), STONE = +Object.entries(BLOCK_DEFS).find(([, d]) => d.name === 'Stone')[0];
  const world = { getVoxel: (x, y, z) => y < 0 ? STONE : 0 };
  /** A man standing at height y with a sword sheathed at his right hip, hanging straight down (episode 2's clips 23 and 26). */
  const sheathed = (y = 0, length = .98) => {
    const f = figure('bors'); poseFigure(f, { y, phase: 0, stride: 0 });
    const sw = new T.Mesh(new T.BoxGeometry(.06, length, .02), new T.MeshLambertMaterial()); sw.name = 'iron_sword';
    sw.position.set(.17, -.06 - length / 2, .01); f.legR.add(sw); f.props = { ...(f.props ?? {}), sword: sw, weapon: sw };
    f.updateMatrixWorld(true); return f;
  };
  it('a sword sheathed at the hip that hangs through the floor is in it; 0.4 m higher it is not; held in a hand it is HELD\'s', () => {
    assert.equal(WORN_DEPTH, .03);
    const [x] = wornInSolid([sheathed(0)], { world, solid: REST });
    assert.equal(x?.kind, 'block'); assert.equal(x.name, 'sword'); assert.equal(x.on, 'right leg'); assert.equal(x.block, STONE); assert.ok(x.at[1] < -.03, JSON.stringify(x));
    assert.ok(Math.abs(x.depth + x.at[1]) < .002, 'its depth is under the floor\'s top (y 0)');
    assert.deepEqual(wornInSolid([sheathed(.4)], { world, solid: REST }), []);
    const sent = (0, eval)('(' + wornInSolid.toString() + ')');   // (as a page gets it: no module around it)
    assert.equal(sent([sheathed(0)], { world, solid: REST })[0]?.name, 'sword');
    assert.deepEqual(wornInSolid([sheathed(0)], { world, solid: REST, t: 1, allow: [{ who: 'bors', from: 0, to: 2, why: 'in the mud' }] }), [], 'pilot.sunkAllow, as SUNK');
    assert.equal(wornInSolid([sheathed(0)], { world, solid: REST, t: 3, allow: [{ who: 'bors', from: 0, to: 2 }] }).length, 1);
    const h = sheathed(0); h.handR.add(h.props.sword); h.updateMatrixWorld(true);
    assert.deepEqual(wornInSolid([h], { world, solid: REST }).filter(x => x.name === 'sword'), [], 'in the fist: not worn');
  });
  it('one that only touches the floor (under 3 cm in) is quiet; a scabbard mesh by its name counts', () => {
    const f = sheathed(0, .5); f.updateMatrixWorld(true);
    const tip = new T.Box3().setFromObject(f.props.sword).min.y; f.position.y -= tip + .02; f.updateMatrixWorld(true);   // (its end 2 cm in)
    assert.deepEqual(wornInSolid([f], { world, solid: REST }), []);
    const g = figure('haldor'); poseFigure(g, { y: 0, phase: 0, stride: 0 });
    const sh = new T.Mesh(new T.BoxGeometry(.07, .9, .06), new T.MeshLambertMaterial()); sh.name = 'scabbard'; sh.position.set(.17, -.5, 0); g.legR.add(sh); g.updateMatrixWorld(true);
    assert.equal(wornInSolid([g], { world, solid: REST })[0]?.name, 'scabbard');
  });
  it('through a bench (a closed mesh of the page) it is in a seat; names leave out who is not in the picture', () => {
    const scene = new T.Scene(), bench = new T.Mesh(new T.BoxGeometry(1.2, .4, .5), new T.MeshLambertMaterial()); bench.name = 'bench'; bench.position.set(.2, .2, 0); scene.add(bench);
    const f = sheathed(.45); scene.add(f); scene.updateMatrixWorld(true);
    const [x] = wornInSolid([f], { world: { getVoxel: () => 0 }, scene, THREE: T });
    assert.equal(x?.kind, 'seat'); assert.equal(x.mesh, 'bench'); assert.ok(x.depth >= .03);
    assert.deepEqual(wornInSolid([f], { world: { getVoxel: () => 0 }, scene, THREE: T, names: ['someone else'] }), []);
  });
  it('what lies on the outline is not WORN (a helmet, a buckle: SUNK\'s); a lying man\'s sword counts only past 8 cm', () => {
    assert.ok(wornInSolid.toString().includes(WORN_THINGS.source), 'the list inside the function (sent into pages) is WORN_THINGS');
    assert.ok(WORN_THINGS.test('sword') && WORN_THINGS.test('quiver') && !WORN_THINGS.test('helmet') && !WORN_THINGS.test('cape') && !WORN_THINGS.test('buckle'));
    const f = figure('haldor'); poseFigure(f, { y: -.5, phase: 0, stride: 0 });
    const box = (name, parent, y) => { const m = new T.Mesh(new T.BoxGeometry(.3, .3, .3), new T.MeshLambertMaterial()); m.name = name; m.position.y = y; parent.add(m); return m; };
    f.props = { helmet: box('helmet', f.head, .3), buckle: box('buckle', f.legR, -.3) }; f.updateMatrixWorld(true);
    assert.deepEqual(wornInSolid([f], { world, solid: REST }), [], 'a helmet and a buckle in the ground are the body\'s');
    f.props.buckle.userData.wornCheck = true;
    assert.equal(wornInSolid([f], { world, solid: REST })[0]?.name, 'buckle', 'unless marked wornCheck');
    const l = sheathed(.02, .5); l.rotation.x = -Math.PI / 2; l.updateMatrixWorld(true);   // (lying on his back, the sword along his leg)
    const lo = new T.Box3().setFromObject(l.props.sword).min.y; l.position.y -= lo + .05; l.updateMatrixWorld(true);   // (5 cm into the ground)
    assert.deepEqual(wornInSolid([l], { world, solid: REST }), [], 'lying: 5 cm is the body\'s own');
    l.position.y -= .06; l.updateMatrixWorld(true);
    const [x] = wornInSolid([l], { world, solid: REST }); assert.ok(x?.lies && x.depth > .08, JSON.stringify(x));
  });
});
