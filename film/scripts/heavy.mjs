// RETIRED (2026-12-07): heavy.mjs no longer queues, holds slots or waits for memory. It runs its command at once and
// exits with the command's code.
// The user, 2026-12-07: "the heavy.js job scheduling tool has a lot of issue. It's not scheduling job even when there is
// a lot of memory. Write to @AGENTS.md that completely remove the use of heavy.js. All jobs should be submitted as
// detached process. User is repsonsible for making sure there is enough memory".
// Do not put it in front of a new command. Start the job itself as a detached process with a progress log (AGENTS.md,
// "Before your first action"). This file stays only as a pass-through, so that scripts and job files that still call it
// (S/clips/deliver.sh, soundJob.sh, older job scripts) run at once instead of breaking. The queue it had (two slots, turns
// between owners, a free-memory floor) is in git history (commit a2eec2c).
import { spawn } from 'node:child_process';

const cmd = process.argv.slice(2);
if (!cmd.length) { console.error('usage: node film/scripts/heavy.mjs <command> [args...]  (retired: runs the command at once)'); process.exit(2); }
const child = spawn(cmd[0], cmd.slice(1), { stdio: 'inherit', shell: false });
child.on('error', e => { console.error(`[heavy] ${e.message}`); process.exit(127); });
child.on('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => child.kill(s));
