import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { createBake } from '../../../cineBake.js';
import { createLookRig } from '../../../cineLook.js';
import { faceScript } from '../../../cineFaceAct.js';
import { stride } from '../../../cineDragon.js';
import * as DR from '../../../cineDrum.js';
import * as SF from '../../../cineSwordFight.js';
import * as A from '../../../cineActing.js';
import { createBoatModel } from '../../../../boatModel.js';
import { frameFor, framedShot, shotKind, pushIn, truck, camAxes } from '../../../cineCamera.js';
import * as CS from '../../../cineCrowdShots.js';
import { createMagicFx } from '../../../cineMagicFx.js';
import * as RC from '../../../reedfordCast.js';
import { createShamanVolley } from './reedBattle/shamanVolley.js';
import { groundY as testGround } from '../../../skillTests/allianceRushPlan.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeVariant as MKV } from './variants.js';
import { bannerGroup } from './clip21/sets.js';
import { createAllyWorld } from './reedBattle/allyWorld.js';
import { REED_HAZE } from './reedBattle/haze.js';
import { makeField, LIGHT_DAWN } from './reedBattle/field.js';
import { dressHaldor } from './reedBattle/kit.js';
import { emptyHands } from './yanBattle/kit.js';
import { CUT, E, END, FPS, FRAMES, LINES, S, STRIKES } from './clip13/timeline.js';
import { MIX, makeSound } from './clip13/sound.js';
export { END, E, FPS, FRAMES, LINES, S, MIX };
export const SHOTS = CUT;

// Clip 13 (III.1 The Green Fog on the Heron River; B-10, 2026-12-18, the full order): the battle of Reedford begins. The alliance-rush test's world (reedBattle/allyWorld.js, generated from the
// test's own film) on Reedford (reedBattle/field.js), its coordinates the place's (x east, z south, ground y 3 in the group, the group lifted one block). The test's pieces are its own
// (chuHost, heroFace, staff, rollCall, order); the clip's own shots (the ridge and its banners, the coalition drawn up, the boats and the drummer, the dragon wading in, Galen's call, Vira's
// face) stand the test's people where the story wants them (`mode` in clip13/timeline.js). Every shot is marked in clip13/ANNOTATED_STORY.md.
const F = await makeField();
const { stage, scene, mg, stage2, OX, OZ, LIFT } = F;
const { PI, sin, cos, min, max, hypot } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z), OFF = V(OX, LIFT, OZ);
const EAST = -PI / 2, WEST = PI / 2;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k;
const gT = (x, z) => F.groundY(x, z) - LIFT;                       // the ground under the test's frame (the group's own y)
const WATER = 3.0;                                                 // the Heron's surface in the group's frame (Reedford's G0 - 1 + 1 - the group's lift)
const place = on => { if (on) mg.position.copy(OFF); else mg.position.set(0, 0, 0); mg.updateMatrixWorld(true); };
const toW = p => p.clone().add(OFF);
const camW = c => { const o = { ...c, pos: toW(c.pos), look: toW(c.look) }; if (c.lens?.focus?.isVector3) o.lens = { ...c.lens, focus: toW(c.lens.focus) }; return o; };

// ================================================================== the cast the clip adds to the test's: the banner bearers, Galen, Vira's boat, the drummer, the boatmen
const mk = (id, name) => K.makeFigure(id, { name });
const all = ps => Promise.all(ps);
const BEARER_IDS = ['piglinBrute0', 'westmarchGuard0', 'luShield0', null, 'qiSwordsman0', 'sorrelSoldier0'];   // Jin, Westmarch, Luvale, (the Emperor's), Qi, Sorrel: z -15 .. 15
const CLOTH = [[0x6b3fa0, 0xe0b840], [0xc79a3c, 0xf1e8cc], [0x2f8f57, 0xe8e0b0], [0xb02020, 0xd8b040], [0x1e5fbf, 0xd8b040], [0xc8d2dc, 0x2a3f78]];
const [galen, viraB, drummer] = await all([mk('galen', 'galen'), mk('vira', 'viraBoat'), MKV('chuSwordsman', 5, 'drummer')]);
const bearers = await all(BEARER_IDS.map((id, i) => id ? mk(id, 'bearer' + i) : MKV('qiSwordsman', 2, 'bearer' + i)));
const crew = await all([0, 1, 2, 3, 4, 6].map(k => MKV('chuSwordsman', k, 'boatman' + k)));
for (const f of [...bearers, galen, drummer, ...crew]) emptyHands(f);
const STRIP = ['sword', 'weapon', 'shield', 'axe', 'trident', 'dagger', 'spear', 'bow', 'staff', 'stick', 'mace', 'crossbow'];
for (const f of [...bearers, galen, ...crew]) for (const k of STRIP) if (f.props?.[k]) f.props[k].visible = false;
for (const f of [galen, viraB, ...bearers]) K.robeWalking?.(f);
// the masked shamans along the levee's crest (the story's III.1), four, each with a real bow from the volley's kit (reedBattle/shamanVolley.js); named for the film
const MASKED = [0, 1, 2, 3].map(i => { const f = RC.chuShaman(i); f.name = 'masked' + i; return f; });
const MINE = [galen, viraB, drummer, ...bearers, ...crew, ...MASKED];
// the lens helpers of the shot grammar (CAMERA_SHOTS' and CROWD_SHOTS' own: cineCamera, cineCrowdShots)
const D2R = PI / 180, cam = (pos, look, fov = 40, roll = 0) => ({ pos: V(...pos), look: V(...look), fov, roll: roll * D2R });
const headOf = (f, up = .32) => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, up, 0)); };
const few = (c, figs, behind = 8, soft = .9) => CS.fewSharp(c, figs.filter(f => f && f.visible !== false).map(f => headOf(f)), { behind, soft, share: .18, min: .22 });


// ---- the banners: a pole upright in the right fist, the forearm folded up (clip 3's and clip 21's carry)
const flags = bearers.map((f, i) => { const g = bannerGroup(CLOTH[i][0], CLOTH[i][1], i === 3 ? 1.12 : 1.3); g.position.y = -.25; g.rotation.y = PI / 4; f.handR.add(g); return g; });
const ARMK = ['armR', 'elbowR', 'wristR'];
const upOf = (f, i) => { const s = SF.armed(f, A.POSES.restStand, { toward: [.08 + .02 * (i % 3), 1, .12], extend: .98, blade: [0, 1, 0], side: 'R' }); return Object.fromEntries(ARMK.filter(n => s[n] !== undefined).map(n => [n, s[n]])); };
const UPS = bearers.map(upOf);

// ================================================================== the test's world, on the field
const story = { id: 'broken-blocks-3-clip13', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Green Fog on the Heron', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.galen2 + 1, duration: END, fps: FPS, lines: LINES, labels: [{ from: .4, to: 3.4, text: 'Reedford · 召陵' }] };
let D = null, NOW = 0;
const was = stage.groundAt; stage.groundAt = x => testGround(x); place(false);   // (the test's cameras are baked at its creation: the group at the origin, as clip 3 does)
const W = await createAllyWorld({ stage: stage2, group: mg, root: scene, only: [...new Set(CUT.map(s => s.tid).filter(Boolean))], dress: dressHaldor, quiet: true,
  makeDirector: async cast => { D = await createDirector({ story, stage, cast: [...cast, ...MINE], audioDir: K.AUDIO_DIR }); return D; } });
stage.groundAt = was; place(true);
CUT.find(c => c.id === 'vanguard').s0 = W.S0.crest + .9;   // (the test's crest: Chu's left wing comes over the levee's lip)
for (const a of [...W.cast, ...W.beasts, W.dragon, ...MINE]) if (!/^pair /.test(a.parent?.name ?? '')) mg.add(a);   // (the test's duel men stand in their pairs' groups: ctx.pose poses them relative to the pair; taken out of it they stand 50 m from their place)
const { P, GY } = W, TOP = GY + 2;
const act = (f, w, t, q = {}) => D.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride: _s, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .03, spine: .03, headPitch: .03 });
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };

// ================================================================== the ridge: where the bearers stand, Galen before them
const RX = -90, BZ = [-15, -9, -3, 3, 9, 15], RY = z => gT(RX, z);
const idleB = bearers.map((f, i) => live(40 + i, A.addPose(REST, { ...UPS[i], lean: .02 }), .02));
const GALX = -87.2, GALZ = 0.6, GALY = gT(GALX, GALZ), idleG = live(61, A.addPose(REST, { lean: .02 }), .03);
function ridgeAt(t) {
  bearers.forEach((f, i) => { const w = { x: RX, z: BZ[i], yaw: EAST, y: RY(BZ[i]) }; act(f, w, t, { ...REST, ...idleB[i](t), ...UPS[i], y: w.y }); const c = flags[i].userData.cloth; if (c) { c.rotation.y = .12 * sin(t * 1.3 + i); c.rotation.z = .05 * sin(t * 1.7 + 2 * i); } });
  act(galen, { x: GALX, z: GALZ, yaw: EAST, y: GALY }, t, { ...REST, ...idleG(t), y: GALY });
}

// ================================================================== the river: the long boats (the game's mangrove boat 1.9 times as long, clip 13's I-7), soul lanterns, the drummer, the reeds
const BOATS = [[-9, 0], [9, 3], [-21, 6], [21, 8]];        // [z, a head start (s)] : each boat's mark at the shallows
const XE = 84, SPEED = 1.7, S_LAND = -13;                  // the boats' marks (x) at the battle second they land, their way (m/s)
const boats = BOATS.map(([z, lag], i) => { const g = new T.Group(); g.name = 'boat' + i; const bm = createBoatModel('mangrove_boat'); bm.group.scale.set(1.5, 1, 2.5); for (const o of [bm.leftOar, bm.rightOar]) o.position.z = .15;
  bm.group.rotation.y = PI / 2; g.add(bm.group); bm.group.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); mg.add(g); return { g, bm, z, lag }; });
const lanternGlow = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(140,255,225,.95)'); gr.addColorStop(.25, 'rgba(70,220,190,.45)'); gr.addColorStop(1, 'rgba(40,180,160,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
const lantern = () => { const g = new T.Group(); const cage = new T.Group(), plate = new T.MeshLambertMaterial({ color: 0x2a2a30 }); for (const y of [-.14, .14]) { const p = new T.Mesh(new T.BoxGeometry(.26, .04, .26), plate); p.position.y = y; cage.add(p); }
  const core = new T.Mesh(new T.BoxGeometry(.2, .2, .2), new T.MeshBasicMaterial({ color: 0x8cf5e0 }));
  const spr = new T.Sprite(new T.SpriteMaterial({ map: lanternGlow, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); spr.scale.setScalar(.9); g.add(cage, core, spr); return g; };
const POLE = new T.MeshLambertMaterial({ color: 0x4a3622 }), lampsOn = g => { for (const [x, z] of [[-2.3, -.3], [2.3, .3]]) { const l = lantern(); l.position.set(x, 1.2, z); g.add(l); const pole = new T.Mesh(new T.BoxGeometry(.06, 1.2, .06), POLE); pole.position.set(x, .6, z); g.add(pole); } };   // a soul lantern at each end, each on its own pole
for (const b of boats) lampsOn(b.g);
// the tribute reeds in the lead boat: bundles of green stalks, tied, laid across the thwarts
const reeds = new T.Group(); reeds.name = 'tribute reeds';
{ const green = new T.MeshLambertMaterial({ color: 0x5f8f3c }), tie = new T.MeshLambertMaterial({ color: 0x8a6a3a });
  for (let k = 0; k < 9; k++) { const bun = new T.Group(); for (let j = 0; j < 6; j++) { const st = new T.Mesh(new T.BoxGeometry(.05, .05, .9), green); st.position.set(.07 * (j % 3 - 1), .07 * (j % 2), 0); st.rotation.y = .03 * (j - 3); bun.add(st); }
    const band = new T.Mesh(new T.BoxGeometry(.24, .26, .07), tie); bun.add(band); bun.position.set(0, .36 + .17 * Math.floor(k / 3), -.3 + .3 * (k % 3)); bun.rotation.y = PI / 2 + .04 * (k % 3); reeds.add(bun); } }
boats[0].g.add(reeds); reeds.position.set(1.6, 0, 0);
// the boats in depth (the story's "dozens"): eight more long boats out in the mist, empty but for their lanterns, on the boats' clock and held off the bank
const FAR = [[104, -33], [110, -15], [106, 3], [113, 17], [119, -5], [116, 31], [124, -24], [127, 11]].map(([x0, z], i) => { const g = new T.Group(); g.name = 'farBoat' + i; const bm = createBoatModel('mangrove_boat'); bm.group.scale.set(1.5, 1, 2.5); bm.group.rotation.y = PI / 2; g.add(bm.group);
  bm.group.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); lampsOn(g); g.visible = false; mg.add(g); return { g, bm, x0, z, ph: i * 1.7 }; });
// the drummer and the great drum stand in the lead boat (the boat's own frame, solved with the boat at rest at the group's origin)
const drum = DR.makeDrum({ name: 'war drum', radius: .5, height: .7, head: .95, sides: 16, shell: '#4a1c14', hoop: '#1c1410', stud: '#c9a544', seed: 7 });
boats[0].g.add(drum); drum.position.set(.6, .35, 0); drum.rotation.y = -PI / 2;
let drumPlay = null;
{ const keep = [mg.position.clone()]; mg.position.set(0, 0, 0); for (const b of boats) b.g.position.set(0, 0, 0); mg.updateMatrixWorld(true); drum.updateMatrixWorld(true);
  boats[0].g.add(drummer);
  drumPlay = DR.drummer(drummer, { drum, strikes: STRIKES, seed: 9, mallet: true, reach: .8, lift: 1 }); mg.position.copy(keep[0]); mg.updateMatrixWorld(true); }
boats[0].g.add(viraB); boats[1].g.add(crew[0], crew[1]); boats[2].g.add(crew[2], crew[3]); boats[3].g.add(crew[4], crew[5]);
const crewAt = [[crew[0], -.5, .0], [crew[1], 1.0, 0], [crew[2], -.5, 0], [crew[3], 1.0, 0], [crew[4], -.5, 0], [crew[5], 1.0, 0]];
// round 03 (the lead: "close the boats in so they are at the bank by 15.6"): one clock for every boat, easing to nothing at their marks by the cut to Chu's host (the story's men then leap over the sides)
const TA = S.chuHost - .6, LMAX = 24;
const sBoat = t => { const u = clamp(t / TA); return S_LAND - LMAX * (1 - u) * (1 - u); };
const boatState = (b, s) => { const k = Math.max(0, S_LAND - s); return { x: XE + 2 * (b.z === -9 ? 0 : b.z === 9 ? 1.5 : 3) + SPEED * k + b.lag, z: b.z, y: WATER + .06 * sin(s * .8 + b.z) }; };
const IDLE_BOATMAN = crew.map((_, i) => live(70 + i, REST, .03));
const idleV = live(81, A.addPose(REST, { lean: .02 }), .03);
function boatsAt(s, t) {
  FAR.forEach(b => { const k = Math.max(0, S_LAND - s); b.g.position.set(b.x0 + .8 * SPEED * k, WATER + .05 * sin(s * .8 + b.ph), b.z); b.g.rotation.set(.01 * sin(s * 1.1 + b.ph), 0, .012 * sin(s * .9 + b.ph)); for (const o of [b.bm.leftOar, b.bm.rightOar]) o.rotation.x = k > 0 ? .5 * sin(s * 2.2 + b.ph) : .1; });
  boats.forEach((b, i) => { const st = boatState(b, s); b.g.position.set(st.x, st.y, st.z); b.g.rotation.set(0, 0, .015 * sin(s * .9 + i)); b.g.rotation.y = 0; b.g.visible = true;
    const sway = .02 * sin(s * 1.1 + i), moving = s < S_LAND; for (const o of [b.bm.leftOar, b.bm.rightOar]) o.rotation.x = moving ? .5 * sin(s * 2.2 + i) : .1; b.g.rotation.x = sway; });
}
function boatCrew(t) {
  mg.updateMatrixWorld(true);
  const stand = (f, boatI, lx, lz) => { const g = boats[boatI].g, w = { x: lx, z: lz, yaw: 0, y: .3 }; D.act(f, { phase: 0, stride: 0, ...w }, t, { ...REST, ...IDLE_BOATMAN[crew.indexOf(f)](t), y: .3 }); };
  [[crew[0], 1], [crew[1], 1], [crew[2], 2], [crew[3], 2], [crew[4], 3], [crew[5], 3]].forEach(([f, bi], i) => { const lx = i % 2 ? 1.0 : -.9; D.act(f, { phase: 0, stride: 0, x: lx, z: .0, yaw: -PI / 2, y: .32 }, t, { ...REST, ...IDLE_BOATMAN[crew.indexOf(f)](t), y: .32 }); });
  D.act(viraB, { phase: 0, stride: 0, x: -1.9, z: .1, yaw: -PI / 2, y: .32 }, t, { ...REST, ...idleV(t), y: .32 });
  // B-13: the drummer's strokes are solved to WORLD points (the skin's), baked with the boat at the group's origin: he is posed with the boat put back there, and the boat is carried away again (his arms went back toward where the drum was solved, as the boat sailed off)
  const b0 = boats[0].g, keepP = b0.position.clone(), keepR = b0.rotation.clone(); b0.position.set(0, 0, 0); b0.rotation.set(0, 0, 0); mg.updateMatrixWorld(true);
  drumPlay.play(t);
  b0.position.copy(keepP); b0.rotation.copy(keepR); mg.updateMatrixWorld(true);
}

// ---- the dragon wades up out of the river to the test's first mark (x 76 at s = -13), its feet on the river bed
const bed = x => lerp(TOP, WATER - 1.6, sm(79, 83, x));
const CYCLE = 5.6;
const wade = stride([[-30, 112, 0], [S_LAND, XE + 2 * CYCLE * 0 + 0.2, 0]], { size: 1.4, ground: bed, body: bed, L: CYCLE, halt: false });
const DPat = W.DP.at; W.DP.at = s => (s < S_LAND ? (() => { const st = wade(s); return st; })() : DPat(s));

// ================================================================== what the test's world shows in each mode
const hideAll = () => { for (const a of [...W.cast, ...W.beasts]) a.visible = false; W.dragon.visible = false; W.breath.hide(); W.crowds.hideAll(); W.back.hide(); };
const isChu = o => o && o.position.x > 20;
function world(sh, s, t) {
  const tid = sh.tid, pid = tid ?? 'chuHost', run = W.TT[pid] + Math.max(0, s - W.S0[pid]);   // (round 03, S-02 and F-04: the copies' clock runs the whole shot, never clamped, never held at half a second)
  if (sh.mode === 'allies') { W.drawAt(pid, s, run, { drop: (e, st) => (st?.id ?? '').startsWith('chu') || e.x > 20 });
    for (const a of [...W.cast, ...W.beasts]) if (isChu(a)) a.visible = false; W.dragon.visible = false; W.breath.hide(); }
  else if (sh.mode === 'river') { W.drawAt('chuHost', -13, W.TT.chuHost, { noCrowd: true }); hideAll(); }
  else W.drawAt(pid, s, run, sh.id === 'shamans' ? { drop: e => e.x > 48.4 && e.x < 52.8 && Math.abs(e.z) < 10 } : undefined);   // (the lip strip the four masked stand on is theirs alone)
}
const sOf = (sh, t) => sh.s0 + (t - sh.at) * sh.rate;

// ================================================================== the directors: the world at the shot's second, the clip's own people, the faces of the two lines
const AHEAD = V(60, TOP + 1.5, 0), ASIDE = V(-40, 10, -30), COAL = () => V(-60, 8, 0);
const actors = { galen, vira: P.WITCH, drummer, sh1: P.SH1, sh2: P.SH2 };
const face = faceScript({ cast: actors, duration: END, cuts: CUT.slice(1).map(s => s.at),
  opening: { galen: 'resolve', vira: 'contempt', drummer: 'resolve' },
  beats: [
    // the drummer's face on his own strokes (DRUMMING: set and hard while he plays, a shout on the accent, a gasp after a phrase)
    ...DR.drumFace('drummer', STRIKES, { look: AHEAD }),
    // viraBrow, FACIAL_ACTING S2's: a contrasting face looking aside (amused), then the eyes snap front and the brows, lids and head drop together over 3-4 frames
    { who: 'vira', t: S.viraBrow, emotion: 'smile', amount: .55, look: () => ASIDE, snap: true }, { who: 'vira', t: S.viraBrow + 1.3, emotion: 'contempt', amount: 1, look: COAL, blink: false },
    // the two at her side take her line each his own way: the assassin's sneer, the archer's laugh (their painted faces carry brows, lids and gaze)
    { who: 'sh1', t: E.VI + .5, emotion: 'contempt', amount: .9, look: COAL }, { who: 'sh1', t: E.VI + 3.3, emotion: 'smile', amount: .8, look: COAL }, { who: 'sh1', t: E.VI + 5.6, emotion: 'contempt', amount: 1, look: COAL }, { who: 'sh1', t: E.VI + 8.4, emotion: 'fury', amount: .8, look: COAL },
    { who: 'sh2', t: E.VI + .2, emotion: 'fury', amount: .7, look: COAL }, { who: 'sh2', t: E.VI + 3.9, emotion: 'smile', amount: 1, look: COAL }, { who: 'sh2', t: E.VI + 4.6, emotion: 'smile', amount: .7, look: () => V(40, 8, -10) }, { who: 'sh2', t: E.VI + 8.9, emotion: 'shout', amount: .6, look: COAL },
    // her line has no mouth (the cast's witch: the test's too): its life is in her brows, her lids and her head (FACIAL S3's beats on the words)
    { who: 'vira', t: E.VI + 3.2, emotion: 'contempt', amount: 1, look: COAL }, { who: 'vira', t: E.VI + 5.9, emotion: 'smile', amount: .75, look: COAL }, { who: 'vira', t: E.VI + 7.7, emotion: 'contempt', amount: .9, look: COAL },
    { who: 'vira', t: E.VI + 8.1, emotion: 'fury', amount: .7, look: COAL },
    { who: 'vira', t: E.SHAMANS - .05, emotion: 'shout', amount: .8 }, { who: 'vira', t: S.order + 1.0, emotion: 'shout', amount: .9 },
    { who: 'galen', t: E.GA - .1, emotion: 'resolve', amount: .9, look: () => V(90, 4, 0) }, { who: 'galen', t: E.GA + .05, emotion: 'shout', amount: .8, look: () => V(90, 4, 0), blink: false }, { who: 'galen', t: E.GA + 2.0, emotion: 'resolve', amount: .9 }, { who: 'galen', t: E.GA + 6.3, emotion: 'shout', amount: .85, look: () => V(90, 4, 0), blink: false }, { who: 'galen', t: E.GA + 7.6, emotion: 'resolve', amount: 1, look: () => V(90, 4, 0) }, { who: 'galen', t: E.GA + 9.2, emotion: 'contempt', amount: .6, look: () => V(90, 4, 0) },
    { who: 'galen', t: E.GA + 10.4, emotion: 'fury', amount: .5, look: () => V(90, 4, 0) },
  ],
  lines: [{ ...LINES[0], emotion: 'resolve', amount: .85, after: 'resolve', look: () => V(90, 4, 0) }, { ...LINES[1], emotion: 'contempt', amount: .9, after: 'contempt', look: () => V(-60, 8, 0) }] });
const POSED = { t: -1 };
// Vira's line in her body (BODY_ACTING: stress on the words): the whole figure leans in on each stress and sways between, the staff in her fist going with her
const STRESS = [[.15, .07], [3.2, .09], [5.2, .1], [8.2, .1], [9.5, .08]];   // [seconds from E.VI, lean (rad)]
const LEAN_SIGN = 1; P.WITCH.rotation.order = 'YXZ';
function viraBody(t, sh) {
  const on = ['viraA', 'viraA2', 'viraB', 'viraB2', 'banners', 'rollCall'].includes(sh.id), w = P.WITCH, u = t - E.VI;
  if (!on || u < 0) { w.rotation.x = 0; w.rotation.z = 0; return; }
  let lean = 0; for (const [at, a] of STRESS) { const d = u - at; lean += a * Math.exp(-(d * d) / .16) * (d > -.6 ? 1 : 0); }
  w.rotation.x = LEAN_SIGN * (lean + .02 * Math.sin(u * 1.7)); w.rotation.z = .018 * Math.sin(u * 1.1 + 1);
}
// ---- Chu's four masked shamans along the levee's crest, each with a real bow (reedBattle/shamanVolley.js: the archery kit's draw and the magic-vfx test's glowing loose), loose on "Shamans\u2014loose!"
const fxA = createMagicFx(mg, { ground: () => GY, lights: 2 });
const MZ = [-7.4, -4.6, 4.6, 7.4];
const VOL = (() => { place(false); try {
  const shamans = MASKED.map((fig, i) => ({ fig, x: 49.8, z: MZ[i], y: TOP, toward: [-30, 0] }));
  const shots = shamans.map((_, i) => ({ who: i, release: E.LOOSE[i], target: [-34 + 5 * ((i * 3) % 4), GY + .05, -4.5 + 3 * i], time: 2.6 + .05 * i }));
  return createShamanVolley({ shamans, shots, root: mg, fx: fxA, pose: (fig, w, t, q) => act(fig, w, t, q) }); } finally { place(true); } })();
const SHOWMASK = new Set(['viraBrow', 'staff', 'rollCall', 'viraA', 'viraA2', 'viraB', 'viraB2', 'shamans', 'vanguard', 'order', 'tail']);
const directors = { battle: t => { NOW = t; const sh = CUT.findLast(c => t >= c.at - 1e-6) ?? CUT[0], s = sOf(sh, t);
  place(false);
  try {
    world(sh, s, t);
    ridgeAt(t);
    for (const f of [...bearers, galen]) f.visible = sh.mode === 'allies';
    const showBoats = sh.mode === 'river' || ['levee', 'chuHost', 'ridge', 'host', 'galen1', 'galen2', 'galen3', 'heroFace', 'viraBrow', 'staff'].includes(sh.id);
    for (const bt of boats) bt.g.visible = showBoats;
    for (const b of FAR) b.g.visible = showBoats;
    if (showBoats) boatsAt(sBoat(t), t);
    for (const f of [...crew, drummer]) f.visible = showBoats;   // (the crew and the drummer stay in the boats wherever the boats are in view: nobody pops in or out of a boat)
    if (showBoats) boatCrew(t);
    viraB.visible = showBoats && t < S.chuHost;           // (Vira steps out of the boat on the cut to the levee, where the test's Vira stands: one Vira in every shot; set after the pose, which shows her)
    wakeAt(sh, s, t);
    viraBody(t, sh);
    const mask = SHOWMASK.has(sh.id); for (const f of MASKED) f.visible = mask;
    if (mask) VOL.at(t); else VOL.seqs.forEach(q => q.arrowsAt(t));
    fxA.update(t, { position: V(-30, 8, 0) });
    reeds.visible = true;
    if (sh.mode === 'river') { const dsd = s; W.dragon.visible = ['dragon', 'boats'].includes(sh.id); if (W.dragon.visible) { mg.updateMatrixWorld(true); W.dragon.pose(W.DP.at(Math.min(dsd, -13))); } }
    const ids = { drummer: ['drummer'], drumSkin: ['drummer'], drummer2: ['drummer'], galen1: ['galen'], galen2: ['galen'], galen3: ['galen'], viraBrow: ['vira'], viraA: ['vira', 'sh1', 'sh2'], viraA2: ['vira', 'sh1', 'sh2'], viraB: ['vira', 'sh1', 'sh2'], viraB2: ['vira', 'sh1', 'sh2'], shamans: ['vira'], vanguard: ['vira'], rollCall: ['vira'], order: ['vira'], tail: ['vira'], staff: ['vira'] }[sh.id];
    if (ids) { for (const n of ids) actors[n].updateMatrixWorld(true); face.apply(t, ids.filter(n => actors[n].visible), { headShare: .4 }); }
  } finally { place(true); }
  POSED.t = t;
} };
// ---- the water parts about the dragon as it wades: spray on its way, deterministic in the clip's time
const WAKE = []; { const m = new T.MeshBasicMaterial({ color: 0xe6f3ff, transparent: true, opacity: .42, depthWrite: false }); for (let i = 0; i < 44; i++) { const b = new T.Mesh(new T.BoxGeometry(1, 1, 1), m); b.visible = false; mg.add(b); const r = k => { const x = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }; WAKE.push({ b, ph: r(1), ax: (r(2) - .5) * 7, az: (r(3) - .5) * 4.5, hh: .35 + .5 * r(4), sz: .1 + .12 * r(5) }); } }
function wakeAt(sh, s, t) {
  const on = sh.mode === 'river' && ['dragon', 'boats'].includes(sh.id); let st = null; if (on) st = W.DP.at(Math.min(s, S_LAND));
  const inWater = on && st && st.x > 80;
  for (const w of WAKE) { if (!inWater) { w.b.visible = false; continue; } const u = (t * .9 + w.ph) % 1; w.b.visible = true; const sc = w.sz * (1.15 - .6 * u); w.b.scale.set(sc, sc, sc);
    w.b.position.set(st.x + w.ax, WATER + .08 + w.hh * 4 * u * (1 - u), (st.z ?? 0) + w.az); }
}
const poseAt = t => { if (POSED.t !== t) directors.battle(t); mg.updateMatrixWorld(true); };
const reset = t => { NOW = t; place(false); try { W.reset(); } finally { place(true); } };
const light = () => F.light(LIGHT_DAWN);

// ================================================================== the lenses (the test's frame; each through the group's offset). The shot grammar's own calls (cineCamera, cineCrowdShots), as the tests make them (round 03, S-01..S-08)
const FRM = {}, PREPS = {}, OWN = {}, DUR = id => { const i = CUT.findIndex(c => c.id === id); return (CUT[i + 1]?.at ?? END) - CUT[i].at; };
const prep = (id, t0, make) => { PREPS[id] = () => { if (!FRM[id]) { poseAt(t0); place(false); try { FRM[id] = make(); } finally { place(true); } } }; OWN[id] = t => FRM[id](t); };
const still = c => () => ({ pos: c.pos.clone(), look: c.look.clone(), fov: c.fov, roll: c.roll ?? 0 });
const drumGeo = () => { const d = drum.getWorldPosition(V(0, 0, 0)), p = drummer.getWorldPosition(V(0, 0, 0)), f = V(d.x - p.x, 0, d.z - p.z).normalize(); return { d, f, r: V().crossVectors(f, V(0, 1, 0)), skin: DR.drumHead(drum).C }; };
const drumLens = (from, { side = 1, rate = .03, arc = -2, dist = 4.1, fov = 34 } = {}) => t => { const g = drumGeo(), h = headOf(drummer), m = h.clone().add(g.skin).multiplyScalar(.5), base = pushIn(() => ({ pos: m.clone().addScaledVector(g.f, dist).addScaledVector(g.r, 1.7 * side * (side < 0 ? .6 : 1)).add(V(0, .1, 0)), look: m.clone().add(V(0, .05, 0)), fov, roll: 0 }), { from, rate, arc })(t);
  return CS.fewSharp(base, [headOf(drummer), g.skin], { behind: 3.6, soft: 2.5, share: .18 }); };   // DRUMMING S1: three-quarter front, the skin as sharp as his face
OWN.drummer = drumLens(S.drummer);
OWN.drummer2 = drumLens(S.drummer2, { side: .35, rate: .04, arc: 2, dist: 3.1, fov: 30 });
OWN.drumSkin = t => { const g = drumGeo(), base = pushIn(() => ({ pos: g.skin.clone().addScaledVector(g.f, 1.4).addScaledVector(g.r, -1.0).add(V(0, .2, 0)), look: g.skin.clone(), fov: 30, roll: 0 }), { from: S.drumSkin, rate: .05, arc: 3 })(t);   // DRUMMING S2: across the skin, the sticks coming down on it
  return CS.fewSharp(base, [g.skin], { behind: 3, soft: 2.5, share: .18 }); };
prep('ridge', S.ridge + .3, () => ((f) => t => { const c = f(t); return { ...c, look: c.look.clone().add(V(0, .9, 0)) }; })(truck(framedShot({ subject: [bearers[2], bearers[3], bearers[4]], keys: [{ t: 0, ...shotKind('lineUp'), headroom: .22 }] }), { from: S.ridge, across: .65 })));   // CAMERA_SHOTS S2: the line-up from shin height, a dolly along it
prep('host', S.host + .2, () => { const fly = CS.passAndRise({ at: S.host, rank: [[-49, -13], [-49, -3]], out: [1, 0], ground: GY, centre: [-62, 0], wide: [[-24, 9, -15], [-24, 18, 20], [-6, 24, 52]], len: DUR('host'), lookUp: 7, fov: [46, 46] });
  return t => CS.deepLens(fly(t), V(-62, GY + 1, 0), t < fly.pass[1] ? 4 : 9); });   // CROWD S1: along the front rank, out and up, the host's whole width
OWN.boats = t => { const k = clamp((t - S.boats) / 3.4), p0 = boats[0].g.position, p1 = boats[1].g.position; return cam([lerp(85, 88, k), WATER + 1.7, lerp(19, 14, k)], [(p0.x + p1.x) / 2 + 1.5, WATER + 1.3, (p0.z + p1.z) / 2], lerp(46, 40, k), lerp(2, -1, k)); };   // from over the water, square on: the two lead boats and the dragon between them cross the frame, no bank in the picture
OWN.dragon = t => { const k = clamp((t - S.dragon) / 3.0); return cam([lerp(73, 75.5, k), TOP + 2.1, lerp(15, 13, k)], [lerp(86, 82, k), WATER + 4.0, 0], lerp(48, 44, k), 0); };
const galenFace = () => frameFor(galen, { size: 1.8, height: 'chest', side: 'frontLeft', tilt: 6, fov: 30, x: .08 });   // CROWD S2's
const liftFace = (c, m = .24) => ({ ...c, look: c.look.clone().add(V(0, -m, 0)) });   // (the look lowered, so his face stands above the subtitle band)
prep('galen1', S.galen1 + .3, () => { const c0 = galenFace(), base = pushIn(still(c0), { from: S.galen1, rate: .08, arc: 2 }); return t => liftFace(CS.fewLens(base(t), headOf(galen), { behind: 10 })); });
prep('galen3', S.galen3 + .2, () => { const c0 = galenFace(), base = pushIn(still(c0), { from: S.galen3, rate: .08, arc: 2 }); return t => liftFace(CS.fewLens(base(t), headOf(galen), { behind: 10 })); });
const HERO_LENS = { side: 'frontLeft', x: .2, fov: 56 }, G2K = [[2, 1.0], [6, 1.0], [10, 1.04], [12, 1.08], [14, 1.12], [20, 1.22], [26, 1.32], [32, 1.42], [38, 1.5]];
prep('galen2', S.galen2 + .5, () => { const sc = DUR('galen2') / (40 / FPS), cam0 = framedShot({ subject: galen, ease: false, keys: G2K.map(([n, size]) => ({ t: S.galen2 + n / FPS * sc, ...shotKind('lowHero'), ...HERO_LENS, size, weapon: 0 })) }); return t => few(cam0(t), [galen], 8); });   // CAMERA S4: the low hero, his head in the upper half
prep('levee', S.levee + 1.0, () => { const c0 = frameFor(P.Q1, { size: .54, height: 'knee', side: 3, fov: 40, weapon: 1, also: [P.TUSK, P.LS1], margin: .1 }), base = pushIn(truck(still(c0), { from: S.levee, across: .12 }), { from: S.levee, rate: .03, arc: 1.5 });
  return t => CS.fewLens(base(t), headOf(P.Q1), { behind: 11 }); });   // CROWD S3: the three who lead, the host soft behind them
OWN.reeds = t => { const g = boats[0].g, P0 = g.localToWorld(V(.9, 2.3, 1.55)), L0 = g.localToWorld(V(1.7, .4, 0)); return pushIn(() => ({ pos: P0, look: L0, fov: 38, roll: 0 }), { from: S.reeds, rate: .3 })(t); };   // CAMERA S12's flash: from the outboard side, down onto the bundles, a quick push
OWN.viraBrow = t => { const k = clamp((t - S.viraBrow) / 1.8), h = headOf(P.WITCH), d = lerp(3.0, 2.5, k); return few(cam([h.x - d * .93, h.y - .75, h.z + d * .36], [h.x, h.y - .15, h.z], 28, 12), [P.WITCH], 6); };   // FACIAL S2: low, rolled 12 degrees, pushing in 3.0 to 2.5
const viraLens = (id, opts, side, rate, arc) => prep(id, S[id] + .5, () => { const c0 = frameFor(P.WITCH, { height: 'chest', side, margin: .1, also: [P.SH1, P.SH2], ...opts }), base = pushIn(still(c0), { from: S[id], rate, arc }); return t => CS.fewLens(base(t), headOf(P.WITCH), { behind: 8 }); });
viraLens('viraA', { size: 1.25, fov: 32 }, 'frontLeft', .05, 2);       // FACIAL S3: low front, the two at her side in the frame
viraLens('viraA2', { size: 1.5, fov: 34 }, 'frontRight', .06, -2);
viraLens('viraB', { size: 1.3, fov: 34 }, 'frontRight', .05, -2);
viraLens('viraB2', { size: 1.6, fov: 30 }, 'frontLeft', .07, 2);
// the cut-aways that show what she names: the five states' banners on the ridge (the line-up's lens again, closer), the tribute reeds in the boat
prep('banners', S.banners + .3, () => ((f) => t => { const c = f(t); return { ...c, look: c.look.clone().add(V(0, .9, 0)) }; })(truck(framedShot({ subject: [bearers[1], bearers[2], bearers[3], bearers[4]], keys: [{ t: 0, ...shotKind('lineUp'), headroom: .22 }] }), { from: S.banners, across: -.5 })));
const reedsLens = from => t => { const g = boats[0].g, P0 = g.localToWorld(V(.9, 2.3, 1.55)), L0 = g.localToWorld(V(1.7, .4, 0)); return pushIn(() => ({ pos: P0, look: L0, fov: 38, roll: 0 }), { from, rate: .3 })(t); };
OWN.reeds2 = reedsLens(S.reeds2);
OWN.shamans = t => { const k = clamp((t - S.shamans) / 1.1); return few(cam([lerp(44.6, 45.2, k), GY + .7, lerp(8.4, 7.8, k)], [49.8, TOP + 1.3, lerp(1.8, 1.4, k)], lerp(54, 48, k), 11), MASKED, 9, .9); };   // MV S2's: low, below the lip, tilted 11 degrees, only the shamans
const SHIFT = { order: -.4, tail: -.4 };   // F-05: the lens 0.4 m to her right, so the levelled staff clears her face as in the test
const pcOf = id => W.pieces[id];
const SUN = { dir: LIGHT_DAWN.sun, color: '#ffdcb4', intensity: 2.5 };
const HAZE_RIVER = { color: '#d2ddd8', from: 3, reach: 34 }, HAZE_DAY = { start: 22, reach: 190 }, SUN_LOW = { ...SUN, intensity: 1.8 };   // (round 03, F-01: the mist is the look's haze from 3 m, a pale green-grey; the caps' glint is specCap)
const LENS = {}, LOOK = {};
const subjectOf = id => ({ drummer: [drummer], drumSkin: [drummer], drummer2: [drummer], galen1: [galen], galen2: [galen], galen3: [galen], viraBrow: [P.WITCH], viraA: [P.WITCH], viraA2: [P.WITCH], viraB: [P.WITCH], viraB2: [P.WITCH], banners: bearers, reeds2: [], shamans: [P.WITCH, ...MASKED], ridge: bearers, host: bearers, levee: [P.Q1, P.TUSK, P.LS1] }[id] ?? []);
for (const sh of CUT) {
  if (OWN[sh.id]) LENS[sh.id] = t => { PREPS[sh.id]?.(); poseAt(t); let c; place(false); try { c = OWN[sh.id](t); if (![c.pos.x, c.pos.y, c.pos.z, c.look.x, c.look.y, c.look.z, c.fov].every(Number.isFinite)) c = cam([-77, RY(0) + 1.4, -12], [-90, RY(0) + 2.6, -3], 44); } finally { place(true); } return camW(c); };
  else { const pc = pcOf(sh.tid); LENS[sh.id] = t => { poseAt(t); place(false); let c; try { c = pc.cam(W.TT[sh.tid] + (sOf(sh, t) - W.S0[sh.tid])); if (SHIFT[sh.id]) { const ax = camAxes(c), o = ax.right.clone().multiplyScalar(SHIFT[sh.id]); c = { ...c, pos: c.pos.clone().add(o), look: c.look.clone().add(o) }; } } finally { place(true); } return camW(c); }; }
  const subj = OWN[sh.id] ? () => subjectOf(sh.id) : pcOf(sh.tid)?.subject;
  const big = ['ridge', 'host', 'boats', 'dragon'].includes(sh.id), arrowsIn = ['shamans', 'vanguard', 'order', 'tail'].includes(sh.id);
  const lo = sh.at, hi = sh.at + DUR(sh.id);
  LOOK[sh.id] = { name: 'natural', time: 'dusk', sun: sh.mode === 'allies' ? SUN_LOW : SUN, subject: (subj && (typeof subj === 'function' ? subj() : subj).length) ? (typeof subj === 'function' ? subj() : subj) : (t => LENS[sh.id](t).look), ...(big ? {} : { side: 'face' }), ...(arrowsIn ? { sources: fxA.sourcesIn(lo, hi) } : {}),
    haze: sh.mode === 'river' ? HAZE_RIVER : REED_HAZE, air: { strength: sh.mode === 'river' ? .32 : .08 }, ...(sh.mode === 'allies' ? { specCap: .3 } : {}) };
}
for (const id of Object.keys(PREPS)) PREPS[id]();   // (every prepared lens is made now, with the world as it stands, never on the first frame it is asked for)
const rig = createLookRig(stage, { default: 'natural' });
const shots = rig.shots(CUT.map(sh => ({ at: sh.at, scene: 'battle', name: sh.id, cam: LENS[sh.id], look: LOOK[sh.id] })));
compactCast([...W.cast, ...W.beasts, ...MINE], { rig, skipHidden: true });
const physics = createBake({ duration: END, from: 0 });

// ================================================================== the sound (the mist is the lens's haze: no sheets, no edges)
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: makeSound(), seed: 313, ...MIX, ...opts });
await D.mount({ shots, directors, reset, light, physics, soundtrack, wavBase64, watch: [] });
Object.assign(window.pilot, { cast: [...W.cast, ...MINE], fps: FPS, sound: makeSound(), solidsAllow: [], compact: compactPilot(), times: { ...S, ...E }, shotsList: CUT, debug: { W, D, mg, stage, F, camW, boats, galen, bearers, drummer, viraB },
  probe: () => { const out = {}; const r = v => v && [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)]; const lensOf = (id, t) => { try { const c = LENS[id](t); return { pos: r(c.pos), look: r(c.look), fov: c.fov, lens: c.lens ? { f: c.lens.fstop, focus: c.lens.focus?.isVector3 ? r(c.lens.focus) : c.lens.focus } : null }; } catch (e) { return String(e.stack).slice(0, 300); } };
    poseAt(S.levee + 1); place(false); mg.updateMatrixWorld(true); out.near = Object.entries(P).filter(([n, f]) => f?.getWorldPosition && f.visible !== false).map(([n, f]) => [n, r(f.getWorldPosition(V()))]).filter(([n, p]) => p[0] > -62 && p[0] < -44 && Math.abs(p[2]) < 12); out.posLevee = Object.fromEntries([["LU1", P.LU1], ["TUSK", P.TUSK], ["Q1", P.Q1], ["WITCH", P.WITCH]].map(([n, f]) => [n, [r(f.getWorldPosition(V())), f.visible]])); place(true);
    for (const id of ["host", "levee", "galen2", "galen1", "ridge", "drummer", "drumSkin", "drummer2"]) { const sh = CUT.find(c => c.id === id); out[id] = lensOf(id, sh.at + .8); }
    return out; } });
