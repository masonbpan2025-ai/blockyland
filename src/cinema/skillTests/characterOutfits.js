// The outfits of the CHARACTER skill test (film/guides/CHARACTER.md, "Layers that do not flicker"): three costumes
// put on one figure. Each is cut the careless way on purpose: a hood exactly the head's size, a breastplate in the
// chest's own front plane, bracers and greaves as thick as the limb, a collar as wide and deep as the chest. Every one
// of those faces lies flush with the body beneath it, and would flicker as the body moves; src/outfitLayers.js must keep
// all of them steady in every pose of a walk, a run and a turn. That is what the test proves.
// Shared by the film (src/cinema/skillTests/characterFilm.js) and the unit test (tests/characterSkill.test.js).
import * as T from 'three';

/**
 * The boxes of a figure made by makeFigure (ironFigure.js), each in its own bone's frame, from its spec: the skull on
 * the head, the chest above the waist (fig.chest), the upper arm (fig.armL/R), the forearm (fig.foreL/R), the shin
 * (fig.shinL/R). Skinned limbs keep their mesh on the parent group, so the bone's own children say nothing of its size.
 */
export function bodyBoxes(fig) {
  const S = fig.spec, [hw, hh, hd] = S.head.size, [cw, ch, cd] = S.torso.size, waist = S.torso.waist ?? .35;
  const [aw, al, ad] = S.arm.size, aj = S.arm.joint ?? .5, [lw, ll, ld] = S.leg.size, lj = S.leg.joint ?? .5;
  const chH = ch * (1 - waist), fore = al * (1 - aj), upper = al * aj, shin = ll * (1 - lj);
  return {
    head: { size: [hw, hh, hd], at: [0, hh / 2, 0] },
    chest: { size: [cw, chH, cd], at: [0, chH / 2, 0] },
    upper: { size: [aw, upper, ad], at: [0, -upper / 2, 0] },
    fore: { size: [aw, fore, ad], at: [0, -fore / 2, 0] },
    shin: { size: [lw, shin, ld], at: [0, -shin / 2, 0] },
  };
}

/**
 * Put the three costumes on `fig`, each a group per piece, all hidden. part(parent, size, at, faces) builds a box;
 * paint(colour, seed) gives a box's faces (a plain colour by default). show(name) shows one costume, or none.
 */
export function buildOutfits(fig, part, { paint = c => c, trim = c => c } = {}) {
  const sets = { traveler: [], soldier: [], lord: [] };
  const on = (name, bone, size, at, faces) => {
    if (!bone) return null;
    const g = new T.Group(); g.visible = false; g.userData.outfit = name; bone.add(g); sets[name].push(g);
    return part(g, size, at, faces);
  };
  const B = bodyBoxes(fig);
  const [hw, hh, hd] = B.head.size, [cw, chH, cd] = B.chest.size, [aw, upper, ad] = B.upper.size, fore = B.fore.size[1];
  const [lw, shin, ld] = B.shin.size;
  const T6 = .06;

  // ---- the traveller: a hood fitted to the skull (its top, back and sides flush with the head's), a short cape whose
  // edges lie in the chest's side planes, leather bracers as thick as the forearm
  const hood = paint('#4f6a3a', 3), hoodH = hh * .86;
  on('traveler', fig.head, [hw, T6, hd], [0, hh - T6 / 2, 0], hood);
  on('traveler', fig.head, [hw, hoodH, T6], [0, hh - hoodH / 2, hd / 2 - T6 / 2], hood);
  for (const s of [-1, 1]) on('traveler', fig.head, [T6, hoodH, hd * .78], [s * (hw / 2 - T6 / 2), hh - hoodH / 2, hd * .11], hood);
  const capeH = chH + .15;
  on('traveler', fig.chest, [cw, capeH, .04], [0, chH - capeH / 2, cd / 2], paint('#7a3e24', 5));
  for (const f of [fig.foreL, fig.foreR]) on('traveler', f, [aw, fore * .5, ad], [0, -fore * .25 - .03, 0], paint('#7a5634', 7));

  // ---- the soldier: an iron cap whose top, back and sides lie in the skull's, a brow band over the forehead, a
  // breastplate in the chest's front plane, pauldrons capping the shoulders flush, greaves as thick as the shins
  const iron = paint('#a3abb5', 11), dark = paint('#6e7680', 12), capH = hh * .42;
  on('soldier', fig.head, [hw, T6, hd], [0, hh - T6 / 2, 0], iron);
  on('soldier', fig.head, [hw, capH, T6], [0, hh - capH / 2, hd / 2 - T6 / 2], iron);
  for (const s of [-1, 1]) on('soldier', fig.head, [T6, capH, hd], [s * (hw / 2 - T6 / 2), hh - capH / 2, 0], iron);
  on('soldier', fig.head, [hw + .02, .07, .04], [0, hh - .035, -hd / 2 - .02], dark);
  on('soldier', fig.chest, [cw * .9, chH * .78, .05], [0, chH * .55, -cd / 2 + .025], paint('#b9c0c9', 13));
  on('soldier', fig.chest, [cw * .9, .05, .03], [0, chH * .17, -cd / 2 - .012], dark);
  for (const a of [fig.armL, fig.armR]) on('soldier', a, [aw, .13, ad], [0, -.065, 0], iron);
  for (const s of [fig.shinL, fig.shinR]) on('soldier', s, [lw, shin * .62, ld], [0, -shin * .42, 0], dark);

  // ---- the lord: an ermine collar as wide and deep as the chest, a gold crown band round the skull's top with
  // points, a long red cape, a belt flush with the waist and its gold buckle
  const gold = paint('#d6a838', 21);
  on('lord', fig.chest, [cw, .15, cd], [0, chH - .075, 0], trim('#ece6d6'));
  on('lord', fig.head, [hw, .1, hd], [0, hh + .03, 0], gold);
  for (const [x, z] of [[-hw / 2 + .05, -hd / 2 + .05], [0, -hd / 2 + .05], [hw / 2 - .05, -hd / 2 + .05], [-hw / 2 + .05, hd / 2 - .05], [hw / 2 - .05, hd / 2 - .05]]) {
    on('lord', fig.head, [.07, .08, .07], [x, hh + .12, z], gold);
  }
  on('lord', fig.chest, [cw, chH + .15, .045], [0, chH - (chH + .15) / 2 - .02, cd / 2], paint('#8e1f24', 23));
  on('lord', fig.chest, [cw, .08, cd], [0, .04, 0], paint('#4a2c18', 25));
  on('lord', fig.chest, [.11, .08, .025], [0, .04, -cd / 2 - .012], gold);

  return {
    sets,
    show(name) { for (const [k, list] of Object.entries(sets)) for (const g of list) g.visible = k === name; },
  };
}
