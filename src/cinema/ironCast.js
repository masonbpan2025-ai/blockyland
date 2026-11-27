// The cast of 309暗室 · 铁门大冒险 (IRON_DOOR_STORY.md), built for this film on the bendy figure rig (ironFigure.js).
//   Pipilu and Luxixi: twins of about ten (blue hoodie; pink hoodie with a ponytail and a bow)
//   iron golems: Old Vine (vines, kind amber eyes; Super: gold veins), a guard, the Iron King (twice the size, crown,
//     sword, cape), the Diamond Golem (10 m, a glowing diamond heart)
//   Bull Demon King (bull head, gold nose ring, dark armour, red cape; Super: gold horns) and his Jade-Water Beast
//     (lion head, jade fish scales, deer antlers, an ox tail, golden eyes: the folk picture of 避水金睛兽)
//   Nappa (huge, bald, heavy moustache, dark armour with yellow-brown shoulder pads, a blue scouter) and Raditz
//     (spiky black hair to the knees with a widow's peak, dark armour, red bands on the left arm and leg, a green scouter)
//   extras: villagers, skeleton archers, an engineer, a passer-by, helper robots
import * as T from 'three';
import { makeFigure, part, glowBox, paintedFace, animeFace, shade, hash, canvasTexture } from './ironFigure.js';

const SKIN = { kid: '#f2c9a5', tan: '#e6b48a', nappa: '#e9b089' };

// ------------------------------------------------------------------ helpers
/** A four-sided spike (hair, horns, crystals) from `base` along `dir`, on `parent`. */
export function spike(parent, base, dir, len, w, color, { flat = 1, look } = {}) {
  const m = new T.Mesh(new T.ConeGeometry(w * .7071, len, 4), new T.MeshStandardMaterial({ color, roughness: look?.roughness ?? .75, metalness: look?.metalness ?? 0, flatShading: true }));
  m.geometry.rotateY(Math.PI / 4); m.geometry.translate(0, len / 2, 0); m.scale.z = flat;
  const g = new T.Group(); g.add(m); parent.add(g); g.position.set(...base);
  g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...dir).normalize()); m.castShadow = m.receiveShadow = true; return g;
}
/** A chain of boxes curving from `base`: horns, tails, antlers. pts are offsets in `parent`'s frame. */
function chain(parent, pts, w0, w1, color, look) {
  const g = new T.Group(); parent.add(g);
  for (let i = 0; i < pts.length - 1; i++) {
    const a = new T.Vector3(...pts[i]), b = new T.Vector3(...pts[i + 1]), d = b.clone().sub(a), len = d.length(), w = w0 + (w1 - w0) * i / (pts.length - 2 || 1);
    const m = part(g, [w, len + w * .5, w], [0, 0, 0], typeof color === 'function' ? color(i) : color, look);
    m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
  }
  return g;
}
const cloth = (c, amt = .05, seed = 1) => g => g.noise(c, amt, seed, 2);

// ------------------------------------------------------------------ the twins
function hoodie(color, { heart } = {}) {
  const dark = shade(color, .82);
  return {
    front: g => { g.noise(color, .04, 3, 2); g.r(.48, .08, .04, .92, '#d9d4cc'); g.r(.47, .08, .06, .02, '#a9a39a'); // zip
      g.r(.36, 0, .04, .26, '#f4f1ea'); g.r(.6, 0, .04, .22, '#f4f1ea'); // drawstrings
      g.r(.18, .6, .64, .28, dark); g.r(.2, .62, .6, .24, shade(color, .9)); g.r(0, .9, 1, .1, dark); // pocket, hem band
      if (heart) { g.r(.62, .22, .08, .08, '#ffffff'); g.r(.7, .22, .08, .08, '#ffffff'); g.r(.64, .3, .12, .06, '#ffffff'); g.r(.67, .36, .06, .04, '#ffffff'); } },
    back: g => { g.noise(color, .04, 4, 2); g.r(0, .9, 1, .1, dark); }, sides: g => { g.noise(color, .04, 5, 2); g.r(0, .9, 1, .1, dark); }, top: color, bottom: dark,
  };
}
const sleeve = (color, skin) => ({ sides: g => { g.noise(color, .04, 6, 2); g.r(0, .88, 1, .12, shade(color, .8)); }, top: color, bottom: skin });
const jeans = (c = '#33476e') => ({ sides: g => { g.noise(c, .07, 7, 2); g.r(0, 0, 1, .06, shade(c, .8)); g.r(.45, .1, .06, .5, shade(c, .9)); }, top: c, bottom: c });
const sneaker = (c, sole = '#f4f1ea') => ({ sides: g => { g.r(0, 0, 1, 1, c); g.r(0, .7, 1, .3, sole); g.r(.1, .3, .8, .1, '#ffffff'); }, top: g => { g.r(0, 0, 1, 1, c); g.r(.3, .2, .4, .5, '#ffffff'); }, front: g => { g.r(0, 0, 1, 1, c); g.r(0, .7, 1, .3, sole); }, bottom: sole });
const skinFaces = skin => ({ all: g => g.noise(skin, .025, 9, 2) });

function twin(kind) {
  const boy = kind === 'pipilu', skin = SKIN.kid, hair = boy ? '#17161b' : '#6a3a1e', top = boy ? '#2f6ad8' : '#f08ab4';
  const face = paintedFace([.44, .44], [0, .22, -.2135], animeFace({ skin, iris: boy ? '#3a2615' : '#5a3218', brow: shade(hair, .9), lashes: !boy, eyeW: .2, eyeH: .25, eyeY: .4, gap: .1, mouthY: .79, browThick: boy ? .05 : .035, lip: '#b8575a' }), { res: 112 });
  const fig = makeFigure({
    name: kind, scale: boy ? 1 : .97, face,
    leg: { size: [.17, .55, .17], gap: .1, faces: boy ? jeans() : { sides: g => { g.r(0, 0, 1, 1, '#f6f2ee'); g.r(0, 0, 1, .12, '#5d86c9'); }, top: '#f6f2ee', bottom: '#f6f2ee' }, foot: { size: [.19, .1, .24], faces: boy ? sneaker('#d8352f') : sneaker('#ef6f9e') } },
    hips: boy ? null : { size: [.46, .18, .28], at: .02, faces: { sides: cloth('#5d86c9', .06, 2), top: '#5d86c9', bottom: '#4a6ea8' } },
    torso: { size: [.42, .48, .24], faces: hoodie(top, { heart: !boy }), waist: .32, look: { roughness: .95 } },
    arm: { size: [.15, .48, .15], faces: sleeve(top, skin), hand: { size: [.14, .1, .14], faces: skinFaces(skin) }, look: { roughness: .95 } },
    head: { size: [.44, .44, .42], neck: .015, faces: { all: g => g.noise(skin, .02, 11, 2), top: hair, back: hair } },
    extras: f => {
      const H = f.head;
      part(f.chest, [.36, .16, .12], [0, .48 - .15 + .02, .15], { all: shade(top, .85) }); // the hood, down on the back
      // hair: a cap over the top, back and sides of the head
      part(H, [.47, .07, .45], [0, .455, 0], hair); part(H, [.47, .34, .04], [0, .27, .225], hair);
      for (const s of [-1, 1]) part(H, [.04, boy ? .14 : .3, .45], [s * .235, boy ? .37 : .29, 0], hair);
      if (boy) {
        // a spiky, messy black mop: bangs over the forehead, spikes up and back
        for (const [x, z, dx, dy, dz, l, w] of [[-.14, -.2, -.25, -1, -.6, .16, .12], [-.03, -.21, .1, -1, -.7, .17, .13], [.1, -.2, .35, -1, -.55, .15, .12], [.18, -.18, .7, -.6, -.5, .12, .1],
          [-.15, -.05, -.5, 1, -.35, .2, .15], [.05, -.08, .15, 1, -.45, .22, .16], [.17, 0, .6, .9, -.1, .18, .14], [-.16, .1, -.6, .8, .5, .2, .15], [.02, .12, 0, .8, .7, .22, .17], [.16, .12, .55, .6, .7, .18, .14]])
          spike(H, [x, .46, z], [dx, dy, dz], l, w, hair);
        part(H, [.44, .05, .03], [0, .43, -.222], hair);
      } else {
        // bangs, long side locks, and a high ponytail with a pink bow
        part(H, [.44, .09, .03], [0, .405, -.222], hair); for (const x of [-.15, -.03, .09]) part(H, [.1, .05, .03], [x, .34, -.222], hair);
        for (const s of [-1, 1]) part(H, [.06, .28, .07], [s * .22, .2, -.17], hair);
        f.props.ponytail = chain(H, [[0, .42, .2], [0, .4, .3], [0, .28, .36], [0, .12, .37], [0, -.04, .34]], .14, .1, hair);
        const bow = new T.Group(); bow.position.set(0, .42, .24); H.add(bow);
        for (const s of [-1, 1]) part(bow, [.1, .09, .05], [s * .065, 0, 0], '#ff6fa8', null, [0, 0, s * .3]); part(bow, [.05, .05, .06], [0, 0, 0], '#e04a86');
      }
    },
  });
  return fig;
}
export const pipilu = () => twin('pipilu');
export const luxixi = () => twin('luxixi');

// ------------------------------------------------------------------ iron golems
const IRON = '#d6d1c4', IRON_DARK = '#a8a294', VINE = '#3f7d2a', VINE_LIGHT = '#6aa83e';
/** Iron plate with seams, rivets and a few cracks; vines climbing it (count by `vines`); gold veins with `gold`. */
function ironFace({ base = IRON, vines = 2, gold = false, diamond = false, seed = 1, cracks = 1, rivets = true }) {
  return {
    paint: g => {
      if (diamond) { // facets: light and dark triangles in a grid, like cut gems
        // cut-gem facets: each cell split on a diagonal into a lit and a shaded triangle
        const n = 4, { p, w, h } = g, cols = ['#7fe9f0', '#5fd6e4', '#6fdfea'];
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
          const k = hash(i, j, seed), x0 = i / n * w, y0 = j / n * h, cw = w / n, ch = h / n, c = cols[Math.floor(k * 3)];
          p.fillStyle = c; p.fillRect(x0, y0, cw, ch);
          p.fillStyle = shade(c, k > .5 ? 1.18 : .86); p.beginPath(); if (k > .5) { p.moveTo(x0, y0); p.lineTo(x0 + cw, y0); p.lineTo(x0, y0 + ch); } else { p.moveTo(x0 + cw, y0); p.lineTo(x0 + cw, y0 + ch); p.lineTo(x0, y0 + ch); } p.fill();
          p.fillStyle = '#3cb4c8'; p.fillRect(x0, y0, cw, 1); p.fillRect(x0, y0, 1, ch);
        }
        return;
      }
      g.noise(base, .07, seed, 2);
      // seams between plates
      for (let i = 1; i < 4; i++) g.r(0, i / 4 + (hash(i, seed) - .5) * .04, 1, .012, shade(base, .78));
      g.r(.5 + (hash(seed, 7) - .5) * .2, 0, .012, 1, shade(base, .82));
      if (rivets) for (let i = 0; i < 6; i++) g.r(hash(i, seed, 2) * .9 + .03, hash(i, seed, 3) * .9 + .03, .03, .03, shade(base, .7));
      for (let c = 0; c < cracks; c++) { let x = hash(c, seed, 4), y = hash(c, seed, 5); for (let k = 0; k < 8; k++) { g.r(x, y, .018, .03, shade(base, .55)); x += (hash(c, k, seed) - .5) * .05; y += .028; } }
      for (let v = 0; v < vines; v++) { // a vine strand hanging from the top, with leaves
        let x = hash(v, seed, 8) * .8 + .1; const len = .35 + hash(v, seed, 9) * .6;
        for (let y = 0; y < len; y += .02) { x += (hash(v, Math.round(y * 50), seed) - .5) * .03; g.r(x, y, .035, .025, VINE); if (hash(v, Math.round(y * 50), 3) > .8) { g.r(x - .04, y, .05, .04, VINE_LIGHT); g.r(x + .03, y + .01, .05, .04, VINE); } }
      }
    },
    glow: gold ? g => { // gold veins: lines that branch across the plates
      for (let v = 0; v < 3; v++) { let x = .15 + hash(v, seed, 21) * .7, y = 0; while (y < 1) { g.r(x, y, .04, .035, '#ffc83a'); y += .035; x += (hash(v, Math.round(y * 30), seed) - .5) * .06; } }
    } : null,
  };
}
function golemFaces(o) { return { sides: ironFace(o), top: ironFace({ ...o, vines: 0, seed: o.seed + 50 }), bottom: ironFace({ ...o, vines: 0, cracks: 0, seed: o.seed + 60 }) }; }

/**
 * An iron golem: 2.7 m, arms to the knees, a small head pushed forward under the shoulders, a long nose.
 * kind: 'guard' | 'old' (Old Vine) | 'super' (Old Vine transformed) | 'king' | 'diamond'.
 */
function golem(kind) {
  const old = kind === 'old' || kind === 'super', sup = kind === 'super', king = kind === 'king', dia = kind === 'diamond';
  const vines = old ? 3 : kind === 'guard' ? 1 : 0, look = dia ? { roughness: .12, metalness: .15, density: 40 } : { roughness: .42, metalness: .55, density: 48 };
  const base = king ? '#c9c6c0' : IRON, o = { base, vines, gold: sup, diamond: dia, cracks: old ? 2 : 1 };
  const eye = dia ? '#e8ffff' : sup ? '#ffd23a' : old ? '#ffb13a' : '#e0281c';
  const face = paintedFace([.5, .62], [0, .31, -.2535], (g, e) => {
    const { r } = g;
    // brow: one heavy ridge across; tilt knits the middle down (stern) or lifts it (worried)
    const by = .3 - e.browY * .02;
    for (let i = 0; i < 10; i++) { const u = i / 9, mid = 1 - Math.abs(u - .5) * 2; r(.05 + u * .9 - .05, by + e.browTilt * .045 * mid, .1, .07, dia ? '#2c9fb8' : '#5f594e'); }
    // eye sockets and glowing eyes
    const open = Math.max(0, Math.min(1.2, e.eyeOpen)), happy = e.happy > .5 || e.smile > .75;
    for (const s of [-1, 1]) {
      const x = .5 + s * .2 - .09;
      r(x - .02, by + .08, .22, .13, dia ? '#1f7f98' : '#3b362f');
      if (happy) { r(x + .02, by + .13, .14, .03, eye); g.glow?.r(x + .02, by + .13, .14, .03, eye); continue; }
      if (open < .2) continue;
      const h = .07 * Math.min(1, open), gx = e.gazeX * .03;
      r(x + .05 + gx, by + .1 + (.07 - h), .08, h, eye); g.glow?.r(x + .05 + gx, by + .1 + (.07 - h), .08, h, eye);
    }
    // a mouth only Old Vine shows: a crease that lifts at the corners when he smiles (the film's last shot)
    if (old && e.smile > .35) { const y = .76; r(.14, y, .72, .035, '#3f3a32'); r(.08, y - .06, .07, .06, '#3f3a32'); r(.85, y - .06, .07, .06, '#3f3a32'); } // above the shoulders, wide enough to show either side of the nose
    else if (e.mouthOpen > .1) r(.4, .86, .2, .02 + e.mouthOpen * .03, '#2c2822'); // talking: a grille that opens
    else r(.38, .87, .24, .018, dia ? '#2c9fb8' : '#8a8478');
    if (old) { r(.1, .55, .04, .3, VINE); r(.08, .6, .06, .05, VINE_LIGHT); }
  }, { res: 80, glow: dia ? 3 : sup ? 3.5 : 2.6 });
  const fig = makeFigure({
    name: kind, scale: king ? 1.7 : dia ? 3.6 : sup ? 1.12 : 1, face,
    leg: { size: [.34, .78, .34], gap: .2, faces: s => golemFaces({ ...o, seed: 10 + s, vines: old && s < 0 ? 2 : 0 }), look },
    hips: { size: [.62, .34, .4], at: .1, faces: golemFaces({ ...o, seed: 20, vines: 0 }), look },
    hipLift: .02,
    torso: { size: [1.08, .86, .62], lift: .26, waist: .3, faces: { ...golemFaces({ ...o, seed: 30, vines: vines + (old ? 2 : 0) }), front: ironFace({ ...o, seed: 31, vines: vines + (old ? 3 : 0) }) }, look },
    arm: { size: [.32, 1.42, .32], joint: .46, inset: -.01, shoulderY: .7, faces: s => golemFaces({ ...o, seed: 40 + s, vines: old ? 1 + (s > 0) : kind === 'guard' && s > 0 ? 1 : 0 }), hand: { size: [.36, .26, .36], faces: golemFaces({ ...o, seed: 45, vines: 0, cracks: 0 }) }, look },
    head: { size: [.5, .62, .5], neck: -.14, forward: -.14, faces: golemFaces({ ...o, seed: 50, vines: old ? 2 : 0 }), look },
    extras: f => {
      const H = f.head;
      part(H, [.13, .25, .14], [0, .19, -.31], golemFaces({ ...o, seed: 55, vines: 0, cracks: 0 }), look); // the nose
      if (dia) { // the diamond heart: a glowing octahedron set in the chest
        const heart = new T.Mesh(new T.OctahedronGeometry(.17), new T.MeshStandardMaterial({ color: 0x9ffcff, emissive: 0x6ff0ff, emissiveIntensity: 2.4, roughness: .1, metalness: .1 }));
        heart.position.set(0, .3, -.33); f.chest.add(heart); f.props.heart = heart;
        const light = new T.PointLight(0x7ff4ff, 6, 16, 2); light.position.set(0, .3, -.6); f.chest.add(light); f.props.heartLight = light;
      }
      if (old) for (const [p, x, y] of [[f.chest, -.3, .5], [f.chest, .25, .35], [f.head, .15, .5]]) { // vines hanging free
        const v = new T.Mesh(new T.PlaneGeometry(.12, .5), new T.MeshStandardMaterial({ map: canvasTexture(12, 48, g => { for (let i = 0; i < 48; i += 3) { g.r(.35, i / 48, .3, .07, VINE); if (i % 6 === 0) g.r(0, i / 48, .7, .06, VINE_LIGHT); } }), transparent: true, alphaTest: .5, side: T.DoubleSide }));
        v.position.set(x, y - .25, p === f.head ? -.26 : -.32); p.add(v);
      }
      if (king) {
        // an iron crown with red gems, a great iron sword, and a blue cape
        const crown = new T.Group(); crown.position.set(0, .62, 0); H.add(crown);
        part(crown, [.56, .1, .56], [0, .05, 0], { all: '#8d8a84' }, { metalness: .8, roughness: .3 });
        for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const a = [0, 1, 2, 3][i]; const x = a % 2 ? s * .25 : (i - 1.5) * .14, z = a % 2 ? (i - 1.5) * .14 : s * .25; spike(crown, [x, .1, z], [0, 1, 0], .16, .09, '#9d9a92', { look: { metalness: .8, roughness: .3 } }); }
        for (const s of [-1, 1]) glowBox(crown, [.07, .07, .02], [s * .14, .05, -.285], '#ff3a3a', 1.6);
        const sword = new T.Group(); f.handR.add(sword); f.props.sword = sword; sword.rotation.x = -Math.PI / 2;
        part(sword, [.12, .45, .12], [0, 0, 0], '#4a4642'); part(sword, [.62, .1, .16], [0, .26, 0], '#8d8a84', { metalness: .8, roughness: .3 });
        part(sword, [.26, 2.1, .06], [0, 1.36, 0], { all: g => { g.noise('#cfd3d6', .04, 3, 2); g.r(.46, 0, .08, 1, '#e8ecee'); } }, { metalness: .9, roughness: .22 });
        f.props.cape = part(f.chest, [1.0, 1.5, .04], [0, -.15, .34], { all: g => { g.noise('#27508f', .05, 4, 2); g.r(0, 0, 1, .06, '#d8b04a'); }, front: '#1e3f73' }, { roughness: .9 });
      }
    },
  });
  return fig;
}
export const oldVine = () => golem('old');
export const superGolem = () => golem('super');
export const guardGolem = () => golem('guard');
export const ironKing = () => golem('king');
export const diamondGolem = () => golem('diamond');

// ------------------------------------------------------------------ Bull Demon King
function bullKing({ sup = false } = {}) {
  const fur = '#7a3a20', furDark = '#5c2a16', muzzle = '#c48d6a', horn = sup ? '#ffcf3a' : '#efe3c4', armour = '#2b2226', gold = '#d9a93a', red = '#b51f2a';
  const eyes = paintedFace([.6, .32], [0, .4, -.2835], (g, e) => {
    const { r } = g;
    for (const s of [-1, 1]) { // fierce yellow eyes under heavy fur brows
      const x = .5 + s * .24 - .1, open = Math.max(0, Math.min(1.2, e.eyeOpen));
      if (e.happy > .55) { r(x, .5, .2, .06, '#2a120a'); continue; }
      if (open > .2) { const h = .3 * Math.min(1, open); r(x, .42 + (.3 - h), .2, h, '#fff2c0'); r(x + .06 + e.gazeX * .03, .44 + (.3 - h) * .8, .1, Math.min(h, .24), sup ? '#ffe680' : '#f2a518'); r(x + .09 + e.gazeX * .03, .5, .04, .14, '#1a0d06'); if (sup) g.glow?.r(x, .42, .2, .3, '#ffe9a0'); }
      for (let i = 0; i < 6; i++) { const u = i / 5, inner = s < 0 ? u : 1 - u; r(x - .02 + u * .2, .24 + e.browTilt * .09 * inner - e.browY * .04, .045, .12, furDark); }
    }
  }, { res: 96, glow: sup ? 2.5 : 0 });
  const snout = paintedFace([.42, .26], [0, .15, -.4835], (g, e) => {
    const { r } = g; r(0, 0, 1, 1, muzzle); for (const s of [-1, 1]) r(.5 + s * .22 - .07, .18, .14, .2, '#3a1c12'); // nostrils
    const open = Math.max(0, Math.min(1, e.mouthOpen)), smile = e.smile;
    if (open > .12) { r(.25, .62, .5, .14 + open * .2, '#3a120e'); r(.27, .62, .46, .06, '#f2ead8'); }
    else { r(.25, .7 - Math.max(0, smile) * .04, .5, .05, '#4a2216'); if (smile > .3) { r(.2, .64, .06, .06, '#4a2216'); r(.74, .64, .06, .06, '#4a2216'); } }
  }, { res: 64 });
  const fig = makeFigure({
    name: sup ? 'bullSuper' : 'bull', scale: 1.05, face: { set(e) { eyes.set(e); snout.set(e); }, plane: null },
    leg: { size: [.3, .92, .3], gap: .21, faces: { sides: g => { g.noise('#3a2a2c', .06, 1, 2); g.r(0, .72, 1, .28, '#1c1618'); g.r(0, .72, 1, .04, gold); }, top: '#3a2a2c', bottom: '#1c1618' }, foot: { size: [.33, .16, .42], faces: { all: '#1c1618', top: '#2a2224' } } },
    hips: { size: [.82, .3, .52], at: .06, faces: { sides: g => { g.r(0, 0, 1, 1, red); g.r(0, .35, 1, .3, shade(red, .8)); g.r(.42, .2, .16, .6, gold); }, top: red, bottom: red } },
    torso: { size: [.86, .86, .5], lift: .2, waist: .32, faces: {
      front: g => { g.noise(armour, .05, 2, 2); g.r(.05, .05, .9, .03, gold); for (let i = 0; i < 4; i++) g.r(.12, .18 + i * .17, .76, .02, shade(armour, 1.4)); g.r(.38, .3, .24, .24, gold); g.r(.43, .35, .14, .14, '#8c1d1d'); g.r(.08, .7, .84, .03, gold); },
      sides: g => { g.noise(armour, .05, 3, 2); g.r(0, .05, 1, .03, gold); }, top: fur, bottom: armour }, look: { roughness: .55, metalness: .35 } },
    arm: { size: [.3, .9, .3], joint: .5, shoulderY: .78, faces: { sides: g => { g.noise(fur, .08, 5, 2); g.r(0, .56, 1, .16, gold); g.r(0, .58, 1, .02, shade(gold, .7)); }, top: fur, bottom: furDark }, hand: { size: [.33, .24, .33], faces: { all: g => g.noise(furDark, .08, 6, 2) } } },
    head: { size: [.62, .56, .56], neck: .02, faces: { all: g => g.noise(fur, .09, 7, 2), front: g => { g.noise(fur, .09, 8, 2); g.r(.3, 0, .4, .18, furDark); } } },
    extras: f => {
      const H = f.head;
      part(H, [.44, .3, .2], [0, .15, -.38], { all: g => g.noise(muzzle, .05, 9, 2) }); f.head.add(snout.plane); f.head.add(eyes.plane);
      eyes.plane.position.set(0, .4, -.2836);
      const ring = new T.Mesh(new T.TorusGeometry(.09, .022, 8, 20), new T.MeshStandardMaterial({ color: 0xe8b84a, metalness: .9, roughness: .25 })); ring.position.set(0, .02, -.49); H.add(ring);
      for (const s of [-1, 1]) {
        part(H, [.2, .1, .1], [s * .4, .42, .05], { all: fur, front: '#d89a80' }, null, [0, 0, s * -.3]); // ears
        chain(H, [[s * .28, .5, 0], [s * .5, .56, -.02], [s * .66, .72, -.05], [s * .7, .94, -.08], [s * .64, 1.1, -.06]], .16, .07, i => i === 3 ? shade(horn, .5) : horn, { metalness: sup ? .7 : 0, roughness: sup ? .3 : .6 });
      }
      for (let i = 0; i < 5; i++) part(H, [.12, .1, .12], [(i - 2) * .1, .58, -.1 + (i % 2) * .05], furDark); // a tuft between the horns
      for (const s of [-1, 1]) { const pad = part(f.chest, [.34, .16, .56], [s * .5, .56, 0], { all: armour, top: g => { g.r(0, 0, 1, 1, armour); g.r(0, 0, 1, .12, gold); g.r(0, .88, 1, .12, gold); } }, { metalness: .4, roughness: .5 }); pad.rotation.z = s * -.25; }
      f.props.cape = part(f.chest, [.9, 1.75, .04], [0, -.2, .29], { all: g => { g.noise(red, .05, 4, 2); g.r(0, 0, 1, .05, gold); } }, { roughness: .9 });
    },
  });
  return fig;
}
export const bull = () => bullKing();
export const bullSuper = () => bullKing({ sup: true });

// ------------------------------------------------------------------ the Jade-Water Beast (a quadruped)
export function beast() {
  const jade = '#3aa88f', jadeDark = '#25786a', mane = '#1c5d63', gold = '#ffcc33', belly = '#a8dccb';
  const scales = (c, seed) => g => { g.r(0, 0, 1, 1, c); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const x = (i + (j % 2) * .5) / 8, y = j / 8; g.r(x, y, .1, .1, shade(c, .8)); g.r(x + .01, y + .01, .08, .07, shade(c, 1.05 + hash(i, j, seed) * .15)); } };
  const fig = new T.Group(); fig.name = 'beast'; fig.props = {};
  const body = new T.Group(); body.position.y = .8; fig.add(body); fig.torso = body;
  part(body, [.85, .72, 1.6], [0, .3, 0], { sides: scales(jade, 1), top: scales(jade, 2), bottom: belly, front: scales(jade, 3), back: scales(jade, 4) }, { roughness: .45, metalness: .1 });
  const legs = [];
  for (const [x, z] of [[-.28, -.6], [.28, -.6], [-.28, .6], [.28, .6]]) {
    const g = new T.Group(); g.position.set(x, .05, z); body.add(g);
    part(g, [.26, .85, .26], [0, -.4, 0], { sides: scales(jadeDark, x + z), top: jadeDark, bottom: '#2a2a2a' });
    part(g, [.3, .1, .34], [0, -.8, -.03], '#d8c79a'); // tiger claws
    for (let i = -1; i <= 1; i++) part(g, [.05, .06, .08], [i * .09, -.82, -.21], '#f2ead6');
    legs.push(g);
  }
  fig.legs = legs;
  const neck = new T.Group(); neck.position.set(0, .45, -.7); body.add(neck);
  const head = new T.Group(); head.position.set(0, .35, -.25); neck.add(head); fig.head = head;
  part(neck, [.62, .7, .5], [0, .1, -.05], { all: g => { g.noise(mane, .12, 5, 2); for (let i = 0; i < 12; i++) g.r(hash(i, 1), hash(i, 2), .06, .3, shade(mane, .75)); } }, { roughness: .9 }); // mane
  part(head, [.58, .5, .55], [0, .1, -.1], { sides: scales(jade, 6), top: g => g.noise(mane, .1, 7, 2), front: scales(jade, 8) });
  part(head, [.4, .26, .3], [0, -.02, -.5], { all: scales(jadeDark, 9), front: g => { g.r(0, 0, 1, 1, jadeDark); g.r(.3, .2, .12, .14, '#123'); g.r(.58, .2, .12, .14, '#123'); } }); // dragon muzzle
  const jaw = part(head, [.38, .1, .3], [0, -.18, -.48], { all: jadeDark, top: '#c4505a' }); fig.props.jaw = jaw;
  for (const s of [-1, 1]) { glowBox(head, [.1, .08, .02], [s * .16, .2, -.385], gold, 2.4); part(head, [.14, .04, .02], [s * .16, .27, -.384], '#123c3a'); }
  for (const s of [-1, 1]) chain(head, [[s * .15, .35, 0], [s * .22, .6, .05], [s * .38, .78, .12], [s * .42, .95, .05]], .07, .04, '#e8d8a0'); // deer antlers
  for (const s of [-1, 1]) chain(head, [[s * .26, .3, 0], [s * .36, .46, .1], [s * .4, .5, .2]], .04, .03, '#e8d8a0');
  fig.props.tail = chain(body, [[0, .5, .8], [0, .45, 1.05], [0, .25, 1.25], [0, .05, 1.35]], .08, .06, jadeDark); // ox tail
  const tuft = part(body, [.16, .2, .16], [0, -.02, 1.38], mane);
  fig.face = { set(e) { jaw.rotation.x = -Math.max(0, e.mouthOpen ?? 0) * .5; } };
  fig.poseFn = (f, q) => {
    const ph = q.phase ?? 0, st = Math.min(1, (q.stride ?? 0) / .6);
    f.legs.forEach((g, i) => { g.rotation.x = Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * .45 * st; });
    body.position.y = .8 - (q.crouch ?? 0); body.rotation.x = q.rear ?? 0;
    neck.rotation.x = q.headPitch ?? 0; neck.rotation.y = q.headYaw ?? 0; head.rotation.set(0, 0, 0);
    if (q.crouch) f.legs.forEach(g => { g.scale.y = (.85 - q.crouch * .9) / .85; });
    else f.legs.forEach(g => { g.scale.y = 1; });
    f.position.set(q.x ?? 0, q.y ?? 0, q.z ?? 0); f.rotation.set(0, q.yaw ?? 0, 0);
    jaw.rotation.x = -(q.roar ?? 0) * .5;
  };
  fig.traverse(o => { if (o.isMesh && !o.material.isMeshBasicMaterial) o.castShadow = o.receiveShadow = true; });
  fig.baseScale = 1.1; fig.scale.setScalar(1.1); fig.height = 2;
  return fig;
}

// ------------------------------------------------------------------ the Saiyans
function scouter(H, side, lens, { y = .32, d = .5, w = .5 }) {
  const x = side * (w / 2 + .02);
  part(H, [.05, .16, .12], [x, y - .02, 0], '#d8d4c8', { metalness: .5, roughness: .4 }); // the earpiece
  part(H, [.03, .03, d / 2 + .06], [x, y + .04, -d / 4 - .02], '#d8d4c8');
  const glass = new T.Mesh(new T.BoxGeometry(.17, .13, .01), new T.MeshStandardMaterial({ color: lens, emissive: lens, emissiveIntensity: .7, transparent: true, opacity: .55, roughness: .05, metalness: .2 }));
  glass.position.set(side * .12, y, -d / 2 - .045); H.add(glass);
  part(H, [.04, .15, .02], [x - side * .02, y, -d / 2 - .04], '#d8d4c8');
}
function saiyan(kind) {
  const nappa = kind === 'nappa', skin = nappa ? SKIN.nappa : SKIN.tan, suit = nappa ? '#22306a' : '#262446', plate = nappa ? '#2b2e3a' : '#1d1d24', pad = nappa ? '#c99a2e' : '#7a4a26', glove = nappa ? '#26262c' : '#f2efe6', boot = '#f2efe6';
  const face = paintedFace(nappa ? [.5, .55] : [.46, .5], [0, nappa ? .275 : .25, nappa ? -.2535 : -.2335], animeFace({ skin, iris: '#1a1410', brow: '#141214', eyeW: nappa ? .15 : .16, eyeH: nappa ? .1 : .12, eyeY: nappa ? .42 : .44, gap: nappa ? .1 : .09, mouthY: nappa ? .8 : .8, browThick: nappa ? .075 : .06, moustache: nappa ? '#151314' : null, lip: shade(skin, .55) }), { res: 112 });
  const muscle = g => { g.noise(skin, .04, 4, 2); g.r(.15, .1, .7, .03, shade(skin, .86)); g.r(.2, .48, .6, .02, shade(skin, .9)); };
  const fig = makeFigure({
    name: kind, scale: nappa ? 1.12 : 1.02, face,
    leg: { size: nappa ? [.3, .95, .3] : [.24, .92, .24], gap: nappa ? .2 : .14, faces: s => ({ sides: g => { g.noise(suit, .05, 3, 2); g.r(0, .66, 1, .34, boot); g.r(0, .66, 1, .06, '#d6a43a'); if (!nappa && s < 0) g.r(0, .2, 1, .07, '#c42222'); }, top: suit, bottom: boot }), foot: { size: nappa ? [.33, .14, .42] : [.27, .12, .36], faces: { all: boot, front: g => { g.r(0, 0, 1, 1, boot); g.r(0, 0, 1, .5, '#d6a43a'); } } } },
    hips: { size: nappa ? [.8, .3, .52] : [.62, .28, .42], at: .04, faces: { sides: g => { g.r(0, 0, 1, 1, suit); for (let i = 0; i < 4; i++) g.r(i / 4 + .02, .2, .2, .8, pad); }, top: suit, bottom: suit } },
    torso: { size: nappa ? [.84, .92, .5] : [.66, .82, .4], lift: .15, waist: .3, faces: {
      front: g => { g.noise(plate, .04, 5, 2); for (let i = 0; i < 4; i++) g.r(.1, .4 + i * .13, .8, .02, shade(plate, 1.5)); g.r(.1, .08, .8, .22, shade(plate, 1.2)); g.r(0, 0, 1, .05, suit); },
      sides: g => { g.noise(plate, .04, 6, 2); g.r(0, 0, 1, .05, suit); }, top: suit, bottom: plate }, look: { roughness: .35, metalness: .45 } },
    arm: { size: nappa ? [.3, .92, .3] : [.24, .86, .24], shoulderY: nappa ? .84 : .76, faces: s => ({ sides: g => { muscle(g); g.r(0, .78, 1, .22, glove); if (!nappa && s < 0) g.r(0, .14, 1, .08, '#c42222'); }, top: skin, bottom: glove }), hand: { size: nappa ? [.33, .22, .33] : [.27, .2, .27], faces: { all: glove } } },
    head: { size: nappa ? [.5, .55, .5] : [.46, .5, .46], neck: .02, faces: { all: g => g.noise(skin, .03, 9, 2), top: nappa ? g => { g.noise(skin, .03, 10, 2); g.r(.2, .2, .2, .1, shade(skin, 1.08)); } : '#121014', back: nappa ? skin : '#121014' } },
    extras: f => {
      const H = f.head, w = nappa ? .5 : .46, d = nappa ? .5 : .46, hh = nappa ? .55 : .5;
      for (const s of [-1, 1]) { const p = part(f.chest, nappa ? [.4, .2, .62] : [.32, .17, .5], [s * (nappa ? .5 : .4), nappa ? .64 : .56, 0], { all: pad, top: g => { g.r(0, 0, 1, 1, pad); g.r(0, 0, 1, .1, shade(pad, .7)); } }, { metalness: .3, roughness: .45 }); p.rotation.z = s * -.32; }
      // the tail, wrapped round the waist like a belt
      const tail = new T.Mesh(new T.TorusGeometry(nappa ? .44 : .35, .055, 8, 24), new T.MeshStandardMaterial({ color: 0x6a3a1c, roughness: .95 })); tail.rotation.x = Math.PI / 2; tail.position.y = .24; f.hips.add(tail);
      scouter(H, -1, nappa ? 0x3a7cff : 0x37e05a, { y: hh * .58, d, w });
      if (nappa) part(H, [w + .02, .07, .06], [0, hh * .66, -d / 2 + .02], shade(skin, .9)); // brow ridge
      else {
        // Raditz's mane: a widow's peak, spikes over the crown, and a jagged curtain of hair down to the knees
        part(H, [w + .03, .08, d + .03], [0, hh + .03, 0], '#121014');
        part(H, [.12, .12, .03], [0, hh - .06, -d / 2 - .012], '#121014'); part(H, [.06, .08, .03], [0, hh - .14, -d / 2 - .012], '#121014');
        for (const s of [-1, 1]) { part(H, [.04, .22, d + .02], [s * (w / 2 + .02), hh - .1, 0], '#121014'); part(H, [.12, .55, .3], [s * (w / 2 + .07), hh - .32, .1], '#121014');
          for (let k = 0; k < 3; k++) spike(H, [s * (w / 2 + .1), hh - .1 - k * .18, .1], [s, -.3, .3], .22, .12, '#121014'); }
        for (const [x, z, dx, dy, dz, l, wd] of [[0, -.1, 0, 1, -.3, .26, .18], [-.14, -.05, -.5, 1, -.2, .24, .16], [.14, -.05, .5, 1, -.2, .24, .16], [-.2, .1, -.8, .6, .4, .3, .17], [.2, .1, .8, .6, .4, .3, .17], [0, .15, 0, .8, .7, .3, .2]])
          spike(H, [x, hh + .04, z], [dx, dy, dz], l, wd, '#121014');
        const mane = new T.Group(); mane.position.set(0, hh - .02, d / 2 + .02); H.add(mane); f.props.mane = mane;
        for (let i = 0; i < 9; i++) { // the curtain widens down the back, then frays into spikes
          const y = -i * .17, wd = .5 + Math.min(i, 5) * .07 - Math.max(0, i - 6) * .1;
          part(mane, [wd, .2, .12 + (i < 3 ? .04 : 0)], [0, y, .06 + i * .012], '#121014');
          for (const s of [-1, 1]) spike(mane, [s * wd / 2, y, .06 + i * .012], [s * .9, -.6, .15], .2, .1, '#121014');
        }
        for (let k = -2; k <= 2; k++) spike(mane, [k * .1, -1.5, .17], [k * .15, -1, .1], .26, .12, '#121014');
      }
    },
  });
  return fig;
}
export const nappa = () => saiyan('nappa');
export const raditz = () => saiyan('raditz');

// ------------------------------------------------------------------ extras
function extraHuman(name, { skin = '#e9bf98', shirt, pants = '#3a3a44', hair = '#3a2a1e', hat, vest, robe, nose, scale = 1, iris = '#3a2615' }) {
  const face = paintedFace([.44, .46], [0, .23, -.2235], animeFace({ skin, iris, brow: shade(hair, .8), eyeW: .15, eyeH: .14, eyeY: .42, gap: .1, mouthY: .8, nose: !nose }), { res: 96 });
  return makeFigure({
    name, scale, face,
    leg: { size: [.2, .76, .2], gap: .11, faces: { sides: cloth(robe ?? pants, .06, 2), top: robe ?? pants, bottom: '#3a2a20' }, foot: { size: [.22, .1, .27], faces: { all: '#3a2a20' } } },
    torso: { size: [.46, .66, .26], faces: { sides: g => { g.noise(robe ?? shirt, .05, 3, 2); if (vest) { g.r(0, 0, .3, 1, vest); g.r(.7, 0, .3, 1, vest); g.r(0, .45, 1, .06, '#e6e6e0'); } if (robe) g.r(.4, 0, .2, 1, shade(robe, .85)); }, top: robe ?? shirt, bottom: robe ?? shirt } },
    arm: { size: [.18, .66, .18], faces: { sides: cloth(robe ?? shirt, .05, 4), top: robe ?? shirt, bottom: skin }, hand: { size: [.17, .1, .17], faces: skinFaces(skin) } },
    head: { size: [.46, .46, .44], neck: .015, faces: { all: g => g.noise(skin, .02, 5, 2), top: hat ? skin : hair, back: hair } },
    extras: f => {
      const H = f.head;
      if (!hat) part(H, [.48, .06, .46], [0, .465, 0], hair);
      if (hat) { part(H, [.5, .14, .5], [0, .5, 0], hat, { roughness: .4 }); part(H, [.56, .03, .6], [0, .44, -.04], hat); }
      if (nose) part(H, [.1, .2, .12], [0, .14, -.28], { all: g => g.noise(skin, .04, 6, 2) }); // a villager's big nose
      if (robe) part(H, [.48, .05, .02], [0, .33, -.225], shade(hair, .8)); // unibrow
    },
  });
}
export const villager = (i = 0) => extraHuman('villager' + i, { robe: ['#7a5232', '#5b6f3a', '#8a7a5a'][i % 3], hair: '#4a3020', nose: true, skin: '#c99a76', iris: '#2c5a2a' });
export const engineer = () => extraHuman('engineer', { shirt: '#3b6fb0', pants: '#2f3b4a', hat: '#f2c21a', vest: '#ff7a1a' });
export const passerby = () => extraHuman('passerby', { shirt: '#b04a5a', pants: '#3a3550', hair: '#2a2420', skin: '#f0cfae' });
export function skeleton(i = 0) {
  const bone = '#d8d6cf', boneDark = '#8a877e';
  const face = paintedFace([.42, .42], [0, .21, -.2135], (g, e) => { const { r } = g; r(.18, .38, .2, .16, '#1a1a1a'); r(.62, .38, .2, .16, '#1a1a1a'); r(.44, .58, .12, .08, '#2a2a2a'); r(.25, .78, .5, .04 + e.mouthOpen * .05, '#2a2a2a'); for (let k = 0; k < 5; k++) r(.27 + k * .1, .74, .03, .1, '#2a2a2a'); }, { res: 64 });
  const boneFaces = { sides: g => { g.r(0, 0, 1, 1, 'rgba(0,0,0,0)'); g.r(.25, 0, .5, 1, bone); }, top: bone, bottom: bone };
  return makeFigure({
    name: 'skeleton' + i, face,
    leg: { size: [.1, .78, .1], gap: .1, faces: { all: bone, sides: g => { g.noise(bone, .05, 1); g.r(0, .48, 1, .04, boneDark); } } },
    torso: { size: [.42, .64, .2], faces: { sides: g => { g.r(0, 0, 1, 1, '#2a2a2a'); g.r(.45, 0, .1, 1, bone); for (let k = 0; k < 4; k++) g.r(.1, .1 + k * .15, .8, .06, bone); g.r(.15, .8, .7, .1, bone); }, top: bone, bottom: bone } },
    arm: { size: [.1, .7, .1], faces: { all: bone } },
    head: { size: [.42, .42, .42], neck: .02, faces: { all: g => g.noise(bone, .05, 3, 2) } },
    extras: f => { // a bow in the left hand
      const bow = new T.Group(); f.handL.add(bow); bow.rotation.x = Math.PI / 2;
      chain(bow, [[0, -.4, 0], [0, -.2, -.1], [0, 0, -.13], [0, .2, -.1], [0, .4, 0]], .04, .04, '#6b4a2c'); part(bow, [.01, .8, .01], [0, 0, .01], '#e8e8e8');
    },
  });
}
/** A zombie miner (the tunnel montage): green-grey skin, a torn shirt, a hard hat with a lamp, a pickaxe. */
export function zombieMiner(i = 0) {
  const skin = ['#6f9a5a', '#5f8a54', '#7a9e62'][i % 3], shirt = ['#3f6e8a', '#6a5a3a', '#4a5a6a'][i % 3];
  const face = paintedFace([.44, .44], [0, .23, -.2235], (g, e) => { const { r } = g; r(0, 0, 1, 1, skin); r(.16, .34, .22, .16, '#141414'); r(.62, .34, .22, .16, '#141414'); r(.22, .38, .08, .08, '#9a1a1a'); r(.68, .38, .08, .08, '#9a1a1a'); r(.3, .7, .4, .1 + e.mouthOpen * .1, '#2a1a14'); }, { res: 64 });
  const torn = g => { g.noise(shirt, .07, 3, 2); g.r(0, .78, .3, .22, skin); g.r(.7, .82, .3, .18, skin); g.r(.45, .5, .12, .14, skin); };
  return makeFigure({
    name: 'zombie' + i, face,
    leg: { size: [.2, .74, .2], gap: .11, faces: { sides: g => { g.noise('#3a4a6a', .06, 2); g.r(0, .85, 1, .15, skin); }, top: '#3a4a6a', bottom: '#2a2420' } },
    torso: { size: [.46, .66, .26], faces: { sides: torn, top: shirt, bottom: shirt } },
    arm: { size: [.18, .66, .18], faces: { sides: g => { g.noise(shirt, .06, 3); g.r(0, .55, 1, .45, skin); }, top: shirt, bottom: skin } },
    head: { size: [.46, .46, .44], neck: .015, faces: { all: g => g.noise(skin, .05, 5, 2) } },
    extras: f => {
      part(f.head, [.5, .13, .5], [0, .5, 0], '#d8b020', { roughness: .4 }); part(f.head, [.56, .03, .6], [0, .44, -.04], '#d8b020');
      glowBox(f.head, [.12, .1, .04], [0, .52, -.27], 0xfff2c0, 2.5); // the helmet lamp
      const pick = new T.Group(); f.handR.add(pick); pick.rotation.x = -Math.PI / 2;
      part(pick, [.05, .05, .7], [0, 0, -.3], '#6b4a2c'); part(pick, [.6, .07, .07], [0, 0, -.62], '#8a8f96', { metalness: .7 });
    },
  });
}
/** A cave spider: a low dark-teal body, a head with red eyes, eight jointed legs. pose(t, run) scuttles the legs. */
export function caveSpider() {
  const g = new T.Group(), body = '#1f3c48', dark = '#14262e';
  part(g, [.7, .42, .8], [0, .38, .45], { all: c => c.noise(body, .08, 4, 2) }); part(g, [.42, .36, .42], [0, .36, -.15], { all: c => c.noise(dark, .06, 3, 2) });
  for (const x of [-.11, .11]) glowBox(g, [.08, .06, .02], [x, .42, -.37], 0xff2020, 3);
  const legs = [];
  for (const side of [-1, 1]) for (let k = 0; k < 4; k++) {
    const hip = new T.Group(); hip.position.set(side * .2, .4, -.05 + k * .17); g.add(hip);
    part(hip, [.5, .06, .06], [side * .25, 0, 0], dark); const knee = new T.Group(); knee.position.set(side * .5, 0, 0); hip.add(knee);
    part(knee, [.06, .45, .06], [0, -.2, 0], dark); legs.push({ hip, knee, side, k });
  }
  g.userData.pose = (ph, run) => { for (const L of legs) { const a = ph + L.k * Math.PI / 2 + (L.side > 0 ? Math.PI : 0); L.hip.rotation.y = .35 * run * Math.sin(a); L.hip.rotation.z = L.side * (.45 + .25 * run * Math.max(0, Math.cos(a))); L.knee.rotation.z = -L.side * .5; } };
  g.userData.pose(0, 0); g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
/** A magma slime: a glowing core in a cube of dark, cracked magma, with eyes. Hops (the film squashes it). */
export function magmaSlime(size = .8) {
  const g = new T.Group(), s = size;
  part(g, [s, s, s], [0, s / 2, 0], { all: c => { c.noise('#3a1a10', .1, 4, 2); c.r(.1, .3, .8, .08, '#ff7a1a'); c.r(.2, .62, .6, .06, '#ffb03a'); } }, { roughness: .6 });
  glowBox(g, [s * .6, s * .5, s * .6], [0, s / 2, 0], 0xff6a10, 2.4);
  for (const x of [-.18, .18]) glowBox(g, [.12 * s, .08 * s, .02], [x * s, s * .68, -s / 2 - .011], 0xffd040, 3);
  return g;
}
export function robot(i = 0) {
  const white = '#eef0f2', blue = '#38a8e8';
  const face = paintedFace([.4, .22], [0, .26, -.2035], (g, e) => { const { r } = g; r(0, 0, 1, 1, '#1a2430'); for (const s of [-1, 1]) { r(.5 + s * .2 - .08, .3, .16, .4 * Math.max(.2, e.eyeOpen), blue); g.glow?.r(.5 + s * .2 - .08, .3, .16, .4 * Math.max(.2, e.eyeOpen), blue); } if (e.smile > .3) { r(.4, .8, .2, .08, blue); g.glow?.r(.4, .8, .2, .08, blue); } }, { res: 64, glow: 2 });
  return makeFigure({
    name: 'robot' + i, scale: .9, face,
    leg: { size: [.2, .6, .2], gap: .12, faces: { all: white, sides: g => { g.r(0, 0, 1, 1, white); g.r(0, .45, 1, .08, '#b8c0c8'); } }, look: { roughness: .3, metalness: .2 } },
    torso: { size: [.5, .6, .32], faces: { all: white, front: g => { g.r(0, 0, 1, 1, white); g.r(.3, .25, .4, .3, '#1a2430'); g.r(.38, .32, .24, .06, blue); } }, look: { roughness: .3, metalness: .2 } },
    arm: { size: [.16, .58, .16], faces: { all: white }, hand: { size: [.18, .12, .18], faces: { all: '#9aa4ae' } }, look: { roughness: .3, metalness: .2 } },
    head: { size: [.44, .44, .4], neck: .03, faces: { all: white }, look: { roughness: .3, metalness: .2 } },
    extras: f => { part(f.head, [.04, .14, .04], [0, .5, 0], '#9aa4ae'); glowBox(f.head, [.08, .08, .08], [0, .6, 0], blue, 2); },
  });
}

/** Every character by id, for the film and the cast sheet. */
export const CAST = {
  pipilu: { name: '皮皮鲁 Pipilu', make: pipilu }, luxixi: { name: '鲁西西 Luxixi', make: luxixi },
  oldVine: { name: '老藤 Old Vine', make: oldVine }, superGolem: { name: '超级铁傀儡 Super Iron Golem', make: superGolem },
  guard: { name: '卫兵 Guard', make: guardGolem }, ironKing: { name: '铁人大王 Iron King', make: ironKing }, diamond: { name: '钻石傀儡 Diamond Golem', make: diamondGolem },
  bull: { name: '牛魔王 Bull Demon King', make: bull }, bullSuper: { name: '超级牛魔王 Super Bull Demon King', make: bullSuper }, beast: { name: '碧水金睛兽 Jade-Water Beast', make: beast },
  nappa: { name: '拿帕 Nappa', make: nappa }, raditz: { name: '拉提兹 Raditz', make: raditz },
  villager: { name: '村民 Villager', make: () => villager(0) }, skeleton: { name: '骷髅弓箭手 Skeleton archer', make: () => skeleton(0) },
  engineer: { name: '工程师 Engineer', make: engineer }, passerby: { name: '路人 Passer-by', make: passerby }, robot: { name: '机器人 Robot', make: () => robot(0) },
};
