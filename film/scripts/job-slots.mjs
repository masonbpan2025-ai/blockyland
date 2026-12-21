// Machine-wide job slots: at most a few heavy film jobs at once on this machine, whoever starts them (any agent, any
// Claude session, a person). The user, 2026-12-19, after the machine hung twice in one day: "last time the machine
// got stuck seems to be because too many jobs are running at the same time. Investigate the reason and queue some
// jobs to avoid too many jobs running at the same time".
//
// What was found (2026-12-19; outputs/.job-slots/INVESTIGATION.md): the machine has 15.7 GB of memory, 4 cores and an
// integrated GPU. It hung at 09:20 and at about 12:46, both times while many page jobs ran together. At 12:45:35-37
// one builder started seven Theater page jobs in the same two seconds, on top of two critics' frame jobs, three
// builders' builds, two Gemini critics and the episode 4 session's own jobs. On 12-18 and 12-19 Windows also logged
// "low virtual memory" five times, each time with one node.exe holding 39-43 GB.
//
// How it works. A job takes a slot of its kind before it starts its heavy work, and gives it back when its process
// exits (even on a crash: a slot whose process is gone is taken back by the next job that looks). The kinds:
//   page   a browser page (a Theater bundle drawn, probed, exported, scouted, checked or rendered): FILM_PAGE_SLOTS, 2
//   build  a Theater build (vite): FILM_BUILD_SLOTS, 2
// Two page jobs at once already run about 4 times slower each on this GPU (memory theater-load-speed), so more than two
// gains nothing and risks the machine. Waiters are served first come, first served. A job that holds a slot passes
// FILM_SLOT_HELD to its children, so a child never waits on its own parent's slot.
//
// Jobs are still STARTED at once, detached (AGENTS.md): the waiting happens here, inside the job, and its log says so
// ("[slots] waiting for a page slot ..."). Never kill a job because it waits: it starts when a slot frees.
// Status:  node film/scripts/job-slots.mjs          (who holds each slot, who waits)
// Use:     import { takeSlot } from './job-slots.mjs'; await takeSlot('page', 'theater-samples clip13');
//          node film/scripts/job-slots.mjs --run=page -- <command...>   (any other command, queued as one job)
import { closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, unlinkSync, writeSync, appendFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const SLOT_DIR = process.env.FILM_SLOT_DIR || path.join(ROOT, 'outputs', '.job-slots');
const LIMITS = { page: +(process.env.FILM_PAGE_SLOTS || 2), build: +(process.env.FILM_BUILD_SLOTS || 2) };
const POLL_MS = 2000;
const stamp = () => new Date().toTimeString().slice(0, 8);
const log = line => { try { mkdirSync(SLOT_DIR, { recursive: true }); appendFileSync(path.join(SLOT_DIR, 'queue.log'), `[${new Date().toISOString()}] ${line}\n`); } catch { /* the log is a courtesy */ } };

function alive(pid) {
  if (!pid) return false;
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; }
}
function readJson(file) { try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return null; } }
const MAX_AGE_MS = 12 * 3600 * 1000;   // a slot held 12 h is stale whatever its pid says (Windows reuses pids)
/** True when the file belongs to a live job; a dead or stale one is removed. */
function removeIfDead(file) {
  const j = readJson(file);
  if (!j) return false;                                       // written this instant, or unreadable: not counted
  const age = Date.now() - Date.parse(j.took || j.since || 0);
  if (alive(j.pid) && !(age > MAX_AGE_MS)) return true;
  try { unlinkSync(file); log(`freed ${path.basename(file)} (pid ${j.pid} ${alive(j.pid) ? "held it over 12 h" : "gone"}: ${j.label})`); } catch { /* someone else did */ }
  return false;
}

/** Who holds and who waits, per kind. */
export function slotStatus() {
  mkdirSync(SLOT_DIR, { recursive: true });
  const out = {};
  for (const kind of Object.keys(LIMITS)) {
    const held = [], waiting = [];
    for (const f of readdirSync(SLOT_DIR)) {
      const file = path.join(SLOT_DIR, f);
      if (f.startsWith(`${kind}-slot-`) && f.endsWith('.lock') && removeIfDead(file)) held.push({ slot: f, ...readJson(file) });
      if (f.startsWith(`${kind}-wait-`) && removeIfDead(file)) waiting.push({ ticket: f, ...readJson(file) });
    }
    waiting.sort((a, b) => a.ticket.localeCompare(b.ticket));
    out[kind] = { limit: LIMITS[kind], held, waiting };
  }
  return out;
}

/**
 * Wait for a slot of `kind`, take it, and hold it until this process exits. Returns at once when a parent already
 * holds one (FILM_SLOT_HELD) or when FILM_SLOTS=off.
 */
export async function takeSlot(kind = 'page', label = path.basename(process.argv[1] || 'job')) {
  if (process.env.FILM_SLOTS === 'off' || process.env.FILM_SLOT_HELD) return null;
  const limit = LIMITS[kind];
  if (!limit) throw new Error(`job-slots: no kind ${kind}`);
  mkdirSync(SLOT_DIR, { recursive: true });
  const me = { pid: process.pid, label, kind, since: new Date().toISOString(), cwd: process.cwd() };
  const ticket = path.join(SLOT_DIR, `${kind}-wait-${String(Date.now()).padStart(15, '0')}-${process.pid}.json`);
  const fd0 = openSync(ticket, 'wx'); writeSync(fd0, JSON.stringify(me)); closeSync(fd0);
  const dropTicket = () => { try { unlinkSync(ticket); } catch { /* gone */ } };
  process.once('exit', dropTicket);
  let told = 0, said = 0;
  for (;;) {
    const st = slotStatus()[kind];
    const free = limit - st.held.length;
    const ahead = st.waiting.findIndex(w => w.pid === process.pid);
    if (free > 0 && ahead >= 0 && ahead < free) {
      for (let n = 0; n < limit; n++) {
        const lock = path.join(SLOT_DIR, `${kind}-slot-${n}.lock`);
        if (existsSync(lock) && removeIfDead(lock)) continue;
        let fd;
        try { fd = openSync(lock, 'wx'); } catch { continue; }       // taken this instant by another
        writeSync(fd, JSON.stringify({ ...me, took: new Date().toISOString() })); closeSync(fd);
        dropTicket();
        const free_ = () => { try { const j = readJson(lock); if (!j || j.pid === process.pid) unlinkSync(lock); } catch { /* gone */ } };
        process.once('exit', free_);
        for (const sig of ['SIGINT', 'SIGTERM', 'SIGBREAK', 'SIGHUP']) process.once(sig, () => { free_(); process.exit(130); });
        process.env.FILM_SLOT_HELD = kind;                               // children run in this slot
        const waited = told ? ` after ${Math.round((Date.now() - told) / 1000)} s` : '';
        console.log(`[${stamp()}] [slots] took ${kind} slot ${n + 1}/${limit}${waited}: ${label}`);
        log(`took ${kind}-${n} pid ${process.pid}${waited}: ${label}`);
        return { kind, slot: n, release: free_ };
      }
    }
    if (!said || Date.now() - said >= 60000) {                     // say so at once, then once a minute
      if (!told) { told = Date.now(); log(`waits ${kind} pid ${process.pid}, ${Math.max(0, ahead)} ahead: ${label}`); }
      said = Date.now();
      const busy = st.held.map(h => `${h.label} (pid ${h.pid})`).join("; ");
      console.log(`[${stamp()}] [slots] waiting for a ${kind} slot (${st.held.length}/${limit} busy: ${busy}; ${Math.max(0, ahead)} ahead): ${label}`);
    }
    await new Promise(r => setTimeout(r, POLL_MS));
  }
}

// ------------------------------------------------------------------------------------------- the command line
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const run = process.argv.find(a => a.startsWith('--run='))?.slice(6);
  const dash = process.argv.indexOf('--');
  if (run && dash > 0) {
    const cmd = process.argv.slice(dash + 1);
    await takeSlot(run, cmd.join(' ').slice(0, 120));
    const child = spawn(cmd[0], cmd.slice(1), { stdio: 'inherit', shell: process.platform === 'win32' });
    child.on('exit', code => process.exit(code ?? 1));
  } else {
    const st = slotStatus();
    for (const [kind, s] of Object.entries(st)) {
      console.log(`${kind}: ${s.held.length}/${s.limit} busy, ${s.waiting.length} waiting`);
      for (const h of s.held) console.log(`  holds  pid ${h.pid}  since ${h.took}  ${h.label}`);
      for (const w of s.waiting) console.log(`  waits  pid ${w.pid}  since ${w.since}  ${w.label}`);
    }
  }
}
