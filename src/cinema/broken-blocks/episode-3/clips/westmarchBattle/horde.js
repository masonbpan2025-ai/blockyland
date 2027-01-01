// The Dire Horde of hundreds (clip 9, II.1, and clip 10, II.2; B-10, 2026-12-18; round 02, B-11: every man his own route): the army engine's men as the hammer-and-anvil test's raiders are made
// (cineArmy.js createModelArmy copies of two templates, an axe-bearer and a torch-bearer of the Dire Horde, each copy his own seeded height, step and idle, the pose of cineArmyBattle.copyPose),
// 22 blocks of 3 x 5 = 330 men (the test's raiders are 234, its floor: "hundreds"). Where each man stands and walks is crowd.js: massed outside the west palisade, a stream through the gate in
// four lanes at the burst, round the fights, an open ring round the families, closing in when they break. `draw(t)` draws the men, `flames(t)` lays one flame over each torch-bearer's torch.
//   createHorde({ scene, OX, OZ, groundY, tBurst, closeAt, end, axe, torch, hc, gate, blocked, order }) -> { units, count, plan, draw(t, show), flames(t), men(t) }
import * as T from 'three';
import * as AB from '../../../../cineArmyBattle.js';
import { createModelArmy } from '../../../../cineArmy.js';
import { EXPRESSIONS } from '../../../../claudeFace.js';
import { planHorde, sidestepAt } from './crowd.js';
import { torchTip, torchTipAt } from '../torchFlame.js';

const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const hs = (i, k) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
const tame = root => root?.traverse?.(o => { for (const m of [o.material].flat().filter(Boolean)) if ((m.metalness ?? 0) > .3) { m.metalness = .3; m.roughness = Math.max(m.roughness ?? .5, .58); m.needsUpdate = true; } });

export function createHorde({ scene, OX, OZ, groundY, tBurst, closeAt, end, axe, torch, hc = [6, .5], gate = [-40, .5], blocked = () => false, order = null, extras = [], chase = null, plan = null, slots = {}, exprs = ['fierce', 'angry'], brandish = .6, stir = false, stirTo = null, watch = [], aside = null }) {
  // ---- round 02 (B-11): every man his own route from the set's footprints (crowd.js); the 22 blocks of 3 x 5 stand massed, funnel through the gate in four lanes, run round the fights, ring the families, close in
  const PLAN = plan ?? planHorde({ tBurst, closeAt, hc, gate, blocked, extras, chase, ...slots }), MEN = PLAN.men.filter(m => m.extra === undefined), units = PLAN.units.map(u => ({ id: 'dh' + u.k, torch: u.k % 2 === 1, slots: MEN.filter(m => m.k === u.k) }));
  // ---- the copies: one crowd of axe-bearers, one of torch-bearers (a crowd is 12-20 draws whatever it holds)
  const nOf = torchU => MEN.filter(m => m.torch === torchU).length;
  const before = new Set(scene.children);
  // (2026-12-24: the flame no longer rides a guessed height: the torch-bearers' crowd draws the torch with the hand (the hand's prop parts are instanced in the hand's own space), so the tip of the template's torch, taken once in the hand's space, is carried
  // to each copy by the instance matrix of the mesh that holds it, read the frame the copy is drawn: the flame sits on the tip of the torch that is drawn, and none for a man not drawn)
  const tipH = (() => { const tp = torch.props?.torch; if (!tp || !torch.handR) return null; torch.updateWorldMatrix(true, true); return torch.handR.worldToLocal(torchTipAt(tp, new T.Vector3())); })();
  const ARMY = { axe: createModelArmy(scene, { n: nOf(false) + 4, figure: () => axe, weapon: 'sword', faceSets: EXPRESSIONS, expressions: ['shock', 'angry', 'grim', 'pain'] }) };
  const mid = new Set(scene.children);
  ARMY.torch = createModelArmy(scene, { n: nOf(true) + 4, figure: () => torch, weapon: 'sword', faceSets: EXPRESSIONS, expressions: ['shock', 'angry', 'grim', 'pain'] });
  // (which instanced mesh draws the torch: one that keeps the template's own geometry object (a part the crowd does not merge: the sprite torch has see-through pixels) is the torch's, and the tip is then in that geometry's space;
  // else the torch was merged into the hand's prop mesh in the hand's space, and the mesh with a vertex on the tip is the torch's. A found mesh is trusted only when a vertex of its own lies within 4 cm of the tip)
  const tipFind = (() => {
    const tp = torch.props?.torch; if (!tp || !tipH) return null; const tw = torchTip(tp), cands = [], V = new T.Vector3(), M = new T.Matrix4(), inv = new T.Matrix4().copy(tp.matrixWorld).invert();
    const kids = scene.children.filter(o => !mid.has(o) && o.isInstancedMesh && o.geometry);
    tp.traverse(o => { if (!o.isMesh) return; const im = kids.find(k => k.geometry === o.geometry); if (im) { M.multiplyMatrices(inv, o.matrixWorld).invert(); cands.push({ m: im, p: tw.clone().applyMatrix4(M), g: new T.Vector3().applyMatrix4(M), kind: 'own geometry' }); } });
    for (const k of kids) { if (cands.some(c => c.m === k)) continue; const pos = k.geometry.attributes.position; cands.push({ m: k, p: tipH, kind: 'in the hand space' }); cands.at(-1).near = 1e9; for (let i = 0; i < pos.count; i++) cands.at(-1).near = Math.min(cands.at(-1).near, V.fromBufferAttribute(pos, i).distanceTo(tipH)); }
    for (const c of cands) { if (c.near === undefined) { const pos = c.m.geometry.attributes.position; c.near = 1e9; for (let i = 0; i < pos.count; i++) c.near = Math.min(c.near, V.fromBufferAttribute(pos, i).distanceTo(c.p)); } }
    const own = cands.filter(c => c.kind === 'own geometry' && c.near < .04).sort((x, y) => x.near - y.near)[0], any = cands.sort((x, y) => x.near - y.near)[0];
    return own ?? (any && any.near < .04 ? any : null) ?? null;
  })();
  const tipMesh = tipFind ? { m: tipFind.m } : null, tipIn = tipFind?.p ?? null, gripIn = tipFind?.g ?? null;
  // (the crowd's copies do not carry a torch as the cast's figures do (ironFigure.js carryHeld turns the prop against the hand each frame). Measured on the page (2026-12-24, a lone copy drawn with each arm and elbow angle in turn): a copy's torch is
  // fixed to his forearm and always lies ALONG it, from the fist back toward the elbow, so it is hidden inside his own arm and only its tip shows by the elbow (the floating flames of the first round). So the crowd's own torch is not shown: a second
  // instanced mesh with the same geometry and material, TX, draws each man's torch standing in his fist the way the hero's does, upright and leaning a little forward, from the fist the crowd's copy has put there, and the flame sits on its tip.)
  const TX = tipMesh?.m ? new T.InstancedMesh(tipMesh.m.geometry, tipMesh.m.material, nOf(true) + 4) : null;
  if (TX) { TX.count = 0; TX.frustumCulled = false; scene.add(TX); tipMesh.m.visible = false; }
  const tipsW = [], gripsW = [], _g = new T.Vector3(), _t = new T.Vector3(), _u = new T.Vector3(), _q = new T.Quaternion(), _s3 = new T.Vector3(), _p3 = new T.Vector3(), _n = new T.Matrix4(), _inv = new T.Matrix4();
  const dgN = tipIn && gripIn ? tipIn.clone().sub(gripIn).normalize() : null;
  const _im = new T.Matrix4(), _tp = new T.Vector3();
  const meshes = scene.children.filter(o => !before.has(o)); for (const m of meshes) { tame(m); m.frustumCulled = false; }
  // ---- flames: a soft glow and a bright core over each torch, flickering, one Points each
  const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 40, 0, 32, 38, 30);
    gr.addColorStop(0, 'rgba(255,250,200,1)'); gr.addColorStop(.3, 'rgba(255,190,70,.85)'); gr.addColorStop(.7, 'rgba(255,100,20,.35)'); gr.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const NF = MEN.filter(m => m.torch).length;
  const mk = (size, op, order) => { const geo = new T.BufferGeometry(), pos = new Float32Array(NF * 3); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const pts = new T.Points(geo, new T.PointsMaterial({ map: tex, size, sizeAttenuation: true, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending, color: 0xffffff })); pts.frustumCulled = false; pts.renderOrder = order; scene.add(pts); return { pts, pos }; };
  const FL = [mk(.62, .95, 6), mk(.34, 1, 7)];
  let torchMen = [];
  // ---- clearance: his torch leans out to the side the room is on. Each man's head and helmet is a box (the template's head, turned about as far as a head turns); a torch's stick (grip to tip) and its flame must stay clear of his own head
  // (.1 m) and of his neighbours' (the crowd stands a metre apart and the torch is carried out to the side): of a few leans (out and forward) the first that clears all of them is his, else the one that clears best
  const hb = (() => { if (!torch.head) return null; torch.updateWorldMatrix(true, true); const bx = new T.Box3().setFromObject(torch.head), inv = new T.Matrix4().copy(torch.matrixWorld).invert(), o = new T.Box3();
    for (const x of [bx.min.x, bx.max.x]) for (const y of [bx.min.y, bx.max.y]) for (const z of [bx.min.z, bx.max.z]) o.expandByPoint(new T.Vector3(x, y, z).applyMatrix4(inv));
    const c = o.getCenter(new T.Vector3()), h = o.getSize(new T.Vector3()).multiplyScalar(.5), r = Math.max(h.x, h.z) * 1.25 + .02; return { c, h: new T.Vector3(r, h.y + .06, r) }; })();
  const ms0 = torch.scale.x, _E = new T.Euler(), _Pn = new T.Vector3(), _Qn = new T.Quaternion(), _Sn = new T.Vector3(), _d = new T.Vector3();
  const rootInv = f => { const st = clamp(f.stride ?? 0), walk = Math.min(1, st / .45), run = clamp((st - .45) / .55), lean = (f.lean ?? 0) + (.16 * walk + .24 * run) * st, s = ms0 * (f.tall ?? 1);
    _E.set(-lean, f.yaw, f.roll ?? 0, 'YXZ'); _Qn.setFromEuler(_E); return { m: new T.Matrix4().compose(_Pn.set(f.x, (f.y ?? 0) + (f.lift ?? 0), f.z), _Qn, _Sn.set(s, s, s)).invert(), s }; };
  const headDist = (RI, x, y, z) => { _d.set(x, y, z).applyMatrix4(RI.m); const dx = Math.max(Math.abs(_d.x - hb.c.x) - hb.h.x, 0), dy = Math.max(Math.abs(_d.y - hb.c.y) - hb.h.y, 0), dz = Math.max(Math.abs(_d.z - hb.c.z) - hb.h.z, 0); return Math.hypot(dx, dy, dz) * RI.s; };
  /** how far the stick (grip G to tip P, 6 samples) and the flame (a ball of radius rad over the tip) are from the head RI belongs to: metres, negative inside */
  const stickDist = (RI, G, P, rad) => { let d = headDist(RI, P[0], P[1] + .12, P[2]) - rad; for (let k = 0; k <= 5; k++) { const w = k / 5; d = Math.min(d, headDist(RI, G[0] + (P[0] - G[0]) * w, G[1] + (P[1] - G[1]) * w, G[2] + (P[2] - G[2]) * w)); } return d; };
  const LEANS = [[.32, .1], [.5, .15], [.2, .4], [.6, .45], [0, .6], [.85, .25], [.4, -.25], [.7, .6], [1, 0], [0, .95], [.3, .85], [-.25, .45], [1.1, .45], [-.5, .1]];
  /** Every man the lens may see at t: { f (as the army draws it), unit }, with his place in the world and the clip's own touches (the weapons raised on the order, the faces). */
  function men(t) {
    const out = [];
    for (const m of MEN) {
      const st = PLAN.stateOf(m, t), s = { id: 'dh' + m.id, idx: m.id, unit: 'dh' + m.k, side: 'rd', kind: 'foot', ...st, attack: 0, guard: 0, blowAt: null, dead: 0, fallDir: 1, lift: 0, lean: 0, tall: m.tall, hidden: false, fighting: false, down: null, unseated: null };
      const f = AB.copyPose(s, { i: m.id, t }); f.y = groundY; f.x += OX; f.z += OZ; f.key = s.id; f.id = m.id;
      const h = m.h(17), h2 = m.h(18);
      if (order && t > order - .3) { const k = sm(order + .15 * h, order + .6 + .25 * h, t) * (1 - sm(order + 3.4 + .8 * h, order + 4.2 + .8 * h, t)); if (h < brandish && k > 0) f.brandish = Math.max(f.brandish ?? 0, k); }
      if (t >= tBurst - .4 && h2 < .45 && st.speed > 3) f.brandish = Math.max(f.brandish ?? 0, .7 + .3 * Math.sin(t * 3 + h * 9));       // (waving their axes and torches as they run)
      if (t >= closeAt - 3) {                                                                                                     // (the ring: each man jeers on his own beat, looks about, leans)
        if (h < .6) f.brandish = Math.max(f.brandish ?? 0, clamp(Math.sin(t * (1.2 + .9 * h2) + h * 9) * 1.7 - .35));
        f.headYaw = (f.headYaw ?? 0) + .4 * Math.sin(t * (.4 + .3 * h2) + h * 7); f.lean = (f.lean ?? 0) + .03 * Math.sin(t * (.9 + .5 * h) + h2 * 5);
      }
      f.expr = exprs[Math.min(exprs.length - 1, Math.floor(h2 * exprs.length))];
      if (stir && t < (stirTo ?? closeAt) && !(order && t > order - .3)) {                                                                    // (round 04: the host is never a still row: each man breathes, shifts his weight, hefts his weapon on his own beat)
        f.lean = (f.lean ?? 0) + .035 * Math.sin(t * (.7 + .5 * h) + h2 * 9); f.headYaw = (f.headYaw ?? 0) + .5 * Math.sin(t * (.35 + .3 * h2) + h * 11);
        if (h < .55) f.brandish = Math.max(f.brandish ?? 0, clamp(Math.sin(t * (.9 + .8 * h2) + h * 13) * 1.5 - .5) * .75); }
      // (round 04: a rider passes: each man near him answers in his own way: turns his body to him, flinches back, heaves his axe up, or stares; never a row facing one way)
      for (const w of watch) { const dx = w.at[0] - st.x, dz = w.at[1] - st.z, d = Math.hypot(dx, dz); if (d > w.r) continue;
        const on = w.t - .9 + .45 * h + .02 * d, k = sm(on, on + .3, t) * (1 - sm(on + 1.3 + .7 * h2, on + 2.0 + .7 * h2, t)); if (k <= .01) continue;
        const want = Math.atan2(-dx, -dz), dy = Math.atan2(Math.sin(want - f.yaw), Math.cos(want - f.yaw)); f.yaw += dy * k * (.55 + .4 * h2);
        const kind = Math.floor(hs(m.id, 61) * 4);
        if (kind === 0) { f.lean = (f.lean ?? 0) - .24 * k; f.expr = 'shock'; f.guard = Math.max(f.guard ?? 0, .5 * k); }
        else if (kind === 1) { f.brandish = Math.max(f.brandish ?? 0, .95 * k); f.expr = 'shout'; }
        else if (kind === 2) { f.headYaw = (f.headYaw ?? 0) + .5 * k * (h < .5 ? 1 : -1); f.expr = 'angry'; f.lean = (f.lean ?? 0) + .08 * k; }
        else { f.lean = (f.lean ?? 0) - .1 * k; f.expr = 'fierce'; f.brandish = Math.max(f.brandish ?? 0, .5 * k); } }
      if (m.torch && tipIn) {          // (his torch is carried out to his right, the fist at his belt and out beside him, well below his head and his neighbours', and comes up when he brandishes: the torch itself is TX's, leaning out and forward)
        const st = clamp(f.stride ?? 0), k = clamp(f.brandish ?? 0);
        f.armR = .4 + .25 * k + .06 * st * Math.sin(f.phase ?? 0); f.elbowR = .5 + .25 * k; f.armRz = .45 + .1 * k; f.armRy = 0; f.wave = k; f.brandish = 0; }
      out.push({ f, unit: { torch: m.torch } });
    }
    return out;
  }
  /** Draw the horde at t (the lens may see it: `show` false hides it). aside: the baked steps aside for the full figures (crowd.js sidestep). */
  function draw(t, show = true, skip = null) {
    if (!show) { ARMY.axe.hide?.(); ARMY.torch.hide?.(); if (TX) TX.count = 0; tipsW.length = 0; gripsW.length = 0; for (const F of FL) F.pts.visible = false; return []; }
    const all = men(t).filter(m => !skip || !skip(m.f.x - OX, m.f.z - OZ));
    if (aside && !globalThis.__noAside) for (const { f } of all) { const [dx, dz] = sidestepAt(aside, f.id, t); f.x += dx; f.z += dz; }
    const a = all.filter(m => !m.unit.torch).map(m => m.f), b = all.filter(m => m.unit.torch);
    ARMY.axe.draw(a); ARMY.torch.draw(b.map(m => m.f)); torchMen = b.map(m => m.f);
    tipsW.length = 0; gripsW.length = 0;
    if (TX && dgN) { const TM = tipMesh.m; TM.updateWorldMatrix(true, false); TX.count = 0;
      const ks = all.map((m, k) => k).filter(k => all[k].unit.torch), RIs = hb ? all.map(m => rootInv(m.f)) : null, grid = new Map(), cell = f => Math.floor(f.x / 1.4) * 4096 + Math.floor(f.z / 1.4);
      if (hb) all.forEach((m, k) => { const c = cell(m.f); (grid.get(c) ?? grid.set(c, []).get(c)).push(k); });
      torchMen.forEach((f, i) => { if (i >= TX.instanceMatrix.count) return; TM.getMatrixAt(i, _im); _im.premultiply(TM.matrixWorld); _im.decompose(_p3, _q, _s3);
        _g.copy(gripIn).applyMatrix4(_im); _t.copy(tipIn).applyMatrix4(_im); const L = _t.distanceTo(_g), k = f.wave ?? 0, sy = Math.sin(f.yaw), cy = Math.cos(f.yaw), G = [_g.x, _g.y, _g.z];
        const near = [], ko = ks[i]; if (hb) { const cx = Math.floor(f.x / 1.4), cz = Math.floor(f.z / 1.4); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const j of grid.get((cx + a) * 4096 + cz + b) ?? []) if (j !== ko) near.push(j); }
        let best = null;
        for (let c = 0; c < LEANS.length; c++) { const o = LEANS[c][0] + (c ? 0 : .16 * k), a = LEANS[c][1] + (c ? 0 : .1 * k), ao = Math.sin(o), af = Math.sin(a);
          _u.set(cy * ao - sy * af, Math.cos(o) * Math.cos(a), -sy * ao - cy * af).normalize(); const P = [G[0] + _u.x * L, G[1] + _u.y * L, G[2] + _u.z * L];
          let sc = 0; if (hb) { const own = stickDist(RIs[ko], G, P, .1) - .1; let nb = 1; for (const j of near) nb = Math.min(nb, stickDist(RIs[j], G, P, .1) - .03); sc = own >= 0 ? Math.min(nb, .5) : own - 1; }      // (his own head first: a lean that touches it never wins over one that does not)
          if (!best || sc > best.sc) best = { sc, u: _u.clone(), P }; if (sc >= 0) break; }
        _q.setFromUnitVectors(dgN, best.u); _n.compose(_g, _q, _s3).multiply(_inv.makeTranslation(-gripIn.x, -gripIn.y, -gripIn.z)); TX.setMatrixAt(i, _n); TX.count = i + 1; gripsW[i] = G; tipsW[i] = best.P; });
      TX.instanceMatrix.needsUpdate = true; }
    return all;
  }
  /** Each man's head over the ground at t, on his own way (for the bake of `aside`): [{ id, x, z, hx, hz }]; hx, hz: the head from the feet, by the lean cineArmy.js gives a copy (as rootInv). */
  const heads = t => men(t).map(({ f }) => { const st = clamp(f.stride ?? 0), a = (f.lean ?? 0) + (.16 * Math.min(1, st / .45) + .24 * clamp((st - .45) / .55)) * st, h = 1.6 * Math.sin(a) * (f.tall ?? 1); return { id: f.id, x: f.x, z: f.z, hx: -Math.sin(f.yaw) * h, hz: -Math.cos(f.yaw) * h }; });
  function flames(t, on = true) {
    FL.forEach((F, j) => { F.pts.visible = on && torchMen.length > 0; if (!F.pts.visible) return;
      torchMen.forEach((f, i) => { const fl = Math.sin(t * 17 + i * 2.3 + j) * .03 + Math.sin(t * 31 + i * 5.1) * .02, P = tipsW[i];
        if (!P) { F.pos[3 * i] = 0; F.pos[3 * i + 1] = -500; F.pos[3 * i + 2] = 0; return; }
        F.pos[3 * i] = P[0]; F.pos[3 * i + 1] = P[1] + (j ? .07 : .12) + fl; F.pos[3 * i + 2] = P[2]; });
      for (let i = torchMen.length; i < NF; i++) { F.pos[3 * i] = 0; F.pos[3 * i + 1] = -500; F.pos[3 * i + 2] = 0; }
      F.pts.geometry.attributes.position.needsUpdate = true; });
  }
  // ---- a measure for the picture job (only when the page was asked: globalThis.__hordeWant): the stick and flame of each torch-bearer against his own head box and his neighbours', as chosen above
  if (globalThis.__hordeWant && TX && hb) globalThis.__hordeProbe = { head: { c: hb.c.toArray(), h: hb.h.toArray() }, at(t, cam = null, R = 6) {
    const all = draw(t, true), RI = all.map(m => rootInv(m.f)), tor = all.map((m, k) => k).filter(k => all[k].unit.torch);
    let own = 1e9, who = -1, hits = 0, hitsNear = 0, near = 1e9, nearI = -1;
    tor.forEach((k, i) => { if (!tipsW[i]) return; const f = all[k].f, G = gripsW[i], P = tipsW[i], d = stickDist(RI[k], G, P, .1); if (d < own) { own = d; who = i; }
      const dc = cam ? Math.hypot(P[0] - cam[0], P[1] - cam[1], P[2] - cam[2]) : 1e9; if (cam && dc < near && ((P[0] - cam[0]) * cam[3] + (P[1] - cam[1]) * cam[4] + (P[2] - cam[2]) * cam[5]) > 0) { near = dc; nearI = i; }
      for (let j = 0; j < all.length; j++) { if (j === k) continue; const g = all[j].f; if (Math.abs(g.x - f.x) > 1.3 || Math.abs(g.z - f.z) > 1.3) continue;
        if (stickDist(RI[j], G, P, .1) <= 0) { hits++; if (cam && Math.hypot(g.x - cam[0], g.z - cam[2]) < R) hitsNear++; } } });
    let info = null; if (who >= 0) { const k = tor[who], f = all[k].f, r = RI[k], loc = a => _d.set(a[0], a[1], a[2]).applyMatrix4(r.m).toArray().map(x => +x.toFixed(2)); info = { G: loc(gripsW[who]), P: loc(tipsW[who]), wave: +(f.wave ?? 0).toFixed(2), lean: +(f.lean ?? 0).toFixed(2), stride: +(f.stride ?? 0).toFixed(2), tall: +(f.tall ?? 1).toFixed(2), headYaw: +(f.headYaw ?? 0).toFixed(2), roll: +(f.roll ?? 0).toFixed(2), headPitch: +(f.headPitch ?? 0).toFixed(2), s: +r.s.toFixed(3) }; }
    return { t, own: +own.toFixed(3), who, hits, hitsNear, near: +near.toFixed(2), nearI, n: tor.length, info }; } };
  return { units, count: MEN.length, plan: PLAN, full: PLAN.men.filter(m => m.extra !== undefined), draw, flames, men, heads, isBlocked: (x, z) => blocked(x - OX, z - OZ), ARMY, meshes };
}
