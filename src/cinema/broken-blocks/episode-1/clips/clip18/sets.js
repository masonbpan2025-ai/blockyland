import * as T from 'three';
import { blockMaterial, blockTex } from '../../../../claudeStage.js';
import { makeSets as makeSummit, particles } from '../clip15/sets.js';
import { E as E15 } from '../clip15/timeline.js';
import * as K from '../common.js';

// Clip 18's place: clip 15's summit (the Great Beacon on its mountain, the burning Citadel far below), imported, not copied
// (clip15/sets.js makeSets: the game's terrain and look, the beacon's fire and pillar, the burning roofs), with the chain of
// beacon towers clip 16 lit (common.js relayChain). What is added is small: the bench (I-206, clip 5's), the ash at the beacon's
// foot, and the black the picture cuts to (VII.26).
export const FLOOR = 44, BENCH = { x: -79.55, z: -81.5, seat: FLOOR + .46 }, CENTRE = [-81.5, -81.5];
const BEACON_ON = E15.BEACON + 3; // (clip 15's light() is a function of its own clock: the beacon is lit, its pillar risen, from here on)

export async function makeSets() {
  const base = await makeSummit(), { stage, scene, at } = base;
  base.hideRam();
  const look = { get land() { const g = scene.getObjectByName('the game\'s terrain of citadel'); return g ? { groups: { citadel: g } } : null; } };
  const towers = [];
  await K.relayChain(stage, { look, onBuilt: list => towers.push(...list) });
  // the bench: clip 5's (INVENTIONS I-206): a spruce plank seat 0.42 x 1.5 m, 0.46 m high, on two spruce log legs, in the platform's east lane
  const planks = await blockTex('spruce_planks.png'), log = await blockTex('spruce_log.png');
  const bench = new T.Group(); scene.add(bench);
  { const seat = new T.Mesh(new T.BoxGeometry(.42, .07, 1.5), blockMaterial(planks)); seat.position.y = .43; seat.castShadow = seat.receiveShadow = true; bench.add(seat);
    for (const z of [-.62, .62]) { const leg = new T.Mesh(new T.BoxGeometry(.38, .4, .09), blockMaterial(log)); leg.position.set(0, .2, z); leg.castShadow = true; bench.add(leg); } }
  bench.position.set(...at(BENCH.x, FLOOR, BENCH.z)); bench.visible = false;
  // the ash at the beacon's foot (VII.27: "comes to rest in the ash at the foot of the beacon"): a dark grey scatter on the stone
  const ash = new T.Group(); scene.add(ash);
  { const m = new T.MeshStandardMaterial({ color: 0x3a3836, roughness: 1 }), rnd = k => { const x = Math.sin(k * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0; i < 46; i++) { const a = rnd(i) * 6.283, r = Math.sqrt(rnd(i + 90)) * 1.05, s = .08 + .22 * rnd(i + 40);
      const p = new T.Mesh(new T.BoxGeometry(s, .012 + .02 * rnd(i + 7), s * (.7 + .6 * rnd(i + 3))), m); p.position.set(Math.cos(a) * r, .01, Math.sin(a) * r); p.rotation.y = rnd(i + 11) * 3; p.receiveShadow = true; ash.add(p); } }
  ash.position.set(...at(-79.55, FLOOR, -81.45)); ash.visible = false;
  // the black (VII.26: "the picture goes black before it falls"): the lens inside a black sphere, high over the world, for one shot
  const dome = new T.Mesh(new T.SphereGeometry(50, 12, 8), new T.MeshBasicMaterial({ color: 0x000000, side: T.BackSide, fog: false, depthWrite: false })); dome.renderOrder = 999; dome.visible = false; scene.add(dome);
  const BLACK = new T.Vector3(...at(-82, 420, -82)); dome.position.copy(BLACK);
  const blinkFx = particles(scene);
  /** the top of the land at a column, in the place's own coordinates: the voxel world's (the beacon's mountain is the film's own blocks, the Citadel's keep) */
  const ground = (x, z) => { const [wx, , wz] = at(x, 0, z); return stage.world.getHighestSolidY(Math.floor(wx), Math.floor(wz)) + 1; };
  return { ...base, towers, bench, ash, dome, BLACK, blinkFx, ground,
    light(site, t) { base.light(site, t + BEACON_ON); for (const tw of towers) tw.flare.userData.update(t, 1); } };
}
