// Which segments of a film render (scripts/render-film.mjs) can be kept, and which must be rendered again.
//
// A film is encoded in short segments (10 s by default). A manifest beside them records the version of the film's
// sources they were rendered from. When the sources change, every frame might have changed, so all segments are
// rendered again -- unless the render names what changed: --redo=<from>-<to>[,<from>-<to>...] (seconds of the film,
// or m:ss) re-renders only the segments those times touch and keeps the rest from the earlier cut. --redo=none keeps
// every segment and only remixes the soundtrack (a change to narration or music alone).
//
// When the film's length changed, every frame after the change has moved, so everything from the first named time to
// the end is rendered again -- unless it changed by a whole number of segments (10 s, 20 s...): then the segments
// after the last named time are the old ones, renumbered (`renames`: new name -> old name).

/** "90-120", "1:30-2:00,4:05", "none" -> [[from, to], ...] in seconds; [] for none; null when not given. */
export function parseRedo(value) {
  if (value === undefined || value === null) return null;
  if (value === '' || value === 'none') return [];
  const sec = (s) => {
    const t = s.trim().split(':').reduce((acc, p) => acc * 60 + Number(p), 0);
    if (!Number.isFinite(t) || s.trim() === '') throw new Error(`--redo: "${s}" is not a time (seconds, or m:ss)`);
    return t;
  };
  return value.split(',').map((range) => {
    const [a, b = a, extra] = range.split('-');
    if (extra !== undefined) throw new Error(`--redo: "${range}" is not a range (from-to)`);
    const from = sec(a), to = sec(b);
    if (to < from) throw new Error(`--redo: "${range}" ends before it starts`);
    return [from, to];
  });
}

/** The segments of a render: consecutive runs of `size` frames from frame `first`, `frames` in all. */
export function segmentGrid(first, frames, size) {
  return Array.from({ length: Math.ceil(frames / size) }, (_, i) => {
    const start = first + i * size;
    return { start, count: Math.min(size, frames - i * size), name: `seg-${String(start).padStart(6, '0')}.mp4` };
  });
}

/**
 * Decide which segments to keep.
 * @param {object} p
 * @param {{start:number,count:number,name:string}[]} p.segments  this render's grid (segmentGrid)
 * @param {object|null} p.manifest  the earlier render's manifest ({ key, sources, frames, segments: { name: count } }),
 *   null when there is none or it belongs to other settings (another start, segment size or frame rate)
 * @param {string} p.sources  the fingerprint of the film's sources now
 * @param {number} p.frames  the frames of this render
 * @param {number} p.fps
 * @param {[number,number][]|null} p.redo  parseRedo's result
 * @param {boolean} [p.fresh]  --fresh: render everything
 * @returns {{ keep: Set<string>, renames: Map<string,string>, reason: string }}  the names of the segments to keep (as
 *   named in this render), the kept ones that must first be renamed from their old name, and why
 */
export function planSegments({ segments, manifest, sources, frames, fps, redo, fresh = false }) {
  const none = { keep: new Set() };
  if (fresh) return { ...none, reason: '--fresh: rendering every segment.' };
  if (!manifest) return { ...none, reason: redo ? 'No earlier render to keep segments from: rendering every segment.' : '' };
  const done = (s) => manifest.segments?.[s.name] === s.count;
  const sameCut = manifest.sources === sources && manifest.frames === frames;
  if (!redo) {
    if (sameCut) return { keep: new Set(segments.filter(done).map((s) => s.name)), reason: '' };
    return { ...none, reason: 'The film changed since its segments were rendered: rendering every segment. Pass --redo=<from>-<to> (seconds) naming what you changed to re-render only that part, or --redo=none for a change to the sound alone.' };
  }
  const moved = manifest.frames !== frames;
  if (moved && !redo.length) throw new Error(`The film's length changed (${manifest.frames} frames, now ${frames}), so its later frames moved: name where it changed with --redo=<from>-<to>.`);
  const ranges = redo.map(([a, b]) => [Math.round(a * fps), Math.round(b * fps)]);
  const firstChange = Math.min(...ranges.map((r) => r[0]));
  const touched = (s) => ranges.some(([a, b]) => s.start <= b && s.start + s.count > a);
  // after a change of length, every frame from the first change on has moved
  const stale = (s) => touched(s) || (moved && s.start + s.count > firstChange);
  const keep = new Set(segments.filter((s) => done(s) && !stale(s)).map((s) => s.name));
  const renames = new Map();
  if (!moved) return { keep, renames, reason: '' };
  // ...unless it moved by whole segments: then the frames after the last change are the old ones, renumbered, and their
  // segments are kept under their new names (the old segment of the same frames, `shift` frames away)
  const shift = frames - manifest.frames, size = segments[1] ? segments[1].start - segments[0].start : segments[0]?.count;
  const lastChange = Math.max(...ranges.map((r) => r[1]));
  if (size && shift % size === 0) {
    const named = new Map(Object.entries(manifest.segments ?? {}));
    for (const s of segments) {
      if (s.start <= lastChange || touched(s)) continue;
      const old = `seg-${String(s.start - shift).padStart(6, '0')}.mp4`;
      if (named.get(old) === s.count) { renames.set(s.name, old); keep.add(s.name); }
    }
  }
  const secs = (f) => (f / fps).toFixed(1);
  const reason = renames.size
    ? `The film is ${secs(Math.abs(shift))} s ${shift < 0 ? 'shorter' : 'longer'}, a whole number of segments: the ${renames.size} segments after ${secs(lastChange)} s are kept, moved ${secs(Math.abs(shift))} s ${shift < 0 ? 'earlier' : 'later'}.`
    : `The film's length changed: re-rendering everything from ${secs(firstChange)} s on (it changed by ${secs(Math.abs(shift))} s; a change by a whole number of segments, ${secs(size)} s each, keeps the segments after it).`;
  return { keep, renames, reason };
}

/**
 * Renders made before the manifest kept their segments in segments-<fingerprint>, one folder per version of the film.
 * Adopt the newest such folder of a finished film, so a film rendered then can be re-rendered in part now.
 * `framesIn(file)` counts a segment's frames. Returns the manifest for the adopted folder, or null (nothing usable).
 * The folder's fingerprint covered the same sources as today's, so when it matches `oldFingerprint(size)` the
 * segments belong to the film as it is now; otherwise they are an earlier cut, kept only for a render with --redo.
 */
export async function adoptOldSegments({ output, segDir, key, fingerprint, oldFingerprint, framesIn }) {
  const { readdir, stat, rename, rm, writeFile } = await import('node:fs/promises');
  const { join } = await import('node:path');
  const dirs = [];
  for (const d of await readdir(output)) if (d.startsWith('segments-')) dirs.push({ d, t: (await stat(join(output, d))).mtimeMs });
  if (!dirs.length) return null;
  dirs.sort((a, b) => b.t - a.t);
  const dir = join(output, dirs[0].d), files = (await readdir(dir)).filter((f) => /^seg-\d{6}\.mp4$/.test(f)).sort();
  const starts = files.map((f) => Number(f.slice(4, 10)));
  const size = starts[1] - starts[0];
  let manifest = null;
  if (files.length >= 2 && starts.every((s, i) => s === i * size)) {
    const counts = [];
    for (const f of files) counts.push(await framesIn(join(dir, f)));
    // a finished render: every segment full but the last
    if (counts.every((c, i) => (i < counts.length - 1 ? c === size : c > 0 && c <= size))) {
      const frames = counts.reduce((a, b) => a + b, 0);
      manifest = { key, size, sources: dirs[0].d === `segments-${oldFingerprint(size, frames)}` ? fingerprint : 'earlier', frames, segments: Object.fromEntries(files.map((f, i) => [f, counts[i]])) };
      await rename(dir, segDir);
      await writeFile(join(segDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
    }
  }
  for (const { d } of dirs) await rm(join(output, d), { recursive: true, force: true });
  return manifest;
}
