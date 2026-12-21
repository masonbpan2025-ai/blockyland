/**
 * The ravager's model and sheet, as vanilla draws it: one definition for the game (src/mobs.js spawnRavager) and the
 * films (src/cinema/cineRide.js BEASTS.ravager), so the two cannot drift apart.
 *
 * Source: the client's RavagerModel.createBodyLayer, read from the 1.20.4 client jar (Fabric intermediary class_571)
 * and the 26.1 client jar (net/minecraft/client/model/monster/ravager/RavagerModel): the same numbers in both. The
 * sheet is vanilla's entity/illager/ravager.png (128 x 128; PrismarineJS/minecraft-assets data/1.21.4, the same pixels
 * as the Minecraft Wiki's "Ravager (texture).png"). Its eyes, teeth and nostrils are on the sheet, not modelled.
 * Wiki (https://minecraft.wiki/w/Ravager): 2.2 blocks tall, 1.95 wide (its hitbox; the model is 2.19 tall to the top
 * of its head and narrower than the hitbox).
 */
import * as THREE from 'three';
import { buildVanillaModel, cube } from './mobVisuals/vanillaModel.js';

export const RAVAGER_SKIN_PATH = '/assets/entity/illager/ravager.png';

export const RAVAGER_MODEL = {
  texture: [128, 128],
  parts: [
    { name: 'neck', parent: null, pivot: [0, -7, 5.5], cubes: [cube(68, 73, [-5, -1, -18], [10, 10, 18])] },
    { name: 'head', parent: 'neck', pivot: [0, 16, -17], cubes: [cube(0, 0, [-8, -20, -14], [16, 20, 16]), cube(0, 0, [-2, -6, -18], [4, 8, 4])] },
    { name: 'right_horn', parent: 'head', pivot: [-10, -14, -8], rot: [1.0995574, 0, 0], cubes: [cube(74, 55, [0, -14, -2], [2, 14, 4])] },
    { name: 'left_horn', parent: 'head', pivot: [8, -14, -8], rot: [1.0995574, 0, 0], cubes: [cube(74, 55, [0, -14, -2], [2, 14, 4], { mirror: true })] },
    { name: 'mouth', parent: 'head', pivot: [0, -2, 2], cubes: [cube(0, 36, [-8, 0, -16], [16, 3, 16])] },
    { name: 'body', parent: null, pivot: [0, 1, 2], rot: [Math.PI / 2, 0, 0], cubes: [cube(0, 55, [-7, -10, -7], [14, 16, 20]), cube(0, 91, [-6, 6, -7], [12, 13, 18])] },
    { name: 'right_hind_leg', parent: null, pivot: [-8, -13, 18], cubes: [cube(96, 0, [-4, 0, -4], [8, 37, 8])] },
    { name: 'left_hind_leg', parent: null, pivot: [8, -13, 18], cubes: [cube(96, 0, [-4, 0, -4], [8, 37, 8], { mirror: true })] },
    { name: 'right_front_leg', parent: null, pivot: [-8, -13, -5], cubes: [cube(64, 0, [-4, 0, -4], [8, 37, 8])] },
    { name: 'left_front_leg', parent: null, pivot: [8, -13, -5], cubes: [cube(64, 0, [-4, 0, -4], [8, 37, 8], { mirror: true })] }
  ]
};

/** The sheet's material: a cutout (vanilla's entityCutoutNoCull), its map bound by the caller. */
export function ravagerMaterial() {
  return new THREE.MeshLambertMaterial({ color: 0xffffff, alphaTest: 0.5 });
}

/** The ravager built on one material: { group, parts, cubes } (buildVanillaModel). */
export function createRavagerModel(material = ravagerMaterial()) {
  return buildVanillaModel(RAVAGER_MODEL, { material, name: 'ravager' });
}
