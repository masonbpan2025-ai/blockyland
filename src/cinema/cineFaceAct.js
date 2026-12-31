// Facial acting for film figures (film/guides/FACIAL_ACTING.md).
//
// Three layers, each usable alone:
//   1. createActingFace(look, { size })   a face built of separate blocky pieces standing off the head: eye whites, irises
//                                         and pupils that move, upper and lower lids, brows that lift, drop and tilt on
//                                         their own, a mouth that opens and bends. Sized from the reference
//                                         (outputs/references/pillager-invasion, shots 1 and 11): on an 8-pixel-wide face
//                                         an eye is 2 px wide and a fifth of the face's height wide open, an iris
//                                         1 x 1.5, a brow 2.1 x 0.5; brows, lips and irises near black on the skin.
//                                         installActingFace(fig, look) puts one on any ironFigure.js figure and keeps
//                                         fig.face.set(e) working for films that still use claudeFace.js expressions.
//   2. faceTrack(beats)                   an expression track: emotions keyed in time, each change in the reference's
//                                         order (a face that sets: brows, lids and head together; a jolt: mouth, brows
//                                         and head, a blink, wide eyes; a look: eyes, then head), eased so no frame
//                                         carries most of it; blinks at a human rate; darts; a held face and head that
//                                         never stop. A pure function of time (a film can seek anywhere).
//   3. faceScript({ cast, beats, lines }) the faces written from the story: every line has an emotion and someone it is
//                                         said to, listeners look at the speaker and react; script.apply(t) poses every
//                                         face, eyes and head. auditFaces() checks a film against what it declared and
//                                         what a viewer sees; auditFaceDesign() says whether a face can act at all.
//
// Units: lengths of the face are in "face pixels" (px): one eighth of the face's width, the size of one pixel of a
// Minecraft skin's face. Times are seconds. Angles of brows are degrees; head angles are radians (the rig's).
// Nothing here needs a DOM: the face is geometry and plain colours, so tests build and measure it in Node.
import './cineCanvas.js'; // first: the film's 2D canvases are CPU-backed, so a read does not wait on the GPU
import * as T from 'three';
import { setDepthStep } from '../outfitLayers.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const frac = v => v - Math.floor(v);
const hash1 = (n, seed = 0) => frac(Math.sin(n * 127.1 + seed * 311.7) * 43758.5453123);
/** Smooth value noise in -1..1, about one wiggle a unit of x. */
function noise1(x, seed = 0) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash1(i, seed), hash1(i + 1, seed), u) * 2 - 1; }
const rgbOfHex = c => { const n = parseInt(String(c).slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const hexOfRgb = v => '#' + v.map(x => Math.round(clamp(x, 0, 255)).toString(16).padStart(2, '0')).join('');
const lumaOfRgb = v => .2126 * v[0] + .7152 * v[1] + .0722 * v[2];
/** Saturation 0..1 of [r, g, b] (how far its strongest channel stands over its weakest). */
export const saturationOf = v => { const hi = Math.max(...v), lo = Math.min(...v); return hi > 0 ? (hi - lo) / hi : 0; };
/** Hue in degrees of [r, g, b]. */
export function hueOf([r, g, b]) { const hi = Math.max(r, g, b), d = hi - Math.min(r, g, b); if (!d) return 0; const h = hi === r ? (g - b) / d : hi === g ? 2 + (b - r) / d : 4 + (r - g) / d; return (h * 60 + 360) % 360; }
/** Degrees between two hues (0-180). */
export const hueGap = (a, b) => { const d = Math.abs(hueOf(a) - hueOf(b)) % 360; return d > 180 ? 360 - d : d; };
/**
 * A brow's colour: the hair's, a third darker, and between 0.22 and 0.28 of the skin's luma as given (on screen about
 * 0.16-0.21: the reference's dark-haired face has a brow of luma 19 on a lit cheek of 112-120, a dark plum or brown,
 * never black). Hair whose hue stands 25 degrees or more off the skin's keeps its own brightness up to 0.8 of the skin
 * (the reference's second face: orange brows at 0.8 of her skin, read by hue).
 */
export function browColour(hair, skin) {
  const h = rgbOfHex(hair ?? '#3a2a20').map(v => v * .65), ls = luma(skin), l = Math.max(1, lumaOfRgb(h));
  if (hueGap(h, rgbOfHex(skin)) >= 25 && saturationOf(h) >= .35 && l > .28 * ls) return hexOfRgb(h.map(v => v * Math.min(1, .8 * ls / l)));
  const want = clamp(l, .22 * ls, .28 * ls);
  return hexOfRgb(h.map(v => v * want / l));
}
const shadeHex = (c, k) => { const col = new T.Color(c); return col.setRGB(clamp(col.r * k), clamp(col.g * k), clamp(col.b * k)); };

// ------------------------------------------------------------------ the pose of a face
/** Every channel of a face, at rest. lidU/lidL: how much of the eye each lid covers (0 none, lidU + lidL = 1 shut). wink 0..1: the figure's left eye shut over what it was (episode 2, clip 7: Haldor's wink).
 *  browY: px above rest. browTilt: degrees, > 0 the inner ends down (anger), < 0 the inner ends up (worry, grief).
 *  browAsym: px the figure's left brow rises above the right (a cocked brow). gazeX/gazeY: -1..1 in the head's frame
 *  (gazeX > 0 toward the figure's left, gazeY > 0 up). mouthOpen: px. mouthW: px. smile: -1..1 (corners up or down).
 *  smirk: -1..1, one corner only (> 0 the figure's left). teeth 0..1. blush, tears 0..1. head*: radians added to the rig. */
export const FACE_REST = Object.freeze({
  lidU: .3, lidL: 0, wink: 0, browY: 0, browTilt: 0, browAsym: 0, gazeX: 0, gazeY: 0,
  mouthOpen: 0, mouthW: 2, smile: 0, smirk: 0, teeth: 0, blush: 0, tears: 0,
  headPitch: 0, headYaw: 0, headRoll: 0,
});
const CHANNELS = Object.keys(FACE_REST);
/** The layout fields of a face of its own (round 04). A look that sets any of them is judged by the check against
 *  canonical faces of its own whole layout (its mouth's width too); a look without them is judged as before. */
const OWN_LAYOUT = ['browGap', 'browArch', 'irisIn'];
const GROUP = {
  lidU: 'lids', lidL: 'lids', wink: 'lids', gazeX: 'eyes', gazeY: 'eyes',
  browY: 'brows', browTilt: 'brows', browAsym: 'brows',
  mouthOpen: 'mouth', mouthW: 'mouth', smile: 'mouth', smirk: 'mouth', teeth: 'mouth', blush: 'mouth', tears: 'mouth',
  headPitch: 'nod', headYaw: 'nod', headRoll: 'nod', // the emotion's own head move goes with the brows; a turn to a look target is the track's `head`
};

/**
 * The catalogue: an emotion is a face pose (channels it leaves out are at rest) plus how it arrives:
 *   tempo   how slow the change is (1: four frames; 2: twice as slow, a groggy face; never under FACE_TIMING.minDur)
 *   blinkIn a jolt: the mouth and the brows go first, then a blink, and the eyes open wide (reference shot 1)
 *   stare   seconds after arriving without a blink (a shock is stared at)
 *   flash   channels added for a moment and let go (the mouth drops open, then closes to a line): { channel: amount,
 *           lead (s from the beat; < 0: before the blink), rise, hold, release }
 *   blinks  how often it blinks against the usual rate
 *   body    how the body answers, -1..1 (> 0: up and back, a start; < 0: down and forward, a set jaw): track.impulse(t)
 * FACIAL_ACTING.md describes each one feature by feature.
 */
export const EMOTIONS = {
  neutral: {},
  calm: { lidU: .32, browY: .05, smile: .15 },
  listening: { lidU: .26, browY: .12, smile: .1, headRoll: .06, headPitch: .02 },
  speaking: { lidU: .25, browY: .15 },
  groggy: { lidU: .6, lidL: 0, browY: -.28, browTilt: -6, gazeY: -.35, mouthOpen: .32, mouthW: 1.5, smile: -.35, headPitch: -.16, headRoll: .1, tempo: 2.2, blinks: 1.6 },
  asleep: { lidU: 1, lidL: 0, browY: -.15, mouthOpen: .12, mouthW: 1.4, headPitch: -.2, tempo: 2.5, blinks: 0 },
  notice: { lidU: .14, lidL: 0, browY: .38, browAsym: .18, mouthOpen: .12, mouthW: 1.6, headPitch: .07, blinkIn: true, stare: .8, body: .4 },
  surprise: { lidU: 0, lidL: 0, browY: .7, mouthOpen: .18, mouthW: 1.4, headPitch: .14, blinkIn: true, stare: 1.2, body: 1, flash: { mouthOpen: .5, browY: .08, headPitch: .05, lead: -.1, rise: .15, hold: .12, release: .3 } },
  alarm: { lidU: 0, lidL: 0, browY: .5, browTilt: -9, mouthOpen: .1, mouthW: 1.9, smile: -.55, headPitch: .1, blinkIn: true, stare: 1.6, body: .8, flash: { mouthOpen: .62, mouthW: .25, lead: -.13, rise: .15, hold: .17, release: .27 } },
  fear: { lidU: 0, lidL: 0, browY: .5, browTilt: -19, mouthOpen: .38, mouthW: 2.3, smile: -.75, teeth: 1, headPitch: .14, headRoll: -.04, blinkIn: true, stare: .8, blinks: 1.5, body: .8 },
  resolve: { lidU: .2, lidL: .25, browY: -.8, browTilt: 22, gazeY: .2, smile: .2, smirk: .65, mouthW: 2.1, headPitch: -.18, stare: 1, body: -.8 },
  fury: { lidU: .2, lidL: .2, browY: -.75, browTilt: 26, mouthOpen: .95, mouthW: 2.5, smile: -.6, teeth: 1, headPitch: -.1, stare: 1, body: -1 },
  shout: { lidU: .2, lidL: .1, browY: -.25, browTilt: 12, mouthOpen: 1.15, mouthW: 2.2, smile: -.2, teeth: 1, headPitch: .1, body: -.6 },
  contempt: { lidU: .5, lidL: .1, browY: -.1, browTilt: 6, browAsym: .45, gazeX: .45, smile: .1, smirk: -.8, headPitch: .09, headRoll: -.07 },
  doubt: { lidU: .46, lidL: .14, browY: -.12, browTilt: 4, browAsym: .5, mouthW: 1.6, smile: -.3, smirk: -.35, headYaw: .2, headRoll: .05, tempo: 1.2 },
  thinking: { lidU: .36, browY: .1, browAsym: .3, gazeX: -.6, gazeY: .55, mouthW: 1.5, smirk: .4, headRoll: -.06, tempo: 1.3 },
  smile: { lidU: .32, lidL: .18, browY: .18, mouthW: 2.5, smile: .85, headPitch: .03 },
  joy: { lidU: .34, lidL: .3, browY: .38, browTilt: -4, mouthOpen: .55, mouthW: 2.7, smile: 1, teeth: 1, blush: .4, headPitch: .07, headRoll: .05, body: .5 },
  grief: { lidU: .56, lidL: .1, browY: .12, browTilt: -24, gazeY: -.6, mouthOpen: .14, mouthW: 1.8, smile: -1, tears: .8, headPitch: -.2, tempo: 1.8, blinks: 1.5, body: -.5 },
  pain: { lidU: .52, lidL: .4, browY: -.4, browTilt: 14, mouthOpen: .4, mouthW: 2.4, smile: -.8, teeth: 1, headPitch: -.06, headRoll: .09, blinks: 0 },
};
const META = new Set(['tempo', 'blinkIn', 'stare', 'flash', 'blinks', 'body']);

/** The full pose of a named emotion (or of a pose object), every channel filled. amount scales it from rest. */
export function emotionPose(e, amount = 1) {
  const src = typeof e === 'string' ? EMOTIONS[e] : e;
  if (!src) throw new Error(`cineFaceAct: no emotion "${e}" (have: ${Object.keys(EMOTIONS).join(', ')})`);
  const out = { ...FACE_REST };
  for (const k of CHANNELS) if (src[k] !== undefined) out[k] = lerp(FACE_REST[k], src[k], amount);
  return out;
}

// ------------------------------------------------------------------ 1. the face
// How far each layer stands off the surface it is built on (m). The eyes and the mouth are flat pieces 0.2 mm apart, a
// relief of 1.2 mm in all: as flat as the reference's faces, which move like paint. Two earlier builds failed here:
// sheets floating 2.5-10 mm off the face let the layer beneath show past their edges from a low camera (the white of the
// eye under a lid, as a dotted line), and boxes with side walls grew bright slivers, because a depth step's slope term
// drags a wall seen edge-on far toward the lens. So: one flat face per piece, nearly in the skin's plane, each drawn a
// depth step in front of the one beneath (outfitLayers.js setDepthStep), and lids that reach past the eye's edge by
// more than the stack's height can shift them at 70 degrees. Only the brow is a solid ridge, 12 mm deep: it catches the
// key light and throws a line of shade as the reference's brows do.
const LAYER = { cheek: .0002, white: .0002, iris: .0004, pupil: .0006, glint: .0008, lid: .001, lash: .0012, cavity: .0005, teeth: .0007, tongue: .0007, lip: .0009, tear: .0004, brow: .004 }; // a brow ridge of 4 mm: at 12 mm its side wall took the key as a pale line along a dark brow
// the mouth lies over the cheeks and the tears: a wide laugh reaches them, and at one height and step they showed as a hatched pattern (episode 3 clip 4)
const STEP = { cheek: -1, white: -1, cavity: -3, iris: -2, teeth: -4, tongue: -4, tear: -2, pupil: -3, lip: -5, glint: -4, lid: -5, lash: -6, brow: -7 };

/** The most linear light the white of an eye sends to the lens: under every look's bloom threshold but the night's (0.86-1.05), 243 of 255 on screen. */
export const WHITE_CAP = .9;

/** The eyes turn this far at gaze 1 (radians): a human eye reaches about 35 degrees to the side and 25 up or down. */
export const EYE_REACH = { yaw: 35 * Math.PI / 180, pitch: 25 * Math.PI / 180 };

/**
 * A face of separate pieces. look: { skin, iris, pupil, brow, sclera, lip, mouth (inside), lashes, glowEyes (emissive
 * strength of the irises), browThick (px), eyeW, eyeH (px, wide open), eyeDX (px from the centre line to an eye's
 * centre), eyeY, mouthY (fractions of the face's height from its top), browW (px) }.
 * size: [w, h] of the face (m). surface: how far the surface it sits on is in front of the group's origin (m), e.g. a
 * painted plane 3.5 mm in front of the head's front.
 * Returns { group (faces -z like a figure's head; put it at the head's front face), pose(p), metrics(), px }.
 */
export function createActingFace(look = {}, { size = [.5, .5], surface = 0 } = {}) {
  const [W, H] = size, px = W / 8;
  const skin = look.skin ?? '#d9a47c';
  const L = {
    // a tall face (8 x 10 px, the cast's) has an eye 2 px tall wide open; a square one (8 x 8) 1.5: both a fifth of
    // the face's height, as the reference's (1.35-1.5 px of 8). The mouth of a tall face is a fifth wider and sits higher
    eyeW: 2, eyeH: H / W > 1.1 ? 2 : 1.5, eyeDX: 2, eyeY: H / W > 1.1 ? .45 : .5, mouthY: H / W > 1.1 ? .765 : .8, mouthScale: H / W > 1.1 ? 1.2 : 1,
    browW: 2.1, browThick: .42, irisW: 1, irisH: H / W > 1.1 ? 1.5 : 1.15,
    // a face of its own (FACIAL_ACTING.md "Every face its own"): the skin between the open eye and the brow (px), the
    // brow's resting arch (px its outer end drops; < 0 flares up), and where the iris rests toward the nose (px: a
    // Minecraft skin's iris is the inner pixel of a 2-px eye). The defaults are the one layout every face had
    browGap: .12, browArch: 0, irisIn: 0,
    // only the mouth is black (the reference's core: luma 2). Brows are the hair's colour, a fifth to a quarter of the
    // skin; irises are the most saturated thing in the face (the reference: (83, 0, 152) and (38, 77, 38))
    iris: '#1b348f', sclera: '#efeae2', lip: '#120608', mouth: '#0a0405', lashes: false, glowEyes: 0, ...look,
  };
  // a face built with the round-04 layout fields is judged by the check against canonical faces of its own layout
  L.own = OWN_LAYOUT.some(k => look[k] !== undefined);
  L.brow ??= browColour(look.hair?.[0], skin); L.browThick = Math.min(.5, L.browThick); // thicker than 0.5 px is a plank (the reference: 0.35-0.45)
  // a lid is the skin's own pixel at the eye (a flat patch of another tone reads as a sticker over a pixel skin)
  const rowsOfSkin = H / W > 1.1 ? 10 : 8, eyePixel = skinPixels({ ...look, skin })(rowsOfSkin)[Math.min(rowsOfSkin - 1, Math.floor(L.eyeY * rowsOfSkin))]?.[2] ?? skin;
  const lipColor = L.lip, lidColor = shadeHex(eyePixel, .97), lashColor = new T.Color('#160d0a'); // the lid's edge is dark on every face: a shut eye is a line, not a blank patch
  const group = new T.Group(); group.name = 'actingFace';
  const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .82, metalness: 0, ...o });
  // the dark features take no shine and no reflection of the sky: a look's exposure and environment must not lift them
  const dark = color => new T.MeshStandardMaterial({ color, roughness: 1, metalness: 0, envMapIntensity: 0 });
  // The whites of the eyes never glow. Under a look's key a face's cheek is 160-186 of 255 and a white beside it comes out
  // above the look's bloom threshold (1.0 of linear light): the eyes shone like lamps and washed the irises out (round
  // 03's first stills). The white's own light is held under WHITE_CAP, before tone mapping; the look rig's figure shader
  // wraps this hook and keeps it.
  const unglowing = m => {
    m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
	gl_FragColor.rgb = min( gl_FragColor.rgb, vec3( ${WHITE_CAP.toFixed(2)} ) );`); };
    m.customProgramCacheKey = () => 'faceWhiteCap' + WHITE_CAP; m.userData.whiteCap = WHITE_CAP; return m;
  };
  // A bearing: how this face carries itself, under every expression (look.bearing: { lidU, browY, browTilt, smile, ... },
  // added to each pose). A lord who rules (the user, 2026-11-27: the lords of the five realms "looks too cute. They
  // should look authorative like lords") rests with heavier lids and lower brows drawn in, and keeps a little of it
  // when surprised; a lid's share is of what the eye still shows, so a blink still shuts it.
  const bear = q => {
    if (!L.bearing) return q;
    for (const [k, v] of Object.entries(L.bearing)) if (typeof q[k] === 'number') q[k] += k === 'lidU' ? v * (1 - clamp(q.lidU, 0, 1)) : v;
    return q;
  };
  const flat = new T.PlaneGeometry(1, 1).rotateY(Math.PI), ridge = new T.BoxGeometry(1, 1, 1); // a figure faces -z
  /** A flat piece `front` metres in front of the surface; solid: a box from the surface out to there (the brow). */
  function piece(name, material, front, step, solid = false) {
    const m = new T.Mesh(solid ? ridge : flat, material); m.name = 'face:' + name; m.castShadow = false; m.receiveShadow = true;
    m.userData.front = front; if (solid) m.scale.z = front; m.position.z = -(surface + (solid ? front / 2 : front));
    m.userData.faceStep = step; setDepthStep(m, step); group.add(m); return m;
  }
  /** A brow that can arch: its own box in four lengths, whose outer half drops by `arch` (px) when the brow is raised
   *  (the reference's raised brows bend, the outer end lower; a straight bar lifted is a plank). */
  function bendable(m) {
    m.geometry = new T.BoxGeometry(1, 1, 1, 4, 1, 1); const pos = m.geometry.attributes.position, base = pos.array.slice(); let was = 0;
    m.userData.arch = (arch, side) => {
      const k = arch / L.browThick; if (Math.abs(k * side - was) < 1e-4) return; was = k * side;
      for (let i = 0; i < pos.count; i++) { const u = clamp(base[i * 3] * side * 2); pos.array[i * 3 + 1] = base[i * 3 + 1] - k * u * u; }
      pos.needsUpdate = true; m.geometry.computeBoundingBox(); m.geometry.computeBoundingSphere();
    };
    return m;
  }
  /** A brow takes no cast shadow: under a fringe, a hair shell or a brim it sat in their shadow and read as black tape
   *  (0.07 of the cheek in the skill test's two-shot) while the skin an inch below it was lit. */
  const unshaded = m => { m.receiveShadow = false; return m; };
  /** Place a piece: centre (x, y) and size (w, h) in px, from the face's centre line and its eye line / mouth line. */
  const place = (m, x, y, w, h) => { m.visible = w > .01 && h > .01; m.position.x = x * px; m.position.y = y * px; m.scale.x = Math.max(w, .001) * px; m.scale.y = Math.max(h, .001) * px; };
  /** Place a piece by its edges: x centre, bottom and top (px). */
  const span = (m, x, y0, y1, w) => place(m, x, (y0 + y1) / 2, w, y1 - y0);
  const eyeLine = (H * (.5 - L.eyeY)) / px, mouthLine = (H * (.5 - L.mouthY)) / px; // px above the face's centre
  const M = {
    sclera: unglowing(mat(L.sclera, { emissive: new T.Color(L.sclera), emissiveIntensity: .03 })),
    iris: mat(L.iris, { roughness: .6, emissive: new T.Color(L.iris), emissiveIntensity: L.glowEyes || .15 }), // some of its own colour as light: an iris in the brow's shade keeps its hue. 0.15 under the looks' final exposure (a cheek of 101-145 of 255): at 0.05 a deep green or blue iris lost its colour (strongest channel 43-50, saturation 0.40), at 0.25 a green one was 0.71 of the skin (the reference's are 0.18-0.51)
    pupil: dark(L.pupil ?? shadeHex(L.iris, .2)), glint: mat('#ffffff', { emissive: new T.Color('#ffffff'), emissiveIntensity: .35 }),
    lid: mat(lidColor), lash: dark(lashColor), brow: mat(L.brow, { roughness: 1, emissive: new T.Color(L.brow), emissiveIntensity: .25 }), // the brow takes the fill as the skin does, and has a little light of its own as the iris has: at the looks' exposure a hair-coloured brow sank to 0.09 of the cheek (black tape; the reference's are 0.16-0.17)
    cavity: dark(L.mouth), teeth: mat('#f1ece2'), tongue: mat('#6e2a28'), lip: dark(lipColor),
    blush: mat(new T.Color(skin).lerp(new T.Color('#e8606a'), .16)), // a warmer cheek pixel, not a sticker
    tear: mat(new T.Color(skin).lerp(new T.Color('#e4f2ff'), .28), { roughness: .3 }), // wet skin: the cheek's own colour a quarter toward a cool white, with a little gloss; never a bar of white
  };
  const eyes = [-1, 1].map(s => ({ // s: -1 the figure's left eye (x < 0), +1 its right
    s,
    white: piece('white' + s, M.sclera, LAYER.white, STEP.white), iris: piece('iris' + s, M.iris, LAYER.iris, STEP.iris),
    pupil: piece('pupil' + s, M.pupil, LAYER.pupil, STEP.pupil), glint: piece('glint' + s, M.glint, LAYER.glint, STEP.glint),
    lidU: piece('lidU' + s, M.lid, LAYER.lid, STEP.lid), lidL: piece('lidL' + s, M.lid, LAYER.lid, STEP.lid),
    lash: piece('lash' + s, M.lash, LAYER.lash, STEP.lash),
    brow: unshaded(bendable(piece('brow' + s, M.brow, LAYER.brow, STEP.brow, true))),
    cheek: piece('cheek' + s, M.blush, LAYER.cheek, STEP.cheek), tear: piece('tear' + s, M.tear, LAYER.tear, STEP.tear),
  }));
  /** A band between two curves (the lip line, the open mouth, the teeth): one mesh of N quads whose top and bottom
   *  edges follow functions of x. Round 02 drew the lip as 8 axis-aligned steps: a staircase at close-up size, and a
   *  smirk's corner three loose squares. */
  function band(name, material, front, step, N = 14) {
    const g = new T.BufferGeometry(), pos = new Float32Array((N + 1) * 6), nor = new Float32Array((N + 1) * 6), idx = [];
    for (let i = 0; i <= N; i++) { nor[i * 6 + 2] = -1; nor[i * 6 + 5] = -1; if (i < N) idx.push(2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 2, 2 * i + 3, 2 * i + 1); } // faces -z
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setIndex(idx);
    const m = new T.Mesh(g, material); m.name = 'face:' + name; m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false;
    m.userData.front = front; m.position.z = -(surface + front); m.userData.faceStep = step; setDepthStep(m, step); group.add(m);
    /** x0..x1 and the two edges, all in px. */
    m.userData.set = (x0, x1, top, bot) => {
      for (let i = 0; i <= N; i++) { const x = lerp(x0, x1, i / N); pos[i * 6] = pos[i * 6 + 3] = x * px; pos[i * 6 + 1] = top(x) * px; pos[i * 6 + 4] = bot(x) * px; }
      g.attributes.position.needsUpdate = true; g.computeBoundingBox(); g.computeBoundingSphere();
    };
    return m;
  }
  const LIP_T = .2; // the lip line's thickness, px (the reference: 0.12-0.18)
  const mouth = {
    cavity: band('mouth', M.cavity, LAYER.cavity, STEP.cavity), teeth: band('teeth', M.teeth, LAYER.teeth, STEP.teeth),
    tongue: band('tongue', M.tongue, LAYER.tongue, STEP.tongue, 6), lip: band('lip', M.lip, LAYER.lip, STEP.lip),
    state: { w: 2, open: 0, y: () => 0 },
  };
  let cur = { ...FACE_REST };
  const OVER = .06; // a lid reaches this far past the eye's own edge (px), so the white never shows round it

  function pose(p = {}) {
    const q = cur = bear({ ...FACE_REST, ...p });
    const lidL = clamp(q.lidL, 0, 1), lidU = clamp(q.lidU, 0, 1 - lidL);
    for (const e of eyes) {
      const cx = e.s * L.eyeDX, top = eyeLine + L.eyeH / 2, bottom = eyeLine - L.eyeH / 2;
      place(e.white, cx, eyeLine, L.eyeW, L.eyeH);
      // the iris travels inside the white: half a pixel to either side, a quarter up and down; it rests irisIn toward
      // the nose and never leaves the white
      const reach = (L.eyeW - L.irisW) / 2, ix = L.irisIn ? clamp(cx - e.s * L.irisIn - clamp(q.gazeX, -1, 1) * reach, cx - reach, cx + reach) : cx - clamp(q.gazeX, -1, 1) * reach, iy = eyeLine + clamp(q.gazeY, -1, 1) * (L.eyeH - L.irisH) / 2;
      place(e.iris, ix, iy, L.irisW, L.irisH);
      place(e.pupil, ix, iy - L.irisH * .04, L.irisW * .5, L.irisH * .56);
      place(e.glint, ix - L.irisW * .26, iy + L.irisH * .3, L.irisW * .28, L.irisW * .28); // the same corner of both eyes: one light
      e.glint.visible = lidU < .2 && L.glint !== false; // only in a wide eye: under a lid it is a white dash
      const wk = e.s < 0 ? clamp(q.wink) : 0, lidUe = Math.min(1 - lidL, lidU + wk * (1 - lidL - lidU)); // (a wink: the figure's left eye shut by its upper lid alone, the other as it was)
      e.glint.visible = lidUe < .2 && L.glint !== false;
      const hu = lidUe * L.eyeH, hl = lidL * L.eyeH;
      span(e.lidU, cx, top - hu, top + OVER, L.eyeW + 2 * OVER); e.lidU.visible = hu > .02;
      span(e.lidL, cx, bottom - OVER, bottom + hl, L.eyeW + 2 * OVER); e.lidL.visible = hl > .02;
      // the lash line: the dark edge of the upper lid (thicker with lashes); wide open it sits on the eye's top edge
      const lashT = L.lashes ? .2 : .15, edge = top - (hu > .02 ? hu : 0);
      span(e.lash, cx, edge - (hu > .02 ? lashT : 0), edge + (hu > .02 ? 0 : lashT), L.eyeW + 2 * OVER + (L.lashes ? .2 : 0));
      if (hu <= .02) e.lash.visible = !!L.lashes; // wide open: no line over the white (the reference's alarm)
      // brows: the figure's left brow (s = -1) takes the asymmetry
      const by = top + L.browGap + L.browThick / 2 + q.browY + (e.s < 0 ? q.browAsym : 0);
      place(e.brow, cx + e.s * .08, by, L.browW, L.browThick);
      e.brow.rotation.z = e.s * clamp(q.browTilt, -40, 40) * Math.PI / 180; // seen from the front, the inner end drops for tilt > 0
      e.brow.userData.arch(.4 * clamp(q.browY) + L.browArch, e.s); // a raised brow arches: up to 0.3 px at its outer end
      place(e.cheek, e.s * 2, bottom - 1, 2, 1); e.cheek.visible = q.blush > .2; // the two cheek pixels of the skin, warmed
      const tl = clamp(q.tears) * 1.6; place(e.tear, cx + e.s * .4, bottom - tl / 2, .32, tl); e.tear.visible = q.tears > .08;
    }
    // mouth: one smooth lip line that curves (corners up for a smile, down for a frown) and slants and hooks for a
    // smirk; open, a box sheared to the lip's slant with a straight top (the reference's open mouths), never a tail
    const w = Math.max(.6, q.mouthW) * L.mouthScale, half = w / 2, open = Math.max(0, q.mouthOpen), smile = clamp(q.smile, -1, 1), smirk = clamp(q.smirk, -1, 1);
    const hook = 1 - clamp((open - .08) / .22); // the corner's hook straightens out as the mouth opens
    const lipAt = u => lipYOf(u, smile, smirk, hook), yAt = x => mouthLine + lipAt(x / half);
    mouth.state = { w, open, y: lipAt };
    mouth.lip.userData.set(-half, half, x => yAt(x) + LIP_T / 2, x => yAt(x) - LIP_T / 2);
    mouth.cavity.userData.set(-half, half, yAt, x => yAt(x) - open); mouth.cavity.visible = open > .06;
    const th = Math.min(.3, open * .4); mouth.teeth.userData.set(-half + .15, half - .15, x => yAt(x) - LIP_T / 2, x => yAt(x) - LIP_T / 2 - th); mouth.teeth.visible = q.teeth > .5 && open > .3;
    const tg = Math.min(.32, open * .3); mouth.tongue.userData.set(-w * .28, w * .28, x => yAt(x) - open + tg, x => yAt(x) - open); mouth.tongue.visible = open > .85; // a shout or a roar; a start's open mouth is a black box (the reference's)
    return api;
  }

  /** What is built, read back from the pieces (px, degrees): what a viewer could measure on the frame. */
  function metrics() {
    const y1 = m => (m.position.y + m.scale.y / 2) / px, y0 = m => (m.position.y - m.scale.y / 2) / px;
    const e = eyes[0], f = eyes[1];
    const openOf = o => Math.max(0, (o.lidU.visible ? y0(o.lidU) : y1(o.white)) - (o.lidL.visible ? y1(o.lidL) : y0(o.white)));
    const centre = o => ((o.lidU.visible ? y0(o.lidU) : y1(o.white)) + (o.lidL.visible ? y1(o.lidL) : y0(o.white))) / 2;
    const S = mouth.state; // the lip line as posed: its width, its opening and its height at u = -1..1
    return {
      eyeOpen: (openOf(e) + openOf(f)) / 2, eyeWidth: e.white.scale.x / px,
      browHeight: ((e.brow.position.y + f.brow.position.y) / 2) / px - eyeLine, // brow centre above the eye line
      browGap: ((e.brow.position.y + f.brow.position.y) / 2) / px - L.browThick / 2 - (centre(e) + openOf(e) / 2), // clear skin between brow and the open eye (< 0: the brow hoods the eye)
      browTilt: f.brow.rotation.z * 180 / Math.PI, browAsym: (e.brow.position.y - f.brow.position.y) / px,
      irisX: -(e.iris.position.x / px + L.eyeDX - L.irisIn), irisY: e.iris.position.y / px - eyeLine,
      mouthOpen: mouth.cavity.visible ? S.open : 0, mouthWidth: S.w,
      mouthCurve: (S.y(-.875) + S.y(.875)) / 2 - (S.y(-.125) + S.y(.125)) / 2, mouthSkew: S.y(-.875) - S.y(.875),
      eyeFrac: [L.eyeW / 8, L.eyeH * px / H], browFrac: [L.browW / 8, L.browThick * px / H], // of the face's width and height
    };
  }
  /** The depth step of the surface the face is built on (the skin plane, the head): every piece is drawn its own
   *  steps in front of THAT. A film's layer settling (outfitLayers.js watchLayers) gives a plane on the head a step of
   *  -7 or lower; pieces left at -1..-7 of their own then lose to the plane from any camera that is not head-on (the
   *  whites of the eyes vanished in a three-quarter view). installActingFace keeps this current. */
  let baseStep = 0;
  function setBaseStep(n) { baseStep = n; // (always written: another hand may have moved a piece while the skin's own step stayed)
    for (const m of group.children) if (m.userData.faceStep !== undefined) m.userData.depthStep = n + m.userData.faceStep; } // (a scar or a stain a film lays on the face keeps its own)
  /** Where to look at this face as it is posed (px from its centre): skin on each cheek, the white beside each iris
   *  (none when the eye is nearly shut). For checks that sample a rendered frame. */
  function points() {
    const top = eyeLine + L.eyeH / 2, bottom = eyeLine - L.eyeH / 2, hl = clamp(cur.lidL, 0, 1) * L.eyeH, hu = clamp(cur.lidU, 0, 1 - clamp(cur.lidL, 0, 1)) * L.eyeH;
    const open = top - hu - (bottom + hl), mid = (top - hu + bottom + hl) / 2;
    return { cheeks: [[-L.eyeDX, bottom - 1], [L.eyeDX, bottom - 1]], whites: open > .45 ? [-1, 1].flatMap(e => [[e * L.eyeDX - .78, mid], [e * L.eyeDX + .78, mid]]) : [], open };
  }
  /** The middle of the lip line, in the group's frame (m): where a check aims at the mouth. */
  const mouthPoint = () => new T.Vector3(0, (mouthLine + mouth.state.y(0)) * px, mouth.lip.position.z);
  const api = { group, pose, metrics, points, mouthPoint, setBaseStep, px, size, layout: L, look, eyes, mouth, get current() { return cur; } };
  pose(FACE_REST);
  return api;
}
// The lip line's height (px above the mouth line) at u: -1 the figure's left corner, +1 its right. A smile or a frown
// bends it; a smirk slants the whole line (the reference's smirk in shot 11 is a slanted line) and, closed, hooks the
// lifted corner (`hook` 1; 0 on an open mouth, whose top is a straight slant).
function lipYOf(u, smile, smirk, hook = 1) {
  const side = u < 0 ? Math.max(0, smirk) : Math.max(0, -smirk); // smirk > 0 lifts the figure's left corner
  return smile * .42 * u * u - smirk * .14 * u + side * .5 * u * u * hook;
}

/** A director's claudeFace.js expression (smile, browY, eyeOpen, ...) as a pose of the acting face. */
export function poseFromExpression(e = {}) {
  const eyeOpen = e.eyeOpen ?? 1, happy = e.happy ?? 0, smile = e.smile ?? 0;
  return {
    ...FACE_REST,
    lidU: clamp(eyeOpen >= .3 ? 1 - eyeOpen * .7 : lerp(1, .79, eyeOpen / .3), 0, 1), lidL: clamp(happy * .3, 0, .4),
    browY: -(e.browY ?? 0) * .32, browTilt: (e.browTilt ?? 0) * 19, browAsym: (e.asym ?? 0) * .35,
    gazeX: e.gazeX ?? 0, gazeY: -(e.gazeY ?? 0), // claudeFace's gazeY grows downward
    mouthOpen: (e.mouthOpen ?? 0) * 1.15, mouthW: 2 * (1 - (e.round ?? 0) * .32 + Math.max(0, smile) * .28 - (e.pout ?? 0) * .2),
    smile, smirk: (e.asym ?? 0) > .5 && smile > .2 ? .5 : 0, teeth: e.teeth ?? 0, blush: e.blush ?? 0, tears: e.tears ?? 0,
  };
}

/**
 * Put an acting face on a figure of ironFigure.js (or anything with `head` and `spec.head.size`). The figure's painted
 * face plane should carry skin, hair and beard only (faceSkin below): the features are the pieces.
 * fig.face keeps set(e) (a claudeFace.js expression, converted) so the director's own track, blink and lip sync still
 * drive it; fig.face.pose(p) sets a pose of this module, and a pose set through applyFace wins over the director's set
 * for that frame.
 */
/**
 * Give a figure that was built with a painted face an acting one (a cast figure of the series, a kit person): the
 * painted plane and a box nose are hidden, a clean skin plane is added and the pieces installed on it. paintedFace is
 * ironFigure.js's (passed in: this module stays free of the rig). Returns { skinPlane, painted, show(acting) }:
 * show(false) puts the old painted face back (a "before" for a test).
 */
export function replacePaintedFace(fig, look, paintedFace, { res = 128 } = {}) {
  const [hw, hh, hd] = fig.spec.head.size, painted = fig.face?.plane ?? null;
  if (fig.props?.nose) fig.props.nose.visible = false;
  const skin = paintedFace([hw, hh], [0, hh / 2, -hd / 2 - .0035], faceSkin(look), { res }); skin.set({}); fig.head.add(skin.plane);
  installActingFace(fig, look);
  const show = acting => { fig.face.show(acting); skin.plane.visible = acting; if (painted) painted.visible = !acting; };
  show(true);
  return { skinPlane: skin.plane, painted, show };
}
export function installActingFace(fig, look = {}, { size, at, surface = .0035 } = {}) {
  const [hw, hh, hd] = fig.spec?.head?.size ?? [.5, .5, .5];
  const face = createActingFace(look, { size: size ?? [hw, hh], surface });
  face.group.userData.actingFace = true; // its pieces are not pieces of the head (headPieces)
  face.group.position.set(...(at ?? [0, hh / 2, -hd / 2]));
  fig.head.add(face.group);
  // what the face is built on: the head and any plane or shell whose front lies within 8 mm of the face's surface. The
  // pieces are drawn in front of the closest-drawn of them, whatever depth step the film's layer settling gave it
  const front = face.group.position.z - surface, box = new T.Box3();
  const under = () => {
    let st = 0;
    for (const o of fig.head.children) {
      if (!o.isMesh || !o.geometry) continue; o.geometry.boundingBox ?? o.geometry.computeBoundingBox(); o.updateMatrix();
      box.copy(o.geometry.boundingBox).applyMatrix4(o.matrix);
      if (Math.abs(box.min.z - front) < .008 && box.max.x > -hw / 4 && box.min.x < hw / 4) st = Math.min(st, o.userData.depthStep ?? 0);
    }
    return st;
  };
  face.group.userData.keepSteps = () => face.setBaseStep(under()); // (outfitLayers.js calls it when it gives the head's layers new steps)
  const old = fig.face;
  old?.set?.({}); // the plane under the pieces is painted now, whether or not a director ever sets an expression on it
  fig.face = {
    ...old, acting: face, group: face.group, metrics: face.metrics,
    acted: false,
    pose(p) { face.setBaseStep(under()); face.pose(p); this.acted = true; },
    set(e) { old?.set?.(e); if (this.acted) { this.acted = false; return; } face.setBaseStep(under()); face.pose(poseFromExpression(e)); },
    show(on) { face.group.visible = on; },
  };
  return fig.face;
}

/**
 * A painter for the plane under an acting face (ironFigure.js paintedFace, or CAST_KIT person's faceFn): a skin drawn
 * in flat pixels (skinPixels below), hair rows from the top with a fringe, sideburns, a beard. No eyes, brows or
 * mouth. look: { skin, hair: [colour, rows], fringe: [rows of hair in each of the 8 columns], sideburns, beard, goatee,
 * age (the hollows under an old face's eyes), nose (false: none), rows (pixel rows of the face, default 8 or 10) }.
 */
export function faceSkin(look) {
  const cells = skinPixels(look);
  return g => {
    const rows = look.rows ?? (g.h / g.w > 1.1 ? 10 : 8), grid = cells(rows);
    g.r(0, 0, 1, 1, look.skin);
    for (let y = 0; y < rows; y++) for (let x = 0; x < 8; x++) g.r(x / 8, y / rows, 1 / 8 + .004, 1 / rows + .004, grid[y][x]);
  };
}
/**
 * The pixels faceSkin paints, as rows => grid[row][column] of '#rrggbb' (8 columns; 10 rows on the cast's tall heads,
 * 8 on a square one). A skin as a Minecraft skin is drawn: every pixel one flat colour, placed by hand and the same on
 * both sides of the face, never noise. The face rounds off toward its sides and the jaw (darker), the forehead and
 * the bridge of the nose take the light, the cheeks are warmer, the nose is two pixels under the eye line with its
 * underside a shade down, the mouth sits in a slightly darker patch so a thin lip line reads. The reference's faces are
 * built this way (its skins vary 15 % between neighbours; noise on ours read as dirt).
 */
/** The base tone skinPixels paints a face's skin from (a weathered face is darker and warmer): what the head's other
 *  faces are painted in, so the face and the box it is on are one skin (cineFigureSurface.js hairOnBox). */
export function skinToneOf(look) {
  const w = clamp(look.weathered ?? 0); if (!w) return look.skin;
  const n = parseInt(look.skin.slice(1), 16), WARM = [0xe2, 0x68, 0x5c];
  return '#' + [n >> 16, n >> 8 & 255, n & 255].map((v, i) => Math.round(clamp(v * (1 - .07 * w) * (1 - .1 * w) + WARM[i] * .1 * w, 0, 255)).toString(16).padStart(2, '0')).join('');
}
export function skinPixels(look) {
  // shades are of the colour as it is seen (the hex values), not of its linear light: 0.9 is a tenth darker on screen
  const rgbOf = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, WARM = rgbOf('#e2685c');
  const css = (c, k = 1, warm = 0) => '#' + rgbOf(c).map((v, i) => Math.round(clamp((v * k) * (1 - warm) + WARM[i] * warm, 0, 255)).toString(16).padStart(2, '0')).join('');
  // A face of its own (FACIAL_ACTING.md "Every face its own"): weathering moves the whole skin darker and warmer before
  // anything is shaded on it. A look without the round-04 fields paints exactly as before
  const w = clamp(look.weathered ?? 0), skin = w ? css(look.skin, 1 - .07 * w, .1 * w) : look.skin;
  const SIDE = [.92, .965, 1, 1.03]; // from the edge of the face to its middle
  const ownNose = look.nose && typeof look.nose === 'object' ? { w: 2, len: 1, tone: .86, under: .93, bridge: 0, tip: 0, ...look.nose } : null;
  return rows => {
    const eye = Math.round(rows * (look.eyeY ?? (rows > 8 ? .45 : .5))), nose = eye + 1, mouth = Math.floor(rows * (look.mouthY !== undefined ? look.mouthY + .035 : .8)), K = [], WM = [];
    for (let y = 0; y < rows; y++) {
      const kr = [], wr = [];
      for (let x = 0; x < 8; x++) {
        const m = Math.min(x, 7 - x); let k = SIDE[m], warm = 0;
        if (y < eye - 2) k *= 1.03 - .015 * (eye - 2 - y);                  // forehead: lightest just above the brows
        if (y === eye - 1 || y === eye) k *= m === 3 ? 1.02 : .975;          // the eye sockets, the bridge of the nose between them
        if (y === nose && m >= 1 && m <= 2) { k *= 1.03; warm = .14; }       // cheeks
        if (y === nose + 1 && m === 1) warm = .08;
        if (y === nose && m === 3 && look.nose !== false && !ownNose) k *= .86;     // the nose: two pixels
        if (y === nose + 1 && m === 3 && look.nose !== false && !ownNose) k *= .93; // and the shade under it
        if (y >= mouth - 1 && y <= mouth && m >= 2) k *= .95;                // round the mouth
        if (y === rows - 1) k *= .87; else if (y === rows - 2) k *= m === 0 ? .92 : .96; // jaw and chin
        k *= 1 + (hash1(m * 7 + y * 13, 5) - .5) * .04;                      // a hand's unevenness, mirrored
        kr.push(k); wr.push(warm);
      }
      K.push(kr); WM.push(wr);
    }
    // ---- the face's own shape and marks, as shades of the pixels already placed (every one mirrored unless it is a mark
    // of one side: a scar, a mole). Each is a rule a viewer can see at film distance: a pixel a tenth darker or lighter
    const both = (m, y, f, warm = 0) => { if (y < 0 || y >= rows) return; for (const x of new Set([m, 7 - m])) { K[y][x] *= f; WM[y][x] = Math.max(WM[y][x], warm); } };
    if (ownNose) { // width 2 or 4 pixels, 1-3 rows long, `at` rows lower, its tone, the shade under it, a lit bridge between the eyes, a warm tip
      const from = 4 - ownNose.w / 2, n0 = nose + (ownNose.at ?? 0);
      for (let r = 0; r < ownNose.len; r++) for (let m = from; m <= 3; m++) both(m, n0 + r, ownNose.tone, r === ownNose.len - 1 ? .12 * ownNose.tip : 0);
      both(3, n0 + ownNose.len, ownNose.under);
      if (ownNose.bridge) { both(3, eye - 1, 1 + .05 * ownNose.bridge); both(3, eye, 1 + .05 * ownNose.bridge); }
    }
    if (look.soft) for (let y = Math.max(0, mouth - 1); y < rows; y++) for (let x = 0; x < 8; x++) { K[y][x] = 1 - (1 - K[y][x]) * .5; WM[y][x] = Math.max(WM[y][x], .06); }
    const jaw = look.jaw ?? 0; // < 0 narrow (the jaw's corners in shade), > 0 heavy (corners as lit as the chin, a shade under it)
    if (jaw < 0) { const s = look.soft ? .5 : 1; both(0, rows - 1, 1 + .16 * jaw * s, look.soft ? .08 : 0); both(1, rows - 1, 1 + .08 * jaw * s); both(0, rows - 2, 1 + .1 * jaw * s); }
    if (jaw > 0) { both(0, rows - 1, 1 + .08 * jaw); both(1, rows - 1, 1 + .05 * jaw); both(2, rows - 1, 1 - .03 * jaw); both(3, rows - 1, 1 - .05 * jaw); }
    if (look.cheekbones) { const c = clamp(look.cheekbones); both(1, nose, 1 + .05 * c); both(1, nose + 1, 1 - .09 * c); both(2, nose + 1, 1 - .05 * c); }
    if (look.chin) { const c = clamp(look.chin); both(3, rows - 1, 1 + .08 * c); both(3, rows - 2, 1 - .06 * c); }
    if (w) { both(1, nose, 1, .2 * w); both(2, nose, 1, .2 * w); both(3, nose, 1, .1 * w); } // sun on the cheeks and the nose
    const age = look.age === true ? 1 : look.age ?? 0;
    if (age >= 2) { both(0, eye, .9); both(1, mouth - 1, .91); }                   // crow's feet; the lines beside the mouth
    if (age >= 3) { both(2, Math.max(1, eye - 3), .93); both(3, Math.max(1, eye - 3), .94); both(1, rows - 2, .9); } // a line across the forehead; jowls
    // a face of its own stays a closed shape (the user, 2026-12-04: "some people's face has noticeable gap in there face
    // ... This needs to be avoided"): no pixel on its edge (its sides, its jaw) is shaded so far under the one inside it
    // that it reads as cut away. A narrow jaw, a hollow cheek or a line at the eye's corner is a shade, never a missing pixel
    if (ownNose || look.jaw || look.cheekbones || look.chin || w || age >= 2) {
      const keep = CLOSED.keep, R = rows - 1;
      const hold = (x, y, ix, iy) => { K[y][x] = Math.max(K[y][x], keep * K[iy][ix]); WM[y][x] = Math.max(WM[y][x], WM[iy][ix]); }; // the shade and the warmth (sun on a cheek lifts a dark skin's luma) of the pixel inside
      for (let y = 0; y < rows; y++) { hold(0, y, 1, y); hold(7, y, 6, y); }
      for (let x = 0; x < 8; x++) hold(x, R, x, R - 1);
    }
    const pale = c => '#' + rgbOf(c).map((v, i) => Math.round(clamp(lerp(v, [236, 196, 186][i], .5), 0, 255)).toString(16).padStart(2, '0')).join('');
    const grid = K.map((kr, y) => kr.map((k, x) => css(skin, k, WM[y][x])));
    const put = (x, y, c) => { if (y >= 0 && y < rows && x >= 0 && x < 8) grid[y][x] = c; };
    const vary = (c, x, y) => css(c, 1 + (hash1(Math.min(x, 7 - x) * 5 + y * 11, 9) - .5) * .09);
    // marks of one side
    if (look.freckles) for (const [x, dy] of [[1, 0], [6, 1], [2, 1], [5, 0], [3, 0], [4, 1], [1, 1], [6, 0]].slice(0, look.freckles)) put(x, nose + dy, css(grid[nose + dy][x], .9, .18));
    if (look.mole) put(look.mole[0], look.mole[1], css(grid[look.mole[1]]?.[look.mole[0]] ?? skin, .6));
    if (look.stubble) { const st = beardColour(look.stubble, skin); for (let y = mouth - 1; y < rows; y++) for (let x = 0; x < 8; x++) put(x, y, mix(grid[y][x], st, .38)); }
    if (look.scar) { const s = look.scar === 'R' ? 1 : 0, path = look.scar === 'brow' ? [[2, eye - 2], [2, eye - 1], [3, eye + 1]] : [[s ? 6 : 1, eye + 1], [s ? 6 : 1, nose + 1], [s ? 5 : 2, nose + 2]]; for (const [x, y] of path) if (grid[y]?.[x] && !(look.stubble && y >= mouth - 1)) put(x, y, pale(grid[y][x])); } // it ends where the stubble begins: a pale scar through a dark beard read as a hole in the face
    // hair: `hair: [colour, rows]` from the top; `fringe: [n0..n7]` gives each column its own depth (a parting, tufts,
    // locks down the sides of the face). Keep bare skin above the brows: they rise 0.7 px (FACIAL_ACTING.md section 7)
    if (look.hair) { const [c, n] = look.hair, depth = look.fringe ?? [n + 1, n, n, n, n, n, n, n + 1]; for (let x = 0; x < 8; x++) for (let y = 0; y < depth[x]; y++) put(x, y, vary(c, x, y)); }
    if (look.sideburns) for (let y = 2; y < rows - 3; y++) { put(0, y, vary(look.sideburns, 0, y)); put(7, y, vary(look.sideburns, 7, y)); }
    if (look.beard) { // along the jaw only, the mouth left on skin; never the skin's own brightness (a patch on a block)
      const b = beardColour(look.beard, skin);
      for (const [x, y] of beardCells(look.beardStyle, rows, mouth)) put(x, y, vary(b, x, y));
    }
    if (look.moustache) { const b = beardColour(look.moustache, skin); for (const x of [2, 3, 4, 5]) put(x, mouth - 1, vary(b, x, mouth - 1)); }
    if (look.goatee) { put(3, rows - 1, vary(look.goatee, 3, rows - 1)); put(4, rows - 1, vary(look.goatee, 4, rows - 1)); }
    if (age) { // the hollows under an old man's eyes, on bare skin only: put over stubble or a beard they were holes in it
      const bearded = new Set(look.beard ? beardCells(look.beardStyle, rows, mouth).map(([x, y]) => x + ',' + y) : []);
      const hollow = (x, k) => { if (!(look.stubble && nose >= mouth - 1) && !bearded.has(x + ',' + nose)) put(x, nose, css(skin, k)); };
      hollow(1, .93); hollow(2, .955); hollow(5, .955); hollow(6, .93);
    }
    return grid;
  };
}
/** Two colours mixed: k of the second. */
function mix(a, b, k) { const A = rgbOfHex(a), B = rgbOfHex(b); return hexOfRgb(A.map((v, i) => lerp(v, B[i], k))); }
/** The pixels a beard covers ([column, row]): 'jaw' (the films' beard: the bottom row and the corners above it),
 *  'full' (jaw and chin, up beside the mouth), 'chops' (mutton chops: down the sides to the jaw's corners, the chin
 *  bare), 'chin' (a chin beard). */
function beardCells(style = 'jaw', rows, mouth) {
  const c = [];
  if (style === 'full') { for (let y = mouth; y < rows; y++) for (let x = 0; x < 8; x++) c.push([x, y]); for (const x of [0, 1, 6, 7]) c.push([x, mouth - 1]); for (const x of [0, 7]) c.push([x, mouth - 2]); }
  else if (style === 'chops') { for (let y = Math.max(2, mouth - 4); y < rows; y++) for (const x of [0, 7]) c.push([x, y]); for (let y = mouth - 1; y < rows; y++) for (const x of [1, 6]) c.push([x, y]); }
  else if (style === 'chin') { for (const x of [2, 3, 4, 5]) c.push([x, rows - 1]); for (const x of [3, 4]) c.push([x, rows - 2]); }
  else { for (let x = 0; x < 8; x++) c.push([x, rows - 1]); for (const x of [0, 1, 6, 7]) c.push([x, rows - 2]); }
  return c;
}

/** Luma (0-255, Rec. 709 of the display values) of a '#rrggbb' colour: what the guide's contrast numbers are in. */
export function luma(hex) { const n = parseInt(String(hex).slice(1), 16); return .2126 * (n >> 16) + .7152 * (n >> 8 & 255) + .0722 * (n & 255); }
/** A beard's colour against a skin: kept if it is 35 or more of luma away from the skin, else pushed away (a dark
 *  beard to 0.6 of the skin's luma, a pale one to 45 above it): a beard as bright as the skin is a second face. */
export function beardColour(beard, skin) {
  const lb = luma(beard), ls = luma(skin); if (Math.abs(lb - ls) >= 35) return beard;
  const want = lb > ls + 8 ? Math.min(250, ls + 48) : ls * .6, k = want / Math.max(1, lb), n = parseInt(beard.slice(1), 16);
  return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(clamp(v * k, 0, 255)).toString(16).padStart(2, '0')).join('');
}
/** rows => grid[row][column]: true where faceSkin paints hair or beard (a brow over those pixels is lost). opts.all:
 *  the goatee too (it was left out of the brows' mask, which only looks at the top of the face). */
export function hairMask(look, opts = {}) {
  return rows => {
    const g = Array.from({ length: rows }, () => new Array(8).fill(false)), put = (x, y) => { if (y >= 0 && y < rows && x >= 0 && x < 8) g[y][x] = true; };
    if (look.hair) { const n = look.hair[1], depth = look.fringe ?? [n + 1, n, n, n, n, n, n, n + 1]; for (let x = 0; x < 8; x++) for (let y = 0; y < depth[x]; y++) put(x, y); }
    if (look.sideburns) for (let y = 2; y < rows - 3; y++) { put(0, y); put(7, y); }
    const mouth = Math.floor(rows * (look.mouthY !== undefined ? look.mouthY + .035 : .8));
    if (look.beard) for (const [x, y] of beardCells(look.beardStyle, rows, mouth)) put(x, y);
    if (look.moustache) for (const x of [2, 3, 4, 5]) put(x, mouth - 1);
    if (look.goatee && opts.all) { put(3, rows - 1); put(4, rows - 1); }
    return g;
  };
}
/** What a face needs to read, as numbers (FACIAL_ACTING.md section 2). Luma ratios are of the colours as given. */
export const DESIGN_RULES = Object.freeze({
  lip: .15,            // the lip line and the open mouth: this share of the skin's luma at most (the reference's core: 0.03)
  brow: [.15, .35],    // a brow as given: between these shares of the skin (on screen 0.10-0.30; the reference 0.16-0.21). Under the floor it is black tape
  browHue: 25,         // ... or lighter, when its hue is this many degrees from the skin's (the reference's fair face: orange brows at 0.8)
  browThick: .5,       // px at most (the reference: 0.35-0.45)
  irisSat: .6,         // an iris is judged by colour: saturation at least this (the reference: 1.0 and 0.51 on screen),
  irisMax: 70,         //   its strongest channel at least this as given (the reference on screen: 153, 78, 82; a green that passes on luma alone is nearly black),
  irisLuma: .55,       //   and no brighter than this share of the skin (the reference on screen: 0.18-0.51)
  sclera: 1.3,         // the whites as given: this many times the skin's luma at least (grey whites are not whites)
  beard: 35, hair: 40, browClear: .3,
  cover: .15,          // the share of a brow that may lie on hair (its tail at a temple lock)
});
/**
 * Can this face act? Checks a look before anything is built or rendered:
 *   BROW     in some emotion of the catalogue a brow lies over hair pixels of the skin (a raised brow under a fringe is
 *            gone), or closer than 0.3 px under an edge given in `hairline` (px from the top of the face that a hair
 *            piece, a band or a brim reaches down to)
 *   CONTRAST the lip line is not dark enough; the brows are paler than the rule or black (they are the hair's colour,
 *            0.15-0.35 of the skin, or of another hue); the irises have no colour or are too pale; the whites are grey;
 *            the beard or the hair is the skin's brightness
 *   BROW     also: a brow thicker than 0.5 px
 * look: what faceSkin and installActingFace take. opts: { size: [w, h] of the face, hairline, emotions }.
 * Returns [{ kind, emotion?, text }]: empty when the face can act.
 */
export function auditFaceDesign(look, { size = [.5, .625], hairline = 0, emotions = Object.keys(EMOTIONS), rules = {} } = {}) {
  const R = { ...DESIGN_RULES, ...rules }, out = [], [W, H] = size, rows = look.rows ?? (H / W > 1.1 ? 10 : 8), mask = hairMask(look)(rows);
  const face = createActingFace(look, { size }), L = face.layout, ls = luma(look.skin ?? '#d9a47c');
  const say = (kind, text, emotion) => { if (!out.some(o => o.kind === kind && o.text === text)) out.push({ kind, text, ...(emotion ? { emotion } : {}) }); };
  for (const [name, colour] of [['lip line', L.lip], ['open mouth', L.mouth]]) { const k = luma(colour) / ls; if (k > R.lip) say('CONTRAST', `the ${name} (${colour}) is ${k.toFixed(2)} of the skin's brightness (${R.lip} at most): it will not read`); }
  const kb = luma(L.brow) / ls, brow = rgbOfHex(L.brow), skinRgb = rgbOfHex(look.skin ?? '#d9a47c');
  if (kb < R.brow[0]) say('CONTRAST', `the brows (${L.brow}) are ${kb.toFixed(2)} of the skin's brightness (${R.brow[0]} at least): black tape; a brow is the hair's colour`);
  else if (kb > R.brow[1] && !(hueGap(brow, skinRgb) >= R.browHue && saturationOf(brow) >= .35)) say('CONTRAST', `the brows (${L.brow}) are ${kb.toFixed(2)} of the skin's brightness (${R.brow[1]} at most, unless their hue is ${R.browHue} degrees off the skin's): they will not read`);
  if ((look.browThick ?? 0) > R.browThick) say('BROW', `the brows are ${look.browThick} px thick (${R.browThick} at most: the reference's are 0.35-0.45)`);
  const iris = rgbOfHex(L.iris), ki = luma(L.iris) / ls;
  if (saturationOf(iris) < R.irisSat || Math.max(...iris) < R.irisMax) say('CONTRAST', `the irises (${L.iris}) have no colour to show: saturation ${saturationOf(iris).toFixed(2)} (${R.irisSat} at least), strongest channel ${Math.max(...iris)} (${R.irisMax} at least)`);
  else if (ki > R.irisLuma) say('CONTRAST', `the irises (${L.iris}) are ${ki.toFixed(2)} of the skin's brightness (${R.irisLuma} at most)`);
  if (luma(L.sclera) / ls < R.sclera) say('CONTRAST', `the whites (${L.sclera}) are ${(luma(L.sclera) / ls).toFixed(2)} x the skin (${R.sclera} at least): grey whites`);
  if (look.beard && Math.abs(luma(beardColour(look.beard, look.skin)) - ls) < R.beard) say('CONTRAST', 'the beard is as bright as the skin');
  if (look.hair && Math.abs(luma(look.hair[0]) - ls) < R.hair) say('CONTRAST', `the hair (${look.hair[0]}) is within ${R.hair} of the skin's luma: the face has no frame`);
  if (look.nose && typeof look.nose === 'object') { // a nose of its own (round 04): it ends above the row the mouth's line is in
    const n0 = Math.round(rows * (look.eyeY ?? (rows > 8 ? .45 : .5))) + 1 + (look.nose.at ?? 0), n1 = n0 + (look.nose.len ?? 1) - 1, line = Math.floor(rows * L.mouthY);
    if (n1 >= line) say('NOSE', `the nose (rows ${n0}-${n1}) runs into the row the mouth's line is in (${line}): lower the mouth (mouthY), raise the eyes (eyeY) or shorten it`);
  }
  const px = W / 8, top = H / 2 / px; // px from the face's centre to its top edge
  for (const e of emotions) {
    face.pose(emotionPose(e));
    for (const eye of face.eyes) {
      const b = eye.brow, a = b.rotation.z, hw = b.scale.x / px / 2, ht = b.scale.y / px / 2, cx = b.position.x / px, cy = b.position.y / px;
      let lost = 0, n = 0, highest = -Infinity;
      for (let i = 0; i <= 8; i++) { // nine points along the brow's upper edge, in pixels of the face from its top-left corner
        const u = (i / 8 * 2 - 1) * hw, x = cx + u * Math.cos(a) - ht * Math.sin(a), y = cy + u * Math.sin(a) + ht * Math.cos(a);
        const col = Math.floor(x + 4), row = Math.floor(top - y); n++; highest = Math.max(highest, y);
        if (col < 0 || col > 7 || row < 0 || mask[Math.min(rows - 1, row)]?.[col]) lost++;
      }
      if (lost / n > R.cover) say('BROW', `${e}: ${Math.round(lost / n * 100)} % of a brow lies on hair pixels (keep the fringe above it: its top edge is ${(top - highest).toFixed(1)} px down the face)`, e);
      else if (hairline && top - highest < hairline + R.browClear) say('BROW', `${e}: a brow's top is ${(top - highest).toFixed(2)} px down the face, the hair or brim reaches ${hairline} px (${R.browClear} px of skin needed between)`, e);
    }
  }
  return out;
}

// ------------------------------------------------------------------ every face its own, fitted to the character
// The user, 2026-12-04: "The faces of different people are too similar ... You need to have more variations in faces
// and the faces should fit the setup of the character." Until round 04 every acting face was built on one layout and
// one skin rule; two people differed in colours only (episode 1's Selene and Maren: the same face, another iris and
// hair). FACIAL_ACTING.md "Every face its own" has the axes, the rules from a setup to a face, and the cast check.

/** A resting bearing: how a person carries the face under every expression (look.bearing, added to each pose). The
 *  lords' bearing of episode 1 is `stern`. Lids are a share of what the eye still shows; lengths px; angles degrees. */
/**
 * A face is one closed shape (the user, 2026-12-04, on act VII of the test: "some people's face has noticeable gap in
 * there face like this one. This needs to be avoided"). What a face of its own may not do to its outline:
 *   keep    the share of the pixel inside it that a pixel on the face's edge keeps at least (skinPixels holds a face of
 *           its own to it: a narrow jaw darkened its corners to 0.73)
 *   corner  the check's floor for the same: under it a pixel on the edge reads as cut out of the face
 *   out     px a piece may stand outside the face's side and still be part of its outline (a layer off the head)
 */
export const CLOSED = Object.freeze({ keep: .91, corner: .86, out: .1 });
/**
 * Is the face a closed shape? Checks a look and what is built round it, with no browser:
 *   HOLE    a pixel of the skin that is not an opaque colour: the head or what is behind it shows through
 *   CORNER  a pixel on the face's edge (its sides, the jaw) under CLOSED.corner of the one inside it: at film distance
 *           it reads as a pixel cut away (hair and beard pixels are not judged: they are another colour by design)
 *   PIECES  the head is built from more than its one box: anything on it that is not its box, the plane of its skin,
 *           the acting face's pieces or a thing worn (userData.worn: a crown, a band, a cap) is a piece of its shape.
 *           The user, 2026-12-04, on the queen's face at 0:47 (side hair built as boxes that ended beside her mouth):
 *           "I think it is caused by the head is made using more than one piece ... let's make sure we don't make the
 *           head using more than one piece". Hair, jaw, cheeks and chin are painted on the one box, as the game's are
 *   NOTCH   a piece standing more than CLOSED.out px outside the face's side (side hair, a hood, a lock) that ends, or
 *           starts, between the brows and the jaw: the outline steps in under it, and the face below reads as a block
 *           with a step cut out of it (the queen of the test, round 04: side hair 0.38 px outside her face that ended
 *           at row 7.9 of 10, beside her mouth). A piece may stand out above the brows (a crown, a band, the top of the
 *           hair) or run the whole way down to the jaw; side hair that ends on the cheek lies inside the outline.
 * opts: { size: the face [w, h] (m), pieces: [{ name, x0, x1, y0, y1, worn }] in face px (x from the face's left as the
 * viewer sees it, 0-8, outside it < 0 or > 8; y rows from its top) — facePieces() turns boxes on a head into them,
 * headPieces() reads them off a built figure }.
 * Returns [{ kind, at, text }]: nothing when the face is closed.
 */
export function auditFaceClosed(look, { size = [.5, .625], pieces = [], rows: rowsIn } = {}) {
  const rows = rowsIn ?? look.rows ?? (size[1] / size[0] > 1.1 ? 10 : 8), out = [];
  const grid = skinPixels(look)(rows), hair = hairMask(look, { all: true })(rows);
  const shape = look.scar || look.mole || look.freckles ? skinPixels({ ...look, scar: undefined, mole: undefined, freckles: undefined })(rows) : grid; // marks are not the outline
  const opaque = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
  for (let y = 0; y < rows; y++) for (let x = 0; x < 8; x++) if (!opaque(grid[y]?.[x])) out.push({ kind: 'HOLE', at: [x, y], text: `the skin's pixel at column ${x}, row ${y} is ${JSON.stringify(grid[y]?.[x])}, not a colour: the face is see-through there` });
  if (out.length) return out;
  const lum = c => { const n = parseInt(c.slice(1), 16); return .299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255); };
  const pairs = [];
  for (let y = 0; y < rows; y++) pairs.push([0, y, 1, y], [7, y, 6, y]);
  for (let x = 0; x < 8; x++) pairs.push([x, rows - 1, x, rows - 2]);
  for (const [x, y, ix, iy] of pairs) {
    if (hair[y][x] || hair[iy][ix]) continue;
    const r = lum(shape[y][x]) / Math.max(1, lum(shape[iy][ix]));
    if (r < CLOSED.corner) out.push({ kind: 'CORNER', at: [x, y], text: `the pixel at column ${x}, row ${y}, on the face's edge, is ${r.toFixed(2)} of the one inside it (${CLOSED.corner} at least): it reads as cut out of the face` });
  }
  const shaped = pieces.filter(p => !p.worn);
  if (shaped.length) out.push({ kind: 'PIECES', at: null, text: `the head is built from ${shaped.length + 1} pieces: its box and ${shaped.map(p => p.name ?? 'a box').join(', ')}. A head is one box, its hair, jaw, cheeks and chin painted on it (the user, 2026-12-04: "let's make sure we don't make the head using more than one piece")` });
  const eyeRow = rows * (look.eyeY ?? (rows > 8 ? .45 : .5)), brows = eyeRow - 1.3; // the brow line, a little over the brows at rest
  for (const p of pieces) {
    const outside = p.x0 < -CLOSED.out || p.x1 > 8 + CLOSED.out; if (!outside || p.y0 >= rows || p.y1 <= 0) continue;
    for (const [edge, end] of [[p.y1, 'ends'], [p.y0, 'starts']]) if (edge > brows + .05 && edge < rows - .1) {
      out.push({ kind: 'NOTCH', at: [p.x0 < 0 ? 0 : 7, edge], text: `${p.name ?? 'a piece'} stands ${Math.max(-p.x0, p.x1 - 8).toFixed(2)} px outside the face's side and ${end} at row ${edge.toFixed(2)} of ${rows}, between the brows (${brows.toFixed(1)}) and the jaw: the outline steps there, a notch cut out of the face (keep it inside the outline, or run it to the jaw)` });
    }
  }
  return out;
}
/**
 * Boxes built on a head, as the pieces auditFaceClosed reads: those whose front comes to the face's plane (within
 * `near` m), in face px. size: the head [w, h, d]; boxes: [{ name, size: [w, h, d], at: [x, y, z] }] in the head's own
 * space (x across, y up from the bottom of the face, the face toward -z, as on a cast figure's head).
 */
export function facePieces([hw, hh, hd], boxes, { rows = hh / hw > 1.1 ? 10 : 8, near = .03 } = {}) {
  const px = hw / 8, rh = hh / rows, out = [];
  for (const b of boxes) {
    const [w, h, d] = b.size, [x, y, z] = b.at;
    if (z - d / 2 > -hd / 2 + near) continue; // behind the face's plane: the back of the head
    out.push({ name: b.name, worn: !!b.worn, x0: (x - w / 2 + hw / 2) / px, x1: (x + w / 2 + hw / 2) / px, y0: (hh - (y + h / 2)) / rh, y1: (hh - (y - h / 2)) / rh });
  }
  return out;
}

/**
 * What a built figure's head is made of, as auditFaceClosed reads it (pieces in face px): every visible mesh on
 * fig.head except its own box (the head's size), the planes of its skin (as big as its front, on it) and the acting
 * face's pieces. A thing worn (userData.worn on it or on a parent: a crown, a band, a cap) is { worn: true }; anything
 * else is a piece of the head's shape, which a head must not have.
 */
export function headPieces(fig) {
  const [hw, hh, hd] = fig.spec?.head?.size ?? [.5, .625, .5], rows = hh / hw > 1.1 ? 10 : 8, px = hw / 8, rh = hh / rows, out = [];
  fig.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(fig.head.matrixWorld).invert(), M = new T.Matrix4(), b = new T.Box3();
  fig.head.traverse(o => {
    if (!o.isMesh || !o.geometry) return;
    let worn = false, name = o.name;
    for (let q = o; q && q !== fig.head; q = q.parent) { if (q.visible === false || q.userData?.actingFace) return; worn ||= !!q.userData?.worn; name ||= q.name; }
    o.geometry.boundingBox ?? o.geometry.computeBoundingBox();
    b.copy(o.geometry.boundingBox).applyMatrix4(M.multiplyMatrices(inv, o.matrixWorld));
    const w = b.max.x - b.min.x, h = b.max.y - b.min.y, d = b.max.z - b.min.z, near = (a, c) => Math.abs(a - c) < .012;
    if (near(w, hw) && near(h, hh) && near(d, hd)) return;                                                // its box
    if (d < .002 && near(w, hw) && near(h, hh) && b.max.z <= -hd / 2 + .001 && b.min.z >= -hd / 2 - .012) return; // its skin
    out.push({ name: name || 'a box', worn, x0: (b.min.x + hw / 2) / px, x1: (b.max.x + hw / 2) / px, y0: (hh - b.max.y) / rh, y1: (hh - b.min.y) / rh });
  });
  return out;
}

export const BEARINGS = Object.freeze({
  none: Object.freeze({}),
  superior: Object.freeze({ lidU: .2, browY: -.06, smile: -.1, headPitch: .06 }),           // the chin up, the lids low: he looks down at you
  stern: Object.freeze({ lidU: .16, browY: -.22, browTilt: 8, smile: -.12 }),               // episode 1's LORD_BEARING: authority
  thinSmile: Object.freeze({ lidU: .18, lidL: .06, smile: .26, smirk: .32, browAsym: .14, mouthW: -.3 }), // pleased with something you do not know
  wary: Object.freeze({ lidU: .06, lidL: .16, browY: -.08, browTilt: 4 }),                  // lower lids up: watching, weighing
  grim: Object.freeze({ lidU: .24, lidL: .14, browY: -.3, browTilt: 9, smile: -.22 }),      // a squint that never leaves him
  open: Object.freeze({ lidU: -.1, browY: .14, browTilt: -4 }),                             // wide eyes, brows up: young, unguarded
  weary: Object.freeze({ lidU: .3, browY: .04, browTilt: -8, smile: -.2, headPitch: -.04 }),// heavy lids, the brows' inner ends up
  kind: Object.freeze({ lidL: .12, browY: .08, browTilt: -3, smile: .2 }),                  // a smile that lives in the lower lids
  composed: Object.freeze({ lidU: .1, browY: -.03, smile: .05 }),                           // nothing given away
});
/** Hairlines for a tall face of 10 rows (rows of hair in each of the 8 columns, faceSkin's `fringe`). All keep 1.4 px
 *  of bare skin over the brows at the default eye line (auditFaceDesign's BROW rule). */
export const FRINGES = Object.freeze({
  straight: [2, 1, 1, 1, 1, 1, 1, 2], partL: [3, 2, 2, 1, 1, 1, 1, 2], partR: [2, 1, 1, 1, 1, 2, 2, 3], peak: [2, 1, 1, 2, 2, 1, 1, 2],
  swept: [2, 2, 1, 1, 1, 1, 1, 1], tufts: [2, 1, 2, 1, 1, 2, 1, 2], long: [7, 2, 1, 1, 1, 1, 2, 7], longPart: [7, 2, 2, 1, 1, 1, 1, 7],
  bangs: [3, 2, 2, 2, 2, 2, 2, 3], receding: [1, 1, 0, 0, 0, 0, 1, 1], highPeak: [1, 0, 0, 1, 1, 0, 0, 1], bald: [0, 0, 0, 0, 0, 0, 0, 0],
});
/**
 * Where a person comes from: the skins, hair and irises a film's peoples are drawn from (a film names its own; these are
 * a start). Every skin is luma 110-185 (the reference's skins in one frame: 80-180), hair is 40 or more of luma off the
 * skin it goes with (faceFor picks one that is), irises pass DESIGN_RULES on that skin (faceFor checks).
 */
export const ORIGINS = Object.freeze({
  north: { skin: ['#e6bca8', '#dcae96', '#d2a48c'], hair: ['#a86838', '#8a5a2c', '#6a4630', '#b04a24', '#4a3a30'], iris: ['#1d4fa0', '#2a4c94', '#3a3aa8', '#13607a'] },
  heartland: { skin: ['#cf9670', '#c48a66', '#d8a07c'], hair: ['#5a3418', '#3a2414', '#2a1b15', '#6a4628'], iris: ['#00468c', '#0b5a30', '#1b348f', '#4a1a8a'] },
  south: { skin: ['#b07a58', '#a87050', '#bc8660'], hair: ['#1a1210', '#2a1a12', '#140e0c', '#3a2416'], iris: ['#0a5a5a', '#4a1a8a', '#0b4a20', '#1a3a8a'] },
  east: { skin: ['#dcae88', '#d0a27e', '#e2b894'], hair: ['#141014', '#1e1616', '#2a1e1a'], iris: ['#3a1a7a', '#1a2a7a', '#0a4a4a', '#5a1a6a'] },
  steppe: { skin: ['#bc8858', '#b07e52', '#c49062'], hair: ['#181410', '#2a2018', '#3a2a18'], iris: ['#0a5a48', '#1a3a8a', '#4a2a8a'] },
  desert: { skin: ['#9c6a48', '#946244', '#a6704c'], hair: ['#100c0a', '#1a1210', '#2a1e16'], iris: ['#4a1a8a', '#0a3a6a', '#164a2a', '#5a1a5a'] },
});
/**
 * What a role does to a face, and why (FACIAL_ACTING.md, the table). Lengths in px, added to the layout; `eyeH`,
 * `irisH` and `mouth` as shares (-0.2: a fifth smaller); bearing: the role's own (a temperament overrides it).
 */
export const ROLE_RULES = Object.freeze({
  // rulers look like rulers (film/README.md guideline 9): narrower eyes and smaller irises, full brows, no glint, the
  // chin carried up; groomed, never weathered
  ruler: { bearing: 'superior', eyeH: -.18, irisH: -.18, brow: .05, glint: false, groomed: true, nose: { len: 2, bridge: 1 }, beards: ['full', 'jaw', 'chin', 'full'] },
  // a court that lives by favour: a guarded, knowing face; finer, arched or flared brows; a small mouth
  court: { bearing: 'thinSmile', eyeH: -.1, eyeDX: -.12, browArch: -.12, brow: -.04, mouth: -.12, groomed: true, beards: ['none', 'moustache', 'goatee', 'none'] },
  // counsel: eyes that weigh you, set close, a long nose, lower lids up
  counsel: { bearing: 'wary', eyeH: -.15, eyeW: -.15, eyeDX: -.2, mouth: -.1, groomed: true, nose: { len: 3, w: 2 }, beards: ['none', 'moustache', 'goatee', 'none'] },
  // a lord of a realm: authority, a heavy jaw, a broad nose, full brows
  lord: { bearing: 'stern', eyeH: -.16, irisH: -.12, brow: .06, jaw: .55, glint: false, nose: { w: 4 }, beards: ['full', 'jaw', 'chops', 'full'] },
  // a soldier: the weather and the squint of a life outdoors; brows set low on the eyes
  soldier: { bearing: 'grim', browGap: -.05, life: 'war' },
  // an elder or regent: years of office: heavy lids, the brows' inner ends up
  elder: { bearing: 'weary', beards: ['full', 'goatee', 'none', 'moustache'] },
  common: { bearing: 'none' },
});
const ROLE_OF = { emperor: 'ruler', empress: 'ruler', king: 'ruler', queen: 'ruler', prince: 'ruler', princess: 'ruler', ruler: 'ruler',
  consort: 'court', courtier: 'court', schemer: 'court', lady: 'court', spy: 'court', court: 'court',
  adviser: 'counsel', advisor: 'counsel', chancellor: 'counsel', scholar: 'counsel', priest: 'counsel', counsel: 'counsel',
  lord: 'lord', duke: 'lord', general: 'lord', regent: 'elder', elder: 'elder', sage: 'elder',
  soldier: 'soldier', veteran: 'soldier', recruit: 'soldier', guard: 'soldier', captain: 'soldier', scout: 'soldier', archer: 'soldier' };
const TEMPER = { proud: 'superior', haughty: 'superior', superior: 'superior', stern: 'stern', severe: 'stern', cunning: 'thinSmile', sly: 'thinSmile', scheming: 'thinSmile',
  wary: 'wary', suspicious: 'wary', watchful: 'wary', grim: 'grim', hard: 'grim', eager: 'open', naive: 'open', open: 'open', frightened: 'open', timid: 'open',
  weary: 'weary', tired: 'weary', sad: 'weary', kind: 'kind', warm: 'kind', gentle: 'kind', calm: 'composed', composed: 'composed', serene: 'composed', cold: 'composed' };
const pick = (list, r) => list[Math.floor(r * list.length) % list.length];
/**
 * A face for a character's setup: { role, rank, age, sex, temperament, life, origin, story } -> a look (what faceSkin
 * and installActingFace take). role: emperor, queen, consort, schemer, adviser, chancellor, lord, regent, soldier,
 * veteran, recruit, ... (ROLE_RULES); rank: 'high' | 'low'; age: years; sex: 'm' | 'f'; temperament: proud, stern,
 * cunning, wary, grim, eager, weary, kind, calm (a resting bearing, BEARINGS); life: 'court' | 'field' | 'war' | 'sea' |
 * 'study'; origin: a key of ORIGINS (or { skin, hair, iris } lists of the film's own).
 * The look is a starting point to make individual by hand. opts: { seed (two people of one setup: two seeds), size
 * (the face, default the cast's tall head), apart (looks it must differ from: other seeds are tried until it does, by
 * VARIETY_RULES.minShape features of shape), hairline (px of the face a hair piece, a band or a brim covers from the
 * top: the eye line is lowered until the brows clear it in every emotion) }. The look carries `setup` and `seed`.
 */
export function faceFor(setup = {}, { seed = 1, size = [.5, .625], apart = [], tries = 60, hairline = 0 } = {}) {
  let best = null, bestN = -1;
  for (let i = 0; i < Math.max(1, tries); i++) {
    const look = oneFace(setup, seed + i * 7.31, size, hairline);
    if (!apart.length) return look;
    const n = Math.min(...apart.map(o => faceDistance(look, o.look ?? o, { size, sizeB: o.size }).shape.length));
    if (n >= VARIETY_RULES.minShape) return look;
    if (n > bestN) { bestN = n; best = look; }
  }
  return best;
}
/** A nose painted on the skin ends above the row the mouth's line is drawn in: a long one lowers the mouth (to 0.84 of the
 *  face at most), and is shortened if it still does not fit; `at` (rows lower) gives way first. Changes nose; returns { mouthY }. */
function fitNose(nose, eyeY, mouthY, rows) {
  const eyeRow = Math.round(rows * eyeY), need = eyeRow + 1 + (nose.at ?? 0) + nose.len; // the mouth line's row must be this or lower
  if (Math.floor(rows * mouthY) < need) mouthY = Math.min(rows > 8 ? .84 : .86, (need + .1) / rows);
  const room = Math.floor(rows * mouthY) - eyeRow - 1;
  nose.at = Math.max(0, Math.min(nose.at ?? 0, room - 1)); nose.len = Math.max(1, Math.min(nose.len, room - nose.at));
  return { mouthY };
}
function oneFace(setup, seed, size, hairline = 0) {
  // a seeded choice per axis; the setup is part of the seed, so two setups with one seed are not given the same choices
  const key = [setup.role, setup.age, setup.sex, setup.temperament, setup.life, typeof setup.origin === 'string' ? setup.origin : ''].join('|');
  let h = 0; for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 9973;
  const r = n => hash1(n * 3.17 + 1.3, seed + h * .0137), j = (n, opts) => pick(opts, r(n));
  const role = ROLE_OF[String(setup.role ?? '').toLowerCase()] ?? (ROLE_RULES[setup.role] ? setup.role : 'common'), R = ROLE_RULES[role];
  const age = setup.age ?? 32, female = /^f/i.test(setup.sex ?? 'm'), life = setup.life ?? R.life ?? (role === 'ruler' || role === 'court' || role === 'counsel' ? 'court' : 'field');
  const tall = size[1] / size[0] > 1.1, O = typeof setup.origin === 'object' ? setup.origin : ORIGINS[setup.origin] ?? ORIGINS.heartland;
  const veteran = /veteran|captain/i.test(setup.role ?? '') || (role === 'soldier' && age >= 36), recruit = /recruit/i.test(setup.role ?? '') || (role === 'soldier' && age < 22);
  const high = setup.rank === 'high' || role === 'ruler' || role === 'lord', groomed = R.groomed || high;
  // ---- colour (the last lever): the skin from the origin, paler for an indoor life, darker and warmer for a field one
  let skin = j(1, O.skin);
  if (life === 'court' || life === 'study') skin = hexOfRgb(rgbOfHex(skin).map(v => v * 1.04 + 3));
  if (luma(skin) > 172) { const k = 172 / luma(skin); skin = hexOfRgb(rgbOfHex(skin).map(v => v * k)); } // the whites must stand 1.3 x over it (DESIGN_RULES.sclera)
  const weathered = life === 'sea' ? .9 : life === 'war' ? (veteran ? .85 : recruit ? .25 : .55) : life === 'field' ? .45 : 0;
  // hair: from the origin, greyed with age; the first that stands 40 of luma off the skin
  const grey = age >= 70 ? .85 : age >= 56 ? .5 : age >= 46 ? .2 : 0, ls = luma(skin);
  const hairs = [...O.hair.slice(Math.floor(r(2) * O.hair.length)), ...O.hair].map(h => grey ? mix(h, '#dcdad4', grey) : h);
  const hair = hairs.find(h => Math.abs(luma(h) - ls) >= 44) ?? (luma(hairs[0]) > ls ? '#f0eee8' : '#1a1410');
  const irises = [...O.iris.slice(Math.floor(r(3) * O.iris.length)), ...O.iris, '#3a1a8a', '#1a3a8a'];
  const iris = irises.find(c => { const v = rgbOfHex(c); return saturationOf(v) >= DESIGN_RULES.irisSat && Math.max(...v) >= DESIGN_RULES.irisMax && luma(c) / ls <= DESIGN_RULES.irisLuma - .03; }) ?? '#2a1a7a';
  // ---- the layout: the seed's own proportions, then what age, sex and role do to them
  const eyeYBase = tall ? .45 : .5, look = { skin, iris, hair: [hair, 1] };
  let eyeW = 2 + j(4, [-.2, 0, .2]), eyeH = (tall ? 2 : 1.5) * (1 + j(5, [-.08, 0, .08])), eyeDX = 2 + j(6, [-.25, 0, .25]), eyeY = eyeYBase + j(7, [-.025, 0, .025]);
  let irisW = 1 + j(8, [0, 0, .15]), irisH = (tall ? 1.5 : 1.15) * (1 + j(9, [-.1, 0, .1])), irisIn = j(10, [0, .22, .4]);
  let browW = 2.1 + j(11, [-.2, 0, .25]), browThick = (female ? .36 : .45) + j(12, [-.04, 0, .04]), browGap = .12 + j(13, [-.06, 0, .08]), browArch = j(14, [-.08, 0, .1]) + (female ? .08 : 0);
  let mouth = 1 + j(15, [-.12, 0, .12]), mouthY = (tall ? .765 : .8) + j(16, [-.02, 0, .02]);
  let jaw = j(17, [-.5, 0, .5]) + (female ? -.4 : .3), cheekbones = j(18, [0, .6, 1]), chin = j(19, [0, 0, .8]);
  const nose = { w: j(20, [2, 2, 4]), len: j(21, [1, 2, 2, 3]), bridge: j(22, [0, 1]), tone: j(23, [.84, .8, .88]), at: j(29, [0, 0, 1]) };
  if (age < 22) { eyeH *= 1.1; irisH *= 1.08; jaw -= .3; cheekbones = 0; }
  if (age >= 56) { eyeH *= .9; browThick += .02; }
  if (female) { eyeH *= 1.05; mouth *= .92; browW -= .1; }
  // the role (ROLE_RULES)
  eyeH *= 1 + (R.eyeH ?? 0); irisH *= 1 + (R.irisH ?? 0); eyeW += R.eyeW ?? 0; eyeDX += R.eyeDX ?? 0; browThick += (R.brow ?? 0) * (female ? .5 : 1); browArch += R.browArch ?? 0;
  browGap += R.browGap ?? 0; mouth *= 1 + (R.mouth ?? 0); jaw += R.jaw ?? 0; if (R.nose) Object.assign(nose, R.nose);
  if (recruit) { eyeH *= 1.08; browGap += .05; }
  // keep within the skill's rules: an iris inside its white, the brow no plank, the eye a fifth of the face at most
  eyeW = clamp(eyeW, 1.6, 2.4); eyeH = clamp(eyeH, tall ? 1.4 : 1.05, tall ? 2.4 : 1.8); eyeDX = clamp(eyeDX, eyeW / 2 + .6, 2.6); irisW = Math.min(irisW, eyeW - .5); irisH = Math.min(irisH, eyeH * .85); irisIn = Math.min(irisIn, (eyeW - irisW) / 2);
  browThick = clamp(browThick, .3, .5); browGap = clamp(browGap, .02, .3);
  ({ mouthY } = fitNose(nose, eyeY, mouthY, tall ? 10 : 8));
  Object.assign(look, { eyeW: +eyeW.toFixed(2), eyeH: +eyeH.toFixed(2), eyeDX: +eyeDX.toFixed(2), eyeY: +eyeY.toFixed(3), irisW: +irisW.toFixed(2), irisH: +irisH.toFixed(2), irisIn,
    browW: +browW.toFixed(2), browThick: +browThick.toFixed(2), browGap: +browGap.toFixed(2), browArch: +browArch.toFixed(2), mouthScale: +((tall ? 1.2 : 1) * mouth).toFixed(2), mouthY: +mouthY.toFixed(3),
    nose, jaw: +clamp(jaw, -1, 1).toFixed(2), cheekbones, chin });
  if (R.glint === false || age >= 50) look.glint = false;
  if (female) { look.lashes = true; look.soft = true; }
  // ---- marks: age, the weather, war
  if (age >= 65) look.age = 3; else if (age >= 50) look.age = 2; else if (age >= 36) look.age = 1;
  if (weathered && !groomed) look.weathered = weathered;
  if (veteran) look.scar = j(24, ['L', 'R', 'brow']);
  if (age < 26 && !groomed && r(25) < .6) look.freckles = j(26, [3, 4, 6]);
  // ---- hair: the hairline by sex and age (a lord's or a ruler's neat), facial hair by age, rank and life
  const fr = female ? j(27, ['long', 'longPart', 'partL', 'partR', 'straight']) : age >= 56 ? j(27, ['receding', 'highPeak', 'receding', 'bald']) : groomed ? j(27, ['partL', 'partR', 'straight', 'peak']) : j(27, ['straight', 'tufts', 'swept', 'peak', 'partR']);
  look.fringe = [...FRINGES[fr]]; if (fr === 'bald') look.hair = [hair, 0];
  if (!female && age >= 20) {
    const styles = R.beards && (age >= 36 || !R.groomed) ? R.beards : groomed ? (age >= 40 ? ['full', 'jaw', 'chin', 'moustache'] : ['none', 'moustache', 'chin', 'none'])
      : veteran ? ['stubble', 'full', 'chops', 'stubble'] : life === 'war' || life === 'field' || life === 'sea' ? ['stubble', 'none', 'chops', 'jaw'] : ['none', 'goatee', 'moustache', 'none'];
    const s = j(28, styles), fh = grey ? mix(O.hair[0], '#dcdad4', grey * .9) : hair;
    if (s === 'stubble') look.stubble = mix(fh, skin, .15);
    else if (s === 'moustache') look.moustache = fh;
    else if (s === 'goatee') look.goatee = beardColour(fh, skin);
    else if (s !== 'none') { look.beard = fh; if (s !== 'jaw') look.beardStyle = s; }
  }
  // ---- the bearing: the role's, then the person's own temperament over it
  const tb = TEMPER[String(setup.temperament ?? (recruit ? 'eager' : '')).toLowerCase()], b = { ...BEARINGS[R.bearing ?? 'none'] }; // a recruit is not yet grim
  if (tb && tb !== R.bearing) { for (const k of Object.keys(b)) b[k] *= .4; for (const [k, v] of Object.entries(BEARINGS[tb])) b[k] = (b[k] ?? 0) + v; }
  if (age >= 65) { b.lidU = (b.lidU ?? 0) + .1; b.smile = (b.smile ?? 0) - .06; }
  if (Object.keys(b).length) look.bearing = Object.fromEntries(Object.entries(b).map(([k, v]) => [k, +v.toFixed(3)]));
  // ---- the brows keep bare skin above them in every emotion: lower the hairline over them until they do
  for (let k = 0; k < 8 && auditFaceDesign(look, { size }).some(p => p.kind === 'BROW'); k++) look.fringe = look.fringe.map((n, x) => (x >= 1 && x <= 6) || k >= 2 ? Math.max(0, n - 1) : n);
  // ... and under a hair piece or a brim (opts.hairline): the eyes, brows and mouth come down the face together
  for (let k = 0; k < 6 && hairline && auditFaceDesign(look, { size, hairline }).some(p => p.kind === 'BROW'); k++) { look.eyeY = +(look.eyeY + .02).toFixed(3); look.mouthY = +Math.min(.8, look.mouthY + .012).toFixed(3); }
  look.mouthY = +fitNose(look.nose, look.eyeY, look.mouthY, tall ? 10 : 8).mouthY.toFixed(3);
  look.setup = { ...setup }; look.seed = +seed.toFixed(2);
  return look;
}

/** How different two faces must be, and the smallest difference a viewer sees in each feature at a medium shot (an
 *  eye 25-50 px wide at 1080p: a face pixel is 12-25 screen pixels, so 0.25 px is 3-6 screen pixels side by side). */
export const VARIETY_RULES = Object.freeze({
  minShape: 4,                                  // features of shape (not colour) two people of one cast differ in, at least
  eyeW: .25, eyeOpen: .2, eyeGap: .3, eyeLine: .3, iris: .2, browThick: .07, browW: .3, browHeight: .2, browTilt: 5, browArch: .1,
  mouthW: .3, mouthLine: .3, mouthCurve: .08, mouthSkew: .08, headPitch: .04,
  cell: .045, cells: 2,                         // a skin pixel a 4.5 % step lighter or darker against the face's own skin; 2 in a region
  skinLuma: 12, skinHue: 8, skinSat: .08, hairLuma: 25, hairHue: 25, irisHue: 30,
});
/** What a viewer can measure of a face at rest (its bearing on it): the layout in px, the neutral metrics, the pattern
 *  of light and shade of its skin against its own median, its hair and its facial hair as masks, its colours. */
export function faceSignature(look, { size = [.5, .625] } = {}) {
  const f = createActingFace(look, { size }), L = f.layout; f.pose(FACE_REST); const m = f.metrics();
  const [W, H] = size, px = W / 8, rows = look.rows ?? (H / W > 1.1 ? 10 : 8), grid = skinPixels(look)(rows);
  const lum = grid.flat().map(luma).sort((a, b) => a - b), med = lum[Math.floor(lum.length / 2)] || 1;
  const scalp = hairMask({ hair: look.hair, fringe: look.fringe, sideburns: look.sideburns })(rows);
  const face = hairMask({ beard: look.beard, beardStyle: look.beardStyle, moustache: look.moustache, goatee: look.goatee, mouthY: look.mouthY }, { all: true })(rows);
  const mouth = Math.floor(rows * (look.mouthY !== undefined ? look.mouthY + .035 : .8));
  if (look.stubble) for (let y = mouth - 1; y < rows; y++) for (let x = 0; x < 8; x++) face[y][x] = true;
  return {
    rows, eyeW: L.eyeW, eyeOpen: m.eyeOpen, eyeGap: 2 * L.eyeDX - L.eyeW, eyeLine: L.eyeY * H / px, irisW: L.irisW, irisH: L.irisH, irisIn: L.irisIn,
    browW: L.browW, browThick: L.browThick, browHeight: m.browHeight, browTilt: m.browTilt, browArch: L.browArch,
    mouthW: m.mouthWidth, mouthLine: L.mouthY * H / px, mouthCurve: m.mouthCurve, mouthSkew: m.mouthSkew, headPitch: L.bearing?.headPitch ?? 0,
    shade: grid.map(r => r.map(c => luma(c) / med)), scalp, face,
    colour: { skin: rgbOfHex(look.skin), hair: look.hair ? rgbOfHex(look.hair[0]) : null, iris: rgbOfHex(L.iris) },
  };
}
/**
 * How two faces differ, as a viewer would name it: { shape: [features of shape], colour: [features of colour] }.
 * Shape: eye width, eye opening, eye spacing, eye height on the face, iris, brow weight, brow set, mouth width, mouth
 * set, mouth height on the face, head carriage, hairline, facial hair, and regions of the skin's light and shade (nose,
 * cheeks, jaw and chin, forehead and eye corners: lines, scars, freckles). Colour: skin, hair, iris. opts: { size, sizeB,
 * rules }. a and b: looks (or signatures).
 */
export function faceDistance(a, b, { size = [.5, .625], sizeB, rules = {} } = {}) {
  const R = { ...VARIETY_RULES, ...rules }, A = a.shade ? a : faceSignature(a, { size }), B = b.shade ? b : faceSignature(b, { size: sizeB ?? size });
  const shape = [], colour = [], d = k => Math.abs(A[k] - B[k]);
  if (d('eyeW') >= R.eyeW) shape.push('eye width');
  if (d('eyeOpen') >= R.eyeOpen) shape.push('eye opening');
  if (d('eyeGap') >= R.eyeGap) shape.push('eye spacing');
  if (d('eyeLine') >= R.eyeLine) shape.push('eye height on the face');
  if (d('irisIn') >= R.iris || d('irisW') >= R.iris || d('irisH') >= R.iris + .05) shape.push('iris');
  if (d('browThick') >= R.browThick || d('browW') >= R.browW) shape.push('brow weight');
  if (d('browHeight') >= R.browHeight || d('browTilt') >= R.browTilt || d('browArch') >= R.browArch) shape.push('brow set');
  if (d('mouthW') >= R.mouthW) shape.push('mouth width');
  if (d('mouthCurve') >= R.mouthCurve || d('mouthSkew') >= R.mouthSkew) shape.push('mouth set');
  if (d('mouthLine') >= R.mouthLine) shape.push('mouth height on the face');
  if (d('headPitch') >= R.headPitch) shape.push('head carriage');
  // skin: masks, then the light and shade of the bare skin, region by region (the regions of a 10-row face, scaled)
  const rows = Math.min(A.rows, B.rows), at = f => Math.round(f * rows / 10), eye = at(4.5);
  const maskDiff = k => { let n = 0; for (let y = 0; y < rows; y++) for (let x = 0; x < 8; x++) if (A[k][y][x] !== B[k][y][x]) n++; return n; };
  if (maskDiff('scalp') >= R.cells) shape.push('hairline');
  if (maskDiff('face') >= R.cells) shape.push('facial hair');
  const region = (name, test) => { let n = 0; for (let y = 0; y < rows; y++) for (let x = 0; x < 8; x++) { if (!test(x, y) || A.scalp[y][x] || B.scalp[y][x] || A.face[y][x] || B.face[y][x]) continue; if (Math.abs(A.shade[y][x] - B.shade[y][x]) > R.cell) n++; } if (n >= R.cells) shape.push(name); };
  region('nose', (x, y) => x >= 2 && x <= 5 && y >= eye - 1 && y <= eye + 3);
  region('cheeks', (x, y) => (x <= 1 || x >= 6) && y >= eye && y <= eye + 3);
  region('jaw and chin', (x, y) => y >= rows - 2);
  region('forehead and eye corners', (x, y) => y < eye - 1 || ((x === 0 || x === 7) && y >= eye - 1 && y <= eye));
  // colour
  const sk = [A.colour.skin, B.colour.skin];
  if (Math.abs(lumaOfRgb(sk[0]) - lumaOfRgb(sk[1])) >= R.skinLuma || hueGap(...sk) >= R.skinHue || Math.abs(saturationOf(sk[0]) - saturationOf(sk[1])) >= R.skinSat) colour.push('skin');
  const hr = [A.colour.hair, B.colour.hair];
  if (hr[0] && hr[1] && (Math.abs(lumaOfRgb(hr[0]) - lumaOfRgb(hr[1])) >= R.hairLuma || (hueGap(...hr) >= R.hairHue && Math.min(...hr.map(saturationOf)) > .2))) colour.push('hair');
  if (hueGap(A.colour.iris, B.colour.iris) >= R.irisHue) colour.push('iris');
  return { shape, colour };
}
/**
 * The cast check, with no browser: every pair of a cast must differ in VARIETY_RULES.minShape features of shape or
 * more (colour does not count: two people who differ in colour only are one face in another paint). cast: { name: look }
 * or { name: { look, size } }. Returns [{ kind: 'ALIKE', a, b, shape, colour, text }] for the pairs too alike: empty when
 * every face is its own. opts.all: every pair, with its features.
 */
export function auditCastVariety(cast, { size = [.5, .625], minShape = VARIETY_RULES.minShape, rules = {}, all = false, closed = true } = {}) {
  const names = Object.keys(cast), sig = {}, out = [];
  for (const n of names) { const c = cast[n], look = c.look ?? c; sig[n] = faceSignature(look, { size: c.size ?? size }); }
  // every face closed: no hole, no pixel cut from its edge, no notch under a piece built round it (c.pieces)
  if (closed) for (const n of names) { const c = cast[n], look = c.look ?? c; for (const f of auditFaceClosed(look, { size: c.size ?? size, pieces: c.pieces ?? [] })) out.push({ ...f, a: n, text: `${n}: ${f.text}` }); }
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
    const a = names[i], b = names[j], { shape, colour } = faceDistance(sig[a], sig[b], { rules });
    if (shape.length < minShape || all) out.push({ kind: shape.length < minShape ? 'ALIKE' : 'APART', a, b, shape, colour, text: `${a} and ${b} differ in ${shape.length} feature${shape.length === 1 ? '' : 's'} of shape (${shape.join(', ') || 'none'})${colour.length ? ' and in colour (' + colour.join(', ') + ')' : ''}: ${shape.length < minShape ? `the same face to a viewer (${minShape} at least)` : 'two people'}` });
  }
  return out;
}

/**
 * Where the key light of a face goes, for a cineLook.js shot: { side, az }. The front of a blocky head is one flat
 * plane, so the key stands on the side the face is turned to (side: +1 the camera's right, -1 its left) and `past`
 * degrees beyond the face's own direction (az, measured round the subject from the camera): the face takes the light,
 * and the side of the head toward the lens stays in the fill. A key on the other side makes a dark face beside a
 * bright ear; a key between the lens and the face's direction lights that ear as much as the face.
 * camera: a camera, a Vector3 or [x, y, z]. opts: { avoid: other figures whose shadow must not fall on this face (a
 * key that would come from behind one of them is moved, further past the face first, then to the open side near the
 * lens), past (degrees, default 30), clear (how far from the key's line the others must stand, degrees), of: 'body'
 * to judge by where the body faces instead of the head, fallback: the side for a face straight at the lens }.
 * Work it out once for a shot, at the moment the face matters most, and keep it: a key that moves inside a shot is a
 * jump in the light (FACIAL_ACTING.md "Light the eyes").
 */
export function faceKey(fig, camera, { avoid = [], past = 30, clear = 28, of = 'head', fallback = -1, min = 24, max = 78 } = {}) {
  const part = of === 'body' ? fig : fig.head; part.updateWorldMatrix(true, false);
  const f = _v.set(0, 0, -1).applyQuaternion(part.getWorldQuaternion(_q)), h = fig.head.getWorldPosition(new T.Vector3());
  const c = camera.isObject3D ? camera.getWorldPosition(new T.Vector3()) : camera.isVector3 ? camera : new T.Vector3(...camera);
  let bx = c.x - h.x, bz = c.z - h.z; const n = Math.hypot(bx, bz) || 1; bx /= n; bz /= n;
  const fl = Math.hypot(f.x, f.z) || 1, fx = f.x / fl, fz = f.z / fl;
  const d = fx * bz - fz * bx, turned = Math.atan2(Math.abs(d), fx * bx + fz * bz) * 180 / Math.PI; // the face against the camera's right; degrees off the lens
  const side = Math.abs(d) <= .12 ? fallback : Math.sign(d), o = new T.Vector3(); // 0.12: as cineLook.js `side: 'face'` decides it
  // someone standing where the key comes from throws their shadow across the face (a listener in a two-shot)
  const shaded = (s, az) => avoid.some(other => {
    if (!other || other === fig) return false; (other.head ?? other).getWorldPosition(o);
    const ox = o.x - h.x, oz = o.z - h.z, dist = Math.hypot(ox, oz); if (dist < .05 || dist > 4) return false;
    const a = az * Math.PI / 180, kx = bx * Math.cos(a) + bz * s * Math.sin(a), kz = bz * Math.cos(a) - bx * s * Math.sin(a); // cineLook.js lightDirection, level
    return (kx * ox + kz * oz) / dist > Math.cos(clear * Math.PI / 180);
  });
  const want = clamp(turned + past, min, max), out = (s, az) => ({ side: s, az: Math.round(az), turned: Math.round(turned) });
  if (!shaded(side, want)) return out(side, want);
  // the nearest clear angle on the face's side that still lights the face (within 55 degrees of its own direction),
  // from close beside the lens to well past the face; failing that, the open side beside the lens
  for (let k = 4; k <= 100; k += 4) for (const az of [want + k, want - k]) if (az >= 6 && az <= 110 && Math.abs(az - turned) <= 55 && !shaded(side, az)) return out(side, az);
  for (let az = 8; az <= 40; az += 4) if (!shaded(-side, az)) return out(-side, az);
  return out(side, want);
}
/**
 * The same as a piece of a cineLook.js shot's look: { side: 'face', key: { az, el } }. The side is the rig's own
 * `side: 'face'` (one mechanism for which side the face is turned to; it also turns round for a backlit look); faceKey
 * adds the angle past the face, and a number for the side only when someone stands where that key would come from.
 * rimSide: the rim lamp goes behind the head on the side the FACE is turned to. By the rig's default it goes to the
 * other side, where the lens sees the head's side plane: on a block head that plane is as large as the face, it faces
 * the rim almost squarely, and it lit up as a tan slab beside the face (act II of the skill test, round 03).
 * `rim: false` leaves the rig's default.
 */
export function faceLook(fig, camera, { el = 24, rim = true, ...opts } = {}) {
  const k = faceKey(fig, camera, opts), free = faceKey(fig, camera, { ...opts, avoid: [] });
  return { side: k.side === free.side ? 'face' : k.side, key: { az: k.az, el }, ...(rim ? { rimSide: free.side } : {}) };
}
/** The side alone (see faceKey): faceKeySide(fig, camera, fallback, opts). */
export const faceKeySide = (fig, camera, fallback = -1, opts = {}) => faceKey(fig, camera, { ...opts, fallback }).side;

// ------------------------------------------------------------------ 2. the expression track
/**
 * When each part of the face starts and how long it takes, in seconds from the beat (film/guides/FACIAL_ACTING.md
 * "Timing"). Re-measured on the reference at 30 fps in round 02, after the first rule ("the eyes first, the head last")
 * was found in neither paired shot:
 *   a set face (shot 11, the scowl): brows, lids and the head's dip move together through the same 4 frames (0.13 s),
 *     each frame about a quarter of the way, nothing past its mark;
 *   a jolt (shot 1, the alarm): the mouth goes first (frame 56), the brows a frame later (57), the blink 3 frames after
 *     that (60 slit, 61 shut, 62 slit), the eyes wide at 64; the mouth is open 8 frames and has eased shut by 72;
 *   a look (shot 21): the eyes are on their target first, the head turns after them.
 */
export const FACE_TIMING = Object.freeze({
  eyes: { delay: 0, dur: .085 },      // a dart of the gaze: 2 frames at 24 fps
  lids: { delay: 0, dur: .17 },       // lids squint or widen with the brows; a jolt covers them with a blink instead
  brows: { delay: 0, dur: .19 },      // 4-5 frames at 24 fps, eased in and out
  mouth: { delay: .04, dur: .19 },    // a frame behind the brows
  nod: { delay: 0, dur: .21 },        // the emotion's own head move (a dip, a recoil): with the brows
  head: { delay: .19, dur: .42 },     // the turn to a look target: after the eyes
  // A cut (the reference, shots 1 and 11: no blink in a shot's first or last 4 frames; a face is held 4 frames or more
  // after it arrives before the camera leaves). Seconds:
  cutHold: .42,                       // a change that begins later than this before a cut has not arrived and been held: it is snapped at the cut
  cutAfter: .17,                      // ... and none begins in the 4 frames after one (a twitch on the cut): the shot opens with the face there
  cutBlink: [.25, .17],               // no blink starts from 6 frames before a cut to 4 after it: it comes later
  talkOpen: .6,                       // px a speaking mouth opens at its loudest (the reference's open mouths: 0.4-0.7 px tall)
  jolt: -.1,                          // under a covering blink the brows and the head start this long before the blink
  minDur: .15,                        // however fast an emotion, brows, lids, mouth and head take this long: no pop
  blink: .165,                        // a whole blink: 4 frames at 24 fps (humans: 0.1-0.2 s)
  blinkEvery: [2.2, 4.6],             // seconds between blinks: 0.2-0.45 a second (humans at rest: 0.2-0.5)
  dartEvery: [.7, 1.9],
});
const outCubic = k => 1 - (1 - clamp(k)) ** 3;
const inOut = k => { k = clamp(k); return k * k * (3 - 2 * k); };
// eased in and out (no frame of 24 fps carries more than 45 % of the way), then 4 % past the mark and back
const settle = k => k <= 0 ? 0 : k < 1 ? inOut(k) : 1 + .04 * Math.sin(Math.PI * Math.min(1, (k - 1) / .8));
const EASE = { eyes: outCubic, lids: inOut, brows: settle, mouth: settle, nod: inOut, head: k => { k = clamp(k); const e = inOut(k); return e + Math.sin(k * Math.PI) * .06 * (1 - k); } };
/** Lid closure 0..1 through a blink that starts at 0 and lasts `len`: shut fast (30 %), held (20 %), opened slower. */
export function blinkShape(d, len = FACE_TIMING.blink) { if (d < 0 || d >= len) return 0; const k = d / len; return k < .3 ? inOut(k / .3) : k < .5 ? 1 : 1 - inOut((k - .5) / .5); }

/**
 * An expression track for one face. beats: [{ t, emotion, amount, look, eyes, blink, tempo, hold }], sorted by t.
 *   t        when the eyes begin to change (the brows, mouth and head follow by FACE_TIMING)
 *   emotion  a name in EMOTIONS or a pose object; amount scales it (0.5: half way from rest)
 *   look     what the eyes go to: a THREE.Vector3, [x, y, z], an Object3D, a figure (its eyes), or t => any of these;
 *            null lets go of the target; left out, the last target stays
 *   eyes     [gazeX, gazeY] added in the head's frame (a glance aside while the target stays)
 *   blink    true/false: cover the change with a blink (default: the emotion's blinkIn, or a new look target)
 *   flick    true: the lids dip half way for 3 frames as the change begins (off by default: the reference's set faces
 *            squint with the brows, they do not flick)
 *   order    'mouth' | 'eyes': which goes first in a jolt's flash (default the emotion's: alarm's mouth leads the blink)
 *   tempo    slower (> 1) or faster (< 1) than the emotion's own
 *   snap     true: the face is already there at t, with no transition (the first beat after a cut to a new scene)
 * opts: { seed (each face its own), blinks (false: none), darts, micro (0: a frozen hold, for tests), speaking: t => 0..1 }
 * Returns track(t) -> { ...channels, look: { to, eyes: [...], head: [...] }, emotion, beat, blinking } and track.beats,
 * track.blinks(t0, t1) (the blink start times), track.moved (beats snapped at a cut: opts.cuts, the film's cut times),
 * track.declared(t), track.impulse(t) (-1..1: how the body should answer
 * the beat just now: > 0 up and back, < 0 down and forward; a film adds it to the chest, the shoulders, a lean).
 */
export function faceTrack(beats, opts = {}) {
  // A film's cuts: a change of expression is never in the frames round one. A beat whose change would still be
  // arriving (or not yet held 4 frames) when the camera leaves, or would begin in a shot's first 4 frames, is snapped
  // at the cut: the new shot opens with the face already there. Move the cut if the change itself must be seen.
  const CUTS = [...(opts.cuts ?? [])].sort((a, b) => a - b), TMC = FACE_TIMING, moved = [];
  const atCut = b => {
    if (b.snap || !CUTS.length) return b;
    const jolt = b.blink ?? !!(typeof b.emotion === 'string' ? EMOTIONS[b.emotion] : b.emotion)?.blinkIn;
    const c = CUTS.find(c => b.t > c - TMC.cutHold && b.t < c + TMC.cutAfter + (jolt ? .14 : 0));
    if (c === undefined || b.t === c) return b;
    moved.push({ from: b.t, to: c, emotion: typeof b.emotion === 'string' ? b.emotion : 'custom', line: b.line, role: b.role });
    return { ...b, t: c, snap: true };
  };
  const B = beats.map(atCut).map((b, i) => [b, i]).sort((a, b) => a[0].t - b[0].t || a[1] - b[1]).map(([b]) => b).map(b => {
    const meta = typeof b.emotion === 'string' ? EMOTIONS[b.emotion] : b.emotion;
    if (!meta) throw new Error(`cineFaceAct: beat at ${b.t}: no emotion "${b.emotion}"`);
    if (!Number.isFinite(b.t)) throw new Error(`cineFaceAct: a beat (${typeof b.emotion === 'string' ? b.emotion : 'custom'}) has no time`);
    const f = meta.flash, amount = b.amount ?? 1;
    const flash = f ? { lead: b.order === 'eyes' ? Math.max(f.lead ?? 0, .08) : b.order === 'mouth' ? Math.min(f.lead ?? 0, -.13) : f.lead ?? .08, rise: f.rise ?? .15, hold: f.hold ?? .1, release: f.release ?? .27, add: Object.fromEntries(CHANNELS.filter(c => f[c] !== undefined).map(c => [c, f[c] * amount])) } : null;
    return { ...b, pose: emotionPose(b.emotion, amount), meta, tempo: b.tempo ?? meta.tempo ?? 1, flash };
  });
  if (!B.length) B.push({ t: 0, emotion: 'neutral', pose: emotionPose('neutral'), meta: {}, tempo: 1 });
  const seed = opts.seed ?? 1, micro = opts.micro ?? 1, TM = FACE_TIMING, CB = opts.cutBlink ?? TM.cutBlink; // (cutBlink, opt-in (episode 8, 2026-12-23): [seconds before a cut, seconds after it] in which nobody blinks)
  // the look target carried forward, and whether a beat is covered by a blink
  let target = null;
  for (const [i, b] of B.entries()) {
    const prev = B[i - 1];
    b.lookFrom = target; if (b.look !== undefined) target = b.look; b.lookTo = target;
    const newLook = i > 0 && b.look !== undefined && b.look !== prev.lookTo;
    b.cover = i > 0 && (b.blink ?? (!!b.meta.blinkIn || newLook)) && (b.meta.blinks ?? 1) !== 0;
    if ((b.pose.lidU + b.pose.lidL) > .9 || b.snap) b.cover = false;
    if (opts.cutBlink && CUTS.some(c => b.t > c - 1e-4 && b.t < c + CB[1])) b.cover = false; // (opt-in: no blink at all in the first moments of a shot, not even the one that covers a new look)
    b.flick = i > 0 && b.flick === true && !b.cover && !b.snap;
    if (i === 0 || b.snap) b.flash = null; // a face that is already there does not arrive
  }
  // the scheduled blinks: one every 2.2-4.6 s, moved off the cover blinks and held back while a face stares
  const beatAt = t => { let i = 0; while (i < B.length - 1 && t >= B[i + 1].t) i++; return i; };
  const blinkTimes = [];
  if (opts.blinks !== false) {
    const end = (opts.duration ?? Math.max(60, B[B.length - 1].t + 30));
    let t = B[0].t - 2 + hash1(1, seed) * 2.5, n = 0;
    while (t < end) {
      const b = B[beatAt(t)], rate = b.meta.blinks ?? 1;
      const gap = lerp(TM.blinkEvery[0], TM.blinkEvery[1], hash1(++n, seed + 7)) / (rate || 1);
      const stare = t >= b.t && t < b.t + (b.cover ? TM.blink : 0) + (b.meta.stare ?? 0);
      const nearCover = B.some(c => c.cover && t > c.t - .6 && t < c.t + .6);
      const cut = CUTS.find(c => t > c - CB[0] && t < c + CB[1]);
      if (cut !== undefined) { t = cut + CB[1] + .02; continue; } // not on a cut: the eyes are open when a shot begins and when it ends
      if (rate > 0 && !stare && !nearCover) blinkTimes.push(t);
      t += stare || nearCover || rate === 0 ? .45 : gap;
    }
  }
  const LEAD = .14; // how long before its time a beat may begin to show (a jolt's brows, a flash's mouth)
  /** How far beat b has brought a group of channels by time t (0..1, a little past 1 while brows and mouth settle). */
  const gk = (b, group, t) => {
    if (b.snap) return t >= b.t ? 1 : 0;
    if (group === 'eyes') return EASE.eyes((t - b.t) / TM.eyes.dur);
    if (group === 'head') return EASE.head((t - b.t - TM.head.delay * Math.max(1, b.tempo)) / (TM.head.dur * b.tempo));
    if (group === 'lids' && b.cover) return outCubic((t - b.t - TM.blink * .5) / TM.lids.dur); // open into the new width as the blink lifts
    const start = b.t + TM[group].delay * Math.max(1, b.tempo) + (b.cover && group !== 'lids' ? TM.jolt : 0);
    return EASE[group]((t - start) / Math.max(TM.minDur, TM[group].dur * b.tempo));
  };
  const flashK = (b, t) => { const f = b.flash; if (!f) return 0; const d = t - b.t - f.lead; return d <= 0 ? 0 : d < f.rise ? inOut(d / f.rise) : d < f.rise + f.hold ? 1 : 1 - inOut(Math.min(1, (d - f.rise - f.hold) / f.release)); };

  /** The pose the beats alone give at t (no blinks, darts or breath): each beat blended over the state before it. A
   *  beat may begin to show LEAD seconds before its time (a jolt's brows and mouth go before its blink). */
  function base(t) {
    const i = beatAt(t + LEAD); let p = { ...B[0].pose };
    for (let j = 1; j <= i; j++) {
      const b = B[j], at = j < i ? Math.min(t, B[j + 1].t) : t, q = {};
      for (const c of CHANNELS) q[c] = lerp(p[c], b.pose[c], gk(b, GROUP[c], at));
      p = q;
    }
    for (let j = Math.max(1, i - 1); j <= i; j++) {
      const k = flashK(B[j], t); if (!(k > 0)) continue;
      for (const c in B[j].flash.add) { // the mouth opens TO the flash's size, it is not added to what is open already
        if (c === 'mouthOpen') p[c] += Math.max(0, B[j].pose[c] + B[j].flash.add[c] - p[c]) * k; else p[c] += B[j].flash.add[c] * k;
      }
    }
    return p;
  }

  /** Where the eyes and the head are between targets: each beat takes over from whatever mix the last one had reached
   *  (a beat that comes before the head has arrived does not jump it). Returns { to, eyes: [{ target, glance, w }],
   *  head: [{ target, w }] }, the weights summing to 1; target null: straight ahead. */
  function looks(t, i) {
    let eyes = [{ target: B[0].lookTo, glance: B[0].eyes, w: 1 }], head = [{ target: B[0].lookTo, w: 1 }];
    for (let j = 1; j <= i; j++) {
      const b = B[j], at = j < i ? B[j + 1].t : t;
      const ke = clamp(gk(b, 'eyes', at - (b.cover ? TM.blink * .3 : 0))), kh = clamp(gk(b, 'head', at), 0, 1.06);
      eyes = [...eyes.map(e => ({ ...e, w: e.w * (1 - ke) })), { target: b.lookTo, glance: b.eyes, w: ke }].filter(e => Math.abs(e.w) > 1e-4);
      head = [...head.map(e => ({ ...e, w: e.w * (1 - kh) })), { target: b.lookTo, w: kh }].filter(e => Math.abs(e.w) > 1e-4);
    }
    return { to: B[i].lookTo, eyes, head };
  }

  function track(t) {
    const i = beatAt(t), b = B[i], p = base(t);
    // blinks: the scheduled ones and the one that covers a change
    let blinkK = 0;
    for (const bt of blinkTimes) { if (bt > t) break; if (t - bt < TM.blink) blinkK = Math.max(blinkK, blinkShape(t - bt)); }
    if (b.cover) blinkK = Math.max(blinkK, blinkShape(t - b.t));
    if (b.flick) blinkK = Math.max(blinkK, .55 * blinkShape(t - b.t, .125));
    if (blinkK > 0) { p.lidU = lerp(p.lidU, 1 - p.lidL, blinkK); p.browY -= .025 * blinkK; }
    // darts: small jumps of the eyes, 2 frames each, smaller while they hold a target
    if (opts.darts !== false && micro) {
      const amp = (b.lookTo ? .1 : .22) * micro;
      let at = -3 + hash1(3, seed) * 1.5, n = 0, last = [0, 0], cur = [0, 0], since = 0;
      while (at <= t) { last = cur; cur = [(hash1(n, seed + 11) * 2 - 1) * amp, (hash1(n, seed + 13) * 2 - 1) * amp * .5]; since = t - at; at += lerp(TM.dartEvery[0], TM.dartEvery[1], hash1(n++, seed + 17)); }
      const k = outCubic(since / .07);
      p.gazeX += lerp(last[0], cur[0], k); p.gazeY += lerp(last[1], cur[1], k);
    }
    // a held face breathes: the brows drift, the lids and mouth corners give a little, and the head never stops: a
    // slow wander of 3-5 degrees (the reference's heads keep turning through a hold of 2 s), not a tremor
    if (micro) {
      p.browY += micro * (.06 * noise1(t * .9, seed + 21) + .035 * noise1(t * 2.3, seed + 22)); p.browAsym += .05 * micro * noise1(t * .7, seed + 23);
      p.lidU = clamp(p.lidU + micro * (.03 * noise1(t * 1.3, seed + 25) + .015 * noise1(t * 3.1, seed + 26)), 0, 1); p.smile += .06 * micro * noise1(t * .8, seed + 27);
      p.gazeX += .035 * micro * noise1(t * 1.7, seed + 35); p.gazeY += .025 * micro * noise1(t * 1.9, seed + 37); // the eyes drift between darts
      p.mouthW += .05 * micro * noise1(t * .6, seed + 28);
      const w = t * 2 * Math.PI / 5.2 + seed * 2.4; // one slow round in 5 s: 3 degrees of travel in any 1.5 s, never a stop
      p.headYaw += micro * (.05 * Math.sin(w) + .012 * noise1(t * 1.1, seed + 31)); p.headPitch += micro * (.034 * Math.cos(w) + .008 * noise1(t * .9, seed + 29)); p.headRoll += .024 * micro * noise1(t * .31, seed + 33);
    }
    // the voice: the mouth opens with it, the brows lift on the stresses
    const talk = opts.speaking ? opts.speaking(t) : 0;
    if (talk > 0) { p.mouthOpen = Math.max(p.mouthOpen, talk * TM.talkOpen); p.mouthW *= 1 - .22 * talk; p.browY += .12 * talk; p.headPitch += .03 * (talk - .4); }
    p.look = looks(t, i);
    p.emotion = typeof b.emotion === 'string' ? b.emotion : 'custom'; p.beat = b; p.blinking = blinkK; p.talk = talk;
    return p;
  }
  track.beats = B; track.base = base; track.moved = moved;
  /** How the body should answer the beat at t: the emotion's `body` (-1..1) as a bump that rises in 3-4 frames with the
   *  brows and lets go over 0.6 s. */
  track.impulse = t => {
    let out = 0;
    for (let j = Math.max(1, beatAt(t + LEAD) - 1); j <= beatAt(t + LEAD); j++) {
      const b = B[j], body = (b.meta.body ?? 0) * (b.amount ?? 1); if (!body || b.snap) continue;
      const d = t - b.t - (b.cover ? TM.jolt : 0); out += body * (d <= 0 ? 0 : d < .15 ? inOut(d / .15) : 1 - inOut(Math.min(1, (d - .15) / .6)));
    }
    return clamp(out, -1, 1);
  };
  track.blinks = (t0 = -Infinity, t1 = Infinity) => [...blinkTimes, ...B.filter(b => b.cover).map(b => b.t)].filter(x => x >= t0 && x < t1).sort((a, b) => a - b);
  /** What the film says this face is doing at t: { emotion, look, since } (for the check). */
  track.declared = t => { const b = B[beatAt(t)]; return { emotion: typeof b.emotion === 'string' ? b.emotion : null, look: b.lookTo ?? null, since: b.t, amount: b.amount ?? 1, tempo: b.tempo }; };
  return track;
}

// ------------------------------------------------------------------ eyes and head to a target
const _v = new T.Vector3(), _m = new T.Matrix4(), _q = new T.Quaternion();
/** The world point of a look target at time t: a Vector3, [x, y, z], an Object3D, a figure (between its eyes), a function. */
export function lookPoint(target, t, out = new T.Vector3()) {
  if (typeof target === 'function') target = target(t);
  if (!target) return null;
  if (Array.isArray(target)) return out.set(target[0], target[1], target[2]);
  if (target.isVector3) return out.copy(target);
  if (target.head?.isObject3D) return eyePoint(target, out);
  if (target.isObject3D) return target.getWorldPosition(out);
  return null;
}
/** The world point between a figure's eyes. */
export function eyePoint(fig, out = new T.Vector3()) {
  const g = fig.face?.group; if (g) { g.updateWorldMatrix(true, false); const L = fig.face.acting; return out.set(0, (L.size[1] * (.5 - L.layout.eyeY)), 0).applyMatrix4(g.matrixWorld); }
  const hh = fig.spec?.head?.size?.[1] ?? .5, hd = fig.spec?.head?.size?.[2] ?? .5; fig.head.updateWorldMatrix(true, false);
  return out.set(0, hh * .55, -hd / 2).applyMatrix4(fig.head.matrixWorld);
}
/** Yaw and pitch (radians, the rig's signs: yaw > 0 to the figure's left, pitch > 0 up) from a head to a world point,
 *  in the head's own frame as it is posed now. */
export function headAngles(fig, point) {
  fig.head.updateWorldMatrix(true, false);
  const hh = fig.spec?.head?.size?.[1] ?? .5, eyeY = fig.face?.acting ? fig.face.group.position.y + fig.face.acting.size[1] * (.5 - fig.face.acting.layout.eyeY) : hh * .55;
  const l = _v.copy(point).applyMatrix4(_m.copy(fig.head.matrixWorld).invert()); // the head's world scale drops out of the angles
  const z = l.z - (fig.face?.group ? fig.face.group.position.z : -(fig.spec?.head?.size?.[2] ?? .5) / 2); // from the eyes, on the face's front
  return { yaw: Math.atan2(-l.x, -z), pitch: Math.atan2(l.y - eyeY, Math.hypot(l.x, z)) };
}
/** The world direction the eyes point, from the head's pose and the irises as they are set (for the check). */
export function eyeDirection(fig, out = new T.Vector3()) {
  const p = fig.face?.acting?.current ?? FACE_REST, yaw = clamp(p.gazeX, -1, 1) * EYE_REACH.yaw, pitch = clamp(p.gazeY, -1, 1) * EYE_REACH.pitch;
  fig.head.updateWorldMatrix(true, false);
  out.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
  return out.applyQuaternion(fig.head.getWorldQuaternion(_q)).normalize();
}

/**
 * Pose a figure's face, eyes and head from a track at time t. Call it after the body is posed (the head's rotation of
 * this frame is the base it adds to) and before the frame is drawn. The eyes go to the look target at once (a dart of 2
 * frames); the head follows 4 frames later and takes `headShare` of the turn (0.6), so the eyes lead and then come back
 * toward the centre as the head arrives. opts: { headShare, headMax (rad) }.
 */
export function applyFace(fig, track, t, { headShare = .6, headMax = 1.0, eyesOnly = false, cheat = null } = {}) {
  const p = track(t), lk = p.look, head = fig.head;
  // A two-shot's cheat ({ toward: the lens, by: metres }): two people who look at each other squarely are two profiles.
  // Each aims `by` metres off the other's eyes, toward the lens (an actor looks past the partner's downstage ear):
  // the heads stay open to the lens, the eyes still go across. Only looks at a figure are cheated.
  const aimOf = target => {
    const pt = lookPoint(target, t, new T.Vector3()); if (!pt || !cheat || !target?.head?.isObject3D || target === fig) return pt;
    const to = (cheat.toward.isVector3 ? cheat.toward.clone() : new T.Vector3(...cheat.toward)).sub(pt), d = to.length();
    return d > 1e-3 ? pt.addScaledVector(to, Math.min(cheat.by ?? .7, d * .8) / d) : pt;
  };
  const want = target => { const pt = aimOf(target); return pt ? headAngles(fig, pt) : null; };
  const dead = (a, d) => Math.sign(a) * Math.max(0, Math.abs(a) - d); // small angles are the eyes' alone
  // the head: its share of the turn toward each target it is between, blended late and slowly
  let hy = 0, hp = 0;
  for (const h of lk.head) { const a = want(h.target); if (!a) continue; hy += h.w * clamp(dead(a.yaw, .09) * headShare, -headMax, headMax); hp += h.w * clamp(dead(a.pitch, .07) * headShare, -.5, .6); }
  if (!eyesOnly) { head.rotation.y += hy + p.headYaw; head.rotation.x += hp + p.headPitch; head.rotation.z += p.headRoll; } // eyesOnly: the head is posed already; aim the eyes again
  // the eyes: what is left of the angle to the target after the head's turn, as it is this frame
  let gx = 0, gy = 0;
  for (const e of lk.eyes) { const a = want(e.target); gx += e.w * ((a ? a.yaw / EYE_REACH.yaw : 0) + (e.glance?.[0] ?? 0)); gy += e.w * ((a ? a.pitch / EYE_REACH.pitch : 0) + (e.glance?.[1] ?? 0)); }
  // emotions' own gaze (a groggy face looks down) gives way to a target
  const own = lk.to ? .25 : 1;
  gx += p.gazeX * own; gy += p.gazeY * own;
  const out = { ...p, gazeX: clamp(gx, -1, 1), gazeY: clamp(gy, -1, 1) };
  if (fig.face?.pose) fig.face.pose(out); else fig.face?.set?.(expressionFromPose(out));
  fig.userData.faceAct = { t, emotion: p.emotion, beat: p.beat, blinking: p.blinking, talk: p.talk, look: lk.to ?? null, aim: lk.to ? aimOf(lk.to) : null, cheated: !!(cheat && lk.to?.head?.isObject3D) };
  return out;
}
/** A pose of this module as a claudeFace.js expression, for figures that still have a painted face. */
export function expressionFromPose(p) {
  return { eyeOpen: clamp((1 - p.lidU - p.lidL) / .65, 0, 1.4), happy: clamp(p.lidL / .3), browY: -p.browY / .32, browTilt: p.browTilt / 19, asym: clamp(Math.abs(p.browAsym) / .35 + Math.abs(p.smirk)), gazeX: p.gazeX, gazeY: -p.gazeY, mouthOpen: clamp(p.mouthOpen / 1.15), smile: p.smile, teeth: p.teeth, round: clamp((2 - p.mouthW) / .64), blush: p.blush, tears: p.tears, pout: 0, wink: 0 };
}

// ------------------------------------------------------------------ 3. faces from the story
/** A made-up syllable rhythm (48 a second, 0..1) for a line with no voice yet: about 4.5 syllables a second. */
export function syllableEnvelope(duration, seed = 1) {
  const n = Math.ceil(duration * 48), out = new Array(n);
  for (let i = 0; i < n; i++) { const t = i / 48, s = t * 4.5 + seed, k = Math.min(1, t / .08, (duration - t) / .12); out[i] = Math.max(0, k * (.25 + .75 * Math.abs(Math.sin(s * Math.PI))) * (.7 + .3 * noise1(s * .5, seed))); }
  return out;
}

/**
 * The faces of a scene from its story. cast: { name: figure }. lines: the story's lines, each
 *   { id, face: speaker, start, duration, envelope?, emotion, to: name | [names] | point, react: [{ who, emotion, at, look }], after }
 *     emotion  the speaker's, from `lead` seconds before the first word (0.25: the face arrives before the voice)
 *     to       whom it is said to: the speaker looks there, and they look back with a 'listening' face
 *     react    listeners' reactions: `at` seconds into the line (default 55 %), each an emotion; they keep the look
 *     after    the speaker's face once the line is over (default 'listening')
 * beats: [{ t, who, emotion, look, ... }] for what happens without words (look: a cast name, a point, a function).
 * opening: { name: emotion } at t = 0 (default 'neutral').
 * cuts: the film's cut times (s). No blink starts from 6 frames before a cut to 4 after it, and a change that would be in
 *   the frames round a cut is snapped at it (FACE_TIMING.cutHold, cutAfter); `moved` lists those, so the film can move
 *   the cut instead when the change should be seen.
 * Returns { tracks, track(name), apply(t, only?), declared(name, t), beatsOf(name), speaking(name, t), names, moved }.
 */
export function faceScript({ cast, lines = [], beats = [], opening = {}, lead = .25, seeds = {}, duration, micro, cuts = [], cutBlink } = {}) {
  const names = Object.keys(cast), per = Object.fromEntries(names.map(n => [n, []]));
  const resolve = look => typeof look === 'string' ? (cast[look] ?? (() => { throw new Error(`faceScript: look "${look}" is not in the cast`); })()) : look;
  const add = (who, b) => { if (!per[who]) throw new Error(`faceScript: "${who}" is not in the cast`); per[who].push({ ...b, ...(b.look !== undefined ? { look: resolve(b.look) } : {}) }); };
  for (const n of names) add(n, { t: -1, emotion: opening[n] ?? 'neutral' });
  for (const b of beats) add(b.who, b);
  const lengthOf = l => { const d = l.duration ?? l.est; if (!(d > 0)) throw new Error(`faceScript: line ${l.id} has no duration (build the script after the director has read the voice manifest, or give est)`); return d; };
  for (const l of lines) {
    if (!l.face || !per[l.face]) continue;
    const dur = lengthOf(l);
    const to = l.to === undefined ? [] : Array.isArray(l.to) && typeof l.to[0] !== 'number' ? l.to : [l.to];
    const first = to[0];
    add(l.face, { t: l.start - lead, emotion: l.emotion ?? 'speaking', ...(l.amount !== undefined ? { amount: l.amount } : {}), ...(first !== undefined ? { look: first } : {}), line: l.id, role: 'speaker' });
    add(l.face, { t: l.start + dur + .15, emotion: l.after ?? 'listening', line: l.id, role: 'after' });
    const listeners = new Set([...to.filter(x => typeof x === 'string'), ...(l.react ?? []).map(r => r.who)]);
    let k = 0;
    for (const who of listeners) {
      if (who === l.face) continue;
      // a listener turns to the speaker a few frames into the line, each a little apart
      if (!(l.react ?? []).some(r => r.who === who && (r.at ?? 1) <= 0)) add(who, { t: l.start + .12 + .09 * k++, emotion: l.listen ?? 'listening', look: l.face, line: l.id, role: 'listener' });
    }
    for (const r of l.react ?? []) add(r.who, { t: l.start + (r.at ?? dur * .55), emotion: r.emotion, ...(r.look !== undefined ? { look: r.look } : {}), ...(r.eyes ? { eyes: r.eyes } : {}), ...(r.blink !== undefined ? { blink: r.blink } : {}), line: l.id, role: 'reaction' });
  }
  const env = l => l.envelope ?? (l.draftEnvelope ??= syllableEnvelope(lengthOf(l), l.start));
  const speaking = (name, t) => { for (const l of lines) if (l.face === name && t >= l.start && t < l.start + lengthOf(l)) return env(l)[Math.floor((t - l.start) * 48)] ?? 0; return 0; };
  const tracks = Object.fromEntries(names.map((n, i) => [n, faceTrack(per[n], { seed: seeds[n] ?? 1.7 + i * 2.3, duration, micro, cuts, cutBlink, speaking: t => speaking(n, t) })]));
  return {
    names, tracks, cast, lines, speaking, cuts,
    moved: names.flatMap(n => tracks[n].moved.map(m => ({ who: n, ...m }))),
    track: n => tracks[n],
    beatsOf: n => tracks[n].beats,
    declared: (n, t) => tracks[n].declared(t),
    /** -1..1: how the named figure's body should answer its face's beat at t (track.impulse). */
    impulse: (n, t) => tracks[n].impulse(t),
    /** Pose every face (or the named ones). Figures that are hidden are skipped. opts: applyFace's (headShare: how
     *  much of a look the head takes, 0.6; less in a two-shot keeps both faces open to the lens while the eyes go across;
     *  cheat: { toward: the lens's position, by: 0.7 }: in a two-shot each looks past the other toward the lens). */
    apply(t, only, opts) {
      const list = (only ?? names).filter(n => cast[n].visible !== false);
      for (const n of list) applyFace(cast[n], tracks[n], t, opts);
      // two people who look at each other: each aimed at where the other's eyes were before that head turned. Aim again
      if (list.length > 1) for (const n of list) { cast[n].updateMatrixWorld?.(true); } 
      if (list.length > 1) for (const n of list) applyFace(cast[n], tracks[n], t, { ...opts, eyesOnly: true });
    },
  };
}

// ------------------------------------------------------------------ the check
/** The emotion of the catalogue whose built face is nearest to these metrics; mouths are left out while speaking. */
export function nearestEmotion(m, { speaking = false, among = Object.keys(EMOTIONS), layout } = {}) {
  let best = null, bd = Infinity; const all = {};
  for (const name of among) {
    const c = canonicalMetrics(name, layout), d = Math.hypot(
      (m.eyeOpen - c.eyeOpen) * 1.6, (m.browHeight - c.browHeight) * 2.2, (m.browTilt - c.browTilt) / 9, (m.browAsym - c.browAsym) * 1.6,
      ...(speaking ? [] : [(m.mouthOpen - c.mouthOpen) * 1.2, (m.mouthCurve - c.mouthCurve) * 2.2, (m.mouthSkew - c.mouthSkew) * 1.6, (m.mouthWidth - c.mouthWidth) * .7]));
    all[name] = d; if (d < bd) { bd = d; best = name; }
  }
  return { name: best, distance: bd, all };
}
const _canon = new Map();
function canonicalMetrics(name, layout = {}) {
  const key = name + JSON.stringify(layout); if (_canon.has(key)) return _canon.get(key);
  const f = createActingFace(layout, { size: [.5, .5] }); f.pose(emotionPose(name)); const m = f.metrics(); _canon.set(key, m); return m;
}

/** Thresholds of the check (FACIAL_ACTING.md "How to check"). Sizes are for a frame 1080 pixels high. */
export const FACE_RULES = Object.freeze({
  readableFace: .1,     // a face this tall (of the frame's height) or taller is a close-up or medium shot: it must act
  minEyePx: 14,         // an eye narrower than this cannot show its iris, lid or brow (reference close-ups: 100-125; its medium shots: 25-40)
  frozenAfter: 1.5,     // seconds a face in close-up (30 % of the frame's height or more) may go without any feature moving a pixel
  frozenAfterMedium: 5, // the same for a smaller readable face: at that size only a blink or a change is seen, and blinks come every 2.2-4.6 s
  blinkRate: [.1, .6],  // blinks a second over a span of 6 s or more (humans: 0.2-0.5)
  blinkFrames: [2, 6],  // at 24 fps (humans: 0.1-0.2 s = 2.4-4.8 frames)
  noBlinkFor: 8,        // seconds on screen with open eyes and no blink
  gazeError: 8,         // degrees between the eyes' line and the declared target (two who look at each other are aimed twice: under 1)
  cheatMax: 30,         // degrees a two-shot's cheated look may stand off the one it is said to look at (applyFace's cheat)
  settle: .6,           // seconds after a beat when the face must show it
  occluded: .5,         // seconds an eye, a brow or the mouth of a readable face may be behind something (a fist, a fringe, a shoulder)
  blocked: true,        // and none of them behind anything when a beat arrives: the face that acts is seen whole (BLOCKED)
  turnMax: 360,         // degrees a second a head on screen may turn, for two frames running (a quick look round: 150-300; act I's start: 160)
  popShare: .45,        // of a change's whole travel that one frame may carry (the reference's scowl: a quarter a frame over 4)
  popMin: .2,           // changes smaller than this (px of the face; 8 degrees of brow tilt) are not judged
  stillAfter: 1.5,      // seconds after a change in a close-up over which something besides the features must move:
  stillFace: .25,       //   a face this tall in the frame or taller,
  stillTurn: 2,         //   the head turning this many degrees,
  stillGrow: .1,        //   or the face growing this much in the frame (a push-in). The reference's hold grows x 1.35 in 2.6 s: 0.19 in 1.5 s
  // What the features are on the drawn frame, against the lit cheek. The reference (round-02/critic/reference-notes.md):
  browContrast: [.1, .3], // a brow's luma, between these (the reference: 19 on 120 and 19 on 112 = 0.16-0.17; round 01 0.24-0.28 read; round 02's 0.06 was black tape)
  browHue: 25,          //   or lighter, when its hue is this many degrees off the skin's (the reference's fair face: orange brows at 0.8, hue 33 degrees off)
  lipContrast: .25,     // the lip line's, at most (the reference: 0.2 as drawn with its soft edge, core 0.03; round 01: 0.42-0.58)
  whiteContrast: 1.3,   // the white of the eye: this many times the cheek at least (the reference: 1.78 and 1.8 on a cheek of 117),
  whiteRoom: .5,        //   or, on a cheek too bright to leave that room, this share of the way from the cheek to the frame's white (250):
                        //   the reference's whites take 0.67-0.72 of it. Grey whites take none, dull ones (albedo 0.6) a quarter
  contrastSkin: 96,     // a face whose lit cheek is darker than this on screen is in shade: the look's fault, and its features are not judged
  whiteSkinMax: 165,    // over a cheek brighter than this the whites are not judged: the frame has no room for a white 1.3 x over it
                        // (the reference's cheek: 112-120). The audit notes it; it is the look's exposure, not the face
  irisSat: .45,         // an iris has a colour: saturation at least this (the reference: 1.0, 0.97 and 0.51),
  irisMax: 55,          //   its strongest channel at least this (the reference: 152, 60 under a brow's shadow, 77),
  irisLuma: [.1, .6],   //   its luma between these shares of the cheek (the reference: 0.24, 0.14, 0.51)
  contrastEyePx: 30,    // contrast is sampled only where an eye is this wide at 1080p,
  irisEyePx: 60,        //   an iris only where an eye is this wide (the strip of iris beside the pupil is an eighth of the eye)
  // A cut (the reference: no blink in a shot's first or last 4 frames; a face held 4 frames after it arrives):
  cutShut: .5,          // eyes under this share of their opening on a shot's first 2 frames or its last 2: a blink on the cut
  cutMove: .2,          // a brow, lid or mouth-corner channel may not move more than this share of its change
  cutAfter: 4,          //   in the first frames of a shot (a twitch on the cut)
  cutBefore: 4,         //   or in the last frames before one (the change is not held before the camera leaves)
});
/** The CONTRAST findings of one face from what is sampled on a frame: lumas { skin, brow, lip, white } and, where they
 *  could be read, colours rgb: { skin, brow, iris } as [r, g, b] (any may be missing). */
export function contrastFaults(l, rules = {}) {
  const R = { ...FACE_RULES, ...rules }, out = [], rgb = l.rgb ?? {};
  if (!(l.skin > 0)) return out;
  const [browLo, browHi] = Array.isArray(R.browContrast) ? R.browContrast : [0, R.browContrast];
  if (l.brow != null) {
    const k = l.brow / l.skin, hued = rgb.brow && rgb.skin && hueGap(rgb.brow, rgb.skin) >= R.browHue && saturationOf(rgb.brow) >= .35;
    if (k < browLo) out.push(`the brows are ${k.toFixed(2)} of the skin's brightness on screen (${Math.round(l.brow)} on ${Math.round(l.skin)}; ${browLo} at least): black tape, their colour is gone`);
    else if (k > browHi && !hued) out.push(`the brows are ${k.toFixed(2)} of the skin's brightness on screen (${Math.round(l.brow)} on ${Math.round(l.skin)}; ${browHi} at most unless their hue is ${R.browHue} degrees off the skin's): too pale to read`);
  }
  if (rgb.iris) {
    const sat = saturationOf(rgb.iris), hi = Math.max(...rgb.iris), k = lumaOfRgb(rgb.iris) / l.skin;
    if (sat < R.irisSat || hi < R.irisMax) out.push(`the irises have lost their colour on screen: (${rgb.iris.map(Math.round)}), saturation ${sat.toFixed(2)} (${R.irisSat} at least), strongest channel ${Math.round(hi)} (${R.irisMax} at least)`);
    else if (k < R.irisLuma[0] || k > R.irisLuma[1]) out.push(`the irises are ${k.toFixed(2)} of the skin's brightness on screen (${R.irisLuma[0]}-${R.irisLuma[1]})`);
  }
  if (l.lip != null && l.lip / l.skin > R.lipContrast) out.push(`the lip line is ${(l.lip / l.skin).toFixed(2)} of the skin's brightness on screen (${Math.round(l.lip)} on ${Math.round(l.skin)}; ${R.lipContrast} at most): a mid-brown line`);
  if (l.white != null && l.skin <= R.whiteSkinMax && l.white / l.skin < R.whiteContrast && (l.white - l.skin) / Math.max(1, 250 - l.skin) < R.whiteRoom) out.push(`the whites of the eyes are ${(l.white / l.skin).toFixed(2)} x the skin (${Math.round(l.white)} on ${Math.round(l.skin)}; ${R.whiteContrast} at least)`);
  return out;
}

/**
 * Walk a film and report where faces fail. renderFrame(t) poses the film at t (no need to draw); camera is the film's.
 * script: a faceScript (or { names, cast, declared, beatsOf }). Returns { findings: [{ kind, t, actor, text }], stats }.
 * kinds: FROZEN, BLINK, EMOTION, GAZE, SMALL, HIDDEN, OCCLUDED, BLOCKED (another figure over the face when a beat
 * arrives), TURN (a head in the frame turning faster than a person's can), and the others below.
 */
export function auditFaces({ script, renderFrame, camera, duration, fps = 24, from = 0, to = duration, rules = {}, shotAt, sample, occluders = [] } = {}) {
  const notes = []; // what is another skill's to mend (a face over-exposed by the look): reported, not counted as a fault of the faces
  const R = { ...FACE_RULES, ...rules }, findings = [], stats = {};
  const st = Object.fromEntries(script.names.map(n => [n, { seen: 0, readable: 0, blinks: [], closedSince: null, holdRef: null, holdT: 0, lastSeen: -1, spans: [], maxEyePx: 0, cheeks: [], frozenReported: -9 }]));
  const fwd = new T.Vector3(), hp = new T.Vector3(), toCam = new T.Vector3(), cp = new T.Vector3();
  const view = fig => {
    const A = fig.face?.acting; if (!A || fig.visible === false || fig.face.group.visible === false) return null; // a face whose pieces are hidden is not acting
    eyePoint(fig, hp); camera.getWorldPosition(cp); toCam.copy(cp).sub(hp); const d = toCam.length(); toCam.normalize();
    fig.head.getWorldQuaternion(_q); fwd.set(0, 0, -1).applyQuaternion(_q);
    const ndc = _v.copy(hp).project(camera), on = Math.abs(ndc.x) < 1.02 && Math.abs(ndc.y) < 1.02 && ndc.z < 1;
    const s = fig.head.getWorldScale(new T.Vector3()).x, span = 2 * d * Math.tan(camera.fov * Math.PI / 360);
    const facing = fwd.dot(toCam), half = A.size[0] * s / span * 2 * Math.max(1, camera.aspect ? 1 / camera.aspect : 1); // the head's half width in ndc
    const edge = Math.abs(ndc.x) < 1 + 1.5 * half && Math.abs(ndc.y) < 1 + 1.5 * half && ndc.z < 1;  // some of the head in the frame
    return { on, edge, facing, faceFrac: A.size[1] * s / span, eyePx: A.layout.eyeW * A.px * s / span * 1080 * Math.max(0, facing), pxPerFacePx: A.px * s / span * 1080 };
  };
  const sig = m => [m.eyeOpen, m.browHeight, m.browAsym, m.irisX, m.irisY, m.mouthOpen, m.mouthCurve, m.mouthWidth * .5, m.browTilt * .035]; // in face pixels
  // OCCLUDED: a ray from the lens to each eye, each brow and the mouth, against every mesh of the cast (hair, hands,
  // shoulders, the other figure) and of `occluders`
  const solids = []; for (const root of [...Object.values(script.cast), ...occluders]) root?.traverse?.(o => { if (o.isMesh) solids.push(o); });
  const ray = new T.Raycaster(), RO = new T.Vector3(), RD = new T.Vector3();
  const shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
  const nameOf = o => { for (let x = o; x; x = x.parent) if (x.name) return x.name; return 'something'; };
  const features = fig => {
    const A = fig.face.acting, out = [];
    for (const e of A.eyes) { if (e.white.visible) out.push([e.s < 0 ? 'left eye' : 'right eye', e.white.getWorldPosition(new T.Vector3())]); out.push([e.s < 0 ? 'left brow' : 'right brow', e.brow.localToWorld(new T.Vector3(0, 0, -.5)), e.brow]); }
    out.push(['mouth', A.group.localToWorld(A.mouthPoint()), A.mouth.lip]);
    return out;
  };
  const behind = (fig, point) => {
    camera.getWorldPosition(RO); RD.copy(point).sub(RO); const dist = RD.length(); if (dist < .05) return null;
    ray.set(RO, RD.normalize()); ray.near = 0; ray.far = dist - .02;
    for (const h of ray.intersectObjects(solids, false)) { let own = false; for (let o = h.object; o; o = o.parent) if (o === fig.face.group) own = true; if (!own && shown(h.object)) return h.object; }
    return null;
  };
  const lumaOf = c => c ? .2126 * c[0] + .7152 * c[1] + .0722 * c[2] : null;
  const rgbAt = point => { if (!sample) return null; const n = _v.copy(point).project(camera); return Math.abs(n.x) < .98 && Math.abs(n.y) < .98 ? [...sample(n.x, n.y)] : null; };
  const seenAt = point => lumaOf(rgbAt(point));
  const said = new Set();
  const step = 1 / fps; let n = 0;
  for (let t = from; t <= to + 1e-6; t += step, n++) {
    renderFrame(t);
    for (const name of script.names) {
      const fig = script.cast[name], v = view(fig), S = st[name];
      // TURN: a head on screen turning faster than a person's can (the user, 2026-12-04, on act IV: "this person's head
      // is still in the view and is turning crazy"), wherever it is in the frame and however small or soft
      if (R.turnMax && v && v.edge && shown(fig.head)) {
        const q = fig.head.getWorldQuaternion(new T.Quaternion()), sh = shotAt ? shotAt(t) : 0;
        if (S.lastQ && S.lastShot === sh) {
          const deg = 2 * Math.acos(Math.min(1, Math.abs(q.dot(S.lastQ)))) * 180 / Math.PI, rate = deg / step;
          S.fast = rate > R.turnMax ? (S.fast ?? 0) + 1 : 0; S.peak = Math.max(S.fast ? S.peak ?? 0 : 0, rate);
          const told = (S.turnTold ??= new Set());
          if (S.fast === 2 && !told.has(sh)) { told.add(sh); findings.push({ kind: 'TURN', t: t - step, actor: name, text: `the head turns ${Math.round(S.peak)} degrees a second from ${(t - step).toFixed(2)} s (a person's: ${R.turnMax} at most): a look-at or a pose that spins it, not a turn` }); }
        }
        S.lastQ = q; S.lastShot = sh;
      } else if (S) S.lastQ = null;
      const readable = v && v.on && v.facing > .25 && v.faceFrac >= R.readableFace;
      if (!readable) { if (S.spanStart != null) { S.spans.push([S.spanStart, t]); S.spanStart = null; } S.holdRef = null; S.closedSince = null; S.occ = {}; continue; }
      if (S.spanStart == null) S.spanStart = t;
      S.readable += step; S.maxEyePx = Math.max(S.maxEyePx, v.eyePx);
      const m = fig.face.metrics(), g = sig(m), limit = v.faceFrac >= .3 ? R.frozenAfter : R.frozenAfterMedium;
      // frozen: no feature has moved a screen pixel on the face since the hold began (measured on the face, so a
      // camera pushing in on a still face does not count as the face moving)
      if (!S.holdRef || g.some((x, i) => Math.abs(x - S.holdRef[i]) * v.pxPerFacePx >= 1)) { S.holdRef = g; S.holdT = t; }
      else if (t - S.holdT > limit && t - S.frozenReported > limit) { S.frozenReported = t; findings.push({ kind: 'FROZEN', t: S.holdT, actor: name, text: `face has not moved for ${(t - S.holdT).toFixed(1)} s (from ${S.holdT.toFixed(2)} s): no blink, dart or change` }); }
      // occluded: a feature behind something for half a second
      if (R.occluded) for (const [what, pt] of features(fig)) {
        const by = behind(fig, pt), o = ((S.occ ??= {})[what] ??= { run: 0, at: t, told: false });
        if (!by) { o.run = 0; o.told = false; continue; }
        if (!o.run) o.at = t; o.run += step;
        if (o.run >= R.occluded && !o.told) { o.told = true; findings.push({ kind: 'OCCLUDED', t: o.at, actor: name, text: `the ${what} is behind ${nameOf(by)} from ${o.at.toFixed(2)} s for ${R.occluded} s or more (move it, the lens or the cut)` }); }
      }
      // blinks: the eyes shut for a moment
      const shut = m.eyeOpen < .16;
      if (shut && S.closedSince == null) S.closedSince = t;
      if (!shut && S.closedSince != null) { const len = t - S.closedSince; if (len < .5) S.blinks.push({ t: S.closedSince, shut: len }); S.closedSince = null; }
    }
  }
  for (const name of script.names) {
    const S = st[name], fig = script.cast[name];
    if (S.spanStart != null) S.spans.push([S.spanStart, to]);
    stats[name] = { readableSeconds: +S.readable.toFixed(2), blinks: S.blinks.length, blinkRate: S.readable > 0 ? +(S.blinks.length / S.readable).toFixed(2) : 0, maxEyePx: Math.round(S.maxEyePx), ...(S.cheeks.length ? { cheek: Math.round([...S.cheeks].sort((a, b) => a - b)[S.cheeks.length >> 1]), cheekMin: Math.round(Math.min(...S.cheeks)), cheekMax: Math.round(Math.max(...S.cheeks)) } : {}) };
    for (const [a, b] of S.spans) {
      const len = b - a, inSpan = S.blinks.filter(x => x.t >= a && x.t <= b);
      const asleep = script.beatsOf(name).some(be => be.t <= b && (be.meta?.blinks === 0) && (script.beatsOf(name).find(n2 => n2.t > be.t)?.t ?? Infinity) > a);
      if (len >= 6 && !asleep) {
        const rate = inSpan.length / len;
        if (rate < R.blinkRate[0] || rate > R.blinkRate[1]) findings.push({ kind: 'BLINK', t: a, actor: name, text: `${inSpan.length} blinks in ${len.toFixed(1)} s on screen (${rate.toFixed(2)} a second; people blink ${R.blinkRate[0]}-${R.blinkRate[1]})` });
      }
      if (!asleep) { let last = a; for (const x of [...inSpan, { t: b }]) { if (x.t - last > R.noBlinkFor) findings.push({ kind: 'BLINK', t: last, actor: name, text: `no blink for ${(x.t - last).toFixed(1)} s (from ${last.toFixed(1)} s)` }); last = x.t; } }
    }
    // a blink is the whole dip, about twice the time the lids are shut; the shut part alone must be 1-3 frames
    for (const x of S.blinks) { const fr = x.shut * 24; if (fr > R.blinkFrames[1] * .6) findings.push({ kind: 'BLINK', t: x.t, actor: name, text: `eyes shut for ${fr.toFixed(1)} frames (a blink shuts them for 1-3 of its ${R.blinkFrames[0]}-${R.blinkFrames[1]})` }); }
    // each declared beat: on camera, big enough, the face shows it, the eyes are on their target
    const B = script.beatsOf(name);
    for (const [i, b] of B.entries()) {
      if (b.t < from - 1e-6 || b.t > to || b.t < 0) continue;
      const next = B[i + 1]?.t ?? Infinity, tt = Math.min(b.t + R.settle * Math.max(1, b.tempo ?? 1), Math.max(b.t, next - .05), to);
      if (tt - b.t < .3) continue; // replaced by the next beat before it could arrive
      if (shotAt && shotAt(b.t) !== shotAt(tt)) continue; // the beat straddles a cut: the next shot is judged by its own beats
      const what = `${typeof b.emotion === 'string' ? b.emotion : 'custom'}${b.line ? ` (line ${b.line}, ${b.role})` : ''}`;
      // POP: a change that one frame carries most of
      if (R.popShare && !b.snap) {
        renderFrame(b.t); const v0 = view(fig);
        if (v0 && v0.on && v0.facing > .25 && v0.faceFrac >= R.readableFace) {
          const rows = [], talks = x => (script.speaking?.(name, x) ?? 0) > 0; let talking = false;
          for (let x = b.t - .25; x <= Math.min(next - .15, b.t + .6); x += 1 / fps) { // stop before the next beat's own lead (its mouth or brows go up to 0.14 s early): a change cut half way looks like a pop
            if (shotAt && shotAt(x) !== shotAt(b.t)) continue; renderFrame(x); const m = fig.face.metrics(); talking ||= talks(x); rows.push([m.browHeight, m.browTilt / 40, m.mouthCurve, m.mouthWidth / 2, m.mouthOpen]); }
          const NAMES = ['brows (height)', 'brows (tilt)', 'corners of the mouth', 'width of the mouth', 'opening of the mouth'];
          for (let c = 0; c < (talking ? 2 : 5) && rows.length > 3; c++) {
            const col = rows.map(r => r[c]), range = Math.max(...col) - Math.min(...col); if (range < R.popMin) continue;
            let worst = 0, at = 0; for (let k = 1; k < col.length; k++) if (Math.abs(col[k] - col[k - 1]) > worst) { worst = Math.abs(col[k] - col[k - 1]); at = k; }
            if (worst > R.popShare * range) findings.push({ kind: 'POP', t: b.t, actor: name, text: `${what}: the ${NAMES[c]}: ${Math.round(worst / range * 100)} % of the change is made in one frame (${R.popShare * 100} % at most: ease it over 4 frames)` });
          }
        }
      }
      // STILL: after the change, nothing but the features moves
      if (R.stillAfter && next - tt >= R.stillAfter && tt + R.stillAfter <= to && (!shotAt || shotAt(tt + R.stillAfter) === shotAt(tt))) {
        renderFrame(tt); const v0 = view(fig);
        if (v0 && v0.on && v0.facing > .25 && v0.faceFrac >= R.stillFace) {
          const f0 = fwd.clone(); let turn = 0, grow = 0;
          for (let x = tt + .25; x <= tt + R.stillAfter + 1e-6; x += .25) { renderFrame(x); const v1 = view(fig); if (!v1) continue; turn = Math.max(turn, Math.acos(clamp(f0.dot(fwd), -1, 1)) * 180 / Math.PI); grow = Math.max(grow, v1.faceFrac / v0.faceFrac - 1); }
          if (turn < R.stillTurn && grow < R.stillGrow) findings.push({ kind: 'STILL', t: tt, actor: name, text: `${what}: for ${R.stillAfter} s after it arrives only the features move: the head turns ${turn.toFixed(1)} degrees and the face grows ${Math.round(grow * 100)} % in the frame (a hold needs ${R.stillTurn} degrees or a push-in of ${R.stillGrow * 100} %)` });
        }
      }
      renderFrame(tt);
      const v = view(fig); if (!v || fig.visible === false) continue;
      const label = `${typeof b.emotion === 'string' ? b.emotion : 'custom'}${b.line ? ` (line ${b.line}, ${b.role})` : ''}`;
      if (!v.on || v.faceFrac < .04) continue; // off screen or a figure in the distance: not this shot's face
      if (v.facing <= .25) { if (b.role === 'listener' || b.role === 'after' || b.snap) continue; /* over a listener's shoulder */ findings.push({ kind: 'HIDDEN', t: b.t, actor: name, text: `${label}: the face is turned from the camera when it changes (show the face, or move the beat)` }); continue; }
      if (v.eyePx < R.minEyePx) { findings.push({ kind: 'SMALL', t: b.t, actor: name, text: `${label}: an eye is ${v.eyePx.toFixed(0)} px wide at 1080p (needs ${R.minEyePx}); the face cannot read, go closer` }); continue; }
      // BLOCKED: when the beat has arrived, an eye, a brow or the mouth behind another head, a shoulder, a hand, a prop
      // (the user, 2026-12-04, on act IV of the test: "this person's head is blocking the other person's facial
      // expression test"). OCCLUDED waits half a second; a beat is judged on the frame it arrives
      if (R.blocked) {
        const hid = features(fig).map(([what, pt]) => [what, behind(fig, pt)]).filter(([, by]) => by);
        if (hid.length) findings.push({ kind: 'BLOCKED', t: b.t, actor: name, text: `${label}: at ${tt.toFixed(2)} s ${hid.map(([w, by]) => `the ${w} is behind ${nameOf(by)}`).join(', ')}: the face that acts the beat must be seen whole (move the lens, the figures or the cut)` });
      }
      const act = fig.userData.faceAct, m = fig.face.metrics();
      // CONTRAST: what the features are on the rendered frame, against the skin beside them
      if (sample && v.eyePx >= R.contrastEyePx && !(act?.blinking > .1)) { // (the cheek's own brightness is kept for the stats: S.cheeks)
        const A = fig.face.acting, P = A.points(), local = ([x, y]) => A.group.localToWorld(new T.Vector3(x * A.px, y * A.px, 0)), max = l => { const k = l.filter(x => x != null); return k.length ? Math.max(...k) : null; }, min = l => { const k = l.filter(x => x != null); return k.length ? Math.min(...k) : null; };
        const F = features(fig).filter(([, pt]) => !behind(fig, pt));
        const cheeks = P.cheeks.map(c => rgbAt(local(c))).filter(Boolean).sort((a, b) => lumaOf(b) - lumaOf(a)), brows = F.filter(f => /brow/.test(f[0])).map(f => rgbAt(f[1])).filter(Boolean).sort((a, b) => lumaOf(a) - lumaOf(b));
        // the iris beside the pupil, in an eye open enough to show it
        const irises = v.eyePx >= R.irisEyePx && A.current.lidU < .4 ? A.eyes.filter(e => e.iris.visible).map(e => [e, e.iris.localToWorld(new T.Vector3(.36, 0, 0))]).filter(([, pt]) => !behind(fig, pt)).map(([, pt]) => rgbAt(pt)).filter(Boolean).sort((a, b) => saturationOf(b) - saturationOf(a)) : [];
        const lumas = { skin: cheeks[0] ? lumaOf(cheeks[0]) : null, brow: brows[0] ? lumaOf(brows[0]) : null, lip: min(F.filter(f => f[0] === 'mouth').map(f => seenAt(f[1]))), white: max(P.whites.map(c => seenAt(local(c)))), rgb: { skin: cheeks[0], brow: brows[0], iris: irises[0] } };
        if (lumas.skin != null) S.cheeks.push(lumas.skin);
        if (lumas.skin > R.whiteSkinMax && lumas.white != null) { const key = name + '|hot|' + (shotAt ? shotAt(tt) : 0); if (!said.has(key)) { said.add(key); notes.push({ kind: 'EXPOSURE', t: tt, actor: name, text: `${what}: the lit cheek is ${Math.round(lumas.skin)} of 255 on screen (the reference's: 112-120): the whites (${Math.round(lumas.white)}, ${(lumas.white / lumas.skin).toFixed(2)} x) are not judged, there is no room above such a cheek. The look's exposure` }); } }
        if (lumas.skin != null && lumas.skin < R.contrastSkin) lumas.skin = null; // in shade: nothing to hold the features against
        for (const text of contrastFaults(lumas, R)) { const key = name + '|' + (shotAt ? shotAt(tt) : 0) + '|' + text.slice(0, 14); if (!said.has(key)) { said.add(key); findings.push({ kind: 'CONTRAST', t: tt, actor: name, text: `${what}: ${text}` }); } }
      }
      if (typeof b.emotion === 'string' && (b.amount ?? 1) >= .8) {
        const got = nearestEmotion(m, { speaking: (script.speaking?.(name, tt) ?? 0) > 0 || (act?.talk ?? 0) > 0, layout: layoutKey(fig) });
        if (got.name !== b.emotion && got.all[b.emotion] > got.distance + .35 && !(act?.blinking > .3)) findings.push({ kind: 'EMOTION', t: b.t, actor: name, text: `${label}: the face shows "${got.name}" at ${tt.toFixed(2)} s (distance ${got.distance.toFixed(2)}; to ${b.emotion}: ${got.all[b.emotion].toFixed(2)})` });
      }
      if (b.lookTo && (tt - b.t >= R.settle - 1e-6 || b.lookTo === b.lookFrom || b.snap)) { // the head needs the settle time to arrive (less a rounding error: 5.6 - 5 is under 0.6, and for two rounds no new look was ever judged)
        const said = lookPoint(b.lookTo, tt, new T.Vector3()), pt = act?.cheated && act.aim ? act.aim.clone() : said?.clone(); // a two-shot's cheat is judged at the point it aims at, and for how far that is from who it looks at
        if (pt && act?.cheated) { const eye = eyePoint(fig, new T.Vector3()), off = Math.acos(clamp(pt.clone().sub(eye).normalize().dot(said.clone().sub(eye).normalize()), -1, 1)) * 180 / Math.PI; if (off > R.cheatMax) findings.push({ kind: 'GAZE', t: b.t, actor: name, text: `${label}: the look is cheated ${off.toFixed(0)} degrees off the one it is said to (${R.cheatMax} at most)` }); }
        if (pt) { const dir = eyeDirection(fig, new T.Vector3()), want = pt.sub(eyePoint(fig, new T.Vector3())).normalize(), err = Math.acos(clamp(dir.dot(want), -1, 1)) * 180 / Math.PI; if (err > R.gazeError) findings.push({ kind: 'GAZE', t: b.t, actor: name, text: `${label}: the eyes are ${err.toFixed(0)} degrees off their target at ${tt.toFixed(2)} s (turn the head or the body: the eyes reach 35 degrees)` }); }
      }
    }
  }
  // CUT: the frames round every cut. A blink on a shot's first or last frames, a face still changing when the camera
  // leaves, a face that changes in a shot's first frames.
  if (shotAt) {
    const cutTimes = []; for (let k = Math.ceil(from * fps) + 1; k / fps <= to; k++) { const a = shotAt(k / fps), b = shotAt((k - 1) / fps); if (a !== b && a > from) cutTimes.push(a); }
    const read = (fig, t) => { renderFrame(t); const v = view(fig); if (!v || !v.on || v.facing <= .25 || v.faceFrac < R.readableFace) return null; const m = fig.face.metrics(); return { eye: m.eyeOpen, ch: [m.browHeight, m.browTilt / 40, m.mouthCurve, m.eyeOpen], blink: fig.userData.faceAct?.blinking ?? 0 }; };
    const NAMES = ['brows (height)', 'brows (tilt)', 'corners of the mouth', 'lids'];
    for (const c of cutTimes) {
      const first = Math.ceil(c * fps - 1e-6) / fps, last = first - step; // the new shot's first frame, the old shot's last
      for (const name of script.names) {
        const fig = script.cast[name]; if (!fig?.face?.acting) continue;
        for (const [side, t0, dir, frames] of [['after', first, 1, R.cutAfter], ['before', last, -1, R.cutBefore]]) {
          if (t0 < from || t0 > to || shotAt(t0) !== shotAt(t0 + dir * frames * step)) continue; // a shot shorter than the window
          const a = read(fig, t0); if (!a) continue;
          const b = read(fig, t0 + dir * step), far = read(fig, t0 + dir * 8 * step), near = read(fig, t0 + dir * frames * step);
          const what = side === 'after' ? `the first frames of the shot at ${c.toFixed(2)} s` : `the last frames before the cut at ${c.toFixed(2)} s`;
          // eyes shut on the cut, against how open they are a third of a second into (or before) the shot
          const open = shotAt(t0 + dir * 8 * step) === shotAt(t0) && far ? far.eye : null;
          if (open > .3 && (a.eye < R.cutShut * open || (b && b.eye < R.cutShut * open))) { findings.push({ kind: 'CUT', t: t0, actor: name, text: `${what}: the eyes are ${Math.round(Math.min(a.eye, b?.eye ?? a.eye) / open * 100)} % open (a blink on a cut; none from 6 frames before a cut to 4 after)` }); continue; }
          if (!near) continue;
          // a change inside those frames, as a share of that channel's whole change in the 0.6 s on this side of the cut
          const span = []; for (let k = 0; k <= Math.round(.6 * fps); k++) { const x = t0 + dir * k * step; if (x < from || x > to || shotAt(x) !== shotAt(t0)) break; const r = read(fig, x); if (r) span.push(r.ch); }
          for (let ch = 0; ch < 4; ch++) {
            if (ch === 3 && (a.blink > .1 || near.blink > .1)) continue; // a blink is judged above
            const col = span.map(r => r[ch]), range = Math.max(...col) - Math.min(...col), d = Math.abs(near.ch[ch] - a.ch[ch]);
            if (range >= R.popMin && d > R.cutMove * range) { findings.push({ kind: 'CUT', t: t0, actor: name, text: side === 'after' ? `${what}: the ${NAMES[ch]} move ${Math.round(d / range * 100)} % of their change in the shot's first ${frames} frames (the face twitches on the cut: snap it at the cut, or begin it 4 frames in)` : `${what}: the ${NAMES[ch]} are still arriving (${Math.round(d / range * 100)} % of their change in the last ${frames} frames): hold a face 4 frames before the camera leaves, or let it arrive in the next shot` }); break; }
          }
        }
      }
    }
  }
  findings.sort((a, b) => a.t - b.t); notes.sort((a, b) => a.t - b.t);
  return { findings, stats, notes };
}
const layoutKey = fig => { const L = fig.face.acting.layout; return { eyeW: L.eyeW, eyeH: L.eyeH, eyeDX: L.eyeDX, browW: L.browW, browThick: L.browThick, irisW: L.irisW, irisH: L.irisH, ...(L.bearing ? { bearing: L.bearing } : {}), ...(L.own ? { browGap: L.browGap, browArch: L.browArch, irisIn: L.irisIn, mouthScale: L.mouthScale } : {}) }; };

/**
 * What can be said of faces that have no script: the painted faces of the older films (claudeFace.js, the cast kit's
 * villager face), driven by the director's expression track. For every figure whose face is readable in the frame (a
 * tenth of its height or more, turned to the camera) it reads the expression the film sets on it each frame and reports
 *   HELD     one expression for a whole shot of 3 s or more: the brows and the corners of the mouth never change
 *            (blinks and the mouth moving with the voice do not count: the user's "one expression held")
 *   FROZEN   nothing at all changes for 1.5 s (no blink either)
 *   BLINK    blinks outside a human rate over 6 s or more on screen
 * cast: the film's figures (each with head and face.set). Returns { findings, stats, painted: true }.
 * It cannot say whether a face shows the right emotion or looks at the right thing: only a faceScript declares those.
 */
export function auditPaintedFaces({ cast, renderFrame, camera, duration, fps = 24, from = 0, to = duration, rules = {}, shotAt } = {}) {
  const R = { ...FACE_RULES, ...rules }, findings = [], stats = {};
  const figs = (cast ?? []).filter(f => f?.head?.isObject3D && typeof f.face?.set === 'function' && !f.face.acting);
  const undo = figs.map(f => { const face = f.face, set = face.set; face.set = function (e) { f.userData.faceSet = { ...(e ?? {}) }; return set.call(this, e); }; return () => { face.set = set; }; });
  const hp = new T.Vector3(), cp = new T.Vector3(), toCam = new T.Vector3(), fwd = new T.Vector3(), q = new T.Quaternion(), sc = new T.Vector3();
  const visible = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
  const view = fig => {
    if (!visible(fig)) return null;
    eyePoint(fig, hp); camera.getWorldPosition(cp); toCam.copy(cp).sub(hp); const d = toCam.length(); toCam.normalize();
    fig.head.getWorldQuaternion(q); fwd.set(0, 0, -1).applyQuaternion(q);
    const ndc = _v.copy(hp).project(camera), on = Math.abs(ndc.x) < 1.02 && Math.abs(ndc.y) < 1.02 && ndc.z < 1;
    const s = fig.head.getWorldScale(sc).x, span = 2 * d * Math.tan(camera.fov * Math.PI / 360), [hw, hh] = fig.spec?.head?.size ?? [.5, .5];
    return { on, facing: fwd.dot(toCam), faceFrac: hh * s / span, eyePx: hw * .25 * s / span * 1080 * Math.max(0, fwd.dot(toCam)) };
  };
  const EXPR = ['browY', 'browTilt', 'smile', 'asym', 'happy', 'gazeX', 'gazeY'], ALL = [...EXPR, 'eyeOpen', 'mouthOpen'];
  const S = new Map(figs.map(f => [f, { span: null, readable: 0, maxEyePx: 0, blinks: 0 }]));
  const close = f => {
    const st = S.get(f), sp = st.span; st.span = null; if (!sp || sp.n < 2) return;
    const len = sp.t1 - sp.t0, name = f.name || 'figure', range = k => sp.max[k] - sp.min[k];
    if (len >= 3 && EXPR.every(k => range(k) < .08)) findings.push({ kind: 'HELD', t: sp.t0, actor: name, text: `one expression held for ${len.toFixed(1)} s in a ${sp.frac >= .3 ? 'close-up' : 'medium shot'} (the brows and the corners of the mouth never change; the face is ${(sp.frac * 100).toFixed(0)} % of the frame's height)` });
    if (sp.frozen > R.frozenAfter) findings.push({ kind: 'FROZEN', t: sp.frozenAt, actor: name, text: `face has not moved for ${sp.frozen.toFixed(1)} s (from ${sp.frozenAt.toFixed(2)} s): no blink, no change` });
    if (len >= 6) { const rate = sp.blinks / len; if (rate < R.blinkRate[0] || rate > R.blinkRate[1]) findings.push({ kind: 'BLINK', t: sp.t0, actor: name, text: `${sp.blinks} blinks in ${len.toFixed(1)} s on screen (${rate.toFixed(2)} a second; people blink ${R.blinkRate[0]}-${R.blinkRate[1]})` }); }
    st.blinks += sp.blinks;
  };
  const step = 1 / fps;
  try {
    for (let t = from; t <= to + 1e-6; t += step) {
      renderFrame(t);
      const shot = shotAt ? shotAt(t) : 0;
      for (const f of figs) {
        const st = S.get(f), v = view(f), e = f.userData.faceSet;
        const readable = v && e && v.on && v.facing > .25 && v.faceFrac >= R.readableFace;
        if (!readable || (st.span && st.span.shot !== shot)) close(f);
        if (!readable) continue;
        const val = k => e[k] ?? (k === 'eyeOpen' ? 1 : 0);
        let sp = st.span;
        if (!sp) sp = st.span = { t0: t, t1: t, n: 0, shot, frac: v.faceFrac, min: {}, max: {}, last: null, holdT: t, frozen: 0, frozenAt: t, blinks: 0, shut: false, open: val('eyeOpen') };
        for (const k of ALL) { const x = val(k); sp.min[k] = Math.min(sp.min[k] ?? x, x); sp.max[k] = Math.max(sp.max[k] ?? x, x); }
        if (!sp.last || ALL.some(k => Math.abs(val(k) - sp.last[k]) > .02)) { sp.last = Object.fromEntries(ALL.map(k => [k, val(k)])); sp.holdT = t; }
        else if (t - sp.holdT > sp.frozen) { sp.frozen = t - sp.holdT; sp.frozenAt = sp.holdT; }
        sp.open = Math.max(sp.open, val('eyeOpen')); const shut = val('eyeOpen') < sp.open * .4;
        if (shut && !sp.shut) sp.blinks++; sp.shut = shut;
        sp.t1 = t; sp.n++; sp.frac = Math.max(sp.frac, v.faceFrac); st.readable += step; st.maxEyePx = Math.max(st.maxEyePx, v.eyePx);
      }
    }
    for (const f of figs) close(f);
  } finally { for (const u of undo) u(); }
  for (const f of figs) { const st = S.get(f); if (st.readable > 0) stats[f.name || 'figure'] = { readableSeconds: +st.readable.toFixed(2), blinks: st.blinks, blinkRate: +(st.blinks / st.readable).toFixed(2), maxEyePx: Math.round(st.maxEyePx) }; }
  findings.sort((a, b) => a.t - b.t);
  return { findings, stats, painted: true };
}
