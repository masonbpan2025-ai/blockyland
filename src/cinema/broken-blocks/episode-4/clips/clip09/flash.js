import * as T from 'three';
import * as A from '../../../../cineActing.js';
import * as G from '../../../../cineGesture.js';
import { BLOCK } from './sets.js';

// The FLASH (PLAN 4.4, CAMERA S12's 9-frame cut) under the montage's Five-Deer: clip 1's drop shot again, the same calls on the same marks (clip01.js: Caspian kneeling at the fence holding the game's bowl out on a hand key (G.hold, palm up), the
// farmer across it on the rail's far side, his pickUp (G6) of the block off the rail and his give (G7) into the bowl, the block let go over the bowl's mouth (I-3); the lens is clip 1's `drop` shot: along the fence from the east, 28 degrees).
// The times are clip 1's own, shifted: the flash's 9 frames are 5.99 .. 6.29 of clip 1's clock (the block leaves the farmer's hand at 6.09 and is in the bowl at 6.29). Clip 1's file is not edited; its marks and moves are copied here.
const { PI } = Math, NORTH = 0, SOUTH = PI, CARRY = [.02, -.5, .5];
export const T0 = 5.99;                                                  // clip 1's clock at this clip's t = 0
const E1 = { PICK: 4.5, GIVE: 5.62 };                                    // clip 1's E (timeline.js)
E1.DROP = E1.GIVE + 11 / 30 + .1; E1.SQUELCH = E1.DROP + .2;
const CX = 12.1, FX = 12.5, ZC = 10.8, ZF = 8.5;                         // clip 1's marks (Five-Deer's own coordinates)
export const CAM = { pos: [14.9, 1.3, 9.9], look: [12.3, 1.25, 9.55], fov: 28 };    // (y over the floor)
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);

/** ctx: { sets, act, actR, REST, live, handOf, caspian, farmer, FPS } -> { pose(t), faces: {...} } */
export function makeFlash({ sets, act, actR, REST, live, handOf, caspian, farmer }) {
  const { F, W2 } = sets, V = (x, y, z) => new T.Vector3(x, y, z), P = (x, y, z) => V(...sets.at(x, y, z));
  const M = (x, z, yaw, y = F) => { const [wx, wz] = W2(x, z); return { x: wx, z: wz, yaw, y }; };
  const UPRIGHT = { lean: -.3, spine: -.1, twist: -.18, tilt: -.06, headPitch: .34, headYaw: -.24, headRoll: -.07, armL: [-.95, .12], elbowL: -.6, armR: [-.55, .2], elbowR: -1.1, wristR: [1.9, 0, 0] };
  const KNEEL_C = A.addPose(A.blendPose(REST, A.posesFor(caspian).kneelBeside, .95, caspian), { ...UPRIGHT, lean: -.24, headPitch: .3 });
  const idleF = live(41, A.addPose(REST, { lean: .1, spine: .06, headPitch: .05 }), .05);
  let BOWL = null, B0 = null;
  const fit = () => {                                                    // the bowl is held half-way between the two shoulders (clip 1's fit)
    actR(caspian, M(CX, ZC, NORTH), .5, KNEEL_C); act(farmer, M(FX, ZF, SOUTH), .5, { ...idleF(.5), y: F });
    for (const f of [caspian, farmer]) f.updateMatrixWorld(true);
    const sC = caspian.armR.getWorldPosition(V(0, 0, 0)), sF = farmer.armR.getWorldPosition(V(0, 0, 0));
    BOWL = V(sC.x + .1, F + 1.17, (sC.z + sF.z) / 2); B0 = P(12.95, F + 1.0 + BLOCK / 2 + .02, 9.25);
  };
  const pc = G.perform(caspian), bowlHand = () => BOWL.clone().add(V(0, -.07, 0));
  G.hold(pc, 0, 'R', { world: bowlHand, hand: { palm: 'up' }, elbow: 'down' });
  const pf = G.perform(farmer);
  pf.add(E1.PICK, G.pickUp(farmer, { side: 'L', at: () => B0, carry: CARRY, lean: .1 }));
  pf.add(E1.GIVE, G.give(farmer, { side: 'L', to: () => BOWL.clone().add(V(0, .42, 0)), from: { arm: CARRY }, lean: .08, look: () => BOWL ?? V(0, 0, 0) }));
  function pose(t) {
    if (!BOWL) fit();
    const tE = T0 + t, w = M(CX, ZC, NORTH), q = pc.pose(tE, w, { ...KNEEL_C, y: F });
    actR(caspian, { ...w, y: F }, t, q);
    const wf = { ...M(FX, ZF, SOUTH), phase: 0, stride: 0 };
    act(farmer, wf, t, pf.pose(tE, { ...wf, y: F }, { ...idleF(tE), y: F }));
    for (const f of [caspian, farmer]) f.updateMatrixWorld(true);
    // the props: the bowl on the kneeling man's palm; the block in the farmer's hand, then let go over the bowl and falling in (clip 1's props())
    sets.bowl.position.copy(handOf(caspian, 'R').add(V(0, .07, 0))); sets.bowl.rotation.y = NORTH;
    const inBowl = V(sets.bowl.position.x, sets.bowl.position.y + .19, sets.bowl.position.z);
    sets.block.position.copy(tE < E1.DROP ? handOf(farmer, 'L') : tE < E1.SQUELCH ? handOf(farmer, 'L').lerp(inBowl, smooth(E1.DROP, E1.SQUELCH, tE)) : inBowl); sets.block.rotation.y = 0;
  }
  return { pose, head: () => ({ caspian, farmer }) };
}
