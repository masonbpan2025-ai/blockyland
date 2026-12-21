import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { blockMaterial, blockTex, texBox } from '../../../../claudeStage.js';
import { beam, fire, SITES } from '../../../../brokenSetsGemini4.js';
import * as K from '../common.js';
import { E } from './timeline.js';

export const PEAK = [-81.5, 46.02, -81.5];
export const DOOR = [-74.5, 33, -79.0];
export const ARRIVAL = [-73.95, -80.42];
export const APPROACH = [[0, -62.9, -67.5], [2.14, -68.45, -72.35], [3.56, -70.82, -78.15],
  [4.27, -70.91, -81.66], [5.65, ...ARRIVAL]];
const night = {
  sun: [.73, .43, .5], sunColor: 0x9fafe9, sunI: 1.2, hemiSky: 0x97a8df,
  hemiGround: 0x655e78, hemiI: .83, exposure: .91, top: 0x132046, fog: 0x323e60,
  glow: 0x455772, hills: 0x404e68,
};
const moon = new T.Vector3(-.61, -.23, -.76).normalize();
const relays = { jin: 2.5, yan: 48, qi: 92, chu: 222, qin: 267 };
const relayTimes = [17.05, 17.56, 18.20, 19.14, 20.23];
const foliage = new Set([B.SPRUCE_LOG, B.SPRUCE_LEAVES, B.SHORT_GRASS, B.TALL_GRASS, B.FERN, B.LARGE_FERN]);

function editSets(stage) {
  const qin = (x, y, z) => K.placeAt('qin', [x, y, z], stage.layout);
  for (let x = -87; x <= -81; x++) for (let z = -9; z <= -4; z++) {
    for (let y = 10; y <= 14; y++) stage.put(...qin(x, y, z), B.AIR);
  }
  for (let z = -8; z <= -6; z++) for (let y = 11; y <= 13; y++) stage.put(...qin(-80, y, z), B.AIR);
  // Clear the tread where the messenger rounds the keeper's house.
  for (let i = 1; i < APPROACH.length; i++) {
    const [, x0, z0] = APPROACH[i - 1], [, x1, z1] = APPROACH[i];
    for (let j = 0; j <= 30; j++) {
      const x = Math.floor(T.MathUtils.lerp(x0, x1, j / 30)), z = Math.floor(T.MathUtils.lerp(z0, z1, j / 30));
      const verge = i === 1 ? 5 : 3;
      for (let dx = 2 - verge; dx <= verge; dx++) for (let dz = -verge; dz <= verge - 2; dz++) {
        for (let y = 26; y < 45; y++) if (foliage.has(stage.world.getVoxel(x + dx, y, z + dz))) stage.put(x + dx, y, z + dz, B.AIR);
      }
    }
  }
  // A level step outside the hut gives both characters and the reverse camera clear ground.
  for (let x = -76; x <= -72; x++) for (let z = -83; z <= -80; z++) {
    stage.put(x, 32, z, B.STONE);
    for (let y = 33; y <= 40; y++) stage.put(x, y, z, B.AIR);
  }
  for (let x = -75; x <= -74; x++) for (let y = 33; y <= 35; y++) stage.put(x, y, -79, B.AIR);
}

export async function buildSets() {
  const { stage, layout } = await K.buildWorld({ places: ['citadel', 'qin'], gameLand: true, edit: editSets });
  const { scene } = stage;
  const pos = (name, x, y, z) => K.placeAt(name, [x, y, z], layout);
  const q = (x, y, z) => pos('qin', x, y, z);
  const textures = ['stone_bricks', 'iron_block', 'glass', 'spruce_planks', 'polished_blackstone_bricks', 'stripped_dark_oak_log'];
  const [stone, iron, glass, wood, black, dark] = await Promise.all(textures.map(async name => blockMaterial(await blockTex(name + '.png'))));
  const cube = (parent, sizes, xyz, mat) => texBox(parent, sizes, xyz, mat);
  const lamp = (at, color, intensity, distance) => {
    const p = new T.PointLight(color, intensity, distance, 2);
    p.position.set(...at); scene.add(p); return p;
  };

  const hutDoor = new T.Group(); hutDoor.position.set(-75, 33, -79.11); scene.add(hutDoor);
  cube(hutDoor, [.91, 2.08, .12], [.435, 1.04, .07], wood);
  for (const y of [.44, 1.56]) cube(hutDoor, [.92, .14, .15], [.435, y, .07], dark);
  cube(hutDoor, [.095, .12, .17], [.76, .93, -.015], iron);
  const doorwayFill = lamp([-74.15, 34.8, -80.57], 0xe7c7aa, 3, 6);
  const torchLight = lamp(DOOR, 0xffaa55, 0, 12);
  const lanternLight = lamp(DOOR, 0xffc17f, 0, 8);
  const brazier = fire(scene, PEAK, { size: .80, light: 13 });
  const pillar = beam(scene, [PEAK[0], PEAK[1] + .43, PEAK[2]], { height: 195, width: .58, light: 4 });
  for (const part of pillar.children) if (part.geometry?.type === 'SphereGeometry') part.visible = false;

  const table = new T.Group(); table.position.set(...q(-84.42, 10, -6.70)); scene.add(table);
  cube(table, [2.25, .16, 1.23], [0, .92, 0], dark);
  for (const x of [-.91, .91]) for (const z of [-.46, .46]) cube(table, [.13, .92, .13], [x, .45, z], black);
  const map = new T.Group(); map.position.set(-.20, 1.012, -.02); map.rotation.y = -.10; table.add(map);
  const paper = new T.MeshStandardMaterial({ color: 0xa98a58, roughness: 1 });
  const ink = new T.MeshStandardMaterial({ color: 0x594043, roughness: 1 });
  cube(map, [1.38, .018, .83], [0, 0, 0], paper);
  for (const [x, z, w, d] of [[-.36, -.18, .39, .08], [-.24, -.07, .08, .25], [.15, .04, .70, .05], [.28, -.14, .07, .38], [.39, .23, .35, .055]]) {
    cube(map, [w, .007, d], [x, .013, z], ink);
  }
  for (const [x, z] of [[-.51, -.18], [.53, .23], [.29, -.28]]) cube(map, [.065, .065, .065], [x, .042, z], iron);
  const window = lamp(q(-81.26, 11.95, -7.78), 0xffe9be, 0, 12);
  lamp(q(-85.72, 12.25, -7.94), 0xff7d3b, 8, 10);
  const alarm = new T.Group(); alarm.position.set(...q(-90.1, 4, -.9)); scene.add(alarm);
  cube(alarm, [.17, 2.13, .18], [-.57, 1.05, 0], dark);
  cube(alarm, [.17, 2.13, .18], [.57, 1.05, 0], dark);
  cube(alarm, [1.32, .17, .20], [0, 2.08, 0], dark);
  for (const x of [-.38, .38]) cube(alarm, [.035, .59, .035], [x, 1.76, 0], iron);
  const bar = new T.Group(); bar.position.y = 1.49; alarm.add(bar);
  cube(bar, [.97, .15, .14], [0, 0, 0], iron);
  const qinFire = [q(-90.5, 4, 5.1), q(-81.15, 4.5, -1.95), q(-75.5, 4.4, 8.65)]
    .map(at => fire(scene, at, { size: 1.45, light: 24 }));
  lamp(q(-80.7, 7.4, 13.9), 0xffa557, 27, 19);
  lamp(q(-98, 6.75, 5.25), 0xd94717, 22, 14);
  const qinBeam = beam(scene, q(SITES.qin.tower[0] + .5, 21, SITES.qin.tower[1] - 2.5), { height: 140, width: .72, far: true });

  const look = K.gameLook(stage, { renderDistance: { citadel: 16, qin: 10, default: 12 }, sunDirection: () => moon });
  let towers = [];
  const landForShots = stage.onShots;
  stage.onShots = context => {
    landForShots?.(context);
    if (towers.length) return;
    const land = look.land?.groups.citadel;
    land?.updateMatrixWorld(true);
    const probe = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 220);
    for (const [realm, bearing] of Object.entries(relays)) [50, 82, 118, 158, 205].forEach((r, k) => {
      const a = T.MathUtils.degToRad(bearing), off = (k % 2 ? 1 : -1) * (10 + ((k * 13 + bearing) % 4) * 5);
      const x = -82 + Math.sin(a) * r + Math.cos(a) * off, z = -82 - Math.cos(a) * r + Math.sin(a) * off;
      const y = floorAt(stage, x, z, 4);
      probe.ray.origin.set(x, 150, z);
      const landY = land ? probe.intersectObject(land, true)[0]?.point.y : null;
      const base = Math.max(y, landY ?? 3), s = 2 * (1 - .04 * k);
      const g = new T.Group(); g.position.set(x, base, z); scene.add(g);
      cube(g, [2.7 * s, 6, 2.7 * s], [0, -2, 0], stone);
      cube(g, [2.6 * s, 4.6 * s, 2.6 * s], [0, 2.3 * s, 0], stone);
      cube(g, [3.2 * s, .5 * s, 3.2 * s], [0, 4.85 * s, 0], stone);
      cube(g, [1.9 * s, .5 * s, 1.9 * s], [0, 5.35 * s, 0], iron);
      cube(g, [s, s, s], [0, 6.1 * s, 0], glass);
      const flare = beam(scene, [x, base + 6.4 * s, z], { width: .26 + (5 - k) * .055, height: 118 + (5 - k) * 10, far: true });
      for (const part of flare.children) if (part.geometry?.type === 'SphereGeometry') part.visible = false;
      towers.push({ flare, at: relayTimes[k] + ({ jin: 0, yan: .10, qi: .19, chu: .06, qin: .03 })[realm] });
    });
  };
  const smooth = (a, b, t) => T.MathUtils.smoothstep(t, a, b);
  let lastLocation;
  function light(location, t) {
    if (lastLocation !== location) {
      K.applyLight(stage, night, location === 'qin' ? 'qin' : 'peak');
      lastLocation = location;
    }
    hutDoor.rotation.y = smooth(6.00, 6.42, t) * 1.8;
    doorwayFill.intensity = 3 * (1 - smooth(13.78, 14.12, t));
    window.intensity = 5 + 31 * smooth(23.24, 23.78, t);
    bar.rotation.z = t < E.ALARM ? 0 : .13 * Math.exp(-(t - E.ALARM) * 2.8) * Math.sin((t - E.ALARM) * 33);
    const flare = smooth(E.IGNITE, E.IGNITE + .48, t);
    brazier.userData.update(t, flare); pillar.userData.update(t, smooth(16.76, 17.32, t));
    for (const tower of towers) tower.flare.userData.update(t, smooth(tower.at, tower.at + .56, t));
    qinBeam.userData.update(t, smooth(22.35, 23.5, t));
    for (const flames of qinFire) flames.userData.update(t, t >= 23.16 ? .87 : 0);
  }
  return { stage, scene, q, light, torchLight, lanternLight };
}

export function floorAt(stage, x, z, fallback = 32) {
  const y = stage.world.getHighestSolidY(Math.floor(x), Math.floor(z));
  return y > 2 ? y + 1 : fallback;
}
