import * as T from 'three';
import * as C from '../../brokenCastGemini4.js';

// The Mountain Raiders' snow cloaks (STORY V.1: "cloaked as white as the snow"; CONTINUITY.md section 6 items 6 and 7; clips/INVENTIONS.md I24-1). The cloaks are a LAYER on the game's pillager and vindicator
// (cast.js raiderChief, raiderPillager, raiderVindicator): a white cape hung from the shoulders down the back (the kit's cape) and a white fur mantle UNDER the shoulder line (as the kit's and cast.js's mantles:
// nothing rises into the space the head turns in, cineBodies.js neckClashes). No hood and no collar box round the block head: the game's illager heads and faces stay as the game draws them.
// From the wall the white mass reads as moving snow; close to, the figure reads as the game's pillager or vindicator.
// One line turns the layer off: SNOW_CLOAK = false (the cast page, the film and the crowd templates all go through addSnowCloak).
export const SNOW_CLOAK = true;
const WHITE = '#eef2f8', SHADE = '#d4dce8';
const shoulderLine = f => { const To = f.spec.torso; return To.size[1] * (1 - (To.waist ?? .35)); };
const box = (parent, size, at, color) => { const m = new T.Mesh(new T.BoxGeometry(...size), new T.MeshStandardMaterial({ color, roughness: 1, metalness: 0 })); m.position.set(...at); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };

/** Put the snow cloak on a figure (after the dressing: castIndex.js `after`). */
export function addSnowCloak(f, { len = 1.12 } = {}) {
  if (!SNOW_CLOAK || f.userData.snowCloak) return f;
  const g = C.CAST_KIT.cape(f, WHITE, { w: .6, len, ragged: true });         // the kit's cape: hung 3.5 cm under the shoulder line, behind the back
  g.position.z += .02; g.name = 'snow cloak';
  const [tw, , td] = f.spec.torso.size, top = shoulderLine(f) - .04, h = .15;
  const m = new T.Group(); m.name = 'snow mantle'; f.chest.add(m);
  box(m, [tw + .07, h, td + .12], [0, top - h / 2, 0], WHITE);                     // the fur mantle, its top 4 cm under the shoulder line
  box(m, [tw + .075, .04, td + .125], [0, top - h - .02, 0], SHADE);               // its shaded hem
  // the closed front (clip 24 review: from the wall the raiders must read as snow from the FRONT too): a white fur front over the torso from under the mantle down to the hips, like a closed coat, 12 mm proud of the jacket
  const To = f.spec.torso, yTop = top - h + .03, yBot = -To.size[1] * (To.waist ?? .35) + .03, flen = yTop - yBot, zF = -(td / 2 + .012 + .015);
  if (flen > .1) {
    const fr = new T.Group(); fr.name = 'snow front'; f.chest.add(fr);
    box(fr, [tw + .012, flen, .03], [0, (yTop + yBot) / 2, zF], WHITE);
    box(fr, [.03, flen - .04, .012], [0, (yTop + yBot) / 2 + .01, zF - .018], SHADE);          // the closing seam down the middle
    box(fr, [tw + .018, .055, .044], [0, yBot + .0235, zF - .004], SHADE);                  // a shaded hem at the hips
  }
  f.userData.snowCloak = true;
  return f;
}

/** The crowd's longer front (clip 24 review: from the wall they must read as snow): the same closed front lengthened to mid-thigh, for the instanced templates only (their legs stay inside it at the creep; the close figures keep the hip-length coat). */
export function addSnowSkirt(f, { drop = .27 } = {}) {
  if (!SNOW_CLOAK || !f.userData.snowCloak || f.userData.snowSkirt) return f;
  const To = f.spec.torso, [tw, , td] = To.size, yBot = -To.size[1] * (To.waist ?? .35) + .03, g = new T.Group(); g.name = 'snow skirt'; f.chest.add(g);
  box(g, [tw + .012, drop, .03], [0, yBot - drop / 2 + .005, -(td / 2 + .012 + .015)], WHITE);
  box(g, [tw + .018, .045, .036], [0, yBot - drop + .0225, -(td / 2 + .012 + .015) - .003], SHADE);
  f.userData.snowSkirt = true; return f;
}
