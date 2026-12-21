// Layered outfits must not flicker (src/outfitLayers.js; film/guides/CHARACTER.md "Layers that do not flicker"). A layer
// whose face lies in the plane of the face beneath it fights it for the depth test and blinks in and out as the body
// moves (the user, episode 2: "Under layer is not properly covered and show up and disappear just as the character
// moves the body slightly"). The expected distances are worked by hand from the boxes built here.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makeFigure, poseFigure, part } from '../src/cinema/ironFigure.js';
import { layerConflicts, resolveLayers, layerOutfit, layerOutfitPosed, offsetOverBody, watchLayers, boxesOf } from '../src/outfitLayers.js';

// a plain figure: torso 0.6 wide, 0.7 tall, 0.3 deep; head 0.5 cube
const figure = () => makeFigure({
  name: 'layered', scale: 1,
  leg: { size: [.25, .8, .25], faces: { all: '#555555' } },
  torso: { size: [.6, .7, .3], waist: .3, faces: { all: '#666666' } },
  arm: { size: [.22, .7, .22], shoulderY: .6, faces: { all: '#777777' } },
  head: { size: [.5, .5, .5], faces: { all: '#888888' } },
});
// where a box's face is, along the root's z axis (front = -z)
const frontZ = (root, mesh) => { const b = boxesOf(root).find(x => x.mesh === mesh); return b.c.z - b.h[2]; };

test('a collar flush with the chest is found and pushed clear of it', () => {
  const f = figure();
  // the collar: 0.6 wide like the chest, its front face in the chest's front plane (depth 0.3 = the torso's)
  const collar = part(f.chest, [.6, .12, .3], [0, .3, 0], '#eeeeee');
  const found = layerConflicts(f);
  assert.ok(found.some(k => k.a === collar || k.b === collar), 'the flush collar is reported');
  resolveLayers(f, found);
  assert.equal(layerConflicts(f).length, 0, 'nothing flickers after');
  // the chest's front is at z -0.15; the collar now stands at least 1 cm in front of it
  assert.ok(frontZ(f, collar) < -.15 - .009, `collar front at ${frontZ(f, collar).toFixed(3)}`);
});

test('a hood the exact size of the head is grown into a shell round it', () => {
  const f = figure();
  const hood = part(f.head, [.5, .5, .5], [0, .25, 0], '#223344');
  const r = layerOutfit(f);
  assert.ok(r.conflicts >= 4, `${r.conflicts} faces in common`);
  assert.equal(r.left, 0, 'none left');
  const hb = boxesOf(f).find(b => b.mesh === hood);
  for (const h of hb.h) assert.ok(h > .25 + .009, `hood half size ${h.toFixed(3)}`);
  assert.ok([hood.material].flat()[0].polygonOffset, 'drawn with a polygon offset');
});

test('layers already clear of each other, or only touching, are left alone', () => {
  const f = figure();
  part(f.chest, [.64, .12, .34], [0, .3, 0], '#eeeeee');        // 2 cm out on every side: a proper layer
  part(f.chest, [.2, .1, .2], [0, .75, 0], '#aaaaaa');           // sits on the chest's top: its bottom meets the top, facing away
  assert.equal(layerConflicts(f).length, 0);
});

test('a settled layer stays settled when the figure moves', () => {
  const f = figure();
  part(f.head, [.5, .5, .5], [0, .25, 0], '#223344');
  part(f.chest, [.6, .12, .3], [0, .3, 0], '#eeeeee');
  layerOutfit(f);
  for (const q of [{ headYaw: .5 }, { headPitch: -.4, lean: .3 }, { armR: [1.6, .3], elbowR: 1.2, twist: .3 }]) {
    poseFigure(f, { yaw: 0, ...q });
    assert.equal(layerConflicts(f).length, 0, `pose ${JSON.stringify(q)}`);
  }
});

test('a model the film keeps hidden until it poses it is layered all the same', () => {
  const f = figure(); f.visible = false;                      // a film hides its actors until it poses them
  part(f.head, [.5, .08, .06], [0, .45, -.22], '#ccbbaa');     // a hood's brow band as wide as the head: flush sides
  const r = layerOutfit(f);
  assert.ok(r.conflicts >= 2 && r.left === 0, JSON.stringify(r));
});

test('a head as wide as the torso is settled for the nod that brings it flush with it', () => {
  const f = makeFigure({ name: 'wide', scale: 1, leg: { size: [.25, .8, .25], faces: { all: '#555555' } }, torso: { size: [.6, .7, .3], waist: .3, faces: { all: '#666666' } },
    arm: { size: [.22, .7, .22], shoulderY: .6, faces: { all: '#777777' } }, head: { size: [.6, .5, .5], faces: { all: '#888888' } } });
  poseFigure(f, { yaw: 0, headPitch: .45 });
  const before = layerConflicts(f).length;
  layerOutfitPosed(f, q => poseFigure(f, { yaw: 0, ...q }));
  poseFigure(f, { yaw: 0, headPitch: .45 });
  assert.ok(before > 0, 'the nod brings the head flush with the torso (the case under test)');
  assert.equal(layerConflicts(f).length, 0, `${before} flush faces when it nodded, before`);
});

test('a prop hidden when the figure is dressed is layered too, and a piece over the body never ties with it', () => {
  const f = figure();
  const g = new THREE.Group(); g.visible = false; f.handL.add(g);                // a shield, put away until the fight
  part(g, [.5, .06, .8], [0, 0, 0], '#5a3c22'); part(g, [.5, .06, .06], [0, 0, .37], '#888888'); // planks and a rim in one plane
  assert.ok(layerConflicts(f, { includeHidden: true }).length > 0);
  layerOutfit(f, { includeHidden: true });
  assert.equal(layerConflicts(f, { includeHidden: true }).length, 0);
  // a pose that lays a flat piece against the chest: drawn over the body, it does not tie with it
  const plate = part(f.chest, [.6, .3, .02], [0, .3, -.14], '#cccccc');       // its front flush with the chest's front
  assert.ok(layerConflicts(f).some(k => k.a === plate || k.b === plate));
  offsetOverBody(f);
  assert.ok(!layerConflicts(f).some(k => k.a === plate || k.b === plate));
});

test('the game player model wears its outer skin layer clear of the body (no flicker)', async () => {
  const { createPlayerModel } = await import('../src/playerModel.js');
  const model = createPlayerModel({ followEquippedSkin: false });
  const left = layerConflicts(model);
  assert.equal(left.length, 0, left.map(k => `${k.a.name || k.a.parent?.name} / ${k.b.name || k.b.parent?.name} gap ${k.gap.toFixed(4)}`).join('\n'));
});

test('in the films nothing changes size: a flush piece is drawn a depth-offset step over the piece beneath', () => {
  const f = figure();
  const g = new THREE.Group(); f.handL.add(g);
  // a shield: six planks side by side and a rim across their ends in one plane
  const planks = [0, 1, 2, 3, 4, 5].map(i => part(g, [.08, .06, .84], [-.21 + i * .085, 0, 0], '#5a3c22'));
  const rim = part(g, [.52, .06, .06], [0, 0, .39], '#888888');
  const sizes = () => [...planks, rim].map(m => m.scale.toArray().join());
  const before = sizes();
  offsetOverBody(f);
  const r = layerOutfit(f, { grow: false });
  assert.ok(r.conflicts > 0 && r.left === 0, JSON.stringify(r));
  assert.deepEqual(sizes(), before, 'no piece grew');
  const off = m => m.userData.depthStep ?? 0;
  assert.ok(off(rim) < off(planks[0]), `rim ${off(rim)} over the planks ${off(planks[0])}`);
});

test('a pair a few mm apart stays settled when a squash brings it closer than the check allows', () => {
  const f = figure();
  // a hood's side panel and its corner post on the head, their outer faces 4 mm apart (2 cm deep each, so they overlap)
  const panel = part(f.head, [.06, .5, .4], [-.27, .25, .05], '#334455');
  const post = part(f.head, [.068, .46, .06], [-.27, .25, -.13], '#556677'); // over the panel's front edge
  offsetOverBody(f);
  assert.equal(layerConflicts(f).filter(k => [k.a, k.b].includes(panel) && [k.a, k.b].includes(post)).length, 0, '4 mm: not flagged yet');
  layerOutfit(f, { grow: false });
  f.head.scale.set(.4, 1, 1); f.updateMatrixWorld(true);      // squashed: 4 mm become 1.6 mm
  const left = layerConflicts(f).filter(k => [k.a, k.b].includes(panel) && [k.a, k.b].includes(post));
  assert.equal(left.length, 0, left.map(k => `gap ${(k.gap * 1000).toFixed(1)} mm`).join(', '));
  const off = m => m.userData.depthStep ?? 0;
  assert.ok(off(post) < off(panel), 'the post, further out, is drawn over the panel');
});

test('flush faces of one plain colour are not a flicker (either wins, the picture is the same); of two colours they are', () => {
  const f = figure();
  // a hood's back panel and its top, one cloth: their side faces lie in one plane
  const back = part(f.head, [.58, .6, .06], [0, .3, .28], '#3a5a2a'), top = part(f.head, [.58, .1, .58], [0, .62, 0], '#3a5a2a');
  const pairOf = (x, y) => layerConflicts(f).filter(k => [k.a, k.b].includes(x) && [k.a, k.b].includes(y));
  assert.equal(pairOf(back, top).length, 0);
  const trim = part(f.head, [.58, .1, .1], [0, .3, .3], '#d0c8b0');  // a fur trim of another colour, flush with the back's sides
  assert.ok(pairOf(back, trim).length > 0);
});

test('pieces sharing one material each draw at their own depth step, and the material is left as it was', () => {
  const f = figure();
  const mat = new THREE.MeshStandardMaterial({ color: '#734827' });           // a shield's planks share their material
  const outer = new THREE.Mesh(new THREE.BoxGeometry(.1, .1, .1), mat), inner = new THREE.Mesh(new THREE.BoxGeometry(.1, .1, .1), mat);
  f.handL.add(outer); f.chest.add(inner);
  offsetOverBody(f);
  const draw = m => { m.onBeforeRender(null, null, null, m.geometry, mat, null); const units = mat.polygonOffset ? mat.polygonOffsetUnits : 0; m.onAfterRender(null, null, null, m.geometry, mat, null); return units; };
  assert.ok(draw(outer) < draw(inner) && draw(inner) < 0, `the hand's piece ${draw(outer)} over the chest's ${draw(inner)}, both over the body`);
  assert.equal(mat.polygonOffset, false, 'the shared material is unchanged between draws');
  // a shadow pass draws the mesh with another material: that one is not offset
  const depthMat = new THREE.MeshDepthMaterial();
  outer.onBeforeRender(null, null, null, outer.geometry, depthMat, null); assert.equal(depthMat.polygonOffset, false); outer.onAfterRender(null, null, null, outer.geometry, depthMat, null);
});

test('three pieces each flush over the next in a ring all draw at different steps, a few steps deep', () => {
  const f = figure();
  const [A, B, C] = ['#aa3333', '#33aa33', '#3333aa'].map((c, i) => part(f.head, [.1, .1, .1], [i * .2, .3, 0], c));
  offsetOverBody(f);
  const box = { h: [.05, .05, .05] }, k = (a, b) => ({ a, b, gap: .001, boxA: box, boxB: box }); // gap > 0: b is the outer one
  // tilted panels: B over A, C over B and A over C, all found in one pose or over several
  resolveLayers(f, [k(A, B), k(B, C)], { grow: false });
  resolveLayers(f, [k(C, A)], { grow: false });
  const st = [A, B, C].map(m => m.userData.depthStep);
  assert.equal(new Set(st).size, 3, `steps ${st}`);
  assert.ok(Math.min(...st) >= A.userData.depthBase - 3, `no deeper than the ring needs: ${st}`);
});

test('legs that only meet in a stride are ordered the frame they meet, before it is drawn', () => {
  // a horse's two near legs on their own pivots, one behind the other, the same coat on two textures
  const root = new THREE.Group(), front = new THREE.Group(), hind = new THREE.Group(); root.add(front, hind);
  front.position.set(0, 1, -.6); hind.position.set(0, 1, .6);
  const coat = c => new THREE.MeshStandardMaterial({ color: c });
  const legF = new THREE.Mesh(new THREE.BoxGeometry(.2, .9, .2), coat('#6b4a2b')), legH = new THREE.Mesh(new THREE.BoxGeometry(.2, .9, .2), coat('#5a3c22'));
  legF.position.y = -.45; legH.position.y = -.45; front.add(legF); hind.add(legH);
  assert.equal(watchLayers(root), 0, 'standing: apart');
  // the gallop swings the front leg back and the hind leg forward until they cross, side by side in one plane
  front.position.z = -.05; hind.position.z = .05; front.rotation.x = .3; hind.rotation.x = .3;
  assert.ok(layerConflicts(root).length > 0, 'crossing, they are flush (the case under test)');
  assert.ok(watchLayers(root) > 0);
  assert.equal(layerConflicts(root).length, 0, 'ordered before the frame is drawn');
  front.rotation.x = .35; root.updateMatrixWorld(true);
  watchLayers(root); assert.equal(layerConflicts(root).length, 0, 'and it stays ordered');
});

test('a shield made anew with as many pieces as the old one is settled again', () => {
  const f = figure();
  const shieldOf = () => { const g = new THREE.Group(); part(g, [.5, .06, .8], [0, 0, 0], '#5a3c22'); part(g, [.5, .06, .06], [0, 0, .37], '#888888'); return g; };
  let s = shieldOf(); f.handL.add(s);
  watchLayers(f); assert.equal(layerConflicts(f).length, 0);
  f.handL.remove(s); s = shieldOf(); f.handL.add(s);                     // the scene arms him again
  assert.ok(layerConflicts(f).length > 0, 'the new shield is flush inside (the case under test)');
  watchLayers(f); assert.equal(layerConflicts(f).length, 0);
});

test('a depth step pulls by the face slope too, so flush faces hold at grazing angles', async () => {
  // Units alone separate two flush faces seen head-on but not at a grazing angle: the CHARACTER skill test's crown band,
  // flush with the side of the head, striped at 0:28 with one unit a step and was clean with 0.25 of the slope a step
  // (measured on that frame). Two pieces a step apart must differ in factor as well as in units while they draw.
  const { setDepthStep } = await import('../src/outfitLayers.js');
  const seen = [];
  for (const step of [-7, -8]) {
    const mat = new THREE.MeshBasicMaterial(), mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat);
    setDepthStep(mesh, step);
    mesh.onBeforeRender(null, null, null, mesh.geometry, mat, null);
    seen.push([mat.polygonOffset, mat.polygonOffsetFactor, mat.polygonOffsetUnits]);
    mesh.onAfterRender(null, null, null, mesh.geometry, mat, null);
    assert.equal(mat.polygonOffset, false, 'the material is as it was once the mesh has drawn');
  }
  const [[on7, f7, u7], [on8, f8, u8]] = seen;
  assert.ok(on7 && on8);
  assert.ok(f8 < f7 - .2, `the deeper step pulls by more of the slope (${f7} vs ${f8})`);
  assert.ok(u8 < u7, 'and by more units');
  assert.ok(f8 > -4, `but not by a large factor (${f8}): large factors pull pieces through what is in front`);
});

test('a figure whose matrices the film has just made is watched on them, not made again ({ fresh: true })', () => {
  // the two legs of the stride test above: crossing, they are flush and must be ordered before the frame is drawn
  const build = () => {
    const root = new THREE.Group(), front = new THREE.Group(), hind = new THREE.Group(); root.add(front, hind);
    front.position.set(0, 1, -.6); hind.position.set(0, 1, .6);
    const coat = c => new THREE.MeshStandardMaterial({ color: c });
    const legF = new THREE.Mesh(new THREE.BoxGeometry(.2, .9, .2), coat('#6b4a2b')), legH = new THREE.Mesh(new THREE.BoxGeometry(.2, .9, .2), coat('#5a3c22'));
    legF.position.y = -.45; legH.position.y = -.45; front.add(legF); hind.add(legH);
    return { root, front, hind, legF, legH };
  };
  const cross = s => { s.front.position.z = -.05; s.hind.position.z = .05; s.front.rotation.x = .3; s.hind.rotation.x = .3; };
  // the film's settle: the pose, then the figure's matrices, then the watch told they are fresh: the same as the plain watch
  const a = build(), b = build();
  assert.equal(watchLayers(a.root), 0); a.root.updateMatrixWorld(true); assert.equal(watchLayers(b.root, { fresh: true }), 0, 'standing: apart');
  cross(a); cross(b); b.root.updateMatrixWorld(true);
  const plain = watchLayers(a.root), fresh = watchLayers(b.root, { fresh: true });
  assert.ok(plain > 0 && fresh === plain, `the crossing legs settled: ${plain} plain, ${fresh} fresh`);
  assert.equal(layerConflicts(b.root).length, 0, 'ordered before the frame is drawn');
  assert.equal(a.legF.userData.depthStep - a.legH.userData.depthStep, b.legF.userData.depthStep - b.legH.userData.depthStep, 'the same order');
  // fresh means the watch reads the matrices as the caller left them: a pose not yet made into matrices is not seen
  const c = build(); c.root.updateMatrixWorld(true); watchLayers(c.root, { fresh: true }); cross(c);
  assert.equal(watchLayers(c.root, { fresh: true }), 0, 'the crossing pose, its matrices not made: not seen (the caller makes them first)');
  assert.ok(watchLayers(c.root) > 0, 'and the plain watch makes them and sees it');
});

test('the quick watch settles the same pairs, the same way, as the plain one, pose after pose ({ fresh, quick })', () => {
  // two figures built alike, dressed with plates on the chest, the arms, the forearms, the hands and the legs (pieces on
  // different bones at the same depth: the risk pieces the watch tests every frame), then posed alike through poses that
  // swing the arms across the body; one watched plainly, the other as the films do it fast
  const dressed = () => {
    const f = figure();
    for (const [bone, n] of [['chest', 6], ['armL', 3], ['armR', 3], ['foreL', 3], ['foreR', 3], ['handL', 1], ['handR', 1], ['shinL', 2], ['shinR', 2], ['head', 2]]) {
      for (let i = 0; i < n; i++) part(f[bone], [.16, .1, .04], [((i % 3) - 1) * .07, -.1 - Math.floor(i / 3) * .12, .13], i % 2 ? '#8a8e94' : '#6a4826');
    }
    return f;
  };
  const A = dressed(), B = dressed();
  let rnd = 7; const r = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647);
  let settledA = 0, settledB = 0;
  for (let k = 0; k < 80; k++) {
    const q = { y: 0, phase: r() * 6, stride: r() * .5, armL: [r() * 2.6 - .4, r() * 1.6 - .8], armR: [r() * 2.6 - .4, r() * 1.6 - .8], elbowL: r() * 2, elbowR: r() * 2, twist: r() * .8 - .4, headYaw: r() - .5 };
    poseFigure(A, q); poseFigure(B, q);
    A.updateMatrixWorld(true); settledA += watchLayers(A);
    B.updateMatrixWorld(true); settledB += watchLayers(B, { fresh: true, quick: true });
    const steps = f => { const s = []; f.traverse(o => { if (o.isMesh) s.push(o.userData.depthStep ?? null); }); return s.join(','); };
    assert.equal(steps(B), steps(A), `pose ${k}: the same depth steps`);
  }
  assert.ok(settledA > 0, `the poses bring pieces on two bones flush (the case under test): ${settledA} pairs settled`);
  assert.equal(settledB, settledA, 'the same number of pairs settled');
});

// Flat parts (the user, 2026-12-03, of the giant frog on episode 1's cast page: "the frog's feet has clear flickering
// issue. We see similar issues in many other mobs and characters before"). A part with no thickness lying in the
// ground's plane fights the ground for the depth test, and a box of no thickness built by three's BoxGeometry is lit
// as its underside (both its faces turned to the negative side).
import { flatFindings } from '../src/outfitLayers.js';
import { buildVanillaModel } from '../src/mobVisuals/vanillaModel.js';
import { FROG_MODEL } from '../src/frogBehavior.js';

test('a flat box as three builds it, lying on the ground, is found: lit as its underside and in the ground\'s plane', () => {
  const root = new THREE.Group(); root.add(new THREE.Mesh(new THREE.BoxGeometry(.5, 0, .5), new THREE.MeshLambertMaterial()));
  assert.deepEqual(flatFindings(root).map(f => f.kind).sort(), ['flat-dark', 'flat-ground']);
  // two centimetres up, it no longer lies in the ground's plane (only the dark top is left)
  root.children[0].position.y = .02;
  assert.deepEqual(flatFindings(root).map(f => f.kind), ['flat-dark']);
});

test('the vanilla builder\'s flat feet face up, stand vanilla\'s 0.375 mm over the ground and win the depth test', () => {
  const { group, cubes } = buildVanillaModel(FROG_MODEL, { material: new THREE.MeshLambertMaterial() });
  group.updateMatrixWorld(true);
  const foot = cubes.left_foot[0], up = new THREE.Vector3(0, 1, 0);
  // the face lit from above (+y, BoxGeometry's third face) carries an upward normal: the sun lights it
  const n = foot.geometry.attributes.normal, top = new THREE.Vector3(n.getX(8), n.getY(8), n.getZ(8)).transformDirection(foot.matrixWorld);
  assert.ok(top.dot(up) > .99, `the foot's top faces ${top.toArray().map(v => v.toFixed(2))}`);
  // vanilla's renderer draws the model 1.501 blocks above its root's 24 texels (translate(0, -1.501, 0)); FrogModel's
  // foot lies 0.01 texels under its pivot, which is on the ground: 1.501 - (24 + 0.01) / 16 = 0.000375 blocks up
  const y = new THREE.Box3().setFromObject(foot).min.y;
  assert.ok(Math.abs(y - .000375) < 1e-6, `the foot lies ${(y * 1000).toFixed(3)} mm over the ground`);
  assert.ok(foot.userData.depthStep < 0, 'the foot is drawn a depth step over what it lies on');
  assert.deepEqual(flatFindings(group), []);
});
