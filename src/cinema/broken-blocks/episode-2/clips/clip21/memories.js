import * as T from 'three';
import * as G from '../../../../cineGesture.js';
import * as R from '../../../../cineRide.js';
import * as A from '../../../../cineActing.js';
import { travelCam, pushIn } from '../../../../cineShots.js';
import * as Camera from '../../../../cineCrowdShots.js';
import { eyePoint } from '../../../../cineFaceAct.js';
import { BLOCKS as B } from '../../../../../blocks.js';
import { CAST, buildEntry } from '../../castIndex.js';
import * as EC from '../../cast.js';
import * as K from '../common.js';
import { skinMarks, HALDOR_BRUISE_FADED, HALDOR_SWEAT } from '../faceMarks.js';
import { buildKestrel, placeAt2, placeBox2, PLACES2 } from '../../sets.js';
import { WEST, FG } from '../clip20/sets.js';      // (its import also sets the two places' lights: K.SCENE_LIGHT.e2Kestrel, e2Gate)

// Clip 21's two memories under "yet giving back one strip of dirt brought half the realms to our door" (ha-awake p2; OPPS-clip21 row 1's held medium row, the
// coordinator 2026-12-15, now on the pocket kit): two cuts of 1.1 s, each a shot clip 20 made, in its own place and its own light, the war room's again at the cut back.
//   deeds   "one strip of dirt": at Kestrel's peace altar Haldor, helmeted as he was there, slams the land's deeds down (ARM_ACTING G7 putDown, clip 20's `slam`:
//           clip20.js:138-146, 178-183, 317; the deeds I20-1), the slap on "dirt". Kestrel is a pocket 1.5 km from Goldport (its own land, sets.js buildKestrel).
//   envoys  "brought half the realms": three envoys in their own realms' colours ride up Goldport's west road for the gate under their banners (clip 20's `gate1`:
//           HORSE_RIDING S4's canter lens, clip20.js:153-174, 288-292, 323; the banners I20-2). Goldport's gate is the war room's own city (clip 10 builds it).
// Hand-made, as clip 20's: the deeds and the banners' cloth (INVENTIONS I20-1, I20-2).
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const F = 10;                                                              // Kestrel's platform: a figure stands at y 10 (clip20/sets.js F)
const atK = (x, y, z) => placeAt2('kestrel', [x, y, z]), atG = (x, y, z) => K.placeAt('qi', [x, y, z]);
const P = (x, y, z) => V(...atK(x, y, z)), PG = (x, y, z) => V(...atG(x, y, z));

/** The world: Kestrel built (its land: MEMORY_LAND) and the west road's sand as clip 20 lays it (clip20/sets.js makeSets' edit, copied). */
export function memoriesEdit(st) {
  buildKestrel(st);
  { const [ax, , az] = K.placeAt('qi', [WEST.x0, 0, WEST.z0]), [bx, , bz] = K.placeAt('qi', [WEST.x1, 0, WEST.z1]); for (let cx = ax >> 4; cx <= bx >> 4; cx++) for (let cz = az >> 4; cz <= bz >> 4; cz++) st.world.getOrCreateChunk(cx, cz); }
  for (let x = WEST.x0; x <= WEST.x1; x++) for (let z = WEST.z0; z <= WEST.z1; z++) {
    const [wx, , wz] = K.placeAt('qi', [x, 0, z]);
    for (let y = 1; y <= 3; y++) st.put(wx, y, wz, y === 3 ? (z >= 30 && z <= 34 ? ((x * 7 + z * 13) % 5 < 2 ? B.COARSE_DIRT : B.GRAVEL) : (x * 7 + z * 13) % 10 < 9 ? B.SAND : B.SANDSTONE) : B.SAND);
  }
  st.world.light?.relightAll?.();
}
export const MEMORY_LAND = ['kestrel'];
/** Goldport's land kept flat out to the west road (clip 20's land plan: the place's box from WEST.x0), before the director is mounted (gameLook lays the land then). */
export function keepRoad(stage) {
  const gb = placeBox2('goldport', PLACES2.goldport.box), g = stage.landPlan?.places.find(p => p.name === 'goldport');
  if (!g) { console.warn('clip21 memories: no goldport land entry; the west road may be under the game land'); return; }
  const box = placeBox2('goldport', [WEST.x0, PLACES2.goldport.box[1], PLACES2.goldport.box[2], PLACES2.goldport.box[3]]); g.box = box; g.keep = [box]; void gb;
}

const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const OFF = ['sword', 'weapon', 'bow', 'shield', 'mace', 'stick', 'staff', 'spear', 'tip', 'crop'];
const ENVOY_C = ['#5a8a3a', '#7a4a9a', '#c9742a'], BANNER = [[0x5a8a3a, 0xf2f0e4], [0x7a4a9a, 0xf2f0e4], [0xc9742a, 0xf2f0e4]];

/** The people: Haldor as he was at Kestrel (helmeted, the bruise and a little sweat) and the three envoys (clip 20's). -> { haldorK, env, list } */
export async function memoriesCast() {
  const haldorK = await K.makeFigure('haldorArmour', { name: 'haldorK' });
  const env = await Promise.all([2, 3, 4].map((k, i) => copy('courier0', () => EC.envoy(k, ENVOY_C[i]), `env${i}`)));
  for (const f of [haldorK, ...env]) for (const k of OFF) if (f.props?.[k]) f.props[k].visible = false;
  return { haldorK, env, list: [haldorK, ...env] };
}

/**
 * The two shots into the clip's pockets ('kestrel', 'gate'). ctx: { pk, scene, act (the clip's), sets (its light(site, t, key)), cast (memoriesCast's), S (shot starts),
 * end (the envoys' end), sun }. -> { pose(name, t) -> bool, cams: { deeds, envoys }, subject, look, T_DOWN, deedsAt, faces, beats }
 */
export function memoryShots({ pk, scene, act, sets, cast, S, end, sun }) {
  const { haldorK, env } = cast;
  // ---- the deeds (I20-1, clip20/sets.js): three rolled sheets tied in red, each with a red wax seal; 34 cm
  const wd = (c, r = .8) => new T.MeshStandardMaterial({ color: c, roughness: r });
  const deeds = new T.Group(); deeds.name = 'deeds'; scene.add(deeds);
  for (const [dz, ry] of [[-.045, .1], [0, 0], [.045, -.1]]) { const g = new T.Group(); g.position.z = dz; g.rotation.y = ry; deeds.add(g);
    const roll = new T.Mesh(new T.BoxGeometry(.34, .05, .05), wd(0xe6dcc0, .95)); roll.castShadow = true; g.add(roll);
    for (const x of [-.1, .1]) { const rb = new T.Mesh(new T.BoxGeometry(.024, .058, .058), wd(0xa8281e, .6)); rb.position.x = x; g.add(rb); }
    const seal = new T.Mesh(new T.BoxGeometry(.04, .014, .04), wd(0x8a1810, .5)); seal.position.set(0, .03, 0); g.add(seal); }
  // ---- Haldor at the altar's south side facing it (clip 20's HAL, yaw 0), the deeds carried in his left fist; the putDown (G7) lays them on the altar, the slap on "dirt"
  const HAL = { x: 2.4, z: 2.8 }, DEED = { x: 2.35, z: 1.85 }, ALT_TOP = F + 1, HAND_Y = ALT_TOP + .17, CARRY_L = [.02, -.5, .5];
  const wH = { ...(([x, , z]) => ({ x, z }))(atK(HAL.x, 0, HAL.z)), yaw: 0, y: F };
  const PUT = S.deeds + .3, pH = G.perform(haldorK);
  G.hold(pH, S.deeds - 1, 'L', { arm: CARRY_L });
  const mDeed = pH.add(PUT, G.putDown(haldorK, { side: 'L', at: P(DEED.x, HAND_Y, DEED.z), from: { arm: CARRY_L }, lean: .22 }));
  const T_DOWN = mDeed?.down ?? PUT + .5;
  const idleK = (() => { const i = A.idle(91, { base: A.addPose(A.POSES.restStand, { lean: .04, spine: .04, headPitch: .14 }), energy: .02, kinds: ['adjust'] }); return t => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = i(t); return rest; }; })();
  const skin = skinMarks(haldorK);
  function poseDeeds(t) {
    act(haldorK, wH, t, pH.pose(t, wH, { ...idleK(t), y: F }));
    skin.show([...HALDOR_BRUISE_FADED, ...HALDOR_SWEAT.slice(0, 3)]);
    haldorK.updateMatrixWorld(true);
    if (t < T_DOWN) { deeds.position.copy(haldorK.handL.localToWorld(V(0, -.1, .02))); deeds.rotation.set(0, haldorK.rotation.y + 1.3, 0); }
    else { deeds.position.copy(P(DEED.x, ALT_TOP + .04, DEED.z)); deeds.rotation.set(0, .35, 0); }
  }
  pk.add('kestrel', { light: (site, t) => sets.light(site, t, 'e2Kestrel'), sun: K.LIGHT_I.sun, look: { name: 'natural', time: 'day', sun, sources: [], exposure: .85 } }).hold('kestrel', haldorK, deeds);

  // ---- the envoys: HORSE_RIDING S3's horse (1.68), S4's canter (the speed picks the gait), up the west road's three lanes for the gate; each banner head end up in the right fist,
  // the reins in the left (cineRide hands 'left'); they are 1.5 s into the canter at the cut
  const horse = (name, coat) => { const h = R.createRideHorse({ name, coat, size: 1.68 }); scene.add(h); return h; };
  const hE = [horse('hEnv0', 'darkbrown'), horse('hEnv1', 'creamy'), horse('hEnv2', 'brown')];
  const T_ENV = S.envoys - 1.5, V_ENV = 6, ENVZ = [30.7, 32.2, 33.7], ENVX0 = [-218.4, -215.9, -219.9], RUN = 5;
  const pE = ENVZ.map((z, i) => { const [a0, , b0] = atG(ENVX0[i], FG, z), [a1, , b1] = atG(ENVX0[i] + V_ENV * RUN, FG, z); return R.ridePath([[T_ENV, a0, b0], [T_ENV + RUN, a1, b1]], { horse: hE[i], groundAt: () => FG, yaw0: -PI / 2 }); });
  let tNow = 0;
  const mE = env.map((e, i) => R.createMount(hE[i], e, q => { const { x, z, yaw, ...rest } = q; act(e, { x, z, yaw, phase: 0, stride: 0 }, tNow, rest); }));
  BANNER.forEach(([c, b], i) => { const g = new T.Group(); g.name = 'banner';
    const part = (sz, at, col) => { const m = new T.Mesh(new T.BoxGeometry(...sz), new T.MeshLambertMaterial({ color: col, side: T.DoubleSide })); m.position.set(...at); m.castShadow = true; g.add(m); return m; };
    part([.06, 4.0, .06], [0, 1.6, 0], 0x6b4a2a); part([.07, .1, .07], [0, 3.62, 0], b); part([.05, .05, .96], [0, 3.42, 0], 0x6b4a2a);
    part([.03, 1.4, .9], [0, 2.62, 0], c); part([.05, .3, .86], [0, 2.72, 0], b);
    // (B-37, the scout's GRIP: the group's ORIGIN IS THE FIST, as clip 20's B-36 made its banners: the pole runs from .4 m below the fist to 3.6 m above it. The old `position.y = -.5` was in the HAND's frame, and the film turns an 'upright' prop about the fist each frame, so with the forearm held forward the pole stood .4 m off the fist.)
    g.userData.hold = 'upright'; g.userData.tilt = .06; g.position.set(0, 0, 0); env[i].handR.add(g); env[i].props.banner = g; });
  const dust = A.createDustInstanced(scene, { color: 0xc9b58c, max: 600, life: .9, size: 2.4 });
  for (const p of pE) for (const e of R.dustEvents(p, { from: p.t0, to: p.t1, amount: .8 })) dust.burst({ ...e, color: 0xcdb88d });
  function poseEnvoys(t) { tNow = t; dust.update(t); mE.forEach((m, i) => m.ride(pE[i].at(t), { hands: 'left', path: pE[i] })); }
  pk.add('gate', { light: (site, t) => sets.light(site, t, 'e2Gate'), sun: K.LIGHT_I.sun, look: { name: 'natural', time: 'day', sun, sources: [], exposure: .85 } }).hold('gate', ...env, ...hE, dust.group ?? dust.mesh);

  // ---- the lenses: over the altar onto the deeds and his face (clip 20 framed its slam from the altar's far side; a few in focus) and gate1 (HORSE S4's canter lens beside the lead envoy)
  const eyesOf = f => { f.updateMatrixWorld(true); return eyePoint(f, V(0, 0, 0)); };
  const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
  let RIDE = null;
  const rideH = () => { if (RIDE) return RIDE; poseEnvoys(S.envoys + .5); RIDE = { he: headOf(env[0]).y - FG, len: 2.4 * 1.68 / 1.4 }; return RIDE; };
  let ride = null;
  const cams = {
    // (the frames of 03:20: framed from the altar's far side the lens stood at his chest, on ground below the platform's, and the altar's top hid the deeds; so a lens over
    //  the altar, 1.3 m above its top and 1.8 m beyond the deeds, looking down across them to his face: the deeds land in the picture, his face over them)
    deeds: (() => { const c = pushIn(() => ({ pos: P(DEED.x - 1.0, ALT_TOP + 1.3, DEED.z - 1.8), look: P(HAL.x, ALT_TOP + .45, HAL.z - .4), fov: 40 }), { from: S.deeds, rate: .05 }); return (t, k) => Camera.fewSharp(c(t, k), [eyesOf(haldorK)], { behind: 4 }); })(),
    envoys: (t, k) => { if (!ride) { const H = rideH(), p = pE[0], c = travelCam(u => { const s = p.at(u); return { x: s.x, z: s.z }; }, { side: -1, dist: 3.4 * H.he, height: .38 * H.he, lookUp: .62 * H.he, fov: 33, ahead: .41 * H.len, gain: 0, from: S.envoys, ground: 0 });
      ride = u => { const v = c(u); v.pos.y += FG; v.look.y += FG; return v; }; poseEnvoys(t); }
      return Camera.fewSharp(ride(t), [eyesOf(env[0])], { behind: 4 }); },
  };
  return {
    cams, T_DOWN, PUT, deedsSpot: P(DEED.x, ALT_TOP, DEED.z),
    pose(name, t) { if (name === 'deeds') { poseDeeds(t); return true; } if (name === 'envoys') { poseEnvoys(t); return true; } return false; },
    subject: name => (name === 'deeds' ? [haldorK] : name === 'envoys' ? env : null),
    look: (name, more = {}) => pk.look(name === 'deeds' ? 'kestrel' : 'gate', more),
    faces: { deeds: ['haldorK'], envoys: [] },
    beats: [{ who: 'haldorK', t: S.deeds, emotion: 'resolve', amount: .6, look: () => P(DEED.x, ALT_TOP, DEED.z) }],
    opening: { haldorK: 'resolve' },
    end,
  };
}
