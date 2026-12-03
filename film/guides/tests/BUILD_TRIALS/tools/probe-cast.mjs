// BUILD_TRIALS v2: run an arm's shot modules on the REAL cast figures in node, no browser (the v1 arms' first finding:
// "the probe's box figures do not predict the cast"). The cast is harness/cast.js, the same module the page builds; the
// faces are painted on a canvas stub, the swords fall back to the plain node sprite (minecraftWeapons.js), the horses are
// the game's. Per sampled frame it reports what probe.mjs reports and what the v1 judges broke the rules on:
//   - each of the few: its head's box on the picture (x0..x1, y0..y1, -1..1), the face point, head px;
//   - heads overlapping (their boxes on the picture intersect: heads-stacked);
//   - the key things cut by the frame's edge: a head box, a held blade's tip and hilt, a board (cut-by-edge);
//   - a held blade or board inside its holder's body (cineBodies.heldClashes) or inside a visible horse (through-solid);
//   - a board's height against its holder's shoulder (board-low), and how far its face is tipped up.
//   node film/guides/tests/BUILD_TRIALS/tools/probe-cast.mjs <arm> [R03,R04] [--every=3] [--frames=7,16]
// As a module: `const P = await castProbe({ arm, only })`: P.shots, P.poseAt(sh, f), P.camAt(sh, f), P.measure(sh, f),
// P.CAST, P.HORSE (to settle a plan's number in a script of your own). Writes nothing; spawns nothing.
import * as T from 'three';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// the canvas stub (tests/cineCarry.test.js's): the acting faces are painted on a canvas
class Ctx2 { getImageData(x, y, w, h) { return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } createImageData(w, h) { return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } measureText() { return { width: 1 }; } createLinearGradient() { return { addColorStop() {} }; } createRadialGradient() { return { addColorStop() {} }; } createPattern() { return null; } }
class Canvas { constructor() { this.width = 300; this.height = 150; this.style = {}; } getContext() { return this._c ??= new Proxy(new Ctx2(), { get: (t, k) => (k in t ? t[k] : typeof k === 'string' ? () => {} : undefined), set: (t, k, v) => { t[k] = v; return true; } }); } toDataURL() { return ''; } addEventListener() {} }
globalThis.document ??= { createElement: () => new Canvas(), createElementNS: () => new Canvas() };

const ROOT = path.resolve(import.meta.dirname, '../../../../..');
const H = p => pathToFileURL(path.join(ROOT, p)).href;
const { REEL, FPS, clockOf } = await import(H('src/cinema/skillTests/trials/harness/reel.js'));
const { GY, v, PT, FIELD, BANDS, HALDOR_KEYS, haldorAt, MEASURE, EAST, makeBattle, PLAN_IDS, RECIPES } = await import(H('src/cinema/skillTests/trials/harness/recipes.js'));
const { buildCast, downOf } = await import(H('src/cinema/skillTests/trials/harness/cast.js'));
const { createRiders } = await import(H('src/cinema/skillTests/hammerAnvilRiders.js'));
const { cutPoses } = await import(H('src/cinema/skillTests/hammerAnvilJoust.js'));
const { pose: actorPose } = await import(H('src/cinema/claudeActors.js'));
const { heldClashes } = await import(H('src/cinema/cineBodies.js'));
const A = await import(H('src/cinema/cineActing.js')), S = await import(H('src/cinema/cineSwordFight.js')), AR = await import(H('src/cinema/cineArchery.js')), R = await import(H('src/cinema/cineRide.js'));
const CS = await import(H('src/cinema/cineCrowdShots.js')), SH = await import(H('src/cinema/cineShots.js')), CAM = await import(H('src/cinema/cineCamera.js')), AB = await import(H('src/cinema/cineArmyBattle.js'));
const { route } = await import(H('src/cinema/cineGait.js'));
const F = 1 / FPS, r2 = x => +(+x).toFixed(2);
const short = e => `${e?.message ?? e} ${String(e?.stack ?? '').split('\n').find(l => /trials[\\/]/.test(l))?.trim() ?? ''}`.trim();

export async function castProbe({ arm, only = null, mods = {} } = {}) {
  const HIDDEN = [], BATTLE = makeBattle(HIDDEN);
  const C = await buildCast(), { CAST, HORSE, POOLS } = C;
  const SCENE = new T.Scene(), ALL_FIGS = C.ALL_FIGS, ALL_HORSES = C.ALL_HORSES;
  for (const o of [...ALL_FIGS, ...ALL_HORSES]) { o.visible = false; SCENE.add(o); }
  const NAME_OF = new Map(Object.entries(CAST).map(([n, f]) => [f, n]));
  // the director's act (claudeDirector.js act): the same pose call the page makes
  const act = (fig, w, t, q = {}) => { const { stride: gait = 1, ...rest } = q; actorPose(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, run: w.run, back: w.back, y: q.y ?? GY, breathe: t, ...rest, stride: gait * (w.stride ?? 0) }); fig.visible = true; };
  const RIDER_UNITS = { qi: ['qiCav1', 'qiCav2', 'qiChamp', 'qiChase'], rd: ['rdCav', 'rdChamp'] }, COATS = C.HORSES, COAT_OF = new Map();
  for (const [side, key] of [['qi', 'qiRiders'], ['rd', 'rdRiders']]) BATTLE.men.filter(m => RIDER_UNITS[side].includes(m.unit)).forEach((m, k) => COAT_OF.set(m.id, COATS[key].coats[k % 4]));
  const RIDERS = createRiders({ battle: BATTLE, pools: POOLS, groundAt: () => GY, pose: act, hidden: HIDDEN, coatOf: id => COAT_OF.get(id) });
  let hNow = 0; const poserAt = fig => q => { const { x, z, yaw, ...rest } = q; act(fig, { x, z, yaw, phase: 0, stride: 0 }, hNow, rest); };
  const SEAT = { HALDOR: R.createMount(HORSE.HALDOR, CAST.HALDOR, poserAt(CAST.HALDOR)), QC: R.createMount(HORSE.QC, CAST.QC, poserAt(CAST.QC)), RC: R.createMount(HORSE.RC, CAST.RC, poserAt(CAST.RC)) };
  const HPATH = R.ridePath(HALDOR_KEYS.flatMap(k => (k[0] === 48.0 ? [[46.4, k[1], k[2]]] : k[0] === 5.70 ? [k, [6.4, -25.6, 0]] : k[0] === 8.9 ? [[9.6, k[1], k[2]]] : [k])), { horse: HORSE.HALDOR, groundAt: () => GY, yaw0: EAST });
  const figOf = name => { const f = CAST[name]; if (!f) throw new Error(`no figure "${name}" in the cast`); return f; };
  const FACE_UP = v(0, .3, -.26), FQ = new T.Quaternion(), faceOf = f => { f.updateMatrixWorld(true); const k = f.scale?.x ?? 1, p = f.head.getWorldPosition(v(0, 0, 0)); f.head.getWorldQuaternion(FQ); return p.add(FACE_UP.clone().multiplyScalar(k).applyQuaternion(FQ)); };
  const CARRY = {};
  function makeCtx(sh) {
    return {
      GY, FPS, F, v, T, scene: SCENE, shot: { id: sh.id, plan: sh.plan, at: sh.at, planAt: sh.planAt, planEnd: sh.planEnd, frames: sh.frames, len: sh.len, slow: sh.slow },
      PT, FIELD, BANDS, HALDOR_KEYS, DUELS: PLAN_IDS.duels, JOUST: PLAN_IDS.joust, battle: BATTLE, cast: CAST, horse: HORSE, seat: SEAT, MEASURE,
      A, S, AR, R, CS, SH, CAM, AB, ...RECIPES, route: (keys, o = {}) => route(keys, { ...o, leg: typeof o.leg === 'string' ? figOf(o.leg) : o.leg }),
      stand: (name, mark, q, s) => { const fig = figOf(name), r = A.resolve(fig, { y: GY }, { ...q, x: mark.x, z: mark.z, yaw: mark.yaw }); act(fig, r, s, r.q); return r; },
      act: (name, w, s, q = {}) => act(figOf(name), { ...w, phase: w.phase ?? 0, stride: w.stride ?? 0 }, s, { ...(w.y !== undefined && q.y === undefined ? { y: w.y } : {}), ...q }),
      poser: name => { const fig = figOf(name); return q => { const { x, z, yaw, phase = 0, stride = 0, run, ...rest } = q; act(fig, { x, z, yaw, phase, stride, run }, hNow, rest); }; },
      rideHaldor: (s, extra = null) => { extra ??= (CARRY.HALDOR ??= cutPoses(CAST.HALDOR, [1, 0, 0]).carry); hNow = s; CAST.HALDOR.visible = HORSE.HALDOR.visible = true; SEAT.HALDOR.ride(HPATH.at(s), { path: HPATH, hands: 'left', extra }); },
      haldorPath: HPATH, haldorAt,
      ride: (name, st, o = {}) => { if (o.extra === undefined) o = { ...o, extra: (CARRY[name] ??= cutPoses(CAST[name], [1, 0, 0]).carry) }; hNow = o.t ?? hNow; const seat = SEAT[name]; if (!seat) throw new Error(`ctx.ride: ${name} has no seat`); HORSE[name].visible = CAST[name].visible = true; return seat.ride(st, o); },
      assign: o => { const a = RIDERS.assign(o); if (!a) throw new Error(`ctx.assign: no free mount of the ${o.side} pool for ${o.id}`); a.shot = sh.id; a.name = NAME_OF.get(a.rider); return a; },
      track: (id, a, b) => RIDERS.track(id, a, b),
      posedAt: (f, st) => { if (st !== undefined) sh.st = st; poseAt(sh, Math.max(0, Math.min(sh.frames - 1e-3, f))); },
      frameFor: (name, o) => SH.frameFor(figOf(name), o), headOf: name => faceOf(figOf(name)),
      fewLens: (cam, names, o = {}) => t => CS.fewSharp(typeof cam === 'function' ? cam(t) : cam, names.map(n => CAST[n]).filter(g => g?.visible && g.head).map(faceOf), { behind: 6, soft: .9, share: .18, min: .25, ...o }),
      landingAt: () => ({ p: v(0, 0, 0), d: v(0, -1, 0), speed: 45 }),
      shaft: o => { sh.shafts.push(o); return o; }, skipArrows: fn => { sh.skipArrows = fn; },
      burst: () => {}, log: (...a) => sh.log.push(a.map(x => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ')),
    };
  }
  function poseAt(sh, f) {
    const t = sh.planAt + f * F, s = sh.clock(t); for (const g of ALL_FIGS) g.visible = false; for (const h of ALL_HORSES) h.visible = false;
    try { sh.mod.pose?.(sh.ctx, f, s, sh.st); } catch (e) { sh.errors.add(`pose (f${f}): ${short(e)}`); }
    RIDERS.draw(s); { const mine = new Set(RIDERS.assigned.filter(a => a.shot === sh.id && s >= a.from && s < a.to).map(a => a.rider)); for (const a of RIDERS.assigned) if (a.shot !== sh.id && !mine.has(a.rider)) a.horse.visible = a.rider.visible = false; }
    SCENE.updateMatrixWorld(true); return { t, s };
  }
  function camAt(sh, f) {
    const t = sh.planAt + f * F; let c = null;
    try { c = sh.mod.cam?.(sh.ctx, f, t, sh.st); if (!c?.pos || !c?.look) throw new Error('cam() gave no { pos, look }'); c = { fov: 40, roll: 0, ...c }; } catch (e) { sh.errors.add(`cam (f${f}): ${short(e)}`); return null; }
    return c;
  }
  const dir = path.join(ROOT, 'src/cinema/skillTests/trials', arm, 'shots');
  if (!existsSync(dir)) throw new Error(`no ${dir}`);
  const shots = [];
  for (const r of REEL) { if (only && !only.includes(r.id)) continue; const sh = { ...r, clock: clockOf(r), errors: new Set(), log: [], shafts: [], st: {} };
    try { sh.mod = mods[r.id] ?? (await import(pathToFileURL(path.join(dir, `${r.id}.js`)).href)).default; } catch (e) { sh.errors.add(`import: ${short(e)}`); sh.mod = { id: r.id, figs: [], big: true }; }
    sh.figs = [...(sh.mod.figs ?? [])]; sh.ctx = makeCtx(sh); shots.push(sh); }
  for (const sh of shots) { try { sh.st = (await sh.mod.setup?.(sh.ctx)) ?? {}; } catch (e) { sh.errors.add(`setup: ${short(e)}`); sh.st = {}; } }

  // ---- what a viewer reads on the picture (the v1 judges' rules)
  const box = new T.Box3(), corners = Array.from({ length: 8 }, () => new T.Vector3());
  /** A mesh tree's box on the picture: { x0, x1, y0, y1, z } (-1..1), or null behind the lens. */
  function screenBox(c, obj, ax) {
    box.makeEmpty(); obj.updateMatrixWorld(true); box.setFromObject(obj, true); if (box.isEmpty()) return null;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z = Infinity; let k = 0;
    for (const X of [box.min.x, box.max.x]) for (const Y of [box.min.y, box.max.y]) for (const Z of [box.min.z, box.max.z]) corners[k++].set(X, Y, Z);
    for (const p of corners) { const q = SH.toScreen(c, p, 16 / 9, ax); if (!(q.z > .05)) return null; x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); z = Math.min(z, q.z); }
    return { x0: r2(x0), x1: r2(x1), y0: r2(y0), y1: r2(y1), z: r2(z) };
  }
  const EDGE = 1 - 2 * SH.LETTERBOX, inFrame = q => q && q.z > .05 && Math.abs(q.x) <= 1 && Math.abs(q.y) <= EDGE;
  /** The horses' solids for a prop test: body, neck, skull (their meshes' boxes). */
  const horseSolids = h => [h.body, h.neck, h.skull].filter(Boolean);
  const ptIn = (p, obj) => { let hit = false; obj.traverse(m => { if (hit || !m.isMesh || m.visible === false) return; m.geometry.computeBoundingBox?.(); const l = m.worldToLocal(p.clone()); if (m.geometry.boundingBox?.containsPoint(l)) hit = true; }); return hit; };
  function measure(sh, f) {
    const { s } = poseAt(sh, f), c = camAt(sh, f); if (!c) return null; const ax = SH.camAxes(c);
    const row = { f, s: r2(s), lens: { at: [r2(c.pos.x), r2(c.pos.y - GY), r2(c.pos.z)], fov: r2(c.fov) }, figs: [], problems: [] };
    const heads = [];
    for (const n of sh.figs) { const g = CAST[n]; if (!g?.visible) continue;
      const hb = screenBox(c, g.head, ax), fp = SH.toScreen(c, faceOf(g), 16 / 9, ax), px = fp.z > .05 ? CS.headPx(c.fov, fp.z, .5) : 0;
      const fig = { name: n, face: [r2(fp.x), r2(fp.y)], head: hb, px: Math.round(px), hipsY: r2(g.hips.getWorldPosition(v(0, 0, 0)).y - GY), down: downOf(g, GY) };
      if (hb && (hb.x0 < -1 || hb.x1 > 1 || hb.y1 > EDGE || hb.y0 < -EDGE) && fp.z > .05 && Math.abs(fp.x) < 1.3) row.problems.push(`${n}'s head cut by the edge`);
      for (const [k, p] of Object.entries({ weapon: g.props?.weapon, shield: g.props?.shield })) { if (!p || !p.visible || !p.parent) continue;
        if (k === 'weapon' && g.props.tip) { const tip = SH.toScreen(c, g.props.tip.getWorldPosition(v(0, 0, 0)), 16 / 9, ax), hilt = SH.toScreen(c, p.getWorldPosition(v(0, 0, 0)), 16 / 9, ax); fig.tip = [r2(tip.x), r2(tip.y)]; if (inFrame(hilt) && !inFrame(tip)) row.problems.push(`${n}'s blade tip out of the frame (${r2(tip.x)}, ${r2(tip.y)})`); }
        if (k === 'shield') { const top = new T.Box3().setFromObject(p, true), sh_ = (g.armL ?? g.chest).getWorldPosition(v(0, 0, 0)); fig.boardTop = r2(top.max.y - sh_.y); }
        for (const h of ALL_HORSES) { if (!h.visible) continue; for (const solid of horseSolids(h)) { let deep = false; p.traverse(m => { if (deep || !m.isMesh) return; m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox, mid = bb.getCenter(v(0, 0, 0)); for (const u of [0, .25, .5, .75, 1]) { const q = v(bb.min.x + (bb.max.x - bb.min.x) * .5, bb.min.y + (bb.max.y - bb.min.y) * u, mid.z).applyMatrix4(m.matrixWorld); if (ptIn(q, solid)) { deep = true; break; } } }); if (deep) { row.problems.push(`${n}'s ${k} inside ${h.name}'s ${solid === h.body ? 'body' : solid === h.neck ? 'neck' : 'head'}`); break; } } } }
      try { for (const x of heldClashes(g, { margin: .03 })) if (x.depth > .04) row.problems.push(`${n}'s ${x.prop} ${x.depth} m into his ${x.part}`); } catch { /* a figure without the volumes */ }
      row.figs.push(fig); if (hb) heads.push({ n, hb, z: fp.z }); }
    for (let i = 0; i < heads.length; i++) for (let j = i + 1; j < heads.length; j++) { const a = heads[i].hb, b = heads[j].hb, ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); if (ox > 0 && oy > 0) row.problems.push(`heads overlap: ${heads[i].n} and ${heads[j].n} (${r2(ox)} x ${r2(oy)})`); }
    for (const h of ALL_HORSES) { if (!h.visible) continue; const hb = screenBox(c, h.skull ?? h, ax); if (!hb) continue; for (const hd of heads) { const a = hd.hb, ox = Math.min(a.x1, hb.x1) - Math.max(a.x0, hb.x0), oy = Math.min(a.y1, hb.y1) - Math.max(a.y0, hb.y0); if (ox > 0 && oy > 0 && hb.z < hd.z) row.problems.push(`${h.name}'s head in front of ${hd.n}'s head`); } }
    return row;
  }
  return { shots, poseAt, camAt, measure, CAST, HORSE, BATTLE, SCENE, faceOf, screenBox, GY, v, T, SH, S, A };
}

// ---- the command line
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), arm = args.find(a => !a.startsWith('--')), onlyA = args.filter(a => !a.startsWith('--'))[1]?.split(',').map(x => x.trim().toUpperCase()) ?? null;
  const opt = (k, d) => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d, EVERY = +opt('every', 3), FR = opt('frames', null)?.split(',').map(Number);
  if (!arm) { console.error('usage: probe-cast.mjs <arm> [R03,R04] [--every=3] [--frames=7,16]'); process.exit(2); }
  const t0 = Date.now(), P = await castProbe({ arm, only: onlyA });
  for (const sh of P.shots) {
    console.log(`\n${sh.id} (${sh.frames} f) figs [${sh.figs.join(' ')}]`);
    const fs = FR ?? [...new Set([0, ...Array.from({ length: Math.floor((sh.frames - 1) / EVERY) }, (_, k) => (k + 1) * EVERY), sh.frames - 1])];
    for (const f of fs) { if (f >= sh.frames) continue; const r = P.measure(sh, f); if (!r) continue;
      console.log(`  f${String(f).padStart(2)} lens [${r.lens.at.join(', ')}] ${r.lens.fov}deg | ${r.figs.map(g => `${g.name} face(${g.face}) ${g.px}px${g.tip ? ` tip(${g.tip})` : ''}${g.boardTop !== undefined ? ` board ${g.boardTop > 0 ? '+' : ''}${g.boardTop}m` : ''}${g.down ? ` DOWN(${g.down}: lets go)` : ''}`).join('  ')}${r.problems.length ? '\n        ' + r.problems.join('; ') : ''}`); }
    for (const e of sh.errors) console.log(`  ERROR ${e}`);
    for (const l of sh.log) console.log(`  log ${l}`);
  }
  console.log(`\nprobe-cast ${arm}: ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  process.exit(0);
}
