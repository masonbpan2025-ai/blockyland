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
//   page   a browser page (a Theater bundle drawn, probed, exported, scouted, checked or rendered): FILM_PAGE_SLOTS, 3
//   build  a Theater build (vite): FILM_BUILD_SLOTS, 2
// Three pages since 2026-12-24, when a page job became much cheaper (fast-browser.mjs). Measured with two builds a drawing job coming in:
// before, 2 at once: 94 jobs an hour; now 2: 152, 3: 176 with 850 MB still free, 4: 198 with 200 MB free, which is how the machine hung. Waiters are served in the order of turnOf() below:
// first come, first served, but a job with few pictures goes ahead of a long one, and an episode with many jobs waiting lets another's in between. A job that holds a slot passes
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
const LIMITS = { page: +(process.env.FILM_PAGE_SLOTS || 3), build: +(process.env.FILM_BUILD_SLOTS || 2) };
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

/** A page job's hidden Edge starts the fast way (fast-browser.mjs); a film's final render, a trailer's capture and a sound export keep the plain one. */
async function fastBrowser() {
  if (/(render-film|render-clips|capture|export-soundtrack[\w-]*)\.mjs$/.test(process.argv[1] ?? '') || process.argv.includes('--run=page')) return;
  try { const [{ chromium }, { install }] = await Promise.all([import('@playwright/test'), import('./fast-browser.mjs')]); install(chromium); } catch (e) { console.log(`[slots] the plain browser: ${e.message}`); }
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
 * The queue as a waiting job sees it, from the names of the files alone: a ticket's name holds its turn and its pid. Nothing is opened.
 * (Until 2026-12-24 every waiting job read every ticket every 2 s: 40 jobs opened 1,900 files a second, and the virus scanner, which looks at
 * each one, took a third of the processor.) `ahead`: the live jobs before pid; `locks`: the places' files.
 */
export function lineOf(names, kind, pid, isAlive = alive) {
  const tickets = names.filter(f => f.startsWith(`${kind}-wait-`)).sort(), pidOf = f => +(/-(\d+)\.json$/.exec(f)?.[1] ?? 0), me = tickets.findIndex(f => pidOf(f) === pid);
  const before = me < 0 ? tickets : tickets.slice(0, me);
  return { there: me >= 0, ahead: before.filter(f => isAlive(pidOf(f))).length, dead: before.filter(f => !isAlive(pidOf(f))), locks: names.filter(f => f.startsWith(`${kind}-slot-`) && f.endsWith('.lock')) };
}
/** How long to wait before looking again: 2 s near the front, up to 15 s far back. */
export const pollOf = (ahead, limit) => (ahead < 2 * limit ? POLL_MS : Math.min(15000, POLL_MS + 1000 * (ahead - 2 * limit)));

/** An argument for the Windows shell: quoted when it has a space or a sign the shell reads, unless the caller did it already ("episode 7 - ..." was split at its spaces, 2026-12-24). */
export const quoted = a => (/^".*"$/.test(a) || !/[\s&|<>^()]/.test(a) ? a : `"${a}"`);

/** A wrapped command's name in the queue: what it runs, without the shell's and the project's own folders (they used up the room, and the episode was cut off). */
export const labelOf = cmd => cmd.join(' ').replace(/\\/g, '/').replace(/"/g, '').replace(/\S*\/Minecraft_in_browser\//g, '').replace(/^.*?\/bin\/bash\.exe/, 'bash').slice(0, 160);

/** The episode a job belongs to, from its label ('' when it names none). */
export const episodeOf = label => /episode[ -](\d+)|\bep(\d+)/i.exec(label)?.slice(1).find(Boolean) ?? '';
/** How long a page job will take, in seconds: its load, and its pictures (the longest list among its arguments: times "1,2.5", or stretches "from:to:pictures a second"). */
const PART = /^[\d.]+(:[\d.]+:[\d.]+)?$/, picturesOf = a => { const p = String(a).split(','); if (!p.every(x => PART.test(x)) || (p.length < 2 && !p[0].includes(':'))) return 0;
  return p.reduce((n, x) => { const [from, to, fps] = x.split(':').map(Number); return n + (fps ? Math.max(0, Math.floor((to - from) * fps + 1e-6)) + 1 : 1); }, 0); };
export const costOf = argv => 30 + 1.2 * Math.max(0, ...argv.map(picturesOf));
/**
 * A job's place in the queue, as a time: when it came, put back by four times what it will take and by 180 s for each job its episode has
 * waiting already. So 20 pictures sent now pass 235 sent a quarter of an hour ago at most, and nobody waits for ever (2026-12-24: the
 * short jobs of four episodes stood behind one episode's battle sets, and their agents stood idle).
 */
export const turnOf = (now, seconds, sameEpisodeWaiting) => Math.round(now + 4000 * seconds + 180000 * sameEpisodeWaiting); // (180 s: about one round of the other episodes; at 45 s a batch of 17 held up everyone, 2026-12-24)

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
  const mineToo = kind === 'page' && episodeOf(label) ? slotStatus().page.waiting.filter(w => episodeOf(w.label) === episodeOf(label)).length : 0;
  const turn = kind === 'page' ? turnOf(Date.now(), costOf(process.argv.slice(2)), mineToo) : Date.now();
  const ticket = path.join(SLOT_DIR, `${kind}-wait-${String(turn).padStart(15, '0')}-${process.pid}.json`);
  const fd0 = openSync(ticket, 'wx'); writeSync(fd0, JSON.stringify(me)); closeSync(fd0);
  const dropTicket = () => { try { unlinkSync(ticket); } catch { /* gone */ } };
  process.once('exit', dropTicket);
  let told = 0, said = 0;
  for (;;) {
    const line = lineOf(readdirSync(SLOT_DIR), kind, process.pid), ahead = line.ahead;
    if (!line.there) { try { const f = openSync(ticket, 'wx'); writeSync(f, JSON.stringify(me)); closeSync(f); } catch { /* there after all */ } } // (someone cleaned it away)
    for (const f of line.dead) try { unlinkSync(path.join(SLOT_DIR, f)); } catch { /* someone else did */ }
    // only the first in line look into the places' files: is one free, or its job gone?
    const held = ahead < limit ? line.locks.map(f => path.join(SLOT_DIR, f)).filter(removeIfDead).length : limit;
    const free = limit - held;
    if (free > 0 && line.there && ahead < free) {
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
        if (kind === 'page') await fastBrowser();
        return { kind, slot: n, release: free_ };
      }
    }
    if (!said || Date.now() - said >= 60000) {                     // say so at once, then once a minute
      if (!told) { told = Date.now(); log(`waits ${kind} pid ${process.pid}, ${Math.max(0, ahead)} ahead: ${label}`); }
      said = Date.now();
      console.log(`[${stamp()}] [slots] waiting for a ${kind} slot (${line.locks.length}/${limit} busy; ${ahead} ahead): ${label}`);
    }
    await new Promise(r => setTimeout(r, pollOf(ahead, limit)));
  }
}

// ------------------------------------------------------------------------------------------- the command line
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const run = process.argv.find(a => a.startsWith('--run='))?.slice(6);
  const dash = process.argv.indexOf('--');
  if (run && dash > 0) {
    const cmd = process.argv.slice(dash + 1);
    await takeSlot(run, labelOf(cmd));
    const win = process.platform === 'win32', [prog, ...args] = win ? cmd.map(quoted) : cmd;
    const child = spawn(prog, args, { stdio: 'inherit', shell: win });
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
