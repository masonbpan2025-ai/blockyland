// Ground the fallen (src/cinema/skillTests/groundFallen.js): a man down in a skill test lies ON the ground, never in it
// (the scout's SUNK; the user, 2026-12-16: "fix the skill but don't touch episode 1"). Expected values from the cast
// kit's boxes and the rig's lie (ironFigure.js: a body on its back has its trunk's back on the ground, y + 0.15; an
// arm 0.75 long and 0.23 thick), not from the code.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { makeFigure, poseFigure } from '../src/cinema/ironFigure.js';
import { bodiesSunk } from '../src/cinema/cineInto.js';
import { groundFallen, lainPose, settleFallen, FACE_ARMS } from '../src/cinema/skillTests/groundFallen.js';

const figure = name => makeFigure({
  name, scale: 1,
  leg: { size: [.24, .75, .24], gap: .125, faces: { all: '#555555' }, foot: { size: [.25, .1, .29], faces: { all: '#222222' } } },
  torso: { size: [.5, .75, .3], waist: .3, faces: { all: '#666666' } },
  arm: { size: [.23, .75, .23], faces: { all: '#777777' }, hand: { size: [.22, .12, .22], faces: { all: '#aa8866' } } },
  head: { size: [.5, .625, .5], neck: .01, faces: { all: '#888888' } },
});
const flatAt = gy => ({ world: { getVoxel: (x, y) => (y < gy ? 1 : 0) }, solid: { 1: [[0, 0, 0, 1, 1, 1]] } });
const sunk = (f, gy) => bodiesSunk([f], { ...flatAt(gy), floatTol: 99 }).filter(x => x.kind === 'sunk');

describe('groundFallen', () => {
  it('a man on his back laid 12 cm too low is lifted 12 cm, to on the ground; no lower than the rig lays him', () => {
    const f = figure('raider'); poseFigure(f, { y: -.12, phase: 0, stride: 0, lie: 'back' }); f.updateMatrixWorld(true);
    assert.ok(sunk(f, 0).length, 'sunk before');
    const lift = groundFallen(f, { ground: 0 });
    assert.ok(Math.abs(lift - .12) < .015, `lift ${lift}`);
    assert.deepEqual(sunk(f, 0), []);
    const g = figure('raider'); poseFigure(g, { y: 0, phase: 0, stride: 0, lie: 'back' }); g.updateMatrixWorld(true);
    assert.equal(groundFallen(g, { ground: 0 }), 0, 'the rig\'s own lie is on the ground already');
  });
  it('on his face with his arms forward and down, the deepest hand lifts him: by the depth of it', () => {
    const f = figure('bog'); poseFigure(f, { y: 0, phase: 0, stride: 0, lie: 'front', armL: [1.2, 0], elbowL: 0 }); f.updateMatrixWorld(true);
    const d = Math.max(...sunk(f, 0).map(x => x.depth));
    assert.ok(d > .05, `the arm is in the ground: ${d}`);
    const lift = groundFallen(f, { ground: 0 });
    assert.ok(Math.abs(lift - d) < .01, `lift ${lift} vs depth ${d}`);
    assert.deepEqual(sunk(f, 0), []);
  });
  it('the stage\'s own blocks: a man lying on a block 1 m higher is lifted onto it', () => {
    const f = figure('qi6'); poseFigure(f, { y: .7, phase: 0, stride: 0, lie: 'back' }); f.updateMatrixWorld(true);
    const lift = groundFallen(f, { world: { getVoxel: (x, y) => (y < 1 ? 1 : 0) } });
    assert.ok(Math.abs(lift - .3) < .015, `lift ${lift}`);
  });
  it('settleFallen: arms reaching 30 cm into the ground go to his sides first, so the man is not floated by an arm', () => {
    const f = figure('rider'), q = { y: 0, phase: 0, stride: 0, lie: 'front', armL: [1.0, -.6], elbowL: 0, armR: [1.0, .6], elbowR: 0 };
    const pose = p => { poseFigure(f, p); f.updateMatrixWorld(true); };
    pose(q); const d0 = Math.max(...sunk(f, 0).map(x => x.depth));
    assert.ok(d0 > .2, `his arms are deep in the ground: ${d0}`);
    const lift = settleFallen(f, q, pose, { ground: 0 });
    assert.ok(lift < .03, `lifted ${lift}, not by the arm's ${d0}`);
    assert.deepEqual(sunk(f, 0), []);
  });
  it('a standing man is left as he is', () => {
    const f = figure('galen'); poseFigure(f, { y: -.2, phase: 0, stride: 0 }); f.updateMatrixWorld(true);
    assert.equal(groundFallen(f, { ground: 0 }), 0);
  });
  it('lainPose lays the arms to the sides on his face and straightens the knees on his back; other poses as they are', () => {
    const fr = lainPose({ lie: 'front', armL: [1.4, 0], headPitch: .5 });
    assert.deepEqual([fr.armL, fr.armR, fr.headPitch], [FACE_ARMS.armL, FACE_ARMS.armR, 0]);
    const bk = lainPose({ lie: 'back', kneeL: .8, headPitch: .6 });
    assert.deepEqual([bk.kneeL, bk.kneeR, bk.headPitch], [0, 0, 0]);
    const q = { armL: [1, 0] }; assert.equal(lainPose(q), q);
  });
});
