// 309暗室 · 铁门大冒险 (Room 309: The Iron Door): the film. The story and its reasons are in IRON_DOOR_STORY.md, the lines
// and timeline in ironStory.js, the cast in ironCast.js (bendy figures, ironFigure.js), the sets in ironSets.js.
// Rendered with the cinematic renderer (soft shadows, depth of field, motion blur, ambient occlusion, bloom, light
// shafts), with block surfaces (normal, roughness and metal maps). Until the voices are recorded it runs as a draft on
// estimated line lengths, and pilot.keyframes lists the key frames for review (film/scripts/film-keyframes.mjs).
import * as T from 'three';
import { BLOCKS } from '../blocks.js';
import { IRON_STORY as story, L, LEND } from './ironStory.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook } from './claudeStage.js';
import { createDirector, v, S, N, E, Wd } from './claudeDirector.js';
import { facing, clamp, ease, lerp } from './claudeActors.js';
import { pipilu, luxixi, oldVine, superGolem, guardGolem, ironKing, diamondGolem, bull, bullSuper, beast, nappa, raditz, villager, skeleton, engineer, passerby, robot, zombieMiner, caveSpider, magmaSlime } from './ironCast.js';
import { buildSets, SITES, G0, ironDoor, oldDoor, feast, laserGun, beam, aura, minecart, rails, diamondDoor, lightScreen, sign } from './ironSets.js';
import { part, glowBox } from './ironFigure.js';
import { createBake } from './cineBake.js';
import { route, timed, paced, gaitFor, legOf } from './cineGait.js';
import { onScreen, claimChecker, storySheets, stillness } from './cineStory.js';
import { ironFight, fightImpacts, fightShots, fightEffects, BUMP_S } from './ironFight.js';
import { powerAura } from './cineAura.js';

const query = new URLSearchParams(location.search);

// ------------------------------------------------------------------ the stage and the sets
const stage = await createStage({ seed: 309, chunks: 6, cine: true });
const { scene } = stage;
const { groundAt } = buildSets(stage);
const { lightSources } = meshWorld(stage, { lights: true, surfaces: query.get('surfaces') === 'off' ? false : { pbr: true } });
Object.assign(stage, addSkyAndHorizon(stage, [[40, -200, 0, 1, 16, 0x9aa3ad, 1], [220, 20, 1, 0, 14, 0xa3abb4, 3], [-220, 20, 1, 0, 14, 0x9aa3ad, 7], [40, 230, 0, -1, 16, 0xa8b0b8, 5]]), { groundAt });
// the clouds: lumps of silver iron
stage.clouds.traverse(o => { if (o.isMesh) { o.material.color.set(0xd2d6dc); o.material.emissive.set(0x5d636b); } });
const G = (x, z) => groundAt(x, z);
// blocks the shot check sees through: lights, plants, glass panes
const PASS_LIGHT = new Set(['TORCH', 'WALL_TORCH', 'LANTERN', 'SHORT_GRASS', 'TALL_GRASS', 'POPPY', 'DANDELION', 'VINE'].map(k => (BLOCKS)[k]).filter(Boolean));

// a pool of point lights for the lamps of whichever set is on screen (three.js pays for every light on every pixel)
// a soft key light riding just above and beside the lens, so the faces the camera sees are lit (CINEMA_GUIDELINES §6)
const key = new T.PointLight(0xfff0e0, 0, 18, 1.6); key.position.set(.5, .6, .2); stage.camera.add(key); scene.add(stage.camera);
let keyBase = 0;
/** A camera whose key light dims as it comes close: a close-up needs a quarter of the light a wide shot does. */
const keyed = cam => (t, k) => { const c = cam(t, k), d = c.pos.distanceTo(c.look); key.intensity = keyBase * Math.min(1, (d / 4.5) ** 2); return c; };
const POOL = Array.from({ length: 10 }, () => { const l = new T.PointLight(0xffb070, 0, 11, 2); scene.add(l); return l; });
const lampsOf = (x0, z0, x1, z1) => lightSources.filter(s => s.position.x >= x0 && s.position.x <= x1 && s.position.z >= z0 && s.position.z <= z1);

// props
const R309 = SITES.room309;
const old = [[-65, 0xff5a4a, 1], [-61, 0x5aff8a, 2], [-57, 0xb07aff, 3]].map(([x, c, n]) => oldDoor(scene, [x, G0, -65.8], Math.PI, c, n));
const door309 = ironDoor(scene, [-53, G0, -65.75], Math.PI);
const portal = ironDoor(scene, [40, G0, 56], 0); // the iron world's side: free-standing, its painted face to the north
const dDoor = diamondDoor(scene, [-47.5, G0, 26]);
const table = feast(scene, [-60, G0, -32]);
const chair = part(scene, [1.4, .55, 1.1], [-60, G0 + .27, -33.8], { all: '#4a1a10', top: '#b51f2a' }); part(scene, [1.4, 2.4, .2], [-60, G0 + 1.2, -34.45], { all: '#4a1a10', back: '#b51f2a' });
sign(scene, [-30, G0 + 5.6, -67.9], 0, '超级重力修炼室 · 最高一百倍重力！', 'SUPER GRAVITY TRAINING ROOM  ·  UP TO 100×', { w: 7, h: 1.6, glow: 1.1 });
const consoleBox = part(scene, [3, 1.2, .8], [-30, G0 + .6, -67.2], { all: '#2a2e36', front: g => { g.r(0, 0, 1, 1, '#2a2e36'); g.r(.08, .15, .4, .5, '#0a1a2a'); g.r(.55, .15, .37, .5, '#0a1a2a'); g.p.fillStyle = '#ff4a3a'; g.p.font = `900 ${g.h * .32}px Arial`; g.p.fillText('100×', g.w * .6, g.h * .52); g.r(.1, .3, .3, .05, '#3ad8ff'); g.r(.1, .45, .2, .05, '#3ad8ff'); } });
const crater = new T.Mesh(new T.CircleGeometry(1.6, 24), new T.MeshStandardMaterial({ color: 0x3a3d42, roughness: 1 })); crater.rotation.x = -Math.PI / 2; crater.position.set(-34.5, G0 + .012, -63); scene.add(crater);
for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, c = part(scene, [.5, .14, .3], [-34.5 + Math.cos(a) * 1.7, G0 + .06, -63 + Math.sin(a) * 1.7], '#9a9ea4'); c.rotation.set(.3, a, .2); c.userData.crater = true; }
const chest = new T.Group(); chest.position.set(-24.6, G0, -66.4); scene.add(chest);
part(chest, [1.4, .7, .8], [0, .35, 0], { all: '#3a4a6a', top: '#2a3448' }); const lid = part(chest, [1.4, .1, .8], [0, 0, 0], '#4a5a7a'); lid.position.set(0, .75, -.4); lid.geometry.translate(0, 0, .4); lid.rotation.x = -1.2;
const tunnelRails = rails(scene, -86, -50, 26, G0); const cart = minecart(scene, [-54, G0, 26], -Math.PI / 2);
const arrows = new T.Group(); scene.add(arrows);
for (const [x, y] of [[-63.4, 1.6], [-62.2, 2.1], [-60.8, 1.2], [-64.6, 2.4]]) { const a = new T.Group(); a.position.set(x, G0 + y, 24.05); a.rotation.set(.15, .5, 0); arrows.add(a); part(a, [.03, .03, .5], [0, 0, .25], '#6b4a2c'); part(a, [.08, .01, .1], [0, 0, .46], '#f2f2f2'); }
const lever = part(scene, [.1, .5, .1], [-62.8, G0 + 1.3, 23.6], '#6b4a2c', null, [.6, 0, 0]);
const screen = lightScreen(scene, [-33, G0 + 6, 26], -Math.PI / 2, 9, 5); screen.visible = false;
const heartGift = new T.Mesh(new T.OctahedronGeometry(.32), new T.MeshStandardMaterial({ color: 0x9ffcff, emissive: 0x6ff0ff, emissiveIntensity: 2.5, roughness: .1 }));
const emeraldGift = new T.Mesh(new T.OctahedronGeometry(.32), new T.MeshStandardMaterial({ color: 0x5aff8a, emissive: 0x2aff6a, emissiveIntensity: 2.5, roughness: .1 })); emeraldGift.scale.set(.8, 1.2, .8);
scene.add(heartGift, emeraldGift);
const ingot = part(scene, [.34, .14, .18], [0, 0, 0], { all: '#e8e6e0', top: '#ffffff' }, { metalness: .9, roughness: .25 });
const pot = new T.Mesh(new T.CylinderGeometry(.35, .3, .4, 16), new T.MeshStandardMaterial({ color: 0xd6d1c4, metalness: .8, roughness: .3 })); pot.position.set(61.2, G0 + 1.2, -76.6); scene.add(pot);
const pan = new T.Group(); part(pan, [.5, .06, .5], [0, 0, -.35], '#cfcac0', { metalness: .85, roughness: .3 }); part(pan, [.07, .05, .4], [0, 0, 0], '#8a8a90');
const flash = new T.PointLight(0x7fd8ff, 0, 16, 2); scene.add(flash);

// ------------------------------------------------------------------ the cast
const kidP = pipilu(), kidL = luxixi(), vine = oldVine(), vineSuper = superGolem(), king = ironKing(), dia = diamondGolem();
const ox = bull(), oxSuper = bullSuper(), mount = beast(), nap = nappa(), rad = raditz();
vine.name = 'oldVine'; vineSuper.name = 'superGolem'; king.name = 'ironKing'; dia.name = 'diamond'; ox.name = 'bull'; oxSuper.name = 'bullSuper';
const guards = Array.from({ length: 10 }, (_, i) => { const g = guardGolem(); g.name = i ? `golem${i}` : 'guard'; return g; });
const villagers = [0, 1, 2].map(i => villager(i)), skeletons = [0, 1, 2].map(i => skeleton(i)), eng = engineer(), passer = passerby(), robots = [0, 1].map(i => robot(i));
// the tunnel montage's monsters ("then came cave spiders, magma slimes and a gang of zombie miners")
// a villager child (a small villager, as in the game), for the robots and golems to look after
const child = villager(1); child.baseScale = .58; child.name = 'child';
const zombies = [0, 1, 2].map(i => zombieMiner(i)), spiders = [caveSpider(), caveSpider()], slimes = [magmaSlime(.9), magmaSlime(.6), magmaSlime(.75)];
const cast = [kidP, kidL, vine, vineSuper, king, dia, ox, oxSuper, mount, nap, rad, ...guards, ...villagers, ...skeletons, eng, passer, ...robots, ...zombies, child];
// held things
const gunP = laserGun(kidP.handR), gunL = laserGun(kidL.handR, 0xff7ad8); for (const g of [gunP, gunL]) g.rotation.x = -Math.PI / 2;
const chopsticks = new T.Group(); ox.handR.add(chopsticks); for (const s of [-1, 1]) part(chopsticks, [.025, .025, .5], [s * .03, 0, -.22], '#c8a060');
guards[0].handR.add(pan); pan.rotation.x = -Math.PI / 2;
// the town montage's props: a broom and the iron floor tile it sweeps away (and the hole the tile leaves); the
// ten-storey iron building, one prop per floor, built on screen (x 80-88, z -76..-68: 9 x 3 x 9 blocks a floor)
const broom = new T.Group(); part(broom, [.05, 1.5, .05], [0, -.35, 0], '#8a6a44'); part(broom, [.42, .22, .12], [0, -1.15, 0], '#d8b45a'); guards[3].handR.add(broom); broom.rotation.x = -.5;
const ironTex = stage.tex.iron_block.clone(); ironTex.wrapS = ironTex.wrapT = T.RepeatWrapping; ironTex.needsUpdate = true;
const ironMat = new T.MeshStandardMaterial({ map: ironTex, color: 0x9aa0a6, metalness: .55, roughness: .45 });
/** A box with its texture tiled once per metre (a block's face per square metre). */
function tiledBox(w, h, d) {
  const g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0], uv.getY(i) * dims[f][1]); }
  return g;
}
const tile = new T.Mesh(tiledBox(1, .06, 1), ironMat); scene.add(tile);
// the flashback village's props: a wheat field on the dirt (x 12-28, z -60..-52), a hoe, and a plank wall the golems
// build block by block (x 24-27, z -74.5, three high)
{ const wheat = new T.InstancedMesh(new T.BoxGeometry(.14, .55, .14), new T.MeshStandardMaterial({ color: 0xc8b04a, roughness: .9 }), 19 * 8), m = new T.Matrix4(); let n = 0;
  for (let i = 0; i < 19; i++) for (let j = 0; j < 8; j++) { const x = 12.6 + i * .82, z = -59.4 + j * 1.0; m.makeTranslation(x + Math.sin(i * 7 + j) * .12, G0 + .27, z); wheat.setMatrixAt(n++, m); }
  wheat.castShadow = true; scene.add(wheat); }
const hoe = new T.Group(); part(hoe, [.05, 1.3, .05], [0, -.3, 0], '#8a6a44'); part(hoe, [.28, .06, .16], [0, -.95, -.07], '#8a8f96'); guards[1].handR.add(hoe); hoe.rotation.x = -.6;
const plankTex = stage.tex.oak_planks.clone(); plankTex.wrapS = plankTex.wrapT = T.RepeatWrapping; plankTex.needsUpdate = true;
const villageWall = Array.from({ length: 12 }, (_, k) => { const b = new T.Mesh(tiledBox(1, 1, 1), new T.MeshStandardMaterial({ map: plankTex, roughness: .8 })); b.position.set(24.5 + (k % 4), G0 + .5 + Math.floor(k / 4), -74.5); b.castShadow = b.receiveShadow = true; scene.add(b); return b; });
const crate = new T.Mesh(tiledBox(.9, .7, .7), new T.MeshStandardMaterial({ map: plankTexTown(), roughness: .8 })); crate.castShadow = true; scene.add(crate);
function plankTexTown() { const x = stage.tex.oak_planks.clone(); x.wrapS = x.wrapT = T.RepeatWrapping; x.needsUpdate = true; return x; }
const tileHole = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 1 })); tileHole.rotation.x = -Math.PI / 2; scene.add(tileHole);
const glassMat = new T.MeshStandardMaterial({ color: 0x9fd6ee, emissive: 0x3a6a80, emissiveIntensity: .4, roughness: .15, metalness: .1 });
const towerFloors = Array.from({ length: 10 }, (_, k) => {
  const f = new T.Group(); f.position.set(84.5, G0 + 1.5 + 3 * k, -71.5); scene.add(f);
  const m = new T.Mesh(tiledBox(9, 3, 9), ironMat); m.castShadow = m.receiveShadow = true; f.add(m);
  for (let i = 0; i < 4; i++) { const wz = new T.Mesh(new T.PlaneGeometry(1, 2), glassMat); wz.position.set(-3.5 + i * 2, 0, 4.51); f.add(wz); const wx = new T.Mesh(new T.PlaneGeometry(1, 2), glassMat); wx.position.set(-4.51, 0, 3.5 - i * 2); wx.rotation.y = -Math.PI / 2; f.add(wx); }
  return f;
});
for (const m of [...spiders, ...slimes]) scene.add(m);
const slimeLight = new T.PointLight(0xff6a1a, 0, 9, 2); scene.add(slimeLight);
const torchP = new T.SpotLight(0xfff0d0, 0, 18, .5, .5, 1.5); kidP.handL.add(torchP); torchP.position.set(0, 0, -.1); kidP.handL.add(torchP.target); torchP.target.position.set(0, -1, -6);
const torchL = new T.SpotLight(0xfff0d0, 0, 18, .5, .5, 1.5); kidL.handL.add(torchL); kidL.handL.add(torchL.target); torchL.target.position.set(0, -1, -6);
for (const k of [kidP, kidL]) part(k.handL, [.08, .2, .08], [0, -.02, -.06], '#3a3a40', null, [-Math.PI / 2, 0, 0]);
// power auras (cineAura.js): flames hugging the outline, crackling lightning, rising sparks; heights are the bodies' own
const auraGolem = powerAura(vineSuper, { color: 0xffb21e, height: 2.7, radius: .62, seed: 1 }), auraOx = powerAura(oxSuper, { color: 0xffb21e, height: 2.3, radius: .58, seed: 3 });
// the fight: the Saiyans' own auras, the town gate they smash, scorch marks, and the light, ring and ball of every impact
const auraNap = powerAura(nap, { color: 0xff5a2a, lightning: 0xffd8b0, height: 2.25, radius: .6, seed: 5 }), auraRad = powerAura(rad, { color: 0xa05aff, lightning: 0xe8d0ff, height: 2.25, radius: .56, seed: 7 });
const AURAS = [auraGolem, auraOx, auraNap, auraRad];
const gatePanel = new T.Group(); scene.add(gatePanel);
part(gatePanel, [7, 9, .5], [40.5, G0 + 4.5, 68.5], '#c9c4b8', { metalness: .85, roughness: .35 });
for (const y of [3, 6]) part(gatePanel, [7, .35, .2], [40.5, G0 + y, 68.2], '#8a867c', { metalness: .9, roughness: .3 });
for (const x of [38.2, 42.8]) for (const y of [1.5, 4.5, 7.5]) part(gatePanel, [.5, .5, .2], [x, G0 + y, 68.2], '#8a867c', { metalness: .9, roughness: .3 });
const boom = new T.PointLight(0xffe0b0, 0, 40, 2); scene.add(boom);
const beamLight = new T.PointLight(0xffd27a, 0, 24, 2); scene.add(beamLight);
const additive = (c, opacity = .85) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
const ring = new T.Mesh(new T.RingGeometry(.82, 1, 64), additive(new T.Color(3, 2.4, 1.4))); ring.rotation.x = -Math.PI / 2; scene.add(ring);
const ball = new T.Mesh(new T.SphereGeometry(1, 24, 16), additive(new T.Color(6, 5, 3.6), .9)); scene.add(ball);
const charge = new T.Mesh(new T.SphereGeometry(.3, 16, 12), new T.MeshBasicMaterial({ color: new T.Color(6, 4, 1.6) })); scene.add(charge);
const scorch = [0, 1].map(() => { const m = new T.Mesh(new T.CircleGeometry(1.5, 28), new T.MeshStandardMaterial({ color: 0x24221f, roughness: 1, transparent: true, opacity: .85, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene.add(m); return m; });

// the vision is graded blue (a hue turn of 175°), so the drain is drawn green and shows purple
const drain = [beam(scene, [0, 0, 0], [0, 1, 0], { color: 0x7aff5a, width: .06 }), beam(scene, [0, 0, 0], [0, 1, 0], { color: 0x7aff5a, width: .06 })];
const laser = beam(scene, [0, 0, 0], [0, 1, 0], { color: 0x5ad8ff, width: .11, strength: 9 }); // the full-power beam
// laser bolts (the twins' shots) and the glow at each gun's muzzle (a charge, a flash as it fires)
const bolts = Array.from({ length: 6 }, () => beam(scene, [0, 0, 0], [0, 1, 0], { color: 0x8fe6ff, width: .05, strength: 10 }));
const glowBall = color => { const m = new T.Mesh(new T.SphereGeometry(.5, 16, 10), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(6), transparent: true, opacity: .85, depthWrite: false, blending: T.AdditiveBlending })); scene.add(m); return m; };
const muzzleP = glowBall(0x7fd8ff), muzzleL = glowBall(0xff8ad8);
const blast = beam(scene, [0, 0, 0], [0, 1, 0], { color: 0xffc83a, width: .5, strength: 3 });
const napBlast = beam(scene, [0, 0, 0], [0, 1, 0], { color: 0xffe080, width: .3, strength: 3 });
/** Stretch a beam (made a unit long, up) from a to b. */
function aim(b, a, c) { const A = v(...a), C = v(...c), d = C.clone().sub(A), len = d.length(); b.position.copy(A).add(C).multiplyScalar(.5); b.quaternion.setFromUnitVectors(v(0, 1, 0), d.normalize()); b.scale.set(1, len, 1); b.visible = true; }

const D = await createDirector({ story, stage, cast, audioDir: 'cinema-iron', voiceScript: 'node scripts/narrate-claude.mjs iron-door' });
const { act, still, headPos } = D;
const yawTo = (x, z, tx, tz) => facing(tx - x, tz - z);
/** Stand an actor at (x, z) facing (tx, tz), on the ground there. */
const at = (a, x, z, tx, tz, t, q = {}) => still(a, x, z, yawTo(x, z, tx, tz), t, q);
const CROSS = { armL: [1.15, .5], armR: [1.15, -.5], elbowL: 1.9, elbowR: 1.9 };
/** Walk or run an actor along keys [[t, x, z, {yaw, back}?], ...] (cineGait.js): its facing, steps and gait all come
 *  from the path, so the feet keep pace and it faces where it goes (film/guides/CHARACTER.md). Routes are
 *  built once per actor and keys. walk(a, keys)(t) is the sample; go(a, keys, t, q) poses the actor on it. */
const routes = new Map();
const walk = (a, keys, o = {}) => { const k = a.name + JSON.stringify(keys) + JSON.stringify(o); let r = routes.get(k); if (!r) routes.set(k, r = route(keys, { leg: a, ...o })); return r; };
const go = (a, keys, t, q = {}) => { const w = walk(a, keys)(t); act(a, w, t, q); return w; };

// ------------------------------------------------------------------ faces through the film
const X = (id, k = 0) => L(id) + k;
// ------------------------------------------------------------------ the fight with the Saiyans: one list of impacts
// Every hit is one event: its time and place drive the debris and sparks (baked by cineBake.js), the flash of light,
// the shockwave ring, the camera shake, the white flash on screen and the boom in the soundtrack, so they cannot drift
// apart (MOVIES.md §4.4). The choreography in directBattle() is timed by the same constants.
// The gate: the twins run for the door, but the guards get there first and slam it (SLAM): the frame buckles, the
// golem on it splits; the twins arrive at a shut, broken door ("We can't get home!"). Then the guards turn on them
// (CHASE0): the twins flee down the road and duck into the alley, and the guards thunder past it and away east.
const SLAM = X('n-slam', 1.9), CHASE0 = X('l-cant-home', 3.4);
const SMASH = X('n-smash', 4.2), LAND = X('sg-us', -1.2), POWER = X('sg-us', 2.4);
// the hand-to-hand fight (ironFight.js) starts just after Raditz's "Impossible!" and ends with the heroes' crash (BUMP)
const FT0 = LEND('r-impossible') + .3, BUMP = FT0 + BUMP_S;
const BLAST = X('n-take-this', -.1), BLAST_HIT = X('n-take-this', .8), LASER_HIT = X('p-full-power', .95);
const RUN0 = X('p-problem', -.6), RUN1 = X('b-now', -.2);
// The chase: the twins run (about 2.8 m/s, a child's run) away from Nappa, west, south round the open ground and back
// north-east, Luxixi leading and Pipilu on her heels on the same line, so they never cross; Nappa (3.8 m/s) runs them
// down round the outside and is caught where Bull Demon King's beam will hold him. Ends: FIGHT.kidPEnd/kidLEnd/napEnd.
const CHASE_L = timed(RUN0, RUN1 - .3, [[30.0, 42.4], [31.4, 40.0], [31.2, 36.4], [33.6, 34.6], [37.4, 35.4], [38.6, 38.4], [37.4, 40.6], [35.4, 36.8]], { yaw: facing(35.7 - 35.4, 43.8 - 36.8) });
const CHASE_P = timed(RUN0 + .2, RUN1, [[32.6, 42.4], [31.6, 41.9], [31.4, 38.2], [31.8, 35.6], [34.2, 34.4], [37.0, 35.4], [37.4, 38.8], [32.2, 37.0]], { yaw: facing(35.7 - 32.2, 43.8 - 37) });
const CHASE_N = timed(RUN0 + .5, RUN1, [[37.0, 49.4], [35.6, 45.2], [31.6, 42.6], [31.6, 39.8], [31.8, 36.2], [34.4, 35.0], [37.4, 36.2], [37.8, 39.6], [36.4, 42.4], [34.8, 43.4]], { yaw: facing(38.5 - 34.8, 52.5 - 43.4) });
const COMBO = X('n-combined', 2.2), BEAM_REACH = X('n-combined', 3), COMBO_HIT = X('n-combined', 7.4), PEACE = X('n-peace', 1.5);
const FIGHT = { napHome: [38, 60.6, 2.4], radHome: [43.8, 61, 2.8], vineHome: [38.4, 53], oxHome: [41.8, 53.2],
  vineDuel: [39, 52], napDuel: [37, 57.4, 1.6], duelMid: [38, 54.7], oxAir: [46, 50.5, 6.8], radAir: [43.5, 55.5, 7.8], airMid: [44.8, 53, 7.3],
  bump: [41.0, 52.2], napBlast: [44.5, 58.4, 3.0], napNear: [37.0, 49.4], radNear: [38, 50.5, 1.2], napEnd: [34.8, 43.4], radEnd: [36.6, 44.2, .8], hit: [35.7, 43.8],
  kidPHide: [32.6, 42.4], kidLHide: [30.0, 42.4], kidPEnd: [32.2, 37], kidLEnd: [35.4, 36.8] };
// The twins' shots: "Divine Laser, full power!" charges Pipilu's gun (CHARGE0..LASER_HIT) and fires a thick beam into
// Nappa's back (LASER_HIT..LASER_END), then two bolts; "And we've got two guns!" — both fire, turn about. A bolt flies at
// BOLT_SPEED from the muzzle and bursts where it lands (an entry in IMPACTS: light, sparks, a little shake).
const CHARGE0 = X('p-full-power', .3), LASER_END = X('p-full-power', 1.6), BOLT_SPEED = 40;
const NAP_HIT = [FIGHT.napNear[0], G0 + 1.8, FIGHT.napNear[1]];
const LASER_BOLTS = [[X('p-full-power', 1.85), 'P'], [X('p-full-power', 2.15), 'P'], ...[.35, .6, .85, 1.1, 1.35, 1.6, 1.85].map((k, i) => [X('l-two-guns', k), i % 2 ? 'P' : 'L'])]
  .map(([t0, who], i) => { const [hx, hz] = who === 'P' ? FIGHT.kidPHide : FIGHT.kidLHide, to = [NAP_HIT[0] + ((i * 37) % 7 - 3) * .06, NAP_HIT[1] + ((i * 13) % 5 - 2) * .1, NAP_HIT[2]];
    return { t0, who, to, t1: t0 + Math.hypot(to[0] - hx, to[2] - hz) / BOLT_SPEED }; });
/** The town montage ("Some cooked... some swept... some built: ten storeys in a single day"): COOK, SWEEP and BUILD
 *  are the starts of its three parts; towerBuilt(t) is how many floors stand (fractional while one drops into place). */
const COOK = X('n-montage', -.2), SWEEP = X('n-montage', 4.6), BUILD = X('n-montage', 8.8), FLOOR_T = .42;
const towerBuilt = t => clamp((t - BUILD - .3) / FLOOR_T, 0, 10);
// The flashback (the Diamond Golem's story), beat by beat with its words: golems and villagers together (V0); by day
// farming (V_FARM) and building (V_BUILD); by night driving off zombies (V_NIGHT, the light turns to night); the two
// strangers arrive (V_ARRIVE), play friends (V_FRIEND), then attack (V_ATTACK): the villagers run, two golems fight and
// are beaten down, and their energy is drained (V_DRAIN) through "Nappa, take more!" and "these iron things are great".
const V0 = X('d-long-ago', -.8), V_FARM = X('d-long-ago', 6.8), V_BUILD = X('d-long-ago', 10.4), V_NIGHT = X('d-long-ago', 13.2), V_PUNCH = X('d-long-ago', 16.4);
const V_ARRIVE = X('d-strangers', -.3), V_FRIEND = X('d-strangers', 5.0), V_ATTACK = X('d-strangers', 9.2), V_DRAIN = X('d-strangers', 12.2);
const V_FLEE = X('d-afraid', -.3), V_SHUT0 = X('d-afraid', 4.4), V_SHUT = X('d-afraid', 8.2);
const nightOf = t => clamp((t - V_NIGHT + .3) / .6) * (1 - clamp((t - V_ARRIVE + .5) / .6));
// the robots learn, then golems help (townHelpers)
const TEACH0 = X('n-teach', -.2), TEACH1 = X('n-teach', 3.4), TEACH2 = X('n-teach', 5.4), HELP0 = X('n-helpers', -.6), HELP1 = X('n-helpers', 4.4);
// the crowd: through Room 309's door (CROWD0), then marching down the town's street (MARCH0)
const CROWD0 = X('n-crowd', -1.0), MARCH0 = X('n-crowd', 2.6);
const FLIPS = [COOK + 1.2, COOK + 2.4, COOK + 3.5]; // the pan flipped: iron chunks fly out over the kitchen
const FP = ironFight({ vineHome: FIGHT.vineHome, oxHome: FIGHT.oxHome, napHome: FIGHT.napHome, radHome: FIGHT.radHome, bump: FIGHT.bump, napBlast: FIGHT.napBlast });
// ------------------------------------------------------------------ the throne room: the King's sword (FIGHT_SCENES.md)
// After "But we didn't do anything!" the King steps forward and chops down at the twins; they dive apart; the blade
// bites a quarter of a metre into the floor, which cracks, and sticks there while he tugs at it and bellows for the
// guards; it comes free just before the scene ends. The crack stays. The swing is solved so the tip meets the floor.
// the sword is in his right hand, about two metres to the side of him: he steps in and to his left so it lands between the twins
const SW0 = LEND('p-nothing') + .1, SW_STRIKE = SW0 + .62, SW_FREE = LEND('k-shut') - .25, KING_X1 = 42, KING_Z1 = 7.6, CHOP = 1.8;
const TIP = new T.Vector3();
/** Stuck: his sword arm and body hold the pose of the blow (so the tip cannot move); the tugging is in his legs and head. */
const STUCK = { lean: .3, armL: [1.1, .05], elbowL: .4, crouch: 0, legL: .45, kneeL: .45, legR: -.35 };
/** The King with his sword arm at `theta` and the wrist turned `wrist` down; returns the blade's tip. */
function kingSword(t, x, z, theta, wrist, q = {}, w = null) {
  if (w) act(king, { ...w, x, z }, t, { armR: [theta, .12], elbowR: .15, ...q }); // walking (a route sample)
  else at(king, x, z, x, 14, t, { armR: [theta, .12], elbowR: .15, ...q });
  king.props.sword.rotation.x = -Math.PI / 2 - wrist; king.updateMatrixWorld(true);
  return king.props.sword.localToWorld(TIP.set(0, 2.36, 0));
}
/** The arm angle that puts the tip `depth` below the floor (the tip rises as the arm does). */
function chopAngle(t, x, z, q = {}, depth = .25) {
  let lo = -.8, hi = 2.6;
  for (let i = 0; i < 14; i++) { const mid = (lo + hi) / 2, p = kingSword(t, x, z, mid, CHOP, q); if (p.y < G(p.x, p.z) - depth) lo = mid; else hi = mid; }
  return lo;
}
const SW_BITE = (() => { const th = chopAngle(0, KING_X1, KING_Z1, STUCK); return kingSword(0, KING_X1, KING_Z1, th, CHOP, STUCK).clone(); })();
const STONE = [0x8a8d92, 0x6e7176, 0xa4a7ac];
// the crack the blade leaves: dark splits running out from where it bit
const swordCrack = new T.Group(); scene.add(swordCrack); swordCrack.position.set(SW_BITE.x, G(SW_BITE.x, SW_BITE.z) + .012, SW_BITE.z);
{ const dark = new T.MeshStandardMaterial({ color: 0x1c1d20, roughness: 1 }); let r = 7; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647;
  const hole = new T.Mesh(new T.PlaneGeometry(.5, .14), dark); hole.rotation.x = -Math.PI / 2; swordCrack.add(hole);
  for (let i = 0; i < 9; i++) { let x = 0, z = 0, a = i / 9 * Math.PI * 2 + rnd() * .5; for (let k = 0; k < 4; k++) { const len = .22 + rnd() * .25, m = new T.Mesh(new T.PlaneGeometry(.035, len), dark); m.rotation.set(-Math.PI / 2, 0, -a); m.position.set(x + Math.sin(a) * len / 2, 0, z + Math.cos(a) * len / 2); swordCrack.add(m); x += Math.sin(a) * len; z += Math.cos(a) * len; a += (rnd() - .5) * .9; } } }

// ------------------------------------------------------------------ the tunnel: skeleton archers, arrows, the minecart
// Three skeletons stand on the rails and shoot; the arrows fly and stick in the wooden posts the twins crouch behind
// and in the floor in front of them; Luxixi, crouching by the lever, bumps it; the minecart rolls down the rails and
// bowls the three over one by one, each thrown past the cart onto the chamber floor.
const ARROW_T0 = L('l-cover'), CART_T0 = X('p-minecart', -2.2), CART_X0 = -62, CART_X1 = -53.4;
const SKEL = [[-56.8, 25.7], [-55.6, 26.0], [-54.4, 26.3]], SKEL_LAND = [[-51.8, 25.0], [-51.0, 26.0], [-50.4, 27.0]];
const cartX = t => lerp(CART_X0, CART_X1, ease(clamp((t - CART_T0) / 1.4)));
// when the cart's front (0.7 m ahead of its centre) reaches each skeleton
const SKEL_HIT = SKEL.map(([sx]) => { for (let t = CART_T0; t < CART_T0 + 2; t += .005) if (cartX(t) + .7 >= sx - 1.0) return t; return CART_T0 + 1.4; });
const ARROW_SHOTS = [[0, 0, [-58.97, 1.7, 24.5]], [1, .15, [-58.97, 1.1, 28.6]], [2, .3, [-58.3, 0, 25.1]], [0, 1.1, [-58.97, 2.0, 28.3]],
  [1, 1.25, [-58.97, .8, 24.3]], [2, 1.4, [-58.97, 1.5, 24.8]], [0, 1.95, [-58.2, 0, 27.6]], [2, 2.05, [-58.97, 2.3, 28.7]]].map(([who, dt, [x, h, z]]) => {
  const [sx, sz] = SKEL[who], from = v(sx - .35, G(sx, sz) + 1.35, sz), to = v(x, G(x, z) + h, z), len = from.distanceTo(to);
  return { who, t0: ARROW_T0 + dt, t1: ARROW_T0 + dt + len / 18, from, to, floor: h === 0 };
});
const flying = ARROW_SHOTS.map(() => { const a = new T.Group(); scene.add(a); part(a, [.03, .03, .5], [0, 0, .25], '#6b4a2c'); part(a, [.08, .01, .1], [0, 0, .46], '#f2f2f2'); part(a, [.05, .05, .06], [0, 0, .02], '#9aa0a6'); return a; });
const BONE = [0xd8d6cf, 0xbab7ae];

const IRONS = [0xd6d1c4, 0xa8a294, 0xc4c0b6, 0x8a867c], ROAD = [0x9a9a9a, 0xb8b8b8, 0x7c7f84], GOLD = [0xffd27a, 0xfff0c0, 0xffb040], FIRE = [0xffa060, 0xffe0a0, 0xff7040];
const ground1 = (x, z, o = {}) => ({ at: [x, G0 + .1, z], count: 12, speed: [2, 5], dir: [0, 1, 0], spread: .85, size: [.12, .28], colors: ROAD, life: 1e4, spin: [3, 12], ...o });
const IMPACTS = [
  // the town gate: punched in from outside, its iron flies into the town and stays where it falls
  { t: SMASH, at: [40.5, G0 + 3.5, 68.2], shake: .35, flash: .55, light: [0xffe0b0, 900], ball: 1.2,
    chunks: [1.5, 4, 6.5].map((y, i) => ({ at: [40.5, G0 + y, 68], count: 16, speed: [3, 9], dir: [0, .35, -1], spread: .4, size: [.3, .75], colors: IRONS, life: 1e4, seed: 11 + i, spin: [2, 9] })),
    sparks: { count: 60, colors: FIRE, speed: [5, 12], dir: [0, .4, -1], spread: .5 } },
  // the two heroes land from the sky
  { t: LAND, at: [38.4, G0 + .1, 53], shake: .25, flash: .2, light: [0xffd27a, 300], ring: true, chunks: [ground1(38.4, 53, { seed: 21 })] },
  { t: LAND + .12, at: [41.8, G0 + .1, 53.2], shake: .2, flash: .1, light: [0xffd27a, 300], ring: true, chunks: [ground1(41.8, 53.2, { seed: 22 })] },
  // they power up
  { t: POWER, at: [40.1, G0 + .2, 53.1], shake: .15, flash: .35, light: [0xffd27a, 500], ring: true, sparks: { count: 50, colors: GOLD, speed: [3, 7], dir: [0, 1, 0], spread: .7 } },
  // the King's sword bites into the floor, and comes free
  { t: SW_STRIKE, at: [SW_BITE.x, G(SW_BITE.x, SW_BITE.z) + .15, SW_BITE.z], shake: .3, flash: .25, light: [0xfff0d0, 400], ring: true, ball: .45,
    chunks: [{ at: [SW_BITE.x, G(SW_BITE.x, SW_BITE.z) + .1, SW_BITE.z], count: 16, speed: [2, 5], dir: [0, 1, 0], spread: .7, size: [.06, .18], colors: STONE, life: 1e4, seed: 81, spin: [3, 12] }],
    sparks: { count: 24, colors: [0xffffff, 0xfff0c0], speed: [3, 7], spread: .8 } },
  { t: SW_FREE, at: [SW_BITE.x, G(SW_BITE.x, SW_BITE.z) + .15, SW_BITE.z], shake: .1, flash: 0, light: [0xfff0d0, 120],
    chunks: [{ at: [SW_BITE.x, G(SW_BITE.x, SW_BITE.z) + .1, SW_BITE.z], count: 6, speed: [1.5, 3.5], dir: [0, 1, 0], spread: .6, size: [.05, .14], colors: STONE, life: 1e4, seed: 82, spin: [3, 12] }] },
  // each arrow thunks into a post or the floor; the cart hits each skeleton
  ...ARROW_SHOTS.map((a, i) => ({ t: a.t1, at: a.to.toArray(), shake: .02, flash: 0, light: [0xffe0b0, 30],
    chunks: [{ at: a.to.toArray(), count: 3, speed: [1, 2.5], dir: [0, 1, 0], spread: .8, size: [.03, .07], colors: a.floor ? STONE : [0x8a6a44, 0x6b4a2c], life: 1e4, seed: 90 + i, spin: [5, 15] }] })),
  ...SKEL.map(([sx, sz], i) => ({ t: SKEL_HIT[i], at: [sx, G(sx, sz) + 1, sz], shake: .12, flash: .05, light: [0xfff0d0, 120], ball: .3,
    chunks: [{ at: [sx, G(sx, sz) + 1, sz], count: 5, speed: [2, 4], dir: [1, .6, 0], spread: .6, size: [.04, .1], colors: BONE, life: 1e4, seed: 100 + i, spin: [5, 15] }] })),
  // the fight, blow by blow (ironFight.js): every blow that lands, the bind's blast, the craters, the heroes' crash
  ...fightImpacts(FP, FT0, G, { GOLD, FIRE, ROAD }),
  // Nappa's blast lands on them
  { t: BLAST_HIT, at: [FIGHT.bump[0], G0 + .3, FIGHT.bump[1]], shake: .45, flash: .7, light: [0xffd090, 900], ring: true, ball: 1.4,
    chunks: [{ at: [FIGHT.bump[0], G0 + .3, FIGHT.bump[1]], count: 34, speed: [3, 8], dir: [0, 1, 0], spread: .7, size: [.15, .4], colors: ROAD, life: 1e4, seed: 51, spin: [3, 14] }],
    sparks: { count: 60, colors: FIRE, speed: [4, 11], spread: .9 } },
  // each laser bolt bursts on Nappa
  ...LASER_BOLTS.map(b => ({ t: b.t1, at: b.to, shake: .03, flash: .06, light: [b.who === 'P' ? 0x7fd8ff : 0xff8ad8, 160], ball: .22, sparks: { count: 10, colors: b.who === 'P' ? [0x7fd8ff, 0xd0f4ff] : [0xff8ad8, 0xffe0f4], speed: [2, 5], spread: .8 } })),
  // the kitchen golem's pan, flipped: iron chunks (not pancakes) fly out and clatter over the floor
  ...FLIPS.map((ft, i) => ({ t: ft, at: [SITES.town.kitchen[0] + .3, G0 + 2.1, SITES.town.kitchen[1] - 3.1], shake: 0, flash: 0, light: [0xffb060, 40],
    chunks: [{ at: [SITES.town.kitchen[0] + .3, G0 + 2.1, SITES.town.kitchen[1] - 3.1], count: 7, speed: [2, 4], dir: [0, 1, .5], spread: .9, size: [.08, .18], colors: [0xa8adb4, 0x8a8f96, 0xc8a080], life: 1e4, seed: 140 + i, spin: [4, 12] }] })),
  // the twins' laser in Nappa's back
  { t: LASER_HIT, at: [FIGHT.napNear[0], G0 + 1.8, FIGHT.napNear[1]], shake: .08, flash: .15, light: [0x7fd8ff, 300], ball: .35, sparks: { count: 24, colors: [0x7fd8ff, 0xd0f4ff], speed: [3, 7], spread: .8 } },
  // the golden beam reaches them, and holds
  { t: BEAM_REACH, at: [35.7, G0 + 2.2, 43.8], shake: .3, flash: .3, light: [0xffd27a, 600], ball: .9, sparks: { count: 50, colors: GOLD, speed: [3, 9], spread: 1 } },
  // the Bull Demon charge: everything at once
  { t: COMBO_HIT, at: [35.7, G0 + 2.2, 43.8], shake: .65, flash: 1, light: [0xffd27a, 1400], ring: true, ball: 2.2,
    chunks: [{ at: [35.7, G0 + .2, 43.8], count: 30, speed: [4, 10], dir: [0, 1, 0], spread: .8, size: [.15, .45], colors: ROAD, life: 1e4, seed: 61, spin: [3, 14] }],
    sparks: { count: 140, colors: GOLD, speed: [6, 16], spread: 1 } },
].sort((a, b) => a.t - b.t);
// the fight's own effects: shockwave rings along each blow, smears, speed lines, craters and skid marks
const FX = fightEffects(scene, FP, G, FT0);

D.expressions('pipilu', [[0, 'curious'], [X('p-serious'), 'thinking'], [X('p-push'), 'determined'], [X('both-whoa'), 'shock'], [X('p-where'), 'pained'], [X('l-all-iron'), 'excited'], [X('g-alert'), 'surprised'], [X('p-brains'), 'stern'],
  [X('k-who'), 'worried'], [X('p-nothing'), 'worried'], [X('n-slam'), 'shock'], [X('v-shh'), 'surprised'], [X('p-adventurers'), 'proud'], [X('v-ingot'), 'shock'], [X('n-tunnel'), 'curious'], [X('p-skeletons'), 'shock'],
  [X('p-minecart'), 'surprised'], [X('p-knock'), 'determined'], [X('p-advanced'), 'sheepish'], [X('d-welcome'), 'surprised'], [X('d-afraid'), 'sad'], [X('p-find-out'), 'determined'], [X('n-gems'), 'excited'],
  [X('p-secret'), 'excited'], [X('p-help'), 'determined'], [X('p-hundred'), 'curious'], [X('n-day-one'), 'pained'], [X('p-coach'), 'knowing'], [X('n-super-golem'), 'excited'], [X('p-why-not-us'), 'sulk'], [X('p-lasers'), 'excited'],
  [X('a-danger'), 'shock'], [X('p-distract'), 'determined'], [X('p-squad'), 'proud'], [X('p-problem'), 'worried'], [X('n-combined'), 'excited'], [X('k-thanks'), 'happy'], [X('n-crowd'), 'happy'], [X('p-envy'), 'sheepish'], [X('n-helpers'), 'warm'], [X('p-smiling'), 'joy']]);
D.expressions('luxixi', [[0, 'curious'], [X('l-cant-smile'), 'thinking'], [X('l-together'), 'determined'], [X('both-whoa'), 'shock'], [X('l-all-iron'), 'excited'], [X('g-alert'), 'worried'], [X('l-trouble'), 'worried'],
  [X('l-humans'), 'calm'], [X('n-slam'), 'shock'], [X('l-cant-home'), 'cry'], [X('v-shh'), 'surprised'], [X('l-lunch'), 'sheepish'], [X('v-ingot'), 'surprised'], [X('l-ores'), 'excited'], [X('p-skeletons'), 'shock'], [X('l-switch'), 'sheepish'],
  [X('l-riddle'), 'thinking'], [X('l-protect'), 'warm'], [X('d-welcome'), 'surprised'], [X('d-afraid'), 'sad'], [X('l-no-wonder'), 'thinking'], [X('n-gems'), 'excited'], [X('l-know-them'), 'curious'], [X('l-finger'), 'worried'], [X('n-day-one'), 'pained'],
  [X('l-two-times'), 'worried'], [X('n-super-golem'), 'excited'], [X('l-cheer'), 'sulk'], [X('p-lasers'), 'excited'], [X('a-danger'), 'shock'], [X('l-pride'), 'knowing'], [X('l-two-guns'), 'proud'], [X('l-what-problem'), 'curious'], [X('p-faster'), 'shock'],
  [X('n-combined'), 'excited'], [X('k-thanks'), 'happy'], [X('l-robots'), 'knowing'], [X('n-helpers'), 'warm'], [X('p-smiling'), 'joy']]);
D.expressions('oldVine', [[0, 'calm'], [X('v-shh'), 'worried'], [X('v-two-worlds'), 'calm'], [X('v-deep'), 'worried'], [X('p-adventurers'), 'warm'], [X('v-ingot'), 'curious'], [X('v-coming'), 'determined'], [X('n-day-one'), 'pained'], [X('n-crowd'), 'calm'], [X('v-no-lunch'), 'proud'], [X('n-helpers'), 'warm'], [X('p-smiling', -.6), 'happy']]);
const FS = k => FT0 + k; // a moment of the fight
D.expressions('superGolem', [[0, 'determined'], [FS(0), 'stern'], [FS(12.1), 'shock'], [FS(12.6), 'pained'], [FS(14.9), 'stern'], [FS(16.3), 'pained'], [X('n-combined'), 'determined'], [X('n-peace'), 'warm']]);
D.expressions('ironKing', [[0, 'stern'], [X('k-shut'), 'stern'], [X('n-smash'), 'shock'], [X('n-tin-cans'), 'determined'], [X('k-thanks'), 'sad'], [X('k-thanks', 3), 'warm']]);
D.expressions('guard', [[0, 'stern']]);
D.expressions('diamond', [[0, 'calm'], [X('d-afraid'), 'sad'], [X('d-take'), 'warm']]);
D.expressions('bull', [[0, 'happy'], [X('b-those-two'), 'shock'], [X('b-saiyans'), 'stern'], [X('b-plan'), 'determined'], [X('b-heavier'), 'proud'], [X('n-day-one'), 'pained'], [X('b-hardship'), 'determined'], [X('b-warmup'), 'sheepish'], [X('b-limits'), 'determined']]);
D.expressions('bullSuper', [[0, 'excited'], [X('b-homework'), 'knowing'], [X('n-smash'), 'stern'], [FS(13.8), 'shock'], [FS(14.9), 'stern'], [FS(16.3), 'pained'], [X('b-now'), 'determined'], [X('n-peace'), 'joy']]);
D.expressions('nappa', [[0, 'greedy'], [X('n-transform'), 'shock'], [FS(1), 'greedy'], [FS(8.2), 'shock'], [FS(10.6), 'knowing'], [FS(12.4), 'greedy'], [X('n-take-this'), 'stern'], [X('n-who-dares'), 'shock'], [X('r-pests'), 'stern'], [X('n-combined'), 'shock']]);
D.expressions('raditz', [[0, 'knowing'], [X('r-impossible'), 'shock'], [FS(1), 'knowing'], [FS(3.95), 'shock'], [FS(6), 'stern'], [FS(11.1), 'knowing'], [X('r-pests'), 'stern'], [X('n-combined'), 'shock']]);
D.expressions('engineer', [[0, 'surprised']]); D.expressions('passerby', [[0, 'curious']]);
for (const r of robots) D.expressions(r.name, [[0, 'happy']]);

// ------------------------------------------------------------------ per-frame props
function reset(t) {
  for (const a of cast) a.userData.airborne = false;
  pan.visible = false;
  for (const k of [screen, heartGift, emeraldGift, ingot, laser, blast, napBlast, ...drain, ...AURAS, gunP, gunL, chopsticks, ...bolts, muzzleP, muzzleL]) k.visible = false;
  arrows.visible = false; // the arrows are shot now (directTunnel), not found already in the wall
  for (const a of flying) a.visible = false;
  for (const m of [...spiders, ...slimes]) m.visible = false; slimeLight.intensity = 0;
  broom.visible = false; tile.visible = tileHole.visible = false; hoe.visible = false; crate.visible = false; cart.visible = true;
  // the village wall: built in the flashback's building beat, standing from then on
  villageWall.forEach((b, k) => { const u = clamp((t - V_BUILD - .3 - k * .2) / .18); b.visible = u > 0; b.scale.setScalar(.4 + .6 * u); });
  // the ten-storey building: none before the montage builds it, all ten after
  const built = towerBuilt(t); towerFloors.forEach((f, k) => { const u = clamp(built - k); f.visible = u > 0; f.position.y = G0 + 1.5 + 3 * k + 1.2 * (1 - ease(u)); });
  swordCrack.visible = false; king.props.sword.rotation.x = -Math.PI / 2;
  torchP.intensity = torchL.intensity = 0; flash.intensity = 0;
  // the iron door: shut → pushed open with light (1) · slammed and cracked (3) · mended with both gems (6)
  const opening = clamp((t - X('both-whoa', -.6)) / 1.2), slam = t > SLAM, mended = t > X('n-gems', 2.2);
  // the door opens again, full of light, when the crowd of golems comes through it into the human world
  const crowdDoor = t > CROWD0 - .6 && t < MARCH0 ? clamp((t - CROWD0 + .6) / .5) : 0;
  door309.set({ open: t < X('p-where') ? ease(opening) * .55 : crowdDoor * .55, light: t < X('p-where') ? opening : crowdDoor, gems: mended ? 1 : 0 });
  const ajar = t > X('n-slam', -1.5) && t < SLAM;
  portal.set({ open: ajar ? .45 : 0, crack: slam && !mended ? 1 : 0, gems: mended ? 1 : 0, light: mended && t < X('n-dinner', -1) ? .12 * clamp((t - X('n-gems', 2.2)) / .6) : 0 });
  const dOpen = clamp((t - X('l-protect', 1.2)) / 2.5);
  dDoor.set({ glow: t > X('l-protect', .5) ? 1 : .15, open: ease(dOpen) });
  for (const c of scene.children) if (c.userData.crater) c.visible = t > X('n-day-one');
  crater.visible = t > X('n-day-one');
  lid.rotation.x = t > X('p-lasers', -1) ? -1.2 : 0;
  // the fight: the gate stands until it is punched; auras flicker (and flare when the heroes power up); each impact
  // lights the place it happens, with a ring along the ground and a ball of light; the blasts leave scorch marks
  gatePanel.visible = t < SMASH;
  FX.hide();
  const flare = t > POWER ? Math.exp(-(t - POWER) * 1.4) : 0, beaming = t > COMBO && t < COMBO_HIT + .6 ? .2 : 0;
  AURAS.forEach((a, i) => a.userData.update(t, Math.min(1, i < 2 ? flare + beaming : 0)));
  boom.intensity = beamLight.intensity = 0; ring.visible = ball.visible = charge.visible = false;
  const hit = IMPACTS.filter(e => t >= e.t && t < e.t + 1.2).at(-1);
  if (hit) {
    const dt = t - hit.t; boom.color.set(hit.light[0]); boom.position.set(hit.at[0], hit.at[1] + .6, hit.at[2]); boom.intensity = hit.light[1] * .35 * Math.exp(-dt * 7);
    if (hit.ring && dt < .7) { ring.visible = true; ring.position.set(hit.at[0], G(hit.at[0], hit.at[2]) + .08, hit.at[2]); ring.scale.setScalar(.5 + dt * 13); ring.material.opacity = .85 * (1 - dt / .7); }
    if (hit.ball && dt < .25) { ball.visible = true; ball.position.set(...hit.at); ball.scale.setScalar(hit.ball * .7 * (.35 + dt * 4)); ball.material.opacity = .55 * (1 - dt / .25); }
  }
  scorch[0].visible = t > BLAST_HIT; scorch[0].position.set(FIGHT.bump[0], G(...FIGHT.bump) + .015, FIGHT.bump[1]);
  scorch[1].visible = t > COMBO_HIT; scorch[1].position.set(FIGHT.hit[0], G(...FIGHT.hit) + .015, FIGHT.hit[1]); scorch[1].scale.setScalar(1.4);
}

// ------------------------------------------------------------------ the scenes
function directRoom(t) {
  // the crowd of golems comes through the door (n-crowd): out of its light one after another, into Room 309
  if (t > CROWD0 - 1) {
    guards.slice(5).forEach((g, i) => { const t0 = CROWD0 + i * .85; if (t < t0) return; const end = [[-54.4, -59.8], [-51.6, -60.0], [-54.6, -62.0], [-51.4, -62.2], [-53.0, -63.6]][i]; go(g, [[t0, -53, -65.5], [t0 + 2.6, ...end, { yaw: S }]], t); });
    return;
  }
  // The twins come in from the south, stop before the fourth door to look at it, then step up to it and push it
  // together, hands on the door. When it opens, the light pulls them in and they are gone.
  const DOOR_Z = -65.75, stand = DOOR_Z + 1.75, push = DOOR_Z + .85; // hands on the door, bodies off it
  const pull = clamp((t - X('both-whoa', -.4)) / 1.5);
  if (pull >= .92) return; // into the light: gone
  // they walk in side by side, turn to face the door, and later each walks the last step up to it to push
  const wP = walk(kidP, [[1.5, -60.5, -55.2], [12.6, -53.7, stand, { yaw: N }], [X('p-push', -1.1), -53.7, stand], [X('p-push', -.2), -53.7, push]])(t);
  const wL = walk(kidL, [[1.5, -59.2, -55.0], [12.8, -52.3, stand - .15, { yaw: N }], [X('l-together', -1.0), -52.3, stand - .15], [X('l-together', -.2), -52.3, push]])(t);
  const stepP = clamp((t - X('p-push', -.6)) / .4), stepL = clamp((t - X('l-together', -.6)) / .4);
  const handsOn = { armL: [1.5, .08], armR: [1.5, -.08], elbowL: .35, elbowR: .35, lean: .18, crouch: .06 };
  const qP = stepP > .5 ? { ...handsOn } : { look: t > X('p-iron-door', -.6) ? door309.group : undefined, lookAmt: .5 };
  const qL = stepL > .5 ? { ...handsOn } : { look: t > X('l-cant-smile', -.4) && t < X('p-push', -1) ? kidP : door309.group, lookAmt: .5 };
  if (t > X('p-push', .2) && stepL < .5) Object.assign(qL, { look: kidP, lookAmt: .8 });
  // pulled in: leaning into the light, arms flung back, lifted off their feet and drawn through the doorway
  if (pull > 0) for (const q of [qP, qL]) Object.assign(q, { lean: .5 * pull, armL: [-.9 * pull + 1.2 * (1 - pull), -.4], armR: [-.9 * pull + 1.2 * (1 - pull), .4], elbowL: .2, elbowR: .2, legR: -.6 * pull, kneeR: .9 * pull });
  // drawn into the doorway, which holds the light, and gone there: not on into the wall behind it
  const dz = pull * pull * .75, lift = pull * .35;
  act(kidP, { ...wP, z: wP.z - dz }, t, { ...qP, y: G(wP.x, wP.z) + lift });
  act(kidL, { ...wL, z: wL.z - dz }, t, { ...qL, y: G(wL.x, wL.z) + lift * .9 });
}
function directIron(t) {
  const [cx, cz] = SITES.iron.portal;
  // crowds of golems guard the road to the palace
  guards.slice(2).forEach((g, i) => { const s = i % 2 ? 1 : -1, z = 20 + Math.floor(i / 2) * 5; at(g, 40 + s * 4.6, z, 40, z, t, { armL: [.05, -.08], armR: [.05, .08] }); });
  if (t < X('n-slam', -1)) {
    // landed in a heap, then up and looking around
    const up = t > X('l-all-iron', -.4);
    if (!up) { at(kidP, cx - .6, cz - 2.6, cx, cz - 20, t, { sitFloor: 1, armR: [2.6, .3], elbowR: 2, headPitch: -.1 }); at(kidL, cx + .9, cz - 3.1, cx - 3, cz - 20, t, { kneel: 1, armL: [.8, -.2], armR: [.9, .2], lean: .3 }); }
    else {
      const look = t < X('g-alert', -1.5) ? [40, 9] : [40.1, 50.4];
      at(kidP, cx - .6, cz - 3.4, ...look, t, { look: t > X('g-alert', -1.5) ? guards[0] : undefined, armR: t > X('p-brains') && t < X('l-trouble') ? [1.3, .2, 0] : undefined, elbowR: t > X('p-brains') && t < X('l-trouble') ? 1.6 : undefined });
      at(kidL, cx + .8, cz - 3.6, ...look, t, { look: t > X('g-alert', -1.5) ? guards[0] : undefined, armL: t > X('l-all-iron') && t < X('n-iron') ? [2.3, -.3] : undefined });
    }
    // a guard sees them from the road, walks down to them and bends over them; after the cheeky answer it turns and
    // hurries off to the palace
    const comeT0 = X('n-iron', 1), comeT1 = X('g-alert', -1.3), come = clamp((t - comeT0) / (comeT1 - comeT0)), bend = clamp((t - comeT1) / .8);
    const leaveT = X('p-brains', 1.6), bent = t >= comeT1 && t < leaveT;
    // down the road to them, a bow over them, then round and off up the road at a golem's hurry
    go(guards[0], [[comeT0, 40.1, 36], [comeT1, 40.1, 50.4, { yaw: S }], [leaveT, 40.1, 50.4], [leaveT + 4, 40.1, 36]], t,
      bent ? { lean: .55 * bend * (1 - clamp((t - leaveT + .5) / .5)), headPitch: -.35 * bend, armL: [.3, -.1], armR: [.3, .1], look: kidP, lookAmt: .4 } : {});
    at(guards[1], 36, 24, 40, 24, t);
  } else if (t < X('n-dinner', -1)) {
    const mended = t > X('n-gems', -3);
    if (!mended) {
      // the twins run for the door (a child's run, ~2 m/s), too late: it is slammed (SLAM) before they get there
      const r0 = X('n-slam', -.6), r1 = X('n-slam', 3.6), atDoor = t > r1 + .3 && t < CHASE0, hidden = t > CHASE0 + 6.2;
      // the road from the door to the alley (the gap x 57-60 between the buildings at x 52-56 and 60-64, open to the south at
      // z 40), round the corner of the building at x 47-52 z 46-51 and the post at 47,40 (film-set-map.mjs: blocks, not rooms)
      const fleeP = [[cx - .7, cz - 3.2], [44.2, 49.4], [45.4, 45.0], [50, 42.4], [56.0, 41.6], [58.0, 40.6], [58.0, 36.6]], fleeL = [[cx + .7, cz - 3.4], [45.2, 49.8], [46.2, 45.4], [51, 43.2], [57.0, 42.4], [59.0, 40.9], [59.1, 37.2]];
      const hide = { crouch: .35, lean: .25, look: guards[0], lookAmt: .7 }; // in the alley's shadow, watching them pass
      // at the shut door: Pipilu pounds on it, both fists (nothing gives); Luxixi's hands fly to her mouth
      const pound = t > r1 + .5 && t < X('l-cant-home', -.3) ? Math.max(0, Math.sin((t - r1) * 9)) : -1;
      go(kidP, [[r0, 31.4, cz - 3.2], [r1, cx - .7, cz - 3.2, { yaw: N }], [r1 + .4, cx - .7, cz - 3.2], [r1 + .9, cx - .7, cz - 2.3], ...timed(CHASE0 + .5, CHASE0 + 6.2, [[cx - .7, cz - 2.3], ...fleeP.slice(1)], { yaw: S })], t,
        pound >= 0 ? { armL: [1.7 + .5 * pound, -.1], armR: [1.7 + .5 * (1 - pound), .1], elbowL: .6, elbowR: .6, lean: .2 } : atDoor ? { look: portal.group, lookAmt: .3 } : hidden ? hide : {});
      go(kidL, [[r0 + .2, 32.6, cz - 3.4], [r1 + .1, cx + .7, cz - 3.4, { yaw: N }], ...timed(CHASE0, CHASE0 + 5.9, fleeL, { yaw: S })], t, atDoor ? { headPitch: -.2, armL: [2.2, .35], armR: [2.2, -.35], elbowL: 2.3, elbowR: 2.3, lean: -.1 } : hidden ? hide : {});
      // the guards: a shove that slams the door (both hands on it, leaning in, driving off the back leg), standing clear
      // of its frame; then they turn on the twins and run after them, past the alley and away east
      const shove = clamp((t - (SLAM - .6)) / .6) * (1 - clamp((t - X('l-cant-home', 1.6)) / .3)), turned = t > X('l-cant-home', 1.6);
      const push = { armL: [1.5 * shove, -.1], armR: [1.5 * shove, .1], elbowL: .2, elbowR: .2, lean: .2 * shove, ...(turned ? {} : { crouch: 0, legL: .3 * shove, kneeL: .3 * shove, legR: -.4 * shove }) };
      const toKids = (x, z) => yawTo(x, z, cx, cz - 3.3);
      const smug = t > SLAM + .6 && t < X('l-cant-home', 1.5) ? CROSS : null; // arms folded, the job done
      go(guards[0], [[0, cx - 2.6, cz - 1, { yaw: yawTo(cx - 2.6, cz - 1, cx, cz - 1) }], [X('l-cant-home', 1.7), cx - 2.6, cz - 1, { yaw: toKids(cx - 2.6, cz - 1) }],
        ...timed(CHASE0 + 1.4, CHASE0 + 9, [[cx - 2.6, cz - 1], [42.6, 49.4], [43.4, 44.6], [50.0, 42.6], [57, 41.8], [62, 41.0], [68.5, 41.0]])], t, turned ? { armL: [.9, -.2], armR: [.9, .2] } : smug ?? push);
      go(guards[1], [[0, cx + 2.6, cz - 1, { yaw: yawTo(cx + 2.6, cz - 1, cx, cz - 1) }], [X('l-cant-home', 1.9), cx + 2.6, cz - 1, { yaw: toKids(cx + 2.6, cz - 1) }],
        ...timed(CHASE0 + 2.0, CHASE0 + 9.6, [[cx + 2.6, cz - 1], [45.2, 50.2], [45.9, 45.0], [51.0, 43.8], [57.6, 42.6], [62, 41.2], [66.0, 41.0]])], t, turned ? { armL: [.9, -.2], armR: [.9, .2] } : smug ?? push);
    } else {
      // the gems go into their sockets; Old Vine decides to come with them
      const place = t < X('v-coming');
      // "the Diamond Heart on the left, the Emerald Crystal on the right": each steps up, lifts the gem into its socket
      // and steps back to look
      const fitP = Math.sin(Math.PI * clamp((t - X('n-gems', .2)) / 1.6)), fitL = Math.sin(Math.PI * clamp((t - X('n-gems', 1.6)) / 1.6));
      const g0 = X('n-gems', -.6), toDoor = (x, z) => yawTo(x, z, cx, cz);
      go(kidP, [[g0, cx - .9, cz - 2.2, { yaw: toDoor(cx - .9, cz - 2.2) }], [g0 + .7, cx - .7, cz - 1.3, { yaw: toDoor(cx - .7, cz - 1.3) }], [X('n-gems', 2.2), cx - .7, cz - 1.3, { back: true }], [X('n-gems', 3.0), cx - .8, cz - 2.0, { yaw: toDoor(cx - .8, cz - 2) }]], t,
        place ? { armR: [.6 + 1.7 * fitP, 0], elbowR: .2 + .6 * (1 - fitP), armL: [.6 + 1.2 * fitP, 0], elbowL: .8 } : { look: vine, lookAmt: .8 });
      go(kidL, [[g0 + .4, cx + .9, cz - 2.3, { yaw: toDoor(cx + .9, cz - 2.3) }], [X('n-gems', 1.4), cx + .7, cz - 1.4, { yaw: toDoor(cx + .7, cz - 1.4) }], [X('n-gems', 3.4), cx + .7, cz - 1.4, { back: true }], [X('n-gems', 4.2), cx + .8, cz - 2.1, { yaw: toDoor(cx + .8, cz - 2.1) }]], t,
        place ? { armL: [.6 + 1.7 * fitL, 0], elbowL: .2 + .6 * (1 - fitL), armR: [.6 + 1.2 * fitL, 0], elbowR: .8 } : { look: vine, lookAmt: .8 });
      at(vine, cx + 2.8, cz - 4.2, cx, cz - 1.5, t, { look: t > X('v-coming', -.5) ? kidP : portal.group, lookAmt: .6 });
      at(guards[0], 40, 24, 40, 30, t); at(guards[1], 36, 24, 40, 24, t);
    }
  }
}
function directThrone(t) {
  const [kx, kz] = SITES.iron.throne, span = (t0, t1) => clamp((t - t0) / (t1 - t0));
  at(guards[0], 35.5, 10.5, 40, 10.5, t); at(guards[1], 44.5, 10.5, 40, 10.5, t);
  // the King: raises his sword at "strangers", walks in (three heavy paces while Pipilu is still talking), squares
  // up to the twins as he arrives and chops; the blade sticks in the floor; he tugs it free and steps back once
  const pin = kingPin ??= kingPinAt(SW_FREE - 1e-3); // where the last tug left him: the step back starts there
  king.props.sword.rotation.x = -Math.PI / 2; // working out the pin turns the blade down: carried as before
  const kw = walk(king, [[SW0 - 1.3, kx, kz + 1.5, { yaw: S }], [SW0 + .15, KING_X1, KING_Z1, { yaw: S }], [SW_FREE - .01, KING_X1, KING_Z1], [SW_FREE, +pin.x.toFixed(3), +pin.z.toFixed(3), { back: true }], [SW_FREE + .8, KING_X1, KING_Z1 - .5]], { turnTime: .3 })(t);
  const raise = span(X('k-strangers'), X('k-strangers', 1.2)), back = ease(span(SW_FREE, SW_FREE + .5));
  let { x, z } = kw;
  if (t < SW0) act(king, kw, t, { armR: [lerp(.45, 1.9, raise), .15], elbowR: .3 * raise, look: kidP, lookAmt: .5 });
  else if (t < SW_STRIKE - .12) { const k = ease(span(SW0, SW_STRIKE - .12)); kingSword(t, x, z, lerp(1.9, 3.1, k), 0, { lean: -.18 * k, armL: [lerp(0, 2.9, k), -.1], elbowL: .3 }, kw); }
  else if (t < SW_STRIKE) { const k = span(SW_STRIKE - .12, SW_STRIKE) ** 2, th = chopAngle(t, x, z, STUCK); kingSword(t, x, z, lerp(3.1, th, k), CHOP * k, { lean: .3 * k, armL: [lerp(2.9, 1.1, k), -.1], elbowL: .3, crouch: 0, legL: .45 * k, kneeL: .45 * k, legR: -.35 * k }); }
  else if (t < SW_FREE) {
    // stuck: both hands on the hilt, heaving back in jerks; the tip stays where it bit
    // breathing and bracing nudge his body: move him by whatever the tip moved, so it stays exactly where it bit
    const b = kingPinAt(t, x, z);
    kingSword(t, b.x, b.z, chopAngle(t, b.x, b.z, b.q), CHOP, b.q);
  } else {
    // free: from where the tug left his body (pinned to the stuck tip), settling back onto his feet and stepping back
    const k = ease(span(SW_FREE, SW_FREE + .35));
    kingSword(t, x, z, lerp(.9, 2.3, k), CHOP * (1 - k), { lean: -.3 * (1 - back * .6), armL: [.4, -.2] }, kw);
  }
  swordCrack.visible = t >= SW_STRIKE;
  // the twins: dive apart from the chop, land in a heap, scramble up and run out of the south gate
  const dive = ease(span(SW_STRIKE - .3, SW_STRIKE + .1)), up = span(SW_STRIKE + 1.3, SW_STRIKE + 1.8), run = span(SW_STRIKE + 1.8, SW_STRIKE + 4.2);
  const P0 = [39.2, 12.8], P1 = [37.3, 13.1], L0 = [40.9, 12.6], L1 = [42.8, 12.9], OUT_P = [39.3, 20.5], OUT_L = [40.8, 20.5];
  const pose = (kid, p0, p1, out, side) => {
    if (run > 0) go(kid, [[SW_STRIKE + 1.8, ...p1], [SW_STRIKE + 4.2, ...out]], t); // a sprint for the gate: about 3 m/s
    else if (dive > 0) { const p = mix2(p0, p1, dive); at(kid, p[0], p[1], kx, kz, t, up > 0 ? { kneel: 1 - up, lean: .3 * (1 - up), headRoll: side * .2 } : { sitFloor: dive, armL: [2.4 * (1 - dive), -.6], armR: [2.4 * (1 - dive), .6], headRoll: side * .25 * dive, look: king, lookAmt: .6 }); }
    else at(kid, ...p0, kx, kz, t, { look: king, lookAmt: .8 });
  };
  pose(kidP, P0, P1, OUT_P, -1); pose(kidL, L0, L1, OUT_L, 1);
}
/** The steps a fighter has taken since the fight began (cadence from its speed, cineGait.js), for its footwork. */
const fightGaits = new Map();
function fightSteps(a, leg) {
  let f = fightGaits.get(a.name); if (f) return f;
  const dt = 1 / 60, n = Math.ceil((BUMP_S + 3) / dt), steps = new Float32Array(n + 1);
  let s = 0;
  // the speed the body really goes (the path plus the blows' own offsets), not the path's alone
  for (let i = 1, q = FP.pose(a.name, 0); i <= n; i++) { const p = FP.pose(a.name, i * dt), v = Math.hypot(p.x - q.x, p.z - q.z) / dt; q = p; if (p.h < .25 && !p.lying && !p.blow && v < 5.5) s += gaitFor(v, leg).cadence * dt; steps[i] = s; }
  f = ft => { const u = clamp(ft / dt, 0, n), i = Math.floor(u), j = Math.min(n, i + 1); return steps[i] + (steps[j] - steps[i]) * (u - i); };
  fightGaits.set(a.name, f); return f;
}
let kingPin = null;
/** "Then came cave spiders, magma slimes and a gang of zombie miners..." — three quick chases in the tunnel, one cut
 *  each (time passes between them, so each starts where it needs to), then "at last" the diamond door at MONTAGE[3]. */
const MONTAGE = [X('n-monsters', -.4), X('n-monsters', 2.3), X('n-monsters', 4.9), X('n-monsters', 7.6)];
function tunnelMontage(t) {
  const [m0, m1, m2] = MONTAGE, E_ = facing(1, 0), W_ = facing(-1, 0);
  if (t < m1) {
    // cave spiders: the twins sprint east at the camera, two spiders scuttling after them, gaining
    go(kidP, [[m0, -80, 26.9], [m1, -71.6, 26.9]], t, { headYaw: Math.sin(t * 3) > .6 ? .9 : 0 });
    go(kidL, [[m0 + .15, -79.4, 25.6], [m1 + .1, -71.2, 25.6]], t);
    spiders.forEach((sp, i) => { const k = clamp((t - m0 - .3 * i) / (m1 - m0)), x = lerp(-86.5 - i * 1.4, -76.8 - i * 1.2, k), z = i ? 25.6 : 26.6;
      sp.visible = true; sp.scale.setScalar(1.5); sp.position.set(x, G(x, z), z); sp.rotation.y = E_; sp.userData.pose(x * 5, 1); });
    // a cold light on them, so they are seen in the dark behind the twins (whose torches point the other way)
    slimeLight.color.set(0x5ad0e0); slimeLight.position.set(spiders[0].position.x + 1.5, G0 + 2.2, 26); slimeLight.intensity = 14;
  } else if (t < m2) {
    // magma slimes: side-on, the twins dash across, the slimes hopping after them, glowing
    go(kidP, [[m1, -79.6, 26.9], [m2, -70.4, 26.9]], t);
    go(kidL, [[m1 + .2, -78.8, 25.6], [m2 + .1, -70.0, 25.6]], t);
    slimes.forEach((sl, i) => { const k = clamp((t - m1 - .25 * i) / (m2 - m1)), x = lerp(-85 - i * 1.3, -76.5 - i, k), z = [26.2, 25.0, 27.4][i];
      const hop = Math.abs(Math.sin((t - m1) * Math.PI / .45 + i)), sq = 1 - .25 * (1 - hop) ** 4;
      sl.visible = true; sl.position.set(x, G(x, z) + .9 * hop, z); sl.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); sl.rotation.y = E_; });
    const lead = slimes[0].position; slimeLight.color.set(0xff6a1a); slimeLight.position.set(lead.x, lead.y + 1, lead.z); slimeLight.intensity = 26;
  } else {
    // zombie miners: walking on, the twins meet three of them shambling at them, arms out; they stop dead, spin round
    // and bolt back the way they came
    go(kidP, [[m2, -76.2, 26.9], [m2 + 1.0, -74.6, 26.9, { yaw: W_ }], [m2 + 1.45, -74.6, 26.9], [m2 + 2.7, -78.6, 26.9]], t, t > m2 + .8 && t < m2 + 1.5 ? { headPitch: .2 } : {});
    go(kidL, [[m2, -75.8, 25.6], [m2 + 1.0, -74.2, 25.6, { yaw: W_ }], [m2 + 1.55, -74.2, 25.6], [m2 + 2.7, -77.9, 25.6]], t);
    zombies.forEach((zb, i) => go(zb, [[m2, -67.2 - (i % 2) * .6, [25.2, 26.4, 27.6][i]], [m2 + 4, -71.2 - (i % 2) * .6, [25.2, 26.4, 27.6][i]]], t, { armL: [1.5, -.1], armR: [1.4, .1], elbowL: .2, elbowR: .2, headRoll: .15 * Math.sin(t * 2 + i), lean: .1 }));
  }
}
/** "The golems taught robots to understand people's feelings, to help the elderly and look after children. Little by
 *  little, the robots grew wiser too." / "The iron golems went from guards of war to humanity's best helpers." A golem
 *  shows two robots how to help an old villager; then the robots do it themselves, one walking him along, one playing
 *  with a child; then golems helping people in the street: a child on a golem's shoulders, a crate carried for the old man. */
function townHelpers(t) {
  const old = villagers[2], span = (a, b) => clamp((t - a) / (b - a)), oldWalk = { lean: .35, headPitch: -.15, armR: [.5, .35], elbowR: .4 };
  if (t < TEACH1) {
    // the lesson: the golem offers the old villager its arm and walks him along; the robots watch, nodding
    go(guards[4], [[TEACH0, 70.6, -45.6], [TEACH1, 72.4, -47.6]], t, { armL: [.95, -.55], elbowL: .7, look: old, lookAmt: .5 });
    go(old, [[TEACH0, 69.6, -45.0], [TEACH1, 71.4, -47.0]], t, oldWalk);
    robots.forEach((r, i) => at(r, 74.6 + i * 1.3, -44.6 + i * .4, 71.4, -46.4, t, { look: guards[4], lookAmt: .7, headPitch: .14 * Math.sin(t * 3.4 + i) }));
  } else if (t < HELP0) {
    // the robots do it: one walks the old villager on; the other swings the child up high, and the child laughs and,
    // set down, jumps for joy around it
    go(robots[0], [[TEACH1, 72.0, -45.4], [HELP0, 74.4, -48.8]], t, { armL: [.95, -.55], elbowL: .7, look: old, lookAmt: .5 });
    go(old, [[TEACH1, 71.0, -44.9], [HELP0, 73.4, -48.4]], t, oldWalk);
    const lift = t < TEACH2 ? Math.max(0, Math.sin((t - TEACH1) * 2.4)) : 0, hop = t > TEACH2 ? Math.abs(Math.sin((t - TEACH2) * 5)) : 0;
    at(robots[1], 75.6, -45.6, 74.4, -45.6, t, { armL: [1.5 + 1.1 * lift, -.1], armR: [1.5 + 1.1 * lift, .1], elbowL: .2, elbowR: .2, lean: .1 });
    child.userData.airborne = lift > 0 || hop > 0;
    still(child, 74.85 - (t > TEACH2 ? .3 : 0), -45.6, facing(1, 0), t, { y: G(74.8, -45.6) + .55 * lift * 1.6 + .35 * hop, armL: [2.6, -.4], armR: [2.6, .4], elbowL: .2, elbowR: .2, legL: .3 * hop, legR: -.3 * hop });
    at(guards[4], 69.0, -44.6, 74.4, -46.4, t, { look: robots[1], lookAmt: .6, ...CROSS }); // watching from behind them, out of the robots' way
  } else {
    // golems as helpers: a child riding a golem's shoulders, a crate carried for the old villager
    const ride = walk(guards[5], [[HELP0, 67.8, -49.6], [HELP1 + .5, 73.6, -52.6]])(t);
    act(guards[5], ride, t, { armL: [2.7, -.35], armR: [2.7, .35], elbowL: .5, elbowR: .5 });
    child.userData.airborne = true; // on the golem's shoulders
    still(child, ride.x, ride.z, ride.yaw, t, { y: G(ride.x, ride.z) + 2.25, sit: true, seat: G(ride.x, ride.z) + 2.5, armL: [2.6 + .3 * Math.sin(t * 6), -.5], armR: [2.6 + .3 * Math.sin(t * 6 + 1), .5], elbowL: .2, elbowR: .2 });
    go(guards[6], [[HELP0 + .3, 69.0, -46.8], [HELP1 + .5, 74.2, -49.4]], t, { armL: [1.25, -.25], armR: [1.25, .25], elbowL: .5, elbowR: .5 });
    guards[6].updateMatrixWorld(true); const hl = guards[6].handL.getWorldPosition(v(0, 0, 0)), hr = guards[6].handR.getWorldPosition(v(0, 0, 0));
    crate.visible = true; crate.position.copy(hl).add(hr).multiplyScalar(.5); crate.position.y += .1; crate.rotation.y = guards[6].rotation.y;
    go(old, [[HELP0 + .3, 68.4, -45.6], [HELP1 + .5, 73.4, -48.4]], t, { ...oldWalk, look: guards[6], lookAmt: .5 });
    robots.forEach((r, i) => at(r, 76.6 + i * 1.4, -46.4, 73, -49, t, { armR: [2.4 + .2 * Math.sin(t * 7 + i), .3], elbowR: .3 })); // waving
  }
}
/** Where the King's body stands at t while the sword is stuck, so its tip stays exactly where it bit. */
function kingPinAt(t, x = KING_X1, z = KING_Z1) {
  const heave = Math.max(0, Math.sin((t - SW_STRIKE) * 7)) ** 2, q = { ...STUCK, legR: -.35 - .35 * heave, kneeR: .5 * heave, headPitch: -.3 * heave, headRoll: .12 * Math.sin(t * 23) * heave };
  let bx = x, bz = z;
  for (let i = 0; i < 2; i++) { const th = chopAngle(t, bx, bz, q), p = kingSword(t, bx, bz, th, CHOP, q); bx -= p.x - SW_BITE.x; bz -= p.z - SW_BITE.z; }
  return { x: bx, z: bz, q };
}
const mix2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
function directAlley(t) {
  const [ax, az] = SITES.iron.alley;
  const offer = t > X('v-ingot', -.4) && t < X('p-never-mind', 1);
  at(vine, ax + .5, az - 2.6, ax + .5, az + 3, t, { look: kidL, lookAmt: .5, lean: .15, headPitch: -.2, armR: offer ? [1.3, .05] : t < X('v-two-worlds') ? [2.0, .3] : undefined, elbowR: offer ? .4 : t < X('v-two-worlds') ? 2.2 : undefined });
  if (offer) { vine.updateMatrixWorld(true); vine.handR.getWorldPosition(ingot.position); ingot.position.y += .12; ingot.visible = true; ingot.rotation.y = vine.rotation.y; }
  at(kidP, ax - .9, az + .6, ax + .5, az - 2.6, t, { look: vine, lookAmt: .9, armR: t > X('p-never-mind') ? [1.2, .5] : undefined, elbowR: t > X('p-never-mind') ? .3 : undefined });
  at(kidL, ax + 1.0, az + .8, ax + .5, az - 2.6, t, { look: offer ? ingot : vine, lookAmt: .9 });
}
function directTunnel(t) {
  torchP.intensity = torchL.intensity = 14;
  if (t < X('n-monsters', -.4)) { // the cut to the diamond door (time passes there: "then came cave spiders...")
    // walking east along the rails with flashlights; skeletons; Luxixi throws the switch; the cart bowls them over
    // they walk east side by side, each on the side of the rails of the post they will run to: Luxixi (north, the
    // lever's wall) and Pipilu (south), so the dash never crosses their paths. Then they stop at the skeletons, sprint
    // for the two wooden posts at x −60 (hands over their heads), crouch behind them, and step out once the cart has
    // bowled the skeletons over.
    const w0 = X('n-tunnel', -1.5), w1 = X('n-tunnel', 10.5), d0 = X('p-skeletons', .4), d1 = X('l-cover', .2);
    const up = clamp((t - CART_T0 - 1.3) / .3), out0 = CART_T0 + 1.6, out1 = CART_T0 + 2.5;
    const routeP = [[w0, -80, 26.9], [w1, -66.5, 26.9], [d0, -66.5, 26.9], [d1, -60.7, 28.4, { yaw: E }], [out0, -60.7, 28.4], [out1, -60.6, 27.4, { yaw: facing(5.6, -1.4) }]];
    const routeL = [[w0, -78.9, 25.6], [w1, -65.4, 25.6], [d0 + .1, -65.4, 25.6], [d1, -61.4, 24.6, { yaw: E }], [out0 + .2, -61.4, 24.6], [out1 + .2, -61.2, 25.5, { yaw: facing(6.2, .5) }]];
    const hiding = t > d1 && t < out0, dashing = t > d0 && t < d1;
    const flinch = ARROW_SHOTS.some(a => t > a.t1 && t < a.t1 + .25), cr = 1 - up;
    const duck = { armL: [2.4, -.4], armR: [2.4, .4], elbowL: 2, elbowR: 2 }; // hands over the head while running
    go(kidP, routeP, t, dashing ? duck : hiding || t > d1 ? { crouch: .45 * cr, lean: .35 * cr, ...(up < 1 ? { armL: [2.5, -.4], armR: [2.5, .4], elbowL: 2.1, elbowR: 2.1 } : {}), headPitch: flinch ? .4 : .15, look: t > X('p-minecart', -1.5) ? cart : undefined, lookAmt: .6 }
      : { armL: [1.2, .1], elbowL: .4, look: t > X('p-skeletons', -.3) ? skeletons[0] : undefined });
    go(kidL, routeL, t, dashing ? duck : hiding || t > d1 ? { crouch: .45 * cr, lean: .35 * cr, armR: t > X('l-cover', .3) && t < X('p-minecart') ? [1.5, -.6] : [1.6, .3], elbowR: .4, armL: [2.4, -.3], elbowL: 2, headPitch: flinch ? .35 : .1 }
      : { armL: [1.2, -.1], elbowL: .4, armR: t > X('l-ores') && t < X('p-skeletons') ? [1.7, .3] : undefined, headYaw: t > X('l-ores', -.3) && t < X('p-skeletons') ? -.7 : undefined });
    cart.position.x = cartX(t);
    // the skeletons shoot (draw, loose, draw again) until the cart comes; then each is thrown over it, tumbling
    skeletons.forEach((s, i) => {
      const [sx, sz] = SKEL[i], [lx, lz] = SKEL_LAND[i], hitT = SKEL_HIT[i];
      if (t < hitT) {
        const last = ARROW_SHOTS.filter(a => a.who === i && a.t0 <= t).at(-1), since = last ? t - last.t0 : 9, drawn = since < .12 ? 0 : clamp((since - .3) / .5);
        const tgt = (ARROW_SHOTS.find(a => a.who === i && a.t0 > t) ?? last ?? ARROW_SHOTS[i]).to;
        const aiming = t > X('p-skeletons', -1.2);
        // an archer stands side-on, the bow shoulder (left) to the target, the bow arm straight at it, the head turned
        // to aim, the draw hand pulled back to the cheek; the feet apart (FIGHT_SCENES.md: the body does the work)
        if (aiming) still(s, sx, sz, yawTo(sx, sz, tgt.x, tgt.z) - 1.25, t, { armL: [1.55, -1.2], elbowL: .05, armR: [1.45, -.15 - .75 * drawn], elbowR: .5 + 1.9 * drawn, twist: -.1, headYaw: 1.15, headPitch: (tgt.y - G(sx, sz) - 1.3) * -.15, crouch: 0, legL: .3, legR: -.3, kneeL: .15 });
        else at(s, sx, sz, tgt.x, tgt.z, t, { armL: [.3, -.1], armR: [.3, .1] });
      } else {
        const u = clamp((t - hitT) / .55), slide = ease(clamp((t - hitT - .55) / .35));
        // up and over the cart at once (a steep arc: a metre and a half in the first tenth of a second), down beyond it
        // (it somersaults about its feet: lifted by as much as the turn lowers its head, so the head clears the cart too)
        const x = lerp(sx, lx, u) + .3 * slide, z = lerp(sz, lz, u), y = G(x, z) + 2.1 * Math.sin(Math.PI * u) ** .6 + .7 * (1 - Math.cos(u * Math.PI * 2));
        if (u < 1) { still(s, x, z, Wd, t, { y, armL: [2.6, -.9], armR: [2.6, .9], legL: .8, legR: -.4, kneeL: .6 }); s.rotation.x += u * Math.PI * 2 * (i % 2 ? 1 : -1); s.userData.airborne = true; }
        else still(s, x, z, Wd + i * .7, t, { lie: 'back', y: G(x, z) + .1, armL: [2.6, -.6], armR: [2.5, .7], legL: .6 });
      }
    });
    // the arrows: in flight from the bow, then stuck where they struck, a hand's breadth deep
    ARROW_SHOTS.forEach((a, i) => {
      if (t < a.t0) return;
      const m = flying[i], k = clamp((t - a.t0) / (a.t1 - a.t0)), d = a.to.clone().sub(a.from).normalize();
      m.visible = true; m.position.lerpVectors(a.from, a.to, k); m.position.y += -1.2 * k * (1 - k) * 0; // flat: the shot is short
      if (k >= 1) m.position.addScaledVector(d, .12);
      m.quaternion.setFromUnitVectors(v(0, 0, -1), d);
    });
    lever.rotation.x = t > X('l-cover', .6) ? -.6 : .6;
  } else if (t < MONTAGE[3]) {
    cart.position.x = -53.4;
    tunnelMontage(t);
  } else {
    cart.position.x = -53.4;
    // at the diamond door: the riddle, two answers, and the door glowing open
    const scratch = t > X('p-advanced', -.4), M3 = MONTAGE[3];
    if (t < M3 + 3.4) {
      // they come up the tunnel to it (either side of the minecart on the rails), slowing, heads tipping back to take it in
      const up = { headPitch: .4 * clamp((t - M3 - 1.4) / 1.2) };
      go(kidP, [[M3, -56.6, 24.9], [M3 + 2.8, -51, 25.2, { yaw: yawTo(-51, 25.2, -47.5, 26) }]], t, up);
      go(kidL, [[M3 + .15, -56.2, 27.1], [M3 + 3.0, -50.6, 27, { yaw: yawTo(-50.6, 27, -47.5, 26) }]], t, up);
    } else
    at(kidP, -51, 25.2, -47.5, 26, t, { look: t > X('l-protect') && t < X('p-advanced') ? kidL : undefined, armR: scratch ? [2.6, .5] : t > X('p-knock') && t < X('l-protect') ? [2.8, .2] : undefined, elbowR: scratch ? 2.1 : undefined, headRoll: scratch ? .15 : 0 });
    if (t >= M3 + 3.4) at(kidL, -50.6, 27, -47.5, 26, t, { look: t > X('p-knock') && t < X('l-protect') ? kidP : undefined, armR: t > X('l-riddle') && t < X('p-knock') ? [1.6, .2] : undefined });
  }
}
function directTemple(t) {
  const [gx, gz] = SITES.mine.golem;
  const give = clamp((t - X('d-take', -1.4)) / 1.6), kneel = clamp((t - X('d-take', -2.4)) / 1.4);
  at(dia, gx, gz, gx - 10, gz, t, { look: kidP, lookAmt: .35, kneel: ease(kneel) * .9, lean: .25 * kneel, armR: [lerp(.1, 1.0, give), .1], elbowR: .5 * give, armL: t > X('d-secret') && t < X('d-long-ago') ? [1.5, -.2] : undefined });
  if (give > 0) { dia.updateMatrixWorld(true); dia.handR.getWorldPosition(heartGift.position); emeraldGift.position.copy(heartGift.position); heartGift.position.add(v(0, .9, .5)); emeraldGift.position.add(v(0, .9, -.5)); heartGift.visible = emeraldGift.visible = true; heartGift.rotation.y = emeraldGift.rotation.y = t; }
  screen.visible = t > X('d-secret', 1) && t < X('d-afraid', 1);
  // they walk in towards the golem (heads up at it), stop and turn to face it
  const w0 = X('d-welcome', -4.5), w1 = X('d-welcome', -.5), faceDia = (x, z) => yawTo(x, z, gx, gz);
  const reach = give > .8;
  go(kidP, [[w0, -45, 25.2], [w1, -38.5, 25.2, { yaw: faceDia(-38.5, 25.2) }]], t, { look: dia, lookAmt: .9, armR: reach ? [2.2, .1] : undefined, armL: reach ? [2.2, -.1] : undefined });
  go(kidL, [[w0 + .2, -44.7, 27], [w1 + .2, -38.2, 27, { yaw: faceDia(-38.2, 27) }]], t, { look: t > X('l-no-wonder') && t < X('p-find-out') ? kidP : dia, lookAmt: .9, armR: reach ? [2.2, .1] : undefined, armL: reach ? [2.2, -.1] : undefined });
}
function directVision(t) {
  cart.visible = false; // long ago: no minecart on the rails yet
  // the past, in blue (V0... V_DRAIN: see the constants): every beat of the Diamond Golem's words shown as it is said
  const [cx, cz] = SITES.village.centre, [g0, g1, g2] = guards, [v0, v1, v2] = villagers, span = (a, b) => clamp((t - a) / (b - a));
  if (t >= V_FLEE) {
    // "the golems couldn't beat them, so they fled here with the villagers": the beaten golems drag themselves up and
    // run with the villagers, the Saiyans laughing behind them...
    if (t < V_SHUT0) {
      const NP = [16.6, -74.4], RP = [22.6, -74.0];
      still(nap, ...NP, yawTo(...NP, 18, -64), t, { lean: -.2, headPitch: .3, armL: [.6, -.3], armR: [.6, .3], elbowL: 1.8, elbowR: 1.8 });
      still(rad, ...RP, yawTo(...RP, 22, -64), t, { lean: -.15, armL: [2.0, -.3], elbowL: .4 });
      const up = span(V_FLEE, V_FLEE + 1.1);
      if (up < 1) { at(g0, 18.9, -68.0, ...NP, t, { kneel: 1 - up, lean: .5 * (1 - up) }); at(g1, 22.4, -69.4, ...RP, t, { kneel: 1 - up, lean: .5 * (1 - up) }); }
      else { go(g0, [[V_FLEE + 1.1, 18.9, -68.0], [V_SHUT0, 13.6, -57.0]], t, { lean: .25, headPitch: -.2 }); go(g1, [[V_FLEE + 1.3, 22.4, -69.4], [V_SHUT0, 15.0, -59.8]], t, { lean: .25, headPitch: -.2 }); }
      go(g2, [[V_FLEE, 26.6, -67.0], [V_SHUT0, 18.4, -58.6]], t);
      // (round the house at x 6-11 z -64..-59, not through it)
      [[v0, 15.6, -63.8, 8.0, -56.4, [13.0, -57.0]], [v1, 20.4, -62.8, 11.6, -55.8], [v2, 24.2, -63.6, 14.8, -55.0]].forEach(([vv, x, z, fx, fz, via], i) => go(vv, via ? timed(V_FLEE + .2 * i, V_SHUT0 - .3, [[x, z], via, [fx, fz]]) : [[V_FLEE + .2 * i, x, z], [V_SHUT0 - .3, fx, fz]], t));
    } else {
      // ...into the deep cave, and shut the great door behind them (the diamond door, in the tunnel: they file in, the
      // slab slides down)
      const file = [g2, v0, v1, v2, g1, g0];
      const ENDS = [[-40.6, 22.6], [-41.2, 30.4], [-43.4, 21.8], [-43.4, 31.2], [-42.8, 24.2], [-44.0, 29.2]];
      file.forEach((a, i) => { // all through the doorway (x -47) before the slab is half down (V_SHUT + .6)
      const t0 = V_SHUT0 + i * .3, lane = 26.2 + (i % 2 ? .5 : -.5); go(a, paced(t0, [[-50.5 - i * 1.6, lane], [-44.8, lane], ENDS[i]], 4.6, { yaw: Wd }), t); });
      dDoor.set({ glow: .4, open: 1 - ease(span(V_SHUT, V_SHUT + 1.4)) });
      torchP.intensity = torchL.intensity = 0;
    }
    return;
  }
  if (t < V_FARM) {
    // together: a villager strolls across the square beside a golem; another waves, and a golem waves back
    go(v0, [[V0, 13.6, -68.4], [V_FARM, 21.8, -67.6]], t, { look: g0, lookAmt: .5 });
    go(g0, [[V0, 13.4, -70.0], [V_FARM, 21.6, -69.4]], t, { look: v0, lookAmt: .4 });
    at(v1, 24.6, -63.4, 18, -64.4, t, { armR: [2.6 + .25 * Math.sin(t * 8), .3], elbowR: .3 });
    at(g1, 17.4, -64.2, 24.6, -63.4, t, { armR: t > V0 + 1.2 ? [2.4 + .2 * Math.sin(t * 6), .3] : [.1, .1], elbowR: .2 });
    go(v2, [[V0 + .6, 31.2, -70.6], [V_FARM, 26.4, -66.8]], t, { armL: [1.2, -.2], armR: [1.2, .2], elbowL: 1.4, elbowR: 1.4 }); // a basket
  } else if (t < V_BUILD) {
    // by day, farming: a golem hoes along a row of the wheat, a villager bends to cut it, another carries a sheaf
    hoe.visible = true; const stroke = Math.max(0, Math.sin((t - V_FARM) * 5));
    go(g1, [[V_FARM, 14.2, -56.6], [V_BUILD, 16.4, -56.6]], t, { armR: [.6 + 1.1 * stroke, .2], elbowR: .3, armL: [.6 + 1.0 * stroke, -.2], elbowL: .4, lean: .3, headPitch: -.3 });
    at(v0, 18.6, -54.6, 18.6, -58, t, { lean: .75, armR: [.6 + .3 * Math.sin(t * 6), .2], elbowR: .3, headPitch: -.4 });
    go(v1, [[V_FARM, 24.8, -55.2], [V_BUILD, 20.6, -55.0]], t, { armL: [2.7, -.2], armR: [2.7, .2], elbowL: .4, elbowR: .4 }); // a sheaf overhead
  } else if (t < V_NIGHT) {
    // building: a golem sets the planks of a wall one after another (each lands as its arms come down), a villager
    // hands them up
    const k = (t - V_BUILD - .3) / .2, reach = Math.max(0, Math.sin(k * Math.PI));
    at(g2, 25.8, -72.6, 25.8, -76, t, { armL: [1.2 + .8 * reach, -.1], armR: [1.2 + .8 * reach, .1], elbowL: .3, elbowR: .3, lean: .15 * reach });
    at(v2, 28.6, -72.2, 25.8, -73.6, t, { armR: [1.4 + .3 * reach, .1], armL: [1.4 + .3 * reach, -.1], elbowL: .4, elbowR: .4 });
    at(v1, 22.6, -71.6, 25.8, -74.5, t, { look: g2, lookAmt: .7, armR: [.4, .1] });
  } else if (t < V_ARRIVE) {
    // by night: two zombies come shambling in from the north; a golem steps up and punches the first one flying, the
    // other turns and runs; the villagers cheer from behind it
    go(g0, [[V_NIGHT, 20, -68.4], [V_NIGHT + 1.6, 19.0, -72.4, { yaw: N }]], t, t > V_PUNCH - .35 && t < V_PUNCH + .5 ? { armR: [1.65, .05], elbowR: .05, lean: .3, armL: [.4, -.3] } : { armL: [1.0, -.3], armR: [1.0, .3], elbowL: 1.2, elbowR: 1.2 });
    const zArms = { armL: [1.5, -.1], armR: [1.4, .1], elbowL: .2, elbowR: .2, lean: .1 };
    // (round the house at x 17-24 z -83..-76: down the alley west of it, and east of it)
    if (t < V_PUNCH) go(zombies[0], timed(V_NIGHT, V_PUNCH, [[15.7, -79.0], [15.8, -74.9], [18.8, -74.4]]), t, zArms);
    else { const u = span(V_PUNCH, V_PUNCH + .7), x = lerp(18.8, 15.6, u), z = lerp(-74.4, -77.6, u), up = Math.sin(Math.PI * u) * 1.8;
      zombies[0].userData.airborne = u < 1; still(zombies[0], x, z, facing(1, 1), t, u < 1 ? { y: G(x, z) + up, fly: -.8 * u, armL: [2.4, -.6], armR: [2.4, .6] } : { lie: 'back', y: G(x, z) + .15, armL: [2.6, -.6], armR: [2.4, .6] }); }
    go(zombies[1], [[V_NIGHT + .2, 26.6, -81.0], [V_PUNCH, 25.9, -75.4], [V_PUNCH + .5, 25.9, -75.4, { yaw: S }], [V_PUNCH + 2.6, 26.6, -84]], t, t < V_PUNCH + .1 ? zArms : {});
    const cheer = t > V_PUNCH + .3;
    [[v0, 16.6, -65.6], [v1, 21.2, -65.0], [v2, 23.6, -66.2]].forEach(([vv, x, z], i) => at(vv, x, z, 19, -74, t, cheer ? { armR: [2.8 + .2 * Math.sin(t * 9 + i), .3], armL: [2.8 + .2 * Math.sin(t * 9 + i + 1), -.3], elbowL: .2, elbowR: .2 } : { lean: -.1, armL: [.8, -.2], armR: [.8, .2], elbowL: 1.5, elbowR: 1.5 }));
  } else {
    // the strangers: they fly down and land; play friends (a wave, a bow); then the villagers run, two golems go for
    // them and are beaten down, and their energy is drained
    const land = span(V_ARRIVE, V_ARRIVE + 2.6), NP = [16.6, -74.4], RP = [22.6, -74.0]; // Raditz clear of the new wall (x 24-28, z -75..-74)
    const attack = t > V_ATTACK, draining = t > V_DRAIN, friendly = t > V_FRIEND && !attack;
    const wave = k => [2.5 + .3 * Math.sin(t * 7 + k), .3];
    const bow = friendly && t > V_FRIEND + 2 ? .5 * Math.sin(Math.PI * span(V_FRIEND + 2, V_FRIEND + 3.2)) : 0;
    const laugh = t > X('n-great', -.1) ? .25 * Math.max(0, Math.sin(t * 9)) : 0;
    const flyIn = (a, [x, z], q) => { const y = G(x, z) + 12 * (1 - ease(land)) ** 1.5; a.userData.airborne = land < 1; still(a, x, z, yawTo(x, z, cx, cz + 1), t, { y, ...(land < 1 ? { kneeL: .5, kneeR: .3, fly: .1 } : {}), ...q }); };
    // Nappa: catches the first golem's punch and throws it down; then drains it
    const catchIt = attack && t < V_ATTACK + 1.9;
    flyIn(nap, NP, draining ? { armR: [1.5 + .12 * Math.sin(t * 6), .1], elbowR: .2, lean: -.1 - laugh, headPitch: laugh } : catchIt ? { armL: [1.6, -.1], elbowL: .4, armR: t > V_ATTACK + 1.4 ? [2.6, .2] : [.6, .2], lean: .1 } : friendly ? { armR: wave(0), elbowR: .2, lean: bow } : {});
    flyIn(rad, RP, draining ? { armL: [1.5 + .12 * Math.sin(t * 6 + 1), -.1], elbowL: .2, lean: -.05 - laugh } : attack ? { armR: [1.6, .2], elbowR: .1, lean: .25 } : friendly ? { armL: [2.5 + .3 * Math.sin(t * 7 + 1), -.3], elbowL: .2, lean: bow } : {});
    // the villagers: they watch them land, wave back when greeted, and run when the strangers turn on the golems
    [[v0, 15.4, -66.4, 12, -54], [v1, 20.2, -65.6, 20, -53.5], [v2, 24.6, -66.6, 29, -54.4]].forEach(([vv, x, z, fx, fz], i) => {
      if (!attack) at(vv, x, z, x, -74, t, friendly && t > V_FRIEND + .8 ? { armR: [2.3 + .2 * Math.sin(t * 6 + i), .3], elbowR: .3 } : land < 1 ? { headPitch: .5, lean: -.15 } : {});
      else go(vv, [[V_ATTACK + .2 + i * .15, x, z, { yaw: yawTo(x, z, x, -74) }], [V_ATTACK + .45 + i * .15, x, z, { yaw: yawTo(x, z, fx, fz) }], [V_ATTACK + 3.6 + i * .2, fx, fz]], t, { look: nap, lookAmt: t < V_ATTACK + 1.2 ? .8 : 0 });
    });
    // the golems: the first charges Nappa, punches, is caught and thrown down; the second goes for Raditz and is blasted
    // to its knees; both are drained, sinking lower, through the next two lines
    const G0P = [18.6, -69.6], G1P = [22.4, -69.8], down0 = [18.9, -68.0], sag = span(V_DRAIN, X('n-great', 4));
    if (!attack) { at(g0, ...G0P, ...NP, t, land < 1 ? { headPitch: .4 } : {}); at(g1, ...G1P, ...RP, t, land < 1 ? { headPitch: .4 } : {}); }
    else {
      if (t < V_ATTACK + 1.5) go(g0, [[V_ATTACK + .2, ...G0P], [V_ATTACK + .9, 17.2, -72.4, { yaw: yawTo(17.2, -72.4, ...NP) }]], t, t > V_ATTACK + .8 ? { armR: [1.6, .05], elbowR: .05, lean: .25 } : { armL: [1, -.3], armR: [1, .3], elbowL: 1.2, elbowR: 1.2 });
      else { const u = span(V_ATTACK + 1.5, V_ATTACK + 2.2), x = lerp(17.2, down0[0], u), z = lerp(-72.4, down0[1], u);
        g0.userData.airborne = u < 1; still(g0, x, z, yawTo(x, z, ...NP), t, u < 1 ? { y: G(x, z) + Math.sin(Math.PI * u) * 1.4, fly: -1.2 * u, armL: [2.4, -.6], armR: [2.4, .6] } : { lie: 'back', y: G(x, z) + .2, armL: [2.4 + .45 * (1 - .6 * sag) * Math.sin(t * 2.9), -.6 + .3 * sag], armR: [2.2 + .5 * (1 - .6 * sag) * Math.max(0, Math.sin(t * 2.2 + 1)) + .05 * Math.sin(t * 31), .6], headPitch: .25 * Math.sin(t * 2.5) }); }
      const hit1 = span(V_ATTACK + 2.1, V_ATTACK + 2.5);
      if (t < V_ATTACK + 2.1) go(g1, [[V_ATTACK + 1.1, ...G1P], [V_ATTACK + 2.0, 22.9, -72.0, { yaw: yawTo(22.9, -72, ...RP) }]], t, { armL: [1, -.3], armR: [1.2, .3], elbowL: 1.2, elbowR: .8, lean: .2 });
      else at(g1, lerp(22.9, 22.4, hit1), lerp(-72.0, -69.4, hit1), ...RP, t, { kneel: hit1 * (1 - .3 * sag), lean: .45 + .4 * sag + .08 * Math.sin(t * 2.3), headPitch: -.4 - .3 * sag + .2 * Math.sin(t * 1.9), armL: [.3 + .3 * Math.max(0, Math.sin(t * 2.6)), -.2], armR: [.3 + (1 - .5 * sag) * .9 * Math.max(0, Math.sin(t * 1.8)) + .05 * Math.sin(t * 29), .2], crouch: 0 });
    }
    if (attack && t > V_ATTACK + 2.0 && t < V_ATTACK + 2.3) { rad.updateMatrixWorld(true); aim(drain[1], rad.handR.getWorldPosition(v(0, 0, 0)).toArray(), [22.7, G0 + 1.6, -71.2]); } // Raditz's blast
    if (draining) {
      nap.updateMatrixWorld(true); rad.updateMatrixWorld(true); g0.updateMatrixWorld(true); g1.updateMatrixWorld(true);
      const pulse = 1 + .4 * Math.sin(t * 14);
      aim(drain[0], g0.chest.getWorldPosition(v(0, 0, 0)).add(v(0, .3, 0)).toArray(), nap.handR.getWorldPosition(v(0, 0, 0)).toArray());
      aim(drain[1], g1.chest.getWorldPosition(v(0, 0, 0)).add(v(0, .3, 0)).toArray(), rad.handL.getWorldPosition(v(0, 0, 0)).toArray());
      for (const d of drain) d.scale.x = d.scale.z = pulse;
    }
  }
}
function directHall(t) {
  const [tx, tz] = SITES.hall.table;
  const up = clamp((t - X('b-those-two', -.3)) / .5);
  chopsticks.visible = true;
  const bite = t < X('p-secret', -.3) ? Math.max(0, Math.sin(t * 4.2)) : 0; // eating, chopsticks to his mouth, until they burst in with their news
  if (up < 1) still(ox, tx, tz - 1.75, S, t, { sit: up < .5, seat: G0 + .55, armR: [1.3 + .45 * bite, .1], elbowR: 1.1 + .7 * bite, headPitch: -.15 * bite, armL: [.8, -.1], elbowL: 1.2, lean: .1, look: t > X('l-diamond') && t < X('p-names') ? kidL : t > X('p-secret') ? kidP : table, lookAmt: .6 });
  else go(ox, [[X('b-those-two', .25), tx, tz - 1.75, { yaw: S, back: true }], [X('b-those-two', .95), tx, tz - 2.3]], t, { armR: [.6, .3], elbowR: .8, armL: [.4, -.3], elbowL: .5, look: kidP, lookAmt: .6, lean: t > X('b-plan', 2) ? -.1 : .05 });
  still(mount, tx - 3.9, tz - 1.2, E + .3, t, { crouch: .25, headPitch: -.15 });
  // they walk up to the table, side by side
  // ... and tell him everything, acting it out: the world all of iron (arms wide), the energy drained (hands drawn in),
  // the two names (a hand for each), the plea (hands together, leaning in)
  const span = (a, b) => clamp((t - a) / (b - a)), say = (id, a, b) => t > X(id, a) && t < X(id, b);
  const qP = say('p-secret', 3.2, 6.6) ? { armL: [1.9, -.9], armR: [1.9, .9], elbowL: .2, elbowR: .2 }
    : say('p-names', 0, 1.2) ? { armR: [2.3, .2], elbowR: .3 } : say('p-names', 1.2, 2.6) ? { armR: [2.3, .2], elbowR: .3, armL: [2.3, -.2], elbowL: .3 }
    : say('p-names', 2.8, 6.6) ? { armL: [1.2, .45], armR: [1.2, -.45], elbowL: 1.5, elbowR: 1.5, lean: .2 } : {};
  const pull = span(X('l-diamond', 5.4), X('l-diamond', 6.8));
  const qL = say('l-diamond', 5.2, 7.6) ? { armL: [1.5 - .9 * pull, -.2], armR: [1.5 - .9 * pull, .2], elbowL: .3 + 1.4 * pull, elbowR: .3 + 1.4 * pull } : say('l-diamond', .2, 5.2) ? { armR: [1.1, .3], elbowR: 1.2, headRoll: .1 } : {};
  for (const [k, dx, lag, q] of [[kidP, -.8, 0, qP], [kidL, .8, .25, qL]]) go(k, [[X('n-dinner', 1 + lag), tx + dx, -25.5], [X('n-dinner', 4 + lag), tx + dx, -28.4, { yaw: N }]], t, { look: t > X('l-diamond') && t < X('p-names') && k === kidP ? kidL : ox, lookAmt: .8, ...q });
  at(vine, tx + 3.4, -26.4, tx, tz - 1.7, t, { look: ox, lookAmt: .5 });
}
function directGravity(t) {
  const day1 = t > X('n-day-one', -.3) && t < X('n-month', -.3), month = t > X('n-month', -.3), sup = t > X('n-super-golem', -.3), danger = t > X('a-danger', -.8);
  const [sx, sz] = [-30, -60];
  if (!day1 && !month) {
    at(kidP, sx - 1, sz + 1.5, -30, -68, t, { look: t > X('b-heavier') ? ox : undefined, lookAmt: .7 });
    at(kidL, sx + .5, sz + 1.8, -30, -68, t, { look: ox, lookAmt: .6 });
    at(ox, sx + 1.2, sz - 2.5, sx, sz + 2, t, { armR: t < X('b-heavier', 2) ? [2.3, .3] : undefined, look: kidP, lookAmt: .5 });
    at(vine, sx - 3.2, sz - 1.5, sx, sz + 1, t); still(mount, sx + 4, sz - 1.5, S + .4, t);
  } else if (day1) {
    const strain = k => .5 + .5 * Math.sin(t * 2.6 + k), shake = .06 * Math.sin(t * 31);
    at(kidP, sx - 1.2, sz + 1.2, sx - 1.2, sz - 4, t, { y: G(sx - 1.2, sz + 1.2) + .12, lie: 'front', armR: t > X('p-hand', -.3) ? [2.95 + .45 * strain(0) + shake, .2] : [2.95 + shake, .3], armL: [2.95 + .2 * strain(2), -.3], elbowR: t > X('p-hand') ? .4 * strain(0) : 0, headPitch: -.2 * strain(.6) }); // straining to lift the hand off the floor
    at(kidL, sx + 1.2, sz + 1.6, sx + 1.2, sz - 4, t, { sitFloor: 1, lean: .55 + .12 * Math.sin(t * 2.1), headPitch: -.3 + .2 * Math.sin(t * 1.6), armL: [.2 + .35 * strain(1), -.4], armR: [.2 + .35 * strain(2.3), .4] });
    at(vine, sx - 3.6, sz - 1.4, sx - 3.6, sz + 4, t, { lie: 'front', armL: [3 + .15 * Math.sin(t * 2.3), -.2], armR: [3 + .15 * Math.sin(t * 2.3 + 1), .2], headPitch: .2 * Math.sin(t * 1.3) });
    at(ox, sx + 1.5, sz - 2.6, sx, sz + 2, t, { kneel: 1, lean: .35 + .08 * Math.sin(t * 2.4), armL: [.3 + .25 * strain(3), -.2], armR: [.3 + .25 * strain(4), .2], headPitch: -.1, look: kidP, lookAmt: .4 });
    still(mount, -34.5, -63, S + .6, t, { crouch: .55, headPitch: .3 });
  } else {
    const vineNow = sup ? vineSuper : vine, oxNow = sup ? oxSuper : ox;
    // at "Wait!" the golems step aside (Bull Demon King out of the twins' way to the chest), then the twins sprint for it
    const tb = X('p-lasers', -1.1), still2 = t < tb || t > tb + 1.9, vY = (x, z) => yawTo(x, z, sx - 1, sz + 6), oY = (x, z) => yawTo(x, z, sx + 1, sz + 6);
    // the transformation: Old Vine crouches, gathering himself, then throws his arms wide as the gold bursts out of him
    const tf0 = X('n-super-golem', -.6), gather = clamp((t - tf0) / .5) * (1 - clamp((t - tf0 - .7) / .15)), burst = t > tf0 + .7 && t < X('n-super-golem', 4.2) ? 1 : 0, roar = burst * (1 + .08 * Math.sin(t * 30));
    const powerUp = gather > 0 ? { crouch: .45 * gather, lean: .4 * gather, armL: [.4, -.2], armR: [.4, .2], elbowL: 2.2 * gather, elbowR: 2.2 * gather, headPitch: -.3 * gather }
      : burst ? { armL: [2.4 * roar, -1.0], armR: [2.4 * roar, 1.0], elbowL: .1, elbowR: .1, lean: -.25, headPitch: .45, legL: .25, legR: -.25 } : null;
    if (t > X('n-super-golem', -.3) && t < X('n-super-golem', 4.2)) { flash.color.set(0xffc040); flash.position.set(sx - 2.6, G0 + 2.5, sz - 2.6); flash.intensity = 60 * (1 + .3 * Math.sin(t * 25)); }
    go(vineNow, [[tb, sx - 2.6, sz - 2.6, { yaw: vY(sx - 2.6, sz - 2.6) }], [tb + 1.3, sx - 4.8, sz - 2.6, { yaw: vY(sx - 4.8, sz - 2.6) }]], t, powerUp ?? { armL: sup ? [.5, -.6] : undefined, armR: sup ? [.5, .6] : undefined, crouch: sup && still2 ? .15 : 0 });
    go(oxNow, [[tb, sx + 2.6, sz - 2.6, { yaw: oY(sx + 2.6, sz - 2.6) }], [tb + 1.8, sx + 2.6 - 5.28, sz - 2.6 - .88, { yaw: oY(sx + 2.6 - 5.28, sz - 2.6 - .88) }]], t, { armL: [.6, -.6], armR: t > X('b-limits') && t < X('n-super-golem') ? [2.8, .2] : [.6, .6], elbowL: .8, elbowR: .8, crouch: still2 ? .12 : 0 });
    if (sup) { auraGolem.visible = true; auraOx.visible = true; }
    still(mount, sx + 6, sz - 1, S - .6, t, { headPitch: .2 });
    const r0 = X('p-lasers', .2), r1 = X('p-lasers', 3), toChest = t > r1 + .15, cY = (x, z) => yawTo(x, z, -24.6, -66.4);
    const alarm = (x, z, k) => { const u = t - X('a-danger', -.2), r = clamp(u / .3), jump = Math.max(0, Math.sin(clamp(u / .4) * Math.PI)), arm = lerp(2.5, 1.3, r);
      return { armL: [arm, -.3], armR: [arm, .3], elbowL: .3 + .6 * r, elbowR: .3 + .6 * r, headYaw: .75 * r * Math.sin(u * 2.6 + k), lean: -.2 * jump, y: G(x, z) + .3 * jump }; };
    const raised = { armL: [2.5, -.3], armR: [2.5, .3], elbowL: .3, elbowR: .3 }, alarmed = t > X('a-danger', -.2);
    go(kidP, [[r0, sx - 4.4, sz + 1.2, { yaw: yawTo(sx - 4.4, sz + 1.2, sx, sz - 2.6) }], [r1, -25.6, -65, { yaw: cY(-25.6, -65) }]], t, toChest ? (alarmed ? alarm(-25.6, -65, 0) : raised) : t < r0 ? { look: vineNow, lookAmt: .8 } : {});
    // (Luxixi a little behind him and to his left, so from the room's corner she is never in front of him as he shouts)
    go(kidL, [[r0 + .6, sx - 3.2, sz + 2.2, { yaw: yawTo(sx - 3.2, sz + 2.2, sx, sz - 2.6) }], [r1 + .6, -27.0, -64.2, { yaw: cY(-27.0, -64.2) }]], t, alarmed ? alarm(-27.0, -64.2, 2) : { look: toChest ? kidP : t < r0 ? oxNow : undefined, lookAmt: .8 });
    if (toChest) { gunP.visible = true; gunL.visible = t > X('p-lasers', 4.4); kidP.updateMatrixWorld(true); }
    if (danger) { flash.color.set(0xff3a2a); flash.position.set(-30, G0 + 6, -61); flash.intensity = 30 * (.5 + .5 * Math.sin(t * 9)); }
  }
}
function directBattle(t) {
  // The fight, beat by beat (times in the fight's constants, positions in FIGHT; every hit is an entry in IMPACTS):
  // the Saiyans fly in and punch the town gate apart · they float over the town, gloating · the two heroes drop from
  // the sky and power up · blow for blow, Old Vine and Nappa on the ground, Bull Demon King and Raditz in the air ·
  // the Saiyans dodge and the heroes crash into each other · Nappa's blast flings them down · the Saiyans come down to
  // finish them; the twins' laser in Nappa's back · the chase · the golden beam holds them, the Bull Demon charge
  // sends them tumbling into the sky · the sky clears, and everyone walks over to the King.
  const hover = (a, x, z, h, tx, tz, q = {}) => still(a, x, z, yawTo(x, z, tx, tz), t, { y: G(x, z) + h + Math.sin(t * 1.7 + x) * .08, kneeL: .4, kneeR: .6, ...q });
  /** In the air at p ([x, y, z], y absolute), facing along d. */
  const flyAt = (a, p, d, q = {}) => still(a, p[0], p[2], yawTo(0, 0, d[0], d[2]), t, { y: p[1], fly: .8, ...q });
  const mix = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
  const span = (t0, t1) => clamp((t - t0) / (t1 - t0));
  /** How close a dash brings two fighters at time t: in over .4 s before the blow, snapping back after it. */
  const dash = times => Math.max(0, ...times.map(c => { const d = t - c; return d < 0 ? Math.exp(-((d / .42) ** 2)) : Math.exp(-((d / .2) ** 2)); }));
  const GUARD = { armL: [1.3, -.35], armR: [1.1, .35], elbowL: 1.6, elbowR: 1.6 }, PUNCH = { armR: [1.65, .05], elbowR: .05, armL: [.4, -.3], elbowL: 1.4, lean: .35 };
  const WIND = { armR: [-.6, .25], elbowR: 1.5, armL: [1.2, -.3], elbowL: 1.2, lean: -.1 };
  /** One of the four, posed by the fight's choreography (ironFight.js) at this moment. */
  const fighter = a => {
    const ft = t - FT0, p = FP.pose(a.name, ft), y = G(p.x, p.z) + p.h, [fx, fz] = p.face;
    a.userData.airborne = p.h > .25 || p.lying;
    // facing the foe, then turned with the blow: the whole body swings round (turn), the shoulders further (twist)
    const { turn = 0, ...q } = p.pose, yaw = (Math.hypot(fx - p.x, fz - p.z) > .05 ? yawTo(p.x, p.z, fx, fz) : a.rotation.y) + turn;
    // the step count runs on while standing too, so the legs take up the stride where they are when the body moves off
    const w = { x: p.x, z: p.z, yaw, phase: fightSteps(a, legOf(a))(ft) * Math.PI, stride: 0 };
    // footwork: a fighter moving over the ground steps (CHARACTER.md). Facing the foe, it runs at it, steps
    // back away from it, or shuffles sideways round it (the legs open and close); a blow's own legs are left alone
    // a blow's lunge, shove or knockback moves the body with the blow's own legs (or a skid); footwork follows the path
    if (p.blow || ft > BUMP_S) q.skid = true;
    else if (p.h < .25 && !p.lying && q.legL === undefined && q.legR === undefined) {
      const pa = FP.pose(a.name, ft - .03), pb = FP.pose(a.name, ft + .03), vx = (pb.x - pa.x) / .06, vz = (pb.z - pa.z) / .06, v = Math.hypot(vx, vz); // where the body really goes
      if (v > 5.5) q.skid = true; // driven back by a blow faster than anyone runs: the feet skid (FIGHT_SCENES.md)
      else if (v > .3) {
        const leg = legOf(a), g = gaitFor(v, leg), ph = fightSteps(a, leg)(ft) * Math.PI;
        const ux = -Math.sin(yaw), uz = -Math.cos(yaw), fwd = vx * ux + vz * uz, side = vx * uz - vz * ux;
        if (Math.abs(fwd) >= Math.abs(side)) { Object.assign(w, { phase: fwd < 0 ? -ph : ph, stride: g.stride, run: g.run, back: fwd < 0 }); q.crouch = 0; }
        else { const amp = Math.min(.45, .12 + v * .12) * Math.abs(Math.sin(ph)); Object.assign(q, { legLz: -amp, legRz: amp, shuffle: true }); }
      }
    }
    act(a, w, t, { ...q, y: p.lying ? y + .15 : y });
    if (p.spin && p.h > .6) a.rotation.x += p.spin * Math.PI * 2 * (a.name === 'nappa' || a.name === 'superGolem' ? -1 : 1);
  };
  const inFight = t >= FT0 && t < BUMP + .7;

  // golems back away toward the palace; the Iron King stands with his sword
  guards.slice(2).forEach((g, i) => at(g, 31.5 + (i % 4) * 3.8, 31 - Math.floor(i / 4) * 3.2, 40, 60, t, { lean: -.1, armL: [.4, -.2], armR: [.4, .2] }));
  const kingDown = t > X('k-thanks', -1);
  at(king, 40, 46, 40, 60, t, kingDown ? { kneel: .8, lean: .25, headPitch: -.25, armR: [.2, .2] } : { armR: [1.9, .2], elbowR: .2, look: nap, lookAmt: .4 });

  // auras: the Saiyans' from the start of the fight until they are gone, the heroes' from their landing to the peace
  auraNap.visible = auraRad.visible = t < COMBO_HIT + 4;
  auraGolem.visible = auraOx.visible = t > LAND - .75 && t < PEACE;

  // ---------------------------------------------------------------- the Saiyans
  const NH = FIGHT.napHome, RH = FIGHT.radHome, napHomeP = [NH[0], G(NH[0], NH[1]) + NH[2], NH[1]], radHomeP = [RH[0], G(RH[0], RH[1]) + RH[2], RH[1]];
  const gateOut = [40.5, G0 + 3, 71.6], radOut = [43.1, G0 + 4.4, 73.8];
  if (t < SMASH + .05) {
    // down out of the sky to the gate; Nappa winds up and punches it in
    const k = ease(span(X('n-smash', -1.2), SMASH - .7));
    const np = mix([40.5, G0 + 16, 96], gateOut, k), rp = mix([43.5, G0 + 18, 99], radOut, k);
    const punching = t > SMASH - .08;
    flyAt(nap, punching ? [np[0], np[1], np[2] - 1.2] : np, [0, 0, -1], punching ? { fly: .2, ...PUNCH } : t > SMASH - .7 ? { fly: .2, ...WIND } : { armL: [-.4, -.3], armR: [-.4, .3] });
    flyAt(rad, rp, [0, 0, -1], { fly: k < 1 ? .8 : .2, ...CROSS });
  } else if (t < X('n-tin-cans', -.4)) {
    // through the broken gate and up over the town
    const k = ease(span(SMASH + .05, X('n-tin-cans', -.4)));
    flyAt(nap, mix([gateOut[0], gateOut[1], gateOut[2] - 1.2], napHomeP, k), [-.3, 0, -1], k < .25 ? PUNCH : { fly: .6 });
    flyAt(rad, mix(radOut, radHomeP, k), [0, 0, -1], { fly: .6, ...CROSS });
  } else if (t < FT0) {
    // floating over the town, gloating; then facing the heroes
    hover(nap, NH[0], NH[1], NH[2], 40, 46, { ...CROSS });
    hover(rad, RH[0], RH[1], RH[2], 40, 46, { armL: [.2, -.2], armR: [1.2, .3], elbowR: 1.4 });
  } else if (inFight) {
    // the fight (ironFight.js)
    fighter(nap); fighter(rad);
  } else if (t < BLAST_HIT + .8) {
    // back home: Nappa charges his blast
    const charging = t > BLAST - .8 && t < BLAST_HIT + .2;
    hover(nap, ...FIGHT.napBlast, ...(charging ? FIGHT.bump : [40, 54]), charging ? { armR: [1.75, 0], elbowR: 0, armL: [1.5, -.15], elbowL: .2, lean: .15 } : CROSS);
    hover(rad, RH[0], RH[1], RH[2], 40, 54, { armL: [.2, -.2], armR: [1.2, .3], elbowR: 1.4, headRoll: .12 * Math.sin(t * 9) });
    if (charging && t < BLAST) { nap.updateMatrixWorld(true); nap.handR.getWorldPosition(charge.position); charge.visible = true; charge.scale.setScalar(.4 + 1.6 * span(BLAST - .8, BLAST)); }
  } else if (t < X('p-full-power', -.5)) {
    // down to the fallen heroes, to finish them
    const k = ease(span(BLAST_HIT + .8, BLAST_HIT + 3.4)), nn = FIGHT.napNear, rn = FIGHT.radNear;
    // from where each waited, down to the heroes, curving east round the iron door (nothing passes through it)
    const nb = FIGHT.napBlast, bend = Math.sin(Math.PI * k);
    const np = mix([nb[0], G(nb[0], nb[1]) + nb[2], nb[1]], [nn[0], G(nn[0], nn[1]), nn[1]], k), rp = mix(radHomeP, [rn[0], G(rn[0], rn[1]) + rn[2], rn[1]], k);
    np[0] += bend * 1.2; rp[0] += bend * 2.6;
    if (k < 1) { flyAt(nap, np, [nn[0] - NH[0], 0, nn[1] - NH[1]], { fly: .4 }); flyAt(rad, rp, [rn[0] - RH[0], 0, rn[1] - RH[1]], { fly: .4 }); }
    else { at(nap, nn[0], nn[1], 40, 52, t, { armL: [.9, -.3], armR: [1.0, .3], elbowL: 1, elbowR: 1, lean: -.1 }); hover(rad, rn[0], rn[1], rn[2], 40, 52, { armR: [1.5, .2] }); }
  } else if (t < RUN0) {
    // the laser in Nappa's back: he jolts and turns to the twins
    // the full-power beam jolts him round; each bolt after that only makes him flinch (and squint)
    const turned = t > LASER_HIT + .25, jolt = t > LASER_HIT && t < LASER_HIT + .35, flinch = LASER_BOLTS.some(b => t > b.t1 && t < b.t1 + .14);
    const [nx, nz] = FIGHT.napNear, [rx, rz, rh] = FIGHT.radNear;
    at(nap, nx, nz, ...(turned ? [33, 46.5] : [40, 52]), t, { look: turned ? kidP : undefined, lookAmt: .5, armL: flinch ? [1.6, -.2] : [.9, -.3], armR: [1.0, .3], elbowL: flinch ? 2.2 : 1, elbowR: 1, lean: jolt ? .45 : flinch ? -.18 : -.1, headPitch: jolt ? -.3 : flinch ? .15 : 0 });
    hover(rad, rx, rz, rh, ...(t > X('n-who-dares', .4) ? [30.5, 43.5] : [40, 52]), { armR: [1.5, .2] });
  } else if (t < COMBO_HIT) {
    // after the twins; at Bull Demon King's shout they turn, and the beam holds them
    const run = ease(span(RUN0, RUN1)), [nx0, nz0] = FIGHT.napNear, [nx1, nz1] = FIGHT.napEnd, [rx0, rz0] = FIGHT.radNear, [rx1, rz1, rh] = FIGHT.radEnd;
    const nx = lerp(nx0, nx1, run), nz = lerp(nz0, nz1, run), rx = lerp(rx0, rx1, run), rz = lerp(rz0, rz1, run);
    const turned = t > RUN1 + .3, held = t > BEAM_REACH;
    if (!turned) {
      go(nap, CHASE_N, t, { armR: [1.4, .1], elbowR: .3 }); // a big hand reaching for them
      hover(rad, rx, rz, rh, rx1 + (rx1 - rx0), rz1 + (rz1 - rz0), { fly: .7, armR: [2.2, .1], armL: [2.2, -.1] });
    } else {
      const shake = held ? Math.sin(t * 40) * .04 : 0;
      at(nap, nx + shake, nz, 38.5, 52.5, t, held ? { armL: [1.4, -.3], armR: [1.4, .3], elbowL: 1.2, elbowR: 1.2, lean: -.25, crouch: .25 } : { armL: [.9, -.3], armR: [1.0, .3], elbowL: 1, elbowR: 1 });
      hover(rad, rx - shake, rz, rh, 38.5, 52.5, held ? { armL: [1.5, -.2], armR: [1.5, .2], elbowL: 1.3, elbowR: 1.3, lean: -.3 } : { armR: [1.5, .2] });
    }
  } else if (t < COMBO_HIT + 4) {
    // blown away: up over the palace into the far valley, tumbling
    const k = span(COMBO_HIT, COMBO_HIT + 4), d = Math.hypot(FIGHT.hit[0] - 38.5, FIGHT.hit[1] - 52.5), dx = (FIGHT.hit[0] - 38.5) / d, dz = (FIGHT.hit[1] - 52.5) / d;
    for (const [a, base, side] of [[nap, FIGHT.napEnd, -1], [rad, FIGHT.radEnd, 1]]) {
      const far = 75 * k ** 1.25, p = [base[0] + dx * far + side * 6 * k, G0 + 1.5 + 46 * Math.sqrt(k) - 6 * k, base[1] + dz * far]; // straight up first, clear of the buildings
      flyAt(a, p, [dx, 0, dz], { lie: 'back', armL: [2.5, -1], armR: [2.5, 1], fly: 0 });
      a.rotation.x += k * 26 * side; a.rotation.z += k * 9;
    }
  }

  // ---------------------------------------------------------------- the heroes
  const after = t > PEACE;
  if (t > LAND - .75 && !after) {
    const [vx, vz] = FIGHT.vineHome, [ox_, oz] = FIGHT.oxHome;
    if (t < LAND + .12) {
      // dropping out of the sky
      const kv = span(LAND - .75, LAND), ko = span(LAND - .63, LAND + .12);
      vineSuper.userData.airborne = oxSuper.userData.airborne = true;
      at(vineSuper, vx, vz, 40, 58, t, { y: G(vx, vz) + 16 * (1 - kv * kv), armL: [.3, -.6], armR: [.3, .6], kneeL: .3, kneeR: .3 });
      at(oxSuper, ox_, oz, 40, 58, t, { y: G(ox_, oz) + 16 * (1 - ko * ko), armL: [.3, -.6], armR: [.3, .6], kneeL: .3, kneeR: .3 });
    } else if (t < FT0) {
      // the landing crouch, up, and the power-up
      const crouch = 1 - span(LAND + .1, LAND + .9), powering = t > POWER - .6 && t < POWER + .8;
      const q = powering ? { armL: [.5, -.9], armR: [.5, .9], elbowL: .8, elbowR: .8, crouch: .3, headPitch: .25 } : { ...GUARD, crouch: .12 + crouch * .5 };
      at(vineSuper, vx, vz, 40, 58, t, q); at(oxSuper, ox_, oz, 40, 58, t, q);
    } else if (t < BLAST_HIT) {
      // the fight (ironFight.js), then dazed from the crash until Nappa's blast
      fighter(vineSuper); fighter(oxSuper);
    } else if (t < RUN1) {
      // flung by the blast, down, and up again
      const k = span(BLAST_HIT, BLAST_HIT + .6), up = span(X('b-now', -2.4), X('b-now', -1));
      const vFrom = [FIGHT.bump[0] - 1.15, FIGHT.bump[1] - .65], vTo = [38.2, 51.2], oFrom = [FIGHT.bump[0] + 1.15, FIGHT.bump[1] + .65], oTo = [42.2, 52.5]; // where the crash left them (ironFight.js)
      const vp = mix(vFrom, vTo, ease(k)), op = mix(oFrom, oTo, ease(k)), arc = Math.sin(Math.PI * k) * 1.6;
      vineSuper.userData.airborne = oxSuper.userData.airborne = k < 1;
      if (up <= 0) at(vineSuper, vp[0], vp[1], 40, 56, t, { y: G(vp[0], vp[1]) + arc, lie: 'back', armL: [1.4, -.8], armR: [1.4, .8] });
      // up where he fell, then a few steps to where he will fire the combined beam from (the next stretch's mark)
      else if (up < 1) at(vineSuper, 38.2, 51.2, 40, 56, t, { kneel: 1 - up * .5, lean: .3, armR: [.6, .4] });
      else go(vineSuper, [[X('b-now', -1), 38.2, 51.2], [RUN1 - .05, 38.5, 52.5, { yaw: yawTo(38.5, 52.5, ...FIGHT.hit) }]], t, GUARD);
      if (up < 1) at(oxSuper, op[0], op[1], 41, 58, t, { y: G(op[0], op[1]) + arc, crouch: up > 0 ? .3 * (1 - up) : .3, armL: [1.2, -.4], armR: [1.2, .4], elbowL: 1, elbowR: 1, lean: k < 1 ? -.4 : 0 });
      else go(oxSuper, [[X('b-now', -1), ...oTo], [RUN1 - .05, 42, 53, { yaw: yawTo(42, 53, ...FIGHT.hit) }]], t, { armL: [1.2, -.4], armR: [1.2, .4], elbowL: 1, elbowR: 1 });
    } else {
      // Old Vine's golden beam from both fists; the Bull Demon charge
      const [hx, hz] = FIGHT.hit, firing = t > COMBO - .4 && t < COMBO_HIT + .6;
      at(vineSuper, 38.5, 52.5, hx, hz, t, firing ? { armL: [1.55, .25], armR: [1.55, -.25], elbowL: .1, elbowR: .1, lean: .25, crouch: .2 } : GUARD);
      if (t > COMBO && t < COMBO_HIT + .5) {
        vineSuper.updateMatrixWorld(true); const hp = vineSuper.handR.getWorldPosition(v(0, 0, 0)), tip = [hx, G0 + 2.2, hz];
        const k = ease(span(COMBO, BEAM_REACH)); aim(blast, hp.toArray(), mix(hp.toArray(), tip, k));
        blast.scale.x = blast.scale.z = 1 + .25 * Math.sin(t * 37) + (t > COMBO_HIT ? .5 : 0);
        beamLight.color.set(0xffd27a); beamLight.position.copy(hp).lerp(v(...tip), .5 * k); beamLight.intensity = 110;
      }
      const charge0 = X('n-combined', 5.5), k = ease(span(charge0, COMBO_HIT)), end = [hx + 1.2, hz + 1.4], stopAt = [42, 53];
      // the charge: off his crouch, head down, arms swept back, into Nappa at the beam's end
      const running = k > 0 && k < 1;
      if (running) go(oxSuper, [[charge0, ...stopAt], [COMBO_HIT, ...end, { yaw: yawTo(...end, hx, hz) }]], t, { lean: .25, headPitch: .2, armL: [-.6, -.3], armR: [-.6, .3] });
      else { const op = k >= 1 ? end : stopAt; at(oxSuper, op[0], op[1], hx, hz, t, k >= 1 ? { lean: .2, armL: [1.2, -.4], armR: [1.2, .4] } : { crouch: .25, lean: .3, armL: [.6, -.6], armR: [.6, .6] }); }
    }
  } else if (after) {
    // the sky clears; the heroes walk over to the King
    const [hx, hz] = FIGHT.hit, arrived = t > PEACE + 4;
    go(vineSuper, [[PEACE, 38.5, 52.5], [PEACE + 3.5, 44.6, 48.8, { yaw: yawTo(44.6, 48.8, 40, 47) }]], t, arrived ? { look: king, lookAmt: .5, ...CROSS } : {});
    go(oxSuper, [[PEACE, hx + 1.2, hz + 1.4], [PEACE + 2.5, 37.6, 49.5, { yaw: yawTo(37.6, 49.5, 40, 47) }]], t, t > PEACE + 3 ? { look: king, lookAmt: .5 } : {});
  }
  if (t > BLAST && t < BLAST_HIT + .3) {
    nap.updateMatrixWorld(true); const hp = nap.handR.getWorldPosition(v(0, 0, 0)), tip = [FIGHT.bump[0], G0 + 1, FIGHT.bump[1]];
    aim(napBlast, hp.toArray(), mix(hp.toArray(), tip, ease(span(BLAST, BLAST_HIT))));
    beamLight.color.set(0xffb060); beamLight.position.copy(hp).lerp(v(...tip), .5); beamLight.intensity = 200;
  }

  if (t >= FT0) FX.update(t - FT0, { superGolem: vineSuper, bullSuper: oxSuper, nappa: nap, raditz: rad });

  // ---------------------------------------------------------------- the twins
  const hide = t > X('p-distract', -1.6) && t < RUN0;
  if (hide) {
    gunP.visible = gunL.visible = true;
    const fire = t > LASER_HIT - .05 && t < LASER_END, [hx, hz] = FIGHT.kidPHide, [lx, lz] = FIGHT.kidLHide, [nx, nz] = FIGHT.napNear;
    // aiming: side-on, the gun shoulder (right) leading, the arm angled back onto Nappa, the other hand steadying it
    const squad = t > X('p-squad', -.2) && t < X('l-two-guns', .1), aimP = t > X('p-full-power', -.3) && !squad, aimL = t > X('l-two-guns', -.4), SHOT = .8;
    still(kidP, hx, hz, yawTo(hx, hz, nx, nz) + (aimP || squad ? SHOT : 0), t, squad ? { armR: [.9, .4], elbowR: .6, armL: [2.2, -.3], elbowL: 1.5, headYaw: -.7, crouch: 0 } : aimP ? { armR: [1.5, SHOT], elbowR: 0, armL: [1.45, 1.05], elbowL: .7, headYaw: -.7, crouch: 0, legL: .25, legR: -.25 } : { armR: [.8, .2], elbowR: 1, elbowL: .5, look: kidL, lookAmt: .6 });
    still(kidL, lx, lz, yawTo(lx, lz, nx, nz) + (aimL ? SHOT : 0), t, aimL ? { armR: [1.5, SHOT], elbowR: 0, headYaw: -.7, crouch: 0, legL: .25, legR: -.25 } : { look: t < X('p-full-power', -.3) ? kidP : nap, lookAmt: .7, armR: [.8, .2], elbowR: 1 });
    kidP.updateMatrixWorld(true); kidL.updateMatrixWorld(true);
    const tipP = gunP.localToWorld(v(0, .03, -.62)), tipL = gunL.localToWorld(v(0, .03, -.62));
    // the charge: a ball of light swelling and flickering at Pipilu's muzzle
    if (t > CHARGE0 && t < LASER_END) { const k = clamp((t - CHARGE0) / (LASER_HIT - CHARGE0)); muzzleP.visible = true; muzzleP.position.copy(tipP); muzzleP.scale.setScalar((.08 + .3 * k) * (1 + .15 * Math.sin(t * 60)) * (fire ? 1.3 : 1)); flash.color.set(0x7fd8ff); flash.position.copy(tipP); flash.intensity = 25 * k; }
    if (fire) { // the beam, pulsing, from the muzzle into Nappa's back
      aim(laser, tipP.toArray(), NAP_HIT); laser.scale.x = laser.scale.z = 1 + .3 * Math.sin(t * 47);
      flash.position.set(...NAP_HIT); flash.intensity = 80;
    }
    // the bolts, and each muzzle's flash as it fires
    LASER_BOLTS.forEach((b, i) => {
      const tip = b.who === 'P' ? tipP : tipL, mz = b.who === 'P' ? muzzleP : muzzleL;
      if (t >= b.t0 && t < b.t0 + .07) { mz.visible = true; mz.position.copy(tip); mz.scale.setScalar(.22); flash.color.set(b.who === 'P' ? 0x7fd8ff : 0xff8ad8); flash.position.copy(tip); flash.intensity = 40; }
      if (t < b.t0 || t >= b.t1) return;
      const u = (t - b.t0) / (b.t1 - b.t0), d = v(...b.to).sub(tip), at = tip.clone().addScaledVector(d, u), len = Math.min(.9, d.length() * u + .05);
      const bolt = bolts[i % bolts.length]; aim(bolt, at.clone().addScaledVector(d.normalize(), -len).toArray(), at.toArray());
    });
  } else if (t >= RUN0 && t < PEACE) {
    gunP.visible = gunL.visible = t < RUN1;
    const run = ease(span(RUN0, RUN1)), P0 = FIGHT.kidPHide, P1 = FIGHT.kidPEnd, L0 = FIGHT.kidLHide, L1 = FIGHT.kidLEnd;
    if (t < RUN1 + .45) {
      // running for it, guns in hand, Pipilu glancing back at Nappa as he shouts
      go(kidP, CHASE_P, t, { armR: [1.0, .2], elbowR: 1.2, look: t > X('p-faster', -.5) && t < X('p-faster', 1.2) ? nap : undefined, lookAmt: .8 });
      go(kidL, CHASE_L, t, { armR: [1.0, .2], elbowR: 1.2 });
    } else {
      // turned to watch; ducking from the blast; then staring after the Saiyans
      const duck = t > COMBO_HIT - .4 && t < COMBO_HIT + 1.4, q = duck ? { crouch: .7, armL: [2.6, -.5], armR: [2.6, .5], elbowL: 2, elbowR: 2, headPitch: .4 } : { look: t > COMBO_HIT ? nap : undefined, lookAmt: .9 };
      at(kidP, ...P1, ...FIGHT.hit, t, q); at(kidL, ...L1, ...FIGHT.hit, t, q);
    }
  } else if (t >= PEACE) {
    // they walk over to the King
    // Pipilu walks east of the rubble pillar at (33, 40) first: nobody walks through a block
    const there = t > PEACE + 8.5, q = there ? { look: king, lookAmt: .8 } : {};
    go(kidP, timed(PEACE, PEACE + 8, [FIGHT.kidPEnd, [35.2, 39.4], [39.3, 50.4]], { yaw: yawTo(39.3, 50.4, 40, 47) }), t, q);
    go(kidL, timed(PEACE + .3, PEACE + 8.2, [FIGHT.kidLEnd, [38.4, 46.6], [40.9, 50.6]], // round the King (40, 46), not through him
     { yaw: yawTo(40.9, 50.6, 40, 47) }), t, q);
  }
}
function directTown(t) {
  const [kx, kz] = SITES.town.kitchen;
  // the kitchen golem, cooking in an all-iron kitchen; the new tower and an amazed engineer; robots learning
  pan.visible = true;
  // cooking: stirring, then a flip of the pan (a jerk up, the pan tipping) that throws iron chunks over the kitchen
  const flip = Math.max(...FLIPS.map(f => Math.max(0, 1 - Math.abs(t - f - .05) / .18)));
  pan.rotation.x = -Math.PI / 2 - .9 * flip;
  at(guards[0], kx, kz - 3.9, kx, kz + 4, t, { armR: [1.3 + .18 * Math.sin(t * 7) + .9 * flip, .1 + .12 * Math.cos(t * 7)], elbowR: .9 - .6 * flip, armL: [1.2, -.2], elbowL: 1, lean: .1 - .1 * flip, headPitch: .25 });
  // building: a golem on top of the rising building, a block held overhead, riding each new floor up
  if (t >= BUILD && t < X('e-how-fast', -.6)) { guards[1].userData.airborne = true; const top = G0 + 3 * Math.floor(towerBuilt(t)); still(guards[1], 82.6, -70.4, S, t, { y: top, armL: [2.6, -.15], armR: [2.6, .15], elbowL: .3, elbowR: .3, crouch: (towerBuilt(t) % 1) > .7 ? .25 : 0 }); }
  else at(guards[1], 78, -62, 84, -70, t, { armL: [2.6, -.15], armR: [2.6, .15], elbowL: .3, elbowR: .3 }); // carrying a block overhead
  // sweeping: a golem sweeps the street, catches an iron floor tile with the broom and flings it away; a hole is left
  const tx0 = 70.4, tz0 = -65.0, fling = clamp((t - SWEEP - 2.4) / .9);
  if (t >= SWEEP && t < BUILD) {
    broom.visible = true; const stroke = Math.sin((t - SWEEP) * 4.2);
    at(guards[3], 72.6, -65.0, 60, -65.0, t, { armR: [.75 + .35 * stroke, .25], elbowR: .4, armL: [.95 + .3 * stroke, -.2], elbowL: .5, lean: .3, headPitch: -.35, twist: .25 * stroke });
  }
  tile.visible = t > SWEEP - .3 && t < BUILD + 2; tileHole.visible = fling > 0;
  tile.position.set(tx0 - 3.4 * fling, G0 + .03 + 1.4 * Math.sin(Math.PI * fling), tz0 - .4 * fling); tile.rotation.set(fling * 7, 0, fling * 3);
  tileHole.position.set(tx0, G0 + .005, tz0);
  at(eng, 76, -59.5, 84, -72, t, { headPitch: .5, look: guards[1], lookAmt: .3, armR: t > X('e-how-fast') ? [1.4, .4] : undefined });
  at(passer, 70.5, -53.5, 72, -58, t, { look: guards[2], lookAmt: .7, armR: t > X('x-what-use', -.3) && t < X('l-robots') ? [1.5, .3] : undefined, elbowR: .3 });
  at(guards[2], 72.4, -58.2, 71, -53, t); if (!(t >= SWEEP && t < BUILD)) at(guards[3], 74.6, -57.4, 71, -53, t);
  at(vine, 70.2, -60.8, 76, -59.5, t, { look: t > X('v-no-lunch', -.2) ? eng : kidP, lookAmt: .6 });
  at(kidP, 67.6, -58.2, 70.2, -60.8, t, { look: t > X('p-envy') ? kidL : vine, lookAmt: .8, headRoll: t > X('p-envy') ? .15 : 0 });
  at(kidL, 68.4, -56.4, 70.5, -53.5, t, { look: passer, lookAmt: .8, armR: t > X('l-robots') && t < X('n-montage') ? [1.3, .3] : undefined });
  const helping = t >= TEACH0 && t < HELP1;
  if (!helping) { robots.forEach((r, i) => at(r, 71 + i * 1.6, -47.5, 72, -45, t, { armR: i ? [1.4, .2] : undefined, look: guards[4], lookAmt: .4 })); at(guards[4], 72, -45, 71.5, -47.6, t, { armR: [1.3, .2], elbowR: .4 }); }
  else townHelpers(t);
  // the column marches in; its front (furthest along) sets off first, so nobody walks into the one ahead
  guards.slice(5).forEach((g, i, all) => { if (helping && i < 2) return; const t0 = MARCH0 + (all.length - 1 - i) * .9; go(g, [[t0, 76.6 + (i % 2) * 1.6, -40 - i * 1.2], [t0 + 10, 76.6 + (i % 2) * 1.6, -47.5 - i * 1.2, { yaw: N }]], t); });
  if (t > X('n-montage')) { torchP.intensity = 0; }
}
function directHill(t) {
  const hx = 70, hz = -27, y = G(hx, hz);
  at(vine, hx - .8, hz, hx - .8, hz - 30, t, { sitFloor: 1, sitKnee: .6, armL: [.3, -.2], armR: [.3, .2], headPitch: .05, look: t > X('p-smiling', .3) ? kidP : undefined, lookAmt: .3 });
  at(ox, hx + 2.2, hz + .2, hx + 2, hz - 30, t, { sitFloor: 1, sitKnee: .7, armL: [.4, -.2], armR: [.4, .2] });
  at(kidP, hx - 2.4, hz + .5, hx - 2.4, hz - 30, t, { sitFloor: 1, sitKnee: .9, look: t > X('p-smiling', -.4) ? vine : undefined, lookAmt: .9, armR: t > X('p-smiling') ? [1.4, .5] : undefined });
  at(kidL, hx + .7, hz + .6, hx + .7, hz - 30, t, { sitFloor: 1, sitKnee: 1.1, look: t > X('p-smiling', .5) ? vine : undefined, lookAmt: .8 });
}

// ------------------------------------------------------------------ light: one look per scene
const LOOK = {
  day: { sun: [-.45, .78, .45], sunColor: 0xfff2e0, sunI: 3.2, hemiSky: 0xd8e6f6, hemiGround: 0x8a8e94, hemiI: 1.6, top: 0x6f9fd6, horizon: 0xdfe8ee, glow: 0xfff2d0, fog: 0xd4dde4, exposure: 1.0, hills: 0x9aa3ad },
  interior: { sun: [-.45, .78, .45], sunColor: 0xfff0d8, sunI: 0, hemiSky: 0x8a90a0, hemiGround: 0x3a3430, hemiI: .35, top: 0x6f9fd6, horizon: 0xdfe8ee, glow: 0xfff2d0, fog: 0x101216, exposure: 1.1, hills: 0x9aa3ad },
  sunset: { sun: [-.62, .14, -.77], sunColor: 0xffa060, sunI: 3.0, hemiSky: 0xa088c0, hemiGround: 0x5a4030, hemiI: 1.0, top: 0x3c4a8a, horizon: 0xffa868, glow: 0xffb070, fog: 0xe0a080, exposure: 1.05, hills: 0x6a5a7a },
  storm: { sun: [-.5, .5, .7], sunColor: 0xd8c8b8, sunI: 1.5, hemiSky: 0x7080a0, hemiGround: 0x34363e, hemiI: .8, top: 0x1c2436, horizon: 0x56607a, glow: 0x9a8a98, fog: 0x4a5064, exposure: 1.0, hills: 0x3a4050 },
  night: { sun: [.3, .6, .4], sunColor: 0x9ab8ff, sunI: 1.2, hemiSky: 0x506aa0, hemiGround: 0x20283a, hemiI: .8, top: 0x0e1838, horizon: 0x2c4070, glow: 0x6a8ad0, fog: 0x1c2a48, exposure: 1.15, hills: 0x2a3550 },
};
const SETS = {
  room309: { look: 'interior', focus: [-58, G0, -60], lamps: [-70, -68, -50, -52], tint: { hemiSky: 0xb08a6a, hemiI: .5 }, key: 7 },
  hall: { look: 'interior', focus: [-60, G0, -32], lamps: [-71, -42, -49, -22], tint: { hemiSky: 0xc89a7a, hemiI: .6 }, key: 5 },
  gravity: { look: 'interior', focus: [-30, G0, -61], lamps: [-39, -70, -21, -52], tint: { hemiSky: 0xc8d8f0, hemiI: .85 }, key: 4 },
  throne: { look: 'interior', focus: [40, G0, 8], lamps: [28, 0, 52, 17], tint: { hemiSky: 0xb8c0d0, hemiI: .7 }, key: 8 },
  tunnel: { look: 'interior', focus: [-62, G0, 26], lamps: [-88, 20, -46, 33], tint: { hemiSky: 0x8a90a8, hemiI: .25 }, key: 1.6 },
  temple: { look: 'interior', focus: [-33, G0, 26], lamps: [-47, 13, -20, 39], tint: { hemiSky: 0x5a8aff, hemiI: .55 }, key: 7 },
  iron: { look: 'day', focus: [40, G0, 45] }, alley: { look: 'day', focus: [57, G0, 36] }, battle: { look: 'day', focus: [40, G0, 50] },
  vision: { look: 'day', focus: [20, G0, -66], key: 2 }, town: { look: 'day', focus: [72, G0, -60] }, hill: { look: 'sunset', focus: [70, G0 + 5, -27], key: 2.5 },
};
/** Two looks mixed: colours, numbers and directions (k 0: a, 1: b). */
const COLOR_KEYS = ['sunColor', 'hemiSky', 'hemiGround', 'top', 'horizon', 'glow', 'fog', 'hills'];
const mixLook = (a, b, k) => Object.fromEntries(Object.keys(a).map(key => [key, COLOR_KEYS.includes(key) ? new T.Color(a[key]).lerp(new T.Color(b[key]), k).getHex() : Array.isArray(a[key]) ? a[key].map((x, i) => lerp(x, b[key][i], k)) : lerp(a[key], b[key], k)]));
function light(name, t) {
  const S = SETS[name], base = name === 'battle' ? mixLook(LOOK.storm, LOOK.day, ease(clamp((t - X('n-peace', .5)) / 6))) : name === 'vision' ? mixLook(LOOK.day, LOOK.night, nightOf(t)) : LOOK[S.look], Lk = { ...base, ...S.tint, focus: S.focus };
  applyLook(stage, Lk, { fogNear: S.look === 'interior' ? 40 : 70, fogFar: S.look === 'interior' ? 120 : 320 });
  if (S.look === 'interior') { stage.sky.visible = false; scene.background = new T.Color(0x0a0b0d); } else stage.sky.visible = true;
  const lamps = S.lamps ? lampsOf(...S.lamps) : [], f = v(...S.focus);
  lamps.sort((a, b) => a.position.distanceTo(f) - b.position.distanceTo(f));
  POOL.forEach((l, i) => { const s = lamps[i]; l.intensity = s ? (name === 'temple' ? 30 : 22) : 0; if (s) { l.position.copy(s.position).add(v(0, .3, 0)); l.color.set(name === 'temple' || name === 'gravity' ? 0xbfe8ff : 0xffb070); } });
  keyBase = (S.key ?? 1.2) * 6; // scaled by the shot's distance once its camera is known (keyed())
  if (dia.props.heartLight) dia.props.heartLight.intensity = name === 'temple' ? 10 : 0;
}

// ------------------------------------------------------------------ shots
const C = D.cams;
const shot = (at, scene, name, cam, lens) => ({ at, scene, name, cam, lens });
const fx = (p, l, f = 40) => C.fixed(p, l, f);
const shots = [
  shot(0, 'room309', 'Room 309', C.move([-66.6, G0 + 3.4, -55], [-66, G0 + 3, -55.6], [-57, G0 + 1.4, -63.5], [-55.5, G0 + 1.2, -64], 46)),
  shot(X('p-iron-door', -.4), 'room309', 'The fourth door', fx([-56.3, G0 + 1.15, -65.25], [-53, G0 + 1.3, -63.6], 52), { focus: kidP }),
  shot(X('p-push', -1.2), 'room309', 'Push', fx([-56.2, G0 + 2.5, -63.2], [-53, G0 + 1.1, -65.1], 50), { focus: kidP }),
  shot(X('both-whoa', -.5), 'room309', 'The light', C.move([-57.4, G0 + 1.1, -61], [-57, G0 + 1, -61.3], [-53.2, G0 + 1.5, -64.9], [-53.2, G0 + 1.7, -65.2], 50)),
  shot(X('p-where', -1.6), 'iron', 'Landing', fx([38.4, G0 + .7, 49.8], [40.1, G0 + .6, 53.2], 42), { focus: kidP }),
  shot(X('n-iron', -.2), 'iron', 'The Iron Block World', C.move([42.4, G0 + 6.5, 64.4], [41.6, G0 + 9, 63.4], [39, G0 + 7, 20], [39, G0 + 9, 16], 50)),
  shot(X('g-alert', -1.4), 'iron', 'Alert', fx([44.2, G0 + 1.4, 52.9], [40.1, G0 + 1.7, 51.6], 48), { focus: kidP }),
  shot(X('p-brains', -.2), 'iron', 'Iron brains', fx([42.6, G0 + 1, 54.9], [39.8, G0 + 1.3, 52.6], 42), { focus: kidP }),
  shot(X('k-who', -2), 'throne', 'The Iron King', C.move([38.2, G0 + 1.3, 15.6], [38.4, G0 + 1.2, 15.3], [40.4, G0 + 3.2, 7], [40.4, G0 + 3.6, 7], 52), { focus: king }),
  shot(X('k-shut', -.3), 'throne', 'Shut the door!', fx([43.8, G0 + 1.6, 14.6], [40.4, G0 + 3.4, 7], 52), { focus: king }),
  shot(X('p-nothing', -.2), 'throne', 'Nothing!', fx([40.2, G0 + 2.2, 8.6], [40, G0 + 1.1, 12.7], 40), { focus: kidP }),
  // the King's chop: from the side as he steps in and swings; low, at the stuck sword and the crack, as the twins scramble
  shot(SW0 - .05, 'throne', 'The chop', fx([46.2, G0 + 2.4, 13.8], [40.2, G0 + 2.8, 10.2], 50), { focus: king }),
  shot(SW_STRIKE + .3, 'throne', 'Stuck', fx([43.4, G0 + .8, 14.8], [SW_BITE.x, G0 + 1.2, SW_BITE.z - .6], 46), { focus: king }),
  // they run for the door · the guards slam it before they get there, and they arrive at it · the guards turn on
  // them and they flee · from inside the alley: they run in and crouch, the guards thunder past the mouth
  shot(X('n-slam', -1), 'iron', 'They ran', fx([45.5, G0 + 1.4, 50.6], [35, G0 + 1.2, 53.4], 46), { focus: kidP }),
  shot(X('n-slam', .9), 'iron', 'The door slammed', fx([40, G0 + 1.4, 48.8], [40, G0 + 1.6, 55], 46), { focus: kidL }),
  shot(X('l-cant-home', 2.0), 'iron', 'Chased', fx([43.4, G0 + 2.2, 44.6], [40.5, G0 + 1.3, 53], 50), { focus: kidL }),
  shot(CHASE0 + 3.2, 'iron', 'Into the alley', fx([58.4, G0 + 1.4, 33.6], [55, G0 + 1.3, 45], 52), { focus: kidP }),
  shot(X('v-shh', -1.2), 'alley', 'Old Vine', fx([58.9, G0 + 1.2, 39.2], [59, G0 + 2.3, 33.4], 46), { focus: vine }),
  shot(X('p-adventurers', -.2), 'alley', 'Adventurers', fx([59.4, G0 + 2.4, 34.3], [58.6, G0 + 1.1, 37.2], 46), { focus: kidP }),
  shot(X('v-ingot', -.6), 'alley', 'Lunch', fx([58.1, G0 + 2.9, 31.5], [58.4, G0 + 1.2, 36.8], 46), { focus: kidL }),
  shot(X('n-tunnel', -1.6), 'tunnel', 'The tunnel', C.move([-62.5, G0 + 1.7, 26.4], [-63.5, G0 + 1.6, 26.3], [-72, G0 + 1.3, 26], [-70, G0 + 1.3, 26], 46), { focus: kidL }),
  shot(X('p-minecart', -.1), 'tunnel', 'Who drove it?', fx([-57.4, G0 + 1.2, 26.6], [-61, G0 + .9, 26.5], 56), { focus: kidP }), // both twins, one behind each post
  shot(X('l-cover', -.2), 'tunnel', 'Skeletons', fx([-64.6, G0 + 1.5, 27.9], [-57, G0 + 1.4, 25.4], 46), { focus: kidL }), // the twins run for the posts, the skeletons beyond
  // the arrows thunk into the posts the twins crouch behind
  shot(ARROW_T0 + .55, 'tunnel', 'Arrows', fx([-57.6, G0 + 2.6, 27.7], [-60.2, G0 + 1.0, 26.4], 50), { focus: kidL }),
  shot(X('p-minecart', -2.4), 'tunnel', 'The minecart', fx([-57.8, G0 + 1.2, 27.6], [-54.2, G0 + .8, 25.8], 52)),
  // the montage: spiders (ahead of the twins, looking back down the tunnel), slimes (side-on), zombies (from behind
  // the twins, the zombies ahead; then the twins run back at us)
  shot(MONTAGE[0], 'tunnel', 'Cave spiders', fx([-68.4, G0 + 1.0, 26.0], [-78, G0 + .8, 26], 50), { focus: kidP }),
  shot(MONTAGE[1], 'tunnel', 'Magma slimes', fx([-74.6, G0 + 1.0, 28.5], [-76.2, G0 + .9, 24.8], 64), { focus: kidL }),
  shot(MONTAGE[2], 'tunnel', 'Zombie miners', fx([-80.6, G0 + 1.7, 27.4], [-71.4, G0 + 1.2, 25.9], 50), { focus: kidP }),
  shot(MONTAGE[3], 'tunnel', 'The diamond door', fx([-48.9, G0 + 1.5, 24.6], [-50.9, G0 + 1.4, 26.2], 50), { focus: kidL }),
  shot(X('d-welcome', -4), 'temple', 'The Diamond Temple', C.move([-44.2, G0 + .8, 29], [-43.6, G0 + .9, 28.6], [-28, G0 + 8, 26], [-28, G0 + 9, 26], 52), { focus: dia }),
  shot(X('p-guardian', -.2), 'temple', 'The guardian?', fx([-36.6, G0 + 1, 25], [-38.5, G0 + 1.2, 25.6], 46), { focus: kidP }),
  shot(X('d-secret', -.2), 'temple', 'A secret', C.move([-37, G0 + 1, 28.5], [-36.6, G0 + 1, 28.2], [-29, G0 + 7.5, 26], [-29, G0 + 8, 26], 50), { focus: dia }),
  // the flashback, a shot for each beat of the Diamond Golem's words (the constants V0... V_DRAIN)
  shot(V0, 'vision', 'Long ago', fx([20.4, G0 + 2.6, -58.2], [19.6, G0 + 1.4, -67.6], 54)),
  shot(V_FARM, 'vision', 'Farming', fx([24.4, G0 + 1.6, -50.6], [17.6, G0 + .9, -56.2], 50), { focus: guards[1] }),
  shot(V_BUILD, 'vision', 'Building', fx([21.6, G0 + 1.8, -68.0], [26.0, G0 + 1.2, -74.4], 52), { focus: guards[2] }),
  shot(V_NIGHT, 'vision', 'Zombies at night', fx([20.6, G0 + 2.3, -61.8], [18.8, G0 + 1.3, -75.4], 56), { focus: guards[0] }),
  shot(V_ARRIVE, 'vision', 'The strangers', fx([20.0, G0 + 1.0, -62.4], [20.0, G0 + 5.2, -73.6], 60)),
  shot(V_FRIEND, 'vision', 'Friends of humans?', fx([23.6, G0 + 2.7, -62.2], [19.4, G0 + 1.8, -73.6], 54), { focus: nap }),
  shot(V_ATTACK - .2, 'vision', 'The attack', fx([27.6, G0 + 2.4, -65.6], [19.0, G0 + 1.2, -71.0], 54), { focus: guards[0] }),
  shot(V_DRAIN, 'vision', 'Drained', fx([21.4, G0 + 1.8, -63.4], [20.0, G0 + 1.4, -71.0], 50), { focus: nap }),
  shot(X('r-more', -.2), 'vision', 'Take more!', fx([25.4, G0 + 1.7, -69.4], [22.6, G0 + 2.0, -74.0], 46), { focus: rad }),
  shot(X('n-great', -.2), 'vision', 'These iron things', fx([20.8, G0 + 1.7, -71.2], [16.8, G0 + 2.2, -74.2], 48), { focus: nap }),
  shot(X('l-no-wonder', -.3), 'temple', 'No wonder', fx([-36.5, G0 + 1.1, 23.2], [-38.6, G0 + 1.1, 26.2], 42), { focus: kidL }),
  // "the golems couldn't beat them, so they fled here with the villagers and shut the door": the flight, then the
  // great door sliding shut behind them (in the flashback's colours); then the Diamond Golem again: "only frightened"
  shot(V_FLEE, 'vision', 'They fled', fx([22.6, G0 + 2.4, -55.4], [16.4, G0 + 1.3, -64.6], 54), { focus: guards[0] }),
  shot(V_SHUT0, 'vision', 'The door shut', fx([-41.6, G0 + 1.7, 27.8], [-52, G0 + 1.4, 25.6], 56)),
  shot(X('d-afraid', 10.6), 'temple', 'Only frightened', fx([-37, G0 + 1, 28.5], [-29, G0 + 7.5, 26], 50), { focus: dia }),
  shot(X('d-take', -2.8), 'temple', 'The gift', fx([-41.5, G0 + 2.6, 33.2], [-33, G0 + 4.4, 26], 54)),
  shot(X('n-gems', -1.6), 'iron', 'Mended', fx([36.8, G0 + 1.7, 50.8], [40.2, G0 + 1.9, 55.6], 50), { focus: kidL }), // the door, and the twins fitting the gems (from the west: Old Vine stands east)
  shot(X('v-coming', -.3), 'iron', 'I\'m coming', fx([38.4, G0 + 2.1, 54.4], [42.6, G0 + 1.9, 51.9], 50), { focus: vine }),
  shot(X('n-dinner', -1.4), 'hall', 'Dinner', fx([-56.6, G0 + 1.9, -29.4], [-60, G0 + 1.7, -33.4], 48), { focus: ox }),
  shot(X('p-secret', -.2), 'hall', 'A big secret', fx([-59.6, G0 + 1, -30.3], [-60.4, G0 + 1.2, -28.4], 46), { focus: kidP }),
  shot(X('l-diamond', -.2), 'hall', 'The Diamond Golem told us', fx([-60.6, G0 + 1, -30.2], [-59.2, G0 + 1.2, -28.4], 46), { focus: kidL }),
  shot(X('p-names', -.2), 'hall', 'Nappa and Raditz', fx([-59.6, G0 + 1, -30.3], [-60.6, G0 + 1.2, -28.4], 46), { focus: kidP }),
  shot(X('b-those-two', -.2), 'hall', 'Those two?!', fx([-60.4, G0 + 2, -30.6], [-60, G0 + 2.3, -34], 42), { focus: ox }),
  shot(X('l-know-them', -.2), 'hall', 'You know them?', fx([-59.6, G0 + 1, -30.3], [-60.2, G0 + 1.2, -28.4], 46), { focus: kidL }),
  shot(X('b-saiyans', -.2), 'hall', 'Saiyans', fx([-60.4, G0 + 2, -30.6], [-60, G0 + 2.3, -34], 42), { focus: ox }),
  shot(X('p-help', -.2), 'hall', 'We must help', fx([-59.6, G0 + 1, -30.3], [-60.6, G0 + 1.2, -28.4], 46), { focus: kidP }),
  shot(X('b-plan', -.2), 'hall', 'The plan', fx([-60.4, G0 + 2, -30.6], [-60, G0 + 2.3, -34], 40), { focus: ox }),
  shot(X('l-finger', -.2), 'gravity', 'Not even a finger', fx([-30.2, G0 + 1.2, -60.6], [-30.2, G0 + 1.1, -58.4], 46), { focus: kidL }),
  shot(X('b-training', -.2), 'gravity', 'Training!', fx([-28.4, G0 + 2, -60.2], [-28.8, G0 + 2, -62.5], 42), { focus: ox }),
  shot(X('p-hundred', -3), 'gravity', 'The gravity room', C.move([-30, G0 + 1.8, -55.2], [-30, G0 + 2.2, -55.4], [-30, G0 + 3.2, -66], [-30, G0 + 4.2, -66], 50)),
  shot(X('n-day-one', -.2), 'gravity', 'Day one', fx([-24.6, G0 + .9, -54.8], [-29.6, G0 + .5, -60.4], 54)),
  shot(X('p-hand', -.3), 'gravity', 'My hand', fx([-31.4, G0 + .6, -62.6], [-31.2, G0 + .5, -60.2], 42), { focus: kidP }),
  shot(X('l-two-times', -.2), 'gravity', 'Two times!', fx([-28.6, G0 + .8, -60.5], [-28.8, G0 + .7, -58.4], 44), { focus: kidL }),
  shot(X('b-hardship', -.2), 'gravity', 'The coach', fx([-27.4, G0 + 1.2, -59.6], [-28.6, G0 + 1.6, -62.6], 42), { focus: ox }),
  shot(X('p-coach', -.2), 'gravity', 'Kneeling too?', fx([-31.4, G0 + .6, -62.6], [-31.2, G0 + .5, -60.2], 44), { focus: kidP }),
  shot(X('b-warmup', -.2), 'gravity', 'Warm-up pose', fx([-27.4, G0 + 1.2, -59.6], [-28.6, G0 + 1.6, -62.6], 42), { focus: ox }),
  shot(X('n-month', -.5), 'gravity', 'Break your limits', fx([-30, G0 + 1.8, -54.8], [-30, G0 + 2.2, -63], 52)),
  shot(X('p-why-not-us', -.2), 'gravity', 'Why not us?', fx([-31.8, G0 + 1.1, -60.3], [-33.8, G0 + 1.1, -58.3], 46), { focus: kidP }),
  shot(X('b-homework', -.2), 'gravity', 'Homework', fx([-27.6, G0 + 2, -59.6], [-27.4, G0 + 2.1, -62.6], 42), { focus: oxSuper }),
  shot(X('l-cheer', -.2), 'gravity', 'Only cheer?', fx([-31.8, G0 + 1.1, -60.3], [-33.4, G0 + 1.1, -57.9], 46), { focus: kidL }),
  // wide, from the room's corner: Pipilu's "Wait!" where he stands, and the twins' dash across the room to the chest
  shot(X('p-lasers', -1.2), 'gravity', 'To the chest', fx([-25.6, G0 + 1.8, -55.0], [-30.8, G0 + 1.0, -63.6], 60), { focus: kidP }),
  shot(X('p-lasers', 3.2), 'gravity', 'Two laser guns', fx([-26.6, G0 + 1.3, -61.4], [-24.8, G0 + 1.1, -65.2], 46), { focus: kidP }),
  shot(X('n-smash', -1.2), 'battle', 'The invasion', C.move([47.5, G0 + 1.4, 83], [46.5, G0 + 1.6, 81], [42, G0 + 12, 88], [40.5, G0 + 4, 71], 50), { focus: nap }),
  shot(SMASH - .9, 'battle', 'The gate', fx([46, G0 + 1.7, 58.6], [40.5, G0 + 3.8, 69], 48)),
  shot(X('n-tin-cans', -.3), 'battle', 'Tin cans', fx([36, G0 + 1.4, 55.8], [38, G0 + 4.6, 60.6], 46), { focus: nap }),
  shot(X('r-multiply', -.3), 'battle', 'Multiply', fx([46.2, G0 + 1.8, 57.6], [43.8, G0 + 5, 61], 46), { focus: rad }),
  shot(LAND - 1.1, 'battle', 'Two gold lights', fx([46.2, G0 + 1.1, 58.4], [40.2, G0 + 3.2, 53], 50), { focus: vineSuper }),
  shot(X('n-transform', -.2), 'battle', 'They transform?!', fx([44.5, G0 + 2.2, 54.2], [40, G0 + 3.4, 60.5], 52), { focus: nap }),
  ...fightShots(FP, FT0, G, C, FIGHT.bump).map(([at, name, cam, focus]) => shot(FT0 + at, 'battle', name, cam, { focus: { superGolem: vineSuper, bullSuper: oxSuper, nappa: nap, raditz: rad }[focus] })),
  shot(X('n-take-this', -.3), 'battle', 'Take this!', fx([49.6, G0 + 4.2, 54.2], [43.2, G0 + 4.0, 56.0], 58), { focus: nap }), // from the east: Nappa, the heroes and the blast's clear line past the door
  shot(X('p-distract', -1.6), 'battle', 'The plan', fx([34.6, G0 + 1.3, 41.4], [31.2, G0 + 1.1, 42.8], 40), { focus: kidP }),
  // side-on to the line of fire, so the charge, the beam and where it lands are all in the frame
  shot(X('p-full-power', .3), 'battle', 'Full power', fx([40.4, G0 + 2.0, 42.4], [34.4, G0 + 1.5, 46.9], 54), { focus: kidP }),
  shot(X('n-who-dares', -.2), 'battle', 'Who dares?', fx([34.2, G0 + 1.6, 45.4], [35.6, G0 + 2.4, 48.6], 46), { focus: nap }),
  shot(X('r-pests', -.2), 'battle', 'Little pests', fx([40.6, G0 + 2.4, 47.6], [38, G0 + 2.6, 50.5], 46), { focus: rad }),
  shot(X('p-squad', -.2), 'battle', 'Special squad', fx([36.0, G0 + 3.0, 41.6], [31.2, G0 + 1.0, 42.5], 44), { focus: kidP }),
  // wide, from outside the loop the chase runs round (CHASE_P/L/N): the twins and Nappa all in view, none near the lens
  // side-on again, lower and wider: both guns firing in turn, each bolt crossing the frame and bursting on Nappa (from
  // his side the twins' cover, the ore blocks, would hide them)
  shot(X('l-two-guns', .1), 'battle', 'Two guns', fx([38.4, G0 + 3.2, 40.4], [33.0, G0 + 1.2, 45.0], 60), { focus: kidL }),
  shot(RUN0, 'battle', 'The chase', fx([45.8, G0 + 2.6, 38.6], [33.6, G0 + 1.1, 40.2], 50), { focus: kidL }),
  shot(X('b-now', -.2), 'battle', 'Now!', fx([41, G0 + 2, 48.6], [42, G0 + 2.6, 53], 46), { focus: oxSuper }),
  shot(X('n-combined', -.2), 'battle', 'The golden beam', fx([33, G0 + 2.4, 53.5], [36.8, G0 + 2, 47.5], 54), { focus: vineSuper }),
  shot(X('n-combined', 5.2), 'battle', 'The charge', fx([35.5, G0 + 4, 58], [37, G0 + 1.6, 46], 48), { focus: oxSuper }),
  shot(COMBO_HIT + .35, 'battle', 'Blown away', C.move([36.5, G0 + 1.4, 49.5], [36.5, G0 + 1.5, 49.5], [35.7, G0 + 3.5, 43.8], [26, G0 + 30, 14], 52)),
  shot(X('n-peace', -.3), 'battle', 'Peace', C.move([42, G0 + 3, 38], [41, G0 + 4.5, 39], [40, G0 + 2.5, 50], [40, G0 + 3.5, 52], 50)),
  shot(X('k-thanks', -1.6), 'battle', 'Thank you', fx([42.6, G0 + 1.3, 53.6], [40, G0 + 3, 47.5], 46), { focus: king }),
  // "a crowd of iron golems came through the iron door into the human world": out of Room 309's door, then the column
  // marching down the street at us, the town behind them
  shot(X('n-crowd', -1.4), 'room309', 'Through the door', fx([-55.8, G0 + 1.7, -57.4], [-53, G0 + 1.9, -64.6], 52), { focus: guards[5] }),
  shot(MARCH0, 'town', 'The human world', fx([74.2, G0 + 2.2, -61.5], [77.4, G0 + 2.4, -44], 52)),
  shot(X('x-what-use', -.2), 'town', 'What use?', fx([72.4, G0 + 1.4, -56.2], [70.5, G0 + 1.5, -53.5], 44), { focus: passer }),
  shot(X('l-robots', -.2), 'town', 'Clever robots', fx([70, G0 + 1.3, -54.2], [68.4, G0 + 1.2, -56.4], 44), { focus: kidL }),
  shot(X('n-montage', -.2), 'town', 'The iron kitchen', fx([62.4, G0 + 1.6, -69.4], [62.2, G0 + 1.4, -75.6], 48), { focus: guards[0] }),
  shot(SWEEP, 'town', 'Sweeping', fx([66.8, G0 + 1.5, -62.0], [70.4, G0 + .7, -65.0], 48), { focus: guards[3] }),
  // the building rises floor by floor (from the street, wide enough for all ten storeys)
  shot(BUILD, 'town', 'Ten storeys in a day', fx([67.5, G0 + 2.4, -49.5], [83.5, G0 + 13, -71], 58)),
  shot(X('e-how-fast', -.6), 'town', 'Ten storeys', fx([79.6, G0 + 1.3, -54.6], [77.4, G0 + 3.2, -62], 52), { focus: eng }),
  shot(X('v-no-lunch', -.2), 'town', 'No lunch', fx([77.4, G0 + 2.6, -58.0], [70.2, G0 + 2.0, -60.8], 40), { focus: vine }),
  shot(X('p-envy', -.2), 'town', 'Envy', fx([69, G0 + 1.1, -59.6], [67.6, G0 + 1.2, -58.2], 40), { focus: kidP }),
  shot(TEACH0, 'town', 'Teaching robots', fx([74.2, G0 + 1.5, -51.6], [72.2, G0 + 1.2, -46.2], 48)),
  shot(TEACH1, 'town', 'The robots try', fx([71.2, G0 + 1.4, -51.4], [74.2, G0 + 1.1, -46.6], 50), { focus: robots[1] }),
  shot(HELP0, 'town', 'Best helpers', fx([66.2, G0 + 1.8, -56.4], [71.2, G0 + 2.0, -50.4], 50), { focus: guards[5] }),
  shot(HELP1, 'hill', 'Sunset', fx([66.6, 9.7, -33], [69.6, 9.1, -27], 46), { focus: vine }),
  shot(X('p-smiling', -.2), 'hill', 'It smiles', fx([69.25, 9.75, -29.6], [69.2, 9.65, -27], 40), { focus: vine }),
];

shots.sort((a, b) => a.at - b.at);
/** A camera that shakes with each impact (and rumbles while the golden beam holds). */
const shaken = cam => (t, k) => {
  const c = cam(t, k); let a = 0;
  for (const e of IMPACTS) { const d = t - e.t; if (d >= 0 && d < 1.4) a += e.shake * Math.exp(-d * 4.5); }
  if (t > BEAM_REACH && t < COMBO_HIT) a += .04;
  if (a > .002) { const n = v(Math.sin(t * 61.3) + Math.sin(t * 23.1), .7 * (Math.sin(t * 47.9 + 1.3) + Math.sin(t * 17.3)), Math.sin(t * 53.1 + 2.1) + Math.sin(t * 29.7)).multiplyScalar(a * .5); c.pos.add(n); c.look.add(n.multiplyScalar(.4)); }
  return c;
};
for (const sh of shots) sh.cam = shaken(keyed(sh.cam));

// key frames for review: [id, time, title]
const KEYFRAMES = [
  ['01-title', 2.6, 'Title · 铁门大冒险, Room 309'], ['02-door', X('p-serious', 1), 'The fourth door: "Doesn’t it ever smile?"'], ['03-light', X('both-whoa', .6), 'The door opens; white light pulls them in'],
  ['04-iron-world', X('n-iron', 3), 'The Iron Block World'], ['05-alert', X('g-alert', 1), 'A guard golem: "Alert! Alert!"'], ['06-king', X('k-strangers', 2.5), 'The Iron King: "two strangers who looked like humans"'],
  ['07-slammed', X('l-cant-home', .5), 'The door slammed and cracked: "We can’t get home!"'], ['08-ingot', X('v-ingot', .6), 'Old Vine: "Lunch? ...Iron ingot?"'],
  ['09-tunnel', X('l-ores', 1), 'The mine tunnel by flashlight'], ['10-minecart', X('p-minecart', -.5), 'The minecart bowls the skeletons over'], ['11-riddle', X('p-advanced', .6), 'The diamond door opens: "not very advanced"'],
  ['12-temple', X('d-welcome', .8), 'The Diamond Temple'], ['13-vision', X('r-more', .5), 'The vision: "Nappa, take more!"'], ['14-gift', X('d-take', 1.6), 'The Diamond Heart and the Emerald Crystal'],
  ['15-mended', X('n-gems', 2.8), 'The door mended'], ['16-feast', X('p-secret', 2), 'Bull Demon King at dinner'], ['17-day-one', X('n-day-one', .5), 'Day one at 100× gravity'],
  ['18-coach', X('b-warmup', .5), '"The correct warm-up pose!"'], ['19-super', X('b-broke-through', .6), 'Super Iron Golem and Super Bull Demon King'], ['20-lasers', X('p-lasers', 2.5), 'Dad’s Divine Laser Guns'],
  ['21-invasion', X('n-tin-cans', 1), 'The Saiyans break in'], ['22-heroes', X('sg-us', .4), '"Your fight is with us!"'], ['23-air', X('n-old-hands', 2.5), 'The fight in the air'],
  ['24-laser', X('p-full-power', 1.6), 'Divine Laser, full power'], ['25-chase', X('p-faster', .2), '"They’re faster than us!"'], ['26-together', X('n-combined', 3), 'Together: the golden shockwave'],
  ['27-thanks', X('k-thanks', 1.5), 'The Iron King: "I misjudged you."'], ['28-kitchen', X('n-montage', 2), 'The iron kitchen'], ['29-tower', X('v-no-lunch', .4), '"We don’t need rest. Or lunch."'],
  ['30-smile', X('p-smiling', 1), 'Sunset: Old Vine smiles'],
].map(([id, t, title]) => ({ id, t: +t.toFixed(2), title }));

const directors = { room309: directRoom, iron: directIron, throne: directThrone, alley: directAlley, tunnel: directTunnel, temple: directTemple, vision: directVision, hall: directHall, gravity: directGravity, battle: directBattle, town: directTown, hill: directHill };
/**
 * The soundtrack: every voiced line at its time (lines not voiced yet are silent), with a hall's echo in the temple and
 * the throne room, and a soft drone under each scene. Music and sound effects come later.
 */
async function soundtrack() {
  const SR = 48000, BASE = import.meta.env?.BASE_URL ?? '/', ctx = new OfflineAudioContext(2, Math.ceil(SR * story.duration), SR);
  const master = ctx.createDynamicsCompressor(); master.threshold.value = -14; master.ratio.value = 3; master.connect(ctx.destination);
  const ir = ctx.createBuffer(2, SR * 2.6, SR); let seed = 3; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (rnd() * 2 - 1) * Math.exp(-i / SR * 2.4); }
  const verb = ctx.createConvolver(); verb.buffer = ir; const verbOut = ctx.createGain(); verbOut.gain.value = .5; verb.connect(verbOut).connect(master);
  const report = [];
  for (const line of story.lines) {
    if (!line.voiced) continue;
    const res = await fetch(`${BASE}cinema-iron/audio/${line.id}.wav`); if (!res.ok) continue;
    const src = ctx.createBufferSource(); src.buffer = await ctx.decodeAudioData(await res.arrayBuffer());
    const g = ctx.createGain(); g.gain.value = 1; src.connect(g).connect(master);
    const big = ['temple', 'throne'].includes(line.scene) || line.who === 'diamond', send = ctx.createGain(); send.gain.value = big ? .35 : line.face ? .06 : .03; g.connect(send).connect(verb);
    src.start(line.start); report.push({ id: line.id, start: line.start, duration: +src.buffer.duration.toFixed(3) });
  }
  // the fight's sounds, from the same IMPACTS as its picture: each hit a falling low thump and a burst of filtered noise;
  // each beam a rising hum while it fires; whooshes for the fly-in, the landing and the charge; war drums under it all
  const sfx = ctx.createGain(); sfx.gain.value = .5; sfx.connect(master); const sfxVerb = ctx.createGain(); sfxVerb.gain.value = .3; sfx.connect(sfxVerb).connect(verb);
  const noise = ctx.createBuffer(1, SR * 3, SR); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; }
  const noiseBurst = (t0, len, f0, f1, gain, type = 'lowpass', q = .7) => {
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noise; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + len);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + Math.min(.02, len / 4)); g.gain.exponentialRampToValueAtTime(.0001, t0 + len);
    n.connect(f).connect(g).connect(sfx); n.start(t0); n.stop(t0 + len + .05);
  };
  const thump = (t0, f0, f1, len, gain) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + len);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + len);
    o.connect(g).connect(sfx); o.start(t0); o.stop(t0 + len + .05);
  };
  for (const e of IMPACTS) {
    const big = Math.min(1, e.shake * 1.6);
    thump(e.t, 120, 36, .35 + big * .9, .25 + big * .75);
    noiseBurst(e.t, .25 + big * 1.4, e.chunks ? 2600 : 5200, 260, .2 + big * .6);
    if (e.sparks) noiseBurst(e.t + .02, .3, 9000, 3000, .08 + big * .1, 'highpass');
  }
  for (const w of FP.fight.whooshes) noiseBurst(FT0 + w.t, w.len, 700, 3400, .06 + .05 * w.weight, 'bandpass', 1.6);
  for (const [t0, t1, f0] of [[BLAST - .8, BLAST_HIT + .3, 140], [COMBO - .3, COMBO_HIT + .5, 110], [X('p-full-power', .9), X('p-full-power', 2.6), 520]]) {
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = f0 * 6;
    o.frequency.setValueAtTime(f0, t0); o.frequency.linearRampToValueAtTime(f0 * 1.8, t1);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.12, t0 + .3); g.gain.setValueAtTime(.12, t1 - .2); g.gain.exponentialRampToValueAtTime(.0001, t1);
    o.connect(f).connect(g).connect(sfx); o.start(t0); o.stop(t1 + .05);
  }
  for (const [t0, len] of [[X('n-smash', -.6), SMASH - X('n-smash', -.6)], [LAND - .75, .8], [X('n-combined', 5.5), COMBO_HIT - X('n-combined', 5.5)], [COMBO_HIT + .1, 2.5], [SMASH + .1, 2.4]]) noiseBurst(t0, len, 300, 2400, .18, 'bandpass', 1.4);
  for (let tb = X('n-smash', -.6), i = 0; tb < PEACE - 1; tb += .6, i++) if (i % 8 !== 7) thump(tb, i % 4 === 0 ? 70 : 90, 45, .35, i % 4 === 0 ? .32 : .16);
  // a soft drone per scene: a low chord that swells in and out with the scene
  const CHORD = { room309: [45, 52, 57], iron: [50, 57, 62], throne: [43, 50, 55], alley: [50, 57, 62], tunnel: [40, 47, 52], temple: [52, 59, 64], vision: [47, 54, 59], hall: [45, 52, 57], gravity: [48, 55, 60], battle: [41, 48, 53], town: [50, 57, 62], hill: [45, 52, 57] };
  const music = ctx.createGain(); music.gain.value = .025; music.connect(master); music.connect(verb);
  for (const [scene, notes] of Object.entries(CHORD)) {
    const ls = story.lines.filter(l => l.scene === scene); if (!ls.length) continue;
    for (const run of ls.reduce((runs, l) => { const r = runs.at(-1); if (r && l.start - r[1] < 20) r[1] = l.start + l.est; else runs.push([l.start - 1.5, l.start + l.est]); return runs; }, [])) {
      const [a, b] = [Math.max(0, run[0]), Math.min(story.duration, run[1] + 2)];
      for (const m of notes) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = 440 * 2 ** ((m - 69) / 12); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.6, a + 2); g.gain.setValueAtTime(.6, Math.max(a + 2, b - 2)); g.gain.linearRampToValueAtTime(0, b); o.connect(g).connect(music); o.start(a); o.stop(b + .1); }
    }
  }
  return { buffer: await ctx.startRendering(), report: { voiced: report.length, of: story.lines.length, lines: report } };
}
const grade = name => name === 'vision' ? 'grayscale(.2) sepia(.5) hue-rotate(175deg) saturate(1.5) brightness(1.08)' : name === 'hill' ? 'saturate(1.1)' : 'saturate(1.05)';
// the fight's physics, baked once when the page loads (cineBake.js): iron chunks and road stones that fly, bounce and
// stay where they land, and sparks that glow and burn out. They burst from fixed points, so the bake needs no posing
// of the film and covers only the fight (from the gate to the peace). ?physics=off leaves them out.
let physics = null;
if (query.get('physics') !== 'off') {
  physics = createBake({ from: SW_STRIKE - .5, duration: SWEEP, rate: 60 }); // from the King's sword (the arrows, the skeletons) through the battle to the iron chunks from the kitchen golem's pan
  const chunks = physics.debris({ ground: G, restitution: .3, friction: .5, events: IMPACTS.flatMap(e => (e.chunks ?? []).map(c => ({ t: e.t, ...c }))) });
  chunks.mesh.material = new T.MeshStandardMaterial({ color: 0xffffff, metalness: .55, roughness: .45 });
  const sparks = physics.debris({ ground: G, restitution: .45, friction: .3, events: IMPACTS.filter(e => e.sparks).map((e, i) => ({ t: e.t, at: e.at, life: .9, size: [.04, .09], speed: [4, 10], spread: .9, seed: 70 + i, spin: [10, 30], ...e.sparks })) });
  sparks.mesh.material = new T.MeshBasicMaterial({ color: new T.Color(5, 5, 5) }); sparks.mesh.castShadow = sparks.mesh.receiveShadow = false;
}
/** The white flash of each impact, over the picture. */
const overlay = (ink, t) => {
  let a = 0; for (const e of IMPACTS) { const d = t - e.t; if (d >= 0 && d < .6) a = Math.max(a, (e.flash ?? 0) * .4 * Math.exp(-d * 11)); }
  if (a > .01) { ink.save(); ink.globalCompositeOperation = 'lighter'; ink.fillStyle = `rgba(255,238,210,${Math.min(.35, a)})`; ink.fillRect(0, 0, 1280, 720); ink.restore(); }
  // an impact frame on the heaviest blows: lines bursting from the point of contact for three frames
  const e = IMPACTS.find(e => e.fight && e.weight >= 3 && t >= e.t && t < e.t + .13);
  if (e) {
    const p = v(...e.at).project(stage.camera); if (p.z < 1) {
      const cx = (p.x + 1) / 2 * 1280, cy = (1 - p.y) / 2 * 720, k = 1 - (t - e.t) / .13; let r = 9.7;
      ink.save(); ink.globalCompositeOperation = 'lighter'; ink.strokeStyle = `rgba(255,246,225,${.3 * k})`;
      for (let i = 0; i < 36; i++) { r = (r * 16807) % 2147483647; const a2 = i / 36 * Math.PI * 2 + (r % 100) / 300, r0 = 120 + (r % 120), r1 = 900; ink.lineWidth = 1 + (r % 3); ink.beginPath(); ink.moveTo(cx + Math.cos(a2) * r0, cy + Math.sin(a2) * r0); ink.lineTo(cx + Math.cos(a2) * r1, cy + Math.sin(a2) * r1); ink.stroke(); }
      ink.restore();
    }
  }
};
await D.mount({
  shots, directors, reset, light, grade, physics, overlay,
  soundtrack,
  wavBase64: (await import('./claudeSound.js')).wavBase64,
});
window.pilot.keyframes = KEYFRAMES;
/** Debug: where every visible actor and the camera are, after renderFrame(t). */
window.pilot.debug = { stage, cast, beams: { blast, napBlast, laser } }; // for probe scripts
window.pilot.where = () => JSON.stringify({ camera: stage.camera.position.toArray().map(v => +v.toFixed(2)), actors: Object.fromEntries(cast.filter(a => a.visible).map(a => [a.name, a.position.toArray().map(v => +v.toFixed(2))])) });

/**
 * Check every shot against the guidelines' camera rules (CINEMA_GUIDELINES.md §5), at five moments in it:
 *   blocked: things within 1.5 m of the lens (an actor, a prop or a block) covering more than 12% of the picture
 *   inside: the lens inside a block
 *   speaker: the actor speaking is on set but out of the picture, or hidden behind something
 * Returns [{ shot, t, problem }]. film/scripts/check-film-shots.mjs prints it.
 */
window.pilot.checkShots = async () => {
  const out = [], ray = new T.Raycaster(), cam = stage.camera, P = new T.Vector3(), D3 = new T.Vector3();
  const solid = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !PASS_LIGHT.has(id); };
  const things = [...cast, ...scene.children.filter(o => o.isGroup && !cast.includes(o) && o !== stage.mountains && o !== stage.clouds)];
  const voxelHit = (o, d, far) => { for (let s = .05; s < far; s += .05) if (solid(o.x + d.x * s, o.y + d.y * s, o.z + d.z * s)) return s; return Infinity; };
  const shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; }; // the raycaster ignores visibility
  const owner = o => { while (o && !cast.includes(o)) o = o.parent; return o; };
  for (const [i, sh] of shots.entries()) {
    const end = shots[i + 1]?.at ?? story.duration;
    for (const k of [.08, .3, .5, .7, .92]) {
      const t = +(sh.at + (end - sh.at) * k).toFixed(2);
      window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
      const o = cam.position;
      if (solid(o.x, o.y, o.z)) { out.push({ shot: sh.name, t, problem: 'the lens is inside a block' }); continue; }
      let near = 0, who = new Map();
      for (let gx = 0; gx < 11; gx++) for (let gy = 0; gy < 7; gy++) {
        ray.setFromCamera(new T.Vector2(-1 + (gx + .5) / 5.5, -1 + (gy + .5) / 3.5), cam); ray.far = 1.5;
        const h = ray.intersectObjects(things, true).find(x => shown(x.object) && !x.object.isPoints);
        const v = voxelHit(ray.ray.origin, ray.ray.direction, 1.5);
        if (h || v < 1.5) { near++; const name = h && h.distance < v ? (owner(h.object)?.name ?? 'a prop') : 'a block'; who.set(name, (who.get(name) ?? 0) + 1); }
      }
      if (near / 77 > .12) out.push({ shot: sh.name, t, problem: `${Math.round(near / 77 * 100)}% of the picture is covered within 1.5 m of the lens (${[...who].map(([n, c]) => n + ' ' + c).join(', ')})` });
      // actors inside a wall, or floating with nothing under them (the Saiyans and the flyers are meant to fly)
      for (const a of cast) {
        if (!a.visible) continue;
        const p = a.position, mid = p.y + .9 * a.scale.y;
        if (solid(p.x, mid, p.z) && Math.abs(a.rotation.x) < .5) out.push({ shot: sh.name, t, problem: `${a.name} stands inside a block` });
        const flies = ['nappa', 'raditz', 'bullSuper'].includes(a.name) || a.userData.airborne || Math.abs(a.rotation.x) > .5;
        if (!flies && p.y - G(p.x, p.z) > .35) out.push({ shot: sh.name, t, problem: `${a.name} floats ${(p.y - G(p.x, p.z)).toFixed(1)} m above the ground` });
      }
      const line = story.lines.find(l => t >= l.start && t < l.start + (l.duration ?? l.est));
      const sp = line?.face && !['both-whoa'].includes(line.id) && cast.find(a => a.name === line.face);
      if (sp?.visible) {
        const head = headPos(sp, P), ndc = head.clone().project(cam);
        if (Math.abs(ndc.x) > .95 || ndc.y < -.75 || ndc.y > .95 || ndc.z > 1) out.push({ shot: sh.name, t, problem: `${sp.name} speaks (${line.id}) out of the picture` });
        else {
          D3.subVectors(head, o); const dist = D3.length(); D3.normalize(); ray.set(o, D3); ray.far = dist;
          const h = ray.intersectObjects(things, true).find(x => owner(x.object) !== sp && shown(x.object) && !x.object.isPoints && !x.object.material?.transparent);
          const v = voxelHit(o, D3, dist - .3);
          if (h && h.distance < dist - .3) out.push({ shot: sh.name, t, problem: `${sp.name} speaks (${line.id}) hidden behind ${owner(h.object)?.name ?? 'a prop'}` });
          else if (v < dist - .3) out.push({ shot: sh.name, t, problem: `${sp.name} speaks (${line.id}) hidden behind a block` });
        }
      }
      await new Promise(r => setTimeout(r, 0));
    }
  }
  return out;
};

/**
 * Nothing goes through anything solid unless the film breaks it on purpose (the fight-scene skill, "Solid things"):
 * at every moment from..to, each visible actor's body and each beam is tested against the solid props
 * (SOLID_PROPS, while they stand) and the world's blocks. Returns [{ what, through, from, to }].
 * film/scripts/check-film-solids.mjs prints it.
 */
// props that are solid while they stand: the town gate stands until Nappa punches it in (SMASH), the iron door
// in the battle square is never touched (the fight is staged round it)
// (Room 309's door is solid only while it is shut: open, it is a doorway full of light)
const SOLID_PROPS = [{ name: 'the iron door in the battle square', obj: portal.group }, { name: 'the iron door of Room 309', obj: door309.group, while: t => t < X('both-whoa', -.6) }, { name: 'the town gate', obj: gatePanel }, { name: 'the minecart', obj: cart }];
const BEAMS = [["Old Vine’s golden beam", blast], ["Nappa’s blast", napBlast], ["the twins’ laser", laser], ["the drain", drain[0]], ["the drain", drain[1]]];
// What the words promise, on screen (film/guides/STORY_CONSISTENCY.md; film/scripts/check-film-story.mjs): for each line that
// states something visible, what must be seen while it is heard (or just after).
const cam = stage.camera, seen = o => onScreen(cam, o), anySeen = list => list.some(seen);
const SHOWS = {
  'n-slam': [['the twins run for the door', () => anySeen([kidP, kidL]) && kidP.userData.gait?.stride > .2],
    ['the guards slam the door', t => t > SLAM - .7 && t < SLAM + .3 && seen(portal.group) && anySeen([guards[0], guards[1]])],
    ['the door shut and split, before the twins reach it', t => t > SLAM && t < X('n-slam', 3.6) && seen(portal.group)]],
  'l-cant-home': [['the guards turn on them and chase them (in the pause after the line)', t => t > CHASE0 && anySeen([guards[0], guards[1]]) && (guards[0].userData.gait?.stride ?? 0) > .2, { after: 9 }]],
  'p-full-power': [['the full-power laser beam', () => seen(laser)], ['it hits Nappa', t => t > LASER_HIT && t < LASER_HIT + .5 && seen(nap)]],
  'l-two-guns': [['both guns firing bolts', () => bolts.some(seen)], ['the bolts bursting on Nappa', () => seen(nap) && bolts.some(seen)]],
  'n-monsters': [['cave spiders', () => anySeen(spiders)], ['magma slimes', () => anySeen(slimes)], ['zombie miners', () => anySeen(zombies)], ['the diamond door', () => seen(dDoor.group)]],
  'n-montage': [['a golem cooking (the pan)', () => seen(pan) && seen(guards[0])], ['a golem sweeping', () => seen(broom)], ['an iron floor tile swept away', () => seen(tile) && tileHole.visible],
    ['ten storeys going up', t => towerBuilt(t) > 0 && towerBuilt(t) < 10 && anySeen(towerFloors)]],
  'e-how-fast': [['the ten-storey building', t => towerBuilt(t) >= 10 && anySeen(towerFloors)]],
  'n-crowd': [['a crowd of golems arriving', () => guards.slice(5).filter(seen).length >= 3]],
  'n-teach': [['robots learning from golems', () => anySeen(robots) && anySeen(guards)]],
  'p-lasers': [['the twins run to the chest', t => t < X('p-lasers', 3) && anySeen([kidP, kidL]) && (kidP.userData.gait?.stride ?? 0) > .2], ['the laser guns', () => anySeen([gunP, gunL])]],
};
window.pilot.checkStory = (o = {}) => claimChecker({ claims: SHOWS, lines: story.lines, render: t => window.pilot.renderFrame(t), ...o });
window.pilot.stillness = (o = {}) => stillness({ lines: story.lines, render: t => window.pilot.renderFrame(t), cast, camera: cam, ...o });
window.pilot.storySheets = (o = {}) => storySheets({ lines: story.lines, capture: t => window.pilot.capture(t), ...o });
window.pilot.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 12 } = {}) => {
  const found = [], A = new T.Box3(), B = new T.Box3(), M = new T.Box3(), P = new T.Vector3(), up = new T.Vector3();
  const shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
  const solid = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !PASS_LIGHT.has(id); };
  /** An actor's body: its opaque meshes only (an aura, a glow or a beam it holds is not a body), shrunk a little. */
  const body = (a, arms = true) => {
    A.makeEmpty();
    const skip = new Set(arms ? [] : ['armL', 'armR'].map(k => a[k]).filter(Boolean));
    const under = o => { for (; o && o !== a; o = o.parent) if (skip.has(o)) return true; return false; };
    // each mesh on its own (setFromObject would also take in everything parented under it: the arms hang under the torso)
    a.traverse(o => { if (o.isMesh && shown(o) && !under(o) && !o.material?.transparent && o.material?.blending !== T.AdditiveBlending) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); A.union(M.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } });
    if (A.isEmpty()) return null;
    const s = A.getSize(P).multiplyScalar(.12); return A.clone().expandByVector(s.negate());
  };
  for (let t = from; t <= to; t = +(t + step).toFixed(4)) {
    window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    const props = SOLID_PROPS.filter(p => shown(p.obj) && (p.while?.(t) ?? true)).map(p => ({ name: p.name, box: new T.Box3().setFromObject(p.obj).expandByScalar(-.03) }));
    for (const a of cast) {
      if (!shown(a)) continue;
      const b = body(a); if (!b) continue;
      const core = body(a, false) ?? b; // hands may touch what they push or hold; the body itself may not go in
      for (const p of props) if (core.intersectsBox(p.box)) found.push([a.name, p.name, t]);
      // the body's core against the blocks (feet stand on the top of a block, so the bottom fifth is left out)
      const lo = b.min, hi = b.max, h = hi.y - lo.y;
      let inBlock = null;
      for (const fx of [.3, .5, .7]) for (const fy of [.3, .55, .8]) for (const fz of [.3, .5, .7]) { const x = lo.x + (hi.x - lo.x) * fx, y = lo.y + h * fy, z = lo.z + (hi.z - lo.z) * fz; if (!inBlock && solid(x, y, z)) inBlock = [x, y, z].map(Math.floor); }
      if (inBlock) found.push([a.name, 'a block', t, inBlock]);
    }
    for (const [name, beam] of BEAMS) {
      if (!shown(beam)) continue;
      up.set(0, 1, 0).applyQuaternion(beam.quaternion).multiplyScalar(beam.scale.y / 2);
      for (let k = .05; k <= .95; k += .03) {
        P.copy(beam.position).addScaledVector(up, k * 2 - 1);
        const p = props.find(p => p.box.containsPoint(P));
        if (p) { found.push([name, p.name, t]); break; }
        if (solid(P.x, P.y, P.z)) { found.push([name, 'a block', t, [P.x, P.y, P.z].map(Math.floor)]); break; }
      }
    }
    if (Math.round(t / step) % 24 === 0) await new Promise(r => setTimeout(r, 0));
  }
  // one line per thing and obstacle and stretch of time
  const out = [];
  for (const [what, through, t, at] of found) {
    const last = out.findLast(o => o.what === what && o.through.startsWith(through));
    if (last && t - last.to <= step * 1.5) last.to = t; else out.push({ what, through: at ? `${through} at ${at}` : through, from: t, to: t });
  }
  return out.sort((a, b) => a.from - b.from);
};
