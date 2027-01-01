import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { createBake } from '../../../cineBake.js';
import { createLookRig } from '../../../cineLook.js';
import { faceScript, faceFor, replacePaintedFace, FRINGES, EMOTIONS } from '../../../cineFaceAct.js';
import { route } from '../../../cineGait.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import * as DR from '../../../cineDrum.js';
import * as CS from '../../../cineCrowdShots.js';
import * as AB from '../../../cineArmyBattle.js';
import * as SF from '../../../cineFigureSurface.js';
import { wristFists, paintedFace } from '../../../ironFigure.js';
import { createModelArmy } from '../../../cineArmy.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { CAST_KIT, FACE_STYLE } from '../../../brokenCastGemini4.js';
import { createMinecraftSword, createMinecraftShield } from '../../../minecraftWeapons.js';
import { AT as DAT, BEATS as DBEATS, CUES as DCUES } from '../../../skillTests/drummingStory.js';
import { groundY as testGround } from '../../../skillTests/allianceRushPlan.js';
import * as K from './common.js';
import { keepFaceSteps } from './faceSteps.js';
import { mixClip } from './sound.js';
import { makeVariant as MKV } from './variants.js';
import { createDrumMoves } from './drumMoves3.js';
import { createAllyWorld } from './reedBattle/allyWorld.js';
import { makeField, LIGHT_MORNING } from './reedBattle/field.js';
import { dressHaldor } from './reedBattle/kit.js';
import { REED_HAZE } from './reedBattle/haze.js';   // (G's one haze for the battle, in place of AR_HAZE: the lead 2026-12-19)
import { emptyHands } from './yanBattle/kit.js';
import { makeLeftWing, leftMarks, along, slot, FILE, STEP_IN, RYAW } from './reedHammer/leftWing.js';
import { makeBearers, poseBearers, REST } from './reedHammer/bearers.js';
import { SB as SB18, E as E18 } from './clip18/timeline.js';
import { CUT, E, END, FPS, FRAMES, LINES, S } from './clip17/timeline.js';
import { MIX, makeSound } from './clip17/sound.js';
export { END, E, FPS, FRAMES, LINES, S, MIX };
export const SHOTS = CUT;

// Clip 17 (III.4 The Hammer of the Five Realms, first half; the full order, 2026-12-19; round 03, the lead's fix round). Three tests, each as it plays itself, on the battle's one field (reedBattle/field.js):
//   - the drumming test's S13-S16 (drumMoves3.js laid on the ridge, its corps fresh: tired 0): Galen as its warden, four Qi men as its corps, its host in four ranks (instanced, six faces by faceFor),
//     clip 13's coalition banners on the crest (reedHammer/bearers.js); the warden stops after his three strokes (the story); from E.FREE Galen is his own (galenAt): he points his left arm north on
//     "Left wing—", his mallet hand south on "Right wing—" (cineGesture point), raises the mallet on "Archers—" (the drumming test's S6 cheer) and brings it down at the dragon (the magic-vfx test's S10);
//   - two cut-aways on the words: `gate`, Luvale's wall walking the last 3 m into its place (reedHammer/leftWing.js: clip 18 starts there); `bank`, the alliance-rush test's `cavalry` lens at its riders' turn;
//   - the alliance-rush test's Act VI (reedBattle/allyWorld.js: `archers` whole, its archer copies brought round the four and a shield line knelt before them; `dragonHit` with the second volley; `dragonLands`,
//     `dragonGround`, the men near it flinching, bracing, ducking each his own way, two of Qi's riders' horses rearing, the third shying) at the battle's own second; its captain not drawn.
// The group-frame rule (clips 13-15): everything is made and posed with the group at the origin (place(false)) and drawn moved (place(true)); every lens through camW. clip17/ANNOTATED_STORY.md marks every shot.
const F = await makeField();
const { stage, scene, mg, stage2, OX, OZ, LIFT } = F;
const { PI, sin, cos, min, max, abs, hypot } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z), OFF = V(OX, LIFT, OZ), FR = 1 / FPS, D2R = PI / 180;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (i, k) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const place = on => { if (on) mg.position.copy(OFF); else mg.position.set(0, 0, 0); mg.updateMatrixWorld(true); };
const toW = p => p.clone().add(OFF);
const camW = c => { const o = { ...c, pos: toW(c.pos), look: toW(c.look) }; if (c.lens?.focus?.isVector3) o.lens = { ...c.lens, focus: toW(c.lens.focus) }; return o; };
const cam = (pos, look, fov = 40, roll = 0) => ({ pos: V(...pos), look: V(...look), fov, roll: roll * D2R });
const headOf = (f, up = .32) => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, up, 0)); };
const few = (c, figs, behind = 8, soft = .9) => CS.fewSharp(c, figs.filter(f => f && f.visible !== false).map(f => headOf(f)), { behind, soft, share: .18, min: .22 });
const gT = (x, z) => F.groundY(x, z) - LIFT;                          // the ground under the group's frame
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride: _s, ...rest } = p; return rest; };
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };

// ================================================================== the people the clip adds: Galen, the corps (four Qi men, their weapons put away), the left wing, the banners
const mk = (id, name) => K.makeFigure(id, { name });
const all = ps => Promise.all(ps);
const STRIP = ['sword', 'weapon', 'shield', 'axe', 'trident', 'dagger', 'spear', 'bow', 'staff', 'stick', 'mace', 'crossbow'];
const strip = (f, keep = []) => { for (const k of STRIP) if (!keep.includes(k) && f.props?.[k]) { f.props[k].removeFromParent(); f.props[k] = null; } };
const galen = await mk('galen', 'galen');
const corps = await all([0, 1, 2, 3].map(i => MKV('qiSwordsman', i + 1, 'drummer' + i)));
for (const f of [galen, ...corps]) { emptyHands(f); strip(f); }
K.robeWalking?.(galen);
const LW = await makeLeftWing({ mk, MKV, strip }), { corin, lucian, wall } = LW;
const BR = await makeBearers({ mk, MKV, emptyHands, strip });
const MINE = [galen, ...corps, corin, lucian, ...wall, ...BR.bearers];

// ================================================================== the test's world, on the field
const story = { id: 'broken-blocks-3-clip17', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Hammer of the Five Realms', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.great + .7, duration: END, fps: FPS, lines: LINES, labels: [] };
let D = null, NOW = 0;
const was = stage.groundAt; stage.groundAt = x => testGround(x); place(false);
const W = await createAllyWorld({ stage: stage2, group: mg, root: scene, only: ['archers', 'dragonHit', 'dragonLands', 'dragonGround', 'cavalry'], dress: dressHaldor, quiet: true,
  makeDirector: async cast => { D = await createDirector({ story, stage, cast: [...cast, ...MINE], audioDir: K.AUDIO_DIR }); return D; } });
stage.groundAt = was; place(true);
for (const a of [...W.cast, ...W.beasts, W.dragon, ...MINE]) if (a && !/^pair /.test(a.parent?.name ?? '')) mg.add(a);   // (2026-12-20, Gemini's clip 18 S-01: a duel's two stay in their pair's group, as clips 15, 16, 19 keep them: allyWorld subtracts pairAt)
const { P, H, GY, B } = W, WW = W.W;
const act = (f, w, t, q = {}) => D.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const sB = (sh, t) => (sh.boff != null ? sh.boff + (t - sh.at) : t + E.BOFF), dT = t => t + E.DRUM0;   // the battle's second (a cut-away its own); the drumming test's second

// ================================================================== the drumming test's Act IV on the ridge (drumMoves3.js), 15 m south of the banner line, the drummers facing east over the field
const RX = -86.4, RZ = 30, RY = gT(RX, RZ), ROW_AT = { x: RX, z: RZ, yaw: -PI / 2 };
const ridgePose = (fig, r, t, q) => { fig.visible = true; D.act(fig, { phase: 0, stride: 0, ...r, y: r.y ?? RY }, t, { ...q, y: q?.y ?? r.y ?? RY }); };
// the cloth comes down where the test throws it (3 m before the row) and lies on the ground there, on the middle of the first tread wide enough below the crest (Gemini F-02: not 2 m in the air)
const LAND = (() => { const z = RZ + 1.2; let best = null;
  for (let x = RX + 2.4; x < RX + 7; x += .1) { const y = gT(x, z); if (abs(gT(x - .8, z) - y) < .05 && abs(gT(x + .8, z) - y) < .05) { best = V(x, y + .02, z); break; } }
  return best ?? V(RX + 3, gT(RX + 3, z) + .02, z); })();
place(false);
const DM = createDrumMoves({ corps, lord: galen }, { GY: RY, at: ROW_AT, pose: ridgePose, lordUntil: DAT.answer, tired: () => 0, carry: [.05, -.24, .5], land: LAND, lift: 1.25 });
for (const o of [...DM.drums, DM.great, DM.cover, DM.mallet]) mg.add(o);
place(true);
// the test's host (drummingFilm.js): instanced copies in three blocks behind the row, four ranks as the test's; six soldiers, each his own face (faceFor); when the drums answer the swords come up
const { worn, belt, compose, person } = CAST_KIT;
const QI = '#2a58a6', QI2 = '#234c8c';
function ridgeSoldier(i) {
  const skin = ['#c48a66', '#b07a58', '#cf9670', '#a86e4e', '#d2a07e', '#b8805c'][i % 6], c = i % 2 ? QI2 : QI;
  const f = person({ name: 'ridgeSoldier' + i, skin, hair: '#2a1c14', tall: 1, robe: c, front: compose(worn(c, 2 + i), belt('#2a1c14', '#b4b8be', .68)), side: worn(c, 5 + i), skirt: [c, .34], legs: '#3a3026', boot: '#1c1410', sleeve: '#4a556a', cuff: '#2a3140',
    face: { iris: '#3a2a1a', brow: '#1e140e' },
    extras: g => { SF.helmet(g, { crest: false, seed: 31 + i }); SF.breastplate(g, { seed: 33 + i }); SF.pauldrons(g, { k: .8, seed: 35 + i }); SF.cuffs(g, { seed: 37 + i }); } });
  SF.surfaceFigure(f, { skin, floor: false });
  try { const { setup: _s, ...look } = faceFor({ role: 'soldier', age: [24, 31, 38, 22, 45, 29][i], sex: 'm', temperament: ['grim', 'stern', 'hard', 'eager', 'calm', 'wary'][i], life: 'war' }, { seed: 300 + 17 * i, size: [.5, .625], tries: 1 });
    look.skin = skin; look.fringe = [...FRINGES.bald]; look.hair = [look.hair?.[0] ?? '#2a1c14', 0]; replacePaintedFace(f, look, paintedFace); }
  catch (e) { console.warn('clip17 ridge face', i, e.message); }
  return f;
}
function bladeAhead(f) {   // (the test's: the blade turned in its fist to point ahead with the arm down; a copy moves only its arm's joints)
  const w = f.props.weapon; f.updateMatrixWorld(true);
  const inv = f.matrixWorld.clone().invert(), base = w.getWorldPosition(V(0, 0, 0)).applyMatrix4(inv), cur = w.localToWorld(V(0, .8, 0)).applyMatrix4(inv).sub(base).normalize();
  const qf = new T.Quaternion().setFromUnitVectors(cur, V(0, -.25, -1).normalize()), figQ = f.getWorldQuaternion(new T.Quaternion()), parQ = w.parent.getWorldQuaternion(new T.Quaternion());
  w.quaternion.premultiply(parQ.clone().invert().multiply(figQ.clone().multiply(qf).multiply(figQ.clone().invert())).multiply(parQ));
}
const templates = [];
{ FACE_STYLE.human = true;
  for (const i of [0, 1, 2, 3, 4, 5]) { const f = ridgeSoldier(i);
    f.props.weapon = await createMinecraftSword(f.handR, 'iron_sword', { length: 1.0, depth: .06, hand: 'R', metalness: .28, roughness: .6 }); f.props.sword = f.props.weapon;
    const tip = new T.Object3D(); tip.position.y = 1.0; f.props.weapon.add(tip); f.props.tip = tip;
    A.gripAtGuard?.(f.props.weapon); wristFists(f); bladeAhead(f);
    f.props.shield = createMinecraftShield(f.handL, { width: .62, height: .94, gripGap: .125, plankColor: i % 2 ? '#5a3a22' : '#734827' }); f.props.shield.userData.face = .185;
    templates.push(f); } }
const host = SF.createSurfacedArmy(mg, createModelArmy, { n: 96, figures: templates.map(t => () => t), faceSets: EXPRESSIONS, expressions: [], weapon: 'sword' });
const noKnots = { share: 0, size: [4, 6], ahead: [0, 0] };
// (four ranks, 1.3 m apart from 4.9 m behind the row: the last at x -95.2, inside the crest's end at -96)
const UNITS = [-9.6, 0, 9.6].map((x, k) => { const [ax, az] = DM.XW(x, 4.9 + .3 * abs(k - 1)); return AB.makeUnit({ id: 'ridge' + k, side: 'ally', rows: 4, cols: 7, anchor: [ax, az], facing: [1, 0], spacing: 1.3, rowGap: 1.3, jitter: .13, seed: 41 + k, knots: noKnots }); });
let HOST = [];
function drawHost(dt) {
  const list = UNITS.flatMap(u => CS.standing(u, dt, { y: RY })).map(f => {
    const h = AB.rnd(Math.round(f.x * 31), Math.round(f.z * 17)), on = sm(DAT.answer + .9 + 1.6 * h, DAT.answer + 1.5 + 1.6 * h, dt);
    if (on > 0) { f.brandish = on * (.6 + .4 * abs(sin(dt * (2.2 + h) + h * 9))); f.expr = 'fierce'; }
    return f; });
  host.army.draw(list); for (const m of host.meshes) m.visible = true;
  return list;
}

// ================================================================== the left wing (reedHammer/leftWing.js): where clip 18 has the wall at its start (W0, from Chu's north end at the wall's arrival there),
// walked into in clip 17's `gate`: the last STEP_IN metres at a walk, feet planted, Corin and Lucian with them
const LMK = leftMarks(B, SB18.left(E18.HIT)), W0 = LMK.W0;
console.log('clip17 left', JSON.stringify({ TG: LMK.TG, W0, n: LMK.n }));
const T_GO = S.gate - .7;
const wallRoutes = wall.map((f, i) => { const s = slot(i), j = Math.floor(i / FILE), a = along(W0, s.f - STEP_IN, s.r), b = along(W0, s.f, s.r), go = T_GO + .05 * abs(i % FILE - 3) + .1 * j + .05 * hash(i, 1), arr = go + 2.2 + .1 * hash(i, 2);
  return route([[0, a.x, a.z, { yaw: RYAW }], [go, a.x, a.z], [arr, b.x, b.z], [END + 5, b.x, b.z, { yaw: RYAW }]]); });
const walkIn = (p, go) => { const a = along(p, -STEP_IN); return route([[0, a.x, a.z, { yaw: RYAW }], [go, a.x, a.z], [go + 2.2, p.x, p.z], [END + 5, p.x, p.z, { yaw: RYAW }]]); };
const corinWalk = walkIn(LMK.C0, T_GO + .1), lucianWalk = walkIn(LMK.L0, T_GO + .05);
const idleW = wall.map((f, i) => live(70 + i, REST, .025)), idleC = live(90, REST, .03), idleL = live(91, REST, .03);
function leftAt(t) {
  for (const [f, rt, idle] of [[corin, corinWalk, idleC], [lucian, lucianWalk, idleL], ...wall.map((f, i) => [f, wallRoutes[i], idleW[i]])]) {
    f.visible = true; const p = rt(t), y = gT(p.x, p.z); act(f, p, t, p.moving ? { y } : { ...idle(t), y }); }
}

// ================================================================== Galen from E.FREE: out of the warden's last pose (0.5 s), at his mark by the great drum, the mallet in his right fist at his side;
// his arms by cineGesture: point (left arm to the left wing's place, north; the mallet hand to Qi's horse, south), the drumming test's S6 cheer up on "Archers—", then the magic-vfx test's S10 down at the dragon
const PG = A.posesFor(galen), LM = DM.marks.lord, LYAW = LM.yaw ?? -PI / 2;
const galenIdle = A.idle(8, { base: PG.heroStand, kinds: ['chinUp', 'glance'], period: 1.6 });
const GP = G.perform(galen, { caps: false });
const dragonHead = () => { const d = W.DP.at(NOW + E.BOFF); return V(d.x, d.y + d.up, d.z); };
const LEFT_AT = V(W0.x, gT(W0.x, W0.z) + 25, W0.z), RIGHT_AT = V(-58, gT(-58, 64) + 18, 64);   // (pointed at over the heads: the arm a little above level)   // (Qi's horse's own ground on the south flank, the alliance-rush test's FIELD.cav)
GP.add(E.LEFT - .2, G.point(galen, { side: 'L', at: LEFT_AT, hold: 38 }));
GP.add(E.RIGHT - .2, G.point(galen, { side: 'R', at: RIGHT_AT, hold: 46 }));
{ const ch = G.cheer(galen, { side: 'R', pumps: 0, hold: 40 }), DN = ch.marks.down, AIM = dragonHead;
  ch.R = ch.R.filter(k => k.f <= DN + 1e-6).concat([{ f: DN + 4, toward: AIM, extend: .997, ease: 'in', bow: 0, drag: 0 }, { f: DN + 22, toward: AIM, extend: .99, drag: 0 }, { f: DN + 36, rest: true, ease: 'inout', bow: [.06, .06, .18], poleLead: 2 }]);
  ch.body = ch.body.filter(b => b.f <= DN + 1e-6).concat([{ f: DN + 4, v: { lean: .12, spine: .04, look: AIM, lookAmt: 1 }, ease: 'in' }, { f: DN + 24, v: { lean: .12, spine: .04, look: AIM, lookAmt: 1 } }, { f: DN + 44, v: {}, ease: 'inout' }]);
  ch.marks = { ...ch.marks, end: DN + 36 }; ch.frames = DN + 44;
  GP.add(E.RAISE, ch); }
let FREE_Q = null;
const freePose = () => { if (!FREE_Q) DM.warden.play(dT(E.FREE), (fig, r, tt, q) => { const { x, z, yaw, ...rest } = q ?? {}; FREE_Q = rest; }); return FREE_Q; };
function galenAt(t) {
  const r = A.resolve(galen, { x: LM.x, z: LM.z, yaw: LYAW, y: RY }, galenIdle(t)), w = { x: r.x, z: r.z, yaw: r.yaw };
  let q = { ...r.q }; const k = sm(E.FREE, E.FREE + .5, t);
  if (k < 1) { const q0 = freePose(); if (q0) q = A.blendPose(q0, q, k, galen); }
  q = GP.pose(t, w, { ...q, y: RY });
  act(galen, { ...w, y: RY }, t, { ...q, y: RY });
  galen.updateMatrixWorld(true); DR.carry(DM.mallet, galen.handR);
}
function ridgeAt(t) {
  const dt = dT(t);
  for (const o of [...DM.drums, DM.great, DM.cover, DM.mallet]) o.visible = true;
  if (t < E.FREE) DM.all(dt);
  else { for (const p of DM.players) p.play(dt, ridgePose); DM.pull.pose(dt); galenAt(t); for (const o of [DM.cover, DM.mallet]) o.updateMatrixWorld(true); }
  HOST = drawHost(dt);
  poseBearers(BR, t, { act, groundAt: gT, yaw: -PI / 2 });
}

// ================================================================== the battle: the test's piece at its second; on the ridge's shots it is not drawn
const shotOf = t => CUT.findLast(c => t >= c.at - 1e-6) ?? CUT[0];
const NONE = new Set();
// `archers`: twelve of the test's archer copies brought round the four (the rank lengthened both ways, a second rank behind), the shield line of nine of Luvale's men behind them, boards up
const M_AR = [-30.5, 9.6], FW = (() => { const d = [.1 - M_AR[0], 13.9 - M_AR[1]], n = hypot(...d); return [d[0] / n, d[1] / n]; })(), RW = [-FW[1], FW[0]];
const atM = (f, r) => ({ x: M_AR[0] + FW[0] * f + RW[0] * r, z: M_AR[1] + FW[1] * f + RW[1] * r });
const alive25 = m => !B.downs.some(d => d.id === m.id && d.t <= 26.8);
const ARCH_SLOTS = [[0, -6.6], [0, -5.0], [0, 3.6], [0, 5.2], [0, 6.8], ...[-5.5, -3.8, -2.2, -.6, 1.0, 2.6, 4.2].map(r => [-2.0, r])];
const MOVED = new Map();
B.men.filter(m => m.unit === 'qiArch' && alive25(m)).slice(0, ARCH_SLOTS.length).forEach((m, i) => MOVED.set(m.id, { ...atM(...ARCH_SLOTS[i]), board: false }));
B.men.filter(m => (m.unit === 'supLu' || m.unit === 'luInf') && alive25(m)).slice(0, 9).forEach((m, i) => MOVED.set(m.id, { ...atM(-3.9, -6 + 1.5 * i), board: true }));
const ARCH_HIDE = new Set([...(W.HIDE.archers ?? [])].filter(id => !MOVED.has(id)));
const archAlter = st => { const m = MOVED.get(st.id); if (!m) return null;
  return { ...st, x: m.x, z: m.z, speed: 0, stride: 0, attack: 0, blowAt: null, fighting: false, startle: null, guard: m.board ? 1 : 0, crouch: 0, lean: m.board ? .06 : 0, expr: m.board ? 'stern' : 'fierce' }; };
// `dragonLands`, `dragonGround`: the men near where it comes down answer it, each his own way and time (the fright goes out from it at 30 m/s): one ducks under his board, one braces into it, one flinches back
const REACT = (st, s) => { if (s < 28.2 || st.dead > 0) return null; const d = W.DP.at(s), r = hypot(st.x - d.x, st.z - d.z); if (r > 45) return null;
  const h = hash(st.idx ?? 0, 3), t0 = 28.35 + r / 30 + .25 * h; if (s < t0) return null;
  const k = sm(t0, t0 + .3, s) * (1 - .5 * sm(t0 + 1.6 + h, t0 + 2.6 + h, s)), kind = Math.floor(hash(st.idx ?? 0, 4) * 3);
  return { ...st, crouch: (st.crouch ?? 0) + k * [.55, .3, .12][kind], lean: (st.lean ?? 0) + k * [.25, .15, -.22][kind], guard: max(st.guard ?? 0, k * [1, 1, .4][kind]), headPitch: (st.headPitch ?? 0) + k * [.15, -.1, -.35][kind], expr: kind === 1 ? 'fierce' : 'fear' }; };
// two of Qi's three riders' horses rear at the roar (each his own height and time; HORSE_RIDING S5's rear, as the captain's at 30.62), the third shies away from it at a walk
const QCR = [1, 2, 3].map(k => { const q = WW.QCP[k - 1], p0 = q.path.at(30.1), d = W.DP.at(30.4), ax = p0.x - d.x, az = p0.z - d.z, n = hypot(ax, az) || 1, u = [ax / n, az / n];
  const keys = k === 3 ? [[30.1, p0.x, p0.z, { stop: true }], [30.75, p0.x, p0.z], [32.0, p0.x + 2.4 * u[0], p0.z + 2.4 * u[1]], [35, p0.x + 2.4 * u[0], p0.z + 2.4 * u[1]]] : [[30.1, p0.x, p0.z, { stop: true }], [35, p0.x, p0.z]];
  return { q, k, path: R.ridePath(keys, { horse: H['QC' + k], groundAt: (x, z) => gT(x, z), yaw0: p0.yaw, rears: k === 1 ? [{ at: 30.58, up: 9, hold: 14, down: 8 }] : k === 2 ? [{ at: 30.86, up: 6, hold: 10, down: 7 }] : [] }) }; });
function qcReact(s) { for (const { q, k, path } of QCR) { H['QC' + k].visible = true; P['QC' + k].visible = true; q.m.ride(path.at(clamp(s, path.t0, path.t1 - 1e-3)), { path, hands: 'left', extra: { armR: [1.5, .2], elbowR: .5, lean: .12 } }); } }
function world(sh, t) {
  if (sh.tid === 'drum') { for (const a of [...W.cast, ...W.beasts, W.dragon]) if (a) a.visible = false; return; }
  const id = sh.tid === 'own' ? 'archers' : sh.tid === 'gate' ? 'cavalry' : sh.tid, s = sB(sh, t);
  const o = sh.tid === 'gate' ? { hide: NONE } : sh.tid === 'archers' ? { hide: ARCH_HIDE, alter: archAlter } : sh.tid === 'dragonLands' || sh.tid === 'dragonGround' ? { alter: REACT } : {};
  W.drawAt(id, s, W.TT[id] + (s - W.S0[id]), o);
  if (P.CAP) P.CAP.visible = false;                                  // (the test's captain: Galen gives the order here)
  if (sh.tid === 'dragonGround' && s >= 30.1) qcReact(s);
}

// ================================================================== faces: the drumming test's warden on Galen (drummingFilm.js:107-108), a shout on each order and no blink through it, grim between (no smirk)
const AHEAD = DM.Xv(0, RY + 1.7, -40), SKIN = (() => { place(false); try { return DR.drumHead(DM.great).C.clone(); } finally { place(true); } })();   // (the group frame, as every look)
const GRIM = { lidU: .22, lidL: .22, browY: -.8, browTilt: 22, gazeY: .15, smile: -.5, mouthW: 2.0, headPitch: -.14, stare: 1, body: -.8 };   // (the alliance-rush test's, allianceRushActsA.js:19)
const SHOUT = { ...EMOTIONS.shout, stare: 2.6 };
const actors = Object.fromEntries(MINE.map(f => [f.name, f])), NAMES = Object.keys(actors);
const tf = x => x - E.DRUM0;
const BEATS = [
  ...corps.flatMap((a, i) => DR.drumFace(a.name, DM.sound[i].strikes, { tired: () => 0, look: AHEAD })),
  ...corps.flatMap((a, i) => [{ t: DCUES.pull + .5 + .12 * i, who: a.name, emotion: 'notice', look: 'galen' }, { t: DBEATS.alone[0] + .15 + .1 * i, who: a.name, emotion: 'surprise', look: 'galen' }, { t: DBEATS.alone[2] + .2, who: a.name, emotion: GRIM, look: AHEAD }]),
  { t: DCUES.pull, who: 'galen', emotion: 'fury', amount: 1, look: SKIN }, { t: DCUES.take + .9, who: 'galen', emotion: GRIM, amount: 1, look: AHEAD },
  ...DM.lordStrikes.flatMap(s => [{ t: s.t - .12, who: 'galen', emotion: 'shout', amount: 1, look: AHEAD, snap: true, blink: false }, { t: s.t + .3, who: 'galen', emotion: 'fury', amount: 1, look: AHEAD, blink: false }]),
].map(b => ({ ...b, t: tf(b.t) })).filter(b => b.t > -.5 && b.t < END);
const ORDERS = [[E.GA - .15, GRIM, AHEAD], [E.LEFT, SHOUT, LEFT_AT], [E.GA + 3.6, GRIM, AHEAD], [E.RIGHT, SHOUT, RIGHT_AT], [E.GA + 6.15, GRIM, AHEAD], [E.GA + 6.82, SHOUT, dragonHead], [E.GA + 7.74, SHOUT, dragonHead], [E.DOWN + .5, 'fury', dragonHead]];
for (const [t, emotion, look] of ORDERS) BEATS.push({ who: 'galen', t, emotion, amount: 1, look, blink: false });
const face = faceScript({ cast: actors, duration: END, cuts: CUT.slice(1).map(s => s.at),
  opening: { galen: GRIM, ...Object.fromEntries(MINE.filter(f => f !== galen).map(f => [f.name, GRIM])) },
  beats: BEATS.sort((a, b) => a.t - b.t),
  lines: [{ ...LINES[0], emotion: SHOUT, amount: .9, after: 'fury', look: () => (NOW >= S.galen ? dragonHead() : AHEAD) }] });

// ================================================================== the director
const POSED = { t: -1 };
const FACED = [...W.cast, ...MINE];
const directors = { battle: t => { NOW = t; const sh = shotOf(t);
  place(false);
  try {
    world(sh, t);
    ridgeAt(t);
    if (sh.tid !== 'drum' && sh.tid !== 'own') leftAt(t); else for (const f of [corin, lucian, ...wall]) f.visible = false;
    for (const f of MINE) f.updateMatrixWorld(true);
    face.apply(t, NAMES.filter(n => actors[n].visible), { headShare: .45 });
  } finally { place(true); }
  keepFaceSteps(FACED);   // (2026-12-24: last, after the layers' watch and the faces: a face's pieces before its skin, the hair before the head: faceSteps.js)
  POSED.t = t;
} };
const poseAt = t => { if (POSED.t !== t) directors.battle(t); mg.updateMatrixWorld(true); };
const reset = t => { NOW = t; place(false); try { W.reset(); } finally { place(true); } };
const light = () => F.light(LIGHT_MORNING);

// ================================================================== the lenses (the group's frame; each through the group's offset)
// `galen`: the drumming test's S6 lens on the warden's order (DM.shots[6]: low, before the great drum, up at his face)
const OWN = { galen: t => { const q = DM.shots[6]; return CS.fewSharp(q.cam(DAT.order + (t - S.galen), 0), q.few, { behind: 3.6, soft: q.soft }); } };
// `gate`: low, before Corin's left, the wall walking at the lens behind him and Lucian (a slow push in)
const GATE = t => { const k = clamp((t - S.gate) / (36 * FR)), p = along(W0, 8.5 - .5 * k, -6.0 + .2 * k), l = along(W0, -1.0, -1.0);
  return few(cam([p.x, gT(p.x, p.z) + 1.25, p.z], [l.x, gT(l.x, l.z) + 1.4, l.z], 40), [corin, lucian, wall[2], wall[3], wall[4]], 6); };
// `bank`: beside Qi's captain and his three riders as they turn and set off west (the test's `cavalry` riders on their own paths; its travelling lens, stood 16 m off their left, 4 m behind and 3 m up, over the riders that ride with them)
const BANK = t => { const sh = CUT.find(c => c.id === 'bank'), s = sB(sh, t), h = WW.HALP.at(s), a = WW.HALP.at(s - .6), b = WW.HALP.at(s + .6); let fx = b.x - a.x, fz = b.z - a.z; const n = hypot(fx, fz) || 1; fx /= n; fz /= n;
  return few(cam([h.x + fz * 16 - fx * 4, GY + 3.2, h.z - fx * 16 - fz * 4], [h.x + fx * 3, GY + 1.7, h.z + fz * 3], 36), [P.HALDOR, P.QC1, P.QC2, P.QC3], 8); };
// `archers`: the test's lens, stood back 1.8 m and turned to the four's middle (its captain is not drawn: the four and the copies round them fill it, nobody cut by the edge)
const archLens = c => { const hs = ['AR1', 'AR2', 'AR3', 'AR4'].map(n => headOf(P[n])), mid = hs.reduce((a, h) => a.add(h), V(0, 0, 0)).multiplyScalar(.25), back = c.pos.clone().sub(c.look).setY(0).normalize();
  const look = V(mid.x, c.look.y, mid.z), pos = V(mid.x + back.x * (c.pos.distanceTo(c.look) + 1.8), c.pos.y + .15, mid.z + back.z * (c.pos.distanceTo(c.look) + 1.8)); return { ...c, pos, look }; };
const DLENS = { rip: 13, great: 14, answer: 15, host: 16 };
const SUN = { dir: LIGHT_MORNING.sun, color: '#ffe6c2', intensity: 2.8 }, HAZE = { start: 30, reach: 190 }, AR_HAZE = { color: '#d6dccc', from: 16, reach: 60, hills: .8 };   // (AR_HAZE: the test's fog colour, nearer: the ridge's risers behind the AR pieces go into it)
const LENS = {}, LOOK = {};
for (const sh of CUT) {
  const lensOf = fn => t => { poseAt(t); place(false); let c; try { c = fn(t); } finally { place(true); } return camW(c); };
  if (sh.tid === 'drum') { const q = DM.shots[DLENS[sh.id]];
    LENS[sh.id] = lensOf(t => CS.fewSharp(q.cam(dT(t), 0), q.few, { behind: sh.id === 'host' ? 2.4 : 3.6, soft: q.soft }));
    LOOK[sh.id] = { name: 'natural', time: 'day', sun: SUN, subject: [q.subject], fill: { intensity: .9 }, side: 'face', haze: REED_HAZE }; }
  else if (sh.tid === 'own') { LENS[sh.id] = lensOf(OWN[sh.id]); LOOK[sh.id] = { name: 'natural', time: 'day', sun: SUN, subject: [galen], side: 'face', haze: REED_HAZE }; }
  else if (sh.id === 'bank') { LENS[sh.id] = lensOf(BANK); LOOK[sh.id] = { name: 'natural', time: 'day', sun: SUN, subject: [P.HALDOR], side: 'face', haze: REED_HAZE }; }
  else if (sh.tid === 'gate') { LENS[sh.id] = lensOf(GATE); LOOK[sh.id] = { name: 'natural', time: 'day', sun: SUN, subject: [corin, lucian], side: 'face', haze: REED_HAZE }; }
  else { const pc = W.pieces[sh.tid];
    LENS[sh.id] = lensOf(t => { const c = pc.cam(W.TT[sh.tid] + (sB(sh, t) - W.S0[sh.tid])); return sh.tid === 'archers' ? archLens(c) : c; });
    LOOK[sh.id] = { name: 'natural', time: 'day', sun: SUN, subject: pc.subject?.length ? pc.subject : (t => LENS[sh.id](t).look), ...(pc.big ? {} : { side: 'face' }), haze: REED_HAZE, air: { strength: .06 } }; }
}
const rig = createLookRig(stage, { default: 'natural' });
const shots = rig.shots(CUT.map(sh => ({ at: sh.at, scene: 'battle', name: sh.id, cam: LENS[sh.id], look: LOOK[sh.id] })));
compactCast([...W.cast, ...W.beasts, ...MINE], { rig, skipHidden: true });
const physics = createBake({ duration: END, from: 0 });

// ================================================================== the sound: every stroke on the frame its arm strikes (the strike lists the drummers' arms are keyed by), the battle's times
const filmOf = x => +(x - E.DRUM0).toFixed(3), bt = s => +(s - E.BOFF).toFixed(3);
const STRIKES = (() => { const ts = DM.sound.filter(d => !d.great).flatMap(d => d.strikes.map(s => filmOf(s.t))).filter(x => x > S.answer - .1 && x < END - .2).sort((a, b) => a - b), out = [];
  for (const x of ts) { const last = out[out.length - 1]; if (last && x - last.t < .06) last.n++; else out.push({ t: x, n: 1 }); } return out; })();
const TIMES = { booms: DM.lordStrikes.map(s => filmOf(s.t)), strikes: STRIKES, grab: filmOf(DM.pull.marks?.grab ?? DCUES.pull + 11 * FR), swords: filmOf(DAT.answer + .9),
  draw: E.ORDER - .75, loose: E.ORDER + .2, loose2: bt(26.97), hit: bt(27.3), duck: bt(28.72), touch: bt(W.DT.touch), rear: bt(W.DT.rear), snatch: bt(W.DT.snatch), throw: bt(W.DT.throw), land: bt(WW.hogFly?.land ?? 33.2) };
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: makeSound(TIMES), seed: 317, ...MIX, ...opts });
await D.mount({ shots, directors, reset, light, physics, soundtrack, wavBase64, watch: [] });
Object.assign(window.pilot, { cast: [...W.cast, ...MINE], fps: FPS, sound: makeSound(TIMES), solidsAllow: [], compact: compactPilot(), times: { ...S, ...E }, shotsList: CUT, debug: { W, D, mg, stage, F, camW, DM, galen, corps, host, UNITS, LW, BR },
  probe: () => { const r = p => p && [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)], out = { t: NOW, shot: shotOf(NOW).id };
    place(false); try { poseAt(NOW); out.galen = r(galen.getWorldPosition(V(0, 0, 0))); out.handL = r(galen.handL.getWorldPosition(V(0, 0, 0))); out.handR = r(galen.handR.getWorldPosition(V(0, 0, 0)));
      out.head = r(headOf(galen)); out.dragon = r(dragonHead()); out.cloth = r(DM.cover.getWorldPosition(V(0, 0, 0))); out.land = r(LAND);
      const tip = DM.mallet.userData.tip; out.mallet = tip ? r(DM.mallet.localToWorld(tip.clone())) : null; out.skinY = +SKIN.y.toFixed(2);
      out.corin = r(corin.getWorldPosition(V(0, 0, 0))); out.lu0 = r(wall[0].getWorldPosition(V(0, 0, 0))); out.stuck = W.W.stuck?.length ?? null; out.moved = MOVED.size; out.qc = ['QC1', 'QC2', 'QC3', 'HALDOR'].map(n => P[n] && [n, ...r(P[n].getWorldPosition(V(0, 0, 0))), P[n].visible]); } finally { place(true); }
    return out; } });
