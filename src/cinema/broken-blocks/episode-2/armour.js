// Broken Blocks, episode 2: gilt armour for the cast (cast.js haldor, qiCavalry), 2026-12-11.
//
// The cast kit's helmet, pauldrons and breastplate (cineFigureSurface.js) paint every plate with steel's ramp, whose
// darker tones lean blue: the game's gold (cast.js GILT) given to them shaded olive, and Haldor's helmet read as a flat
// gold slab (alliance-rush round 01, t008500). These are the same pieces, of the same sizes, places and names (so
// cast.js crestOf, and anything that finds 'helmet crown' or 'helmet crest', works as before), with each plate painted
// by its own colour's kind: a gilt colour as the skill's gold (KINDS.gold: darker tones lean red), a steel one as steel.
//   mat: 'steel' keeps steel's roughness and metalness on the gilt plates (qiCavalry: a crowd's copies then merge them
//   with the steel they sit on, cineCrowd.js mergeParts buckets by metalness and roughness, so no draw is added);
//   mat: 'own' gives them gold's (Haldor, a figure of the cast only: cineCompact.js draws a figure's gold in one call).
// giltHelmet's relief (relief: true) breaks the slab: a lit ring round the crown's foot, a bowl stepped up on the
// crown (the crest stands out of it), a lit rim along the hem of the skirt and down the front of each cheek guard.
import * as T from 'three';
import { plate, bevelBox, tone, skyOn, KINDS, STEEL, EDGE_TONE, BEVEL_MAX, BEVEL_SHARE } from '../../cineFigureSurface.js';

const rgb = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
/** A colour is gilt when it is warm: red well over blue (GILT's three, QI.gold), steel otherwise (STEEL's, cool). */
export const isGilt = c => { const [r, , b] = rgb(c); return r > b * 1.3; };
/** A gilt colour a step warmer for the gold ramp (red .97, green .92, blue .85): GILT's lemon plateC (#f6d23e) went lime
 *  on a lit top under the ramp's light tones (round 1 of the cast-redesign stills); this keeps it gold. */
const warm = c => '#' + rgb(c).map((v, i) => Math.round(v * [.97, .92, .85][i]).toString(16).padStart(2, '0')).join('');
function kitPlate(parent, size, at, o, mat) {
  const gilt = isGilt(o.colour), kind = gilt ? 'gold' : 'steel', m = plate(parent, size, at, { ...o, colour: gilt ? warm(o.colour) : o.colour, kind });
  if (mat === 'steel' && kind === 'gold') { const S = KINDS.steel; [].concat(m.material).forEach((x, i) => { x.roughness = i === 6 ? S.roughness * .9 : S.roughness; x.metalness = S.metalness; }); }
  return m;
}
const headOf = f => f.spec?.head?.size ?? [.5, .5, .5];
const armOf = f => f.spec?.arm?.size ?? [.23, .75, .23];
const torsoOf = f => f.spec?.torso?.size ?? [.5, .75, .3];

/**
 * Several small plates as ONE mesh of one material: a strip of flat cells, one a face (the piece's colour on its kind's
 * ramp, as plate() shades its faces: top, side, under) and one for the cut edges (a step lighter, EDGE_TONE). For
 * trims a pixel or two wide, where plate()'s mosaic shows no pixel of its own. Each plate() is a mesh of 7 materials,
 * 7 draws in the picture and 7 in every shadow pass wherever the figure is not compacted (clip 17 takes the helmet off
 * and throws it: the relief's 6 plates were +48 to +97 draws in its lamp-lit hall shots); this is one.
 */
function mergedPlates(parent, pieces, { name = 'plates', mat = 'own' } = {}) {
  const kind = pieces.every(q => isGilt(q.colour)) ? 'gold' : 'steel', K = KINDS[kind], M = mat === 'steel' ? KINDS.steel : K;
  const FK = [K.side, K.side, K.top, K.under, K.side * 1.06, 1], cells = [], cellOf = c => { const i = cells.indexOf(c); return i >= 0 ? i : cells.push(c) - 1; };
  const P = [], N = [], cell = [], m4 = new T.Matrix4(), nm = new T.Matrix3(), v = new T.Vector3();
  for (const q of pieces) {
    const colour = kind === 'gold' ? warm(q.colour) : q.colour, g = bevelBox(...q.size, Math.min(q.bevel ?? .006, BEVEL_MAX, BEVEL_SHARE * Math.min(...q.size)));
    m4.makeTranslation(...q.at); nm.getNormalMatrix(m4);
    const pos = g.attributes.position, nor = g.attributes.normal;
    for (const gr of g.groups) {
      const c = cellOf(gr.materialIndex < 6 ? tone(colour, FK[gr.materialIndex], kind) : tone(colour, EDGE_TONE, kind));
      for (let i = gr.start; i < gr.start + gr.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(m4); P.push(v.x, v.y, v.z);
        v.fromBufferAttribute(nor, i).applyNormalMatrix(nm); N.push(v.x, v.y, v.z); cell.push(c);
      }
    }
    g.dispose();
  }
  const geo = new T.BufferGeometry(), n = cells.length;
  geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(cell.flatMap(c => [(c + .5) / n, .5]), 2));
  geo.computeBoundingBox(); geo.computeBoundingSphere();
  const material = new T.MeshStandardMaterial({ roughness: M.roughness, metalness: M.metalness });
  if (typeof document !== 'undefined') {
    // filtered as the kit's textures are (cineFigureSurface textureOf): a nearest-filtered map is a draw class of its
    // own in a compacted figure (cineCompact filterOf), one draw more; cells 8 pixels wide keep the mip levels apart
    const cv = document.createElement('canvas'); cv.width = n * 8; cv.height = 8; const ctx = cv.getContext('2d');
    cells.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(i * 8, 0, 8, 8); });
    const map = new T.CanvasTexture(cv); map.magFilter = T.NearestFilter; map.minFilter = T.LinearMipmapLinearFilter; map.anisotropy = 4; map.colorSpace = T.SRGBColorSpace;
    material.map = map;
  } else material.color.set(cells[0]);
  material.userData.surface = kind;
  const m = new T.Mesh(geo, material); m.name = name; m.castShadow = m.receiveShadow = true;
  m.userData.surface = { kind, piece: true, name };
  if (K.sky) skyOn(m, K.sky);
  parent.add(m); return m;
}

/** The kit's helmet (no gem: these are worn with glow: null), each plate of its own colour's kind; relief: see above. */
export function giltHelmet(f, { base = STEEL.base, mid = STEEL.mid, plateC = STEEL.plate, off = .035, crest = true, brow = .1, skirt = .72, seed = 3, relief = false, mat = 'own' } = {}) {
  const [hw, hh, hd] = headOf(f), g = new T.Group(); g.name = 'helmet'; f.head.add(g);
  const P = (size, at, o = {}) => kitPlate(g, size, at, { colour: base, seed, ...o }, mat);
  P([hw + 2 * off, brow + off, hd + 2 * off], [0, hh - brow / 2 + off / 2, 0], { name: 'helmet crown' });
  const sk = hh * skirt, sy = hh - brow - sk / 2 + .004, xb = hw / 2 + off - .024, zb = hd / 2 + off - .024;
  P([hw + 2 * off - .03, sk, .04], [0, sy, zb], { name: 'helmet back', seed: seed + 1 });
  for (const s of [-1, 1]) {
    P([.04, sk, hd * .62], [s * xb, sy, hd * .19 + .005], { name: 'helmet side', seed: seed + 2 });
    P([.04, hh * .36, hd * .2], [s * (hw / 2 + off - .022), hh - brow - hh * .18 + .004, -hd * .22], { name: 'helmet cheek', seed: seed + 3, colour: mid });
  }
  const zf = -(hd / 2 + off + .012);
  P([hw * .72, brow * .62, .03], [0, hh - brow * .44, zf], { name: 'helmet brow', colour: plateC, seed: seed + 4 });
  if (crest) P([.075, .06, hd + 2 * off + .03], [0, hh + off + .028, 0], { name: 'helmet crest', colour: mid, seed: seed + 6 });
  if (relief) {
    // the ring, the bowl, the hem (back and sides) and the cheek guards' rims: one mesh (mergedPlates). No face of
    // one in the plane of another's (the scout's FLICKER on clip 17's thrown helmet): the ring's foot 6 mm over the
    // crown's (and over the tops of the plates under it), the hems' feet 4 mm over their plates', their inner faces
    // 6 mm inside the plates', the side hems 4 mm lower than the back hem where they cross it, the cheek rims' inner
    // faces 4 mm off the guards'
    const yFoot = hh - brow + .022, hem = sy - sk / 2 + .02, R = [
      { size: [hw + 2 * off + .012, .032, hd + 2 * off + .012], at: [0, yFoot, 0], colour: plateC },
      { size: [hw + 2 * off - .12, .035, hd + 2 * off - .12], at: [0, hh + off + .0125, 0], colour: mid },
      { size: [hw + 2 * off - .02, .032, .044], at: [0, hem, zb + .008], colour: plateC }];
    for (const s of [-1, 1]) R.push(
      { size: [.044, .028, hd * .62 + .01], at: [s * (xb + .008), hem, hd * .19 + .005], colour: plateC },
      { size: [.046, hh * .36 + .008, .028], at: [s * (hw / 2 + off - .015), hh - brow - hh * .18 + .004, -hd * .22 - hd * .1 + .012], colour: plateC });
    mergedPlates(g, R, { name: 'helmet relief', mat });
  }
  f.props ??= {}; f.props.helmet = g; return g;
}

/** The kit's pauldrons (no glow), each plate of its own colour's kind. */
export function giltPauldrons(f, { base = STEEL.base, mid = STEEL.mid, plateC = STEEL.plate, k = 1, seed = 5, mat = 'own' } = {}) {
  const [aw, , ad] = armOf(f), out = [];
  for (const [s, arm] of [[-1, f.armL], [1, f.armR]]) {
    const g = new T.Group(); g.name = 'pauldron'; arm.add(g);
    const w = (aw + .07) * k, d = (ad + .08) * k;
    kitPlate(g, [w, .15 * k, d], [s * .01, .03, 0], { colour: mid, seed, name: 'pauldron plate' }, mat);
    kitPlate(g, [w * .7, .05 * k, d * .72], [s * .01, .03 + .095 * k, 0], { colour: plateC, seed: seed + 1, name: 'pauldron rim' }, mat);
    kitPlate(g, [w - .034, .1 * k, d - .034], [s * .01, .03 - .115 * k, 0], { colour: base, seed: seed + 2, name: 'pauldron lame' }, mat);
    out.push(g);
  }
  return out;
}

/** The kit's breastplate (no gem), each plate of its own colour's kind. */
export function giltBreastplate(f, { base = STEEL.base, mid = STEEL.mid, plateC = STEEL.plate, seed = 11, mat = 'own' } = {}) {
  const [w, th, d] = torsoOf(f), waist = th * (f.spec?.torso?.waist ?? .35), top = th - waist, g = new T.Group(); g.name = 'breastplate'; f.chest.add(g);
  const hgt = top - .05, y = .03 + hgt / 2, zf = -(d / 2 + .032);
  kitPlate(g, [w + .064, hgt, d + .064], [0, y, 0], { colour: base, seed, name: 'breast shell' }, mat);
  kitPlate(g, [w * .62, hgt * .62, .03], [0, y + hgt * .1, zf - .012], { colour: mid, seed: seed + 1, name: 'breast plate' }, mat);
  kitPlate(g, [w * .36, hgt * .3, .026], [0, y + hgt * .16, zf - .036], { colour: plateC, seed: seed + 2, name: 'breast boss', bevel: .01 }, mat);
  kitPlate(g, [w * .78, .055, d + .1], [0, top + .005, 0], { colour: mid, seed: seed + 3, name: 'collar' }, mat);
  return g;
}
