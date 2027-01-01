import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { pushIn, truck } from '../../../cineShots.js';
import { s3Lens } from './skillLens.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as SW from '../../../cineSwordFight.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets } from './clip22/sets.js';
import { REALM_CLOTH } from './clip22/sets.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip01/openTimeline-open19.js';
import { MIX, makeSound } from './clip01/openSound-open19.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 1, the NEW cold open (B-19, 2026-12-21; STORY P.1-P.2), the speed process, at Suncrown Bluff: clip 22's set, imported unchanged, and clip 23's staging, cast and light, copied here (clip 23's file is a page, not a module). The ring of the six realms'
// guards, the bearers holding the realms' banners high; the Envoy's decree (`ep3-open-envoy`); Haldor raises the red bow into the low sun on a straight arm (BODY S7, the lens CAM S4 `hero`) and the sun
// catches his gold buckle (the PING, clip 3's glint: a sprite on the plate); the guards beat their swords on their shields, the thunder running round the ring, each man on his own beat (episode 2's `sh`, CAM S5 `answer`);
// the bearers dip the banners toward the altar one after another, each on his straight arm (BODY S7's one line, the pole the blade); the cheer; smash to black; the title card (the old clip 1's). The old clip 1 is clip01-cut.js.
// No arm moves but the ones the story names: Haldor's bow, the guards' swords, the bearers' banners; the Envoy and Galen and Bors stand with their arms at rest.
const sets = await makeSets();
const { stage, scene, ST, OXs, OZs } = sets;
const { PI, sin, cos, min, max, atan2 } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...ST(x, y, z));
const W = (x, z) => ({ x: x + OXs, z: z + OZs });
const NORTH = 0, SOUTH = PI;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const headingOf = (dx, dz) => atan2(-dx, -dz);
const PY = sets.PLAZA_Y, ALT = PY + 2;
const gA = (wx, wz) => { const g = stage.groundAt?.(wx, wz); return typeof g === 'number' && isFinite(g) ? g : 4; };
const hash = (i, k) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

// ================================================================== the cast
const mk = (id, name) => K.makeFigure(id, { name });
const all = ps => Promise.all(ps);
const [haldor, galen, bors, envoy] = await all([['haldor', 'haldor'], ['galen', 'galen'], ['bors', 'bors'], ['royalEnvoy', 'envoy']].map(([id, n]) => mk(id, n)));
const GUARD_IDS = ['qiSwordsman0', 'luShield0', 'yanScout1', 'westmarchGuard0', 'sorrelSoldier0', 'piglinBrute0'];
const guards = await all(Array.from({ length: 12 }, (_, i) => mk(GUARD_IDS[i % 6], 'g' + i)));
const bearers = await all(GUARD_IDS.map((id, i) => mk(id, 'b' + i)));
const REALMS = ['qi', 'luvale', 'yan', 'westmarch', 'sorrel', 'jin'];
const hide = (f, ks) => { for (const k of ks) if (f.props?.[k]) f.props[k].visible = false; };
for (const f of guards) hide(f, ['spear', 'bow', 'axe', 'arrow', 'quiver']);                      // (their sword and board stay: the armies beat them)
for (const f of bearers) hide(f, ['sword', 'weapon', 'spear', 'bow', 'axe', 'arrow', 'quiver', 'shield']);
for (const f of [haldor, galen, envoy]) hide(f, ['sword', 'weapon', 'spear', 'shield', 'bow', 'crop', 'arrow', 'quiver']);
hide(bors, ['spear', 'bow', 'axe', 'arrow', 'quiver', 'sword', 'weapon', 'shield']);
if (envoy.props?.decree) envoy.props.decree.visible = false;
const cast = [haldor, galen, bors, envoy, ...guards, ...bearers];
const byName = Object.fromEntries(cast.map(f => [f.name, f]));
const LABEL = (from, to, en, zh) => ({ from, to, text: `${en}  ·  ${zh}` });
const story = { id: 'broken-blocks-3-clip01', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Cold Open', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.hero + 1.5, duration: END, fps: FPS, lines: LINES,
  labels: [LABEL(.3, 2.8, 'Suncrown Bluff · 651 BC', '葵丘 · 公元前六五一年'), LABEL(S.envoy + .1, S.envoy + 2.7, 'The Royal Envoy', '周室使臣'), LABEL(S.haldorF + .05, S.haldorF + 2.45, 'Duke Haldor of Qi', '齐侯小白')] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const lvl = p => ({ ...p, headRoll: 0, tilt: 0, headYaw: 0 });
const noArms = p => { const q = { ...p }; for (const k of ['armL', 'armR', 'elbowL', 'elbowR', 'wristL', 'wristR']) delete q[k]; return q; };
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base: lvl(base), energy, kinds: ['adjust', 'glance'] }); return t => i(t); };
const idle = Object.fromEntries(cast.map((f, i) => [f.name, live(320 + i, REST, .03)]));
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
function figAt(fig, mark, Pf, base, t) { const y = mark.y ?? gA(mark.x, mark.z), r = A.resolve(fig, { x: mark.x, z: mark.z, yaw: mark.yaw, y }, base), q = Pf ? Pf.pose(t, r, r.q) : r.q; fig.visible = true; act(fig, { x: r.x, z: r.z, yaw: r.yaw, y }, t, { ...q, y }); return { r, q, y }; }
const stand = (fig, mark, base, t) => figAt(fig, mark, null, base, t);
const PF = Object.fromEntries(cast.map(f => [f.name, G.perform(f)]));
const CARRY = [.02, -.5, .5];

// ================================================================== the altar's three, the ring of twelve guards (as clip 23), the six bearers between them
const ALTAR = { haldor: [0, .2], galen: [-1.5, .3], bors: [1.5, .3], envoy: [0, 1.7] };
const altarMark = (n, yaw = SOUTH) => { const w = W(...ALTAR[n]); return { x: w.x, z: w.z, yaw, y: ALT }; };
const RING_R = 12.4, RING_A = Array.from({ length: 12 }, (_, i) => ([-135, -90, -45, 0][Math.floor(i / 3)] + [-9, 0, 9][i % 3]) * PI / 180);
const ringMark = i => { const a = RING_A[i], x = cos(a) * RING_R, z = sin(a) * RING_R, w = W(x, z); return { x: w.x, z: w.z, yaw: headingOf(-x, -z) }; };
const BEAR_A = [-157.5, -112.5, -67.5, -22.5, 22.5, 67.5].map(d => d * PI / 180), BEAR_R = 10.8;      // (fixed 2026-12-21: the bearers stood ON the fire pillars, which are at r 13, angles k*45+22.5; now each stands on the plaza before his pillar, 10.8 m from the altar)
const bearMark = i => { const a = BEAR_A[i], x = cos(a) * BEAR_R, z = sin(a) * BEAR_R, w = W(x, z); return { x: w.x, z: w.z, yaw: headingOf(-x, -z), y: PY }; };
// the beat on the boards (clip 23's, episode 2's `sh`): the sword, right arm, comes down on the board held at the chest on the beat, each man at his own offset; between beats it lifts again.
// Here the beat ROLLS round the ring: a man's first blow is later by his place on the arc (E.ROLL seconds for the whole of it).
const STRIKE = [1.25, -.95, .0, .8], WIND = [1.9, -.1, .2, .5], PERIOD = .55;
const lerpV = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const swordArm = (i, t, b0, ramp, REST4) => {
  const off = (hash(i, 9) - .3) * .09, a = (.75 + .25 * hash(i, 10)) * ramp, tt = t - off, wind = lerpV(REST4, WIND, Math.min(1, a));
  if (tt < b0 - .6) return REST4; if (tt < b0 - .12) return lerpV(REST4, wind, sm(b0 - .6, b0 - .12, tt));
  const u = (((tt - b0) / PERIOD) % 1 + 1) % 1;
  if (u < .12) return lerpV(STRIKE, lerpV(STRIKE, wind, .25), sm(0, .12, u)); if (u < .65) return lerpV(lerpV(STRIKE, wind, .25), wind, sm(.12, .65, u)); if (u < .78) return wind; return lerpV(wind, STRIKE, sm(.78, 1, u) ** 2);
};
const kitOf = {};
for (const f of guards) { kitOf[f.name] = SW.swordKit(f, { hand: 'R', shield: true }); if (f.props?.shield) f.props.shield.visible = true; const sw = f.props?.sword ?? f.props?.weapon; if (sw) sw.visible = true; }
const braced = f => kitOf[f.name].takes.braced;
const HIP = Object.fromEntries(guards.map(f => [f.name, A.carryArm(f, A.posesFor(f).restStand ?? A.POSES.restStand, 'hip')]));
const restOf = f => { const c = HIP[f.name]; return Array.isArray(c.armR) && c.armR.length >= 3 && Number.isFinite(c.elbowR) ? [c.armR[0], c.armR[1], c.armR[2], c.elbowR] : [1.5, 0, .1, .3]; };
const rollOf = i => E.BEAT0 + E.ROLL * (RING_A[i] - RING_A[0]) / (RING_A[11] - RING_A[0]);
const beatPose = (f, i, t) => { const sa = swordArm(i, t, rollOf(i), 1, restOf(f)), c = HIP[f.name]; return A.addPose(A.addPose(A.addPose(idle[f.name](t), braced(f)), c.wristR !== undefined ? { wristR: c.wristR } : {}), { armR: [sa[0], sa[1], sa[2]], elbowR: sa[3] }); };
const POSE = {};
guards.forEach((g, i) => { POSE[g.name] = (f, t) => stand(f, ringMark(i), t < rollOf(i) - .7 ? A.addPose(A.addPose(idle[f.name](t), braced(f)), HIP[f.name]) : beatPose(f, i, t), t); });
for (const n of ['galen', 'bors']) POSE[n] = (f, t) => stand(f, altarMark(n), idle[n](t), t);
POSE.envoy = (f, t) => stand(f, altarMark('envoy', NORTH), idle.envoy(t), t);

// ---- the banners in the bearers' fists (clip 23's, upright in the right fist) and their dip: each bearer's straight arm brings the pole forward toward the altar, the pole the blade of BODY S7's one line
const banner = (hand, cloth, trim) => { const g = new T.Group(); g.name = 'banner'; g.userData.hold = 'upright'; g.position.y = -.25; hand.add(g);
  const part = (sz, p, c) => { const m = new T.Mesh(new T.BoxGeometry(...sz), new T.MeshLambertMaterial({ color: c, side: T.DoubleSide })); m.position.set(...p); m.castShadow = true; g.add(m); return m; };
  part([.06, 4.3, .06], [0, 1.35, 0], 0x6b4a2a); part([.07, .1, .07], [0, 3.58, 0], 0xd8b040); part([.06, .06, .96], [0, 3.38, 0], 0x6b4a2a); part([.03, 1.5, .9], [0, 2.6, 0], cloth); part([.035, .34, .9], [0, 2.7, 0], trim); return g; };
bearers.forEach((b, i) => banner(b.handR, ...REALM_CLOTH[REALMS[i]]));
const armKeys = (q, ks) => Object.fromEntries(ks.filter(k => q[k] !== undefined).map(k => [k, q[k]]));
const UPR = { armR: [.42, .1, 0], elbowR: 1.25 };                       // a pole upright at the hip, the forearm up (the cast page's hold)
const DIP = bearers.map((b, i) => { const a = BEAR_A[i], d = [-cos(a), -sin(a)];      // toward the altar
  const s = SW.armed(b, A.POSES.restStand, { toward: [d[0] * .7, .5, d[1] * .7], extend: .98, blade: [d[0] * .62, .78, d[1] * .62], side: 'R' }); return armKeys(s, ['armR', 'elbowR', 'wristR']); });
const mixK = (a, b, k) => (Array.isArray(b) ? b.map((v, i) => lerp(Array.isArray(a) ? a[i] ?? 0 : 0, v, k)) : lerp(typeof a === 'number' ? a : 0, b, k));
const dipPose = (i, t) => { const k = sm(E.DIP0[i], E.DIP0[i] + .55, t), d = DIP[i]; return k < .01 ? UPR : { armR: mixK(UPR.armR, d.armR, k), elbowR: mixK(UPR.elbowR, d.elbowR, k), ...(d.wristR ? { wristR: mixK(0, d.wristR, k) } : {}) }; };
bearers.forEach((b, i) => { POSE[b.name] = (f, t) => stand(f, bearMark(i), A.addPose(idle[f.name](t), dipPose(i, t)), t); });

// ================================================================== Haldor: the bow (the red bow card of the tray, in his right fist from the first frame), BODY S7's salute at the sun
const TRAY = sets.tray;
const bowCard = (() => { let c = null; TRAY.group.traverse(o => { if (o.isMesh && o.geometry?.type === 'PlaneGeometry' && o.material?.color?.getHex?.() === 0xd05a4a) c = o; }); return c; })();
if (!bowCard) console.error('clip01: no red bow card on the tray');
if (bowCard) { bowCard.material = bowCard.material.clone(); bowCard.material.color.setHex(0xff4634); if (bowCard.material.emissive) { bowCard.material.emissive.setHex(0xc81e10); bowCard.material.emissiveIntensity = .85; } }
const BOWS = { held: 2.4, sky: 3.0 };
const bowAt = t => {
  if (!bowCard) return;
  if (bowCard.parent !== haldor.handR) { haldor.handR.add(bowCard); bowCard.rotation.set(0, PI / 2, -.5); bowCard.position.set(0, -.12, .06); }
  bowCard.scale.setScalar(lerp(BOWS.held, BOWS.sky, sm(E.RAISE, E.RAISE + .6, t))); bowCard.visible = true;
};
{ stand(haldor, altarMark('haldor'), idle.haldor(0), 0); haldor.updateMatrixWorld(true); const sh = haldor.armR.getWorldPosition(V(0, 0, 0));      // (read his shoulder where he stands: read at the world's origin, the salute pointed sideways)
  const up = V(sh.x + .06, sh.y + 1.2, sh.z + .12), hand = { palm: 'fwd' };
  const HOLD = Math.round((S.title - E.RAISE) * FPS);      // (the arm stays at the sky to the smash cut)
  const keys = [{ f: 0, rest: true }, { f: 14, world: up, ease: 'inout', hand }, { f: HOLD, world: up, hand }, { f: HOLD + 16, arm: CARRY, ease: 'inout' }];
  const body = [{ f: -6, v: {} }, { f: 8, v: { lean: -.07, spine: -.05, headPitch: -.22, twist: -.05 }, ease: 'inout' }, { f: HOLD, v: { lean: -.07, spine: -.05, headPitch: -.22, twist: -.05 } }, { f: HOLD + 18, v: {}, ease: 'inout' }];
  PF.haldor.add(E.RAISE, { R: keys, body, marks: { end: HOLD + 16 }, frames: HOLD + 16 }); }
POSE.haldor = (f, t) => { figAt(f, altarMark('haldor'), PF.haldor, idle.haldor(t), t); };

// ---- the PING: the low sun catches the buckle's gold plate (clip 3's glint: an additive sprite on the plate, a quick flare and a slow fall)
const spriteTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,248,220,1)'); r.addColorStop(.25, 'rgba(255,214,140,.7)'); r.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx; })();
const pingS = new T.Sprite(new T.SpriteMaterial({ map: spriteTex, blending: T.AdditiveBlending, depthTest: true, depthWrite: false, transparent: true })); pingS.frustumCulled = false; scene.add(pingS); pingS.visible = false;
const plate = haldor.props?.buckle?.getObjectByName('gold buckle') ?? (() => { let o = null; haldor.traverse(x => { if (!o && x.name === 'gold buckle') o = x; }); return o; })();
if (!plate) console.error('clip01: no gold buckle on Haldor');
function glint(t) { const d = t - E.PING, f = d < -.05 ? 0 : d < .1 ? sm(-.05, .1, d) : Math.exp(-(d - .1) / .3); pingS.visible = f > .01 && !!plate;
  if (plate && pingS.visible) { haldor.updateMatrixWorld(true); const p = plate.getWorldPosition(V(0, 0, 0)); pingS.position.copy(p).add(V(-.12, .03, .14)); pingS.scale.setScalar(.55 * f + .06); pingS.material.opacity = min(.85, f); } }

// ================================================================== which figures are in which shot
const RINGG = guards.map(g => g.name), BR = bearers.map(b => b.name), TR = ['haldor', 'galen', 'bors'];
const VIS = { ring: [...RINGG.filter((_, i) => i % 3 !== 1), ...BR.slice(0, 4), 'haldor'], envoy: ['envoy', 'haldor'], haldorF: ['haldor', 'envoy'], hero: ['haldor', 'galen', 'bors'], buckle: ['haldor'], swords: [...RINGG, ...BR.slice(0, 3)],
  ringA: [...RINGG, ...BR], banners: [...RINGG.slice(0, 6), ...BR], wide: [...RINGG.filter(n => !['g1', 'g4', 'g7', 'g10'].includes(n)), ...BR, ...TR], title: [] };
function bodiesAt(t) {
  const nm = shotAt(t).name, vis = new Set(VIS[nm] ?? []);
  for (const f of cast) f.visible = false; TRAY.group.visible = false; pingS.visible = false;
  sets.bannersAt(t); bowAt(t);
  for (const n of vis) { const f = byName[n]; if (f) POSE[n]?.(f, t); }
  if (vis.has('haldor')) glint(t);
}

// ================================================================== the faces
const actors = { haldor, galen, bors, envoy };
const toH = () => headOf(haldor), toE = () => headOf(envoy);
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'resolve', galen: 'calm', bors: 'resolve', envoy: 'calm' },
  beats: [{ who: 'haldor', t: S.haldorF + .1, emotion: 'notice', amount: .7, look: toE }, { who: 'haldor', t: E.RAISE - .2, emotion: 'joy', amount: .85, look: () => headOf(haldor).add(V(0, 1.5, 3)) }, { who: 'galen', t: E.RAISE, emotion: 'smile', amount: .5 }, { who: 'bors', t: E.RAISE + .1, emotion: 'joy', amount: .8 }],
  lines: LINES.map(l => ({ ...l, to: 'haldor', emotion: 'resolve', amount: .6, after: 'calm' })) });
const FACES = { ring: [], envoy: ['envoy'], haldorF: ['haldor'], hero: ['haldor', 'galen', 'bors'], buckle: [], swords: [], ringA: [], banners: [], wide: [], title: [] };
function applyFaces(t, names) { const on = names.filter(n => actors[n]?.visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); }

// ================================================================== the lenses
const fixed = (pos, look, fov, rate = .012, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
// CROWD S1 `standArc`: from inside the ring, turning with the arc, the look carried up to the banners
const outCam = (a0, a1, from, len) => t => { const k = sm(from, from + len, t), a = lerp(a0, a1, k) * PI / 180; return { pos: P(cos(a) * 5.4, PY + 1.15, sin(a) * 5.4), look: P(cos(a) * RING_R, PY + 1.05, sin(a) * RING_R), fov: 38, roll: .03 }; };      // (CROWD S1 from the middle of the ring, looking outward at the men: a sweep from one group to the next)
const ringCam = (a0, a1, from, len, ly = PY + 2.7, pr = 7.4) => t => { const k = sm(from, from + len, t), a = lerp(a0, a1, k) * PI / 180, da = 20 * PI / 180; return { pos: P(cos(a - da) * pr, PY + 1.4, sin(a - da) * pr), look: P(cos(a + da * .6) * RING_R, ly, sin(a + da * .6) * RING_R), fov: 50, roll: 0 }; };
const heroCamAt = (t0, s0 = 1) => t => { const n = clamp((t - t0) * FPS, 0, 38), size = s0 + (1.5 - s0) * sm(0, 38, n), d = 5.4 / size; return { pos: P(-1.7 * d / 4.6, ALT + .5, .2 + d), look: P(.1, ALT + 2.45, .2), fov: 58, roll: 0 }; };      // (CAM S4 `hero`: from his knee, frontLeft x .2, fov 56, the push 1.0 to 1.5 in 38 frames)
const answerCam = t => { const k = clamp((t - S.swords) / 2.4), a = (-22 - 4 * k) * PI / 180, la = (-50 + 4 * k) * PI / 180; return { pos: P(cos(a) * 8.6, PY + .75, sin(a) * 8.6), look: P(cos(la) * RING_R, PY + 1.55, sin(la) * RING_R), fov: 40, roll: .09 }; };      // (CAM S5 `answer`: his men from the shin, tilted 7 degrees, a dolly across them)
// the bearers from below, panning along them as they dip: the look goes from the first bearer's angle to the third's
const dipCam = t => { const k = sm(S.banners + .2, S.banners + 2.1, t), a = lerp(-100, -52, k) * PI / 180, pa = a - 34 * PI / 180; return { pos: P(cos(pa) * 2.6, ALT + 1.0, sin(pa) * 2.6), look: P(cos(a) * BEAR_R, PY + 2.1, sin(a) * BEAR_R), fov: 46, roll: .03 }; };      // (two or three bearers in frame from a lens inside the arc, a little off their line so each pole is seen in profile as it falls)
const CAMS = {
  ring: outCam(-135, -48, S.ring, 2.6),
  envoy: () => ({ pos: P(1.7, ALT + 1.55, -.15), look: P(0, ALT + 1.85, 1.7), fov: 32, roll: 0 }),      // (FACIAL S3c: over the listener's shoulder, further back: the Envoy's whole head, Haldor a soft shoulder at the edge)
  haldorF: s3Lens('listens', P(0, ALT + 1.62, .2), P(0, ALT + 1.62, 1.7), { from: S.haldorF, side: 1, dist: 3.2 }),      // (FACIAL S3b: the listener's reaction held, the slow push)
  hero: heroCamAt(S.hero),
  buckle: fixed(P(-.95, ALT + 1.12, 1.7), P(0, ALT + 1.08, .2), 34, .02, S.buckle),
  swords: answerCam,
  ringA: ringCam(10, -62, S.ringA, 2.6, PY + 1.9, 9.0),
  banners: dipCam,
  wide: truck(fixed(P(3.4, PY + 9.8, 25), P(.2, PY + 2.0, 1.5), 48, 0, S.wide), { from: S.wide, up: .3, along: .15, pan: 0 }),      // (CAM S3 `crowd`: from above the pillar tops and a little east, so no pillar stands before the altar)
  title: () => ({ pos: P(0, PY + 6.8, 26), look: P(0, PY + 3.0, 0), fov: 46, roll: 0 }),
};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { if (stage.camera.near !== .3) { stage.camera.near = .3; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));
const SUBJ = { ring: [guards[2], bearers[1]], envoy: [envoy], haldorF: [haldor], hero: [haldor], buckle: [haldor], swords: [guards[2], guards[5]], ringA: [guards[7], guards[10]], banners: [bearers[1], bearers[2]], wide: [], title: [] };
const CLOSE = ['envoy', 'haldorF', 'hero', 'buckle'];
const SUN_GOLD = { dir: [-.5, .36, .6], color: '#ffc884', intensity: 1.9, shadow: .9, soft: .05 };
const EXPO = { ring: 1.15, swords: 1.15, ringA: 1.15, banners: 1.15, wide: 1.1 };
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: SUN_GOLD, subject: SUBJ[sh.name], sources: sets.lightSources, close: CLOSE.includes(sh.name), exposure: EXPO[sh.name] ?? 1.2 } })));
const directors = { suncrown: t => { bodiesAt(t); applyFaces(t, FACES[shotAt(t).name] ?? []); sets.light(); }, title: t => { for (const f of cast) f.visible = false; pingS.visible = false; sets.light(); } };

// ---- the title card over black (a smash cut from the cheer: no fade at the seam; the card itself fades in .7 s), as the old clip 1's
function overlay(ink, t) {
  if (t < S.title - 1e-6) return;
  ink.fillStyle = '#000'; ink.fillRect(0, 0, 1280, 720);
  const k = clamp(Math.min((t - E.TITLE) / .7, (END - t) / .4)); if (k <= 0) return;
  ink.save(); ink.globalAlpha = k; ink.textAlign = 'center'; ink.textBaseline = 'alphabetic'; ink.fillStyle = '#f3e7c8'; ink.shadowColor = 'rgba(0,0,0,.6)'; ink.shadowBlur = 6;
  const SER = (px, it = false) => `${it ? 'italic ' : ''}${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  ink.font = SER(64, true); ink.fillText('The Age of Broken Blocks', 640, 290);
  ink.font = SER(32); ink.fillText('Episode 3 · The First Hegemon', 640, 352);
  ink.font = CJK(34); ink.fillText('破碎方块纪元 · 第三集 · 第一霸主', 640, 420);
  ink.font = SER(22); ink.fillText('Based on real history of ancient China', 640, 482); ink.font = CJK(20); ink.fillText('取材自中国古代的真实历史', 640, 516);
  ink.restore();
}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 301, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { stage, sets, haldor, envoy, bors, galen, guards, bearers, bodiesAt, bowCard, plate, DIP, altarMark, ringMark, bearMark, pingS, rollOf } });
