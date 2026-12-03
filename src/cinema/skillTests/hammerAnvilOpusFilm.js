// The Hammer and Anvil (冲阵), the army-rush-battle skill test, built by Opus from film/guides/tests/ARMY_RUSH_BATTLE/
// ANNOTATED_STORY.md alone (the old film's files were not read). One battle played forward once (hammerAnvilOpusPlan.js,
// the plan's own draft), drawn by instanced copies of polished figures (hammerAnvilOpusCrowds.js); every close shot a set
// piece of full figures on the closed skills' calls (hammerAnvilOpusActs12.js, hammerAnvilOpusActs34.js); the snowfield
// built from the plan's words (hammerAnvilOpusField.js); the light `natural` with the scene's own low winter sun at bearing
// 168, 22 degrees up (section 2.2, D1); faces of FACIAL_ACTING.md from one faceScript; the figures compacted for Theater
// Mode. ?draw=off as every film.
import * as T from 'three';
import { HAMMER_ANVIL_OPUS_STORY as story, CUT, T as TT, END_OF, FPS } from './hammerAnvilOpusStory.js';
import { makeBattle, PT } from './hammerAnvilOpusPlan.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook } from '../claudeStage.js';
import { createDirector } from '../claudeDirector.js';
import { watchLayers } from '../../outfitLayers.js';
import { compactCast, compactPilot } from '../cineCompact.js';
import { createLookRig } from '../cineLook.js';
import { faceScript } from '../cineFaceAct.js';
import { createEpicSound } from '../epicSound.js';
import { wavBase64 } from '../claudeSound.js';
import * as A from '../cineActing.js';
import * as AB from '../cineArmyBattle.js';
import { buildCast, buildTemplates } from './hammerAnvilOpusCast.js';
import { createCrowds, createArrows } from './hammerAnvilOpusCrowds.js';
import { keepOut, buildField, mergeLand, mergeMountains, farKeep, createSnowfall, createTrodden } from './hammerAnvilOpusField.js';
import { createActs12 } from './hammerAnvilOpusActs12.js';
import { createActs34 } from './hammerAnvilOpusActs34.js';
import { hideSets } from './hammerAnvilOpusHide.js';

const GY = 3, F = 1 / FPS, D2R = Math.PI / 180, v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const log = (...a) => console.log('[hammer-anvil-opus]', ...a);
const t0 = performance.now();

// ------------------------------------------------------------------ the battle (section 2.3): the plan's draft, PT.wheel tuned so the first blade from a saddle falls 16 frames into S41
const stage = await createStage({ seed: 5121, chunks: 6, cine: true });
const { scene } = stage; stage.groundAt = () => GY;   // (the director reads it when it is made)
PT.wheel = 39.95;
const passes = [
  { a: 'qiChamp:0', b: 'rdChamp:0', t: PT.joust, falls: 'b', kind: 'back' },        // S15: the champions
  { a: 'qiCav1:1', b: 'rdCav:2', t: 23.20, falls: 'b', kind: 'side' },               // S19: a raider cut down
  { a: 'rdCav:10', b: 'qiCav1:2', t: 23.567, falls: 'b', kind: 'side' },             // S19: a Qi rider cut down
  { a: 'qiChase:1', b: 'rdCav:8', t: 26.267, falls: 'b', kind: 'side' },             // S22: the rider shot from his saddle
];
const B = makeBattle({ passes });
B.startle({ events: [], boards: () => true, downs: true, arrows: true, seed: 3 });
log(`battle: ${B.N} men, ${B.blows.length} blows, ${B.downs.length} down, ${B.arrows.length} arrows, ${(performance.now() - t0).toFixed(0)} ms`);

// ------------------------------------------------------------------ the cast, the copies, the arrows
const { F: P, H } = await buildCast();
const TPL = await buildTemplates();
const crowds = createCrowds(scene, TPL, { B, GY });
const arrows = createArrows(scene);
const cast = Object.values(P), horses = Object.values(H);
for (const h of horses) { h.visible = false; scene.add(h); }
for (const tpl of [...TPL.qiFoot, ...TPL.qiArch, ...TPL.qiRider, ...TPL.rdFoot, ...TPL.rdRider]) tpl.visible = false;
log(`cast: ${cast.length} figures, ${horses.length} horses, ${(performance.now() - t0).toFixed(0)} ms`);
const D = await createDirector({ story, stage, cast, audioDir: null });
const dust = A.createDustInstanced(scene, { color: 0xdde3ec, max: 900, life: .8, size: 1.2 }), clods = A.createDustInstanced(scene, { color: 0x6a6258, max: 300, life: .6, size: .7 });

const ctx = { GY, B, D, F: P, H, T: TT, E: END_OF, scene, beats: [], impacts: [], events: [], gone: [], now: 0,
  setNow: t => { ctx.now = t; }, pose: (fig, w, t, q) => D.act(fig, w, t ?? ctx.now, q), beat: (t, who, emotion, o = {}) => ctx.beats.push({ t, who, emotion, ...o }) };
const A12 = createActs12(ctx); ctx.acts12 = A12;
const A34 = createActs34(ctx);
const pieces = { ...A12.pieces, ...A34.pieces };
for (const s of CUT) if (!pieces[s.id]) throw new Error(`hammerAnvilOpusFilm: no set piece for ${s.id}`);
log(`set pieces: ${Object.keys(pieces).length}, ${(performance.now() - t0).toFixed(0)} ms`);

// ------------------------------------------------------------------ the clocks (section 2.8): hit-stops of 3 frames caught up; the slow motion of the cut that decides (S38), given back on the cut into S39
const STOPS = ctx.impacts.filter(i => i.stop === true).map(i => ({ t: i.t, d: 3 * F })).sort((a, b) => a.t - b.t), CATCH = .12;
const HSTOP = t => { for (const { t: c, d } of STOPS) { if (t < c) return t; if (t < c + d - 1e-6) return c; if (t < c + d + CATCH) return c + (t - c - d) * (d + CATCH) / CATCH; } return t; };
const SLOW = t => (t < TT.f3c || t >= TT.turner ? t : TT.f3c + Math.min(t - TT.f3c, 15 * F) / 5 + Math.max(0, t - TT.f3c - 15 * F));
const WARP = t => HSTOP(SLOW(t));

// ------------------------------------------------------------------ who of the copies each shot leaves out: its own stand-ins, the dead stand-ins, and (a close shot) the copies in the lens's cone before the band
const GONE = new Map(); for (const [id, from, to = Infinity] of [...ctx.gone,
  ['rdChamp:0', TT.champOut, END_OF.champFall], ['qiChamp:0', TT.champOut, END_OF.champFall]]) GONE.set(id, [from, to]);
// (a stand-in the battle also puts down at his frame lies as its copy afterwards; one it does not stays hidden)
for (const id of ['rdInf3:0', 'rdCav:8', 'rdInf3:62']) { const g = GONE.get(id); if (g && B.downs.some(d => d.id === id)) g[1] = id === 'rdInf3:0' ? END_OF.peek : id === 'rdCav:8' ? END_OF.chaseDown : END_OF.saddleCut; }
const goneAt = (id, s) => { const g = GONE.get(id); return !!g && s >= g[0] && s < g[1]; };
const { HIDE, report: HIDE_REPORT } = hideSets({ CUT, END_OF, pieces, B, WARP, cast, horses, fps: FPS });
log('copies left out by shot: ' + Object.entries(HIDE_REPORT).map(([k, r]) => k + ' ' + r.all).join(', '));

// ------------------------------------------------------------------ the field, built after every lens is known (keepOut)
const lenses = []; for (const sh of CUT) { const pc = pieces[sh.id]; for (const t of [sh.at, (sh.at + END_OF[sh.id]) / 2, END_OF[sh.id] - F]) { try { const c = pc.cam(t); if (c.pos.y < GY + 6) lenses.push([c.pos.x, c.pos.z]); } catch { /* a lens that needs its frame posed */ } } }
const clear = keepOut(B, { lenses });
buildField(stage, { GY, clear });
const LAND = mergeLand(stage, meshWorld(stage, { surfaces: { pbr: true } }).chunkMeshes);
const sky = addSkyAndHorizon(stage, [[0, -200, 0, 1, 18, 0x8794aa, 2], [210, 0, 1, 0, 16, 0x8a96ac, 4], [-210, 0, 1, 0, 16, 0x8592a8, 6], [0, 220, 0, -1, 18, 0x8e9aae, 8]]);
Object.assign(stage, sky, { groundAt: () => GY }); mergeMountains(sky); farKeep(scene);
stage.groundPlane.material.color.set(0xdfe4ec);
const SUN = { dir: [.19, .38, .90], color: '#ffd0a8', intensity: 2.7 };
const BASE = { sun: SUN.dir, sunColor: 0xffd0a8, sunI: 2.7, hemiSky: 0xbcd0ee, hemiGround: 0x9aa2b0, hemiI: 1.25, top: 0x5a86c8, horizon: 0xe6dcd8, glow: 0xffd8b0, fog: 0xdfe4ec, exposure: .9, hills: 0x8794aa, focus: [0, 3, 20] };
applyLook(stage, BASE, { fogNear: 90, fogFar: 420 });
const rig = createLookRig(stage, { default: 'natural' });
const snow = createSnowfall(scene), trodden = createTrodden(scene, B, GY);
for (const e of [...ctx.events, ...B.events.filter(e => e.kind === 'land' || e.kind === 'fall').map(e => ({ t: e.t, kind: e.kind, at: [e.at[0], GY, e.at[1]], dir: [0, 0], strength: e.strength, n: e.kind === 'land' ? 10 : 5, low: .3, size: .5 }))]) { dust.burst(e, Math.min(e.n ?? 8, 7)); if ((e.strength ?? 1) > .5) clods.burst({ ...e, size: .2, n: 3 }, 3); }
log(`field: ${LAND} land meshes; ${(performance.now() - t0).toFixed(0)} ms`);

// ------------------------------------------------------------------ faces (section 2.10, 5.3): one script for the film
const names = Object.fromEntries(cast.map(f => [f.name, f]));
const script = faceScript({ cast: names, lines: [], duration: story.duration, cuts: CUT.map(s => s.at), opening: { HALDOR: 'calm', CHIEF: 'contempt' }, beats: ctx.beats.filter(b => names[b.who]) });
function faces(t) { for (const a of cast) if (a.visible) a.updateMatrixWorld(true); script.apply(t, undefined, { headShare: .5 }); }
function settle() { for (const a of cast) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a); } }

// ------------------------------------------------------------------ the arrows a shot shows: the battle's (in the sky where a shot shows the sky; in the snow and in men always), and a landing shot's own
function arrowList(s, pc) {
  const out = [], near = pc.near?.at && pc.land ? pc.near : null, skip = new Set(pc.skip ?? []);
  for (const a of B.arrows) {
    if (s < a.t0) continue;
    if (near && Math.hypot(a.to[0] - near.at[0], a.to[2] - near.at[1]) < near.r) continue;
    const e = AB.arrowAt(a, s, { battle: B, ground: GY }); if (!e) continue;
    if (e.flying) { if (!pc.sky || skip.has(a.by)) continue; const sp = Math.hypot((a.to[0] - a.from[0]) / a.T, (a.to[2] - a.from[2]) / a.T); out.push({ tip: e.p, d: e.d, streak: Math.max(sp, 15) / 30, w: pc.big || pc.skyWide ? 4 : 2.2 }); continue; }
    if (e.who && (HIDE_NOW.has(e.who) || goneAt(e.who, s))) continue;
    out.push({ tip: e.p, d: e.d, streak: 0 });
  }
  if (pc.land) out.push(...pc.land(s));
  return out;
}
let HIDE_NOW = new Set();

// ------------------------------------------------------------------ the shots: the pieces' lenses under `natural` (the scene's own low sun; a close shot exposes its faces)
const LOOK = (pc, id) => ({ name: 'natural', time: 'dusk', sun: SUN, subject: pc.subject?.length ? pc.subject : (t => pc.cam(t).look), ...(pc.big ? {} : { side: 'face' }), ...(pc.expose ? { expose: true } : {}) });
const shots = rig.shots(CUT.map(s => { const pc = pieces[s.id]; return { at: s.at, scene: s.id, name: s.name, cam: pc.cam, look: LOOK(pc, s.id), ...(pc.smear ? { smear: pc.smear } : {}) }; }));
const directors = Object.fromEntries(CUT.map(sh => [sh.id, t => {
  const pc = pieces[sh.id], s = WARP(t); ctx.now = t; HIDE_NOW = HIDE[sh.id];
  pc.pose(s, t);
  let c = null; try { c = pc.cam(t); } catch { c = null; }
  crowds.draw(s, { hide: (id, ss) => HIDE_NOW.has(id) || goneAt(id, ss), mod: pc.crowd?.mod });
  arrows.show(arrowList(s, pc));
  if (c) snow.update(c.pos, t, { count: pc.big ? 600 : 1400 });
  trodden.update(s); dust.update(s); clods.update(s);
  faces(t); settle();
}]));
function reset() { for (const h of horses) h.visible = false; }

// ------------------------------------------------------------------ sound (section 2.11): wind, hooves, the volleys, steel, bodies; no music, nothing through the slow motion but air
async function soundtrack() {
  const SR = 48000, ctxA = new OfflineAudioContext(2, Math.ceil(SR * story.duration), SR), E = createEpicSound(ctxA, { seed: 91 });
  E.wind(0, story.duration, { gain: .06 });
  E.gallop(TT.champOut, TT.archersOrder, { rate: 2.5, gain: .3, riders: 8 }); E.gallop(TT.wheel, TT.haldorEnd, { rate: 2.5, gain: .3, riders: 12 });
  for (const a of B.arrows) { if (a.t0 < story.duration) E.bowRelease(a.t0, { gain: .05 }); if (a.hitAt < story.duration) E.arrowHit(a.hitAt, a.into === 'body' ? 'armor' : 'earth', { gain: .12 }); }
  E.steps(TT.stepOff, TT.volleySky, { rate: 9, gain: .14 }); E.steps(TT.footCharge, TT.f3c, { rate: 11, gain: .18 });
  for (const i of ctx.impacts) { E.swish(i.t - .08, { gain: .2, len: .14 }); E.arrowHit(i.t, 'armor', { gain: .5 }); E.warDrum(i.t, { gain: .32, pitch: .7 }); }
  for (const d of B.downs) if (d.t < story.duration) E.bodyFall(d.t + .35, { gain: .12 });
  E.grunt(4.37, { gain: .2, pitch: .9, vowel: 'a', len: .6 }); E.grunt(6.40, { gain: .2, pitch: .7, vowel: 'o', len: .5 }); E.roar(4.6, 2.5, { gain: .12 }); E.roar(TT.footCharge, 3, { gain: .16 });
  const buffer = await ctxA.startRendering(); return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

// Theater Mode: every full figure and horse drawn in a few calls (cineCompact.js); the copies are instanced already
const compacted = compactCast([...cast, ...horses], { rig, skipHidden: true });
log(`ready to mount: ${(performance.now() - t0).toFixed(0)} ms`);
await D.mount({ shots, directors, reset, light: () => {}, grade: () => 'none', soundtrack, wavBase64, watch: [] });

// ------------------------------------------------------------------ for whoever reads the film after me
window.pilot.cast = cast; window.pilot.THREE = T; window.pilot.fps = FPS;
window.pilot.compact = Object.assign(compactPilot(), { cast: compacted });
window.pilot.debug = { stage, cast, horses, rig, crowds, B, pieces, ctx, WARP, HIDE };
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration }));
window.pilot.faceScript = script;
window.pilot.report = () => ({ cut: ctx.cut, clash: ctx.clash && { a: ctx.clash.bA.depth, b: ctx.clash.bB.depth, laneA: ctx.clash.bA.lane, leastA: ctx.clash.bA.least }, champ: ctx.champ && { land: ctx.champ.fall.land, spot: ctx.champ.spot }, chase: ctx.chase && { hit: ctx.chase.TH, release: ctx.chase.seq.list[0].release }, stops: STOPS });
window.pilot.frameCost = t => { const info = stage.renderer.info, auto = info.autoReset; info.autoReset = false; info.reset(); window.pilot.renderFrame(t); const r = { t, calls: info.render.calls, triangles: info.render.triangles, figures: cast.filter(a => a.visible).length }; info.autoReset = auto; return r; };
log(`mounted: ${(performance.now() - t0).toFixed(0)} ms`);
