// The cast of The Hammer and Anvil: Qi's soldiers, riders and archers, the mountain raiders and their chief, the Duke,
// and the horses of the one table (the plan's section 2.4 and 2.5). Every figure the lens reads is a full cast figure of
// the series' own designs (reedfordCast.js), surfaced, with its metals tamed, a sword held under its guard, and the
// acting face of film/guides/FACIAL_ACTING.md. The copies are cineArmy.createModelArmy from templates of the same dress.
import * as T from 'three';
import { CAST_KIT, FACE_STYLE } from '../../../brokenCastGemini4.js';
import * as IF from '../../../ironFigure.js';
import * as SF from '../../../cineFigureSurface.js';
import { replacePaintedFace } from '../../../cineFaceAct.js';
import * as RC from '../../../reedfordCast.js';
import * as R from '../../../cineRide.js';
import { createMinecraftSword, createMinecraftShield } from '../../../minecraftWeapons.js';
import { createModelArmy } from '../../../cineArmy.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { gameHorse } from '../../../cineHorse.js';
import * as A from '../../../cineActing.js';

const { SKIN } = CAST_KIT;
const PI = Math.PI, v = (x, y, z) => new T.Vector3(x, y, z);

/** The acting looks of the figures a lens can read (a clean skin, an iris, hair, a beard). */
export const LOOKS = {
  haldor: { skin: '#c49068', iris: '#2a4a6a', hair: ['#2a1c14', 0], beard: '#2a1c14', browThick: .42 },
  qi1: { skin: '#b98058', iris: '#2f6a3a', hair: ['#3e2414', 0], beard: '#3e2414', browThick: .42 },
  qi2: { skin: '#a8744e', iris: '#3a5a2a', hair: ['#241a14', 0], beard: '#241a14', browThick: .46 },
  qi3: { skin: '#c89468', iris: '#4a3a1e', hair: ['#1e1814', 0], browThick: .38 },
  qi4: { skin: '#b07a52', iris: '#5a4a2a', hair: ['#2a1c14', 0], beard: '#2a1c14', browThick: .44 },
  raider1: { skin: '#a8845e', iris: '#5a2a1a', hair: ['#241c16', 0], beard: '#241c16', browThick: .46 },
  raider2: { skin: '#9a7a56', iris: '#3a2a1a', hair: ['#1a1410', 0], beard: '#1a1410', browThick: .5 },
  raider3: { skin: '#b08c66', iris: '#4a3a1e', hair: ['#3a2a1c', 0], beard: '#3a2a1c', browThick: .4 },
  raider4: { skin: '#987252', iris: '#5a3a1a', hair: ['#2a1e16', 0], browThick: .44 },
  chief: { skin: '#a8845e', iris: '#5a2a1a', hair: ['#241c16', 0], beard: '#241c16', browThick: .52 },
  archer1: { skin: '#b98058', iris: '#3a6a8a', hair: ['#2a1c14', 0], browThick: .4 },
  archer2: { skin: '#a8744e', iris: '#4a3a1e', hair: ['#3e2a1a', 0], beard: '#3e2a1a', browThick: .44 },
};

const strip = (f, ...keys) => { for (const k of keys) { const p = f.props?.[k]; if (p) { p.removeFromParent(); f.props[k] = null; } } };
const hair = (f, colour, seed = 5) => SF.hairShell(f, colour, { crown: .08, len: .3, seed });
const face = (f, look) => { replacePaintedFace(f, look, IF.paintedFace); f.userData.skin = look.skin; return f; };

/** The steel is duller than createMinecraftSword's default: at the low sun it mirrored as a white bar with a halo of bloom. */
const STEEL = { metalness: .26, roughness: .62 };
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
const tame = root => root.traverse(o => { const m = o.material; if (m && !Array.isArray(m) && m.metalness > .3) { o.material = m.clone(); o.material.metalness = STEEL.metalness; o.material.roughness = Math.max(m.roughness, STEEL.roughness); } });

export async function arm(f, hand, item = 'iron_sword', length = 1.0) {
  const prop = await createMinecraftSword(f['hand' + hand], item, { length, depth: .06, hand, ...STEEL });
  f.props.weapon = prop; f.props[/axe/.test(item) ? 'axe' : 'sword'] = prop; f.props.tip = tipOf(prop, length);
  A.gripAtGuard?.(prop); IF.wristFists?.(f); tame(prop); return prop;
}
export function board(f, plank = '#7a4a28') { f.props.shield = createMinecraftShield(f.handL, { width: .62, height: .94, gripGap: .125, plankColor: plank }); f.props.shield.userData.face = .185; return f.props.shield; }

function qiBase(seed, look, { bare = true } = {}) {
  FACE_STYLE.human = true;
  const f = RC.allianceSoldier(seed, 'qi');
  if (bare) { strip(f, 'helmet', 'hood'); hair(f, look.hair[0], 5 + seed); face(f, look); }
  f.userData.side = 'qi'; f.name = f.name; return f;
}
function raiderBase(seed, look, { bare = true } = {}) {
  const f = RC.bogWarrior(seed, { weapon: 'sword' });
  if (bare) { strip(f, 'helmet', 'hood'); hair(f, look.hair[0], 7 + seed); face(f, look); }
  f.userData.side = 'raider'; return f;
}
function archerBase(seed, look) {
  const f = RC.allianceArcher(seed);
  strip(f, 'hood', 'helmet'); hair(f, look.hair[0], 9 + seed); face(f, look); f.userData.side = 'qi'; return f;
}
function riderBase(seed, look) {
  const f = RC.allianceRider(seed);
  strip(f, 'helmet', 'hood'); hair(f, look.hair[0], 11 + seed); face(f, look); f.userData.side = 'qi'; return f;
}

/** The Duke: Qi's navy under gold, the circlet, the golden sword; on his white horse through the whole film. */
export function haldorFig() {
  const f = RC.galen(); f.name = 'HALDOR';
  f.userData.side = 'qi'; f.userData.hero = true; f.userData.skin = LOOKS.haldor.skin; return f;
}
/** The raider chief: a head taller than his men, fur on his shoulders, an iron axe. */
export function chiefFig() {
  const f = RC.tusker(); f.name = 'CHIEF'; f.userData.side = 'raider'; f.userData.hero = true;
  SF.pauldrons(f, { base: '#4a3a28', mid: '#6e5a46', plateC: '#8a7458', glow: null, k: 1.35, seed: 71 });
  f.userData.skin = LOOKS.chief.skin; return f;
}

export const HORSE_SPEC = {
  HALDOR: { size: 1.65, coat: 'white' }, QC: { size: 1.42, coat: 'gray' },
  QR1: { size: 1.42, coat: 'gray' }, QR2: { size: 1.42, coat: 'chestnut' }, QR3: { size: 1.42, coat: 'creamy' }, QR4: { size: 1.42, coat: 'chestnut' }, QR5: { size: 1.42, coat: 'gray' },
  HA1: { size: 1.42, coat: 'creamy' }, HA2: { size: 1.42, coat: 'gray' }, HA3: { size: 1.42, coat: 'chestnut' },
  RC: { size: 1.22, coat: 'chestnut' }, RR1: { size: 1.22, coat: 'chestnut' }, RR2: { size: 1.22, coat: 'chestnut' }, RR3: { size: 1.22, coat: 'chestnut' }, RV: { size: 1.22, coat: 'chestnut' },
};

/**
 * Build every full figure and horse. The few (the plan's 2.4) are named as the plan names them. Returns { figs, horses }
 * with the figures not yet added to a scene (the film adds them through createDirector).
 */
export async function buildCast() {
  const figs = {}, horses = {};
  const add = (name, fig) => { fig.name = name; figs[name] = fig; return fig; };
  const horseFor = (name, owner) => { const s = HORSE_SPEC[owner] ?? HORSE_SPEC[name]; const h = R.createRideHorse({ name: 'horse ' + name, size: s.size, coat: s.coat, marking: 0 }); h.userData.size = s.size; horses[name] = h; return h; };

  add('HALDOR', haldorFig()); add('CHIEF', chiefFig());
  for (let k = 0; k < 4; k++) add(`QF${k + 1}`, qiBase(70 + k, [LOOKS.qi1, LOOKS.qi2, LOOKS.qi3, LOOKS.qi4][k]));
  for (let k = 0; k < 5; k++) add(`QF${k + 5}`, qiBase(50 + k, [LOOKS.qi2, LOOKS.qi4, LOOKS.qi1, LOOKS.qi3, LOOKS.qi2][k]));
  add('CAP', qiBase(41, LOOKS.qi1));
  for (let k = 0; k < 4; k++) add(`AR${k + 1}`, archerBase(30 + k, [LOOKS.archer1, LOOKS.archer2, LOOKS.qi2, LOOKS.archer1][k]));
  add('QC', riderBase(61, LOOKS.qi1));
  for (let k = 0; k < 5; k++) add(`QR${k + 1}`, riderBase(20 + k, [LOOKS.qi2, LOOKS.qi4, LOOKS.qi1, LOOKS.qi3, LOOKS.qi2][k]));
  for (let k = 0; k < 3; k++) add(`HA${k + 1}`, riderBase(40 + k, [LOOKS.qi4, LOOKS.qi1, LOOKS.qi2][k]));
  for (let k = 0; k < 5; k++) { add(`D${k + 1}q`, qiBase(80 + k, [LOOKS.qi1, LOOKS.qi2, LOOKS.qi4, LOOKS.qi3, LOOKS.qi1][k])); add(`D${k + 1}r`, raiderBase(90 + k, [LOOKS.raider1, LOOKS.raider2, LOOKS.raider3, LOOKS.raider4, LOOKS.raider1][k])); }
  for (let k = 0; k < 4; k++) add(`RF${k + 1}`, raiderBase(30 + k, [LOOKS.raider1, LOOKS.raider2, LOOKS.raider3, LOOKS.raider4][k]));
  for (let k = 0; k < 5; k++) add(`RF${k + 5}`, raiderBase(34 + k, [LOOKS.raider2, LOOKS.raider1, LOOKS.raider4, LOOKS.raider3, LOOKS.raider2][k]));
  for (let k = 0; k < 5; k++) add(`RF${k + 10}`, raiderBase(39 + k, [LOOKS.raider3, LOOKS.raider1, LOOKS.raider4, LOOKS.raider2, LOOKS.raider3][k]));
  add('TURNER', raiderBase(5, LOOKS.raider1)); add('BW', raiderBase(7, LOOKS.raider2));
  add('RC', raiderBase(2, LOOKS.raider1));
  for (let k = 0; k < 3; k++) add(`RR${k + 1}`, raiderBase(6 + k, [LOOKS.raider2, LOOKS.raider3, LOOKS.raider1][k]));
  add('RV', raiderBase(9, LOOKS.raider4));

  // ---- what each holds (the plan's table)
  const jobs = [];
  for (const n of ['QF1', 'QF2', 'QF3', 'QF4', 'QF5', 'QF6', 'QF7', 'QF8', 'QF9', 'CAP']) jobs.push(arm(figs[n], 'R', 'iron_sword', 1.0).then(() => board(figs[n])));
  for (const n of ['QC', 'QR1', 'QR2', 'QR3', 'QR4', 'QR5']) jobs.push(arm(figs[n], 'R', 'iron_sword', 1.05));
  for (const n of ['D1q', 'D2q', 'D3q', 'D4q', 'D5q']) jobs.push(arm(figs[n], 'R', 'iron_sword', 1.05).then(() => board(figs[n])));
  for (const n of ['RF1', 'RF2', 'RF3', 'RF4', 'RF5', 'RF6', 'RF7', 'RF8', 'RF9', 'RF10', 'RF11', 'RF12', 'RF13', 'RF14', 'TURNER', 'BW']) jobs.push(arm(figs[n], 'R', 'stone_sword', 1.0).then(() => board(figs[n], '#7a4a28')));
  for (const n of ['D1r', 'D2r', 'D3r', 'D4r', 'D5r']) jobs.push(arm(figs[n], 'L', 'iron_sword', 1.05));
  for (const n of ['RC', 'RR1', 'RR2', 'RR3', 'RV']) jobs.push(arm(figs[n], 'R', 'iron_sword', 1.05));
  jobs.push(arm(figs.HALDOR, 'R', 'golden_sword', 1.05));
  jobs.push(arm(figs.CHIEF, 'R', 'iron_axe', 1.0));
  jobs.push(board(figs.RC));
  await Promise.all(jobs);
  for (const f of Object.values(figs)) { tame(f); f.traverse?.(o => { if (o.isMesh) o.castShadow = true; }); }

  // ---- the horses (one table)
  for (const n of ['HALDOR', 'QC', 'QR1', 'QR2', 'QR3', 'QR4', 'QR5', 'HA1', 'HA2', 'HA3', 'RC', 'RR1', 'RR2', 'RR3', 'RV']) horses[n] = horseFor(n, n);
  return { figs, horses };
}

/** Crowd templates of the same dress (not added to a scene: createModelArmy copies them). */
function bladeAhead(f) {
  const w = f.props.weapon; if (!w) return; f.updateMatrixWorld(true);
  const inv = f.matrixWorld.clone().invert(), base = w.getWorldPosition(v(0, 0, 0)).applyMatrix4(inv), cur = w.localToWorld(v(0, .8, 0)).applyMatrix4(inv).sub(base).normalize();
  const qf = new T.Quaternion().setFromUnitVectors(cur, v(0, -.25, -1).normalize()), figQ = f.getWorldQuaternion(new T.Quaternion()), parQ = w.parent.getWorldQuaternion(new T.Quaternion());
  w.quaternion.premultiply(parQ.clone().invert().multiply(figQ.clone().multiply(qf).multiply(figQ.clone().invert())).multiply(parQ));
}
async function template(make, item, shield, bow) {
  const f = make();
  if (item) { await arm(f, 'R', item, 1.0); bladeAhead(f); }
  if (shield) board(f, shield === true ? '#7a4a28' : shield);
  if (bow) { const { makeBow } = await import('../../../cineArchery.js'); f.props.bow = makeBow({ side: 1 }); f.props.bow.rotation.x = PI / 2; f.handL.add(f.props.bow); }
  return f;
}
/** The five armies of copies: Qi's foot, archers and horse, the raiders' foot and horse. */
export async function buildCrowds(scene) {
  const T_QI = [await template(() => { FACE_STYLE.human = true; return RC.allianceSoldier(20, 'qi', { floor: false }); }, 'iron_sword', true), await template(() => { FACE_STYLE.human = true; return RC.allianceSoldier(23, 'qi', { floor: false }); }, 'iron_sword', false)];
  const T_RD = [await template(() => RC.bogWarrior(20, { weapon: 'axe', floor: false }), 'iron_axe', '#5a3a24'), await template(() => RC.bogWarrior(22, { weapon: 'sword', floor: false }), 'iron_sword', '#5a3a24')];
  const T_ARCH = [await template(() => RC.allianceArcher(20, { floor: false }), null, false, true)];
  const T_QCAV = [await template(() => RC.allianceRider(20, { floor: false }), 'iron_sword')];
  const T_RCAV = [await template(() => { const f = RC.bogWarrior(24, { weapon: 'sword', floor: false }); f.userData.side = 'raider'; return f; }, 'iron_sword')];
  const COATS = ['white', 'creamy', 'chestnut', 'brown', 'black', 'gray', 'darkbrown'];
  const army = (name, figures, n, o = {}) => { const r = SF.createSurfacedArmy(scene, createModelArmy, { n, figures: figures.map(t => () => t), faceSets: EXPRESSIONS, expressions: [], ...o }); r.name = name; return r; };
  const crowds = {
    qi: army("Qi's foot", T_QI, 180, { weapon: 'sword' }),
    arch: army("Qi's archers", T_ARCH, 32, { weapon: 'bow' }),
    qcav: army("Qi's horse", T_QCAV, 24, { kind: 'horse', weapon: 'sword', horses: ['gray', 'chestnut', 'creamy'].map(c => () => gameHorse({ name: 'crowdHorse ' + c, coat: COATS.indexOf(c), marking: 0, scale: 1.42 })) }),
    rd: army("the raiders' foot", T_RD, 216, { weapon: 'axe' }),
    rcav: army("the raiders' horse", T_RCAV, 20, { kind: 'horse', weapon: 'sword', horses: ['chestnut', 'brown'].map(c => () => gameHorse({ name: 'crowdHorse ' + c, coat: COATS.indexOf(c), marking: 0, scale: 1.22 })) }),
  };
  const meshes = Object.fromEntries(Object.entries(crowds).map(([k, r]) => [k, r.meshes]));
  return { crowds, meshes };
}
