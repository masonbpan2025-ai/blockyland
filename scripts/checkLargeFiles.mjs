// Keep large files and run output out of commits, pushes and deploys: videos, audio, run logs, recordings, game
// replays, archives, the Agent Arena's and the replication's run folders, rendered films and their media. The films
// themselves are hosted on YouTube; the Films page (movies.html) only links them.
//
// One rule, checked at three points:
//   node scripts/checkLargeFiles.mjs --staged     the pre-commit hook (.githooks/pre-commit): the files being committed
//   node scripts/checkLargeFiles.mjs --pre-push   the pre-push hook (.githooks/pre-push): every file the pushed
//                                                 commits add or change (git gives the refs on stdin)
//   node scripts/checkLargeFiles.mjs --dir dist   scripts/deploy-clean.mjs: the built site, before it is uploaded
//   node scripts/checkLargeFiles.mjs              every file committed at HEAD
// Exits 1 and names each file and why when anything is refused. See AGENTS.md, "Commit, push and deploy".
import { execFileSync } from 'node:child_process';
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const MB = 1024 * 1024;

/** No committed file is larger than this; the largest source file today is about 1.1 MB. */
export const COMMIT_FILE_LIMIT = 2 * MB;
/** The built site: no file larger than this (the biggest JS bundle is about 4 MB), and no more than this in all. */
export const DEPLOY_FILE_LIMIT = 6 * MB;
export const DEPLOY_TOTAL_LIMIT = 60 * MB;

/** Kinds of file that are never committed or deployed, by extension. */
export const FORBIDDEN_EXTENSIONS = Object.freeze({
  video: ['.mp4', '.webm', '.mov', '.mkv', '.avi', '.m4v', '.flv', '.mpg', '.mpeg'],
  audio: ['.wav', '.mp3', '.ogg', '.flac', '.aac', '.m4a', '.opus'],
  'log or run state': ['.log', '.pid'],
  'game replay': ['.mcpr', '.tmcpr'],
  archive: ['.zip', '.7z', '.rar', '.tar', '.gz', '.tgz'],
});
/** Folders of run output, recordings and film media (repo-relative, or relative to the built site). */
export const FORBIDDEN_FOLDERS = Object.freeze([
  'recordings/', 'outputs/', 'test-results/', 'agentArena/runs/', 'agentArena/workspace/', 'replication/runs/',
  'public/movies/', 'public/cinema-', 'movies/', 'cinema-', 'tmp-ws-gate/', '.horizon-cache/', '.local/',
]);
/**
 * Deliberate exceptions, by path: a file named here may be committed although a rule above refuses it. Add one only
 * when the user has asked for that file to be in git, and say why next to it.
 */
export const ALLOWED = Object.freeze(new Set([]));

/**
 * The files a rule refuses. `files`: [{ path, size }] with posix paths; `fileLimit` and `totalLimit` in bytes
 * (totalLimit: null for no total).
 * @returns {string[]} one line per refused file (and one for the total), empty when all is well
 */
export function findProblems(files, { fileLimit = COMMIT_FILE_LIMIT, totalLimit = null } = {}) {
  const problems = [];
  let total = 0;
  for (const { path, size } of files) {
    total += size ?? 0;
    if (ALLOWED.has(path)) continue;
    const lower = path.toLowerCase();
    const kind = Object.entries(FORBIDDEN_EXTENSIONS).find(([, exts]) => exts.some((e) => lower.endsWith(e)))?.[0];
    const folder = FORBIDDEN_FOLDERS.find((f) => lower.startsWith(f.toLowerCase()));
    if (kind) problems.push(`${path}: ${/^[aeiou]/.test(kind) ? 'an' : 'a'} ${kind} file (${lower.slice(lower.lastIndexOf('.'))})`);
    else if (folder) problems.push(`${path}: in ${folder.endsWith('/') ? folder : `${folder}*`}, run output or film media`);
    else if (size > fileLimit) problems.push(`${path}: ${(size / MB).toFixed(1)} MB, over the ${(fileLimit / MB).toFixed(0)} MB limit`);
  }
  if (totalLimit !== null && total > totalLimit) problems.push(`in all ${(total / MB).toFixed(1)} MB, over the ${(totalLimit / MB).toFixed(0)} MB limit`);
  return problems;
}

const git = (args, input) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * MB, input }).trim();
const lines = (s) => s.split('\n').map((l) => l.trim()).filter(Boolean);
/** The size of `path` in a commit (`rev`) or, with rev '', in the index. */
const sizeAt = (rev, path) => Number(git(['cat-file', '-s', `${rev}:${path}`]));

/** The files being committed: added or changed in the index. */
export function stagedFiles() {
  return lines(git(['diff', '--cached', '--name-only', '--diff-filter=AMR'])).map((path) => ({ path, size: sizeAt('', path) }));
}

/** Every file committed at `rev`. */
export function filesAt(rev = 'HEAD') {
  return lines(git(['ls-tree', '-r', '-l', '--full-tree', rev])).map((l) => {
    const [meta, path] = l.split('\t');
    return { path, size: Number(meta.split(/\s+/)[3]) || 0 };
  });
}

/**
 * The files the commits of a push add or change. `refs`: the pre-push hook's stdin, lines of
 * "<local ref> <local sha> <remote ref> <remote sha>". Commits the remote already has are not checked again.
 */
export function pushedFiles(refs) {
  const seen = new Map();
  for (const line of lines(refs)) {
    const [, local] = line.split(/\s+/);
    if (!local || /^0+$/.test(local)) continue; // a deleted branch pushes no files
    for (const commit of lines(git(['rev-list', local, '--not', '--remotes']))) {
      for (const path of lines(git(['diff-tree', '-r', '--root', '--no-commit-id', '--name-only', '--diff-filter=AMR', commit]))) {
        if (!seen.has(path)) seen.set(path, { path, size: sizeAt(commit, path) });
      }
    }
  }
  return [...seen.values()];
}

/** Every file in a folder (the built site), with paths relative to it. */
export function filesInDir(dir) {
  const out = [];
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const full = join(d, e.name);
      if (e.isDirectory()) walk(full);
      else out.push({ path: relative(dir, full).split('\\').join('/'), size: statSync(full).size });
    }
  };
  walk(dir);
  return out;
}

// --- command line ----------------------------------------------------------------------------------------------------
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  let what, files, limits = {};
  if (args[0] === '--staged') { what = 'the commit'; files = stagedFiles(); }
  else if (args[0] === '--pre-push') { what = 'the push'; files = pushedFiles(readFileSync(0, 'utf8')); }
  else if (args[0] === '--dir') {
    const dir = args[1] ?? 'dist';
    what = `the site to deploy (${dir})`; files = filesInDir(join(process.cwd(), dir));
    limits = { fileLimit: DEPLOY_FILE_LIMIT, totalLimit: DEPLOY_TOTAL_LIMIT };
  } else { what = 'HEAD'; files = filesAt('HEAD'); }
  const problems = findProblems(files, limits);
  if (problems.length) {
    console.error(`Refused: ${problems.length} file(s) in ${what} must not be committed, pushed or deployed:`);
    for (const p of problems) console.error(`  ${p}`);
    console.error('Videos go to YouTube, and run logs, recordings and film media stay on disk (AGENTS.md, "Commit, push and deploy").');
    console.error(args[0] === '--staged' ? 'Unstage them: git restore --staged <file>' : '');
    process.exit(1);
  }
  console.log(`Large-file check: ${files.length} file(s) in ${what}, none refused.`);
}
