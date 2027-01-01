// What a mob dropped, in the Mob Inspector: the items lie on the floor where it died, and a panel names them.
import { BLOCK_DEFS, ITEMS } from './blocks.js';
import { blockIdOf } from './blockIcons.js';
import { MOB_WIKI_DATA } from './mobWikiData.js';

export function dropName(id, isBlock) {
  const def = (isBlock || typeof id === 'number') ? BLOCK_DEFS[id] : ITEMS[id];
  return def?.name ?? String(id).replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase());
}
export function dropIcon(id, isBlock) {
  const def = (isBlock || typeof id === 'number') ? BLOCK_DEFS[id] : null, picture = def?.textures?.all ?? def?.textures?.side ?? def?.textures?.top;
  return picture ? `/assets/blocks/${picture}` : ITEMS[id]?.icon ?? null;
}

/** Every kind of item that fell, once, with how many. */
export function sumDrops(drops) {
  const kinds = new Map();
  for (const { id, isBlock, count = 1 } of drops ?? []) {
    const block = !!isBlock || typeof id === 'number', key = `${block}:${id}`;
    const kind = kinds.get(key) ?? { id, isBlock: block, count: 0, name: dropName(id, block), icon: dropIcon(id, block) };
    kind.count += count;
    kinds.set(key, kind);
  }
  return [...kinds.values()];
}

/** "2 × Raw Beef, 1 × Leather and 3 experience", or that there was nothing. */
export function dropsText(drops, xp = 0) {
  const parts = sumDrops(drops).map((d) => `${d.count} × ${d.name}`);
  if (xp > 0) parts.push(`${xp} experience`);
  return parts.length ? parts.join(', ') : 'nothing this time';
}
/** All it may drop, by the wiki's list. */
export const mayDrop = (type) => MOB_WIKI_DATA[type]?.drops ?? [];

/** The items on the floor, in a ring round the place. `visuals` is an ItemVisuals. */
export class FallenItems {
  constructor(scene, visuals) { this.scene = scene; this.visuals = visuals; this.shown = []; this.key = ''; }

  show(drops, at) {
    const kinds = sumDrops(drops), key = kinds.map((k) => `${k.id}x${k.count}`).join();
    if (key === this.key) return;
    this.clear();
    this.key = key;
    kinds.forEach((kind, i) => {
      const angle = (i / kinds.length) * Math.PI * 2 + Math.PI / 2, out = kinds.length > 1 ? 0.45 + kinds.length * 0.06 : 0;
      const item = this.visuals.create(kind.id, kind.isBlock, 0.45);
      item.position.set((at?.x ?? 0) + Math.cos(angle) * out, Math.max(0, at?.y ?? 0) + 0.35, (at?.z ?? 0) + Math.sin(angle) * out);
      this.scene.add(item);
      this.shown.push(item);
    });
  }

  update(dt) { for (const item of this.shown) item.rotation.y += dt * 1.6; }
  clear() { for (const item of this.shown) this.visuals.release(item); this.shown = []; this.key = ''; }
}

/** Fill the panel: a picture, the name and how many, then what else it may drop. */
export function fillDropPanel(box, { drops, xp, type, died }) {
  box.hidden = !died;
  if (!died) { box.replaceChildren(); return; }
  const line = (text, tag = 'div') => Object.assign(document.createElement(tag), { textContent: text });
  const rows = sumDrops(drops).map((d) => {
    const row = line(`${d.count} × ${d.name}`), picture = document.createElement('img');
    if (d.icon) { picture.src = d.icon; picture.alt = ''; row.prepend(picture); }
    return row;
  });
  if (xp > 0) rows.push(line(`${xp} experience`));
  const may = mayDrop(type);
  box.replaceChildren(line('It dropped', 'b'), ...(rows.length ? rows : [line('Nothing this time')]), line(may.length ? `It may drop: ${may.join(', ')}` : 'It drops no items of its own', 'small'));
}
