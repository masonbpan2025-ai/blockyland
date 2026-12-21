// The Dire Horde of hundreds (clip 9, II.1, and clip 10, II.2; B-10, 2026-12-18; round 02, B-11: every man his own route): the army engine's men as the hammer-and-anvil test's raiders are made
// (cineArmy.js createModelArmy copies of two templates, an axe-bearer and a torch-bearer of the Dire Horde, each copy his own seeded height, step and idle, the pose of cineArmyBattle.copyPose),
// 22 blocks of 3 x 5 = 330 men (the test's raiders are 234, its floor: "hundreds"). Where each man stands and walks is crowd.js: massed outside the west palisade, a stream through the gate in
// four lanes at the burst, round the fights, an open ring round the families, closing in when they break. `draw(t)` draws the men, `flames(t)` lays one flame over each torch-bearer's torch.
//   createHorde({ scene, OX, OZ, groundY, tBurst, closeAt, end, axe, torch, hc, gate, blocked, order }) -> { units, count, plan, draw(t, show), flames(t), men(t) }
import * as T from 'three';
import * as AB from '../../../../cineArmyBattle.js';
import { createModelArmy } from '../../../../cineArmy.js';
import { EXPRESSIONS } from '../../../../claudeFace.js';
import { planHorde } from './crowd.js';

const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const hs = (i, k) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
const tame = root => root?.traverse?.(o => { for (const m of [o.material].flat().filter(Boolean)) if ((m.metalness ?? 0) > .3) { m.metalness = .3; m.roughness = Math.max(m.roughness ?? .5, .58); m.needsUpdate = true; } });

export function createHorde({ scene, OX, OZ, groundY, tBurst, closeAt, end, axe, torch, hc = [6, .5], gate = [-40, .5], blocked = () => false, order = null, extras = [], chase = null, plan = null, slots = {}, exprs = ['fierce', 'angry'], brandish = .6, stir = false, stirTo = null, watch = [] }) {
  // ---- round 02 (B-11): every man his own route from the set's footprints (crowd.js); the 22 blocks of 3 x 5 stand massed, funnel through the gate in four lanes, run round the fights, ring the families, close in
  const PLAN = plan ?? planHorde({ tBurst, closeAt, hc, gate, blocked, extras, chase, ...slots }), MEN = PLAN.men.filter(m => m.extra === undefined), units = PLAN.units.map(u => ({ id: 'dh' + u.k, torch: u.k % 2 === 1, slots: MEN.filter(m => m.k === u.k) }));
  // ---- the copies: one crowd of axe-bearers, one of torch-bearers (a crowd is 12-20 draws whatever it holds)
  const nOf = torchU => MEN.filter(m => m.torch === torchU).length;
  const before = new Set(scene.children);
  const ARMY = { axe: createModelArmy(scene, { n: nOf(false) + 4, figure: () => axe, weapon: 'sword', faceSets: EXPRESSIONS, expressions: ['shock', 'angry', 'grim', 'pain'] }),
    torch: createModelArmy(scene, { n: nOf(true) + 4, figure: () => torch, weapon: 'sword', faceSets: EXPRESSIONS, expressions: ['shock', 'angry', 'grim', 'pain'] }) };
  const meshes = scene.children.filter(o => !before.has(o)); for (const m of meshes) { tame(m); m.frustumCulled = false; }
  // ---- flames: a soft glow and a bright core over each torch, flickering, one Points each
  const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 40, 0, 32, 38, 30);
    gr.addColorStop(0, 'rgba(255,250,200,1)'); gr.addColorStop(.3, 'rgba(255,190,70,.85)'); gr.addColorStop(.7, 'rgba(255,100,20,.35)'); gr.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const NF = MEN.filter(m => m.torch).length;
  const mk = (size, op, order) => { const geo = new T.BufferGeometry(), pos = new Float32Array(NF * 3); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const pts = new T.Points(geo, new T.PointsMaterial({ map: tex, size, sizeAttenuation: true, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending, color: 0xffffff })); pts.frustumCulled = false; pts.renderOrder = order; scene.add(pts); return { pts, pos }; };
  const FL = [mk(.62, .95, 6), mk(.34, 1, 7)];
  let torchMen = [];
  /** Every man the lens may see at t: { f (as the army draws it), unit }, with his place in the world and the clip's own touches (the weapons raised on the order, the faces). */
  function men(t) {
    const out = [];
    for (const m of MEN) {
      const st = PLAN.stateOf(m, t), s = { id: 'dh' + m.id, idx: m.id, unit: 'dh' + m.k, side: 'rd', kind: 'foot', ...st, attack: 0, guard: 0, blowAt: null, dead: 0, fallDir: 1, lift: 0, lean: 0, tall: m.tall, hidden: false, fighting: false, down: null, unseated: null };
      const f = AB.copyPose(s, { i: m.id, t }); f.y = groundY; f.x += OX; f.z += OZ; f.key = s.id;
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
      out.push({ f, unit: { torch: m.torch } });
    }
    return out;
  }
  /** Draw the horde at t (the lens may see it: `show` false hides it). */
  function draw(t, show = true, skip = null) {
    if (!show) { ARMY.axe.hide?.(); ARMY.torch.hide?.(); for (const F of FL) F.pts.visible = false; return []; }
    const all = men(t).filter(m => !skip || !skip(m.f.x - OX, m.f.z - OZ)), a = all.filter(m => !m.unit.torch).map(m => m.f), b = all.filter(m => m.unit.torch);
    ARMY.axe.draw(a); ARMY.torch.draw(b.map(m => m.f)); torchMen = b.map(m => m.f);
    return all;
  }
  function flames(t, on = true) {
    FL.forEach((F, j) => { F.pts.visible = on && torchMen.length > 0; if (!F.pts.visible) return;
      torchMen.forEach((f, i) => { const run = clamp(f.stride ?? 0), ph = f.phase ?? 0, yaw = f.yaw ?? 0, rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = -Math.sin(yaw), fz = -Math.cos(yaw);
        const bob = (f.brandish ?? 0) * .55, fl = Math.sin(t * 17 + i * 2.3 + j) * .05 + Math.sin(t * 31 + i * 5.1) * .03;
        F.pos[3 * i] = f.x + rx * .3 + fx * .12 * Math.sin(ph) * run; F.pos[3 * i + 1] = f.y + 1.42 + bob + (j ? .1 : .04) + fl; F.pos[3 * i + 2] = f.z + rz * .3 + fz * .12 * Math.sin(ph) * run; });
      for (let i = torchMen.length; i < NF; i++) { F.pos[3 * i] = 0; F.pos[3 * i + 1] = -500; F.pos[3 * i + 2] = 0; }
      F.pts.geometry.attributes.position.needsUpdate = true; });
  }
  return { units, count: MEN.length, plan: PLAN, full: PLAN.men.filter(m => m.extra !== undefined), draw, flames, men, ARMY, meshes };
}
