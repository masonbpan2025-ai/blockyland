// The Player Inspector's showcase (player-inspector.html): the player's body doing each thing a player does -- walking,
// sprinting, sneaking, swimming, riding, sleeping, attacking, carrying and raising a shield, drawing a bow, eating,
// wearing each kind of armour, burning, dying -- each one run on the game's own Player (player.js, its poseBody) and
// checked against Minecraft Java's numbers (HumanoidModel, PlayerRenderer, the item models), with the rule beside it
// and a view the page shows while it runs.
//
// DOM-free, so tests/playerShowcase.test.js runs every scenario in Node exactly as the page does. The expected values
// are Java's and the wiki's, never read back from the code under test.
import * as THREE from 'three';
import { Player } from './player.js';
import { Inventory } from './inventory.js';
import { BLOCKS } from './blocks.js';
import { TICKS_PER_SECOND, SWING_SECONDS } from './playerPose.js';
import { savedMapScenarios } from './savedMapScenarios.js';
import { shieldScenarios } from './shieldScenarios.js';
import { pauseScenarios } from './pauseScenarios.js';
import { StatusBars } from './statusBars.js';
import { stageBars, statusBarScenarios } from './statusBarScenarios.js';
import { BOW_PICTURES, FIRST_PERSON_BOW, bowCycle, firstPersonBow } from './bowLook.js';
import { bowFov } from './bow.js';
import { HeldItemRenderer } from './heldItem.js';
import { playerEffectScenarios } from './playerEffectScenarios.js';
import { firstPersonScenarios } from './firstPersonScenarios.js';
import { playerWorksScenarios } from './playerWorksScenarios.js';
import { placeScenarios } from './placeScenarios.js';
import { usesShield } from './shieldRules.js';

/** The radius of the circle a moving player walks round on the stage, in blocks. */
export const PATH_RADIUS = 2.2;
/** Java's speeds (Walking, Sprinting, Sneaking, Swimming on the wiki), in blocks a second. */
export const JAVA_SPEED = { walk: 4.317, sprint: 5.612, sneak: 1.295, swim: 3.918 };
/** The armour materials, in the order the page shows them. */
export const ARMOUR_SETS = ['leather', 'chainmail', 'iron', 'golden', 'diamond', 'netherite', 'copper'];
const PIECES = { head: 'helmet', chest: 'chestplate', legs: 'leggings', feet: 'boots' };

/** A full set of one material, as the inventory's armour slots hold it. */
export function armourSet(material, { trim = null } = {}) {
  const set = {};
  for (const [slot, piece] of Object.entries(PIECES)) set[slot] = { id: `${material}_${piece}`, count: 1, ...(trim && slot === 'chest' ? { trim } : {}) };
  return set;
}

/**
 * A player for the showcase: the game's own Player with its own model, in third person (so fire is drawn on the body),
 * standing on an empty stage. Its inventory is a real one.
 */
export function showcasePlayer({ camera = new THREE.PerspectiveCamera(), sounds = null } = {}) {
  const world = { getVoxel: () => BLOCKS.AIR, getWaterLevel: () => 0, getLavaLevel: () => 0 };
  const player = new Player(camera, null, world, sounds);
  player.inventory = new Inventory();
  player.perspective = 1;
  player.position.set(0, 0, 0);
  player.yaw = 0;
  player.pitch = 0;
  player.showcase = { angle: 0, view: null };
  // Its key handlers (player.js setupInputs) stay out of the page: nothing here is played with the keyboard.
  player.controlsDisabled = true;
  return player;
}

/** What the page's "Doing" buttons make the player do, as views. */
export const PLAYER_ACTIONS = [
  { id: 'stand', label: 'Stand', view: {} },
  { id: 'walk', label: 'Walk', view: { move: true } },
  { id: 'sprint', label: 'Sprint', view: { move: true, sprint: true } },
  { id: 'jump', label: 'Jump', view: { jump: true } },
  { id: 'sneak', label: 'Sneak', view: { move: true, sneak: true } },
  { id: 'swim', label: 'Swim', view: { move: true, swim: true } },
  { id: 'ride', label: 'Ride', view: { ride: true } },
  { id: 'sleep', label: 'Sleep', view: { sleep: true } },
  { id: 'attack', label: 'Attack', view: { attack: true } },
  { id: 'block', label: 'Block', view: { block: true, sneak: true } },
  { id: 'bow', label: 'Draw bow', view: { bow: true } },
  { id: 'eat', label: 'Eat', view: { eat: true } },
  { id: 'fire', label: 'On fire', view: { move: true, fire: true } },
  { id: 'dead', label: 'Die', view: { dead: true } },
];

/** What the page offers for each hand: items by name, blocks by number. */
export const HAND_ITEMS = [
  { value: '', label: 'Nothing' },
  { value: 'iron_sword', label: 'Iron Sword' },
  { value: 'diamond_sword', label: 'Diamond Sword' },
  { value: 'netherite_sword', label: 'Netherite Sword' },
  { value: 'iron_pickaxe', label: 'Iron Pickaxe' },
  { value: 'bow', label: 'Bow' },
  { value: 'shield', label: 'Shield' },
  { value: 'cooked_beef', label: 'Steak' },
  { value: 'apple', label: 'Apple' },
  { value: 'totem_of_undying', label: 'Totem of Undying' },
  { value: String(BLOCKS.TORCH), label: 'Torch', block: true },
  { value: String(BLOCKS.GRASS_BLOCK), label: 'Grass Block', block: true },
];
const FOODS = new Set(['cooked_beef', 'apple']);
/** A hand choice's item: a block's number, an item's name, or nothing. */
export const handItem = (value) => (value === '' || value === null || value === undefined ? null : /^\d+$/.test(String(value)) ? Number(value) : value);

/**
 * The page's own choices as a view: what the player does, holds and wears. A choice that needs an item puts one in
 * hand -- a shield to block (the off hand), a bow to draw, food to eat -- and says so in `given`.
 * @returns {{view: object, given: string[]}}
 */
export function inspectorView({ action = 'walk', main = '', off = '', armour = '', trim = false, pitch = 0 } = {}) {
  const view = { ...(PLAYER_ACTIONS.find((a) => a.id === action)?.view ?? {}) };
  const given = [];
  view.main = handItem(main);
  view.off = handItem(off);
  if (view.block && view.off !== 'shield') { view.off = 'shield'; given.push('a shield in the left hand'); }
  if (view.bow && view.main !== 'bow') { view.main = 'bow'; given.push('a bow in the main hand'); }
  if (view.eat && !FOODS.has(view.main)) { view.main = 'cooked_beef'; given.push('a steak in the main hand'); }
  if (armour) { view.armour = armour; if (trim) view.trim = { pattern: 'coast', material: 'gold' }; }
  if (pitch) view.pitch = pitch;
  return { view, given };
}

/**
 * Set the player up as `view` has it at `t` seconds into it: what it wears and holds and what it is doing. A view is
 * `{ move, sprint, sneak, swim, ride, sleep, dead, fire, attack, block, bow, eat, pitch, main, off, armour, trim }`:
 * `armour` a material or 'cycle' (a set at a time, 1.5 s each), `dead` a loop of dying and standing up again.
 */
export function stageView(player, view, t = 0) {
  const inv = player.inventory;
  inv.activeSlot = 0;
  inv.hotbar[0] = view.main ? { id: view.main, count: 1 } : null;
  inv.offhand = view.off ? { id: view.off, count: 1 } : null;
  const material = view.armour === 'cycle' ? ARMOUR_SETS[Math.floor(t / 1.5) % ARMOUR_SETS.length] : view.armour;
  inv.armor = material ? armourSet(material, { trim: view.trim ?? null }) : { head: null, chest: null, legs: null, feet: null };
  player.isSprinting = Boolean(view.sprint);
  player.isSneaking = Boolean(view.sneak);
  player.isSwimming = Boolean(view.swim);
  player.inWater = Boolean(view.swim);
  player.headInWater = Boolean(view.swim);
  player.ridingMob = view.ride ? { type: 'horse' } : null;
  player.isSleeping = Boolean(view.sleep);
  player.shieldDisabledTimer = view.shieldOut ? 5 : 0;
  player.isBlocking = usesShield(player);
  player.bowDraw = view.bow ? bowCycle(t) : 0;
  player.usingItem = Boolean(view.eat);
  player.isOnFire = Boolean(view.fire);
  player.fireTicks = view.fire ? 200 : 0;
  player.isDead = view.dead ? t % 3 < 2 : false;
  player.pitch = view.pitch ?? 0;
  // A punch every 0.8 s: the game's own punch flag, which starts each swing.
  player.isPunching = view.attack ? t % 0.8 < player.punchDuration : false;
  return player;
}

/**
 * One step of a view: stage it, walk round the stage at the game's own speed for what the player is doing
 * (Player.selectBaseSpeed), and pose the body as the game does in third person (Player.poseBody, the armour, the fire).
 */
export function stepView(player, view, t, dt) {
  stageView(player, view, t);
  const state = player.showcase ?? (player.showcase = { angle: 0 });
  const speed = view.move ? player.selectBaseSpeed() : 0;
  state.angle += speed / PATH_RADIUS * dt;
  const a = state.angle;
  if (view.move) {
    player.position.set(PATH_RADIUS * Math.cos(a), view.swim ? 0.4 : 0, PATH_RADIUS * Math.sin(a));
    // Facing along the circle: the model looks down -Z at yaw 0.
    player.yaw = Math.PI - a;
    player.velocity.set(-Math.sin(a) * speed, 0, Math.cos(a) * speed);
  } else {
    // A sleeper lies in the stage's bed: on it (9/16 high), its head on the pillow toward -X.
    player.position.set(view.sleep ? 0.85 : 0, view.swim ? 0.4 : view.sleep ? 0.5625 : 0, 0);
    player.yaw = view.yaw ?? 0;
    player.velocity.set(0, 0, 0);
  }
  player.model.updateArmor?.(player.inventory.armor);
  player.poseBody(dt);
  player.updateFireView(dt);
  player.model.updateMatrixWorld(true);
  return player;
}

/** Run a view for `seconds` at 60 steps a second, calling `each(t)` after every step. */
function play(view, seconds, each, player = showcasePlayer()) {
  const dt = 1 / 60;
  for (let i = 1; i <= Math.round(seconds * 60); i++) { stepView(player, view, i * dt, dt); each?.(i * dt, player); }
  return player;
}

/** Where a point of a part is in the body's own frame (it faces -Z, y up, from its feet). */
function local(player, part, x = 0, y = 0, z = 0) {
  const model = player.model;
  model.updateMatrixWorld(true);
  return model.worldToLocal(part.localToWorld(new THREE.Vector3(x, y, z)));
}
/** The direction an object's own axis points, in the body's frame. */
function axis(player, object, x, y, z) {
  const model = player.model;
  model.updateMatrixWorld(true);
  const world = new THREE.Vector3(x, y, z).transformDirection(object.matrixWorld);
  return world.transformDirection(model.matrixWorld.clone().invert());
}
/** The direction an object's own axis points in the world. */
function worldAxis(object, x, y, z) {
  object.updateWorldMatrix(true, false);
  return new THREE.Vector3(x, y, z).transformDirection(object.matrixWorld);
}
const hand = (player, side) => local(player, side === 'left' ? player.model.leftArm : player.model.rightArm, 0, -0.7, 0);
const shieldPlate = (player, side) => player.model.userData.hands?.[side]?.getObjectByName('shield_plate') ?? null;
const near = (a, b, tolerance) => Math.abs(a - b) <= tolerance;
const deg = (r) => `${(r * 180 / Math.PI).toFixed(1)}°`;
const v3 = (v) => `(${v.x.toFixed(2)}, ${v.y.toFixed(2)}, ${v.z.toFixed(2)})`;

/** One result: every check, with what was seen. */
function verdict(checks) {
  const failed = checks.filter(([ok]) => !ok);
  return { ok: failed.length === 0, detail: checks.map(([ok, text]) => `${ok ? '✓' : '✗'} ${text}`).join('\n') };
}

/** The legs' and arms' swing while moving: its size, its period, and which arm goes with which leg. */
function stride(view) {
  const samples = [];
  const player = play(view, 3, (t, p) => { if (t > 1) samples.push({ t, rl: p.model.rightLeg.rotation.x, ll: p.model.leftLeg.rotation.x, ra: p.model.rightArm.rotation.x }); });
  const legSize = Math.max(...samples.map((s) => Math.abs(s.rl)));
  const armSize = Math.max(...samples.map((s) => Math.abs(s.ra)));
  // Peaks of the right leg forward, for the period.
  const peaks = [];
  for (let i = 1; i < samples.length - 1; i++) if (samples[i].rl > samples[i - 1].rl && samples[i].rl >= samples[i + 1].rl && samples[i].rl > legSize * 0.8) peaks.push(samples[i].t);
  const period = peaks.length > 1 ? (peaks.at(-1) - peaks[0]) / (peaks.length - 1) : NaN;
  // Each arm swings with the opposite leg: the right arm with the left leg.
  let together = 0;
  for (const s of samples) together += Math.sign(s.ra) === Math.sign(s.ll) ? 1 : 0;
  return { player, legSize, armSize, period, together: together / samples.length };
}

/** Java's swing at a speed: four times the blocks a tick, at most 1; the stride's period in seconds. */
const javaSwing = (speed) => Math.min(1, speed / TICKS_PER_SECOND * 4);
const javaPeriod = (speed) => 2 * Math.PI / (0.6662 * javaSwing(speed) * TICKS_PER_SECOND);

/**
 * Every scenario: `{ id, group, title, rule, view, run }`. `run()` returns `{ ok, detail }`.
 */
export function playerScenarios() {
  return [
    // --- Moving ---
    { id: 'stand', group: 'Moving', title: 'Standing still: the arms sway gently, the legs rest',
      rule: 'Java AnimationUtils.bobModelPart: each arm sways out by cos(age x 0.09) x 0.05 + 0.05 and back and forth by sin(age x 0.067) x 0.05 -- a slow breath, about 3.5 s.',
      view: {},
      run() {
        const out = [], swing = [];
        const player = play({}, 4, (t, p) => { out.push(p.model.rightArm.rotation.z); swing.push(Math.abs(p.model.rightLeg.rotation.x)); });
        const most = Math.max(...out), least = Math.min(...out);
        return verdict([
          [Math.max(...swing) < 0.01, `legs straight (at most ${deg(Math.max(...swing))})`],
          [most <= 0.1 + 1e-6 && least >= -1e-6, `the right arm sways out between ${deg(least)} and ${deg(most)} (Java: 0° to 5.7°)`],
          [most - least > 0.08, 'it does sway'],
          [player.model.leftArm.rotation.z <= 1e-6, 'the left arm sways out the other way'],
        ]);
      } },
    { id: 'walk', group: 'Moving', title: 'Walking: 4.317 m/s, legs swing 1.21 rad, arms with the opposite leg',
      rule: 'Java HumanoidModel: legs cos(pos x 0.6662) x 1.4 x swing, arms the opposite way x 1.0 x swing; WalkAnimationState: swing = 4 x blocks a tick (0.86 walking). Wiki Walking: 4.317 m/s.',
      view: { move: true },
      run() {
        const s = stride({ move: true });
        const speed = s.player.walkSpeed, swing = javaSwing(JAVA_SPEED.walk);
        return verdict([
          [near(speed, JAVA_SPEED.walk, 0.05), `the game walks at ${speed} m/s (Java ${JAVA_SPEED.walk})`],
          [near(s.legSize, 1.4 * swing, 0.04), `legs swing ${s.legSize.toFixed(3)} rad (Java ${(1.4 * swing).toFixed(3)})`],
          [near(s.armSize, swing, 0.08), `arms swing ${s.armSize.toFixed(3)} rad (Java ${swing.toFixed(3)} and the sway)`],
          [near(s.period, javaPeriod(JAVA_SPEED.walk), 0.03), `a stride every ${s.period.toFixed(3)} s (Java ${javaPeriod(JAVA_SPEED.walk).toFixed(3)} s)`],
          [s.together > 0.95, `the right arm swings with the left leg (${(s.together * 100).toFixed(0)}% of the time)`],
        ]);
      } },
    { id: 'sprint', group: 'Moving', title: 'Sprinting: 5.612 m/s, the full 1.4 rad stride, faster',
      rule: 'Java WalkAnimationState: the swing is capped at 1, reached when sprinting, so the legs swing 1.4 rad; Wiki Sprinting: 5.612 m/s.',
      view: { move: true, sprint: true },
      run() {
        const s = stride({ move: true, sprint: true });
        const speed = s.player.selectBaseSpeed();
        return verdict([
          [near(speed, JAVA_SPEED.sprint, 0.05), `the game sprints at ${speed} m/s (Java ${JAVA_SPEED.sprint})`],
          [near(s.legSize, 1.4, 0.04), `legs swing ${s.legSize.toFixed(3)} rad (Java 1.4)`],
          [near(s.period, javaPeriod(JAVA_SPEED.sprint), 0.03), `a stride every ${s.period.toFixed(3)} s (Java ${javaPeriod(JAVA_SPEED.sprint).toFixed(3)} s)`],
        ]);
      } },
    { id: 'sneak', group: 'Moving', title: 'Sneaking: leaning forward, head and arms lowered, legs back, 1.295 m/s',
      rule: 'Java HumanoidModel crouching: body xRot 0.5, arms +0.4, head down 4.2 px, body 3.2 px, arms 3.2 px, legs 4 px back; PlayerRenderer draws the crouch 0.125 lower. Wiki Sneaking: 1.295 m/s.',
      view: { move: true, sneak: true },
      run() {
        const s = stride({ move: true, sneak: true });
        const p = s.player, m = p.model;
        const top = local(p, m.torso, 0, 0.375, 0), bottom = local(p, m.torso, 0, -0.375, 0);
        const lean = Math.atan2(bottom.z - top.z, top.y - bottom.y);
        const speed = p.selectBaseSpeed();
        return verdict([
          [near(speed, JAVA_SPEED.sneak, 0.05), `the game sneaks at ${speed} m/s (Java ${JAVA_SPEED.sneak})`],
          [near(lean, 0.5, 0.01), `the body leans forward ${deg(lean)} (Java 28.6°)`],
          [near(m.head.position.y, 1.5 - 4.2 / 16, 1e-6), `the head is 4.2 px lower (${m.head.position.y.toFixed(4)})`],
          [near(m.rightLeg.position.z, 3.9 / 16, 1e-6) && near(m.leftLeg.position.z, 3.9 / 16, 1e-6), 'the legs are 4 px back'],
          [near(m.position.y - p.position.y, -0.125, 1e-6), `the body is drawn ${(p.position.y - m.position.y).toFixed(3)} lower (Java 0.125)`],
          [near(s.legSize, 1.4 * javaSwing(JAVA_SPEED.sneak), 0.03), `short steps: the legs swing ${s.legSize.toFixed(3)} rad (Java ${(1.4 * javaSwing(JAVA_SPEED.sneak)).toFixed(3)})`],
        ]);
      } },
    { id: 'swim', group: 'Moving', title: 'Swimming: lying along the look, a crawl stroke, a flutter kick',
      rule: 'Java PlayerRenderer: a swimmer turns -90° - pitch, along the look; HumanoidModel: the arms stroke over a 26-step cycle from over the head to the sides, the legs kick 0.3 x cos(pos / 3). Wiki Swimming: 3.918 m/s.',
      view: { move: true, swim: true },
      run() {
        const zs = [], kicks = [];
        const player = play({ move: true, swim: true }, 4, (t, p) => { if (t > 1.5) { zs.push(p.model.rightArm.rotation.z); kicks.push(Math.abs(p.model.rightLeg.rotation.x)); } });
        const forward = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
        const along = worldAxis(player.model, 0, 1, 0).dot(forward);
        const speed = player.selectBaseSpeed();
        return verdict([
          [near(speed, JAVA_SPEED.swim, 0.05), `the game swims at ${speed.toFixed(3)} m/s (Java ${JAVA_SPEED.swim})`],
          [along > 0.99, `the body lies along the way it swims (head first: ${along.toFixed(3)})`],
          [Math.max(...zs) > 3.0 && Math.min(...zs) < 1.4, `the arms stroke from over the head (${deg(Math.max(...zs))}) to the side (${deg(Math.min(...zs))}); Java 180° to 72.8°`],
          [Math.max(...kicks) <= 0.3 + 0.01 && Math.max(...kicks) > 0.2, `the legs kick ${Math.max(...kicks).toFixed(3)} rad (Java 0.3)`],
        ]);
      } },
    { id: 'ride', group: 'Moving', title: 'Riding: seated, legs forward and apart, arms forward',
      rule: 'Java HumanoidModel riding: legs xRot -1.4137 (81°) forward, yRot ±π/10 apart, zRot ±0.0785; arms π/5 forward.',
      view: { live: { ride: 'horse', circle: true, radius: 5, keys: () => ({ KeyW: true }), loop: 12.5 }, measure: ['speed', 'distance'] },
      run() {
        const player = play({ ride: true }, 0.5);
        const m = player.model;
        const foot = local(player, m.rightLeg, 0, -0.75, 0), knee = local(player, m.rightLeg, 0, 0, 0);
        return verdict([
          [near(m.rightLeg.rotation.x, 1.4137167, 1e-6) && near(m.leftLeg.rotation.x, 1.4137167, 1e-6), `the legs forward ${deg(m.rightLeg.rotation.x)} (Java 81°)`],
          [foot.z < knee.z - 0.6, `the feet out in front of the hips (${(knee.z - foot.z).toFixed(2)} blocks)`],
          [near(Math.abs(m.rightLeg.rotation.y), Math.PI / 10, 1e-6) && Math.sign(m.rightLeg.rotation.y) === -Math.sign(m.leftLeg.rotation.y), `apart, ${deg(Math.abs(m.rightLeg.rotation.y))} each (Java 18°)`],
          [near(m.rightArm.rotation.x, Math.PI / 5, 0.06), `the arms forward ${deg(m.rightArm.rotation.x)} (Java 36° and the sway)`],
        ]);
      } },
    { id: 'sleep', group: 'Moving', title: 'Sleeping: lying on its back in the bed',
      rule: 'Java LivingEntityRenderer: a sleeper is turned 90° about Z then 270° about Y -- lying flat, face up.',
      view: { sleep: true },
      run() {
        const player = play({ sleep: true }, 0.2);
        const up = worldAxis(player.model, 0, 1, 0), face = worldAxis(player.model.head, 0, 0, -1);
        return verdict([[Math.abs(up.y) < 1e-6, `the body lies flat (its up is ${v3(up)})`], [face.y > 0.99, `the face looks up (${v3(face)})`]]);
      } },

    // --- Hands ---
    { id: 'hold', group: 'Hands', title: 'Holding a sword: the arm a little forward, the blade pointing ahead',
      rule: 'Java HumanoidModel ArmPose ITEM: xRot x 0.5 - π/10 (18° forward); item/handheld thirdperson_righthand: rotation 0, -90, 55, translation 0, 4, 0.5, scale 0.85.',
      view: { main: 'diamond_sword' },
      run() {
        const player = play({ main: 'diamond_sword' }, 0.5);
        const m = player.model, slot = m.userData.hands.right;
        const grip = hand(player, 'right'), tip = local(player, slot, 0.4, 0.4, 0);
        return verdict([
          [near(m.rightArm.rotation.x, Math.PI / 10, 0.06), `the arm ${deg(m.rightArm.rotation.x)} forward (Java 18° and the sway)`],
          [slot.children[0]?.userData.itemId === 'diamond_sword', 'the sword is in the right hand'],
          [tip.z < grip.z - 0.3, `the blade points ahead: its tip ${(grip.z - tip.z).toFixed(2)} blocks in front of the fist`],
        ]);
      } },
    { id: 'attack', group: 'Hands', title: 'Attacking: the arm swings up and over in 6 ticks, the body twists',
      rule: 'Java HumanoidModel.setupAttackAnimation: over the swing (6 ticks, 0.3 s) the body turns sin(√t x 2π) x 0.2 and the arm lifts sin(...) x 1.2 + more, forward, then comes down.',
      view: { attack: true, main: 'iron_sword' },
      run() {
        let reach = 0, twist = 0, out = 0;
        play({ attack: true, main: 'iron_sword' }, 0.75, (t, p) => {
          if (t > 0.8) return;
          const h = hand(p, 'right');
          reach = Math.max(reach, -h.z);
          twist = Math.max(twist, Math.abs(p.model.torso.rotation.y));
          if (p.model.rightArm.rotation.x > Math.PI / 10 + 0.3) out = t;
        });
        return verdict([
          [reach > 0.5, `the fist swings out in front, ${reach.toFixed(2)} blocks ahead (never behind the back)`],
          [near(twist, 0.2, 0.01), `the body twists ${deg(twist)} (Java 11.5°)`],
          [out > 0.05 && out <= SWING_SECONDS + 0.02, `the arm is back down after ${out.toFixed(2)} s (Java: within 0.3 s)`],
        ]);
      } },
    { id: 'shield-carry', group: 'Hands', title: 'Carrying a shield: at the side, its face out',
      rule: 'Java item/shield thirdperson_lefthand: rotation 0, 90, 0, translation 10, 6, 12 -- the shield model (12 x 22 x 1 px) carried beside the body, its face to the side.',
      view: { off: 'shield', main: 'iron_sword' },
      run() {
        const player = play({ off: 'shield', main: 'iron_sword' }, 0.5);
        const plate = shieldPlate(player, 'left');
        if (!plate) return verdict([[false, 'no shield in the left hand']]);
        const at = local(player, plate), face = axis(player, plate, 0, 0, -1);
        return verdict([
          [at.x < -0.45, `beside the left side (${v3(at)})`],
          [face.x < -0.9, `its face turned out to the left (${v3(face)})`],
        ]);
      } },
    { id: 'shield-block', group: 'Hands', title: 'Crouching raises the shield before the chest, facing forward',
      rule: 'Java ArmPose BLOCK: xRot x 0.5 - 0.9425 (54° up) and yRot π/6 (30° in); item/shield_blocking thirdperson_lefthand: rotation 45, 135, 0, translation 13.51, 3, 5.',
      view: { off: 'shield', main: 'iron_sword', sneak: true },
      run() {
        const player = play({ off: 'shield', main: 'iron_sword', sneak: true }, 0.5);
        const m = player.model, plate = shieldPlate(player, 'left');
        if (!plate) return verdict([[false, 'no shield in the left hand']]);
        const at = local(player, plate), face = axis(player, plate, 0, 0, -1);
        return verdict([
          [near(m.leftArm.rotation.x, 0.9424779, 0.04), `the arm raised ${deg(m.leftArm.rotation.x)} (Java 54°)`],
          [near(m.leftArm.rotation.y, -Math.PI / 6, 1e-6), `turned in ${deg(-m.leftArm.rotation.y)} (Java 30°)`],
          [at.z < -0.4 && at.y > 0.6 && at.y < 1.2, `the shield before the crouched chest (${v3(at)})`],
          [face.z < -0.9, `its face forward (${v3(face)})`],
        ]);
      } },
    { id: 'shield-main', group: 'Hands', title: 'A shield in the right hand is not raised by crouching',
      rule: 'The shield is used from the left-hand slot, by crouching. In the right hand it is only carried.',
      view: { main: 'shield', sneak: true },
      run() {
        const player = play({ main: 'shield', sneak: true }, 0.5);
        return verdict([[!player.isBlocking, 'the shield is not in use'], [player.bodyState.usingArm === null, 'and neither arm raises it']]);
      } },
    { id: 'bow', group: 'Hands', title: 'Drawing a bow: both arms out along the look',
      rule: 'Java ArmPose BOW_AND_ARROW: both arms xRot -π/2 + the head\'s pitch, the bow arm yRot -0.1, the other 0.5 in to the string.',
      view: { main: 'bow', bow: true },
      run() {
        const level = play({ main: 'bow', bow: true }, 0.5);
        const r = hand(level, 'right'), l = hand(level, 'left');
        const up = play({ main: 'bow', bow: true, pitch: 0.4 }, 0.2);
        const m = level.model;
        return verdict([
          [r.z < -0.6 && l.z < -0.6 && near(r.y, 1.375, 0.15) && near(l.y, 1.375, 0.15), `both hands out in front at shoulder height (${v3(r)}, ${v3(l)})`],
          [near(m.rightArm.rotation.y, 0.1, 1e-6) && near(m.leftArm.rotation.y, -0.5, 1e-6), `the bow arm turned ${deg(m.rightArm.rotation.y)}, the string arm ${deg(-m.leftArm.rotation.y)} in (Java 5.7°, 28.6°)`],
          [near(up.model.rightArm.rotation.x - m.rightArm.rotation.x, 0.4, 0.06), `looking 0.4 rad up lifts the arms ${(up.model.rightArm.rotation.x - m.rightArm.rotation.x).toFixed(2)} rad with it`],
        ]);
      } },
    { id: 'bow-pull', group: 'Hands', title: 'The bow bends as it is drawn, with the arrow on the string',
      rule: 'Wiki, Bow: four pictures: at rest, then three pulls (Java: from the start of the draw, from 0.65 and from 0.9 of it). A full draw takes a second.',
      view: { main: 'bow', bow: true },
      run() {
        const picture = (seconds) => play({ main: 'bow', bow: true }, seconds).model.userData.hands.right.userData.bowPicture;
        const eyes = new HeldItemRenderer(new THREE.PerspectiveCamera(), null), seen = [];
        eyes.setItem({ id: 'bow' });
        for (const drawn of [0, 0.3, 0.7, 1]) { eyes.update(1 / 60, 0, null, false, drawn); seen.push(eyes.currentMesh.material.map.name.split('/').at(-1).replace('.png', '')); }
        const steps = [0.3, 0.7, 1.2, 2].map(picture);
        return verdict([[steps.join() === '1,2,3,0', `third person, after 0.3, 0.7 and 1.2 s: pull ${steps.slice(0, 3).join(', ')}; let go: at rest`], [seen.join() === BOW_PICTURES.join(), `first person: ${seen.join(', ')}`]]);
      } },
    { id: 'bow-eyes', group: 'Hands', title: 'Drawing a bow, through the player\'s eyes',
      rule: 'Wiki, Bow: "When drawing a bow, the display zooms in slightly." The bow comes to the middle and bends; fully drawn it trembles.',
      view: { main: 'bow', bow: true, perspective: 0 },
      run() {
        const at = (drawn, seconds) => new THREE.Vector3().setFromMatrixPosition(firstPersonBow(drawn, seconds)).add(FIRST_PERSON_BOW);
        const rest = at(0), full = at(1, 1), later = at(1, 1.1);
        return verdict([[Math.abs(full.x) < Math.abs(rest.x) && full.y > rest.y, `the bow comes in and up: (${rest.x.toFixed(2)}, ${rest.y.toFixed(2)}) to (${full.x.toFixed(2)}, ${full.y.toFixed(2)})`], [Math.abs(full.y - later.y) > 1e-4, 'fully drawn, it trembles'], [bowFov(70, 1) < 70, `the view zooms in: 70° to ${bowFov(70, 1).toFixed(1)}°`]]);
      } },
    { id: 'eat', group: 'Hands', title: 'Eating: the food comes up to the mouth, with crumbs',
      rule: 'Wiki, Food (Eating): 1.6 s with the food at the mouth. The lifted arm is Bedrock\'s; Java moves the food so in first person only.',
      view: { main: 'cooked_beef', live: { hunger: 10, saturation: 0, eat: 0.8, loop: 3.4 }, measure: ['hunger'] },
      run() {
        const player = play({ main: 'cooked_beef', eat: true }, 0.5);
        const m = player.model, slot = m.userData.hands.right;
        m.updateMatrixWorld(true);
        const food = m.worldToLocal(slot.children[0].getWorldPosition(new THREE.Vector3()));
        return verdict([
          [Math.abs(food.x) < 0.15 && near(food.y, 1.62, 0.15) && food.z < -0.3 && food.z > -0.75, `the food is before the mouth: ${food.y.toFixed(2)} up, ${(-food.z - 0.25).toFixed(2)} from the face`],
          [slot.children[0]?.userData.itemId === 'cooked_beef', 'the steak is in the hand'],
          [hand(player, 'right').y > 1.2, 'the hand is lifted'],
        ]);
      } },

    // --- Armour ---
    { id: 'armour-sets', group: 'Armour', title: 'Every armour: leather, chainmail, iron, gold, diamond, netherite, copper',
      rule: 'Java HumanoidArmorLayer: the helmet on the head, the chestplate on the body and both arms, the leggings on the body and both legs, the boots on both legs.',
      view: { armour: 'cycle', move: true },
      run() {
        const checks = [];
        for (const material of ARMOUR_SETS) {
          const player = play({ armour: material }, 0.05);
          const m = player.model, a = m.armorPieces;
          const on = (piece, part) => { for (let o = piece; o; o = o.parent) if (o === part) return true; return false; };
          const fits = a.head && on(a.head, m.head)
            && a.chest && on(a.chest.torso, m.torso) && on(a.chest.leftArm, m.leftArm) && on(a.chest.rightArm, m.rightArm)
            && a.legs && on(a.legs.torso, m.torso) && on(a.legs.leftLeg, m.leftLeg) && on(a.legs.rightLeg, m.rightLeg)
            && a.feet && on(a.feet.leftLeg, m.leftLeg) && on(a.feet.rightLeg, m.rightLeg);
          checks.push([Boolean(fits), `${material}: all four pieces, each on its part`]);
        }
        return verdict(checks);
      } },
    { id: 'armour-moves', group: 'Armour', title: 'Armour moves with the body: boots stay on the feet, the helmet on the head',
      rule: 'Java draws each armour piece with its body part, so it follows the walk, the crouch and every pose.',
      view: { armour: 'diamond', move: true, sneak: true },
      run() {
        let worst = 0, helmet = 0;
        play({ armour: 'diamond', move: true, sneak: true }, 1.5, (t, p) => {
          const m = p.model, boot = m.armorPieces.feet.rightLeg;
          boot.updateWorldMatrix(true, true);
          const bootAt = new THREE.Box3().setFromObject(boot).getCenter(new THREE.Vector3());
          worst = Math.max(worst, bootAt.distanceTo(m.rightLeg.localToWorld(new THREE.Vector3(0, -0.62, 0))));
          const helmAt = new THREE.Box3().setFromObject(m.armorPieces.head).getCenter(new THREE.Vector3());
          helmet = Math.max(helmet, helmAt.distanceTo(m.head.localToWorld(new THREE.Vector3(0, 0.25, 0))));
        });
        return verdict([[worst < 0.1, `the boot stays on the foot while sneaking along (at most ${worst.toFixed(3)} off)`], [helmet < 0.1, `the helmet stays on the head (at most ${helmet.toFixed(3)} off)`]]);
      } },
    { id: 'armour-trim', group: 'Armour', title: 'An armour trim shows on the chestplate',
      rule: 'Java 1.20 smithing: a trim (pattern and material) is drawn over the armour in the trim material\'s colour.',
      view: { armour: 'iron', trim: { pattern: 'coast', material: 'gold' } },
      run() {
        const plain = play({ armour: 'iron' }, 0.05), trimmed = play({ armour: 'iron', trim: { pattern: 'coast', material: 'gold' } }, 0.05);
        const pieces = (p) => p.model.armorPieces.chest.torso.children.length;
        return verdict([[trimmed.model.equippedArmorState.chest?.trimKey === 'coast_gold', `worn with its trim (${trimmed.model.equippedArmorState.chest?.trimKey})`], [pieces(trimmed) > pieces(plain), `the trim is drawn (${pieces(plain)} pieces plain, ${pieces(trimmed)} trimmed)`]]);
      } },
    { id: 'armour-off', group: 'Armour', title: 'Taking armour off leaves the body bare',
      rule: 'An empty armour slot draws nothing.',
      view: { armour: 'golden' },
      run() {
        const player = play({ armour: 'netherite' }, 0.05);
        stepView(player, {}, 0.1, 1 / 60);
        let left = 0;
        player.model.traverse((o) => { if (/^armor_/.test(o.name)) left++; });
        return verdict([[left === 0, `no armour left on the body (${left} pieces)`], [!['head', 'chest', 'legs', 'feet'].some((s) => player.model.hasArmor(s)), 'every slot empty']]);
      } },

    // --- Fire and dying ---
    { id: 'burning', group: 'Fire and dying', title: 'On fire: flames round the body',
      rule: 'Java EntityRenderDispatcher.renderFlame: a burning entity is wrapped in the fire texture, seen by others and in third person.',
      view: { fire: true, move: true },
      run() {
        const burning = play({ fire: true }, 0.3), out = play({}, 0.3);
        const flames = (p) => p.model.getObjectByName('flames');
        return verdict([[flames(burning)?.visible === true, 'flames are drawn round the body'], [!flames(out)?.visible, 'and gone when the fire is out']]);
      } },
    { id: 'death', group: 'Fire and dying', title: 'Dying: the body tips over onto its side in a second',
      rule: 'Java LivingEntityRenderer: a dying body turns sqrt((ticks - 1) / 20 x 1.6) of 90° about its length, at most 90°, over its 20 ticks of death.',
      view: { dead: true },
      run() {
        const tiltAfter = (seconds) => { const p = play({ dead: true }, seconds); return p.model.rotation.z; };
        const java = (s) => Math.min(1, Math.sqrt(Math.max(0, s * 20 - 1) / 20 * 1.6)) * Math.PI / 2;
        const half = tiltAfter(0.5), full = tiltAfter(1.2);
        return verdict([[near(half, java(0.5), 0.03), `after 0.5 s: ${deg(half)} (Java ${deg(java(0.5))})`], [near(full, Math.PI / 2, 1e-3), `after 1.2 s: ${deg(full)}, on its side (Java 90°)`]]);
      } },

    { id: 'death-red', group: 'Fire and dying', title: 'Dying: no health left, and the body turns red',
      rule: 'Wiki, Death: the player dies at 0 health. Java draws a dying body with the red hurt overlay (LivingEntityRenderer).',
      view: { dead: true },
      run() {
        const dead = play({ dead: true }, 0.5), red = dead.model.baseMaterial;
        stageBars(dead, {}, 0.5);
        const hearts = new StatusBars().look(dead).hearts.filter((icon) => icon.layers.length > 1).length, health = dead.health, { r, g, b } = red.emissive, glow = r > 0.2 && g === 0 && b === 0;
        play({ dead: true }, 2.5, undefined, dead);
        stageBars(dead, {}, 2.5);
        return verdict([[health === 0 && hearts === 0, `health ${health}, ${hearts} hearts left`], [glow, 'the whole body is red'], [red.emissive.r === 0 && dead.health === 20, 'standing up again: its own colours, and full health']]);
      } },

    // --- The shield in use (shieldScenarios.js) ---
    ...shieldScenarios(),

    // --- Through the player's eyes, and the other views (firstPersonScenarios.js) ---
    ...firstPersonScenarios(),

    // --- Status effects (playerEffectScenarios.js) ---
    ...playerEffectScenarios(),
    ...playerWorksScenarios(),
    ...placeScenarios(),

    // --- Pausing (pauseScenarios.js) ---
    ...pauseScenarios(),

    // --- Health and hunger bars (statusBarScenarios.js) ---
    ...statusBarScenarios(),

    // --- Saved maps (savedMapScenarios.js) ---
    ...savedMapScenarios(),
  ];
}

/** Run every scenario (or the ones named); a scenario that throws fails with the error. */
export function runPlayerShowcase(ids = null) {
  return playerScenarios().filter((s) => !ids || ids.includes(s.id)).map((s) => {
    let result;
    try { result = s.run(); } catch (error) { result = { ok: false, detail: `threw: ${error?.stack ?? error}` }; }
    return { id: s.id, group: s.group, title: s.title, rule: s.rule, ...result };
  });
}
