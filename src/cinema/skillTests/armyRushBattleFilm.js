// Skill test for film/guides/ARMY_RUSH_BATTLE.md: two armies rushing at each other on open snow (armyRushBattleStory.js
// has the acts and the reference time each shot is held against). The battle is one plan (armyRushBattlePlan.js), played
// forward once by src/cinema/cineArmyBattle.js: every soldier, rider, blow, fall and arrow in this film is read from it,
// so a man who is down in one shot is down in every later one, and the lens of every wide travels with the battle's own
// fronts. The soldiers are instanced copies of polished figures of the series (cineArmy.createModelArmy; the horses
// copies of the game's horse of cineRide, its real gait baked once and played at each rider's own phase); the leaders
// are full figures with acting faces. The foundations are used as they stand: the `natural` look (a winter dawn, the sun
// low in the east), figures painted and plated by cineFigureSurface.js, faces of cineFaceAct.js, bodies of cineActing.js,
// the camera calls of cineShots.js.
//   ?plan        the battle from above (a map of every unit's route): the page draws it instead of the film
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { ARMY_RUSH_STORY as story, T as ST, FPS, CUT } from './armyRushBattleStory.js';
import { makeBattle, FIELD, PT, QI_INF, RD_INF, QI_ARCH, QI_CAV } from './armyRushBattlePlan.js';
import { createCams, CM, EAST, WEST, HALDOR_ROUTE, haldorAt, turnerOf, ridersAt, strikeBlows, rearOf } from './armyRushBattleMoves.js';
import { FIGHTS, scriptedOf, hiddenOf, createFights } from './armyRushBattleFights.js';
import { JOUST, passesOf, joustHidden, createJoust, cutPoses, cutAt } from './armyRushBattleJoust.js';
import { createRiders } from './armyRushBattleRiders.js';
import { CHASE, chasePasses, chaseHidden, createChase } from './armyRushBattleChase.js';
import * as S from '../cineSwordFight.js';
import * as AR from '../cineArchery.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from '../claudeStage.js';
import { createDirector } from '../claudeDirector.js';
import * as IF from '../ironFigure.js';
import { CAST_KIT, FACE_STYLE, shield as castShield, bow as castBow } from '../brokenCastGemini4.js';
import { haldor as haldorFig, mountainRaider } from '../brokenCastEp2.js';
import { createMinecraftSword, createMinecraftShield } from '../minecraftWeapons.js';
import { watchLayers } from '../../outfitLayers.js';
import { createLookRig, createLookProbe } from '../cineLook.js';
import { replacePaintedFace, faceScript } from '../cineFaceAct.js';
import { FACE, FACE_FADE, strikerKeys, struckKeys, mergeKeys, unknownFaces } from './armyRushBattleFaces.js';
import * as SF from '../cineFigureSurface.js';
import { createEpicSound } from '../epicSound.js';
import { wavBase64 } from '../claudeSound.js';
import { EXPRESSIONS } from '../claudeFace.js';
import { createModelArmy, crowdFigures, auditLooks } from '../cineArmy.js';
import { modelCrowd } from '../cineCrowd.js';
import { compactCast, compactPilot } from '../cineCompact.js';
import { auditCamera, hitStop } from '../cineCamera.js';
import { claimChecker } from '../cineStory.js';
import { whipIn, whipSmear, pushIn } from '../cineShots.js';
import * as A from '../cineActing.js';
import * as R from '../cineRide.js';
import * as AB from '../cineArmyBattle.js';
import { route } from '../cineGait.js';
import * as SET from './armyRushBattleSet.js';

const { person, SKIN } = CAST_KIT;
const PI = Math.PI, F = 1 / FPS, v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const PARAMS = new URLSearchParams(location.search);

// ------------------------------------------------------------------ the battle, played once
const t0Battle = performance.now();
// the three archers the lens comes close to (FR 10:11.63: three abreast, each at his own moment): full figures made archers by cineArchery
const HIDDEN = [...hiddenOf(), ...joustHidden(ST.cavRide, ST.cavLens), ...chaseHidden(ST.driven, ST.anvilWide)];
const BATTLE = makeBattle({ scripted: scriptedOf(), passes: [...passesOf(), ...chasePasses()], hidden: HIDDEN });
// (the three: of the front rank, the three nearest its middle who loose inside the archers' shot, each on his own frame)
// (an archer looses six volleys: the close archers' arrow is the one loosed inside their shot)
const closeArrow = id => BATTLE.arrows.find(a => a.by === id && a.t0 > ST.archers + .2 && a.t0 < ST.struck - .1);
const ARCHER_IDS = BATTLE.men.filter(m => m.unit === 'qiArch2' && m.row === 0).map(m => ({ m, a: closeArrow(m.id) })).filter(o => o.a).sort((p, q) => Math.abs(p.m.col - 5.5) - Math.abs(q.m.col - 5.5)).slice(0, 3).map(o => o.m.id);
HIDDEN.push(...ARCHER_IDS.map(id => ({ id, from: ST.archers - .6, to: ST.struck })));   // (the battle reads its hidden list as it is asked: their copies are left out while the full archers stand in)   // (the joust: a pass the battle is told, its two riders' copies hidden while the full mounts stand in)   // (the four close fights told to the battle: their contacts on the same frames, their men's copies hidden while the full figures stand in)
const TURNER_ID = turnerOf(BATTLE);   // (armyRushBattleMoves.js: the man of the rear rank the hammer's first cut from the saddle will strike)
const STRIKE = strikeBlows(BATTLE), BOWLED_ID = STRIKE.bowl ? BATTLE.men[STRIKE.bowl.to].id : null;   // (round 04: act VIII's cut and the man bowled over, from the battle's own blows)
const TURNER_AT = BATTLE.where(TURNER_ID, ST.turn), RIDERS_AT = ridersAt(BATTLE);   // (where he stands as he turns; the hammer he turns to)
HIDDEN.push({ id: TURNER_ID, from: ST.turn, to: ST.strikeWide });   // (on the cut: 0.05 s before it he appeared inside the high wide, check-film-motion on the final hold)
if (BOWLED_ID) HIDDEN.push({ id: BOWLED_ID, from: ST.strikeBowl, to: ST.strikeWide });   // (handed over on the cut: from 1.5 frames before it he appeared in the strike's view, check-film-motion)
const battleMs = Math.round(performance.now() - t0Battle);

// ------------------------------------------------------------------ set: open snow at dawn, spruce at the edges, white hills to the north
const GY = 3;
const stage = await createStage({ seed: 4417, chunks: 6, cine: true });
const { scene, put, fill } = stage;
const groundAt = () => GY;
const [X0, X1] = FIELD.x, [Z0, Z1] = FIELD.z;
// The place (armyRushBattleSet.js): the near land (relief, boulders, stands of spruce) is laid in blocks once the lenses
// are known (below, after createCams: nothing stands where a man, a horse or a lens goes); here the far land, the far
// spruce, the mountains and Yan's keep, the trodden snow and the falling snow. The stage's own ranges and clouds are not
// used (a pale blocky wall, and some 670 meshes); its ground plane under everything is snow.
Object.assign(stage, addSkyAndHorizon(stage, []), { groundAt });
stage.clouds.visible = false; stage.groundPlane.material.color.set(0xe9ecf2);
const FAR = SET.buildFarLand(stage, { GY });
const TRODDEN = SET.createTrodden(scene, BATTLE, { GY, end: PT.end }), SNOWFALL = SET.createSnowfall(scene);
// the two hosts' standards, behind their lines (laid with the near land)
function standard(x, z, c, h = 8) { for (let y = GY; y < GY + h; y++) put(x, y, z, B.SPRUCE_LOG); for (let y = GY + h - 3; y < GY + h; y++) { put(x + 1, y, z, c); put(x + 2, y, z, c); } }
// The scene's light: a winter dawn. The sun low in the east-south-east (the raiders' side: Qi faces into it, the raiders
// are lit from behind), a pale pink sky; `natural` with the time of the closest preset ('dusk': a low warm sun under a
// graded sky) and the sun put where this scene has it. No named look: nothing in the setup asks for one.
const SUN = { dir: [.55, .38, .74], color: '#ffd0a8', intensity: 2.7 };   // (south-east, 22 degrees up: both lines lit from the side; from the east the raiders' faces were black against it)
const BASE = { sun: SUN.dir, sunColor: 0xffd0a8, sunI: 2.7, hemiSky: 0xb8c8f0, hemiGround: 0xc8c4c8, hemiI: 1.25, top: 0x6a7ec8, horizon: 0xf2c8c0, glow: 0xffd8b8, fog: 0xe8d8e0, exposure: .95, hills: 0xd8dee8, focus: [0, 3, 0] };
applyLook(stage, BASE);
const rig = createLookRig(stage, { default: 'natural' });
const LOOK = subject => ({ name: 'natural', time: 'dusk', sun: SUN, subject });

// ------------------------------------------------------------------ cast: the leaders, on the foundations
const M_ = (c, cols, rows, kind, seed, over) => SF.mosaic(c, cols, rows, { kind, seed, over });
FACE_STYLE.human = true;
const LOOKS = {
  haldor: { skin: SKIN.light, iris: '#2a7e56', hair: ['#4a2b16', 0], beard: '#4a2b16', browThick: .44 },
  chief: { skin: '#a8845e', iris: '#9c3222', hair: ['#241c16', 0], beard: '#241c16', browThick: .5 },
};
const haldor = haldorFig(); SF.surfaceFigure(haldor, { skin: LOOKS.haldor.skin });
replacePaintedFace(haldor, LOOKS.haldor, IF.paintedFace); haldor.userData.skin = LOOKS.haldor.skin;
const chief = mountainRaider(7); chief.name = 'chief'; SF.surfaceFigure(chief, { skin: LOOKS.chief.skin });
replacePaintedFace(chief, LOOKS.chief, IF.paintedFace); chief.userData.skin = LOOKS.chief.skin;
// (the chief's horned hood stays; a fur mantle over the shoulders marks him out of his men)
SF.pauldrons(chief, { base: '#5a4636', mid: '#6e5a46', plateC: '#8a7660', glow: null, seed: 41 });
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
// the leaders' weapons: the game's items, held under the guard, the right way round (film/README.md guideline 6)
for (const f of [haldor, chief]) for (const k of ['sword', 'axe']) if (f.props[k]) { f.props[k].removeFromParent(); f.props[k] = null; }
async function arm(f, hand, item, length) { f.props.weapon = await createMinecraftSword(f['hand' + hand], item, { length, depth: .06, hand, metalness: .26, roughness: .62 }); f.props.tip = tipOf(f.props.weapon, length); if (!/axe/.test(item)) A.gripAtGuard?.(f.props.weapon); IF.wristFists?.(f); return f; }
await Promise.all([arm(haldor, 'R', 'golden_sword', 1.05), arm(chief, 'R', 'iron_axe', 1.0)]);
if (haldor.props.cape) haldor.props.cape.traverse(o => { o.userData.compact = false; });
const leads = [haldor, chief];
for (const a of leads) scene.add(a);

// ------------------------------------------------------------------ the soldiers: one polished figure each, copied
const NAVY = '#1b47a4', GOLD = '#d8aa38', PELT = ['#6e5a46', '#5e5448'];
const cloth = (c, skin, seed) => ({ legs: M_('#2a2c36', 4, 12, 'cloth', seed), sleeve: M_(c, 4, 12, 'cloth', seed + 1), front: M_(c, 8, 12, 'cloth', seed + 2, g => g.r(.375, 0, .25, 1 / 12, skin)), side: M_(c, 5, 12, 'cloth', seed + 3), back: M_(c, 8, 12, 'cloth', seed + 4) });
const ARMY_TEMPLATES = []; window.__armyTemplates = ARMY_TEMPLATES;
async function qiSoldier(name, { bow = false, rider = false, template = true, seed = 0 } = {}) {
  const skin = SKIN.villager, c = bow ? '#2a4c94' : NAVY;
  const f = person({ name, skin, robe: c, skirt: false, tall: 1, boot: '#2a1c14', hand: '#3a2a20', ...cloth(c, skin, bow ? 70 : rider ? 80 : 60),
    face: { iris: '#3a6a8a', brow: '#2a1a12' },
    extras: g => { if (bow) SF.hood(g, '#24406e', { edge: '#4a6290' }); else SF.helmet(g, { glow: null, crest: rider, seed: 3 }); SF.breastplate(g, { glow: null, seed: 11 }); if (!bow) SF.pauldrons(g, { glow: null, k: .85, seed: 5 }); SF.cuffs(g, { kind: 'leather', colour: '#3a2a20', band: '#5a4634' }); SF.belt(g, { colour: '#2a1c14', buckle: GOLD }); } });
  SF.surfaceFigure(f, { skin, floor: !template });
  if (bow) { f.props.bow = castBow(f.handL, '#4a2c14'); f.props.bow.rotation.set(-PI / 2, 0, 0); }
  else { f.props.weapon = await createMinecraftSword(f.handR, 'iron_sword', { length: 1.0, depth: .06, hand: 'R', metalness: .26, roughness: .62 }); f.props.tip = tipOf(f.props.weapon, 1.0); if (template) A.gripAtGuard?.(f.props.weapon);   // (not for a close fight's full figures: the sword kit solves a hand-held blade, as the study's box figures hold it; with the grip under the guard F1's cut went 16 cm through the board)
    if (!rider) f.props.shield = createMinecraftShield(f.handL, { width: .6, height: .9, gripGap: .125 }); }
  if (template) ARMY_TEMPLATES.push({ fig: f, weapon: bow ? 'bow' : 'sword', kind: rider ? 'horse' : 'foot' });
  return f;
}
// the raiders seen close (the turner, the close fights', the joust's) get an acting face a viewer can read: eyes with whites,
// brows and a mouth on the clean skin (FACIAL_ACTING), the beard a warm brown; the kit's face is a dark band of warpaint
// over a near-black beard, which read as a dark block (the lead's note of 2026-11-27, (d))
const RAIDER_FACE = k => ({ skin: ['#a8845e', '#9c7a56', '#b08c66', '#a07e5a'][k % 4], iris: '#7a3a1e', hair: ['#3a2a1c', 0], beard: ['#5a3e28', '#4e3622', '#644630', '#563a26'][k % 4], browThick: .5 });
async function raider(name, { rider = false, template = true, seed = 0 } = {}) {
  const f = mountainRaider(rider ? 5 : 2); f.name = name;   // (round 04: the copies' own variant, close or not: variants 1 and 3 wear the other pelt, so a
  // raider seen close changed colour when his copy took over, the lead's note of 19:10; a close raider is his own by his face)
  for (const k of ['axe', 'sword']) if (f.props[k]) { f.props[k].removeFromParent(); f.props[k] = null; }
  SF.surfaceFigure(f, { skin: '#a8845e', floor: !template });
  if (!template) { replacePaintedFace(f, RAIDER_FACE(seed), IF.paintedFace); f.userData.skin = RAIDER_FACE(seed).skin; }
  f.props.weapon = await createMinecraftSword(f.handR, rider ? 'iron_sword' : 'stone_sword', { length: 1.0, depth: .06, hand: 'R', metalness: .26, roughness: .62 }); f.props.tip = tipOf(f.props.weapon, 1.0); if (template) A.gripAtGuard?.(f.props.weapon);   // (not for a close fight's full figures: the sword kit solves a hand-held blade, as the study's box figures hold it; with the grip under the guard F1's cut went 16 cm through the board)
  if (rider && f.props.shield) { f.props.shield.removeFromParent(); f.props.shield = null; }
  // (a raider seen close carries the game's shield in his fist, as the Qi men and the joust's raider do and as the sword kit's solve and the study hold
  // a board: the kit's round shield on his forearm stood where F2's rising cut passed, 77 cm through it on the contact frame, b3's audit)
  else if (!template && f.props.shield) { f.props.shield.removeFromParent(); f.props.shield = createMinecraftShield(f.handL, { width: .6, height: .9, gripGap: .125 }); }
  if (template) ARMY_TEMPLATES.push({ fig: f, weapon: 'sword', kind: rider ? 'horse' : 'foot' });
  return f;
}
// the eight men of the close fights: full figures dressed as the copies are (the same builders, their own looks), each with an acting body
const FIGHTERS = {}; for (const [k, fg] of FIGHTS.entries()) { const q = await qiSoldier(`qi ${fg.id}`, { template: false, seed: k }), r = await raider(`raider ${fg.id}`, { template: false, seed: k }); q.props.shield ??= createMinecraftShield(q.handL, { width: .6, height: .9, gripGap: .125 }); FIGHTERS[fg.id] = { q, r }; }
const archerFigs = []; for (const [k] of ARCHER_IDS.entries()) { const f = await qiSoldier(`qi archer ${k}`, { bow: true, template: false, seed: k }); f.props.bow?.removeFromParent(); f.props.bow = null; archerFigs.push(f); }
// the joust's two riders, full figures on the game's horses (Qi's 1.42, the raiders' mountain horse 1.22)
const JQ = await qiSoldier('qi rider (joust)', { rider: true, template: false }), JR = await raider('raider rider (joust)', { rider: true, template: false, seed: 2 });
JR.props.shield = createMinecraftShield(JR.handL, { width: .6, height: .9, gripGap: .125 }); JR.props.shield.userData.face = .185;
// (round 04, the lead's note of 19:10: a full mount wears the coat and blaze of the copy it stands in for, so a horse does not change its coat
// when a copy takes over: the copies of a side take coat k % 4 by their place k among the side's riders, the blaze by the coat's)
const RIDER_UNITS = { qiRiders: [...QI_CAV, 'qiChamp', 'qiChase'], rdRiders: ['rdCav', 'rdChamp'] };
const HORSES = { qiRiders: { size: 1.42, coats: ['gray', 'chestnut', 'white', 'creamy'] }, rdRiders: { size: 1.22, coats: ['darkbrown', 'brown', 'black', 'chestnut'] } };
const COAT_OF = new Map(); for (const side of ['qiRiders', 'rdRiders']) BATTLE.men.filter(m => RIDER_UNITS[side].includes(m.unit)).forEach((m, k) => { const ci = k % HORSES[side].coats.length; COAT_OF.set(m.id, { coat: HORSES[side].coats[ci], marking: ci % 2 }); });
const looksOf = id => COAT_OF.get(id) ?? {};
const JH = { q: R.createRideHorse({ name: 'joust horse (Qi)', size: 1.42, ...looksOf(JOUST.q) }), r: R.createRideHorse({ name: 'joust horse (raider)', size: 1.22, ...looksOf(JOUST.r) }) };
for (const h of Object.values(JH)) { h.visible = false; scene.add(h); }
// the raider at the back of the right block who turns to the riders behind him (a full figure in place of his copy in that shot)
const TURNER = await raider('raider (turns)', { template: false, seed: 5 });
// the man the hammer's horse bowls over: his own figure (round 04 played him with F1's raider, killed at 33.3 and on his feet again at 40.6)
const BOWLED_FIG = await raider('raider (bowled over)', { template: false, seed: 7 });
const fighters = [...Object.values(FIGHTERS).flatMap(o => [o.q, o.r]), ...archerFigs, JQ, JR, TURNER, BOWLED_FIG];
for (const f of fighters) { f.visible = false; scene.add(f); }
const TPL = { qiFoot: await qiSoldier('qi soldier'), qiArcher: await qiSoldier('qi archer', { bow: true }), qiRider: await qiSoldier('qi rider', { rider: true }), qiRiderDown: await qiSoldier('qi rider', { rider: true }), rdFoot: await raider('raider'), rdRider: await raider('raider rider', { rider: true }), rdRiderDown: await raider('raider rider', { rider: true }) };
const units = Object.fromEntries(BATTLE.units.map(u => [u.id, u]));
const sizeOf = u => units[u].slots.length;
// the horse of each side, drawn together: Qi's two troops and its champion; the raiders' troop and theirs
// ------------------------------------------------------------------ the frame's cost: a crowd the lens cannot see is not drawn
// (check-theater-draws on bundle 1: 600-950 draws a frame against a budget of 700. A crowd is one instanced mesh a segment with
// frustumCulled off, so a crowd behind the lens or with nobody in it still cost its 12-20 draws. Each crowd's meshes are noted as
// it is made; each frame they get a bounding sphere round the men or horses they draw, and three culls them by the lens, and a
// mesh with no copy in it is not drawn at all.)
const CULL = {};
// (each army's merged materials get the surface skill's floor, as createSurfacedArmy gives it: no face or cloth of a copy goes black)
function noted(key, make) { const before = new Set(scene.children), out = make(); CULL[key] = { meshes: scene.children.filter(o => !before.has(o) && o.isInstancedMesh), pts: [] }; SF.floorMaterials(CULL[key].meshes); return out; }
function cullAll(pad = 3) {
  for (const c of Object.values(CULL)) {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const [x, z] of c.pts) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    const any = c.pts.length > 0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, r = Math.hypot(x1 - x0, z1 - z0) / 2 + pad;
    for (const m of c.meshes) { m.visible = any && m.count > 0; if (!any) continue; m.frustumCulled = true; (m.boundingSphere ??= new T.Sphere()).center.set(cx, GY + 1, cz); m.boundingSphere.radius = r; }
    c.pts.length = 0;
  }
}
// the foot drawn by kind, not by unit: one crowd for Qi's three blocks and its band, one for the archers, one for the raiders'
// blocks and band (check-theater-draws, round 03: a crowd costs its 12-20 instanced meshes and their shadows whatever it holds;
// drawn by unit, the wide shots took 711-917 draws a frame against 700)
const FOOT_KINDS = { qiFoot: [...QI_INF, 'qiSkirm'], qiArch: [...QI_ARCH], rdFoot: [...RD_INF, 'rdSkirm'] };
const kindSize = k => FOOT_KINDS[k].reduce((a, u) => a + sizeOf(u), 0);
const ARMIES = {
  qiFoot: noted('qiFoot', () => createModelArmy(scene, { n: kindSize('qiFoot'), figure: () => TPL.qiFoot, weapon: 'sword', faceSets: EXPRESSIONS, expressions: ['shock', 'angry', 'grim', 'pain'] })),
  qiArch: noted('qiArch', () => createModelArmy(scene, { n: kindSize('qiArch'), figure: () => TPL.qiArcher, weapon: 'bow', faceSets: EXPRESSIONS, expressions: ['shock', 'angry', 'grim', 'pain'] })),
  rdFoot: noted('rdFoot', () => createModelArmy(scene, { n: kindSize('rdFoot'), figure: () => TPL.rdFoot, weapon: 'sword', faceSets: EXPRESSIONS, expressions: ['shock', 'angry', 'grim', 'pain'] })),
  qiRiderDown: noted('qiRiderDown', () => createModelArmy(scene, { n: RIDER_UNITS.qiRiders.reduce((a, u) => a + sizeOf(u), 0), figure: () => TPL.qiRiderDown, weapon: 'sword', faceSets: EXPRESSIONS, expressions: ['shock', 'angry', 'grim', 'pain'] })),
  rdRiderDown: noted('rdRiderDown', () => createModelArmy(scene, { n: RIDER_UNITS.rdRiders.reduce((a, u) => a + sizeOf(u), 0), figure: () => TPL.rdRiderDown, weapon: 'sword', faceSets: EXPRESSIONS, expressions: ['shock', 'angry', 'grim', 'pain'] })),
};
window.__armies = Object.entries(ARMIES).map(([k, a]) => ({ weapon: k === 'qiArch' ? 'bow' : 'sword', kind: 'foot', army: a }));

// ------------------------------------------------------------------ the riders: the game's horse (cineRide) with its real gait, baked once a stride and copied
// The horses: Qi's 1.42 (the user, 2026-11-27: the northern horses a little smaller, so a soldier can vault onto them at war; 1.42 is
// the most every northern soldier, the smallest 0.97 tall, can vault onto with a margin: the horse-riding builder's measure), the raiders' mountain horses 1.22, smaller still, so the two cavalries read as different.
const HORSE_SEGS = h => ({ body: h.body, neck: h.neck, skull: h.skull, tail: h.tail[0], ...Object.fromEntries(h.limbs.flatMap((L, i) => [[`leg${i}`, L.g], [`low${i}`, L.low], [`hoof${i}`, L.hoof.parent === L.low ? L.hoof : L.hoof]])) });
const RIDER_SEGS = ['hips', 'torso', 'pelvis', 'chest', 'head', 'armL', 'foreL', 'handL', 'fistL', 'armR', 'foreR', 'handR', 'fistR', 'legL', 'shinL', 'legR', 'shinR'];
// round 04 (critic 1, F3): the riders the lens comes close to are full mounts (armyRushBattleRiders.js): a pool of riders dressed as the copies
// are, each on the game's horse of his army's size, standing in for whichever copy a shot sees largest (its copy left out meanwhile)
const POOLS = { qi: [], rd: [] };
for (let k = 0; k < 5; k++) POOLS.qi.push({ rider: await qiSoldier(`qi rider ${k}`, { rider: true, template: false, seed: 20 + k }), horse: R.createRideHorse({ name: `qi horse ${k}`, coat: HORSES.qiRiders.coats[k % HORSES.qiRiders.coats.length], size: HORSES.qiRiders.size, marking: (k % HORSES.qiRiders.coats.length) % 2 }), coat: HORSES.qiRiders.coats[k % HORSES.qiRiders.coats.length] });
for (let k = 0; k < 3; k++) POOLS.rd.push({ rider: await raider(`raider rider ${k}`, { rider: true, template: false, seed: 6 + k }), horse: R.createRideHorse({ name: `raider horse ${k}`, coat: HORSES.rdRiders.coats[k % HORSES.rdRiders.coats.length], size: HORSES.rdRiders.size, marking: (k % HORSES.rdRiders.coats.length) % 2 }), coat: HORSES.rdRiders.coats[k % HORSES.rdRiders.coats.length] });
// the horse-archer (HORSE_RIDING act IV: a bow from the archery kit, no sword) and the raider he shoots out of his saddle
const CH = { archer: { rider: await qiSoldier('qi horse-archer', { rider: true, template: false, seed: 31 }), horse: R.createRideHorse({ name: 'horse-archer\'s horse', size: HORSES.qiRiders.size, ...looksOf(CHASE.archer) }) },
  victim: { rider: await raider('raider rider (shot)', { rider: true, template: false, seed: 9 }), horse: R.createRideHorse({ name: 'raider horse (shot)', size: HORSES.rdRiders.size, ...looksOf(CHASE.victim) }) } };
{ const f = CH.archer.rider; f.props.weapon?.removeFromParent(); f.props.weapon = null; f.props.tip = null; }
const MOUNTED = [...POOLS.qi, ...POOLS.rd, CH.archer, CH.victim];
// the captain of the right archer block, behind its front rank in the archers' shot: his sword up, then down on the order, and the rank looses
// 0.2-0.5 s after it (ARCHERY.md, a rank on a captain's order: archery III's `rankOrder`; the battle's volley is already timed from its order,
// `volleys`' t, with its ripple after it). Not a man of the battle: he stands only in that shot. (Critic 1's F12: "no captain, no order".)
let CAPTAIN = null;
try { const fig = await qiSoldier('qi captain of archers', { template: false, seed: 41 }); fig.visible = false; scene.add(fig); CAPTAIN = { fig }; } catch (e) { console.error('the captain of the archers:', e); }
for (const m of MOUNTED) { m.rider.visible = m.horse.visible = false; scene.add(m.rider, m.horse); }
const D0 = await createDirector({ story, stage, cast: [...leads, ...fighters, ...MOUNTED.map(m => m.rider), ...(CAPTAIN ? [CAPTAIN.fig] : [])], audioDir: null });
// the close fights, stood by the sword kit on the battle's own pairs (armyRushBattleFights.js)
const FI = createFights(FIGHTERS, { battle: BATTLE, GY, pose: (fig, w, t, q) => D0.act(fig, w, t, q) });
// the joust, stood by the horse test's solve on the battle's own two riders (armyRushBattleJoust.js)
const JOUSTED = createJoust({ q: { horse: JH.q, rider: JQ }, r: { horse: JH.r, rider: JR }, battle: BATTLE, t: JOUST.t, groundAt, pose: (fig, w, t, q) => D0.act(fig, w, t, q) });
const actPose = (fig, w, t, q) => D0.act(fig, w, t, q);
const RIDERS = createRiders({ battle: BATTLE, pools: POOLS, groundAt, pose: actPose, hidden: HIDDEN, coatOf: id => COAT_OF.get(id)?.coat });
// the shot from the saddle as the raider horse breaks (armyRushBattleChase.js: HORSE_RIDING act IV)
const CHASED = createChase({ archer: CH.archer, victim: CH.victim, battle: BATTLE, from: ST.driven, to: ST.anvilWide, groundAt, pose: actPose, root: scene, carryFrom: ST.chaseDown });
// ---- IV: the strike on the backs as HORSE_RIDING act VIII (critic 1, F7). The cut: the battle's first blade from a saddle into a man of the
// rear rank (strikeBlows), on full figures: the rider is a full mount on his copy's track, the man is the raider who turned; the arm is aimed
// (the horse test's solve) until the blade's last tenth is at the top of the man's head, the man is put under it (a step, as he turns), and
// then moved until the blade is 3-7 cm in him; he goes down where he stands (cineActing.collapse). The man bowled over by a horse's shoulder
// (the battle's 'shove') is a full figure thrown by the sword kit's knockdown (a shove throws; a blade does not).
const TURN_OFF = { x: 0, z: 0 }, turnerPose = A.posesFor(TURNER), TURN_STEP_AT = [1.1, 1.7];   // (his step to where the blade lands: two strides
// from 1.1 s after the turn's start, facing the way he walks, then turned back to the rider on the spot. Taken while he turned (0.33 s) his body went
// 1.8 m/s on feet that carried 0.9 (hold b2); over 0.75 s while facing the rider he walked 62 degrees off his facing (hold b3, check-film-motion).
// Between the turn's shot and the strike's he faces the rider in both)
let CUTTER = null, CUT_FALL = null, CUT_TC = null, CUT_POSES = null, cutArm = () => ({}), BOWL = null, CUT_DEPTH = null, TURN_STEP = null;
const frameAt = t => Math.round(t * FPS) / FPS;
if (STRIKE.cut) {
  const tc = CUT_TC = frameAt(STRIKE.cut.t);
  CUTTER = RIDERS.assign({ id: BATTLE.men[STRIKE.cut.by].id, side: 'qi', from: ST.strike, to: ST.strikeBowl, hands: 'left', carry: false, extra: t => cutArm(t) });
}

// the archers: each stands where the battle has him, side-on to the man (or the snow) his arrow ends in, drawn from the
// shot's first frame (take: false) and held, loosed on the battle's own release; his arrow flies by cineArchery to the
// battle's point and is handed over there to the battle's arrow, which stays in the man (or the ground)
let archerT = 0;
const sideOn = (from, to) => Math.atan2(to[1] - from.z, -(to[0] - from.x));   // (archeryMoves.js: the bow hand toward the target)
const ARCHERS = archerFigs.map((fig, k) => {
  const id = ARCHER_IDS[k], arrow = closeArrow(id), w = BATTLE.where(id, arrow.t0), yaw = sideOn(w, [arrow.to[0], arrow.to[2]]);
  const archer = AR.createArcher(fig, { hand: 'L', root: scene, pose: q => { const { x, z, yaw: y, phase = 0, stride = 0, run, ...rest } = q; D0.act(fig, { x, z, yaw: y, phase, stride, run }, archerT, rest); } });
  const R = A.resolve(fig, { x: w.x, z: w.z, yaw, y: GY }, { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] });
  const body = t => ({ ...R.q, x: R.x, z: R.z, yaw: R.yaw, y: GY, lean: .012 * Math.sin(t * 1.7 + k), tilt: .01 * Math.sin(t * 1.3 + k * 2) });
  const seq = archer.shots([{ release: AR.releaseAt(arrow.t0), time: arrow.T, target: [arrow.to[0], GY + arrow.to[1], arrow.to[2]], beats: { take: false, hold: 16 + 4 * k }, bodyAt: body, then: 'hold', name: `${id}: the volley` }]);
  return { id, fig, archer, seq, body, arrow };
});
AR.solveShots(ARCHERS.map(a => a.seq));
// the captain's order: the volley of the close archers is the battle's (qiArch2's at PT.volley + 0.12, its ripple 0.2-0.5 s after); his arm comes down on it
if (CAPTAIN) try {
  const fig = CAPTAIN.fig, P = A.posesFor(fig), ORDER = Math.min(...ARCHERS.map(a => a.arrow.t0)) - .3, at = ARCHER_IDS.map(id => BATTLE.where(id, ST.archers)), mx = at.reduce((s, w) => s + w.x, 0) / at.length, mz = at.reduce((s, w) => s + w.z, 0) / at.length;
  const stand = A.idle(13, { base: P.heroStand, kinds: ['glance'], energy: .5, alive: 1.2, arms: .3, carry: 'R' });
  const up = { ...P.commandRaise, ...A.reach(fig, P.commandRaise, { side: 'R', toward: [.08, 1, .12], extend: 1, blade: 'arm' }) };
  const low = { ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [.3, -.6, .5], extend: .95, blade: [.3, -.4, .85] }) };
  const fwd = { ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [.12, -.2, 1], extend: 1, blade: 'arm' }), lean: .12 };
  // where he stands: the free ground (1.2 m or more from every man of the battle over the shot) nearest a place 2.5 m behind the close archers and 1 m
  // to their lens's side, so the lens sees him over their shoulders (the archers' lens stands south-east of them)
  let best = null; for (let dx = -4; dx <= 1; dx += .5) for (let dz = -1; dz <= 5; dz += .5) { const x = mx + dx, z = mz + dz; let clear = Infinity; for (let t = ST.archers - .6; t < ST.struck; t += .3) for (const m of BATTLE.men) { const s = BATTLE.where(m.idx, t), d = Math.hypot(s.x - x, s.z - z); if (d < clear) clear = d; } if (clear < 1.2) continue; const want = Math.hypot(dx + 2.5, dz - 1.0);   /* (2.5 m behind them and 1 m to the lens's side: at 2.5 m to it he stood just out of its frame, hold b1) */ if (!best || want < best.want) best = { x, z, want, clear }; }
  CAPTAIN.order = ORDER; CAPTAIN.mark = { x: best?.x ?? mx - 2.2, z: best?.z ?? mz + 2.5, yaw: EAST }; CAPTAIN.clear = best?.clear ?? null;
  CAPTAIN.act = A.act(fig, { base: stand, beats: [{ name: 'draw!', at: ORDER - .5, wind: low, hit: up, anticipation: 5, top: 1, strike: 3, hold: 10, settle: 0, then: up, show: false }, { name: 'loose!', at: ORDER, wind: up, hit: fwd, anticipation: 2, top: 0, strike: 3, hold: 10, settle: 14, then: fwd, show: false }] });
  // (round 05, critic 2's U5: he orders the first volley too, the one "The archers make ready" and "the archers' first volley" show: in front of the
  // right unit's corner on the lens's side, on the free ground nearest it over both shots)
  const first = BATTLE.arrows.filter(a => String(a.by).startsWith('qiArch2') && a.t0 < ST.rdCav).map(a => a.t0);
  if (first.length) { const ORDER1 = Math.min(...first) - .3, [ax, az] = FIELD.qiArch2; let b1 = null;
    for (let dx = 1; dx <= 5; dx += .5) for (let dz = -4; dz <= 1; dz += .5) { const x = ax + dx, z = az + dz; let clear = Infinity; for (let t = ST.cavGo; t < ST.rdCav; t += .3) for (const m of BATTLE.men) { const w = BATTLE.where(m.idx, t); clear = Math.min(clear, Math.hypot(w.x - x, w.z - z)); } if (clear < 1.2) continue; const want = Math.hypot(dx - 2.5, dz + 2); if (!b1 || want < b1.want) b1 = { x, z, want, clear }; }
    CAPTAIN.order1 = ORDER1; CAPTAIN.mark1 = { x: b1?.x ?? ax + 2.5, z: b1?.z ?? az - 2, yaw: EAST };
    CAPTAIN.act1 = A.act(fig, { base: stand, beats: [{ name: 'draw!', at: ORDER1 - .5, wind: low, hit: up, anticipation: 5, top: 1, strike: 3, hold: 10, settle: 0, then: up, show: false }, { name: 'loose!', at: ORDER1, wind: up, hit: fwd, anticipation: 2, top: 0, strike: 3, hold: 10, settle: 14, then: fwd, show: false }] }); }
} catch (e) { console.error('the captain of the archers:', e); CAPTAIN = null; }
// his face (FACIAL_ACTING): the set jaw of a man holding the line, then, as the hooves come up behind him and he turns, fear
/** One stride of a gait, baked: for `n` samples over the stride, each segment's matrix relative to the horse's root. */
function bakeStride(horse, rider, gait, { n = 48 } = {}) {
  const v0 = R.gaitSpeed(gait, horse.size), Ts = R.strideTime(v0, horse.size), L = v0 * 6;
  const path = R.ridePath([[0, 0, 0], [6, L, 0]], { groundAt: () => 0, horse });
  const mount = R.createMount(horse, rider, q => { const { x, z, yaw, ...rest } = q; D0.act(rider, { x, z, yaw, phase: 0, stride: 0 }, 0, rest); });
  const hs = HORSE_SEGS(horse), hk = Object.keys(hs), rk = RIDER_SEGS.filter(k => rider[k]);
  const out = { gait, v: v0, T: Ts, len: v0 * Ts, n, horse: [], rider: [], hk, rk };
  const inv = new T.Matrix4(), m = new T.Matrix4();
  for (let i = 0; i < n; i++) {
    // (the left hand on the reins and the sword in the right, as the joust's riders: with both hands on the reins the cast figure's
    // chest came out NaN in every baked frame, and every copy lost its chest, arms and head: round-02/look/rider-probe.json)
    const t = 3 + Ts * i / n, st = path.at(t); mount.ride(st, { path, hands: 'left' }); horse.updateMatrixWorld(true); rider.updateMatrixWorld(true);
    // the root: where the horse is and which way it faces on the ground (its body's rise and pitch stay in the segments)
    inv.makeRotationY(st.yaw).setPosition(st.x, 0, st.z).invert();
    out.horse.push(Object.fromEntries(hk.map(k => [k, m.multiplyMatrices(inv, hs[k].matrixWorld).clone()])).valueOf());
    out.rider.push(Object.fromEntries(rk.map(k => [k, m.multiplyMatrices(inv, rider[k].matrixWorld).clone()])));
    out.horse[i].__root = m.multiplyMatrices(inv, horse.matrixWorld).clone(); out.rider[i].__root = m.multiplyMatrices(inv, rider.matrixWorld).clone();
  }
  // (the copies take only the hips from the bake: the template's chest and all on it come out NaN once a crowd has been made from it,
  // round-02/look/rider-probe.json, which is why the rider copies are a seated foot army and not the bake's segments)
  const bad = ['hips'].filter(k => out.rider.some(f => f[k].elements.some(x => !Number.isFinite(x)))); if (bad.length) console.error(`bakeStride: ${gait} of a horse of ${horse.size}: the rider's ${bad.join(', ')} not finite`);
  out.bad = bad;
  return out;
}
const RIDE = {}, RIDERS_CROWD = {};
for (const side of ['qiRiders', 'rdRiders']) {
  const H = HORSES[side], n = RIDER_UNITS[side].reduce((a, u) => a + sizeOf(u), 0), tplRider = side === 'qiRiders' ? TPL.qiRider : TPL.rdRider;   // (each side's troops and champion drawn together)
  const cycles = {}, crowds = [];
  // a crowd per coat; the bake from a horse of that size (the coat changes nothing of the gait)
  for (const [ci, coat] of H.coats.entries()) {
    const h = R.createRideHorse({ name: `${side} horse ${coat}`, coat, size: H.size, marking: ci % 2 }); scene.add(h);
    // (the rider copies: the rider template as a foot army, each copy drawn seated (cineArmy's `seated`: the mounted copies' legs) with his
    // hips where the kit's seat puts them in the baked stride (cineRide.createMount -> seatRider). Round 02's first try drew every segment from
    // the bake's matrices, and the chest and all on it came out NaN in every copy: round-02/look/rider-probe.json.)
    if (ci === 0) { RIDERS_CROWD[side] = noted(`${side}:riders`, () => createModelArmy(scene, { n, figure: () => tplRider, weapon: 'sword', faceSets: EXPRESSIONS, expressions: ['shock', 'angry', 'grim', 'pain'] })); RIDERS_CROWD[side].hipUp = (tplRider.legLen + (tplRider.spec?.hipLift ?? 0)) * tplRider.scale.x;
      for (const g of ['walk', 'trot', 'canter', 'gallop']) cycles[g] = bakeStride(h, tplRider, g); }
    h.pose(R.standState(H.size)); h.position.set(0, 0, 0); h.rotation.set(0, 0, 0); h.updateMatrixWorld(true);
    crowds.push(noted(`${side}:${ci}`, () => modelCrowd(scene, h, Math.ceil(n / H.coats.length), { segments: HORSE_SEGS(h) })));
  }
  RIDE[side] = { H, cycles, crowds, riders: RIDERS_CROWD[side] };
}
/** The two gaits a horse of this size is between at a speed and how far (cineRide.gaitAt: the kit's own bands and blend): [[gait, weight], ...]. */
const gaitsFor = (vv, size) => { const w = R.gaitAt(vv, size).w, out = []; for (const g of ['walk', 'trot', 'canter', 'gallop']) { const k = g === 'walk' ? w.walk + w.stand : w[g]; if (k > .01) out.push([g, k]); } return out.length ? out : [['walk', 1]]; };
/** A baked stride's frame at u (0-1), read between its two nearest samples (round 03 read the nearer one: the legs held still a frame or jumped two samples). */
const _ma = new T.Matrix4();
const lerpM = (out, a, b, k) => { const e = out.elements, x = a.elements, y = b.elements; for (let i = 0; i < 16; i++) e[i] = x[i] + (y[i] - x[i]) * k; return out; };
const addM = (out, a, k) => { const e = out.elements, x = a.elements; for (let i = 0; i < 16; i++) e[i] += x[i] * k; return out; };
function strideFrame(cycs, u0Of, keys, which) { // the weighted blend of each gait's frame (cycs: [[cycle, weight]]), segment by segment
  const out = {}; for (const key of keys) { const m = (out[key] = new T.Matrix4()); m.elements.fill(0); for (const [cyc, w] of cycs) { const u = u0Of(cyc) * cyc.n, i0 = Math.floor(u) % cyc.n, i1 = (i0 + 1) % cyc.n, f = u - Math.floor(u); addM(m, lerpM(_ma, cyc[which][i0][key], cyc[which][i1][key], f), w); } }
  return out; }
/** How fast a copy's heading turns (rad/s), over half a second of the battle's record (its steering's jostle in a mass is not a turn). */
const turnOf = (idx, t) => { const a = BATTLE.horseOf(idx, t - .25), b = BATTLE.horseOf(idx, t + .25); return Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw)) / .5; };
const _root = new T.Matrix4(), _q = new T.Quaternion(), _p = new T.Vector3(), _s = new T.Vector3(1, 1, 1), _Y = new T.Vector3(0, 1, 0), _e = new T.Euler(), _off = new T.Vector3();
const pools = { horse: [], rider: [] };
const mat4 = (pool, i) => (pool[i] ??= new T.Matrix4()), _hip = new T.Matrix4();
function drawRiders(t) {
  let mi = 0;
  for (const side of ['qiRiders', 'rdRiders']) {
    const Rd = RIDE[side], lists = Rd.crowds.map(() => []), rlist = [], downList = [];
    BATTLE.men.filter(m => RIDER_UNITS[side].includes(m.unit)).forEach((m, k) => {
      const s = BATTLE.state(m.idx, t), h = BATTLE.horseOf(m.idx, t);
      if (s.hidden) return;
      // (round 04, critic 1's F3 and gap A, kept small: the two gaits the kit's bands put the horse between, blended by the kit's own weights; each
      // stride read between its samples (48 a stride); the horse rolled into its turn by the kit's own formula (cineRide.ridePath: atan(v / pace * turn / 9.8),
      // at most 30 degrees); the rider leaning by the gait as the kit's seat leans him (seatRider: .04 at a walk to .3 at the gallop) and with the roll)
      const pace = Rd.H.size / R.GAIT_SIZE, cycs = (h.speed < .3 ? [['walk', 1]] : gaitsFor(h.speed, Rd.H.size)).map(([g, w]) => [Rd.cycles[g], w]), u0Of = cyc => (h.speed < .3 ? .05 + .05 * Math.sin(t * (.8 + .3 * ((k * 7) % 5) / 5) + k * 1.9) : ((h.phase / cyc.len) % 1 + 1) % 1);   // (round 05, critic 2's R2: a standing horse shifts its weight, each its own beat; it stood frozen in its walk's first frame)
      const fr = strideFrame(cycs, u0Of, [...cycs[0][0].hk, '__root'], 'horse'), rf = strideFrame(cycs, u0Of, ['hips'], 'rider');
      const roll = clamp(Math.atan(h.speed / pace * turnOf(m.idx, t) / 9.8), -.45, .45) * clamp((h.speed - 1) / 3), gw = R.gaitAt(Math.max(0, h.speed), Rd.H.size).w;
      _e.set(0, h.yaw, roll, 'YXZ'); _q.setFromEuler(_e); _p.set(h.x, GY, h.z); const root = mat4(pools.horse, mi++).compose(_p, _q, _s);
      const world = {}; for (const key of cycs[0][0].hk) world[key] = (world[key] = new T.Matrix4()).multiplyMatrices(root, fr[key]);
      lists[k % lists.length].push({ root: new T.Matrix4().multiplyMatrices(root, fr.__root), world }); CULL[`${side}:${k % lists.length}`].pts.push([h.x, h.z]); if (h.ridden) CULL[`${side}:riders`].pts.push([h.x, h.z]);
      if (h.ridden) { const hip = _hip.multiplyMatrices(root, rf.hips).elements, fast = clamp((h.speed / pace - 6) / 4), lean = .04 * (gw.stand + gw.walk) + .1 * gw.trot + .16 * gw.canter + .3 * gw.gallop;
        // (his root below his hips by his legs' length, turned with his lean and the roll, so his hips stay on the saddle)
        _e.set(-lean, h.yaw, roll, 'YXZ'); _off.set(0, Rd.riders.hipUp, 0).applyEuler(_e);
        rlist.push({ x: hip[12] - _off.x, z: hip[14] - _off.z, y: hip[13] - _off.y, yaw: h.yaw, lean, roll, seated: true, phase: 0, stride: 0, armR: lerp(.9, 2.5, fast), elbowR: lerp(.8, .35, fast), face: 'fierce', id: m.id, key: m.id }); }
      else { downList.push({ ...AB.copyPose(s, { i: k, t }), y: GY, key: m.id }); CULL[side === 'qiRiders' ? 'qiRiderDown' : 'rdRiderDown'].pts.push([s.x, s.z]); }
    });
    Rd.crowds.forEach((c, i) => c.draw(lists[i])); Rd.riders.draw(rlist);
    (side === 'qiRiders' ? ARMIES.qiRiderDown : ARMIES.rdRiderDown).draw(downList);
  }
}

// ------------------------------------------------------------------ arrows: the battle's, on real arcs; in a man or standing in the snow
const ARROW_N = BATTLE.arrows.length + 4;
const arrowGeo = (() => { const g = new T.BoxGeometry(.035, .035, .9); const f1 = new T.BoxGeometry(.13, .01, .14).translate(0, 0, .36), f2 = new T.BoxGeometry(.01, .13, .14).translate(0, 0, .36); const merged = [g, f1, f2]; const pos = [], idx = []; let o = 0; for (const q of merged) { const p = q.attributes.position.array; for (let i = 0; i < p.length; i++) pos.push(p[i]); for (const i of q.index.array) idx.push(i + o); o += p.length / 3; } const out = new T.BufferGeometry(); out.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); out.setIndex(idx); out.computeVertexNormals(); return out; })();
const arrows = new T.InstancedMesh(arrowGeo, new T.MeshStandardMaterial({ color: 0x8a6a48, roughness: .8 }), ARROW_N); arrows.frustumCulled = false; arrows.count = 0; scene.add(arrows);
const _m = new T.Matrix4(), _d = new T.Vector3(), _Z = new T.Vector3(0, 0, 1);
const FULL_ARCHER_ARROWS = new Set(ARCHER_IDS.map(closeArrow));   // (in flight these are the full archers' own)
function drawArrows(t) {
  let n = 0;
  for (const a of BATTLE.arrows) { if (FULL_ARCHER_ARROWS.has(a) && t < a.hitAt) continue; const e = AB.arrowAt(a, t, { battle: BATTLE, ground: GY }); if (!e) continue; _d.set(...e.d); _q.setFromUnitVectors(_Z, _d.clone().negate()); _p.set(...e.p).addScaledVector(_d, e.stuck ? -.3 : 0); _m.compose(_p, _q, _s); arrows.setMatrixAt(n++, _m); }
  arrows.count = n; arrows.instanceMatrix.needsUpdate = true;
}

// ------------------------------------------------------------------ what the ground keeps: trampled snow, snow thrown up
// (the trodden snow: armyRushBattleSet.createTrodden, above)
// (round 01: the trodden prints read as blue tiles under the dawn sky's light, close to the lens: left out until they are drawn as churned snow)
function drawGround(t) { TRODDEN.update(t); SNOWFALL.update(t); }
// (round 04, critic 1's F5: every hoof that comes down throws snow, as the horse test's dust; drawn as one instanced mesh a pool (cineActing.createDustInstanced:
// a pool of single meshes is a draw call a puff), the hooves' spray the grey of trodden snow in shadow and the clods of the earth under it, not white on white)
const snow = A.createDustInstanced(scene, { color: 0xf4f6fa, max: 400, life: .9, size: 1.6 }), clods = A.createDustInstanced(scene, { color: 0x6e5e50, max: 500, life: .6, size: 1.0 }), spray = A.createDustInstanced(scene, { color: 0xb4aea8, max: 1600, life: .8, size: 2.0, opacity: .7 });
for (const e of FI.events) snow.burst({ t: e.t, at: e.at ?? [0, GY, 0], dir: e.dir ?? [0, 0], strength: e.strength ?? .8, n: 12, low: .35, size: .45 }, 12);
for (const e of BATTLE.events) { if (e.kind === 'loose') continue; const at = [e.at[0], GY, e.at[1]]; snow.burst({ t: e.t, at, dir: [0, 0], strength: e.strength ?? .6, n: e.kind === 'land' ? 14 : 8, low: .4, size: .5 }, e.kind === 'land' ? 14 : 8); if (e.kind === 'land') clods.burst({ t: e.t, at, dir: [0, 0], strength: .8, n: 5, low: .4, size: .3 }, 5); }
// snow kicked up by the foot's runs: every half second a puff at a few running feet of each unit (the horses' is their own footfalls, below)
for (let t = 0; t < PT.end; t += .5) for (const m of BATTLE.men) { if (m.kind === 'horse' || (m.idx * 7 + Math.round(t * 2)) % 9) continue; const s = BATTLE.state(m.idx, t); if (s.down || s.speed < 4) continue; snow.burst({ t, at: [s.x, GY, s.z], dir: [0, 0], strength: .5, n: 3, low: .3, size: .4 }, 3); }
// (the hooves' dust: after the full mounts are picked, below the lenses)

// ------------------------------------------------------------------ the copies, every frame
// ------------------------------------------------------------------ startle (round 05, critic 2's U2; the user's notes of 19:15, 21:00 and 23:50): the men
// beside an attack answer it, each his own way (cineArmyBattle's startle, the magic-vfx builder's, in place of round 04's own `shaken`): a block under
// a volley 0.8 s before its first arrow lands, round where its arrows come down (ARCHERY III, "the shields take them"); the raiders' front ranks as
// the anvil comes on; the raider troop as its champion goes down; and the engine's own: an arrow in the ground within 1.6 m or in a man within
// 2.5 m, a man of his side going down within 3 m, the struck man in pain from his hit until he lies still, the striker fierce through his blow.
// A face of four (fear, shock, angry, grim) and a body of five (his board up, a duck aside, a flinch, a step back, his head turned), never his
// nearest neighbour's. The copies draw the faces (expressions) and each is passed its man's key (check-film-looks).
const STARTLE_EVENTS = [];
{ const vols = [];
  for (const a of [...BATTLE.arrows].sort((p, q) => p.t0 - q.t0)) { const u = String(a.by).split(':')[0]; let v = vols.find(o => o.u === u && a.t0 - o.last < .7); if (!v) vols.push(v = { u, arrows: [], last: a.t0 }); v.arrows.push(a); v.last = a.t0; }
  for (const v of vols) { const land = v.arrows.filter(a => a.hitAt && a.to); if (!land.length) continue; const t = Math.min(...land.map(a => a.hitAt)), x = land.reduce((q, a) => q + a.to[0], 0) / land.length, z = land.reduce((q, a) => q + a.to[2], 0) / land.length;
    STARTLE_EVENTS.push({ t: t - .8, at: [x, z], r: 8, kind: 'volley', side: 'rd' }); }
  for (const m of BATTLE.men) if (RD_INF.includes(m.unit) && m.row <= 1 && m.col % 2 === 0) { const w = BATTLE.where(m.idx, PT.anvilLocks - .6); STARTLE_EVENTS.push({ t: PT.anvilLocks - .6, at: [w.x - 1.5, w.z], r: 3.2, kind: 'charge', side: 'rd' }); }
  if (JOUSTED?.fall?.land) STARTLE_EVENTS.push({ t: JOUSTED.fall.land, at: [JOUSTED.fall.spot[0], JOUSTED.fall.spot[2]], r: 16, kind: 'down', side: 'rd' }); }
BATTLE.startle({ events: STARTLE_EVENTS, boards: m => !QI_ARCH.includes(m.unit) && m.kind !== 'horse', seed: 4 });
const ROW_OF = new Map(BATTLE.men.map(m => [m.id, m.row]));   // (a man's row in his unit: the archers' front row kneels)
const archersDraw = new Map(); for (const a of BATTLE.arrows) (archersDraw.get(a.by) ?? archersDraw.set(a.by, []).get(a.by)).push(a.t0);   // (each archer's releases: he draws for each)
function drawCopies(t) {
  for (const [kind, units] of Object.entries(FOOT_KINDS)) { const all = []; for (const u of units) {
    const list = BATTLE.list(u, t).map((s, i) => {
      const f = AB.copyPose(s, { i, t }); f.y = GY;
      f.face = s.dead > .5 ? 'dead' : s.fighting || s.speed > 3 ? 'fierce' : 'stern';
      f.key = s.id;   // (round 05: each copy its man's key, so check-film-looks follows one man; his face and his answer are the battle's: startle)
      if (QI_ARCH.includes(u)) { const tr = (archersDraw.get(s.id) ?? []).find(r => t < r + .25); f.draw = tr === undefined ? 0 : t < tr - 1.1 ? 0 : t < tr ? smooth(tr - 1.1, tr - .5, t) : Math.max(0, 1 - (t - tr) / .25);
        // (round 05, critic 2's U5: ARCHERY IV, they advance with their bows drawn, aiming; ARCHERY V, the front row kneels to loose)
        if ((s.speed ?? 0) > .6) f.draw = Math.max(f.draw, .8); else if (ROW_OF.get(s.id) === 0 && !s.dead) f.crouch = Math.max(f.crouch ?? 0, .62); }
      // (round 05: the anvil waits at the order with its boards up, each man his own height of board, until it runs at 15.4)
      if (QI_INF.includes(u) && t < 15.4 && !s.dead && (s.speed ?? 0) < .8) f.guard = Math.max(f.guard ?? 0, .7 + .25 * (((ROW_OF.get(s.id) ?? 0) * 5 + i * 3) % 7) / 7);
      // (round 05, the user's rule of 21:00 and critic 2's U2/R5: in "The field" the Qi line cheers the victory, weapons up, each man his own beat and face)
      if (QI_INF.includes(u) && t >= ST.wide - .6 && !s.dead && !s.pair) { const h1 = ((ROW_OF.get(s.id) ?? 0) * 7 + i * 13) % 11 / 11, on = smooth(ST.wide - .6 + .5 * h1, ST.wide + .1 + .5 * h1, t); if (on > 0) { f.brandish = Math.max(f.brandish ?? 0, on * (.6 + .4 * Math.abs(Math.sin(t * (2.2 + h1) + i)))); f.expr = ['fierce', 'angry', 'shock', 'fierce'][i % 4]; } }
      return f;
    });
    all.push(...list); }
    ARMIES[kind].draw(all); for (const f of all) CULL[kind].pts.push([f.x, f.z]);
  }
  drawRiders(t);
}

// ------------------------------------------------------------------ the leaders: Haldor before his foot, the chief before his
const play = (fig, p, t, extra) => { const r = A.resolve(fig, { y: GY }, p); D0.act(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
const add = A.addPose;
/** An order: the weapon from low to straight up over the head in 3 frames, held 13 (FR 9:36.80-9:37.43), the free fist up too; a breath before it with the eyes down. */
function orderMan(fig, at, { side = 'R', seed = 1, axe = false } = {}) {
  const P = A.posesFor(fig), stand = A.idle(seed, { base: P.heroStand, kinds: ['glance', 'shiftFoot'], energy: .5, alive: 1.3, arms: .3, carry: side });
  // (an axe goes up with its broad face to the front, as cineActing's commandRaise holds a sword: check-film-grips --only=facing found the
  // back of its head leading the raise, 138 degrees from its travel)
  const up = { ...P.commandRaise, ...A.reach(fig, P.commandRaise, { side, toward: [.08, 1, .12], extend: 1, blade: axe ? [.05, 1, .3] : 'arm', ...(axe ? { flat: [0, 0, 1] } : {}) }) };   // (the axe goes down into its wind over 16 frames, not 8: in 8 its head went down at 7 m/s with its back leading, check-film-grips back-first;
  //  cineHeld counts a head over 6 m/s going forward or down as a blow; turning its flat did not move its edge)
  const low = { ...P.commandSlouch, ...A.reach(fig, P.commandSlouch, { side, toward: [.2, -1, .3], extend: .95, blade: axe ? [.2, -.3, .9] : [.3, -.4, .85], ...(axe ? { flat: [0, 0, 1] } : {}) }) };
  const down = { ...P.heroStand, ...A.reach(fig, P.heroStand, { side, toward: [.35, -1, .25], extend: .97, blade: axe ? [.2, -.3, .9] : [.4, -.35, .85] }) };   // (after the hold the weapon comes down to his side again)
  return A.act(fig, { base: stand, beats: [{ name: 'the order', at, wind: low, hit: up, anticipation: axe ? 16 : 8, top: 2, strike: axe ? 6 : 3, hold: 13, settle: 18, then: down, show: false, give: .15 }] });
}
// Haldor walks before his foot when it steps off (HALDOR_ROUTE, armyRushBattleMoves.js), facing the enemy at every stop
const HGO = route(HALDOR_ROUTE.map(([t, x, z], i, L) => (i === L.length - 1 || (i && L[i - 1][1] !== x) ? [t, x, z, { yaw: EAST }] : [t, x, z])), { leg: haldor });
const haldorOrders = [orderMan(haldor, PT.haldorOrder, { seed: 3 }), orderMan(haldor, PT.charge - .25, { seed: 5 })];
const HALDOR_RUN = A.groupRun(3, 7)[1];   // (his own phase, cadence, lean and pump: cineActing.groupRun, as body-acting's runners each have theirs)
const chiefOrder = orderMan(chief, PT.chiefOrder, { seed: 7, axe: true });
function leaders(t) {
  // (round 04: Haldor is drawn only in the shots that can see him: a compacted figure is about 40 draws a frame wherever it stands, and the cavalry's
  // shots, far from him, now carry full mounts inside the 700-draw budget)
  chief.visible = Math.abs(t - PT.chiefOrder) < 3; if (chief.visible) play(chief, { ...chiefOrder(t), x: CM.x, z: CM.z, yaw: WEST }, t);
  if (!(t < ST.cavGo || (t >= ST.anvilAdv && t < ST.cavRide) || t >= ST.rout)) { haldor.visible = false; return; }
  haldor.visible = true;
  const hp = t < PT.charge - 2 ? haldorOrders[0](t) : haldorOrders[1](t);
  const w = HGO(t);
  // round 04 (critic 1, F1; the user: "the Qi general is not even running, he is hopping without moving his legs"): he runs as BODY_ACTING's
  // runners run, the route's gait under cineActing.runStyle (the lean by speed, the elbows pumping, the sword carried low in the fist and giving
  // with each stride, his own phase from groupRun), as body-acting III and camera-shots 6-9 do; no pose of a standing act is laid over the
  // gait. (Round 03 laid the order's pose over it with the leg keys filtered out by a pattern, and its `crouch` folded both legs alike: a squat
  // bobbing along.) Into and out of the run the arms blend from the stand's over the first and last strides.
  if (w.stride > .02) { const run = A.runStyle(w, { carry: 'weapon', who: HALDOR_RUN }), k = smooth(.02, .3, w.stride);
    const r = A.resolve(haldor, { y: GY }, { ...hp, x: w.x, z: w.z, yaw: w.yaw }), arms = {}; for (const key of ['armR', 'elbowR', 'wristR', 'armL', 'elbowL', 'wristL']) { const a = r.q[key], b = run[key]; if (a === undefined || b === undefined) continue; arms[key] = Array.isArray(b) ? b.map((x, i) => lerp(a[i] ?? 0, x, k)) : lerp(a, b, k); }
    D0.act(haldor, w, t, { ...run, ...arms }); }
  else play(haldor, { ...hp, x: w.x, z: w.z, yaw: EAST }, t);
}
const script = faceScript({
  cast: { haldor, chief, turner: TURNER }, lines: [], duration: story.duration, opening: { haldor: 'resolve', chief: 'contempt', turner: 'resolve' }, cuts: CUT.map(s => s.at),
  beats: [
    { t: 0, who: 'haldor', emotion: 'resolve', look: v(0, GY + 1.6, 2), snap: true }, { t: 0, who: 'chief', emotion: 'contempt', look: v(-60, GY + 1.6, 2), snap: true },
    { t: PT.haldorOrder - .35, who: 'haldor', emotion: 'fury', blink: false }, { t: PT.haldorOrder - .05, who: 'haldor', emotion: 'shout', blink: false }, { t: PT.haldorOrder + .8, who: 'haldor', emotion: 'resolve' },
    { t: PT.chiefOrder - .3, who: 'chief', emotion: 'fury', blink: false }, { t: PT.chiefOrder - .05, who: 'chief', emotion: 'shout', blink: false }, { t: PT.chiefOrder + .9, who: 'chief', emotion: 'contempt' },
    { t: PT.charge - .6, who: 'haldor', emotion: 'fury', blink: false }, { t: PT.charge - .3, who: 'haldor', emotion: 'shout', blink: false }, { t: PT.charge + .7, who: 'haldor', emotion: 'resolve' },
    // the raider at the back: the set jaw of a man holding the line, then, as the hooves come up behind him, a start as the head comes round (brows up, eyes wide, the mouth open), and fear
    { t: 0, who: 'turner', emotion: 'resolve', look: v(-60, GY + 1.6, TURNER_AT.z), snap: true }, { t: ST.turn + .1, who: 'turner', emotion: 'alarm', look: v(RIDERS_AT.x, GY + 1.9, RIDERS_AT.z), blink: false }, { t: ST.turn + .7, who: 'turner', emotion: 'fear', look: v(RIDERS_AT.x, GY + 1.9, RIDERS_AT.z) },
    ...(CUT_TC ? [{ t: CUT_TC + 1 / FPS, who: 'turner', emotion: 'pain', blink: false }] : []),   // (round 05: struck, he shows it from the frame of the cut through his fall)
    { t: ST.end - .1, who: 'haldor', emotion: 'doubt', snap: true }, { t: ST.end + 1.1, who: 'haldor', emotion: 'resolve' },
  ],
});
function faces(t) { for (const a of [...leads, TURNER]) if (a.visible) a.updateMatrixWorld(true); script.apply(t, undefined, { headShare: .5 }); }

// ------------------------------------------------------------------ the lenses: the battle's own fronts (cineArmyBattle), the leaders by frameFor-like placements
const ARCHERS_AT = (() => { const ws = ARCHER_IDS.map(id => BATTLE.where(id, ST.archers)); return { x: ws.reduce((a, w) => a + w.x, 0) / ws.length, z: ws.reduce((a, w) => a + w.z, 0) / ws.length }; })();
const FIGHT_IMPACTS = FI.blows.map(b => ({ t: b.at, weight: b.weight ?? 2, by: b.by.name, to: b.to.name, at: b.point, dir: [1, 0, 0], on: b.on, res: b.on === "body" ? "hit" : "block", felt: b.on !== "air" }));   // (for the lenses: cineCamera.impactCam with a fight's tiers)
// the cut's solve (the horse test's act VIII, horseRidingMoves.js 318-343, ported; the man on either side of the rider: the battle's riders
// meet the rear rank at an angle and most men they cut are on their near side, so the arm goes across the neck to that side)
if (CUTTER) {
  const tc = CUT_TC, a = CUTTER, st = a.path.sample(tc), wm = BATTLE.where(TURNER_ID, tc), rx = Math.cos(st.yaw), rz = -Math.sin(st.yaw), side = Math.sign((wm.x - st.x) * rx + (wm.z - st.z) * rz) || 1;
  drawTurner(tc); TURNER.updateMatrixWorld(true); const want = TURNER.head.localToWorld(new T.Vector3(0, .6, 0)).y - .05;
  // (to the near side he leans less: at tilt .5 he lay over his horse's neck, hold b2; the man is put under the blade)
  const body = side > 0 ? { lean: .2, twist: .3, tilt: -.5 } : { lean: .2, twist: -.2, tilt: .22 }; let out = [.5 * side, -.85, .16];
  const thru = o => side > 0 ? null : [o[0] * 1.15, o[1] - .2, -.55];   // (to the near side the blade goes on out past his thigh: across, it went 5 cm into his own torso, check-film-bodies on hold b3)
  for (let n = 0; n < 8; n++) { CUT_POSES = cutPoses(a.rider, out, body, thru(out)); a.mount.ride(a.path.at(tc), { hands: 'left', path: a.path, extra: CUT_POSES.hit }); a.rider.updateMatrixWorld(true);
    const at = a.rider.props.weapon.localToWorld(new T.Vector3(0, a.rider.props.tip.position.y * .9, 0)), err = at.y - want; if (Math.abs(err) < .03) break; out = [out[0], out[1] - err / 1.6, out[2]]; }
  a.mount.ride(a.path.at(tc), { hands: 'left', path: a.path, extra: CUT_POSES.hit }); a.rider.updateMatrixWorld(true);
  const at = a.rider.props.weapon.localToWorld(new T.Vector3(0, a.rider.props.tip.position.y * .9, 0));
  // he is put so the top of his head is under the blade's last tenth (at most 1.2 m from his copy's place: the step he takes as he turns)
  drawTurner(tc); TURNER.updateMatrixWorld(true); { const h = TURNER.head.localToWorld(new T.Vector3(0, .6, 0)), dx = at.x - h.x, dz = at.z - h.z, d = Math.hypot(dx, dz), k = Math.min(1, 1.2 / Math.max(d, 1e-6)); TURN_OFF.x += dx * k; TURN_OFF.z += dz * k; }
  for (let n = 0; n < 14; n++) { drawTurner(tc); TURNER.updateMatrixWorld(true); const c = S.contact(a.rider, TURNER, { hands: false }); CUT_DEPTH = { depth: +c.depth.toFixed(3), part: c.part, along: c.along ?? null, tries: n }; if (c.depth >= .03 && c.depth <= .07) break; const m = (.05 - clamp(c.depth, -.5, .5)) * .8; TURN_OFF.x -= rx * side * m; TURN_OFF.z -= rz * side * m; }
  cutArm = cutAt(a.rider, CUT_POSES, tc);
  // his step as he turns, to where the blade will land: a cineGait route from where he stands to there, so his feet carry him (laid over the turn
  // by a weight, his feet slid: check-film-motion, hold b1)
  { const a0 = ST.turn + TURN_STEP_AT[0], a1 = ST.turn + TURN_STEP_AT[1], w0 = BATTLE.where(TURNER_ID, a0), w1 = BATTLE.where(TURNER_ID, a1), to = turnerYaw(a0).yaw;
    TURN_STEP = route([[a0, w0.x, w0.z, { yaw: to }], [a1, w1.x + TURN_OFF.x, w1.z + TURN_OFF.z, { yaw: to }]], { leg: TURNER, turnTime: .4 }); }
  drawTurner(tc); const W = BATTLE.state(TURNER_ID, tc), q0 = turnerQ(tc);
  CUT_FALL = A.collapse(TURNER, { at: tc, kind: 'back', from: q0, mark: { x: W.x + TURN_OFF.x, z: W.z + TURN_OFF.z, yaw: turnerYaw(tc).yaw, y: GY }, dir: [-Math.sin(st.yaw), -Math.cos(st.yaw)], ground: GY });
}
// the man bowled over: he stands braced, turned to the horse coming at him, and the horse's shoulder throws him (cineSwordFight.knockdown)
if (STRIKE.bowl) {
  const tb = frameAt(STRIKE.bowl.t), fig = BOWLED_FIG, h = BATTLE.horseOf(STRIKE.bowl.by, tb), w = BATTLE.where(BOWLED_ID, tb - F), yaw = Math.atan2(-(h.x - w.x), -(h.z - w.z)), P = A.posesFor(fig);
  const r0 = A.resolve(fig, { x: w.x, z: w.z, yaw, y: GY }, P.shieldBrace), dir = [-Math.sin(h.yaw), -Math.cos(h.yaw)];
  BOWL = { fig, tb, w, yaw, P, by: STRIKE.bowl.by, fall: S.knockdown(fig, { at: tb, from: [w.x, w.z], dir, dist: 1.9, apex: .35, slide: .5, ground: GY, yaw, air: 10, from0: { x: r0.x, z: r0.z, yaw: r0.yaw, y: GY, ...r0.q } }) };
  BOWL.mount = RIDERS.assign({ id: BATTLE.men[STRIKE.bowl.by].id, side: 'qi', from: ST.strikeBowl, to: ST.strikeWide, hands: 'left' });
}
// ------------------------------------------------------------------ the faces at a blow (round 05, critic 2's U1; the user's note of 23:15: "this raider got
// shot by an arrow and still his facial expression is very calm"): each man struck shows it from the frame of the hit through his fall and goes slack
// once he lies still; each man who strikes shows the effort from his wind-up through the blow (armyRushBattleFaces.js; every name a key of EXPRESSIONS)
const FACE_TRACKS = [];
{ const F_ = 1 / FPS, byFig = new Map(), add = (fig, keys) => { if (fig) (byFig.get(fig) ?? byFig.set(fig, []).get(fig)).push(keys); };
  // the close fights: every blow its striker's effort; a blow on a board his man's effort too; the decider's man struck and down
  for (const fg of FIGHTS) { const { q, r } = FIGHTERS[fg.id], b = FI.built[fg.id];
    add(q, [[0, FACE.hold], [fg.t0 - .5, FACE.fight]]); add(r, [[0, FACE.fight]]);
    for (const bl of FI.blows.filter(x => x.fight === fg.id)) { add(bl.by, strikerKeys([bl.at], { from: fg.t0 - .5 })); if (bl.on === 'board' || bl.on === 'blade') add(bl.to, strikerKeys([bl.at], { from: fg.t0 - .5, wind: 2, after: 8 })); }
    const loser = b.after.who === 'q' ? q : r; add(loser, struckKeys(b.T2, b.after.fall?.flat ?? b.after.fall?.rest ?? b.after.fall?.land ?? b.T2 + 1, { before: FACE.fight })); }
  // the joust: the Qi champion's blow, the raider struck over the croup
  add(JQ, strikerKeys([JOUSTED.tc], { base: FACE.fight })); add(JR, struckKeys(JOUSTED.tc, (JOUSTED.fall?.rest ?? JOUSTED.fall?.land ?? JOUSTED.tc + 1.2) + .3, { before: FACE.fight }));
  // the shot from the saddle: the horse-archer's effort through the draw, the raider shot out of his saddle
  if (CHASED) { add(CH.archer.rider, [[0, FACE.ready], [CHASED.release - 1.0, FACE.effort], [CHASED.release + .35, FACE.fight]]); add(CH.victim.rider, struckKeys(CHASED.hit, (CHASED.fall?.rest ?? CHASED.fall?.land ?? CHASED.hit + 1.2) + .3, { before: FACE.fear })); }
  // the pool's riders ride at the gallop: fierce, the raiders' in fear once their horse breaks; the cutter's and the bowl's rider's effort at their blows
  for (const m of POOLS.qi) add(m.rider, [[0, FACE.fight]]); for (const m of POOLS.rd) add(m.rider, [[0, FACE.fight], [ST.driven, FACE.fear]]);
  if (CUTTER && CUT_TC) add(CUTTER.rider, strikerKeys([CUT_TC], { base: FACE.fight }));
  if (BOWL) { if (BOWL.mount) add(BOWL.mount.rider, strikerKeys([BOWL.tb], { base: FACE.fight })); add(BOWL.fig, [[0, FACE.hold], [BOWL.tb - 1.0, FACE.fear], ...struckKeys(BOWL.tb, (BOWL.fall.rest ?? BOWL.fall.land ?? BOWL.tb + 1) + .3).slice(1)]); }
  for (const f of archerFigs) add(f, [[0, FACE.ready]]);
  if (CAPTAIN) add(CAPTAIN.fig, [[0, FACE.hold], ...(CAPTAIN.order1 ? [[CAPTAIN.order1 - .6, FACE.fight], [CAPTAIN.order1 + 1.2, FACE.hold]] : []), [CAPTAIN.order - .6, FACE.fight], [CAPTAIN.order + 1.2, FACE.hold]]);
  for (const [fig, tracks] of byFig) { const keys = mergeKeys(...tracks).filter((k, i, a) => !i || k[0] !== a[i - 1][0] || k[1] !== a[i - 1][1]); D0.expressions(fig.name, keys, FACE_FADE); FACE_TRACKS.push([fig.name, keys]); }
  const bad = unknownFaces(FACE_TRACKS); if (bad.length) console.error('faces the director cannot draw:', bad); }
// the blows the lens is kicked by (impactCam) and the clock stopped on (hitStop: 3 frames of 24 on the joust's blow and on the cut, as act VI's and
// act VIII's; the horse test's numbers), on the film's time; everything in the scene is drawn at WARP(t), the lens's moves and the sound at t
const RIDE_IMPACTS = {
  joust: [{ t: JOUSTED.tc, weight: 3, at: JOUSTED.blow.point, dir: [1, 0, 0], by: JQ.name, to: JR.name, res: 'block', hero: true }],
  fall: [{ t: JOUSTED.fall.land, weight: 2, stop: 0, at: [JOUSTED.fall.spot[0], GY + .2, JOUSTED.fall.spot[2]], dir: [0, -1, 0], by: JR.name, to: 'the ground', res: 'hit' }],
  cut: CUT_TC ? [{ t: CUT_TC, weight: 3, at: [TURNER_AT.x, GY + 1.7, TURNER_AT.z], dir: [0, -1, 0], by: CUTTER.rider.name, to: TURNER.name, res: 'hit', hero: true }] : [],
  bowl: BOWL ? [{ t: BOWL.tb, weight: 2, stop: 0, at: [BOWL.w.x, GY + 1.2, BOWL.w.z], dir: [1, 0, 0], by: 'a rider', to: BOWL.fig.name, res: 'hit' }] : [],
  chase: CHASED.impacts,
};
const WARP = hitStop([...RIDE_IMPACTS.joust, ...RIDE_IMPACTS.cut]);
const CHASE_SPOT = [CHASED.spot[0], CHASED.spot[2]];
const CAMS = createCams(BATTLE, { GY, archerAt: CHASED ? t => CHASED.paths.archer.sample(t) : null, turner: TURNER_AT, riders: RIDERS_AT, archersAt: ARCHERS_AT, fights: FI, impacts: FIGHT_IMPACTS, joust: { paths: JOUSTED.paths, t: JOUSTED.tc, spot: [JOUSTED.fall.spot[0], JOUSTED.fall.spot[2]] }, warp: WARP, rideImpacts: RIDE_IMPACTS, chase: { spot: CHASE_SPOT }, strikeAt: { cut: { x: BATTLE.where(TURNER_ID, CUT_TC ?? ST.strike).x + TURN_OFF.x, z: BATTLE.where(TURNER_ID, CUT_TC ?? ST.strike).z + TURN_OFF.z }, bowl: BOWL ? BOWL.w : null } });
// pulled up among them (critic 1's F9: HORSE_RIDING act II's stop and rear): a rider of the hammer on his own route from his copy's track to a hard stop and a rear
let REAR = null; try { const RR = rearOf(BATTLE); if (RR) REAR = RIDERS.assign({ id: RR.id, side: 'qi', from: ST.rear, to: ST.strikeWide, hands: 'left', keys: RR.keys, skids: RR.skids, rears: RR.rears }); } catch (e) { console.error('the rear:', e); }
// the riders each shot sees largest, on full mounts (the copies of the far ranks stay copies); the champions and the chase's two are their own
const NOT = [JOUST.q, JOUST.r, CHASE.archer, CHASE.victim];
// (critic 1's F9: the duck beside the neck, HORSE_RIDING act VII's duck7b, as the troops go through each other: of the battle's own riders, a Qi rider
// and a raider whose horses pass 2.2-3.6 m apart inside the lens's frame with no blow between them in the record; the raider cuts at the Qi rider's
// head as he sat and the Qi rider goes down beside his horse's neck under it, 9 frames before to 14 after. Both full mounts.)
let DUCK = null;
try { const i = CUT.findIndex(c => c.id === 'ridersAfter'), a = CUT[i].at, b = CUT[i + 1].at, cam = CAMS.ridersAfter, cands = [];
  const ok = id => RIDERS.free(id, a - .05, b) && !NOT.includes(id), qs = BATTLE.men.filter(m => QI_CAV.includes(m.unit) && m.kind === 'horse' && ok(m.id)), rs = BATTLE.men.filter(m => m.unit === 'rdCav' && ok(m.id));
  for (let t = a + .45; t < b - .5; t += F) { const c = cam(t), f = c.look.clone().sub(c.pos).normalize(), tv = Math.tan(c.fov * Math.PI / 360);
    for (const q of qs) { const hq = BATTLE.horseOf(q.idx, t), dq = new T.Vector3(hq.x - c.pos.x, 0, hq.z - c.pos.z), along = dq.dot(f); if (along < 4 || Math.abs(dq.dot(new T.Vector3(-f.z, 0, f.x).normalize())) / along > tv * 1.5) continue;
      for (const r of rs) { const hr = BATTLE.horseOf(r.idx, t), d = Math.hypot(hq.x - hr.x, hq.z - hr.z); if (d < 2.2 || d > 3.6) continue; const side = (hq.x - hr.x) * Math.cos(hr.yaw) - (hq.z - hr.z) * Math.sin(hr.yaw); if (side <= 0) continue;
        if (BATTLE.blows.some(bl => Math.abs(bl.t - t) < .4 && ((bl.by === q.idx && bl.to === r.idx) || (bl.by === r.idx && bl.to === q.idx)))) continue; cands.push({ q, r, t, score: Math.abs(d - 2.8) + .02 * along }); } } }
  cands.sort((p, q) => p.score - q.score); const best = cands[0];
  if (best) { const TD = Math.round(best.t * FPS) / FPS, duck = s => smooth(TD - 9 * F, TD - 3 * F, s) * (1 - smooth(TD + 4 * F, TD + 14 * F, s));
    let DUCK_ARM = null;   /* (his sword held out to his right and up as he ducks: carried before him it went 10 cm into his right thigh, check-film-bodies on hold b1) */
    const AQ = RIDERS.assign({ id: best.q.id, side: 'qi', from: a, to: b, hands: 'left', extra: t => { const k = duck(t), f = AQ.rider; DUCK_ARM ??= { carry: cutPoses(f, [1, 0, 0]).carry, out: A.reach(f, {}, { side: 'R', toward: [.8, .25, .35], extend: .92, blade: [.35, .9, .2] }) }; return { ...A.blendPose(DUCK_ARM.carry, { ...DUCK_ARM.carry, ...DUCK_ARM.out }, clamp(k * 2.5), f, true), ...R.duckKeys(k, -1) }; } }), AR_ = RIDERS.assign({ id: best.r.id, side: 'rd', from: a, to: b, hands: 'left', carry: false, extra: t => DUCK?.swing(t) ?? {} });
    if (AQ && AR_) { AQ.mount.ride(AQ.path.at(TD), { path: AQ.path, hands: 'left' }); AQ.rider.updateMatrixWorld(true); const head = AQ.rider.head.localToWorld(new T.Vector3(0, .35, 0));
      const st = AR_.path.at(TD); AR_.mount.ride(st, { path: AR_.path, hands: 'left' }); AR_.rider.updateMatrixWorld(true); const d = head.clone().sub(AR_.rider.armR.getWorldPosition(new T.Vector3())), c = Math.cos(st.yaw), sn = Math.sin(st.yaw), n = d.length() || 1;
      const poses = cutPoses(AR_.rider, [(d.x * c - d.z * sn) / n, d.y / n, (-d.x * sn - d.z * c) / n], { lean: .08, twist: .12, tilt: -.04 });
      DUCK = { t: TD, q: best.q.id, r: best.r.id, swing: cutAt(AR_.rider, poses, TD) }; } } }
catch (e) { console.error('the duck in through each other:', e); DUCK = null; }
for (const [id, side, units, n] of [['cavRide', 'qi', [...QI_CAV], 4], ['cavLens', 'qi', [...QI_CAV], 4], ['ridersAfter', 'qi', ['qiCav1', 'qiCav2'], DUCK ? 1 : 2], ['ridersAfter', 'rd', ['rdCav'], DUCK ? 1 : 2], ['driven', 'rd', ['rdCav'], 2], ['driven', 'qi', ['qiChase'], 1], ['chaseDraw', 'rd', ['rdCav'], 2], ['wheel', 'qi', [...QI_CAV], 4], ['strike', 'qi', [...QI_CAV], 2], ['strikeBowl', 'qi', [...QI_CAV], 2]]) {
  const i = CUT.findIndex(c => c.id === id); RIDERS.pick({ from: CUT[i].at, to: CUT[i + 1]?.at ?? CUT.end, cam: CAMS[id], units, n, side, exclude: NOT });
}
// the hooves (cineRide.dustEvents, the horse test's dust): every footfall of the full mounts, the joust's, the chase's, and of the copies in the
// shots where a rider is large (a route laid on each copy's own track for the shot, as the full mounts' are); clods on the harder landings
{ const hoof = e => { spray.burst(e, e.n); if (e.strength > .3) clods.burst({ ...e, strength: e.strength * 1.5, size: .22 * (e.size ?? 1), low: .5, n: 2 }, 2); };
  for (const e of [...RIDERS.dust(), ...CHASED.events.filter(e => e.kind === 'skid'), ...R.dustEvents(JOUSTED.paths.q, { from: ST.cavMeet - .3, to: ST.cavLens }), ...R.dustEvents(JOUSTED.paths.r, { from: ST.cavMeet - .3, to: JOUSTED.tc })]) hoof(e);
  for (const e of [...CHASED.events.filter(e => e.kind !== 'skid'), ...(JOUSTED.events ?? []), ...(CUT_FALL?.events ?? []), ...(BOWL?.fall.events ?? [])]) { snow.burst({ n: 12, low: .35, size: .5, dir: [0, 0], strength: .8, ...e, at: e.at.length === 3 ? e.at : [e.at[0], GY, e.at[1]] }, 12); clods.burst({ ...e, at: e.at.length === 3 ? e.at : [e.at[0], GY, e.at[1]], dir: e.dir ?? [0, 0], strength: .8, n: 4, low: .4, size: .3 }, 4); }
  const windows = ['cavRide', 'cavLens', 'ridersAfter', 'driven', 'chaseDraw', 'chaseHit', 'chaseDown', 'wheel', 'strike', 'strikeBowl'].map(id => { const i = CUT.findIndex(c => c.id === id); return [CUT[i].at - .3, CUT[i + 1]?.at ?? CUT.end]; });
  for (const m of BATTLE.men) { if (m.kind !== 'horse') continue; const size = RIDER_UNITS.qiRiders.includes(m.unit) ? HORSES.qiRiders.size : HORSES.rdRiders.size;
    for (const [a, b] of windows) { if (RIDERS.assigned.some(q => q.id === m.id && q.from < b && a < q.to) || HIDDEN.some(h => h.id === m.id && h.from < b && a < h.to)) continue; const keys = RIDERS.track(m.id, a - 1, b + .4); if (keys.every(k => Math.hypot(k[1] - keys[0][1], k[2] - keys[0][2]) < .3)) continue;
      try { const path = R.ridePath(keys, { groundAt, size, phase: (m.idx * .37) % 1, rate: 120 }); for (const e of R.dustEvents(path, { from: a, to: b, amount: .8 })) hoof(e); } catch (err) { console.warn('dust for', m.id, err.message); } } } }

// the near land, now the lenses are known: flat and clear wherever a man, a horse or a lens goes over the film, rising from there
const LENS_SPOTS = []; CUT.forEach((sh, i) => { const end = CUT[i + 1]?.at ?? CUT.end; for (let t = sh.at; t < end; t += .2) { const c = CAMS[sh.id](t); if (c?.pos) LENS_SPOTS.push([c.pos.x, c.pos.z]); } });
const CLEAR = SET.keepOut(BATTLE, { lenses: LENS_SPOTS, pads: { qiSkirm: 5, rdSkirm: 5, qiChamp: 6, rdChamp: 6 } }), NEAR = SET.buildNearLand(stage, { GY, B, clear: CLEAR });
standard(-84, -6, B.BLUE_WOOL ?? B.WHITE_WOOL); standard(-84, 10, B.BLUE_WOOL ?? B.WHITE_WOOL, 9); standard(86, -4, B.RED_WOOL ?? B.WHITE_WOOL); standard(86, 12, B.BROWN_WOOL ?? B.RED_WOOL, 9);
const LAND = SET.mergeLand(stage, meshWorld(stage, { surfaces: { pbr: true } }).chunkMeshes);   // (the chunks in blocks of 64 m, for the draw budget)
// (down on the snow: the lens looks at the raider champion where he lies, 4.5 m off at the least, focused on him: b3's lens stood over him and
// he was a dark blur in the foreground, the lead's note of 03:15)
{ const base = CAMS.unseat; CAMS.unseat = t => { const c = base(t); JR.updateMatrixWorld(true); const h = JR.hips.getWorldPosition(new T.Vector3()); c.look.set(h.x, Math.max(GY + .35, h.y), h.z); const d = c.pos.distanceTo(c.look); if (d < 4.5) c.pos.sub(c.look).multiplyScalar(4.5 / Math.max(.1, d)).add(c.look); c.pos.y = Math.max(c.pos.y, GY + .8); c.lens = { focus: c.pos.distanceTo(c.look) }; return c; }; CAMS.unseat.spot = base.spot; }
const leadOf = id => { const i = CUT.findIndex(c => c.id === id), a = RIDERS.assigned.find(q => q.from <= CUT[i].at + .01 && q.to >= (CUT[i + 1]?.at ?? CUT.end) - .01); return a ? [a.rider] : null; };
const SUBJECT = { haldor: [haldor], end: [haldor], chief: [chief], turn: [TURNER], unseat: [JR], cavRide: [JQ], cavMeet: [JQ], joustFace: [JR], joust: [JR], driven: [CH.archer.rider], chaseDraw: [CH.archer.rider], chaseHit: [CH.victim.rider], chaseDown: [CH.victim.rider], strike: [TURNER], ...(BOWL ? { strikeBowl: [BOWL.fig] } : {}),
  ...Object.fromEntries(['cavRide', 'cavLens', 'ridersAfter', 'wheel'].map(id => [id, leadOf(id)]).filter(([, v]) => v)), ...(REAR ? { rear: [REAR.rider] } : {}) };
const shotsRaw = CUT.map(s => ({ at: s.at, scene: 'battle', name: s.name, cam: CAMS[s.id], subject: SUBJECT[s.id] ?? null, id: s.id }));
const shots = rig.shots(shotsRaw.map(({ subject, id, ...s }) => ({ ...s, look: LOOK(subject ?? (t => s.cam(t).look)), ...(['cavLens', 'footMeet', 'mass', 'fights', 'strike'].includes(id) ? { smear: whipSmear(s.cam, { from: s.at, to: s.at + .3 }) } : {}) })));

// ------------------------------------------------------------------ directing a frame
function settle() { for (const a of [...leads, ...fighters, ...MOUNTED.map(m => m.rider)]) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a); } }
// the turn (BODY_ACTING: a startle leads with the head, 3 frames ahead of the shoulders; the body comes round over 10 frames on a step and settles
// guarded toward what is behind him): from facing the front (his copy's way) to facing the riders at his back
// (round 04: he turns to the rider who will cut him down, and takes a step as he turns, to where the blade will land (TURN_OFF, the cut's solve))
function turnerYaw(t) { const w = BATTLE.state(TURNER_ID, Math.min(t, ST.turn + .6)), y0 = w.yaw ?? WEST, body = smooth(ST.turn + .2, ST.turn + .53, t), r = CUTTER ? BATTLE.horseOf(CUTTER.id, CUT_TC - .5) : RIDERS_AT,   /* (he turns to face the rider who comes at him, where he comes from) */ to = Math.atan2(-(r.x - w.x), -(r.z - w.z)), dy = Math.atan2(Math.sin(to - y0), Math.cos(to - y0)); return { yaw: y0 + dy * body, dy, body }; }
function turnerQ(t) { const head = smooth(ST.turn + .1, ST.turn + .25, t), { dy, body } = turnerYaw(t); return { ...A.blendPose(turnerPose.ready, turnerPose.guard ?? turnerPose.ready, body, TURNER, true), headYaw: Math.sign(dy) * (head - body) * 1.4, lean: -.08 * (head - body) }; }
function drawTurner(t) {
  TURNER.visible = true;
  if (CUT_FALL && t >= CUT_TC) { const q = CUT_FALL(t), { x, z, yaw, ...rest } = q; D0.act(TURNER, { x, z, yaw, phase: 0, stride: 0 }, t, rest); return; }
  const w = BATTLE.state(TURNER_ID, t), { yaw, body } = turnerYaw(t), k = TURN_STEP ? (t >= TURN_STEP.end ? 1 : 0) : body;   // (the cut's solve runs before the step is laid: there the offset is whole)
  if (TURN_STEP && t >= TURN_STEP.keys[0].t - .15 && t < TURN_STEP.end + .45) { const g = TURN_STEP(t), hy = Math.atan2(Math.sin(yaw - g.yaw), Math.cos(yaw - g.yaw)); D0.act(TURNER, { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase, stride: g.stride, run: g.run }, t, { ...turnerQ(t), headYaw: clamp(hy, -1.1, 1.1) }); return; }   // (his head stays on the rider)
  D0.act(TURNER, { x: w.x + TURN_OFF.x * k, z: w.z + TURN_OFF.z * k, yaw, phase: body * Math.PI, stride: .35 * Math.sin(Math.PI * body) }, t, turnerQ(t));
}
function drawBowled(t) { if (!BOWL) return; const f = BOWL.fig; f.visible = true;
  if (t >= BOWL.tb) { const q = BOWL.fall(t), { x, z, yaw, ...rest } = q; D0.act(f, { x, z, yaw, phase: 0, stride: 0 }, t, rest); return; }
  const r = A.resolve(f, { x: BOWL.w.x, z: BOWL.w.z, yaw: BOWL.yaw, y: GY }, BOWL.P.shieldBrace); D0.act(f, r, t, r.q); }
function closeFights(t) { const on = FI.shown(t); for (const f of fighters) f.visible = false; for (const id of on) FI.draw(id, t);
  if (t >= ST.turn && t < ST.strikeWide) drawTurner(t);
  if (BOWL && t >= ST.strikeBowl && t < ST.strikeWide) drawBowled(t);
  if (t >= ST.cavRide && t < ST.cavLens) JOUSTED.draw(t); else JOUSTED.hide();
  RIDERS.draw(t); CHASED.draw(t);
  const arch = t >= ST.archers - .6 && t < ST.struck; archerT = t;
  if (CAPTAIN?.act) { if (arch) play(CAPTAIN.fig, { ...CAPTAIN.act(t), ...CAPTAIN.mark }, t); else if (CAPTAIN.act1 && t >= ST.cavGo && t < ST.rdCav) play(CAPTAIN.fig, { ...CAPTAIN.act1(t), ...CAPTAIN.mark1 }, t); else CAPTAIN.fig.visible = false; }
  for (const a of ARCHERS) { if (arch) { a.fig.visible = true; a.seq.at(t, a.body(t)); } else a.seq.arrowsAt(t); for (const sh of a.seq.list) if (t >= sh.flight?.hit) { sh.mesh.visible = false; if (sh.streak) sh.streak.visible = false; } } }
// (the scene at the hitStop's clock: the joust's blow and the cut from the saddle stop it 3 frames and catch up; the lens's own moves and the sound are on the film's)
const directors = { battle: t0 => { const t = WARP(t0); drawCopies(t); cullAll(); drawArrows(t); drawGround(t); leaders(t); closeFights(t); settle(); faces(t); } };
// (the snow kicked up is a pool of single meshes, up to a hundred drawn in a high wide where a puff is a pixel: check-theater-draws
// put the high wides over 700, so they are not drawn there)
const HIGH_WIDES = new Set(['plan', 'anvilWide', 'round', 'strikeWide', 'rout']);
function reset(t0) { const t = WARP(t0); snow.update(t); clods.update(t); spray.update(t); const id = CUT.findLast(s => t0 >= s.at)?.id; snow.group.visible = clods.group.visible = spray.group.visible = !HIGH_WIDES.has(id); }

// ------------------------------------------------------------------ sound: hooves, feet, steel, the drums of Qi, horns
async function soundtrack() {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * story.duration), SR), E = createEpicSound(ctx, { seed: 91 });
  E.wind(0, story.duration, { gain: .05 });
  E.strings(0, PT.charge, ['D3', 'A3', 'F4'], { gain: .03 }); E.strings(PT.charge, story.duration - PT.charge, ['C3', 'G3', 'Eb4'], { gain: .036, trem: .2 });
  for (let t = 1; t < PT.charge + 8; t += .5) E.warDrum(t, { gain: t > PT.charge ? .34 : .22, pitch: .8 });   // Qi's drums, doubled at the charge
  E.warHorn(PT.haldorOrder + .1, 2.4, 'D2', { gain: .2 }); E.grunt(PT.haldorOrder, { gain: .2, pitch: .9, vowel: 'a', len: .6 }); E.grunt(PT.chiefOrder, { gain: .2, pitch: .7, vowel: 'o', len: .7 }); E.grunt(PT.charge - .25, { gain: .22, pitch: .95, vowel: 'a', len: .7 });
  // (epicSound's gallop(t0, t1): from t0 to t1, a stride's three beats 2.5 times a second a rider; round 03 called it with a time that does not exist
  // and round 04's first draft with durations, so neither played a hoof: now where the horses gallop)
  E.gallop(ST.cavMeet - .4, JOUST.t + 1.4, { rate: 2.5, gain: .3, riders: 2 }); E.gallop(17.8, 22.6, { rate: 2.5, gain: .34, riders: 18 }); E.gallop(20.0, 24.8, { rate: 2.6, gain: .28, riders: 12 });
  E.gallop(ST.wheel - .8, ST.rear + .2, { rate: 2.5, gain: .34, riders: 18 });
  E.bowCreak(CHASED.release - .5, { len: .4, gain: .2 }); E.bowRelease(CHASED.release, { gain: .36 }); E.arrowHit(CHASED.hit, 'armor', { gain: .3 }); E.bodyFall(CHASED.fall.land, { gain: .5 });
  if (CUT_TC) { E.swish(CUT_TC - .09, { gain: .3, len: .14, pitch: .85 }); E.bodyHit(CUT_TC, { gain: .5 }); E.grunt(CUT_TC + .04, { gain: .16, pitch: .75, vowel: 'a', len: .25 }); if (CUT_FALL?.flat) E.bodyFall(CUT_FALL.flat, { gain: .45 }); }
  if (BOWL) { E.bodyHit(BOWL.tb, { gain: .5 }); E.grunt(BOWL.tb + .03, { gain: .15, pitch: .8, vowel: 'o', len: .25 }); if (BOWL.fall.land) E.bodyFall(BOWL.fall.land, { gain: .55 }); }
  E.march(PT.footWalk, PT.charge, { gain: .12 }); E.steps(PT.charge, ST.footMeet + .5, { rate: 9, gain: .24 });
  E.roar(PT.charge + .1, 2.4, { gain: .18 });
  const near = BATTLE.blows.filter((b, i) => i % 3 === 0 && b.t < story.duration);
  for (const b of near) { if (b.pass) { if (Math.abs(b.t - CHASE.hit) < .05) continue; E.shieldHit(b.t, { gain: .3, breaks: false }); continue; } E.swish(b.t - .08, { gain: .08, len: .12 }); if (b.on === 'board' || b.on === 'heavy') E.shieldHit(b.t, { gain: .16, breaks: false }); else if (b.on === 'blade') E.swordClash(b.t, { gain: .12, heavy: 1 }); else E.bodyHit(b.t, { gain: .14 }); }
  for (const d of BATTLE.downs.filter((_, i) => i % 3 === 0)) E.bodyFall(d.t + .3, { gain: .14 });
  // the close fights, loud: steel on steel, steel on wood, a body
  for (const b of FI.blows) { E.swish(b.at - .1, { gain: b.weight >= 3 ? .26 : .18, len: .16, pitch: b.weight >= 3 ? .8 : 1.15 }); if (b.on === 'blade') E.swordClash(b.at, { gain: .42, heavy: 1 }); else if (b.on === 'board') { E.shieldHit(b.at, { gain: b.weight >= 3 ? .6 : .45, breaks: false }); if (b.weight >= 3) E.warDrum(b.at, { gain: .4, pitch: .8 }); } else if (b.on === 'body') { E.bodyHit(b.at, { gain: .45 }); E.grunt(b.at + .03, { gain: .14, pitch: .78, vowel: 'a', len: .2 }); } }
  for (const e of FI.events) if (e.kind === 'land') E.bodyFall(e.t, { gain: .5 });
  for (const A_ of ARCHERS) { E.bowCreak(A_.arrow.t0 - .5, { len: .4, gain: .16 }); E.bowRelease(A_.arrow.t0, { gain: .3 }); }
  E.swish(JOUST.t - .08, { gain: .26, len: .14 }); E.shieldHit(JOUST.t, { gain: .62, breaks: false }); E.warDrum(JOUST.t, { gain: .4, pitch: .7 }); E.grunt(JOUST.t + .06, { gain: .16, pitch: .7, vowel: 'o', len: .3 }); E.bodyFall(JOUSTED.fall.land, { gain: .7 }); E.mail(JOUSTED.fall.land + .03, { gain: .16, len: .4 });
  for (const a of BATTLE.arrows) { E.bowRelease(a.t0, { gain: .08 }); E.arrowHit(a.hitAt, a.into === 'body' ? 'armor' : 'earth', { gain: .12 }); }
  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

// ------------------------------------------------------------------ the battle from above (?plan): every unit's route, the meetings, the falls
if (PARAMS.has('plan')) {
  const c = document.createElement('canvas'); c.width = 1600; c.height = 1260; const g = c.getContext('2d'), S = 8, ox = -X0 * S + 20, oz = -Z0 * S + 20, P = (x, z) => [ox + x * S, oz + z * S];
  g.fillStyle = '#f2f4f8'; g.fillRect(0, 0, c.width, c.height);
  const COL = { qiInf1: '#1b47a4', qiInf2: '#1b47a4', qiInf3: '#1b47a4', qiArch1: '#4a7ad8', qiArch2: '#4a7ad8', qiCav1: '#0a8a8a', qiCav2: '#0a8a8a', qiChamp: '#066', qiChase: '#0aa', rdInf1: '#8a3a1a', rdInf2: '#8a3a1a', rdInf3: '#8a3a1a', rdCav: '#c87a1a', rdChamp: '#a85a0a', qiSkirm: '#123080', rdSkirm: '#6a2a10' };
  for (const m of BATTLE.men) { g.strokeStyle = COL[m.unit] + '55'; g.beginPath(); for (let t = 0; t <= PT.end; t += .5) { const w = BATTLE.where(m.idx, t), [px, pz] = P(w.x, w.z); t ? g.lineTo(px, pz) : g.moveTo(px, pz); } g.stroke(); }
  for (const d of BATTLE.downs) { const w = BATTLE.where(d.id, d.t + 1), [px, pz] = P(w.x, w.z); g.fillStyle = d.side === 'qi' ? '#1b47a4' : '#8a3a1a'; g.fillRect(px - 2, pz - 2, 4, 4); }
  g.fillStyle = '#000'; g.font = '16px sans-serif'; g.fillText(`The battle from above (x east, z south; 1 px = ${(1 / S).toFixed(3)} m). Lines: every man's route; squares: where each man fell.`, 20, c.height - 12);
  document.querySelector('#stage').replaceChildren(c);
}

// Theater Mode: the two leaders drawn in a few calls each (cineCompact.js); the copies are instanced already.
const compacted = compactCast([...leads, ...fighters, JH.q, JH.r, ...MOUNTED.flatMap(m => [m.rider, m.horse]), ...(CAPTAIN ? [CAPTAIN.fig] : [])], { rig, skipHidden: true });
await D0.mount({ shots, directors, reset, light: () => {}, grade: () => 'none', soundtrack, wavBase64, watch: [] });

// ------------------------------------------------------------------ for the checks
window.pilot.cast = [...leads, ...fighters, ...MOUNTED.map(m => m.rider), ...(CAPTAIN ? [CAPTAIN.fig] : [])];
/** The sword kit's check (cineSwordFight.auditBlows, the user's rules) on the close fights' blows, on the film's own figures. */
window.pilot.checkLooks = (o = {}) => auditLooks({ render: t => window.pilot.renderFrame(t), camera: stage.camera, shots: window.pilot.shotList(), cast: window.pilot.cast, ...o });   // (round 05: check-film-looks on this film: no copy's look changes in view)
window.pilot.checkBlows = (o = {}) => S.auditBlows({ render: t => window.pilot.renderFrame(t), blows: FI.blows, fighters, swords: true, ...o }).map(f => ({ ...f, who: f.who?.name ?? f.who }));
/** film/scripts/check-film-archery.mjs: the three archers' shots (cineArchery.auditArchery), on the film's own figures. */
const shotAudit = [...ARCHERS.map(a => ({ who: a.id, archer: a.archer, shot: a.seq.list[0], target: null, from: ST.archers, until: ST.struck - F })), { who: 'the horse-archer (the shot from the saddle)', archer: CHASED.archer, shot: CHASED.seq.list[0], target: null, from: ST.driven, until: ST.chaseDown - F }];   // (round 04: the shot from the saddle too)
window.pilot.checkArcheryForm = (o = {}) => AR.auditArchery({ render: t => window.pilot.renderFrame(t), shots: shotAudit, ranks: [], fps: FPS, ...o });
window.pilot.checkArchery = async () => shotAudit.map(S_ => ({ label: S_.who, release: S_.shot.release, flight: S_.shot.flight.time, distance: S_.shot.flight.from.distanceTo(S_.shot.flight.to), problems: [] }));
window.pilot.cutReport = () => FI.blows.filter(b => b.on !== 'air').map(b => ({ name: b.name, at: +b.at.toFixed(3), on: b.on, ...S.measureCut({ render: t => window.pilot.renderFrame(t), at: b.at, by: b.by, to: b.to, on: b.on }) }));
window.pilot.crowd = () => crowdFigures();
window.pilot.compact = Object.assign(compactPilot(), { cast: compacted });
window.pilot.THREE = T; window.pilot.debug = { stage, cast: [...leads, ...fighters, JH.q, JH.r, ...MOUNTED.map(m => m.rider)], horses: [JH.q, JH.r, ...MOUNTED.map(m => m.horse)], rig, battle: BATTLE, battleMs, ride: RIDE, templates: TPL, cull: CULL, set: { far: FAR, near: NEAR, land: LAND, lensSpots: LENS_SPOTS.length }, fights: FI, fighters: FIGHTERS };
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration }));
window.pilot.faceScript = script;
window.pilot.fps = FPS; window.pilot.times = { ...PT, ...ST };
window.pilot.lookProbe = createLookProbe({ stage, rig, cast: leads, render: t => window.pilot.renderFrame(t) });
/** The battle's blows the lens is close to (the close fights) and the riders' meeting, for the camera's check and the grips check. */
window.pilot.impacts = () => FI.blows.map(b => ({ t: b.at, weight: b.weight ?? 2, by: b.by.name, to: b.to.name, at: b.point, dir: [1, 0, 0], on: b.on, felt: b.on !== 'air' }));
window.pilot.combat = () => [{ name: 'the close fights', from: ST.fights, to: ST.round, holds: [] }];
// (round 04: act VI's closing6 films the champion from behind on purpose, and a man bowled over leaves the frame: declared, as the camera check asks)
const BACK = new Set(['cavMeet', 'ridersAfter', 'strikeBowl', 'driven']);   // (lenses behind their subject on purpose; 'driven' is behind the horse-archers' flank, looking where they ride: check-film-camera on hold b2)
const camPlan = Object.fromEntries(shots.map(s => { const id = shotsRaw.find(r => r.name === s.name)?.id; return [s.name, { kind: 'free', subject: (SUBJECT[id] ?? [null])[0], ...(BACK.has(id) ? { back: true } : {}) }]; }));
window.pilot.checkCamera = (o = {}) => auditCamera({ render: t => window.pilot.renderFrame(t), camera: stage.camera, shots: window.pilot.shotList(), plan: camPlan, cast: [...leads, ...fighters], fps: FPS, ...o });
/** film/scripts/check-film-acting.mjs: every blow of the close fights and both leaders' orders, as declared actions (cineActing.auditActing). */
const ACTIONS = [...FI.blows.filter(b => b.on !== 'air').map(b => ({ who: b.by, tip: b.by.props.tip, at: b.at, name: b.name, ...(b.stopped ? { reach: false } : {}), swing: true })),
  ...[[haldor, PT.haldorOrder, 'Haldor: the order to the riders'], [chief, PT.chiefOrder, 'the chief: his order'], [haldor, PT.charge - .25, 'Haldor: the order to charge']].map(([who, at, name]) => ({ who, tip: who.props.tip, at, name }))];
window.pilot.checkActing = (o = {}) => A.auditActing({ render: t => window.pilot.renderFrame(t), camera: stage.camera, duration: story.duration, fps: story.fps, cast: [...leads, ...fighters], groups: [], cuts: CUT.map(c => c.at), actions: ACTIONS, landings: [], ...o });
window.pilot.actingReport = () => ACTIONS.map(a => { const P = []; for (let i = -30; i <= 30; i++) { window.pilot.renderFrame(a.at + i * F); a.who.updateMatrixWorld(true); P.push(a.tip.getWorldPosition(new T.Vector3())); } const s_ = A.strikeProfile(P, 30); return { name: a.name, who: a.who.name, at: +a.at.toFixed(3), strike: s_.strike, wind: s_.wind, holdFrames: s_.holdFrames }; });
/** film/scripts/check-film-horses.mjs: every full mount (round 04: the champions, the riders the lens comes close to in each cavalry shot, the horse-archer
 *  and the man he shoots), as cineRide.auditRide reads them; the copies are not full mounts (the study checks their speeds against the gallop band). */
window.pilot.checkRiding = (o = {}) => R.auditRide({ render: t => window.pilot.renderFrame(t), mounts: [{ name: 'the joust: the Qi rider', horse: JH.q, rider: JQ, from: ST.cavMeet, to: ST.cavLens - F, hands: 'left', clock: WARP }, { name: 'the joust: the raider', horse: JH.r, rider: JR, riderUntil: JOUST.t, from: ST.cavMeet, to: ST.cavLens - F, hands: 'none', busy: () => ({ L: true, R: true }), clock: WARP },
  ...RIDERS.audit().map(m => ({ ...m, clock: WARP, ...(m.rider === CUTTER?.rider ? { busy: () => ({ L: false, R: true }) } : {}) })), ...CHASED.audit.mounts], troops: [], fallen: [{ name: 'the joust: the raider', fig: JR, from: JOUST.t, until: ST.cavLens - F }, ...CHASED.audit.fallen], groundAt, fps: FPS, from: ST.cavRide, to: ST.strikeWide - F, ...o });
/** film/scripts/check-film-story.mjs: the test has no spoken lines (the user: no conversation); its captions say what to look at. */
window.pilot.checkStory = o => claimChecker({ claims: {}, lines: story.lines, render: window.pilot.renderFrame, ...o });
/** The army battle's own check (cineArmyBattle.auditArmy) on the battle as played, the foot's clash declared from the first contact to the rout. */
window.pilot.checkArmy = (o = {}) => { const fc = AB.firstContact(BATTLE, 'qiInf2', 'rdInf2'); return AB.auditArmy(BATTLE, { clashes: QI_INF.map((a, k) => ({ a, b: RD_INF[k], from: (fc?.t ?? PT.anvilLocks) + 2, to: PT.rout })), step: 2, ...o }); };
window.pilot.battleReport = () => { const fc = AB.firstContact(BATTLE, 'qiInf2', 'rdInf2'), cc = AB.firstContact(BATTLE, 'qiCav1', 'rdCav'); return { ms: battleMs, men: BATTLE.N, pairs: BATTLE.pairs.length, blows: BATTLE.blows.length, downs: { qi: BATTLE.downs.filter(d => d.side === 'qi').length, rd: BATTLE.downs.filter(d => d.side === 'rd').length }, footContact: fc?.t, ridersContact: cc?.t, arrows: BATTLE.arrows.length, inBody: BATTLE.arrows.filter(a => a.into === 'body').length, joust: { at: JOUSTED.blow.at, depth: JOUSTED.blow.depth, along: JOUSTED.blow.along, moved: JOUSTED.blow.moved, lane: +JOUSTED.lane.toFixed(2), land: +JOUSTED.fall.land.toFixed(2) }, archers: ARCHER_IDS, fights: FI.blows.map(b => ({ name: b.name, at: +b.at.toFixed(3), on: b.on, along: b.along, depth: b.depth })) }; };
/** (builder round 04) what was solved and picked, for the delivery */
window.__round04 = { rear: REAR && { id: REAR.id, k: REAR.k }, duck: DUCK && { t: DUCK.t, q: DUCK.q, r: DUCK.r }, captain: CAPTAIN && { order: CAPTAIN.order, mark: CAPTAIN.mark, clear: CAPTAIN.clear }, riders: RIDERS.assigned.map(a => [a.id, a.side + a.k, +a.from.toFixed(2), +a.to.toFixed(2)]), chase: { release: +CHASED.release.toFixed(3), hit: CHASED.hit, speed: +CHASED.speed.toFixed(1), land: +CHASED.fall.land.toFixed(2), spot: CHASED.spot.map(x => +x.toFixed(2)) }, strike: { cut: STRIKE.cut && { by: CUTTER?.id, to: TURNER_ID, t: CUT_TC, off: [+TURN_OFF.x.toFixed(2), +TURN_OFF.z.toFixed(2)], contact: CUT_DEPTH }, bowl: BOWL && { by: BOWL.by, to: BOWLED_ID, t: BOWL.tb } }, warp: WARP.stops, joust: { t: JOUSTED.tc, depth: JOUSTED.blow.depth, along: JOUSTED.blow.along } };
window.pilot.frameCost = t => { const info = stage.renderer.info, auto = info.autoReset; info.autoReset = false; info.reset(); window.pilot.renderFrame(t); const r = { t, calls: info.render.calls, triangles: info.render.triangles }; info.autoReset = auto; return r; };

// ------------------------------------------------------------------ nothing through anything solid (check-film-solids.mjs)
const PASS = new Set([0, B.SNOW_LAYER, B.SHORT_GRASS, B.TALL_GRASS].filter(x => x !== undefined));
const solidAt = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return !!id && !PASS.has(id); };
window.pilot.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 12, times } = {}) => {
  const found = [], P = new T.Vector3();
  const note = (what, through, t) => { const f = found.findLast(o => o.what === what && o.through === through); if (f && t - f.to < .3) f.to = t; else found.push({ what, through, from: t, to: t }); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (const t of ts) {
    window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    if (solidAt(stage.camera.position.x, stage.camera.position.y, stage.camera.position.z)) note('the camera', 'a block', t);
    for (const a of leads) { if (!a.visible) continue; for (const [nm, o] of [['hips', a.hips], ['chest', a.chest], ['head', a.head]]) { const p = o.getWorldPosition(P.clone()); if (solidAt(p.x, p.y, p.z)) note(`${a.name}'s ${nm}`, 'a block', t); } }
    for (const m of BATTLE.men) { const s = BATTLE.state(m.idx, t); if (s.down) continue; if (solidAt(s.x, GY + 1, s.z)) note(m.id, 'a block', t); }
    await new Promise(r => setTimeout(r, 0));
  }
  return found;
};
