// The BODY_FIGHT skill test (skilltest-body-fight-opus.html), exactly, with the game's own mobs in a battle arena: the same moves,
// the same lenses, the same clock with its holds, the same shock rings, dust, broken stone and sound, all from the same modules,
// unchanged. What differs: N is the Iron Golem (was Tao), S the Warden (was the Maiden of Yue), and the hall is an open colosseum on
// the same plan (bodyFightGWSet.js). So the two films can be watched side by side. No faces, cloth or hair: these are vanilla mobs.
// The mobs are wider than people, so three things give them room: the stand-off is .6 further from its pillar (`aside`), row 23's lens is
// a block further back, and a few steps are keyed from further off (`makeRoom`, bodyFightGWCast.js). Needs skillTests/bodyFightOpus{Moves,Story,Sound}.js.
import * as T from 'three';
import { BODY_FIGHT_OPUS_STORY, SHOTS, HITS, FPS, WEIGHT, blastsOf, frameAt, filmOf, heldAt, placeHits } from '../skillTests/bodyFightOpusStory.js';
import { createShocks } from '../cineBodyFightOpusFx.js';
import { createMoves, TAKES } from '../skillTests/bodyFightOpusMoves.js';
import { lensAt, HALL } from '../skillTests/bodyFightOpusLens.js';
import { GY, buildArena, hangBanners, createWall, noise2 } from './bodyFightGWSet.js';
import { buildCast, makeRoom } from './bodyFightGWCast.js';
import { soundtrackOf } from '../skillTests/bodyFightOpusSound.js';
import { measure, playTake, STRIDE } from '../cineBodyFightOpus.js';
import { FRAME, createStage, meshWorld, addSkyAndHorizon, applyLook } from '../claudeStage.js';
import { createDirector } from '../claudeDirector.js';
import { createLookRig, createLookProbe } from '../cineLook.js';
import { createBake } from '../cineBake.js';
import { wavBase64 } from '../claudeSound.js';
import { impactCam, auditCamera } from '../cineCamera.js';
import { createDustInstanced } from '../cineActing.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
// an export is drawn at the original Theater's own size, 1280 x 720 (?size=1920 for a larger one), or native 1080 x 1920 vertical (?vertical) for Shorts
const QUERY = new URLSearchParams(location.search);
const VERTICAL = QUERY.has('vertical');
if (QUERY.has('export')) {
  if (VERTICAL) Object.assign(FRAME, { width: 1080, height: 1920, supersample: 1 });
  else { const width = Number(QUERY.get('size')) || 1280; Object.assign(FRAME, { width, height: Math.round(width * 9 / 16), supersample: 1 }); }
}

const story = {
  ...BODY_FIGHT_OPUS_STORY,
  id: 'bodyfight-golem-warden',
  title: 'IRON GOLEM vs WARDEN',
  englishTitle: '',
  brand: '',
  chrome: false,
  noTitle: true,
  noEndCard: true,
  tagline: '',
  labels: [],
};

// ------------------------------------------------------------------ the arena
const stage = await createStage({ seed: 6040, chunks: 3, cine: true });
if (VERTICAL) { stage.camera.aspect = 9 / 16; stage.camera.updateProjectionMatrix(); }
const { scene } = stage, groundAt = () => GY;
const plan = buildArena(stage);
const world = meshWorld(stage, { surfaces: { pbr: true } });
for (const list of world.chunkMeshes.values()) for (const m of list) m.castShadow = false; // (as in the original: the fighters' ground is clear of the walls' shadows; the pillars' is below)
Object.assign(stage, addSkyAndHorizon(stage, []), { groundAt }); stage.clouds.visible = stage.mountains.visible = false;
await hangBanners(scene, plan);
{ // the pillars' shadows alone
  const g = new T.InstancedMesh(new T.BoxGeometry(1, 5, 1), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), 60); let n = 0; const m = new T.Matrix4();
  for (let x = HALL.pillars.from; x < HALL.x1; x += 5) g.setMatrixAt(n++, m.makeTranslation(x, GY + 2.5, -3.5));
  g.count = n; g.castShadow = true; g.frustumCulled = false; scene.add(g);
}
// a clear afternoon: the sun where the original's overhead light stood, a strong sky so that the Warden keeps its colours in the shade
const BASE = { sun: [.2, .74, .62], sunColor: 0xfff1da, sunI: 2.7, hemiSky: 0xc3d6ea, hemiGround: 0x8a8175, hemiI: 2.3, top: 0x4f8fd0, horizon: 0xbfd9ea, glow: 0x000000, fog: 0xb4c8d6, exposure: 1.0, hills: 0x8fa3ad, focus: [0, GY, 0] };
const FOG = { fogNear: 26, fogFar: 150 };
applyLook(stage, BASE, FOG);
const rig = createLookRig(stage, { default: 'natural' });
const lampLights = [0, 1, 2].map(i => { const l = new T.PointLight(i < 2 ? 0xffb765 : 0xdfeefa, i < 2 ? 5 : 8, i < 2 ? 9 : 11, 1.8); scene.add(l); return l; });
{ const before = stage.onFrame; stage.onFrame = (...a) => { before?.(...a); Object.assign(stage.sun.shadow, { bias: -.0022, normalBias: .085 }); }; } // (thick arms that bend: no stripes of their own shadow)

// ------------------------------------------------------------------ cast
const { golem, warden } = await buildCast(scene);
const cast = [golem, warden], WHO = { N: golem, S: warden };

// ------------------------------------------------------------------ the fight, solved for these two bodies
const D = await createDirector({ story, stage, cast, audioDir: null });
for (const f of cast) f.updateMatrixWorld(true);
makeRoom(TAKES);
const MV = createMoves({ N: measure(golem), S: measure(warden) }, { floor: GY });
placeHits();
/** Every contact of weight, in each shot that shows it: the shock in the air, the dust, the jolt of the lens (note 1 of 2026-12-22). */
const BLASTS = blastsOf();
const hitAt = (id, by, f) => TAKES[id][by].hits.find(q => Math.abs(q.f - f) < .4).at.clone();
/** Rows 11-14, the stand-off beside a pillar: the Warden is wider than Yue, so both of them and the lens stand 0.6 further from it (the picture is the same). */
const aside = s => (/^1[1-4]$/.test(s.id) ? .6 : 0);
/** The Warden's heart: a slow beat where they stand apart, quick in the fight, and a flare at every heavy blow. */
function heartAt(t) {
  let heat = 0; for (const b of BLASTS) { const d = t - b.t; if (d >= 0 && d < 1.6) heat = Math.max(heat, b.grade / 4 * Math.exp(-d / .45)); }
  const beat = Math.max(0, Math.sin(t * 2 * Math.PI * 1.35)) ** 3; return Math.min(1, .3 + .3 * beat + .6 * heat);
}
function pose(t) {
  const { shot, f } = frameAt(t), b = MV[shot.take];
  const held = heldAt(t); // (while a contact is held the struck body trembles in it, two or three centimetres each way along the blow)
  for (const k of ['N', 'S']) {
    const a = WHO[k]; a.visible = !shot.hide?.includes(k); playTake(a, b[k], b, f);
    if (held && held.shot === shot.id) { const w = TAKES[held.take][held.by].hits.find(q => q.f === held.f)?.way, A = (k === held.struck ? .008 : .002) * held.grade * Math.sin((t - held.t) * 2 * Math.PI * 15 + .9); if (w) { a.position.x += w.x * A; a.position.z += w.z * A; } }
    a.position.z += aside(shot); a.updateMatrixWorld(true);
  }
  warden.props.setHeart(heartAt(t));
  return { shot, f };
}

// ------------------------------------------------------------------ the walls that break
const CR = filmOf(173), BU = filmOf(198.6), WL = filmOf(692.8);
const knuckle = hitAt('r4', 'S', 173), burst = hitAt('r5', 'S', 198.6), P = HALL.pier, W = HALL.wall;
const near = (c, at, ry, rz) => Math.hypot((c.y - (at.y - GY)) / ry, (c.z - at.z) / rz) + (noise2(c.y, c.z, 7) - .5) * .5;
const pier = await createWall({
  scene, name: 'the pier the fist goes through', x: P.x, z0: P.z0, z1: P.z1, height: P.height, tile: 'stone_bricks', core: 'cobblestone', bright: [1.5, 1.2],
  layers: [{ kind: 'tile', thick: .07, face: -1 }, { kind: 'core', thick: P.thick - .14 }, { kind: 'tile', thick: .07, face: 1 }],
  states: [
    { from: -1 },
    { from: CR, gone: c => c.layer === 0 && near(c, knuckle, .16, .16) < 1, push: c => (c.layer === 0 && near(c, knuckle, .4, .36) < 1 ? { x: .012, turn: (noise2(c.y, c.z) - .5) * .1 } : null), crack: c => { const d = near(c, knuckle, .3, .3); return c.layer === 0 ? (d < 1.1 ? 4 : d < 1.9 ? 3 : d < 2.6 ? 1 : -1) : d < 1.4 ? 1 : -1; } },
    { from: BU, gone: c => { const a = near(c, burst, c.layer === 1 ? .25 : c.layer === 0 ? .32 : .46, c.layer === 1 ? .24 : c.layer === 0 ? .3 : .42) < 1; return a || (c.layer === 0 && near(c, knuckle, .16, .16) < 1); }, push: c => { const d = near(c, burst, .55, .5); return d < 1.2 && c.layer === 2 ? { x: .03, turn: (noise2(c.y, c.z) - .5) * .3 } : null; }, crack: c => { const d = near(c, burst, .34, .32); return d < 1.7 ? 4 : d < 2.5 ? 3 : d < 3.4 ? 2 : d < 4.2 ? 0 : -1; } },
  ],
});
const crash = V(W.x, GY + 1.55, 1.2);
const wall = await createWall({
  scene, name: 'the wall the Golem is thrown into', x: W.x, z0: W.z0, z1: W.z1, height: W.height, tile: 'deepslate_bricks', core: 'cobbled_deepslate', bright: [2.3, 1.7],
  layers: [{ kind: 'tile', thick: .09, face: -1 }, { kind: 'core', thick: .16 }, { kind: 'core', thick: W.thick - .34 }, { kind: 'tile', thick: .09, face: 1 }],
  states: [
    { from: -1 },
    { from: WL, gone: c => (c.layer === 0 ? near(c, crash, .95, .62) < 1 : c.layer === 1 ? near(c, crash, .72, .45) < 1 : false), push: c => { const d = near(c, crash, .95, .62); return c.layer === 0 && d < 1.5 ? { x: -.02 - .03 * noise2(c.z, c.y), turn: (noise2(c.y, c.z) - .5) * .34 } : c.layer === 1 && d < 1.2 ? { x: .03 * noise2(c.y, c.z) } : null; }, crack: c => { const d = near(c, crash, .95, .62); return c.layer !== 0 ? -1 : d < 1.5 ? 4 : d < 2 ? 3 : d < 2.5 ? 2 : d < 3 ? 1 : -1; } },
    // two more tiles let go as he slides down
    { from: WL + .34, gone: c => (c.layer === 0 ? near(c, crash, 1.06, .72) < 1 : c.layer === 1 ? near(c, crash, .72, .45) < 1 : false), push: c => { const d = near(c, crash, 1.06, .72); return c.layer === 0 && d < 1.5 ? { x: -.03 * noise2(c.z, c.y), turn: (noise2(c.y, c.z) - .5) * .3 } : null; }, crack: c => { const d = near(c, crash, 1.06, .72); return c.layer !== 0 ? -1 : d < 1.5 ? 4 : d < 2 ? 3 : d < 2.5 ? 2 : d < 3 ? 1 : -1; } },
  ],
});

// ------------------------------------------------------------------ debris, dust, the shock of every blow
const physics = createBake({ duration: story.duration, rate: 60, substeps: 5 });
const BRICK = [0x8b8a87, 0x777673, 0x9c9a96, 0x696865], COBBLE = [0x84827e, 0x6b6a67, 0x979590]; // the pier
const SLATE = [0x74777f, 0x5f626a, 0x868992, 0x51535b], RUBBLE = [0x6b6d75, 0x585a62, 0x7b7e87]; // the wall
const flat = [1, 1, .34], lump = [1, .8, .9], STAY = 60;
physics.debris({ ground: groundAt, events: [
  { t: CR, at: knuckle.toArray(), dir: [-1, .3, .5], count: 12, speed: [1, 3], spread: .5, up: .5, size: [.03, .08], shape: flat, colors: BRICK, life: STAY, seed: 11 },
  { t: BU, at: [P.x + P.thick + .06, burst.y, burst.z], dir: [1, .15, .15], count: 34, speed: [2.2, 6], spread: .32, up: .8, size: [.05, .17], shape: flat, colors: BRICK, life: STAY, seed: 12 },
  { t: BU, at: [P.x + P.thick + .05, burst.y, burst.z], dir: [1, .2, .2], count: 18, speed: [1.6, 4.6], spread: .4, up: .5, size: [.05, .12], shape: lump, colors: COBBLE, life: STAY, seed: 13 },
  { t: BU, at: [P.x - .06, burst.y, burst.z], dir: [-1, .3, .7], count: 10, speed: [1, 2.6], spread: .5, up: .6, size: [.03, .08], shape: flat, colors: BRICK, life: STAY, seed: 14 },
  ...[[.9, .5, 26, 15], [1.6, .1, 26, 16], [2.2, -.35, 20, 17], [1.5, .75, 20, 18]].map(([y, dz, count, seed]) => ({ t: WL, at: [W.x - .1, GY + y, crash.z + dz], dir: [-1, .15, dz * .8], count, speed: [1.2, 5.6], spread: .46, up: 1.0, size: [.05, .19], shape: seed % 2 ? flat : lump, colors: seed % 2 ? SLATE : RUBBLE, life: STAY, seed })),
  ...[[.1, 2.5, .3], [.34, 2.45, -.5], [.4, 2.2, .7], [.62, 1.9, -.6], [.9, 2.3, .1]].map(([dt, y, dz], i) => ({ t: WL + dt, at: [W.x - .14, GY + y, crash.z + dz], dir: [-1, 0, 0], count: 5, speed: [.2, .9], spread: .5, up: 0, size: [.07, .2], shape: flat, colors: SLATE, life: STAY, seed: 30 + i })),
  { t: filmOf(1446), at: [HITS.find(h => h.sound === 'fallbig').at?.x ?? -18.6, GY + .06, .8], dir: [1, .4, 0], count: 14, speed: [1, 3.4], spread: .6, up: .6, size: [.02, .06], shape: lump, colors: COBBLE, life: 3, seed: 41 },
] });
const dust = createDustInstanced(scene, { color: 0x7d7b70, max: 700, size: 1.05, life: .8, opacity: .27 });
const puff = (t, at, dir, strength, n, o = {}) => dust.burst({ t, at, dir, strength, kind: 'land', ...o }, n);
puff(CR, knuckle.toArray(), [-.6, .5], .35, 10); puff(BU, [P.x + .4, burst.y, burst.z], [1, .1], .8, 34, { color: 0x918c7f }); puff(BU, [P.x - .1, burst.y, burst.z], [-.5, .8], .35, 10, { color: 0x918c7f });
for (const [y, dz] of [[.7, .3], [1.5, -.2], [2.1, .3], [1.4, .8]]) puff(WL, [W.x - .15, GY + y, crash.z + dz], [-1, dz], 1, 34, { color: 0x918c7f });
puff(filmOf(712), [12.9, GY + .05, 1.2], [-1, 0], .7, 26); puff(filmOf(1445.4), [-18.9, GY + .05, .8], [1, 0], 1, 40);
for (let f = 1447; f < 1474; f += 2.2) { const b = MV.r40, i = Math.round((f - b.from) / (24000 / 1001) * 60) * STRIDE; puff(filmOf(f), [b.N[i] - .1, GY + .04, b.N[i + 2]], [.4, 0], .5 * (1 - (f - 1447) / 34), 9, { kind: 'skid' }); }
// the shock of every blow, by its grade: a ring of air at the contact, the dust it beats out of cloth and skin, the dust his feet scrape up
const shocks = createShocks(scene, { pool: 5 });
for (const [i, b] of BLASTS.entries()) {
  const g = b.grade, [lx, ly, lz] = lensAt(SHOTS.find(s => s.id === b.shot), b.f).pos, floor = b.sound === 'fallbig', broke = b.sound === 'wall';
  const at = broke ? crash.toArray() : floor ? [b.at[0], GY + .05, b.at[2]] : b.at, way = broke ? [-1, 0, 0] : floor ? [0, 1, 0] : b.way, flat = floor || broke;
  shocks.add({ t: b.t, shot: b.shot, at, way, grade: g, width: WEIGHT.ring[g] * (broke ? 1.7 : floor ? 1.5 : b.kind === 'guard' && !b.sound?.match(/burst|stone/) ? .85 : 1), life: WEIGHT.life[g] * (flat ? 1.3 : 1), air: WEIGHT.air[g], lens: [lx, ly + GY, lz], flat, seed: i + 1 });
  if (flat || b.t < SHOTS.find(s => s.id === b.shot).t0 || /burst|stone|fall|catch/.test(b.sound ?? '')) continue; // (the walls and the falls have their own dust)
  puff(b.t, at, [way[0], way[2]], [0, 0, .16, .26, .36][g], WEIGHT.dust[g] * (b.kind === 'head' ? .6 : 1) | 0, { size: g > 2 ? .62 : .46, color: 0x9a968a });
  if (g > 2 && b.pow > 0) { const T0 = MV[SHOTS.find(s => s.id === b.shot).take], who = b.by === 'N' ? 'S' : 'N', j = Math.min(T0.n - 1, Math.round((b.f + 1.5 - T0.from) / (24000 / 1001) * 60)) * STRIDE; puff(b.t + .05, [T0[who][j], GY + .04, T0[who][j + 2]], [way[0], way[2]], .3, 8, { kind: 'skid', size: .8 }); }
}

// ------------------------------------------------------------------ the lens: the moves' own, shaken only by the big blows, lit by `natural`
const BIG = BLASTS.map(b => ({ t: b.t, shot: b.shot, at: b.at, dir: [b.way[0], b.way[1] * .4 - .2, b.way[2]], weight: b.grade, felt: true, shake: WEIGHT.shake[b.grade] * (b.kind === 'guard' && b.grade < 4 ? .75 : 1), punch: /wall|fall/.test(b.sound ?? '') ? 0 : WEIGHT.punch[b.grade], roll: WEIGHT.roll[b.grade], stop: 0 })); // (the hold itself is in the film's clock: bodyFightOpusStory.js)
const tier = i => ({ stop: 0, shake: i.shake, punch: i.punch, roll: i.roll });
/** Whom each lens is on (the eyes it holds sharp), and the size it keeps its aperture for. */
const ON = { 1: 'S medium', 2: 'N medium', 3: 'NS wide', 4: 'S close', 5: 'N close', 6: 'S medium', 7: 'NS wide', 8: 'S medium', 9: 'S medium', 10: 'S medium', 11: 'S close', 12: 'N close', 13: 'S close', 14: 'N medium', 15: 'NS wide', 16: 'NS wide', 17: 'NS wide', 18: 'NS wide', 19: 'N wide', 20: 'N medium', 21: 'N close', 22: 'NS wide', 23: 'S medium', 24: 'S medium', 25: 'NS wide', 26: 'NS medium', 27: 'N medium', 28: 'S close', 29: 'S medium', 32: 'N medium', 33: 'NS wide', 34: 'NS wide', 36: 'N close', 37: 'NS wide', 38: 'N close', 39: 'N wide', 40: 'N medium', 41: 'N close', 42: 'N close' };
const vertFov = fov => Math.min(86, 2 * Math.atan(Math.tan(fov * Math.PI / 360) * 2.55) * 180 / Math.PI);
const shots = rig.shots(SHOTS.map(s => {
  const [who, size] = ON[s.id].split(' '), cam = t => { const L = lensAt(s, s.from + (t - s.t0) * (24000 / 1001)), back = s.id === '23' ? 1 : 0; return { pos: V(L.pos[0] + back * .2, L.pos[1] + GY + back * .15, L.pos[2] + aside(s) + back), look: V(L.look[0] + back * .1, L.look[1] + GY + back * .04, L.look[2] + aside(s)), fov: VERTICAL ? vertFov(L.fov) : L.fov, roll: L.roll }; }; // (row 23 from one block further back: the Warden's arm, twice as thick as Yue's, stood across the whole picture)
  return { at: s.t0, scene: 'fight', name: `row ${s.id}`, cam: impactCam(cam, BIG.filter(i => i.shot === s.id), { tier }), look: { name: 'natural', subject: [...who].map(k => WHO[k]), size, ...(size !== 'wide' ? { expose: true } : {}) } };
}));
const shotAt = t => shots[Math.max(0, shots.findLastIndex(s => t >= s.at - 1e-6))];
const centre = new Map(SHOTS.map((s, i) => { const b = MV[s.take], mid = Math.min(b.n - 1, Math.max(0, Math.round(((s.from + s.to) / 2 - b.from) / (24000 / 1001) * 60))) * STRIDE; return [shots[i], [b.N[mid], GY, b.N[mid + 2]]]; }));
function light(scene_, t) {
  const shot = shotAt(t), [x, , z] = centre.get(shot) ?? [0, 0, 0], bay = Math.round((x - .5) / 5) * 5 + .5;
  lampLights[0].position.set(bay - .5, GY + 2.6, -4.8); lampLights[1].position.set(bay + (x > bay ? 4.5 : -5.5), GY + 2.6, -4.8); lampLights[2].position.set(bay, GY + 4.6, z * .5);
  if (shot?.look && rig.enabled && rig.keeps && !rig.keeps(shot, t)) return;
  rig.off?.(); applyLook(stage, BASE, { focus: [x, GY + 1, z], ...FOG });
}
const directors = { fight: t => pose(t) };
function reset(t) { dust.update(t); shocks.update(t, frameAt(t).shot.id); pier.update(t); wall.update(t); }

await D.mount({ shots, directors, reset, light, grade: () => 'none', physics, soundtrack: () => soundtrackOf({ story, SHOTS, HITS, MV, filmOf }), wavBase64, watch: [] });
if (VERTICAL) {
  const vc = document.createElement('canvas'); vc.width = FRAME.width; vc.height = FRAME.height;
  const vctx = vc.getContext('2d', { alpha: false });
  window.pilot.capture = t => {
    window.pilot.renderFrame(t);
    vctx.drawImage(stage.renderer.domElement, 0, 0, vc.width, vc.height);
    const vg = vctx.createRadialGradient(vc.width / 2, vc.height / 2, vc.height * 0.25, vc.width / 2, vc.height / 2, vc.height * 0.68);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.28)');
    vctx.fillStyle = vg; vctx.fillRect(0, 0, vc.width, vc.height);
    return vc.toDataURL('image/jpeg', 0.96).split(',')[1];
  };
}

// ------------------------------------------------------------------ for the checks and the study sheets
window.pilot.cast = cast;
window.pilot.crowd = () => []; window.pilot.THREE = T; window.pilot.debug = { stage, cast, rig, moves: MV, physics };
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration }));
window.pilot.fps = FPS;
window.pilot.refFrame = t => frameAt(t).f; window.pilot.filmOf = filmOf;
window.pilot.lookProbe = createLookProbe({ stage, rig, cast, render: t => window.pilot.renderFrame(t) });
window.pilot.impacts = () => BIG.map(i => ({ ...i })); window.pilot.shocks = shocks;
window.pilot.solidsAllow = [{ a: 'golem', b: 'warden', from: 0, to: story.duration, why: 'an unarmed fight: fists, feet and knees are on the other body' }, { a: 'warden', b: 'golem', from: 0, to: story.duration, why: 'an unarmed fight: fists, feet and knees are on the other body' }];
window.pilot.combat = () => [{ name: 'the fight', from: 1.8, to: filmOf(1444), holds: ['row 3', 'row 25', 'row 26', 'row 29', 'row 33'] }];
const camPlan = Object.fromEntries(shots.map(s => [s.name, { kind: 'free', subject: s.look.subject[0], weapon: false }]));
window.pilot.checkCamera = (o = {}) => auditCamera({ render: t => window.pilot.renderFrame(t), camera: stage.camera, shots: window.pilot.shotList(), plan: camPlan, cast, fps: FPS, ...o });
/** Bodies and lens against the set, every 1/60 s: hips, chest, head, hands and soles against the blocks and the two walls; the lens against all of them. */
window.pilot.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 60 } = {}) => {
  const found = [], p = V(0, 0, 0), solid = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return !!id; };
  const inWall = (q, r, H) => q.x > H.x - r && q.x < H.x + H.thick + r && q.z > H.z0 - r && q.z < H.z1 + r && q.y - GY < H.height;
  const note = (what, through, t) => { const f = found.findLast(o => o.what === what && o.through === through); if (f && t - f.to < .1) f.to = t; else found.push({ what, through, from: t, to: t }); };
  for (let t = from; t < to; t += step) {
    window.pilot.renderFrame(t); const c = stage.camera.position; if (solid(c.x, c.y, c.z)) note('the camera', 'a block', t); for (const H of [P, W]) if (inWall(c, .1, H)) note('the camera', 'a wall', t);
    for (const a of cast) { if (!a.visible) continue; for (const [n, o, dy] of [['hips', a.hips, 0], ['chest', a.chest, .2], ['head', a.head, .3], ['left hand', a.handL, 0], ['right hand', a.handR, 0], ['left foot', a.userData.fighter.ankle.L, 0], ['right foot', a.userData.fighter.ankle.R, 0]]) { p.set(0, dy, 0); o.localToWorld(p); if (solid(p.x, p.y + .02, p.z)) note(`${a.name}'s ${n}`, `a block at ${[p.x, p.y, p.z].map(Math.floor)}`, t); for (const H of [P, W]) if (inWall(p, 0, H)) note(`${a.name}'s ${n}`, H === P ? 'the pier' : 'the wall', t); } }
    if (Math.round(t * 60) % 30 === 0) await new Promise(r => setTimeout(r, 0));
  }
  return found;
};
