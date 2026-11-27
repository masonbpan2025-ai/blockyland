// Run one heavy film job (anything that loads a film page in a headless browser: a check, a probe, a review video, a
// Theater build) in a machine-wide slot, so several agents working on skills at once do not run the machine out of
// memory (16 GB; each job takes 1.5-3 GB). One job at a time: with two, free memory fell to 1.1 GB (2026-11-25).
//   node film/scripts/heavy.mjs node film/scripts/probe-film.mjs skilltest-x.html "" 1,2,3 outDir
// It waits (and says so) while every slot is held or less than BLOCKYLAND_HEAVY_MIN_GB (default 3) is free, then runs
// the command and exits with its code. Slots: BLOCKYLAND_HEAVY_SLOTS (default 1). A slot whose holder died is taken over.
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const cmd = process.argv.slice(2);
if (!cmd.length) { console.error('usage: node film/scripts/heavy.mjs <command> [args...]'); process.exit(2); }
const SLOTS = +(process.env.BLOCKYLAND_HEAVY_SLOTS || 1);
const MIN_GB = +(process.env.BLOCKYLAND_HEAVY_MIN_GB || 3);
const dir = path.join(os.tmpdir(), 'blockyland-heavy-slots');
mkdirSync(dir, { recursive: true });

const alive = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
function take() {
  for (let i = 0; i < SLOTS; i++) {
    const slot = path.join(dir, `slot-${i}`);
    if (existsSync(slot)) {
      let pid = NaN;
      try { pid = +readFileSync(path.join(slot, 'pid'), 'utf8'); } catch { /* being written */ }
      if (pid && !alive(pid)) rmSync(slot, { recursive: true, force: true });
      else continue;
    }
    try { mkdirSync(slot); } catch { continue; }           // mkdir is atomic: only one process gets the slot
    writeFileSync(path.join(slot, 'pid'), String(process.pid));
    writeFileSync(path.join(slot, 'cmd'), cmd.join(' '));
    return slot;
  }
  return null;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

// First come, first served: every waiter holds a ticket named by its arrival time, and only the oldest live ticket may
// take a slot. Without it a chain of jobs run back to back kept the slot for half an hour while others polled.
const qdir = path.join(dir, 'queue');
mkdirSync(qdir, { recursive: true });
const ticket = path.join(qdir, `${String(Date.now()).padStart(15, '0')}-${process.pid}`);
writeFileSync(ticket, cmd.join(' '));
const dropTicket = () => { try { rmSync(ticket, { force: true }); } catch { /* gone */ } };
function ahead() {                                           // live tickets older than mine
  let n = 0;
  for (const name of readdirSync(qdir).sort()) {
    if (path.join(qdir, name) === ticket) return n;
    const pid = +name.split('-')[1];
    if (pid && alive(pid)) n++;
    else try { rmSync(path.join(qdir, name), { force: true }); } catch { /* someone else removed it */ }
  }
  return n;
}

let slot = null, said = 0;
const t0 = Date.now();
for (;;) {
  const freeGb = os.freemem() / 2 ** 30, before = ahead();
  // Memory can stay low for reasons that are not ours; after 10 minutes at the head of the queue, 1.5 GB is enough.
  const need = before === 0 && Date.now() - t0 > 600000 ? Math.min(MIN_GB, 1.5) : MIN_GB;
  if (before === 0 && freeGb >= need && (slot = take())) break;
  if (Date.now() - said > 60000) {
    console.log(`[heavy] waiting: ${before ? `${before} ahead in the queue` : freeGb < need ? `${freeGb.toFixed(1)} GB free (< ${need})` : `all ${SLOTS} slots held`}`);
    said = Date.now();
  }
  await sleep(4000 + Math.random() * 3000);
}
dropTicket();
const release = () => { dropTicket(); if (slot) { rmSync(slot, { recursive: true, force: true }); slot = null; } };
process.on('exit', release);
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { release(); process.exit(130); });

const child = spawn(cmd[0], cmd.slice(1), { stdio: 'inherit', shell: false });
child.on('error', e => { console.error(`[heavy] ${e.message}`); release(); process.exit(127); });
child.on('exit', code => { release(); process.exit(code ?? 1); });
