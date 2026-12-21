import * as T from 'three';
import * as A from '../../../../cineActing.js';
import * as AR from '../../../../cineArchery.js';
import * as R from '../../../../cineRide.js';
import { archerShot, archerShotTimes } from '../../../../cineArcherShot.js';
import { impactCam } from '../../../../cineCamera.js';
import { J, E as E2, DIST, SPEED, STAY } from '../../../episode-2/clips/clip07/timeline.js';

// The canyon arrow of episode 2's clip 7 (the story: "he sees it again, the arrow out of the red rock striking the gold"), restaged for a 9-frame flash: ARCHERY S2's slow arrow and its arrival (`hit2`), called as clip 7 calls it
// (archerShot with the archery kit's own shooter: the same ledge, the same 20 m, the same speed and slow-motion keys), in episode 2's Jura gorge built into this clip's world (sets.js). Haldor stands where the rider was struck, facing
// the ledge, his buckle to it; Galen draws on the shelf behind its bush. Nothing of episode 2's files is edited; its timeline's constants (J, DIST, SPEED, STAY, HIT_X) are read.
const { PI, sin, atan2 } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const juraMid = x => 6 * sin(x / 30);
const EAST = -PI / 2;
/** The flash: its window starts at film time `t0`; the arrow's slow flight runs through its first frames and the arrival ends them. */
export function createCanyon({ scene, act, atJ, galen, haldor, t0, GY = 4, lead = .13 }) {
  const LEDGE = GY + J.SHELF;
  let tNow = 0;
  const kit = AR.createArcher(galen, { hand: 'L', root: scene, cheek: .045, readyCant: 40 * PI / 180, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, ...rest } = q; act(galen, { x, z, yaw, phase, stride, run, y: q.y }, tNow, rest); } });
  galen.props.bow?.removeFromParent();
  for (const k of ['sword', 'weapon', 'shield', 'mace', 'stick', 'staff', 'spear']) if (haldor.props?.[k]) haldor.props[k].visible = false;
  const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02 });
  // the shot's own times, placed so that the lens goes to the arrival `lead` s into the window
  const T0 = archerShotTimes({ at: 0, distance: DIST, speed: SPEED, stay: STAY }), SA = t0 + lead - T0.cutToHit;
  const TM = archerShotTimes({ at: SA, distance: DIST, speed: SPEED, stay: STAY });
  // Haldor rides, as in episode 2's clip 7: the white horse at the gallop up the road (V_PRE), the reins in his left fist, to be struck at HIT_X
  const horse = R.createRideHorse({ name: 'hHaldorY', coat: 'white', size: 1.68 }); scene.add(horse);
  const HIT_S = TM.release + TM.flight, RX = []; for (let x = -94; x <= 95; x += 4) RX.push(x);
  const keys = RX.filter(x => x <= E2.HIT_X + 12).map(x => { const [wx, , wz] = atJ(x, GY, juraMid(x) + J.OFF_H); return [HIT_S + (x - E2.HIT_X) / E2.V_PRE, wx, wz]; });
  const path = R.ridePath(keys, { horse, groundAt: () => GY, yaw0: EAST });
  const mount = R.createMount(horse, haldor, q => { const { x, z, yaw, ...rest } = q; act(haldor, { x, z, yaw }, tNow, rest); });
  const HM = { x: path.at(HIT_S).x, z: path.at(HIT_S).z, yaw: EAST, y: GY };
  const haldorAt = s => { tNow = s; horse.visible = haldor.visible = true; horse.pose(path.at(s)); mount.ride(path.at(s), { path, hands: 'left', extra: { twist: 0, headYaw: 0 } }); };
  haldorAt(HIT_S); haldor.updateMatrixWorld(true);
  const plate = haldor.props.buckle.getObjectByName('gold buckle'), AIM = plate.localToWorld(V(0, 0, -.02));
  const gPos = (x, d) => { const [wx, , wz] = atJ(x, LEDGE, juraMid(x) + 6 + d); return { x: wx, z: wz }; };
  const GM = gPos(J.GX, J.GD), G_YAW = atan2(AIM.z - GM.z, -(AIM.x - GM.x));            // (archeryMoves.js: the bow hand toward the target)
  const STANCE = { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] };
  const Rz = A.resolve(galen, { x: GM.x, z: GM.z, yaw: G_YAW, y: LEDGE }, STANCE);
  const gBody = s => ({ ...Rz.q, x: Rz.x, z: Rz.z, yaw: Rz.yaw, y: LEDGE, lean: .012 * sin(s * 1.7), tilt: .012 * sin(s * 1.3), spine: -.012 * sin(s * 2.3) });
  const SEQ = archerShot({ archer: galen, base: { x: GM.x, z: GM.z }, target: haldor, aim: AIM.clone(), times: TM, side: 1,
    shooter: kit.shooter({ body: gBody, stick: { ...AR.bodyBox(haldor, 'hips', { armour: .07 }), poseAt: s => haldorAt(s), sink: .06 }, sink: .08, clear: .3 }) });
  SEQ.loose.shots.solveAll();
  scene.add(SEQ.arrow); if (SEQ.streak) scene.add(SEQ.streak);
  SEQ.arrow.visible = false;
  const hit = impactCam(SEQ.cams.hit, [SEQ.impact]);
  /** The lens: the slow arrow (S2 `slow`) until the cut to the arrival (`hit2`). */
  const cam = (t, k) => (t < TM.cutToHit - 1e-6 ? SEQ.cams.loose(t, k) : hit(t, k));
  /** Pose the gorge at film time t (inside the window); hide it elsewhere. */
  const sceneAt = t => {
    const s = SEQ.clock(t);
    haldorAt(s); galen.visible = true; tNow = s;
    SEQ.directAt(t);
    if (SEQ.streak && t >= TM.cut - 1e-6 && t < TM.cut + .9 / 30) SEQ.streak.visible = false;
  };
  const hide = () => { horse.visible = false; SEQ.arrow.visible = false; if (SEQ.streak) SEQ.streak.visible = false; };
  return { SEQ, TM, cam, sceneAt, hide, hit: TM.hit, AIM, HM, GM, LEDGE };
}
