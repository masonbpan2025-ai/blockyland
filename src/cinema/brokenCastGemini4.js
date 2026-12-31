// Gemini 4 Hydrogen character designs for The Age of Broken Blocks / The Shattered Laurel:
// Adapts the Warring States premise (Zhou court + 5 rival states: Qin, Chu, Qi, Yan, Jin + Jin's 3-way partition
// into Zhao, Wei, Han + the Deep-Dark / Wither-Cult threat) into authentic block-game rigs (ironFigure.js) inspired
// by outputs/broken-blocks/common/cast_designs/.
import * as T from 'three';
import { makeFigure, part, glowBox, paintedFace, hash, poseFigure } from './ironFigure.js';
import { boxMaterials } from './ironFigure.js';
import { mosaic } from './cineFigureSurface.js'; // (build-critic round 02: Florin's nightshirt, CHARACTER_SURFACE.md)

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const shade = (c, k) => {
  const n = parseInt(c.slice(1), 16);
  const f = v => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0');
  return '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255);
};

const SKIN = {
  villager: '#aa785a',
  light: '#be8e6e',
  pale: '#cbb8ae',
  olive: '#9a7e5c',
  dark: '#754938',
  old: '#bfa090',
  pillager: '#929896',
  piglin: '#da988a',
  witch: '#a4785e',
  sculk: '#141a24',
};

const LOOK = { density: 80 };

// ------------------------------------------------------------------ pixel texture helpers
const pixels = (c, cols = 16, rows = 16, vary = .1, seed = 1) => g => {
  g.r(0, 0, 1, 1, c);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      g.r(x / cols, y / rows, 1 / cols + .02, 1 / rows + .02, shade(c, 1 + (hash(x, y, seed) - .5) * 2 * vary));
    }
  }
};

const worn = (c, seed = 1, vary = .1) => g => {
  pixels(c, 16, 16, vary, seed)(g);
  g.r(0, .93, 1, .07, shade(c, .62));
  g.r(0, 0, 1, .04, shade(c, .82));
  for (let i = 0; i < 8; i++) {
    g.r(
      Math.floor(hash(i, seed) * 16) / 16,
      Math.floor(hash(i, seed + 2) * 16) / 16,
      1 / 16 + .01, 1 / 16 + .01,
      shade(c, hash(i, seed + 4) < .5 ? .68 : 1.22)
    );
  }
};

const plates = (c, [y0, y1] = [0, 1], rows = 3, rivet = true) => g => {
  const step = (y1 - y0) / rows;
  for (let k = 0; k < rows; k++) {
    const y = y0 + k * step;
    pixels(c, 12, 3, .14, k + 3)({
      r: (u, v, w, h, col) => g.r(u, y + v * step * .85, w, h * step * .85, col)
    });
    g.r(0, y, 1, step * .13, shade(c, 1.32));
    g.r(0, y + step * .84, 1, step * .16, shade(c, .42));
    if (rivet) {
      for (const x of [.07, .87]) g.r(x, y + step * .36, .06, step * .24, shade(c, 1.5));
    }
  }
};

const checker = (a, b, [y0, y1] = [0, 1], n = 10) => g => {
  g.r(0, y0, 1, y1 - y0, a);
  const rows = Math.max(1, Math.round(n * (y1 - y0) * 1.2));
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < n; x++) {
      g.r(x / n, y0 + y * (y1 - y0) / rows, 1 / n + .02, (y1 - y0) / rows + .02, (x + y) % 2 ? a : b);
    }
  }
};

const robeEdge = (trim, inner) => g => {
  if (inner) g.r(.34, 0, .32, 1, inner);
  for (const x of [.28, .66]) {
    g.r(x, 0, .06, 1, trim);
    for (let y = .04; y < 1; y += .12) g.r(x + .015, y, .03, .04, shade(trim, .68));
  }
  g.r(0, .91, 1, .09, trim);
};

const strap = (c = '#3a2416', dir = 1, buckle = '#b0b4ba') => g => {
  for (let i = 0; i < 12; i++) {
    const u = i / 11;
    g.r(dir > 0 ? .06 + u * .78 : .78 - u * .72, u * .62, .13, .06, c);
  }
  if (buckle) g.r(dir > 0 ? .42 : .44, .28, .12, .08, buckle);
};

const belt = (c = '#4a2c1a', buckle = '#b4b8be', y = .65) => g => {
  g.r(0, y, 1, .09, c);
  g.r(0, y, 1, .018, shade(c, 1.38));
  g.r(.41, y - .015, .18, .12, buckle);
  g.r(.45, y + .015, .1, .06, c);
};

const fur = (c, seed = 2) => g => {
  pixels(c, 12, 6, .18, seed)(g);
  for (let i = 0; i < 14; i++) {
    g.r(Math.floor(hash(i, seed) * 12) / 12, .65 + hash(i, seed + 3) * .35, 1 / 12, .35, shade(c, .7));
  }
};

const compose = (...fns) => g => {
  for (const f of fns) f && f(g);
};

// ------------------------------------------------------------------ expressive voxel faces
/**
 * Villager / Pillager / Witch 16x20 grid face with articulated brow, iris/pupil, scar, warpaint, mask, coif, and mouth.
 */
/**
 * Opt-in human faces (episode 2: the user found the villager faces read as "pigs/villagers", not historical figures).
 * With FACE_STYLE.human set before a film builds its cast: a small nose bridge instead of the villager's long box nose,
 * two separate thinner brows instead of the unibrow, no villager brow ridge, and closed lips when not speaking.
 * Piglins, raiders and others with their own faceFn or nose: false are unchanged. Default off: episode 1 is unchanged.
 */
// shortNose: the short nose bridge alone, the rest of the face as designed (episode 1: the user, 2026-11-28, "citadel
// guard shouldn't have this big nose", then "All humans: short nose only"). Default off.
export const FACE_STYLE = { human: false, shortNose: false };
export function villagerFace(look) {
  const { skin, iris = '#2e8a3a', brow = '#2a1c14', sclera = '#ebe6de' } = look;
  return (g, e) => {
    g.r(0, 0, 1, 1, skin);
    const P = (x, y, c, w = 1, h = 1) => g.r(x / 16, y / 20, w / 16 + .012, h / 20 + .012, c);
    for (let y = 0; y < 20; y++) {
      for (let x = 0; x < 16; x++) {
        P(x, y, shade(skin, 1 + (hash(x, y, 7) - .5) * .12 - (x === 0 || x === 15 ? .08 : 0)));
      }
    }
    const human = FACE_STYLE.human;
    if (!human) P(0, 7, shade(skin, .84), 16, 1);
    else { P(1, 15, shade(skin, .9), 14, 1); P(3, 11, shade(skin, .93), 2, 1); P(11, 11, shade(skin, .93), 2, 1); } // a jaw shadow, soft cheeks
    if (look.hair) {
      for (let y = 0; y < look.hair[1]; y++) P(0, y, shade(look.hair[0], 1 + (hash(y, 3) - .5) * .2), 16, 1);
    }
    if (look.wrinkles) {
      P(4, 3, shade(skin, .78), 8, 1);
      P(5, 1, shade(skin, .82), 6, 1);
    }
    if (look.warpaint) {
      for (const x0 of [1, 10]) {
        P(x0, 8, look.warpaint, 5, 3);
        P(x0 + 1, 11, look.warpaint, 2, 2);
      }
    }
    const open = clamp(e.eyeOpen * (1 - .4 * clamp(e.happy)), 0, 1.3);
    const gxShift = Math.round(clamp(e.gazeX ?? 0, -1, 1));
    for (const [x0, inner] of [[2, 4], [10, 10]]) {
      if (e.happy > .55 && open < .75) {
        P(x0, 9, '#1a100a', 1, 1); P(x0 + 1, 8, '#1a100a', 2, 1); P(x0 + 3, 9, '#1a100a', 1, 1);
        continue;
      }
      if (open < .35) { P(x0, 9, '#1a100a', 4, 1); continue; }
      const h = open > .9 ? 2 : 1;
      const y = open > .9 ? 8 : 9;
      const ix = clamp(inner + gxShift, x0, x0 + 2);
      P(x0, y, sclera, 4, h);
      P(ix, y, iris, 2, h);
      P(ix + (x0 < 8 ? 1 : 0), y, shade(iris, .5), 1, h);
      if (look.lashes) P(x0, y - 1, '#1a100a', 4, 1);
      if (look.glowEyes && g.glow) {
        g.glow.r(ix / 16, y / 20, 2 / 16, h / 20, iris);
      }
    }
    const drop = Math.round(clamp(e.browTilt, -1, 1) * 1.4);
    const lift = Math.round(-clamp(e.browY, -1, 1));
    for (let x = 2; x < 14; x++) {
      if ((look.split || human) && x > 5 && x < 10) continue; // a human has two brows, not the villager's one
      const inner = x >= 5 && x <= 10;
      const y = 6 + lift + (inner ? drop : 0) + (drop < 0 && (x < 3 || x > 12) ? 1 : 0);
      P(x, y, brow, 1, look.thin || (human && !look.thick) ? 1 : 2);
    }
    if (look.scar) {
      P(11, 4, shade(skin, .52), 1, 7);
      P(10, 7, shade(skin, .52), 3, 1);
    }
    if (look.sideburns) {
      P(0, 8, look.sideburns, 2, 9);
      P(14, 8, look.sideburns, 2, 9);
    }
    if (look.goatee) {
      P(6, 17, look.goatee, 4, 3);
      P(7, 15, look.goatee, 2, 2);
    }
    if (look.beard) {
      P(0, 10, look.beard, 3, 10);
      P(13, 10, look.beard, 3, 10);
      P(2, 15, look.beard, 12, 5);
      for (let i = 0; i < 10; i++) {
        P(Math.floor(hash(i, 4) * 16), 12 + Math.floor(hash(i, 5) * 8), shade(look.beard, .8));
      }
    }
    if (look.mask) {
      P(0, 11, look.mask, 16, 9);
      for (let i = 0; i < 8; i++) {
        P(Math.floor(hash(i, 6) * 16), 11 + Math.floor(hash(i, 8) * 9), shade(look.mask, 1.25));
      }
    }
    if (look.coif) {
      P(0, 0, look.coif, 16, 4);
      P(0, 0, look.coif, 2, 20);
      P(14, 0, look.coif, 2, 20);
      P(0, 18, look.coif, 16, 2);
    }
    const m = clamp(e.mouthOpen);
    const sm = clamp(e.smile ?? 0, -1, 1);
    if (e.blush > .35) { P(2, 11, '#d8707a', 2, 1); P(12, 11, '#d8707a', 2, 1); }
    if (!look.mask) {
      if (m > .12) {
        const mh = m > .4 || sm > .45 ? 2 : 1;
        P(5, 17, '#2a0e0a', 6, mh);
        if (sm > .35) {
          if (mh >= 2) P(6, 17, '#f0ece6', 4, 1);
          P(4, 16, look.lip ?? '#2a0e0a', 1, 1); P(11, 16, look.lip ?? '#2a0e0a', 1, 1);
        } else if (sm < -.35) {
          P(4, 18, '#2a0e0a', 1, 1); P(11, 18, '#2a0e0a', 1, 1);
        }
      } else if (sm > .3) {
        P(5, 17, look.lip ?? '#5a2822', 6, 1);
        P(4, 16, look.lip ?? '#5a2822', 1, 1); P(11, 16, look.lip ?? '#5a2822', 1, 1);
      } else if (sm < -.3) {
        P(5, 17, look.lip ?? '#5a2822', 6, 1);
        P(4, 18, look.lip ?? '#5a2822', 1, 1); P(11, 18, look.lip ?? '#5a2822', 1, 1);
      } else if (look.lip) P(5, 17, look.lip, 6, 1);
      else if (FACE_STYLE.human) P(6, 17, shade(skin, .62), 4, 1); // closed lips
    }
    if (e.tears > .1) {
      P(3, 10, '#7ab0d8', 1, 3);
      P(12, 10, '#7ab0d8', 1, 3);
    }
  };
}

function piglinFace(look) {
  const { skin, brow = '#5a2a28', iris = '#3a1a14' } = look;
  return (g, e) => {
    g.r(0, 0, 1, 1, skin);
    const P = (x, y, c, w = 1, h = 1) => g.r(x / 20, y / 16, w / 20 + .012, h / 16 + .012, c);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 20; x++) {
        P(x, y, shade(skin, 1 + (hash(x, y, 9) - .5) * .16 - (y > 12 ? .08 : 0)));
      }
    }
    const open = clamp(e.eyeOpen * (1 - .4 * clamp(e.happy)), 0, 1.3);
    const drop = Math.round(clamp(e.browTilt, -1, 1) * 1.2);
    for (const [x0, inner] of [[3, 6], [13, 13]]) {
      if (open < .35) { P(x0, 6, '#1a0e0a', 4, 1); continue; }
      P(x0, 5, look.red ? '#f0d8c8' : '#ece4d8', 4, 2);
      P(inner, 5, look.red ? '#b01e16' : iris, 1, 2);
    }
    for (let x = 2; x < 18; x++) {
      const inner = x >= 6 && x <= 13;
      P(x, 3 + (inner ? drop : 0), brow, 1, 1);
    }
    if (look.scar) P(15, 2, shade(skin, .55), 1, 7);
    if (clamp(e.mouthOpen) > .12) P(6, 15, '#2a0e0a', 8, 1);
  };
}

// ------------------------------------------------------------------ shared figure builder
function person(o) {
  // hair like Steve's (CHARACTER_DESIGN.md, "Hair"): a head given hair has it on its top, back and sides (the head's faces
  // below) and a fringe across the top of the face, unless the figure paints its own
  if (o.hair && !o.face?.hair) o = { ...o, face: { ...o.face, hair: [o.hair, 2] } };
  const skin = o.skin ?? SKIN.villager;
  const robe = o.robe;
  const [hw, hh, hd] = o.head ?? [.5, .625, .5];
  const w = o.wide ?? .5;
  const d = .3;
  const legLen = o.legLen ?? .75;
  const armLen = o.armLen ?? .75;
  const face = paintedFace([hw, hh], [0, hh / 2, -hd / 2 - .0035], o.faceFn ?? villagerFace({ skin, ...o.face }), { res: 128, glow: o.glowFace });
  const boot = o.boot ?? '#3a2618';
  // how much of the leg's bottom is painted in the boot's colour (the kit's boot reaches a fifth of the way up the
  // shin): 0 leaves the whole leg in its cloth and only the foot in the boot (Selene-test: her robe's cloth runs down
  // the leg, as the user asked on 2026-12-04, and the shoe stays a shoe)
  const bootBand = o.bootBand ?? .22;
  // the foot's paint: the boot's leather, or the figure's own cloth (o.footPaint) with a sole under it (o.sole)
  const footPaint = o.footPaint ?? worn(boot, 9), footTop = o.footTop ?? (o.footPaint ? footPaint : shade(boot, 1.12));
  const legP = typeof o.legs === 'function' ? o.legs : worn(o.legs ?? shade(robe, .7), 7);
  // a long rigid skirt cannot contain the walk's stride: the thigh comes through its front (the Old Emperor on the cast
  // page, 2026-12-04). The episode's long outfits are therefore cut to the bog boatman's short tunic (.3); the two bell
  // skirts (consort, maren) are the exception: they widen to give the legs room and walk with a short step.
  const skirt = o.skirt === false ? null : { c: o.skirt?.[0] ?? robe, len: o.skirt?.[1] ?? .45, paint: o.skirt?.[2] };
  const sleeve = typeof o.sleeve === 'function' ? o.sleeve : worn(o.sleeve ?? robe, 6);
  const sleeveTop = typeof o.sleeve === 'string' ? o.sleeve : robe;

  const fig = makeFigure({
    name: o.name,
    scale: o.tall ?? 1,
    face,
    leg: {
      size: [.24, legLen, .24],
      gap: w / 2 - .125,
      look: LOOK,
      faces: {
        sides: compose(legP, g => {
          if (bootBand > 0) {
            g.r(0, 1 - bootBand, 1, bootBand, boot);
            g.r(0, 1 - bootBand, 1, Math.min(.04, bootBand), shade(boot, 1.4));
          }
          if (o.cuffs) g.r(0, .68, 1, .11, o.cuffs);
        }),
        top: robe,
        bottom: boot,
      },
      foot: { size: [.25, .1, .29], faces: { all: footPaint, top: footTop, ...(o.sole ? { bottom: o.sole } : {}) } },
    },
    hips: skirt && {
      size: [w + .06, skirt.len, d + .08],
      at: -skirt.len / 2 + .14,
      look: LOOK,
      faces: { sides: skirt.paint ?? worn(skirt.c, 8), top: robe, bottom: shade(skirt.c, .5) },
    },
    torso: {
      size: [w, .75, d],
      waist: .3,
      look: LOOK,
      faces: {
        front: o.front ?? worn(robe, 2),
        sides: o.side ?? worn(robe, 5),
        back: o.back ?? o.side ?? worn(robe, 6),
        top: robe,
        bottom: robe,
      },
    },
    arm: {
      size: [.23, armLen, .23],
      look: LOOK,
      faces: {
        sides: compose(sleeve, o.cuff && (g => g.r(0, .84, 1, .16, o.cuff))),
        top: sleeveTop,
        bottom: o.hand ?? skin,
      },
      hand: { size: [.22, .12, .22], faces: { all: pixels(o.hand ?? skin, 4, 2, .08, 3) } },
    },
    head: {
      size: [hw, hh, hd],
      neck: .01,
      look: LOOK,
      faces: {
        all: pixels(skin, 8, 10, .08, 5),
        top: o.hair ? pixels(o.hair, 8, 8, .15, 6) : pixels(skin, 8, 8, .08, 6),
        back: o.hair ? pixels(o.hair, 8, 10, .15, 7) : pixels(skin, 8, 10, .08, 7),
        left: o.hair ? g => { pixels(skin, 8, 10, .08, 8)(g); g.r(0, 0, 1, .25, o.hair); g.r(.6, 0, .4, 1, o.hair); } : pixels(skin, 8, 10, .08, 8),
        right: o.hair ? g => { pixels(skin, 8, 10, .08, 9)(g); g.r(0, 0, 1, .25, o.hair); g.r(0, 0, .4, 1, o.hair); } : pixels(skin, 8, 10, .08, 9),
      },
    },
    extras: f => {
      if (o.nose !== false) {
        let [nw, nh, nd] = o.nose ?? [.125, .27, .125];
        // human faces: a short nose bridge between the eyes and the mouth, not the villager's long box
        const shortNose = FACE_STYLE.human || FACE_STYLE.shortNose;
        if (shortNose) [nw, nh, nd] = [Math.min(nw, .1), Math.min(nh, .1), Math.min(nd, .05)];
        const nc = o.noseC ?? shade(skin, .94);
        f.props.nose = part(f.head, [nw, nh, nd], [0, shortNose ? hh * .36 : hh * .55 - nh / 2, -hd / 2 - nd / 2], {
          all: pixels(nc, 2, 4, .1, 10),
          front: compose(pixels(nc, 2, 4, .1, 11), o.wart && (g => g.r(.5, .55, .5, .2, '#4e8a34'))),
          bottom: shade(nc, .6),
        });
      }
      if (o.jaw) f.props.jaw = part(f.head, [hw * .7, hh * .16, .08], [0, hh * .1, -hd / 2 - .02], o.jaw);
      const bare = new Set(f.head.children);
      o.extras?.(f);
      // what the extras put on the head is worn (a crown, a cap, a hood, a helmet, a monocle): the head itself is one box
      // with its hair painted on it (FACIAL_ACTING.md section 2b; cineFaceAct.js headPieces reads the mark). A note only,
      // nothing is drawn differently. (A piglin's snout and ears are its head's shape, not worn: a piglin keeps its
      // painted face and its head is never read as an acting face's.)
      for (const c of f.head.children) if (!bare.has(c) && !c.userData.hair) c.userData.worn = true;
    },
  });

  // what the figure was made of, for a film that dresses it again (cineFigureSurface.js surfaceFigure's skin, an acting
  // face's look from cineFaceAct.js): a note only, nothing is drawn differently
  fig.userData.kit = { skin, robe: o.robe ?? null, hair: o.hair ?? null, face: o.face ?? {}, ownFace: !!o.faceFn };
  if (fig.props.jaw) {
    const base = fig.face.set.bind(fig.face);
    const jaw = fig.props.jaw;
    const y0 = jaw.position.y;
    fig.face = {
      ...fig.face,
      set(e = {}) {
        base(e);
        jaw.position.y = y0 - clamp(e.mouthOpen ?? 0) * .1;
      },
    };
  }
  return fig;
}

// ------------------------------------------------------------------ costume pieces
// ------------------------------------------------------------------ what the shoulders wear, under the head
// (film/README.md, general guideline 8; the user, 2026-11-27: "You should never have a scarf like this because when
// people turn the head the scarf looks like something stuck in the neck and penetrate throught the head"). A block
// figure has no neck: its head is a box on a pivot 1 cm above the shoulder line, and its corners sweep a circle as it
// turns. Nothing fixed to the chest rises past the shoulder line into that space: a collar, a fur, an ermine or a cowl
// is a mantle whose top is 4 cm under the line (a nod of the faces' range takes the chin 4 cm down at the mantle's
// front), a cape hangs from 3.5 cm under it, and what stands up beside the head (a quiver's arrows) stands outside the
// circle. cineBodies.js neckClashes() sweeps a head through its turns and nods and names anything it passes through.
/** The height of the shoulders' top on a figure's chest (the chest bone is at the waist). */
const shoulderLine = f => { const To = f.spec.torso; return To.size[1] * (1 - (To.waist ?? .35)); };
/** A collar, a fur, an ermine or a cowl: a mantle on the shoulders, its top 4 cm under the shoulder line, a little
 *  wider than the torso and standing 6 cm proud of its front and back. Returns where it is, for what sits on it. */
function mantle(f, paint, { w, h = .14, d } = {}) {
  const [tw, , td] = f.spec.torso.size, top = shoulderLine(f) - .04, W = w ?? tw + .06, D = d ?? td + .12;
  part(f.chest, [W, h, D], [0, top - h / 2, 0], paint);
  return { top, bottom: top - h, front: -D / 2, w: W };
}

function cape(f, c, { w = .58, len = 1.15, ragged = true, trim = null, mark = null } = {}) {
  const g = new T.Group();
  // hung from 3.5 cm under the shoulder line (it was 17.5 cm above it, inside the back of the head); the hem stays where
  // it was, so the cape is shorter by what its top came down
  const top = shoulderLine(f) - .035; len -= .7 - top;
  g.position.set(0, top, .19);
  f.chest.add(g);
  part(g, [w, len, .05], [0, -len / 2, 0], {
    all: worn(c, 11),
    back: compose(worn(c, 12), trim && (g2 => { g2.r(0, 0, .08, 1, trim); g2.r(.92, 0, .08, 1, trim); g2.r(0, .92, 1, .08, trim); }), mark),
  });
  if (ragged) {
    for (let i = 0; i < 5; i++) {
      const l = .08 + hash(i, 4) * .22;
      part(g, [w / 5 - .01, l, .045], [-w / 2 + w / 10 + i * w / 5, -len - l / 2, 0], { all: shade(c, .84 + hash(i, 5) * .22) });
    }
  }
  f.props.cape = g;
  return g;
}

function cowl(f, c, { drips = 4, w = .62, trim = null } = {}) {
  const m = mantle(f, { all: worn(c, 13, .14), top: worn(c, 14, .14) }, { w: Math.min(w, f.spec.torso.size[0] + .1), h: .18 });
  for (let i = 0; i < drips; i++) {
    const l = .1 + hash(i, 6) * .18;
    const x = -m.w / 2 + .08 + i * (m.w - .16) / Math.max(1, drips - 1);
    part(f.chest, [.1, l, .06], [x, m.bottom + .02 - l / 2, m.front + .02], { all: trim && i % 2 ? trim : shade(c, .9 + hash(i, 7) * .2) });
  }
}

function pauldron(f, side, c, { k = 1, spikes = 0, gauntlet = false, trim = null } = {}) {
  const arm = side < 0 ? f.armL : f.armR;
  const fore = side < 0 ? f.foreL : f.foreR;
  const platePaint = trim ? compose(plates(c, [0, 1], 2), g => g.r(0, .82, 1, .18, trim)) : plates(c, [0, 1], 2);
  part(arm, [.33 * k, .17 * k, .35 * k], [side * .03, .03, 0], { all: platePaint, top: pixels(c, 4, 4, .15, 2) }, { metalness: .6, roughness: .42 });
  part(arm, [.31 * k, .12 * k, .33 * k], [side * .04, -.12 * k, 0], { all: plates(shade(c, .84), [0, 1], 1) }, { metalness: .55, roughness: .48 });
  for (let i = 0; i < spikes; i++) {
    part(arm, [.06, .22 * k, .06], [side * (.09 + .04 * k), .17 * k, -.12 + i * .12], { all: '#d0d4da', top: '#f0f2f6' }, { metalness: .78, roughness: .26 }, [0, 0, side * -.32]);
  }
  if (gauntlet) {
    part(fore, [.29, .36, .29], [0, -.16, 0], { all: plates(c, [0, 1], 3) }, { metalness: .6, roughness: .42 });
    part(fore, [.3, .08, .3], [0, -.38, 0], { all: shade(c, .68) }, { metalness: .55 });
  }
}

const bracers = (f, c, trim = null) => {
  for (const fore of [f.foreL, f.foreR]) {
    part(fore, [.26, .22, .26], [0, -.2, 0], {
      all: compose(worn(c, 14), g => {
        const b = trim ?? shade(c, 1.35);
        g.r(0, .14, 1, .12, b);
        g.r(0, .74, 1, .12, b);
      }),
    });
  }
};

function hood(H, c, edge, hh = .625) {
  const t = worn(c, 3, .12);
  part(H, [.58, .12, .58], [0, hh + .03, .02], { all: t });
  // the sides and the back end at the head's bottom: a hood that hangs below it is cut by the shoulders' mantle and
  // cape as the head turns (film/README.md, general guideline 8)
  for (const x of [-1, 1]) part(H, [.06, hh + .03, .58], [x * .29, (hh + .03) / 2, .02], { all: t });
  part(H, [.58, hh + .03, .06], [0, (hh + .03) / 2, .29], { all: t });
  part(H, [.515, .08, .06], [0, hh - .02, -.27], { all: t }); // wider than the head: at 0.5 its ends lay flush with the head's sides (check-film-outfits.mjs; BODY_ACTING.md limit 12)
  if (edge) {
    const e = edge.fur ? fur(edge.c) : edge.c;
    part(H, [.6, .07, .07], [0, hh + .03, -.27], { all: e });
    for (const x of [-1, 1]) part(H, [.07, hh, .07], [x * .29, hh / 2, -.27], { all: e });
  }
}

/**
 * How the kit's helmets sit on a face (set before a film builds its cast; FACE_STYLE's pattern). open: false is the
 * helmet as built (the bowl's rim and the gold brow band at the eyes from a low lens, the cheek guards 3 cm behind the
 * face's plane, in front of the near eye from 50 degrees round). open: true (FACIAL_ACTING.md, "Designing a face that
 * can act": a brim stops 1.5 px from the top of the face, the brows on bare skin; SWORD_FIGHT.md section 6: a helmet's
 * sides cut back so the wearer is not a blank box from the side): the bowl shortened to end above the brows, the band
 * on it, the cheek guards behind the eyes. Episode 1 of The Age of Broken Blocks wears it (build-critic round 01, 13-11).
 * (build-critic round 02, A2-04 and G01-05/Gcast-05: from 45 degrees the open galea's cheek guards, plates 20 cm deep in
 * the middle of the head's sides, read as a grey checked square over the cheek of the archer, Bram and every guard, and
 * from the side they were his face; its neck guard hung 15 cm under the bowl, floating at the nape) open: the cheek
 * guards hinged back to the rear of the sides, behind the ear's line (CHARACTER_SURFACE.md: pieces 6-12% of the part's
 * width proud, plain steel, no noise; FACIAL_ACTING.md: nothing between a three-quarter lens and the face): the front
 * 60% of each side is the face's and clear; the neck guard hangs from the bowl's back rim and flares back.
 */
/* jaw: true (with open; 2026-12-04, FACIAL_ACTING.md section 2b) the cheek guards run from the bowl down to the jaw, and
 * the neck guard is no wider than the head: a piece standing beside the face that ends between the brows and the jaw is
 * a step in the face's outline from the front and a three-quarter lens (cineFaceAct.js auditFaceClosed NOTCH; the open
 * guards ended at the eyes' line, the neck guard 1.5 cm outside each side at the eyes). */
export const HELMET_STYLE = { open: false, jaw: false };
function galeaHelmet(H, crest = '#a81e1e', metal = '#a4a8ae', hh = .625) {
  const open = HELMET_STYLE.open;
  part(H, open ? [.56, .17, .56] : [.56, .23, .56], [0, open ? hh - .005 : hh - .04, 0], { all: plates(metal, [0, 1], 2), top: pixels(metal, 6, 6, .12, 2) }, { metalness: .7, roughness: .35 });
  for (const x of [-1, 1]) {
    if (open && HELMET_STYLE.jaw) part(H, [.045, hh * .66 + .13, .16], [x * .2775, (hh * .66 + .13) / 2, .14], { all: shade(metal, .9) }, { metalness: .6, roughness: .4 });
    else if (open) part(H, [.045, .26, .16], [x * .2775, hh * .66, .14], { all: shade(metal, .9) }, { metalness: .6, roughness: .4 });
    else part(H, [.05, .36, .2], [x * .28, hh * .5, -.12], { all: pixels(metal, 2, 4, .14, 3) }, { metalness: .7, roughness: .35 });
  }
  part(H, [.62, .055, .11], [0, open ? hh * .9 : hh * .83, -.29], '#d4aa38', { metalness: .8, roughness: .3 });
  if (open) part(H, [HELMET_STYLE.jaw ? .496 : .56, .2, .05], [0, hh * .73, .27], shade(metal, .8), { metalness: .6, roughness: .4 }, [-.22, 0, 0]);
  else part(H, [.58, .14, .12], [0, hh * .5, .3], shade(metal, .75), { metalness: .7 }, [-.35, 0, 0]);
  if (crest) {
    part(H, [.07, .08, .38], [0, hh + .1, 0], '#d4aa38', { metalness: .8 });
    for (let i = 0; i < 7; i++) {
      part(H, [.1, .3 - Math.abs(i - 3) * .03, .08], [0, hh + .31 - Math.abs(i - 3) * .02, -.27 + i * .09], { all: pixels(crest, 2, 4, .2, i) });
    }
  }
}

function flatCap(H, c, band = '#e0b838', { hh = .625, gem = 0x2ee86a } = {}) {
  const g = new T.Group();
  g.position.y = hh;
  H.add(g);
  part(g, [.57, .2, .57], [0, .1, 0], {
    all: compose(pixels(c, 8, 3, .12, 3), g2 => {
      g2.r(0, .68, 1, .32, band);
      for (let x = 0; x < 1; x += .125) g2.r(x, .76, .06, .12, shade(band, .68));
    }),
    top: pixels(c, 8, 8, .1, 4),
  });
  if (gem) {
    part(g, [.15, .13, .04], [0, .12, -.3], band, { metalness: .82 });
    glowBox(g, [.07, .07, .02], [0, .12, -.32], gem, 1.3);
  }
  return g;
}

export function crown(H, y, { c = '#e4bc3c', gem = 0x2ee86a, w = .54, tall = 1 } = {}) {
  const g = new T.Group();
  g.position.set(0, y, 0);
  H.add(g);
  part(g, [w, .14, w], [0, .07, 0], {
    all: compose(pixels(c, 8, 2, .15, 4), g2 => {
      for (const x of [.15, .45, .75]) g2.r(x, .35, .1, .35, '#a81a1a');
    }),
  }, { metalness: .88, roughness: .26 });
  for (const [x, z] of [[-1, -1], [0, -1], [1, -1], [-1, 1], [1, 1], [-1, 0], [1, 0], [0, 1]]) {
    const hgt = .18 * tall * (x === 0 && z === -1 ? 1.5 : 1);
    part(g, [.09, hgt, .09], [x * (w / 2 - .045), .14 + hgt / 2, z * (w / 2 - .045)], c, { metalness: .88, roughness: .26 });
  }
  if (gem) glowBox(g, [.09, .09, .02], [0, .07, -w / 2 - .01], gem, 1.4);
  return g;
}

/**
 * The sooted laurel (episode 1, VIII.3: the crown that fell into the ash in clip 18, Aurelian's own, picked up by Mordrek
 * and set on Ilian's head): the emperor's crown (a ring of four bars with five points, clip 18's crownMesh) darkened with
 * soot, the gold still showing through at the rims and the tips, so it reads as a crown at a glance. `H` (a head) takes it
 * at height `y` (the head's top, as crown() sits); without `H` it is a loose group (carried in a hand, set down).
 * Sized in the head's own units: w .52 is Ilian's head (a head turns and bows with it).
 */
export function laurelCrown(H = null, y = .625, { soot = true, w = .52 } = {}) {
  const g = new T.Group(); g.name = 'laurel'; g.position.set(0, y, 0); if (H) H.add(g);
  const gold = '#d6a838', dark = soot ? '#7a5e1c' : gold, black = '#1b160e';
  const bar = seed => compose(pixels(dark, 8, 4, soot ? .28 : .1, seed), t => {
    if (!soot) return;
    for (let i = 0; i < 7; i++) t.r(Math.floor(hash(i, seed) * 8) / 8, Math.floor(hash(i, seed + 5) * 4) / 4, 1 / 8, 1 / 4, shade(gold, .78 + hash(i, seed + 9) * .4));
    for (let i = 0; i < 4; i++) t.r(Math.floor(hash(i, seed + 20) * 6) / 6, Math.floor(hash(i, seed + 30) * 4) / 4, 2 / 6, 1 / 4, black); // (soot over most of it)
    t.r(0, 0, 1, .22, shade(gold, .95));
  });
  const tip = seed => compose(pixels(dark, 4, 8, soot ? .25 : .1, seed), t => { if (soot) { t.r(0, 0, 1, .55, shade(gold, .95)); t.r(0, .55, 1, .45, dark); t.r(.1, .65, .4, .3, black); } });
  const look = { metalness: .7, roughness: .42 };
  const h = .12, th = .06, e = w / 2 - th / 2;
  part(g, [w, h, th], [0, h / 2, e], { all: bar(1) }, look); part(g, [w, h, th], [0, h / 2, -e], { all: bar(2) }, look);
  part(g, [th, h, w - 2 * th], [e, h / 2, 0], { all: bar(3) }, look); part(g, [th, h, w - 2 * th], [-e, h / 2, 0], { all: bar(4) }, look);
  for (const [x, z, k] of [[-1, -1, 1], [1, -1, 1], [-1, 1, 1], [1, 1, 1], [0, -1, 1.35]]) part(g, [.085, .2 * k, .085], [x * (w / 2 - .0375), h + .1 * k, z * (w / 2 - .0375)], { all: tip(5 + x + z) }, look);
  return g;
}

// ------------------------------------------------------------------ weapons & props
export function redstoneCrossbow(hand, fiery = false) {
  const g = new T.Group();
  g.userData.hold = 'level'; // carried pointing ahead, a little down (ironFigure.js carryHeld)
  hand.add(g);
  const wood = fiery ? '#5a1612' : '#583218';
  const metal = fiery ? '#3a3e44' : '#787e84';
  part(g, [.085, .11, .84], [0, 0, -.26], { all: pixels(wood, 2, 8, .16, 3) });
  part(g, [.88, .075, .09], [0, .02, -.54], { all: pixels(metal, 8, 1, .14, 4) }, { metalness: .6 });
  part(g, [.02, .02, .54], [0, .055, -.36], '#e0d8c8');
  part(g, [.055, .05, .5], [0, .085, -.4], '#b8bcc2', { metalness: .75 });
  for (const s of [-1, 1]) {
    part(g, [.07, .1, .1], [s * .4, .02, -.54], metal, { metalness: .7 });
    part(g, [.012, .012, .32], [s * .21, .05, -.42], '#e0d8c8', null, [0, s * .55, 0]);
  }
  if (fiery) {
    for (const [x, z] of [[-.32, -.54], [-.15, -.54], [.15, -.54], [.32, -.54], [0, -.08], [0, -.32], [0, -.64]]) {
      glowBox(g, [.08, .08, .08], [x, .035, z], 0xff3b14, 3.2);
    }
    const l = new T.PointLight(0xff4a18, 3.2, 4.5, 2);
    l.position.set(0, .12, -.45);
    g.add(l);
    g.userData.light = l;
  }
  return g;
}

// Weapons: forged, not sticks (film/guides/WAR_ANIMATION.md, "Weapons"). Every blade has a wrapped grip, a pommel, a
// flared crossguard, a bright bevelled edge either side of a darker fuller, and a point; every spear an ash shaft with
// iron bands, a socket and collar, and a leaf-shaped head with a raised midrib. Bright, polished metal (low roughness,
// high metalness) catches the firelight in a battle; the shapes read at a glance even small in a wide shot.
const STEEL = { metalness: .93, roughness: .14 }, EDGE = { metalness: .97, roughness: .06 }, GILT = { metalness: .88, roughness: .22 };
const wrapped = (c, band) => g => { g.r(0, 0, 1, 1, c); for (let y = .05; y < 1; y += .2) g.r(0, y, 1, .09, band); };
export function spear(hand, len = 2.3, tipC = '#c8ccd2') {
  const g = new T.Group();
  g.userData.hold = 'upright'; // carried standing in the fist (ironFigure.js carryHeld)
  hand.add(g);
  const top = len * .8;
  part(g, [.055, len, .055], [0, len * .3, 0], { all: pixels('#7a5232', 2, 24, .12, 2) });           // ash shaft, grain
  for (const y of [-len * .18, len * .12, top - .2]) part(g, [.07, .05, .07], [0, y, 0], '#3a3e44', STEEL); // iron bands
  part(g, [.065, .1, .065], [0, -len * .2 + .01, 0], '#5a5e64', STEEL);                                 // butt cap
  part(g, [.08, .16, .08], [0, top - .04, 0], '#6a6e74', STEEL);                                        // socket
  part(g, [.11, .045, .11], [0, top + .05, 0], '#d4aa38', GILT);                                        // collar
  // the leaf-shaped head: widest a third of the way up, a raised midrib, bright bevels, a point
  const hy = top + .08;
  part(g, [.03, .1, .1], [0, hy + .05, 0], tipC, STEEL);
  part(g, [.03, .14, .15], [0, hy + .17, 0], tipC, STEEL);
  part(g, [.03, .12, .11], [0, hy + .3, 0], tipC, STEEL);
  part(g, [.03, .08, .06], [0, hy + .4, 0], tipC, STEEL);
  part(g, [.022, .06, .025], [0, hy + .47, 0], shade(tipC, 1.2), EDGE);
  part(g, [.045, .54, .03], [0, hy + .16, 0], shade(tipC, .75), STEEL);                                 // midrib, down into the socket
  for (const s of [-1, 1]) part(g, [.034, .12, .02], [0, hy + .17, s * .07], shade(tipC, 1.25), EDGE); // bevels
  return g;
}

export function sword(hand, c = '#c8ccd0', len = .88, guardC = '#c8a038') {
  const g = new T.Group();
  hand.add(g);
  part(g, [.06, .22, .066], [0, -.02, 0], { all: wrapped('#2e1c10', '#6a4426') });                    // wrapped grip
  part(g, [.09, .07, .09], [0, -.155, 0], guardC, GILT);                                               // pommel
  part(g, [.05, .05, .02], [0, -.155, -.05], '#b8262a', { metalness: .3, roughness: .2 });             // pommel stone
  part(g, [.32, .05, .09], [0, .11, 0], guardC, GILT);                                                 // crossguard
  for (const s of [-1, 1]) part(g, [.05, .1, .1], [s * .16, .13, 0], guardC, GILT);                    // flared quillons
  part(g, [.07, .08, .11], [0, .15, 0], shade(guardC, .8), GILT);                                      // ricasso block
  const b0 = .13, bl = Math.max(.3, len - .06); // the blade runs down into the guard
  part(g, [.036, bl, .11], [0, b0 + bl / 2, 0], c, STEEL);                                             // blade
  part(g, [.042, bl * .78, .028], [0, b0 + bl * .4, 0], shade(c, .62), STEEL);                         // fuller
  for (const s of [-1, 1]) part(g, [.024, bl, .022], [0, b0 + bl / 2, s * .055], shade(c, 1.3), EDGE); // bright edges
  part(g, [.032, .08, .07], [0, b0 + bl + .04, 0], c, STEEL);                                          // the point
  part(g, [.026, .06, .03], [0, b0 + bl + .1, 0], shade(c, 1.25), EDGE);
  const pommelGrip = new T.Object3D(); pommelGrip.name = 'PommelGrip'; pommelGrip.position.set(0, -.14, 0); g.add(pommelGrip);
  g.userData.pommelGrip = pommelGrip;
  return g;
}

export function dagger(hand, bladeC = '#5ac8c0') {
  const g = new T.Group();
  hand.add(g);
  part(g, [.045, .16, .05], [0, -.02, 0], '#1e1a18');
  part(g, [.16, .04, .06], [0, .07, 0], '#6a6e74', { metalness: .7 });
  part(g, [.04, .42, .08], [0, .28, 0], bladeC, { metalness: .75, roughness: .25 });
  glowBox(g, [.045, .12, .02], [0, .42, -.045], 0x3ee8d8, 1.4);
  return g;
}

export function axe(hand, c = '#8e9296', big = 1, double = false) {
  const g = new T.Group();
  hand.add(g);
  part(g, [.065, 1.24 * big, .065], [0, .38 * big, 0], { all: pixels('#4a2c18', 1, 12, .15, 3) });
  part(g, [.055, .44 * big, .36 * big], [0, .88 * big, -.17 * big], { all: pixels(c, 4, 4, .14, 4) }, { metalness: .78, roughness: .32 });
  if (double) {
    part(g, [.055, .44 * big, .36 * big], [0, .88 * big, .17 * big], { all: pixels(c, 4, 4, .14, 5) }, { metalness: .78, roughness: .32 });
  }
  return g;
}

export function bow(hand, wood = '#4a2c14', frost = false) {
  const g = new T.Group();
  hand.add(g);
  for (let i = -3; i <= 3; i++) {
    part(g, [.05, .21, .05], [0, i * .18, Math.abs(i) * Math.abs(i) * .013], wood, null, [i * .08, 0, 0]);
  }
  part(g, [.012, 1.16, .012], [0, 0, .12], frost ? '#b8e8ff' : '#d8d0b8');
  if (frost) {
    glowBox(g, [.06, .08, .06], [0, .54, .1], 0x6ad0ff, 1.6);
    glowBox(g, [.06, .08, .06], [0, -.54, .1], 0x6ad0ff, 1.6);
  }
  return g;
}

export function trident(hand) {
  const g = new T.Group();
  g.userData.hold = 'upright'; // carried standing in the fist (ironFigure.js carryHeld)
  hand.add(g);
  part(g, [.05, 2.0, .05], [0, .62, 0], '#266a68', { metalness: .6 });
  for (const x of [-.1, 0, .1]) part(g, [.04, .3, .04], [x, 1.7, 0], '#64d0be', { metalness: .7 });
  part(g, [.28, .045, .045], [0, 1.56, 0], '#266a68');
  return g;
}

export function staff(hand, gem = 0x2ee86a, c = '#d8b038') {
  const g = new T.Group();
  g.userData.hold = 'upright'; // carried standing in the fist (ironFigure.js carryHeld)
  hand.add(g);
  part(g, [.065, 1.9, .065], [0, .58, 0], { all: pixels(c, 1, 16, .15, 2) }, { metalness: .65 });
  part(g, [.16, .16, .16], [0, 1.56, 0], c, { metalness: .8 });
  glowBox(g, [.12, .12, .12], [0, 1.7, 0], gem, 1.6);
  return g;
}

export function sceptre(hand, gem = 0x2ee86a) {
  const g = new T.Group();
  g.userData.hold = 'upright'; // carried standing in the fist (ironFigure.js carryHeld)
  hand.add(g);
  part(g, [.05, .8, .05], [0, .28, 0], '#e0b838', { metalness: .86, roughness: .28 });
  part(g, [.14, .06, .14], [0, .66, 0], '#e0b838', { metalness: .86 });
  glowBox(g, [.13, .13, .13], [0, .75, 0], gem, 1.6);
  return g;
}

export function potion(hand, c = 0xc04ae8) {
  const g = new T.Group();
  hand.add(g);
  glowBox(g, [.13, .13, .13], [0, .01, 0], c, 1.5);
  part(g, [.14, .03, .14], [0, .085, 0], '#c8d6e4', { roughness: .15 });
  part(g, [.07, .07, .07], [0, .13, 0], '#6a4a2a');
  return g;
}

export function lantern(hand) {
  const g = new T.Group();
  g.userData.hold = 'upright'; // carried standing in the fist (ironFigure.js carryHeld)
  hand.add(g);
  part(g, [.05, .7, .05], [0, .2, 0], '#4a2c18');
  part(g, [.16, .04, .16], [0, .58, 0], '#3a3e44', { metalness: .7 });
  glowBox(g, [.12, .16, .12], [0, .66, 0], 0xffaa44, 2.8);
  part(g, [.18, .05, .18], [0, .76, 0], '#3a3e44', { metalness: .7 });
  const l = new T.PointLight(0xffa444, 3.2, 6, 2);
  l.position.set(0, .68, 0);
  g.add(l);
  return g;
}

export function scroll(hand) {
  const g = new T.Group();
  hand.add(g);
  part(g, [.34, .07, .07], [0, .02, -.06], '#e8dcc0');
  for (const x of [-.18, .18]) part(g, [.04, .09, .09], [x, .02, -.06], '#a88038', { metalness: .7 });
  return g;
}

export function cup(hand, c = '#d8b040') {
  const g = new T.Group();
  hand.add(g);
  part(g, [.1, .13, .1], [0, .02, -.04], c, { metalness: .6, roughness: .35 });
  part(g, [.08, .02, .08], [0, .085, -.04], '#3a1a10');
  return g;
}

export function broom(hand) {
  const g = new T.Group();
  hand.add(g);
  part(g, [.05, 1.4, .05], [0, -.3, 0], '#6a4a2c');
  part(g, [.4, .22, .12], [0, -1.05, 0], '#b89a4a');
  return g;
}

export function torch(hand) {
  const g = new T.Group();
  g.userData.hold = 'upright'; // carried standing in the fist (ironFigure.js carryHeld)
  hand.add(g);
  part(g, [.06, .7, .06], [0, .2, 0], '#4a2c18');
  glowBox(g, [.12, .16, .12], [0, .6, 0], 0xffa040, 3);
  const l = new T.PointLight(0xff9a40, 4, 8, 2);
  l.position.set(0, .7, 0);
  g.add(l);
  g.userData.light = l;
  return g;
}

function nightcap(H, hh = .625) {
  // (build-critic round 02, N-20) Florin's nightcap painted as his nightshirt is (CHARACTER_SURFACE.md mosaic): a blue
  // band round the head, the striped linen of the cap over it and in its floppy tip, a pale tassel; the shapes as before
  const g = new T.Group();
  H.add(g);
  const striped = (cols, rows, seed) => mosaic('#e9e1cf', cols, rows, { kind: 'cloth', seed, over: p => { for (let x = 1; x < cols; x += 3) p.r(x / cols, 0, 1 / cols, 1, '#6f86b4'); } });
  part(g, [.54, .14, .54], [0, hh + .04, 0], { sides: mosaic('#4f6798', 9, 2, { kind: 'cloth', seed: 11 }), top: striped(9, 9, 12), bottom: '#4f6798' });
  part(g, [.16, .32, .16], [.12, hh + .2, .14], { sides: striped(3, 5, 13), top: '#e9e1cf', bottom: '#e9e1cf' }, null, [.5, 0, -.6]);
  part(g, [.1, .1, .1], [.26, hh + .34, .27], { all: mosaic('#f4ecd8', 2, 2, { kind: 'cloth', seed: 14 }) });
  return g;
}

export function hammer(hand) {
  const g = new T.Group();
  hand.add(g);
  part(g, [.06, 1.05, .06], [0, .32, 0], '#4a2c18');
  part(g, [.22, .22, .4], [0, .86, 0], { all: plates('#6a6e76', [0, 1], 2) }, { metalness: .75, roughness: .35 });
  return g;
}

export function shield(arm, c = '#8a1a1a', emblem = '#e0b838', [w, h] = [.62, .94]) {
  const g = new T.Group();
  arm.add(g);
  g.position.set(0, -.32, -.16);
  part(g, [w, h, .07], [0, 0, 0], {
    all: shade(c, .5),
    back: compose(pixels(c, 8, 12, .12, 3), g2 => {
      for (const [x, y, ww, hh2] of [[0, 0, 1, .06], [0, .94, 1, .06], [0, 0, .07, 1], [.93, 0, .07, 1]]) {
        g2.r(x, y, ww, hh2, emblem);
      }
      g2.r(.38, .38, .24, .24, '#b0b4ba');
      g2.r(.42, .12, .16, .2, emblem);
      g2.r(.42, .68, .16, .2, emblem);
      g2.r(.12, .44, .2, .12, emblem);
      g2.r(.68, .44, .2, .12, emblem);
    }),
  }, { roughness: .65 });
  return g;
}

const quiver = (f, feather = '#e8e0d0') => {
  // slung across the back, tilted 0.35 rad to the right shoulder blade: its mouth 8.5 cm under the shoulder line at
  // x 0.45, outside the circle the head's corners sweep (0.354 m bare, 0.45 m in a hood), and the fletchings standing
  // above the mouth along the quiver's line, further out still
  const top = shoulderLine(f) - .085, ax = Math.sin(.35), ay = Math.cos(.35);
  part(f.chest, [.16, .5, .14], [.45 - .25 * ax, top - .25 * ay, .22], { all: pixels('#4a2c18', 2, 6, .15, 3) }, null, [0, 0, -.35]);
  for (let i = 0; i < 3; i++) part(f.chest, [.03, .14, .03], [.405 + i * .035 + .07 * ax, top + .07 * ay, .22], feather, null, [0, 0, -.35]);
};

// ==================================================================
// 1. THE HALLOWED CITADEL — SOVEREIGN SCEPTER OF ZHOU (ROMAN COURT)
// ==================================================================
const ermine = g => {
  pixels('#eee8dc', 10, 3, .05, 3)(g);
  for (let i = 0; i < 6; i++) g.r(hash(i, 2) * .9, hash(i, 3) * .6, .05, .3, '#181414');
};

export function emperor() {
  const ivory = '#ece6d8';
  const purp = '#5a1648';
  return person({
    name: 'emperor',
    skin: SKIN.light,
    robe: ivory,
    front: compose(
      worn(ivory, 2, .05),
      robeEdge('#e0b838'),
      g => {
        // Diagonal Roman purple-and-gold toga sash
        for (let i = 0; i < 12; i++) {
          const u = i / 11;
          g.r(.08 + u * .72, u * .65, .24, .09, purp);
          g.r(.08 + u * .72, u * .65 + .07, .24, .02, '#e0b838');
        }
        g.r(0, .62, 1, .08, '#9a1818');
      }
    ),
    skirt: [ivory, .3, compose(worn(ivory, 8, .05), g => { g.r(.38, 0, .24, 1, '#9a1818'); g.r(0, .88, 1, .12, '#e0b838'); })],
    legs: '#7a1414',
    boot: '#5a3820',
    sleeve: ivory,
    cuff: '#e0b838',
    hair: '#684830',
    face: { iris: '#3a7a4a', brow: '#4a3220', hair: ['#684830', 2], wrinkles: true },
    extras: f => {
      f.props.crown = crown(f.head, .625, { tall: 1.35, gem: 0x2ee86a });
      // Roman laurel gold-leaf side accents
      for (const s of [-1, 1]) part(f.head, [.05, .14, .42], [s * .27, .66, 0], '#e0b838', { metalness: .85 });
      const em = mantle(f, { all: ermine, top: ermine }, { h: .16 });
      part(f.chest, [.14, .14, .06], [-.2, em.top - .09, em.front + .02], '#e0b838', { metalness: .85 });
      glowBox(f.chest, [.07, .07, .02], [-.2, em.top - .09, em.front - .01], 0x2ee86a, 1.3);
      cape(f, '#7a1228', { len: 1.35, ragged: false, trim: '#e0b838' });
      f.props.sceptre = sceptre(f.handR, 0x2ee86a);
      f.props.sceptre.rotation.x = -Math.PI / 2;
      f.props.cup = cup(f.handL, '#f2ead8');
      f.props.cup.visible = false;
    },
  });
}

// B-16/B-17 (2026-12-04, S/clips/NOTES.md B-16-B-18): the Old Emperor (宣王), Young Aurelian's father, who made the
// Beacon Oath and ruled well for decades: the emperor of chapter I (clips 1-4). Wise, just, respected and loved; a kind
// sternness. His son's regalia (the laurel passes from father to son: the same crown, sceptre, toga, sash, ermine and
// cape), his son's skin and green eyes (the family likeness), and the years: silver hair, a silver beard, iron-grey brows,
// a lined face. His face is designed after every other and apart from them (brokenDressGemini4.js LATE_SETUPS), so no
// face made before it changes; the son's figure (`emperor`) is as it was.
export function oldEmperor() {
  const ivory = '#ece6d8';
  const purp = '#5a1648';
  return person({
    name: 'oldEmperor',
    skin: SKIN.light,
    robe: ivory,
    front: compose(
      worn(ivory, 2, .05),
      robeEdge('#e0b838'),
      g => {
        for (let i = 0; i < 12; i++) {
          const u = i / 11;
          g.r(.08 + u * .72, u * .65, .24, .09, purp);
          g.r(.08 + u * .72, u * .65 + .07, .24, .02, '#e0b838');
        }
        g.r(0, .62, 1, .08, '#9a1818');
      }
    ),
    skirt: [ivory, .3, compose(worn(ivory, 8, .05), g => { g.r(.38, 0, .24, 1, '#9a1818'); g.r(0, .88, 1, .12, '#e0b838'); })],
    legs: '#7a1414',
    boot: '#5a3820',
    sleeve: ivory,
    cuff: '#e0b838',
    hair: '#c4c2bd',
    face: { iris: '#3a7a4a', brow: '#77726b', beard: '#cdcac4', hair: ['#c4c2bd', 2], wrinkles: true },
    extras: f => {
      f.props.crown = crown(f.head, .625, { tall: 1.35, gem: 0x2ee86a });
      for (const s of [-1, 1]) part(f.head, [.05, .14, .42], [s * .27, .66, 0], '#e0b838', { metalness: .85 });
      const em = mantle(f, { all: ermine, top: ermine }, { h: .16 });
      part(f.chest, [.14, .14, .06], [-.2, em.top - .09, em.front + .02], '#e0b838', { metalness: .85 });
      glowBox(f.chest, [.07, .07, .02], [-.2, em.top - .09, em.front - .01], 0x2ee86a, 1.3);
      cape(f, '#7a1228', { len: 1.35, ragged: false, trim: '#e0b838' });
      f.props.sceptre = sceptre(f.handR, 0x2ee86a);
      f.props.sceptre.rotation.x = -Math.PI / 2;
      f.props.cup = cup(f.handL, '#f2ead8');
      f.props.cup.visible = false;
    },
  });
}

/**
 * A floor-length robe walks with a short step (the user, 2026-12-04: the leg "walks out of the dress and simply
 * penetrated" it; and the first fix "shake left and right too much, walking like a penguin"): Selene's bell skirt gives
 * the legs room for a .3 stride, and there is no hip roll or extra sway. The cast page's Walk uses it through
 * fig.userData.castPose; a film may use it for any long-robed figure.
 */
export function robeWalk(fig, q = {}) {
  if (!((q.stride ?? 0) > 0)) return poseFigure(fig, q);
  return poseFigure(fig, { ...q, stride: Math.min(.3, q.stride) });
}

/**
 * A bell (hoop) skirt: `tiers` boxes from the waist (`top`) to the hem, on a rounded (quadratic) profile, widening from
 * topW/topD at the waist to botW/botD at the hem. The sides take `paint`, the bottom tier `hemPaint`; the exposed ledges
 * take `edge`, the top `topPaint` and the underside `bottom`. The legs have room inside it for a short step (robeWalk);
 * the shape is the reference picture's hoop skirt, blocky as the kit is.
 */
export function bellSkirt(f, { top = .14, len = .78, tiers = 9, topW, botW, topD, botD, paint, hemPaint = paint, topPaint, edge, bottom }) {
  const g = new T.Group(); g.name = 'bellSkirt'; f.hips.add(g);
  const h = len / tiers;
  let yTop = top;
  for (let i = 0; i < tiers; i++) {
    const u = (i + 1) / tiers, w = topW + (botW - topW) * u * u, d = topD + (botD - topD) * u * u;
    part(g, [w, h, d], [0, yTop - h / 2, 0], { sides: i === tiers - 1 ? hemPaint : paint, top: i === 0 ? topPaint : edge, bottom });
    yTop -= h;
  }
  return g;
}

/**
 * Selene (2026-12-04): the new design the user chose — silver hair, blue-violet eyes, pale skin with warm cheeks, a pale
 * blue robe over a cream inner robe with gold trim, a gold sash, a small blue-gemmed tiara, violet shoes, and a wide
 * bell skirt (bellSkirt) that gives the legs room for a short step. It replaces the old plum-gowned, black-haired
 * Selene; the other characters' faces and the old named consort face are unchanged (the new face is the late `selene`
 * face, brokenDressGemini4.js LATE_SETUPS, FACIAL_ACTING.md "Every face its own").
 */
export function consort() {
  const skin = '#d5b4ac', silver = '#e6e2ee', blue = '#a8cbe2', cream = '#efe7d4', gold = '#e6c24a', deep = '#5f86bd';
  // her skirt's and legs' cloth, one pattern: the robe's blue, its cream panel and gold edges, the two blue bands edged
  // in gold above the hem and the gold corners of the hem
  const cloth = compose(
    worn(blue, 8, .05),
    robeEdge(gold, cream),
    g => {
      g.r(.34, .64, .32, .03, gold); g.r(.34, .67, .32, .075, deep); g.r(.34, .745, .32, .03, gold);
      g.r(.34, .79, .32, .03, gold); g.r(.34, .82, .32, .06, deep); g.r(.34, .88, .32, .03, gold);
      for (const x of [0, .85]) g.r(x, .90, .15, .07, gold);
    });
  // the bell skirt's cloth: the robe's blue and its cream panel with gold edges (the reference picture's wide hoop
  // skirt); the bottom tier alone carries the blue/gold hem band, so the upper tiers read as one rounded bell
  const bellCloth = compose(
    worn(blue, 9, .05),
    g => {
      g.r(.34, 0, .32, 1, cream);
      for (const x of [.28, .66]) g.r(x, 0, .06, 1, gold);
    });
  const hemCloth = compose(bellCloth, g => {
    g.r(0, .90, 1, .10, gold);
    g.r(.34, .82, .32, .03, gold); g.r(.34, .85, .32, .05, deep); g.r(.34, .90, .32, .03, gold);
  });
  const fig = person({
    name: 'consort',
    skin,
    robe: blue,
    front: compose(
      worn(blue, 2, .05),
      robeEdge(gold, cream),
      g => {
        // the gold V of the collar and the silver beads at the throat (y 0 is the neckline)
        for (let i = 0; i < 9; i++) { const u = i / 8; g.r(.34 + u * .14, .02 + u * .17, .025, .035, gold); g.r(.66 - u * .14, .02 + u * .17, .025, .035, gold); }
        for (let i = 0; i < 7; i++) g.r(.41 + i * .028, .095, .018, .026, '#f2f0f8');
        // the rank badge: two blue bands edged in gold on the cream panel
        g.r(.34, .17, .32, .03, gold); g.r(.34, .20, .32, .075, deep); g.r(.34, .275, .32, .03, gold);
        g.r(.34, .39, .32, .03, gold); g.r(.34, .42, .32, .075, deep); g.r(.34, .495, .32, .03, gold);
        // the wide gold sash at the waist
        g.r(0, .84, 1, .125, gold); g.r(0, .865, 1, .025, '#b8932c');
      }),
    skirt: false,
    // the robe's cloth runs down the legs and over the feet, leaving only a dark sole (the user, 2026-12-04: "leg color
    // needs to be the same as the cloth color and pattern")
    legs: cloth, bootBand: 0,
    footPaint: cloth, footTop: cloth, sole: '#3b2f63',
    boot: '#3b2f63',
    hair: silver,
    sleeve: g => {
      worn(blue, 6, .05)(g);
      // a white band and gold edge where the wide sleeve ends, and the bare forearm below it
      g.r(0, .52, 1, .045, '#f2f0f8'); g.r(0, .565, 1, .035, gold);
      g.r(0, .60, 1, .40, skin);
    },
    wide: .46,
    nose: [.1, .2, .1],
    face: { iris: '#4a4ac0', brow: '#3a3440', split: true, thin: true, lashes: true, lip: '#a83a4a', hair: [silver, 2] },
    extras: f => {
      // the bell skirt: a wide, rounded hoop skirt (the reference picture's), with room for a short step
      bellSkirt(f, {
        topW: .46, botW: .96, topD: .38, botD: .78,
        paint: bellCloth, hemPaint: hemCloth, topPaint: blue, edge: shade(blue, .82), bottom: shade(blue, .5),
      });
      // silver hair falling down her back from under the head's painted hair (dressFigure paints the head's own box)
      f.props.hair = part(f.chest, [.44, .7, .05], [0, .1, .18], silver);
      // a small gold tiara with blue gems, worn above the brow (FACIAL_ACTING.md: a thing worn may stand off the head)
      const t = new T.Group(); t.position.y = .625; f.head.add(t);
      // a thin circlet round the crown, not a slab across it: four bars, and five points at the front with blue gems
      for (const [w, d, x, z] of [[.54, .03, 0, -.25], [.54, .03, 0, .25], [.03, .54, -.25, 0], [.03, .54, .25, 0]]) part(t, [w, .035, d], [x, .01, z], gold, { metalness: .85 });
      for (const [x, h] of [[-.2, .05], [-.1, .08], [0, .11], [.1, .08], [.2, .05]]) {
        part(t, [.04, h, .04], [x, .03 + h / 2, -.25], gold, { metalness: .85 });
        glowBox(t, [.026, .036, .02], [x, .03 + h * .55, -.275], 0x3a6ad0, 1.15);
      }
    },
  });
  // the cast page's Walk: a short step inside the bell skirt, with no hip roll, so the legs never penetrate the dress
  fig.userData.castPose = q => robeWalk(fig, q);
  return fig;
}

export function vesper() {
  const ind = '#1e2038';
  return person({
    name: 'vesper',
    hair: '#2a1c14', // hair like Steve's (CHARACTER_DESIGN.md, "Hair")
    skin: SKIN.pale,
    robe: ind,
    front: compose(worn(ind, 2, .08), robeEdge('#9aa2b8', '#101220'), belt('#121420', '#9aa2b8', .64)),
    skirt: [ind, .3, compose(worn(ind, 8, .08), robeEdge('#9aa2b8', '#101220'))],
    legs: '#141628',
    sleeve: ind,
    cuff: '#9aa2b8',
    wide: .46,
    face: { iris: '#7aa0b8', brow: '#2a2a36', thin: true, goatee: '#2a2a36' },
    extras: f => {
      flatCap(f.head, '#16182c', '#9aa2b8', { gem: 0x6ac8ff });
      // Gold monocle
      const m = new T.Group(); m.name = 'monocle';
      m.position.set(.13, .625 * .55, -.26);
      f.head.add(m);
      for (const [x, y, w, h] of [[0, .06, .13, .02], [0, -.06, .13, .02], [-.06, 0, .02, .13], [.06, 0, .02, .13]]) {
        part(m, [w, h, .02], [x, y, 0], '#e8c050', { metalness: .9 });
      }
      part(m, [.012, .28, .012], [.07, -.18, 0], '#e8c050', { metalness: .9 });
      f.props.scroll = scroll(f.handR);
    },
  });
}

export function citadelGuard(i = 0, arms = 'spear', o = {}) {
  const red = '#8e1a1a';
  const iron = '#a4a8ae';
  return person({
    name: o.name ?? `praetorian${i}`,
    skin: [SKIN.villager, SKIN.light, SKIN.dark][i % 3],
    robe: red,
    front: compose(worn(red, 2), plates(iron, [.02, .58], 5), g => g.r(.44, .02, .12, .56, shade(iron, .72)), belt('#4a2c1a', '#e0b838', .62)),
    side: compose(worn(red, 5), plates(iron, [.02, .58], 5)),
    skirt: [red, .44, compose(worn(red, 8), g => {
      for (let x = 0; x < 1; x += .125) {
        g.r(x + .01, .08, .1, .92, '#5a3420');
        g.r(x + .01, .82, .1, .12, '#d4aa38');
      }
    })],
    legs: '#4a2c1a',
    boot: '#2a1a10',
    sleeve: red,
    tall: o.tall ?? 1,
    face: { iris: '#2e7a3a', brow: o.beard ? '#9a948a' : '#2a1a12', beard: o.beard, scar: o.scar, wrinkles: !!o.beard },
    extras: f => {
      f.props.helmet = new T.Group();
      f.head.add(f.props.helmet);
      galeaHelmet(f.props.helmet, o.crest ?? '#b41e1e', iron);
      pauldron(f, -1, iron, { trim: '#d4aa38' });
      pauldron(f, 1, iron, { trim: '#d4aa38' });
      bracers(f, '#5a3420', '#d4aa38');
      if (o.cape) cape(f, o.cape, { trim: '#d4aa38', ragged: false });
      if (arms === 'spear') {
        f.props.spear = spear(f.handR);
        f.props.shield = shield(f.foreL);
      } else {
        f.props.sword = sword(f.handR);
        f.props.sword.rotation.x = -Math.PI / 2;
        f.props.shield = shield(f.foreL);
      }
    },
  });
}

export const bram = () => citadelGuard(0, 'sword', { name: 'bram', beard: '#c8c2b8', scar: true, tall: 1.06, cape: '#7c1212', crest: '#d42020' });

export function pell() {
  const lea = '#6a4a2c';
  return person({
    name: 'pell',
    // an old man's grey (CHARACTER_DESIGN.md, "Hair"): cool, so it stands off his warm old skin; the warm cream it
    // was (#d6d2ca) read as a bald head (build-critic round 01, cast-04)
    hair: '#d8dbde',
    skin: SKIN.old,
    robe: '#564230',
    front: compose(worn('#564230', 2), plates(lea, [.05, .52], 3), strap('#3a2416'), belt()),
    skirt: ['#4a3826', .3],
    legs: '#4a3826',
    sleeve: '#564230',
    face: { iris: '#4a6a8a', brow: '#dfe2e5', beard: '#e4e6e8', wrinkles: true, scar: true },
    extras: f => {
      cape(f, '#48382a', { len: 1 });
      bracers(f, lea);
      f.props.lantern = lantern(f.handR);
      f.props.broom = broom(f.handR);
      f.props.broom.visible = false;
      f.props.torch = torch(f.handR);
      f.props.torch.rotation.x = -.4;
      f.props.torch.visible = false;
    },
  });
}

export function herald() {
  return person({
    name: 'herald',
    hair: '#5a3a22', // hair like Steve's (CHARACTER_DESIGN.md, "Hair")
    skin: SKIN.villager,
    robe: '#8a1a1a',
    front: compose(worn('#8a1a1a', 2), robeEdge('#d8b040', '#e8dcc0'), belt()),
    skirt: ['#8a1a1a', .3],
    face: { iris: '#2e8a3a', brow: '#2a1a10' },
    extras: f => {
      flatCap(f.head, '#8a1a1a', '#d8b040', { gem: false });
      part(f.head, [.05, .34, .05], [.18, .82, .1], '#e8e0d0', null, [-.3, 0, -.3]);
    },
  });
}

export function jester() {
  return person({
    name: 'jester',
    skin: SKIN.light,
    robe: '#c09a20',
    front: compose(worn('#c09a20', 2), g => {
      g.r(.5, 0, .5, 1, '#8a1a1a');
      for (let i = 0; i < 4; i++) g.r(.42, .1 + i * .22, .16, .1, '#2a2a6a');
    }),
    skirt: false,
    legs: '#8a1a1a',
    sleeve: '#2a2a6a',
    face: { iris: '#3c5a7a', brow: '#6a4024' },
    extras: f => {
      part(f.head, [.54, .12, .54], [0, .66, 0], '#8a1a1a');
      for (const s of [-1, 1]) {
        part(f.head, [.12, .4, .12], [s * .26, .82, 0], s < 0 ? '#c09a20' : '#2a2a6a', null, [0, 0, s * -.9]);
        part(f.head, [.1, .1, .1], [s * .46, .92, 0], '#d8b040', { metalness: .7 });
      }
    },
  });
}

export function maren() {
  const navy = '#1a2460', trim = '#b0b8d0';
  // a plain bell for the queen: one navy cloth, one narrow silver hem (as her circlet), no cream panel or gold bands
  const plain = worn(navy, 9, .05), hem = compose(plain, g => g.r(0, .92, 1, .08, trim));
  const fig = person({
    name: 'maren',
    skin: '#cfa894',
    robe: '#1e2a6a',
    // a plain front: one navy cloth and one simple silver-buckled belt (the bell below carries the single silver hem)
    front: compose(worn('#1e2a6a', 2, .05), belt('#1a2460', '#b0b8d0', .62)),
    skirt: false,
    legs: navy,
    boot: '#141c4a',
    hair: '#5a3418',
    wide: .48,
    nose: [.1, .2, .1],
    sleeve: '#1e2a6a',
    cuff: '#b0b8d0',
    face: { iris: '#4a6a9a', brow: '#4a2a12', split: true, thin: true, lashes: true, hair: ['#5a3418', 2] },
    extras: f => {
      // the same bell shape as Selene's, but plain: a single navy cloth and one silver hem, no panels or bands
      bellSkirt(f, {
        topW: .48, botW: 1.0, topD: .40, botD: .80,
        paint: plain, hemPaint: hem, topPaint: '#1e2a6a', edge: shade(navy, .88), bottom: shade(navy, .5),
      });
      // her hair painted on the one head, down both sides of her face to the jaw (as Selene's), and down her back
      f.props.hair = part(f.chest, [.44, .5, .05], [0, .2, .18], '#5a3418');
      crown(f.head, .625, { c: '#b0b8c8', gem: 0x5a8ad8, w: .5, tall: .7 });
    },
  });
  fig.userData.castPose = q => robeWalk(fig, q);
  return fig;
}

/** Crown Prince Ilian — Queen Maren's rightful son, later crowned in the humbled Eastern Keep. */
export function princeIlian() { return ilianFigure('princeIlian', false); }
/**
 * Emperor Ilian (episode 1, VIII.3 onward; the next episode's emperor): princeIlian crowned with the sooted laurel,
 * fixed to his head (props.laurel) so it turns and bows with it; the silver circlet he wore is off (the crown took its
 * place). A film that shows the crowning sets props.laurel.visible false and props.circlet.visible true until then.
 */
export function emperorIlian() { return ilianFigure('emperorIlian', true); }
function ilianFigure(name, crowned) {
  const cob = '#1e2a6a';
  const iv = '#e6e0d4';
  return person({
    name,
    skin: SKIN.light,
    robe: iv,
    front: compose(
      worn(iv, 2, .06),
      g => {
        for (let i = 0; i < 10; i++) {
          const u = i / 9;
          g.r(.1 + u * .7, u * .65, .2, .08, cob);
        }
      },
      belt('#3a2a1c', '#b0b8c8', .64)
    ),
    skirt: [iv, .3, worn(cob, 8, .06)],
    legs: '#243058',
    boot: '#3d281a',
    sleeve: iv,
    cuff: '#b0b8c8',
    hair: '#5a3418',
    tall: .88,
    wide: .48,
    face: { iris: '#4a6a9a', brow: '#4a2a12', hair: ['#5a3418', 3] },
    extras: f => {
      f.props.circlet = part(f.head, [.54, .06, .54], [0, .61, 0], '#b8c0d0', { metalness: .75 });
      f.props.crown = crown(f.head, .625, { c: '#9a7a5a', gem: 0x5a8ad8, w: .52, tall: .8 });
      f.props.crown.visible = false;
      if (crowned) { f.props.laurel = laurelCrown(f.head, .625, { soot: true }); f.props.circlet.visible = false; }
      f.props.cape = cape(f, '#223278', { len: .95, ragged: false, trim: '#b8c0d0' });
      const sc = new T.Group();
      part(sc, [.07, .07, .42], [0, 0, -.12], '#f0e8d4');
      part(sc, [.09, .09, .05], [0, 0, .1], '#8a1818');
      f.handR.add(sc);
      f.props.scroll = sc;
      sc.visible = false;
    },
  });
}

/** Young Prince Valen — Consort Selene's pampered son named replacement heir. */
export function princeValen() {
  const plum = '#361646';
  const gold = '#e0b838';
  return person({
    name: 'princeValen',
    skin: '#d4b09c',
    robe: plum,
    front: compose(worn(plum, 2, .05), robeEdge(gold, '#f0e8f4'), belt('#1e0c28', gold, .62)),
    skirt: [plum, .42, robeEdge(gold, '#f0e8f4')],
    legs: '#261032',
    boot: '#38203a',
    sleeve: plum,
    cuff: gold,
    hair: '#181216',
    tall: .74,
    wide: .46,
    nose: [.1, .16, .1],
    face: { iris: '#8a4ad0', brow: '#181216', hair: ['#181216', 2] },
    extras: f => {
      crown(f.head, .625, { c: gold, gem: 0xb05af0, w: .52, tall: 1.05 });
      cape(f, '#6a1228', { w: .42, len: .82, ragged: false, trim: gold });
    },
  });
}

export function mordrek() {
  const ashp = '#5a5658';
  return person({
    name: 'mordrek',
    hair: '#8a8486', // hair like Steve's (CHARACTER_DESIGN.md, "Hair")
    skin: SKIN.old,
    robe: '#2e2a2c',
    front: compose(worn('#2e2a2c', 2), plates(ashp, [.02, .62], 5), g => g.r(.4, .12, .2, .2, '#7a1a14'), belt('#1a1618', '#7a1a14', .62)),
    side: compose(worn('#2e2a2c', 5), plates(ashp, [.02, .62], 5)),
    skirt: ['#262224', .3],
    legs: '#262224',
    sleeve: '#2e2a2c',
    tall: 1.04,
    face: { iris: '#c8301e', brow: '#e8e2da', beard: '#d8d2ca', wrinkles: true },
    extras: f => {
      const g = new T.Group();
      g.position.y = .625;
      f.head.add(g);
      part(g, [.54, .1, .54], [0, .05, 0], '#1e1a1c');
      for (const [x, z, h] of [[-.2, -.2, .32], [0, -.23, .46], [.2, -.2, .32], [-.23, .1, .24], [.23, .1, .24]]) {
        part(g, [.08, h, .08], [x, .1 + h / 2, z], '#141214');
      }
      glowBox(g, [.06, .06, .02], [0, .1, -.28], 0xff5a2a, 1.2);
      pauldron(f, -1, ashp, { spikes: 3 });
      pauldron(f, 1, ashp, { spikes: 3 });
      mantle(f, { all: fur('#2a2420') }, { h: .16 });
      cape(f, '#141214');
      f.props.staff = staff(f.handR, 0xff6a2a, '#3a3438');
    },
  });
}

export function courtier(i = 0) {
  const C = [['#8a6a4a', '#e8dcc0'], ['#5a2a6a', '#d8b040'], ['#6a5a2a', '#3a5a22'], ['#e0d8c8', '#2a4a8a'], ['#6a4a34', '#3a2a1a'], ['#7a7464', '#6a2a1a']][i % 6];
  return person({
    name: `courtier${i}`,
    hair: ['#3a2418', '#6a4a2a', '#1a1410', '#8a6a40', '#4a2c18', '#2a2a2e'][i % 6], // hair like Steve's (CHARACTER_DESIGN.md, "Hair")
    skin: [SKIN.villager, SKIN.light, SKIN.dark][i % 3],
    robe: C[0],
    front: compose(worn(C[0], 2), robeEdge(C[1]), belt()),
    skirt: [C[0], .3],
    sleeve: C[0],
    cuff: C[1],
    face: { iris: '#2e8a3a', brow: '#2a1a10', beard: i % 5 === 4 ? '#b8b2a8' : null },
    extras: f => {
      if (i % 6 === 2) {
        part(f.head, [.8, .04, .8], [0, .63, 0], '#a8904a');
        part(f.head, [.5, .14, .5], [0, .7, 0], '#a8904a');
      } else if (i % 6 === 1) flatCap(f.head, '#4a1e5a', '#d8b040', { gem: false });
    },
  });
}

// ==================================================================
// 2. QIN — THE REDSTONE LEGION (red_legion.jfif)
// ==================================================================
export function ignis() {
  const red = '#8e1814';
  const iron = '#6e7278';
  return person({
    name: 'ignis',
    skin: SKIN.pillager,
    robe: '#242022',
    front: compose(
      worn('#4c1414', 2, .16),
      plates('#3a3638', [.04, .56], 4, false),
      g => {
        // Red geometric legion trim across chest
        g.r(.16, .16, .68, .08, red);
        g.r(.44, .16, .12, .38, red);
      },
      belt('#2a1a10', '#b8bcc2', .6)
    ),
    side: worn('#3a1414', 5, .16),
    skirt: ['#4c1212', .44, compose(worn('#4c1212', 8, .16), g => {
      for (let x = 0; x < 1; x += .2) g.r(x + .02, .52, .14, .48, '#260c0c');
    })],
    legs: '#1c4c44',
    boot: '#2a1a10',
    cuffs: '#5a3a22',
    sleeve: '#3a1414',
    tall: 1.14,
    wide: .56,
    face: { iris: '#3ae050', brow: '#141414', split: true, sclera: '#dcdcd8', scar: true, warpaint: '#2c1414', glowEyes: true },
    glowFace: .6,
    extras: f => {
      cowl(f, red, { drips: 5, w: .68 });
      // Massive spiked left pauldron + full steel gauntlet
      pauldron(f, -1, iron, { k: 1.5, spikes: 3, gauntlet: true, trim: red });
      part(f.foreR, [.27, .24, .27], [0, -.2, 0], { all: worn('#4a2c1a', 14) });
      cape(f, '#6a1010', { len: 1.28 });
      // Oversized square silver belt buckle
      part(f.chest, [.28, .17, .07], [0, .09, -.18], {
        all: '#b0b4ba',
        front: g => { g.r(0, 0, 1, 1, '#b8bcc2'); g.r(.24, .26, .52, .48, '#2a1a10'); },
      }, { metalness: .72 });
      f.props.crossbow = redstoneCrossbow(f.handR, true);
      f.props.crossbow.scale.setScalar(1.18);
      f.props.crossbow.rotation.set(-.6, 0, .25);
    },
  });
}

export function qinSoldier(i = 0, arms = 'crossbow') {
  const red = ['#6e1a16', '#5c1614', '#7e201a'][i % 3];
  const char = '#2c282a';
  // (build-critic round 02, the user on the cast page, 2026-12-03: "Qin soldier doesn't have hair") hair like Steve's
  // (CHARACTER_DESIGN.md section 1), dark and its own for each index; the cowl of the even ones is a mantle on the
  // shoulders, so the hair shows whole above it. Ignis, "a pillager warlord" in the story, keeps the pillager's bare head.
  const hair = ['#1e1816', '#2e221c', '#141414', '#3a2a1e', '#241c1a', '#33302c', '#1a1410'][i % 7];
  return person({
    name: `qin${i}`,
    skin: SKIN.pillager,
    hair,
    robe: char,
    front: compose(
      worn(char, 2 + i, .14),
      g => g.r(.26, .08, .48, .54, red),
      strap('#4a2c1a', 1),
      i % 2 ? strap('#4a2c1a', -1) : null,
      belt('#3a2416', '#94989e', .64)
    ),
    side: worn(red, 5, .14),
    skirt: [red, .32, compose(worn(red, 8, .14), g => {
      for (let x = 0; x < 1; x += .2) g.r(x + .02, .58, .14, .42, shade(red, .68));
    })],
    legs: '#1c4c44',
    boot: '#2a1a10',
    cuffs: '#5a3a22',
    sleeve: char,
    face: { iris: '#38c848', brow: '#1c1c1c', split: true, sclera: '#dcdcd8', warpaint: i % 2 ? '#2c1616' : null },
    extras: f => {
      if (i % 2 === 0) cowl(f, red, { drips: 3, w: .58 });
      bracers(f, '#4a2c1a');
      if (i % 3 === 1) pauldron(f, -1, '#6a6e74', { spikes: 1 });
      if (arms === 'crossbow') f.props.crossbow = redstoneCrossbow(f.handR, false);
      else f.props.spear = spear(f.handR, 2.5);
    },
  });
}

// ==================================================================
// 3. CHU — THE BOG-BENDERS (Bog-Bender Outcasts.jfif)
// ==================================================================
export function vira() {
  return person({
    name: 'vira',
    skin: SKIN.witch,
    robe: '#1c3e2c',
    front: compose(worn('#1c3e2c', 2), g => g.r(.42, 0, .16, 1, '#1c886c'), belt('#2a1a14', '#c8a440', .64)),
    skirt: ['#183626', .3, compose(worn('#183626', 8), g => g.r(.42, 0, .16, 1, '#1c886c'))],
    legs: '#183626',
    boot: '#2a2418',
    sleeve: '#4c206c',
    cuff: '#3a1656',
    wart: true,
    noseC: '#8a5a44',
    face: { iris: '#32ec54', brow: '#181010', lashes: true, glowEyes: true },
    glowFace: .4,
    extras: f => {
      // Broad purple shoulder mantle
      mantle(f, { all: worn('#4c206c', 13, .12), top: worn('#4c206c', 14) }, { w: .68, h: .26 });
      // Stepped crooked witch hat
      const h = new T.Group();
      h.position.y = .625;
      f.head.add(h);
      part(h, [.76, .06, .76], [0, .03, 0], { all: pixels('#1a1420', 8, 1, .1, 2) });
      part(h, [.54, .22, .54], [0, .17, 0], { all: compose(pixels('#221a2a', 6, 3, .1, 3), g => g.r(0, .6, 1, .2, '#3a3440')) });
      part(h, [.4, .2, .4], [0, .37, .03], { all: pixels('#221a2a', 4, 2, .1, 4) }, null, [-.12, 0, 0]);
      part(h, [.26, .2, .26], [0, .54, .1], { all: pixels('#221a2a', 3, 2, .1, 5) }, null, [-.32, 0, 0]);
      part(h, [.14, .16, .14], [0, .66, .22], '#221a2a', null, [-.7, 0, 0]);
      part(h, [.13, .13, .04], [0, .17, -.28], '#484250');
      glowBox(h, [.075, .075, .02], [0, .17, -.3], 0x4ae84a, 1.5);
      f.props.potion = potion(f.handR, 0xc04ae8);
      f.props.staff = staff(f.handL, 0x3ee8c8, '#3e2c1a');
    },
  });
}

export function bogAssassin() {
  const slate = '#2a303c';
  return person({
    name: 'bogAssassin',
    skin: SKIN.villager,
    robe: '#1e2024',
    front: compose(worn('#1e2024', 3, .12), plates(slate, [.08, .54], 3, false), strap('#4a2c1a', 1), belt('#2a1a10', '#8a8e94', .64)),
    side: worn(slate, 5),
    skirt: ['#1a1c20', .34],
    legs: '#181a1e',
    boot: '#141210',
    sleeve: '#242830',
    nose: false,
    face: { iris: '#38d868', brow: '#141418', mask: '#464c56', hair: ['#1a1c22', 5] },
    extras: f => {
      hood(f.head, '#242830');
      // Forged iron visor mask on lower face
      part(f.head, [.44, .24, .08], [0, .16, -.26], { all: plates('#4a505a', [0, 1], 2, false) }, { metalness: .6 });
      pauldron(f, -1, '#3c424c');
      pauldron(f, 1, '#3c424c');
      bracers(f, '#3a2416');
      f.props.daggerR = dagger(f.handR);
      f.props.daggerR.rotation.x = -Math.PI / 2;
      f.props.daggerL = dagger(f.handL);
      f.props.daggerL.rotation.x = -Math.PI / 2;
    },
  });
}

export function bogArcher(i = 0) {
  const c = ['#2e5428', '#5c3c24', '#2a3a30'][i % 3];
  return person({
    name: `bogArcher${i}`,
    skin: SKIN.villager,
    robe: c,
    front: compose(worn(c, 2 + i, .14), strap('#3a2416'), belt('#2a1a10', '#b4b8be', .64)),
    side: worn(c, 5),
    skirt: [c, .3],
    legs: shade(c, .78),
    boot: '#2a1a10',
    sleeve: c,
    nose: false,
    face: { iris: '#32a84a', brow: '#141010', mask: '#1a1618', hair: [shade(c, .55), 5] },
    extras: f => {
      hood(f.head, shade(c, .85));
      bracers(f, '#5a3a22');
      quiver(f);
      f.props.bow = bow(f.handL);
      f.props.bow.rotation.x = -Math.PI / 2;
    },
  });
}

export function bogBoatman(i = 0) {
  const m = checker('#82868c', '#585c62', [0, 1], 8);
  return person({
    name: `bogBoatman${i}`,
    skin: SKIN.villager,
    robe: '#6a6e74',
    front: compose(checker('#82868c', '#585c62', [0, .62], 12), belt()),
    side: m,
    skirt: ['#5a5e64', .3, m],
    sleeve: m,
    legs: '#3a3020',
    face: { iris: '#2e8a3a', brow: '#2a1a10', coif: '#6a6e74' },
    extras: f => {
      part(f.head, [.56, .1, .56], [0, .66, 0], { all: m });
      // its sides and back reach the jaw (2026-12-04: they ended 1 cm over it, a step in the face's outline beside the
      // chin: cineFaceAct.js auditFaceClosed NOTCH)
      for (const x of [-1, 1]) part(f.head, [.04, .63, .56], [x * .27, .315, 0], { all: m });
      part(f.head, [.56, .63, .04], [0, .315, .27], { all: m });
      f.props.trident = trident(f.handR);
    },
  });
}

// ==================================================================
// 4. QI — THE GILDED MARITIME (the grand coastal port and academies.jfif)
// ==================================================================
export function florin({ name = 'florin', hat = '#1a8e9c' } = {}) {
  const blue = '#1e48aa';
  const gold = '#eab830';
  const fig = person({
    name,
    hair: '#6a4a2a', // hair like Steve's (CHARACTER_DESIGN.md, "Hair")
    skin: SKIN.light,
    robe: blue,
    front: compose(worn(blue, 2, .08), robeEdge(gold, '#ece6da'), g => {
      for (let y = .12; y < .88; y += .18) g.r(.46, y, .08, .07, gold);
      g.r(0, .62, 1, .08, gold);
    }),
    skirt: [blue, .3, compose(worn(blue, 8, .08), robeEdge(gold, '#ece6da'))],
    wide: .6,
    legs: '#1a3880',
    sleeve: blue,
    cuff: gold,
    face: { iris: '#2e8a3a', brow: '#4a2c14', sideburns: '#4a2c14' },
    extras: f => {
      f.props.hat = flatCap(f.head, hat, gold, { gem: 0x2ee86a });
      f.props.nightcap = nightcap(f.head);
      for (const s of [-1, 1]) {
        part(s < 0 ? f.armL : f.armR, [.31, .08, .33], [s * .03, .05, 0], {
          all: compose(pixels(gold, 4, 1, .15, 3), g => g.r(0, .5, 1, .5, '#c8901a')),
        }, { metalness: .65 });
      }
      // Heavy gold chain of office
      for (let i = 0; i < 9; i++) {
        part(f.chest, [.06, .06, .04], [-.24 + i * .06, shoulderLine(f) - .06 - Math.sin(i / 8 * Math.PI) * .2, -.17], '#ecc24c', { metalness: .9, roughness: .2 });
      }
      f.props.sceptre = sceptre(f.handR, 0x2ee86a);
      f.props.sceptre.rotation.x = -Math.PI / 2;
    },
  });
  // (build-critic round 02, the user's N-20, 2026-11-28: "lord Florin look like this in cast.html, but why he looks like
  // wearing nothing in this scene": the nightclothes were every body part's texture taken off and one flat cream) a
  // nightshirt painted by CHARACTER_SURFACE.md (cineFigureSurface.js mosaic: clean pixels 1/16 m, a pale linen's own
  // tones): linen with blue stripes, a collar band, a placket with horn buttons and cuffs; its long tail over the legs
  // with a hemmed edge; striped trousers down to his boots; his hands, his gold and his boots left as they are; and a
  // striped nightcap with a band and a tassel (nightcap). The story's: Vesper, "sprinting here in their nightshirts".
  const robes = [];
  const LINEN = '#e9e1cf', STRIPE = '#6f86b4', BAND = '#4f6798', HORN = '#9c8458', BOOT = '#3a2618';
  const underHead = o => { for (; o; o = o.parent) if (o === fig.head) return true; return false; };
  const PROPS = new Set(Object.values(fig.props).filter(p => p?.isObject3D)), underProp = o => { for (; o; o = o.parent) if (PROPS.has(o)) return true; return false; };
  fig.traverse(o => { if (o.isMesh && Array.isArray(o.material) && !underHead(o) && !underProp(o)) robes.push([o, o.material]); });
  const px = m => Math.max(1, Math.round(m * 16));
  const cloth = (cols, rows, seed, over) => mosaic(LINEN, cols, rows, { kind: 'cloth', seed, over: g => { for (let x = 1; x < cols; x += 3) g.r(x / cols, 0, 1 / cols, 1, STRIPE); over?.(g); } });
  const night = robes.map(([o, mats]) => {
    const p = o.geometry.parameters ?? {}, w = p.width ?? 0, h = p.height ?? 0, d = p.depth ?? 0;
    if (h < .13 || mats.length !== 6) return mats;                                             // hands, feet, the gold bands and chain: his own
    const cols = px(w), rows = px(h), sideCols = px(d);
    let faces;
    if (Math.abs(h - .75) < .02 && Math.abs(w - .23) < .02) faces = { sides: cloth(4, rows, 4, g => g.r(0, 1 - 2 / rows, 1, 2 / rows, BAND)), top: LINEN };      // a sleeve and its cuff
    else if (Math.abs(h - .75) < .02 && Math.abs(w - .24) < .02) faces = { sides: cloth(4, rows, 5, g => { g.r(0, .78, 1, .22, BOOT); g.r(0, .78, 1, 1 / rows, '#53371f'); }), top: LINEN }; // trousers, the boots below
    else if (Math.abs(h - .75) < .02) {                                                       // the shirt: a collar band, a placket with buttons
      const collar = g => g.r(0, 0, 1, 1 / rows, BAND), mid = Math.floor(cols / 2);
      faces = { front: cloth(cols, rows, 1, g => { collar(g); g.r(mid / cols, 1 / rows, 1 / cols, 1 - 1 / rows, '#f4eee0'); for (const r of [2, 4, 6, 8, 10]) g.r(mid / cols, r / rows, 1 / cols, 1 / rows, HORN); }),
        back: cloth(cols, rows, 2, collar), sides: cloth(sideCols, rows, 3, collar), top: LINEN, bottom: LINEN };
    } else faces = { sides: cloth(Math.max(cols, sideCols), rows, 6, g => g.r(0, 1 - 1 / rows, 1, 1 / rows, BAND)), top: LINEN, bottom: LINEN };            // the shirt's long tail, hemmed
    const n = boxMaterials([w, h, d], faces, LOOK);
    if (!faces.bottom) n[3] = mats[3];                                                        // (a sleeve's end is the hand's, a leg's the boot's)
    return n;
  });
  fig.wear = kind => {
    robes.forEach(([o, mats], i) => { o.material = kind === 'pyjamas' ? night[i] : mats; });
    fig.props.nightcap.visible = kind === 'pyjamas';
    fig.props.hat.visible = kind !== 'pyjamas';
    if (fig.props.sceptre) fig.props.sceptre.visible = kind !== 'pyjamas';
  };
  fig.wear('robe');
  return fig;
}

export function qiScholar(i = 0) {
  const cyan = i % 2 ? '#2c7ea8' : '#e6e0d2';
  const gold = '#e4b838';
  const inner = i % 2 ? '#ece6da' : '#246894';
  return person({
    name: `qiScholar${i}`,
    hair: ['#1a1410', '#4a3020'][i % 2], // hair like Steve's (CHARACTER_DESIGN.md, "Hair")
    skin: SKIN.light,
    robe: cyan,
    front: compose(worn(cyan, 2 + i, .06), robeEdge(gold, inner), g => g.r(0, .62, 1, .07, gold)),
    skirt: [cyan, .3, compose(worn(cyan, 8, .06), robeEdge(gold, inner))],
    legs: '#1a3860',
    sleeve: cyan,
    cuff: gold,
    face: { iris: '#2e7a48', brow: '#4a2c14', goatee: i % 2 ? '#4a2c14' : null },
    extras: f => {
      if (i % 2 === 0) flatCap(f.head, '#ece6da', gold, { gem: 0x38d8a8 });
      f.props.scroll = scroll(f.handL);
    },
  });
}

export function qiMariner(i = 0) {
  const blue = '#1e3e98';
  const gold = '#eab830';
  const studs = g => {
    for (let y = .06; y < .92; y += .12) {
      for (let x = .06; x < .95; x += .16) {
        g.r(x + ((y * 10 | 0) % 2 ? .08 : 0), y, .065, .065, gold);
      }
    }
  };
  return person({
    name: `mariner${i}`,
    hair: ['#5a3a22', '#2a1c14', '#8a6a40', '#3a2418'][i % 4], // hair like Steve's (CHARACTER_DESIGN.md, "Hair")
    skin: [SKIN.light, SKIN.villager, SKIN.dark][i % 3],
    robe: blue,
    front: compose(worn(blue, 2, .08), studs, belt('#5a3a1e', gold, .66)),
    side: compose(worn(blue, 5, .08), studs),
    skirt: [blue, .36, compose(worn(blue, 8, .08), studs)],
    legs: '#5a3a1e',
    sleeve: compose(worn(blue, 6, .08), studs),
    face: { iris: '#2e8a3a', brow: '#2a1a10' },
    extras: f => {
      hood(f.head, blue, { c: gold });
      // Gold crest ridge across the helmet-hood
      part(f.head, [.12, .12, .58], [0, .68, 0], gold, { metalness: .78 });
      part(f.head, [.22, .14, .06], [0, .64, -.3], gold, { metalness: .78 });
      for (const s of [-1, 1]) {
        part(s < 0 ? f.armL : f.armR, [.31, .15, .33], [s * .03, .02, 0], { all: compose(worn(blue, 9), studs) });
      }
      f.props.spear = spear(f.handR, 2.3, '#d8dcdf');
    },
  });
}

// ==================================================================
// 5. YAN — THE FROST-IRON VIGIL (snow-covered mountain.jfif)
// ==================================================================
const vigilCloak = (c, trim = '#8a8e9a') => compose(worn(c, 2, .1), g => {
  for (const x of [.3, .66]) g.r(x, 0, .045, 1, trim);
  g.r(0, .9, 1, .045, trim);
});

export function aaron() {
  const navy = '#1d2230';
  return person({
    name: 'aaron',
    skin: SKIN.dark,
    robe: navy,
    front: compose(vigilCloak(navy), g => g.r(.34, 0, .32, .9, '#3a2418'), strap('#2a1a10', -1), belt('#2a1a10', '#9a9ea4', .64)),
    side: vigilCloak(navy),
    skirt: [navy, .3, vigilCloak(navy)],
    legs: '#2a1e18',
    cuffs: '#eae8e2',
    sleeve: vigilCloak(navy),
    tall: 1.04,
    face: { iris: '#38a848', brow: '#141010', scar: true },
    extras: f => {
      hood(f.head, '#1a1e2a', { c: '#8a8e9a' });
      mantle(f, { all: fur('#eae8e2') }, { h: .16 });
      cape(f, '#1a1e2a', { len: 1.22, trim: '#8a8e9a' });
      quiver(f, '#c8e8ff');
      bracers(f, '#3a2418', '#e0ded8');
      f.props.bow = bow(f.handL, '#3e2614', true);
      f.props.bow.rotation.x = -Math.PI / 2;
    },
  });
}

export function yanScout(i = 0) {
  const c = ['#4a2e1e', '#1e2230'][i % 2];
  return person({
    name: `yanScout${i}`,
    hair: ['#d8c088', '#c8b8a0', '#a8865a', '#e0d0a8'][i % 4], // hair like Steve's (CHARACTER_DESIGN.md, "Hair")
    skin: [SKIN.dark, SKIN.villager][i % 2],
    robe: c,
    front: compose(vigilCloak(c, '#6a6e78'), i % 2 ? plates('#4a4e56', [.06, .52], 3) : null, belt()),
    side: vigilCloak(c, '#6a6e78'),
    skirt: false,
    legs: '#2a1e18',
    cuffs: '#e8e6e0',
    sleeve: worn(c, 6),
    face: { iris: '#2e8a3a', brow: '#141010' },
    extras: f => {
      if (i % 2 === 0) hood(f.head, '#3a2418', { c: '#e8e6e0', fur: true });
      mantle(f, { all: fur('#dedcd6') }, { h: .15 });
      bracers(f, '#2a1e18');
      if (i % 2 === 0) f.props.spear = spear(f.handR);
      else f.props.crossbow = redstoneCrossbow(f.handR, false);
    },
  });
}

// ==================================================================
// 6. JIN — THE IRON ALLIANCE + THREE PARTITION HEIRS (mighty_central_fort.jfif)
// ==================================================================
export function george() {
  return person({
    name: 'george',
    hair: '#e4e0d8', // hair like Steve's (CHARACTER_DESIGN.md, "Hair")
    skin: SKIN.old,
    robe: '#4a2a5a',
    front: compose(checker('#eac240', '#c8941a', [0, .62], 8), g => g.r(0, 0, 1, .06, '#a87818'), belt('#5a3a1e', '#b4b8be', .62)),
    side: checker('#eac240', '#c8941a', [0, 1], 6),
    skirt: ['#4a2a5a', .3],
    legs: '#3a2a3a',
    sleeve: '#5a3a7a',
    cuff: '#e8c040',
    face: { iris: '#2e8a3a', brow: '#ebe4da', beard: '#e2dcd4', wrinkles: true },
    extras: f => {
      for (const s of [-1, 1]) {
        part(s < 0 ? f.armL : f.armR, [.31, .18, .33], [s * .03, .02, 0], { all: checker('#eac240', '#c8941a', [0, 1], 4) }, { metalness: .62 });
      }
      cape(f, '#8a1a14', { len: 1.22, trim: '#e8c040' });
      f.props.staff = staff(f.handR, 0xffe484, '#c89a2a');
    },
  });
}

function piglinBody(o) {
  const skin = SKIN.piglin;
  return person({
    ...o,
    skin,
    head: [.62, .5, .5],
    nose: false,
    faceFn: piglinFace({ skin, ...o.face }),
    sleeve: o.sleeve ?? skin,
    hand: skin,
    extras: f => {
      f.props.snout = part(f.head, [.26, .2, .1], [0, .16, -.3], {
        all: shade(skin, .9),
        front: g => {
          pixels(shade(skin, .92), 4, 3, .1, 3)(g);
          g.r(.12, .35, .2, .35, '#5a2a24');
          g.r(.68, .35, .2, .35, '#5a2a24');
        },
      });
      for (const s of [-1, 1]) {
        part(f.head, [.065, .15, .065], [s * .19, .1, -.28], o.goldTusks ? '#e8c040' : '#ece4d4', o.goldTusks ? { metalness: .82 } : null);
        part(f.head, [.06, .34, .22], [s * .34, .28, 0], {
          all: pixels(shade(skin, .92), 2, 4, .1, 4),
          front: shade(skin, .8),
        }, null, [0, 0, s * .5]);
      }
      o.extras?.(f);
    },
  });
}

export function tusker() {
  const gold = '#ebb830';
  const lea = '#6a4224';
  const goldPlate = g => {
    pixels(gold, 8, 8, .12, 3)(g);
    for (let i = 0; i < 9; i++) g.r(Math.floor(hash(i, 5) * 8) / 8, Math.floor(hash(i, 6) * 8) / 8, 1 / 8, 1 / 8, '#a86a1a');
  };
  return piglinBody({
    name: 'tusker',
    robe: lea,
    front: compose(worn(lea, 2), g => goldPlate({ r: (u, v, w, h, c) => g.r(.05 + u * .9, v * .5, w * .9, h * .5, c) }), belt('#3a2414', '#5a3a1e', .62)),
    side: compose(worn(lea, 5), g => g.r(0, 0, 1, .5, gold)),
    skirt: [lea, .3, compose(worn(lea, 8, .14), g => { for (let x = 0; x < 1; x += .1) g.r(x, .82, .06, .18, '#2a1a10'); })],
    legs: SKIN.piglin,
    boot: '#3a2414',
    wide: .68,
    tall: 1.2,
    goldTusks: true,
    face: { red: true, brow: '#4a1a18', scar: true },
    extras: f => {
      for (const s of [-1, 1]) {
        const arm = s < 0 ? f.armL : f.armR;
        part(arm, [.42, .26, .42], [s * .05, .04, 0], { all: goldPlate, top: goldPlate }, { metalness: .68, roughness: .38 });
        part(arm, [.36, .12, .38], [s * .06, -.14, 0], { all: shade(gold, .8) }, { metalness: .65 });
        for (const z of [-.12, .12]) part(arm, [.07, .07, .07], [s * .27, .06, z], '#a8acb2', { metalness: .72 });
      }
      for (const fore of [f.foreL, f.foreR]) part(fore, [.28, .26, .28], [0, -.2, 0], { all: goldPlate }, { metalness: .65 });
      f.props.skull = part(f.chest, [.28, .25, .075], [0, .02, -.19], {
        all: '#e8e0d0',
        front: g => {
          g.r(0, 0, 1, 1, '#eee8da');
          g.r(.15, .3, .25, .25, '#1a1410');
          g.r(.6, .3, .25, .25, '#1a1410');
          g.r(.42, .6, .16, .12, '#1a1410');
          for (let x = .2; x < .8; x += .15) g.r(x, .82, .08, .18, '#1a1410');
        },
      });
      f.props.axe = axe(f.handR, '#ebb830', 1.45, true);
    },
  });
}

export function piglinBrute(i = 0) {
  return piglinBody({
    name: `piglin${i}`,
    robe: '#5a3a20',
    front: compose(worn('#5a3a20', 2 + i), strap('#3a2414'), belt('#3a2414', '#e8b830', .64)),
    side: worn('#5a3a20', 5),
    skirt: ['#4a3020', .3],
    legs: '#4a3020',
    boot: '#2a1a10',
    wide: .56,
    face: {},
    extras: f => {
      for (const fore of [f.foreL, f.foreR]) part(fore, [.26, .2, .26], [0, -.2, 0], { all: pixels('#e8b830', 4, 2, .14, 3) }, { metalness: .62 });
      f.props.axe = axe(f.handR, '#9a9ea4', 1, true);
    },
  });
}

export function jinWarden(i = 0) {
  const iron = '#8c9096';
  return person({
    name: `jinWarden${i}`,
    hair: ['#2a1c14', '#5a3a22', '#1a1410'][i % 3], // hair like Steve's (CHARACTER_DESIGN.md, "Hair")
    skin: [SKIN.villager, SKIN.dark][i % 2],
    robe: '#6a281e',
    front: compose(worn('#6a281e', 2), g => g.r(.1, .05, .8, .55, '#5a3a24'), strap('#3a2414', -1), belt()),
    side: worn('#5a3a24', 5),
    skirt: ['#6a281e', .42],
    legs: '#4a2c1a',
    sleeve: '#6a281e',
    face: { iris: '#2e8a3a', brow: '#2a1a10' },
    extras: f => {
      pauldron(f, -1, iron, { spikes: 2, trim: '#7a2018' });
      pauldron(f, 1, iron, { spikes: 2, trim: '#7a2018' });
      bracers(f, '#5a3a24');
      f.props.axe = axe(f.handR, iron, 1.15, i % 2 === 1);
    },
  });
}

export function jinZhaoRider() {
  const slate = '#5c6068';
  return person({
    name: 'jinZhaoRider',
    hair: '#3a2618', // hair like Steve's (CHARACTER_DESIGN.md, "Hair")
    skin: SKIN.villager,
    robe: '#3e383c',
    front: compose(worn('#3e383c', 2), plates(slate, [.05, .54], 3), g => g.r(.4, .05, .2, .5, '#8a2020'), belt('#2a1a10', '#b4b8be', .64)),
    side: worn('#3e383c', 5),
    skirt: ['#3e383c', .38],
    legs: '#2e241c',
    sleeve: '#3e383c',
    face: { iris: '#38a848', brow: '#2a1a10', scar: true },
    extras: f => {
      mantle(f, { all: fur('#9a9690') }, { h: .16 });
      cape(f, '#7a1c1c', { len: 1.1 });
      quiver(f);
      f.props.spear = spear(f.handR, 2.4);
    },
  });
}

export function jinHanSmith() {
  const apron = '#4a301e';
  const cop = '#b87240';
  return person({
    name: 'jinHanSmith',
    hair: '#2a1a10', // hair like Steve's (CHARACTER_DESIGN.md, "Hair")
    skin: SKIN.light,
    robe: '#5c2c20',
    front: compose(worn('#5c2c20', 2), g => g.r(.18, .08, .64, .92, apron), belt('#2a1a10', cop, .64)),
    side: worn('#5c2c20', 5),
    skirt: [apron, .42],
    legs: '#2a1e18',
    sleeve: '#5c2c20',
    face: { iris: '#3a8a48', brow: '#2a1a10' },
    extras: f => {
      // Copper smithing goggles on brow + forged gauntlets
      part(f.head, [.54, .09, .54], [0, .54, 0], '#3a2416');
      for (const x of [-.12, .12]) part(f.head, [.14, .1, .04], [x, .54, -.27], cop, { metalness: .75 });
      pauldron(f, -1, cop);
      for (const fore of [f.foreL, f.foreR]) part(fore, [.28, .32, .28], [0, -.18, 0], { all: plates(cop, [0, 1], 2) }, { metalness: .65 });
      f.props.hammer = hammer(f.handR);
      f.props.sword = sword(f.handL, '#7ad0e8', .85, cop);
      f.props.sword.rotation.x = -Math.PI / 2;
    },
  });
}

// ==================================================================
// 7. THE SHADOW THREAT — WITHER-CULT & SCULK-WARDEN HARBINGERS
// ==================================================================
export function vexAhl() {
  const obs = '#10141c';
  const ribPaint = {
    paint: compose(pixels(obs, 8, 12, .2, 3), g => {
      for (const y of [.18, .34, .5]) g.r(.14, y, .72, .08, '#2898a8');
      g.r(.44, .12, .12, .52, '#2898a8');
    }),
    glow: g => {
      for (const y of [.18, .34, .5]) g.r(.16, y, .68, .06, '#2ee8f8');
      g.r(.45, .14, .1, .48, '#2ee8f8');
    },
  };
  return person({
    name: 'vexAhl',
    skin: SKIN.sculk,
    robe: obs,
    front: ribPaint,
    side: pixels(obs, 4, 12, .2, 4),
    skirt: false,
    legs: pixels(obs, 2, 16, .2, 5),
    boot: '#0a0c12',
    hand: '#182430',
    sleeve: pixels(obs, 2, 16, .2, 6),
    nose: false,
    wide: .52,
    legLen: 1.32,
    armLen: 1.25,
    head: [.54, .54, .54],
    tall: 1.18,
    faceFn: (g, e) => {
      pixels(SKIN.sculk, 8, 8, .18, 9)(g);
      const open = clamp(e.eyeOpen, .35, 1.2);
      const gxOff = clamp(e.gazeX ?? 0, -1, 1) * .08;
      for (const x of [.1, .56]) {
        g.r(x, .46, .34, .11 * open, '#42f0ff');
        g.r(x + .1 + gxOff, .46, .14, .11 * open, '#b04af8');
        if (g.glow) g.glow.r(x, .46, .34, .11 * open, '#42f0ff');
      }
    },
    glowFace: 1.4,
    jaw: { all: '#0c1018', front: g => { g.r(0, 0, 1, 1, '#0c1018'); g.r(.12, .2, .76, .3, '#1e6a7a'); } },
    extras: f => {
      // Warden-style curved sculk horns
      for (const s of [-1, 1]) {
        part(f.head, [.1, .28, .12], [s * .32, .5, 0], '#162834', null, [0, 0, s * -.35]);
        part(f.head, [.08, .22, .1], [s * .38, .72, 0], '#248a98', null, [0, 0, s * .15]);
        glowBox(f.head, [.07, .07, .07], [s * .38, .84, 0], 0x3ae8f8, 1.8);
      }
      pauldron(f, -1, '#1a202c', { spikes: 2, trim: '#28a8b8' });
      pauldron(f, 1, '#1a202c', { spikes: 2, trim: '#28a8b8' });
      cape(f, '#141024', { len: 1.75, trim: '#2898a8' });
      const aura = new T.Group();
      f.add(aura);
      f.props.aura = aura;
      for (let k = 0; k < 12; k++) {
        glowBox(aura, [.075, .075, .075], [(hash(k, 2) - .5) * 1.2, .35 + hash(k, 4) * 2.4, (hash(k, 6) - .5) * 1.2], k % 2 ? 0x3ae8f8 : 0xb04af8, 2.2);
      }
      f.props.sword = sword(f.handR, '#283848', 1.2, '#2ee8f8');
      f.props.sword.rotation.x = -Math.PI / 2;
    },
  });
}

export function witherCultist(i = 0) {
  const c = '#1c1820';
  return person({
    name: `cultist${i}`,
    skin: '#36323a',
    robe: c,
    front: {
      paint: compose(worn(c, 2 + i, .14), robeEdge('#7a6a84', '#121016'), g => {
        for (const y of [.16, .3, .44]) g.r(.24, y, .52, .06, '#a89eb4');
        g.r(.44, .12, .12, .44, '#9a4ae8');
      }),
      glow: g => g.r(.45, .14, .1, .4, '#c06aff'),
    },
    skirt: [c, .3],
    legs: '#141218',
    sleeve: c,
    cuff: '#7a6a84',
    nose: false,
    face: { iris: '#c05aff', brow: '#141016', mask: '#16141a', glowEyes: true },
    glowFace: 1.2,
    extras: f => {
      hood(f.head, '#18141c', { c: '#6e5e7a' });
      f.props.staff = staff(f.handR, 0xb85aff, '#2a242c');
    },
  });
}

export function endWalker(i = 0, o = {}) {
  const body = '#0e0c10';
  const tall = o.tall ?? 1;
  const glowC = o.glow ?? 0xc04af0;
  return person({
    name: o.name ?? `ender${i}`,
    skin: '#120f14',
    robe: body,
    front: compose(pixels(body, 8, 12, .2, i + 2), g => {
      for (let k = 0; k < 3; k++) g.r(Math.floor(hash(k, i) * 8) / 8, Math.floor(hash(k, i + 4) * 12) / 12, 1 / 8, 2 / 12, '#3a1458');
    }),
    side: pixels(body, 4, 12, .2, i + 3),
    skirt: false,
    legs: pixels(body, 2, 16, .2, i),
    boot: body,
    hand: body,
    sleeve: pixels(body, 2, 16, .2, i + 1),
    nose: false,
    wide: .42,
    legLen: 1.5,
    armLen: 1.4,
    head: [.5, .5, .5],
    tall,
    faceFn: (g, e) => {
      pixels('#120f14', 8, 8, .2, 9)(g);
      const open = clamp(e.eyeOpen, .3, 1.2);
      const gxOff = clamp(e.gazeX ?? 0, -1, 1) * .08;
      for (const x of [.08, .58]) {
        g.r(x, .5, .34, .1 * open, '#e07aff');
        g.r(x + .1 + gxOff, .5, .14, .1 * open, '#b02ae8');
        if (g.glow) g.glow.r(x, .5, .34, .1 * open, '#e07aff');
      }
    },
    glowFace: true,
    jaw: { all: '#0a080c', front: g => { g.r(0, 0, 1, 1, '#0a080c'); g.r(.1, .2, .8, .3, '#3a1050'); } },
    extras: f => {
      mantle(f, { all: pixels('#1a0e24', 6, 2, .25, i) }, { w: .5, h: .12, d: .36 });
      const aura = new T.Group();
      f.add(aura);
      f.props.aura = aura;
      for (let k = 0; k < 14; k++) {
        glowBox(aura, [.08, .08, .08], [(hash(k, i) - .5) * 1.2, .3 + hash(k, i + 2) * 2.8, (hash(k, i + 5) - .5) * 1.2], glowC, 2.2);
      }
      aura.visible = false;
    },
  });
}

// ==================================================================
// BEASTS (War-Ravager, Giant Swamp Frog, Northern Dire-Wolf, Pig, Hoglin)
// ==================================================================
const BEASTS = {
  horse: { body: [.62, .66, 1.6], legLen: 1.0, legW: .2, neck: [.3, .8, .38, .5], head: [.28, .32, .64], coat: '#5a3a22', mane: '#141010', saddle: true },
  wolf: { body: [.44, .46, 1.0], legLen: .52, legW: .14, neck: [.32, .3, .3, .2], head: [.36, .34, .34], coat: '#8a8680', snout: [.18, .14, .22], ears: [.08, .14, .06], tail: true, shaggy: true },
  ravager: { body: [1.2, 1.1, 2.0], legLen: 1.0, legW: .34, neck: [.6, .5, .5, .9], head: [.72, .82, .9], coat: '#4a4a4e', horns: true, armour: '#6a1414', saddle: true },
  frog: { body: [.9, .5, 1.0], legLen: .28, legW: .22, neck: null, head: [.9, .3, .4], coat: '#5a7a32', eyes: true, hop: true, moss: true },
  pig: { body: [.6, .55, .9], legLen: .32, legW: .2, neck: null, head: [.5, .48, .4], coat: '#d8908e', snout: [.24, .16, .08] },
  hoglin: { body: [.9, .8, 1.5], legLen: .6, legW: .26, neck: null, head: [.7, .55, .8], coat: '#9a6250', snout: [.36, .2, .1], tusks: true, mane: '#4a2a1e', armour: '#c8941a' },
};

export function beast({ kind = 'horse', name = kind, coat, scale = 1, armour } = {}) {
  const K = BEASTS[kind];
  const c = coat ?? K.coat;
  const fig = new T.Group();
  fig.name = name;
  fig.props = {};
  armour ??= K.armour ?? null;
  const legLen = K.legLen;
  const [bw, bh, bl] = K.body;
  const body = new T.Group();
  body.position.y = legLen + .02;
  fig.add(body);
  fig.torso = body;

  const coatF = s => g => {
    (K.shaggy ? fur(c, s) : worn(c, s, .12))(g);
    if (K.moss) for (let i = 0; i < 10; i++) g.r(Math.floor(hash(i, s) * 8) / 8, Math.floor(hash(i, s + 1) * 4) / 8, 1 / 8, 1 / 8, '#3a5a1e');
    if (armour) {
      g.r(0, 0, 1, .38, armour);
      g.r(0, .34, 1, .05, shade(armour, .5));
      for (let x = .05; x < 1; x += .15) g.r(x, .15, .04, .04, shade(armour, 1.5));
    }
  };
  part(body, [bw, bh, bl], [0, bh * .4, 0], { sides: coatF(1), top: coatF(2), bottom: shade(c, .7), front: coatF(3), back: coatF(4) });
  if (K.mane) part(body, [bw * .5, .2, bl * .8], [0, bh * .95, -.05], { all: fur(K.mane) });

  const legs = [];
  const shins = [];
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const g = new T.Group();
    g.position.set(x * (bw / 2 - K.legW / 2), 0, z * (bl / 2 - K.legW * .7));
    body.add(g);
    part(g, [K.legW, legLen * .55, K.legW * 1.1], [0, -legLen * .27, 0], { all: shade(c, .75), sides: worn(c, x + z + 5), top: c });
    const shin = new T.Group();
    shin.position.y = -legLen * .52;
    g.add(shin);
    part(shin, [K.legW * .85, legLen * .48, K.legW * .85], [0, -legLen * .24, 0], { all: shade(c, .6), sides: g2 => { worn(c, x - z + 7)(g2); g2.r(0, .8, 1, .2, shade(c, .5)); }, top: c });
    legs.push(g);
    shins.push(shin);
  }

  const neck = new T.Group();
  neck.position.set(0, bh * .55, -bl / 2 + .05);
  body.add(neck);
  fig.neck = neck;
  let hy = 0;
  let hz = -.05; // no neck: the head's back face against the body's front (it was half a head forward, floating)
  if (K.neck) {
    const [nw, nh, nd, tilt] = K.neck;
    part(neck, [nw, nh, nd], [0, nh * .4, -nd * .2], { all: shade(c, .85), sides: coatF(5), front: coatF(6), top: c }, null, [tilt, 0, 0]);
    hy = nh * .85;
    hz = -nh * Math.sin(tilt) * .7;
  }

  const head = new T.Group();
  head.position.set(0, hy, hz);
  neck.add(head);
  fig.head = head;
  const [hw, hh, hd] = K.head;
  const eyeC = kind === 'ravager' ? '#e84a20' : '#e8d8b8';
  part(head, [hw, hh, hd], [0, 0, -hd / 2 + .05], {
    all: shade(c, .85),
    sides: worn(c, 9),
    top: c,
    front: g2 => {
      worn(shade(c, .9), 10)(g2);
      if (!K.eyes) {
        g2.r(.1, .2, .2, .12, shade(c, .6));
        g2.r(.7, .2, .2, .12, shade(c, .6));
        g2.r(.14, .22, .1, .08, eyeC);
        g2.r(.76, .22, .1, .08, eyeC);
        g2.r(.17, .23, .05, .06, '#0c0806');
        g2.r(.79, .23, .05, .06, '#0c0806');
      }
    },
  });

  if (K.snout) part(head, K.snout, [0, -hh * .15, -hd + .05 - K.snout[2] / 2 + .04], { all: shade(c, .85), front: g2 => { worn(shade(c, .85), 4)(g2); g2.r(.15, .35, .2, .3, '#2a1414'); g2.r(.65, .35, .2, .3, '#2a1414'); } });
  if (K.ears) for (const s of [-1, 1]) part(head, K.ears, [s * hw * .32, hh / 2 + K.ears[1] / 2, -hd * .3], shade(c, .8));
  if (K.horns) for (const s of [-1, 1]) { part(head, [.14, .14, .55], [s * hw * .5, hh * .3, -hd * .3], '#c8c0a4', null, [.6, s * .3, 0]); part(head, [.12, .12, .34], [s * hw * .55, hh * .55, -hd * .05], '#c8c0a4', null, [-.6, 0, 0]); }
  if (K.tusks) for (const s of [-1, 1]) part(head, [.08, .24, .08], [s * hw * .38, -hh * .1, -hd - .02], '#e8dcc4');
  if (K.eyes) for (const s of [-1, 1]) { part(head, [.24, .2, .2], [s * hw * .32, hh * .55, -hd * .2], c); part(head, [.12, .1, .02], [s * hw * .32, hh * .58, -hd * .2 - .11], '#e8b820'); part(head, [.05, .06, .02], [s * hw * .32, hh * .58, -hd * .2 - .121], '#0c0806'); }
  if (kind === 'horse') for (let i = 0; i < 6; i++) part(neck, [.08, .16, .1], [0, .1 + i * .12, .12 - i * .045], K.mane, null, [.5, 0, 0]);
  if (K.saddle) part(body, [bw + .04, .1, bl * .4], [0, bh * .9, -.1], { all: worn('#3a2416', 3) });

  const tail = new T.Group();
  tail.position.set(0, bh * .6, bl / 2);
  body.add(tail);
  fig.props.tail = tail;
  if (kind === 'horse') part(tail, [.1, .74, .12], [0, -.3, .1], K.mane, null, [-.3, 0, 0]);
  if (K.tail) part(tail, [.13, .13, .48], [0, .05, .2], { all: fur(c, 6) }, null, [.5, 0, 0]);
  if (kind === 'pig') part(tail, [.05, .05, .1], [0, 0, .05], shade(c, .9));

  fig.legs = legs;
  fig.shins = shins;
  fig.legLen = legLen;
  fig.baseScale = scale;
  fig.scale.setScalar(scale);
  fig.height = (legLen + bh + hh) * scale;
  fig.saddle = legLen + bh * .9 + .02;
  fig.face = { set() {} };
  fig.poseFn = (f, q) => {
    f.userData.gait = q;
    const ph = q.phase ?? 0;
    const st = Math.min(1.2, (q.stride ?? 0) / .5);
    const run = q.run ?? 0;
    const off = K.hop ? [0, 0, Math.PI, Math.PI] : run > .5 ? [0, .35, Math.PI, Math.PI + .35] : [0, Math.PI, Math.PI, 0];
    legs.forEach((g, i) => {
      const s = Math.sin(ph + off[i]);
      g.rotation.x = s * (.38 + .25 * run) * st;
      shins[i].rotation.x = i < 2 ? -Math.max(0, Math.cos(ph + off[i])) * .9 * st : Math.max(0, -Math.cos(ph + off[i])) * .7 * st;
    });
    const hop = K.hop ? Math.max(0, Math.sin(ph)) * .45 * st : 0;
    const bob = Math.abs(Math.sin(ph)) * (.04 + .14 * run) * st;
    const rock = Math.sin(ph) * .08 * run * st;
    body.position.y = legLen + .02 + bob - (q.crouch ?? 0);
    body.rotation.x = (q.rear ?? 0) + rock;
    neck.rotation.x = (q.headPitch ?? 0) - rock * 1.5 + (q.graze ?? 0) * 1.1;
    neck.rotation.y = q.headYaw ?? 0;
    tail.rotation.x = -.2 - .5 * run * st + Math.sin((q.breathe ?? 0) * 2) * .05;
    tail.rotation.z = Math.sin((q.breathe ?? 0) * 1.3) * .15 + (q.wag ?? 0) * Math.sin((q.breathe ?? 0) * 14) * .5;
    f.position.set(q.x ?? 0, (q.y ?? 0) + hop * scale, q.z ?? 0);
    f.rotation.set(0, q.yaw ?? 0, q.roll ?? 0);
    if (q.squash && q.squash !== 1) f.scale.set(scale / Math.sqrt(q.squash), scale * q.squash, scale / Math.sqrt(q.squash));
    else f.scale.setScalar(scale);
    f.userData.seatY = (q.y ?? 0) + hop * scale + (f.saddle + bob) * scale;
    if (hop > .05) f.userData.airborne = true;
  };
  fig.traverse(o => { if (o.isMesh && !o.material.isMeshBasicMaterial) o.castShadow = o.receiveShadow = true; });
  return fig;
}

export function slime(scene, size = 1.1) {
  const g = new T.Group();
  scene.add(g);
  const inner = new T.Group();
  g.add(inner);
  part(inner, [size * .6, size * .6, size * .6], [0, size / 2, 0], '#3a7a2a');
  for (const s of [-1, 1]) part(inner, [size * .14, size * .14, .02], [s * size * .18, size * .62, -size * .31], '#122a0e');
  part(inner, [size * .1, size * .07, .02], [0, size * .4, -size * .31], '#122a0e');
  const skin = new T.Mesh(new T.BoxGeometry(size, size, size), new T.MeshStandardMaterial({ color: 0x5ab84a, transparent: true, opacity: .55, roughness: .2 }));
  skin.position.y = size / 2;
  inner.add(skin);
  g.userData.inner = inner;
  return g;
}

export const CAST_KIT = {
  SKIN, pixels, worn, plates, robeEdge, strap, belt, fur, compose,
  person, cape, pauldron, bracers, hood, flatCap,
};
