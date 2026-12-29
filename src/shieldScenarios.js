// The Player Inspector's "Shield" cases: the game's own player, arrows, fireballs and vindicator against a shield in the
// left hand, in use (crouching) and not. The rules are in shieldRules.js.
import * as THREE from 'three';
import { savedMapSession } from './savedMapScenarios.js';
import { updateArrows } from './arrows.js';
import { shootBlazeFireball, updateBlazeFireball } from './netherCombat.js';
import { updateVindicatorAI } from './vindicatorBehavior.js';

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
function arrow(s, side, height) {
  const { player, mobs } = s, before = player.health;
  player.invulnerableTimer = 0;
  const from = player.position.clone().add(new THREE.Vector3(0, height, -3 * side));
  mobs.spawnArrow(from, new THREE.Vector3(0, 0, side), null, { damage: 4, speed: 60 });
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
  const used = { off: 'shield', main: 'iron_sword', sneak: true }, carried = { off: 'shield', main: 'iron_sword' };
  return [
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
