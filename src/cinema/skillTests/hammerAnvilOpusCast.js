// The cast of the Opus build of The Hammer and Anvil (ANNOTATED_STORY.md section 2.4 and 2.5): every figure a lens can
// read is a full cast figure of the series' kit (brokenCastGemini4.js person(), brokenCastEp2.js haldor() and
// mountainRaider()), surfaced (cineFigureSurface.surfaceFigure), armed with the game's items held under the guard, and
// given the acting face of FACIAL_ACTING.md (cineFaceAct.replacePaintedFace). The templates of the copies are the same
// figures with the kit's painted face (the copies draw it). Every horse is the game's (cineRide.createRideHorse), sized and
// coated by the one table below. The builders the plan names (qiSoldier, raider, haldorFig) lived in the old film's file,
// which this build does not read: they are written here from the story's words (blue Qi foot with sword and board; hooded
// raiders in brown and grey leather and fur; Haldor in azure plate with gold trim, a circlet, a sword).
import * as T from 'three';
import * as IF from '../ironFigure.js';
import * as A from '../cineActing.js';
import * as R from '../cineRide.js';
import * as SF from '../cineFigureSurface.js';
import { CAST_KIT, FACE_STYLE } from '../brokenCastGemini4.js';
import { haldor, mountainRaider } from '../brokenCastEp2.js';
import { createMinecraftSword, createMinecraftShield } from '../minecraftWeapons.js';
import { replacePaintedFace } from '../cineFaceAct.js';
import { makeBow } from '../cineArchery.js';
import { gameHorse } from '../cineHorse.js';

const { person, SKIN } = CAST_KIT, PI = Math.PI;
const v = (x, y, z) => new T.Vector3(x, y, z);
const M = (c, cols, rows, kind, seed, over) => SF.mosaic(c, cols, rows, { kind, seed, over });
const STEEL = { metalness: .26, roughness: .62 };
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
/** The horses (section 2.5, the one table): who rides what size and coat. */
export const HORSES = {
  haldor: { size: 1.65, coat: 'white', marking: 0 }, qc: { size: 1.42, coat: 'gray' },
  hammer: { size: 1.42, coats: ['gray', 'chestnut', 'creamy', 'chestnut'] }, chase: { size: 1.42, coats: ['creamy', 'gray', 'chestnut'] },
  rc: { size: 1.22, coat: 'chestnut' }, raider: { size: 1.22, coat: 'chestnut' },
  copies: { qi: { size: 1.42, coats: ['gray', 'chestnut', 'creamy'] }, rd: { size: 1.22, coats: ['chestnut', 'brown', 'darkbrown'] } },
};
const QI_BLUE = ['#1b47a4', '#1d4196', '#1a3f8e', '#21489c'], NAVY = { base: '#24325a', mid: '#33456e', plateC: '#4a5e8a' };
const PELTS = ['#6e5a46', '#5e5448', '#6a5a4c', '#76604a', '#5a4e44'], LEATHER = ['#4a3626', '#56402c', '#3e3024'];
const SKINS = [SKIN.light, SKIN.villager, SKIN.olive, SKIN.light, SKIN.villager];
const IRIS = ['#3a6a8a', '#4a3a1e', '#2e7a3a', '#5a4a2a', '#3a5a6a'], HAIRS = ['#2a1c14', '#3e2a1a', '#1e1814', '#4a3020', '#2e2016'];
const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

async function arm(f, item, { length = 1.0, hand = 'R' } = {}) {
  f.props.weapon = await createMinecraftSword(f['hand' + hand], item, { length, depth: /axe/.test(item) ? .09 : .06, hand, ...STEEL });
  f.props.tip = tipOf(f.props.weapon, length); if (!/axe/.test(item)) A.gripAtGuard?.(f.props.weapon); IF.wristFists?.(f); return f;
}
function board(f, plank = '#734827') {
  f.props.shield = createMinecraftShield(f.handL, { width: .62, height: .94, gripGap: .125, plankColor: plank }); f.props.shield.userData.face = .185;
  f.props.shield.traverse(o => { const m = o.material; if (m && !Array.isArray(m) && m.metalness > .3) { o.material = m.clone(); o.material.metalness = STEEL.metalness; o.material.roughness = Math.max(m.roughness, STEEL.roughness); } });
  return f;
}
/** A figure of the kit with the acting face (the horse and sword tests' withFace). */
function withFace(name, look, o) {
  FACE_STYLE.human = true;
  const fig = person({ name, nose: false, skin: look.skin, face: { iris: look.iris, hair: [look.hair[0], look.hair[1] * 2], beard: look.beard, split: true }, ...o });
  replacePaintedFace(fig, look, IF.paintedFace); fig.userData.skin = look.skin; fig.userData.look = look; return fig;
}
/** The hood's sides end behind the plane of the face, and their trim with them (the sword test's raider): a hooded face reads from the side. */
function trimHood(f) { const hood = f.props.hood; if (!hood) return; const hd = f.spec.head.size[2]; for (const m of hood.children) { if (m.name === 'hood side') { m.scale.z = .5; m.position.z += hd * .27; } else if (m.name === 'hood edge' && Math.abs(m.position.x) > .1) m.position.z += hd * .5; } }

/** A Qi soldier: blue cloth under navy steel; a helmet or his own hair; sword and the game's board (bow: an archer, no sword or board; rider: no board). */
export async function qiSoldier(name, seed, { bow = false, rider = false, template = false, sword = !bow } = {}) {
  const i = seed, skin = SKINS[i % 5], c = QI_BLUE[i % 4], look = { skin, iris: IRIS[i % 5], hair: [HAIRS[i % 5], 0], beard: i % 3 === 1 ? HAIRS[(i + 2) % 5] : undefined, browThick: .4 + .04 * (i % 3) };
  const o = { robe: c, skirt: false, tall: [1, .98, 1.03, .99, 1.02][i % 5], boot: '#241a14', hand: '#3a2a20',
    legs: M('#22263a', 4, 12, 'cloth', 40 + i), sleeve: M(c, 4, 12, 'cloth', 41 + i), front: M(c, 8, 12, 'cloth', 42 + i, g => g.r(.375, 0, .25, 1 / 12, skin)), side: M(c, 5, 12, 'cloth', 43 + i), back: M(c, 8, 12, 'cloth', 44 + i),
    extras: f => {
      if (i % 3 === 0 && !template) SF.helmet(f, { ...NAVY, glow: null, crest: i % 2 === 0, seed: 3 + i, brow: .1 }); else SF.hairShell(f, look.hair[0], { crown: .08, len: .3, seed: 5 + i });
      if (template && i % 2 === 0) SF.helmet(f, { ...NAVY, glow: null, crest: false, seed: 3 + i });
      SF.breastplate(f, { ...NAVY, glow: null, seed: 11 + i }); if (!bow) SF.pauldrons(f, { ...NAVY, glow: null, k: .85, seed: 5 + i });
      SF.cuffs(f, { kind: 'leather', colour: '#3a2a20', band: '#5a4634' }); SF.belt(f, { colour: '#2a1c14', buckle: '#c8a248' });
    } };
  const fig = template ? person({ name, skin, face: { iris: look.iris, brow: '#2a1a12', beard: look.beard }, ...o }) : withFace(name, look, o);
  SF.surfaceFigure(fig, { skin, ...(template ? { floor: false } : {}) });
  if (sword) await arm(fig, i % 4 === 3 ? 'stone_sword' : 'iron_sword', { length: 1.0 });
  if (!bow && !rider) board(fig, '#2c4a7a');
  if (bow && template) { fig.props.bow = makeBow({ side: 1 }); fig.props.bow.rotation.x = PI / 2; fig.handL.add(fig.props.bow); }
  return fig;
}
/** A mountain raider: hooded, brown and grey leather and fur; a sword (left-handed in the duels) and the game's board. */
export async function raider(name, seed, { rider = false, template = false, left = false, noBoard = false, item = null } = {}) {
  const i = seed, skin = [SKIN.pillager, SKIN.olive, SKIN.villager, '#a8845e', SKIN.light][i % 5], c = PELTS[i % 5], lc = LEATHER[i % 3];
  const look = { skin, iris: ['#5a2a1a', '#4a3a1e', '#6a3a22', '#3a2a1a'][i % 4], hair: ['#241c16', 0], beard: i % 4 === 2 ? undefined : '#241c16', browThick: .46 };
  const o = { robe: c, skirt: false, tall: [1.04, 1.0, 1.06, 1.02, .99][i % 5], boot: '#1e1612', hand: '#2a2018',
    legs: M('#2c2622', 4, 12, 'cloth', 50 + i), sleeve: M(lc, 4, 12, 'leather', 51 + i),
    front: M(c, 8, 12, 'leather', 52 + i, g => { g.r(.375, 0, .25, 1 / 12, skin); g.r(.1, .08, .12, .62, SF.tone('#1e1612', 1, 'leather')); }), side: M(c, 5, 12, 'leather', 53 + i), back: M(c, 8, 12, 'leather', 54 + i),
    extras: f => {
      SF.hood(f, ['#5e5448', '#6a5e52', '#4e463e'][i % 3], { edge: ['#8a8072', '#9a8e7e', '#7a7064'][i % 3] }); if (!template) trimHood(f);
      SF.cuffs(f, { kind: 'leather', colour: '#3a2a20', band: '#5a4634' }); SF.belt(f, { colour: '#1e1612', buckle: '#8a8e94' });
      if (i % 2 === 0) SF.pauldrons(f, { base: '#5a4634', mid: '#6e5640', plateC: '#7e6a54', glow: null, k: .8, seed: 7 + i });
    } };
  const fig = template ? person({ name, skin, face: { iris: look.iris, brow: '#1a1614', warpaint: '#1e2430', beard: look.beard }, ...o }) : withFace(name, look, o);
  SF.surfaceFigure(fig, { skin, ...(template ? { floor: false } : {}) });
  await arm(fig, item ?? (left ? 'golden_sword' : i % 3 === 1 ? 'iron_sword' : 'stone_sword'), { length: 1.0, hand: left ? 'L' : 'R' });
  if (!rider && !left && !noBoard) board(fig, ['#3a1e16', '#4a2a1a', '#2e2016'][i % 3]);
  return fig;
}
/** Duke Haldor: the series' own (brokenCastEp2.haldor: azure plate with gold trim, a circlet, a cape) with the acting face and the golden sword. */
export async function haldorFig() {
  FACE_STYLE.human = true;
  const look = { skin: SKIN.light, iris: '#2a7e56', hair: ['#4a2b16', 0], beard: '#4a2b16', browThick: .5 };
  const fig = haldor(); fig.name = 'HALDOR';
  if (fig.props.nose) { fig.props.nose.removeFromParent(); fig.props.nose = null; }
  replacePaintedFace(fig, look, IF.paintedFace); fig.userData.skin = look.skin; fig.userData.look = look;
  SF.surfaceFigure(fig, { skin: look.skin });
  if (fig.props.cape) fig.props.cape.userData.compact = false;
  await arm(fig, 'golden_sword', { length: 1.05 });
  return fig;
}
/** The raider chief: the series' mountain raider (brokenCastEp2.mountainRaider(7)) with the acting face, no board, an iron axe of 1.0 m. */
export async function chiefFig() {
  FACE_STYLE.human = true;
  const look = { skin: SKIN.pillager, iris: '#9c3222', hair: ['#241c16', 0], beard: '#241c16', browThick: .56 };
  const fig = mountainRaider(7); fig.name = 'CHIEF';
  if (fig.props.nose) { fig.props.nose.removeFromParent(); fig.props.nose = null; }
  for (const k of ['axe', 'shield']) if (fig.props[k]) { fig.props[k].removeFromParent(); fig.props[k] = null; }
  replacePaintedFace(fig, look, IF.paintedFace); fig.userData.skin = look.skin; fig.userData.look = look;
  SF.pauldrons(fig, { base: '#6e6458', mid: '#8a8072', plateC: '#9a9082', glow: null, k: 1, seed: 9 });
  SF.surfaceFigure(fig, { skin: look.skin });
  await arm(fig, 'iron_axe', { length: 1.0 });
  return fig;
}

const NAMES = {
  qi: ['QF1', 'QF2', 'QF3', 'QF4', 'QF5', 'QF6', 'QF7', 'QF8', 'QF9'], ar: ['AR1', 'AR2', 'AR3', 'AR4'], qr: ['QR1', 'QR2', 'QR3', 'QR4', 'QR5'], ha: ['HA1', 'HA2', 'HA3'],
  rf: Array.from({ length: 14 }, (_, k) => `RF${k + 1}`), rr: ['RR1', 'RR2', 'RR3'], dq: ['D1q', 'D2q', 'D3q', 'D4q', 'D5q'], dr: ['D1r', 'D2r', 'D3r', 'D4r', 'D5r'],
};
/** Every full figure of section 2.4, by its plan name; every full horse of section 2.5. */
export async function buildCast() {
  const F = {};
  F.HALDOR = await haldorFig();
  for (const [k, n] of NAMES.qi.entries()) F[n] = await qiSoldier(n, k < 4 ? 70 + k : 50 + k - 4);
  F.CAP = await qiSoldier('CAP', 41);
  for (const [k, n] of NAMES.ar.entries()) F[n] = await qiSoldier(n, 60 + k, { bow: true });
  F.QC = await qiSoldier('QC', 61, { rider: true });
  for (const [k, n] of NAMES.qr.entries()) F[n] = await qiSoldier(n, 20 + k, { rider: true });
  for (const [k, n] of NAMES.ha.entries()) F[n] = await qiSoldier(n, 80 + k, { rider: true, bow: true });
  F.CHIEF = await chiefFig();
  for (const [k, n] of NAMES.rf.entries()) F[n] = await raider(n, 30 + k);
  F.TURNER = await raider('TURNER', 5); F.BW = await raider('BW', 7);
  F.RC = await raider('RC', 2, { rider: true }); board(F.RC);
  for (const [k, n] of NAMES.rr.entries()) F[n] = await raider(n, 6 + k, { rider: true, item: 'iron_sword' });
  F.RV = await raider('RV', 9, { rider: true, item: 'iron_sword' });
  for (const [k, n] of NAMES.dq.entries()) F[n] = await qiSoldier(n, 90 + k);
  for (const [k, n] of NAMES.dr.entries()) F[n] = await raider(n, 90 + k, { left: true });
  const H = {
    HALDOR: R.createRideHorse({ name: 'horse HALDOR', size: HORSES.haldor.size, coat: HORSES.haldor.coat, marking: 0 }),
    QC: R.createRideHorse({ name: 'horse QC', size: HORSES.qc.size, coat: HORSES.qc.coat, marking: 0 }),
    RC: R.createRideHorse({ name: 'horse RC', size: HORSES.rc.size, coat: HORSES.rc.coat, marking: 0 }),
    RV: R.createRideHorse({ name: 'horse RV', size: HORSES.raider.size, coat: HORSES.raider.coat, marking: 0 }),
  };
  NAMES.qr.forEach((n, k) => { H[n] = R.createRideHorse({ name: 'horse ' + n, size: HORSES.hammer.size, coat: HORSES.hammer.coats[k % 4], marking: 0 }); });
  NAMES.ha.forEach((n, k) => { H[n] = R.createRideHorse({ name: 'horse ' + n, size: HORSES.chase.size, coat: HORSES.chase.coats[k], marking: 0 }); });
  NAMES.rr.forEach(n => { H[n] = R.createRideHorse({ name: 'horse ' + n, size: HORSES.raider.size, coat: HORSES.raider.coat, marking: 0 }); });
  for (const h of Object.values(H)) h.traverse(o => { if (o.isMesh && /rein|leather|stirrup|mane|ear|eye|nose|blaze|strap|band/.test(o.name)) o.castShadow = false; });
  return { F, H, NAMES };
}
/** The templates of the copies (the same kit figures with the painted face the crowds draw), surfaced for an army (floor: false). */
export async function buildTemplates() {
  const bladeAhead = f => { const w = f.props.weapon; if (!w) return; f.updateMatrixWorld(true);
    const inv = f.matrixWorld.clone().invert(), base = w.getWorldPosition(v(0, 0, 0)).applyMatrix4(inv), cur = w.localToWorld(v(0, .8, 0)).applyMatrix4(inv).sub(base).normalize();
    const qf = new T.Quaternion().setFromUnitVectors(cur, v(0, -.25, -1).normalize()), figQ = f.getWorldQuaternion(new T.Quaternion()), parQ = w.parent.getWorldQuaternion(new T.Quaternion());
    w.quaternion.premultiply(parQ.clone().invert().multiply(figQ.clone().multiply(qf).multiply(figQ.clone().invert())).multiply(parQ)); };
  const t = async p => { const f = await p; bladeAhead(f); return f; };
  return {
    qiFoot: [await t(qiSoldier('tQi0', 1, { template: true })), await t(qiSoldier('tQi1', 2, { template: true }))],
    qiArch: [await qiSoldier('tArch', 3, { template: true, bow: true })],
    qiRider: [await t(qiSoldier('tQiR', 4, { template: true, rider: true }))],
    rdFoot: [await t(raider('tRd0', 11, { template: true })), await t(raider('tRd1', 12, { template: true })), await t(raider('tRd2', 13, { template: true }))],
    rdRider: [await t(raider('tRdR', 14, { template: true, rider: true }))],
    horse: (coat, size) => () => gameHorse({ name: 'crowdHorse ' + coat + size, coat: R.HORSE_COATS.indexOf(coat), marking: 0, scale: size }),
  };
}
export { hash };
