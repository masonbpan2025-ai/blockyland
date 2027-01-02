// "Iron Golem vs Warden": 24 s native 1080x1920 vertical Short built around the BODY_FIGHT skill.
// 100% original main-game Minecraft mobs (Iron Golem & Warden) inside a Deep Dark Ancient City corridor.
// Uses cineBodyFightOpus + cineBodyFightOpusFx (pressure rings), breakable deepslate walls, flying rubble & soul-lantern lighting.
import * as T from 'three';
import { WARDEN_GOLEM_STORY as story, SHOTS, HITS, FPS, WEIGHT, DURATION, CAPTIONS, CAPTION_BOX, blastsOf, frameAt, filmOf, heldAt, placeHits } from './wardenGolemStory.js';
import { createShocks } from '../cineBodyFightOpusFx.js';
import { createMoves, TAKES, KEY_F } from './wardenGolemMoves.js';
import { GY, CHUNKS, PIER, WALL, buildAncientCity, lightAncientCity, createDeepslateWall, noise2 } from './wardenGolemSet.js';
import { buildCast } from './wardenGolemCast.js';
import { soundtrackOf } from './wardenGolemSound.js';
import { RATE, measure, playTake } from '../cineBodyFightOpus.js';
import { curve } from '../skillTests/bodyFightOpusLens.js';
import { FRAME, createStage, meshWorld, addSkyAndHorizon, applyLook } from '../claudeStage.js';
import { createDirector } from '../claudeDirector.js';
import { createLookRig } from '../cineLook.js';
import { createBake } from '../cineBake.js';
import { wavBase64 } from '../claudeSound.js';
import { impactCam } from '../cineCamera.js';
import { createDustInstanced } from '../cineActing.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const mark = (() => { let last = performance.now(); return what => { const n = performance.now(); console.info(`[short] ${what}: ${Math.round(n - last)} ms`); last = n; }; })();

// Native 9:16 frame set before createStage builds its renderer (zero cropping).
const PARAMS = new URLSearchParams(location.search);
const EXPORT = PARAMS.has('export');
const THEATER = !EXPORT && (PARAMS.has('theater') || Boolean(globalThis.__THEATER_CONFIG__));
export const SIZE = { width: 1080, height: 1920 }, ASPECT = SIZE.width / SIZE.height;
{ const w = EXPORT ? Number(PARAMS.get('size')) || SIZE.width : 720; Object.assign(FRAME, { width: w, height: Math.round(w / ASPECT), supersample: 1 }); }

// ------------------------------------------------------------------ Deep Dark Ancient City set
const stage = await createStage({ seed: 4090, chunks: CHUNKS, cine: true });
stage.camera.aspect = ASPECT;
stage.camera.updateProjectionMatrix();
const { scene } = stage;
const groundAt = () => GY;
mark('stage');

const cityPlan = buildAncientCity(stage);
const world = meshWorld(stage, { surfaces: { pbr: true } });
for (const list of world.chunkMeshes.values()) for (const m of list) m.castShadow = false;
Object.assign(stage, addSkyAndHorizon(stage, []), { groundAt });
for (const o of [stage.sky, stage.groundPlane, stage.mountains, stage.clouds]) if (o) o.visible = false;
await lightAncientCity(scene, cityPlan);
mark('ancient city built');

// Dramatic Deep Dark look: cool cyan ambient + crisp bright key light so both silver Golem & dark Warden pop clearly!
const DEEP_DARK = {
  sun: [0.34, 0.72, 0.60],
  sunColor: 0xcbeeff,
  sunI: 2.55,
  hemiSky: 0x4b879c,
  hemiGround: 0x262932,
  hemiI: 1.35,
  top: 0x050a10,
  horizon: 0x0c1b24,
  glow: 0x0e2a36,
  fog: 0x0a1620,
  exposure: 1.12,
  hills: 0x081018,
  focus: [0, GY + 1.5, 0],
};
applyLook(stage, DEEP_DARK, { fogNear: 12, fogFar: 50 });
const rig = createLookRig(stage, { default: 'natural' });

// ------------------------------------------------------------------ Original main-game mob cast
const { golem, warden } = await buildCast(scene);
const cast = [golem, warden];
const WHO = { N: warden, S: golem };
mark('cast');

// ------------------------------------------------------------------ BODY_FIGHT solver baked for these two exact titans
const D = await createDirector({ story, stage, cast, audioDir: null });
for (const f of cast) f.updateMatrixWorld(true);
const MV = createMoves({ N: measure(warden), S: measure(golem) }, { floor: GY });
placeHits();
const BLASTS = blastsOf();
const hitAt = (id, by, f) => TAKES[id][by].hits.find(q => Math.abs(q.f - f) < 0.5)?.at?.clone() ?? V(0, GY + 2, 0);
mark('moves baked');

// ------------------------------------------------------------------ Breakable deepslate brick pillar & reinforced wall
const BURST_T = filmOf(KEY_F.PIER_BURST, 'r3');
const WALL_T = filmOf(KEY_F.WALL_HIT, 'r6b');
const burstSpot = hitAt('r3', 'N', KEY_F.PIER_BURST);
const wallSpot = V(WALL.x, GY + 1.75, 0.0);
const near = (c, at, ry, rz) => Math.hypot((c.y - (at.y - GY)) / ry, (c.z - at.z) / rz) + (noise2(c.y, c.z, 7) - 0.5) * 0.48;

const pier = await createDeepslateWall({
  scene, name: 'deepslate pillar', x: PIER.x, z0: PIER.z0, z1: PIER.z1, height: PIER.height, tint: '#79818f',
  layers: [{ kind: 'tile', thick: 0.16, face: -1 }, { kind: 'core', thick: PIER.thick - 0.32 }, { kind: 'tile', thick: 0.16, face: 1 }],
  states: [
    { from: -1 },
    {
      from: BURST_T,
      gone: c => {
        const rx = c.layer === 1 ? 0.52 : 0.65;
        return near(c, burstSpot, rx, 0.58) < 1;
      },
      push: c => {
        const d = near(c, burstSpot, 0.85, 0.78);
        return d < 1.25 && c.layer === 0 ? { x: -0.05, turn: (noise2(c.y, c.z) - 0.5) * 0.3 } : null;
      },
      crack: c => {
        const d = near(c, burstSpot, 0.72, 0.68);
        return d < 1.5 ? 4 : d < 2.2 ? 3 : d < 3.0 ? 2 : -1;
      },
    },
  ],
});

const wall = await createDeepslateWall({
  scene, name: 'reinforced deepslate wall', x: WALL.x, z0: WALL.z0, z1: WALL.z1, height: WALL.height, tint: '#727b89',
  layers: [{ kind: 'tile', thick: 0.18, face: -1 }, { kind: 'core', thick: 0.28 }, { kind: 'core', thick: WALL.thick - 0.62 }, { kind: 'tile', thick: 0.16, face: 1 }],
  states: [
    { from: -1 },
    {
      from: WALL_T,
      gone: c => (c.layer === 0 ? near(c, wallSpot, 1.28, 0.92) < 1 : c.layer === 1 ? near(c, wallSpot, 0.98, 0.68) < 1 : false),
      push: c => {
        const d = near(c, wallSpot, 1.28, 0.92);
        return c.layer === 0 && d < 1.55 ? { x: -0.03 - 0.04 * noise2(c.z, c.y), turn: (noise2(c.y, c.z) - 0.5) * 0.35 } : null;
      },
      crack: c => {
        const d = near(c, wallSpot, 1.32, 0.95);
        return c.layer !== 0 ? -1 : d < 1.5 ? 4 : d < 2.1 ? 3 : d < 2.8 ? 2 : d < 3.5 ? 1 : -1;
      },
    },
    {
      from: WALL_T + 0.38,
      gone: c => (c.layer === 0 ? near(c, wallSpot, 1.42, 1.04) < 1 : c.layer === 1 ? near(c, wallSpot, 1.02, 0.72) < 1 : false),
      push: c => {
        const d = near(c, wallSpot, 1.42, 1.04);
        return c.layer === 0 && d < 1.55 ? { x: -0.04 * noise2(c.z, c.y), turn: (noise2(c.y, c.z) - 0.5) * 0.32 } : null;
      },
      crack: c => {
        const d = near(c, wallSpot, 1.42, 1.04);
        return c.layer !== 0 ? -1 : d < 1.6 ? 4 : d < 2.2 ? 3 : d < 2.9 ? 2 : -1;
      },
    },
  ],
});

// ------------------------------------------------------------------ Rubble physics, sculk dust & air shockwaves
const physics = createBake({ duration: DURATION, rate: 60, substeps: 4 });
const SLATE = [0x4c525c, 0x383d46, 0x616873, 0x2c3038];
const SCULK_C = [0x0f3b4a, 0x165c6b, 0x2bd6e6, 0x0b2029];
const STAY = 30;
physics.debris({
  ground: groundAt,
  events: [
    // Pillar burst — flies violently right/left across the sculk lane!
    { t: BURST_T, at: [PIER.x + 0.05, burstSpot.y, burstSpot.z], dir: [-1, 0.25, 0.15], count: 32, speed: [2.4, 6.2], spread: 0.45, up: 0.8, size: [0.08, 0.24], shape: [1, 1, 0.42], colors: SLATE, life: STAY, seed: 101 },
    { t: BURST_T, at: [PIER.x + PIER.thick + 0.08, burstSpot.y, burstSpot.z], dir: [1, 0.22, 0.22], count: 24, speed: [1.8, 5.2], spread: 0.48, up: 0.7, size: [0.07, 0.19], shape: [1, 0.85, 0.85], colors: SLATE, life: STAY, seed: 102 },
    { t: BURST_T, at: [PIER.x + PIER.thick + 0.1, burstSpot.y, burstSpot.z], dir: [0.8, 0.35, 0.4], count: 14, speed: [1.6, 4.0], spread: 0.5, up: 0.5, size: [0.05, 0.12], shape: [1, 1, 1], colors: SCULK_C, life: STAY, seed: 103 },
    // Reinforced wall cave-in — massive shower of deepslate bricks & rubble!
    ...[0.9, 1.8, 2.6].map((dy, i) => ({
      t: WALL_T, at: [WALL.x - 0.12, GY + dy, (i - 1) * 0.55], dir: [-1, 0.18, (i - 1) * 0.3],
      count: 30, speed: [1.6, 6.4], spread: 0.52, up: 1.0, size: [0.08, 0.26], shape: i % 2 ? [1, 1, 0.42] : [1, 0.8, 0.9],
      colors: SLATE, life: STAY, seed: 200 + i,
    })),
    ...[0.18, 0.42, 0.72, 1.05].map((dt, i) => ({
      t: WALL_T + dt, at: [WALL.x - 0.16, GY + 2.4 - i * 0.15, (i % 2 ? -0.4 : 0.45)], dir: [-1, 0, 0],
      count: 8, speed: [0.3, 1.2], spread: 0.5, up: 0, size: [0.09, 0.24], shape: [1, 1, 0.4], colors: SLATE, life: STAY, seed: 220 + i,
    })),
  ],
});

const dust = createDustInstanced(scene, { color: 0x5c6d7a, max: 800, size: 1.25, life: 0.9, opacity: 0.32 });
const puff = (t, at, dir, strength, n, o = {}) => dust.burst({ t, at, dir, strength, kind: 'land', ...o }, n);
puff(BURST_T, [PIER.x + PIER.thick + 0.15, burstSpot.y, burstSpot.z], [1, 0.1], 0.95, 36, { color: 0x6b7e8c });
puff(BURST_T, [PIER.x - 0.1, burstSpot.y, burstSpot.z], [-1, 0.15], 0.95, 28, { color: 0x5f707d });
for (const [dy, dz] of [[0.9, 0.3], [1.8, -0.3], [2.5, 0.2]]) {
  puff(WALL_T, [WALL.x - 0.2, GY + dy, dz], [-1, dz], 1.1, 38, { color: 0x6d7d89 });
}
puff(filmOf(KEY_F.WARDEN_FALL, 'r7'), [0.25, GY + 0.12, 0], [-1, 0], 0.9, 28, { color: 0x3b6e7d });

const lensAt = (s, f) => {
  const K = s.cam;
  const at = g => curve(K.map(k => [k[0], g(k)]), f);
  return {
    pos: [0, 1, 2].map(i => at(k => k[1][i])),
    look: [0, 1, 2].map(i => at(k => k[2][i])),
    fov: at(k => k[3] ?? 54),
    roll: at(k => k[4] ?? 0) * Math.PI / 180,
  };
};

// Pressure shock waves tinted crisp pale cyan/white so they pop vividly against the dark Ancient City!
const shocks = createShocks(scene, { pool: 6, light: 0xbaf8ff, dark: 0x183c4c, level: 1.05 });
for (const [i, b] of BLASTS.entries()) {
  const g = b.grade;
  const s = SHOTS.find(x => x.id === b.shot);
  const L = lensAt(s, b.f);
  const floor = b.sound === 'fall', broke = b.sound === 'wall' || b.sound === 'burst';
  const at = b.sound === 'wall' ? wallSpot.toArray() : floor ? [b.at[0], GY + 0.08, b.at[2]] : b.at;
  const way = b.sound === 'wall' ? [-1, 0, 0] : b.sound === 'burst' ? [1, 0, 0] : floor ? [0, 1, 0] : b.way;
  shocks.add({
    t: b.t, shot: b.shot, at, way, grade: g,
    width: WEIGHT.ring[g] * (broke ? 1.55 : floor ? 1.35 : 1.0),
    life: WEIGHT.life[g] * (broke || floor ? 1.25 : 1.0),
    air: WEIGHT.air[g],
    lens: [L.pos[0], L.pos[1] + GY, L.pos[2]],
    flat: floor || broke,
    seed: i + 1,
  });
  if (!broke && !floor) {
    puff(b.t, at, [way[0], way[2]], [0, 0, 0.22, 0.34, 0.44][g], WEIGHT.dust[g], { size: g > 2 ? 0.78 : 0.55, color: b.by === 'N' ? 0x4ca9bc : 0xaeb6bf });
  }
}

// ------------------------------------------------------------------ Cameras with impactCam shake scaled by blow grade
const BIG = BLASTS.map(b => ({
  t: b.t, shot: b.shot, at: b.at, dir: [b.way[0], b.way[1] * 0.4 - 0.15, b.way[2]],
  weight: b.grade, felt: true,
  shake: WEIGHT.shake[b.grade] * (b.kind === 'guard' && b.grade < 4 ? 0.78 : 1),
  punch: /wall|fall/.test(b.sound ?? '') ? 0 : WEIGHT.punch[b.grade],
  roll: WEIGHT.roll[b.grade],
  stop: 0,
}));
const tier = i => ({ stop: 0, shake: i.shake, punch: i.punch, roll: i.roll });

const shots = rig.shots(SHOTS.map(s => {
  const cam = t => {
    const L = lensAt(s, s.from + (t - s.t0) * RATE);
    return { pos: V(L.pos[0], L.pos[1] + GY, L.pos[2]), look: V(L.look[0], L.look[1] + GY, L.look[2]), fov: L.fov, roll: L.roll };
  };
  return {
    at: s.t0, scene: 'fight', name: `shot ${s.id}`,
    cam: impactCam(cam, BIG.filter(i => i.shot === s.id), { tier }),
    look: { name: 'natural', subject: () => V(0, GY + 1.7, 0), expose: false },
  };
}));

const shotAt = t => shots[Math.max(0, shots.findLastIndex(s => t >= s.at - 1e-6))];
const beforeFrame = stage.onFrame;
stage.onFrame = (t, shot, c) => {
  beforeFrame?.(t, shot, c);
  // Eliminate shadow acne moire on thick Warden/Golem forearm bends.
  stage.sun.shadow.bias = -0.0022;
  stage.sun.shadow.normalBias = 0.085;
  stage.sun.shadow.radius = 1.6;
};
function light(_scene, t) {
  const shot = shotAt(t);
  if (shot?.look && rig.enabled && rig.keeps && !rig.keeps(shot, t)) return;
  rig.off?.();
  applyLook(stage, DEEP_DARK, { fogNear: 12, fogFar: 50 });
}

function pose(t) {
  const { shot, f } = frameAt(t);
  const b = MV[shot.take];
  const held = heldAt(t);
  for (const k of ['N', 'S']) {
    const a = WHO[k];
    a.visible = true;
    playTake(a, b[k], b, f);
    if (held && held.shot === shot.id) {
      const wv = TAKES[held.take][held.by].hits.find(q => q.f === held.f)?.way;
      const A = (k === held.struck ? 0.012 : 0.003) * held.grade * Math.sin((t - held.t) * 2 * Math.PI * 15 + 0.9);
      if (wv) { a.position.x += wv.x * A; a.position.z += wv.z * A; }
    }
    a.updateMatrixWorld(true);
  }
  // Pulsing Warden cyan heart (speeds up during stalemate & ending!) & burning red Iron Golem eyes
  const c0 = filmOf(KEY_F.CAUGHT_START, 'r5'), c1 = filmOf(KEY_F.CAUGHT_END, 'r5'), e0 = filmOf(KEY_F.UPPERCUT, 'r7');
  const beatRate = (t > c0 && t < c1) ? 3.8 : t > e0 ? 3.0 : 1.7;
  warden.props.setHeart(0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * Math.PI * 2 * beatRate)));
  golem.props.setEyeGlow(t > filmOf(304, 'r7') ? 1.0 : 0.65);
  return { shot, f };
}

function reset(t) {
  dust.update(t);
  shocks.update(t, frameAt(t).shot.id);
  pier.update(t);
  wall.update(t);
}

// ------------------------------------------------------------------ Tall native 1080x1920 canvas & clean Shorts captions
function drawCaptions(g, t) {
  for (const cap of CAPTIONS) {
    if (t < cap.from || t >= cap.to) continue;
    const d = t - cap.from;
    const k = Math.min(1, d / 0.1);
    const pop = 0.84 + 0.16 * k + 0.04 * Math.sin(Math.PI * Math.min(1, Math.max(0, d - 0.05) / 0.14));
    const a = Math.min(1, d / 0.05) * Math.min(1, (cap.to - t) / 0.08);
    const y = cap.pos === 'bottom' ? CAPTION_BOX.bottomY : CAPTION_BOX.topY;
    g.save();
    g.globalAlpha = a;
    g.translate(CAPTION_BOX.x, y);
    g.scale(pop, pop);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.font = '900 76px "Arial Black", "Segoe UI Black", Inter, Roboto, Arial, sans-serif';
    g.shadowColor = 'rgba(0,0,0,0.75)';
    g.shadowBlur = 20;
    g.shadowOffsetY = 6;
    g.lineWidth = 18;
    g.strokeStyle = '#070c12';
    g.strokeText(cap.text, 0, cap.sub ? -26 : 0, CAPTION_BOX.maxWidth);
    g.shadowColor = 'transparent';
    g.fillStyle = '#ffffff';
    g.fillText(cap.text, 0, cap.sub ? -26 : 0, CAPTION_BOX.maxWidth);
    if (cap.sub) {
      g.font = '900 44px "Arial Black", "Segoe UI Black", Inter, Roboto, Arial, sans-serif';
      g.lineWidth = 12;
      g.strokeStyle = '#070c12';
      g.strokeText(cap.sub, 0, 48, CAPTION_BOX.maxWidth);
      g.fillStyle = '#47f2ff';
      g.fillText(cap.sub, 0, 48, CAPTION_BOX.maxWidth);
    }
    g.restore();
  }
}

const tall = document.createElement('canvas');
tall.width = FRAME.width;
tall.height = FRAME.height;
const tallInk = tall.getContext('2d', { alpha: false });
let vignette = null;
function overlay(ink, t) {
  if (THEATER) { ink.save(); ink.scale(1280 / SIZE.width, 720 / SIZE.height); drawCaptions(ink, t); ink.restore(); return; }
  const W = tall.width, H = tall.height;
  tallInk.globalAlpha = 1;
  tallInk.drawImage(stage.renderer.domElement, 0, 0, W, H);
  vignette ??= (() => {
    const gr = tallInk.createRadialGradient(W / 2, H * 0.48, W * 0.56, W / 2, H * 0.5, H * 0.65);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(1, 'rgba(0,8,14,0.38)');
    return gr;
  })();
  tallInk.fillStyle = vignette;
  tallInk.fillRect(0, 0, W, H);
  tallInk.save();
  tallInk.scale(W / SIZE.width, H / SIZE.height);
  drawCaptions(tallInk, t);
  tallInk.restore();
}

await document.fonts?.load?.('900 76px "Arial Black"').catch(() => {});
await D.mount({
  shots,
  directors: { fight: t => pose(t) },
  reset,
  light,
  grade: () => 'none',
  overlay,
  physics,
  soundtrack: () => soundtrackOf({ story, SHOTS, HITS, MV, filmOf }),
  wavBase64,
  watch: [],
});
mark('mounted');
if (!THEATER) {
  const s = document.querySelector('#stage');
  for (const ch of s.children) ch.style.display = 'none';
  tall.style.cssText = 'display:block;width:100%;height:100%';
  s.append(tall);
}

// ------------------------------------------------------------------ window.pilot contract for render-vertical.mjs
window.pilot.short = {
  size: { ...SIZE },
  drawn: { width: FRAME.width, height: FRAME.height },
  canvas: tall,
  shots: SHOTS.map(s => ({ n: s.id, at: s.t0, end: s.t1 })),
  async frame(t, quality = 0.97) {
    window.pilot.renderFrame(t);
    const blob = await new Promise(ok => tall.toBlob(ok, 'image/jpeg', quality));
    const u = new Uint8Array(await blob.arrayBuffer());
    let str = '';
    for (let i = 0; i < u.length; i += 32768) str += String.fromCharCode(...u.subarray(i, i + 32768));
    return btoa(str);
  },
  falls: () => 'bodyfight-deterministic-v1',
  pinned: true,
  hanging: () => ({ pier: { hanging: 0, unsettled: 0 }, wall: { hanging: 0, unsettled: 0 } }),
};
window.pilot.cast = cast;
window.pilot.crowd = () => [];
window.pilot.THREE = T;
window.pilot.fps = FPS;
window.pilot.impacts = () => BIG.map(i => ({ ...i }));
window.pilot.solidsAllow = [
  { a: 'golem', b: 'warden', from: 0, to: DURATION, why: 'unarmed BODY_FIGHT brawl: limbs meet opponent body' },
  { a: 'warden', b: 'golem', from: 0, to: DURATION, why: 'unarmed BODY_FIGHT brawl: limbs meet opponent body' },
];
window.pilot.debug = { stage, golem, warden, MV, pier, wall, physics };

window.pilot.checkSolids = async ({ from = 0, to = DURATION, step = 0.25 } = {}) => {
  const found = [];
  const solid = (x, y, z) => !!stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z));
  const note = (what, through, t) => {
    const f = found.findLast(o => o.what === what && o.through === through);
    if (f && t - f.to < 0.3) f.to = t;
    else found.push({ what, through, from: t, to: t });
  };
  for (let t = from; t <= Math.min(to, DURATION - 0.02); t += step) {
    window.pilot.renderFrame(t);
    scene.updateMatrixWorld(true);
    const camP = stage.camera.position;
    if (solid(camP.x, camP.y, camP.z)) note('the camera', 'a block', t);
    for (const a of cast) {
      if (!a.visible) continue;
      for (const [nm, o, dy] of [['hips', a.hips, 0], ['head', a.head, 0.35]]) {
        const p = o.localToWorld(V(0, dy, 0));
        if (solid(p.x, p.y, p.z)) note(`${a.name}'s ${nm}`, `a block at ${[p.x, p.y, p.z].map(Math.floor)}`, t);
      }
    }
    await new Promise(r => setTimeout(r, 0));
  }
  return found;
};
