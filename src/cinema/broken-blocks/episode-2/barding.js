// Broken Blocks, episode 2: Qi's gilded barding on the warhorse (cast.js warhorse).
//
// The game's horse armour (src/horseModel.js: armorMesh on the body, neckArmorMesh on the neck, headArmorMesh on the
// skull, one tinted MeshLambertMaterial) read in the clips as a flat yellow box (the user, 2026-12-11: "the Qi cavalry's
// flat yellow horse armour"). Round 1 (2026-12-11) dressed it in lames, raised plates, enamel panels and a full
// chanfron; the user, 2026-12-12: "too exagerated. tone it down to maybe just a little more sophisticated than the
// horses in film/guides/tests/ARMY_RUSH_BATTLE" (the game's plain horses). So, round 2, a step over the game's own:
//   - the game's own body and neck boxes, as the game fits them (2 cm proud of the horse), nothing added to them: no
//     plate, panel or frame; painted on the film's pixel (1/16 of a block) in the gold of the game's golden horse
//     armour as the game paints its textures (one tone, a few pixels lighter and darker, a lit top edge), shaded by
//     the character-surface skill's gold, with one thin line of Qi's azure along the hem
//   - on the head, in place of the game's head box (which covered the eyes), a small gilt face plate on the forehead,
//     so the eyes, ears and muzzle are the horse's
//   - one MeshStandardMaterial of the character-surface skill's gold (KINDS.gold, the sky in its metal by skyOn), its
//     map one canvas atlas shared by the three meshes and every warhorse of that size
// The horse itself (its boxes, coat, saddle and bridle) is the game's and is not touched; nothing is added to the
// horse's tree, so a hero horse draws what it drew (three meshes), and an army's copies (cineCrowd.js mergeParts)
// draw the body and neck in one instanced mesh and the face plate in another (the game's three Lambert meshes were
// three). The body box is the game's, so a seat and a leg are where they were (cineRide.js seatPlan, SEAT.press).
import * as T from 'three';
import { bevelBox, tone, skyOn, KINDS, SURFACE_PIXEL, BEVEL_MAX, BEVEL_SHARE } from '../../cineFigureSurface.js';

/** The barding's colours: the gold of the game's golden horse armour (horseInspector.js 0xecc34f, the item's main
 *  #eccb45), a step warmer so the gold ramp's lit tones stay gold under a day key (the item's own tone, lit, goes lemon
 *  and lime: round 1's stills); the face plate the same gold, its border lit; Qi's azure (cast.js QI, a shade deeper) for the hem's line. */
export const BARDING = { shell: '#d8ab3e', plate: '#d8ab3e', enamel: '#2458b4', plain: '#ecc34f' };
const GOLD = KINDS.gold, PX = 4;

const fill = (w, h, c) => Array.from({ length: h }, () => Array.from({ length: w }, () => c));
const mirrorCols = g => g.map(r => r.slice().reverse());
const hash = (a, b, c) => { let h = Math.imul(a * 73856093 ^ b * 19349663 ^ c * 83492791, 2654435761); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
const enamelAt = (x, y) => tone(BARDING.enamel, (x + y) % 2 ? .94 : 1.04, 'cloth');

/**
 * One face of a piece, cols x rows of the film's pixel (row 0 at the face's top: for a side face its top edge, for a
 * top face its back edge). The game's way with a texture, kept quiet: one tone, most pixels within 2% of it, one in
 * sixteen 5% lighter and one in sixteen 5% darker (one in ten at 8-10% read as sand: round 2's first stills), the
 * face a little lighter at its top than at its foot. style:
 *   'quiet'  that tone; rim: a lit top row; hem: a pixel of Qi's azure over a shaded bottom row
 *   'plate'  that tone with a lit border a pixel wide (a small plate's edge)
 *   'plain'  that tone with no specks (a face that is never seen: the belly)
 */
function paintFace(style, colour, cols, rows, { seed = 1, k = 1, hem = false, rim = false } = {}) {
  const at = (x, y, f) => {
    const r = hash(x, y, seed), speck = style === 'plain' ? 1 : r < .06 ? .95 : r > .94 ? 1.05 : 1 + .02 * (hash(y, x, seed + 5) - .5);
    return tone(colour, k * f * speck * (1 + .06 * (.5 - (rows > 1 ? y / (rows - 1) : .5))), 'gold');
  };
  return fill(cols, rows, 0).map((row, y) => row.map((_, x) => {
    if (style === 'plate' && (x === 0 || x === cols - 1 || y === 0 || y === rows - 1)) return at(x, y, y === rows - 1 ? .86 : 1.1);
    if (rim && y === 0) return at(x, y, 1.1);
    if (hem && rows > 4 && y === rows - 2) return enamelAt(x, y);
    if (hem && rows > 4 && y === rows - 1) return at(x, y, .84);
    return at(x, y, 1);
  }));
}

// ------------------------------------------------------------------ the pieces (model units: the game's horse, src/horseModel.js)
// Each: [size [w, h, d], at [x, y, z] in its armour mesh's own frame, { colour, style per face, seed }]. Faces in
// BoxGeometry's order: +x, -x, +y (top), -y, +z (the horse's front), -z.
// body: armorMesh at the model's (0, 1.03, -.06); the torso is .625 square and 1.375 long, the game's armour .65 x 1.4
// neck: neckArmorMesh, its own frame along the neck (+y to the head, +z the throat, -z the mane), .28 x .65 x .4
// head: headArmorMesh at the skull's (0, 0, .08); the skull is .31 x .31 x .43 at (0, 0, .09), its top at .155, the
//       ears at z -.09..0
const SIDE = (style, o = {}) => ({ px: [style, o], nx: [style, { ...o, mirror: true }] });
const PIECES = {
  body: [
    // the game's box: a lit top edge on the flanks and ends, the azure line along the hem
    { name: 'shell', size: [.65, .65, 1.4], at: [0, 0, 0], colour: 'shell', edge: 'shell',
      faces: { ...SIDE('quiet', { rim: true, hem: true }), py: ['quiet'], ny: ['plain'], pz: ['quiet', { rim: true, hem: true }], nz: ['quiet', { rim: true, hem: true, k: .94 }] } },
  ],
  neck: [
    { name: 'crinet', size: [.28, .65, .4], at: [0, 0, 0], colour: 'shell', edge: 'shell',
      faces: { ...SIDE('quiet'), pz: ['quiet'], nz: ['quiet', { k: .94 }], py: ['quiet'], ny: ['plain'] } },
  ],
  head: [
    // in the skull's frame (moved by the head armour's own place, z .08, when built): a face plate on the forehead,
    // half a millimetre over the skull's top, between the ears and the brow
    { name: 'face plate', size: [.2, .022, .295], at: [0, .1665, .1525], colour: 'plate', edge: 'plate', faces: { py: ['plate'] } },
  ],
};
const TAIL_OUT = .06, TAIL_LONG = 1.45;   // model units: the tail's root moved back out of the body plate, the tail made longer (gildBarding)
const FACE_KEYS = ['px', 'nx', 'py', 'ny', 'pz', 'nz'];
const FACE_K = { px: 1, nx: 1, py: GOLD.top, ny: GOLD.under, pz: 1, nz: .94 };

/** The barding of one horse size: { geometries: { body, neck, head }, material }, built once and shared. */
const made = new Map();
export function bardingFor(size = 1.68) {
  const key = size.toFixed(3); if (made.has(key)) return made.get(key);
  const cell = SURFACE_PIXEL / size, cellsOf = m => Math.max(1, Math.round(m / cell)), dom = typeof document !== 'undefined';
  const regions = [], region = grid => { const r = { grid, w: grid[0].length, h: grid.length }; regions.push(r); return r; };
  const edges = { shell: region(fill(2, 2, tone(BARDING.shell, 1.06, 'gold'))), plate: region(fill(2, 2, tone(BARDING.plate, 1.1, 'gold'))) };   // a soft edge: a fitted layer, not a plate
  const built = {};
  for (const [part, list] of Object.entries(PIECES)) {
    built[part] = list.map((p, i) => {
      const [w, h, d] = p.size, colour = BARDING[p.colour ?? 'plate'], seed = p.seed ?? (part.length * 13 + i * 7);
      const dims = { px: [d, h], nx: [d, h], py: [w, d], ny: [w, d], pz: [w, h], nz: [w, h] };
      const regs = FACE_KEYS.map((f, j) => {
        const [style, o = {}] = p.faces?.[f] ?? ['plain', {}], [fw, fh] = dims[f];
        const grid = paintFace(style, colour, cellsOf(fw), cellsOf(fh), { seed: seed * 7 + j, ...o, k: (o.k ?? 1) * FACE_K[f] });
        return region(o.mirror ? mirrorCols(grid) : grid);
      });
      return { ...p, regs, edge: edges[p.edge ?? 'plate'], bevel: Math.min(BEVEL_MAX, BEVEL_SHARE * Math.min(w, h, d) * size) / size };
    });
  }
  // the atlas: every face shelf-packed, each with a gutter of its own edge pixels a pixel wide
  const G = 1, area = regions.reduce((s, r) => s + (r.w + 2 * G) * (r.h + 2 * G), 0);
  const W = Math.max(32, 2 ** Math.ceil(Math.log2(Math.sqrt(area) * 1.2)), ...regions.map(r => r.w + 2 * G));
  let x = 0, y = 0, rowH = 0;
  for (const r of [...regions].sort((a, b) => b.h - a.h)) { if (x + r.w + 2 * G > W) { x = 0; y += rowH; rowH = 0; } r.x = x + G; r.y = y + G; x += r.w + 2 * G; rowH = Math.max(rowH, r.h + 2 * G); }
  const H = y + rowH;
  let material;
  if (dom) {
    const cv = document.createElement('canvas'); cv.width = W * PX; cv.height = H * PX;
    const p = cv.getContext('2d'); p.imageSmoothingEnabled = false;
    for (const r of regions) for (let gy = -G; gy < r.h + G; gy++) for (let gx = -G; gx < r.w + G; gx++) {
      p.fillStyle = r.grid[Math.min(r.h - 1, Math.max(0, gy))][Math.min(r.w - 1, Math.max(0, gx))];
      p.fillRect((r.x + gx) * PX, (r.y + gy) * PX, PX, PX);
    }
    const map = new T.CanvasTexture(cv); map.magFilter = T.NearestFilter; map.minFilter = T.LinearMipmapLinearFilter; map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
    material = new T.MeshStandardMaterial({ map, roughness: GOLD.roughness, metalness: GOLD.metalness });
  } else material = new T.MeshStandardMaterial({ color: BARDING.plain, roughness: GOLD.roughness, metalness: GOLD.metalness });
  material.name = 'gilded barding'; material.userData.surface = 'gold';
  // the geometries: each piece's faces into its cells, its cut edges onto its edge colour; one geometry, no groups
  const uvIn = (r, u, v) => [(r.x + u * r.w) / W, 1 - (r.y + (1 - v) * r.h) / H];
  const geometries = {};
  for (const [part, list] of Object.entries(built)) {
    const P = [], N = [], U = [], m4 = new T.Matrix4(), nm = new T.Matrix3(), v3 = new T.Vector3();
    for (const p of list) {
      const g = bevelBox(...p.size, p.bevel), pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv;
      const at = part === 'head' ? [p.at[0], p.at[1], p.at[2] - .08] : p.at;
      m4.makeTranslation(...at); nm.getNormalMatrix(m4);
      for (const gr of g.groups) for (let i = gr.start; i < gr.start + gr.count; i++) {
        v3.fromBufferAttribute(pos, i).applyMatrix4(m4); P.push(v3.x, v3.y, v3.z);
        v3.fromBufferAttribute(nor, i).applyNormalMatrix(nm); N.push(v3.x, v3.y, v3.z);
        const r = gr.materialIndex < 6 ? p.regs[gr.materialIndex] : p.edge;
        U.push(...(gr.materialIndex < 6 ? uvIn(r, uv.getX(i), uv.getY(i)) : uvIn(r, .5, .5)));
      }
      g.dispose();
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
    geo.computeBoundingBox(); geo.computeBoundingSphere(); geo.name = `gilded barding ${part}`;
    geometries[part] = geo;
  }
  const out = { geometries, material, atlas: [W, H], pieces: Object.fromEntries(Object.entries(built).map(([k, l]) => [k, l.length])) };
  made.set(key, out); return out;
}

/**
 * Put the gilded barding on a horse made by cineRide.js createRideHorse({ armour: true }): its three armour meshes
 * take the barding's geometry and material in place (their places, parents, names and visibility are the game's).
 * Returns the horse.
 */
export function gildBarding(fig) {
  const h = fig.model, size = fig.size ?? 1.68, { geometries, material } = bardingFor(size);
  for (const [mesh, part] of [[h.armorMesh, 'body'], [h.neckArmorMesh, 'neck'], [h.headArmorMesh, 'head']]) {
    if (!mesh) continue;
    mesh.geometry = geometries[part]; mesh.material = material; mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData.surface = { kind: 'gold', piece: true, name: `barding ${part}` };
    skyOn(mesh, GOLD.sky);
  }
  // the tail out of the plate (round 09, 2026-12-14, the lead: "the barding's black slot ... fix it at the source"): the
  // game's tail hangs from (0, 1.28, -.75), its root half inside the torso, and the body plate's back face (z -.76) cut
  // the dark tail along its length, a black slot on the gold rump. It hangs from the plate's back face instead: moved
  // back TAIL_OUT, its front face 5 mm (model) clear of the plate at cineRide's rest angle (.2 rad back), more as it streams.
  // Seen from straight behind a dark bar wholly inside the gold still read as a slot, so the tail is made TAIL_LONG times
  // as long (its root where it was): it hangs 14 cm (model) below the plate's hem and reads as a tail over the legs.
  if (h.tail && !h.tail.userData.outOfBarding) {
    h.tail.position.z -= TAIL_OUT;
    const dock = h.tail.children.find(o => o.isMesh && o.name === 'tail');
    if (dock) { dock.scale.y = TAIL_LONG; dock.position.y = .03 - .26 * TAIL_LONG; }   // the game's box: .52 long, its top at .03
    h.tail.userData.outOfBarding = true;
  }
  fig.userData.barding = 'gilded';
  return fig;
}
