import * as T from 'three';
import { placeAt3, G0 } from '../../sets.js';
import { blockTex, blockMaterial, texBox } from '../../../../claudeStage.js';
import * as K from '../common.js';
import { makeSets as makeBase } from '../clip26/sets.js';

// Clip 31's world (row 27 of PLAN.md, VI.1c: the war room's door): clip 26's world (sets.js: Goldport's Gilded Throne Hall and, 1.6 km off, clip 1's chambers with its torchlit corridor, imported unchanged) with two additions (INVENTIONS I-37):
//   the hall's main door, the 7 x 7 m opening in the west wall (z 29..36), given its two big oak leaves: boxes in the game's own oak_door_bottom / oak_door_top textures, one cell to a metre, hinged on the two jambs; they stand open into the hall
//   (OPEN) and swing shut (0) as the game's door does, `setDoors(angle)`;
//   the brick wall across clip 1's doorway for the 9-frame flash (twelve half-block stone bricks, four courses of three at x -4.75, as clip 32's last frame), with the corridor's own wall torches.
export const OPEN = 80 * Math.PI / 180;
export const LEAF_X = -17.8, HINGE_N = 29.0, HINGE_S = 36.0, LEAF_W = 3.5, LEAF_H = 7;
export async function makeSets() {
  const B = await makeBase();
  const { scene, at, F } = B;
  const CORR = (x, y, z) => placeAt3('chambers', [x, y, z]);
  K.SCENE_LIGHT.e3Corr = { focus: CORR(-4, 6, -1), fogNear: 60, fogFar: 300, horizon: 0x0e1224, shadow: 14 };
  // the corridor's two wall torches (clip 1's: warm, range 5) and the wall's own warm fill
  for (const p of [[-1.9, G0 + 2.9, -6.5], [-1.9, G0 + 2.9, 1.5]]) { const l = new T.PointLight(0xffa860, 4.5, 5.0, 1.6); l.position.set(...CORR(...p)); scene.add(l); }
  // the brick wall across the doorway: twelve half-block bricks, four courses of three
  const brickM = blockMaterial(await blockTex('stone_bricks.png')), bricks = new T.Group(); scene.add(bricks); bricks.visible = false;
  for (let j = 0; j < 4; j++) for (const z of [-2.0, -1.5, -1.0]) texBox(bricks, [.5, .5, .5], CORR(-4.75, G0 + .25 + .5 * j, z), brickM);
  // the oak leaves
  const [lo, up] = await Promise.all([blockTex('oak_door_bottom.png'), blockTex('oak_door_top.png')]), mats = [blockMaterial(lo), blockMaterial(up)];
  const leaf = (hz, dir) => {
    const g = new T.Group(); g.position.set(...at(LEAF_X, F, hz)); scene.add(g);
    const cw = LEAF_W / 4;
    for (let r = 0; r < LEAF_H; r++) for (let c = 0; c < 4; c++) texBox(g, [.25, 1, cw], [0, r + .5, dir * (c + .5) * cw], mats[r >= 5 ? 1 : 0]);
    g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    return g;
  };
  const north = leaf(HINGE_N, 1), south = leaf(HINGE_S, -1);
  /** both leaves at the angle `a` from the wall plane: 0 is shut, OPEN stands them into the hall */
  const setDoors = a => { north.rotation.y = a; south.rotation.y = -a; };
  setDoors(OPEN);
  return { ...B, CORR, G0, bricks, setDoors, north, south };
}
