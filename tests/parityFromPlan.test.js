// film/scripts/parity-from-plan.mjs: which copied shot is compared with which test scene, at which times, and which
// test frame stands for a time. A shot naming several scenes is compared with its most specific move (a CUT key before
// an id, a move before a lens); the film and the test are sampled at the same fractions of the shot and of the scene.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pairsFor, primaryRef, nearestFrame, sharpen } from '../film/scripts/parity-from-plan.mjs';

const ref = (test, ids, key = null) => ({ test, ids, key });

test('the scene a copied shot is compared with: a key before an id, a move before a lens, then the shortest', () => {
  const s = { refs: [ref('CAMERA_SHOTS', ['S15']), ref('BODY_ACTING', ['S11'])], spans: [{ from: 29.7, to: 30.77 }, { from: 33.1, to: 36.1 }] };
  assert.equal(primaryRef(s).r.test, 'BODY_ACTING');
  const k = { refs: [ref('HORSE_RIDING', ['S8']), ref('HORSE_RIDING', ['S8'], 'struck4')], spans: [{ from: 40.07, to: 46.33 }, { from: 44.03, to: 45.13 }] };
  assert.equal(primaryRef(k).r.key, 'struck4');
  const n = { refs: [ref('ARM_ACTING', ['G6', 'G7']), ref('ARM_ACTING', ['G7'])], spans: [{ from: 14, to: 18.8 }, { from: 15.75, to: 18.8 }] };
  assert.deepEqual(primaryRef(n).r.ids, ['G7']);
  assert.equal(primaryRef({ refs: [ref('ARM_ACTING', ['S5'])], spans: [null] }), null);
});

test('pairs: only copies with a scene, the same fractions of the shot and of the scene', () => {
  const shots = [
    { name: 'boom', at: 0, end: 2.5, kind: 'copy', refs: [ref('DRUMMING', ['S14'])], spans: [{ from: 34.2, to: 37.3 }] },
    { name: 'hl1', at: 2.5, end: 4, kind: 'lens', refs: [ref('CAMERA_SHOTS', ['S1'])], spans: [{ from: 0, to: 2.6 }] },
    { name: 'slam', at: 4, end: 5, kind: 'invented', refs: [], spans: [] },
    { name: 'gift', at: 5, end: 7, kind: 'copy', refs: [ref('ARM_ACTING', ['S5'])], spans: [null] },
  ];
  const p = pairsFor(shots, { fracs: [0, .5, 1] });
  assert.deepEqual(p.map(x => x.shot), ['boom']);
  assert.deepEqual(p[0].film, [0, 1.25, 2.5]);
  assert.deepEqual(p[0].test, [34.2, 35.75, 37.3]);
  assert.deepEqual(pairsFor(shots, { kinds: ['copy', 'lens'], fracs: [.5] }).map(x => [x.shot, x.film[0], x.test[0]]), [['boom', 1.25, 35.75], ['hl1', 3.25, 1.3]]);
  assert.deepEqual(pairsFor(shots, { only: ['hl1'] }), []);
});

test('a shot named as one of the test\'s moves, inside the scene the mark names, is compared with that move', () => {
  const menu = { tests: { ARCHERY: { scenes: [['S3', 11.53, 14.93]], cut: [{ id: 'rank', at: 11.53 }, { id: 'order', at: 13.53 }, { id: 'sky', at: 14.93 }, { id: 'rain', at: 15.63 }, { id: 'take', at: 0 }], shots: [], to: 31 } } };
  assert.equal(sharpen('rank', ref('ARCHERY', ['S3']), menu).key, 'rank');
  assert.equal(sharpen('rank', ref('ARCHERY', ['S3']), menu).own, true);
  assert.equal(sharpen('take', ref('ARCHERY', ['S3']), menu).key, null);   // a move outside S3: the mark stands
  assert.equal(sharpen('boom', ref('ARCHERY', ['S3']), menu).key, null);
  assert.equal(sharpen('rank', ref('ARCHERY', ['S3'], 'order'), menu).key, 'order');   // a key the plan wrote wins
});

test('the test frame nearest a time, from t<ms>.jpg names', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'parity-'));
  try {
    for (const ms of [44000, 44033, 44067, 45133]) writeFileSync(path.join(dir, `t${String(ms).padStart(6, '0')}.jpg`), '');
    writeFileSync(path.join(dir, 'notes.txt'), '');
    assert.equal(path.basename(nearestFrame(dir, 44.06).file), 't044067.jpg');
    assert.equal(nearestFrame(dir, 45.2).t, 45.133);
    assert.equal(nearestFrame(path.join(dir, 'none'), 1), null);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
