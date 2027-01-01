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
import { mixClip } from './sound.js';
import { createYanBattle } from './yanBattle/world.js';
import { createKit, emptyHands } from './yanBattle/kit.js';
import { makeField, LIGHT_BLIZZARD, LIGHT_DAWN, SUN, GY } from './yanBattle/field.js';
import { GATE, RAM_HIT } from './clip02/sets.js';
import { DAWN, gateLampBlocks, hangGateLamps } from './clip02/lamps.js';
import { keepFaceSteps } from './faceSteps.js';
import { E as E2, S as S2 } from './clip02/timeline.js';
import { CUT, E, END, FPS, FRAMES, LINES, S, mOf, T_SHOT } from './clip04/timeline.js';
import { MIX, makeSound } from './clip04/sound.js';
export { END, FPS, FRAMES, LINES, S, MIX };
export const SHOTS = CUT;

// Clip 4 (PLAN row 4a, I.3 The Hammer and the Anvil, its first part; B-08, 2026-12-18). The battle is the hammer-and-anvil test's own (yanBattle/, as clip 3): its
// whole world in ONE group on the snow before Yan's south gate, turned -90 degrees (Qi south, the raiders' backs to the gate, the hammer on the east wing, the test's
// sun turned with it). Haldor speaks before his centre (`ha-loose`) and the hammer roars while the test stands at 7.39 (its S04's end: nobody on its field moves
// yet); a 9-frame flash under "They laughed at the Emperor's name!" copies clip 2's `wide2` (the Chief and his raiders laughing in the breach, in the blizzard);
// then the test's S05-S11 run with their own lenses at their own seconds. Every shot is marked (clip04/ANNOTATED_STORY.md, `Mark` column).
const F = await makeField({ also: gateLampBlocks });   // (2026-12-24: clip 2's lamps at the gate; clip02/lamps.js)
const { sets, stage, scene, mg, place, camW } = F;
const { PI, sin, min, max } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => F.at(x, y, z);
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const NORTH = 0, SOUTH = PI;
const gy0 = sets.groundY;
const GW = {};
const gyW = (x, z) => GW[`${x},${z}`] ??= gy0(x, z);
const inFlash = t => t >= S.flash - 1e-6 && t < S.haldorB - 1e-6;
// clip 2's lamps: low in the day (DAWN), no light of theirs on a face, but in the flash the gate's outer lantern lights the Chief as it does in clip 2
const LAMPS = hangGateLamps(sets, [], { level: DAWN, people: ['outerE'], strength: t => (inFlash(t) ? 1 : 0) });
const C2_FLASH = S2.wide2 + 2.4;   // (the second of clip 2 the flash copies: wide2, "nobody under heaven is coming!", the raiders laughing)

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

// ================================================================== the test's world, with the episode's people (yanBattle/kit.js), in the group
const story = { id: 'broken-blocks-3-clip04', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Hammer and the Anvil', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.firstVolley + .8, duration: END, fps: FPS, lines: LINES, labels: [] };
let D = null, NOW = 0;
const yanGround = stage.groundAt;
stage.groundAt = () => GY;   // (the director's ground is the test's, in the group's coordinates; the clip's own people in Yan are always given their y)
const kit = createKit();
// the speech: Haldor's four stand by him (env.early) and his sword is levelled at the raiders, the test's LEVEL after the order (env.haldorArm: the story's "his golden
// sword levelled at the raiders"); the test's own seconds everywhere else
const EARLY = { haldor: false, chief: false, joust: false }, SPEECH_SHOTS = new Set(['haldorA', 'haldorB', 'haldorClose', 'haldorHero']), LEVEL_AT = 5.5;
let ARM = null, ROAR_ON = false;
// (round 02, Opus S-03, Gemini F-06: in the roar the hammer's riders answer as BODY S3's line answers, each on his own frame (3 to 18 frames after "HONOR"), the sword
// up and the face fierce; nobody else's arm moves)
const h01 = (id, k) => { let h = 2166136261 ^ k; for (const c of String(id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000; };
const riderCue = (e, m, t, side) => { if (!ROAR_ON || side !== 'qiRiders') return; const a = .35 + .3 + (3 + 15 * h01(m.id, 7)) / 30, k = clamp((t - a) / (5 / 30));
  if (k <= 0) return; const s = k * k * (3 - 2 * k); e.armR = e.armR + (2.75 - e.armR) * s; e.elbowR = e.elbowR + (.1 - e.elbowR) * s; if (k > .2) e.expr = h01(m.id, 9) < .5 ? 'fierce' : 'angry'; };
// (round 02, Opus S-04: his sword arm on the test's own order clock (H_ARM: LOW to f7, WIND f15, UP f18-f31, ROUND f39-f44, LEVEL from f47 after the order at 3.70):
// T S02's LOW (low and back at his right thigh, out of the close-ups) through "They laughed" and "Now show them"; up on "For the Emperor", held through "for Yan",
// down and level on "CHARGE!" (the line's 5.5, 7.45 and 7.8))
const ARM_KEYS = [[0, 3.0], [5.68, 3.93], [6.12, 4.3], [7.6, 4.73], [8.12, 5.3], [9.4, 5.9]];
const armAt = t => { const k = ARM_KEYS.findIndex(q => q[0] > t); if (k < 0) return ARM_KEYS.at(-1)[1]; if (k === 0) return ARM_KEYS[0][1]; const [a, x] = ARM_KEYS[k - 1], [b, y] = ARM_KEYS[k]; return x + (y - x) * (t - a) / (b - a); };
const W = await createYanBattle({ keepAll: true, testLens: () => T_SHOT[CUT.findLast(s => NOW >= s.at - 1e-6)?.id] ?? null, kit, stage: F.stage2, group: mg, root: scene, early: who => EARLY[who], haldorArm: () => ARM ?? undefined, rider: (e, m, t, side) => riderCue(e, m, t, side), makeDirector: async cast => { D = await createDirector({ story, stage, cast: [...cast, ...MINE, ...BEARERS], audioDir: K.AUDIO_DIR }); return D; } });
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
  const gy = inFlash(t) ? NORTH : SOUTH;
  { const w = P(RAIDER_AT[0], 0, RAIDER_AT[1]), y = gyW(...RAIDER_AT), base = A.blendPose(idle.raider(t), A.posesFor(raider).shieldBrace, .85, raider); act(raider, { x: w.x, z: w.z, yaw: gy, y }, t, { ...upper(base), y }); }
  [[raiderB, RB_AT, idle.raiders[0]], [raiderC, RC_AT, idle.raiders[1]]].forEach(([f, p, i]) => { const w = P(p[0], 0, p[1]), y = gyW(...p); act(f, { x: w.x, z: w.z, yaw: gy, y }, t, { ...i(t), y }); });
  crew.forEach((c, i) => { const x = CREW_X[i], z = RAM_Z + CREW_DZ[i], w = P(x, 0, z), y = gyW(x, z); act(c, { x: w.x, z: w.z, yaw: gy, y }, t, { ...idle.crew[i](t), y }); });
  archer.carry({ ...idle.aaron(t), ...BOWARM, x: aw.x, z: aw.z, yaw: SOUTH, y: gAaron }, { tilt: .35 });
  // the gate as clip 2 has it at the flash's second (burst, the ram hauled back) and after clip 3's end; the flakes and the splinters at that second
  const c2 = inFlash(t) ? C2_FLASH : 60 + t;
  sets.ram.frame.position.set(...F.sets.at(GATE.x, gyW(GATE.x, RAM_Z), RAM_Z)); sets.ram.trunk.position.z = 0;
  sets.gate.userData.leaves[0].rotation.y = leafAngle(c2, E2.BLOWS, -1); sets.gate.userData.leaves[1].rotation.y = -leafAngle(c2, E2.BLOWS, 1);
  sets.banner.rotation.z = .03 * sin(t * 1.3) + .02 * sin(t * 3.1);
  sets.burstAt(c2); sets.flurryAt(c2); LAMPS.at(t);
}
// ---- inside the group (the test's coordinates): the bearers behind Haldor; in the flash the Chief stands in the breach as clip 2 has him (his axe carried)
const CHIEF_T = F.inTest(...CHIEF_AT), TEST_NORTH = NORTH - PI / 2;
function groupAt(t, u) {
  BEARERS.forEach((f, i) => { const [x, z] = BEAR_AT[i]; act(f, { x, z, yaw: -PI / 2, y: GY }, u, { ...idle.bearers[i](t), y: GY }); });
  if (inFlash(t)) { chief.visible = true; act(chief, { x: CHIEF_T.x, z: CHIEF_T.z, yaw: TEST_NORTH, y: GY }, u, { ...idle.chief(t), y: GY }); }
}

// ================================================================== faces: the test's script runs inside the world; this one is the clip's (Haldor's speech, the roar, the flash)
const BORS = W.JQ;   // (T's QC, Qi's champion: in the roar at the joust's start before the hammer, the world's `early('joust')`; he rides out in clip 5)
const actors = { haldor, chief, board: raider, raiderB, aaron, bors: BORS };
const SHARP = { lidU: -.06, lidL: .18, browY: -.5, browTilt: 18, gazeY: .12, smile: .12, smirk: .45, mouthW: 2.0, headPitch: -.14, stare: 1.15, body: -.6 };   // (clip 3's: resolve with the ruler's heavy lids cancelled)
const FURY = { ...EMO.fury, lidU: .02 }, SHOUT = { ...EMO.shout, lidU: (EMO.shout.lidU ?? 0) - .14 };
// (round 02, Gemini F-03: an emotion whose mouth is open 0.6 or more leaves the voice nothing to open (cineFaceAct's talk is max(mouth, talk x 0.6)): the spoken faces
// keep a low mouth, so it moves on the syllables and shuts on the pauses; the full shout only on "CHARGE!")
const STERN_TALK = { ...SHARP, smirk: 0, smile: -.25, mouthOpen: .06, teeth: .6 }, FURY_TALK = { ...FURY, mouthOpen: .12, teeth: .6 };
const LAUGH = { ...EMO.joy, mouthOpen: .55, lidU: (EMO.joy.lidU ?? 0) - .1 };
const RAIDERS = () => P(96.5, 5.6, -44);
const R_WEST = () => P(86.5, 5.6, -44), R_EAST = () => P(106.5, 5.6, -44);   // (the raider line's two ends, 25 degrees apart from Haldor: T S02's travel)
const P3 = LINES[0].start;
const face = faceScript({ cast: actors, duration: END, cuts: CUT.slice(1).map(s => s.at),
  opening: { haldor: STERN_TALK, chief: LAUGH, board: 'joy', raiderB: 'joy', aaron: 'resolve', bors: 'resolve' },
  beats: [
    { who: 'chief', t: S.flash, emotion: LAUGH, amount: 1, look: () => headOf(aaron), snap: true },        // the flash: the Chief laughing at Aaron (clip 2's ch2)
    // FACIAL S2 (facialActingFilm.js's beat): somewhere to come from, then on "Now show them the steel of Qi!" the eyes snap to the raiders and brows, lids and head
    // drop together in 3-4 frames
    // (2026-12-19, the share: T S02's moves, armyRush's plan S02 `haldorFace`, in each of the speech's three shots: a look at one end of the raider line,
    //  the eyes, then the head travel 25 degrees along it 0.40 s later, and the brows coming down with the head 0.23 s after that, in about 5 frames.
    //  haldorA: west to east through "They laughed at the Emperor's name!", the stern brows down at 0.63. haldorB, after the flash: east to west.
    //  haldorClose: the full fury drops on "show them" (3.17: no face change starts in the 4 frames after a cut). It was: a look aside, then the snap on the cut)
    { who: 'haldor', t: .4, emotion: STERN_TALK, amount: .6, look: R_EAST, blink: false },
    { who: 'haldor', t: .63, emotion: STERN_TALK, amount: 1, look: R_EAST, blink: false },
    { who: 'haldor', t: S.haldorB, emotion: STERN_TALK, amount: .8, look: R_EAST, snap: true },
    { who: 'haldor', t: S.haldorB + .4, emotion: STERN_TALK, amount: .8, look: R_WEST, blink: false },
    { who: 'haldor', t: S.haldorClose + .17, emotion: FURY_TALK, amount: 1, look: RAIDERS, blink: false },
    { who: 'haldor', t: P3 + 7.7, emotion: SHOUT, amount: 1, look: RAIDERS },                                  // "CHARGE!": the full shout
    { who: 'haldor', t: P3 + 8.95, emotion: FURY_TALK, amount: .9, look: RAIDERS },
    { who: 'bors', t: E.ROAR + 2.05, emotion: SHOUT, amount: 1, look: RAIDERS },                               // the roar's "CHARGE!"
  ],
  lines: [{ ...LINES[0], emotion: STERN_TALK, amount: .6, look: R_WEST }, { ...LINES[1], who: 'bors', emotion: FURY_TALK, amount: 1, look: RAIDERS }] });   // "They laughed...": a ringing, scornful shout at the raiders; the roar on Bors's face (the copies have none)
const FACES = { haldorA: ['haldor'], haldorB: ['haldor'], haldorClose: ['haldor'], haldorHero: ['haldor'], roar: ['bors'], flash: ['chief'] };
function applyFaces(t, names, share) { const on = names.filter(n => actors[n]?.visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: share }); }

// ================================================================== the directors: the test's at the test's second; the clip's people after it
const FACED = [...W.ALL_FIGS, ...MINE, ...BEARERS];
const directors = { battle: t => { NOW = t; const u = mOf(t), sid = CUT.findLast(s => t >= s.at - 1e-6)?.id; EARLY.haldor = SPEECH_SHOTS.has(sid); EARLY.joust = sid === 'roar'; ROAR_ON = sid === 'roar'; ARM = SPEECH_SHOTS.has(sid) ? armAt(t) : null;
  place(false); try { W.directors.battle(u); groupAt(t, u); } finally { place(true); }
  gateAt(t);
  const id = CUT.findLast(s => t >= s.at - 1e-6)?.id; if (FACES[id]) applyFaces(t, FACES[id], .4);
  keepFaceSteps(FACED);   // (2026-12-24: the layers' watch puts a face's pieces behind its skin: faceSteps.js)
} };
const reset = t => { NOW = t; place(false); try { W.reset(mOf(t)); } finally { place(true); } };
const poseAt = t => { directors.battle(t); mg.updateMatrixWorld(true); };

// ================================================================== the light: the test's low sun (turned with the field, bearing 78, 22 degrees up); the flash in clip 2's blizzard
let lastK = null;
const light = (site, t) => { const k = inFlash(t) ? 'storm' : 'dawn'; if (k === lastK) return; lastK = k; stage.groundPlane?.material.color.set(0xe8eef4); K.applyLight(stage, k === 'storm' ? LIGHT_BLIZZARD : LIGHT_DAWN, 'e3Yan'); if (k === 'storm') stage.lightSun = PREDAWN_SKY_SUN; };
// (2026-12-24: clip 2 has been the dark before dawn since its round 02, and the flash still had its old daylight, the Chief black against a pale sky. Its light is now
// clip 2's own of this moment, copied from clip02.js (`tauntB`: PREDAWN, STORM_SUN, the fog), with the look on the Chief, and the gate's lantern on him)
const PREDAWN_SKY_SUN = [.82, -.16, .36];
const STORM_SUN = { dir: [.82, .2, .36], color: '#aebcdc', intensity: 1.3, shadow: .6, soft: .12 };
const PREDAWN = { sky: { zenith: '#141b2b', mid: '#212b40', horizon: '#3b475f', glow: '#4b5771', anti: '#1f293c', glowWide: .25, clouds: .8, cloud: '#2d374e', disc: 0 }, ambient: { sky: '#66739a', ground: '#4c5466', intensity: 1.35 } };
const HAZE1 = { start: 3.5, reach: 180 };
const storm = subject => ({ name: 'natural', time: 'night', sun: STORM_SUN, sources: sets.lightSources, subject, exposure: 1.3, ...PREDAWN, fill: { intensity: .45 }, haze: { color: '#4d5b75', start: 6, reach: 70 }, air: { strength: .1 }, side: 'face' });
// the test's own look for each of its shots (hammerAnvilFilm.js LOOK: its HOODED faces exposed, its big views without the face's side), with its sun turned as the field is
const HOODED = new Set(['haldorA', 'haldorB', 'haldorClose', 'haldorHero', 'roar', 'archersReady', 'firstVolley', 'volleyLands', 'peek']);
const BIG = new Set(['volleySky']);
const day = (subject, id) => ({ name: 'natural', time: 'dusk', sun: SUN, subject, ...(BIG.has(id) ? {} : { side: 'face' }), ...(HOODED.has(id) ? { expose: true } : {}), haze: HAZE1, air: { strength: .06 } });

// ================================================================== the lenses: the test's seven through the group's matrix; the clip's own on the figures (Yan: x east, z south; north is -z)
const fixed = (pos, look, fov) => () => ({ pos: P(...pos), look: P(...look), fov });
const testLens = id => t => { place(false); let c; try { c = W.CAMS[id](mOf(t)); } finally { place(true); } return camW(c); };
// the clip's own lenses are the camera skill's calls (clip 3's round 02, the critics' S-01..S-05): frameFor and framedShot solved on the posed figures, pushIn on every
// hold, fewLens on the few; the crowd skill's turningWide with deepLens on the hammer
const held = (c, at, o = {}) => pushIn(() => ({ ...c, pos: c.pos.clone(), look: c.look.clone() }), { from: at, rate: .06, arc: 1.5, ...o });
const GROUND = gy0(96.5, -20);
// (round 02, the builder's own: the levelled blade came at the lens from his right fist and filled the right third, blurred. Now each speech lens is the first side,
// from his right front round to his right (the sun's side of his face), then his left front, from which the blade's middle and tip are out of the frame or no
// nearer the lens than 0.8 of his head (so the blade runs off the frame's right at his own distance, levelled at the raiders), and neither banner's top stands on his head)
const ndcOf = (c, q) => { const f = c.look.clone().sub(c.pos).normalize(), r = V(0, 0, 0).crossVectors(f, V(0, 1, 0)).normalize(), u = V(0, 0, 0).crossVectors(r, f), v = q.clone().sub(c.pos), z = v.dot(f), th = Math.tan(c.fov * PI / 360);
  return { x: v.dot(r) / z / th / (16 / 9), y: v.dot(u) / z / th, z }; };
const bladeClear = c => { haldor.updateMatrixWorld(true); const tip = haldor.props.tip.getWorldPosition(V(0, 0, 0)), hand = haldor.handR.getWorldPosition(V(0, 0, 0)), dh = headOf(haldor).distanceTo(c.pos);
  return [.5, .75, 1].every(k => { const q = hand.clone().lerp(tip, k), n = ndcOf(c, q); return n.z <= 0 || Math.abs(n.x) > 1 || Math.abs(n.y) > 1 || q.distanceTo(c.pos) >= .8 * dh; }); };
const flagsOff = c => { const hn = ndcOf(c, headOf(haldor)); return BEARERS.every(f => { const b = f.handR.getObjectByName('banner'); if (!b) return true; const n = ndcOf(c, b.children[1].getWorldPosition(V(0, 0, 0))); return !(n.z > 0 && Math.abs(n.x - hn.x) < .14 && Math.abs(n.y) < 1.1); }); };
const SPEECH_SIDES = [40, 55, 50, -35, -45, -25, 60, 65];   // (no further round than 65: at 70 and past, his helmet's cheek plate hides his face)
const speechLens = (o, sides = SPEECH_SIDES) => { for (const side of sides) { const c = frameFor(haldor, { ...o, side }); if (bladeClear(c) && flagsOff(c)) return { ...c, side }; } return { ...frameFor(haldor, { ...o, side: 'frontRight' }), side: 'none clear' }; };
poseAt(S.flash + .15);
// (round 02, Gemini F-04: clip 2's ch2 lens, `framed(chief, { size: 1.35, height: 'eye', fov: 34, side: -22 })`: his laugh face-on in the storm, 9 frames)
const flashC = frameFor(chief, { size: 1.35, height: 'eye', fov: 34, side: -22 });
poseAt(S.haldorA + .9);
const HERO_GROUND = (() => { const p = haldor.getWorldPosition(V(0, 0, 0)); return V(p.x, GROUND, p.z); })();
// CAMERA S1 medium close (shotKind 'mediumClose' as T's S02 frames it, from his right front: the sun's side of his face), pushed in through haldorA and haldorB
const mcuC = speechLens({ size: 1.5, height: 'chest', tilt: 3, fov: 34, x: -.1 });
poseAt(S.haldorClose + 1.0);
// T's S02 lens (R1, CROWD S2): the chest close-up from his right front, 8 % a second with an arc
// (the close from the medium's side of him: his eyes keep their screen direction through the speech)
const closeC = speechLens({ size: 2.0, height: 'eye', headroom: .05, tilt: 4, fov: 30, x: .08 }, [...SPEECH_SIDES].sort((a, b) => (Math.sign(b) === Math.sign(mcuC.side)) - (Math.sign(a) === Math.sign(mcuC.side))));
// CAMERA S4 lowHero with its keys (cameraShotsFilm.js's hero), the man on his horse hooves to helmet, from his right front this time (clip 3's was his left), the
// banners over him; the keys over the shot's 114 frames
const HERO_KEYS = [[2, 1.0], [6, 1.0], [10, 1.04], [12, 1.08], [14, 1.12], [20, 1.22], [26, 1.32], [32, 1.42], [38, 1.5]];
// (the side, of those from which no guard, bearer or the horse is between the lens and his face, where the guards' heads stand furthest from his in the frame: clip 3's way)
const RAY = new T.Raycaster(), shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
const clearOf = (pos, targets, objs) => targets.every(q => { const d = q.clone().sub(pos), L = d.length(); RAY.set(pos, d.normalize()); RAY.far = Math.max(.05, L - .1); return !RAY.intersectObjects(objs.filter(Boolean), true).some(h => !h.object.isPoints && !h.object.isSprite && shown(h.object)); });
const eyesOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .27, -.27)); };
poseAt(S.haldorHero + 1.5);
const HERO_SIDE = (() => { const blocks = [W.QF[1], W.QF[2], W.QF[3], W.QF[4], bear1, bear2, W.HALDOR_H]; let best = 40, score = -1;
  for (const side of [40, 25, 55, 70, 10, -25, -40, -55]) { const c = frameFor([haldor, HERO_GROUND], { ...shotKind('lowHero'), side, x: -.2, fov: 56, size: 1.1, weapon: 0 }); if (!clearOf(c.pos, [eyesOf(haldor), headOf(haldor).add(V(0, -.6, 0))], blocks)) continue;
    const dir = q => q.clone().sub(c.pos).normalize(), h = dir(headOf(haldor)), gap = Math.min(...[1, 2, 3, 4].map(k => Math.acos(Math.min(1, dir(headOf(W.QF[k])).dot(h)))));
    if (gap > score) { score = gap; best = side; } }
  return best; })();
// (round 02: S4's hero is one man filling the frame and a lens that moves: the man himself is the subject now (his horse under the frame), pushed in by the keys
// and arcing 16 degrees round him over the 3.8 s)
const heroCam = framedShot({ pose: poseAt, subject: [haldor], ease: false, keys: HERO_KEYS.map(([n, size], i) => ({ t: S.haldorHero + n * 3 / 30, ...shotKind('lowHero'), side: HERO_SIDE + (HERO_SIDE > 0 ? -1 : 1) * (8 - 16 * i / (HERO_KEYS.length - 1)), x: HERO_SIDE > 0 ? -.2 : .2, fov: 50, size: size * .95, weapon: 0 })) });
// CROWD S4 turningWide, deepLens: low before the hammer on the east wing (the test's qiCav1, Yan (152.7, 12.9)), turning along its front as it roars
const HAMMER_C = P(152.7, GROUND + 2.2, 12.9);
// (round 02: the hammer's riders are T's copies, standing, faceless; the roar is now on Bors's face at the hammer's head, the hammer behind him, CAMERA S1's push-in
// with an arc from his right front (the sun's side), the few-lens keeping the hammer soft but whole behind him)
poseAt(S.roar + 1.5);
const roarCam = framedShot({ pose: poseAt, subject: [BORS], ease: true, keys: [{ t: S.roar, size: .9, height: 'chest', side: 35, tilt: 4, fov: 40 }, { t: S.roar + 3.5, size: 1.25, height: 'chest', side: 20, tilt: 4, fov: 40 }] });
const LENS = {
  haldorA: t => CS.fewLens(held(mcuC, S.haldorA)(t), headOf(haldor), { behind: 9 }),
  flash: t => CS.fewLens(pushIn(() => ({ ...flashC, pos: flashC.pos.clone(), look: flashC.look.clone() }), { from: S.flash, rate: .3 })(t), headOf(chief), { behind: 4 }),   // camera-shots S12's flash: clip 2's `ch2`, the Chief laughing
  haldorB: t => CS.fewLens(held(mcuC, S.haldorA)(t), headOf(haldor), { behind: 9 }),                     // (haldorA's lens, its push going on)
  haldorClose: t => CS.fewLens(held(closeC, S.haldorClose, { rate: .08, arc: 2 })(t), headOf(haldor), { behind: 9 }),
  haldorHero: t => CS.fewLens(heroCam(t), headOf(haldor), { behind: 9 }),
  roar: t => CS.fewLens(roarCam(t), headOf(BORS), { behind: 5 }),
};
for (const id of Object.keys(T_SHOT)) LENS[id] = testLens(T_SHOT[id]);
const SUBJ = { haldorA: [haldor], haldorB: [haldor], haldorClose: [haldor], haldorHero: [haldor], flash: [chief, aaron], roar: [BORS], ...Object.fromEntries(Object.keys(T_SHOT).map(id => [id, W.SUBJECT[T_SHOT[id]] ?? null])) };
const lookOf = id => id === 'flash' ? storm([chief]) : day(SUBJ[id] ?? null, id);
const rig = createLookRig(stage, { default: 'natural' });
const shots = rig.shots(CUT.map(sh => ({ at: sh.at, scene: 'battle', name: sh.id, cam: LENS[sh.id], look: lookOf(sh.id) })));
compactCast([...W.ALL_FIGS, ...W.ALL_HORSES, ...MINE, ...BEARERS], { rig, skipHidden: true });

// ================================================================== mount
const physics = createBake({ duration: END, from: 0 });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 404, ...MIX, ...opts });
await D.mount({ shots, directors, reset, light, physics, soundtrack, wavBase64, watch: [] });
// (the flash's snowy dark: clip 2's fog of `tauntB`)
{ const before = scene.onBeforeRender; scene.onBeforeRender = (...a) => { before?.(...a); if (scene.fog && inFlash(NOW)) { scene.fog.near = 22; scene.fog.far = 95; } }; }
Object.assign(window.pilot, { cast: [...W.ALL_FIGS, ...MINE, ...BEARERS], fps: FPS, sound: SOUND, solidsAllow: [], compact: compactPilot(), times: { ...S, ...E }, shotsList: CUT,
  debug: { W, D, mg, stage, sets, camW, F, field: window.__yanField, yanGround, LAMPS } });
// the builder's probe: the lens of the frame, Haldor (seen? where?), his sword hand, the faces
window.pilot.probe = () => { const w = o => { o.updateMatrixWorld(true); return o.getWorldPosition(V(0, 0, 0)).toArray().map(v => +v.toFixed(2)); }, r2 = v => v && v.toArray().map(x => +x.toFixed(2));
  const id = CUT.findLast(s => NOW >= s.at - 1e-6)?.id, c = LENS[id]?.(NOW), fh = face.tracks?.haldor?.(NOW);
  return { id, heroSide: HERO_SIDE, speech: { mcu: mcuC.side, close: closeC.side }, bors: { vis: BORS.visible, head: w(BORS.head) }, u: +mOf(NOW).toFixed(3), cam: c && { pos: r2(c.pos), look: r2(c.look), fov: c.fov, fstop: c.lens?.fstop }, haldor: { vis: haldor.visible, head: w(haldor.head), hand: w(haldor.handR), face: fh && { lidU: +(fh.lidU ?? 0).toFixed(2), mouthOpen: +(fh.mouthOpen ?? 0).toFixed(2) } },
    QF: [1, 2, 3, 4].map(k => W.QF[k].visible), bearers: BEARERS.map(w), chief: chief.visible, arm: ARM,
    rf: [5, 6, 7, 8, 9].map(k => W.RF[k] && { trim: W.RF[k].userData.hoodTrim ?? null, face: !!W.RF[k].face, acts: W.RF[k].userData.gameMobActs ?? null }), cap: W.CAST?.CAP?.userData?.castId ?? W.CAST?.CAP?.name, qc: W.JQ.name };
};
