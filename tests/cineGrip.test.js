// A held thing is in its holder's fist (src/cinema/cineGrip.js gripGaps; cineHeld.js auditHeld's not-in-fist; the
// scout's GRIP). The user, 2026-12-15, on episode 2's clip 20, of two envoys whose banner poles stood in the air beside
// their fists: "there are multiple scenes where flags are floating instead of being held in hand. this kind of issue
// should never happen".
// Expected values are worked from the rig's own numbers, not read off the code: the cast kit's hand is a box 0.22 x 0.12
// x 0.22 m whose middle is 1.4 cm above the grip (ironFigure.js makeFigure: the fist at -below - h/2 + 0.02, the grip at
// -below - 0.45 h); a pole hung 0.5 m down the grip and stood upright about its own origin stands 0.5 m along the
// forearm from the grip.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { makeFigure, poseFigure } from '../src/cinema/ironFigure.js';
import { createMinecraftShield } from '../src/cinema/minecraftWeapons.js';
import { gripGaps, FIST_GAP } from '../src/cinema/cineGrip.js';
import { auditHeld, HELD_LIMITS } from '../src/cinema/cineHeld.js';

const figure = (name = 'envoy') => makeFigure({
  name, scale: 1,
  leg: { size: [.24, .75, .24], gap: .125, faces: { all: '#555555' }, foot: { size: [.25, .1, .29], faces: { all: '#222222' } } },
  torso: { size: [.5, .75, .3], waist: .3, faces: { all: '#666666' } },
  arm: { size: [.23, .75, .23], faces: { all: '#777777' }, hand: { size: [.22, .12, .22], faces: { all: '#aa8866' } } },
  head: { size: [.5, .625, .5], neck: .01, faces: { all: '#888888' } },
});
const box = (sz, at, name = 'part') => { const m = new T.Mesh(new T.BoxGeometry(...sz), new T.MeshLambertMaterial()); m.position.set(...at); m.name = name; return m; };
/** clip 20's banner (clip20/sets.js): a 4 m pole from 0.4 m under its origin, a cloth near its top; hung `drop` m down the grip. */
const banner = (fig, drop) => { const g = new T.Group(); g.name = 'banner'; g.add(box([.06, 4, .06], [0, 1.6, 0], 'pole'), box([.03, 1.4, .9], [0, 2.62, 0], 'cloth')); g.userData.hold = 'upright'; g.position.y = drop; fig.handR.add(g); fig.props.banner = g; return g; };
const pose = (f, q = {}) => { poseFigure(f, { y: 0, phase: 0, stride: 0, ...q }); f.updateMatrixWorld(true); return f; };
const REINS = { armR: [.7, .1], elbowR: 1.2 };   // the forearm near level ahead, as a rider's fist on the reins

describe('gripGaps: the gap from a held thing to its fist', () => {
  it('reads the fist from the rig: the cast kit\'s hand box', () => {
    const f = pose(figure()); banner(f, 0);
    const [x] = gripGaps([f]).things;
    assert.deepEqual(x.fist, [.22, .12, .22]);
    assert.equal(x.gap, 0, 'a pole stood up through the grip passes through the fist');
  });
  it('a pole hung half a metre down the grip and stood upright floats beside a level forearm (clip 20\'s envoys)', () => {
    const f = figure(); banner(f, -.5); pose(f, REINS);
    const [x] = gripGaps([f]).things;
    // the pole's line is 0.5 m along the forearm from the grip; the fist reaches 0.074 m that way and the pole is 0.03 thick:
    // about 0.4 m of air (less as the forearm is not quite level)
    assert.ok(x.gap > .25 && x.gap < .45, `gap ${x.gap}`);
    assert.ok(x.gap > FIST_GAP);
  });
  it('the same pole hung on the grip itself stays in the fist whatever the arm does', () => {
    for (const q of [{}, REINS, { armR: [2.4, .2], elbowR: .3 }]) { const f = figure(); banner(f, 0); pose(f, q); assert.equal(gripGaps([f]).things[0].gap, 0, JSON.stringify(q)); }
  });
  it('a shield is held by its handle in the fist (minecraftWeapons.js: the grip inside the handle)', () => {
    const f = figure(); f.props.shield = createMinecraftShield(f.handL); pose(f, {});
    const x = gripGaps([f]).things.find(t => t.name === 'shield');
    assert.equal(x.gap, 0);
  });
  it('a thing of the world declared held is measured from its holder\'s fist; one that floats by the story is exempt', () => {
    const f = pose(figure('haldor')), scene = new T.Scene(); scene.add(f);
    const deeds = box([.34, .05, .05], [0, 0, 0], 'deeds'); scene.add(deeds);
    const fist = f.fistL.getWorldPosition(new T.Vector3());
    deeds.position.copy(fist); deeds.userData.heldBy = { fig: 'haldor', hand: 'L' }; scene.updateMatrixWorld(true);
    assert.equal(gripGaps([f], { scene }).things.find(t => t.how === 'declared').gap, 0);
    deeds.position.copy(fist).add(new T.Vector3(0, -.4, 0)); scene.updateMatrixWorld(true);
    const g = gripGaps([f], { scene }).things.find(t => t.how === 'declared').gap;
    // 0.4 m under the fist's middle, the fist's half height 0.06 and the roll's half thickness 0.025: 0.315 m with the
    // arm hanging straight; the rest pose hangs it a few degrees out, which tips the fist's 0.22 m width down by up to 1 cm
    assert.ok(g > .3 && g <= .315, `gap ${g}`);
    deeds.userData.floats = 'a spell holds it'; assert.equal(gripGaps([f], { scene }).things.find(t => t.how === 'declared').exempt, 'a spell holds it');
  });
  it('a small thing of the world in a fist that declares no holder is a note, not a finding', () => {
    const f = pose(figure('galen')), scene = new T.Scene(); scene.add(f);
    const cup = box([.08, .1, .08], [0, 0, 0], 'cup'); cup.position.copy(f.fistR.getWorldPosition(new T.Vector3())); scene.add(cup); scene.updateMatrixWorld(true);
    const r = gripGaps([f], { scene, notes: true });
    assert.equal(r.things.length, 0);
    assert.deepEqual(r.notes.map(n => [n.who, n.hand, n.name]), [['galen', 'R', 'cup']]);
  });
});

describe('auditHeld: not-in-fist', () => {
  it('reports a banner out of the fist over the frames it is out, and nothing for one in it', async () => {
    const f = figure(); banner(f, -.5);
    const found = await auditHeld({ render: t => pose(f, t < .2 ? {} : REINS), cast: [f], duration: .5, fps: 30, shots: [{ at: 0, name: 'gate2' }], facing: false });
    const x = found.filter(o => o.kind === 'not-in-fist');
    assert.equal(x.length, 1);
    assert.equal(x[0].prop, 'banner'); assert.equal(x[0].hand, 'R');
    assert.ok(x[0].from >= .19 && x[0].from <= .21, `from ${x[0].from}`);
    assert.match(x[0].text, /no part of it is in the fist: \d+ cm from the hand's own box \(22 x 12 x 22 cm\)/);
    const g = figure(); banner(g, 0);
    assert.deepEqual(await auditHeld({ render: t => pose(g, t < .2 ? {} : REINS), cast: [g], duration: .5, fps: 30, facing: false }), []);
  });
  it('one frame out is a hand in a cut\'s blur, not a carry', async () => {
    const f = figure(); banner(f, -.5);
    assert.equal(HELD_LIMITS.fistFrames, 2);
    const found = await auditHeld({ render: t => pose(f, Math.round(t * 30) === 3 ? REINS : {}), cast: [f], duration: .3, fps: 30, facing: false });
    assert.deepEqual(found, []);
  });
});
