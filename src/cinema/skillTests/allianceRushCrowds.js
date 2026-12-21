// The copies of the Alliance Rush: the battle (cineArmyBattle) drawn by instanced copies of the episodes' own figures
// (cineArmy.createModelArmy through cineFigureSurface.createSurfacedArmy) and the game's horse (cineHorse), as
// ARMY_RUSH_BATTLE.md section 3 says: each frame army.draw(battle.list(unit, t).map(s => copyPose(s))). It is the
// hammer-and-anvil build's crowd file with this film's armies: a copy stands on the ground under it (Chu's terrace, the
// arc off its bank), a man who has just come down the bank lands in a crouch, the hoglins are not copies (the film draws
// each as the game's hoglin on its track). The arrows are that build's (one instanced mesh of shafts, one of streaks).
import * as T from 'three';
import * as AB from '../cineArmyBattle.js';
import * as R from '../cineRide.js';
import * as SF from '../cineFigureSurface.js';
import { createModelArmy } from '../cineArmy.js';
import { EXPRESSIONS } from '../claudeFace.js';
import { HORSE } from './allianceRushCast.js';
import { groundY, GY, TERRACE, BANK } from './allianceRushPlan.js';

const TAU = 2 * Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const FOOT = { qiFoot: ['qiInf1', 'qiInf2', 'wingQi', 'supQi'], luFoot: ['luInf', 'wingLu', 'supLu'], jinFoot: ['jinInf1', 'jinInf2', 'wingJin', 'supJin'], chuFoot: ['chuInf1', 'chuInf0', 'chuInf2', 'chuWing', 'chuSup1', 'chuSup2', 'chuSup3'], qiArch: ['qiArch'] };

export function createCrowds(scene, TPL, { B, drawOf = () => .25 }) {
  const army = (name, templates, n, o = {}) => { const r = SF.createSurfacedArmy(scene, createModelArmy, { n, figures: templates.map(t => () => t), faceSets: EXPRESSIONS, expressions: ['shock', 'angry', 'grim', 'pain'], ...o }); r.name = name; return r; };
  const C = {
    qiFoot: army('Qi foot', TPL.qiFoot, 92, { weapon: 'sword' }),
    luFoot: army('Luvale foot', TPL.luFoot, 52, { weapon: 'sword' }),
    jinFoot: army("Jin's piglins", TPL.jinFoot, 54, { weapon: 'axe' }),
    chuFoot: army('Chu foot', TPL.chuFoot, 230, { weapon: 'sword' }),
    qiArch: army('Qi archers', TPL.qiArch, 18, { weapon: 'bow' }),
    qiCav: army('Qi horse', TPL.qiRider, 12, { kind: 'horse', weapon: 'sword', horses: HORSE.coats.map(c => TPL.horse(c, HORSE.size)) }),
  };
  // every horse's stride, integrated once over the record
  const NF = B.NF, dt = 1 / B.fps, riders = B.men.filter(m => m.unit === 'qiCav'), PH = new Map();
  for (const m of riders) { const a = new Float32Array(NF); let p = m.phase0 * TAU; for (let f = 0; f < NF; f++) { const sp = B.record.SPD[f * B.N + m.idx]; if (sp > .3) p += TAU * dt / R.strideTime(Math.max(.6, sp), HORSE.size); a[f] = p; } PH.set(m.idx, a); }
  const phAt = (i, t) => { const arr = PH.get(i), fr = clamp((t - B.from) * B.fps, 0, NF - 1), f0 = Math.floor(fr), f1 = Math.min(NF - 1, f0 + 1); return arr[f0] + (arr[f1] - arr[f0]) * (fr - f0); };
  let shown = {};
  /** The copies at battle time s: hide(id, s) says who a full figure stands in for; o.alter(state, s) gives a man another state (the film's: the men the dragon's breath falls on go down where they stand); o.mod(e, state, s) changes an entry (a shot's own). */
  function draw(s, { hide = () => false, only = null, mod = null, alter = null, drop = null } = {}) {
    const L = Object.fromEntries(Object.keys(C).map(k => [k, []]));
    for (const [crowd, units] of Object.entries(FOOT)) { if (only && !only.includes(crowd)) continue;
      for (const u of units) for (const st0 of B.list(u, s)) { if (hide(st0.id, s)) continue; const st = alter ? alter(st0, s) ?? st0 : st0, e = { ...AB.copyPose(st, { i: st.idx, t: s }), key: st.id };
        e.y = groundY(e.x);
        // (the bank: a man in the air off its edge tucks his legs, and lands in a crouch)
        if (st.side === 'chu' && e.x < BANK && e.x > BANK - 6.5 && !(e.dead > 0) && (st.speed ?? 0) > 2) { const d = BANK - e.x, air = e.y > GY + .02, land = smooth(3.4, 3.8, d) * (1 - smooth(4.2, 5.8, d)); e.crouch = Math.max(e.crouch ?? 0, air ? .35 * smooth(0, 1.2, d) : .55 * land); if (air) e.stride = Math.min(e.stride ?? 0, .55); }
        if (crowd === 'qiArch') { e.draw = drawOf(st.id, s); if (B.byId(st.id).row === 0 && !(e.dead > 0)) e.crouch = .75; }
        // (round 02: a light man leans 40-50 degrees into a sprint, as the reference's runners do; the piglins, heavy, keep the engine's lean)
        if (crowd !== 'jinFoot' && crowd !== 'qiArch' && !(e.dead > 0) && !st.fighting && !(e.attack > 0)) e.lean = (e.lean ?? 0) + .2 * smooth(4.2, 6.2, st.speed ?? 0);
        if (mod) mod(e, st, s);
        if (drop && drop(e, st, s)) continue;
        L[crowd].push(e); } }
    if (!only || only.includes('qiCav')) for (const m of riders) { const st = B.state(m.idx, s); if (hide(m.id, s) || st.unseated || st.dead > 0) continue;
      const e = { ...AB.copyPose(st, { i: m.idx, t: s }), y: GY, key: m.id, phase: phAt(m.idx, s), stride: clamp(st.speed / 10), gallop: clamp((st.speed - 6) / 6) };
      if (st.speed > 6 && e.cut == null && !(st.cut != null)) Object.assign(e, { armR: 1.5 + .5 * AB.rnd(m.seed, 72), elbowR: .5 });
      L.qiCav.push(e); }
    shown = L;
    for (const [k, c] of Object.entries(C)) { const list = L[k]; if (!list.length) { c.army.hide(); for (const m of c.meshes) m.visible = false; continue; } c.army.draw(list); for (const m of c.meshes) m.visible = true; }
    return L;
  }
  function hideAll() { for (const c of Object.values(C)) { c.army.hide(); for (const m of c.meshes) m.visible = false; } shown = {}; }
  return { C, draw, hideAll, shown: () => shown, phAt };
}

/** Arrows: shafts (a war arrow: shaft, head, fletching in one geometry with vertex colours) and streaks, instanced (the hammer-and-anvil build's createArrows, as it is). */
export function createArrows(scene, { max = 200 } = {}) {
  const parts = [[.014, .014, .78, 0, 0, 0, 0x8b6a40], [.03, .03, .09, 0, 0, -.43, 0x6a7078], [.05, .004, .14, 0, 0, .33, 0xe8e0d0], [.004, .05, .14, 0, 0, .33, 0xe8e0d0]];
  const geos = parts.map(([w, h, d, x, y, z, c]) => { const g = new T.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z); const col = new T.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; });
  const merged = new T.BufferGeometry(), pos = [], col = []; for (const g of geos) { pos.push(...g.attributes.position.array); col.push(...g.attributes.color.array); }
  merged.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); merged.setAttribute('color', new T.Float32BufferAttribute(col, 3)); merged.computeVertexNormals();
  const shafts = new T.InstancedMesh(merged, new T.MeshStandardMaterial({ vertexColors: true, roughness: .75 }), max); shafts.frustumCulled = false; shafts.castShadow = false; scene.add(shafts);
  const sg = new T.BoxGeometry(.012, .012, 1); sg.translate(0, 0, .5);
  const streaks = new T.InstancedMesh(sg, new T.MeshBasicMaterial({ color: 0xf4f0e6, transparent: true, opacity: .45, depthWrite: false }), max); streaks.frustumCulled = false; scene.add(streaks);
  const m4 = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(1, 1, 1), Z = new T.Vector3(0, 0, -1), d = new T.Vector3();
  /** list: [{ tip: [x, y, z] (where its point is), d: [dx, dy, dz] (the way it points), streak: m (0: none), w: thickness (far arrows are drawn thicker) }] */
  function show(list) {
    let n = 0, k = 0;
    for (const a of list) { if (n >= max) break; d.set(...a.d).normalize(); q.setFromUnitVectors(Z, d); p.set(...a.tip).addScaledVector(d, -.475); const w = a.w ?? 1; m4.compose(p, q, s.set(w, w, a.len ?? 1)); shafts.setMatrixAt(n++, m4);
      if (a.streak > .05 && k < max) { p.set(...a.tip).addScaledVector(d, -.5); const back = d.clone().negate(); q.setFromUnitVectors(new T.Vector3(0, 0, 1), back); m4.compose(p, q, s.set(1.4 * w, 1.4 * w, a.streak)); streaks.setMatrixAt(k++, m4); } }
    shafts.count = n; streaks.count = k; shafts.visible = n > 0; streaks.visible = k > 0; shafts.instanceMatrix.needsUpdate = true; streaks.instanceMatrix.needsUpdate = true;
  }
  return { show, shafts, streaks };
}
export { TERRACE };
