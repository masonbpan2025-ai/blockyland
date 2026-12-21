/**
 * The hoglin's model and its two sheets (the hoglin's and the zoglin's), as vanilla draws them: one definition for the
 * game (src/mobs.js spawnHoglin, which the zoglin spawns through) and the films (src/cinema/cineRide.js BEASTS.hoglin).
 *
 * Source: the client's HoglinModel.createBodyLayer, read from the 26.1 client jar
 * (net/minecraft/client/model/monster/hoglin/HoglinModel) and the 1.21.11 one: the same numbers. The 1.20.4 jar
 * (Fabric intermediary class_4791) has the same model but for the mane, 2 texels further back (pivot z -5, not -7).
 * The zoglin is the same model on its own sheet (26.1 ZoglinRenderer extends AbstractHoglinRenderer, which builds
 * HoglinModel; texture textures/entity/hoglin/zoglin.png).
 * Sheets: vanilla's entity/hoglin/hoglin.png and zoglin.png (128 x 64; PrismarineJS/minecraft-assets data/1.21.4, the
 * same pixels as the Minecraft Wiki's "Hoglin (texture).png" and "Zoglin (texture).png"). The eyes are painted on the
 * head's top face, which the head's 50-degree tilt turns to face forward; the tusks are the two "horns".
 * Wiki (https://minecraft.wiki/w/Hoglin, /w/Zoglin): an adult is 1.4 blocks tall and 1.3965 wide in Java (its hitbox).
 */
import * as THREE from 'three';
import { buildVanillaModel, cube } from './mobVisuals/vanillaModel.js';

export const HOGLIN_SKIN_PATH = '/assets/entity/hoglin/hoglin.png';
export const ZOGLIN_SKIN_PATH = '/assets/entity/hoglin/zoglin.png';

/** The head's rest tilt (vanilla's 0.87266463 rad, 50 degrees nose-down); its tusk attack lifts it to -0.34906584. */
export const HOGLIN_HEAD_REST = 0.87266463;
export const HOGLIN_HEAD_ATTACK = -0.34906584;

export const HOGLIN_MODEL = {
  texture: [128, 64],
  parts: [
    { name: 'body', parent: null, pivot: [0, 7, 0], cubes: [cube(1, 1, [-8, -7, -13], [16, 14, 26])] },
    { name: 'mane', parent: 'body', pivot: [0, -14, -7], cubes: [cube(90, 33, [0, 0, -9], [0, 10, 19], { grow: 0.001 })] },
    { name: 'head', parent: null, pivot: [0, 2, -12], rot: [HOGLIN_HEAD_REST, 0, 0], cubes: [cube(61, 1, [-7, -3, -19], [14, 6, 19])] },
    { name: 'right_ear', parent: 'head', pivot: [-6, -2, -3], rot: [0, 0, -0.6981317], cubes: [cube(1, 1, [-6, -1, -2], [6, 1, 4])] },
    { name: 'left_ear', parent: 'head', pivot: [6, -2, -3], rot: [0, 0, 0.6981317], cubes: [cube(1, 6, [0, -1, -2], [6, 1, 4])] },
    { name: 'right_horn', parent: 'head', pivot: [-7, 2, -12], cubes: [cube(10, 13, [-1, -11, -1], [2, 11, 2])] },
    { name: 'left_horn', parent: 'head', pivot: [7, 2, -12], cubes: [cube(1, 13, [-1, -11, -1], [2, 11, 2])] },
    { name: 'right_front_leg', parent: null, pivot: [-4, 10, -8.5], cubes: [cube(66, 42, [-3, 0, -3], [6, 14, 6])] },
    { name: 'left_front_leg', parent: null, pivot: [4, 10, -8.5], cubes: [cube(41, 42, [-3, 0, -3], [6, 14, 6])] },
    { name: 'right_hind_leg', parent: null, pivot: [-5, 13, 10], cubes: [cube(21, 45, [-2.5, 0, -2.5], [5, 11, 5])] },
    { name: 'left_hind_leg', parent: null, pivot: [5, 13, 10], cubes: [cube(0, 45, [-2.5, 0, -2.5], [5, 11, 5])] }
  ]
};

/** The sheet's material: a cutout (vanilla's entityCutoutNoCull), its map bound by the caller. */
export function hoglinMaterial() {
  return new THREE.MeshLambertMaterial({ color: 0xffffff, alphaTest: 0.5 });
}

/** The hoglin (or the zoglin: the same model) built on one material: { group, parts, cubes } (buildVanillaModel). */
export function createHoglinModel(material = hoglinMaterial(), { name = 'hoglin' } = {}) {
  return buildVanillaModel(HOGLIN_MODEL, { material, name });
}
