// BUILD_TRIALS: the reader behind tools/dsh-task.sh. Reads dsh's JSON events on stdin, stamps each with the time it arrived
// (UTC), keeps them in outputs/build-trials/<arm>/dsh/<label>.jsonl, prints the final text, and appends the task's entry to
// outputs/build-trials/<arm>/log.json (`agents`): tokens summed over every event with a `usage`, split by price window.
//   ... | node dsh-log.mjs <arm> <label> <startISO> <briefFile>
//   node dsh-log.mjs --exit <arm> <label> <exitCode>      (records dsh's exit code on that entry)
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';

const ROOT = path.resolve(import.meta.dirname, '../../../../..');
const args = process.argv.slice(2);
/** Peak hours of the DeepSeek price list: 01:00-04:00 and 06:00-10:00 UTC, Monday to Friday. */
export const isPeak = d => { const day = d.getUTCDay(), h = d.getUTCHours() + d.getUTCMinutes() / 60; return day >= 1 && day <= 5 && ((h >= 1 && h < 4) || (h >= 6 && h < 10)); };
const logFile = arm => path.join(ROOT, 'outputs/build-trials', arm, 'log.json');
const readLog = arm => (existsSync(logFile(arm)) ? JSON.parse(readFileSync(logFile(arm), 'utf8')) : { arm, agents: [] });

if (args[0] === '--exit') {
  const [, arm, label, code] = args, log = readLog(arm), e = [...(log.agents ?? [])].reverse().find(a => a.label === label && a.model === 'deepseek-flash');
  if (e) { e.exit = +code; writeFileSync(logFile(arm), JSON.stringify(log, null, 2) + '\n'); }
  process.exit(0);
}
const [arm, label, start, brief] = args;
const dir = path.join(ROOT, 'outputs/build-trials', arm, 'dsh'); mkdirSync(dir, { recursive: true });
const jsonl = path.join(dir, `${label}.jsonl`); writeFileSync(jsonl, '');
const zero = () => ({ in: 0, out: 0, cacheRead: 0, cacheWrite: 0, steps: 0 });
const tokens = { offpeak: zero(), peak: zero() }; let final = null, steps = 0, tools = 0;
const rl = readline.createInterface({ input: process.stdin });
for await (const line of rl) {
  if (!line.trim()) continue; const at = new Date(); let ev = null;
  try { ev = JSON.parse(line); } catch { appendFileSync(jsonl, JSON.stringify({ _at: at.toISOString(), raw: line }) + '\n'); continue; }
  appendFileSync(jsonl, JSON.stringify({ _at: at.toISOString(), ...ev }) + '\n');
  const u = ev.usage ?? ev.reason?.usage;
  if (u) { const w = tokens[isPeak(at) ? 'peak' : 'offpeak']; w.in += u.inputTokens ?? 0; w.out += u.outputTokens ?? 0; w.cacheRead += u.cacheReadTokens ?? 0; w.cacheWrite += u.cacheWriteTokens ?? 0; w.steps++; steps++; }
  if (/tool/.test(ev.type ?? '')) tools++;
  if (ev.type === 'final') final = ev.text ?? '';
}
const end = new Date().toISOString();
console.log(final ?? '(no final event: see the .jsonl and .err)');
const total = k => tokens.offpeak[k] + tokens.peak[k];
const entry = { role: 'worker', label, model: 'deepseek-flash', effort: null, start, end, brief: brief?.split(path.sep).join('/'), events: path.relative(ROOT, jsonl).split(path.sep).join('/'), steps, toolEvents: tools,
  tokens: { in: total('in'), out: total('out'), cacheRead: total('cacheRead'), cacheWrite: total('cacheWrite'), total: total('in') + total('out') + total('cacheRead'), peak: tokens.peak, offpeak: tokens.offpeak }, finalChars: final?.length ?? 0 };
const log = readLog(arm); (log.agents ??= []).push(entry); writeFileSync(logFile(arm), JSON.stringify(log, null, 2) + '\n');
console.error(`[dsh-task] ${arm}/${label}: ${steps} steps, in ${entry.tokens.in} (miss), cache ${entry.tokens.cacheRead} (hit), out ${entry.tokens.out}; peak steps ${tokens.peak.steps}, off-peak ${tokens.offpeak.steps}`);
