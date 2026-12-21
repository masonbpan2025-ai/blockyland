// Skill test for film/guides/CAMERA_SHOTS.md: sixteen shots at the reference's pace, each paired with a shot of the
// reference trailer (cameraShotsStory.js has the list). Every camera here is a call of the shot grammar in
// src/cinema/cineShots.js (exported by cineCamera.js): frameFor / framedShot, pushIn, truck, travelCam, whipIn,
// snapZoom, blowOrbit, rackFocus, sequence, with whipCam, hitStop and impactCam from before. The foundations are used
// as they stand: the looks of cineLook.js (createLookRig), the bodies and poses of cineActing.js, the acting faces of
// cineFaceAct.js on the two leads (the facial-acting test's own cast builder), figures from the cast kit.
// ?camera=plain is the control: the same action from eye level, level, locked, one long shot per staging.
// Round 03 (2026-11-27): the fight act after shot 16 (cameraShotsFight.js: one exchange of the scout and the shield-bearer, written
// with the sword kit, filmed for comparison): twoSharp beside the look's own lens, the battle pace with its hit-stops beside FIGHT_PACE
// with fightTier and finisherSlowMo, a blade laid across a board from three sides, and a fightWhip smeared by whipSmear.
// Round 04 (2026-11-30): the attack act after the fight act (cameraShotsAttack.js; CAMERA_SHOTS.md section 21, "an attack among many: at most five in
// focus, the camera shows the effect"): the magic-vfx test's lightning attack and its fireball attack, each staged again the way Tricky Trials
// films a blast: a lens that goes with what falls or flies, the burst filling the frame, slow motion on one face, the men thrown out of the
// picture, the landing at full speed. Its people are the magic-vfx test's own designs (reedfordCast.js); its effects that test's kit (cineMagicFx.js).
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { CAMERA_SHOTS_STORY as story, CUT, T as AT, FPS, ARCHER } from './cameraShotsStory.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from '../claudeStage.js';
import { createDirector, whipCam } from '../claudeDirector.js';
import { part, paintedFace } from '../ironFigure.js';
import { CAST_KIT } from '../brokenCastGemini4.js';
import { createMinecraftSword, createMinecraftShield } from '../minecraftWeapons.js';
import { watchLayers } from '../../outfitLayers.js';
import { compactCast, compactPilot } from '../cineCompact.js';
import { createLookRig, createLookProbe } from '../cineLook.js';
import { faceScript, replacePaintedFace } from '../cineFaceAct.js';
import { createEpicSound } from '../epicSound.js';
import { wavBase64 } from '../claudeSound.js';
import { route } from '../cineGait.js';
import * as A from '../cineActing.js';
import { buildCast } from './facialActingCast.js';
import { createFight } from './cameraShotsFight.js';
import { createAttack } from './cameraShotsAttack.js';
import * as RC from '../reedfordCast.js';
import * as SF from '../cineFigureSurface.js';
import { makeBow } from '../cineArchery.js';
import { hitStop, impactCam, frameFor, framedShot, shotKind, pushIn, truck, travelCam, whipIn, snapZoom, blowOrbit, rackFocus, smearOf, bestSide, auditCamera, inPicture, poseOf } from '../cineCamera.js';
import { galen as galenOfEp2, haldor as haldorOfEp2 } from '../brokenCastEp2.js';
import { attachBowWithStrings } from '../cineBow.js';
import { archerShot, archerShotTimes, archerYaw, makeArrow, placeArrow, createArrowTrail } from '../cineArcherShot.js';

const { SKIN, pixels, worn, plates, strap, belt, fur, compose, person, pauldron, bracers } = CAST_KIT;
const PI = Math.PI, F = 1 / FPS, v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const facing = (dx, dz) => Math.atan2(-dx, -dz);
const PLAIN = new URLSearchParams(location.search).get('camera') === 'plain';

// ------------------------------------------------------------------ set: an evening field, a camp, a lane for the charge
const GY = 3, LANE = 22;
const stage = await createStage({ seed: 5139, chunks: 3, cine: true });
const { scene, put, fill } = stage;
for (let x = -48; x <= 47; x++) for (let z = -48; z <= 47; z++) {
  put(x, 0, z, B.DIRT); put(x, 1, z, B.DIRT);
  const track = Math.abs(z - LANE) < 6;
  put(x, 2, z, track ? (rand(x, z, 9) < .3 ? B.COARSE_DIRT ?? B.DIRT : B.GRASS) : (rand(x, z, 2) < .06 ? B.COARSE_DIRT ?? B.DIRT : B.GRASS));
  fill(x, 3, z, x, 16, z, B.AIR);
}
// flowers where nobody stands, runs or films from the ground
for (let x = -47; x <= 46; x++) for (let z = -47; z <= 44; z++) {
  const clear = (Math.abs(z) < 9 && Math.abs(x) < 10) || (Math.abs(z - LANE + 2) < 10.5) || (x > 16 && x < 40 && Math.abs(z + 8) < 8) || (x < -14 && x > -34 && Math.abs(z) < 8) || (x > 24 && z > -2 && z < 12);
  if (!clear && rand(x, z, 5) < .04) put(x, 3, z, rand(x, z, 6) < .5 ? B.POPPY : B.DANDELION);
}
function tree(x, z, h = 5) {
  for (let y = GY; y < GY + h; y++) put(x, y, z, B.OAK_LOG);
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = h - 2; dy <= h + 1; dy++) {
    if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy - h) * 2 > 3) continue;
    if (dx || dz || dy >= h) put(x + dx, GY + dy, z + dz, B.OAK_LEAVES);
  }
}
for (const [x, z, h] of [[-31, -16, 6], [12, -17, 5], [-20, -12, 5], [44, -20, 6], [-38, -4, 5], [-44, 7, 5], [-40, 8, 6], [-28, 7, 6], [-12, 8, 5], [4, 9, 6], [18, 8, 5], [40, 7, 6], [-34, 36, 6], [-18, 38, 5], [-2, 37, 6], [14, 39, 5], [30, 36, 6], [44, 38, 5], [42, -34, 6], [8, -36, 5], [-26, -34, 6]]) tree(x, z, h);
function tent(x0, z0, c = B.WHITE_WOOL) { for (let i = 0; i < 3; i++) for (let x = x0 + i; x < x0 + 5 - i; x++) for (let z = z0; z < z0 + 4; z++) if (i === 2 || x === x0 + i || x === x0 + 4 - i || z === z0 + 3) put(x, GY + i, z, i === 2 ? B.RED_WOOL : c); }
tent(-9, -16); tent(4, -17); tent(-18, -18); tent(16, -21); tent(27, -24); tent(-30, -24);
function banner(x, z, h = 6, c = B.RED_WOOL) { for (let y = GY; y < GY + h; y++) put(x, y, z, B.OAK_LOG); for (let y = GY + h - 3; y < GY + h; y++) put(x + 1, y, z, c); }
banner(-7, -12); banner(8, -13, 7); banner(22, -18, 6, B.BLUE_WOOL ?? B.RED_WOOL); banner(36, -16, 7);
meshWorld(stage, { surfaces: { pbr: true } });
Object.assign(stage, addSkyAndHorizon(stage, [
  [0, -175, 0, 1, 16, 0x6f6a8a, 2], [175, 0, 1, 0, 14, 0x7a6f8e, 4], [-175, 0, 1, 0, 14, 0x74688a, 6], [0, 175, 0, -1, 16, 0x6a6486, 8],
]), { groundAt: () => GY });
const BASE = { sun: [-.5, .42, .6], sunColor: 0xffd9a8, sunI: 3.0, hemiSky: 0x9cb4ef, hemiGround: 0x6a7a5a, hemiI: 1.2, top: 0x4a6ab8, horizon: 0xf0c8a8, glow: 0xffe0b0, fog: 0xe0c8c0, exposure: 1.0, hills: 0x6f6a8a, focus: [0, 3, 0] };
applyLook(stage, BASE);
const rig = createLookRig(stage);
// pennant poles beside the charge, 1.3 m from the travelling lens's track: each crosses the frame in 8 frames, a blur
// 8% of its width (CAMERA_SHOTS.md, foreground wipes). Thin, so no frame is blocked.
const POLE_Z = LANE - 7.6 + 1.3;
for (let x = -44; x <= 2; x += 6.5) {
  const pole = new T.Mesh(new T.BoxGeometry(.12, 2.9, .12), new T.MeshStandardMaterial({ color: 0x5a4028, roughness: .9 })); pole.position.set(x, GY + 1.45, POLE_Z); pole.castShadow = true; scene.add(pole);
  const flag = new T.Mesh(new T.BoxGeometry(.5, .32, .03), new T.MeshStandardMaterial({ color: 0xa8282c, roughness: .8 })); flag.position.set(x + .3, GY + 2.7, POLE_Z); scene.add(flag);
}

// ------------------------------------------------------------------ cast: the two leads act with their faces; a company behind them
function capHelmet(f, metal = '#a4a8ae') {
  part(f.head, [.56, .2, .56], [0, .555, 0], { all: plates(metal, [0, 1], 2), top: pixels(metal, 6, 6, .12, 2) }, { metalness: .7, roughness: .35 });
  part(f.head, [.07, .22, .05], [0, .39, -.285], { all: pixels(metal, 1, 3, .12, 4) }, { metalness: .7, roughness: .35 });
}
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
async function arm(f, item, length, o = {}) { f.props.weapon = await createMinecraftSword(f.handR, item, { length, depth: .06, hand: 'R', ...o }); f.props.tip = tipOf(f.props.weapon, length); return f; } // (hand: 'R': an axe's edge the right way round: minecraftWeapons.js faceHeld; the user, 2026-11-27: "why the axe is hold is the reverse way?")
const soldier = (i, o = {}) => {
  const c = ['#7a2424', '#6a2a1e', '#74301e', '#6e2228'][i % 4], iron = ['#a4a8ae', '#8e9298', '#9a9ea6', '#b0b4ba'][i % 4];
  return person({
    name: o.name ?? `guard${i}`, skin: [SKIN.light, SKIN.villager, SKIN.olive, SKIN.dark][i % 4], robe: c,
    front: compose(worn(c, 2 + i), plates(iron, [.04, .56], 4), belt('#3a2416', '#c8a440', .66)), side: compose(worn(c, 5 + i), plates(iron, [.04, .56], 4)),
    skirt: [c, .4], legs: '#3a2c22', boot: '#241810', sleeve: c, tall: [1, .97, 1.03, .99][i % 4],
    face: { iris: ['#3a6a8a', '#4a3a1e', '#2e7a3a', '#5a4a2a'][i % 4], brow: '#2a1a12', beard: i % 2 ? '#4a3220' : undefined },
    extras: f => { capHelmet(f, iron); pauldron(f, -1, iron); if (i % 2 === 0) pauldron(f, 1, iron); bracers(f, '#3a2416'); },
  });
};
const { wren, bram } = buildCast();         // the scout and the sergeant of the facial-acting test: faces that act
for (const a of [wren, bram]) a.userData.faceMode(true);
const holt = person({ // the heavy
  name: 'holt', skin: SKIN.olive, robe: '#4e4034', wide: .68, tall: 1.2,
  front: compose(worn('#4e4034', 3), plates('#5a5e66', [.02, .62], 3), strap('#2a1c12'), belt('#2a1c12', '#8a8e96', .7)), side: compose(worn('#4e4034', 6), plates('#5a5e66', [.02, .62], 3)),
  skirt: ['#3e3228', .42], legs: '#2e2620', boot: '#1a1410', sleeve: '#4e4034',
  face: { iris: '#8a5a1e', brow: '#1a1210', beard: '#2a1c14', scar: true },
  extras: f => { pauldron(f, -1, '#5a5e66', { k: 1.3, gauntlet: true }); pauldron(f, 1, '#5a5e66', { k: 1.3, gauntlet: true }); part(f.chest, [.74, .16, .46], [0, .68, 0], { all: fur('#6a5a48') }); },
});
const tobb = soldier(0, { name: 'tobb' }); // the shield-bearer
tobb.props.shield = createMinecraftShield(tobb.handL, { width: .62, height: .94, gripGap: .125 });
const guards = [1, 2, 3, 4].map(i => soldier(i));
await Promise.all([arm(bram, 'iron_sword', 1.05), arm(wren, 'netherite_sword', 1.3), arm(holt, 'mace', 1.1, { depth: .11 }), arm(tobb, 'iron_sword', 1.0),
  ...guards.map((g, i) => arm(g, ['stone_sword', 'iron_sword', 'iron_axe', 'stone_sword'][i], 1.0))]);
// the archer's act (round 02): Galen and an armoured Haldor of The Age of Broken Blocks, episode 2, as that film builds them
const galen = galenOfEp2(), haldor = haldorOfEp2();
galen.props.bowRig = attachBowWithStrings(galen);
// the attack act (round 04): Chu's witch and a fire-thrower, five archers and five shield men of the alliance: the magic-vfx test's own designs
// (reedfordCast.js), as that test arms them. The six a lens reads close (the archers, the shield men's leader) wear acting faces (FACIAL_ACTING.md).
const STEEL = { metalness: .28, roughness: .6 };
const actingFace = (fig, look) => { replacePaintedFace(fig, look, paintedFace); fig.userData.skin = look.skin; return fig; };
const witch = RC.chuWitch(); witch.props.staff = RC.chuStaff(witch.handR);
const thrower = RC.chuShaman(5); thrower.name = 'thrower';
{ // what he throws, in his fist until it leaves (the kit's fire starts at the release): a coal that glows
  const m = new T.Mesh(new T.BoxGeometry(.15, .15, .15), new T.MeshStandardMaterial({ color: '#ffb040', emissive: '#ff8a20', emissiveIntensity: 2.6, roughness: .5 }));
  m.name = 'ember'; m.position.set(0, -.03, 0); m.castShadow = false; m.userData.compact = false; m.userData.noFrame = true; thrower.handR.add(m); thrower.props.ember = m; }
// (the bare-headed ones of the series' archers: a hood's edge shades an acting face's brows)
const ARCHER_IRIS = ['#1b348f', '#27408c', '#3a2a8a', '#1f4a9a', '#2a3a90'];
const archers = [1, 2, 4, 5, 8].map((i, k) => { const f = RC.allianceArcher(i), skin = [SKIN.light, SKIN.villager, SKIN.olive, SKIN.dark][i % 4];
  actingFace(f, { skin, iris: ARCHER_IRIS[k], hair: [['#2a1c14', '#3e2a1a', '#1e1814'][i % 3], 0], beard: i % 3 === 1 ? '#3a2a1c' : undefined, browThick: .44 });
  f.props.bow = makeBow({ side: 1 }); f.props.bow.rotation.x = PI / 2; f.handL.add(f.props.bow); return f; });
const shields = [0, 1, 2, 3, 4].map(i => RC.allianceSoldier(i, ['qi', 'qi', 'yan', 'qi', 'song'][i]));
{ // their leader goes bare-headed (his face is the slow motion's): the helmet off, the series' hair on, an acting face
  const f = shields[0]; f.name = 'qiLeader'; f.props.helmet?.removeFromParent(); f.props.helmet = null; SF.hairShell(f, '#2a1c14', { crown: .08, len: .3, seed: 5 });
  actingFace(f, { skin: SKIN.light, iris: '#1b348f', hair: ['#2a1c14', 0], beard: '#2a1c14', browThick: .44 }); }
await Promise.all(shields.map(f => arm(f, 'iron_sword', 1.0, STEEL)));
for (const f of shields) { f.props.shield = createMinecraftShield(f.handL, { width: .62, height: .94, gripGap: .125 }); f.props.shield.userData.face = .185; }
const attackCast = [witch, thrower, ...archers, ...shields];
const cast = [wren, bram, holt, tobb, ...guards, galen, haldor, ...attackCast];
for (const a of cast) scene.add(a);
const dust = A.createDust(scene, { color: 0xd8c4a0 });

const D = await createDirector({ story, stage, cast, audioDir: null });
const pose = (fig, w, t, q) => D.act(fig, w, t, q);
const play = (fig, mark, p, t, extra) => { const r = A.resolve(fig, mark, p); pose(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
const PW = A.posesFor(wren, { aims: { shoulderArms: { R: { hand: [.25, .67, .13], blade: [.22, .74, -.63] } } } }), PB = A.posesFor(bram), PH = A.posesFor(holt), PT = A.posesFor(tobb), PG = guards.map(g => A.posesFor(g));
const { POSES } = A;
// the fight act (round 03): the scout and the shield-bearer, where shot 10's blow is struck. Made here, before the faces are written, for its cuts.
const FIGHT = createFight({ a: wren, b: tobb }, { GY, pose, at: AT.fight, centre: [26, -8] });
scene.add(FIGHT.set);                                                      // (what has left a hand in the fight act lies in it)
const FT = FIGHT.times;
// the attack act (round 04): the bolt among the archers, the fire among the shield men. Made here, before the faces are written, for its cuts and its beats.
const ATTACK = createAttack({ witch, thrower, archers, shields }, { GY, pose, at: AT.attack, root: scene });
scene.add(ATTACK.set);                                                     // (what has left a hand in the attack act lies in it)
const XT = ATTACK.times;

// ------------------------------------------------------------------ the faces of the two leads, written from the shots
const FAR = v(-6, GY + 2.2, 30), UP = v(2, GY + 6, 14), AHEAD = v(16, GY + 2, 22); // AHEAD: what the scout looks at in the last shot, on the lens's side of her (a face that looks away from its close-up is the back of a head)
const script = faceScript({
  cast: { wren, bram, ...ATTACK.faceCast }, lines: [], duration: story.duration, opening: { wren: 'calm', bram: 'calm' }, cuts: [...CUT.map(s => s.at), ...FIGHT.shots.map(s => s.at), ...ATTACK.cuts],
  beats: [
    { t: 0, who: 'wren', emotion: 'calm', look: FAR, snap: true }, { t: 0, who: 'bram', emotion: 'calm', look: FAR, snap: true },
    // the watch: the focus reaches him at 0.85 s; 5 frames later his head comes up, then alarm; she sees it after him
    { t: AT.watch + 1.02, who: 'bram', emotion: 'notice', look: UP, blink: false },
    { t: AT.watch + 1.5, who: 'bram', emotion: 'alarm' },
    { t: AT.watch + 1.75, who: 'wren', emotion: 'notice', look: UP, blink: false },
    { t: AT.line, who: 'wren', emotion: 'calm', look: null, snap: true }, { t: AT.line, who: 'bram', emotion: 'resolve', look: null, snap: true },
    { t: AT.hero, who: 'bram', emotion: 'resolve', snap: true }, { t: AT.hero + .45, who: 'bram', emotion: 'shout', blink: false },
    { t: AT.whip, who: 'wren', emotion: 'resolve', snap: true }, { t: AT.whip, who: 'bram', emotion: 'fury', snap: true },
    { t: AT.travel + .2, who: 'wren', emotion: 'fury', blink: false },               // the close-up: her brows drop inside its 16 frames
    { t: AT.duel, who: 'wren', emotion: 'resolve', snap: true }, { t: AT.duel + 1.0, who: 'wren', emotion: 'shout', blink: false },
    { t: AT.flashA, who: 'bram', emotion: 'shout', snap: true }, { t: AT.flashC, who: 'wren', emotion: 'fury', snap: true },
    { t: AT.last, who: 'wren', emotion: 'resolve', look: AHEAD, snap: true }, { t: AT.last + .4, who: 'wren', emotion: 'smile', blink: false },
    // the fight act: her face changes only on a cut (most of its shots are under a second)
    { t: AT.fight, who: 'wren', emotion: 'resolve', look: null, snap: true }, { t: FT.AT.battle1, who: 'wren', emotion: 'fury', snap: true },
    // the attack act: what each man the lens can read feels, and when (cameraShotsAttack.js)
    ...ATTACK.faceBeats,
  ],
});
function faces(t) { for (const a of [wren, bram]) if (a.visible) { a.updateMatrixWorld(true); a.userData.faceMode(true); } script.apply(t, undefined, { headShare: .5 }); }
function settle() { for (const a of cast) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a); } }
D.expressions('holt', [[0, 'bored'], [AT.whip, 'fierce'], [AT.snap, 'angry']]);
D.expressions('tobb', [[0, 'calm'], [AT.whip, 'fierce'], [AT.duel, 'stern'], [AT.duel + 1.2, 'strain'], [AT.fight, 'stern'], [FT.battle[2], 'strain'], [FT.battle[3], 'shock'], [FT.AT.fight1, 'stern'], [FT.fight[2], 'strain'], [FT.fight[3], 'shock'], [FT.AT.board1, 'strain']]); // (in the film's order: the whip stretch is before the battle stretch)
guards.forEach((g, i) => D.expressions(g.name, [[0, 'stern'], [AT.answer, 'excited'], [AT.whip, 'fierce']]));
for (const [name, keys] of ATTACK.expressions) D.expressions(name, keys, .1);  // (the attack act's men who are never sharp: the director's own faces, changed in 3 frames)

// ------------------------------------------------------------------ stagings (one director per shot.scene)
// 1 the watch: she is low in front, he stands behind her; the same field, the lens between them and what they hear
const WATCH = { wren: { x: -.55, z: 1.5, yaw: PI + .25 }, bram: { x: .75, z: -.1, yaw: PI - .2 } };
const wrenWatch = A.idle(3, { base: A.addPose(PW.ready, { hips: [0, -.1, .02], lean: .1, headPitch: .12 }), kinds: ['hitch', 'glance'], period: 1.6 });
const bramWatch = A.act(bram, { base: A.idle(8, { base: PB.heroStand, kinds: ['chinUp', 'shiftFoot'], period: 1.7 }), beats: [
  { name: 'he looks up', at: AT.watch + 1.3, wind: A.addPose(PB.heroStand, { lean: .08, headPitch: -.1 }), hit: A.addPose(PB.heroStand, { lean: -.1, spine: -.06, headPitch: .22, hips: [0, .01, -.03] }), anticipation: 4, top: 0, strike: 5, hold: 14, settle: 8 }] });
function watch(t) { play(wren, WATCH.wren, wrenWatch(t), t); play(bram, WATCH.bram, bramWatch(t), t); faces(t); settle(); }

// 2-3 the muster: five in a row at three heights, three behind; every one its own stance and idle (cineActing.lineup)
const LINE = [guards[0], wren, bram, tobb, holt];
// (2026-12-16, the scout's INTO: tobb's sword hung 12 cm into bram's forearm 1.35 m away; the men are 1.5-1.7 m apart now, as body-acting's line-up)
const LMARK = [[-3.2, .9, .3], [-1.7, -.2, -.12], [-.2, .4, .04], [1.5, -.3, -.12], [3.2, .5, -.26]].map(([x, z, dy]) => ({ x, z, yaw: PI + dy }));
const IDLES = A.lineup(5, 7, { bases: [PG[0].restStand ?? POSES.restStand, PW.shoulderArms, PB.heroStand, A.blendPose(PT.ready, PT.shieldBrace, .6), PH.hunch],
  kinds: [['hitch', 'lookDown'], ['reseat', 'hitch'], ['chinUp', 'glance'], ['hitch', 'shiftFoot'], ['heft', 'lookDown']], looks: [1, -1, 1, 1, -1],
  carry: [null, { R: 'rest', L: 'rest' }, { L: 'rest' }, { L: 'board', R: 'rest' }, null] });
const BACK = [guards[1], guards[2], guards[3]], BMARK = [[-2.2, -2.3, .2], [.4, -2.6, -.05], [2.9, -2.2, -.2]].map(([x, z, dy]) => ({ x, z, yaw: PI + dy }));
const BIDLE = BACK.map((g, i) => A.idle(21 + i * 5, { base: [PG[1].heroStand, PG[2].hunch, A.carryArm(guards[3], PG[3].ready, 'guard')][i], kinds: ['shiftFoot', 'glance'], period: 1.3 + .2 * i, ...(i === 2 ? { carry: { R: 'rest', L: 'rest' } } : {}) }));
function muster(t) { LINE.forEach((f, i) => play(f, LMARK[i], IDLES[i](t + 3), t)); BACK.forEach((g, i) => play(g, BMARK[i], BIDLE[i](t), t)); faces(t); settle(); }

// 4-5 the order: he raises his sword to the men behind him; they answer one after another
const ORDER = { x: 30, z: 4, yaw: PI - .15 }, T_RAISE = AT.hero + 12 * F;
const MEN = [[26.4, -3.2], [29.2, -4.4], [32.1, -3.6], [34.6, -4.8]].map(([x, z], i) => ({ x, z, yaw: PI + (i - 1.5) * .12 }));
const ANSWER = [3, 9, 6, 13]; // frames into the answer shot: never together
function orderParts(eye) {
  // (he leans over the lens at his knee and looks down into it, as the reference's captain does: a chest thrown back over a low lens shows the underside of a chin)
  const RAISE = A.addPose(A.showToLens(bram, PB.commandRaise, { mark: { ...ORDER, y: GY }, eye, arm: true }), { lean: .26, spine: .1, headPitch: -.42 });
  // the body dips two thirds of the library's dip, and the sword arm is cocked back as a soldier's is before a cheer (on flat ground the
  // library's dip swung the last 3 cm of the blade through the grass for a frame; the body-acting test's captain stood on a rock)
  const DIP = { ...A.blendPose(PB.commandSlouch, PB.commandDip, .62), armR: PB.cheerWind.armR, elbowR: PB.cheerWind.elbowR, wristR: PB.cheerWind.wristR };
  const captain = A.act(bram, { base: t => A.addPose(PB.commandSlouch, { headYaw: .12 * Math.sin(t * 1.9), spine: -.03 * Math.sin(t * 2.1) }),
    beats: [{ name: 'the sword raised', at: T_RAISE, wind: DIP, hit: RAISE, anticipation: 4, top: 0, strike: 5, hold: 10, settle: 6, over: .07, sink: .05, then: RAISE }],
    leads: { ...A.LEAD, armL: -5, elbowL: -5 }, life: t => ({ headYaw: .12 * Math.sin(t * 2.6 + 1), twist: .05 * Math.sin(t * 2.1), spine: -.02 * Math.sin(t * 3.3) }) });
  const men = guards.map((g, i) => { const P = PG[i], t1 = AT.answer + ANSWER[i] * F;
    return A.act(g, { base: A.idle(31 + i * 7, { base: [P.restStand ?? POSES.restStand, P.heroStand, P.hunch, A.carryArm(g, P.ready, 'guard')][i], kinds: ['shiftFoot', 'adjust'], energy: .7, ...(i === 3 ? { carry: 'R' } : {}) }),
      beats: [{ name: 'cheer', at: t1, wind: P.cheerWind, hit: A.addPose(P.cheer, { tilt: i % 2 ? -.06 : .05, twist: .08 * (i - 1.5) }), anticipation: 5, top: 1, strike: 4, hold: 8, settle: 5, over: .1 }],
      life: t => (t > t1 ? { headYaw: .14 * Math.sin(t * 2.3 + i * 1.9), armR: [.1 * Math.sin(t * 6.5 + i * 2), 0] } : {}) }); });
  return { captain, men };
}
let OP = orderParts([ORDER.x - .6, GY + .6, ORDER.z + 2.4]);
function order(t, shift = 0) { const u = t - shift; play(bram, ORDER, OP.captain(u), t); guards.forEach((g, i) => play(g, MEN[i], OP.men[i](u), t)); faces(t); settle(); }

// 6-9 the charge: eight runners along +x, each on a lane, each at its own phase (cineActing.groupRun)
const SPEED = 5.6, X0 = -42, RUNNERS = A.groupRun(8, 11);
// (the lens films them from their left, the side away from the sword hand: nothing carried is between it and a face.
// Lanes 1.2-1.5 m apart; the whip shot's lens runs between bram's and tobb's, 1.5 m from each)
const LANES = [[wren, 0, LANE, 'weapon'], [bram, -1.5, LANE - 1.4, 'weapon'], [holt, -3, LANE + 2.6, 'heavy'], [tobb, -4, LANE - 4.4, 'shield'], [guards[2], -5, LANE + 1.4, 'weapon'], [guards[0], -6.2, LANE - 5.6, 'weapon'], [guards[1], -7.5, LANE + .8, 'weapon'], [guards[3], -9, LANE - 1.0, 'weapon']];
const ROUTES = LANES.map(([fig, lag, z]) => route([[AT.whip - 3, X0 + lag - 3 * SPEED, z], [AT.duel + 3, X0 + lag + (AT.duel + 3 - AT.whip) * SPEED, z]], { leg: fig }));
const routeOf = fig => ROUTES[LANES.findIndex(l => l[0] === fig)];
// (the heavy's mace: with the pose library's long low arm of 2026-11-26 the last 3 cm of its head dipped into the grass once a stride
// (check-film-solids); the fist holds it 20 degrees further up)
const HEAVY_WRIST = { wristR: [-1.4, 0, .3] };
function charge(t) { LANES.forEach(([fig, , , carry], i) => { const w = ROUTES[i](t); pose(fig, w, t, A.runStyle(w, { carry, heavy: fig === holt ? 1 : 0, who: RUNNERS[i], ...(fig === holt ? { steady: 1, wrist: [-1.6, 0, -.8] } : carry === 'shield' ? { weight: 1 } : {}) })); }); faces(t); settle(); }

// 10 the blow: a two-handed raise of 9 frames held 5 and a 3-frame strike onto a shield (cineActing.act), a hit-stop
const DUEL = { wren: { x: 24.6, z: -8, yaw: -PI / 2 }, tobb: { x: 27.78, z: -8, yaw: PI / 2 } }, T_BLOW = AT.duel + 44 * F;
const blowStop = hitStop([{ t: T_BLOW, weight: 3, stop: 3 * F }]);
const fighting = (seed, base) => A.idle(seed, { base, kinds: ['shiftFoot', 'adjust'], energy: .6, alive: 1.5, rate: .55, period: 1.1 });
const striker = A.act(wren, { base: fighting(5, PW.ready), beats: [
  { name: 'the overhead blow', at: T_BLOW, wind: PW.overheadLift, topTo: PW.overheadWind, hit: PW.overheadHit, anticipation: 9, top: 5, strike: 3, hold: 10, settle: 9, sink: .06, then: fighting(6, A.addPose(PW.ready, { hips: [0, -.07, .05], twist: -.2 })) }],
  life: t => (t > T_BLOW ? { headYaw: -.1 * Math.sin((t - T_BLOW) * 3), spine: -.03 * Math.sin((t - T_BLOW) * 4.2) } : {}) });
const GUARD = A.blendPose(PT.ready, PT.shieldBrace, .6);
const bearer = A.act(tobb, { base: fighting(9, GUARD), beats: [
  { name: 'under the blow', at: T_BLOW + F, wind: PT.shieldHigh, hit: PT.shieldCrush, anticipation: 8, top: 5, strike: 2, hold: 10, settle: 12, then: fighting(10, A.addPose(GUARD, { hips: [0, -.03, .06], lean: .06 })), show: false }],
  life: t => (t > T_BLOW ? { spine: -.035 * Math.sin((t - T_BLOW) * 4.6) } : {}) });
function duel(t) {
  const tb = blowStop(t), k = 1 - (1 - clamp((tb - T_BLOW) / (10 * F))) ** 2;
  play(wren, DUEL.wren, striker(tb), t); play(tobb, { ...DUEL.tobb, x: DUEL.tobb.x + .4 * k }, bearer(tb), t, { skid: tb > T_BLOW && tb < T_BLOW + 12 * F });
  faces(t); settle();
}

// 11 the heavy and two of his own, waiting
const GANG = [{ x: -24, z: 0, yaw: PI + .1 }, { x: -25.7, z: -1.3, yaw: PI + .3 }, { x: -22.2, z: -1.5, yaw: PI - .25 }];
const gangIdle = [A.idle(41, { base: PH.hunch, kinds: ['heft', 'glance'], period: 1.1 }), A.idle(43, { base: PG[2].heroStand, kinds: ['shiftFoot', 'glance'] }), A.idle(47, { base: A.carryArm(guards[3], PG[3].ready, 'guard'), kinds: ['hitch', 'glance'], carry: { R: 'rest', L: 'rest' } })];
function gang(t) { [holt, guards[2], guards[3]].forEach((f, i) => play(f, GANG[i], gangIdle[i](t), t)); settle(); }

// 12-15 the flashes: one action each, its strike ending on the shot's last frames
// the blow lands on the 7th of 9 frames: two frames of it held before the cut. The mace lands on the 5th: its two-handed wind-up over the
// head hides the face behind the arms, and with the hit on the 7th that was 5 frames of the 9 (check-film-camera: head-hidden); now it is 3
const hitAt = id => AT[id] + (id === 'flashB' ? 4 : 6) * F;
const flashOrderShift = hitAt('flashA') - T_RAISE;
// (the mace stops ON the ground: the hit pose's arm is aimed for this body and this haft, the head a hand above the grass, as the body-acting test's slam is)
const SLAM_LOW = A.addPose(PH.slamHit, { hips: [0, 0, .04], lean: .04 }), SLAM_HIT = { ...PH.slamHit, ...A.reach(holt, SLAM_LOW, { toward: [-.14, -.42, .9], extend: .985, blade: [0, .08, .997] }) }; // (the haft level, a hand above the grass: pointed 14 degrees down as the body-acting film's is, this body's mace went 0.2 m into the ground)
const FB = { x: -24, z: 0, yaw: PI + .5 }, slam = A.act(holt, { base: PH.ready, beats: [{ name: 'the mace down', at: hitAt('flashB'), wind: PH.slamWind, hit: SLAM_HIT, anticipation: 4, top: 1, strike: 3, hold: 8, settle: 6 }] });
const FC = { x: 24.6, z: -8, yaw: -PI / 2 }, lunge = A.act(wren, { base: PW.ready, beats: [{ name: 'the thrust', at: hitAt('flashC'), wind: PW.thrustWind ?? POSES.thrustWind, hit: PW.lunge, anticipation: 4, top: 1, strike: 3, hold: 8, settle: 6 }] });
const FD = { x: 27.78, z: 6, yaw: PI - .3 }, lift = A.act(tobb, { base: GUARD, beats: [{ name: 'the shield up', at: hitAt('flashD'), wind: A.addPose(GUARD, { hips: [0, -.03, .05], lean: .08 }), hit: PT.shieldHigh, anticipation: 4, top: 0, strike: 3, hold: 8, settle: 6 }] });
const flashB = t => { play(holt, FB, slam(t), t); settle(); };
const flashC = t => { play(wren, FC, lunge(t), t); faces(t); settle(); };
const flashD = t => { play(tobb, FD, lift(t), t); settle(); };

// 16 the scout, afterwards
const LAST = { x: 8, z: 4, yaw: PI + .3 }, lastIdle = A.idle(13, { base: PW.shoulderArms, kinds: ['reseat', 'glance'], period: 1.4, carry: { R: 'rest', L: 'rest' } });
function last(t) { play(wren, LAST, lastIdle(t), t); faces(t); settle(); }

// A1-A4 the archer: Galen side-on on the lane, Haldor 18 m down it. One call (archerShot) gives the three shots, the
// scene's clock (the slow motion), the body's director and the impact; this film adds the establishing shot and Haldor.
const AZ = 19.5, G_MARK = { x: -30, z: AZ, yaw: archerYaw([-30, 0, AZ], [-12, 0, AZ]) }, H_MARK = { x: -30 + ARCHER.distance + .15, z: AZ, yaw: facing(-1, 0) };
const TM = archerShotTimes({ at: AT.draw, ...ARCHER }), S_HIT = TM.release + TM.flight; // (scene time: the film's clock up to the cut after the release)
const PHa = A.posesFor(haldor);
const G_LEGS = A.resolve(galen, G_MARK, { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] }); // an archer's stance: side-on, feet a shoulder's width apart on the line of fire
let tFilm = AT.draw, sceneNow = Infinity; // sceneNow: the scene's time while the archer's scene is directed (Infinity while archerShot solves his arms)
// before he raises the bow he is not a statue: the head and the chest live (check-film-acting: nothing moved for 28 frames of the establishing shot); gone as the raise begins
const galenLife = sc => { const k = 1 - smooth(TM.at - .45, TM.at - .1, sc); return k > 0 ? { headYaw: .1 * k * Math.sin(sc * 2.4 + 1), twist: .05 * k * Math.sin(sc * 1.9), spine: -.025 * k * Math.sin(sc * 3.1), lean: .02 * k * Math.sin(sc * 1.3) } : null; };
const poseGalen = q => { const { x, z, yaw, ...rest } = q, life = galenLife(sceneNow); if (life) for (const k of Object.keys(life)) rest[k] = (typeof rest[k] === 'number' ? rest[k] : 0) + life[k]; pose(galen, G_LEGS, tFilm, { ...G_LEGS.q, ...rest }); };
const haldorIdle = A.idle(61, { base: PHa.heroStand, kinds: ['chinUp', 'shiftFoot'], period: 1.5 });
const haldorAct = A.act(haldor, { base: haldorIdle, beats: [{ name: 'struck', at: S_HIT + 2 * F, wind: PHa.heroStand, hit: PHa.recoil, anticipation: 1, top: 0, strike: 2, hold: 9, settle: 10, then: A.addPose(PHa.hunch, { lean: .12 }), show: false }] });
function poseHaldor(sc, t) { const k = 1 - (1 - clamp((sc - S_HIT) / (9 * F))) ** 2; play(haldor, { ...H_MARK, x: H_MARK.x + .35 * k }, haldorAct(sc), t, { skid: sc > S_HIT && sc < S_HIT + 10 * F }); }
const trailA = createArrowTrail(scene);
poseHaldor(S_HIT - F, AT.hit); haldor.updateMatrixWorld(true); // he is read where he stands when he is struck
const SEQ = archerShot({ archer: galen, rig: galen.props.bowRig, pose: poseGalen, base: { x: G_MARK.x, z: G_MARK.z, yaw: G_MARK.yaw, twist: .3, headYaw: .9, headPitch: .04 }, target: haldor, aim: haldor.props.buckle, times: TM });
const arrowA = SEQ.arrow; scene.add(arrowA, SEQ.streak);
// the arrow stays in what it struck: its place in the chest's own frame, taken at the arrival
const STUCK = (() => { poseHaldor(S_HIT - F, AT.hit); haldor.updateMatrixWorld(true); const f = SEQ.flight.at(S_HIT), mid = f.pos.clone(), q = new T.Quaternion().setFromUnitVectors(v(0, 0, -1), f.dir);
  return { p: haldor.chest.worldToLocal(mid.clone()), q: haldor.chest.getWorldQuaternion(new T.Quaternion()).invert().multiply(q) }; })();
function archer(t) {
  tFilm = t; sceneNow = SEQ.clock(t); const sc = SEQ.directAt(t); // Galen, the bow, the string, the arrow and its streak; sc is the scene's time
  poseHaldor(sc, t); trailA.update(SEQ.flight, sc);
  if (sc >= S_HIT) { haldor.updateMatrixWorld(true); const u = sc - S_HIT, qv = u < .28 ? Math.sin(u * 58) * .06 * Math.exp(-u * 10) : 0; // it quivers for a quarter of a second
    arrowA.visible = true; arrowA.position.copy(haldor.chest.localToWorld(STUCK.p.clone())); arrowA.quaternion.copy(haldor.chest.getWorldQuaternion(new T.Quaternion()).multiply(STUCK.q)); arrowA.rotateX(qv); }
  settle();
}
D.expressions('galen', [[0, 'stern'], [TM.drawAt, 'fierce']]);
D.expressions('haldor', [[0, 'stern'], [TM.hit, 'strain']]);

// F: the fight act: the exchange at whatever time of its own the stretch of the film shows (FIGHT.sceneAt)
function fight(t) { FIGHT.direct(t); faces(t); settle(); }
// G-H: the attack act: its bodies and its effects at the scene's own time (ATTACK.clock: two slow motions, never caught up); the faces keep film time
function attack(t) { ATTACK.direct(t); faces(t); settle(); }
const bodies = { watch, muster, order, charge, duel, gang, flashA: t => order(t, flashOrderShift), flashB, flashC, flashD, last, archer, fight, attack };

// ------------------------------------------------------------------ the cameras: every one a call of the shot grammar
// (the order's raise is aimed across the lens that films it: solve the lens on the slouch, aim the pose, solve again)
const HERO_LENS = { side: 'frontLeft', x: .2, fov: 56 }, HERO_KEYS = [[2, 1.0], [6, 1.0], [10, 1.04], [12, 1.08], [14, 1.12], [20, 1.22], [26, 1.32], [32, 1.42], [38, 1.5]];
{ const c0 = frameFor((bodies.order(T_RAISE + 8 * F), bram), { ...shotKind('lowHero'), ...HERO_LENS, size: 1.2, weapon: 1 }); OP = orderParts(c0.pos.toArray()); }
const IMPACTS = [{ t: T_BLOW, weight: 3, at: [26.9, GY + 1.5, -8], dir: [.8, -.6, 0], by: 'wren', to: 'tobb' }, SEQ.impact];
const wrenRoute = routeOf(wren), holtRoute = routeOf(holt);
// (the close-up of a runner is framed on the runner: a key every 7 frames, even travel between them, from in front of her on her left, below her chin)
const closeOnRun = framedShot({ pose: t => bodies.charge(t), subject: wren, ease: false, keys: [0, 7, 14, 21, 28].map(n => ({ t: AT.travel + n * F, ...shotKind('closeUp'), height: 1.0, side: -28, x: -.1 })) });
const besideRun = travelCam(wrenRoute, { side: -1, dist: 7.6, height: .5, ground: GY, lookUp: 1.0, ahead: -1.5, gain: .5, fov: 40, from: AT.travel });
// (the mace's two-handed wind-up puts both arms over the face from most sides: the side is found by looking, on the flash's first frame and on the blow)
const B_SIDE = bestSide(holt, { size: 1.0, height: 'ground', fov: 40 }, { sides: [-28, 28, -55, 55, -72, 72, 0], poses: [() => bodies.flashB(AT.flashB + .001), () => bodies.flashB(hitAt('flashB'))] });
const cams = {
  // 1: a two-shot from under the chins; a push of 9% a second; the focus from her to him in 12 frames, done 5 frames before he moves
  // (round 02: a second key framed on him alone: the lens travels to the one the focus goes to and she leaves by the edge; the reference's
  //  sharp face goes from 28% to 38% of the height while the soft one slides out to a sliver 10% wide)
  watch: rackFocus(framedShot({ pose: bodies.watch, ease: false, subject: t => (t > AT.watch + 1 ? bram : [wren, bram]), keys: [{ t: AT.watch, ...shotKind('twoShot'), size: 1.3, side: -8, x: .05 }, { t: AT.watch + 2.6, ...shotKind('twoShot'), size: 1.4, side: -8, facing: Math.PI + .025, x: -.15 }] }), { from: wren, to: bram, at: AT.watch + .45, frames: 12, fstop: 1.2 }),
  // 2: the three in the middle of the line, whole, from the shin; a dolly of 0.65 m/s (11.6% of this frame's width a second), centred on the shot's middle
  line: truck(framedShot({ pose: bodies.muster, subject: [bram, wren, tobb], keys: [{ t: AT.line + 1.4, ...shotKind('lineUp') }] }), { from: AT.line + 1.4, across: .65 }),
  // 3: the company from above the heads, a crane that rises and keeps looking at the same faces
  crowd: truck(framedShot({ pose: bodies.muster, subject: [bram, ...LINE.filter(f => f !== bram), ...BACK], keys: [{ t: AT.crowd, ...shotKind('crowdHold'), size: .62, side: 6 }] }), { from: AT.crowd + 1.15, up: .45, along: .2, pan: 0 }),
  // 4: from his knee, the body over a frame high, a third of the sword and more inside the picture; a push and a small arc
  // (a key every 2 frames from the slouch through the raise, each framed on its own pose with half the sword inside: the lens tilts up WITH the sword.
  //  Two keys, one before and one after, left the sword out of the picture for 3 frames while the lens was between them)
  // (round 02: the WHOLE sword inside on the frames it is up (weapon: 1) and a size for each key: the lens goes in 1.4 times through the hold,
  //  as the reference's does (1.10 to 1.55 in 24 frames); a wider lens, close and low, so the blade over his head fits by perspective)
  hero: framedShot({ pose: bodies.order, subject: bram, ease: false, keys: HERO_KEYS.map(([n, size]) => ({ t: AT.hero + n * F, ...shotKind('lowHero'), ...HERO_LENS, size, weapon: n >= 12 ? 1 : .5 })) }),
  // 5: his men from the shin, tilted, the lens passing along them
  answer: truck(framedShot({ pose: bodies.order, subject: [guards[1], guards[2]], keys: [{ t: AT.answer + 14 * F, size: .7, height: 'shin', side: 'frontRight', tilt: 7, fov: 40, weapon: 1 }] }), { from: AT.answer + .4, across: .9 }),
  // 6: the cut is the first frame of the whip; the lens, between two lanes at the knee, lets the charge catch it up and pass
  // (round 02: the cut LANDS on a face, the sergeant's, his head over 60% of the picture, and the lens whips out from it in 11 frames)
  whip: whipIn(travelCam(wrenRoute, { side: -1, dist: 2.9, height: .45, ground: GY, lookUp: 1.1, ahead: 2.5, gain: -4.2, aim: .3, fov: 46, tilt: 4, from: AT.whip }), { at: AT.whip, frames: 11, hold: 1, from: () => frameFor(bram, { size: 2.6, height: 'chest', side: -32, tilt: 12, fov: 30, x: .05 }) }),
  // 7: her face for 16 frames, a whip of 5 out to the knee-high lens that travels beside them all
  travel: whipCam(closeOnRun, besideRun, AT.travel + 16 * F, 5 * F),
  // 8: ahead of the front rank on the ground; they close on the lens
  inside: travelCam(wrenRoute, { side: 1, dist: .7, height: .3, ground: GY, lookUp: 1.2, ahead: 7, gain: -1.6, aim: 1, fov: 40, tilt: -5, from: AT.inside }),
  // 9: he runs at a lens on the ground, 11 degrees over; it gives ground slower than he comes
  atLens: travelCam(holtRoute, { side: 1, dist: .5, height: .22, ground: GY, lookUp: 1.35, ahead: 9.4, gain: -4.3, aim: 1, fov: 34, tilt: 11, from: AT.atLens }),
  // 10: one shot through the blow, with the kick and the punch-in on the contact
  // (round 02: it starts on her face side, three-quarter front, is square to the attack at the top of the raise, and goes 70 degrees round
  //  her and over her head WITH the strike: the blade lands on the shield on screen)
  duel: impactCam(blowOrbit(() => ({ x: DUEL.wren.x, y: GY, z: DUEL.wren.z }), { at: T_BLOW, side: 'frontLeft', square: 76, orbit: [24, 14], swing: 70, into: [4, -1], near: 2.9, wide: 6.9, tight: 3.0, h: .8, low: .22, h1: 2.55, lookUp: 1.3, lookWide: 1.75, fov: 42, tilt: 12, drift: 10, from: AT.duel, target: () => ({ x: DUEL.tobb.x, y: GY, z: DUEL.tobb.z }) }), IMPACTS),
  // 11: a hard cut, ten sharp frames, then 15% tighter in two
  snap: snapZoom(pushIn(framedShot({ pose: bodies.gang, subject: [holt, guards[2], guards[3]], keys: [{ t: AT.snap, size: .6, height: 'knee', side: 'frontLeft', fov: 40, x: -.1 }] }), { from: AT.snap, rate: .05, arc: 4 }), { at: AT.snap + 10 * F, by: .15, frames: 2 }),
  // 12-15: the flashes, the subject on the other side of the frame each time
  // (two keys where the body travels: the wind-up and the hit; the lens goes with the action)
  // (round 02: four sizes as the reference's four are, a wide, a close-up, a medium, a close-up: 0.5, 2.1, 1.0, 1.8; each from the side its
  //  face is to on its first frame; the wide holds the whole raised sword. Ours in the order wide, medium, close-up, medium-close:
  //  0.5, 1.0, 2.1, 1.4: no two neighbours within 30% of each other)
  flashA: pushIn(framedShot({ pose: bodies.flashA, subject: bram, keys: [{ t: hitAt('flashA'), size: .5, height: 'shin', side: 'frontLeft', tilt: 8, fov: 44, x: -.2, whole: true }] }), { from: AT.flashA, rate: .3 }),
  // (B: a medium from the ground in front of him: his face is under the arms through the wind-up and over them at the blow; from the chest
  //  the gauntlets covered it. C: the close-up, on her face from the side away from the sword arm, the lens going with her head)
  flashB: pushIn(framedShot({ pose: bodies.flashB, subject: holt, keys: [{ t: AT.flashB + F, size: 1.0, height: 'ground', side: B_SIDE.side, tilt: -8, fov: 40, x: .12 }, { t: hitAt('flashB') + F, at: hitAt('flashB'), size: 1.0, height: 'ground', side: B_SIDE.side, tilt: -8, fov: 40, x: .12 }] }), { from: AT.flashB, rate: .3 }),
  flashC: pushIn(framedShot({ pose: bodies.flashC, subject: wren, keys: [{ t: AT.flashC + F, size: 2.1, height: 'chest', side: 'frontLeft', tilt: 6, fov: 32, x: .1 }, { t: hitAt('flashC'), at: hitAt('flashC') - F, size: 2.1, height: 'chest', side: 'frontLeft', tilt: 6, fov: 32, x: .1 }] }), { from: AT.flashC, rate: .3 }),
  flashD: pushIn(framedShot({ pose: bodies.flashD, subject: tobb, keys: [{ t: AT.flashD + F, size: 1.4, height: 'chest', side: 'frontRight', tilt: -7, fov: 34, x: .1 }] }), { from: AT.flashD, rate: .3 }),
  // A1-A4: the archer. An establishing shot over him to his mark; then the three shots archerShot returns
  aim: pushIn(truck(() => ({ pos: v(G_MARK.x - 4.2, GY + 1.85, AZ + 2.0), look: v(G_MARK.x + 8, GY + 1.25, AZ - .2), fov: 36, roll: 0 }), { from: AT.aim, across: .22 }), { from: AT.aim, rate: .06 }),
  draw: SEQ.cams.draw, loose: SEQ.cams.loose, hit: impactCam(SEQ.cams.hit, [SEQ.impact]),
  // 16: from the chest, 10 degrees over, 8% a second
  last: pushIn(framedShot({ pose: bodies.last, subject: wren, keys: [{ t: AT.last + .3, ...shotKind('closeUp'), side: 'frontLeft', x: .12 }] }), { from: AT.last, rate: .08 }),
};
const LOOKS = { watch: ['pinkDusk', [wren, bram]], line: ['goldenHour', [bram, wren, tobb]], crowd: ['goldenHour', LINE], hero: ['pinkDusk', bram], answer: ['pinkDusk', guards], whip: ['goldenHour', wren], travel: ['goldenHour', wren], inside: ['goldenHour', [wren, bram]], atLens: ['pinkDusk', holt],
  duel: ['overcastBattle', [wren, tobb]], snap: ['backlitFire', holt], flashA: ['pinkDusk', bram], flashB: ['backlitFire', holt], flashC: ['overcastBattle', wren], flashD: ['goldenHour', tobb], last: ['goldenHour', wren],
  aim: ['goldenHour', [galen, haldor]], draw: ['goldenHour', galen], loose: ['goldenHour', galen], hit: ['goldenHour', haldor] };
// what the camera check holds each shot to (CAMERA_SHOTS.md section 16): its kind, and the figure whose box, head and weapon must be in the picture
const PLAN_OF = {
  // (round 02: soft: the one the focus leaves; weaponAt: the frames the shot is about the weapon; whipOn: a whip that lands on a face;
  //  contact / over: the blow's rules; a 'free' shot states its own size and lens)
  watch: { kind: 'twoShot', subject: bram, soft: wren }, line: { kind: 'lineUp', subject: bram }, crowd: { kind: 'crowdHold', subject: bram }, hero: { kind: 'lowHero', subject: bram, weaponAt: [T_RAISE, T_RAISE + 12 * F] },
  answer: { kind: 'free', subject: guards[1], weapon: true, size: [.4, .9], lens: [0, .35] }, whip: { kind: 'free', subject: bram, whip: true, whipOn: true, lets: ['face-out', 'head-hidden', 'crown'] /* (after the whip he is one of eight runners passing the lens) */ }, travel: { kind: 'travel', subject: wren }, inside: { kind: 'free', subject: wren, size: [.35, .8], lens: [0, .35] },
  atLens: { kind: 'runAtLens', subject: holt }, duel: { kind: 'blow', subject: wren, wholeAt: [T_BLOW - 8 * F, T_BLOW - 4 * F], contact: T_BLOW, over: true, lets: ['head-hidden'] /* (in the wide her two raised arms cross her head for 9 frames, from any side: those frames are about the blade) */ }, snap: { kind: 'free', subject: holt, size: [.45, .9], lens: [0, .4] },
  flashA: { kind: 'flash', subject: bram, weaponAt: [hitAt('flashA'), hitAt('flashA') + 2 * F] }, flashB: { kind: 'flash', subject: holt, lets: ['first-frame'] /* (the two-handed wind-up has both gauntlets over the face from every front side: bestSide finds 0.4 of the head at most. The flash opens on the fists against the sky and the face comes out from under them on the 3rd frame) */ }, flashC: { kind: 'flash', subject: wren }, flashD: { kind: 'flash', subject: tobb }, last: { kind: 'closeUp', subject: wren },
  aim: { kind: 'free', subject: galen, back: true, size: [.5, 1.8] }, draw: SEQ.plan.draw, loose: SEQ.plan.loose, hit: SEQ.plan.hit,
};
// the shutter each whip asks for where a renderer draws one sample a frame (Theater Mode's Cinema preset: cineShots.js smearOf)
const SMEAR = { whip: smearOf(cams.whip), travel: smearOf(cams.travel), duel: smearOf(cams.duel), snap: smearOf(cams.snap), draw: SEQ.shots[0].smear, loose: SEQ.shots[1].smear };
let list = CUT.map(s => ({ at: s.at, scene: s.scene, name: s.name, id: s.id, cam: cams[s.id], look: LOOKS[s.id][0], subject: LOOKS[s.id][1], ...(SMEAR[s.id] ? { smear: SMEAR[s.id] } : {}) }));
let plan = Object.fromEntries(CUT.map(s => [s.name, PLAN_OF[s.id]]));
// the fight act's shots after them, each with its own lens, look, subject and plan (cameraShotsFight.js)
list.push(...FIGHT.shots); Object.assign(plan, FIGHT.plan);
// ... and the attack act's (cameraShotsAttack.js): each carries its own lens, and declares the effects that light it to its look (lookMore.sources)
list.push(...ATTACK.shots); Object.assign(plan, ATTACK.plan);
if (PLAIN) {
  // the control: one shot per staging, from the height of the eye, level, locked where it stood on the shot's first frame
  const merged = []; for (const s of CUT) { const m = merged.at(-1); if (m && m.scene === s.scene) m.ids.push(s.id); else merged.push({ at: s.at, scene: s.scene, ids: [s.id], name: `plain: ${s.scene}` }); }
  list = merged.map(m => { const who = PLAN_OF[m.ids[0]].subject || wren, c = frameFor((bodies[m.scene](m.at + .01), who), { size: .5, height: 'eye', side: 'front', fov: 40 }); return { at: m.at, scene: m.scene, name: m.name, cam: () => ({ pos: c.pos.clone(), look: c.look.clone(), fov: c.fov }), look: LOOKS[m.ids[0]][0], subject: LOOKS[m.ids[0]][1], who }; });
  { const at = AT.fight, c = frameFor((bodies.fight(at + .01), wren), { size: .5, height: 'eye', side: 'front', fov: 40 }); list.push({ at, scene: 'fight', name: 'plain: fight', cam: () => ({ pos: c.pos.clone(), look: c.look.clone(), fov: c.fov }), look: 'natural', subject: [wren, tobb], who: wren }); }
  for (const sh of ATTACK.shots.filter(q => ['staff', 'strike', 'throw', 'follow'].includes(q.id))) { const who = [sh.subject].flat()[0], c = frameFor((bodies.attack(sh.at + .01), who), { size: .5, height: 'eye', side: 'front', fov: 40 }); list.push({ at: sh.at, scene: 'attack', name: `plain: attack (${sh.id})`, cam: () => ({ pos: c.pos.clone(), look: c.look.clone(), fov: c.fov }), look: 'natural', subject: sh.subject, lookMore: sh.lookMore, who }); }
  plan = Object.fromEntries(list.map(s => [s.name, { kind: 'free', subject: s.who, weapon: true }]));
}
const shots = rig.shots(list.map(({ look, subject, id, who, lookMore, ...s }) => ({ ...s, look: { name: look, subject, ...(lookMore ?? {}) } })));
const directors = bodies;
for (const e of [{ t: T_BLOW + F, kind: 'skid', at: [DUEL.tobb.x + .1, GY, DUEL.tobb.z], dir: [1, 0], strength: .9, n: 10, low: .3, back: .3, size: .5 }]) dust.burst(e, e.n);
// (the attack act's landings: the men a blast throws, on the film's clock)
const dustX = A.createDust(scene, { color: 0x5e4a30, size: 1.25 });   // (the sword-fight test's: the ground's own brown, clods of 5-15 cm)
for (const e of ATTACK.events) dustX.burst({ ...e, t: ATTACK.clock.film(e.t) }, e.kind === 'land' ? 10 : 6);
function reset(t, shot) { dust.update(t); dustX.update(t); arrowA.visible = false; SEQ.streak.visible = false; trailA.update(null); if (shot?.scene !== 'fight') FIGHT.away(); if (shot?.scene !== 'attack') ATTACK.away(); } // (outside the fight act his dropped sword is back in his hand; outside the attack act everything is, and no effect is drawn)

// ------------------------------------------------------------------ sound: wind, a pulse on the cuts, steel on the blow
async function soundtrack() {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * story.duration), SR);
  const E = createEpicSound(ctx, { seed: 31 });
  E.wind(0, story.duration, { gain: .04 });
  E.strings(0, AT.hero, ['D3', 'A3', 'F4'], { gain: .03 });
  E.strings(AT.hero, AT.whip - AT.hero, ['Bb2', 'F3', 'D4'], { gain: .034 });
  E.strings(AT.whip, AT.duel - AT.whip, ['C3', 'G3', 'Eb4'], { gain: .036, trem: .2 });
  E.strings(AT.duel, AT.end - AT.duel, ['D3', 'A3', 'D4'], { gain: .034 });
  E.swish(T_RAISE - .12, { gain: .16, len: .16 }); E.mail(T_RAISE, { gain: .1 });
  ANSWER.forEach((f, i) => E.grunt(AT.answer + f * F, { gain: .07, pitch: .9 + i * .08, vowel: 'a', len: .3, p: -.3 + i * .2 }));
  E.swish(AT.whip, { gain: .2, len: .3, pitch: .8 });
  for (let t = AT.whip; t < AT.duel; t += .178) E.steps(t, t + .001, { rate: 1000, gain: .14 });
  E.swish(AT.travel + 16 * F, { gain: .16, len: .16, pitch: 1.2 });
  E.swish(T_BLOW - .1, { gain: .24, len: .16, pitch: .8 }); E.shieldHit(T_BLOW, { gain: .55, breaks: false }); E.swordClash(T_BLOW, { gain: .3, heavy: 1.3 }); E.warDrum(T_BLOW, { gain: .4, pitch: .8 });
  E.warDrum(AT.snap + 10 * F, { gain: .3, pitch: .7 });
  for (const id of ['flashA', 'flashB', 'flashC', 'flashD']) { E.warDrum(AT[id], { gain: .34, pitch: .9 }); E.swish(hitAt(id) - .08, { gain: .16, len: .12 }); }
  E.shieldHit(hitAt('flashB'), { gain: .3, breaks: false });
  // the archer: the creak of the draw, the release at its full-speed frame, a long low breath of air through the slow motion (the same
  // event 15 times as long: never the full-speed effect again), the arrival where the film's clock puts it (SEQ.times.hit)
  E.warDrum(AT.aim, { gain: .3, pitch: .8 }); E.bowCreak(TM.drawAt, { len: .5, gain: .2 }); E.bowRelease(TM.release, { gain: .3 });
  E.warDrum(TM.cut, { gain: .34, pitch: .6 }); E.swish(TM.cut, { gain: .12, len: TM.slowEnd - TM.cut, pitch: .3 }); E.swish(TM.slowEnd, { gain: .16, len: TM.hit - TM.slowEnd, pitch: .7 });
  E.arrowHit(TM.hit, 'armor', { gain: .5 }); E.warDrum(TM.hit, { gain: .4, pitch: .7 }); E.grunt(TM.hit + .08, { gain: .16, pitch: .8, vowel: 'o', len: .3 }); E.mail(TM.hit + .05, { gain: .1 });
  // the fight act: each stretch replays the exchange; steel on steel, steel on the board, the blow that decides (in its slow motion a long low air)
  E.strings(AT.fight, AT.finish - AT.fight, ['C3', 'G3', 'Eb4'], { gain: .034, trem: .2 });
  const clash = (t, k = 1) => { E.swish(t - .09, { gain: .16 * k, len: .12, pitch: 1.1 }); E.swordClash(t, { gain: .26 * k }); }, onBoard = (t, k = 1) => { E.swish(t - .09, { gain: .16 * k, len: .12, pitch: .95 }); E.shieldHit(t, { gain: .34 * k, breaks: false }); };
  for (const b of [FT.battle, FT.fight]) { clash(b[0]); clash(b[1]); onBoard(b[2]); }
  E.swish(FT.battle[3] - .1, { gain: .22, len: .14, pitch: .85 }); E.bodyFall(FT.battle[3] + 13 * F, { gain: .5 }); E.mail(FT.battle[3] + 13 * F, { gain: .12, len: .3 });
  E.swish(FT.fight[3] - .1, { gain: .2, len: .14, pitch: .85 }); E.swish(FT.fight[3] + .03, { gain: .14, len: .5, pitch: .3 }); E.warDrum(FT.fight[3], { gain: .34, pitch: .6 }); E.bodyFall(FT.AT.board1 - 12 * F, { gain: .5 }); // (the slow motion: the same air, long and low)
  FT.board.forEach(t => onBoard(t, .9)); E.swish(FT.whip.from, { gain: .18, len: .2, pitch: .8 }); clash(FT.whip.blow);
  for (const id of ['two1', 'battle1', 'fight1', 'board1', 'whip1']) E.warDrum(FT.AT[id], { gain: .26, pitch: .85 });
  // the attack act: the staff's burst, thunder on the stroke (the film's clock: its slow motion stretches what comes after), the fire's flight, its burst, a long low air through the slow motion, the landing
  E.strings(AT.attack, AT.close - AT.attack, ['D3', 'A3', 'F4'], { gain: .034, trem: .2 });
  E.swish(XT.TW, { gain: .14, len: .7, pitch: .7 }); E.timpani(XT.BURST, 'D2', { gain: .3 }); E.riser(XT.AT.strike, XT.FS - XT.AT.strike, { gain: .1 });
  E.boom(XT.FS, { gain: .55 }); E.explosionBass(XT.FS, { gain: .6, len: .9 }); E.timpani(XT.FS + .05, 'A1', { gain: .3 }); E.bodyFall(XT.FS + .9, { gain: .4 }); E.bodyFall(XT.FS + 1.05, { gain: .3, p: .3 });
  E.swish(XT.TR - .05, { gain: .18, len: .25 }); E.fire(XT.TR, XT.TF - XT.TR, { gain: .12 });
  E.explosionBass(XT.TF, { gain: .75, len: .6 }); E.boom(XT.TF, { gain: .45 }); E.swish(XT.AT.slow, { gain: .12, len: XT.AT.land - XT.AT.slow, pitch: .3 }); E.fire(XT.AT.land, AT.close - XT.AT.land, { gain: .14 });
  E.bodyFall(XT.LAND_F, { gain: .5 }); E.mail(XT.LAND_F + .02, { gain: .12, len: .3 }); E.grunt(XT.LAND_F + .1, { gain: .14, pitch: .8, vowel: 'o', len: .3 });
  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

// Theater Mode: every figure is drawn in a few calls (cineCompact.js). ?compact=0 draws the figures' own pieces; the checks' pages do too.
const compacted = compactCast(cast, { rig });
// (the attack act's acting faces: their own pieces, which are not compacted, cast no shadow: the head they sit on casts it. The magic-vfx film's measure: a figure stays under 60 draws)
for (const a of [...archers, shields[0]]) for (const l of a.userData.compact?.left ?? []) { let o = l.mesh; while (o && o !== a.head) o = o.parent; if (o && l.mesh.isMesh) l.mesh.castShadow = false; }
await D.mount({ shots, directors, reset, light: () => {}, grade: () => 'none', soundtrack, wavBase64, watch: [] });

// ------------------------------------------------------------------ for the checks and the critic
window.pilot.cast = cast;
window.pilot.crowd = () => []; window.pilot.THREE = T; window.pilot.debug = { stage, cast }; window.pilot.compact = Object.assign(compactPilot(), { cast: compacted });
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration }));
window.pilot.faceScript = script;
// film/scripts/check-film-camera.mjs: the blows (hit-stop, shake, punch-in) ...
// (the fight act gives the check its "before" stretch only: the battle pace with a stop on every contact, which the check's battle rules are.
//  Its fight-pace stretch has no stop on steel and shots under 1.5 s ON PURPOSE (fightTier, FIGHT_PACE): the check does not know those rules yet)
window.pilot.impacts = () => [...IMPACTS, ...FIGHT.impacts.filter(i => i.before)].map(i => ({ ...i }));
window.pilot.combat = () => [FIGHT.combat[0], { name: 'the blow', from: AT.duel, to: AT.snap, holds: [] }, { name: 'the arrow', from: AT.aim, to: AT.last, holds: [CUT.find(c => c.id === 'loose').name] }];
// ... and the shot grammar: every frame of every shot, the lens read from the camera as drawn
window.pilot.checkCamera = (o = {}) => auditCamera({ render: t => window.pilot.renderFrame(t), camera: stage.camera, shots: window.pilot.shotList(), plan, cast, fps: FPS, arrows: PLAIN ? [] : SEQ.arrows, ...o });
/** One frame's numbers for a figure, for the delivery's tables: pilot.measureShot('wren', 12.3). */
window.pilot.measureShot = (name, t) => { window.pilot.renderFrame(t); const c = poseOf(stage.camera), m = inPicture(c, cast.find(a => a.name === name)); return { ...m, tilt: +(c.roll * 180 / PI).toFixed(1), lensY: +(c.pos.y - GY).toFixed(2) }; };
window.pilot.times = { T_RAISE, T_BLOW, ...AT, archer: TM, fight: FT, attack: XT };
window.pilot.fight = FIGHT; // the fight act: its stands, blows and report(), for the delivery's tables
window.pilot.attack = ATTACK; // the attack act (round 04): its clock, its men, focus(t) (who a viewer can read on a frame) and report()
/** The attack act's figures a viewer can read on each of its frames (CAMERA_SHOTS.md section 21: at most five): for each shot, the frame with the most. */
window.pilot.checkFocus = () => ATTACK.shots.map((sh, i) => { let most = { n: -1 }; const end = ATTACK.shots[i + 1]?.at ?? XT.end;
  for (let t = sh.at; t < end - 1e-6; t += F) { if (XT.flash.some(([a, b]) => t >= a - 1e-6 && t < b - 1e-6)) continue; window.pilot.renderFrame(t); const r = ATTACK.focus(t); if (r.length > most.n) most = { shot: sh.name, t: +t.toFixed(3), n: r.length, who: r.map(q => q.name) }; }
  return most; });
window.pilot.flashBSide = B_SIDE;
window.pilot.archer = SEQ; // the archer's sequence, for the delivery's tables (its clock, flight, framings)
window.pilot.lookProbe = createLookProbe({ stage, rig, cast, render: t => window.pilot.renderFrame(t) }); // check-film-look.mjs: the measured look of the frame just drawn (it draws nothing itself)
window.pilot.fps = FPS; // check-film-camera.mjs counts a hit-stop's frames at the film's own rate

// ------------------------------------------------------------------ nothing through anything solid (check-film-solids.mjs)
const PASS = new Set([0, B.POPPY, B.DANDELION, B.SHORT_GRASS, B.TALL_GRASS].filter(x => x !== undefined));
const solidAt = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return !!id && !PASS.has(id); };
const shownIn = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
window.pilot.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 12, times } = {}) => {
  const found = [], P = new T.Vector3(), Q = new T.Vector3(), shield = tobb.props.shield;
  const note = (what, through, t) => { const f = found.findLast(o => o.what === what && o.through === through); if (f && t - f.to < .3) f.to = t; else found.push({ what, through, from: t, to: t }); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (const t of ts) {
    window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    if (solidAt(stage.camera.position.x, stage.camera.position.y, stage.camera.position.z)) note('the camera', 'a block', t);
    for (const a of cast) {
      if (!shownIn(a)) continue;
      const pts = [['hips', a.hips.getWorldPosition(P.clone())], ['chest', a.chest.getWorldPosition(P.clone())], ['head', a.head.getWorldPosition(P.clone()).add(Q.set(0, .3, 0))],
        ['left hand', a.handL.getWorldPosition(P.clone())], ['right hand', a.handR.getWorldPosition(P.clone())],
        ['left foot', A.soleOf(a, 'L').add(Q.set(0, .06, 0))], ['right foot', A.soleOf(a, 'R').add(Q.set(0, .06, 0))]];
      if (a.props.tip) for (const k of [.45, .75, .97]) pts.push([`weapon (${Math.round(k * 100)}% along)`, a.props.weapon.localToWorld(P.set(0, a.props.tip.position.y * k, 0).clone())]);
      for (const [name, p] of pts) if (solidAt(p.x, p.y, p.z)) note(`${a.name}'s ${name}`, `a block at ${[p.x, p.y, p.z].map(Math.floor)}`, t);
      if (a !== tobb && a.props.tip && shownIn(tobb)) for (const k of [.3, .5, .7, .85, .97]) {
        const p = shield.worldToLocal(a.props.weapon.localToWorld(P.set(0, a.props.tip.position.y * k, 0).clone()));
        if (Math.abs(p.x) < .31 && Math.abs(p.z) < .47 && p.y > -.125 + .05 && p.y < .5) { note(`${a.name}'s blade`, 'the shield', t); break; }
      }
    }
    await new Promise(r => setTimeout(r, 0));
  }
  return found;
};
