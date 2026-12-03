// The Hammer and Anvil · the cast. Qi's blue-steel foot and its archers, the Mountain Raiders in ochre and fur, Duke Haldor
// on the white horse, the champions, the hammer's riders, the horse-archers, the duellists: every figure a rigged cast
// figure with elbows and knees, surfaced and cleaned, the metals tamed, a sword held under its guard in a fist that turns,
// and an acting face on every man the lens can read (film/guides/FACIAL_ACTING.md).
import * as T from 'three';
import * as SF from '../../../cineFigureSurface.js';
import * as IF from '../../../ironFigure.js';
import * as A from '../../../cineActing.js';
import * as AR from '../../../cineArchery.js';
import * as R from '../../../cineRide.js';
import { CAST_KIT, FACE_STYLE } from '../../../brokenCastGemini4.js';
import { createMinecraftSword, createMinecraftShield } from '../../../minecraftWeapons.js';
import { replacePaintedFace } from '../../../cineFaceAct.js';

const { person, SKIN } = CAST_KIT;
const FACE_STYLE_HUMAN = FACE_STYLE;
FACE_STYLE_HUMAN.human = true;

// who a figure is, in one table: skin, iris, hair, beard (the plan's people, and no two faces alike)
const QI_LOOKS = [
  { skin: '#bd8b62', iris: '#3a6a8a', hair: ['#1c1612', 0], beard: '#1c1612', brow: '#241812', browThick: .4 },
  { skin: '#c99c74', iris: '#4a3a1e', hair: ['#2a2018', 0], brow: '#2a1c12', browThick: .34 },
  { skin: '#a97a55', iris: '#2e7a3a', hair: ['#14100c', 0], beard: '#241812', brow: '#1c120c', browThick: .46 },
  { skin: '#d0a67e', iris: '#5a4a2a', hair: ['#3a2a1a', 0], brow: '#3a2a1a', browThick: .3 },
  { skin: '#b07a50', iris: '#3a4a6a', hair: ['#241a12', 0], beard: '#2a1c12', brow: '#20140c', browThick: .42 },
];
const RD_LOOKS = [
  { skin: '#8a5f3e', iris: '#4a3a1e', hair: ['#1a120c', 0], beard: '#1a120c', brow: '#1a1008', browThick: .48 },
  { skin: '#9a6a44', iris: '#3a2a14', hair: ['#2a1a10', 0], beard: '#2a1a10', brow: '#241608', browThick: .42 },
  { skin: '#7a5236', iris: '#5a4a2a', hair: ['#120c08', 0], beard: '#1a1008', brow: '#120a06', browThick: .5 },
  { skin: '#a87a54', iris: '#4a3a1e', hair: ['#3a2416', 0], brow: '#2a1a10', browThick: .38 },
  { skin: '#8e6442', iris: '#2e5a3a', hair: ['#20140e', 0], beard: '#241a12', brow: '#1a1008', browThick: .44 },
];
export const LOOKS = {
  haldor: { skin: '#c79a74', iris: '#4a5a6a', hair: ['#8a8078', 0], beard: '#8a8078', brow: '#6a6058', browThick: .5 },
  chief: { skin: '#7a5236', iris: '#5a3a1e', hair: ['#2a1a10', 0], beard: '#2a1a10', brow: '#1a1008', browThick: .55 },
  qi: QI_LOOKS, raider: RD_LOOKS,
};
const NAME_LOOK = {};
let lookN = 0;
const nextQi = () => QI_LOOKS[lookN++ % QI_LOOKS.length];
const nextRd = () => RD_LOOKS[(lookN++) % RD_LOOKS.length];

// ------------------------------------------------------------------ the pieces of a soldier's dress
const clothOf = (c, skin, seed) => ({
  legs: SF.mosaic('#2b2f3c', 4, 12, { kind: 'cloth', seed }), sleeve: SF.mosaic(c, 4, 12, { kind: 'cloth', seed: seed + 1 }),
  front: SF.mosaic(c, 8, 12, { kind: 'cloth', seed: seed + 2, over: g => g.r(.375, 0, .25, 1 / 12, skin) }),
  side: SF.mosaic(c, 5, 12, { kind: 'cloth', seed: seed + 3 }), back: SF.mosaic(c, 8, 12, { kind: 'cloth', seed: seed + 4 }),
});
const QI_BLUE = ['#33465e', '#2e4158', '#3a4c64', '#2b3c52', '#35475e'];
const RD_OCHRE = ['#7a4a22', '#84502a', '#6f4220', '#8a5028', '#754620'];

function faceOf(fig, look) { replacePaintedFace(fig, look, IF.paintedFace); fig.userData.skin = look.skin; return fig; }

/** A Qi soldier: blue-grey cloth under steel, a helmet, pauldrons and a breastplate. `acting`: the surfaced actor's face. */
export function qiSoldier({ name, seed = 1, tall = 1, look = null, acting = true, rider = false, bow = false, helm = true, hood = false } = {}) {
  const L = look ?? nextQi(); const c = QI_BLUE[seed % QI_BLUE.length];
  const f = person({ name, skin: L.skin, robe: c, skirt: false, tall, boot: '#241a14', hand: L.skin, ...clothOf(c, L.skin, seed * 7 + 3),
    face: { iris: L.iris, hair: [L.hair[0], 2], beard: L.beard, split: true },
    extras: g => {
      if (hood) SF.hood(g, '#2c3a50', { edge: '#5a687e' });
      else if (helm) SF.helmet(g, { glow: null, seed: 3 + seed, crest: false, nose: true });
      if (!rider) SF.pauldrons(g, { glow: null, seed: 5 + seed, k: .9 });
      SF.breastplate(g, { glow: null, seed: 11 + seed });
      SF.cuffs(g, { kind: 'leather', colour: '#3a2a20', band: '#5a4634' });
      SF.belt(g, { colour: '#2a1c14', buckle: '#c8a248' });
      if (bow) SF.hairShell(g, L.hair[0], { crown: .08, len: .3, seed: 5 + seed });
    } });
  SF.surfaceFigure(f, { skin: L.skin });
  if (acting) faceOf(f, L); else f.userData.look = L;
  NAME_LOOK[name] = L;
  return f;
}

/** A Mountain Raider: ochre cloth, a fur-trimmed hood or a bare head, no polish on a stone sword. */
export function raider({ name, seed = 1, tall = 1, look = null, acting = true, rider = false, hood = true, fur = false } = {}) {
  const L = look ?? nextRd(); const c = RD_OCHRE[seed % RD_OCHRE.length];
  const f = person({ name, skin: L.skin, robe: c, skirt: false, tall, boot: '#301d12', hand: L.skin, ...clothOf(c, L.skin, seed * 5 + 11),
    face: { iris: L.iris, hair: [L.hair[0], 2], beard: L.beard, split: true },
    extras: g => {
      if (hood) SF.hood(g, '#4a3424', { edge: '#7a5a3a', seed: 17 + seed });
      else SF.hairShell(g, L.hair[0], { crown: .09, len: .36, seed: 5 + seed });
      if (fur) { SF.pauldrons(g, { base: '#5a4530', mid: '#6e553a', plateC: '#7a6040', glow: null, seed: 5 + seed, k: 1.15 }); }
      else SF.pauldrons(g, { base: '#4a3a2a', mid: '#5a4834', plateC: '#6a5236', glow: null, seed: 5 + seed, k: .8 });
      SF.cuffs(g, { kind: 'leather', colour: '#3a2a1c', band: '#5a4430' });
      SF.belt(g, { colour: '#2a1c12', buckle: '#8a7a4a' });
    } });
  SF.surfaceFigure(f, { skin: L.skin });
  if (acting) faceOf(f, L); else f.userData.look = L;
  NAME_LOOK[name] = L;
  return f;
}

/** Duke Haldor: a grey-bearded lord in a deep blue robe, a gold circlet, on his white horse. */
export function haldorFig() {
  const L = LOOKS.haldor, c = '#2a3550';
  const f = person({ name: 'HALDOR', skin: L.skin, robe: c, skirt: true, tall: 1.08, boot: '#241a14', hand: L.skin, ...clothOf(c, L.skin, 91),
    face: { iris: L.iris, hair: ['#8a8078', 1], beard: L.beard, split: true },
    extras: g => {
      SF.hairShell(g, '#8a8078', { crown: .1, len: .44, seed: 3 });
      SF.circlet(g, { colour: '#d8b050', gem: '#2ee86a' });
      SF.pauldrons(g, { base: '#6a5a30', mid: '#8a7440', plateC: '#b09050', glow: null, seed: 21 });
      SF.breastplate(g, { base: '#5a4a28', mid: '#7a6338', plateC: '#a8874a', glow: null, seed: 23 });
      SF.cuffs(g, { colour: '#3a2a20', band: '#c8a248' });
      SF.belt(g, { colour: '#2a1c14', buckle: '#e8c45a' });
    } });
  SF.surfaceFigure(f, { skin: L.skin });
  faceOf(f, L); NAME_LOOK.HALDOR = L;
  return f;
}

/** The raider chief: a head taller than his men, fur on his shoulders, an iron axe. */
export function mountainRaider() {
  const L = LOOKS.chief, c = '#5a3a22';
  const f = person({ name: 'CHIEF', skin: L.skin, robe: c, skirt: true, tall: 1.12, boot: '#2a1a10', hand: L.skin, ...clothOf(c, L.skin, 131),
    face: { iris: L.iris, hair: ['#2a1a10', 2], beard: L.beard, split: true, scar: true },
    extras: g => {
      SF.hairShell(g, '#2a1a10', { crown: .1, len: .4, seed: 7 });
      SF.pauldrons(g, { base: '#5a4530', mid: '#6e553a', plateC: '#7a6040', glow: null, seed: 31, k: 1.25 });
      SF.cuffs(g, { kind: 'leather', colour: '#3a2a1c', band: '#5a4430' });
      SF.belt(g, { colour: '#2a1c14', buckle: '#b09040' });
    } });
  SF.surfaceFigure(f, { skin: L.skin });
  faceOf(f, L); NAME_LOOK.CHIEF = L;
  return f;
}

// ------------------------------------------------------------------ what a hand holds
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
export async function arm(fig, item = 'iron_sword', length = 1.0, { hand = 'R', depth = .06 } = {}) {
  const prop = await createMinecraftSword(fig['hand' + hand], item, { length, depth, hand });
  fig.props.weapon = prop; fig.props.tip = tipOf(prop, length);
  A.gripAtGuard?.(prop); IF.wristFists?.(fig);
  return prop;
}
export function board(fig, { hand = 'L', width = .62, height = .94 } = {}) {
  const sh = createMinecraftShield(fig['hand' + hand], { width, height, gripGap: .125 });
  sh.userData.face = .185; sh.userData.board = { half: [width / 2, height / 2], face: .185 };
  fig.props.shield = sh; return sh;
}

// ------------------------------------------------------------------ the horses (the one table: who rides what)
export const HORSE_OF = {
  HALDOR: { size: 1.65, coat: 'white', marking: 0, name: 'Haldor’s white' },
  QC: { size: 1.42, coat: 'gray', name: 'the champion’s gray' },
  QR1: { size: 1.42, coat: 'chestnut', name: 'hammer 1' }, QR2: { size: 1.42, coat: 'gray' },
  QR3: { size: 1.42, coat: 'creamy' }, QR4: { size: 1.42, coat: 'chestnut' }, QR5: { size: 1.42, coat: 'gray' },
  HA1: { size: 1.42, coat: 'creamy' }, HA2: { size: 1.42, coat: 'gray' }, HA3: { size: 1.42, coat: 'chestnut' },
  RC: { size: 1.22, coat: 'chestnut' },
  RR1: { size: 1.22, coat: 'chestnut' }, RR2: { size: 1.22, coat: 'chestnut' }, RR3: { size: 1.22, coat: 'chestnut' }, RV: { size: 1.22, coat: 'chestnut' },
};

// ------------------------------------------------------------------ the whole cast
export const CUR = { t: 0 };
let POSE = (fig, q) => {};     // the director's act, wired by film.js once D exists
export function setPose(fn) { POSE = fn; }

/**
 * buildCast(scene) -> { by, people, horses, mounts, archers, copies }
 * Every figure is added to the scene hidden. The copies' templates are built here too (one of each look).
 */
export async function buildCast(scene) {
  const by = {};
  const add = f => { f.visible = false; scene.add(f); by[f.name] = f; return f; };

  // --- the Duke and his guards
  const haldor = add(haldorFig());
  const guards = [0, 1, 2, 3].map(k => add(qiSoldier({ name: `QF${k + 1}`, seed: 70 + k, tall: [1.02, .98, 1.04, .99][k], look: QI_LOOKS[k % 5] })));
  // --- the anvil's five and the archers' captain
  const anvil = [0, 1, 2, 3, 4].map(k => add(qiSoldier({ name: `QF${k + 5}`, seed: 50 + k, tall: [1, 1.03, .97, 1.01, .99][k], look: QI_LOOKS[(k + 2) % 5] })));
  const cap = add(qiSoldier({ name: 'CAP', seed: 41, tall: 1.05, look: QI_LOOKS[0] }));
  const archers = [0, 1, 2, 3].map(k => add(qiSoldier({ name: `AR${k + 1}`, seed: 60 + k, bow: true, hood: true, tall: [.98, 1, .97, 1.02][k], look: QI_LOOKS[(k + 3) % 5] })));
  // --- the champions and the hammer
  const champ = add(qiSoldier({ name: 'QC', seed: 61, rider: true, tall: 1.04, look: QI_LOOKS[1] }));
  const hammer = [0, 1, 2, 3, 4].map(k => add(qiSoldier({ name: `QR${k + 1}`, seed: 20 + k, rider: true, tall: [1, 1.03, .98, 1.01, .99][k], look: QI_LOOKS[(k + 1) % 5] })));
  const horseArchers = [0, 1, 2].map(k => add(qiSoldier({ name: `HA${k + 1}`, seed: 80 + k, rider: true, bow: true, tall: [1.01, .99, 1.02][k], look: QI_LOOKS[(k + 4) % 5] })));
  // --- the duellists: Qi sword right and board left; raiders sword in the LEFT hand, no board
  const duels = [1, 2, 3, 4, 5];
  const dq = duels.map(k => add(qiSoldier({ name: `D${k}q`, seed: 100 + k, tall: [1, .98, 1.02, .99, 1.01][k - 1], look: QI_LOOKS[(k + 1) % 5] })));
  const dr = duels.map(k => add(raider({ name: `D${k}r`, seed: 120 + k, hood: false, tall: [1.01, .99, 1, 1.03, .98][k - 1], look: RD_LOOKS[(k + 2) % 5] })));
  // --- the raider chief and his men
  const chief = add(mountainRaider());
  const rf = [];
  for (let k = 0; k < 4; k++) rf.push(add(raider({ name: `RF${k + 1}`, seed: 30 + k, tall: [1, 1.02, .98, 1.01][k], look: RD_LOOKS[k % 5] })));
  for (let k = 0; k < 5; k++) rf.push(add(raider({ name: `RF${k + 5}`, seed: 34 + k, tall: [1, .99, 1.02, .98, 1.01][k], look: RD_LOOKS[(k + 1) % 5] })));
  for (let k = 0; k < 5; k++) rf.push(add(raider({ name: `RF${k + 10}`, seed: 39 + k, tall: [.99, 1.01, 1, 1.02, .98][k], look: RD_LOOKS[(k + 3) % 5] })));
  const turner = add(raider({ name: 'TURNER', seed: 5, hood: false, tall: 1.02, look: RD_LOOKS[0] }));
  const bw = add(raider({ name: 'BW', seed: 7, hood: false, tall: .99, look: RD_LOOKS[1] }));
  const rc = add(raider({ name: 'RC', seed: 2, rider: true, hood: true, tall: 1.02, look: RD_LOOKS[2] }));
  const rr = [0, 1, 2].map(k => add(raider({ name: `RR${k + 1}`, seed: 6 + k, rider: true, hood: false, tall: [1, .99, 1.01][k], look: RD_LOOKS[(k + 1) % 5] })));
  const rv = add(raider({ name: 'RV', seed: 9, rider: true, hood: false, tall: 1.01, look: RD_LOOKS[3] }));

  // boards and weapons
  for (const f of guards) board(f);
  for (const f of anvil) board(f);
  for (const f of archers) { /* (an archer's left hand is his bow: no board) */ }
  for (const f of [chief]) { /* axe below */ }
  for (const f of rf) board(f);
  for (const f of [turner, bw]) board(f);
  for (const f of [champ, ...hammer, rc, ...rr, rv]) board(f);
  // (a horse-archer's bow takes his left hand: no board)
  for (const f of horseArchers) { f.props.shield?.removeFromParent?.(); delete f.props.shield; }

  await Promise.all([
    arm(haldor, 'golden_sword', 1.05), arm(chief, 'iron_axe', 1.0),
    ...guards.map(f => arm(f, 'iron_sword', 1.0)), ...anvil.map(f => arm(f, 'iron_sword', 1.0)), arm(cap, 'iron_sword', 1.0),
    ...archers.map(f => arm(f, 'iron_sword', .95)),
    arm(champ, 'iron_sword', 1.02), ...hammer.map(f => arm(f, 'iron_sword', 1.0)),
    ...dq.map(f => arm(f, 'iron_sword', 1.0)), ...dr.map(f => arm(f, 'stone_sword', 1.0, { hand: 'L' })),
    ...rf.map(f => arm(f, 'stone_sword', .98)), arm(turner, 'stone_sword', .98), arm(bw, 'stone_sword', .98),
    arm(rc, 'iron_sword', 1.0), ...rr.map(f => arm(f, 'iron_sword', 1.0)), arm(rv, 'iron_sword', 1.0),
  ]);

  // the archers' kit: a bow in the left fist (AR1 and AR3 kneel in the rank: a pose, not a build)
  const archKit = {};
  for (const f of [...archers, ...horseArchers]) {
    archKit[f.name] = AR.createArcher(f, { hand: 'L', cant: (f.name.startsWith('HA') ? 46 : 18) * Math.PI / 180, root: scene,
      pose: q => POSE(f, q), quiver: true });
    // (the bow turns in the fist every frame and the string moves: neither can be merged into one skinned mesh)
    if (f.props.bow) f.props.bow.userData.compact = false;
    if (f.props.quiver) f.props.quiver.userData.compact = false;
  }

  // the horses
  const horses = {};
  for (const [name, spec] of Object.entries(HORSE_OF)) {
    const h = R.createRideHorse({ name: `horse:${name}`, coat: spec.coat, size: spec.size, marking: spec.marking ?? 0 });
    h.visible = false; scene.add(h);
    h.traverse(o => { if (o.isMesh && /rein|leather|stirrup|mane|ear|eye|nose|blaze|strap|band/.test(o.name)) o.castShadow = false; });
    horses[name] = h;
  }
  const mounts = {};
  for (const name of Object.keys(HORSE_OF)) {
    const rider = by[name]; if (!rider) continue;
    mounts[name] = R.createMount(horses[name], rider, q => POSE(rider, q));
  }

  // the copies' templates: one Qi foot, one Qi rider, one raider foot, one raider rider (their own simpler faces)
  const copies = { qiFoot: qiSoldier({ name: 'copyQi', seed: 33, acting: false }), qiRider: qiSoldier({ name: 'copyQiRider', seed: 35, acting: false, rider: true }),
    rdFoot: raider({ name: 'copyRd', seed: 37, acting: false }), rdRider: raider({ name: 'copyRdRider', seed: 39, acting: false, rider: true }) };
  for (const f of Object.values(copies)) { f.visible = false; }
  copies.qiFoot.props.weapon = await createMinecraftSword(copies.qiFoot.handR, 'iron_sword', { length: 1, hand: 'R' });
  copies.qiRider.props.weapon = await createMinecraftSword(copies.qiRider.handR, 'iron_sword', { length: 1, hand: 'R' });
  copies.rdFoot.props.weapon = await createMinecraftSword(copies.rdFoot.handR, 'stone_sword', { length: .98, hand: 'R' });
  copies.rdRider.props.weapon = await createMinecraftSword(copies.rdRider.handR, 'stone_sword', { length: .98, hand: 'R' });
  for (const f of [copies.qiFoot, copies.qiRider, copies.rdFoot, copies.rdRider]) { f.props.tip = tipOf(f.props.weapon, 1); }
  for (const f of [copies.qiFoot, copies.rdFoot]) board(f);

  const people = [haldor, ...guards, ...anvil, cap, ...archers, champ, ...hammer, ...horseArchers, ...dq, ...dr, chief, ...rf, turner, bw, rc, ...rr, rv];
  return { by, people, horses, mounts, archers: archKit, copies };
}
