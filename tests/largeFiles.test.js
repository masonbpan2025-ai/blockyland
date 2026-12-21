// No large files or run output are committed, pushed or deployed (scripts/checkLargeFiles.mjs; docs/SHIPPING.md,
// "Commit, push and deploy"): videos, audio, run logs, recordings, game replays, archives, the run and film-media folders, and
// any file over the limit are refused at the commit, at the push and before the site is uploaded.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findProblems, filesAt, filesInDir, COMMIT_FILE_LIMIT, DEPLOY_FILE_LIMIT, DEPLOY_TOTAL_LIMIT } from '../scripts/checkLargeFiles.mjs';

const MB = 1024 * 1024;
const small = (path) => ({ path, size: 2048 });

test('source, assets and the page pass', () => {
  assert.deepEqual(findProblems([small('src/main.js'), small('movies.html'), small('public/assets/blocks/dirt.png'), { path: 'public/datapacks/vanilla-1.21.4.json', size: 1.07 * MB }]), []);
});

test('videos, audio, logs, replays and archives are refused wherever they are, in any case', () => {
  const refused = ['public/arena.mp4', 'films/cut.WEBM', 'voice/line01.wav', 'music/theme.mp3', 'scripts/antigravity-bedwars.out.log',
    'scripts/bot.pid', 'recs/game.mcpr', 'backup.zip'];
  const problems = findProblems(refused.map(small));
  assert.equal(problems.length, refused.length, problems.join('\n'));
  assert.match(problems[0], /^public\/arena\.mp4: a video file/);
  assert.match(problems[2], /an audio file/);
  assert.match(problems[4], /a log or run state file/);
});

test('run and film-media folders are refused even for small text files', () => {
  for (const path of ['agentArena/runs/five-bots/summary.json', 'agentArena/workspace/Opus/notes.md', 'replication/runs/r1/state.json',
    'recordings/hz.meta.json', 'outputs/arena-5v5/frame.png', 'public/cinema-arena-duel/five-bots/recording.json', 'public/movies/poster.jpg']) {
    assert.equal(findProblems([small(path)]).length, 1, path);
  }
  // The film code is source, and is fine.
  assert.deepEqual(findProblems([small('src/cinema/arenaDuelFilm.js'), small('src/cinema/movieCatalog.js')]), []);
});

test('a file over the commit limit is refused; the deploy has its own limits and a total', () => {
  assert.match(findProblems([{ path: 'src/huge.js', size: 3 * MB }])[0], /3\.0 MB, over the 2 MB limit/);
  assert.equal(COMMIT_FILE_LIMIT, 2 * MB);
  const site = { fileLimit: DEPLOY_FILE_LIMIT, totalLimit: DEPLOY_TOTAL_LIMIT };
  assert.deepEqual(findProblems([{ path: 'assets/terrainWorker.js', size: 3.8 * MB }], site), [], 'the biggest bundle fits');
  const many = Array.from({ length: 13 }, (_, i) => ({ path: `assets/chunk${i}.js`, size: 5 * MB }));
  assert.match(findProblems(many, site).at(-1), /^in all 65\.0 MB, over the 60 MB limit/);
});

test('a built site with film media in it is refused', () => {
  const dir = mkdtempSync(join(tmpdir(), 'largefiles-'));
  try {
    mkdirSync(join(dir, 'assets')); mkdirSync(join(dir, 'cinema-arena-duel'));
    writeFileSync(join(dir, 'index.html'), '<!doctype html>');
    writeFileSync(join(dir, 'assets', 'game.js'), 'x');
    writeFileSync(join(dir, 'cinema-arena-duel', 'recording.json'), '{}');
    const files = filesInDir(dir);
    assert.deepEqual(files.map((f) => f.path).sort(), ['assets/game.js', 'cinema-arena-duel/recording.json', 'index.html']);
    assert.deepEqual(findProblems(files).map((p) => p.split(':')[0]), ['cinema-arena-duel/recording.json']);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('everything committed today passes', () => {
  const files = filesAt('HEAD');
  assert.ok(files.length > 1000);
  assert.deepEqual(findProblems(files), []);
});
