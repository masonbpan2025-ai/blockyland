import * as T from 'three';
import { BLOCKS } from '../../../../../blocks.js';
import { createMinecraftSword } from '../../../../minecraftWeapons.js';
import { standItem } from '../../../../skillTests/armActingMoves.js';
import { buildGoldport, landPlan2 } from '../../sets.js';
import * as K from '../common.js';

// Clip 2's places (I.2): Qi's quay and Florin's villa as episode 1 builds them (the world's own blocks, the game's water by meshWorld(..., { water: 'game' }) in K.buildWorld), and Goldport's palace steps
// from episode 2's sets (sets.js goldport) in the same world: the steps are 64 m west of the quay (CONTINUITY 2.3), so the film cuts to them. Noon: episode 1's LIGHT_I, its shadow box moved to where each shot is.
// Hand-made things (clips/INVENTIONS.md I2-1..): the iron door's leaf (the game's iron-door textures on a hinged leaf), the chests (the game's chest textures on boxes), the stacks of chests.
export const F = 4;
const KEYS = { e2Quay: [99, 4, 60], e2Steps: [30, 4, 32], e2Gate: [89, 4, 74] };
for (const [k, focus] of Object.entries(KEYS)) K.SCENE_LIGHT[k] = { place: 'qi', focus, fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 26 }; // (in this page's memory only: episode 1's file is not edited)
export const STACKS = [[90.2, 81.9], [88.8, 81.9], [87.4, 81.9]]; // inside the villa, south of the porters' way: the base chest of each stack (porters set theirs on top)
export const DOOR = { x: 85.5, hinge: 77.0, width: 3, from: 77, to: 80 };
export const CHEST = { w: .56, h: .5, d: .46 };

export async function makeSets() {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: ['qi'], edit: st => { buildGoldport(st); } });
  const { stage } = W, { scene } = stage;
  // the land round Goldport too (one land with Qi): its entry joins the plan the world made for Qi, before gameLook reads it
  if (stage.landPlan) stage.landPlan.places.push(...landPlan2(['goldport']).places);
  stage.groundPlane.material.color.set(0xd6c58e);
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  const at = (x, y, z) => K.placeAt('qi', [x, y, z]);
  // (B-28) the night flashes' sky: the game's own at midnight, the sun below the horizon (as episode 1's clip 15, its sets.js:140 sunDirection: the moon), the day's from the light's sun otherwise
  const NIGHT_SKY = new T.Vector3(.58, -.18, -.78).normalize(); let night = false;
  K.gameLook(stage, { sunDirection: () => (night ? NIGHT_SKY : null) });
  let key = null;
  const keyOf = name => (name === 'steps' ? 'e2Steps' : name === 'porters' || name === 'gate' || name === 'slam' ? 'e2Gate' : 'e2Quay');
  const light = (site, t, shot, flash = null) => { const k = flash?.key ?? keyOf(shot); night = !!flash?.night; if (k !== key) { key = k; K.applyLight(stage, flash?.L ?? K.LIGHT_I, k); } };   // (B-28: a flash brings its own key and light: clip02/flash.js, the night)
  // the doorway of the villa's west wall (x 85, z 77-79): how high it is, from the blocks
  const w = stage.world; let doorH = 0; { const [wx, , wz] = at(85.5, 0, 78.5); while (w.getVoxel(Math.floor(wx), F + doorH, Math.floor(wz)) === 0 && doorH < 8) doorH++; }
  doorH = Math.max(3, doorH);
  const loader = new T.TextureLoader();
  const tex = async name => { const t = await loader.loadAsync(`/assets/blocks/${name}.png`); t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; t.colorSpace = T.SRGBColorSpace; return t; };
  const [irB, irT, cFront, cSide, cTop] = await Promise.all(['iron_door_bottom', 'iron_door_top', 'chest_front', 'chest_side', 'chest_top'].map(tex));
  // ---- the iron door's leaf: hinged at the north jamb, standing in the doorway when shut (the game's iron-door textures, one block a piece), ajar at the start
  const leaf = new T.Group(); scene.add(leaf); leaf.position.set(...at(DOOR.x, F, DOOR.hinge));
  const matB = new T.MeshStandardMaterial({ map: irB, roughness: .55, metalness: .5 }), matT = new T.MeshStandardMaterial({ map: irT, roughness: .55, metalness: .5 });
  for (let i = 0; i < DOOR.width; i++) for (let j = 0; j < doorH; j++) { const m = new T.Mesh(new T.BoxGeometry(.12, 1, 1), j % 2 ? matT : matB); m.position.set(0, j + .5, i + .5); m.castShadow = m.receiveShadow = true; leaf.add(m); }
  const setLeaf = open => { leaf.rotation.y = open; }; // 0 shut (along +z); positive: swung into the room (toward +x)
  setLeaf(Math.PI / 2);
  // ---- chests: the game's chest textures on a box (front toward +z of the group)
  const chestMats = [cSide, cSide, cTop, cTop, cFront, cSide].map(t => new T.MeshStandardMaterial({ map: t, roughness: .8 }));
  const chest = () => { const g = new T.Group(); const m = new T.Mesh(new T.BoxGeometry(CHEST.w, CHEST.h, CHEST.d), chestMats); m.castShadow = m.receiveShadow = true; g.add(m); return g; };
  const stacks = STACKS.map(([x, z]) => { const c = chest(); c.position.set(...at(x, F + CHEST.h / 2, z)); c.rotation.y = Math.PI; scene.add(c); return c; }); // (fronts toward the door, north)
  const carried = [0, 1, 2].map(() => { const c = chest(); c.visible = false; scene.add(c); return c; });
  // ---- the game's items as things (armActingMoves.js standItem)
  const itemGeo = async (name, size) => { const g = await createMinecraftSword(null, name, { length: 1, depth: .05, metalness: 0, roughness: .9 }); const m = g.children[0]; standItem(m.geometry, size); return m; };
  const paperMesh = await itemGeo('paper', .36);
  const scroll = new T.Group(); scroll.add(new T.Mesh(paperMesh.geometry, paperMesh.material)); scene.add(scroll);
  const FLAT = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0));
  return { stage, scene, at, W, light, F, leaf, setLeaf, doorH, chest, stacks, carried, scroll, FLAT, keyOf };
}
