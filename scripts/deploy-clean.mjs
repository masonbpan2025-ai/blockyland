#!/usr/bin/env node
// Deploy the site from a clean checkout of the pushed commit: never from the working folder, which holds other agents'
// uncommitted work, run logs, recordings and gigabytes of film media. `npm run deploy:cloudflare` runs this.
//
//   1. HEAD must be pushed (on a remote branch): what is live is always something in git.
//   2. A temporary worktree of HEAD, with node_modules linked in (a junction on Windows).
//   3. There: the preflight checks, the share server worker deployed, the site built.
//   4. The built site checked by scripts/checkLargeFiles.mjs --dir dist: no videos, audio, logs or film media, no file
//      over 6 MB, under 60 MB in all. Refused: nothing is uploaded.
//   5. Cloudflare Pages deploy, labelled with the commit.
//   6. The worktree removed: the junction first, so `git worktree remove` cannot follow it into the shared node_modules.
//
//   node scripts/deploy-clean.mjs             deploy
//   node scripts/deploy-clean.mjs --dry-run   everything but the two deploys (build and check only)
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, lstatSync, realpathSync, rmdirSync, unlinkSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dryRun = process.argv.includes('--dry-run');
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const fail = (msg) => { console.error(`deploy-clean: ${msg}`); process.exit(1); };

/**
 * Run a command in `cwd`, its output shown; stop the deploy when it fails.
 *
 * Nothing reads input: a deploy runs as a detached job (AGENTS.md), whose console is hidden, so a question asked
 * there is never answered. It was: an unpinned `npx wrangler` found a newer Wrangler than its cache held and waited
 * for ever on "Need to install the following packages ... Ok to proceed? (y)". With stdin closed, a tool that would
 * ask fails (or takes its non-interactive path) instead of hanging.
 */
function run(label, cmd, args, cwd) {
  console.log(`\n== ${label}`);
  const r = spawnSync(cmd, args, { cwd, stdio: ['ignore', 'inherit', 'inherit'], shell: process.platform === 'win32' });
  if (r.status !== 0) throw new Error(`${label} failed (exit ${r.status})`);
}

/** Remove a junction or symlink itself, never what it points to. */
function removeLink(path) {
  if (!lstatSync(path, { throwIfNoEntry: false })) return;
  try { unlinkSync(path); } catch { rmdirSync(path); } // a Windows junction is removed as an (empty-looking) folder
}

const sha = git('rev-parse', 'HEAD'), short = sha.slice(0, 7);
const message = git('log', '-1', '--format=%s');
if (!git('branch', '-r', '--contains', sha)) fail(`HEAD (${short}) is not pushed. Push it first: what goes live must be in git.`);

// A short path: a checkout under a long folder fails on Windows ("Could not reset index file").
// Its full name: Windows shortens a user folder with a space in it (such as NAMEOF~1), and Vite refuses to serve pages from that.
const wt = join(realpathSync.native(tmpdir()), `bldeploy-${short}`);
if (existsSync(wt)) fail(`${wt} already exists (an earlier deploy did not finish?). Remove it: delete ${join(wt, 'node_modules')} (the link only), then git worktree remove --force ${wt}`);
const sharedModules = join(root, 'node_modules');
if (!existsSync(join(sharedModules, 'vite'))) fail('node_modules is missing: run npm install first.');
// Wrangler is a pinned devDependency and both deploys use that copy (`npx --no`, the share script's bare `wrangler`):
// never a download, never a prompt. Checked here so a missing copy stops the deploy before anything is built.
if (!existsSync(join(sharedModules, 'wrangler'))) fail('Wrangler is not installed (a devDependency): run npm install first.');

console.log(`Deploying ${short} "${message}" from a clean checkout${dryRun ? ' (dry run: no deploy)' : ''}.`);
git('worktree', 'add', '--detach', wt, sha);
let failed = null;
try {
  symlinkSync(sharedModules, join(wt, 'node_modules'), 'junction');
  run('Preflight', 'node', ['scripts/preflight.mjs', '--skip-build'], wt);
  if (!dryRun) run('Share server worker', 'npm', ['run', 'deploy:cloudflare:share'], wt);
  run('Build', 'npm', ['run', 'build'], wt);
  run('Large-file check of the built site', 'node', ['scripts/checkLargeFiles.mjs', '--dir', 'dist'], wt);
  if (!dryRun) {
    // `--no`: the installed Wrangler or a failure, never a download or a question. `--`: every argument after it is
    // Wrangler's (npx keeps some flags, such as --version, for itself).
    run('Cloudflare Pages', 'npx', ['--no', '--', 'wrangler', 'pages', 'deploy', 'dist', '--project-name', 'blockyland', '--branch', 'main',
      '--commit-hash', sha, '--commit-message', `"${message.replace(/[^\w .,:;()'-]/g, '').slice(0, 200)}"`, '--commit-dirty=false'], wt);
  }
} catch (err) {
  failed = err;
} finally {
  removeLink(join(wt, 'node_modules'));
  try { git('worktree', 'remove', '--force', wt); } catch (err) { console.error(`deploy-clean: could not remove ${wt}: ${err.message}`); }
  if (!existsSync(join(sharedModules, 'vite'))) console.error('deploy-clean: WARNING: the shared node_modules is damaged; run npm install.');
}
if (failed) fail(`${failed.message}. Nothing more was deployed.`);
console.log(dryRun ? `\nDry run done: ${short} builds and passes every check.` : `\nDeployed ${short}.`);
