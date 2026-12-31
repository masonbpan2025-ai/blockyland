import * as T from 'three';
import { faceScript } from '../../../../cineFaceAct.js';
import * as Gait from '../../../../cineGait.js';
import * as G from '../../../../cineGesture.js';
import { flag, EMBLEMS } from '../../../../brokenSetsGemini4.js';
import * as K from '../common.js';
import { FIELD_KEY } from '../flashes/field.js';

// Luvale's field again in clip 20 (B-36, 2026-12-15; INVENTIONS I20-10, a copy of the B-33 field pocket, clips/flashes/field.js, made whole here because that file's scene hands back neither the banner nor the road):
// the same strip of wheat on its moist farmland beside the gravel highway, the same azure banner planted in it, the same two swordsmen (flashes/field.js fieldCast, the cast's `qiSwordsman`) and farmer; a ground 1400 m across at y 200, 420 m west
// of the clip's place, its light key FIELD_KEY. Three uses: `stand` (the banner planted, the guards at the edge, the farmer on the road: under "hold every pebble" and "a tiny patch of dirt") and `leave` (under the deeds: the
// first guard walks to the banner and pulls it out of the ground by the pole, the two march off down the highway, the farmer walks back to his field).
// THE BANNER IN THE FIST (the B-36 fix for the floating flags): the banner a guard carries is a grip group (userData.hold 'upright', as the cast's spear) whose ORIGIN IS THE FIST and whose pole runs from .9 m below it to 2.7 m above; the carry
// turns the group about the fist each frame, so the pole is always through the fist. (Never offset a held thing's group from the fist: the offset is in the HAND's frame, and a forearm held forward carries it half a metre ahead of the fist.)
const PI = Math.PI, Y0 = 200;
const V = (x, y, z) => new T.Vector3(x, y, z);
export { FIELD_KEY };

const ground = (scene, x, z) => {   // (flashes/field.js's mottled plane)
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#6f9a45'; g.fillRect(0, 0, 256, 256);
  let s = 41; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 900; i++) { g.fillStyle = rnd() < .5 ? '#5a8238' : '#6f9a45'; g.globalAlpha = .25 + .35 * rnd(); const w = 4 + 14 * rnd(); g.fillRect(rnd() * 256, rnd() * 256, w, w * (.5 + rnd())); }
  const tex = new T.CanvasTexture(c); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(350, 350); tex.colorSpace = T.SRGBColorSpace; tex.magFilter = T.NearestFilter;
  const m = new T.Mesh(new T.PlaneGeometry(1400, 1400).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: tex, roughness: 1 })); m.position.set(x, Y0, z); m.receiveShadow = true; m.name = 'field ground'; scene.add(m); return m;
};
const load = async f => { const x = await new T.TextureLoader().loadAsync('/assets/blocks/' + f); x.magFilter = T.NearestFilter; x.minFilter = T.NearestFilter; x.colorSpace = T.SRGBColorSpace; return x; };
const strip = (tex, w, d, x, z, lift) => { const t = tex.clone(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(w, d); t.needsUpdate = true;
  const m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: t, roughness: 1 })); m.position.set(x, Y0 + lift, z); m.receiveShadow = true; return m; };

/** ctx: { cast (flashes/field.js fieldCast's), scene, act(fig, w, t, q), place: (x, y, z) -> world, at (the leave shot's start, film s), len (its length) }
 *  -> { show(on), off(), stand(t), leave(t), camStand(t), camPatch(t), camLeave(t), subject(), banner (the planted flag), held (the guard's banner), holder, ox, oz } */
const _fist = new T.Vector3();
export async function fieldWorld(ctx) {
  const { cast: c, scene, act, place } = ctx, t0 = ctx.at, len = ctx.len;
  const [ox, , oz] = place(-420, 0, 0);
  K.SCENE_LIGHT[FIELD_KEY] = { focus: [ox + 1, Y0 + 1, oz + 3], fogNear: 160, fogFar: 600, horizon: 0xd8ecf8, shadow: 16 };
  const [wheat, farm, gravel] = await Promise.all([load('wheat_stage_7.png'), load('farmland_moist.png'), load('gravel.png')]);
  const root = new T.Group(); root.name = 'the stolen field'; root.position.set(ox, 0, oz); scene.add(root);
  const gnd = ground(scene, ox, oz);
  root.add(strip(gravel, 60, 4, 0, 0, .012), strip(farm, 18, 6.5, 2, 5.75, .014));
  { const a = new T.PlaneGeometry(1, 1).translate(0, .5, 0), b = a.clone().rotateY(PI / 2), m0 = a.clone().rotateY(PI / 4), m1 = b.clone().rotateY(PI / 4), geo = new T.BufferGeometry();
    const pos = [], uv = [], nor = [], idx = []; let base = 0;
    for (const g of [m0, m1]) { pos.push(...g.attributes.position.array); uv.push(...g.attributes.uv.array); nor.push(...g.attributes.normal.array); idx.push(...Array.from(g.index.array, i => i + base)); base += g.attributes.position.count; }
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
    // (B-57: no bare plain round the wheat: the game's grass and flowers in clumps, off the road and the lenses' side near it)
    const soft = (x, z) => .5 + .25 * Math.sin(x * .31 + z * .17) + .25 * Math.sin(z * .43 - x * .11 + 2), h = (x, z, k) => { const v = Math.sin(x * 127.1 + z * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
    for (const [i, [file, tint, share]] of [['short_grass.png', [.95, 1.45, .6], .86], ['azure_bluet.png', [1, 1, 1], .94], ['dandelion.png', [1, 1, 1], 1]].entries()) { const map = await load(file), at = [];
      for (let x = -70; x <= 70; x++) for (let z = -40; z <= 80; z++) { if (Math.abs(z) < 4 || (z > 1 && z < 10 && x > -9 && x < 13) || (z < 0 && z > -9 && Math.abs(x) < 16) || h(x, z, 1) > .04 + .36 * soft(x, z)) continue;
        const q = h(x, z, 2); if (q < share && q >= [0, .86, .94][i]) at.push([x + .5, z + .5]); }
      const up = geo.clone(), nn = up.attributes.normal; for (let k = 0; k < nn.count; k++) nn.setXYZ(k, 0, 1, 0);   // (lit from above, as the mesher's plants)
      const m = new T.InstancedMesh(up, new T.MeshStandardMaterial({ map, color: new T.Color().setRGB(...tint), alphaTest: .5, side: T.DoubleSide, roughness: 1 }), at.length), M4 = new T.Matrix4(); at.forEach(([x, z], k) => m.setMatrixAt(k, M4.makeTranslation(x, Y0, z))); m.receiveShadow = true; m.name = 'plain plants'; m.frustumCulled = false; root.add(m); }
    const cells = []; for (let x = -7; x <= 10; x++) for (let z = 3; z <= 8; z++) if (!(x === 3 && z === 5)) cells.push([x + .5, z + .5]);
    const mesh = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ map: wheat, alphaTest: .5, side: T.DoubleSide, roughness: 1 }), cells.length); mesh.name = 'wheat';
    const M = new T.Matrix4(); cells.forEach(([x, z], i) => mesh.setMatrixAt(i, M.makeTranslation(x, Y0 + .014, z)));
    mesh.castShadow = true; mesh.receiveShadow = true; root.add(mesh); }
  // Qi's banner planted in the wheat: the flag's foot .3 m in the ground, the cloth turned 45 degrees off the lens (the B-33 field)
  const BX = 3.5, BZ = 5.5, holder = new T.Group(); holder.position.set(BX, Y0, BZ); holder.rotation.y = .24; root.add(holder);
  const planted = flag(holder, [0, -.3, 0], '#2a5ab0', EMBLEMS.anchor, 3.6, { w: 1.05 }); planted.name = 'Qi banner in the field';
  planted.traverse(o => { if (o.material) for (const m of [o.material].flat()) m.side = T.DoubleSide; });
  // the banner in a guard's fist: the same flag in a grip group, origin the fist, the foot .9 m below it (the fist .62 m over the ground at the pull: the foot is where the planted one's was, .28 under)
  const grip = new T.Group(); grip.name = 'Qi banner in a guard\'s fist'; grip.visible = false;      // (set in the world on the guard's fist every frame in `leave`: not a hand child, whose carry pose owns the wrist and laid the pole along the forearm)
  const carried = flag(grip, [0, -.9, 0], '#2a5ab0', EMBLEMS.anchor, 3.6, { w: 1.05 }); carried.traverse(o => { if (o.material) for (const m of [o.material].flat()) m.side = T.DoubleSide; });
  root.add(grip);
  // ---- the people (flashes/field.js: the guards face the road; the farmer walks)
  const GUARD = [[1.4, 2.1, .2], [6.2, 2.4, .6]];
  const FARM0 = [ox + 5.2, oz - 1.0];
  const standAt = ctx.standAt ?? t0;     // (the first stand shot: the farmer walks west down the road at 1 m/s from there, as in B-33)
  const standWay = Gait.route([[standAt - 2.2, ox + 5.2, oz - 1.0], [standAt + 40, ox + 5.2 - 42.2, oz - 1.0]], { leg: Gait.legOf(c.farmer) });
  const g0 = c.guards[0], g1 = c.guards[1];
  // leave: the guard 0 from his post to the pole (1.5-2.9 s), bent, takes it (hand on it at +2.9, the pole out of the ground by +3.5), marches; the second after him; the farmer back to the field
  const POLE = V(ox + BX, Y0 + .62, oz + BZ), APP = [ox + BX - .75, oz + BZ - .55];
  const gw0 = Gait.route([[t0, ox + GUARD[0][0], oz + GUARD[0][1], { yaw: GUARD[0][2] }], [t0 + .5, ox + GUARD[0][0], oz + GUARD[0][1]], [t0 + 1.9, APP[0], APP[1], { yaw: Math.atan2(-(ox + BX - APP[0]), -(oz + BZ - APP[1])) }],
    [t0 + 4.0, APP[0], APP[1]], [t0 + 4.6, ox + 3.2, oz + 1.2], [t0 + len + 2, ox + 14, oz + .6]], { leg: Gait.legOf(g0) });
  const gw1 = Gait.route([[t0, ox + GUARD[1][0], oz + GUARD[1][1], { yaw: GUARD[1][2] }], [t0 + 4.3, ox + GUARD[1][0], oz + GUARD[1][1]], [t0 + 5.0, ox + 6.0, oz + 1.2], [t0 + len + 2.6, ox + 15.5, oz + .6]], { leg: Gait.legOf(g1) });
  const fw = Gait.route([[t0, ox - 10.5, oz - 1.0, { yaw: -PI / 2 }], [t0 + 4.2, ox - 5.0, oz + .2], [t0 + len + 1.5, ox - 3.4, oz + 2.7, { yaw: -PI / 2 + .6 }]], { leg: Gait.legOf(c.farmer) });
  // the pull: G.pickUp on the right hand, at the pole; the grip group takes the pole as the hand grabs (the planted flag hides on the same frame)
  const pg = G.perform(g0);
  const PULL = t0 + 2.0;     // the reach starts
  const mPick = pg.add(PULL, G.pickUp(g0, { side: 'R', at: POLE, carry: [.02, -.5, .5], lean: .26, reach: 16, wait: 4 }));
  const grabT = mPick?.grab ?? PULL + 22 / 30;
  const faces = faceScript({ cast: { farmer: c.farmer, g0, g1 }, duration: t0 + len + 6, cuts: [], opening: { farmer: 'grief', g0: 'contempt', g1: 'resolve' },
    beats: [{ who: 'farmer', t: 0, emotion: 'grief', amount: .8, look: () => V(ox - 30, Y0 + .4, oz) }, { who: 'farmer', t: t0 + 2.0, emotion: 'surprise', amount: .6, look: () => g0.head.getWorldPosition(V(0, 0, 0)) }, { who: 'farmer', t: t0 + 3.6, emotion: 'joy', amount: .45, look: () => V(ox + 3, Y0 + .3, oz + 4) },
      { who: 'g0', t: 0, emotion: 'contempt', amount: .6, look: () => V(ox + BX, Y0 + 1.0, oz + BZ) }, { who: 'g0', t: t0 + 3.4, emotion: 'resolve', amount: .6, look: () => V(ox + 20, Y0 + 1.6, oz + .6) }, { who: 'g1', t: 0, emotion: 'resolve', amount: .5, look: () => V(ox - 10, Y0 + 1.6, oz) }] });
  const show = on => { gnd.visible = on; root.visible = on; for (const f of c.list) f.visible = on; if (!on) grip.visible = false; };
  const L0 = V(ox - 7.5, Y0 + 1.7, oz - 2.0), LK = V(ox + 2.5, Y0 + 1.8, oz + 3.5);
  const out = {
    show, off: () => show(false), ox, oz, holder, planted, grip, grabT, guard: g0,
    camStand: (t, k, from) => ({ pos: L0.clone().lerp(LK, Math.max(0, t - from) * .035), look: LK.clone(), fov: 32 }),
    camPatch: (t, k, from) => { const u = Math.max(0, t - from) * .025, a = V(ox - 6, Y0 + 11, oz - 17), b = V(ox + 3, Y0 + .6, oz + 5.2); return { pos: a.clone().lerp(b, u), look: b.clone(), fov: 36 }; },
    camLeave: (t, k) => ({ pos: V(ox + .5, Y0 + 1.7, oz - 8.5 + .35 * Math.max(0, t - t0)), look: V(ox - .5, Y0 + 1.7, oz + 3.5), fov: 42 }),
    subject: () => { c.farmer.updateMatrixWorld(true); return c.farmer.head.getWorldPosition(V(0, 0, 0)); },
    // the banner planted, the guards at the edge, the farmer on the road (a stand: the farmer walks west as in B-33, from tt)
    stand(t) { show(true); planted.visible = true; grip.visible = false;
      const w = standWay(t);
      act(c.farmer, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: Y0 }, t, { y: Y0, lean: .1, headPitch: -.32 });
      c.guards.forEach((g, i) => { const [x, z, yaw] = GUARD[i]; act(g, { x: ox + x, z: oz + z, yaw, y: Y0 }, t, { y: Y0 }); });
      faces.apply(Math.min(t, t0 - .01), ['farmer', 'g0', 'g1'], { headShare: .22 }); },
    leave(t) { show(true);
      const a = gw0(t), b = gw1(t), f = fw(t), pulled = t >= grabT;
      planted.visible = !pulled; grip.visible = pulled;
      // the grip group is the guard's, from his grab on; before it the planted flag is the field's
      act(g0, { x: a.x, z: a.z, yaw: a.yaw, phase: a.phase ?? 0, stride: a.stride ?? 0, run: a.run, y: Y0 }, t, pg.pose(t, { x: a.x, z: a.z, yaw: a.yaw }, { y: Y0 }));
      if (pulled) { g0.updateMatrixWorld(true); g0.handR.getWorldPosition(_fist); root.worldToLocal(_fist); grip.position.copy(_fist); grip.rotation.set(.04, a.yaw, 0, 'YXZ'); }
      grip.userData.heldBy = pulled ? { fig: g0, hand: 'R' } : null;
      act(g1, { x: b.x, z: b.z, yaw: b.yaw, phase: b.phase ?? 0, stride: b.stride ?? 0, run: b.run, y: Y0 }, t, { y: Y0 });
      act(c.farmer, { x: f.x, z: f.z, yaw: f.yaw, phase: f.phase ?? 0, stride: f.stride ?? 0, run: f.run, y: Y0 }, t, { y: Y0, lean: .03, headPitch: t < t0 + 3.4 ? -.2 : .02 });
      faces.apply(t, ['farmer', 'g0', 'g1'], { headShare: .22 }); },
  };
  out.off();
  return out;
}
