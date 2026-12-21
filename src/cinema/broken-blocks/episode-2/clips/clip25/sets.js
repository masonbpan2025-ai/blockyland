import * as T from 'three';
import { createMinecraftSword } from '../../../../minecraftWeapons.js';
import { blockTex } from '../../../../claudeStage.js';
import { createArmorStand } from '../../../../../armorStand.js';
import { makeSets as makeRoom, TABLE, F, TOP, HUDDLE, SPOT, MYAW, STD, EM, EYAW, QB } from '../clip23/sets.js';

// Clip 25's place: clip 23's war room as it ends (the crimson standard and Qi's azure banner side by side on the map, the helmet, the emeralds and markers, the pointer), plus (clips/INVENTIONS.md I25-1..):
// Qi's wealth after eighteen years: four of the game's armour stands (src/armorStand.js) in the game's golden armour along the north wall; four of the game's chests (chest_front/side/top textures) standing open along the
// west wall with the game's emeralds heaped in them and spilled before them; the distress scroll with its blood; frost on a man (addFrost).
export { TABLE, F, TOP, HUDDLE, SPOT, MYAW, STD, EM, EYAW, QB };
export const STANDS = [[-10.8, 5.7], [-9.2, 5.7], [-7.6, 5.7], [-6.0, 5.7]];       // hall x, z (facing south)
export const CHESTS = [[-12.5, 8.4], [-12.5, 9.7], [-12.5, 11.0], [-12.5, 12.3]];   // hall x, z (facing east)
const hash = (i, k) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

export async function makeSets(o) {   // (o: clip 22's options, passed on: B-33, clip 25 builds East-Hollow for its two flashes, { seen: { luvale: false } })
  const sets = await makeRoom(o), { scene, at } = sets;
  // ---- the golden armour stands (I25-1): the game's armour stand with a golden helmet, chestplate, leggings and boots
  const stands = STANDS.map(([x, z]) => { const s = createArmorStand(0, 0, 0, { equipment: ['golden_helmet', 'golden_chestplate', 'golden_leggings', 'golden_boots'] }); const g = s.mesh; g.position.set(...at(x, F, z)); g.rotation.y = 0; scene.add(g);
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (/armor_/.test(o.name)) { o.material = new T.MeshStandardMaterial({ color: 0xf0c94a, metalness: .75, roughness: .32 }); o.scale.setScalar(1.03); } } }); return g; });
  // ---- the open chests with emeralds (I25-1): body and lid of the game's chest textures; the lid swung back; the game's emerald (0.26 m) heaped on a dark floor inside and a few spilled
  const [front, side, top, lock] = await Promise.all(['chest_front.png', 'chest_side.png', 'chest_top.png', 'chest_lock.png'].map(blockTex));
  const mat = t => new T.MeshLambertMaterial({ map: t }), dark = new T.MeshLambertMaterial({ color: 0x1a0f08 });
  const emerald = await createMinecraftSword(null, 'emerald', { length: .3, depth: .07, metalness: .3, roughness: .45 });
  const boxM = (w, h, d, mats, p) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mats); m.position.set(...p); m.castShadow = m.receiveShadow = true; return m; };
  const chests = CHESTS.map(([x, z], c) => { const g = new T.Group(); g.position.set(...at(x, F, z)); g.rotation.y = Math.PI / 2; scene.add(g);
    // faces: +x, -x, +y, -y, +z (front), -z
    g.add(boxM(.875, .625, .875, [mat(side), mat(side), dark, mat(side), mat(front), mat(side)], [0, .3125, 0]));
    const lid = new T.Group(); lid.position.set(0, .625, -.4375); lid.rotation.x = -1.9; g.add(lid);
    lid.add(boxM(.875, .25, .875, [mat(side), mat(side), mat(top), mat(top), mat(front), mat(side)], [0, .125, .4375]));
    g.add(boxM(.1, .2, .02, mat(lock), [0, .52, .45]));
    for (let i = 0; i < 16; i++) { const e = emerald.clone(); const r = Math.sqrt(hash(c * 20 + i, 1)) * .34, a = hash(c * 20 + i, 2) * 6.283; e.position.set(Math.cos(a) * r, .56 + .12 * (1 - r / .34) + hash(c * 20 + i, 3) * .05, Math.sin(a) * r);
      e.rotation.set(-Math.PI / 2 + (hash(c * 20 + i, 4) - .5) * .8, hash(c * 20 + i, 5) * 6.283, (hash(c * 20 + i, 6) - .5) * .8); g.add(e); }
    for (let i = 0; i < 4; i++) { const e = emerald.clone(); e.position.set(.62 + hash(c * 9 + i, 7) * .5, .02 + .02 * i, (hash(c * 9 + i, 8) - .5) * .8); e.rotation.set(-Math.PI / 2, hash(c * 9 + i, 9) * 6.283, 0); g.add(e); }
    return g; });
  // ---- the distress scroll (I25-2): clip 24's East-Hollow scroll (two gold rods, a crimson sheet) with Aaron's blood on it: three dark patches proud of the sheet
  const scroll = new T.Group(); scroll.name = 'scroll'; scene.add(scroll);
  const box = (g, sz, p, c, r = .85, m = 0) => { const o = new T.Mesh(new T.BoxGeometry(...sz), new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m })); o.position.set(...p); o.castShadow = true; g.add(o); return o; };
  const sheet = box(scroll, [.012, .34, 1], [0, 0, 0], 0xa8281e, .8), rods = [-1, 1].map(s => box(scroll, [.04, .42, .04], [0, 0, s * .5], 0xd8b040, .45, .4));
  for (const [y, z, h, d] of [[.07, .18, .1, .26], [-.04, .27, .07, .12], [.1, -.22, .06, .14]]) box(sheet, [.02, h, d], [0, y, z], 0x4c0a0a, .6);
  return { ...sets, stands, chests, scroll, sheet, rods };
}

// ---- frost on a man (I25-3): flat white patches (a few millimetres proud) on the hood's top, the shoulders and the chest's front, as snow that has not melted; the face's frost is painted into his skin plane by the clip
export function addFrost(fig) {
  const white = new T.MeshLambertMaterial({ color: 0xf2f6fa }), added = [];
  fig.updateMatrixWorld(true);
  const patch = (parent, w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), white); m.position.set(x, y, z); m.name = 'frost'; m.receiveShadow = true; parent.add(m); added.push(m); return m; };
  const top = o => { const b = new T.Box3(), m = new T.Box3(); o.children.forEach(c => { if (c.isMesh) { c.geometry.computeBoundingBox(); b.union(m.copy(c.geometry.boundingBox).applyMatrix4(c.matrix)); } }); if (b.isEmpty()) return null; return { y: b.max.y, x: (b.min.x + b.max.x) / 2, z: (b.min.z + b.max.z) / 2, w: Math.min(.5, b.max.x - b.min.x), d: Math.min(.4, b.max.z - b.min.z) }; };
  const h = top(fig.head); if (h) patch(fig.head, h.w * .72, .03, h.d * .6, h.x, h.y + .021, h.z - h.d * .08);
  const c = top(fig.chest ?? fig.torso); if (c) patch(fig.chest ?? fig.torso, c.w * .9, .03, c.d * .9, c.x, c.y + .021, c.z);
  return added;
}
