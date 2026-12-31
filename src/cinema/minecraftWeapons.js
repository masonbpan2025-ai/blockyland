// Authentic Minecraft-style 3D extruded swords & pixel-art held items built directly from
// public/assets/items/*.png (16x16 sprites -> merged vertex-colored voxel geometry, zero internal faces).
import * as T from 'three';

const BASE = import.meta.env?.BASE_URL ?? '/';
const imgCache = new Map();

async function loadPixels(url) {
  if (imgCache.has(url)) return imgCache.get(url);
  const promise = (async () => {
    if (typeof document === 'undefined' || typeof Image === 'undefined') {
      // Minimal 16x16 stepped fallback for headless Node unit tests with no DOM
      const data = new Uint8ClampedArray(16 * 16 * 4);
      const isGold = /gold/i.test(url);
      const c = isGold ? [238, 200, 52, 255] : [64, 224, 212, 255];
      for (let i = 2; i < 15; i++) {
        const idx = ((15 - i) * 16 + i) * 4;
        data[idx] = c[0]; data[idx + 1] = c[1]; data[idx + 2] = c[2]; data[idx + 3] = 255;
      }
      return { width: 16, height: 16, data };
    }
    const img = await new Promise((resolve, reject) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => resolve(im);
      im.onerror = () => reject(new Error(`Failed to load item sprite: ${url}`));
      im.src = url;
    });
    const w = img.naturalWidth || 16, h = img.naturalHeight || 16;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    return { width: w, height: h, data: ctx.getImageData(0, 0, w, h).data };
  })();
  imgCache.set(url, promise);
  return promise;
}

// ------------------------------------------------------------------ which way round a held thing is
// (film/README.md, general guideline 6; film/guides/CHARACTER.md, "Holding things". The user, 2026-11-27, on a champion
// whose axe was carried with its edge turned up and back at his own face: "why the axe is hold is the reverse way? ...
// make sure that no such issue in any case".)
//
// THE RULE, IN THE RIG'S OWN TERMS. A prop hangs on a hand grip (ironFigure.js fig.handR / fig.handL) and is built
// along the grip's +Y, the handle at the origin. A forearm of this rig folds about its X (the elbow key) and a wrist
// key's pitch turns the grip about the same X, so the plane a held thing is swung in is the prop's own Y-Z plane: that
// is the plane an item's picture is laid in. In that plane a real hand holds an axe or a hatchet with the edge on the
// side the chop goes to: with the haft across the palm (a wrist pitch near -1.5: the head ahead of a hanging arm) the
// edge faces away from the elbow, the way the knuckles face, which is forward and down in a carry; with the haft in the
// forearm's line (a wrist pitch of -3.14: a point, a thrust) it faces the little-finger side. Both are one side of
// the prop: its -Z (LEAD_EDGE). A wrist pitch going more negative is the wrist's own chop, and -Z is what leads it.
// The +Z side is the one that faces back up the holder's forearm at his face: where every axe's edge was until this
// note, because the game's axe pictures have the blade on the top-left of the haft, which the builder lays on +Z.
// The left hand's grip is the right hand's mirrored in X, and a flat picture in the Y-Z plane is its own mirror image:
// the same -Z leads in either hand (a thing with depth in X would be mirrored, which faceHeld's `hand` is for).
//
// What a prop says about itself, in its own space (prop.userData):
//   item     the item's name ('iron_axe')
//   kind     what kind of thing it is ('axe', 'sword', 'hoe', 'pickaxe', 'shield', ...: itemKind)
//   edgeDir  [x, y, z], a unit vector: the way its ONE working side faces (an axe's edge, a hoe's blade). Left out
//            when both sides are alike (a sword, a pickaxe, a mace). The same key cineMelee.js markAxe writes.
//   up       [x, y, z]: the way its top points, for a thing with a top (a shield's board: createMinecraftShield)
//   heldBy   'R' | 'L': the hand it was turned for (faceHeld)
//   haftAt   [x, z]: where its handle's own line runs (an item's picture has it half a pixel off the grip's axis)
// film/scripts/check-film-grips.mjs reads these on every frame (src/cinema/cineHeld.js auditHeld).

const AS_BUILT = typeof location !== 'undefined' && /[?&]held=asbuilt(&|$)/.test(location.search ?? '');
/** The picture's pixel the fist closes on, from the picture's bottom-left: [column, row from the bottom]. */
const GRIP_ANCHOR = [2.0, 1.5];
/** The side of a prop that leads a chop and faces forward and down in a carry, in the prop's own space (the rule above). */
export const LEAD_EDGE = Object.freeze([0, 0, -1]);
/** Kinds of thing with ONE working side: held the wrong way round, a viewer sees it at once. */
export const EDGED_KINDS = new Set(['axe', 'hoe', 'scythe', 'sickle', 'sabre']);
/** Kinds of thing with a top that stays up while they are carried. */
export const TOPPED_KINDS = new Set(['torch', 'lantern', 'banner', 'cup', 'candle']);
const KIND_NAMES = [ // (the first that matches: 'pickaxe' before 'axe', 'crossbow' before 'bow')
  ['crossbow', /cross_?bow/], ['bow', /(^|[_\s])bow($|[_\s\d])/], ['pickaxe', /pick_?axe|(^|[_\s])pick($|[_\s])/], ['axe', /axe|hatchet/],
  ['hoe', /(^|[_\s])hoe($|[_\s])/], ['scythe', /scythe/], ['sickle', /sickle/], ['sabre', /sab(re|er)|katana|scimitar|falchion|machete|cleaver|knife/],
  ['sword', /sword/], ['shovel', /shovel|spade/], ['hammer', /hammer|maul/], ['mace', /(^|[_\s])mace($|[_\s])|club/], ['trident', /trident/],
  ['spear', /spear|lance|pike|halberd/], ['staff', /staff|sceptre|scepter|wand/], ['shield', /shield/],
  ['torch', /(^|[_\s])torch($|[_\s])/], ['lantern', /lantern/], ['banner', /banner|(^|[_\s])flag($|[_\s])|standard/], ['cup', /(^|[_\s])(cup|goblet|mug|chalice)($|[_\s])/], ['candle', /candle/],
];
/**
 * What kind of thing an item is, from its name: itemKind('iron_axe') -> 'axe', itemKind('netherite_pickaxe') ->
 * 'pickaxe', itemKind('weapon') -> null. Takes an item's name, a picture's path, or the key a film keeps a prop under
 * (fig.props.axe, fig.props.battleAxe).
 */
export function itemKind(name = '') {
  const n = String(name ?? '').replace(/^.*\//, '').replace(/\.png$/i, '').replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase();
  for (const [kind, re] of KIND_NAMES) if (re.test(n)) return kind;
  return null;
}
/**
 * Where the working side of an item's picture is, measured on the picture: workingSide({ width, height, data }) ->
 * { side, lean, reach: [toPlusZ, toMinusZ], haft } in picture pixels, as buildExtrudedSwordGeometry lays the picture
 * (the bottom-left to top-right diagonal is the prop's +Y; the picture's top-left of that diagonal is the prop's +Z).
 * haft: where the handle's own line runs (the mean of the near 45% of the picture's length); lean: how far the far
 * half's pixels lie from that line on average; side: +1 (the head leans to +Z), -1 (to -Z), 0 (both sides alike: under
 * half a pixel of a 16-pixel picture). Every axe of the game leans 1.08 px to +Z (its blade reaches 4.24 px out, its
 * poll 2.83 px the other way), every hoe 1.45 px to +Z; swords, pickaxes, shovels, the mace and the trident 0.00.
 */
export function workingSide({ width: w, height: h, data }) {
  const P = [];
  for (let row = 0; row < h; row++) for (let cx = 0; cx < w; cx++) {
    if (!(data[(row * w + cx) * 4 + 3] > 128)) continue;
    const u = cx + .5 - GRIP_ANCHOR[0], v = (h - 1 - row) + .5 - GRIP_ANCHOR[1];
    P.push([(u + v) * Math.SQRT1_2, (v - u) * Math.SQRT1_2]); // [along the length, across it toward +Z]
  }
  if (P.length < 4) return { side: 0, lean: 0, reach: [0, 0], haft: 0 };
  let y0 = Infinity, y1 = -Infinity; for (const p of P) { y0 = Math.min(y0, p[0]); y1 = Math.max(y1, p[0]); }
  const near = P.filter(p => p[0] < y0 + .45 * (y1 - y0)), far = P.filter(p => p[0] >= y0 + .5 * (y1 - y0)), mean = a => a.reduce((s, p) => s + p[1], 0) / Math.max(1, a.length);
  const haft = mean(near), lean = mean(far) - haft, k = 16 / w;
  return { side: Math.abs(lean) * k < .5 ? 0 : Math.sign(lean), lean, haft, reach: [Math.max(...far.map(p => p[1] - haft)), -Math.min(...far.map(p => p[1] - haft))] };
}
/** Note on a prop what it is and, for a kind with one working side, where that side is as the prop is built now. */
export function markHeldItem(prop, item, pixels = null, { length = null } = {}) {
  const name = String(item ?? '').replace(/^.*\//, '').replace(/\.png$/i, ''), kind = itemKind(name);
  prop.userData.item = name; if (kind) prop.userData.kind = kind;
  const ws = pixels ? workingSide(pixels) : null, side = ws && EDGED_KINDS.has(kind) ? ws.side : 0;
  if (side) prop.userData.edgeDir = [0, 0, side];
  // where the handle's own line runs in the prop's space, [x, z] (the picture's handle is half a pixel off the diagonal
  // the fist closes on): what faceHeld turns the prop about
  if (ws && length) prop.userData.haftAt = [0, ws.haft * length / Math.max(1, (pixels.width - 2.5) * Math.SQRT2)];
  return prop;
}
/**
 * The line a prop's handle runs along, in the prop's own space: [x, z]. What the prop says (userData.haftAt, noted
 * from an item's picture), else the middle of the near 45% of its length, from its vertices.
 */
export function handleLine(prop) {
  const U = prop.userData; if (Array.isArray(U.haftAt) && U.haftAt.length === 2) return U.haftAt;
  const P = [], v = new T.Vector3(), m = new T.Matrix4(); prop.updateWorldMatrix(true, true); const inv = new T.Matrix4().copy(prop.matrixWorld).invert();
  prop.traverse(o => { const pos = o.isMesh && o.geometry?.attributes?.position; if (!pos) return; m.multiplyMatrices(inv, o.matrixWorld); for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m); P.push([v.x, v.y, v.z]); } });
  if (!P.length) return [0, 0];
  let y0 = Infinity, y1 = -Infinity; for (const q of P) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
  const down = U.headAlong === -1, near = P.filter(q => (down ? y1 - q[1] : q[1] - y0) < .45 * (y1 - y0));
  return [near.reduce((a, q) => a + q[0], 0) / near.length, near.reduce((a, q) => a + q[2], 0) / near.length];
}
const _square = (() => { const id = new T.Quaternion(), one = new T.Vector3(1, 1, 1); return c => c.isMesh && !c.isSkinnedMesh && c.quaternion.angleTo(id) < 1e-6 && c.scale.distanceTo(one) < 1e-6; })();
/**
 * Turn a held prop about its own length (the line its handle runs along: handleLine; the haft stays where the fist
 * has it and the head changes sides) so its working side is the right way round for the hand that holds it:
 * faceHeld(prop, { hand: 'R' | 'L', edge: 'lead' }) -> the prop. It reads prop.userData.edgeDir (set by
 * createMinecraftSword from the item's picture, by markHeldItem, or by hand for a prop built from boxes) and turns
 * what is IN the prop about the prop's +Y until that side is LEAD_EDGE: forward and down in a carry, leading in a
 * chop (the rule at the top of this section). edge: 'lead' | 'trail' (the back of the head first: a hammer's poll
 * used on purpose) | [x, y, z] (any side, for a thing held another way).
 * The prop's own position and rotation are left alone (a carry, the last guard and an army's tilt own them): each
 * mesh that sits square in the prop gets its geometry turned (its own copy, so a prop cloned from the same prototype
 * keeps its own), anything else is turned as an object; what the prop declares in its own space (edgeDir, cineMelee's
 * edge points, grip2) turns with it. A prop with no edgeDir (a sword: both edges alike) is returned as it is.
 * Call it on a crowd's template before the template is copied.
 * A film page opened with ?held=asbuilt builds every held thing as its picture laid it (this turn switched off): the
 * fault shown on purpose, which film/scripts/check-film-grips.mjs --query=held=asbuilt must find.
 */
export function faceHeld(prop, { hand = 'R', edge = 'lead', own = false } = {}) {
  if (!prop) return prop;
  prop.userData.heldBy = hand;
  if (AS_BUILT) return prop;
  const d = prop.userData.edgeDir; if (!Array.isArray(d) || d.length !== 3) return prop;
  const want = edge === 'lead' ? LEAD_EDGE : edge === 'trail' ? [0, 0, 1] : edge;
  if (!Array.isArray(want) || Math.hypot(want[0], want[2]) < 1e-6 || Math.hypot(d[0], d[2]) < 1e-6) return prop;
  let turn = Math.atan2(want[0], want[2]) - Math.atan2(d[0], d[2]); turn = Math.atan2(Math.sin(turn), Math.cos(turn));
  if (Math.abs(turn) < 1e-6) return prop;
  // about the handle's own line, not the grip's axis: an item's picture has its handle half a pixel off the diagonal
  // the fist closes on, and a half turn about the grip's axis carried a 1.25 m axe's haft 4.6 cm into the forearm
  const [ax, az] = handleLine(prop), Rdir = new T.Matrix4().makeRotationY(turn), v = new T.Vector3(), tidy = a => a.map(x => Math.abs(x) < 1e-12 ? 0 : x);
  const R = new T.Matrix4().makeTranslation(ax, 0, az).multiply(Rdir).multiply(new T.Matrix4().makeTranslation(-ax, 0, -az));
  const spin = q => tidy(v.set(q[0], q[1], q[2]).applyMatrix4(R).toArray());
  for (const c of prop.children) {
    if (_square(c)) { // (it stays square and where it is: its geometry is turned, so its own box still says how much handle is below the fist)
      if (!own) { const g = c.geometry.clone(); g.userData = {}; c.geometry = g; }
      c.geometry.applyMatrix4(new T.Matrix4().makeTranslation(-c.position.x, -c.position.y, -c.position.z).multiply(R).multiply(new T.Matrix4().makeTranslation(c.position.x, c.position.y, c.position.z)));
      delete c.geometry.userData.heldSamples; delete c.geometry.userData.guardSamples; // (cineBodies.js keeps samples of a held mesh there)
    } else c.applyMatrix4(R);
  }
  const U = prop.userData;
  U.edgeDir = tidy(v.set(d[0], d[1], d[2]).applyMatrix4(Rdir).toArray());
  if (Array.isArray(U.edge) && Array.isArray(U.edge[0])) U.edge = U.edge.map(spin);
  if (Array.isArray(U.grip2) && U.grip2.length === 3) U.grip2 = spin(U.grip2);
  return prop;
}

/**
 * Build a merged vertex-colored 3D pixel-extruded geometry from a 16x16 item sprite.
 * Maps classic bottom-left grip (col=2, row=h-2.5) to local [0, 0, 0] and rotates -45 deg
 * so the blade extends cleanly along +Y with edge profile in Y-Z (matching sword() pose signs).
 */
export function buildExtrudedSwordGeometry({ width: w, height: h, data }, { length = 1.02, depth = 0.062 } = {}) {
  const opaque = (x, y) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return false;
    return data[(y * w + x) * 4 + 3] > 128;
  };
  // Rotate square pixel coords 45 deg so tip (w-1, 0) lands on +Y (~19*sqrt(2) steps from grip)
  const scaleSpan = (w - 2.5) * Math.SQRT2;
  const px = length / Math.max(1, scaleSpan);
  const hx = depth * 0.5;
  const [gx, gy] = GRIP_ANCHOR; // grip anchor from bottom-left (col=2, bottomUpY=1.5 -> row=14.5)
  const rot45 = (u, v) => [((u + v) * Math.SQRT1_2) * px, ((v - u) * Math.SQRT1_2) * px]; // [+Y, +Z]

  const pos = [], norm = [], col = [], idx = [];
  const pushQuad = (a, b, c, d, n, rgb) => {
    const base = pos.length / 3;
    for (const p of [a, b, c, d]) {
      pos.push(p[0], p[1], p[2]);
      norm.push(n[0], n[1], n[2]);
      col.push(rgb[0], rgb[1], rgb[2]);
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };

  for (let row = 0; row < h; row++) {
    for (let cx = 0; cx < w; cx++) {
      if (!opaque(cx, row)) continue;
      const off = (row * w + cx) * 4;
      // Convert sRGB bytes -> linear vertex colors so PBR renderer preserves vibrant Minecraft hues
      const cTmp = new T.Color().setRGB(data[off] / 255, data[off + 1] / 255, data[off + 2] / 255, T.SRGBColorSpace);
      const rgb = [cTmp.r, cTmp.g, cTmp.b];
      const u0 = cx - gx, u1 = u0 + 1;
      const v0 = (h - 1 - row) - gy, v1 = v0 + 1;

      const [y00, z00] = rot45(u0, v0);
      const [y10, z10] = rot45(u1, v0);
      const [y11, z11] = rot45(u1, v1);
      const [y01, z01] = rot45(u0, v1);

      // Front (+X) & Back (-X) broad pixelated faces
      pushQuad([hx, y00, z00], [hx, y10, z10], [hx, y11, z11], [hx, y01, z01], [1, 0, 0], rgb);
      pushQuad([-hx, y00, z00], [-hx, y01, z01], [-hx, y11, z11], [-hx, y10, z10], [-1, 0, 0], rgb);

      // Exposed 4 rim edges (left/right/bottom/top in pixel space) for chunky 3D silhouette
      if (!opaque(cx - 1, row)) {
        const n = [0, -Math.SQRT1_2, Math.SQRT1_2];
        pushQuad([-hx, y00, z00], [hx, y00, z00], [hx, y01, z01], [-hx, y01, z01], n, rgb);
      }
      if (!opaque(cx + 1, row)) {
        const n = [0, Math.SQRT1_2, -Math.SQRT1_2];
        pushQuad([hx, y10, z10], [-hx, y10, z10], [-hx, y11, z11], [hx, y11, z11], n, rgb);
      }
      if (!opaque(cx, row + 1)) {
        const n = [0, -Math.SQRT1_2, -Math.SQRT1_2];
        pushQuad([hx, y00, z00], [-hx, y00, z00], [-hx, y10, z10], [hx, y10, z10], n, rgb);
      }
      if (!opaque(cx, row - 1)) {
        const n = [0, Math.SQRT1_2, Math.SQRT1_2];
        pushQuad([-hx, y01, z01], [hx, y01, z01], [hx, y11, z11], [-hx, y11, z11], n, rgb);
      }
    }
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new T.Float32BufferAttribute(norm, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  return geo;
}

/**
 * Create and attach an authentic Minecraft 3D pixel-extruded sword onto `hand`.
 * `item`: `'diamond_sword'`, `'golden_sword'`, `'iron_sword'`, `'netherite_sword'`, `'stone_sword'`,
 * `'wooden_sword'`, `'copper_sword'`, or an explicit image URL.
 *
 * Any item of the game can be built this way (`'iron_axe'`, `'stone_hoe'`), and an item with ONE working side must
 * say which hand holds it: `{ hand: 'R' | 'L' }` (or `{ edge: 'lead' }`) turns it about its own length so the edge
 * faces forward and down in a carry and leads a chop (faceHeld, above). Without either the prop is built exactly as
 * it always was (the picture's top-left on the grip's +Z: an axe's edge turned back up the forearm), and
 * `userData.edgeDir` says so truthfully, so `film/scripts/check-film-grips.mjs` names it. Every prop gets
 * `userData.item` and `userData.kind`. `pixels: { width, height, data }` gives the picture itself (a study or a test
 * with no browser).
 */
export async function createMinecraftSword(hand, item = 'diamond_sword', {
  length = 1.02,
  depth = 0.062,
  metalness = 0.32,
  roughness = 0.36,
  pixels: given = null,
  hand: heldBy = null,
  edge = null,
} = {}) {
  const url = item.includes('/') || item.endsWith('.png') ? item : `${BASE}assets/items/${item}.png`;
  const pixels = given ?? await loadPixels(url);
  const geo = buildExtrudedSwordGeometry(pixels, { length, depth });
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    metalness,
    roughness,
  });
  const mesh = new T.Mesh(geo, mat);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.name = item;
  const g = new T.Group();
  g.add(mesh);
  markHeldItem(g, item, pixels, { length });
  if (heldBy || edge) faceHeld(g, { hand: heldBy ?? 'R', edge: edge ?? 'lead', own: true });
  if (hand) hand.add(g);
  return g;
}

/**
 * Create and attach an authentic Minecraft-style oak-and-iron plank shield onto `hand` (`fig.handL`).
 * Coordinates in `hand` local space:
 *  - `[0, 0, 0]` sits at the center of the clenched rear grip handle (inside `handL` fist).
 *  - The shield board sits strictly ahead along `-Y` (`y = -gripGap - thickness * 0.5`), completely
 *    clear of both the fist (`handL` ±0.07 along Y) and the forearm (`foreL` on `+Y >= +0.07`),
 *    so knuckles NEVER clip through the front shield face at any elbow or wrist angle.
 *  - Shield height runs along `Z` (`-Z` top rim, `+Z` bottom rim), width along `X`, outward face along `-Y`.
 */
export function createMinecraftShield(hand, {
  width = 0.62,
  height = 0.94,
  thickness = 0.06,
  gripGap = 0.125,
  plankColor = '#734827',
  plankDark = '#54331a',
  trimColor = '#cbd5e1',
  rimEdgeColor = '#475569',
  handleColor = '#3a2212',
} = {}) {
  const g = new T.Group();
  g.name = 'minecraft_shield';
  g.userData.hold = 'shield'; // carried at the side, board out, when the scene leaves the wrist free (ironFigure.js carryHeld)
  // which way up it is (the rule at the top of this file): the top rim is at -Z. This board is the same either way up
  // (its boss is 2 cm off the middle), so nothing holds it to that; a film that paints a device on it sets
  // userData.device = true, and film/scripts/check-film-grips.mjs then reports the board hung top rim down
  g.userData.kind = 'shield'; g.userData.up = [0, 0, -1];
  const boardY = -gripGap - thickness * 0.5;

  const plankMat = new T.MeshStandardMaterial({ color: plankColor, roughness: 0.78, metalness: 0.05 });
  const plankAltMat = new T.MeshStandardMaterial({ color: plankDark, roughness: 0.82, metalness: 0.04 });
  const trimMat = new T.MeshStandardMaterial({ color: trimColor, roughness: 0.36, metalness: 0.62 });
  const rimMat = new T.MeshStandardMaterial({ color: rimEdgeColor, roughness: 0.48, metalness: 0.45 });
  const handleMat = new T.MeshStandardMaterial({ color: handleColor, roughness: 0.75, metalness: 0.12 });

  // Vertical oak plank slats (6 planks across width)
  const nPlanks = 6;
  const innerW = width - 0.10;
  const innerH = height - 0.10;
  const pw = innerW / nPlanks;
  for (let i = 0; i < nPlanks; i++) {
    const slat = new T.Mesh(
      new T.BoxGeometry(pw * 0.96, thickness * 0.92, innerH),
      i % 2 === 0 ? plankMat : plankAltMat,
    );
    slat.position.set(-innerW * 0.5 + pw * (i + 0.5), boardY, 0);
    slat.castShadow = slat.receiveShadow = true;
    g.add(slat);
  }

  // Iron perimeter border frame (top, bottom, left, right rails). Proud of the planks by 1 cm a side (was 3.6 mm: from 15 m the rail and the plank faces fought for the depth and the top edge flickered; B-12, clip 16 F-09)
  const rail = 0.055;
  const topRail = new T.Mesh(new T.BoxGeometry(width, thickness + .02, rail), trimMat);
  topRail.position.set(0, boardY, -height * 0.5 + rail * 0.5);
  const botRail = new T.Mesh(new T.BoxGeometry(width, thickness + .02, rail), trimMat);
  botRail.position.set(0, boardY, height * 0.5 - rail * 0.5);
  const leftRail = new T.Mesh(new T.BoxGeometry(rail, thickness + .02, height - rail * 2), trimMat);
  leftRail.position.set(-width * 0.5 + rail * 0.5, boardY, 0);
  const rightRail = new T.Mesh(new T.BoxGeometry(rail, thickness + .02, height - rail * 2), trimMat);
  rightRail.position.set(width * 0.5 - rail * 0.5, boardY, 0);
  for (const r of [topRail, botRail, leftRail, rightRail]) {
    r.castShadow = r.receiveShadow = true;
    g.add(r);
  }

  // Front raised iron boss / emblem (-Y face toward incoming blades)
  const bossBase = new T.Mesh(new T.BoxGeometry(0.18, 0.024, 0.20), rimMat);
  bossBase.position.set(0, boardY - thickness * 0.5 - 0.008, -0.02);
  const bossCap = new T.Mesh(new T.BoxGeometry(0.11, 0.026, 0.12), trimMat);
  bossCap.position.set(0, boardY - thickness * 0.5 - 0.022, -0.02);
  bossBase.castShadow = bossCap.castShadow = true;
  g.add(bossBase, bossCap);

  // Inner dark wooden cross-braces on back (+Y side toward bearer)
  for (const zOff of [-0.24, 0.24]) {
    const brace = new T.Mesh(new T.BoxGeometry(innerW * 0.86, 0.025, 0.055), handleMat);
    brace.position.set(0, boardY + thickness * 0.5 + 0.01, zOff);
    brace.castShadow = true;
    g.add(brace);
  }

  // U-shaped rear grip handle centered at [0, 0, 0] (fist grips bar; struts tie cleanly to plank back)
  const gripBar = new T.Mesh(new T.BoxGeometry(0.058, 0.058, 0.22), handleMat);
  gripBar.position.set(0, 0, 0);
  gripBar.castShadow = true;
  g.add(gripBar);
  const strutLen = gripGap;
  for (const zOff of [-0.085, 0.085]) {
    const strut = new T.Mesh(new T.BoxGeometry(0.052, strutLen, 0.048), rimMat);
    strut.position.set(0, -strutLen * 0.5, zOff);
    strut.castShadow = true;
    g.add(strut);
  }

  if (hand) hand.add(g);
  return g;
}

/**
 * An item's picture as createMinecraftSword reads it ({ width, height, data }), for a kit that changes the picture
 * before it builds the prop (cineSpear.js lengthens a spear's shaft and gives the result back as `pixels`).
 */
export const itemPixels = (item = 'diamond_sword') => loadPixels(item.includes('/') || item.endsWith('.png') ? item : `${BASE}assets/items/${item}.png`);
