import * as T from 'three';
import * as R from '../../../cineRide.js';
import * as K from './common.js';
import * as E from '../cast.js';
import { placeAt4 } from '../sets.js';

// QIN'S HOST (clip 16, II.4a; clip 17 takes it over for the ride east): Qin's riders, episode 1's Qin legionary (cast id `qinRider0`) on Qin's horses (cast.js `qinHorse`: the game's horse, chestnut, in the game's iron horse armour's colours with Qin's red at the hem),
// in ranks on the parade ground facing north, the gate. Two sizes of host, one place:
//   NEAR   full figures, each with his own horse, rider seated by cineRide's createMount; each horse and rider acts on the film's clock (fidget: the horse tosses its head, flicks its ears, swishes its tail, shifts its weight; the rider turns his head and settles in the saddle).
//          `const host = await makeQinHost({ scene, act, F, slots })`; host.items[i] = { fig, horse, mount, slot, fid }; host.pose(t) stands them all; clip 17 builds a ridePath for each item (host.items[i].horse, .mount, .fig) and rides them: the module hands over the
//          seated, armed-less riders and their horses; `host.size` is the horse size every rider seats on (the biggest a cast legionary's legs seat); host.show(on).
//   FAR    "three thousand": the ranks to the haze are painted copies, never full figures (CROWD S1): `farRanks({ scene, F, templates, slots })` bakes a posed rider on his horse into one merged geometry per material and draws it instanced at every slot (a few draws
//          for hundreds of riders); the three coats (chestnut, cream, brown, never black) are three templates (`makeFarTemplates`). Static; the lens keeps them soft beside the sharp near figures (fewSharp).
// Marks are in the place `qin`'s own coordinates (qinAt(x, z) -> the world's); yaw 0 faces north (-z), the gate.
const { PI } = Math, V = (x, y, z) => new T.Vector3(x, y, z);
export const qinAt = (x, z) => placeAt4('qin', x, z);
export const qinPoint = (x, y, z) => placeAt4('qin', [x, y, z]);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const rnd = (s, k) => { const v = Math.sin(s * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** The slots of a block of ranks: rows r (z = z0 + dz r, the front row first) of `cols` riders about x = xc, each facing north. -> [{ x, z, yaw: 0, row, col }] */
export function slotsOf({ rows, cols, xc = -84, z0 = 15, dx = 2.5, dz = 3.4, jitter = .12, seed = 5, rowFrom = 0 }) {
  const out = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < (typeof cols === 'function' ? cols(r) : cols); c++) {
    const n = typeof cols === 'function' ? cols(r) : cols, k = rowFrom + r;
    out.push({ x: xc + (c - (n - 1) / 2) * dx + (rnd(seed + k, c) - .5) * jitter * 2, z: z0 + dz * r + (rnd(seed + 9 + k, c) - .5) * jitter * 2, yaw: 0, row: rowFrom + r, col: c });
  }
  return out;
}

/** The tack of a horse in the daylight: no floor glow on the reins and the vertex-coloured saddle and bridle (no white stirrups: clip 11's dayHorse). */
export function dayHorse(horse) {
  // (the iron barding, as the game's plate in this daylight, read white: its own copy of the material, no glow, the colour a step down, a matt iron; INVENTIONS I-40)
  for (const part of [horse.model?.armorMesh, horse.model?.neckArmorMesh, horse.model?.headArmorMesh]) if (part?.material) { const m = part.material.clone(); m.emissive?.setRGB(0, 0, 0); m.emissiveIntensity = 0; m.emissiveMap = null; m.color?.multiplyScalar(.52); if ('metalness' in m) m.metalness = .15; if ('roughness' in m) m.roughness = .82; m.userData = {}; part.material = m; }
  for (const r of horse.reins ?? []) { const m = r.material.clone(); m.emissive?.setRGB(0, 0, 0); m.emissiveMap = null; m.emissiveIntensity = 0; m.userData = {}; m.color?.setRGB(.28, .17, .1); r.material = m; }
  horse.traverse(o => { if (o.isMesh && o.material?.vertexColors && !(horse.reins ?? []).includes(o)) { const m = o.material.clone(); m.emissive?.setRGB(0, 0, 0); m.emissiveMap = null; m.emissiveIntensity = 0; m.userData = {}; m.color?.setRGB(.55, .42, .32); o.material = m; } });
}
const stripAll = f => { for (const k of Object.keys(f.props ?? {})) { const p = f.props[k]; p?.parent?.remove(p); delete f.props[k]; } return f; };   // (Qin's riders sit with empty hands: the crossbow is never loosed here)

/** The biggest horse size (of the film's usual ones) a rider's legs seat: the first that cineRide.seatPlan accepts. */
export function seatSize(rider, sizes = [1.68, 1.6, 1.52, 1.44, 1.36, 1.28, 1.2, 1.1]) {
  for (const size of sizes) { const h = R.createRideHorse({ name: 'probe', coat: 'chestnut', armour: true, size }); try { R.seatPlan(h.size, rider, { pad: h.pad }); return size; } catch { /* a smaller horse */ } }
  throw new Error('qinHost: no horse size seats ' + rider.name);
}
export const makeQinRider = async name => stripAll(await K.makeFigure('qinRider0', { name }));

/** What one horse and its rider do while the host stands (the film's clock, one seed each): the horse tosses its head now and then and flicks an ear, its tail swishes, its weight shifts; the rider turns his head and settles in the saddle. -> (st, t) => { st, extra } */
export function fidgetOf(seed) {
  const r = k => rnd(seed, k), period = 5.5 + 4 * r(1), off = r(2) * period, tossW = .9, sP = 7 + 5 * r(3), sOff = r(4) * sP;
  const burst = (t, P, o, w) => { const u = ((t + o) % P) / w; return u >= 0 && u < 1 ? Math.sin(PI * u) : 0; };
  return (st, t) => {
    const toss = burst(t, period, off, tossW), flick = burst(t, period * .63, off * 2.1, .45), settle = burst(t, sP, sOff, 1.4), dir = r(5) > .5 ? 1 : -1;
    const s2 = { ...st };
    s2.headDown = st.headDown - .2 * toss + .03 * Math.sin(t * .9 + seed);
    s2.headYaw = (st.headYaw ?? 0) + dir * .35 * toss + .06 * Math.sin(t * .5 + seed * 2);
    s2.neck = st.neck + .04 * toss;
    s2.ears = [st.ears[0] + .32 * flick + .04 * Math.sin(t * 1.3 + seed), st.ears[1] + .12 * toss];
    s2.tail = [st.tail[0] + .14 * Math.sin(t * 1.6 + seed), st.tail[1], st.tail[2]]; s2.tailSide = .16 * Math.sin(t * 1.1 + seed * 3);
    s2.roll = (st.roll ?? 0) + .016 * Math.sin(t * .55 + seed) + .02 * settle * dir;
    return { st: s2, extra: { lean: .02 + .05 * settle, headYaw: .3 * Math.sin(t * .33 + seed * 1.7) * (1 - settle), spine: .02 * settle } };
  };
}

/** The near ranks: slots -> riders on horses (every horse of one size). */
export async function makeQinHost({ scene, act, F, slots, size = null, coats = null, riders = null }) {
  const figs = riders ?? await Promise.all(slots.map((s, i) => makeQinRider('qin' + i)));
  const sz = size ?? Math.min(...figs.map(f => seatSize(f)));   // (the biggest size every rider of the host seats: clip 17 mixes Caspian and Hugh in)
  const groundAt = () => F;
  const items = slots.map((slot, i) => {
    const fig = figs[i], horse = coats?.[i] ? R.createRideHorse({ name: 'qh' + i, coat: coats[i], armour: false, size: sz }) : E.qinHorse({ name: 'qinHorse' + i, size: sz });
    dayHorse(horse); scene.add(horse);
    const [wx, wz] = qinAt(slot.x, slot.z), st0 = R.standState(sz, { x: wx, z: wz, yaw: slot.yaw, G: F }), fid = fidgetOf(31 + i * 7);
    let tNow = 0;
    const mount = R.createMount(horse, fig, q => { const { x, z, yaw, ...rest } = q; act(fig, { x, z, yaw }, tNow, rest); });
    return { fig, horse, mount, slot, fid, st0, set: t => { tNow = t; } };
  });
  function stand(i, t, extra = {}) { const it = items[i]; it.set(t); const f = it.fid(it.st0, t); it.mount.ride(f.st, { hands: 'reins', extra: { ...f.extra, ...extra } }); it.fig.updateMatrixWorld(true); }
  const show = on => { for (const it of items) { it.horse.visible = on; it.fig.visible = on; } };
  function pose(t) { show(true); for (let i = 0; i < items.length; i++) stand(i, t); }
  return { items, size: sz, groundAt, stand, pose, show, riders: figs, horses: items.map(it => it.horse), heads: () => figs.map(f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); }) };
}

// ------------------------------------------------------------------ the far ranks: a rider on his horse baked into one geometry per material, drawn instanced at every slot
const ATTRS = ['position', 'normal', 'uv', 'color'];
export function bake(root) {
  root.updateMatrixWorld(true);
  const groups = new Map();
  root.traverse(o => {
    if (!o.isMesh || !o.geometry || !o.material) return;
    for (let p = o; p; p = p.parent) if (p.visible === false) return;
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()); g.applyMatrix4(o.matrixWorld);
    const mats = [].concat(o.material), parts = g.groups?.length ? g.groups : [{ start: 0, count: g.attributes.position.count, materialIndex: 0 }];
    for (const part of parts) {
      const m = mats[part.materialIndex ?? 0]; if (!m) continue;
      let list = groups.get(m); if (!list) groups.set(m, list = []);
      list.push({ g, start: part.start, count: part.count });
    }
  });
  const out = [];
  for (const [mat, list] of groups) {
    const total = list.reduce((a, p) => a + p.count, 0), has = {};
    for (const a of ATTRS) has[a] = list.some(p => p.g.attributes[a]);
    const geo = new T.BufferGeometry();
    for (const a of ATTRS) if (has[a]) {
      const size = list.find(p => p.g.attributes[a]).g.attributes[a].itemSize, arr = new Float32Array(total * size).fill(a === 'color' ? 1 : 0); let at = 0;
      for (const p of list) { const src = p.g.attributes[a]; if (src) for (let i = 0; i < p.count * size; i++) arr[at + i] = src.array[p.start * size + i]; at += p.count * size; }
      geo.setAttribute(a, new T.BufferAttribute(arr, size));
    }
    out.push({ geo, mat });
  }
  return out;
}
/** A rider on his horse, posed standing at the origin facing north on the floor y 0, baked: -> { parts: [{ geo, mat }] }. coat: null = Qin's own chestnut in the iron barding; else a plain coat. */
export async function makeFarTemplate({ scene, act, coat = null, size, seed = 1, rider = null }) {
  const fig = rider ?? await makeQinRider('far' + seed), horse = coat ? R.createRideHorse({ name: 'fh' + seed, coat, armour: false, size }) : E.qinHorse({ name: 'fh' + seed, size });
  dayHorse(horse); scene.add(horse);
  const st = R.standState(size, { x: 0, z: 0, yaw: 0, G: 0 }), m = R.createMount(horse, fig, q => { const { x, z, yaw, ...rest } = q; act(fig, { x, z, yaw }, 0, rest); });
  m.ride(st, { hands: 'reins' }); fig.updateMatrixWorld(true); horse.updateMatrixWorld(true);
  const parts = [...bake(fig), ...bake(horse)];
  horse.visible = false; fig.visible = false;
  return { parts };
}
/** The painted copies: slots [{ x, z, yaw }] (qin's coordinates), templates picked by `pick(slot, i)` (default: in turn). -> the meshes (added to the scene). */
export function farRanks({ scene, F, templates, slots, pick = (s, i) => i % templates.length, seed = 3 }) {
  const per = templates.map(() => []);
  slots.forEach((s, i) => per[pick(s, i)].push(s));
  const meshes = [], M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), P = new T.Vector3();
  templates.forEach((tpl, k) => {
    for (const { geo, mat } of tpl.parts) {
      const im = new T.InstancedMesh(geo, mat, per[k].length); im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false;
      per[k].forEach((s, j) => {
        const [wx, wz] = qinAt(s.x, s.z), sc = 1 + .04 * (rnd(seed, j + 40 * k) - .5);
        Q.setFromAxisAngle(V(0, 1, 0), s.yaw ?? 0); S.set(sc, sc, sc); P.set(wx, F, wz); M.compose(P, Q, S); im.setMatrixAt(j, M);
      });
      im.instanceMatrix.needsUpdate = true; scene.add(im); meshes.push(im);
    }
  });
  return meshes;
}
