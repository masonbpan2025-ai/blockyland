import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { buildGoldport, buildLuvale, buildJura, landPlan2, placeAt2, placeBox2, PLACES2, G0 } from '../../sets.js';
import * as K from '../common.js';
import { ambushPocket, GORGE_LIGHT } from '../clip07/sets.js';   // (round 02: the gorge as clip 7 leaves it: the ambush's pocket, and the gorge's sun)
import { blockTex } from '../../../../claudeStage.js';
import { dressHall } from '../clip09/sets.js';   // (B-23, 2026-12-14: the crowning is in clip 9's hall)

// Clip 8's places (I.7 the tea, and the dash): Jura's red-clay road (sets.js jura) by morning, as clip 7 left it; Luvale's highway at its verge (sets.js luvale) at the golden hour, the game's campfire with the
// game's cauldron over it (put into the world beside Jasper's party); Goldport's front gate and the sand road west of it (clip 6's, sets.js goldport) by night: episode 1's siege night (common.js siegeNight,
// the plain night of clip 4's plaza: the moon the key, the lanterns warm pools). Each place at its own offset in the one world, with its own game's land to its own horizon (as clips 6 and 7).
// Hand-made things (clips/INVENTIONS.md I8-1..): the decorated pot (the game's texture on a box, as clip 4's), the portcullis (a grid of iron bars in the gate), the gate's lantern lights.
export const F = 4;
const KEYS = { e2Gate: [-197, 4, 32], e2Highway: [34, 4, 4], e2Gorge: [44, 4, 5], e2Road: [80, 4, 2] };
for (const [k, focus] of Object.entries(KEYS)) K.SCENE_LIGHT[k] = { focus: k === 'e2Gate' ? K.placeAt('qi', focus) : placeAt2(k === 'e2Highway' || k === 'e2Road' ? 'luvale' : 'jura', focus), fogNear: k === 'e2Gate' ? 90 : k === 'e2Road' ? 80 : 140, fogFar: k === 'e2Gate' ? 420 : k === 'e2Road' ? 380 : 560, horizon: k === 'e2Gate' || k === 'e2Road' ? 0x2a3252 : 0xd8ecf8, shadow: 30 };
export const WEST = { x0: -262, x1: -177, z0: -34, z1: 98 };
export const MOON = [.5, .3, -.8];
export const GATE_NIGHT = { sun: MOON, sunColor: 0x9db2ee, sunI: .95, exposure: 1.3, hemiSky: 0x6a7db4, hemiGround: 0x4a4458, hemiI: .78, top: 0x0a1030, fog: 0x1e2440, glow: 0x20274a, hills: 0x161a30 };
export const FIRE = [40, 5];              // Luvale's campfire (block x, z); the cauldron stands on it at y 5
export const NIGHT_SKY = [.5, -.32, -.8];      // the game's sky is aimed by the height of the sun: below the horizon is its night (stars, moon); the light's own moon is MOON above
export const NIGHT_SHOTS = ['gallop', 'gate'], EVENING_SHOTS = ['ride', 'tea1', 'tea2', 'tea2B', 'camp', 'order', 'charge', 'rout', 'cup', 'crash', 'flee', 'rear'], HALL_SHOTS = ['hall', 'crown', 'kneel', 'hail'];   // (B-23: the crowning in the hall; Dryford is the tea camp's set)
export const POT = .42;
// Round B-24 (2026-12-14, the user on clip 11: "Why do we need the crops at all? ... maybe some crops on the side"): the wheat fields along Luvale's highway are grass in the whole camp set (the tea
// scenes too), as clip11/sets.js:29-32 has them; one strip of three rows is kept on the road's north side just east of the camp (x 44..62, z -9..-7), where the charge and the rout pass it
export const STRIP = (x, z) => x >= 44 && x <= 62 && z >= -9 && z <= -7;
// the sun flagged (B-24's glare: no white wash over a shot, ep1 clip 8, 2026-12-11): in the two shots that look west into the low sun over the camp, the game's sky and its shafts take the sun
// from the south-east, out of the picture; the light on the figures stays the evening's (LIGHT_II, from the west)
export const FLAG_SHOTS = ['camp', 'rout', 'crash'], FLAGGED_SUN = [.621, .259, .740];

export async function makeSets() {
  const edit = st => {
    buildGoldport(st); buildLuvale(st); buildJura(st); ambushPocket(st);
    { const [ax, , az] = K.placeAt('qi', [WEST.x0, 0, WEST.z0]), [bx, , bz] = K.placeAt('qi', [WEST.x1, 0, WEST.z1]); for (let cx = ax >> 4; cx <= bx >> 4; cx++) for (let cz = az >> 4; cz <= bz >> 4; cz++) st.world.getOrCreateChunk(cx, cz); }
    for (let x = WEST.x0; x <= WEST.x1; x++) for (let z = WEST.z0; z <= WEST.z1; z++) {
      const [wx, , wz] = K.placeAt('qi', [x, 0, z]);
      for (let y = 1; y <= 3; y++) st.put(wx, y, wz, y === 3 ? (z >= 30 && z <= 34 ? ((x * 7 + z * 13) % 5 < 2 ? B.COARSE_DIRT : B.GRAVEL) : (x * 7 + z * 13) % 10 < 9 ? B.SAND : B.SANDSTONE) : B.SAND);
    }
    { const [wx, , wz] = placeAt2('luvale', [FIRE[0], 0, FIRE[1]]); st.put(wx, F, wz, B.CAMPFIRE); st.put(wx, F + 1, wz, B.WATER_CAULDRON); }   // (the game's campfire, the game's cauldron on it)
    { const [LX, LZ] = PLACES2.luvale.offset, p = (x, y, z, id) => st.put(x + LX, y, z + LZ, id);   // (clip11/sets.js:29-32: the fields grass, but for the strip by the road)
      for (const [x0, x1] of [[4, 62], [72, 134], [146, 180]]) for (const [z0, z1] of [[7, 30], [-30, -7]]) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
        if (STRIP(x, z)) continue; p(x, G0, z, B.AIR); p(x, G0 - 1, z, B.GRASS);
      } }
    st.world.light?.relightAll?.();
  };
  const W = await K.buildWorld({ gameLand: true, merge: true, places: ['qi'], edit });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) {
    const [g, ...rest] = landPlan2(['goldport', 'luvale', 'jura']).places;
    const box = placeBox2('goldport', [WEST.x0, PLACES2.goldport.box[1], PLACES2.goldport.box[2], PLACES2.goldport.box[3]]); g.box = box; g.keep = [box];
    stage.landPlan.places.push(g, ...rest);
  }
  stage.groundPlane.material.color.set(0xd6c58e);
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  let sun = K.LIGHT_I.sun;
  let skyOf = null; K.gameLook(stage, { sunDirection: t => skyOf?.(t) ?? new T.Vector3(...sun).normalize() });   // (the pocket kit: a flash's sky from its pocket, sets.sky(pk.sky()))
  const atG = (x, y, z) => K.placeAt('qi', [x, y, z]);
  // ---- the gate's lanterns: two warm pools at the gate towers, declared to the night's look as its lamps
  const sources = [[-171, 8, 27.5], [-171, 8, 36.5], [-171, 4.5, 24], [-171, 4.5, 40]].map(p => ({ at: atG(...p), kind: 'lamp', color: '#ffb870', intensity: 14 }));
  const lamps = sources.map(s => { const l = new T.PointLight(0xffb060, 14, 12, 1.8); l.position.set(...s.at); scene.add(l); return l; });
  const night = K.siegeNight(stage, { key: 'e2Gate', moon: MOON, light: GATE_NIGHT, sources });
  // the camp's fire: a warm light over the cauldron (the game's campfire casts none of its own)
  const [fx, , fz] = placeAt2('luvale', [FIRE[0] + .5, 0, FIRE[1] + .5]), fire = new T.PointLight(0xff9a40, 14, 11, 1.6); fire.position.set(fx, F + 1.3, fz); scene.add(fire);
  // ---- the camp's flames and smoke (INVENTIONS I8-5): the game's fire block (its cross of two faces, fire.svg) under the cauldron, as clip 15's roofs burn; smoke and steam are rising squares of grey and white (the game's smoke particle is a
  // small square that grows and fades); each puff is a function of the film's time, so any frame draws the same on its own
  const fireTex = await blockTex('fire.svg'), cross = (() => { const a = new T.PlaneGeometry(1, 1).translate(0, .5, 0).toNonIndexed(), b = a.clone(); a.rotateY(Math.PI / 4); b.rotateY(-Math.PI / 4);
    const g = new T.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(k, new T.Float32BufferAttribute([...a.attributes[k].array, ...b.attributes[k].array], n)); return g; })();
  const fireMat = new T.MeshBasicMaterial({ map: fireTex, alphaTest: .3, side: T.DoubleSide, color: new T.Color(1.5, 1.35, 1.2) }), fireMatB = fireMat.clone();
  fireMatB.map = fireTex.clone(); fireMatB.map.repeat.set(-1, 1); fireMatB.map.offset.set(1, 0); fireMatB.map.needsUpdate = true;
  const camp = { group: new T.Group() }; scene.add(camp.group);
  const flames = [[0, 0, 1], [.28, .18, .8], [-.26, -.2, .85], [.1, -.3, .7]].map(([x, z, k]) => { const m = new T.Mesh(cross, fireMat); m.position.set(fx - .5 + .5 + x - .0, F + .42, fz + z); m.scale.setScalar(.95 * k); m.userData.sz = .95 * k; camp.group.add(m); return m; });
  const puffGeo = new T.BoxGeometry(1, 1, 1), frac = u => u - Math.floor(u);
  const puffs = (n, rgb, o) => { const mats = Array.from({ length: n }, () => new T.MeshBasicMaterial({ color: rgb, transparent: true, depthWrite: false, opacity: 0 })), ms = mats.map(m => { const q = new T.Mesh(puffGeo, m); q.frustumCulled = false; camp.group.add(q); return q; });
    return { ms, set(t, on, rate = 1, base, rise = 2.2, spread = .3, size = .35, lean = .35) { ms.forEach((q, i) => { const u = frac(t * .45 * rate + i / n), a = i * 2.399; q.visible = on; q.position.set(base.x + Math.cos(a) * spread * u + lean * u * u, base.y + rise * u, base.z + Math.sin(a) * spread * u); q.scale.setScalar(size * (.5 + 1.6 * u)); q.rotation.set(a, a * 1.3, 0); q.material.opacity = on ? .7 * (1 - u) * Math.min(1, u * 8) : 0; }); } }; };
  const smoke = puffs(18, new T.Color(.42, .42, .46)), steam = puffs(14, new T.Color(.96, .97, 1.0));
  camp.update = (t, { whistle = false, potAt = null } = {}) => {
    flames.forEach((m, i) => { const u = t * 8 + i * 1.7; m.scale.set(m.userData.sz * (1 + .1 * Math.sin(u * 2.9)), m.userData.sz * (1 + .14 * Math.sin(u * 2.1)), m.userData.sz); m.material = Math.floor(u) % 2 ? fireMatB : fireMat; });
    fire.intensity = 14 * (.88 + .12 * Math.sin(t * 17));
    smoke.set(t, true, whistle ? 1.9 : 1, new T.Vector3(fx, F + 2.1, fz), whistle ? 3.6 : 2.4, .35, whistle ? .55 : .42);        // (the campfire's smoke goes up past the cauldron's rim; it rises harder when the kettle whistles)
    steam.set(t, !!potAt && whistle, 2.4, potAt ?? new T.Vector3(), .5, .08, .2, 3.2);                                              // (the pot's steam jet, white and quick)
  };
  let key = null;
  const keyOf = name => (HALL_SHOTS.includes(name) ? 'e2Hall' : name === 'gallop' ? 'e2Road' : NIGHT_SHOTS.includes(name) ? 'e2Gate' : EVENING_SHOTS.includes(name) ? 'e2Highway' : 'e2Gorge');
  const light = (site, t, shot) => { const k = keyOf(shot); if (k !== key) { key = k; if (k === 'e2Hall') { sun = K.LIGHT_I.sun; K.applyLight(stage, K.LIGHT_I, k); } else if (k === 'e2Gate') { sun = NIGHT_SKY; night.apply(); } else if (k === 'e2Road') { sun = NIGHT_SKY; night.apply(GATE_NIGHT, 'e2Road'); } else if (k === 'e2Highway') { sun = K.LIGHT_II.sun; K.applyLight(stage, K.LIGHT_II, k); } else { sun = GORGE_LIGHT.sun; K.applyLight(stage, GORGE_LIGHT, k); } }
    lamps.forEach(l => { l.visible = k === 'e2Gate'; }); hallLights.forEach(l => { l.visible = k === 'e2Hall'; }); fire.visible = k === 'e2Highway'; camp.group.visible = k === 'e2Highway';
    if (k === 'e2Highway') sun = FLAG_SHOTS.includes(shot) ? FLAGGED_SUN : K.LIGHT_II.sun; };   // (the flagged sun: the sky's only; stage.sun stays LIGHT_II's)
  // ---- the decorated pot (clip 4's, INVENTIONS I4-1): the game's textures on a box, 0.42 m, in the prince's arms
  const load = async f => { const x = await new T.TextureLoader().loadAsync('/assets/blocks/' + f); x.magFilter = T.NearestFilter; x.minFilter = T.NearestFilter; x.colorSpace = T.SRGBColorSpace; return x; };
  const [top, side] = [await load('decorated_pot_top.png'), await load('terracotta.png')];
  const pot = new T.Group(); { const m = new T.Mesh(new T.BoxGeometry(POT, POT, POT), [side, side, top, top, side, side].map(map => new T.MeshStandardMaterial({ map, roughness: .8 }))); m.castShadow = m.receiveShadow = true; pot.add(m); } scene.add(pot);
  // ---- the portcullis (INVENTIONS I8-2): iron bars in the gate's opening (x -168..-166, z 29..35, from y 4), a grid of 12 bars and four rails, 6 m tall; raised, it goes up into the wall over the opening
  const iron = new T.MeshStandardMaterial({ color: 0x2c3036, metalness: .6, roughness: .55 }), grate = new T.Group();
  for (let i = 0; i < 12; i++) { const b = new T.Mesh(new T.BoxGeometry(.2, 6, .16), iron); b.position.set(0, 3, -3 + .25 + i * .5 + .0); b.castShadow = true; grate.add(b); }
  for (const y of [.4, 2.2, 4.0, 5.8]) { const r = new T.Mesh(new T.BoxGeometry(.24, .22, 6.1), iron); r.position.set(0, y, 0); r.castShadow = true; grate.add(r); }
  { const [gx, gy, gz] = atG(-166.5, 4, 32.5); grate.userData.base = new T.Vector3(gx, gy, gz); grate.position.copy(grate.userData.base); }
  scene.add(grate);
  // ---- the Gilded Throne Hall (B-23, the crowning, STORY I.8): clip 9's dressing (clip09/sets.js dressHall: clip 5's braziers, clip 3's throne) in this world's Goldport (buildGoldport above);
  // the morning's light through its high windows as clip 3 lights the hall by day (clip03/sets.js:27-33: LIGHT_I and the same window lamps, as it is)
  const hall = dressHall(scene, atG), winL = [];
  const win = (x, y, z, intensity, range) => { const l = new T.PointLight(0xfff0d8, intensity, range, 1.5); l.position.set(...atG(x, y, z)); scene.add(l); winL.push(l); };
  for (const x of [-4, 2, 8]) { win(x + 1, 13.4, 19.8, 38, 26); win(x + 1, 13.4, 44.2, 38, 26); }
  for (const z of [27.5, 36.5]) win(13.4, 12.8, z, 16, 20);
  const hallLights = [...hall.lights, ...winL];
  return { stage, scene, W, light, F, keyOf, sky: g => { skyOf = g; }, night, pot, grate, camp, fire, atG, hall, atL: (x, y, z) => placeAt2('luvale', [x, y, z]), atJ: (x, y, z) => placeAt2('jura', [x, y, z]) };
}
