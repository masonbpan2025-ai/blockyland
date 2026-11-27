// Behaviour tests for brokenBattle.js, cineBattleFx.js, and the kinetic cameras in claudeDirector.js:
// pins coil/uncoil signs on the real ironFigure rig, head lock during high twist, weapon binds,
// combat facial expressions, battle rhythm auditing, 3D blade smears, persistent terrain scars,
// bolt streaks, stuck arrows, and whip/orbit/kick/arrowCam math.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createBattle, SWINGS, combatExpression, auditBattle } from '../src/cinema/brokenBattle.js';
import { makeFigure, poseFigure } from '../src/cinema/ironFigure.js';
import { EXPRESSIONS } from '../src/cinema/claudeFace.js';
import { createBladeSmears, createTerrainScars, createBoltStreaks, attachStuckArrow } from '../src/cinema/cineBattleFx.js';
import { whipCam, orbitCam, kickCam, arrowCam, v } from '../src/cinema/claudeDirector.js';

const testFigure = () => makeFigure({
  name: 'fighter', scale: 1,
  leg: { size: [.3, .8, .3], gap: .2, faces: { all: '#888888' } },
  torso: { size: [.9, .9, .5], waist: .3, faces: { all: '#999999' } },
  arm: { size: [.28, 1.1, .28], shoulderY: .7, faces: { all: '#aaaaaa' } },
  head: { size: [.5, .5, .5], faces: { all: '#bbbbbb' } },
});

const headFwd = fig => {
  fig.updateMatrixWorld(true);
  return new THREE.Vector3(0, 0, -1).applyQuaternion(fig.head.getWorldQuaternion(new THREE.Quaternion()));
};

test('forehand right-hand swings coil the right shoulder back at wind-up and drive it forward at contact, with head locked on target', () => {
  const f = testFigure();
  for (const move of ['chop', 'slash', 'thrust']) {
    const m = SWINGS[move];
    const bat = createBattle([{ t: 2.0, by: 'A', to: 'B', move, res: 'parry' }]);
    const wind = bat.state('A', 2.0 - m.s - .01);
    const hit = bat.state('A', 2.0 + .02);

    poseFigure(f, { yaw: 0, ...wind.pose });
    f.updateMatrixWorld(true);
    const shWindZ = f.armR.getWorldPosition(new THREE.Vector3()).z;
    const hWind = headFwd(f);
    assert.ok(shWindZ > .15, `${move} wind-up should coil right shoulder back (+z), got ${shWindZ.toFixed(2)}`);
    assert.ok(hWind.z < -.85, `${move} wind-up head should stay locked on target (-z), got ${hWind.toArray().map(n => n.toFixed(2))}`);

    poseFigure(f, { yaw: 0, ...hit.pose });
    f.updateMatrixWorld(true);
    const shHitZ = f.armR.getWorldPosition(new THREE.Vector3()).z;
    const hHit = headFwd(f);
    assert.ok(shHitZ < -.1, `${move} hit should drive right shoulder forward (-z), got ${shHitZ.toFixed(2)}`);
    assert.ok(hHit.z < -.85, `${move} hit head should stay locked on target (-z), got ${hHit.toArray().map(n => n.toFixed(2))}`);
    assert.ok(Math.abs(f.legL.rotation.x - f.legR.rotation.x) > .8, `${move} hit should keep wide lunge stride despite crouch`);
  }
});

test('weapon binds hold both fighters locked with micro-tension and smear fires only in the strike window', () => {
  const bat = createBattle([{ t: 3.0, by: 'A', to: 'B', move: 'overhead', res: 'parry', hold: .7, stop: .1 }]);
  const pre = bat.state('A', 2.5);
  assert.equal(pre.smear, null);
  assert.equal(pre.binding, false);

  const strike = bat.state('A', 2.95);
  assert.ok(strike.smear && strike.smear.move === 'overhead', 'smear active during fast strike');

  const bindA = bat.state('A', 3.35), bindB = bat.state('B', 3.35);
  assert.equal(bindA.binding, true);
  assert.equal(bindB.binding, true);
  assert.equal(bindA.smear, null);
  assert.equal(combatExpression(bindA), 'strain');
});

test('combatExpression always returns a valid preset in EXPRESSIONS', () => {
  const bat = createBattle([
    { t: 1.0, by: 'A', to: 'B', move: 'slash', res: 'hit' },
    { t: 3.0, by: 'A', to: 'B', move: 'overhead', res: 'launch', kb: 4, h: 1.8, rise: 2.0, stop: .14 },
  ]);
  for (const t of [0.2, 0.8, 0.96, 1.02, 2.95, 3.2, 4.2, 5.4]) {
    for (const who of ['A', 'B']) {
      const expr = combatExpression(bat.state(who, t));
      assert.ok(expr in EXPRESSIONS, `invalid expression "${expr}" at t=${t} for ${who}`);
    }
  }
});

test('auditBattle flags metronomic spacing and missing heavy hit-stop, passes varied bursts', () => {
  const metronome = [
    { t: 1.0, by: 'A', to: 'B', move: 'slash', res: 'parry' },
    { t: 1.8, by: 'B', to: 'A', move: 'chop', res: 'block' },
    { t: 2.6, by: 'A', to: 'B', move: 'thrust', res: 'hit' },
    { t: 3.4, by: 'B', to: 'A', move: 'overhead', res: 'launch', kb: 4 },
  ];
  const bad = auditBattle(metronome, { name: 'metro' });
  assert.ok(bad.some(w => w.includes('metronomic')), `expected metronomic warning, got ${bad}`);
  assert.ok(bad.some(w => w.includes('no hit-stop')), `expected hit-stop warning, got ${bad}`);

  const varied = [
    { t: 1.0, by: 'A', to: 'B', move: 'slash', res: 'parry' },
    { t: 1.32, by: 'B', to: 'A', move: 'bash', res: 'block' },
    { t: 1.65, by: 'A', to: 'B', move: 'chop', res: 'parry', hold: .65 },
    { t: 3.2, by: 'A', to: 'B', move: 'overhead', res: 'launch', kb: 5, stop: .16 },
  ];
  assert.deepEqual(auditBattle(varied, { name: 'varied' }), []);
});

test('cineBattleFx smears, terrain scars, bolt streaks, and stuck arrows toggle cleanly as functions of t', () => {
  const scene = new THREE.Scene();
  const f = testFigure();
  const smears = createBladeSmears(scene, { max: 4 });
  smears.begin();
  const sm = smears.show(f, { move: 'slash', k: .5, weight: 2 });
  assert.equal(sm.visible, true);
  smears.begin();
  assert.equal(sm.visible, false);

  const scars = createTerrainScars(scene, { events: [{ t: 5.0, at: [2, -3], style: 'snow', scene: 'yan' }], ground: () => 4 });
  scars.update(4.9, 'yan'); assert.equal(scars.items[0].group.visible, false);
  scars.update(5.1, 'yan'); assert.equal(scars.items[0].group.visible, true);
  scars.update(5.1, 'other'); assert.equal(scars.items[0].group.visible, false);

  const streaks = createBoltStreaks(scene, { max: 4 });
  streaks.begin();
  const st = streaks.show([0, 2, 0], [0, 0, -50]);
  assert.equal(st.visible, true);

  const arrow = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, .7), new THREE.MeshBasicMaterial());
  const updArrow = attachStuckArrow(f.chest, arrow, { at: [0, .2, -.25], tHit: 2.0 });
  updArrow(1.9); assert.equal(arrow.parent.visible, false);
  updArrow(2.05); assert.equal(arrow.parent.visible, true);
});

test('whipCam, orbitCam, kickCam, and arrowCam produce valid kinetic camera poses', () => {
  const camA = () => ({ pos: v(0, 1, 5), look: v(0, 1, 0), fov: 44 });
  const camB = () => ({ pos: v(10, 1, 5), look: v(10, 1, 0), fov: 56 });
  const whip = whipCam(camA, camB, 2.0, .2);
  assert.equal(whip(1.9, 0).pos.x, 0);
  assert.equal(whip(2.25, 1).pos.x, 10);
  assert.ok(Math.abs(whip(2.1, .5).pos.x - 5) < 1e-6);

  const orb = orbitCam([4, 0, 4], { r: 5, h: 1.5, a0: 0, a1: Math.PI / 2, fov: 56 });
  assert.ok(Math.abs(orb(0, 0).pos.z - 9) < 1e-5);
  assert.ok(Math.abs(orb(1, 1).pos.x - 9) < 1e-5);

  const kicked = kickCam(camA, [{ t: 1.0, dir: [0, -1, 0], amp: .3, punch: .1, roll: .08 }]);
  const at0 = kicked(1.0, 0);
  assert.ok(at0.pos.y < 1 - .25, 'downward directional kick on impact frame');
  assert.ok(at0.fov < 44 * .92, 'FOV punch-in on impact frame');
  assert.ok(Math.abs(kicked(2.5, 1).pos.y - 1) < 1e-6, 'settled after impulse');

  const sideA = arrowCam(() => [0, 5, 0], () => [0, 0, -50], { mode: 'side', dist: 2 });
  const povA = arrowCam(() => [0, 5, 0], () => [0, 0, -50], { mode: 'pov', back: 1.2 });
  assert.ok(Math.abs(sideA(0).pos.x) > 1.5, 'side cam sits laterally beside arrow');
  assert.ok(povA(0).pos.z > .8 && povA(0).look.z < -10, 'pov cam sits behind tail looking ahead');
});
