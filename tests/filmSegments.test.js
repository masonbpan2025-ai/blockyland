// Partial film re-renders (scripts/filmSegments.mjs, used by scripts/render-film.mjs --redo).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseRedo, segmentGrid, planSegments, adoptOldSegments } from '../scripts/filmSegments.mjs';

// a 60 s film at 30 fps in 10 s segments: 6 segments of 300 frames, starting at frames 0, 300, ... 1500
const FPS = 30, FRAMES = 1800;
const grid = segmentGrid(0, FRAMES, 300);
const allDone = (frames = FRAMES) => ({ key: 'k', sources: 'v1', frames, segments: Object.fromEntries(grid.map((s) => [s.name, s.count])) });
const kept = (plan) => grid.filter((s) => plan.keep.has(s.name)).map((s) => s.start / FPS);

describe('--redo times', () => {
  it('reads seconds, m:ss, lists, single times and none', () => {
    assert.deepEqual(parseRedo('90-120'), [[90, 120]]);
    assert.deepEqual(parseRedo('1:30-2:00,4:05'), [[90, 120], [245, 245]]);
    assert.deepEqual(parseRedo('none'), []);
    assert.equal(parseRedo(undefined), null);
  });
  it('refuses a range that ends before it starts, or is not a time', () => {
    assert.throws(() => parseRedo('30-10'), /ends before/);
    assert.throws(() => parseRedo('abc'), /not a time/);
  });
});

describe('segment grid', () => {
  it('covers every frame once, the last segment short', () => {
    const g = segmentGrid(60, 700, 300); // a clip from 2 s: frames 60..759
    assert.deepEqual(g.map((s) => [s.start, s.count]), [[60, 300], [360, 300], [660, 100]]);
  });
});

describe('which segments a render keeps', () => {
  const base = { segments: grid, frames: FRAMES, fps: FPS, redo: null };

  it('resumes an unchanged film, keeping the finished segments', () => {
    const manifest = allDone(); delete manifest.segments[grid[4].name];
    assert.deepEqual(kept(planSegments({ ...base, manifest, sources: 'v1' })), [0, 10, 20, 30, 50]);
  });

  it('renders everything when the film changed and nothing says where', () => {
    const plan = planSegments({ ...base, manifest: allDone(), sources: 'v2' });
    assert.deepEqual(kept(plan), []);
    assert.match(plan.reason, /--redo/);
  });

  it('re-renders only the segments a changed scene touches', () => {
    // a scene from 25 s to 32 s touches the segments at 20 s and 30 s
    const plan = planSegments({ ...base, manifest: allDone(), sources: 'v2', redo: [[25, 32]] });
    assert.deepEqual(kept(plan), [0, 10, 40, 50]);
  });

  it('keeps every segment for a change to the sound alone', () => {
    assert.deepEqual(kept(planSegments({ ...base, manifest: allDone(), sources: 'v2', redo: [] })), [0, 10, 20, 30, 40, 50]);
  });

  it('re-renders from the change to the end when the film got longer or shorter', () => {
    // the film was 53 s (1590 frames); a scene at 15-18 s grew by 7 s, moving everything after it
    const plan = planSegments({ ...base, manifest: allDone(1590), sources: 'v2', redo: [[15, 18]] });
    assert.deepEqual(kept(plan), [0]);
    assert.equal(plan.renames.size, 0);
    assert.throws(() => planSegments({ ...base, manifest: allDone(1590), sources: 'v2', redo: [] }), /length changed/);
  });

  it('keeps the later segments, renumbered, when the film changed by a whole segment', () => {
    // the film was 70 s (7 segments); its opening, 0-17 s, was cut by exactly 10 s. The new frames from 20 s on are the
    // old frames from 30 s on: new segment 20-30 s is old 30-40 s, and so on to the end
    const old = { key: 'k', sources: 'v1', frames: 2100, segments: Object.fromEntries(segmentGrid(0, 2100, 300).map((s) => [s.name, s.count])) };
    const plan = planSegments({ ...base, manifest: old, sources: 'v2', redo: [[0, 17]] });
    assert.deepEqual(kept(plan), [20, 30, 40, 50], 'the opening (0-20 s) is rendered again');
    assert.equal(plan.renames.get('seg-000600.mp4'), 'seg-000900.mp4');
    assert.equal(plan.renames.get('seg-001500.mp4'), 'seg-001800.mp4');
    // and the other way: a 10 s scene added at 15 s moves the rest 10 s later
    const longer = planSegments({ ...base, manifest: allDone(1500), sources: 'v2', redo: [[15, 28]] });
    assert.deepEqual(kept(longer), [0, 30, 40, 50]);
    assert.equal(longer.renames.get('seg-000900.mp4'), 'seg-000600.mp4');
  });
  it('a renumbered segment must hold as many frames as its new slot', () => {
    // a 65 s film (last segment 150 frames) cut by 10 s: the old last segment fits the new last slot only if equal
    const old = { key: 'k', sources: 'v1', frames: 1950, segments: Object.fromEntries(segmentGrid(0, 1950, 300).map((s) => [s.name, s.count])) };
    const plan = planSegments({ segments: segmentGrid(0, 1650, 300), fps: FPS, frames: 1650, manifest: old, sources: 'v2', redo: [[0, 5]] });
    assert.equal(plan.renames.get('seg-001500.mp4'), 'seg-001800.mp4');
    assert.ok(plan.keep.has('seg-001500.mp4'));
  });

  it('renders everything with --fresh, or with no earlier render', () => {
    assert.deepEqual(kept(planSegments({ ...base, manifest: allDone(), sources: 'v1', fresh: true })), []);
    assert.deepEqual(kept(planSegments({ ...base, manifest: null, sources: 'v1', redo: [[0, 5]] })), []);
  });
});

describe('segments of a render made before the manifest', () => {
  // an old render: three segments of 1200 frames and a last one of 500 (4100 frames)
  const oldRender = (counts) => {
    const out = mkdtempSync(join(tmpdir(), 'filmseg-')), dir = join(out, 'segments-abc123');
    mkdirSync(dir);
    counts.forEach((c, i) => writeFileSync(join(dir, `seg-${String(i * 1200).padStart(6, '0')}.mp4`), String(c)));
    writeFileSync(join(dir, 'segments.txt'), '');
    return out;
  };
  const framesIn = async (file) => Number((await import('node:fs')).readFileSync(file, 'utf8'));
  const adopt = (out, oldFingerprint = () => 'other') => adoptOldSegments({ output: out, segDir: join(out, 'segments'), key: 'k', fingerprint: 'now', oldFingerprint, framesIn });

  it('keeps a finished render as an earlier cut, or as the current one when its fingerprint matches', async () => {
    let out = oldRender([1200, 1200, 1200, 500]);
    const m = await adopt(out);
    assert.equal(m.size, 1200); assert.equal(m.frames, 4100); assert.equal(m.sources, 'earlier');
    assert.deepEqual(Object.values(m.segments), [1200, 1200, 1200, 500]);
    assert.ok(existsSync(join(out, 'segments', 'manifest.json')));
    assert.deepEqual(readdirSync(out), ['segments']);
    rmSync(out, { recursive: true });
    out = oldRender([1200, 1200, 1200, 500]);
    assert.equal((await adopt(out, () => 'abc123')).sources, 'now');
    rmSync(out, { recursive: true });
  });

  it('drops a render that stopped partway', async () => {
    const out = oldRender([1200, 700, 1200]);
    assert.equal(await adopt(out), null);
    assert.deepEqual(readdirSync(out), []);
    rmSync(out, { recursive: true });
  });
});
