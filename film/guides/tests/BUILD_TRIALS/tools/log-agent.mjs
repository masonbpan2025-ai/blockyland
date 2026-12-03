// BUILD_TRIALS: append one agent's record to outputs/build-trials/<arm>/log.json (the lead's log that score.mjs reads).
//   node film/guides/tests/BUILD_TRIALS/tools/log-agent.mjs <arm> <role> <label> <model> <effort> <start> <end> [exit] [totalTokens] [toolUses]
// start/end: ISO times, or "now". totalTokens: a Claude subagent's subagent_tokens (no input/output split is known).
// For the arm itself: node log-agent.mjs <arm> --started|--finished [time] ; --intervention "<what>"
import fs from 'node:fs';
const [arm, role, ...rest] = process.argv.slice(2);
const p = `outputs/build-trials/${arm}/log.json`;
fs.mkdirSync(`outputs/build-trials/${arm}`, { recursive: true });
let j = {}; try { j = JSON.parse(fs.readFileSync(p, 'utf8')); } catch {}
const t = x => (!x || x === 'now') ? new Date().toISOString() : x;
if (role === '--started') j.started = t(rest[0]);
else if (role === '--finished') j.finished = t(rest[0]);
else if (role === '--intervention') { j.interventions = (j.interventions ?? 0) + 1; (j.interventionNotes ??= []).push({ at: t(), what: rest.join(' ') }); }
else {
  const [label, model, effort, start, end, exit, total, tools] = rest;
  const a = { role, label, model, effort, start: t(start), end: t(end) };
  if (exit !== undefined && exit !== '') a.exit = +exit;
  if (total) a.tokens = { total: +total };
  if (tools) a.toolUses = +tools;
  if (/^gemini/.test(model)) a.how = 'separate quota; not priced';
  (j.agents ??= []).push(a);
}
fs.writeFileSync(p, JSON.stringify(j, null, 2));
console.log(`logged to ${p}`);
