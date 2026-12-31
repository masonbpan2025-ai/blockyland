// Where a rider's body is drawn on its mount. The rider's own position, which the eyes and the camera go by, is a little
// higher than Java's; the body drawn there would hover over the saddle.

/** The feet above the mount's own, so that the seat is on its back or saddle. */
export const SEAT_HEIGHT = { horse: 0.81, zombie_horse: 0.83, skeleton_horse: 0.83, donkey: 0.52, mule: 0.6, camel: 1.21, pig: 0.27, strider: 1.21 };

/** Where to draw a player at `position` who rides `mob` (null: nobody). */
export function seatedAt(mob, position) {
  const height = SEAT_HEIGHT[mob?.type], at = mob?.mesh?.position;
  return height === undefined || !at ? position : { x: position.x, y: at.y + height, z: position.z };
}
