// The cast of the Alliance Rush (film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY-alliance-rush.md section 2.4): the
// armies of The Age of Broken Blocks as the episodes' own cast files build them, dressed as the episodes dress them.
//   Chu (episode 1, the Bog-Benders: brokenCastGemini4.js bogBoatman; brokenDressGemini4.js dressFigure), led by the
//        witch of the magic-vfx test with her crook staff and two of its bone-masked shamans (reedfordCast.js chuWitch,
//        chuStaff, chuShaman)
//   Qi and Luvale (episode 2: broken-blocks/episode-2/cast.js haldor, qiSwordsman, qiArcher, qiCavalry, frontierCaptain,
//        luShield, luSwordsman, warhorse; dressEp2)
//   Jin (episode 1: brokenCastGemini4.js tusker, piglinBrute; the game's hoglin at 1.25, cineRide.createRideBeast)
// What this file changes, for the rules of a battle (film/README.md: only horse, bow, sword or axe with a shield): a
// bog boatman carries the game's iron sword and the game's shield in Chu's teal in place of his trident; every fighter's
// weapon is the game's item held under the guard as the sword-fight kit holds one (props.weapon, props.tip), a realm's
// shield the game's in the realm's colours at the kit's size; two of Chu's men and one piglin are left-handed (the
// sword-fight test's second fighter is: both blades on the lens's side). Faces are the episodes' (a designed acting face
// by the kit's name; the bog assassin's visor, the shamans' masks and the piglins' faces stay painted, as on the cast
// pages).
import * as T from 'three';
import * as IF from '../ironFigure.js';
import * as A from '../cineActing.js';
import * as R from '../cineRide.js';
import * as SF from '../cineFigureSurface.js';
import * as C from '../brokenCastGemini4.js';
import * as E from '../broken-blocks/episode-2/cast.js';
import { gameItems, dressFigure, tuskerAxeArm } from '../broken-blocks/episode-1/brokenDressGemini4.js';
import { createMinecraftSword, createMinecraftShield } from '../minecraftWeapons.js';
import { makeBow } from '../cineArchery.js';
import { HOG_SIZE, GALLOP } from './allianceRushPlan.js';

const v = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI;
const STEEL = { metalness: .26, roughness: .62 };
/** The realms' boards (episode 2's QI_SHIELD and LU_SHIELD; Chu's from its banner, teal with a white wave; a bog board dark). */
export const BOARDS = {
  qi: { plankColor: E.QI.azure, plankDark: E.QI.deep, trimColor: E.QI.gold, rimEdgeColor: '#8a6a1a' },
  lu: { plankColor: E.LU.teal, plankDark: E.LU.deep, trimColor: E.LU.white, rimEdgeColor: '#6a7a7a' },
  chu: { plankColor: '#1f5a62', plankDark: '#163f46', trimColor: '#d8e2e0', rimEdgeColor: '#3a4a4c' },
};
/** Does he carry a board (one that is shown)? */
export const hasBoard = f => !!f.props?.shield && !f.userData.noBoard;
export const HORSE = { size: GALLOP.size, coats: ['gray', 'chestnut', 'creamy'] };
const strip = (f, names) => { for (const k of names) if (f.props?.[k]) { f.props[k].removeFromParent(); f.props[k] = null; } };
/** The game's item in a fist, held under the guard, its point marked (the hammer-and-anvil cast's arm()). */
async function arm(f, item, { length = 1.0, hand = 'R' } = {}) {
  f.props.weapon = await createMinecraftSword(f['hand' + hand], item, { length, depth: /axe/.test(item) ? .09 : .06, hand, ...STEEL });
  const tip = new T.Object3D(); tip.position.y = length; f.props.weapon.add(tip); f.props.tip = tip;
  if (!/axe/.test(item)) A.gripAtGuard?.(f.props.weapon); IF.wristFists?.(f); f.userData.hand = hand; return f;
}
/** The game's shield in the left fist, in a realm's colours, at the sword-fight kit's size. */
function board(f, realm) {
  f.props.shield = createMinecraftShield(f.handL, { width: .62, height: .94, gripGap: .125, handleColor: '#3a2212', ...BOARDS[realm] }); f.props.shield.userData.face = .185;
  f.props.shield.traverse(o => { const m = o.material; if (m && !Array.isArray(m) && m.metalness > .3) { o.material = m.clone(); o.material.metalness = STEEL.metalness; o.material.roughness = Math.max(m.roughness, STEEL.roughness); } });
  return f;
}
const KIT_PROPS = ['sword', 'axe', 'trident', 'dagger', 'daggerL', 'daggerR', 'shield', 'bow', 'spear'];
/** A fighter: the episode's figure, dressed by its episode, then armed for a fight. o: { ep: 1 | 2, item, hand, board, length, template }. */
async function fighter(make, name, { ep = 2, item = 'iron_sword', hand = 'R', realm = null, length = 1.0, template = false } = {}) {
  const f = make(); strip(f, KIT_PROPS);
  if (template) SF.surfaceFigure(f, { skin: f.userData.kit?.skin, floor: false });
  else if (ep === 2) E.dressEp2(f); else dressFigure(f);
  f.userData.carryArms = false; f.userData.kitName = f.name; f.name = name;
  if (item) await arm(f, item, { length, hand });
  if (realm) board(f, realm);
  return f;
}
/** The blade of a template laid ahead and a little down, as a running copy carries it (the hammer-and-anvil cast's bladeAhead). */
function bladeAhead(f) {
  const w = f.props.weapon; if (!w) return f; f.updateMatrixWorld(true);
  const inv = f.matrixWorld.clone().invert(), base = w.getWorldPosition(v(0, 0, 0)).applyMatrix4(inv), cur = w.localToWorld(v(0, .8, 0)).applyMatrix4(inv).sub(base).normalize();
  const qf = new T.Quaternion().setFromUnitVectors(cur, v(0, -.25, -1).normalize()), figQ = f.getWorldQuaternion(new T.Quaternion()), parQ = w.parent.getWorldQuaternion(new T.Quaternion());
  w.quaternion.premultiply(parQ.clone().invert().multiply(figQ.clone().multiply(qf).multiply(figQ.clone().invert())).multiply(parQ)); return f;
}

/** Every full figure by its name in the plan, the horses, the hoglins. */
export async function buildCast() {
  const F = {}, H = {}, G = {};
  // ---- Chu
  const chu = (n, k, o = {}) => fighter(() => C.bogBoatman(k), n, { ep: 1, realm: o.hand === 'L' ? null : 'chu', ...o });
  F.C1 = await chu('C1', 0); F.C2 = await chu('C2', 1); F.C3 = await chu('C3', 2);
  F.CL1 = await chu('CL1', 3, { hand: 'L' }); F.CL2 = await chu('CL2', 4, { hand: 'L' });
  F.C6 = await chu('C6', 5); F.C7 = await chu('C7', 6); F.C8 = await chu('C8', 7); F.C9 = await chu('C9', 8);
  // ---- Qi
  F.HALDOR = await fighter(() => E.haldor({ armour: true }), 'HALDOR', { item: 'golden_sword', length: 1.05 });
  if (F.HALDOR.props.cape) F.HALDOR.props.cape.userData.compact = false;
  F.Q1 = await fighter(() => E.qiSwordsman(0), 'Q1', { realm: 'qi' }); F.Q2 = await fighter(() => E.qiSwordsman(1), 'Q2', { realm: 'qi' }); F.Q3 = await fighter(() => E.qiSwordsman(2), 'Q3', { realm: 'qi' });
  for (const k of [0, 1, 2]) { const f = await fighter(() => E.qiCavalry(k), 'QC' + (k + 1), {}); if (f.props.cape) f.props.cape.userData.compact = false; F['QC' + (k + 1)] = f; }
  F.CAP = await fighter(() => E.frontierCaptain(0), 'CAP', {});
  for (const k of [0, 1, 2, 3]) F['AR' + (k + 1)] = await fighter(() => E.qiArcher(k), 'AR' + (k + 1), { item: null });
  // ---- Luvale
  F.LU1 = await fighter(() => E.luShield(0), 'LU1', { realm: 'lu' }); F.LU2 = await fighter(() => E.luShield(1), 'LU2', { realm: 'lu' });
  F.LS1 = await fighter(() => E.luSwordsman(0), 'LS1', {});
  // (the sword-fight kit solves all its acts for a pair, the shield act too: its first fighter needs a board to solve with. A swordsman's is never shown.)
  board(F.LS1, 'lu'); F.LS1.props.shield.visible = false; F.LS1.userData.noBoard = true;
  // ---- Jin: Tusker-Khan as the cast page has him (the golden axe, the carry of his own), and three brutes
  F.TUSK = C.tusker(); await gameItems(F.TUSK); dressFigure(F.TUSK); F.TUSK.name = 'TUSK';
  F.PG1 = await fighter(() => C.piglinBrute(0), 'PG1', { ep: 1, item: 'golden_axe', hand: 'L' });
  F.PG2 = await fighter(() => C.piglinBrute(1), 'PG2', { ep: 1, item: 'golden_axe' }); F.PG3 = await fighter(() => C.piglinBrute(2), 'PG3', { ep: 1, item: 'golden_axe' });
  // ---- Chu's leaders, from episode 1's own cast (round 02; its cast index, "Chu · the Bog-Benders": Spymaster Vira, lord of Chu, a bog assassin, a bog archer).
  // Vira as on her cast page: her staff in her left hand. Her potion is left out (this battle has no magic: Chu has a dragon), and she holds the staff
  // higher on its shaft than the page's carry (0.80 m from its butt instead of 0.37), so that she can stand it on the ground beside her.
  F.WITCH = C.vira(); strip(F.WITCH, ['potion']); dressFigure(F.WITCH); F.WITCH.userData.kitName = F.WITCH.name; F.WITCH.name = 'WITCH';
  { const st = F.WITCH.props.staff; st.position.y -= .43; st.userData.grip = .37; }
  F.SH1 = C.bogAssassin(); await gameItems(F.SH1); dressFigure(F.SH1); F.SH1.userData.kitName = F.SH1.name; F.SH1.name = 'SH1';
  F.SH2 = C.bogArcher(0); await gameItems(F.SH2); dressFigure(F.SH2); F.SH2.userData.kitName = F.SH2.name; F.SH2.name = 'SH2';
  // ---- the horses (episode 2's warhorse: the game's horse at 1.68 in the game's golden horse armour) and the hoglins
  H.HALDOR = E.warhorse({ name: 'horse HALDOR', coat: 'white', size: HORSE.size });
  ['gray', 'chestnut', 'creamy'].forEach((coat, k) => { H['QC' + (k + 1)] = E.warhorse({ name: 'horse QC' + (k + 1), coat, size: HORSE.size }); });
  for (const h of Object.values(H)) h.traverse(o => { if (o.isMesh && /rein|leather|stirrup|mane|ear|eye|nose|blaze|strap|band/.test(o.name)) o.castShadow = false; });
  for (const k of [0, 1, 2, 3, 4]) G['HG' + k] = R.createRideBeast({ kind: 'hoglin', name: 'HG' + k, size: HOG_SIZE });
  await R.beastsReady();
  return { F, H, G };
}
/** Tusker-Khan's seat on his hoglin, as the cast page's (brokenCastIndexGemini4.js tuskerOnHoglin). */
export const TUSKER_RIDE = (raise = 0) => ({ hands: 'none', steady: .76, extra: { armL: [.36, -.27], elbowL: .73, ...tuskerAxeArm(raise) } });

/** The templates of the copies: the same kit figures with the kit's painted face (the copies draw it), surfaced for an army. */
export async function buildTemplates() {
  const t = async (make, o) => bladeAhead(await fighter(make, 'template', { template: true, ...o }));
  const arch = E.qiArcher(4); strip(arch, KIT_PROPS); SF.surfaceFigure(arch, { skin: arch.userData.kit?.skin, floor: false }); arch.props.bow = makeBow({ side: 1 }); arch.props.bow.rotation.x = PI / 2; arch.handL.add(arch.props.bow);
  return {
    qiFoot: [await t(() => E.qiSwordsman(4), { realm: 'qi' }), await t(() => E.qiSwordsman(5), { realm: 'qi' })],
    luFoot: [await t(() => E.luShield(2), { realm: 'lu' }), await t(() => E.luSwordsman(1), {})],
    jinFoot: [await t(() => C.piglinBrute(3), { ep: 1, item: 'golden_axe' }), await t(() => C.piglinBrute(4), { ep: 1, item: 'golden_axe' })],
    chuFoot: [await t(() => C.bogBoatman(9), { ep: 1, realm: 'chu' }), await t(() => C.bogBoatman(10), { ep: 1, realm: 'chu' }), await t(() => C.bogBoatman(11), { ep: 1, realm: 'chu' })],
    qiArch: [arch],
    qiRider: [await t(() => E.qiCavalry(3), {})],
    // (round 02: the copies' horses are episode 2's warhorse, the builder the heroes' horses come from, stood at rest: the same barding on every horse of Qi's)
    horse: (coat, size) => () => { const w = E.warhorse({ name: 'crowd warhorse ' + coat, coat, size }); w.pose(R.standState(size)); w.position.set(0, 0, 0); w.rotation.set(0, 0, 0);
      w.traverse(o => { if (/rein|stirrup/.test(o.name)) o.visible = false; }); w.props.tail = w.tail[0]; return w; },
    // (round 02: the fighters of the background pairs, allianceRushBackdrop.js: the copies' own builders, armed as the copies are, each the template of its crowd and the body its kit poses)
    puppets: { qi: await fighter(() => E.qiSwordsman(6), 'puppet qi', { template: true, realm: 'qi' }), lu: await fighter(() => E.luShield(3), 'puppet lu', { template: true, realm: 'lu' }),
      chu: await fighter(() => C.bogBoatman(13), 'puppet chu', { template: true, ep: 1, realm: 'chu' }) },
  };
}
