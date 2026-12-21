import * as T from 'three';
import { blockTex, blockMaterial, texBox } from '../../../../claudeStage.js';
import { fire } from '../../../../brokenSetsGemini4.js';
import { createMinecraftSword } from '../../../../minecraftWeapons.js';
import { standItem } from '../../../../skillTests/armActingMoves.js';

// Clip 30's war room of excess (STORY.md VI.1: "the great map table ... now covered in red cloth and piled high with roast chickens and towers of golden apples"; the hearth; ten cakes stacked): the Gilded Throne Hall (clip26/hall.js) dressed by hand
// (INVENTIONS I-36): the table with its red wool cloth, the game's cooked chickens and golden apples standing on it (the items, as clip 29's bowl), nine of the game's cakes in a tower (boxes in the cake's own textures; the tenth is Yorick's, set down by the clip),
// a hearth of stone bricks in the north wall with the kit's fire, the carved pumpkin (the game's three pumpkin textures), the golden carrot, the paper and the bell as the game's items. All in the hall's own marks (`at(x, y, z)`).
export const TABLE = { x: 5.5, z: 37.0 }, TOWER = { x: 4.2, z: 36.3 }, HEARTH = { x: 12.5, z: 19.0 }, CAKE = { w: .62, h: .12 };
const sprite = async (name, h) => { const g = await createMinecraftSword(null, name, { length: 1, depth: .05, metalness: 0, roughness: .9 }), mesh = g.children[0]; standItem(mesh.geometry, h); mesh.removeFromParent(); const grp = new T.Group(); grp.name = name; grp.add(mesh); return grp; };
export const makeItem = sprite;
export async function makeCake(tex) { const m = [tex.side, tex.side, tex.top, tex.bottom, tex.side, tex.side].map(t => blockMaterial(t)); const mesh = new T.Mesh(new T.BoxGeometry(CAKE.w, CAKE.h, CAKE.w), m); mesh.castShadow = true; const g = new T.Group(); g.add(mesh); g.name = 'cake'; return g; }
export async function makePumpkin(headBox) {
  const [side, top, face] = await Promise.all(['pumpkin_side.png', 'pumpkin_top.png', 'carved_pumpkin.png'].map(blockTex)), M = t => blockMaterial(t);
  const s = Math.max(headBox.x, headBox.z) * 1.12, mesh = new T.Mesh(new T.BoxGeometry(s, s * .96, s), [M(side), M(side), M(top), M(top), M(side), M(face)]); mesh.castShadow = true;
  const g = new T.Group(); g.name = 'pumpkin'; g.add(mesh); g.userData.size = s; return g;
}
export async function raiseWarRoom({ scene, at, F }) {
  const names = ['red_wool.png', 'oak_planks.png', 'dark_oak_planks.png', 'stone_bricks.png', 'obsidian.png', 'cake_side.png', 'cake_top.png', 'cake_bottom.png', 'oak_log.png'];
  const [wool, plank, dark, brick, obs, cakeSide, cakeTop, cakeBottom, log] = await Promise.all(names.map(blockTex)), M = t => blockMaterial(t);
  const grp = new T.Group(); grp.name = 'warRoom'; scene.add(grp);
  const box = (size, p, mat) => texBox(grp, size, at(...p), mat);
  const TT = F + .86;                                                                                  // the table's top (cloth included)
  box([6.0, .12, 2.4], [TABLE.x, F + .76, TABLE.z], M(plank));
  for (const [dx, dz] of [[-2.8, -1.0], [2.8, -1.0], [-2.8, 1.0], [2.8, 1.0]]) box([.24, .72, .24], [TABLE.x + dx, F + .36, TABLE.z + dz], M(dark));
  box([6.5, .05, 2.8], [TABLE.x, F + .84, TABLE.z], M(wool));                                           // the red cloth, over the edges
  box([.05, .5, 2.8], [TABLE.x - 3.25, F + .6, TABLE.z], M(wool)); box([.05, .5, 2.8], [TABLE.x + 3.25, F + .6, TABLE.z], M(wool));
  // the food: the game's cooked chickens and golden apples standing on the cloth
  const food = [['cooked_chicken', .36, 6.5, 36.2], ['cooked_chicken', .36, 7.4, 37.6], ['cooked_chicken', .34, 8.3, 36.4], ['cooked_chicken', .36, 5.7, 37.9], ['cooked_chicken', .34, 2.7, 37.6],
    ['golden_apple', .2, 6.0, 36.9], ['golden_apple', .2, 6.9, 36.3], ['golden_apple', .2, 7.8, 37.2], ['golden_apple', .2, 8.6, 37.5], ['golden_apple', .2, 5.2, 36.5], ['golden_apple', .2, 2.9, 36.4], ['golden_apple', .2, 3.4, 38.0]];
  for (const [n, h, x, z] of food) { const it = await sprite(n, h); it.position.set(...at(x, TT, z)); it.rotation.y = (x * 7 + z * 3) % .6 - .3; grp.add(it); }
  // nine cakes of the tower (the tenth is Yorick's)
  const cakeTex = { side: cakeSide, top: cakeTop, bottom: cakeBottom }, cakes = [];
  for (let i = 0; i < 9; i++) { const c = await makeCake(cakeTex); c.position.set(...at(TOWER.x, TT + CAKE.h / 2 + i * CAKE.h, TOWER.z)); c.rotation.y = i * .13; grp.add(c); cakes.push(c); }
  const towerTop = TT + 9 * CAKE.h;                                                                    // where the tenth stands
  // the hearth: a brick frame in the north wall, a dark back, the kit's fire and its glow
  const hz = HEARTH.z, hx = HEARTH.x;
  box([4.4, .5, .9], [hx, F + 2.95, hz + .1], M(brick)); box([.8, 2.7, .9], [hx - 1.8, F + 1.35, hz + .1], M(brick)); box([.8, 2.7, .9], [hx + 1.8, F + 1.35, hz + .1], M(brick));
  box([3.0, 2.5, .3], [hx, F + 1.25, hz - .25], M(obs)); box([3.0, .15, 1.0], [hx, F + .08, hz + .3], M(brick)); box([4.4, .12, 1.4], [hx, F + .06, hz + .55], M(brick));
  const fireAt = at(hx, F + .22, hz + .35), flame = fire(scene, fireAt, { size: 1.5, light: 0, color: [0xe8902a, 0xd85a14, 0xa02810] }); for (const c of [...flame.children]) if (c.isLight) flame.remove(c); flame.children.forEach((c, i) => { if (c.material) { const core = i < 3, tip = i >= 8; c.material.blending = T.NormalBlending; c.material.color.set(core ? 0xf5a02c : tip ? 0xb83810 : 0xe06a1a); c.material.opacity = core ? .8 : .72; c.material.needsUpdate = true; } });   // no glare (2026-12-11): the kit's additive flames stack to white at a close lens; dimmed, they stay orange
  for (const dx of [-.7, 0, .7]) { const l = texBox(grp, [.2, .2, 1.0], at(hx + dx, F + .26, hz + .3), M(log)); l.rotation.y = dx * .6; }
  const glow = new T.PointLight(0xff9a4a, 0, 16, 1.5); glow.position.set(...at(hx, F + 1.1, hz + 1.3)); scene.add(glow);
  return { grp, cakes, towerTop, TT, flame, glow, fireAt, fireAtHall: [hx, F + .6, hz + .4], hearthSource: { at: glow.position.toArray(), kind: 'fire', color: '#ff9a50', intensity: 5 }, cakeTex };
}
/** The watch-bell's post on Qi's sand: two oak logs and a crossbeam, an iron hook, the game's bell hung from it. `at(x, y, z)` on the ground `gy`. -> { grp, bellAt, bell } */
export async function raiseBellPost({ scene, at, gy, x = 60, z = 24 }) {
  const [log, plank] = await Promise.all(['oak_log.png', 'oak_planks.png'].map(blockTex)), M = t => blockMaterial(t), grp = new T.Group(); grp.name = 'bellPost'; scene.add(grp);
  for (const dz of [-.95, .95]) texBox(grp, [.34, 3.1, .34], at(x, gy + 1.55, z + dz), M(log));
  texBox(grp, [.3, .3, 2.6], at(x, gy + 3.0, z), M(plank));
  for (const dz of [-.95, .95]) { const b = texBox(grp, [.2, .2, 1.1], at(x, gy + 2.2, z + dz * 1.0), M(plank)); b.rotation.x = dz * .6; }
  const bell = await sprite('bell', .55); bell.position.set(...at(x, gy + 1.9, z)); bell.rotation.y = 0; grp.add(bell);
  const hook = texBox(grp, [.06, .5, .06], at(x, gy + 2.75, z), M(plank));
  return { grp, bell, bellAt: [x, gy + 1.95, z], x, z, gy };
}
