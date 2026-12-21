import * as T from 'three';

// Haldor's helmet as a still prop on the war room's table (clips 21 and 22 share this pose): the whole group (crown, cheeks, brow, crest, relief) lies on its side, a cheek on the wood, its opening turned to the south-east where the
// close-ups' lenses stand, so the hollow and the cheek guards read. `scene.add` first; the group keeps its world scale from the head it was on.
// (B-37, the coordinator: nothing goes through anything) moved .4 m south, from z 10.3 to 10.7: at 10.3 it lay against the north rim in front of Haldor's chest (his bowed head and pauldron were up to 8 cm inside its boxes, the hand-over beside it); at 10.7 the nearest of Haldor, Galen, the pointer and the markers is 13.9 cm in clip 21. Not east: the carried rod is there (0-1 cm) and Haldor's forearm 4 cm.
export const HELMET_AT = [-3.38, 10.7], HELMET_YAW = -2.68;
export function layHelmet(helmet, scene, P, TOP) {
  const WS = helmet.getWorldScale(new T.Vector3()).clone();
  scene.add(helmet); helmet.scale.copy(WS); helmet.position.set(0, 0, 0);
  helmet.rotation.set(0, HELMET_YAW, -Math.PI / 2, 'YXZ'); helmet.updateMatrixWorld(true);
  const b = new T.Box3().setFromObject(helmet), c = b.getCenter(new T.Vector3()), p = P(HELMET_AT[0], TOP + .004, HELMET_AT[1]);
  helmet.position.set(p.x - c.x, p.y - b.min.y, p.z - c.z);
}
