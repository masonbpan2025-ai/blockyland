// Skill test: the archery skill (film/guides/ARCHERY.md). A piglin shoots three crossbow bolts at an iron golem; the
// golem is hit, steps back, and falls at the third. Story and timings: archeryPiglinStory.js.
//
// The cast is the game's own mobs (film/README.md: reuse the game's assets): MobManager.spawnMob('piglin', { weapon:
// 'crossbow' }) and spawnMob('iron_golem') build the models the player meets, with their textures. For acting they are
// re-hung on pivots:
//   - every limb turns at its shoulder or hip (the game turns them about their middles);
//   - the piglin's arms get an elbow (the game's arm, cut in two along its own texture) so the trigger hand can come
//     to the cheek, and both hands are solved onto the crossbow's grips (two-bone IK);
//   - the golem gets vanilla's waist piece (the 9x5x6 box of its texture) and its arms sit a little closer, so the
//     body is in one piece for the bodies check;
//   - the game's two-box crossbow is replaced by a made one (stock, steel prod that flexes, string in two halves to
//     the nut or the hand, stirrup, trigger, bolt with an iron head and white fletching).
// The shot follows ARCHERY.md for a crossbow: shouldered, the stock under the cheek, held in both hands, aimed along it,
// a trigger squeeze with a kick up; no draw on screen, the reload is a long beat (cock the string to the nut, fetch a
// bolt from the hip, lay it in the groove). Impact = release + flight (the bolt at ~70 m/s); every bolt is declared
// to the story check (window.pilot.checkArchery).
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { MobManager, createBoxWithUV } from '../../mobs.js';
import { ARCHERY_PIGLIN_STORY as story } from './archeryPiglinStory.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from '../claudeStage.js';
import { clamp, ease, lerp } from '../claudeActors.js';
import { createDirector, v } from '../claudeDirector.js';
import { hitStop, impactCam } from '../cineCamera.js';
import { route } from '../cineGait.js';
import { createBake } from '../cineBake.js';
import { createBoltStreaks, attachStuckArrow } from '../cineBattleFx.js';
import { archeryChecker, claimChecker, stillness } from '../cineStory.js';
import { createEpicSound } from '../epicSound.js';

const EAST = -Math.PI / 2, WEST = Math.PI / 2;
const smooth = (a, b, x) => ease(clamp((x - a) / (b - a)));

// ------------------------------------------------------------------ set
// A meadow at y = 3. West: a ruined nether portal the piglin came through. East: the edge of a village (a fence, hay,
// a cottage) the golem guards. The lane between them (z -3..3, x -2..22) is open grass.
const GY = 3;
const stage = await createStage({ seed: 731, chunks: 2, cine: true });
const { scene, put, fill } = stage;
for (let x = -32; x < 48; x++) for (let z = -32; z < 48; z++) {
  for (let y = 0; y <= 2; y++) put(x, y, z, y === 2 ? B.GRASS : B.DIRT);
  const lane = Math.abs(z) < 4 && x > -3 && x < 23;
  if (!lane && rand(x, z, 1) < .05) put(x, 3, z, rand(x, z, 2) < .5 ? B.POPPY : B.DANDELION);
}
// the ruined portal (west, behind the piglin): a broken obsidian frame, crying obsidian, netherrack spread on the grass
for (let y = 3; y <= 7; y++) { put(-4, y, -5, B.OBSIDIAN); if (y <= 5) put(-4, y, -1, y === 4 ? B.OBSIDIAN : B.OBSIDIAN); }
put(-4, 8, -5, B.OBSIDIAN); put(-4, 8, -4, B.OBSIDIAN);
for (let x = -7; x <= -2; x++) for (let z = -7; z <= 1; z++) if (rand(x, z, 4) < .55 && Math.hypot(x + 4, z + 3) < 4.2) put(x, 2, z, B.NETHERRACK);
put(-6, 2, -4, B.MAGMA_BLOCK); put(-3, 3, -6, B.NETHERRACK); put(-5, 3, -1, B.OBSIDIAN);
// the village edge (east, behind the golem)
for (let z = -9; z <= 9; z++) if (Math.abs(z) > 1) put(25, 3, z, B.OAK_FENCE);
for (const [x, z] of [[23, -4], [23, -5], [22, -5]]) put(x, 3, z, B.HAY_BLOCK); put(23, 4, -5, B.HAY_BLOCK);
fill(28, 3, 3, 32, 3, 8, B.COBBLESTONE); fill(28, 4, 3, 32, 6, 8, B.OAK_PLANKS); fill(29, 4, 4, 31, 6, 7, B.AIR);
for (const [x, z] of [[28, 3], [32, 3], [28, 8], [32, 8]]) fill(x, 4, z, x, 6, z, B.OAK_LOG);
fill(28, 7, 3, 32, 7, 8, B.OAK_PLANKS); fill(29, 8, 4, 31, 8, 7, B.OAK_PLANKS); put(30, 4, 3, B.AIR); put(30, 5, 3, B.AIR);
for (let x = 19; x <= 31; x++) put(x, 2, x < 27 ? 0 : 1, B.DIRT_PATH);
const tree = (x, z) => {
  const top = 7 + Math.floor(rand(x, z, 9) * 2);
  for (let y = 3; y <= top; y++) put(x, y, z, B.OAK_LOG);
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = -2; dy <= 1; dy++) if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy) * 1.5 <= 3.2 && (dx || dz || dy > 0) && rand(x + dx, z + dz, dy + 5) > .08) put(x + dx, top + dy, z + dz, B.OAK_LEAVES);
};
for (const [x, z] of [[-10, 9], [6, -11], [14, 12], [20, -12], [-12, -10], [34, -6], [10, 16], [-2, 14], [27, 14], [38, 2]]) tree(x, z);
meshWorld(stage, { surfaces: { pbr: true } });
const groundAt = () => GY;
Object.assign(stage, addSkyAndHorizon(stage, [[0, -170, 0, 1, 16, 0x8aa0a2, 1], [170, 0, 1, 0, 14, 0x8fa39a, 3], [-170, 0, 1, 0, 14, 0x8fa39a, 7], [0, 175, 0, -1, 16, 0x9fae98, 5]]), { groundAt });

// ------------------------------------------------------------------ the game's mobs
const mobs = new MobManager(scene, stage.world, new Proxy({}, { get: () => () => {} }), { spawnDroppedItem() {}, spawnXpOrbs() {}, spawnDeathParticles() {}, spawnBlockBreakParticles() {} });
mobs.game = { player: { position: new T.Vector3(0, -50, 0) }, difficulty: 'normal', weather: { weatherType: 'clear' }, mechanisms: { isFeatureEnabled: () => false } };
const spawn = (type, opts) => { const r = Math.random; Math.random = () => .99; try { return mobs.spawnMob(type, 0, -50, 0, opts); } finally { Math.random = r; } }; // .99: no random golden armour
const pMob = spawn('piglin', { weapon: 'crossbow' }), gMob = spawn('iron_golem');

const DOWN = new T.Vector3(0, -1, 0);
/** Move a game mesh (built facing +z, about its centre) into a figure's frame (facing -z) at `at`, hung from a pivot. */
function rehang(mesh, parent, at, offset = [0, 0, 0]) {
  const pivot = new T.Group(); pivot.position.set(...at); parent.add(pivot);
  mesh.removeFromParent(); mesh.position.set(...offset); mesh.rotation.set(0, Math.PI, 0); pivot.add(mesh);
  mesh.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return pivot;
}
function figure(name, height, legLen) {
  const fig = new T.Group(); fig.name = name; fig.props = {}; fig.height = height; fig.legLen = legLen; fig.baseScale = 1;
  fig.face = { set() {} };
  // the director's act() poses through here: place and turn the figure, keep its gait for the motion check
  fig.poseFn = (f, q) => { f.userData.gait = q; f.position.set(q.x ?? 0, q.y ?? GY, q.z ?? 0); f.rotation.set(0, q.yaw ?? 0, 0); };
  return fig;
}

// --- the piglin: head, tunic and legs as the game builds them; arms with an elbow, on the game's texture
const piglin = figure('piglin', 1.95, .75);
const pUpper = new T.Group(); pUpper.position.set(0, .75, 0); piglin.add(pUpper); // turns at the hips
const pHead = rehang(pMob.head, pUpper, [0, .56, 0], [0, .29, 0]); piglin.head = pHead;                 // neck at 1.31
rehang(pMob.mesh.children.find(o => o.isMesh && Math.abs(o.position.y - .95) < .01 && o !== pMob.leftArm && o !== pMob.rightArm), pUpper, [0, .2, 0]);
const pLegL = rehang(pMob.leftLeg, piglin, [-.13, .755, 0], [0, -.375, 0]), pLegR = rehang(pMob.rightLeg, piglin, [.13, .755, 0], [0, -.375, 0]);
const skinMat = pMob.leftArm.material;
function armWithElbow(side, u, vv) {
  const sh = new T.Group(); sh.position.set(side * .36, .575, 0); pUpper.add(sh); // shoulder at 1.325
  const up = new T.Mesh(createBoxWithUV(.2, .4, .2, u, vv, 64, 64, 4, 6, 4), skinMat); up.position.y = -.18; up.rotation.y = Math.PI; sh.add(up);
  const el = new T.Group(); el.position.y = -.375; sh.add(el);
  const lo = new T.Mesh(createBoxWithUV(.2, .4, .2, u, vv + 6, 64, 64, 4, 6, 4), skinMat); lo.position.y = -.19; lo.rotation.y = Math.PI; el.add(lo);
  const hand = new T.Object3D(); hand.position.y = -.36; el.add(hand);
  for (const m of [up, lo]) m.castShadow = m.receiveShadow = true;
  return { sh, el, hand, a: .375, b: .36 };
}
pMob.leftArm.removeFromParent(); pMob.rightArm.removeFromParent(); // their game crossbow boxes go with them
const armR = armWithElbow(1, 40, 16), armL = armWithElbow(-1, 32, 48);
piglin.props.handR = armR.hand; piglin.props.handL = armL.hand;
// the anchor: the right cheek, under the eye beside the snout (the head's centre is 0.3 m inside a piglin's big head)
const cheek = new T.Object3D(); cheek.position.set(.2, .11, -.3); pHead.add(cheek); piglin.props.cheek = cheek;
const pouch = new T.Mesh(new T.BoxGeometry(.14, .16, .1), new T.MeshStandardMaterial({ color: 0x5b3b22, roughness: .8 }));
pouch.position.set(.29, .02, .08); pUpper.add(pouch); pouch.castShadow = true; // bolt pouch on the right hip
for (let i = 0; i < 3; i++) { const f = new T.Mesh(new T.BoxGeometry(.012, .07, .012), new T.MeshStandardMaterial({ color: 0xe8e2d0 })); f.position.set(-.03 + i * .03, .1, 0); pouch.add(f); }

// --- the crossbow (local: origin at the butt, +z toward the muzzle, +y up)
const wood = new T.MeshStandardMaterial({ color: 0x4e3320, roughness: .62 }), woodL = new T.MeshStandardMaterial({ color: 0x7a5434, roughness: .55 });
const steel = new T.MeshStandardMaterial({ color: 0xb9c0c8, metalness: .85, roughness: .3 }), dark = new T.MeshStandardMaterial({ color: 0x3c3f44, metalness: .7, roughness: .45 });
const cord = new T.MeshStandardMaterial({ color: 0xe6dcc0, roughness: .9 });
const bx = (parent, size, at, mat, rot) => { const m = new T.Mesh(new T.BoxGeometry(...size), mat); m.position.set(...at); if (rot) m.rotation.set(...rot); m.castShadow = true; parent.add(m); return m; };
const xbow = new T.Group(); pUpper.add(xbow); piglin.props.crossbow = xbow;
bx(xbow, [.07, .085, .6], [0, 0, .3], wood);
bx(xbow, [.085, .15, .17], [0, -.035, .085], woodL);              // the butt
bx(xbow, [.05, .13, .06], [0, -.1, .17], wood, [-.35, 0, 0]);      // the pistol grip
bx(xbow, [.016, .06, .022], [0, -.07, .25], dark);                 // the trigger
bx(xbow, [.074, .02, .5], [0, .045, .4], dark);                    // the groove's iron strap
bx(xbow, [.06, .035, .05], [0, .06, .22], steel);                  // the nut
for (const s of [-1, 1]) bx(xbow, [.014, .014, .13], [s * .05, -.02, .66], dark);
bx(xbow, [.114, .014, .014], [0, -.02, .725], dark);               // the stirrup
bx(xbow, [.09, .07, .07], [0, .01, .52], steel);                   // the prod's housing
const LIMB = .31, PROD_Z = .52;
const limbs = [-1, 1].map(s => { const g = new T.Group(); g.position.set(0, .02, PROD_Z); xbow.add(g); bx(g, [LIMB, .035, .04], [s * LIMB / 2, 0, 0], steel); bx(g, [.03, .05, .05], [s * LIMB, 0, 0], dark); return { g, s }; });
const stringGeo = new T.BoxGeometry(.012, .012, 1); stringGeo.translate(0, 0, .5);
const strings = [0, 1].map(() => { const m = new T.Mesh(stringGeo, cord); xbow.add(m); return m; });
const NUT = new T.Vector3(0, .06, .22), GRIP_R = new T.Vector3(0, -.08, .1), GRIP_L = new T.Vector3(0, -.05, .27), SEAT = new T.Vector3(0, .07, .47);

/** A bolt (local origin at its middle, +z toward the head): ash shaft, iron head, white fletching. */
function makeBolt() {
  const g = new T.Group();
  bx(g, [.022, .022, .44], [0, 0, -.02], new T.MeshStandardMaterial({ color: 0x8a6440, roughness: .7 }));
  bx(g, [.05, .03, .07], [0, 0, .22], steel); bx(g, [.024, .02, .05], [0, 0, .27], steel);
  const vane = new T.MeshStandardMaterial({ color: 0xf2eee2, roughness: .9 });
  bx(g, [.006, .06, .12], [0, 0, -.18], vane); bx(g, [.06, .006, .12], [0, 0, -.18], vane);
  return g;
}
const BOLT_TIP = .295, BITE = .12; // the tip, from the bolt's middle; how deep it goes into the iron
const loaded = makeBolt(); loaded.position.copy(SEAT); xbow.add(loaded);
const inHand = makeBolt(); inHand.position.set(0, -.02, -.05); inHand.rotation.set(-.4, 0, 0); armR.hand.add(inHand);

// --- the iron golem: the game's model, hung on shoulders, hips, waist and neck; it falls about its heels
const golem = figure('golem', 2.7, 1.0);
const gFall = new T.Group(); gFall.position.set(0, 0, .2); golem.add(gFall);
const gRoot = new T.Group(); gRoot.position.set(0, 0, -.2); gFall.add(gRoot);
const gUpper = new T.Group(); gUpper.position.set(0, 1.1, 0); gRoot.add(gUpper);
const gMat = gMob.mat; gMat.transparent = false; gMat.alphaTest = .1; gMat.needsUpdate = true;
const gTorsoPivot = rehang(gMob.mesh.children.find(o => o.isMesh && Math.abs(o.position.y - 1.6) < .01), gUpper, [0, .5, 0]);
const gTorso = gTorsoPivot.children[0]; golem.props.torso = gTorso;
const waist = new T.Mesh(createBoxWithUV(.56, .31, .375, 0, 70, 128, 128, 9, 5, 6), gMat); waist.position.set(0, -.04, 0); waist.rotation.y = Math.PI; waist.castShadow = true; gUpper.add(waist);
const gHead = rehang(gMob.head, gUpper, [0, .9, 0], [0, .3, 0]); golem.head = gHead;
const gArmL = rehang(gMob.leftArm, gUpper, [-.9, 1.05, 0], [0, -.7, 0]), gArmR = rehang(gMob.rightArm, gUpper, [.9, 1.05, 0], [0, -.7, 0]);
const gLegL = rehang(gMob.leftLeg, gRoot, [-.4, 1.0, 0], [0, -.5, 0]), gLegR = rehang(gMob.rightLeg, gRoot, [.4, 1.0, 0], [0, -.5, 0]);
pMob.mesh.removeFromParent(); gMob.mesh.removeFromParent();
const cast = [piglin, golem];

const D = await createDirector({ story, stage, cast, audioDir: null });
const { act } = D;

// ------------------------------------------------------------------ the three shots
// release: the trigger; flight: the bolt's time in the air (about 16 m at ~70 m/s); impact = release + flight
const PX = .5, PZ = .3, LANE = .3, FLIGHT = .24;
const SHOTS = [
  { raise: 1.1, aim: 1.5, release: 2.05, hit: [.32, .12] },
  { reload: 2.45, raise: 3.95, aim: 4.35, release: 4.8, hit: [-.38, .28] },
  { reload: 5.2, raise: 6.65, aim: 7.05, release: 7.9, hit: [.02, -.02] },
].map(s => ({ ...s, impact: s.release + FLIGHT }));
const [I1, I2, I3] = SHOTS.map(s => s.impact);
const RELOAD = 1.45, DOWN_AT = 8.3, CHEER = 9.55;

// ------------------------------------------------------------------ the golem
// It walks in at an iron golem's pace (0.75 m/s), steps back from each bolt (one step, then two, then a stagger) and
// topples onto its back. The route gives the feet (backward legs walk backward); the hits are poses on top.
const GV = .75, G0 = 19, gx1 = G0 - GV * I1, gx1b = gx1 + .4, gx2 = gx1b - GV * (I2 - I1 - .95), gx2b = gx2 + .8, gx3 = gx2b - GV * (I3 - I2 - 1.3), gx3b = gx3 + .55;
const golemRaw = route([
  [0, G0, LANE], [I1, gx1, LANE, { back: true }], [I1 + .65, gx1b, LANE], [I1 + .95, gx1b, LANE],
  [I2, gx2, LANE, { back: true }], [I2 + .85, gx2b, LANE], [I2 + 1.3, gx2b, LANE],
  [I3 + .08, gx3, LANE, { back: true }], [I3 + .6, gx3b, LANE],
], { leg: golem, accel: .3 });
// route() gives a backward leg the phase -walked·π, so the phase jumps sign when the golem starts to step back and the
// legs snap; integrate it instead: forward steps add, backward steps subtract, the legs keep their place in the cycle
const golemRoute = (() => {
  const t0 = -.5, dt = 1 / 120, tbl = []; let acc = 0, prev = Math.abs(golemRaw(t0).phase);
  for (let t = t0; t <= story.duration + 1; t += dt) { const w = golemRaw(t), W = Math.abs(w.phase); acc += (w.back ? -1 : 1) * (W - prev); prev = W; tbl.push(acc); }
  return t => { const w = golemRaw(t), f = clamp((t - t0) / dt, 0, tbl.length - 1), i = Math.floor(f), j = Math.min(tbl.length - 1, i + 1); return { ...w, phase: tbl[i] + (tbl[j] - tbl[i]) * (f - i) }; };
})();
const TOPPLE = I3 + .5, LAND = TOPPLE + .72;
let bodyTime = t => t; // set from IMPACTS once the bolts' points of impact are known (below)
const jolt = (t, at, rise = .05, decay = 5) => t < at ? 0 : clamp((t - at) / rise) * Math.exp(-(t - at - rise) * decay);
function directGolem(t) {
  const hs = bodyTime(t); // the hit-stops (film/guides/CAMERA_SHOTS.md 4): the struck body holds, then catches up
  const w = golemRoute(hs);
  const fall = hs < TOPPLE ? 0 : hs < LAND ? Math.PI / 2 * ((hs - TOPPLE) / (LAND - TOPPLE)) ** 2 : Math.PI / 2 - .09 * Math.sin(clamp((hs - LAND) / .3) * Math.PI) * (1 - clamp((hs - LAND) / .3));
  // the first 0.3 s after a bolt is the blow shoving it back (a skid, CHARACTER_MOVEMENT.md), then its own steps
  const shoved = SHOTS.some(x => t >= x.impact && t < x.impact + .3);
  act(golem, w, t, { y: GY, ...(fall > .25 ? { lie: true } : {}), ...(shoved ? { skid: true } : {}) });
  const j1 = jolt(hs, I1), j2 = jolt(hs, I2, .05, 4), j3 = jolt(hs, I3 + .08, .04, 2.6), j = j1 * .8 + j2 + j3 * 1.3;
  const walk = Math.sin(w.phase) * w.stride * (fall ? 0 : 1);
  gLegL.rotation.set(walk * 1.05, 0, 0); gLegR.rotation.set(-walk * 1.05, 0, 0);
  // the arms swing against the legs; a hit flings them forward and out; falling, they fly up
  const fl = clamp(fall / 1.2) * (1 - smooth(LAND - .04, LAND + .22, hs)) + .12 * Math.sin(clamp((hs - LAND - .22) / .25) * Math.PI) * (hs > LAND ? 1 : 0);
  gArmL.rotation.set(-walk * 1.3 + .45 * j + 1.6 * fl, 0, -.18 * j - .5 * fl); gArmR.rotation.set(walk * 1.3 + .45 * j + 1.6 * fl, 0, .18 * j + .5 * fl);
  // a hit throws the chest and head back (positive x tips the top toward the back, +z)
  const look1 = smooth(I1 + .35, I1 + .6, hs) * (1 - smooth(I1 + .9, I1 + 1.2, hs)), look2 = smooth(I2 + .35, I2 + .6, hs) * (1 - smooth(I2 + 1.0, I2 + 1.3, hs));
  const shake = hs > I2 + .8 && hs < I2 + 1.35 ? Math.sin((hs - I2 - .8) * 26) * .22 * Math.sin((hs - I2 - .8) / .55 * Math.PI) : 0;
  gUpper.rotation.set(.22 * j + Math.abs(walk) * .04 - .12 * (look1 + look2), 0, Math.sin(w.phase) * .03 * (fall ? 0 : 1));
  gHead.rotation.set(.32 * j - .45 * look1 - .55 * look2 - .2 * fl, shake, 0);
  gFall.rotation.set(fall, 0, 0);
  gFall.position.y = .2 * clamp((fall - 1.2) / .37); // the torso's back, not the heels, comes to rest on the grass
  // hurt: the game flashes a struck mob red
  const red = Math.max(...SHOTS.map(s => hs >= s.impact && hs < s.impact + .25 ? 1 - (hs - s.impact) / .25 : 0));
  gMat.color.setRGB(1, 1 - .38 * red, 1 - .38 * red);
}

// ------------------------------------------------------------------ the piglin
const STANCE = { legL: .24, legR: -.14 };
// crossbow holds, in the piglin's upper body (faces -z, right is +x): where the butt is, which way the bow points
const HOLD = {
  low: { butt: v(.2, .3, -.12), dir: v(-.28, -.3, -1) },
  shoulder: { butt: v(.06, .57, -.33), dir: null },   // aimed at the target
  reload: { butt: v(.05, .45, -.16), dir: v(-.05, -.2, -1) },   // Minecraft's charge: held out in front, the string pulled back
  cheer: { butt: v(.3, .92, -.3), dir: v(-.2, .95, -.25) },   // held aloft in the right hand; the left fist pumps
};
const AIM = SHOTS.map(() => new T.Vector3(19, GY + 1.6, LANE)); // filled in below: each bolt's point of impact
const shotOf = t => SHOTS.findLast(s => t >= (s.reload ?? 0)) ?? SHOTS[0];
const basis = new T.Matrix4(), X = new T.Vector3(), Y = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
function placeBow(butt, dir) {
  const f = dir.clone().normalize(); X.crossVectors(UP, f).normalize(); Y.crossVectors(f, X);
  basis.makeBasis(X, Y, f); xbow.quaternion.setFromRotationMatrix(basis); xbow.position.copy(butt);
}
/** Two-bone IK: put the arm's hand at `target` (in the upper body's frame), the elbow toward `pole`. */
function reach(arm, target, pole) {
  const S = arm.sh.position, d = target.clone().sub(S), L = Math.min(d.length(), arm.a + arm.b - 1e-3), dir = d.normalize();
  const A = Math.acos(clamp((arm.a * arm.a + L * L - arm.b * arm.b) / (2 * arm.a * L), -1, 1));
  const p = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
  const elbow = dir.clone().multiplyScalar(Math.cos(A) * arm.a).add(p.multiplyScalar(Math.sin(A) * arm.a));
  arm.sh.quaternion.setFromUnitVectors(DOWN, elbow.clone().normalize());
  const toHand = dir.clone().multiplyScalar(L).sub(elbow).applyQuaternion(arm.sh.quaternion.clone().invert()).normalize();
  arm.el.quaternion.setFromUnitVectors(DOWN, toHand);
}
const local = (p, out = new T.Vector3()) => pUpper.worldToLocal(out.copy(p));
const onBow = p => p.clone().applyQuaternion(xbow.quaternion).add(xbow.position);
const POLE_R = v(1, -.7, .35), POLE_L = v(-1, -.8, .2);
function directPiglin(t) {
  const s = shotOf(t), i = SHOTS.indexOf(s);
  const breathe = Math.sin(t * 2.1) * .012;
  // hips: braced for the reload, a jolt back at each release, the cheer's bounce
  const rel = Math.max(...SHOTS.map(x => jolt(t, x.release, .02, 9)));
  const cocking = s.reload != null ? smooth(s.reload, s.reload + .25, t) * (1 - smooth(s.reload + 1.3, s.reload + 1.5, t)) : 0;
  const cheer = smooth(CHEER, CHEER + .3, t), bob = cheer * Math.abs(Math.sin((t - CHEER) * 7.5));
  act(piglin, { x: PX, z: PZ, yaw: EAST, phase: 0, stride: 0 }, t, { y: GY + bob * .09, ...STANCE });
  pLegL.rotation.set(STANCE.legL * (1 - cheer) + bob * .25, 0, 0); pLegR.rotation.set(STANCE.legR * (1 - cheer) + bob * .25, 0, 0);
  pUpper.rotation.set(-.22 * cocking + .05 * rel + breathe - .1 * bob, 0, cheer * Math.sin((t - CHEER) * 3.75) * .1);
  piglin.updateMatrixWorld(true);
  // the crossbow: low → shouldered (aimed) → reload → shouldered … → low → overhead
  const aimDir = local(AIM[i]).sub(HOLD.shoulder.butt).normalize();
  const tremor = t > s.aim && t < s.release ? v(Math.sin(t * 13) * .004, Math.sin(t * 17 + 1) * .004, 0) : v(0, 0, 0);
  const shoulder = { butt: HOLD.shoulder.butt.clone().add(tremor), dir: aimDir };
  let A = HOLD.low, Bh = HOLD.low, k = 0;
  if (s.reload != null && t < s.raise) { const prev = SHOTS[i - 1]; A = { ...shoulder, dir: local(AIM[i - 1]).sub(HOLD.shoulder.butt).normalize() }; Bh = HOLD.reload; k = smooth(prev.release + .38, s.reload + .25, t); }
  else if (t < s.raise) { A = HOLD.low; Bh = HOLD.low; }
  else if (i < 2 || t < DOWN_AT) { A = s.reload != null ? HOLD.reload : HOLD.low; Bh = shoulder; k = smooth(s.raise, s.aim, t); }
  else if (t < CHEER) { A = shoulder; Bh = HOLD.low; k = smooth(DOWN_AT, DOWN_AT + .45, t); }
  else { A = HOLD.low; Bh = HOLD.cheer; k = smooth(CHEER, CHEER + .35, t); }
  const butt = A.butt.clone().lerp(Bh.butt, k), dir = A.dir.clone().lerp(Bh.dir, k).normalize();
  // the release kicks the bow up and back, the stock rides into the shoulder
  dir.y += .2 * rel; butt.z += .05 * rel; butt.y += .02 * rel;
  if (t >= CHEER) butt.y += bob * .05;
  placeBow(butt, dir);
  // the string and the bolt: cocked (string at the nut) from the end of each reload's pull until its release
  const pull = s.reload != null ? smooth(s.reload + .4, s.reload + .95, t) : 1;
  const cocked = t < s.release && (s.reload == null || t >= s.reload + .95);
  const fetching = s.reload != null && t >= s.reload + 1.05 && t < s.reload + 1.4;
  loaded.visible = t < s.release && (s.reload == null || t >= s.reload + 1.4);
  inHand.visible = fetching;
  const lastRel = SHOTS.filter(x => x.release <= t).at(-1)?.release, vib = lastRel == null ? 0 : .06 * Math.exp(-(t - lastRel) * 12) * Math.sin((t - lastRel) * 60);
  const pulling = s.reload != null && t >= s.reload + .4 && t < s.reload + .95;
  const bend = cocked ? .36 : pulling ? lerp(.18, .36, pull) : .18 + vib;
  for (const { g, s: sd } of limbs) g.rotation.set(0, sd * bend, 0);
  // the hands: the left on the fore-grip always; the right on the trigger grip, but during a reload it takes the
  // string back to the nut, fetches a bolt from the hip pouch and lays it in the groove
  const fist = v(-.28, 1.12 + .1 * Math.sin((t - CHEER) * 7.5), -.24);
  reach(armL, onBow(GRIP_L).lerp(fist, cheer), POLE_L);
  let handR = onBow(GRIP_R);
  if (s.reload != null && t >= s.reload + .2 && t < s.reload + RELOAD + .1) {
    const u = t - s.reload, restStr = onBow(v(0, .03, PROD_Z - .03)), nut = onBow(NUT.clone().add(v(0, .02, 0)));
    const bag = pouch.position.clone().add(v(0, .12, -.04)), seat = onBow(SEAT.clone().add(v(0, .06, -.05)));
    if (u < .4) handR = handR.lerp(restStr, smooth(.2, .4, u));
    else if (u < .95) handR = restStr.lerp(nut, smooth(.4, .95, u));
    else if (u < 1.15) handR = nut.lerp(bag, smooth(.95, 1.12, u));
    else if (u < 1.4) handR = bag.lerp(seat, smooth(1.15, 1.38, u));
    else handR = seat.lerp(handR, smooth(1.4, 1.55, u));
  }
  reach(armR, handR, POLE_R);
  // the string, in two halves from the limb tips to the nut, to the hand while it pulls, or straight when loosed
  piglin.updateMatrixWorld(true);
  const tipOf = (sd, a) => v(sd * LIMB * Math.cos(a), .02, PROD_Z - LIMB * Math.sin(a));
  let mid;
  if (pulling) mid = xbow.worldToLocal(armR.hand.getWorldPosition(new T.Vector3()));
  else if (cocked) mid = NUT.clone().add(v(0, .005, .02));
  else mid = null;
  const ends = [tipOf(-1, bend), tipOf(1, bend)];
  if (!mid) { setSeg(strings[0], ends[0], ends[1]); strings[1].visible = false; }
  else { strings[1].visible = true; setSeg(strings[0], ends[0], mid); setSeg(strings[1], ends[1], mid); }
  // the head: on the golem, down along the stock while aiming (one eye along it), a flinch at the release, the cheer
  const aiming = smooth(s.raise + .15, s.aim, t) * (t < s.release + .3 ? 1 : 0) * (t < DOWN_AT ? 1 : 0);
  pHead.rotation.set(-.16 * aiming + .1 * rel - .3 * cocking + (cheer ? .2 * cheer + .12 * bob : 0), .1 * aiming, -.12 * aiming);
}
function setSeg(m, a, b) { const d = b.clone().sub(a), L = d.length(); m.position.copy(a); m.scale.set(1, 1, Math.max(.001, L)); m.quaternion.setFromUnitVectors(v(0, 0, 1), d.normalize()); }

// ------------------------------------------------------------------ the bolts in flight and where they stay
const streaks = createBoltStreaks(scene, { max: 6 });
const flying = SHOTS.map(() => { const b = makeBolt(); b.visible = false; scene.add(b); return b; });
const QB = new T.Quaternion(), boltQuat = d => { const f = d.clone().normalize(); X.crossVectors(UP, f).normalize(); Y.crossVectors(f, X); basis.makeBasis(X, Y, f); return QB.setFromRotationMatrix(basis).clone(); };
const stuck = [];
for (const [i, s] of SHOTS.entries()) {
  // where it strikes: a point on the chest's front face, as the golem stands at the moment of impact
  directGolem(s.impact - .001); golem.updateMatrixWorld(true);
  AIM[i] = gTorso.localToWorld(v(s.hit[0], s.hit[1], .43));
  // where it leaves: the loaded bolt at the release (the piglin is aimed at that point by then)
  directPiglin(s.release - .001); piglin.updateMatrixWorld(true);
  s.from = loaded.getWorldPosition(new T.Vector3());
  s.dir = AIM[i].clone().sub(s.from).normalize();
  s.to = AIM[i].clone().addScaledVector(s.dir, BITE - BOLT_TIP);
  s.quat = boltQuat(s.dir);
  // stuck in the chest from the impact on, quivering, at the same place and angle as it arrived
  directGolem(s.impact); golem.updateMatrixWorld(true);
  const tq = gTorso.getWorldQuaternion(new T.Quaternion()).invert().multiply(s.quat), e = new T.Euler().setFromQuaternion(tq);
  stuck.push(attachStuckArrow(gTorso, makeBolt(), { at: gTorso.worldToLocal(s.to.clone()).toArray(), rot: [e.x, e.y, e.z], tHit: s.impact }));
}
function directBolts(t) {
  streaks.begin();
  for (const [i, s] of SHOTS.entries()) {
    const b = flying[i], u = (t - s.release) / (s.impact - s.release);
    b.visible = u >= 0 && u < 1;
    b.position.copy(s.from).lerp(s.to, clamp(u)); b.quaternion.copy(s.quat);
    if (b.visible) { const vel = s.to.clone().sub(s.from).divideScalar(s.impact - s.release); streaks.show(b.position.toArray(), vel.toArray(), { length: Math.min(2.6, s.from.distanceTo(b.position) + .2) }); }
    else if (t >= s.impact && t < s.impact + 2 / 24) { const vel = s.dir.clone().multiplyScalar(70); streaks.show(s.to.toArray(), vel.toArray(), { length: 1.4, alpha: 1 - (t - s.impact) * 12 }); }
  }
  for (const up of stuck) up(bodyTime(t));
}
function directAll(t) { directGolem(t); directPiglin(t); directBolts(t); }

// ------------------------------------------------------------------ cameras
const gAt = (t, dy = 1.7) => { const w = golemRoute(t); return v(w.x, GY + dy, w.z); };
const fixed = (pos, look, fov) => () => ({ pos: v(...pos), look: v(...look), fov });
const landAt = (() => { directGolem(LAND + .05); golem.updateMatrixWorld(true); return gTorso.getWorldPosition(new T.Vector3()).setY(GY + .05); })();
// the impacts (film/guides/CAMERA_SHOTS.md): bolts 1 and 2 medium, the third heavy (the one that drops it), the golem
// hitting the ground felt; the bolts strike along +x, the fall comes down
const IMPACTS = [
  ...SHOTS.map((s, i) => ({ t: s.impact, weight: i < 2 ? 2 : 3, res: 'hit', to: 'golem', at: AIM[i].toArray(), dir: [1, -.15, 0], hero: i === 2 })),
  { t: LAND, weight: 3, res: 'hit', to: 'golem', at: landAt.toArray(), dir: [0, -1, 0], felt: true },
];
bodyTime = hitStop(IMPACTS);
const shots = [
  // the golem comes on: low, in front of it, its steps shaking the frame a little
  { at: 0, scene: 'meadow', name: 'golem advances', cam: (t, k) => ({ pos: v(14.6 - .4 * k, GY + .55, 3.4), look: gAt(t, 1.5), fov: 44 }) },
  // the piglin shoulders its crossbow
  { at: 1.05, scene: 'meadow', name: 'piglin raises', cam: (t, k) => ({ pos: v(2.75 - .2 * k, GY + 1.55, 2.25 - .15 * k), look: v(PX + .25, GY + 1.35, PZ), fov: 40 }) },
  // behind its right shoulder, out past the raised elbow, along the bolt to the golem: release 1
  { at: 1.55, scene: 'meadow', name: 'over the shoulder 1', cam: (t, k) => ({ pos: v(PX - 1.3 + .1 * k, GY + 1.62, PZ + 1.0), look: v(AIM[0].x, AIM[0].y - .7, AIM[0].z), fov: 32 }) },
  { at: 2.2, scene: 'meadow', name: 'impact 1', cam: fixed([gx1 - 2.4, GY + 1.5, 4.4], [gx1 + .3, GY + 1.55, LANE], 40) },
  // the reload, side on
  { at: 3.05, scene: 'meadow', name: 'reload 1', cam: (t, k) => ({ pos: v(PX + .3, GY + 1.3 - .1 * k, PZ + 3.1 - .3 * k), look: v(PX + .2, GY + 1.05, PZ), fov: 36 }) },
  // tight past its head along the stock, the golem waiting at the end of it: release 2
  { at: 4.1, scene: 'meadow', name: 'aim past the head 2', cam: (t, k) => ({ pos: v(PX - 1.05 + .08 * k, GY + 1.6, PZ + .85), look: v(AIM[1].x, AIM[1].y - .7, AIM[1].z), fov: 28 }) },
  { at: 4.95, scene: 'meadow', name: 'impact 2', cam: (t, k) => ({ pos: v(gx2 - 3.3 + .3 * k, GY + 1.6, 2.4), look: gAt(t, 1.6), fov: 38 }) },
  // past the golem's shoulder, the piglin small at the far end, reloading
  { at: 6.3, scene: 'meadow', name: 'reverse past the golem', cam: () => ({ pos: v(gx2b + 2.6, GY + 2.6, -1.45), look: v(PX + .3, GY + 1.1, PZ), fov: 30 }) },
  // the long aim: pushing in on the piglin
  { at: 7.0, scene: 'meadow', name: 'long aim', cam: (t, k) => ({ pos: v(2.5 - .5 * k, GY + 1.45, 1.55 - .3 * k), look: v(PX + .35, GY + 1.38, PZ), fov: 34 }) },
  { at: 7.45, scene: 'meadow', name: 'over the shoulder 3', cam: (t, k) => ({ pos: v(PX - 1.25 + .1 * k, GY + 1.62, PZ + .95), look: v(AIM[2].x, AIM[2].y - .7, AIM[2].z), fov: 30 - 2 * k }) },
  // the third bolt, the stagger and the fall, low and wide
  { at: 8.0, scene: 'meadow', name: 'impact 3 and the fall', cam: fixed([gx3 - 1.8, GY + .9, 6.6], [gx3 + 1.2, GY + 1.0, LANE], 46) },
  // the piglin celebrates over its kill
  { at: 9.7, scene: 'meadow', name: 'celebration', cam: (t, k) => ({ pos: v(PX + 2.5 + .2 * k, GY + 1.15, PZ + 1.7 + .2 * k), look: v(PX + .1, GY + 1.45, PZ), fov: 42 }) },
  { at: 10.45, scene: 'meadow', name: 'victor and fallen', cam: (t, k) => ({ pos: v(8.4, GY + 2.0 + .4 * k, 10.4 + .4 * k), look: v(8.8, GY + 1.0, PZ), fov: 60 }) },
];

for (const sh of shots) sh.cam = impactCam(sh.cam, IMPACTS); // the kick along each blow, the lens punch-in, a quarter for unseen ones

// ------------------------------------------------------------------ light
const DAY = { sun: [-.35, .7, .62], sunColor: 0xfff0d6, sunI: 3.1, hemiSky: 0xdcecff, hemiGround: 0x7d7a52, hemiI: 1.6, top: 0x6fa6d8, horizon: 0xdcebee, glow: 0xfff2d0, fog: 0xcfe0e6, exposure: 1.05, hills: 0x8aa0a2, focus: [9, 3, 0] };
const light = () => applyLook(stage, DAY);

// ------------------------------------------------------------------ physics: sparks where the bolts strike iron, dirt where the golem lands
const physics = createBake({ duration: story.duration });
physics.debris({ ground: groundAt, events: [
  ...SHOTS.map((s, i) => ({ t: s.impact, at: () => AIM[i].clone(), dir: [-1, .5, 0], count: 12 + i * 4, speed: [2, 4.5], spread: .55, up: .3, size: [.02, .04], colors: [0xfff2b0, 0xffd27a, 0xd9dde2], life: .6, seed: 3 + i })),
  { t: LAND, at: () => landAt.clone(), count: 34, speed: [1.2, 3], spread: .9, up: .5, size: [.04, .1], colors: [0x6b4f2e, 0x5a8a3a, 0x7a6040, 0x4f7a32], life: 3, seed: 9 },
] });

// ------------------------------------------------------------------ sound
async function soundtrack() {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * story.duration), SR);
  const master = ctx.createDynamicsCompressor(); master.threshold.value = -16; master.connect(ctx.destination);
  const E = createEpicSound(ctx, { seed: 31, master });
  E.wind(0, story.duration, { gain: .05 });
  // the golem's iron steps (one per half gait cycle, while it walks)
  let last = Math.floor(golemRoute(0).phase / Math.PI);
  for (let t = 0; t < TOPPLE; t += 1 / 120) { const w = golemRoute(t), n = Math.floor(Math.abs(w.phase) / Math.PI); if (n !== last && w.moving) { last = n; E.noise(t, .03, { f0: 420, type: 'bandpass', q: .6, gain: .16, r: .08, pink: true, p: .4 }); E.mail(t, { gain: .07, p: .4, len: .12, n: 5 }); } }
  for (const [i, s] of SHOTS.entries()) {
    if (s.reload != null) { // the reload: the string dragged back (wood/cord creak), the nut's click, the bolt laid in
      E.bowCreak(s.reload + .42, { len: .45, gain: .18, p: -.3 });
      E.noise(s.reload + .95, .004, { f0: 3200, type: 'bandpass', q: 1.5, gain: .14, r: .02, p: -.3 });
      E.noise(s.reload + 1.38, .006, { f0: 1500, type: 'bandpass', q: 1.4, gain: .07, r: .03, p: -.3 });
      E.grunt(s.reload + .5, { gain: .08, pitch: .78, vowel: 'o', p: -.3 });
    }
    E.noise(s.release - .02, .004, { f0: 2600, type: 'bandpass', q: 1.4, gain: .09, r: .015, p: -.4 }); // the trigger
    E.bowRelease(s.release, { gain: .32, p: -.4 });
    E.arrowBy(s.release + .02, { len: .18, gain: .18, p0: -.4, p1: .5 });
    // into iron: a sharp clank, a ring, the golem's rattle
    E.arrowHit(s.impact, 'armor', { gain: .5, p: .4 }); E.swordClash(s.impact, { gain: .18 + i * .06, heavy: .8 + i * .25, p: .4 }); E.mail(s.impact + .02, { gain: .12, p: .4 });
  }
  E.bodyFall(LAND, { gain: .75, p: .3 }); E.bodyFall(LAND + .07, { gain: .4, p: .3 }); E.mail(LAND + .05, { gain: .2, p: .3, len: .5, n: 14 });
  // piglin snorts: wary at the start, laughing at the end
  for (const t of [.45, CHEER + .05, CHEER + .45, CHEER + .85, CHEER + 1.2]) E.grunt(t, { gain: .09, pitch: 1.25, vowel: 'o', len: .14, p: -.3 });
  // the score: a low, tight pulse that quickens to the third shot, a timpani on it, a sly little tune for the cheer
  E.strings(0, I3 + .4, ['D3', 'A3', 'F4'], { gain: .03 });
  for (let t = .2, step = .5; t < I3 - .1; t += step, step = Math.max(.25, step * .965)) E.spiccato(t, ['D3', 'D3', 'F3', 'E3'][Math.round(t * 4) % 4], { gain: .045 });
  E.timpani(I3, 'D2', { gain: .32 }); E.timpani(LAND, 'A1', { gain: .26 });
  ['A4', 'C5', 'D5', 'F5', 'D5'].forEach((n, i) => E.flute(CHEER + .1 + i * .22, n, .2, { gain: .04 }));
  ['D3', 'F3', 'A3'].forEach((n, i) => E.pluck(CHEER + .1 + i * .44, n, { gain: .05 }));
  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

// ------------------------------------------------------------------ the checks (film/guides: ARCHERY, STORY_CONSISTENCY)
const SOLID_PASS = new Set([0, B.POPPY, B.DANDELION, B.SHORT_GRASS, B.TALL_GRASS].filter(x => x !== undefined));
const solidAt = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !SOLID_PASS.has(id); };
const shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
await D.mount({ shots, directors: { meadow: directAll }, reset: () => {}, light, grade: () => 'none', physics, soundtrack, wavBase64: (await import('../claudeSound.js')).wavBase64 });

window.pilot.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 12, times } = {}) => {
  const found = [], A = new T.Box3(), M = new T.Box3(), P = new T.Vector3();
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (const t of ts) {
    window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    for (const a of cast) {
      A.makeEmpty();
      a.traverse(o => { if (o.isMesh && shown(o) && !o.material?.transparent) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); A.union(M.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } });
      if (A.isEmpty()) continue;
      const s = A.getSize(P).multiplyScalar(.12), b = A.clone().expandByVector(s.negate()), lo = b.min, hi = b.max;
      let inBlock = null;
      for (const fx of [.3, .5, .7]) for (const fy of [.3, .55, .8]) for (const fz of [.3, .5, .7]) { const x = lo.x + (hi.x - lo.x) * fx, y = lo.y + (hi.y - lo.y) * fy, z = lo.z + (hi.z - lo.z) * fz; if (!inBlock && solidAt(x, y, z)) inBlock = [x, y, z].map(Math.floor); }
      if (inBlock) found.push({ what: a.name, through: `a block at ${inBlock}`, from: t, to: t });
    }
    await new Promise(r => setTimeout(r, 0));
  }
  return found;
};
window.pilot.checkShots = async ({ times } = {}) => {
  const out = [], cam = stage.camera, laid = shots.map((s, i) => ({ ...s, end: shots[i + 1]?.at ?? story.duration }));
  const pairs = Array.isArray(times) && times.length ? times.map(t => ({ sh: laid.findLast(s => s.at <= t) ?? laid[0], t })) : laid.flatMap(sh => [.15, .5, .85].map(k => ({ sh, t: +(sh.at + (sh.end - sh.at) * k).toFixed(2) })));
  for (const { sh, t } of pairs) {
    window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    const o = cam.position;
    if (solidAt(o.x, o.y, o.z)) out.push({ shot: sh.name, t, problem: 'the lens is inside a block' });
    for (const a of cast) {
      const g = a.userData.gait ?? {};
      if (!g.lie && a.position.y - GY > .35) out.push({ shot: sh.name, t, problem: `${a.name} floats ${(a.position.y - GY).toFixed(1)} m above the ground` });
      if (solidAt(a.position.x, a.position.y + .9, a.position.z)) out.push({ shot: sh.name, t, problem: `${a.name} stands inside a block` });
    }
    await new Promise(r => setTimeout(r, 0));
  }
  return out;
};
// every bolt, declared to the story check's ARROW (cineStory.js archeryChecker): the trigger hand at the cheek, the
// stock (trigger grip to fore-grip) on the target, a crossbow's speed (60-90 m/s), the impact on its cue (the golem's
// reaction, which is keyed to the impact)
const ARROW_SHOTS = SHOTS.map((s, i) => ({ label: `bolt ${i + 1}`, arrow: flying[i], stringHand: armR.hand, bowHand: armL.hand, head: cheek, target: gTorso, release: s.release, impact: s.impact, cue: s.impact, setup: null, speed: [60, 90] }));
window.pilot.checkArchery = () => archeryChecker({ shots: ARROW_SHOTS, render: window.pilot.renderFrame, camera: stage.camera });
window.pilot.claims = () => ({});
window.pilot.stillness = (o = {}) => stillness({ lines: story.lines, render: t => window.pilot.renderFrame(t), cast, camera: stage.camera, ...o });
window.pilot.checkStory = o => claimChecker({ claims: {}, lines: story.lines, render: window.pilot.renderFrame, ...o });
window.pilot.impacts = () => IMPACTS;
window.pilot.bolts = () => SHOTS.map(s => ({ release: s.release, impact: s.impact, distance: +s.from.distanceTo(s.to).toFixed(2), speed: +(s.from.distanceTo(s.to) / FLIGHT).toFixed(1) }));

