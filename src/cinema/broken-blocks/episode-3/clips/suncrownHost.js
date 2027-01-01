import * as T from 'three';
import { createModelArmy } from '../../../cineArmy.js';
import { lensCull } from '../../../cineCrowd.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { carriedBanner } from './banner.js';
import { REALM_CLOTH } from './clip22/sets.js';

// THE SIX REALMS' HOSTS AT SUNCROWN BLUFF (B-32, 2026-12-21, the user at clip 24's `end`: "the fields should be filled with soldiers, can't be empty like this").
// One shared module for the clips that stand on the bluff (1, 22, 23, 24, 25): the same army stands there all day, so nobody appears or vanishes between shots, and a clip only says what it is doing:
//   const host = await createSuncrownHost({ stage, scene, sets, makeFigure: mk });      // sets: clip22/sets.js makeSets(); makeFigure(id, name): K.makeFigure
//   host.at(t, { raise: t0, pump: [[t0, t1], ...] });                                   // each frame, from the clip's director
//     (no argument: standing at ease, a few men turning their heads; `raise` sends every sword to the sky, each man at his own moment from t0; `pump` windows: the raised swords pumped in the cheer)
// Six blocks, one a realm (the realm's own polished cast figure as the template, its colours, its banners), in wedges round the bluff beyond the plaza's rim: on the two terraces and over the grass as far as the box
// reaches (r 16.5 to 60). Each block is made of units, four ranks and nine degrees wide, lanes left between them, the front rank officers (taller, with the banners); the steps and the road south are left clear, so is the river,
// and no man stands within a metre of a terrace's edge, whatever the lens. Men of different heights and stances; the near ones (the terraces) are drawn every frame in the raise and the cheer, the far ones at a lower rate.
// Copies of the polished figures through createModelArmy (cineArmy.js): no new kind of soldier.

export const HOST_REALMS = [['qi', 'qiSwordsman0'], ['luvale', 'luShield0'], ['yan', 'yanScout1'], ['westmarch', 'westmarchGuard0'], ['sorrel', 'sorrelSoldier0'], ['jin', 'piglinBrute0']];
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const hash = (i, k) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const R0 = 16.6, R1 = 92, ROW = 1.35, ARC = 1.12, UNIT_DEG = 9, UNIT_ROWS = 4, NEAR_R = 33, VAST_R = 60;      // (2026-12-22: to r 92, the forest's edge, over the flat grass: `VAST_R` and out are the distant ranks, drawn once a second)
const EDGES = [15, 22, 30];                                     // the terraces' rims (r)

/** The men's places in the place's own coordinates, by realm: [{ x, z, yaw, tall, ... }]. `ground(x, z)` the world's height there. */
export function hostSlots(ground, { density = 1 } = {}) {
  const out = HOST_REALMS.map(() => []);
  let id = 0;
  HOST_REALMS.forEach((_, k) => {
    const a0 = 100 + 60 * k, a1 = a0 + 60;
    for (let j = 0, r = R0; r <= R1; j++, r = R0 + j * ROW) {
      const inUnit = j % (UNIT_ROWS + 1);
      if (inUnit === UNIT_ROWS) continue;                                                      // (the lane between two units' ranks)
      if (EDGES.some(e => Math.abs(r - e) < 1.35)) continue;                                   // (nobody on a terrace's rim)
      const step = ARC / r * 180 / PI;
      for (let a = a0 + 1.6 / r * 180 / PI; a < a1 - 1.6 / r * 180 / PI; a += step) {
        const u = a / UNIT_DEG, du = Math.abs(u - Math.round(u)) * UNIT_DEG * PI / 180 * r;      // metres to the nearest lane line
        if (du < .85) continue;
        id++;
        const p = r < 34 ? 1 : .7;      // (even beyond the terraces: no thinning, so no empty band between the last ranks and the trees) if (hash(id, 1) > p * density) continue;
        const rr = r + (hash(id, 2) - .5) * .3, aa = (a + (hash(id, 3) - .5) * step * .35) * PI / 180, x = Math.cos(aa) * rr, z = Math.sin(aa) * rr;
        if (Math.abs(x) < 7.4 && z > 8) continue; if ((z > 39 && Math.abs(x) < 68) || Math.abs(x) > 92 || z < -92) continue;     // (the steps and the road south; the river; the box)
        let h = ground(x, z); if (!Number.isFinite(h)) { if (r < 31) continue; h = 6; }
        // (the terraces: nobody on a slope or a rim; the fields beyond r 31 are the grass's own rolling, every man stands on its height)
        if (r < 31) { let flat = true; for (const [dx, dz] of [[.95, 0], [-.95, 0], [0, .95], [0, -.95], [.7, .7], [-.7, -.7]]) if (Math.abs(ground(x + dx, z + dz) - h) > .55) flat = false; if (!flat) continue; }
        const officer = inUnit === 0 && hash(id, 4) < .8;
        out[k].push({ x, z, y: h, yaw: Math.atan2(x, z) + (hash(id, 5) - .5) * .22, r, officer, i: id,
          tall: officer ? 1.05 + hash(id, 6) * .05 : .94 + hash(id, 6) * .1, lean: (hash(id, 7) - .5) * .06, headYaw0: (hash(id, 8) - .5) * .5, look: hash(id, 9) < .3, delay: hash(id, 10) * .5, freq: 1.8 + hash(id, 11) * .9, up: .93 + hash(id, 12) * .07 });
      }
    }
  });
  return out;
}

export async function createSuncrownHost({ stage, scene, sets, makeFigure, density = 1 }) {
  const { OXs, OZs } = sets;
  const ground = (x, z) => { const g = stage.groundAt?.(x + OXs, z + OZs); return typeof g === 'number' && isFinite(g) ? g : NaN; };
  const slots = hostSlots(ground, { density });
  const realms = [], culled = [];
  for (const [k, [realm, castId]] of HOST_REALMS.entries()) {
    const fig = await makeFigure(castId, 'host-' + realm);
    for (const key of ['spear', 'bow', 'axe', 'arrow', 'quiver', 'crop', 'staff', 'decree']) if (fig.props?.[key]) fig.props[key].visible = false;
    const sw = fig.props?.sword ?? fig.props?.weapon; if (sw) sw.visible = true; if (fig.props?.shield) fig.props.shield.visible = true;
    const mine = slots[k], near = mine.filter(s => s.r < NEAR_R), far = mine.filter(s => s.r >= NEAR_R && s.r < VAST_R), vast = mine.filter(s => s.r >= VAST_R);
    // (2026-12-28, clip 25: "very memory intensive and very slow": one figure a realm in place of three, its pieces merged into one part a limb (cineCrowd.js mergeSolid), and beyond NEAR_R a simpler copy: 32 million triangles and 16,000 draws a frame before)
    const mkArmy = (men, crowd) => men.length ? createModelArmy(scene, { n: men.length, kind: 'foot', figure: () => fig, weapon: 'sword', faceSets: EXPRESSIONS, crowd }) : null;
    const armyNear = mkArmy(near, { solid: true }), armyFar = mkArmy(far, { solid: true, still: true, detail: { minTri: .004, minSize: .12 }, gap: .012 }), armyVast = mkArmy(vast, { solid: true, still: true, detail: { minTri: .012, minSize: .36 }, gap: .02 });
    for (const a of [armyNear, armyFar, armyVast]) if (a) culled.push(...a.meshes);
    realms.push({ realm, near, far, vast, armyNear, armyFar, armyVast });
  }
  lensCull(scene, culled, { radius: 1.5, shadow: 1.5 });      // (a realm's block outside the lens costs nothing)
  // the banners: one at the front rank of every second unit, the bearer's right hand on its pole, the cloth turned to the altar
  const made = [];
  HOST_REALMS.forEach(([realm], k) => {
    const [cloth, trim] = REALM_CLOTH[realm]; let n = 0;
    for (const m of slots[k]) if (m.officer && m.r < 58 && (Math.round(Math.atan2(m.z, m.x) * 180 / PI / UNIT_DEG) + Math.round((m.r - R0) / (ROW * (UNIT_ROWS + 1)))) % 2 === 0 && hash(m.i, 20) < .6) {
      const g = new T.Group(); const ry = Math.atan2(m.z, -m.x); g.rotation.y = ry;
      const right = new T.Vector3(Math.cos(m.yaw), 0, -Math.sin(m.yaw)); g.position.set(m.x + OXs + right.x * .34, m.y + .82, m.z + OZs + right.z * .34);
      carriedBanner(g, cloth, trim); made.push(g); m.bearer = true; n++;
    }
  });
  // (they never move: one instanced mesh for each of the banner's five pieces, a colour a copy, not five meshes a banner: 1,500 of a frame's 2,100 draws, 2026-12-28)
  const banners = [];
  { const parts = made.map(g => { g.updateMatrixWorld(true); const l = []; g.traverse(o => { if (o.isMesh) l.push(o); }); return l; });
    for (let k = 0; k < (parts[0]?.length ?? 0); k++) { const im = new T.InstancedMesh(parts[0][k].geometry, new T.MeshLambertMaterial({ color: 0xffffff, side: T.DoubleSide }), made.length);
      parts.forEach((l, i) => { im.setMatrixAt(i, l[k].matrixWorld); im.setColorAt(i, l[k].material.color); }); im.name = 'host banners'; im.castShadow = true; im.frustumCulled = false; scene.add(im); banners.push(im); } }
  // the distant ranks' banners: tall poles over the men (4.6 m, the men 1.8), a cloth at the top turned to the altar; two instanced meshes for all of them
  const vb = []; HOST_REALMS.forEach(([realm], k) => { const [cloth] = REALM_CLOTH[realm]; for (const m of slots[k]) if (m.r >= VAST_R && m.officer && hash(m.i, 21) < .5) vb.push({ m, cloth }); });
  const poleMesh = new T.InstancedMesh(new T.BoxGeometry(.09, 4.6, .09), new T.MeshStandardMaterial({ color: 0xc9a23a, roughness: .6 }), Math.max(1, vb.length));
  const clothMesh = new T.InstancedMesh(new T.PlaneGeometry(1.0, 1.5), new T.MeshStandardMaterial({ color: 0xffffff, roughness: .9, side: T.DoubleSide }), Math.max(1, vb.length));
  { const M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), S1 = new T.Vector3(1, 1, 1), up = new T.Vector3(0, 1, 0);
    vb.forEach(({ m, cloth }, i) => { const ry = Math.atan2(m.x, m.z); Q.setFromAxisAngle(up, ry); P.set(m.x + OXs, m.y + 2.3, m.z + OZs); poleMesh.setMatrixAt(i, M.compose(P, new T.Quaternion(), S1));
      P.set(m.x + OXs + Math.cos(ry) * .55, m.y + 3.7, m.z + OZs - Math.sin(ry) * .55); clothMesh.setMatrixAt(i, M.compose(P, Q, S1)); clothMesh.setColorAt(i, new T.Color(cloth)); });
    poleMesh.count = clothMesh.count = vb.length; poleMesh.instanceMatrix.needsUpdate = clothMesh.instanceMatrix.needsUpdate = true; if (clothMesh.instanceColor) clothMesh.instanceColor.needsUpdate = true; poleMesh.frustumCulled = clothMesh.frustumCulled = false; poleMesh.visible = clothMesh.visible = false; scene.add(poleMesh, clothMesh); }
  const total = slots.reduce((a, s) => a + s.length, 0);
  let last = { near: -1, far: -1, vast: -1 };
  const listOf = (men, t, S) => men.map(m => {
    const up = S.raise == null ? 0 : sm(S.raise + m.delay, S.raise + m.delay + .3, t) * (S.lower == null ? 1 : 1 - sm(S.lower + m.delay, S.lower + m.delay + .4, t));
    let pump = 0; for (const [a, b] of S.pump ?? []) pump = Math.max(pump, sm(a - .1 + m.delay * .5, a + .3 + m.delay * .5, t) * (1 - sm(b - .2, b + .4 + m.delay * .5, t)));
    const w = Math.sin(t * m.freq * 2 * PI + m.i * 1.3), bob = up * pump * (.5 + .5 * w) * .2;
    const f = { x: m.x + OXs, y: m.y, z: m.z + OZs, yaw: m.yaw, tall: m.tall, lean: m.lean + pump * .05, stride: 0, phase: t * m.freq * 1.4 };
    f.headYaw = m.headYaw0 + (m.look ? .45 * Math.sin(t * .35 + m.i * 2.1) : 0) + (up ? .15 * Math.sin(t * 1.7 + m.i) * pump : 0);
    if (m.bearer) { f.armR = .42; f.armRz = .1; f.elbowR = 1.25; }
    else if (up > .01) { f.brandish = clamp(up * m.up - bob); f.phase = t * m.freq * 1.1; }
    return f;
  });
  return {
    total, realms, banners, slots,
    /** the hosts at time t; `S`: { raise: t0 (every sword to the sky from t0, each man at his own moment), lower: t1, pump: [[t0, t1], ...] } */
    at(t, S = {}) {
      const busy = (S.raise != null && t > S.raise - .1 && t < S.raise + 1.2) || (S.pump ?? []).some(([a, b]) => t > a - .2 && t < b + .8);
      const bn = busy ? Math.round(t * 30) : Math.floor(t * 6), bf = busy ? Math.round(t * 10) : Math.floor(t * 3);
      const mode = globalThis.__hostMode ?? 'full';      // ('off' | 'base' | 'full': for the frame-time test only)
      if (mode === 'off') { this.hide(); return; }
      const bv = Math.floor(t * 1.2), drawNear = bn !== last.near, drawFar = bf !== last.far, drawVast = bv !== last.vast; last = { near: bn, far: bf, vast: bv };
      for (const r of realms) { if (drawNear && r.armyNear) r.armyNear.draw(listOf(r.near, t, S)); if (drawFar && r.armyFar) r.armyFar.draw(listOf(r.far, t, S));
        if (r.armyVast) { if (mode === 'base') r.armyVast.hide(); else if (drawVast) r.armyVast.draw(listOf(r.vast, t, S)); } }
      poleMesh.visible = clothMesh.visible = mode === 'full';
      for (const b of banners) b.visible = true;
    },
    hide() { for (const r of realms) { r.armyNear?.hide(); r.armyFar?.hide(); r.armyVast?.hide(); } for (const b of banners) b.visible = false; poleMesh.visible = clothMesh.visible = false; last = { near: -1, far: -1, vast: -1 }; },
  };
}
