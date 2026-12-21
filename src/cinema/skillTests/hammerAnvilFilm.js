// The Hammer and Anvil (冲阵): the army-rush-battle skill test built from its annotated story
// (film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md, 2026-12-01: 54.0 s, 46 shots; the story is STORY.md beside it).
// Forked from armyRushBattleFilm.js (which is left as it stands): the battle engine, the copies, the set, the close fights,
// the champions' pass and the chase are that film's, re-timed; the plan's `restage` and `new` shots are set pieces written
// here, each from the skill-test scene the plan names:
//   - every close shot is a set piece: its few are full cast figures on the plan's marks (hammerAnvilShots.js BANDS: R5,
//     "the five on one band", the lens on their south side with the sun behind it), acting what the plan scripts; the
//     engine (cineArmyBattle, hammerAnvilPlan.js) gives the soft band behind them, the big views, the arrows in the sky,
//     the dead and the trodden snow;
//   - Haldor is mounted through the whole film (a white horse of 1.65), with four guards; the chief has four of his men;
//   - a volley is drawn in three legs, each a real arc (out of the bow by the archery kit, in the sky by the engine,
//     onto the boards by this file: INVENTIONS-hammer-anvil.md);
//   - the horses' pass is a set piece of its own (hammerAnvilClash.js); the faces are data (hammerAnvilFaces.js).
// One scene clock WARP(t) (hit-stops, the one slow motion); the lens, the cut, the captions, the look and the sound keep
// film time. The light is `natural` on every shot: a low winter sun 12 degrees east of due south, 22 degrees up.
//   ?plan        the battle from above (a map of every unit's route): the page draws it instead of the film
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { HAMMER_ANVIL_STORY as story, T as ST, FPS, CUT, endOf, shotOf, BIG_VIEWS } from './hammerAnvilStory.js';
import { FIELD, PT, QI_INF, RD_INF, QI_ARCH, QI_CAV } from './hammerAnvilPlan.js';
import { createCams, CM, EAST, WEST, HALDOR_KEYS, haldorAt, turnerOf, ridersAt, strikeBlows, rearOf, MEASURE, routOf, BANDS, bandMarks as bandMarksOf, bandCam, lensAt, markOf, yawOf, D2R, playBattle, CHARGE_LEAD } from './hammerAnvilShots.js';
import { settleFallen, lainPose } from './groundFallen.js';
// (2026-12-16, the skill tests' own contacts, the scout's INTO: on the bands' marks 1.2-1.25 m apart a board, a sword, a bow or a fist went 7-18 cm into the
//  next man (a man's reach, blade and board clear the next man by 0.1 m: film/README.md guideline 2). The film stands its few on these marks instead: each
//  neighbour that met set out by what met and 0.1 m more, the band's middle man where he was, its lens and its beats as they were (hammerAnvilShots.js BANDS,
//  which the build trials' recipes also read, is left as it is). [s, d] as in BANDS; a name not given keeps its mark. Second pass, the same day: a band whose
//  marks run aslant to its men's facing gains only half of a step across as room at the side, so the bands still met were set out again by the side room
//  each pair measured (its men's places probed, hammer-anvil/mid in the sweep's folder))
const SPACED_MARKS = {
  order: { QF1: [-3.13, -.2], QF2: [-1.5, .25], QF3: [1.55, -.25], QF4: [3.24, .15] },
  chief: { RF1: [-3.29, .2], RF2: [-1.5, -.15], RF3: [1.84, .1], RF4: [3.6, -.1] },
  stepOff: { QF5: [-3.6, 0], QF6: [-1.8, .2], QF8: [1.8, .15], QF9: [3.9, -.1] },
  anvilMarch: { QF5: [-3.3, .1], QF6: [-1.65, -.1], QF8: [1.45, -.15], QF9: [2.85, 0] },
  archersReady: { AR3: [1.35, -.05], AR4: [2.85, .1] },
  archersOrder: { AR4: [2.85, -.05] },
  volleyLands: { RF9: [-3.2, .1], RF8: [-1.9, -.1] },
  volley2Lands: { RF10: [-2.7, .1], RF11: [-1.45, -.1], RF13: [1.5, -.15], RF14: [2.75, .1] },
  turner: { RF4: [-3.75, 0], RF1: [-2.15, .1], RF2: [1.75, .1], RF3: [3.3, -.05] },
  haldorEnd: { QF3: [1.5, .15], QF4: [3.25, -.1] },
};
const SPACED = new Map(Object.entries(SPACED_MARKS).map(([k, m]) => [BANDS[k], { ...BANDS[k], marks: { ...BANDS[k].marks, ...m } }]));
const bandMarks = (band, k) => bandMarksOf(SPACED.get(band) ?? band, k);
import { DUELS, DUEL_SHOTS, DUEL_WHIPS, createDuels, duelHidden, actLive } from './hammerAnvilDuels.js';
import { createBake } from '../cineBake.js';
import { JOUST, joustHidden, createJoust, cutPoses, cutAt } from './hammerAnvilJoust.js';
import { createRiders } from './hammerAnvilRiders.js';
import { CHASE, chaseHidden, createChase } from './hammerAnvilChase.js';
import { CLASH, createClash } from './hammerAnvilClash.js';
import * as S from '../cineSwordFight.js';
import * as AR from '../cineArchery.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from '../claudeStage.js';
import { createDirector } from '../claudeDirector.js';
import * as IF from '../ironFigure.js';
import { CAST_KIT, FACE_STYLE, shield as castShield, bow as castBow, villagerFace } from '../brokenCastGemini4.js';
import { haldor as haldorFig, mountainRaider } from '../brokenCastEp2.js';
import { createMinecraftSword, createMinecraftShield } from '../minecraftWeapons.js';
import { watchLayers } from '../../outfitLayers.js';
import { createLookRig, createLookProbe } from '../cineLook.js';
import { replacePaintedFace, faceScript } from '../cineFaceAct.js';
import { faceBeats, OPENING } from './hammerAnvilFaces.js';
import * as SF from '../cineFigureSurface.js';
import { createEpicSound } from '../epicSound.js';
import { wavBase64 } from '../claudeSound.js';
import { EXPRESSIONS } from '../claudeFace.js';
import { createModelArmy, crowdFigures, auditLooks } from '../cineArmy.js';
import { modelCrowd } from '../cineCrowd.js';
import { compactCast, compactPilot } from '../cineCompact.js';
import { auditCamera, hitStop, impactCam } from '../cineCamera.js';
import { claimChecker } from '../cineStory.js';
import { whipIn, whipSmear, pushIn, truck, travelCam, frameFor, timeRamp, smearOf, poseOf, fightWhip, camAxes, toScreen } from '../cineShots.js';
import * as A from '../cineActing.js';
import * as R from '../cineRide.js';
import * as AB from '../cineArmyBattle.js';
import { route } from '../cineGait.js';
import * as SET from './hammerAnvilSet.js';
import * as CS from '../cineCrowdShots.js';
import { fewLensOf, keepOut, focusOf } from './hammerAnvilFocus.js';
const { person, SKIN } = CAST_KIT;
const PI = Math.PI, F = 1 / FPS, v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const PARAMS = new URLSearchParams(location.search);

const frameAt = t => Math.round(t * FPS) / FPS;
/** A set piece that fails names its shot and the film goes on without it (the delivery lists every such line of the console). */
const PIECE_ERRORS = []; window.__pieceErrors = PIECE_ERRORS;
const piece = (id, make) => { try { return make(); } catch (e) { PIECE_ERRORS.push(`${id}: ${e.message}`); console.error(`set piece ${id}:`, e); return null; } };

// ------------------------------------------------------------------ the battle, played once (the plan's 2.3)
const t0Battle = performance.now();
// the copies a full figure stands in for (each from the first frame of its shot to the last; to the end when the figure dies in it): more are pushed below, as the set pieces are made
const HIDDEN = [...duelHidden(), ...joustHidden(ST.champOut, ST.hammerCharge), ...chaseHidden(ST.raiderBreak, ST.archersOrder)];
const BATTLE = playBattle(HIDDEN);
const hide = (ids, from, to = 99) => { for (const id of ids) HIDDEN.push({ id, from, to }); };
// The four archers the lens is close to and their captain (ARCHERY S3): AR1 (kneels), AR2, AR3 (kneels), AR4 stand in for the south end of the right archer block's two rows.
const ARCHER_IDS = ['qiArch2:6', 'qiArch2:14', 'qiArch2:7', 'qiArch2:15'], ARCH_KNEEL = [true, false, true, false];
const firstArrow = id => BATTLE.arrows.find(a => a.by === id && a.t0 > PT.order1 && a.t0 < PT.order1 + 2), closeArrow = id => BATTLE.arrows.find(a => a.by === id && a.t0 > PT.order2 && a.t0 < PT.order2 + 2);
const FIRST_OF = new Map(ARCHER_IDS.map(id => [id, firstArrow(id)])), CLOSE_OF = new Map(ARCHER_IDS.map(id => [id, closeArrow(id)]));
// (each archer's release is the kit's rankOrder's, 0.2-0.5 s after the captain's order, each on his own frame; nothing is fitted afterwards. The plan's order of who looses:
// S07 AR2, AR3, AR1, AR4; S24 AR3, AR1, AR4, AR2. The engine's arrow for each of the four is moved to his release, so the sky's arrows leave when the bows do)
const ORDER1 = PT.order1, ORDER2 = PT.order2;
const RANK1 = AR.rankOrder(4, { order: ORDER1, react: [.2, .5], since: ST.archersReady, seed: 11 }), RANK2 = AR.rankOrder(4, { order: ORDER2, react: [.2, .5], since: 27.2, seed: 9 });
const slotsFor = (RK, order) => { const sorted = [...RK].sort((p, q) => p.release - q.release), out = []; order.forEach((k, n) => { out[k] = sorted[n]; }); return out; };
const SLOT1 = slotsFor(RANK1, [1, 2, 0, 3]), SLOT2 = slotsFor(RANK2, [2, 0, 3, 1]);
for (const [OF, SL] of [[FIRST_OF, SLOT1], [CLOSE_OF, SLOT2]]) ARCHER_IDS.forEach((id, k) => { const a = OF.get(id); if (!a) return; const d = SL[k].release - a.t0; a.t0 += d; a.hitAt += d; });
// (S06 through S07 and S24: the rank's four south files are left out, so the nearest copy is 9 m behind the band)
const ARCH_FILES = ['qiArch2:4', 'qiArch2:5', 'qiArch2:6', 'qiArch2:7', 'qiArch2:12', 'qiArch2:13', 'qiArch2:14', 'qiArch2:15'];
hide(ARCH_FILES, ST.archersReady, ST.anvilMarch); hide(ARCH_FILES, ST.archersOrder, ST.volley2Lands);
// IV: the cut from the saddle and the man bowled over, from the battle's own blows (hammerAnvilShots.strikeBlows; the plan's 5.2)
const STRIKE = strikeBlows(BATTLE), TURNER_ID = turnerOf(BATTLE), BOWLED_ID = STRIKE.bowl ? BATTLE.men[STRIKE.bowl.to].id : null, RIDERS_AT = ridersAt(BATTLE);
const battleMs = Math.round(performance.now() - t0Battle);
// ------------------------------------------------------------------ set: open snow at dawn, spruce at the edges, white hills to the north
const GY = 3;
const stage = await createStage({ seed: 4417, chunks: 6, cine: true });
const { scene, put, fill } = stage;
const groundAt = () => GY;
const [X0, X1] = FIELD.x, [Z0, Z1] = FIELD.z;
// The place (hammerAnvilSet.js): the near land (relief, boulders, stands of spruce) is laid in blocks once the lenses
// are known (below, after createCams: nothing stands where a man, a horse or a lens goes); here the far land, the far
// spruce, the mountains and Yan's keep, the trodden snow and the falling snow. The stage's own ranges and clouds are not
// used (a pale blocky wall, and some 670 meshes); its ground plane under everything is snow.
Object.assign(stage, addSkyAndHorizon(stage, []), { groundAt });
stage.clouds.visible = false; stage.groundPlane.material.color.set(0xe9ecf2);
const FAR = SET.buildFarLand(stage, { GY });
const TRODDEN = SET.createTrodden(scene, BATTLE, { GY, end: PT.end }), SNOWFALL = SET.createSnowfall(scene);
// the two hosts' standards, behind their lines (laid with the near land)
function standard(x, z, c, h = 8) { for (let y = GY; y < GY + h; y++) put(x, y, z, B.SPRUCE_LOG); for (let y = GY + h - 3; y < GY + h; y++) { put(x + 1, y, z, c); put(x + 2, y, z, c); } }
// The scene's light (the plan's D1 and 2.2): a clear winter day, the sun low, 12 degrees east of due south and 22 degrees up. Qi faces east and the raiders west: a sun square to
// the line of attack lights both from the side, and every close lens stands on the south side of its subjects with the sun behind it. `natural` on every shot (the preset for a
// low sun, 'dusk', with the sun put where this scene has it); no named look, no edge, no light the scene does not have.
const SUN = { dir: [.19, .38, .90], color: '#ffd0a8', intensity: 2.7 };
const BASE = { sun: SUN.dir, sunColor: 0xffd0a8, sunI: 2.7, hemiSky: 0xb8c8f0, hemiGround: 0xc8c4c8, hemiI: 1.25, top: 0x6a7ec8, horizon: 0xf2c8c0, glow: 0xffd8b8, fog: 0xe8d8e0, exposure: .95, hills: 0xd8dee8, focus: [0, 3, 0] };
applyLook(stage, BASE);
const rig = createLookRig(stage, { default: 'natural' });
// (a long lens over 12-50 m of open air: the look's haze and lit air pushed back, as the current film; the two lenses of the horse test that look east past a rider take `expose`)
const FAR_AIR = { haze: { start: 3.5, reach: 180 }, air: { strength: .06 } };
const LOOK_EXTRA = { champsClose: { ...FAR_AIR, expose: true }, champFace: FAR_AIR, champPass: { expose: true }, raiderBreak: { haze: { start: 4, reach: 160 }, air: { strength: .08 } }, chaseDraw: { haze: { start: 4, reach: 160 }, air: { strength: .06 } }, archersReady: { haze: { start: 3.5, reach: 150 }, air: { strength: .06 } }, archersOrder: { haze: { start: 3.5, reach: 150 }, air: { strength: .06 } }, circle: { expose: true } };
// (a face under a pelt hood, an archer's hood or a raised board is exposed to be read)
const HOODED = new Set(['haldorFace', 'order', 'haldorEnd', 'f1a', 'f1b', 'f2a', 'f2b', 'f2c', 'f2d', 'f2e', 'f3a', 'f3b', 'f3c', 'footMeet', 'chief', 'archersReady', 'firstVolley', 'volleyLands', 'peek', 'champFace', 'archersOrder', 'volley2Lands', 'turner', 'saddleCut', 'bowl', 'pullUp', 'lastOfRout', 'chaseHit']);
const LOOK = (subject, id) => ({ name: 'natural', time: 'dusk', sun: SUN, subject, ...(BIG_VIEWS.includes(id) || id === 'volleySky' ? {} : { side: 'face' }), ...(HOODED.has(id) ? { expose: true } : {}), ...(LOOK_EXTRA[id] ?? {}) });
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
// ------------------------------------------------------------------ the cast (the plan's 2.4): every figure a lens can read is a full cast figure with the acting face
// Haldor's white horse of 1.65 (the commander's horse: he is on it at frame 0 and never off it)
const HALDOR_H = R.createRideHorse({ name: "Haldor's horse", size: 1.65, coat: 'white', marking: 0 }); HALDOR_H.visible = false; scene.add(HALDOR_H);
const footGrip = f => { if (f.props.weapon) A.gripAtGuard?.(f.props.weapon); IF.wristFists?.(f); return f; };   // (a sword held under its guard in a fist that turns: every figure on foot who is not one of the close fights' solved pairs)
// QF1-QF4, Haldor's guards (S03, S46); QF5-QF9, the anvil's five (S05, S08)
const QF = [null]; for (let k = 1; k <= 9; k++) { const f = await qiSoldier(`QF${k}`, { template: false, acting: true, seed: k <= 4 ? 69 + k : 45 + k }); f.props.shield ??= createMinecraftShield(f.handL, { width: .6, height: .9, gripGap: .125 }); QF.push(footGrip(f)); }
// RF1-RF4 the chief's four (S04) and the rear rank beside the man who turns (S39, S41); RF5-RF9 under the first volley (S10, S11; RF6 and RF7 again in S42, S43);
// RF10-RF14 under the second (S25; RF10, RF11, RF13 are the rout's three, S45)
const RF = [null]; for (let k = 1; k <= 14; k++) RF.push(footGrip(await raider(`RF${k}`, { template: false, seed: 30 + k })));
// the ten men of the close fights (S27 to S38): as the sword-fight test's two (a Qi man, sword right and board left; a raider, sword in the LEFT hand and no board)
const DUEL_FIGS = {}; for (const [k, D] of DUELS.entries()) { const q = await qiSoldier(`${D.id}q`, { template: false, seed: k, acting: true }), r = await raider(`${D.id}r`, { template: false, seed: 20 + k, left: true }); q.props.shield ??= createMinecraftShield(q.handL, { width: .6, height: .9, gripGap: .125 }); for (const f of [q, r]) { A.gripAtGuard?.(f.props.weapon); IF.wristFists?.(f); } for (const pc of [q.props.shield, r.props.weapon]) pc?.traverse(o => { o.userData.compact = false; }); DUEL_FIGS[D.id] = { q, r }; }
// AR1-AR4, the four archers (their hoods trimmed back from the face), and CAP, their captain
function trimArcherHood(f) { let n = 0; f.props.hood?.traverse(o => { if (!o.isMesh) return; if (/hood edge/.test(o.name) && Math.abs(o.position.x) > .05) { o.position.z += .06; n++; } else if (/hood brow/.test(o.name)) { o.position.z += .03; o.scale.y = .7; n++; } }); f.userData.hoodTrim = n; if (!n) console.error(`trimArcherHood: no hood edges on ${f.name}`); }
const archerFigs = []; for (let k = 0; k < 4; k++) { const f = await qiSoldier(`AR${k + 1}`, { bow: true, template: false, seed: k, acting: true }); f.props.bow?.removeFromParent(); f.props.bow = null; trimArcherHood(f); archerFigs.push(f); }
const CAP = footGrip(await qiSoldier('CAP', { template: false, seed: 41, acting: true })); CAP.props.shield?.removeFromParent(); CAP.props.shield = null;   // (a sword only: the plan's 2.4)
// QC and RC, the champions (the raider's board is the game's shield in his fist)
const JQ = await qiSoldier('QC', { rider: true, template: false, seed: 61, acting: true }), JR = await raider('RC', { rider: true, template: false, seed: 2 });
JR.props.shield = createMinecraftShield(JR.handL, { width: .6, height: .9, gripGap: .125 }); JR.props.shield.userData.face = .185;
// The horses (the plan's 2.5, the one table): Qi's 1.42 in gray, chestnut, creamy, chestnut (no white: white is Haldor's); the raiders' mountain horses 1.22 in chestnut,
// brown, dark brown, chestnut (never dark near a lens). A full mount wears the coat of the copy it stands in for, so a horse does not change colour on a cut.
const RIDER_UNITS = { qiRiders: [...QI_CAV, 'qiChamp', 'qiChase'], rdRiders: ['rdCav', 'rdChamp'] };
const HORSES = { qiRiders: { size: 1.42, coats: ['gray', 'chestnut', 'creamy', 'chestnut'] }, rdRiders: { size: 1.22, coats: ['chestnut', 'brown', 'darkbrown', 'chestnut'] } };
const COAT_IX = new Map([['qiCav2:0', 0], ['qiCav2:1', 1], ['qiCav2:2', 2], ['qiCav2:3', 3], ['qiCav2:4', 0], ['qiChamp:0', 0], ['qiChase:0', 0], ['qiChase:1', 2], ['qiChase:2', 1], ['rdChamp:0', 0], [CHASE.victim, 0], [CLASH.a.to, 0], [CLASH.b.by, 3]]);   // (QC gray; HA2 gray, HA1 creamy, HA3 chestnut; RC, RV and the pass's two raiders chestnut)
const COAT_OF = new Map(), COAT_K = new Map(); for (const side of ['qiRiders', 'rdRiders']) BATTLE.men.filter(m => RIDER_UNITS[side].includes(m.unit)).forEach((m, k) => { const ci = COAT_IX.get(m.id) ?? k % HORSES[side].coats.length; COAT_K.set(m.id, ci); COAT_OF.set(m.id, { coat: HORSES[side].coats[ci], marking: ci % 2 }); });
const looksOf = id => COAT_OF.get(id) ?? {};
const JH = { q: R.createRideHorse({ name: "QC's horse", size: 1.42, ...looksOf(JOUST.q) }), r: R.createRideHorse({ name: "RC's horse", size: 1.22, ...looksOf(JOUST.r) }) };
for (const h of Object.values(JH)) { h.visible = false; scene.add(h); }
// TURNER, the man who turns and is cut down (S39, S41); BW, the man bowled over (S42)
const TURNER = footGrip(await raider('TURNER', { template: false, seed: 5 })), BW = footGrip(await raider('BW', { template: false, seed: 7 }));
const BAND_FIGS = [...QF.slice(1), ...RF.slice(1), CAP, TURNER, BW];
const fighters = [...Object.values(DUEL_FIGS).flatMap(o => [o.q, o.r]), ...BAND_FIGS, ...archerFigs, JQ, JR];
for (const f of fighters) { f.visible = false; scene.add(f); }
const TPL = { qiFoot: await qiSoldier('qi soldier'), qiArcher: await qiSoldier('qi archer', { bow: true }), qiRider: await qiSoldier('qi rider', { rider: true }), qiRiderDown: await qiSoldier('qi rider', { rider: true }), rdFoot: await raider('raider'), rdRider: await raider('raider rider', { rider: true }), rdRiderDown: await raider('raider rider', { rider: true }) };
// (no board's rim and no helmet's crown burns white under the low sun: every metal of the film's figures at most 0.3 metal and 0.58 rough, before the copies are made from them)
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
// the riders the lens comes close to are full mounts (hammerAnvilRiders.js): QR1-QR5 of the hammer and RR1-RR3 of the raider horse, dressed as the copies are, each on the
// game's horse of his army's size, standing in for whichever copy a shot sees largest (its copy left out meanwhile)
const POOLS = { qi: [], rd: [] };
for (let k = 0; k < 5; k++) { const coat = HORSES.qiRiders.coats[k % 4]; POOLS.qi.push({ rider: await qiSoldier(`QR${k + 1}`, { rider: true, template: false, seed: 20 + k, acting: true }), horse: R.createRideHorse({ name: `QR${k + 1}'s horse`, coat, size: HORSES.qiRiders.size, marking: (k % 4) % 2 }), coat }); }
for (let k = 0; k < 3; k++) { const coat = 'chestnut'; POOLS.rd.push({ rider: await raider(`RR${k + 1}`, { rider: true, template: false, seed: 6 + k }), horse: R.createRideHorse({ name: `RR${k + 1}'s horse`, coat, size: HORSES.rdRiders.size, marking: k % 2 }), coat }); }
// HA1-HA3, the horse-archers (the archery kit's bow, no sword): HA1 (the middle one) shoots; HA2 rides on his left, nearest the raiders, HA3 on his right. RV is shot from his saddle.
const HA = []; for (const [k, id] of [CHASE.archer, ...CHASE.escorts].entries()) { const rider = await qiSoldier(`HA${k + 1}`, { rider: true, template: false, seed: 31 + k, acting: true }); rider.props.weapon?.removeFromParent(); rider.props.weapon = null; rider.props.tip = null; HA.push({ id, rider, horse: R.createRideHorse({ name: `HA${k + 1}'s horse`, size: HORSES.qiRiders.size, ...looksOf(id) }) }); }
const CH = { archer: HA[0], victim: { rider: await raider('RV', { rider: true, template: false, seed: 9 }), horse: R.createRideHorse({ name: "RV's horse", size: HORSES.rdRiders.size, ...looksOf(CHASE.victim) }) } };
const MOUNTED = [...POOLS.qi, ...POOLS.rd, ...HA, CH.victim];
for (const m of MOUNTED) { m.rider.visible = m.horse.visible = false; scene.add(m.rider, m.horse); tame(m.rider); }
const ALL_FIGS = [...leads, ...fighters, ...MOUNTED.map(m => m.rider)], ALL_HORSES = [HALDOR_H, JH.q, JH.r, ...MOUNTED.map(m => m.horse)];
/** Every full figure by the name the plan uses (the face script's cast). */
const CAST = Object.fromEntries([['HALDOR', haldor], ['CHIEF', chief], ...QF.slice(1).map((f, k) => [`QF${k + 1}`, f]), ...RF.slice(1).map((f, k) => [`RF${k + 1}`, f]), ['CAP', CAP], ...archerFigs.map((f, k) => [`AR${k + 1}`, f]), ['QC', JQ], ['RC', JR], ...POOLS.qi.map((m, k) => [`QR${k + 1}`, m.rider]), ...POOLS.rd.map((m, k) => [`RR${k + 1}`, m.rider]), ...HA.map((m, k) => [`HA${k + 1}`, m.rider]), ['RV', CH.victim.rider], ['TURNER', TURNER], ['BW', BW], ...Object.entries(DUEL_FIGS).flatMap(([id, o]) => [[id + 'q', o.q], [id + 'r', o.r]])]);
const NAME_OF = new Map(Object.entries(CAST).map(([n, f]) => [f, n]));
const D0 = await createDirector({ story, stage, cast: ALL_FIGS, audioDir: null });
// (2026-12-16, the skill tests' own contacts: a man down lies on the snow as the body-acting test lays him (lain: on his face his arms at his sides, on his
//  back his legs straight, his head not bent back) and is lifted by whatever of him is still under it on that frame (groundFallen): the scout's SUNK found
//  arms 59-72 cm and a head 66 cm in the snow. Every pose of this film goes through D0.act; here only, not in the kits it calls)
{ const act0 = D0.act.bind(D0); D0.act = (fig, w, t, q) => { const q1 = q?.lie ? lainPose(q) : q, r = act0(fig, w, t, q1); settleFallen(fig, q1, q2 => act0(fig, w, t, q2), { world: stage.world }); return r; }; }   /* (settleFallen: arms that reach into the snow go to his sides first, as body-acting tucks them; then the rest is lifted) */
const actPose = (fig, w, t, q) => D0.act(fig, w, t, q);
/** Stand a figure on a mark in a pose (cineActing.resolve: the feet where the stance puts them). */
const play = (fig, p, t, extra) => { const r = A.resolve(fig, { y: GY }, p); D0.act(fig, r, t, extra ? { ...r.q, ...extra } : r.q); fig.visible = true; return r; };
const standOn = (fig, mark, q, t) => play(fig, { ...q, x: mark.x, z: mark.z, yaw: mark.yaw }, t);
// the close fights: the sword-fight test's acts, solved at the test's own origin and put on the field (hammerAnvilDuels.js)
const DU = createDuels(DUEL_FIGS, { GY, pose: actPose, act4Arrive: 23, act3Back: .4 });   // (2026-12-16, the scout's INTO: D5's board through the raider's turning sword hand, 9 cm: the bearer on his mark after the turn)
// the champions' pass, stood by the horse test's solve on the battle's own two riders (hammerAnvilJoust.js: unchanged but for its time)
const JOUSTED = createJoust({ q: { horse: JH.q, rider: JQ }, r: { horse: JH.r, rider: JR }, battle: BATTLE, t: JOUST.t, groundAt, pose: actPose, rebound: [.3, .62, .15] });
const RIDERS = createRiders({ battle: BATTLE, pools: POOLS, groundAt, pose: actPose, hidden: HIDDEN, coatOf: id => COAT_OF.get(id)?.coat });
// S19: through each other, a set piece of its own on five of the pool's mounts (hammerAnvilClash.js)
const SETTLE = (fig, q, redo) => settleFallen(fig, q, redo, { world: stage.world });   // (2026-12-16: a rider rolled by his fall had an arm 59-68 cm in the snow, the scout's SUNK)
const CL = piece('cavClash', () => createClash({ riders: RIDERS, groundAt, from: ST.cavClash, to: endOf('cavClash'), pose: actPose, settle: SETTLE }));
if (CL) for (const id of CL.hiddenZone(BATTLE)) HIDDEN.push({ id, from: ST.cavClash, to: endOf('cavClash') });
// S20 to S23: the horse-archers on the flank of the breaking raider horse; the shot from the saddle (hammerAnvilChase.js: HORSE_RIDING S7, S8)
const rdHorseAt = t => { let x = 0, z = 0, n = 0; for (const m of BATTLE.men) { if (m.unit !== 'rdCav') continue; const h = BATTLE.horseOf(m.idx, t); if (!h.ridden) continue; x += h.x; z += h.z; n++; } return n ? v(x / n, GY + 1.9, z / n) : v(20, GY + 1.9, 90); };
const CHASED = createChase({ archer: CH.archer, victim: CH.victim, escorts: [{ ...HA[1], lag: .09 }, { ...HA[2], lag: -.02 }], battle: BATTLE, from: ST.raiderBreak, to: ST.archersOrder, groundAt, pose: actPose, root: scene, carryFrom: ST.chaseDown, settle: SETTLE, lookAt: rdHorseAt, times: { draw: ST.chaseDraw, hit: ST.chaseHit } });
hide(CHASE.escorts, ST.raiderBreak, ST.archersOrder);
// (S22: the raider beside the man shot looks back and ducks flat beside his horse's neck: RR3 on the nearest raider's own track)
const DUCKER = piece('chaseHit ducker', () => { const h = BATTLE.horseOf(CHASE.victim, CHASE.hit), near = BATTLE.men.filter(m => m.unit === 'rdCav' && m.id !== CHASE.victim && RIDERS.free(m.id, ST.chaseHit - .05, ST.chaseDown)).map(m => ({ m, d: Math.hypot(BATTLE.horseOf(m.idx, CHASE.hit).x - h.x, BATTLE.horseOf(m.idx, CHASE.hit).z - h.z) })).sort((p, q) => p.d - q.d)[0]; if (!near || near.d > 6) return null;
  let carry = null; const a = RIDERS.assign({ id: near.m.id, side: 'rd', from: ST.chaseHit, to: ST.chaseDown, hands: 'left', extra: t => { carry ??= cutPoses(a.rider, [1, 0, 0]).carry; const k = smooth(ST.chaseHit + 8 * F, ST.chaseHit + 13 * F, t), back = smooth(ST.chaseHit + 5 * F, ST.chaseHit + 9 * F, t) * (1 - k); return { ...carry, ...R.duckKeys(k, -1), headYaw: -.9 * back }; } }); return a; });
// ------------------------------------------------------------------ S06, S07, S24: the four archers and their captain (ARCHERY S3 `rank` and `order`)
// The five stand on ONE band across the lens (hammerAnvilShots.js BANDS.archersReady, .archersOrder: the plan's marks), 3 m beyond the south end of their rank; the rank's four
// south files are left out, so its nearest copy is 9 m behind the band and soft. Each archer stands side-on to his mark, the bow hand east, his chest to the lens, his head along
// his arrow and up 40 degrees: a lob. THE LEG "OUT OF THE BOW" (the plan's 2.7): the kit's own shot at 50 m/s to a point of the sky 45 m along the bow's line and 41 degrees up:
// one length out on the release frame, a streak for 3 frames, gone from the frame by the 4th; it is hidden half a second after the release (the engine's arrow is the sky's).
let archerT = 0;
// (the builder: the bow in the RIGHT hand. The plan stands every lens of the archers on their south side with the sun behind it and has them shoot east, "chest to the lens": for a
// bow in the left hand the string hand is then drawn to the jaw on the lens's side, and with the hood's edge it hid every face in the first frames (the fault the current film's
// round 14 found from the other side). With the bow in the right hand the string hand is on the far side of the face, and the face is open to the lens; they show their backs)
const sideOn = (from, to) => Math.atan2(-(to[1] - from.z), to[0] - from.x);   // (the bow hand, the right, toward the target)
const ARCH_STANCE = { footL: [-.2, -.03, 0], footR: [.2, .03, 0], hips: [0, 0, .04] }, ARCH_KNEEL_POSE = { footL: [-.17, -.2, 0], footR: [.19, .12, 0], hips: [0, -.03, .44] };   // (archeryMoves.js STANCE, KNEEL, mirrored)
const ARCH_LEAN = [.05, -.07, .1, -.03], ARCH_TILT = [.03, -.05, -.02, .06];
const AMARK1 = bandMarks(BANDS.archersReady), AMARK2 = bandMarks(BANDS.archersOrder);
const skyPoint = (m, toward, k) => { const dx = toward[0] - m.x, dz = toward[1] - m.z, n = Math.hypot(dx, dz) || 1, el = (40 + 1.1 * k) * D2R; return [m.x + dx / n * 45 * Math.cos(el), GY + 1.5 + 45 * Math.sin(el), m.z + dz / n * 45 * Math.cos(el)]; };
const VOLLEY_AT = [FIELD.rdInf3[0], FIELD.rdInf3[1]];   // (the right archer block's volleys are for the south raider block)
const ARCHERS = archerFigs.map((fig, k) => {
  const id = ARCHER_IDS[k], name = `AR${k + 1}`;
  const archer = AR.createArcher(fig, { hand: 'R', root: scene, cheek: .05, pose: q => { const { x, z, yaw: y, phase = 0, stride = 0, run, ...rest } = q; D0.act(fig, { x, z, yaw: y, phase, stride, run }, archerT, rest); } });
  const placeAt = (m, sky) => { const yaw = sideOn(m, [sky[0], sky[2]]), Rr = A.resolve(fig, { x: m.x, z: m.z, yaw, y: GY }, ARCH_KNEEL[k] ? ARCH_KNEEL_POSE : ARCH_STANCE); return t => ({ ...Rr.q, x: Rr.x, z: Rr.z, yaw: Rr.yaw, y: GY, lean: (ARCH_KNEEL[k] ? .05 : 0) + ARCH_LEAN[k] + .012 * Math.sin(t * 1.7 + k), tilt: ARCH_TILT[k] + .01 * Math.sin(t * 1.3 + k * 2), spine: -.012 * Math.sin(t * 2.3 + k * 3.3) }); };
  const m1 = AMARK1[name], m2 = AMARK2[name], sky1 = skyPoint(m1, VOLLEY_AT, k), sky2 = skyPoint(m2, VOLLEY_AT, (k + 2) % 4), body1 = placeAt(m1, sky1), body2 = placeAt(m2, sky2);
  const shot = (o, sky, bodyAt, nm) => ({ release: o.release, speed: 50, arc: 'low', target: sky, beats: { ...o.beats }, bodyAt, then: 'lower', name: `${name}: ${nm}` });
  // (S24: after his arrow has gone each takes a new one from his quiver on his own frame: a third shot whose release is after the cut)
  const seq = archer.shots([shot(SLOT1[k], sky1, body1, 'the first volley'), shot(SLOT2[k], sky2, body2, 'the second volley'), { release: AR.releaseAt(SLOT2[k].release + 1.95 + .11 * k), speed: 50, arc: 'low', target: sky2, bodyAt: body2, then: 'lower', name: `${name}: the next arrow` }]);
  return { id, name, fig, archer, body1, body2, seq, m1, m2 };
});
piece('the archers: solve', () => AR.solveShots(ARCHERS.map(a => a.seq)));
// CAP, the captain: 'draw!' (the sword from low to straight up, held), then on the order his arm and sword straight down and out toward the raiders, across the picture
const CAPTAIN = piece('the captain', () => { const fig = CAP, P = A.posesFor(fig);
  const stand = A.idle(13, { base: P.heroStand, kinds: ['glance'], energy: .5, alive: 1.2, arms: .3, carry: 'R' });
  const up = { ...P.commandRaise, ...A.reach(fig, P.commandRaise, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }) };
  const low = { ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [.3, -.6, .5], extend: .95, blade: [.3, -.4, .85] }) };
  const fwd = { ...A.pointArm(fig, P.heroStand, [-.2, -.14, .97]), lean: .12, twist: .22, headYaw: -.1 };
  const rest = { ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [.35, -1, .25], extend: .97, blade: [.4, -.35, .85] }) };
  const at2 = { ...A.pointArm(fig, P.heroStand, [-.55, .02, .83]), lean: .1, twist: .3, headYaw: -.35 };   // (S24's end: his sword at the north block, a call)
  const beat = (name, at, wind, hit, o = {}) => ({ name, at, wind, hit, anticipation: 5, top: 1, strike: 3, hold: 10, settle: 0, then: hit, show: false, ...o });
  const act1 = A.act(fig, { base: stand, beats: [beat('draw!', ST.archersReady + 15 * F, low, up), beat('loose!', ORDER1 + 2 * F, up, fwd, { anticipation: 2, top: 0, settle: 18, then: rest })] });
  const act2 = A.act(fig, { base: t => (t < ST.archersOrder + .2 ? up : stand(t)), beats: [beat('draw!', ST.archersOrder - .6, low, up), beat('loose!', ORDER2 + 2 * F, up, fwd, { anticipation: 2, top: 0, settle: 14, then: rest }), beat('the north block!', ST.archersOrder + 38 * F, rest, at2, { anticipation: 4, top: 0, hold: 14 })] });
  return { fig, act1, act2, mark1: { ...AMARK1.CAP, yaw: yawOf(104) }, mark2: { ...AMARK2.CAP, yaw: yawOf(100) } }; });
function drawArchers(t) {
  const first = t >= ST.archersReady && t < ST.anvilMarch, second = t >= ST.archersOrder && t < ST.volley2Lands; archerT = t;
  if (CAPTAIN) { if (first) play(CAP, { ...CAPTAIN.act1(t), ...CAPTAIN.mark1 }, t); else if (second) play(CAP, { ...CAPTAIN.act2(t), ...CAPTAIN.mark2 }, t); }
  for (const a of ARCHERS) { if (!(first || second)) { a.seq.hideArrows(); continue; } a.fig.visible = true; a.seq.at(t, first ? a.body1(t) : a.body2(t)); for (const sh of a.seq.list) if (t >= sh.release + .5) { sh.mesh.visible = false; if (sh.streak) sh.streak.visible = false; } }
}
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
    crowds.push(noted(`${side}:${ci}`, () => modelCrowd(scene, h, n, { segments: HORSE_SEGS(h) })));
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
const riderFace = (s, id, fast, side, t) => (cuts(s) ? 'angry' : side === 'rdRiders' && t > ST.raiderBreak - .3 ? (hash01(id, 5) < .5 ? 'fear' : 'shock') : fast > .35 ? (hash01(id, 6) < .55 ? 'fierce' : 'angry') : 'stern');
let KO_NOW = new Set(), SHOT_NOW = null, ROUT = null, KEEP_FLEE = new Set();   // (ROUT, round 07: the right block's rout as the crowd test draws one, in the rout's own shot: hammerAnvilShots.routOf)   // (the copies the shot being drawn leaves out, and its id)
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
      lists[COAT_K.get(m.id) ?? k % lists.length].push({ root: mat4(pools.root, mi - 1).multiplyMatrices(root, fr.__root), world }); CULL[`${side}:${COAT_K.get(m.id) ?? k % lists.length}`].pts.push([h.x, h.z]); if (h.ridden) CULL[`${side}:riders`].pts.push([h.x, h.z]);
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
// ------------------------------------------------------------------ arrows (the plan's 2.7 and 5.6): a volley from range comes down from the sky, at a real speed, into what it hits
// Over the field's 45 to 65 m one real arc cannot be both steep and fast (45 degrees down at 48 m/s needs 235 m of range), and no shot shows the whole flight. So each shot
// draws the leg it shows, each a true ballistic arc (g = 9.8):
//   out of the bow (S07, S24)       the archery kit's own shot for the four full archers (above); the rank's copies' arrows are the engine's
//   in the sky (S08, S09, and any other shot)   the engine's own arrow (cineArmyBattle.arrowAt): 3.2 s over 62-67 m, its top at 12-14 m
//   onto the boards (S10, S11, S25)  THE FILM'S (INVENTIONS-hammer-anvil.md): every arrow of the volley, and every shaft the plan's tables name, from 2.0 s before its hit:
//                                    p(tau) = tip - V tau - g tau^2 / 2 (tau: the time before the hit), V = 45 m/s along the volley's way and 45 degrees down: 1.5 m a frame,
//                                    a streak as long as it went in the frame; the engine's flying arrow is not drawn in these shots
// The kit's war arrow and its streak, one instanced mesh each.
const ARROW_N = BATTLE.arrows.length + 64;
const arrowGeo = (() => { const parts = [[new T.BoxGeometry(.03, .03, .9), 0xc89a58], [new T.BoxGeometry(.055, .055, .11).translate(0, 0, -.49), 0xe6e9ee], [new T.BoxGeometry(.12, .008, .16).translate(0, 0, .36), 0xf4efe2], [new T.BoxGeometry(.008, .12, .16).translate(0, 0, .36), 0xf4efe2]];
  const pos = [], col = [], idx = []; let o = 0; const c = new T.Color(); for (const [g, hex] of parts) { const p = g.attributes.position.array; c.setHex(hex).convertSRGBToLinear?.(); for (let i = 0; i < p.length; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); col.push(c.r, c.g, c.b); } for (const i of g.index.array) idx.push(i + o); o += p.length / 3; }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new T.Float32BufferAttribute(col, 3)); out.setIndex(idx); out.computeVertexNormals(); return out; })();
const arrows = new T.InstancedMesh(arrowGeo, new T.MeshStandardMaterial({ vertexColors: true, roughness: .7 }), ARROW_N); arrows.frustumCulled = false; arrows.count = 0; scene.add(arrows);
const streaks = new T.InstancedMesh(new T.BoxGeometry(.028, .028, 1), new T.MeshBasicMaterial({ color: 0xfff4d8, transparent: true, opacity: .7, depthWrite: false, blending: T.AdditiveBlending }), ARROW_N); streaks.frustumCulled = false; streaks.count = 0; streaks.userData.noFrame = true; scene.add(streaks);
const _s2 = new T.Vector3(), _p2 = new T.Vector3(), _m = new T.Matrix4(), _d = new T.Vector3(), _Z = new T.Vector3(0, 0, 1);
const FULL_ARCHER_ARROWS = new Set([...CLOSE_OF.values(), ...FIRST_OF.values()].filter(Boolean));   // (while the bows are in the shot these are the kit's own)
const BOW_SHOTS = new Set(['archersReady', 'firstVolley', 'archersOrder']), LAND_SHOTS = { volleyLands: 'first', peek: 'first', volley2Lands: 'second' };
// an arrow standing in the snow leans its own way (the engine's all come down at one tilt and would stand in rows like fence rails)
const LEAN = new Map(); const leanOf = a => { let o = LEAN.get(a); if (!o) { const k = String(a.by) + a.t0; o = [(hash01(k, 21) - .5) * .7, (hash01(k, 22) - .5) * .35, (hash01(k, 23) - .5) * .7]; LEAN.set(a, o); } return o; };
const V_IMPACT = 45, DOWN = 45 * D2R, G_ = 9.8, LEAD_S = 2.0;
/** The leg "onto the boards": where a shaft's POINT is, tau seconds before it arrives at `tip`, and the way it points (steeper as it comes). way: [x, z] unit, the volley's way over the ground. */
function landingAt(tip, way, tau, down = DOWN) { const vx = V_IMPACT * Math.cos(down), vy = -V_IMPACT * Math.sin(down); return { p: _p2.set(tip.x - way[0] * vx * tau, tip.y - vy * tau - .5 * G_ * tau * tau, tip.z - way[1] * vx * tau), d: _d.set(way[0] * vx, vy + G_ * tau, way[1] * vx).normalize(), speed: Math.hypot(vx, vy + G_ * tau) }; }
/** The shafts the plan's tables name (made with the set pieces, below): { set: 'first' | 'second', th, tip, way, down, kind: 'board' | 'body' | 'snow', mesh (in a board or a chest, shown from th), lean, until }. */
const SHAFTS = [];
/** The engine's arrows a landing shot does not draw (a scripted shaft has taken its place: the man it strikes is one of the five; it would stand in one of them). */
const ARROW_SKIP = new Set();
const VOLLEY_OF = { first: BATTLE.arrows.filter(a => a.t0 > PT.order1 - .1 && a.t0 < PT.order1 + 2), second: BATTLE.arrows.filter(a => a.t0 > PT.order2 - .1 && a.t0 < PT.order2 + 2) };
const wayOf = a => { const dx = a.to[0] - a.from[0], dz = a.to[2] - a.from[2], n = Math.hypot(dx, dz) || 1; return [dx / n, dz / n]; };
const VOLLEY_SET = new Map([...VOLLEY_OF.first.map(a => [a, 'first']), ...VOLLEY_OF.second.map(a => [a, 'second'])]);
function putArrow(n, p, d, back) { _q.setFromUnitVectors(_Z, _s2.copy(d).negate()); _p.copy(p).addScaledVector(d, -back); _s.set(1, 1, 1); _m.compose(_p, _q, _s); arrows.setMatrixAt(n, _m); }
function putStreak(ns, tail, d, len) { _p.copy(tail).addScaledVector(d, -len / 2); _s.set(1, 1, len); _m.compose(_p, _q.setFromUnitVectors(_Z, d), _s); streaks.setMatrixAt(ns, _m); _s.set(1, 1, 1); }
const _tip = new T.Vector3(), _dd = new T.Vector3(), _pp = new T.Vector3();
function drawArrows(t) {
  let n = 0, ns = 0; const land = LAND_SHOTS[SHOT_NOW] ?? null, bows = BOW_SHOTS.has(SHOT_NOW), order = SHOT_NOW === 'archersOrder' ? ORDER2 : ORDER1;
  for (const a of BATTLE.arrows) { if (n >= ARROW_N - 1) break;
    if (bows && FULL_ARCHER_ARROWS.has(a) && t < a.hitAt) continue;                       // (the four's own, out of their bows)
    if (bows && a.t0 < order - .05 && t < a.hitAt) continue;                              // (nothing is in the sky before the order in a shot that shows the order)
    if (land && ARROW_SKIP.has(a)) continue;
    if (KO_NOW.size && ((t < a.t0 + .3 && KO_NOW.has(a.by)) || (a.who && t >= a.hitAt && KO_NOW.has(a.who)))) continue;
    if (land && VOLLEY_SET.get(a) === land && t < a.hitAt) {                              // the leg onto the boards, for the engine's own arrows of this volley
      const tau = a.hitAt - t; if (tau > LEAD_S) continue; const way = wayOf(a), dn = DOWN + (hash01(String(a.by) + a.t0, 31) - .5) * .12; _tip.set(a.to[0], a.to[1] + GY, a.to[2]); const L = landingAt(_tip, way, tau, dn); _pp.copy(L.p); _dd.copy(L.d);
      putArrow(n++, _pp, _dd, .545); const len = L.speed / FPS; if (ns < ARROW_N) putStreak(ns++, _s2.copy(_pp).addScaledVector(_dd, -1.0), _dd, len); continue; }
    const e = AB.arrowAt(a, t, { battle: BATTLE, ground: GY }); if (!e) continue; _d.set(...e.d); if (e.stuck && a.into !== 'body') { const L = leanOf(a); _d.x += L[0]; _d.y += L[1] - (land || t > a.hitAt ? .12 : 0); _d.z += L[2]; _d.normalize(); }
    _q.setFromUnitVectors(_Z, _s2.copy(_d).negate()); _p.set(...e.p).addScaledVector(_d, e.stuck ? -.3 : 0); _s.set(1, 1, 1); _m.compose(_p, _q, _s); arrows.setMatrixAt(n++, _m);
    if (!e.stuck && t > a.t0 + F) { const e0 = AB.arrowAt(a, t - F, { battle: BATTLE, ground: GY }); if (e0 && !e0.stuck) { const went = _p2.set(...e.p).distanceTo(_s2.set(...e0.p)), len = Math.min(went, _p2.distanceTo(_s2.set(a.from[0], a.from[1] + GY, a.from[2])) - .85);
      if (len > .25 && ns < ARROW_N) { _p2.set(...e.p).addScaledVector(_d, -.45 - len / 2); _s.set(1, 1, len); _m.compose(_p2, _q.setFromUnitVectors(_Z, _d), _s); streaks.setMatrixAt(ns++, _m); _s.set(1, 1, 1); } } } }
  // the plan's own shafts: flying on the landing leg; in the snow from their frame (those in a board or a chest are meshes of that board or chest: shown by the set piece)
  for (const sft of SHAFTS) { if (n >= ARROW_N || ns >= ARROW_N) break; const tau = sft.th - t;
    if (tau > 0) { if (!land || land !== sft.set || tau > LEAD_S) continue; const L = landingAt(sft.tip, sft.way, tau, sft.down); _pp.copy(L.p); _dd.copy(L.d); putArrow(n++, _pp, _dd, .545); putStreak(ns++, _s2.copy(_pp).addScaledVector(_dd, -1.0), _dd, L.speed / FPS); continue; }
    if (sft.kind === 'snow' && t < (sft.until ?? 99)) { const L = landingAt(sft.tip, sft.way, 0, sft.down); _dd.copy(L.d); _dd.x += sft.lean[0]; _dd.z += sft.lean[2]; _dd.normalize(); putArrow(n++, _pp.copy(sft.tip).addScaledVector(_dd, .1), _dd, .545); } }
  arrows.count = n; arrows.instanceMatrix.needsUpdate = true; streaks.count = ns; streaks.instanceMatrix.needsUpdate = true;
}
// ------------------------------------------------------------------ what the ground keeps: trampled snow, snow thrown up
// (the trodden snow: hammerAnvilSet.createTrodden, above)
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
// Startle (cineArmyBattle's): the men beside an attack answer it, each his own way: a block under a volley 0.8 s before its first arrow lands, round where its arrows come
// down; the raiders' front ranks as the anvil comes on; the raider troop as its champion goes down; and the engine's own (an arrow near, a man of his side going down).
const STARTLE_EVENTS = [];
{ const vols = [];
  for (const a of [...BATTLE.arrows].sort((p, q) => p.t0 - q.t0)) { const u = String(a.by).split(':')[0]; let vv = vols.find(o => o.u === u && a.t0 - o.last < .7); if (!vv) vols.push(vv = { u, arrows: [], last: a.t0 }); vv.arrows.push(a); vv.last = a.t0; }
  for (const vv of vols) { const land = vv.arrows.filter(a => a.hitAt && a.to); if (!land.length) continue; const t = Math.min(...land.map(a => a.hitAt)), x = land.reduce((q, a) => q + a.to[0], 0) / land.length, z = land.reduce((q, a) => q + a.to[2], 0) / land.length;
    STARTLE_EVENTS.push({ t: t - .8, at: [x, z], r: 8, kind: 'volley', side: 'rd' }); }
  for (const m of BATTLE.men) if (RD_INF.includes(m.unit) && m.row <= 1 && m.col % 2 === 0) { const w = BATTLE.where(m.idx, PT.anvilLocks - .6); STARTLE_EVENTS.push({ t: PT.anvilLocks - .6, at: [w.x - 1.5, w.z], r: 3.2, kind: 'charge', side: 'rd' }); }
  if (JOUSTED?.fall?.land) STARTLE_EVENTS.push({ t: JOUSTED.fall.land, at: [JOUSTED.fall.spot[0], JOUSTED.fall.spot[2]], r: 16, kind: 'down', side: 'rd' }); }
BATTLE.startle({ events: STARTLE_EVENTS, boards: m => !QI_ARCH.includes(m.unit) && m.kind !== 'horse', seed: 4 });
const ROW_OF = new Map(BATTLE.men.map(m => [m.id, m.row])), COL_OF = new Map(BATTLE.men.map(m => [m.id, m.col ?? 0]));
const archersDraw = new Map(); for (const a of BATTLE.arrows) (archersDraw.get(a.by) ?? archersDraw.set(a.by, []).get(a.by)).push(a.t0);   // (each archer's releases: he draws for each)
/** The times a volley is over a raider block: its boards are over its heads, tipped up (the plan's 2.3: "The copies' boards go up over their heads under a falling volley"). */
const UNDER_VOLLEY = [[PT.order1 + 1.4, PT.order1 + 4.9], [PT.order2 + .9, PT.order2 + 3.6]];
function drawCopies(t, tr = t) {
  for (const [kind, us] of Object.entries(FOOT_KINDS)) { const all = []; for (const u of us) {
    if (ROUT && (SHOT_NOW === 'rout' || SHOT_NOW === 'lastOfRout') && u === 'rdInf3') { all.push(...BATTLE.list(u, t).filter(s => s.dead > .5 && !KO_NOW.has(s.id)).map((s, i) => ({ ...AB.copyPose(s, { i, t }), y: GY, key: s.id })), ...ROUT.list(t).filter(f => SHOT_NOW === 'rout' || (!RUNNER_IDS.has(f.id) && !KEEP_FLEE.has(f.id))).map((f, i) => ({ ...f, y: GY, expr: ['fear', 'shock', 'fear', 'pain'][i % 4] }))); continue; }
    const list = BATTLE.list(u, t).filter(s => !KO_NOW.has(s.id)).map((s, i) => {
      const f = AB.copyPose(s, { i, t }); f.y = GY; f.key = s.id;
      const row = ROW_OF.get(s.id) ?? 0, col = COL_OF.get(s.id) ?? i, h1 = (row * 7 + col * 13) % 11 / 11, alive = !s.dead;
      // the rout's copies run in fear, each his own (a third look back over the shoulder on their own beat)
      if (RD_INF.includes(u) && t >= PT.rout && alive && (s.speed ?? 0) > 3.5) { const h = hash01(s.id, 7); f.expr ??= h < .4 ? 'fear' : h < .7 ? 'shock' : 'pain'; if (h < .33) f.headYaw = (h < .17 ? 1 : -1) * .9 * clamp(Math.sin(t * (1.3 + h) + h * 9) * 2.5 - 1.2); }
      if (QI_ARCH.includes(u)) { const order = t < 20 ? ORDER1 : ORDER2, bows = BOW_SHOTS.has(SHOT_NOW), tr0 = (archersDraw.get(s.id) ?? []).find(r => t < r + .25 && !(bows && r < order - .05)); f.draw = tr0 === undefined ? 0 : t < tr0 - 1.1 ? 0 : t < tr0 ? smooth(tr0 - 1.1, tr0 - .5, t) : Math.max(0, 1 - (t - tr0) / .25);
        if ((s.speed ?? 0) > .6) f.draw = Math.max(f.draw, .8); else if (row === 0 && alive) f.crouch = Math.max(f.crouch ?? 0, .62);   // (the front row kneels to loose)
        if (f.draw > 0 && (s.speed ?? 0) <= .6 && alive) { const up = .75 * f.draw; f.armL = .9 + .65 * Math.max(f.draw, .3) + up; f.armR = 1.5 - .5 * f.draw + up; f.lean = (f.lean ?? 0) - .1 * f.draw; } }   // (a lob, not a level draw)
      if (QI_INF.includes(u) && alive) {
        // S03: the host answers the order, weapons up on their own beats from frame 24 (each copy delayed 0 to 18 frames by his place), and down again
        const a0 = ST.order + 24 * F + 18 * F * h1, on3 = smooth(a0, a0 + 5 * F, t) * (1 - smooth(a0 + .75, a0 + 1.1, t)); if (on3 > 0) { f.brandish = Math.max(f.brandish ?? 0, on3); f.expr = ['fierce', 'angry', 'fierce', 'stern'][i % 4]; }
        // from the step-off to the charge the anvil comes on and holds behind its boards, each man his own height of board
        if (t >= PT.start + .25 * h1 && t < PT.charge + .3 * h1) f.guard = Math.max(f.guard ?? 0, (.7 + .25 * ((row * 5 + col * 3) % 7) / 7) * smooth(PT.start + .25 * h1, PT.start + .25 * h1 + .3, t));
        // S46: the anvil's line cheers the field won, each man his own beat and face
        if (t >= 50.5 && !s.pair) { const on = smooth(50.5 + .5 * h1, 51.1 + .5 * h1, t); if (on > 0) { f.brandish = Math.max(f.brandish ?? 0, on * (.6 + .4 * Math.abs(Math.sin(t * (2.2 + h1) + i)))); f.expr = ['fierce', 'angry', 'shock', 'fierce'][i % 4]; } } }
      if (RD_INF.includes(u) && alive && t < PT.rdCounter) {
        // S04: their boards come up as a ripple from frame 28 and stay: they stand fast; over their heads while a volley is over them
        const b0 = ST.chief + 28 * F + .5 * h1, wall = smooth(b0, b0 + .3, t), over = Math.max(...UNDER_VOLLEY.map(([a, b]) => smooth(a + .4 * h1, a + .4 * h1 + .35, t) * (1 - smooth(b, b + .5, t))));
        if (wall > 0) f.guard = Math.max(f.guard ?? 0, wall * (.72 + .2 * ((row * 5 + col * 3) % 7) / 7)); if (over > 0) { f.guard = Math.max(f.guard ?? 0, .95 * over); f.armL = lerp(f.armL ?? 1.3, 2.55, over); f.elbowL = lerp(f.elbowL ?? .9, .5, over); f.headPitch = (f.headPitch ?? 0) + .28 * over; f.crouch = Math.max(f.crouch ?? 0, .25 * over * (.5 + h1)); } }
      return f;
    });
    all.push(...list); }
    ARMIES[kind].draw(all); DRAWN.foot.push(...all); for (const f of all) CULL[kind].pts.push([f.x, f.z]);
  }
  drawRiders(tr);
}
// ------------------------------------------------------------------ the set pieces on foot and the leaders (the plan's section 4): each from the skill-test scene it names
const add = A.addPose, PF = f => A.posesFor(f);
/** A pose track: keys [[t, pose, ease?], ...]; between keys cineActing.blendPose (shoulders and wrists turn the shortest way), eased ('lin': even, 'out': fast then slow). */
const poseTrack = (fig, keys) => t => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 0; i < keys.length - 1; i++) { const [ta, pa] = keys[i], [tb, pb, e] = keys[i + 1]; if (t < tb) { let k = (t - ta) / (tb - ta); k = e === 'lin' ? k : e === 'out' ? 1 - (1 - k) ** 2 : k * k * (3 - 2 * k); return A.blendPose(pa, pb, k, fig, true); } } return keys.at(-1)[1]; };
const upArm = (f, base, out = .1, o = {}) => ({ ...base, ...A.reach(f, base, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm', ...o }) });
const boardOf = (f, from) => { const p = PF(f)[from]; return { armL: p.armL, elbowL: p.elbowL, wristL: p.wristL }; };
const beatOf = (name, at, wind, hit, o = {}) => ({ name, at, wind, hit, anticipation: 5, top: 1, strike: 3, hold: 10, settle: 12, show: false, ...o });
const breath = (t, k = 1, ph = 0) => ({ spine: -.02 * k * Math.sin(t * 2.3 + ph), headPitch: .015 * k * Math.sin(t * 1.7 + ph), armR: [.012 * k * Math.sin(t * 2.9 + ph), 0] });

// ---- S01 to S03, S46: HALDOR, mounted through the whole film (the plan's D2, 5.5), and QF1-QF4, his guards
let hNow = 0;
const HM = R.createMount(HALDOR_H, haldor, q => { const { x, z, yaw, ...rest } = q; D0.act(haldor, { x, z, yaw, phase: 0, stride: 0 }, hNow, rest); });
// (the builder: the plan's key [48.0, -3, 13] has him cover the last 13.5 m in 3.9 s, 3.5 m/s: between the walk (2.5) and the trot (5.6) of a horse of 1.65. He sets off at 46.4, so he comes onto the field at a walk)
// (and the plan's keys as written spin him: the path through [5.70, -26.7, 0] and on to [8.9, -29.5, 13] is a curve that begins inside S03, and a path's first heading is its first
// move's, 35 degrees off east. He is given his heading (east) and one more key straight on, so his two steps on the order are straight at the raiders; he turns away off screen)
const HPATH = R.ridePath(HALDOR_KEYS.flatMap(k => (k[0] === 48.0 ? [[46.4, k[1], k[2]]] : k[0] === 5.70 ? [k, [6.4, -25.6, 0]] : k[0] === 8.9 ? [[9.6, k[1], k[2]]] : [k])), { horse: HALDOR_H, groundAt, yaw0: EAST });
const H_ARM = piece('Haldor: his sword arm', () => { const f = haldor, rch = (base, o) => ({ ...base, ...A.reach(f, base, { side: 'R', ...o }) });
  const LOW = rch({ lean: 0 }, { toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] });           // low and back at his right thigh (S02: out of the frame)
  const WIND = A.cockArm(f, { lean: .03, twist: -.12 }, [.25, .85, .35], { from: [.5, -.72, -.5], extend: .72 });
  const UP = rch({ lean: -.05, twist: .06 }, { toward: [.22, 1, .12], extend: 1, blade: 'arm' });             // straight up: the order
  const ROUND = rch({ lean: 0, twist: .1 }, { toward: [.8, .3, .35], extend: .96, blade: 'arm' });            // down and round
  const LEVEL = { ...A.pointArm(f, { lean: .12, twist: .08 }, [.04, .03, 1]) };                                // levelled dead straight at the raider line
  const HANG = rch({ lean: 0 }, { toward: [.3, -1, .08], extend: .98, blade: [.2, -.92, .25] });               // S46: it hangs at his side
  const O = ST.order, f_ = n => O + n * F, live = t => { const u = t - f_(19); return u > 0 && u < 13 * F ? { armR: [.02 * Math.sin(u * 14), .02 * Math.cos(u * 14)] } : {}; };   // (through the hold the point circles 3 cm)
  const order = poseTrack(f, [[f_(7), LOW], [f_(15), WIND], [f_(18), UP, 'out'], [f_(31), UP], [f_(39), ROUND], [f_(44), ROUND], [f_(47), LEVEL, 'out'], [f_(60), LEVEL]]);
  const end = poseTrack(f, [[ST.haldorEnd + 30 * F, LOW], [ST.haldorEnd + 42 * F, HANG]]);
  return t => (t < ST.stepOff ? add(order(t), live(t)) : end(t)); });
const GUARD_MARKS = { order: bandMarks(BANDS.order), end: bandMarks(BANDS.haldorEnd) };
const GUARDS = piece('Haldor: his guards', () => [1, 2, 3, 4].map(k => { const f = QF[k], P = PF(f), O = ST.order, E = ST.haldorEnd, up = upArm(f, P.commandRaise, .1 + .06 * k);
  // S03 (CROWD S3, BODY S3): each answers the order on his own frame and ends in his own pose
  const S3 = [
    { base: add(P.heroStand, { hips: [0, 0, -.02] }), kinds: ['glance', 'shiftFoot'], beats: [beatOf('board and sword up', O + 30 * F, P.ready, { ...up, ...boardOf(f, 'shieldHigh') }, { hold: 30, then: { ...up, ...boardOf(f, 'shieldHigh') } })] },
    { base: P.shieldBrace, kinds: ['hitch', 'shiftFoot'], beats: [beatOf('he rises, sword up', O + 35 * F, P.shieldBrace, upArm(f, P.heroStand, .16), { anticipation: 7, hold: 9, then: A.carryArm(f, P.ready, 'guard') })] },
    { base: P.shoulderArms, kinds: ['reseat', 'glance'], beats: [beatOf('the first: sword straight up', O + 26 * F, P.shoulderArms, up, { hold: 12, then: add(P.challenge, { headYaw: -.1 }) })] },
    { base: P.crouchReady, kinds: ['lookDown', 'adjust'], beats: [beatOf('the youngest rises, sword up', O + 41 * F, P.crouchReady, upArm(f, P.heroStand, .2), { anticipation: 7, hold: 8, settle: 6, then: P.heroStand })] },
  ][k - 1];
  const act3 = A.act(f, { base: A.idle(31 + 7 * k, { base: S3.base, kinds: S3.kinds, energy: .7, carry: 'R' }), beats: S3.beats });
  // S46 (CROWD S3's five): they come up at a jog and stop round him, each on his own frame; four do four things
  const mk = GUARD_MARKS.end[`QF${k}`], stop = E + [6, 10, 15, 20][k - 1] * F, go = route([[E - 1.6, mk.x - 4.6 - .5 * k, mk.z + [.6, -.4, .5, -.7][k - 1]], [stop, mk.x, mk.z, { yaw: yawOf([96, 84, 100, 78][k - 1]) }], [E + 4, mk.x, mk.z]], { leg: f });
  const S6 = [
    { base: P.heroStand, beats: [beatOf('his sword up, a shout', E + 24 * F, P.cheerWind, P.cheer, { hold: 12, then: add(P.cheer, { armR: [-.15, .05], lean: .04 }) })] },
    { base: P.leanOnWeapon, beats: [] },
    { base: add(P.restStand, { headPitch: .26, headYaw: -.35 }), beats: [] },
    { base: P.heroStand, beats: [beatOf('his sword up', E + 40 * F, P.cheerWind, upArm(f, P.heroStand, .18), { hold: 14, then: upArm(f, P.heroStand, .18) })] },
  ][k - 1];
  const act6 = A.act(f, { base: A.idle(51 + 5 * k, { base: S6.base, kinds: k === 2 ? ['lookDown', 'hitch'] : ['glance', 'shiftFoot'], energy: k === 2 ? 1 : .7, alive: k === 2 ? 2.2 : 1.2, carry: 'R' }), beats: S6.beats });
  return { f, k, m3: GUARD_MARKS.order[`QF${k}`], act3, go, stop, act6, who: A.groupRun(4, 61)[k - 1] }; }));
function drawHaldor(t) {
  const first = t < ST.chief, last = t >= ST.haldorEnd - 1e-6; haldor.visible = HALDOR_H.visible = first || last; if (!haldor.visible) return;
  hNow = t; const st = HPATH.at(t); HM.ride(st, { path: HPATH, hands: 'left', extra: H_ARM ? H_ARM(t) : {} });
  if (!GUARDS) return;
  for (const g of GUARDS) { if (first) { if (t >= ST.haldorFace - 1e-6) standOn(g.f, g.m3, g.act3(t), t); continue; }
    const w = g.go(t); if (t < g.stop + 4 * F && (w.stride ?? 0) > .02) { const rs = A.runStyle(w, { carry: 'shield', weight: 1, who: g.who }); D0.act(g.f, w, t, { ...rs, keepIn: true }); g.f.visible = true; } else standOn(g.f, { x: w.x, z: w.z, yaw: w.yaw }, g.act6(t), t); }
}
// ---- S04: the raider CHIEF and RF1-RF4 (CROWD S3; BODY S1's line-up): his axe up, "stand!"; four boards up on four frames, each his own way
function orderMan(fig, at, { side = 'R', seed = 1, axe = false, hold = 13, out = .08, then = null } = {}) {
  const P = PF(fig), stand = A.idle(seed, { base: P.heroStand, kinds: ['glance', 'shiftFoot'], energy: .5, alive: 1.3, arms: .3, carry: side });
  const up = { ...P.commandRaise, ...A.reach(fig, P.commandRaise, { side, toward: [out, 1, .12], extend: 1, blade: axe ? [.05, 1, .3] : 'arm', ...(axe ? { flat: [0, 0, 1] } : {}) }) };
  const low = { ...P.commandSlouch, ...A.reach(fig, P.commandSlouch, { side, toward: [.2, -1, .3], extend: .95, blade: axe ? [.2, -.3, .9] : [.3, -.4, .85], ...(axe ? { flat: [0, 0, 1] } : {}) }) };
  const down = then ?? { ...P.heroStand, ...A.reach(fig, P.heroStand, { side, toward: [.35, -1, .25], extend: .97, blade: axe ? [.2, -.3, .9] : [.4, -.35, .85] }) };
  return A.act(fig, { base: stand, beats: [{ name: 'the order', at, wind: low, hit: up, anticipation: axe ? 16 : 8, top: 2, strike: axe ? 6 : 3, hold, settle: 18, then: down, show: false, give: .15 }] });
}
const CHIEF_MARKS = bandMarks(BANDS.chief);
const CHIEF_SET = piece('chief', () => { const C0 = ST.chief, P = PF(chief);
  const guard = { ...P.ready, ...A.reach(chief, P.ready, { side: 'R', toward: [.2, -.5, 1], extend: .68, blade: [-.05, .75, .65], flat: [0, 0, 1] }) };   // (down to a guard before his chest, his feet set)
  const chiefOrder = orderMan(chief, PT.chiefOrder + 2 * F, { seed: 7, axe: true, out: .25, then: guard });
  const men = [1, 2, 3, 4].map(k => { const f = RF[k], Q = PF(f), tall = add(A.blendPose(Q.heroStand, Q.shieldBrace, .8, f, true), { hips: [0, 0, -.1], lean: -.04 }), halfBack = add(A.blendPose(Q.ready, Q.shieldBrace, .75, f, true), { hips: [0, -.1, .02], lean: -.06 });
    const S4 = [
      { base: Q.heroStand, kinds: ['glance', 'shiftFoot'], beats: [beatOf('board up, tall behind it', C0 + 33 * F, Q.heroStand, tall, { hold: 30, then: tall })] },
      { base: Q.ready, kinds: ['hitch', 'heft'], beats: [beatOf('the first board up, deep', C0 + 26 * F, Q.ready, Q.shieldBrace, { hold: 30, then: Q.shieldBrace })] },
      { base: Q.restStand, kinds: ['chinUp', 'glance'], beats: [beatOf('board up, a half step back', C0 + 29 * F, Q.restStand, halfBack, { hold: 30, then: halfBack })] },
      { base: Q.crouchReady, kinds: ['lookDown', 'adjust'], beats: [beatOf('the last: down behind it', C0 + 38 * F, Q.crouchReady, Q.shieldCrush, { hold: 4, settle: 6, then: Q.shieldBrace })] },
    ][k - 1];
    return { f, mark: CHIEF_MARKS[`RF${k}`], act: A.act(f, { base: A.idle(71 + 9 * k, { base: S4.base, kinds: S4.kinds, energy: .7, carry: { L: 'board', R: 'rest' } }), beats: S4.beats }) }; });
  return { chiefOrder, men }; });
function drawChief(t) { const own = t >= ST.chief - 1e-6 && t < ST.stepOff, on = (own || t < ST.haldorFace) && !!CHIEF_SET; chief.visible = on; if (!on) return;   // (in S01's big view he stands before his centre, a speck)
  standOn(chief, CHIEF_MARKS.CHIEF, CHIEF_SET.chiefOrder(t), t); if (own) for (const m of CHIEF_SET.men) standOn(m.f, m.mark, m.act(t), t); }
// ---- S05 and S08: QF5-QF9, five of the anvil (ARCHERY S6's run behind a board held square; BODY S4's runners, each out of phase). They stand in for the file leaders of the
// south block, 8.5 m ahead of its front rank: S05 each from a stand, the board off the hip and up before the chest in 8 frames, by frame 24 all five run; S08 at the double
const ANVIL_FIVE = ['qiInf3:7', 'qiInf3:8', 'qiInf3:9', 'qiInf3:10', 'qiInf3:11'];
hide(ANVIL_FIVE, ST.stepOff, ST.archersReady); hide(ANVIL_FIVE, ST.anvilMarch, ST.volleySky);
const ANVIL_V = 3.2, anvilAt = t => ({ x: BANDS.anvilMarch.M[0] + ANVIL_V * (t - ST.anvilMarch), z: BANDS.anvilMarch.M[1] });
const ANVIL = piece('the anvil\'s five', () => { const m5 = bandMarks(BANDS.stepOff), m8 = bandMarks(BANDS.anvilMarch), WHO = A.groupRun(5, 23);
  return [5, 6, 7, 8, 9].map((k, i) => { const f = QF[k], P = PF(f), a = m5[`QF${k}`], b = m8[`QF${k}`], ts = ST.stepOff + BANDS.stepOff.starts[`QF${k}`] * F, t1 = ST.stepOff + 2.2;
    const go5 = route([[ST.stepOff - 1, a.x, a.z, { yaw: EAST }], [ts, a.x, a.z, { yaw: EAST }], [t1, a.x + 3.0 * (t1 - ts) - .6, a.z]], { leg: f });
    const go8 = route([[ST.anvilMarch - 1.2, b.x - ANVIL_V * 1.2, b.z], [ST.volleySky + .8, b.x + ANVIL_V * (ST.volleySky + .8 - ST.anvilMarch), b.z]], { leg: f });
    const stand = A.idle(41 + 3 * k, { base: [P.heroStand, P.restStand, P.ready, P.shoulderArms, P.restStand][i], kinds: ['shiftFoot', 'glance'], energy: .6, carry: { L: 'board', R: 'rest' } });
    return { f, k, i, P, go5, go8, ts, stand, who: WHO[i] }; }); });
const runBehindBoard = (m, g, t, extra = {}) => { const rs = A.runStyle(g, { carry: 'shield', weight: 1, who: m.who }), P0 = m.P.shieldBrace;
  D0.act(m.f, g, t, { ...rs, keepIn: true, armL: P0.armL, elbowL: P0.elbowL, wristL: P0.wristL, twist: (rs.twist ?? 0) - Math.sin(rs.phase ?? g.phase ?? 0) * (g.stride ?? 0) * (.18 + .12 * clamp(g.run ?? 0)), ...extra, lean: (rs.lean ?? 0) * .62 + (extra.lean ?? 0) }); m.f.visible = true; };   // (3.2 m/s is not a sprint: a lean of 12 to 15 degrees)
function drawAnvilFive(t) { if (!ANVIL) return;
  if (t >= ST.stepOff - 1e-6 && t < ST.archersReady) for (const m of ANVIL) { const g = m.go5(t), up = smooth(m.ts - 2 * F, m.ts + 6 * F, t);
    if ((g.stride ?? 0) > .02) runBehindBoard(m, g, t, { headYaw: m.k === 8 ? -.5 * smooth(ST.stepOff + 4 * F, ST.stepOff + 7 * F, t) * (1 - smooth(ST.stepOff + 9 * F, ST.stepOff + 12 * F, t)) : 0 });
    else standOn(m.f, { x: g.x, z: g.z, yaw: EAST }, add(A.blendPose(m.stand(t), { ...m.stand(t), ...boardOf(m.f, 'shieldBrace') }, up, m.f, true), { lean: .1 * up, headYaw: m.k === 8 ? -.5 * smooth(ST.stepOff + 4 * F, ST.stepOff + 7 * F, t) * (1 - smooth(ST.stepOff + 9 * F, ST.stepOff + 12 * F, t)) : 0 }), t); }
  if (t >= ST.anvilMarch - 1e-6 && t < ST.volleySky) { const u = (t - ST.anvilMarch) * FPS; for (const m of ANVIL) { const g = m.go8(t);
    const ex = m.k === 5 ? { lean: .1, hips: [0, 0, .06] } : m.k === 8 ? { headPitch: .38 * smooth(22, 26, u) * (1 - smooth(31, 35, u)) } : {};   // (QF5 runs low behind his board; QF8's head goes up to the arrows and comes back to the front)
    runBehindBoard(m, g, t, ex); } }
}
// ---- S10, S11 and S25: five raiders under a volley (ARCHERY S4 `rain` and `peek`; CAMERA S20). The five stand as the end of their block's front rank, bent back along the lens's
// band (an echelon: INVENTIONS); their boards go up over their heads, tipped up toward the arrows, each on his own frame; the plan's tables say which shaft goes into which board,
// the snow, or the man who let his board down; each shaft is IN what it hits and rides it; a board that takes a shaft jolts its man; the men beside the fallen answer, no two alike.
const EASED_KEYS = ['armL', 'elbowL', 'wristL', 'shrugL', 'armR', 'elbowR', 'wristR', 'shrugR', 'headYaw', 'headPitch', 'headRoll', 'twist'];
function volleyPiece({ id, set, band, names, ids, from, to, way = [1, 0], upAt, shafts, struck, acts = {}, seed = 3 }) {
  const marks = bandMarks(band), figs = names.map(n => CAST[n]), yaw = yawOf(band.face), N = figs.length, P = figs.map(PF), tOf = f => from + f * F;
  // each board over the head, level or tipped up to where the arrows come from (cineSwordFight.aimBoard): the volley's last way, 45 degrees down, turned back and tipped up a little
  const dW = v(way[0] * Math.cos(DOWN), -Math.sin(DOWN), way[1] * Math.cos(DOWN)), nw = dW.clone().negate().add(v(0, .45, 0)).normalize(), rt = [Math.cos(yaw), 0, -Math.sin(yaw)], fw = [-Math.sin(yaw), 0, -Math.cos(yaw)], normal = [nw.x * rt[0] + nw.z * rt[2], nw.y, nw.x * fw[0] + nw.z * fw[2]];
  const HIGH = [p => A.blendPose(p.crouchReady, p.shieldHigh, .75), p => p.shieldHigh, p => A.blendPose(p.shieldHigh, p.shieldCrush, .5), p => A.blendPose(p.ready, p.shieldHigh, .85), p => A.blendPose(p.heroStand, p.shieldHigh, .8)];
  const aimed = figs.map((f, i) => { try { return S.aimBoard(f, add(HIGH[(i + seed) % HIGH.length](P[i]), { headPitch: .12, twist: .2, headYaw: .15 }), { side: 'L', normal, up: [0, 1, 0] }); } catch (e) { console.warn(`${id}: board aim`, e.message); return add(P[i].shieldHigh, {}); } });
  const BASES = [p => A.blendPose(p.ready, p.shieldBrace, .6), p => A.blendPose(p.heroStand, p.shieldBrace, .45), p => p.shieldBrace, p => A.blendPose(p.restStand, p.shieldBrace, .5), p => A.blendPose(p.crouchReady, p.shieldBrace, .55)];
  const IDLES = A.lineup(N, seed, { bases: figs.map((f, i) => BASES[(i + seed) % BASES.length](P[i])), kinds: [['shiftFoot', 'glance'], ['hitch', 'chinUp'], ['adjust', 'lookDown'], ['glance', 'heft'], ['chinUp', 'shiftFoot']], arms: [[.4, .8], [.5, .4], [.6, .7], [.3, .6], [.5, .5]], carry: figs.map(() => ({ L: 'board', R: 'rest' })) });
  const jolts = figs.map(() => []), fallOf = {}, k0 = names.indexOf(struck?.who);
  const markOfFig = (i, t) => { const m = marks[names[i]], a = acts[names[i]]?.step?.(t) ?? [0, 0]; return { x: m.x + a[0], z: m.z + a[1], yaw }; };
  /** Fig i's pose at t (before his fall, if he falls). */
  function qAt(i, t) { const up = smooth(tOf(upAt[i]), tOf(upAt[i]) + 8 * F, t); let q = IDLES[i](t);
    if (up > 0) q = add(A.blendPose(q, aimed[i], up, figs[i], true), { lean: .025 * Math.sin(t * 2.3 + i * 1.7) * up, headYaw: .08 * Math.sin(t * 1.15 + i * 2.1) * up, hips: [0, -.03 * up, 0] });
    const a = acts[names[i]]?.pose?.(t, q, { P: P[i], f: figs[i], aimed: aimed[i] }); if (a) q = a;
    for (const th of jolts[i]) { const u = t - th; if (u < 0 || u > .6) continue; const e = Math.exp(-u * 7); q = add(q, { lean: -.09 * e, headPitch: -.1 * e, hips: [0, -.03 * e, 0], elbowL: .12 * e }); }   // (6 cm back, the elbow gives)
    return q; }
  function poseFig(i, t) { const f = figs[i], fl = fallOf[i], mk = markOfFig(i, Math.min(t, fl?.at ?? t));
    if (fl && t >= fl.at) { const q = fl.fall(t), { x, z, yaw: y2, ...rest } = q, u = (t - fl.at) / (5 * F); if (u < 1) { const k = u * u * (3 - 2 * u); for (const key of EASED_KEYS) { const a = fl.q0[key], b = rest[key]; if (a === undefined || b === undefined) continue; rest[key] = Array.isArray(b) ? b.map((x_, n) => (a[n] ?? 0) + (x_ - (a[n] ?? 0)) * k) : a + (b - a) * k; } }
      D0.act(f, { x, z, yaw: y2, phase: 0, stride: 0 }, t, rest); f.visible = true; return; }
    standOn(f, mk, qAt(i, t), t); }
  const draw = t => { for (let i = 0; i < N; i++) poseFig(i, t); };
  // the man who goes down: struck on his frame, down where he stands (cineActing.collapse), the shaft in his chest
  if (struck && k0 >= 0) { const at = struck.at ?? tOf(struck.f), mk = markOfFig(k0, at), q0 = A.resolve(figs[k0], { ...mk, y: GY }, qAt(k0, at - F)).q;
    fallOf[k0] = { at, q0, fall: A.collapse(figs[k0], { at, kind: struck.kind ?? 'fold', from: qAt(k0, at - F), mark: { ...mk, y: GY }, dir: struck.dir ?? [.6, -.8], ground: GY }) }; }
  // the shafts, solved once on the board (or the chest) as its man holds it on the frame before it arrives
  const made = [], sink = .035, meshIn = (part, at, d) => { const mesh = new T.Mesh(arrowGeo, arrows.material), q = new T.Quaternion().setFromUnitVectors(v(0, 0, 1), d.clone().negate()); mesh.position.copy(part.worldToLocal(at.clone())); mesh.quaternion.copy(part.getWorldQuaternion(new T.Quaternion()).invert().multiply(q)); mesh.visible = false; mesh.userData.compact = false; part.add(mesh); return mesh; };
  const OFFS = [[-.11, .19], [.13, -.16], [.02, .02], [-.14, -.2]]; const nIn = figs.map(() => 0); let nSnow = 0;
  for (const [n, sf] of shafts.entries()) { const th = tOf(sf.f), jit = (hash01(id + n, 5) - .5), down = DOWN + .1 * jit, wy = (() => { const a = Math.atan2(way[1], way[0]) + .12 * (hash01(id + n, 6) - .5); return [Math.cos(a), Math.sin(a)]; })(), d = v(wy[0] * Math.cos(down), -Math.sin(down), wy[1] * Math.cos(down));
    const i = names.indexOf(sf.into);
    if (i >= 0 && sf.body) { draw(th - .5 * F); const f = figs[i]; f.updateMatrixWorld(true); const pt = f.chest.localToWorld(v(.02, .3, -(f.spec?.torso?.size?.[2] ?? .3) / 2)), tip = pt.clone().addScaledVector(d, .10); made.push({ set, th, tip, way: wy, down, kind: 'body', mesh: meshIn(f.chest, tip.clone().addScaledVector(d, -.545), d), fig: f, until: to }); continue; }
    if (i >= 0) { draw(th - .5 * F); const f = figs[i], sh = f.props.shield; if (sh) { f.updateMatrixWorld(true); const face = sh.userData.face ?? .185, off = OFFS[nIn[i]++ % OFFS.length], pt = sh.localToWorld(v(off[0], -face, off[1])), out = sh.localToWorld(v(0, -face - 1, 0)).sub(sh.localToWorld(v(0, -face, 0))).normalize();
        if (d.dot(out) > -.25) d.copy(out).negate().lerp(d, .35).normalize();   // (a shaft that would come at the board's edge is turned onto its face)
        const tip = pt.clone().addScaledVector(d, sink); jolts[i].push(th); made.push({ set, th, tip, way: [d.x / (Math.hypot(d.x, d.z) || 1), d.z / (Math.hypot(d.x, d.z) || 1)], down: Math.asin(clamp(-d.y, -1, 1)), kind: 'board', mesh: meshIn(sh, tip.clone().addScaledVector(d, -.545), d), fig: f, until: to }); continue; } }
    // into the snow among them and before them
    const m = band.M, mk = markOf(m, band.beta), [sx, sz] = mk(-2.1 + 4.2 * hash01(id + n, 7), -(.7 + 1.5 * ((nSnow++ * .37) % 1)));
    made.push({ set, th, tip: v(sx, GY - .12, sz), way: wy, down, kind: 'snow', lean: [(hash01(id + n, 8) - .5) * .5, 0, (hash01(id + n, 9) - .5) * .5], until: 99 }); }
  SHAFTS.push(...made);
  // the engine's arrows of this volley that a scripted shaft has taken the place of, or that would stand in one of the five
  for (const a of VOLLEY_OF[set]) { if (!a.to) continue; if ((a.who && ids.includes(a.who)) || names.some(nm => Math.hypot(a.to[0] - marks[nm].x, a.to[2] - marks[nm].z) < .8)) ARROW_SKIP.add(a); }
  for (const e of made) if (e.kind !== 'board') snow.burst({ t: e.th, at: [e.tip.x, GY, e.tip.z], dir: [0, 0], strength: .5, n: 8, low: .35, size: .4 }, 8);
  return { id, set, names, figs, ids, from, to, marks, draw, made, jolts, fall: fallOf[k0] ?? null, struck: struck ? { ...struck, at: fallOf[k0]?.at } : null,
    drawAt(t) { const on = t >= from - 1e-6 && t < to; if (!on) { for (const e of made) if (e.mesh) e.mesh.visible = false; return; } draw(t); for (const e of made) if (e.mesh) e.mesh.visible = t >= e.th; },
    impacts: made.map(e => ({ t: e.th, weight: e.kind === 'body' ? 2 : 1, stop: 0, at: e.tip.toArray(), dir: [e.way[0], -1, e.way[1]], by: 'an arrow', to: e.fig?.name ?? 'the snow', res: e.kind === 'body' ? 'hit' : 'block' })),
    heads: t => names.map((nm, i) => { const m = markOfFig(i, t); return v(m.x, GY + 1.5, m.z); }) };
}
// S10 and S11: RF5-RF9, the south end of the south block's front rank. The engine strikes rdInf3:0 at 14.37 s: he is RF5, on the plan's frame 26
const FIRST_IDS = ['rdInf3:4', 'rdInf3:3', 'rdInf3:2', 'rdInf3:1', 'rdInf3:0'], T10 = ST.volleyLands, T11 = ST.peek;
const VOLLEY1 = piece('volleyLands', () => { const hit0 = BATTLE.arrows.find(a => a.who === 'rdInf3:0' && a.into === 'body' && a.hitAt > T10 && a.hitAt < T11), at = frameAt(hit0?.hitAt ?? T10 + 26 * F), u10 = t => (t - T10) * FPS, u11 = t => (t - T11) * FPS;
  return volleyPiece({ id: 'volleyLands', set: 'first', band: BANDS.volleyLands, names: ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'], ids: FIRST_IDS, from: T10, to: endOf('peek'), upAt: [2, 6, 0, 4, 8], seed: 3,
    shafts: [{ f: 10, into: 'RF7' }, { f: 12 }, { f: 14, into: 'RF9' }, { f: 17, into: 'RF6' }, { f: 19 }, { f: 21, into: 'RF8' }, { f: 24, into: 'RF7' }, { f: Math.round((at - T10) * FPS), into: 'RF5', body: true }, { f: 29 }, { f: 31, into: 'RF9' }, { f: 34, into: 'RF6' }, { f: 38 }, { f: 41 }, { f: 48 + 4 }, { f: 48 + 9, into: 'RF7' }],
    struck: { who: 'RF5', at, kind: 'fold', dir: [.62, -.78] },
    acts: {
      // RF5 lets his board down a hand to look (f18-f24); it goes past the rim into his chest
      RF5: { pose: (t, q, { P, f }) => { const k = smooth(T10 + 18 * F, T10 + 24 * F, t); return k > 0 ? add(A.blendPose(q, { ...q, ...boardOf(f, 'shieldBrace') }, .7 * k, f, true), { headPitch: .18 * k, hips: [0, 0, -.04 * k] }) : q; } },
      // RF6 beside him: his head to the fallen (f30), down into a crouch under his board (f33); in S11 his head down to RF5, then up over his own rim (f16)
      RF6: { pose: (t, q, { P, f }) => { const hd = smooth(T10 + 30 * F, T10 + 34 * F, t) * (1 - smooth(T11 + 12 * F, T11 + 17 * F, t)), dn = smooth(T10 + 33 * F, T10 + 39 * F, t) * (1 - smooth(T11 + 14 * F, T11 + 20 * F, t)), up = smooth(T11 + 14 * F, T11 + 20 * F, t);
        let p = dn > 0 ? A.blendPose(q, { ...q, ...P.shieldCrush, ...boardOf(f, 'shieldHigh') }, .8 * dn, f, true) : q; if (up > 0) p = A.blendPose(p, P.shieldBrace, .85 * up, f, true); return add(p, { headYaw: -.75 * hd, headPitch: -.3 * hd + .1 * up }); } },
      // RF7: steady under two shafts; he sinks into a crouch as the last come down; S11: crouched under his board, a flinch at a late shaft (f4), then the board down before his chest and up to look over its rim (f14-f21)
      RF7: { pose: (t, q, { P, f }) => { const cr = smooth(T10 + 40 * F, T10 + 47 * F, t) * (1 - smooth(T11 + 8 * F, T11 + 16 * F, t)), fl = smooth(T11 + 4 * F, T11 + 5 * F, t) * (1 - smooth(T11 + 6 * F, T11 + 9 * F, t)), up = smooth(T11 + 8 * F, T11 + 16 * F, t);
        let p = cr > 0 ? add(A.blendPose(q, { ...q, ...P.shieldCrush, ...boardOf(f, 'shieldHigh') }, .9 * cr, f, true), { headPitch: .22 * cr }) : q; if (up > 0) p = add(A.blendPose(p, P.shieldBrace, up, f, true), { hips: [0, 0, -.05 * up], headPitch: .06 * up }); return add(p, { lean: -.1 * fl, hips: [0, -.04 * fl, .03 * fl] }); } },
      // RF8: a step back (f33-f40), his board still up
      RF8: { step: t => { const k = smooth(T10 + 33 * F, T10 + 40 * F, t); return [.38 * k, .1 * k]; }, pose: (t, q) => { const k = smooth(T10 + 33 * F, T10 + 40 * F, t), mid = Math.sin(Math.PI * k); return add(q, { lean: -.1 * mid, hips: [0, -.03 * mid, .02 * mid] }); } },
    } }); });
if (VOLLEY1) hide(FIRST_IDS, T10, endOf('peek'));
// S25: RF10-RF14, the south end of the north block's front rank. The engine strikes none of the five: RF12 is struck as the plan writes it (frame 45) and his copy stays out to the end
const SECOND_IDS = ['rdInf1:0', 'rdInf1:1', 'rdInf1:2', 'rdInf1:3', 'rdInf1:4'], T25 = ST.volley2Lands;
const VOLLEY2 = piece('volley2Lands', () => { const at = frameAt(T25 + 45 * F);
  return volleyPiece({ id: 'volley2Lands', set: 'second', band: BANDS.volley2Lands, names: ['RF10', 'RF11', 'RF12', 'RF13', 'RF14'], ids: SECOND_IDS, from: T25, to: endOf('volley2Lands'), upAt: [3, 9, 12, 0, 6], seed: 9,
    shafts: [{ f: 38, into: 'RF13' }, { f: 39 }, { f: 40, into: 'RF11' }, { f: 43, into: 'RF10' }, { f: 44 }, { f: 45, into: 'RF12', body: true }, { f: 47, into: 'RF14' }, { f: 49, into: 'RF13' }, { f: 50 }, { f: 52, into: 'RF11' }, { f: 55, into: 'RF10' }, { f: 57 }, { f: 58, into: 'RF14' }],
    struck: { who: 'RF12', at, kind: 'knees', dir: [.8, .6] },
    acts: {
      // (the first seconds: each looks up at the volley coming)
      RF10: { pose: (t, q, { P, f }) => { const dk = smooth(T25 + 46 * F, T25 + 49 * F, t); return dk > 0 ? add(A.blendPose(q, { ...q, ...P.shieldCrush, ...boardOf(f, 'shieldHigh') }, .9 * dk, f, true), { headPitch: -.1 * dk }) : add(q, { headPitch: .2 }); } },
      RF11: { pose: (t, q) => { const hd = smooth(T25 + 48 * F, T25 + 52 * F, t); return add(q, { headYaw: -.7 * hd, headPitch: .2 * (1 - hd) - .2 * hd }); } },
      // RF12 turns his head to shout at RF11 (f30) and lets his board swing aside; struck on f45
      RF12: { pose: (t, q, { P, f }) => { const k = smooth(T25 + 28 * F, T25 + 34 * F, t); return k > 0 ? add(A.blendPose(q, { ...q, ...boardOf(f, 'shieldBrace') }, .75 * k, f, true), { headYaw: .7 * k, twist: .2 * k }) : add(q, { headPitch: .15 }); } },
      // RF13: a step across before the fallen man, his board higher (f47)
      RF13: { step: t => { const k = smooth(T25 + 47 * F, T25 + 54 * F, t); return [-.3 * k, -.34 * k]; }, pose: (t, q) => { const k = smooth(T25 + 47 * F, T25 + 54 * F, t), mid = Math.sin(Math.PI * k); return add(q, { hips: [0, 0, -.05 * k + .04 * mid], headPitch: .25 * (1 - k) }); } },
      RF14: { pose: (t, q) => add(q, { headPitch: .22 * (1 - smooth(T25 + 46 * F, T25 + 50 * F, t)) }) },
    } }); });
if (VOLLEY2) { hide(SECOND_IDS, T25, endOf('volley2Lands')); hide(['rdInf1:2'], T25, 99); }
// ---- S39 and S41: five of the rear rank; one turns, the others after him (FACIAL S1, BODY S1); the cut from the saddle onto the man who turned, his three beside him (HORSE S12 `cut5`)
const REAR_IDS = ['rdInf3:60', 'rdInf3:61', 'rdInf3:62', 'rdInf3:63', 'rdInf3:64'].filter(id => id !== TURNER_ID).concat(TURNER_ID);
hide(REAR_IDS, ST.turner, ST.wheel); hide(REAR_IDS, ST.saddleCut, ST.bowl);   // (the man who turns is dead in the engine from the cut: after S41 his copy lies where the engine has him, a metre from where the figure fell)
const TMARK = bandMarks(BANDS.turner), RIDERS_BEAR = { x: 25, z: 45 };   // (what they turn to: the riders coming round the end of the line)
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a)), yawTo = (from, to) => Math.atan2(-(to.x - from.x), -(to.z - from.z));
let CUTTER = null, CUT_TC = null, CUT_POSES = null, cutArm = () => ({}), CUT_FALL = null, CUT_DEPTH = null, CUT_GEO = null;
const TURN_OFF = { x: 0, z: 0 };
const REAR5 = piece('turner', () => { const T0 = ST.turner, C0 = ST.saddleCut, fr = n => T0 + n * F, Y0 = yawOf(BANDS.turner.face);
  const mk = n => TMARK[n], toRiders = n => wrapA(yawTo(mk(n), RIDERS_BEAR) - Y0);   // (the turn that faces the riders, the short way: over the shoulder on their side)
  const pushing = f => add(A.blendPose(PF(f).ready, PF(f).shieldBrace, .7, f, true), { lean: .12 }), braced = f => add(PF(f).shieldBrace, { lean: .04 });
  const men = {
    // TURNER: f6 his eyes, f8 his head, f10-f16 his body round; f24-f36 half a pace toward the riders, his board coming up before him
    TURNER: { f: TURNER, head: [8, 11], body: [10, 16], full: 1, pace: [24, 36, .42], front: pushing(TURNER), back: braced(TURNER) },
    // RF2: pushing with his board; f12 his head, f22 half round
    RF2: { f: RF[2], head: [12, 15], body: [22, 30], full: .5, front: pushing(RF[2]), back: add(A.blendPose(PF(RF[2]).ready, PF(RF[2]).shieldBrace, .5, RF[2], true), { lean: 0 }) },
    // RF3: on his toes, craning at the front; f18 his head over his shoulder; round with his board by f34
    RF3: { f: RF[3], head: [18, 21], body: [24, 34], full: 1, front: add(PF(RF[3]).heroStand, { hips: [0, 0, -.06], headPitch: .12, lean: .08 }), back: braced(RF[3]) },
    // RF1: shoving the man before him; f28 his head round at RF2's shout
    RF1: { f: RF[1], head: [28, 31], body: [99, 100], full: 0, front: add(pushing(RF[1]), { lean: .08, hips: [0, .05, .04] }), back: pushing(RF[1]) },
    // RF4: shouting at the front; he never turns in this shot
    RF4: { f: RF[4], head: [99, 100], body: [99, 100], full: 0, front: add(A.blendPose(PF(RF[4]).heroStand, PF(RF[4]).ready, .5, RF[4], true), { headPitch: .1 }), back: null },
  };
  for (const [n, m] of Object.entries(men)) { m.name = n; m.dy = toRiders(n); m.idle = A.idle(83 + n.length * 7 + n.charCodeAt(2), { base: m.front, kinds: ['shiftFoot', 'heft'], energy: .9, alive: 1.5, arms: .3, carry: { L: 'board', R: 'rest' } });
    m.at39 = t => { const hd = smooth(fr(m.head[0]), fr(m.head[1]), t), bd = smooth(fr(m.body[0]), fr(m.body[1]), t) * m.full, sg = Math.sign(m.dy) || 1, pc = m.pace ? smooth(fr(m.pace[0]), fr(m.pace[1]), t) : 0;
      const yaw = Y0 + m.dy * bd, dir = [-Math.sin(yaw), -Math.cos(yaw)], q0 = m.back ? A.blendPose(m.idle(t), m.back, clamp(bd * 1.2), m.f, true) : m.idle(t);
      const turnHead = clamp(Math.abs(m.dy) * (hd - bd), 0, 1.25) * sg;   // (the head leads the shoulders; the eyes lead the head: the face script)
      return { mark: { x: mk(n).x + dir[0] * (m.pace?.[2] ?? 0) * pc, z: mk(n).z + dir[1] * (m.pace?.[2] ?? 0) * pc, yaw }, q: add(q0, { headYaw: turnHead, lean: -.06 * (hd - bd), ...(m.pace && pc > 0 && pc < 1 ? { hips: [0, 0, .03 * Math.sin(Math.PI * pc)] } : {}) }) }; }; }
  // S41's marks: the man who turned where S39 left him; RF1 on his S39 mark; RF2 has set his board beside him, on the side away from the rider's lane (the plan's S39 mark stood in the lane: the delivery)
  const endT = men.TURNER.at39(ST.wheel - F), W = { x: endT.mark.x, z: endT.mark.z };
  return { men, W, yawT: endT.mark.yaw, Y0 }; });
function drawRear39(t) { if (!REAR5 || !(t >= ST.turner - 1e-6 && t < ST.wheel)) return; for (const m of Object.values(REAR5.men)) { const o = m.at39(t); standOn(m.f, o.mark, o.q, t); } }
// the cut: the battle's first blade from a saddle into the rear rank (STRIKE.cut), on full figures. The rider is a full mount on his copy's track, moved so that his blade comes
// down on the man where S39 left him (the band's mark is up to a metre from his copy's place: the change is on a cut); the arm is aimed until the blade's last tenth is at the top
// of the man's head (the horse test's solve), the rider's line then set so that it lands there, and the man moved (a few cm) until the blade is 3-7 cm in him; he goes down where he stands
const turnerQ41 = t => { const m = REAR5.men.TURNER, brace = CUT_TC ? smooth(CUT_TC - 1.0, CUT_TC - .35, t) : 0; let p = A.blendPose(m.idle(t), m.back, 1, m.f, true); p = A.blendPose(p, { ...p, ...PF(TURNER).shieldBrace }, .8 * brace, TURNER, true);
  if (CUTTER) { const h = CUTTER.path.sample(Math.min(t, CUT_TC ?? t)), to = yawTo({ x: REAR5.W.x + TURN_OFF.x, z: REAR5.W.z + TURN_OFF.z }, h), d = wrapA(to - REAR5.yawT); p = add(p, { headYaw: clamp(d * .85, -1, 1) }); } return p; };
function poseTurner41(t) { TURNER.visible = true; if (CUT_FALL && t >= CUT_TC) { const q = CUT_FALL(t), { x, z, yaw, ...rest } = q; D0.act(TURNER, { x, z, yaw, phase: 0, stride: 0 }, t, rest); return; }
  standOn(TURNER, { x: REAR5.W.x + TURN_OFF.x, z: REAR5.W.z + TURN_OFF.z, yaw: REAR5.yawT }, turnerQ41(t), t); }
piece('saddleCut: the solve', () => { if (!STRIKE.cut || !REAR5) return; const tc = CUT_TC = frameAt(STRIKE.cut.t), id = BATTLE.men[STRIKE.cut.by].id, a0 = ST.saddleCut, b0 = ST.bowl, keys0 = RIDERS.track(id, a0 - 1.2, b0 + .8);
  const a = CUTTER = RIDERS.assign({ id, side: 'qi', from: a0, to: b0, hands: 'left', carry: false, keys: keys0, extra: t => cutArm(t) }); if (!a) throw new Error('no free mount for the cutter');
  const sideOf = () => { const st = a.path.sample(tc), rx = Math.cos(st.yaw), rz = -Math.sin(st.yaw); return { st, rx, rz, side: Math.sign((REAR5.W.x + TURN_OFF.x - st.x) * rx + (REAR5.W.z + TURN_OFF.z - st.z) * rz) || 1 }; };
  const bladeAt = () => { a.horse.pose(a.path.at(tc)); a.mount.put(a.mount.keys(a.path.at(tc), { hands: 'left', path: a.path, extra: CUT_POSES.hit })); a.rider.updateMatrixWorld(true); return a.rider.props.weapon.localToWorld(v(0, a.rider.props.tip.position.y * .9, 0)); };
  let { side } = sideOf(); const body = side > 0 ? { lean: .2, twist: .3, tilt: -.5 } : { lean: .2, twist: -.2, tilt: .22 }, thru = o => (side > 0 ? null : [o[0] * 1.15, o[1] - .2, -.55]); let out = [.5 * side, -.85, .16];
  poseTurner41(tc); TURNER.updateMatrixWorld(true); const topOf = () => TURNER.head.localToWorld(v(0, .6, 0)), want = topOf().y - .05;
  for (let n = 0; n < 8; n++) { CUT_POSES = cutPoses(a.rider, out, body, thru(out)); const err = bladeAt().y - want; if (Math.abs(err) < .03) break; out = [out[0], out[1] - err / 1.6, out[2]]; }
  // the rider's line is moved so that the blade's last tenth is over the man's head
  { const at = bladeAt(), h = topOf(), dx = h.x - at.x, dz = h.z - at.z; RIDERS.repath(a, keys0.map(([t, x, z]) => [t, x + dx, z + dz])); CUT_GEO = { moved: [+dx.toFixed(2), +dz.toFixed(2)] }; }
  const { rx, rz } = sideOf(); side = sideOf().side;
  // (the builder: his place is SEARCHED across the rider's lane and along it for the blade 3-7 cm in him, as near its middle as it comes; the current film's steps toward the rider did
  // not close on this pair: the blade stayed 8 cm over his head)
  { const fx = -Math.sin(sideOf().st.yaw), fz = -Math.cos(sideOf().st.yaw), base = { ...TURN_OFF }; let best = null; bladeAt();
    for (let i = -14; i <= 10; i++) for (let j = -3; j <= 3; j++) { TURN_OFF.x = base.x + rx * side * i * .05 + fx * j * .1; TURN_OFF.z = base.z + rz * side * i * .05 + fz * j * .1; poseTurner41(tc); TURNER.updateMatrixWorld(true); const c = S.contact(a.rider, TURNER, { hands: false }); if (!Number.isFinite(c.depth)) continue;
      const cost = (c.depth >= .03 && c.depth <= .07 ? 0 : Math.abs(c.depth - .05) * 20) + Math.abs((c.along ?? .9) - .55) + .02 * Math.hypot(i * .05, j * .1); if (!best || cost < best.cost) best = { cost, x: TURN_OFF.x, z: TURN_OFF.z, depth: c.depth, part: c.part, along: c.along ?? null }; }
    if (best) { TURN_OFF.x = best.x; TURN_OFF.z = best.z; CUT_DEPTH = { depth: +best.depth.toFixed(3), part: best.part, along: best.along, cost: +best.cost.toFixed(2) }; } else { TURN_OFF.x = base.x; TURN_OFF.z = base.z; } }
  cutArm = cutAt(a.rider, CUT_POSES, tc);
  const st = a.path.sample(tc), W = { x: REAR5.W.x + TURN_OFF.x, z: REAR5.W.z + TURN_OFF.z };
  CUT_FALL = A.collapse(TURNER, { at: tc, kind: 'fold', from: turnerQ41(tc), mark: { ...W, yaw: REAR5.yawT, y: GY }, dir: [-Math.sin(st.yaw), -Math.cos(st.yaw)], ground: GY });
  const f = [-Math.sin(st.yaw), -Math.cos(st.yaw)]; CUT_GEO = { ...CUT_GEO, W, f, side: (W.x - st.x) * rx + (W.z - st.z) * rz, st: { x: st.x, z: st.z } }; });
// S41: the three beside him. RF1 lifts his sword at the next rider, then turns and runs; RF2 beside him behind his board starts back a step and backs away; RF3 breaks and runs into his own block, looking back once
const REAR41 = piece('saddleCut: his three', () => { if (!REAR5 || !CUT_GEO?.W) return null; const C0 = ST.saddleCut, fr = n => C0 + n * F, W = CUT_GEO.W, f = CUT_GEO.f, sg = Math.sign(CUT_GEO.side) || -1, r = [-f[1] * sg, f[0] * sg];   // (r: from the rider's lane toward the man and beyond)
  const P1 = PF(RF[1]), P2 = PF(RF[2]), m1 = TMARK.RF1, m3 = TMARK.RF3, yawR = REAR5.yawT;
  const lift = { ...P1.ready, ...A.reach(RF[1], P1.ready, { side: 'R', toward: [.15, .7, .7], extend: .9, blade: [.1, .8, .55] }) };
  const run1 = route([[fr(17), m1.x, m1.z], [fr(20), m1.x, m1.z], [fr(58), m1.x + r[0] * 3.2 + f[0] * 4.6, m1.z + r[1] * 3.2 + f[1] * 4.6]], { leg: RF[1] });
  // (2026-12-16, the scout's INTO: 2 m beyond the man and 0.55 m along the lane RF2 stood on RF1's band mark, their heads 22-26 cm in each other: his place is the first
  // of these along the lane that keeps 1.6 m from RF1, where RF1 stands and as he runs off, and from RF2's own backing away)
  const bkOf = t => smooth(fr(18), fr(24), t) * .45 + smooth(fr(26), fr(44), t) * 1.1, at1 = t => (t < fr(20) ? m1 : run1(t)), m2 = [.55, 1.4, -1.0, 2.2, -1.8].map(k => ({ x: W.x + r[0] * 2.0 + f[0] * k, z: W.z + r[1] * 2.0 + f[1] * k })).map(c => { let d = Infinity; for (let n = 0; n <= 58; n += 2) { const t = fr(n), p = at1(t), bk = bkOf(t); d = Math.min(d, Math.hypot(c.x + r[0] * bk * .6 + f[0] * bk * .8 - p.x, c.z + r[1] * bk * .6 + f[1] * bk * .8 - p.z)); } return { ...c, d }; }).find((c, i, all) => c.d >= 1.6 || i === all.length - 1);
  const run3 = route([[C0 - .4, m3.x - f[0] * .6, m3.z - f[1] * .6], [fr(16), W.x + r[0] * 2.6 + f[0] * 2.4, W.z + r[1] * 2.6 + f[1] * 2.4], [fr(40), W.x + r[0] * 5.6 + f[0] * 4.4, W.z + r[1] * 5.6 + f[1] * 4.4]], { leg: RF[3] });
  const idle1 = A.idle(91, { base: A.blendPose(P1.ready, P1.shieldBrace, .5, RF[1], true), kinds: ['shiftFoot', 'heft'], energy: .9, alive: 1.5 }), idle2 = A.idle(93, { base: P2.shieldBrace, kinds: ['shiftFoot', 'hitch'], energy: .9, alive: 1.5, carry: { L: 'board', R: 'rest' } });
  return t => {
    // RF1
    { const g = run1(t); if (t >= fr(20) && (g.stride ?? 0) > .02) { const rs = A.runStyle(g, { carry: 'weapon', who: { phase: 1.1, cadence: 1.03 } }); D0.act(RF[1], g, t, rs); RF[1].visible = true; } else standOn(RF[1], { ...m1, yaw: yawR + .2 }, A.blendPose(idle1(t), lift, smooth(fr(0), fr(6), t) * (1 - smooth(fr(14), fr(19), t)), RF[1], true), t); }
    // RF2: beside the man, his board set; from f18 a start, a step back, then backing away behind his board
    { const bk = bkOf(t), st = smooth(fr(18), fr(20), t) * (1 - smooth(fr(21), fr(26), t)); standOn(RF[2], { x: m2.x + r[0] * bk * .6 + f[0] * bk * .8, z: m2.z + r[1] * bk * .6 + f[1] * bk * .8, yaw: yawR - .15 }, add(idle2(t), { lean: -.16 * st, headPitch: .12 * st, hips: [0, -.03 * st, .02 * Math.abs(Math.sin(bk * 5))] }), t); }
    // RF3: runs across before the horse into his own block, looking back once at f10
    { const g = run3(t), gl = smooth(fr(8), fr(11), t) * (1 - smooth(fr(14), fr(18), t)), rs = A.runStyle(g, { carry: 'shield', weight: 1, who: { phase: 2.3, cadence: .97 } }); D0.act(RF[3], g, t, { ...rs, headYaw: -.9 * gl * sg, twist: (rs.twist ?? 0) - .2 * gl * sg }); RF[3].visible = t < fr(40); }
  }; });
function drawRear41(t) { if (!(t >= ST.saddleCut - 1e-6 && t < ST.bowl) || !REAR5) return; poseTurner41(t); if (TURNER.props.weapon) TURNER.props.weapon.visible = !(CUT_TC && t >= CUT_TC + 4 * F); REAR41?.(t); }
// ---- S42: bowled over (HORSE S12 `bowl8`): BW stands braced, turned to the horse coming at him, and its shoulder throws him (a horse throws a man; no blade does). The engine's
// blow is staged on S42's frame 4 (strikeBlows: the rider's track read late); RF6 throws himself aside and comes up running, RF7, brushed, is turned two steps round
let BOWL = null;
piece('bowl', () => { if (!STRIKE.bowl) return; const tb = STRIKE.bowlAt, dl = STRIKE.bowlDelay, by = BATTLE.men[STRIKE.bowl.by].id, B0 = ST.bowl, fr = n => B0 + n * F, h = BATTLE.horseOf(by, STRIKE.bowl.t), w0 = BATTLE.where(BOWLED_ID, STRIKE.bowl.t), P = PF(BW);
  const hf = [-Math.sin(h.yaw), -Math.cos(h.yaw)], hr = [Math.cos(h.yaw), -Math.sin(h.yaw)], hs = Math.sign((w0.x - h.x) * hr[0] + (w0.z - h.z) * hr[1]) || 1;
  // (he stands at the horse's SHOULDER, 0.95 m ahead of its middle and 0.78 m to his own side of its line, as bowl8 has him: on its line the horse's head went into his chest)
  const w = { x: h.x + hf[0] * .95 + hr[0] * hs * .78, z: h.z + hf[1] * .95 + hr[1] * hs * .78 }, yaw = Math.atan2(-(h.x - hf[0] * 3 - w.x), -(h.z - hf[1] * 3 - w.z));
  const r0 = A.resolve(BW, { x: w.x, z: w.z, yaw, y: GY }, P.shieldBrace);
  const fall = S.knockdown(BW, { at: tb, from: [w.x, w.z], dir: hf, dist: 1.9, apex: .4, slide: .5, ground: GY, yaw, air: 10, from0: { x: r0.x, z: r0.z, yaw: r0.yaw, y: GY, ...r0.q } });
  const mount = RIDERS.assign({ id: by, side: 'qi', from: B0, to: ST.pullUp, hands: 'left', keys: RIDERS.track(by, B0 - 1.2 - dl, ST.pullUp + .8 - dl).map(([t, x, z]) => [+(t + dl).toFixed(3), x, z]) });
  hide([BOWLED_ID], ST.saddleCut, ST.pullUp); hide([by], ST.saddleCut, B0);   // (the man and the rider are theirs from S41's first frame: the engine's blow falls inside S41, off its lens)
  // RF6 beside him on his side of the lane; RF7 across the lane, by the horse's other shoulder
  const m6 = { x: w.x + hr[0] * hs * 1.25 - hf[0] * .35, z: w.z + hr[1] * hs * 1.25 - hf[1] * .35 }, m7 = { x: h.x + hf[0] * 1.5 - hr[0] * hs * 1.25, z: h.z + hf[1] * 1.5 - hr[1] * hs * 1.25 }, P6 = PF(RF[6]), P7 = PF(RF[7]);
  const run6 = route([[fr(12), m6.x + hr[0] * hs * 1.3, m6.z + hr[1] * hs * 1.3], [fr(14), m6.x + hr[0] * hs * 1.3, m6.z + hr[1] * hs * 1.3], [fr(44), m6.x + hr[0] * hs * 5.5 - hf[0] * 2.5, m6.z + hr[1] * hs * 5.5 - hf[1] * 2.5]], { leg: RF[6] });
  const others = t => { const dg = smooth(fr(4), fr(9), t), up = smooth(fr(12), fr(16), t), g = run6(t);
    if (t >= fr(14) && (g.stride ?? 0) > .02) { D0.act(RF[6], g, t, A.runStyle(g, { carry: 'shield', weight: 1, who: { phase: .7 } })); RF[6].visible = true; }
    else standOn(RF[6], { x: m6.x + hr[0] * hs * 1.3 * dg, z: m6.z + hr[1] * hs * 1.3 * dg, yaw: yaw + .25 * hs }, add(A.blendPose(P6.shieldBrace, P6.crouchReady, dg * (1 - up), RF[6], true), { lean: .3 * dg * (1 - up), roll: -.28 * hs * dg * (1 - up), headYaw: .3 * hs * dg }), t);
    const tn = smooth(fr(5), fr(14), t); standOn(RF[7], { x: m7.x - hr[0] * hs * .55 * tn + hf[0] * .35 * tn, z: m7.z - hr[1] * hs * .55 * tn + hf[1] * .35 * tn, yaw: yaw - .2 * hs - 1.7 * hs * tn }, add(A.blendPose(P7.shieldBrace, P7.ready, tn, RF[7], true), { lean: -.14 * Math.sin(Math.PI * tn), headYaw: .5 * hs * tn, hips: [0, 0, .04 * Math.sin(Math.PI * tn)] }), t); };
  BOWL = { fig: BW, tb, w, yaw, P, dir: hf, hs, by, fall, mount, others, geo: { w, f: hf, side: hs } }; });
function drawBowl(t) { if (!BOWL || !(t >= ST.bowl - 1e-6 && t < ST.pullUp)) return; const f = BOWL.fig; f.visible = true;
  if (t >= BOWL.tb) { const q = BOWL.fall(t), { x, z, yaw, ...rest } = q; D0.act(f, { x, z, yaw, phase: 0, stride: 0 }, t, rest); } else standOn(f, { x: BOWL.w.x, z: BOWL.w.z, yaw: BOWL.yaw }, BOWL.P.shieldBrace, t);
  BOWL.others(t); }
// ---- S43: pulled up among them (HORSE S5 `stop` and `rear`, S12 `held5`): QR3 stops on sliding hinds and rears, his sword straight up; QR4 pulls up beyond him, his sword arm out at
// the men who run; RF6 backs before the forelegs, lets his sword fall, throws his board arm up, then turns and runs; RF7 runs across the lens, looking back once
let REAR = null, REAR2 = null, REAR_FOOT = null;
piece('pullUp', () => { const used = [CUTTER?.id, BOWL?.by].filter(Boolean), P0 = ST.pullUp, fr = n => P0 + n * F;
  let RR = null, RR2 = null; for (let n = 0; n < 8 && !RR; n++) { const c = rearOf(BATTLE, { skip: used, n }); if (!c) break; if (c.stop[0] > 12) RR = c; }   // (behind the block, on the ground its men run over as they break: a rider nearer stopped inside the pressed fronts)
  RR ??= rearOf(BATTLE, { skip: used }); if (!RR) return;
  for (let n = 0; n < 8 && !RR2; n++) { const c = rearOf(BATTLE, { skip: [...used, RR.id], n }); if (!c) break; const d = Math.hypot(c.stop[0] - RR.stop[0], c.stop[1] - RR.stop[1]); if (d > 2.4 && d < 7) RR2 = c; }
  // (the plan's frames: he gallops in on f0-f4, stops on sliding hinds on f5-f19, the forelegs come up on f23-f31 and the rear is held to the cut; the second rider stops by f30)
  const stopKeys = (id, f0, f1) => { const keys = RIDERS.track(id, P0 - 1.4, fr(f0) - .19), h = BATTLE.horseOf(id, fr(f0)), fw = [-Math.sin(h.yaw), -Math.cos(h.yaw)], run = Math.max(1.2, h.speed * (f1 - f0) * F * .5), stand = [h.x + fw[0] * run, h.z + fw[1] * run]; keys.push([+fr(f0).toFixed(3), h.x, h.z], [+fr(f1).toFixed(3), stand[0], stand[1], { stop: true }], [+(ST.rout + 1.2).toFixed(3), stand[0], stand[1]]); return { keys, stand, fwd: fw }; };
  const K1 = stopKeys(RR.id, 5, 19); RR = { ...RR, keys: K1.keys, stop: K1.stand, fwd: K1.fwd, skids: [[fr(6), fr(19)]], rears: [{ at: fr(23), up: 9, hold: 16, down: 7 }] };
  if (RR2) { const K2 = stopKeys(RR2.id, 14, 30); RR2 = { ...RR2, keys: K2.keys, stop: K2.stand, fwd: K2.fwd, skids: [[fr(18), fr(30)]] }; }
  let ARM = null; REAR = RIDERS.assign({ id: RR.id, side: 'qi', from: P0, to: ST.rout, hands: 'left', keys: RR.keys, skids: RR.skids, rears: RR.rears,
    extra: t => { const f = REAR.rider; ARM ??= { carry: cutPoses(f, [1, 0, 0]).carry, up: A.reach(f, {}, { side: 'R', toward: [.12, 1, .08], extend: 1, blade: 'arm' }) }; const k = smooth(fr(21), fr(29), t); return { ...A.blendPose(ARM.carry, { ...ARM.carry, ...ARM.up }, k, f, true), headYaw: .5 * k }; } });
  if (REAR) REAR.geo = RR;
  if (RR2) { let ARM2 = null; REAR2 = RIDERS.assign({ id: RR2.id, side: 'qi', from: P0, to: ST.rout, hands: 'left', keys: RR2.keys, skids: RR2.skids, rears: [],
    extra: t => { const f = REAR2.rider; ARM2 ??= { carry: cutPoses(f, [1, 0, 0]).carry, out: A.reach(f, { twist: .2 }, { side: 'R', toward: [.55, .1, .82], extend: 1, blade: 'arm' }) }; const k = smooth(fr(20), fr(27), t); return A.blendPose(ARM2.carry, { ...ARM2.carry, ...ARM2.out }, k, f, true); } }); }
  // the two on foot, 2.5 m before his horse
  const S5 = RR.stop, f5 = RR.fwd, l5 = [f5[1], -f5[0]], yawBack = Math.atan2(f5[0], f5[1]), P6 = PF(RF[6]), P7 = PF(RF[7]);   // (they face the horse)
  const a6 = { x: S5[0] + f5[0] * 3.4 + l5[0] * .35, z: S5[1] + f5[1] * 3.4 + l5[1] * .35 }, a7 = { x: S5[0] + f5[0] * 2.3 - l5[0] * 1.15, z: S5[1] + f5[1] * 2.3 - l5[1] * 1.15 };
  const sw = [-.707, .707], sd = Math.sign(l5[0] * sw[0] + l5[1] * sw[1]) || 1, toLens = [l5[0] * sd, l5[1] * sd];   // (the lens's side: the south-west)
  const run6 = route([[fr(29), a6.x + f5[0] * .9, a6.z + f5[1] * .9], [fr(31), a6.x + f5[0] * .9, a6.z + f5[1] * .9], [fr(60), a6.x + f5[0] * 6 - toLens[0] * 2, a6.z + f5[1] * 6 - toLens[1] * 2]], { leg: RF[6] });
  // (2026-12-16, the scout's INTO: on his straight line across he ran through RF6, backing before the forelegs, their heads 26 cm in each other: he crosses nearer the horse
  // than RF6, then away, and RF6 stands 3.4 m before the horse, was 2.7: at 2.7 his board, held up before him, was 12 cm in RF7 as he crossed)
  const via7 = { x: a7.x + toLens[0] * 2.4 - f5[0] * .3, z: a7.z + toLens[1] * 2.4 - f5[1] * .3 };
  const run7 = route([[fr(2), a7.x, a7.z], [fr(4), a7.x, a7.z], [fr(16), via7.x, via7.z], [fr(34), a7.x + f5[0] * 2.5 + toLens[0] * 5.5, a7.z + f5[1] * 2.5 + toLens[1] * 5.5]], { leg: RF[7] });
  const idle6 = A.idle(97, { base: add(A.blendPose(P6.ready, P6.shieldBrace, .6, RF[6], true), { lean: -.06 }), kinds: ['shiftFoot'], energy: 1, alive: 1.6 }), boardUp = add(P6.shieldHigh, { lean: -.22, headPitch: .25, hips: [0, -.05, .06] });
  REAR_FOOT = t => {
    { const g = run6(t), back = smooth(fr(0), fr(20), t), up = smooth(fr(23), fr(27), t); if (t >= fr(31) && (g.stride ?? 0) > .02) { D0.act(RF[6], g, t, A.runStyle(g, { carry: 'shield', weight: 1, who: { phase: 1.9 } })); RF[6].visible = true; }
      else standOn(RF[6], { x: a6.x + f5[0] * .9 * back, z: a6.z + f5[1] * .9 * back, yaw: yawBack }, add(A.blendPose(idle6(t), boardUp, up, RF[6], true), { hips: [0, 0, .03 * Math.abs(Math.sin(back * 6.3))] }), t);
      if (RF[6].props.weapon) RF[6].props.weapon.visible = t < fr(12); }   // (he lets his sword fall)
    { const g = run7(t), gl = smooth(fr(12), fr(15), t) * (1 - smooth(fr(18), fr(22), t)); if (t >= fr(4) && (g.stride ?? 0) > .02) { const rs = A.runStyle(g, { carry: 'shield', weight: 1, who: { phase: .4, cadence: 1.04 } }); D0.act(RF[7], g, t, { ...rs, headYaw: .95 * gl, twist: (rs.twist ?? 0) + .2 * gl }); RF[7].visible = t < fr(34); } else standOn(RF[7], { ...a7, yaw: yawBack }, add(P7.shieldBrace, { lean: -.1 }), t); }
  }; });
function drawPullUp(t) { if (!(t >= ST.pullUp - 1e-6 && t < ST.rout)) return; REAR_FOOT?.(t); }
// ---- S45: the last of the rout (CROWD S8): RF10 (the lens's), RF11 and RF13, three of the rout abreast, each his own run and his own looks back; two of the hammer's riders behind them
let RUNNERS = []; const ROUT0 = routOf(BATTLE, GY), RUNNER_IDS = new Set();
piece('lastOfRout: the three', () => { const T0 = ST.lastOfRout - .6, T1 = ST.haldorEnd + .3, tp = ST.lastOfRout + .8, u = ROUT0.dir, L0 = ROUT0.list(tp), FIGS = [RF[10], RF[11], RF[13]];
  const along = f => f.x * u[0] + f.z * u[1], lat = f => -f.x * u[1] + f.z * u[0]; let pick = [], best = Infinity;
  for (const o of L0) { const near = L0.filter(q => Math.abs(along(q) - along(o)) <= 2.0).sort((p, q) => lat(p) - lat(q)); for (let i = 0; i + 2 < near.length; i++) for (let j = i + 1; j + 1 < near.length; j++) for (let k = j + 1; k < near.length; k++) { const tri = [near[i], near[j], near[k]]; if (lat(tri[1]) - lat(tri[0]) < 1.6 || lat(tri[2]) - lat(tri[1]) < 1.6 || lat(tri[2]) - lat(tri[0]) > 6 || !tri.includes(o)) continue; const al = tri.map(along), sc = Math.max(...al) - Math.min(...al) + .03 * Math.min(...al); if (sc < best) { best = sc; pick = [tri[1], tri[0], tri[2]]; } } }
  if (pick.length < 3) pick = [...L0].sort((p, q) => along(p) - along(q)).slice(0, 3);
  RUNNERS = pick.map((o, k) => { const keys = []; for (let t = T0; t <= T1 + 1e-6; t += .2) { const f = ROUT0.list(t).find(q => q.id === o.id); keys.push([+t.toFixed(3), f.x, f.z]); } RUNNER_IDS.add(o.id);
    return { id: o.id, fig: FIGS[k], go: route(keys, { leg: FIGS[k] }), carry: ['weapon', 'pump', 'shield'][k] }; }); });
const RUN_WHO = A.groupRun(3, 37), glanceAt = (t, a, len = .42) => smooth(a, a + 5 * F, t) * (1 - smooth(a + len, a + len + 6 * F, t)), LR = ST.lastOfRout;
// (RF10 looks back once on frames 23-36 and drives harder; RF11 on 18-24 and, longer, on 47-62; RF13, his head down until then, looks round at the riders on 52-67)
const RUN_ACT = [t => { const g = glanceAt(t, LR + 23 * F, .33); return { headYaw: .95 * g, twist: .22 * g }; }, t => { const g = Math.max(glanceAt(t, LR + 18 * F, .1), glanceAt(t, LR + 47 * F, .4)); return { headYaw: -.9 * g, twist: -.2 * g }; }, t => { const g = glanceAt(t, LR + 52 * F, .4); return { headPitch: -.16 * (1 - g), headYaw: -.7 * g, twist: -.15 * g }; }];
const RUN_PROPS = [[true, false], [false, false], [false, true]];   // (RF10 his sword still, RF11 nothing, RF13 his board on his arm)
function drawRunners(t) { const on = t >= LR - 1e-6 && t < ST.haldorEnd; RUNNERS.forEach((r, i) => { for (const [key, show] of [['weapon', RUN_PROPS[i][0]], ['shield', RUN_PROPS[i][1]]]) if (r.fig.props[key]) r.fig.props[key].visible = on ? show : true; if (!on) return; r.fig.visible = true; const w = r.go(t), rs = A.runStyle(w, { carry: r.carry, weight: 1, who: RUN_WHO[i] }), ac = RUN_ACT[i](t); D0.act(r.fig, w, t, { ...rs, ...ac, tilt: (rs.tilt ?? 0) + (ac.tilt ?? 0), headPitch: (rs.headPitch ?? 0) + (ac.headPitch ?? 0) }); }); }
// ------------------------------------------------------------------ the clocks (the plan's 2.8) and the lenses (section 4; hammerAnvilShots.js)
const FIGHT_IMPACTS = DU.blows.map(b => ({ t: b.at, weight: b.weight ?? 2, by: b.by.name, to: b.to?.name, at: b.point, dir: b.dir ?? [1, 0, 0], on: b.on, res: b.on === 'body' ? 'hit' : 'block', felt: b.on !== 'air' }));
// the blows the lens is kicked by (impactCam) and the clock stopped on (hitStop, 3 frames, caught up): the blade into the champion's board (S15), the first cut of the horses'
// pass (S19), the arrow into the rider (S22), the cut from the saddle (S41), the horse's shoulder (S42). None on steel, a board or a dodge in the fights (fightTier).
const RIDE_IMPACTS = {
  joust: [{ t: JOUSTED.tc, weight: 3, at: JOUSTED.blow.point, dir: [1, 0, 0], by: JQ.name, to: JR.name, res: 'block', hero: true }],
  fall: [{ t: JOUSTED.fall.land, weight: 2, stop: 0, at: [JOUSTED.fall.spot[0], GY + .2, JOUSTED.fall.spot[2]], dir: [0, -1, 0], by: JR.name, to: 'the ground', res: 'hit' }],
  clash: CL?.impacts ?? [],
  chase: CHASED.impacts,
  cut: CUT_TC && CUTTER && CUT_GEO?.W ? [{ t: CUT_TC, weight: 3, at: [CUT_GEO.W.x, GY + 1.7, CUT_GEO.W.z], dir: [0, -1, 0], by: CUTTER.rider.name, to: TURNER.name, res: 'hit', hero: true }] : [],
  bowl: BOWL ? [{ t: BOWL.tb, weight: 3, at: [BOWL.w.x, GY + 1.2, BOWL.w.z], dir: [BOWL.dir[0], 0, BOWL.dir[1]], by: 'a horse', to: BOWL.fig.name, res: 'hit' }] : [],
};
// One scene clock WARP(t) = HSTOP(SLOW(t)): bodies, copies, horses, arrows, snow and the engine are read at it; the lens's own move, the cut list, the captions, the look and
// the sound keep film time. Slow motion, once: the cut that decides the last fight (S37, S38), 15 film frames at a fifth by the sword-fight test's own keys moved to the film
// (DU.slow); the 0.4 s it costs is given back on the cut into S39.
const AFTER_FIGHTS = endOf('f3c');
const SLOW = timeRamp([...DU.slow.keys, { t: AFTER_FIGHTS, rate: 1, cut: true, back: -DU.slow.lost }]);
const HSTOP = hitStop([...RIDE_IMPACTS.joust, ...RIDE_IMPACTS.clash.filter(i => i.hero), ...RIDE_IMPACTS.chase.filter(i => i.hero), ...RIDE_IMPACTS.cut, ...RIDE_IMPACTS.bowl]), WARP = Object.assign(t => HSTOP(SLOW(t)), { stops: HSTOP.stops, slow: SLOW.keys });
const QM = MEASURE(1.42), RM = MEASURE(1.22);
const CAMS = createCams(BATTLE, { GY, joust: { paths: JOUSTED.paths, t: JOUSTED.tc, land: JOUSTED.fall.land ?? null, spot: [JOUSTED.fall.spot[0], JOUSTED.fall.spot[2]] }, warp: WARP, rideImpacts: RIDE_IMPACTS,
  chase: { spot: [CHASED.spot[0], CHASED.spot[2]], victimAt: t => CHASED.paths.victim.sample(t) }, archerAt: t => CHASED.paths.archer.sample(t), anvilAt,
  strikeAt: { cut: CUT_GEO?.W ? { w: CUT_GEO.W, f: CUT_GEO.f, side: CUT_GEO.side } : null, bowl: BOWL?.geo ?? null }, pullUp: REAR?.geo ?? null,
  landings: { first: VOLLEY1?.impacts ?? [], second: VOLLEY2?.impacts ?? [], secondHit: VOLLEY2?.struck?.at ?? null,
    // (S25: where the shafts that are coming are, on the leg onto the boards: the lens looks at their middle while it is up)
    skyAt: t => { let x = 0, y = 0, z = 0, n = 0; for (const s of SHAFTS) { if (s.set !== 'second') continue; const tau = s.th - t; if (!(tau > .05 && tau < LEAD_S)) continue; const L = landingAt(s.tip, s.way, tau, s.down); x += L.p.x; y += L.p.y; z += L.p.z; n++; } return n >= 2 ? v(x / n, y / n, z / n) : null; } } });
ROUT = CAMS.rout?.rout ?? null;
// S19: HORSE S11 `clash7`'s lens, kicked by the cuts and the falls
if (CL) CAMS.cavClash = impactCam(CL.cam(QM), RIDE_IMPACTS.clash);
// The lenses that are solved on posed figures (cineShots.frameFor): each figure is put in the pose of the frame the lens is made for, the lens is found once, and its move is
// laid over it (pushIn, truck), so the camera is a pure function of t.
const framed = (id, at, pose, make) => piece(`${id}: the lens`, () => { pose(at); for (const f of ALL_FIGS) if (f.visible) f.updateMatrixWorld(true); const c = make(); if (!c?.pos) throw new Error('frameFor gave no camera'); return c; });
// S02 (R1; CROWD S2): from below his chin on his right, the sun behind the lens; a push of 8 % a second with an arc
{ const c = framed('haldorFace', ST.haldorFace + .4, drawHaldor, () => frameFor(haldor, { size: 2.3, height: 'chest', side: 'frontRight', tilt: 6, fov: 30, x: .08 })); if (c) CAMS.haldorFace = pushIn(() => ({ ...c, pos: c.pos.clone(), look: c.look.clone() }), { from: ST.haldorFace, rate: .08, arc: 2 }); }
// S03 (R5): at the knee, 35 degrees off his front on the south side: five at three heights, the horse whole, the whole of the raised sword inside the picture; a truck and a push
{ const c = framed('order', PT.haldorOrder + 4 * F, drawHaldor, () => { haldor.updateMatrixWorld(true); const g = haldor.getWorldPosition(v(0, 0, 0)).y, hoof = v(BANDS.order.M[0], GY + .05, BANDS.order.M[1]); return frameFor(haldor, { size: .46, height: GY + BANDS.order.up - g, side: 35, fov: 40, weapon: 1, also: [QF[1], QF[2], QF[3], QF[4], hoof], margin: .1 }); });
  if (c) CAMS.order = pushIn(truck(() => ({ ...c, pos: c.pos.clone(), look: c.look.clone() }), { from: ST.order, across: .12 }), { from: ST.order, rate: .03, arc: 1.5 }); window.__lens = { ...(window.__lens ?? {}), order: c?.fit }; }
// S04 (R5): at the waist on their left front, so the south sun is on the cheek the lens sees
{ const c = framed('chief', PT.chiefOrder + 4 * F, drawChief, () => frameFor(chief, { size: .62, height: 'waist', side: -48, fov: 40, weapon: 1, also: [RF[1], RF[2], RF[3], RF[4]], margin: .08 }));
  if (c) CAMS.chief = pushIn(truck(() => ({ ...c, pos: c.pos.clone(), look: c.look.clone() }), { from: ST.chief, across: -.10 }), { from: ST.chief, rate: .04 }); window.__lens = { ...(window.__lens ?? {}), chief: c?.fit }; }
// S11 (ARCHERY S4 `peek`): one man behind his bristling board, the man beside him; from 2.6 m on their left front, pushing in
{ const c = framed('peek', ST.peek + 18 * F, t => VOLLEY1?.drawAt(t), () => frameFor(RF[7], { size: 1.0, height: 'chest', side: 'frontLeft', fov: 30, also: [RF[6]] }))   /* (the plan's size 1.5 was two boards and no face: at 1.0 the man is in the picture from his knees) */; if (c) CAMS.peek = pushIn(() => ({ ...c, pos: c.pos.clone(), look: c.look.clone() }), { from: ST.peek, rate: .06 }); }
// S46 (CAMERA S14; CROWD S3's five): tilted 9 degrees, pushing in on him to the last frame
{ const c = framed('haldorEnd', ST.haldorEnd + 26 * F, drawHaldor, () => frameFor(haldor, { size: .7, height: 'chest', side: 40, tilt: 9, fov: 40, also: [QF[1], QF[2], QF[3], QF[4]] }));
  if (c) CAMS.haldorEnd = pushIn(() => ({ ...c, pos: c.pos.clone(), look: c.look.clone() }), { from: ST.END, rate: .05, arc: 2 });   /* (the push ENDS on the frame frameFor found: pushed 8 % a second from it, the top of the picture cut his face at the eyes on the last second; 5 % a second is the band's 5.2 m closing to 4.6) */ window.__lens = { ...(window.__lens ?? {}), haldorEnd: c?.fit }; }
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
  const SG12 = Math.sign(JB.dir.z * JB.hf.x - JB.dir.x * JB.hf.z) || 1, X12 = (+(PARAMS.get('x12') ?? 8)) * PI / 180;   // (round 14, Opus m1, Gemini M5: its first 9 frames were the back of his hood: it opens turned 25 degrees toward his front and comes round to board3's angle by the blow)
  CAMS.champPass = impactCam(t => { const s = WARP(t), k = Math.max(0, t - ST.champPass), r = JOUSTED.paths.r.sample(Math.min(s, JB.tc)), bx = r.x + JB.off.x, bz = r.z + JB.off.z, d = D - .06 * k + .6 * Math.min(1, Math.abs(X12) / (25 * PI / 180)) * (1 - smooth(ST.champPass, JB.tc - .1, t)), dir = JB.dir.clone().applyAxisAngle(v(0, 1, 0), 3 * PI / 180 * k / .77 * JB.s + SG12 * X12 * (1 - smooth(ST.champPass, JB.tc - .1, t)));
    const p = v(bx + dir.x * d, JB.b.y + UP, bz + dir.z * d), lat = (p.x - r.x) * JB.hr.x + (p.z - r.z) * JB.hr.z; if (Math.abs(lat) < 2.4) p.addScaledVector(JB.hr, (Math.sign(lat) || 1) * (2.4 - Math.abs(lat)));
    return { pos: p, look: v(bx + JB.toward.x * .25, JB.b.y + .05, bz + JB.toward.z * .25), fov: 40, roll: 0 }; }, RIDE_IMPACTS.joust); }
window.__r12 = { joust: JB && { b: r3(JB.b), n: r3(JB.n), s: JB.s, dir: r3(JB.dir), toward: r3(JB.toward), hf: r3(JB.hf), hilt: r3(JB.hilt), tip: r3(JB.tip), head: r3(JB.head), qhead: r3(JB.qhead), lane: JOUSTED.lane, r0: [JB.r0.x, JB.r0.z] } };
// (round 08) the close fights' lenses: the sword-fight test's own (its pair two-shots, faces and the slow one), on the pair each is on, a whip into each new
// pair (CAMERA_SHOTS S16: fightWhip, 6 frames); each lens's few and focus are set with the others' below (two pairs: the one it is on and the one behind it)
for (const [id, [pid, cname, turn]] of Object.entries(DUEL_SHOTS)) { let c = DU.camOf(pid, cname, turn); if (DUEL_WHIPS[id] !== undefined) c = fightWhip(c, { at: ST[id], pan: DUEL_WHIPS[id] }); CAMS[id] = c; }
// which pairs each fight shot draws: the ones in its picture on any frame (a pair out of it costs no draws)
// (round 12, Opus M1: f2a's cut across the board on S18's board3, from the board on the frame it lands: the lens stood on the pair turned 28 degrees, behind the cutter)
{ const bl = DU.blows.find(b => b.duel === 'D2' && b.on === 'board' && b.at > ST.f2a && b.at < ST.f2b); const P2 = DU.pairs.D2;
  if (bl) try { P2.scene(bl.at); P2.q.updateMatrixWorld(true); P2.r.updateMatrixWorld(true); const by = bl.by === P2.q ? P2.q : P2.r, held = by === P2.q ? P2.r : P2.q, sh = held.props.shield;
    const fr0 = boardFrame(sh, sh.userData.face ?? .185, by.props.weapon, by.props.tip.position.y, by), fr = { ...fr0, dir: fr0.n.clone().multiplyScalar(Math.cos(.72)).addScaledVector(v(-fr0.n.z, 0, fr0.n.x), fr0.s * Math.sin(.72)) }, D = 4.8, H = fr.b.y + .65;   // (round 13: S18's own 41 degrees: D1 and D4 come behind the pair)   // (b2: at 3 m and 41 degrees the cutter's body filled the frame's left: further, and 8 degrees further round)
    const c = t => { const k = Math.max(0, t - ST.f2a), d = D - .06 * k, dir = fr.dir.clone().applyAxisAngle(v(0, 1, 0), 3 * PI / 180 * k / .66 * fr.s); return { pos: v(fr.b.x + dir.x * d, H, fr.b.z + dir.z * d), look: v(fr.b.x + fr.toward.x * .35, fr.b.y + .42, fr.b.z + fr.toward.z * .35), fov: 40, roll: 0 }; };   // (round 13, Gemini M1: the raised blade's tip inside the top)
    CAMS.f2a = fightWhip(c, { at: ST.f2a, pan: DUEL_WHIPS.f2a }); window.__r12.f2a = { at: bl.at, b: r3(fr.b), n: r3(fr.n), s: fr.s, dir: r3(fr.dir), toward: r3(fr.toward), hilt: r3(fr.hilt), tip: r3(fr.tip), by: by.name };
  } catch (e) { console.error('the f2a board lens:', e); } }

// (round 12, Opus m1: 'guards that circle' in strict profile, the raider's face the side of his hood: SWORD_FIGHT S2 has the pair three-quarter, both faces. Of -30 to 30 degrees about
// the pair, the turn of the test's own lens that shows the raider's face most while the Qi man's still reads)
{ const P1 = DU.pairs.D1, tm = (ST.circle + ST.f1a) / 2; try { P1.scene(tm); P1.q.updateMatrixWorld(true); P1.r.updateMatrixWorld(true);
  const facing = f => { const h = f.head.getWorldPosition(v(0, 0, 0)), d = v(0, 0, -1).applyQuaternion(f.head.getWorldQuaternion(new T.Quaternion())).setY(0).normalize(); return { h, d }; };
  const R_ = facing(P1.r), Q_ = facing(P1.q); let best = null;
  for (const deg of [-30, -15, 0, 15, 30]) { const c = DU.camOf('D1', 'circle', deg)(tm); if (!c?.pos) continue; const sR = c.pos.clone().sub(R_.h).setY(0).normalize().dot(R_.d), sQ = c.pos.clone().sub(Q_.h).setY(0).normalize().dot(Q_.d), sc = Math.min(sR, sQ + .3); if (!best || sc > best.sc) best = { deg, sc: +sc.toFixed(2), sR: +sR.toFixed(2), sQ: +sQ.toFixed(2) }; }
  CAMS.circle = DU.camOf('D1', 'circle', DUEL_SHOTS.circle[2] ?? 0); window.__r12.mass = { ...best, hand: DUEL_SHOTS.circle[2] ?? 0 };   /* (round 14: the test's S2 turn, -35, on the pair turned for this shot: hammerAnvilDuels.js D1.cheat) */ } catch (e) { console.error('the circle lens:', e); } }
const DUEL_DRAW = {}, DUEL_BEHIND = {};
for (const [id, [pid]] of Object.entries(DUEL_SHOTS)) { const i = CUT.findIndex(c => c.id === id), a = CUT[i].at, b = CUT[i + 1]?.at ?? CUT.end, on = new Set([pid]), counts = {};
  for (let t = a + F / 2; t < b; t += 2 * F) { const c = CAMS[id](t), ax = camAxes(c), fwd = ax.fwd; let far = 0; for (const h of DU.heads(pid, t)) far = Math.max(far, h.clone().sub(c.pos).dot(fwd));
    for (const D of DUELS) { if (D.id === pid) continue; for (const h of DU.heads(D.id, t, 1.0)) { const q = toScreen(c, h, 16 / 9, ax); if (q.z > .2 && Math.abs(q.x) <= 1.35 && Math.abs(q.y) <= 1.4) on.add(D.id); }
      if (actLive(D, t)) { const hs = DU.heads(D.id, t), inn = hs.filter(h => { const q = toScreen(c, h, 16 / 9, ax), z = h.clone().sub(c.pos).dot(fwd); return q.z > .3 && Math.abs(q.x) <= .82 && Math.abs(q.y) <= .95 && z > far + .5 && z < far + 11; }); if (inn.length === hs.length) counts[D.id] = (counts[D.id] ?? 0) + 2; } } }   // (round 10, Gemini B3: both of a pair inside the picture, or it is not the pair behind: a lone man cut by the frame's edge fought nobody)   // (round 09, Gemini B2: only a pair whose act plays: D3 stood frozen before his act, back to the lens, behind D2's cut and bash)
  DUEL_BEHIND[id] = Object.entries(counts).sort((p, q) => q[1] - p[1])[0]?.[0] ?? null; DUEL_DRAW[id] = new Set([pid, DUEL_BEHIND[id]].filter(Boolean)); }
if (DUEL_DRAW.f2a && !DUEL_BEHIND.f2a) DUEL_DRAW.f2a = new Set(['D2', 'D1', 'D4']);
for (const [id, [pid, , , solo]] of Object.entries(DUEL_SHOTS)) if (solo === 'solo') { DUEL_BEHIND[id] = null; DUEL_DRAW[id] = new Set([pid]); }   // (S33: the lens turned until the board's face shows; the pair alone in it)
window.__r12.duelDraw = Object.fromEntries(Object.entries(DUEL_DRAW).map(([k, st]) => [k, [...st]]));   // (round 14: which pairs each fight shot draws, for the builder's report)   // (round 13, Opus M2, Gemini M1: two pairs whose acts play, 12-17 m beyond the pair, soft; not of its few)   // (round 08, b2's count: every pair in the picture read 6-10 men; two pairs, the one the lens is on and the one behind it)
// ---- S27: on the snow, man against man (CROWD S5): the men of the first two close fights (D1 and D4) run at each other, each on a cineGait route that ends on his duel's first
// mark; each pair comes to a sword's length and checks, the guards come up: nobody swings. D3's Qi man crosses the lens on the last frames, a smear that covers the cut.
const MEET = piece('footMeet', () => { const M0 = ST.footMeet, fr = n => M0 + n * F, T0 = M0 - .45, out = [], WHO = A.groupRun(5, 53);
  const at = (fig) => { fig.updateMatrixWorld(true); return { x: fig.position.x, z: fig.position.z, yaw: fig.rotation.y }; };
  for (const [n, pid] of ['D1', 'D4'].entries()) { const P = DU.pairs[pid]; P.scene(ST.circle - F / 2); const mq = at(P.q), mr = at(P.r),   /* (half a frame before the circle's own shot: there the first pair is cheated 60 degrees round for its lens) */ d = [mr.x - mq.x, mr.z - mq.z], L = Math.hypot(...d) || 1, u = [d[0] / L, d[1] / L];
    for (const [k, [fig, m, dir, speed, arrive]] of [[P.q, mq, u, 5.8, 10 + 2 * n], [P.r, mr, [-u[0], -u[1]], 5.6, 12 + 2 * n]].entries()) { const tA = fr(arrive), run = speed * (tA - T0) * .86, left = fig === P.r, Q = PF(fig);
      const guard = left ? A.mirrorPose(A.carryArm(fig, Q.ready, 'guard')) : { ...A.carryArm(fig, Q.ready, 'guard'), ...(fig.props.shield ? boardOf(fig, 'shieldBrace') : {}) };
      out.push({ fig, left, go: route([[T0, m.x - dir[0] * run, m.z - dir[1] * run], [tA, m.x, m.z, { yaw: m.yaw }], [ST.circle + .3, m.x, m.z]], { leg: fig }), who: WHO[n * 2 + k], guard, idle: A.idle(57 + 3 * (n * 2 + k), { base: guard, kinds: ['shiftFoot'], energy: 1, alive: 1.8 }), tA, yaw: m.yaw }); } }
  DU.hide();
  // the lens: at knee height from (-4.5, 52.8), moving east 0.45 m/s, looking north at where the two pairs meet; 46 degrees closing to 40
  const look = [(out[0].go(fr(14)).x + out[1].go(fr(14)).x) * .3 + (out[2].go(fr(14)).x + out[3].go(fr(14)).x) * .2, (out[0].go(fr(14)).z + out[2].go(fr(14)).z) / 2];
  const cam = t => { const k = t - M0, u = clamp(k / .8); return { pos: v(-4.5 + .45 * k, GY + lerp(.6, 1.1, u), 56.3),   /* (the builder: 3.5 m further south than the plan's 52.8: the second pair fights north and south of each other, and its southern man ran in from a metre before the plan's lens) */ look: v(look[0] + .3 * k, GY + 1.2, look[1]), fov: lerp(36, 32, u), roll: .02 }; };   /* (36 to 32 degrees for the plan's 46 to 40: the same size of man from 3.5 m further off) */
  // D3's Qi man crosses 1.2 m before the lens on frames 17 to 23, running east
  { const fig = DU.pairs.D3.q, c = cam(fr(20)), f = c.look.clone().sub(c.pos).setY(0).normalize(), p = [c.pos.x + f.x * 1.25, c.pos.z + f.z * 1.25], vx = 6.0, t0 = fr(25);   /* (the builder: he is in the middle of the frame a frame after the cut, so his body fills the last three frames. At the plan's f20, with the narrower lens, he had gone by f23 and the cut was bare) */
    out.push({ fig, cross: true, go: route([[T0, p[0] - vx * (t0 - T0), p[1] + .25], [ST.circle + .4, p[0] + vx * (ST.circle + .4 - t0), p[1] - .2]], { leg: fig }), who: WHO[4] }); }
  return { men: out, cam, heads: t => out.filter(m => !m.cross).map(m => { const w = m.go(Math.min(t, ST.circle)); return v(w.x, GY + 1.62, w.z); }) }; });
function drawMeet(t) { if (!MEET || !(t >= ST.footMeet - 1e-6 && t < ST.circle)) return;
  for (const m of MEET.men) { const w = m.go(t); m.fig.visible = true; if (m.fig.props.shield) m.fig.props.shield.visible = true;
    if (m.cross || (w.stride ?? 0) > .03) { const rs0 = A.runStyle(w, { carry: 'weapon', who: m.who }), rs = m.left ? A.mirrorPose(rs0) : rs0; D0.act(m.fig, w, t, { ...rs, phase: rs0.phase, run: rs0.run }); }
    else { const k = smooth(m.tA - 2 * F, m.tA + 4 * F, t); standOn(m.fig, { x: w.x, z: w.z, yaw: m.yaw }, add(m.idle(t), { lean: .1 * (1 - k) }), t); } } }
if (MEET) CAMS.footMeet = MEET.cam;
// S45's lens (CROWD S8): the cut LANDS on the last man's face (2 frames), the lens whips out in 11 to the ground ahead of the three and gives ground slower than they come
if (RUNNERS.length) { const R0 = RUNNERS[0];
  const ahead3 = travelCam(R0.go, { side: 1, dist: .5, height: .55, ground: GY, lookUp: 1.3, ahead: 7.6,   /* (the plan's 5.4: the outer two of the three were cut by the frame's edges, and one ran into the lens) */ gain: -.8, aim: 1, fov: 40, tilt: -6, from: ST.lastOfRout });
  CAMS.lastOfRout = whipIn(ahead3, { at: ST.lastOfRout, frames: 11, hold: 2, from: t => { drawRunners(t); R0.fig.updateMatrixWorld(true); return frameFor(R0.fig, { size: 2.5, height: 'chest', side: 'frontLeft', tilt: 9, fov: 30 }); } }); }
// ------------------------------------------------------------------ the riders each shot sees largest, on full mounts
// S17 (HORSE S9 `ahead4`): five of the hammer, the front rank of the right troop, each his own; read CHARGE_LEAD s ahead on their own tracks, where every horse of the rank gallops
const CHARGE5 = piece('hammerCharge', () => { const [a, b] = shotOf('hammerCharge'), L = CHARGE_LEAD, fr = n => a + n * F, lead = BATTLE.horseOf(BATTLE.men.find(m => m.unit === 'qiCav2' && m.row === 0).idx, a + L);
  const ms = BATTLE.men.filter(m => m.unit === 'qiCav2' && m.row === 0 && BATTLE.horseOf(m.idx, b + L + .1).ridden), out = [];
  const far = m => { const h = BATTLE.horseOf(m.idx, a + L); return h.z; };   // (the south-end rider is the lens's: nearest first)
  for (const [k, m] of [...ms].sort((p, q) => far(q) - far(p)).entries()) { const keys = RIDERS.track(m.id, a - 1.2 + L, b + .8 + L).map(([t, x, z]) => [+(t - L).toFixed(3), x, z]); let P = null;
    const as = RIDERS.assign({ id: m.id, side: 'qi', from: a, to: b, hands: 'left', keys, extra: t => { const f = as.rider; P ??= { carry: cutPoses(f, [1, 0, 0]).carry, out: A.reach(f, { lean: .14 }, { side: 'R', toward: [.25, .1, 1], extend: 1, blade: 'arm' }), sh: A.reach(f, {}, { side: 'R', toward: [.55, .45, .25], extend: .62, blade: [.25, .9, -.2] }) };
      if (k === 0) return A.blendPose(P.carry, { ...P.carry, lean: .14, ...P.out }, smooth(fr(12), fr(16), t), f, true);       // QR5: his sword from a low carry to straight out before him
      if (k === 1) return { ...P.carry, ...R.duckKeys(.42, -1), tilt: 0, twist: 0, headRoll: 0 };                             // QR4: low over his horse's neck
      if (k === 2) return { ...P.carry, ...P.sh };                                                                             // QR3: his sword at his shoulder
      if (k === 3) return { ...P.carry, headYaw: .65 * smooth(fr(3), fr(6), t) * (1 - smooth(fr(9), fr(12), t)) };            // QR2: looks along the rank to his left, then to the front
      return P.carry; } });
    if (as) { as.role = k; out.push(as); } }
  return out; }) ?? [];
// S45 (CROWD S8): two of the hammer's riders ride the rout down behind its last three, on full mounts: 39 m behind them as the shot opens, 15 m at the cut, their swords out to the side
const PURSUE = piece('lastOfRout: the riders', () => { if (RUNNERS.length < 3) return []; const a = ST.lastOfRout, b = ST.haldorEnd, u = ROUT0.dir, pr = [-u[1], u[0]];
  const runAt0 = t => { const L = ROUT0.list(t); let x = 0, z = 0, n = 0; for (const r of RUNNERS) { const f = L.find(q => q.id === r.id); if (f) { x += f.x; z += f.z; n++; } } return n ? { x: x / n, z: z / n } : null; };
  const rA = runAt0(a + .1), rB = runAt0(b), vR = Math.hypot(rB.x - rA.x, rB.z - rA.z) / (b - a - .1), runAt = t => (t >= a + .1 && t <= b ? runAt0(t) : t < a + .1 ? { x: rA.x - u[0] * vR * (a + .1 - t), z: rA.z - u[1] * vR * (a + .1 - t) } : { x: rB.x + u[0] * vR * (t - b), z: rB.z + u[1] * vR * (t - b) });
  const cands = BATTLE.men.filter(m => QI_CAV.includes(m.unit) && m.kind === 'horse' && RIDERS.free(m.id, a - .05, b) && !RIDERS.assigned.some(q => q.id === m.id && q.from < b && a < q.to)).map(m => ({ m, h: BATTLE.horseOf(m.idx, a) })).sort((p, q) => Math.hypot(p.h.x - rA.x, p.h.z - rA.z) - Math.hypot(q.h.x - rA.x, q.h.z - rA.z));
  const out = []; for (const [k, o] of cands.slice(0, 2).entries()) { const lat = [-3.2, 3.8][k], lag = [0, 2.6][k], keys = []; for (let t = a - 1.2; t <= b + .8 + 1e-6; t += .2) { const R0 = runAt(t), gap = 39 - 24 * (t - a) / (b - a) + lag; keys.push([+t.toFixed(3), R0.x - u[0] * gap + pr[0] * lat, R0.z - u[1] * gap + pr[1] * lat]); }
    let P = null; const as = RIDERS.assign({ id: o.m.id, side: 'qi', from: a, to: b, hands: 'left', keys, extra: () => { const f = as.rider; P ??= { ...cutPoses(f, [1, 0, 0]).carry, ...A.reach(f, { lean: .12 }, { side: 'R', toward: [.5, .78, .38], extend: 1, blade: 'arm' }), lean: .12 }; return P; } }); if (as) out.push(as); }
  return out; }) ?? [];
// the hooves (cineRide.dustEvents): every footfall of the full mounts, the champions', the chase's, and of the copies in the shots where a rider is large; clods on the harder landings
{ const hoof = e => { spray.burst(e, e.n); if (e.strength > .3) clods.burst({ ...e, strength: e.strength * 1.5, size: .22 * (e.size ?? 1), low: .5, n: 2 }, 2); };
  for (const e of [...RIDERS.dust(), ...CHASED.events.filter(e => e.kind === 'skid'), ...R.dustEvents(JOUSTED.paths.q, { from: ST.champOut - .3, to: ST.hammerCharge }), ...R.dustEvents(JOUSTED.paths.r, { from: ST.champsClose - .3, to: JOUSTED.tc }), ...R.dustEvents(HPATH, { from: 0, to: ST.chief }), ...R.dustEvents(HPATH, { from: ST.haldorEnd - .3, to: story.duration })]) hoof(e);
  for (const e of [...CHASED.events.filter(e => e.kind !== 'skid'), ...(JOUSTED.events ?? []), ...(CL?.events ?? []), ...(CUT_FALL?.events ?? []), ...(BOWL?.fall.events ?? []), ...(VOLLEY1?.fall?.fall.events ?? []), ...(VOLLEY2?.fall?.fall.events ?? [])]) { const at = e.at.length === 3 ? e.at : [e.at[0], GY, e.at[1]]; snow.burst({ n: 12, low: .35, size: .5, dir: [0, 0], strength: .8, ...e, at }, 12); clods.burst({ ...e, at, dir: e.dir ?? [0, 0], strength: .8, n: 4, low: .4, size: .3 }, 4); }
  const windows = ['champOut', 'hammerCharge', 'cavClose', 'raiderBreak', 'chaseDraw', 'chaseHit', 'chaseDown', 'wheel', 'saddleCut', 'bowl', 'pullUp', 'lastOfRout'].map(id => { const [a, b] = shotOf(id), L = id === 'hammerCharge' ? CHARGE_LEAD : 0; return [a - .3, b, L]; });
  for (const m of BATTLE.men) { if (m.kind !== 'horse') continue; const size = RIDER_UNITS.qiRiders.includes(m.unit) ? HORSES.qiRiders.size : HORSES.rdRiders.size;
    for (const [a, b, L] of windows) { if (RIDERS.assigned.some(q => q.id === m.id && q.from < b && a < q.to) || HIDDEN.some(h => h.id === m.id && h.from < b && a < h.to)) continue; const keys = RIDERS.track(m.id, a - 1 + L, b + .4 + L).map(([t, x, z]) => [t - L, x, z]); if (keys.every(k => Math.hypot(k[1] - keys[0][1], k[2] - keys[0][2]) < .3)) continue;
      try { const path = R.ridePath(keys, { groundAt, size, phase: (m.idx * .37) % 1, rate: 120 }); for (const e of R.dustEvents(path, { from: a, to: b, amount: .8 })) hoof(e); } catch (err) { console.warn('dust for', m.id, err.message); } } } }

// ------------------------------------------------------------------ the near land, now the lenses and the marks are known: flat and clear wherever a man, a horse or a lens goes
const LENS_SPOTS = [];
for (const sh of CUT) { const cam = CAMS[sh.id]; if (!cam || BIG_VIEWS.includes(sh.id)) continue; const [a, b] = shotOf(sh.id); for (let t = a; t < b; t += .2) { let c = null; try { c = cam(t); } catch (e) { c = null; } if (!c?.pos) continue; LENS_SPOTS.push([c.pos.x, c.pos.z]); const fx = c.look.x - c.pos.x, fz = c.look.z - c.pos.z, n = Math.hypot(fx, fz) || 1; for (const d of [2.5, 4.5, 7]) for (const sd of [-2.2, 0, 2.2]) LENS_SPOTS.push([c.pos.x + fx / n * d - fz / n * sd, c.pos.z + fz / n * d + fx / n * sd]); } }
for (const band of Object.values(BANDS)) for (const k of [0, 1]) for (const m of Object.values(bandMarks(band, k))) LENS_SPOTS.push([m.x, m.z]);
for (let t = 0; t <= story.duration; t += .5) { const h = haldorAt(t); LENS_SPOTS.push([h.x, h.z]); }
for (let t = ST.footMeet - .5; t < AFTER_FIGHTS; t += .25) for (const D of DUELS) for (const h of DU.heads(D.id, t)) LENS_SPOTS.push([h.x, h.z]);
for (let t = ST.anvilMarch - 1; t < ST.volleySky + .5; t += .25) { const m = anvilAt(t); for (const dz of [-3, 0, 3]) LENS_SPOTS.push([m.x, m.z + dz]); }
if (CL) for (const a of CL.all) for (let t = ST.cavClash - 1; t < endOf('cavClash') + 1; t += .25) { const s = a.path.sample(t); LENS_SPOTS.push([s.x, s.z]); }
for (const a of [...PURSUE, ...(CUTTER ? [CUTTER] : [])]) for (let t = a.from; t < a.to; t += .25) { const s = a.path.sample(t); LENS_SPOTS.push([s.x, s.z]); }
for (const r of RUNNERS) for (let t = ST.lastOfRout; t < ST.haldorEnd; t += .25) { const w = r.go(t); LENS_SPOTS.push([w.x, w.z]); }
const CLEAR = SET.keepOut(BATTLE, { lenses: LENS_SPOTS, pads: { qiSkirm: 5, rdSkirm: 5, qiChamp: 6, rdChamp: 6 } }), NEAR = SET.buildNearLand(stage, { GY, B, clear: CLEAR });
standard(-84, -6, B.BLUE_WOOL ?? B.WHITE_WOOL); standard(-84, 10, B.BLUE_WOOL ?? B.WHITE_WOOL, 9); standard(86, -4, B.RED_WOOL ?? B.WHITE_WOOL); standard(86, 12, B.BROWN_WOOL ?? B.RED_WOOL, 9);
const LAND = SET.mergeLand(stage, meshWorld(stage, { surfaces: { pbr: true } }).chunkMeshes);   // (the chunks in blocks of 64 m, for the draw budget)
// ------------------------------------------------------------------ the few in focus, sharp; the copies kept out (CAMERA_SHOTS section 21; hammerAnvilFocus.js)
// Every shot that is not a big view names the one to five people it is about (its full figures: `figs`); its lens holds every one of them sharp (cineCrowdShots.fewSharp) and
// the men behind them as soft as that allows; the copies that would still be read, or that stand in front of the few or within 3 m of the lens, are left out of that shot
// from its first frame to its last (keepOut). Five is a ceiling: a shot has as many in focus as its moment has.
const QE = QM.eyes, RE = RM.eyes, HD = 1.68, EMPTY = new Set(), HE = MEASURE(1.65).eyes;
const P3 = (x, z, y = HD) => v(x, GY + y, z);
const riderAt = (a, t) => { const s = a.path.sample(t); return P3(s.x, s.z, a.side === 'rd' ? RE : QE); };
const FEW = {}, few = (id, heads, { ids = [], behind = 6, keepBehind = null, figs = null } = {}) => { FEW[id] = { heads, ids, behind, keepBehind, figs }; };
// every few's heads are read from its FULL FIGURES as the director has posed them for the frame (the face: the front of the head at eye height; a body on the snow its hips
// too). A lens asked for a time nobody is posed at (keepOut at the build, a smear's samples) reads the marks
const POSED = { t: NaN }, FACE_UP = v(0, .3, -.26), FQ_ = new T.Quaternion();
const faceOf = f => { const k = f.scale?.x ?? 1, p = f.head.getWorldPosition(v(0, 0, 0)); f.head.getWorldQuaternion(FQ_); return p.add(FACE_UP.clone().multiplyScalar(k).applyQuaternion(FQ_)); };
const NO_POSE = new Set(['f3c', 'f3a']);
const posedOf = id => t => { if (NO_POSE.has(id) || !(Math.abs(POSED.t - t) < 1e-6)) return null; const o = FEW[id]; if (!o) return null;
  if (o.figs) { const fs = o.figs().filter(f => f?.visible && f.head && f.parent); if (fs.length) return fs.flatMap(f => { f.updateMatrixWorld(true); const face = faceOf(f); return face.y < GY + .9 ? [face, f.hips.getWorldPosition(v(0, 0, 0))] : [face]; }); }
  const base = (o.heads(t) ?? []).filter(Boolean); if (!base.length) return null;
  const faces = ALL_FIGS.filter(f => f?.visible && f.head && f.parent).map(f => { f.updateMatrixWorld(true); return { f, p: faceOf(f) }; }), out = [], used = new Set();
  for (const b of base) { let best = null, bd = 1.5; for (const q of faces) { const d = q.p.distanceTo(b); if (d < bd) { bd = d; best = q; } } if (!best) { out.push(b); continue; } if (used.has(best.f)) continue; used.add(best.f); out.push(best.p); if (best.p.y < GY + .9 && best.f.hips) out.push(best.f.hips.getWorldPosition(v(0, 0, 0))); }
  return out; };
const marksOf = (band, names, y = 1.62, k = 0) => { const m = bandMarks(band, k); return names.map(n => P3(m[n].x, m[n].z, y)); };
// Act I
{ const hh = t => { const h = haldorAt(t); return P3(h.x, h.z, HE); };
  few('haldorFace', t => [hh(t)], { behind: 9, figs: () => [haldor] });
  few('order', t => [hh(t), ...marksOf(BANDS.order, ['QF1', 'QF2', 'QF3', 'QF4'])], { behind: 9, figs: () => [haldor, QF[1], QF[2], QF[3], QF[4]] });
  few('haldorEnd', t => [hh(t), ...marksOf(BANDS.haldorEnd, ['QF1', 'QF2', 'QF3', 'QF4'])], { behind: 8, figs: () => [haldor, QF[1], QF[2], QF[3], QF[4]] }); }
few('chief', () => marksOf(BANDS.chief, ['RF1', 'RF2', 'CHIEF', 'RF3', 'RF4']), { behind: 9, figs: () => [chief, RF[1], RF[2], RF[3], RF[4]] });
few('stepOff', t => marksOf(BANDS.stepOff, ['QF5', 'QF6', 'QF7', 'QF8', 'QF9'], 1.62, clamp((t - ST.stepOff) / (ST.archersReady - ST.stepOff))), { ids: ANVIL_FIVE, behind: 8.5, figs: () => QF.slice(5, 10) });
// Act II
for (const id of ['archersReady', 'firstVolley']) few(id, () => marksOf(BANDS.archersReady, ['CAP', 'AR1', 'AR2', 'AR3', 'AR4'], 1.5), { ids: ARCHER_IDS, behind: 9, keepBehind: 5.5, figs: () => [CAP, ...archerFigs] });
few('archersOrder', () => marksOf(BANDS.archersOrder, ['CAP', 'AR1', 'AR2', 'AR3', 'AR4'], 1.5), { ids: ARCHER_IDS, behind: 9, keepBehind: 5.5, figs: () => [CAP, ...archerFigs] });
few('anvilMarch', t => { const m = anvilAt(t), b = bandMarks(BANDS.anvilMarch); return ['QF5', 'QF6', 'QF7', 'QF8', 'QF9'].map(n => P3(b[n].x + (m.x - BANDS.anvilMarch.M[0]), b[n].z, 1.62)); }, { ids: ANVIL_FIVE, behind: 8.5, figs: () => QF.slice(5, 10) });
if (VOLLEY1) { few('volleyLands', t => VOLLEY1.heads(t), { ids: FIRST_IDS, behind: 8, keepBehind: 7.5, figs: () => VOLLEY1.figs }); few('peek', t => [VOLLEY1.heads(t)[2], VOLLEY1.heads(t)[3]], { ids: FIRST_IDS, behind: 8, keepBehind: 7.5, figs: () => [RF[7], RF[6]] }); }
const PQ = t => JOUSTED.paths.q.sample(WARP(t)), PR = t => JOUSTED.paths.r.sample(WARP(t)), QH = t => { const q = PQ(t); return P3(q.x, q.z, QE); }, RH = t => { const r = PR(t); return P3(r.x, r.z, RE); };
few('champOut', t => [QH(t)], { ids: [JOUST.q], behind: 5, keepBehind: 3.5, figs: () => [JQ] });
few('champsClose', t => [RH(t)], { ids: [JOUST.q, JOUST.r], behind: 6 });   // (the near champion alone in the few: with both, 45 m apart, the lens stops down and the whole Qi host behind the far one stands sharp)
few('champFace', t => [RH(t)], { ids: [JOUST.q, JOUST.r], behind: 5, keepBehind: 3.5, figs: () => [JR] });
few('champPass', t => [QH(t), RH(t)], { ids: [JOUST.q, JOUST.r], behind: 6 });
const JR_BODY = piece('champFall: where he lies', () => { const tl = (JOUSTED.fall.rest ?? JOUSTED.fall.land ?? ST.champFall) + .2; JOUSTED.draw(Math.max(tl, ST.champFall + .1)); JR.updateMatrixWorld(true); const h = JR.head.getWorldPosition(v(0, 0, 0)), p = JR.hips.getWorldPosition(v(0, 0, 0)); JOUSTED.hide(); return [h, h.clone().lerp(p, .5)]; });
few('champFall', () => JR_BODY ?? [P3(JOUSTED.fall.spot[0], JOUSTED.fall.spot[2], .45)], { ids: [JOUST.q, JOUST.r], behind: 5, figs: () => [JR] });
if (CHARGE5.length) few('hammerCharge', t => CHARGE5.map(a => riderAt(a, t)), { ids: CHARGE5.map(a => a.id), behind: 6, figs: () => CHARGE5.map(a => a.rider) });
if (CL) few('cavClash', t => CL.heads(WARP(t)), { ids: CL.all.map(a => a.id), behind: 8, figs: () => CL.figs() });
{ const hs = t => [CHASED.paths.archer, ...CHASED.paths.escorts].map(p => { const s = p.sample(t); return P3(s.x, s.z, QE); });
  few('raiderBreak', hs, { ids: [CHASE.archer, ...CHASE.escorts], behind: 8, figs: () => HA.map(m => m.rider) });
  few('chaseDraw', t => hs(t).slice(0, 2), { ids: [CHASE.archer, ...CHASE.escorts, CHASE.victim], behind: 6, figs: () => [HA[0].rider, HA[1].rider] }); }
few('chaseHit', t => { const s = CHASED.paths.victim.sample(t); return [P3(s.x, s.z, RE), ...(DUCKER ? [riderAt(DUCKER, t)] : [])]; }, { ids: [CHASE.archer, CHASE.victim, DUCKER?.id].filter(Boolean), behind: 6, figs: () => [CH.victim.rider, DUCKER?.rider].filter(Boolean) });
const CHASE_BODY = piece('chaseDown: where he lies', () => { const tl = (CHASED.fall.land ?? ST.chaseDown) + .7; CHASED.draw(tl); const f = CH.victim.rider; f.updateMatrixWorld(true); const h = f.head.getWorldPosition(v(0, 0, 0)), p = f.hips.getWorldPosition(v(0, 0, 0)); CHASED.hide(); return { head: h, mid: h.clone().lerp(p, .5) }; });
few('chaseDown', t => { if (CHASE_BODY && t > (CHASED.fall.land ?? 0) - .1) return [CHASE_BODY.head, CHASE_BODY.mid]; try { const q = CHASED.fall(Math.max(t, (CHASED.fall.land ?? t) + .05)); if (Number.isFinite(q?.x)) return [P3(q.x, q.z, .45)]; } catch (e) { /* the spot */ } return [P3(CHASED.spot[0], CHASED.spot[2], .45)]; }, { ids: [CHASE.archer, ...CHASE.escorts, CHASE.victim], behind: 6, figs: () => [CH.victim.rider] });
// Act III
if (VOLLEY2) few('volley2Lands', t => VOLLEY2.heads(t), { ids: SECOND_IDS, behind: 8, keepBehind: 7.5, figs: () => VOLLEY2.figs });
if (MEET) few('footMeet', t => MEET.heads(t), { ids: [], behind: 12, keepBehind: 10, figs: () => MEET.men.filter(m => !m.cross).map(m => m.fig) });
const DUEL_IDS = DUELS.filter(d => d.q).flatMap(d => [d.q, d.r]);
for (const [id, [pid]] of Object.entries(DUEL_SHOTS)) { const bh = DUEL_BEHIND[id]; few(id, t => [...DU.heads(pid, t), ...(bh ? DU.heads(bh, t) : [])], { ids: DUEL_IDS, behind: 4 }); }
// Act IV
if (REAR5) { few('turner', () => marksOf(BANDS.turner, ['RF4', 'RF1', 'TURNER', 'RF2', 'RF3']), { ids: REAR_IDS, behind: 6, figs: () => [RF[4], RF[1], TURNER, RF[2], RF[3]] });
  if (CUTTER && CUT_GEO?.W) few('saddleCut', t => [P3(CUT_GEO.W.x, CUT_GEO.W.z, 1.62), riderAt(CUTTER, WARP(t))], { ids: [...REAR_IDS, CUTTER.id], behind: 5, figs: () => [TURNER, RF[1], RF[2], RF[3], CUTTER.rider] }); }
if (BOWL) few('bowl', t => [P3(BOWL.w.x, BOWL.w.z, 1.5), ...(BOWL.mount ? [riderAt(BOWL.mount, WARP(t))] : [])], { ids: [BOWLED_ID, BOWL.mount?.id].filter(Boolean), behind: 5, figs: () => [BW, RF[6], RF[7], BOWL.mount?.rider].filter(Boolean) });
if (REAR) few('pullUp', t => [riderAt(REAR, WARP(t))], { ids: [REAR.id, REAR2?.id].filter(Boolean), behind: 6, figs: () => [REAR.rider, REAR2?.rider, RF[6], RF[7]].filter(Boolean) });
if (RUNNERS.length) few('lastOfRout', t => RUNNERS.map(r => { const w = r.go(t); return P3(w.x, w.z, 1.62); }), { ids: RUNNERS.map(r => r.id), behind: 7, figs: () => RUNNERS.map(r => r.fig) });
// ------------------------------------------------------------------ the faces (the plan's 2.10 and 5.3): one script for the film (hammerAnvilFaces.js)
const ROLES = { hammerCharge: CHARGE5.map(a => NAME_OF.get(a.rider)), cavClash: CL ? { QR1: NAME_OF.get(CL.cuts[0].by.rider), RR1: NAME_OF.get(CL.cuts[0].to.rider), RR2: NAME_OF.get(CL.cuts[1].by.rider), QR2: NAME_OF.get(CL.cuts[1].to.rider), QR3: NAME_OF.get(CL.all[4].rider) } : {},
  saddleCut: { QR1: CUTTER ? NAME_OF.get(CUTTER.rider) : null }, bowl: { QR2: BOWL?.mount ? NAME_OF.get(BOWL.mount.rider) : null }, pullUp: { QR3: REAR ? NAME_OF.get(REAR.rider) : null, QR4: REAR2 ? NAME_OF.get(REAR2.rider) : null }, chaseHit: { RR3: DUCKER ? NAME_OF.get(DUCKER.rider) : null }, lastOfRout: PURSUE.map(a => NAME_OF.get(a.rider)) };
const FACE_TIMES = { firstStruck: VOLLEY1?.struck?.at, secondStruck: VOLLEY2?.struck?.at, joust: JOUSTED.tc, joustStill: (JOUSTED.fall.rest ?? JOUSTED.fall.land) + .3, clashA: CLASH.a.t, clashB: CLASH.b.t, chaseHit: CHASED.hit, chaseStill: (CHASED.fall.rest ?? CHASED.fall.land) + .3,
  cut: CUT_TC ?? undefined, cutStill: CUT_FALL?.flat ? CUT_FALL.flat + .2 : undefined, bowl: BOWL?.tb, bowlStill: BOWL ? (BOWL.fall.rest ?? BOWL.fall.land ?? BOWL.tb + .4) + .2 : undefined, releases1: ARCHERS.map(a => a.seq.list[0].release), releases2: ARCHERS.map(a => a.seq.list[1].release) };
const FACE_BEATS = faceBeats({ ST, GY, v, roles: ROLES, times: FACE_TIMES, duels: DU.beats }).filter(b => CAST[b.who] && Number.isFinite(b.t) && (typeof b.look !== 'string' || CAST[b.look]));
let script = null; const makeScript = (seeds = {}) => faceScript({ seeds, cast: CAST, lines: [], duration: story.duration, opening: OPENING, cuts: CUT.map(s => s.at), beats: FACE_BEATS });
script = makeScript();
function faces(t) { for (const a of ALL_FIGS) if (a.visible) a.updateMatrixWorld(true); script.apply(t, undefined, { headShare: .5 }); }
// (no scheduled blink in the shots that hold a face close, nor near a hit: each acting face's seed is chosen so; its rate and the blinks that cover a change of feeling are its own)
const BLINK_FREE = (() => { const w = {}, addW = (name, id) => { if (!name || !CAST[name] || ST[id] === undefined) return; (w[name] ??= []).push(shotOf(id)); };
  for (const [id, set] of Object.entries(DUEL_DRAW)) for (const pid of set) { addW(pid + 'q', id); addW(pid + 'r', id); }
  for (const id of ['haldorFace', 'order', 'haldorEnd']) addW('HALDOR', id); addW('CHIEF', 'chief'); for (const id of ['champFace', 'champPass']) addW('RC', id); for (const id of ['champOut', 'champsClose']) addW('QC', id);
  for (const id of ['raiderBreak', 'chaseDraw']) addW('HA1', id); addW('RV', 'chaseHit'); for (const id of ['turner', 'saddleCut']) addW('TURNER', id); addW('BW', 'bowl'); for (const n of ['RF10', 'RF11', 'RF13']) addW(n, 'lastOfRout');
  for (const n of ['AR1', 'AR2', 'AR3', 'AR4', 'CAP']) for (const id of ['firstVolley', 'archersOrder']) addW(n, id); addW('RF5', 'volleyLands'); addW('RF7', 'peek'); addW('RF12', 'volley2Lands');
  return w; })();
const BLINK_SEEDS = {}; let blinkBad = [];
for (let round = 0; round < 60; round++) { blinkBad = [];
  for (const [name, wins] of Object.entries(BLINK_FREE)) { let tr = null; try { tr = script.track(name); } catch { tr = null; } if (!tr) continue;
    const hits = wins.flatMap(([a, b]) => tr.blinks(a - .17, b - .03)); if (hits.length) { blinkBad.push([name, hits.map(x => +x.toFixed(2))]); BLINK_SEEDS[name] = 2.9 + 1.37 * (round + 1) + .113 * name.length + .07 * (name.charCodeAt(0) % 11) + .031 * (name.charCodeAt(name.length - 1) % 13); } }
  if (!blinkBad.length) break; script = makeScript(BLINK_SEEDS); }
if (blinkBad.length) console.warn('blinks left inside close shots:', JSON.stringify(blinkBad));

// ------------------------------------------------------------------ each close lens gets its own lens; the copies it leaves out
const BIG = new Set([...BIG_VIEWS, 'volleySky']);
const RAW = { ...CAMS };
for (const [id, o] of Object.entries(FEW)) if (CAMS[id] && !BIG.has(id)) CAMS[id] = fewLensOf(CAMS[id], o.heads, { behind: o.behind, posed: posedOf(id), pad: DUEL_SHOTS[id] ? .3 : .2, min: .25, inFrame: true });
// (S25: while the lens is tipped up at the volley coming it is stopped down, f/8, so the shafts in the sky are sharp; it opens on the five as it comes down with them)
if (RAW.volley2Lands && CAMS.volley2Lands) { const lens = CAMS.volley2Lands, raw = RAW.volley2Lands, hit = raw.hit ?? VOLLEY2?.struck?.at ?? ST.volley2Lands + 1.5; CAMS.volley2Lands = Object.assign((t, k) => { const up = 1 - smooth(hit - .95, hit - .4, t); return up > 2 ? CS.deepLens(raw(t, k), v(BANDS.volley2Lands.M[0] - 6, GY + 6, BANDS.volley2Lands.M[1]), 8) : lens(t, k);   /* (never the deep lens now: the five are in the picture from the first frame) */ }, { heads: lens.heads }); }
const DEAD = new Map(BATTLE.downs.map(d => [d.id, d.t])), KEEP = new Map(), tKeep = performance.now();
const DEAD_R = { bowl: 7, circle: 6.5, f1a: 6.5, f1b: 6.5, haldorEnd: 8, pullUp: 6, saddleCut: 5.5, volley2Lands: 7.2 };   /* (S25: a man of the first volley lay sharp at the feet of the five; S46: one lay dark at the frame's left edge) */   // (a body lying within this of the lens is left out of the shot: it lay soft and large at a corner)
const horseHead = (m, t) => { if (m.kind === 'horse') { const h = BATTLE.horseOf(m.idx, t); return P3(h.x, h.z, h.ridden ? (m.side === 'rd' ? RE : QE) : 1.5); } const w = BATTLE.where(m.idx, t); return P3(w.x, w.z, 1.62 * (m.tall ?? 1)); };
CUT.forEach((sh, i) => { if (BIG.has(sh.id) || !FEW[sh.id] || !CAMS[sh.id]) return; const o = FEW[sh.id], lead = sh.id === 'hammerCharge' ? CHARGE_LEAD : 0;
  piece(`${sh.id}: keepOut`, () => KEEP.set(sh.id, keepOut({ battle: BATTLE, cam: CAMS[sh.id], keepBehind: o.keepBehind ?? null, from: sh.at, to: endOf(sh.id), few: o.ids, heads: o.heads, ground: GY, half: { foot: .9, horse: 1.3 },
    headOf: (() => { let lt = null, lc = null; return (m, t0) => { const t = m.kind === 'horse' ? t0 + lead : t0; if (m.kind !== 'horse') return horseHead(m, t); const s = BATTLE.state(m.idx, t); if (!s.down) return horseHead(m, t); if (t0 !== lt) { lt = t0; lc = CAMS[sh.id](t0); } const h = BATTLE.horseOf(m.idx, t), c = lc; if (!c?.pos) return horseHead(m, t); return Math.hypot(s.x - c.pos.x, s.z - c.pos.z) < Math.hypot(h.x - c.pos.x, h.z - c.pos.z) ? P3(s.x, s.z, 1.62) : horseHead(m, t); }; })(),
    dead: (() => { let lt = null, lc = null, lz = null; return (m, t) => { if (!((DEAD.get(m.id) ?? Infinity) < t - .4) || m.kind === 'horse') return false; if (t !== lt) { lt = t; lc = CAMS[sh.id](t); lz = null; } const c = lc, w = BATTLE.where(m.idx, t); if (!c?.pos) return true; const fx = c.look.x - c.pos.x, fz = c.look.z - c.pos.z, fn = Math.hypot(fx, fz) || 1;
      if (lz === null) { lz = Math.min(...(o.heads(t) ?? []).filter(Boolean).map(h => ((h.x - c.pos.x) * fx + (h.z - c.pos.z) * fz) / fn), Infinity); } const dz = ((w.x - c.pos.x) * fx + (w.z - c.pos.z) * fz) / fn;
      return !(Math.hypot(w.x - c.pos.x, w.z - c.pos.z) < (DEAD_R[sh.id] ?? 4.5) || (dz > 0 && dz < lz - .3)); }; })() }))); });
for (const [id, Rd] of Object.entries(DEAD_R)) { const set = KEEP.get(id); if (ST[id] === undefined || !set?.add || !CAMS[id]) continue; const [a, b] = shotOf(id);
  for (let t = a; t < b; t += .1) { const c = CAMS[id](t); if (!c?.pos) continue; for (const m of BATTLE.men) { if (!((DEAD.get(m.id) ?? Infinity) < t)) continue; const w = BATTLE.where(m.idx, t); if (Math.hypot(w.x - c.pos.x, w.z - c.pos.z) < Rd + (m.kind === 'horse' ? 2.6 : 0)) set.add(m.id); } } }
if (RUNNERS.length && CAMS.lastOfRout) piece('lastOfRout: keepOut', () => { const memo = { t: null, by: null }, placeAt = (id, t) => { if (memo.t !== t) { memo.t = t; memo.by = new Map(ROUT0.list(t).map(f => [f.id, f])); } return memo.by.get(id); };
  const men = [...ROUT0.ids].filter(id => !RUNNER_IDS.has(id)).map(id => ({ id, kind: 'foot', tall: BATTLE.byId(id)?.tall ?? 1 }));
  KEEP_FLEE = keepOut({ battle: BATTLE, men, cam: CAMS.lastOfRout, from: ST.lastOfRout, to: ST.haldorEnd, few: [...RUNNER_IDS], heads: FEW.lastOfRout?.heads, ground: GY, headOf: (m, t) => { const f = placeAt(m.id, t); return f ? P3(f.x, f.z, 1.62 * (m.tall ?? 1)) : null; } }); });
// (the man bowled over is thrown onto no body lying under his landing: the dead within 1.6 m of his throw's line are left out of that shot)
if (BOWL?.dir) { const set = KEEP.get('bowl'); if (set?.add) { const [a, b] = shotOf('bowl'), A0 = [BOWL.w.x, BOWL.w.z], D_ = BOWL.dir, L = 2.8;
  for (let t = a; t < b; t += .1) for (const m of BATTLE.men) { if (!((DEAD.get(m.id) ?? Infinity) < t) || m.id === BOWLED_ID) continue; const w = BATTLE.where(m.idx, t), u = clamp((w.x - A0[0]) * D_[0] + (w.z - A0[1]) * D_[1], 0, L); if (Math.hypot(w.x - A0[0] - D_[0] * u, w.z - A0[1] - D_[1] * u) < 1.6 + (m.kind === 'horse' ? 1.2 : 0)) set.add(m.id); } } }
const keepMs = Math.round(performance.now() - tKeep);
// the shutter: the views over the riders and over the rout, the whips (between the fights, onto the runner's face), the runner who wipes the lens of S27
const SMEARS = { wheel: smearOf(CAMS.wheel, { samples: 5, flow: .3 }), rout: smearOf(CAMS.rout, { samples: 5, flow: .3 }),
  ...(CAMS.lastOfRout?.whip ? { lastOfRout: whipSmear(CAMS.lastOfRout) } : {}), ...Object.fromEntries(Object.keys(DUEL_WHIPS).map(id => [id, whipSmear(CAMS[id])])),
  ...(CAMS.footMeet ? { footMeet: whipSmear(CAMS.footMeet, { from: ST.circle - 7 * F, to: ST.circle }) } : {}), ...Object.fromEntries(['hammerCharge', 'saddleCut', 'cavClash'].filter(id => CAMS[id]).map(id => [id, whipSmear(CAMS[id], { from: ST[id], to: ST[id] + .3 })])) };
const SUBJECT = { haldorFace: [haldor], order: [haldor], haldorEnd: [haldor], chief: [chief], stepOff: [QF[7]], anvilMarch: [QF[7]], archersReady: [CAP, ...archerFigs], firstVolley: [CAP, ...archerFigs], archersOrder: [CAP, ...archerFigs],
  volleyLands: [RF[7]], peek: [RF[7]], volley2Lands: [RF[12], RF[11]], champOut: [JQ], champsClose: [JQ], champFace: [JR], champPass: [JR], champFall: [JR], ...(CHARGE5.length ? { hammerCharge: [CHARGE5[0].rider] } : {}), ...(CL ? { cavClash: [CL.cuts[0].to.rider, CL.cuts[0].by.rider] } : {}),
  raiderBreak: [HA[0].rider], chaseDraw: [HA[0].rider], chaseHit: [CH.victim.rider], chaseDown: [CH.victim.rider], ...(MEET ? { footMeet: [MEET.men[0].fig, MEET.men[1].fig] } : {}), ...Object.fromEntries(Object.entries(DUEL_SHOTS).map(([id, [pid]]) => [id, [DUEL_FIGS[pid].r, DUEL_FIGS[pid].q]])),
  turner: [TURNER], saddleCut: [TURNER], ...(BOWL ? { bowl: [BW] } : {}), ...(REAR ? { pullUp: [REAR.rider] } : {}), ...(RUNNERS.length ? { lastOfRout: [RUNNERS[0].fig] } : {}) };
const MISSING = CUT.filter(s => !CAMS[s.id]).map(s => s.id); if (MISSING.length) { PIECE_ERRORS.push(`no lens for: ${MISSING.join(', ')}`); console.error('shots without a lens (the plan lens of the shot before is held):', MISSING); for (const s of CUT) if (!CAMS[s.id]) CAMS[s.id] = CAMS[CUT[Math.max(0, CUT.indexOf(s) - 1)].id] ?? CAMS.plan; }
const shotsRaw = CUT.map(s => ({ at: s.at, scene: 'battle', name: s.name, cam: CAMS[s.id], subject: SUBJECT[s.id] ?? null, id: s.id }));
const shots = rig.shots(shotsRaw.map(({ subject, id, ...s }) => ({ ...s, look: LOOK(subject ?? (t => s.cam(t).look), id), ...(SMEARS[id] ? { smear: SMEARS[id] } : {}) })));
// ------------------------------------------------------------------ directing a frame (the plan's 5.7)
function settle() { for (const a of ALL_FIGS) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a); } }
/** The few of every shot, at scene time t: bodies first (the targets before the archers), then what they hold, then the mounts. */
function closeFights(t) {
  for (const f of fighters) { f.visible = false; } for (const f of BAND_FIGS) for (const k of ['weapon', 'shield']) if (f.props[k]) f.props[k].visible = true;
  duelsAt(t); drawMeet(t); drawRunners(t);
  drawHaldor(t); drawChief(t); drawAnvilFive(t);
  VOLLEY1?.drawAt(t); VOLLEY2?.drawAt(t);
  drawRear39(t); drawRear41(t); drawBowl(t); drawPullUp(t);
  if (t >= ST.champOut && t < ST.hammerCharge) JOUSTED.draw(t); else JOUSTED.hide();
  RIDERS.draw(SHOT_NOW === 'hammerCharge' ? t : t); CHASED.draw(t);
  drawArchers(t);
}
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
// (the blows' own, put on the field by hammerAnvilDuels.js), so the bake poses nothing. Without them f1b's backhand read as an empty fist at the Qi blade)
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
// (the scene at the scene's clock: bodies, copies, horses, arrows, snow and the engine are read at WARP(t); the lens's own moves and the sound are on the film's.
// In S17 alone the riders are read CHARGE_LEAD s ahead on their own tracks: hammerAnvilShots.js)
const directors = { battle: t0 => { FILM_T = t0; POSED.t = NaN; SHOT_NOW = CUT.findLast(s => t0 >= s.at - 1e-6)?.id ?? null; KO_NOW = KEEP.get(SHOT_NOW) ?? EMPTY; DRAWN.foot.length = 0; DRAWN.riders.length = 0;
  const t = WARP(t0); drawCopies(t, t + (SHOT_NOW === 'hammerCharge' ? CHARGE_LEAD : 0)); cullAll(); closeFights(t); drawArrows(t); drawGround(t); settle(); faces(t); POSED.t = t0; } };
// (the snow kicked up is not drawn in the big views, where a puff is a pixel)
const HIGH_WIDES = new Set(BIG_VIEWS);
function reset(t0) { const t = WARP(t0); snow.update(t); clods.update(t); spray.update(t); const id = CUT.findLast(s => t0 >= s.at)?.id; snow.group.visible = clods.group.visible = spray.group.visible = !HIGH_WIDES.has(id); }

// ------------------------------------------------------------------ sound (the plan's 2.11): the current film's mix, re-cued: hooves by gait, the string and the air of each loosed arrow,
// shafts into wood and snow, steel on steel and on wood, bodies down, the horses' pass, cries on the frames the faces shout. No video-game sound.
async function soundtrack() {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * story.duration), SR), E = createEpicSound(ctx, { seed: 91 });
  E.wind(0, story.duration, { gain: .05 });
  E.strings(0, PT.charge, ['D3', 'A3', 'F4'], { gain: .03 }); E.strings(PT.charge, story.duration - PT.charge, ['C3', 'G3', 'Eb4'], { gain: .036, trem: .2 });
  for (let t = 1; t < PT.charge + 8; t += .5) E.warDrum(t, { gain: t > PT.charge ? .34 : .22, pitch: .8 });   // Qi's drums, doubled at the charge
  E.warHorn(PT.haldorOrder + .1, 2.4, 'D2', { gain: .2 }); E.grunt(PT.haldorOrder, { gain: .2, pitch: .9, vowel: 'a', len: .6 }); E.grunt(PT.chiefOrder, { gain: .2, pitch: .7, vowel: 'o', len: .7 }); E.grunt(PT.order1, { gain: .18, pitch: 1.0, vowel: 'a', len: .4 }); E.grunt(PT.order2, { gain: .18, pitch: 1.0, vowel: 'a', len: .4 }); E.roar(PT.charge + .6, 2.4, { gain: .18 });
  E.gallop(ST.champOut + .3, JOUST.t + 1.4, { rate: 2.5, gain: .3, riders: 2 }); E.gallop(ST.hammerCharge - .6, ST.raiderBreak, { rate: 2.5, gain: .34, riders: 18 }); E.gallop(ST.raiderBreak, ST.chaseDown + .8, { rate: 2.6, gain: .28, riders: 8 });
  E.gallop(ST.wheel - .8, ST.pullUp + .5, { rate: 2.5, gain: .34, riders: 18 }); E.gallop(ST.rout, ST.haldorEnd, { rate: 2.5, gain: .22, riders: 8 });
  E.bowCreak(CHASED.release - .5, { len: .4, gain: .2 }); E.bowRelease(CHASED.release, { gain: .36 }); E.arrowHit(CHASED.hit, 'armor', { gain: .3 }); E.bodyFall(CHASED.fall.land, { gain: .5 });
  if (CL) for (const c of CL.cuts) { E.swish(c.t - .09, { gain: .3, len: .14, pitch: .85 }); E.bodyHit(c.t, { gain: .5 }); E.grunt(c.t + .04, { gain: .16, pitch: .75, vowel: 'a', len: .25 }); }
  if (CL) for (const f of Object.values(CL.falls)) E.bodyFall(f.land, { gain: .5 });
  if (CUT_TC) { E.swish(CUT_TC - .09, { gain: .3, len: .14, pitch: .85 }); E.bodyHit(CUT_TC, { gain: .5 }); E.grunt(CUT_TC + .04, { gain: .16, pitch: .75, vowel: 'a', len: .25 }); if (CUT_FALL?.flat) E.bodyFall(CUT_FALL.flat, { gain: .45 }); }
  if (BOWL) { E.bodyHit(BOWL.tb, { gain: .5 }); E.grunt(BOWL.tb + .03, { gain: .15, pitch: .8, vowel: 'o', len: .25 }); if (BOWL.fall.land) E.bodyFall(BOWL.fall.land, { gain: .55 }); }
  E.march(PT.start, PT.anvilHolds, { gain: .12 }); E.steps(PT.charge, ST.footMeet + .5, { rate: 9, gain: .24 });
  const near = BATTLE.blows.filter((b, i) => i % 3 === 0 && b.t < story.duration);
  for (const b of near) { if (b.pass) { if (Math.abs(b.t - CHASE.hit) < .05) continue; E.shieldHit(b.t, { gain: .3, breaks: false }); continue; } E.swish(b.t - .08, { gain: .08, len: .12 }); if (b.on === 'board' || b.on === 'heavy') E.shieldHit(b.t, { gain: .16, breaks: false }); else if (b.on === 'blade') E.swordClash(b.t, { gain: .12, heavy: 1 }); else E.bodyHit(b.t, { gain: .14 }); }
  for (const d of BATTLE.downs.filter((_, i) => i % 3 === 0)) E.bodyFall(d.t + .3, { gain: .14 });
  // the close fights, loud: steel on steel, steel on wood, a body
  for (const b of DU.blows) { E.swish(b.at - .1, { gain: b.weight >= 3 ? .26 : .18, len: .16, pitch: b.weight >= 3 ? .8 : 1.15 }); if (b.on === 'blade') E.swordClash(b.at, { gain: .42, heavy: 1 }); else if (b.on === 'board') { E.shieldHit(b.at, { gain: b.weight >= 3 ? .6 : .45, breaks: false }); if (b.weight >= 3) E.warDrum(b.at, { gain: .4, pitch: .8 }); } else if (b.on === 'body') { E.bodyHit(b.at, { gain: .45 }); E.grunt(b.at + .03, { gain: .14, pitch: .78, vowel: 'a', len: .2 }); } }
  for (const e of DU.events) if (e.kind === 'land') E.bodyFall(e.t, { gain: .5 });
  for (const a of ARCHERS) for (const sh of a.seq.list.slice(0, 2)) { E.bowCreak(sh.release - .5, { len: .4, gain: .16 }); E.bowRelease(sh.release, { gain: .3 }); }
  E.swish(JOUST.t - .08, { gain: .26, len: .14 }); E.shieldHit(JOUSTED.tc, { gain: .62, breaks: false }); E.warDrum(JOUSTED.tc, { gain: .4, pitch: .7 }); E.grunt(JOUSTED.tc + .06, { gain: .16, pitch: .7, vowel: 'o', len: .3 }); E.bodyFall(JOUSTED.fall.land, { gain: .7 }); E.mail(JOUSTED.fall.land + .03, { gain: .16, len: .4 });
  for (const a of BATTLE.arrows) { E.bowRelease(a.t0, { gain: .08 }); E.arrowHit(a.hitAt, a.into === 'body' ? 'armor' : 'earth', { gain: .12 }); }
  // the shafts the lens is close to: into a board (wood), a man, the snow
  for (const s of SHAFTS) { if (s.kind === 'board') E.shieldHit(s.th, { gain: .3, breaks: false }); else E.arrowHit(s.th, s.kind === 'body' ? 'armor' : 'earth', { gain: s.kind === 'body' ? .4 : .2 }); }
  for (const V of [VOLLEY1, VOLLEY2]) if (V?.fall) { E.grunt(V.fall.at + .04, { gain: .16, pitch: .8, vowel: 'a', len: .25 }); E.bodyFall(V.fall.at + .45, { gain: .4 }); }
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
// Theater Mode: the cast compacted once, last (cineCompact.js; the plan's 2.9): every full figure and every full horse, after each is built, dressed, surfaced and armed
const compacted = compactCast([...ALL_FIGS, ...ALL_HORSES], { rig, skipHidden: true });
// (the first frame a figure, a horse or an effect is drawn would compile its shaders there: everything is made visible for one compile at load, then put back)
try { const shown = []; scene.traverse(o => { if (!o.visible) { shown.push(o); o.visible = true; } }); stage.renderer.compile(scene, stage.camera); for (const o of shown) o.visible = false; } catch (e) { console.warn('warm-up compile:', e.message); }
await D0.mount({ shots, directors, reset, light: () => {}, grade: () => 'none', physics: PHYSICS, soundtrack, wavBase64, watch: [] });

// ------------------------------------------------------------------ for the builder's look at it, and for the checks when the user has seen the bundle
window.pilot.cast = ALL_FIGS;
window.pilot.checkLooks = (o = {}) => auditLooks({ render: t => window.pilot.renderFrame(t), camera: stage.camera, shots: window.pilot.shotList(), cast: window.pilot.cast, ...o });
/** The sword kit's check (cineSwordFight.auditBlows, the user's rules) on the close fights' blows, on the film's own figures. */
window.pilot.checkBlows = (o = {}) => S.auditBlows({ render: t => window.pilot.renderFrame(t), blows: DU.blows, fighters, swords: true, ...o }).map(f => ({ ...f, who: f.who?.name ?? f.who }));
window.pilot.cutReport = () => DU.blows.filter(b => b.on !== 'air').map(b => ({ name: b.name, at: +b.at.toFixed(3), on: b.on, ...S.measureCut({ render: t => window.pilot.renderFrame(t), at: b.at, by: b.by, to: b.to, on: b.on }) }));
/** film/scripts/check-film-archery.mjs: the four archers' shots and the shot from the saddle (cineArchery.auditArchery), on the film's own figures. */
const shotAudit = [...ARCHERS.map(a => ({ who: a.name + ' (the first volley)', archer: a.archer, shot: a.seq.list[0], target: null, from: ST.archersReady, until: ST.anvilMarch - F })), ...ARCHERS.map(a => ({ who: a.name + ' (the second volley)', archer: a.archer, shot: a.seq.list[1], target: null, from: ST.archersOrder, until: ST.volley2Lands - F })), { who: 'HA1 (the shot from the saddle)', archer: CHASED.archer, shot: CHASED.seq.list[0], target: null, from: ST.raiderBreak, until: ST.chaseDown - F }];
window.pilot.checkArcheryForm = (o = {}) => AR.auditArchery({ render: t => window.pilot.renderFrame(t), shots: shotAudit, ranks: [], fps: FPS, ...o });
window.pilot.checkArchery = async () => shotAudit.map(S_ => ({ label: S_.who, release: S_.shot.release, flight: S_.shot.flight.time, distance: S_.shot.flight.from.distanceTo(S_.shot.flight.to), problems: [] }));
window.pilot.crowd = () => crowdFigures();
window.pilot.compact = Object.assign(compactPilot(), { cast: compacted });
window.pilot.THREE = T; window.pilot.debug = { stage, cast: [...ALL_FIGS, ...ALL_HORSES], horses: ALL_HORSES, rig, battle: BATTLE, battleMs, ride: RIDE, templates: TPL, cull: CULL, set: { far: FAR, near: NEAR, land: LAND, lensSpots: LENS_SPOTS.length }, fights: DU, fighters: DUEL_FIGS, cams: CAMS, few: FEW };
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration }));
window.pilot.faceScript = script;
window.pilot.fps = FPS; window.pilot.times = { ...PT, ...ST };
window.pilot.lookProbe = createLookProbe({ stage, rig, cast: leads, render: t => window.pilot.renderFrame(t) });
window.pilot.impacts = () => DU.blows.map(b => ({ t: b.at, weight: b.weight ?? 2, by: b.by.name, to: b.to?.name, at: b.point, dir: [1, 0, 0], on: b.on, felt: b.on !== 'air' }));
window.pilot.combat = () => [{ name: 'the close fights', from: ST.circle, to: AFTER_FIGHTS, holds: [] }];
// (2026-12-17, the scout's JITTER: the other hits the lenses are kicked by (impactCam, hammerAnvilShots.js): the volleys' shafts on the boards,
//  the snow and the man (S10, S25) and the riders' blows and falls. Undeclared, the first volley's fifteen shafts 2-3 frames apart rang as one
//  shake the fit could not read, and 'volleyLands' was a JITTER at 13.80 and 14.03. Read by the lens pass only (pilot.impacts stays the fights' blows).)
window.pilot.shakes = () => [...(VOLLEY1?.impacts ?? []), ...(VOLLEY2?.impacts ?? []), ...Object.values(RIDE_IMPACTS).flat()].filter(i => Number.isFinite(i?.t)).map(i => ({ t: i.t, weight: i.weight ?? 1 }));
// (2026-12-16, the skill tests' own contacts: a cut laid across a board, the bash and the kick are on the man or his board, meant: his fist at the board,
//  the board and the sole on him (the scout's INTO reads them so); the sword-fight test's own blows, played on the field by the duels)
window.pilot.solidsAllow = DU.blows.filter(b => b.to && (b.on === 'board' || (b.on === 'body' && (b.kind === 'bash' || b.kind === 'kick')))).map(b => ({ a: b.by.name, b: b.to.name, from: b.at - (b.on === 'board' ? .25 : b.kind === 'kick' ? .1 : .05), to: b.at + (b.on === 'board' ? .25 : .2), why: `${b.name}: ${b.on === 'board' ? 'the cut laid across his board' : 'a body blow, the board or the sole on him'}` }));
const BACK = new Set(['champsClose', 'turner']);   // (lenses behind their subject on purpose: closing6 films the champion from behind; the rear rank is seen from behind until it turns)
const camPlan = Object.fromEntries(shots.map(s => { const id = shotsRaw.find(r => r.name === s.name)?.id; return [s.name, { kind: 'free', subject: (SUBJECT[id] ?? [null])[0], ...(BACK.has(id) ? { back: true } : {}) }]; }));
window.pilot.checkCamera = (o = {}) => auditCamera({ render: t => window.pilot.renderFrame(t), camera: stage.camera, shots: window.pilot.shotList(), plan: camPlan, cast: ALL_FIGS, fps: FPS, ...o });
window.pilot.checkStory = o => claimChecker({ claims: {}, lines: story.lines, render: window.pilot.renderFrame, ...o });
/** The army battle's own check (cineArmyBattle.auditArmy) on the battle as played, the foot's clash declared from the first contact to the rout. */
window.pilot.checkArmy = (o = {}) => { const fc = AB.firstContact(BATTLE, 'qiInf2', 'rdInf2'); return AB.auditArmy(BATTLE, { clashes: QI_INF.map((a, k) => ({ a, b: RD_INF[k], from: (fc?.t ?? PT.anvilLocks) + 2, to: PT.rout })), step: 2, ...o }); };
/** film/scripts/check-film-horses.mjs: every full mount, as cineRide.auditRide reads them. */
window.pilot.checkRiding = (o = {}) => R.auditRide({ render: t => window.pilot.renderFrame(t), mounts: [{ name: 'Haldor', horse: HALDOR_H, rider: haldor, from: 0, to: ST.chief - F, hands: 'left' }, { name: 'the champions: QC', horse: JH.q, rider: JQ, from: ST.champOut, to: ST.hammerCharge - F, hands: 'left', clock: WARP }, { name: 'the champions: RC', horse: JH.r, rider: JR, riderUntil: JOUST.t, from: ST.champsClose, to: ST.hammerCharge - F, hands: 'none', busy: () => ({ L: true, R: true }), clock: WARP },
  ...RIDERS.audit().map(m => ({ ...m, clock: WARP })), ...CHASED.audit.mounts], troops: [], fallen: [{ name: 'the champions: RC', fig: JR, from: JOUST.t, until: ST.hammerCharge - F }, ...CHASED.audit.fallen], groundAt, fps: FPS, from: ST.champOut, to: ST.rout - F, ...o });
/** What was solved and picked, for the delivery. */
window.__hammerAnvil = (() => { try { return { errors: PIECE_ERRORS, battleMs, keepMs, archers: { ids: ARCHER_IDS, releases1: ARCHERS.map(a => +a.seq.list[0].release.toFixed(3)), releases2: ARCHERS.map(a => +a.seq.list[1].release.toFixed(3)), launch: ARCHERS.map(a => +(a.seq.list[0].flight?.elevation * 180 / Math.PI).toFixed(1)) },
  joust: { t: JOUSTED.tc, depth: JOUSTED.blow.depth, along: JOUSTED.blow.along, lane: +JOUSTED.lane.toFixed(2), land: +JOUSTED.fall.land.toFixed(2) },
  clash: CL && { cuts: CL.cuts.map(c => ({ t: c.t, by: NAME_OF.get(c.by.rider), to: NAME_OF.get(c.to.rider), depth: +c.depth.toFixed(3), along: c.along, lane: c.lane, least: c.least, moved: c.moved, tries: c.tries })), land: [CL.falls.a.land, CL.falls.b.land].map(x => +x.toFixed(2)) },
  chase: { release: +CHASED.release.toFixed(3), hit: CHASED.hit, planned: CHASE.hit, speed: +CHASED.speed.toFixed(1), range: +CHASED.range.toFixed(1), land: +CHASED.fall.land.toFixed(2) },
  strike: { cut: CUTTER && { by: CUTTER.id, as: NAME_OF.get(CUTTER.rider), to: TURNER_ID, t: CUT_TC, off: [+TURN_OFF.x.toFixed(2), +TURN_OFF.z.toFixed(2)], contact: CUT_DEPTH, moved: CUT_GEO?.moved }, bowl: BOWL && { by: BOWL.by, to: BOWLED_ID, t: BOWL.tb, delay: +STRIKE.bowlDelay.toFixed(2) }, rear: REAR && { id: REAR.id, stop: REAR.geo.stop.map(x => +x.toFixed(1)) }, rear2: REAR2?.id ?? null },
  shafts: SHAFTS.reduce((o, s) => { o[s.set + ':' + s.kind] = (o[s.set + ':' + s.kind] ?? 0) + 1; return o; }, {}), roles: ROLES, riders: RIDERS.assigned.map(a => [a.id, NAME_OF.get(a.rider), +a.from.toFixed(2), +a.to.toFixed(2)]), warp: WARP.stops, lens: window.__lens ?? null, blink: { seeds: BLINK_SEEDS, left: blinkBad }, kept: Object.fromEntries([...KEEP].map(([k, s]) => [k, s.size])) }; } catch (e) { console.error("the build report:", e); return { errors: [...PIECE_ERRORS, "the build report: " + e.message] }; } })();
window.pilot.frameCost = t => { const info = stage.renderer.info, auto = info.autoReset; info.autoReset = false; info.reset(); window.pilot.renderFrame(t); const r = { t, calls: info.render.calls, triangles: info.render.triangles }; info.autoReset = auto; return r; };
/** The builder's count (CAMERA_SHOTS 21, "Check it"): for each shot, the frame with the most people a viewer can read (cineCrowdShots.readableOf: full figures and copies as
 *  drawn), and the softest of its few (the blur of his head by the shot's lens, px of 1080, and its share of his head's width). */
window.pilot.focusReport = ({ step = 3, from = 0, to = Infinity } = {}) => CUT.map((s, i) => { const end = CUT[i + 1]?.at ?? CUT.end; if (end <= from || s.at >= to) return null; const o = FEW[s.id]; let most = { all: -1 }, softest = null, softMin = Infinity;
  for (let t = s.at + F / 2; t < end - 1e-6; t += step * F) { window.pilot.renderFrame(t); directors.battle(t); const c = { ...poseOf(stage.camera), lens: CAMS[s.id](t)?.lens }, figs = ALL_FIGS.filter(f => f.visible);
    const r = focusOf(c, { figures: figs, copies: [...DRAWN.foot, ...DRAWN.riders.map(f => ({ ...f, up: 1.62 }))], few: o && !BIG.has(s.id) ? (posedOf(s.id)(t) ?? o.heads(t)).filter(p => { const q = toScreen(c, p, 16 / 9, camAxes(c)); return q.z > 1.6 && Math.abs(q.x) < 1.05 && Math.abs(q.y) < 1.05; }).map((p, k) => ({ name: 'few ' + k, at: p })) : [] });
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
    for (const a of ALL_FIGS) { if (!a.visible) continue; for (const [nm, o] of [['hips', a.hips], ['chest', a.chest], ['head', a.head]]) { const p = o.getWorldPosition(P.clone()); if (solidAt(p.x, p.y, p.z)) note(`${a.name}'s ${nm}`, 'a block', t); } }
    for (const m of BATTLE.men) { const s = BATTLE.state(m.idx, t); if (s.down) continue; if (solidAt(s.x, GY + 1, s.z)) note(m.id, 'a block', t); }
    await new Promise(r => setTimeout(r, 0));
  }
  return found;
};
