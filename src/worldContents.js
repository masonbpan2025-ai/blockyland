// What stands in a world besides its blocks and its mobs, for a save: what chests and furnaces hold, the crops and
// farmland the farming system watches, minecarts and boats, the items lying on the ground, and which chunks have
// already been given their animals and which structures their villagers.
//
// None of it was saved. A chest came back empty, a village chest came back with its loot again, a furnace forgot what it
// was smelting, planted crops stopped growing, and an animal or a villager that had been killed could come back: its
// chunk, generated again after a load, was populated as if for the first time.
import * as THREE from 'three';

const finite = (r) => [r?.x, r?.y, r?.z].every(Number.isFinite);
const cell = (r) => ({ x: r.x, y: r.y, z: r.z });
const copyItems = (items, size) => Array.from({ length: size }, (_, i) => (items?.[i] ? structuredClone(items[i]) : null));
const round = (v) => ({ x: Number(v.x.toFixed(3)), y: Number(v.y.toFixed(3)), z: Number(v.z.toFixed(3)) });

/** Everything above as plain data, under one key of the save. */
export function captureWorldContents(game) {
  const out = {};
  if (game.chestManager?.chests) out.chests = [...game.chestManager.chests.values()].map((c) => ({ ...cell(c), facing: c.facing,
    items: copyItems(c.items, 27), isDouble: c.isDouble, partnerPos: c.partnerPos ? [...c.partnerPos] : null, isLeft: c.isLeft }));
  if (game.furnaceManager?.furnaces) out.furnaces = [...game.furnaceManager.furnaces.values()].map(({ pointLight, ...f }) => structuredClone(f));
  if (game.farmingManager?.crops) {
    out.crops = [...game.farmingManager.crops.values()].map(cell);
    out.farmlands = [...game.farmingManager.farmlands.values()].map(cell);
  }
  if (game.railSystem?.carts) {
    out.carts = game.railSystem.carts.map((c) => ({ ...round(c.position), subType: c.subType, items: c.items ? copyItems(c.items, c.items.length) : null, fuelTime: c.fuelTime }));
    out.boats = game.railSystem.boats.map((b) => ({ ...round(b.position), subType: b.subType, hasChest: b.hasChest, items: b.chestItems ? copyItems(b.chestItems, b.chestItems.length) : null, yaw: b.yaw }));
  }
  if (game.entities?.droppedItems) out.drops = game.entities.droppedItems.filter((d) => d.group?.position && d.count > 0).map((d) => ({ ...round(d.group.position),
    itemType: d.itemType, isBlock: d.isBlock, count: d.count, age: d.age, ...(d.enchantments ? { enchantments: structuredClone(d.enchantments) } : {}),
    ...(d.itemData ? { itemData: structuredClone(d.itemData) } : {}), ...(d.durability !== undefined ? { durability: d.durability } : {}) }));
  const populated = game.spawnManager?.chunkGenerationSpawner?.populated;
  if (populated) out.populatedChunks = [...populated];
  const structures = game.world?.structures?.realizedKeys?.();
  if (structures) out.realizedStructures = structures;
  return out;
}

/** Take the last world's contents away, before the loaded one's blocks go in. */
export function clearWorldContents(game) {
  game.chestManager?.chests?.clear?.();
  for (const furnace of game.furnaceManager?.furnaces?.values?.() ?? []) furnace.pointLight?.removeFromParent?.();
  game.furnaceManager?.furnaces?.clear?.();
  game.farmingManager?.crops?.clear?.();
  game.farmingManager?.farmlands?.clear?.();
  game.railSystem?.reset?.();
  if (game.entities?.droppedItems) {
    for (const drop of game.entities.droppedItems) game.entities.itemVisuals?.release?.(drop.group);
    game.entities.droppedItems = [];
  }
  game.spawnManager?.chunkGenerationSpawner?.reset?.();
}

/**
 * Put a save's contents back, after its chunks and orientations. An older save has none: its chests stay as the
 * orientations left them, and the chunks it carries count as populated, since they were.
 */
export function restoreWorldContents(game, saved, chunks = []) {
  const s = saved && typeof saved === 'object' ? saved : {};
  const list = (name) => (Array.isArray(s[name]) ? s[name].filter(finite) : []);
  if (Array.isArray(s.chests) && game.chestManager?.adoptChest) {
    game.chestManager.chests.clear();
    for (const c of list('chests')) Object.assign(game.chestManager.adoptChest([c.x, c.y, c.z], c.facing, c.items ?? []),
      { isDouble: c.isDouble === true, partnerPos: c.partnerPos ?? null, isLeft: c.isLeft === true });
  }
  for (const f of list('furnaces')) {
    const furnace = game.furnaceManager?.getOrCreateFurnace?.(f.x, f.y, f.z);
    if (furnace) Object.assign(furnace, structuredClone(f), { pointLight: null });
  }
  for (const c of list('crops')) game.farmingManager?.registerCrop?.(c.x, c.y, c.z);
  for (const c of list('farmlands')) game.farmingManager?.registerFarmland?.(c.x, c.y, c.z);
  for (const c of list('carts')) {
    const cart = game.railSystem?.spawnCart?.([c.x, c.y, c.z], { subType: c.subType });
    if (!cart) continue;
    if (cart.items) cart.items = copyItems(c.items, cart.items.length);
    cart.fuelTime = c.fuelTime ?? 0;
  }
  for (const b of list('boats')) {
    const boat = game.railSystem?.spawnBoat?.([b.x, b.y, b.z], { subType: b.subType, hasChest: b.hasChest });
    if (!boat) continue;
    boat.position.set(b.x, b.y, b.z);
    boat.mesh?.position?.copy?.(boat.position);
    boat.yaw = b.yaw ?? 0;
    if (boat.chestItems) boat.chestItems = copyItems(b.items, boat.chestItems.length);
  }
  for (const d of list('drops')) {
    const drop = game.entities?.spawnDroppedItem?.(new THREE.Vector3(d.x, d.y, d.z), d.itemType, d.isBlock, d.count,
      { velocity: new THREE.Vector3(), enchantments: d.enchantments, itemData: d.itemData, durability: d.durability });
    if (drop) drop.age = d.age ?? 0;
  }
  const populated = game.spawnManager?.chunkGenerationSpawner?.populated;
  if (populated) for (const key of Array.isArray(s.populatedChunks) ? s.populatedChunks : chunks.map((c) => `${c.cx},${c.cz}`)) populated.add(key);
  if (Array.isArray(s.realizedStructures)) game.world?.structures?.markRealized?.(s.realizedStructures);
}
