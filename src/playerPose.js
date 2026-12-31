// The player's body in third person, posed as Minecraft Java poses it: HumanoidModel.setupAnim (the stride, riding,
// the arm poses, the attack swing, sneaking, the idle sway of the arms, the swimming stroke), PlayerRenderer's arm
// poses for what each hand holds or uses, and the whole-body turns of LivingEntityRenderer and PlayerRenderer
// (swimming, sleeping, dying). One module for every player body: this player's own in third person (player.js), the
// other players of a shared world (multiplayer/remotePlayerManager.js) and the Player Inspector (playerInspector.js).
//
// `humanoidPose` works in Java's own terms -- angles in radians as the model parts take them, positions in model
// pixels, y down, a positive xRot swinging a limb backward -- so every constant here is Java's, unchanged.
// `applyPlayerPose` turns that into this game's model (playerModel.js): y up, a block per unit, the face toward -Z.
// Java's model frame is this one turned half round the Z axis, so an x or y angle changes sign and a z angle does
// not, and every part turns in Java's order (Z of Y of X).
import * as THREE from 'three';

/** Java's walk: the legs swing cos(position x 0.6662) x 1.4 x amount, the arms the opposite way x 1.0 x amount. */
export const STRIDE = 0.6662;
export const LEG_SWING = 1.4;
export const ARM_SWING = 1.0;
/** Game ticks a second, and the swing of an attack: 6 ticks (LivingEntity.getCurrentSwingDuration). */
export const TICKS_PER_SECOND = 20;
export const SWING_SECONDS = 6 / TICKS_PER_SECOND;
/** HumanoidModel's crouch: the body leans 0.5 rad, the arms follow 0.4, head, body and arms drop, the legs go back. */
export const SNEAK = { bodyTilt: 0.5, armRaise: 0.4, headY: 4.2, bodyY: 3.2, armY: 5.2, legY: 12.2, legZ: 4.0, modelDrop: 0.125 };
/** Arm poses: an item held (ITEM), a shield raised (BLOCK), a spear raised to throw (THROW_SPEAR). */
export const ARM = { item: Math.PI / 10, block: 0.9424779, blockTurn: Math.PI / 6, spear: Math.PI, eat: 1.48, eatTurn: 0.54, eatBob: 0.2 };
/** Riding: the legs forward and apart, the arms a little forward. */
export const RIDE = { leg: 1.4137167, legSpread: Math.PI / 10, legRoll: 0.07853982, arm: Math.PI / 5 };
/** Player.updateSwimAmount: swimming fades in and out by 0.09 a tick. */
export const SWIM_FADE = 0.09;

/** The poses an arm can take (HumanoidModel.ArmPose), as names. Bow, crossbow drawn and crossbow held use both arms. */
export const ARM_POSES = ['empty', 'item', 'block', 'bow', 'throw_spear', 'crossbow_charge', 'crossbow_hold', 'spyglass', 'eat'];
const TWO_HANDED = new Set(['bow', 'crossbow_charge', 'crossbow_hold']);

/** Items Java holds by the handle and points forward (the handheld item model): swords, tools, rods. */
const HANDHELD = /(_sword|_axe|_pickaxe|_shovel|_hoe)$|^(stick|bone|blaze_rod|breeze_rod|mace|fishing_rod|carrot_on_a_stick|warped_fungus_on_a_stick|trident)$/;
/** What an item is used with (UseAnim): a shield blocks, a bow and a trident are drawn, a spyglass is looked through. */
const USE_ANIMATION = { shield: 'block', bow: 'bow', crossbow: 'crossbow', trident: 'spear', spyglass: 'spyglass' };

/**
 * How Java holds an item in one hand (PlayerRenderer.getArmPose): nothing, an item, or -- while that hand is using it --
 * the use's own pose. Java's third person has none for eating and drinking; here the arm lifts the food to the mouth, as
 * Bedrock's does (wiki, Food, Eating).
 * @param {{id?: string|number}|string|number|null} item
 * @param {{using?: boolean, charged?: boolean, swinging?: boolean}} [opts] `using`: this hand is using its item now
 * @returns {string} one of ARM_POSES
 */
export function armPoseFor(item, { using = false, charged = Boolean(item?.charged), swinging = false } = {}) {
  const id = item?.id ?? item;
  if (id === null || id === undefined || id === '' || id === 'air') return 'empty';
  if (using) {
    const use = USE_ANIMATION[id];
    if (use === 'block') return 'block';
    if (use === 'bow') return 'bow';
    if (use === 'crossbow') return 'crossbow_charge';
    if (use === 'spear') return 'throw_spear';
    if (use === 'spyglass') return 'spyglass';
    if (!use) return 'eat';
  } else if (!swinging && id === 'crossbow' && charged) return 'crossbow_hold';
  return 'item';
}

/** Whether Java holds this item by the handle, pointing forward (its handheld model), rather than flat. */
export const isHandheld = (id) => typeof id === 'string' && HANDHELD.test(id);

/**
 * Java's WalkAnimationState: the stride's position and the swing's size. Each tick the swing eases 40% of the way to
 * four times the blocks moved that tick (at most 1) and the position moves on by the swing, so walking (4.317 m/s,
 * 0.216 a tick) swings at 0.86 and sprinting (5.612 m/s) at the full 1.
 */
export class WalkAnimation {
  constructor() { this.speed = 0; this.speedOld = 0; this.position = 0; }
  /** One game tick, having moved `distance` blocks. */
  tick(distance) {
    this.speedOld = this.speed;
    this.speed += (Math.min(Math.max(0, distance) * 4, 1) - this.speed) * 0.4;
    this.position += this.speed;
  }
  /** The swing's size `partial` of the way through the tick, at most 1. */
  amount(partial = 1) { return Math.min(this.speedOld + (this.speed - this.speedOld) * partial, 1); }
  /** The stride's position `partial` of the way through the tick. */
  at(partial = 1) { return this.position - this.speed * (1 - partial); }
}

/**
 * One player's animation clock: the walk, the swimming fade and the ticks lived, advanced in whole game ticks as Java
 * does and read between them, so the body moves the same at any frame rate.
 */
export class PlayerAnimator {
  constructor() {
    this.walk = new WalkAnimation();
    this.swimAmount = 0;
    this.swimAmountOld = 0;
    this.ticks = 0;
    this.partial = 0;
  }

  /**
   * Advance `dt` seconds in which the body moved `distance` blocks (horizontally on land; in any direction while
   * swimming) and was, or was not, swimming.
   */
  update(dt, { distance = 0, swimming = false } = {}) {
    const seconds = Math.max(0, Number(dt) || 0);
    if (seconds === 0) return this;
    const ticks = seconds * TICKS_PER_SECOND;
    const perTick = Math.max(0, distance) / ticks;
    this.partial += ticks;
    // A long pause (a hidden tab) is not replayed tick by tick: Java's swing settles within a few ticks anyway.
    let whole = Math.floor(this.partial);
    this.partial -= whole;
    whole = Math.min(whole, 40);
    for (let i = 0; i < whole; i++) {
      this.walk.tick(perTick);
      this.swimAmountOld = this.swimAmount;
      this.swimAmount = swimming ? Math.min(1, this.swimAmount + SWIM_FADE) : Math.max(0, this.swimAmount - SWIM_FADE);
      this.ticks++;
    }
    return this;
  }

  /** The pose now, for what the body is doing (`humanoidPose`'s other inputs). */
  pose(input = {}) {
    const p = this.partial;
    return humanoidPose({
      limbSwing: this.walk.at(p),
      limbSwingAmount: this.walk.amount(p),
      ageInTicks: this.ticks + p,
      swimAmount: this.swimAmountOld + (this.swimAmount - this.swimAmountOld) * p,
      ...input,
    });
  }
}

/** Java's rotlerpRad: from `a` toward `b` by `t`, the short way round. */
export function rotlerp(t, a, b) {
  let d = (b - a) % (Math.PI * 2);
  if (d < -Math.PI) d += Math.PI * 2;
  if (d >= Math.PI) d -= Math.PI * 2;
  return a + t * d;
}
/** HumanoidModel.quadraticArmUpdate, the swimming stroke's ease. */
const quadratic = (f) => -65 * f + f * f;

/**
 * The body's pose, as HumanoidModel.setupAnim and the player renderer set it, in Java's terms.
 *
 * @param {object} input
 * @param {number} [input.limbSwing] the stride's position (WalkAnimation.at)
 * @param {number} [input.limbSwingAmount] the swing's size, 0 still to 1 sprinting (WalkAnimation.amount)
 * @param {number} [input.ageInTicks] ticks lived, for the idle sway of the arms
 * @param {number} [input.pitch] where the player looks, this game's way: up is positive
 * @param {number} [input.headYaw] the head turned from the body, radians
 * @param {boolean} [input.crouching] sneaking
 * @param {boolean} [input.riding] sitting on a mount or in a boat
 * @param {number} [input.swimAmount] 0 to 1, how far into the swimming pose
 * @param {boolean} [input.swimming] visually swimming (Java's isVisuallySwimming): the body along the look
 * @param {number} [input.attackTime] 0 to 1 through an attack swing, 0 when not swinging
 * @param {'right'|'left'} [input.attackArm]
 * @param {string} [input.rightArmPose] one of ARM_POSES
 * @param {string} [input.leftArmPose]
 * @param {'right'|'left'|null} [input.usingArm] the arm using its item now, if any
 * @param {{raise: number, bob: number}|null} [input.eating] how far the 'eat' arm is (eatMotion.js)
 * @param {boolean} [input.sleeping] lying in a bed
 * @param {number} [input.deathSeconds] seconds since dying, 0 when alive
 * @returns {{head, body, rightArm, leftArm, rightLeg, leftLeg, root}} each part `{x, y, z}` in radians and its pivot
 *   `px, py, pz` in model pixels; `root` the whole body's `pitch` and `roll` (radians), `sleeping`, and its `shift`
 *   (blocks, in the body's own frame after those turns)
 */
export function humanoidPose({
  limbSwing = 0, limbSwingAmount = 0, ageInTicks = 0, pitch = 0, headYaw = 0,
  crouching = false, riding = false, swimAmount = 0, swimming = false,
  attackTime = 0, attackArm = 'right', rightArmPose = 'empty', leftArmPose = 'empty', usingArm = null, crossbowDraw = 0, eating = null,
  sleeping = false, deathSeconds = 0,
} = {}) {
  const headPitch = -pitch;
  const head = { x: headPitch, y: headYaw, z: 0, px: 0, py: 0, pz: 0 };
  if (swimAmount > 0) head.x = swimming ? rotlerp(swimAmount, headPitch, -Math.PI / 4) : headPitch;
  const body = { x: 0, y: 0, z: 0, px: 0, py: 0, pz: 0 };
  const rightArm = { x: 0, y: 0, z: 0, px: -5, py: 2, pz: 0 };
  const leftArm = { x: 0, y: 0, z: 0, px: 5, py: 2, pz: 0 };
  const rightLeg = { x: 0, y: 0.005, z: 0.005, px: -1.9, py: 12, pz: 0.1 };
  const leftLeg = { x: 0, y: -0.005, z: -0.005, px: 1.9, py: 12, pz: 0.1 };

  // The stride: each arm with the opposite leg.
  const a = limbSwingAmount;
  rightArm.x = Math.cos(limbSwing * STRIDE + Math.PI) * 2 * a * 0.5;
  leftArm.x = Math.cos(limbSwing * STRIDE) * 2 * a * 0.5;
  rightLeg.x = Math.cos(limbSwing * STRIDE) * LEG_SWING * a;
  leftLeg.x = Math.cos(limbSwing * STRIDE + Math.PI) * LEG_SWING * a;

  if (riding) {
    rightArm.x += -RIDE.arm;
    leftArm.x += -RIDE.arm;
    Object.assign(rightLeg, { x: -RIDE.leg, y: RIDE.legSpread, z: RIDE.legRoll });
    Object.assign(leftLeg, { x: -RIDE.leg, y: -RIDE.legSpread, z: -RIDE.legRoll });
  }

  // What each hand does. The arm using its item, or holding a two-handed pose, is posed last, so its pose stands.
  rightArm.y = 0;
  leftArm.y = 0;
  const arms = { rightArm, leftArm, head, crouching, crossbowDraw, eating };
  const rightLast = usingArm ? usingArm === 'right' : TWO_HANDED.has(rightArmPose) || !TWO_HANDED.has(leftArmPose);
  if (rightLast) { poseArm('left', leftArmPose, arms); poseArm('right', rightArmPose, arms); }
  else { poseArm('right', rightArmPose, arms); poseArm('left', leftArmPose, arms); }

  // The attack: the body twists, the shoulders go round with it, and the arm comes down across.
  if (attackTime > 0) {
    const arm = attackArm === 'left' ? leftArm : rightArm;
    body.y = Math.sin(Math.sqrt(attackTime) * Math.PI * 2) * 0.2;
    if (attackArm === 'left') body.y *= -1;
    rightArm.pz = Math.sin(body.y) * 5;
    rightArm.px = -Math.cos(body.y) * 5;
    leftArm.pz = -Math.sin(body.y) * 5;
    leftArm.px = Math.cos(body.y) * 5;
    rightArm.y += body.y;
    leftArm.y += body.y;
    leftArm.x += body.y;
    let f = 1 - attackTime;
    f *= f; f *= f;
    f = 1 - f;
    const f1 = Math.sin(f * Math.PI);
    const f2 = Math.sin(attackTime * Math.PI) * -(head.x - 0.7) * 0.75;
    arm.x -= f1 * 1.2 + f2;
    arm.y += body.y * 2;
    arm.z += Math.sin(attackTime * Math.PI) * -0.4;
  }

  if (crouching) {
    body.x = SNEAK.bodyTilt;
    // A shield is raised by crouching (shieldRules.js), so its arm stays up before the chest where Java's drops with it.
    if (rightArmPose !== 'block' && rightArmPose !== 'eat') rightArm.x += SNEAK.armRaise;
    if (leftArmPose !== 'block' && leftArmPose !== 'eat') leftArm.x += SNEAK.armRaise;
    rightLeg.pz = leftLeg.pz = SNEAK.legZ;
    rightLeg.py = leftLeg.py = SNEAK.legY;
    head.py = SNEAK.headY;
    body.py = SNEAK.bodyY;
    leftArm.py = rightArm.py = SNEAK.armY;
  }

  // The arms sway a little all the time (AnimationUtils.bobModelPart), except one looking through a spyglass.
  if (rightArmPose !== 'spyglass') {
    rightArm.z += Math.cos(ageInTicks * 0.09) * 0.05 + 0.05;
    rightArm.x += Math.sin(ageInTicks * 0.067) * 0.05;
  }
  if (leftArmPose !== 'spyglass') {
    leftArm.z -= Math.cos(ageInTicks * 0.09) * 0.05 + 0.05;
    leftArm.x -= Math.sin(ageInTicks * 0.067) * 0.05;
  }

  // Swimming: the crawl stroke on a 26-step cycle, and a flutter kick.
  if (swimAmount > 0) {
    const s = limbSwing % 26;
    const right = attackArm === 'right' && attackTime > 0 ? 0 : swimAmount;
    const left = attackArm === 'left' && attackTime > 0 ? 0 : swimAmount;
    const lerp = (t, from, to) => from + (to - from) * t;
    if (!usingArm) {
      if (s < 14) {
        leftArm.x = rotlerp(left, leftArm.x, 0);
        rightArm.x = lerp(right, rightArm.x, 0);
        leftArm.y = rotlerp(left, leftArm.y, Math.PI);
        rightArm.y = lerp(right, rightArm.y, Math.PI);
        leftArm.z = rotlerp(left, leftArm.z, Math.PI + 1.8707964 * quadratic(s) / quadratic(14));
        rightArm.z = lerp(right, rightArm.z, Math.PI - 1.8707964 * quadratic(s) / quadratic(14));
      } else if (s < 22) {
        const f = (s - 14) / 8;
        leftArm.x = rotlerp(left, leftArm.x, Math.PI / 2 * f);
        rightArm.x = lerp(right, rightArm.x, Math.PI / 2 * f);
        leftArm.y = rotlerp(left, leftArm.y, Math.PI);
        rightArm.y = lerp(right, rightArm.y, Math.PI);
        leftArm.z = rotlerp(left, leftArm.z, 5.012389 - 1.8707964 * f);
        rightArm.z = lerp(right, rightArm.z, 1.2707963 + 1.8707964 * f);
      } else {
        const f = (s - 22) / 4;
        leftArm.x = rotlerp(left, leftArm.x, Math.PI / 2 - Math.PI / 2 * f);
        rightArm.x = lerp(right, rightArm.x, Math.PI / 2 - Math.PI / 2 * f);
        leftArm.y = rotlerp(left, leftArm.y, Math.PI);
        rightArm.y = lerp(right, rightArm.y, Math.PI);
        leftArm.z = rotlerp(left, leftArm.z, Math.PI);
        rightArm.z = lerp(right, rightArm.z, Math.PI);
      }
    }
    leftLeg.x = lerp(swimAmount, leftLeg.x, 0.3 * Math.cos(limbSwing * 0.33333334 + Math.PI));
    rightLeg.x = lerp(swimAmount, rightLeg.x, 0.3 * Math.cos(limbSwing * 0.33333334));
  }

  // The whole body. Swimming lays it along the look (PlayerRenderer.setupRotations) and moves it back a block and up
  // 0.3 so it lies where the swimmer is; a crouch is drawn 0.125 lower (getRenderOffset); a dying player tips over onto
  // its side, sqrt(ticks / 20 x 1.6) of 90 degrees (LivingEntityRenderer.setupRotations); a sleeper lies on its back.
  const root = { pitch: 0, roll: 0, sleeping: Boolean(sleeping), shift: { x: 0, y: crouching ? -SNEAK.modelDrop : 0, z: 0 } };
  if (swimAmount > 0) {
    root.pitch = (swimAmount * (swimming ? -90 - pitch * -180 / Math.PI : -90)) * Math.PI / 180;
    if (swimming) root.shift = { x: 0, y: -1, z: 0.3 };
  }
  if (deathSeconds > 0) root.roll = deathTilt(deathSeconds);
  return { head, body, rightArm, leftArm, rightLeg, leftLeg, root };
}

/**
 * The tilt of a dying body (LivingEntityRenderer.setupRotations): sqrt((deathTime - 1) / 20 x 1.6) of 90 degrees, at
 * most 90, over its 20 ticks.
 */
export const deathTilt = (seconds) => Math.min(1, Math.sqrt(Math.max(0, seconds * 20 - 1) / 20 * 1.6)) * (Math.PI / 2);

/** One arm's pose (HumanoidModel.poseRightArm and poseLeftArm). Bow and crossbow pose both arms. */
function poseArm(side, pose, { rightArm, leftArm, head, crouching, crossbowDraw, eating }) {
  const arm = side === 'right' ? rightArm : leftArm;
  const s = side === 'right' ? 1 : -1; // Java turns a right arm by -y where a left arm turns by +y
  switch (pose) {
    case 'empty':
      arm.y = 0;
      break;
    case 'block':
      arm.x = arm.x * 0.5 - ARM.block;
      arm.y = -s * ARM.blockTurn;
      break;
    case 'item':
      arm.x = arm.x * 0.5 - ARM.item;
      arm.y = 0;
      break;
    case 'eat': {
      const { raise, bob } = eating ?? { raise: 1, bob: 0 }, held = arm.x * 0.5 - ARM.item;
      arm.x = held + (head.x - ARM.eat - (bob - 0.5) * ARM.eatBob - held) * raise;
      arm.y = (head.y - s * ARM.eatTurn) * raise;
      break;
    }
    case 'throw_spear':
      arm.x = arm.x * 0.5 - ARM.spear;
      arm.y = 0;
      break;
    case 'bow':
      if (side === 'right') { rightArm.y = -0.1 + head.y; leftArm.y = 0.1 + head.y + 0.4; }
      else { rightArm.y = -0.1 + head.y - 0.4; leftArm.y = 0.1 + head.y; }
      rightArm.x = -Math.PI / 2 + head.x;
      leftArm.x = -Math.PI / 2 + head.x;
      break;
    case 'crossbow_charge': {
      // AnimationUtils.animateCrossbowCharge: one arm holds it low, the other draws the string back.
      const holding = side === 'right' ? rightArm : leftArm, other = side === 'right' ? leftArm : rightArm;
      holding.y = -s * 0.8;
      holding.x = other.x = -0.97079635;
      other.y = s * (0.4 + 0.45 * crossbowDraw);
      other.x += (-Math.PI / 2 - other.x) * crossbowDraw;
      break;
    }
    case 'crossbow_hold': {
      // AnimationUtils.animateCrossbowHold: the holding arm along the look, the other across to the stock.
      const holding = side === 'right' ? rightArm : leftArm, other = side === 'right' ? leftArm : rightArm;
      holding.y = (side === 'right' ? -0.3 : 0.3) + head.y;
      other.y = (side === 'right' ? 0.6 : -0.6) + head.y;
      holding.x = -Math.PI / 2 + head.x + 0.1;
      other.x = -1.5 + head.x;
      break;
    }
    case 'spyglass':
      arm.x = Math.min(3.3, Math.max(-2.4, head.x - 1.9198622 - (crouching ? 0.2617994 : 0)));
      arm.y = head.y - s * 0.2617994;
      break;
    default:
      break;
  }
}

const PX = 1 / 16;
const _offset = new THREE.Vector3();
const _euler = new THREE.Euler();
const _quaternion = new THREE.Quaternion();
/** A sleeper: turned to face up, head to the bed's head (Rz 90 degrees of Ry 270 degrees, LivingEntityRenderer). */
const SLEEP = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI * 1.5, Math.PI / 2, 'ZYX'));

/** A part's Java angles as this model's: the frames differ by a half turn about Z. */
function turn(part, r) {
  part.rotation.set(-r.x, -r.y, r.z, 'ZYX');
}

/**
 * Pose this game's player model (playerModel.js) as `humanoidPose` describes, standing at `position` and facing
 * `yaw` (this game's yaw). The arms keep the model's own shoulder width (wide or slim).
 * @param {THREE.Object3D} model the group createPlayerModel returns
 * @param {ReturnType<typeof humanoidPose>} pose
 * @param {{position?: {x:number,y:number,z:number}|null, yaw?: number}} [at]
 */
export function applyPlayerPose(model, pose, { position = null, yaw = 0 } = {}) {
  if (!model?.head || !pose) return model;
  model.userData.shoulder ??= Math.abs(model.rightArm.position.x) || 0.38;
  model.userData.hip ??= Math.abs(model.rightLeg.position.x) || 0.125;
  const shoulder = model.userData.shoulder, hip = model.userData.hip;

  model.head.position.set(0, 1.5 - pose.head.py * PX, pose.head.pz * PX);
  turn(model.head, pose.head);

  // Java turns the body about the neck; this model's torso is a box about its middle, so it is moved as well.
  _euler.set(-pose.body.x, -pose.body.y, pose.body.z, 'ZYX');
  _offset.set(0, -0.375, 0).applyEuler(_euler);
  model.torso.position.set(_offset.x, 1.5 - pose.body.py * PX + _offset.y, _offset.z);
  model.torso.rotation.copy(_euler);

  // Java's shoulders are 5 px out; this model's own width stands for those 5 px.
  model.rightArm.position.set(-pose.rightArm.px / 5 * shoulder, 1.375 - (pose.rightArm.py - 2) * PX, pose.rightArm.pz / 5 * shoulder);
  model.leftArm.position.set(-pose.leftArm.px / 5 * shoulder, 1.375 - (pose.leftArm.py - 2) * PX, pose.leftArm.pz / 5 * shoulder);
  turn(model.rightArm, pose.rightArm);
  turn(model.leftArm, pose.leftArm);

  model.rightLeg.position.set(hip, 0.75 - (pose.rightLeg.py - 12) * PX, (pose.rightLeg.pz - 0.1) * PX);
  model.leftLeg.position.set(-hip, 0.75 - (pose.leftLeg.py - 12) * PX, (pose.leftLeg.pz - 0.1) * PX);
  turn(model.rightLeg, pose.rightLeg);
  turn(model.leftLeg, pose.leftLeg);

  // The whole body: facing `yaw`, then laid along the look (swimming), tipped over (dying) or laid in a bed.
  _quaternion.setFromEuler(_euler.set(pose.root.pitch, yaw, pose.root.roll, 'YXZ'));
  if (pose.root.sleeping) _quaternion.multiply(SLEEP);
  // Read back as yaw of pitch of roll, so code that later sets one angle (a death's tip, a roll) keeps the facing.
  model.rotation.order = 'YXZ';
  model.quaternion.copy(_quaternion);
  if (position) {
    _offset.set(pose.root.shift.x, pose.root.shift.y, pose.root.shift.z);
    // A crouch's drop is straight down; a swimmer's shift is along its own body.
    if (pose.root.pitch !== 0) _offset.applyQuaternion(_quaternion);
    model.position.set(position.x + _offset.x, position.y + _offset.y, position.z + _offset.z);
  }
  return model;
}
