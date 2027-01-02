// Steve vs Zombie Villager — SPEAR_FIGHT opus skill test adapted faithfully to an authentic Minecraft Plains village.
// Reuses spearFightOpusMoves.js, spearFightOpusEvents.js, spearFightOpusSound.js, cineSpearFightOpus.js, and
// cineSpearFightOpusKit.js unchanged (Shots 0..18, 0..35.0 s), with:
//   - W (sword fighter, was Tao)  -> vanilla Minecraft Steve (iron_sword)
//   - P (spear fighter, was Yue)  -> vanilla Minecraft Zombie Villager (iron_spear + both cut halves)
//   - Set                         -> open sunlit Minecraft Plains village + blacksmith tavern porch (spearVillageSet.js)
//   - Ending (Shots 19..21, 35.0..41.2 s) -> both fighters square off, breathing heavily with determined faces,
//     wanting Round 2!
// Supports 16:9 (?export, 1280x720) and native 9:16 vertical (?export&vertical, 1080x1920), zero debug chrome/labels.
import * as T from 'three';
import { SPEAR_FIGHT_OPUS_STORY } from '../skillTests/spearFightOpusStory.js';
import { shots as takesOn, FPS, TABLE, YUE, TAO, T0 } from '../skillTests/spearFightOpusMoves.js';
import { readFight } from '../skillTests/spearFightOpusEvents.js';
import { GY, buildVillageBlocks, buildVillageProps, roundTable } from './spearVillageSet.js';
import { poseBody, readState, PARTS, SPEAR_LEN } from '../cineSpearFightOpus.js';
import { splitSpear, edgeRoll, strands, trace } from '../cineSpearFightOpusKit.js';
import { FRAME, createStage, meshWorld, addSkyAndHorizon, applyLook } from '../claudeStage.js';
import { createDirector } from '../claudeDirector.js';
import { createVanillaSteve, createVanillaZombieVillager } from './originalMobs.js';
import { createMinecraftSword } from '../minecraftWeapons.js';
import { createLookRig, createLookProbe } from '../cineLook.js';
import { createBake } from '../cineBake.js';
import { mixSound } from '../skillTests/spearFightOpusSound.js';
import { wavBase64 } from '../claudeSound.js';
import { impactCam } from '../cineCamera.js';
import { createDustInstanced } from '../cineActing.js';
import { createSparks } from '../cineSwordDuel.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;

const QUERY = new URLSearchParams(location.search);
const VERTICAL = QUERY.has('vertical');
if (QUERY.has('export')) {
  if (VERTICAL) Object.assign(FRAME, { width: 1080, height: 1920, supersample: 1 });
  else { const width = Number(QUERY.get('size')) || 1280; Object.assign(FRAME, { width, height: Math.round(width * 9 / 16), supersample: 1 }); }
}

const FIGHT_END = 35.0;
const DURATION = 41.2;

const story = {
  ...SPEAR_FIGHT_OPUS_STORY,
  id: 'spear-steve-zv',
  title: 'STEVE vs ZOMBIE VILLAGER',
  englishTitle: '',
  tagline: '',
  brand: '',
  chrome: false,
  noTitle: true,
  noEndCard: true,
  labels: [],
  lines: [],
  duration: DURATION,
  fps: FPS,
  fadeIn: 0,
  fadeOut: 0,
};

const TAKES = takesOn(GY);
const takeAt = t => TAKES.find(s => t < s.to) ?? TAKES[TAKES.length - 1];
const FIGHT = readFight();

// ------------------------------------------------------------------ the authentic Minecraft Plains village
const stage = await createStage({ seed: 4127, chunks: 3, cine: true });
if (VERTICAL) { stage.camera.aspect = 9 / 16; stage.camera.updateProjectionMatrix(); }
const { scene } = stage, groundAt = () => GY;
buildVillageBlocks(stage);
meshWorld(stage, { surfaces: { pbr: true } });
Object.assign(stage, addSkyAndHorizon(stage, []), { groundAt });
stage.clouds.visible = true; // authentic blocky Minecraft clouds over the open village!
await buildVillageProps(stage, TAKES.find(s => s.n === 1).take.stands);
const table = roundTable(stage);

// Bright sunlit Minecraft village afternoon (calibrated so white eye pixels never clip into bloom)
const BASE = {
  sun: [0.62, 0.72, 0.45], sunColor: 0xfff3dd, sunI: 2.0,
  hemiSky: 0xd0e4f7, hemiGround: 0x9c8e6e, hemiI: 2.35,
  top: 0x4b8fe2, horizon: 0xc2def4, glow: 0xfef4d8, fog: 0xbdd6eb,
  exposure: 1.0, hills: 0x7ba16c, focus: [1.5, GY, 1],
};
const HALL = {
  ...BASE, sunI: 2.2, hemiSky: 0xe6dfd2, hemiGround: 0xb29872, hemiI: 3.1, exposure: 1.18, focus: [-11, GY, 0.5],
};
Object.assign(stage.sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18 });
stage.sun.shadow.camera.updateProjectionMatrix();
applyLook(stage, BASE);
const rig = createLookRig(stage, { default: 'natural' });

// ------------------------------------------------------------------ cast: Steve & Zombie Villager (vanilla textures only)
const [zv, steve] = await Promise.all([
  createVanillaZombieVillager({ name: 'zombie_villager', scale: YUE.tall, wide: YUE.wide, type: 'plains' }),
  createVanillaSteve({ name: 'steve', scale: TAO.tall, wide: TAO.wide }),
]);
function slimJoints(fig) { for (const k of ['foreL', 'foreR', 'shinL', 'shinR']) fig[k].scale.set(0.96, 1, 0.96); }
const cast = [zv, steve];
for (const f of cast) {
  slimJoints(f);
  f.userData.hero = true;
  scene.add(f);
}

// ------------------------------------------------------------------ weapons: game's iron spear (with tassel) & iron sword
const [butt, middle, head] = await splitSpear({ item: 'iron_spear', cuts: PARTS });
const pieces = { butt, mid: middle, head };
const sword = await createMinecraftSword(null, 'iron_sword', { length: 1.02, depth: 0.05, metalness: 0.28, roughness: 0.58 });
sword.name = 'the sword';
sword.userData.heldBy = { fig: steve, hand: 'R' };
for (const o of [butt, middle, head, sword]) scene.add(o);

// ------------------------------------------------------------------ red tassel physics on the spear
const physics = createBake({ duration: story.duration, rate: 120, substeps: 3 });
const TASSEL = { at: SPEAR_LEN - 0.47, len: 0.36 }, REDS = [0xd0121e, 0xb40e18, 0xe22430, 0xa00c14];
const tassel = Array.from({ length: 30 }, (_, i) => {
  const a = i / 30 * Math.PI * 2, r = 0.026, k = i % 4;
  return {
    object: head, root: [Math.cos(a) * r, TASSEL.at - 0.02 * k, Math.sin(a) * r],
    dir: [Math.cos(a) * 0.3, -1, Math.sin(a) * 0.3], count: 6, length: TASSEL.len * (0.82 + 0.1 * k),
    width: 0.021, color: REDS[k], drag: 1.2 + 0.5 * k, jump: 0.45, iterations: 5, radius: 0.012,
    colliders: [{ object: head, center: [0, TASSEL.at - 0.25, 0], half: [0.026, 0.3, 0.026] }],
    ground: groundAt,
  };
});
strands(physics, scene, tassel, { name: 'the spear tassel' });

// ------------------------------------------------------------------ breakable village round table + chips + sparks + dust
const SPLINTER = [0x4a2f18, 0x5a3a20, 0x3a2412, 0x6a4626], BREAK = TABLE.breaks, lift = p => [p[0], p[1] + GY, p[2]];
const broken = physics.debris({
  ground: groundAt, restitution: 0.22, friction: 0.62,
  events: table.pieces.map((p, i) => {
    const side = Math.sign(p.local.z) || 1, out = Math.abs(p.local.z) / TABLE.r;
    const c = Math.cos(table.turn), s = Math.sin(table.turn);
    const across = [side * s, side * c], along = [Math.sign(p.local.x) * c, -Math.sign(p.local.x) * s];
    const dir = [across[0] * (0.5 + out) + along[0] * 0.45, 0.3 + 0.5 * out, across[1] * (0.5 + out) + along[1] * 0.45];
    return { t: BREAK, at: p.home.toArray(), count: 1, speed: [1.1 + 0.9 * out, 1.5 + 1.1 * out], dir, spread: 0.02, up: 0.2 + 0.9 * out, size: [1, 1], shape: p.size, orient: () => p.turn.clone(), spin: [1.5, 5], colors: [0x5a3a20], life: 1e4, seed: 300 + i };
  }),
});
{
  const hidden = new T.Group(); hidden.name = 'the table, broken'; broken.mesh = hidden;
  const o = { position: V(), quaternion: new T.Quaternion(), scale: 0 };
  broken.apply = f => {
    for (const [k, p] of table.pieces.entries()) {
      broken.pieceAt(f, k, o);
      if (o.scale > 0.01) { p.mesh.position.copy(o.position); p.mesh.quaternion.copy(o.quaternion); }
      else { p.mesh.position.copy(p.home); p.mesh.quaternion.copy(p.turn); }
    }
  };
}
const TOP = V(TABLE.at[0], GY + TABLE.top, TABLE.at[2]);
physics.debris({
  ground: groundAt, restitution: 0.3,
  events: [
    { t: BREAK, at: TOP.toArray(), count: 46, speed: [1.5, 5.2], dir: [0, 1, 0], spread: 0.95, up: 1.1, size: [0.8, 1.5], shape: [0.035, 0.03, 0.13], colors: SPLINTER, life: 1e4, seed: 71 },
    ...FIGHT.contacts.filter(c => !c.onHead).map((c, i) => ({ t: c.t, at: lift(c.at), count: 3 + Math.min(6, Math.round(c.speed / 6)), speed: [1, 3.4], dir: [0, 1, 0], spread: 0.9, up: 0.4, size: [0.5, 1.1], shape: [0.02, 0.02, 0.05], colors: [0x8a6238, 0xa87a4a, 0x6a4826], life: 0.55, seed: 400 + i })),
    ...FIGHT.cuts.map((t, i) => { const st = takeAt(t).take.state(t); return { t, at: st.W.mid.toArray(), count: 12, speed: [1.4, 3.8], dir: [0, 1, 0], spread: 0.95, up: 0.5, size: [0.5, 1], shape: [0.016, 0.016, 0.05], colors: [0x8a6238, 0xa87a4a, 0x6a4826], life: 0.9, seed: 500 + i }; }),
  ],
});

const dust = createDustInstanced(scene, { color: 0x8e836e, size: 1.25, max: 300, opacity: 0.28 });
for (const s of FIGHT.steps) {
  const hard = Math.min(1, s.high * 1.1);
  if (s.high > 0.3 || s.far > 0.55) dust.burst({ t: s.t, at: lift(s.at), dir: [0, 0], strength: 0.25 + 0.5 * hard, low: 0.16, size: 0.8 }, s.high > 0.3 ? 9 : 4);
}
for (const m of FIGHT.marks) {
  if (['break', 'fall', 'knee'].includes(m.what)) {
    const st = takeAt(m.t).take.state(m.t);
    const p = m.what === 'break' ? V(TOP.x, GY, TOP.z) : V(st.W.F.pelvis.x, GY, st.W.F.pelvis.z);
    dust.burst({ t: m.t, at: p.toArray(), dir: [0, 0], strength: m.what === 'break' ? 1.15 : 0.6 * m.hard, ...(m.what === 'break' ? {} : { low: 0.25 }) }, m.what === 'break' ? 34 : 10);
  }
}
// Extra settling dust puffs around their feet as they square off at 35.2 s
dust.burst({ t: 35.1, at: [2.80, GY + 0.05, -1.10], dir: [0, 1], strength: 0.35, low: 0.2, size: 0.9 }, 10);
dust.burst({ t: 35.1, at: [3.35, GY + 0.05, 3.22], dir: [0, -1], strength: 0.35, low: 0.2, size: 0.9 }, 10);

const sparks = createSparks(scene, {
  blows: FIGHT.contacts.filter(c => (c.onHead || c.speed > 25) && !(c.t > 25.3 && c.t < 27.6)).map(c => ({ kind: 'cut', on: 'blade', weight: c.onHead ? 3 : 2, at: c.t, dir: [0, 0.4, 0], point: lift(c.at) })),
  sceneAt: () => {}, F: 1 / 30,
});
for (const b of sparks.bursts) { b.size *= 0.38; b.P = b.P.filter((_, i) => i % 2 === 0); }

const steelOf = t => { const s = takeAt(Math.min(t, FIGHT_END - 1e-3)), st = s.take.state(Math.min(t, FIGHT_END - 1e-3)); return { s, st }; };
const traces = [
  trace(scene, { color: 0xeaf0f6, opacity: 0.34, name: 'the trace of the sword', edge: t => { if (t >= FIGHT_END) return [V(), V()]; const { st } = steelOf(t); return [st.W.hS.clone().addScaledVector(st.W.blade, 0.3), st.W.point.clone()]; } }),
  trace(scene, { color: 0xe2dbd0, opacity: 0.30, name: 'the trace of the spear', edge: t => { if (t >= FIGHT_END) return [V(), V()]; const { st } = steelOf(t), p = st.parts.head; return [p.at.clone().addScaledVector(p.way, SPEAR_LEN - 0.5), p.at.clone().addScaledVector(p.way, SPEAR_LEN)]; } }),
];

const D = await createDirector({ story, stage, cast, audioDir: null });

// ------------------------------------------------------------------ ending standoff pose (35.0..41.2 s)
// Steve stands at (2.80, GY, -1.10) facing +z (towards ZV); Zombie Villager stands at (3.35, GY, 3.22) facing -z (towards Steve).
// Holding battle-ready guards — Steve with iron sword angled across his chest, ZV with both cut spear halves crossed/ready!
const STANDOFF_STEVE = { x: 2.80, z: -1.10 };
const STANDOFF_ZV    = { x: 3.35, z: 3.22 };
const qAlign = new T.Quaternion(), qUp = V(0, 1, 0), tmpV = V(), tmpW = V();
const _roll = new T.Quaternion(), H = 1 / 100, clampT = (s, t) => Math.max(s.from, Math.min(s.to - 1e-4, t));
let baking = true;

function lay(obj, part_, q) { obj.visible = true; obj.position.copy(part_.at); obj.quaternion.copy(q); obj.updateMatrixWorld(true); }

function setWeaponAlong(obj, handObj, localGrip, worldDir) {
  handObj.localToWorld(tmpV.copy(localGrip));
  const dir = tmpW.copy(worldDir).normalize();
  qAlign.setFromUnitVectors(qUp, dir);
  obj.visible = true;
  obj.position.copy(tmpV);
  obj.quaternion.copy(qAlign);
  obj.updateMatrixWorld(true);
}

function poseStandoff(t) {
  const dt = t - FIGHT_END;
  const breath = Math.sin(dt * Math.PI * 1.15); // slow heavy post-fight breathing
  const settle = smooth(dt / 0.5);
  const leanIn = smooth((dt - 3.6) / 2.2); // subtle forward commitment on the final wide shot ("wanting more")

  for (const a of cast) { a.visible = true; a.updateMatrixWorld(true); }

  // Steve (W) — facing Zombie Villager (yaw around PI); positive X rotation swings limbs FORWARD toward -z local!
  const steveYaw = Math.atan2(STANDOFF_ZV.x - STANDOFF_STEVE.x, STANDOFF_ZV.z - STANDOFF_STEVE.z) + Math.PI;
  steve.rotation.set(0, steveYaw, 0);
  steve.position.set(STANDOFF_STEVE.x, GY - 0.03 * (1 + leanIn * 0.5), STANDOFF_STEVE.z + 0.14 * leanIn);
  steve.torso.rotation.set(-0.08 - 0.025 * breath - 0.04 * leanIn, -0.22, 0);
  steve.chest.rotation.set(-0.04 - 0.02 * breath, 0.08, 0);
  steve.head.rotation.set(0.05 + 0.015 * breath, 0.14, 0); // gaze locked sharp across the square!
  steve.legL.rotation.set(0.24 + 0.04 * leanIn, 0.12, -0.05);
  steve.shinL.rotation.set(-0.22 - 0.04 * leanIn, 0, 0);
  steve.legR.rotation.set(-0.20 - 0.04 * leanIn, -0.14, 0.05);
  steve.shinR.rotation.set(-0.14, 0, 0);
  // Right hand holds the iron sword boldly forward & upward diagonal; left hand holds the severed spear head forward/out!
  steve.armR.rotation.set(0.95 + 0.04 * breath + 0.08 * leanIn, -0.22, -0.22);
  steve.foreR.rotation.set(0.45 + 0.04 * breath, 0, 0);
  steve.armL.rotation.set(0.86 + 0.04 * breath + 0.06 * leanIn, 0.28, 0.26);
  steve.foreL.rotation.set(0.42, 0, 0);
  steve.props.setExpression(dt > 0.3 ? 'determined' : 'intense');
  steve.updateMatrixWorld(true);
  setWeaponAlong(sword, steve.handR, V(0, 0, 0), V(-0.24, 0.68, 0.69 + 0.05 * breath));
  // Severed spear head gripped in Steve's left hand (matching cineSpearFightOpus.js HELD_AT = 0.72)
  const headDir = V(0.32, 0.56, 0.76).normalize();
  steve.handL.localToWorld(tmpV.set(0, 0, 0));
  lay(head, { at: tmpV.clone().addScaledVector(headDir, -(SPEAR_LEN - 0.72)) }, qAlign.setFromUnitVectors(qUp, headDir).clone());

  // Zombie Villager (P) — facing Steve (yaw around 0), holding the two cut shaft halves forward eager to lunge!
  const zvYaw = Math.atan2(STANDOFF_STEVE.x - STANDOFF_ZV.x, STANDOFF_STEVE.z - STANDOFF_ZV.z) + Math.PI;
  const twitch = Math.sin(dt * 9.5) * 0.015 * smooth((dt - 1.5) / 1.0);
  zv.rotation.set(0, zvYaw, 0);
  zv.position.set(STANDOFF_ZV.x, GY - 0.05 - 0.03 * leanIn, STANDOFF_ZV.z - 0.18 * leanIn);
  zv.torso.rotation.set(-0.14 - 0.035 * breath - 0.05 * leanIn, 0.18, 0);
  zv.chest.rotation.set(-0.06 - 0.025 * breath, -0.06, 0);
  zv.head.rotation.set(0.10 + 0.02 * breath + twitch, -0.10 + twitch * 1.4, 0.05 * settle);
  zv.legL.rotation.set(0.30 + 0.04 * leanIn, 0.12, -0.06);
  zv.shinL.rotation.set(-0.30 - 0.04 * leanIn, 0, 0);
  zv.legR.rotation.set(-0.22 - 0.04 * leanIn, -0.16, 0.06);
  zv.shinR.rotation.set(-0.18, 0, 0);
  zv.armL.rotation.set(1.06 + 0.05 * breath + 0.08 * leanIn, 0.28, 0.28);
  zv.foreL.rotation.set(0.42, 0, 0);
  zv.armR.rotation.set(0.92 + 0.04 * breath + 0.10 * leanIn, -0.32, -0.26);
  zv.foreR.rotation.set(0.48, 0, 0);
  zv.props.setExpression(dt > 0.3 ? 'determined' : 'intense');
  if (zv.props.eyeMat) zv.props.eyeMat.emissiveIntensity = 1.35 + 0.45 * smooth(dt / 1.6);
  zv.updateMatrixWorld(true);

  // Place middle shaft in Zombie Villager's LEFT hand and butt piece in RIGHT hand (matching cineSpearFightOpus.js:391)
  const midDir = V(0.35, 0.68, -0.64).normalize();
  const buttDir = V(-0.42, 0.62, -0.66).normalize();
  zv.handL.localToWorld(tmpV.set(0, 0, 0));
  lay(middle, { at: tmpV.clone().addScaledVector(midDir, -(PARTS[0] + 0.1)) }, qAlign.setFromUnitVectors(qUp, midDir).clone());
  zv.handR.localToWorld(tmpV.set(0, 0, 0));
  lay(butt, { at: tmpV.clone().addScaledVector(buttDir, -0.1) }, qAlign.setFromUnitVectors(qUp, buttDir).clone());
  void settle;
}

function pose(t) {
  if (t >= FIGHT_END) {
    if (!baking) for (const r of traces) r.update(t, FIGHT_END);
    poseStandoff(t);
    if (!baking) sparks.update(t, stage.camera, t);
    return;
  }
  const s = takeAt(t), T_ = s.take, c = s.cam(t), eye = V(...c.pos);
  const moves = { W: [], H: [] };
  if (!baking) {
    for (const d of [-2, -1, 1, 2]) {
      const a = T_.state(clampT(s, t + (d - 0.5) * H));
      const w0 = a.W.point.clone().sub(a.W.hS), h0 = a.parts.head.way.clone();
      const b = T_.state(clampT(s, t + (d + 0.5) * H));
      moves.W.push(b.W.point.clone().sub(b.W.hS).sub(w0).multiplyScalar(1 / H));
      moves.H.push(b.parts.head.way.clone().sub(h0).multiplyScalar(0.6 / H));
    }
    for (const r of traces) r.update(t, s.from);
  }
  const st = T_.state(t);
  for (const a of cast) a.visible = true;
  poseBody(zv, st.P, { look: st.W.F.neck });
  poseBody(steve, st.W, { look: st.P.F.neck });
  // Fierce focus expressions during close action & table pin
  const intenseFight = t > 10.0;
  steve.props.setExpression(intenseFight ? 'determined' : 'neutral');
  zv.props.setExpression(intenseFight ? 'determined' : 'neutral');
  if (zv.props.eyeMat) zv.props.eyeMat.emissiveIntensity = intenseFight ? 1.0 : 0.78;
  for (const k of ['butt', 'mid', 'head']) {
    const p = st.parts[k];
    edgeRoll(p.way, k === 'head' ? moves.H : [], eye.clone().sub(p.at).addScaledVector(p.way, -1.6), _roll, { rest: 9 });
    lay(pieces[k], p, _roll);
  }
  edgeRoll(st.W.blade, moves.W, eye.clone().sub(st.W.mid), _roll);
  lay(sword, { at: st.W.hS }, _roll);
  if (baking) return;
  for (const a of cast) a.updateMatrixWorld(true);
  sparks.update(t, stage.camera, t);
}

const directors = { court: pose, hall: pose, standoff: pose };
function reset(t) { dust.update(t); }

// ------------------------------------------------------------------ shots 0..18 (exact opus test) + shots 19..21 (determined ending)
const HALL_SHOTS = new Set([9, 10, 11, 12, 13, 14, 15, 16, 17]);
const WHO = { zv: [zv], steve: [steve], both: [zv, steve] };
const ABOUT = {
  0: ['guard', 'steve'], 1: ['take spear', 'zv'], 2: ['first poke', 'steve'], 3: ['figure-eights', 'zv'], 4: ['above exchange', 'both'],
  5: ['fold level', 'steve'], 6: ['head-height swing', 'zv'], 7: ['lean parry', 'steve'], 8: ['leap lunge', 'both'],
  9: ['hall drive', 'both'], 10: ['pinned', 'both'], 11: ['roll out', 'steve'], 12: ['table break', 'both'],
  13: ['whirl', 'zv'], 14: ['staff blows', 'steve'], 15: ['shaft hold', 'steve'], 16: ['shaft cut', 'steve'], 17: ['halves', 'zv'], 18: ['halves drive', 'steve'],
};
const IMPACTS = [
  ...FIGHT.contacts.map(c => ({ t: c.t, at: lift(c.at), dir: [0, -1, 0], shake: Math.min(0.05, 0.006 + c.speed * 0.0011), punch: 0, roll: c.speed > 30 ? 0.006 : 0 })),
  ...FIGHT.marks.filter(m => ['kick', 'onTable', 'break', 'fall', 'cut'].includes(m.what)).map(m => ({ t: m.t, dir: [0, -1, 0], shake: { break: 0.16, kick: 0.07, onTable: 0.06, fall: 0.03, cut: 0.05 }[m.what], punch: m.what === 'break' ? 0.03 : 0, roll: m.what === 'break' ? 0.014 : 0.004, felt: true })),
].sort((a, b) => a.t - b.t);

const vertFov = fov => Math.min(82, 2 * Math.atan(Math.tan(fov * Math.PI / 360) * 2.45) * 180 / Math.PI);

const fightShots = TAKES.map(s => {
  const [name, who] = ABOUT[s.n];
  const cam = t => { const c = s.cam(t); return { pos: V(...c.pos), look: V(...c.look), fov: VERTICAL ? vertFov(c.fov) : c.fov, roll: c.roll ?? 0 }; };
  const sharp = s.n === 10 || s.n === 11 ? [steve] : WHO[who];
  return { at: s.from, scene: HALL_SHOTS.has(s.n) ? 'hall' : 'court', name: `${s.n} · ${name}`, cam: impactCam(cam, IMPACTS), look: { name: 'natural', subject: WHO[who] }, lens: { fstop: s.n === 4 ? 8 : 5.6, focusTargets: sharp } };
});

// Ending shots 19, 20, 21 — determined eyes, breathing heavy, ready for Round 2!
const endingShots = [
  {
    at: 35.0, scene: 'standoff', name: '19 · Steve determined',
    look: { name: 'natural', subject: [steve], size: 'close', expose: true },
    lens: { fstop: 2.8, focusTargets: [steve] },
    cam: t => {
      const k = smooth((t - 35.0) / 2.0);
      return {
        pos: V(lerp(4.25, 3.88, k), lerp(4.68, 4.66, k), lerp(1.55, 1.05, k)),
        look: V(2.82, 4.62, -1.02),
        fov: VERTICAL ? 52 : 34,
        roll: 0,
      };
    },
  },
  {
    at: 37.0, scene: 'standoff', name: '20 · Zombie Villager determined',
    look: { name: 'natural', subject: [zv], size: 'close', expose: true },
    lens: { fstop: 2.8, focusTargets: [zv] },
    cam: t => {
      const k = smooth((t - 37.0) / 2.0);
      return {
        pos: V(lerp(1.92, 2.28, k), lerp(4.60, 4.58, k), lerp(0.55, 1.08, k)),
        look: V(3.32, 4.54, 3.16),
        fov: VERTICAL ? 52 : 34,
        roll: 0,
      };
    },
  },
  {
    at: 39.0, scene: 'standoff', name: '21 · Determined face-off',
    look: { name: 'natural', subject: [steve, zv], size: 'wide' },
    lens: { fstop: 5.6, focusTargets: [steve, zv] },
    cam: t => {
      const k = smooth((t - 39.0) / 2.2);
      return {
        pos: V(VERTICAL ? lerp(-5.5, -5.0, k) : lerp(-3.9, -3.3, k), lerp(4.36, 4.30, k), 1.06),
        look: V(3.08, 4.22, 1.06),
        fov: VERTICAL ? 72 : lerp(40, 36, k),
        roll: 0,
      };
    },
  },
];

const shots = rig.shots([...fightShots, ...endingShots]);
const shotAt = t => shots[Math.max(0, shots.findLastIndex(s => t >= s.at - 1e-6))];
function light(name, t) {
  const shot = shotAt(t);
  if (shot?.look && rig.enabled && rig.keeps && !rig.keeps(shot, t)) return;
  rig.off?.();
  if (name === 'hall') applyLook(stage, HALL, { focus: [-11, GY, 0.5] });
  else applyLook(stage, BASE, { focus: [2.5, GY + 1, 1] });
}

// ------------------------------------------------------------------ soundtrack: exact fight mix + tense standoff tail (35..41.2 s)
async function soundtrack() {
  const fightRes = await mixSound({ fight: FIGHT, duration: DURATION, T0 });
  const buf = fightRes.buffer, SR = buf.sampleRate;
  // Layer a low tense standoff sustain + final taiko heartbeat + steel ring directly onto the tail (35.0..41.2 s)
  const SR2 = SR, tail = new OfflineAudioContext(2, Math.ceil(SR2 * DURATION), SR2);
  const src = tail.createBufferSource(); src.buffer = buf; src.connect(tail.destination); src.start(0);
  const makeTone = (t0, dur, f0, f1, gain, type = 'sawtooth') => {
    const o = tail.createOscillator(), fl = tail.createBiquadFilter(), g = tail.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.linearRampToValueAtTime(f1, t0 + dur);
    fl.type = 'lowpass'; fl.frequency.setValueAtTime(220, t0); fl.frequency.linearRampToValueAtTime(420, t0 + dur * 0.7);
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(gain, t0 + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(fl).connect(g).connect(tail.destination); o.start(t0); o.stop(t0 + dur + 0.05);
  };
  const boom = (t0, gain = 0.28, f0 = 92) => {
    const o = tail.createOscillator(), g = tail.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(34, t0 + 0.45);
    g.gain.setValueAtTime(gain, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.65);
    o.connect(g).connect(tail.destination); o.start(t0); o.stop(t0 + 0.7);
  };
  const steelRing = (t0, gain = 0.09) => {
    for (const [freq, dec] of [[1480, 0.9], [2290, 0.65], [3540, 0.45]]) {
      const o = tail.createOscillator(), g = tail.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(gain / 3, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dec);
      o.connect(g).connect(tail.destination); o.start(t0); o.stop(t0 + dec + 0.05);
    }
  };
  // Standoff score
  makeTone(35.0, 6.0, 73.42, 73.42, 0.06, 'sawtooth'); // D2 drone
  makeTone(35.2, 5.8, 110.0, 110.0, 0.04, 'sawtooth'); // A2 fifth
  makeTone(37.0, 4.0, 146.83, 155.56, 0.03, 'triangle'); // tense rise
  boom(35.02, 0.34, 98);
  steelRing(35.38, 0.14);
  boom(36.98, 0.30, 88);
  boom(38.98, 0.36, 94);
  boom(40.35, 0.42, 82);
  // Subtle zombie-villager determined low growl exhale at 37.3 s
  makeTone(37.25, 1.05, 118, 92, 0.075, 'sawtooth');
  return { buffer: await tail.startRendering(), report: { silent: false, sweeps: fightRes.report.sweeps } };
}

await D.mount({
  shots, directors, reset, light, grade: () => 'none',
  physics: Object.assign(physics, { run: (run => p => { baking = true; run(p); baking = false; })(physics.run) }),
  soundtrack, wavBase64, watch: [],
});

if (VERTICAL) {
  const vc = document.createElement('canvas'); vc.width = FRAME.width; vc.height = FRAME.height;
  const vctx = vc.getContext('2d', { alpha: false });
  window.pilot.capture = t => {
    window.pilot.renderFrame(t);
    vctx.drawImage(stage.renderer.domElement, 0, 0, vc.width, vc.height);
    const vg = vctx.createRadialGradient(vc.width / 2, vc.height / 2, vc.height * 0.25, vc.width / 2, vc.height / 2, vc.height * 0.68);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.22)');
    vctx.fillStyle = vg; vctx.fillRect(0, 0, vc.width, vc.height);
    return vc.toDataURL('image/jpeg', 0.96).split(',')[1];
  };
}

Object.assign(window.pilot, {
  cast, THREE: T, fps: FPS, crowd: () => [],
  debug: { stage, cast, rig, takes: TAKES, fight: FIGHT, table, pieces, sword, physics },
  shotList: () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration })),
  impacts: () => IMPACTS.map(i => ({ ...i })),
  lookProbe: createLookProbe({ stage, rig, cast, render: t => window.pilot.renderFrame(t) }),
});
