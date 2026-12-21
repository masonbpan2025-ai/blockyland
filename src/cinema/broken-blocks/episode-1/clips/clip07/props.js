import * as T from 'three';
import { blockMaterial, blockTex, texBox } from '../../../../claudeStage.js';
import { couch, chest, gateLeaves, throne } from '../../../../brokenSetsGemini4.js';
import { route } from '../../../../cineGait.js';
import { BLOCKS } from '../../../../../blocks.js';
import * as K from '../common.js';
import { JESTER_SPLASH, PERFORMANCE as E, PERFORMANCE_SHOTS as S_ } from './timeline.js';

const BASE = import.meta.env?.BASE_URL ?? '/';
const clamp = T.MathUtils.clamp;
const ease = (a, b, t) => T.MathUtils.smoothstep(t, a, b);

/** The movable objects are clip-local instances of game assets and the established sets. */
export async function makeProps(world, place) {
  const { stage } = world;
  const { scene } = stage;
  const imperialThrone = throne(scene);
  imperialThrone.position.fromArray(place(29.5, 7, 2));
  imperialThrone.rotation.y = Math.PI;

  const seat = new T.Group();
  seat.position.fromArray(place(30.95, 7, 2.45));
  scene.add(seat);
  const [quartz, red, oak, iron] = await Promise.all(['quartz_block_side', 'red_wool', 'stripped_oak_log', 'iron_block'].map(async n => blockMaterial(await blockTex(`${n}.png`))));
  // The two halves of the stair silhouette, with the low carpet seat toward the hall.
  texBox(seat, [1, .5, 1], [0, .25, 0], quartz);
  texBox(seat, [1, .5, .5], [0, .75, -.25], quartz);
  texBox(seat, [.9, .0625, .42], [0, .53, .24], red);

  const gate = gateLeaves(scene, place(29.5, 4, 75.85));
  const [west, east] = gate.userData.leaves;
  const barPivot = new T.Group();
  barPivot.position.set(-1.76, 2, -.27);
  east.add(barPivot);
  texBox(barPivot, [3.25, .21, .22], [-1.25, 0, 0], oak);
  for (const [leaf, x] of [[west, 2.65], [east, -1.76]]) {
    texBox(leaf, [.15, .43, .13], [x, 2.03, -.27], iron);
  }

  const gardenCouch = couch(scene);
  gardenCouch.position.fromArray(place(58.5, 4, -1.6));
  gardenCouch.rotation.y = Math.PI;
  const giftChest = chest(scene, 0x40ff80);
  giftChest.position.fromArray(place(56.91, 4, .34));
  giftChest.rotation.y = Math.PI + .28;
  giftChest.userData.lid.rotation.x = -1.5;

  const loader = new T.TextureLoader();
  const names = ['golden_apple', 'feather', 'emerald', 'diamond', 'written_book'];
  const itemTextures = Object.fromEntries(await Promise.all(names.map(async key => {
    const map = await loader.loadAsync(`${BASE}assets/items/${key}.png`);
    map.colorSpace = T.SRGBColorSpace;
    map.magFilter = T.NearestFilter;
    return [key, map];
  })));
  const card = (key, w, h = w) => new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({
    map: itemTextures[key], roughness: .76, metalness: .05, side: T.DoubleSide, alphaTest: .4,
  }));
  const gifts = [[giftChest, 56.91, 4, .34]];
  for (const [kind, x, y, z, twist, w] of [
    ['emerald', 57.46, 4.06, .48, .5, .22], ['emerald', 57.57, 4.06, .82, -.8, .22],
    ['diamond', 56.79, 4.06, .91, .6, .24], ['diamond', 57.15, 4.06, .68, 1.2, .24],
    ['written_book', 60.37, 4.08, .56, -.38, .72],
  ]) {
    const item = card(kind, w);
    item.position.fromArray(place(x, y, z));
    item.rotation.set(-1.21, twist, .2, 'YXZ');
    scene.add(item);
    gifts.push([item, x, y, z]);
  }

  const peacock = K.gameMob(stage, 'chicken', { at: place(58, 4, .88) });
  peacock.mesh.scale.setScalar(1.27);
  const fan = new T.Group();
  fan.position.set(0, .45, -.22);
  peacock.mesh.add(fan);
  const feathers = Array.from({ length: 9 }, () => {
    const joint = new T.Group();
    const feather = card('feather', .61, .91);
    feather.position.set(0, .37, 0);
    feather.rotation.z = .68; // the item picture is diagonal on its tile
    joint.add(feather);
    fan.add(joint);
    return joint;
  });
  const walkBird = route([[E.PEACOCK_STEPS, ...place(58, .88)], [S_.gifts[1] + .53, ...place(59.66, 1.47)]], { leg: .25, accel: .21 });

  const apples = Array.from({ length: 3 }, () => {
    const apple = card('golden_apple', .28);
    scene.add(apple);
    return apple;
  });
  const slime = K.gameMob(stage, 'slime', { at: place(66.4, 4, 2.1), yaw: -Math.PI / 3 });
  const slimeScale = 2.08 / .5; // keep the game's large-slime hitbox width in world units
  const hops = [
    [E.SLIME_HOP1 - .52, E.SLIME_HOP1, 66.4, 64.59, .68],
    [E.SLIME_HOP2 - .52, E.SLIME_HOP2, 64.59, 62.78, .68],
    [E.SQUASH - .9, E.SQUASH, 62.78, 59.82, 1.88],
  ];
  // (B-63, 2026-12-09) the jester's splash is the game's: clip07.js jesterSplash (K.gameSplashes), where his body goes through the pool

  // Small droplets use the same water colour after the jester heaves himself onto the lawn.
  const waterDrop = new T.InstancedMesh(new T.BoxGeometry(.035, .075, .035), K.gameDropMaterial(), 18); // (B-63: the game's drop, src/waterSplashes.js)
  waterDrop.frustumCulled = false;
  scene.add(waterDrop);
  const dropMatrix = new T.Matrix4();

  function frame(t, shot, jester, slimeHasEntered) {
    const hall = shot.scene === 'hall';
    const garden = shot.scene === 'garden';
    imperialThrone.visible = hall;
    seat.visible = hall;
    gate.visible = shot.scene === 'gate';
    const gateSwing = (1 - ease(E.LEAVES, E.KNOCK, t)) * Math.PI / 2;
    west.rotation.y = gateSwing;
    east.rotation.y = -gateSwing;
    barPivot.rotation.z = 1.42 * (1 - ease(E.KNOCK + .12, E.BAR, t));
    gardenCouch.visible = garden;
    for (const [gift] of gifts) gift.visible = garden && t < E.JUGGLE;

    peacock.mesh.visible = shot.id === 'gifts';
    if (peacock.mesh.visible) {
      const w = walkBird(t);
      peacock.mesh.position.set(w.x, 4, w.z);
      peacock.mesh.rotation.y = t < E.PEACOCK_STEPS ? -.47 : w.yaw + Math.PI;
      const display = ease(E.PEACOCK_FAN, E.PEACOCK_FAN + .46, t) * (1 - ease(E.PEACOCK_STEPS, E.PEACOCK_STEPS + .32, t));
      peacock.head.rotation.y = Math.sin(t * 2.5) * .15;
      const [left, right] = peacock.legs ?? [];
      if (left && right) { left.rotation.x = .72 * w.stride * Math.sin(w.phase); right.rotation.x = -left.rotation.x; }
      feathers.forEach((joint, i) => {
        joint.rotation.set(.6 - display * .83, 0, (i - 4) * (.07 + .21 * display));
        joint.position.z = -.011 * i;
      });
    }

    const juggling = shot.id === 'juggle';
    apples.forEach((apple, i) => {
      apple.visible = juggling && t < E.SPLASH + .13 + i * .09;
      if (!apple.visible) return;
      const p = ((t - E.JUGGLE) * .87 + i / 3) % 1;
      const fall = ease(E.SLIP + .31 + i * .11, E.SPLASH + .12 + i * .09, t);
      const h = 6.0 + 1.28 * 4 * p * (1 - p);
      apple.position.fromArray(place(58.5 + Math.cos(p * Math.PI) * .57, h - (h - 3.9) * fall, 3.21 + 2.2 * fall));
      apple.rotation.set(.3, -.52 + p * 1.8, p * 3.5 + i);
    });

    slime.mesh.visible = slimeHasEntered;
    if (slime.mesh.visible) {
      let x = hops[0][2], y = 4, pulse = 0;
      for (const [start, end, x0, x1, apex] of hops) {
        if (t < start) break;
        const k = clamp((t - start) / (end - start), 0, 1);
        x = T.MathUtils.lerp(x0, x1, k);
        y = 4 + 4 * apex * k * (1 - k);
        pulse = t > end ? Math.sin((t - end) * 21) * Math.max(0, 1 - (t - end) * 3.4) : -Math.sin(k * Math.PI) * .13;
      }
      const squash = 1 - .28 * pulse - .24 * (ease(E.SQUASH - .04, E.SQUASH + .12, t) * (1 - .55 * ease(E.SQUASH + .12, E.SQUASH + .62, t)));
      slime.mesh.position.fromArray(place(x, y, 2.1));
      slime.mesh.scale.set(slimeScale / Math.sqrt(squash), slimeScale * squash, slimeScale / Math.sqrt(squash));
    }

    waterDrop.count = 0;
    if (shot.id === 'slime' && t < E.SQUASH) {
      const age = t - S_.slime[0];
      const count = Math.floor(18 * (1 - clamp(age / 2.2, 0, 1)));
      for (let i = 0; i < count; i++) {
        const phase = (age * 2.8 + i * .271) % 1;
        const x = jester.position.x + Math.sin(i * 3.1 + .4) * (.26 + phase * .25);
        const z = jester.position.z + Math.cos(i * 2.4) * (.1 + phase * .43);
        const y = Math.max(4.045, jester.position.y + .1 + (i % 4) * .39 - phase ** 2 * 1.28);
        waterDrop.setMatrixAt(i, dropMatrix.makeTranslation(x, y, z));
      }
      waterDrop.count = count;
      waterDrop.instanceMatrix.needsUpdate = true;
    }
  }

  return { frame, seat, imperialThrone, gardenCouch, gate, west, east, slime };
}
