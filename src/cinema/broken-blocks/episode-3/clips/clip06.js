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
import { route } from '../../../cineGait.js';
import * as CS from '../../../cineCrowdShots.js';
import * as EC from '../../episode-2/cast.js';
import { leafAngle } from '../../episode-1/clips/clip16/gate.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { createYanBattle } from './yanBattle/world.js';
import { createKit, emptyHands } from './yanBattle/kit.js';
import { makeField, LIGHT_DAWN, SUN, GY } from './yanBattle/field.js';
import { GATE, RAM_HIT } from './clip02/sets.js';
import { DAWN, gateLampBlocks, hangGateLamps } from './clip02/lamps.js';
import { keepFaceSteps } from './faceSteps.js';
import { E as E2 } from './clip02/timeline.js';
import { CUT, E, END, FPS, FRAMES, LINES, S, mOf, T_SHOT } from './clip06/timeline.js';
import { MIX, makeSound } from './clip06/sound.js';
export { END, FPS, FRAMES, LINES, S, MIX };
export const SHOTS = CUT;
// Clip 6 (PLAN row 5, I.4 The Anvil Holds, its first part; 2026-12-18, after B-09). The battle is the hammer-and-anvil test's own (yanBattle/, as clips 3-5):
// its whole world in ONE group on the snow before Yan's south gate, turned -90 degrees. Every shot is the test's own, S24-S38, at its own seconds and lenses
// (`testLens`), frame for frame (test frames 840-1212): Galen's second volley into the north block, the anvil's charge, single men meeting, pairs circling, and
// the single fights in the test's order to the cut across the chest in the test's own slow motion. No line: the battle's own sound. Every shot is marked
// (clip06/ANNOTATED_STORY.md, `Mark` column).
const F = await makeField({ also: gateLampBlocks });   // (2026-12-24: clip 2's lamps at the gate, in view from above in `footCharge`; clip02/lamps.js)
const { sets, stage, scene, mg, place, camW } = F;
// clip 2's lamps, still burning as the day comes: turned low (DAWN), no light of theirs on a face
const LAMPS = hangGateLamps(sets, [], { level: DAWN, people: [] });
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
// (round 02, Gemini's F-14) where the gate party runs to on the charge (Yan's ground, behind the south block's rear rank), each setting off on his own frame
const GATE_PARTY_AT2 = [[110.6, -40.6], [112.3, -39.3], [113.9, -40.9], [111.7, -42.4], [113.5, -42.8], [115.3, -39.7], [116.2, -41.9]];
const OX = P(0, 0, 0).x, OZ = P(0, 0, 0).z, gyAt = (wx, wz) => gyW(Math.round((wx - OX) * 4) / 4, Math.round((wz - OZ) * 4) / 4);
const PARTY_FROM = [RAIDER_AT, RB_AT, RC_AT, ...CREW_X.map((x, i) => [x, RAM_Z + CREW_DZ[i]])], PARTY_WHO = A.groupRun(7, 66);
const PARTY_GO = GATE_PARTY.map((f, i) => { const [x0, z0] = PARTY_FROM[i], [x1, z1] = GATE_PARTY_AT2[i], a = P(x0, 0, z0), b = P(x1, 0, z1), t0 = S.footCharge + [.15, .45, .7, .3, .55, .25, .6][i], len = Math.hypot(x1 - x0, z1 - z0);
  return route([[t0, a.x, a.z, { yaw: SOUTH }], [t0 + len / 4.6, b.x, b.z]], { leg: f }); });


// ================================================================== the test's world, with the episode's people (yanBattle/: as clips 3 and 4)
const story = { id: 'broken-blocks-3-clip06', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Anvil Holds', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.f2e + .4, duration: END, fps: FPS, lines: LINES, labels: [] };
let D = null, NOW = 0;
const yanGround = stage.groundAt;
stage.groundAt = () => GY;   // (the director's ground is the test's, in the group's coordinates; the clip's own people in Yan are always given their y)
const kit = createKit();
// nobody stands early in this clip: the test's own seconds everywhere
const EARLY = { haldor: false, chief: false, joust: false };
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
  // (round 02, Gemini's F-14: the gate party and the ram's crew no longer stand by the ram while the host charges: on the charge each sets off after it, on his own
  // frame, his feet stepping on a cineGait route, and halts in a loose knot behind the south block's rear rank (GATE_PARTY_AT2, where clip 7 finds them))
  GATE_PARTY.forEach((f, i) => { const g = PARTY_GO[i](t), y = gyAt(g.x, g.z);
    if ((g.stride ?? 0) > .03) { act(f, { ...g, y }, t, { ...A.runStyle(g, { carry: 'weapon', who: PARTY_WHO[i] }), y }); return; }
    const base = f === raider ? A.blendPose(idle.raider(t), A.posesFor(raider).shieldBrace, .85, raider) : f === raiderB ? idle.raiders[0](t) : f === raiderC ? idle.raiders[1](t) : idle.crew[i - 3](t);
    act(f, { x: g.x, z: g.z, yaw: g.yaw, y }, t, { ...upper(base), y }); });
  archer.carry({ ...idle.aaron(t), ...BOWARM, x: aw.x, z: aw.z, yaw: SOUTH, y: gAaron }, { tilt: .35 });
  // the gate as clip 2 has it at the flash's second (burst, the ram hauled back) and after clip 3's end; the flakes and the splinters at that second
  const c2 = 97.0 + t;   // (clip 4's 60 + t, its 21.4 s and clip 5's 15.6 s on)
  sets.ram.frame.position.set(...F.sets.at(GATE.x, gyW(GATE.x, RAM_Z), RAM_Z)); sets.ram.trunk.position.z = 0;
  sets.gate.userData.leaves[0].rotation.y = leafAngle(c2, E2.BLOWS, -1); sets.gate.userData.leaves[1].rotation.y = -leafAngle(c2, E2.BLOWS, 1);
  sets.banner.rotation.z = .03 * sin(t * 1.3) + .02 * sin(t * 3.1);
  sets.burstAt(c2); sets.flurryAt(c2); LAMPS.at(t);
}
// ---- inside the group (the test's coordinates): the bearers behind Haldor's mark
function groupAt(t, u) {
  BEARERS.forEach((f, i) => { const [x, z] = BEAR_AT[i]; act(f, { x, z, yaw: -PI / 2, y: GY }, u, { ...idle.bearers[i](t), y: GY }); });
}

// ================================================================== the directors: the test's at the test's second (mOf); the gate party as clip 5 leaves it
const FACED = [...W.ALL_FIGS, ...MINE, ...BEARERS];
const directors = { battle: t => { NOW = t; const u = mOf(t);
  place(false); try { W.directors.battle(u); groupAt(t, u); } finally { place(true); }
  gateAt(t);
  keepFaceSteps(FACED);   // (2026-12-24: the layers' watch puts a face's pieces behind its skin: faceSteps.js)
} };
const reset = t => { NOW = t; place(false); try { W.reset(mOf(t)); } finally { place(true); } };
const poseAt = t => { directors.battle(t); mg.updateMatrixWorld(true); };

// ================================================================== the light: the test's low sun at dawn (turned with the field)
let lastK = null;
const light = () => { if (lastK) return; lastK = 'dawn'; stage.groundPlane?.material.color.set(0xe8eef4); K.applyLight(stage, LIGHT_DAWN, 'e3Yan'); };

// ================================================================== the lenses: the test's own through the group (testLens); the clip's three are the camera skill's calls
const testLens = id => t => { place(false); let c; try { c = W.CAMS[id](mOf(t)); } finally { place(true); } return camW(c); };
// the clip's own lenses are the camera skill's calls (clip 3's round 02, the critics' S-01..S-05): frameFor and framedShot solved on the posed figures, pushIn on every
// hold, fewLens on the few; the crowd skill's turningWide with deepLens on the hammer
const GROUND = gy0(96.5, -20);
// the test's own look for each of its shots (its HOODED faces exposed, its far air), its sun turned as the field is; the clip's own shots expose the faces
const HAZE = { start: 3.5, reach: 180 };
const lookOf = (id, subject) => T_SHOT[id] ? { haze: HAZE, air: { strength: .06 }, ...W.LOOK(subject, T_SHOT[id]), sun: SUN }
  : { name: 'natural', time: 'dusk', sun: SUN, subject, side: 'face', expose: true, haze: HAZE, air: { strength: .06 } };

const LENS = {};
for (const id of Object.keys(T_SHOT)) LENS[id] = testLens(T_SHOT[id]);
const SUBJ = Object.fromEntries(Object.keys(T_SHOT).map(id => [id, W.SUBJECT[T_SHOT[id]] ?? null]));
const rig = createLookRig(stage, { default: 'natural' });
// (round 02, Gemini's F-01: each shot carries the test's own smear for it, on the test's clock)
const shots = rig.shots(CUT.map(sh => ({ at: sh.at, scene: 'battle', name: sh.id, cam: LENS[sh.id], look: lookOf(sh.id, SUBJ[sh.id] ?? null), ...(W.SMEARS?.[T_SHOT[sh.id]] ? { smear: t => W.SMEARS[T_SHOT[sh.id]](mOf(t)) } : {}) })));
compactCast([...W.ALL_FIGS, ...W.ALL_HORSES, ...MINE, ...BEARERS], { rig, skipHidden: true });

// ================================================================== mount
// (round 02, Gemini's F-01: the test's own physics, its sparks, splinters and cloth (world.js PHYSICS), baked once and laid on its own clock (WARP of the test's
// second), its meshes in the battle's group; the director is handed a bake with no sims of its own)
const physics = { sims: [], run() { W.PHYSICS.run(() => {}); for (const s of W.PHYSICS.sims) mg.add(s.mesh); }, apply(t) { W.PHYSICS.apply(W.WARP(mOf(t))); } };
// (round 02, the Opus critic's M-02, Gemini's F-12: the contacts of the close fights, the landings and the dropped sword (the duels' own records, DU), and every
// archer's release, in clip seconds: a scene second is the film second the test's warp reaches it at)
const filmOf = s => { let a = s - 8, b = s + 8; for (let i = 0; i < 48; i++) { const m = (a + b) / 2; if (W.WARP(m) < s - 1e-7) a = m; else b = m; } return b; };
const C0 = CUT[0].win, inClip = t => t > .02 && t < END - .06, SLOW0 = W.WARP.slow?.find(k => k.rate < 1)?.t ?? Infinity, slowAt = t => t + C0 >= SLOW0 - .05;
const HITS = (() => { try { const DU = W.DU;
  const blows = DU.blows.map(b => ({ t: +(filmOf(b.at) - C0).toFixed(3), on: b.on, kind: b.kind, weight: b.weight ?? 2 })).filter(b => inClip(b.t)).map(b => ({ ...b, slow: slowAt(b.t) && b.on === 'body' && b.kind === 'cut' }));
  const lands = DU.events.filter(e => e.kind === 'land').map(e => ({ t: +(filmOf(e.t) - C0).toFixed(3) })).filter(l => inClip(l.t)).map(l => ({ ...l, slow: slowAt(l.t) }));
  const drops = (DU.drops ?? []).map(d => +(filmOf(d.at + .45) - C0).toFixed(3)).filter(inClip);
  const looses = (W.ARCHERS ?? []).flatMap(a => a.seq.list.map(sh => +(sh.release - C0).toFixed(3))).filter(inClip).sort((a, b) => a - b);
  return { blows, lands, drops, looses, struck: 3.10 }; } catch (e) { console.error('clip06 hits', e.message); return null; } })();
console.log('clip06 hits', JSON.stringify(HITS));
const SOUND = makeSound(HITS);
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 404, ...MIX, ...opts });
await D.mount({ shots, directors, reset, light, physics, soundtrack, wavBase64, watch: [] });
Object.assign(window.pilot, { cast: [...W.ALL_FIGS, ...MINE, ...BEARERS], fps: FPS, sound: SOUND, hits: HITS, solidsAllow: [], compact: compactPilot(), times: { ...S, ...E }, shotsList: CUT,
  debug: { W, D, mg, stage, sets, camW, F, field: window.__yanField, yanGround, LAMPS } });
// the builder's probe: the lens of the frame, the champions (seen? where?), the raider horse's centre
// the builder's probe: the lens of the frame, the test's second, the field's report (how many of the bank's columns had no chunk when it was laid)
window.pilot.probe = () => { const r2 = v => v && v.toArray().map(x => +x.toFixed(2));
  const id = CUT.findLast(s => NOW >= s.at - 1e-6)?.id, c = LENS[id]?.(NOW);
  return { id, u: +mOf(NOW).toFixed(3), cam: c && { pos: r2(c.pos), look: r2(c.look), fov: c.fov }, field: window.__yanField ?? null, hits: NOW < .2 ? HITS : undefined, sims: W.PHYSICS?.sims?.length };
};
