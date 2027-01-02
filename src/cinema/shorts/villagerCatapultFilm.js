// "POV: You Raised Emerald Prices": a 29 s vertical short (1080 x 1920, 30 fps) on the Opus CATAPULT skill. The world, the
// light, the engines, the host, the breaks and the dust are the skill test's (skillTests/catapultOpusFilm.js); the lenses are
// made for a tall frame (a vertical fov of 60 is 36 degrees across). Nothing is cropped: the renderer's own size is 1080 x 1920.
//   villagerCatapultStory.js  the flight list, the shots, the captions    villagerCatapultSet.js   the city, its three breaks
//   villagerCatapultCast.js   the merchant, his emerald, the giants       villagerCatapultPlay.js  who does what
//   villagerCatapultSound.js  the soundtrack                              render-vertical.mjs      the MP4
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { VILLAGER_STORY as story, SHOTS, shotBy, THROWS, HITS, ENGINES, DURATION, CAPTIONS, CAPTION_BOX } from './villagerCatapultStory.js';
import { GY, CHUNKS, ENGINE_Z, BASTION, washGround } from '../skillTests/catapultOpusSet.js';
import { buildShortSet, carveBreaks, carveClean, fallOf, shardsOf, PERCH, STUMP } from './villagerCatapultSet.js';
import * as CAST from './villagerCatapultCast.js';
import { createPlay, BOULDER, TAG, PERCHED } from './villagerCatapultPlay.js';
import { soundtrackOf } from './villagerCatapultSound.js';
import { FRAME, createStage, meshWorld, addSkyAndHorizon, applyLook, blockMaterial } from '../claudeStage.js';
import { mergeLand } from '../skillTests/armyRushBattleSet.js';
import { createDirector } from '../claudeDirector.js';
import { gameSky, gameShader } from '../cineGameLand.js';
import { createLookRig, createLookProbe } from '../cineLook.js';
import { compactCast, compactPilot } from '../cineCompact.js';
import { faceScript, auditFaces } from '../cineFaceAct.js';
import { createFlickerProbe, orbitViews } from '../cineFlicker.js';
import { wavBase64 } from '../claudeSound.js';
import { impactCam } from '../cineCamera.js';
import { armAngle, boulderAt, frameRock } from '../cineCatapultOpusFlight.js';
import { createEngineRow, createSiegeTowers, createBoulders, createRope } from '../cineCatapultOpusEngine.js';
import { createRubble } from '../cineCatapultOpusMasonry.js';
import { createAir, burst, trails, roll, column, drift } from '../cineCatapultOpusDust.js';
import { createHost, createStandards, blockOf } from '../cineCatapultOpusHost.js';
import { rngOf } from '../cineCatapultOpusBreak.js';

const v = (x, y, z) => new T.Vector3(x, y, z), S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k;
const mark = (() => { let last = performance.now(); return what => { const n = performance.now(); console.info(`[short] ${what}: ${Math.round(n - last)} ms`); last = n; }; })();

// ------------------------------------------------------------------ a tall frame: set before the stage makes its renderer
const PARAMS = new URLSearchParams(location.search), EXPORT = PARAMS.has('export'), THEATER = !EXPORT && (PARAMS.has('theater') || Boolean(globalThis.__THEATER_CONFIG__));
/** The film's own size; a smaller one only for looking (?size=540), and for the Theater's live picture. */
export const SIZE = { width: 1080, height: 1920 }, ASPECT = SIZE.width / SIZE.height;
{ const w = EXPORT ? Number(PARAMS.get('size')) || SIZE.width : 720; Object.assign(FRAME, { width: w, height: Math.round(w / ASPECT), supersample: 1 }); }

// ------------------------------------------------------------------ the world, whole and broken
const stage = await createStage({ seed: 4111, chunks: CHUNKS, cine: true, extraTextures: ['andesite.png', 'oak_log.png', 'brown_wool.png', 'white_wool.png', 'spruce_planks.png', 'red_wool.png'] });
stage.camera.aspect = ASPECT; stage.camera.updateProjectionMatrix();
const { scene, M, tex } = stage;
Object.assign(M, { rope: blockMaterial(tex.white_wool, 0x9c8a68), hide: blockMaterial(tex.brown_wool, 0xb79a7c), rock: blockMaterial(tex.andesite, 0xe4e0da), darkLog: blockMaterial(tex.oak_log, 0xe2ded6), dark: blockMaterial(tex.spruce_planks, 0xdad4ca), banner: blockMaterial(tex.red_wool, 0xb08a84), iron: blockMaterial(tex.iron_block, 0x5c6066) });
for (const [m, c] of [[M.darkLog, [.92, 1.12, 1.95]], [M.dark, [.92, 1.12, 1.9]]]) m.color.setRGB(...c);
mark('stage');
const set = buildShortSet(stage); mark('set built');
const meshed = meshWorld(stage, { surfaces: { pbr: true } }); mark('world meshed');
const carved = carveClean({ set, hits: HITS, shard: shardsOf(rngOf) }), BRK = carved.breaks; mark(`breaks run (${carved.tried.join(', ')})`);
const ruins = {}; // each break: the whole chunks and the broken ones, one or the other
for (const [name, b] of Object.entries(BRK)) { const whole = b.keys.flatMap(k => meshed.chunkMeshes.get(k) ?? []), g = new T.Group(); g.name = `broken: ${name}`; scene.add(g); meshed.remesh(b.keys, g); for (const k of b.keys) meshed.chunkMeshes.delete(k); ruins[name] = { whole, broken: g, t: b.t }; }
carved.restore();
washGround([...meshed.chunkMeshes.values()].flat());
const merged = mergeLand({ scene }, meshed.chunkMeshes, { cell: 96 }); mark(`broken chunks, merged ${merged.before} -> ${merged.after}`);
const FILES = new Map(Object.entries({ CALCITE: 'calcite', QUARTZ_BLOCK: 'quartz_block_side', SMOOTH_QUARTZ: 'quartz_block_bottom', POLISHED_DIORITE: 'polished_diorite', DIORITE: 'diorite', POLISHED_ANDESITE: 'polished_andesite', QUARTZ_BRICKS: 'quartz_bricks', WHITE_CONCRETE: 'white_concrete', SMOOTH_STONE: 'smooth_stone', STONE_BRICKS: 'stone_bricks', COBBLESTONE: 'cobblestone', COBBLED_DEEPSLATE: 'cobbled_deepslate', DARK_OAK_PLANKS: 'dark_oak_planks', BLACK_CONCRETE: 'black_concrete', ANDESITE: 'andesite', IRON_BLOCK: 'iron_block' }).map(([k, f]) => [B[k], f + '.png']));
const rubble = Object.fromEntries(Object.entries(BRK).map(([k, b]) => [k, createRubble(stage, b, { fileOf: id => FILES.get(id) ?? 'quartz_block_side.png' })])); mark('rubble');

// ------------------------------------------------------------------ sky, light, fog: the test's storm over the plain
Object.assign(stage, addSkyAndHorizon(stage, []), { groundAt: () => GY });
for (const o of [stage.sky, stage.groundPlane, stage.mountains, stage.clouds]) o.visible = false;
const sky = gameSky(scene), GLOW = v(-.72, -.04, .69).normalize(); sky.sunDirection.copy(GLOW);
Object.assign(sky.uniforms.uDay, { value: .5 }); sky.uniforms.uRain.value = 1; sky.uniforms.uTwilight.value = .22; sky.horizonColor.set('#8f8b86');
{ // the game's own sky with the test's band of ember light low in one quarter, under the cloud (the plain's wide shots)
  const m = sky.material, last = 'sky = mix(sky, vec3(0.85, 0.91, 1.0), uFlash * 0.85);'; if (!m.fragmentShader.includes(last)) throw new Error('villager catapult: the sky shader has changed'); m.uniforms.uEmber = { value: 0 };
  m.fragmentShader = m.fragmentShader.replace('uniform float uDay,', 'uniform float uEmber; uniform float uDay,').replace(last, '{ float g = dot(sky, vec3(.3, .59, .11)); sky = mix(vec3(g) * vec3(.97, 1.0, 1.04), sky, .3); sky = mix(sky, vec3(.125, .13, .137), .42); } if (uEmber > 0.0) { float e = pow(facingSun, 7.0) * smoothstep(.36, .2, ray.y) * smoothstep(.42, .62, fbm(vec2(ray.x * 5.0 - ray.z * 5.0, ray.y * 26.0) + 3.0) + .12); sky = mix(sky, vec3(.95, .17, .045), clamp(e * uEmber, 0.0, .92)); }\n' + last); m.needsUpdate = true; }
stage.camera.far = 760; stage.camera.updateProjectionMatrix();
const shader = gameShader(stage, sky, { sunLight: stage.sun });
const BASE = { sun: [.62, .72, .3], sunColor: 0xf3f2ec, sunI: 2.5, hemiSky: 0xb4c0ca, hemiGround: 0x858680, hemiI: 1.75, top: 0x4a525c, horizon: 0x8f8b86, glow: 0x9a8f84, fog: 0x8f8b86, exposure: 1.0, hills: 0x5a5a5c, focus: [0, 3, 0] };
/** The street lies in the white walls' own light: the sky's share is greater and what comes off the stone is pale. */
const CITYBASE = { ...BASE, hemiSky: 0xcbd8de, hemiGround: 0xaeb2ac, hemiI: 2.1, sunI: 2.5 };
const LOOKS = { 1: { ...BASE, exposure: 1.06 }, 2: { ...BASE, exposure: 1.12, hemiI: 2.0 }, 3: { ...BASE, exposure: 1.06 }, 4: { ...BASE, exposure: 1.04 }, 6: { ...BASE, exposure: .8 }, 7: { ...CITYBASE, exposure: 1.1 }, 8: { ...CITYBASE, exposure: 1.15 }, 11: { ...CITYBASE, exposure: .84, hemiI: 1.6 }, 14: { ...CITYBASE, exposure: .96 }, 15: { ...CITYBASE, exposure: 1.0 }, 16: { ...CITYBASE, exposure: 1.0 } }, LOOK = n => LOOKS[n] ?? BASE;
applyLook(stage, BASE);
const rig = createLookRig(stage, { default: 'natural' });

// ------------------------------------------------------------------ engines, towers, boulders, host
const row = createEngineRow(scene, Object.entries(ENGINES).map(([id, x]) => ({ id, at: [x, ENGINE_Z], yaw: Object.values(THROWS).find(t => t.engine === id)?.yaw ?? .04 })), { M, ground: GY });
const towersAt = [[-104, 70, .1], [-63, 92, -.05], [-128, 28, .06], [-40, 126, .08], [-92, 132, 0], [70, 84, .05], [112, 52, -.06], [18, 118, .02], [-19, 88, .04]].map(([x, z, yaw], i) => ({ at: [x, z], yaw, tall: 1 + .08 * (i % 3) }));
const siege = createSiegeTowers(scene, towersAt, { M, ground: GY });
const boulders = createBoulders(scene, 40, { M, r: BOULDER }), rope = createRope(scene, { M });
const piles = Object.entries(ENGINES).flatMap(([, x], e) => [[-5.6, 9.6, 0], [-7.9, 9.0, 1], [-6.7, 11.8, 2], [-6.8, 10.1, 3]].map(([dx, dz, k], i) => ({ p: [x + dx, GY + (k === 3 ? 2.72 : 1.02), ENGINE_Z + dz], axis: [.3, 1, .2], turn: e + i * 1.7, s: .96 })));
const host = await createHost(scene, { ground: GY, max: 32000, items: { pillager: { src: 'assets/items/crossbow_standby.png', size: .9 }, vindicator: { src: 'assets/items/iron_axe.png', size: .95 } } });
const STAND = [];
{ // blocks of men with lanes between them; nobody stands in an engine, a tower, a giant's way or under the lens
  const clear10 = (x, z) => { const dx = x - 50, dz = z - 31, d = Math.hypot(dx, dz), th = Math.atan2(-dz, -dx); return d < 13.5 || (d < 19 && th > -.12 && th < 1.9) || (d < 88 && th > .3 && th < 1.75); };
  const keep = (x, z, open = false) => !(z > ENGINE_Z - 9 && z < ENGINE_Z + 13 && Object.values(ENGINES).some(e => Math.abs(x - e) < 6.3)) && !(x > -6 && x < 14 && z > 38 && z < 64.5) && (open || !clear10(x, z)) && !Object.values(ENGINES).some(e => Math.abs(x - e) < 3.6 && z > ENGINE_Z && z < ENGINE_Z + 30) && !towersAt.some(t => Math.hypot(x - t.at[0], z - t.at[1]) < 5.4);
  const rnd = rngOf(77); let n = 0;
  const ranksAt = (z, ranks, front) => { for (let c = 0; c < 9; c++) { const x = -122 + c * 29.5 + (rnd() - .5) * 4; if (Math.abs(x) > 128) continue; const shout = rnd() < .5, kind = rnd() < .3 ? 1 : 0;
    for (const m of blockOf({ x, z: z + (rnd() - .5) * 4, yaw: (rnd() - .5) * .16, files: 23, ranks, gap: [1.16, 1.4], jitter: .4, seed: 100 + n++ })) { const open = !front && !keep(m.x, m.z), fill = open && clear10(m.x, m.z) && keep(m.x, m.z, true); if (open && !fill) continue; host.add({ ...m, front: front || fill, kind: rnd() < .12 ? 1 - kind : kind, act: rnd() < (shout ? .4 : .1) ? 1 : 0, k: .4 + .6 * rnd() }); } } };
  for (const [z, ranks] of [[2, 12], [23, 11], [70, 10], [86.5, 11], [105, 11], [125, 11], [146, 11]]) ranksAt(z, ranks, false);
  // between the engines: men who have turned to watch them
  const xs = Object.values(ENGINES).sort((a, b) => a - b); for (const [i, x] of [xs[0] - 13, ...xs.slice(1).map((e, i) => (e + xs[i]) / 2), xs.at(-1) + 13].entries()) for (const m of blockOf({ x, z: ENGINE_Z + 2, yaw: 0, files: 12, ranks: 15, gap: [1.12, 1.4], seed: 400 + i, jitter: .3 })) if (keep(m.x, m.z)) { const e = xs.reduce((a, b) => (Math.abs(b - m.x) < Math.abs(a - m.x) ? b : a)); host.add({ ...m, yaw: rnd() < .7 ? Math.atan2(m.x - e, m.z - ENGINE_Z - 5) + (rnd() - .5) * .7 : m.yaw, kind: rnd() < .35 ? 1 : 0, act: rnd() < .34 ? 1 : 0, k: .4 + .6 * rnd() }); }
  for (let i = 0; i < 60; i++) { const x = -118 + 236 * rnd(), z = [-6, 14, 29, 40, 58, 61, 77, 95, 113][i % 9] + rnd() * 2; if (keep(x, z) && keep(x - 1, z) && keep(x + 1, z)) STAND.push({ x, z, yaw: Math.PI + (rnd() - .5) * .5, tall: 4.8 + 1.4 * rnd() }); }
  STAND.push({ x: -15.6, z: 55.6, yaw: 1.4, tall: 5.4 }, { x: -20.4, z: 47.8, yaw: 1.7, tall: 5.0 });
  // the short's tall frames look down on the ground before the walls: the host stands up to them there (shots 1 and 5)
  for (const z of [-18, -38, -58, -78]) ranksAt(z, 13, true);
}
const standards = createStandards(scene, STAND, { pole: M.dark, cloth: M.banner, ground: GY });
console.info(`[short] the host: ${host.men.length} men`); mark('engines and host');

// ------------------------------------------------------------------ the cast (100% original main-game mobs)
const cast = { giants: await CAST.giants(), crew: await CAST.crew(), town: await CAST.townsfolk(), guards: await CAST.soldiers(), merchant: await CAST.merchant() };
const all = [...Object.values(cast.giants), ...Object.values(cast.crew), ...Object.values(cast.town), ...Object.values(cast.guards), cast.merchant];
const gem = await CAST.emerald(scene);
const D = await createDirector({ story, stage, cast: all, audioDir: null });
const play = createPlay({ D, cast, row, rope, gem }); mark('cast');

// ------------------------------------------------------------------ faces
const at = n => shotBy(n).at, b_ = (t, who, emotion, o = {}) => ({ t, who, emotion, blink: false, ...o });
const SMUG = { lidU: .44, lidL: .08, browY: .1, browAsym: .5, gazeX: -.2, smile: .35, smirk: -.8, mouthW: 2.3, headPitch: .04 }, LOOKS_BACK = { ...SMUG, gazeX: -.95, browY: .25, browAsym: .7 };
/** The price has not changed: brows level, eyes wide, mouth a line. */
const DEADPAN = { lidU: .02, lidL: 0, browY: .06, browTilt: 0, smile: 0, smirk: 0, mouthW: 2.0 };
const FEAR = ['fear', 'alarm', 'shout', 'fear', 'surprise', 'fear'], city = [...Object.values(cast.town), ...Object.values(cast.guards)].map(f => f.name);
const script = faceScript({
  cast: Object.fromEntries(all.map(a => [a.name, a])), lines: [], duration: DURATION, cuts: [...SHOTS.map(s => s.at), DURATION],
  opening: { gor: 'resolve', mag: 'resolve', urt: 'fury', captain: 'resolve', lanyard: 'resolve', hauler: 'resolve', spoke: 'resolve', bracer: 'notice', loader: 'notice', merchant: SMUG, ...Object.fromEntries(city.map((n, i) => [n, FEAR[i % 3]])) },
  beats: [
    b_(PERCHED.look[0], 'merchant', LOOKS_BACK), b_(at(16) - .2, 'merchant', { ...DEADPAN, gazeX: -.9 }), b_(27.3, 'merchant', DEADPAN), b_(TAG.blink, 'merchant', DEADPAN, { blink: true }),
    b_(3.9, 'gor', 'contempt'), b_(4.6, 'gor', 'fury'), b_(5.9, 'gor', 'pain'), b_(6.75, 'gor', 'resolve'), b_(7.45, 'gor', 'contempt'),
    b_(5.8, 'captain', 'shout'), b_(7.5, 'captain', 'resolve'), b_(THROWS.A.start - .12, 'captain', 'shout'), b_(THROWS.A.release + .3, 'captain', 'fury'), b_(7.95, 'lanyard', 'pain'), b_(THROWS.A.release + .1, 'lanyard', 'surprise'), b_(THROWS.A.start, 'bracer', 'alarm'), b_(THROWS.A.start, 'spoke', 'alarm'), b_(THROWS.A.release + .2, 'hauler', 'shout'), b_(THROWS.A.release + .25, 'loader', 'shout'),
    b_(at(8), 'osric', 'pain', { snap: true }), b_(at(8) + .5, 'osric', 'fear'), b_(at(8) + 1.05, 'osric', 'alarm'),
    b_(THROWS.D.release - .1, 'urt', 'shout'),
    ...city.flatMap((n, i) => n === 'osric' ? [] : [b_(at(7) + .15 + .06 * i, n, FEAR[(i + 1) % 6]), b_(at(11) + .03 * (i % 7), n, FEAR[(i * 5 + 1) % 6]), b_(at(14) + .1 + .04 * (i % 7), n, ['alarm', 'fear', 'shout'][i % 3]), b_(at(15) - .05 + .03 * (i % 7), n, 'fear')]),
    b_(HITS.cornice.t + 1.75, 'gunt', 'surprise'), b_(at(15) + .3, 'rook', 'alarm'), b_(at(15) + .65, 'hale', 'surprise'), b_(at(15) + 1.0, 'bertil', 'alarm'),
  ].sort((a, b) => a.t - b.t),
});
function faces(t) {
  for (const a of all) if (a.visible) a.updateMatrixWorld(true);
  // Original Minecraft mobs keep their authentic vanilla faces (no Broken Blocks painted face overlay).
  const acting = all.filter(a => a.visible && a.face?.acting).map(a => a.name);
  if (acting.length) script.apply(t, acting, { headShare: .5 });
}

// ------------------------------------------------------------------ dust and smoke
const air = createAir(scene, { max: 1700 }), wallDust = { color: '#ece8e0' }, CLOUD = {};
for (const [k, b] of Object.entries(BRK)) {
  const size = { west: 10, balcony: 6.4, cornice: 3.6 }[k], out = b.face, heavy = [...b.events].sort((x, y) => y.mass * y.speed - x.mass * x.speed).slice(0, 7);
  CLOUD[k] = [burst({ t: b.t, at: b.hit.map((x, i) => x + out[i] * .8), out, size, n: 62, life: 4.6, seed: 3 + k.length, floor: GY, ...wallDust, wind: [-.6, .1, .2] }), trails(b, { floor: GY, ...wallDust }),
    ...heavy.map((e, i) => roll({ t: e.t, at: e.p, reach: 4 + 1.6 * Math.cbrt(e.mass), n: 11, size: 1.3 + .3 * Math.cbrt(e.mass), alpha: .4, life: 2.1, seed: 60 + i, floor: Math.max(GY, e.p[1] - .1), ...wallDust }))];
}
const smokes = [[-150, 60, 60, 1], [-96, 108, 52, 2], [-176, 8, 64, 3], [-52, 150, 56, 4], [96, 120, 50, 5], [-128, 150, 60, 6]].map(([x, z, h, s]) => column({ at: [x, GY + .5, z], h, seed: 90 + s, n: 30, r0: 1.6, r1: 10, alpha: .46 }));
const PLAIN = [...smokes, drift({ box: [-150, -30, 130, 170], n: 70, size: [9, 20], alpha: .16, floor: GY })], CITY = [drift({ box: [-70, -128, 70, -109], n: 26, size: [2.4, 5], alpha: .05, wind: [.7, .05], color: '#e8e2d6', floor: GY, high: 5 })];
const foot = play.steps.map((l, i) => roll({ t: l.t, at: [l.at[0], GY, l.at[1]], reach: 1.9, n: 9, size: .85, life: 1.4, color: '#a8926e', alpha: .5, seed: 300 + i, floor: GY }));
// the lane: what the tower shook off comes rolling up behind them; the terrace is struck over their heads
const LANE = [roll({ t: at(7) - .9, at: [-37, GY, -118], reach: 9, n: 30, size: 3.0, life: 4.2, seed: 401, floor: GY, ...wallDust, alpha: .5 }), burst({ t: THROWS.B.hit, at: [-61, GY + 21, -129], out: [0, 0, 1], size: 5, n: 30, life: 3, seed: 21, floor: GY, ...wallDust }), roll({ t: THROWS.B.hit + .25, at: [-52, GY, -123.4], reach: 5, n: 16, size: 1.6, life: 2.4, seed: 402, floor: GY, ...wallDust, alpha: .4 })];
// the jolt by the post: grit comes down between them and the lens' side of the street
const GRIT = [roll({ t: 26.05, at: [44.5, GY, -125.2], reach: 5, n: 14, size: 1.5, life: 2, seed: 403, floor: GY, ...wallDust, alpha: .38 })];
// the tag: what is left of the morning behind him
const AFTER = [[4.4, GY + 20.5, -124.6, 30, 1, '#35302e'], [-3, GY + 16, -123, 34, 2, '#45403d'], [14, GY + 17, -123.5, 30, 3, '#3a3634']].map(([x, y, z, h, s, color]) => column({ at: [x, y, z], h, seed: 500 + s, n: 30, r0: 1.1, r1: 6.5, rise: 4.2, alpha: .5, color }));
const HOOK = [[14, 128, 70, 1], [-24, 158, 84, 2], [-66, 118, 64, 3], [40, 160, 70, 4]].map(([x, z, h, s]) => column({ at: [x, GY + .5, z], h, seed: 600 + s, n: 30, r0: 1.6, r1: 9, alpha: .5, color: '#2f2b2a' })); // more fires where the hook looks
const AIR = { 1: [...PLAIN, ...HOOK], 2: [...PLAIN, ...foot], 3: [...PLAIN, ...foot], 4: PLAIN, 5: PLAIN, 6: CLOUD.west, 7: [...CITY, ...CLOUD.west, ...LANE], 8: [...CITY, LANE[0]], 10: [...PLAIN, ...CLOUD.west], 11: CLOUD.balcony, 14: [...CITY, ...CLOUD.cornice], 15: [...CITY, ...CLOUD.cornice, ...GRIT], 16: [...CLOUD.balcony, ...AFTER] };

// ------------------------------------------------------------------ the whole world at a time: arms, boulders, walls, host
const shotOf = t => SHOTS.findLast(s => t >= s.at - 1e-9) ?? SHOTS[0], ONPLAIN = new Set([1, 2, 3, 4, 5, 10]), FRONT = new Set([1, 5]), qa = new T.Quaternion(), qb = new T.Quaternion(), ax = new T.Vector3(), eul = new T.Euler();
const loadedFrom = { A: play.gorLoad.down, B: play.magLoad.down };
function world(t) {
  rope.hide(); gem.hide();
  const n = shotOf(t).n, plain = ONPLAIN.has(n);
  for (const r of Object.values(ruins)) { const broken = t >= r.t - 1e-6; r.broken.visible = broken; for (const m of r.whole) m.visible = !broken; }
  for (const [k, r] of Object.entries(rubble)) { r.update(t); if (k === 'cornice' && plain) r.group.visible = false; }
  row.show(plain); for (const s of siege) s.visible = plain;
  for (const thr of Object.values(THROWS)) row.set(thr.engine, { th: armAngle(thr, t), rock: frameRock(thr, t), haul: t < thr.start ? 0 : -14 * Math.min(1, (t - thr.start) * 1.6) }); if (plain) row.draw();
  const list = plain ? [...piles, ...play.held(t)] : [];
  for (const thr of Object.values(THROWS)) { if (t < (loadedFrom[thr.id] ?? 0) || t >= thr.hit) continue; const b = boulderAt(thr, t); if (b.phase === 'cup' && !plain) continue;
    qa.setFromEuler(eul.set(-b.th, thr.yaw, 0, 'YXZ')); if (b.phase === 'air') qa.premultiply(qb.setFromAxisAngle(ax.set(...thr.axis).normalize(), -b.turn)); list.push({ p: b.p, q: qa.clone() }); }
  boulders.draw(list);
}
const HOST = { 1: { near: 20 }, 2: { near: 60 }, 3: { near: 60 }, 4: { near: 60 }, 5: { near: 55 }, 10: { near: 60 } }, skipFront = m => m.front;
function reset(t) { world(t); shader.frame(t); }

// ------------------------------------------------------------------ the lens
const cam = (p0, l0, f0, p1 = p0, l1 = l0, f1 = f0, o = {}) => (t, k) => { const u = o.linear ? o.linear(t) : k; return { pos: v(...p0).lerp(v(...p1), u), look: v(...l0).lerp(v(...l1), u), fov: mix(f0, f1, u), roll: typeof o.roll === 'function' ? o.roll(t) : o.roll ?? 0 }; };
const lin = n => t => (t - at(n)) / (shotBy(n).end - at(n));
const LA = (x, y, z) => row.local('A', [x, y, z]);
const C = {
  // over his shoulder: the emerald against the host, the walls' foot at the bottom of the frame
  1: t => { const u = lin(1)(t), d = [-Math.sin(PERCH.yaw), -Math.cos(PERCH.yaw)], r = [-d[1], d[0]], back = mix(2.55, 2.3, u), side = mix(.4, .34, u), p = v(PERCH.x - d[0] * back + r[0] * side, PERCH.y + 3.0, PERCH.z - d[1] * back + r[1] * side); return { pos: p, look: v(p.x + d[0] * 20, p.y - 20 * Math.tan(mix(.4, .385, u)), p.z + d[1] * 20), fov: 66 }; },
  // at the brute's knees, looking up past the boulder
  2: t => { const g = play.gorLoad, w = t < 5.4 ? g.w1(t) : g.w2(t), a = S(3.2, 5.6, t); return { pos: v(mix(2.0, 1.1, a), GY + mix(.6, .75, a), mix(55.6, 54.2, a)), look: v(-8, GY + mix(3.0, 3.1, a), mix(58.2, w.z - .2, a)), fov: mix(51, 46, a), roll: -.03 }; },
  // beside the cup, the claws in front of the boulder as it comes over them
  3: cam(LA(9.8, 1.5, 6.5), LA(0, 3.65, 8.95), 56, LA(9.0, 1.6, 6.5), LA(0, 3.45, 8.75), 55, { linear: lin(3) }),
  // behind the engine among the crew: the cup goes from the grass to the top of the frame
  4: t => { const u = S(8.1, 9.6, t), p = LA(mix(5.2, 4.8, u), 1.25, mix(13.6, 13.0, u)), l = LA(1.0, mix(4.9, 6.6, S(8.3, 8.95, t)), 2); return { pos: v(...p), look: v(...l), fov: 65 }; },
  5: t => { const u = lin(5)(t); return { pos: v(-50 + 1.2 * u, GY + 6.2 + .8 * u, 76), look: v(-50 + 1.2 * u + 7.76, GY + 6.2 + mix(3.2, 6.2, S(10.2, 11.7, t)), 76 - 28.98), fov: 71, roll: .085 }; },
  6: t => { const u = lin(6)(t); return { pos: v(-17, GY + 1.7, -72), look: v(mix(-32.5, -31.5, u), GY + mix(24.5, 20.5, S(12.9, 14.9, t)), -104), fov: mix(63, 60, u), roll: -.02 }; },
  // backing away up the lane before them, the struck tower over their heads
  7: t => { const u = lin(7)(t), x = mix(-56.4, -61.6, u); return { pos: v(x, GY + 1.25 + .05 * Math.sin(t * 15), -121.0 + .04 * Math.sin(t * 11)), look: v(x + 20, GY + 1.25 + mix(3.3, 2.7, u) + .22 * Math.sin(t * 13), -121.0 + mix(4.6, 3.0, u) + .2 * Math.sin(t * 9 + 1)), fov: 47, roll: .03 * Math.sin(t * 8) }; },
  8: t => { const u = S(at(8) - .02, at(8) + .22, t), y = GY + 1.2; return { pos: v(-20.9, y + .1, -123.1), look: v(mix(-24.5, -20.4, u), y - .06, mix(-126.4, -127.4, u)), fov: mix(41, 36, S(at(8) + .2, at(10), t)) }; },
  // the engine goes off beside us; the lens swings after the boulder to the castle
  10: t => { const thr = THROWS.D, b = boulderAt(thr, Math.min(thr.hit - .01, Math.max(thr.release, t - .1))).p, P = [42, GY + 1.5, 35], dx = b[0] - P[0], dz = b[2] - P[2], az = Math.atan2(-dz, -dx), el = Math.atan2(b[1] - GY - 1.5, Math.hypot(dx, dz)), k = S(thr.release - .05, thr.release + .75, t), th = mix(-.47, mix(az, 1.14, S(20.5, 21.4, t)), k), e = mix(.2, mix(Math.max(.2, el * .7), .2, S(20.5, 21.4, t)), k), d = v(-Math.cos(th), 0, -Math.sin(th)); return { pos: v(...P), look: v(P[0] + d.x * 30, P[1] + 30 * Math.tan(e), P[2] + d.z * 30), fov: mix(58, 44, S(19.6, 21.3, t)) }; },
  // close on the faces at the windows, then thrown back as it strikes
  11: t => { const u = S(21.6, 22.0, t), w = S(22.1, 23.4, t); return { pos: v(mix(6.6, 14.8, u), GY + mix(23.1, 22.3, u), mix(-116.6, -110.6, u)), look: v(mix(3.1, 4.9, u), GY + mix(22.9, 21.8, u) - 2 * w, mix(-127, -125, u)), fov: mix(50, 70, u) }; },
  14: t => ({ pos: v(52.9, GY + 1.3, -112.4), look: v(mix(55.9, 55.2, S(23.5, 24.4, t)), GY + mix(5.6, 4.2, S(23.5, 24.4, t)), -124), fov: 64, roll: -.02 }),
  15: t => ({ pos: v(45.55 + .04 * Math.sin(t * 7), GY + 1.55 + .03 * Math.sin(t * 9), -116.7), look: v(48.45, GY + 1.62, -123.2), fov: mix(54, 51, lin(15)(t)), roll: .02 * Math.sin(t * 3) }),
  // the tag: still, square on him, a little over the parapet so that its top (and not its blank front) carries the caption; the broken stones on the roof are behind his head
  16: t => { const u = lin(16)(t); return { pos: v(STUMP.x - .15, STUMP.y + 1.97, STUMP.z + mix(3.8, 3.62, u)), look: v(STUMP.x - .03, STUMP.y + 1.42, STUMP.z), fov: 43 }; },
};
const hitAt = (k, shake, o = {}) => ({ t: BRK[k].t, at: BRK[k].hit, dir: [0, -.6, -.5], shake, punch: .02, roll: .012, stop: 0, felt: true, ...o });
const heavyLanding = k => { const e = [...BRK[k].events].sort((a, b) => b.mass * b.speed - a.mass * a.speed)[0]; return { t: e.t, at: e.p, dir: [0, -1, 0], shake: .08, punch: 0, roll: .01, stop: 0, felt: true }; };
export const IMPACTS = [{ t: THROWS.A.stopAt, at: row.pivot('A'), dir: [0, .5, -1], shake: .12, punch: .015, roll: .014, stop: 0, felt: true }, { t: THROWS.B.stopAt, at: row.pivot('B'), shake: .05, punch: 0, roll: .004, stop: 0, felt: true }, { t: THROWS.C.stopAt, at: row.pivot('C'), shake: .04, punch: 0, roll: .003, stop: 0, felt: true },
  hitAt('west', .13), hitAt('balcony', .16), hitAt('cornice', .05), heavyLanding('west'), heavyLanding('cornice'), { t: THROWS.B.hit, at: [-58, 5, -121], dir: [0, -1, 0], shake: .08, punch: 0, roll: .012, stop: 0, felt: true }, { t: 26.0, at: [48, 5, -122], dir: [0, -1, 0], shake: .05, punch: 0, roll: .008, stop: 0, felt: true },
  ...play.gorLoad.lands.filter(l => l.t > at(2) && l.t < at(4)).map(l => ({ t: l.t, at: [l.at[0], GY, l.at[1]], dir: [0, -1, 0], shake: .022, punch: 0, roll: .003, stop: 0, felt: true })) ];

// shadows: the rig fits its map to a face; a wide shot's map covers what it shows
const SHADOW = { 1: [[PERCH.x, PERCH.y, PERCH.z], 9], 3: [[-10, GY, 53], 26], 4: [[-8, GY, 50], 19], 5: [[-38, GY, 48], 44], 6: [[-24, GY + 22, -110], 50], 7: [[-52, GY, -118], 24], 10: [[0, GY, 40], 64], 11: [[3, GY + 20, -122], 24], 14: [[55, GY + 4, -121], 17], 15: [[49, GY + 2, -122], 10], 16: [[6, GY + 26, -112], 20] };
const SUBJECT = { 1: [cast.merchant], 2: [cast.giants.gor], 3: [cast.giants.gor], 4: [cast.crew.captain, cast.crew.lanyard, cast.crew.hauler], 7: [cast.town.marta, cast.town.edda], 8: [cast.town.osric], 14: [cast.town.gunt], 15: [cast.guards.rook, cast.guards.hale, cast.guards.bertil], 16: [cast.merchant] };
const POINT = { 5: [-34, GY + 8, 50], 6: [-32, GY + 26, -103], 10: [16, GY + 8, 46], 11: [4, GY + 22, -124] };
const lensOf = n => ({ 1: { fstop: 60, backgroundBlur: { radius: 0 } }, 2: { fstop: 11, backgroundBlur: { radius: 2 } }, 3: { fstop: 9 }, 4: { fstop: 8 }, 5: { fstop: 16 }, 6: { fstop: 16 }, 7: { fstop: 9, backgroundBlur: { radius: 2 } }, 8: { fstop: 3.2 }, 10: { fstop: 16 }, 11: { fstop: 11 }, 14: { fstop: 7 }, 15: { fstop: 4.5 }, 16: { fstop: 16, backgroundBlur: { radius: 2 } } })[n];
/** (for looking at the work: window.__lens = { pos, look, fov } takes the place of every shot's camera) */
const lensOrMine = c => (t, k) => { const m = globalThis.__lens; return m ? { pos: v(...m.pos), look: v(...m.look), fov: m.fov ?? 40 } : c(t, k); };
const shots = rig.shots(SHOTS.map(s => ({ at: s.at, scene: `s${s.n}`, name: s.name, cam: lensOrMine(impactCam(C[s.n], IMPACTS)), lens: lensOf(s.n), look: { name: 'natural', subject: SUBJECT[s.n] ?? (() => v(...POINT[s.n])), ...([7, 8, 14, 15, 16].includes(s.n) ? { side: 'face', expose: true } : { expose: false }) } })));
const shotAt = t => shots[Math.max(0, shots.findLastIndex(s => t >= s.at))];
function light(_scene, t) { const shot = shotAt(t); if (shot?.look && rig.enabled && rig.keeps && !rig.keeps(shot, t)) return; rig.off?.(); applyLook(stage, LOOK(shotOf(t).n)); }
const directors = Object.fromEntries(Object.entries(play.scenes).map(([k, fn]) => [k, t => { fn(t); faces(t); }]));

const FOG = { 1: [130, 820], 2: [40, 560], 3: [40, 560], 4: [40, 560], 5: [60, 620], 6: [80, 900], 7: [26, 210], 10: [50, 700], 11: [30, 500], 16: [34, 260] }, sunV = v(0, 0, 0), before = stage.onFrame;
const LIT = new T.Color(1.02, 1.0, .95), LITS = new T.Color(.5, .52, .56), HAZE = new T.Color(.82, .8, .76), HAZES = new T.Color(.3, .31, .33);
stage.onFrame = (t, shot, c) => {
  before?.(t, shot, c); const n = shotOf(t).n, f = FOG[n] ?? [14, 190], city = !ONPLAIN.has(n) && n !== 6;
  scene.fog.color.set(n === 1 ? '#857f76' : city ? '#c3c6c2' : '#868785'); scene.fog.near = f[0]; scene.fog.far = f[1]; sky.uniforms.uTime.value = t; sky.uniforms.uHorizon.value.set('#868785');
  const s = SHADOW[n]; if (s) { const sh = stage.sun.shadow, k = sh.camera; sunV.copy(stage.sun.position).sub(stage.sun.target.position).normalize(); stage.sun.target.position.set(...s[0]); stage.sun.position.copy(stage.sun.target.position).addScaledVector(sunV, 110); stage.sun.target.updateMatrixWorld(); stage.sun.updateMatrixWorld(); if (k.right !== s[1] || k.far !== 230) { k.left = k.bottom = -s[1]; k.right = k.top = s[1]; k.far = 230; k.updateProjectionMatrix(); } sh.radius = 1.4; sh.bias = -.0005; sh.normalBias = .05; }
  standards.draw(t, ONPLAIN.has(n)); sky.uniforms.uEmber.value = n === 5 ? 1 : n === 1 ? .7 : 0; sky.uniforms.uTwilight.value = n === 1 ? .5 : .22;
  host.draw(t, stage.camera, { ...(HOST[n] ?? {}), skip: FRONT.has(n) ? null : skipFront, off: !HOST[n] });
  air.draw(t, stage.camera, AIR[n], { sun: sunV.lengthSq() ? sunV : v(.4, .8, .3), light: city ? LIT : HAZE, shade: city ? LITS : HAZES });
};
scene.onBeforeRender = () => { for (const o of [stage.sky, stage.mountains, stage.clouds, scene.getObjectByName('look-sky')]) if (o) o.visible = false; };

// ------------------------------------------------------------------ the picture: our own tall canvas, no bars, the two captions
/** The captions, in the frame's own pixels (1080 x 1920): bold white on a thick dark line, popped in over four frames. */
function captions(g, t) {
  for (const c of CAPTIONS) { if (t < c.from || t >= c.to) continue;
    const d = t - c.from, k = Math.min(1, d / .1), pop = .8 + .2 * k + .055 * Math.sin(Math.PI * Math.min(1, Math.max(0, d - .06) / .14)), a = Math.min(1, d / .05) * Math.min(1, (c.to - t) / .08), { x, width, size, leading } = CAPTION_BOX, y = c.y ?? CAPTION_BOX.y, cx = x + width / 2;
    g.save(); g.globalAlpha = a; g.translate(cx, y); g.scale(pop, pop); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = `900 ${size}px "Arial Black", "Segoe UI Black", Inter, Roboto, Arial, sans-serif`;
    const widest = Math.max(...c.lines.map(l => g.measureText(l).width)); if (widest > width - 44) g.font = g.font.replace(/\d+px/, `${Math.floor(size * (width - 44) / widest)}px`); // (never wider than the safe zone)
    c.lines.forEach((l, i) => { const yy = (i - (c.lines.length - 1) / 2) * leading; g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 16; g.shadowOffsetY = 5; g.lineWidth = 17; g.strokeStyle = '#0c0e10'; g.strokeText(l, 0, yy); g.shadowColor = 'transparent'; g.fillStyle = '#ffffff'; g.fillText(l, 0, yy); });
    g.restore(); }
}
const tall = document.createElement('canvas'); tall.width = FRAME.width; tall.height = FRAME.height; const tallInk = tall.getContext('2d', { alpha: false }); let vignette = null;
/** Called by the director (and the Theater) over every drawn frame, before the bars it would add: the tall frame is made here. */
function overlay(ink, t) {
  if (THEATER) { ink.save(); ink.scale(1280 / SIZE.width, 720 / SIZE.height); captions(ink, t); ink.restore(); return; }
  const W = tall.width, H = tall.height; tallInk.globalAlpha = 1; tallInk.drawImage(stage.renderer.domElement, 0, 0, W, H);
  vignette ??= (() => { const g = tallInk.createRadialGradient(W / 2, H * .47, W * .62, W / 2, H * .5, H * .64); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.3)'); return g; })(); tallInk.fillStyle = vignette; tallInk.fillRect(0, 0, W, H);
  tallInk.save(); tallInk.scale(W / SIZE.width, H / SIZE.height); captions(tallInk, t); tallInk.restore();
}

const compacted = compactCast(all, { rig, skipHidden: true }); mark('compact');
await document.fonts?.load?.('900 66px "Arial Black"').catch(() => {});
await D.mount({ shots, directors, reset, light, grade: () => 'none', overlay, soundtrack: () => { if (!carved.pinned) setTimeout(() => { throw new Error('this sound is of other falls than the film\'s'); }); return soundtrackOf({ BRK, play, IMPACTS }); }, wavBase64, watch: [] }); mark('mounted');
if (!THEATER) { const s = document.querySelector('#stage'); for (const c of s.children) c.style.display = 'none'; tall.style.cssText = 'display:block;width:100%;height:100%'; s.append(tall); }

// ------------------------------------------------------------------ for the renderer and the checks
window.pilot.short = {
  size: { ...SIZE }, drawn: { width: FRAME.width, height: FRAME.height }, canvas: tall, shots: SHOTS.map(s => ({ ...s })),
  /** One finished frame as a JPEG in base64. */
  async frame(t, quality = .97) { window.pilot.renderFrame(t); const blob = await new Promise(ok => tall.toBlob(ok, 'image/jpeg', quality)), u = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); },
  /** Other crater seeds for the breaks, tried here because a fall is chaotic and this browser's Math is the one that renders it (none given: as the film has them). */
  tryBreaks(seeds = {}) { const c = carveBreaks({ set, hits: HITS, shard: shardsOf(rngOf), seeds }); c.restore();
    return Object.entries(c.breaks).map(([k, b]) => `${k} ${b.cells.length} cells, unsettled ${b.unsettled}, hanging ${b.hang().length}, first heavy landings ${[...b.events].sort((x, y) => y.mass * y.speed - x.mass * x.speed).slice(0, 4).map(e => e.t.toFixed(2))}`).join(' | '); },
  /** One number for the falls of this load: two pages that draw halves of the film must have run the same ones. */
  falls: () => Object.values(BRK).map(fallOf).join(' '),
  pinned: !!carved.pinned, hanging: () => Object.fromEntries(Object.entries(BRK).map(([k, b]) => [k, { hanging: b.hang().length, unsettled: b.unsettled }])),
};
window.pilot.cast = all; window.pilot.compact = Object.assign(compactPilot(), { cast: compacted });
window.pilot.crowd = () => []; window.pilot.THREE = T; window.pilot.debug = { stage, cast, rig, play, BRK, host, air, row, rubble, THROWS, gem };
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? DURATION }));
window.pilot.faceReport = (o = {}) => auditFaces({ script, renderFrame: t => window.pilot.renderFrame(t), camera: stage.camera, duration: DURATION, fps: 30, shotAt: t => SHOTS.findLast(s => t >= s.at)?.at, ...o });
{ const probe = createFlickerProbe({ renderer: stage.renderer });
  window.pilot.flicker = ({ times = [1, 2.4, 4.3, 6.6, 8.6, 15.8, 17.8, 21.6, 24.2, 26, 28], orbit = true, minPixels = 10, size } = {}) => { const out = []; for (const t of times) { window.pilot.renderFrame(t); for (const a of all) if (a.visible) for (const p of probe([a], [stage.camera, ...(orbit ? orbitViews(a, { camera: stage.camera }) : [])], { minPixels, size })) out.push({ t, actor: a.name, ...p }); } return out; }; }
window.pilot.faceScript = script; window.pilot.fps = 30; window.pilot.impacts = () => IMPACTS.map(i => ({ ...i }));
window.pilot.lookProbe = createLookProbe({ stage, rig, cast: all, render: t => window.pilot.renderFrame(t) });

/** The skill test's own check (catapultOpusFilm.js checkSolids): bodies, the lens, the boulders and the flying masonry against each other, from..to every `step` s. */
window.pilot.checkSolids = async ({ from = 0, to = DURATION, step = 1 / 12 } = {}) => {
  const found = [], PASS = new Set([B.AIR, B.SHORT_GRASS].filter(x => x !== undefined)), gone = Object.values(BRK).map(b => [b.t, new Set(b.cells.map(c => `${c.x},${c.y},${c.z}`))]);
  const solid = (x, y, z, t) => { const c = [x, y, z].map(Math.floor), id = stage.world.getVoxel(...c); return !!id && !PASS.has(id) && !gone.some(([h, s]) => t >= h && s.has(c.join())); };
  const note = (what, through, t) => { const f = found.findLast(o => o.what === what && o.through === through); if (f && t - f.to < .3) f.to = t; else found.push({ what, through, from: t, to: t }); };
  const flying = t => Object.entries(BRK).filter(([, b]) => t > b.t).flatMap(([k, b]) => b.bodies.map((o, i) => { const p = [0, 0, 0], q = [0, 0, 0, 1]; b.pose(i, t, p, q); return { k, o, p: new T.Vector3(...p), inv: new T.Quaternion(...q).invert(), r: Math.hypot(...o.half) }; }));
  const struck = (list, x, pad) => list.find(({ o, p, inv, r }) => { if (p.distanceTo(x) > r + pad) return false; const l = x.clone().sub(p).applyQuaternion(inv); return o.cells.some(([a, b, c, s]) => Math.max(Math.abs(l.x - a), Math.abs(l.y - b), Math.abs(l.z - c)) < s / 2 + pad); });
  const shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
  for (let t = from; t <= Math.min(to, DURATION - .02); t += step) {
    window.pilot.renderFrame(t); scene.updateMatrixWorld(true); const c = stage.camera.position; if (solid(c.x, c.y, c.z, t)) note('the camera', 'a block', t);
    const list = flying(t); { const f = struck(list, c, .35); if (f) note('the camera', `a piece of the ${f.k} wall`, t); }
    const people = all.filter(shown);
    for (const a of people) {
      const s = a.baseScale ?? 1, sole = k => a['shin' + k].localToWorld(new T.Vector3(0, -a.legLen * (1 - a.legJoint), 0)).add(new T.Vector3(0, .07, 0)), at = (o, y = 0) => o.localToWorld(new T.Vector3(0, y, 0));
      for (const [name, p] of [['hips', at(a.hips)], ['chest', at(a.chest)], ['head', at(a.head, .3)], ['left hand', at(a.handL)], ['right hand', at(a.handR)], ['left foot', sole('L')], ['right foot', sole('R')]]) if (solid(p.x, p.y, p.z, t)) note(`${a.name}'s ${name}`, `a block at ${[p.x, p.y, p.z].map(Math.floor)}`, t);
      for (const p of [at(a.hips), at(a.chest), at(a.head, .3), sole('L'), sole('R')]) { const f = struck(list, p, .2 * s ** .5); if (f) { note(a.name, `a piece of the ${f.k} wall`, t); break; } }
    }
    for (const thr of Object.values(THROWS)) { const b = boulderAt(thr, t); if (b.phase === 'air' && t < thr.hit - .06) for (const [x, y, z] of [[0, 0, 0], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) if (solid(b.p[0] + x * BOULDER * .9, b.p[1] + y * BOULDER * .9, b.p[2] + z * BOULDER * .9, t)) { note(`boulder ${thr.id}`, `a block at ${b.p.map(Math.floor)}`, t); break; } }
    await new Promise(r => setTimeout(r, 0));
  }
  return found;
};
