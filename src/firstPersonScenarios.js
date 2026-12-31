// The Player Inspector's "First person" cases: seen through the player's own eyes, as the game draws it -- the camera at
// the eyes (player.js placeCamera), the hand and shield in front (heldItem.js) -- while the player does it by itself.
// P on the page goes on to the views from behind and from in front, as F5 does in the game.
import * as THREE from 'three';
import { LiveStage, playLive, nextPerspective } from './liveStage.js';
import { HeldItemRenderer } from './heldItem.js';

const verdict = (checks) => ({ ok: checks.every(([ok]) => ok), detail: checks.map(([ok, text]) => `${ok ? '✓' : '✗'} ${text}`).join('\n') });
const near = (a, b, tolerance = 1e-3) => Math.abs(a - b) <= tolerance;

/** The camera of one of the player's views, its place relative to the feet and where it looks, in the player's frame. */
export function seenFrom(stage, perspective) {
  const p = stage.player;
  p.perspective = perspective;
  p.placeCamera(0);
  const turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -p.yaw);
  const at = p.camera.position.clone().sub(p.position).applyQuaternion(turn);
  const looks = new THREE.Vector3(0, 0, -1).applyQuaternion(p.camera.quaternion).applyQuaternion(turn);
  return { at, looks, body: p.model.visible };
}

export function firstPersonScenarios() {
  const group = 'First person';
  const add = (id, title, rule, view, run) => ({ id: `first-${id}`, group, title, rule, view: { perspective: 0, ...view }, run: () => verdict(run({ perspective: 0, ...view })) });
  const eyes = (view, height) => {
    const s = playLive(view, 0.5), { at, looks, body } = seenFrom(s, 0);
    return [[near(at.x, 0) && near(at.z, 0) && near(at.y, height), `the camera is at the eyes, ${at.y.toFixed(2)} blocks up`], [looks.z < -0.99, 'and looks where the player looks'], [!body, 'the body is not in the way']];
  };
  return [
    add('walk', 'Walking, through the player\'s eyes', 'First person: the camera is at the eyes, 1.62 blocks up, and what the right hand holds is in front.', { main: 'iron_sword', live: { circle: true, keys: () => ({ KeyW: true }) } }, (view) => eyes(view, 1.62)),
    add('sprint', 'Sprinting and jumping', 'First person, sprinting and jumping: the camera goes up and down with the player.', { main: 'iron_pickaxe', live: { circle: true, keys: (t) => ({ KeyW: true, ControlLeft: true, Space: t % 1.5 < 0.1 }) } }, (view) => {
      const s = playLive(view, 0.3);
      return [[s.player.isSprinting && !s.player.onGround, 'it sprints and jumps'], [near(seenFrom(s, 0).at.y, 1.62), 'the camera goes up with it']];
    }),
    add('attack', 'Swinging a sword', 'First person: the held item swings across the view with every attack.', { main: 'iron_sword', live: { attack: true } }, (view) => {
      let swung = false;
      playLive(view, 1, (s) => { swung ||= s.player.isPunching; });
      return [[swung, 'the arm swings'], ...eyes(view, 1.62)];
    }),
    add('shield', 'Crouching with the shield up', 'First person, crouching: the eyes are lower, 1.38 blocks up, and the shield comes up on the left.', { main: 'iron_sword', off: 'shield', live: { loop: 3, keys: (t) => ({ ShiftLeft: t > 1 }) } }, (view) => {
      const hands = new HeldItemRenderer(new THREE.PerspectiveCamera(), null);
      const s = playLive({ ...view, live: { keys: () => ({ ShiftLeft: true }) } }, 0.5);
      hands.setOffhandItem(s.player.inventory.getOffhandItem());
      for (let i = 0; i < 20; i++) hands.update(1 / 60, 0, null, s.player.isBlocking);
      return [[near(seenFrom(s, 0).at.y, 1.38), 'the camera is lower'], [hands.shieldRaise.off === 1, 'the shield is up']];
    }),
    add('views', 'Press P: first person, from behind, from in front', 'P goes from the first person to behind the player, then in front, then back, in the order F5 has in the game and in Java.', { main: 'iron_sword', live: { circle: true, keys: () => ({ KeyW: true }) } }, () => {
      const s = new LiveStage().begin({}), order = [0];
      for (let i = 0; i < 3; i++) order.push(nextPerspective(order.at(-1)));
      const behind = seenFrom(s, 1), front = seenFrom(s, 2);
      return [[order.join() === '0,1,2,0', 'three views, then the first again'], [behind.at.z > 3 && behind.looks.z < -0.9 && behind.body, `from behind, ${behind.at.z.toFixed(1)} blocks back: the body is seen`],
        [front.at.z < -3 && front.looks.z > 0.9 && front.body, `from in front, ${(-front.at.z).toFixed(1)} blocks ahead, looking back at the face`]];
    }),
    add('hands-off', 'Nobody operates the player', 'This is a test case, not a game: the player does only what the case says, whatever keys are pressed.', { main: 'iron_sword', live: {} }, () => {
      const s = playLive({}, 0.5, ({ player }) => { player.keys = { KeyW: true, Space: true, ShiftLeft: true }; }), p = s.player;
      return [[p.position.length() < 1e-6 && !p.isSneaking, 'keys pressed: it does not move, jump or crouch'], [p.areControlsDisabled(), 'its keyboard and mouse are switched off']];
    }),
  ];
}
