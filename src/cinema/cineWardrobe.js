// What makes one person of a court, a crowd or a cast different from the next at a glance: hair, hats, beards and one thing worn (the user, 2026-12-28: "the cast has much more diversity through the change of face, hair style, what they
// wear on the head, how they dress. This kind of diversity is highly desired"). Simple pieces of the surface kit, a few boxes each. The rules they keep (CHARACTER_DESIGN.md):
//   the head stays one box, its hair painted on it: a piece stands on top of the head, round its hairline or behind it, never beside the face;
//   nothing hung on the head goes below the shoulders' reach behind, and a long beard hangs in front of the chest, clear of it in a nod; nothing on the chest rises past the shoulder line.
// Every piece takes a figure and hangs its group on f.props.<name>; colours are the caller's.
import * as T from 'three';
import { plate } from './cineFigureSurface.js';
import { FRINGES } from './cineFaceAct.js';

const group = (f, bone, name) => { const g = new T.Group(); g.name = name; bone.add(g); g.userData.worn = true; f.props ??= {}; f.props[name] = g; return g; };
const headSize = f => f.spec.head.size;
const P = (g, kind, colour, size, at, name, bevel = .008) => plate(g, size, at, { kind, colour, name, bevel, seed: 3 });

/** A knot of hair on the crown; `cap`: a small stiff cap over it (a scholar's or a prince's), `pin`: the pin through it. */
export function topknot(f, hair, { cap = null, pin = '#c9ccd2', band = null, size = 1, back = .02 } = {}) {
  const [, hh] = headSize(f), g = group(f, f.head, 'topknot'), k = size; g.position.set(0, hh, back);
  P(g, 'hair', hair, [.24 * k, .05, .24 * k], [0, .02, 0], 'knot foot');
  P(g, cap ? 'cloth' : 'hair', cap ?? hair, [.17 * k, .15 * k, .17 * k], [0, .045 + .075 * k, 0], cap ? 'knot cap' : 'knot');
  if (band) P(g, 'gold', band, [.19 * k, .035, .19 * k], [0, .06, 0], 'knot band');
  if (pin) P(g, 'steel', pin, [.42 * k, .024, .024], [0, .05 + .08 * k, 0], 'knot pin', .004);
  return g;
}
/** Hair gathered behind the head and tied: it hangs to the head's foot and no lower. */
export function ponytail(f, hair, { tie = '#7a5a2a', len = .42 } = {}) {
  const [, hh, hd] = headSize(f), g = group(f, f.head, 'ponytail'); g.position.set(0, hh * .86, hd / 2);
  P(g, 'cloth', tie, [.13, .06, .09], [0, 0, .04], 'tail tie'); P(g, 'hair', hair, [.17, len, .08], [0, -len / 2 - .02, .055], 'tail'); return g;
}
/** A band round the head at the hairline; `tails`: its two ends hang behind. */
export function headband(f, colour, { tails = true, h = .07, at = .1, kind = 'cloth', boss = null } = {}) {
  const [hw, hh, hd] = headSize(f), g = group(f, f.head, 'headband'); g.position.y = hh - at;
  P(g, kind, colour, [hw + .04, h, hd + .04], [0, 0, 0], 'headband');
  if (boss) P(g, 'gold', boss, [.09, h + .03, .03], [0, .005, -(hd / 2 + .03)], 'headband boss');
  if (tails) for (const s of [-1, 1]) P(g, kind, colour, [.06, s < 0 ? .3 : .22, .02], [s * .05, s < 0 ? -.16 : -.12, hd / 2 + .035], 'headband tail', .004).rotation.z = s * .14;
  return g;
}
/** An official's stiff hat: 'tall' (a high box with a step), 'wings' (a low crown with two stiff wings behind), 'round' (a low embroidered cap), 'soft' (a cloth cap that falls to one side), 'straw' (a farmer's, with a brim), 'feather' (a rider's cap and its feather). */
export function hat(f, kind, colour, { trim = '#c8a040', feather = '#e8e4da' } = {}) {
  const [hw, hh, hd] = headSize(f), g = group(f, f.head, 'hat'), W = hw + .05, D = hd + .05; g.position.y = hh;
  P(g, 'cloth', trim, [W + .012, .06, D + .012], [0, .0, 0], 'hat band');
  if (kind === 'tall') { P(g, 'cloth', colour, [W, .14, D], [0, .1, 0], 'hat crown'); P(g, 'cloth', colour, [W - .1, .16, D * .5], [0, .25, .11], 'hat step'); }
  else if (kind === 'wings') { P(g, 'cloth', colour, [W, .11, D], [0, .085, 0], 'hat crown'); P(g, 'cloth', colour, [W - .12, .1, D * .4], [0, .19, .13], 'hat step'); for (const s of [-1, 1]) P(g, 'cloth', colour, [.3, .055, .025], [s * (W / 2 + .13), .1, D / 2 - .05], 'hat wing', .004); }
  else if (kind === 'round') { P(g, 'cloth', colour, [W, .13, D], [0, .095, 0], 'hat crown'); P(g, 'gold', trim, [.07, .045, .07], [0, .18, 0], 'hat button'); }
  else if (kind === 'straw') { P(g, 'cloth', colour, [W + .2, .035, D + .2], [0, .035, 0], 'hat brim'); P(g, 'cloth', colour, [W - .08, .13, D - .08], [0, .11, 0], 'hat crown'); }
  else if (kind === 'soft') { P(g, 'cloth', colour, [W, .08, D], [0, .07, 0], 'hat crown'); const t = P(g, 'cloth', colour, [W * .72, .12, D * .78], [.1, .14, .05], 'hat fall'); t.rotation.z = -.3; }
  else { P(g, 'cloth', colour, [W, .12, D], [0, .09, 0], 'hat crown'); const q = P(g, 'cloth', feather, [.03, .3, .07], [W / 2 - .02, .22, .06], 'hat feather', .004); q.rotation.set(.45, 0, -.18); }
  return g;
}
/** A long beard: the painted beard goes on under the chin, in front of the chest, narrowing. */
export function longBeard(f, colour, { len = .24, w = .3 } = {}) {
  const [, , hd] = headSize(f), g = group(f, f.head, 'longBeard'); g.position.set(0, .035, -(hd / 2 + .022));
  P(g, 'hair', colour, [w, len * .55, .05], [0, -len * .22, 0], 'beard'); P(g, 'hair', colour, [w * .55, len * .55, .045], [0, -len * .68, 0], 'beard end');
  // (it swings out and up as the head turns over a shoulder or nods, as a beard lies on what it meets: fixed straight down it went 9 cm into a breastplate at 60 degrees; asked each time the matrices are brought up to date)
  const up = g.updateMatrixWorld; g.updateMatrixWorld = function (force) { const r = f.head.rotation, turn = Math.min(1, Math.max(0, (Math.abs(r.y) - .12) / .5)); this.rotation.x = Math.min(1.5, 1.35 * turn + 2.2 * Math.max(0, -r.x)); this.updateMatrix(); return up.call(this, true); };
  return g;
}
/** A sash at the waist: tied in front, its ends down the skirt; `jade`: a pendant on its cord. */
export function sash(f, colour, { jade = null, ends = true } = {}) {
  const [tw, th, td] = f.spec.torso.size, y = th * (f.spec.torso.waist ?? .35) - .07, g = group(f, f.pelvis, 'sash'); g.position.y = y;
  P(g, 'cloth', colour, [tw + .085, .1, td + .125], [0, 0, 0], 'sash');
  if (ends) for (const s of [0, 1]) P(g, 'cloth', colour, [.07, s ? .2 : .26, .02], [-.05 + s * .085, s ? -.13 : -.16, -(td / 2 + .08)], 'sash end', .004);
  if (jade) { P(g, 'cloth', '#3a2a1a', [.018, .16, .016], [.17, -.1, -(td / 2 + .078)], 'jade cord', .003); P(g, 'gold', jade, [.065, .065, .022], [.17, -.2, -(td / 2 + .08)], 'jade', .006); }
  return g;
}
/** Wraps or a leather guard round the forearms (sides: 'L', 'R'). */
export function wristWraps(f, colour, { sides = ['L', 'R'], kind = 'cloth', h = .16 } = {}) {
  const [aw, , ad] = f.spec.arm.size, below = f.armLen * (1 - f.armJoint);
  for (const s of sides) P(group(f, f[`fore${s}`], `wrap${s}`), kind, colour, [aw + .04, h, ad + .04], [0, -below + h / 2, 0], 'wrist wrap');
}
const FACIAL = ['beard', 'beardStyle', 'goatee', 'moustache', 'stubble', 'sideburns'];
/** A designed face with its own grooming: m = { fringe: a FRINGES name, beard: 'full'|'chops'|'chin'|'jaw', goatee, moustache, and any other feature of the face (eyeH, browThick, weathered, ...) }.
 *  Put on after the faces are chosen apart, so nobody else's face moves; the colours are the figure's own. */
export function groomed(shape, { fringe, beard, ...m }) {
  const look = { ...shape, ...m, fringe: [...(fringe ? FRINGES[fringe] : shape.fringe)] };
  for (const h of FACIAL) if (!m[h]) delete look[h]; else if (m[h] === true) look[h] = '#3a2418';
  if (beard) { look.beard = '#3a2418'; if (beard !== 'jaw') look.beardStyle = beard; }
  look.hair = [shape.hair?.[0] ?? '#3a2a20', look.fringe.some(n => n) ? 1 : 0]; return look;
}
/** The locks of `layeredHair`, by style: `front`, `side` (from the brow back) and `back` are clumps [columns, rows] of the head's own pixels (8 columns, 10 rows); `top` is the lumps on the crown [x, z, w, d, height] in columns
 *  (none under a crown or a flat cap). Long at the front is 2.7 rows (over a headband, above the brows), short .9 (the band shows). */
const CROWN = [[0, 0, 3, 3, 1.1], [3, 0, 2, 3, 1.7], [5, 0, 3, 2, 1.2], [0, 3, 2, 3, 1.6], [2, 3, 4, 3, 2.1], [6, 2, 2, 4, 1.4], [0, 6, 4, 2, 1.3], [4, 6, 4, 2, 1.7]], LOW = [[0, 0, 4, 4, .9], [4, 0, 4, 3, 1.3], [0, 4, 5, 4, 1.2], [4, 3, 4, 5, .8]];
export const HAIR_STYLES = {
  messy: { front: [[1, 2.7], [1, .9], [1, 2.6], [1, 1.5], [2, .9], [1, 2.4], [1, 1.3]], side: [[1, 1.4], [2, .9], [1, 2.6], [1, 4.2], [1, 5.4], [2, 7]], back: [[1, 7], [2, 8.4], [1, 7.2], [1, 9], [2, 7.8], [1, 6.8]], top: CROWN },          // a commoner's mop
  swept: { front: [[3, 2.3], [2, 1.7], [2, 1.2], [1, .8]], side: [[2, 1.6], [2, 2.4], [2, 4], [2, 5.6]], back: [[2, 6], [3, 6.8], [3, 6.2]], top: [[0, 0, 4, 4, 2], [4, 0, 4, 3, 1.4], [0, 4, 5, 4, 1.6], [4, 3, 4, 5, 1.1]] },                // combed to one side
  open: { front: [[1, 2.5], [1, .85], [3, .7], [2, .85], [1, 2.4]], side: [[2, .9], [1, 2.4], [2, 4.4], [3, 6.4]], back: [[2, 7], [2, 7.8], [2, 7.2], [2, 7.6]], top: LOW },                                                             // a clear brow: a circlet shows
  curly: { front: [[1, 1.5], [1, 1.1], [1, 1.7], [1, 1], [1, 1.4], [1, 1.8], [1, 1.1], [1, 1.6]], side: [[1, 1.8], [1, 2.4], [1, 2], [1, 3.2], [1, 3.8], [1, 4.6], [2, 5.2]], back: [[1, 5.4], [1, 6], [2, 5.2], [1, 6.2], [1, 5.4], [2, 5.8]],
    top: [[0, 0, 2, 2, 1.2], [2, 0, 2, 2, 1.7], [4, 0, 2, 2, 1.3], [6, 0, 2, 2, 1.6], [0, 2, 2, 3, 1.8], [2, 2, 3, 3, 2], [5, 2, 3, 3, 1.5], [0, 5, 3, 3, 1.3], [3, 5, 2, 3, 1.7], [5, 5, 3, 3, 1.2]] },                                       // short and thick
  long: { front: [[1, 2.7], [2, 1.5], [1, .9], [2, .9], [1, 1.6], [1, 2.6]], side: [[1, 1.6], [1, 1.1], [1, 2.4], [2, 7.8], [3, 8.8]], back: [[2, 9], [1, 8.4], [2, 9.2], [1, 8.6], [2, 9]], top: LOW },                                       // to the jaw behind the ears
  under: { front: [[1, 2.4], [1, 1.5], [1, 1.9], [2, 1.1], [1, 2.1], [1, 1.4], [1, 2.5]], side: [[1, 2.2], [2, 1.8], [1, 2.6], [2, 5], [2, 6.8]], back: [[1, 7], [2, 7.8], [2, 7], [1, 8], [2, 7.4]], top: [] },                              // under a crown
};
const HEADGEAR = ['helmet', 'hood', 'hat'];
/** Hair with thickness: lumps on the crown and locks that hang over the brow, the ears and whatever band is worn (a headband shows between them; its tails and a tied tail are moved out over the back hair). It goes on over the painted hair,
 *  which stays, after the figure is surfaced. At the front no lock comes lower than the brows, and a side lock is long only behind the ear: a long box beside the face changes the face's outline (the user, 2026-12-04). Each clump has its own
 *  depth, 1 cm or more from its neighbour's, so no two lie in one plane. One mesh, one draw. While a helmet, a hood or a hat is on the head it hides itself (a clip that takes the helmet off shows it). */
export function layeredHair(f, colour, { style = 'messy', over = .03 } = {}) {
  const S = typeof style === 'string' ? HAIR_STYLES[style] : style; if (!S) throw new Error(`layeredHair: no style ${style}`);
  const [hw, hh, hd] = headSize(f), cx = hw / 8, cz = hd / 8, row = hh / 10, pos = [], nor = [], col = [], base = new T.Color(colour), c = new T.Color(); let n = 0;
  const luma = (base.r + base.g + base.b) / 3, lift = luma < .03 ? 2.2 : luma < .08 ? 1.7 : 1.25, dark = luma < .03 ? .02 : .004;   // (black hair gets a floor, or its locks close up into one black block on the shaded side)
  const rnd = k => { const v = Math.sin(k * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  /** A lock: a box of the head's pixels, each its own tone; `tip`: its lowest pixels darker, its top edge lit. */
  const box = ([w, h, d], [x, y, z], bright = 1) => {
    const seed = ++n * 31, shadeOf = [1.02, .84, 1.16, .94, 1.08][n % 5] * bright, lo = [x - w / 2, y - h / 2, z - d / 2], sz = [w, h, d];
    for (let ax = 0; ax < 3; ax++) for (const sg of [-1, 1]) {
      const u = (ax + 1) % 3, v = (ax + 2) % 3, nu = Math.max(1, Math.round(sz[u] / cx)), nv = Math.max(1, Math.round(sz[v] / cx));
      for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) {
        const at = (p, q) => { const o = [0, 0, 0]; o[ax] = lo[ax] + (sg > 0 ? sz[ax] : 0); o[u] = lo[u] + sz[u] * p / nu; o[v] = lo[v] + sz[v] * q / nv; return o; };
        const q = [at(a, b), at(a + 1, b), at(a + 1, b + 1), at(a, b + 1)], t = ax === 1 ? .5 : (u === 1 ? (a + .5) / nu : (b + .5) / nv), k = shadeOf * lift * [.86, 1, 1.14][Math.floor(rnd(seed + ax * 7 + (sg > 0 ? 3 : 0) + a * 13 + b * 17) * 3)] * (ax === 1 ? (sg > 0 ? 1.12 : .6) : .8 + .34 * t);
        const fl = dark * k; c.setRGB(Math.min(1, base.r * k + fl), Math.min(1, base.g * k + fl * .85), Math.min(1, base.b * k + fl * .9));
        for (const m of sg > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { pos.push(...q[m]); const no = [0, 0, 0]; no[ax] = sg; nor.push(...no); col.push(c.r, c.g, c.b); }
      }
    }
  };
  const thick = i => over + .012 * [1, 3, 0, 2, 4][i % 5], rise = i => .018 + .009 * [0, 2, 1, 3][i % 4];
  for (const [i, [x, z, w, d, h]] of S.top.entries()) box([w * cx + .012 + .006 * (i % 3), h * row * .62, d * cz + .012 + .006 * ((i + 1) % 3)], [-hw / 2 + (x + w / 2) * cx, hh + h * row * .31 - .004, -hd / 2 + (z + d / 2) * cz], 1.05);
  const hang = (list, place) => { let k = 0; for (const [i, [w, r]] of list.entries()) { const up = S.top.length ? rise(i) : -.006 - .005 * (i % 3); place(k + w / 2, w, r * row + up, up, thick(i)); k += w; } };
  hang(S.front, (k, w, len, up, t) => box([w * cx + .004, len, t + .02], [-hw / 2 + k * cx, hh + up - len / 2, -(hd / 2 + t / 2 - .01)], 1.06));
  hang(S.back, (k, w, len, up, t) => box([w * cx + .004, len, t + .02], [-hw / 2 + k * cx, hh + up - len / 2, hd / 2 + t / 2 - .01], 1.2));
  for (const s of [-1, 1]) hang(S.side, (k, w, len, up, t) => box([t + .02, len, w * cz + .004], [s * (hw / 2 + t / 2 - .01), hh + up + .003 - len / 2, -hd / 2 + k * cz]));
  const geo = new T.BufferGeometry(); for (const [k, a] of [['position', pos], ['normal', nor], ['color', col]]) geo.setAttribute(k, new T.Float32BufferAttribute(a, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: 0 })); m.castShadow = m.receiveShadow = true; m.name = 'locks'; m.userData.surface = { kind: 'hair', piece: true, name: 'locks' };
  const g = group(f, f.head, 'layeredHair'); g.userData.style = typeof style === 'string' ? style : 'own'; g.add(m);
  for (const [k, part] of [['headband', 'headband tail'], ['ponytail', null]]) f.props[k]?.traverse(o => { if (o.isMesh && (!part || o.name === part)) o.position.z += .085; });
  // (hidden under what covers the head; asked each time the figure's matrices are brought up to date, so a clip that lifts the helmet off needs no word about the hair)
  const covered = () => HEADGEAR.some(k => { const w = f.props[k]; return w && w.visible !== false && w.parent === f.head; }), up = g.updateMatrixWorld;
  g.updateMatrixWorld = function (force) { this.visible = !covered(); return up.call(this, force); }; g.visible = !covered();
  return g;
}
