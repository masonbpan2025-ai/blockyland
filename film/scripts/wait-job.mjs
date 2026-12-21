#!/usr/bin/env node
// Wait for a detached job (a page load through heavy.mjs, a render, a sound export) in ONE tool call instead of reading
// its log again and again (film/README.md, "Keeping a clip's token cost down"). Each read of a log is a whole agent call:
// on clips 4-6 of Ashes of the Oath (2026-12-04), waits and log reads were 12-13% of an agent's cost, 3-6 cents a call.
//
// It returns as soon as the log shows the job is done or has failed, or when --max seconds have passed: 170 s, and never
// more. Claude Code moves a shell call still running after 180 s into the background, and the agent then spends another
// call reading its output (69 waits of 270 s were cut that way on clips 4-6). 170 s is also well under the 5-minute life
// of an agent's prompt cache, so the next call does not write the whole context again. Call it again while it says
// "RUNNING". Give the shell call a timeout of 200000 ms (the Bash and PowerShell tools stop a call after 120 s by default).
//
//   node film/scripts/wait-job.mjs --log=<file> [--done=<regex>] [--fail=<regex>] [--pid=<n>] [--max=170] [--tail=12]
//
//   --done   a line that means finished (default: "ALL DONE" or "JOB DONE": end a job script with  say "ALL DONE")
//   --fail   a line that means failed (default: a step's "(exit N)" with N > 0, "FAILED", "Traceback"). The job
//            scripts' convention is one line a step:  say "build: done (exit $?)"
//   --pid    also finished when this process has exited
//   --since  only lines after this byte offset count (the previous call prints it as "next --since=")
// Exit codes: 0 done, 1 failed, 2 still running (call again), 3 no log yet.
import fs from 'node:fs';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const log = arg('log');
if (!log) { console.error('usage: wait-job.mjs --log=<file> [--done=<regex>] [--fail=<regex>] [--pid=<n>] [--max=170] [--tail=12] [--since=<bytes>]'); process.exit(2); }
const done = new RegExp(arg('done', 'ALL DONE|JOB DONE'));
const fail = new RegExp(arg('fail', '\\(exit [1-9][0-9]*\\)|FAILED|Traceback'));
const pid = Number(arg('pid', 0)), max = Math.min(Number(arg('max', 170)), 170) * 1000, tail = Number(arg('tail', 12));
let since = Number(arg('since', 0));
const t0 = Date.now();

const alive = p => { try { process.kill(p, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const read = () => {
  if (!fs.existsSync(log)) return null;
  const buf = fs.readFileSync(log); const text = buf.subarray(Math.min(since, buf.length)).toString('utf8');
  return { size: buf.length, lines: text.split(/\r?\n/).filter(Boolean) };
};
const report = (state, r, code) => {
  const secs = Math.round((Date.now() - t0) / 1000);
  console.log(`${state} after ${secs} s waiting (${log}); next --since=${r ? r.size : since}`);
  if (r) console.log(r.lines.slice(-tail).join('\n'));
  process.exit(code);
};

for (;;) {
  const r = read();
  if (r) {
    if (r.lines.some(l => fail.test(l))) report('FAILED', r, 1);
    if (r.lines.some(l => done.test(l))) report('DONE', r, 0);
    if (pid && !alive(pid)) report('EXITED (no done line)', r, 0);
  }
  if (Date.now() - t0 >= max) report(r ? 'RUNNING' : 'NO LOG YET', r, r ? 2 : 3);
  await new Promise(res => setTimeout(res, 3000));
}
