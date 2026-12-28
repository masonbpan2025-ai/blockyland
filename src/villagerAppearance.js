// How villagers look (Java Edition): the villager model, and what each one wears.
//
// Wiki (Villager, Appearance): a villager's outfit goes by its biome and its profession, and it shows "which trade tier
// they have unlocked by a badge of a varying material on their belt": stone, iron, gold, emerald, diamond. Java draws
// that as layers over the bare skin -- biome robe, job uniform, badge -- so this does too, painted onto one sheet per
// look and shared by every villager that wears it. The textures come from scripts/mob-visual/fetch-assets.mjs.
import * as THREE from 'three';
import { PROFESSIONS, VILLAGER_LEVELS } from './villagerEconomy.js';

const SHEET = 64;
/** Java draws villagers at 15/16 of the model's size. */
const PX = 0.9375 / 16;
export const BABY_SCALE = 0.5;

export const VILLAGER_TYPES = ['desert', 'jungle', 'plains', 'savanna', 'snow', 'swamp', 'taiga'];

/** Wiki (Villager, Appearance): the biomes of each outfit. Every other biome dresses them as plains villagers. */
const TYPE_BIOMES = {
  desert: ['desert', 'badlands', 'eroded_badlands', 'wooded_badlands'],
  savanna: ['savanna', 'savanna_plateau', 'windswept_savanna'],
  taiga: ['taiga', 'old_growth_pine_taiga', 'old_growth_spruce_taiga', 'windswept_hills', 'windswept_forest', 'windswept_gravelly_hills'],
  snow: ['deep_frozen_ocean', 'frozen_ocean', 'cold_ocean', 'frozen_peaks', 'frozen_river', 'grove', 'ice_spikes', 'jagged_peaks', 'snowy_beach', 'snowy_plains', 'snowy_slopes', 'snowy_taiga'],
  swamp: ['swamp', 'mangrove_swamp'],
  jungle: ['jungle', 'bamboo_jungle', 'sparse_jungle']
};
const BIOME_TYPE = new Map(Object.entries(TYPE_BIOMES).flatMap(([type, biomes]) => biomes.map((biome) => [biome, type])));

export function villagerTypeForBiome(biome) {
  return BIOME_TYPE.get(String(biome ?? '').replace('minecraft:', '')) ?? 'plains';
}

/** The outfit of a child: Java gives it either parent's half the time, else the one of the biome it is born in. */
export function childVillagerType(a, b, biome, random = Math.random) {
  const roll = random();
  return roll < 0.25 ? a : roll < 0.5 ? b : villagerTypeForBiome(biome);
}

// What each layer says about hats, from the textures' own .mcmeta files.
const FULL_HAT_JOBS = new Set(['farmer', 'fisherman', 'fletcher', 'librarian', 'shepherd']);
const PARTIAL_HAT_JOBS = new Set(['butcher']);
const FULL_HAT_TYPES = new Set(['desert', 'snow']);

/** The sheets a villager wears, bottom to top. `hat: false` leaves that layer's hat off, for the job's own. */
export function villagerLayers(mob) {
  const zombie = mob.type === 'zombie_villager';
  const dir = `/assets/entity/${zombie ? 'zombie_villager' : 'villager'}`;
  const job = zombie ? mob.savedProfession : mob.profession;
  const type = VILLAGER_TYPES.includes(mob.villagerType) ? mob.villagerType : 'plains';
  const typeHat = !FULL_HAT_JOBS.has(job) && !(PARTIAL_HAT_JOBS.has(job) && !zombie && FULL_HAT_TYPES.has(type));
  const layers = [
    { path: zombie ? `${dir}/zombie_villager.png` : '/assets/entity/villager.png' },
    { path: `${dir}/type/${type}.png`, hat: typeHat }
  ];
  if (mob.isBaby) return layers;
  if (PROFESSIONS[job] || job === 'nitwit') layers.push({ path: `${dir}/profession/${job}.png` });
  if (PROFESSIONS[job]) {
    const level = VILLAGER_LEVELS[Math.max(1, Math.min(5, (zombie ? mob.savedLevel : mob.level) ?? 1)) - 1];
    layers.push({ path: `${dir}/profession_level/${level.badge.toLowerCase()}.png` });
  }
  return layers;
}

/** The hat and its brim on the sheet, for a layer whose hat is not drawn. */
const HAT_RECTS = [[32, 0, 32, 18], [30, 47, 34, 17]];

/** One texture per look. It repaints as its images arrive, so a villager is never left without one. */
function lookTexture(manager, layers) {
  const cache = manager.villagerLooks ??= new Map();
  const key = layers.map((l) => l.path + (l.hat === false ? '!' : '')).join('|');
  if (cache.has(key)) return cache.get(key);
  let texture;
  if (typeof document === 'undefined') {
    texture = new THREE.Texture();
    texture.assetPath = layers[0].path;
  } else {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SHEET;
    texture = new THREE.CanvasTexture(canvas);
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    const g = canvas.getContext('2d');
    const sheets = manager.villagerSheets ??= new Map();
    const images = layers.map(({ path }) => {
      if (!sheets.has(path)) sheets.set(path, manager.loadTexture(path));
      return sheets.get(path);
    });
    texture.colorSpace = images[0].colorSpace;
    const paint = () => {
      g.clearRect(0, 0, SHEET, SHEET);
      layers.forEach((layer, i) => {
        const image = images[i].image;
        if (!image?.width) return;
        if (layer.hat !== false) { g.drawImage(image, 0, 0, SHEET, SHEET); return; }
        g.save();
        g.beginPath();
        g.rect(0, 0, SHEET, SHEET);
        for (const rect of HAT_RECTS) g.rect(...rect);
        g.clip('evenodd');
        g.drawImage(image, 0, 0, SHEET, SHEET);
        g.restore();
      });
      texture.needsUpdate = true;
    };
    for (const image of images) if (!image.image?.width) (image.__onReady ??= []).push(paint);
    paint();
  }
  texture.villagerLayers = layers.map((l) => l.path);
  cache.set(key, texture);
  return texture;
}

/**
 * Dress a villager or zombie villager for what it is now. Called every step: it does nothing until its biome, job,
 * level or age changes, so a new job or a level-up shows at once whatever caused it.
 */
export function dressVillager(manager, mob) {
  if (!mob?.mat || !mob.mesh) return false;
  const zombie = mob.type === 'zombie_villager';
  const job = zombie ? mob.savedProfession : mob.profession, level = zombie ? mob.savedLevel : mob.level;
  const worn = mob.worn;
  if (worn && worn.type === mob.villagerType && worn.job === job && worn.level === level && worn.baby === !!mob.isBaby) return false;
  mob.worn = { type: mob.villagerType, job, level, baby: !!mob.isBaby };
  mob.mat.map = lookTexture(manager, villagerLayers(mob));
  mob.mat.needsUpdate = true;
  if (!worn || worn.baby !== !!mob.isBaby) mob.mesh.scale.setScalar(mob.isBaby ? BABY_SCALE : 1);
  return true;
}

/** A model box with Java's box layout at (u, v), in pixels; it faces +Z. */
function box(w, h, d, u, v, { inflate = 0, mirror = false } = {}) {
  const geo = new THREE.BoxGeometry((w + inflate * 2) * PX, (h + inflate * 2) * PX, (d + inflate * 2) * PX);
  const right = [u, v + d, d, h], left = [u + d + w, v + d, d, h];
  const faces = [mirror ? right : left, mirror ? left : right, [u + d, v, w, d], [u + d + w, v, w, d], [u + d, v + d, w, h], [u + d * 2 + w, v + d, w, h]];
  const uv = geo.attributes.uv;
  faces.forEach(([x, y, fw, fh], i) => {
    let u0 = x / SHEET, u1 = (x + fw) / SHEET, top = 1 - y / SHEET, bottom = 1 - (y + fh) / SHEET;
    if (mirror) [u0, u1] = [u1, u0];
    if (i === 3) [top, bottom] = [bottom, top]; // the underside's front edge is its rectangle's last row
    uv.setXY(i * 4, u0, top); uv.setXY(i * 4 + 1, u1, top); uv.setXY(i * 4 + 2, u0, bottom); uv.setXY(i * 4 + 3, u1, bottom);
  });
  return geo;
}

/**
 * Java's villager: head, hat, brim and nose; body under a long robe; folded arms; legs. A zombie villager is the same
 * figure with two free arms, held out. Heights are in pixels above the ground.
 */
export function buildVillagerModel({ zombie = false } = {}) {
  const mat = new THREE.MeshLambertMaterial({ alphaTest: 0.1, side: THREE.DoubleSide });
  const group = new THREE.Group();
  const add = (parent, geo, x, y, z, name) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = name;
    mesh.position.set(x * PX, y * PX, z * PX);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  /** A box that turns about a joint `drop` pixels above its middle. */
  const limb = (geo, x, y, z, drop, name) => add(group, geo.translate(0, -drop * PX, 0), x, y, z, name);

  const head = limb(box(8, 10, 8, 0, 0), 0, 24, 0, -5, 'head');
  add(head, box(8, 10, 8, 32, 0, { inflate: 0.51 }), 0, 5, 0, 'hat');
  add(head, box(16, 16, 1, 30, 47), 0, 5.5, 0, 'hat_rim').rotation.x = -Math.PI / 2;
  add(head, box(2, 4, 2, 24, 0), 0, 1, 5, 'nose');
  add(group, box(8, 12, 6, 16, 20), 0, 18, 0, 'body');
  add(group, box(8, 20, 6, 0, 38, { inflate: zombie ? 0.05 : 0.5 }), 0, 14, 0, 'jacket');

  const parts = { group, mat, head };
  if (zombie) {
    parts.rightArm = limb(box(4, 12, 4, 44, 22), -6, 22, 0, 4, 'right_arm');
    parts.leftArm = limb(box(4, 12, 4, 44, 22, { mirror: true }), 6, 22, 0, 4, 'left_arm');
    parts.rightArm.rotation.x = parts.leftArm.rotation.x = -Math.PI / 2;
  } else {
    const arms = parts.arms = new THREE.Group();
    arms.name = 'arms';
    arms.position.set(0, 21 * PX, PX);
    arms.rotation.x = -0.75;
    group.add(arms);
    add(arms, box(4, 8, 4, 44, 22), -6, -2, 0, 'right_sleeve');
    add(arms, box(4, 8, 4, 44, 22, { mirror: true }), 6, -2, 0, 'left_sleeve');
    add(arms, box(8, 4, 4, 40, 38), 0, -4, 0, 'hands');
  }
  parts.rightLeg = limb(box(4, 12, 4, 0, 22), -2, 12, 0, 6, 'right_leg');
  parts.leftLeg = limb(box(4, 12, 4, 0, 22, { mirror: true }), 2, 12, 0, 6, 'left_leg');
  return parts;
}
