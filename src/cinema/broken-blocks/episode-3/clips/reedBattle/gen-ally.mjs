// Regenerates reedBattle/allyWorld.js from the alliance-rush test's film (run from src/cinema: node broken-blocks/episode-3/clips/reedBattle/gen-ally.mjs).
// The battle of Reedford (B-10, 2026-12-18), the alliance-rush test's half: Chu with its dragon against the alliance of Qi, Luvale and Jin's piglins with their hoglins and
// Qi's horse: the whole world (its battle, cast, copies, hoglins, dragon, breath, set pieces, hide sets, faces and shot directors) in one function that takes the episode's
// stage and a Group for the scene (yanBattle/gen-world.mjs and clips/gen-magicWorld.mjs are the models). Left out: the test's own stage, field (the plain: Reedford's own
// land is under it), sky, light, look rig, sound, physics bake and compaction (the clip makes its own). Added: drawAt(id, s, t) (a test shot's pieces at a battle second of
// the clip's choice), the env hooks (env.only: the test shots whose hide sets are made; env.alter(state, s): the clip's own state for a copy, e.g. Chu landing from its
// boats; env.dragonFeet).
import fs from 'fs';
const src = fs.readFileSync('skillTests/allianceRushFilm.js', 'utf8').replace(/\r\n/g, '\n').split('\n');
const find = (re, from = 0) => { const i = src.findIndex((l, k) => k >= from && re.test(l)); if (i < 0) throw new Error('nf ' + re); return i; };
const iF = find(/^const F = 1 \/ FPS/), iField = find(/^\/\/ -+ the field, built after/), iEvents = find(/^for \(const e of \[\.\.\.ctx\.events/), iFaces = find(/^\/\/ -+ faces: one script/), iShots = find(/^\/\/ -+ the shots: the pieces/), iHide = find(/^let HIDE_NOW/), iReset = find(/^function reset\(\)/);
const fixImport = l => l.replace(/from '([^']+)'/, (m, p) => `from '${p.startsWith('./') ? '../../../../skillTests/' + p.slice(2) : p.startsWith('../../') ? '../../../../../' + p.slice(6) : p.startsWith('../') ? '../../../../' + p.slice(3) : p}'`);
const DROP = /claudeStage|claudeDirector|cineLook|epicSound|allianceRushField|claudeSound|cineCompact|cineBake|createBake/;
const imports = src.slice(0, iF).filter(l => /^import /.test(l) && !DROP.test(l)).map(fixImport);
let s = [...src.slice(iF, iField), ...src.slice(iEvents, iFaces), ...src.slice(iFaces, iShots), ...src.slice(iHide, iReset + 1)].join('\n');
const rep = (x, y) => { if (!s.includes(x)) throw new Error('nf ' + x.slice(0, 90)); s = s.replace(x, y); };
const rx = (re, y) => { if (!re.test(s)) throw new Error('nf ' + re); s = s.replace(re, y); };
// ---- the set: the episode's stage (for the test's questions about blocks) and the group; the director is the clip's
rep("const stage = await createStage({ seed: 6127, chunks: 6, cine: true });\nconst { scene } = stage; stage.groundAt = x => groundY(x);   // (the director reads it when it is made: Chu's terrace, the arc off its bank, the field)", "const stage = env.stage, scene = env.group;");
rep("const D = await createDirector({ story, stage, cast, audioDir: null });", "const D = await env.makeDirector(cast);   // (the clip sets stage.groundAt = groundY round this call: the director reads it when it is made)");
// ---- the cast: the clip may re-dress it (env.dress: the episode's own faces and gear where they differ)
rep("const TPL = await buildTemplates();", "const TPL = await buildTemplates();\nawait env.dress?.({ P, H, G, TPL });");
// ---- who the copies leave out: only for the test shots the clip uses (env.only), the rest empty
rep("const { HIDE, report: HIDE_REPORT } = hideSets({ CUT, END_OF, pieces, B, WARP, cast, horses: beasts, fps: FPS });", "const USED = env.only ? CUT.filter(sh => env.only.includes(sh.id)) : CUT;\nconst { HIDE, report: HIDE_REPORT } = hideSets({ CUT: USED, END_OF, pieces, B, WARP, cast, horses: beasts, fps: FPS });\nfor (const sh of CUT) HIDE[sh.id] ??= new Set();");
rep("for (const sh of CUT) { const pc = pieces[sh.id], set = HIDE[sh.id]; let n = 0;", "for (const sh of USED) { const pc = pieces[sh.id], set = HIDE[sh.id]; let n = 0;");
rep("log('copies left out by shot: '", "if (env.quiet !== true) log('copies left out by shot: '");
// ---- the clip's own state for a copy (Chu landing from its boats before the test's first second), else the breath's
rep("const alter = (st, s) => { const b = BURNT.get(st.id);", "const alter = (st, s) => { const own = env.alter?.(st, s); if (own) return own; const b = BURNT.get(st.id);");
// ---- the directors: the test's, and drawAt(id, s, t) for a battle second of the clip's choice (faces and beats read the test's film second t of the shot)
rx(/const directors = Object\.fromEntries\(CUT\.map\(sh => \[sh\.id, t => \{\n  const pc = pieces\[sh\.id\], s = sOf\(sh, t\); ctx\.now = t; HIDE_NOW = HIDE\[sh\.id\];/, "function drawAt(id, s, t = TT[id] + (s - S0[id]), o = {}) {\n  const pid = o.pose ?? id, pc = pieces[pid]; ctx.now = t; HIDE_NOW = o.hide ?? HIDE[pid];");
rep("crowds.draw(s, { hide: id => (!TOP && HIDE_NOW.has(id)) || goneAt(id, t), mod: pc.crowd?.mod, alter, drop: (e, st) => back.near(e.x, e.z, s) });", "if (!o.noCrowd) crowds.draw(s, { hide: id => HIDE_NOW.has(id) || goneAt(id, t), mod: pc.crowd?.mod, alter: o.alter ? (st, s2) => o.alter(st, s2) ?? alter(st, s2) : alter, drop: (e, st) => o.drop?.(e, st, s) || env.drop?.(e, st, s) || back.near(e.x, e.z, s) }); else crowds.hideAll();");
rx(/  faces\(t\); settle\(\);\n\}\]\)\);/, "  faces(t); settle();\n}\nconst directors = Object.fromEntries(CUT.map(sh => [sh.id, t => drawAt(sh.id, sOf(sh, t), t)]));");
rep("  if (s >= S0.clashB - 1e-6) back.draw(s); else back.hide();", "  if (s >= S0.clashB - 1e-6 && !o.noCrowd) back.draw(s); else back.hide();");
s = s.replace(/^.*field: \$\{LAND\}.*$/gm, "");
s = s.replace(/\bTOP\b/g, 'TOP_OFF');
s = s.replace("const QUERY = new URLSearchParams(location.search), t0 = performance.now();", "const t0 = performance.now(), TOP_OFF = null;");
// (E, clip 17, 2026-12-19, the lead's item 8, Opus F4: the arrows stay in the dragon's hide; the lead let E change these lines of the world)
const STUCK_BLOCK = `// (E, clip 17, 2026-12-19, the lead's item 8, Opus F4: the arrows stay in the dragon's hide) the volley after the first: twelve arrows loosed by Qi's archers at 26.95-27.35, into its belly, chest,
// neck and flanks (the side the lenses under it see) at 27.7-28.2, and standing there, turned with the part they are in, in every piece after while it is drawn (clips 17-20). Before 26.95 nothing
// is drawn: clip 16's dragon is as it was. W.stuck: the list (each { t0, t1, from, to, part, local }).
const STUCK = (() => { const HITS = [['body', [.35, -.8, .5]], ['body', [-.4, -.8, -.6]], ['body', [.1, -.8, 1.5]], ['body', [-.45, -.35, 2.1]], ['body', [.5, -.5, 1.9]], ['neck', [.05, -.34, .1]],
    ['body', [.81, -.3, .2]], ['body', [-.81, -.4, -.9]], ['body', [.2, -.8, -1.5]], ['wingL', [1.2, -.05, -.3]], ['body', [-.81, -.2, 1.0]], ['neck', [-.1, -.3, -.2]]];
  const rnd = (i, k) => { const x = Math.sin((i + 1) * 91.7 + k * 47.3) * 43758.5453; return x - Math.floor(x); };
  return HITS.map(([part, local], i) => { const t0 = 26.95 + .4 * rnd(i, 1), t1 = t0 + .72 + .1 * rnd(i, 2), from = new T.Vector3(-31 + 4 * rnd(i, 3), GY + 1.6, -3 + 13 * rnd(i, 4));
    dragon.pose(DP.at(t1)); dragon.updateMatrixWorld(true); const o = dragon.hide(part), to = o.localToWorld(new T.Vector3(...local)), dir = to.clone().sub(from).normalize();
    return { t0, t1, from, to, dir, o, part, local, dl: dir.clone().transformDirection(o.matrixWorld.clone().invert()) }; }); })();
const stuckArrows = s => { const out = []; if (s < 26.95 || !dragon.visible) return out;
  for (const a of STUCK) { if (s < a.t0) continue;
    if (s < a.t1) { const u = (s - a.t0) / (a.t1 - a.t0), p = a.from.clone().lerp(a.to, u); p.y += 1.3 * 4 * u * (1 - u); out.push({ tip: [p.x, p.y, p.z], d: [a.dir.x, a.dir.y + .25 * (1 - 2 * u), a.dir.z], streak: 2.4, w: 3.4, len: 1.4 }); continue; }
    a.o.updateWorldMatrix(true, false); const p = a.o.localToWorld(new T.Vector3(...a.local)), d = a.dl.clone().transformDirection(a.o.matrixWorld); p.addScaledVector(d, .12); out.push({ tip: [p.x, p.y, p.z], d: [d.x, d.y, d.z], streak: 0, w: 3.2, len: 1.5 }); }
  return out; };
W.stuck = STUCK;`;
rep("log(`cast: ${cast.length} figures", STUCK_BLOCK + "\nlog(`cast: ${cast.length} figures");
rep("  arrows.show(W.dragonArrows ? W.dragonArrows(s) : []);", "  arrows.show([...(W.dragonArrows ? W.dragonArrows(s) : []), ...stuckArrows(s)]);   // (E, 2026-12-19: and the second volley's, below)");
// steady (2026-12-30): below
rep("let HIDE_NOW = new Set();\n", "// (2026-12-30, the user: \"a few soldiers suddenly showing up and disappear\"): who gives way to a fight behind, to the lens or to a clip's cleared strip was read\n// frame by frame, so men came and went in view. steady(draw, shots, end): the clip's director, run once through every shot; whoever is left out at any moment of a shot\n// is out for all of it, and a fight behind is there for all of a shot or none\nlet KEY = null, COLLECT = false; const LEFT = new Map(), FROM = new Map();\nfunction steady(draw, shots, end) {\n  const at = t => { const i = shots.findLastIndex(c => t >= c.at - 1e-6); return i < 0 ? 0 : i; };\n  shots.forEach((sh, i) => { KEY = i; LEFT.set(i, new Set()); const to = shots[i + 1]?.at ?? end; COLLECT = true;\n    try { for (let t = sh.at; t < to - 1e-6; t += 2 * F) draw(t); draw(Math.max(sh.at, to - F)); } finally { COLLECT = false; KEY = null; } });\n  return t => { KEY = at(t); try { return draw(t); } finally { KEY = null; } };\n}\nfunction slotsAt(s) { if (KEY === null) return null; if (!FROM.has(KEY)) FROM.set(KEY, s); const s0 = FROM.get(KEY), was = back.slots.map(sl => [sl.from, sl.to]);\n  for (const sl of back.slots) { const on = s0 >= sl.from && s0 < sl.to; sl.from = on ? -Infinity : Infinity; sl.to = Infinity; } return () => back.slots.forEach((sl, i) => { [sl.from, sl.to] = was[i]; }); }\nconst leaves = frame => (e, st) => { const now = !!frame(e, st); if (KEY === null) return now; const set = LEFT.get(KEY); if (COLLECT) { if (now) set.add(st.id); return now; } return set.has(st.id); };\nlet HIDE_NOW = new Set();\n");
rep("  if (s >= S0.clashB - 1e-6 && !o.noCrowd) back.draw(s); else back.hide();\n", "  const slotsBack = slotsAt(s);\n  if (s >= S0.clashB - 1e-6 && !o.noCrowd) back.draw(s); else back.hide();\n");
rep("drop: (e, st) => o.drop?.(e, st, s) || env.drop?.(e, st, s) || back.near(e.x, e.z, s) }); else crowds.hideAll();\n", "drop: leaves((e, st) => o.drop?.(e, st, s) || env.drop?.(e, st, s) || back.near(e.x, e.z, s)) }); else crowds.hideAll();\n  slotsBack?.();\n");
const out = `// GENERATED by clips/reedBattle/gen-ally.mjs from src/cinema/skillTests/allianceRushFilm.js (the alliance-rush test's world: its battle, cast, copies, hoglins, dragon, set pieces,
// hide sets, faces and shot directors), the battle of Reedford (B-10, 2026-12-18): the test's code kept as it is, in a function that takes the episode's stage and a Group for
// the scene, the clip's director (env.makeDirector); the field, sky, light, look, sound, physics bake and compaction are left out. Never edit by hand: change gen-ally.mjs.
${imports.join('\n')}
export async function createAllyWorld(env) {
${s.split('\n').map(l => '  ' + l).join('\n')}
  return { stage, scene, B, P, H, G, TPL, W, ctx, cast, horses, hogs, beasts, dragon, DP, breath, crowds, back, arrows, dust, clods, pieces, HIDE, GONE, goneAt, BURNT, alter, WARP, sOf, shotAt, CUT, S0, END_OF, TT, DT, PT, GY, groundY, FPS, story, D, drawAt, steady, directors, reset, faces, settle, script, HIDE_REPORT };
}
`;
fs.writeFileSync('broken-blocks/episode-3/clips/reedBattle/allyWorld.js', out); console.log(out.length);
