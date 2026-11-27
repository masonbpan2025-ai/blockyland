// The cast of The Age of Broken Blocks (BROKEN_BLOCKS_STORY.md), on the bendy figure rig (ironFigure.js), after the
// series' concept art (outputs/broken-blocks/common/cast_designs): faithful block-game proportions and faces (a tall head, a
// long nose, one dark brow, small white-and-green eyes, painted on a pixel grid), with the epic in the costumes: worn
// pixel textures, layered armour, ragged cloth, fur, gold trim, each realm in its own look.
//   the Redstone Legion (Qin): grey pillagers in crimson and charcoal, teal trousers, ragged red cowls, crossbows;
//     Warlord Ignis with one great spiked pauldron and gauntlet, a glowing redstone crossbow, a tattered red cape
//   the Bog-Benders (Chu): Vira, a witch in a purple mantle and a dark green robe under a stepped black hat; hooded,
//     masked archers in leather; boatmen in chain-mail coifs
//   the Gilded Maritime (Qi): merchant lords in long royal-blue robes edged with gold over white, flat caps with gold
//     bands; guards in quilted blue with gold studs under gold-banded hoods
//   the Frost-Iron Vigil (Yan): dark-skinned northerners in navy hooded cloaks with grey trim, white fur collars and
//     cuffs, bows and crossbows
//   Jin: Old George, bald and white-bearded, in gold checker mail with purple sleeves and a ragged red cape; Tusker-Khan,
//     a huge piglin in gold plate with a skull buckle and a leather loincloth; villager axemen with spiked iron
//     pauldrons; piglin brutes
//   the Hallowed Citadel: the king in red with a green stole and a gold crown, Selene, Glint, Bram and the crested
//     legion; Old Pell; Mordrek of the Ashen March; the End-Walkers
// Original designs in the style of block games: no character, costume or model is taken from another film or game.
import * as T from 'three';
import { makeFigure, part, glowBox, paintedFace, hash } from './ironFigure.js';

/** A colour made darker (k < 1) or lighter, as #rrggbb (the painters' noise reads hex). */
const shade = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0'); return '#' + f(n >> 16) + f(n >> 8 & 255) + f(n & 255); };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const SKIN = { villager: '#a8765a', light: '#b98a6a', dark: '#7c4e3c', old: '#b89a8a', pillager: '#9a9e9c', piglin: '#d89a8c', witch: '#a8765a' };
const LOOK = { density: 80 };

// ------------------------------------------------------------------ pixel painting
/** Paint a grid of block pixels, each a shade of `c` chosen by hash (the look of a block texture). */
const pixels = (c, cols = 16, rows = 16, vary = .1, seed = 1) => g => { for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) g.r(x / cols, y / rows, 1 / cols + .002, 1 / rows + .002, shade(c, 1 + (hash(x, y, seed) - .5) * 2 * vary)); };
/** A worn cloth or leather: block pixels, a darker hem and edge, a few dark and light flecks. */
const worn = (c, seed = 1, vary = .1) => g => {
  pixels(c, 16, 16, vary, seed)(g);
  g.r(0, .94, 1, .06, shade(c, .65)); g.r(0, 0, 1, .04, shade(c, .8));
  for (let i = 0; i < 7; i++) g.r(Math.floor(hash(i, seed) * 16) / 16, Math.floor(hash(i, seed + 2) * 16) / 16, 1 / 16, 1 / 16, shade(c, hash(i, seed + 4) < .5 ? .7 : 1.2));
};
/** Mottled plate in rows, a highlight on each top edge, rivets. */
const plates = (c, [y0, y1] = [0, 1], rows = 3) => g => {
  const step = (y1 - y0) / rows;
  for (let k = 0; k < rows; k++) { const y = y0 + k * step; pixels(c, 12, 3, .14, k + 3)({ r: (u, v, w, h, col) => g.r(u, y + v * step * .85, w, h * step * .85, col) }); g.r(0, y, 1, step * .12, shade(c, 1.3)); g.r(0, y + step * .85, 1, step * .15, shade(c, .45)); for (const x of [.06, .88]) g.r(x, y + step * .35, .06, step * .25, shade(c, 1.45)); }
};
/** Chain mail in a checker of two shades (gold or iron). */
const checker = (a, b, [y0, y1] = [0, 1], n = 10) => g => { const rows = Math.max(1, Math.round(n * (y1 - y0) * 1.2)); for (let y = 0; y < rows; y++) for (let x = 0; x < n; x++) g.r(x / n, y0 + y * (y1 - y0) / rows, 1 / n + .002, (y1 - y0) / rows + .002, (x + y) % 2 ? a : b); };
/** Trim down both sides of a robe's opening and along the hem (with a pattern of dots); `inner` the panel between. */
const robeEdge = (trim, inner) => g => { if (inner) g.r(.34, 0, .32, 1, inner); for (const x of [.28, .66]) { g.r(x, 0, .06, 1, trim); for (let y = .04; y < 1; y += .12) g.r(x + .015, y, .03, .04, shade(trim, .7)); } g.r(0, .92, 1, .08, trim); };
const strap = (c = '#3a2416', dir = 1) => g => { for (let i = 0; i < 12; i++) { const u = i / 11; g.r(dir > 0 ? .06 + u * .78 : .78 - u * .72, u * .6, .14, .06, c); } };
const belt = (c = '#4a2c1a', buckle = '#9a9a9e', y = .66) => g => { g.r(0, y, 1, .08, c); g.r(0, y, 1, .015, shade(c, 1.4)); g.r(.42, y - .015, .16, .11, buckle); g.r(.46, y + .015, .08, .05, c); };
const fur = (c, seed = 2) => g => { pixels(c, 12, 6, .16, seed)(g); for (let i = 0; i < 12; i++) g.r(Math.floor(hash(i, seed) * 12) / 12, .7 + hash(i, seed + 3) * .3, 1 / 12, .3, shade(c, .75)); };
const compose = (...fns) => g => { for (const f of fns) f && f(g); };

// ------------------------------------------------------------------ faces
/**
 * A villager's face on a 16 × 20 grid of half block pixels (the nose is a box of its own over columns 6-9): one dark
 * brow over rows 6-7 whose inner half drops (anger) or lifts (worry), small eyes on rows 8-9 (white outside, the iris
 * inside), and, only while speaking, a dark mouth under the nose. look: { skin, iris, brow, split (two brows), thin,
 * hair: [colour, rows], beard, sideburns, scar, wrinkles, lashes, mask (a cloth mask from row 11), coif (mail round the
 * face), sclera }
 */
export function villagerFace(look) {
  const { skin, iris = '#2e8a3a', brow = '#2a1c14', sclera = '#e8e4dc' } = look;
  return (g, e) => {
    const P = (x, y, c, w = 1, h = 1) => g.r(x / 16, y / 20, w / 16 + .002, h / 20 + .002, c);
    for (let y = 0; y < 20; y++) for (let x = 0; x < 16; x++) P(x, y, shade(skin, 1 + (hash(x, y, 7) - .5) * .12 - (x === 0 || x === 15 ? .08 : 0)));
    P(0, 7, shade(skin, .86), 16, 1); // the brow's shadow
    if (look.hair) for (let y = 0; y < look.hair[1]; y++) P(0, y, shade(look.hair[0], 1 + (hash(y, 3) - .5) * .2), 16, 1);
    if (look.wrinkles) { P(4, 3, shade(skin, .8), 8, 1); P(5, 1, shade(skin, .82), 6, 1); }
    const open = clamp(e.eyeOpen * (1 - .4 * clamp(e.happy)), 0, 1.3);
    for (const [x0, inner] of [[2, 4], [10, 10]]) {
      if (open < .35) { P(x0, 9, '#1a100a', 4, 1); continue; }
      const h = open > .9 ? 2 : 1, y = open > .9 ? 8 : 9;
      P(x0, y, sclera, 4, h); P(inner, y, iris, 2, h); P(inner + (x0 < 8 ? 1 : 0), y, shade(iris, .55), 1, h);
      if (look.lashes) P(x0, y - 1, '#1a100a', 4, 1);
    }
    const drop = Math.round(clamp(e.browTilt, -1, 1) * 1.4), lift = Math.round(-clamp(e.browY, -1, 1));
    for (let x = 2; x < 14; x++) {
      if (look.split && x > 6 && x < 9) continue;
      const inner = x >= 5 && x <= 10, y = 6 + lift + (inner ? drop : 0) + (drop < 0 && (x < 3 || x > 12) ? 1 : 0);
      P(x, y, brow, 1, look.thin ? 1 : 2);
    }
    if (look.scar) { P(11, 5, shade(skin, .55), 1, 6); P(10, 7, shade(skin, .55), 3, 1); }
    if (look.sideburns) { P(0, 8, look.sideburns, 2, 9); P(14, 8, look.sideburns, 2, 9); }
    if (look.beard) { P(0, 10, look.beard, 3, 10); P(13, 10, look.beard, 3, 10); P(2, 15, look.beard, 12, 5); for (let i = 0; i < 10; i++) P(Math.floor(hash(i, 4) * 16), 12 + Math.floor(hash(i, 5) * 8), shade(look.beard, .8)); }
    if (look.mask) { P(0, 11, look.mask, 16, 9); for (let i = 0; i < 8; i++) P(Math.floor(hash(i, 6) * 16), 11 + Math.floor(hash(i, 8) * 9), shade(look.mask, 1.2)); }
    if (look.coif) { P(0, 0, look.coif, 16, 4); P(0, 0, look.coif, 2, 20); P(14, 0, look.coif, 2, 20); P(0, 18, look.coif, 16, 2); }
    const m = clamp(e.mouthOpen);
    if (!look.mask && m > .12) P(5, 17, '#2a0e0a', 6, m > .5 ? 2 : 1);
    if (e.tears > .1) { P(3, 10, '#7ab0d8', 1, 3); P(12, 10, '#7ab0d8', 1, 3); }
  };
}
/** A piglin's face on a 20 × 16 grid (a wide head): small eyes under a brow; the snout, tusks and ears are boxes. */
function piglinFace(look) {
  const { skin, brow = '#5a2a28', iris = '#3a1a14' } = look;
  return (g, e) => {
    const P = (x, y, c, w = 1, h = 1) => g.r(x / 20, y / 16, w / 20 + .002, h / 16 + .002, c);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 20; x++) P(x, y, shade(skin, 1 + (hash(x, y, 9) - .5) * .16 - (y > 12 ? .08 : 0)));
    const open = clamp(e.eyeOpen * (1 - .4 * clamp(e.happy)), 0, 1.3), drop = Math.round(clamp(e.browTilt, -1, 1) * 1.2);
    for (const [x0, inner] of [[3, 6], [13, 13]]) { if (open < .35) { P(x0, 6, '#1a0e0a', 4, 1); continue; } P(x0, 5, look.red ? '#e8d0c0' : '#ece4d8', 4, 2); P(inner, 5, look.red ? '#a81a14' : iris, 1, 2); }
    for (let x = 2; x < 18; x++) { const inner = x >= 6 && x <= 13; P(x, 3 + (inner ? drop : 0), brow, 1, 1); }
    if (look.scar) P(15, 2, shade(skin, .6), 1, 6);
    if (clamp(e.mouthOpen) > .12) P(6, 15, '#2a0e0a', 8, 1);
  };
}

// ------------------------------------------------------------------ the body
/**
 * A figure in block-game proportions (2.1 m: a 0.625 m head, a 0.75 m body, 0.75 m legs), clothes from `o`.
 * o: { name, skin, robe, front, side, back, skirt: [colour, length, painter] | false, legs (colour or painter), boot,
 *      cuffs (a band above the boots), sleeve (colour or painter), cuff, hand, hair, face (look), faceFn, head, nose:
 *      [w, h, d] | false, noseC, wart, wide, tall, legLen, armLen, glowFace, jaw, extras(fig) }
 */
function person(o) {
  const skin = o.skin ?? SKIN.villager, robe = o.robe;
  const [hw, hh, hd] = o.head ?? [.5, .625, .5], w = o.wide ?? .5, d = .3, legLen = o.legLen ?? .75, armLen = o.armLen ?? .75;
  const face = paintedFace([hw, hh], [0, hh / 2, -hd / 2 - .0035], o.faceFn ?? villagerFace({ skin, ...o.face }), { res: 128, glow: o.glowFace });
  const boot = o.boot ?? '#3a2618', legP = typeof o.legs === 'function' ? o.legs : worn(o.legs ?? shade(robe, .7), 7);
  const skirt = o.skirt === false ? null : { c: o.skirt?.[0] ?? robe, len: o.skirt?.[1] ?? .45, paint: o.skirt?.[2] };
  const sleeve = typeof o.sleeve === 'function' ? o.sleeve : worn(o.sleeve ?? robe, 6), sleeveTop = typeof o.sleeve === 'string' ? o.sleeve : robe;
  const fig = makeFigure({
    name: o.name, scale: o.tall ?? 1, face,
    leg: { size: [.24, legLen, .24], gap: w / 2 - .125, look: LOOK, faces: { sides: compose(legP, g => { g.r(0, .78, 1, .22, boot); g.r(0, .78, 1, .04, shade(boot, 1.4)); if (o.cuffs) g.r(0, .7, 1, .1, o.cuffs); }), top: robe, bottom: boot },
      foot: { size: [.25, .1, .29], faces: { all: worn(boot, 9), top: shade(boot, 1.1) } } },
    hips: skirt && { size: [w + .06, skirt.len, d + .08], at: -skirt.len / 2 + .14, look: LOOK, faces: { sides: skirt.paint ?? worn(skirt.c, 8), top: robe, bottom: shade(skirt.c, .5) } },
    torso: { size: [w, .75, d], waist: .3, look: LOOK, faces: { front: o.front ?? worn(robe, 2), sides: o.side ?? worn(robe, 5), back: o.back ?? o.side ?? worn(robe, 6), top: robe, bottom: robe } },
    arm: { size: [.23, armLen, .23], look: LOOK, faces: { sides: compose(sleeve, o.cuff && (g => g.r(0, .84, 1, .16, o.cuff))), top: sleeveTop, bottom: o.hand ?? skin }, hand: { size: [.22, .12, .22], faces: { all: pixels(o.hand ?? skin, 4, 2, .08, 3) } } },
    head: { size: [hw, hh, hd], neck: .01, look: LOOK, faces: { all: pixels(skin, 8, 10, .08, 5), top: o.hair ? pixels(o.hair, 8, 8, .15, 6) : pixels(skin, 8, 8, .08, 6), back: o.hair ? pixels(o.hair, 8, 10, .15, 7) : pixels(skin, 8, 10, .08, 7),
      left: o.hair ? g => { pixels(skin, 8, 10, .08, 8)(g); g.r(0, 0, 1, .25, o.hair); g.r(.6, 0, .4, 1, o.hair); } : pixels(skin, 8, 10, .08, 8), right: o.hair ? g => { pixels(skin, 8, 10, .08, 9)(g); g.r(0, 0, 1, .25, o.hair); g.r(0, 0, .4, 1, o.hair); } : pixels(skin, 8, 10, .08, 9) } },
    extras: f => {
      if (o.nose !== false) { const [nw, nh, nd] = o.nose ?? [.125, .27, .125], nc = o.noseC ?? shade(skin, .94); f.props.nose = part(f.head, [nw, nh, nd], [0, hh * .55 - nh / 2, -hd / 2 - nd / 2], { all: pixels(nc, 2, 4, .1, 10), front: compose(pixels(nc, 2, 4, .1, 11), o.wart && (g => g.r(.5, .55, .5, .2, '#4a7a32'))), bottom: shade(nc, .6) }); }
      if (o.jaw) f.props.jaw = part(f.head, [hw * .7, hh * .16, .08], [0, hh * .1, -hd / 2 - .02], o.jaw);
      o.extras?.(f);
    },
  });
  if (fig.props.jaw) { const base = fig.face.set.bind(fig.face), jaw = fig.props.jaw, y0 = jaw.position.y; fig.face = { ...fig.face, set(e = {}) { base(e); jaw.position.y = y0 - clamp(e.mouthOpen ?? 0) * .1; } }; }
  return fig;
}

// ------------------------------------------------------------------ pieces of costume
/** A cape on the back; ragged: strips of different lengths at its hem. */
function cape(f, c, { w = .58, len = 1.15, ragged = true, mark } = {}) {
  const g = new T.Group(); g.position.set(0, .7, .19); f.chest.add(g);
  part(g, [w, len, .05], [0, -len / 2, 0], { all: worn(c, 11), back: compose(worn(c, 12), mark) });
  if (ragged) for (let i = 0; i < 5; i++) { const l = .08 + hash(i, 4) * .22; part(g, [w / 5 - .01, l, .045], [-w / 2 + w / 10 + i * w / 5, -len - l / 2, 0], { all: shade(c, .85 + hash(i, 5) * .2) }); }
  f.props.cape = g; return g;
}
/** A cowl or scarf round the shoulders, with drips of cloth hanging over the chest. */
function cowl(f, c, { drips = 4, w = .62 } = {}) {
  part(f.chest, [w, .2, .42], [0, .66, 0], { all: worn(c, 13, .14), top: worn(c, 14, .14) });
  for (let i = 0; i < drips; i++) { const l = .1 + hash(i, 6) * .16, x = -w / 2 + .08 + i * (w - .16) / (drips - 1); part(f.chest, [.1, l, .06], [x, .56 - l / 2, -.19], { all: shade(c, .9 + hash(i, 7) * .2) }); }
}
/** A pauldron on a shoulder (side -1 left, 1 right), with spikes; `gauntlet` armours the forearm too. */
function pauldron(f, side, c, { k = 1, spikes = 0, gauntlet = false } = {}) {
  const arm = side < 0 ? f.armL : f.armR, fore = side < 0 ? f.foreL : f.foreR;
  part(arm, [.32 * k, .16 * k, .34 * k], [side * .03, .03, 0], { all: plates(c, [0, 1], 2), top: pixels(c, 4, 4, .15, 2) }, { metalness: .55, roughness: .45 });
  part(arm, [.3 * k, .12 * k, .32 * k], [side * .04, -.11 * k, 0], { all: plates(shade(c, .85), [0, 1], 1) }, { metalness: .5, roughness: .5 });
  for (let i = 0; i < spikes; i++) part(arm, [.06, .2 * k, .06], [side * (.08 + .04 * k), .16 * k, -.12 + i * .12], { all: '#c8c8cc', top: '#e8e8ec' }, { metalness: .7, roughness: .3 }, [0, 0, side * -.3]);
  if (gauntlet) { part(fore, [.29, .36, .29], [0, -.16, 0], { all: plates(c, [0, 1], 3) }, { metalness: .55, roughness: .45 }); part(fore, [.3, .08, .3], [0, -.38, 0], { all: shade(c, .7) }, { metalness: .5 }); }
}
const bracers = (f, c) => { for (const fore of [f.foreL, f.foreR]) part(fore, [.26, .22, .26], [0, -.2, 0], { all: compose(worn(c, 14), g => { g.r(0, .15, 1, .1, shade(c, 1.35)); g.r(0, .75, 1, .1, shade(c, 1.35)); }) }); };
/** A hood over the head, its peak shading the eyes; `edge` a trim (or fur) round the face. */
function hood(H, c, edge, hh = .625) {
  const t = worn(c, 3, .12);
  part(H, [.58, .12, .58], [0, hh + .03, .02], { all: t }); for (const x of [-1, 1]) part(H, [.06, hh + .05, .58], [x * .29, hh / 2 + .02, .02], { all: t }); part(H, [.58, hh + .05, .06], [0, hh / 2 + .02, .29], { all: t });
  part(H, [.515, .08, .06], [0, hh - .02, -.27], { all: t }); // wider than the head: at 0.5 its ends lay flush with the head's sides (check-film-outfits.mjs; BODY_ACTING.md limit 12)
  if (edge) { const e = edge.fur ? fur(edge.c) : edge.c; part(H, [.6, .07, .07], [0, hh + .03, -.27], { all: e }); for (const x of [-1, 1]) part(H, [.07, hh, .07], [x * .29, hh / 2, -.27], { all: e }); }
}
function legionHelmet(H, crest = '#a01e1e', hh = .625) {
  const iron = '#9a9ea2';
  part(H, [.56, .22, .56], [0, hh - .04, 0], { all: plates(iron, [0, 1], 2), top: pixels(iron, 6, 6, .12, 2) }, { metalness: .65, roughness: .4 });
  for (const x of [-1, 1]) part(H, [.05, .34, .2], [x * .28, hh * .52, -.13], { all: pixels(iron, 2, 4, .14, 3) }, { metalness: .65, roughness: .4 });
  part(H, [.6, .05, .1], [0, hh * .83, -.29], shade(iron, .8), { metalness: .65 });
  part(H, [.56, .12, .12], [0, hh * .52, .3], shade(iron, .75), { metalness: .65 }, [-.35, 0, 0]);
  if (crest) { part(H, [.06, .08, .36], [0, hh + .1, 0], shade(iron, .7)); for (let i = 0; i < 7; i++) part(H, [.1, .28 - Math.abs(i - 3) * .03, .08], [0, hh + .3 - Math.abs(i - 3) * .02, -.27 + i * .09], { all: pixels(crest, 2, 4, .2, i) }); }
}
function flatCap(H, c, band = '#d8b040', { hh = .625, gem = true } = {}) {
  const g = new T.Group(); g.position.y = hh; H.add(g);
  part(g, [.56, .2, .56], [0, .1, 0], { all: compose(pixels(c, 8, 3, .12, 3), g2 => { g2.r(0, .7, 1, .3, band); for (let x = 0; x < 1; x += .125) g2.r(x, .78, .06, .1, shade(band, .7)); }), top: pixels(c, 8, 8, .1, 4) });
  if (gem) { part(g, [.14, .12, .04], [0, .12, -.29], band, { metalness: .8 }); glowBox(g, [.06, .06, .02], [0, .12, -.31], 0x2ee86a, 1); }
  return g;
}
export function crown(H, y, { c = '#e0b840', gem = 0x2ee86a, w = .54, tall = 1 } = {}) {
  const g = new T.Group(); g.position.set(0, y, 0); H.add(g);
  part(g, [w, .14, w], [0, .07, 0], { all: compose(pixels(c, 8, 2, .15, 4), g2 => { for (const x of [.15, .45, .75]) g2.r(x, .35, .1, .35, '#a81a1a'); }) }, { metalness: .85, roughness: .3 });
  for (const [x, z] of [[-1, -1], [0, -1], [1, -1], [-1, 1], [1, 1], [-1, 0], [1, 0], [0, 1]]) { const hgt = .18 * tall * (x === 0 && z === -1 ? 1.5 : 1); part(g, [.09, hgt, .09], [x * (w / 2 - .045), .14 + hgt / 2, z * (w / 2 - .045)], c, { metalness: .85, roughness: .3 }); }
  if (gem) glowBox(g, [.08, .08, .02], [0, .07, -w / 2 - .01], gem, 1.2);
  return g;
}
function nightcap(H, hh = .625) { const g = new T.Group(); H.add(g); part(g, [.54, .14, .54], [0, hh + .04, 0], '#e8dfcc'); part(g, [.16, .32, .16], [.12, hh + .2, .14], '#e8dfcc', null, [.5, 0, -.6]); part(g, [.1, .1, .1], [.26, hh + .34, .27], '#f4ecd8'); return g; }

// ------------------------------------------------------------------ weapons and things held
export function crossbow(hand, glow = false) {
  const g = new T.Group(); hand.add(g); const wood = glow ? '#6a1a12' : '#5a3418';
  part(g, [.08, .1, .8], [0, 0, -.24], { all: pixels(wood, 2, 8, .15, 3) }); part(g, [.82, .07, .08], [0, .02, -.52], { all: pixels(wood, 8, 1, .15, 4) });
  part(g, [.02, .02, .52], [0, .05, -.34], '#d8d0c0'); part(g, [.05, .05, .46], [0, .08, -.38], '#9a9ea2', { metalness: .7 });
  for (const s of [-1, 1]) { part(g, [.06, .09, .09], [s * .38, .02, -.52], '#5a5e64', { metalness: .7 }); part(g, [.01, .01, .3], [s * .2, .05, -.4], '#d8d0c0', null, [0, s * .55, 0]); }
  if (glow) { for (const [x, z] of [[-.3, -.52], [-.14, -.52], [.14, -.52], [.3, -.52], [0, -.1], [0, -.3]]) glowBox(g, [.07, .07, .07], [x, .03, z], 0xff3a10, 3); const l = new T.PointLight(0xff4a1a, 3, 4, 2); l.position.set(0, .1, -.4); g.add(l); g.userData.light = l; }
  return g;
}
export function spear(hand, len = 2.3) { const g = new T.Group(); hand.add(g); part(g, [.05, len, .05], [0, len * .3, 0], { all: pixels('#5a3a22', 1, 16, .15, 2) }); part(g, [.08, .36, .08], [0, len * .8 + .12, 0], '#c0c4c8', { metalness: .85, roughness: .25 }); part(g, [.1, .06, .1], [0, len * .8 - .06, 0], '#6a6e74', { metalness: .7 }); return g; }
export function sword(hand, c = '#c8ccd0', len = .85) { const g = new T.Group(); hand.add(g); part(g, [.05, .22, .06], [0, -.02, 0], '#2a1a10'); part(g, [.26, .05, .08], [0, .1, 0], '#8a7a5a', { metalness: .7 }); part(g, [.05, len, .11], [0, .12 + len / 2, 0], c, { metalness: .85, roughness: .22 }); return g; }
export function axe(hand, c = '#8e9296', big = 1, double = false) { const g = new T.Group(); hand.add(g); part(g, [.06, 1.2 * big, .06], [0, .38 * big, 0], { all: pixels('#4a2c18', 1, 12, .15, 3) }); part(g, [.05, .42 * big, .34 * big], [0, .86 * big, -.16 * big], { all: pixels(c, 4, 4, .14, 4) }, { metalness: .75, roughness: .35 }); if (double) part(g, [.05, .42 * big, .34 * big], [0, .86 * big, .16 * big], { all: pixels(c, 4, 4, .14, 5) }, { metalness: .75, roughness: .35 }); return g; }
export function bow(hand) { const g = new T.Group(); hand.add(g); for (let i = -3; i <= 3; i++) part(g, [.05, .21, .05], [0, i * .18, Math.abs(i) * Math.abs(i) * .013], '#4a2c14', null, [i * .08, 0, 0]); part(g, [.01, 1.16, .01], [0, 0, .12], '#d8d0b8'); return g; }
export function trident(hand) { const g = new T.Group(); hand.add(g); part(g, [.05, 2, .05], [0, .62, 0], '#2a6a6a', { metalness: .6 }); for (const x of [-.1, 0, .1]) part(g, [.04, .28, .04], [x, 1.68, 0], '#5ac0b0', { metalness: .6 }); part(g, [.26, .04, .04], [0, 1.55, 0], '#2a6a6a'); return g; }
export function staff(hand, gem = 0x9a5ae8, c = '#4a2c18') { const g = new T.Group(); hand.add(g); part(g, [.07, 1.9, .07], [0, .58, 0], { all: pixels(c, 1, 16, .15, 2) }); part(g, [.14, .14, .14], [0, 1.56, 0], c, { metalness: .5 }); glowBox(g, [.1, .1, .1], [0, 1.68, 0], gem, 1.3); return g; }
export function sceptre(hand) { const g = new T.Group(); hand.add(g); part(g, [.05, .75, .05], [0, .26, 0], '#d8b040', { metalness: .85, roughness: .3 }); part(g, [.12, .05, .12], [0, .62, 0], '#d8b040', { metalness: .85 }); glowBox(g, [.12, .12, .12], [0, .71, 0], 0x2ee86a, 1.4); return g; }
export function potion(hand, c = 0xc04ae8) { const g = new T.Group(); hand.add(g); part(g, [.13, .15, .13], [0, .02, 0], { all: '#d8e0e8' }, { roughness: .1 }); glowBox(g, [.1, .1, .1], [0, .01, 0], c, 1.3); part(g, [.06, .08, .06], [0, .13, 0], '#6a4a2a'); return g; }
export function torch(hand) { const g = new T.Group(); hand.add(g); part(g, [.06, .7, .06], [0, .2, 0], '#4a2c18'); glowBox(g, [.12, .16, .12], [0, .6, 0], 0xffa040, 3); const l = new T.PointLight(0xff9a40, 4, 8, 2); l.position.set(0, .7, 0); g.add(l); g.userData.light = l; return g; }
export function cup(hand, c = '#d8b040') { const g = new T.Group(); hand.add(g); part(g, [.1, .13, .1], [0, .02, -.04], c, { metalness: .7, roughness: .3 }); part(g, [.08, .02, .08], [0, .085, -.04], '#3a1a10'); return g; }
export function broom(hand) { const g = new T.Group(); hand.add(g); part(g, [.05, 1.4, .05], [0, -.3, 0], '#6a4a2c'); part(g, [.4, .22, .12], [0, -1.05, 0], '#b89a4a'); return g; }
export function shield(arm, c = '#8a1a1a', emblem = '#d8b040', [w, h] = [.6, .9]) {
  const g = new T.Group(); arm.add(g); g.position.set(0, -.32, -.16);
  part(g, [w, h, .07], [0, 0, 0], { all: shade(c, .5), back: compose(pixels(c, 8, 12, .12, 3), g2 => { for (const [x, y, ww, hh2] of [[0, 0, 1, .05], [0, .95, 1, .05], [0, 0, .06, 1], [.94, 0, .06, 1]]) g2.r(x, y, ww, hh2, emblem); g2.r(.38, .38, .24, .24, '#9a9ea2'); g2.r(.42, .12, .16, .2, emblem); g2.r(.42, .68, .16, .2, emblem); g2.r(.12, .44, .2, .12, emblem); g2.r(.68, .44, .2, .12, emblem); }) }, { roughness: .7 });
  return g;
}
const quiver = f => { part(f.chest, [.16, .5, .14], [.14, .3, .22], { all: pixels('#4a2c18', 2, 6, .15, 3) }, null, [0, 0, -.35]); for (let i = 0; i < 3; i++) part(f.chest, [.03, .14, .03], [.22 + i * .03, .58, .22], '#e8e0d0', null, [0, 0, -.35]); };

// ------------------------------------------------------------------ the Hallowed Citadel
const ermine = g => { pixels('#ece6da', 10, 3, .05, 3)(g); for (let i = 0; i < 6; i++) g.r(hash(i, 2) * .9, hash(i, 3) * .6, .05, .3, '#141010'); };
export function king() {
  const red = '#9a1a1a';
  return person({ name: 'king', skin: SKIN.light, robe: red, front: compose(worn(red, 2), robeEdge('#d8b040'), g => { g.r(.4, 0, .2, .92, '#2a7a3a'); for (let y = .05; y < .9; y += .1) g.r(.44, y, .12, .04, '#d8b040'); }),
    skirt: [red, .62, compose(worn(red, 8), g => { g.r(.4, 0, .2, 1, '#2a7a3a'); g.r(0, .88, 1, .12, '#d8b040'); })], legs: '#6a1010', sleeve: red, cuff: '#d8b040', hair: '#5a3418',
    face: { iris: '#2e8a3a', brow: '#3a2414', hair: ['#5a3418', 2] },
    extras: f => { f.props.crown = crown(f.head, .625, { tall: 1.3 }); f.props.sceptre = sceptre(f.handL); f.props.sceptre.rotation.x = -Math.PI / 2; f.props.cup = cup(f.handR); f.props.cup.visible = false;
      part(f.chest, [.62, .16, .42], [0, .66, 0], { all: ermine, top: ermine }); cape(f, '#6a0e0e', { len: 1.3, ragged: false, mark: g => g.r(.4, .25, .2, .2, '#d8b040') }); } });
}
export function selene() {
  return person({ name: 'selene', skin: '#c8a08a', robe: '#e2dcea', front: compose(worn('#e2dcea', 2, .05), robeEdge('#b0a8c8', '#5a3a7a')), skirt: ['#d8d2e2', .75, compose(worn('#d8d2e2', 8, .05), g => g.r(.36, 0, .28, 1, '#5a3a7a'))], legs: '#c8c2d4', boot: '#3a2a4a', sleeve: '#d8d2e2', cuff: '#5a3a7a', hair: '#1a1418', wide: .48, nose: [.1, .2, .1],
    face: { iris: '#7a4aa8', brow: '#1a1418', split: true, thin: true, lashes: true, hair: ['#1a1418', 2] },
    extras: f => { part(f.head, [.54, .7, .1], [0, .28, .26], '#1a1418'); for (const x of [-1, 1]) part(f.head, [.06, .5, .52], [x * .28, .34, .02], { all: pixels('#1a1418', 2, 6, .15, 3) }); f.props.hair = part(f.chest, [.44, .7, .05], [0, .1, .18], '#1a1418');
      const t = new T.Group(); t.position.y = .625; f.head.add(t); part(t, [.52, .05, .52], [0, .03, 0], '#c8ccd8', { metalness: .85, roughness: .2 }); for (const x of [-.14, 0, .14]) part(t, [.05, x ? .14 : .24, .04], [x, .13, -.24], '#c8ccd8', { metalness: .85, roughness: .2 }); glowBox(t, [.06, .07, .03], [0, .22, -.27], 0xa06ad8, 1.3); } });
}
export function glint() {
  const p = '#4a1e5a';
  return person({ name: 'glint', skin: SKIN.villager, robe: p, front: compose(worn(p, 2), robeEdge('#c89a2a', '#1e1024'), g => { for (let i = 0; i < 7; i++) g.r(.14 + i * .12, .12 + Math.sin(i / 6 * Math.PI) * .16, .05, .05, '#e0b840'); }), skirt: [p, .65, compose(worn(p, 8), robeEdge('#c89a2a', '#1e1024'))], tall: .98, wide: .46,
    face: { iris: '#8a6a20', brow: '#1a1210', sideburns: '#1a1210' },
    extras: f => { flatCap(f.head, '#2a1034', '#c89a2a', { gem: false }); const m = new T.Group(); m.position.set(.13, .625 * .55, -.26); f.head.add(m); for (const [x, y, w, h] of [[0, .06, .13, .02], [0, -.06, .13, .02], [-.06, 0, .02, .13], [.06, 0, .02, .13]]) part(m, [w, h, .02], [x, y, 0], '#e8c050', { metalness: .9, roughness: .2 }); part(m, [.012, .3, .012], [.07, -.2, 0], '#e8c050', { metalness: .9 }); } });
}
/** A legionary of the Citadel: segmented iron over a red tunic, a crested helmet, a red shield; 'spear' | 'sword' | 'bow'. */
export function guard(i = 0, arms = 'spear', o = {}) {
  const red = ['#8a1a1a', '#7a1616', '#922020'][i % 3], iron = '#9a9ea2';
  return person({ name: o.name ?? `guard${i}`, skin: [SKIN.villager, SKIN.dark, SKIN.light][i % 3], robe: red, front: compose(worn(red, 2), plates(iron, [.02, .6], 5), g => g.r(.44, .02, .12, .58, shade(iron, .7)), belt('#4a2c1a', '#c89a2a', .62)), side: compose(worn(red, 5), plates(iron, [.02, .6], 5)),
    skirt: [red, .42, compose(worn(red, 8), g => { for (let x = 0; x < 1; x += .125) { g.r(x + .01, .1, .1, .9, '#5a3420'); g.r(x + .01, .82, .1, .12, iron); } })], legs: '#4a2c1a', boot: '#2a1a10', sleeve: red, tall: o.tall ?? 1,
    face: { iris: '#2e7a3a', brow: o.beard ? '#9a948a' : '#2a1a12', beard: o.beard, scar: o.scar, wrinkles: !!o.beard },
    extras: f => { f.props.helmet = new T.Group(); f.head.add(f.props.helmet); legionHelmet(f.props.helmet, i % 3 === 2 && !o.beard ? null : '#a01e1e'); pauldron(f, -1, iron); pauldron(f, 1, iron); bracers(f, '#5a3420');
      if (o.cape) cape(f, o.cape, { mark: g => g.r(.4, .3, .2, .2, '#d8b040') });
      if (arms === 'spear') { f.props.spear = spear(f.handR); f.props.shield = shield(f.foreL); }
      if (arms === 'sword') { f.props.sword = sword(f.handR); f.props.sword.rotation.x = -Math.PI / 2; f.props.shield = shield(f.foreL); }
      if (arms === 'bow') { f.props.bow = bow(f.handL); f.props.bow.rotation.x = -Math.PI / 2; quiver(f); } } });
}
export const bram = () => guard(0, 'sword', { name: 'bram', beard: '#c8c2b8', scar: true, tall: 1.05, cape: '#7a1010' });
export function pell() {
  const lea = '#6a4a2c';
  return person({ name: 'pell', skin: SKIN.old, robe: '#5a4430', front: compose(worn('#5a4430', 2), plates(lea, [.04, .5], 3), strap('#3a2416'), belt()), skirt: ['#4a3826', .5], legs: '#4a3826', sleeve: '#5a4430',
    face: { iris: '#4a6a8a', brow: '#e8e2d8', beard: '#e8e2d8', wrinkles: true, scar: true },
    extras: f => { cape(f, '#4a3a2a', { len: 1 }); bracers(f, lea); f.props.broom = broom(f.handR); f.props.broom.visible = false; f.props.torch = torch(f.handR); f.props.torch.rotation.x = -.4; f.props.torch.visible = false; } });
}
export function herald() {
  return person({ name: 'herald', skin: SKIN.villager, robe: '#8a1a1a', front: compose(worn('#8a1a1a', 2), robeEdge('#d8b040', '#e8dcc0'), belt()), skirt: ['#8a1a1a', .5], face: { iris: '#2e8a3a', brow: '#2a1a10' },
    extras: f => { flatCap(f.head, '#8a1a1a', '#d8b040', { gem: false }); part(f.head, [.05, .34, .05], [.18, .82, .1], '#e8e0d0', null, [-.3, 0, -.3]); } });
}
export function jester() {
  return person({ name: 'jester', skin: SKIN.light, robe: '#c09a20', front: compose(worn('#c09a20', 2), g => { g.r(.5, 0, .5, 1, '#8a1a1a'); for (let i = 0; i < 4; i++) g.r(.42, .1 + i * .22, .16, .1, '#2a2a6a'); }), skirt: false, legs: '#8a1a1a', sleeve: '#2a2a6a', face: { iris: '#3c5a7a', brow: '#6a4024' },
    extras: f => { part(f.head, [.54, .12, .54], [0, .66, 0], '#8a1a1a'); for (const s of [-1, 1]) { part(f.head, [.12, .4, .12], [s * .26, .82, 0], s < 0 ? '#c09a20' : '#2a2a6a', null, [0, 0, s * -.9]); part(f.head, [.1, .1, .1], [s * .46, .92, 0], '#d8b040', { metalness: .7 }); } } });
}
export function maren() {
  return person({ name: 'maren', skin: '#c8a08a', robe: '#1e2a6a', front: compose(worn('#1e2a6a', 2, .05), robeEdge('#b0b8d0', '#d8dce8')), skirt: ['#1a2460', .75, compose(worn('#1a2460', 8, .05), robeEdge('#b0b8d0', '#d8dce8'))], legs: '#1a2460', hair: '#5a3418', wide: .48, nose: [.1, .2, .1], sleeve: '#1e2a6a', cuff: '#b0b8d0',
    face: { iris: '#4a6a9a', brow: '#4a2a12', split: true, thin: true, lashes: true, hair: ['#5a3418', 2] },
    extras: f => { part(f.head, [.54, .7, .1], [0, .28, .26], '#5a3418'); for (const x of [-1, 1]) part(f.head, [.06, .5, .52], [x * .28, .34, .02], { all: pixels('#5a3418', 2, 6, .15, 3) }); crown(f.head, .625, { c: '#b0b8c8', gem: 0x5a8ad8, w: .5, tall: .7 }); } });
}
export function mordrek() {
  const ashp = '#5a5658';
  return person({ name: 'mordrek', skin: SKIN.old, robe: '#2e2a2c', front: compose(worn('#2e2a2c', 2), plates(ashp, [.02, .62], 5), g => g.r(.4, .12, .2, .2, '#7a1a14'), belt('#1a1618', '#7a1a14', .62)), side: compose(worn('#2e2a2c', 5), plates(ashp, [.02, .62], 5)), skirt: ['#262224', .6], legs: '#262224', sleeve: '#2e2a2c', tall: 1.04,
    face: { iris: '#c8301e', brow: '#e8e2da', beard: '#d8d2ca', wrinkles: true },
    extras: f => { const g = new T.Group(); g.position.y = .625; f.head.add(g); part(g, [.54, .1, .54], [0, .05, 0], '#1e1a1c'); for (const [x, z, h] of [[-.2, -.2, .32], [0, -.23, .46], [.2, -.2, .32], [-.23, .1, .24], [.23, .1, .24]]) part(g, [.08, h, .08], [x, .1 + h / 2, z], '#141214'); glowBox(g, [.06, .06, .02], [0, .1, -.28], 0xff5a2a, 1.2);
      pauldron(f, -1, ashp, { spikes: 3 }); pauldron(f, 1, ashp, { spikes: 3 }); part(f.chest, [.64, .18, .44], [0, .66, 0], { all: fur('#2a2420') }); cape(f, '#141214'); f.props.staff = staff(f.handR, 0xff6a2a); } });
}
/** Court extras: villagers of the trades in long robes. */
export function courtier(i = 0) {
  const C = [['#8a6a4a', '#e8dcc0'], ['#5a2a6a', '#d8b040'], ['#6a5a2a', '#3a5a22'], ['#e0d8c8', '#2a4a8a'], ['#6a4a34', '#3a2a1a'], ['#7a7464', '#6a2a1a']][i % 6];
  return person({ name: `courtier${i}`, skin: [SKIN.villager, SKIN.light, SKIN.dark][i % 3], robe: C[0], front: compose(worn(C[0], 2), robeEdge(C[1]), belt()), skirt: [C[0], .6], sleeve: C[0], cuff: C[1],
    face: { iris: '#2e8a3a', brow: '#2a1a10', beard: i % 5 === 4 ? '#b8b2a8' : null },
    extras: f => { if (i % 6 === 2) { part(f.head, [.8, .04, .8], [0, .63, 0], '#a8904a'); part(f.head, [.5, .14, .5], [0, .7, 0], '#a8904a'); } else if (i % 6 === 1) flatCap(f.head, '#4a1e5a', '#d8b040', { gem: false }); } });
}

// ------------------------------------------------------------------ Qin: the Redstone Legion
/** A pillager of the Legion: a grey head, charcoal and crimson cloth, straps, teal trousers, a crossbow (or a pike). */
export function pillager(i = 0, arms = 'crossbow') {
  const red = ['#6a1a16', '#5a1614', '#7a201a'][i % 3], char = '#2e2a2c';
  return person({ name: `pillager${i}`, skin: SKIN.pillager, robe: char, front: compose(worn(char, 2 + i, .14), g => { g.r(.3, .1, .4, .55, red); }, strap('#4a2c1a', 1), i % 2 ? strap('#4a2c1a', -1) : null, belt('#3a2416', '#8a8e94', .64)),
    side: worn(red, 5, .14), skirt: [red, .3, compose(worn(red, 8, .14), g => { for (let x = 0; x < 1; x += .2) g.r(x + .02, .6, .14, .4, shade(red, .7)); })], legs: '#1e4a42', boot: '#2a1a10', cuffs: '#5a3a22', sleeve: char,
    face: { iris: '#2e8a3a', brow: '#1e1e1e', split: true, sclera: '#d8d8d4' },
    extras: f => { if (i % 2 === 0) cowl(f, red, { drips: 3, w: .58 }); bracers(f, '#4a2c1a'); if (i % 3 === 1) pauldron(f, -1, '#6a6e74');
      if (arms === 'crossbow') f.props.crossbow = crossbow(f.handR); else f.props.spear = spear(f.handR, 2.5); } });
}
export function ignis() {
  const red = '#8a1a14', iron = '#7a7e84';
  return person({ name: 'ignis', skin: SKIN.pillager, robe: '#262224', front: compose(worn('#5a1414', 2, .16), g => { for (let k = 0; k < 18; k++) g.r(Math.floor(hash(k, 3) * 8) / 8, .15 + Math.floor(hash(k, 4) * 6) / 12, 1 / 8, 1 / 12, '#3a0e0e'); }, belt('#2a1a10', '#a8acb0', .6)),
    side: worn('#5a1414', 5, .16), skirt: ['#4a1212', .42, compose(worn('#4a1212', 8, .16), g => { for (let x = 0; x < 1; x += .2) g.r(x + .02, .55, .14, .45, '#2a0a0a'); })], legs: '#1e4a42', boot: '#2a1a10', cuffs: '#5a3a22', sleeve: '#3a1212', tall: 1.12, wide: .54,
    face: { iris: '#2e8a3a', brow: '#141414', split: true, sclera: '#d8d8d4', scar: true },
    extras: f => { cowl(f, red, { drips: 5, w: .66 }); pauldron(f, -1, iron, { k: 1.45, spikes: 3, gauntlet: true }); part(f.foreR, [.26, .24, .26], [0, -.2, 0], { all: worn('#4a2c1a', 14) }); cape(f, '#6a1010', { len: 1.25 });
      part(f.chest, [.26, .16, .06], [0, .1, -.18], { all: '#a8acb0', front: g => { g.r(0, 0, 1, 1, '#a8acb0'); g.r(.25, .28, .5, .44, '#2a1a10'); } }, { metalness: .6 });
      f.props.crossbow = crossbow(f.handR, true); f.props.crossbow.scale.setScalar(1.15); } });
}

// ------------------------------------------------------------------ Chu: the Bog-Benders
export function vira() {
  return person({ name: 'vira', skin: SKIN.witch, robe: '#1e3a2a', front: compose(worn('#1e3a2a', 2), g => { g.r(.44, 0, .12, 1, '#1e7a62'); }), skirt: ['#1a3424', .8, compose(worn('#1a3424', 8), g => g.r(.44, 0, .12, 1, '#1e7a62'))], legs: '#1a3424', boot: '#2a2418', sleeve: '#4a2068', cuff: '#3a1854', wart: true, noseC: '#8a5a44',
    face: { iris: '#2ee84a', brow: '#1a1210' },
    extras: f => { part(f.chest, [.7, .32, .42], [0, .6, 0], { all: worn('#4a2068', 13, .12), top: worn('#4a2068', 14) }); // the purple mantle over the shoulders
      const h = new T.Group(); h.position.y = .625; f.head.add(h);
      part(h, [.74, .06, .74], [0, .03, 0], { all: pixels('#1a1420', 8, 1, .1, 2) }); part(h, [.54, .22, .54], [0, .17, 0], { all: compose(pixels('#221a2a', 6, 3, .1, 3), g => g.r(0, .6, 1, .2, '#3a3440')) });
      part(h, [.4, .2, .4], [0, .37, .03], { all: pixels('#221a2a', 4, 2, .1, 4) }, null, [-.12, 0, 0]); part(h, [.26, .2, .26], [0, .54, .1], { all: pixels('#221a2a', 3, 2, .1, 5) }, null, [-.32, 0, 0]); part(h, [.14, .16, .14], [0, .66, .22], '#221a2a', null, [-.7, 0, 0]);
      part(h, [.12, .12, .04], [0, .17, -.28], '#3a3440'); glowBox(h, [.07, .07, .02], [0, .17, -.3], 0x4ae84a, 1.3);
      f.props.potion = potion(f.handR); } });
}
/** A Bog-Bender: a hood and a cloth mask (only the eyes show), leather, a bow and quiver (or a trident); 'mail': a boatman in a chain coif. */
export function bogBender(i = 0, arms = 'bow') {
  const c = ['#2e2c30', '#3a5a2a', '#5a3a24'][i % 3];
  if (arms === 'mail') { const m = checker('#7a7e84', '#5a5e64', [0, 1], 8); return person({ name: `bog${i}`, skin: SKIN.villager, robe: '#6a6e74', front: compose(checker('#7a7e84', '#5a5e64', [0, .62], 12), belt()), side: m, skirt: ['#5a5e64', .3, m], sleeve: m, legs: '#3a3020',
    face: { iris: '#2e8a3a', brow: '#2a1a10', coif: '#6a6e74' }, extras: f => { part(f.head, [.56, .1, .56], [0, .66, 0], { all: m }); for (const x of [-1, 1]) part(f.head, [.04, .62, .56], [x * .27, .32, 0], { all: m }); part(f.head, [.56, .62, .04], [0, .32, .27], { all: m }); } }); }
  return person({ name: `bog${i}`, skin: SKIN.villager, robe: c, front: compose(worn(c, 2 + i, .14), strap('#3a2416'), belt('#2a1a10', '#a8acb0', .64)), side: worn(c, 5), skirt: [c, .3], legs: shade(c, .8), boot: '#2a1a10', sleeve: c, nose: false,
    face: { iris: '#2e8a3a', brow: '#141010', mask: '#1a1618', hair: [shade(c, .6), 5] },
    extras: f => { hood(f.head, shade(c, .85)); bracers(f, '#5a3a22'); quiver(f); if (arms === 'bow') { f.props.bow = bow(f.handL); f.props.bow.rotation.x = -Math.PI / 2; } else f.props.trident = trident(f.handR); } });
}

// ------------------------------------------------------------------ Qi: the Gilded Maritime
/** Lord Florin: round and rich in a royal-blue robe edged with gold over white; `wear('pyjamas')` swaps it for night clothes and a night-cap. */
export function florin({ name = 'florin', hat = '#1a8a9a' } = {}) {
  const blue = '#1e48a8';
  const fig = person({ name, skin: SKIN.light, robe: blue, front: compose(worn(blue, 2, .08), robeEdge('#e8b830', '#ece6da'), g => { for (let y = .1; y < .9; y += .2) g.r(.46, y, .08, .08, '#e8b830'); }),
    skirt: [blue, .6, compose(worn(blue, 8, .08), robeEdge('#e8b830', '#ece6da'))], wide: .62, legs: '#1a3a80', sleeve: blue, cuff: '#e8b830',
    face: { iris: '#2e8a3a', brow: '#4a2c14', sideburns: '#4a2c14' },
    extras: f => { f.props.hat = flatCap(f.head, hat, '#e8b830'); f.props.nightcap = nightcap(f.head);
      for (const s of [-1, 1]) part(s < 0 ? f.armL : f.armR, [.3, .08, .32], [s * .03, .05, 0], { all: compose(pixels('#e8b830', 4, 1, .15, 3), g => g.r(0, .5, 1, .5, '#c8901a')) }, { metalness: .6 });
      for (let i = 0; i < 9; i++) part(f.chest, [.06, .06, .04], [-.24 + i * .06, .62 - Math.sin(i / 8 * Math.PI) * .2, -.17], '#e8c050', { metalness: .9, roughness: .2 }); } });
  const robes = [], pj = '#e2d9c4', underHead = o => { for (; o; o = o.parent) if (o === fig.head) return true; return false; };
  fig.traverse(o => { if (o.isMesh && Array.isArray(o.material) && !underHead(o)) robes.push([o, o.material]); });
  const night = robes.map(([o, mats]) => mats.map(m => { const n = m.clone(); const keep = o.geometry.parameters?.height < .13; n.map = keep ? m.map : null; n.color.set(keep ? m.color : pj); n.metalness = 0; return n; }));
  fig.wear = kind => { robes.forEach(([o, mats], i) => { o.material = kind === 'pyjamas' ? night[i] : mats; }); fig.props.nightcap.visible = kind === 'pyjamas'; fig.props.hat.visible = kind !== 'pyjamas'; };
  fig.wear('robe');
  return fig;
}
/** A guard of the Maritime: quilted blue studded with gold, a gold-banded hood, a spear. */
export function mariner(i = 0) {
  const blue = '#1e3e98', studs = g => { for (let y = .06; y < .92; y += .12) for (let x = .06; x < .95; x += .16) g.r(x + ((y * 10 | 0) % 2 ? .08 : 0), y, .06, .06, '#e8b830'); };
  return person({ name: `mariner${i}`, skin: [SKIN.light, SKIN.villager, SKIN.dark][i % 3], robe: blue, front: compose(worn(blue, 2, .08), studs, belt('#5a3a1e', '#e8b830', .66)), side: compose(worn(blue, 5, .08), studs), skirt: [blue, .36, compose(worn(blue, 8, .08), studs)], legs: '#5a3a1e', sleeve: compose(worn(blue, 6, .08), studs),
    face: { iris: '#2e8a3a', brow: '#2a1a10' },
    extras: f => { hood(f.head, blue, { c: '#e8b830' }); part(f.head, [.2, .14, .06], [0, .64, -.3], '#e8b830', { metalness: .7 }); for (const s of [-1, 1]) part(s < 0 ? f.armL : f.armR, [.3, .14, .32], [s * .03, .02, 0], { all: compose(worn(blue, 9), studs) }); f.props.spear = spear(f.handR); } });
}

// ------------------------------------------------------------------ Yan: the Frost-Iron Vigil
const vigilCloak = (c, trim = '#8a8e9a') => compose(worn(c, 2, .1), g => { for (const x of [.3, .66]) g.r(x, 0, .04, 1, trim); g.r(0, .9, 1, .04, trim); });
export function aaron() {
  const navy = '#1e2230';
  return person({ name: 'aaron', skin: SKIN.dark, robe: navy, front: compose(vigilCloak(navy), g => g.r(.34, 0, .32, .9, '#3a2418'), strap('#2a1a10', -1), belt('#2a1a10', '#8a8e94', .64)), side: vigilCloak(navy), skirt: [navy, .55, vigilCloak(navy)], legs: '#2a1e18', cuffs: '#e8e6e0', sleeve: vigilCloak(navy), tall: 1.04,
    face: { iris: '#2e8a3a', brow: '#141010', scar: true },
    extras: f => { hood(f.head, '#1a1e2a', { c: '#8a8e9a' }); part(f.chest, [.64, .16, .44], [0, .66, 0], { all: fur('#e8e6e0') }); cape(f, '#1a1e2a', { len: 1.2 }); quiver(f); bracers(f, '#3a2418'); f.props.bow = bow(f.handL); f.props.bow.rotation.x = -Math.PI / 2; } });
}
export function northman(i = 0) {
  const c = ['#3a2418', '#1e2230'][i % 2];
  return person({ name: `north${i}`, skin: [SKIN.dark, SKIN.villager][i % 2], robe: c, front: compose(vigilCloak(c, '#5a5e68'), belt()), side: vigilCloak(c, '#5a5e68'), skirt: false, legs: '#2a1e18', cuffs: '#e8e6e0', sleeve: worn(c, 6),
    face: { iris: '#2e8a3a', brow: '#141010' },
    extras: f => { if (i % 2) hood(f.head, '#2a1e18', { c: '#e8e6e0', fur: true }); part(f.chest, [.62, .14, .42], [0, .66, 0], { all: fur('#dcdad4') }); bracers(f, '#2a1e18'); if (i % 2) f.props.spear = spear(f.handR); else f.props.crossbow = crossbow(f.handR); } });
}

// ------------------------------------------------------------------ Jin: the Iron Alliance
export function george() {
  return person({ name: 'george', skin: SKIN.old, robe: '#4a2a5a', front: compose(checker('#e8c040', '#c8941a', [0, .62], 8), g => g.r(0, 0, 1, .06, '#a87818'), belt('#5a3a1e', '#a8acb0', .62)), side: checker('#e8c040', '#c8941a', [0, 1], 6), skirt: ['#4a2a5a', .55], legs: '#3a2a3a', sleeve: '#5a3a7a', cuff: '#e8c040',
    face: { iris: '#2e8a3a', brow: '#e8e2d8', beard: '#e0dad2', wrinkles: true },
    extras: f => { for (const s of [-1, 1]) part(s < 0 ? f.armL : f.armR, [.3, .18, .32], [s * .03, .02, 0], { all: checker('#e8c040', '#c8941a', [0, 1], 4) }, { metalness: .6 }); cape(f, '#8a1a14', { len: 1.2 }); f.props.staff = staff(f.handR, 0xffe080, '#c89a2a'); } });
}
/** A piglin: a wide pink head, a snout with nostrils, tusks, drooping ears. */
function piglinBody(o) {
  const skin = SKIN.piglin;
  return person({ ...o, skin, head: [.62, .5, .5], nose: false, faceFn: piglinFace({ skin, ...o.face }), sleeve: o.sleeve ?? skin, hand: skin,
    extras: f => {
      f.props.snout = part(f.head, [.26, .2, .1], [0, .16, -.3], { all: shade(skin, .9), front: g => { pixels(shade(skin, .92), 4, 3, .1, 3)(g); g.r(.12, .35, .2, .35, '#5a2a24'); g.r(.68, .35, .2, .35, '#5a2a24'); } });
      for (const s of [-1, 1]) { part(f.head, [.06, .14, .06], [s * .19, .1, -.28], o.goldTusks ? '#e8c040' : '#ece4d4', o.goldTusks ? { metalness: .8 } : null); part(f.head, [.06, .34, .22], [s * .34, .28, 0], { all: pixels(shade(skin, .92), 2, 4, .1, 4), front: shade(skin, .8) }, null, [0, 0, s * .5]); }
      o.extras?.(f);
    } });
}
export function tusker() {
  const gold = '#e8b830', lea = '#6a4224';
  const goldPlate = g => { pixels(gold, 8, 8, .12, 3)(g); for (let i = 0; i < 9; i++) g.r(Math.floor(hash(i, 5) * 8) / 8, Math.floor(hash(i, 6) * 8) / 8, 1 / 8, 1 / 8, '#a86a1a'); };
  return piglinBody({ name: 'tusker', robe: lea, front: compose(worn(lea, 2), g => goldPlate({ r: (u, v, w, h, c) => g.r(.05 + u * .9, v * .5, w * .9, h * .5, c) }), belt('#3a2414', '#5a3a1e', .62)),
    side: compose(worn(lea, 5), g => g.r(0, 0, 1, .5, gold)), skirt: [lea, .48, compose(worn(lea, 8, .14), g => { for (let x = 0; x < 1; x += .1) g.r(x, .82, .06, .18, '#2a1a10'); })], legs: SKIN.piglin, boot: '#3a2414', wide: .66, tall: 1.2, goldTusks: true,
    face: { red: true, brow: '#4a1a18', scar: true },
    extras: f => { for (const s of [-1, 1]) { const arm = s < 0 ? f.armL : f.armR; part(arm, [.4, .26, .42], [s * .05, .04, 0], { all: goldPlate, top: goldPlate }, { metalness: .65, roughness: .4 }); part(arm, [.36, .12, .38], [s * .06, -.14, 0], { all: shade(gold, .8) }, { metalness: .6 }); for (const z of [-.12, .12]) part(arm, [.07, .07, .07], [s * .26, .06, z], '#9a9ea2', { metalness: .7 }); }
      for (const fore of [f.foreL, f.foreR]) part(fore, [.28, .26, .28], [0, -.2, 0], { all: goldPlate }, { metalness: .6 });
      f.props.skull = part(f.chest, [.26, .24, .07], [0, .02, -.19], { all: '#e8e0d0', front: g => { g.r(0, 0, 1, 1, '#ece6d8'); g.r(.15, .3, .25, .25, '#1a1410'); g.r(.6, .3, .25, .25, '#1a1410'); g.r(.42, .6, .16, .12, '#1a1410'); for (let x = .2; x < .8; x += .15) g.r(x, .82, .08, .18, '#1a1410'); } });
      f.props.axe = axe(f.handR, '#e8b830', 1.45, true); } });
}
export function piglin(i = 0) {
  return piglinBody({ name: `piglin${i}`, robe: '#5a3a20', front: compose(worn('#5a3a20', 2 + i), strap('#3a2414'), belt('#3a2414', '#e8b830', .64)), side: worn('#5a3a20', 5), skirt: ['#4a3020', .3], legs: '#4a3020', boot: '#2a1a10', wide: .56,
    face: {}, extras: f => { for (const fore of [f.foreL, f.foreR]) part(fore, [.26, .2, .26], [0, -.2, 0], { all: pixels('#e8b830', 4, 2, .14, 3) }, { metalness: .6 }); f.props.axe = axe(f.handR, '#9a9ea2', 1, true); } });
}
/** An axeman of Jin (the wardens of Wei): a leather jerkin over red cloth, mottled iron pauldrons with spikes, an axe. */
export function warden(i = 0) {
  const iron = '#8a8e94';
  return person({ name: `warden${i}`, skin: [SKIN.villager, SKIN.dark][i % 2], robe: '#6a2a20', front: compose(worn('#6a2a20', 2), g => g.r(.1, .05, .8, .55, '#5a3a24'), strap('#3a2414', -1), belt()), side: worn('#5a3a24', 5), skirt: ['#6a2a20', .4], legs: '#4a2c1a', sleeve: '#6a2a20',
    face: { iris: '#2e8a3a', brow: '#2a1a10' },
    extras: f => { pauldron(f, -1, iron, { spikes: 2 }); pauldron(f, 1, iron, { spikes: 2 }); bracers(f, '#5a3a24'); f.props.axe = axe(f.handR, iron, 1.1, true); } });
}

// ------------------------------------------------------------------ the End-Walkers
/** An End-Walker: very tall and thin, black, ragged void-cloth, long arms and legs, eyes that glow, a jaw that drops. */
export function endWalker(i = 0, o = {}) {
  const body = '#0e0c10', tall = o.tall ?? 1, glowC = o.glow ?? 0xc04af0;
  return person({ name: o.name ?? `ender${i}`, skin: '#120f14', robe: body, front: compose(pixels(body, 8, 12, .2, i + 2), g => { for (let k = 0; k < (o.cracks ? 8 : 3); k++) g.r(Math.floor(hash(k, i) * 8) / 8, Math.floor(hash(k, i + 4) * 12) / 12, 1 / 8, 2 / 12, '#3a1458'); }),
    side: pixels(body, 4, 12, .2, i + 3), skirt: false, legs: pixels(body, 2, 16, .2, i), boot: body, hand: body, sleeve: pixels(body, 2, 16, .2, i + 1), nose: false, wide: .42, legLen: 1.5, armLen: 1.4, head: [.5, .5, .5], tall,
    faceFn: (g, e) => { pixels('#120f14', 8, 8, .2, 9)(g); const open = clamp(e.eyeOpen, .3, 1.2); for (const x of [.08, .58]) { g.r(x, .5, .34, .1 * open, '#e07aff'); g.r(x + .1, .5, .14, .1 * open, '#b02ae8'); if (g.glow) g.glow.r(x, .5, .34, .1 * open, '#e07aff'); } }, glowFace: true,
    jaw: { all: '#0a080c', front: g => { g.r(0, 0, 1, 1, '#0a080c'); g.r(.1, .2, .8, .3, '#3a1050'); } },
    extras: f => { if (o.crown) { const g = new T.Group(); g.position.y = .5; f.head.add(g); for (const [x, z, h] of [[-.2, -.2, .45], [0, -.22, .6], [.2, -.2, .45], [-.22, .12, .32], [.22, .12, .32]]) { part(g, [.07, h, .07], [x, h / 2, z], '#a890c8'); glowBox(g, [.08, .08, .08], [x, h, z], glowC, 1.4); } }
      if (o.cape) cape(f, '#1c0c2e', { len: 1.8, mark: g => { for (let k = 0; k < 9; k++) g.r(hash(k, 3) * .9, hash(k, 7) * .9, .03, .03, '#d07aff'); } });
      part(f.chest, [.5, .12, .36], [0, .62, 0], { all: pixels('#1a0e24', 6, 2, .25, i) });
      const aura = new T.Group(); f.add(aura); f.props.aura = aura;
      for (let k = 0; k < 14; k++) glowBox(aura, [.08, .08, .08], [(hash(k, i) - .5) * 1.2, .3 + hash(k, i + 2) * 2.8, (hash(k, i + 5) - .5) * 1.2], glowC, 2.2);
      aura.visible = false; } });
}
export const voidlord = () => endWalker(0, { name: 'voidlord', tall: 1.16, crown: true, cape: true, cracks: true });

// ------------------------------------------------------------------ beasts
/**
 * A four-legged beast on its own pose (cineGait.js gives phase and stride from the route): 'horse', 'wolf', 'ravager',
 * 'frog', 'pig', 'hoglin'. The legs walk in diagonal pairs or gallop in front and hind pairs, the body rocks; a frog
 * hops. q.rear rears it, q.headPitch lowers the head. userData.seatY: the rider's seat height.
 */
const BEASTS = {
  horse: { body: [.62, .66, 1.6], legLen: 1.0, legW: .2, neck: [.3, .8, .38, .5], head: [.28, .32, .64], coat: '#5a3a22', mane: '#141010', saddle: true },
  wolf: { body: [.44, .46, 1.0], legLen: .52, legW: .14, neck: [.32, .3, .3, .2], head: [.36, .34, .34], coat: '#8a8680', snout: [.18, .14, .22], ears: [.08, .14, .06], tail: true, shaggy: true },
  ravager: { body: [1.2, 1.1, 2.0], legLen: 1.0, legW: .34, neck: [.6, .5, .5, .9], head: [.72, .82, .9], coat: '#4a4a4e', horns: true, armour: '#5a1414', saddle: true },
  frog: { body: [.9, .5, 1.0], legLen: .28, legW: .22, neck: null, head: [.9, .3, .4], coat: '#5a7a32', eyes: true, hop: true, moss: true },
  pig: { body: [.6, .55, .9], legLen: .32, legW: .2, neck: null, head: [.5, .48, .4], coat: '#d8908e', snout: [.24, .16, .08] },
  hoglin: { body: [.9, .8, 1.5], legLen: .6, legW: .26, neck: null, head: [.7, .55, .8], coat: '#9a6250', snout: [.36, .2, .1], tusks: true, mane: '#4a2a1e', armour: '#c8941a' },
};
export function beast({ kind = 'horse', name = kind, coat, scale = 1, armour } = {}) {
  const K = BEASTS[kind], c = coat ?? K.coat, fig = new T.Group(); fig.name = name; fig.props = {}; armour ??= K.armour ?? null;
  const legLen = K.legLen, [bw, bh, bl] = K.body;
  const body = new T.Group(); body.position.y = legLen + .02; fig.add(body); fig.torso = body;
  const coatF = s => g => { (K.shaggy ? fur(c, s) : worn(c, s, .12))(g); if (K.moss) for (let i = 0; i < 10; i++) g.r(Math.floor(hash(i, s) * 8) / 8, Math.floor(hash(i, s + 1) * 4) / 8, 1 / 8, 1 / 8, '#3a5a1e'); if (armour) { g.r(0, 0, 1, .38, armour); g.r(0, .34, 1, .05, shade(armour, .5)); for (let x = .05; x < 1; x += .15) g.r(x, .15, .04, .04, shade(armour, 1.5)); } };
  part(body, [bw, bh, bl], [0, bh * .4, 0], { sides: coatF(1), top: coatF(2), bottom: shade(c, .7), front: coatF(3), back: coatF(4) });
  if (K.mane) part(body, [bw * .5, .2, bl * .8], [0, bh * .95, -.05], { all: fur(K.mane) });
  const legs = [], shins = [];
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const g = new T.Group(); g.position.set(x * (bw / 2 - K.legW / 2), 0, z * (bl / 2 - K.legW * .7)); body.add(g);
    part(g, [K.legW, legLen * .55, K.legW * 1.1], [0, -legLen * .27, 0], { sides: worn(c, x + z + 5), top: c });
    const shin = new T.Group(); shin.position.y = -legLen * .52; g.add(shin);
    part(shin, [K.legW * .85, legLen * .48, K.legW * .85], [0, -legLen * .24, 0], { sides: g2 => { worn(c, x - z + 7)(g2); g2.r(0, .8, 1, .2, shade(c, .5)); }, top: c });
    legs.push(g); shins.push(shin);
  }
  const neck = new T.Group(); neck.position.set(0, bh * .55, -bl / 2 + .05); body.add(neck); fig.neck = neck;
  let hy = 0, hz = -K.head[2] / 2;
  if (K.neck) { const [nw, nh, nd, tilt] = K.neck; part(neck, [nw, nh, nd], [0, nh * .4, -nd * .2], { sides: coatF(5), front: coatF(6), top: c }, null, [tilt, 0, 0]); hy = nh * .85; hz = -nh * Math.sin(tilt) * .7; }
  const head = new T.Group(); head.position.set(0, hy, hz); neck.add(head); fig.head = head;
  const [hw, hh, hd] = K.head, eyeC = kind === 'ravager' ? '#c83a1a' : '#e8d8b8';
  part(head, [hw, hh, hd], [0, 0, -hd / 2 + .05], { sides: worn(c, 9), top: c, front: g2 => { worn(shade(c, .9), 10)(g2); if (!K.eyes) { g2.r(.1, .2, .2, .12, shade(c, .6)); g2.r(.7, .2, .2, .12, shade(c, .6)); g2.r(.14, .22, .1, .08, eyeC); g2.r(.76, .22, .1, .08, eyeC); g2.r(.17, .23, .05, .06, '#0c0806'); g2.r(.79, .23, .05, .06, '#0c0806'); } } });
  if (K.snout) part(head, K.snout, [0, -hh * .15, -hd + .05 - K.snout[2] / 2 + .04], { all: shade(c, .85), front: g2 => { worn(shade(c, .85), 4)(g2); g2.r(.15, .35, .2, .3, '#2a1414'); g2.r(.65, .35, .2, .3, '#2a1414'); } });
  if (K.ears) for (const s of [-1, 1]) part(head, K.ears, [s * hw * .32, hh / 2 + K.ears[1] / 2, -hd * .3], shade(c, .8));
  if (K.horns) for (const s of [-1, 1]) { part(head, [.14, .14, .55], [s * hw * .5, hh * .3, -hd * .3], '#c8c0a4', null, [.6, s * .3, 0]); part(head, [.12, .12, .34], [s * hw * .55, hh * .55, -hd * .05], '#c8c0a4', null, [-.6, 0, 0]); }
  if (K.tusks) for (const s of [-1, 1]) part(head, [.08, .24, .08], [s * hw * .38, -hh * .1, -hd - .02], '#e8dcc4');
  if (K.eyes) for (const s of [-1, 1]) { part(head, [.24, .2, .2], [s * hw * .32, hh * .55, -hd * .2], c); part(head, [.12, .1, .02], [s * hw * .32, hh * .58, -hd * .2 - .11], '#0c0806'); part(head, [.04, .04, .02], [s * hw * .32 + .03, hh * .62, -hd * .2 - .121], '#d8d8d8'); }
  if (kind === 'horse') for (let i = 0; i < 6; i++) part(neck, [.08, .16, .1], [0, .1 + i * .12, .12 - i * .045], K.mane, null, [.5, 0, 0]);
  if (K.saddle) part(body, [bw + .04, .1, bl * .4], [0, bh * .9, -.1], { all: worn('#3a2416', 3) });
  const tail = new T.Group(); tail.position.set(0, bh * .6, bl / 2); body.add(tail); fig.props.tail = tail;
  if (kind === 'horse') part(tail, [.1, .74, .12], [0, -.3, .1], K.mane, null, [-.3, 0, 0]);
  if (K.tail) part(tail, [.13, .13, .48], [0, .05, .2], { all: fur(c, 6) }, null, [.5, 0, 0]);
  if (kind === 'pig') part(tail, [.05, .05, .1], [0, 0, .05], shade(c, .9));
  fig.legs = legs; fig.shins = shins; fig.legLen = legLen; fig.baseScale = scale; fig.scale.setScalar(scale); fig.height = (legLen + bh + hh) * scale;
  fig.saddle = legLen + bh * .9 + .02;
  fig.face = { set() {} };
  fig.poseFn = (f, q) => {
    f.userData.gait = q;
    const ph = q.phase ?? 0, st = Math.min(1.2, (q.stride ?? 0) / .5), run = q.run ?? 0;
    const off = K.hop ? [0, 0, Math.PI, Math.PI] : run > .5 ? [0, .35, Math.PI, Math.PI + .35] : [0, Math.PI, Math.PI, 0];
    legs.forEach((g, i) => { const s = Math.sin(ph + off[i]); g.rotation.x = s * (.38 + .25 * run) * st; shins[i].rotation.x = i < 2 ? -Math.max(0, Math.cos(ph + off[i])) * .9 * st : Math.max(0, -Math.cos(ph + off[i])) * .7 * st; });
    const hop = K.hop ? Math.max(0, Math.sin(ph)) * .45 * st : 0;
    const bob = Math.abs(Math.sin(ph)) * (.04 + .14 * run) * st, rock = Math.sin(ph) * .08 * run * st;
    body.position.y = legLen + .02 + bob - (q.crouch ?? 0); body.rotation.x = (q.rear ?? 0) + rock;
    neck.rotation.x = (q.headPitch ?? 0) - rock * 1.5 + (q.graze ?? 0) * 1.1; neck.rotation.y = q.headYaw ?? 0;
    tail.rotation.x = -.2 - .5 * run * st + Math.sin((q.breathe ?? 0) * 2) * .05; tail.rotation.z = Math.sin((q.breathe ?? 0) * 1.3) * .15 + (q.wag ?? 0) * Math.sin((q.breathe ?? 0) * 14) * .5;
    f.position.set(q.x ?? 0, (q.y ?? 0) + hop * scale, q.z ?? 0); f.rotation.set(0, q.yaw ?? 0, q.roll ?? 0);
    if (q.squash && q.squash !== 1) f.scale.set(scale / Math.sqrt(q.squash), scale * q.squash, scale / Math.sqrt(q.squash)); else f.scale.setScalar(scale);
    f.userData.seatY = (q.y ?? 0) + hop * scale + (f.saddle + bob) * scale;
    if (hop > .05) f.userData.airborne = true;
  };
  fig.traverse(o => { if (o.isMesh && !o.material.isMeshBasicMaterial) o.castShadow = o.receiveShadow = true; });
  return fig;
}

/** A slime: a translucent green cube with a darker core and a face; it squashes and bounces (the director sets it). */
export function slime(scene, size = 1.1) {
  const g = new T.Group(); scene.add(g);
  const inner = new T.Group(); g.add(inner);
  part(inner, [size * .6, size * .6, size * .6], [0, size / 2, 0], '#3a7a2a');
  for (const s of [-1, 1]) part(inner, [size * .14, size * .14, .02], [s * size * .18, size * .62, -size * .31], '#122a0e');
  part(inner, [size * .1, size * .07, .02], [0, size * .4, -size * .31], '#122a0e');
  const skin = new T.Mesh(new T.BoxGeometry(size, size, size), new T.MeshStandardMaterial({ color: 0x5ab84a, transparent: true, opacity: .55, roughness: .2 }));
  skin.position.y = size / 2; inner.add(skin);
  g.userData.inner = inner;
  return g;
}
