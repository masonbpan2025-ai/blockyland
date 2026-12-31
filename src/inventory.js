import { BLOCKS, BLOCK_DEFS, ITEMS, stackLimitFor } from './blocks.js';
import { crossbowPicture } from './crossbowRules.js';
import { addToBundle, isBundle } from './bundles.js';
import { RECIPES_2X2, RECIPES_3X3, findMatchingRecipe, gridRepairResult } from './crafting.js';
import { mapZoomResult } from './maps.js';
import { BuildingLibrary } from './buildingLibrary.js';
import { MobLibrary } from './mobLibrary.js';

/**
 * Whether two item stacks can merge into one slot.
 * Two stacks can only merge if they share the same item/block identity, have a stack limit
 * greater than 1, and share identical enchantments and metadata. Non-stackable items (tools,
 * weapons, armor, bows, potions, etc.) can never merge and must swap instead.
 */
export function canMergeStacks(a, b) {
  if (!a || !b) return false;
  if (a.id !== b.id || !!a.isBlock !== !!b.isBlock) return false;
  if (stackLimitFor(a.id) <= 1) return false;

  const aEnch = Array.isArray(a.enchantments) && a.enchantments.length > 0 ? a.enchantments : null;
  const bEnch = Array.isArray(b.enchantments) && b.enchantments.length > 0 ? b.enchantments : null;
  if (aEnch || bEnch) {
    if (!aEnch || !bEnch) return false;
    if (aEnch.length !== bEnch.length) return false;
    const aSorted = [...aEnch].map((e) => `${e.id}:${e.level}`).sort();
    const bSorted = [...bEnch].map((e) => `${e.id}:${e.level}`).sort();
    if (JSON.stringify(aSorted) !== JSON.stringify(bSorted)) return false;
  }

  if ((a.customName ?? '') !== (b.customName ?? '')) return false;
  if ((a.durability ?? null) !== (b.durability ?? null)) return false;
  if ((a.potion ?? '') !== (b.potion ?? '')) return false;
  if (JSON.stringify(a.trim ?? null) !== JSON.stringify(b.trim ?? null)) return false;
  if (JSON.stringify(a.mapData ?? null) !== JSON.stringify(b.mapData ?? null)) return false;
  if ((a.color ?? null) !== (b.color ?? null)) return false;

  return true;
}

export class Inventory {
  constructor(sounds = {}) {
    this.sounds = sounds || {};

    // 9 Hotbar slots + 27 Main Storage slots
    this.hotbar = new Array(9).fill(null);
    this.storage = new Array(27).fill(null);
    this.activeSlot = 0;

    // Armor slots: head, chest, legs, feet
    this.armor = { head: null, chest: null, legs: null, feet: null };

    // Off-hand slot
    this.offhand = null;

    // Crafting grids
    this.craft2x2 = new Array(4).fill(null);
    this.craft2x2Result = null;

    this.craft3x3 = new Array(9).fill(null);
    this.craft3x3Result = null;

    // Item stack currently being held by mouse cursor
    this.cursorItem = null;

    // No starting items.
    //
    // This constructor used to call `initDefaultItems()`, filling eight hotbar slots with a diamond pickaxe,
    // 32 oak logs, 64 cobblestone, 16 torches, 12 TNT, 10 bread, 15 emeralds and 20 wheat, plus a diamond
    // sword in storage. Every player in every mode got that, because it was unconditional and nothing
    // recorded what the player had asked for. An ordinary Survival world starts with nothing.
    //
    // The kit is still available, by name, through `giveDemoKit()` -- for the showcase preset and the
    // designed worlds, which is where supplied gear belongs.
  }

  /** Empty every compartment, including the crafting grids and the cursor. */
  clearAll() {
    this.hotbar = new Array(9).fill(null);
    this.storage = new Array(27).fill(null);
    this.activeSlot = 0;
    this.armor = { head: null, chest: null, legs: null, feet: null };
    this.offhand = null;
    this.craft2x2 = new Array(4).fill(null);
    this.craft2x2Result = null;
    this.craft3x3 = new Array(9).fill(null);
    this.craft3x3Result = null;
    this.cursorItem = null;
  }

  /**
   * Clear what the player was carrying, on death.
   *
   * `clearAll` also empties the crafting grid and the cursor. This one keeps the grid, because a grid is a
   * workspace rather than owned storage, and `collectDeathDrops` decides separately what is dropped -- but the
   * grid is cleared here so a result cannot be crafted from items that no longer exist.
   */
  clearCarried() {
    this.hotbar = new Array(9).fill(null);
    this.storage = new Array(27).fill(null);
    this.armor = { head: null, chest: null, legs: null, feet: null };
    this.offhand = null;
    this.cursorItem = null;
    this.craft2x2 = new Array(4).fill(null);
    this.craft2x2Result = null;
    this.craft3x3 = new Array(9).fill(null);
    this.craft3x3Result = null;
    this.activeSlot = 0;
  }

  /**
   * The showcase kit.
   *
   * Explicit and opt-in. It used to be `initDefaultItems`, called from the constructor, which is why every
   * world began with it.
   */
  giveDemoKit() {
    this.hotbar[0] = null;
    this.hotbar[1] = { id: 'diamond_pickaxe', isBlock: false, count: 1 };
    this.hotbar[2] = { id: BLOCKS.OAK_LOG, isBlock: true, count: 32 };
    this.hotbar[3] = { id: BLOCKS.COBBLESTONE, isBlock: true, count: 64 };
    this.hotbar[4] = { id: BLOCKS.TORCH, isBlock: true, count: 16 };
    this.hotbar[5] = { id: BLOCKS.TNT, isBlock: true, count: 12 };
    this.hotbar[6] = { id: 'bread', isBlock: false, count: 10 };
    this.hotbar[7] = { id: 'emerald', isBlock: false, count: 15 };
    this.hotbar[8] = { id: 'wheat', isBlock: false, count: 20 };
    this.storage[0] = { id: 'diamond_sword', isBlock: false, count: 1 };
  }

  getItemMeta(item) {
    if (!item) return null;
    // A loaded crossbow shows what is in it (crossbow.js).
    if (item.id === 'crossbow' && item.charged) {
      const meta = this.getItemMeta({ ...item, charged: null });
      return meta && { ...meta, icon: `/assets/items/${crossbowPicture(0, item.charged.id)}.png` };
    }
    if (item.isBuilding || (typeof item.id === 'string' && item.id.startsWith('building_'))) {
      const structId = item.buildingId || item.id.replace('building_', '');
      const st = BuildingLibrary?.getBuilding(structId);
      return {
        id: item.id,
        name: st ? st.name : (item.name || 'Building'),
        icon: st?.icon || item.icon || '/assets/blocks/crafting_table_top.png',
        isBlock: false,
        isBuilding: true,
        buildingId: st?.id || structId,
        count: item.count || 1
      };
    }
    if (item.isSpawnEgg || item.customMobId || (typeof item.id === 'string' && item.id.startsWith('spawn_egg_') && !ITEMS[item.id])) {
      const mobId = item.customMobId || item.id.replace('spawn_egg_', '');
      const mobDef = MobLibrary?.getMob(mobId);
      if (mobDef) {
        const primary = mobDef.eggColors?.primary || mobDef.look?.mainColor || '#7c3aed';
        const secondary = mobDef.eggColors?.secondary || mobDef.look?.accentColor || '#ec4899';
        const icon = item.icon || (MobLibrary.generateEggIcon ? MobLibrary.generateEggIcon(primary, secondary) : '/assets/items/spawn_egg.png');
        return {
          id: item.id,
          name: `${mobDef.name} Spawn Egg`,
          icon,
          isBlock: false,
          isSpawnEgg: true,
          customMobId: mobDef.id,
          mobDef: mobDef,
          count: item.count || 64
        };
      }
    }
    if (item.isBlock) {
      let def = BLOCK_DEFS[item.id];
      if (!def && typeof item.id === 'string') {
        const it = ITEMS[item.id];
        if (it?.blockId) def = BLOCK_DEFS[it.blockId];
      }
      const it = (typeof item.id === 'string' ? ITEMS[item.id] : null) || (typeof item.id === 'number' ? Object.values(ITEMS).find(x => x.blockId === item.id) : null);
      let icon = def?.icon;
      if (!icon && it?.icon && (it.icon.startsWith('/assets/blocks/') || !def?.textures)) {
        icon = it.icon;
      }
      if (!icon && def && def.textures) {
        icon = `/assets/blocks/${def.textures.all || def.textures.side || def.textures.top || 'dirt.png'}`;
      }
      if (!icon) {
        icon = it?.icon || '/assets/blocks/dirt.png';
      }
      return {
        id: item.id,
        name: def ? def.name : (it?.name || 'Block'),
        icon: icon,
        isBlock: true,
        count: item.count
      };
    } else {
      const it = ITEMS[item.id];
      return {
        id: item.id,
        name: it ? it.name : item.id,
        icon: it ? it.icon : '/assets/items/stick.png',
        isBlock: false,
        count: item.count,
        armor: it?.armor || 0,
        toughness: it?.toughness || 0,
        knockbackResistance: it?.knockbackResistance || 0,
        armorSlot: it?.armorSlot || null,
        type: it?.type || null,
        offhand: it?.offhand || false,
      };
    }
  }

  getActiveItem() {
    return this.hotbar[this.activeSlot];
  }

  getOffhandItem() {
    return this.offhand;
  }

  consumeActiveItem() {
    const item = this.hotbar[this.activeSlot];
    if (!item) return;
    item.count--;
    if (item.count <= 0) {
      this.hotbar[this.activeSlot] = null;
    }
  }

  getTotalArmorPoints() {
    let total = 0;
    for (const key of ['head', 'chest', 'legs', 'feet']) {
      const item = this.armor[key];
      if (item) {
        const meta = this.getItemMeta(item);
        if (meta && typeof meta.armor === 'number') {
          total += meta.armor;
        }
      }
    }
    return total;
  }

  getTotalArmorToughness() {
    let total = 0;
    for (const key of ['head', 'chest', 'legs', 'feet']) {
      const item = this.armor[key];
      if (item) {
        const meta = this.getItemMeta(item);
        if (meta && typeof meta.toughness === 'number') {
          total += meta.toughness;
        }
      }
    }
    return total;
  }

  getTotalKnockbackResistance() {
    let total = 0;
    for (const key of ['head', 'chest', 'legs', 'feet']) {
      const item = this.armor[key];
      if (item) {
        const meta = this.getItemMeta(item);
        if (meta && typeof meta.knockbackResistance === 'number') {
          total += meta.knockbackResistance;
        }
      }
    }
    return total;
  }

  swapOffhand() {
    const active = this.hotbar[this.activeSlot];
    this.hotbar[this.activeSlot] = this.offhand;
    this.offhand = active;
    this.sounds.playClick?.();
  }

  equipArmorItem(fromActive = true) {
    const item = fromActive ? this.hotbar[this.activeSlot] : null;
    if (!item) return false;
    const meta = this.getItemMeta(item);
    if (!meta || !meta.armorSlot) return false;

    const slotKey = meta.armorSlot;
    const currentEquipped = this.armor[slotKey];

    if (item.count === 1) {
      this.armor[slotKey] = item;
      this.hotbar[this.activeSlot] = currentEquipped;
    } else {
      if (currentEquipped) return false;
      this.armor[slotKey] = { ...item, count: 1 };
      item.count--;
      if (item.count <= 0) this.hotbar[this.activeSlot] = null;
    }

    this.sounds.playArmorEquip?.();
    return true;
  }

  handleArmorSlotClick(slotKey, isRightClick = false, isShiftClick = false) {
    this.sounds.playClick?.();
    const current = this.armor[slotKey];

    // Shift-click: quick-move from armor to hotbar/storage
    if (isShiftClick && current) {
      for (let i = 0; i < 9; i++) {
        if (!this.hotbar[i]) {
          this.hotbar[i] = current;
          this.armor[slotKey] = null;
          this.sounds.playArmorEquip?.();
          return;
        }
      }
      for (let i = 0; i < 27; i++) {
        if (!this.storage[i]) {
          this.storage[i] = current;
          this.armor[slotKey] = null;
          this.sounds.playArmorEquip?.();
          return;
        }
      }
      return;
    }

    if (!this.cursorItem) {
      if (current) {
        this.cursorItem = current;
        this.armor[slotKey] = null;
        this.sounds.playArmorEquip?.();
      }
    } else {
      const meta = this.getItemMeta(this.cursorItem);
      if (meta?.armorSlot === slotKey) {
        const temp = this.armor[slotKey];
        this.armor[slotKey] = this.cursorItem;
        this.cursorItem = temp;
        this.sounds.playArmorEquip?.();
      }
    }
  }

  handleOffhandSlotClick(isRightClick = false, isShiftClick = false) {
    this.sounds.playClick?.();
    const current = this.offhand;

    // Shift-click: quick-move from offhand to hotbar/storage
    if (isShiftClick && current) {
      for (let i = 0; i < 9; i++) {
        if (!this.hotbar[i]) {
          this.hotbar[i] = current;
          this.offhand = null;
          return;
        }
      }
      for (let i = 0; i < 27; i++) {
        if (!this.storage[i]) {
          this.storage[i] = current;
          this.offhand = null;
          return;
        }
      }
      return;
    }

    if (!this.cursorItem) {
      if (current) {
        this.cursorItem = current;
        this.offhand = null;
      }
    } else {
      const temp = this.offhand;
      this.offhand = this.cursorItem;
      this.cursorItem = temp;
    }
  }

  addItem(itemId, isBlock = true, count = 1, enchantments = null) {
    if (typeof itemId === 'object' && itemId !== null) {
      // Cargo pickups retain names, durability and enchantments. Only identical
      // stacks can merge, and a full inventory must leave the drop untouched.
      if(Object.keys(itemId).some(k=>!['id','isBlock','count','enchantments'].includes(k))){
        const incoming=structuredClone(itemId),limit=stackLimitFor(incoming.id);
        const compatible=s=>s&&JSON.stringify({...s,count:0})===JSON.stringify({...incoming,count:0});
        const slots=[...this.hotbar,...this.storage];
        if(incoming.count>slots.reduce((n,s)=>n+(!s?limit:compatible(s)?Math.max(0,limit-s.count):0),0))return false;
        for(const s of slots)if(compatible(s)){const n=Math.min(incoming.count,limit-s.count);s.count+=n;incoming.count-=n;if(!incoming.count)return true;}
        for(const list of [this.hotbar,this.storage])for(let i=0;i<list.length;i++)if(!list[i]){const n=Math.min(incoming.count,limit);list[i]={...incoming,count:n};incoming.count-=n;if(!incoming.count)return true;}
        return false;
      }
      count = itemId.count !== undefined ? itemId.count : 1;
      isBlock = itemId.isBlock !== undefined ? itemId.isBlock : false;
      enchantments = itemId.enchantments || null;
      itemId = itemId.id;
    }
    // 1. Try to merge into existing stacks (only if unenchanted), up to the item's own limit.
    //
    // This was a literal 64, which is how a stack of two diamond pickaxes was reachable: everything else
    // about stacking was right, and the limit was a constant in eight files rather than one rule.
    // `stackLimitFor` owns it now. The rename commit reintroduced the literal here and in
    // `handleSlotClick`, so `tests/itemStackSizes.test.js` is what found it again.
    const limit = stackLimitFor(itemId);
    if (!enchantments) {
      const allSlots = [...this.hotbar, ...this.storage];
      for (const slot of allSlots) {
        if (slot && slot.id === itemId && slot.isBlock === isBlock && !slot.enchantments && slot.count < limit) {
          const canTake = limit - slot.count;
          const add = Math.min(canTake, count);
          slot.count += add;
          count -= add;
          if (count <= 0) return true;
        }
      }
    }

    // 2. Open new stacks until the count is placed, each capped at the item's limit.
    //
    // The previous version put the whole remaining count into the first empty slot, so asking for 20
    // snowballs produced one stack of 20, and asking for 100 planks produced a stack of 100. The cap has
    // to be applied when a *new* stack is created, not only when an existing one is topped up.
    const placeInto = (list) => {
      for (let i = 0; i < list.length; i++) {
        if (list[i]) continue;
        const n = Math.min(count, limit);
        const stack = { id: itemId, isBlock, count: n };
        if (enchantments) stack.enchantments = enchantments;
        list[i] = stack;
        count -= n;
        if (count <= 0) return true;
      }
      return false;
    };

    // 3. Empty hotbar slots first, then storage.
    if (placeInto(this.hotbar)) return true;
    if (placeInto(this.storage)) return true;

    // 4. A bundle, if one is being carried. Vanilla's rule: a pickup that will not fit goes into a bundle,
    // which is the only way a bundle ever fills -- there is no drag-into-bag in this game, and vanilla has no
    // such gesture either. Tried here rather than at each caller so every route benefits: a dropped item, a
    // crafted stack, a trade.
    if (this.fillHeldBundle({ id: itemId, isBlock, count })) return true;

    return false; // full inventory
  }

  /**
   * How many of an item `addItem` would place right now, without touching anything.
   *
   * `addItem` is not a dry run: it fills every compatible partial stack it can find and then every empty
   * slot, and only reports `false` when it could not place the whole request. A caller that treats `false`
   * as "nothing happened" -- `/give` did, once per bisection probe -- therefore duplicates whatever the
   * failed call managed to insert before giving up. This answers the placement question instead, so a caller
   * can ask first and insert once.
   *
   * It deliberately mirrors `addItem` step by step: merge into compatible unenchanted stacks, then open new
   * stacks capped at the item's limit, then try a bundle. `addItem` steps 1 and 2 are consulted rather than
   * restated where possible, because a second copy of the stacking rules would drift from the first.
   *
   * @param {string|number} itemId
   * @param {boolean} [isBlock]
   * @param {number} [count]  the amount the caller wants to place
   * @param {object|null} [enchantments]
   * @returns {number} how much of `count` would be placed; the rest would have to be dropped
   */
  countRoomFor(itemId, isBlock = true, count = 1, enchantments = null) {
    if (typeof itemId === 'object' && itemId !== null) {
      // A cargo pickup carries names, durability and enchantments, and only identical stacks merge -- which
      // is the branch of `addItem` that checks capacity up front rather than partially filling.
      const incoming = itemId;
      const limit = stackLimitFor(incoming.id);
      const compatible = (s) => s && JSON.stringify({ ...s, count: 0 }) === JSON.stringify({ ...incoming, count: 0 });
      const room = [...this.hotbar, ...this.storage]
        .reduce((n, s) => n + (!s ? limit : compatible(s) ? Math.max(0, limit - s.count) : 0), 0);
      return Math.min(count ?? incoming.count ?? 1, room);
    }
    const limit = stackLimitFor(itemId);
    const wanted = Math.max(0, count ?? 1);
    if (wanted === 0 || limit <= 0) return 0;

    let room = 0;
    // 1. Partial stacks `addItem` would top up. Only unenchanted stacks merge, and only when the incoming
    //    item is unenchanted too.
    if (!enchantments) {
      for (const slot of [...this.hotbar, ...this.storage]) {
        if (slot && slot.id === itemId && slot.isBlock === isBlock && !slot.enchantments && slot.count < limit) {
          room += limit - slot.count;
        }
      }
    }
    // 2. Empty slots, each taking a fresh stack of at most `limit`.
    const empty = [...this.hotbar, ...this.storage].filter((s) => !s).length;
    room += empty * limit;
    if (room >= wanted) return wanted;
    // 3. A held bundle, which `addItem` only reaches once every slot is exhausted. Ask it rather than
    //    reimplement the bundle rules: `fillHeldBundle` reports what it would move as a return value.
    for (const list of [this.hotbar, this.storage]) {
      for (const slot of list) {
        if (!isBundle(slot)) continue;
        const taken = addToBundle({ ...slot, contents: Array.isArray(slot.contents) ? slot.contents.map((c) => ({ ...c })) : slot.contents }, { id: itemId, isBlock, count: wanted - room });
        if (taken) { room += taken.moved; break; }
      }
      if (room >= wanted) break;
    }
    return Math.min(wanted, room);
  }

  /**
   * Put a stack into a bundle this inventory holds, if one has room.
   *
   * @param {{id: (string|number), isBlock: boolean, count: number}} stack
   * @returns {boolean} whether a bundle took all of it
   */
  fillHeldBundle(stack) {
    if (!(stack.count > 0)) return false;
    for (const list of [this.hotbar, this.storage]) {
      for (let i = 0; i < list.length; i++) {
        const slot = list[i];
        if (!isBundle(slot)) continue;
        const taken = addToBundle(slot, stack);
        if (!taken) continue;
        list[i] = { ...slot, contents: taken.contents };
        stack.count -= taken.moved;
        if (stack.count <= 0) return true;
      }
    }
    return false;
  }

  // Handle slot click with cursor dragging & right click split
  handleSlotClick(list, index, isRightClick = false, isShiftClick = false) {
    this.sounds.playClick?.();
    const target = list[index];

    // Shift click: Quick transfer
    if (isShiftClick && target) {
      const meta = this.getItemMeta(target);

      // Auto-equip armor if matching slot is empty
      if (meta?.armorSlot && !this.armor[meta.armorSlot]) {
        this.armor[meta.armorSlot] = target;
        list[index] = null;
        this.sounds.playArmorEquip?.();
        return;
      }

      // Auto-equip off-hand if shield and off-hand slot empty
      if (meta?.offhand && !this.offhand) {
        this.offhand = target;
        list[index] = null;
        return;
      }

      // Transfer between hotbar & storage
      if (list === this.hotbar) {
        for (let i = 0; i < 27; i++) {
          if (!this.storage[i]) {
            this.storage[i] = target;
            list[index] = null;
            return;
          }
        }
      } else if (list === this.storage) {
        for (let i = 0; i < 9; i++) {
          if (!this.hotbar[i]) {
            this.hotbar[i] = target;
            list[index] = null;
            return;
          }
        }
      }
      return;
    }

    if (!this.cursorItem) {
      // Pick up item
      if (!target) return;
      if (isRightClick) {
        // Split stack in half
        const half = Math.ceil(target.count / 2);
        this.cursorItem = { ...target, count: half };
        target.count -= half;
        if (target.count <= 0) list[index] = null;
      } else {
        // Pick up entire stack
        this.cursorItem = target;
        list[index] = null;
      }
    } else {
      // Placing cursor item
      if (!target) {
        if (isRightClick) {
          // Drop single item into empty slot
          list[index] = { ...this.cursorItem, count: 1 };
          this.cursorItem.count--;
          if (this.cursorItem.count <= 0) this.cursorItem = null;
        } else {
          // Drop entire stack
          list[index] = this.cursorItem;
          this.cursorItem = null;
        }
      } else if (canMergeStacks(target, this.cursorItem)) {
        // Merge identical stacks, up to the item's own limit rather than a literal 64.
        const slotLimit = stackLimitFor(target.id);
        if (isRightClick) {
          if (target.count < slotLimit) {
            target.count++;
            this.cursorItem.count--;
            if (this.cursorItem.count <= 0) this.cursorItem = null;
          }
        } else {
          const space = slotLimit - target.count;
          if (space <= 0) {
            // Target stack is already full; swap stacks on left click
            const tmp = list[index];
            list[index] = this.cursorItem;
            this.cursorItem = tmp;
          } else {
            const transfer = Math.min(space, this.cursorItem.count);
            target.count += transfer;
            this.cursorItem.count -= transfer;
            if (this.cursorItem.count <= 0) this.cursorItem = null;
          }
        }
      } else {
        // Swap different items
        const tmp = list[index];
        list[index] = this.cursorItem;
        this.cursorItem = tmp;
      }
    }

    this.checkCrafting();
  }

  // Update craft results
  checkCrafting() {
    // The doLimitedCrafting game rule: "players can craft only unlocked recipes" (the game sets recipeGate).
    const allowed = (r) => (r && (!this.recipeGate || this.recipeGate(r)) ? { ...r } : null);
    // A recipe first; otherwise two damaged tools of one kind repair into one (gridRepairResult).
    this.craft2x2Result = allowed(findMatchingRecipe(this.craft2x2, 2, 2, RECIPES_2X2)) ?? gridRepairResult(this.craft2x2);
    this.craft3x3Result = mapZoomResult(this.craft3x3) ?? allowed(findMatchingRecipe(this.craft3x3, 3, 3, RECIPES_3X3)) ?? gridRepairResult(this.craft3x3);
  }

  takeCraftResult(is3x3 = false) {
    const grid = is3x3 ? this.craft3x3 : this.craft2x2;
    const res = is3x3 ? this.craft3x3Result : this.craft2x2Result;
    if (!res) return;

    // A craft result stacks to its own limit, not to 64: a second pair of boots should open a new stack.
    const resultLimit = stackLimitFor(res.id);
    if (!this.cursorItem) {
      this.cursorItem = { id: res.id, isBlock: res.isBlock, count: res.count };
      // A repaired tool carries its combined durability and any curses.
      if (res.repair) Object.assign(this.cursorItem, { durability: res.durability, maxDurability: res.maxDurability, enchantments: res.enchantments });
      if (res.mapZoom) this.cursorItem.mapData = res.mapData;
    } else if (res.repair || res.mapZoom) {
      return;
    } else if (this.cursorItem.id === res.id && this.cursorItem.count + res.count <= resultLimit) {
      this.cursorItem.count += res.count;
    } else {
      return; // Cannot pick up if full
    }

    // Deduct 1 from each item in craft grid
    for (let i = 0; i < grid.length; i++) {
      if (grid[i]) {
        grid[i].count--;
        if (grid[i].count <= 0) grid[i] = null;
      }
    }

    this.sounds.playClick();
    this.checkCrafting();
  }
}
