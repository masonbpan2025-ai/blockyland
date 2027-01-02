// The cast of the CATAPULT skill test (opus). The host's people are the game's illagers and the city's are its villagers
// (the same boxes and the long nose); the city's soldiers wear steel; three giants of my own rig; one watcher in black.
// Every face acts (cineFaceAct.js) and no two are alike; nothing long hangs over a leg that runs.
import * as T from 'three';
import * as IF from '../ironFigure.js';
import * as SF from '../cineFigureSurface.js';
import { CAST_KIT, FACE_STYLE } from '../brokenCastGemini4.js';
import { gameMob } from '../broken-blocks/episode-2/cast.js';
import { replacePaintedFace } from '../cineFaceAct.js';
import { createMinecraftShield } from '../minecraftWeapons.js';
import { createGiant } from '../cineCatapultOpusGiant.js';

const { part, paintedFace } = IF, { person } = CAST_KIT;
const M = (c, cols, rows, kind, seed, over) => SF.mosaic(c, cols, rows, { kind, seed, over });

// ------------------------------------------------------------------ the giants
export const GIANT_LOOKS = {
  gor: { skin: '#a38c74', iris: '#a85a08', brow: '#4a3222', browThick: .5, eyeH: 1.15, eyeW: 1.7, eyeDX: 2.05, mouthScale: 1.5, lip: '#1a0d0a', weathered: .7, bearing: { lidU: .16, browY: -.14, browTilt: -.1 } },
  mag: { skin: '#8b9086', iris: '#8c4a10', brow: '#34352f', browThick: .5, eyeH: 1.05, eyeW: 1.6, eyeDX: 2.2, mouthScale: 1.7, lip: '#14100e', weathered: .6, bearing: { lidU: .2, browY: -.18, browTilt: -.14 } },
  urt: { skin: '#a07a66', iris: '#7a6a08', brow: '#3c241c', browThick: .5, eyeH: 1.25, eyeW: 1.6, eyeDX: 1.95, mouthScale: 1.4, lip: '#170b09', weathered: .9, bearing: { lidU: .12, browY: -.12, browTilt: -.16 } },
};
export function giants() {
  return {
    gor: createGiant({ name: 'gor', look: GIANT_LOOKS.gor, dress: 'hauler', scale: 2.55, seed: 3 }),
    mag: createGiant({ name: 'mag', look: GIANT_LOOKS.mag, dress: 'brute', scale: 2.42, wide: 1.08, seed: 5, cloth: '#4c4a44' }),
    urt: createGiant({ name: 'urt', look: GIANT_LOOKS.urt, dress: 'chief', scale: 2.66, seed: 8, cloth: '#55332c' }),
  };
}

// ------------------------------------------------------------------ the crew: pillagers who serve engine A, with faces that act
const ILL = [
  { skin: '#959b9b', iris: '#2c6a3a', brow: '#2e2e30' }, { skin: '#8b9392', iris: '#7a4a10', brow: '#26262a', browThick: .5, eyeH: 1.6 }, { skin: '#a0a3a0', iris: '#25607a', brow: '#3c3a38', eyeDX: 2.15 },
  { skin: '#8f9690', iris: '#6a3a6a', brow: '#2a2624', eyeH: 1.7, mouthScale: 1.35 }, { skin: '#999a94', iris: '#8a2a1a', brow: '#201f22', browThick: .5 }, { skin: '#89908f', iris: '#3a7a2a', brow: '#33302c', eyeW: 1.8 },
];
export async function crew() {
  const out = {}, names = ['captain', 'lanyard', 'hauler', 'spoke', 'bracer', 'loader'];
  for (const [i, name] of names.entries()) {
    const kind = i === 0 || i === 4 ? 'vindicator' : 'pillager', look = { ...ILL[i] };
    const f = await gameMob(kind, { name, tall: [1.0, .93, .97, .9, .95, .91][i], acts: true, extras: g => {
      if (i === 0) { SF.pauldrons(g, { base: '#3a3c42', mid: '#565a62', plateC: '#8a8f98', glow: null, k: 1.08 }); SF.belt(g, { colour: '#2a1c14', buckle: '#8a8f98' }); part(g.head, [.56, .1, .56], [0, .6, 0], { all: M('#4a4d55', 8, 2, 'steel', 4) }); part(g.head, [.1, .24, .1], [0, .74, .02], { all: M('#7a1c18', 2, 3, 'cloth', 6) }); }
      if (i === 1 || i === 5) part(g.head, [.55, .15, .55], [0, .575, 0], { all: M('#4a3222', 8, 2, 'leather', 5) });
      if (i === 2) { part(g.head, [.56, .2, .56], [0, .56, 0], { all: M('#4c5058', 8, 3, 'steel', 7) }); SF.cuffs(g, { colour: '#3a2a20', band: '#5a4030', kind: 'leather' }); }
      if (i === 3) SF.belt(g, { colour: '#5a3a22', buckle: '#8a8f98' });
      if (i === 4) { SF.cuffs(g, { colour: '#3a3c42', band: '#6a6e76' }); part(g.head, [.55, .08, .55], [0, .6, 0], { all: M('#2c2422', 8, 1, 'leather', 9) }); }
    } });
    replacePaintedFace(f, look, paintedFace); f.userData.skin = look.skin; IF.wristFists?.(f); IF.shoulderCaps?.(f); out[name] = f;
  }
  return out;
}

// ------------------------------------------------------------------ the city: villagers, each his own
function villager(name, o) {
  const look = { eyeH: 1.9, ...o.look }, skin = look.skin, seed = o.seed;
  const cloth = (c, k) => ({ front: M(c, 8, 12, 'cloth', seed + k, o.front), side: M(c, 5, 12, 'cloth', seed + k + 1, o.sideOver), back: M(c, 8, 12, 'cloth', seed + k + 2, o.sideOver) });
  FACE_STYLE.human = false;
  const fig = person({ name, nose: false, skin, hair: o.hair?.[0], face: { iris: look.iris }, tall: o.tall, wide: o.wide ?? .5, legLen: .75, skirt: false, robe: o.robe, legs: M(o.legs ?? SF.tone(o.robe, .68, 'cloth'), 4, 12, 'cloth', seed + 9), boot: o.boot ?? '#3a2a1e', sleeve: M(o.sleeve ?? o.robe, 4, 12, 'cloth', seed + 5), hand: skin, ...cloth(o.robe, 1),
    extras: f => {
      const [, hh, hd] = f.spec.head.size, n = o.nose ?? [.125, .25, .125];
      const nose = part(f.head, n, [0, hh * .5 - .03 - n[1] / 2 + .06, -hd / 2 - n[2] / 2], { all: M(SF.tone(skin, 1, 'skin'), 2, 4, 'skin', seed + 3) }); nose.name = 'game nose'; f.props.nose = nose;
      if (o.hair) SF.hairShell(f, o.hair[0], { crown: .08, len: o.hair[1], seed: seed + 4 });
      SF.belt(f, { colour: o.belt ?? '#4a3020', buckle: o.buckle ?? '#8a7a4a' });
      o.extras?.(f);
    } });
  replacePaintedFace(fig, { ...look, ...(o.beard ? { beard: o.beard } : {}), ...(o.hair ? { hair: [o.hair[0], 1] } : {}) }, paintedFace);
  fig.userData.skin = skin; IF.wristFists?.(fig); SF.surfaceFigure(fig, { skin }); return fig;
}
const apron = c => g => { g.r(.2, .25, .6, .75, SF.tone(c, 1, 'cloth')); g.r(.25, .1, .08, .2, SF.tone(c, 1.22, 'cloth')); g.r(.67, .1, .08, .2, SF.tone(c, 1.22, 'cloth')); };
const vest = c => g => { g.r(0, 0, .3, .8, SF.tone(c, 1, 'cloth')); g.r(.7, 0, .3, .8, SF.tone(c, 1, 'cloth')); g.r(0, .76, 1, .05, SF.tone(c, .68, 'cloth')); };
const collar = c => g => { g.r(.25, 0, .5, .1, c); g.r(.44, .1, .12, .3, SF.tone(c, 1, 'cloth')); };
export function townsfolk() {
  return {
    osric: villager('osric', { seed: 11, tall: .96, wide: .54, robe: '#34435e', legs: '#2c2f3a', look: { skin: '#c39274', iris: '#2a5a8a', brow: '#77726a', browThick: .5, eyeH: 1.7, weathered: .5 }, hair: ['#8d8a84', .36], beard: '#8d8a84', front: collar('#6e7688') }),
    marta: villager('marta', { seed: 23, tall: .88, wide: .46, robe: '#7a4238', sleeve: '#a8937a', look: { skin: '#cf9c7c', iris: '#2f6a34', brow: '#4a2a18', browThick: .34, lashes: true, eyeH: 2.05, eyeDX: 1.95 }, hair: ['#4a2a18', .5], front: apron('#cfc3a8'), nose: [.11, .2, .1] }),
    pip: villager('pip', { seed: 31, tall: .58, wide: .46, robe: '#4e6b3c', look: { skin: '#d6a684', iris: '#7a4a12', brow: '#5e3a1c', browThick: .34, eyeH: 2.25, eyeW: 2.15, eyeDX: 1.9 }, hair: ['#5e3a1c', .26], nose: [.1, .15, .08], front: vest('#6e5a34') }),
    harl: villager('harl', { seed: 41, tall: .95, wide: .56, robe: '#8c7a58', sleeve: '#c9bda4', look: { skin: '#b8805e', iris: '#5a3a14', brow: '#2c1c12', browThick: .5, eyeDX: 2.15, mouthScale: 1.35 }, hair: ['#2c1c12', .22], front: apron('#5a3e2a'), beard: '#2c1c12' }),
    edda: villager('edda', { seed: 53, tall: .82, wide: .48, robe: '#5a4a6a', sleeve: '#5a4a6a', look: { skin: '#c99a80', iris: '#4a5a78', brow: '#8a847c', browThick: .32, eyeH: 1.6, weathered: .8 }, front: collar('#b0a6b8'), nose: [.12, .22, .13],
      extras: f => { const [hw, hh, hd] = f.spec.head.size, c = '#9a8f7a'; part(f.head, [hw + .07, .12, hd + .07], [0, hh - .03, 0], { all: M(c, 8, 2, 'cloth', 55) }); part(f.head, [hw + .06, hh * .62, .05], [0, hh * .62, hd / 2 + .015], { all: M(c, 8, 5, 'cloth', 56) }); for (const s of [-1, 1]) part(f.head, [.045, hh * .56, hd * .66], [s * (hw / 2 + .012), hh * .64, hd * .17], { all: M(c, 5, 5, 'cloth', 57) }); } }),
    wyn: villager('wyn', { seed: 61, tall: .93, wide: .47, robe: '#3e6670', legs: '#4a4236', look: { skin: '#b98a68', iris: '#1f6a5a', brow: '#17130f', browThick: .4, eyeH: 2.1, browArch: .14 }, hair: ['#1c1613', .3], front: vest('#2b3f48') }),
    tobb: villager('tobb', { seed: 71, tall: .97, wide: .5, robe: '#6f7a4a', sleeve: '#d0c4a8', look: { skin: '#c08a60', iris: '#6a4a10', brow: '#a8742c', browThick: .42, eyeDX: 2.1 }, front: vest('#4a4a2c'),
      extras: f => { const [, hh] = f.spec.head.size, c = '#c8a850'; part(f.head, [.86, .05, .86], [0, hh - .055, 0], { all: M(c, 13, 13, 'cloth', 72) }); part(f.head, [.54, .16, .54], [0, hh + .05, 0], { all: M(c, 8, 3, 'cloth', 73) }); part(f.head, [.56, .045, .56], [0, hh - .01, 0], '#6a2a1c'); } }),
    lise: villager('lise', { seed: 83, tall: .84, wide: .44, robe: '#a8763a', sleeve: '#a8763a', legs: '#5a4630', look: { skin: '#d8a988', iris: '#3a6ab0', brow: '#8a5a24', browThick: .32, lashes: true, eyeH: 2.2, eyeDX: 1.9 }, hair: ['#a8702e', .46], front: collar('#e0d6c0'), nose: [.1, .19, .09], extras: f => { const [, hh, hd] = f.spec.head.size; part(f.head, [.15, .38, .11], [0, hh * .42, hd / 2 + .08], '#a8702e', null, [-.16, 0, 0]); } }),
    gunt: villager('gunt', { seed: 97, tall: 1.0, wide: .58, robe: '#5e5a56', sleeve: '#3e3a38', look: { skin: '#a87452', iris: '#4a3214', brow: '#1c1614', browThick: .5, eyeH: 1.65, mouthScale: 1.4, weathered: .7 }, front: apron('#3c2c22'), hair: ['#1c1614', .16] }),
    aldo: villager('aldo', { seed: 103, tall: .9, wide: .5, robe: '#8a3a3e', sleeve: '#8a3a3e', legs: '#3c2a2c', look: { skin: '#c89478', iris: '#3a5a2a', brow: '#b8b0a4', browThick: .4, eyeH: 1.8, eyeDX: 2.05 }, front: collar('#e6d8b4'), hair: ['#c2bab0', .3] }),
  };
}

// ------------------------------------------------------------------ the city's soldiers: steel over grey-blue
const STEELS = [{ base: '#6d747e', mid: '#8f97a2', plateC: '#c3c9d0' }, { base: '#646c78', mid: '#868f9c', plateC: '#b8c0ca' }, { base: '#747a80', mid: '#969ca4', plateC: '#c8ccd0' }];
const GUARDS = [
  ['rook', { skin: '#c49272', iris: '#2f5f8a', brow: '#3a2416', eyeH: 1.9 }, 1.0, 1], ['hale', { skin: '#a87450', iris: '#4a3010', brow: '#17120f', browThick: .5, eyeDX: 2.12 }, 1.04, 1], ['finn', { skin: '#d4a282', iris: '#2f7a4a', brow: '#9a6428', browThick: .34, eyeH: 2.15, eyeDX: 1.92 }, .96, 0],
  ['bertil', { skin: '#bb8664', iris: '#5a4a20', brow: '#6e665c', weathered: .7, eyeH: 1.65, mouthScale: 1.35 }, 1.0, 1], ['joss', { skin: '#8e5e42', iris: '#3c2a12', brow: '#120e0c', browThick: .46, eyeW: 2.1 }, .98, 0], ['ulf', { skin: '#cb9a7c', iris: '#5a6a80', brow: '#b08a4c', browArch: .16 }, 1.02, 0], ['kester', { skin: '#b57e5c', iris: '#255a40', brow: '#2c1a12', eyeH: 1.75 }, .97, 1],
];
export function soldiers() {
  const out = {};
  GUARDS.forEach(([name, look, tall, shield], i) => {
    const S = STEELS[i % 3], cloth = ['#3c4a60', '#445266', '#38465c'][i % 3], seed = 200 + i * 13;
    FACE_STYLE.human = false;
    const f = person({ name, nose: false, skin: look.skin, face: { iris: look.iris }, tall, wide: .52, robe: cloth, skirt: false, boot: '#2a2a30', hand: '#3a2e26', legs: M('#565c66', 4, 12, 'steel', seed), sleeve: M('#59606c', 4, 12, 'steel', seed + 1), front: M(cloth, 8, 12, 'cloth', seed + 2), side: M(cloth, 5, 12, 'cloth', seed + 3), back: M(cloth, 8, 12, 'cloth', seed + 4),
      extras: g => {
        const [, hh, hd] = g.spec.head.size, n = [.11, .2, .1]; g.props.nose = part(g.head, n, [0, hh * .5 - .08, -hd / 2 - n[2] / 2], { all: M(SF.tone(look.skin, 1, 'skin'), 2, 3, 'skin', seed + 5) });
        SF.breastplate(g, { ...S, glow: null, seed: seed + 6 }); SF.pauldrons(g, { ...S, glow: null, k: 1.05, seed: seed + 7 }); SF.cuffs(g, { colour: S.base, band: S.mid, seed: seed + 8 }); SF.belt(g, { colour: '#2c2420', buckle: '#b8bec6' });
        SF.helmet(g, { ...S, crest: true, glow: null, seed: seed + 9 });
        for (const [k, s] of [['L', -1], ['R', 1]]) part(g['shin' + k], [.285, .2, .29], [0, .0, 0], { all: M(S.base, 5, 3, 'steel', seed + 11 + s) });
      } });
    replacePaintedFace(f, look, paintedFace); f.userData.skin = look.skin; IF.wristFists?.(f); IF.shoulderCaps?.(f); SF.surfaceFigure(f, { skin: look.skin });
    if (shield) f.props.shield = createMinecraftShield(f.handL, { plankColor: '#5a6474', plankDark: '#434c5a' });
    out[name] = f;
  });
  return out;
}

/** His cloak: one cloth from the shoulders to the calf, wider below, wrapped a little round his sides; drape(t) lays it in the wind. It hangs on the chest. */
export function watcherCloak(scene, fig) {
  const g = new T.BoxGeometry(1, 1, .045, 6, 10, 1), p = g.attributes.position, base = Float32Array.from(p.array), c = document.createElement('canvas'); c.width = 24; c.height = 40; const x = c.getContext('2d'), tones = ['#1b1a20', '#18171c', '#1f1e25', '#1a191e'];
  for (let i = 0; i < 12; i++) for (let j = 0; j < 20; j++) { x.fillStyle = tones[(i * 7 + (j >> 2) * 5 + ((i * j) >> 3)) % 4]; x.fillRect(i * 2, j * 2, 2, 2); }
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.magFilter = T.NearestFilter;
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ map, roughness: .95, side: T.DoubleSide })); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.frustumCulled = false; m.name = 'the watcher\'s cloak'; scene.add(m); const off = new T.Matrix4().makeTranslation(0, .4, .2);
  return { mesh: m, drape(t) { m.visible = fig.visible; if (!m.visible) return; const gust = .5 + .5 * Math.sin(t * .9) * Math.sin(t * .37 + 1);
    for (let i = 0; i < p.count; i++) { const u = base[i * 3], v = .5 - base[i * 3 + 1], w = .62 + .34 * v, fold = .02 * v * Math.sin(u * 19 + 1), lift = (.05 + .16 * gust) * v * v, wave = .05 * v * Math.sin(t * 3.0 - v * 4.2 + u * 1.4);
      p.setXYZ(i, u * w + .03 * v * v * Math.sin(t * 1.7 - v * 2), -v * 1.34 + .1 * lift, base[i * 3 + 2] + .05 * v + lift + wave + fold - .34 * (.35 + .65 * v) * u * u * 4 * .5); }
    p.needsUpdate = true; g.computeVertexNormals(); fig.chest.updateWorldMatrix(true, false); m.matrix.multiplyMatrices(fig.chest.matrixWorld, off); m.matrixWorldNeedsUpdate = true; } };
}

/** The watcher on the bastion: black from head to foot, seen from behind; his cloak is watcherCloak's. */
export function watcher() {
  const skin = '#b98f74', BLACK = '#1b1a20';
  FACE_STYLE.human = false;
  const f = person({ name: 'watcher', nose: false, skin, face: { iris: '#4a4a55' }, tall: 1.06, wide: .5, robe: BLACK, skirt: false, boot: '#121014', hand: skin, legs: M(BLACK, 4, 12, 'cloth', 301), sleeve: M(BLACK, 4, 12, 'cloth', 302), front: M(BLACK, 8, 12, 'cloth', 303), side: M(BLACK, 5, 12, 'cloth', 304), back: M(BLACK, 8, 12, 'cloth', 305),
    extras: g => {
      SF.hairShell(g, '#26211f', { crown: .08, len: .5, seed: 306 }); part(g.head, [.56, .4, .1], [0, .16, .25], { all: M('#26211f', 8, 5, 'hair', 307) }); for (const s of [-1, 1]) part(g.head, [.06, .34, .34], [s * .27, .17, .1], { all: M('#26211f', 5, 4, 'hair', 308 + s) });
      part(g.chest, [.62, .12, .42], [0, .36, .02], { all: M('#24222a', 9, 2, 'cloth', 308) }); // the cloak's yoke, under the shoulder line
    } });
  replacePaintedFace(f, { skin, iris: '#4a4a55', brow: '#26211f', hair: ['#26211f', 1] }, paintedFace); f.userData.skin = skin; IF.wristFists?.(f); SF.surfaceFigure(f, { skin }); return f;
}
