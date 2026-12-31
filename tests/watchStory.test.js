// The one-page story player's server (film/scripts/watch-story.mjs), on three small made-up clips.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { BRIDGE, clipsOf, hostOf, install, page, portOf, watchStory } from '../film/scripts/watch-story.mjs';

function story() {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'watch-story-'));
  for (const n of [10, 2, 0]) { const d = path.join(dir, `theater${n}`); mkdirSync(path.join(d, 'assets'), { recursive: true }); writeFileSync(path.join(d, 'index.html'), `<html><head><title>Part ${n} · A Story, clip ${n}</title></head><body></body></html>`); writeFileSync(path.join(d, 'soundtrack.mp3'), '0123456789'); writeFileSync(path.join(d, 'assets', 'film-Ab3dEf9_.js'), '1'); }
  mkdirSync(path.join(dir, 'theater3')); mkdirSync(path.join(dir, 'theater4-old')); writeFileSync(path.join(dir, 'secret.txt'), 'no'); return dir;
}
const get = (host, port, url, headers = {}) => new Promise((ok, no) => http.get({ host, port, path: url, headers }, r => { let b = ''; r.on('data', d => { b += d; }); r.on('end', () => ok({ status: r.statusCode, headers: r.headers, body: b })); }).on('error', no));

test('the clips come in story order, only the built ones, by their own names', () => {
  const dir = story(); try { assert.deepEqual(clipsOf(dir).map(c => [c.n, c.title]), [[0, 'Part 0'], [2, 'Part 2'], [10, 'Part 10']]); } finally { rmSync(dir, { recursive: true }); }
});

test('a clip put in between two others (12b) plays between them, at an address of its own', async () => {
  const dir = story(); for (const n of ['10b', '10c', 11]) { mkdirSync(path.join(dir, `theater${n}`)); writeFileSync(path.join(dir, `theater${n}`, 'index.html'), `<head><title>Part ${n} · A Story, clip ${n}</title></head>`); }
  try { const clips = clipsOf(dir); assert.deepEqual(clips.map(c => c.n), [0, 2, 10, '10b', '10c', 11]); assert.equal(clips[3].title, 'Part 10b'); assert.equal(new Set(clips.map(c => hostOf(c.n))).size, 6); assert.equal(hostOf('10b'), '127.0.3.11'); assert.ok(page(clips, 1, { start: '10b' }).includes(', "10b");</script>')); } finally { rmSync(dir, { recursive: true }); }
});

test('every clip has an address of its own on this machine, and a folder keeps its port', () => {
  assert.equal(new Set([0, 1, 2, 30].map(hostOf)).size, 4); assert.ok([0, 249].every(n => /^127\.0\.1\.(\d+)$/.test(hostOf(n)) && +hostOf(n).split('.')[3] < 255));
  assert.equal(portOf('a/b'), portOf(path.resolve('a/b'))); assert.ok(portOf('x') >= 4200 && portOf('x') < 4900);
});

test('a clip is served with the bridge in its page, its sound in parts, and nothing outside its folder', async () => {
  const dir = story(), port = 4950 + process.pid % 50, s = await watchStory(dir, { port });
  try {
    const top = await get('127.0.0.1', port, '/'); assert.equal(top.status, 200); assert.ok(top.body.includes(`http://${hostOf(10)}:${port}/`));
    const clip = await get(hostOf(2), port, '/'); assert.ok(clip.body.includes('Part 2') && clip.body.includes(BRIDGE));
    const part = await get(hostOf(2), port, '/soundtrack.mp3', { range: 'bytes=2-4' }); assert.deepEqual([part.status, part.body, part.headers['content-range']], [206, '234', 'bytes 2-4/10']);
    const tail = await get(hostOf(2), port, '/soundtrack.mp3', { range: 'bytes=-3' }); assert.equal(tail.body, '789'); assert.equal((await get(hostOf(2), port, '/soundtrack.mp3', { range: 'bytes=99-' })).status, 416);
    const js = await get(hostOf(2), port, '/assets/film-Ab3dEf9_.js'); assert.match(js.headers['cache-control'], /immutable/);
    const mp3 = await get(hostOf(2), port, '/soundtrack.mp3'); assert.equal(mp3.headers['cache-control'], 'no-cache'); assert.equal((await get(hostOf(2), port, '/soundtrack.mp3', { 'if-none-match': mp3.headers.etag })).status, 304);
    for (const u of ['/../secret.txt', '/..%2fsecret.txt', '/..%2ftheater0/index.html', '/missing.js']) assert.equal((await get(hostOf(2), port, u)).status, 404, u);
  } finally { s.close(); rmSync(dir, { recursive: true }); }
});

test('a clip built while the story is open is there when the page is loaded again', async () => {
  const dir = story(), port = 4900 + process.pid % 50, s = await watchStory(dir, { port });
  try {
    assert.ok(!(await get('127.0.0.1', port, '/')).body.includes('Part 5')); mkdirSync(path.join(dir, 'theater5')); writeFileSync(path.join(dir, 'theater5', 'index.html'), '<head><title>Part 5 · A Story, clip 5</title></head>');
    assert.ok((await get('127.0.0.1', port, '/')).body.includes('Part 5')); assert.equal((await get(hostOf(5), port, '/')).status, 200);
  } finally { s.close(); rmSync(dir, { recursive: true }); }
});

test('the double-click file is written once and starts this script on its own folder', () => {
  const dir = story(); try { assert.equal(install(dir), true); assert.equal(install(dir), false); const t = readFileSync(path.join(dir, 'watch-story.cmd'), 'utf8'); assert.match(t, /cd \/d "%~dp0"\r\nnode ".*watch-story\.mjs" \./); } finally { rmSync(dir, { recursive: true }); }
});

test('a title cannot break out of the page\'s script', () => { assert.ok(!page([{ n: 1, title: '</script><b>' }], 1).includes('</script><b>')); });

test('the page guards against a lost graphics card: the guard\'s text is in the bridge, whole and by itself', () => {
  assert.ok(BRIDGE.includes('webglcontextlost') && !/\bimport\b|\bexport\b/.test(BRIDGE)); new Function(BRIDGE.replace(/^<script>|<\/script>$/g, '')); // (it parses)
});
