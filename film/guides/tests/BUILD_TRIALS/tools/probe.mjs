// BUILD_TRIALS: run an arm's shot modules on box figures in node, no browser, in seconds (PLAN.md section 3; HARNESS_API.md).
//   node film/guides/tests/BUILD_TRIALS/tools/probe.mjs <arm> [R03,R04] [--every=3] [--no-draw]
// For each shot: runtime errors of setup / hide / cam / pose / faces (with the stack's first line); on sampled frames, where
// each figure of `figs` lands in the frame (x, y from -1 to 1, its head in px of 1080), heads overlapping, figures outside
// the frame or not posed, the lens (distance, fov, f-number) and the blur of each of the few (px, share of the head), the
// copies a viewer could read after the harness's keepOut; the plan's events inside the shot's window; and three sketches
// (box figures, the game's horses, the copies as grey posts) in outputs/build-trials/<arm>/probe/<id>-f<NN>.png.
// Writes outputs/build-trials/<arm>/probe/report.json. Exit 1 when a shot module threw. Writes nothing outside the repo and
// spawns nothing, so it runs inside the DeepSeek sandbox (dsh workspace-write; PLAN.md section 11).
import * as T from 'three';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { REEL, FPS, clockOf, tauOf } from '../../../../../src/cinema/skillTests/trials/harness/reel.js';
import { GY, v, PT, FIELD, BANDS, HALDOR_KEYS, haldorAt, MEASURE, EAST, makeBattle, PLAN_IDS, RECIPES, QI_CAV } from '../../../../../src/cinema/skillTests/trials/harness/recipes.js';
import { createRiders } from '../../../../../src/cinema/skillTests/hammerAnvilRiders.js';
import { cutPoses } from '../../../../../src/cinema/skillTests/hammerAnvilJoust.js';
import { keepOut, focusOf } from '../../../../../src/cinema/skillTests/hammerAnvilFocus.js';
import * as IF from '../../../../../src/cinema/ironFigure.js';
import * as A from '../../../../../src/cinema/cineActing.js';
import * as S from '../../../../../src/cinema/cineSwordFight.js';
import * as AR from '../../../../../src/cinema/cineArchery.js';
import * as R from '../../../../../src/cinema/cineRide.js';
import * as CS from '../../../../../src/cinema/cineCrowdShots.js';
import * as SH from '../../../../../src/cinema/cineShots.js';
import * as CAM from '../../../../../src/cinema/cineCamera.js';
import * as AB from '../../../../../src/cinema/cineArmyBattle.js';
import { route } from '../../../../../src/cinema/cineGait.js';
import { boxFigure, blade, shieldBoard, draw, png } from '../../../../scripts/acting-strip-lib.mjs';

const args = process.argv.slice(2), arm = args.find(a => !a.startsWith('--'));
const only = args.filter(a => !a.startsWith('--'))[1]?.split(',').map(s => s.trim().toUpperCase()) ?? null;
const opt = (k, d) => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d, EVERY = +opt('every', 3), DRAW = !args.includes('--no-draw');
if (!arm) { console.error('usage: probe.mjs <arm> [R03,R04] [--every=3] [--no-draw]'); process.exit(2); }
const ROOT = path.resolve(import.meta.dirname, '../../../../..'); process.chdir(ROOT);
const OUT = path.join('outputs/build-trials', arm, 'probe'); mkdirSync(OUT, { recursive: true });
const F = 1 / FPS, t0 = Date.now(), r2 = x => +(+x).toFixed(2), short = e => `${e?.message ?? e} ${String(e?.stack ?? '').split('\n').find(l => /trials[\\/]/.test(l))?.trim() ?? ''}`.trim();

// ------------------------------------------------------------------ the battle, the box cast, the horses, the pool (the harness's, on boxes)
const HIDDEN = [], BATTLE = makeBattle(HIDDEN);
const CAST = {}, mk = (name, { tall = 1, weapon = 'iron_sword', hand = 'R', shield = false } = {}) => { const f = boxFigure({ name, tall }); f.baseScale ??= f.scale.x; if (weapon) blade(f, hand, weapon === 'golden_sword' ? 1.05 : 1.0, { color: weapon === 'golden_sword' ? '#e8c040' : weapon === 'stone_sword' ? '#8a8a8a' : '#f2f2f2' }); /* (a plain blade: the item sprite needs ffmpeg, which the DeepSeek sandbox cannot spawn) */ if (shield) { shieldBoard(f, 'L'); f.props.shield.userData.face = .185; } f.visible = false; CAST[name] = f; return f; };
mk('HALDOR', { weapon: 'golden_sword' }); for (let k = 1; k <= 4; k++) mk(`QF${k}`, { shield: true }); mk('CAP');
for (let k = 1; k <= 4; k++) mk(`AR${k}`, { weapon: null }); for (let k = 1; k <= 9; k++) mk(`RF${k}`, { weapon: 'stone_sword', shield: true }); mk('TURNER', { weapon: 'stone_sword', shield: true });
mk('QC'); mk('RC', { shield: true }); for (const id of ['D1', 'D2', 'D3']) { mk(`${id}q`, { shield: true }); mk(`${id}r`, { hand: 'L' }); }
const HORSE = { HALDOR: R.createRideHorse({ name: "Haldor's horse", size: 1.65, coat: 'white' }), QC: R.createRideHorse({ name: "QC's horse", size: 1.42, coat: 'gray' }), RC: R.createRideHorse({ name: "RC's horse", size: 1.22, coat: 'chestnut' }) };
const POOLS = { qi: [], rd: [] };
for (let k = 0; k < 5; k++) POOLS.qi.push({ rider: mk(`QR${k + 1}`), horse: R.createRideHorse({ name: `QR${k + 1}'s horse`, size: 1.42, coat: ['gray', 'chestnut', 'creamy', 'chestnut'][k % 4] }), coat: ['gray', 'chestnut', 'creamy', 'chestnut'][k % 4] });
for (let k = 0; k < 3; k++) POOLS.rd.push({ rider: mk(`RR${k + 1}`), horse: R.createRideHorse({ name: `RR${k + 1}'s horse`, size: 1.22, coat: 'chestnut' }), coat: 'chestnut' });
const SCENE = new T.Scene();   // (ctx.scene: a shot adds its own meshes here, or to ctx.cast.X.parent, the same scene)
const ALL_FIGS = Object.values(CAST), ALL_HORSES = [...Object.values(HORSE), ...POOLS.qi.map(p => p.horse), ...POOLS.rd.map(p => p.horse)];
for (const o of [...ALL_FIGS, ...ALL_HORSES]) SCENE.add(o);
const NAME_OF = new Map(Object.entries(CAST).map(([n, f]) => [f, n]));
const act = (fig, w, t, q = {}) => { const { stride: gait = 1, look, lookAmt, ...rest } = q; IF.poseFigure(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, run: w.run, back: w.back, y: q.y ?? GY, ...rest, stride: gait * (w.stride ?? 0) }); fig.visible = true; };
const RIDER_UNITS = { qi: [...QI_CAV, 'qiChamp', 'qiChase'], rd: ['rdCav', 'rdChamp'] }, COATS = { qi: ['gray', 'chestnut', 'creamy', 'chestnut'], rd: ['chestnut', 'brown', 'darkbrown', 'chestnut'] }, COAT_OF = new Map();
for (const side of ['qi', 'rd']) BATTLE.men.filter(m => RIDER_UNITS[side].includes(m.unit)).forEach((m, k) => COAT_OF.set(m.id, COATS[side][k % 4]));
const RIDERS = createRiders({ battle: BATTLE, pools: POOLS, groundAt: () => GY, pose: act, hidden: HIDDEN, coatOf: id => COAT_OF.get(id) });
let hNow = 0; const poserAt = fig => q => { const { x, z, yaw, ...rest } = q; act(fig, { x, z, yaw, phase: 0, stride: 0 }, hNow, rest); };
const SEAT = { HALDOR: R.createMount(HORSE.HALDOR, CAST.HALDOR, poserAt(CAST.HALDOR)), QC: R.createMount(HORSE.QC, CAST.QC, poserAt(CAST.QC)), RC: R.createMount(HORSE.RC, CAST.RC, poserAt(CAST.RC)) };
const HPATH = R.ridePath(HALDOR_KEYS.flatMap(k => (k[0] === 48.0 ? [[46.4, k[1], k[2]]] : k[0] === 5.70 ? [k, [6.4, -25.6, 0]] : k[0] === 8.9 ? [[9.6, k[1], k[2]]] : [k])), { horse: HORSE.HALDOR, groundAt: () => GY, yaw0: EAST });
const figOf = name => { const f = CAST[name]; if (!f) throw new Error(`no figure "${name}" in the cast (HARNESS_API.md section 3)`); return f; };
const FACE_UP = v(0, .3, -.26), FQ = new T.Quaternion(), faceOf = f => { f.updateMatrixWorld(true); const k = f.scale?.x ?? 1, p = f.head.getWorldPosition(v(0, 0, 0)); f.head.getWorldQuaternion(FQ); return p.add(FACE_UP.clone().multiplyScalar(k).applyQuaternion(FQ)); };
const V_IMPACT = 45, DOWN = Math.PI / 4;
const landingAt = (tip, way, tau, down = DOWN) => { const vx = V_IMPACT * Math.cos(down), vy = -V_IMPACT * Math.sin(down); return { p: v(tip.x - way[0] * vx * tau, tip.y - vy * tau - 4.9 * tau * tau, tip.z - way[1] * vx * tau), d: v(way[0] * vx, vy + 9.8 * tau, way[1] * vx).normalize(), speed: Math.hypot(vx, vy + 9.8 * tau) }; };

// ------------------------------------------------------------------ ctx, as the harness's (HARNESS_API.md section 2)
/** A rider's sword carried up before the sword shoulder, its blade up (the horse test's carry): the default arm of rideHaldor and ride. */
const CARRY = {};
function makeCtx(sh) {
  const ctx = {
    GY, FPS, F, v, T, scene: SCENE, shot: { id: sh.id, plan: sh.plan, at: sh.at, planAt: sh.planAt, planEnd: sh.planEnd, frames: sh.frames, len: sh.len, slow: sh.slow },
    PT, FIELD, BANDS, HALDOR_KEYS, DUELS: PLAN_IDS.duels, JOUST: PLAN_IDS.joust, battle: BATTLE, cast: CAST, horse: HORSE, seat: SEAT, MEASURE,
    A, S, AR, R, CS, SH, CAM, AB, ...RECIPES, route: (keys, o = {}) => route(keys, { ...o, leg: typeof o.leg === 'string' ? figOf(o.leg) : o.leg }),
    stand: (name, mark, q, s) => { const fig = figOf(name), r = A.resolve(fig, { y: GY }, { ...q, x: mark.x, z: mark.z, yaw: mark.yaw }); act(fig, r, s, r.q); return r; },
    act: (name, w, s, q = {}) => act(figOf(name), w, s, q),
    poser: name => { const fig = figOf(name); return q => { const { x, z, yaw, phase = 0, stride = 0, run, ...rest } = q; act(fig, { x, z, yaw, phase, stride, run }, hNow, rest); }; },
    rideHaldor: (s, extra = null) => { extra ??= (CARRY.HALDOR ??= cutPoses(CAST.HALDOR, [1, 0, 0]).carry); hNow = s; CAST.HALDOR.visible = HORSE.HALDOR.visible = true; SEAT.HALDOR.ride(HPATH.at(s), { path: HPATH, hands: 'left', extra }); },
    haldorPath: HPATH, haldorAt,
    ride: (name, st, o = {}) => { if (o.extra === undefined) o = { ...o, extra: (CARRY[name] ??= cutPoses(CAST[name], [1, 0, 0]).carry) }; hNow = o.t ?? hNow; const seat = SEAT[name]; if (!seat) throw new Error(`ctx.ride: ${name} has no seat (HALDOR, QC, RC)`); HORSE[name].visible = CAST[name].visible = true; return seat.ride(st, o); },
    assign: o => { const a = RIDERS.assign(o); if (!a) throw new Error(`ctx.assign: no free mount of the ${o.side} pool for ${o.id}`); a.shot = sh.id; a.name = NAME_OF.get(a.rider); return a; },
    track: (id, a, b) => RIDERS.track(id, a, b),
    posedAt: (f, st) => { if (st !== undefined) sh.st = st; poseShot(sh, f); },
    frameFor: (name, o) => SH.frameFor(figOf(name), o),
    headOf: name => faceOf(figOf(name)),
    fewLens: (cam, names, o = {}) => t => CS.fewSharp(typeof cam === 'function' ? cam(t) : cam, names.map(n => CAST[n]).filter(g => g?.visible && g.head).map(faceOf), { behind: 6, soft: .9, share: .18, min: .25, ...o }),
    landingAt,
    shaft: (o) => { sh.shafts.push(o); return o; },
    skipArrows: fn => { sh.skipArrows = fn; },
    burst: () => {}, log: (...a) => sh.log.push(a.map(x => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ')),
  };
  return ctx;
}
function poseShot(sh, f) {
  const t = sh.planAt + f * F, s = sh.clock(t); for (const g of ALL_FIGS) g.visible = false; for (const h of ALL_HORSES) h.visible = false;
  try { sh.mod.pose?.(sh.ctx, f, s, sh.st); } catch (e) { sh.errors.add(`pose (f${f}): ${short(e)}`); }
  RIDERS.draw(s); { const mine = new Set(RIDERS.assigned.filter(a => a.shot === sh.id && s >= a.from && s < a.to).map(a => a.rider)); for (const a of RIDERS.assigned) if (a.shot !== sh.id && !mine.has(a.rider)) a.horse.visible = a.rider.visible = false; }   // (lead fix 2026-12-02 00:20: a pool mount used by two shots stayed hidden in both)
  for (const g of ALL_FIGS) if (g.visible) g.updateMatrixWorld(true); return { t, s };
}
function camAt(sh, f) {
  const t = sh.planAt + f * F; let c = null;
  try { c = sh.mod.cam?.(sh.ctx, f, t, sh.st); if (!c?.pos || !c?.look) throw new Error('cam() gave no { pos, look }'); c = { fov: 40, roll: 0, ...c }; } catch (e) { sh.errors.add(`cam (f${f}): ${short(e)}`); return null; }
  if (!sh.mod.big && sh.figs.length && !c.lens) { const hs = sh.figs.map(n => CAST[n]).filter(g => g?.visible).map(faceOf); if (hs.length) c = CS.fewSharp(c, hs, { behind: sh.mod.focus?.behind ?? 6, soft: .9, share: .18, min: .25 }); }
  return c;
}

// ------------------------------------------------------------------ the shots
const dir = path.join(ROOT, 'src/cinema/skillTests/trials', arm, 'shots');
if (!existsSync(dir)) { console.error(`no ${dir}: run tools/new-arm.mjs ${arm}`); process.exit(2); }
const SHOTS = [];
for (const r of REEL) { if (only && !only.includes(r.id)) continue; const sh = { ...r, clock: clockOf(r), errors: new Set(), log: [], shafts: [], skipArrows: null, st: {} };
  try { sh.mod = (await import(pathToFileURL(path.join(dir, `${r.id}.js`)).href)).default; if (!sh.mod || sh.mod.id !== r.id) throw new Error(`its default export has id ${sh.mod?.id} (want ${r.id})`); } catch (e) { sh.errors.add(`import: ${short(e)}`); sh.mod = { id: r.id, figs: [], big: true }; }
  sh.figs = [...(sh.mod.figs ?? [])]; for (const n of sh.figs) if (!CAST[n]) sh.errors.add(`figs: "${n}" is not in the cast`);
  sh.ctx = makeCtx(sh); SHOTS.push(sh); }
for (const sh of SHOTS) { try { sh.st = (await sh.mod.setup?.(sh.ctx)) ?? {}; } catch (e) { sh.errors.add(`setup: ${short(e)}`); sh.st = {}; }
  try { sh.hide = sh.mod.hide?.(sh.ctx, sh.st) ?? []; for (const id of sh.hide) { if (!BATTLE.byId?.(id) && !BATTLE.men.some(m => m.id === id)) sh.errors.add(`hide: no copy "${id}"`); HIDDEN.push({ id, from: sh.planAt - 1e-6, to: sh.planEnd }); } } catch (e) { sh.errors.add(`hide: ${short(e)}`); sh.hide = []; }
  try { const list = typeof sh.mod.faces === 'function' ? sh.mod.faces(sh.ctx, sh.st) : sh.mod.faces ?? []; sh.faces = list; for (const b of list) { if (!CAST[b.who]) sh.errors.add(`faces: "${b.who}" is not in the cast`); if (typeof b.look === 'string' && !CAST[b.look]) sh.errors.add(`faces: look "${b.look}" is not in the cast`); if (!(b.f >= 0 && b.f < sh.frames)) sh.errors.add(`faces: f ${b.f} is outside the shot (0-${sh.frames - 1})`); } } catch (e) { sh.errors.add(`faces: ${short(e)}`); } }

const post = new T.Mesh(new T.BoxGeometry(.5, 1.75, .3).translate(0, .875, 0), new T.MeshBasicMaterial({ color: '#8a8a8a' })), POSTS = [];
const report = { arm, shots: [] };
for (const sh of SHOTS) {
  const out = { id: sh.id, plan: sh.plan, frames: sh.frames, figs: sh.figs, big: !!sh.mod.big, rows: [], events: [], sketches: [] };
  // keepOut, as the harness runs it (every 2nd frame)
  sh.keep = new Set();
  if (!sh.mod.big && sh.figs.length && sh.mod.keepOut !== false) for (let f = 0; f < sh.frames; f += 2) { const { s } = poseShot(sh, f + .5), c = camAt(sh, f + .5); if (!c) continue; const hs = sh.figs.map(n => CAST[n]).filter(g => g.visible).map(faceOf);
    try { for (const id of keepOut({ battle: BATTLE, cam: () => c, from: s, to: s + 1e-3, step: 1, heads: () => hs, ground: GY, keepBehind: sh.mod.focus?.keepBehind ?? null, half: { foot: .9, horse: 1.3 } })) sh.keep.add(id); } catch (e) { sh.errors.add(`keepOut: ${short(e)}`); } }
  const samples = [...new Set([0, ...Array.from({ length: Math.floor((sh.frames - 1) / EVERY) }, (_, k) => (k + 1) * EVERY), sh.frames - 1])].filter(f => f < sh.frames);
  const sketchAt = new Set([0, Math.floor(sh.frames / 2), sh.frames - 1]);
  for (const f of samples) {
    const { s } = poseShot(sh, f), c = camAt(sh, f); if (!c) continue;
    const ax = SH.camAxes(c), focusD = c.lens?.focus === undefined ? null : typeof c.lens.focus === 'number' ? c.lens.focus : c.lens.focus.clone().sub(c.pos).dot(ax.fwd), row = { f, s: r2(s), lens: { at: [r2(c.pos.x), r2(c.pos.y - GY), r2(c.pos.z)], fov: r2(c.fov), fstop: c.lens?.fstop ?? null, focus: focusD === null ? null : r2(focusD) }, figs: [], problems: [] };
    const heads = [];
    for (const n of sh.figs) { const g = CAST[n]; if (!g?.visible) { row.problems.push(`${n} not posed`); continue; } const p = faceOf(g), q = SH.toScreen(c, p, 16 / 9, ax), px = q.z > .05 ? CS.headPx(c.fov, q.z, .5) : 0, blur = focusD && c.lens?.fstop ? CS.blurAt(c.fov, c.lens.fstop, Math.max(.2, focusD), Math.max(.2, q.z)) : 0;
      const fig = { name: n, x: r2(q.x), y: r2(q.y), z: r2(q.z), head: Math.round(px), blur: r2(blur), share: px ? r2(blur / px) : null }; row.figs.push(fig); heads.push({ n, q, px });
      if (!(q.z > .3) || Math.abs(q.x) > 1 || Math.abs(q.y) > 1 - 2 * SH.LETTERBOX) row.problems.push(`${n} out of the frame`); else if (px < 40 && !sh.mod.big) row.problems.push(`${n} head ${Math.round(px)} px (< 40)`);
      if (px && blur / px > .12) row.problems.push(`${n} soft (${(100 * blur / px).toFixed(0)} % of his head)`); }
    for (let i = 0; i < heads.length; i++) for (let j = i + 1; j < heads.length; j++) { const a = heads[i], b = heads[j]; if (!(a.q.z > .3 && b.q.z > .3)) continue; const dpx = Math.hypot((a.q.x - b.q.x) * 960, (a.q.y - b.q.y) * 540); if (dpx < .45 * (a.px + b.px)) row.problems.push(`heads overlap: ${a.n} and ${b.n} (${dpx.toFixed(0)} px apart)`); }
    const copies = []; for (const m of BATTLE.men) { if (m.kind === 'horse') continue; const st = BATTLE.state(m.idx, s); if (st.hidden || sh.keep.has(m.id)) continue; copies.push({ x: st.x, z: st.z, y: GY, up: 1.62, tall: m.tall ?? 1, dead: st.dead }); }
    const fo = focusOf(c, { figures: ALL_FIGS.filter(g => g.visible), copies }); row.readable = { all: fo.all, figures: fo.figures.length, copies: fo.copies }; if (fo.all > 5) row.problems.push(`${fo.all} readable (> 5)`); if (sh.mod.big && fo.all > 0) row.problems.push(`a big view with ${fo.all} readable`);
    out.rows.push(row);
    if (DRAW && sketchAt.has(f)) { const near = copies.filter(p => { const q = SH.toScreen(c, v(p.x, GY + 1, p.z), 16 / 9, ax); return q.z > .3 && q.z < 220 && Math.abs(q.x) < 1.2 && Math.abs(q.y) < 1.5; }).slice(0, 700);
      while (POSTS.length < near.length) { const p = post.clone(); POSTS.push(p); SCENE.add(p); } POSTS.forEach((p, i) => { p.visible = i < near.length; if (p.visible) { p.position.set(near[i].x, GY, near[i].z); p.rotation.set(0, 0, (near[i].dead ?? 0) > .5 ? Math.PI / 2 : 0); p.updateMatrixWorld(true); } });
      const W = 480, H = 270, rgba = draw([SCENE], c, { w: W, h: H, ground: GY, sky: [214, 222, 236] });
      const file = path.join(OUT, `${sh.id}-f${String(f).padStart(2, '0')}.png`); writeFileSync(file, png(rgba, W, H)); out.sketches.push(file.split(path.sep).join('/')); }
  }
  // the plan's events inside the shot's window (battle seconds)
  const [a, b] = [sh.planAt, sh.planEnd], inW = t => t >= a - 1e-6 && t < b;
  for (const d of BATTLE.downs) if (inW(d.t)) out.events.push(`f${((d.t - a) * FPS).toFixed(1)} down: ${d.id}`);
  for (const bl of BATTLE.blows) if (inW(bl.t) && (bl.on === 'body' || bl.pass || bl.mounted)) out.events.push(`f${((bl.t - a) * FPS).toFixed(1)} blow: ${BATTLE.men[bl.by]?.id} -> ${BATTLE.men[bl.to]?.id} (${bl.on}${bl.pass ? ', a pass' : ''})`);
  const looses = BATTLE.arrows.filter(x => inW(x.t0)), lands = BATTLE.arrows.filter(x => inW(x.hitAt));
  if (looses.length) out.events.push(`f${((Math.min(...looses.map(x => x.t0)) - a) * FPS).toFixed(1)}-f${((Math.max(...looses.map(x => x.t0)) - a) * FPS).toFixed(1)} ${looses.length} arrows loosed`);
  if (lands.length) out.events.push(`f${((Math.min(...lands.map(x => x.hitAt)) - a) * FPS).toFixed(1)}-f${((Math.max(...lands.map(x => x.hitAt)) - a) * FPS).toFixed(1)} ${lands.length} arrows land (${lands.filter(x => x.into === 'body').length} in a man)`);
  for (const [k, tt] of Object.entries(PT)) if (inW(tt)) out.events.push(`f${((tt - a) * FPS).toFixed(1)} PT.${k}`);
  if (sh.slow) out.events.push(`slow motion: plan ${sh.slow.at.toFixed(3)} s (f${((sh.slow.at - a) * FPS).toFixed(1)}), ${sh.slow.frames} frames at ${sh.slow.rate}`);
  out.errors = [...sh.errors]; out.kept = sh.keep.size; out.mounts = RIDERS.assigned.filter(x => x.shot === sh.id).map(x => `${x.name}=${x.id}`); out.log = sh.log; out.faces = (sh.faces ?? []).length;
  report.shots.push(out);
  // the printout
  console.log(`\n${sh.id} ${sh.plan.join('+')} (${sh.frames} f, plan ${a.toFixed(2)}-${b.toFixed(2)} s)${out.big ? ' BIG' : ''} figs [${sh.figs.join(' ')}] kept-out ${out.kept}${out.mounts.length ? ' mounts ' + out.mounts.join(' ') : ''} faces ${out.faces}`);
  for (const e of out.errors) console.log(`  ERROR ${e}`);
  for (const r of out.rows) console.log(`  f${String(r.f).padStart(2)} lens [${r.lens.at.join(', ')}] ${r.lens.fov}deg${r.lens.fstop ? ` f/${r.lens.fstop} @${r.lens.focus}m` : ''} | ${r.figs.map(g => `${g.name} (${g.x},${g.y}) ${g.head}px${g.blur ? ` b${g.blur}` : ''}`).join('  ') || '-'} | readable ${r.readable.all}${r.problems.length ? ' | ' + r.problems.join('; ') : ''}`);
  for (const e of out.events) console.log(`  event ${e}`);
  for (const l of out.log) console.log(`  log ${l}`);
  if (out.sketches.length) console.log(`  sketches ${out.sketches.join(' ')}`);
}
writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
const nErr = report.shots.reduce((n, s) => n + s.errors.length, 0);
console.log(`\nprobe ${arm}: ${report.shots.length} shot(s), ${nErr} error(s), ${((Date.now() - t0) / 1000).toFixed(1)} s; report ${path.join(OUT, 'report.json').split(path.sep).join('/')}`);
process.exit(nErr ? 1 : 0);
