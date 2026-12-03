// BUILD_TRIALS harness v2: the cast (HARNESS_API.md section 3), built the same in the page (harness/film.js) and in node
// (tools/probe-cast.mjs, with a canvas stub: the faces are painted on a canvas). Moved out of film.js unchanged in v2 so
// that the plan's numbers can be settled on the real figures, not on boxes (the v1 arms' first finding: "the probe's box
// figures do not predict the cast"). Nothing here needs a stage.
//   const C = await buildCast();   C.CAST, C.HORSE, C.POOLS, C.TPL, C.ARMY_TEMPLATES, C.HORSES, C.ALL_FIGS, C.ALL_HORSES
import * as T from 'three';
import * as SF from '../../../cineFigureSurface.js';
import * as IF from '../../../ironFigure.js';
import * as A from '../../../cineActing.js';
import * as R from '../../../cineRide.js';
import { CAST_KIT, FACE_STYLE, bow as castBow, villagerFace } from '../../../brokenCastGemini4.js';
import { haldor as haldorFig, mountainRaider } from '../../../brokenCastEp2.js';
import { createMinecraftSword, createMinecraftShield } from '../../../minecraftWeapons.js';
import { replacePaintedFace } from '../../../cineFaceAct.js';

const PI = Math.PI;
const { person, SKIN } = CAST_KIT;

export const HORSES = { qiRiders: { size: 1.42, coats: ['gray', 'chestnut', 'creamy', 'chestnut'] }, rdRiders: { size: 1.22, coats: ['chestnut', 'brown', 'darkbrown', 'chestnut'] } };

/** Metal that reads under the low winter sun: no metal over 0.3 (the v1 harness's). */
export const tame = root => root?.traverse?.(o => { for (const m of [o.material].flat().filter(Boolean)) if ((m.metalness ?? 0) > .3) { m.metalness = .3; m.roughness = Math.max(m.roughness ?? .5, .58); m.needsUpdate = true; } });

export async function buildCast() {
  const M_ = (c, cols, rows, kind, seed, over) => SF.mosaic(c, cols, rows, { kind, seed, over });
  FACE_STYLE.human = true;
  const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
  const HALDOR_LOOK = { skin: SKIN.light, iris: '#2a7e56', hair: ['#4a2b16', 0], beard: '#4a2b16', browThick: .44 };
  const haldor = haldorFig(); SF.surfaceFigure(haldor, { skin: HALDOR_LOOK.skin }); replacePaintedFace(haldor, HALDOR_LOOK, IF.paintedFace); haldor.userData.skin = HALDOR_LOOK.skin;
  for (const k of ['sword', 'axe']) if (haldor.props[k]) { haldor.props[k].removeFromParent(); haldor.props[k] = null; }
  haldor.props.weapon = await createMinecraftSword(haldor.handR, 'golden_sword', { length: 1.05, depth: .06, hand: 'R', metalness: .26, roughness: .62 }); haldor.props.tip = tipOf(haldor.props.weapon, 1.05); A.gripAtGuard?.(haldor.props.weapon); IF.wristFists?.(haldor);
  if (haldor.props.cape) haldor.props.cape.traverse(o => { o.userData.compact = false; });
  const NAVY = '#1b47a4', GOLD = '#d8aa38';
  const cloth = (c, skin, seed) => ({ legs: M_('#2a2c36', 4, 12, 'cloth', seed), sleeve: M_(c, 4, 12, 'cloth', seed + 1), front: M_(c, 8, 12, 'cloth', seed + 2, g => g.r(.375, 0, .25, 1 / 12, skin)), side: M_(c, 5, 12, 'cloth', seed + 3), back: M_(c, 8, 12, 'cloth', seed + 4) });
  const ARMY_TEMPLATES = [];
  const QI_FACE = k => ({ skin: SKIN.villager, iris: ['#3a6a8a', '#2f5a3a', '#4a3a2a', '#3a5a7a', '#2f4a6a'][k % 5], hair: ['#2a1a12', 0], beard: ['#2a1a12', '#3a2414', '#241810', '#4a2e18', '#2e2016'][k % 5], browThick: .44 });
  async function qiSoldier(name, { bow = false, rider = false, template = true, seed = 0, acting = false } = {}) {
    const skin = SKIN.villager, c = bow ? '#2a4c94' : NAVY;
    const f = person({ name, skin, robe: c, skirt: false, tall: 1, boot: '#2a1c14', hand: '#3a2a20', ...cloth(c, skin, bow ? 70 : rider ? 80 : 60), face: { iris: '#3a6a8a', brow: '#2a1a12' },
      extras: g => { if (bow) SF.hood(g, '#24406e', { edge: '#4a6290' }); else SF.helmet(g, { glow: null, crest: rider, seed: 3 }); SF.breastplate(g, { glow: null, seed: 11 }); if (!bow) SF.pauldrons(g, { glow: null, k: .85, seed: 5 }); SF.cuffs(g, { kind: 'leather', colour: '#3a2a20', band: '#5a4634' }); SF.belt(g, { colour: '#2a1c14', buckle: GOLD }); } });
    SF.surfaceFigure(f, { skin, floor: !template });
    if (acting) { replacePaintedFace(f, QI_FACE(seed), IF.paintedFace); f.userData.skin = QI_FACE(seed).skin; }
    if (bow) { f.props.bow = castBow(f.handL, '#4a2c14'); f.props.bow.rotation.set(-PI / 2, 0, 0); }
    else { f.props.weapon = await createMinecraftSword(f.handR, 'iron_sword', { length: 1.0, depth: .06, hand: 'R', metalness: .26, roughness: .62 }); f.props.tip = tipOf(f.props.weapon, 1.0); if (template) A.gripAtGuard?.(f.props.weapon);
      if (!rider) f.props.shield = createMinecraftShield(f.handL, { width: .6, height: .9, gripGap: .125 }); }
    if (template) ARMY_TEMPLATES.push({ fig: f, weapon: bow ? 'bow' : 'sword', kind: rider ? 'horse' : 'foot' });
    return f;
  }
  const RAIDER_FACE = k => ({ skin: ['#a8845e', '#9c7a56', '#b08c66', '#a07e5a'][k % 4], iris: '#7a3a1e', hair: ['#3a2a1c', 0], beard: ['#5a3e28', '#4e3622', '#644630', '#563a26'][k % 4], browThick: .5 });
  function trimHood(f) { const [hw, , hd] = f.spec.head.size; let n = 0; const meshes = []; f.head.traverse(o => { if (o.isMesh && o.parent === f.head) meshes.push(o); });
    for (const m of meshes) { if (!m.geometry) continue; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, w = (b.max.x - b.min.x) * m.scale.x, h = (b.max.y - b.min.y) * m.scale.y, d = (b.max.z - b.min.z) * m.scale.z;
      if (Math.abs(m.position.x) > hw * .4 && w < hw * .25 && d > hd * .85 && h > .3) { m.scale.z = .5; m.position.z += hd * .27; n++; }
      else if (Math.abs(m.position.x) > hw * .4 && w < hw * .25 && d < hd * .25 && h > .3 && m.position.z < -hd * .35) { m.position.z += hd * .5; n++; } }
    f.userData.hoodTrim = n; }
  async function raider(name, { rider = false, template = true, seed = 0, left = false } = {}) {
    const wasSkin = SKIN.pillager; SKIN.pillager = RAIDER_FACE(seed).skin; let f; try { f = mountainRaider(rider ? 5 : 2); } finally { SKIN.pillager = wasSkin; } f.name = name;
    for (const k of ['axe', 'sword']) if (f.props[k]) { f.props[k].removeFromParent(); f.props[k] = null; }
    SF.surfaceFigure(f, { skin: '#a8845e', floor: !template });
    if (!template) { replacePaintedFace(f, RAIDER_FACE(seed), IF.paintedFace); f.userData.skin = RAIDER_FACE(seed).skin; trimHood(f); }
    else { const [hw, hh, hd] = f.spec.head.size, look = RAIDER_FACE(seed), face = IF.paintedFace([hw, hh], [0, hh / 2, -hd / 2 - .0035], villagerFace({ skin: look.skin, iris: look.iris, brow: '#2a1c14', beard: look.beard }), { res: 128 }); face.set({}); f.face?.plane?.removeFromParent(); f.head.add(face.plane); f.face = face; f.userData.skin = look.skin; }
    f.props.weapon = await createMinecraftSword(left ? f.handL : f.handR, rider || left ? 'iron_sword' : 'stone_sword', { length: 1.0, depth: .06, hand: left ? 'L' : 'R', metalness: .26, roughness: .62 }); f.props.tip = tipOf(f.props.weapon, 1.0); if (template) A.gripAtGuard?.(f.props.weapon);
    if ((rider || left) && f.props.shield) { f.props.shield.removeFromParent(); f.props.shield = null; }
    else if (f.props.shield) { f.props.shield.removeFromParent(); f.props.shield = createMinecraftShield(f.handL, { width: .6, height: .9, gripGap: .125 }); f.props.shield.userData.face = .185; }
    if (template) ARMY_TEMPLATES.push({ fig: f, weapon: 'sword', kind: rider ? 'horse' : 'foot' });
    return f;
  }
  const footGrip = f => { if (f.props.weapon) A.gripAtGuard?.(f.props.weapon); IF.wristFists?.(f); return f; };
  const CAST = { HALDOR: haldor };
  for (let k = 1; k <= 4; k++) { const f = await qiSoldier(`QF${k}`, { template: false, acting: true, seed: 69 + k }); f.props.shield ??= createMinecraftShield(f.handL, { width: .6, height: .9, gripGap: .125 }); CAST[`QF${k}`] = footGrip(f); }
  CAST.CAP = footGrip(await qiSoldier('CAP', { template: false, seed: 41, acting: true })); CAST.CAP.props.shield?.removeFromParent(); CAST.CAP.props.shield = null;
  function trimArcherHood(f) { let n = 0; f.props.hood?.traverse(o => { if (!o.isMesh) return; if (/hood edge/.test(o.name) && Math.abs(o.position.x) > .05) { o.position.z += .06; n++; } else if (/hood brow/.test(o.name)) { o.position.z += .03; o.scale.y = .7; n++; } }); f.userData.hoodTrim = n; }
  for (let k = 1; k <= 4; k++) { const f = await qiSoldier(`AR${k}`, { bow: true, template: false, seed: k - 1, acting: true }); f.props.bow?.removeFromParent(); f.props.bow = null; trimArcherHood(f); CAST[`AR${k}`] = f; }
  for (let k = 1; k <= 9; k++) CAST[`RF${k}`] = footGrip(await raider(`RF${k}`, { template: false, seed: 30 + k }));
  CAST.TURNER = footGrip(await raider('TURNER', { template: false, seed: 5 }));
  CAST.QC = await qiSoldier('QC', { rider: true, template: false, seed: 61, acting: true });
  CAST.RC = await raider('RC', { rider: true, template: false, seed: 2 }); CAST.RC.props.shield = createMinecraftShield(CAST.RC.handL, { width: .6, height: .9, gripGap: .125 }); CAST.RC.props.shield.userData.face = .185;
  for (const [k, id] of ['D1', 'D2', 'D3'].entries()) { const q = await qiSoldier(`${id}q`, { template: false, seed: k, acting: true }), r = await raider(`${id}r`, { template: false, seed: 20 + k, left: true }); q.props.shield ??= createMinecraftShield(q.handL, { width: .6, height: .9, gripGap: .125 }); for (const f of [q, r]) { A.gripAtGuard?.(f.props.weapon); IF.wristFists?.(f); } for (const pc of [q.props.shield, r.props.weapon]) pc?.traverse(o => { o.userData.compact = false; }); CAST[`${id}q`] = q; CAST[`${id}r`] = r; }
  const HORSE = { HALDOR: R.createRideHorse({ name: "Haldor's horse", size: 1.65, coat: 'white', marking: 0 }), QC: R.createRideHorse({ name: "QC's horse", size: 1.42, coat: 'gray', marking: 0 }), RC: R.createRideHorse({ name: "RC's horse", size: 1.22, coat: 'chestnut', marking: 0 }) };
  const POOLS = { qi: [], rd: [] };
  for (let k = 0; k < 5; k++) { const coat = HORSES.qiRiders.coats[k % 4], rider = await qiSoldier(`QR${k + 1}`, { rider: true, template: false, seed: 20 + k, acting: true }); CAST[`QR${k + 1}`] = rider; POOLS.qi.push({ rider, horse: R.createRideHorse({ name: `QR${k + 1}'s horse`, coat, size: HORSES.qiRiders.size, marking: (k % 4) % 2 }), coat }); }
  for (let k = 0; k < 3; k++) { const rider = await raider(`RR${k + 1}`, { rider: true, template: false, seed: 6 + k }); CAST[`RR${k + 1}`] = rider; POOLS.rd.push({ rider, horse: R.createRideHorse({ name: `RR${k + 1}'s horse`, coat: 'chestnut', size: HORSES.rdRiders.size, marking: k % 2 }), coat: 'chestnut' }); }
  const ALL_HORSES = [...Object.values(HORSE), ...POOLS.qi.map(p => p.horse), ...POOLS.rd.map(p => p.horse)];
  const ALL_FIGS = Object.values(CAST);
  for (const f of ALL_FIGS) tame(f);
  const TPL = { qiFoot: await qiSoldier('qi soldier'), qiArcher: await qiSoldier('qi archer', { bow: true }), qiRider: await qiSoldier('qi rider', { rider: true }), qiRiderDown: await qiSoldier('qi rider', { rider: true }), rdFoot: await raider('raider'), rdRider: await raider('raider rider', { rider: true }), rdRiderDown: await raider('raider rider', { rider: true }) };
  for (const f of Object.values(TPL)) tame(f);
  return { CAST, HORSE, POOLS, TPL, ARMY_TEMPLATES, HORSES, ALL_FIGS, ALL_HORSES, qiSoldier, raider };
}

/**
 * v2 (fix of 2026-12-02 07:50): is a figure down, so that what he holds falls out of his hands? Only a man the battle or the
 * shot has put down: his chest past 60 degrees from upright AND either his hips under 0.65 m (lying, folded, on his back)
 * or both feet 0.25 m or more off the snow (thrown: a rider over his horse's croup). A swordsman leaning deep into a cut
 * keeps his feet on the snow and his hips up, so he keeps his blade (the 45-degree rule before it took the winner's
 * sword out of his hand in R10: an empty fist on the loser's chest). Returns 'lying' | 'thrown' | null.
 */
const _q = new T.Quaternion(), _u = new T.Vector3(), _h = new T.Vector3(), _b = new T.Box3();
export function downOf(fig, ground) {
  if (!fig?.chest || !fig.hips) return null;
  fig.chest.getWorldQuaternion(_q); _u.set(0, 1, 0).applyQuaternion(_q); if (_u.y >= .5) return null;
  fig.hips.getWorldPosition(_h); if (_h.y < ground + .65) return 'lying';
  let feet = Infinity; for (const k of ['shinL', 'shinR']) if (fig[k]) { _b.makeEmpty(); _b.setFromObject(fig[k], true); if (!_b.isEmpty()) feet = Math.min(feet, _b.min.y); }
  return feet > ground + .25 && feet < Infinity ? 'thrown' : null;
}
