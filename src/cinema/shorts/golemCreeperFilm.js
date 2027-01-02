// "Why Iron Golems Never Help Creepers": 21 s native 1080x1920 vertical Short (30 fps, 100% original main-game mobs).
// Uses deterministic voxel destruction (cineCatapultOpusBreak + Masonry + Dust) and golden-hour village lighting.
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { GOLEM_CREEPER_STORY as story, SHOTS, shotBy, BLAST, DURATION, CAPTIONS, CAPTION_BOX } from './golemCreeperStory.js';
import { GY, CHUNKS, PIT_SPOT, buildVillageSet, carveClean, fallOf } from './golemCreeperSet.js';
import { buildCast } from './golemCreeperCast.js';
import { createPlay } from './golemCreeperPlay.js';
import { soundtrackOf } from './golemCreeperSound.js';
import { FRAME, createStage, meshWorld, addSkyAndHorizon, applyLook } from '../claudeStage.js';
import { createDirector } from '../claudeDirector.js';
import { gameSky, gameShader } from '../cineGameLand.js';
import { createLookRig } from '../cineLook.js';
import { wavBase64 } from '../claudeSound.js';
import { impactCam } from '../cineCamera.js';
import { createRubble } from '../cineCatapultOpusMasonry.js';
import { createAir, burst, roll, column } from '../cineCatapultOpusDust.js';

const v = (x, y, z) => new T.Vector3(x, y, z);
const S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, k) => a + (b - a) * k;
const mark = (() => { let last = performance.now(); return what => { const n = performance.now(); console.info(`[short] ${what}: ${Math.round(n - last)} ms`); last = n; }; })();

// Native 9:16 frame set before createStage builds its renderer (zero cropping).
const PARAMS = new URLSearchParams(location.search);
const EXPORT = PARAMS.has('export');
const THEATER = !EXPORT && (PARAMS.has('theater') || Boolean(globalThis.__THEATER_CONFIG__));
export const SIZE = { width: 1080, height: 1920 }, ASPECT = SIZE.width / SIZE.height;
{ const w = EXPORT ? Number(PARAMS.get('size')) || SIZE.width : 720; Object.assign(FRAME, { width: w, height: Math.round(w / ASPECT), supersample: 1 }); }

// ------------------------------------------------------------------ world, cottage & Creeper crater break
const stage = await createStage({
  seed: 2027,
  chunks: CHUNKS,
  cine: true,
  extraTextures: ['cobblestone.png', 'mossy_cobblestone.png', 'oak_planks.png', 'oak_log.png', 'spruce_planks.png', 'dirt.png', 'grass_block_top.png', 'glass.png', 'stone_bricks.png'],
});
stage.camera.aspect = ASPECT;
stage.camera.updateProjectionMatrix();
const { scene } = stage;
mark('stage');

const set = buildVillageSet(stage);
mark('set built');

const meshed = meshWorld(stage, { surfaces: { pbr: true } });
mark('world meshed');

// Pin exact crater physics after confirming clean run (see logs for fallOf string).
const PINNED_FALL = '105:2404.5084';
const carved = carveClean({ set, seed: 17, pinned: PINNED_FALL });
const BRK = carved.breaks;
console.info(`[short] house fall=${fallOf(BRK.house)} seed=${carved.seed} pinned=${carved.pinned} tried=${carved.tried.join(', ')}`);
mark('breaks run');

const wholeMeshes = BRK.house.keys.flatMap(k => meshed.chunkMeshes.get(k) ?? []);
const brokenGroup = new T.Group();
brokenGroup.name = 'broken: house';
scene.add(brokenGroup);
meshed.remesh(BRK.house.keys, brokenGroup);
for (const k of BRK.house.keys) meshed.chunkMeshes.delete(k);
carved.restore();

const FILES = new Map(Object.entries({
  COBBLESTONE: 'cobblestone',
  MOSSY_COBBLESTONE: 'mossy_cobblestone',
  STONE_BRICKS: 'stone_bricks',
  OAK_PLANKS: 'oak_planks',
  OAK_LOG: 'oak_log',
  SPRUCE_PLANKS: 'spruce_planks',
  DIRT: 'dirt',
  GRASS_BLOCK: 'grass_block_top',
  GLASS: 'glass',
}).map(([k, f]) => [B[k], f + '.png']));
const rubble = createRubble(stage, BRK.house, { fileOf: id => FILES.get(id) ?? 'cobblestone.png' });
mark('rubble');

// ------------------------------------------------------------------ warm golden-hour daylight Plains sky
Object.assign(stage, addSkyAndHorizon(stage, []), { groundAt: () => GY });
for (const o of [stage.sky, stage.groundPlane, stage.mountains, stage.clouds]) o.visible = false;
const sky = gameSky(scene);
sky.sunDirection.copy(v(0.55, 0.36, 0.75).normalize());
sky.uniforms.uDay.value = 0.88;
sky.uniforms.uRain.value = 0.0;
sky.uniforms.uTwilight.value = 0.14;
sky.horizonColor.set('#f0d8b2');
stage.camera.far = 360;
stage.camera.updateProjectionMatrix();
const shader = gameShader(stage, sky, { sunLight: stage.sun });

const DAY = {
  sun: [0.58, 0.62, 0.52],
  sunColor: 0xfff0d4,
  sunI: 3.1,
  hemiSky: 0xaad4f5,
  hemiGround: 0x807254,
  hemiI: 1.55,
  top: 0x4b89d8,
  horizon: 0xeed9ba,
  glow: 0xffd29a,
  fog: 0xe4d5bc,
  exposure: 1.05,
  hills: 0x5c7f4b,
  focus: [0, GY + 1.5, 0],
};
applyLook(stage, DAY);
const rig = createLookRig(stage, { default: 'natural' });

// ------------------------------------------------------------------ cast & director (100% original main-game mobs)
const cast = await buildCast(scene);
scene.add(cast.creeper1, cast.creeper2); // Creepers aren't ironFigure actors, so add them directly to scene
const actors = [cast.golem, cast.baby]; // ironFigure actors managed by director
const D = await createDirector({ story, stage, cast: actors, audioDir: null });
const play = createPlay({ D, cast });
mark('cast');

// ------------------------------------------------------------------ explosion smoke & debris dust
const air = createAir(scene, { max: 900 });
const heavy = [...BRK.house.events].sort((x, y) => y.mass * y.speed - x.mass * x.speed).slice(0, 6);
const BLAST_AIR = [
  burst({ t: BLAST.t, at: [BLAST.hit[0], BLAST.hit[1] + 0.3, BLAST.hit[2] + 0.6], out: [0.25, 0.6, 0.75], size: 7.5, n: 68, life: 4.5, seed: 11, floor: GY, color: '#e6e2da', wind: [-0.35, 0.15, 0.1] }),
  burst({ t: BLAST.t + 0.04, at: [2.2, GY + 1.0, 0.6], out: [0, 1, 0.35], size: 4.5, n: 36, life: 2.8, seed: 22, floor: GY, color: '#f4d9b5' }),
  column({ at: [2.6, GY + 0.4, -1.8], h: 16, seed: 33, n: 24, r0: 1.0, r1: 3.6, rise: 1.8, alpha: 0.34, color: '#78736c' }),
  ...heavy.map((e, i) => roll({ t: e.t, at: e.p, reach: 3.0, n: 10, size: 1.1, alpha: 0.38, life: 1.9, seed: 50 + i, floor: Math.max(GY, e.p[1] - 0.1), color: '#ddd6c8' })),
];

// Soft warm detonation flash light (replaces hard-edged sphere!)
const flashLight = new T.PointLight(0xffe8b8, 0, 28, 1.6);
flashLight.position.set(2.1, GY + 2.2, 0.6);
scene.add(flashLight);

// ------------------------------------------------------------------ world reset & cameras
function reset(t) {
  const broken = t >= BLAST.t - 1e-6;
  brokenGroup.visible = broken;
  for (const m of wholeMeshes) m.visible = !broken;
  rubble.update(t);
  const f = t >= BLAST.t && t < BLAST.t + 0.34 ? Math.max(0, 1 - (t - BLAST.t) / 0.34) : 0;
  flashLight.intensity = f * f * 55;
  shader.frame(t);
}

const lin = n => t => (t - shotBy(n).at) / (shotBy(n).end - shotBy(n).at);
const C = {
  // 1: Hook — baby villager points right at stuck Creeper #1 in the stone pit, cottage behind
  1: t => { const u = lin(1)(t); return { pos: v(mix(-1.55, -1.15, u), GY + 2.75, mix(6.55, 5.85, u)), look: v(1.35, GY + 0.55, -1.0), fov: 54 }; },
  // 2: Low heroic angle as Golem marches in, kneels & scoops Creeper #1 out
  2: t => { const u = lin(2)(t); return { pos: v(mix(-0.2, 0.95, u), GY + 1.65, mix(7.2, 6.1, u)), look: v(mix(0.4, 1.9, S(2.8, 4.6, t)), GY + mix(1.05, 0.9, S(3.9, 4.6, t)), -0.65), fov: 53 }; },
  // 3: Gently setting Creeper #1 down on the cobblestone lane
  3: t => { const u = lin(3)(t); return { pos: v(mix(2.5, 2.0, u), GY + 1.85, mix(7.1, 6.5, u)), look: v(0.85, GY + 1.25, 0.85), fov: 50 }; },
  // 4: Warm two-shot — Golem's full face, bright red Poppy, and Creeper #1 all cleanly framed
  4: t => { const u = lin(4)(t); return { pos: v(0.75, GY + 1.62, mix(7.2, 6.55, u)), look: v(0.72, GY + 1.32, 1.05), fov: 51 }; },
  // 5: Tight dramatic push-in on Creeper #1 swelling & flashing white (Golem + Poppy at left edge)
  5: t => { const u = lin(5)(t); return { pos: v(mix(1.72, 1.92, u), GY + mix(1.18, 1.05, u), mix(4.15, 2.95, S(10.0, 11.8, t))), look: v(1.88, GY + 0.98, 1.05), fov: mix(44, 39, u) }; },
  // 6: Wide dramatic blast shot — Golem shields Baby Villager as the cottage corner shatters!
  6: t => { const u = lin(6)(t); return { pos: v(mix(-1.2, -1.65, u), GY + mix(2.1, 2.45, u), mix(9.0, 9.8, u)), look: v(0.9, GY + 1.75, -1.0), fov: 55 }; },
  // 7: Smoke clears — Golem totally fine facing camera holding the intact Poppy uncropped, Baby Villager peeking out
  7: t => { const u = lin(7)(t); return { pos: v(-0.62, GY + 1.62, mix(7.6, 7.0, u)), look: v(-0.58, GY + 1.48, 1.55), fov: 51 }; },
  // 8: Whip back to the open pit — Creeper #2 drops straight back into the exact same spot!
  8: t => { const u = lin(8)(t); return { pos: v(-1.25, GY + mix(3.2, 2.6, S(19.3, 20.1, t)), mix(6.45, 5.85, u)), look: v(2.55, GY + mix(1.5, 0.05, S(19.4, 20.0, t)), -1.0), fov: 53 }; },
};

const IMPACTS = [
  { t: BLAST.t, at: BLAST.hit, dir: [0, 0.4, 1], shake: 0.24, punch: 0.04, roll: 0.025, stop: 0.06, felt: true },
  { t: BLAST.t + 0.5, at: [2.5, GY, -1.0], dir: [0, -1, 0], shake: 0.09, punch: 0, roll: 0.01, stop: 0, felt: true },
  { t: 20.02, at: [PIT_SPOT.x, PIT_SPOT.y, PIT_SPOT.z], dir: [0, -1, 0], shake: 0.05, punch: 0, roll: 0.005, stop: 0, felt: true },
];

const shots = rig.shots(SHOTS.map(s => ({
  at: s.at,
  scene: 'main',
  name: s.name,
  cam: impactCam(C[s.n], IMPACTS),
  lens: { fstop: s.n === 5 ? 3.2 : 9, backgroundBlur: { radius: s.n === 5 ? 3 : 0 } },
  look: { name: 'natural', subject: () => v(0.8, GY + 1.4, 0.2), expose: false },
})));

const shotAt = t => shots[Math.max(0, shots.findLastIndex(s => t >= s.at))];
function light(_scene, t) {
  const shot = shotAt(t);
  if (shot?.look && rig.enabled && rig.keeps && !rig.keeps(shot, t)) return;
  rig.off?.();
  applyLook(stage, DAY);
}

const sunV = v(0, 0, 0), before = stage.onFrame;
stage.onFrame = (t, shot, c) => {
  before?.(t, shot, c);
  scene.fog.color.set('#e4d5bc');
  scene.fog.near = 26;
  scene.fog.far = 160;
  sky.uniforms.uTime.value = t;
  // Tight crisp shadow frustum centered on the village lane
  const sh = stage.sun.shadow, k = sh.camera;
  sunV.copy(stage.sun.position).sub(stage.sun.target.position).normalize();
  stage.sun.target.position.set(1.0, GY, -1.0);
  stage.sun.position.copy(stage.sun.target.position).addScaledVector(sunV, 42);
  stage.sun.target.updateMatrixWorld();
  stage.sun.updateMatrixWorld();
  if (k.right !== 16 || k.far !== 100) { k.left = k.bottom = -16; k.right = k.top = 16; k.far = 100; k.updateProjectionMatrix(); }
  sh.radius = 1.6; sh.bias = -0.0005; sh.normalBias = 0.04;
  // Dust/smoke starts right at the blast (t >= 12.0)
  air.draw(t, stage.camera, t >= BLAST.t ? BLAST_AIR : [], {
    sun: sunV,
    light: new T.Color(1.05, 0.98, 0.9),
    shade: new T.Color(0.55, 0.56, 0.6),
  });
};
scene.onBeforeRender = () => { for (const o of [stage.sky, stage.mountains, stage.clouds, scene.getObjectByName('look-sky')]) if (o) o.visible = false; };

// ------------------------------------------------------------------ native 1080x1920 tall canvas & minimal hook caption
function captions(g, t) {
  for (const c of CAPTIONS) {
    if (t < c.from || t >= c.to) continue;
    const d = t - c.from, k = Math.min(1, d / 0.1), pop = 0.8 + 0.2 * k + 0.05 * Math.sin(Math.PI * Math.min(1, Math.max(0, d - 0.06) / 0.14));
    const a = Math.min(1, d / 0.05) * Math.min(1, (c.to - t) / 0.08);
    const { x, width, size, leading } = CAPTION_BOX, y = c.y ?? CAPTION_BOX.y, cx = x + width / 2;
    g.save();
    g.globalAlpha = a; g.translate(cx, y); g.scale(pop, pop);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.font = `900 ${size}px "Arial Black", "Segoe UI Black", Inter, Roboto, Arial, sans-serif`;
    c.lines.forEach((l, i) => {
      const yy = (i - (c.lines.length - 1) / 2) * leading;
      g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 16; g.shadowOffsetY = 5;
      g.lineWidth = 17; g.strokeStyle = '#0c0e10'; g.strokeText(l, 0, yy);
      g.shadowColor = 'transparent'; g.fillStyle = '#ffffff'; g.fillText(l, 0, yy);
    });
    g.restore();
  }
}

const tall = document.createElement('canvas'); tall.width = FRAME.width; tall.height = FRAME.height;
const tallInk = tall.getContext('2d', { alpha: false });
let vignette = null;
function overlay(ink, t) {
  if (THEATER) { ink.save(); ink.scale(1280 / SIZE.width, 720 / SIZE.height); captions(ink, t); ink.restore(); return; }
  const W = tall.width, H = tall.height;
  tallInk.globalAlpha = 1;
  tallInk.drawImage(stage.renderer.domElement, 0, 0, W, H);
  vignette ??= (() => { const g = tallInk.createRadialGradient(W / 2, H * 0.47, W * 0.62, W / 2, H * 0.5, H * 0.64); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.22)'); return g; })();
  tallInk.fillStyle = vignette; tallInk.fillRect(0, 0, W, H);
  tallInk.save(); tallInk.scale(W / SIZE.width, H / SIZE.height); captions(tallInk, t); tallInk.restore();
}

await document.fonts?.load?.('900 70px "Arial Black"').catch(() => {});
await D.mount({
  shots,
  directors: { main: t => play.update(t) },
  reset,
  light,
  grade: () => 'none',
  overlay,
  soundtrack: () => soundtrackOf({ BRK, play }),
  wavBase64,
  watch: [],
});
mark('mounted');
if (!THEATER) { const s = document.querySelector('#stage'); for (const c of s.children) c.style.display = 'none'; tall.style.cssText = 'display:block;width:100%;height:100%'; s.append(tall); }

// ------------------------------------------------------------------ window.pilot contract for render-vertical.mjs
window.pilot.short = {
  size: { ...SIZE },
  drawn: { width: FRAME.width, height: FRAME.height },
  canvas: tall,
  shots: SHOTS.map(s => ({ ...s })),
  async frame(t, quality = 0.97) {
    window.pilot.renderFrame(t);
    const blob = await new Promise(ok => tall.toBlob(ok, 'image/jpeg', quality));
    const u = new Uint8Array(await blob.arrayBuffer());
    let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
    return btoa(s);
  },
  falls: () => fallOf(BRK.house),
  pinned: Boolean(carved.pinned),
  hanging: () => ({ house: { hanging: BRK.house.hang().length, unsettled: BRK.house.unsettled } }),
};
window.pilot.cast = [...actors, cast.creeper1, cast.creeper2];
window.pilot.crowd = () => [];
window.pilot.THREE = T;
window.pilot.fps = 30;
window.pilot.impacts = () => IMPACTS.map(i => ({ ...i }));
window.pilot.debug = { stage, cast, BRK, rubble, play };

window.pilot.checkSolids = async ({ from = 0, to = DURATION, step = 0.25 } = {}) => {
  const found = [];
  const gone = new Set(BRK.house.cells.map(c => `${c.x},${c.y},${c.z}`));
  const solid = (x, y, z, t) => {
    const c = [x, y, z].map(Math.floor);
    const id = stage.world.getVoxel(...c);
    return !!id && !(t >= BLAST.t && gone.has(c.join()));
  };
  const note = (what, through, t) => {
    const f = found.findLast(o => o.what === what && o.through === through);
    if (f && t - f.to < 0.3) f.to = t;
    else found.push({ what, through, from: t, to: t });
  };
  for (let t = from; t <= Math.min(to, DURATION - 0.02); t += step) {
    window.pilot.renderFrame(t);
    scene.updateMatrixWorld(true);
    const camP = stage.camera.position;
    if (solid(camP.x, camP.y, camP.z, t)) note('the camera', 'a block', t);
    for (const a of actors) {
      if (!a.visible) continue;
      const at = (o, y = 0) => o.localToWorld(new T.Vector3(0, y, 0));
      for (const [nm, p] of [['hips', at(a.hips)], ['head', at(a.head, 0.25)], ['handL', at(a.handL)], ['handR', at(a.handR)]]) {
        if (solid(p.x, p.y, p.z, t)) note(`${a.name}'s ${nm}`, `a block at ${[p.x, p.y, p.z].map(Math.floor)}`, t);
      }
    }
    for (const cr of [cast.creeper1, cast.creeper2]) {
      if (!cr.visible) continue;
      const hp = cr.position.clone().add(new T.Vector3(0, 1.35, 0));
      if (solid(hp.x, hp.y, hp.z, t)) note(`${cr.name}'s head`, `a block at ${[hp.x, hp.y, hp.z].map(Math.floor)}`, t);
    }
    await new Promise(r => setTimeout(r, 0));
  }
  return found;
};
