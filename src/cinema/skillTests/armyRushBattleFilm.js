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
import { settleFallen, lainPose } from './groundFallen.js';
import { BLOCKS as B } from '../../blocks.js';
import { ARMY_RUSH_STORY as story, T as ST, FPS, CUT, END_SHOT } from './armyRushBattleStory.js';
import { makeBattle, FIELD, PT, QI_INF, RD_INF, QI_ARCH, QI_CAV } from './armyRushBattlePlan.js';
import { createCams, CM, EAST, WEST, HALDOR_ROUTE, haldorAt, turnerOf, ridersAt, strikeBlows, rearOf, MEASURE, routOf } from './armyRushBattleMoves.js';
import { DUELS, DUEL_SHOTS, DUEL_WHIPS, createDuels, duelScripted, duelHidden, actLive } from './armyRushBattleDuels.js';
import { createBake } from '../cineBake.js';
import { JOUST, passesOf, joustHidden, createJoust, cutPoses, cutAt } from './armyRushBattleJoust.js';
import { createRiders } from './armyRushBattleRiders.js';
import { CHASE, chasePasses, chaseHidden, createChase } from './armyRushBattleChase.js';
import * as S from '../cineSwordFight.js';
import * as AR from '../cineArchery.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from '../claudeStage.js';
import { createDirector, arrowCam } from '../claudeDirector.js';
import * as IF from '../ironFigure.js';
import { CAST_KIT, FACE_STYLE, shield as castShield, bow as castBow, villagerFace } from '../brokenCastGemini4.js';
import { haldor as haldorFig, mountainRaider } from '../brokenCastEp2.js';
import { createMinecraftSword, createMinecraftShield } from '../minecraftWeapons.js';
import { watchLayers } from '../../outfitLayers.js';
import { createLookRig, createLookProbe } from '../cineLook.js';
import { replacePaintedFace, faceScript, auditFaces } from '../cineFaceAct.js';
import { FACE, FACE_FADE, strikerKeys, struckKeys, mergeKeys, unknownFaces } from './armyRushBattleFaces.js';
import * as SF from '../cineFigureSurface.js';
import { createEpicSound } from '../epicSound.js';
import { wavBase64 } from '../claudeSound.js';
import { EXPRESSIONS } from '../claudeFace.js';
import { blink as blinkAt } from '../claudeActors.js';
import { createModelArmy, crowdFigures, auditLooks } from '../cineArmy.js';
import { modelCrowd } from '../cineCrowd.js';
import { compactCast, compactPilot } from '../cineCompact.js';
import { auditCamera, hitStop, impactCam, fightTier } from '../cineCamera.js';
import { claimChecker, stillness } from '../cineStory.js';
import { whipIn, whipSmear, pushIn, travelCam, frameFor, timeRamp, smearOf, poseOf, fightWhip, camAxes, toScreen } from '../cineShots.js';
import * as A from '../cineActing.js';
import * as R from '../cineRide.js';
import * as AB from '../cineArmyBattle.js';
import { route } from '../cineGait.js';
import * as SET from './armyRushBattleSet.js';
import * as CS from '../cineCrowdShots.js';
import { fewLensOf, keepOut, focusOf } from './armyRushBattleFocus.js';
import { createStandIns } from './armyRushBattleStandIns.js';

const { person, SKIN } = CAST_KIT;
const PI = Math.PI, F = 1 / FPS, v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const PARAMS = new URLSearchParams(location.search);

// ------------------------------------------------------------------ the battle, played once
const t0Battle = performance.now();
// the three archers the lens comes close to (FR 10:11.63: three abreast, each at his own moment): full figures made archers by cineArchery
const HIDDEN = [...duelHidden(), ...joustHidden(ST.cavRide, ST.cavLens), ...chaseHidden(ST.driven, ST.archers)];
const BATTLE = makeBattle({ scripted: duelScripted(), passes: [...passesOf(), ...chasePasses()], hidden: HIDDEN });
// (the three: of the front rank, the three nearest its middle who loose inside the archers' shot, each on his own frame)
// (an archer looses six volleys: the close archers' arrow is the one loosed inside their shot)
// (round 10, Gemini B2: the arrow of the volley on the captain's order (PT.volley), not the tail of the 23.9 volley: two of round 09's four loosed at 25.2, so
// the order fell before the shot opened, the rank's cycle was not spread (rankOrder's since) and the four stood in one held pose for 2 s)
const closeArrow = id => BATTLE.arrows.find(a => a.by === id && a.t0 > PT.volley && a.t0 < ST.struck - .1);
// (round 07, Opus B1/M3, Gemini R3/R7: the two the lens is close to are the pair of the rank's southmost file, front and back row, who loose in both the
// first volley and the archers' own shot: seen from the south they stand ACROSS the frame at one depth (one band, the lens wide open), the rest of the
// rank running away north behind them as a soft band of drawn bows; and the first volley is loosed by full archers of the kit, not by copies that cannot draw)
const firstArrow = id => BATTLE.arrows.find(a => a.by === id && a.t0 > ST.cavGo + .3 && a.t0 < ST.rdFollow - .1);   // (round 14: ST.rdFollow, the first volley's sky, is round 13's ST.rdCav)
// (round 08, the parity loop's rule 1 and Opus M2: FOUR of the rank with their captain: five; ARCHERY S3)
// (round 10, Gemini B2: the four southmost of the two front rows who loose BOTH inside the first volley's shot (by 10.25, the shot ends at 10.4: round 09's two
// southmost files loosed at 10.45-10.89, after the cut, and no arrow left a bow on screen) and on the captain's order in their own shot; the front row kneels)
const ARCHER_IDS = (() => { const ok = BATTLE.men.filter(m => m.unit === 'qiArch2' && m.row <= 1 && closeArrow(m.id) && firstArrow(m.id) && firstArrow(m.id).t0 < ST.anvilAdv - .15)
    .sort((p, q) => BATTLE.where(q.idx, ST.archers).z - BATTLE.where(p.idx, ST.archers).z).slice(0, 4);
  const r0 = ok.filter(m => m.row === 0), r1 = ok.filter(m => m.row !== 0), out = []; for (let i = 0; i < 4; i++) { const m = (i % 2 ? r1 : r0).shift() ?? r0.shift() ?? r1.shift(); if (m) out.push(m); }
  return out.map(m => m.id); })();
const ARCHER_ROW = new Map(BATTLE.men.filter(m => ARCHER_IDS.includes(m.id)).map(m => [m.id, m.row]));
// (round 12, Opus M2, Gemini B2: each archer keeps his OWN cycle: his release is the kit's rankOrder's (0.2-0.5 s after the captain's order, each on his own frame), and
// the battle's arrow for him follows it (its t0 and arrival moved by the same few frames). Round 11 fitted each hold to the battle's ripple (fit()): the draws began
// apart and the releases fell up to 1.1 s after the order, so the four stood at the full draw together for a second. An arrow that goes into a man keeps within
// 3 frames of the battle's time (he is given the slot nearest his own); the battle's record of who falls when is not changed)
const FIRST_OF = new Map(ARCHER_IDS.map(id => [id, firstArrow(id)])), CLOSE_OF = new Map(ARCHER_IDS.map(id => [id, closeArrow(id)]));
const ORDER1 = Math.min(...ARCHER_IDS.map(id => FIRST_OF.get(id).t0)) - .3, ORDER2 = Math.min(...ARCHER_IDS.map(id => CLOSE_OF.get(id).t0)) - .3;
const RANK1 = AR.rankOrder(ARCHER_IDS.length, { order: ORDER1, react: [.2, .5], since: ST.cavGo, seed: 11 }), RANK2 = AR.rankOrder(ARCHER_IDS.length, { order: ORDER2, react: [.2, .5], since: ST.archers - .2, seed: 9 });
const SLOT_OF = (() => { const out = { first: new Map(), close: new Map() };
  for (const [key, OF, RK] of [['first', FIRST_OF, RANK1], ['close', CLOSE_OF, RANK2]]) { const free = RK.map((o, i) => i), ids = [...ARCHER_IDS].sort((p, q) => (OF.get(q).into === 'body') - (OF.get(p).into === 'body') || OF.get(p).t0 - OF.get(q).t0);
    for (const id of ids) { const a = OF.get(id), body = a.into === 'body'; let best = free[0]; if (body) { for (const i of free) if (Math.abs(RK[i].release - a.t0) < Math.abs(RK[best].release - a.t0)) best = i; } else best = [...free].sort((i, j) => RK[i].release - RK[j].release)[0]; free.splice(free.indexOf(best), 1);
      const want = Math.round((RK[best].release + .5 / FPS) * FPS) / FPS, d = want - a.t0; a.t0 += d; a.hitAt += d; out[key].set(id, { slot: best, o: RK[best], moved: +d.toFixed(3) }); } }
  return out; })();
// (their places in both their shots: the two southmost files of the rank's two front rows, set with the stands below; the copies of those files are left out)
const TURNER_ID = turnerOf(BATTLE);   // (armyRushBattleMoves.js: the man of the rear rank the hammer's first cut from the saddle will strike)
const STRIKE = strikeBlows(BATTLE), BOWLED_ID = STRIKE.bowl ? BATTLE.men[STRIKE.bowl.to].id : null;   // (round 04: act VIII's cut and the man bowled over, from the battle's own blows)
const TURNER_AT = BATTLE.where(TURNER_ID, ST.turn), RIDERS_AT = ridersAt(BATTLE);   // (where he stands as he turns; the hammer he turns to)
HIDDEN.push({ id: TURNER_ID, from: ST.turn, to: ST.rout });   // (on the cut: 0.05 s before it he appeared inside the high wide, check-film-motion on the final hold)
if (BOWLED_ID) HIDDEN.push({ id: BOWLED_ID, from: ST.strikeBowl, to: ST.rout });   // (handed over on the cut: from 1.5 frames before it he appeared in the strike's view, check-film-motion)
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
// (round 10, Opus B1: a shot may push the look's haze and lit air back: the champions' meeting is a long lens over 40-50 m of open air, and dusk's haze from twice
// the subject's distance and its lit air washed the frame to a pale fog)
const LOOK_EXTRA = { cavMeet: { haze: { start: 3.5, reach: 180 }, air: { strength: .06 } }, chaseDraw: { haze: { start: 4, reach: 160 }, air: { strength: .06 } }, driven: { haze: { start: 4, reach: 160 }, air: { strength: .08 } },   /* (round 11, Opus B1 17: the raiders beyond the horse-archer read as riders, not the sky's colour) */ joustFace: { haze: { start: 3.5, reach: 180 }, air: { strength: .06 } }, mass: { expose: true }, cavGo: { haze: { start: 3.5, reach: 150 }, air: { strength: .06 } }, archers: { haze: { start: 3.5, reach: 150 }, air: { strength: .06 } } };   /* (round 13: 23's raider three-quarter to the lens, his face away from the low sun) */   // (round 12: a long lens over 12-27 m of air, as the meeting's)
const LOOK = (subject, id) => ({ name: 'natural', time: 'dusk', sun: SUN, subject, ...(LOOK_EXTRA[id] ?? {}) });

// ------------------------------------------------------------------ cast: the leaders, on the foundations
const M_ = (c, cols, rows, kind, seed, over) => SF.mosaic(c, cols, rows, { kind, seed, over });
FACE_STYLE.human = true;
const LOOKS = {
  haldor: { skin: SKIN.light, iris: '#2a7e56', hair: ['#4a2b16', 0], beard: '#4a2b16', browThick: .44 },
  chief: { skin: '#a8845e', iris: '#9c3222', hair: ['#241c16', 0], beard: '#241c16', browThick: .5 },
};
const haldor = haldorFig(); SF.surfaceFigure(haldor, { skin: LOOKS.haldor.skin });
replacePaintedFace(haldor, LOOKS.haldor, IF.paintedFace); haldor.userData.skin = LOOKS.haldor.skin;
const chief = (() => { const was = SKIN.pillager; SKIN.pillager = LOOKS.chief.skin; try { return mountainRaider(7); } finally { SKIN.pillager = was; } })(); chief.name = 'chief'; SF.surfaceFigure(chief, { skin: LOOKS.chief.skin });   // (round 10, Gemini M2: his head and hands in his own skin)
replacePaintedFace(chief, LOOKS.chief, IF.paintedFace); chief.userData.skin = LOOKS.chief.skin;
// (the chief's horned hood stays; a fur mantle over the shoulders marks him out of his men)
SF.pauldrons(chief, { base: '#5a4636', mid: '#6e5a46', plateC: '#8a7660', glow: null, seed: 41 });
if (chief.props.shield) { chief.props.shield.removeFromParent(); chief.props.shield = null; }   // (round 12, Opus m7, Gemini m1: his round board on his forearm lay flat like a tray as his axe went up: he gives the order with his axe alone)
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
// (round 08: the close fights' Qi men get an acting face (FACIAL_ACTING), as the sword-fight test's Balin has: eyes with whites, brows and a mouth on the clean skin)
const QI_FACE = k => ({ skin: SKIN.villager, iris: ['#3a6a8a', '#2f5a3a', '#4a3a2a', '#3a5a7a', '#2f4a6a'][k % 5], hair: ['#2a1a12', 0], beard: ['#2a1a12', '#3a2414', '#241810', '#4a2e18', '#2e2016'][k % 5], browThick: .44 });
async function qiSoldier(name, { bow = false, rider = false, template = true, seed = 0, acting = false } = {}) {
  const skin = SKIN.villager, c = bow ? '#2a4c94' : NAVY;
  const f = person({ name, skin, robe: c, skirt: false, tall: 1, boot: '#2a1c14', hand: '#3a2a20', ...cloth(c, skin, bow ? 70 : rider ? 80 : 60),
    face: { iris: '#3a6a8a', brow: '#2a1a12' },
    extras: g => { if (bow) SF.hood(g, '#24406e', { edge: '#4a6290' }); else SF.helmet(g, { glow: null, crest: rider, seed: 3 }); SF.breastplate(g, { glow: null, seed: 11 }); if (!bow) SF.pauldrons(g, { glow: null, k: .85, seed: 5 }); SF.cuffs(g, { kind: 'leather', colour: '#3a2a20', band: '#5a4634' }); SF.belt(g, { colour: '#2a1c14', buckle: GOLD }); } });
  SF.surfaceFigure(f, { skin, floor: !template });
  if (acting) { replacePaintedFace(f, QI_FACE(seed), IF.paintedFace); f.userData.skin = QI_FACE(seed).skin; }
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
// (round 08: a full raider's hood ends behind the plane of his face, as the sword-fight test trims its raider's: its sides half as deep and moved back,
// their front edges with them, so from the side a cheek, the beard and an eye show; round 07's close raiders were blank boxes from the side, b1's frames)
function trimHood(f) { const [hw, , hd] = f.spec.head.size; let n = 0; const meshes = []; f.head.traverse(o => { if (o.isMesh && o.parent === f.head) meshes.push(o); });
  for (const m of meshes) { if (!m.geometry) continue; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, w = (b.max.x - b.min.x) * m.scale.x, h = (b.max.y - b.min.y) * m.scale.y, d = (b.max.z - b.min.z) * m.scale.z;
    if (Math.abs(m.position.x) > hw * .4 && w < hw * .25 && d > hd * .85 && h > .3) { m.scale.z = .5; m.position.z += hd * .27; n++; }
    else if (Math.abs(m.position.x) > hw * .4 && w < hw * .25 && d < hd * .25 && h > .3 && m.position.z < -hd * .35) { m.position.z += hd * .5; n++; } }
  f.userData.hoodTrim = n; if (!n) console.error(`trimHood: no hood sides found on ${f.name} (${meshes.length} pieces on the head: ${meshes.slice(0, 12).map(m => { const b = m.geometry.boundingBox; return [(b.max.x - b.min.x).toFixed(2), (b.max.y - b.min.y).toFixed(2), (b.max.z - b.min.z).toFixed(2), m.position.x.toFixed(2), m.position.z.toFixed(2)].join('/'); }).join(' ')})`); }
async function raider(name, { rider = false, template = true, seed = 0, left = false } = {}) {
  // (round 10, Gemini M2: the kit's raider is built in the pillagers' grey skin, and only his face was repainted: a warm face on a grey head with grey hands. Built in his
  // own face's warm skin, head, hands and all, copies too, so a raider seen close and his copy are one man)
  const wasSkin = SKIN.pillager; SKIN.pillager = RAIDER_FACE(seed).skin; let f; try { f = mountainRaider(rider ? 5 : 2); } finally { SKIN.pillager = wasSkin; } f.name = name;   // (round 04: the copies' own variant, close or not: variants 1 and 3 wear the other pelt, so a
  // raider seen close changed colour when his copy took over, the lead's note of 19:10; a close raider is his own by his face)
  for (const k of ['axe', 'sword']) if (f.props[k]) { f.props[k].removeFromParent(); f.props[k] = null; }
  SF.surfaceFigure(f, { skin: '#a8845e', floor: !template });
  if (!template) { replacePaintedFace(f, RAIDER_FACE(seed), IF.paintedFace); f.userData.skin = RAIDER_FACE(seed).skin; trimHood(f); }
  // (round 07, Opus M2 and Gemini R3: the copies' painted face in the full figures' warm skin and brown irises, the warpaint off: the kit's grey face with
  // red eyes made the copies a second people beside the film's own raiders, and their expressions could not be read. A painted face still, so the crowd
  // draws its variants as before)
  else { const [hw, hh, hd] = f.spec.head.size, look = RAIDER_FACE(seed), face = IF.paintedFace([hw, hh], [0, hh / 2, -hd / 2 - .0035], villagerFace({ skin: look.skin, iris: look.iris, brow: '#2a1c14', beard: look.beard }), { res: 128 }); face.set({}); f.face?.plane?.removeFromParent(); f.head.add(face.plane); f.face = face; f.userData.skin = look.skin; }
  f.props.weapon = await createMinecraftSword(left ? f.handL : f.handR, rider || left ? 'iron_sword' : 'stone_sword',   /* (round 10, Gemini M3: the close fights' raiders a light blade, as the sword-fight test's raider has: the dark stone blade was lost against the pelts) */ { length: 1.0, depth: .06, hand: left ? 'L' : 'R', metalness: .26, roughness: .62 }); f.props.tip = tipOf(f.props.weapon, 1.0); if (template) A.gripAtGuard?.(f.props.weapon);   // (not for a close fight's full figures: the sword kit solves a hand-held blade, as the study's box figures hold it; with the grip under the guard F1's cut went 16 cm through the board)
  if ((rider || left) && f.props.shield) { f.props.shield.removeFromParent(); f.props.shield = null; }   // (round 08: the close fights' raiders fight as the sword-fight test's, a sword in the left hand and no board)
  // (a raider seen close carries the game's shield in his fist, as the Qi men and the joust's raider do and as the sword kit's solve and the study hold
  // a board: the kit's round shield on his forearm stood where F2's rising cut passed, 77 cm through it on the contact frame, b3's audit)
  else if (f.props.shield) { f.props.shield.removeFromParent(); f.props.shield = createMinecraftShield(f.handL, { width: .6, height: .9, gripGap: .125 }); }
  if (template) ARMY_TEMPLATES.push({ fig: f, weapon: 'sword', kind: rider ? 'horse' : 'foot' });
  return f;
}
// the eight men of the close fights: full figures dressed as the copies are (the same builders, their own looks), each with an acting body
// (round 08, Opus B3, Gemini B1, the user: the close fights at the sword-fight test's level: the test's own acts on five pairs (armyRushBattleDuels.js). Each pair
// as the test's two: a Qi man, his sword in his right hand and his board on his left arm, and a raider, his sword in his LEFT hand and no board; both held under
// the guard in fists that turn (cineActing.gripAtGuard, ironFigure.wristFists), as the test holds them; faces that act)
const DUEL_FIGS = {}; for (const [k, D] of DUELS.entries()) { const q = await qiSoldier(`qi ${D.id}`, { template: false, seed: k, acting: true }), r = await raider(`raider ${D.id}`, { template: false, seed: 20 + k, left: true }); q.props.shield ??= createMinecraftShield(q.handL, { width: .6, height: .9, gripGap: .125 }); for (const f of [q, r]) { A.gripAtGuard?.(f.props.weapon); IF.wristFists?.(f); } for (const piece of [q.props.shield, r.props.weapon]) piece?.traverse(o => { o.userData.compact = false; }); DUEL_FIGS[D.id] = { q, r }; }
// (round 10, Opus M1, Gemini B2: the close archers' faces hidden under their hoods as they look up along a lobbed arrow: the hood's two front edges stood 5 cm proud of
// the face at its sides and hid it from any lens off its front. Here they stand back behind the face's plane and the brow is shallower, as the raiders' hoods were
// trimmed in round 08 (trimHood); every archer an acting face (FACIAL_ACTING), as the test's rank shows its faces)
function trimArcherHood(f) { let n = 0; f.props.hood?.traverse(o => { if (!o.isMesh) return; if (/hood edge/.test(o.name) && Math.abs(o.position.x) > .05) { o.position.z += .06; n++; } else if (/hood brow/.test(o.name)) { o.position.z += .03; o.scale.y = .7; n++; } }); f.userData.hoodTrim = n; if (!n) console.error(`trimArcherHood: no hood edges on ${f.name}`); }
const archerFigs = []; for (const [k] of ARCHER_IDS.entries()) { const f = await qiSoldier(`qi archer ${k}`, { bow: true, template: false, seed: k, acting: true }); f.props.bow?.removeFromParent(); f.props.bow = null; trimArcherHood(f); archerFigs.push(f); }
// the joust's two riders, full figures on the game's horses (Qi's 1.42, the raiders' mountain horse 1.22)
const JQ = await qiSoldier('qi rider (joust)', { rider: true, template: false, seed: 61, acting: true })   /* (round 15, the user's point 2: every figure in focus wears the acting face of FACIAL_ACTING, never the kit's painted one) */, JR = await raider('raider rider (joust)', { rider: true, template: false, seed: 2 });
JR.props.shield = createMinecraftShield(JR.handL, { width: .6, height: .9, gripGap: .125 }); JR.props.shield.userData.face = .185;
// (round 04, the lead's note of 19:10: a full mount wears the coat and blaze of the copy it stands in for, so a horse does not change its coat
// when a copy takes over: the copies of a side take coat k % 4 by their place k among the side's riders, the blaze by the coat's)
const RIDER_UNITS = { qiRiders: [...QI_CAV, 'qiChamp', 'qiChase'], rdRiders: ['rdCav', 'rdChamp'] };
const HORSES = { qiRiders: { size: 1.42, coats: ['gray', 'chestnut', 'white', 'creamy'] }, rdRiders: { size: 1.22, coats: ['chestnut', 'brown', 'darkbrown', 'chestnut'] } };   // (round 12, Gemini M3: the raider champion's horse chestnut (k 12), not dark brown: a black shape on the snow near the lens (HORSE_RIDING's known limit 4); the shot man's stays chestnut)
const COAT_OF = new Map(); for (const side of ['qiRiders', 'rdRiders']) BATTLE.men.filter(m => RIDER_UNITS[side].includes(m.unit)).forEach((m, k) => { const ci = k % HORSES[side].coats.length; COAT_OF.set(m.id, { coat: HORSES[side].coats[ci], marking: ci % 2 }); });
const looksOf = id => COAT_OF.get(id) ?? {};
const JH = { q: R.createRideHorse({ name: 'joust horse (Qi)', size: 1.42, ...looksOf(JOUST.q) }), r: R.createRideHorse({ name: 'joust horse (raider)', size: 1.22, ...looksOf(JOUST.r) }) };
for (const h of Object.values(JH)) { h.visible = false; scene.add(h); }
// the raider at the back of the right block who turns to the riders behind him (a full figure in place of his copy in that shot)
const TURNER = await raider('raider (turns)', { template: false, seed: 5 });
// the man the hammer's horse bowls over: his own figure (round 04 played him with F1's raider, killed at 33.3 and on his feet again at 40.6)
const BOWLED_FIG = await raider('raider (bowled over)', { template: false, seed: 7 });
// (round 06, Opus M1 and the brief, the crowd test's case C, S8: the rout switches to three of its last men, each his own fear: full figures with faces that
// act, standing in for their copies from the cut onto them)
const RUNNER_FIGS = []; for (let k = 0; k < 3; k++) RUNNER_FIGS.push(await raider(`raider (flees) ${k}`, { template: false, seed: 11 + k }));
// (round 08, the parity loop's rule 1: five full figures where a shot is close to the foot, standing in for its men: five of Qi (the anvil's file), five raiders
// (the men under each volley); armyRushBattleStandIns.js)
const STAND_QI = [], STAND_RD = []; for (let k = 0; k < 5; k++) { STAND_QI.push(await qiSoldier(`qi (stands in) ${k}`, { template: false, seed: 50 + k, acting: true })); STAND_QI[k].props.shield ??= createMinecraftShield(STAND_QI[k].handL, { width: .6, height: .9, gripGap: .125 }); STAND_RD.push(await raider(`raider (stands in) ${k}`, { template: false, seed: 30 + k })); }
const fighters = [...Object.values(DUEL_FIGS).flatMap(o => [o.q, o.r]), ...STAND_QI, ...STAND_RD, ...archerFigs, JQ, JR, TURNER, BOWLED_FIG, ...RUNNER_FIGS];
for (const f of fighters) { f.visible = false; scene.add(f); }
const TPL = { qiFoot: await qiSoldier('qi soldier'), qiArcher: await qiSoldier('qi archer', { bow: true }), qiRider: await qiSoldier('qi rider', { rider: true }), qiRiderDown: await qiSoldier('qi rider', { rider: true }), rdFoot: await raider('raider'), rdRider: await raider('raider rider', { rider: true }), rdRiderDown: await raider('raider rider', { rider: true }) };
// (round 06, Opus M6, Gemini F9, round 05's G7: no board's rim and no helmet's crown burns white under the low sun: every metal of the film's figures at most 0.3
// metal and 0.58 rough (the game's shield trims were 0.62 and 0.36), before the copies are made from them; the natural look's own test has no white trims)
const tame = root => root?.traverse?.(o => { for (const m of [o.material].flat().filter(Boolean)) if ((m.metalness ?? 0) > .3) { m.metalness = .3; m.roughness = Math.max(m.roughness ?? .5, .58); m.needsUpdate = true; } });
for (const f of [...leads, ...fighters, ...Object.values(TPL)]) tame(f);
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
function noted(key, make) { const before = new Set(scene.children), out = make(); CULL[key] = { meshes: scene.children.filter(o => !before.has(o) && o.isInstancedMesh), pts: [] }; SF.floorMaterials(CULL[key].meshes); for (const m of CULL[key].meshes) tame(m); return out; }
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
for (let k = 0; k < 5; k++) POOLS.qi.push({ rider: await qiSoldier(`qi rider ${k}`, { rider: true, template: false, seed: 20 + k, acting: true })   /* (round 15: the acting face; Gemini m5: the painted mouths read shut) */, horse: R.createRideHorse({ name: `qi horse ${k}`, coat: HORSES.qiRiders.coats[k % HORSES.qiRiders.coats.length], size: HORSES.qiRiders.size, marking: (k % HORSES.qiRiders.coats.length) % 2 }), coat: HORSES.qiRiders.coats[k % HORSES.qiRiders.coats.length] });
for (let k = 0; k < 3; k++) POOLS.rd.push({ rider: await raider(`raider rider ${k}`, { rider: true, template: false, seed: 6 + k }), horse: R.createRideHorse({ name: `raider horse ${k}`, coat: HORSES.rdRiders.coats[k % HORSES.rdRiders.coats.length], size: HORSES.rdRiders.size, marking: (k % HORSES.rdRiders.coats.length) % 2 }), coat: HORSES.rdRiders.coats[k % HORSES.rdRiders.coats.length] });
// the horse-archer (HORSE_RIDING act IV: a bow from the archery kit, no sword) and the raider he shoots out of his saddle
const CH = { archer: { rider: await qiSoldier('qi horse-archer', { rider: true, template: false, seed: 31, acting: true })   /* (round 15: the acting face) */, horse: R.createRideHorse({ name: 'horse-archer\'s horse', size: HORSES.qiRiders.size, ...looksOf(CHASE.archer) }) },
  victim: { rider: await raider('raider rider (shot)', { rider: true, template: false, seed: 9 }), horse: R.createRideHorse({ name: 'raider horse (shot)', size: HORSES.rdRiders.size, ...looksOf(CHASE.victim) }) } };
{ const f = CH.archer.rider; f.props.weapon?.removeFromParent(); f.props.weapon = null; f.props.tip = null; }
const MOUNTED = [...POOLS.qi, ...POOLS.rd, CH.archer, CH.victim];
// the captain of the right archer block, behind its front rank in the archers' shot: his sword up, then down on the order, and the rank looses
// 0.2-0.5 s after it (ARCHERY.md, a rank on a captain's order: archery III's `rankOrder`; the battle's volley is already timed from its order,
// `volleys`' t, with its ripple after it). Not a man of the battle: he stands only in that shot. (Critic 1's F12: "no captain, no order".)
let CAPTAIN = null;
try { const fig = await qiSoldier('qi captain of archers', { template: false, seed: 41, acting: true });   /* (round 11, Opus m2: an acting face for his orders) */ fig.visible = false; scene.add(fig); CAPTAIN = { fig }; } catch (e) { console.error('the captain of the archers:', e); }
for (const m of MOUNTED) { m.rider.visible = m.horse.visible = false; scene.add(m.rider, m.horse); }
for (const m of MOUNTED) tame(m.rider); if (CAPTAIN) tame(CAPTAIN.fig);   // (round 06: their metals tamed as the others')
const D0 = await createDirector({ story, stage, cast: [...leads, ...fighters, ...MOUNTED.map(m => m.rider), ...(CAPTAIN ? [CAPTAIN.fig] : [])], audioDir: null });
// (2026-12-16, the skill tests' own contacts: a man down lies on the snow as the body-acting test lays him (lain: on his face his arms at his sides, on his
//  back his legs straight, his head not bent back) and is lifted by whatever of him is still under it on that frame (groundFallen): the scout's SUNK found the
//  shot raider's arm 60 cm and a Qi duellist's head 49 cm in the snow. Every pose of this film goes through D0.act; here only, not in the kits it calls)
{ const act0 = D0.act.bind(D0); D0.act = (fig, w, t, q) => { const q1 = q?.lie ? lainPose(q) : q, r = act0(fig, w, t, q1); settleFallen(fig, q1, q2 => act0(fig, w, t, q2), { world: stage.world }); return r; }; }   /* (settleFallen: arms that reach into the snow go to his sides first, as body-acting tucks them; then the rest is lifted) */
// the close fights, stood by the sword kit on the battle's own pairs (armyRushBattleFights.js)
// (round 08) the close fights: the sword-fight test's acts, solved at the test's own origin and put on the field (armyRushBattleDuels.js)
const DU = createDuels(DUEL_FIGS, { GY, pose: (fig, w, t, q) => D0.act(fig, w, t, q), act4Arrive: 23, act3Back: .4 });   /* (2026-12-16, the scout's INTO: D5's board through the raider's turning sword hand, 9 cm: the bearer on his mark after the turn) */
// the joust, stood by the horse test's solve on the battle's own two riders (armyRushBattleJoust.js)
const JOUSTED = createJoust({ q: { horse: JH.q, rider: JQ }, r: { horse: JH.r, rider: JR }, battle: BATTLE, t: JOUST.t, groundAt, pose: (fig, w, t, q) => D0.act(fig, w, t, q), rebound: [.3, .62, .15] });   // (round 12: the blade rebounds up off the board)
const actPose = (fig, w, t, q) => D0.act(fig, w, t, q);
const RIDERS = createRiders({ battle: BATTLE, pools: POOLS, groundAt, pose: actPose, hidden: HIDDEN, coatOf: id => COAT_OF.get(id)?.coat });
// the shot from the saddle as the raider horse breaks (armyRushBattleChase.js: HORSE_RIDING act IV)
const CHASED = createChase({ archer: CH.archer, victim: CH.victim, battle: BATTLE, from: ST.driven, to: ST.archers, groundAt, pose: actPose, root: scene, carryFrom: ST.chaseDown, settle: (fig, q, redo) => settleFallen(fig, q, redo, { world: stage.world }) });   /* (2026-12-16: rolled face down by the fall his arm was 60 cm in the snow, the scout's SUNK) */
// ---- IV: the strike on the backs as HORSE_RIDING act VIII (critic 1, F7). The cut: the battle's first blade from a saddle into a man of the
// rear rank (strikeBlows), on full figures: the rider is a full mount on his copy's track, the man is the raider who turned; the arm is aimed
// (the horse test's solve) until the blade's last tenth is at the top of the man's head, the man is put under it (a step, as he turns), and
// then moved until the blade is 3-7 cm in him; he goes down where he stands (cineActing.collapse). The man bowled over by a horse's shoulder
// (the battle's 'shove') is a full figure thrown by the sword kit's knockdown (a shove throws; a blade does not).
const TURN_OFF = { x: 0, z: 0 }, turnerPose = A.posesFor(TURNER), TURN_STEP_AT = [.62, 1.25];   // (round 10, Gemini M5: his step begins in his own shot, right after the turn: from 1.1 s he stood still for its last half second)   // (his step to where the blade lands: two strides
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
// (round 09, Opus M2 and B1, Gemini B1 and its section 4: ARCHERY S3 as the test stages it, and five that fill the frame with the host a soft band behind. The four
// full archers and their captain stand on ONE depth band across the lens (BODY_ACTING S1's line-up: within 0.8 m of depth, so the lens opens to f/0.25 and
// the men 7.5 m and more behind them are soft): the two of the front row kneel (the test's KNEEL), the two of the back row stand (its STANCE), each side-on
// to where his arrow goes; their captain at the band's front end, a little nearer the lens. The band is laid at the south end of their rank, square to the
// shot's lens, which looks north (the low sun behind it): the rest of the rank and the anvil beyond are the band behind. Round 08 stood them where the battle
// has their copies, along the lens, 3 m deep: the lens stopped down and the rank behind them had to be kept out (empty snow; three of four faces hidden).)
const ARCH_STANCE = { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] }, ARCH_KNEEL = { footL: [-.19, .12, 0], footR: [.17, -.2, 0], hips: [0, -.03, .44] };   // (archeryMoves.js STANCE, KNEEL)
// (round 10, Opus M1: BODY_ACTING S1's line-up, not one even row: across the frame at their own depths (d, along the lens, + away from it), the front row kneeling,
// the back row standing; ARCHER_IDS is [front, back, front, back])
const ARCH_SLOT = ARCHER_IDS.map((id, k) => ({ s: [.75, -.9, 2.2, -2.45][k], d: [.35, -1.15, -.1, 1.25][k], lean: [.05, -.07, .1, -.03][k], tilt: [.03, -.05, -.02, .06][k], kneel: k % 2 === 0 }));   // (round 11, Opus M3: 2.4 m of depth between the two standing archers, each his own lean: round 10's 0.7 m and one lean read as one man)   // (round 12: the line's own alternation, front row kneeling)
/** The band of the four at time t, for a lens looking along bearing b (degrees from north, clockwise): its middle at the rank's south file, u the lens's way, r across the frame. */
const archBand = (t, b) => { const ws = ARCHER_IDS.map(id => BATTLE.where(id, t)), a = b * PI / 180, u = [Math.sin(a), -Math.cos(a)];
  return { x: ws.reduce((q, w) => q + w.x, 0) / ws.length, z: Math.max(...ws.map(w => w.z)), u, r: [Math.cos(a), Math.sin(a)], b }; };
// (round 12, Opus M2, Gemini B2: ARCHERY S3 and S7 as the test stages a rank: the four stand IN the rank, on the two southmost files of its two front rows (the front row
// kneeling, the second standing), so the rest of the rank runs on north behind them, each copy at his own moment of the cycle: the soft band, in both their shots.
// Round 11's band laid across the lens left the rank as three blobs at the frame's edge (5) and nothing behind them (20). Each archer a little off his file's spot and his
// own lean, so no two neighbours stand in one pose)
const FILES_AT = t => [0, 1].map(r => BATTLE.men.filter(m => m.unit === 'qiArch2' && m.row === r).map(m => ({ id: m.id, w: BATTLE.where(m.idx, t) })).sort((p, q) => q.w.z - p.w.z).slice(0, 2));
const LINE_AT = t => { const [r0, r1] = FILES_AT(t); return [r0[0], r1[0], r0[1], r1[1]].map((o, k) => ({ id: o.id, x: o.w.x + [.15, -.2, -.1, .25][k], z: o.w.z + [.25, -.1, .1, -.2][k], kneel: k % 2 === 0 })); };
// (round 13, Opus M1, Gemini B1, the brief's change of method for the archers: THE FIVE NEAR, THE RANK TWICE AS FAR. Round 12 stood the four IN the rank's two south files,
// 7-9 m from the lens, with the next files 1.5-4 m behind them: no lens can hold the four sharp and blur a man 1.5-4 m behind them at that distance (at f/0.25 a head 4 m
// behind the focus is blurred by 7% of its width; section 21 asks 13%), so 7-11 copies of the rank read. Now the four step out 3 m beyond the rank's south end onto ONE
// depth band across the shot's lens (BODY_ACTING S1's line-up: the front row kneeling, the second standing, 1.2 m apart), their captain at the band's end where the
// arrows go, and the lens 6 m off: the copies of the rank's four south files are left out, so its nearest copy stands 7.5 m or more behind the five and is soft)
const BAND = (t, b, { out = 3.0 } = {}) => { const [r0, r1] = FILES_AT(t), a = b * PI / 180, u = [Math.sin(a), -Math.cos(a)], r = [Math.cos(a), Math.sin(a)], ex = (r0[0].w.x + r1[0].w.x) / 2, ez = Math.max(r0[0].w.z, r1[0].w.z) + out;
  return { x: ex, z: ez, u, r, b, marks: [r0[0], r1[0], r0[1], r1[1]].map((o, k) => { const s = [-1.85, -.62, .62, 1.85][k], d = [.12, -.1, .08, -.14][k]; return { id: o.id, x: ex + r[0] * s + u[0] * d, z: ez + r[1] * s + u[1] * d, kneel: k % 2 === 0 }; }) }; };
const BAND1 = BAND(ST.cavGo + 1, -30), BAND2 = BAND(ST.archers + 1, -26);   // (5 and 6 from the south-south-east, low, as ARCHERY S3's rank lens; 20 from the south-south-west, the string-hand side, at head height)
// (round 14, Opus M1, Gemini M1: 20 at the full draw was five backs for the third round: the lens stood on the string-hand side (south-south-east), and the drawing
// forearm and the raised fists were between it and every face. A change of method: ARCHERY S3's rank lens stands on the BOW side of the arrows' way, before the rank, 40-45
// degrees off the way the archers look (archeryMoves.js 'rank'), where the bow arm goes up beside the face and the string hand is behind it. The four and their captain
// stand on one band 8.5 m before the rank's front (toward the raiders, the way their arrows go) and the lens looks back at them from the bow side (lens bearing l20 from the
// band, 60 by default: the four look at 102 on average): the rank behind them across the frame, 7.5-12 m back and soft, lobbing over them)
const BAND20 = (() => { const tt = ST.archers + 1, ws = BATTLE.men.filter(m => m.unit === 'qiArch2').map(m => BATTLE.where(m.idx, tt)), z0 = Math.min(...ws.map(w => w.z)), z1 = Math.max(...ws.map(w => w.z));
  const lb = (+(PARAMS.get('l20') ?? 70)) * PI / 180,   /* (h1: of 50, 60 and 70, at 70 the captain's face and all four read at the full draw) */ out = +(PARAMS.get('o20') ?? 8.5), toL = [Math.sin(lb), -Math.cos(lb)], ex = Math.max(...ws.map(w => w.x)) + toL[0] * out, ez = lerp(z0, z1, +(PARAMS.get('f20') ?? .5)) + toL[1] * out;
  const u = [-toL[0], -toL[1]], r = [-u[1], u[0]], [r0, r1] = FILES_AT(tt);
  return { x: ex, z: ez, u, r, toL, marks: [r0[0], r1[0], r0[1], r1[1]].map((o, k) => { const sv = [-2.15, -.85, .85, 2.15][k] + .55,   /* (2026-12-16, the scout's INTO: 1.23 m apart the second's bow and fist were 10-11 cm in the first's arm at the full draw) */ d = [.12, -.1, .08, -.14][k]; return { id: o.id, x: ex + r[0] * sv + u[0] * d, z: ez + r[1] * sv + u[1] * d, kneel: k % 2 === 0 }; }),
    cap: { x: ex + r[0] * -2.95 - u[0] * .75, z: ez + r[1] * -2.95 - u[1] * .75 } }; })();   /* (2026-12-16, the scout's INTO: at -2.45 and .55 behind, the first archer's bow 17 cm in the captain's head at the release: half a metre further out, 0.2 m further back) */
const V20 = PARAMS.get('v20') ?? '1';
const LINE1 = BAND1.marks, LINE2 = V20 === '0' ? BAND2.marks : BAND20.marks;
const FILE_AT = (t, n) => [0, 1].map(r => BATTLE.men.filter(m => m.unit === 'qiArch2' && m.row === r).map(m => ({ id: m.id, w: BATTLE.where(m.idx, t) })).sort((p, q) => q.w.z - p.w.z)[n]).filter(Boolean);
for (const [tt, a, b, nf] of [[ST.cavGo + 1, ST.cavGo, ST.rdFollow, 4], [ST.archers + 1, ST.archers, ST.struck, 2]]) for (const n of [0, 1, 2, 3].slice(0, nf)) for (const o of FILE_AT(tt, n)) HIDDEN.push({ id: o.id, from: a, to: b });   // (the copies of the rank's four south files: the four's and the two files that stood within 6 m of them)
/** The line's frame: its middle, n the rank's way north (from its south end), e its front (the way the arrows go). */
const lineFrame = L => { const x = L.reduce((s, o) => s + o.x, 0) / L.length, z = L.reduce((s, o) => s + o.z, 0) / L.length; return { x, z, n: [0, -1], e: [1, 0] }; };
const LF1 = lineFrame(LINE1), LF2 = lineFrame(LINE2);
// (round 10, Opus M1, Gemini B2: ARCHERY S3's 'rank' lens stands BEFORE the rank, on the side its arrows go, off its flank, 44 degrees off the archers' faces (they look east,
// along their arrows), and looks back at them; round 09's stood 58-66 degrees off them, and with the heads tipped up along a lobbed arrow under the hood only its
// side showed. The first stand 42 degrees off (the lens from the south-east, the low sun behind it), the second 25 degrees off and low, looking up at the faces as they
// follow their arrows into the sky: never one composition twice. The rest of the rank recedes north behind them as the soft band)
const ARCH_BAND1 = archBand(ST.cavGo + 1.5, -42), ARCH_BAND2 = archBand(ST.archers + .5, -58);   // (b2: at -36 the rest of the rank receded behind them, but three of the four were backs again, as round 09's; at -58 every face reads, the sky and the volley behind them)
const archMark = (B, k) => ({ x: B.x + B.r[0] * ARCH_SLOT[k].s + B.u[0] * ARCH_SLOT[k].d, z: B.z + B.r[1] * ARCH_SLOT[k].s + B.u[1] * ARCH_SLOT[k].d, kneel: ARCH_SLOT[k].kneel });
const ARCHERS = archerFigs.map((fig, k) => {
  const id = ARCHER_IDS[k], arrow = CLOSE_OF.get(id), first = FIRST_OF.get(id);
  const archer = AR.createArcher(fig, { hand: 'L', root: scene, ...(ARCH_SLOT[k].kneel ? { cant: 30 * PI / 180 } : {}),   /* (checks-final, check-film-bodies: the kneeling archer's lower limb went 9 cm through his drawing forearm at the full draw of a steep lob: his bow leans 30 degrees, not 18) */ pose: q => { const { x, z, yaw: y, phase = 0, stride = 0, run, ...rest } = q; D0.act(fig, { x, z, yaw: y, phase, stride, run }, archerT, rest); } });
  const placeAt = (a, m) => { const yaw = sideOn(m, [a.to[0], a.to[2]]), R = A.resolve(fig, { x: m.x, z: m.z, yaw, y: GY }, m.kneel ? ARCH_KNEEL : ARCH_STANCE); return t => ({ ...R.q, x: R.x, z: R.z, yaw: R.yaw, y: GY, lean: (m.kneel ? .05 : 0) + ARCH_SLOT[k].lean + .032 * Math.sin(t * 1.9 + k), tilt: ARCH_SLOT[k].tilt + .026 * Math.sin(t * 1.4 + k * 2), spine: -.03 * Math.sin(t * 2.6 + k * 3.3) }); };   // (checks-final, check-film-acting: at .012 the four stood still 10-44 frames while they waited)
  const body = placeAt(arrow, LINE2[k]), body1 = placeAt(first, LINE1[k]);   // (round 12: on the rank's south files, not a band across the lens)
  return { id, fig, archer, body, body1, arrow, first };
});
// (the first volley as ARCHERY S3 times a rank seen before its order: the kit's rankOrder spread over the shot that shows them making ready, "a quarter at the
// full draw from the first frame, a third at the quiver, the rest nocked with the bow low; they raise one after another", each archer's hold then fitted to
// the battle's own release for his arrow, which is handed over to the battle's at the hit)
// (the second volley too: their shot now opens 1.2 s before the order (the sky shot before it is gone), so the kit's rank cycle is spread over it)
// (round 12, Opus M2, Gemini B2: no fit: each archer's beats are his rankOrder slot's own and his release is that slot's; the battle's arrow was moved to it (SLOT_OF))
for (const a of ARCHERS) { const s1 = SLOT_OF.first.get(a.id), s2 = SLOT_OF.close.get(a.id);
  a.seq = a.archer.shots([{ release: AR.releaseAt(a.first.t0), time: a.first.T, target: [a.first.to[0], GY + a.first.to[1], a.first.to[2]], beats: { ...s1.o.beats }, bodyAt: a.body1, then: 'lower', name: `${a.id}: the first volley` }, { release: AR.releaseAt(a.arrow.t0), time: a.arrow.T, target: [a.arrow.to[0], GY + a.arrow.to[1], a.arrow.to[2]], beats: { ...s2.o.beats }, bodyAt: a.body, then: 'lower', name: `${a.id}: the volley` }]); }   // (round 10, Gemini B2: each brings his bow down after his own follow-through; held up, the four stood in one pose for the shot's last second)
AR.solveShots(ARCHERS.map(a => a.seq));
// the captain's order: the volley of the close archers is the battle's (qiArch2's at PT.volley + 0.12, its ripple 0.2-0.5 s after); his arm comes down on it
if (CAPTAIN) try {
  const fig = CAPTAIN.fig, P = A.posesFor(fig), ORDER = ORDER2, at = ARCHER_IDS.map(id => BATTLE.where(id, ST.archers)), mx = at.reduce((s, w) => s + w.x, 0) / at.length, mz = at.reduce((s, w) => s + w.z, 0) / at.length;
  const stand = A.idle(13, { base: P.heroStand, kinds: ['glance'], energy: .5, alive: 1.2, arms: .3, carry: 'R' });
  const up = { ...P.commandRaise, ...A.reach(fig, P.commandRaise, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }) };   // (round 14, Gemini M1: out to his side as Haldor's (out .22); at .08 his forearm crossed his face)
  const low = { ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [.3, -.6, .5], extend: .95, blade: [.3, -.4, .85] }) };
  const fwd = { ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [-.52, -.16, .84], extend: 1, blade: 'arm' }), lean: .12, twist: .22, headYaw: -.25 };   // (round 11, Opus M3: forward and 32 degrees to his left, across the picture; round 10's [.12, -.2, 1] pointed into the lens)
  // where he stands: the free ground (1.2 m or more from every man of the battle over the shot) nearest a place 2.5 m behind the close archers and 1 m
  // to their lens's side, so the lens sees him over their shoulders (the archers' lens stands south-east of them)
  let best = null; for (let dx = -1; dx <= 4; dx += .5) for (let dz = -2; dz <= 4.5; dz += .5) {   /* (round 08, b2: beyond the rank's end, at the side of the frame; before it he stood in front of the middle archers) */ const x = mx + dx, z = mz + dz; let clear = Infinity; for (let t = ST.archers - .6; t < ST.struck; t += .3) for (const m of BATTLE.men) { const s = BATTLE.where(m.idx, t), d = Math.hypot(s.x - x, s.z - z); if (d < clear) clear = d; } if (clear < 1.2) continue; const want = Math.hypot(dx - .2, dz - 3.0);   /* (round 08: ARCHERY S3's place, before the rank's end and beyond it, toward the lens) */   /* (round 07: beside the pair on its open side and level with it, so the lens from the south has the three across) */   /* (2.5 m behind them and 1 m to the lens's side: at 2.5 m to it he stood just out of its frame, hold b1) */ if (!best || want < best.want) best = { x, z, want, clear }; }
  CAPTAIN.order = ORDER; CAPTAIN.mark = { x: best?.x ?? mx - 2.2, z: best?.z ?? mz + 2.5, yaw: EAST }; CAPTAIN.clear = best?.clear ?? null;
  // (round 09: at the front end of the archers' band, 0.6 m nearer the lens: ARCHERY S3's captain in the near third, the four across beside him)
  // (round 12: before the line's front row, 2.3 m out from the kneeling men, between its two files: ARCHERY S3's captain before his rank's end, facing where it shoots)
  const rest = { ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [.35, -1, .25], extend: .97, blade: [.4, -.35, .85] }) };   // (round 12, Gemini B2: after 'loose!' the sword comes down to his side: held forward he stood frozen 0.87-1.33 s)
  CAPTAIN.mark = V20 === '0' ? { x: BAND2.x + BAND2.r[0] * 3.15 - BAND2.u[0] * .35, z: BAND2.z + BAND2.r[1] * 3.15 - BAND2.u[1] * .35, yaw: EAST } : { ...BAND20.cap, yaw: EAST - .25 };   // (round 14: at the band's south end, a step nearer the lens, facing where the arrows go and a little open to the lens)   // (round 13: at the band's end where the arrows go) if (0) CAPTAIN.mark = { x: ARCH_BAND2.x + ARCH_BAND2.r[0] * 3.6 - ARCH_BAND2.u[0] * .6, z: ARCH_BAND2.z + ARCH_BAND2.r[1] * 3.6 - ARCH_BAND2.u[1] * .6, yaw: EAST };
  CAPTAIN.act = A.act(fig, { base: stand, beats: [{ name: 'draw!', at: ORDER - .5, wind: low, hit: up, anticipation: 5, top: 1, strike: 3, hold: 10, settle: 0, then: up, show: false }, { name: 'loose!', at: ORDER, wind: up, hit: fwd, anticipation: 2, top: 0, strike: 3, hold: 10, settle: 18, then: rest, show: false }] });
  // (round 05, critic 2's U5: he orders the first volley too, the one "The archers make ready" and "the archers' first volley" show: in front of the
  // right unit's corner on the lens's side, on the free ground nearest it over both shots)
  const first = BATTLE.arrows.filter(a => String(a.by).startsWith('qiArch2') && a.t0 < ST.rdFollow).map(a => a.t0);
  if (first.length) { const pw = ARCHER_IDS.map(id => BATTLE.where(id, ST.volley1)), ax = pw.reduce((s, w) => s + w.x, 0) / pw.length - 2.5, az = pw.reduce((s, w) => s + w.z, 0) / pw.length; let b1 = null;   // (round 07: beside the pair, as in their own shot)
    for (let dx = 2; dx <= 7; dx += .5) for (let dz = -2; dz <= 2; dz += .5) { const x = ax + dx, z = az + dz; let clear = Infinity; for (let t = ST.cavGo; t < ST.rdFollow; t += .3) for (const m of BATTLE.men) { const w = BATTLE.where(m.idx, t); clear = Math.min(clear, Math.hypot(w.x - x, w.z - z)); } if (clear < 1.2) continue; const want = Math.hypot(dx - 4.2, dz); if (!b1 || want < b1.want) b1 = { x, z, want, clear }; }
    CAPTAIN.order1 = ORDER1; CAPTAIN.mark1 = { x: BAND1.x + BAND1.r[0] * 4.0 - BAND1.u[0] * .35, z: BAND1.z + BAND1.r[1] * 4.0 - BAND1.u[1] * .35, yaw: -(+(PARAMS.get('c5') ?? 200)) * PI / 180 };   // (round 14, Gemini M1, Opus m5: 2.15 m clear of archer 4's raised bow (1.3 m in round 13: the bow's limb crossed his helmet), turned to his archers with the lens 50 degrees to his left: his face three-quarter and his raised sword arm on the far side (h1: turned to the lens only, the raised arm crossed his face))   // (round 13: at the band's end) if (0) CAPTAIN.mark1 = { x: ARCH_BAND1.x + ARCH_BAND1.r[0] * 3.6 - ARCH_BAND1.u[0] * .6, z: ARCH_BAND1.z + ARCH_BAND1.r[1] * 3.6 - ARCH_BAND1.u[1] * .6, yaw: EAST };   // (round 09: as in their own shot)
    CAPTAIN.act1 = A.act(fig, { base: stand, beats: [{ name: 'draw!', at: Math.min(ORDER1 - .5, ST.cavGo + .55), wind: low, hit: up, anticipation: 5, top: 1, strike: 3, hold: 10, settle: 0, then: up, show: false }, { name: 'loose!', at: ORDER1, wind: up, hit: fwd, anticipation: 2, top: 0, strike: 3, hold: 10, settle: 18, then: rest, show: false }] }); }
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
function strideFrame(cycs, u0Of, keys, which, out = {}) { // the weighted blend of each gait's frame (cycs: [[cycle, weight]]), segment by segment (round 10: into `out`'s own matrices, reused)
  for (const key of keys) { const m = (out[key] ??= new T.Matrix4()); m.elements.fill(0); for (const [cyc, w] of cycs) { const u = u0Of(cyc) * cyc.n, i0 = Math.floor(u) % cyc.n, i1 = (i0 + 1) % cyc.n, f = u - Math.floor(u); addM(m, lerpM(_ma, cyc[which][i0][key], cyc[which][i1][key], f), w); } }
  return out; }
/** How fast a copy's heading turns (rad/s), over half a second of the battle's record (its steering's jostle in a mass is not a turn). */
const turnOf = (idx, t) => { const a = BATTLE.horseOf(idx, t - .25), b = BATTLE.horseOf(idx, t + .25); return Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw)) / .5; };
const RIDER_HIPS = ['hips'], _root = new T.Matrix4(), _q = new T.Quaternion(), _p = new T.Vector3(), _s = new T.Vector3(1, 1, 1), _Y = new T.Vector3(0, 1, 0), _e = new T.Euler(), _off = new T.Vector3();
const pools = { horse: [], rider: [], world: [], root: [] }, _FR = {}, _RF = {}, HORSE_KEYS = new Map();   // (round 10, Gemini B5: every matrix of the riders' draw from a pool, none made per frame)
const mat4 = (pool, i) => (pool[i] ??= new T.Matrix4()), _hip = new T.Matrix4();
// (round 06, Opus M3 and M4, Gemini F5, round 05's G2: the mounted copies cut from the saddle when the battle has them cut (cineArmyBattle.saddleCut on the
// battle's own cuts, plan.swing), each carries his sword at his own height at the gallop, and wears a face the crowd's draw reads (`expr`: round 05 set
// `face`, a key it never reads, so every copy wore its default): a shout on a cut, fierce or angry at the gallop, set at a walk, the raiders' in fear or
// shock once their horse breaks. The copies a shot leaves out (KO_NOW: the few's keep-out) are not drawn, horse and rider.)
const hash01 = (s, k) => { let h = 2166136261 ^ k; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
const cuts = s => s.cut !== null && s.cut !== undefined;
const riderArm = (s, id, fast) => (cuts(s) ? AB.saddleCut(s.cut, s.cutSide ?? 1) : { armR: lerp(.9, 1.55 + .9 * hash01(id, 3), fast), elbowR: lerp(.8, .22 + .32 * hash01(id, 4), fast) });
const riderFace = (s, id, fast, side, t) => (cuts(s) ? 'angry' : side === 'rdRiders' && t > ST.driven - .3 ? (hash01(id, 5) < .5 ? 'fear' : 'shock') : fast > .35 ? (hash01(id, 6) < .55 ? 'fierce' : 'angry') : 'stern');
let KO_NOW = new Set(), SHOT_NOW = null, ROUT = null, KEEP_FLEE = new Set();   // (ROUT, round 07: the right block's rout as the crowd test draws one, in the rout's own shot: armyRushBattleMoves.routOf)   // (the copies the shot being drawn leaves out, and its id)
const DRAWN = { foot: [], riders: [] };   // (what the last frame drew: the builder's count, pilot.focusReport)
const RIDER_MEN = {};   // (round 10: each side's riders, found once)
function drawRiders(t) {
  let mi = 0;
  for (const side of ['qiRiders', 'rdRiders']) {
    const Rd = RIDE[side], lists = Rd.crowds.map(() => []), rlist = [], downList = [];
    (RIDER_MEN[side] ??= BATTLE.men.filter(m => RIDER_UNITS[side].includes(m.unit))).forEach((m, k) => {
      const s = BATTLE.state(m.idx, t), h = BATTLE.horseOf(m.idx, t);
      if (s.hidden || KO_NOW.has(m.id)) return;
      // (round 04, critic 1's F3 and gap A, kept small: the two gaits the kit's bands put the horse between, blended by the kit's own weights; each
      // stride read between its samples (48 a stride); the horse rolled into its turn by the kit's own formula (cineRide.ridePath: atan(v / pace * turn / 9.8),
      // at most 30 degrees); the rider leaning by the gait as the kit's seat leans him (seatRider: .04 at a walk to .3 at the gallop) and with the roll)
      const pace = Rd.H.size / R.GAIT_SIZE, cycs = (h.speed < .3 ? [['walk', 1]] : gaitsFor(h.speed, Rd.H.size)).map(([g, w]) => [Rd.cycles[g], w]), u0Of = cyc => (h.speed < .3 ? .05 + .05 * Math.sin(t * (.8 + .3 * ((k * 7) % 5) / 5) + k * 1.9) : ((h.phase / cyc.len) % 1 + 1) % 1);   // (round 05, critic 2's R2: a standing horse shifts its weight, each its own beat; it stood frozen in its walk's first frame)
      const hk = cycs[0][0].hk, hkr = HORSE_KEYS.get(hk) ?? HORSE_KEYS.set(hk, [...hk, '__root']).get(hk), fr = strideFrame(cycs, u0Of, hkr, 'horse', _FR), rf = strideFrame(cycs, u0Of, RIDER_HIPS, 'rider', _RF);
      const roll = clamp(Math.atan(h.speed / pace * turnOf(m.idx, t) / 9.8), -.45, .45) * clamp((h.speed - 1) / 3), gw = R.gaitAt(Math.max(0, h.speed), Rd.H.size).w;
      _e.set(0, h.yaw, roll, 'YXZ'); _q.setFromEuler(_e); _p.set(h.x, GY, h.z); const root = mat4(pools.horse, mi++).compose(_p, _q, _s);
      const world = (pools.world[mi - 1] ??= {}); for (const key of hk) (world[key] ??= new T.Matrix4()).multiplyMatrices(root, fr[key]);
      lists[k % lists.length].push({ root: mat4(pools.root, mi - 1).multiplyMatrices(root, fr.__root), world }); CULL[`${side}:${k % lists.length}`].pts.push([h.x, h.z]); if (h.ridden) CULL[`${side}:riders`].pts.push([h.x, h.z]);
      if (h.ridden) { const hip = _hip.multiplyMatrices(root, rf.hips).elements, fast = clamp((h.speed / pace - 6) / 4), lean = .04 * (gw.stand + gw.walk) + .1 * gw.trot + .16 * gw.canter + .3 * gw.gallop;
        // (his root below his hips by his legs' length, turned with his lean and the roll, so his hips stay on the saddle)
        _e.set(-lean, h.yaw, roll, 'YXZ'); _off.set(0, Rd.riders.hipUp, 0).applyEuler(_e);
        rlist.push({ x: hip[12] - _off.x, z: hip[14] - _off.z, y: hip[13] - _off.y, yaw: h.yaw, lean, roll, seated: true, phase: 0, stride: 0, ...(() => { const a = riderArm(s, m.id, fast); return { ...a, lean: lean + (a.lean ?? 0) }; })(), expr: riderFace(s, m.id, fast, side, t), id: m.id, key: m.id }); }
      else { downList.push({ ...AB.copyPose(s, { i: k, t }), y: GY, key: m.id }); CULL[side === 'qiRiders' ? 'qiRiderDown' : 'rdRiderDown'].pts.push([s.x, s.z]); }
    });
    Rd.crowds.forEach((c, i) => c.draw(lists[i])); Rd.riders.draw(rlist); DRAWN.riders.push(...rlist);
    (side === 'qiRiders' ? ARMIES.qiRiderDown : ARMIES.rdRiderDown).draw(downList);
  }
}

// ------------------------------------------------------------------ arrows: the battle's, on real arcs; in a man or standing in the snow
const ARROW_N = BATTLE.arrows.length + 4;
// (round 09, Gemini B1, Opus M3: the battle's arrows as the archery kit draws its own (cineArchery.makeWarArrow: a light shaft, a steel head, white fletching), not a
// dark brown box with brown fins that read as a stick against the sky; and in flight each leaves the kit's streak (makeArrowStreak: an additive pale bar behind it
// as far as it went in that frame, laid from 0.85 m off the bow), so a volley reads in the sky as the test's S4 does. One instanced mesh each)
const arrowGeo = (() => { const parts = [[new T.BoxGeometry(.03, .03, .9), 0xc89a58], [new T.BoxGeometry(.055, .055, .11).translate(0, 0, -.49), 0xe6e9ee], [new T.BoxGeometry(.12, .008, .16).translate(0, 0, .36), 0xf4efe2], [new T.BoxGeometry(.008, .12, .16).translate(0, 0, .36), 0xf4efe2]];
  const pos = [], col = [], idx = []; let o = 0; const c = new T.Color(); for (const [q, hex] of parts) { const g = q.index ? q : q; const p = g.attributes.position.array; c.setHex(hex).convertSRGBToLinear?.(); for (let i = 0; i < p.length; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); col.push(c.r, c.g, c.b); } for (const i of g.index.array) idx.push(i + o); o += p.length / 3; }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new T.Float32BufferAttribute(col, 3)); out.setIndex(idx); out.computeVertexNormals(); return out; })();
const arrows = new T.InstancedMesh(arrowGeo, new T.MeshStandardMaterial({ vertexColors: true, roughness: .7 }), ARROW_N); arrows.frustumCulled = false; arrows.count = 0; scene.add(arrows);
const streaks = new T.InstancedMesh(new T.BoxGeometry(.028, .028, 1), new T.MeshBasicMaterial({ color: 0xfff4d8, transparent: true, opacity: .7, depthWrite: false, blending: T.AdditiveBlending }), ARROW_N); streaks.frustumCulled = false; streaks.count = 0; streaks.userData.noFrame = true; scene.add(streaks);
const _s2 = new T.Vector3(), _p2 = new T.Vector3(), BOARD_FLIGHTS = [];   // (round 09: the shafts that go into the five's boards: { tip, d, th })
const _m = new T.Matrix4(), _d = new T.Vector3(), _Z = new T.Vector3(0, 0, 1);
const FULL_ARCHER_ARROWS = new Set([...CLOSE_OF.values(), ...FIRST_OF.values()]);   // (in flight these are the full archers' own)
const STUCK_NOW = (a, t) => { for (const s of STAND?.stuck ?? []) if (s.arrow === a && t >= s.from && t < s.to) return true; return false; };
// (round 10, Opus m2, Gemini B4: an arrow standing in the snow leans its own way: the battle's all came down at one tilt and stood in rows like fence rails)
const LEAN = new Map(); const leanOf = a => { let o = LEAN.get(a); if (!o) { const k = String(a.by) + a.t0; o = [(hash01(k, 21) - .5) * .7, (hash01(k, 22) - .5) * .35, (hash01(k, 23) - .5) * .7]; LEAN.set(a, o); } return o; };
function drawArrows(t) {
  let n = 0, ns = 0;
  for (const a of BATTLE.arrows) { if (FULL_ARCHER_ARROWS.has(a) && t < a.hitAt) continue; if (SHOT_NOW === 'archers' && a.t0 < ORDER2 - .05 && t < a.hitAt) continue;   /* (round 13, Gemini B1: no arrow of the volley before in the sky over the archers' shot; round 14, Gemini M1: up to the ORDER, not the shot's start: the third volley's ripple looses to 25.39 s, and 11 of its arrows crossed 20's sky at 25.33) */ if (STUCK_NOW(a, t)) continue; if (KO_NOW.size && ((t < a.t0 + .3 && KO_NOW.has(a.by)) || (a.who && t >= a.hitAt && KO_NOW.has(a.who)))) continue; const e = AB.arrowAt(a, t, { battle: BATTLE, ground: GY }); if (!e) continue; _d.set(...e.d); if (e.stuck && a.into !== 'body') { const L = leanOf(a); _d.x += L[0]; _d.y += L[1]; _d.z += L[2]; _d.normalize(); } _q.setFromUnitVectors(_Z, _d.clone().negate()); _p.set(...e.p).addScaledVector(_d, e.stuck ? -.3 : 0); _m.compose(_p, _q, _s); arrows.setMatrixAt(n++, _m);
    if (!e.stuck && t > a.t0 + F) { const e0 = AB.arrowAt(a, t - F, { battle: BATTLE, ground: GY }); if (e0 && !e0.stuck) { const went = _p2.set(...e.p).distanceTo(_s2.set(...e0.p)), len = Math.min(went, _p2.distanceTo(_s2.set(a.from[0], a.from[1] + GY, a.from[2])) - .85);
      if (len > .25) { _p2.set(...e.p).addScaledVector(_d, -.45 - len / 2); _s.set(1, 1, len); _m.compose(_p2, _q.setFromUnitVectors(_Z, _d), _s); streaks.setMatrixAt(ns++, _m); _s.set(1, 1, 1); } } } }
  for (const b of BOARD_FLIGHTS) { const u = b.th - t; if (!(u > 0 && u < .5) || n >= ARROW_N || ns >= ARROW_N) continue; _q.setFromUnitVectors(_Z, _d.copy(b.d).negate()); _p.copy(b.tip).addScaledVector(b.d, -.545 - 24 * u); _s.set(1, 1, 1); _m.compose(_p, _q, _s); arrows.setMatrixAt(n++, _m);
    const len = Math.min(24 / FPS, 24 * (.5 - u)); if (len > .25) { _p2.copy(b.tip).addScaledVector(b.d, -1.0 - 24 * u - len / 2); _s.set(1, 1, len); _m.compose(_p2, _q.setFromUnitVectors(_Z, b.d), _s); streaks.setMatrixAt(ns++, _m); _s.set(1, 1, 1); } }
  arrows.count = n; arrows.instanceMatrix.needsUpdate = true; streaks.count = ns; streaks.instanceMatrix.needsUpdate = true;
}

// ------------------------------------------------------------------ what the ground keeps: trampled snow, snow thrown up
// (the trodden snow: armyRushBattleSet.createTrodden, above)
// (round 01: the trodden prints read as blue tiles under the dawn sky's light, close to the lens: left out until they are drawn as churned snow)
function drawGround(t) { TRODDEN.update(t); SNOWFALL.update(t); }
// (round 04, critic 1's F5: every hoof that comes down throws snow, as the horse test's dust; drawn as one instanced mesh a pool (cineActing.createDustInstanced:
// a pool of single meshes is a draw call a puff), the hooves' spray the grey of trodden snow in shadow and the clods of the earth under it, not white on white)
const snow = A.createDustInstanced(scene, { color: 0xe4e8ee, max: 400, life: .9, size: .95, opacity: .6 })   /* (round 07, Gemini R15, Opus m3: the bursts at arrows and falls were solid white cubes at 1.6) */, clods = A.createDustInstanced(scene, { color: 0x6e5e50, max: 500, life: .6, size: 1.0 }), spray = A.createDustInstanced(scene, { color: 0xb4aea8, max: 1600, life: .8, size: 1.25, opacity: .55 });   // (round 06, Opus m1, Gemini F16, round 05's G15: the hooves' spray was round pale cotton balls at 2.0 and 0.7)
for (const e of DU.events) snow.burst({ t: e.t, at: e.at ?? [0, GY, 0], dir: e.dir ?? [0, 0], strength: e.strength ?? .8, n: 12, low: .35, size: .45 }, 12);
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
    if (ROUT && (SHOT_NOW === 'rout' || SHOT_NOW === 'wide') && u === 'rdInf3') { all.push(...BATTLE.list(u, t).filter(s => s.dead > .5 && !KO_NOW.has(s.id)).map((s, i) => ({ ...AB.copyPose(s, { i, t }), y: GY, key: s.id })), ...ROUT.list(t).filter(f => SHOT_NOW === 'rout' || (!RUNNER_IDS.has(f.id) && !KEEP_FLEE.has(f.id))).map((f, i) => ({ ...f, y: GY, expr: ['fear', 'shock', 'fear', 'pain'][i % 4] }))); continue; }
    const list = BATTLE.list(u, t).filter(s => !KO_NOW.has(s.id)).map((s, i) => {
      const f = AB.copyPose(s, { i, t }); f.y = GY;
      // (round 06: the rout's copies run in fear, each his own (cineCrowdShots.fleeing's way: a third look back over the shoulder on their own beat); round
      // 05 set `face`, a key the crowd's draw never reads)
      if (RD_INF.includes(u) && t >= PT.rout && !s.dead && (s.speed ?? 0) > 3.5) { const h = hash01(s.id, 7); f.expr ??= h < .4 ? 'fear' : h < .7 ? 'shock' : 'pain'; if (h < .33) f.headYaw = (h < .17 ? 1 : -1) * .9 * clamp(Math.sin(t * (1.3 + h) + h * 9) * 2.5 - 1.2); }
      f.key = s.id;   // (round 05: each copy its man's key, so check-film-looks follows one man; his face and his answer are the battle's: startle)
      if (QI_ARCH.includes(u)) { const tr = (archersDraw.get(s.id) ?? []).find(r => t < r + .25 && !(SHOT_NOW === 'archers' && r < ORDER2 - .05));   // (round 14: in 20 nobody of the rank looses before the order: their arrows are not drawn) f.draw = tr === undefined ? 0 : t < tr - 1.1 ? 0 : t < tr ? smooth(tr - 1.1, tr - .5, t) : Math.max(0, 1 - (t - tr) / .25);
        // (round 05, critic 2's U5: ARCHERY IV, they advance with their bows drawn, aiming; ARCHERY V, the front row kneels to loose)
        if ((s.speed ?? 0) > .6) f.draw = Math.max(f.draw, .8); else if (ROW_OF.get(s.id) === 0 && !s.dead) f.crouch = Math.max(f.crouch ?? 0, .62);
        if (f.draw > 0 && (s.speed ?? 0) <= .6 && !s.dead) { const up = .75 * f.draw; f.armL = .9 + .65 * Math.max(f.draw, .3) + up; f.armR = 1.5 - .5 * f.draw + up; f.lean = (f.lean ?? 0) - .1 * f.draw; } }   // (round 13, Gemini B1: a lob, not a level draw)
      // (round 05: the anvil waits at the order with its boards up, each man his own height of board, until it runs at 15.4)
      if (QI_INF.includes(u) && t < 15.4 && !s.dead && (s.speed ?? 0) < .8) f.guard = Math.max(f.guard ?? 0, .7 + .25 * (((ROW_OF.get(s.id) ?? 0) * 5 + i * 3) % 7) / 7);
      // (round 05, the user's rule of 21:00 and critic 2's U2/R5: in "The field" the Qi line cheers the victory, weapons up, each man his own beat and face)
      if (QI_INF.includes(u) && t >= ST.wide - .6 && !s.dead && !s.pair) { const h1 = ((ROW_OF.get(s.id) ?? 0) * 7 + i * 13) % 11 / 11, on = smooth(ST.wide - .6 + .5 * h1, ST.wide + .1 + .5 * h1, t); if (on > 0) { f.brandish = Math.max(f.brandish ?? 0, on * (.6 + .4 * Math.abs(Math.sin(t * (2.2 + h1) + i)))); f.expr = ['fierce', 'angry', 'shock', 'fierce'][i % 4]; } }
      // (2026-12-17, the scout's FROZEN: two of the archers' rank waiting for their next draw stood 1.1-1.2 s as statues in III, and a man of the anvil
      //  at the order with his board up 1.03 s in II: copyPose's breath turns so slowly that at its turn nothing of him moved. A man who stands and waits
      //  looks about as standing()'s rank does, each at his own pace: cineCrowdShots.lookAbout. Not one drawing, striking, cheering, startled or down.)
      if (!s.dead && !s.startle && !s.fighting && !s.pair && !(f.attack > 0) && !(f.draw > 0) && !(f.brandish > 0) && (s.speed ?? 0) <= .6 && f.headYaw === undefined) f.headYaw = CS.lookAbout(s.idx, t);
      return f;
    });
    all.push(...list); }
    ARMIES[kind].draw(all); DRAWN.foot.push(...all); for (const f of all) CULL[kind].pts.push([f.x, f.z]);
  }
  drawRiders(t);
}

// ------------------------------------------------------------------ the leaders: Haldor before his foot, the chief before his
const play = (fig, p, t, extra) => { const r = A.resolve(fig, { y: GY }, p); D0.act(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
const add = A.addPose;
/** An order: the weapon from low to straight up over the head in 3 frames, held 13 (FR 9:36.80-9:37.43), the free fist up too; a breath before it with the eyes down. */
function orderMan(fig, at, { side = 'R', seed = 1, axe = false, hold = 13, keep = false, out = .08 } = {}) {   // (round 10, out: how far out to his side the raised arm goes; Haldor's .22, Opus m3 and Gemini m3: at .08 his forearm crossed the edge of his face)
  const P = A.posesFor(fig), stand = A.idle(seed, { base: P.heroStand, kinds: ['glance', 'shiftFoot'], energy: .5, alive: 1.3, arms: .3, carry: side });
  // (an axe goes up with its broad face to the front, as cineActing's commandRaise holds a sword: check-film-grips --only=facing found the
  // back of its head leading the raise, 138 degrees from its travel)
  const up = { ...P.commandRaise, ...A.reach(fig, P.commandRaise, { side, toward: [out, 1, .12], extend: 1, blade: axe ? [.05, 1, .3] : 'arm', ...(axe ? { flat: [0, 0, 1] } : {}) }) };   // (the axe goes down into its wind over 16 frames, not 8: in 8 its head went down at 7 m/s with its back leading, check-film-grips back-first;
  //  cineHeld counts a head over 6 m/s going forward or down as a blow; turning its flat did not move its edge)
  const low = { ...P.commandSlouch, ...A.reach(fig, P.commandSlouch, { side, toward: [.2, -1, .3], extend: .95, blade: axe ? [.2, -.3, .9] : [.3, -.4, .85], ...(axe ? { flat: [0, 0, 1] } : {}) }) };
  const down = { ...P.heroStand, ...A.reach(fig, P.heroStand, { side, toward: [.35, -1, .25], extend: .97, blade: axe ? [.2, -.3, .9] : [.4, -.35, .85] }) };   // (after the hold the weapon comes down to his side again)
  return A.act(fig, { base: stand, beats: [{ name: 'the order', at, wind: low, hit: up, anticipation: axe ? 16 : 8, top: 2, strike: axe ? 6 : 3, hold, settle: 18, over: .04,   /* (checks-final, check-film-acting: the raised arm swung 18-19 degrees past its rest; act()'s over .03-.06 for a straight arm with a blade) */ then: keep ? up : down, show: false, give: .15 }] });
}
// Haldor walks before his foot when it steps off (HALDOR_ROUTE, armyRushBattleMoves.js), facing the enemy at every stop
const HGO = route(HALDOR_ROUTE.map(([t, x, z], i, L) => (i === L.length - 1 || (i && L[i - 1][1] !== x) ? [t, x, z, { yaw: EAST }] : [t, x, z])), { leg: haldor });
const haldorOrders = [orderMan(haldor, PT.haldorOrder, { seed: 3, out: .22, hold: 11 }),   /* (checks-final, check-film-acting: the pose stood 17 frames, at most 16) */ orderMan(haldor, PT.charge - .25, { seed: 5, out: .22 }), orderMan(haldor, END_SHOT + .45, { seed: 9, hold: 40, keep: true, out: .22 })];   // (round 06: the third, over the field won)
const HALDOR_RUN = A.groupRun(3, 7)[1];   // (his own phase, cadence, lean and pump: cineActing.groupRun, as body-acting's runners each have theirs)
const chiefOrder = orderMan(chief, PT.chiefOrder, { seed: 7, axe: true });
function leaders(t) {
  // (round 04: Haldor is drawn only in the shots that can see him: a compacted figure is about 40 draws a frame wherever it stands, and the cavalry's
  // shots, far from him, now carry full mounts inside the 700-draw budget)
  chief.visible = Math.abs(t - PT.chiefOrder) < 3; if (chief.visible) play(chief, { ...chiefOrder(t), x: CM.x, z: CM.z, yaw: WEST }, t);
  if (!(t < ST.cavGo || (t >= ST.anvilAdv && t < ST.cavRide) || t >= END_SHOT - 1e-4)) { haldor.visible = false;   /* (checks-final, check-film-motion: at END_SHOT - .05 he appeared 2 frames before the cut, inside the rout's view) */ return; }
  haldor.visible = true;
  const hp0 = t < PT.charge - 2 ? haldorOrders[0](t) : t < END_SHOT - .3 ? haldorOrders[1](t) : haldorOrders[2](t);
  // (checks-final, check-film-acting: his left elbow held 83-88 degrees for 94 frames before the order, and at the end the raised sword stood 14 frames: a breath and a re-seat)
  const breathe = t < PT.haldorOrder - .3 ? 1 - smooth(PT.haldorOrder - .9, PT.haldorOrder - .3, t) : t > END_SHOT + 1.6 ? smooth(END_SHOT + 1.6, END_SHOT + 2.0, t) : 0;
  const hp = breathe > 0 ? { ...hp0, ...(hp0.elbowL !== undefined ? { elbowL: hp0.elbowL + .11 * breathe * Math.sin(t * 2.1) } : {}), lean: (hp0.lean ?? 0) + .025 * breathe * Math.sin(t * 1.7 + .6), headYaw: (hp0.headYaw ?? 0) + .07 * breathe * Math.sin(t * 1.1) } : hp0;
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
// (checks-final, check-film-faces: the beats as the shots show the faces)
//  - a close fight's beats on the pair the shot is about: a pair behind it (D5 behind D1 and D2) is a face 5-11 px wide, too small for a change to read (SMALL);
//    a beat in the first 2 frames after a cut goes a frame before it, as the test's own cut was (D2's fury on f2b's cut, 12 px);
//  - a stand-in's change of face made at once where the lens cannot see his face (his back or his side to it: HIDDEN), and his first face set a frame before
//    his shot (the shot opens on it: SMALL judged a set on the cut as a change)
let DUEL_BEATS = [], STAND_BEATS = [];
const shotIdAt = t => CUT.findLast(c => t >= c.at - 1e-6)?.id;
const FINISHER_ = (() => { const b = DU.blows.find(x => x.finisher); return b ? { at: b.at, to: b.duel + (b.to === DUEL_FIGS[b.duel]?.q ? 'q' : 'r') } : null; })();
function settleBeats() {
  const cutsAt = CUT.map(c => c.at);
  DUEL_BEATS = DU.beats.filter(b => { const sh = shotIdAt(b.t), own = DUEL_SHOTS[sh]?.[0]; return b.snap || !own || b.who.startsWith(own); }).map(b => { const c = cutsAt.find(a => b.t >= a - 1e-6 && b.t < a + 2.5 / FPS); return c !== undefined && !b.snap && c > 0 ? { ...b, t: c - 1 / FPS } : b; }).map(b => (!b.snap && FINISHER_ && b.who === FINISHER_.to && b.t > FINISHER_.at ? { ...b, snap: true } : b));   // (and the man the finisher cuts, as he goes down with his face from the lens, changes at once: posing the test's acts here to measure it cost the page minutes)
  const V_ = new T.Vector3(), Q_ = new T.Quaternion();
  STAND_BEATS = STAND.jobs.flatMap(j => j.faces.filter(b => b.t < j.to - 1e-6).map((b, n, all) => { const who = STAND_NAMES.get(b.who); if (b.snap) return { ...b, who }; const next = all.filter(x => x.who === b.who && x.t > b.t).reduce((m, x) => Math.min(m, x.t), Infinity), tt = Math.min(b.t + .6, next - .05, j.to - 1 / FPS), sh = shotIdAt(tt);
    if (!CAMS[sh] || tt <= b.t) return { ...b, who };
    STAND.draw(tt); const f = b.who; f.updateMatrixWorld(true); const c = CAMS[sh](tt); if (!c?.pos) return { ...b, who }; const h = f.head.getWorldPosition(V_.set(0, 0, 0)).clone(); f.head.getWorldQuaternion(Q_); const fw = new T.Vector3(0, 0, -1).applyQuaternion(Q_), to = c.pos.clone().sub(h).normalize();
    return fw.dot(to) <= .3 ? { ...b, who, snap: true } : { ...b, who }; })); }
let script = null; const makeScript = (seeds = {}) => faceScript({ seeds,
  cast: { ...Object.fromEntries([...STAND_NAMES].map(([f, n]) => [n, f])), haldor, chief, turner: TURNER, run0: RUNNER_FIGS[0], run1: RUNNER_FIGS[1], run2: RUNNER_FIGS[2], ...Object.fromEntries(archerFigs.map((f, k) => ['ar' + k, f])), ...(CAPTAIN ? { captain: CAPTAIN.fig } : {}), ...Object.fromEntries(Object.entries(DUEL_FIGS).flatMap(([id, o]) => [[id + 'q', o.q], [id + 'r', o.r]])) }, lines: [], duration: story.duration, opening: { haldor: 'resolve', chief: 'contempt', turner: 'resolve', run0: 'fear', run1: 'alarm', run2: 'fear', ...(CAPTAIN ? { captain: 'notice' } : {}) }, cuts: CUT.map(s => s.at),
  beats: [
    { t: 0, who: 'haldor', emotion: 'resolve', look: v(0, GY + 1.6, 2), snap: true }, { t: 0, who: 'chief', emotion: 'contempt', look: v(-60, GY + 1.6, 2), snap: true },
    { t: PT.haldorOrder - .35, who: 'haldor', emotion: 'fury', blink: false }, { t: PT.haldorOrder - .05, who: 'haldor', emotion: 'shout', blink: false }, { t: PT.haldorOrder + .8, who: 'haldor', emotion: 'resolve' },
    { t: PT.chiefOrder - .3, who: 'chief', emotion: 'fury', blink: false }, { t: PT.chiefOrder - .05, who: 'chief', emotion: 'shout', blink: false }, { t: PT.chiefOrder + .9, who: 'chief', emotion: 'contempt' },
    { t: PT.charge - .6, who: 'haldor', emotion: 'fury', blink: false }, { t: PT.charge - .3, who: 'haldor', emotion: 'shout', blink: false }, { t: PT.charge + .7, who: 'haldor', emotion: 'resolve' },
    // the raider at the back: the set jaw of a man holding the line, then, as the hooves come up behind him, a start as the head comes round (brows up, eyes wide, the mouth open), and fear
    { t: 0, who: 'turner', emotion: 'resolve', look: v(-60, GY + 1.6, TURNER_AT.z), snap: true }, { t: ST.turn + .1, who: 'turner', emotion: 'alarm', look: v(RIDERS_AT.x, GY + 1.9, RIDERS_AT.z), blink: false }, { t: ST.turn + .7, who: 'turner', emotion: 'fear', look: v(RIDERS_AT.x, GY + 1.9, RIDERS_AT.z) },
    ...(CUT_TC ? [{ t: CUT_TC + 1 / FPS, who: 'turner', emotion: 'pain', blink: false }] : []),   // (round 05: struck, he shows it from the frame of the cut through his fall)
    { t: END_SHOT, who: 'haldor', emotion: 'resolve', snap: true, look: null },   /* (round 08, Gemini B6: his look of t 0 was never cleared, and turned his head 80 degrees from the lens) */ { t: END_SHOT + .28, who: 'haldor', emotion: 'fury', blink: false, tempo: 2 }, { t: END_SHOT + .42, who: 'haldor', emotion: 'shout', blink: false, tempo: 2.2 }   /* (checks-final, check-film-faces POP: 48% of the mouth's change in one frame) */, { t: END_SHOT + 1.7, who: 'haldor', emotion: 'resolve' },   // (round 06: his sword up over the field won, a shout)
    // (round 06, the crowd test's S8: three of the rout, three fears: one looks back once and drives harder, one twice, one keeps his head down and looks up late)
    { t: ST.wide, who: 'run0', emotion: 'fear', look: null, snap: true }, { t: ST.wide, who: 'run1', emotion: 'alarm', look: null, snap: true }, { t: ST.wide, who: 'run2', emotion: 'fear', look: null, snap: true },
    { t: ST.wide + .8, who: 'run0', emotion: 'alarm', blink: false }, { t: ST.wide + 1.35, who: 'run0', emotion: 'fear', blink: false },   // (round 10, Gemini B3: no cover blink on the change: his eyes were shut at 47.133)
    { t: ST.wide + .32, who: 'run1', emotion: 'fear', blink: false }, { t: ST.wide + 1.6, who: 'run1', emotion: 'surprise', blink: false },
    { t: ST.wide + 1.8, who: 'run2', emotion: 'fear', blink: false },
    // (round 11, Opus m2: the captain of the archers shouts his two orders, 'draw!' and 'loose!', a set jaw between: round 10 kept one set face through 'loose!')
    ...(CAPTAIN?.order1 && CAPTAIN.order1 - .5 > ST.cavGo + 1.2 ? [{ t: ST.cavGo + .42, who: 'captain', emotion: 'fury', blink: false }, { t: ST.cavGo + .52, who: 'captain', emotion: 'shout', blink: false }, { t: ST.cavGo + 1.1, who: 'captain', emotion: 'fury', blink: false }] : []),   // (round 13: 'draw!' as the rank makes ready)
    ...(CAPTAIN?.order ? [CAPTAIN.order1, CAPTAIN.order].filter(Number.isFinite).flatMap(o => [{ t: o - .62, who: 'captain', emotion: 'fury', blink: false }, { t: o - .52, who: 'captain', emotion: 'shout', blink: false }, { t: o - .3, who: 'captain', emotion: 'fury', blink: false }, { t: o - .06, who: 'captain', emotion: 'shout', blink: false }, { t: o + .55, who: 'captain', emotion: 'notice' }]) : []),   // (round 12, Gemini B2: he watches the volley go, not a smirk)
    ...DUEL_BEATS,   // (round 08: the close fights, beat for beat as the sword-fight test writes them)
    ...STAND_BEATS,
    // (round 10, Opus M1: the close archers, each his own face through his own cycle: set as he makes ready, a snarl through the full draw, set again after the loose)
    ...ARCHERS.flatMap((a, k) => [{ t: 0, who: 'ar' + k, emotion: k % 2 ? 'notice' : 'fury', look: null, snap: true }, ...a.seq.list.flatMap(sh => [{ t: sh.release - .55 - .07 * k, who: 'ar' + k, emotion: k % 2 ? 'fury' : 'notice', blink: false, tempo: 1.6 }   /* (checks-final, check-film-faces POP: ar1's brows 62% in one frame) */, { t: sh.release - .25, who: 'ar' + k, emotion: 'fury', blink: false, tempo: 1.6 }, { t: sh.release + .3 + .05 * k, who: 'ar' + k, emotion: k % 2 ? 'fury' : 'notice' }])]),   // (round 12, Gemini B2: no 'resolve': it reads as a smirk)
    ...MEET.flatMap((m, k) => [{ t: ST.footMeet - .3, who: STAND_NAMES.get(m.fig), emotion: 'fury', look: null, snap: true }, { t: ST.footMeet + .22 + .09 * k, who: STAND_NAMES.get(m.fig), emotion: 'shout', blink: false }]),   // (round 09: the five who meet, each his war cry on his own frame)
  ],
});   // (round 08: built after the stand-ins, below)
function faces(t) { for (const a of [...leads, TURNER, ...RUNNER_FIGS, ...DU.figures, ...STAND_QI, ...STAND_RD, ...archerFigs]) if (a.visible) a.updateMatrixWorld(true); script.apply(t, undefined, { headShare: .5 }); }

// ------------------------------------------------------------------ the lenses: the battle's own fronts (cineArmyBattle), the leaders by frameFor-like placements
const ARCHERS_AT = (() => { const ws = ARCHER_IDS.map(id => BATTLE.where(id, ST.archers)); return { x: ws.reduce((a, w) => a + w.x, 0) / ws.length, z: ws.reduce((a, w) => a + w.z, 0) / ws.length }; })();
const FIGHT_IMPACTS = DU.blows.map(b => ({ t: b.at, weight: b.weight ?? 2, by: b.by.name, to: b.to?.name, at: b.point, dir: b.dir ?? [1, 0, 0], on: b.on, res: b.on === "body" ? "hit" : "block", felt: b.on !== "air" }));   // (for the lenses: cineCamera.impactCam with a fight's tiers)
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
  drawTurner(tc); const W = BATTLE.state(TURNER_ID, tc), q0 = turnerLiveQ(tc);
  CUT_FALL = A.collapse(TURNER, { at: tc, kind: 'knees', from: q0,   /* (round 08: folded over the blade where he stands, BODY_ACTING S16; on his back his arms went up as he went over and read as a raise) */ mark: { x: W.x + TURN_OFF.x, z: W.z + TURN_OFF.z, yaw: turnerYaw(tc).yaw, y: GY }, dir: [-Math.sin(st.yaw), -Math.cos(st.yaw)], ground: GY });
}
// the man bowled over: he stands braced, turned to the horse coming at him, and the horse's shoulder throws him (cineSwordFight.knockdown)
if (STRIKE.bowl) {
  const tb = frameAt(STRIKE.bowl.t), fig = BOWLED_FIG, h = BATTLE.horseOf(STRIKE.bowl.by, tb), w0 = BATTLE.where(BOWLED_ID, tb - F), P = A.posesFor(fig);
  // (round 08, Gemini B5: he stands at the horse's SHOULDER, 0.95 m ahead of its middle and 0.62 m to his own side of its line, as HORSE_RIDING S12's bowl8 has him:
  // on its line the horse's head and neck went into his chest)
  const hf = [-Math.sin(h.yaw), -Math.cos(h.yaw)], hr = [Math.cos(h.yaw), -Math.sin(h.yaw)], hs = Math.sign((w0.x - h.x) * hr[0] + (w0.z - h.z) * hr[1]) || 1, w = { ...w0, x: h.x + hf[0] * .95 + hr[0] * hs * .78, z: h.z + hf[1] * .95 + hr[1] * hs * .78 }   /* (round 10, Gemini B4: 0.78 m off its line, not 0.62: the horse's muzzle came over his head) */, yaw = Math.atan2(-(h.x - w.x), -(h.z - w.z));
  const r0 = A.resolve(fig, { x: w.x, z: w.z, yaw, y: GY }, P.shieldBrace), dir = [-Math.sin(h.yaw), -Math.cos(h.yaw)];
  BOWL = { fig, tb, w, yaw, P, dir, by: STRIKE.bowl.by, fall: S.knockdown(fig, { at: tb, from: [w.x, w.z], dir, dist: 1.9, apex: .35, slide: .5, ground: GY, yaw, air: 10, from0: { x: r0.x, z: r0.z, yaw: r0.yaw, y: GY, ...r0.q } }) };
  BOWL.mount = RIDERS.assign({ id: BATTLE.men[STRIKE.bowl.by].id, side: 'qi', from: ST.strikeBowl, to: ST.rear, hands: 'left' });   // (round 07, Gemini R2: to the rear's cut; in it he rode through the rearing horse)
}
// ------------------------------------------------------------------ the faces at a blow (round 05, critic 2's U1; the user's note of 23:15: "this raider got
// shot by an arrow and still his facial expression is very calm"): each man struck shows it from the frame of the hit through his fall and goes slack
// once he lies still; each man who strikes shows the effort from his wind-up through the blow (armyRushBattleFaces.js; every name a key of EXPRESSIONS)
// ---- the rout (round 06, the crowd test's case C, S8): three raiders of the right block's rout, the last of it and each in his own room, on full figures on
// their copies' own tracks (a cineGait route through them: their feet carry them), each his own run and his own looks back over the shoulder
let RUNNERS = []; const ROUT0 = routOf(BATTLE, GY), RUNNER_IDS = new Set();
// (round 07, Gemini R5, Opus M1: the three are men of the rout as the crowd test draws it (routOf: cineCrowdShots.fleeing), the same rout the view over it
// showed, so the switch lands inside it; three ABREAST, within 2 m of each other along the way they run and 1.6 m or more apart across it (b1 of this
// round found no such three in the battle's own flee routes, which keep the block's shape, and one ran past the lens), the rearmost such)
{ const T0 = ST.wide - .6, T1 = END_SHOT + .3, tp = ST.wide + .8, u = ROUT0.dir, L0 = ROUT0.list(tp);
  const along = f => f.x * u[0] + f.z * u[1], lat = f => -f.x * u[1] + f.z * u[0]; let pick = [], best = Infinity;
  for (const o of L0) { const near = L0.filter(q => Math.abs(along(q) - along(o)) <= 2.0).sort((p, q) => lat(p) - lat(q)); for (let i = 0; i + 2 < near.length; i++) for (let j = i + 1; j + 1 < near.length; j++) for (let k = j + 1; k < near.length; k++) { const tri = [near[i], near[j], near[k]]; if (lat(tri[1]) - lat(tri[0]) < 1.6 || lat(tri[2]) - lat(tri[1]) < 1.6 || lat(tri[2]) - lat(tri[0]) > 6 || !tri.includes(o)) continue; const al = tri.map(along), sc = Math.max(...al) - Math.min(...al) + .03 * Math.min(...al); if (sc < best) { best = sc; pick = [tri[1], tri[0], tri[2]]; } } }
  if (pick.length < 3) pick = [...L0].sort((p, q) => along(p) - along(q)).slice(0, 3);
  RUNNERS = pick.map((o, k) => { const keys = []; for (let t = T0; t <= T1 + 1e-6; t += .2) { const f = ROUT0.list(t).find(q => q.id === o.id); keys.push([+t.toFixed(3), f.x, f.z]); } RUNNER_IDS.add(o.id);
    return { id: o.id, fig: RUNNER_FIGS[k], go: route(keys, { leg: RUNNER_FIGS[k] }), carry: k === 2 ? 'weapon' : 'pump' }; });
  if (RUNNER_FIGS[1]?.props.shield) RUNNER_FIGS[1].props.shield.visible = false; if (RUNNER_FIGS[0]?.props.weapon) RUNNER_FIGS[0].props.weapon.visible = false;   // (they have thrown down what they held: a share of a rout run with empty hands (the crowd test's fleeing); the one the cut lands on has no sword before his face)
}
const RUN_WHO = A.groupRun(3, 37), glanceAt = (t, a, len = .42) => smooth(a, a + 5 * F, t) * (1 - smooth(a + len, a + len + 6 * F, t));
const RUN_ACT = [t => { const g = glanceAt(t, ST.wide + .78); return { headYaw: .95 * g, twist: .22 * g }; }, t => { const g = Math.max(glanceAt(t, ST.wide + .3, .3), glanceAt(t, ST.wide + 1.55, .5)); return { headYaw: -.9 * g, twist: -.2 * g }; }, t => { const g = glanceAt(t, ST.wide + 1.75, .5); return { headPitch: .18 * (1 - g), headYaw: -.7 * g, twist: -.15 * g }; }];
function drawRunners(t) { RUNNERS.forEach((r, i) => { const on = t >= ST.wide - 1e-6 && t < END_SHOT; r.fig.visible = on; if (!on) return; const w = r.go(t), rs = A.runStyle(w, { carry: r.carry, who: RUN_WHO[i] }), ac = RUN_ACT[i](t); D0.act(r.fig, w, t, { ...rs, ...ac, tilt: (rs.tilt ?? 0) + (ac.tilt ?? 0), headPitch: (rs.headPitch ?? 0) + (ac.headPitch ?? 0) }); }); }
const FACE_TRACKS = [];
{ const F_ = 1 / FPS, byFig = new Map(), add = (fig, keys) => { if (fig) (byFig.get(fig) ?? byFig.set(fig, []).get(fig)).push(keys); };
  // the close fights: every blow its striker's effort; a blow on a board his man's effort too; the decider's man struck and down
  // (round 08: the close fights' faces are the faceScript's, the sword-fight test's own beats: armyRushBattleDuels.js beats)
  // the joust: the Qi champion's blow, the raider struck over the croup
  add(JQ, strikerKeys([JOUSTED.tc], { base: FACE.fight })); add(JR, (k => [k[0], [JOUSTED.tc + F, FACE.alarm], [JOUSTED.tc + .42, FACE.struck], k[2]])(struckKeys(JOUSTED.tc, (JOUSTED.fall?.rest ?? JOUSTED.fall?.land ?? JOUSTED.tc + 1.2) + .3, { before: FACE.fight })));   // (round 14, Gemini M5: a start, the eyes wide, on the blow; the pain from the croup: 'pained' at the blow shut his eyes, "asleep")
  // the shot from the saddle: the horse-archer's effort through the draw, the raider shot out of his saddle
  if (CHASED) { add(CH.archer.rider, [[0, FACE.fight], [CHASED.release - 1.0, FACE.ready], [CHASED.release + .35, FACE.fight]]);   // (round 13, Gemini M4: his eyes shut at the full draw under 'strain')
    add(CH.victim.rider, struckKeys(CHASED.hit, (CHASED.fall?.rest ?? CHASED.fall?.land ?? CHASED.hit + 1.2) + .3, { before: FACE.fear })); }
  // the pool's riders ride at the gallop: fierce, the raiders' in fear once their horse breaks; the cutter's and the bowl's rider's effort at their blows
  // (round 08, Opus M6, Gemini M1: the hammer charges shouting, each on his own beat, not one calm fierce face: the strain of a war cry and the fierce set, alternating)
  POOLS.qi.forEach((m, k) => add(m.rider, [[0, FACE.fight], ...[0, 1, 2, 3].map(n => [ST.cavLens - .2 + .23 * k + .55 * n, n % 2 ? FACE.fight : FACE.effort])])); for (const m of POOLS.rd) add(m.rider, [[0, FACE.fight], [ST.driven, FACE.fear]]);
  if (CUTTER && CUT_TC) add(CUTTER.rider, strikerKeys([CUT_TC], { base: FACE.fight }));
  if (BOWL) { if (BOWL.mount) add(BOWL.mount.rider, strikerKeys([BOWL.tb], { base: FACE.fight })); add(BOWL.fig, [[0, FACE.hold], [BOWL.tb - 1.0, FACE.fear], ...struckKeys(BOWL.tb, (BOWL.fall.rest ?? BOWL.fall.land ?? BOWL.tb + 1) + .3).slice(1)]); }
  // (round 10: the close archers' faces are the faceScript's now, every one acting: makeScript)
  if (CAPTAIN) add(CAPTAIN.fig, [[0, FACE.hold], ...(CAPTAIN.order1 ? [[CAPTAIN.order1 - .6, FACE.fight], [CAPTAIN.order1 + 1.2, FACE.hold]] : []), [CAPTAIN.order - .6, FACE.fight], [CAPTAIN.order + 1.2, FACE.hold]]);
  for (const [fig, tracks] of byFig) { const keys = mergeKeys(...tracks).filter((k, i, a) => !i || k[0] !== a[i - 1][0] || k[1] !== a[i - 1][1]); D0.expressions(fig.name, keys, FACE_FADE); FACE_TRACKS.push([fig.name, keys]); }
  const bad = unknownFaces(FACE_TRACKS); if (bad.length) console.error('faces the director cannot draw:', bad);
  // (round 14, Gemini M4: the horse-archer blinked shut at the full draw (22.433): his painted face blinks on the director's own clock (claudeActors.blink, by his seed);
  // the seed nearest his own whose blinks fall outside his two close shots)
  { const f = CH.archer.rider, s0 = D0.seeds.get(f) ?? 1, free = sd => { for (let t = ST.driven - .2; t < ST.chaseHit + .05; t += 1 / 60) if (blinkAt(t, sd) > 0) return false; return true; };
    for (let k = 0; k < 400; k++) { const sd = s0 + .0371 * k; if (free(sd)) { D0.seeds.set(f, sd); break; } } } }
// the blows the lens is kicked by (impactCam) and the clock stopped on (hitStop: 3 frames of 24 on the joust's blow and on the cut, as act VI's and
// act VIII's; the horse test's numbers), on the film's time; everything in the scene is drawn at WARP(t), the lens's moves and the sound at t
const RIDE_IMPACTS = {
  joust: [{ t: JOUSTED.tc, weight: 3, at: JOUSTED.blow.point, dir: [1, 0, 0], by: JQ.name, to: JR.name, res: 'block', hero: true }],
  fall: [{ t: JOUSTED.fall.land, weight: 2, stop: 0, at: [JOUSTED.fall.spot[0], GY + .2, JOUSTED.fall.spot[2]], dir: [0, -1, 0], by: JR.name, to: 'the ground', res: 'hit' }],
  cut: CUT_TC ? [{ t: CUT_TC, weight: 3, at: [TURNER_AT.x, GY + 1.7, TURNER_AT.z], dir: [0, -1, 0], by: CUTTER.rider.name, to: TURNER.name, res: 'hit', hero: true }] : [],
  bowl: BOWL ? [{ t: BOWL.tb, weight: 2, stop: 0, at: [BOWL.w.x, GY + 1.2, BOWL.w.z], dir: [1, 0, 0], by: 'a rider', to: BOWL.fig.name, res: 'hit' }] : [],
  chase: CHASED.impacts,
};
// (round 06, Opus M5, Gemini F7, SWORD_FIGHT S10 and CAMERA_SHOTS 19: the blow that decides a fight in slow motion, 15 frames at a fifth from the frame after
// it lands (finisherSlowMo's numbers); the 0.4 s it leaves the scene behind is caught up on the 6 frames of the next fight's whip, which the shutter
// smears, so every later shot keeps its time. F1 and F2 (a blade into a body); F3's heavy blow on the board is the last of the shot. Everything in the
// scene is posed at WARP(t); the lens, the faces and the sound stay on the film's time)
// (round 08: the blow that decides, D3's cut across the chest, in the sword-fight test's slow motion: 15 frames at a fifth (finisherSlowMo), its own warp keys
// moved to the film's clock; the 0.4 s it leaves the scene behind is given back on the cut to the high wide after the fights, where nobody of them is seen, so
// every later shot keeps the battle's time)
const AFTER_FIGHTS = CUT[CUT.findIndex(c => c.id === 'f3c') + 1].at;   // (round 09: the first cut after the fights; the high wide 'round' over pressed fronts is gone, Opus M6)
// (round 11, Opus m4: the horse's shoulder into the man (37) in slow motion, CAMERA_SHOTS S22: a fifth for 12 frames from the contact, back to full in 6; the scene's
// time it falls behind is given back on the cut to the rear, where neither of them is seen)
const BOWL_SLOW = (() => { if (!BOWL || !(BOWL.tb > AFTER_FIGHTS + .2) || !(ST.rear > BOWL.tb + .8)) return []; const a = BOWL.tb - F, keys = [{ t: a, rate: 1 }, { t: BOWL.tb + 2 * F, rate: .2 }, { t: BOWL.tb + 14 * F, rate: .2 }, { t: BOWL.tb + 20 * F, rate: 1 }], R0 = timeRamp(keys), lost = (ST.rear - a) - (R0(ST.rear) - R0(a));
  return [...keys, { t: ST.rear, rate: 1, cut: true, back: -lost }]; })();
const SLOW = timeRamp([...DU.slow.keys, { t: AFTER_FIGHTS, rate: 1, cut: true, back: -DU.slow.lost }, ...BOWL_SLOW]);
const DUEL_LANDED = DU.blows.filter(b => b.on === 'body' && !b.finisher).map(b => ({ t: b.at, weight: b.weight ?? 2, on: 'body', res: 'hit' }));   // (checks-final, check-film-camera: the bash and the kick land on a body; fightTier keeps their 2 and 3 frames; a blow on steel and the finisher have none)
const HSTOP = hitStop([...RIDE_IMPACTS.joust, ...RIDE_IMPACTS.cut, ...DUEL_LANDED], { tier: fightTier }), WARP = Object.assign(t => HSTOP(SLOW(t)), { stops: HSTOP.stops, slow: SLOW.keys });
const CHASE_SPOT = [CHASED.spot[0], CHASED.spot[2]];
const CAMS = createCams(BATTLE, { GY, variant: Object.fromEntries(PARAMS), archerAt: CHASED ? t => CHASED.paths.archer.sample(t) : null, turner: TURNER_AT, riders: RIDERS_AT, archersAt: ARCHERS_AT, fights: null, impacts: FIGHT_IMPACTS, joust: { paths: JOUSTED.paths, t: JOUSTED.tc, land: JOUSTED.fall.land ?? null, spot: [JOUSTED.fall.spot[0], JOUSTED.fall.spot[2]] }, warp: WARP, rideImpacts: RIDE_IMPACTS, chase: { spot: CHASE_SPOT }, strikeAt: { cut: { x: BATTLE.where(TURNER_ID, CUT_TC ?? ST.strike).x + TURN_OFF.x, z: BATTLE.where(TURNER_ID, CUT_TC ?? ST.strike).z + TURN_OFF.z }, bowl: BOWL ? BOWL.w : null } });
ROUT = CAMS.rout?.rout ?? null;

// (round 12, Opus M1 and Gemini B3: a blade laid across a board is filmed as CAMERA_SHOTS S18's board3 (cameraShotsFight.js: shown(s, PI + .72, 3.0, 1.7, 34)): the lens placed
// from the BOARD on the frame of the blow, before its face and 41 degrees off it toward the side the blade's point is on, half a metre over it, looking at the board 0.25 m
// toward the striker; a slow push with an arc of 3 degrees (S18's hold). Round 11 filmed both from behind the striker (S18's BEFORE): the joust's blade end-on, a thrust at
// a board; f2a's blade hidden behind the cutter's own back)
/** The board lens's frame at a blow: board (its face's middle), n (its face's way, level), dir (where the lens stands from it), toward (to the striker), the blade's hilt and tip. */
function boardFrame(board, faceOff, blade, tipLen, striker) { const b = board.localToWorld(v(0, -faceOff, 0)), n = board.localToWorld(v(0, -faceOff - 1, 0)).sub(b).setY(0).normalize();
  const hilt = blade.localToWorld(v(0, 0, 0)), tip = blade.localToWorld(v(0, tipLen, 0)), bd = tip.clone().sub(hilt).setY(0).normalize(), side = v(-n.z, 0, n.x), s = Math.sign(bd.dot(side)) || 1;
  const toward = striker.hips.getWorldPosition(v(0, 0, 0)).sub(b).setY(0).normalize(); if (toward.dot(n) < 0) n.negate();   // (the face toward the striker: the blade comes from his side)
  return { b, n, s, dir: n.clone().multiplyScalar(Math.cos(.72)).addScaledVector(side, s * Math.sin(.72)), toward, hilt, tip }; }
const r3 = a => a.toArray().map(x => +x.toFixed(2));
// the joust: the lens rides with the raider's horse to the blow and stops on it (the clock's own 3-frame stop), 2.4 m or more off the horse's line (it runs on past)
const JB = (() => { try { const tc = JOUSTED.tc; JOUSTED.draw(tc); for (const f of [JQ, JR]) f.updateMatrixWorld(true);
  const fr = boardFrame(JR.props.shield, JR.props.shield.userData.face ?? .185, JQ.props.weapon, JQ.props.tip.position.y, JQ), r0 = JOUSTED.paths.r.sample(tc), hf = v(-Math.sin(r0.yaw), 0, -Math.cos(r0.yaw));
  const out = { tc, ...fr, r0, hf, hr: v(-hf.z, 0, hf.x), off: fr.b.clone().sub(v(r0.x, fr.b.y, r0.z)), head: JR.head.getWorldPosition(v(0, 0, 0)), qhead: JQ.head.getWorldPosition(v(0, 0, 0)) }; JOUSTED.hide(); return out;
} catch (e) { console.error('the joust board lens:', e); return null; } })();
if (JB) { const D = 3.4, UP = .55;
  const SG12 = Math.sign(JB.dir.z * JB.hf.x - JB.dir.x * JB.hf.z) || 1, X12 = (+(PARAMS.get('x12') ?? 25)) * PI / 180;   // (round 14, Opus m1, Gemini M5: its first 9 frames were the back of his hood: it opens turned 25 degrees toward his front and comes round to board3's angle by the blow)
  CAMS.joust = impactCam(t => { const s = WARP(t), k = Math.max(0, t - ST.joust), r = JOUSTED.paths.r.sample(Math.min(s, JB.tc)), bx = r.x + JB.off.x, bz = r.z + JB.off.z, d = D - .06 * k + .6 * Math.min(1, Math.abs(X12) / (25 * PI / 180)) * (1 - smooth(ST.joust, JB.tc - .1, t)), dir = JB.dir.clone().applyAxisAngle(v(0, 1, 0), 3 * PI / 180 * k / .77 * JB.s + SG12 * X12 * (1 - smooth(ST.joust, JB.tc - .1, t)));
    const p = v(bx + dir.x * d, JB.b.y + UP, bz + dir.z * d), lat = (p.x - r.x) * JB.hr.x + (p.z - r.z) * JB.hr.z; if (Math.abs(lat) < 2.4) p.addScaledVector(JB.hr, (Math.sign(lat) || 1) * (2.4 - Math.abs(lat)));
    return { pos: p, look: v(bx + JB.toward.x * .25, JB.b.y + .05, bz + JB.toward.z * .25), fov: 40, roll: 0 }; }, RIDE_IMPACTS.joust); }
{ const base = CAMS.chaseDraw, AP = t => CHASED.paths.archer.sample(t); CAMS.chaseDraw = t => { const c = base(t), a = AP(t - .2), b = AP(t + .2), dx = b.x - a.x, dz = b.z - a.z, n = Math.hypot(dx, dz) || 1; c.look.x += -dz / n * 1.1; c.look.z += dx / n * 1.1; return c; }; }   // (round 12, b3: the archer rode alone in draw3's frame; his escort is 3.6 m to his right)
window.__r12 = { joust: JB && { b: r3(JB.b), n: r3(JB.n), s: JB.s, dir: r3(JB.dir), toward: r3(JB.toward), hf: r3(JB.hf), hilt: r3(JB.hilt), tip: r3(JB.tip), head: r3(JB.head), qhead: r3(JB.qhead), lane: JOUSTED.lane, r0: [JB.r0.x, JB.r0.z] } };
// (round 08) the close fights' lenses: the sword-fight test's own (its pair two-shots, faces and the slow one), on the pair each is on, a whip into each new
// pair (CAMERA_SHOTS S16: fightWhip, 6 frames); each lens's few and focus are set with the others' below (two pairs: the one it is on and the one behind it)
for (const [id, [pid, cname, turn]] of Object.entries(DUEL_SHOTS)) { let c = DU.camOf(pid, cname, turn); if (DUEL_WHIPS[id] !== undefined) c = fightWhip(c, { at: ST[id], pan: DUEL_WHIPS[id] }); CAMS[id] = c; }
// which pairs each fight shot draws: the ones in its picture on any frame (a pair out of it costs no draws)


// (round 12, Opus M4, Gemini B3: "his board comes up" over the Qi champion's sword shoulder (FACIAL_ACTING S3's over-the-shoulder, CAMERA_SHOTS S15): the lens rides 1.8 m
// behind him, 0.5 m to the raider's side and 0.3 m over his shoulders, looking at the raider's face on a long lens that keeps the raider a constant size as he comes on (the
// frame 3.6 m high at him, 10-30 degrees): the man he rides at is the soft near edge. Round 11's face6 had the raider alone before soft pines: from ahead of him neither host
// stands behind him (his troop is 5-20 m to his side, toward the low sun))
{ const PQ = JOUSTED.paths.q, PRr = JOUSTED.paths.r, SH = MEASURE(1.42).shoulders ?? MEASURE(1.42).chest + .3;
  CAMS.joustFace = t => { const r = PRr.sample(WARP(t)), k = t - ST.joustFace, gx = -Math.sin(r.yaw), gz = -Math.cos(r.yaw), nx = -gz, nz = gx, hR = MEASURE(1.22).head, D = (2.6 - .4 * k / .6) * hR, A_ = 38 * PI / 180;
    return { pos: v(r.x + gx * D * Math.cos(A_) + nx * D * Math.sin(A_), GY + .34 * hR, r.z + gz * D * Math.cos(A_) + nz * D * Math.sin(A_)), look: v(r.x - nx * .3, GY + .62 * hR, r.z - nz * .3), fov: 36, roll: 0 }; };
  CAMS.joustFace12 = t => { const s = WARP(t), q = PQ.sample(s), r = PRr.sample(s), fx = -Math.sin(q.yaw), fz = -Math.cos(q.yaw), rx = -fz, rz = fx, sg = Math.sign((r.x - q.x) * rx + (r.z - q.z) * rz) || 1;
    const pos = v(q.x - fx * 1.8 - rx * sg * .85, GY + SH + .45, q.z - fz * 1.8 - rz * sg * .85), look = v(r.x, GY + MEASURE(1.22).eyes - .1, r.z), d = pos.distanceTo(look);
    return { pos, look, fov: clamp(2 * Math.atan(1.8 / d) * 180 / PI, 10, 30), roll: 0 }; }; }
// (round 12, Opus M1: f2a's cut across the board on S18's board3, from the board on the frame it lands: the lens stood on the pair turned 28 degrees, behind the cutter)
{ const bl = DU.blows.find(b => b.duel === 'D2' && b.on === 'board' && b.at > ST.f2a && b.at < ST.f2b); const P2 = DU.pairs.D2;
  if (bl) try { P2.scene(bl.at); P2.q.updateMatrixWorld(true); P2.r.updateMatrixWorld(true); const by = bl.by === P2.q ? P2.q : P2.r, held = by === P2.q ? P2.r : P2.q, sh = held.props.shield;
    const fr0 = boardFrame(sh, sh.userData.face ?? .185, by.props.weapon, by.props.tip.position.y, by), fr = { ...fr0, dir: fr0.n.clone().multiplyScalar(Math.cos(.72)).addScaledVector(v(-fr0.n.z, 0, fr0.n.x), fr0.s * Math.sin(.72)) }, D = 4.8, H = fr.b.y + .65;   // (round 13: S18's own 41 degrees: D1 and D4 come behind the pair)   // (b2: at 3 m and 41 degrees the cutter's body filled the frame's left: further, and 8 degrees further round)
    const c = t => { const k = Math.max(0, t - ST.f2a), d = D - .06 * k, dir = fr.dir.clone().applyAxisAngle(v(0, 1, 0), 3 * PI / 180 * k / .66 * fr.s); return { pos: v(fr.b.x + dir.x * d, H, fr.b.z + dir.z * d), look: v(fr.b.x + fr.toward.x * .35, fr.b.y + .42, fr.b.z + fr.toward.z * .35), fov: 40, roll: 0 }; };   // (round 13, Gemini M1: the raised blade's tip inside the top)
    CAMS.f2a = fightWhip(c, { at: ST.f2a, pan: DUEL_WHIPS.f2a }); window.__r12.f2a = { at: bl.at, b: r3(fr.b), n: r3(fr.n), s: fr.s, dir: r3(fr.dir), toward: r3(fr.toward), hilt: r3(fr.hilt), tip: r3(fr.tip), by: by.name };
  } catch (e) { console.error('the f2a board lens:', e); } }

// (round 12, Opus m1: 'guards that circle' in strict profile, the raider's face the side of his hood: SWORD_FIGHT S2 has the pair three-quarter, both faces. Of -30 to 30 degrees about
// the pair, the turn of the test's own lens that shows the raider's face most while the Qi man's still reads)
{ const P1 = DU.pairs.D1, tm = (ST.mass + ST.f1a) / 2; try { P1.scene(tm); P1.q.updateMatrixWorld(true); P1.r.updateMatrixWorld(true);
  const facing = f => { const h = f.head.getWorldPosition(v(0, 0, 0)), d = v(0, 0, -1).applyQuaternion(f.head.getWorldQuaternion(new T.Quaternion())).setY(0).normalize(); return { h, d }; };
  const R_ = facing(P1.r), Q_ = facing(P1.q); let best = null;
  for (const deg of [-30, -15, 0, 15, 30]) { const c = DU.camOf('D1', 'circle', deg)(tm); if (!c?.pos) continue; const sR = c.pos.clone().sub(R_.h).setY(0).normalize().dot(R_.d), sQ = c.pos.clone().sub(Q_.h).setY(0).normalize().dot(Q_.d), sc = Math.min(sR, sQ + .3); if (!best || sc > best.sc) best = { deg, sc: +sc.toFixed(2), sR: +sR.toFixed(2), sQ: +sQ.toFixed(2) }; }
  CAMS.mass = DU.camOf('D1', 'circle', DUEL_SHOTS.mass[2] ?? 0); window.__r12.mass = { ...best, hand: DUEL_SHOTS.mass[2] ?? 0 };   /* (round 14: the test's S2 turn, -35, on the pair turned for this shot: armyRushBattleDuels.js D1.cheat) */ } catch (e) { console.error('the circle lens:', e); } }
const DUEL_DRAW = {}, DUEL_BEHIND = {};
for (const [id, [pid]] of Object.entries(DUEL_SHOTS)) { const i = CUT.findIndex(c => c.id === id), a = CUT[i].at, b = CUT[i + 1]?.at ?? CUT.end, on = new Set([pid]), counts = {};
  for (let t = a + F / 2; t < b; t += 2 * F) { const c = CAMS[id](t), ax = camAxes(c), fwd = ax.fwd; let far = 0; for (const h of DU.heads(pid, t)) far = Math.max(far, h.clone().sub(c.pos).dot(fwd));
    for (const D of DUELS) { if (D.id === pid) continue; for (const h of DU.heads(D.id, t, 1.0)) { const q = toScreen(c, h, 16 / 9, ax); if (q.z > .2 && Math.abs(q.x) <= 1.35 && Math.abs(q.y) <= 1.4) on.add(D.id); }
      if (actLive(D, t)) { const hs = DU.heads(D.id, t), inn = hs.filter(h => { const q = toScreen(c, h, 16 / 9, ax), z = h.clone().sub(c.pos).dot(fwd); return q.z > .3 && Math.abs(q.x) <= .82 && Math.abs(q.y) <= .95 && z > far + .5 && z < far + 11; }); if (inn.length === hs.length) counts[D.id] = (counts[D.id] ?? 0) + 2; } } }   // (round 10, Gemini B3: both of a pair inside the picture, or it is not the pair behind: a lone man cut by the frame's edge fought nobody)   // (round 09, Gemini B2: only a pair whose act plays: D3 stood frozen before his act, back to the lens, behind D2's cut and bash)
  DUEL_BEHIND[id] = Object.entries(counts).sort((p, q) => q[1] - p[1])[0]?.[0] ?? null; DUEL_DRAW[id] = new Set([pid, DUEL_BEHIND[id]].filter(Boolean)); }
if (DUEL_DRAW.f2a && !DUEL_BEHIND.f2a) DUEL_DRAW.f2a = new Set(['D2', 'D1', 'D4']);
// (checks-final, check-film-camera: a heavy blow of another pair a fight shot shows (D5's board broken behind D2's lean) kicks and punches its lens, as the shot's own
// pair's blows do in the test's lenses (impactCam, fightTier); and the finisher's lens in slow motion (f3c) feels the cut it opens on)
for (const [id, set] of Object.entries(DUEL_DRAW)) { const i = CUT.findIndex(c => c.id === id), a = CUT[i].at, b = CUT[i + 1]?.at ?? CUT.end, own = DUEL_SHOTS[id][0];
  const felt = DU.blows.filter(x => (x.weight ?? 2) >= 3 && (x.duel !== own || (id === 'f3c' && x.finisher)) && set.has(x.duel) && x.at >= a - 2 * F && x.at < b).map(x => ({ t: x.at, weight: x.weight, at: x.point, dir: x.dir ?? [0, -1, 0], on: x.on, res: x.on === 'body' ? 'hit' : 'block', ...(x.finisher ? { finisher: true, felt: true } : {}) }));   // (run2: unfelt, the finisher's kick on f3c was 2.9% and 0.0084 of the frame, under the heavy blow's 3% and 0.01)
  if (felt.length) CAMS[id] = impactCam(CAMS[id], felt, { tier: fightTier }); }
window.__r12.duelDraw = Object.fromEntries(Object.entries(DUEL_DRAW).map(([k, st]) => [k, [...st]]));   // (round 14: which pairs each fight shot draws, for the builder's report)   // (round 13, Opus M2, Gemini M1: two pairs whose acts play, 12-17 m beyond the pair, soft; not of its few)   // (round 08, b2's count: every pair in the picture read 6-10 men; two pairs, the one the lens is on and the one behind it)
// pulled up among them (critic 1's F9: HORSE_RIDING act II's stop and rear): a rider of the hammer on his own route from his copy's track to a hard stop and a rear
let REAR = null, REAR_ARM = null; try { const RR = rearOf(BATTLE); if (RR) REAR = RIDERS.assign({ id: RR.id, side: 'qi', from: ST.rear, to: ST.rout, hands: 'left', keys: RR.keys, skids: RR.skids, rears: RR.rears,
  extra: t => { const f = REAR.rider; REAR_ARM ??= { carry: cutPoses(f, [1, 0, 0]).carry, up: A.reach(f, {}, { side: 'R', toward: [.12, 1, .08], extend: 1, blade: 'arm' }) }; const k = smooth(ST.rear + .2, ST.rear + .45, t); return { ...A.blendPose(REAR_ARM.carry, { ...REAR_ARM.carry, ...REAR_ARM.up }, k, f, true), headYaw: .6 * k }; } });   // (round 13: held5, the sword up and his face to the lens)
  if (REAR) { const prev = FACE_TRACKS.find(([n]) => n === REAR.rider.name)?.[1] ?? [[0, FACE.fight]], keys = mergeKeys(prev, [[ST.rear - .1, FACE.fight], [ST.rear + .38, FACE.effort], [ST.rear + 1.05, FACE.fight]]); D0.expressions(REAR.rider.name, keys, FACE_FADE); } } catch (e) { console.error('the rear:', e); }
// the riders each shot sees largest, on full mounts (the copies of the far ranks stay copies); the champions and the chase's two are their own
const NOT = [JOUST.q, JOUST.r, CHASE.archer, CHASE.victim];
// (critic 1's F9: the duck beside the neck, HORSE_RIDING act VII's duck7b, as the troops go through each other: of the battle's own riders, a Qi rider
// and a raider whose horses pass 2.2-3.6 m apart inside the lens's frame with no blow between them in the record; the raider cuts at the Qi rider's
// head as he sat and the Qi rider goes down beside his horse's neck under it, 9 frames before to 14 after. Both full mounts.)
let DUCK = null;
if (!CAMS.ridersAfter?.spot?.big) try {   /* (round 06: "Through each other" is the crowd test's big view now: no duck can be read in it) */ const i = CUT.findIndex(c => c.id === 'ridersAfter'), a = CUT[i].at, b = CUT[i + 1].at, cam = CAMS.ridersAfter, cands = [];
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
for (const [id, side, units, n] of [['cavRide', 'qi', [...QI_CAV], 4], ['cavLens', 'qi', [...QI_CAV], 5], ['driven', 'rd', ['rdCav'], 1], ['driven', 'qi', ['qiChase'], 1],   /* (checks-final, check-theater-draws: 718 draws at 21.75 on round 15's lens: the raider troop beyond is soft, its second full mount a copy) */ ['chaseDraw', 'rd', ['rdCav'], 2], ['chaseDraw', 'qi', ['qiChase'], 2]]) {   // (round 11, Opus B1 17: the two horse-archers beside him, on full mounts)
  const i = CUT.findIndex(c => c.id === id); RIDERS.pick({ from: CUT[i].at, to: CUT[i + 1]?.at ?? CUT.end, cam: CAMS[id], units, n, side, exclude: NOT });
}
// (round 10, Opus M3, Gemini B4: the rout with nothing behind it: "the last of the rout" ran from no rider, and over the rout one Qi rider stood on an empty plain. CROWD_SHOTS
// S7 and S8: three of the hammer's riders ride the rout down, on full mounts of their copies' coats, from where they stand as it breaks to 13 m and then 6.5 m behind its last
// three men (the runners of 'wide'), each on his own line and a little behind the one before: under the lens over the rout, then soft and growing behind the three who run)
const PURSUE = (() => { try { if (!RUNNERS.length) return []; const a = ST.rout, b = END_SHOT, u = ROUT0.dir, pr = [-u[1], u[0]];
  const runAt = t => { const L = ROUT0.list(t); let x = 0, z = 0, n = 0; for (const r of RUNNERS) { const f = L.find(q => q.id === r.id); if (f) { x += f.x; z += f.z; n++; } } return n ? { x: x / n, z: z / n } : null; };
  const r0 = runAt(a + .2); if (!r0) return [];
  const cands = BATTLE.men.filter(m => QI_CAV.includes(m.unit) && m.kind === 'horse' && RIDERS.free(m.id, a - .05, b) && !RIDERS.assigned.some(q => q.id === m.id)).map(m => ({ m, h: BATTLE.horseOf(m.idx, a) }));
  cands.sort((p, q) => Math.hypot(p.h.x - r0.x, p.h.z - r0.z) - Math.hypot(q.h.x - r0.x, q.h.z - r0.z));
  const NP = (PARAMS.get('v39') ?? '0') === '0' ? 3 : 5,   /* (round 14, h2: five did not read more than one in 39's frame; kept at round 13's three, the rider cost) */ out = []; for (const [k, o] of cands.slice(0, NP).entries()) { const lat = (NP === 3 ? [-3.4, 1.2, 4.8] : [-3.4, 1.2, 4.8, -8.6, 9.6])[k], lag = [0, 2.4, 4.2, 1.4, 3.1][k], keys = [];   /* (round 14, Gemini M3, Opus m11: five of the hammer ride the rout down, 18 m across it, where one rode alone over the whole rout in 39) */
    for (let t = a - 1.2; t <= b + .8 + 1e-6; t += .2) { const h0 = BATTLE.horseOf(o.m.idx, Math.min(t, a)), R0 = runAt(clamp(t, a, b + .8)) ?? r0, gap = lerp(NP === 3 ? 17 : 14, 10.5, smooth(a + .5, b, t)) + lag, w = smooth(a - .1, a + 1.5, t); keys.push([+t.toFixed(3), lerp(h0.x, R0.x - u[0] * gap + pr[0] * lat, w), lerp(h0.z, R0.z - u[1] * gap + pr[1] * lat, w)]); }
    const as = RIDERS.assign({ id: o.m.id, side: 'qi', from: a, to: b, hands: 'left', keys }); if (as) out.push(as); }
  return out; } catch (e) { console.error('the pursuers:', e); return []; } })();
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
// (round 06: the two lenses of the film's own, laid before the near land so it is clear where they stand)
// the archers make ready (ARCHERY S3): their captain at the lens with the two archers of the front row nearest him, all three sharp
// (round 07: the archers make ready and the first volley, from the south of the pair: the captain and the two across the frame at one depth, the rank
// a soft band of bows behind them (ARCHERY S3, S4's sky); round 06's lens looked up from below, and what stood behind them was trees and sky)
const PAIR_AT = t => { const ws = ARCHER_IDS.map(id => BATTLE.where(id, t)); return { x: ws.reduce((s, w) => s + w.x, 0) / ws.length + .4, z: ws.reduce((s, w) => s + w.z, 0) / ws.length }; };
// (round 09, Opus M2, Gemini B1: ARCHERY S3's 'rank' (archeryMoves.js: low before the rank, a dolly across it, 42 degrees), on the band of the four and their captain:
// from the south-south-east, square to the band, so all five are one depth (the lens opens and the rank behind them is soft), the low sun behind the lens)
// (round 12, Opus M2: ARCHERY S3's 'rank' by its numbers (archeryMoves.js: 6.6 m before the front row and 5.7 m beyond the rank's end, 0.7 m up, looking 0.8 m behind the front
// row and 1.4 m inside its end, 42 degrees, a dolly of 0.3 m/s along the rank), on this rank's south end: the captain in the near third, the four on their files, the rank
// running on behind them across the frame)
{ const B = BAND1, D = 6.0; CAMS.cavGo = t => { const u = t - ST.cavGo, s = .45 - .22 * u; return { pos: v(B.x - B.u[0] * D + B.r[0] * s, GY + .75, B.z - B.u[1] * D + B.r[1] * s), look: v(B.x + B.u[0] * 1.0 + B.r[0] * (.95 + .5 * s), GY + 1.36, B.z + B.u[1] * 1.0 + B.r[1] * (.95 + .5 * s)), fov: 42, roll: .03 }; }; }   // (round 14: the five's middle, the captain 0.85 m further out)   // (round 13: S3's low rank lens, 6 m before the band, a dolly along it)
if (0) { const B = ARCH_BAND1, at = s => [B.x + B.r[0] * s, B.z + B.r[1] * s];
  CAMS.cavGo = t => { const k = t - ST.cavGo, m = at(.7), side = -.6 + .3 * k, D = 7.6 - .15 * k; return { pos: v(m[0] - B.u[0] * D + B.r[0] * side, GY + .65, m[1] - B.u[1] * D + B.r[1] * side), look: v(m[0] + B.r[0] * (.9 + .3 * k), GY + 1.3, m[1] + B.r[1] * (.9 + .3 * k)), fov: 42, roll: .04 }; }; }   // (round 10: S3's rank lens, 42 degrees off their faces)   // (round 11, Opus M3: turned 12 degrees to the rank and wider: the rest of it recedes behind the four)
// (round 07, Opus B1, Gemini R1: the anvil holds, its few the front three of the north block's northmost file, seen from the north: across the frame at one
// depth, their boards (on their left arms) toward the lens, and the whole anvil behind them along its front, the next blocks 10-50 m off, a soft band.
// Round 06's three of the right block's front stood before the forest)
// (round 10, Opus M2, Gemini B4: round 09's five were the north block's northmost FILE, seen square from its side: four profiles in one walking crouch, boards out like
// trays. Now BODY_ACTING S1's line-up on the front ROW's five at the block's north end, filmed by S1's own lens (a dolly at ground level, 6.3 m off, 34 degrees) from their
// front three-quarters (the lens to the east-north-east, the low sun behind it and to its left): each his own stance and height (one crouched behind his board, one
// bracing it high, one resting it on the snow, one looking up at the arrows going over, one turned to his neighbour), the boards up and tipped to the sky (ARCHERY S4),
// a step out of the line so the block behind them is a soft band)
const ANVIL_B = 62 * PI / 180, ANVIL_U = [-Math.sin(ANVIL_B), Math.cos(ANVIL_B)], ANVIL_R = [-ANVIL_U[1], ANVIL_U[0]], ANVIL_T = ST.anvilAdv + .8;
const ANVIL_ROW = (() => { const ms = BATTLE.men.filter(m => m.unit === 'qiInf1' && m.row === 0); return ms.map(m => ({ id: m.id, w: BATTLE.where(m.idx, ANVIL_T) })).sort((a, b) => a.w.z - b.w.z).slice(0, 5).map(o => o.id); })();
const ANVIL_MID = (() => { const ws = ANVIL_ROW.map(id => BATTLE.where(id, ANVIL_T)); return { x: ws.reduce((s, w) => s + w.x, 0) / ws.length + 3.6, z: ws.reduce((s, w) => s + w.z, 0) / ws.length }; })();
// (b3: with their depths 0.75 m apart the lens stopped to f/0.29 and the block 4 m behind them read, 16 copies: on a band 0.36 m deep)
const ANVIL_MARKS = [[-2.5, .18], [-1.25, -.1], [0, .22], [1.55, -.14], [2.85, .06]]   /* (2026-12-16, the scout's INTO: at 1.3 the fourth man's sword was 9 cm in the third's forearm) */.map(([s, d], k) => ({ x: ANVIL_MID.x + ANVIL_R[0] * s + ANVIL_U[0] * d, z: ANVIL_MID.z + ANVIL_R[1] * s + ANVIL_U[1] * d, yaw: -PI / 2 + [.12, -.1, .2, -.05, .3][k] }));
const ANVIL_FILE_OLD = (() => { const t = ST.anvilAdv + 1, ms = BATTLE.men.filter(m => m.unit === 'qiInf1'); let zMin = Infinity; for (const m of ms) zMin = Math.min(zMin, BATTLE.where(m.idx, t).z); return ms.filter(m => BATTLE.where(m.idx, t).z < zMin + .9).sort((a, b) => a.row - b.row).slice(0, 5).map(m => m.id); })();   // (round 08: the whole file, five)
const ANVIL_FILE = ANVIL_ROW;
CAMS.anvilAdv = t => { const k = (t - ST.anvilAdv) / 1.6, s = -.8 + 1.4 * k, D = 4.9, m = ANVIL_MID; return { pos: v(m.x - ANVIL_U[0] * D + ANVIL_R[0] * s, GY + .42, m.z - ANVIL_U[1] * D + ANVIL_R[1] * s), look: v(m.x + ANVIL_R[0] * (.3 + s * .5), GY + 1.2, m.z + ANVIL_R[1] * (.3 + s * .5)), fov: 47, roll: .02 }; };   // (round 14, Opus m7: a shorter dolly and a little wider: the fifth man's board was cut by the right edge at its end)   // (b2: at 6.3 m the block 2-4 m behind them read, 27 copies; nearer, the five 3.6 m out of the line)   // (round 10: BODY_ACTING S1's dolly, from the five's front three-quarters)
if (0) { const ws = ANVIL_FILE.map(id => BATTLE.where(id, ST.anvilAdv + 1)), px = ws.reduce((s, w) => s + w.x, 0) / (ws.length || 1), pz = ws.reduce((s, w) => s + w.z, 0) / (ws.length || 1); CAMS.anvilAdv = t => { const s = t - ST.anvilAdv; return { pos: v(px + 1.6 - .7 * s, GY + .95, pz - 6.6 + .15 * s), look: v(px + 1.0 - .5 * s, GY + 1.45, pz + 2), fov: 42, roll: .04 }; }; }   // (round 08: the five of the file across the frame, 6.6 m off and low)
// (round 09, Gemini B1: round 08's first volley was five backs. ARCHERY S3's 'order' (archeryMoves.js: under the captain from his front-right, 4 m off and 0.7 m up,
// looking up at him, 40 degrees): his arm up and down, the four loosing beyond him at their own moments, the volley climbing out of the frame)
// (round 10, Gemini B2: round 09's order lens stood at the captain's right and behind the archers: 0 archer faces, the captain's back. ARCHERY S3's 'order' is "a tight low
// hero angle on Wei with the rank over his shoulder": low before him and to the side the arrows go (east-south-east: the low sun behind the lens), looking up at his face
// and his arm going up and down, the four beyond him loosing at their own moments, the volley climbing out of the frame's top)
if (CAPTAIN?.mark1) { const C = CAPTAIN.mark1; CAMS.volley1 = t => { const s = t - ST.volley1; return { pos: v(C.x + 3.5 - .25 * s, GY + .62, C.z + 1.7 - .1 * s), look: v(C.x - .9, GY + 1.65 + .35 * s, C.z - .6), fov: 42, roll: -.05 }; }; }
// (round 09, Opus M2: the second stand's rank from the south-south-west at eye height, a slow push: the bow arms go up away from the lens, so every face is clear at
// the anchor (round 08's lens from the south-east had three faces behind their bow arms, 26.73), the anvil's clash beyond them a soft band)
// (round 12, Opus M2, Gemini B2: ARCHERY S7's 'line' (archeryMoves.js: a long lens of 25.5 degrees from the rank's flank at a kneeling man's shoulder, down the files: the
// nearest in profile one behind another, their bows whole, the rest of the rank receding behind them), from the rank's FRONT flank so the faces are three-quarter to the lens
// (from behind it, as the test's, the hoods' backs: Gemini's 'faces hidden'): south-south-east of its end, looking north-north-west along the files, a slow dolly)
if (V20 !== '0') { const B = BAND20, D = 6.2, H = +(PARAMS.get('h20') ?? 1.3); CAMS.archers = t => { const u = t - ST.archers, s = -.85 + .3 * u;   /* (checks-final, check-film-camera: 1.8% a second at .18) */ return { pos: v(B.x - B.u[0] * D + B.r[0] * (s + .6), GY + H, B.z - B.u[1] * D + B.r[1] * (s + .6)), look: v(B.x + B.u[0] * .8 + B.r[0] * (.4 + .4 * s), GY + 1.4 + .04 * u, B.z + B.u[1] * .8 + B.r[1] * (.4 + .4 * s)), fov: 44, roll: -.02 }; }; }   // (round 14: ARCHERY S3's rank lens on the bow side, 6.2 m before the band, a dolly along it)
else { const B = BAND2, D = 6.2; CAMS.archers = t => { const u = t - ST.archers, s = -.4 + .2 * u; return { pos: v(B.x - B.u[0] * D + B.r[0] * s, GY + 1.0, B.z - B.u[1] * D + B.r[1] * s), look: v(B.x + B.u[0] * .8 + B.r[0] * (.65 + .4 * s), GY + 1.45 + .04 * u, B.z + B.u[1] * .8 + B.r[1] * (.65 + .4 * s)), fov: 42, roll: -.02 }; }; }   // (round 13: from the string-hand side at head height (S7's line idea): the bow arms go up away from the lens and the faces read at the full draw; round 12's lens from the front flank below the bows looked through the forearms)
if (0) { const B = ARCH_BAND2, m = [B.x + B.r[0] * 1.2, B.z + B.r[1] * 1.2]; CAMS.archers = t => { const k = t - ST.archers, D = 7.0 - .3 * k; return { pos: v(m[0] - B.u[0] * D + B.r[0] * (1.6 - .25 * k), GY + 1.0, m[1] - B.u[1] * D + B.r[1] * (1.6 - .25 * k)), look: v(m[0] + B.r[0] * 1.1, GY + 1.3 + .04 * k, m[1] + B.r[1] * 1.1), fov: 42, roll: -.03 }; }; }   // (round 11, Opus M3: at a kneeling man's eyes and level, the rank receding to the right behind them; round 10's lens at 0.45 m looking up had only sky behind them)   // (round 10: low and 25 degrees off their faces, looking up at them as they follow their arrows; round 09's stood behind their shoulders)
// (round 09, Opus M1, Gemini B1: the volley's landings as ARCHERY S4's 'rain' (archeryMoves.js: low, front-oblique from the archers' side, the boards' faces with the
// shafts IN them, the bearers' faces beside them). The man the lens is on is the struck man nearest his block's south-west corner; the lens stands south-south-west of
// him on the open ground, looking north-north-east (the low sun behind it and to its right), and his four neighbours across the lens stand with him on ONE depth band
// (the stand-ins' marks), so the lens opens and the block 7.5 m and more behind them stays as a soft band; he goes down away from the lens. Round 08's lens looked at
// the backs of their hoods (22) and the struck man fell into it (8))
const RAIN_B = 28 * PI / 180, RAIN_U = [Math.sin(RAIN_B), -Math.cos(RAIN_B)], RAIN_R = [Math.cos(RAIN_B), Math.sin(RAIN_B)];
const rainHit = (from, to, by) => BATTLE.arrows.filter(a => a.into === 'body' && a.who && by(a) && a.hitAt > from && a.hitAt < to && RD_INF.includes(BATTLE.byId(a.who)?.unit)).map(a => ({ a, w: BATTLE.where(a.who, a.hitAt) })).sort((p, q) => (q.w.z - .5 * q.w.x) - (p.w.z - .5 * p.w.x))[0] ?? null;
// (round 14, Opus M2, Gemini M6: shot 8's own landing lens. Its bearing (degrees from north) and the five's facing (the bearing they face) and the lens's height are
// the hold's variants: b8, y8, h8 in the page's query)
const RAIN8_B = (+(PARAMS.get('b8') ?? 40)) * PI / 180, RAIN8_U = [Math.sin(RAIN8_B), -Math.cos(RAIN8_B)], RAIN8_R = [Math.cos(RAIN8_B), Math.sin(RAIN8_B)], RAIN8_Y = PARAMS.get('y8') === 'own' ? null : -(+(PARAMS.get('y8') ?? 250)) * PI / 180,   /* (round 15, both critics' M1: turned to 215 their boards faced away from the volley and no shaft went in. Now 250, 20 degrees off their own 270 toward the lens, and each board aimed at the volley over his head whatever his facing (armyRushBattleStandIns aim): the shafts go IN; y8=own gives their own facing) */   /* (round 14, h1: turned to face 215 degrees, the lens 7 degrees to their left: their faces read beside their boards; at their own 270 the lens saw the backs of their hoods) */ RAIN8_H = +(PARAMS.get('h8') ?? 1.05)   /* (checks-final: tried at 1.4 for the faces under the raised arms (check-film-faces OCCLUDED): the arms still crossed them, run2; round 15's 1.05 kept) */;
const rainLand = (W, at, { D0 = 5.9, push = .25, U = RAIN_U, R = RAIN_R, h = 1.05, up = 1.3, fov = 40 } = {}) => t => { const k = Math.max(0, t - at), D = D0 - push * k; return { pos: v(W.x - U[0] * D - R[0] * .4, GY + h, W.z - U[1] * D - R[1] * .4), look: v(W.x + R[0] * .3, GY + up, W.z + R[1] * .3), fov, roll: -.03 }; };
// (round 14, Opus M2, Gemini M6, the user's point 2: the follow (CAMERA_SHOTS S21) is its own shot and ends while the arrows are high in the sky, 1-17 degrees down; then a CUT
// to the five under the arc, as shot 21 is staged (ARCHERY S4's sky and rain): tipped up at the volley coming down on them, down with it onto their boards as it arrives.
// Round 13's follow rode the arrow down to the block at its chest's height and blended into the landing: for 3 frames the shafts went flat into the men's chests)
{ const end = CUT[CUT.findIndex(c => c.id === 'rdCav') + 1].at, H = rainHit(ST.rdFollow + .75, end - .3, a => String(a.by).startsWith('qiArch2') && a.t0 < ST.rdFollow);
  if (H) { const A_ = H.a, W = H.w, ha = A_.hitAt;
    const aP = t => v(...AB.arrowAt(A_, Math.min(Math.max(t, A_.t0 + .05), A_.t0 + A_.T - 1 / 30), { ground: GY }).p), SIDE = arrowCam(aP, t => { const d = aP(t + F / 2).sub(aP(t - F / 2)); d.y *= .25; return d; }, { mode: 'side', dist: 3.1, up: .3, fov: 46 });
    const U8 = +(PARAMS.get('u8') ?? .25); CAMS.rdFollow = Object.assign(t => { const c = SIDE(t); c.pos.y -= U8 * 2.6; c.look.y += U8; return { ...c, roll: -.06 }; }, { arrow: A_ });   // (round 15, Opus m3: 0.65 m under the arrow and looking 11 degrees up at it: their height shows)   // (round 12: CAMERA_SHOTS S21's follow, beside the arrow)
    const VOL8 = BATTLE.arrows.filter(a => String(a.by).startsWith('qiArch') && a.t0 < ST.rdFollow && a.to && Math.hypot(a.to[0] - W.x, a.to[2] - W.z) < 12);
    const volAt8 = t => { let x = 0, y = 0, z = 0, k = 0; for (const a of VOL8) { if (t < a.t0 + .2 || t > a.hitAt - .15) continue; const e = AB.arrowAt(a, t, { ground: GY }); x += e.p[0]; y += e.p[1]; z += e.p[2]; k++; } return k ? v(x / k, y / k, z / k) : null; };
    const land = rainLand(W, ST.rdCav, { D0: 6.0, push: .45,   /* (checks-final, check-film-camera: at .2 the picture moved 1.7% of its height a second) */ U: RAIN8_U, R: RAIN8_R, h: RAIN8_H, up: RAIN8_H > 1.4 ? 1.25 : 1.3, fov: +(PARAMS.get('f8') ?? 44) });   // (h1: at 40 degrees three of the five were in the frame)
    CAMS.rdCav = Object.assign(t => { const c = land(t), up = 1 - smooth(ha - .75, ha - .3, t); if (up <= 0) return c; c.look.lerp(volAt8(t + .12) ?? v(W.x - RAIN8_U[0] * 6, GY + 6, W.z - RAIN8_U[1] * 6), up); c.fov = lerp(c.fov, 50, up); c.roll = lerp(c.roll, .06, up); return c; },
      { arrow: A_, struck: A_.who, lookDir: RAIN8_U, spot: { pos: [W.x - RAIN8_U[0] * 6.0, W.z - RAIN8_U[1] * 6.0], clear: 0 } }); } }
{ const end = CUT[CUT.findIndex(c => c.id === 'struck') + 1].at, H = rainHit(ST.struck + .9, end - .08, a => String(a.by).startsWith('qiArch2') && a.t0 > ST.archers && a.t0 < ST.struck);
  // (ARCHERY S4's sky, then its rain: tipped up at the volley high over them and nosing down, then down with it onto the five as it arrives)
  // (b2: tipped up at a fixed point of the sky the volley was not in: the lens now looks where the shafts that come down within 9 m of him are, at each frame)
  const W9 = H?.w ?? { x: 0, z: 0 }, VOL = BATTLE.arrows.filter(a => String(a.by).startsWith('qiArch2') && a.t0 > ST.archers && a.t0 < ST.struck && a.to && Math.hypot(a.to[0] - W9.x, a.to[2] - W9.z) < 9);
  const volAt = t => { let x = 0, y = 0, z = 0, k = 0; for (const a of VOL) { if (t < a.t0 + .2 || t > a.hitAt - .15) continue; const e = AB.arrowAt(a, t, { ground: GY }); x += e.p[0]; y += e.p[1]; z += e.p[2]; k++; } return k ? v(x / k, y / k, z / k) : null; };
  if (H) { const W = H.w, ha = H.a.hitAt, land = rainLand(W, ST.struck, { D0: 6.1, push: .45, h: +(PARAMS.get('h22') ?? 1.05) });   /* (checks-final, check-film-camera: 1.6% a second at .2) */ CAMS.struck = Object.assign(t => { const c = land(t), up = 1 - smooth(ha - .95, ha - .4, t); if (up <= 0) return c; c.look.lerp(volAt(t + .12) ?? v(W.x - 6, GY + 5.5, W.z - 1), up); c.fov = lerp(c.fov, 50, up); c.roll = lerp(c.roll, .06, up); return c; },
    { struck: H.a.who, arrow: H.a, lookDir: RAIN_U, spot: { pos: [W.x - RAIN_U[0] * 6.1, W.z - RAIN_U[1] * 6.1], clear: 0 } }); } }
// (round 09, Opus B1, Gemini B4: "On the snow: single men meet" as CROWD_SHOTS S5: five FULL figures (two of Qi, three raiders: the stand-ins, free in this shot) running at
// each other across open snow south of the south blocks, each at his own phase, cadence and lean (cineActing.groupRun, runStyle), all five on one depth band across the
// lens so every one is sharp; the lens at knee height to the south (the low sun behind it), pushing in, the south blocks' clash a soft band 9-25 m behind them; they meet
// on the cut to the pairs among them. Round 08's three copies on the north wing were seen into the sun on bare snow)
// (round 10, Gemini M1: the routes run 0.39 s past the cut at the same pace (archeryMoves.js's rule): ending on it, all five braked upright on its last frame)
const MEET_Z = 42, MEET_T0 = ST.footMeet - .4, MEET_T1 = ST.mass + .45, MEET_K = (MEET_T1 - MEET_T0) / (ST.mass + .06 - MEET_T0);
const MEET = [[STAND_QI[0], -25.2, -18.4, MEET_Z - .3], [STAND_QI[1], -26.6, -19.7, MEET_Z + .35], [STAND_RD[0], -7.4, -14.6, MEET_Z - .4], [STAND_RD[1], -6.2, -13.3, MEET_Z + .1], [STAND_RD[2], -8.6, -15.9, MEET_Z + .45]].map(([fig, x0, x1, z], k) => ({ fig, go: route([[MEET_T0, x0, z], [MEET_T1, x0 + (x1 - x0) * MEET_K, z]], { leg: fig }), who: A.groupRun(5, 53)[k] }));
{ const mid = t => { let x = 0; for (const m of MEET) x += m.go(t).x; return x / MEET.length; }; CAMS.footMeet = t => { const k = t - ST.footMeet, x = mid(Math.min(t, ST.mass)), D = 9.4 - 2.2 * k; return { pos: v(x + .5, GY + .62, MEET_Z + D), look: v(x, GY + 1.2, MEET_Z - .3), fov: 50 - 6 * k, roll: .03 }; }; }
function drawMeet(t) { if (!(t >= ST.footMeet - 1e-6 && t < ST.mass)) return;   // (round 10, Gemini B1: from the cut, not a frame before it: on struck's last frame three of its five stand-ins were taken away to run here)
  for (const m of MEET) { const w = m.go(t), rs = A.runStyle(w, { carry: 'weapon', who: m.who }); m.fig.visible = true; D0.act(m.fig, w, t, rs); } }
// the rout's three (the crowd test's case C, S8): the cut LANDS on the last man's face (2 frames), the lens whips out in 11 to the ground ahead of the three
// and gives ground slower than they come; the danger they run from behind them, soft
if (RUNNERS.length) { const R0 = RUNNERS[0];
  const ahead3 = travelCam(R0.go, { side: 1, dist: .6, height: .6, ground: GY, lookUp: 1.42, /* (checks-final, check-film-camera: at 1.3 the last man's face ran out of the top for the shot's last 4 frames) */ ahead: 5.6, gain: -.8, aim: 1, fov: 40, tilt: -6, from: ST.wide });
  CAMS.wide = whipIn(ahead3, { at: ST.wide, frames: 11, hold: 2, from: t => { drawRunners(t); R0.fig.updateMatrixWorld(true); return frameFor(R0.fig, { size: 2.5, height: 'chest', side: 'frontLeft', tilt: 9, fov: 30 }); } }); }
const LENS_SPOTS = []; CUT.forEach((sh, i) => { const end = CUT[i + 1]?.at ?? CUT.end; for (let t = sh.at; t < end; t += .2) { const c = CAMS[sh.id](t); if (c?.pos) LENS_SPOTS.push([c.pos.x, c.pos.z]); } });
// (round 14, Opus m10, Gemini M2: the brown block at the right edge of 23 (four rounds) was the near land starting 5 m from the lens: the ground before each close fight's lens is kept clear too, 2.5-4 m ahead of it and 2.2 m to each side)
for (const id of Object.keys(DUEL_SHOTS)) { const i = CUT.findIndex(c => c.id === id), end = CUT[i + 1]?.at ?? CUT.end; for (let t = CUT[i].at; t < end; t += .2) { const c = CAMS[id](t); if (!c?.pos) continue; const fx = c.look.x - c.pos.x, fz = c.look.z - c.pos.z, n = Math.hypot(fx, fz) || 1, ux = fx / n, uz = fz / n; for (const a of [2.5, 4]) for (const sd of [-2.2, 0, 2.2]) LENS_SPOTS.push([c.pos.x + ux * a - uz * sd, c.pos.z + uz * a + ux * sd]); } }
for (let t = ST.footMeet - .5; t < AFTER_FIGHTS; t += .25) { for (const D of DUELS) for (const h of DU.heads(D.id, t)) LENS_SPOTS.push([h.x, h.z]); for (const m of MEET) { const w = m.go(Math.min(t, MEET_T1)); LENS_SPOTS.push([w.x, w.z]); } }   // (round 09: the pairs and the five on the south wing stand on clear ground)
const CLEAR = SET.keepOut(BATTLE, { lenses: LENS_SPOTS, pads: { qiSkirm: 5, rdSkirm: 5, qiChamp: 6, rdChamp: 6 } }), NEAR = SET.buildNearLand(stage, { GY, B, clear: CLEAR });
standard(-84, -6, B.BLUE_WOOL ?? B.WHITE_WOOL); standard(-84, 10, B.BLUE_WOOL ?? B.WHITE_WOOL, 9); standard(86, -4, B.RED_WOOL ?? B.WHITE_WOOL); standard(86, 12, B.BROWN_WOOL ?? B.RED_WOOL, 9);
const LAND = SET.mergeLand(stage, meshWorld(stage, { surfaces: { pbr: true } }).chunkMeshes);   // (the chunks in blocks of 64 m, for the draw budget)
// (down on the snow: the lens looks at the raider champion where he lies, 4.5 m off at the least, focused on him: b3's lens stood over him and
// he was a dark blur in the foreground, the lead's note of 03:15)
if (false) { const base = CAMS.unseat; CAMS.unseat = t => { const c = base(t); JR.updateMatrixWorld(true); const h = JR.hips.getWorldPosition(new T.Vector3()); c.look.set(h.x, Math.max(GY + .35, h.y), h.z); const d = c.pos.distanceTo(c.look); if (d < 4.5) c.pos.sub(c.look).multiplyScalar(4.5 / Math.max(.1, d)).add(c.look); c.pos.y = Math.max(c.pos.y, GY + .8); c.lens = { focus: c.pos.distanceTo(c.look) }; return c; }; CAMS.unseat.spot = base.spot; }

// ------------------------------------------------------------------ round 06: the few in focus, sharp; the copies kept out (armyRushBattleFocus.js)
// (CAMERA_SHOTS 21 and "The few in focus are sharp", the user's notes of 2026-11-30; Opus B1, B4, M2, Gemini F1, F2. Every shot that is not a big view names
// the one to five people it is about, read from the battle and the marks; its lens holds every one of them sharp (cineCrowdShots.fewSharp: the focus at
// the harmonic mean of the nearest and the farthest, stopped down to 0.7 px) and the men behind them as soft as that allows; the copies that would still
// be read, or that stand in front of the few, or within 2.6 m of the lens, are left out of that shot from its first frame to its last.)
const QE = MEASURE(1.42).eyes, RE = MEASURE(1.22).eyes, HD = 1.68, EMPTY = new Set();
const P3 = (x, z, y = HD) => v(x, GY + y, z);
const manAt = (id, t, y) => { const m = BATTLE.byId(id), w = BATTLE.where(m.idx, t); return P3(w.x, w.z, y ?? (m.kind === 'horse' ? (m.side === 'rd' ? RE : QE) : 1.62 * (m.tall ?? 1))); };
const riderAt = (a, t) => { const s = a.path.sample(t); return P3(s.x, s.z, a.side === 'rd' ? RE : QE); };
const nearestOf = (units, p, t, n, { row = null, skip = [] } = {}) => BATTLE.men.filter(m => units.includes(m.unit) && (row === null || m.row === row) && !skip.includes(m.id) && !BATTLE.state(m.idx, t).down).map(m => { const w = BATTLE.where(m.idx, t); return { id: m.id, d: Math.hypot(w.x - p[0], w.z - p[1]) }; }).sort((a, b) => a.d - b.d).slice(0, n).map(o => o.id);
const assignedIn = id => { const i = CUT.findIndex(c => c.id === id), a0 = CUT[i].at, a1 = CUT[i + 1]?.at ?? CUT.end; return RIDERS.assigned.filter(q => q.from < a1 - .05 && q.to > a0 + .05); };
const FEW = {}, few = (id, heads, { ids = [], behind = 5, keepBehind = null, marks = null } = {}) => { FEW[id] = { heads, ids, behind, keepBehind, marks }; };
// (round 11, Opus M1: every few's heads read from its FULL FIGURES as the director has posed them for the frame (claudeDirector's poseFrame poses, then asks the lens):
// each mark's head is taken to the face of the nearest full figure within 1.5 m of it (cineLook's facePoint: the front of the head at eye height), a body lying on the
// snow its hips too. A lens asked for a time nobody is posed at (keepOut at the build, a smear's samples) reads the marks as before)
const POSED = { t: NaN }, FACE_UP = v(0, .3, -.26), FQ_ = new T.Quaternion();
const faceOf = f => { const k = f.scale?.x ?? 1, p = f.head.getWorldPosition(v(0, 0, 0)); f.head.getWorldQuaternion(FQ_); return p.add(FACE_UP.clone().multiplyScalar(k).applyQuaternion(FQ_)); };
const NO_POSE = new Set(['f3c', 'f3a']);   // (round 11: the marks' focus, as round 10's: see edits i)
const posedOf = id => t => { if (NO_POSE.has(id) || !(Math.abs(POSED.t - t) < 1e-6)) return null; const o = FEW[id]; if (!o) return null; const base = (o.heads(t) ?? []).filter(Boolean); if (!base.length) return null;
  const figs = [...leads, ...fighters, ...MOUNTED.map(m => m.rider), ...(CAPTAIN ? [CAPTAIN.fig] : [])].filter(f => f?.visible && f.head && f.parent), faces = figs.map(f => { f.updateMatrixWorld(true); return { f, p: faceOf(f) }; }), out = [], used = new Set();
  if (o.figs) { const fs = o.figs().filter(f => f?.visible && f.head); if (fs.length) return fs.flatMap(f => { f.updateMatrixWorld(true); return [faceOf(f), f.hips.getWorldPosition(v(0, 0, 0))]; }); }
  for (const b of base) { let best = null, bd = 1.5; for (const q of faces) { const d = q.p.distanceTo(b); if (d < bd) { bd = d; best = q; } } if (!best) { out.push(b); continue; } if (used.has(best.f)) continue; used.add(best.f); out.push(best.p); if (best.p.y < GY + .9 && best.f.hips) out.push(best.f.hips.getWorldPosition(v(0, 0, 0))); }
  return out; };
/** (round 09) The five's places on ONE depth band across the landing's lens: each man's place moved along the lens to the struck man's depth, then spread 1.15 m apart at least (the struck man stays where he is). */
const bandMarks = (ids, W, t, RR = RAIN_R, GAP = 1.15, GAP0 = GAP) => {   /* (GAP0: beside the struck man, who falls with his sword out) */ const o = ids.map(id => { const w = BATTLE.where(id, t); return { id, s: (w.x - W.x) * RR[0] + (w.z - W.z) * RR[1] }; }), sorted = [...o].sort((a, b) => a.s - b.s);
  const i0 = sorted.indexOf(o[0]); for (let i = i0 + 1; i < sorted.length; i++) sorted[i].s = Math.max(sorted[i].s, sorted[i - 1].s + (i - 1 === i0 ? GAP0 : GAP)); for (let i = i0 - 1; i >= 0; i--) sorted[i].s = Math.min(sorted[i].s, sorted[i + 1].s - (i + 1 === i0 ? GAP0 : GAP));
  return o.map(m => ({ x: W.x + RR[0] * m.s, z: W.z + RR[1] * m.s })); };
const haldorHead = t => { const h = haldorAt(t); return [P3(h.x, h.z, 1.72)]; };
few('haldor', haldorHead, { behind: 4.5 }); few('stepOff', haldorHead, { behind: 4.5 }); few('end', haldorHead, { behind: 5 });
few('chief', () => [P3(CM.x, CM.z, 1.72)], { behind: 3 });
const pairHeadsOf = (mark, t, first = true) => [...ARCHERS.map((a, k) => { const b = (first ? a.body1 : a.body)(t); return P3(b.x, b.z, ARCH_SLOT[k].kneel ? 1.16 : 1.62); }), ...(mark ? [P3(mark.x, mark.z, 1.72)] : [])];   // (round 09: the four's own marks on their band)
// (round 07, Opus B1, Gemini R1: every few in ONE depth band across the frame, so fewSharp opens the lens and the men 6-15 m behind them stay as a soft band
// instead of being left out; the copies beside them in the band are still left out. `acrossOf`: the men of a pool whose depth along the lens is within
// 0.7 m of the subject's, nearest across)
const acrossOf = (units, W, dir, t, n, skip = [], tol = null) => BATTLE.men.filter(m => units.includes(m.unit) && !skip.includes(m.id) && !BATTLE.state(m.idx, t).down).map(m => { const w = BATTLE.where(m.idx, t), dx = w.x - W.x, dz = w.z - W.z, along = dx * dir[0] + dz * dir[1]; return { id: m.id, along, side: Math.abs(-dx * dir[1] + dz * dir[0]) }; }).filter(o => Math.abs(o.along) < (tol ?? (n > 2 ? 1.6 : .7))).sort((a, b) => a.side - b.side).slice(0, n).map(o => o.id);
few('cavGo', t => pairHeadsOf(CAPTAIN?.mark1, t), { ids: ARCHER_IDS, behind: 6.5, keepBehind: 5.5 });   // (round 13: the rank 7.5 m and more behind the band, soft)   // (round 12: the rank behind the four kept, ARCHERY S3)   // (round 11: the rank in the frame now; its nearer files, 7.5-10 m behind the four, read)
few('volley1', t => { const h = pairHeadsOf(CAPTAIN?.mark1, t); return [h[2], h.at(-1)].filter(Boolean); }, { ids: ARCHER_IDS, behind: 4, keepBehind: 5.5 });   /* (round 15, Opus m5, Gemini m4: three soft copies at the right edge read: left out to 5.5 m, as 5) */   // (round 10: the captain and the archer nearest him sharp; the other three loose soft beyond him, the rank over his shoulder)
if (CAMS.rdCav.arrow) { const A_ = CAMS.rdCav.arrow, W = BATTLE.where(A_.who, A_.hitAt), hx = A_.to[0] - A_.from[0], hz = A_.to[2] - A_.from[2], hn = Math.hypot(hx, hz) || 1, ids = [A_.who, ...acrossOf(RD_INF, W, CAMS.rdCav.lookDir ?? [hx / hn, hz / hn], A_.hitAt, 4, [A_.who], 3.2)], marks = bandMarks(ids, W, A_.hitAt, RAIN8_R, 1.4).map(m => RAIN8_Y === null ? m : ({ ...m, yaw: RAIN8_Y }));   /* (round 15, Gemini M1: 1.4 m apart: a struck man's hood went through his neighbour's board at 1.15) */   /* (round 14: across shot 8's own lens; turned to face it when the hold asks) */   /* (round 08: five) */   // (round 07: the two beside him across the lens, one band)
  few('rdCav', t => marks.map(m => P3(m.x, m.z, 1.62)), { ids, behind: 7.5, keepBehind: 7.5, marks });
  few('rdFollow', t => [v(...AB.arrowAt(A_, Math.min(t, A_.hitAt - F), { ground: GY }).p)], { ids: [], behind: 7.5 }); }   // (round 14: the arrow it follows)
few('anvilAdv', t => ANVIL_MARKS.map((m, k) => P3(m.x, m.z, k === 0 ? 1.2 : 1.62)), { ids: ANVIL_FILE, behind: 3, keepBehind: 3.2, marks: ANVIL_MARKS });   // (round 10: the five on their marks, a step out of the line; the block behind them kept as the soft band)   // (round 07: the north block's northmost file)   // (round 07: the lens square to the front: three of its front rank at one depth)
const PQ = t => JOUSTED.paths.q.sample(WARP(t)), PR = t => JOUSTED.paths.r.sample(WARP(t)), QH = t => { const q = PQ(t); return P3(q.x, q.z, QE); }, RH = t => { const r = PR(t); return P3(r.x, r.z, RE); };
few('cavRide', t => [QH(t)], { ids: [JOUST.q], behind: 6 });
few('cavMeet', t => [RH(t)], { ids: [JOUST.q, JOUST.r], behind: 6 });   // (round 12, Gemini M3: the near champion alone in the few: with both, 45 m apart, the lens stopped to f/2.33 and the whole Qi host behind the far one stood sharp)   // (round 11, Opus M4: both champions, as closing6 holds both)   // (round 10: the lens is on the Qi champion coming on; the raider's back is the soft near frame)
few('joustFace', t => [RH(t)], { ids: [JOUST.q, JOUST.r], behind: 5, keepBehind: 3.5 });   /* (round 13: his troop behind him kept, soft) */ FEW.joustFace.figs = () => [JR];   // (round 12: his own face; the Qi champion at the lens is the soft near edge)
few('joust', t => [QH(t), RH(t)], { ids: [JOUST.q, JOUST.r], behind: 6 });
// (round 10: focused on the body where the fall leaves it, read from the figure (as chaseDown's): the lens now looks along the lane and 1-2 m of error was a soft body, b1)
const JR_BODY = (() => { try { const tl = (JOUSTED.fall.rest ?? JOUSTED.fall.land ?? ST.unseat) + .2; JOUSTED.draw(Math.max(tl, ST.unseat + .1)); JR.updateMatrixWorld(true); const h = JR.head.getWorldPosition(v(0, 0, 0)), p = JR.hips.getWorldPosition(v(0, 0, 0)); return [h, h.clone().lerp(p, .5)]; } catch (e) { console.warn('joust body:', e.message); return null; } })();
few('unseat', () => JR_BODY ?? [P3(JOUSTED.fall.spot[0], JOUSTED.fall.spot[2], .45)], { ids: [JOUST.q, JOUST.r], behind: 5 }); FEW.unseat.figs = () => [JR];   // (round 11: his own face and hips on every frame, in the air and on the snow)
{ const as = assignedIn('cavLens').slice(0, 5); if (as.length) few('cavLens', t => as.map(a => riderAt(a, t)), { ids: as.map(a => a.id), behind: 6 }); }
for (const id of ['driven']) { const as = assignedIn(id); few(id, t => { const s = CHASED.paths.archer.sample(t); return [P3(s.x, s.z, QE), ...as.map(a => riderAt(a, t))]; }, { ids: [CHASE.archer, CHASE.victim, ...as.map(a => a.id)], behind: 8 }); }
few('chaseDraw', t => { const s = CHASED.paths.archer.sample(t); return [P3(s.x, s.z, QE)]; }, { ids: [CHASE.archer, CHASE.victim, ...assignedIn('chaseDraw').map(a => a.id)], behind: 3, keepBehind: .5 });   // (round 12, Opus M3: the archer alone in focus, his escort soft behind him: S7's draw3)
few('chaseHit', t => { const s = CHASED.paths.victim.sample(t); return [P3(s.x, s.z, RE)]; }, { ids: [CHASE.archer, CHASE.victim], behind: 6 });
// (round 07, Opus M6: the fallen raider's own body, as the figure lies (the lens is asked before the figures are posed: a frame stale, and he lies still);
// the fall's mark was nearer the lens than where he came to rest, and he was soft for 0.8 s)
const CHASE_BODY = (() => { try { const tl = (CHASED.fall.land ?? ST.chaseDown) + .7; CHASED.draw(tl); const f = CH.victim.rider; f.updateMatrixWorld(true); const h = f.head.getWorldPosition(v(0, 0, 0)), p = f.hips.getWorldPosition(v(0, 0, 0)); return { head: h, mid: h.clone().lerp(p, .5) }; } catch (e) { console.warn('chase body:', e.message); return null; } })();
few('chaseDown', t => { if (CHASE_BODY && t > (CHASED.fall.land ?? 0) - .1) return [CHASE_BODY.head, CHASE_BODY.mid]; try { const q = CHASED.fall(Math.max(t, (CHASED.fall.land ?? t) + .05)); if (Number.isFinite(q?.x)) return [P3(q.x, q.z, .45)]; } catch (e) { /* the spot */ } return [P3(CHASED.spot[0], CHASED.spot[2], .45)]; }, { ids: [CHASE.archer, CHASE.victim], behind: 6 });   // (round 09, Opus M4: read from the kit's fall at the frame's own time (cineRide.unseat): from 24.1 the lens held on the spot, and he lay 1-2 m from it, soft)
few('archers', t => pairHeadsOf(CAPTAIN?.mark, t, false), { ids: ARCHER_IDS, behind: 6.5, keepBehind: 5.5 });   // (round 13: as 'cavGo')   // (round 12: ARCHERY S7's line: the rank receding behind them kept)
if (CAMS.struck.arrow) { const A_ = CAMS.struck.arrow, W = BATTLE.where(A_.who, A_.hitAt), ids = [A_.who, ...acrossOf(RD_INF, W, CAMS.struck.lookDir ?? [0, -1], A_.hitAt, 4, [A_.who])], Y22 = PARAMS.has('y22') && PARAMS.get('y22') !== 'own' ? -(+PARAMS.get('y22')) * PI / 180 : null, marks = bandMarks(ids, W, A_.hitAt, RAIN_R, 1.5, 1.85 /* (2026-12-16, the scout's INTO: at 1.15 a sword was 8-10 cm in the next man; at 1.5 the struck man's sword, falling, 12 cm in his neighbour's hip: 1.85 beside him) */).map(m => Y22 === null ? m : ({ ...m, yaw: Y22 }));   /* (round 15, h4: their own facing; turned 20 degrees toward the lens (y22=250) the faces read a little better but the struck man folded forward into the lens) */   /* (round 08: five) */   // (round 07: the lens looks north along the flank: the two of his file beside him, one band)
  few('struck', t => marks.map(m => P3(m.x, m.z, 1.62)), { ids, behind: 7.5, keepBehind: 7.5, marks }); }
few('footMeet', t => MEET.map(m => { const w = m.go(Math.min(t, MEET_T1)); return P3(w.x, w.z, 1.62); }), { ids: [], behind: 8, keepBehind: 8 });   // (round 09: the five who run; CROWD_SHOTS S5)   // (round 07, Gemini R2: the runner who wipes the lens is its few for its last frames)
// (round 08, rule 1 of the parity loop: two pairs and a fifth man: each fight shot's few are the pair it is on and the pair 1.5-6 m behind it (DUEL_BEHIND), all
// sharp; the block's clash beyond them a soft band)
const DUEL_IDS = DUELS.filter(d => d.q).flatMap(d => [d.q, d.r]);
for (const [id, [pid]] of Object.entries(DUEL_SHOTS)) { const bh = DUEL_BEHIND[id]; few(id, t => [...DU.heads(pid, t), ...(bh ? DU.heads(bh, t) : [])], { ids: DUEL_IDS, behind: 4 }); }
few('turn', t => { const w = BATTLE.where(TURNER_ID, t); return [P3(w.x + TURN_OFF.x, w.z + TURN_OFF.z, 1.62)]; }, { ids: [TURNER_ID], behind: 3 });
if (CUTTER) few('strike', t => { const w = BATTLE.where(TURNER_ID, Math.min(WARP(t), CUT_TC ?? t)); return [P3(w.x + TURN_OFF.x, w.z + TURN_OFF.z, 1.62), riderAt(CUTTER, WARP(t))]; }, { ids: [TURNER_ID, CUTTER.id], behind: 4 });
if (BOWL) few('strikeBowl', t => [P3(BOWL.w.x, BOWL.w.z, 1.5), ...(BOWL.mount ? [riderAt(BOWL.mount, WARP(t))] : [])], { ids: [BOWLED_ID, BOWL.mount?.id].filter(Boolean), behind: 4 });
if (REAR) few('rear', t => [riderAt(REAR, WARP(t))], { ids: [REAR.id], behind: 5 });
if (RUNNERS.length) few('wide', t => RUNNERS.map(r => { const w = r.go(t); return P3(w.x, w.z, 1.62); }), { ids: RUNNERS.map(r => r.id), behind: 6 });
// (round 08, rule 1: the five of the anvil's file and of each volley's landing are full figures, each his own stance and idle, answering the battle's arrows,
// the struck man going down where he stands with the arrow in him: armyRushBattleStandIns.js. Their copies are left out of the shot.)
// (checks-final, check-film-acting: a knee or a boot 6-20 cm under the snow as a man ducks under his board, goes to his knees or lands thrown: the body is lifted
// until its lowest boot or knee is on the snow (cineActing.lowestOf, what the check measures); a body lying down is the collapse's own and is left alone)
function liftOut(fig) { if (fig.userData.gait?.lie) return; fig.updateMatrixWorld(true); const low = A.lowestOf(fig); if (low < GY - .03) { fig.position.y += GY - .012 - low; fig.updateMatrixWorld(true); } }
const STAND = createStandIns({ battle: BATTLE, GY, pose: (fig, w, t, q) => { D0.act(fig, w, t, q); liftOut(fig); } }), STAND_NAMES = new Map();
{ const shotOf = id => { const i = CUT.findIndex(c => c.id === id); return [CUT[i].at, CUT[i + 1]?.at ?? CUT.end]; }, jobs = [];
  // (round 10, Opus M2: five stances at three heights (BODY_ACTING S1), the boards up before the faces and tipped to the sky (ARCHERY S4's shield line), each his own idle,
  // two of them answering what is over and beside them: one looks up at the arrows going over, one turns his head to his neighbour and back)
  if (FEW.anvilAdv) { const [a, b] = shotOf('anvilAdv'); jobs.push(STAND.assign({ figs: STAND_QI, ids: FEW.anvilAdv.ids, from: a, to: b, seed: 7, kind: 'hold', marks: FEW.anvilAdv.marks,   /* (checks-final: tried and undone, the three boards over the head (StandIns aim on a 'hold'): their faces went from behind their boards to behind the raised arms that hold them, check-film-faces run2; the shield line as round 15 had it, which the critics passed) */
    bases: [p => A.addPose(A.blendPose(p.crouchReady, p.shieldHigh, .7), { hips: [0, -.16, .05], lean: .14 }), p => p.shieldHigh, p => A.blendPose(p.restStand, p.shieldBrace, .15), p => A.blendPose(p.ready, p.shieldHigh, .75), p => A.blendPose(p.heroStand, p.shieldBrace, .55)],
    adds: [null, t => ({ headPitch: .1 + .05 * Math.sin(t * 1.7) }), t => ({ headPitch: -.06 }), t => { const k = smooth(a + .25, a + .55, t); return { headPitch: .42 * k, headYaw: .18 * k * Math.sin(t * .9) }; }, t => { const g = smooth(a + .45, a + .65, t) * (1 - smooth(a + 1.15, a + 1.35, t)); return { headYaw: .75 * g, twist: .12 * g }; }] })); }
  // (round 08, Opus M3, CROWD_SHOTS S3: "the anvil stands to the order" is answered: four of the front rank behind Haldor raise their swords each on his own frame, the
  // host soft behind; round 07 showed Haldor alone)
  { const [a, b] = shotOf('stepOff'), h = haldorAt(a + .5), ids = nearestOf(['qiInf2', 'qiInf3', 'qiInf1'], [h.x, h.z], a + .5, 4, { row: 0 });
    if (ids.length) { jobs.push(STAND.assign({ figs: STAND_QI.slice(0, ids.length), ids, from: a, to: b, seed: 5, kind: 'answer', order: [a + .2, a + .38, a + .29, a + .5], spread: 2.0 }));   /* (2026-12-16, the scout's INTO: at the rank's own spacing a board was 22 cm in the next man's head; at 1.6 m 15-19 cm, the board held out to the side as he raises his sword: 2 m apart, each his own moves) */ const o = FEW.stepOff; FEW.stepOff = { ...o, ids: [...o.ids, ...ids], heads: t => [...o.heads(t), ...ids.map(id => manAt(id, t))] }; } }
  for (const id of ['rdCav', 'struck']) if (FEW[id]) { const [a, b] = shotOf(id); jobs.push(STAND.assign({ figs: STAND_RD, ids: FEW[id].ids, from: a, to: b, seed: id === 'rdCav' ? 3 : 9, kind: 'struck', marks: FEW[id].marks, fallDir: id === 'rdCav' ? RAIN8_U : RAIN_U, volleyAt: CAMS[id].arrow?.hitAt ?? null, aim: CAMS[id].arrow ? { dir: AB.arrowAt(CAMS[id].arrow, CAMS[id].arrow.hitAt - .5 * F, { ground: GY }).d, tip: .45, twist: +(PARAMS.get('tw9') ?? .2), head: +(PARAMS.get('hy9') ?? .15), mix: PARAMS.get('mx9') ?? 'high' }   /* (round 15, h2: all over the head, turned 0.2 toward the lens: three faces read under the rims; 'alt' hid two behind boards held ahead) */ : null,   /* (round 15, the user's point 3: boards up over the head, tipped up to the arrows) */ arrows: BATTLE.arrows.filter(x => x.who && FEW[id].ids.includes(x.who)), adds: id === 'rdCav' ? [null, t => ({ headPitch: .3 + .04 * Math.sin(t * 2.1) }), null, t => ({ headPitch: .24, headYaw: .18 * Math.sin(t * 1.3) }), null] : null, bases: [p => A.blendPose(p.ready, p.shieldBrace, .6), p => A.blendPose(p.heroStand, p.shieldBrace, .45), p => p.shieldBrace, p => A.blendPose(p.restStand, p.shieldBrace, .5), p => A.blendPose(p.crouchReady, p.shieldBrace, .55)] })); }
  // (round 15, the user's point 1, 0:39: "now you are showing just one soldier standing there in focus with no soldiers around", after a shot of his block standing
  // together. Five is a ceiling, not a target: as many as the moment has. Three of the turner's rear rank stand with him as full figures (their copies were left out
  // as men who would read), each on a mark within a step or two of his own place, on the side of the turner away from the rider's lane so the rider passes beside him
  // and through nobody; each turned as the battle turns him (to the horses coming at their backs), his board braced, his own stance and his head on the rider who
  // comes (BODY_ACTING S1's line-up; HORSE_RIDING S12's line under a charge, cut5); the cut's fall startles them by the battle's own answers)
  if (FEW.strike && CUTTER && CUT_TC) { const [a, b] = shotOf('strike'), tc = CUT_TC, hq = BATTLE.horseOf(CUTTER.id, tc), hp = BATTLE.horseOf(CUTTER.id, tc - .35), fn = Math.hypot(hq.x - hp.x, hq.z - hp.z) || 1, f = [(hq.x - hp.x) / fn, (hq.z - hp.z) / fn], r = [-f[1], f[0]];
    const w0 = BATTLE.where(TURNER_ID, tc), W = { x: w0.x + TURN_OFF.x, z: w0.z + TURN_OFF.z }, sg = Math.sign((W.x - hq.x) * r[0] + (W.z - hq.z) * r[1]) || 1, downAt = new Map(BATTLE.downs.map(d => [d.id, d.t]));
    const SPOTS = [[+(PARAMS.get('s37a') ?? 1.2), .3], [+(PARAMS.get('s37b') ?? 2.65), -.15], [+(PARAMS.get('s37c') ?? 3.95), +(PARAMS.get('d37c') ?? 1.6)]   /* (2026-12-16, the scout's INTO: at 2.3 the first man's sword was 12 cm in the second's forearm) */   /* (checks-final, check-film-faces OCCLUDED: at 3.0 the deeper man's eye was behind his neighbour's head at 39.97) */].map(([lat, al]) => ({ x: W.x + r[0] * sg * lat + f[0] * al, z: W.z + r[1] * sg * lat + f[1] * al }));
    const taken = new Set([TURNER_ID, BOWLED_ID, ...jobs.flatMap(j => j.men.map(m => m.id))]);
    let cand = BATTLE.men.filter(m => RD_INF.includes(m.unit) && m.kind !== 'horse' && !taken.has(m.id) && (downAt.get(m.id) ?? Infinity) > b + .3 && !BATTLE.state(m.idx, a).hidden).map(m => ({ m, w: BATTLE.where(m.idx, tc) })).filter(o => Math.hypot(o.w.x - W.x, o.w.z - W.z) < 6.5);
    const ids37 = [], marks37 = []; for (const sp of SPOTS) { if (!cand.length) break; cand.sort((p_, q_) => Math.hypot(p_.w.x - sp.x, p_.w.z - sp.z) - Math.hypot(q_.w.x - sp.x, q_.w.z - sp.z)); const o = cand.shift(); ids37.push(o.m.id); marks37.push(sp); }
    if (ids37.length) {
      // (no horse's body comes within 0.9 m of a mark in the shot)
      // (checks-final: no horse's body within 1.0 m of a mark over the shot: a mark a horse passes nearer is moved out, away from the rider's lane, until none does)
      const HORSES_ = BATTLE.men.filter(m => m.kind === 'horse'), nearOf = mk => { let d = Infinity; for (let t = a; t < b; t += F) for (const h of HORSES_) { const hh = BATTLE.horseOf(h.idx, t); if (!hh.ridden && (hh.speed ?? 0) < .5) continue; const L = (h.side === 'rd' ? 2.2 : 2.6) / 2, fx = -Math.sin(hh.yaw), fz = -Math.cos(hh.yaw), u = clamp((mk.x - hh.x) * fx + (mk.z - hh.z) * fz, -L, L); d = Math.min(d, Math.hypot(mk.x - hh.x - fx * u, mk.z - hh.z - fz * u)); } return d; };
      // (and no two of them, nor any and the turner, nearer than 1.1 m: check-film-motion, run2, found two 0.53 m apart after the first move)
      const latOf = mk => (mk.x - W.x) * r[0] * sg + (mk.z - W.z) * r[1] * sg, spread = () => { const L = [...marks37].sort((p_, q_) => latOf(p_) - latOf(q_)); let prev = { x: W.x, z: W.z }; for (const mk of L) { const d = Math.hypot(mk.x - prev.x, mk.z - prev.z); if (d < 1.4) { const k_ = 1.4 - d + .05; mk.x += r[0] * sg * k_; mk.z += r[1] * sg * k_; } prev = mk; } };
      for (let pass = 0; pass < 3; pass++) { for (const mk of marks37) for (let n_ = 0; n_ < 6; n_++) { const d = nearOf(mk); if (d >= 1.0) break; mk.x += r[0] * sg * .25; mk.z += r[1] * sg * .25; } spread(); }
      let near = Infinity; for (const mk of marks37) near = Math.min(near, nearOf(mk));
      if (near < .9) console.warn('strike: a horse passes', near.toFixed(2), 'm from a mark of the rear rank');
      const headTo = (id, k) => t => { const st = BATTLE.state(id, t), h = BATTLE.horseOf(CUTTER.id, Math.min(t, tc + .2)), mk = marks37[k], d = Math.atan2(-(h.x - mk.x), -(h.z - mk.z)) - (st.yaw ?? 0), g = smooth(a + .08 + .11 * k, a + .4 + .11 * k, t); return { headYaw: clamp(Math.atan2(Math.sin(d), Math.cos(d)) * .75, -.95, .95) * g, headPitch: (.04 + .03 * k) * g }; };
      const job = STAND.assign({ figs: STAND_RD.slice(2, 2 + ids37.length), ids: ids37, from: a, to: b, seed: 13, kind: 'hold', marks: marks37, adds: ids37.map((id, k) => headTo(id, k)),
        bases: [p => A.blendPose(p.ready, p.shieldBrace, .75), p => A.addPose(A.blendPose(p.crouchReady, p.shieldBrace, .6), { hips: [0, -.07, 0] }), p => A.blendPose(p.heroStand, p.shieldBrace, .5)] });
      jobs.push(job); const o = FEW.strike; FEW.strike = { ...o, ids: [...o.ids, ...ids37], heads: t => [...o.heads(t), ...marks37.map(m => P3(m.x, m.z, 1.62))] };
      window.__r15 = { ...(window.__r15 ?? {}), strike: { ids: ids37, near: +near.toFixed(2), moved: ids37.map((id, k) => +Math.hypot(BATTLE.where(id, tc).x - marks37[k].x, BATTLE.where(id, tc).z - marks37[k].z).toFixed(2)) } }; } }
  for (const j of jobs) HIDDEN.push(...j.hidden);
  // (the arrow that strikes a stand-in stays in HIS chest: found on the frame before it arrives, put in the chest's own frame)
  for (const j of jobs) for (const [k, fl] of j.falls.entries()) { if (!fl) continue; const fig = j.figs[k]; STAND.draw(fl.at - F); fig.updateMatrixWorld(true);
    const e0 = AB.arrowAt(fl.arrow, fl.at - .5 * F, { ground: GY }), d = v(...e0.d).normalize(), tip = fig.chest.localToWorld(v(0, .32, 0)), mesh = new T.Mesh(arrowGeo, arrows.material);
    const q = new T.Quaternion().setFromUnitVectors(v(0, 0, 1), d.clone().negate()), at = tip.clone().addScaledVector(d, -.4);   // (its point 14 cm in, the shaft out behind it along its flight; round 09: the kit's arrow, its head 0.55 m before its middle)
    mesh.position.copy(fig.chest.worldToLocal(at.clone())); mesh.quaternion.copy(fig.chest.getWorldQuaternion(new T.Quaternion()).invert().multiply(q)); mesh.visible = false; fig.chest.add(mesh); fl.mesh = mesh; fl.fig = fig; }
  STAND.stuck = jobs.flatMap(j => j.falls.filter(Boolean).map(fl => ({ arrow: fl.arrow, from: fl.at, to: j.to, mesh: fl.mesh })));
  // (round 09, Opus M1: ARCHERY S4's boards take the arrows: as the volley comes down on the five, one or two shafts of it go IN each standing man's board (3.5 cm into its
  // face, at the board's own place on the frame they arrive), each on its own last 0.5 s of flight along the volley's way (the struck man's arrow's, a few degrees apart),
  // arriving 0.3 s before to 0.25 s after the struck man's; they stay in the board to the shot's end. The battle's own shafts fall 1-6 m off the five, in the snow)
  for (const j of jobs) { if (j.kind !== 'struck' || !j.marks || j.volleyAt === null) continue; const sa = j.falls.find(Boolean)?.arrow ?? CAMS.rdCav.arrow; if (!sa) continue;
    const d0 = v(...AB.arrowAt(sa, sa.hitAt - .5 * F, { ground: GY }).d).normalize(); let n = 0;
    for (const [k, fig] of j.figs.entries()) { if (j.falls[k]) continue; const sh = fig.props.shield; if (!sh) continue;
      for (const [m, off] of [[0, [-.11, .19]], [1, [.13, -.16]]].slice(0, 1 + ((k + j.seed) % 2))) { const th = j.volleyAt - .3 + .11 * ((k * 3 + m * 5) % 6), d = d0.clone().add(v(.08 * Math.sin(k * 2.1 + m), .05 * Math.cos(k + m * 1.7), .08 * Math.cos(k * 1.3 + m))).normalize();
        STAND.draw(th - .5 * F); fig.updateMatrixWorld(true); const face = sh.userData.face ?? .185, pt = sh.localToWorld(v(off[0], -face, off[1])), out = sh.localToWorld(v(0, -face - 1, 0)).sub(sh.localToWorld(v(0, -face, 0))).normalize();
        if (d.dot(out) > -.3) continue; n++; j.jolts[k]?.push(th);   /* (round 15: he is knocked back on its frame) */
        const mesh = new T.Mesh(arrowGeo, arrows.material), q = new T.Quaternion().setFromUnitVectors(v(0, 0, 1), d.clone().negate()), at = pt.clone().addScaledVector(d, .035 - .545);
        mesh.position.copy(sh.worldToLocal(at.clone())); mesh.quaternion.copy(sh.getWorldQuaternion(new T.Quaternion()).invert().multiply(q)); mesh.visible = false; sh.add(mesh);
        STAND.stuck.push({ arrow: null, from: th, to: j.to, mesh }); BOARD_FLIGHTS.push({ tip: pt.clone().addScaledVector(d, .035), d, th }); } }
    j.boardArrows = n; }

  STAND_QI.forEach((f, k) => STAND_NAMES.set(f, 'sq' + k)); STAND_RD.forEach((f, k) => STAND_NAMES.set(f, 'sr' + k)); }
settleBeats(); script = makeScript();   // (the face script, now the stand-ins' beats are known)
// (round 09, Gemini B2 and M4: fighters blinked shut mid-swing (26, 28), the struck man before the cut (38), a runner (42), Haldor (43). Each acting face's
// scheduled blinks fall outside the shots that hold it close: its seed (faceScript's own, per face) chosen so; its rate and the blinks that cover a change
// of feeling are its own as before)
const BLINK_FREE = (() => { const w = {}, add = (name, id) => { const i = CUT.findIndex(c => c.id === id); if (i >= 0) (w[name] ??= []).push([CUT[i].at, CUT[i + 1]?.at ?? CUT.end]); };
  for (const [id, set] of Object.entries(DUEL_DRAW)) for (const pid of set) { add(pid + 'q', id); add(pid + 'r', id); }
  for (const id of ['turn', 'strike']) add('turner', id); for (const k of [0, 1, 2]) add('run' + k, 'wide'); for (const k of archerFigs.keys()) for (const id of ['cavGo', 'volley1', 'archers']) add('ar' + k, id); if (CAPTAIN) for (const id of ['cavGo', 'volley1', 'archers']) add('captain', id); for (const id of ['haldor', 'stepOff', 'end']) add('haldor', id); add('chief', 'chief');
  return w; })();
const BLINK_SEEDS = {}; let blinkBad = [];
for (let round = 0; round < 80; round++) {
  blinkBad = [];
  for (const [name, wins] of Object.entries(BLINK_FREE)) { let tr = null; try { tr = script.track(name); } catch { tr = null; } if (!tr) continue; const covers = new Set(tr.beats.filter(b => b.cover).map(b => b.t));
    const hits = wins.flatMap(([a, b]) => tr.blinks(a - .17, b - .03)); if (hits.length) { blinkBad.push([name, hits.map(x => +x.toFixed(2))]); BLINK_SEEDS[name] = 2.9 + 1.37 * (round + 1) + .113 * name.length + .07 * (name.charCodeAt(0) % 11); } }   // (round 10, Gemini B3: a cover blink inside a close shot is a blink there too: run0's eyes shut at 47.133)
  if (!blinkBad.length) break; script = makeScript(BLINK_SEEDS); }
if (blinkBad.length) console.warn('blinks left inside close shots:', JSON.stringify(blinkBad));
const BIG = new Set(['plan', 'ridersAfter', 'anvilWide', 'round', 'wheel', 'rout']);
const LONE = new Set(['haldor', 'end', 'chief', 'cavRide', 'joustFace', 'turn', 'chaseHit', 'rear']);   // (round 11: one figure: his face is the focus; a window of 0.4 m holds his head)   // (section 21's exception: the crowd test's big views and the high wides that read the pattern)
for (const [id, o] of Object.entries(FEW)) if (CAMS[id] && !BIG.has(id)) CAMS[id] = fewLensOf(CAMS[id], o.heads, { behind: o.behind, posed: posedOf(id), pad: DUEL_SHOTS[id] ? .3 : .2, min: .25, inFrame: true });   // (the first final: .45/.35 and f/0.3 made the bands behind the anvil's five and f3c's pair readable)   // (round 11, Opus M1: the figures' own heads; a window of 0.5 m at least; never past f/0.3)
// (checks-final, check-film-camera: 2% of the shots had a Dutch tilt of 8 degrees or more, the reference 17%: seven shots of one man or one pair, each a moment of
// shock or violence, tilted 9 degrees, alternating: the champion riding out, his board coming up, the blade on the board, the kick, the raider turning to the hooves,
// the man bowled over, the rear. The subject stays near the frame's middle in each, so the turn cuts nothing)
const DUTCH = { cavRide: .16, joustFace: -.16, joust: .16, f2e: -.16, turn: .16, strikeBowl: -.16, rear: .16 };
for (const [id, r] of Object.entries(DUTCH)) if (CAMS[id]) { const c0 = CAMS[id]; CAMS[id] = Object.assign((t, k) => { const c = c0(t, k); return c ? { ...c, roll: (c.roll ?? 0) + r } : c; }, c0); }
const DEAD = new Map(BATTLE.downs.map(d => [d.id, d.t])), KEEP = new Map(), tKeep = performance.now();
const DEAD_R = { strikeBowl: 7, mass: 6.5, f1b: 6.5 };   // (round 14, Gemini m3, m5, Opus m10: the bodies in the corners of 23 and 25 and under the man bowled over in 37: kept out to these radii from the lens)
// (a horse is judged where the HORSE is (b1: a riderless horse ran on past the lens as a dark wall at the frame's edge, its rider down elsewhere); a man where he is)
const horseHead = (m, t) => { if (m.kind === 'horse') { const h = BATTLE.horseOf(m.idx, t); return P3(h.x, h.z, h.ridden ? (m.side === 'rd' ? RE : QE) : 1.5); } const w = BATTLE.where(m.idx, t); return P3(w.x, w.z, 1.62 * (m.tall ?? 1)); };
CUT.forEach((sh, i) => { if (BIG.has(sh.id) || !FEW[sh.id]) return; const o = FEW[sh.id];
  KEEP.set(sh.id, keepOut({ battle: BATTLE, cam: CAMS[sh.id], keepBehind: o.keepBehind ?? null,   /* (round 08, b3: kept, a block's ranks behind its five read 23-40 men; the five fill the frame instead, as the user's model does) */ from: sh.id === 'rdCav' && CAMS.rdCav.land ? CAMS.rdCav.land[0] : sh.at, to: CUT[i + 1]?.at ?? CUT.end, few: o.ids, heads: o.heads, ground: GY, half: { foot: .9, horse: 1.3 }, headOf: (() => { let lt = null, lc = null; return (m, t) => { if (m.kind !== 'horse') return horseHead(m, t); const s = BATTLE.state(m.idx, t); if (!s.down) return horseHead(m, t); if (t !== lt) { lt = t; lc = CAMS[sh.id](t); } const h = BATTLE.horseOf(m.idx, t), c = lc; if (!c?.pos) return horseHead(m, t); return Math.hypot(s.x - c.pos.x, s.z - c.pos.z) < Math.hypot(h.x - c.pos.x, h.z - c.pos.z) ? P3(s.x, s.z, 1.62) : horseHead(m, t); }; })(),   /* (round 09: a rider down is judged where he lies when that is nearer the lens than his horse: the fallen riders lay as big soft bodies before the strike's and the bowl's few; and every man is judged by a body 0.9 m wide, so a board lying out from him is his) */ dead: (() => { let lt = null, lc = null, lz = null; return (m, t) => { if (!((DEAD.get(m.id) ?? Infinity) < t - .4) || m.kind === 'horse') return false; if (t !== lt) { lt = t; lc = CAMS[sh.id](t); lz = null; } const c = lc, w = BATTLE.where(m.idx, t); if (!c?.pos) return true; const fx = c.look.x - c.pos.x, fz = c.look.z - c.pos.z, fn = Math.hypot(fx, fz) || 1;
      if (lz === null) { lz = Math.min(...(o.heads(t) ?? []).filter(Boolean).map(h => ((h.x - c.pos.x) * fx + (h.z - c.pos.z) * fz) / fn), Infinity); } const dz = ((w.x - c.pos.x) * fx + (w.z - c.pos.z) * fz) / fn;
      return !(Math.hypot(w.x - c.pos.x, w.z - c.pos.z) < (DEAD_R[sh.id] ?? 4.5) || (dz > 0 && dz < lz - .3)); }; })() })); });   // (round 09, Gemini B4: a body lying within 4.5 m of the lens is kept out of the shot like a man standing there: 38 and 39 had big soft dead shields along their edges)
// (round 14: keepOut leaves a body lying off to the side, not in front of the few and not read as a face; in these shots one lay soft and large at a corner: every body within DEAD_R of the lens is left out)
for (const [id, Rd] of Object.entries(DEAD_R)) { const i = CUT.findIndex(c => c.id === id), set = KEEP.get(id); if (i < 0 || !set?.add) continue; const a = CUT[i].at, b = CUT[i + 1]?.at ?? CUT.end;
  for (let t = a; t < b; t += .1) { const c = CAMS[id](t); if (!c?.pos) continue; for (const m of BATTLE.men) { if (!((DEAD.get(m.id) ?? Infinity) < t)) continue; const w = BATTLE.where(m.idx, t); if (Math.hypot(w.x - c.pos.x, w.z - c.pos.z) < Rd + (m.kind === 'horse' ? 2.6 : 0)) set.add(m.id); } } }   // (round 15, Opus m4, Gemini m1: a rider down too, where he lies, his body 1.7 m long: the unseated raider champion's hood lay in 24 and 26's corner)
if (RUNNERS.length && CAMS.wide) { const memo = { t: null, by: null }, placeAt = (id, t) => { if (memo.t !== t) { memo.t = t; memo.by = new Map(ROUT0.list(t).map(f => [f.id, f])); } return memo.by.get(id); };
  const i = CUT.findIndex(c => c.id === 'wide'), men = [...ROUT0.ids].filter(id => !RUNNER_IDS.has(id)).map(id => ({ id, kind: 'foot', tall: BATTLE.byId(id)?.tall ?? 1 }));
  KEEP_FLEE = keepOut({ battle: BATTLE, men, cam: CAMS.wide, from: CUT[i].at, to: CUT[i + 1]?.at ?? CUT.end, few: [...RUNNER_IDS], heads: FEW.wide?.heads, ground: GY, headOf: (m, t) => { const f = placeAt(m.id, t); return f ? P3(f.x, f.z, 1.62 * (m.tall ?? 1)) : null; } }); }
// (round 15, Gemini m2: 38's man was thrown onto a body lying under his landing: the dead within 1.6 m of his throw's line are left out of that shot)
if (BOWL?.dir) { const i = CUT.findIndex(c => c.id === 'strikeBowl'), set = KEEP.get('strikeBowl'); if (i >= 0 && set?.add) { const a = CUT[i].at, b = CUT[i + 1]?.at ?? CUT.end, A0 = [BOWL.w.x, BOWL.w.z], D_ = BOWL.dir, L = 2.8;
  for (let t = a; t < b; t += .1) for (const m of BATTLE.men) { if (!((DEAD.get(m.id) ?? Infinity) < t) || m.id === BOWLED_ID) continue; const w = BATTLE.where(m.idx, t), u = clamp((w.x - A0[0]) * D_[0] + (w.z - A0[1]) * D_[1], 0, L); if (Math.hypot(w.x - A0[0] - D_[0] * u, w.z - A0[1] - D_[1] * u) < 1.6 + (m.kind === 'horse' ? 1.2 : 0)) set.add(m.id); } } }
const keepMs = Math.round(performance.now() - tKeep);
// the shutter: the lens that flies with the arrow, the views over the riders and over the rout, the whips (between the fights, onto the runner's face)
const SMEARS = { ...(CAMS.rdFollow?.arrow ? { rdFollow: smearOf(CAMS.rdFollow, { samples: 4, flow: .8 }) } : {}),   /* (round 14: the follow is its own shot) */ wheel: smearOf(CAMS.wheel, { samples: 5, flow: .3 }), rout: smearOf(CAMS.rout, { samples: 5, flow: .3 }),   /* (round 07, Gemini R4: at 3 samples and 0.6 the nearest heads stood sharp) */
  ...(CAMS.wide.whip ? { wide: whipSmear(CAMS.wide) } : {}), ...Object.fromEntries(Object.keys(DUEL_WHIPS).map(id => [id, whipSmear(CAMS[id])])) };
const leadOf = id => { const i = CUT.findIndex(c => c.id === id), a = RIDERS.assigned.find(q => q.from <= CUT[i].at + .01 && q.to >= (CUT[i + 1]?.at ?? CUT.end) - .01); return a ? [a.rider] : null; };
const SUBJECT = { archers: archerFigs, ...Object.fromEntries(Object.entries(DUEL_SHOTS).map(([id, [pid]]) => [id, [DUEL_FIGS[pid].r, DUEL_FIGS[pid].q]])), ...(RUNNERS.length ? { wide: [RUNNER_FIGS[0]] } : {}), haldor: [haldor], end: [haldor], chief: [chief], turn: [TURNER], unseat: [JR], cavRide: [JQ], cavMeet: [JQ], joustFace: [JR], joust: [JR], driven: [CH.archer.rider], chaseDraw: [CH.archer.rider], chaseHit: [CH.victim.rider], chaseDown: [CH.victim.rider], strike: [TURNER], ...(BOWL ? { strikeBowl: [BOWL.fig] } : {}),
  ...Object.fromEntries(['cavRide', 'cavLens'].map(id => [id, leadOf(id)]).filter(([, v]) => v)), ...(REAR ? { rear: [REAR.rider] } : {}) };
const shotsRaw = CUT.map(s => ({ at: s.at, scene: 'battle', name: s.name, cam: CAMS[s.id], subject: SUBJECT[s.id] ?? null, id: s.id }));
const shots = rig.shots(shotsRaw.map(({ subject, id, ...s }) => ({ ...s, look: LOOK(subject ?? (t => s.cam(t).look), id), ...(SMEARS[id] ? { smear: SMEARS[id] } : ['cavLens', 'footMeet', 'strike'].includes(id) ? { smear: whipSmear(s.cam, { from: s.at, to: s.at + .3 }) } : {}) })));

// ------------------------------------------------------------------ directing a frame
function settle() { for (const a of [...leads, ...fighters, ...MOUNTED.map(m => m.rider)]) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a); } }
// the turn (BODY_ACTING: a startle leads with the head, 3 frames ahead of the shoulders; the body comes round over 10 frames on a step and settles
// guarded toward what is behind him): from facing the front (his copy's way) to facing the riders at his back
// (round 04: he turns to the rider who will cut him down, and takes a step as he turns, to where the blade will land (TURN_OFF, the cut's solve))
function turnerYaw(t) { const w = BATTLE.state(TURNER_ID, Math.min(t, ST.turn + .6)), y0 = w.yaw ?? WEST, body = smooth(ST.turn + .2, ST.turn + .53, t), r = CUTTER ? BATTLE.horseOf(CUTTER.id, CUT_TC - .5) : RIDERS_AT,   /* (he turns to face the rider who comes at him, where he comes from) */ to = Math.atan2(-(r.x - w.x), -(r.z - w.z)), dy = Math.atan2(Math.sin(to - y0), Math.cos(to - y0)); return { yaw: y0 + dy * body, dy, body }; }
function turnerQ(t) { const head = smooth(ST.turn + .1, ST.turn + .25, t), { dy, body } = turnerYaw(t); return { ...A.blendPose(turnerPose.ready, turnerPose.guard ?? turnerPose.ready, body, TURNER, true), headYaw: Math.sign(dy) * (head - body) * 1.4, lean: -.08 * (head - body) }; }

// (round 12, Gemini B1: from the end of his step to the cut he stood 0.8 s in one pose (39.3-40.1, the strike's shot opened 18 frames earlier in round 11): he lives (BODY_ACTING:
// a breath, his weight shifting), his head stays on the rider who comes at him, and his board comes up into a brace as the horse closes)
function TURN_LIVE(t) { return (TURN_LIVE.fn ??= A.idle(17, { base: turnerPose.guard ?? turnerPose.ready, kinds: ['shiftFoot'], energy: .9, alive: 1.6, arms: .2 }))(t); }   // (made on first use: the cut's solve poses him before this line runs)
function turnerLiveQ(t) { const q = turnerQ(t), a = (TURN_STEP?.end ?? ST.turn + 1.25) + .3, k = smooth(a, a + .4, t); if (k <= 0) return q;
  let p = A.blendPose(q, { ...q, ...TURN_LIVE(t) }, .7 * k, TURNER, true);
  const brace = CUT_TC ? smooth(CUT_TC - 1.0, CUT_TC - .35, t) : 0; if (brace > 0 && turnerPose.shieldBrace) p = A.blendPose(p, { ...p, ...turnerPose.shieldBrace }, .8 * brace, TURNER, true);
  if (CUTTER) { const w = BATTLE.state(TURNER_ID, t), y = turnerYaw(t).yaw, h = BATTLE.horseOf(CUTTER.id, Math.min(t, CUT_TC ?? t)), to = Math.atan2(-(h.x - w.x - TURN_OFF.x), -(h.z - w.z - TURN_OFF.z)), d = Math.atan2(Math.sin(to - y), Math.cos(to - y)); p.headYaw = lerp(q.headYaw ?? 0, clamp(d * .85, -1.0, 1.0), k); }
  return p; }
function drawTurner(t) {
  TURNER.visible = true;
  if (CUT_FALL && t >= CUT_TC) { const q = CUT_FALL(t), { x, z, yaw, ...rest } = q; D0.act(TURNER, { x, z, yaw, phase: 0, stride: 0 }, t, rest); liftOut(TURNER); return; }   // (checks-final: his knee 9 cm under the snow)
  const w = BATTLE.state(TURNER_ID, t), { yaw, body } = turnerYaw(t), k = TURN_STEP ? (t >= TURN_STEP.end ? 1 : 0) : body;   // (the cut's solve runs before the step is laid: there the offset is whole)
  if (TURN_STEP && t >= TURN_STEP.keys[0].t - .15 && t < TURN_STEP.end + .45) { const g = TURN_STEP(t), hy = Math.atan2(Math.sin(yaw - g.yaw), Math.cos(yaw - g.yaw)); D0.act(TURNER, { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase, stride: g.stride, run: g.run }, t, { ...turnerQ(t), headYaw: clamp(hy, -1.1, 1.1) }); return; }   // (his head stays on the rider)
  { const q_ = turnerLiveQ(t); if (q_.elbowL !== undefined) q_.elbowL += .1 * Math.sin(t * 2.4 + .3);   /* (checks-final, check-film-acting: his left elbow held 57-65 degrees for 74 frames: the board re-seated as he breathes) */
  D0.act(TURNER, { x: w.x + TURN_OFF.x * k, z: w.z + TURN_OFF.z * k, yaw, phase: body * Math.PI, stride: .35 * Math.sin(Math.PI * body) }, t, q_); }   // (round 12: alive to the cut)
}
function drawBowled(t) { if (!BOWL) return; const f = BOWL.fig; f.visible = true;
  if (t >= BOWL.tb) { const q = BOWL.fall(t), { x, z, yaw, ...rest } = q; D0.act(f, { x, z, yaw, phase: 0, stride: 0 }, t, rest); liftOut(f); return; }   // (checks-final: 20 cm under the snow where he landed)
  const P_ = BOWL.P.shieldBrace, r = A.resolve(f, { x: BOWL.w.x, z: BOWL.w.z, yaw: BOWL.yaw, y: GY }, A.addPose(P_, { lean: .04 * Math.sin(t * 7.3), headYaw: .1 * Math.sin(t * 4.1 + 1), headPitch: .05 * Math.sin(t * 5.3), elbowL: .08 * Math.sin(t * 6.1) })); D0.act(f, r, t, r.q); }   // (checks-final, check-film-acting: still for 10 frames: he braces, his head on the horse coming)
function closeFights(t) { for (const f of fighters) f.visible = false; duelsAt(t); drawRunners(t); STAND.draw(t); for (const s of STAND.stuck) if (s.mesh) s.mesh.visible = t >= s.from && t < s.to;
  drawMeet(t);
  if (t >= ST.turn && t < ST.rout) drawTurner(t);
  if (BOWL && t >= ST.strikeBowl && t < ST.rout) drawBowled(t);
  if (t >= ST.cavRide && t < ST.cavLens) JOUSTED.draw(t); else JOUSTED.hide();
  RIDERS.draw(t); CHASED.draw(t);
  const arch = t >= ST.archers && t < ST.struck, arch1 = t >= ST.cavGo && t < ST.rdFollow; archerT = t;
  if (CAPTAIN?.act) { if (arch) play(CAPTAIN.fig, { ...CAPTAIN.act(t), ...CAPTAIN.mark }, t); else if (CAPTAIN.act1 && t >= ST.cavGo && t < ST.rdFollow) play(CAPTAIN.fig, { ...CAPTAIN.act1(t), ...CAPTAIN.mark1, ...(t >= ST.volley1 - 1e-6 ? { yaw: EAST } : {}) }, t)   /* (round 14: in 6 he faces where the arrows go, as round 13: its lens stands at his right front; turned to his archers his board was before it, hold h2) */; else CAPTAIN.fig.visible = false; }
  for (const a of ARCHERS) { if (arch || arch1) { a.fig.visible = true; a.seq.at(t, arch1 ? a.body1(t) : a.body(t)); } else a.seq.arrowsAt(t); for (const sh of a.seq.list) if (t >= sh.flight?.hit) { sh.mesh.visible = false; if (sh.streak) sh.streak.visible = false; } } }
// (round 08) the close fights at the scene's time: the pairs in the shot's picture (DUEL_DRAW); the blades' own smears on the pair the lens is on, as the
// sword-fight test draws them (cineSwordFight.createSweep: the surface the edge swept over the last two FILM frames, sampled before the pairs are posed);
// the sword that leaves the cut man's hand (cineActing.dropPath, found once at the build)
let FILM_T = 0;
const SWEEPS = { q: S.createSweep(scene, { color: 0xdfefff }), r: S.createSweep(scene, { color: 0xffe0b0 }) };
const edgeOf = fig => { const w = fig.props.weapon, len = fig.props.tip.position.y; return [w.localToWorld(v(0, len * .22, 0)), w.localToWorld(v(0, len, 0))]; };
const DROP = DU.drops[0], TWIN = new T.Group(); TWIN.name = 'dropped sword'; TWIN.visible = false; scene.add(TWIN);
{ const tw = await createMinecraftSword(TWIN, 'iron_sword', { length: 1.0, depth: .06, hand: 'L', metalness: .26, roughness: .62 }); A.gripAtGuard?.(tw); }
const DROP_PATH = DROP ? (() => { DU.pairs[DROP.duel].scene(DROP.at); DROP.fig.updateMatrixWorld(true); const w = DROP.fig.props.weapon; return A.dropPath({ from: { pos: w.getWorldPosition(v(0, 0, 0)), quat: w.getWorldQuaternion(new T.Quaternion()) }, at: DROP.at, ground: GY, dir: DROP.dir, frames: 8, far: .45 }); })() : null;
// (round 09, Opus M5, Gemini B2: the sword-fight test's own sparks (swordFightFilm.js, physics.debris after createBake): where steel meets steel or the board, a
// burst for 2-4 frames at the point where the blades cross; cloth where a blade reaches a body; chips of wood from a heavy blow on a board. From fixed points
// (the blows' own, put on the field by armyRushBattleDuels.js), so the bake poses nothing. Without them f1b's backhand read as an empty fist at the Qi blade)
const PHYSICS = createBake({ duration: story.duration, from: ST.footMeet });
{ const CLOTH = [0x5a4a3a, 0x6e5a46, 0x3a2e24], SPARK = [0xfff2a8, 0xffca66, 0xffffff], WOOD = [0x6a4424, 0x8a5b32, 0xb8c0cc, 0x4a2e16], isBlade = b => b.kind === 'cut' || b.kind === 'thrust';
  const live = DU.blows.filter(b => isBlade(b) && b.on !== 'air' && b.point && b.at > ST.footMeet && b.at < AFTER_FIGHTS);
  PHYSICS.debris({ ground: () => GY, events: [
    ...live.map((b, i) => { const steel = b.on !== 'body'; return { t: b.at, at: [...b.point], dir: [b.dir?.[0] ?? 1, .5, b.dir?.[2] ?? 0], count: steel ? (b.weight >= 3 ? 22 : 12) : 8, speed: steel ? [2.2, 5.2] : [1.2, 2.6], spread: .8, up: .45, size: [.02, .04], colors: steel ? SPARK : CLOTH, life: .5, seed: 7 + i }; }),
    ...live.filter(b => b.on === 'board' && (b.weight ?? 2) >= 2).map((b, i) => ({ t: b.at, at: [...b.point], dir: [b.dir?.[0] ?? 1, .5, b.dir?.[2] ?? .3], count: 8, speed: [1.5, 3.2], spread: .9, up: .5, size: [.03, .06], colors: WOOD, life: 1.6, seed: 31 + i })),
  ] }); }
function duelsAt(s) {
  const id = DUEL_SHOTS[SHOT_NOW] ? SHOT_NOW : null;
  if (!id) { DU.hide(); SWEEPS.q.hide(); SWEEPS.r.hide(); TWIN.visible = false; return; }
  const p = DU.pairs[DUEL_SHOTS[id][0]], live = DU.blows.filter(b => b.duel === p.D.id && b.kind === 'cut' && s > b.at - 3.5 * F && s < b.at + (b.on === 'body' || b.on === 'air' ? 4.5 : 1.5) * F), got = [];
  for (const k of ['q', 'r']) { const fig = p[k], b = live.find(b => b.by === fig); if (!b) { SWEEPS[k].hide(); continue; } const smp = []; for (let i = 8; i >= 1; i--) { p.scene(WARP(FILM_T - i * F / 4)); fig.updateMatrixWorld(true); smp.push(edgeOf(fig)); } got.push({ k, fig, b, smp }); }
  DU.draw(s, DUEL_DRAW[id]);
  for (const o of got) { o.fig.updateMatrixWorld(true); SWEEPS[o.k].show([...o.smp, edgeOf(o.fig)], { strength: o.b.weight >= 3 ? 1.25 : 1 }); }
  const dp = DROP_PATH && DROP.fig.visible && s >= DROP.at ? DROP_PATH(s) : null; TWIN.visible = !!dp; if (DROP) DROP.fig.props.weapon.visible = !dp; if (dp) { TWIN.position.copy(dp.pos); TWIN.quaternion.copy(dp.quat); }
}
// (the scene at the hitStop's clock: the joust's blow and the cut from the saddle stop it 3 frames and catch up; the lens's own moves and the sound are on the film's)
const directors = { battle: t0 => { FILM_T = t0; POSED.t = NaN; SHOT_NOW = CUT.findLast(s => t0 >= s.at - 1e-6)?.id ?? null; KO_NOW = KEEP.get(SHOT_NOW) ?? EMPTY; DRAWN.foot.length = 0; DRAWN.riders.length = 0; const t = WARP(t0); drawCopies(t); cullAll(); drawArrows(t); drawGround(t); leaders(t); closeFights(t); settle(); faces(t); POSED.t = t0; } };
// (the snow kicked up is a pool of single meshes, up to a hundred drawn in a high wide where a puff is a pixel: check-theater-draws
// put the high wides over 700, so they are not drawn there)
const HIGH_WIDES = new Set(['plan', 'anvilWide', 'round', 'rout', 'ridersAfter']);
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
  for (const b of DU.blows) { E.swish(b.at - .1, { gain: b.weight >= 3 ? .26 : .18, len: .16, pitch: b.weight >= 3 ? .8 : 1.15 }); if (b.on === 'blade') E.swordClash(b.at, { gain: .42, heavy: 1 }); else if (b.on === 'board') { E.shieldHit(b.at, { gain: b.weight >= 3 ? .6 : .45, breaks: false }); if (b.weight >= 3) E.warDrum(b.at, { gain: .4, pitch: .8 }); } else if (b.on === 'body') { E.bodyHit(b.at, { gain: .45 }); E.grunt(b.at + .03, { gain: .14, pitch: .78, vowel: 'a', len: .2 }); } }
  for (const e of DU.events) if (e.kind === 'land') E.bodyFall(e.t, { gain: .5 });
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
// (round 09, Gemini B5: the first frame a figure, a horse or an effect is drawn compiled its shaders there, 110-283 ms (frame 0, the charge, both whips, the rout):
// everything is made visible for one compile at load, then put back)
try { const shown = []; scene.traverse(o => { if (!o.visible) { shown.push(o); o.visible = true; } }); stage.renderer.compile(scene, stage.camera); for (const o of shown) o.visible = false; } catch (e) { console.warn('warm-up compile:', e.message); }
await D0.mount({ shots, directors, reset, light: () => {}, grade: () => 'none', physics: PHYSICS, soundtrack, wavBase64, watch: [] });

// ------------------------------------------------------------------ for the checks
window.pilot.cast = [...leads, ...fighters, ...MOUNTED.map(m => m.rider), ...(CAPTAIN ? [CAPTAIN.fig] : [])];
/** The sword kit's check (cineSwordFight.auditBlows, the user's rules) on the close fights' blows, on the film's own figures. */
window.pilot.checkLooks = (o = {}) => auditLooks({ render: t => window.pilot.renderFrame(t), camera: stage.camera, shots: window.pilot.shotList(), cast: window.pilot.cast, ...o });   // (round 05: check-film-looks on this film: no copy's look changes in view)
window.pilot.checkBlows = (o = {}) => S.auditBlows({ render: t => window.pilot.renderFrame(t), blows: DU.blows, fighters, swords: true, ...o }).map(f => ({ ...f, who: f.who?.name ?? f.who }));
/** film/scripts/check-film-archery.mjs: the three archers' shots (cineArchery.auditArchery), on the film's own figures. */
const shotAudit = [...ARCHERS.map(a => ({ who: a.id, archer: a.archer, shot: a.seq.list.at(-1), target: null, from: ST.archers, until: ST.struck - F })), ...ARCHERS.map(a => ({ who: a.id + ' (the first volley)', archer: a.archer, shot: a.seq.list[0], target: null, from: ST.cavGo, until: ST.rdFollow - F })), { who: 'the horse-archer (the shot from the saddle)', archer: CHASED.archer, shot: CHASED.seq.list[0], target: null, from: ST.driven, until: ST.chaseDown - F }];   // (round 04: the shot from the saddle too)
window.pilot.checkArcheryForm = (o = {}) => AR.auditArchery({ render: t => window.pilot.renderFrame(t), shots: shotAudit, ranks: [], fps: FPS, ...o });
window.pilot.checkArchery = async () => shotAudit.map(S_ => ({ label: S_.who, release: S_.shot.release, flight: S_.shot.flight.time, distance: S_.shot.flight.from.distanceTo(S_.shot.flight.to), problems: [] }));
window.pilot.cutReport = () => DU.blows.filter(b => b.on !== 'air').map(b => ({ name: b.name, at: +b.at.toFixed(3), on: b.on, ...S.measureCut({ render: t => window.pilot.renderFrame(t), at: b.at, by: b.by, to: b.to, on: b.on }) }));
window.pilot.crowd = () => crowdFigures();
window.pilot.compact = Object.assign(compactPilot(), { cast: compacted });
window.pilot.THREE = T; window.pilot.debug = { stage, cast: [...leads, ...fighters, JH.q, JH.r, ...MOUNTED.map(m => m.rider)], horses: [JH.q, JH.r, ...MOUNTED.map(m => m.horse)], rig, battle: BATTLE, battleMs, ride: RIDE, templates: TPL, cull: CULL, set: { far: FAR, near: NEAR, land: LAND, lensSpots: LENS_SPOTS.length }, fights: DU, fighters: DUEL_FIGS };
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration }));
window.pilot.faceScript = script;
window.pilot.fps = FPS; window.pilot.times = { ...PT, ...ST };
window.pilot.lookProbe = createLookProbe({ stage, rig, cast: leads, render: t => window.pilot.renderFrame(t) });
/** The battle's blows the lens is close to (the close fights) and the riders' meeting, for the camera's check and the grips check. */
// (checks-final: each blow says what met it, as fightTier reads it: a blade or a board 'block', the air 'dodge', a body 'hit'; the finisher says so; and the window
// is a sword fight seen close, cut at FIGHT_PACE (CAMERA_SHOTS.md, the note of 2026-11-27), which check-film-camera reads from pace: 'fight')
window.pilot.impacts = () => DU.blows.map(b => ({ t: b.at, weight: b.weight ?? 2, by: b.by.name, to: b.to?.name, at: b.point, dir: [1, 0, 0], on: b.on, res: b.on === 'body' ? 'hit' : b.on === 'air' ? 'dodge' : 'block', ...(b.finisher ? { finisher: true } : {}), felt: b.on !== 'air' }));
window.pilot.combat = () => [{ name: 'the close fights', from: ST.mass, to: AFTER_FIGHTS, holds: [], pace: 'fight' }];
// (2026-12-16, the skill tests' own contacts: a cut laid across a board, the bash and the kick are on the man or his board, meant: his fist at the board,
//  the board and the sole on him (the scout's INTO reads them so); the sword-fight test's own blows, played on the field by the duels)
window.pilot.solidsAllow = DU.blows.filter(b => b.to && (b.on === 'board' || (b.on === 'body' && (b.kind === 'bash' || b.kind === 'kick')))).map(b => ({ a: b.by.name, b: b.to.name, from: b.at - (b.on === 'board' ? .25 : b.kind === 'kick' ? .1 : .05), to: b.at + (b.on === 'board' ? .25 : .2), why: `${b.name}: ${b.on === 'board' ? 'the cut laid across his board' : 'a body blow, the board or the sole on him'}` }));
// (round 04: act VI's closing6 films the champion from behind on purpose, and a man bowled over leaves the frame: declared, as the camera check asks)
const BACK = new Set(['cavMeet', 'ridersAfter', 'chaseDown']);   /* (checks-final, check-film-camera: the shot man lies face down in the snow (HORSE S8 down4): his face is to the ground on purpose) */   // (round 13: 'strikeBowl' and 'driven' are before their subjects now)   // (lenses behind their subject on purpose; 'driven' is behind the horse-archers' flank, looking where they ride: check-film-camera on hold b2)
const camPlan = Object.fromEntries(shots.map(s => { const id = shotsRaw.find(r => r.name === s.name)?.id; return [s.name, { kind: 'free', subject: (SUBJECT[id] ?? [null])[0], ...(BACK.has(id) ? { back: true } : {}) }]; }));
window.pilot.checkCamera = (o = {}) => auditCamera({ render: t => window.pilot.renderFrame(t), camera: stage.camera, shots: window.pilot.shotList(), plan: camPlan, cast: [...leads, ...fighters], fps: FPS, ...o });
/** film/scripts/check-film-acting.mjs: every blow of the close fights and both leaders' orders, as declared actions (cineActing.auditActing). */
// (checks-final, check-film-acting: 'no-wind' on blows of pairs no shot draws at that moment (D1, D4 behind D2's shots: posed only from the frame they are drawn) and on
// Haldor's order to charge, given while he is not drawn (from the champion's ride to the last shot): an action is declared where the film shows it)
const shownBlow = b => { const sh = CUT.findLast(c => b.at >= c.at - 1e-6)?.id; return !!DUEL_DRAW[sh]?.has(b.duel); };
const ACTIONS = [...DU.blows.filter(b => b.on !== 'air' && (b.kind === 'cut' || b.kind === 'thrust') && shownBlow(b)).map(b => ({ who: b.by, tip: b.by.props.tip, at: b.at, name: b.name, ...(b.stopped ? { reach: false } : {}), swing: true })),
  ...[[haldor, PT.haldorOrder, 'Haldor: the order to the riders'], [chief, PT.chiefOrder, 'the chief: his order'], [haldor, PT.charge - .25, 'Haldor: the order to charge']].filter(([who, at]) => who !== haldor || !(at >= ST.cavRide && at < END_SHOT)).map(([who, at, name]) => ({ who, tip: who.props.tip, at, name }))];
window.pilot.checkActing = (o = {}) => A.auditActing({ render: t => window.pilot.renderFrame(t), camera: stage.camera, duration: story.duration, fps: story.fps, cast: [...leads, ...fighters], groups: [], cuts: CUT.map(c => c.at), actions: ACTIONS, landings: [], ...o });
window.pilot.actingReport = () => ACTIONS.map(a => { const P = []; for (let i = -30; i <= 30; i++) { window.pilot.renderFrame(a.at + i * F); a.who.updateMatrixWorld(true); P.push(a.tip.getWorldPosition(new T.Vector3())); } const s_ = A.strikeProfile(P, 30); return { name: a.name, who: a.who.name, at: +a.at.toFixed(3), strike: s_.strike, wind: s_.wind, holdFrames: s_.holdFrames }; });
/** film/scripts/check-film-horses.mjs: every full mount (round 04: the champions, the riders the lens comes close to in each cavalry shot, the horse-archer
 *  and the man he shoots), as cineRide.auditRide reads them; the copies are not full mounts (the study checks their speeds against the gallop band). */
window.pilot.checkRiding = (o = {}) => R.auditRide({ render: t => window.pilot.renderFrame(t), mounts: [{ name: 'the joust: the Qi rider', horse: JH.q, rider: JQ, from: ST.cavMeet, to: ST.cavLens - F, hands: 'left', clock: WARP }, { name: 'the joust: the raider', horse: JH.r, rider: JR, riderUntil: JOUST.t, from: ST.cavMeet, to: ST.cavLens - F, hands: 'none', busy: () => ({ L: true, R: true }), clock: WARP },
  ...RIDERS.audit().map(m => ({ ...m, clock: WARP, ...(m.rider === CUTTER?.rider ? { busy: () => ({ L: false, R: true }) } : {}) })), ...CHASED.audit.mounts], troops: [], fallen: [{ name: 'the joust: the raider', fig: JR, from: JOUST.t, until: ST.cavLens - F }, ...CHASED.audit.fallen], groundAt, fps: FPS, from: ST.cavRide, to: ST.rout - F, ...o });
/** film/scripts/check-film-story.mjs: the test has no spoken lines (the user: no conversation); its captions say what to look at. */
window.pilot.checkStory = o => claimChecker({ claims: {}, lines: story.lines, render: window.pilot.renderFrame, ...o });
// (checks-final: check-film-story --still crashed, the page had no stillness probe: cineStory.stillness over the film's lines, as the series' films and the other skill tests give it)
window.pilot.stillness = (o = {}) => stillness({ lines: story.lines ?? [], render: t => window.pilot.renderFrame(t), cast: [...leads, ...fighters], camera: stage.camera, ...o });
// (checks-final: the acting faces declared to check-film-faces, FACIAL_ACTING.md section 8: the faceScript's faces, judged against their beats)
const PIXEL_ = new Uint8Array(4), sample_ = (x, y) => { const gl = stage.renderer.getContext(); gl.readPixels(Math.round((x * .5 + .5) * (gl.drawingBufferWidth - 1)), Math.round((y * .5 + .5) * (gl.drawingBufferHeight - 1)), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, PIXEL_); return [PIXEL_[0], PIXEL_[1], PIXEL_[2]]; };
window.pilot.faceReport = (o = {}) => auditFaces({ script, renderFrame: t => window.pilot.renderFrame(t), camera: stage.camera, duration: story.duration, fps: FPS, shotAt: t => CUT.findLast(s => t >= s.at)?.at, sample: sample_, ...o });
/** The army battle's own check (cineArmyBattle.auditArmy) on the battle as played, the foot's clash declared from the first contact to the rout. */
window.pilot.checkArmy = (o = {}) => { const fc = AB.firstContact(BATTLE, 'qiInf2', 'rdInf2'); return AB.auditArmy(BATTLE, { clashes: QI_INF.map((a, k) => ({ a, b: RD_INF[k], from: (fc?.t ?? PT.anvilLocks) + 2, to: PT.rout })), step: 2, ...o }); };
window.pilot.battleReport = () => { const fc = AB.firstContact(BATTLE, 'qiInf2', 'rdInf2'), cc = AB.firstContact(BATTLE, 'qiCav1', 'rdCav'); return { ms: battleMs, men: BATTLE.N, pairs: BATTLE.pairs.length, blows: BATTLE.blows.length, downs: { qi: BATTLE.downs.filter(d => d.side === 'qi').length, rd: BATTLE.downs.filter(d => d.side === 'rd').length }, footContact: fc?.t, ridersContact: cc?.t, arrows: BATTLE.arrows.length, inBody: BATTLE.arrows.filter(a => a.into === 'body').length, joust: { at: JOUSTED.blow.at, depth: JOUSTED.blow.depth, along: JOUSTED.blow.along, moved: JOUSTED.blow.moved, lane: +JOUSTED.lane.toFixed(2), land: +JOUSTED.fall.land.toFixed(2) }, archers: ARCHER_IDS, fights: DU.blows.map(b => ({ name: b.duel + ' ' + b.name, at: +b.at.toFixed(3), on: b.on, along: b.along, depth: b.depth })) }; };
/** (builder round 04) what was solved and picked, for the delivery */
window.__round04 = { rear: REAR && { id: REAR.id, k: REAR.k }, duck: DUCK && { t: DUCK.t, q: DUCK.q, r: DUCK.r }, captain: CAPTAIN && { order: CAPTAIN.order, mark: CAPTAIN.mark, clear: CAPTAIN.clear }, riders: RIDERS.assigned.map(a => [a.id, a.side + a.k, +a.from.toFixed(2), +a.to.toFixed(2)]), chase: { release: +CHASED.release.toFixed(3), hit: CHASED.hit, speed: +CHASED.speed.toFixed(1), land: +CHASED.fall.land.toFixed(2), spot: CHASED.spot.map(x => +x.toFixed(2)) }, strike: { cut: STRIKE.cut && { by: CUTTER?.id, to: TURNER_ID, t: CUT_TC, off: [+TURN_OFF.x.toFixed(2), +TURN_OFF.z.toFixed(2)], contact: CUT_DEPTH }, bowl: BOWL && { by: BOWL.by, to: BOWLED_ID, t: BOWL.tb } }, warp: WARP.stops, joust: { t: JOUSTED.tc, depth: JOUSTED.blow.depth, along: JOUSTED.blow.along } };
window.pilot.frameCost = t => { const info = stage.renderer.info, auto = info.autoReset; info.autoReset = false; info.reset(); window.pilot.renderFrame(t); const r = { t, calls: info.render.calls, triangles: info.render.triangles }; info.autoReset = auto; return r; };
/** (round 06) The builder's count (CAMERA_SHOTS 21, "Check it"): for each shot, the frame with the most people a viewer can read (cineCrowdShots.readableOf:
 *  full figures and copies as drawn), and the softest of its few (the blur of his head by the shot's lens, px of 1080, and its share of his head's width). */
window.pilot.focusReport = ({ step = 3, from = 0, to = Infinity } = {}) => CUT.map((s, i) => { const end = CUT[i + 1]?.at ?? CUT.end; if (end <= from || s.at >= to) return null; const o = FEW[s.id]; let most = { all: -1 }, softest = null, softMin = Infinity;   // (round 07: softMin, the fewest soft copies in view on any frame: an empty stage is a close battle shot with few)
  for (let t = s.at + F / 2; t < end - 1e-6; t += step * F) { window.pilot.renderFrame(t); directors.battle(t); const c = { ...poseOf(stage.camera), lens: CAMS[s.id](t)?.lens }, figs = [...leads, ...fighters, ...MOUNTED.map(m => m.rider), ...(CAPTAIN ? [CAPTAIN.fig] : [])].filter(f => f.visible);
    const r = focusOf(c, { figures: figs, copies: [...DRAWN.foot, ...DRAWN.riders.map(f => ({ ...f, up: 1.62 }))], few: o && !BIG.has(s.id) ? (posedOf(s.id)(t) ?? o.heads(t)).filter(p => { const q = toScreen(c, p, 16 / 9, camAxes(c)); return q.z > 1.6 && Math.abs(q.x) < 1.05 && Math.abs(q.y) < 1.05; }).map((p, k) => ({ name: 'few ' + k, at: p })) : [] });   // (round 11: the posed figures' own heads, not the marks the lens was solved on)
    if (r.all > most.all) most = { t: +t.toFixed(3), ...r }; softMin = Math.min(softMin, r.soft ?? 0); for (const q of r.few) if (!softest || q.share > softest.share) softest = { t: +t.toFixed(3), ...q }; }
  return { id: s.id, name: s.name, at: +s.at.toFixed(2), big: BIG.has(s.id), kept: KEEP.get(s.id)?.size ?? 0, lens: CAMS[s.id](s.at + .3)?.lens ?? null, most: { t: most.t, all: most.all, figures: most.figures, copies: most.copies, soft: most.soft }, softMin, softest }; }).filter(Boolean);
window.pilot.keepMs = keepMs; window.pilot.blinkSeeds = { seeds: BLINK_SEEDS, left: blinkBad };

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
