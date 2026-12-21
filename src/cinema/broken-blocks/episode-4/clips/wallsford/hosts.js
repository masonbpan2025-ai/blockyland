// The Battle of Wallsford (clips 27-32), its hosts as instanced copies of the cast page's figures (castIndex.js: each kind as its card builds and arms it),
// drawn by cineArmy.createModelArmy through cineFigureSurface.createSurfacedArmy as the alliance-rush test draws its armies (allianceRushCrowds.js), each copy
// keeping one template and one face by his own id. Jin: its axemen (`jinAxeman0`), archers (`jinArcher0`, the archery kit's bow), riders (`jinRider0` on
// Jin's warhorse) and piglins (`piglinBrute0`, the golden axe); Chu: its swordsmen (`chuSwordsman0`), riders (`chuRider0` on a dark bay: the episode keeps
// no black horses) and its allies, Chalkmere's and Cinderfen's foot and riders (`chalkmereRider0`, `cinderfenRider0`: their riders' figures on foot for the
// foot, on grey, cream and chestnut horses for the riders). Entries come in the place's own coordinates with their y set (battle.js lists()).
import * as SF from '../../../../cineFigureSurface.js';
import * as R from '../../../../cineRide.js';
import * as C from '../../../../brokenCastGemini4.js';
import { createModelArmy } from '../../../../cineArmy.js';
import { EXPRESSIONS } from '../../../../claudeFace.js';
import { makeBow } from '../../../../cineArchery.js';
import * as E2 from '../../../episode-2/cast.js';
import { CAST, buildEntry } from '../../castIndex.js';
import { OX, OZ } from './field.js';

const KIT_PROPS = ['sword', 'axe', 'trident', 'dagger', 'daggerL', 'daggerR', 'shield', 'bow', 'spear', 'potion', 'quiver', 'arrows'];
const strip = (f, names) => { for (const k of names) { const p = f.props?.[k]; if (p) { p.parent?.remove(p); delete f.props[k]; } } return f; };
const card = id => CAST.find(e => e.id === id);
/** A template of a host: the card's figure, surfaced for an army (the copies draw its painted face). */
function template(f) { SF.surfaceFigure(f, { skin: f.userData.kit?.skin, floor: false }); f.userData.carryArms = false; f.userData.kitName = f.name; f.name = 'template'; f.visible = false; return f; }
const built = async (id, make = null) => template((await buildEntry(make ? { ...card(id), make } : card(id))).figure);
/** A horse of the copies: the game's horse at rest (cineRide), its reins and stirrups hidden (the copies' riders have no hands on them). */
const horseOf = (coat, size, armour = false) => () => { const w = R.createRideHorse({ name: 'crowd horse ' + coat, coat, size, armour }); w.pose(R.standState(size)); w.position.set(0, 0, 0); w.rotation.set(0, 0, 0);
  w.traverse(o => { if (/rein|stirrup/.test(o.name)) o.visible = false; }); if (w.tail) { w.props = w.props ?? {}; w.props.tail = w.tail[0]; } return w; };
export const HORSE_SIZE = 1.6;

/** The templates: two or three of each kind, each his own face. */
export async function buildTemplates() {
  E2.setShieldGripGap(.17);   // (castIndex.js: the realms' shields stand .17 from the fist from episode 3 on)
  const chuFoot = [], jinFoot = [];
  for (const k of [9, 10, 11]) chuFoot.push(await built('chuSwordsman0', () => strip(C.bogBoatman(k), KIT_PROPS)));
  for (const k of [0, 1]) jinFoot.push(await built('jinAxeman0', () => C.jinWarden(k)));
  const arch = []; for (const k of [2, 3]) { const f = strip(C.jinWarden(k), KIT_PROPS); SF.surfaceFigure(f, { skin: f.userData.kit?.skin, floor: false }); f.props.bow = makeBow({ side: 1 }); f.props.bow.rotation.x = Math.PI / 2; f.handL.add(f.props.bow); f.userData.carryArms = false; f.userData.kitName = f.name; f.name = 'template'; f.visible = false; arch.push(f); }
  const pigs = [await built('piglinBrute0'), await built('piglinBrute0', () => C.piglinBrute(4))];
  const allyFoot = [await built('chalkmereRider0'), await built('cinderfenRider0')];
  const jinRider = [await built('jinRider0')], chuRider = [await built('chuRider0')], allyRider = [await built('chalkmereRider0'), await built('cinderfenRider0')];
  return { chuFoot, jinFoot, arch, pigs, allyFoot, jinRider, chuRider, allyRider };
}

/** The crowds and how many each can draw. */
export const CROWD_N = { jinFoot: 160, jinArch: 40, pigs: 32, chuFoot: 400, allyFoot: 52, jinRider: 32, chuRider: 12, allyRider: 18 };
/**
 * The copies. createHosts(scene, TPL) -> { C, draw({ jinFoot: [...], ... }), hideAll() }. An entry is a copy's pose (cineArmyBattle.copyPose's keys, and a
 * rider's phase, stride and gallop) in the place's own coordinates, its y set; draw puts it in the world.
 */
export function createHosts(scene, TPL, n = CROWD_N) {
  const army = (name, templates, count, o = {}) => { const r = SF.createSurfacedArmy(scene, createModelArmy, { n: count, figures: templates.map(t => () => t), faceSets: EXPRESSIONS, expressions: ['grim', 'angry', 'shock', 'pain'], ...o }); r.name = name; return r; };
  const C_ = {
    jinFoot: army('Jin axemen', TPL.jinFoot, n.jinFoot, { weapon: 'axe' }),
    jinArch: army('Jin archers', TPL.arch, n.jinArch, { weapon: 'bow' }),
    pigs: army('Jin piglins', TPL.pigs, n.pigs, { weapon: 'axe' }),
    chuFoot: army('Chu foot', TPL.chuFoot, n.chuFoot, { weapon: 'sword' }),
    allyFoot: army('Chalkmere and Cinderfen foot', TPL.allyFoot, n.allyFoot, { weapon: 'sword' }),
    jinRider: army('Jin riders', TPL.jinRider, n.jinRider, { kind: 'horse', weapon: 'sword', horses: ['darkbrown', 'chestnut'].map(c => horseOf(c, HORSE_SIZE, true)) }),
    chuRider: army('Chu riders', TPL.chuRider, n.chuRider, { kind: 'horse', weapon: 'sword', horses: [horseOf('darkbrown', HORSE_SIZE)] }),
    allyRider: army('Chalkmere and Cinderfen riders', TPL.allyRider, n.allyRider, { kind: 'horse', weapon: 'sword', horses: ['gray', 'creamy', 'chestnut'].map(c => horseOf(c, HORSE_SIZE)) }),
  };
  let shown = {};
  function draw(lists) {
    shown = {};
    for (const [k, c] of Object.entries(C_)) {
      const list = (lists[k] ?? []).map(e => ({ ...e, x: e.x + OX, z: e.z + OZ }));
      shown[k] = list;
      if (!list.length) { c.army.hide(); for (const m of c.meshes) m.visible = false; continue; }
      c.army.draw(list); for (const m of c.meshes) m.visible = true;
    }
  }
  function hideAll() { for (const c of Object.values(C_)) { c.army.hide(); for (const m of c.meshes) m.visible = false; } shown = {}; }
  return { C: C_, draw, hideAll, shown: () => shown };
}
