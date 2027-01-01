// A rider sits on its mount and keeps its seat: the skeleton on a spider, the baby zombie on a chicken
// (https://minecraft.wiki/w/Spider_Jockey and /w/Chicken_Jockey). The spider takes its skeleton along; the chicken goes
// where its zombie walks. Each tick the rider thinks as it always does, and when everybody has moved it is put back on
// the seat with its legs out in front, so that what is drawn never shows it standing, hopping or being pushed off.
// The two are one: they move, are saved and despawn together, though each has its own health and is hurt alone. Only
// water parts them (this game's own rule): one block deep for a chicken, two for a spider.
import * as THREE from 'three';
import { BLOCKS } from './blocks.js';
import { waterHeight } from './waterGeometry.js';

/** Who rides what: any zombie that can be a baby, on a chicken; any skeleton, on a spider. The first is the usual one. */
export const CHICKEN_RIDERS = ['zombie', 'husk', 'drowned', 'zombie_villager', 'zombified_piglin'];
export const SPIDER_RIDERS = ['skeleton', 'stray', 'bogged', 'parched', 'wither_skeleton'];
/** The rider of a spider that spawns with one: as often a plain skeleton as all the others together. */
export const spiderRider = (random = Math.random) => (random() <= 0.5 ? SPIDER_RIDERS[0] : SPIDER_RIDERS[1 + Math.min(3, Math.floor(random() * 4))]);

/** Where the back of a mount is: how high, how far behind its middle one sits, and how wide the legs go (radians). */
const SADDLE = {
  spider: { top: 0.75, back: 0.1, spread: Math.PI / 10, parts: 2 },
  cave_spider: { top: 0.75, back: 0.1, spread: Math.PI / 10, parts: 2 },
  chicken: { top: 0.66, back: 0.12, spread: 0.6, parts: 1 }, // astride, past the chicken's neck
};
const LEGS_UP = -1.4; // nearly level, as Java poses a passenger
const TURN = 0.5; // how far a rider may turn from where its mount looks
const sizeOf = (mob) => mob.hurtScaleBase?.y ?? mob.mesh.scale.y;

export const mountOf = (mob) => mob?.vehicle ?? mob?.jockeyMount ?? null;
export const keepsSeat = (mob) => { const mount = mountOf(mob); return !!mount && mount.type in SADDLE && mount.rider === mob; };

/** The box round a leg, as the leg itself measures: of its one shape, or of all the parts a jointed one is made of. */
function shapeOf(leg) {
  const box = new THREE.Box3(), part = new THREE.Box3(), into = new THREE.Matrix4();
  leg.updateWorldMatrix(true, true);
  const back = leg.matrixWorld.clone().invert();
  leg.traverse((o) => {
    if (!o.geometry) return;
    o.geometry.computeBoundingBox();
    box.union(part.copy(o.geometry.boundingBox).applyMatrix4(into.multiplyMatrices(back, o.matrixWorld)));
  });
  return box.isEmpty() ? { max: new THREE.Vector3(0.1, 0, 0.1) } : box;
}

/** A leg at rest: where it hangs, and from which point. Kept until the rider gets off. */
function restOf(rider) {
  if (rider.ridingPose) return rider.ridingPose;
  const legs = [rider.leftLeg, rider.rightLeg].filter(Boolean).map((leg) => {
    const { max } = shapeOf(leg);
    return { leg, top: max.y, half: max.z, rest: leg.position.clone(), order: leg.rotation.order };
  });
  return rider.ridingPose = { legs, hip: legs.length ? legs[0].rest.y + legs[0].top : 0.75, half: legs[0]?.half ?? 0.1 };
}

/** Where the rider's feet would be, were it standing: its hips are on the mount's back. */
export function seatPlace(rider, into = new THREE.Vector3()) {
  const mount = mountOf(rider), saddle = SADDLE[mount.type], { hip, half } = restOf(rider), turn = mount.mesh.rotation.y, size = sizeOf(mount);
  into.copy(mount.mesh.position);
  into.x -= Math.sin(turn) * saddle.back * size;
  into.z -= Math.cos(turn) * saddle.back * size;
  into.y += saddle.top * size + (half - hip) * sizeOf(rider);
  return into;
}

const reach = new THREE.Vector3();
function sit(rider) {
  const mount = mountOf(rider), { legs } = restOf(rider), spread = SADDLE[mount.type].spread;
  for (const { leg, top, rest } of legs) {
    leg.rotation.order = 'ZYX';
    leg.rotation.set(LEGS_UP, Math.sign(rest.x) * spread, 0);
    // Turned about the hip, wherever the middle of the leg's own shape is.
    leg.position.copy(rest).y += top;
    leg.position.sub(reach.set(0, top, 0).applyEuler(leg.rotation));
  }
  // It may look about, but its legs stay on the back.
  const ahead = mount.mesh.rotation.y, off = Math.atan2(Math.sin(rider.mesh.rotation.y - ahead), Math.cos(rider.mesh.rotation.y - ahead));
  rider.mesh.rotation.y = ahead + Math.max(-TURN, Math.min(TURN, off));
  seatPlace(rider, rider.mesh.position);
}
function standUp(rider) {
  for (const { leg, rest, order } of rider.ridingPose.legs) { leg.position.copy(rest); leg.rotation.set(0, 0, 0); leg.rotation.order = order; }
  rider.ridingPose = null;
}

/** Before the rider's own turn. On a chicken it walks on the ground under them both. */
export function beforeRiderMoves(rider) {
  if (!rider.vehicle || !keepsSeat(rider)) return;
  const mount = rider.vehicle;
  if (mount.health <= 0) { mount.rider = null; rider.vehicle = null; rider.fallPeakY = undefined; rider.mesh.position.copy(mount.mesh.position); return; }
  // Never with its feet in the floor, which a low seat would mean.
  const seat = mount.type === 'chicken' ? 0 : Math.max(0, seatPlace(rider).y - mount.mesh.position.y);
  rider.mesh.position.copy(mount.mesh.position).y += seat;
  rider.fallPeakY = undefined; // it did not fall: it was let down from its seat
}

/** How many blocks deep the water is that something at a place stands or swims in; a shallow stream is none. */
export function waterDepth(world, at) {
  const x = Math.floor(at.x), z = Math.floor(at.z), deep = (h) => waterHeight(world, x, h, z) >= 0.8;
  let y = Math.floor(at.y + 0.1);
  if (!deep(y)) y--; // afloat, with its feet at the surface
  if (!deep(y) || at.y > y + 1.1) return 0;
  let depth = 1;
  for (let h = y - 1; deep(h); h--) depth++;
  for (let h = y + 1; deep(h); h++) depth++;
  return depth;
}

/** Off the seat, beside what it rode: from now on they are two ordinary mobs. */
export function getOff(manager, rider) {
  const mount = mountOf(rider), from = mount.mesh.position;
  mount.rider = null;
  mount.isJockey = false;
  rider.vehicle = null;
  if (rider.jockeyMount) rider.jockeyMount = null;
  rider.mesh.position.copy(from);
  for (const [dx, dz] of [[0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]]) {
    const beside = from.clone().add(new THREE.Vector3(dx, 0, dz));
    if (manager.checkMobCollision?.(rider, beside)) continue;
    rider.mesh.position.copy(beside);
    break;
  }
  rider.fallPeakY = mount.fallPeakY = undefined;
}

/** Seat a rider for good, by the link its own code goes by. */
export function takeSeat(rider, mount) {
  if (rider.type === 'zombified_piglin') { rider.jockeyMount = mount; rider.persistent = true; } else rider.vehicle = mount;
  mount.rider = rider;
  mount.isJockey = true;
}

/** After a map is loaded, `mobs` being those made of `records`, in the same order: who sat on whom does again. */
export function restoreSeats(mobs, records) {
  records?.forEach(({ seat } = {}, i) => {
    if (Number.isInteger(seat) && mobs[i] && mobs[seat]?.type in SADDLE) takeSeat(mobs[i], mobs[seat]);
  });
}

/** When everybody has moved, and been pushed apart. */
export function seatRiders(manager) {
  for (const rider of manager.mobs) {
    if (keepsSeat(rider) && rider.health > 0 && mountOf(rider).health > 0 && manager.world && waterDepth(manager.world, mountOf(rider).mesh.position) >= SADDLE[mountOf(rider).type].parts) getOff(manager, rider);
    const mount = mountOf(rider);
    if (!keepsSeat(rider) || rider.health <= 0 || mount.health <= 0) {
      if (rider.health <= 0 && rider.vehicle && keepsSeat(rider)) mount.rider = null;
      if (rider.ridingPose && rider.health > 0) standUp(rider);
      continue;
    }
    if (rider.vehicle && mount.type === 'chicken' && !rider.frozen) {
      // The zombie walked; the chicken was under it all the way.
      mount.mesh.position.copy(rider.mesh.position);
      mount.velocity?.copy?.(rider.velocity);
      mount.yaw = rider.yaw;
      mount.mesh.rotation.y = rider.mesh.rotation.y;
      mount.onGround = rider.onGround;
      mount.wanderGoal = null;
      mount.fallPeakY = undefined;
    } else if (mount.type !== 'chicken') {
      rider.velocity?.set?.(0, 0, 0);
      rider.onGround = true;
    }
    sit(rider);
    rider.fallPeakY = undefined;
  }
}
