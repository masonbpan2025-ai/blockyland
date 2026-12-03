// BUILD_TRIALS: Q, T and C of an arm (PLAN.md sections 1, 6, 7, 11, 12), and the pick across arms.
//   node film/guides/tests/BUILD_TRIALS/tools/score.mjs <arm>      -> outputs/build-trials/<arm>/RESULT.md (+ result.json)
//   node film/guides/tests/BUILD_TRIALS/tools/score.mjs --all      -> outputs/build-trials/RESULTS.md (every arm but ref, dsh-smoke)
// Reads, in outputs/build-trials/<arm>/:
//   log.json          the lead's log: { started, finished, queueMinutes?, interventions, agents: [{ role, label, model, effort,
//                     start, end, tokens: { in, out, cacheRead, total, peak?, offpeak? }, bigContext? }] } (tools/dsh-task.sh
//                     appends the DeepSeek tasks itself). An agent whose label starts `judge-` is a judge: its tokens and time
//                     are reported apart and never added to the arm's C (a judge is the experiment's cost, not the pipeline's).
//   judge-opus.json, judge-gemini.json, judge-deepseek.json   RUBRIC.md section 4: { _meta, R01: { score: 0 | 1 | 2, lines_met,
//                     rule_breaks: [the rubric's ids or "other:..."], note }, ... } (`breaks` is read when `rule_breaks` is not there)
//   load.json         the last cycle's runtime errors (tools/load-check.mjs); cycles.jsonl / cycle.json: the page queue
// Q: per shot the mean of the Opus and the Gemini score (the one present if only one is); DeepSeek is the judge under test:
//    its scores are shown beside the others and never enter Q. (Lead's change, 2026-12-02 01:10: no 0.02 per rule break any more: a rule break already scores its shot 0 (RUBRIC.md section 2), so it was counted twice and every arm fell to 0. The breaks are reported beside Q.) Q = (sum of the shots' scores) / 24 - 0.02 a rule break (the
//    breaks of the judges in Q, each id once a shot) - 0.05 a shot with a runtime error, at least 0.
// T = wall clock from the first builder's start (or log.started) to log.finished (or the last builder's or cycle's end), minutes;
//     the page queue (the cycles' queueS) apart.
// C = API-equivalent dollars of every agent but the judges, by the price list below. A Claude count with only a total is priced at
//     a blended rate: 90 % input, 10 % output, the same for every arm. Claude cache reads at a tenth of input. DeepSeek V4.1
//     Flash: inputTokens are the cache misses and cacheReadTokens the hits (checked: totalTokens = input + output + cacheRead,
//     2026-12-01), each priced by the window its step ended in (dsh-task.sh splits them).
// The pick (PLAN.md section 1): the lowest C whose Q is within 10 % of the best Q, provided its T is not worse than A0's.
// (The judges' agreement and the planted faults' recall are judges.mjs's, not this script's.)
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '../../../../..'), BASE = path.join(ROOT, 'outputs/build-trials');
/** $ per million tokens (PLAN.md section 7, the Claude API's list cached 2026-11-03; DeepSeek's, read 2026-12-01). */
export const PRICES = {
  fable: { in: 8, out: 40 }, opus: { in: 4, out: 20 }, sonnet: { in: 2, out: 10 },
  haiku: { in: .1, out: .5, big: { in: .5, out: 2.5 } },   // big: a prompt over 100K tokens
  'deepseek-flash': { offpeak: { miss: .15, hit: .003, out: .6 }, peak: { miss: .30, hit: .006, out: 1.2 } },
};
export const BLEND_OUT = .1, CACHE_SHARE = .1;
export const JUDGES = ['opus', 'gemini', 'deepseek'], IN_Q = ['opus', 'gemini'];
const SHOT_IDS = Array.from({ length: 12 }, (_, i) => `R${String(i + 1).padStart(2, '0')}`);
const SKIP = new Set(['ref', 'dsh-smoke']);
const read = f => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null);
const kindOf = m => { const s = String(m ?? '').toLowerCase(); return /deepseek|flash/.test(s) ? 'deepseek-flash' : /fable/.test(s) ? 'fable' : /opus/.test(s) ? 'opus' : /sonnet/.test(s) ? 'sonnet' : /haiku/.test(s) ? 'haiku' : null; };
export const isJudge = a => /^judge-/.test(String(a.label ?? a.role ?? ''));
/** One agent's dollars and the way they were priced. */
export function costOf(a) {
  const k = kindOf(a.model), t = a.tokens ?? {}, M = 1e6;
  if (!k) return { usd: 0, how: `unknown model "${a.model}"` };
  if (k === 'deepseek-flash') { const P = PRICES[k], win = w => (t[w] ? (t[w].in ?? 0) * P[w].miss + (t[w].cacheRead ?? 0) * P[w].hit + (t[w].out ?? 0) * P[w].out : 0);
    if (t.peak || t.offpeak) return { usd: (win('peak') + win('offpeak')) / M, how: 'by window' };
    const w = a.peak ? 'peak' : 'offpeak'; return { usd: ((t.in ?? 0) * P[w].miss + (t.cacheRead ?? 0) * P[w].hit + (t.out ?? 0) * P[w].out) / M, how: w }; }
  const P = k === 'haiku' && a.bigContext ? PRICES.haiku.big : PRICES[k];
  if (t.in != null || t.out != null) return { usd: ((t.in ?? 0) * P.in + (t.out ?? 0) * P.out + (t.cacheRead ?? 0) * P.in * CACHE_SHARE) / M, how: 'in/out' };
  // (lead, 2026-12-02 02:00) A Claude subagent's `subagent_tokens` is its context at the end of the run, cumulative over the
  // runs of a resumed agent (prevTotal: the context it started this run with). Priced like DeepSeek's exact accounting: every
  // call reads the context so far from the cache (mean of start and end, at 5 % of input), the new tokens are 70 % cache writes
  // (1.25 x input) and 30 % output. Haiku's prompts over 100K cost five times as much: the share of the run's calls above it is
  // priced so.
  if (t.total != null && a.toolUses != null) {
    const c0 = a.prevTotal ?? 0, c1 = Math.max(c0, t.total), calls = a.toolUses + 1, fresh = c1 - c0;
    const part = Pk => calls * (c0 + c1) / 2 * Pk.in * .05 + fresh * (.7 * Pk.in * 1.25 + .3 * Pk.out);
    if (k === 'haiku') { const big = c1 <= 1e5 ? 0 : c0 >= 1e5 ? 1 : (c1 - 1e5) / (c1 - c0 || 1);
      return { usd: ((1 - big) * part(PRICES.haiku) + big * part(PRICES.haiku.big)) / M, how: `context model (${Math.round(big * 100)} % over 100K)` }; }
    return { usd: part(P) / M, how: 'context model' };
  }
  if (t.total != null) return { usd: t.total * ((1 - BLEND_OUT) * P.in + BLEND_OUT * P.out) / M, how: 'blended' };
  return { usd: 0, how: 'no tokens' };
}
/** A judge's file (RUBRIC.md section 4) -> { judge, shots: { R01: { score, breaks, lines, note } } } or null. */
export function judgeOf(f) {
  const j = read(f); if (!j) return null;
  const rows = Array.isArray(j) ? j.map(r => [r.id, r]) : Array.isArray(j.shots) ? j.shots.map(r => [r.id, r]) : Object.entries(j.shots ?? j).filter(([k]) => /^R\d\d$/.test(k));
  return { judge: j._meta?.judge ?? j.judge ?? path.basename(f, '.json').replace(/^judge-/, ''), shots: Object.fromEntries(rows.map(([id, r]) => [id, { score: Number.isFinite(+r.score) ? +r.score : null, breaks: [...new Set(r.rule_breaks ?? r.breaks ?? [])], lines: r.lines_met ?? [], note: r.note ?? '' }])) };
}
// net working time: T less the minutes queued for a page slot (other arms' load decides those, not the pipeline)
const net = r => (r.T ?? 0) - (r.Tq ?? 0);
const ms = s => (s ? Date.parse(s) : NaN), sum = (xs, f) => xs.reduce((s, x) => s + f(x), 0);

export function scoreArm(arm) {
  const dir = path.join(BASE, arm), log = read(path.join(dir, 'log.json')) ?? { agents: [] }, agents = log.agents ?? [];
  const cycles = existsSync(path.join(dir, 'cycles.jsonl')) ? readFileSync(path.join(dir, 'cycles.jsonl'), 'utf8').trim().split(/\r?\n/).filter(Boolean).map(l => JSON.parse(l)) : [read(path.join(dir, 'cycle.json'))].filter(Boolean);
  // C: the pipeline's agents; the judges apart
  const priced = agents.map(a => ({ ...a, ...costOf(a), judge: isJudge(a) })), builders = priced.filter(a => !a.judge), judgesCost = priced.filter(a => a.judge);
  const C = sum(builders, a => a.usd), Cj = sum(judgesCost, a => a.usd);
  // T: the pipeline's time (the judges' apart)
  const starts = [ms(log.started), ...builders.map(a => ms(a.start))].filter(Number.isFinite), ends = [ms(log.finished), ...builders.map(a => ms(a.end)), ...cycles.map(c => ms(c.end))].filter(Number.isFinite);
  const T = starts.length && ends.length ? (Math.max(...ends) - Math.min(...starts)) / 60000 : null, Tq = log.queueMinutes ?? sum(cycles, c => c.queueS ?? 0) / 60;
  const Tj = sum(judgesCost, a => ((ms(a.end) - ms(a.start)) / 60000) || 0);
  // Q: the mean of Opus and Gemini per shot (the one present if only one is); DeepSeek beside, never in Q
  const J = Object.fromEntries(JUDGES.map(k => [k, judgeOf(path.join(dir, `judge-${k}.json`))])), load = read(path.join(dir, 'load.json'));
  const errShots = new Set((load?.trial?.errors ?? []).map(e => e.slice(0, 3)).filter(id => SHOT_IDS.includes(id))); if (load && (!load.ok || load.pageErrors?.length)) SHOT_IDS.forEach(id => errShots.add(id));
  const shots = SHOT_IDS.map(id => { const inQ = IN_Q.map(k => J[k]?.shots[id]).filter(r => r && r.score != null), score = inQ.length ? sum(inQ, r => r.score) / inQ.length : null, breaks = [...new Set(inQ.flatMap(r => r.breaks))];
    return { id, score, breaks, by: Object.fromEntries(JUDGES.map(k => [k, J[k]?.shots[id] ?? null])), error: errShots.has(id) }; });
  // L (lead, 2026-12-02 01:25): the share of the shot's "Done when" lines met, the mean of Opus and Gemini per shot, then over
  // the shots: finer than Q, which one rule break takes to 0. The lines of each shot are counted from RUBRIC.md.
  const RUB = (() => { try { return readFileSync('film/guides/tests/BUILD_TRIALS/RUBRIC.md', 'utf8'); } catch { return ''; } })();
  const nLines = id => new Set(RUB.match(new RegExp(id + '-[0-9]+', 'g')) ?? []).size || null;
  for (const sh of shots) { const n = nLines(sh.id), rs = IN_Q.map(k => sh.by[k]).filter(r => r && r.score != null); sh.L = n && rs.length ? sum(rs, r => Math.min(n, new Set(r.lines).size) / n) / rs.length : null; }
  const Ls = shots.filter(s => s.L != null), L = Ls.length ? sum(Ls, s => s.L) / Ls.length : null;
  const judged = shots.filter(s => s.score != null), breaks = sum(shots, s => s.breaks.length);
  const Q = judged.length ? Math.max(0, sum(judged, s => s.score) / 24 - .05 * errShots.size) : null;
  const differ = shots.filter(s => s.by.opus && s.by.gemini && s.by.opus.score !== s.by.gemini.score).map(s => ({ id: s.id, opus: s.by.opus.score, gemini: s.by.gemini.score }));
  return { arm, Q, L, judgedShots: judged.length, scoreSum: judged.length ? sum(judged, s => s.score) : null, breaks, errorShots: [...errShots], judges: Object.fromEntries(JUDGES.map(k => [k, !!J[k]])), shots, differ,
    T, Tq, C, Cj, Tj, costs: priced, cycles: cycles.length, interventions: log.interventions ?? 0 };
}
const f2 = x => (x == null || !Number.isFinite(x) ? '-' : x.toFixed(2)), f1 = x => (x == null || !Number.isFinite(x) ? '-' : x.toFixed(1)), sc = r => (r?.score ?? '-');
function armMd(r) {
  const L = [`# BUILD_TRIALS · arm ${r.arm}`, '', '| Q | L (lines met) | T (min) | page queue (min) | C ($) | cycles | interventions | judges ($, min; not in C or T) |', '| --- | --- | --- | --- | --- | --- | --- | --- |',
    `| ${f2(r.Q)} | ${f2(r.L)} | ${f1(r.T)} | ${f1(r.Tq)} | ${f2(r.C)} | ${r.cycles} | ${r.interventions} | ${f2(r.Cj)}, ${f1(r.Tj)} |`, '',
    `Q = ${r.scoreSum == null ? '-' : f2(r.scoreSum)} / 24 (per shot the mean of Opus and Gemini; ${r.judgedShots} shots judged) - 0.05 x ${r.errorShots.length} shots with a runtime error${r.errorShots.length ? ` (${r.errorShots.join(', ')})` : ''}. Judges present: ${JUDGES.filter(k => r.judges[k]).join(', ') || 'none yet'}; DeepSeek never enters Q.`, '',
    '## Shots', '', '| Shot | Opus | Gemini | DeepSeek | In Q | Rule breaks (Opus, Gemini) | DeepSeek\'s breaks | Runtime error |', '| --- | --- | --- | --- | --- | --- | --- | --- |'];
  for (const s of r.shots) L.push(`| ${s.id} | ${sc(s.by.opus)} | ${sc(s.by.gemini)} | ${sc(s.by.deepseek)} | ${s.score == null ? '-' : f2(s.score)} | ${s.breaks.join(', ')} | ${(s.by.deepseek?.breaks ?? []).join(', ')} | ${s.error ? 'yes' : ''} |`);
  L.push('', r.differ.length ? `**Opus and Gemini differ on ${r.differ.map(d => `${d.id} (Opus ${d.opus}, Gemini ${d.gemini})`).join(', ')}: these go to the user.**` : (r.judges.opus && r.judges.gemini ? 'Opus and Gemini agree on every shot both scored.' : 'Opus and Gemini are not both in yet.'));
  L.push('', '## Agents', '', '| Role | Label | Model | Effort | Minutes | Tokens (in / cache / out / total) | $ | Priced | In C |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const a of r.costs) { const t = a.tokens ?? {}, m = (ms(a.end) - ms(a.start)) / 60000; L.push(`| ${a.role ?? ''} | ${a.label ?? ''} | ${a.model} | ${a.effort ?? ''} | ${f1(m)} | ${t.in ?? '-'} / ${t.cacheRead ?? '-'} / ${t.out ?? '-'} / ${t.total ?? '-'} | ${a.usd.toFixed(4)} | ${a.how} | ${a.judge ? 'no (a judge)' : 'yes'} |`); }
  return L.join('\n') + '\n';
}
const MAIN = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
const all = process.argv.includes('--all'), arm = process.argv.slice(2).find(a => !a.startsWith('--'));
if (MAIN && !all && !arm) { console.error('usage: score.mjs <arm> | --all'); process.exit(2); }
if (!MAIN) { /* imported (tests/buildTrialsReel.test.js) */ }
else if (!all) { const r = scoreArm(arm); writeFileSync(path.join(BASE, arm, 'RESULT.md'), armMd(r)); writeFileSync(path.join(BASE, arm, 'result.json'), JSON.stringify(r, null, 2)); console.log(armMd(r)); }
else {
  const arms = readdirSync(BASE, { withFileTypes: true }).filter(d => d.isDirectory() && !SKIP.has(d.name) && existsSync(path.join(BASE, d.name, 'log.json'))).map(d => scoreArm(d.name));
  const judged = arms.filter(r => r.Q != null), best = Math.max(0, ...judged.map(r => r.Q)), base = arms.find(r => r.arm.toUpperCase() === 'A0');
  const ok = judged.filter(r => r.Q >= .9 * best && (!base?.T || r.T == null || net(r) <= net(base))), pick = [...ok].sort((a, b) => a.C - b.C)[0] ?? null;
  const L = ['# BUILD_TRIALS: results', '', `Made by tools/score.mjs --all, ${new Date().toISOString()}. Q, T and C as PLAN.md sections 1 and 7 define them (Q: Opus and Gemini; the judges' own cost apart).`, '',
    '| Arm | Q | L | T (min) | queue (min) | C ($) | judges ($) | Q within 10 % of best | T <= A0 | Opus and Gemini differ on |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |'];
  for (const r of arms) L.push(`| ${r.arm} | ${f2(r.Q)} | ${f2(r.L)} | ${f1(r.T)} | ${f1(r.Tq)} | ${f2(r.C)} | ${f2(r.Cj)} | ${r.Q != null && r.Q >= .9 * best ? 'yes' : 'no'} | ${!base?.T || r.T == null ? '-' : net(r) <= net(base) ? 'yes' : 'no'} | ${r.differ.map(d => d.id).join(' ')} |`);
  L.push('', pick ? `**The pick: ${pick.arm}** (Q ${f2(pick.Q)}, T ${f1(pick.T)} min, C $${f2(pick.C)}): the lowest C of the arms whose Q is within 10 % of the best (${f2(best)})${base ? " and whose T is not worse than A0's" : ' (no A0 yet: T not compared)'}.` : '**No pick yet:** no arm is judged.');
  writeFileSync(path.join(BASE, 'RESULTS.md'), L.join('\n') + '\n'); console.log(L.join('\n'));
}
