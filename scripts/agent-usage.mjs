#!/usr/bin/env node
// What Claude Code agents cost, from their own transcripts: calls, tokens by kind, an API-price estimate, where the calls
// went and what filled the context (film/README.md, "Keeping a clip's token cost down", where clip 3 of Ashes of the
// Oath is the baseline). Reads ~/.claude/projects/<project>/<session>/subagents/agent-<id>.jsonl and .meta.json.
//
//   node scripts/agent-usage.mjs --dir=<session>/subagents --match="clip 4|clip 04"     # agents by their description
//   node scripts/agent-usage.mjs --dir=<session>/subagents a95e731dd17d065c2 ab8c573d...  # agents by id
//   add --lead=<session>.jsonl --since=<ISO> --until=<ISO> for the lead's own calls in that window, --json for raw numbers;
//   add --agent-window to apply that window to the agents as well
//
// Prices are the Claude API's list prices in $ per million tokens (cache writes: 5-minute 1.25x input, 1-hour 2x). On a
// subscription the dollars are not billed, but the shares are what uses the limit.
import fs from 'node:fs';
import path from 'node:path';

const PRICE = { // input, output, cache read
  'claude-opus-5-5': [4, 20, 0.20], 'claude-sonnet-5-5': [2, 10, 0.10], 'claude-haiku-5-5': [0.10, 0.50, 0.01],
  'claude-fable-5-2': [8, 40, 0.20],
};
const args = process.argv.slice(2), opt = k => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const dir = opt('dir'), match = opt('match'), lead = opt('lead');
if (!dir && !lead) { console.error('usage: agent-usage.mjs --dir=<session>/subagents [--match=<regex>] [ids...] [--lead=<session.jsonl> --since=<ISO> --until=<ISO>] [--json]'); process.exit(2); }

// A call that only waits or reads logs: every part of the command (split on ; && || and new lines, a pipe's parts too)
// is a viewer such as tail, cat or grep on a log, or a sleep. A command that also edits, runs a script or reads a source
// file is work, even when it mentions a log (the old test counted those: clip 4's log checks came out 106, not 21).
const VIEW = /^(tail|cat|head|grep|Get-Content|Select-Object|wc|sed -n|awk|ls|stat|date|echo|cut|sort|uniq|true)\b/;
function logOnly(c) {
  if (!/\.log\b|progress|\.output\b|Start-Sleep|\bsleep \d/.test(c)) return null;
  let log = false, sleep = false;
  for (const s of c.split(/&&|;|\n|\|\|/).map(s => s.trim()).filter(s => s && !/^(cd |export |\$?[A-Za-z_][A-Za-z0-9_]*\s*=)/.test(s))) {
    if (/^(sleep \d|Start-Sleep)/.test(s)) { sleep = true; continue; }
    if (!s.split('|').every(x => VIEW.test(x.trim()))) return null;
    if (/\.log\b|progress|\.output\b/.test(s)) log = true;
  }
  return sleep ? 'wait by sleeping' : log ? 'check a log' : null;
}
function step(tu) { // what a call did, by the tool it chose
  const n = tu.name, i = tu.input || {};
  if (n === 'Read') return /\.(png|jpe?g|gif|webp)$/i.test(i.file_path || '') ? 'look at an image' : 'read a file';
  if (n === 'Bash' || n === 'PowerShell') {
    const c = String(i.command || '');
    if (/wait-job\.mjs/.test(c)) return 'wait for a job (wait-job)';
    if (/Start-Process/.test(c)) return 'start a detached job';
    const only = logOnly(c); if (only) return only;
    if (/md-sections\.mjs/.test(c)) return 'read sections (md-sections)';
    if (/openrouter|OPEN_ROUTER|narrate-claude|voiceAudition|listen/i.test(c)) return 'OpenRouter (voices, listener)';
    if (/ffmpeg|ffprobe|python|\.py\b|sox|soundMeasure|soundExport|\.wav/i.test(c)) return 'audio, ffmpeg, python';
    if (/scripts\/test\.mjs|node --test/.test(c)) return 'unit tests';
    if (/^\s*(cd [^;&]*(&&|;)\s*)?(grep|sed|cat|head|ls|wc|awk|find|diff)\b/.test(c)) return 'read or search with the shell';
    if (/node /.test(c)) return 'a node script';
    return 'other shell';
  }
  if (n === 'Edit' || n === 'Write') return 'edit or write';
  if (n === 'Grep' || n === 'Glob') return 'search';
  return n;
}
function priced(u, model) {
  const [pi, po, pr] = PRICE[model] ?? PRICE['claude-opus-5-5'];
  const cc = u.cache_creation || {}, w1h = cc.ephemeral_1h_input_tokens ?? 0;
  const w5 = cc.ephemeral_5m_input_tokens ?? Math.max(0, (u.cache_creation_input_tokens || 0) - w1h);
  const k = { in: u.input_tokens || 0, w5, w1h, read: u.cache_read_input_tokens || 0, out: u.output_tokens || 0, think: u.output_tokens_details?.thinking_tokens || 0 };
  k.usdRead = k.read * pr / 1e6; k.usdWrite = (k.in * pi + w5 * pi * 1.25 + w1h * pi * 2) / 1e6; k.usdOut = k.out * po / 1e6;
  k.usd = k.usdRead + k.usdWrite + k.usdOut; k.ctx = k.in + w5 + w1h + k.read; k.pr = pr; k.pw = pi * 1.25;
  return k;
}
function analyse(file, { since, until, main = false } = {}) {
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const calls = [], byId = new Map(), results = []; let cut = 0;
  for (const l of lines) {
    if (!l) continue; let o; try { o = JSON.parse(l); } catch { continue; }
    if (main && o.isSidechain) continue;
    const t = Date.parse(o.timestamp ?? '');
    if ((since && t < since) || (until && t > until)) continue;
    if (o.type === 'assistant' && o.message?.usage) {
      let c = byId.get(o.message.id);
      if (!c) { c = { t, model: o.message.model, tools: [], u: o.message.usage }; byId.set(o.message.id, c); calls.push(c); }
      c.u = o.message.usage;
      for (const b of o.message.content || []) if (b.type === 'tool_use') c.tools.push({ id: b.id, s: step(b) });
    } else if (o.type === 'user' && Array.isArray(o.message?.content)) {
      for (const b of o.message.content) if (b.type === 'tool_result') {
        let chars = 0, imgs = 0; const cc = b.content;
        if (typeof cc === 'string') chars = cc.length; else if (Array.isArray(cc)) for (const x of cc) { if (x.type === 'text') chars += x.text.length; if (x.type === 'image') imgs++; }
        results.push({ id: b.tool_use_id, chars, imgs, at: calls.length });
        if ((typeof cc === 'string' ? cc : (cc || []).map(x => x.text || '').join('')).includes('moved to the background')) cut++;
      }
    }
  }
  const stepOf = new Map(); for (const c of calls) for (const t of c.tools) stepOf.set(t.id, t.s);
  const T = { calls: calls.length, in: 0, w5: 0, w1h: 0, read: 0, out: 0, think: 0, usd: 0, usdRead: 0, usdWrite: 0, usdOut: 0, ctxs: [], rewrites: 0, usdRewrites: 0, cut, t0: calls[0]?.t, t1: calls.at(-1)?.t };
  const steps = {}, fill = {};
  calls.forEach((c, i) => {
    const k = priced(c.u, c.model);
    for (const f of ['in', 'w5', 'w1h', 'read', 'out', 'think', 'usd', 'usdRead', 'usdWrite', 'usdOut']) T[f] += k[f];
    T.ctxs.push(k.ctx);
    if (i > 0 && k.ctx > 100e3 && k.w5 + k.w1h > 60e3 && k.read < k.ctx / 2) { T.rewrites++; T.usdRewrites += (k.w5 + k.w1h) * k.pw / 1e6; }
    const s = c.tools[0]?.s ?? 'answer, no tool'; const x = (steps[s] ??= { calls: 0, usd: 0 }); x.calls++; x.usd += k.usd;
  });
  // what filled the context: each result's share of the next call's new tokens, written once and read by every later call
  const at = {}; for (const r of results) (at[r.at] ??= []).push(r);
  for (const [i, rs] of Object.entries(at)) {
    const next = calls[+i]; if (!next) continue;
    const k = priced(next.u, next.model), prevOut = +i > 0 ? calls[+i - 1].u.output_tokens || 0 : 0;
    const added = Math.max(0, k.w5 + k.w1h + k.in - prevOut), w = rs.map(r => r.chars / 3.5 + r.imgs * 2500), W = w.reduce((a, b) => a + b, 0) || 1;
    rs.forEach((r, j) => {
      const tok = added * w[j] / W, x = (fill[stepOf.get(r.id) ?? '?'] ??= { results: 0, images: 0, tokens: 0, weight: 0 });
      x.results++; x.images += r.imgs; x.tokens += tok; x.weight += tok * (k.pw + (calls.length - +i) * k.pr) / 1e6;
    });
  }
  T.ctxs.sort((a, b) => a - b); T.ctxStart = calls[0] ? priced(calls[0].u, calls[0].model).ctx : 0;
  T.ctxMedian = T.ctxs[T.ctxs.length >> 1] ?? 0; T.ctxPeak = T.ctxs.at(-1) ?? 0; delete T.ctxs;
  return { T, steps, fill };
}

const runs = [];
// --agent-window: the --since/--until window applies to the agents too (a kept agent's work on one clip, or a rework,
// split from the rest by the times its briefs arrived).
const win = args.includes('--agent-window') ? { since: Date.parse(opt('since') ?? ''), until: Date.parse(opt('until') ?? '') } : {};
if (dir) {
  const ids = args.filter(a => !a.startsWith('--'));
  for (const f of fs.readdirSync(dir).filter(f => /^agent-.*\.jsonl$/.test(f))) {
    const id = f.slice(6, -6), meta = fs.existsSync(path.join(dir, `agent-${id}.meta.json`)) ? JSON.parse(fs.readFileSync(path.join(dir, `agent-${id}.meta.json`), 'utf8')) : {};
    if (ids.length ? ids.includes(id) : match ? new RegExp(match, 'i').test(meta.description ?? '') : true) runs.push({ name: meta.description ?? id, id, ...analyse(path.join(dir, f), win) });
  }
}
if (lead) runs.push({ name: 'the lead (main session)', id: 'lead', ...analyse(lead, { since: Date.parse(opt('since') ?? ''), until: Date.parse(opt('until') ?? ''), main: true }) });
if (args.includes('--json')) { console.log(JSON.stringify(runs, null, 1)); process.exit(0); }

const $ = v => `$${v.toFixed(2)}`, K = v => `${Math.round(v / 1e3)}k`, h = (a, b) => `${((b - a) / 36e5).toFixed(1)} h`;
const sum = { calls: 0, usd: 0, usdRead: 0, usdWrite: 0, usdOut: 0, think: 0, out: 0, rewrites: 0, usdRewrites: 0, cut: 0 };
console.log('| Agent | Calls | Hours | Start / median / peak context | Cost |\n| --- | --- | --- | --- | --- |');
for (const r of runs) {
  for (const k in sum) sum[k] += r.T[k];
  console.log(`| ${r.name} | ${r.T.calls} | ${h(r.T.t0, r.T.t1)} | ${K(r.T.ctxStart)} / ${K(r.T.ctxMedian)} / ${K(r.T.ctxPeak)} | ${$(r.T.usd)} |`);
}
console.log(`| **All** | **${sum.calls}** | | | **${$(sum.usd)}** |\n`);
console.log(`Re-reading the context ${$(sum.usdRead)} (${Math.round(100 * sum.usdRead / sum.usd)}%), writing it ${$(sum.usdWrite)} (${Math.round(100 * sum.usdWrite / sum.usd)}%), output ${$(sum.usdOut)} (${Math.round(100 * sum.usdOut / sum.usd)}%; thinking ${Math.round(100 * sum.think / Math.max(1, sum.out))}% of it). Whole context written again after an idle gap: ${sum.rewrites} times, ${$(sum.usdRewrites)}. Shell calls moved into the background by Claude Code (still running at 180 s): ${sum.cut}.\n`);
const merge = key => { const m = {}; for (const r of runs) for (const [k, v] of Object.entries(r[key])) { const x = (m[k] ??= {}); for (const [f, n] of Object.entries(v)) x[f] = (x[f] ?? 0) + n; } return Object.entries(m); };
console.log('| Step (the tool a call chose) | Calls | Cost |\n| --- | --- | --- |');
for (const [k, v] of merge('steps').sort((a, b) => b[1].usd - a[1].usd)) console.log(`| ${k} | ${v.calls} | ${$(v.usd)} |`);
const fills = merge('fill'), W = fills.reduce((a, [, v]) => a + v.weight, 0) || 1;
console.log('\n| What filled the context | Results | Images | Tokens added | Share of the context cost |\n| --- | --- | --- | --- | --- |');
for (const [k, v] of fills.sort((a, b) => b[1].weight - a[1].weight)) console.log(`| ${k} | ${v.results} | ${v.images} | ${K(v.tokens)} | ${Math.round(100 * v.weight / W)}% |`);
