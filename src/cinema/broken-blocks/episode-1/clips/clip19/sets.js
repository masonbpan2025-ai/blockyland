import * as T from 'three';
import { beam, EMBLEMS, fire, flag, citadelRuins, throne } from '../../../../brokenSetsGemini4.js';
import { createMagicFx } from '../../../../cineMagicFx.js';
import * as K from '../common.js';

// Clip 19's place (VIII.1-VIII.4): the Citadel after the sack, at dawn. The city's own blocks broken by brokenSetsGemini4.js citadelRuins (built once as a second
// mesh, shown instead of the whole city), the Great Beacon's basin sinking to embers on the summit, the banners of the avenue (the episode's own flags, I-03)
// blackened and hanging still, magic-vfx's smoke columns and scars (cineMagicFx fire) in the city, and the blackened throne dragged out into the forum.
export const BASIN = [-81.5, 46.02, -81.5];
export const FLOOR = 4;
// a grey dawn: the sun low in the east behind smoke, a cold sky, a pale fog (the siege light of clips 15 and 16, turned to morning)
export const DAWN = { sun: [.82, .24, .2], sunColor: 0xf0d2b0, sunI: .95, exposure: 1.12, hemiSky: 0xaeb6c8, hemiGround: 0x6c6460, hemiI: 1.2,
  top: 0x7f869a, fog: 0x9b9ba3, glow: 0xd8a888, hills: 0x6c7488 };

export async function makeSets() {
  const { stage, layout, meshed } = await K.buildWorld({ places: ['citadel'], gameLand: true, merge: false, edit: st => { // a gate tower's top (y 20-28 over x -34..-14, z 78..98: quartz, a row of gold blocks, deepslate) stood alone in the haze, a bar floating in the sky in smoke, cheer and back: taken down
    for (let x = -36; x <= -12; x++) for (let z = 76; z <= 100; z++) for (let y = 20; y <= 40; y++) if (st.world.getVoxel(x, y, z)) st.world.getChunk(Math.floor(x / 16), Math.floor(z / 16))?.setVoxel((x % 16 + 16) % 16, y, (z % 16 + 16) % 16, 0);
  } });
  const { scene } = stage;
  const at = (x, y, z) => K.placeAt('citadel', [x, y, z], layout);
  const ruins = citadelRuins(scene, stage, meshed);
  ruins.userData.update(0, true); ruins.updateMatrixWorld(true);
  // the ruined ground under a point, to the block (a ray down onto the ruined chunks' own meshes, kept per block)
  const solid = []; ruins.traverse(o => { if (o.isMesh && o.geometry?.attributes?.position?.count > 2000) solid.push(o); });
  const ray = new T.Raycaster(), down = new T.Vector3(0, -1, 0), memo = new Map();
  const ground = (x, z) => {
    const cx = Math.floor(x), cz = Math.floor(z), key = cx * 4096 + cz;
    if (!memo.has(key)) { ray.set(new T.Vector3(cx + .5, 40, cz + .5), down); const hit = ray.intersectObjects(solid, false)[0]; memo.set(key, hit ? Math.round(hit.point.y * 2) / 2 : FLOOR); }
    return memo.get(key);
  };
  // the beacon's fire on the summit sinks to embers and its pillar thins and goes out (VIII.1)
  const basin = fire(scene, at(...BASIN), { size: 1.04, light: 14 });
  const pillar = beam(scene, at(...BASIN), { width: .7, height: 170, light: 14 });
  // the avenue's banners: the episode's flags, blackened and hanging still
  const flags = [];
  for (const z of [30, 42, 54, 66]) for (const x of [25.6, 33.4]) { const f = flag(scene, at(x, ground(x, z), z), '#4a2d28', EMBLEMS.citadel, 4.2 - (z % 3) * .5); f.rotation.y = x < 29 ? 0 : Math.PI; flags.push(f); }
  // the blackened throne, dragged out onto the forum
  const seat = throne(scene); seat.traverse(o => { if (o.material?.color) { o.material = o.material.clone(); o.material.color.multiplyScalar(.16); o.material.metalness = .1; } });
  seat.position.set(...at(29, ground(29, 5.5), 5.5)); seat.rotation.y = Math.PI;
  // magic-vfx: the columns of smoke that stand over the city as the clip opens (fire landed just before it), and the scars that stay
  const fx = createMagicFx(scene, { ground });
  [[12, 58], [46, 44], [20, 36], [38, 66], [8, 24], [40, 20]].forEach(([x, z], i) => fx.fire({ t: -.9 + .12 * i, at: at(x, ground(x, z), z), size: 5, show: 1, cast: .15 }));
  // the columns of smoke that stand over the burnt city (soft discs rising and widening: the ruins' own wisps, taller and darker, for the view from the summit)
  const disc = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const p = c.getContext('2d'), r = p.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.5, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); p.fillStyle = r; p.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const PUF = 10, puffs = [[10, 6, 56], [44, 6, 44], [22, 6, 16], [36, 6, 66], [30, 8, 0]].flatMap(([x, y, z], c) => Array.from({ length: PUF }, (_, i) => { const m = new T.Sprite(new T.SpriteMaterial({ map: disc, color: 0x4a4541, transparent: true, opacity: 0, depthWrite: false, fog: true })); scene.add(m); return { m, x, y, z, c, i }; }));
  const smoke = t => { for (const p of puffs) { const u = (t * .045 + p.i / PUF + p.c * .17) % 1; p.m.position.set(...at(p.x + Math.sin(p.i * 2.1 + p.c) * 1.2 + u * 14, p.y + u * 70, p.z + Math.cos(p.i * 1.7) * 1.2 - u * 5)); p.m.scale.setScalar(5 + u * 22); p.m.material.opacity = .34 * Math.min(1, u * 8) * (u > .55 ? Math.max(0, 1 - (u - .55) / .45) : 1); } };
  const look = K.gameLook(stage, { renderDistance: { citadel: 14, default: 10 }, sunDirection: () => new T.Vector3(...DAWN.sun).normalize() });
  let previous = null;
  function light(site, t) {
    const key = site === 'summit' ? 'peakDusk' : 'citadelAir';
    if (key !== previous) { previous = key; K.applyLight(stage, { ...DAWN, exposure: site === 'summit' ? 1.12 : 1.4 }, key); }
    const sink = T.MathUtils.smoothstep(t, .1, 2.9);
    basin.scale.setScalar(1 - .78 * sink); basin.userData.update(t, 1); const thin = Math.max(0, 1 - sink * 1.7); pillar.visible = thin > .03; pillar.scale.set(thin, 1, thin); pillar.userData.update(t, .93 * thin);
    ruins.userData.update(t, true); smoke(t);
    flags.forEach((f, i) => f.userData.update(t + i * .3, .1));
  }
  return { stage, scene, at, ground, light, look, ruins, basin, pillar, fx, flags, seat };
}
