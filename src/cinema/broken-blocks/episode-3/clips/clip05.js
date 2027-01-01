import '../../../cineCanvas.js';
import * as T from 'three';
import { carriedBanner } from './banner.js';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { createBake } from '../../../cineBake.js';
import { faceScript, EMOTIONS as EMO } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as AR from '../../../cineArchery.js';
import * as SW from '../../../cineSwordFight.js';
import { framedShot, frameFor, pushIn, shotKind } from '../../../cineShots.js';
import * as CS from '../../../cineCrowdShots.js';
import * as EC from '../../episode-2/cast.js';
import { leafAngle } from '../../episode-1/clips/clip16/gate.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as K from './common.js';
import { keepFaceSteps } from './faceSteps.js';
import { mixClip } from './sound.js';
import { createYanBattle } from './yanBattle/world.js';
import { createKit, emptyHands } from './yanBattle/kit.js';
import { makeField, LIGHT_BLIZZARD, LIGHT_DAWN, SUN, GY } from './yanBattle/field.js';
import { GATE, RAM_HIT } from './clip02/sets.js';
import { E as E2, S as S2 } from './clip02/timeline.js';
import { CUT, E, END, FPS, FRAMES, LINES, S, mOf, T_SHOT } from './clip05/timeline.js';
import { MIX, makeSound } from './clip05/sound.js';
export { END, FPS, FRAMES, LINES, S, MIX };
export const SHOTS = CUT;
// Clip 5 (PLAN row 4b, I.3 The Hammer and the Anvil, its second part). The battle is the hammer-and-anvil test's own (yanBattle/, as clips 3 and 4): its whole
// world in ONE group on the snow before Yan's south gate, turned -90 degrees. The champions' pass and the cavalry's meeting are the test's S12-S23 at its own
// seconds and lenses (`testLens`); three shots are the clip's own, each a parallel cut at the test's seconds: Bors at the hammer's head while the volley lands
// (`borsReady`), the raiders' champion spurring at him (`rcOut`), the raider horse spurring at the hammer (`rdCharge`). No line: the battle's own sound. Every
// shot is marked (clip05/ANNOTATED_STORY.md, `Mark` column).
const F = await makeField();
const { sets, stage, scene, mg, place, camW } = F;
const { PI, sin, min, max } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => F.at(x, y, z);
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const NORTH = 0, SOUTH = PI;
const gy0 = sets.groundY;
const GW = {};
const gyW = (x, z) => GW[`${x},${z}`] ??= gy0(x, z);

// ================================================================== clip 2's breach (clip 3's marks): seen only in the flash; posed every frame where clip 3 left them
const AARON = [95.5, -63.8], LOCKS = [[96.4, -62.5], [97.4, -62.5], [95.4, -62.5]];
const CHIEF_AT = [102.0, -54.6], RAIDER_AT = [96.0, -55.3], RB_AT = [91.8, -54.8], RC_AT = [89.4, -55.8];
const RAM_Z = RAM_HIT + 7.0, CREW_X = [GATE.x - 2.15, GATE.x - 2.15, GATE.x + 2.15, GATE.x + 2.15], CREW_DZ = [.2, 1.9, .2, 1.9];
for (const p of [AARON, ...LOCKS, CHIEF_AT, RAIDER_AT, RB_AT, RC_AT, ...CREW_X.map((x, i) => [x, RAM_Z + CREW_DZ[i]]), [GATE.x, RAM_Z]]) gyW(...p);
const mk = (id, name) => K.makeFigure(id, { name });
const [raider, raiderB, raiderC, g0, g1, g2, c0, c1, c2, c3, bear1, bear2] = await Promise.all([mk('raiderVindicator0', 'board'), mk('raiderVindicator0', 'raiderB'), mk('raiderPillager0', 'raiderC'),
  mk('yanScout1', 'g0'), mk('yanScout1', 'g1'), mk('yanScout1', 'g2'), mk('raiderVindicator0', 'crew0'), mk('raiderVindicator0', 'crew1'), mk('raiderVindicator0', 'crew2'), mk('raiderVindicator0', 'crew3'),
  mk('qiSwordsman0', 'bear1'), mk('qiSwordsman0', 'bear2')]);
const aaron = await (async () => { const entry = { ...CAST.find(e => e.id === 'aaronBarefoot') }; delete entry.archer; const { figure } = await buildEntry(entry); figure.name = 'aaron'; return figure; })();
for (const k of ['sword', 'weapon', 'spear', 'shield', 'bow']) if (aaron.props?.[k]) aaron.props[k].visible = false;
EC.realmShield(raider, { plankColor: '#3a2a22', plankDark: '#241812', trimColor: '#9a9aa2', rimEdgeColor: '#4a4a52' });   // (no arrow in it yet: clip 2's wide2 is before Aaron's shot)
const guards = [g0, g1, g2], crew = [c0, c1, c2, c3], GATE_PARTY = [raider, raiderB, raiderC, ...crew], BEARERS = [bear1, bear2];
const kits = guards.map(g => SW.swordKit(g, { hand: 'R', shield: true }));
// the two bearers behind Haldor: Qi's anchor banner (azure) and the Emperor's crimson standard, upright in the right fist (clip 3's, clip 8's grip: INVENTIONS I-11)
for (const f of BEARERS) emptyHands(f);
const banner = (hand, cloth, trim) => carriedBanner(hand, cloth, trim, { turn: PI / 4 });      // (the shared banner.js: bar and cloth beside the pole, B-27)
banner(bear1.handR, 0x1e5fbf, 0xd8b040); banner(bear2.handR, 0xb02020, 0xd8b040);
const ARMK = ['armR', 'elbowR', 'wristR'];
const upOf = (f, i) => { const s = SW.armed(f, A.POSES.restStand, { toward: [.08 + .02 * (i % 3), 1, .12], extend: .98, blade: [0, 1, 0], side: 'R' }); return Object.fromEntries(ARMK.filter(n => s[n] !== undefined).map(n => [n, s[n]])); };
const UPS = BEARERS.map(upOf);
const BEAR_AT = [[-30.0, -4.0], [-31.5, 4.0]];   // (the test's coordinates, behind Haldor's mark (-27.5, 0), either side: clip 3's round-02 marks)
const MINE = [aaron, ...guards, ...GATE_PARTY];

// ================================================================== the test's world, with the episode's people (yanBattle/: as clips 3 and 4)
const story = { id: 'broken-blocks-3-clip05', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Hammer and the Anvil', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.champPass + .3, duration: END, fps: FPS, lines: LINES, labels: [] };
let D = null, NOW = 0;
const yanGround = stage.groundAt;
stage.groundAt = () => GY;   // (the director's ground is the test's, in the group's coordinates; the clip's own people in Yan are always given their y)
const kit = createKit();
// Bors stands at the joust's start before the test's champOut in his own shot (the world's `early('joust')`, as clip 4's roar); nobody's arm moves but the test's
const EARLY = { haldor: false, chief: false, joust: false, rdCharge: false };
const W = await createYanBattle({ keepAll: true, testLens: () => T_SHOT[CUT.findLast(s => NOW >= s.at - 1e-6)?.id] ?? null, kit, stage: F.stage2, group: mg, root: scene, early: who => EARLY[who], makeDirector: async cast => { D = await createDirector({ story, stage, cast: [...cast, ...MINE, ...BEARERS], audioDir: K.AUDIO_DIR }); return D; } });
stage.groundAt = yanGround;
for (const a of [...W.ALL_FIGS, ...BEARERS]) mg.add(a);
place(true);
const { haldor, chief, JQ } = W;
const act = (f, w, t, q = {}) => D.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .03, spine: .03, headPitch: .03 });
const lvl = p => ({ ...p, headRoll: 0, tilt: 0, headYaw: 0 });
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base: lvl(base), energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const CHIEF_CARRY = { armR: [.12, .5, 0], elbowR: .3 }, AXE_CARRY = { armR: [.42, .1, 0], elbowR: 1.25 };   // (clip 2's carries: the axe held out at his side; at the hip)
const BOWARM = { armL: [.3, -.3], elbowL: 1.55 };
const idle = { aaron: live(11, A.addPose(REST, { lean: .04 }), .02), chief: live(12, A.addPose(A.POSES.heroStand, CHIEF_CARRY), .02), raider: live(13, A.addPose(REST, { lean: .06, ...AXE_CARRY })),
  raiders: [live(14, A.addPose(REST, AXE_CARRY)), live(15, REST)], crew: crew.map((_, i) => live(20 + i, A.addPose(REST, AXE_CARRY))), guards: guards.map((_, i) => live(30 + i, REST, .02)),
  bearers: BEARERS.map((_, i) => { const l = live(40 + i, REST, .015); return t => ({ ...l(t), ...UPS[i] }); }) };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };

// ---- Aaron in the breach, his bow carried (clip 2's archer); the guards behind their boards
const gAaron = gyW(...AARON), aw = P(AARON[0], 0, AARON[1]);
let tNow = 0;
const archer = AR.createArcher(aaron, { hand: 'L', root: scene, cheek: .04, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, back, ...rest } = q; act(aaron, { x, z, yaw, phase, stride, run, back, y: gAaron }, tNow, rest); } });
const guardPose = i => { const kt = kits[i]; return { ...kt.guard, ...Object.fromEntries(['armL', 'elbowL', 'wristL'].filter(n => kt.takes.braced[n] !== undefined).map(n => [n, kt.takes.braced[n]])) }; };
const GUARD_UP = guards.map((g, i) => guardPose(i));

function gateAt(t) {
  tNow = t;
  guards.forEach((g, i) => { const [x, z] = LOCKS[i], y = gyW(x, z), lv = idle.guards[i](t), br = { ...upper(GUARD_UP[i]), y }; for (const n of ['headYaw', 'headPitch']) if (typeof lv[n] === 'number') br[n] = (br[n] ?? 0) + lv[n];
    const w = P(x, 0, z); act(g, { x: w.x, z: w.z, yaw: SOUTH, y }, t, br); });
  // (round 02: clip 3's round 02 turns the gate party and the ram's crew about with the host; they face the field from then on, and the gate only in the flash)
  const gy = SOUTH;
  { const w = P(RAIDER_AT[0], 0, RAIDER_AT[1]), y = gyW(...RAIDER_AT), base = A.blendPose(idle.raider(t), A.posesFor(raider).shieldBrace, .85, raider); act(raider, { x: w.x, z: w.z, yaw: gy, y }, t, { ...upper(base), y }); }
  [[raiderB, RB_AT, idle.raiders[0]], [raiderC, RC_AT, idle.raiders[1]]].forEach(([f, p, i]) => { const w = P(p[0], 0, p[1]), y = gyW(...p); act(f, { x: w.x, z: w.z, yaw: gy, y }, t, { ...i(t), y }); });
  crew.forEach((c, i) => { const x = CREW_X[i], z = RAM_Z + CREW_DZ[i], w = P(x, 0, z), y = gyW(x, z); act(c, { x: w.x, z: w.z, yaw: gy, y }, t, { ...idle.crew[i](t), y }); });
  archer.carry({ ...idle.aaron(t), ...BOWARM, x: aw.x, z: aw.z, yaw: SOUTH, y: gAaron }, { tilt: .35 });
  // the gate as clip 2 has it at the flash's second (burst, the ram hauled back) and after clip 3's end; the flakes and the splinters at that second
  const c2 = 81.4 + t;   // (clip 4's 60 + t, its 21.4 s on)
  sets.ram.frame.position.set(...F.sets.at(GATE.x, gyW(GATE.x, RAM_Z), RAM_Z)); sets.ram.trunk.position.z = 0;
  sets.gate.userData.leaves[0].rotation.y = leafAngle(c2, E2.BLOWS, -1); sets.gate.userData.leaves[1].rotation.y = -leafAngle(c2, E2.BLOWS, 1);
  sets.banner.rotation.z = .03 * sin(t * 1.3) + .02 * sin(t * 3.1);
  sets.burstAt(c2); sets.flurryAt(c2);
}
// ---- inside the group (the test's coordinates): the bearers behind Haldor's mark
function groupAt(t, u) {
  BEARERS.forEach((f, i) => { const [x, z] = BEAR_AT[i]; act(f, { x, z, yaw: -PI / 2, y: GY }, u, { ...idle.bearers[i](t), y: GY }); });
}

// ================================================================== faces: the test's script runs inside the world (its champions' faces in its own shots); this one
// is the clip's own two shots (FACIAL S1: somewhere to come from, the eyes first, then the face)
const BORS = W.JQ, RCH = W.JR, RX = (W.RDCH ?? []).map(a => a.rider);   // (RX: round 02, M-1 / B-02: the five raider riders of `rdCharge`, the world's RX1-RX5)
const actors = { bors: BORS, rc: RCH, ...Object.fromEntries(RX.map((f, k) => [`rx${k + 1}`, f])) };
const SET = { ...EMO.resolve, mouthOpen: 0, smile: -.2 };
const CALM = { ...EMO.calm, mouthOpen: 0 };   // (round 02, the critics' M-4 / M-03: FACIAL S2's open pose first, somewhere to come from)
const SNARL = { ...EMO.fury, mouthOpen: .62, teeth: 1 };   // (round 02, M-2: FACIAL S4's shout, the mouth open on his cry, as the test's champions shout; no line, so no lip-sync)
// (the five raider riders of `rdCharge`, each his own: two crying out, one teeth bared, two set)
const RX_FACE = [SNARL, { ...EMO.fury, mouthOpen: .2, teeth: .9 }, SET, { ...SNARL, mouthOpen: .45 }, { ...EMO.resolve, mouthOpen: .1 }];
const face = faceScript({ cast: actors, duration: END, cuts: CUT.slice(1).map(s => s.at),
  opening: { bors: CALM, rc: SNARL, ...Object.fromEntries(RX.map((f, k) => [`rx${k + 1}`, RX_FACE[k]])) },
  beats: [
    // (round 02, M-4 / M-03, FACIAL S2: unguarded, his eyes along the raider line; at 0.6 the eyes go to their champion (no blink); then brows, lids and head
    // come down together into the set face over four frames, and hold)
    { who: 'bors', t: S.borsReady + .05, emotion: CALM, amount: .8, look: () => P(96.5, 6.2, -40) },                        // the raider line
    { who: 'bors', t: S.borsReady + .6, emotion: CALM, amount: .8, look: () => headOf(RCH), snap: true, blink: false },     // his eyes find their champion
    { who: 'bors', t: S.borsReady + .72, emotion: SET, amount: 1, look: () => headOf(RCH), tempo: 1, blink: false },        // then the face: brows down, jaw set
    { who: 'rc', t: S.rcOut, emotion: SNARL, amount: 1, look: () => headOf(BORS), snap: true },                              // the raiders' champion cries out at him
    ...RX.map((f, k) => ({ who: `rx${k + 1}`, t: S.rdCharge, emotion: RX_FACE[k], amount: 1, look: () => headOf(BORS) })),
  ] });
const FACES = { borsReady: ['bors'], rcOut: ['rc'], rdCharge: RX.map((f, k) => `rx${k + 1}`) };
function applyFaces(t, names, share) { const on = names.filter(n => actors[n]?.visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: share }); }

// ================================================================== the directors: the test's at the test's second (mOf); the gate party as clip 4 leaves it
const FACED = [...W.ALL_FIGS, ...MINE, ...BEARERS];
const directors = { battle: t => { NOW = t; const u = mOf(t), sid = CUT.findLast(s => t >= s.at - 1e-6)?.id; EARLY.joust = sid === 'borsReady'; EARLY.rdCharge = sid === 'rdCharge';
  place(false); try { W.directors.battle(u); groupAt(t, u); } finally { place(true); }
  gateAt(t);
  if (FACES[sid]) applyFaces(t, FACES[sid], .4);
  keepFaceSteps(FACED);   // (2026-12-24: last, after the layers' watch and the faces: a face's pieces before its skin, the hair before the head: faceSteps.js)
} };
const reset = t => { NOW = t; place(false); try { W.reset(mOf(t)); } finally { place(true); } };
const poseAt = t => { directors.battle(t); mg.updateMatrixWorld(true); };

// ================================================================== the light: the test's low sun at dawn (turned with the field)
let lastK = null;
const light = () => { if (lastK) return; lastK = 'dawn'; stage.groundPlane?.material.color.set(0xe8eef4); K.applyLight(stage, LIGHT_DAWN, 'e3Yan'); };

// ================================================================== the lenses: the test's own through the group (testLens); the clip's three are the camera skill's calls
const testLens = id => t => { place(false); let c; try { c = W.CAMS[id](mOf(t)); } finally { place(true); } return camW(c); };
// the clip's own lenses: framedShot solved on the posed figures, fewLens on the few; `rdCharge` is the world's piece (HORSE S9 `ahead4`, as the test's hammerCharge)
const GROUND = gy0(96.5, -20);
// the test's own look for each of its shots (its HOODED faces exposed, its far air), its sun turned as the field is; the clip's own shots expose the faces
const HAZE = { start: 3.5, reach: 180 };
const lookOf = (id, subject) => T_SHOT[id] || id === 'rdCharge' ? { haze: HAZE, air: { strength: .06 }, ...W.LOOK(subject, T_SHOT[id] ?? 'hammerCharge'), sun: SUN }
  : { name: 'natural', time: 'dusk', sun: SUN, subject, side: 'face', expose: true, haze: HAZE, air: { strength: .06 } };

// ---- borsReady: Bors at the hammer's head, near face-on from his right (the sun's side of his face), CAMERA S1's push; the hammer soft behind him
// (round 02, m-3 / M-03: looser, so his raised blade is wholly in the frame, not a soft bar across its left fifth)
const readyCam = framedShot({ pose: poseAt, subject: [BORS], ease: true, keys: [{ t: S.borsReady, size: 1.2, height: 'eye', side: 18, tilt: 3, fov: 34, weapon: 1 }, { t: S.borsReady + 1.6, size: 1.35, height: 'eye', side: 14, tilt: 3, fov: 34, weapon: 1 }] });
// ---- rcOut (round 02, M-2 / M-02): HORSE S5 `charge`: low and near head-on before him, from his left (the sun's side of his face as he rides), the whole
// horse at the gallop under him and the raider line behind; fewLens on his eyes
const rcCam = framedShot({ pose: poseAt, subject: [RCH], ease: false, keys: [0, .5, 1].map(k => ({ t: S.rcOut + k, size: .6 + .08 * k, height: 'waist', side: -16 + 4 * k, tilt: 0, fov: 40, weapon: .5 })) });
// ---- rdCharge (round 02, M-1 / B-02): the world's piece, as the test's hammerCharge: five of the raider horse's front rank as full mounts, the lens
// HORSE S9 `ahead4` before them (yanBattle gen-world RDCH, CAMS.rdCharge)
const RDH = () => RX.length ? headOf(RX[0]) : headOf(BORS);

const LENS = {
  borsReady: t => CS.fewLens(readyCam(t), headOf(BORS), { behind: 6 }),
  rcOut: t => CS.fewLens(rcCam(t), headOf(RCH), { behind: 6 }),
  rdCharge: W.CAMS.rdCharge ? t => CS.fewLens(testLens('rdCharge')(t), RDH(), { behind: 6 }) : testLens('hammerCharge'),
};
for (const id of Object.keys(T_SHOT)) LENS[id] = testLens(T_SHOT[id]);
const SUBJ = { borsReady: [BORS], rcOut: [RCH], rdCharge: RX.length ? RX.slice(0, 2) : null, ...Object.fromEntries(Object.keys(T_SHOT).map(id => [id, W.SUBJECT[T_SHOT[id]] ?? null])) };
const rig = createLookRig(stage, { default: 'natural' });
// (clip 6 round 02, Gemini's F-01: each of the test's shots carries the test's own smear (its whips: hammerCharge, cavClash), on the test's clock)
const shots = rig.shots(CUT.map(sh => ({ at: sh.at, scene: 'battle', name: sh.id, cam: LENS[sh.id], look: lookOf(sh.id, SUBJ[sh.id] ?? null), ...(T_SHOT[sh.id] && W.SMEARS?.[T_SHOT[sh.id]] ? { smear: t => W.SMEARS[T_SHOT[sh.id]](mOf(t)) } : {}) })));
compactCast([...W.ALL_FIGS, ...W.ALL_HORSES, ...MINE, ...BEARERS], { rig, skipHidden: true });

// ================================================================== mount
// (clip 6 round 02, Gemini's F-01: the test's own physics on its own clock, its meshes in the battle's group (none of its events fall in this clip's seconds))
const physics = { sims: [], run() { W.PHYSICS.run(() => {}); for (const s of W.PHYSICS.sims) mg.add(s.mesh); }, apply(t) { W.PHYSICS.apply(W.WARP(mOf(t))); } };
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 404, ...MIX, ...opts });
await D.mount({ shots, directors, reset, light, physics, soundtrack, wavBase64, watch: [] });
// the high wide of the two troops of horse: the distance 60 m further off than the game's own, which cut Yan's castle in half (as clip 3's high view; 2026-12-23)
{ const before = scene.onBeforeRender; scene.onBeforeRender = (...a) => { before?.(...a); if (scene.fog && CUT.findLast(s => NOW >= s.at - 1e-6)?.id === 'cavClose') { scene.fog.far = Math.max(scene.fog.far, 250); scene.fog.near = 218; } }; }
Object.assign(window.pilot, { cast: [...W.ALL_FIGS, ...MINE, ...BEARERS], fps: FPS, sound: SOUND, solidsAllow: [], compact: compactPilot(), times: { ...S, ...E }, shotsList: CUT,
  debug: { W, D, mg, stage, sets, camW, F, field: window.__yanField, yanGround } });
// the builder's probe: the lens of the frame, the champions (seen? where?), the raider horse's centre
window.pilot.probe = () => { const w = o => { o.updateMatrixWorld(true); return o.getWorldPosition(V(0, 0, 0)).toArray().map(v => +v.toFixed(2)); }, r2 = v => v && v.toArray().map(x => +x.toFixed(2));
  const id = CUT.findLast(s => NOW >= s.at - 1e-6)?.id, c = LENS[id]?.(NOW);
  return { id, u: +mOf(NOW).toFixed(3), cam: c && { pos: r2(c.pos), look: r2(c.look), fov: c.fov }, bors: { vis: BORS.visible, head: w(BORS.head) }, rc: { vis: RCH.visible, head: w(RCH.head), acts: RCH.userData.gameMobActs ?? null },
    rdch: RX.length, rx: RX.map(f => f.visible ? w(f.head) : null), faces: { rc: !!RCH.face?.set, rx: RX.map(f => !!f.face?.set) }, jq: { shield: !!BORS.props?.shield } };
};

