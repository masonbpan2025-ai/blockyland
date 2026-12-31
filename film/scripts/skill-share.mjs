#!/usr/bin/env node
// The skill share of a film's clips, counted from their plans (the user, 2026-12-15: "further improve skill usage"; the
// lead's two weak points that day: copies made loosely and caught only when a person looked at frames, and no running
// count, so gaps stay hidden). No browser, no page: it reads Markdown and each clip's timeline.js.
//
//   node film/scripts/skill-share.mjs <clips dir> [--out=<SHARE.md>] [--opps=<dir of OPPS-clipNN.md>] [--audit=<AUDIT.md>]
//        [--json=<file>] [--clips=1,10,13]
//
// For each clip folder <clips dir>/clipNN/ it reads ANNOTATED_STORY.md and, when it imports, timeline.js (its SHOTS are
// the clip's shot list and times). Every shot table of the plan is read, oldest round first (rounds sorted by the date
// and the B-note in their heading), and each shot keeps the mark of the newest row that names it; "as before", "kept",
// "as round 05" and "copy (as round B-21)" take the older row's mark or scene. A mark is one of:
//   copy of <TEST> <S-id>   a test scene's moves (and its lens)          lens of <TEST> <S-id>   the test's lens only
//   crowd                   the army or crowd kit's copies, a crowd lens invented: <why>             the clip's own
// (film/guides/SKILL_CALLS.md rule 0 gives the canonical form; today's looser forms are read too: a "Kind" or "Share"
// column, "copy: DRUMMING S14", "copy (as round 05: ...)", "invented (lens)", or no mark column at all, when the mark is
// guessed from the scene column: a named test scene is a copy, a bare frameFor/close-up a lens.)
// Each copy's named scene is looked up in the scene menu (film/references/skill-tests/menu/menu.json, the tests' CUT ids
// and the menu's shots.json): a copy whose scene is not found is listed, as is every invented shot. The menu tables'
// rows not used (no, not yet, not this round, not made, skipped), the scene-max OPPS rows the plan did not take
// (--opps) and the captions-dialogue AUDIT's open proposals (--audit) are listed by reason: dear (no place or cast),
// story, time, a technical block, low value.
// Writes SHARE.md (default: <clips dir>/../SHARE.md; give --out) and, with --json, the per-shot marks.
// The parsing is exported for tests/skillShare.test.js and for film/scripts/parity-from-plan.mjs.
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

// ------------------------------------------------------------------------------------------- the skill tests' names
/** Each test's name as plans write it. Full names match in any case and with _ - or space; short ones only in capitals. */
export const TEST_NAMES = {
  ARCHERY_PIGLIN: { full: ['ARCHERY_PIGLIN'] },
  HORSE_ARCHERY: { full: ['HORSE_ARCHERY'] },
  ARCHERY: { full: ['ARCHERY'] },
  HORSE_RIDING: { full: ['HORSE_RIDING'], short: ['HORSE'] },
  ARMY_RUSH_BATTLE: { full: ['ARMY_RUSH_BATTLE', 'ARMY_RUSH'] },
  ALLIANCE_RUSH: { full: ['ALLIANCE_RUSH'] },
  MAGIC_VFX: { full: ['MAGIC_VFX'], short: ['MAGIC'] },
  SWORD_FIGHT: { full: ['SWORD_FIGHT'], short: ['SWORD'] },
  SWORD_DUEL: { full: ['SWORD_DUEL'] },
  BODY_ACTING: { full: ['BODY_ACTING'], short: ['BODY'] },
  FIGHT_SCENES: { full: ['FIGHT_SCENES'] },
  CAMERA_SHOTS: { full: ['CAMERA_SHOTS'], short: ['CAMERA'] },
  CROWD_SHOTS: { full: ['CROWD_SHOTS'], short: ['CROWD'] },
  DRUMMING: { full: ['DRUMMING'] },
  CATAPULT: { full: ['CATAPULT'] },
  BODY_FIGHT: { full: ['BODY_FIGHT'] },
  SPEAR_FIGHT: { full: ['SPEAR_FIGHT'] },
  HAMMER_ANVIL: { full: ['HAMMER_ANVIL', 'HAMMER_AND_ANVIL'] },
  FACIAL_ACTING: { full: ['FACIAL_ACTING'], short: ['FACIAL'] },
  ARM_ACTING: { full: ['ARM_ACTING', 'ARM_GESTURES'], short: ['ARM'] },
  CINEMATIC_LOOK: { full: ['CINEMATIC_LOOK'] },
  CHARACTER_SURFACE: { full: ['CHARACTER_SURFACE'] },
};
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const NAME_ALT = (() => {
  const all = [];
  for (const [test, n] of Object.entries(TEST_NAMES)) {
    for (const f of n.full) all.push({ test, src: f.split('_').map(esc).join('[ _-]'), ci: true, len: f.length });
    for (const s of n.short ?? []) all.push({ test, src: esc(s), ci: false, len: s.length });
  }
  return all.sort((a, b) => b.len - a.len);
})();
// one scene id: S14, S3a, G7, L2, N4, C12 (catapult), A1-D1 (crowd-shots), an act (V, VII), shot 12, #12
const ID = String.raw`(?:[SGLNC]\d{1,2}[a-e]?(?!\w)|[A-D]\d(?!\d)|[IVX]{1,4}(?![A-Za-z0-9])|shot \d+|#\d+)`;
const JOIN = String.raw`\s*(?:\/|->|-|–|,|\+|→|and|to)\s*`;
const KEY = '`([A-Za-z][A-Za-z0-9]{2,})`';

/** Normalise an id: S01 -> S1, "shot 12" stays, "#12" -> "shot 12". */
export const normId = id => {
  const s = String(id).trim();
  if (/^#\d+$/.test(s)) return `shot ${+s.slice(1)}`;
  const m = /^([SGLNC])0*(\d+)([a-e]?)$/i.exec(s);
  return m ? `${m[1].toUpperCase()}${m[2]}${m[3].toLowerCase()}` : s;
};

/** Expand "G6-G7", "S9-S10" into the ids between; anything else is returned as it is. */
const expandRange = (a, b) => {
  const la = /^([SGLNC]\d+)([a-e])$/.exec(a), lb = /^([SGLNC]?\d*)([a-e])$/.exec(b);
  if (la && lb && (!lb[1] || lb[1] === la[1]) && lb[2] > la[2])
    return Array.from({ length: lb[2].charCodeAt(0) - la[2].charCodeAt(0) + 1 }, (_, k) => `${la[1]}${String.fromCharCode(la[2].charCodeAt(0) + k)}`);
  const ma = /^([SGLNC])(\d+)$/.exec(a), mb = /^([SGLNC]?)(\d+)$/.exec(b);
  if (!ma || !mb || (mb[1] && mb[1] !== ma[1]) || +mb[2] <= +ma[2] || +mb[2] - +ma[2] > 6) return [a, b];
  return Array.from({ length: +mb[2] - +ma[2] + 1 }, (_, k) => `${ma[1]}${+ma[2] + k}`);
};

/**
 * The test scenes a piece of plan text names: [{ test, ids: ['S14'], key: 'struck4' | null, text }].
 * A test's name needs an id or a backticked key after it ("HORSE_RIDING V `ahead4`", "CAMERA S1 closeUp", "ARM_ACTING
 * G6/G7", "CAMERA `watch`"); a bare G-id is the arm test's; a bare backticked key counts when it is one test's CUT id
 * only (`cutKeys`: key -> [tests]), and only when the text names no test at all.
 */
export function sceneRefs(text, cutKeys = {}) {
  const t = String(text ?? '').replace(/\*\*/g, '');
  const refs = [], taken = [];
  for (const n of NAME_ALT) {
    const re = new RegExp(String.raw`(?<![A-Za-z_])(${n.src})(?![A-Za-z_])((?:\s+${ID}(?:${JOIN}[SGLNC]?\d{1,2}[a-e]?(?!\w)|-[a-e](?!\w))*)?)(?:'s)?(\s+${KEY})?`, n.ci ? 'gi' : 'g');
    for (const m of t.matchAll(re)) {
      const at = m.index, end = at + m[0].length;
      if (taken.some(([a, b]) => at < b && end > a)) continue;
      const idText = (m[2] ?? '').trim(), key = m[4] ?? null;
      if (!idText && !key) continue;
      let ids = [];
      if (idText) {
        const SEP = /\s*(\/|->|–|-|,|\+|→|\band\b|\bto\b)\s*/;
        const parts = idText.split(SEP).filter(p => p && !/^(\/|->|–|-|,|\+|→|and|to)$/.test(p));
        const seps = [...idText.matchAll(new RegExp(SEP.source, 'g'))].map(x => x[1]);
        const letter = (/^([SGLNC])/.exec(parts[0]) ?? [])[1] ?? '';
        const full = parts.map(p => (/^\d/.test(p) && letter ? `${letter}${p}` : p));
        ids = [full[0]];
        for (let k = 1; k < full.length; k++) {
          if (/^([-–]|to)$/.test(seps[k - 1] ?? '')) ids.push(...expandRange(full[k - 1], full[k]).slice(1));
          else ids.push(full[k]);
        }
        ids = [...new Set(ids.map(normId))];
      }
      refs.push({ test: n.test, ids, key, text: m[0].trim() });
      taken.push([at, end]);
    }
  }
  // a bare G-id (no test name before it) is ARM_ACTING's
  for (const m of t.matchAll(/(?<![A-Za-z_\-/])(G\d{1,2})(?:\s*(?:\/|-|–)\s*G?(\d{1,2}))?(?!\w)(\s+`([A-Za-z][A-Za-z0-9]{2,})`)?/g)) {
    if (taken.some(([a, b]) => m.index < b && m.index + m[0].length > a)) continue;
    const ids = m[2] ? expandRange(m[1], `G${m[2]}`) : [m[1]];
    refs.push({ test: 'ARM_ACTING', ids: ids.map(normId), key: m[4] ?? null, text: m[0].trim() });
    taken.push([m.index, m.index + m[0].length]);
  }
  if (!refs.length) {
    // a bare key: backticked, or a plain word with a digit in it (struck4, first7), that is one test's CUT id only
    for (const m of t.matchAll(/`([A-Za-z][A-Za-z0-9]{3,})`|(?<![\w`])([A-Za-z]{3,}\d)(?![\w`])/g)) {
      const k = m[1] ?? m[2], tests = cutKeys[k];
      if (tests?.length === 1) refs.push({ test: tests[0], ids: [], key: k, text: m[0] });
    }
  }
  // a key that is not one of the test's CUT ids (a function name: `pushIn`, `framedShot`) is dropped when the ref has ids
  const isCut = (test, k) => !Object.keys(cutKeys).length || (cutKeys[k] ?? []).includes(test);
  for (const r of refs) if (r.key && r.ids.length && !isCut(r.test, r.key)) r.key = null;
  const seen = new Set();
  return refs.sort((a, b) => t.indexOf(a.text) - t.indexOf(b.text))
    .filter(r => { const k = `${r.test}|${r.ids.join('/')}|${r.key ?? ''}`; if (seen.has(k)) return false; seen.add(k); return true; });
}

// ------------------------------------------------------------------------------------------------- Markdown reading
/** The Markdown tables of a text: [{ line, header: [..], rows: [{ line, cells: [..] }] }]. */
export function parseTables(md) {
  const lines = String(md).split(/\r?\n/), out = [];
  const cellsOf = l => l.replace(/\\\|/g, '\u0001').replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map(c => c.replace(/\u0001/g, '|').trim());
  for (let i = 0; i < lines.length; i++) {
    if (!/^\s*\|/.test(lines[i]) || !/^\s*\|?\s*:?-{3,}/.test(lines[i + 1] ?? '')) continue;
    const t = { line: i + 1, header: cellsOf(lines[i]), rows: [] };
    let j = i + 2;
    for (; j < lines.length && /^\s*\|/.test(lines[j]); j++) t.rows.push({ line: j + 1, cells: cellsOf(lines[j]) });
    out.push(t); i = j - 1;
  }
  return out;
}

/** The ## sections: [{ title, line, end, date, time, bNote, round, body }]. Text before the first ## is section 0. */
export function parseSections(md) {
  const lines = String(md).split(/\r?\n/), heads = [];
  lines.forEach((l, i) => { if (/^##\s/.test(l)) heads.push(i); });
  const starts = [0, ...heads], out = [];
  starts.forEach((s, k) => {
    const end = k + 1 < starts.length ? starts[k + 1] : lines.length;
    if (k === 0 && heads[0] === 0) return;
    const title = k === 0 ? (lines.find(l => /^#\s/.test(l)) ?? '').replace(/^#\s*/, '') : lines[s].replace(/^##\s*/, '');
    const head = k === 0 ? lines.slice(0, Math.min(end, 3)).join(' ') : title;
    const d = /(\d{4}-\d{2}-\d{2})(?:[ T](\d{1,2}:\d{2}))?/.exec(head);
    const bs = [...head.matchAll(/\bB-(\d{1,3})\b/g)].map(m => +m[1]);
    const r = /\bRound (\d{1,2})\b/i.exec(head);
    out.push({ title, line: s + 1, end, date: d?.[1] ?? '', time: d?.[2] ?? '', bNote: bs.length ? Math.max(...bs) : -1,
      round: r ? +r[1] : -1, body: lines.slice(s, end).join('\n') });
  });
  return out;
}

/** The sections oldest first: by date, then time, then B-note, then round number, then the file's own direction. */
export function orderSections(sections) {
  const key = s => [s.date || '0000', s.time ? s.time.padStart(5, '0') : '', s.bNote, s.round];
  const cmp = (a, b) => { const x = key(a), y = key(b); for (let k = 0; k < x.length; k++) { if (x[k] < y[k]) return -1; if (x[k] > y[k]) return 1; } return 0; };
  const dated = sections.filter(s => s.date);
  let up = 0, down = 0;
  for (let k = 1; k < dated.length; k++) { const c = cmp(dated[k - 1], dated[k]); if (c < 0) up++; else if (c > 0) down++; }
  const newestFirst = down > up;
  return sections.map((s, i) => ({ s, i })).sort((a, b) => cmp(a.s, b.s) || (newestFirst ? b.i - a.i : a.i - b.i)).map(x => x.s);
}

// ------------------------------------------------------------------------------------------------------ the marks
const KIND_WORDS = /^(copy|copies|lens|lens only|crowd|invented|none)$/i;
const INHERIT = /^\(?\s*(as before|kept|unchanged|the same|same|as round\b|as b-\d|as `|as tbl|as \d|as pick|as in round|as the round|as last round)/i;

/**
 * One mark's text to { kind, refs, reason, inherit, crowd }. kind: copy | lens | crowd | invented | null (unknown);
 * inherit: true when the row points back ("as before", "kept", "copy (as round 01)" keeps its kind but takes the old scene).
 */
export function classifyMark(text, cutKeys = {}, { kindOnly = false } = {}) {
  const raw = String(text ?? '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
  const refs = kindOnly ? [] : sceneRefs(raw, cutKeys);
  const crowd = /\bcrowd\b/i.test(raw);
  // "invented (the user's window)" -> "the user's window"; a closing bracket is dropped only when it has no opening one
  const why = s => { let x = s.replace(/^[\s:;,—–-]+/, '').trim(); if (x.startsWith('(') && x.endsWith(')')) x = x.slice(1, -1); else if (x.startsWith('(')) x = x.slice(1); return x.trim(); };
  if (!raw) return { kind: null, refs, inherit: false, crowd };
  if (INHERIT.test(raw)) return { kind: null, refs, inherit: true, crowd };
  let m;
  if ((m = /^(invented|none)\b(.*)$/i.exec(raw))) return { kind: 'invented', refs, reason: why(m[2]) || (kindOnly ? '' : raw), inherit: false, crowd };
  if (/^crowd\b/i.test(raw)) return { kind: 'crowd', refs, inherit: false, crowd: true };
  if (/^lens( of| only)?\b/i.test(raw)) return { kind: 'lens', refs, inherit: false, crowd };
  if ((m = /^cop(?:y|ies)\b(.*)$/i.exec(raw))) {
    const rest = m[1].trim();
    // "copy (as round 01)", "copy (lens as round 01) + ..." keep the kind and point back for the scene
    const back = /^\((?:lens )?as (round|b-\d|before)/i.test(rest) && !refs.length;
    return { kind: 'copy', refs, inherit: back, crowd };
  }
  if (/^caption\b/i.test(raw)) return { kind: null, refs, inherit: false, crowd };
  // no mark word: guess from the words
  if (refs.length) return { kind: 'copy', refs, inherit: false, crowd, guessed: true };
  if (/\binvented\b|hand-made|hand-keyed|hand-placed|(clip's|its) own (fixed )?lens|none in the tests|no test (scene|has)|not a test/i.test(raw))
    return { kind: 'invented', refs, reason: raw, inherit: false, crowd, guessed: true };
  if (/\bas (before|round|b-\d)|\(kept\)|\bkept\b/i.test(raw)) return { kind: null, refs, inherit: true, crowd };
  if (/close-?up|framedShot|frameFor|\blens\b|pushIn|push-in|travelCam|twoSharp|fewSharp|two-shot|twoShot|framed/i.test(raw))
    return { kind: 'lens', refs, inherit: false, crowd, guessed: true };
  return { kind: null, refs, inherit: false, crowd };
}

/** Shot ids a table cell names, in the clip's order: backticked or bare words; "a ... b", "a to b" and "a-b" ranges. */
export function shotTokens(cell, shotNames = null) {
  const s = String(cell ?? '').replace(/\*\*/g, '').replace(/\((?:new|kit|hero)[^)]*\)/gi, ' ');
  const order = shotNames ?? [];
  const known = w => !shotNames || shotNames.includes(w);
  const range = /`?([A-Za-z][\w]*)`?\s*(?:\.\.\.|…|\bto\b)\s*`?([A-Za-z][\w]*)`?/g;
  const out = [];
  let rest = s;
  for (const m of s.matchAll(range)) {
    const a = order.indexOf(m[1]), b = order.indexOf(m[2]);
    if (a >= 0 && b >= a) { out.push(...order.slice(a, b + 1)); rest = rest.replace(m[0], ' '); }
  }
  for (const m of rest.matchAll(/`([^`]+)`|([A-Za-z][\w]*)/g)) {
    const w = (m[1] ?? m[2]).trim();
    if (known(w) && (shotNames || m[1] || /\d|^[a-z]/.test(w))) out.push(w);
  }
  return [...new Set(out)];
}

// header roles of a shot table
const isShotHead = h => /^shots?$/i.test(h) || /^shot\b/i.test(h);
const isKindHead = h => /^(kind|type|share)\b/i.test(h) || /copy\s*\/\s*crowd/i.test(h);
const isMarkHead = h => /^mark\b/i.test(h);
const isSceneHead = h => /scene|copied|copy of|skill|made by|what was done|what changed/i.test(h);
const isTimeHead = h => /^(film s|film \(s\)|at|at \(s\)|at \(film s\)|clip s)$/i.test(h);

/** Parse "0-3.4", "5.0 (to 6.0)", "12.40-14.80" -> [from, to|null]. */
const timesOf = c => { const m = /(\d+(?:\.\d+)?)\s*(?:-|–|to)\s*(\d+(?:\.\d+)?)/.exec(c ?? '') ?? /(\d+(?:\.\d+)?)/.exec(c ?? ''); return m ? [+m[1], m[2] != null ? +m[2] : null] : null; };

/**
 * A plan's shots and their marks. `shots`: the clip's shot list [{ name, at, end }] (timeline.js), or null (the newest
 * table's shot names are used). Returns { shots: [{ name, at, end, kind, refs, reason, text, round, crowd, guessed }],
 * tables: n }.
 */
export function resolvePlan(md, shots = null, cutKeys = {}) {
  const sections = orderSections(parseSections(md));
  const names = shots?.map(s => s.name) ?? null;
  const state = new Map();
  let used = 0, newestNames = [];
  for (const sec of sections) {
    for (const tb of parseTables(sec.body)) {
      const H = tb.header.map(h => h.replace(/\*\*/g, '').trim());
      let shotCol = H.findIndex(isShotHead);
      if (shotCol < 0 && names) {
        // a table with no "Shot" column whose first column names known shots ("`cho`", "ha1, ha2")
        const hits = tb.rows.filter(r => shotTokens(r.cells[0], names).length).length;
        if (H[0] && !/^scene$/i.test(H[0]) && hits >= Math.max(1, tb.rows.length / 2)) shotCol = 0;
      }
      if (shotCol < 0 || /^scene$/i.test(H[0] ?? '')) continue;
      // a kind column: its cells are short words (copy, lens, crowd, invented, as before)
      const kindCols = H.map((h, k) => k).filter(k => isKindHead(H[k]) || isMarkHead(H[k]));
      const shortCol = kindCols.find(k => tb.rows.filter(r => r.cells[k] && r.cells[k].length < 40).length >= tb.rows.length * .6 && isKindHead(H[k]));
      const markCol = kindCols.find(k => isMarkHead(H[k])) ?? kindCols.find(k => k !== shortCol) ?? -1;
      const sceneCols = H.map((h, k) => k).filter(k => k !== shotCol && k !== shortCol && isSceneHead(H[k]));
      const timeCol = H.findIndex(isTimeHead);
      if (shortCol == null && markCol < 0 && !sceneCols.length) continue;
      used++;
      const rowsByNo = new Map();
      const tableNames = [];
      for (const r of tb.rows) {
        let ids = shotTokens(r.cells[shotCol], names);
        if (!ids.length && !names) ids = shotTokens(r.cells[shotCol]);
        if (!ids.length) continue;
        tableNames.push(...ids);
        const no = (r.cells[0] ?? '').trim();
        const kindCell = shortCol != null ? r.cells[shortCol] : '';
        const markText = markCol >= 0 ? r.cells[markCol] : '';
        const sceneText = sceneCols.filter(k => k !== markCol).map(k => r.cells[k]).join(' ; ');
        const all = [kindCell, markText, sceneText].filter(Boolean).join(' ; ');
        const beatText = H.map((h, k) => k).filter(k => /beat|what (we see|is seen|happens)/i.test(H[k]) && k !== markCol && !sceneCols.includes(k)).map(k => r.cells[k]).join(' ; ');
        let c;
        const kc = classifyMark(kindCell, cutKeys, { kindOnly: true });
        if (kindCell && (KIND_WORDS.test(kindCell.trim()) || kc.kind || kc.inherit)) {
          c = { ...kc };
          // "copy; the spot invented" -> copy; "as before" -> inherit; scene refs from the other columns
          c.refs = sceneRefs([kindCell, markText, sceneText].join(' ; '), cutKeys);
          if (/^none$/i.test(kindCell.trim())) c.kind = 'invented';
          if (c.kind === 'invented' && !c.reason) c.reason = markText || sceneText;
          if (c.kind === 'copy' && !c.refs.length) {
            const mc = classifyMark(markText || sceneText, cutKeys);
            if (mc.inherit) c.inherit = true;
          }
        } else if (markText) {
          c = classifyMark(markText, cutKeys);
          if (!c.refs.length && sceneText) c.refs = sceneRefs(sceneText, cutKeys);
          if (c.kind == null && !c.inherit && sceneText) { const sc = classifyMark(sceneText, cutKeys); c = { ...sc, refs: sc.refs.length ? sc.refs : c.refs }; }
        } else {
          c = classifyMark(sceneText, cutKeys);
        }
        // "as tbl1", "as `pick`", "as 13, one face": the named shot's (or row's) mark in this table
        const as = /\bas\s+`?([A-Za-z][\w]*)`?/.exec(all) ?? null, asNo = /\bas (\d{1,2})\b/.exec(all);
        const from = (asNo && rowsByNo.get(asNo[1])) || (as && names?.includes(as[1]) && state.get(as[1])) || null;
        const t = timeCol >= 0 ? timesOf(r.cells[timeCol]) : null;
        // "meet, clash, struck | first7, clash7, struck4": as many scenes as shots go one to each;
        // "as Round 02 (throw: ARM G12; fin: FACIAL S5)": a scene labelled with a shot's name is that shot's only
        const each = ids.length > 1 && c.refs.length === ids.length;
        const labels = ids.length > 1 ? [...all.matchAll(new RegExp(`(?:^|[\\s(;,])\`?(${ids.map(esc).join('|')})\`?\\s*:`, 'g'))] : [];
        const own = new Map();
        labels.forEach((m, k) => own.set(m[1], sceneRefs(all.slice(m.index + m[0].length, labels[k + 1]?.index ?? all.length), cutKeys)));
        const outside = labels.length ? sceneRefs(all.slice(0, labels[0].index), cutKeys) : null;
        ids.forEach((id, k) => {
          const old = from ?? state.get(id) ?? {};
          const refs = own.has(id) ? own.get(id) : outside ?? (each ? [c.refs[k]] : c.refs);
          // a mark guessed from the words of a "what changed" table does not overrule an older row's written mark
          const weak = c.guessed && old.kind && !old.guessed;
          // a row that points back but names this shot's scene ("fin: FACIAL S5") marks an unmarked shot a copy
          const kind = weak ? old.kind : c.kind ?? old.kind ?? (c.inherit && refs.length ? 'copy' : null);
          // the older row's scenes only when this row points back ("as before", "copy (as round 01)") or has no mark
          const keepOld = (c.inherit || c.kind == null || weak) && !refs.length;
          const next = {
            name: id, kind,
            refs: keepOld && old.refs?.length ? old.refs : refs,
            reason: kind === 'invented' ? (c.kind === 'invented' && !weak ? c.reason : old.reason) ?? '' : '',
            crowd: (c.crowd && !weak) || ((c.inherit || weak) && old.crowd) || kind === 'crowd',
            guessed: c.kind && !weak ? !!c.guessed : !!old.guessed,
            text: (c.inherit || c.kind == null || weak) && old.text ? `${all} [<- ${old.text.slice(0, 160)}]` : all,
            round: sec.title, line: r.line, times: (ids.length === 1 && t) || old.times || null,
            beat: [beatText, old.beat].filter(Boolean).join(' ; ').slice(0, 1200),
          };
          state.set(id, next);
          rowsByNo.set(no, next);
        });
      }
      if (tableNames.length) newestNames = tableNames;
    }
  }
  const list = (shots ?? newestNames.map(name => ({ name, at: null, end: null }))).map(s => {
    const m = state.get(s.name);
    return { name: s.name, at: s.at ?? m?.times?.[0] ?? null, end: s.end ?? m?.times?.[1] ?? null, kind: m?.kind ?? null,
      refs: m?.refs ?? [], reason: m?.reason ?? '', text: m?.text ?? '', beat: m?.beat ?? '', round: m?.round ?? '', line: m?.line ?? null,
      crowd: !!m?.crowd, guessed: !!m?.guessed };
  });
  return { shots: list, tables: used };
}

// -------------------------------------------------------------------------------------------- menu rows not used
/** Reason group of a "why not": dear | technical | story | time | low | other. */
export function reasonGroup(text) {
  const t = String(text ?? '').toLowerCase();
  if (/\bdear\b|no (lord|place|set|cast)|not in the cast|second place|new place|new set|set piece|rider cast|world has none|has none of them|cost of a second clip|built into|needs? .{0,40}(built|a new set|a new place|a place)|another clip|other clip's world/.test(t)) return 'dear';
  if (/stor(y|ies)|would tell more|does not fit|doesn't fit|geography|spend it|would be invented|is heard, not shown|not a beaten army|names no|no hand is named|arms at rest|the user's approved|approved (two-shot|composition)|no battle in|no fear, meal|never drawn up|about (himself|themselves)|on purpose|two places at once|stand in two places/.test(t)) return 'story';
  if (/no (kit|call|skill|test) |no test scene|no test has|cannot|can't|technical|a bug|engine|not built|new arm move|draws?\b.*budget|no gesture/.test(t)) return 'technical';
  if (/not this round|next pass|later round|left for|not yet|too short|would be cut|time|for little gain|\d(\.\d)? s\b/.test(t)) return 'time';
  if (/\blow\b/.test(t)) return 'low';
  return 'other';
}
export const GROUP_TITLES = { dear: 'dear (no place or cast for it)', technical: 'a technical block', story: 'the story', time: 'time (left for a later round)', low: 'low value', other: 'other or not said' };

const usedStatus = cell => {
  const c = String(cell ?? '').replace(/\*\*/g, '').trim().toLowerCase();
  if (/^yes\b/.test(c)) return 'yes';
  if (/^(in part|partly|half)\b/.test(c) || /\byes\b.*\bno\b/.test(c)) return 'part';
  if (/^(no|not|skipped|dear|none)\b/.test(c)) return 'no';
  return c ? 'other' : 'empty';
};

/** The menu tables' and menu-pass paragraphs' rows: [{ scene, beat, used: yes|part|no, why, round, refs }]. */
export function menuRows(md, cutKeys = {}) {
  const out = [];
  for (const sec of orderSections(parseSections(md))) {
    for (const tb of parseTables(sec.body)) {
      const H = tb.header.map(h => h.replace(/\*\*/g, '').trim().toLowerCase());
      if (!/^scene/.test(H[0] ?? '')) continue;
      const u = H.findIndex(h => /^used/.test(h)), w = H.findIndex(h => /why/.test(h)), b = H.findIndex(h => /beat/.test(h));
      if (u < 0) continue;
      for (const r of tb.rows) {
        const used = usedStatus(r.cells[u]);
        const why = [w >= 0 ? r.cells[w] : '', used !== 'yes' ? (r.cells[u] ?? '').replace(/^\**\s*(not yet|not this round|not used|in part|no)\b\s*\**[:;,]?\s*/i, '') : ''].filter(Boolean).join(' ; ');
        out.push({ scene: r.cells[0], beat: b >= 0 ? r.cells[b] : '', used, why, round: sec.title, refs: sceneRefs(r.cells[0], cutKeys) });
      }
    }
    // "**Menu pass:** A (used, `pov`); B (not this round, medium, left for the next); C (`rc`: not used, low: ...)."
    for (const m of sec.body.matchAll(/\*\*Menu pass:?\*\*:?\s*([^\n]+)/gi)) {
      for (const item of splitTop(m[1])) {
        const st = /\bnot (used|made|this round)\b|\bnot yet\b|\bskipped\b|\bno\b/i.test(item) ? 'no' : /\bused\b|\byes\b/i.test(item) ? 'yes' : 'other';
        const why = (/\(([^]*)\)\s*\.?$/.exec(item) ?? [])[1] ?? '';
        out.push({ scene: item.replace(/\s*\([^]*\)\s*\.?$/, '').trim(), beat: '', used: st, why, round: sec.title, refs: sceneRefs(item, cutKeys) });
      }
    }
    // "Jura's shelter ("..."): **not made**. It needs a Jura lord who is not in the cast ..."
    for (const m of sec.body.matchAll(/([^.\n|]{8,200}?)\s*:?\s*\*\*not made\*\*\.?\s*([^\n|]{0,400})/gi)) {
      out.push({ scene: m[1].trim(), beat: '', used: 'no', why: m[2].trim(), round: sec.title, refs: sceneRefs(m[1], cutKeys) });
    }
  }
  return out;
}
/** Split on ";" outside brackets. */
const splitTop = s => { const out = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(') d++; if (ch === ')') d = Math.max(0, d - 1); if (ch === ';' && !d) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out.filter(Boolean); };

// ---------------------------------------------------------------------------------------------- the scene menu
let MENU = null;
/** The scene menu: menu.json, each test's CUT (from its story module) and the drawn shots.json. Cached. */
export async function loadMenu(root = ROOT) {
  if (MENU) return MENU;
  const file = path.join(root, 'film', 'references', 'skill-tests', 'menu', 'menu.json');
  const menu = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  const tests = {}, cutKeys = {};
  for (const [name, e] of Object.entries(menu)) {
    let cut = [];
    if (e.story) {
      try { cut = (await import(pathToFileURL(path.join(root, 'src', 'cinema', 'skillTests', `${e.story}Story.js`)).href)).CUT ?? []; } catch { cut = []; }
    }
    const sj = path.join(root, 'outputs', 'references', 'skill-tests', 'menu', name, 'shots.json');
    const shots = existsSync(sj) ? JSON.parse(readFileSync(sj, 'utf8')) : null;
    tests[name] = { scenes: e.scenes ?? [], cut: cut.map(c => ({ id: c.id, act: c.act, name: c.name, at: +c.at })), shots: shots?.shots ?? [], to: shots?.to ?? null };
    for (const c of cut) if (c.id) (cutKeys[c.id] ??= []).includes(name) || cutKeys[c.id].push(name);
  }
  MENU = { tests, cutKeys };
  return MENU;
}

/**
 * Where a scene reference is in its test: { from, to, how } in test seconds, or null. The key (a CUT id) first, then
 * the ids: a menu.json scene (S14; consecutive ids joined: S21/S22), an act (V: its CUT entries, or the shots named
 * "V: ..."), a name prefix (crowd-shots' C1, the camera test's "12 Flash"), a shot number.
 */
export function sceneSpan(ref, menu) {
  const T = menu?.tests?.[ref.test];
  if (!T) return null;
  const end = T.to ?? Math.max(0, ...T.scenes.map(s => s[2]), ...T.shots.map(s => s.end ?? 0));
  const cutEnd = k => T.cut[k + 1]?.at ?? end;
  if (ref.key) {
    const k = T.cut.findIndex(c => c.id === ref.key);
    if (k >= 0) return { from: T.cut[k].at, to: cutEnd(k), how: `cut \`${ref.key}\`` };
  }
  const ids = ref.ids ?? [];
  const sc = ids.map(id => T.scenes.findIndex(s => normId(s[0]).toLowerCase() === normId(id).toLowerCase()));
  if (ids.length && sc[0] >= 0) {
    let last = sc[0];
    for (let k = 1; k < sc.length && sc[k] === last + 1; k++) last = sc[k];
    return { from: T.scenes[sc[0]][1], to: T.scenes[last][2], how: `menu ${T.scenes[sc[0]][0]}${last > sc[0] ? `-${T.scenes[last][0]}` : ''}` };
  }
  // "FACIAL S3" names S3a-S3e
  const sub = ids.length === 1 ? T.scenes.filter(s => new RegExp(`^${esc(normId(ids[0]))}[a-e]$`, 'i').test(s[0])) : [];
  if (sub.length) return { from: sub[0][1], to: sub.at(-1)[2], how: `menu ${sub[0][0]}-${sub.at(-1)[0]}` };
  const id = ids[0];
  if (!id) return null;
  if (/^[IVX]+$/.test(id)) {
    const ks = T.cut.map((c, k) => (c.act === id ? k : -1)).filter(k => k >= 0);
    if (ks.length) return { from: T.cut[ks[0]].at, to: cutEnd(ks.at(-1)), how: `act ${id}` };
    const sh = T.shots.filter(s => new RegExp(`^${id}\\s*[:·]`).test(s.name));
    if (sh.length) return { from: sh[0].at, to: sh.at(-1).end, how: `act ${id}` };
  }
  const n = /^shot (\d+)$/.exec(id);
  if (n) { const s = T.shots.find(x => x.n === +n[1]); if (s) return { from: s.at, to: s.end, how: `shot ${n[1]}` }; }
  const pre = T.shots.filter(s => new RegExp(`^${esc(id)}\\b`).test(s.name));
  if (pre.length) return { from: pre[0].at, to: pre.at(-1).end, how: `shot "${pre[0].name.slice(0, 30)}"` };
  const pc = T.cut.findIndex(c => new RegExp(`^${esc(id)}\\b`).test(c.name ?? ''));
  if (pc >= 0) return { from: T.cut[pc].at, to: cutEnd(pc), how: `cut "${T.cut[pc].name.slice(0, 30)}"` };
  return null;
}

/** A clip's timeline shots [{ name, at, end }], or null. */
export async function clipShots(dir) {
  const f = path.join(dir, 'timeline.js');
  if (!existsSync(f)) return null;
  try {
    const m = await import(pathToFileURL(f).href);
    const S = m.SHOTS;
    if (!Array.isArray(S)) return null;
    const END = m.END ?? S.end;
    return S.map((s, i) => ({ name: s.name, at: +s.at, end: +(S[i + 1]?.at ?? END ?? s.at) }));
  } catch { return null; }
}

// --------------------------------------------------------------------------------------- OPPS and AUDIT (optional)
const norm = s => String(s ?? '').toLowerCase().replace(/[*_`"“”‘’'.,!?;:()\[\]—–-]+/g, ' ').replace(/\s+/g, ' ').trim();
const quotes = s => [...String(s).matchAll(/["“]([^"”]{6,}?)["”]/g)].map(m => norm(m[1])).filter(q => q.split(' ').length >= 3);

/** A scene-max OPPS file's rows: [{ no, beat, now, scene, value, refs }]. */
export function oppsRows(md, cutKeys = {}) {
  const out = [];
  for (const tb of parseTables(md)) {
    const H = tb.header.map(h => h.toLowerCase());
    const sc = H.findIndex(h => /test scene/.test(h)), v = H.findIndex(h => /^value/.test(h)), b = H.findIndex(h => /^beat/.test(h));
    if (sc < 0 || v < 0) continue;
    const nc = H.findIndex(h => h === '#');
    tb.rows.forEach((r, k) => {
      const beat = r.cells[b] ?? '';
      const no = nc >= 0 ? (r.cells[nc] ?? '').replace(/\D/g, '') : ((/^\s*(\d+)\./.exec(beat) ?? [])[1] ?? String(k + 1));
      out.push({ no: +no || k + 1, beat, scene: r.cells[sc] ?? '', value: (r.cells[v] ?? '').replace(/\*\*/g, '').trim(), refs: sceneRefs(r.cells[sc], cutKeys) });
    });
  }
  return out;
}

/** What the plan says of OPPS row n: { status: made | not made | unknown, why }. */
export function oppsStatus(md, row, planShots, menu) {
  const lines = String(md).split(/\r?\n/);
  let made = null, notMade = null;
  const reRow = /\b(?:OPPS(?:-clip\d+)?(?:\.md)?`?\s+)?rows?\s+((?:\d+(?:\s*\([^)]*\))?(?:\s*(?:,|and)\s*)?)+)/gi;
  lines.forEach(l => {
    for (const m of l.matchAll(reRow)) {
      const nums = [...m[1].matchAll(/(\d+)/g)].map(x => +x[1]);
      if (!nums.includes(row.no)) continue;
      // the sentence or table cell round the mention
      const at = m.index, a = Math.max(l.lastIndexOf('|', at), l.lastIndexOf('. ', at)), z = [l.indexOf('|', at + 1), l.indexOf('. ', at + m[0].length)].filter(x => x > 0);
      const ctx = l.slice(a + 1, z.length ? Math.min(...z) : l.length);
      const cells = l.startsWith('|') ? l.split('|').map(c => c.trim()) : [];
      const usedCell = cells.length > 4 ? cells[3] : '';
      if (/not taken|not made|not yet|not this round|left for|turned down|\bnot used\b|left out/i.test(ctx) || /^\**(no|not)/i.test(usedCell)) notMade ??= ctx.replace(/\*\*/g, '').trim();
      else if (/^#|^\*\*|made|built|shown|used|yes|copy|seen/i.test(l.trim()) || /^yes/i.test(usedCell)) made ??= ctx.trim();
    }
  });
  if (made && !notMade) return { status: 'made', why: made };
  if (notMade && !made) return { status: 'not made', why: notMade };
  if (made && notMade) return { status: 'made', why: `${made} (earlier: ${notMade})` };
  // no mention: a shot whose mark copies the same test scene counts as made
  for (const s of planShots) {
    for (const r of s.refs) for (const o of row.refs) {
      if (r.test !== o.test) continue;
      if ((o.key && r.key === o.key) || (o.ids.length && o.ids.some(i => r.ids.includes(i)))) return { status: 'made', why: `copied in \`${s.name}\`` };
    }
  }
  // the same test and the same backticked call in a shot's mark ("ARM_ACTING III `shade`" made as "G5 `shade`")
  const GENERIC = /^(frameFor|framedShot|fewSharp|twoSharp|pushIn|travelCam|impactCam|shotKind|deepLens|fewLens|route|createArcher|createMount|ridePath)$/;
  const ticks = s => new Set([...String(s).matchAll(/`([A-Za-z][A-Za-z0-9.]{3,})`/g)].map(m => m[1].replace(/^G\./, '')).filter(t => !GENERIC.test(t) && !/\.js/.test(t)));
  const mine = ticks(row.scene);
  for (const s of planShots) {
    if (!s.refs.some(r => row.refs.some(o => o.test === r.test))) continue;
    const theirs = ticks(s.text);
    const both = [...mine].find(t => theirs.has(t) && !planShots.some(p => p.name === t));
    if (both) return { status: 'made', why: `\`${s.name}\` (\`${both}\`)` };
  }
  // the beat's quoted words under a shot of the plan ("under \"...\"")
  const qs = quotes(row.beat);
  if (qs.length && planShots.some(s => qs.some(q => norm(`${s.beat} ${s.text}`).includes(q)))) return { status: 'made', why: 'its words have a shot in the plan' };
  return { status: 'unknown', why: '' };
}

/** Two scene lists name the same scene: one test, and the same CUT key or a shared id. */
export const sameScene = (a, b) => a.some(x => b.some(y => x.test === y.test && ((x.key && x.key === y.key) || x.ids.some(i => y.ids.includes(i)))));

/** The captions-dialogue AUDIT's open proposals per clip: [{ clip, id, words, proposal, cost, pri }]. */
export function auditRows(md) {
  const out = [];
  let clip = null;
  const lines = String(md).split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const h = /^###\s+Clip\s+(\d+)/i.exec(lines[i]);
    if (h) { clip = +h[1]; continue; }
    if (clip == null || !/^\|/.test(lines[i])) continue;
    const cells = lines[i].replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map(c => c.trim());
    if (cells.length < 7 || /^id$/i.test(cells[0]) || /^-+$/.test(cells[0])) continue;
    const proposal = cells[5].replace(/\*\*/g, '');
    if (/^(shown|stay)\b/i.test(proposal) && !/\boptional\b/i.test(proposal)) continue;
    if (/^—?$/.test(proposal)) continue;
    const costs = [...proposal.matchAll(/\b(cheap-medium|cheap|medium|dear)\b/gi)].map(m => m[1].toLowerCase());
    out.push({ clip, id: cells[0], words: cells[1], proposal, cost: costs.at(-1) ?? '', pri: cells[6].replace(/\*\*/g, ''), optional: /^stay\b/i.test(proposal) });
  }
  return out;
}

/** What the clip's plan says of an AUDIT row: made (a shot under its words), not made (with the plan's why), or open. */
export function auditStatus(planMd, planShots, row, menu) {
  const words = norm(row.words).split(/\s*…\s*|\s*\.\.\.\s*/).join(' ');
  const frags = String(row.words).split(/…|\.\.\./).map(norm).filter(f => f.split(' ').length >= 3);
  const hit = q => q.split(' ').length >= 3 && (frags.some(f => f.includes(q) || q.includes(f)) || words.includes(q));
  for (const r of menuRows(planMd, menu?.cutKeys)) {
    if (r.used === 'no' && quotes(`${r.scene} ${r.beat}`).some(hit)) return { status: 'not made', why: r.why || r.scene };
  }
  for (const s of planShots) if (quotes(`${s.beat} ${s.text}`).some(hit) && /\bunder\b|cutaway|flash/i.test(`${s.beat} ${s.text}`)) return { status: 'made', why: `\`${s.name}\`` };
  return { status: 'open', why: '' };
}

// ------------------------------------------------------------------------------------------------------- the run
const fmt = x => (x == null ? '' : (+x).toFixed(1));
const cellSafe = s => String(s ?? '').replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
const short = (s, n = 220) => { const t = cellSafe(s); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };
const refText = refs => refs.map(r => `${r.test} ${[...r.ids, r.key ? `\`${r.key}\`` : ''].filter(Boolean).join(' ')}`.trim()).join(' + ');

export async function shareOfClips(clipsDir, { opps = null, audit = null, only = null } = {}) {
  const menu = await loadMenu();
  const dirs = readdirSync(clipsDir, { withFileTypes: true }).filter(d => d.isDirectory() && /^clip\d+$/.test(d.name))
    .map(d => d.name).sort((a, b) => +a.slice(4) - +b.slice(4)).filter(d => !only || only.includes(+d.slice(4)));
  const auditList = audit && existsSync(audit) ? auditRows(readFileSync(audit, 'utf8')) : [];
  const clips = [];
  for (const d of dirs) {
    const dir = path.join(clipsDir, d), planFile = path.join(dir, 'ANNOTATED_STORY.md');
    if (!existsSync(planFile)) continue;
    const md = readFileSync(planFile, 'utf8');
    const shots = await clipShots(dir);
    const plan = resolvePlan(md, shots, menu.cutKeys);
    for (const s of plan.shots) s.spans = s.refs.map(r => sceneSpan(r, menu));
    const n = +d.slice(4);
    const menuList = menuRows(md, menu.cutKeys);
    // the newest word on each menu scene wins
    const byScene = new Map();
    for (const r of menuList) byScene.set(norm(r.scene).slice(0, 60), r);
    const notMade = [...byScene.values()].filter(r => r.used === 'no' || r.used === 'part').map(r => ({ clip: n, source: 'menu', scene: r.scene, beat: r.beat, why: r.why, part: r.used === 'part', round: r.round }));
    const oFile = opps && path.join(opps, `OPPS-${d}.md`);
    // an OPPS row the plan's menu table answers (the same scene, or "row N" in its why) is that menu row: not listed twice
    const rowNo = (r, k) => new RegExp(`\\brows?\\s+(?:\\d+[^|.;]*?\\b(?:and|,)\\s*)?${k}\\b`, 'i').test(`${r.why} ${r.scene}`);
    const oppsList = oFile && existsSync(oFile) ? oppsRows(readFileSync(oFile, 'utf8'), menu.cutKeys).map(r => {
      const m = [...byScene.values()].reverse().find(x => rowNo(x, r.no) || (x.refs.length && r.refs.length && sameScene(x.refs, r.refs)));
      if (m) return { ...r, status: m.used === 'yes' ? 'made' : 'in menu', why: m.why };
      return { ...r, ...oppsStatus(md, r, plan.shots, menu) };
    }) : [];
    for (const r of oppsList) if (r.status === 'not made' || r.status === 'unknown') notMade.push({ clip: n, source: `OPPS row ${r.no} (${r.value || '?'})`, scene: r.scene, beat: r.beat, why: r.why || (r.status === 'unknown' ? 'the plan does not answer it' : ''), unanswered: r.status === 'unknown' });
    const auditOpen = auditList.filter(a => a.clip === n).map(a => ({ ...a, ...auditStatus(md, plan.shots, a, menu) }));
    const counts = { shots: plan.shots.length, copy: 0, lens: 0, crowd: 0, invented: 0, unmarked: 0, named: 0, crowdCopies: 0 };
    for (const s of plan.shots) {
      if (s.kind === 'copy') { counts.copy++; if (s.spans.some(Boolean)) counts.named++; if (s.crowd) counts.crowdCopies++; }
      else if (s.kind && counts[s.kind] != null) counts[s.kind]++;
      else counts.unmarked++;
    }
    clips.push({ clip: n, dir: d, timeline: !!shots, tables: plan.tables, shots: plan.shots, counts, notMade, opps: oppsList, audit: auditOpen });
  }
  return { clips, menu };
}

export function shareMarkdown({ clips }, { title = 'Skill share', cmd = '' } = {}) {
  const T = { shots: 0, copy: 0, lens: 0, crowd: 0, invented: 0, unmarked: 0, named: 0 };
  const pct = (a, b) => (b ? `${Math.round(100 * a / b)}%` : '-');
  const rows = clips.map(c => {
    for (const k of Object.keys(T)) T[k] += c.counts[k] ?? 0;
    const k = c.counts;
    return `| ${c.clip} | ${k.shots} | **${k.copy} / ${k.shots}** (${pct(k.copy, k.shots)}) | ${k.named} | ${k.lens} | ${k.crowd} | ${k.invented} | ${k.unmarked} | ${k.copy + k.lens} / ${k.shots} | ${c.timeline ? '' : 'no timeline.js'}${c.tables ? '' : ' no shot table'} |`;
  });
  const inv = clips.flatMap(c => c.shots.filter(s => s.kind === 'invented').map(s => `| ${c.clip} | \`${s.name}\` | ${fmt(s.at)}-${fmt(s.end)} | ${short(s.reason || s.text, 260)}${s.guessed ? ' (guessed: no mark)' : ''} | ${short(s.round, 60)} |`));
  const loose = clips.flatMap(c => c.shots.filter(s => s.kind === 'copy' && !s.spans.some(Boolean)).map(s => `| ${c.clip} | \`${s.name}\` | ${s.refs.length ? `${refText(s.refs)}: not found in the menu` : 'no test scene named'} | ${short(s.text, 200)} |`));
  const unmarked = clips.flatMap(c => c.shots.filter(s => !s.kind).map(s => `\`${c.clip}:${s.name}\``));
  const nm = clips.flatMap(c => c.notMade).map(r => ({ ...r, group: reasonGroup(`${r.why} ${r.source}`) }));
  const groups = Object.keys(GROUP_TITLES).map(g => ({ g, rows: nm.filter(r => r.group === g && !r.unanswered) }));
  const unanswered = nm.filter(r => r.unanswered);
  const audit = clips.flatMap(c => c.audit.filter(a => a.status !== 'made'));
  const byCost = ['dear', 'medium', 'cheap-medium', 'cheap', ''].map(k => ({ k, rows: audit.filter(a => a.cost === k) }));
  const nmCount = groups.map(x => `${x.rows.length} ${x.g}`).join(', ');
  const L = [];
  L.push(`# ${title}`, '');
  L.push(`Made by \`node film/scripts/skill-share.mjs${cmd ? ` ${cmd}` : ''}\` on ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC, from each clip's \`ANNOTATED_STORY.md\` and \`timeline.js\` (no page, no frames). ` +
    'Every shot keeps the mark of the newest plan row that names it (rounds ordered by date and B-note; "as before", "kept" and "as round N" take the older mark). ' +
    '**copy** = a test scene\'s moves; **named** = copies whose scene the scene menu finds (`film/references/skill-tests/menu/menu.json`, the tests\' CUT ids); **lens** = the test\'s lens only; ' +
    '**crowd** = the army or crowd kit\'s copies; **invented** = the clip\'s own; **unmarked** = no plan row names the shot. The share is copies / shots; the column after it counts lens-only shots with them. ' +
    'The canonical mark is `film/guides/SKILL_CALLS.md` rule 0.', '');
  L.push('## The episode', '');
  L.push('| Clip | Shots | Share: copies / shots | Copies with a named scene | Lens only | Crowd | Invented | Unmarked | Copies + lens | Notes |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |', ...rows);
  L.push(`| **all** | ${T.shots} | **${T.copy} / ${T.shots}** (${pct(T.copy, T.shots)}) | ${T.named} | ${T.lens} | ${T.crowd} | ${T.invented} | ${T.unmarked} | ${T.copy + T.lens} / ${T.shots} (${pct(T.copy + T.lens, T.shots)}) | |`, '');
  L.push(`**Counts:** ${T.invented} invented shots; ${T.copy - T.named} copies whose scene is not named or not found; ${T.unmarked} unmarked shots; ${nm.length - unanswered.length} menu or OPPS rows not made (${nmCount}); ${unanswered.length} OPPS rows the plan does not answer${audit.length ? `; ${audit.length} open proposals of the captions-dialogue audit` : ''}.`, '');
  L.push(`## Invented shots (${inv.length})`, '', '| Clip | Shot | Film s | Why (the plan\'s words) | Plan round |', '| --- | --- | --- | --- | --- |', ...inv, '');
  L.push(`## Copies with no scene the menu finds (${loose.length})`, '', 'A copy should name its test and scene (`copy of DRUMMING S14`, `copy of HORSE_RIDING S8 \\`struck4\\``) so its parity sheet can be made (`parity-from-plan.mjs`).', '',
    '| Clip | Shot | What is missing | The mark |', '| --- | --- | --- | --- |', ...loose, '');
  if (unmarked.length) L.push(`## Shots no plan row names (${unmarked.length})`, '', unmarked.join(', '), '');
  L.push(`## Not made, by reason (${nm.length - unanswered.length})`, '', 'From each clip\'s menu table or menu-pass paragraph (rows used "no", "not yet", "not this round", "not made", "in part") and the scene-max OPPS rows the plan turned down. The newest word on a scene wins.', '');
  for (const { g, rows: rs } of groups) {
    if (!rs.length) continue;
    L.push(`### ${GROUP_TITLES[g]} (${rs.length})`, '', '| Clip | Scene | Beat | Why not | From |', '| --- | --- | --- | --- | --- |',
      ...rs.map(r => `| ${r.clip} | ${short(r.scene, 160)} | ${short(r.beat, 120)} | ${short(r.why, 260)}${r.part ? ' (in part)' : ''} | ${r.source === 'menu' ? short(r.round, 50) : r.source} |`), '');
  }
  if (unanswered.length) L.push(`### OPPS rows the plan does not answer (${unanswered.length})`, '', 'Not named as taken or turned down in the plan, and no shot copies their scene: made under another name, or forgotten.', '',
    '| Clip | Row | Scene | Beat |', '| --- | --- | --- | --- |', ...unanswered.map(r => `| ${r.clip} | ${r.source} | ${short(r.scene, 180)} | ${short(r.beat, 160)} |`), '');
  if (audit.length) {
    L.push(`## Open proposals of the captions-dialogue audit (${audit.length})`, '', 'Rows of its section B with a proposal (not "shown", not a plain "stay") that the clip\'s plan has not yet made: no shot row under the line\'s words. By its cost.', '');
    for (const { k, rows: rs } of byCost) {
      if (!rs.length) continue;
      L.push(`### ${k || 'no cost given'} (${rs.length})`, '', '| Clip | Line | Proposal | Pri | Plan |', '| --- | --- | --- | --- | --- |',
        ...rs.map(a => `| ${a.clip} | ${cellSafe(a.id)} | ${short(a.proposal, 240)} | ${cellSafe(a.pri)} | ${a.status === 'not made' ? `not made: ${short(a.why, 160)}` : 'open'} |`), '');
    }
  }
  L.push('## Every shot\'s mark', '', 'The plan row each mark comes from is in the last column; a mark in brackets `[<- ...]` was taken from an older row.', '');
  for (const c of clips) {
    L.push(`### Clip ${c.clip}: ${c.counts.copy} / ${c.counts.shots}`, '', '| Shot | Film s | Mark | Test scene (where in the test) | Plan round |', '| --- | --- | --- | --- | --- |');
    for (const s of c.shots) {
      const where = s.refs.map((r, k) => `${refText([r])}${s.spans[k] ? ` (${s.spans[k].from.toFixed(2)}-${s.spans[k].to.toFixed(2)} s)` : ' (not found)'}`).join('; ');
      L.push(`| \`${s.name}\` | ${fmt(s.at)}-${fmt(s.end)} | ${s.kind ?? 'unmarked'}${s.crowd && s.kind !== 'crowd' ? ' + crowd' : ''}${s.guessed ? ' (guessed)' : ''} | ${where} | ${short(s.round, 60)} |`);
    }
    L.push('');
  }
  return L.join('\n');
}

async function main() {
  const args = process.argv.slice(2), opt = (k, d) => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
  const dir = args.find(a => !a.startsWith('--'));
  if (!dir) { console.error('usage: skill-share.mjs <clips dir> [--out=<SHARE.md>] [--opps=<dir>] [--audit=<AUDIT.md>] [--json=<file>] [--clips=1,10]'); process.exit(2); }
  const only = opt('clips') ? opt('clips').split(',').map(Number) : null;
  const res = await shareOfClips(path.resolve(dir), { opps: opt('opps') ? path.resolve(opt('opps')) : null, audit: opt('audit') ? path.resolve(opt('audit')) : null, only });
  const out = path.resolve(opt('out', path.join(dir, '..', 'SHARE.md')));
  mkdirSync(path.dirname(out), { recursive: true });
  const cmd = args.map(a => (/\s/.test(a) ? `"${a}"` : a)).join(' ');
  writeFileSync(out, shareMarkdown(res, { title: opt('title', `Skill share of ${path.basename(path.resolve(dir, '..'))}`), cmd }));
  if (opt('json')) writeFileSync(path.resolve(opt('json')), JSON.stringify(res.clips.map(c => ({ ...c, shots: c.shots.map(s => ({ ...s })) })), null, 1));
  const T = res.clips.reduce((t, c) => ({ shots: t.shots + c.counts.shots, copy: t.copy + c.counts.copy, inv: t.inv + c.counts.invented }), { shots: 0, copy: 0, inv: 0 });
  console.log(`${res.clips.length} clips: ${T.copy} / ${T.shots} shots copy a test scene, ${T.inv} invented -> ${path.relative(process.cwd(), out)}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
