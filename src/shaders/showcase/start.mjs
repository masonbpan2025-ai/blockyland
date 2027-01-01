// Starts one of the showcase's scripts as a detached job with a log (AGENTS.md), and returns at once.
//   node src/shaders/showcase/start.mjs <log file> <script.mjs> <arguments...>
import { spawn } from 'node:child_process';
import { mkdirSync, openSync } from 'node:fs';
import path from 'node:path';
const [log, ...rest] = process.argv.slice(2); mkdirSync(path.dirname(path.resolve(log)), { recursive: true });
const fd = openSync(log, 'w'), p = spawn(process.execPath, rest, { detached: true, windowsHide: true, stdio: ['ignore', fd, fd] }); p.unref();
console.log(`pid ${p.pid}, log ${log}: node film/scripts/wait-job.mjs --log=${log}`);
