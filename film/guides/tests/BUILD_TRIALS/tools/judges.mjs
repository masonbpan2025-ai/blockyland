// BUILD_TRIALS: how the three judges compare (PLAN.md section 12).
//   node film/guides/tests/BUILD_TRIALS/tools/judges.mjs            -> outputs/build-trials/JUDGES.md
// Reads every outputs/build-trials/<arm>/judge-{opus,gemini,deepseek}.json (RUBRIC.md section 4).
// 1. Agreement per pair of judges over every shot both scored: exact match rate, Cohen's kappa (unweighted and
//    linearly weighted, scores 0/1/2), mean signed difference, and rule-break overlap (Jaccard on the ids per shot).
// 2. The planted-fault bundle (arm "judge-cal"): outputs/build-trials/judge-cal/PLANTED.json
//    { "planted": [ { "shot": "R04", "rule": "board-low", "what": "..." }, ... ], "clean": ["R01", ...] }
//    Recall per judge: a planted fault is caught when the judge names its rule id on that shot (or scores the shot 0 and
//    its note or an other: id names it: counted as "caught loosely"). False alarms: rule ids a judge names on a clean shot
//    that neither other judge names there.
// 3. Each judge's time and tokens, from the arms' log.json entries labelled judge-*.
import fs from 'node:fs';
import path from 'node:path';
const BASE = 'outputs/build-trials';
const J = ['opus', 'gemini', 'deepseek'];
const read = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const arms = fs.existsSync(BASE) ? fs.readdirSync(BASE).filter(a => fs.statSync(path.join(BASE, a)).isDirectory()) : [];
const shotsOf = j => Object.fromEntries(Object.entries(j ?? {}).filter(([k]) => /^R\d\d$/.test(k)).map(([k, v]) => [k, { score: +v.score, breaks: v.rule_breaks ?? v.breaks ?? [], note: v.note ?? '' }]));
const data = {}; // arm -> judge -> shots
for (const a of arms) { data[a] = {}; for (const j of J) { const s = read(path.join(BASE, a, `judge-${j}.json`)); if (s) data[a][j] = shotsOf(s); } }

function kappa(pairs, weighted) {
  const K = 3, n = pairs.length; if (!n) return null;
  const O = Array.from({ length: K }, () => Array(K).fill(0)), ra = Array(K).fill(0), rb = Array(K).fill(0);
  for (const [x, y] of pairs) { O[x][y]++; ra[x]++; rb[y]++; }
  const w = (i, k) => weighted ? Math.abs(i - k) / (K - 1) : (i === k ? 0 : 1);
  let po = 0, pe = 0;
  for (let i = 0; i < K; i++) for (let k = 0; k < K; k++) { po += w(i, k) * O[i][k] / n; pe += w(i, k) * ra[i] * rb[k] / (n * n); }
  return pe === 0 ? null : 1 - po / pe;
}
const f2 = x => x == null || Number.isNaN(x) ? '-' : x.toFixed(2);
const L = ['# BUILD_TRIALS: the judges compared', '', `Made by tools/judges.mjs, ${new Date().toISOString()}. PLAN.md section 12.`, ''];

// 1. Agreement (the planted-fault bundle is left out: its faults are not a fair sample).
L.push('## 1. Agreement, over every judged shot of every arm (judge-cal left out)', '', '| Pair | Shots | Same score | Kappa | Weighted kappa | Mean difference (first minus second) | Rule ids shared (Jaccard) |', '| --- | --- | --- | --- | --- | --- | --- |');
for (const [a, b] of [['opus', 'gemini'], ['opus', 'deepseek'], ['gemini', 'deepseek']]) {
  const pairs = [], jac = [];
  for (const arm of arms) { if (arm === 'judge-cal') continue; const A = data[arm][a], B = data[arm][b]; if (!A || !B) continue;
    for (const id of Object.keys(A)) { if (!B[id] || Number.isNaN(A[id].score) || Number.isNaN(B[id].score)) continue; pairs.push([A[id].score, B[id].score]);
      const sa = new Set(A[id].breaks), sb = new Set(B[id].breaks), u = new Set([...sa, ...sb]); if (u.size) jac.push([...sa].filter(x => sb.has(x)).length / u.size); } }
  const same = pairs.filter(([x, y]) => x === y).length, diff = pairs.reduce((s, [x, y]) => s + x - y, 0);
  L.push(`| ${a} / ${b} | ${pairs.length} | ${pairs.length ? f2(same / pairs.length) : '-'} | ${f2(kappa(pairs, false))} | ${f2(kappa(pairs, true))} | ${pairs.length ? f2(diff / pairs.length) : '-'} | ${jac.length ? f2(jac.reduce((s, x) => s + x, 0) / jac.length) : '-'} |`);
}
L.push('', 'Per arm, each judge\'s total (of 24):', '', '| Arm | Opus | Gemini | DeepSeek |', '| --- | --- | --- | --- |');
for (const arm of arms) { const t = j => data[arm][j] ? Object.values(data[arm][j]).reduce((s, x) => s + (x.score || 0), 0) : '-'; if (J.some(j => data[arm][j])) L.push(`| ${arm} | ${t('opus')} | ${t('gemini')} | ${t('deepseek')} |`); }

// 2. Planted faults.
const P = read(path.join(BASE, 'judge-cal', 'PLANTED.json'));
L.push('', '## 2. The planted faults (arm judge-cal)', '');
if (!P) L.push('Not run yet.');
else {
  L.push('| Judge | Caught (by rule id) | Caught loosely (score 0 and named in the note) | Missed | False alarms on clean shots |', '| --- | --- | --- | --- | --- |');
  const C = data['judge-cal'] ?? {};
  for (const j of J) { const S = C[j]; if (!S) { L.push(`| ${j} | - | - | - | - |`); continue; }
    let caught = 0, loose = 0; const missed = [];
    for (const p of P.planted) { const s = S[p.shot]; if (s?.breaks.includes(p.rule)) caught++;
      else if (s && s.score === 0 && (s.breaks.some(b => b.startsWith('other:')) || new RegExp(p.rule.split('-')[0], 'i').test(s.note))) loose++;
      else missed.push(`${p.shot} ${p.rule}`); }
    const fa = []; for (const id of P.clean ?? []) { const mine = S[id]?.breaks ?? []; const others = J.filter(o => o !== j).flatMap(o => C[o]?.[id]?.breaks ?? []); for (const b of mine) if (!others.includes(b)) fa.push(`${id} ${b}`); }
    L.push(`| ${j} | ${caught} of ${P.planted.length} | ${loose} | ${missed.join('; ') || 'none'} | ${fa.length}${fa.length ? ': ' + fa.join('; ') : ''} |`); }
}

// 3. Time and tokens.
L.push('', '## 3. What judging cost', '', '| Arm | Judge | Model | Minutes | Tokens |', '| --- | --- | --- | --- | --- |');
for (const arm of arms) { const log = read(path.join(BASE, arm, 'log.json')); for (const a of log?.agents ?? []) if (/^judge-/.test(a.label ?? '')) {
  const m = (Date.parse(a.end) - Date.parse(a.start)) / 60000, t = a.tokens ?? {};
  L.push(`| ${arm} | ${a.label.replace('judge-', '')} | ${a.model} | ${f2(m)} | ${t.total ?? ((t.in ?? 0) + (t.cacheRead ?? 0) + (t.out ?? 0) || '-')} |`); } }
fs.writeFileSync(path.join(BASE, 'JUDGES.md'), L.join('\n') + '\n');
console.log(L.join('\n'));
