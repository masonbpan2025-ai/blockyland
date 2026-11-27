// The cast of the character-surface skill test (film/guides/CHARACTER_SURFACE.md): three of our own figures, each
// built twice.
//   Tamsin, a runner: bare head, dark hair under a gold circlet, bare arms, a linen jerkin (bare skin and hair)
//   Odo, a pilgrim: a plum hood with a gold edge, a cape, a teal tunic (cloth with a hood and a cape)
//   Alwen, a knight: a helmet, pauldrons, a breastplate, cuffs, a belt, trims that glow (full armour)
//   and three soldiers for the rank (three skins, two steels, a nose guard or none), dealt in turn by createSurfacedArmy
//   and, from the series this skill is for next (src/cinema/brokenCastEp2.js, unchanged): Haldor, Galen and a
//   Westmarch guard, as the series builds them and after the one call surfaceFigure(fig, { skin }).
// surfaced: painted with mosaic(), dressed with the pieces of cineFigureSurface.js, then surfaceFigure().
// plain:    the same people as the films had them, from the cast kit alone: `worn` block textures, the kit's hood,
//           cape, pauldrons and bracers, polished neutral metal, hair painted on the skull. The test's control.
// Both have acting faces (cineFaceAct.js): this skill is the surface, not the face.
import { part, paintedFace, shade } from '../ironFigure.js';
import { CAST_KIT, FACE_STYLE } from '../brokenCastGemini4.js';
import { replacePaintedFace } from '../cineFaceAct.js';
import * as S from '../cineFigureSurface.js';
import { haldor, galen, westmarchGuard } from '../brokenCastEp2.js';

const { person, worn, plates, compose, cape, pauldron, bracers, hood: kitHood } = CAST_KIT;
const kitBelt = CAST_KIT.belt;

export const PEOPLE = {
  tamsin: { skin: '#d39a74', iris: '#2f6a3a', hair: ['#3a2218', 1], fringe: [3, 2, 1, 1, 1, 1, 2, 3], lashes: true },
  odo: { skin: '#b98058', iris: '#5a3a1a', hair: ['#2a2420', 0], beard: '#3a302a', browThick: .42 },
  alwen: { skin: '#c58a66', iris: '#1f4f8a', hair: ['#4a3a30', 0] },
  soldier: { skin: '#bd8460', iris: '#3a2a1a', hair: ['#3a3028', 0] },
  // the rank's other two men: a pale skin and an olive one (the reference's line-ups: three families of skin under one light)
  soldierB: { skin: '#d8b49a', iris: '#3a5a7a', hair: ['#6a5238', 0] },
  soldierC: { skin: '#a8845e', iris: '#2a2a1a', hair: ['#2a221c', 0], beard: '#2a221c' },
};
// the rank's steels: the kit's navy, and a teal-grey colourway (the reference's night rank is one armour in two colourways)
const TEAL = { base: '#2c444e', mid: '#3d5c68', plateC: '#587c88' };
const COL = { linen: '#b9a784', jerkin: '#7a4a2c', hose: '#4a5a7a', plum: '#5c3a6a', teal: '#2f6f72', gambeson: '#3a4258', boot: '#3a2a20', cape: '#6a2a3a' };

function withFace(name, o, who = name) {
  const look = PEOPLE[who];
  FACE_STYLE.human = true;
  const fig = person({ name, nose: false, skin: look.skin, face: { iris: look.iris, hair: [look.hair[0], look.hair[1] * 2], beard: look.beard, lashes: look.lashes, split: true }, ...o });
  const swap = replacePaintedFace(fig, look, paintedFace);
  void swap; fig.userData.skin = look.skin; // the skin plane itself is found by surfaceFigure (skinPlaneOf)
  return fig;
}

// ------------------------------------------------------------------ surfaced
const M = (c, cols, rows, kind, seed, over, more = {}) => S.mosaic(c, cols, rows, { kind, seed, mirror: kind === 'skin' && cols >= 8, over, ...more }); // cloth is not the same on both halves: mirrored, its patches met in the middle as blocks
const PLAID = { pattern: 'plaid', accent: '#24525e' };
function surfaced(name) {
  const look = PEOPLE[name], skin = look.skin;
  const done = f => { S.surfaceFigure(f, { skin, floor: !/^soldier/.test(name) }); return f; }; // one call: paint on the figure's pixel, the face's skin, materials, the floor
  if (name === 'tamsin') return done(withFace(name, {
    robe: COL.jerkin, skirt: false, tall: .97, hair: look.hair[0], boot: COL.boot,
    legs: M(COL.hose, 4, 12, 'cloth', 21, null, { pattern: 'stripe' }), sleeve: M(skin, 4, 12, 'skin', 22, null, { pattern: 'limb' }), // a bare arm placed by hand
    front: M(COL.linen, 8, 12, 'cloth', 23, g => { g.r(.375, 0, .25, 2 / 12, skin); g.r(0, 0, .25, 1, S.tone(COL.jerkin, 1, 'leather')); g.r(.75, 0, .25, 1, S.tone(COL.jerkin, 1, 'leather')); g.r(.125, 0, .125, 4 / 12, S.tone(COL.jerkin, .86, 'leather')); g.r(.75, 4 / 12, .125, 4 / 12, S.tone(COL.jerkin, 1.14, 'leather')); }),
    side: M(COL.jerkin, 5, 12, 'leather', 24), back: M(COL.jerkin, 8, 12, 'leather', 25),
    extras: f => { S.hairShell(f, look.hair[0], { len: .56 }); S.circlet(f); S.belt(f, { colour: '#4a2e1e' }); S.cuffs(f, { kind: 'leather', colour: '#5a3a26', band: '#7a5236' }); },
  }));
  if (name === 'odo') return done(withFace(name, {
    robe: COL.teal, skirt: false, tall: 1.02, boot: COL.boot, hand: skin,
    // a plaid: the tunic's threads in a second colour every third pixel, darker where they cross (the reference's cloth is designed, shot 16)
    legs: M('#3a3442', 4, 12, 'cloth', 31), sleeve: M(COL.teal, 4, 12, 'cloth', 32, null, PLAID),
    front: M(COL.teal, 8, 12, 'cloth', 33, g => { g.r(.375, 0, .25, 1 / 12, skin); }, PLAID),
    side: M(COL.teal, 5, 12, 'cloth', 34, null, PLAID), back: M(COL.teal, 8, 12, 'cloth', 35, null, PLAID),
    extras: f => {
      S.hood(f, COL.plum, { edge: S.GOLD.base });
      cape(f, COL.cape, { ragged: false, trim: S.GOLD.base });
      S.belt(f, { colour: '#3a2a20' }); S.cuffs(f, { kind: 'cloth', colour: COL.plum, band: S.GOLD.base });
      S.glowTrim(f.chest, [.07, .07, .014], [0, .47, -(f.spec.torso.size[2] / 2 + .012)], '#ff9a1a', { name: 'cape clasp' });
    },
  }));
  // st: the steels (STEEL's navy when empty); glow: the trims' colour; more: the helmet's own options
  const armour = (f, nose, st = {}, glow = S.GLOW, more = {}) => { S.helmet(f, { nose, glow, ...st, ...more }); S.pauldrons(f, { glow, ...st }); S.breastplate(f, { glow, ...st }); S.cuffs(f, { glow, colour: st.base ?? S.STEEL.base, band: st.mid ?? S.STEEL.mid }); S.belt(f, { colour: '#3a2a20', buckle: st.plateC ?? S.STEEL.plate }); };
  const body = (seed, cloth = COL.gambeson, legs = '#353c52') => ({
    robe: cloth, skirt: false, boot: '#2e2a30', hand: '#3a3442',
    legs: M(legs, 4, 12, 'cloth', seed), sleeve: M(cloth, 4, 12, 'cloth', seed + 1),
    front: M(cloth, 8, 12, 'cloth', seed + 2, g => g.r(.375, 0, .25, 1 / 12, skin)),
    side: M(cloth, 5, 12, 'cloth', seed + 3), back: M(cloth, 8, 12, 'cloth', seed + 4),
  });
  if (name === 'alwen') return done(withFace(name, { ...body(41), tall: 1.04, extras: f => armour(f, false) }));
  // the rank's three men: legs a step lighter than round 01's (they stood L 25 on a ground of L 27)
  if (name === 'soldierB') return done(withFace('soldierB', { ...body(61, '#4a3440', '#4a5068'), tall: 1, extras: f => armour(f, false, TEAL, '#ff9a1a', { horns: true }) }, 'soldierB'));
  if (name === 'soldierC') return done(withFace('soldierC', { ...body(71, '#3c4a3e', '#50586e'), tall: 1, extras: f => armour(f, true, {}, S.GLOW, { crest: false }) }, 'soldierC'));
  return done(withFace('soldier', { ...body(51, COL.gambeson, '#48506a'), tall: 1, extras: f => armour(f, true) }, 'soldier'));
}

// ------------------------------------------------------------------ plain: the kit as the films used it
function plain(name) {
  const look = PEOPLE[name], skin = look.skin, iron = '#a4a8ae';
  if (name === 'tamsin') return withFace(name, {
    robe: COL.jerkin, skirt: false, tall: .97, hair: look.hair[0], boot: COL.boot, sleeve: skin, legs: COL.hose,
    front: compose(worn(COL.linen, 2), g => { g.r(.375, 0, .25, 2 / 12, skin); g.r(0, 0, .25, 1, COL.jerkin); g.r(.75, 0, .25, 1, COL.jerkin); }, kitBelt('#4a2e1e', '#c8a050', .7)),
    extras: f => { bracers(f, '#5a3a26'); },
  });
  if (name === 'odo') return withFace(name, {
    robe: COL.teal, skirt: false, tall: 1.02, boot: COL.boot, legs: '#3a3442',
    front: compose(worn(COL.teal, 2), g => { g.r(.375, 0, .25, 1 / 12, skin); g.r(.4375, 1 / 12, .125, 8 / 12, COL.plum); }, kitBelt('#3a2a20', '#c8a050', .7)),
    extras: f => { kitHood(f.head, COL.plum, { c: '#d8b038' }); cape(f, COL.cape, { ragged: false, trim: '#d8b038' }); bracers(f, COL.plum, '#d8b038'); part(f.chest, [.07, .07, .014], [0, .47, -.16], '#e8a23a', { metalness: .8, roughness: .3 }); },
  });
  const armour = f => {
    const [hw, hh, hd] = f.spec.head.size;
    // the kit's way: a polished cap painted with plates and rivets, half a centimetre... 3 cm proud, square
    part(f.head, [hw + .06, .23, hd + .06], [0, hh - .04, 0], { all: plates(iron, [0, 1], 2), top: CAST_KIT.pixels(iron, 6, 6, .12, 2) }, { metalness: .7, roughness: .35 });
    for (const x of [-1, 1]) part(f.head, [.05, .36, .2], [x * .28, hh * .5, -.12], { all: CAST_KIT.pixels(iron, 2, 4, .14, 3) }, { metalness: .7, roughness: .35 });
    part(f.head, [.09, .09, .02], [0, hh - .06, -(hd / 2 + .04)], '#39d1cb', { metalness: .3, roughness: .4 }); // the gem: painted, it does not glow
    pauldron(f, -1, iron, { trim: '#39d1cb' }); pauldron(f, 1, iron, { trim: '#39d1cb' }); bracers(f, iron, '#39d1cb');
  };
  return withFace(name === 'alwen' ? 'alwen' : 'soldier', {
    robe: COL.gambeson, skirt: false, tall: name === 'alwen' ? 1.04 : 1, boot: '#2e2a30', hand: '#3a3442', legs: '#353c52',
    front: compose(worn(COL.gambeson, 2), plates(iron, [.02, .6], 5), g => g.r(.375, 0, .25, 1 / 12, skin), kitBelt('#3a2a20', iron, .66)),
    side: compose(worn(COL.gambeson, 5), plates(iron, [.02, .6], 5)),
    extras: armour,
  });
}

/** { tamsin, odo, alwen }, soldier(): a maker of one more soldier, and soldiers: the makers of the rank's three men
 *  (surfaced) or of its one (plain). surfaced: false gives the plain control. */
export function buildCast({ surfaced: on = true } = {}) {
  const make = on ? surfaced : plain;
  const cast = { tamsin: make('tamsin'), odo: make('odo'), alwen: make('alwen') };
  for (const [k, f] of Object.entries(cast)) { f.name = on ? k : k + '-plain'; f.userData.surfaceMode = on ? 'surfaced' : 'plain'; }
  const named = n => () => { const f = make(n); f.name = on ? n : n + '-plain'; return f; };
  return { ...cast, soldier: named('soldier'), soldiers: on ? [named('soldier'), named('soldierB'), named('soldierC')] : [named('soldier')] };
}

/**
 * Three figures of The Age of Broken Blocks as the series builds them (src/cinema/brokenCastEp2.js, not changed), and
 * the same three after the one call of the guide: surfaceFigure(fig, { skin }). Nothing else is done to them: this is
 * what an episode gets by adding one line a figure. The guard's sword and shield stay hidden: in the kit's rest pose the
 * shield is a brown board across his body, and this act is about surfaces.
 */
export function buildSeriesCast({ surfaced: on = true } = {}) {
  FACE_STYLE.human = true;
  const SKIN = CAST_KIT.SKIN, out = {};
  for (const [k, make, skin] of [['haldor', haldor, SKIN.light], ['galen', galen, SKIN.villager], ['guard', () => westmarchGuard(0), SKIN.olive]]) {
    const f = make();
    for (const k of ['sword', 'shield']) if (f.props?.[k]) f.props[k].visible = false; // what he carries is not what he is made of
    if (on) S.surfaceFigure(f, { skin });
    f.name = on ? k : k + '-kit'; f.userData.surfaceMode = on ? 'surfaced' : 'plain'; out[k] = f;
  }
  return out;
}
export { shade };
