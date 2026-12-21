// The battle of the Redwater (clips 3-6), its two hosts as instanced copies: Sorrel's foot (`sorrelSoldier0`'s kind) and Chu's (`chuSwordsman0`'s), copies of
// the cast page's figures (castIndex.js: episode 2's Sorrel soldier with his sword and Sorrel's board; episode 1's bog boatman re-armed as episode 3 arms him,
// the game's iron sword and Chu's teal board), each copy keeping one template and one face by his own id (cineFigureSurface templateOf: `key`), drawn by
// cineArmy.createModelArmy through cineFigureSurface.createSurfacedArmy as the alliance-rush test draws its armies; and the white water round every man
// who wades (clips/INVENTIONS.md I-1).
//
// What changed from the alliance-rush test's crowds (allianceRushCrowds.js createCrowds; allianceRushCast.js fighter, buildTemplates): two armies, not six
// (no Qi, Luvale, Jin, archers or riders, and no beasts); the templates are this episode's cast kinds with the cast page's own arms (the test strips them and
// arms every figure for its fights: here the copies hold what the cast page holds); each entry comes in the place's own coordinates and is put in the world
// here, on the ground the caller gives (the river's bed, the banks), not on the test's terrace.
import * as T from 'three';
import * as SF from '../../../../cineFigureSurface.js';
import * as C from '../../../../brokenCastGemini4.js';
import { createModelArmy } from '../../../../cineArmy.js';
import { EXPRESSIONS } from '../../../../claudeFace.js';
import { createMinecraftSword } from '../../../../minecraftWeapons.js';
import * as E2 from '../../../episode-2/cast.js';
import * as E3 from '../../../episode-3/cast.js';
import { gameItems } from '../../../episode-1/brokenDressGemini4.js';
import { OX, OZ, SURFACE } from './field.js';

const KIT_PROPS = ['sword', 'axe', 'trident', 'dagger', 'daggerL', 'daggerR', 'shield', 'bow', 'spear', 'potion'];
const strip = (f, names) => { for (const k of names) { const p = f.props?.[k]; if (p) { p.parent?.remove(p); delete f.props[k]; } } return f; };
/** A template of a host: the cast's kind of figure, surfaced for an army (the copies draw its painted face, as the test's templates do). */
function template(f) { SF.surfaceFigure(f, { skin: f.userData.kit?.skin, floor: false }); f.userData.carryArms = false; f.userData.kitName = f.name; f.name = 'template'; f.visible = false; return f; }
/** Chu's swordsman as episode 3's cast page arms him (castIndex.js chuSwordsman0: the game's iron sword in the right fist, Chu's teal board on the left). */
async function chuSwordsman(k) {
  const f = strip(C.bogBoatman(k), KIT_PROPS);
  const w = await createMinecraftSword(f.handR, 'iron_sword', { length: 1, depth: .06, hand: 'R', metalness: .26, roughness: .62 }); w.userData.gameItem = 'iron_sword'; f.props.sword = w;
  E2.realmShield(f, E3.CHU_BOARD); return f;
}
/** The templates: three of each host, each his own face (the cast's kinds by index: bog boatmen 9-11 as the test's, Sorrel soldiers 1-3). */
export async function buildTemplates() {
  E2.setShieldGripGap(.17);   // (castIndex.js: the realms' shields stand .17 from the fist from episode 3 on)
  const chuFoot = [], sorFoot = [];
  for (const k of [9, 10, 11]) chuFoot.push(template(await chuSwordsman(k)));
  for (const k of [1, 2, 3]) { const f = E2.sorrelSoldier(k); await gameItems(f); sorFoot.push(template(f)); }   // (the game's sword, as castIndex.js arms sorrelSoldier0: 2026-12-18, the critics)
  return { chuFoot, sorFoot };
}
/**
 * The copies. createHosts(scene, TPL) -> { C, draw({ sorFoot: [...], chuFoot: [...] }), hideAll() }. An entry is a copy's pose as cineArmyBattle.copyPose
 * gives it ({ x, z, y, yaw, phase, stride, key, ... }) in the place's own coordinates; draw puts it in the world.
 */
export function createHosts(scene, TPL, { chu = 232, sorrel = 80 } = {}) {
  const army = (name, templates, n, o = {}) => { const r = SF.createSurfacedArmy(scene, createModelArmy, { n, figures: templates.map(t => () => t), faceSets: EXPRESSIONS, expressions: ['shock', 'angry', 'grim', 'pain'], ...o }); r.name = name; return r; };
  const C_ = { sorFoot: army('Sorrel foot', TPL.sorFoot, sorrel, { weapon: 'sword' }), chuFoot: army('Chu foot', TPL.chuFoot, chu, { weapon: 'sword' }) };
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

/**
 * The white water round every man who wades (clips/INVENTIONS.md I-1, STORY.md I.2: "The water breaks white round every man"): a flat ring of foam on
 * the surface at his waist, pushed out ahead of him and trailing a little behind as he goes, swelling and easing with his steps. One instanced mesh.
 * createWakes(scene, { max }) -> { update(list) } with list: [{ x, z, yaw, phase, speed }] (the place's own coordinates) of the men in the water.
 */
export function createWakes(scene, { max = 260 } = {}) {
  const ring = new T.RingGeometry(.24, .46, 20, 1); ring.rotateX(-Math.PI / 2);
  const mat = new T.MeshBasicMaterial({ color: 0xe8eef0, transparent: true, opacity: .34, depthWrite: false, side: T.DoubleSide });
  const mesh = new T.InstancedMesh(ring, mat, max); mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = false; mesh.renderOrder = 2; mesh.name = 'wakes (I-1)'; scene.add(mesh);
  const M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
  function update(list) {
    let n = 0;
    for (const w of list) {
      if (n >= max) break;
      const k = .5 + .5 * Math.sin(w.phase ?? 0), go = Math.min(1, (w.speed ?? 0) / .6), fx = -Math.sin(w.yaw), fz = -Math.cos(w.yaw);
      P.set(w.x + OX + fx * .06 * go, SURFACE + .015, w.z + OZ + fz * .06 * go); Q.setFromAxisAngle(UP, w.yaw); S.set(1 + .06 * k, 1, 1 + .22 * go + .08 * k);
      M.compose(P, Q, S); mesh.setMatrixAt(n++, M);
    }
    mesh.count = n; mesh.visible = n > 0; mesh.instanceMatrix.needsUpdate = true;
  }
  return { update, mesh };
}
