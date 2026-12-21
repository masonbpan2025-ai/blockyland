// The Alliance Rush (合纵冲阵), a test of the army-rush-battle skill held to the pillager-invasion rush battle
// (film/references/skill-tests/ARMY_RUSH_BATTLE/PILLAGER_RUSH_NOTES.md): Chu's host and its dragon against the alliance of
// Qi, Luvale and Jin's piglins, with their hoglins and Qi's horse. The plan is
// film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY-alliance-rush.md. One battle played forward once
// (allianceRushPlan.js), drawn by instanced copies of the episodes' own figures (allianceRushCrowds.js); every close shot a
// set piece of full figures on the closed skills' calls (allianceRushActsA/B/C.js); the dragon the game's, rigged
// (cineDragon.js, allianceRushDragon.js); the field in the game's blocks (allianceRushField.js); the light `natural` with
// the scene's own afternoon sun; faces of FACIAL_ACTING.md from one faceScript; the figures compacted for Theater Mode.
// The film is assembled as the hammer-and-anvil build assembles its own (hammerAnvilOpusFilm.js). ?draw=off as every film.
import * as T from 'three';
import { ALLIANCE_RUSH_STORY as story, CUT, T as TT, END_OF, FPS, S0, shotAt } from './allianceRushStory.js';
import { makeBattle, PT, GY, groundY } from './allianceRushPlan.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook } from '../claudeStage.js';
import { createDirector } from '../claudeDirector.js';
import { watchLayers } from '../../outfitLayers.js';
import { compactCast, compactPilot } from '../cineCompact.js';
import { createLookRig } from '../cineLook.js';
import { faceScript } from '../cineFaceAct.js';
import { createEpicSound } from '../epicSound.js';
import { createBake } from '../cineBake.js';
import { wavBase64 } from '../claudeSound.js';
import * as A from '../cineActing.js';
import * as AB from '../cineArmyBattle.js';
import { createFilmDragon, dragonReady, createBreath } from '../cineDragon.js';
import { buildCast, buildTemplates } from './allianceRushCast.js';
import { createCrowds, createArrows } from './allianceRushCrowds.js';
import { keepOut, buildField, mergeLand, mergeMountains } from './allianceRushField.js';
import { createDragonPlan, BREATH_TO, SIZE as DRAGON_SIZE, LANDS, T as DT } from './allianceRushDragon.js';
import { createWorld, createActsA } from './allianceRushActsA.js';
import { createActsB } from './allianceRushActsB.js';
import { createActsC } from './allianceRushActsC.js';
import { hideSets } from './hammerAnvilOpusHide.js';
import { settleFallen, lainPose } from './groundFallen.js';
import { createBackdropFights } from './allianceRushBackdrop.js';

const F = 1 / FPS, v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const log = (...a) => console.log('[alliance-rush]', ...a);
const QUERY = new URLSearchParams(location.search), t0 = performance.now();

// ------------------------------------------------------------------ the battle (ANNOTATED_STORY-alliance-rush.md section 2)
const stage = await createStage({ seed: 6127, chunks: 6, cine: true });
const { scene } = stage; stage.groundAt = x => groundY(x);   // (the director reads it when it is made: Chu's terrace, the arc off its bank, the field)
const B = makeBattle({});
// the copies beside an attack answer it (cineArmyBattle's startle): the breath along the alliance's line, the dragon's landing and its roar
{ const [b0, b1] = DT.breath, events = [];
  for (let k = 0; k <= 8; k++) { const s = b0 + (b1 - b0) * k / 8, g = BREATH_TO(s); events.push({ t: s, at: [g[0], g[2]], r: 5.5, kind: 'blast' }); }
  events.push({ t: DT.touch, at: LANDS, r: 13, kind: 'blast' }, { t: DT.rear + .3, at: LANDS, r: 15, kind: 'blast' });
  B.startle({ events, boards: m => !/^jin|^wingJin|^qiArch|^hog|^qiCav/.test(m.unit), downs: true, arrows: true, seed: 3 }); }
log(`battle: ${B.N} men, ${B.blows.length} blows, ${B.downs.length} down, ${(performance.now() - t0).toFixed(0)} ms`);

// ------------------------------------------------------------------ the cast, the copies, the beasts, the dragon
const { F: P, H, G } = await buildCast();
const TPL = await buildTemplates();
const W = {};
const crowds = createCrowds(scene, TPL, { B, drawOf: (id, s) => (W.drawOf ? W.drawOf(id, s) : .25) });
const arrows = createArrows(scene, { max: 80 });
// (round 02) the fighting round the fights the lens is on: the fight-scenes skill's baked pairs, played by instanced copies (allianceRushBackdrop.js)
const back = createBackdropFights(scene, TPL.puppets, { GY });
log(`background fights: ${back.slots.length} slots, ${Object.values(back.crowds).map(c => c.size).join('+')} copies, ${back.ms.toFixed(0)} ms${back.problems.length ? '; PROBLEMS: ' + back.problems.join(' | ') : ''}`);
const cast = Object.values(P), horses = Object.values(H), hogs = Object.values(G), beasts = [...horses, ...hogs];
for (const h of beasts) { h.visible = false; scene.add(h); }
for (const k of ['qiFoot', 'luFoot', 'jinFoot', 'chuFoot', 'qiArch', 'qiRider']) for (const tpl of TPL[k]) tpl.visible = false;
const dragon = createFilmDragon({ name: 'DRAGON', size: DRAGON_SIZE }); await dragonReady(); dragon.visible = false; scene.add(dragon);
const DP = createDragonPlan(), breath = createBreath(scene, { max: 420, scorch: 160, light: true, opacity: .55 });   // (round 02: a denser stream, read against the sky: the reference's breath is a bright dense beam. Its colours stay under 1, so it whitens nothing)
log(`cast: ${cast.length} figures, ${horses.length} horses, ${hogs.length} hoglins, ${(performance.now() - t0).toFixed(0)} ms`);
const D = await createDirector({ story, stage, cast, audioDir: null });
const dust = A.createDustInstanced(scene, { color: 0xb9a57c, max: 900, life: .85, size: 1.2 }), clods = A.createDustInstanced(scene, { color: 0x5a4a34, max: 300, life: .6, size: .7 });

// ------------------------------------------------------------------ the set pieces. A fighter of a pair stands in his pair's group (the sword-fight test's acts are solved at its origin and
// put on the field): whoever poses him by where he is on the field (a run, a fall) is given the pair's own frame, and the ground under him there.
// (2026-12-16, the scout's SUNK: a man down lies ON the ground, as the body-acting test lays him (lain, then lifted to the ground within 1 cm; arms that
// reach into it go to his sides first): 10-66 cm of heads, shins and forearms were in the field)
const poseRaw = (fig, w, t, q) => { const q1 = q?.lie ? lainPose(q) : q, r = D.act(fig, w, t ?? ctx.now, q1); settleFallen(fig, q1, q2 => D.act(fig, w, t ?? ctx.now, q2), { world: stage.world }); return r; };
const ctx = { GY, B, D, F: P, H, G, T: TT, E: END_OF, CUT, scene, dragon, DP, breath, BREATH_TO, beats: [], impacts: [], events: [], gone: [], drops: [], sparks: [], ticks: [], now: 0,
  rollCallSpread: 1.27,   // (2026-12-16, the scout's INTO: the roll call's rank 1.9 m apart, was 1.5: a board held out at the side 8-11 cm in the next man's fist; the lens's track as much longer)
  setNow: t => { ctx.now = t; }, poseRaw,
  pose: (fig, w, t, q = {}) => { const at = fig.userData.pairAt; if (!at) return poseRaw(fig, w, t, q);
    return poseRaw(fig, { ...w, x: w.x - at[0], z: w.z - at[1] }, t, { ...q, y: q.y ?? (groundY(w.x - .18) + groundY(w.x + .18)) / 2 }); },
  beat: (t, who, emotion, o = {}) => ctx.beats.push({ t, who, emotion, ...o }) };
Object.assign(W, createWorld(ctx));
const pieces = {};
for (const [name, make] of [['Acts I-II', () => createActsA(ctx, W)], ['Acts III-IV', () => createActsB(ctx, W)], ['Acts V-VI', () => createActsC(ctx, W)]]) {
  try { Object.assign(pieces, make().pieces); } catch (e) { console.error(`[alliance-rush] ${name}: ${e.stack ?? e}`); }
}
// (a shot whose piece could not be made is shown from above, so that the page still loads and says which)
for (const sh of CUT) if (!pieces[sh.id]) { console.error(`[alliance-rush] no set piece for ${sh.id}`); pieces[sh.id] = { pose: (s, t) => W.world(s, t), cam: () => ({ pos: v(-6, GY + 30, 74), look: v(0, GY, 46), fov: 44, roll: 0 }), big: true, subject: [] }; }
for (const [id, pc] of Object.entries(pieces)) { const pose = pc.pose; let said = false; pc.pose = (s, t) => { try { pose(s, t); } catch (e) { if (!said) { said = true; console.error(`[alliance-rush] ${id} at ${t.toFixed(2)}: ${e.stack ?? e}`); } } }; }
log(`set pieces: ${Object.keys(pieces).length}, ${(performance.now() - t0).toFixed(0)} ms`);

// ------------------------------------------------------------------ the clocks: each shot begins at its own second of the battle (allianceRushStory.js S0); hit-stops of 3 frames,
// caught up; in the slow-motion shot the battle's clock runs as slowly as the sword-fight kit's does
const STOPS = ctx.impacts.filter(i => i.stop === true).map(i => ({ t: i.t, d: 3 * F })).sort((a, b) => a.t - b.t), CATCH = .12;
const HSTOP = t => { for (const { t: c, d } of STOPS) { if (t < c) return t; if (t < c + d - 1e-6) return c; if (t < c + d + CATCH) return c + (t - c - d) * (d + CATCH) / CATCH; } return t; };
const PD = (ctx.pairs ?? []).find(p => p.k === 'down'), PO = (ctx.pairs ?? []).find(p => p.k === 'one');
const sOf = (sh, t) => { const th = Math.max(sh.at, HSTOP(t));
  if (sh.id === 'slow' && PD?.MV.warp) return S0.slow + (PD.MV.warp(PD.clock(th)) - PD.MV.warp(PD.clock(TT.slow)));
  return S0[sh.id] + (th - sh.at); };
const WARP = t => sOf(shotAt(t), t);

// ------------------------------------------------------------------ the men the breath falls on (the copies): each goes down where he stands, a quarter of a second after it reaches him
const BURNT = new Map();
{ const [b0, b1] = DT.breath, cand = [];
  for (const m of B.men) { if (m.side !== 'al' || m.kind === 'horse' || /^wing|^qiArch/.test(m.unit) || (m.row ?? 0) < 1) continue;
    let best = null; for (let s = b0; s <= b1 + 1e-6; s += 1 / 30) { const g = BREATH_TO(s), w = B.where(m.idx, s), d = Math.hypot(w.x - g[0], w.z - g[2]); if (!best || d < best.d) best = { s, d, x: w.x, z: w.z }; }
    if (best.d > 1.5 || B.downs.some(d => d.idx === m.idx)) continue; const st = B.state(m.idx, best.s); if (st.dead > 0 || st.fighting) continue; cand.push({ m, ...best }); }
  for (const c of cand.sort((a, b) => a.s - b.s)) { if (BURNT.size >= 8) break; if ([...BURNT.values()].some(b => Math.hypot(b.x - c.x, b.z - c.z) < 1.3)) continue;
    BURNT.set(c.m.id, { t: c.s + .12 + .2 * AB.rnd(c.m.idx, 5), x: c.x, z: c.z, dir: AB.rnd(c.m.idx, 6) < .5 ? 1 : -1 }); }
  log(`burnt by the breath: ${[...BURNT.keys()].join(', ') || 'nobody'}`); }
const alter = (st, s) => { const b = BURNT.get(st.id); if (!b || s < b.t) return null; const u = clamp((s - b.t) / .55);
  return { ...st, x: b.x, z: b.z, speed: 0, stride: 0, attack: 0, guard: 0, blowAt: null, fighting: false, dead: u * u * (3 - 2 * u), fallDir: b.dir, lift: 0, startle: null, expr: u < .97 ? 'pain' : 'dead', crouch: 0, lean: 0, roll: 0, headYaw: 0, headPitch: 0 }; };

// ------------------------------------------------------------------ who of the copies each shot leaves out: its own stand-ins, whoever a full figure stands in for from a second of the film on
// (the wings from the meeting on), the copies in a close lens's cone before the band, and (a lens among the copies: lensClear) whoever comes within its reach
const GONE = new Map(); for (const [id, from, to = Infinity] of ctx.gone) GONE.set(id, [from, to]);
const goneAt = (id, t) => { const g = GONE.get(id); return !!g && t >= g[0] && t < g[1]; };
const { HIDE, report: HIDE_REPORT } = hideSets({ CUT, END_OF, pieces, B, WARP, cast, horses: beasts, fps: FPS });
const SEEDS = [];
for (const sh of CUT) { const pc = pieces[sh.id], set = HIDE[sh.id]; let n = 0;
  for (let t = sh.at; t < END_OF[sh.id] - 1e-6; t += 3 * F, n++) { const s = WARP(t);
    for (const a of cast) a.visible = false; for (const h of beasts) h.visible = false; dragon.visible = false; ctx.now = t;
    pc.pose(s, t);
    if (n % 2 === 0) { for (const a of cast) if (a.visible) { a.updateMatrixWorld(true); const p = a.hips.getWorldPosition(v()); SEEDS.push([p.x, p.z]); } for (const h of beasts) if (h.visible) { h.updateMatrixWorld(true); const p = h.getWorldPosition(v()); SEEDS.push([p.x, p.z]); }
      if (dragon.visible && dragon.position.y < GY + 9) for (const [dx, dz] of [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4], [4, 4], [-4, -4], [4, -4], [-4, 4]]) SEEDS.push([dragon.position.x + dx, dragon.position.z + dz]); }
    if (pc.lensClear) { let c = null; try { c = pc.cam(t); } catch { c = null; } if (c) for (const m of B.men) { if (set.has(m.id)) continue; const w = m.kind === 'horse' ? B.horseOf(m.idx, s) : B.where(m.idx, s); if (Math.hypot(w.x - c.pos.x, w.z - c.pos.z) < pc.lensClear) set.add(m.id); } }
  } }
for (const a of cast) a.visible = false; for (const h of beasts) h.visible = false; dragon.visible = false;
log('copies left out by shot: ' + Object.entries(HIDE).map(([k, r]) => k + ' ' + r.size).join(', '));

// ------------------------------------------------------------------ the field, built after every lens and every figure's way is known (keepOut)
const lenses = [...SEEDS]; for (const sh of CUT) { const pc = pieces[sh.id]; for (const t of [sh.at, (sh.at + END_OF[sh.id]) / 2, END_OF[sh.id] - F]) { try { const c = pc.cam(t); if (c.pos.y < GY + 8) lenses.push([c.pos.x, c.pos.z]); } catch { /* a lens that needs its frame posed */ } } }
const clear = keepOut(B, { lenses });
buildField(stage, { clear });
const LAND = mergeLand(stage, meshWorld(stage, { surfaces: { pbr: true } }).chunkMeshes);
const sky = addSkyAndHorizon(stage, [[0, -210, 0, 1, 20, 0x6f8a80, 2], [215, 0, 1, 0, 24, 0x688478, 4], [-215, 0, 1, 0, 18, 0x74907f, 6], [0, 225, 0, -1, 20, 0x6c887c, 8]]);
Object.assign(stage, sky, { groundAt: x => groundY(x) }); mergeMountains(sky);
stage.groundPlane.material.color.set(0x6d9a48);
// the light (section 2.2): a clear afternoon, the sun in the south a third of the way up: it is on the faces of both hosts from the lens's side of the wing, and out of the roll-call's frame
const SUN = { dir: [.22, .5, .84], color: '#ffe6c2', intensity: 2.8 };
const BASE = { sun: SUN.dir, sunColor: 0xffe6c2, sunI: 2.8, hemiSky: 0xbcd6f2, hemiGround: 0x8a9a6a, hemiI: 1.15, top: 0x4b84cc, horizon: 0xe6e2d0, glow: 0xffe2b4, fog: 0xd6dccc, exposure: .92, hills: 0x6f8a80, focus: [0, 3, 30] };
applyLook(stage, BASE, { fogNear: 110, fogFar: 460 });
const rig = createLookRig(stage, { default: 'natural' });
for (const e of [...ctx.events, ...B.events.filter(e => e.kind === 'land' || e.kind === 'fall').map(e => ({ t: e.t, kind: e.kind, at: [e.at[0], GY, e.at[1]], dir: [0, 0], strength: e.strength, n: e.kind === 'land' ? 10 : 5, low: .3, size: .5 }))]) {
  if (e.splinter) { clods.burst({ ...e, size: e.size ?? .25 }, Math.min(e.n ?? 10, 14)); continue; }
  dust.burst(e, Math.min(e.n ?? 8, 12)); if ((e.strength ?? 1) > .5) clods.burst({ ...e, size: .2, n: 3 }, 3); }
log(`field: ${LAND} land meshes; ${(performance.now() - t0).toFixed(0)} ms`);

// ------------------------------------------------------------------ faces: one script for the film (the figures whose faces act: the piglins', the shamans' and the witch's are painted, as on their cast pages)
const acting = cast.filter(f => f.face?.acting), names = Object.fromEntries(acting.map(f => [f.name, f]));
const script = faceScript({ cast: names, lines: [], duration: story.duration, cuts: CUT.map(s => s.at), opening: { HALDOR: 'calm' }, beats: ctx.beats.filter(b => names[b.who]).map(b => (typeof b.look === 'string' && !names[b.look] ? { ...b, look: P[b.look] ?? undefined } : b)) });
// (round 02: the piglins' faces are the cast's own painted ones, and they act too: their painter draws brows that come down, a mouth that opens and eyes that shut, so each beat of theirs sets those)
const FACE0 = { smile: 0, happy: 0, browY: 0, browTilt: 0, eyeOpen: 1, gazeX: 0, gazeY: 0, mouthOpen: 0, teeth: 0, round: 0, blush: 0, tears: 0, pout: 0, asym: 0, wink: 0 };
const PIG_FACE = { calm: {}, notice: { eyeOpen: 1.2 }, resolve: { browTilt: .8 }, contempt: { browTilt: .8 }, fury: { browTilt: 1.15, mouthOpen: .3 }, shout: { browTilt: 1.25, mouthOpen: .8 }, alarm: { browTilt: -.6, eyeOpen: 1.3, mouthOpen: .45 }, fear: { browTilt: -.8, eyeOpen: 1.3, mouthOpen: .4 }, surprise: { browTilt: -.4, eyeOpen: 1.3, mouthOpen: .5 }, pain: { browTilt: -1, eyeOpen: .15, mouthOpen: .6 } };
const PIGS = ['TUSK', 'PG1', 'PG2', 'PG3'].map(n => P[n]).filter(f => f?.face?.set && !f.face.acting);
const pigBeats = Object.fromEntries(PIGS.map(f => [f.name, ctx.beats.filter(b => b.who === f.name).sort((a, b) => a.t - b.t)]));
function pigFaces(t) { for (const f of PIGS) { if (!f.visible) continue; let e = 'fury'; for (const b of pigBeats[f.name]) { if (b.t > t + 1e-6) break; e = b.emotion; } f.face.set({ ...FACE0, ...(PIG_FACE[e] ?? PIG_FACE.fury) }); } }
function faces(t) { for (const a of cast) if (a.visible) a.updateMatrixWorld(true); script.apply(t, undefined, { headShare: .5 }); pigFaces(t); }
function settle() { for (const a of cast) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a); } }

// ------------------------------------------------------------------ the shots: the pieces' lenses under `natural` (the scene's own sun; a close shot exposes its faces)
let TOP = QUERY.get('top')?.split(',').map(Number) ?? null;   // ?top=x,z,height: every shot from straight above that place (the plan checked against the picture)
const camOf = pc => t => (TOP ? { pos: v(TOP[0], GY + (TOP[2] ?? 40), TOP[1] + .01), look: v(TOP[0], GY, TOP[1]), fov: 40, roll: 0 } : pc.cam(t));
const LOOK = pc => ({ name: 'natural', time: 'day', sun: SUN, subject: pc.subject?.length ? pc.subject : (t => camOf(pc)(t).look), ...(pc.big ? {} : { side: 'face' }), ...(pc.expose ? { expose: true } : {}) });
const shots = rig.shots(CUT.map(s => { const pc = pieces[s.id]; return { at: s.at, scene: s.id, name: s.name, cam: camOf(pc), look: LOOK(pc), ...(pc.smear ? { smear: pc.smear } : {}) }; }));
let HIDE_NOW = new Set();
const directors = Object.fromEntries(CUT.map(sh => [sh.id, t => {
  const pc = pieces[sh.id], s = sOf(sh, t); ctx.now = t; HIDE_NOW = HIDE[sh.id];
  for (const h of beasts) h.visible = false; dragon.visible = false; breath.hide(); W.arrowsHide?.();
  for (const p of ctx.pairs ?? []) { p.dropHide?.(); for (const sw of p.sweeps ?? []) sw.hide(); for (const f of [p.q, p.r]) if (f.props.shield) f.props.shield.visible = !f.userData.noBoard; } for (const d of ctx.drops) d?.hide?.();
  for (const tick of ctx.ticks) tick(t, s);
  pc.pose(s, t);
  if (s >= S0.clashB - 1e-6) back.draw(s); else back.hide();
  crowds.draw(s, { hide: id => (!TOP && HIDE_NOW.has(id)) || goneAt(id, t), mod: pc.crowd?.mod, alter, drop: (e, st) => back.near(e.x, e.z, s) });
  arrows.show(W.dragonArrows ? W.dragonArrows(s) : []);
  dust.update(s); clods.update(s);
  faces(t); settle();
}]));
function reset() { for (const h of beasts) h.visible = false; }

// ------------------------------------------------------------------ sound: wind, the run, hooves, steel, bodies, the dragon; no music
async function soundtrack() {
  const SR = 48000, ctxA = new OfflineAudioContext(2, Math.ceil(SR * story.duration), SR), E = createEpicSound(ctxA, { seed: 77 }), ft = (id, s) => TT[id] + (s - S0[id]), inShot = (id, s) => s >= S0[id] && s < S0[id] + (END_OF[id] - TT[id]);
  /** The film's second of a second of the battle from the meeting on (the shot that shows it). */
  const fAt = s => { for (const sh of CUT) { if (sh.at < TT.meet - 1e-6) continue; if (s >= S0[sh.id] - 1e-6 && s < S0[sh.id] + (END_OF[sh.id] - sh.at)) return sh.at + (s - S0[sh.id]); } return TT.meet; };
  const dragonRoar = (t, len, gain = .3) => { E.roar(t, len, { gain, voices: 4, vowel: 'o', pitch: .34 }); E.roar(t + .05, len * .9, { gain: gain * .6, voices: 3, vowel: 'a', pitch: .22 }); E.boom(t, { gain: gain * .9, len: len * .8 }); };
  E.wind(0, story.duration, { gain: .05 });
  E.steps(TT.chuHost, TT.staff + .4, { rate: 7, gain: .12 }); E.thud(ft('staff', PT.chuHalt + .5), { f: 120, len: .2, gain: .5 });
  dragonRoar(ft('order', DT.roar + .15), 1.3, .34); E.roar(ft('order', W.ORD + .3), 1.4, { gain: .16 });
  E.steps(TT.crest, TT.meet + 1.4, { rate: 12, gain: .2 }); E.roar(TT.crest + .3, 2.2, { gain: .14 }); E.roar(TT.surge, 1.6, { gain: .16, pitch: 1.1 }); E.roar(TT.chuRun, 3, { gain: .12 }); E.roar(TT.stream + .5, 3, { gain: .12, pitch: 1.05 });
  for (const t of [TT.stream + 1.6, TT.hoglinOver + 2.3]) { E.gallop(t - .9, t + .7, { rate: 3.4, gain: .3, riders: 2 }); E.grunt(t, { gain: .3, pitch: .5, vowel: 'o', len: .5 }); }
  for (let k = 0; k < 5; k++) E.thud(TT.chuDragon + .15 + k * .42, { f: 62, len: .3, gain: .5 });                       // the dragon's stride
  for (let k = 0; k < 4; k++) { E.swish(TT.chuLift + .25 + k * .5, { gain: .5, len: .4, pitch: .45 }); E.thud(TT.chuLift + .3 + k * .5, { f: 70, len: .3, gain: .3 }); }
  E.gallop(TT.cavalry, TT.aerial, { rate: 2.6, gain: .34, riders: 10 }); E.roar(TT.aerial, 2.1, { gain: .18 }); E.gallop(TT.aerial, TT.meet, { rate: 2.6, gain: .12, riders: 8 });
  dragonRoar(fAt(DT.breath[0] - .3), 1.0, .2); E.fire(fAt(DT.breath[0]), DT.breath[1] - DT.breath[0] + .7, { gain: .5 }); E.roar(TT.breath + .9, 1.6, { gain: .16, pitch: 1.2 });
  // the pairs' blows as the sword-fight test sounds its own (steel on steel, steel on a board, a board or a boot on a body, a blade in a body); the beasts' and the riders' as before
  for (const i of ctx.impacts) { if (i.t >= story.duration) continue; const heavy = i.weight >= 3;
    if (i.pair) {
      if (i.kind === 'kick') { E.bodyHit(i.t, { gain: .55 }); E.grunt(i.t + .04, { gain: .14, pitch: .78, vowel: 'o', len: .22 }); E.bodyFall(i.t + .32, { gain: .3 }); continue; }
      if (i.kind === 'bash') { E.shieldHit(i.t, { gain: .4, breaks: false }); E.bodyHit(i.t, { gain: .4 }); E.grunt(i.t + .04, { gain: .1, pitch: .8, vowel: 'o', len: .2 }); continue; }
      E.swish(i.t - .1, { gain: heavy ? .26 : .18, len: .16, pitch: heavy ? .8 : 1.15 });
      if (i.on === 'blade') E.swordClash(i.t, { gain: heavy ? .5 : .38, heavy: heavy ? 1.4 : 1 });
      else if (i.on === 'board') { E.shieldHit(i.t, { gain: i.pair === 'one' ? .6 : .45, breaks: i.pair === 'one' }); E.swordClash(i.t, { gain: .22, heavy: 1.1 }); if (i.pair === 'one') { E.warDrum(i.t, { gain: .45, pitch: .8 }); E.bodyFall(i.t + 7 * F, { gain: .5 }); } }
      else if (i.on === 'body') { E.bodyHit(i.t, { gain: .45 }); E.grunt(i.t + .03, { gain: .14, pitch: .78, vowel: 'a', len: .2 }); E.warDrum(i.t, { gain: .5, pitch: .75 }); E.bodyFall(i.t + 1.0, { gain: .45 }); }
      continue; }
    E.swish(i.t - .08, { gain: .2, len: .14 }); E.arrowHit(i.t, 'armor', { gain: heavy ? .5 : .4 }); if (heavy) E.warDrum(i.t, { gain: .34, pitch: .7 }); if (/tusks|shoulder|kick|bash|lands|jaws/.test(i.name ?? '')) E.bodyFall(i.t + .32, { gain: .3 }); }
  if (PO?.breakAt) E.roar(PO.breakAt + .5, 1.1, { gain: .2, pitch: .7 });   // the piglin over the man he put down
  for (const id of ['meet', 'clashB', 'apart', 'bind', 'breath', 'back', 'duck', 'cut', 'slow', 'bash', 'kick', 'tossed', 'tossedDown', 'leap', 'onBack', 'saddleCut', 'bowl']) { for (const b of B.blows) if (inShot(id, b.t) && AB.rnd(b.by, 3) < .12) E.arrowHit(ft(id, b.t), 'armor', { gain: .1 }); for (const d of B.downs) if (inShot(id, d.t) && AB.rnd(d.idx, 4) < .3) E.bodyFall(ft(id, d.t) + .35, { gain: .08 }); }
  E.roar(TT.back, TT.tossed - TT.back, { gain: .07 }); E.roar(TT.tossed, TT.saddleCut - TT.tossed, { gain: .07, pitch: .95 });
  for (const t of [TT.tossed + .2]) { E.gallop(t - .2, t + 1.0, { rate: 3.4, gain: .34, riders: 1 }); E.grunt(ft('tossed', S0.tossed + .6), { gain: .34, pitch: .5, vowel: 'o', len: .5 }); }
  E.gallop(TT.saddleCut, TT.archers, { rate: 2.6, gain: .36, riders: 4 });
  if (W.volley) { E.grunt(ft('archers', 25.2), { gain: .26, pitch: .9, vowel: 'a', len: .5 }); E.grunt(ft('archers', 26.2), { gain: .3, pitch: .85, vowel: 'o', len: .4 }); for (const o of W.volley.ORD) E.bowRelease(ft('archers', o.release), { gain: .3 }); for (let k = 0; k < 8; k++) E.bowRelease(ft('archers', 26.45 + .05 * k), { gain: .1 });
    for (const k of W.volley.KIT) E.arrowHit(ft('dragonHit', k.t1), 'armor', { gain: .3 }); }
  dragonRoar(ft('dragonHit', DT.hit + .05), 1.2, .34);
  for (let k = 0; k < 3; k++) E.swish(ft('dragonLands', 28.5 + k * .4), { gain: .5, len: .4, pitch: .45 });
  E.boom(ft('dragonLands', DT.touch), { gain: .7, len: 1.6 }); E.roar(ft('dragonLands', DT.touch + .1), 1.2, { gain: .14, pitch: 1.2 });
  dragonRoar(ft('dragonGround', DT.rear + .2), 1.3, .4); E.gallop(ft('dragonGround', DT.snatch - 1.6), ft('dragonGround', DT.snatch), { rate: 3.4, gain: .34, riders: 1 }); E.grunt(ft('dragonGround', DT.snatch), { gain: .4, pitch: .45, vowel: 'a', len: .5 });
  E.grunt(ft('end', 34.2), { gain: .3, pitch: .9, vowel: 'a', len: .7 }); E.roar(ft('end', 34.4), 1.5, { gain: .18, pitch: 1.1 }); E.steps(ft('end', 34.4), story.duration, { rate: 10, gain: .2 }); E.gallop(ft('end', 34.4), story.duration, { rate: 2.6, gain: .3, riders: 1 });
  const buffer = await ctxA.startRendering(); return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

// sparks where steel meets steel or a board, cloth where a blade reaches a body, the wood of the board that breaks (the sword-fight test's own: swordFightFilm.js), baked from the meeting on
const physics = createBake({ duration: story.duration, from: TT.meet - .1 });
if (ctx.sparks.length) physics.debris({ ground: () => GY, events: ctx.sparks.filter(e => e.t < story.duration) });   // (fixed points: the bake poses nothing)
// Theater Mode: every full figure, horse and hoglin drawn in a few calls (cineCompact.js); the copies are instanced already
const compacted = compactCast([...cast, ...beasts], { rig, skipHidden: true });
log(`ready to mount: ${(performance.now() - t0).toFixed(0)} ms`);
await D.mount({ shots, directors, reset, light: () => {}, grade: () => 'none', physics, soundtrack, wavBase64, watch: [] });

// ------------------------------------------------------------------ for whoever reads the film after me
window.pilot.cast = cast; window.pilot.THREE = T; window.pilot.fps = FPS; window.pilot.solidsAllow = ctx.solidsAllow ?? [];
window.pilot.compact = Object.assign(compactPilot(), { cast: compacted });
window.pilot.debug = { stage, cast, horses, hogs, dragon, rig, crowds, back, B, pieces, ctx, W, WARP, HIDE, BURNT, DP, S0, setTop: a => { TOP = a; } };
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration }));
window.pilot.faceScript = script;
window.pilot.report = () => ({ cut: W.cut, staff: W.staffPlant, stops: STOPS, burnt: [...BURNT.keys()], hit6: W.hit6, lanes: W.lanes, hogOver: W.hogOver, hogLands: W.hogFly?.spot, bodies: Object.fromEntries(Object.entries(W.bodies ?? {}).map(([k, f]) => [k, { land: f.land, spot: f.spot }])) });
window.pilot.frameCost = t => { const info = stage.renderer.info, auto = info.autoReset; info.autoReset = false; info.reset(); window.pilot.renderFrame(t); const r = { t, calls: info.render.calls, triangles: info.render.triangles, figures: cast.filter(a => a.visible).length }; info.autoReset = auto; return r; };
/** Where everyone who is in the picture stands at film second t (the plan checked against the picture). */
window.pilot.where = t => { window.pilot.renderFrame(t); const r = n => +n.toFixed(1), out = {}; for (const a of cast) if (a.visible) { a.updateMatrixWorld(true); const p = a.hips.getWorldPosition(v()); out[a.name] = [r(p.x), r(p.z), r(p.y - GY)]; } for (const h of beasts) if (h.visible) { const p = h.getWorldPosition(v()); out[h.name] = [r(p.x), r(p.z)]; } if (dragon.visible) out.DRAGON = [r(dragon.position.x), r(dragon.position.z), r(dragon.position.y - GY)]; return out; };
if (QUERY.get('where')) for (const t of QUERY.get('where').split(',').map(Number)) { const w = JSON.stringify(window.pilot.where(t)); for (let i = 0; i < w.length; i += 260) console.warn(`where ${t}: ${w.slice(i, i + 260)}`); }
if (QUERY.get('cost')) for (const t of QUERY.get('cost').split(',').map(Number)) console.warn('cost ' + JSON.stringify(window.pilot.frameCost(t)));
if (QUERY.has('report')) { const w = JSON.stringify(window.pilot.report()); for (let i = 0; i < w.length; i += 260) console.warn(`report: ${w.slice(i, i + 260)}`); }
log(`mounted: ${(performance.now() - t0).toFixed(0)} ms`);
