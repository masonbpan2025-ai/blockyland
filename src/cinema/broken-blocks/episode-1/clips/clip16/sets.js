import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { WeatherManager } from '../../../../../weather.js';
import { blockMaterial, blockTex, texBox } from '../../../../claudeStage.js';
import { beam, bed, brazier, EMBLEMS, fire, flag, nightStand } from '../../../../brokenSetsGemini4.js';
import * as K from '../common.js';
import { buildGate } from './gate.js';

// Clip 16's world: the five realms and the Citadel in one world (clip 11's), each place in its own coordinates.
export const BASIN = [-81.5, 46.02, -81.5]; // the Great Beacon's fire (the place 'citadel')
export const WALK = 14, PLAIN = 4;
export const ROOF_FIRES = [[0, 16.2, 62, 1.23], [16, 17.2, 63, 1.31], [18.0, 16.4, 63.5, 1.0]]; // (clip 15's three, burning)
// the lords' marks [x, y, z] and the bearing (degrees from north) of the beacon from each (CONTINUITY §3.0)
export const MARKS = {
  qin: { at: [-73.5, 14, -6.5] }, qi: { at: [93.55, 5.09, 78.5] }, yan: { at: [100.5, 12, -62.4] },
  jin: { at: [10.6, 4, -69.9] }, chu: { at: [-79.5, 6, 42.6] },
};
export const BED = [93.0, 4.54, 78.5];          // the bed's middle, its head east (W-41: it faces the west doorway)
export const CUP_BLOCK = [-79, 6, 42];          // Vira's little table: one block, its top 1 m up (as the arm test's table)
export const NIGHT = { sun: [.72, .48, .42], sunColor: 0xa6b4ed, sunI: 1.28, hemiSky: 0xb0bfdc, hemiGround: 0x73646a, hemiI: .89, exposure: .95,
  top: 0x172747, glow: 0x51566b, fog: 0x333b56, hills: 0x405066 };
const SIEGE = { sun: [.58, .38, -.68], sunColor: 0xaab8ea, sunI: 1.15, exposure: 1.22, hemiSky: 0x9baed9, hemiGround: 0x74636a, hemiI: 1.12,
  top: 0x1c2446, fog: 0x3a2c36, glow: 0x9a5038, hills: 0x30344e };
const realmMoon = new T.Vector3(-.63, -.22, -.74).normalize(), siegeMoon = new T.Vector3(.58, -.18, -.78).normalize();

function edit(stage) {
  const put = (realm, x, y, z, block) => stage.put(...K.placeAt(realm, [x, y, z], stage.layout), block);
  put('qin', -72, 15, -4, B.LANTERN);                                     // a lantern on a merlon of Ignis's wall (the game's)
  for (let x = 96; x <= 104; x++) put('yan', x, 11, -63, B.PACKED_ICE);   // Yan's walk a row wider (as clip 10 widened it)
  put('chu', ...CUP_BLOCK, B.SPRUCE_PLANKS);                              // Vira's little table
  const PLANTS = new Set([B.POPPY, B.DANDELION, B.SHORT_GRASS, B.TALL_GRASS, B.CORNFLOWER, B.OXEYE_DAISY, B.AZURE_BLUET].filter(Boolean)); // (round 02: the road the ram is run along, its plants trodden flat: solids found a pusher's feet in a poppy)
  for (let x = 26; x <= 33; x++) for (let z = 80; z <= 93; z++) { const p = K.placeAt('citadel', [x, 4, z], stage.layout); if (PLANTS.has(stage.world.getVoxel(...p))) stage.put(...p, B.AIR); }
  for (const [x0, x1] of [[-17, 19], [25, 33]]) for (let x = x0; x <= x1; x++) for (let z = 76; z <= 77; z++) { // (clip 15's: the walk clear and flat)
    put('citadel', x, 13, z, B.STONE_BRICKS);
    for (let y = 14; y <= 16; y++) put('citadel', x, y, z, B.AIR);
  }
}

/** The ram (clip 15's, I-row there): a trunk of dark oak capped with blackstone, roofed with planks, on four wheels. */
async function buildRam(scene) {
  const [log, roof, iron] = await Promise.all(['dark_oak_log', 'oak_planks', 'blackstone'].map(async key => blockMaterial(await blockTex(key + '.png'))));
  const frame = new T.Group(), trunk = new T.Group();
  scene.add(frame); frame.add(trunk); frame.name = 'batteringRam';
  texBox(trunk, [.68, .68, 5.4], [0, 1.45, 0], log);
  texBox(trunk, [.86, .86, .95], [0, 1.45, -2.95], iron);
  for (const side of [-1, 1]) {
    texBox(frame, [.24, .24, 4.6], [1.25 * side, 3.05, 0], log);
    texBox(frame, [1.9, .18, 5.4 - (side > 0 ? .04 : 0)], [.78 * side, 3.35, 0], roof).rotation.z = -.48 * side; // (2026-12-11: the right plank 4 cm shorter: the two planks' end faces shared a plane at the ridge, FLICKER)
    for (const z of [-2, 2]) texBox(frame, [.28, 2.75, .28], [1.25 * side, 1.75, z], log);
  }
  const wheels = [-1.9, 1.9].flatMap(z => [-1.38, 1.38].map(x => {
    const pivot = new T.Group(); pivot.position.set(x, .62, z); frame.add(pivot);
    const wheel = new T.Mesh(new T.CylinderGeometry(.62, .62, .24, 12), log);
    wheel.rotation.z = Math.PI / 2; wheel.castShadow = true; pivot.add(wheel);
    return pivot;
  }));
  const torches = [-1, 1].map(side => { const fl = fire(scene, [0, 0, 0], { size: .32, light: 0 }); scene.remove(fl); frame.add(fl); fl.position.set(1.25 * side, 3.25, -2.0); return fl; });
  const glow = new T.PointLight(0xffa05a, 22, 14, 2); glow.position.set(0, 3.6, -1.2); frame.add(glow);
  return { frame, wheels, torches };
}

export async function makeSets() {
  const { stage, layout } = await K.buildWorld({ places: ['jin', 'qin', 'chu', 'qi', 'yan', 'citadel'], edit, gameLand: true });
  const { scene } = stage;
  const at = (realm, x, y, z) => K.placeAt(realm, [x, y, z], layout);
  const lamps = [], point = (realm, pos, color, intensity, reach) => { const l = new T.PointLight(color, intensity, reach, 2); l.position.set(...at(realm, ...pos)); scene.add(l); lamps.push({ realm, l }); return l; };

  // ---- the far light: from each realm the beacon is a thin pillar on the horizon at its true bearing (CONTINUITY §3.0):
  // the episode's beam() 560 m from the lord toward it, its height and its foot's rise scaled by 560 / the true distance,
  // its core held to about 3 pixels (1.1 m at 560 m) so that it reads
  // (round 02: from the realms the beams are drawn four times their height, to the sky as the game's beacon beam is, so that they clear the
  // land and the trees between: from Jin's yard the true 170 m stood under the trees' line)
  // (round 04, M10, the lead's decision within B-47: the Great Beacon clearly the great one, wider and brighter; the relays thinner and dimmer)
  const tone = (b, k) => { for (const m of b.children) if (m.material && m.geometry?.type !== 'SphereGeometry') m.material.opacity = Math.min(1, m.material.opacity * k); return b; };
  const great = b => { for (const m of b.children) if (m.material && m.geometry?.type !== 'SphereGeometry') m.material.color.multiplyScalar(1.35); return tone(b, 1.8); };
  const SKY = 4, beacon = at('citadel', ...BASIN), far = {};
  for (const [realm, { at: m }] of Object.entries(MARKS)) {
    const w = at(realm, ...m), dx = beacon[0] - w[0], dz = beacon[2] - w[2], D = Math.hypot(dx, dz), s = 560 / D;
    const b = beam(scene, [w[0] + dx * s, w[1] + 1.6 + (beacon[1] - w[1] - 1.6) * s, w[2] + dz * s], { width: 2.4, height: 170 * s * SKY, far: true }); great(b);
    for (const part of b.children) if (part.geometry?.type === 'SphereGeometry') part.visible = false;
    far[realm] = { beam: b, bearing: (Math.atan2(dx, -dz) * 180 / Math.PI + 360) % 360, dist: D };
  }

  // ---- Qin: the lantern on the merlon, the lava's glow below the wall
  point('qin', [-72, 15.6, -4.6], 0xffb070, 14, 12);
  point('qin', [-72.5, 5.1, -4.7], 0xff9a42, 24, 16);
  // ---- Qi: the bed turned head east, toward the open west doorway; a candle at its head
  const bedFrame = K.clearBedQuilt(bed(scene)); bedFrame.position.set(...at('qi', ...BED)); bedFrame.rotation.y = -Math.PI / 2;
  const oak = blockMaterial(await blockTex('dark_oak_planks.png'));
  for (const x of [-.92, .92]) for (const z of [-1.44, 1.44]) texBox(bedFrame, [.21, .54, .23], [x, -.27, z], oak);
  const quilt = bedFrame.userData.quilt; quilt.position.set(0, .5, 1.0); // (turned down off his chest: the hands go over his head, not through it)
  const candle = nightStand(scene, at('qi', 94.3, 4, 76.45));
  point('qi', [90.0, 6.73, 80.35], 0xffcf98, 9, 10);
  point('qi', [94.3, 5.6, 77.2], 0xffc488, 7, 6);
  // ---- Yan: the game's own snowfall (src/weather.js WeatherManager: its points and its flake shader), the flakes moved
  // by the film's time with the game's law (falling 1.8 + 0.15 (i % 7) m/s, swaying sin(0.7 t + i) * 0.45 m/s)
  let snow = null;
  try {
    const wm = new WeatherManager(new T.Scene(), null), mesh = wm.snowMesh; mesh.removeFromParent(); scene.add(mesh);
    mesh.material.uniforms.opacity.value = .85; mesh.position.set(...at('yan', ...MARKS.yan.at)); mesh.visible = false;
    const n = 900, pos = mesh.geometry.attributes.position, R = 16, H = 14, rnd = i => { const x = Math.sin(i * 91.7 + 13.1) * 43758.5; return x - Math.floor(x); };
    const seeds = Array.from({ length: n }, (_, i) => [(rnd(i) - .5) * 2 * R, rnd(i + 7e3) * H, (rnd(i + 3e4) - .5) * 2 * R]);
    snow = { mesh, update(t) { seeds.forEach(([x, y, z], i) => { const fall = 1.8 + (i % 7) * .15, yy = ((y - fall * t) % H + H) % H - H * .35, sway = -.45 / .7 * Math.cos(.7 * t + i);
      pos.setXYZ(i, x + sway, yy, z); }); mesh.geometry.setDrawRange(0, n); pos.needsUpdate = true; } };
  } catch (e) { console.warn('clip16: the game snow could not be built', e); }
  point('yan', [95.9, 14.5, -59.6], 0xcbddff, 13, 12);
  point('yan', [102.2, 14.7, -60.2], 0xb7d6f9, 11, 14);
  // ---- Jin: the two braziers by the gate (clips 10-11)
  const braziers = [[6, 4, -67.72], [14.56, 4, -67.65]].map(p => brazier(scene, at('jin', ...p), .62));
  point('jin', [7.1, 6.9, -67.75], 0xffb76a, 19, 13); point('jin', [13.65, 7.35, -68.58], 0xffb66c, 18, 13); point('jin', [10.26, 7.55, -72.5], 0xffd39e, 10, 12);
  // ---- Chu: the swamp's lanterns (clip 10's), the cup on the little table
  point('chu', [-77.5, 8.5, 41.2], 0x9be3c8, 12, 12); point('chu', [-78.1, 7.25, 45.7], 0xffc78a, 8, 10); point('chu', [-80.6, 7.6, 43.9], 0xffc78a, 6, 7);

  // ---- the Citadel: clip 15's siege at the gate, the beacon on its mountain behind the city
  flag(scene, at('citadel', 25.4, WALK, 76.5), '#b82424', EMBLEMS.citadel, 4.2);
  point('citadel', [24.6, 6.7, 75.2], 0xffab68, 61, 23); point('citadel', [33.8, 6.7, 74.8], 0xffa973, 54, 23); point('citadel', [28.5, 6.3, 85.5], 0xffb87e, 34, 21);
  for (const x of [-12, -2, 8, 16]) point('citadel', [x, 16.4, 75.6], 0xffb276, 26, 16);
  const roofFires = ROOF_FIRES.map(([x, y, z, size]) => fire(scene, at('citadel', x, y, z), { size, light: 0 }));
  // (round 02, the lead's continuity item: clip 15 round 06 leaves 20 more roofs burning from its fire-arrow volleys, I-247; the same roofs, the same
  // fire: K.burningRoofs, clip 15's rule. A light on every second roof, a third brighter, for the frame rate: clip 16 already has its own lights)
  const roofs = await K.burningRoofs(stage, (x, y, z) => at('citadel', x, y, z), { roofFires: ROOF_FIRES, lightEvery: 2 });
  point('citadel', [9, 19, 63], 0xff8a3c, 90, 40);
  const basin = fire(scene, at('citadel', ...BASIN), { size: 1.04, light: 18 });
  const pillar = great(beam(scene, at('citadel', ...BASIN), { width: 2.6, height: 190, light: 26 }));
  for (const part of pillar.children) if (part.geometry?.type === 'SphereGeometry') part.visible = false;
  const ram = await buildRam(scene);
  const gate = await buildGate(scene, (x, y, z) => at('citadel', x, y, z));

  let lastSite = null;
  const look = K.gameLook(stage, { renderDistance: { citadel: 12, default: 9 }, sunDirection: () => (lastSite === 'citadel' ? siegeMoon : realmMoon) });
  // ---- the chain of beacon towers, lit with the Great Beacon (round 02, the user's B-47; clip 9's relays: K.relayChain, the same places and
  // sizes). At the Citadel the towers themselves. From each realm their flares stand beside the far light at their true bearings from the
  // lord, set out with it (the same 560 m scale: their heights and rises scaled as its are), each at least half its width so it reads.
  const chain = { towers: [], realm: {} };
  await K.relayChain(stage, { look, onBuilt: towers => {
    chain.towers = towers;
    for (const tw of towers) { tw.flare.scale.set(.55, 1, .55); tone(tw.flare, .5); } // (round 04, M10: thinner and dimmer than the Great Beacon)
    for (const [realm, { at: m }] of Object.entries(MARKS)) {
      const w = at(realm, ...m), e = [w[0], w[1] + 1.6, w[2]], s = 560 / far[realm].dist;
      chain.realm[realm] = towers.map(p => {
        const b = beam(scene, [e[0] + (p.x - e[0]) * s, e[1] + (p.top - e[1]) * s, e[2] + (p.z - e[2]) * s], { width: Math.max(.3, p.width * .55), height: p.height * s * SKY, far: true }); tone(b, .5);
        for (const part of b.children) if (part.geometry?.type === 'SphereGeometry') part.visible = false;
        return b;
      });
    }
  } });
  function light(site, t) {
    // (round 04b, the lead: the Citadel's night is clip 15's, common.js SIEGE_NIGHT, so the two clips share one night; the realms keep theirs)
    if (site !== lastSite) { lastSite = site; K.applyLight(stage, site === 'citadel' ? K.SIEGE_NIGHT : NIGHT, site === 'citadel' ? 'avenue' : site); }
    for (const [realm, f] of Object.entries(far)) f.beam.userData.update(t, realm === site ? 1 : 0);
    candle.userData.flame.userData.update(t, site === 'qi' ? .85 : 0);
    braziers.forEach(b => b.userData.fire?.userData.update(t, site === 'jin' ? 1 : 0));
    if (snow) { snow.mesh.visible = site === 'yan'; if (snow.mesh.visible) snow.update(t); }
    const cit = site === 'citadel';
    roofFires.forEach(g => { g.visible = cit; if (cit) g.userData.update(t, 1); });
    roofs.update(t, cit);
    basin.userData.update(t, cit ? 1 : 0); pillar.userData.update(t, cit ? .93 : 0);
    for (const tw of chain.towers) tw.flare.userData.update(t, cit ? 1 : 0);
    for (const [realm, list] of Object.entries(chain.realm)) for (const b of list) b.userData.update(t, realm === site ? 1 : 0);
    ram.torches.forEach(f => f.userData.update?.(t, cit ? 1 : 0));
  }
  /** the ram on its wheels with its middle at z (place coordinates); the wheels turn with the way it has rolled */
  function ramAt(z) {
    ram.frame.visible = true; ram.frame.position.set(...at('citadel', 29.5, PLAIN, z)); ram.frame.rotation.y = 0;
    ram.wheels.forEach(w => { w.rotation.x = -(88.7 - z) / .62; });
  }
  /** The Citadel's real lights, for the look's sources (K.siegeNight; rig.practical's data, scaled as clip 15 declares its own): the gate's
   *  torches and the lamps on the wall, the roofs' glow, each burning roof that carries a light, the Great Beacon, the ram's lamp at the gate */
  function sources() {
    const hex = l => '#' + l.color.getHexString(), out = lamps.filter(p => p.realm === 'citadel').map(({ l }) => ({ at: l.position.toArray(), kind: 'fire', color: hex(l), intensity: Math.min(6, l.intensity / 10) }));
    for (const s of roofs.sites ?? []) if (s.l) out.push({ at: s.l.position.toArray(), kind: 'fire', color: '#ff8a3c', intensity: 6 });
    out.push({ at: at('citadel', BASIN[0], BASIN[1] + .6, BASIN[2]), kind: 'fire', color: '#ffc070', intensity: 1.5 });
    out.push({ at: at('citadel', 29.5, PLAIN + 3.6, 80.6), kind: 'fire', color: '#ffa05a', intensity: 2.5 }); // (the ram's lamp where it meets the oak)
    return out;
  }
  return { stage, scene, at, light, sources, far, chain, roofs, gate, ramAt, hideRam() { ram.frame.visible = false; }, bedFrame, MARKS };
}
