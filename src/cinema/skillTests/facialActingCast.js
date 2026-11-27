// The cast of the facial-acting skill test (film/guides/FACIAL_ACTING.md): our own two characters.
//   Wren, a young scout: dark bobbed hair under a red band, teal eyes, a green tunic with a rolled cowl.
//   Bram, an old gate sergeant: cropped hair and beard of dark iron, green eyes, a slate gambeson.
// Each is built the way a film builds any figure that is to act with its face: the cast kit's `person` with no box
// nose, a clean skin plane (faceSkin) and the acting face's pieces on it (installActingFace). The painted villager face
// the films had is kept on the figure as the test's "before".
// Everything is painted in pixels of one size, 1/16 of a block (the face's own pixel): 8 x 10 on the face, 8 x 12 on
// the chest, 4 x 12 on a limb, so the face does not sit on a body of finer grain.
// buildCast() needs a DOM (canvas textures); film/scripts/face-sheet.mjs draws the cast without the film.
import { part, paintedFace, shade } from '../ironFigure.js';
import { CAST_KIT, FACE_STYLE } from '../brokenCastGemini4.js';
import { replacePaintedFace } from '../cineFaceAct.js';

const { person, pixels, belt, bracers, cape } = CAST_KIT;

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
function hairShell(f, c, { crown = .09, len = .5, seed = 3 } = {}) {
  const [hw, hh, hd] = f.spec.head.size, P = (cols, rows, s) => pixels(c, cols, rows, .06, seed + s), o = .025;
  part(f.head, [hw + 2 * o, crown + o, hd + 2 * o], [0, hh - crown / 2 + o / 2, 0], { all: P(8, 2, 0), top: P(8, 8, 1) });
  const y = hh - crown - hh * len / 2 + .01;
  part(f.head, [hw + 2 * o - .002, hh * len, .05], [0, y, hd / 2 - .001], { all: P(8, Math.round(len * 10), 2) });
  for (const s of [-1, 1]) part(f.head, [.055, hh * len, hd + .009], [s * (hw / 2 - .0035), y, 0], { all: P(8, Math.round(len * 10), 3 + s) }); // 1 mm in front of the skin plane: at 2.5 mm the step's wall took the key as a pale line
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
      hairShell(f, FACES.wren.hair[0], { len: .58 });
      // a red band over the hair (no cowl: a collar that a lifting chin sinks into)
      const [hw, hh, hd] = f.spec.head.size;
      part(f.head, [hw + .065, .04, hd + .065], [0, hh - .05, 0], { all: pixels('#a8382c', 8, 1, .05, 7) });
      cuffs(f, '#5a4030');
    },
  });
  const bram = build('bram', {
    robe: '#3b4666', skirt: false, tall: 1.04, cuff: '#2c3550', hand: '#3a2a22',
    legs: cloth('#322e3c', 4, 12, 31), boot: '#211a16', sleeve: cloth('#445074', 4, 12, 32),
    front: g => { cloth('#3b4666', 8, 12, 33)(g); g.r(.375, 0, .25, 1 / 12, FACES.bram.skin); for (let y = 2; y < 8; y += 2) g.r(0, y / 12, 1, .012, '#2c3550'); belt('#2a1c14', '#aab0b8', .75)(g); },
    side: cloth('#364060', 5, 12, 34), back: cloth('#364060', 8, 12, 35),
    extras: f => {
      hairShell(f, FACES.bram.hair[0], { crown: .08, len: .3, seed: 5 });
      cuffs(f, '#3a2a22'); // no cape: from the front all of it that showed was a red tab behind his jaw
    },
  });
  return { wren, bram };
}
