import * as T from 'three';
import { BLOCKS } from '../../../../../blocks.js';
import { createMinecraftSword } from '../../../../minecraftWeapons.js';
import { standItem } from '../../../../skillTests/armActingMoves.js';
import { createMapData, exploreMap, MAP_SIZE } from '../../../../../maps.js';
import * as K from '../common.js';

// Clip 1's place (I.1): East-Hollow, episode 1's Eastern Keep (the world's small timber-and-cobble hall at eastPalace, its door made bigger as clip 20 does, B-59), at grey dawn, lit
// by what is in it: its door's grey light and the game's torches. Its furniture is as plain as the story says: a chair and a desk fitted to the sitting pose, a pile of unopened scrolls
// (the game's paper), the cracked map (the game's map), the signet (the game's copper ingot: bronze), the wax. clips/INVENTIONS.md lists what is hand-made.
export const DAWN = { sun: [.55, .2, .8], sunColor: 0xdfe1e6, sunI: .85, exposure: 1.45, hemiSky: 0xaab4c6, hemiGround: 0x6c6660, hemiI: 1.15,
  top: 0x7d8799, horizon: 0xb9bec7, glow: 0xdadde3, fog: 0x9fa6b0, hills: 0x6e788a };
export const HALL = { floor: 4 }; // (the hall's inside, from the voxels: x 65-71, z -38 to -35, floor y 4, four blocks high, a one-block dais along the back (z -38); its door in the south wall)
const LANTERNS = [[70.5, 5, -37.5], [65.5, 5, -37.5]]; // the game's torch blocks: both ends of the dais

export async function makeSets() {
  let VOX = null;   // (the user's note, 2026-12-14: the hall's lens is placed from the voxels, solidAt below)
  const W = await K.buildWorld({ gameLand: true, merge: true, places: ['eastPalace'], edit: st => {
    VOX = st.world;
    // B-59 (README guideline 2, "Lay the set out so the paths cannot collide"), as clip 20: the door made bigger in the world's own blocks, 5 m wide (x 66-70) and 4 m high
    const set = (x, y, z, id) => { const [wx, , wz] = K.placeAt('eastPalace', [x + .5, y + .5, z + .5]); st.world.getChunk(Math.floor(Math.floor(wx) / 16), Math.floor(Math.floor(wz) / 16))?.setVoxel((Math.floor(wx) % 16 + 16) % 16, y, (Math.floor(wz) % 16 + 16) % 16, id); };
    for (let x = 66; x <= 70; x++) for (let y = 4; y <= 7; y++) set(x, y, -34, 0);
    for (const [x, y, z] of LANTERNS) set(Math.floor(x), y, Math.floor(z), BLOCKS.TORCH);
    // B-28 (2026-12-14): the grounds of the three flashes under the Herald's news, inside East-Hollow's own box (x 32..95, z -80..-1), cleared of anything standing and
    // grassed so every foot is on the land at y 4: the border hamlet the raiders overrun (x 31..57, z -80..-30, its three huts north of where the villagers break), Chu's
    // field (x 75..95, z -80..-50) and the yard where a realm's lord tosses the decree back (x 38..54, z -24..-8). Each is out of the others' lenses.
    const clear = (x0, z0, x1, z1) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { set(x, 2, z, BLOCKS.DIRT); set(x, 3, z, BLOCKS.GRASS); for (let y = 4; y <= 16; y++) set(x, y, z, 0); } };
    clear(32, -80, 57, -30); clear(75, -80, 95, -50); clear(38, -24, 54, -8);
    const hut = (x0, z0, x1, z1, door) => { // a peasant's hut: oak-plank walls on a cobblestone course, a spruce-plank roof in two steps, a door's gap
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { if (x === x0 || x === x1 || z === z0 || z === z1) { set(x, 4, z, BLOCKS.COBBLESTONE); set(x, 5, z, BLOCKS.OAK_PLANKS); set(x, 6, z, BLOCKS.OAK_PLANKS); } set(x, 7, z, BLOCKS.SPRUCE_PLANKS); }
      for (let x = x0 + 1; x < x1; x++) for (let z = z0 + 1; z < z1; z++) set(x, 8, z, BLOCKS.SPRUCE_PLANKS);
      for (const [x, z] of door) { set(x, 4, z, 0); set(x, 5, z, 0); }
    };
    hut(32, -78, 35, -73, [[35, -75]]); hut(49, -77, 53, -72, [[49, -74]]); hut(32, -70, 35, -66, [[35, -68]]); hut(50, -69, 54, -65, [[50, -67]]);
  } });
  const { stage } = W, { scene } = stage;
  stage.groundPlane.material.color.set(0x5d7a3e);
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  const at = place => (x, y, z) => K.placeAt(place, [x, y, z]);
  const eastAt = at('eastPalace'), F = HALL.floor;
  K.gameLook(stage);
  // the light: the hall's key, and one for each flash's ground (B-28: the sun's shadow box on the figures there), in this page's memory only (episode 1's file is untouched)
  for (const [k, focus] of Object.entries({ e2Raid: [44, 4, -60], e2Chu: [85, 4, -63], e2Toss: [46, 4, -16] })) K.SCENE_LIGHT[k] = { place: 'eastPalace', focus, fogNear: 90, fogFar: 420, horizon: 0xd6e2ea, shadow: 26 };
  let lit = null;
  const light = (site, t, key = 'eastKeep') => { if (lit !== key) { lit = key; K.applyLight(stage, DAWN, key); } };
  // ---- the hall's light: the door's grey dawn, a lamp's warmth at each torch
  const door = new T.PointLight(0xcfd9e8, 10, 9, 1.5); door.position.set(...eastAt(68.5, F + 2.2, -33.4)); scene.add(door);
  const fill = new T.PointLight(0xdfe4ee, 5, 10, 1.4); fill.position.set(...eastAt(68.5, F + 2.9, -35.6)); scene.add(fill);
  const lamps = LANTERNS.map(([x, y, z]) => { const l = new T.PointLight(0xffb066, 5.5, 6.5, 1.6); l.position.set(...eastAt(Math.floor(x) + .5, y + .6, Math.floor(z) + .5)); scene.add(l); return l; });
  // ---- the chair (fitted to Ilian's sitting pose as clip 20's throne is, B-59: seat top .33, a footrest .15, the back behind him) and the desk (top .76, over his knees)
  const wd = (c, r = .85) => new T.MeshStandardMaterial({ color: c, roughness: r }), dark = wd(0x422c1a), mid = wd(0x5c4028), cush = wd(0x6c2424), top = wd(0x6a4a2a);
  const box = (parent, w, h, d, x, y, z, m) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const chair = new T.Group(); scene.add(chair); chair.position.set(...eastAt(68.2, F, -36.55)); chair.rotation.y = Math.PI;
  // (the grip sweep, 2026-12-16, B-69: the arms stood at 0.35-0.41 m from the middle, and his left forearm, hanging at his side, was 27-28 cm inside the left one. Measured over
  //  every move he makes in it (build-critic/clip01/seat/seat.mjs, every 2nd frame of the clip): his body reaches 0.53 m to the side between the seat and 0.8 m up, so the arms are
  //  side boards from the floor at 0.64-0.70 m, 0.11 m clear of him, and the back as wide as they are; the seat, the cushion and the footrest as before)
  box(chair, .7, .30, .63, 0, .15, .115, mid); box(chair, .7, .03, .63, 0, .315, .115, cush); box(chair, 1.4, 1.1, .12, 0, .55, .42, dark);
  for (const sx of [-1, 1]) box(chair, .06, .63, .6, sx * .67, .315, .12, dark);
  box(chair, .5, .15, .3, 0, .075, -.35, mid);
  const desk = new T.Group(); scene.add(desk); desk.position.set(...eastAt(68.2, F, -35.85));
  box(desk, 1.3, .06, .6, 0, .73, 0, top); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(desk, .07, .7, .07, sx * .6, .35, sz * .25, dark);
  // ---- the game's items, as things (armActingMoves.js standItem: the sprite's geometry stood upright and centred)
  const itemGeo = async (name, size) => { const g = await createMinecraftSword(null, name, { length: 1, depth: .05, metalness: 0, roughness: .9 }); const m = g.children[0]; standItem(m.geometry, size); return m; };
  const paper = await itemGeo('paper', .3), signetMesh = await itemGeo('copper_ingot', .17);
  const FLAT = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0));
  const mk = (src, geoScale = 1) => { const m = new T.Mesh(src.geometry, src.material); m.castShadow = true; m.scale.setScalar(geoScale); return m; };
  // the signet in Ilian's fist; the wax of each decree, shown from its stamp on
  const signet = new T.Group(); signet.add(mk(signetMesh)); scene.add(signet);
  const waxMat = new T.MeshStandardMaterial({ color: 0xb02a22, roughness: .45 });
  const sheets = [], waxes = [];
  const SHEET_AT = [[67.95, -35.9], [68.18, -35.9], [67.72, -35.9]];
  for (const [x, z] of SHEET_AT) {
    const s = mk(paper, .72); s.quaternion.copy(FLAT); s.position.set(...eastAt(x, F + .765, z)); scene.add(s); sheets.push(s);
    const w = new T.Mesh(new T.CylinderGeometry(.04, .045, .012, 14), waxMat); w.position.set(...eastAt(x, F + .774, z)); w.visible = false; scene.add(w); waxes.push(w);
  }
  // the pile of unopened scrolls: sheets laid in layers, each turned a little (a still heap, not an animation)
  const PILE = { x: 65.95, z: -36.6, top: F + 1.15 };
  const pile = new T.Group(); scene.add(pile); pile.position.set(...eastAt(PILE.x, F, PILE.z));
  for (let layer = 0; layer < 12; layer++) for (let k = 0; k < 4; k++) {
    const m = mk(paper, 1), a = (layer * 1.7 + k * 1.571), r = .1 + .07 * ((layer + k * 3) % 3);
    m.quaternion.setFromEuler(new T.Euler(-Math.PI / 2 + .05 * Math.sin(layer * 2.3 + k), a, .06 * Math.cos(layer + k * 1.9), 'YXZ')); m.position.set(Math.cos(a * 1.3) * r, .05 + layer * .093 + k * .012, Math.sin(a * 1.3) * r); pile.add(m);
  }
  // the armload the Herald brings: a bundle of sheets in his hands, set on the pile's top
  const armload = new T.Group(); scene.add(armload); armload.visible = false;
  for (let i = 0; i < 5; i++) { const m = mk(paper, 1); m.position.set(0, .02 * i, .015 * i); m.rotation.z = (i - 2) * .06; armload.add(m); }
  // B-28: the sealed decree a realm's lord tosses back, unopened (the toss flash): one sheet of the game's paper, its red wax on its face
  const decree = new T.Group(); decree.add(mk(paper, 1)); { const w = new T.Mesh(new T.CylinderGeometry(.045, .05, .014, 14), waxMat); w.rotation.x = Math.PI / 2; w.position.set(0, -.02, .012); decree.add(w); } decree.visible = false; scene.add(decree);
  // the cracked map on the west wall, beside the pile: the game's own map (src/maps.js: createMapData and exploreMap draw the land round East-Hollow as the game's map shows it), in a plain frame, a few thin dark cracks across it
  const md = createMapData(...[eastAt(68, 0, -36)].map(p => [p[0], p[2]]).flat(), 2); exploreMap(md, stage.world, ...[eastAt(68, 0, -36)].map(p => [p[0], p[2]]).flat(), { columns: MAP_SIZE, top: 63 });
  const cv = document.createElement('canvas'); cv.width = cv.height = MAP_SIZE; const cx = cv.getContext('2d'), img = cx.createImageData(MAP_SIZE, MAP_SIZE);
  for (let i = 0; i < MAP_SIZE * MAP_SIZE; i++) { const c = md.colors[i], o = c ? [(c >> 16) & 255, (c >> 8) & 255, c & 255] : [214, 196, 150]; img.data.set([...o, 255], i * 4); }
  cx.putImageData(img, 0, 0);
  const tex = new T.CanvasTexture(cv); tex.magFilter = T.NearestFilter; tex.colorSpace = T.SRGBColorSpace;
  const wall = new T.Group(); scene.add(wall); wall.position.set(...eastAt(65.04, F + 1.75, -34.7)); wall.rotation.y = Math.PI / 2;
  const face = new T.Mesh(new T.PlaneGeometry(1.1, 1.1), new T.MeshStandardMaterial({ map: tex, roughness: .9 })); face.position.z = .02; wall.add(face);
  for (const [w, h, x, y] of [[1.2, .06, 0, .58], [1.2, .06, 0, -.58], [.06, 1.1, -.58, 0], [.06, 1.1, .58, 0]]) box(wall, w, h, .05, x, y, .02, top);
  const crack = wd(0x1a1410, .9);
  for (const [x, y, rz] of [[-.28, .3, .6], [-.1, .12, -.7], [.1, -.06, .5], [.3, -.26, -.6]]) { const c = box(wall, .42, .016, .01, x, y, .035, crack); c.rotation.z = rz; }
  const update = t => {};
  // solidAt(x, y, z): is the block at the place's (x, z) and the world's y solid? (null: the world is not kept)
  const solidAt = (x, y, z) => { const [wx, , wz] = K.placeAt('eastPalace', [x, y, z]); const c = VOX?.getChunk?.(Math.floor(Math.floor(wx) / 16), Math.floor(Math.floor(wz) / 16)); return c ? c.getVoxel((Math.floor(wx) % 16 + 16) % 16, Math.floor(y), (Math.floor(wz) % 16 + 16) % 16) !== 0 : null; };
  return { stage, scene, at, W, light, update, eastAt, F, solidAt, chair, desk, signet, sheets, waxes, pile, PILE, armload, decree, SHEET_AT, FLAT, lamps, lightSources: [
    { at: eastAt(68.5, F + 2.2, -33.4), kind: 'window', color: '#cfd9e8', intensity: 10 },
    ...LANTERNS.map(([x, y, z]) => ({ at: eastAt(Math.floor(x) + .5, y + .6, Math.floor(z) + .5), kind: 'lamp', color: '#ffb066', intensity: 6 }))] };
}
