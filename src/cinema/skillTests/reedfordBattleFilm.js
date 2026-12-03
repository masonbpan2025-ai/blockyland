// THE ANNOTATED BUILD (2026-12-01): the film built from film/guides/tests/MAGIC_VFX/ANNOTATED_STORY.md, beside the magic-vfx test's own (magicVfxFilm.js, which
// this started as a copy of and never touches). Its page is skilltest-reedford-battle.html; its bundle film/guides/tests/MAGIC_VFX/skilltest-reedford-battle-theater.
// What the plan changes in this file is marked "the annotated build".
//
// Skill test for film/guides/MAGIC_VFX.md: the battle of Reedford (The Age of Broken Blocks, episode 2, section VII) as the
// tactical simulator's Fire-and-Shock Penetration (the user, 2026-11-28: outputs/skill-tests/magic-vfx/round-03/user/NOTE.md):
// Chu strikes first with its shamans' glowing volley, the witch's staff and her bolt and the fire; the alliance's archers take it
// behind their boards and answer on Chu's centre; the foot moves on; a cavalry wedge punches through the softened centre and the
// foot pours in behind it and splits Chu in two (magicVfxStory.js has the shots). The effects are src/cinema/cineMagicFx.js; the
// field reedfordField.js; the shamans and both armies reedfordCast.js; the battle magicVfxPlan.js, played forward once by the
// army-rush-battle skill's engine (cineArmyBattle.js); the heroes' moves and the lenses magicVfxMoves.js (on cineArchery,
// cineArcherShot, cineSwordFight, cineActing, cineRide). The look is `natural` at dusk, the sun low behind Chu, a far haze, every
// effect's light declared as a source of the shot it lights; figures painted and plated by cineFigureSurface.js; the crowds copies
// of those figures (createSurfacedArmy); the cast compacted for Theater Mode. This file is the set, the dress, the crowds, the
// arrows of the battle, the dust, the sound and what the checks need.
//   ?fault=<kind>   breaks the effects on purpose, for the check (auditMagicFx): no-source, grey-fire, redraw,
//                   no-throw, far-throw, loose-arrow (MAGIC_VFX.md section 8)
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { REEDFORD_BATTLE_STORY as story, CUT, T as ST, FPS, battle as BT, filmAt, ATTACK_IDS, TM2, FINISH } from './reedfordBattleStory.js';
import * as P from './reedfordBattlePlan.js';
import { createMoves } from './reedfordBattleMoves.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook } from '../claudeStage.js';
import { createDirector } from '../claudeDirector.js';
import * as IF from '../ironFigure.js';
import { createMinecraftSword, createMinecraftShield } from '../minecraftWeapons.js';
import { watchLayers } from '../../outfitLayers.js';
import { createLookRig, createLookProbe } from '../cineLook.js';
import { faceScript, auditFaces, replacePaintedFace } from '../cineFaceAct.js';
import { CAST_KIT } from '../brokenCastGemini4.js';
import { EXPRESSIONS } from '../claudeFace.js';
import { claimChecker } from '../cineStory.js';
import * as SF from '../cineFigureSurface.js';
import { createModelArmy, crowdFigures, auditLooks } from '../cineArmy.js';
import * as AB from '../cineArmyBattle.js';
import { gameHorse } from '../cineHorse.js';
import { createEpicSound } from '../epicSound.js';
import { wavBase64 } from '../claudeSound.js';
import { auditCamera, hitStop } from '../cineCamera.js';
import { createArrowTrail } from '../cineArcherShot.js';
import * as A from '../cineActing.js';
import * as AR from '../cineArchery.js';
import * as R from '../cineRide.js';
import * as SW from '../cineSwordFight.js';
import { compactCast, compactPilot } from '../cineCompact.js';
import { buildReedfordField } from '../reedfordField.js';
import * as RC from '../reedfordCast.js';
import * as CS from '../cineCrowdShots.js';
import { createMagicFx, auditMagicFx, blastOnCrowd, FX_BUDGET } from '../cineMagicFx.js';

const PI = Math.PI, F = 1 / FPS, v = (x, y, z) => new T.Vector3(x, y, z);
const Q = new URLSearchParams(location.search), FAULT = Q.get('fault');
const G = P.groundAt, G0 = P.G0, TM = P.TIMES;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// ------------------------------------------------------------------ the field
const stage = await createStage({ seed: 4417, chunks: 6, cine: true });
const { scene } = stage;
const field = buildReedfordField(stage);
const MW = meshWorld(stage, { water: { color: 0x4a6a64, opacity: .86 }, surfaces: { pbr: true } });
// (round 11, Opus M7 and Gemini B5/M3, open three rounds: the white blob over the big views was not the sky's disc (two failed fixes: the exposure, the disc) but
//  the low sun's glint on the river, a mirror at roughness 0.12 under a key 11 degrees up: a slow, muddy river, its surface rough)
if (MW?.water) MW.water.roughness = .62;
Object.assign(stage, addSkyAndHorizon(stage, field.ranges), { groundAt: G });
// The light (round 02, the lead at 20:50: "the whole battle sits in a flat grey-white fog"). Natural at DUSK: the story's Reedford is a
// "foggy afternoon" (BROKEN_BLOCKS_EP2_STORY.md); the battle is the end of that day, the fog lifted to a haze over the far cliffs, the sun
// low in the west behind Chu and the river (the alliance attacks into the sunset; its faces take the last light), as the reference's
// battle is fought under a deep pink-and-violet sky. The haze takes only the far distance; the fires, the staff and the bolt are
// declared sources and light what is near them.
const SUN = [-.86, .2, .2];
const DUSK = {
  haze: { color: '#b49ad0', start: 4, close: 6, reach: 240, hills: .45 },
  sky: { zenith: '#3f4aa6', mid: '#9a78c8', horizon: '#ffa48c', glow: '#ff8a56', anti: '#7270bc', glowWide: .5, clouds: .5, cloud: '#f2b0b4', disc: 1 },
  grade: { saturation: 1.14, contrast: 1.06 },
  // (check-film-look on the first dusk bundle: faces too dark to read in most shots, blacks crushed under the low sun: more fill and sky light, a brighter exposure)
  fill: { intensity: 1.0 }, ambient: { intensity: .85 }, exposure: 1.24,
};
const BASE = { sun: SUN, sunColor: 0xffb48c, sunI: 2.6, hemiSky: 0x8e9ae0, hemiGround: 0x8a6c7a, hemiI: 1.2, top: 0x3f4aa6, horizon: 0xffa48c, glow: 0xff8a56, fog: 0xb49ad0, exposure: 1.1, hills: 0x6a5a7a, focus: [0, G0, 0] };
applyLook(stage, BASE, { fogNear: 90, fogFar: 330 });

// ------------------------------------------------------------------ the effects kit (first: the shots declare its sources)
const fx = createMagicFx(scene, { ground: G, fault: ['grey-fire', 'redraw', 'no-light', 'dark-arrow'].includes(FAULT) ? FAULT : null });

// ------------------------------------------------------------------ the cast (the series' own designs), armed
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
const STEEL = { metalness: .28, roughness: .6 };
// (props.sword / props.axe: the same prop under the name check-film-swords reads a blade by; round 03's first run of it found 0 blows to check)
async function arm(f, item, length = 1.0, o = {}) { f.props.weapon = await createMinecraftSword(o.hand === 'L' ? f.handL : f.handR, item, { length, depth: .06, hand: 'R', ...STEEL, ...o }); f.props[/axe/.test(item) ? 'axe' : 'sword'] = f.props.weapon; f.props.tip = tipOf(f.props.weapon, length); A.gripAtGuard?.(f.props.weapon); IF.wristFists?.(f); return f; }
const board = (f, plank = '#734827') => { f.props.shield = createMinecraftShield(f.handL, { width: .62, height: .94, gripGap: .125, plankColor: plank }); f.props.shield.userData.face = .185; return f; };
const galen = RC.galen(), balin = RC.balin(), tusker = RC.tusker();
const archers = Array.from({ length: 8 }, (_, i) => RC.allianceArcher(i));
const shamans = Array.from({ length: 5 }, (_, i) => RC.chuShaman(i));
const witch = RC.chuWitch(); witch.props.staff = RC.chuStaff(witch.handR);
// (the annotated build, C1; STORY.md I.5 "She throws a fireball": the fire is thrown by the witch herself. The attack act poses its thrower with a throwing right
//  arm, and her staff hand is her right: a second figure of her own design, the ember in its fist. The two are never drawn together; neither has a copy)
const witchF = RC.chuWitch(); witchF.name = 'witchThrow';
// Round 06 (CAMERA_SHOTS.md 21; the user, 2026-11-30): the bolt and the fire are the camera-shots test's attack act (cameraShotsAttack.js), its twelve
// figures as that film builds them from this test's designs: the witch and the thrower (his ember in his fist until it leaves), five archers of fa3
// and five men of fa1's shield line, the six a lens reads close with acting faces (FACIAL_ACTING.md), their leader bare-headed.
{ const m = new T.Mesh(new T.BoxGeometry(.15, .15, .15), new T.MeshStandardMaterial({ color: '#ffb040', emissive: '#ff8a20', emissiveIntensity: 2.6, roughness: .5 }));
  m.name = 'ember'; m.position.set(0, -.03, 0); m.castShadow = false; m.userData.compact = false; m.userData.noFrame = true; witchF.handR.add(m); witchF.props.ember = m; }
const { SKIN } = CAST_KIT;
const actingFace = (fig, look) => { replacePaintedFace(fig, look, IF.paintedFace); fig.userData.skin = look.skin; return fig; };
const ARCHER_IRIS = ['#1b348f', '#27408c', '#3a2a8a', '#1f4a9a', '#2a3a90'];
const boltArchers = [9, 10, 12, 13, 16].map((i, k) => { const f = RC.allianceArcher(i), skin = [SKIN.light, SKIN.villager, SKIN.olive, SKIN.dark][i % 4]; f.name = `boltArcher${k}`;
  actingFace(f, { skin, iris: ARCHER_IRIS[k], hair: [['#2a1c14', '#3e2a1a', '#1e1814'][i % 3], 0], beard: i % 3 === 1 ? '#3a2a1c' : undefined, browThick: .44 });
  f.props.bow = AR.makeBow({ side: 1 }); f.props.bow.rotation.x = PI / 2; f.handL.add(f.props.bow); return f; });
const fireShields = [10, 11, 12, 13, 14].map((i, k) => { const f = RC.allianceSoldier(i, ['qi', 'qi', 'yan', 'qi', 'song'][k]); f.name = k ? `fireShield${k}` : 'qiLeader'; return f; });
{ const f = fireShields[0]; f.props.helmet?.removeFromParent(); f.props.helmet = null; SF.hairShell(f, '#2a1c14', { crown: .08, len: .3, seed: 5 });
  actingFace(f, { skin: SKIN.light, iris: '#1b348f', hair: ['#2a1c14', 0], beard: '#2a1c14', browThick: .44 }); }
// (bogs 10 and 11, round 04: the men of the shock, the one cut down from the saddle and the one who braces as they come through: sword and board)
// (round 10, B4: the duel and the board fight are the sword-fight test's acts II, III and V, where the man who goes down carries no board: bogs 1 and 7, and
//  the duel's Ally 7, fight sword to sword, as the test's raider does; a board toward the lens hid the cut that decides in round 09's duel3 and board3)
// (round 11: the duel and the board fight are the sword-fight test's own acts (magicVfxDuels): Bog 7, Bog 1 and Bog 12 are its raider, the sword in the LEFT hand
//  and no board, so both blades are on the lens's side; Ally 7 is its "balin", whose kit has a board he carries out of sight, as the test hides its own outside act III)
const LEFT = new Set([1, 7, 12]), SWORDED = i => i % 2 || i >= 10, BOARDED = i => SWORDED(i) && !LEFT.has(i), ALLY_BOARD = () => true;
// (round 12, Opus B1: 'bowled' and 'into' had other shots' men in their lines of boards: bogs 13-16, their own, sword and board)
// (the annotated build, C7: 21, not 17: Bogs 17-20 take the second roles Bogs 9 and 11 had, so no man of Chu is in two places in one act)
const bogs = Array.from({ length: 21 }, (_, i) => RC.bogWarrior(i, { weapon: SWORDED(i) || LEFT.has(i) ? 'sword' : 'axe' }));
const allies = Array.from({ length: 10 }, (_, i) => RC.allianceSoldier(i, ['qi', 'qi', 'yan', 'qi', 'qi', 'luvale', 'qi', 'song', 'qi', 'yan'][i]));
const jins = [RC.jinAxeman(0), RC.jinAxeman(1)];
// (three hero riders: the point of the wedge, the man who cuts and the man whose horse bowls one over; their troop-mates are the battle's copies.
//  Round 03's second bundle had five, and the shock and the cut at 846 and 808 draws)
// (round 11, both critics' B1: the lead alone in the cavalry shots: two more full riders, so the troop round the one in the lens is five (HORSE_RIDING S9))
const riders = Array.from({ length: 5 }, (_, i) => RC.allianceRider(i));
// (round 12, Gemini B1 and M3: the lead's dark brown horse read as a silhouette in the shock and hid him as it reared: chestnut, which holds detail in shade (HORSE_RIDING.md); the brown to a trooper)
const horses = riders.map((_, i) => R.createRideHorse({ name: `horse${i}`, coat: ['chestnut', 'creamy', 'gray', 'brown', 'white'][i]   /* (round 05: horse2 gray, critic 2's R1 c: the darkbrown that bowls a man over close to the lens was a flat black cut-out) */, size: P.ALLY_HORSE }));
// (round 16, the user's note of 18:40, point 2 (user/NOTE.md, 0:22, the archer at the full draw): "All people in focus should have the more detailed face as in
//  FACIAL_ACTING.md". Every full figure a lens reads (the archers, the alliance's men and riders, Jin's axemen, the bog-warriors, the fire's shield men) wears the
//  acting face on its own skin (faceSkin + installActingFace by replacePaintedFace, FACIAL_ACTING.md section 2), as the bolt archers and the leader already did,
//  played by its own expression track (the director's: blinks, the strain, startles, pain). Irises and beards from auditFaceDesign (round-16/builder/tools/faceaudit.mjs).
//  Chu's shamans, the witch and the thrower keep their masks: their glowing eyes are MAGIC_VFX's. The crowds' copies keep the kit's face: they are the soft band)
const KIT_SKINS = [SKIN.light, SKIN.villager, SKIN.olive, SKIN.dark], ALLY_IRIS = ['#1b348f', '#27408c', '#3a2a8a', '#1f4a9a', '#2a3a90', '#7a3a1e'], CHU_IRIS = ['#7a3a1e', '#6a2e14', '#5a2410'];
const kitFace = (f, s, k, { beard, hair = '#2a1c14', chu = false } = {}) => { const skin = KIT_SKINS[s % 4], iris = skin === SKIN.dark ? (chu ? '#4a200e' : ['#14247a', '#4a200e'][k % 2]) : (chu ? CHU_IRIS[k % 3] : ALLY_IRIS[k % 6]); return actingFace(f, { skin, iris, hair: [hair, 0], beard, browThick: .44 }); };
archers.forEach((f, i) => kitFace(f, i, i, { beard: i % 3 === 1 ? '#3a2a1c' : undefined, hair: ['#2a1c14', '#3e2a1a', '#1e1814'][i % 3] }));
allies.forEach((f, i) => kitFace(f, i, i + 3, { beard: i % 3 === 1 ? '#3a2a1c' : undefined }));
riders.forEach((f, i) => kitFace(f, 10 + i, i + 1, { beard: (10 + i) % 3 === 1 ? '#3a2a1c' : undefined }));
jins.forEach((f, i) => kitFace(f, i + 1, i + 2, { beard: i % 2 ? '#2a1c14' : '#3a2416' }));
bogs.forEach((f, i) => kitFace(f, i + 2, i, { beard: i % 3 === 1 ? '#2a1c14' : undefined, chu: true }));
fireShields.slice(1).forEach((f, k) => kitFace(f, 11 + k, 11 + k, { beard: (11 + k) % 3 === 1 ? '#3a2a1c' : undefined }));
await Promise.all([
  arm(galen, 'iron_sword', 1.0), arm(balin, 'iron_sword', 1.05), arm(tusker, 'iron_axe', 1.2, { depth: .09 }),
  ...bogs.map((f, i) => arm(f, SWORDED(i) || LEFT.has(i) ? 'iron_sword' : (i % 3 ? 'stone_axe' : 'iron_axe'), 1.0, LEFT.has(i) ? { hand: 'L' } : {})),
  ...allies.map(f => arm(f, 'iron_sword', 1.0)), ...jins.map(f => arm(f, 'iron_axe', 1.05)), ...riders.map(f => arm(f, 'iron_sword', 1.05)), ...fireShields.map(f => arm(f, 'iron_sword', 1.0)),
]);
board(balin); bogs.forEach((f, i) => { if (BOARDED(i)) board(f, '#3a1e16'); }); allies.forEach((f, i) => { if (ALLY_BOARD(i)) board(f); }); fireShields.forEach(f => board(f));
allies[7].props.shield.visible = false;   // (round 11: carried out of sight, the test's balin outside act III)
// (round 11: the duel's and the board fight's men of Chu are the sword-fight test's raider, seen from his back three-quarter by its lenses: his hood ends
//  behind the plane of his face, as the test trims its raider's (army-rush-battle's trimHood, the same measure), so from the side a cheek and an eye show)
function trimHood(f) { const [hw, , hd] = f.spec.head.size; let n = 0; const meshes = []; f.head.traverse(o => { if (o.isMesh && o.parent === f.head) meshes.push(o); });
  for (const m of meshes) { if (!m.geometry) continue; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, w = (b.max.x - b.min.x) * m.scale.x, h = (b.max.y - b.min.y) * m.scale.y, d = (b.max.z - b.min.z) * m.scale.z;
    if (Math.abs(m.position.x) > hw * .4 && w < hw * .25 && d > hd * .85 && h > .3) { m.scale.z = .5; m.position.z += hd * .27; n++; }
    else if (Math.abs(m.position.x) > hw * .4 && w < hw * .25 && d < hd * .25 && h > .3 && m.position.z < -hd * .35) { m.position.z += hd * .5; n++; } }
  f.userData.hoodTrim = n; if (!n) console.warn(`trimHood: no hood sides found on ${f.name}`); }
for (const i of LEFT) trimHood(bogs[i]);
trimHood(bogs[3]);   // (round 12, Opus M2 and Gemini M2: the archer's shot's man; his deep hood hid his face on the arrival)
// (what is shown and hidden while the film plays is drawn as its own piece: Balin's and Ally 2's boards (the test hides them outside act III), Bog 7's sword (let go as he falls))
for (const piece of [balin.props.shield, allies[2].props.shield, allies[7].props.shield, bogs[7].props.weapon]) piece?.traverse(o => { o.userData.compact = false; });
const people = [galen, balin, tusker, ...archers, ...shamans, witchF, witch, ...bogs, ...allies, ...jins, ...riders, ...boltArchers, ...fireShields];
const cast = [...people, ...horses];
for (const a of cast) scene.add(a);
// small pieces lie on a body that throws the shadow already (the archery test's measure)
for (const a of people) a.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || !o.castShadow) return; o.geometry.computeBoundingBox(); const s = o.geometry.boundingBox.getSize(new T.Vector3()).multiply(o.scale); if (Math.max(s.x, s.y, s.z) < .2) o.castShadow = false; });
const dust = A.createDust(scene, { color: 0x5a4a34, size: 1.3 });
// (round 16, Opus m2, Gemini m1: the hooves' dust was this dark earth on the dark dusk turf and did not read. HORSE_RIDING's own (horseRidingFilm.js): pale dust
//  and dark clods from every hoof, here drawn instanced, one draw each)
const hoofDust = A.createDustInstanced(scene, { color: 0xc9b48a, max: 420, life: .8, opacity: .5 }), clods = A.createDustInstanced(scene, { color: 0x5e4a30, max: 140, life: .5, size: 1.1, opacity: .8 });
const hoofBurst = e => { hoofDust.burst(e, e.n); if (e.strength > .3) clods.burst({ ...e, strength: e.strength * 1.5, size: .22, low: .5, n: 2 }, 2); };

// ------------------------------------------------------------------ the battle, played forward once (magicVfxPlan; cineArmyBattle)
const HIDDEN = [];
const BATTLE = P.makeBattle({ hidden: HIDDEN });
const D = await createDirector({ story, stage, cast, audioDir: null });
let FIG_STARTLE = null;   // (round 05: the full figures' answers to the attacks beside them, filled before the film plays; startleQ below)
const MV = createMoves({ galen, balin, tusker, archers, shamans, thrower: witchF, witch, bogs, allies, jins, riders, horses, attack: { witch, thrower: witchF, archers: boltArchers, shields: fireShields } }, { pose: (fig, w, t, q) => D.act(fig, w, t, startleQ(fig, w, t, q)), root: scene, fault: null, battle: BATTLE });
HIDDEN.push(...MV.hidden);
// (round 11, Gemini m2: the rank's own arrows standing in the grass before Chu's front, where the board fight is, were white crosses: the dusk-worn tone of the volleys'
//  arrows, each its own material, once it is in the ground; in flight it keeps the kit's)
const RANK_ARROWS = MV.seqs.archers.flatMap(q => (q.list ?? []).filter(sh => sh.mesh && sh.flight).map(sh => { const ms = []; sh.mesh.traverse(o => { if (o.isMesh && o.material) { o.material = o.material.clone(); o.userData.compact = false; ms.push({ m: o.material, c0: o.material.color.clone() }); } }); return { ms, hit: sh.flight.hit ?? (sh.flight.release + sh.flight.time) }; }));
const WORN = new T.Color(0xa49a8a), wornArrows = b => { for (const a of RANK_ARROWS) for (const q of a.ms) (b >= a.hit ? q.m.color.copy(q.c0).multiply(WORN) : q.m.color.copy(q.c0)); };
// (the annotated build, C1: her staff stands planted in the ground a pace behind her left shoulder while she throws, its crystal still lit: shown in 'throw' only)
const planted = new T.Group(); planted.name = "the witch's staff, planted"; planted.position.set(...MV.planted.at); planted.rotation.z = MV.planted.tip; planted.visible = false; scene.add(planted); RC.chuStaff(planted);
const ATK = MV.attack; scene.add(ATK.set);   // (round 06: the attack act; what has left a hand in it lies in its group)   // (the battle reads its hidden list as it is asked: the copies the full figures stand in for)

// ------------------------------------------------------------------ faces (FACIAL_ACTING.md): Galen, Tusker and Balin act; the rest wear one expression a beat
const MT = MV.times, FT = MV.fights;
const CHU_LINE = new T.Vector3(-20, G0 + 1.8, 4);
// (the annotated build, 2.7 and 5.3: one script for the film. Every figure a close shot is about and whose feeling changes in it is in the script (a change in 4-8
//  frames, eyes to a look target, no blink on a cut): Galen, whose two orders are lines; Tusker; Balin; the shield men and archers of 'behind'; the archer of the
//  shot; the lead rider; the men of Chu who are struck or who answer. Beats are on film time; a beat tied to a battle moment is at filmAt(b). The body's pose owns
//  the head (headShare 0). A figure in the script wears no track)
const fn = n => F * n, SKY_W = new T.Vector3(-25, G0 + 30, 0), FIRE = new T.Vector3(8.1, G0 + 1.2, 19.2), FIELD = new T.Vector3(-30, G0 + 1.8, 18), ALLY_LINE = new T.Vector3(10, G0 + 1.5, 8);
// (a beat's emotion may be a pose of its own, FACIAL_ACTING.md section 3: the strain of a full draw, or of an arm braced under a board)
const STRAIN = { lidU: .45, lidL: .35, browY: -.6, browTilt: 18, mouthOpen: .3, mouthW: 2.2, smile: -.5, teeth: 1, headPitch: -.04 };
const SC = { galen, tusker, balin, ally0: allies[0], ally5: allies[5], ally6: allies[6], ally7: allies[7], archer1: archers[1], archer2: archers[2], archer3: archers[3], archer5: archers[5], rider0: riders[0],
  bog3: bogs[3], bog6: bogs[6], bog7: bogs[7], bog8: bogs[8], bog9: bogs[9], bog10: bogs[10], bog11: bogs[11] };
const N = Object.fromEntries(Object.entries(SC).map(([k, fig]) => [k, fig.name])), SCRIPTED = new Set([...Object.values(N), ...Object.keys(ATK.faceCast)]);
const relOf = (i, k) => filmAt(MV.seqs.archers[i].list[k].release), GF = MV.glowFaceFrames, g = n => ST.glowhit + fn(n), bh = n => ST.behind + fn(n);
const cutsBy = fig => MV.blows.filter(q => q.by === fig.name && q.kind === 'cut' && !q.finisher).map(q => filmAt(q.at));
const script = faceScript({
  cast: { ...Object.fromEntries(Object.values(SC).map(fig => [fig.name, fig])), ...ATK.faceCast }, lines: story.lines, duration: story.duration, cuts: MV.cuts,
  opening: { [N.galen]: 'resolve', [N.tusker]: 'resolve', [N.balin]: 'resolve', [N.ally0]: 'fury', [N.ally5]: 'fury', [N.ally6]: 'fury', [N.ally7]: 'resolve', [N.archer1]: 'resolve', [N.archer2]: 'resolve', [N.archer3]: 'resolve', [N.archer5]: 'resolve', [N.rider0]: 'resolve',
    [N.bog3]: 'resolve', [N.bog6]: 'fury', [N.bog7]: 'fury', [N.bog8]: 'fury', [N.bog9]: 'fury', [N.bog10]: 'fury', [N.bog11]: 'fury' },
  beats: [
    // (the attack act's men a lens reads close: cameraShotsAttack.js; the archer who shades his eyes is alarmed, eyes open, not shouting with them shut)
    ...ATK.faceBeats.map(q => q.emotion === 'shout' ? { ...q, emotion: 'alarm' } : q),
    // 4 glowhit: each waits for it in fury, sees it on his own frame, braces, and 12-16 frames after his arrow is himself again
    { t: ST.glowhit, who: N.ally5, emotion: 'fury', snap: true }, { t: g(GF[2][0]), who: N.ally5, emotion: 'fear', look: SKY_W }, { t: g(GF[2][1]), who: N.ally5, emotion: STRAIN }, { t: g(GF[2][2]), who: N.ally5, emotion: 'resolve', look: CHU_LINE },
    { t: ST.glowhit, who: N.ally6, emotion: 'fury', snap: true }, { t: g(GF[3][0]), who: N.ally6, emotion: 'alarm', look: SKY_W }, { t: g(GF[3][1]), who: N.ally6, emotion: STRAIN }, { t: g(GF[3][2]), who: N.ally6, emotion: 'fury', look: CHU_LINE },
    { t: ST.glowhit, who: N.archer3, emotion: 'resolve', look: SKY_W, snap: true }, { t: g(29), who: N.archer3, emotion: 'alarm' }, { t: g(37), who: N.archer3, emotion: 'resolve', look: allies[6] },
    // 11 behind
    { t: ST.behind, who: N.ally5, emotion: 'resolve', snap: true }, { t: bh(14), who: N.ally5, emotion: 'alarm', look: SKY_W }, { t: bh(29), who: N.ally5, emotion: 'fear', look: allies[6] }, { t: bh(44), who: N.ally5, emotion: 'resolve', look: CHU_LINE },
    { t: ST.behind, who: N.ally6, emotion: 'notice', look: FIRE, snap: true }, { t: bh(20), who: N.ally6, emotion: 'alarm', look: SKY_W }, { t: bh(26), who: N.ally6, emotion: 'pain', blink: false },
    { t: ST.behind, who: N.archer2, emotion: 'resolve', look: CHU_LINE, snap: true },
    { t: ST.behind, who: N.archer3, emotion: 'resolve', look: allies[6], snap: true }, { t: bh(31), who: N.archer3, emotion: 'surprise', look: allies[6] }, { t: bh(38), who: N.archer3, emotion: 'fear' }, { t: bh(50), who: N.archer3, emotion: 'fury', look: CHU_LINE },
    // 12 galen: his two lines carry the shout; between them resolve. The three who draw: the strain as each reaches his anchor
    { t: ST.galen, who: N.galen, emotion: 'resolve', look: allies[6], snap: true }, { t: ST.galen + fn(6), who: N.galen, emotion: 'resolve', look: CHU_LINE },
    { t: ST.galen, who: N.ally5, emotion: 'resolve', snap: true }, { t: ST.galen + fn(14), who: N.ally5, emotion: 'notice', look: galen }, { t: ST.galen + fn(30), who: N.ally5, emotion: 'resolve', look: CHU_LINE },
    { t: ST.galen, who: N.archer3, emotion: 'fury', look: CHU_LINE, snap: true }, { t: ST.galen + fn(16), who: N.archer3, emotion: STRAIN }, { t: relOf(3, 0) + fn(1), who: N.archer3, emotion: 'resolve' },
    { t: ST.galen, who: N.archer2, emotion: 'resolve', snap: true }, { t: ST.galen + fn(25), who: N.archer2, emotion: STRAIN }, { t: relOf(2, 0) + fn(1), who: N.archer2, emotion: 'resolve' },
    // 14-16 the archer's shot: the strain as he pulls; the mouth opens on the release; the release again, slowly, easing; his neighbours at the strain until each looses
    { t: ST.draw, who: N.archer5, emotion: 'resolve', snap: true }, { t: ST.draw + fn(4), who: N.archer5, emotion: STRAIN }, { t: TM2.release - fn(2), who: N.archer5, emotion: 'shout', amount: .5, blink: false }, { t: ST.slow, who: N.archer5, emotion: STRAIN, tempo: 3.5, blink: false, snap: true },
    { t: ST.draw, who: N.archer1, emotion: 'resolve', snap: true }, { t: ST.draw + fn(12), who: N.archer1, emotion: STRAIN }, { t: relOf(1, 1) + fn(1), who: N.archer1, emotion: 'resolve' },
    { t: ST.slow, who: N.archer3, emotion: STRAIN, snap: true, tempo: 3.5, blink: false }, { t: relOf(3, 1) + fn(1), who: N.archer3, emotion: 'resolve', tempo: 3.5, blink: false },
    // 17 hit2, 18-19 sky, land
    { t: ST.hit2, who: N.bog3, emotion: 'surprise', look: new T.Vector3(-8, G0 + 9, 6.6), snap: true }, { t: TM2.hit, who: N.bog3, emotion: 'pain', blink: false },
    { t: ST.hit2, who: N.bog9, emotion: 'fury', snap: true }, { t: ST.hit2 + fn(5), who: N.bog9, emotion: 'alarm', look: bogs[3] }, { t: ST.hit2 + fn(18), who: N.bog9, emotion: 'fear' },
    { t: ST.hit2, who: N.bog11, emotion: 'fury', snap: true }, { t: ST.hit2 + fn(7), who: N.bog11, emotion: 'surprise', look: bogs[3] },
    { t: ST.sky, who: N.bog9, emotion: 'fear', look: SKY_W, snap: true }, { t: filmAt(MT.peek), who: N.bog9, emotion: 'alarm', look: ALLY_LINE },
    { t: ST.sky, who: N.bog11, emotion: 'fear', look: SKY_W, snap: true }, { t: ST.land + fn(30), who: N.bog11, emotion: 'fury', look: ALLY_LINE },
    // 22 march, 23 files, 32 runin
    { t: ST.march, who: N.balin, emotion: 'resolve', look: CHU_LINE, snap: true }, { t: ST.march + fn(40), who: N.balin, emotion: 'shout' }, { t: ST.march + fn(52), who: N.balin, emotion: 'resolve' },
    { t: ST.march, who: N.ally0, emotion: 'fury', look: CHU_LINE, snap: true },
    { t: ST.files, who: N.tusker, emotion: 'resolve', look: CHU_LINE, snap: true }, { t: ST.files + fn(40), who: N.tusker, emotion: 'notice', look: new T.Vector3(22, G0 + 2, -3) }, { t: ST.files + fn(58), who: N.tusker, emotion: 'fury', look: CHU_LINE },
    { t: ST.files, who: N.ally7, emotion: 'resolve', look: CHU_LINE, snap: true },
    { t: ST.runin, who: N.balin, emotion: 'fury', snap: true }, { t: ST.runin + fn(9), who: N.balin, emotion: 'shout' }, { t: ST.runin, who: N.ally0, emotion: 'shout', snap: true },
    // 24-30 the lead rider; 27, 29 the men struck
    { t: ST.horse, who: N.rider0, emotion: 'resolve', look: CHU_LINE, snap: true }, { t: ST.horse + fn(8), who: N.rider0, emotion: 'shout' },
    { t: ST.into, who: N.rider0, emotion: 'fury', snap: true }, { t: filmAt(MT.tShock) - fn(5), who: N.rider0, emotion: 'shout', blink: false },
    { t: ST.through, who: N.rider0, emotion: 'fury', snap: true }, { t: ST.through + fn(16), who: N.rider0, emotion: 'shout', blink: false },
    { t: ST.into, who: N.bog10, emotion: 'fear', snap: true }, { t: filmAt(MT.tShock), who: N.bog10, emotion: 'pain', blink: false },
    { t: ST.bowled, who: N.bog6, emotion: 'fury', snap: true }, { t: filmAt(MT.tBowl) - fn(6), who: N.bog6, emotion: 'alarm' }, { t: filmAt(MT.tBowl), who: N.bog6, emotion: 'pain', blink: false },
    // 33 the grass
    { t: ST.grass, who: N.ally0, emotion: 'fury', snap: true }, { t: ST.grass + fn(14), who: N.ally0, emotion: 'pain' }, { t: ST.grass + fn(27), who: N.ally0, emotion: 'fury' }, { t: ST.grass + fn(33), who: N.ally0, emotion: 'shout', blink: false },
    { t: ST.grass, who: N.bog8, emotion: 'fury', snap: true }, { t: ST.grass + fn(31), who: N.bog8, emotion: 'fear' }, { t: FINISH.grass, who: N.bog8, emotion: 'pain', tempo: 3, blink: false },
    // 35-42 the duel: Ally 7 in resolve, fury into each of his cuts, a shout on the cut that decides; Bog 7 in fury, surprised when his cut at the head meets nothing, pain from the cut, slowly
    { t: ST.duel, who: N.ally7, emotion: 'resolve', snap: true }, ...cutsBy(allies[7]).flatMap(t => [{ t: t - fn(3), who: N.ally7, emotion: 'fury' }, { t: t + fn(7), who: N.ally7, emotion: 'resolve' }]), { t: FINISH.duel - fn(4), who: N.ally7, emotion: 'shout', blink: false },
    { t: ST.duel, who: N.bog7, emotion: 'fury', snap: true }, { t: ST.duel2 + fn(18), who: N.bog7, emotion: 'surprise' }, { t: FINISH.duel, who: N.bog7, emotion: 'pain', tempo: 3, blink: false },
    // 43-47 the board fight: the sword-fight test's own beats for its winner (moves' boardFaces)
    ...MV.boardFaces.map(([b, e], i) => ({ t: i ? filmAt(b) - (e === 'pain' ? .05 : 0) : ST.board, who: N.balin, emotion: e, ...(i ? (e === 'resolve' ? {} : { blink: false }) : { snap: true }) })),
    // 49 last: his eyes come up from the man to the field, where Chu's southern half runs for the river; as his sword comes down the set face of the fight eases
    { t: ST.last, who: N.balin, emotion: 'resolve', look: bogs[1], snap: true }, { t: ST.last + fn(21), who: N.balin, emotion: 'resolve', look: FIELD }, { t: ST.last + fn(40), who: N.balin, emotion: 'calm', amount: .8 },
    { t: ST.last, who: N.ally7, emotion: 'fury', look: bogs[1], snap: true }, { t: ST.last + fn(30), who: N.ally7, emotion: 'resolve', look: FIELD },
  ].filter(q => Number.isFinite(q.t)).sort((a, b) => a.t - b.t),
});
const faces = t => { for (const a of [...Object.values(SC), ...Object.values(ATK.faceCast)]) if (a.visible) a.updateMatrixWorld(true); script.apply(t, undefined, { headShare: 0 }); };

// (expressions are written on the bodies' clock, the battle's, and kept on the film's: the director plays them at film time. Round 06, the Gemini
//  critic's G1: kept on the battle's, a struck man's pain came 3-4 s before his blow in every act after the archer's shot)
const exprKeys = new Map(), setExpr = (name, keys) => exprKeys.set(name, keys.map(([t, e]) => [t > 0 ? filmAt(t) : t, e]));   // (round 05: merged with each figure's startles before the film plays)
for (const f of [...allies, ...jins, ...riders]) setExpr(f.name, [[0, 'fierce']]);
for (const f of archers) setExpr(f.name, [[0, 'determined']]);
// (round 15, Gemini m6: the archer's face calm at the full draw; ARCHERY S2's strains as he pulls, film time: the pull begins 4 frames into 'draw')
exprKeys.set(MV.kits.archers[5].fig.name, [[0, 'determined'], [ST.draw + 4 / 30, 'strain'], [ST.hit2, 'determined']]);
for (const f of bogs) setExpr(f.name, [[0, 'fierce']]);
for (const [name, keys] of MV.glowFaces()) exprKeys.set(name, keys);   // (round 07: the shield line's own faces, film time)
for (const [name, keys] of MV.struckFaces()) exprKeys.set(name, keys);
// (the annotated build, 2.7: the tracks of the figures the script has not: the archers' strain before each release; Archer 7 under the second volley; the lines of
//  boards in the shock, each man his own fear and his own start at the cut; and no track for a figure in the script)
{ const tr = (fig, keys) => exprKeys.set(fig.name, [...(exprKeys.get(fig.name) ?? [[0, 'determined']]), ...keys].sort((a, b) => a[0] - b[0]));
  archers.forEach((fig, i) => { if (SCRIPTED.has(fig.name)) return; tr(fig, MV.seqs.archers[i].list.flatMap(sh => [[filmAt(sh.release) - .55, 'strain'], [filmAt(sh.release) + F, 'determined']])); });
  tr(archers[7], [[ST.behind, 'worried'], [ST.behind + 33 * F, 'surprised'], [ST.behind + 46 * F, 'determined']]);
  const line = (L, t0, tc) => (L ?? []).forEach((q, j) => tr(q.fig, [[0, 'fierce'], [t0 + (2 + 5 * j) * F, 'dread'], [tc + (6 + 4 * j) * F, 'shock']]));
  line(MV.lines.into, ST.into, filmAt(MT.tShock)); line(MV.lines.saddle, ST.saddle, filmAt(MT.tSaddle)); line(MV.lines.bowled, ST.bowled, filmAt(MT.tBowl));
  if (MV.bracer) tr(MV.bracer.fig, [[0, 'fierce'], [ST.into + 4 * F, 'strain'], [filmAt(MT.tShock) + 8 * F, 'shock']]);
  for (const n of SCRIPTED) exprKeys.delete(n); }   // (round 06, G1: already on film time: pained from the frame each is struck)

// ------------------------------------------------------------------ the crowds: copies of polished figures (createSurfacedArmy)
// A crowd's copies move only their arms' joints, never a wrist: the template's blade is turned in its fist to point ahead with the arm down,
// so it comes up and over as the arm swings and never points back over the shoulder (check-film-swords: 'at rest its blade points up the
// forearm'; the user, episode 2: 'Qi soldiers still hold sword in backward way'). Turned about the grip, so it stays in the fist.
function bladeAhead(f) {
  const w = f.props.weapon; if (!w) return; f.updateMatrixWorld(true);
  const inv = f.matrixWorld.clone().invert(), base = w.getWorldPosition(v(0, 0, 0)).applyMatrix4(inv), cur = w.localToWorld(v(0, .8, 0)).applyMatrix4(inv).sub(base).normalize();
  const qf = new T.Quaternion().setFromUnitVectors(cur, v(0, -.25, -1).normalize()), figQ = f.getWorldQuaternion(new T.Quaternion()), parQ = w.parent.getWorldQuaternion(new T.Quaternion());
  w.quaternion.premultiply(parQ.clone().invert().multiply(figQ.clone().multiply(qf).multiply(figQ.clone().invert())).multiply(parQ));
}
const surfacedTemplate = async (make, item, shield, bow) => { const f = make(); if (item) { await arm(f, item, 1.0); bladeAhead(f); } if (shield) board(f, shield === true ? '#734827' : shield); if (bow) { f.props.bow = AR.makeBow({ side: 1 }); f.props.bow.rotation.x = PI / 2; f.handL.add(f.props.bow); } return f; };
const T_CHU = await Promise.all([surfacedTemplate(() => RC.bogWarrior(20, { floor: false }), 'iron_axe'), surfacedTemplate(() => RC.bogWarrior(21, { floor: false }), 'iron_sword', '#3a1e16')]);
const T_QI = await Promise.all([surfacedTemplate(() => RC.allianceSoldier(20, 'qi', { floor: false }), 'iron_sword', true)]);
const T_JIN = await Promise.all([surfacedTemplate(() => RC.jinAxeman(20, { floor: false }), 'iron_axe')]);
const T_ARCH = await Promise.all([0].map(i => surfacedTemplate(() => RC.allianceArcher(20 + i, { floor: false }), null, false, true)));
const T_RIDER = await Promise.all([surfacedTemplate(() => RC.allianceRider(20, { floor: false }), 'iron_sword')]);
// (the frame's cost: each template of a crowd is 25-32 draws and each coat of the crowd's horses about 55; round 03's first bundle had 10 of 33
// shots over 700 with Chu on three templates, each of the alliance's crowds on two and the horses on two coats: now two, one and one)
// (round 05: the copies' faces are painted from claudeFace's EXPRESSIONS, and three more are painted for the men an attack startles: before this the
// copies had no face sets, so every copy wore one calm face whatever he did: the user at 0:11, "the other soldier's facial expression are too calm")
const army = (name, templates, n, o = {}) => { const r = SF.createSurfacedArmy(scene, createModelArmy, { n, figures: templates.map(t => () => t), faceSets: EXPRESSIONS, expressions: FAULT === 'calm' ? [] : ['shock', 'pain'],   /* (angry drawn as fierce, grim as stern: cineArmy's FACE_FALLBACK; one more draw a template, not three) */ ...o }); r.name = name; return r; };
const unitSize = units => BATTLE.men.filter(m => units.includes(m.unit)).length;
const UNITS = BATTLE.units.map(u => u.id);
// (the north foot is on the Qi crowd too, its two front ranks the Jin axes: a crowd is 25-35 draws wherever any of it is seen)
const IS = { chu: u => /^ei/.test(u), qi: u => /^fi/.test(u) || /^fs/.test(u), yan: () => false, archers: u => /^fa/.test(u), horse: u => /^fc/.test(u) };
const CROWDS = {
  chu: army('Chu bog-warriors', T_CHU, unitSize(UNITS.filter(IS.chu)) + 24, { weapon: 'axe' }),
  qi: army('the alliance (Qi, Song, Yan)', T_QI, unitSize(UNITS.filter(IS.qi)) + 12, { weapon: 'sword' }),
  jin: army('the Jin axes', T_JIN, 14, { weapon: 'axe' }),
  archers: army('the alliance\'s archers', T_ARCH, unitSize(UNITS.filter(IS.archers)) + 8, { weapon: 'bow' }),
  horse: army('the alliance\'s horse', T_RIDER, unitSize(UNITS.filter(IS.horse)), { kind: 'horse', weapon: 'sword', horses: ['brown', 'gray'].map(c => () => gameHorse({ name: 'crowdHorse' + c, coat: ['white', 'creamy', 'chestnut', 'brown', 'black', 'gray', 'darkbrown'].indexOf(c), marking: 0, scale: P.ALLY_HORSE })) }),
};
window.__armies = Object.values(CROWDS).map(c => ({ name: c.name, army: c.army, weapon: c.name.includes('archers') ? 'bow' : c.name.includes('Jin') || c.name.includes('Chu') ? 'axe' : 'sword' }));   // (army: what check-film-swords reads the copies' melee from)
window.__armyTemplates = [...T_CHU, ...T_QI, ...T_JIN, ...T_ARCH, ...T_RIDER].map(fig => ({ fig, weapon: fig.props?.bow ? 'bow' : fig.props?.weapon ? 'sword' : null, kind: 'man' }));

// ------------------------------------------------------------------ the battle's men, as copies (their states in cineArmy's names)
// the archers draw for each release (0.9 s up to full draw, held, loosed); the shield men's boards up from when they see the glow; Chu's
// centre's boards up under the barrage; a man the bolt or a fire reached thrown or knocked down (cineMagicFx.blastOnCrowd)
const RELEASES = new Map(); for (const a of BATTLE.arrows) (RELEASES.get(a.by) ?? RELEASES.set(a.by, []).get(a.by)).push(a.t0);
const drawOf = (id, b) => { const rs = RELEASES.get(id); if (!rs) return 0; const next = rs.find(r => r > b - .25); if (next === undefined) return 0; const k = next - b; return k > .9 ? 0 : k > .45 ? (.9 - k) / .45 : k > 0 ? 1 : clamp(1 + k / .25); };
const T_GLOW = TM.shamans[0] + .5, [BAR0, BAR1] = TM.barrage;
const seedOf = new Map(BATTLE.men.map(m => [m.id, m.seed]));
// (round 04, F4: every copy that is not walking was a statue: each is posed by army-rush-battle's copyPose, as armyRushBattleFilm.js does: his
//  own arm, his weight, his head, a breath; a man in a fight never still; the fallen each his own way, the weapon let go. And the men within 6 m
//  of the bolt or a fire, beyond what it throws, flinch from its flash: the board or the arm up and a lean away over 5 frames, held 0.5 s)
const FLINCH = 6;
const flinchOf = (x, z, b) => { let k = 0; for (const q of P.BLASTS) { const s = b - q.t; if (s < 0 || s > 1.4) continue; const d = Math.hypot(x - q.at[0], z - q.at[2]); if (d > FLINCH) continue; k = Math.max(k, clamp(s / (5 * F)) * (1 - clamp((s - .55) / .8)) * (1 - .5 * d / FLINCH)); } return k; };
function stateOf(s, b) {
  const u = s.unit; let f = { ...s, y: G0 };
  if (IS.archers(u)) { if (!/x$/.test(u)) f.draw = drawOf(s.id, b); f.yaw = P.WEST + (P.hash(seedOf.get(s.id), 3) - .5) * .12; }
  if (/^fs/.test(u) && b > T_GLOW) f.guard = Math.max(f.guard ?? 0, 1);
  if (IS.chu(u) && !f.attack && b > BAR0 + 1 && b < BAR1 + 2 && P.CHU_CENTRE.includes(u)) f.guard = Math.max(f.guard ?? 0, .8 * clamp((b - BAR0 - 1) / .6));
  if (/x$/.test(u)) { f = blastOnCrowd(f, { x: s.x, z: s.z, seed: seedOf.get(s.id) / 1000 }, P.BLASTS.filter(q => b >= q.t), b); if (FAULT !== 'calm' && ((f.dead ?? 0) > 0 || (f.lift ?? 0) > .02)) f.expr = 'pain'; }   /* (round 05: a man the blast throws shows it) */
  else if (!f.dead && !f.startle) { const k = flinchOf(s.x, s.z, b);   /* (round 05: a man the battle's startle answers takes his own answer, not this one flinch for all) */ if (k > 0) { f.guard = Math.max(f.guard ?? 0, k); f.lean = (f.lean ?? 0) - .22 * k; f.headPitch = (f.headPitch ?? 0) - .15 * k; } }
  // (F9: the marching foot carried its boards level at the waist, like trays: a board is carried up, guard 0.3, as copyPose gives a man who stands)
  if (/^fi/.test(u) && !f.dead) f.guard = Math.max(f.guard ?? 0, .3);
  // (round 05, the user at 0:42: Chu's outer blocks, once the wedge is through, stand braced, boards up, facing the breach)
  if (/^ei[14]$/.test(u) && !f.dead && !f.attack && b > TM.through) f.guard = Math.max(f.guard ?? 0, .8 * clamp((b - TM.through) / .4));
  f = AB.copyPose(f, { i: s.idx, t: b });
  if (IS.archers(u) && (f.draw ?? 0) > 0) { delete f.armR; delete f.elbowR; }   // (a drawing archer's arms are his draw's: cineArmy poses them from `draw`)
  return f;
}
// the horses' copies: their gait's phase (radians a stride) integrated over the battle's record, so no hoof slides as the speed changes
const HORSE_MEN = BATTLE.men.filter(m => m.kind === 'horse'), HSTEP = .1, HPH = new Map();
for (const m of HORSE_MEN) { const ph = []; let p = P.hash(m.seed, 5) * 2 * PI; for (let b = 0; b <= TM.end + HSTEP; b += HSTEP) { const h = BATTLE.horseOf(m.idx, b); ph.push(p); p += 2 * PI * HSTEP / R.strideTime(Math.max(.3, h.speed), P.ALLY_HORSE) * (h.speed > .2 ? 1 : 0); } HPH.set(m.id, ph); }
const horseState = (m, b) => { const h = BATTLE.horseOf(m.idx, b), ph = HPH.get(m.id), k = clamp(b / HSTEP, 0, ph.length - 1.001), i = Math.floor(k); return { x: h.x, z: h.z, y: G0, yaw: h.yaw, phase: ph[i] + (ph[i + 1] - ph[i]) * (k - i), stride: clamp(h.speed / 10), gallop: clamp((h.speed - 6) / 6) }; };

// ------------------------------------------------------------------ the battle's arrows: one instanced mesh (on real arcs; in a man, in the ground)
const arrowGeo = AR.makeWarArrow().children[0].geometry, arrowMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .75, color: 0xa49a8a });   // (round 11, Gemini m2: the white vanes stood in the grass like confetti: the volleys' arrows a duller, dusk-worn tone)
const ARROWS = new T.InstancedMesh(arrowGeo, arrowMat, BATTLE.arrows.length + 16); ARROWS.name = 'volley arrows'; ARROWS.frustumCulled = false; ARROWS.count = 0; ARROWS.castShadow = false; ARROWS.userData.noFrame = true; scene.add(ARROWS);
// (round 12, Opus M5 and Gemini B2: the volleys fly at a war bow's speed now (moves' realArrowAt), 1.6 m a frame: each arrow in the air has the archery kit's
//  streak behind it, laid back along its way for as far as it went in that frame (cineArchery.makeArrowStreak's look, one instanced mesh))
const STREAKS = new T.InstancedMesh(new T.BoxGeometry(.028, .028, 1), new T.MeshBasicMaterial({ color: 0xfff4d8, transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending }), BATTLE.arrows.length + 16); STREAKS.name = 'volley streaks'; STREAKS.frustumCulled = false; STREAKS.count = 0; STREAKS.castShadow = false; STREAKS.userData.noFrame = true; STREAKS.userData.compact = false; scene.add(STREAKS);
const NEGZ = v(0, 0, -1), _m = new T.Matrix4(), _q = new T.Quaternion(), _p = v(0, 0, 0), _s = v(1, 1, 1), _d = v(0, 0, 0), _sv2 = v(1, 1, 1);
// (round 08, Gemini B2: in hit2 a volley arrow of the battle flew through the struck man's eye 4 frames before the hero arrow: the battle aims at
//  its own men, and a full figure stands in for one of them. An arrow within 0.75 m of a shown figure's head is not drawn)
// (round 09, Gemini B3: the guard missed, four ways: the heads were read before this frame's matrices, at the neck's pivot, against the arrow's
//  middle only, and the rank's own arrows were never checked. Now: matrices brought up to date, the head's middle (0.3 m over the pivot), the
//  arrow's whole shaft (its ends and middle), and the same test for the rank's arrows (clearRankArrows); an arrow within 2.5 m of the lens is
//  not drawn either: at the slowed release it hung as a giant white cross over the archer's face)
const _hd = [], _hv = v(0, 0, 0), _cp = v(0, 0, 0);
function headsNow() { _hd.length = 0; for (const f of people) if (f.visible && f.parent?.visible !== false && f.head) { f.updateMatrixWorld(true); f.head.localToWorld(_hv.set(0, .3, 0)); _hd.push(_hv.x, _hv.y, _hv.z); } stage.camera.getWorldPosition(_cp); }
const nearHead = (x, y, z, r2 = .36) => { for (let i = 0; i < _hd.length; i += 3) if ((x - _hd[i]) ** 2 + (y - _hd[i + 1]) ** 2 + (z - _hd[i + 2]) ** 2 < r2) return true; return false; };
const shaftClear = (p, d, L = .98, stuck = false) => { for (const k of [-.5, 0, .5]) { const x = p[0] + d[0] * L * k, y = p[1] + d[1] * L * k, z = p[2] + d[2] * L * k; if ((!stuck && nearHead(x, y, z)) || (x - _cp.x) ** 2 + (y - _cp.y) ** 2 + (z - _cp.z) ** 2 < (stuck ? 12.25 : 6.25)) return false; } return true; };   // (round 11: one in the ground within 3.5 m of the lens is not drawn: big white crosses over the fights' feet)
// (round 12, Gemini m1: with the arrows coming down at 50 degrees they stand up out of the grass, and in the fights of acts IV and V the ground before the lens was a
//  carpet of shafts, big and soft over the fighters' feet. In those shots the arrows standing in the ground within NEAR_GROUND m of the shot's lens (its middle frame,
//  decided once a shot: nothing comes or goes in view) are not drawn; act II's own rain (land, volleys) keeps them, as ARCHERY S4's grass does)
const NEAR_GROUND = 9, GROUND_LENS = new Map();
const groundLens = t => { const sh = SHOT_OF(t); if (!['wedge', 'breach'].includes(sh.scene)) return null; if (!GROUND_LENS.has(sh.id)) { const i = CUT.indexOf(sh), e = CUT[i + 1]?.at ?? story.duration, c = MV.cams[sh.id]((sh.at + e) / 2, .5); GROUND_LENS.set(sh.id, c?.pos ? [c.pos.x, c.pos.z] : null); } return GROUND_LENS.get(sh.id); };
const nearGround = (L, x, z) => !!L && (x - L[0]) ** 2 + (z - L[1]) ** 2 < NEAR_GROUND * NEAR_GROUND;
let GL = null, CULLED = null, SHOT_NOW = null;   // (round 16: the shot's culled men, whose arrows go with them)
// (round 15, Gemini M1: every arrow on a drawn string was hidden: its nock is 4 cm from its own archer's jaw, inside nearHead's 0.6 m. ARCHERY: the arrow is on the
//  string until the frame it leaves; only an arrow loosed is checked)
function clearRankArrows(b) { for (const q of MV.seqs.archers) for (const o of q.list ?? []) { if (b < o.release) continue; const hitT = o.flight ? (o.flight.hit ?? o.flight.release + o.flight.time) : -Infinity, flying = b < hitT; const m = o.mesh; if (!m?.visible) continue; m.updateMatrixWorld(true); const d = _hv.set(0, 0, -1).applyQuaternion(m.getWorldQuaternion(_q)), p = m.getWorldPosition(_p); if (!shaftClear([p.x, p.y, p.z], [d.x, d.y, d.z], m.userData.length ?? .98, !flying) || (!flying && !o.stuck?.part && nearGround(GL, p.x, p.z))) { m.visible = false; if (o.streak) o.streak.visible = false; } } }
// (round 15, Gemini M2: in the archer's slow motion the battle's arrows flew with full-speed streaks: a streak as long as the arrow goes in a frame of the scene's
//  clock, none under a quarter speed, as cineArchery's own)
const rateAt = t => Math.max(0, (BT(t + F / 4) - BT(t)) / (F / 4));
function drawArrows(b, rate = 1) {
  let n = 0; headsNow(); clearRankArrows(b);
  const climbing = SHOT_NOW === 'up';   // (the annotated build, shot 16: his arrow among arrows that climb; a volley already coming down over the lens is not in this picture)
  let ai = 0, ns = 0; for (const a of BATTLE.arrows) { ai++; const e = MV.arrowAt(a, b); if (!e) continue; if (climbing && e.flying && e.d[1] < 0) continue; if (e.stuck && !e.who && nearGround(GL, e.p[0], e.p[2])) continue; if (e.stuck && e.who && CULLED?.has(BATTLE.byId(e.who)?.idx)) continue;   /* (round 16, Opus m6, Gemini m10: in duel5 a big soft stub stood in the grass by the lens: the arrow in a dead man the shot does not draw. It goes with him) */ if (!shaftClear(e.p, e.d, .98, !!e.stuck)) continue;   /* (an arrow that has struck stays where it struck) */ _d.set(...e.d);
    // (round 09, both critics: the arrows in the ground stood in rows at one angle, a picket fence: each its own, up to 12 degrees off)
    if (e.stuck && _d.y < -.2) { const h1 = ((Math.sin(ai * 12.9898) * 43758.5453) % 1 + 1) % 1, h2 = ((Math.sin(ai * 78.233) * 12543.123) % 1 + 1) % 1; _d.x += (h1 - .5) * .42; _d.z += (h2 - .5) * .42; _d.normalize(); } _q.setFromUnitVectors(NEGZ, _d); _p.set(...e.p).addScaledVector(_d, e.stuck ? .12 : 0); _m.compose(_p, _q, _s); ARROWS.setMatrixAt(n++, _m);
    if (e.flying && rate >= .25) { const len = (e.speed ?? 47) * rate / FPS * .9; _p.set(...e.p).addScaledVector(_d, -(.49 + len / 2)); _sv2.set(1, 1, len); _m.compose(_p, _q, _sv2); STREAKS.setMatrixAt(ns++, _m); } }
  ARROWS.count = n; ARROWS.instanceMatrix.needsUpdate = true; ARROWS.visible = n > 0; STREAKS.count = ns; STREAKS.instanceMatrix.needsUpdate = true; STREAKS.visible = ns > 0;
}

// ------------------------------------------------------------------ the effects of the battle (magicVfxPlan.EFFECTS)
const E = P.EFFECTS;
const glowFx = fx.arrows({ id: 'the shamans\' arrows', star: .5, shots: MV.glow.shots.map(s => ({ ...s, eyeK: 2.4 })) });   // (round 07, Gemini M5: the release star erased a shaman's head: half its size, cineMagicFx's opt-in star)
const { staffFx, boltFx, fireFx: fireA, burnFx } = ATK.effects;
const EFFECTS = [glowFx, staffFx, boltFx, fireA, burnFx];
// who each blast was near and who it threw (the audit's numbers): the attack act's men (the battle's men inside its reach are not drawn: these are them)
for (const [e, men, at] of [[boltFx, MV.attackMen.filter(m => m.crowd === 'archers'), ATK.times.P], [fireA, MV.attackMen.filter(m => m.crowd === 'qi'), ATK.times.BL]]) {
  e.near = men.map(m => ({ id: m.fig.name, d: Math.hypot(m.mark.x - at[0], m.mark.z - at[1]) })); e.throws = men.filter(m => ['thrown', 'blown'].includes(m.fall?.kind)).map(m => ({ id: m.fig.name, d: Math.hypot(m.mark.x - at[0], m.mark.z - at[1]), kind: 'thrown' })); }
if (FAULT === 'no-throw') { fireA.throws = []; }
if (FAULT === 'far-throw') fireA.throws.push({ id: 'a man 7 m off', d: 7, kind: 'thrown' });
// the light each effect casts is declared to the look of every shot it falls in (fx.sourcesIn, on the battle's clock), unless the fault says not
const sourcesFor = (from, to) => (FAULT === 'no-source' ? [] : [...fx.sourcesIn(BT(from), BT(to)), ...ATK.fx.sourcesIn(BT(from), BT(to))]);
// (round 11: what a man cut down lets go of: Bog 7's sword in the duel, the sword-fight test's own (its drops, SWORD_FIGHT S10), and the weapons of the two
//  who fold in the grass and to the axe (collapse's release): a twin drawn where cineActing.dropPath has it from the frame he lets go, found once before
//  the film plays; the one in his fist is hidden from then)
const DROPS = [];
for (const d of MV.drops) { const twin = new T.Group(); twin.name = `dropped weapon (${d.fig.name})`; twin.visible = false; scene.add(twin);
  const w = d.fig.props.weapon, item = w?.userData?.item ?? 'iron_sword'; const tw = await createMinecraftSword(twin, item, { length: 1.0, depth: /axe/.test(item) ? .09 : .06, hand: d.hand ?? 'R', ...STEEL }); A.gripAtGuard?.(tw);
  d.poseAt(d.at - 1e-4); d.fig.updateMatrixWorld(true);
  const path = A.dropPath({ from: { pos: w.getWorldPosition(v(0, 0, 0)), quat: w.getWorldQuaternion(new T.Quaternion()) }, at: d.at, ground: G0, dir: d.dir, frames: 8, far: .45 }); w.visible = true;
  w.traverse(o => { o.userData.compact = false; }); DROPS.push({ d, twin, path }); }
const dropped = b => { for (const { d, twin, path } of DROPS) { const on = d.fig.visible && b >= d.at, p = on ? path(b) : null; twin.visible = !!p; if (d.fig.props.weapon) d.fig.props.weapon.visible = !(b >= d.at); if (p) { twin.position.copy(p.pos); twin.quaternion.copy(p.quat); } } };
const trail = createArrowTrail(scene, { size: .09, life: .16, opacity: .7 });   // (the archer's shot's slow-motion arrow: sparks where it has been) (round 15, Opus m3: twice the size: the arrow the lens follows is the one with the trail)

// ------------------------------------------------------------------ the crowds, each frame
const FAR_SHOTS = new Set(['open', 'thin', 'above', 'split', 'pour']);   // (round 08: above is the view over the mass again)   // (round 07: above is a crane over the point)
// (round 04, F12: the shots with full figures among crowds that went over 700 draws (behind the boards 713, the shock 753; mid-shot, Loose! and volley after volley too): an army whose nearest
//  man in the picture is over 32 m off is not drawn there (out of focus in the haze behind the subject), and a crowd casts no shadow past 20 m)
// (round 05: decided once a shot from seven of its frames, so an army is never hidden in the middle of a shot: the looks check found Chu's whole
//  left block gone 1 frame into "Behind the boards" as its nearest man crossed 32 m)
const SHOT_FAR = new Map(), _fc = new T.PerspectiveCamera(40, 16 / 9, .1, 400), _ff = new T.Frustum(), _fm = new T.Matrix4(), _fs = new T.Sphere(), _fv = new T.Vector3();
const keyOfMan = m => (IS.chu(m.unit) ? 'chu' : IS.qi(m.unit) ? (m.unit === 'fi2' && m.row < 2 ? 'jin' : 'qi') : IS.archers(m.unit) ? 'archers' : IS.horse(m.unit) ? 'horse' : null);
function farArmies(shot) {
  let set = SHOT_FAR.get(shot.id); if (set) return set; set = new Set(); SHOT_FAR.set(shot.id, set);
  const lim = CUTOFF[shot.id]; if (!lim) return set;
  const i = CUT.indexOf(shot), end = CUT[i + 1]?.at ?? story.duration, near = {};
  for (let n = 0; n <= 6; n++) {
    const tt = Math.min(shot.at + (end - shot.at) * n / 6, end - 1e-4), lc = MV.cams[shot.id](tt, (tt - shot.at) / (end - shot.at)), b = BT(tt);
    _fc.fov = lc.fov; _fc.position.copy(lc.pos); _fc.up.set(0, 1, 0); _fc.lookAt(lc.look); _fc.updateProjectionMatrix(); _fc.updateMatrixWorld(); _ff.setFromProjectionMatrix(_fm.multiplyMatrices(_fc.projectionMatrix, _fc.matrixWorldInverse));
    for (const m of BATTLE.men) { const k = keyOfMan(m); if (!k) continue; const w = m.kind === 'horse' ? BATTLE.horseOf(m.idx, b) : BATTLE.where(m.idx, b); if (!_ff.intersectsSphere(_fs.set(_fv.set(w.x, G0 + 1, w.z), 3))) continue; const d = Math.hypot(w.x - lc.pos.x, w.z - lc.pos.z); if (!(near[k] <= d)) near[k] = d; }
  }
  for (const k of ['chu', 'qi', 'jin', 'archers', 'horse']) if (!(near[k] <= lim)) set.add(k);
  return set;
}
const CUTOFF = { behind: 32, loose: 32, volleys: 20, into: 20, saddle: 32, bowled: 32, through: 40, galen: 26, sky: 40, horse: 45 };   // (round 04-05: the draw budget's per-shot cut-offs of far armies)
const SHOT_OF = t => CUT[Math.max(0, CUT.findLastIndex(s => t >= s.at - 1e-6))];
// Round 05 (the user at 0:45, "this person suddenly changed outfit"): a copy keeps one template for as long as it is drawn (cineFigureSurface's
// templateOf: by the man's id, not by his place in the list, which changed as men came and went), and a man a full figure stands for wears that
// figure's look as a copy (Chu's two templates: the axe, and the sword with a board): the figure's own stand-in too. ?fault=unstable-looks: the old way.
const LOOK_OF = fig => (fig?.props?.shield ? 1 : 0), TEMPLATE_OF = new Map();
{ const F_ = MV.fights, byKey = { meetA: F_.MEET[0], meetB: F_.MEET[1], duel: F_.DUEL, board: F_.BOARD };
  for (const fg of P.FIGHTS) { const fn = byKey[fg.key]; if (fn) TEMPLATE_OF.set(fg.b, LOOK_OF(fn.victim)); }
  for (const c of [F_.CUT0, F_.CUT1]) if (c?.battleMan) TEMPLATE_OF.set(c.battleMan, LOOK_OF(c.victim));
  if (MV.bowled?.battleMan) TEMPLATE_OF.set(MV.bowled.battleMan, LOOK_OF(MV.bowled.fig)); }
const lookFor = (f, id, fig = null) => (FAULT === 'unstable-looks' ? f : { ...f, key: id, template: fig ? LOOK_OF(fig) : TEMPLATE_OF.get(id) });
// Round 05 (critic 2's R1 a and R6) and round 06 (CAMERA_SHOTS.md 21): which of the battle's men a shot does not draw, decided ONCE for the whole shot
// so nobody vanishes or appears in view: its clearing round the lens (inside it a head would be read: at most five in focus), the line to a subject
// (magicVfxMoves cullOf, standInCull; computed before the film plays)
const cullOf = shot => MV.cullOf(shot.id), standInCull = shot => MV.standInCull(shot.id);
// An army none of whose men is in the lens's view is not drawn at all (an instanced mesh of no copies still costs its draw call).
const _lc = new T.PerspectiveCamera(40, 16 / 9, .1, 600), _fr = new T.Frustum(), _pm = new T.Matrix4(), _sph = new T.Sphere(), _sv = v(0, 0, 0);
const seen = list => list.some(f => _fr.intersectsSphere(_sph.set(_sv.set(f.x, (f.y ?? G0) + 1, f.z), 3)));
const showMeshes = (meshes, on) => { for (const m of meshes) m.visible = on && (m.count ?? 1) > 0; };
function drawCrowds(t, b) {
  const shot = SHOT_OF(t), id = shot.id;
  const lc = MV.cams[id](t, 0); _lc.position.copy(lc.pos); _lc.fov = lc.fov; _lc.up.set(0, 1, 0); _lc.lookAt(lc.look); _lc.updateProjectionMatrix(); _lc.updateMatrixWorld(); _fr.setFromProjectionMatrix(_pm.multiplyMatrices(_lc.projectionMatrix, _lc.matrixWorldInverse));
  // a figure or a horse the shot's lens cannot see is not drawn (round 02: eight hero archers beside a long lens cost 209 draws while none was in its picture)
  for (const a of [...people, ...horses]) if (a.visible && !_fr.intersectsSphere(_sph.set(_sv.set(a.position.x, a.position.y + 1, a.position.z), 1.7))) a.visible = false;
  // in the shots from far off the full figures give way to copies (a full figure is 12-55 draws compacted; a copy is one instance)
  if (FAR_SHOTS.has(id)) for (const a of [...people, ...horses]) a.visible = false;
  // nobody of a crowd stands where the lens is, inside a hero of the shot, or between the lens and the shot's subject (round 02)
  const lens = lc.pos, heroes = people.filter(a => a.visible).map(a => a.position).concat(horses.filter(h => h.visible).map(h => h.position));
  const subj = (MV.shots.find(q => q.id === id)?.subject ?? []).filter(o => o.visible).map(o => o.position);
  const inLine = f => subj.some(q => { const dx = q.x - lens.x, dz = q.z - lens.z, L2 = dx * dx + dz * dz, u = L2 ? ((f.x - lens.x) * dx + (f.z - lens.z) * dz) / L2 : 0; if (u <= 0 || u >= 1) return false; const px = lens.x + u * dx - f.x, pz = lens.z + u * dz - f.z; return px * px + pz * pz < 1.69; });
  // (round 04: a lens under 0.6 m keeps 3 m round it: at 2.6 m a copy's body came within 2.2 m of the hooves' lens and the down shot's, check-film-crowdcam)
  const R0 = lens.y - G0 < .6 ? 3.0 : 2.6, cull = cullOf(shot);   // (the battle's men: the shot's own cull, cullOf; the stand-ins below still by the frame)
  const clear = (f, r = R0, rh = 1.25) => (f.x - lens.x) ** 2 + (f.z - lens.z) ** 2 > r * r && !heroes.some(h => (f.x - h.x) ** 2 + (f.z - h.z) ** 2 < rh * rh) && !inLine(f);
  const lists = { chu: [], qi: [], jin: [], archers: [], horse: [] };
  const rout = ROUT_SHOTS.has(id) ? routAt(b) : null, skip = rout && id === 'last' ? routSkip() : null;   // (the annotated build, C8)
  for (const u of UNITS) {
    const key = IS.chu(u) ? 'chu' : IS.qi(u) ? 'qi' : IS.archers(u) ? 'archers' : IS.horse(u) ? 'horse' : null; if (!key) continue;
    // (round 04: a rider's copy cuts from the saddle as he strikes a man on foot: the plan's swing, cineArmyBattle.saddleCut through copyPose)
    if (key === 'horse') { for (const s of BATTLE.list(u, b)) { if (cull.has(s.idx)) continue; let f = lookFor(horseState(BATTLE.men[s.idx], b), s.id);   /* (a horse keeps its coat: cineArmy.coatOf by his id) */ if (s.cut !== null && s.cut !== undefined) f = AB.copyPose({ ...f, kind: 'horse', cut: s.cut, cutSide: s.cutSide }, { i: s.idx, t: b }); lists.horse.push(f); } continue; }
    for (const s of BATTLE.list(u, b)) { if (FAULT !== 'unstable-looks' && cull.has(s.idx) && !rout?.has(s.id)) continue; if (skip?.has(s.id)) continue; const f = lookFor(rout?.get(s.id) ?? stateOf(s, b), s.id); if (FAULT === 'unstable-looks' && !clear(f)) continue;   /* (?fault=unstable-looks: round 04's way, the cull by the frame and the template by the place in the list) */ lists[u === 'fi2' && BATTLE.men[s.idx].row < 2 ? 'jin' : key].push(f); }
  }
  // the heroes this shot does not pose stand where they are as copies (moves' standIns)
  // (round 05: a stand-in is culled for the whole shot, as the battle's men are: culled by the frame they came and went in view, check-film-looks)
  const siCull = standInCull(shot);
  for (const si of MV.standIns(b)) if (!si.fig.visible && si.state && !siCull.has(si.fig.name)) { const f = lookFor({ ...si.state, y: G0 }, si.state.id ?? si.fig.name, si.fig); lists[si.crowd].push(f); }
  // (the frame's cost: an army is 25-32 draws a template and twice that with its shadow. In a shot from the ground an army whose nearest man
  //  in the lens's view is over 90 m off is not drawn (a man there is a few pixels in the haze), and one over 30 m off casts no shadow)
  const far = FAR_SHOTS.has(id);
  for (const [k, c] of Object.entries(CROWDS)) {
    const L = lists[k]; if (!L.length) { c.army.hide(); showMeshes(c.meshes, false); continue; }
    let near = Infinity; for (const f of L) { if (!_fr.intersectsSphere(_sph.set(_sv.set(f.x, (f.y ?? G0) + 1, f.z), 3))) continue; const d = Math.hypot(f.x - lens.x, f.z - lens.z); if (d < near) near = d; }
    if (near === Infinity || (!far && (CUTOFF[id] ? farArmies(shot).has(k) : near > 90))) { c.army.hide(); showMeshes(c.meshes, false); continue; }
    c.army.draw(L); DRAWN_K.add(k); showMeshes(c.meshes, true); for (const m of c.meshes) { m.userData.cast0 ??= m.castShadow; m.castShadow = m.userData.cast0 && near < (far ? 40 : CUTOFF[id] ? 20 : 30); }   // (in a wide too: from 35-80 m up the crowds' shadows doubled their draws)
  }
  GL = groundLens(t); CULLED = cullOf(SHOT_OF(t)); SHOT_NOW = id; drawArrows(b, rateAt(t));
  // (round 06: what this frame drew, for the focus count)
  DRAWN.length = 0; for (const k of DRAWN_K) for (const q of lists[k]) DRAWN.push({ x: q.x, z: q.z, y: G0 + (k === 'horse' ? 2.62 : (q.dead ?? 0) > .5 ? .25 : 1.62), name: q.key ?? q.id ?? k, army: k }); DRAWN_K.clear();
}
const DRAWN = [], DRAWN_K = new Set();
// ------------------------------------------------------------------ the annotated build, C8: the rout (ANNOTATED_STORY.md shot 48; reedfordBattlePlan ROUT_C8)
// In the last two shots Chu's living men are the crowd-shots skill's rout (cineCrowdShots.fleeing: every man his own heading, speed and weave, a share with empty
// hands, a share looking back), not the engine's standing blocks, and the alliance's foot runs on west through the gap after them. Each man starts from where the
// engine has him .4 s before the cut into 'split' (a unit of one slot a man, laid on its living men's own places), so the hand-over moves nobody: it is on the cut.
// The dead stay the engine's. In 'last' a runner who would come within 13 m of the lens, or within 1.8 m of the two men or the two bodies, is not drawn in that shot.
// (The plan's headings, .43 across for every unit, take the outer blocks into the cliffs in 3 s: the outer blocks run nearly straight for the reeds, the centre's
//  halves a little outward; the fan a third less.)
const R8 = P.ROUT_C8, ROUT_B0 = BT(ST.split) - R8.lead, ROUT_SHOTS = new Set(R8.shots), WAYS = { ei1: [-1, .1], ei4: [-1, -.1], ei2: [-.97, .25], ei2r: [-.97, .25], ei3: [-.97, -.25], ei3r: [-.97, -.25] };
const routUnit = (ids, way, opts, kind) => { const men = ids.flatMap(u => BATTLE.list(u, ROUT_B0, { all: true })).filter(s => (s.dead ?? 0) < .5 && !s.hidden); if (!men.length) return null;
  const n = Math.hypot(way[0], way[1]), fw = [way[0] / n, way[1] / n], rt = [-fw[1], fw[0]], cx = men.reduce((a, s) => a + s.x, 0) / men.length, cz = men.reduce((a, s) => a + s.z, 0) / men.length;
  const slots = men.map(s => { const m = BATTLE.men[s.idx], dx = s.x - cx, dz = s.z - cz; return { id: s.id, seed: m.seed, phase0: m.phase0 ?? 0, cadK: m.cadK ?? 1, tall: m.tall ?? 1, right: dx * rt[0] + dz * rt[1], back: -(dx * fw[0] + dz * fw[1]) }; });
  return { unit: { facing: fw, cols: 2, spacing: 2 * Math.max(1, ...slots.map(s => Math.abs(s.right))), slots }, at: [cx, cz], opts, kind }; };
const ROUTS = [...Object.keys(WAYS).map(u => routUnit([u], WAYS[u], { ...R8.flee, fan: .32 }, 'flee')), ...R8.pursue.units.map(u => routUnit([u], R8.pursue.way, R8.pursue, 'pursue'))].filter(Boolean);
const routAt = b => { const out = new Map(); for (const R_ of ROUTS) for (const q of CS.fleeing(R_.unit, b, { from: ROUT_B0, at: R_.at, ...R_.opts, y: G0 })) out.set(q.id, R_.kind === 'pursue' ? (({ drop, routing, ...r }) => ({ ...r, guard: .3 }))(q) : q); return out; };
let ROUT_SKIP = null;
const routSkip = () => { if (ROUT_SKIP) return ROUT_SKIP; ROUT_SKIP = new Set(); const i = CUT.findIndex(c => c.id === 'last'), a = CUT[i].at, e = CUT[i + 1]?.at ?? story.duration;
  for (let t = a; t < e; t += 4 * F) { const b = BT(t), lc = MV.cams.last(t, (t - a) / (e - a)), marks = [...MV.subjectsAt('last', b), (q => [q.x, q.z])(MV.fights.DUEL.down(b))];
    for (const [id, q] of routAt(b)) if ((q.x - lc.pos.x) ** 2 + (q.z - lc.pos.z) ** 2 < 169 || marks.some(m => (q.x - m[0]) ** 2 + (q.z - m[1]) ** 2 < 3.24)) ROUT_SKIP.add(id); }
  return ROUT_SKIP; };
function hideCrowds() { for (const c of Object.values(CROWDS)) c.army.hide(); ARROWS.count = 0; STREAKS.count = 0; }

// ------------------------------------------------------------------ dust where things land; hooves
for (const e of MV.events) if (e.hoof) hoofBurst(e); else dust.burst(e, e.n ?? 10);
for (const e of BATTLE.events) { if (e.kind === 'loose') continue; dust.burst({ t: e.t, at: [e.at[0], G0, e.at[1]], dir: [0, 0], strength: e.strength ?? .6, n: e.kind === 'land' ? 12 : 6, low: .35, size: .55 }, e.kind === 'land' ? 12 : 6); }
for (const p of MV.paths.slice(0, 3)) for (const e of R.dustEvents(p, { from: Math.max(TM.wedge, BT(ST.above)), to: TM.through + 2, amount: .8 })) hoofBurst(e);   // (round 15: in 'horse' the five ride their own start, S5's, and its dust is theirs: MV.events)

// ------------------------------------------------------------------ the directors: the moves, then the crowds, then the effects (they read the posed bodies)
const WATCH = { fresh: true, quick: true };
function settle() { for (const a of people) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a, WATCH); } }
function reset(t) { dust.update(BT(t)); hoofDust.update(BT(t)); clods.update(BT(t)); MV.hideArrows(); trail.update(null); }
// the hit-stops (CAMERA_SHOTS.md 4): the cut from the saddle and the blows of the breach; the bodies of the scene hold the contact and catch up in
// 0.12 s (the crowds and the effects keep the battle's time). No hit-stop on steel met by a board or a blade (fightTier: the board's blows are weight 2).
// (round 04: no hit-stop on the two fights cut close: their blow that decides is in slow motion on the battle's clock, magicVfxStory SLOW; CAMERA_SHOTS.md 19)
const STOPS = new Set([allies[0].name, jins[0].name, riders[0].name, riders[1].name, tusker.name]);   // (riders[0], riders[1]: the cuts from the saddle in the shock and in its own shot)
const bodyTime = hitStop(MV.impacts.filter(i => STOPS.has(i.by) && (i.weight ?? 1) >= 3));
// (round 10, Gemini B4: no blade smear anywhere. The sword-fight test's own (swordFightFilm.js smears): for a cut whose strike or follow-through this frame is in,
//  the surface its edge swept in the last two frames, a fan as wide as the blade, sampled by posing the scene a quarter frame at a time)
const SWEEPS = [SW.createSweep(scene, { color: 0xdfefff }), SW.createSweep(scene, { color: 0xffe0b0 }), SW.createSweep(scene, { color: 0xdfefff })];
const edgeOf = fig => { const w = fig.props.weapon, len = fig.props.tip.position.y; return [w.localToWorld(v(0, len * .22, 0)), w.localToWorld(v(0, len, 0))]; };
const FIG_BY = new Map(people.map(f => [f.name, f]));
const SWEEP_BLOWS = MV.blows.filter(q => q.kind === 'cut' && FIG_BY.get(q.by)?.props?.tip).map(q => ({ ...q, fig: FIG_BY.get(q.by), film: filmAt(q.at), heavy: q.on === 'body' }));
// (round 10, Gemini M2: the glowing arrows burnt at full glow in their boards 24 s after they struck: each its own material, its glow dying over 2 s from a second after the hit)
const SPENT = new T.Color(0x4a4250);
const GLOW_ARROWS = [...MV.seqs.shamans, MV.seqs.fore].flatMap(q => q.list).filter(sh => sh?.mesh && sh.flight).map(sh => { const m = sh.mesh.children.find(c => c.isMesh); if (m) { m.material = m.material.clone(); m.userData.compact = false; } return { m, hit: sh.flight.hit, glow: m?.material.emissiveIntensity ?? 0, c0: m?.material.color.clone(), g0: m?.geometry }; }).filter(q => q.m);
// (round 15, Opus m5, Gemini m4: spent, it read as a dark purple staff: a spent arrow's own colours, put on while the glow still hides the change)
const SPENT_GEO = AR.makeWarArrow({ shaft: '#c4a882', head: '#dfe2e8', fletch: '#efe6f4' }).children[0].geometry, SPENT_AT = .12;
const ease01 = k => { k = clamp(k); return k * k * (3 - 2 * k); };
function sweepSamples(t, fn) {
  const live = SWEEP_BLOWS.filter(q => t > q.film - 3.5 * F && t < q.film + (q.on === 'body' || q.on === 'air' ? 4.5 : 1.5) * F).slice(0, SWEEPS.length);
  return live.map(q => { const samples = []; for (let i = 8; i >= 1; i--) { const ts = t - i * F / 4; fn(bodyTime(BT(ts)), ts); q.fig.updateMatrixWorld(true); samples.push(edgeOf(q.fig)); } return { q, samples }; });
}
const directors = Object.fromEntries(Object.entries(MV.direct).map(([sceneName, fn]) => [sceneName, t => {
  const b = BT(t);
  const sw = sceneName === 'attack' ? [] : sweepSamples(t, fn);
  fn(bodyTime(b), t);
  // (round 06: a shot that names its full figures draws only them; the rest stand in as copies: the draw budget)
  { const fs_ = MV.focusSpec[SHOT_OF(t).id], allow = fs_?.figsAt ? fs_.figsAt(t) : fs_?.figs;   // (round 11: a shot may name its figures by the frame, figsAt)
    if (allow) for (const a of people) if (a.visible && !allow.includes(a.name)) a.visible = false; }
  // (round 06: before the attack act everything is in its hand and nothing burns; in it, its own; after it, its scars, its fire and what was dropped stay)
  if (sceneName !== 'attack') { if (t < ST.staff) ATK.away(); else { for (const d of ATK.drops) d(b); fireA.show = MV.fireShow; if (ATK.fx) ATK.fx.update(b, stage.camera); } }
  // (arrows stay in what they struck in every later shot; an archer posed this frame has drawn his own)
  { const rate = rateAt(t); MV.seqs.archers.forEach((q, i) => { if (!MV.kits.archers[i].fig.visible) q.arrowsAt(b, { rate }); }); MV.seqs.shamans.forEach((q, i) => { if (!MV.kits.shamans[i].fig.visible) q.arrowsAt(b, { rate }); }); }   // (round 15, Gemini M2: the hidden archers' arrows on the shot's clock too)
  if (['draw', 'slow', 'up', 'hit2'].includes(SHOT_OF(t).id)) trail.update(MV.SEQ2.flight, MV.SEQ2.clock(t));   // (the annotated build, C5: 'up' follows his arrow, the one with the sparks)
  planted.visible = MV.planted.shots.includes(SHOT_OF(t).id);   // (round 14, Gemini M1: the flight is on the archer's shot's own clock, 2.23 s ahead of the battle's: handed the battle's, the trail was never drawn)
  drawCrowds(t, b); dropped(bodyTime(b)); wornArrows(b); settle(); faces(t); fx.update(b, stage.camera);
  // (round 11, Gemini M1: 15% of the glow stayed, and the pastel shaft read neon pink 11-24 s after: the glow dies to nothing and the arrow darkens to a spent grey)
  for (const q of GLOW_ARROWS) { const k = ease01((b - q.hit - 1) / 2); q.m.material.emissiveIntensity = q.glow * (1 - k); const spent = k > SPENT_AT; q.m.geometry = spent ? SPENT_GEO : q.g0; q.m.material.color.copy(q.c0); if (!spent) q.m.material.color.lerp(SPENT, k); }
  // (round 16, Opus m4, Gemini m3: in 'arc' the lens flies with the glowing arrows at their speed: the archery kit's streak behind each (laid back for as far as it went in
  //  a frame in the world, and drawn again here for the hidden shamans' arrows) was a white rod a third of the frame long, and the near arrow's glow burnt its flights
  //  into a pale block. Against the lens they hardly move: no streak (MAGIC_VFX's own glowing arrow streaks for its first 3 frames, then carries its train of stars);
  //  the arrows' own glow at a little over half, the effect's spark and stars round them as they were)
  if (SHOT_OF(t).id === 'arc') { for (const q of MV.seqs.shamans) for (const o of q.list ?? []) if (o.streak) o.streak.visible = false; for (const q of GLOW_ARROWS) q.m.material.emissiveIntensity *= +(globalThis.ARC_GLOW ?? .55); }
  SWEEPS.forEach((s, i) => { const o = sw[i]; if (!o || !o.q.fig.visible) { s.hide(); return; } o.q.fig.updateMatrixWorld(true); s.show([...o.samples, edgeOf(o.q.fig)], { strength: o.q.heavy ? 1.25 : 1 }); });
}]));

// ------------------------------------------------------------------ the light: natural at dusk (DUSK above); every effect's light declared to the shots it falls in
const rig = createLookRig(stage, { default: 'natural' });
const shotEnd = i => CUT[i + 1]?.at ?? story.duration;
// the shots from high above look down on ground lit at a grazing angle by the low sun: exposed for the ground, not the sky
const FROM_ABOVE = new Set(['open', 'thin', 'above', 'split', 'pour']);
// (round 13, Opus M4: in the duel the low sun stands behind Ally 7 in every shot (his face 125-164 degrees from it, builder/tools/sunface.mjs) and both read as dark
//  masses against the sky, where the sword-fight test lights them from the front. natural's fill, the bounce near the lens, raised and warmed for the duel's shots,
//  and the face exposed a little brighter: a fill adds no source and draws no edge)
const DUEL_FACES = new Set(['duel', 'duel1', 'duel5', 'duel6', 'duel7', 'duel2', 'duel3', 'duel4', 'board', 'board2', 'board3', 'board4', 'board5']), DUEL_LIGHT = { fill: { intensity: 2.6, color: '#e6c0b0' }, exposure: 1.36 };
// (round 14, Opus: in 'Into Chu's centre' the standing men were silhouettes against the low sun: the same bounce near the lens, a little less)
const LAND_LIGHT = { fill: { intensity: 2.2, color: '#e6c0b0' }, exposure: 1.3 };
// (round 14, Opus m3, Gemini m1, four rounds: in 'arc' the whole frame was soft: the lens 4 m from the arrow made it a close shot, and natural's far blur (20 px past 1.6 times
//  the focus) took the field and the other arrows. ARCHERY S4's sky holds its arrows sharp: the shot is a wide for the look, its own lens deep (magicVfxMoves FOCUS.arc)
const ARC_LOOK = { size: 'wide', air: { strength: .05, density: .006, g: .6, reach: 60 }, bloom: { strength: .14, radius: .5, threshold: 1.5 } };   // (round 15: the far blur off at last (magicVfxMoves NOT_UP); the big views' air and bloom over its field)
// (the annotated build, 2.3: the four shots that look into the low sun past Chu's men (hit2, land, into, saddle) carry the bounce near the lens and the sun's disc at a
//  third; the thirteen shots of the two close fights the duel's fill; `up`, which has no figure in it, is a wide for the look, as 'arc')
const INTO_SUN = new Set(['hit2', 'land', 'into', 'saddle']), BIG_VIEW = { exposure: 1.32, sun: { dir: SUN, shadow: .5 }, grade: { saturation: 1.08, contrast: 1.04 }, sky: { ...DUSK.sky, disc: .12, glowWide: .32 }, air: { strength: .05, density: .006, g: .6, reach: 60 }, bloom: { strength: .14, radius: .5, threshold: 1.5 } };
const lookOf = s => (FROM_ABOVE.has(s.id) ? BIG_VIEW : INTO_SUN.has(s.id) ? { ...LAND_LIGHT, sky: { ...DUSK.sky, disc: .35, glowWide: .4 } } : DUEL_FACES.has(s.id) ? DUEL_LIGHT : s.id === 'arc' ? ARC_LOOK : s.id === 'up' ? { ...ARC_LOOK, sky: { ...DUSK.sky, disc: .35 } } : {});
const shots = rig.shots(MV.shots.map((s, i) => ({ ...s, end: shotEnd(i), look: { name: 'natural', subject: s.subject?.length ? s.subject : null, time: 'dusk', sun: SUN, ...DUSK, ...lookOf(s), ...(s.id === 'face' ? { bloom: { strength: .05, radius: .3, threshold: 2.5 } } : {}), sources: sourcesFor(s.at, shotEnd(i)), ...(MV.lookSize(s.id) ? { size: MV.lookSize(s.id) } : {}) } })));
// the acting faces' own pieces (not compacted: they change every frame) cast no shadow: the head they sit on casts it (round 03: Balin 62 draws, over 60 a figure)
// Theater Mode: every figure is drawn in a few calls (cineCompact.js)
const compacted = compactCast([...people, ...horses], { rig, skipHidden: true });
for (const a of [galen, tusker, balin]) for (const l of a.userData.compact?.left ?? []) if (l.mesh.isMesh) l.mesh.castShadow = false;

// ------------------------------------------------------------------ sound (film time): the shamans, the staff, the thunder, the fire; the order and the volleys; the horse; steel
async function soundtrack() {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * story.duration), SR);
  const S = createEpicSound(ctx, { seed: 71 }), f = filmAt;
  S.wind(0, story.duration, { gain: .05 });
  S.strings(0, ST.behind, ['D2', 'A2', 'F3'], { gain: .03 }); S.strings(ST.behind, ST.march - ST.behind, ['Bb1', 'F2', 'D3'], { gain: .034, trem: .2 }); S.strings(ST.march, ST.horse - ST.march, ['C2', 'G2', 'Eb3'], { gain: .036 }); S.strings(ST.horse, story.duration - ST.horse, ['D2', 'A2', 'D3'], { gain: .036 });
  for (let t = .2; t < ST.shamans; t += .62) S.warDrum(t, { gain: .18, pitch: .7 });
  for (const t of TM.shamans) { S.bowRelease(t, { gain: .2 }); S.arrowBy(t + .1, { gain: .14, len: .3, pitch: 1.3 }); }
  for (const s of MV.glow.shots) S.arrowHit(f(s.flight.hit), s.into === 'chest' ? 'armor' : 'wood', { gain: .35 });
  // (the annotated build: the comrade of 'behind': the arrow in him, and his knees on the ground)
  { const hit = MV.glow.shots.find(s => s.into === 'chest'); if (hit) S.bodyHit(f(hit.flight.hit) + .2, { gain: .26 }); }
  S.riser(f(TM.twirl), f(TM.burst) - f(TM.twirl), { gain: .12 }); S.boom(f(TM.burst), { gain: .25, len: .8 });
  S.boom(f(TM.bolt), { gain: .55 }); S.explosionBass(f(TM.bolt), { gain: .6, len: .9 }); S.timpani(f(TM.bolt) + .05, 'A1', { gain: .3 });
  S.swish(f(TM.throwA) - .05, { gain: .18, len: .25 }); S.fire(f(TM.throwA), f(TM.fireA) - f(TM.throwA), { gain: .1 });
  { const t = f(TM.fireA); S.explosionBass(t, { gain: .75, len: .6 }); S.boom(t, { gain: .45 }); S.wind(t + .1, ST.landing - t - .1, { gain: .07 }); S.fire(ST.landing, 2.4, { gain: .16 }); S.bodyHit(filmAt(ATK.times.heroLand), { gain: .3 }); }
  // (the annotated build, C4: Galen's two shouts, "Archers!" and "Loose!", on film time)
  S.grunt(f(TM.armUp) - .1, { gain: .2, vowel: 'a', len: .4 }); S.grunt(f(TM.order) - .1, { gain: .2, pitch: 1.05, vowel: 'o', len: .32 });
  for (const a of BATTLE.arrows) if (a.id % 5 === 0) S.bowRelease(f(a.t0), { gain: .05, p: -.3 });
  for (let b = TM.barrage[0] + .8; b < TM.barrage[1]; b += 1.9) S.arrowRain(f(b), 1.1, 30, { gain: .14 });
  for (const i of MV.impacts) if (i.res === 'hit' && i.weight === 2) S.arrowHit(f(i.t), 'armor', { gain: .2 });
  S.march(f(P.T(.2)), f(P.T(.5)), { gain: .12 });
  // (the annotated build, 2.12: a horn behind the halted foot 1.2 s into 'files', another at the push-off; the gallop from the push-off)
  S.warHorn(ST.files + 1.2, 1.3, 'A2', { gain: .13 }); S.warHorn(f(TM.wedgeGo) - .1, 1.6, 'D3', { gain: .15 }); S.gallop(f(TM.wedgeGo) + .3, f(TM.through + 2), { gain: .26, riders: 8 });
  S.roar(f(TM.shock - .3), 1.8, { gain: .18, voices: 12 }); S.melee(f(TM.shock), story.duration, { gain: .1 });
  for (const b of MV.blows) { S.swish(f(b.at) - .08, { gain: .16, len: .14 }); S.bodyHit(f(b.at), { gain: .3 }); S.grunt(f(b.at) + .05, { gain: .14, pitch: .8, vowel: 'o', len: .25 }); }
  for (const b of BATTLE.blows) if (b.on === 'body' && b.t > TM.shock && b.id % 2 === 0) S.bodyHit(f(b.t), { gain: .08 });
  S.roar(f(TM.exploit), 2.6, { gain: .14, voices: 12, pitch: 1.1 });
  S.roar(ST.split + .2, 2.4, { gain: .16, voices: 14, pitch: 1.15 });   // (a last roar at the split)
  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: S.sweeps } };
}

// ------------------------------------------------------------------ startle (round 05, the user's note at 0:11, 19:15: "after getting attacked ... the
// other soldier's facial expression are too calm. Make different soldier show related but not exactly the same facial expression, some fear, some
// angry, etc, and make different soldiers have different reactions in body, some dodge, so lift up shield"): every attack of the film (moves'
// startleEvents) is answered by the men beside it, each his own way (cineArmyBattle startle): the battle's copies by the battle (a face of four,
// a body of five; a board only for a man whose copy carries one), the full figures by the same picking (startleAnswers) at where the scene of
// the attack has them: their face on the director's track, their head and lean on their pose (startleQ). ?fault=calm: nobody answers.
const FACE_NAME = { fear: 'dread', shock: 'shock', angry: 'angry', grim: 'determined' }, smooth01 = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const startleSeed = name => { let h = 7; for (const c of String(name)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 100000; };
const BOARDS = m => (/^fa/.test(m.unit) ? false : /^ei/.test(m.unit) ? SF.templateOf({ key: m.id, template: TEMPLATE_OF.get(m.id) }, 0, T_CHU.length) === 1 : true);
function startleQ(fig, w, t, q) {
  const L = FIG_STARTLE?.get(fig); if (!L) return q;
  let r = null; for (const x of L) if (t >= x.t0 && t < x.end && !x.faceOnly) r = x; if (!r) return q;
  const k = smooth01((t - r.t0) / (r.rise / FPS)) * (1 - smooth01((t - r.hold) / (r.end - r.hold))), o = AB.startlePose({ ...r, k }, w.yaw ?? fig.rotation.y);
  // (round 07, Gemini M6: face, head and lean only read as a stiff man beside the struck: now his knees give (o.crouch, 0.4 m at full) and he tilts away)
  return { ...q, headYaw: (q.headYaw ?? 0) + o.headYaw, headPitch: (q.headPitch ?? 0) + o.headPitch, lean: (q.lean ?? 0) + o.lean + .2 * o.crouch, crouch: (q.crouch ?? 0) + .4 * o.crouch, tilt: (q.tilt ?? 0) + .5 * (o.roll ?? 0) };
}
if (FAULT !== 'calm') {
  BATTLE.startle({ events: MV.startleEvents, boards: BOARDS, seed: 5 });
  FIG_STARTLE = new Map();
  const casters = new Set([galen, tusker, balin, witch, witchF, ...shamans, ...boltArchers, ...fireShields]), actors = people.filter(f => !casters.has(f)), V_ = new T.Vector3(), OWN_ACTS = new Set(MV.ownActs ?? []);
  const sideOf = f => (bogs.includes(f) ? 'chu' : 'ally');
  MV.startleEvents.forEach((e, ei) => {
    const tf = filmAt(e.t), shot = SHOT_OF(tf), b = BT(tf);
    for (const f of people) f.visible = false;
    MV.direct[shot.scene]?.(bodyTime(b), tf);
    // (the attacker, and a man the attack struck in the body, act their own; a man whose board took an arrow answers with his face only)
    // (a man an arrow or a blade strikes in the body acts his own blow all film long: the startle's lean pushed a struck man's board into the
    //  arrow's lens, check-film-crowdcam at 20.77)
    const near_ = MV.startleEvents.filter(q => q.t > e.t - 1 && q.t < e.t + 2.5), busy = new Set([...near_.map(q => q.by), ...MV.startleEvents.filter(q => q.to && q.res !== 'block').map(q => q.to)]), faceOnly = new Set(near_.filter(q => q.res === 'block').map(q => q.to));
    const near = [];
    for (const f of actors) {
      if (!f.visible || busy.has(f.name) || OWN_ACTS.has(f.name) || sideOf(f) !== e.side) continue;
      f.getWorldPosition(V_); const d = Math.hypot(V_.x - e.at[0], V_.z - e.at[1]); if (d <= e.r) near.push({ f, x: V_.x, z: V_.z, dist: d, seed: startleSeed(f.name), board: false });
    }
    for (const [k, rec] of AB.startleAnswers(near, { ...e, x: e.at[0], z: e.at[1] }, ei, 5)) { const f = near[k].f; if (faceOnly.has(f.name)) rec.faceOnly = true; if (!FIG_STARTLE.has(f)) FIG_STARTLE.set(f, []); FIG_STARTLE.get(f).push(rec); }
  });
  for (const f of people) f.visible = false;
}
{ // each figure's faces: its own track, with its startles laid in (a key the track already has inside a startle wins: a man struck goes on to pain)
  const merge = (base, recs) => { const out = base.map(k => [...k]), at = t => { let n = base[0][1]; for (const k of base) if (k[0] <= t) n = k[1]; return n; };
    for (const r of recs) { const t0 = filmAt(r.t0), t1 = filmAt(r.end); out.push([t0, FACE_NAME[r.face]]); if (!base.some(k => k[0] > t0 && k[0] <= t1)) out.push([t1, at(t1)]); }   // (round 06: on film time, as the base track)
    return out.sort((x, y) => x[0] - y[0]); };
  for (const f of people) { if (SCRIPTED.has(f.name)) continue; const base = exprKeys.get(f.name), recs = FIG_STARTLE?.get(f); if (base || recs) D.expressions(f.name, recs ? merge(base ?? [[0, 'stern']], recs) : base, .1); }
  // (round 06: the attack act's men who are never sharp wear the director's faces, changed in 3 frames: cameraShotsAttack.js)
  for (const [name, keys] of ATK.expressions) D.expressions(name, keys, .1);
}
for (const sh of CUT) { MV.cullOf(sh.id); MV.standInCull(sh.id); }
for (const f of people) f.visible = false;
await D.mount({ shots, directors, reset, light: () => {}, grade: () => 'none', soundtrack, wavBase64, watch: [], crowds: () => ({}) });

// ------------------------------------------------------------------ for the checks
window.pilot.cast = people; window.pilot.THREE = T;
window.pilot.crowd = () => crowdFigures();
window.pilot.startles = () => ({ figures: [...(FIG_STARTLE ?? new Map())].map(([f, L]) => ({ name: f.name, answers: L.map(r => ({ t0: +r.t0.toFixed(2), face: r.face, body: r.body, kind: r.kind })) })), copies: BATTLE.startleSources().length });
// a figure keeps its look in view (cineArmy.auditLooks; film/scripts/check-film-looks.mjs)
window.pilot.checkLooks = (o = {}) => auditLooks({ render: t => window.pilot.renderFrame(t), camera: stage.camera, shots: window.pilot.shotList(), cast: people, ...o });
// (the horses are in debug.cast too: check-film-swords finds a rider's horse there and gives a cut from the saddle its 115 degrees)
window.pilot.debug = { stage, cast: [...people, ...horses], rig, moves: MV, fx, crowds: CROWDS, plan: P, battle: BATTLE, drawCrowds, directors };
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration }));
window.pilot.faceScript = script;
// the riding check (check-film-horses: cineRide.auditRide over the three hero riders, as the horse-riding test gives it)
window.pilot.checkRiding = (o = {}) => R.auditRide({ render: t => window.pilot.renderFrame(t), mounts: MV.rideAudit.mounts, troops: MV.rideAudit.troops, fallen: MV.rideAudit.fallen, groundAt: G, fps: FPS, from: ST.horse, to: ST.pour - 1 / FPS, ...o });
// the story check (STORY_CONSISTENCY.md): the test has no spoken lines; its acts are told by their labels and the picture
window.pilot.checkStory = o => claimChecker({ claims: {}, lines: story.lines ?? [], render: window.pilot.renderFrame, ...o });
// the heroes' faces read by check-film-faces (FACIAL_ACTING.md, How to check)
const pixel = new Uint8Array(4);
const sample = (x, y) => { const gl = stage.renderer.getContext(); gl.readPixels(Math.round((x * .5 + .5) * (gl.drawingBufferWidth - 1)), Math.round((y * .5 + .5) * (gl.drawingBufferHeight - 1)), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); return [pixel[0], pixel[1], pixel[2]]; };
window.pilot.faceReport = (o = {}) => auditFaces({ script, renderFrame: t => window.pilot.renderFrame(t), camera: stage.camera, duration: story.duration, fps: FPS, shotAt: t => CUT.findLast(s => t >= s.at)?.at, sample, ...o });
window.pilot.fps = FPS; window.pilot.times = { ...TM, ...MV.times };
window.pilot.lookProbe = createLookProbe({ stage, rig, cast: people, render: t => window.pilot.renderFrame(t) });
window.pilot.impacts = () => MV.onFilm(MV.impacts);
// (round 04: the breach's battle window is the grass and the runners; the two fights cut close after them are cut at a sword fight's pace,
//  0.3-0.8 s a shot (CAMERA_SHOTS.md 19, FIGHT_PACE), which the check's battle pace (1.5-2.5 s) does not read)
window.pilot.combat = () => [{ name: 'the wedge', from: ST.into, to: ST.through, holds: [] }, { name: 'the breach', from: ST.grass, to: ST.duel, holds: [] }];
// (the runners' shot follows them from behind, as FR 9:57.0-9:57.97 does: its backs are meant)
const ATK_PLAN = Object.fromEntries(ATK.shots.map(q => [ATTACK_IDS[q.id], ATK.plan[q.name]]));
const camPlan = Object.fromEntries(MV.shots.map(s => [s.name, ATK_PLAN[s.id] ? ATK_PLAN[s.id] : s.id === 'draw' ? MV.SEQ2.plan.draw : s.id === 'slow' ? MV.SEQ2.plan.loose : s.id === 'hit2' ? MV.SEQ2.plan.hit : { kind: 'free', subject: s.subject?.[0] ?? null, lets: ['face-out', 'head-hidden', 'crown', 'first-frame', ...(s.id === 'runners' || s.id === 'through' ? ['face-away'] : [])] }]));
window.pilot.checkCamera = (o = {}) => auditCamera({ render: t => window.pilot.renderFrame(t), camera: stage.camera, shots: window.pilot.shotList(), plan: camPlan, cast: people, fps: FPS, arrows: MV.SEQ2.arrows, ...o });
window.pilot.checkActing = (o = {}) => A.auditActing({ render: t => window.pilot.renderFrame(t), camera: stage.camera, duration: story.duration, fps: story.fps, cast: people, groups: [], cuts: MV.cuts, actions: [], landings: [], ...o });
window.pilot.actingReport = () => [];
window.pilot.checkArcheryForm = (o = {}) => AR.auditArchery({ render: t => window.pilot.renderFrame(t), shots: MV.audit, ranks: [MV.kits.archers.map((k, i) => MV.seqs.archers[i].list[0]?.name).filter(Boolean)], fps: FPS, ...o });
window.pilot.checkArchery = async () => MV.audit.map(S => ({ label: S.who, release: S.shot.release, flight: S.shot.flight.time, distance: S.shot.flight.from.distanceTo(S.shot.flight.to), problems: S.shot.flight.speed < AR.ARCHERY_LIMITS.speed[0] || S.shot.flight.speed > AR.ARCHERY_LIMITS.speed[1] ? [`the arrow flies at ${S.shot.flight.speed.toFixed(0)} m/s (a bow's arrow: ${AR.ARCHERY_LIMITS.speed.join('-')})`] : [] }));
// the battle's own check (army-rush-battle: cineArmyBattle.auditArmy), over the battle's clock
/** Round 06 (CAMERA_SHOTS.md 21): the figures a viewer can read on each frame (magicVfxMoves.inFocus; round 07: a head 18 px or more of a 1080-line
 *  frame, blurred under 40% of its width by the blur the frame is drawn with): the full figures shown and the copies drawn. For each shot, the frame with the most; the attack
 *  act's white frames left out. At most five on any frame of any shot. */
window.pilot.focusAt = t => { window.pilot.renderFrame(t); const sh = SHOT_OF(t), i = CUT.indexOf(sh), end = CUT[i + 1]?.at ?? story.duration, c = MV.cams[sh.id](t, (t - sh.at) / (end - sh.at)); return MV.inFocus(c, people.filter(a => a.visible && a.parent?.visible !== false), DRAWN, sh.id); };
window.pilot.checkFocus = ({ step = 1, from = 0, to = story.duration } = {}) => CUT.filter(sh => sh.at < to && (CUT[CUT.indexOf(sh) + 1]?.at ?? story.duration) > from).map(sh => { const end = CUT[CUT.indexOf(sh) + 1]?.at ?? story.duration; let most = { n: -1 };
  for (let t = Math.max(sh.at, from); t < Math.min(end, to) - 1e-6; t += step * F) { if (ATK.times.flash.some(([a, b]) => t >= a - 1e-6 && t < b - 1e-6)) continue; const r = window.pilot.focusAt(t); if (r.length > most.n) most = { n: r.length, t: +t.toFixed(3), who: r.map(q => `${q.name}@${q.z}`) }; }
  return { shot: sh.name, id: sh.id, at: sh.at, most: most.n, t: most.t, who: most.who, clearing: +MV.clearingOf(sh.id).toFixed(1) }; });
window.pilot.checkArmy = (o = {}) => AB.auditArmy(BATTLE, { from: 0, to: TM.end, ...o });
window.pilot.compact = Object.assign(compactPilot(), { cast: compacted }); window.pilot.watch = WATCH;
/** Where a frame's draw calls go: the frame drawn once more with each group hidden in turn (scene and shadow maps, no lens or bloom). */
window.pilot.drawBreakdown = t => {
  window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
  const Rn = stage.renderer, info = Rn.info, auto = info.autoReset; info.autoReset = false;
  const count = () => { info.reset(); Rn.render(scene, stage.camera); return info.render.calls; };
  const all = count(), out = { t, all };
  const groups = { ...Object.fromEntries(Object.entries(CROWDS).map(([k, c]) => [k, c.meshes])), people: people.filter(a => a.visible), horses: horses.filter(h => h.visible), arrows: [ARROWS] };
  for (const [k, list] of Object.entries(groups)) { const was = list.map(o => o.visible); list.forEach(o => { o.visible = false; }); out[k] = all - count(); list.forEach((o, i) => { o.visible = was[i]; }); }
  let shadows = 0; scene.traverse(o => { if (o.isLight && o.castShadow && o.visible) shadows++; }); out.shadowLights = shadows;
  const casters = []; for (const f of groups.people) f.traverse(o => { if (o.isMesh && o.castShadow) { casters.push(o); o.castShadow = false; } });
  out.peopleShadows = all - count(); for (const o of casters) o.castShadow = true;
  info.autoReset = auto; return out;
};
window.pilot.frameCost = t => { const info = stage.renderer.info, auto = info.autoReset; info.autoReset = false; info.reset(); window.pilot.renderFrame(t); const r = { t, calls: info.render.calls, triangles: info.render.triangles, figures: people.filter(a => a.visible).length, fx: fx.draws() }; info.autoReset = auto; return r; };

// ------------------------------------------------------------------ the effects' check (cineMagicFx.auditMagicFx; film/scripts/check-film-magic.mjs)
/** Where every glowing arrow's point is in what it is said to be in, after the arrival (cineArchery.arrowSeat): the audit's arrow-not-in. */
function seatGlowArrows() {
  for (const [i, sh] of glowFx.shots.entries()) {
    const real = sh.real ?? MV.seqs.shamans[i].list[0], hitF = Math.ceil(real.flight.hit * FPS - 1e-6) / FPS;
    if (FAULT === 'loose-arrow' && i === 0) { sh.seat = null; continue; }
    window.pilot.renderFrame(filmAt(hitF) + 2 * F); scene.updateMatrixWorld(true); const s = AR.arrowSeat(real); sh.seat = { depth: s.depth, inside: s.inside >= -.005 };
  }
}
/** The fire's colours on its first frames, as drawn: the brightest quarter of the pixels round the blast's place on the screen (frames 0-2 and 5-11). */
function fireColours(e) {
  const R0 = stage.renderer, cols = {}, at = v(...e.at).add(v(0, 1.4 * (e.size ?? 1), 0)), px = new Uint8Array(4 * 41 * 41);
  for (const f of [0, 1, 2, 5, 8, 11]) {
    window.pilot.renderFrame(filmAt(e.t + f * F) + 1e-4); const p = at.clone().project(stage.camera), W = R0.domElement.width, H = R0.domElement.height;
    if (Math.abs(p.x) > 1 || Math.abs(p.y) > 1 || p.z > 1) continue;
    const x = Math.round((p.x + 1) / 2 * W) - 20, y = Math.round((p.y + 1) / 2 * H) - 20, gl = R0.getContext();
    gl.readPixels(Math.max(0, x), Math.max(0, y), 41, 41, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const all = []; for (let k = 0; k < 41 * 41; k++) all.push([px[k * 4], px[k * 4 + 1], px[k * 4 + 2]]);
    all.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2])); const top = all.slice(Math.floor(all.length * .75));
    cols[f] = [0, 1, 2].map(c => top.map(q => q[c]).sort((a, b) => a - b)[top.length >> 1]);
  }
  return cols;
}
/**
 * The effects' audit on this film (cineMagicFx.auditMagicFx). fault: one of the check's mutants, applied to the effects' data
 * for this call only and undone after it (no-source, grey-fire, redraw, no-throw, far-throw, loose-arrow), so all of them
 * can be proved in one page load (check-film-magic.mjs --mutants). The page's own ?fault= does the same for its whole life.
 */
window.pilot.checkMagic = async ({ frames = true, pixels = false, fault = null } = {}) => {
  seatGlowArrows();
  if (pixels) for (const e of [fireA]) e.colours = fireColours(e);
  const measured = [];
  if (frames) for (const s of window.pilot.shotList()) { const t = (s.at + s.end) / 2, c = window.pilot.frameCost(t); measured.push({ t: BT(t), kitDraws: c.fx, frameDraws: c.calls }); }
  // (the audit reads the shots on the effects' clock: the battle's)
  let shotsSeen = window.pilot.shotList().map((s, i) => ({ ...s, at: BT(s.at), end: BT(s.end), look: MV.shots[i] ? shots[i].look : null }));
  const saved = { ramp: fireA.ramp, colours: fireA.colours, redraws: fireA.redraws, throws: fireA.throws, seat: glowFx.shots[0].seat };
  if (fault === 'no-source') shotsSeen = shotsSeen.map(s => ({ ...s, look: { ...(s.look ?? {}), sources: [] } }));
  if (fault === 'grey-fire') { fireA.colours = null; fireA.ramp = [[0, [240, 149, 78]], [12, [240, 149, 78]], [40, [150, 96, 70]]]; }
  if (fault === 'redraw') fireA.redraws = 1;
  if (fault === 'no-throw') fireA.throws = [];
  if (fault === 'far-throw') fireA.throws = [...fireA.throws, { id: 'a man 7 m off', d: 7, kind: 'thrown' }];
  if (fault === 'loose-arrow') glowFx.shots[0].seat = null;
  try { return auditMagicFx({ effects: EFFECTS, shots: shotsSeen, frames: measured }); }
  finally { Object.assign(fireA, { ramp: saved.ramp, colours: saved.colours, redraws: saved.redraws, throws: saved.throws }); glowFx.shots[0].seat = saved.seat; }
};
window.pilot.magicReport = () => ({ effects: EFFECTS.map(e => ({ id: e.id, kind: e.kind, t: e.t ?? e.t0 ?? null, near: e.near?.length ?? null, throws: e.throws?.length ?? null })), budget: FX_BUDGET, lastLit: fx.lastLit });

// ------------------------------------------------------------------ nothing through anything solid (check-film-solids.mjs)
const PASS = new Set([0, B.POPPY, B.DANDELION, B.SHORT_GRASS, B.TALL_GRASS, B.FERN, B.SUGAR_CANE, B.LILY_PAD, B.BLUE_ORCHID, B.WATER, B.VINE].filter(x => x !== undefined));
const solidAt = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return !!id && !PASS.has(id); };
const shownIn = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
window.pilot.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 12, times } = {}) => {
  const found = [], Pp = new T.Vector3(), Qq = new T.Vector3();
  const note = (what, through, t) => { const f = found.findLast(o => o.what === what && o.through === through); if (f && t - f.to < .3) f.to = t; else found.push({ what, through, from: t, to: t }); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (const t of ts) {
    window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    if (solidAt(stage.camera.position.x, stage.camera.position.y, stage.camera.position.z)) note('the camera', 'a block', t);
    for (const a of people) {
      if (!shownIn(a)) continue;
      const lying = !!a.userData.gait?.lie || Math.abs(a.userData.gait?.fly ?? 0) > .5;
      const pts = lying ? [] : [['hips', a.hips.getWorldPosition(Pp.clone())], ['chest', a.chest.getWorldPosition(Pp.clone())], ['head', a.head.getWorldPosition(Pp.clone()).add(Qq.set(0, .3, 0))], ['left foot', A.soleOf(a, 'L').add(Qq.set(0, .06, 0))], ['right foot', A.soleOf(a, 'R').add(Qq.set(0, .06, 0))]];
      if (a.props.tip && !lying) for (const k of [.45, .75, .97]) pts.push([`weapon (${Math.round(k * 100)}% along)`, a.props.weapon.localToWorld(Pp.set(0, a.props.tip.position.y * k, 0).clone())]);
      for (const [name, p] of pts) if (solidAt(p.x, p.y, p.z)) note(`${a.name}'s ${name}`, `a block at ${[p.x, p.y, p.z].map(Math.floor)}`, t);
    }
    await new Promise(r => setTimeout(r, 0));
  }
  return found;
};
