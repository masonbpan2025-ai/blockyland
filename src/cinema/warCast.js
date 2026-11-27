// The cast of 战国风云 · 烽火戏诸侯 (WARRING_STATES_STORY.md), on the bendy figure rig (ironFigure.js), in the look of a
// blocky war animation: square heads with pixel faces whose thick brows do the acting, robes and armour painted on the
// boxes, and props held in the hands.
//   King You (a black-and-red robe, the mian crown with its bead tassels), Bao Si (white and rose, a high bun with
//   gold pins), Guo Shifu (purple, a thin goatee), the Duke of Zheng (bronze armour over green, a grey beard), the
//   lords of Qi (round, blue; pyjamas and a night-cap for the night scene), Jin (tall, red and black) and Qin (black),
//   the old beacon keeper, the Marquis of Shen, the Quanrong chief and his warriors (wolf hats, furs), Zhou soldiers
//   (bronze helmets, red lamellar), court extras; horses and a donkey.
// Original designs: no character, costume or model is taken from another film.
import * as T from 'three';
import { makeFigure, part, glowBox, paintedFace, shade, hash } from './ironFigure.js';

const SKIN = { fair: '#f0c9a0', warm: '#e2b088', tan: '#c99068', old: '#e6bc98', rong: '#b07a52' };
const cloth = (c, amt = .05, seed = 1) => g => g.noise(c, amt, seed, 2);

// ------------------------------------------------------------------ the face
/**
 * A pixel face for a square head, in the style of blocky animation: two eyes (white, a coloured iris, a dark pupil),
 * thick brows that carry the acting, a mouth that opens with the voice. look: { skin, iris, brow, hair (a fringe),
 * beard, moustache, goatee, lashes, lip, old (wrinkles), scar, eyeY, eyeW, eyeH, gap, mouthY, browThick, paint }.
 */
export function blockFace(look) {
  const { skin, iris = '#3a2a1a', brow = '#2a1a10', lip = shade(skin, .6), eyeY = .44, eyeW = .19, eyeH = .13, gap = .075, mouthY = .76, browThick = .06 } = look;
  return (g, e) => {
    const { r } = g;
    g.noise(skin, .025, 3, 2);
    // the fringe and the temples (hair painted on the face's own plane)
    if (look.hair) { r(0, 0, 1, look.fringe ?? .13, look.hair); r(0, 0, .07, .42, look.hair); r(.93, 0, .07, .42, look.hair); if (look.part) r(.42, (look.fringe ?? .13), .16, .04, look.hair); }
    if (look.paint) look.paint(g, e);
    // eyes
    for (const side of [-1, 1]) {
      const x = side < 0 ? .5 - gap - eyeW : .5 + gap;
      let open = Math.max(0, Math.min(1.4, e.eyeOpen * (side > 0 && e.wink ? 1 - e.wink : 1)));
      if (e.happy > .55 && open > .15) { // laughing: closed crescents
        r(x, eyeY + eyeH * .55, eyeW * .22, eyeH * .25, '#1c120c'); r(x + eyeW * .18, eyeY + eyeH * .3, eyeW * .64, eyeH * .25, '#1c120c'); r(x + eyeW * .78, eyeY + eyeH * .55, eyeW * .22, eyeH * .25, '#1c120c');
        continue;
      }
      if (open < .2) { r(x, eyeY + eyeH * .55, eyeW, eyeH * .18, '#1c120c'); continue; }
      const h = eyeH * Math.min(open, 1.3), top = eyeY + (eyeH - h) * .6;
      r(x, top, eyeW, h, '#f6f2ea');
      const iw = eyeW * .5, ix = x + (eyeW - iw) / 2 + side * -eyeW * .12 + e.gazeX * eyeW * .22, iy = top + Math.max(0, (h - eyeH * .9) / 2) + e.gazeY * eyeH * .12;
      r(ix, iy, iw, Math.min(h, eyeH * .95), iris); r(ix + iw * .25, iy + Math.min(h, eyeH) * .25, iw * .5, Math.min(h, eyeH) * .55, '#100a06');
      r(ix + iw * .1, iy + .006, iw * .3, Math.min(h, eyeH) * .22, 'rgba(255,255,255,.85)');
      if (look.lashes) { r(x - .015, top - .02, eyeW + .03, .03, '#1c120c'); r(side < 0 ? x - .035 : x + eyeW + .005, top - .035, .03, .03, '#1c120c'); }
      if (open < .9) r(x, top - .005, eyeW, Math.max(.012, eyeH * (1 - open) * .7), shade(skin, .82)); // the lid
    }
    // brows: tilt > 0 knits the inner ends down (anger), < 0 lifts them (worry, sadness); browY < 0 raises them
    for (const side of [-1, 1]) {
      const n = 5, x0 = side < 0 ? .5 - gap - eyeW - .02 : .5 + gap + eyeW + .02, x1 = side < 0 ? .5 - gap + .01 : .5 + gap - .01;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1), x = x0 + (x1 - x0) * u, inner = u;
        const yy = eyeY - .075 - browThick + e.browY * .035 + e.browTilt * .05 * inner - e.browTilt * .012 - (side > 0 ? e.asym * .025 : 0);
        r(Math.min(x, x + (x1 - x0) / n), yy, Math.abs(x1 - x0) / n + .008, browThick, brow);
      }
    }
    if (look.old) { r(.2, eyeY - .19, .6, .015, shade(skin, .82)); r(.26, eyeY - .15, .48, .012, shade(skin, .85)); for (const s of [-1, 1]) r(s < 0 ? .1 : .87, eyeY + .02, .03, .07, shade(skin, .84)); }
    if (look.scar) { r(.66, eyeY - .14, .025, .3, shade(skin, .62)); }
    if (e.blush > .05) { g.p.globalAlpha = Math.min(1, e.blush) * .55; r(.12, eyeY + eyeH + .05, .15, .06, '#ea7a7e'); r(.73, eyeY + eyeH + .05, .15, .06, '#ea7a7e'); g.p.globalAlpha = 1; }
    r(.46, eyeY + eyeH + .04, .08, .08, shade(skin, .86)); // the nose's shadow
    // beard under the mouth, so the mouth is drawn on top
    if (look.beard) { r(.08, mouthY - .08, .84, 1 - mouthY + .08, look.beard); r(.02, eyeY + eyeH + .1, .1, .3, look.beard); r(.88, eyeY + eyeH + .1, .1, .3, look.beard); }
    if (look.goatee) r(.4, mouthY + .06, .2, 1 - mouthY - .06, look.goatee);
    // the mouth
    const open = Math.max(0, Math.min(1, e.mouthOpen)), smile = Math.max(-1, Math.min(1, e.smile)), mw = (look.mouthW ?? .3) * (1 - e.round * .35 + Math.max(0, smile) * .25);
    if (open > .1) {
      const mh = .045 + open * .14, x = .5 - mw / 2, y = mouthY - mh * .35;
      r(x, y, mw, mh, '#3e1512'); if (e.teeth > .3 || open > .4) r(x + .015, y, mw - .03, .03, '#f4eee2'); if (mh > .1) r(x + mw * .25, y + mh * .62, mw * .5, mh * .3, '#b9454c');
      if (smile > .3) { r(x - .03, y - .03, .035, .035, lip); r(x + mw - .005, y - .03, .035, .035, lip); }
    } else {
      const lift = smile * .035, x = .5 - mw / 2;
      r(x + .03, mouthY, mw - .06, .03, lip); r(x, mouthY - lift, .035, .03, lip); r(x + mw - .035, mouthY - lift - (e.asym > .5 ? .02 : 0), .035, .03, lip);
      if (e.pout > .5) r(x + .06, mouthY + .035, mw - .12, .025, shade(skin, .78));
    }
    if (look.moustache) { const m = look.moustache; r(.27, mouthY - .075, .46, .055, m); if (look.droop) { r(.25, mouthY - .04, .06, .12, m); r(.69, mouthY - .04, .06, .12, m); } }
    if (e.tears > .05) for (const side of [-1, 1]) r(.5 + side * (gap + eyeW * .5) - .012, eyeY + eyeH, .025, .06 + e.tears * .16, '#9fd0f2');
    if (look.dirt) { g.p.globalAlpha = look.dirt; for (let i = 0; i < 9; i++) r(hash(i, 3) * .85, hash(i, 5) * .9, .1, .08, '#4a3622'); g.p.globalAlpha = 1; }
  };
}

// ------------------------------------------------------------------ clothes
/** A robe's front: crossed collar (the left panel over the right), a sash at the waist, a trim colour. */
function robeFront(c, { trim = shade(c, .7), sash = '#d8b04a', pattern, armour } = {}) {
  return g => {
    g.noise(c, .045, 2, 2);
    if (pattern) pattern(g);
    // the crossed collar: a band from the left shoulder down to the right side of the sash
    for (let i = 0; i < 14; i++) { const u = i / 13; g.r(.12 + u * .62, u * .55, .14, .06, trim); }
    g.r(.62, 0, .14, .16, trim); // the under-collar on the right shoulder
    if (armour) armour(g);
    g.r(0, .6, 1, .1, sash); g.r(.44, .6, .12, .22, shade(sash, .8)); // sash and its knot
  };
}
const robeSides = (c, sash = '#d8b04a') => g => { g.noise(c, .045, 5, 2); g.r(0, .6, 1, .1, sash); };
/** A lamellar armour pattern: rows of small plates. */
const lamellar = (c, rows = [.08, .58]) => g => {
  for (let y = rows[0]; y < rows[1]; y += .07) for (let x = 0; x < 1; x += .12) { g.r(x + ((y * 100 | 0) % 2 ? .06 : 0), y, .1, .055, c); g.r(x + ((y * 100 | 0) % 2 ? .06 : 0), y + .045, .1, .012, shade(c, .6)); }
};
const sleeve = (c, cuff, skin) => ({ sides: g => { g.noise(c, .045, 6, 2); g.r(0, .82, 1, .18, cuff); }, top: c, bottom: skin });
const trousers = (c, boot = '#2a1e16') => ({ sides: g => { g.noise(c, .05, 7, 2); g.r(0, .78, 1, .22, boot); }, top: c, bottom: boot });
const skinFaces = skin => ({ all: g => g.noise(skin, .025, 9, 2) });
const shoe = c => ({ all: c, top: shade(c, 1.15) });

/**
 * A person: proportions of a blocky adult (1.85 m), clothes from `o`.
 * o: { name, skin, robe, trim, sash, cuff, legs (trouser colour), boot, hair, hairTop (head top colour), face (look),
 *      skirt: [colour, length] (a robe's skirt over the thighs), wide (torso width), tall (scale), armour (pattern),
 *      pattern, extras(fig) }
 */
function person(o) {
  const skin = o.skin ?? SKIN.warm, robe = o.robe, trim = o.trim ?? shade(robe, .7), sash = o.sash ?? '#c9a24a';
  const w = o.wide ?? .48, d = .27, headS = o.head ?? .46;
  const face = paintedFace([headS, headS], [0, headS / 2, -(headS - .02) / 2 - .0035], blockFace({ skin, ...o.face }), { res: 96 });
  return makeFigure({
    name: o.name, scale: o.tall ?? 1, face,
    leg: { size: [.21, .72, .22], gap: w / 2 - .11, faces: trousers(o.legs ?? shade(robe, .8), o.boot), foot: { size: [.23, .1, .27], faces: shoe(o.boot ?? '#2a1e16') } },
    hips: o.skirt === false ? null : { size: [w + .05, o.skirt?.[1] ?? .36, d + .07], at: -(o.skirt?.[1] ?? .36) / 2 + .14, faces: { sides: g => { g.noise(o.skirt?.[0] ?? robe, .045, 8, 2); g.r(0, .9, 1, .1, trim); g.r(.46, 0, .08, 1, shade(o.skirt?.[0] ?? robe, .82)); }, top: robe, bottom: shade(robe, .6) } },
    torso: { size: [w, .7, d], waist: .3, faces: { front: robeFront(robe, { trim, sash, pattern: o.pattern, armour: o.armour }), sides: robeSides(robe, sash), back: robeSides(robe, sash), top: robe, bottom: robe } },
    arm: { size: [.2, .7, .2], faces: sleeve(robe, o.cuff ?? trim, skin), hand: { size: [.19, .12, .19], faces: skinFaces(skin) } },
    head: { size: [headS, headS, headS - .02], neck: .01, faces: { all: g => g.noise(skin, .02, 5, 2), top: o.hairTop ?? o.hair ?? skin, back: o.hair ?? skin, left: o.hair ? g => { g.noise(skin, .02, 6, 2); g.r(0, 0, 1, .35, o.hair); g.r(.55, 0, .45, 1, o.hair); } : skin, right: o.hair ? g => { g.noise(skin, .02, 7, 2); g.r(0, 0, 1, .35, o.hair); g.r(0, 0, .45, 1, o.hair); } : skin } },
    extras: f => {
      // wide sleeves: a cuff that flares at the wrist
      for (const fore of [f.foreL, f.foreR]) if (o.wideSleeves !== false) part(fore, [.27, .2, .27], [0, -.27, 0], { sides: cloth(o.cuff ?? trim, .04, 3), top: o.cuff ?? trim, bottom: shade(o.cuff ?? trim, .6) });
      o.extras?.(f);
    },
  });
}

// ------------------------------------------------------------------ hats, hair, weapons
/** The mian crown: a board above the head, bead tassels hanging in front and behind. */
export function mian(H, s) {
  const crown = new T.Group(); crown.position.set(0, s + .03, 0); H.add(crown);
  part(crown, [.24, .16, .3], [0, .02, 0], '#1a1414');
  part(crown, [.4, .035, .6], [0, .12, -.02], { all: '#121010', top: '#1a1212', bottom: '#8a1a14' }, null, [-.06, 0, 0]);
  part(crown, [.5, .03, .03], [0, .06, 0], '#d8b04a', { metalness: .8, roughness: .3 }); // the gold pin
  const beads = [];
  for (const z of [-.31, .27]) for (let i = 0; i < 6; i++) {
    const strand = new T.Group(); strand.position.set(-.17 + i * .068, .1, z); crown.add(strand);
    for (let k = 0; k < (z < 0 ? 2 : 4); k++) part(strand, [.035, .035, .035], [0, -.05 - k * .05, 0], k % 2 ? '#e8d8a0' : '#c0392b', { roughness: .3, metalness: .2 });
    beads.push(strand);
  }
  return { crown, beads };
}
const capOf = (H, s, c = '#141214') => { part(H, [.16, .14, .22], [0, s + .07, .02], c); part(H, [.03, .03, .34], [0, s + .1, .02], '#d8c070', { metalness: .6, roughness: .3 }); };
/** A top-knot of hair (most men) on the crown of the head. */
const knot = (H, s, hair) => part(H, [.16, .12, .16], [0, s + .06, .04], hair);
function bronzeHelmet(H, s, plume) {
  const b = '#a8823a', dark = '#6e5424';
  part(H, [s + .06, .2, s + .04], [0, s - .04, 0], { all: g => { g.noise(b, .06, 4, 2); g.r(0, .8, 1, .2, dark); }, top: b }, { metalness: .65, roughness: .4 });
  part(H, [s + .08, .14, .08], [0, s - .22, s / 2], { all: dark }, { metalness: .6, roughness: .4 }); // neck guard
  for (const x of [-1, 1]) part(H, [.05, .2, .14], [x * (s / 2 + .04), s * .55, -s / 2 + .1], { all: b }, { metalness: .65, roughness: .4 }); // cheek guards
  if (plume) { part(H, [.06, .1, .06], [0, s + .1, 0], dark); part(H, [.08, .26, .2], [0, s + .26, .06], plume, null, [.4, 0, 0]); }
}
function wolfHat(H, s, fur = '#7a6a5a') {
  part(H, [s + .06, .2, s + .06], [0, s - .02, 0], { all: g => { g.noise(fur, .14, 4, 1); }, top: g => g.noise(fur, .14, 5, 1) }, { roughness: 1 });
  for (const x of [-1, 1]) part(H, [.1, .16, .06], [x * .15, s + .14, -.04], { all: g => { g.noise(fur, .1, 6, 1); g.r(.3, .3, .4, .7, '#d8a090'); } });
  part(H, [.28, .14, .22], [0, s + .02, -s / 2 - .08], { all: g => g.noise(shade(fur, .9), .12, 7, 1), front: g => { g.noise(shade(fur, .9), .12, 7, 1); g.r(.15, .25, .2, .18, '#1a1410'); g.r(.65, .25, .2, .18, '#1a1410'); g.r(.4, .65, .2, .2, '#1a1410'); } }); // the wolf's muzzle over the brow
  part(H, [s + .08, .08, .3], [0, s - .12, s / 2 + .08], { all: g => g.noise(fur, .14, 8, 1) }); // the pelt down the back
}
export function ge(hand, len = 2.1) { // the dagger-axe: a long shaft, a bronze blade at right angles at the top
  const g = new T.Group(); hand.add(g);
  part(g, [.05, len, .05], [0, len * .35, 0], '#6b4a2c');
  part(g, [.05, .07, .42], [0, len * .82, -.18], '#b8954a', { metalness: .7, roughness: .35 });
  part(g, [.04, .2, .06], [0, len * .85 + .08, 0], '#b8954a', { metalness: .7, roughness: .35 });
  part(g, [.12, .1, .06], [0, len * .82, .02], '#c0392b');
  return g;
}
export function sword(hand, c = '#c8ccd0') { const g = new T.Group(); hand.add(g); part(g, [.04, .2, .06], [0, -.02, 0], '#3a2a1a'); part(g, [.2, .04, .07], [0, .1, 0], '#b8954a', { metalness: .7 }); part(g, [.035, .78, .08], [0, .5, 0], c, { metalness: .85, roughness: .25 }); return g; }
export function axe(hand) { const g = new T.Group(); hand.add(g); part(g, [.05, 1.1, .05], [0, .35, 0], '#5a3a22'); part(g, [.05, .3, .26], [0, .8, -.12], '#8a8e94', { metalness: .7, roughness: .4 }); return g; }
export function sabre(hand) { const g = new T.Group(); hand.add(g); part(g, [.04, .2, .06], [0, -.02, 0], '#2a1a10'); for (let i = 0; i < 6; i++) part(g, [.03, .15, .07], [0, .14 + i * .13, -i * i * .006], '#c8ccd0', { metalness: .85, roughness: .25 }, [-.06 * i, 0, 0]); return g; }
export function shield(arm, c = '#8a1a14', emblem = '#d8b04a') {
  const g = new T.Group(); arm.add(g); g.position.set(0, -.3, -.14);
  part(g, [.5, .7, .05], [0, 0, 0], { all: shade(c, .6), back: g2 => { g2.noise(c, .05, 3, 2); g2.r(.08, .08, .84, .84, shade(c, .8)); g2.r(.35, .25, .3, .5, emblem); g2.r(.2, .4, .6, .2, emblem); } });
  return g;
}
export function bow(hand) { const g = new T.Group(); hand.add(g); for (let i = -3; i <= 3; i++) part(g, [.04, .2, .04], [0, i * .17, Math.abs(i) * Math.abs(i) * .012], '#5a3a1a', null, [i * .08, 0, 0]); part(g, [.01, 1.1, .01], [0, 0, .12], '#e8e0c8'); return g; }
export function torch(hand) { const g = new T.Group(); hand.add(g); part(g, [.06, .7, .06], [0, .2, 0], '#5a3a22'); glowBox(g, [.12, .16, .12], [0, .6, 0], 0xffa040, 3); const l = new T.PointLight(0xff9a40, 4, 8, 2); l.position.set(0, .7, 0); g.add(l); g.userData.light = l; return g; }
export function banner(hand, c, glyph) {
  const g = new T.Group(); hand.add(g); part(g, [.05, 2.6, .05], [0, .9, 0], '#5a3a22');
  part(g, [.04, .9, .6], [0, 1.75, -.32], { all: c, left: g2 => { g2.noise(c, .06, 2, 2); g2.p.fillStyle = '#f2e6c8'; g2.p.font = `900 ${g2.h * .5}px serif`; g2.p.textAlign = 'center'; g2.p.textBaseline = 'middle'; g2.p.fillText(glyph, g2.w / 2, g2.h / 2); }, right: g2 => { g2.noise(c, .06, 2, 2); g2.p.fillStyle = '#f2e6c8'; g2.p.font = `900 ${g2.h * .5}px serif`; g2.p.textAlign = 'center'; g2.p.textBaseline = 'middle'; g2.p.fillText(glyph, g2.w / 2, g2.h / 2); } });
  return g;
}

// ------------------------------------------------------------------ the court
export function king() {
  return person({ name: 'king', skin: SKIN.fair, robe: '#1e1a22', trim: '#9a1e1a', cuff: '#9a1e1a', sash: '#d8b04a', skirt: ['#8a1e18', .4], legs: '#8a1e18', boot: '#3a1210', hair: '#16120e', hairTop: '#16120e',
    pattern: g => { for (const [x, y] of [[.15, .25], [.7, .3], [.2, .8], [.75, .82]]) { g.r(x, y, .1, .06, '#d8b04a'); g.r(x + .03, y - .03, .04, .12, '#d8b04a'); } },
    face: { iris: '#2a1a12', brow: '#16120e', hair: '#16120e', fringe: .1, moustache: '#16120e', mouthW: .26 },
    extras: f => { f.props.mian = mian(f.head, .46); } });
}
export function baosi() {
  return person({ name: 'baosi', skin: '#f6d8bf', robe: '#f3ece6', trim: '#c84a6a', cuff: '#e6a6b8', sash: '#c84a6a', skirt: ['#e9b7c4', .44], legs: '#e9b7c4', boot: '#c84a6a', hair: '#141016', hairTop: '#141016', wide: .44,
    pattern: g => { for (let i = 0; i < 5; i++) { g.r(hash(i, 1) * .8 + .05, hash(i, 2) * .5 + .05, .05, .05, '#e8a6b8'); g.r(hash(i, 1) * .8 + .07, hash(i, 2) * .5 + .03, .02, .09, '#e8a6b8'); } },
    face: { iris: '#2a1a1a', brow: '#141016', hair: '#141016', fringe: .09, lashes: true, lip: '#c4384e', mouthW: .2, browThick: .04, eyeH: .12 },
    extras: f => {
      const H = f.head; part(H, [.3, .2, .24], [0, .55, .05], '#141016'); part(H, [.2, .16, .16], [0, .69, .08], '#141016'); // the high bun
      for (const s of [-1, 1]) { part(H, [.36, .025, .025], [s * .04, .6, .05], '#e0b84a', { metalness: .8, roughness: .3 }, [0, 0, s * .3]); glowBox(H, [.05, .05, .05], [s * .2, .6 + s * .05, .05], 0xff6a8a, 1.6); }
      part(H, [.44, .5, .06], [0, .2, .25], '#141016'); // long hair down the back
      f.props.hair = part(f.chest, [.4, .5, .05], [0, .25, .16], '#141016');
    } });
}
export function guo() {
  return person({ name: 'guo', skin: SKIN.warm, robe: '#5a2a6a', trim: '#2a1430', sash: '#c9a24a', tall: .97, wide: .42, hair: '#1a1410',
    face: { iris: '#2a1a12', brow: '#1a1410', hair: '#1a1410', fringe: .08, goatee: '#1a1410', moustache: '#1a1410', droop: true, eyeH: .09, mouthW: .26 },
    extras: f => capOf(f.head, .46, '#141214') });
}
export function zheng() {
  return person({ name: 'zheng', skin: SKIN.old, robe: '#2e5a3a', trim: '#1a2e20', sash: '#7a5a2a', legs: '#2e3a2e', hair: '#bab4aa', tall: 1.02,
    armour: lamellar('#9a7a3a'), face: { iris: '#2a1a12', brow: '#d8d2c8', hair: '#bab4aa', fringe: .08, beard: '#c8c2b8', old: true, browThick: .07 },
    extras: f => { f.props.helmet = new T.Group(); f.head.add(f.props.helmet); bronzeHelmet(f.props.helmet, .46, '#c0392b'); f.props.sword = sword(f.handR); f.props.sword.rotation.x = -Math.PI / 2; } });
}
/** The Lord of Qi: round and jolly; `pyjamas` swaps his robe for night clothes and a night-cap (set per frame). */
export function qi() {
  const fig = person({ name: 'qi', skin: SKIN.warm, robe: '#2a4a8a', trim: '#e0c060', sash: '#e0c060', wide: .6, legs: '#1e3060', hair: '#1a1410',
    face: { iris: '#2a1a12', brow: '#1a1410', hair: '#1a1410', fringe: .08, moustache: '#1a1410', droop: true, mouthW: .32 },
    extras: f => { capOf(f.head, .46, '#1e3060'); f.props.cap = f.head.children.at(-2); f.props.pin = f.head.children.at(-1);
      const night = new T.Group(); f.head.add(night); part(night, [.48, .16, .46], [0, .5, 0], '#f2ead8'); part(night, [.14, .3, .14], [.12, .62, .14], '#f2ead8', null, [.5, 0, -.6]); glowBox(night, [.1, .1, .1], [.26, .74, .26], 0xfff0d0, .9); f.props.nightcap = night; } });
  // the pyjamas: the same boxes, re-painted (materials kept side by side and swapped)
  const robes = [], pj = '#efe6d4', underHead = o => { for (; o; o = o.parent) if (o === fig.head) return true; return false; };
  fig.traverse(o => { if (o.isMesh && Array.isArray(o.material) && !underHead(o)) robes.push([o, o.material]); });
  // hands and feet keep their colours; cloth turns to plain night linen
  const night = robes.map(([o, mats]) => mats.map(m => { const n = m.clone(); n.map = null; n.color.set(o.parent === fig.foreL || o.parent === fig.foreR || o.geometry.parameters?.height < .13 ? m.color : pj); if (m.map && o.geometry.parameters?.height < .13) n.map = m.map; return n; }));
  fig.wear = kind => { robes.forEach(([o, mats], i) => { o.material = kind === 'pyjamas' ? night[i] : mats; }); fig.props.nightcap.visible = kind === 'pyjamas'; fig.props.cap.visible = fig.props.pin.visible = kind !== 'pyjamas'; };
  fig.wear('robe');
  return fig;
}
export function jin() {
  return person({ name: 'jin', skin: SKIN.warm, robe: '#8a1e1a', trim: '#1a1414', sash: '#1a1414', legs: '#2a1a1a', tall: 1.07, hair: '#120e0c',
    armour: lamellar('#2a2426'), face: { iris: '#1e140e', brow: '#120e0c', hair: '#120e0c', fringe: .08, beard: '#120e0c', browThick: .075 },
    extras: f => { capOf(f.head, .46); f.props.sword = sword(f.handR); f.props.sword.rotation.x = -Math.PI / 2; f.props.sword.visible = false; } });
}
export function qin() {
  return person({ name: 'qin', skin: SKIN.warm, robe: '#1a1a20', trim: '#6a1a14', sash: '#6a1a14', legs: '#141418', tall: 1.03, wide: .44, hair: '#100e0c',
    face: { iris: '#1e140e', brow: '#100e0c', hair: '#100e0c', fringe: .08, goatee: '#100e0c', moustache: '#100e0c', eyeH: .08, browThick: .065 },
    extras: f => capOf(f.head, .46, '#2a0e0c') });
}
export function shen() {
  return person({ name: 'shen', skin: SKIN.old, robe: '#6a4a2a', trim: '#3a2414', sash: '#c9a24a', hair: '#e0dcd4', tall: .98,
    face: { iris: '#2a1a12', brow: '#f0ece4', hair: '#e0dcd4', fringe: .08, beard: '#ece8e0', old: true, browThick: .07 },
    extras: f => capOf(f.head, .46, '#3a2414') });
}
export function herald() {
  return person({ name: 'herald', skin: SKIN.warm, robe: '#9a6a2a', trim: '#5a3a14', hair: '#1a1410', face: { iris: '#2a1a12', hair: '#1a1410', fringe: .1, mouthW: .3 }, extras: f => capOf(f.head, .46) });
}
/** Court extras: ministers, servants, musicians, acrobats (i picks the colours). */
export function courtier(i = 0, kind = 'minister') {
  const C = [['#3a5a7a', '#1a2a3a'], ['#6a3a2a', '#3a1a10'], ['#4a6a3a', '#1e2e14'], ['#7a6a3a', '#3a2e14'], ['#5a3a5a', '#2a1a2a'], ['#8a4a3a', '#4a2014']][i % 6];
  const acro = kind === 'acrobat', hair = ['#1a1410', '#2a1e14', '#141010'][i % 3];
  return person({ name: `${kind}${i}`, skin: [SKIN.warm, SKIN.fair, SKIN.tan][i % 3], robe: acro ? ['#e0402a', '#e8c02a', '#2a9ae0'][i % 3] : C[0], trim: acro ? '#f2f2e8' : C[1], sash: acro ? '#2a2a2a' : '#c9a24a',
    hair, skirt: acro ? false : undefined, wideSleeves: !acro, face: { iris: '#2a1a12', brow: hair, hair, fringe: .1, moustache: i % 3 === 1 ? hair : null, goatee: i % 4 === 2 ? hair : null },
    extras: f => { if (acro) part(f.head, [.48, .08, .46], [0, .44, 0], ['#f2f2e8', '#2a2a2a', '#e0402a'][i % 3]); else knot(f.head, .46, hair); } });
}

// ------------------------------------------------------------------ soldiers
export function keeper() {
  return person({ name: 'keeper', skin: SKIN.tan, robe: '#7a5a3a', trim: '#4a3220', sash: '#3a2a1a', legs: '#4a3a2a', hair: '#9a948a',
    armour: lamellar('#6a4a2a', [.1, .5]), face: { iris: '#2a1a12', brow: '#c8c2b8', hair: '#9a948a', fringe: .1, beard: '#b8b2a8', moustache: '#d8d2c8', droop: true, old: true },
    extras: f => { part(f.head, [.5, .08, .48], [0, .36, 0], '#c0392b'); knot(f.head, .46, '#9a948a'); } });
}
/** A Zhou soldier: bronze helmet, red lamellar over a dark robe; `arms`: 'ge' | 'bow' | 'sword'. */
export function soldier(i = 0, arms = 'ge') {
  const robe = ['#5a1a16', '#4a1612', '#62201a'][i % 3];
  const fig = person({ name: `soldier${i}`, skin: [SKIN.warm, SKIN.tan, SKIN.fair][i % 3], robe, trim: '#1a1210', sash: '#2a1a12', legs: '#2a1e18', hair: '#1a1410',
    armour: lamellar('#8a2a20'), face: { iris: '#2a1a12', brow: '#1a1410', fringe: .1, moustache: i % 4 === 1 ? '#1a1410' : null, beard: i % 5 === 3 ? '#2a1e14' : null },
    extras: f => { bronzeHelmet(f.head, .46, i % 3 === 0 ? '#c0392b' : null);
      if (arms === 'ge') { f.props.ge = ge(f.handR); f.props.shield = shield(f.foreL); }
      if (arms === 'bow') { f.props.bow = bow(f.handL); f.props.bow.rotation.x = -Math.PI / 2; }
      if (arms === 'sword') { f.props.sword = sword(f.handR); f.props.sword.rotation.x = -Math.PI / 2; f.props.shield = shield(f.foreL); } } });
  return fig;
}
/** A Quanrong warrior: furs over leather, a wolf hat or a bare head, an axe, a sabre or a bow. */
export function rong(i = 0, arms = 'axe') {
  const fur = ['#7a6a5a', '#5a4a3a', '#8a7a62', '#4a3e34'][i % 4], leather = ['#6a4a2a', '#5a3a1e', '#7a5232'][i % 3];
  return person({ name: `rong${i}`, skin: SKIN.rong, robe: leather, trim: fur, cuff: fur, sash: '#2a1a10', legs: '#4a3a28', boot: '#2a1a10', hair: '#1a140e', wide: .5, skirt: [fur, .3],
    pattern: g => { g.noise(leather, .1, i + 2, 2); for (let k = 0; k < 6; k++) g.r(hash(k, i) * .8, hash(k, i + 3) * .5, .14, .08, shade(fur, .9)); },
    face: { iris: '#1a120a', brow: '#1a140e', hair: '#1a140e', fringe: .14, beard: i % 2 ? '#1a140e' : null, moustache: '#1a140e', droop: true, scar: i % 3 === 0, paint: g => { g.r(.12, .58, .2, .04, '#9a2a1a'); g.r(.68, .58, .2, .04, '#9a2a1a'); } },
    extras: f => { if (i % 3 !== 2) wolfHat(f.head, .46, fur); else knot(f.head, .46, '#1a140e');
      part(f.chest, [.62, .16, .36], [0, .44, 0], { all: g => g.noise(fur, .14, i, 1) }); // a fur collar over the shoulders
      if (arms === 'axe') f.props.axe = axe(f.handR);
      if (arms === 'sabre') { f.props.sabre = sabre(f.handR); f.props.sabre.rotation.x = -Math.PI / 2; }
      if (arms === 'bow') { f.props.bow = bow(f.handL); f.props.bow.rotation.x = -Math.PI / 2; } } });
}
export function rongChief() {
  const fig = rong(0, 'axe'); fig.name = 'rong'; fig.baseScale = 1.12; fig.scale.setScalar(1.12);
  fig.props.axe.scale.setScalar(1.3);
  part(fig.head, [.12, .1, .12], [0, .7, -.1], '#e8e0c8'); // a fang on the wolf's brow
  return fig;
}

// ------------------------------------------------------------------ animals
/**
 * A horse (or, with donkey: true, a small grey donkey with long ears). Quadruped on its own pose: phase and stride from
 * the route (cineGait.js, legOf from legLen), a walk (four beats), a trot (diagonal pairs) or a gallop (the front pair
 * and the hind pair, the body rocking); q.rear rears it up, q.headPitch lowers the head, q.graze.
 */
export function horse({ name = 'horse', coat = '#7a4a2a', mane = '#1a1210', donkey = false, armour = null } = {}) {
  const fig = new T.Group(); fig.name = name; fig.props = {};
  const k = donkey ? .78 : 1, legLen = .95 * k;
  const body = new T.Group(); body.position.y = legLen + .02; fig.add(body); fig.torso = body;
  const coatF = s => g => { g.noise(coat, .05, s, 2); if (armour) { g.r(0, 0, 1, .45, armour); g.r(0, .45, 1, .05, shade(armour, .6)); } };
  part(body, [.6 * k, .62 * k, 1.5 * k], [0, .24 * k, 0], { sides: coatF(1), top: coatF(2), bottom: shade(coat, .85), front: coatF(3), back: coatF(4) });
  const legs = [], shins = [];
  for (const [x, z] of [[-.2, -.6], [.2, -.6], [-.2, .6], [.2, .6]]) {
    const g = new T.Group(); g.position.set(x * k, 0, z * k); body.add(g);
    part(g, [.2 * k, legLen * .55, .22 * k], [0, -legLen * .27, 0], { sides: g2 => g2.noise(coat, .05, x + z, 2), top: coat });
    const shin = new T.Group(); shin.position.y = -legLen * .52; g.add(shin);
    part(shin, [.16 * k, legLen * .48, .16 * k], [0, -legLen * .24, 0], { sides: g2 => { g2.noise(coat, .05, x - z, 2); g2.r(0, .75, 1, .25, donkey ? '#e8e0d0' : shade(coat, .6)); }, top: coat });
    part(shin, [.18 * k, .08, .2 * k], [0, -legLen * .48 + .04, -.01], '#2a2420');
    legs.push(g); shins.push(shin);
  }
  const neck = new T.Group(); neck.position.set(0, .45 * k, -.62 * k); body.add(neck); fig.neck = neck;
  part(neck, [.3 * k, .75 * k, .36 * k], [0, .3 * k, -.08 * k], { sides: coatF(5), front: coatF(6), back: coatF(7), top: coat }, null, [.5, 0, 0]);
  const head = new T.Group(); head.position.set(0, .66 * k, -.32 * k); neck.add(head); fig.head = head;
  part(head, [.28 * k, .3 * k, .62 * k], [0, 0, -.2 * k], { sides: g2 => { g2.noise(coat, .05, 9, 2); g2.r(.1, .3, .12, .18, '#1a1210'); }, top: coat, front: g2 => { g2.noise(shade(coat, .8), .05, 9, 2); g2.r(.2, .5, .2, .2, '#1a1210'); g2.r(.6, .5, .2, .2, '#1a1210'); } }, null, [.25, 0, 0]);
  if (!donkey) for (let i = 0; i < 6; i++) part(neck, [.08, .16, .1], [0, .1 + i * .12, .12 - i * .045], mane, null, [.5, 0, 0]);
  for (const s of [-1, 1]) part(head, donkey ? [.07, .36, .1] : [.06, .14, .06], [s * .09 * k, donkey ? .3 : .19, .05], { sides: coat, front: donkey ? '#e8d0c0' : coat }, null, [0, 0, s * (donkey ? .25 : .1)]);
  if (armour) part(head, [.3 * k, .1, .5 * k], [0, .12, -.18], armour, { metalness: .6 }, [.25, 0, 0]);
  const tail = new T.Group(); tail.position.set(0, .4 * k, .76 * k); body.add(tail);
  part(tail, [.1, .7 * k, .12], [0, -.3 * k, .1], mane, null, [-.3, 0, 0]); fig.props.tail = tail;
  fig.legs = legs; fig.shins = shins; fig.legLen = legLen; fig.baseScale = 1; fig.height = 1.9 * k;
  fig.saddle = (legLen + .02 + .55 * k); // the rider's seat height above the ground
  fig.face = { set() {} };
  fig.poseFn = (f, q) => {
    f.userData.gait = q;
    const ph = q.phase ?? 0, st = Math.min(1.2, (q.stride ?? 0) / .5), run = q.run ?? 0;
    // a walk and a trot move diagonal pairs; a gallop the front pair, then the hind pair, a little apart
    const off = run > .5 ? [0, .35, Math.PI, Math.PI + .35] : [0, Math.PI, Math.PI, 0];
    legs.forEach((g, i) => { const s = Math.sin(ph + off[i]); g.rotation.x = s * (.38 + .25 * run) * st; shins[i].rotation.x = i < 2 ? -Math.max(0, Math.cos(ph + off[i])) * .9 * st : Math.max(0, -Math.cos(ph + off[i])) * .7 * st; });
    const bob = Math.abs(Math.sin(ph)) * (.04 + .14 * run) * st, rock = Math.sin(ph) * .08 * run * st;
    body.position.y = legLen + .02 + bob - (q.crouch ?? 0); body.rotation.x = (q.rear ?? 0) + rock;
    neck.rotation.x = (q.headPitch ?? 0) - rock * 1.5 + (q.graze ?? 0) * 1.1; neck.rotation.y = q.headYaw ?? 0;
    tail.rotation.x = -.2 - .5 * run * st + Math.sin((q.breathe ?? 0) * 2) * .05; tail.rotation.z = Math.sin((q.breathe ?? 0) * 1.3) * .15;
    f.position.set(q.x ?? 0, q.y ?? 0, q.z ?? 0); f.rotation.set(0, q.yaw ?? 0, q.roll ?? 0);
    f.userData.seatY = (q.y ?? 0) + f.saddle + bob;
  };
  fig.traverse(o => { if (o.isMesh && !o.material.isMeshBasicMaterial) o.castShadow = o.receiveShadow = true; });
  return fig;
}
