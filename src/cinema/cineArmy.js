// Armies for Blockyland films (film/guides/WAR_ANIMATION.md, "Armies"): hundreds of soldiers, riders and beasts drawn as
// one InstancedMesh per body part, so a Lord-of-the-Rings field stays fast in Theater Mode, plus the battle's machinery:
// arrow volleys on ballistic arcs, magic fireballs and lightning, war drums. Everything is a pure function of the film
// clock: the film computes each figure's state at time t and hands the list to draw(), so preview, scrubbing and export
// show the same frame.
//
//   const qi = createArmy(scene, { n: 240, kind: 'foot', weapon: 'spear', shield: true, colors: { body: 0x1b47a4 } });
//   qi.draw(slots.map(s => soldierAt(s, t, plan)));     // [{ x, y, z, yaw, phase, stride, attack, dead, ... }]
//
// Figure states (all optional but x, y, z, yaw): phase (radians of the gait cycle), stride (0 stand .. 1 run), attack
// (0..1 through a blow: wind-up, strike, recover), guard (0..1 shield up), dead (0..1 falling to lying), tall (scale),
// tint (0..1 darker, for depth), lean (forward, radians). Riders: also gallop (0..1). Beasts: also leap (0..1 a hop).
import * as T from 'three';
import { modelCrowd } from './cineCrowd.js';
import { horseGait } from './cineHorse.js';

const _m = new T.Matrix4(), _b = new T.Matrix4(), _l = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _ax = new T.Vector3(1, 0, 0), _ay = new T.Vector3(0, 1, 0), _p = new T.Vector3(), _s = new T.Vector3(1, 1, 1), _c = new T.Color();
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = k => k * k * (3 - 2 * k);
const _c2 = new T.Color();
// rows of lacquered plates for the armour (instance colour tints it); none where there is no document (unit tests)
let _lam;
function LAMELLAR() {
  if (_lam !== undefined) return _lam;
  if (typeof document === 'undefined') return (_lam = null);
  const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');
  g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, 16, 16);
  for (let y = 0; y < 16; y += 4) { g.fillStyle = '#7a7a7a'; g.fillRect(0, y + 3, 16, 1); for (let x = (y / 4) % 2 * 2; x < 16; x += 4) { g.fillStyle = '#a8a8a8'; g.fillRect(x, y, 1, 3); } g.fillStyle = '#f4f4f4'; g.fillRect(0, y, 16, 1); }
  _lam = new T.CanvasTexture(c); _lam.magFilter = T.NearestFilter; _lam.minFilter = T.NearestFilter; _lam.colorSpace = T.SRGBColorSpace;
  return _lam;
}

/** A seeded random in [0, 1) from integers (stable per figure, so a soldier keeps his looks and his timing). */
export function hash(a, b = 0, c = 0) {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** The arm angle of a blow at phase k (0..1): a slow wind-up back over the shoulder, a fast strike, a recovery. */
export function swing(k) {
  if (k <= 0 || k >= 1) return 0;
  if (k < .55) return -2.6 * smooth(k / .55);                 // wind-up: the arm goes up and back
  if (k < .68) return -2.6 + 4.1 * smooth((k - .55) / .13);   // strike: fast, down through the target
  return 1.5 * (1 - smooth((k - .68) / .32));                  // recover to guard
}

/**
 * Rows and columns of a unit: slots { x, z, i, row, col, seed } laid out behind `front` (the centre of the front rank)
 * facing `yaw` (radians, 0 = facing -z), `spacing` metres apart, with a little jitter so it is a crowd, not a grid.
 */
export function formation({ rows, cols, front, yaw = 0, spacing = 1.3, rowGap = spacing, jitter = .25, seed = 1 }) {
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw), out = [];
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    const i = out.length, side = (col - (cols - 1) / 2) * spacing + (row % 2 ? spacing * .5 : 0);
    const back = row * rowGap;
    const jx = (hash(i, seed, 1) - .5) * 2 * jitter, jz = (hash(i, seed, 2) - .5) * 2 * jitter;
    out.push({ i, row, col, seed: hash(i, seed, 3), x: front[0] + rx * side - fx * back + jx, z: front[1] + rz * side - fz * back + jz });
  }
  return out;
}

/**
 * A soldier of a unit at time t (pure: the same t gives the same frame). slot: from formation(). plan:
 *   yaw            the way the unit faces (and advances)
 *   advance(t)     metres the unit has moved forward by t (the film writes the march, the charge, the halt)
 *   fight          [from, to]: the front `ranks` trade blows (a swing cycle each, offset per man), stepping in and out
 *   ranks          how many front ranks fight (2)
 *   die            (slot) => time this man falls, or Infinity (he falls where he stands and stays down)
 *   rout           { at, yaw, speed } : the unit turns and runs (dead men stay); they throw their weapons down first
 *   breakAt        (slot) => time this man breaks on his own (where the enemy line reaches him): a man never stands
 *                  still while the enemy walks through him (user: "not moving even when Qi's army ran over them")
 *   cycle          metres per gait cycle (2.2 for men, 4 for horses), run: speed above which it is a run
 * Returns { x, z, yaw, phase, stride, attack, guard, dead, fallDir }; the film adds y from its ground.
 */
export function soldierAt(slot, t, plan) {
  const yaw = plan.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), cyc = plan.cycle ?? 2.2;
  const routAt = plan.rout ? Math.min(plan.rout.at, plan.breakAt ? plan.breakAt(slot) : Infinity) : Infinity;
  // a man who breaks and runs is not killed long after on the run (his body would lie far behind the line)
  let deathAt = plan.die ? plan.die(slot) : Infinity;
  if (deathAt > routAt + 1.2) deathAt = Infinity;
  const tt = Math.min(t, deathAt);
  let d = plan.advance(tt), x = slot.x + fx * d, z = slot.z + fz * d, face = yaw, speed = (plan.advance(tt + .05) - plan.advance(tt - .05)) / .1;
  const rout = plan.rout && tt > routAt ? plan.rout : null;
  let drop = null;
  if (rout) {
    drop = { x, z, u: Math.min(1, (tt - routAt) / .45), yaw: slot.seed * 6.28 };
    const ru = tt - routAt, rs = rout.speed ?? 5, ry = rout.yaw ?? yaw + Math.PI, turn = Math.min(1, ru / .6);
    const run = Math.max(0, ru - .3 - slot.seed * .5) * rs; // they break one by one, not as a drilled line
    x += -Math.sin(ry) * run; z += -Math.cos(ry) * run; face = yaw + (ry - yaw) * turn; speed = run > 0 ? rs : 0;
  }
  const front = slot.row < (plan.ranks ?? 2), fighting = !rout && plan.fight && tt >= plan.fight[0] && tt <= plan.fight[1] && front;
  let attack = 0, guard = plan.guard ?? 0;
  if (fighting) {
    const k = (tt - plan.fight[0]) * (plan.tempo ?? 1.25) + slot.seed * 3.7;
    attack = k % 1; guard = Math.max(guard, attack > .7 ? .8 : .2);
    const step = .22 * Math.sin(k * Math.PI * 2 + slot.seed * 9); x += fx * step; z += fz * step;
  }
  const dead = deathAt < Infinity ? Math.max(0, Math.min(1, (t - deathAt) / .55)) : 0;
  // a man waiting in the ranks is never a statue (user: "the soldiers are just standing there not moving"): he shifts
  // and looks about, and every few seconds shakes his weapon over his head and yells
  let brandish = 0;
  if (!rout && !fighting && !dead && Math.abs(speed) < .2 && plan.idle !== false) {
    face += .13 * Math.sin(t * .9 + slot.seed * 40) + .05 * Math.sin(t * 2.3 + slot.seed * 9);
    const c = (t * (plan.idleRate ?? .3) + slot.seed * 7.3) % 1;
    brandish = c < .3 ? Math.sin(c / .3 * Math.PI) : 0;
  }
  return { x, z, yaw: face, brandish, phase: (d + (rout ? (tt - routAt) * (rout.speed ?? 5) : 0)) / cyc * Math.PI * 2 + slot.seed * 6, stride: dead ? 0 : Math.min(1, Math.abs(speed) / (plan.run ?? 4.5) + (Math.abs(speed) > .2 ? .35 : 0)), attack: dead ? 0 : attack, guard, dead, fallDir: slot.seed < .5 ? 1 : -1, routing: !!rout, fighting: !!fighting, drop };
}

/** An advance(t) built from keyframes [[t, metres], ...] (linear between, held outside): march, halt, charge. */
/**
 * When does each man of unit A first meet a living man of unit B (within r metres)? Sampled every `dt` from t0 to t1,
 * with A's plan as written (no breakAt; planA may be a function of the slot). Use it as A's breakAt, so the losers give way where the winners reach them
 * instead of standing while the enemy walks through them. Returns an array indexed by A's slot.i (Infinity: never).
 */
export function contactTimes(slotsA, planA, slotsB, planB, t0, t1, r = .75, dt = .1) {
  const out = new Array(slotsA.length).fill(Infinity), r2 = r * r, planOf = q => ({ ...(typeof planA === 'function' ? planA(q) : planA), breakAt: undefined });
  for (let t = t0; t <= t1; t += dt) {
    const B = slotsB.map(q => soldierAt(q, t, planB)).filter(f => !f.dead);
    for (const sa of slotsA) {
      if (out[sa.i] < Infinity) continue;
      const f = soldierAt(sa, t, planOf(sa)); if (f.dead || f.routing) continue;
      for (const g of B) { const dx = g.x - f.x, dz = g.z - f.z; if (dx * dx + dz * dz < r2) { out[sa.i] = t; break; } }
    }
  }
  return out;
}

export const advanceKeys = keys => t => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, d0] = keys[i - 1], [t1, d1] = keys[i]; return d0 + (d1 - d0) * (t - t0) / (t1 - t0); }
  return keys.at(-1)[1];
};

/** Where an arrow (or a fireball) is at time t of a ballistic flight from `from` to `to` lasting `T` s, apex `arc` m
 *  above the straight line; and its direction of travel. Returns null outside the flight. */
export function ballistic(from, to, t0, T, arc, t) {
  const u = (t - t0) / T;
  if (u < 0 || u > 1) return null;
  const x = from[0] + (to[0] - from[0]) * u, z = from[2] + (to[2] - from[2]) * u;
  const y = from[1] + (to[1] - from[1]) * u + 4 * arc * u * (1 - u);
  const vy = (to[1] - from[1]) + 4 * arc * (1 - 2 * u);
  return { pos: [x, y, z], dir: [to[0] - from[0], vy, to[2] - from[2]], u };
}

// crowd parts cast no shadows by default: a shadow pass over hundreds of figures doubled the cost of a battle frame
function inst(scene, size, n, mat, shadow = false) {
  const m = new T.InstancedMesh(new T.BoxGeometry(...size), mat ?? new T.MeshStandardMaterial({ roughness: .85 }), n);
  m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; m.count = 0; scene.add(m);
  return m;
}

/**
 * An army of one kind: 'foot' (soldiers, archers), 'horse' (cavalry: a horse and its rider) or 'beast' (frog, ravager,
 * wolf). colors: { body, legs, arms, head, helm, shield, trim, horse, skin } as hex numbers, or functions of the figure
 * index for variety. Returns { draw(list), hide(), size }.
 */
// every army made, with what it drew last: crowdFigures() lets a check see where the crowd is (a camera inside a
// formation shows nothing but giant heads or a horse's rump: check-film-crowdcam.mjs)
const ARMIES = [];
export function crowdFigures() { const out = []; for (const [n_, a] of ARMIES.entries()) for (const [i, f] of a.shown.entries()) out.push({ x: f.x, y: f.y ?? 0, z: f.z, look: a.lookOf ? `${n_}:${a.lookOf(f, i)}` : n_, key: f.key, kind: a.kind, r: a.kind === 'foot' ? .45 : a.kind === 'horse' ? 1.1 : a.beast === 'ravager' ? 1.5 : a.beast === 'frog' ? 1.0 : .6, h: a.kind === 'horse' ? 2.9 : a.kind === 'foot' ? 2.0 : 1.8 }); return out; }

export function createArmy(scene, { n, kind = 'foot', weapon = 'spear', shield = false, beast = 'frog', colors = {}, scale = 1, helm = true, rider = true } = {}) {
  const P = {}, col = (k, d) => colors[k] ?? d;
  const mat = (rough = .85, metal = 0) => new T.MeshStandardMaterial({ roughness: rough, metalness: metal });
  if ((kind === 'foot' || kind === 'horse') && !rider) { // horses alone (a chariot team): only the horse parts below
    P.hBody = inst(scene, [.72, .72, 1.6], n, mat()); P.hNeck = inst(scene, [.42, .8, .45], n, mat()); P.hHead = inst(scene, [.36, .38, .72], n, mat());
    for (const k of ['hLegFL', 'hLegFR', 'hLegBL', 'hLegBR']) P[k] = inst(scene, [.2, .95, .22], n, mat());
    P.hTail = inst(scene, [.14, .7, .14], n, mat()); P.barding = inst(scene, [.8, .5, 1.3], n, mat(.6, .2));
  } else if (kind === 'foot' || kind === 'horse') {
    P.torso = inst(scene, [.5, .66, .3], n, mat()); P.head = inst(scene, [.44, .44, .42], n, mat());
    // a soldier is armed and armoured (the user: "all soldiers should have armor, helmet, and face ... like the soldiers in
    // the sword battle scenes"): a helmet with a crown, a neck guard (no bare skin block from behind), cheek guards, a
    // brow rim and a crest in the side's colour; a lamellar cuirass and skirt, shoulder guards and a belt
    if (helm) {
      P.helm = inst(scene, [.5, .16, .48], n, mat(.45, .55)); P.helmNeck = inst(scene, [.5, .3, .05], n, mat(.45, .55));
      P.helmCheekL = inst(scene, [.05, .28, .24], n, mat(.45, .55)); P.helmCheekR = inst(scene, [.05, .28, .24], n, mat(.45, .55));
      P.helmRim = inst(scene, [.52, .05, .05], n, mat(.45, .55)); P.crest = inst(scene, [.07, .13, .38], n, mat(.8));
    }
    const lam = mat(.6, .35); if (LAMELLAR()) lam.map = LAMELLAR();
    P.cuirass = inst(scene, [.56, .44, .36], n, lam); P.skirt = inst(scene, [.55, .22, .35], n, lam);
    P.belt = inst(scene, [.57, .07, .37], n, mat(.7)); P.pauldL = inst(scene, [.26, .14, .28], n, lam); P.pauldR = inst(scene, [.26, .14, .28], n, lam);
    if (weapon === 'sticks') { P.stickL = inst(scene, [.06, .5, .06], n, new T.MeshStandardMaterial({ color: 0xd8c8a0, roughness: .7 })); P.stickR = inst(scene, [.06, .5, .06], n, new T.MeshStandardMaterial({ color: 0xd8c8a0, roughness: .7 })); }
    P.armL = inst(scene, [.18, .64, .18], n, mat()); P.armR = inst(scene, [.18, .64, .18], n, mat());
    P.legL = inst(scene, [.2, .7, .2], n, mat()); P.legR = inst(scene, [.2, .7, .2], n, mat());
    // a face on every soldier (the user: "soldiers in the army have no face"): eyes, pupils, brows and a mouth on the
    // front of the head, set to the moment by expressionOf(): fierce in the charge and the melee, stern on the march,
    // afraid in the rout, eyes shut in death
    const flat = c => new T.MeshBasicMaterial({ color: c });
    P.eyeL = inst(scene, [.1, .07, .02], n, flat(0xf2efe6)); P.eyeR = inst(scene, [.1, .07, .02], n, flat(0xf2efe6));
    P.pupL = inst(scene, [.045, .06, .02], n, flat(0x1a1410)); P.pupR = inst(scene, [.045, .06, .02], n, flat(0x1a1410));
    P.browL = inst(scene, [.14, .035, .02], n, flat(0x2a1c12)); P.browR = inst(scene, [.14, .035, .02], n, flat(0x2a1c12));
    P.mouth = inst(scene, [.16, .1, .02], n, flat(0x3a1410));
    if (weapon === 'spear' || weapon === 'lance') P.shaft = inst(scene, [.06, weapon === 'lance' ? 3.4 : 2.6, .06], n, new T.MeshStandardMaterial({ color: 0x7a5a34, roughness: .7 }));
    if (weapon === 'spear' || weapon === 'lance') P.tip = inst(scene, [.11, .34, .05], n, new T.MeshStandardMaterial({ color: 0xd6dce4, metalness: .75, roughness: .3 }));
    if (weapon === 'sword' || weapon === 'axe') P.blade = inst(scene, weapon === 'axe' ? [.08, .9, .08] : [.1, .95, .05], n, new T.MeshStandardMaterial({ color: 0xd8dde4, metalness: .75, roughness: .3 }));
    if (weapon === 'axe') P.axeHead = inst(scene, [.08, .32, .36], n, new T.MeshStandardMaterial({ color: 0x9aa0a8, metalness: .7, roughness: .35 }));
    if (weapon === 'bow') P.bow = inst(scene, [.06, 1.15, .07], n, new T.MeshStandardMaterial({ color: 0x5a3a1c, roughness: .7 }));
    if (shield) P.shield = inst(scene, [.08, .86, .62], n, mat(.6));
    if (kind === 'horse') {
      P.hBody = inst(scene, [.72, .72, 1.6], n, mat()); P.hNeck = inst(scene, [.42, .8, .45], n, mat()); P.hHead = inst(scene, [.36, .38, .72], n, mat());
      for (const k of ['hLegFL', 'hLegFR', 'hLegBL', 'hLegBR']) P[k] = inst(scene, [.2, .95, .22], n, mat());
      P.hTail = inst(scene, [.14, .7, .14], n, mat());
    }
  } else {
    const B = { frog: [1.6, .9, 1.8], ravager: [1.7, 1.6, 2.6], wolf: [.7, .7, 1.4] }[beast];
    P.bBody = inst(scene, B, n, mat()); P.bHead = inst(scene, beast === 'frog' ? [1.4, .5, .7] : beast === 'ravager' ? [1.0, 1.0, 1.1] : [.5, .5, .62], n, mat());
    for (const k of ['bLegFL', 'bLegFR', 'bLegBL', 'bLegBR']) P[k] = inst(scene, beast === 'frog' ? [.34, .6, .34] : beast === 'ravager' ? [.5, 1.0, .5] : [.18, .55, .18], n, mat());
    if (beast === 'ravager') P.horn = inst(scene, [1.5, .18, .2], n, mat(.6));
    if (beast === 'frog') P.eyes = inst(scene, [1.1, .16, .12], n, new T.MeshBasicMaterial({ color: 0xf4f0a0 }), false);
    if (beast === 'wolf') { P.tail = inst(scene, [.14, .14, .6], n, mat()); P.snout = inst(scene, [.26, .2, .3], n, mat()); P.ears = inst(scene, [.42, .16, .08], n, mat()); P.eyes = inst(scene, [.38, .07, .02], n, new T.MeshBasicMaterial({ color: 0x1a1410 }), false); P.nose = inst(scene, [.1, .08, .02], n, new T.MeshBasicMaterial({ color: 0x101010 }), false); }
  }
  // colours, once (instance colours multiply the white materials)
  const paint = (k, c) => { if (!P[k]) return; for (let i = 0; i < n; i++) { const v = typeof c === 'function' ? c(i) : c; _c.setHex(v); P[k].setColorAt(i, _c); } if (P[k].instanceColor) P[k].instanceColor.needsUpdate = true; };
  paint('torso', col('body', 0x8a6a4a)); paint('head', col('skin', 0xc69a76));
  for (const k of ['helm', 'helmNeck', 'helmCheekL', 'helmCheekR', 'helmRim']) paint(k, col('helm', 0x8a9098));
  // armour: the side's colour lacquered dark over iron, unless the film gives one; the crest and belt in its trim
  const bodyOf = i => { const b = col('body', 0x8a6a4a); return typeof b === 'function' ? b(i) : b; };
  const armorOf = col('armor', i => _c.setHex(bodyOf(i)).lerp(_c2.setHex(0x3a3e44), .4).getHex());
  for (const k of ['cuirass', 'skirt', 'pauldL', 'pauldR']) paint(k, armorOf);
  paint('crest', col('trim', bodyOf)); paint('belt', col('belt', 0x4a3220));
  paint('armL', col('arms', col('body', 0x8a6a4a))); paint('armR', col('arms', col('body', 0x8a6a4a)));
  paint('legL', col('legs', 0x3a2a1c)); paint('legR', col('legs', 0x3a2a1c)); paint('shield', col('shield', 0x6a4a2a));
  for (const k of ['hBody', 'hNeck', 'hHead', 'hLegFL', 'hLegFR', 'hLegBL', 'hLegBR', 'hTail']) paint(k, col('horse', i => [0x6a4a2e, 0x3a2a1e, 0x8a6a4a, 0x2a2420, 0xc8c0b4][i % 5]));
  for (const k of ['bBody', 'bHead', 'bLegFL', 'bLegFR', 'bLegBL', 'bLegBR', 'tail', 'snout', 'ears']) paint(k, col('beast', beast === 'frog' ? 0x4a7a32 : beast === 'ravager' ? 0x5a5650 : 0x8a8680));
  paint('horn', col('horn', 0xd8d0b8)); paint('barding', col('barding', 0x1b47a4));

  const put = (k, i, x, y, z, rx = 0, rz = 0, pivotY = 0, sy = 1) => {
    if (!P[k]) return;
    _l.makeRotationFromEuler(_e.set(rx, 0, rz)); _b.makeTranslation(0, -pivotY, 0); _l.multiply(_b); if (sy !== 1) { _b.makeScale(1, sy, 1); _l.multiply(_b); } _l.setPosition(x, y, z);
    // rotate about a pivot at (x, y, z) then hang the part pivotY below it
    _b.multiplyMatrices(_m, _l); P[k].setMatrixAt(i, _b);
  };
  // a weapon thrown down: it falls from the hand to the ground where the man broke, and lies there flat
  const _w = new T.Matrix4(), _wq = new T.Quaternion(), _wp = new T.Vector3(), _ws = new T.Vector3(1, 1, 1);
  function lay(k, i, d, along, side, flatZ = false) {
    if (!P[k]) return;
    const u = d.u, y = (d.y ?? 0) + .06 + (1 - u * u) * 1.1, ca = Math.cos(d.yaw), sa = Math.sin(d.yaw);
    _e.set(Math.PI / 2 * u, d.yaw, flatZ ? Math.PI / 2 * u : 0, 'YXZ'); _wq.setFromEuler(_e);
    _wp.set(d.x + sa * along + ca * side, y, d.z + ca * along - sa * side); _w.compose(_wp, _wq, _ws); P[k].setMatrixAt(i, _w);
  }
  function dropWeapons(i, f) {
    const d = { ...f.drop, y: f.dropY ?? f.y };
    lay('shaft', i, d, 0, 0); lay('tip', i, d, 1.45, 0); lay('blade', i, d, 0, .2); lay('axeHead', i, d, .45, .2); lay('bow', i, d, 0, -.3);
    lay('shield', i, d, -.3, .7, true);
  }
  function draw(list) {
    let i = 0;
    for (const f of list) {
      if (i >= n) break;
      const S = (f.tall ?? 1) * scale, dead = clamp(f.dead ?? 0), lean = (f.lean ?? 0) + (kind === 'foot' ? .28 * (f.stride ?? 0) : 0);
      _e.set(-dead * Math.PI / 2 * (f.fallDir ?? 1) - (kind === 'beast' ? 0 : lean * (1 - dead)), f.yaw, 0, 'YXZ'); _q.setFromEuler(_e);
      _p.set(f.x, f.y + (kind === 'beast' && beast === 'frog' ? Math.sin(Math.PI * clamp(f.leap ?? 0)) * 1.6 : 0) + dead * .12, f.z); _s.set(S, S, S);
      _m.compose(_p, _q, _s);
      const ph = f.phase ?? 0, st = clamp(f.stride ?? 0), a = swing(f.attack ?? 0), g = clamp(f.guard ?? 0);
      if (kind === 'foot' || kind === 'horse') {
        const mounted = kind === 'horse', hy = mounted ? 1.05 : 0; // the rider sits a metre up on the horse
        if (mounted) {
          const gal = clamp(f.gallop ?? 0), sw = .95 * gal + .3 * st;
          put('hBody', i, 0, 1.15, 0, .07 * Math.sin(ph * 2) * gal); put('hNeck', i, 0, 1.6, -.82, .55); put('hHead', i, 0, 2.0, -1.12, .9 + .12 * Math.sin(ph * 2) * gal);
          put('hLegFL', i, -.22, 1.0, -.6, sw * Math.sin(ph), 0, .48); put('hLegFR', i, .22, 1.0, -.6, sw * Math.sin(ph + .75), 0, .48);
          put('hLegBL', i, -.22, 1.0, .6, sw * Math.sin(ph + Math.PI), 0, .48); put('hLegBR', i, .22, 1.0, .6, sw * Math.sin(ph + Math.PI + .75), 0, .48);
          put('hTail', i, 0, 1.35, .9, .9 + .4 * gal, 0, .35); put('barding', i, 0, 1.22, -.05, .07 * Math.sin(ph * 2) * gal);
        }
        if (!rider) { i++; continue; }
        put('torso', i, 0, 1.03 + hy, 0); put('head', i, 0, 1.6 + hy, 0); put('helm', i, 0, 1.86 + hy, 0);
        put('helmNeck', i, 0, 1.66 + hy, .245); put('helmCheekL', i, -.255, 1.65 + hy, .04); put('helmCheekR', i, .255, 1.65 + hy, .04);
        put('helmRim', i, 0, 1.79 + hy, -.245); put('crest', i, 0, 2.0 + hy, .02);
        put('cuirass', i, 0, 1.14 + hy, 0); put('belt', i, 0, .93 + hy, 0);
        if (!mounted) put('skirt', i, 0, .8, 0); else put('skirt', i, 0, .8 + hy, .05, -.5);
        put('pauldL', i, -.36, 1.38 + hy, 0); put('pauldR', i, .36, 1.38 + hy, 0);
        const X = EXPR[expressionOf(f)], fz = -.222, fy = 1.6 + hy, shout = X.mouth * (f.attack ? .75 + .5 * Math.abs(Math.sin(ph * 1.3)) : 1);
        put('eyeL', i, -.1, fy + .04, fz, 0, 0, 0, X.eye); put('eyeR', i, .1, fy + .04, fz, 0, 0, 0, X.eye);
        put('pupL', i, -.085, fy + .04, fz - .004, 0, 0, 0, X.eye); put('pupR', i, .115, fy + .04, fz - .004, 0, 0, 0, X.eye);
        put('browL', i, -.1, fy + .1 + X.browY, fz - .002, 0, -X.brow); put('browR', i, .1, fy + .1 + X.browY, fz - .002, 0, X.brow);
        put('mouth', i, 0, fy - .1, fz, 0, 0, 0, shout);
        const legSw = mounted ? 0 : .75 * st * Math.sin(ph);
        put('legL', i, -.12, .7 + hy, 0, mounted ? -1.2 : legSw, mounted ? -.35 : 0, .35); put('legR', i, .12, .7 + hy, 0, mounted ? -1.2 : -legSw, mounted ? .35 : 0, .35);
        // arms: the right arm carries the weapon (and the blow); the left the shield (raised on guard) or the bow
        const fleeing = !!(f.drop && f.drop.u > .3);
        const armSwing = mounted ? 0 : (fleeing ? -1.1 : -.6) * st * Math.sin(ph);
        // arm angles: positive swings the arm forward (toward -z, the way he faces), negative back. An archer holds the
        // bow out in front at shoulder height and draws to the chin (f.draw 0..1); a spearman carries his spear upright
        const dr = clamp(f.draw ?? 0);
        const aR0 = f.armR ?? (fleeing ? armSwing : weapon === 'bow' ? 1.5 - .5 * dr + (dr ? .05 * Math.sin(ph * 9) : 0) : (f.attack ? a : (weapon === 'spear' ? .35 : -.35) + armSwing));
        const aL = f.armL ?? (fleeing ? -armSwing : weapon === 'bow' ? .9 + .65 * Math.max(dr, .3) : shield ? -.4 - 1.0 * g : .45 * st * Math.sin(ph));
        const aR = f.brandish ? aR0 + (2.75 + .25 * Math.sin(ph * 3 + i) - aR0) * f.brandish : aR0; // weapon shaken over the head
        put('armR', i, .34, 1.33 + hy, 0, aR, 0, .3); put('armL', i, -.34, 1.33 + hy, 0, aL, 0, .3);
        const hx = .34, hy2 = 1.33 + hy - .62 * Math.cos(aR), hz = -.62 * Math.sin(-aR) * -1; // the right hand
        if (P.shaft) {
          // the shaft's far end points along (−cos p, −sin p) in (y, z): p = π is straight up, π/2 level and forward.
          // Carried upright (tip up, a little forward), levelled in the charge and the fight, the lance couched level
          const low = weapon === 'lance' ? 1 : f.attack || f.fighting ? 1 : clamp(((f.stride ?? 0) - .75) * 4);
          const pitch = Math.PI - .2 - (Math.PI / 2 - .3 - .1 * Math.sin(ph)) * low, L = weapon === 'lance' ? 3.4 : 2.6, back = L * .3;
          const cy = -Math.cos(pitch), cz = -Math.sin(pitch);
          put('shaft', i, hx, hy2 + cy * (L / 2 - back), hz + cz * (L / 2 - back), pitch, 0, 0);
          put('tip', i, hx, hy2 + cy * (L - back + .12), hz + cz * (L - back + .12), pitch);
        }
        if (P.stickR) { put('stickR', i, .34, 1.33 + hy, 0, aR, 0, .82); put('stickL', i, -.34, 1.33 + hy, 0, aL, 0, .82); } // a drumstick held on from each fist
        if (P.blade) put('blade', i, hx, hy2, hz, aR - Math.PI / 2 + .3, 0, -.5);
        if (P.axeHead) put('axeHead', i, hx, hy2 + .85 * Math.sin(aR - Math.PI / 2 + .3 + Math.PI / 2) , hz - .85 * Math.cos(aR + .3), aR - Math.PI / 2 + .3);
        if (P.bow) put('bow', i, -.34, 1.33 + hy - .62 * Math.cos(aL), -.62 * Math.sin(-aL) * -1);
        if (P.shield) put('shield', i, -.48, 1.15 + hy + .35 * g, -.18 - .3 * g, 0, 0, 0);
        if (f.drop && f.drop.u > 0) dropWeapons(i, f);
      } else {
        const hop = beast === 'frog' ? clamp(f.leap ?? 0) : 0, sw = (beast === 'frog' ? .3 : .8) * st;
        const yB = beast === 'frog' ? .75 : beast === 'ravager' ? 1.9 : .85;
        put('bBody', i, 0, yB, 0, beast === 'frog' ? -.25 + .5 * hop : 0);
        put('bHead', i, 0, yB + (beast === 'ravager' ? .2 : .25), beast === 'frog' ? -.75 : beast === 'ravager' ? -1.6 : -.86, beast === 'ravager' ? .35 * a : 0);
        const lx = beast === 'ravager' ? .55 : beast === 'frog' ? .62 : .22, lz = beast === 'ravager' ? 1.0 : beast === 'frog' ? .55 : .5, ly = beast === 'ravager' ? 1.05 : beast === 'frog' ? .5 : .5;
        put('bLegFL', i, -lx, ly, -lz, sw * Math.sin(ph) - (beast === 'frog' ? .3 : 0), 0, ly / 2); put('bLegFR', i, lx, ly, -lz, sw * Math.sin(ph + Math.PI), 0, ly / 2);
        put('bLegBL', i, -lx, ly, lz, sw * Math.sin(ph + Math.PI) + (beast === 'frog' ? 1.2 * hop : 0), 0, ly / 2); put('bLegBR', i, lx, ly, lz, sw * Math.sin(ph) + (beast === 'frog' ? 1.2 * hop : 0), 0, ly / 2);
        if (P.horn) put('horn', i, 0, yB + .7, -1.55, .35 * a);
        if (P.eyes) put('eyes', i, 0, yB + .55, -.62);
        if (P.tail) put('tail', i, 0, yB + .1, .9, -.5);
        if (P.snout) { const hz = -.86, hy = yB + .25; put('snout', i, 0, hy - .08, hz - .4); put('nose', i, 0, hy - .02, hz - .56); put('ears', i, 0, hy + .32, hz + .1); put('eyes', i, 0, hy + .08, hz - .315); }
      }
      i++;
    }
    for (const m of Object.values(P)) { m.count = i; m.instanceMatrix.needsUpdate = true; }
  }
  const army = { draw(list) { army.shown = list.slice(0, n); draw(list); }, hide() { army.shown = []; for (const m of Object.values(P)) m.count = 0; }, parts: P, size: n, kind, beast, shown: [] };
  ARMIES.push(army);
  return army;
}

// expressions for the instanced faces: brow tilt (inner ends down is anger), brow height, eye and mouth openness
const EXPR = {
  fierce: { brow: .45, browY: -.015, eye: .75, mouth: 1.0 },   // a battle cry: brows driven down, mouth open
  stern: { brow: .25, browY: -.01, eye: .85, mouth: .3 },      // the march: set jaw, brows low
  fear: { brow: -.4, browY: .03, eye: 1.3, mouth: 1.3 },       // the rout: brows up in the middle, eyes wide
  dead: { brow: 0, browY: 0, eye: .12, mouth: .4 },            // eyes shut
  shock: { brow: -.2, browY: .04, eye: 1.45, mouth: 1.15 },    // a start: brows up, eyes wide, the mouth dropped open
  angry: { brow: .55, browY: -.02, eye: .8, mouth: .75 },      // a snarl: brows driven down hard, teeth
  grim: { brow: .35, browY: -.012, eye: .78, mouth: .12 },     // grim resolve: brows low, the mouth shut
  laugh: { brow: -.15, browY: .012, eye: .5, mouth: 1.25 },    // (round 04, clip 9: a cackling raider: eyes creased, the mouth wide)
  shout: { brow: .5, browY: -.02, eye: .7, mouth: 1.35 },      // (a roar: brows down, the mouth wide)
  pain: { brow: -.5, browY: .02, eye: .25, mouth: 1.0 },       // struck: eyes squeezed, brows up in the middle, the mouth open
};
/** The face for a soldier in the moment: f.expr if the film sets one, else from what he is doing. */
export function expressionOf(f) {
  if (f.expr) return f.expr;
  if ((f.dead ?? 0) > .5) return 'dead';
  if (f.routing) return 'fear';
  if (f.attack || f.fighting || (f.stride ?? 0) > .8 || f.gallop || (f.brandish ?? 0) > .25 || f.draw) return 'fierce';
  if ((f.guard ?? 0) > .6 && !f.fighting) return 'fear'; // shields up under the arrows
  return 'stern';
}

/** Arrows in flight: up to `n` at once, each a shaft with fletching, pointing along its velocity. show(list) takes
 *  [{ from: [x,y,z], to: [x,y,z], t0, T, arc }] and the film time. */
export function createVolleys(scene, n = 400) {
  const shaft = inst(scene, [.05, .05, .9], n, new T.MeshStandardMaterial({ color: 0x8b5a2b, roughness: .7 }), false);
  const fl = inst(scene, [.16, .02, .2], n, new T.MeshStandardMaterial({ color: 0xf2f2ea, roughness: .8 }), false);
  const dir = new T.Vector3(), Z = new T.Vector3(0, 0, -1);
  return {
    show(list, t) {
      let i = 0;
      for (const a of list) {
        if (i >= n) break;
        // an arrow that missed stays where it came down, stuck in the ground (debris that stays); one that struck a man
        // goes down with him (not drawn floating where his chest was)
        const landed = t > a.t0 + a.T, stay = a.stay ?? 9;
        if (landed && (a.hit || t > a.t0 + a.T + stay)) continue;
        const b = ballistic(a.from, a.to, a.t0, a.T, a.arc ?? 3, landed ? a.t0 + a.T : t);
        if (!b) continue;
        if (landed) { const L = Math.hypot(...b.dir); for (let k = 0; k < 3; k++) b.pos[k] += b.dir[k] / L * .3; }
        dir.set(...b.dir).normalize(); _q.setFromUnitVectors(Z, dir); _p.set(...b.pos); _s.set(1, 1, 1);
        _m.compose(_p, _q, _s); shaft.setMatrixAt(i, _m);
        _b.makeTranslation(0, 0, .4); _l.multiplyMatrices(_m, _b); fl.setMatrixAt(i, _l);
        i++;
      }
      shaft.count = fl.count = i; shaft.instanceMatrix.needsUpdate = fl.instanceMatrix.needsUpdate = true;
      return i;
    },
  };
}

/** Magic fireballs: glowing cores with a trail of embers and a blast where they land (a growing, fading sphere and a
 *  burst of light). show([{ from, to, t0, T, arc }], t). */
export function createFireballs(scene, n = 24) {
  const core = new T.InstancedMesh(new T.IcosahedronGeometry(.45, 1), new T.MeshBasicMaterial({ color: new T.Color(4, 1.6, .35) }), n);
  const trail = new T.InstancedMesh(new T.BoxGeometry(.22, .22, .22), new T.MeshBasicMaterial({ color: new T.Color(3, .9, .2), transparent: true, opacity: .8, depthWrite: false }), n * 8);
  const blast = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({ color: new T.Color(3.2, 1.2, .3), transparent: true, opacity: .55, depthWrite: false }), n);
  for (const m of [core, trail, blast]) { m.frustumCulled = false; m.count = 0; scene.add(m); }
  // one moving light for the whole volley (each extra point light costs every pixel of the frame)
  const lights = [new T.PointLight(0xff8a30, 0, 26, 2)]; scene.add(lights[0]);
  return {
    show(list, t) {
      let c = 0, tr = 0, bl = 0, li = 0;
      for (const f of list) {
        const b = ballistic(f.from, f.to, f.t0, f.T, f.arc ?? 4, t);
        if (b && c < n) {
          _p.set(...b.pos); _q.identity(); _s.setScalar(1 + .15 * Math.sin(t * 40 + c)); _m.compose(_p, _q, _s); core.setMatrixAt(c++, _m);
          for (let k = 1; k <= 8 && tr < n * 8; k++) {
            const bk = ballistic(f.from, f.to, f.t0, f.T, f.arc ?? 4, t - k * .025); if (!bk) break;
            _p.set(bk.pos[0] + (hash(k, c) - .5) * .25, bk.pos[1] + (hash(k, c, 2) - .5) * .25, bk.pos[2]); _s.setScalar(1 - k / 9); _m.compose(_p, _q, _s); trail.setMatrixAt(tr++, _m);
          }
          if (li < lights.length) { lights[li].position.set(...b.pos); lights[li++].intensity = 18; }
        }
        const after = t - (f.t0 + f.T);
        if (after >= 0 && after < .7 && bl < n) {
          _p.set(...f.to); _q.identity(); _s.setScalar(.6 + 4 * smooth(after / .7)); _m.compose(_p, _q, _s); blast.setMatrixAt(bl++, _m);
          if (li < lights.length) { lights[li].position.set(f.to[0], f.to[1] + 1, f.to[2]); lights[li++].intensity = 60 * (1 - after / .7); }
        }
      }
      core.count = c; trail.count = tr; blast.count = bl;
      blast.material.opacity = .55;
      for (const m of [core, trail, blast]) m.instanceMatrix.needsUpdate = true;
      for (let k = li; k < lights.length; k++) lights[k].intensity = 0;
    },
    hide() { core.count = trail.count = blast.count = 0; for (const l of lights) l.intensity = 0; },
  };
}

/** Lightning: a jagged bolt of bright segments from the sky (or a caster's staff) to a point, held for a few frames
 *  with a flash. show([{ from, to, t0, dur }], t). */
export function createLightning(scene, n = 6, segs = 10) {
  const seg = new T.InstancedMesh(new T.BoxGeometry(.16, 1, .16), new T.MeshBasicMaterial({ color: new T.Color(2.6, 2.8, 4.2) }), n * segs);
  seg.frustumCulled = false; seg.count = 0; scene.add(seg);
  const flash = new T.PointLight(0xb8c8ff, 0, 60, 1.6); scene.add(flash);
  const a = new T.Vector3(), b = new T.Vector3(), mid = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
  return {
    show(list, t) {
      let k = 0, best = 0;
      for (const L of list) {
        const age = t - L.t0, dur = L.dur ?? .35;
        if (age < 0 || age > dur) continue;
        const flick = Math.floor(age * 30); // the bolt re-forks a few times while it lasts
        let prev = new T.Vector3(...L.from);
        for (let s = 1; s <= segs && k < n * segs; s++) {
          const u = s / segs, j = s === segs ? 0 : 1.1 * Math.sin(Math.PI * u);
          const next = new T.Vector3(L.from[0] + (L.to[0] - L.from[0]) * u + (hash(s, flick, 1) - .5) * 2 * j, L.from[1] + (L.to[1] - L.from[1]) * u, L.from[2] + (L.to[2] - L.from[2]) * u + (hash(s, flick, 2) - .5) * 2 * j);
          a.copy(prev); b.copy(next); mid.addVectors(a, b).multiplyScalar(.5);
          _q.setFromUnitVectors(Y, b.clone().sub(a).normalize()); _s.set(1, a.distanceTo(b), 1); _m.compose(mid, _q, _s); seg.setMatrixAt(k++, _m);
          prev = next;
        }
        const strength = 1 - age / dur;
        if (strength > best) { best = strength; flash.position.set(L.to[0], L.to[1] + 3, L.to[2]); }
      }
      seg.count = k; seg.instanceMatrix.needsUpdate = true; flash.intensity = 120 * best;
    },
    hide() { seg.count = 0; flash.intensity = 0; },
  };
}

/** War drums: big hide drums on frames, beaten by drummers whose arms rise and fall on the beat. Returns { group,
 *  update(t, bpm) } — place group in the scene where the drums stand; the drummers are drawn with it. */
/**
 * War drums on frames, each beaten by a drummer of the army it belongs to (user: "the drummers seem to wear enemy
 * uniform"): a soldier of that side, helmeted and armoured, with a face that yells on the beat, a stick in each fist.
 * The drum is tilted up toward him, low enough that his face shows over it. colors: the side's uniform (createArmy).
 * update(t, bpm) beats; beatTimes(t0, t1, bpm) lists the strikes (the soundtrack plays one drum hit on each).
 */
export function createDrums(scene, count = 3, { color = 0x8a2a1a, hide = 0xe8dcc0, colors = { body: 0x1b47a4, legs: 0x163274, helm: 0x9aa2ac, trim: 0xd8aa38 }, crewArmy = null } = {}) {
  const group = new T.Group(); scene.add(group);
  const TILT = Math.PI / 2 - 1.07; // the head faces up and toward the drummer
  for (let i = 0; i < count; i++) {
    const d = new T.Group(); d.position.set(i * 2.2, 0, 0); group.add(d);
    const body = new T.Mesh(new T.CylinderGeometry(.62, .62, .8, 16), new T.MeshStandardMaterial({ color, roughness: .6 })); body.rotation.x = TILT; body.position.y = .95; d.add(body);
    const face = new T.Mesh(new T.CylinderGeometry(.58, .58, .84, 16), new T.MeshStandardMaterial({ color: hide, roughness: .9 })); face.rotation.x = TILT; face.position.y = .95; d.add(face);
    for (const sx of [-.55, .55]) { const leg = new T.Mesh(new T.BoxGeometry(.1, .8, .1), new T.MeshStandardMaterial({ color: 0x4a3018 })); leg.position.set(sx, .4, 0); d.add(leg); }
  }
  const crew = crewArmy ? crewArmy(count) : createArmy(scene, { n: count, kind: 'foot', weapon: 'sticks', colors }); // crewArmy: copies of the side's own soldier
  const at = new T.Vector3();
  return {
    group, crew,
    update(t, bpm = 96) {
      if (!group.visible) { crew.hide(); return; }
      const beat = t * bpm / 60, list = [];
      group.updateMatrixWorld();
      for (let i = 0; i < count; i++) {
        const arm = ph => { const k = (beat + ph + i * .17) % 1; return k < .15 ? 2.6 - 1.4 * (k / .15) : 1.2 + 1.4 * smooth((k - .15) / .85); }; // raised high, down onto the head
        at.set(i * 2.2, 0, 1.5).applyMatrix4(group.matrixWorld);
        const k = (beat + i * .17) % 1;
        list.push({ x: at.x, y: at.y, z: at.z, yaw: group.rotation.y, armR: arm(0), armL: arm(.5), expr: 'fierce', phase: k < .2 ? 0 : 3, attack: 0 });
      }
      crew.draw(list);
    },
  };
}
/** The times the drums are struck between t0 and t1 at bpm (both sticks: two strikes a beat). */
export function beatTimes(t0, t1, bpm, offset = 0) { const out = []; const dt = 30 / bpm; for (let t = Math.ceil((t0 - offset) / dt) * dt + offset; t < t1; t += dt) out.push(t); return out; }

// ---------------------------------------------------------------- armies of the film's own polished models
// (film/guides/WAR_ANIMATION.md, "One polished soldier, duplicated"): every soldier is an instanced copy of a cast
// figure (its armour, weapons, hood and painted face), every horse a copy of the game's horse in one of its coats.
// The soldier states are the same as createArmy's (soldierAt, expressionOf, drop): only the drawing differs.
const FACE_OF = { fierce: 'fierce', stern: 'stern', fear: 'dread', dead: 'dead', shock: 'shock', angry: 'angry', grim: 'determined', pain: 'pained' };
// (a face the army did not paint is drawn as the nearest one it did: opt-in faces never reach an army that did not ask for them)
const FACE_FALLBACK = { shock: 'fear', angry: 'fierce', grim: 'stern', pain: 'fear' };
/** Which of a horse army's coats draws an entry: its `coat`, else a hash of its `key` (a man's id: the coat stays his whatever comes into or leaves
 *  the list), else its place in the list (as before). */
export function coatOf(f, i, k) { if (Number.isInteger(f?.coat)) return ((f.coat % k) + k) % k; if (f?.key !== undefined && f.key !== null) { let h = 2166136261; for (const c of String(f.key)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % k; } return i % k; }
const DEAD_FACE = { eyeOpen: .04, browY: .3, browTilt: -.3, mouthOpen: .2, smile: -.3 };
/**
 * figure: () => a cast figure (makeFigure: armL, armR, legL, legR, head, face.plane, handR, props); one is built per
 * call and used as the template. horses: [() => gameHorse(...)] for kind 'horse' (a crowd per coat, the riders spread
 * over them), or for a riderless team (rider: false). faceSets: the EXPRESSIONS table of claudeFace.js.
 */
export function createModelArmy(scene, { n, kind = 'foot', figure, horses = [], rider = true, weapon = 'axe', faceSets, scale = 1, beast = 'wolf', expressions = [], crowd = null }) {      // (crowd: opt-in, a host in the thousands: { solid, detail, gap } of cineCrowd.js modelCrowd, and `still`: only the weapon arm and the head move, no hand is emptied)
  if (kind === 'beast') return createBeastArmy(scene, { n, figure, beast });
  const riderOn = kind === 'foot' || rider;
  let man = null, manScale = 1, legLen = .75, painted = null;
  if (riderOn && figure) {
    const fig = figure(); manScale = fig.scale.x; legLen = fig.legLen ?? .75;
    const variants = {};
    for (const k of ['fierce', 'stern', 'fear', 'dead', ...expressions.filter(e => FACE_FALLBACK[e])]) variants[k] = () => fig.face.set(k === 'dead' ? DEAD_FACE : (faceSets?.[FACE_OF[k]] ?? {}));
    painted = new Set(Object.keys(variants));
    const still = !!crowd?.still, props = still ? [] : [fig.handR, fig.handL, fig.props?.shield].filter(Boolean);
    // elbows and knees are segments too: every copy bends them (film/guides/CHARACTER.md: no rigid soldiers)
    const bend = fig.foreL && fig.shinL ? { foreL: fig.foreL, foreR: fig.foreR, shinL: fig.shinL, shinR: fig.shinR } : {};
    man = modelCrowd(scene, fig, n, { ...(crowd ?? {}), segments: still ? { armR: fig.armR, head: fig.head, ...(fig.foreR ? { foreR: fig.foreR } : {}) } : { armL: fig.armL, armR: fig.armR, legL: fig.legL, legR: fig.legR, head: fig.head, ...bend }, props, face: fig.face?.plane ? { mesh: fig.face.plane, seg: 'head', variants } : null });
  }
  const herd = kind === 'horse' ? horses.map(make => { const h = make(); return { crowd: modelCrowd(scene, h, Math.ceil(n / horses.length), { segments: { legFL: h.legs[0], legFR: h.legs[1], legBL: h.legs[2], legBR: h.legs[3], head: h.head, tail: h.props.tail } }), scale: h.baseScale ?? 1.12 }; }) : [];
  const root = new T.Matrix4(), drop = new T.Matrix4(), _dq = new T.Quaternion(), _dp = new T.Vector3(), _ds = new T.Vector3();
  const lists = herd.map(() => []), men = [];
  const army = {
    kind, size: n, shown: [], parts: {}, meshes: man ? [...man.parts.map(p => p.im), ...Object.values(man.faces).map(f => f.im)] : [], lookOf: herd.length > 1 ? (f, i) => coatOf(f, i, herd.length) : null,
    hide() { army.shown = []; man?.hide(); for (const h of herd) h.crowd.hide(); },
    draw(list) {
      army.shown = list.slice(0, n); men.length = 0; for (const l of lists) l.length = 0;
      list.slice(0, n).forEach((f, i) => {
        // (f.seated: opt-in, a man of a foot army drawn as he sits a horse drawn by someone else: the legs and knees as the
        // mounted copies have them, no running bound; his root at f.y, so the caller puts his hips on the saddle)
        const S = (f.tall ?? 1) * scale, dead = clamp(f.dead ?? 0), seatedOnly = kind !== 'horse' && !!f.seated, mounted = kind === 'horse' || seatedOnly;
        const ph = f.phase ?? 0, st = clamp(f.stride ?? 0);
        const run = clamp((st - .45) / .55), walk = Math.min(1, st / .45);
        // Forward sprint lean (negative rotation.x tilts head toward -Z = forward, matching ironFigure.js!)
        const lean = (f.lean ?? 0) + (mounted ? 0 : (.16 * walk + .24 * run) * st);
        if (mounted && !seatedOnly) {
          const k = coatOf(f, i, herd.length), H = herd[k], g = horseGait(ph, Math.max(st, clamp(f.gallop ?? 0)) * (f.gallop ? .9 : .5), clamp(f.gallop ?? 0));
          _e.set(-dead * Math.PI / 2 * (f.fallDir ?? 1), f.yaw, 0, 'YXZ'); _q.setFromEuler(_e); _p.set(f.x, (f.y ?? 0) + g.lift * H.scale, f.z); _s.set(H.scale * S, H.scale * S, H.scale * S);
          // (f.rear: opt-in, radians: the horse sits back on its haunches or rears, nose up, pivoting on the hind hooves (a sliding stop, a rear against a wall); 0 leaves every film as it was)
          if (f.rear) { const Lh = H.scale * S, c_ = Math.cos(f.rear), s_ = Math.sin(f.rear); _dp.set(0, Lh * s_, Lh * (1 - c_)).applyQuaternion(_q); _p.add(_dp); _dq.setFromAxisAngle(_ax, f.rear); _q.multiply(_dq); }
          lists[k].push({ root: new T.Matrix4().compose(_p, _q, _s), seg: { legFL: [g.legs[0]], legFR: [g.legs[1]], legBL: [g.legs[2]], legBR: [g.legs[3]], head: [g.nod + .1], tail: [-.35 - .85 * g.gallop] } });
          if (!riderOn) return;
        }
        // the man (on foot, or in the saddle): forward lean + subtle stride roll + running bound
        const ms = manScale * S, seatY = mounted && !seatedOnly ? 1.43 * (herd[coatOf(f, i, herd.length)]?.scale ?? 1.12) - legLen * ms + .05 : 0;
        // (f.crouch 0..1: opt-in, a man who ducks or braces low: thighs forward, knees folded, the body lowered by what the legs give)
        const cr = mounted ? 0 : clamp(f.crouch ?? 0), cdrop = cr ? legLen * ms * (1 - Math.cos(.95 * cr)) : 0;
        const bound = mounted || dead > 0 ? 0 : Math.abs(Math.cos(ph)) * (.03 + .09 * run) * st * ms;
        const bodyRoll = (f.roll ?? 0) + (mounted || dead > 0 ? 0 : Math.sin(ph) * .055 * run * st);   // (f.roll: opt-in, round 04 of army-rush-battle: a seated rider leaning with his horse into a turn; 0 leaves every film as it was)
        _e.set(-dead * Math.PI / 2 * (f.fallDir ?? 1) - lean * (1 - dead) + (mounted && !seatedOnly ? (f.rear ?? 0) : 0), f.yaw, bodyRoll, 'YXZ'); _q.setFromEuler(_e);
        _p.set(f.x, (f.y ?? 0) + seatY + bound + dead * .1 + (f.lift ?? 0) - cdrop, f.z);
        if (f.rear && mounted && !seatedOnly) { const Hs = herd[coatOf(f, i, herd.length)]?.scale ?? 1.12, Lh = Hs * S, c_ = Math.cos(f.rear), s_ = Math.sin(f.rear), sy = seatY; _dp.set(0, sy * c_ + Lh * s_ - sy, sy * s_ + Lh * (1 - c_)).applyQuaternion(_dq.setFromAxisAngle(_ay, f.yaw)); _p.add(_dp); }   // (the rider goes back with the horse he sits)
        _s.set(ms, ms, ms); root.compose(_p, _q, _s);
        const a = swing(f.attack ?? 0), g = clamp(f.guard ?? 0), fleeing = !!(f.drop && f.drop.u > .3), dr = clamp(f.draw ?? 0);
        // True opposite-limb sprint arm pump: legL = +sin(ph) pairs with armR = +sin(ph) & armL = -sin(ph)!
        const armSwing = mounted ? 0 : (fleeing ? 1.15 : (.72 + .36 * run)) * st * Math.sin(ph);
        let aR = f.armR ?? (fleeing ? armSwing : weapon === 'bow' ? 1.5 - .5 * dr : f.attack ? a : mounted ? .9 : .22 * run + armSwing);
        const aL = f.armL ?? (fleeing ? -armSwing : weapon === 'bow' ? .9 + .65 * Math.max(dr, .3) : g ? .35 + .85 * g - .35 * armSwing : .22 * run - armSwing);
        if (f.brandish) aR += (2.75 + .25 * Math.sin(ph * 3 + i) - aR) * f.brandish;
        const legSw = mounted ? 0 : (.74 + .24 * run) * st * Math.sin(ph);
        const legComp = mounted ? 0 : .12 * run + lean * .28 * (1 - dead);
        const flare = .13 + .06 * run;
        const headLift = mounted ? 0 : lean * .78 * (1 - dead);
        const seg = {
          armR: [aR, f.armRy ?? 0, f.armRz ?? flare],   // (f.armRy, f.armRz: opt-in, the sword arm swung across or out: cineArmyBattle.copyPose's level and diagonal cuts)
          armL: [aL, 0, -flare],
          legL: [mounted ? 1.3 : legSw + legComp + .95 * cr, 0, mounted ? -.35 : 0],
          legR: [mounted ? 1.3 : -legSw + legComp + .95 * cr, 0, mounted ? .35 : 0],
          head: [(f.headPitch ?? 0) + headLift - (fleeing ? .2 : 0), (f.headYaw ?? 0) + .14 * Math.sin(ph * .3 + (f.sway ?? i))],   // (f.headYaw: opt-in, the head turned to what he looks at)
        };
        // knees fold as the leg swings through (high knee drive + trailing heel kick in a run), elbows bend and pump in phase with armSwing!
        const knee = (c, back) => mounted ? 1.45 : dead ? .2 : walk * (.85 * Math.max(0, c) ** 1.5) * (1 - run) + run * (.25 + 1.35 * Math.max(0, c) + .40 * Math.max(0, back));
        const atk = clamp(f.attack ?? 0), cock = f.attack ? Math.sin(Math.PI * clamp(atk / .55)) : 0;
        const elbow = s2 => fleeing ? .9 + .4 * Math.max(0, s2) : .16 + .35 * walk * Math.max(0, s2) * (1 - run) + run * (.92 + .48 * Math.max(0, s2));
        seg.shinL = [-knee(Math.cos(ph), -Math.sin(ph)) - 1.9 * cr]; seg.shinR = [-knee(-Math.cos(ph), Math.sin(ph)) - 1.9 * cr];
        seg.foreL = [f.elbowL ?? (weapon === 'bow' ? .08 : g ? .55 + .35 * g : mounted ? .7 : elbow(-Math.sin(ph)))];
        seg.foreR = [f.elbowR ?? (weapon === 'bow' ? .2 + 1.7 * dr : f.attack ? .2 + 1.1 * cock : f.brandish ? .25 : mounted ? .8 : elbow(Math.sin(ph)))];
        let dm = null;
        if (f.drop && f.drop.u > .3) { // the weapon lies where he threw it down
          const d = f.drop; _e.set(Math.PI / 2, d.yaw, 0, 'YXZ'); _dq.setFromEuler(_e); _dp.set(d.x, (f.dropY ?? f.y ?? 0) + .06, d.z); _ds.set(ms, ms, ms); dm = drop.compose(_dp, _dq, _ds).clone();
        }
        const fx = expressionOf(f);
        men.push({ root: root.clone(), seg, face: !painted || painted.has(fx) ? fx : FACE_FALLBACK[fx] ?? 'stern', drop: dm });
      });
      man?.draw(men); herd.forEach((h, k) => h.crowd.draw(lists[k]));
    },
  };
  ARMIES.push(army);
  return army;
}

/** Beasts as copies of the film's beast actor (brokenCast beast(): wolf, ravager, frog): legs in a gallop, the frog's leap. */
function createBeastArmy(scene, { n, figure, beast }) {
  const fig = figure(), S0 = fig.baseScale ?? fig.scale.x;
  const crowd = modelCrowd(scene, fig, n, { segments: { l0: fig.legs[0], l1: fig.legs[1], l2: fig.legs[2], l3: fig.legs[3], head: fig.head, tail: fig.props.tail } });
  const army = {
    kind: 'beast', beast, size: n, shown: [], parts: {},
    hide() { army.shown = []; crowd.hide(); },
    draw(list) {
      army.shown = list.slice(0, n);
      crowd.draw(army.shown.map((f, i) => {
        const dead = clamp(f.dead ?? 0), ph = f.phase ?? 0, st = clamp(f.stride ?? 0), hop = beast === 'frog' ? clamp(f.leap ?? 0) : 0, sw = (beast === 'frog' ? .4 : .9) * st;
        _e.set(dead * Math.PI / 2 * (f.fallDir ?? 1) * 0, f.yaw, dead * Math.PI / 2 * (f.fallDir ?? 1), 'YXZ'); _q.setFromEuler(_e);
        _p.set(f.x, (f.y ?? 0) + Math.sin(Math.PI * hop) * 1.6, f.z); const sc = S0 * (f.tall ?? 1); _s.set(sc, sc, sc);
        const a = swing(f.attack ?? 0);
        return { root: new T.Matrix4().compose(_p, _q, _s), seg: { l0: [sw * Math.sin(ph) - hop * .6], l1: [sw * Math.sin(ph + .5)], l2: [sw * Math.sin(ph + Math.PI) + hop * 1.2], l3: [sw * Math.sin(ph + Math.PI + .5) + hop * 1.2], head: [beast === 'ravager' ? .35 * a : -.15 * a], tail: [-.4 * st] } };
      }));
    },
  };
  ARMIES.push(army);
  return army;
}

/**
 * A figure keeps its look for as long as it is in view (the user, 2026-11-28, magic-vfx at 0:45: "this person suddenly changed outfit"), and
 * nobody comes or goes out of thin air in the middle of the picture (critic 2's R6 of the same round).
 * auditLooks({ render, camera, shots: [{ at, end }], cast, from, to, step, near }) -> findings [{ kind, from, to, at: [x, z], why }]: frame by
 * frame inside each shot, every crowd copy is matched to the copy that stood nearest it a frame before (within `near` m, 0.8 m for a horse):
 *   'changes look'       a copy in view drawn by another template than the one it matched (crowdFigures' `look`: the army that drew it, and a
 *                        horse army's coat);
 *   'vanishes in view'   a copy in view a frame before with no copy and no full figure near where it was now;
 *   'appears in view'    a copy in view with no copy and no full figure near it a frame before;
 *   'hand-over in view'  a full figure in view goes and a copy stands in its place, or a copy goes and a figure comes.
 * A hand-over between a full figure and its copy belongs on a cut, and the copy wears what the figure wore.
 */
export async function auditLooks({ render, camera, shots, cast = [], from = 0, to = Infinity, step = 1 / 30, near = .35 } = {}) {
  const found = [], shotAt = t => shots.findLast(s => t >= s.at - 1e-6) ?? shots[0], fr = new T.Frustum(), M4 = new T.Matrix4(), V = new T.Vector3();
  const cell = (x, z) => Math.floor(x) + ',' + Math.floor(z), shown = o => { for (let x = o; x; x = x.parent) if (x.visible === false) return false; return true; };
  const reach = f => (f.kind === 'horse' ? .8 : near);
  // (a copy is matched to a copy of its own kind: a galloping horse passing where a man on foot stood is not that man changing look)
  const nearIn = (g, x, z, r, kind = null) => { let best = null, bd = r; for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (const f of g.get(cell(x + dx, z + dz)) ?? []) { if (kind && f.kind !== kind) continue; const d = Math.hypot(f.x - x, f.z - z); if (d < bd) { bd = d; best = f; } } return best; };
  const heroNear = (hs, x, z) => hs.some(h => Math.hypot(h.x - x, h.z - z) < .8);
  let prev = null;
  const t0 = Math.max(from, shots[0]?.at ?? 0), t1 = Math.min(to, shots.at(-1)?.end ?? to);
  for (let n = 0, t = t0; t <= t1 + 1e-9; n++, t = t0 + n * step) {
    await render(t); camera.updateMatrixWorld(); fr.setFromProjectionMatrix(M4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const shot = shotAt(t), inView = f => fr.containsPoint(V.set(f.x, (f.y ?? 0) + 1, f.z));
    const all = crowdFigures(), grid = new Map(), byKey = new Map();
    for (const f of all) { f.view = inView(f); const k = cell(f.x, f.z); (grid.get(k) ?? grid.set(k, []).get(k)).push(f); if (f.key !== undefined && f.key !== null) byKey.set(f.kind + '|' + f.key, f); }
    const heroes = cast.filter(a => shown(a)).map(a => { a.getWorldPosition(V); const x = V.x, y = V.y, z = V.z; return { a, x, z, view: inView({ x, y, z }) }; });
    if (prev && prev.shot === shot) {
      for (const f of all) {
        if (!f.view) continue;
        const keyed = f.key !== undefined && f.key !== null, p = keyed ? prev.byKey.get(f.kind + '|' + f.key) ?? null : nearIn(prev.grid, f.x, f.z, reach(f), f.kind);
        if (p && p.look !== f.look) found.push({ t, kind: 'changes look', at: [f.x, f.z], why: `a crowd copy drawn by template ${p.look} is drawn by template ${f.look} a frame later, in view${f.key !== undefined ? ` (${f.key})` : ''}` });
        if (!p && !heroNear(prev.heroes, f.x, f.z)) found.push({ t, kind: 'appears in view', at: [f.x, f.z], why: `a crowd copy${f.key !== undefined ? ` (${f.key})` : ''} with nobody where it stands a frame before` });
      }
      for (const p of prev.all) if (p.view && !((p.key !== undefined && p.key !== null) ? byKey.has(p.kind + '|' + p.key) : nearIn(grid, p.x, p.z, reach(p), p.kind)) && !heroNear(heroes, p.x, p.z)) found.push({ t, kind: 'vanishes in view', at: [p.x, p.z], why: `a crowd copy${p.key !== undefined ? ` (${p.key})` : ''} in view is gone a frame later` });
      for (const h of prev.heroes) if (h.view && !heroes.some(q => q.a === h.a) && nearIn(grid, h.x, h.z, near)) found.push({ t, kind: 'hand-over in view', at: [h.x, h.z], why: `${h.a.name} goes and a crowd copy stands in his place, in view` });
      for (const h of heroes) if (h.view && !prev.heroes.some(q => q.a === h.a) && nearIn(prev.grid, h.x, h.z, near)) found.push({ t, kind: 'hand-over in view', at: [h.x, h.z], why: `a crowd copy goes and ${h.a.name} stands in its place, in view` });
    }
    prev = { shot, grid, all, heroes, byKey };
    if (n % 30 === 29) await new Promise(r => setTimeout(r, 0));
  }
  const out = []; for (const f of found) { const l = out.findLast(o => o.kind === f.kind && Math.hypot(o.at[0] - f.at[0], o.at[1] - f.at[1]) < 1.5 && f.t - o.to <= .25); if (l) l.to = f.t; else out.push({ kind: f.kind, from: f.t, to: f.t, at: f.at, why: f.why }); }
  return out;
}
