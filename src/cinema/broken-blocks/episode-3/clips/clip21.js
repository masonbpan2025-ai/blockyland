import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { pushIn } from '../../../cineShots.js';
import * as CS from '../../../cineCrowdShots.js';
import { route } from '../../../cineGait.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import { createBoatModel } from '../../../../boatModel.js';
import { createMinecraftSword, createMinecraftShield } from '../../../minecraftWeapons.js';
import * as IF from '../../../ironFigure.js';
import * as SF from '../../../cineSwordFight.js';
import { createBreakable } from '../../../cineMelee.js';
import { createMoves as swordMoves } from '../../../skillTests/swordFightMoves.js';
import { T as SFT } from '../../../skillTests/swordFightStory.js';
import { BOARDS as CHU_BOARDS } from '../../../skillTests/allianceRushCast.js';
import { TOP as STOP } from './clip11/sets.js';
import { staffClear } from './staffClear.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { placeAt3, G0 as G0S } from '../sets.js';
import { flashPockets, raiseHouses } from '../pockets.js';
import { makeVariant as MKV } from './variants.js';
import { seatSword, boardMan } from './clip21/boards.js';
import { makeSets, bannerGroup, makeStandard, STANDARD } from './clip21/sets.js';
import { E, END, FPS, FRAMES, LINES, PH, S, SHOTS } from './clip21/timeline.js';
import { MIX, makeSound } from './clip21/sound.js';
import { makeFleet } from './reedHammer/fleet.js';
import { fleet21, seatAt, FLASH_SHOTS, ROWERS } from './clip21/fleet21.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 21 (III.6, "The Covenant of Reedford"; PLAN row 17; R41), the speed process, 2026-12-17: Reedford's bank after the battle. Clip 14's field (imported, never edited) with Stonehill raised in the same world: the five banners on the levee,
// Vira's boat mid-river; vi-wall with the cutaway to Fenwall's cliffs; ga-wall with Galen's point at the broken boards (ARM G4) and three flashes (Chu split: a STAND-IN, clip 16's call is not built; the board in planks; Qi's masons: Stonehill's houses);
// Vira's brow and laugh (FACE S2); the treaty thrown (ARM G12-G13), picked up (G6) and held up; the swords on the boards (episode 2's `sh`); vi-yield. Every shot is marked (clip21/ANNOTATED_STORY.md, `Mark` column).
const sets = await makeSets();
const { stage, scene, at, groundY: gy } = sets;
const { PI, sin, cos, min, max, hypot } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const EAST = -PI / 2, WEST = PI / 2;
const P = (x, y, z) => V(...at(x, y, z));
const M = (x, z, yaw, y = null) => { const [wx, , wz] = at(x, 0, z); return { x: wx, z: wz, yaw, y: y ?? gy(x, z) }; };
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const qy = y => new T.Quaternion().setFromAxisAngle(V(0, 1, 0), y);
const qx = a => new T.Quaternion().setFromAxisAngle(V(1, 0, 0), a);
const LV = gy(58.7, 1.6);                                          // the levee's top (6 when the field is as C built it)

// ================================================================== the cast (the episode's own figures, made by the same calls as clip 13's)
const mk = (id, name) => K.makeFigure(id, { name });
// (the flash of the board in planks, the alliance-rush test's Act IV `leap`/`onBack` as clip 16 stages it: Tusker, the golden axe in his right hand as cast.html shows it, and a Chu man behind a teal board; their calls are the sword-fight test's)
async function tuskerRight() { const f = await K.makeFigure('tusker', { name: 'PG1' }); for (const k of ['weapon', 'axe', 'tip', 'sword', 'shield', 'bow']) { const p = f.props?.[k]; if (p) { p.removeFromParent(); f.props[k] = null; } }
  f.props.weapon = await createMinecraftSword(f.handR, 'golden_axe', { length: 1.1, depth: .09, hand: 'R', metalness: .26, roughness: .62 }); const tip = new T.Object3D(); tip.position.y = 1.1; f.props.weapon.add(tip); f.props.tip = tip; IF.wristFists?.(f); f.userData.hand = 'R'; f.userData.carryArms = false; f.userData.kitName = 'tusker'; return f; }
async function chuBoardMan() { const f = await MKV('chuSwordsman', 2, 'C3'); for (const k of ['sword', 'weapon', 'shield', 'axe', 'trident', 'dagger', 'spear', 'bow', 'tip']) { const p = f.props?.[k]; if (p) { p.removeFromParent(); f.props[k] = null; } }
  f.props.weapon = await createMinecraftSword(f.handR, 'iron_sword', { length: 1.0, depth: .06, hand: 'R', metalness: .26, roughness: .62 }); const tip = new T.Object3D(); tip.position.y = 1.0; f.props.weapon.add(tip); f.props.tip = tip; IF.wristFists?.(f); f.userData.hand = 'R'; f.userData.carryArms = false;
  f.props.shield = createMinecraftShield(f.handL, { width: .62, height: .94, gripGap: .125, handleColor: '#3a2212', ...CHU_BOARDS.chu }); f.props.shield.userData.face = .185; return f; }
const all = ps => Promise.all(ps);
const [galen, vira, att1, att2, haldor] = await all([mk('galen', 'galen'), mk('vira', 'vira'), mk('chuAssassin0', 'att1'), mk('chuArcher0', 'att2'), mk('haldorArmour', 'haldor')]);
const bearerIds = ['qiSwordsman0', 'luShield0', 'sorrelSoldier0', 'westmarchGuard0', 'piglinBrute0'];          // Qi, Luvale, Yan's (Sorrel's kit), Westmarch, Jin
const bearers = await all(bearerIds.map((id, i) => mk(id, 'bearer' + i)));
const [mason, tusker, c3] = await all([mk('qiMason0', 'mason'), tuskerRight(), chuBoardMan()]);
const heroes = await all([MKV('qiSwordsman', 1, 'h0'), MKV('qiSwordsman', 2, 'h1'), MKV('westmarchGuard', 1, 'h2')]);
const crowdSpec = [['luShield', 1], ['sorrelSoldier', 1], ['westmarchGuard', 2], ['qiSwordsman', 3], ['luShield', 2], ['sorrelSoldier', 2]];
const crowd = await all(crowdSpec.map(([k, v], i) => MKV(k, v, 'c' + i)));
const chus = await all([...Array(12).keys()].map(i => MKV('chuSwordsman', i % 4, 'chu' + i)));      // (flashC: Chu's line split in two, twelve men, as clip 20's `split` shows it)
const HIDE = ['sword', 'weapon', 'shield', 'axe', 'trident', 'dagger', 'spear', 'bow', 'staff', 'stick', 'mace', 'crossbow'];
for (const f of [...bearers, galen, haldor, mason, att1, att2, ...chus]) for (const k of HIDE) if (f.props?.[k]) f.props[k].visible = false;
for (const f of [galen, haldor, vira, att1, att2, ...bearers, ...heroes, ...crowd, ...chus]) K.robeWalking?.(f);
const cast = [galen, vira, att1, att2, haldor, mason, tusker, c3, ...bearers, ...heroes, ...crowd, ...chus];
const story = { id: 'broken-blocks-3-clip21', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Covenant of Reedford', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.throw + 1.2, duration: END, fps: FPS, lines: LINES, labels: [{ from: .4, to: 3.4, text: 'Reedford · 召陵' }] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
let tNow = 0;
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .03, spine: .03, headPitch: .02 });
const live = (seed, base = REST, energy = .04) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
const CARRY = [.02, -.5, .5];

// ================================================================== the banners (clip 13's: a pole in the fist, a cross-bar and a cloth), five realms
const CLOTH = [[0x1e5fbf, 0xd8b040], [0x2f8f57, 0xe8e0b0], [0xc8d2dc, 0x2a3f78], [0xc79a3c, 0xf1e8cc], [0x6b3fa0, 0xe0b840]];   // Qi, Luvale, Yan, Westmarch, Jin (clip22/sets.js REALM_CLOTH)
const banner = (hand, cloth, trim) => { const g = bannerGroup(cloth, trim, 1.3); g.position.y = -.25; hand.add(g); return g; };
const flags = bearers.map((f, i) => banner(f.handR, CLOTH[i][0], CLOTH[i][1]));
const AXE_CARRY = { armR: [.42, .1, 0], elbowR: 1.25 };
const upOf = (f, i) => { const s = SF.armed(f, A.POSES.restStand, { toward: [.08 + .02 * (i % 3), 1, .12], extend: .98, blade: [0, 1, 0], side: 'R' }); return Object.fromEntries(['armR', 'elbowR', 'wristR'].filter(n => s[n] !== undefined).map(n => [n, s[n]])); };   // (a banner upright in the fist: clip 3's and 22's UPS, SW.armed's arm; the pole no longer leans)
         // (a pole carried upright in the fist, the forearm folded up: clip 2's axe carry, clip 3's and 13's banners)

// ================================================================== the water: Vira's boat (the game's mangrove boat 1.9 times as long, clip 13's I-7), the broken boards in the shallows, the treaty
const boat = new T.Group(); boat.name = 'viraBoat'; scene.add(boat);
const bm = createBoatModel('mangrove_boat'); bm.group.scale.set(1, 1, 1.9); for (const o of [bm.leftOar, bm.rightOar]) o.position.z = .15; boat.add(bm.group); bm.group.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
const debris = new T.Group(); debris.name = 'broken boards'; scene.add(debris);
// the Heron's fleet (B-28, 2026-12-21: clip 20 ends with 23 of Chu's boats on the river, so the first wide cannot show it empty): reedHammer/fleet.js `last21` through clip21/fleet21.js (four boats short of the far shore with two Chu men standing in each, five drawn up at it, four empties adrift),
// drawn in every shot but the flashes. The group sits at the field's origin: the fleet's marks are the field's own x, z.
const FLG = new T.Group(); FLG.name = 'the fleet'; { const [fx, , fz] = at(0, 0, 0); FLG.position.set(fx, 0, fz); } scene.add(FLG);
const FL = makeFleet({ parent: FLG, n: 16 });
const CREW = ROWERS.map(i => [chus[2 * i], chus[2 * i + 1]]);
{ const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), oak = new T.MeshLambertMaterial({ color: 0x9a7a4a }), dark = new T.MeshLambertMaterial({ color: 0x5a3a22 }), red = new T.MeshLambertMaterial({ color: 0x8a2a20 }), rim = new T.MeshLambertMaterial({ color: 0xc8a248 });
  for (let i = 0; i < 26; i++) { const len = .5 + 1.4 * rnd(), m = new T.Mesh(new T.BoxGeometry(len, .07, .2 + .1 * rnd()), i % 3 ? oak : dark); m.position.set(...at(63.2 + 5.8 * rnd(), 3.98 + .02 * rnd(), -7 + 12 * rnd())); m.rotation.set(.12 * (rnd() - .5), rnd() * PI, .12 * (rnd() - .5)); m.castShadow = true; debris.add(m); }
  for (let i = 0; i < 4; i++) { const sh = new T.Group(); const face = new T.Mesh(new T.BoxGeometry(.9, .9, .06), red), edge = new T.Mesh(new T.BoxGeometry(.94, .94, .04), rim); edge.position.z = -.04; sh.add(face, edge); sh.position.set(...at(63.8 + 4.4 * rnd(), 4.1, -6 + 9 * rnd())); sh.rotation.set(-1.2 + .4 * rnd(), rnd() * PI, .3 * rnd()); sh.traverse(o => { o.castShadow = true; }); debris.add(sh); }
  // two splintered hull halves: long dark planks standing out of the water at an angle
  for (const [x, z, a] of [[65.4, -2.6, .5], [67.2, 1.8, -.4]]) { const h = new T.Mesh(new T.BoxGeometry(2.6, .18, .5), dark); h.position.set(...at(x, 4.25, z)); h.rotation.set(.1, a, .28); h.castShadow = true; debris.add(h); } }
const standard = makeStandard(scene); { const [sx, , sz] = at(STANDARD.x, 0, STANDARD.z); standard.position.set(sx, gy(STANDARD.x, STANDARD.z) + .5, sz); standard.rotation.y = 0; }
const book = new T.Group(); book.name = 'treaty'; { const cover = new T.Mesh(new T.BoxGeometry(.24, .05, .32), new T.MeshLambertMaterial({ color: 0x2f7a46 })), pages = new T.Mesh(new T.BoxGeometry(.22, .035, .3), new T.MeshLambertMaterial({ color: 0xece2c6 })), trim = new T.Mesh(new T.BoxGeometry(.03, .052, .32), new T.MeshLambertMaterial({ color: 0xd8b040 }));
  pages.position.set(.01, 0, 0); trim.position.set(-.115, 0, 0); book.add(cover, pages, trim); book.traverse(o => { o.castShadow = true; }); scene.add(book); }

// ================================================================== the bank: where everyone stands (field coordinates: x east, z south; the levee's top y 6, its east edge x 60)
const GAL = M(58.7, 1.6, EAST), HAL = M(58.2, -.8, EAST);
const BANNER_Z = [-10, -5, 0, 5, 10];
const HERO_Z = [7.0, 8.2, 9.4];
const CROWD_Z = [-12.6, -10.9, -9.2, -7.4, 11.0, 12.7];
const idleG = live(61, A.addPose(REST, { lean: .02 }), .03), idleH = live(62, REST, .03), UPB = bearers.map(upOf), idleB = bearers.map((f, i) => live(70 + i, A.addPose(REST, { ...UPB[i], lean: .02 }), .02));
const BOOK_LAND = P(59.55, LV + .04, 1.95), BOOK_HAND = P(59.55, LV + .09, 1.95), BOARDS = P(65.6, 4.1, .2), UPW = P(61.7, LV + 2.15, 1.0);
const pG = G.perform(galen);
const mPoint = pG.add(E.POINT, G.point(galen, { side: 'R', at: BOARDS, hold: 44, lean: .04 }));            // ARM G4 (ARM:96): at the broken boards in the shallows
const mPick = pG.add(E.PICK, G.pickUp(galen, { side: 'R', at: BOOK_HAND, carry: CARRY, lean: .3, reach: 16, wait: 6 }));      // ARM G6 (ARM:111)
// "holds it up to the five banners": the hand rises from the carry, is held, and comes down (a gesture of keys, as cineGesture's own)
const HOLDF = 390;
pG.add(mPick.end, { R: [{ f: 0, arm: CARRY }, { f: 18, toward: UPW, extend: 1,  ease: 'inout', path: 'arc' }, { f: HOLDF, toward: UPW, extend: 1,  live: .004 }, { f: HOLDF + 18, rest: true, ease: 'inout' }],
  body: [{ f: -5, v: {} }, { f: 0, v: {} }, { f: 18, v: { lean: 0, headPitch: .14 }, ease: 'inout' }, { f: HOLDF, v: { lean: 0, headPitch: .14 }, ease: 'soft' }, { f: HOLDF + 22, v: {}, ease: 'inout' }], marks: { up: 18, end: HOLDF + 18 }, frames: HOLDF + 18 });
function galenAct(t) { act(galen, GAL, t, pG.pose(t, GAL, { ...REST, ...idleG(t), y: GAL.y })); }
function haldorAct(t) { act(haldor, HAL, t, { ...REST, ...idleH(t), y: HAL.y }); }
function bearersAct(t) { bearers.forEach((f, i) => { const w = M(54.4, BANNER_Z[i], EAST); act(f, w, t, { ...REST, ...idleB[i](t), ...UPB[i], y: w.y }); const c = flags[i].userData.cloth; if (c) { c.rotation.y = .12 * sin(t * 1.3 + i); c.rotation.z = .05 * sin(t * 1.7 + 2 * i); } }); }

// ---- the front rank beating the boards (episode 2's `sh`): three full men with the sword on the board (clip21/boards.js), and the files either side of them in the same pose
const kitOf = f => { try { seatSword(f); return boardMan(f); } catch (e) { console.warn('clip21: no board kit for', f.name, e.message); return null; } };
const kits = heroes.map(kitOf); const kit0 = kits.find(Boolean);
kits.forEach((k, i) => { if (!k) kits[i] = kit0; });
const BEAT_P = [.64, .59, .71], BEAT_O = [0, .13, .29];
const beatsFor = (k, off = 0) => { const out = []; for (let j = 0; ; j++) { const at = E.BEAT + off + BEAT_O[k % 3] + j * BEAT_P[k % 3] * (1 + .03 * sin(j)); if (at > END) break; out.push({ name: 'on the board', at, wind: kits[k % 3].high, hit: kits[k % 3].onBoard, anticipation: 7, top: 1, strike: 2, hold: 2, settle: 5, over: 0, then: kits[k % 3].high }); } return out; };
const heroActs = heroes.map((f, k) => A.act(f, { base: A.idle(140 + k, { base: kits[k].braced, kinds: ['glance'], energy: .3 }), beats: beatsFor(k) }));
function heroesAct(t) { heroes.forEach((f, k) => { const w = M(59.5, HERO_Z[k], EAST), r = A.resolve(f, w, heroActs[k](t)); act(f, { x: r.x, z: r.z, yaw: r.yaw, y: w.y }, t, { ...r.q, y: w.y }); }); }
const crowdActs = crowd.map((f, i) => { const kit = kitOf(f) ?? kit0; return A.act(f, { base: A.idle(150 + i, { base: kit.braced, kinds: ['glance'], energy: .3 }), beats: (() => { const out = [], P0 = .6 + .04 * i; for (let j = 0; ; j++) { const a = E.BEAT + .35 + .17 * i + j * P0; if (a > END) break; out.push({ name: 'on the board', at: a, wind: kit.high, hit: kit.onBoard, anticipation: 7, top: 1, strike: 2, hold: 2, settle: 5, over: 0, then: kit.high }); } return out; })() }); });
function crowdAct(t) { crowd.forEach((f, i) => { const w = M(59.5 - .4 * (i % 2), CROWD_Z[i], EAST), r = A.resolve(f, w, crowdActs[i](t)); act(f, { x: r.x, z: r.z, yaw: r.yaw, y: w.y }, t, { ...r.q, y: w.y }); }); }
const bank = t => { galenAct(t); haldorAct(t); bearersAct(t); heroesAct(t); crowdAct(t); };

// ================================================================== Vira's boat: mid-river, holding against the current; from E.STEP it comes in to the shallows below the bank
const BX0 = 88, BX1 = 66.4;
const boatPos = t => ({ x: BX0 + (BX1 - BX0) * sm(E.STEP, E.STEP + 5.2, t) + .35 * sin(t * .4), y: 3.95 + .03 * sin(t * 1.3), z: 1.3 + .18 * sin(t * .31) });
const STAFFL = A.reach(vira, {}, { side: 'L', toward: [-.42, -.35, .55], extend: .62, blade: [0, 1, 0] });      // (the staff carried upright in the left fist, as her cast page shows it; the right fist holds the treaty)
const idleV = live(91, A.addPose(REST, { lean: .02, headPitch: -.02 }), .025), idleA = [live(92, REST, .02), live(93, REST, .02)];
const pV = G.perform(vira);
G.hold(pV, 0, 'R', { arm: CARRY });                                // the green-bound treaty in her right fist
const mThrow = pV.add(E.THROW, G.throwOver(vira, { side: 'R', at: BOOK_LAND }));    // ARM G12-G13 (ARM:141)
const REL = mThrow.release, LAND_T = REL + .5;
const viraEye = V(0, 0, 0);
function boatAt(t) {
  const b = boatPos(t), [wx, wy, wz] = at(b.x, b.y, b.z); boat.position.set(wx, wy, wz); boat.rotation.set(.015 * sin(t * 1.1), PI / 2, .02 * sin(t * .9)); boat.visible = true;
  const sp = t > E.STEP && t < E.STEP + 5.2 ? 1 : 0, u = (t * .9) % 1, a2 = 2 * PI * u;
  bm.leftOar.rotation.set(0, sp * .4 * sin(a2), .25 - .2 * sp * (.5 + .5 * cos(a2))); bm.rightOar.rotation.set(0, -sp * .4 * sin(a2), -.25 + .2 * sp * (.5 + .5 * cos(a2)));
  const dk = b.y + .34, w = (dx, dz, yaw) => { const [x, , z] = at(b.x + dx, 0, b.z + dz); return { x, z, yaw, y: dk }; };
  const wv = w(0, .1, WEST), rv = A.resolve(vira, { ...wv, y: dk }, A.addPose({ ...REST, ...idleV(t) }, STAFFL)), qv = pV.pose(t, rv, rv.q); act(vira, { x: rv.x, z: rv.z, yaw: rv.yaw, y: dk }, t, { ...qv, y: dk }); staffClear(vira);
  const w1 = w(1.35, -.25, WEST), w2 = w(-1.4, .3, WEST); act(att1, w1, t, { ...REST, ...idleA[0](t), y: dk }); act(att2, w2, t, { ...REST, ...idleA[1](t), y: dk });
  vira.head.getWorldPosition(viraEye);
}
// the treaty: in her fist, in the air, on the stones, in his hand
const TREATY_Q0 = qy(WEST);
let relPos = null;
function bookAt(t) {
  const FLAT = qy(EAST).multiply(qx(0));
  if (t < REL) { if (!vira.visible) { book.visible = false; return; } book.visible = true; book.position.copy(handOf(vira, 'R')).add(V(0, .03, 0)); book.quaternion.copy(qy(vira.rotation.y)); return; }
  if (!relPos) { boatAt(REL); relPos = handOf(vira, 'R').add(V(0, .03, 0)); }
  book.visible = true;
  if (t < LAND_T) { const k = (t - REL) / (LAND_T - REL); book.position.lerpVectors(relPos, BOOK_LAND, k); book.position.y += 1.1 * 4 * k * (1 - k); book.quaternion.copy(TREATY_Q0).multiply(qx(k * 5.5)); return; }
  if (t < mPick.grab) { book.position.copy(BOOK_LAND); book.quaternion.copy(FLAT); return; }
  book.position.copy(handOf(galen, 'R')).add(V(0, .04, 0)); book.quaternion.copy(qy(galen.rotation.y)).multiply(qx(-.5));
}

// ================================================================== the flashes: Chu split (a STAND-IN: two halves of Chu's line with a gap of planks, as the rout leaves it; clip 16's call is not built), the board in planks (the debris, close), Qi's masons (Stonehill's houses)
// (re-pointed 2026-12-20 to the new clip 20's `split`: Chu's line split in two at the breach, its two halves breaking back, every man his own way, seen from above, turning; twelve men on a run each, the lens clip 20's turningWide)
const BREACH = [31.4, 40.4];
const CHU_RT = chus.map((f, i) => { const side = i < 6 ? -1 : 1, j = i % 6, col = (j % 3) - 1, x0 = BREACH[0] + col * 1.5, z0 = BREACH[1] + side * (1.5 + .9 * Math.floor(j / 3) + .25 * (j % 3)), x1 = x0 + 1.6 * col + 2.2 - 1.2 * (i % 2), z1 = z0 + side * (7.5 + .9 * (i % 3)),
    w0 = M(x0, z0, 0), w1 = M(x1, z1, 0), yaw = Math.atan2(-(w1.x - w0.x), -(w1.z - w0.z)), go = S.flashC - .45 + .05 * (i % 4);
  return { rt: route([[0, w0.x, w0.z, { yaw: side < 0 ? 0 : PI }], [go, w0.x, w0.z, { yaw: side < 0 ? 0 : PI }], [go + 1.5, w1.x, w1.z, { yaw }], [END + 30, w1.x, w1.z, { yaw }]], { leg: f, turnTime: .25 }), y: w0.y }; });
function chuAt(t) { chus.forEach((f, i) => { const { rt, y } = CHU_RT[i], g = rt(t), q = A.runStyle(g, {}); act(f, { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase ?? 0, stride: g.stride ?? 0, run: g.run, y }, t, { ...q, y }); }); }
const chuDebris = new T.Group(); scene.add(chuDebris); { const m = new T.MeshLambertMaterial({ color: 0x8a6a3a }); for (let i = 0; i < 9; i++) { const p = new T.Mesh(new T.BoxGeometry(1.1, .08, .22), m); p.position.set(...at(31.6 + .9 * sin(i * 2.3), gy(31, 40) + .06, 39.6 + .6 * cos(i * 1.7))); p.rotation.y = i * .9; chuDebris.add(p); } }
// ---- flashP: the board in planks (clip 16's `leap`/`onBack`: the sword-fight test's one shot, Tusker's leap and the axe on the Chu board; the pair solved at the origin, then laid on the meadow)
const GYF = gy(30, 20), LEAPAT = at(30, 0, 20);
const leapG = new T.Group(); leapG.name = 'the leap'; scene.add(leapG); leapG.add(c3, tusker); leapG.visible = false;
let LEAP = null;
{ const T4 = SFT.oneShot, Fr = 1 / FPS;
  const pa = { mod: null };
  const MV = swordMoves({ balin: c3, raider: tusker }, { GY: GYF, act5Step: true, act3Back: .4, raiderHand: 'R', pose: (fig, w, t, q) => { if (pa.mod?.(fig, w, t, q)) return; act(fig, { x: w.x, z: w.z, yaw: w.yaw, y: w.y ?? GYF, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, back: w.back }, tNow, { ...q, y: w.y ?? GYF }); } });
  leapG.position.set(LEAPAT[0], 0, LEAPAT[2]); leapG.updateMatrixWorld(true);
  const MO = MV.times, TB = MO.T_BLOW, TBR = MO.T_BREAK, TT0 = TB - 2 * Fr;
  const c3fall = A.collapse(c3, { at: TB, kind: 'guard', from: MV.parts.bearer4(TB), mark: MV.marks.whereA(TB), dir: [1, 0], ground: GYF });
  const ROAR = A.posesFor(tusker).cheer, R0 = TB + 13 * Fr;
  pa.mod = (fig, w, t, q) => {
    if (fig === c3 && tNowT > TB) { const p = c3fall(tNowT), r = A.resolve(fig, { y: GYF }, p); act(fig, { x: r.x, z: r.z, yaw: r.yaw, y: GYF }, tNow, p.lie ? { ...r.q, lie: p.lie, y: GYF } : { ...r.q, y: GYF }); return true; }
    if (fig === tusker && tNowT > R0) { const base = MV.parts.striker4(tNowT), k = clamp((tNowT - R0) / (7 * Fr)), r = A.resolve(fig, { y: GYF }, A.blendPose(base, { ...base, ...ROAR, headPitch: -.2 + .05 * sin(tNowT * 9) }, k * k * (3 - 2 * k), fig)); act(fig, { x: r.x, z: r.z, yaw: r.yaw, y: GYF }, tNow, { ...r.q, y: GYF }); return true; }
    return false; };
  let tNowT = TT0;
  // the board's pieces from where it is on the frame it breaks: four planks of its own colours, thrown where the blow drives them
  MV.direct.oneShot(TBR - Fr); leapG.updateMatrixWorld(true); const sh = c3.props.shield, bd = SF.boardOf(sh); sh.updateWorldMatrix(true, true);
  const Cc = sh.localToWorld(V(0, bd.face, 0)), X = sh.localToWorld(V(1, bd.face, 0)).sub(Cc).normalize(), Lw = sh.localToWorld(V(0, bd.face, 1)).sub(Cc).normalize(), yaw = Math.atan2(Lw.x, Lw.z), wide = bd.half[0] * 2 / 4;
  const planks = [0, 1, 2, 3].map(i => { const c = Cc.clone().addScaledVector(X, (i - 1.5) * wide); return { size: [wide - .012, .05, bd.half[1] * 2], at: [c.x, c.y, c.z], yaw, color: i % 2 ? 0x163f46 : 0x1f5a62 }; });
  const wreck = createBreakable(scene, { pieces: planks, breakAt: S.flashP + (TBR - TT0), hit: [Cc.x, Cc.y, Cc.z], dir: [1, .15], radius: Infinity, ground: GYF, energy: .42, seed: 5, hidden: true, name: 'C3 board in planks' });
  LEAP = { at(t) { tNowT = clamp(TT0 + (t - S.flashP), SFT.oneShot, SFT.down - .01); leapG.visible = true; c3.visible = tusker.visible = true; MV.direct.oneShot(tNowT); c3.props.shield.visible = tNowT < TBR; wreck.mesh.visible = true; wreck.update(t); }, off() { leapG.visible = false; wreck.mesh.visible = false; }, wreck, MV, GYF, TB, TBR };
}
// ---- flashM: Qi's masons with timber (clip 12's wall: ARM G6-G7, a mason takes a block from the pile and sets it on the wall; the houses rise behind him)
const [OXs, , OZs] = placeAt3('stonehill', [0, 0, 0]), Y0S = G0S - 1 + STOP + 1, SPt = (x, y, z) => V(...placeAt3('stonehill', [x, y, z]));
const BLKm = new T.Mesh(new T.BoxGeometry(.34, .34, .34), new T.MeshLambertMaterial({ color: 0xa9a9a2 })); BLKm.castShadow = true; BLKm.visible = false; scene.add(BLKm);
const PILEm = SPt(.5, Y0S + .98, -5.5), WALLm = SPt(-.5, Y0S + 1.22, -6.45), MSP = { x: -.5 + OXs, z: -5.5 + OZs, yaw: 0 };
const pM = G.perform(mason), idleM = live(120, REST, .03);
const pkM = pM.add(S.flashM - .85, G.pickUp(mason, { side: 'R', at: PILEm, lean: .12, carry: CARRY, reach: 12, wait: 3 }));
const ptM = pM.add(pkM.carried + .05, G.putDown(mason, { side: 'R', at: WALLm, from: { arm: CARRY }, lean: .12 }));
const GYm = stage.groundAt(OXs + 6.5, OZs - 6.5);
function masonAt(t) { mason.visible = true; const r = A.resolve(mason, { ...MSP, y: GYm }, { ...REST, ...idleM(t) }), q = pM.pose(t, r, r.q); act(mason, { x: r.x, z: r.z, yaw: r.yaw, y: GYm }, t, { ...q, y: GYm });
  if (t >= pkM.grab && t < ptM.down) { BLKm.visible = true; mason.handR.getWorldPosition(BLKm.position); BLKm.position.y -= .09; } else BLKm.visible = false; }
const houses = await raiseHouses(scene);
const HK = [[.35, .62], [.5, .8], [.2, .5], [.4, .7]];
const [OXh, , OZh] = placeAt3('stonehill', [0, 0, 0]), SHP = (x, y, z) => V(...placeAt3('stonehill', [x, y, z])), GH = (stage.groundAt?.(OXh + 6.5, OZh - 6.5) ?? sets.G0);
function housesAt(t) { houses.forEach((h, i) => h.set(HK[i][0], 0))      /* B-17 (2026-12-20): the houses stand as they are; no block rises but the one in the mason's hand */; masonAt(t); }

// ================================================================== bodies, shot by shot
const VIS = { banners: ['bank'], river: ['boat'], vira1: ['boat'], cliffs: [], vira2: ['boat'], galenA: ['bank'], point: ['bank'], flashC: ['chu'], boards: ['bank'], flashP: ['leap'], boards2: ['bank'], pair: ['bank'], galenB: ['bank'], flashM: ['houses'], galenC: ['bank'],
  water: ['boat'], laugh: ['boat', 'bank'], throw: ['bank', 'boat'], pick: ['bank', 'boat'], sh: ['bank'], viraC: ['boat'], held: ['bank'], endw: ['bank', 'boat'] };
const idleCrew = chus.map((f, i) => live(130 + i, REST, .02));
function fleetAt(t) {
  const L = fleet21(t, 4.0); FL.draw(L, t);
  for (const i of ROWERS) { const b = L[i]; CREW[i].forEach((f, k) => { const sA = seatAt(b, k), [wx, , wz] = at(sA.x, 0, sA.z); f.visible = true; act(f, { x: wx, z: wz, yaw: sA.yaw, y: sA.y }, t, { ...REST, ...idleCrew[2 * i + k](t), y: sA.y }); }); }
}
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
function pose(name, t) {
  tNow = t;
  for (const f of cast) f.visible = false; standard.visible = false; boat.visible = false; book.visible = false; chuDebris.visible = false;
  const v = new Set(VIS[name] ?? []);
  if (v.has('bank')) { for (const f of [galen, haldor, ...bearers, ...heroes, ...crowd]) f.visible = true; for (const f of flags) f.visible = true; bank(t); }
  else for (const f of flags) f.visible = false;
  if (v.has('boat')) { for (const f of [vira, att1, att2]) f.visible = true; boatAt(t); if (v.has('bank') || t < REL) bookAt(t); } else if (v.has('bank') && t >= LAND_T) bookAt(t);
  if (v.has('chu')) { for (const f of chus) f.visible = true; chuDebris.visible = true; chuAt(t); }
  if (v.has('houses')) housesAt(t); else BLKm.visible = false;
  if (v.has('leap')) LEAP.at(t); else LEAP.off();
  standard.visible = v.has('bank') || v.has('boat');
  if (FLASH_SHOTS.has(name)) FL.hide(); else fleetAt(t);   // the river's fleet in every shot that is on the Heron's bank or boat
}

// ================================================================== faces (FACIAL_ACTING S2 Vira's cocked brow and dry laugh; S3a-S3e the exchange across the water; S6 Haldor and Galen)
const actors = { galen, vira, haldor, att1, att2 };
const BROW = { lidU: .12, browY: .35, browAsym: .6, browTilt: -4 };
const GAL_EYE = () => P(58.7, LV + 1.6, 1.6), HAL_EYE = () => P(58.2, LV + 1.6, -.8), BANK_LOOK = () => P(56.5, LV + 1.2, 0), BOAT_LOOK = () => viraEye.clone();
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { galen: 'calm', vira: 'contempt', haldor: 'calm', att1: 'calm', att2: 'calm' },
  beats: [
    { who: 'vira', t: E.WALL, emotion: 'contempt', amount: .65, look: GAL_EYE }, { who: 'vira', t: E.WALL + 5.3, emotion: 'resolve', amount: .85, look: GAL_EYE }, { who: 'vira', t: E.WALL + 12.2, emotion: 'contempt', amount: .9, look: GAL_EYE },
    { who: 'vira', t: S.water, emotion: 'doubt', amount: .6, look: BANK_LOOK }, { who: 'vira', t: S.laugh, emotion: BROW, amount: 1, look: GAL_EYE }, { who: 'vira', t: E.LAUGH + .15, emotion: 'smile', amount: .85, look: GAL_EYE },
    { who: 'vira', t: S.throw - .1, emotion: 'resolve', amount: .6, look: () => BOOK_LAND }, { who: 'vira', t: E.YIELD - .15, emotion: BROW, amount: 1, look: GAL_EYE }, { who: 'vira', t: E.YIELD + 1.5, emotion: 'smile', amount: .5, look: GAL_EYE },
    { who: 'vira', t: E.YIELD + 3, emotion: 'resolve', amount: .75, look: GAL_EYE }, { who: 'vira', t: E.YIELD + 9.6, emotion: 'contempt', amount: .7, look: GAL_EYE },
    { who: 'galen', t: .1, emotion: 'calm', amount: .5, look: BOAT_LOOK }, { who: 'galen', t: E.GA + 3.3, emotion: 'contempt', amount: .35, look: () => BOARDS }, { who: 'galen', t: E.GA + 9, emotion: 'calm', amount: .6, look: BOAT_LOOK },
    { who: 'galen', t: E.GA + 15.9, emotion: 'resolve', amount: .6, look: BOAT_LOOK }, { who: 'galen', t: S.pick - .5, emotion: 'calm', amount: .6, look: () => BOOK_LAND }, { who: 'galen', t: S.held, emotion: 'resolve', amount: .85, look: BANK_LOOK },
    { who: 'haldor', t: .1, emotion: 'calm', amount: .5, look: BOAT_LOOK }, { who: 'haldor', t: S.pair, emotion: 'doubt', amount: .3, look: BOAT_LOOK }, { who: 'haldor', t: S.sh, emotion: 'joy', amount: .45, look: BANK_LOOK },
    { who: 'att1', t: .1, emotion: 'fear', amount: .4, look: GAL_EYE }, { who: 'att2', t: .1, emotion: 'fear', amount: .4, look: GAL_EYE },
  ],
  lines: [{ ...LINES.find(l => l.id === 'vi-wall-2'), to: 'galen', emotion: 'contempt', amount: .75, after: 'contempt' }, { ...LINES.find(l => l.id === 'ga-wall-3'), to: 'vira', emotion: 'calm', amount: .55, after: 'calm' }, { ...LINES.find(l => l.id === 'vi-laugh'), to: 'galen', emotion: 'smile', amount: .8, after: 'smile' }, { ...LINES.find(l => l.id === 'vi-yield-3'), to: 'galen', emotion: 'resolve', amount: .6, after: 'resolve' }] });
const FACES = { vira1: ['vira'], vira2: ['vira'], galenA: ['galen'], point: ['galen'], boards: [], boards2: [], pair: ['haldor', 'galen'], galenB: ['galen'], galenC: ['galen'], water: ['vira'], laugh: ['vira'], throw: ['vira', 'galen'], pick: ['galen', 'vira'], sh: ['galen', 'haldor'], viraC: ['vira'], held: ['galen', 'haldor'], endw: ['galen'], river: ['vira'], banners: [] };
const ROLL_MAX = 10 * PI / 180, _hr = V(0, 0, 0), _hq = new T.Quaternion();
const eyeRoll = h => { _hr.set(1, 0, 0).applyQuaternion(h.getWorldQuaternion(_hq)); return Math.asin(Math.max(-1, Math.min(1, _hr.y))); };
function holdRoll(h) { for (let i = 0; i < 3; i++) { const r = eyeRoll(h), over = r - Math.max(-ROLL_MAX, Math.min(ROLL_MAX, r)); if (Math.abs(over) < .003) return; const z0 = h.rotation.z; h.rotation.z = z0 - over; if (Math.abs(eyeRoll(h)) > Math.abs(r)) h.rotation.z = z0 + over; } }
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); for (const n of on) if (actors[n].head) holdRoll(actors[n].head); }

// ================================================================== the scene (the pocket kit: the flashes' own light and look)
K.SCENE_LIGHT.e3Stonehill ??= { focus: placeAt3('stonehill', [4, 8, 0]), fogNear: 170, fogFar: 560, horizon: 0xc9d8e2, shadow: 60 };
const BYSHOT = { flashM: 'houses' };
const FP = flashPockets({ stage, shots: SHOTS, byShot: BYSHOT }); FP.hold('houses', ...houses.map(h => h.group));
const directors = { reedford: t => { FP.sync(t); const n = shotAt(t).name; pose(n, t); applyFaces(t, FACES[n] ?? []); if (!FP.pk.pocketAt(t)) sets.light(); } };

// ================================================================== the lenses (camera-shots' own calls: pushIn on every hold; fixed lenses with their numbers named, the faces' lenses stand off the figure they are on)
const LP = (x, y, z) => V(LEAPAT[0] + x, GYF + y, LEAPAT[2] + z);
const fixed = (shot, pos, look, fov, rate = .012) => pushIn(() => ({ pos, look, fov }), { from: S[shot], rate });
const onBoat = (shot, [dx, dy, dz], [ly = 1.6, lx = 0], fov, rate = .012) => pushIn(t => { const b = boatPos(t), p = P(b.x + dx, b.y + dy, b.z + dz), l = P(b.x + lx, b.y + ly, b.z + .1); return { pos: p, look: l, fov }; }, { from: S[shot], rate });
const CAMS = {
  // banners: the five banners on the bank, from the river (CROWD S1 `standArc` along the bank: the line of the host, wide)
  banners: (() => { const w = (x, z) => { const a = at(x, 0, z); return [a[0], a[2]]; }, hp = (x, h, z) => { const a = w(x, z); return [a[0], h, a[1]]; };      // CROWD_SHOTS S1 `passAndRise` (the test's pass along the standing host's nearest rank, out and up over the whole host): along the line of the bearers from the river side, then up and back over the bank
    const c = CS.passAndRise({ at: S.banners, rank: [w(54.4, -10), w(54.4, 10)], out: [1, 0], ground: LV, centre: w(57, 0), wide: [hp(66, 5.5, 13), hp(71, 7.5, 9), hp(77, 9, 5)], len: 5.0, lookUp: 1.6, fov: [46, 42], clear: 7 }); return Object.assign((t, k) => ({ ...c(t, k), lens: { fstop: 8, focus: 9 } }), c); })(),      // (2026-12-30: a set distance, stopped down: focused on the bearers, the lens went soft on the whole bank as it passed the last of them)
  // river: Vira's boat mid-river, from the bank (a long lens across the water)
  river: fixed('river', P(61.5, LV + 1.4, -5), P(88, 5.4, 1.3), 22, .006),
  // vira1, vira2, viraC: her face from the bank's side of the boat, close (FACE S3a-S3e: the shot and the answer across the water)
  vira1: onBoat('vira1', [-2.6, 2.1, -1.2], [2.0], 28, .02), vira2: onBoat('vira2', [-2.2, 1.9, 1.4], [2.0], 26, .02),
  // cliffs: Fenwall's cliffs over the Heron, from the levee (the cutaway; C's set)
  cliffs: fixed('cliffs', P(62, LV + 2.4, -8), P(126, 13, -48), 34, .01),
  galenA: fixed('galenA', P(62.4, LV + 1.75, -.4), P(58.7, LV + 1.62, 1.6), 28, .02),
  point: fixed('point', P(55.8, LV + 2.0, 7.2), P(62.4, LV - .7, -.6), 46, .006),      // (B-16: Galen AND the broken boards he points at are in the frame, from the bank behind and aside)
  // flashC: clip 20's `split` lens (the magic-vfx test's turningWide over the breach, its numbers as clip20.js has them), the breach here
  flashC: (() => { const c = P(BREACH[0], 0, BREACH[1]); c.y = gy(BREACH[0], BREACH[1]); const w = CS.turningWide({ at: S.flashC, len: 2.7, centre: [c.x, c.y, c.z], az: [97, 83], r: [20, 18], h: [9, 8], fov: 40, roll: [-2, 2], drift: [-4, 0] }); return t => CS.deepLens(w(t), V(c.x, c.y + 1, c.z), 6); })(),      // (clip 20's az, fov, roll and drift scaled to this meadow: the lens nearer, the two halves fill the frame)
  boards: fixed('boards', P(58.4, LV + 3.8, 3.4), P(65.6, 4.0, -3.0), 40, .012),
  flashP: fixed('flashP', LP(-1.2, 1.15, 5.0), LP(-1.0, 1.15, 0), 40, .004),
  boards2: fixed('boards2', P(58.6, LV + 3.4, 0.6), P(65.8, 4.0, -3.0), 36, .014),
  pair: fixed('pair', P(64.4, LV + 1.65, 0.4), P(58.4, LV + 1.5, .4), 36, .01),
  galenB: fixed('galenB', P(60.4, LV + 1.7, 4.8), P(58.7, LV + 1.6, 1.6), 30, .02),
  flashM: fixed('flashM', SHP(2.6, GH + 5.2, -2.6), SHP(-.5, GH + .6, -6.0), 36, .004),      // (high enough to see the mason's hand over the cobble course, as clip 12's walls)
  galenC: fixed('galenC', P(62.6, LV + 1.7, -.6), P(58.7, LV + 1.6, 1.6), 26, .02),
  water: onBoat('water', [-5.5, 2.0, -2.8], [1.6], 38, .01),
  laugh: onBoat('laugh', [-2.4, 2.1, -1.0], [2.0], 26, .02),
  throw: fixed('throw', P(60.2, LV + 2.4, -5.0), P(62.4, LV + .9, 1.5), 50, .01),
  pick: fixed('pick', P(59.9, LV + 1.4, 6.2), P(59.2, LV + .6, 1.7), 36, .02),
  sh: fixed('sh', P(63.0, LV + .55, 4.8), P(59.5, LV + 1.1, 8.2), 40, .02),
  viraC: onBoat('viraC', [-2.3, 2.1, -1.1], [2.0], 26, .02),
  held: fixed('held', P(63.8, LV + 1.0, -2.8), P(59.4, LV + 1.9, 1.0), 38, .012),
  endw: (() => { const w = (x, z) => { const a = at(x, 0, z); return [a[0], a[2]]; }, hp = (x, h, z) => { const a = w(x, z); return [a[0], h, a[1]]; };      // CROWD_SHOTS S1 `passAndRise` again, the other way along the rank, for the end: the host beating, then out and up over the bank
    return CS.passAndRise({ at: S.endw, rank: [w(54.4, 10), w(54.4, -10)], out: [1, 0], ground: LV, centre: w(57, 0), wide: [hp(66, 5.5, -13), hp(71, 7.5, -9), hp(77, 9, -5)], len: 3.4, lookUp: 1.6, fov: [46, 42], clear: 7 }); })(),
};
const shots = SHOTS.map(shot => ({ ...shot, cam: CAMS[shot.name] }));
const SUBJECT = { banners: bearers, river: vira, vira1: vira, cliffs: [], vira2: vira, galenA: galen, point: galen, flashC: chus, boards: [], flashP: [], boards2: [], pair: [haldor, galen], galenB: galen, flashM: [], galenC: galen, water: vira, laugh: vira, throw: [vira, galen], pick: galen, sh: heroes, viraC: vira, held: galen, endw: [galen, haldor] };
const CLOSE = ['vira1', 'vira2', 'galenA', 'galenB', 'galenC', 'laugh', 'viraC', 'pick', 'flashM'];
const SUN = { dir: [-.55, .4, -.45], color: '#ffe0b0', intensity: 2.6, shadow: .9, soft: .05 };
// (a shot with no figure to light has `[]` for its subject: the look rig took [] as a point of NaNs, so Theater's Cinema quality (its focus and light) drew the shot black on a seek: such a shot's subject is the point its lens looks at)
const subjOf = n => { const s = SUBJECT[n]; return Array.isArray(s) && !s.length ? (t => CAMS[n](t).look) : s; };
const litShots = createLookRig(stage, { default: 'natural' }).shots(shots.map(sh => ({ ...sh, look: BYSHOT[sh.name] ? { ...FP.look(sh.name), subject: subjOf(sh.name), close: CLOSE.includes(sh.name) } : { name: 'natural', time: 'day', sun: SUN, subject: subjOf(sh.name), sources: [], close: CLOSE.includes(sh.name), ...(sh.name === 'flashC' ? { haze: { color: '#d6dccc', from: 46, reach: 60, hills: .8, terrain: true } } : {}) } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 2101, ...MIX, ...opts });
await director.mount({ shots: litShots, light: FP.light((site, t) => sets.light(), sets.forgetLight), directors, soundtrack, wavBase64 });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, FP, galen, vira, haldor, boat, book, heroes, crowd, bearers, chus, houses, pose, LV, groundY: gy, boatPos, kits } });
