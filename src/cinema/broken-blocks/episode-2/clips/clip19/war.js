import * as T from 'three';
import * as Camera from '../../../../cineCrowdShots.js';
import { createModelArmy } from '../../../../cineArmy.js';
import { createSurfacedArmy } from '../../../../cineFigureSurface.js';
import { makeUnit, routeAt } from '../../../../cineArmyBattle.js';
import { poseFigure } from '../../../../ironFigure.js';
import { faceScript } from '../../../../cineFaceAct.js';
import { EXPRESSIONS } from '../../../../claudeFace.js';
import { route } from '../../../../cineGait.js';
import { pushIn, truck, framedShot, travelCam } from '../../../../cineShots.js';
import { CAST, buildEntry } from '../../castIndex.js';
import * as EC from '../../cast.js';
import { LU_Y } from './sets.js';
import { kitProps, standPair, fightLens, meleeLine } from './battle.js';
import { S as SH, FPS, WIN } from './timeline.js';

// Clip 19's three years of war (B-35, 2026-12-15, the user: "use some camera shots to show scenes that goes with your words"; STORY IV.1 and its picture note, STORY_CONSISTENCY rule 15), under ha-boast and ga-cost.
// REDONE in B-44 (2026-12-17, the user: "this scene doesn't make sense. It should be showing flash shots of battles, but instead just soldiers running without weapons. The line is about 3 years of wars, not a running contest").
// Every scene is in a real place of the story (places.js; clip19/sets.js raises them), every figure is the cast's and carries what the cast page gives it (swords, boards), every move a skill test's. Eight flashes of
// eight battles, each its own place, hour and weather (sets.js e2War19a-e), in Qi's favour and at its cost; under "Three years, Bors--battle after battle!" (0-4.47 s):
//   war1     a melee line, a clear morning on the east fields: Qi's three ranks and Luvale's three fight across two metres, each man his own blow (ARMY_RUSH_BATTLE's crowd of fighting copies, cineArmyBattle.copyPose
//            `attack`), seen from the line's end, low, pushing in (CROWD_SHOTS S5 rushGrass's ground-level lens)
//   duelA    a dusty afternoon, the south fields: a Luvale man's diagonal cut laid on a Qi man's board (SWORD_FIGHT S6 / ARMY_RUSH_BATTLE F1: clip17/fights.js boardThenCut), the fight lens (ARMY_RUSH fightCam)
//   duelB    the same fight, over the Qi man's shoulder: his level cut answering, the Luvale man going over backwards where he stands (SWORD_FIGHT S10, goDown 'back'), the sword let go
//   cost     a cold dawn mist, the middle fields: the price. A Luvale man's cut beats a Qi man's board aside and cuts into him; the Qi man folds where he stands, his sword and board let go
//            (ARMY_RUSH_BATTLE F4 `a man lost`: boardThenStruck, goDown 'fold')
//   riders   a golden dusk, the far east fields: Qi's riders at the gallop, swords up, at Luvale's braced line (HORSE_RIDING S9 / ARMY_RUSH S9: CROWD_SHOTS riding crowd, CAMERA_SHOTS S6 travelCam beside a charge)
// under "And at last Luvale is on her knees." (4.47-8.17 s), an overcast evening on the north fields:
//   rout     Luvale's line breaks: her men run, the swords in their fists or thrown down, Qi's armed ranks after them (CROWD_SHOTS fleeing / advancing, rushOne's lens)
//   knees    a Luvale man cut down by a Qi man's level cut goes onto his knees and stays there, his sword let go in the grass, the Qi man lowering his blade (SWORD_FIGHT S10 / BODY_ACTING S17: goDown 'knees', stay)
//   bnr      her banner thrown down in the grass, the lens on the ground behind it (CAMERA_SHOTS S8 `inside`), the rout coming over it, Qi's ranks behind
// and after them the cost (ga-cost):
//   tre      Goldport's treasury by day from inside its door (clip 22's fTre lens), three of its five gold blocks gone
//   trudge   Luvale's highway: three of Qi's wounded walking home, heads down (CROWD_SHOTS S3 `standThree` by its numbers, as clip 15's trudge: from the knee, 3 degrees off the front, 40 degrees,
//            a truck across .12 m/s; cineGait's planted feet at a tired .85 m/s; FACIAL pain). No arm moves: the story names none.
const { PI, sin, min, max } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const D2R = PI / 180;
const HANDS_OFF = ['sword', 'weapon', 'bow', 'shield', 'mace', 'stick', 'staff', 'spear', 'tip', 'crop', 'potion', 'arrow', 'quiver'];
export const WAR_KEY = { war1: 'e2War19a', duelA: 'e2War19b', duelB: 'e2War19b', cost: 'e2War19d', riders: 'e2War19e', rout: 'e2War19c', knees: 'e2War19c', bnr: 'e2War19c', trudge: 'e2Trudge19', tre: 'e2Tre19' };
export const WAR_SHOTS = Object.keys(WAR_KEY);

const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
/** The war's figures (made once; `list` goes in the clip's cast): the two hosts' templates (Qi's and Luvale's foot and Qi's riders, as cast.html builds them), the three pairs of fighters and Qi's three wounded. */
export async function warCast() {
  const [q0, q1, l0, l1, h0, h1, cav, ...rest] = await Promise.all([copy('qiSwordsman0', () => EC.qiSwordsman(0), 'warQi0'), copy('qiSwordsman0', () => EC.qiSwordsman(2), 'warQi1'),
    copy('luSwordsman0', () => EC.luSwordsman(0), 'warLu0'), copy('luShield0', () => EC.luShield(0), 'warLu1'),
    copy('luSwordsman0', () => EC.luSwordsman(1), 'hostLu0'), copy('luShield0', () => EC.luShield(1), 'hostLu1'), copy('qiCavalry0', () => EC.qiCavalry(0), 'warCav0'),
    copy('qiSwordsman0', () => EC.qiSwordsman(1), 'duelQi'), copy('luSwordsman0', () => EC.luSwordsman(2), 'duelLu'),
    copy('qiSwordsman0', () => EC.qiSwordsman(3), 'costQi'), copy('luSwordsman0', () => EC.luSwordsman(3), 'costLu'),
    copy('qiSwordsman0', () => EC.qiSwordsman(2), 'kneeQi'), copy('luSwordsman0', () => EC.luSwordsman(4), 'kneeLu'),
    ...[4, 5, 6].map((k, i) => copy('qiSwordsman0', () => EC.qiSwordsman(k), 'wounded' + i))]);
  const fighters = rest.slice(0, 6), trio = rest.slice(6);
  fighters.forEach((f, i) => { try { kitProps(f, i % 2 === 0 ? .45 : 0, .035); } catch (e) { console.error('clip 19: the fighter\'s kit', e); } f.visible = false; });   // (clip 14's kit: the board 3.5 cm off the forearm; the Qi man's sword turned .45 about its blade, its guard's end clear of his wrist)
  for (const f of trio) for (const k of HANDS_OFF) if (f.props?.[k]) f.props[k].visible = false;   // (they come home with nothing in their hands)
  for (const f of trio) f.visible = false;
  return { qiFoot: [q0, q1], luFoot: [l0, l1], hostFoot: [h0, h1], cav, fighters, trio, list: [...fighters, ...trio] };
}

// march.js's crowd templates (clip 6's I6-3): plain materials, one body plane, the face's parts lifted off each other.
// B-44: a war crowd is ARMED (`arms`): the cast's own sword in every fist and the board on the left arm of those who have one, the sword carried upright beside the head as clip 12's cavalry carry it (HORSE_RIDING S5
// "carried upright"; clip12.js swordUp), and the faces drawn with the army's fierce / fear faces (faceSets). Kestrel's host stands unarmed, as before.
const SC = [.7, .85, .32];   // (clip 12's carry: the fist out by the right shoulder, the blade upright beside the head: ARMY_RUSH S9's carry)
const hsh = (i, a) => { const s = sin((i + 1) * 12.9898 + a * 78.233) * 43758.5453; return s - Math.floor(s); };
const swordArm = i => ({ armR: SC[0] + .06 * hsh(i, 72), elbowR: SC[1], armRz: SC[2] });
const swordUp = ([ax, ex, az], tilt = .22) => tpl => { const s = tpl.props.sword ?? tpl.props.weapon; if (!s) return; let o = s; while (o.parent && o.parent !== tpl.handR) o = o.parent;
  tpl.armR.rotation.set(ax, 0, az); tpl.foreR.rotation.set(ex, 0, 0); tpl.updateMatrixWorld(true);
  const inv = tpl.handR.getWorldQuaternion(new T.Quaternion()).invert(); o.quaternion.copy(inv).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -tilt)); delete o.userData.hold;
  tpl.armR.rotation.set(0, 0, 0); tpl.foreR.rotation.set(0, 0, 0); tpl.updateMatrixWorld(true); };
const plainOf = (cached = new Map()) => m => { if (!m?.isMeshStandardMaterial || m.transparent || m.alphaTest || m.emissiveMap) return m; if (!cached.has(m)) { const mat = m.clone(); mat.normalMap = mat.roughnessMap = mat.metalnessMap = null; mat.metalness = 0; mat.roughness = .82; cached.set(m, mat); } return cached.get(m); };
function crowdOf(scene, foot, n, { arms = false, keep = ['shield', 'sword', 'weapon'], horse = false } = {}) {
  const make = plainOf(), KEEP = arms ? keep : [];
  for (const template of foot) {
    for (const k of ['shield', 'sword', 'weapon']) if (template.props?.[k] && !KEEP.includes(k)) template.props[k].visible = false;
    template.traverse(o => { if (!o.isMesh) return; o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material); });
    for (const [nm, o] of Object.entries(template.props ?? {})) if (o?.parent === template.handR || o?.parent === template.handL) { if (!KEEP.includes(nm)) o.visible = false; }
    { const planes = []; template.traverse(o => { if (!o.isMesh || o.name || o.parent?.name === 'actingFace') return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (Math.abs(b.max.z - b.min.z) < 1e-4 && b.max.y - b.min.y > .5) planes.push(o); }); for (const o of planes.slice(1)) o.visible = false; }
    { let k = 0; template.traverse(o => { if (o.isMesh && o.parent?.name === 'actingFace' && o.name !== 'face:brow-1' && o.name !== 'face:brow1') { o.geometry = o.geometry.clone().translate(0, 0, ++k * .004); } }); }
    poseFigure(template, {}); if (arms) swordUp(SC)(template);
  }
  const mkHorse = () => { const h = EC.warhorse({ name: 'warHorse', coat: 'white' }); h.props.tail = h.tail[0]; h.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material); }); return h; };
  const { army, meshes } = createSurfacedArmy(scene, createModelArmy, { n, figures: foot.map(t => () => t), weapon: 'sword', faceSets: EXPRESSIONS, expressions: ['grim'], ...(horse ? { kind: 'horse', horses: [mkHorse] } : {}) });
  for (const mesh of meshes) { mesh.frustumCulled = false; mesh.visible = false; }
  return { army, meshes, show(on) { for (const m of meshes) m.visible = on; if (!on) army.draw([]); } };
}
/**
 * (B-36, 2026-12-15, the user: "Luvale has army there too"; STORY IV.2: Lucian's guard round the platform, Luvale's host drawn up at the foot of the hill, far outnumbering Qi's three guards)
 * Luvale's host at Kestrel: two blocks of 6 ranks of 12 either side of Luvale's path at the hill's north foot, facing the hill, standing (CROWD_SHOTS standing, over army-rush-battle's makeUnit; clip 6's two
 * templates of Luvale's foot, as march.js's column), each man on the ground under his own feet (sets.js kestrelHeight); two of clip 6's banners (I6-1) planted in the ground before them, held by nobody.
 * Drawn on every frame of the clip, so no man of it comes or goes between shots. ctx: { scene, cast (warCast's hostFoot), at (Kestrel's place), heightAt (kestrelHeight), G0 }
 */
export function kestrelHost({ scene, cast, at, heightAt, G0 }) {
  const crowd = crowdOf(scene, cast.hostFoot, 150);
  const W2 = (x, z) => { const p = at(x, 0, z); return [p[0], p[2]]; }, [ox, oz] = W2(0, 0);
  const units = [makeUnit({ id: 'luHostW', side: 'enemy', rows: 6, cols: 12, anchor: W2(-13, -38.5), facing: [0, 1], spacing: 1.16, rowGap: 1.39, jitter: .2, seed: 81 }),
    makeUnit({ id: 'luHostE', side: 'enemy', rows: 6, cols: 12, anchor: W2(11.5, -38.5), facing: [0, 1], spacing: 1.16, rowGap: 1.39, jitter: .2, seed: 82 })];
  const ground = (x, z) => G0 + heightAt(Math.floor(x - ox), Math.floor(z - oz));
  const banners = [[-6.2, -37.0], [4.8, -37.0]].map(([x, z]) => { const b = bannerGroup(scene, 'Luvale banner at Kestrel'); const p = at(x, 0, z); b.position.set(p[0], ground(p[0], p[2]) - .25, p[2]); b.rotation.y = .3; return b; });
  crowd.show(true);
  return { units, banners, draw(t) { const list = units.flatMap(u => Camera.standing(u, t, { y: 0 })); for (const m of list) m.y = ground(m.x, m.z); crowd.army.draw(list); } };
}
function bannerGroup(scene, name) {   // clip 6's banner (I6-1) standing, its pole's foot a quarter metre in the ground
  const pole = new T.MeshLambertMaterial({ color: 0x6b4a2a }), teal = new T.MeshLambertMaterial({ color: 0x1f8a8f, side: T.DoubleSide }), white = new T.MeshLambertMaterial({ color: 0xf2f2ec, side: T.DoubleSide });
  const g = new T.Group(); g.name = name; scene.add(g);
  const part = (sz, at, mat) => { const m = new T.Mesh(new T.BoxGeometry(...sz), mat); m.position.set(...at); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  part([.06, 4.3, .06], [0, 2.15, 0], pole); part([.07, .1, .07], [0, 4.38, 0], white); part([.06, .06, .96], [0, 4.18, 0], pole);
  part([.03, 1.5, .9], [0, 3.4, 0], teal); part([.035, .34, .92], [0, 3.5, 0], white);
  return g;
}
// clip 6's Luvale banner (INVENTIONS I6-1, as march.js builds it), here thrown down: the pole lying along the ground, the cloth flat on the grass
function lyingBanner(scene) {
  const pole = new T.MeshLambertMaterial({ color: 0x6b4a2a }), teal = new T.MeshLambertMaterial({ color: 0x1f8a8f, side: T.DoubleSide }), white = new T.MeshLambertMaterial({ color: 0xf2f2ec, side: T.DoubleSide });
  const g = new T.Group(); g.name = 'Luvale banner thrown down'; scene.add(g);
  const part = (sz, at, mat) => { const m = new T.Mesh(new T.BoxGeometry(...sz), mat); m.position.set(...at); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  part([.06, 4.3, .06], [0, 1.35, 0], pole); part([.07, .1, .07], [0, 3.58, 0], white); part([.06, .06, .96], [0, 3.38, 0], pole);
  part([.03, 1.5, .9], [0, 2.6, 0], teal); part([.035, .34, .92], [0, 2.7, 0], white);
  g.visible = false; return g;
}

/**
 * The war's shots. ctx: { scene, act(fig, w, t, q), sets (atLu, atGo), cast (warCast's), S (the clip's shot starts) }
 * -> { pose(name, t) -> bool, off(), cams: { name: (t, k) -> cam }, subject(name) -> () => Vector3, key: WAR_KEY, faces: { name: [] } }
 */
export function warScenes({ scene, act, sets, cast, S }) {
  const LU = (x, y, z) => V(...sets.atLu(x, y, z)), GO = (x, y, z) => V(...sets.atGo(x, y, z));
  const y = LU_Y, W2 = (x, z) => { const p = sets.atLu(x, 0, z); return [p[0], p[2]]; };
  const qi = crowdOf(scene, cast.qiFoot, 48, { arms: true }), lu = crowdOf(scene, cast.luFoot, 48, { arms: true }), cav = crowdOf(scene, [cast.cav], 12, { arms: true, keep: ['sword', 'weapon'], horse: true });
  const unit = (id, side, rows, cols, at, facing, seed) => makeUnit({ id, side, rows, cols, anchor: W2(...at), facing, spacing: 1.16, rowGap: 1.39, jitter: .15, seed });
  const front = (keys, t) => { const r = routeAt(keys, t); return { x: r.x, z: r.z }; };
  const kq = (pts) => pts.map(([t, x, z]) => [t, ...W2(x, z)]);
  const armed = (list, expr) => list.map((f, i) => ({ ...f, ...swordArm(i), ...(expr ? { expr } : {}) }));   // (a man at the run carries his sword up, as clip 12's riders)
  const sc = {};
  // ---- war1: a melee line on the east fields, a clear morning. Three ranks of Qi and three of Luvale fight across two metres, each man his own blow and pace (the army-rush crowd of fighting copies), the lens at the line's
  //      end at the height of a man's chest, pushing in along it at 1.4 m/s (CROWD_SHOTS S5 rushGrass: the lens on the grass between the hosts), 5 degrees of Dutch
  { const t0 = S.war1, [xc, zc] = W2(162, 20), U = [unit('qiM1', 'ally', 3, 12, [0, 0], [1, 0], 71), unit('luM1', 'enemy', 3, 12, [0, 0], [-1, 0], 72)], zEnd = zc + 6.4 + 1.1;
    sc.war1 = { pose(t) { const [a, b] = meleeLine(U, t, { y, at: [xc, zc], gap: 2.0, push: .35, t0 }); qi.army.draw(a); lu.army.draw(b); },
      cam: t => ({ pos: V(xc - .3, y + 1.35, zEnd + 5.8 - 1.4 * (t - t0)), look: V(xc, y + 1.3, zc - 5), fov: 42, roll: 5 * D2R }), focus: 9,
      subject: () => V(xc, y + 1.4, zEnd - 2), crowds: [qi, lu] }; }
  // ---- the three fights (clip19/battle.js: the sword-fight kit's pairs, the same calls as clip 14's close fight). The pair's own clock starts at 0; a shot shows a window of it (timeline WIN).
  const fx = cast.fighters, ME = (id, seed) => [unit(id + 'q', 'ally', 2, 8, [0, 0], [1, 0], seed), unit(id + 'l', 'enemy', 2, 8, [0, 0], [-1, 0], seed + 1)];
  const toPair = name => t => (WIN[name].from + (t - S[name]) * FPS) / FPS;
  const PAIR = (kind, q, r, at, seed) => { const [x, z] = W2(...at); return standPair({ scene, act, ground: y, kind, q, r, QM: { x, z }, u: [1, 0], seed }); };
  const P = { duel: PAIR('duel', fx[0], fx[1], [90.5, -20], 3), cost: PAIR('cost', fx[2], fx[3], [104, 20], 5), knees: PAIR('knees', fx[4], fx[5], [36, 21], 7) };
  const impactsOf = (name, pr) => pr.blows.map(b => ({ t: S[name] + (b.t * FPS - WIN[name].from) / FPS, on: b.on, weight: b.weight, at: b.at, dir: b.to === pr.victim ? [1, -.3, 0] : [-1, -.3, 0], felt: false })).filter(i => i.t >= S[name] - 1e-3 && i.t < S[name] + 2);
  const shotOf = (name, kind, bgAt, bgU, bg, o) => { const pr = P[kind], w = WIN[name], frames = SHOTS_FRAMES[name];
    const lens = fightLens(pr, { u: [1, 0], toPair: toPair(name), from: w.from, frames, ground: y, t0: S[name], impacts: impactsOf(name, pr), ...o });
    return { own: true, pose(t) { const tp = toPair(name)(t); pr.draw(tp); pr.at(tp); pr.apply(tp); bg(t); }, cam: lens,
      subject: () => { const [mx, mz] = pr.mid(w.from, w.from + frames); return V(mx, y + 1.2, mz); }, crowds: [qi, lu], pair: pr }; };
  const SHOTS_FRAMES = { duelA: 18, duelB: 24, cost: 24, knees: 45 };
  const bgLine = (U, at, push = .3, t0 = 0) => t => { const [a, b] = meleeLine(U, t, { y, at, gap: 2.0, push, t0 }); qi.army.draw(a); lu.army.draw(b); };
  { const [x, z] = W2(90.5, -20), U = ME('mD', 73); const bg = bgLine(U, [x + 7.5, z - 8], .3, S.duelA);
    sc.duelA = shotOf('duelA', 'duel', null, null, bg, { ang: 0, dist: 5.0, h: .85, fov: 38 });
    sc.duelB = shotOf('duelB', 'duel', null, null, bg, { ang: 28, dist: 5.2, h: 1.2, look: 1.15, fov: 40, push: .1 }); }
  { const [x, z] = W2(104, 20), U = ME('mC', 75); sc.cost = shotOf('cost', 'cost', null, null, bgLine(U, [x - 7, z - 8], .3, S.cost), { ang: -30, dist: 5.1, h: 1.15, look: 1.1, fov: 40, push: .1 }); }
  // knees: behind the pair the line has broken: Luvale's men run (armed, some letting go), Qi's ranks come on after them, all away from the lens
  { const [x, z] = W2(36, 21), t0 = S.knees, uF = makeUnit({ id: 'luK', side: 'enemy', rows: 2, cols: 8, anchor: [x + 5, z - 9], facing: [0, -1], spacing: 1.2, rowGap: 1.39, jitter: .2, seed: 78 }), uC = makeUnit({ id: 'qiK', side: 'ally', rows: 2, cols: 8, anchor: [x + 5, z - 5], facing: [0, -1], spacing: 1.2, rowGap: 1.39, jitter: .2, seed: 79 });
    const KC = [[t0 - 3, x + 5, z - 5 + 12], [t0 + 3, x + 5, z - 5 - 18]].map(([t, px, pz]) => [t, px, pz]);
    sc.knees = shotOf('knees', 'knees', null, null, t => { lu.army.draw(Camera.fleeing(uF, t, { from: t0 - .8, at: uF.anchor, fan: .3, speed: [4.6, 5.8], drops: .4, looks: .4, y })); qi.army.draw(armed(Camera.advancing(uC, KC, t, { y, surge: .6, loose: .3 }))); },
      { ang: 24, dist: 4.2, h: .8, look: 1.05, fov: 40, push: .12 }); }
  // ---- cost's second look and riders: Qi's riders charging at the lens of CAMERA_SHOTS S6's `travelCam` (beside a charge, the lens ahead and a little low, looking at the leader), at Luvale's braced line
  { const t0 = S.riders, VR = 13, [x0, zN] = W2(150, -18), za = zN - 4.9, xl = x0 + 21;
    const uR = makeUnit({ id: 'qiR', side: 'ally', kind: 'horse', rows: 2, cols: 4, anchor: [x0, za], facing: [1, 0], spacing: 2.4, rowGap: 3.5, jitter: .15, seed: 75 });
    const uB = makeUnit({ id: 'luB', side: 'enemy', rows: 2, cols: 9, anchor: [xl, za + 1], facing: [-1, 0], spacing: 1.16, rowGap: 1.39, jitter: .15, seed: 76 });
    const KR = [[t0 - 3, x0 - 3 * VR, za], [t0 + 3, x0 + 3 * VR, za]], lead = t => ({ x: x0 + VR * (t - t0), z: zN });
    const lens = travelCam(lead, { side: 1, dist: 6.4, height: 1.5, ground: y, lookUp: 1.9, ahead: -3.2, gain: .4, aim: 1, lookAhead: 1.2, from: t0, fov: 40, tilt: -5 });   // (B-44 look: from beside and behind the leader, the braced line ahead in the frame; at 3.5 m ahead of him one horse's flank filled it)
    sc.riders = { pose(t) { cav.army.draw(armed(Camera.riding(uR, KR, t, { y, size: 1.68, loose: .35 }), 'fierce')); lu.army.draw(Camera.standing(uB, t, { y }).map(f => ({ ...f, guard: .85, expr: 'fear' }))); },
      cam: t => lens(t), focus: 6, subject: () => V(x0 + 6, y + 2.2, zN), crowds: [cav, lu] }; }
  // ---- rout: the north fields, an overcast evening. Luvale's line breaks: her men run for their lives at 4.6-6 m/s, the swords in their fists or thrown down, Qi's armed ranks after them at 4.2
  { const t0 = S.rout, KQ = kq([[t0 - 3, 76, 20], [t0 + 7, 76 - 10 * 4.2, 20]]), uQ = unit('qi19c', 'ally', 5, 9, [76, 20], [-1, 0], 74), uL = unit('lu19c', 'enemy', 4, 9, [52, 20], [-1, 0], 75), from = t0 - 1.0;
    const flee = t => Camera.fleeing(uL, t, { from, at: W2(52, 20), fan: .45, speed: [4.6, 6.0], drops: .5, looks: .45, y });
    const banner = lyingBanner(scene); banner.position.copy(LU(32.6, y + .05, 15.0)); banner.rotation.set(0, 0, PI / 2 - .03);   // (its head toward the lens, the cloth flat on the grass)
    const runFront = t => W2(52 - 5.3 * (t - from), 20);
    const pose = t => { qi.army.draw(armed(Camera.advancing(uQ, KQ, t, { y, surge: .6, loose: .35 }), 'fierce')); lu.army.draw(flee(t)); banner.visible = true; };
    sc.rout = { pose, cam: t => { const f0 = runFront(t0), f = runFront(t), lx = f0[0] - 10 - (t - t0) * 4.0; return { pos: V(lx, y + 1.0, f[1] + 2.4), look: V(f[0] + 2, y + 1.6, f[1] - .4), fov: 38, roll: -8 * D2R }; }, focus: 9,
      subject: () => { const f = runFront(t0 + .5); return V(f[0], y + 1.6, f[1]); }, crowds: [qi, lu], props: [banner] };
    const P0 = LU(29.6, y + 1.6, 12.0), L0 = LU(36.0, y + .1, 18.5), bc = pushIn(() => ({ pos: P0.clone(), look: L0.clone(), fov: 44, roll: 4 * D2R }), { from: S.bnr, rate: .05 });
    sc.bnr = { pose, cam: (t, k) => bc(t, k), focus: 6, subject: () => LU(30.0, y + .3, 15.0), crowds: [qi, lu], props: [banner] }; }
  // ---- tre: Goldport's treasury from inside its door (clip 22's fTre, clip22.js:235), level, pushed 8% a second (the CAMERA test's hold): the one gold block left, the barrels, the chests
  { const tc = pushIn(() => ({ pos: GO(-6.2, 6.9, 47.6), look: GO(-10.2, 6.3, 49.4), fov: 44, roll: 0 }), { from: S.tre, rate: .08 });
    sc.tre = { pose() {}, cam: (t, k) => tc(t, k), focus: 6, subject: () => GO(-10.5, 6.5, 48.5), crowds: [] }; }
  // ---- trudge: Luvale's highway; three of Qi's wounded walking west for home, each on his own line and pace (cineGait route, planted feet), heads down
  { const t0 = S.trudge, L = [[33.4, -1.1, .55], [31.4, .35, .5], [35.4, 1.5, .6]]   /* (B-35b: slow, each his own drag) */, A = t0 - 1.5, B = t0 + 4;
    const ways = cast.trio.map((f, i) => { const [x, z, v] = L[i]; return route([[A, ...W2(x, z)], [B, ...W2(x - v * (B - A), z)]], { leg: f }); });
    const faces = faceScript({ cast: Object.fromEntries(cast.trio.map((f, i) => ['w' + i, f])), duration: B + 1, cuts: [], opening: { w0: 'pain', w1: 'groggy', w2: 'pain' },
      beats: cast.trio.map((f, i) => ({ who: 'w' + i, t: 0, emotion: i === 1 ? 'groggy' : 'pain', amount: 1, look: () => LU(0, y + .2, 0) })) });
    const poseT = t => { cast.trio.forEach((f, i) => { f.visible = true; const w = ways[i](t); act(f, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y }, t, { y, lean: .22 + .04 * i, spine: .14, tilt: [.12, -.09, .1][i], headPitch: -.52 - .05 * i }); });
      faces.apply(t, ['w0', 'w1', 'w2'], { headShare: .22 }); };
    const lens = pushIn(truck(framedShot({ pose: poseT, subject: cast.trio, keys: [{ t: t0 + .3, size: .54, height: 'knee', side: 3, fov: 40, x: 0, margin: .1, tilt: 0 }] }), { from: t0, across: .12 }), { from: t0, rate: .03, arc: 1.5 });
    sc.trudge = { pose: poseT, cam: (t, k) => lens(t, k), focus: null, subject: () => { cast.trio[1].updateMatrixWorld(true); return cast.trio[1].head.getWorldPosition(V(0, 0, 0)); }, crowds: [], figs: cast.trio }; }

  const all = Object.values(sc);
  const off = () => { qi.show(false); lu.show(false); cav.show(false); for (const s of all) { for (const p of s.props ?? []) p.visible = false; s.pair?.off(); } for (const f of cast.trio) f.visible = false; };
  off();
  const heads = figs => figs.map(f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); });
  const cams = Object.fromEntries(Object.entries(sc).map(([n, s]) => [n, (t, k) => { const c = s.cam(t, k); if (s.own) return c; const pos = c.pos.isVector3 ? c.pos : V(...c.pos), look = c.look.isVector3 ? c.look : V(...c.look);
    return s.figs ? Camera.fewSharp({ ...c, pos, look }, heads(s.figs), { behind: 4 }) : Camera.deepLens({ ...c, pos, look }, s.focus ?? pos.distanceTo(look), 8); }]));
  return {
    key: WAR_KEY, cams, faces: Object.fromEntries(WAR_SHOTS.map(n => [n, []])),
    subject: name => sc[name]?.subject,
    off, pairs: P,
    pose(name, t) { const s = sc[name]; if (!s) return false; off(); for (const c of s.crowds) c.show(true); s.pose(t); return true; },
  };
}
