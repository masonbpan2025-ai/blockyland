// The battle of Westmarch's people (B-10, 2026-12-18, clip 9's builder F): the episode's cast under the names the fight-scenes test's code reads
// (westmarchBattle/fights.js). Each figure is made as the episode makes it (castIndex.js through common.js: its look, its acting face, its surfaces); what it holds in
// its hands is taken off (yanBattle/kit.js `emptyHands`), and the test's code arms it as the test does (the game's sword or axe under the guard, the board in the fist),
// so every solve of the test (the cuts, the boards, the axe's edge) holds. The gate guards are Westmarch's own (ochre and cream, `cast.js` realmGuard); the Horde is
// the Dire Horde's raider (`cast.js` direRaider: wolf hood, fur, leather).
import * as T from 'three';
import * as IF from '../../../../ironFigure.js';
import * as A from '../../../../cineActing.js';
import * as M from '../../../../cineMelee.js';
import { createMinecraftSword, createMinecraftShield } from '../../../../minecraftWeapons.js';
import * as E3 from '../../cast.js';
import { CAST, buildEntry } from '../../castIndex.js';
import * as K from '../common.js';
import { emptyHands } from '../yanBattle/kit.js';
export { emptyHands };

/** The guards' boards (Westmarch: ochre planks, cream trim) and the Horde's (dark planks, iron rim: as clip 2's raider carries). */
export const GUARD_BOARD = { plankColor: '#b88a30', plankDark: '#7a5418', trimColor: '#efe2c0', rimEdgeColor: '#5a3a10', handleColor: '#3a2212' };
export const HORDE_BOARD = { plankColor: '#3a2a22', plankDark: '#241812', trimColor: '#9a9aa2', rimEdgeColor: '#4a4a52', handleColor: '#3a2212' };

/** A cast entry with its own maker (a seeded copy: its own face), built as the cast page builds it. */
export async function made(id, make, name) {
  const entry = { ...CAST.find(e => e.id === id), make };
  const { figure } = await buildEntry(entry);
  if (name) figure.name = name;
  return figure;
}
export const guard = (k, name) => made('westmarchGuard0', () => E3.realmGuard('westmarch', k), name).then(emptyHands);
export const raider = (k, name) => made('direRaider0', () => E3.direRaider(k * 2), name).then(emptyHands);         // (even k: the axe-bearer's cut)
export const torchman = (k, name) => made('direRaider1', () => E3.direRaider(1 + k * 2), name);               // (odd k: his torch in the right fist, as the cast page has him)
export const villager = (k, name) => made('westmarchVillager0', () => E3.westmarchVillager(k), name);
export const child = (k, name) => made('westmarchChild0', () => E3.westmarchChild(k), name);
export const elderFig = name => K.makeFigure('westmarchElder', { name });

const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
/** The test's arming (fightScenesFilm.js `arm`): the game's item in the fist, a sword under its guard, an axe on its haft with its edge marked. */
export async function arm(f, hand, item, length) {
  f.props.weapon = await createMinecraftSword(f['hand' + hand], item, { length, depth: .06 });
  f.props.tip = tipOf(f.props.weapon, length);
  if (item.endsWith('_axe')) M.markAxe(f, length); else A.gripAtGuard?.(f.props.weapon);
  IF.wristFists?.(f);
  return f;
}
export const board = (f, o = {}) => { f.props.shield = createMinecraftShield(f.handL, { width: .62, height: .94, gripGap: .125, ...o }); return f.props.shield; };
