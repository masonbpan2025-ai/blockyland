// The cast of "POV: You Raised Emerald Prices" — 100% original Minecraft main-game mobs (src/cinema/shorts/README.md).
// Zero imports from brokenCastGemini4.js, broken-blocks/, catapultOpusCast.js, or custom ogre rigs:
//   - merchant:   original Plains Fletcher Villager (with vanilla-skin eyelid blink)
//   - townsfolk:  10 original Villagers across vanilla professions (incl. baby Pip)
//   - soldiers:   7 original Iron Golems (village defenders — no human helmets or Broken Blocks shields)
//   - crew:       6 original Pillagers & Vindicators (undressed vanilla illagers)
//   - giants:     3 scaled-up original Illagers (Pillager, Vindicator, Evoker) loading the catapult boulders
//   - emerald:    the game's emerald item picture, extruded into 3D
import * as T from 'three';
import { itemPixels } from '../minecraftWeapons.js';
import { createVanillaVillager, createVanillaIllager, createVanillaIronGolem } from './originalMobs.js';

/** Three scaled-up original Illager mobs (Pillager, Vindicator, Evoker) serving the catapults. */
export async function giants() {
  const [gor, mag, urt] = await Promise.all([
    createVanillaIllager({ name: 'gor', kind: 'pillager', scale: 2.38, giant: true }),
    createVanillaIllager({ name: 'mag', kind: 'vindicator', scale: 2.28, giant: true }),
    createVanillaIllager({ name: 'urt', kind: 'evoker', scale: 2.42, giant: true }),
  ]);
  return { gor, mag, urt };
}

/** Six undressed original Pillagers and Vindicators working engine A. */
export async function crew() {
  const defs = [
    ['captain', 'vindicator', 1.0],
    ['lanyard', 'pillager', 0.94],
    ['hauler', 'pillager', 0.98],
    ['spoke', 'pillager', 0.92],
    ['bracer', 'vindicator', 0.96],
    ['loader', 'pillager', 0.93],
  ];
  const entries = await Promise.all(defs.map(async ([name, kind, scale]) => [name, await createVanillaIllager({ name, kind, scale })]));
  return Object.fromEntries(entries);
}

/** Ten original Minecraft Villagers across vanilla biome outfits and professions (plus baby villager Pip). */
export async function townsfolk() {
  const defs = [
    ['osric', 'plains',  'librarian',   0.98, false],
    ['marta', 'plains',  'farmer',      0.92, false],
    ['pip',   'plains',  'nitwit',      0.54, true],
    ['harl',  'plains',  'butcher',     0.97, false],
    ['edda',  'taiga',   'cleric',      0.90, false],
    ['wyn',   'savanna', 'cartographer',0.95, false],
    ['tobb',  'plains',  'shepherd',    0.98, false],
    ['lise',  'desert',  'mason',       0.92, false],
    ['gunt',  'plains',  'toolsmith',   1.00, false],
    ['aldo',  'snow',    'weaponsmith', 0.94, false],
  ];
  const entries = await Promise.all(defs.map(async ([name, type, profession, tall, baby]) => [
    name,
    await createVanillaVillager({ name, type, profession, tall, baby }),
  ]));
  return Object.fromEntries(entries);
}

/** Seven original Minecraft Iron Golems defending the village (replaces the Broken Blocks steel knights). */
export async function soldiers() {
  const defs = [
    ['rook',   0.90],
    ['hale',   0.94],
    ['finn',   0.86],
    ['bertil', 0.91],
    ['joss',   0.90],
    ['ulf',    0.92],
    ['kester', 0.91],
  ];
  const entries = await Promise.all(defs.map(async ([name, scale]) => [name, await createVanillaIronGolem({ name, scale })]));
  return Object.fromEntries(entries);
}

/** The merchant: an original Plains Fletcher Villager (iconic for the 32 sticks / emerald trade joke), with vanilla blink. */
export async function merchant() {
  return createVanillaVillager({ name: 'merchant', type: 'plains', profession: 'fletcher', tall: 1.0, blink: true });
}

/**
 * The game's emerald (public/assets/items/emerald.png), each pixel of the picture a block of it, two deep. It is a thing of
 * its own in the scene: put(position, { yaw, roll, scale }) stands it up in the world, so it turns in his hand like a prize.
 */
export async function emerald(scene, { px = .036 } = {}) {
  const p = await itemPixels('emerald'), W = p.width, H = p.height, solid = (x, y) => x >= 0 && y >= 0 && x < W && y < H && p.data[(y * W + x) * 4 + 3] > 127;
  let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (solid(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
  const pos = [], nor = [], uv = [], idx = [], d = px * .95, face = (c, n, u) => { const i = pos.length / 3; for (const q of c) { pos.push(...q); nor.push(...n); uv.push(...u); } idx.push(i, i + 1, i + 2, i, i + 2, i + 3); };
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { if (!solid(x, y)) continue;
    const l = (x - (x0 + x1) / 2) * px, r = l + px, t = ((y0 + y1) / 2 - y) * px, b = t - px, u = [(x + .5) / W, (y + .5) / H];
    face([[l, b, d], [r, b, d], [r, t, d], [l, t, d]], [0, 0, 1], u); face([[r, b, -d], [l, b, -d], [l, t, -d], [r, t, -d]], [0, 0, -1], u);
    if (!solid(x + 1, y)) face([[r, b, d], [r, b, -d], [r, t, -d], [r, t, d]], [1, 0, 0], u); if (!solid(x - 1, y)) face([[l, b, -d], [l, b, d], [l, t, d], [l, t, -d]], [-1, 0, 0], u);
    if (!solid(x, y - 1)) face([[l, t, d], [r, t, d], [r, t, -d], [l, t, -d]], [0, 1, 0], u); if (!solid(x, y + 1)) face([[l, b, -d], [r, b, -d], [r, b, d], [l, b, d]], [0, -1, 0], u); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const map = new T.DataTexture(new Uint8Array(p.data.buffer.slice(p.data.byteOffset, p.data.byteOffset + p.data.byteLength)), W, H, T.RGBAFormat); Object.assign(map, { colorSpace: T.SRGBColorSpace, magFilter: T.NearestFilter, minFilter: T.NearestFilter }); map.needsUpdate = true;
  const mesh = new T.Mesh(g, new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: .8, roughness: .28, metalness: 0 })); mesh.name = 'the emerald'; mesh.castShadow = true; mesh.frustumCulled = false; mesh.visible = false; scene.add(mesh);
  const e = new T.Euler();
  return { mesh, half: (y1 - y0) * px / 2, hide() { mesh.visible = false; }, put(at, { yaw = 0, roll = 0, pitch = 0, scale = 1, glow = .8 } = {}) { mesh.visible = true; mesh.position.copy(at); mesh.quaternion.setFromEuler(e.set(pitch, yaw, roll, 'YXZ')); mesh.scale.setScalar(scale); mesh.material.emissiveIntensity = glow; mesh.updateMatrixWorld(true); } };
}
