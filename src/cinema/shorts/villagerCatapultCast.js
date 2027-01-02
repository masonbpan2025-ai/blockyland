// The cast of "POV: You Raised Emerald Prices". The engines' crew, the townsfolk and the soldiers are the CATAPULT skill test's
// own (catapultOpusCast.js, unchanged). Made for the short: the merchant (the game's plains villager: bald, one brow, the
// long nose, brown robe to the feet, green eyes), his emerald (the game's item picture, extruded) and two illager giants.
import * as T from 'three';
import * as IF from '../ironFigure.js';
import * as SF from '../cineFigureSurface.js';
import { CAST_KIT, FACE_STYLE } from '../brokenCastGemini4.js';
import { replacePaintedFace } from '../cineFaceAct.js';
import { itemPixels } from '../minecraftWeapons.js';
import { createGiant } from '../cineCatapultOpusGiant.js';
import * as TEST from '../skillTests/catapultOpusCast.js';

const { part, paintedFace } = IF, { person } = CAST_KIT;
const M = (c, cols, rows, kind, seed, over) => SF.mosaic(c, cols, rows, { kind, seed, over });

/** The game's long nose back on the test's townsfolk and soldiers (the acting face puts a figure's nose box away), a little shorter than the game's so that a mouth that screams shows under it. */
const nosed = (cast, k) => { for (const f of Object.values(cast)) { const n = f.props.nose, h = n.geometry.parameters?.height ?? .22; n.visible = true; n.scale.y = k; n.position.y += h * (1 - k) / 2; } return cast; };
export const crew = TEST.crew, townsfolk = () => nosed(TEST.townsfolk(), .74), soldiers = () => nosed(TEST.soldiers(), .8);

/** Illager giants: the grey skin, the one dark brow and the long nose of the game's raiders on the skill's giant. */
export function giants() {
  const ill = (skin, iris, o) => ({ ...TEST.GIANT_LOOKS.gor, skin, iris, brow: '#26272b', browThick: .5, browW: 2.6, eyeDX: 2.0, lip: '#15100f', weathered: .4, ...o });
  const nose = (f, skin) => { part(f.head, [.15, .3, .15], [0, .12, -.335], { all: M(SF.tone(skin, .97, 'skin'), 2, 4, 'skin', 7) }).name = 'game nose'; };
  const gor = createGiant({ name: 'gor', look: ill('#949b99', '#b8321a', { bearing: { lidU: .14, browY: -.16, browTilt: 6 } }), dress: 'hauler', scale: 2.55, seed: 3, cloth: '#3a2a30' });
  const mag = createGiant({ name: 'mag', look: ill('#868f8c', '#8c4a10', { eyeDX: 2.15, mouthScale: 1.7, bearing: { lidU: .2, browY: -.18, browTilt: 4 } }), dress: 'brute', scale: 2.42, wide: 1.08, seed: 5, cloth: '#3c3f44' });
  const urt = createGiant({ name: 'urt', look: ill('#9ba09a', '#6a8a10', { eyeH: 1.25, bearing: { lidU: .12, browY: -.12, browTilt: 8 } }), dress: 'chief', scale: 2.66, seed: 8, cloth: '#55332c' });
  nose(gor, '#949b99'); nose(mag, '#868f8c'); nose(urt, '#9ba09a');
  return { gor, mag, urt };
}

const ROBE = '#5c3b2f', ROBE_D = '#432a22', ROBE_L = '#7a5140', SKIN = '#c08a6c', GOLD = '#d8a93a';
/** The merchant. His face acts; his brows meet in one bar over the nose, as the game's villager's do. */
export function merchant() {
  FACE_STYLE.human = false;
  const look = { skin: SKIN, iris: '#1f9a2c', brow: '#332113', browThick: .5, browW: 3.6, eyeDX: 1.72, eyeW: 1.9, eyeH: 1.9, irisIn: .42, browGap: .02, mouthScale: 1.6, mouthY: .845, lip: '#4a241a' };
  // the game's robe: a dark coat open on a lighter tunic, a pale hem; a trader's gold edge down the opening
  const front = M(ROBE, 8, 12, 'cloth', 501, g => { g.r(0, 0, .3, 1, SF.tone(ROBE_D, 1, 'cloth')); g.r(.7, 0, .3, 1, SF.tone(ROBE_D, 1, 'cloth')); g.r(.28, 0, .05, 1, GOLD); g.r(.67, 0, .05, 1, GOLD); g.r(.38, 0, .24, .12, SKIN); });
  const skirt = M(ROBE_D, 9, 12, 'cloth', 506, g => { g.r(0, .9, 1, .1, GOLD); g.r(0, .82, 1, .04, SF.tone(ROBE_L, 1, 'cloth')); });
  const f = person({ name: 'merchant', nose: false, skin: SKIN, face: { iris: look.iris }, tall: 1.0, wide: .54, robe: ROBE, skirt: [ROBE_D, .68, skirt], boot: '#3c3a38', hand: SKIN, legs: M(ROBE_D, 4, 12, 'cloth', 502), sleeve: M(ROBE, 4, 12, 'cloth', 503, g => { g.r(0, .8, 1, .1, GOLD); }), front, side: M(ROBE_D, 5, 12, 'cloth', 504), back: M(ROBE_D, 8, 12, 'cloth', 505, g => { g.r(0, 0, 1, .08, GOLD); }),
    extras: g => {
      const [, hh, hd] = g.spec.head.size, n = [.135, .225, .15], nose = part(g.head, n, [0, hh * .5 - n[1] / 2 + .025, -hd / 2 - n[2] / 2], { all: M(SF.tone(SKIN, .96, 'skin'), 2, 4, 'skin', 507) }); nose.name = 'game nose'; g.props.gameNose = nose;
      SF.belt(g, { colour: '#2f5a34', buckle: '#35d873' });
    } });
  replacePaintedFace(f, look, paintedFace); f.userData.skin = SKIN; IF.wristFists?.(f); IF.shoulderCaps?.(f); SF.surfaceFigure(f, { skin: SKIN }); return f;
}

/**
 * The game's emerald (public/assets/items/emerald.png), each pixel of the picture a block of it, two deep. It is a thing of
 * its own in the scene: put(position, { yaw, roll, scale }) stands it up in the world, so it turns in his hand like a prize.
 */
export async function emerald(scene, { px = .036 } = {}) {
  const p = await itemPixels('emerald'), W = p.width, H = p.height, solid = (x, y) => x >= 0 && y >= 0 && x < W && y < H && p.data[(y * W + x) * 4 + 3] > 127;
  let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (solid(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
  const pos = [], nor = [], uv = [], idx = [], d = px * .95, face = (c, n, u) => { const i = pos.length / 3; for (const q of c) { pos.push(...q); nor.push(...n); uv.push(...u); } idx.push(i, i + 1, i + 2, i, i + 2, i + 3); };
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { if (!solid(x, y)) continue;
    const l = (x - (x0 + x1) / 2) * px, r = l + px, t = ((y0 + y1) / 2 - y) * px, b = t - px, u = [(x + .5) / W, (y + .5) / H];
    face([[l, b, d], [r, b, d], [r, t, d], [l, t, d]], [0, 0, 1], u); face([[r, b, -d], [l, b, -d], [l, t, -d], [r, t, -d]], [0, 0, -1], u);
    if (!solid(x + 1, y)) face([[r, b, d], [r, b, -d], [r, t, -d], [r, t, d]], [1, 0, 0], u); if (!solid(x - 1, y)) face([[l, b, -d], [l, b, d], [l, t, d], [l, t, -d]], [-1, 0, 0], u);
    if (!solid(x, y - 1)) face([[l, t, d], [r, t, d], [r, t, -d], [l, t, -d]], [0, 1, 0], u); if (!solid(x, y + 1)) face([[l, b, -d], [r, b, -d], [r, b, d], [l, b, d]], [0, -1, 0], u); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const map = new T.DataTexture(new Uint8Array(p.data.buffer.slice(p.data.byteOffset, p.data.byteOffset + p.data.byteLength)), W, H, T.RGBAFormat); Object.assign(map, { colorSpace: T.SRGBColorSpace, magFilter: T.NearestFilter, minFilter: T.NearestFilter }); map.needsUpdate = true;
  const mesh = new T.Mesh(g, new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: .8, roughness: .28, metalness: 0 })); mesh.name = 'the emerald'; mesh.castShadow = true; mesh.frustumCulled = false; mesh.visible = false; scene.add(mesh);
  const e = new T.Euler();
  return { mesh, half: (y1 - y0) * px / 2, hide() { mesh.visible = false; }, put(at, { yaw = 0, roll = 0, pitch = 0, scale = 1, glow = .8 } = {}) { mesh.visible = true; mesh.position.copy(at); mesh.quaternion.setFromEuler(e.set(pitch, yaw, roll, 'YXZ')); mesh.scale.setScalar(scale); mesh.material.emissiveIntensity = glow; mesh.updateMatrixWorld(true); } };
}
