// The Player Inspector's "Shield" cases: the game's own player, arrows, fireballs and vindicator against a shield in the
// left hand, in use (crouching) and not. The rules are in shieldRules.js.
import * as THREE from 'three';
import { savedMapSession } from './savedMapScenarios.js';
import { updateArrows } from './arrows.js';
import { shootBlazeFireball, updateBlazeFireball } from './netherCombat.js';
import { updateVindicatorAI } from './vindicatorBehavior.js';

import { playLive } from './liveStage.js';
import { seenFrom } from './firstPersonScenarios.js';

const FLOOR = 40, STEP = 0.05;
const verdict = (checks) => ({ ok: checks.every(([ok]) => ok), detail: checks.map(([ok, text]) => `${ok ? '✓' : '✗'} ${text}`).join('\n') });

/** A survival player on a stone floor, facing -Z, with what each hand holds; Shift held down when `crouch`. */
function fighter({ left = 'shield', right = 'iron_sword', crouch = true } = {}) {
  const s = savedMapSession(), { player } = s;
  player.controlsDisabled = false;
  player.setGameMode('survival');
  player.yaw = 0;
  player.inventory.activeSlot = 0;
  player.inventory.hotbar[0] = right ? { id: right, count: 1 } : null;
  player.inventory.offhand = left ? { id: left, count: 1 } : null;
  player.botControls = { ShiftLeft: crouch };
  wait(s, 0.3);
  player.health = 20;
  player.invulnerableTimer = 0;
  return s;
}
/** The player's own game step, for a while. */
function wait({ player }, seconds) { for (let t = 0; t < seconds - 1e-6; t += STEP) player.update(STEP); }

/** An arrow at the player from `side` (1 in front, -1 behind), `height` above the feet. Returns the health it cost. */
function arrow(s, side, height, pierce = 0) {
  const { player, mobs } = s, before = player.health;
  player.invulnerableTimer = 0;
  const from = player.position.clone().add(new THREE.Vector3(0, height, -3 * side));
  mobs.spawnArrow(from, new THREE.Vector3(0, 0, side), null, { damage: 4, speed: 60, pierce });
  for (let i = 0; i < 20 && mobs.arrows.length; i++) updateArrows(mobs, 0.01, player);
  return before - player.health;
}
/** A blow from in front with a weapon. Returns the health it cost. */
function blow({ player }, weapon) {
  const before = player.health;
  player.invulnerableTimer = 0;
  player.takeDamage(6, player.position.clone().add(new THREE.Vector3(0, 0, -1.5)), 'player', null, { weapon, fromPlayer: true });
  return before - player.health;
}

export function shieldScenarios() {
  const group = 'Shield';
  const crouch = () => ({ ShiftLeft: true }), hands = { off: 'shield', main: 'iron_sword' };
  /** Crouching, up and down again, in one of the player's views. */
  const crouching = (id, perspective, title, seen) => ({ id: `shield-crouch-${id}`, group, title, view: { ...hands, perspective, live: { loop: 4, keys: (t) => ({ ShiftLeft: t % 2 > 0.7 }) } },
    rule: 'Crouching raises the shield in the left hand, in every view (P goes through them).',
    run() {
      const s = playLive({ ...hands, live: { keys: crouch } }, 0.5), up = s.player.bodyState?.usingArm === 'left', view = seenFrom(s, perspective);
      const down = playLive({ ...hands, live: {} }, 0.5).player;
      return verdict([[s.player.isBlocking && up, 'crouching: the left arm holds the shield up'], [!down.isBlocking, 'standing: it is down'], seen(view)]);
    } });
  const at = { chest: [0.8, 2.3, 3.8, 5.3] };
  const used = { off: 'shield', main: 'iron_sword', sneak: true }, carried = { off: 'shield', main: 'iron_sword' };
  return [
    crouching('first', 0, 'Crouching with the shield, in first person', (v) => [Math.abs(v.at.y - 1.38) < 1e-3 && !v.body, `seen from the lowered eyes, ${v.at.y.toFixed(2)} blocks up`]),
    crouching('behind', 1, 'Crouching with the shield, from behind', (v) => [v.at.z > 2.5 && v.body, `seen from ${v.at.z.toFixed(1)} blocks behind`]),
    crouching('front', 2, 'Crouching with the shield, from in front', (v) => [v.at.z < -2.5 && v.body, `seen from ${(-v.at.z).toFixed(1)} blocks in front`]),
    { id: 'shield-other-player', group, title: 'Another player comes along and disables the shield with an axe', view: { ...hands, live: { keys: crouch, axe: 1.8, loop: 8 } },
      rule: 'An axe in another player\'s hand does no damage to a raised shield, but the shield cannot be used for 5 seconds.',
      run() {
        const view = this.view, before = playLive(view, 1.7).player, hit = playLive(view, 2).player, late = playLive(view, 6.7).player, back = playLive(view, 7).player;
        return verdict([[before.isBlocking, 'the shield is up as they come'], [hit.health === 20 && !hit.isBlocking, `the axe: ${20 - hit.health} damage, and the shield goes down`],
          [late.isSneaking && !late.isBlocking, 'still crouching 4.9 s later: still out'], [back.isBlocking, 'after 5 s it is up again']]);
      } },
    { id: 'shield-arrows-blocked', group, title: 'Shield raised: another player\'s arrows are blocked', view: { ...hands, live: { keys: crouch, arrows: { at: at.chest }, loop: 6.5 } },
      rule: 'A raised shield blocks every projectile that comes at the front of the upper body.',
      run() {
        const s = playLive(this.view, 6.2);
        return verdict([[s.blocked === 4 && s.hits === 0, `${s.blocked} of 4 arrows blocked`], [s.player.health === 20, `health: ${s.player.health} of 20`]]);
      } },
    { id: 'shield-arrows-lowered', group, title: 'Shield not raised: the arrows hurt the player', view: { ...hands, live: { arrows: { at: at.chest }, loop: 6.5 } },
      rule: 'A shield that is only carried blocks nothing.',
      run() {
        const s = playLive(this.view, 1.6);
        return verdict([[!s.player.isBlocking, 'the shield is at the side'], [s.hits === 1 && s.blocked === 0 && s.player.health === 17, `an arrow of 3: ${20 - s.player.health} damage`]]);
      } },
    { id: 'shield-arrows-disabled', group, title: 'Shield disabled: the arrows hurt the player until it is back', view: { ...hands, live: { keys: crouch, axe: 1.8, arrows: { at: [0.6, 3, 4.5, 7.4] }, loop: 8.8 } },
      rule: 'While an axe has the shield knocked out, crouching does not raise it, and projectiles do their damage.',
      run() {
        const view = this.view, first = playLive(view, 1.5), out = playLive(view, 5.5), end = playLive(view, 8.5);
        return verdict([[first.blocked === 1 && first.hits === 0, 'before the axe: the arrow is blocked'], [out.hits === 2, `with the shield out: ${out.hits} of 2 arrows hit`], [end.hits === 2 && end.blocked === 2, 'after 5 s: blocked again']]);
      } },
    { id: 'shield-piercing', group, title: 'A crossbow with Piercing shoots through the shield', view: { ...hands, live: { keys: crouch, arrows: { at: at.chest, pierce: 1 }, loop: 6.5 } },
      rule: 'A raised shield blocks every projectile, but not those from a crossbow with the Piercing enchantment.',
      run() {
        const live = playLive(this.view, 1.6), s = fighter(), plain = arrow(s, 1, 1.2), levels = [1, 2, 3, 4].map((level) => arrow(s, 1, 1.2, level));
        return verdict([[live.player.isBlocking, 'the shield is raised'], [live.hits === 1 && live.blocked === 0 && live.player.health === 17, `the arrow hits all the same: ${20 - live.player.health} damage`],
          [plain === 0, 'without Piercing: blocked'], [levels.every((lost) => lost > 0), 'Piercing I to IV: none is blocked']]);
      } },
    { id: 'shield-bow', group, title: 'Drawing a bow: the shield cannot block, even when crouching', view: { main: 'bow', off: 'shield', bow: true, live: { keys: crouch, arrows: { at: [0.8] }, loop: 3 } },
      rule: 'While a bow is drawn the shield does not block, crouching or not. Once the arrow is shot, it does again.',
      run() {
        const s = fighter({ right: 'bow' }), { player } = s, before = player.isBlocking;
        player.bowDraw = 0.3; wait(s, STEP);
        const down = !player.isBlocking && player.isSneaking, shot = arrow(s, 1, 1.2), hit = blow(s, 'iron_sword');
        player.bowDraw = 0; wait(s, STEP);
        return verdict([[before, 'crouching with a bow not drawn: the shield is up'], [down, 'drawing it: the shield is down, though still crouching'], [shot > 0, `an arrow: ${shot} damage`], [hit > 0, `a sword: ${hit} damage`], [player.isBlocking && arrow(s, 1, 1.2) === 0, 'the bow let go: the shield blocks again']]);
      } },
    { id: 'shield-crossbow', group, title: 'Loading a crossbow: the shield cannot block until it is loaded', view: { main: 'crossbow', off: 'shield', live: { keys: crouch, crossbow: { use: [[0.3, 1.8]], arrows: 2 }, arrows: { at: [0.9, 2.6] }, loop: 4 } },
      rule: 'While a crossbow is being loaded the shield does not block, crouching or not. With the crossbow loaded, it does.',
      run() {
        const loading = playLive(this.view, 1.2), end = playLive(this.view, 3.4);
        return verdict([[loading.player.isSneaking && !loading.player.isBlocking, 'loading: the shield is down, though crouching'], [loading.hits === 1, 'an arrow then hits'],
          [Boolean(end.player.inventory.getActiveItem().charged) && end.player.isBlocking, 'loaded: the shield is up'], [end.hits === 1 && end.blocked === 1, 'and the next arrow is blocked']]);
      } },
    { id: 'shield-crouch', group, title: 'Crouching (Shift) uses the shield in the left hand', view: used,
      rule: 'A shield in the left-hand slot is used by crouching, and only then. In the right hand it is not used.',
      run() {
        const s = fighter();
        const up = s.player.isBlocking;
        s.player.botControls = {}; wait(s, STEP);
        return verdict([[up, 'crouching: the shield is in use'], [!s.player.isBlocking, 'standing up again: it is not'],
          [!fighter({ left: null, right: 'shield' }).player.isBlocking, 'crouching with it in the right hand: it is not'], [!fighter({ left: null }).player.isBlocking, 'crouching without one: nothing']]);
      } },
    { id: 'shield-projectiles', group, title: 'In use, it stops projectiles at the front of the upper body', view: used,
      rule: 'A shield in use blocks all projectiles that come at the front of the player, around the upper body.',
      run() {
        const s = fighter(), chest = arrow(s, 1, 1.2), head = arrow(s, 1, 1.6);
        s.player.invulnerableTimer = 0;
        const blaze = s.mobs.spawnMob('blaze', 8.5, FLOOR + 1, 4.5), before = s.player.health;
        shootBlazeFireball(s.mobs, blaze, s.player.position.clone().add(new THREE.Vector3(0, 1.3, 0)));
        const ball = s.mobs.customProjectiles[0];
        for (let i = 0, flying = true; i < 60 && flying; i++) flying = updateBlazeFireball(s.mobs, ball, s.player, 0.01);
        const burn = before - s.player.health;
        const legs = arrow(s, 1, 0.3), back = arrow(s, -1, 1.2);
        return verdict([[chest === 0, `an arrow at the chest: ${chest} damage`], [head === 0, `at the head: ${head} damage`], [burn === 0 && !s.player.isOnFire, `a blaze's fireball: ${burn} damage, no fire`],
          [legs > 0, `an arrow at the legs, below the shield: ${legs} damage`], [back > 0, `an arrow from behind: ${back} damage`]]);
      } },
    { id: 'shield-carried', group, title: 'Not in use, it stops nothing', view: carried,
      rule: 'A shield that is only carried does not block projectiles, or anything else.',
      run() {
        const s = fighter({ crouch: false }), shot = arrow(s, 1, 1.2), hit = blow(s, 'iron_sword');
        return verdict([[shot > 0, `an arrow at the chest: ${shot} damage`], [hit > 0, `a sword: ${hit} damage`]]);
      } },
    { id: 'shield-axe', group, title: 'An axe is blocked, and knocks the shield out for 5 seconds', view: { ...used, shieldOut: true },
      rule: 'A hit with an axe on a shield in use does no damage, but the shield cannot be used for 5 seconds.',
      run() {
        const s = fighter(), sword = blow(s, 'iron_sword'), pick = blow(s, 'iron_pickaxe'), stillUp = s.player.isBlocking;
        const axe = blow(s, 'iron_axe'), out = !s.player.isBlocking;
        wait(s, 4.8);
        const notYet = !s.player.isBlocking, hurt = blow(s, 'iron_sword');
        wait(s, 0.3);
        return verdict([[sword === 0 && pick === 0 && stillUp, 'a sword and a pickaxe: blocked, and the shield stays up'], [axe === 0, `an axe: ${axe} damage`], [out, 'and the shield goes down'],
          [notYet && hurt > 0, `still crouching 4.8 s later: still out, a sword does ${hurt} damage`], [s.player.isBlocking, 'after 5 s it is in use again']]);
      } },
    { id: 'shield-axe-mob', group, title: 'A mob with an axe does the same: the vindicator', view: { ...used, shieldOut: true },
      rule: 'Any entity with an axe in its right hand knocks a shield in use out for 5 seconds; the hit itself is blocked.',
      run() {
        const s = fighter();
        const mob = s.mobs.spawnMob('vindicator', 8.5, FLOOR + 1, 7.6);
        const before = s.player.health;
        s.player.invulnerableTimer = 0;
        updateVindicatorAI(s.mobs, mob, 0.05, s.player);
        return verdict([[before === s.player.health, `its axe: ${before - s.player.health} damage`], [s.player.shieldDisabledTimer === 5 && !s.player.isBlocking, `the shield is out for ${s.player.shieldDisabledTimer} s`]]);
      } },
  ];
}
