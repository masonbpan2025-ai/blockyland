import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { blockMaterial, blockTex, texBox } from '../../../../claudeStage.js';
import { beam, brazier, EMBLEMS, fire, flag, gateLeaves } from '../../../../brokenSetsGemini4.js';
import * as K from '../common.js';
import { E } from './timeline.js';

// The Hallowed Citadel's south wall, its plain and its gatehouse, and the summit of the Great Beacon, in the place
// 'citadel''s own coordinates (CONTEXT 3.3-3.7; clip 16, which follows, has the same marks): the walk's floor y 14
// (x -17..19 and 25..33, z 76..78), merlons on z 78 at even x, the moat z 80-82, the plain y 4 from z 83.
export const WALK = 14, PLAIN = 4;
export const BASIN = [-81.5, 46.02, -81.5];
export const BRAZIER = [32.6, 14, 76.5];
// the roofs the fire arrows strike: clip 16's three fires, where they are burning when it opens
export const ROOF_FIRES = [[0, 16.2, 62, 1.23], [16, 17.2, 63, 1.31], [18.0, 16.4, 63.5, 1.0]];
// (round 06: a flame that gives no light carries no PointLight: fire()'s own at intensity 0 still cost every lit pixel of the scene)
export const unlit = g => { for (const c of [...g.children]) if (c.isLight) g.remove(c); return g; };
const BLOCK_NAME = Object.fromEntries(Object.entries(B).map(([k, v]) => [v, k]));
const moon = new T.Vector3(.58, -.18, -.78).normalize();
// clip 16's siege light (its night, the moon behind smoke, a fire-lit haze), opened a little for the night rule (N-12)
const siege = { sun: [.58, .38, -.68], sunColor: 0xaab8ea, sunI: 1.15, exposure: 1.22, hemiSky: 0x9baed9, hemiGround: 0x74636a, hemiI: 1.12,
  top: 0x1c2446, fog: 0x3a2c36, glow: 0x9a5038, hills: 0x30344e };
const summit = { ...siege, sunI: 1.25, exposure: 1.28, fog: 0x3a3646, glow: 0x6a4a5a };
// (round 08, B-53, the critic's F6: the citadel's night is common.js SIEGE_NIGHT, the siege light opened for the night rule (a frame's mean 0.16 at
// the least: bells 0.16, ram 0.13, rain 0.12, roofs 0.10 measured), under cinematic-look's natural with its sources declared (clip15.js, K.siegeNight))
const citadelNight = K.SIEGE_NIGHT;
const paint = color => new T.MeshStandardMaterial({ color, roughness: .86 });
const ease = (a, b, t) => T.MathUtils.smoothstep(t, a, b);

function edit(stage) {
  // (as clip 16: the walk clear and flat over the gate and along the south wall)
  const put = (x, y, z, voxel) => stage.put(...K.placeAt('citadel', [x, y, z], stage.layout), voxel);
  for (const [x0, x1] of [[-17, 19], [25, 33]]) for (let x = x0; x <= x1; x++) for (let z = 76; z <= 77; z++) {
    put(x, 13, z, B.STONE_BRICKS);
    for (let y = 14; y <= 16; y++) put(x, y, z, B.AIR);
  }
}

// the ram (VII.6; as clip 16 has it at the gate): a trunk of dark oak capped with blackstone, roofed with planks, on four wheels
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
  // two torches lashed to its front posts: the light the plain has round it at night (fire(): the episode's flame)
  const torches = [-1, 1].map(side => { const fl = unlit(fire(scene, [0, 0, 0], { size: .32, light: 0 })); scene.remove(fl); frame.add(fl); fl.position.set(1.25 * side, 3.25, -2.0); return fl; });
  const glow = new T.PointLight(0xffa05a, 22, 14, 2); glow.position.set(0, 3.6, -1.2); frame.add(glow);
  return { frame, wheels, torches };
}

/** The game's enderman teleport particles (src/entities.js spawnEndermanParticles: 20 boxes of 8 cm, five purples,
 *  spread 0.9 x 1.5 x 0.9, thrown 0.5-2 m/s up, 0.8-1.4 s, fading), made a function of the film's time (seeded), and
 *  the same boxes in water's colours for a splash. */
export function particles(scene, { colors = [0x9333ea, 0xa855f7, 0xc084fc, 0xd946ef, 0xec4899], n = 20, size = .08, up = [.5, 2], spread = [.9, 1.5, .9], speed = 1.2, gravity = 0 } = {}) {
  const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const pool = [];
  return function update(list, t) {
    let k = 0;
    for (const [j, b] of list.entries()) {
      const u = t - b.t0;
      for (let i = 0; i < n; i++, k++) {
        if (!pool[k]) { const m = new T.Mesh(new T.BoxGeometry(size, size, size), new T.MeshBasicMaterial({ color: colors[i % colors.length], transparent: true, opacity: .9, fog: false })); m.visible = false; scene.add(m); pool[k] = m; }
        const m = pool[k], s = j * 97 + i * 13 + 1, life = .8 + .6 * rnd(s + 5);
        m.visible = u >= 0 && u < life;
        if (!m.visible) continue;
        m.position.set(b.at.x + (rnd(s) - .5) * spread[0] + (rnd(s + 1) - .5) * speed * u, b.at.y + (rnd(s + 2) - .5) * spread[1] + (up[0] + (up[1] - up[0]) * rnd(s + 3)) * u - gravity * u * u / 2,
          b.at.z + (rnd(s + 4) - .5) * spread[2] + (rnd(s + 6) - .5) * speed * u);
        m.material.opacity = .9 * (1 - u / life);
      }
    }
    for (; k < pool.length; k++) pool[k].visible = false;
  };
}

export async function makeSets() {
  const { stage, layout } = await K.buildWorld({ places: ['citadel'], gameLand: true, edit });
  const { scene } = stage;
  const at = (x, y, z) => K.placeAt('citadel', [x, y, z], layout);
  const point = (xyz, color, intensity, reach) => { const l = new T.PointLight(color, intensity, reach, 2); l.position.set(...at(...xyz)); scene.add(l); return l; };
  flag(scene, at(25.4, WALK, 76.5), '#b82424', EMBLEMS.citadel, 4.2);
  // the torches of the walls and the gate (clip 16's), and the walk's own along the south wall
  point([24.6, 6.7, 75.2], 0xffab68, 61, 23); point([33.8, 6.7, 74.8], 0xffa973, 54, 23); point([28.5, 6.3, 85.5], 0xffb87e, 34, 21);
  for (const x of [-12, -2, 8, 16]) point([x, 16.4, 75.6], 0xffb276, 26, 16);
  // the roofs: clip 16's three fires, each caught where the fire arrows stand (the page gives the arrivals)
  const roofFires = ROOF_FIRES.map(([x, y, z, size]) => ({ g: unlit(fire(scene, at(x, y, z), { size, light: 0 })), size }));
  // (round 06, B-46 note 2: "make many more fire arrows fly over the sky and cause more burning in the citadel"; VII.8: the fire arrows "arc back over
  // the battlements onto the city's roofs. They stand in the timbers, the roofs catch". The roofs are found in the world as it is built: the top block
  // of each column inside the walls (z 30-73), roofing, not a tree; those 17 or more high stand over the walk's parapet, seen from the plain. Fourteen are
  // taken (up to 22), spread 5 m apart, the highest first, then those near the wall for the roofs shot. Each burns with the game's own fire block: its cross of
  // two faces and its texture (BLOCKS.FIRE, fire.svg), a patch of seven on the roof, 1.6-2.9 m high, flickering on the film's clock (burningFlames.js's
  // flicker; the face turned over at 8 a second). (The game's flames on a burning body, createFlames, were tried first: plain sheets, read from the
  // plain as lit squares.) Each patch casts its light: a real PointLight in the scene, the roofs and walls round it lit orange (clip 15 is lit by its
  // own light(), under no look rig))
  const sites = [];
  { const get = (x, y, z) => { const [wx, wy, wz] = at(x, y, z); return stage.world.getVoxel(Math.floor(wx), Math.floor(wy), Math.floor(wz)); };
    const roofing = id => !/LEAVES|LOG|WOOD|GLASS|PANE|FENCE|TORCH|LANTERN|WATER|FIRE|FLOWER|GRASS|BANNER|WOOL|CARPET/.test(BLOCK_NAME[id] ?? 'AIR');
    const tops = [];
    for (let x = -22; x <= 44; x++) for (let z = 30; z <= 73; z++) {
      for (let y = 34; y >= 12; y--) { const id = get(x, y, z); if (!id) continue; if (roofing(id) && y >= 10) tops.push({ x: x + .5, y: y + 1, z: z + .5 }); break; }
    }
    const h = (x, z) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };
    const clear = (p, d) => sites.every(q => Math.hypot(q.x - p.x, q.z - p.z) >= d) && ROOF_FIRES.every(([x, , z]) => Math.hypot(x - p.x, z - p.z) >= 4);
    for (const p of tops.filter(p => p.y >= 17).sort((a, b) => b.y - a.y || h(a.x, a.z) - h(b.x, b.z))) if (sites.length < 14 && clear(p, 5)) sites.push(p);
    for (const p of tops.filter(p => p.z >= 48 && p.z <= 72 && p.x >= -8 && p.x <= 26).sort((a, b) => h(a.x, a.z) - h(b.x, b.z))) if (sites.length < 20 && clear(p, 4)) sites.push(p); // (the houses' roofs too, from y 10)
  }
  const fireTex = await blockTex('fire.svg'), cross = (() => { // (the mesher's 'cross': two faces crossed on the block's diagonals)
    const a = new T.PlaneGeometry(1, 1).translate(0, .5, 0).toNonIndexed(), b = a.clone(); a.rotateY(Math.PI / 4); b.rotateY(-Math.PI / 4);
    const g = new T.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(k, new T.Float32BufferAttribute([...a.attributes[k].array, ...b.attributes[k].array], n)); return g; })();
  const fireMat = new T.MeshBasicMaterial({ map: fireTex, alphaTest: .3, side: T.DoubleSide, color: new T.Color(1.5, 1.35, 1.2) }), fireMatB = fireMat.clone(); fireMatB.map = fireTex.clone(); fireMatB.map.repeat.set(-1, 1); fireMatB.map.offset.set(1, 0); fireMatB.map.needsUpdate = true;
  const siteFires = sites.map((p, i) => {
    const r = Math.sin(i * 91.7) * .5 + .5, g = new T.Group(); g.position.set(...at(p.x, p.y, p.z)); scene.add(g);
    for (let j = 0; j < 7; j++) { const a = j * 2.4 + i, d = j ? .6 + .45 * ((j * 7 + i) % 3) / 2 : 0, sz = (2.0 + .9 * r) * (j ? .8 + .1 * (j % 3) : 1);
      const m = new T.Mesh(cross, fireMat); m.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); m.scale.setScalar(sz); m.userData.sz = sz; m.castShadow = false; g.add(m); }
    // (round 08, G-14: one real light for every fourth roof, brighter and further reaching: 20 PointLights took the frame rate to 14 fps)
    const l = i % 4 ? null : new T.PointLight(0xff7a2a, 0, 24, 2); if (l) { l.position.set(...at(p.x, p.y + 1.7, p.z)); scene.add(l); }
    return { g, l, power: 2.2 * (34 + 14 * r), at: at(p.x, p.y + 1.7, p.z) };
  });
  const roofGlow = point([9, 19, 63], 0xff8a3c, 0, 40);
  const signal = brazier(scene, at(...BRAZIER), .8), signalFire = signal.userData.fire, signalLight = point([32.6, 15.8, 76.5], 0xffa060, 0, 18);
  const basin = fire(scene, at(...BASIN), { size: 1.04, light: 18 });
  const pillar = beam(scene, at(...BASIN), { width: .7, height: 170, light: 20 }); // (close to it: not the far pillar the realms see in clip 16; round 08, G-02: 0.7 wide, not 1.04, so that Pell, 1.2 m from it, stands outside its glowing sleeve: inside it his face was washed white)
  for (const part of pillar.children) if (part.geometry?.type === 'SphereGeometry') part.visible = false;
  const ram = await buildRam(scene);
  // (B-45, note 1: the great gate shut and barred through all of clip 15; the ram breaks it in clip 16. The episode's own leaves (gateLeaves, 7 m by 7 m)
  // fill the arch at x 26-33, y 4-11; a dark oak bar lies across them on the city side)
  gateLeaves(scene, at(29.5, 4, 78.7));
  { const bar = new T.Mesh(new T.BoxGeometry(7.2, .34, .3), new T.MeshStandardMaterial({ color: 0x3a2414, roughness: .9 })); bar.position.set(...at(29.5, 7.6, 78.35)); bar.castShadow = bar.receiveShadow = true; scene.add(bar); }
  K.gameLook(stage, { renderDistance: { citadel: 12, default: 8 }, sunDirection: () => moon });
  let previous;
  /** roofs: [{ t, k }] the times the fire arrows strike each roof (film time). */
  const sets = {
    stage, scene, at,
    /** the lit roofs (world points), the light sources a look is told about (round 08) */
    fireAt: () => siteFires.filter(f => f.l).map(f => f.at),
    light(site, t, lookLit = false, lift = 1) { // (lift: the night's exposure times this, for a wide that reads too dark) // (lookLit: a named look lights this shot itself (backlitFire); the film's own light is set again after it)
      const key = site + (lookLit ? ':look' : '') + ':' + lift, L = site === 'summit' ? summit : citadelNight;
      if (key !== previous) { previous = key; if (!lookLit) K.applyLight(stage, lift === 1 ? L : { ...L, exposure: L.exposure * lift }, site === 'summit' ? 'peakDusk' : 'avenue'); }
      // the signal fire: nothing in the iron basket until the torches go in; then it catches with a roar
      const sig = ease(E.ROAR - .1, E.ROAR + .5, t);
      signalFire.visible = sig > 0; signalFire.scale.setScalar(.15 + .85 * sig); signalFire.userData.update(t, 1); signalLight.intensity = 40 * sig;
      // the Great Beacon: lit by Pell's torch, then the pillar climbs into the smoke
      const lit = ease(E.BEACON - .1, E.BEACON + .6, t), climb = ease(E.BEACON + .2, E.BEACON + 2.6, t);
      basin.visible = lit > 0; basin.scale.setScalar(.2 + .8 * lit); basin.userData.update(t, 1);
      pillar.userData.update(t, .93 * climb); // (beam()'s own k: the pillar's height climbs with it)
    },
    /** the roofs found in the world that the fire arrows set burning: [{ x, y, z }], the place's coordinates (the top of the roof) */
    sites,
    /** siteFires(t, strikes): each found roof burns from the first fire arrow that strikes it (film time) */
    siteFires(t, strikes) {
      siteFires.forEach((f, i) => {
        const t0 = strikes[i] ?? Infinity, k = ease(t0, t0 + 1.8, t), tt = t + 2.3 * i; f.g.visible = k > 0;
        if (k > 0) f.g.children.forEach((m, j) => { const u = tt + j * .7; m.scale.set(k * m.userData.sz * (1 + Math.sin(u * 23) * .06), k * m.userData.sz * (1 + Math.sin(u * 17) * .1), k * m.userData.sz); m.material = Math.floor(u * 8) % 2 ? fireMatB : fireMat; });
        if (f.l) f.l.intensity = k * f.power * (.85 + .15 * Math.sin(t * 17 + i));
      });
    },
    roofs(t, strikes) {
      let glow = 0;
      roofFires.forEach(({ g }, i) => {
        const t0 = strikes[i] ?? Infinity, k = ease(t0, t0 + 2.2, t);
        g.visible = k > 0; g.scale.setScalar(.12 + .88 * k); if (g.visible) g.userData.update(t, 1); glow += k;
      });
      roofGlow.intensity = 30 * glow;
    },
    /** the ram on its wheels, pushed toward the gate: z of its middle at film time t */
    ram(t) {
      const z = 118 - .645 * Math.max(0, t), x = 29.5; // (it is at the bridge, z 88.7, when clip 16 opens)
      ram.frame.position.set(...at(x, PLAIN, z)); ram.frame.rotation.y = 0;
      ram.wheels.forEach(w => { w.rotation.x = -(118 - z) / .62; }); ram.torches.forEach(f => f.userData.update?.(t, 1));
      return { x, z, back: z + 2.75 };
    },
    hideRam() { ram.frame.visible = false; }, showRam() { ram.frame.visible = true; },
  };
  return sets;
}
