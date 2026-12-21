/**
 * Vanilla entity models written as vanilla lists them, and the one builder the game and the films both use.
 *
 * A model is data in vanilla's own model space, so its numbers can be compared one for one with the client's
 * `createBodyLayer` (texels, y DOWN, the head toward -z, the root's parts measured from 24 texels above the ground):
 *
 *   {
 *     texture: [w, h],                                   // the sheet's size in pixels
 *     parts: [{ name, parent,                            // parent: another part's name, or null for the model root
 *               pivot: [x, y, z], rot?: [x, y, z],       // PartPose: the offset from the parent, and its turn (radians)
 *               cubes: [{ uv: [u, v], origin: [x, y, z], size: [w, h, d], grow?, mirror? }] }]
 *   }
 *
 * `buildVanillaModel` turns it into three.js groups in this project's frame: x the same (+x is the mob's left), y up
 * from the ground, z = -vanilla z (the mob faces +z), one texel = 1/16 block. Each cube's six faces take vanilla's box
 * layout on the sheet (`vanillaFaceRects`), so a vanilla texture lands where the game draws it.
 */
import * as THREE from 'three';
import { setDepthStep } from '../outfitLayers.js';

/** Vanilla draws a model's root 24 texels (1.5 blocks) above the entity's feet (its renderer's translate(0, -1.501, 0)). */
export const VANILLA_ROOT_Y = 24;

/**
 * Flat cubes: a size of 0 on an axis (the frog's hands, feet, tongue and the floors of its mouth). Three things make
 * them flicker or go black unless the builder sees to them (the user, 2026-12-03, of the giant frog on episode 1's cast
 * page: "the frog's feet has clear flickering issue"; measured in outputs/broken-blocks/episode 1 - Ashes of the
 * Oath/build-critic/round-02/FLICKER.md):
 *  - three's BoxGeometry gives BOTH faces of a box with a size of 0 the normal of the negative side (its buildPlane
 *    reads `depth > 0 ? 1 : -1`), so a flat foot's top was lit as a face turned to the ground: no sun, nearly black.
 *    vanillaCubeGeometry gives every face the normal of its own side, as vanilla's ModelPart.Cube does;
 *  - a model built here stands on the ground (y = 0) and a flat hand or foot lies IN the ground's plane: the two take
 *    turns in the depth buffer as the camera or the figure moves (stripes over the foot that crawl). Vanilla's renderer lifts
 *    every model 1/1000 block (translate(0, -1.501, 0)), which puts the frog's feet 0.375 mm over the ground; the builder
 *    keeps boxes standing on the ground, where the game and the films stand them, and gives that millimetre to its flat
 *    cubes, the only parts it shows on (the game's frog had its feet 0.6 mm under the block it stood on, hidden);
 *  - and each flat cube is drawn FLAT_STEP depth steps closer (outfitLayers.js setDepthStep, on its own draw only: the
 *    sheet's material is shared), so it wins over the ground or the body it lies on at any distance, a millimetre or
 *    none apart (a film sets its beasts' lowest point on the ground: cineRide.js).
 */
export const VANILLA_LIFT = 1 / 1000;
export const FLAT_STEP = -2;
/** A cube with a size of 0 on an axis (after its grow). */
export const isFlatCube = cube => Math.min(...cube.size.map(s => s + 2 * (cube.grow ?? 0))) <= 1e-9;
/** The normal of each face, in BoxGeometry's order (+x, -x, +y, -y, +z, -z). */
const FACE_NORMALS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

/**
 * Vanilla's box layout for a cube at [u, v] of [w, h, d] texels, as three's BoxGeometry orders its faces (+x, -x, +y,
 * -y, +z, -z) for a model facing +z. Each rectangle is in sheet pixels (top-left origin); `flipU` / `flipV` say the
 * face shows it mirrored. Worked from vanilla's ModelPart.Cube: the strip at u is the mob's right side (-x), the one
 * after the front its left (+x); the top's first row lies at the back; the bottom (u + d + w) is turned the other way
 * from three's; a mirrored cube swaps the two sides and shows every face mirrored.
 */
export function vanillaFaceRects(u, v, w, h, d, mirror = false) {
  const left = { x: u + d + w, y: v + d, w: d, h }, right = { x: u, y: v + d, w: d, h };
  const faces = [
    mirror ? right : left,
    mirror ? left : right,
    { x: u + d, y: v, w, h: d },
    { x: u + d + w, y: v, w, h: d, flipV: true },
    { x: u + d, y: v + d, w, h },
    { x: u + d + w + d, y: v + d, w, h }
  ];
  return mirror ? faces.map(f => ({ ...f, flipU: true })) : faces;
}

/** A cube's geometry, centred on its own middle, its size grown by `grow` on every side (vanilla's CubeDeformation, which leaves the layout alone). */
export function vanillaCubeGeometry(cube, texture, scale = 1 / 16, rects = null) {
  const [w, h, d] = cube.size, g = cube.grow ?? 0, [texW, texH] = texture;
  const geo = new THREE.BoxGeometry((w + 2 * g) * scale, (h + 2 * g) * scale, (d + 2 * g) * scale);
  const uv = geo.attributes.uv;
  (rects ?? vanillaFaceRects(cube.uv[0], cube.uv[1], w, h, d, !!cube.mirror)).forEach((r, f) => {
    let u0 = r.x / texW, u1 = (r.x + r.w) / texW, top = 1 - r.y / texH, bottom = 1 - (r.y + r.h) / texH;
    if (r.flipU) [u0, u1] = [u1, u0];
    if (r.flipV) [top, bottom] = [bottom, top];
    const b = f * 4;
    uv.setXY(b, u0, top); uv.setXY(b + 1, u1, top); uv.setXY(b + 2, u0, bottom); uv.setXY(b + 3, u1, bottom);
  });
  uv.needsUpdate = true;
  // each face the normal of its own side (BoxGeometry turns both faces of a flat box to the negative side: see FLAT_STEP)
  const n = geo.attributes.normal;
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) n.setXYZ(f * 4 + k, ...FACE_NORMALS[f]);
  n.needsUpdate = true;
  return geo;
}

/** Where a part's pivot lies in this project's frame, relative to its parent (in blocks at `scale`). */
export function vanillaPivot(part, scale = 1 / 16) {
  const [x, y, z] = part.pivot;
  return [x * scale, (part.parent ? -y : VANILLA_ROOT_Y - y) * scale, -z * scale];
}

/** A part's turn in this project's frame: vanilla applies z, then y, then x (rotationZYX); y and z change sign with the axes. */
export function vanillaTurn(part) {
  const [x = 0, y = 0, z = 0] = part.rot ?? [];
  return new THREE.Euler(x, -y, -z, 'ZYX');
}

/** A cube's middle relative to its part's pivot, in this project's frame. */
export function vanillaCubeCentre(cube, scale = 1 / 16) {
  const [ox, oy, oz] = cube.origin, [w, h, d] = cube.size;
  return [(ox + w / 2) * scale, -(oy + h / 2) * scale, -(oz + d / 2) * scale];
}

/**
 * Build a vanilla model. Returns { group, parts, cubes }: `parts[name]` is the part's group, placed at its pivot and
 * turned as vanilla turns it (an animation turns that group, as vanilla turns the ModelPart); `cubes[name]` its meshes,
 * named after the part (the second and later cubes `name#1`, `name#2`). `material` is every cube's (one sheet).
 */
export function buildVanillaModel(model, { material = null, scale = 1 / 16, name = 'mob' } = {}) {
  const group = new THREE.Group();
  group.name = name;
  const parts = {}, cubes = {};
  for (const part of model.parts) {
    const holder = new THREE.Group();
    holder.name = part.name;
    holder.position.set(...vanillaPivot(part, scale));
    holder.rotation.copy(vanillaTurn(part));
    (part.parent ? parts[part.parent] : group).add(holder);
    parts[part.name] = holder;
    cubes[part.name] = (part.cubes ?? []).map((cube, i) => {
      const mesh = new THREE.Mesh(vanillaCubeGeometry(cube, model.texture, scale), material);
      mesh.name = i ? `${part.name}#${i}` : part.name;
      mesh.position.set(...vanillaCubeCentre(cube, scale));
      holder.add(mesh);
      if (isFlatCube(cube)) { mesh.userData.flat = true; setDepthStep(mesh, FLAT_STEP); }
      return mesh;
    });
  }
  // vanilla's millimetre for the flat cubes (VANILLA_LIFT): up in the model's frame, whatever their parts' turns
  group.updateMatrixWorld(true);
  const q = new THREE.Quaternion();
  for (const list of Object.values(cubes)) for (const mesh of list) {
    if (mesh.userData.flat) mesh.position.add(new THREE.Vector3(0, VANILLA_LIFT * 16 * scale, 0).applyQuaternion(mesh.parent.getWorldQuaternion(q).invert()));
  }
  return { group, parts, cubes };
}

/** A cube in a model's data: texOffs [u, v], then addBox's origin and size, then its options ({ mirror, grow }). */
export const cube = (u, v, origin, size, options = {}) => ({ uv: [u, v], origin, size, ...options });
