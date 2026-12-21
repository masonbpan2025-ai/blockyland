// A deploy never stops to ask a question.
//
// `npm run deploy:cloudflare` runs as a detached job (AGENTS.md), in a console nobody sees. On 2026-12-13 it hung there
// for good: both deploy steps ran an unpinned `npx wrangler`, npm had a newer Wrangler than npx's cache held, and npx
// waited on "Need to install the following packages: wrangler@4.173.1  Ok to proceed? (y)". These checks keep the three
// parts of the fix in place: Wrangler pinned as a devDependency (so the deploy uses the installed copy and downloads
// nothing), every Wrangler call refusing to download (`npx --no`, or the bare command `npm run` finds in
// node_modules/.bin), and the deploy's steps run with no input to wait on.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const lock = JSON.parse(readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'));
const deploy = readFileSync(new URL('../scripts/deploy-clean.mjs', import.meta.url), 'utf8').replace(/\r\n/g, '\n');

test('Wrangler is a devDependency pinned to one exact version, the one the lockfile installs', () => {
  const pinned = pkg.devDependencies?.wrangler;
  assert.match(pinned ?? '', /^\d+\.\d+\.\d+$/, 'an exact version, not a range: a range lets a new release change the deploy');
  assert.equal(lock.packages?.['']?.devDependencies?.wrangler, pinned, 'package-lock.json agrees with package.json');
  assert.equal(lock.packages?.['node_modules/wrangler']?.version, pinned, 'and installs that version');
});

test('no package script can download Wrangler, or anything else, through npx', () => {
  for (const [name, script] of Object.entries(pkg.scripts ?? {})) {
    if (!/\bnpx\b/.test(script)) continue;
    assert.match(script, /\bnpx\s+--no\b/, `"${name}" runs npx without --no: it would ask to install a package it lacks`);
  }
  assert.match(pkg.scripts['deploy:cloudflare:share'], /^wrangler deploy\b/, 'the share worker deploys with the installed Wrangler');
});

test('the clean deploy runs the installed Wrangler, and checks it is there before building anything', () => {
  const npxCalls = [...deploy.matchAll(/run\([^,]+,\s*'npx',\s*\[([^\]]*)/g)].map(m => m[1]);
  assert.ok(npxCalls.length > 0, 'deploy-clean.mjs deploys Pages through npx');
  for (const args of npxCalls) {
    assert.match(args, /^\s*'--no',/, `npx without --no: [${args.slice(0, 60)}...]`);
    assert.match(args, /^\s*'--no',\s*'--',/, 'and `--` before the command, so all its flags reach it (npx keeps --version)');
  }
  const check = deploy.indexOf("join(sharedModules, 'wrangler')");
  assert.ok(check > 0 && check < deploy.indexOf("git('worktree', 'add'"), 'a missing Wrangler stops the deploy before its checkout');
});

test('the clean deploy gives its steps no input, so none can wait on a hidden console', () => {
  const run = deploy.slice(deploy.indexOf('function run('), deploy.indexOf('\n}\n', deploy.indexOf('function run(')));
  assert.match(run, /stdio:\s*\[\s*'ignore',\s*'inherit',\s*'inherit'\s*\]/, "stdin is 'ignore', output still shown");
});
