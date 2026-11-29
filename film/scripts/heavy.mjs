// Run one heavy film job (anything that loads a film page in a headless browser: a check, a probe, a review video, a
// Theater build) in a machine-wide slot, so several agents working on skills at once do not run the machine out of
// memory (16 GB; each job takes 1.5-3 GB).
//   node film/scripts/heavy.mjs node film/scripts/probe-film.mjs skilltest-x.html "" 1,2,3 outDir
// It waits (and says so) while every slot is held or less than BLOCKYLAND_HEAVY_MIN_GB (default 3) is free, then runs
// the command and exits with its code. A slot whose holder died is taken over.
// Slots: BLOCKYLAND_HEAVY_SLOTS, default 2 (the user, 2026-11-28 14:45: "let's allow 2 jobs at once"; it had been 1
// since 2026-11-25, when two jobs took free memory down to 1.1 GB). A job starts only with 3 GB free.
// Run a long hold as a detached process that writes its own progress log, and read the log from time to time: a
// background shell of an agent session can be stopped by Claude Code when memory is low (2026-11-28 10:28), a detached
// process is not.
//
// Turns between owners (the user, 2026-11-28 16:10; one owner a task since 18:55). Every job has an owner:
// BLOCKYLAND_HEAVY_OWNER, else the task folder its command names, `outputs/<theme>/<task>` (outputs/skill-tests/magic-vfx,
// outputs/broken-blocks/episode 1 - Ashes of the Oath, ...), else `outputs/<theme>`, else the page or the script it
// runs; it is read again from a ticket's or a slot's command, so tickets of the theme-wide owners count by task too. A free slot goes to the owner with the fewest jobs running, and within an owner to its oldest ticket:
// one session's four builders no longer keep another session's jobs waiting behind all of theirs (13:35-14:46 that
// day: 71 minutes in the queue). Tickets of this version end in `-3`. Waiters of the older versions (`-2`: first come
// first served, any slot; no suffix: slot-0 only, first come first served) keep their own rule until they are gone.
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const cmd = process.argv.slice(2);
if (!cmd.length) { console.error('usage: node film/scripts/heavy.mjs <command> [args...]'); process.exit(2); }
const SLOTS = Math.max(1, +(process.env.BLOCKYLAND_HEAVY_SLOTS || 2));
const MIN_GB = +(process.env.BLOCKYLAND_HEAVY_MIN_GB || 3);
const dir = path.join(os.tmpdir(), 'blockyland-heavy-slots');
mkdirSync(dir, { recursive: true });

function ownerOf(text) {
  const s = String(text).split(String.fromCharCode(92)).join('/');
  // The last task folder named: a tool kept in another task's folder comes first, where the job writes comes last.
  const task = [...s.matchAll(/(?:^|[\s/"'])outputs\/([^/\s"']+)\/([^/"'\n]+?)\//g)].pop();
  if (task) return `outputs/${task[1]}/${task[2]}`;
  const out = s.match(/(?:^|[\s/"'])outputs\/([^/\s"']+)/);
  if (out) return `outputs/${out[1]}`;
  const page = s.match(/([\w.-]+\.html)/);
  if (page) return page[1];
  const script = s.match(/([\w.-]+\.(?:mjs|js|sh))/);
  return script ? script[1] : 'other';
}
const OWNER = process.env.BLOCKYLAND_HEAVY_OWNER || ownerOf(cmd.join(' '));
const STORED = process.env.BLOCKYLAND_HEAVY_OWNER ? `=${OWNER}` : OWNER;   // '=' marks an owner given by hand
const ownerFrom = (stored, command) => stored.startsWith('=') ? stored.slice(1) : ownerOf(command);
const read = f => { try { return readFileSync(f, 'utf8'); } catch { return ''; } };
const alive = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };

function held() {                                            // the owners of the slots held now, and how many are free
  const owners = [];
  for (let i = 0; i < SLOTS; i++) {
    const slot = path.join(dir, `slot-${i}`);
    if (!existsSync(slot)) continue;
    const pid = +read(path.join(slot, 'pid'));
    if (pid && !alive(pid)) { rmSync(slot, { recursive: true, force: true }); continue; }
    owners.push(ownerFrom(read(path.join(slot, 'owner')), read(path.join(slot, 'cmd'))));
  }
  return { owners, free: SLOTS - owners.length };
}
function take() {
  for (let i = 0; i < SLOTS; i++) {
    const slot = path.join(dir, `slot-${i}`);
    if (existsSync(slot)) continue;                          // held() has cleared the dead ones
    try { mkdirSync(slot); } catch { continue; }           // mkdir is atomic: only one process gets the slot
    writeFileSync(path.join(slot, 'pid'), String(process.pid));
    writeFileSync(path.join(slot, 'cmd'), cmd.join(' '));
    writeFileSync(path.join(slot, 'owner'), STORED);
    return slot;
  }
  return null;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

const qdir = path.join(dir, 'queue');
mkdirSync(qdir, { recursive: true });
const myName = `${String(Date.now()).padStart(15, '0')}-${process.pid}-3`;
const ticket = path.join(qdir, myName);
writeFileSync(ticket, `${STORED}\n${cmd.join(' ')}`);
const dropTicket = () => { try { rmSync(ticket, { force: true }); } catch { /* gone */ } };

// The ticket a free slot goes to: among live tickets of this version, the oldest of the owner with the fewest jobs
// running. Older-version waiters follow their own rule; dead tickets are cleared.
function next(running) {
  const count = o => running.filter(r => r === o).length;
  let best = null, waiting = 0;
  for (const name of readdirSync(qdir).sort()) {
    const [, pid, v] = name.split('-');
    if (!(+pid && alive(+pid))) { try { rmSync(path.join(qdir, name), { force: true }); } catch { /* gone */ } continue; }
    waiting++;
    if (v !== '3') continue;
    const [stored, ...rest] = read(path.join(qdir, name)).split('\n');
    const owner = ownerFrom(stored, rest.join('\n'));
    if (!best || count(owner) < best.n) best = { name, owner, n: count(owner) };
  }
  return { best, waiting };
}

let slot = null, said = 0, chosenSince = 0;
const t0 = Date.now();
for (;;) {
  const freeGb = os.freemem() / 2 ** 30, h = held(), q = next(h.owners);
  const mine = q.best?.name === myName;
  if (mine && !chosenSince) chosenSince = Date.now();
  if (!mine) chosenSince = 0;
  // Memory can stay low for reasons that are not ours; after 10 minutes as the next in turn, 1.5 GB is enough.
  const need = mine && Date.now() - chosenSince > 600000 ? Math.min(MIN_GB, 1.5) : MIN_GB;
  if (mine && h.free > 0 && freeGb >= need && (slot = take())) break;
  if (Date.now() - said > 60000) {
    console.log(`[heavy] waiting (${OWNER}): ${!h.free ? `all ${SLOTS} slots held (${h.owners.join(', ')})` : !mine ? `another owner's turn (${q.best?.owner ?? 'an older waiter'})` : `${freeGb.toFixed(1)} GB free (< ${need})`}; ${q.waiting - 1} others waiting`);
    said = Date.now();
  }
  await sleep(4000 + Math.random() * 3000);
}
dropTicket();
console.log(`[heavy] ${path.basename(slot)} taken by ${OWNER} after ${((Date.now() - t0) / 1000).toFixed(0)} s, ${(os.freemem() / 2 ** 30).toFixed(1)} GB free`);
const release = () => { dropTicket(); if (slot) { rmSync(slot, { recursive: true, force: true }); slot = null; } };
process.on('exit', release);
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { release(); process.exit(130); });

const child = spawn(cmd[0], cmd.slice(1), { stdio: 'inherit', shell: false });
child.on('error', e => { console.error(`[heavy] ${e.message}`); release(); process.exit(127); });
child.on('exit', code => { release(); process.exit(code ?? 1); });
