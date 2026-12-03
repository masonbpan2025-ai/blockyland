// The copies of the Opus build of The Hammer and Anvil: the battle (cineArmyBattle) drawn by instanced copies of polished
// figures (cineArmy.createModelArmy through cineFigureSurface.createSurfacedArmy) and the game's horse (cineHorse), as
// ARMY_RUSH_BATTLE.md section 3 says: each frame army.draw(battle.list(unit, t).map(s => copyPose(s))). A rider of the
// battle is drawn three ways: in his saddle (a horse army), his horse running on alone once he is unseated (a horse army
// with no riders: battle.horseOf), and his body where he fell (a foot army of the rider's figure). A horse's stride is
// integrated once from the record (the battle keeps the ground a horse covers; a stride's time is cineRide's for its
// speed and size). The arrows of the battle's volleys are one instanced mesh of shafts and one of streaks.
import * as T from 'three';
import * as AB from '../cineArmyBattle.js';
import * as R from '../cineRide.js';
import * as SF from '../cineFigureSurface.js';
import { createModelArmy } from '../cineArmy.js';
import { EXPRESSIONS } from '../claudeFace.js';
import { HORSES } from './hammerAnvilOpusCast.js';

const TAU = 2 * Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

export function createCrowds(scene, TPL, { B, GY }) {
  const army = (name, templates, n, o = {}) => { const r = SF.createSurfacedArmy(scene, createModelArmy, { n, figures: templates.map(t => () => t), faceSets: EXPRESSIONS, expressions: ['shock', 'angry', 'grim', 'pain'], ...o }); r.name = name; return r; };
  const hz = (coats, size) => coats.map(c => TPL.horse(c, size));
  const C = {
    qiFoot: army('Qi foot', TPL.qiFoot, 190, { weapon: 'sword' }),
    qiArch: army('Qi archers', TPL.qiArch, 34, { weapon: 'bow' }),
    rdFoot: army('raider foot', TPL.rdFoot, 225, { weapon: 'sword' }),
    qiCav: army('Qi horse', TPL.qiRider, 26, { kind: 'horse', weapon: 'sword', horses: hz(HORSES.copies.qi.coats, HORSES.copies.qi.size) }),
    rdCav: army('raider horse', TPL.rdRider, 15, { kind: 'horse', weapon: 'sword', horses: hz(HORSES.copies.rd.coats, HORSES.copies.rd.size) }),
    qiLoose: army('Qi horses running on', TPL.qiRider, 26, { kind: 'horse', rider: false, weapon: 'sword', horses: hz(HORSES.copies.qi.coats, HORSES.copies.qi.size) }),
    rdLoose: army('raider horses running on', TPL.rdRider, 15, { kind: 'horse', rider: false, weapon: 'sword', horses: hz(HORSES.copies.rd.coats, HORSES.copies.rd.size) }),
    qiFallen: army('Qi riders fallen', TPL.qiRider, 26, { weapon: 'sword' }),
    rdFallen: army('raider riders fallen', TPL.rdRider, 15, { weapon: 'sword' }),
  };
  // every horse's stride, integrated once over the record (a ridden horse; a horse running on)
  const NF = B.NF, dt = 1 / B.fps, horses = B.men.filter(m => m.kind === 'horse'), PH = new Map(), PHL = new Map();
  for (const m of horses) {
    const size = /^rd/.test(m.unit) ? HORSES.copies.rd.size : HORSES.copies.qi.size, a = new Float32Array(NF), b = new Float32Array(NF); let p = m.phase0 * TAU, q = p;
    for (let f = 0; f < NF; f++) { const t = B.from + f * dt, sp = B.record.SPD[f * B.N + m.idx]; if (sp > .3) p += TAU * dt / R.strideTime(Math.max(.6, sp), size); a[f] = p;
      const h = B.horseOf(m.idx, t); if (!h.ridden && h.speed > .3) q += TAU * dt / R.strideTime(Math.max(.6, h.speed), size); else if (h.ridden) q = p; b[f] = q; }
    PH.set(m.idx, a); PHL.set(m.idx, b);
  }
  const phAt = (map, i, t) => { const arr = map.get(i), fr = clamp((t - B.from) * B.fps, 0, NF - 1), f0 = Math.floor(fr), f1 = Math.min(NF - 1, f0 + 1); return arr[f0] + (arr[f1] - arr[f0]) * (fr - f0); };
  // an archer copy draws toward his own release and lets go on it (f.draw), the front rank kneels
  const releases = new Map(); for (const a of B.arrows) (releases.get(a.by) ?? releases.set(a.by, []).get(a.by)).push(a.t0);
  const drawOf = (id, t) => { const L = releases.get(id); if (!L) return .25; let k = .25; for (const r of L) { if (t >= r - 1.4 && t < r) k = Math.max(k, smooth(r - 1.4, r - .5, t)); if (t >= r && t < r + .5) k = Math.max(k, .25 * smooth(r + .5, r, t)); } return k; };
  const FOOT = { qiFoot: ['qiInf1', 'qiInf2', 'qiInf3', 'qiSkirm'], rdFoot: ['rdInf1', 'rdInf2', 'rdInf3', 'rdSkirm'], qiArch: ['qiArch1', 'qiArch2'] };
  const CAV = { qi: ['qiCav1', 'qiCav2', 'qiChamp', 'qiChase'], rd: ['rdCav', 'rdChamp'] };
  let shown = {};
  /**
   * The copies at scene time s: hide(id, s) says who a full figure stands in for; o.only: draw only these crowds;
   * o.extra: { crowd: [entries] } drawn as well (a rout of the film's own); o.near: { pos, r } leaves out copies within r of the lens.
   */
  function draw(s, { hide = () => false, only = null, extra = {}, near = null, mod = null, cone = null } = {}) {
    const L = Object.fromEntries(Object.keys(C).map(k => [k, []]));
    const nearOK = e => (!near || (e.x - near.pos.x) ** 2 + (e.z - near.pos.z) ** 2 > near.r * near.r) && (!cone || cone(e));
    for (const [crowd, units] of Object.entries(FOOT)) { if (only && !only.includes(crowd)) continue;
      for (const u of units) for (const st of B.list(u, s)) { if (hide(st.id, s)) continue; const e = { ...AB.copyPose(st, { i: st.idx, t: s }), y: GY, key: st.id };
        if (crowd === 'qiArch') { e.draw = drawOf(st.id, s); if (B.byId(st.id).row === 0 && !(e.dead > 0)) e.crouch = .75; }
        if (mod) mod(e, st, s);
        if (nearOK(e)) L[crowd].push(e); } }
    for (const side of ['qi', 'rd']) for (const u of CAV[side]) for (const m of B.men.filter(q => q.unit === u)) {
      if (only && !only.includes(side + 'Cav') && !only.includes(side + 'Loose') && !only.includes(side + 'Fallen')) continue;
      const st = B.state(m.idx, s), gone = hide(m.id, s);
      if (!st.unseated && !(st.dead > 0)) { if (gone) continue; const e = { ...AB.copyPose(st, { i: m.idx, t: s }), y: GY, key: m.id, phase: phAt(PH, m.idx, s), stride: clamp(st.speed / 10), gallop: clamp((st.speed - 6) / 6) };
        if (st.speed > 6 && e.cut == null && !(st.cut != null)) Object.assign(e, { armR: 1.5 + .5 * AB.rnd(m.seed, 72), elbowR: .5 });
        if (nearOK(e)) L[side + 'Cav'].push(e); continue; }
      // unseated: his horse runs on (its own track), his body where he fell
      const h = B.horseOf(m.idx, s); if (!(gone && hide(m.id + '#horse', s))) { const e = { x: h.x, z: h.z, yaw: h.yaw, y: GY, key: m.id, phase: phAt(PHL, m.idx, s), stride: clamp(h.speed / 10), gallop: clamp((h.speed - 6) / 6), speed: h.speed }; if (nearOK(e)) L[side + 'Loose'].push(e); }
      if (!gone) { const e = { ...AB.copyPose({ ...st, stride: 0 }, { i: m.idx, t: s }), y: GY + Math.max(0, st.lift ?? 0) * (1 - (st.dead ?? 0)), key: m.id }; if (nearOK(e)) L[side + 'Fallen'].push(e); }
    }
    for (const [k, list] of Object.entries(extra)) L[k].push(...list);
    shown = L;
    for (const [k, c] of Object.entries(C)) { const list = L[k]; if (!list.length) { c.army.hide(); for (const m of c.meshes) m.visible = false; continue; } c.army.draw(list); for (const m of c.meshes) m.visible = true; }
    return L;
  }
  function hideAll() { for (const c of Object.values(C)) { c.army.hide(); for (const m of c.meshes) m.visible = false; } shown = {}; }
  return { C, draw, hideAll, shown: () => shown, phAt: (i, t) => phAt(PH, i, t) };
}

/** Arrows: shafts (a war arrow: shaft, head, fletching in one geometry with vertex colours) and streaks, instanced. */
export function createArrows(scene, { max = 600 } = {}) {
  const parts = [[.014, .014, .78, 0, 0, 0, 0x8b6a40], [.03, .03, .09, 0, 0, -.43, 0x6a7078], [.05, .004, .14, 0, 0, .33, 0xe8e0d0], [.004, .05, .14, 0, 0, .33, 0xe8e0d0]];
  const geos = parts.map(([w, h, d, x, y, z, c]) => { const g = new T.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z); const col = new T.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; });
  const merged = new T.BufferGeometry(), pos = [], col = []; for (const g of geos) { pos.push(...g.attributes.position.array); col.push(...g.attributes.color.array); }
  merged.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); merged.setAttribute('color', new T.Float32BufferAttribute(col, 3)); merged.computeVertexNormals();
  // (the shaft's point is at -z: the arrow's own tip is 0.475 m ahead of its middle)
  const shafts = new T.InstancedMesh(merged, new T.MeshStandardMaterial({ vertexColors: true, roughness: .75 }), max); shafts.frustumCulled = false; shafts.castShadow = false; scene.add(shafts);
  const sg = new T.BoxGeometry(.012, .012, 1); sg.translate(0, 0, .5);
  const streaks = new T.InstancedMesh(sg, new T.MeshBasicMaterial({ color: 0xf4f0e6, transparent: true, opacity: .45, depthWrite: false }), max); streaks.frustumCulled = false; scene.add(streaks);
  const m4 = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(1, 1, 1), Z = new T.Vector3(0, 0, -1), d = new T.Vector3();
  /** list: [{ tip: [x, y, z] (where its point is), d: [dx, dy, dz] (the way it points), streak: m (0: none) }] */
  function show(list) {
    let n = 0, k = 0;
    for (const a of list) { if (n >= max) break; d.set(...a.d).normalize(); q.setFromUnitVectors(Z, d); p.set(...a.tip).addScaledVector(d, -.475); const w = a.w ?? 1; m4.compose(p, q, s.set(w, w, 1)); shafts.setMatrixAt(n++, m4);
      if (a.streak > .05 && k < max) { p.set(...a.tip).addScaledVector(d, -.5); const back = d.clone().negate(); q.setFromUnitVectors(new T.Vector3(0, 0, 1), back); m4.compose(p, q, s.set(1.4 * (a.w ?? 1), 1.4 * (a.w ?? 1), a.streak)); streaks.setMatrixAt(k++, m4); } }
    shafts.count = n; streaks.count = k; shafts.visible = n > 0; streaks.visible = k > 0; shafts.instanceMatrix.needsUpdate = true; streaks.instanceMatrix.needsUpdate = true;
  }
  return { show, shafts, streaks };
}
