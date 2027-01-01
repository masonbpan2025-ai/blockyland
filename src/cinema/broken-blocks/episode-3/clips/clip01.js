import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { pushIn } from '../../../cineShots.js';
import { s3Lens } from './skillLens.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as SW from '../../../cineSwordFight.js';
import * as K from './common.js';
import FILES from '../../../../../outputs/broken-blocks/episode 3 - The First Hegemon/trailer/c1.js';
import { loadFootage } from './clip00/footage.js';
import { emptier } from './clip00/sets.js';
import { makeSets } from './clip22/sets.js';
import { REALM_CLOTH } from './clip22/sets.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip01/openTimeline.js';
import { MIX, SOUND, trailerMix } from './clip00/score.js';
import { HOLD, makeBowKit } from './bowKit.js';
import { createSuncrownHost } from './suncrownHost.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 1, the second half of the trailer (NOTES B-21, 2026-12-21; the user: study the trailer, "re-make the cold open part (clip0 and clip1)"): the stop (the decree, and under its words what the peace cost), the climax (the bow into the sun,
// the swords on the shields), the burst of footage, black, the title card. Its cuts are in clip00/trailer.js, its footage is drawn by clip00/capture.mjs, its sound is the second half of clip00/score.js's one mix. The Suncrown staging below (cast,
// marks, light, the bow, the beat on the boards) is B-19's, unchanged, because clip 25's ending follows it: only lenses, cuts and timing are new, and the bearers no longer dip (no shot has the time). B-19's page is kept as clip01-open19.js.
// B-19: the cold open ( 2026-12-21; STORY P.1-P.2), the speed process, at Suncrown Bluff: clip 22's set, imported unchanged, and clip 23's staging, cast and light, copied here (clip 23's file is a page, not a module). The ring of the six realms'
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

const story = { id: 'broken-blocks-3-clip01', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Cold Open', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.hero + 1.5, duration: END, fps: FPS, lines: LINES,
  labels: [] };      // (a trailer names nobody: the decree does)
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

// ---- the banners in the bearers' fists (clip 23's, upright in the right fist)
const HANG = .06;      // (B-27, 2026-12-21, the user: "the flags are stuck inside the poles": the crossbar, the cloth and its trim hang beside the pole, .06 m to the bearer's right, the side `ringA` sees; they stood on its centre)
const banner = (hand, cloth, trim) => { const g = new T.Group(); g.name = 'banner'; g.userData.hold = 'upright'; g.position.y = -.25; hand.add(g);
  const part = (sz, p, c) => { const m = new T.Mesh(new T.BoxGeometry(...sz), new T.MeshLambertMaterial({ color: c, side: T.DoubleSide })); m.position.set(...p); m.castShadow = true; g.add(m); return m; };
  part([.06, 4.3, .06], [0, 1.35, 0], 0x6b4a2a); part([.07, .1, .07], [0, 3.58, 0], 0xd8b040); part([.06, .06, .96], [HANG, 3.38, 0], 0x6b4a2a); part([.03, 1.5, .9], [HANG, 2.6, 0], cloth); part([.035, .34, .9], [HANG, 2.7, 0], trim); return g; };
bearers.forEach((b, i) => banner(b.handR, ...REALM_CLOTH[REALMS[i]]));

const UPR = { armR: [.42, .1, 0], elbowR: 1.25 };                       // a pole upright at the hip, the forearm up (the cast page's hold)

bearers.forEach((b, i) => { POSE[b.name] = (f, t) => stand(f, bearMark(i), A.addPose(idle[f.name](t), UPR), t); });

// ================================================================== Haldor: the bow (the red bow card of the tray, in his right fist from the first frame), BODY S7's salute at the sun
const TRAY = sets.tray;
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const bowCard = (() => { let c = null; TRAY.group.traverse(o => { if (o.isMesh && o.geometry?.type === 'PlaneGeometry' && o.material?.color?.getHex?.() === 0xd05a4a) c = o; }); return c; })();
if (!bowCard) console.error('clip01: no red bow card on the tray');
if (bowCard) { bowCard.material = bowCard.material.clone(); bowCard.material.color.setHex(0xff4634); if (bowCard.material.emissive) { bowCard.material.emissive.setHex(0xc81e10); bowCard.material.emissiveIntensity = .85; } }
// B-29 (2026-12-21): the dragon bow of redBow.js in his fist. One switch: 'card' brings the tray's old red card back. The dragon bow never changes size.
const BOW = 'dragon';
const BOWS = { held: 2.4, sky: 3.0 };
const bowAt = t => {
  if (BOW !== 'card' || !bowCard) return;
  if (bowCard.parent !== haldor.handR) { haldor.handR.add(bowCard); bowCard.rotation.set(0, PI / 2, -.5); bowCard.position.set(0, -.12, .06); }
  bowCard.scale.setScalar(lerp(BOWS.held, BOWS.sky, sm(E.RAISE, E.RAISE + .6, t))); bowCard.visible = true;
};
{ stand(haldor, altarMark('haldor'), idle.haldor(0), 0); haldor.updateMatrixWorld(true); const sh = haldor.armR.getWorldPosition(V(0, 0, 0));      // (read his shoulder where he stands: read at the world's origin, the salute pointed sideways)
  const up = V(sh.x + .06, sh.y + 1.2, sh.z + .12), hand = { palm: 'fwd' };
  const HOLD = Math.round((S.title - E.RAISE) * FPS);      // (the arm stays at the sky to the smash cut)
  const keys = [{ f: 0, rest: true }, { f: 14, world: up, ease: 'inout', hand }, { f: HOLD, world: up, hand }, { f: HOLD + 16, arm: CARRY, ease: 'inout' }];
  const body = [{ f: -6, v: {} }, { f: 8, v: { lean: -.07, spine: -.05, headPitch: -.22, twist: -.05 }, ease: 'inout' }, { f: HOLD, v: { lean: -.07, spine: -.05, headPitch: -.22, twist: -.05 } }, { f: HOLD + 18, v: {}, ease: 'inout' }];
  PF.haldor.add(E.RAISE, { R: keys, body, marks: { end: HOLD + 16 }, frames: HOLD + 16 }); }
// the dragon bow in his right fist: clips 22-25's own (bowKit.js: its size, its hold at the sky). At his side it lies along his leg, its upper head forward; as the arm goes up it turns upright over the fist. Out of the picture (the two faces) it is not drawn: only its sparks were seen
const kit = BOW === 'dragon' ? makeBowKit({ scene }) : null, dragon = kit?.bow ?? null, AT_SIDE = { along: [.10, .42, .90], back: [.12, .90, -.42] };
// the turn (2026-12-23): turned straight from one pose to the other, the bow's lower half went back through his sleeve while the arm rose (6.13-6.30 s, up to 12 cm). Its lower head now swings down past his knee, round in FRONT of the elbow (toward the lens), and out to his right:
// four poses, [frame after E.RAISE, along, back], a smooth curve through them; tried in node on his own limbs, frame by frame (EP/build-critic/trailer-B21/node-probe). It rests in clip 23's hold at 6.45 s, as before
const TURN = [[1, AT_SIDE.along, AT_SIDE.back], [7, [-.09, .90, -.43], [-.10, .54, -.84]], [9.7, [-.49, .75, -.44], [.24, .08, -.97]], [13.5, HOLD.sky.along, HOLD.sky.back]];
const turnAt = f => { let i = 0; while (i < TURN.length - 2 && f > TURN[i + 1][0]) i++; const p = TURN[max(0, i - 1)], a = TURN[i], b = TURN[i + 1], n = TURN[min(TURN.length - 1, i + 2)], w = b[0] - a[0], u = clamp((f - a[0]) / w), u2 = u * u, u3 = u2 * u;
  const at = j => a[j].map((v, c) => { const ma = i ? (b[j][c] - p[j][c]) / (b[0] - p[0]) * w : 0, mb = i < TURN.length - 2 ? (n[j][c] - v) / (n[0] - a[0]) * w : 0; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * ma + (3 * u2 - 2 * u3) * b[j][c] + (u3 - u2) * mb; }); return { along: at(1), back: at(2) }; };
const dragonAt = t => { if (!kit) return; if (['envoy', 'haldorF'].includes(shotAt(t).name)) { kit.hide(); return; } kit.hold(haldor, turnAt((t - E.RAISE) * 30)); dragon.update(t); };
POSE.haldor = (f, t) => { figAt(f, altarMark('haldor'), PF.haldor, idle.haldor(t), t); dragonAt(t); };

// ---- the PING: the low sun catches the buckle's gold plate (clip 3's glint: an additive sprite on the plate, a quick flare and a slow fall)
const spriteTex = (() => { const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = (x + .5) / N * 2 - 1, v = (y + .5) / N * 2 - 1, r = Math.hypot(u, v), edge = max(0, 1 - r) ** 1.5, ray = (a, b) => Math.exp(-Math.abs(b) * 46) * max(0, 1 - Math.abs(a)) ** 2.2;
    const a = min(1, 1.1 * Math.exp(-r * r * 90) + .30 * Math.exp(-r * 7) * edge + .85 * (ray(u, v) + ray(v, u))), j = (y * N + x) * 4; im.data[j] = 255; im.data[j + 1] = 236; im.data[j + 2] = 190; im.data[j + 3] = a * 255; }
  g.putImageData(im, 0, 0); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx; })();
const pingS = new T.Sprite(new T.SpriteMaterial({ map: spriteTex, blending: T.AdditiveBlending, depthTest: true, depthWrite: false, transparent: true })); pingS.frustumCulled = false; scene.add(pingS); pingS.visible = false;
const plate = haldor.props?.buckle?.getObjectByName('gold buckle') ?? (() => { let o = null; haldor.traverse(x => { if (!o && x.name === 'gold buckle') o = x; }); return o; })();
if (!plate) console.error('clip01: no gold buckle on Haldor');
function glint(t) { const d = t - E.PING, f = d < -.05 ? 0 : d < .1 ? sm(-.05, .1, d) : Math.exp(-(d - .1) / .3); pingS.visible = f > .01 && !!plate;
  if (plate && pingS.visible) { haldor.updateMatrixWorld(true); const p = plate.getWorldPosition(V(0, 0, 0)); pingS.position.copy(p).add(V(-.12, .03, .14)); pingS.scale.setScalar(.95 * f + .1); pingS.material.opacity = min(1, f); } }

// ================================================================== which figures are in which shot
const RINGG = guards.map(g => g.name), BR = bearers.map(b => b.name), TR = ['haldor', 'galen', 'bors'];
const VIS = { envoy: ['envoy', 'haldor'], haldorF: ['haldor', 'envoy'], hero: ['haldor'], ping: ['haldor'], swords: [...RINGG, ...BR.slice(0, 3)], ringA: [...RINGG, ...BR], wide: [...RINGG, ...BR, ...TR] };
function bodiesAt(t) {
  const nm = shotAt(t).name, vis = new Set(VIS[nm] ?? []);
  for (const f of cast) f.visible = false; TRAY.group.visible = false; pingS.visible = false;
  sets.bannersAt(t); bowAt(t);
  for (const n of vis) { const f = byName[n]; if (f) POSE[n]?.(f, t); }
  if (vis.has('haldor')) glint(t);
  envoy.traverse(o => { if (o.isMesh && (o.userData.shade ??= o.castShadow)) o.castShadow = nm !== 'haldorF'; });      // (Haldor's close-up: the low sun stands behind the Envoy, and his hat's hard shadow cut across the listener's cheek and eye)
}

// ================================================================== the faces
const actors = { haldor, galen, bors, envoy };
const toH = () => headOf(haldor), toE = () => headOf(envoy);
const PRIDE = { lidU: 0, lidL: 0, browY: .3, browTilt: 6, mouthOpen: .25, mouthW: 2.4, smile: .8, teeth: 1, headPitch: .04, body: .5 };      // (joy with the eyes open: joy half shuts them, and a lord's bearing shuts them further)
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'resolve', galen: 'calm', bors: 'resolve', envoy: 'calm' },
  beats: [{ who: 'haldor', t: S.haldorF + .1, emotion: 'notice', amount: 1, look: toE }, { who: 'haldor', t: E.RAISE - .2, emotion: PRIDE, amount: 1, look: () => headOf(haldor).add(V(0, .7, 3)) }, { who: 'galen', t: E.RAISE, emotion: 'smile', amount: .5 }, { who: 'bors', t: E.RAISE + .1, emotion: 'joy', amount: .8 }],
  lines: LINES.map(l => ({ ...l, to: 'haldor', emotion: 'resolve', amount: .6, after: 'calm' })) });
const FACES = { envoy: ['envoy'], haldorF: ['haldor'], hero: ['haldor'] };
function applyFaces(t, names) { const on = names.filter(n => actors[n]?.visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); }

// ================================================================== the lenses
// (the study: a lens moves most in its first frames and eases into the picture; at the stop it hardly moves at all)
const out3 = (a, b, t) => { const k = clamp((t - a) / (b - a)); return 1 - (1 - k) ** 3; };
const answerCam = t => { const k = out3(S.swords, S.ringA, t), a = lerp(-10, -34, k) * PI / 180, la = lerp(-38, -52, k) * PI / 180; return { pos: P(cos(a) * lerp(7.4, 9.0, k), PY + lerp(1.5, .75, k), sin(a) * lerp(7.4, 9.0, k)), look: P(cos(la) * RING_R, PY + 1.55, sin(la) * RING_R), fov: 40, roll: lerp(.02, .11, k) }; };      // (CAM S5 `answer`: his men from the shin, tilted, a dolly in along them)
const ringCam = t => { const k = out3(S.ringA, S.wide, t), a = lerp(4, -46, k) * PI / 180, da = 20 * PI / 180; return { pos: P(cos(a - da) * 9, PY + lerp(1.0, 1.7, k), sin(a - da) * 9), look: P(cos(a + da * .6) * RING_R, PY + 1.9, sin(a + da * .6) * RING_R), fov: 50, roll: lerp(-.1, 0, k) }; };      // (CROWD S1: along the ring from inside it, past the men and the banners)
const heroCam = t => { const k = sm(S.hero + .03, S.hero + .5, t), g = out3(S.hero, S.ping, t); return { pos: P(...mix3([-.6, ALT + .95, 2.3], [-.7, ALT + .45, 1.8], k)), look: P(...mix3([-.2, ALT + 1.15, .2], [0, ALT + 2.12, .2], k)), fov: lerp(27, lerp(31.5, 30, g), k), roll: lerp(.05, 0, k) }; };      // (CAM S4 `hero`: the lens rides the bow: close on it at his side, up with it to the sky, and there it holds, from his right knee, his face, the straight arm and the whole bow; Galen and Bors stand 1.5 m to each side of him, out of the frame, and are not drawn: a dark strip of Galen's sleeve stood at the left edge for the first .2 s)
const wideCam = t => { const k = out3(S.wide, S.wide + 1.0, t); return { pos: P(...mix3([-13, PY + 3.6, 20], [-20, PY + 16, 33], k)), look: P(...mix3([0, PY + 2.6, 0], [0, PY + .5, 2.2], k)), fov: 46, roll: lerp(-.05, 0, k) }; };      // (CAM S3 `crowd`: up and back out of Qi's host until the altar, the torches and the six armies round them are seen)
const CAMS = {
  envoy: pushIn(() => ({ pos: P(1.7, ALT + 1.55, -.15), look: P(0, ALT + 1.85, 1.7), fov: 32 }), { from: S.envoy, rate: .02 }),      // (FACIAL S3c: over the listener's shoulder: the Envoy's whole head, Haldor a soft shoulder at the edge)
  haldorF: s3Lens('listens', P(0, ALT + 1.62, .2), P(0, ALT + 1.62, 1.7), { from: S.haldorF, side: 1, dist: 2.9 }),      // (FACIAL S3b: the listener's reaction held, the slow push)
  hero: heroCam,
  ping: t => { const k = out3(S.ping, S.ping + .4, t); return { pos: P(...mix3([-1.3, ALT + 1.2, 2.5], [-.95, ALT + 1.12, 1.75], k)), look: P(0, ALT + 1.08, .2), fov: 34, roll: 0 }; },
  swords: answerCam, ringA: ringCam, wide: wideCam,
};
const STILL = () => ({ pos: P(0, PY + 6.8, 26), look: P(0, PY + 3.0, 0), fov: 46, roll: 0 });      // (behind the footage and the cards nothing is drawn)
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { if (stage.camera.near !== .3) { stage.camera.near = .3; stage.camera.updateProjectionMatrix(); } return (CAMS[shot.name] ?? STILL)(t, k); } }));
const SUBJ = { envoy: [envoy], haldorF: [haldor], hero: [haldor], ping: [haldor], swords: [guards[2], guards[5]], ringA: [guards[7], guards[10]] };
const CLOSE = ['envoy', 'haldorF', 'hero', 'ping'];
const SUN_GOLD = { dir: [-.5, .36, .6], color: '#ffc884', intensity: 1.9, shadow: .9, soft: .05 };
const EXPO = { swords: 1.15, ringA: 1.15, wide: 1.1 };
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: SUN_GOLD, subject: SUBJ[sh.name] ?? [], sources: sets.lightSources, close: CLOSE.includes(sh.name), exposure: EXPO[sh.name] ?? 1.2 } })));
// the six realms' hosts round the bluff (B-32, 2026-12-21: suncrownHost.js, one module for clips 1 and 22-25): their swords go up as the ring answers, as in clip 23
const host = await createSuncrownHost({ stage, scene, sets, makeFigure: mk });
const film = await loadFootage(FILES, SHOTS, FPS), empty = emptier(scene);
const behind = () => { host.hide(); for (const f of cast) f.visible = false; pingS.visible = false; empty(true); };
const directors = { suncrown: t => { empty(false); bodiesAt(t); applyFaces(t, FACES[shotAt(t).name] ?? []); sets.light(); host.at(t, { raise: E.BEAT0, pump: [[E.BEAT0 + 1.2, END + 5]] }); }, film: behind, black: behind, title: behind };

// ---- the footage, the black, and the title card: today's text (the old clip 1's), standing on black and growing 4 % while it stands
function overlay(ink, t) {
  const s = shotAt(t); if (s.kind === 'live') return; if (s.kind === 'film') { film.draw(ink, s, t); return; }
  ink.fillStyle = '#000'; ink.fillRect(0, 0, 1280, 720); if (s.kind !== 'title') return;
  const k = clamp(Math.min((t - E.TITLE) / .25, (END - t) / .4)); if (k <= 0) return;
  const g = 1 + .04 * (t - E.TITLE) / (END - E.TITLE);
  ink.save(); ink.translate(640, 390); ink.scale(g, g); ink.translate(-640, -390); ink.globalAlpha = k; ink.textAlign = 'center'; ink.textBaseline = 'alphabetic'; ink.fillStyle = '#f3e7c8'; ink.shadowColor = 'rgba(0,0,0,.6)'; ink.shadowBlur = 6;
  const SER = (px, it = false) => `${it ? 'italic ' : ''}${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  ink.font = SER(64, true); ink.fillText('The Age of Broken Blocks', 640, 290);
  ink.font = SER(32); ink.fillText('Episode 3 · The First Hegemon', 640, 352);
  ink.font = CJK(34); ink.fillText('破碎方块纪元 · 第三集 · 第一霸主', 640, 420);
  ink.font = SER(22); ink.fillText('Based on real history of ancient China', 640, 482); ink.font = CJK(20); ink.fillText('取材自中国古代的真实历史', 640, 516);
  ink.restore();
}

dragonAt(E.RAISE); compactCast(cast, { skipHidden: true });      // (the bow is in his hand before the figures are compacted; its own parts stay as they are)

const soundtrack = (opts = {}) => trailerMix(1, opts);
await director.mount({ shots: litShots, light: (site, t) => { if (site === 'suncrown') { empty(false); sets.light(site, t); } }, directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { stage, sets, host, haldor, envoy, bors, galen, guards, bearers, bodiesAt, bowCard, dragon, plate, film, altarMark, ringMark, bearMark, pingS, rollOf } });
