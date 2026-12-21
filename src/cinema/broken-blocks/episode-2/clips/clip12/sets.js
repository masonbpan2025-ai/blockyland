import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as DR from '../../../../cineDrum.js';
import { flag, EMBLEMS } from '../../../../brokenSetsGemini4.js';
import { BLOCKS } from '../../../../../blocks.js';
import { buildLongspoon, landPlan2, placeAt2, PLACES2, longspoonHeight, G0 } from '../../sets.js';
import * as K from '../common.js';
import { GY, MARKS, STAKES } from './battle.js';

// Clip 12's place (III.3, the re-made Battle of Longspoon, 2026-12-12): Longspoon as episode 2's sets.js builds it (CONTINUITY 2.6: the valley's neck between red-clay ridges, the mud with its pools, the
// earthen mounds, the plain to the east), in the game's badlands (gameLook), under a dawn mist. Hand-made (clips/INVENTIONS.md I12-1..): the dawn light and its mist, the carried banner, Qi's six
// colossal drums (the drum kit's drum at a great size), Luvale's drums under their cloths.
export const F = GY;                                        // a figure stands at y 4 (the pools' bed is a block lower)
/** Dawn: a low pale sun in the south-east (bearing 110, 30 degrees up), a mist that takes the far ridges; nothing looks into the sun (the lenses look east or west). */
export const LIGHT_DAWN = { sun: [.3, .52, .8], sunColor: 0xffe6c8, sunI: 2.4, hemiSky: 0xcfd9e6, hemiGround: 0x8f7c66, hemiI: 1.0,
  top: 0x86a6cf, horizon: 0xe4ddd2, glow: 0xffe9c8, fog: 0xdfdbd3, exposure: 1.0, hills: 0xa39c9c, focus: [0, 4, 0] };
export const SUN = { dir: LIGHT_DAWN.sun, color: '#ffe6c8', intensity: .95, shadow: .72, soft: .1 };
const MIST = { fogNear: 34, fogFar: 250, horizon: 0xe4ddd2 };
K.SCENE_LIGHT.e2LsWall = { focus: placeAt2('longspoon', [-14, 4, 3]), ...MIST, shadow: 44 };      // (in this page's memory only: episode 1's file is not edited)
K.SCENE_LIGHT.e2LsHost = { focus: placeAt2('longspoon', [108, 4, -8]), ...MIST, shadow: 60 };
K.SCENE_LIGHT.e2LsKing = { focus: placeAt2('longspoon', [109, 4, -17]), ...MIST, shadow: 26 };
export const KEY_OF = { wall: 'e2LsWall', faces: 'e2LsWall', host: 'e2LsHost', b2: 'e2LsHost' };   // every other shot: the king's
export const GREAT = { radius: .95, height: .9, head: 1.06, sides: 16, tilt: .14 };                 // Qi's colossal drum (clip 26's great drum a fifth larger)

/** A thing that stands still for the whole clip, drawn as one mesh a material instead of its thirty boxes (the draws budget): the group is hidden and its merged copy stands in the scene. */
function still(scene, groups, { shadow = false } = {}) {
  const by = new Map(); for (const g of groups) { g.updateWorldMatrix(true, true); g.traverse(o => { if (!o.isMesh || !o.visible) return; const m = Array.isArray(o.material) ? o.material[0] : o.material; let geo = o.geometry.clone().applyMatrix4(o.matrixWorld); if (geo.index) geo = geo.toNonIndexed(); for (const k of Object.keys(geo.attributes)) if (!["position", "normal", "uv"].includes(k)) geo.deleteAttribute(k); if (!geo.attributes.uv) geo.setAttribute("uv", new T.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2)); if (!geo.attributes.normal) geo.computeVertexNormals(); const key = [m.type, m.color?.getHex(), m.roughness, m.metalness, m.map?.uuid, m.emissive?.getHex(), m.transparent, m.side].join('|'); if (!by.has(key)) by.set(key, { m, geos: [] }); by.get(key).geos.push(geo); }); }
  const out = []; for (const { m, geos } of by.values()) { const geo = mergeGeometries(geos, false); if (!geo) continue; const mesh = new T.Mesh(geo, m); mesh.castShadow = shadow; mesh.receiveShadow = true; mesh.name = "still"; scene.add(mesh); out.push(mesh); }
  for (const g of groups) g.visible = false;
  return out;
}

/**
 * A game item held in the shade (Haldor's golden sword at dawn, the sun behind him): its own colours given back as a floor, as the cast's figures have one. The item is coloured by its vertices and has
 * no picture, so floorMaterials cannot give it a floor: here the glow is the vertex colour times `level`. Without it the sword's faces away from the sun drew black (clip 12, 2026-12-12).
 * shadeFloor(prop, level = .22) -> prop. For clips 12-16 (the same sword in the same light).
 */
export function shadeFloor(prop, level = .22) {
  prop.traverse(o => { for (const m of [].concat(o.material ?? [])) { if (!m?.isMeshStandardMaterial || !m.vertexColors || m.userData.shadeFloor) continue;
    const before = m.onBeforeCompile, key = m.customProgramCacheKey;
    m.emissive.set(0xffffff); m.emissiveIntensity = level; m.userData.shadeFloor = level;
    m.onBeforeCompile = (shader, renderer) => { before?.call(m, shader, renderer); shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\t#ifdef USE_COLOR\n\ttotalEmissiveRadiance *= vColor.rgb;\n\t#endif'); };
    m.customProgramCacheKey = () => (key ? key.call(m) : '') + '|shadeFloor'; m.needsUpdate = true; } });
  return prop;
}
// (round 06, the lead's leftovers (m9): the dry plain was a checkerboard of single blocks, coarse dirt, red sand and grass drawn a block at a time (sets.js longspoon). After it, here, one surface:
//  the coarse dirt, with red sand in soft patches some 8 m across and a little grass in a few; the mud's edge to the plain likewise. The mud, the pools, the mounds and the ridges stay as they are)
function plainOneSurface(stage) {
  const [ox, oz] = PLACES2.longspoon.offset, [bx0, bz0, bx1, bz1] = PLACES2.longspoon.box, y = G0 - 1;
  const h2 = (x, z, s) => { let n = (x * 374761393 + z * 668265263 + s * 1442695041) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const lump = (x, z, cell, s) => { const gx = x / cell, gz = z / cell, ix = Math.floor(gx), iz = Math.floor(gz), sm = t => t * t * (3 - 2 * t), u = sm(gx - ix), v = sm(gz - iz), c = (i, k) => h2(ix + i, iz + k, s);
    return (c(0, 0) * (1 - u) + c(1, 0) * u) * (1 - v) + (c(0, 1) * (1 - u) + c(1, 1) * u) * v; };
  const DRY = new Set([BLOCKS.COARSE_DIRT, BLOCKS.RED_SAND, BLOCKS.GRASS]); let n = 0;
  for (let x = bx0; x <= bx1; x++) for (let z = bz0; z <= bz1; z++) {
    if (longspoonHeight(x, z) !== 0) continue; const id = stage.world.getVoxel(x + ox, y, z + oz); if (!DRY.has(id)) continue;
    const nid = lump(x, z, 8, 3) > .7 ? BLOCKS.RED_SAND : lump(x, z, 5, 4) > .82 && h2(x, z, 5) < .45 ? BLOCKS.GRASS : BLOCKS.COARSE_DIRT;
    if (nid !== id) { stage.put(x + ox, y, z + oz, nid); n++; } }
  console.info(`clip12 sets: the plain one surface (${n} blocks changed)`);
}
export async function makeSets({ merge = true } = {}) {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: ['qi'], edit: st => { buildLongspoon(st); plainOneSurface(st); st.world.light?.relightAll?.(); } });
  const { stage } = W, { scene } = stage;
  // the game's mud tile (#382e2b, near black under a pale sky) lifted to a wet dark brown, one hue, its own grain kept (B-04/S-13-03, the lead 2026-12-13: near-black under 30% of a frame); the whole atlas texture is marked for upload
  { const tx = stage.textures, tc = tx.tileCoords?.['mud.png']; if (tc && tx.atlasCanvas && tx.atlasTexture) { const ts = tx.tileSize, ctx = tx.atlasCanvas.getContext('2d', { willReadFrequently: true }), im = ctx.getImageData(tc.col * ts, tc.row * ts, ts, ts), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const l = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11, u = Math.min(1, Math.max(0, (l - 30) / 60)); d[i] = 112 + 48 * u; d[i + 1] = 82 + 36 * u; d[i + 2] = 56 + 26 * u; }
    ctx.putImageData(im, tc.col * ts, tc.row * ts); tx.atlasTexture.needsUpdate = true; } }
  // (the Opus builder, 2026-12-13, clip 13's critics K-2/B-01: the world's atlas keeps its own smaller levels, drawn from the tile sheet before the lift above, so past a few metres the mud stayed #382e2b
  //  black; the lifted tile is drawn down into every level of every texture made from that sheet)
  { const tx = stage.textures, tc = tx.tileCoords?.['mud.png'], src = tx.atlasTexture?.image, seen = new Set(); let n = 0;
    if (tc && src) scene.traverse(o => { for (const m of [o.material].flat()) { const mp = m?.map; if (!mp || seen.has(mp) || !mp.mipmaps?.length || mp.mipmaps[0] !== src) continue; seen.add(mp);
      let ts = tx.tileSize; for (let i = 1; i < mp.mipmaps.length && ts >= 2; i++) { const a = mp.mipmaps[i - 1], b = mp.mipmaps[i], t2 = ts / 2, g = b.getContext?.('2d'); if (!g) break; g.imageSmoothingEnabled = true; g.clearRect(tc.col * t2, tc.row * t2, t2, t2); g.drawImage(a, tc.col * ts, tc.row * ts, ts, ts, tc.col * t2, tc.row * t2, t2, t2); ts = t2; }
      mp.needsUpdate = true; n++; } });
    console.info(`clip12 sets: the mud tile lifted in the smaller levels of ${n} atlas texture(s)`); }
  if (stage.landPlan) stage.landPlan.places.push(...landPlan2(['longspoon']).places);
  stage.groundPlane.material.color.set(0xb08a62);
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  const at = (x, y, z) => placeAt2('longspoon', [x, y, z]);
  K.gameLook(stage);
  let key = null;
  const light = (site, t, shot) => { const k = KEY_OF[shot] ?? 'e2LsKing'; if (k !== key) { key = k; K.applyLight(stage, LIGHT_DAWN, k); } };
  // ---- the ground a man stands on: the mounds a block up; in a pool his feet are just under the water (the pool's bed is a block down: he stands in its shallows)
  const [OX, , OZ] = at(0, 0, 0);
  const groundAt = (x, z) => { const wx = Math.floor(x + OX), wz = Math.floor(z + OZ), up = stage.world.getVoxel(wx, F, wz); if (up && up !== BLOCKS.DEAD_BUSH) return F + 1; return stage.world.getVoxel(wx, F - 1, wz) === BLOCKS.WATER ? F - .15 : F; };
  // ---- the carried banner (INVENTIONS I12-1): Qi's anchor on azure exactly as episode 1's flag() draws it, on a pole a man holds in his fist; head end up, as cast.html's staves
  const banner = (hand, { h = 3.5, w = 1.05, below = .3 } = {}) => {
    const g = new T.Group(); g.name = 'banner'; g.userData.hold = 'upright'; hand.add(g);
    const f = flag(g, [0, -below, 0], '#2a5ab0', EMBLEMS.anchor, h, { w }); f.name = 'anchor banner';
    f.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
    g.userData.flag = f; return g;
  };
  // ---- Qi's colossal drums in the two gaps beside the horse, each skin toward its drummer, who stands east of it facing the enemy (I12-3)
  const qiDrums = MARKS.qiDrums.map(([x, z], i) => { const d = DR.makeDrum({ name: 'qi war drum', ...GREAT, shell: '#7a1f1a', hoop: '#c9a544', seed: 40 + i }); d.position.set(...at(x, F, z)); d.rotation.y = Math.PI / 2; scene.add(d); d.updateWorldMatrix(true, true); return d; });
  // ---- Luvale's drums, covered in thick cloth (the drum kit's cover, lying on each): ten behind the reserves, and the command drum by Corin
  const cloth = (d, seed) => { const c = DR.makeDrumCover(d, { colour: '#4d5560', trim: '#2f3640', drop: .34, seed }); scene.add(c); DR.coverPull(c, d, { hand: new T.Object3D(), grab: 1e9, free: 1e9 + 1, land: new T.Vector3(...at(0, F, 0)) }).pose(0); return c; };
  const luDrums = [...MARKS.luDrums, MARKS.commandDrum].map(([x, z], i) => { const d = DR.makeDrum({ name: 'luvale drum', radius: i === 10 ? .62 : .5, height: i === 10 ? .66 : .56, head: i === 10 ? .92 : .86, shell: '#1d6e74', hoop: '#3a2a1a', seed: 60 + i }); d.position.set(...at(x, groundAt(x, z), z)); d.rotation.y = -Math.PI / 2; scene.add(d); d.updateWorldMatrix(true, true); return d; });
  const covers = luDrums.map((d, i) => cloth(d, 70 + i));
  // (clip 12: nothing beats a drum and no cloth comes off, so each drum with its cloth is one still thing; the clips that beat them ask for merge: false)
  const stills = merge ? { qi: still(scene, qiDrums), lu: still(scene, [...luDrums, ...covers]) } : { qi: [], lu: [] };   // (a side's drums are one mesh a look: a film shows only the side its lens is on)
  // ---- Luvale's stake lines (change 3, the Fortified Kill Zone; INVENTIONS I12-9): on each flank two staggered rows of sharpened posts, leaning toward the enemy, from the wall's end back to a point forward in the funnel
  //      (battle.js STAKES: inner end (x -12.6, |z| 12.4), outer end (x -6, |z| 27.5)); one merged mesh (the draws budget)
  const stakes = (() => { const geos = [], tip = new T.ConeGeometry(.12, .46, 4), post = new T.BoxGeometry(.16, 1.7, .16), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), sc = new T.Vector3(1, 1, 1);
    const [ix, iz] = STAKES.inner, [ox, oz] = STAKES.outer, L = Math.hypot(ox - ix, oz - iz), n = Math.round(L / .85);
    for (const sgn of [-1, 1]) for (const row of [0, 1]) for (let i = 0; i <= n; i++) {
      const u = i / n, x = ix + (ox - ix) * u + (row ? -.45 * Math.sign(oz - iz) * 0 + .35 : 0), z = sgn * (iz + (oz - iz) * u) + (row ? sgn * .35 : 0), h = 1.0 + .08 * Math.sin(i * 12.9 + row * 4.1 + sgn), g = groundAt(x, z);
      const [wx, , wz] = at(x, F, z); e.set(.0, 0, .0); const lean = -.62 + .05 * Math.sin(i * 7.7);       // (leaning toward +x, the enemy: a rotation about z of -lean; round 06, the lead's leftovers (m10): 35 degrees, was 24, and the points larger: they read as a fence)
      for (const [geo, dy] of [[post, .85], [tip, 1.93]]) { const gg = geo.clone(); gg.translate(0, dy, 0); e.set(0, 0, lean); q.setFromEuler(e); m4.compose(new T.Vector3(wx, g - .1 * h, wz), q, sc); gg.applyMatrix4(m4); geos.push(gg); } }
    const merged = mergeGeometries(geos, false), mesh = new T.Mesh(merged, new T.MeshStandardMaterial({ color: 0x6b4a2a, roughness: .95 })); mesh.name = 'stakes'; mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh); return mesh; })();
  return { stage, scene, at, W, light, F, groundAt, banner, qiDrums, luDrums, covers, stills, stakes, OX, OZ };
}
