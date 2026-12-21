// The cast of the facial-acting skill test (film/guides/FACIAL_ACTING.md): our own two characters.
//   Wren, a young scout: dark bobbed hair under a red band, teal eyes, a green tunic with a rolled cowl.
//   Bram, an old gate sergeant: cropped hair and beard of dark iron, green eyes, a slate gambeson.
// Each is built the way a film builds any figure that is to act with its face: the cast kit's `person` with no box
// nose, a clean skin plane (faceSkin) and the acting face's pieces on it (installActingFace). The painted villager face
// the films had is kept on the figure as the test's "before".
// Everything is painted in pixels of one size, 1/16 of a block (the face's own pixel): 8 x 10 on the face, 8 x 12 on
// the chest, 4 x 12 on a limb, so the face does not sit on a body of finer grain.
// Round 04 adds a court of eight (buildCourt): an emperor and his chancellor, a queen and the emperor's consort, a lord
// of the steppe, an old regent, a veteran and a recruit of one army. Each face is made from the character's setup with
// faceFor (cineFaceAct.js; FACIAL_ACTING.md "Every face its own, fitted to the character") and finished by hand
// (COURT_HAND); each figure also carries the same person on today's one layout (BEFORE_FACES), for the test's "before".
// buildCast() needs a DOM (canvas textures); film/scripts/face-sheet.mjs draws the cast without the film.
import { part, paintedFace, shade, glowBox, boxMaterials } from '../ironFigure.js';
import { CAST_KIT, FACE_STYLE, crown } from '../brokenCastGemini4.js';
import { replacePaintedFace, faceFor, faceSkin, installActingFace } from '../cineFaceAct.js';

const { person, pixels, belt, bracers, cape, pauldron, robeEdge, fur, flatCap, compose } = CAST_KIT;

/** The look of each face: what faceSkin paints and what installActingFace builds. */
export const FACES = {
  // dark features on the skin, an iris dark and saturated, a fringe that leaves the brows their skin (auditFaceDesign passes both)
  wren: { skin: '#cf9670', iris: '#00468c', hair: ['#2a1b15', 1], fringe: [7, 2, 1, 1, 1, 1, 2, 7], lashes: true },
  // hair and beard of dark iron, 60-80 of luma under the skin: they frame the face as the reference's helmets do
  bram: { skin: '#b47e58', iris: '#0b4a20', hair: ['#3a383e', 1], fringe: [3, 1, 1, 1, 1, 1, 1, 3], beard: '#4a474c', browThick: .46, age: 1 },
};

/** Cloth in the figure's own pixel size: flat pixels 4-5 % apart in brightness, a darker hem. */
const cloth = (c, cols, rows, seed, vary = .045) => g => { pixels(c, cols, rows, vary, seed)(g); g.r(0, 1 - 1 / rows, 1, 1 / rows + .01, shade(c, .8)); };

/** Hair with thickness, 2.5 cm proud of the skull (a layer never lies flush with the head: CHARACTER.md): a crown, a
 *  back and sides that meet flush at the corners and end at one length. The crown's front edge is 1.4 px down the
 *  face: the brows rise to 2.2 px in surprise and stay on skin. The sides' front faces stand 1 mm in front of the
 *  face's skin plane and reach 3 cm onto it: they cover the plane's edge (round 02: a pale seam down each lock). */
/**
 * A head is ONE box, as the game's is: its hair is painted on that box (the kit paints the top, the back and the sides;
 * faceSkin the fringe and the locks down the face's sides), never built from boxes round it. Until 2026-12-04 a hair
 * shell of four boxes stood round the head, and its side pieces ended beside the queen's mouth: the user, "some
 * people's face has noticeable gap in there face like this one ... I think it is caused by the head is made using more
 * than one piece ... let's make sure we don't make the head using more than one piece" (auditFaceClosed's PIECES and
 * NOTCH). What is worn on a head (a crown, a band, a cap) is made with wear(), which marks it as worn.
 */
/**
 * The hair on the head's own box: its top and back all hair, its sides hair from the top down `len` of the head's height
 * (over the whole side, as a fall of hair; long hair, len .55 or more, to the jaw) and the back two-fifths of each side
 * all the way down, as the kit's Steve-like head has it. Paint only: the box stays one box and its outline the face's.
 */
function hairOnHead(f, hair, { len = .3 } = {}) {
  const box = f.skull, [, hh] = f.spec.head.size, skin = f.userData.kit?.skin ?? '#c98f66', m0 = box.material[0];
  const down = len >= .55 ? 1 : Math.max(.25, len), rows = 10, edge = Math.round(down * rows) / rows; // a whole pixel row
  const side = back => g => { pixels(skin, 8, 10, .08, 8)(g); g.r(0, 0, 1, edge, hair); g.r(back ? .6 : 0, 0, .4, 1, hair); };
  const got = boxMaterials(f.spec.head.size, { top: pixels(hair, 8, 8, .15, 6), back: pixels(hair, 8, 10, .15, 7), left: side(true), right: side(false), all: skin }, { roughness: m0.roughness, metalness: m0.metalness });
  for (const i of [0, 1, 2, 4]) { box.material[i].map?.dispose(); box.material[i].dispose(); box.material[i] = got[i]; } // +x, -x, top, back
  for (const i of [3, 5]) got[i].map?.dispose(), got[i].dispose();
  return hh;
}
/** How far down each one's hair falls on the sides of the head (hairOnHead), from who they are: the queen's and the
 *  consort's to the jaw, a soldier's cropped. */
export const HAIR_LEN = { wren: .58, bram: .3, emperor: .4, chancellor: .35, queen: .66, consort: .72, lord: .45, regent: .3, veteran: .3, recruit: .4 };
function wear(f, name, make) {
  const before = new Set(f.head.children), got = make();
  for (const c of f.head.children) if (!before.has(c)) { c.userData.worn = true; c.name ||= name; }
  return got;
}
/** A cuff over each wrist, 1.5 cm proud of the sleeve: it covers the 2 cm in which the rig's hand (0.22 m wide)
 *  sits inside the end of the arm (0.23 m), half a millimetre under its faces. With a sleeve and a hand of different
 *  colours that overlap flickered (check-film-flicker.mjs, round 02: up to 62 px). */
function cuffs(f, c, trim = shade(c, 1.3)) {
  const below = f.armLen * (1 - f.armJoint);
  for (const fore of [f.foreL, f.foreR]) part(fore, [.26, .15, .26], [0, -below + .035, 0], { all: g => { pixels(c, 4, 3, .06, 14)(g); g.r(0, 0, 1, .16, trim); g.r(0, .84, 1, .16, trim); } });
}

function build(name, o) {
  const look = FACES[name];
  FACE_STYLE.human = true; // a human's two brows and closed lips on the "before" face, not the villager's
  // the figure as the films had it (the test's "before"): the kit's painted face ...
  const fig = person({ name, nose: false, skin: look.skin, hair: look.hair[0], face: { iris: look.iris, brow: look.brow, hair: [look.hair[0], look.hair[1] * 2], beard: look.beard, lashes: look.lashes, split: true }, ...o });
  // ... and the acting face in its place: a clean skin plane with the pieces on it. The test shows one or the other
  const swap = replacePaintedFace(fig, look, paintedFace);
  fig.userData.paintedBefore = swap.painted; fig.userData.skinPlane = swap.skinPlane;
  /** before: the painted face and no pieces; after: the skin plane and the pieces. */
  fig.userData.faceMode = swap.show;
  return fig;
}

export function buildCast() {
  const wren = build('wren', {
    robe: '#3d6a4a', skirt: false, tall: .96, cuff: '#2f5238', hand: '#5a4030', // sleeves to the wrist and gloves: bare skin beside a face is a slab of the face's own colour
    legs: cloth('#4a3a2c', 4, 12, 21), boot: '#2a1c14', sleeve: cloth('#35593f', 4, 12, 22),
    front: g => { cloth('#3d6a4a', 8, 12, 23)(g); g.r(.375, 0, .25, 1 / 12, FACES.wren.skin); g.r(.375, 1 / 12, .25, 1 / 12, '#2f5238'); belt('#3a2416', '#c8a050', .75)(g); },
    side: cloth('#386244', 5, 12, 24), back: cloth('#386244', 8, 12, 25),
    extras: f => {
      hairOnHead(f, FACES.wren.hair[0], { len: HAIR_LEN.wren });
      // a red band over the hair (no cowl: a collar that a lifting chin sinks into)
      const [hw, hh, hd] = f.spec.head.size;
      wear(f, 'the red band', () => part(f.head, [hw + .065, .04, hd + .065], [0, hh - .05, 0], { all: pixels('#a8382c', 8, 1, .05, 7) }));
      cuffs(f, '#5a4030');
    },
  });
  const bram = build('bram', {
    robe: '#3b4666', skirt: false, tall: 1.04, cuff: '#2c3550', hand: '#3a2a22',
    legs: cloth('#322e3c', 4, 12, 31), boot: '#211a16', sleeve: cloth('#445074', 4, 12, 32),
    front: g => { cloth('#3b4666', 8, 12, 33)(g); g.r(.375, 0, .25, 1 / 12, FACES.bram.skin); for (let y = 2; y < 8; y += 2) g.r(0, y / 12, 1, .012, '#2c3550'); belt('#2a1c14', '#aab0b8', .75)(g); },
    side: cloth('#364060', 5, 12, 34), back: cloth('#364060', 8, 12, 35),
    extras: f => {
      hairOnHead(f, FACES.bram.hair[0], { len: HAIR_LEN.bram });
      cuffs(f, '#3a2a22'); // no cape: from the front all of it that showed was a red tab behind his jaw
    },
  });
  return { wren, bram };
}

// ------------------------------------------------------------------ round 04: the court
/** Who each of the court is (faceFor's setup): the face is made from this, then finished by hand (COURT_HAND). */
export const COURT_SETUPS = {
  emperor: { role: 'emperor', age: 54, sex: 'm', temperament: 'proud', life: 'court', origin: 'heartland' },
  chancellor: { role: 'chancellor', age: 49, sex: 'm', temperament: 'wary', life: 'study', origin: 'heartland' },
  queen: { role: 'queen', age: 38, sex: 'f', temperament: 'calm', life: 'court', origin: 'north' },
  consort: { role: 'consort', age: 31, sex: 'f', temperament: 'cunning', life: 'court', origin: 'east' },
  lord: { role: 'lord', age: 45, sex: 'm', temperament: 'stern', life: 'field', origin: 'steppe' },
  regent: { role: 'regent', age: 73, sex: 'm', temperament: 'weary', life: 'court', origin: 'north' },
  veteran: { role: 'veteran', age: 44, sex: 'm', temperament: 'grim', life: 'war', origin: 'south' },
  recruit: { role: 'recruit', age: 17, sex: 'm', temperament: 'eager', life: 'war', origin: 'south' },
};
/** What was changed by hand after faceFor, and why (the guide: "a starting point to make individual by hand"). */
const COURT_HAND = {
  // a full beard going grey and the iris toward the nose: he looks down it at you; a ruddy skin, darker than the pale
  // men of the court round him (the court's skins span luma 118-174, the reference's 80-180: section 2b)
  emperor: { beard: '#6a5a4e', beardStyle: 'full', irisIn: .4, skin: '#c48464' },
  // the man at the emperor's shoulder: clean-shaven, a long nose, a long face (the mouth low), a thin flat brow, a
  // hairline going back; another iris and a paler skin than his master's
  chancellor: { beard: undefined, beardStyle: undefined, goatee: undefined, moustache: undefined, nose: { w: 2, len: 3, bridge: 1, tone: .84 }, eyeY: .425, mouthY: .83, jaw: -.5, browThick: .36, browArch: -.08, fringe: [1, 1, 0, 0, 0, 0, 1, 1], skin: '#d6a688', iris: '#0b5a30' },
  // auburn, as the north's are; finer brows, a small nose
  // her auburn hair down both sides of her face to the jaw, painted on the one head (round 04 built it as side boxes
  // that ended beside her mouth: the gap the user saw at 0:47)
  queen: { hair: ['#8a4a2c', 1], fringe: [10, 2, 2, 1, 1, 1, 1, 10], browThick: .36, nose: { w: 2, len: 1, bridge: 1, tone: .9 } },
  // the east's olive gold, a shade under the queen's pale northern skin
  // and her black hair down both sides of her face to the jaw, painted on the one head (her locks ended at row 7 beside
  // her mouth: a lock that stops on the cheek is the step the user saw on the queen)
  consort: { skin: '#c29468', fringe: [10, 2, 1, 1, 1, 1, 2, 10] },
  lord: {},
  regent: { beard: '#e2ddd4', beardStyle: 'full', goatee: undefined },
  // twenty years in the sun: darker and more weathered than the boy beside him, who is of the same people
  veteran: { skin: '#9e6a4a' },
  // no freckles on the skin of the south; the face still unlined
  recruit: { freckles: undefined },
};
const clean = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
/** The court's faces: faceFor from the setup, each made apart from those before it, then COURT_HAND. The lower
 *  edge of what the court wears over the brows (a band, a crown, a cap) is kept 1.45 px down the face, as the hair
 *  shell's crown was when these faces were made: faceFor keeps the brows clear of it in every emotion. */
export const COURT_FACES = (() => {
  const out = {};
  for (const [name, setup] of Object.entries(COURT_SETUPS)) {
    const { setup: _s, seed: _n, ...look } = faceFor(setup, { seed: 1, hairline: 1.45, apart: Object.values(out) });
    out[name] = clean({ ...look, ...COURT_HAND[name] });
  }
  return out;
})();
/** The same people on today's one layout (what episode 1 gives every face: brokenDressGemini4.js actingLookOf keeps
 *  the skin, the iris, the hair, the lashes, a beard or a goatee and age): the test's "before". */
export const BEFORE_FACES = Object.fromEntries(Object.entries(COURT_FACES).map(([n, l]) => [n, clean({
  skin: l.skin, iris: l.iris, hair: l.hair?.[1] ? [l.hair[0], 1] : l.hair, lashes: l.lashes, beard: l.beard, goatee: l.goatee, age: l.age ? 1 : undefined,
})]));

/** Two faces on one head, one shown at a time: `after` (its own) and `before` (today's one layout). Each is a clean
 *  skin plane with the acting face's pieces on it; the kit's painted face stays hidden and is never redrawn. */
function twoFaces(fig, after, before) {
  const [hw, hh, hd] = fig.spec.head.size, kit = fig.face; if (kit?.plane) kit.plane.visible = false;
  const plane = look => { const sk = paintedFace([hw, hh], [0, hh / 2, -hd / 2 - .0035], faceSkin(look), { res: 128 }); sk.set({}); fig.head.add(sk.plane); return sk.plane; };
  const pa = plane(after), pb = plane(before), quiet = { plane: kit?.plane, set() {} };
  fig.face = quiet; const fa = installActingFace(fig, after);
  fig.face = quiet; const fb = installActingFace(fig, before);
  let mode = null;
  const use = m => { if (m === mode) return; mode = m; const a = m !== 'before'; fig.face = a ? fa : fb; fa.show(a); fb.show(!a); pa.visible = a; pb.visible = !a; };
  use('after');
  fig.userData.skinPlane = pa; fig.userData.faces = { after: fa, before: fb, planes: { after: pa, before: pb } };
  fig.userData.faceMode = acting => use(acting === 'before' || acting === false ? 'before' : 'after');
  return fig;
}
/** A mantle on the shoulders, its top 4 cm under the shoulder line (nothing rises into the turning head). */
function mantleOn(f, paint, { h = .15, w, d } = {}) {
  const To = f.spec.torso, top = To.size[1] * (1 - (To.waist ?? .35)) - .04, W = w ?? To.size[0] + .07, D = d ?? To.size[2] + .12;
  part(f.chest, [W, h, D], [0, top - h / 2, 0], paint);
  return { top, front: -D / 2 };
}
const ermine = g => { pixels('#f1ede4', 8, 2, .03, 3)(g); for (const x of [.1, .35, .6, .85]) g.r(x, .35, .05, .4, '#16141a'); };
/** A band round the head over the hair shell (a circlet, a diadem), its lower edge `low` m under the head's top. */
function band(f, c, { low = .07, h = .045, gem = null, tall = 0 } = {}) {
  const [hw, hh, hd] = f.spec.head.size, w = hw + .08;
  return wear(f, 'the band', () => {
    const g = part(f.head, [w, h, hd + .08], [0, hh - low + h / 2, 0], { all: pixels(c, 8, 1, .06, 4) }, { metalness: .85, roughness: .3 });
    if (tall) part(f.head, [.06, tall, .03], [0, hh - low + h + tall / 2, -(hd + .08) / 2], c, { metalness: .85, roughness: .3 });
    if (gem) glowBox(f.head, [.06, .06, .02], [0, hh - low + h / 2 + (tall ? h : 0), -(hd + .08) / 2 - .012], gem, 1.4);
    return g;
  });
}
const tabard = (c, emblem) => g => { cloth(c, 8, 12, 51)(g); g.r(.36, .18, .28, .3, emblem); g.r(.44, .1, .12, .46, emblem); };
const GLOVE = '#3a2a22';
/** How each of the court is dressed, so the role reads before the face does. */
const DRESS = {
  emperor: { robe: '#7a1a2a', tall: 1.02, wide: .52, hand: '#5a3a1c', cuff: '#e0b838', legs: cloth('#4a1018', 4, 12, 61), boot: '#2a1810',
    sleeve: cloth('#6e1826', 4, 12, 62), skirt: ['#7a1a2a', .7, compose(cloth('#7a1a2a', 8, 6, 63), robeEdge('#e0b838'))],
    front: compose(cloth('#7a1a2a', 8, 12, 64), robeEdge('#e0b838', '#efe4c8')), side: cloth('#701828', 5, 12, 65), back: cloth('#701828', 8, 12, 66),
    extras: (f, look) => { f.props.crown = wear(f, 'the crown', () => crown(f.head, f.spec.head.size[1] - .075, { tall: 1.2, w: .6 })); mantleOn(f, { all: ermine, top: ermine }); cape(f, '#5a1020', { len: 1.3, ragged: false, trim: '#e0b838' }); } },
  chancellor: { robe: '#1e2230', tall: .99, hand: GLOVE, cuff: '#2c3246', legs: cloth('#1a1c26', 4, 12, 71), boot: '#18140f',
    sleeve: cloth('#232838', 4, 12, 72), skirt: ['#1e2230', .78, cloth('#1e2230', 8, 6, 73)],
    front: g => { cloth('#1e2230', 8, 12, 74)(g); for (let i = 0; i < 7; i++) { const u = i / 6; g.r(.14 + u * .33, u * .34, .07, .05, '#d8b440'); g.r(.79 - u * .33, u * .34, .07, .05, '#d8b440'); } g.r(.42, .34, .16, .12, '#e8c850'); },
    side: cloth('#1a1e2c', 5, 12, 75), back: cloth('#1a1e2c', 8, 12, 76),
    extras: (f, look) => { wear(f, 'the cap', () => flatCap(f.head, '#16161e', '#8c8f99', { hh: f.spec.head.size[1], gem: 0 })); } },
  queen: { robe: '#1d356e', tall: .97, wide: .46, hand: '#1a2440', cuff: '#c8ccd8', legs: cloth('#18284e', 4, 12, 81), boot: '#141a2a',
    sleeve: cloth('#1f3a76', 4, 12, 82), skirt: ['#1d356e', .8, compose(cloth('#1d356e', 8, 6, 83), robeEdge('#c8ccd8'))],
    front: compose(cloth('#1d356e', 8, 12, 84), robeEdge('#c8ccd8', '#dfe2ea')), side: cloth('#1a3066', 5, 12, 85), back: cloth('#1a3066', 8, 12, 86),
    extras: (f, look) => { band(f, '#d0d4de', { gem: 0x3a8cff, tall: .1 }); cape(f, '#14244e', { w: .5, len: 1.3, ragged: false, trim: '#c8ccd8' }); } },
  consort: { robe: '#4a1848', tall: .95, wide: .45, hand: '#2c1030', cuff: '#e0b838', legs: cloth('#361236', 4, 12, 91), boot: '#24101e',
    sleeve: cloth('#521c50', 4, 12, 92), skirt: ['#4a1848', .78, compose(cloth('#4a1848', 8, 6, 93), robeEdge('#e0b838'))],
    front: compose(cloth('#4a1848', 8, 12, 94), robeEdge('#e0b838', '#2a0e2c')), side: cloth('#441644', 5, 12, 95), back: cloth('#441644', 8, 12, 96),
    extras: (f, look) => { part(f.chest, [.44, .62, .05], [0, .12, .18], { all: pixels(look.hair[0], 8, 8, .06, 92) }); band(f, '#e0b838', { gem: 0xb05af0, h: .035 }); } },
  lord: { robe: '#2e3a2a', tall: 1.04, wide: .54, hand: GLOVE, cuff: '#5a4030', legs: cloth('#3a2e22', 4, 12, 101), boot: '#24180f', skirt: false,
    sleeve: cloth('#34402e', 4, 12, 102), front: g => { cloth('#2e3a2a', 8, 12, 103)(g); belt('#3a2416', '#b4b8be', .75)(g); },
    side: cloth('#2a3426', 5, 12, 104), back: cloth('#2a3426', 8, 12, 105),
    extras: (f, look) => { mantleOn(f, { all: fur('#6a5034', 4), top: fur('#6a5034', 5) }, { h: .17 }); for (const sd of [-1, 1]) pauldron(f, sd, '#7a8088', { k: .9 }); bracers(f, '#4a3626'); } },
  regent: { robe: '#4c443e', tall: .97, hand: '#3a3028', cuff: '#6a5e52', legs: cloth('#3a342e', 4, 12, 111), boot: '#211a14',
    sleeve: cloth('#524840', 4, 12, 112), skirt: ['#4c443e', .78, cloth('#4c443e', 8, 6, 113)],
    front: g => { cloth('#4c443e', 8, 12, 114)(g); for (let i = 0; i < 6; i++) { const u = i / 5; g.r(.2 + u * .27, u * .3, .06, .05, '#b09440'); g.r(.74 - u * .27, u * .3, .06, .05, '#b09440'); } },
    side: cloth('#463e38', 5, 12, 115), back: cloth('#463e38', 8, 12, 116),
    extras: (f, look) => { mantleOn(f, { all: pixels('#2a2622', 8, 2, .05, 7), top: pixels('#2a2622', 8, 4, .05, 8) }, { h: .12 }); } },
  veteran: { robe: '#8a2a22', tall: 1.0, wide: .52, hand: GLOVE, cuff: '#6a6e76', legs: cloth('#3a3430', 4, 12, 121), boot: '#22180f', skirt: false,
    sleeve: g => { pixels('#6a6e76', 4, 12, .1, 122)(g); }, front: g => { tabard('#8a2a22', '#e8dcc0')(g); belt('#2a1c12', '#9aa0a8', .78)(g); },
    side: g => pixels('#6a6e76', 5, 12, .1, 124)(g), back: tabard('#82261e', '#82261e'),
    extras: (f, look) => { bracers(f, '#4a3626', '#7a7e86'); } },
  recruit: { robe: '#8a2a22', tall: .95, wide: .48, hand: '#5a4030', cuff: '#c8b48c', legs: cloth('#4a3e30', 4, 12, 131), boot: '#2a1c12', skirt: false,
    sleeve: cloth('#c8b48c', 4, 12, 132), front: g => { tabard('#8a2a22', '#e8dcc0')(g); belt('#4a2c1a', '#9aa0a8', .78)(g); },
    side: cloth('#c0ac84', 5, 12, 134), back: tabard('#82261e', '#82261e'),
    extras: (f, look) => { } },
};
/** The court: { emperor, chancellor, queen, consort, lord, regent, veteran, recruit }, each with both faces. */
export function buildCourt() {
  FACE_STYLE.human = true;
  const out = {};
  for (const [name, look] of Object.entries(COURT_FACES)) {
    const { extras, ...o } = DRESS[name], bald = !look.hair?.[1];
    const fig = person({ name, nose: false, skin: look.skin, hair: bald ? undefined : look.hair[0], face: { iris: look.iris, hair: [look.hair?.[0] ?? look.skin, 2] }, ...o, extras: f => { if (!bald) hairOnHead(f, look.hair[0], { len: HAIR_LEN[name] }); extras(f, look); } });
    out[name] = twoFaces(fig, look, BEFORE_FACES[name]);
  }
  return out;
}
