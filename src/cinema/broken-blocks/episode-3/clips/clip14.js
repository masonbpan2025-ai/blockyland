import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { createBake } from '../../../cineBake.js';
import { createLookRig } from '../../../cineLook.js';
import { faceScript, replacePaintedFace } from '../../../cineFaceAct.js';
import { route } from '../../../cineGait.js';
import * as IF from '../../../ironFigure.js';
import * as SF from '../../../cineSwordFight.js';
import * as FS from '../../../cineFigureSurface.js';
import * as A from '../../../cineActing.js';
import * as AR from '../../../cineArchery.js';
import { createMagicFx, FIRE_RAMP } from '../../../cineMagicFx.js';
import { createMinecraftSword, createMinecraftShield } from '../../../minecraftWeapons.js';
import { CAST_KIT } from '../../../brokenCastGemini4.js';
import * as RC from '../../../reedfordCast.js';
import { createAttack } from '../../../skillTests/cameraShotsAttack.js';
import { ATTACK_FRAMES } from '../../../skillTests/cameraShotsStory.js';
import { createShamanVolley } from './reedBattle/shamanVolley.js';
import { pushIn } from '../../../cineCamera.js';
import * as CS from '../../../cineCrowdShots.js';
import { groundY as testGround } from '../../../skillTests/allianceRushPlan.js';
import * as K from './common.js';
import { keepFaceSteps } from './faceSteps.js';
import { mixClip } from './sound.js';
import { makeVariant as MKV } from './variants.js';
import { createAllyWorld } from './reedBattle/allyWorld.js';
import { REED_HAZE } from './reedBattle/haze.js';
import { makeField, LIGHT_DAWN } from './reedBattle/field.js';
import { dressHaldor } from './reedBattle/kit.js';
import { CUT, E, END, FPS, FRAMES, LINES, S, ATTACK_LEN } from './clip14/timeline.js';
import { MIX, makeSound } from './clip14/sound.js';
export { END, E, FPS, FRAMES, LINES, S, MIX };
export const SHOTS = CUT;

// Clip 14 (III.2 Chu Strikes First; the full order, 2026-12-19): Chu's magic on the battle of Reedford, the magic-vfx test's Act I (S3-S10) on the field of clips 13 and 15. The world is the
// alliance-rush test's (reedBattle/allyWorld.js: both hosts drawn up, the dragon behind Chu's centre block, the crowds' copies); the people are the magic-vfx test's: the shamans loose
// glowing arrows (cineMagicFx.arrows) onto four men of the shield line, whose boards go up on Bors's "Lock shields!"; the staff, the bolt, the fire thrown, the face in slow motion and the landing
// are the camera-shots test's attack act (cameraShotsAttack.createAttack, as magicVfxMoves plays it), turned half way round (a group rotated 180 degrees about y) so that Chu's witch is on the
// levee in the east and the alliance in the west. Every shot is marked in clip14/ANNOTATED_STORY.md.
const F = await makeField();
const { stage, scene, mg, stage2, OX, OZ, LIFT } = F;
const { PI, sin, cos, min, max, hypot } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z), OFF = V(OX, LIFT, OZ);
const cam = (pos, look, fov = 40, roll = 0) => ({ pos: V(...pos), look: V(...look), fov, roll: roll * PI / 180 });   // (the camera-shots skill's lens grammar: fewSharp on the few, as clip 13 does)
const headOf = (f, up = .32) => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, up, 0)); };
const few = (c, figs, behind = 8, soft = .9) => CS.fewSharp(c, figs.filter(f => f && f.visible !== false).map(f => headOf(f)), { behind, soft, share: .18, min: .22 });
const EAST = -PI / 2, WEST = PI / 2, FR = 1 / FPS;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k;
const place = on => { if (on) mg.position.copy(OFF); else mg.position.set(0, 0, 0); mg.updateMatrixWorld(true); };
const toW = p => p.clone().add(OFF);
const camW = c => { const o = { ...c, pos: toW(c.pos), look: toW(c.look) }; if (c.lens?.focus?.isVector3) o.lens = { ...c.lens, focus: toW(c.lens.focus) }; return o; };
const A2W = p => V(-p.x, p.y, -p.z);                                   // the attack act's frame (rot, turned half way round) -> the group's
const actCam = c => { const o = { ...c, pos: A2W(c.pos), look: A2W(c.look) }; if (c.lens?.focus?.isVector3) o.lens = { ...c.lens, focus: A2W(c.lens.focus) }; return o; };
if (JSON.stringify(ATTACK_FRAMES) !== JSON.stringify(ATTACK_LEN)) throw new Error('clip14: the attack act\'s frames are not the timeline\'s');

// ================================================================== the people the clip adds to the test's world
const mk = (id, name) => K.makeFigure(id, { name });
const all = ps => Promise.all(ps);
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
const STEEL = { metalness: .28, roughness: .6 };
async function arm(f, item, length = 1.0) { f.props.weapon = await createMinecraftSword(f.handR, item, { length, depth: .06, hand: 'R', ...STEEL }); f.props.sword = f.props.weapon; f.props.tip = tipOf(f.props.weapon, length); A.gripAtGuard?.(f.props.weapon); IF.wristFists?.(f); return f; }
// the shield line's four men (the magic-vfx test's S4: four before a file of the archers): Bors, the man beside him who is struck, two more
const [bors, guardA, guardB, guardC] = await all([mk('bors', 'bors'), MKV('westmarchGuard', 1, 'guardA'), MKV('westmarchGuard', 2, 'guardB'), MKV('westmarchGuard', 3, 'guardC')]);
const MEN = [guardA, bors, guardB, guardC], MZ = [-3.6, -1.2, 1.2, 3.6], MX = -48.6;      // z of each in the line; x is the shield line's front
for (const f of MEN) f.userData.handOver = true;      // (B-30: a board raised from the side carry turns over the frames of the raise, not in one; ironFigure.js carryHeld)
// Chu's shamans: two of the test's, two of the magic-vfx test's, and the one who goes out to throw the fire
const shamanC = RC.chuShaman(0), shamanD = RC.chuShaman(1), shamanE = RC.chuShaman(2), shamanF = RC.chuShaman(3), thrower = RC.chuShaman(5);
shamanC.name = 'shamanC'; shamanD.name = 'shamanD'; shamanE.name = 'shamanE'; shamanF.name = 'shamanF'; thrower.name = 'thrower';
{ const m = new T.Mesh(new T.BoxGeometry(.15, .15, .15), new T.MeshStandardMaterial({ color: '#9dff8a', emissive: '#28d048', emissiveIntensity: 2.6, roughness: .5 }));
  m.name = 'ember'; m.position.set(0, -.03, 0); m.castShadow = false; m.userData.compact = false; m.userData.noFrame = true; thrower.handR.add(m); thrower.props.ember = m; }
// the attack act's five archers and five shield men (magicWorld.js's: the series' alliance designs, six of them with acting faces)
const { SKIN } = CAST_KIT;
const actingFace = (fig, look) => { replacePaintedFace(fig, look, IF.paintedFace); fig.userData.skin = look.skin; return fig; };
const ARCHER_IRIS = ['#1b348f', '#27408c', '#3a2a8a', '#1f4a9a', '#2a3a90'];
const boltArchers = [9, 10, 12, 13, 16].map((i, k) => { const f = RC.allianceArcher(i), skin = [SKIN.light, SKIN.villager, SKIN.olive, SKIN.dark][i % 4]; f.name = `boltArcher${k}`;
  actingFace(f, { skin, iris: ARCHER_IRIS[k], hair: [['#2a1c14', '#3e2a1a', '#1e1814'][i % 3], 0], beard: i % 3 === 1 ? '#3a2a1c' : undefined, browThick: .44 });
  f.props.bow = AR.makeBow({ side: 1 }); f.props.bow.rotation.x = PI / 2; f.handL.add(f.props.bow); return f; });
const fireShields = [10, 11, 12, 13, 14].map((i, k) => { const f = RC.allianceSoldier(i, ['qi', 'qi', 'yan', 'qi', 'song'][k]); f.name = k ? `fireShield${k}` : 'qiLeader'; return f; });
{ const hero = await MKV('westmarchGuard', 4, 'qiLeader');   // (the story's "one Westmarch soldier": a guard of the cast, his helmet on, no box of hair round his head)
  for (const k of ['sword', 'weapon', 'shield']) if (hero.props[k]) { hero.props[k].removeFromParent(); hero.props[k] = null; }
  fireShields[0] = hero; }
await all(fireShields.map(f => arm(f, 'iron_sword', 1.0)));
for (const f of fireShields) { f.props.shield = createMinecraftShield(f.handL, { width: .62, height: .94, gripGap: .125 }); f.props.shield.userData.face = .185; }
IF.shoulderCaps?.(thrower); for (const f of [shamanC, shamanD, shamanE, shamanF]) IF.shoulderCaps?.(f);   // (round 03, M-02: no shoulder comes off the body)
const ACT_FIGS = [thrower, ...boltArchers, ...fireShields];
const MINE = [...MEN, shamanC, shamanD, shamanE, shamanF, ...ACT_FIGS];

// ================================================================== the test's world, on the field
const story = { id: 'broken-blocks-3-clip14', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · Chu Strikes First', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.staff + 1, duration: END, fps: FPS, lines: LINES, labels: [] };
let D = null, NOW = 0;
const was = stage.groundAt; stage.groundAt = x => testGround(x); place(false);
const W = await createAllyWorld({ stage: stage2, group: mg, root: scene, only: ['order'], dress: dressHaldor, quiet: true,
  makeDirector: async cast => { D = await createDirector({ story, stage, cast: [...cast, ...MINE], audioDir: K.AUDIO_DIR }); return D; } });
stage.groundAt = was; place(true);
for (const a of [...W.cast, ...W.beasts, W.dragon, ...MINE]) if (!/^pair /.test(a.parent?.name ?? '')) mg.add(a);   // (the test's duel men stand in their pairs' groups: ctx.pose poses them relative to the pair; taken out of it they stand 50 m from their place)
const { P, GY } = W, TOP = GY + 2, WITCH = P.WITCH;
const act = (f, w, t, q = {}) => D.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const REST = A.addPose(A.POSES.restStand, { lean: .03, spine: .03, headPitch: .03 });
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride: _s, ...rest } = p; return rest; };
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };

// the half-turned group of the attack act: its people, its effects, what leaves a hand
const rot = new T.Group(); rot.name = 'attack act (turned half way round)'; rot.rotation.y = 0; mg.add(rot);   // (identity while the act is made: every lens and table of it is in its own frame; turned half way round after)
// Vira carries her crook staff in the right hand from here (the attack act's twirl is the right arm's): the test's staff is put away
{ const st = WITCH.props.staff; if (st && st.parent !== WITCH.handR && st.parent === WITCH.handL) WITCH.handR.add(st); }   // (round 02, M-07: her own cast-page staff, as in clip 13)
for (const f of [WITCH, ...ACT_FIGS]) rot.add(f);
const toAct = (x, z) => [-x, -z];
const WIT = toAct(51.2, .1), TH0 = toAct(14, 8), TH_FROM = toAct(49.4, 8.4), BL = toAct(-47, -12), BOLT = toAct(-60, 8);
place(false);
{ const st = WITCH.props.staff; if (st && !st.userData.crystal) { mg.updateMatrixWorld(true); let top = null, ty = -1e9; st.traverse(o => { if (o.isMesh) { const y = o.getWorldPosition(V(0, 0, 0)).y; if (y > ty) { ty = y; top = o; } } }); st.userData.crystal = top; } }
const ATK = createAttack({ witch: WITCH, thrower, archers: boltArchers, shields: fireShields }, { GY, pose: (fig, w, t, q) => act(fig, w, t, q), at: S.staff, root: rot, frames: ATTACK_FRAMES,
  places: { bolt: BOLT, fire: BL, witch: [WIT[0], WIT[1], TOP], thrower: TH0 } });
rot.add(ATK.set); rot.rotation.y = PI; place(true);
{ // the fire is green (the story, R13: Chu's colour), the same stages as the kit's measured ramp
  const green = ramp => ramp.map(([f, [r, g, b]]) => [f, f < 3 ? [Math.round(r * .66), g, Math.round(b * .8)] : [Math.round(r * .38), Math.min(255, g + 8), Math.round(b * .5)]]);
  ATK.effects.fireFx.ramp = green(FIRE_RAMP); ATK.effects.burnFx.ramp = green(FIRE_RAMP);
  ATK.effects.fireFx.stem = 22; ATK.effects.fireFx.flashHold = true;
  const SCORCH = [0x3b2c22, 0x4a382a, 0x2f2620, 0x5b5148]; ATK.effects.fireFx.scarCol = SCORCH; ATK.effects.boltFx.scarCol = SCORCH; ATK.effects.boltFx.crackle = .5; }
const FIRE_SHOW = ATK.effects.fireFx.show, FACE_SHOW = .42;

// ================================================================== the shield line's four men, the shamans on the lip with real bows, and the glowing arrows (MV 2, 4 and 11)
const SZ = [-5.2, -1.8, 1.8, 5.2], SM = [shamanC, shamanD, shamanE, shamanF], SX = 49.8;
const fxA = createMagicFx(mg, { ground: () => GY, lights: 2 });
const boardOf = fig => { const f = fig.props.shield?.userData.face ?? .185; return { min: [-.31, -f, -.47], max: [.31, -f + .06, .47] }; };   // the planks of a held board, in the shield's own frame (MV's)
const CHEST_FRONT = { face: [0, 0, -1], maxOff: 40 * PI / 180 };
const Pm = MEN.map(f => A.posesFor(f));
const TIPA = [.92, .8, .95, .8], tipB = (j, p, a) => SF.aimBoard(MEN[j], p, { normal: [0, sin(a), cos(a)], up: [0, cos(a), -sin(a)] });
const UPP = [0, 1, 2, 3].map(j => tipB(j, A.addPose([Pm[j].shieldHigh, A.blendPose(Pm[j].shieldBrace, Pm[j].shieldHigh, .5), A.blendPose(Pm[j].restStand, Pm[j].shieldHigh, .35, MEN[j]), A.addPose(A.blendPose(Pm[j].shieldHigh, Pm[j].shieldCrush, .45), { twist: -.28 })][j], { headPitch: -.12 }), TIPA[j]));
const DOWNP = [0, 1, 2, 3].map(j => tipB(j, A.addPose(A.blendPose(Pm[j].shieldBrace, Pm[j].shieldCrush, .5), { headPitch: -.1 }), TIPA[j] * .9));
const PEEKP = tipB(3, A.addPose(Pm[3].shieldBrace, { headPitch: .06, lean: -.04 }), TIPA[3] * .9);                      // ARCHERY S4's look over the rim, the board still tipped as it took the arrow
const BASE = MEN.map((f, j) => A.idle(41 + j * 7, { base: [Pm[j].restStand, Pm[j].heroStand, Pm[j].ready, Pm[j].restStand][j], kinds: ['shiftFoot', 'glance'], period: 1.3 + .15 * j }));
const UPAT = [E.BOARDS + .02, E.BOARDS - .05, E.BOARDS + .55, E.BOARDS + .1], T_CROUCH = S.follow;
const T_PEEK = S.behind + .1, T_DUCK = E.REL2[0] + E.FLIGHT - .05;       // guardC rises to look over his rim (S4), and is down again before the second volley comes in
const meMark = j => ({ x: MX, z: MZ[j], yaw: EAST });
const mixKey = (a, b, k) => Array.isArray(a) ? a.map((x, i) => lerp(x, b[i] ?? x, k)) : lerp(a, b, k);
let REACH = null;     // Bors's right arm out toward the fallen man (A.reach, as MV 11's Archer 3), solved at the first use
const menPoseAt = (j, t) => { const base = BASE[j](t), up = sm(UPAT[j], UPAT[j] + (j === 2 ? .45 : .3), t), dn = sm(T_CROUCH, T_CROUCH + .6, t);
  let p = A.blendPose(A.blendPose(base, UPP[j], up, MEN[j]), DOWNP[j], dn, MEN[j]);
  if (j === 0 && t > S.behind) p = { ...p, lean: (p.lean ?? 0) + .14 * sm(E.REL2[2] + E.FLIGHT, E.REL2[2] + E.FLIGHT + .5, t) };   // after the second volley he leans out toward the fallen man
  if (j === 3) { const pk = sm(T_PEEK, T_PEEK + .35, t) * (1 - sm(T_DUCK, T_DUCK + .3, t)); if (pk > 0) p = A.blendPose(p, PEEKP, pk, MEN[j]); }
  if (j === 1 && t > S.behind) { REACH ??= A.reach(MEN[1], Pm[1].shieldCrush, { side: 'R', toward: [1, -.15, .25], extend: .98, blade: null }); const k = sm(S.behind + .7, S.behind + 1.2, t); p = { ...p, armR: mixKey(p.armR ?? [0, 0], REACH.armR, k), elbowR: lerp(p.elbowR ?? 0, REACH.elbowR, k) }; }
  return p; };
let STRUCK_DOWN = null;     // the struck man's collapse onto his knees (the archery kit's A.collapse, MV 11), made when his arrow is solved
function menAt(t) {
  MEN.forEach((f, j) => {
    if (j === 2 && STRUCK_DOWN && t >= STRUCK_DOWN.at) { const p = STRUCK_DOWN(t), r = A.resolve(f, { y: p.y ?? GY }, p); act(f, r, t, r.q);
      if (p.lie && !p.airborne) { f.updateMatrixWorld(true); const low = A.lowestOf(f) - GY; if (Math.abs(low) > .012) { const r2 = A.resolve(f, { y: (p.y ?? GY) - low + .004 }, p); act(f, r2, t, r2.q); } }
      return; }
    const r = A.resolve(f, { ...meMark(j), y: GY }, menPoseAt(j, t)); act(f, r, t, r.q);
  });
}
const boardPt = (j, at) => s => { menAt(s); const sh = MEN[j].props.shield; sh.updateMatrixWorld(true); return sh.localToWorld(V(at[0], -(sh.userData.face ?? .185), at[1])); };
const chestPt = s => { menAt(s); MEN[2].updateMatrixWorld(true); return MEN[2].chest.localToWorld(V(-.14, .1, -.2)); };
const onBoard = j => ({ part: MEN[j].props.shield, poseAt: s => menAt(s), box: boardOf(MEN[j]), sink: .035 });
place(false);
const VOLLEY = createShamanVolley({ root: mg, fx: fxA, pose: (fig, w, t, q) => act(fig, w, t, q),
  shamans: SM.map((fig, i) => ({ fig, x: SX, z: SZ[i], y: TOP, toward: [-30, 0] })),
  shots: [
    // the first volley: three into boards, the last (his own frame) into the chest of the man beside Bors, who goes down on his knees (the kit's collapse)
    { who: 0, release: E.REL1[0], time: E.FLIGHT - .06, gravity: E.GRAVITY, target: boardPt(0, [-.1, .1]), stick: onBoard(0) },
    { who: 1, release: E.REL1[1], time: E.FLIGHT - .02, gravity: E.GRAVITY, target: boardPt(1, [0, .1]), stick: onBoard(1) },
    { who: 2, release: E.REL1[2], time: E.FLIGHT + .02, gravity: E.GRAVITY, target: boardPt(3, [.1, .1]), stick: onBoard(3) },
    { who: 3, release: E.REL1[3], time: E.FLIGHT + .06, gravity: E.GRAVITY, target: chestPt, sink: .12, stick: { ...AR.bodyBox(MEN[2], 'chest', { armour: .03 }), ...CHEST_FRONT, poseAt: s => menAt(s), sink: .1 },
      onSolved: sh => { STRUCK_DOWN = A.collapse(MEN[2], { at: sh.flight.hit + FR, kind: 'knees', from: Pm[2].restStand, mark: { x: MX, z: MZ[2], yaw: EAST }, dir: [-1, 0], ground: GY }); } },
    // the second volley (MV 10), off screen under `land` and landing in `behind`: one into a board, two into the grass before the line
    { who: 0, release: E.REL2[0], time: E.FLIGHT, gravity: E.GRAVITY, target: [MX + 1.5, GY + .02, MZ[0] + .9] },
    { who: 1, release: E.REL2[1], time: E.FLIGHT, gravity: E.GRAVITY, target: boardPt(1, [.12, -.1]), stick: onBoard(1) },
    { who: 2, release: E.REL2[2], time: E.FLIGHT, gravity: E.GRAVITY, target: [MX + 1.2, GY + .02, MZ[3] - .6] },
  ] });
place(true);
const HIT = VOLLEY.list.filter(sh => sh.release < 5).map(sh => sh.flight.hit);   // when each of the first four arrows lands (sorted by release: A, Bors, C, the struck man)
// ---- the thrower: with the shamans on the lip, then out across the meadow to his mark (the act's, in its frame), where the act takes him
const T_TAKE = ATK.times.AT.throw - .45;
const RUN = route([[1.3, TH_FROM[0], TH_FROM[1], { yaw: facing2(TH_FROM, TH0) }], [T_TAKE, TH0[0], TH0[1], { yaw: facing2(TH0, BL) }]], { leg: thrower });
function facing2(a, b) { return Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])); }
const idleTH = live(99, REST, .03);
function throwerWalk(t) {
  const g = RUN(t);
  if ((g.stride ?? 0) > .03) act(thrower, { ...g, y: GY }, t, { ...A.runStyle(g, { carry: 'pump' }), y: GY });
  else act(thrower, { x: g.x, z: g.z, yaw: g.yaw, y: GY }, t, { ...REST, ...idleTH(t), y: GY });
}
const T_ACT_FX = t => t;   // (the act's clock is the film's until the strike)
function attackAt(t, camAct) {
  const s = ATK.clock(t);
  WITCH.visible = true;
  for (const id of ['staff', 'strike']) ATK.bodies(id, s, t);
  ATK.bodies('follow', s, t);
  if (t < T_TAKE) throwerWalk(t); else ATK.bodies('throw', s, t);
  const id = ATK.shots.findLast(q => t >= q.at - 1e-9)?.id;
  ATK.effects.fireFx.show = id === 'slow' ? FACE_SHOW : FIRE_SHOW;
  ATK.fx.update(s, { position: camAct });
  { const H = fireShields[0], k = sm(ATK.times.LAND_F + .3, ATK.times.LAND_F + .6, t);   // after the landing he breathes and shakes: never a freeze (round 03, M-03)
    if (k > 0) { H.chest.rotation.x += k * (.035 * sin(t * 5.2) + .012 * sin(t * 13)); H.head.rotation.z += k * .03 * sin(t * 3.3); H.head.rotation.x += k * .015 * sin(t * 6.1); H.updateMatrixWorld(true); } }
}

// ================================================================== the world in the shot: both hosts on their ground, the crowds' copies, the people of the clip over them
const ZONES = [[-60, 8, 13], [-47, -12, 11], [MX, -2.4, 5.6], [MX, 2.4, 5.6], [SX, 0, 8.5], [51.2, .1, 6]];   // where the clip's own people stand (the shamans on the lip, Vira alone): the copies are not drawn there
const inZone = (x, z) => ZONES.some(([a, b, r]) => hypot(x - a, z - b) < r);
const MINESET = new Set([WITCH, ...MINE]);
const sB = t => W.S0.order + .7 + t;                                        // the battle's second, at the film's own speed (round 03, B-02: no rank stands still)
function world(t) {
  const s = sB(t), tt = W.TT.order + max(0, s - W.S0.order);
  const k = sm(E.BOARDS, E.BOARDS + .6, t);
  W.drawAt('order', s, tt, { drop: e => inZone(e.x, e.z), alter: st => (st.side === 'al' && st.kind !== 'horse' && !(st.dead > 0) && st.x < -30 && k > 0 ? { ...st, guard: Math.max(st.guard ?? 0, k), crouch: Math.max(st.crouch ?? 0, .42 * k), lean: (st.lean ?? 0) + .1 * k, headPitch: (st.headPitch ?? 0) + .25 * k } : null) });
  for (const a of [...W.cast, ...W.beasts]) if (!MINESET.has(a) && inZone(a.position.x, a.position.z)) a.visible = false;
}
const POSED = { t: -1 };
const camGroup = (sh, t) => { const q = ATK.shots.find(q => q.id === sh.id); return q ? A2W(ATK.camAt(t).pos) : OWN[sh.id](t).pos; };
const FACED = [...W.cast, ...MINE];
const directors = { battle: t => { NOW = t; const sh = CUT.findLast(c => t >= c.at - 1e-6) ?? CUT[0];
  place(false);
  try {
    world(t);
    for (const f of [...MEN, ...SM, thrower, ...ACT_FIGS, WITCH]) f.visible = true;
    P.SH1.visible = P.SH2.visible = false;       // (the test's assassin and archer are Vira's in clip 13; Chu's shamans here are the four masked)
    menAt(t); VOLLEY.at(t);
    const cg = camGroup(sh, t); attackAt(t, V(-cg.x, cg.y, -cg.z)); fxA.update(t, { position: cg });
    if (t < S.throw - 1e-6) thrower.visible = false;   // (B-23: the thrower is first seen in his own shot, as he takes his mark: before it he ran in the levee, at the meadow height, so he is not drawn; no one seen appears or vanishes in a shot)
    if (sh.id === 'staff') for (const f of [...SM, thrower]) f.visible = false;   // (MV 5 / CAMERA S19: the act's lens sees her alone)
    const ids = { bors: ['bors', 'guardA', 'guardB', 'guardC'], glowhit: ['bors', 'guardA', 'guardB', 'guardC'], loose: ['bors', 'guardA', 'guardB', 'guardC'], arc: ['bors', 'guardA', 'guardB', 'guardC'], behind: ['bors', 'guardA', 'guardB', 'guardC'], staff: ['vira'] }[sh.id];
    if (ids) { for (const n of ids) actors[n].updateMatrixWorld(true); face.apply(t, ids.filter(n => actors[n].visible), { headShare: .4 }); }
    ATK_FACES(t);
  } finally { place(true); }
  keepFaceSteps(FACED);   // (2026-12-24: last, after the layers' watch and the faces: a face's pieces before its skin, the hair before the head: faceSteps.js)
  POSED.t = t;
} };
// ================================================================== faces: Bors's line, Vira's look, and the attack act's own beats (the magic-vfx film's)
const actors = { bors, vira: WITCH, guardA, guardB, guardC };
const headWorld = f => () => { f.updateMatrixWorld(true); return headOf(f); };
const GUARD_BEATS = (() => { const h = HIT, F = FR;   // MV 4's glowFaces: fierce at first; surprise at the glow, a frown, fear, alarm, each on its own frame; strain on the frame before each man's arrow; then each as he is
  return [
    { who: 'guardA', t: 0, emotion: 'fury', amount: .8 }, { who: 'guardA', t: E.REL1[0] + 1.3, emotion: 'surprise', amount: .8 }, { who: 'guardA', t: h[0] - F, emotion: 'fear', amount: .7 }, { who: 'guardA', t: h[0] + 14 * F, emotion: 'fury', amount: .8 }, { who: 'guardA', t: S.behind + .35, emotion: 'alarm', amount: .7 },
    { who: 'bors', t: h[1] - F, emotion: 'alarm', amount: .7 }, { who: 'bors', t: h[1] + 18 * F, emotion: 'fury', amount: .85 }, { who: 'bors', t: S.behind + .6, emotion: 'resolve', amount: .9 },
    { who: 'guardB', t: 0, emotion: 'fury', amount: .8 }, { who: 'guardB', t: E.REL1[3] + 1.5, emotion: 'alarm', amount: .8 }, { who: 'guardB', t: h[3] - F, emotion: 'fear', amount: .9 }, { who: 'guardB', t: h[3] + 2 * F, emotion: 'pain', amount: 1 },
    { who: 'guardC', t: 0, emotion: 'fury', amount: .8 }, { who: 'guardC', t: E.REL1[2] + 1.1, emotion: 'alarm', amount: .8 }, { who: 'guardC', t: h[2] - F, emotion: 'fear', amount: .8 }, { who: 'guardC', t: h[2] + 12 * F, emotion: 'resolve', amount: .9 },
    { who: 'guardC', t: T_PEEK, emotion: 'alarm', amount: .8, look: () => V(60, 6, 0) }, { who: 'guardC', t: T_PEEK + .7, emotion: 'fear', amount: .8, look: headWorld(guardB) }, { who: 'guardC', t: T_DUCK + .35, emotion: 'resolve', amount: .9 },
  ]; })();
const HERO_NAME = fireShields[0].name, AT_SLOW = ATK.times.AT.slow;
const actBeats = ATK.faceBeats.map(q => q.emotion === 'shout' ? { ...q, emotion: 'alarm' } : q).map(q => q.who === HERO_NAME && Math.abs(q.t - AT_SLOW) < 1e-6 ? { ...q, t: q.t - 6 * FR } : q);   // (round 03, the mouth opens on the cut's own frame, not 4-8 frames after it)   // (round 02, S-06, m-02: the act's own beats for the archers and the hero, each his own, the pain on the act's frame)
const face = faceScript({ cast: { ...actors, ...ATK.faceCast }, duration: END, cuts: CUT.slice(1).map(s => s.at), opening: { bors: 'resolve', vira: 'contempt', guardA: 'fury', guardB: 'fury', guardC: 'fury' },
  beats: [{ who: 'bors', t: E.BORS - .3, emotion: 'resolve', amount: .9, look: () => V(0, GY + 3, 0) }, { who: 'bors', t: S.bors + 1.1, emotion: 'resolve', amount: .9 },
    { who: 'vira', t: S.staff, emotion: 'contempt', amount: .9, look: () => V(-60, 8, 0) }, { who: 'vira', t: S.staff + 1.0, emotion: 'resolve', amount: .9, look: null }, ...GUARD_BEATS, ...actBeats],
  lines: [{ ...LINES[0], emotion: 'resolve', amount: 1, after: 'resolve', look: () => V(0, GY + 3, 0) }] });   // (round 03: an open-mouthed 'shout' holds the mouth; 'resolve' lets the talk move the lips on every word)
const ATK_FACES = t => { for (const a of Object.values(ATK.faceCast)) if (a.visible) a.updateMatrixWorld(true); face.apply(t, Object.keys(ATK.faceCast), { headShare: 0 }); };
D.expressions && ATK.expressions.forEach(([name, keys]) => D.expressions(name, keys, .1));

// ================================================================== the lenses (the group's frame; each through the group's offset)
const poseAt = t => { if (POSED.t !== t) directors.battle(t); mg.updateMatrixWorld(true); };
const reset = t => { NOW = t; place(false); try { W.reset(); } finally { place(true); } };
const light = () => F.light(LIGHT_DAWN);
const headNow = f => { f.updateMatrixWorld(true); return headOf(f); };
const FL = i => VOLLEY.flightsOf(i)[0];
const OWN = {
  // MV 2's shamans' lens: low, below the lip, 15 degrees up, rolled 11 degrees, the stop solved for the four, nobody else in the frame (Chu's copies are cleared from the lip's strip)
  loose: t => { const k = clamp((t - S.loose) / 1.4); return few(cam([lerp(43.2, 42.8, k), GY + .7, lerp(7.2, 6.8, k)], [49.8, TOP + 1.4, lerp(.3, .1, k)], lerp(52, 49, k), 11), SM, 9); },
  // MV 3's arc: the lens beside shaman 1's arrow at its speed, 3 m back and 2.4 m to its side, the field far below; the shield line comes up as it ends
  arc: t => { const fl = FL(1), e = fl.at(clamp(t, fl.release + .05, fl.hit - .05)), p = e.pos, vh = V(e.vel.x, 0, e.vel.z).normalize(), sd = V(-vh.z, 0, vh.x), k = clamp((t - S.arc) / 1.0);
    return cam([p.x - vh.x * 3.0 + sd.x * 2.4, p.y + .8 - .3 * k, p.z - vh.z * 3.0 + sd.z * 2.4], [p.x + vh.x * 5, p.y - .9 - 1.2 * k, p.z + vh.z * 5], 50, -4.6); },
  // MV 4's lens: before the line, low, across it from its front, the four at one depth, the arrows coming over the lens into the boards
  glowhit: t => { const k = clamp((t - S.glowhit) / 1.8); return few(cam([MX + 7.6 - .35 * k, GY + .95, -1.1], [MX - .2, GY + 1.3, -.2], 44, 2.3), MEN, 6); },
  bors: t => { const h = headNow(bors), k = clamp((t - S.bors) / 1.4); return few(cam([h.x + lerp(3.4, 3.0, k), h.y + .15, h.z + lerp(2.6, 2.2, k)], [h.x, h.y + .25, h.z], 30, lerp(2, -1, k)), [bors], 6); },
  // MV 11's lens: before the line's end, low, along and across the files: the man who peeks over his rim, the fallen man, Bors reaching, the host soft behind
  behind: t => { const k = clamp((t - S.behind) / 2.2); return few(cam([lerp(-43.4, -43.9, k), GY + .95, lerp(7.2, 6.4, k)], [-48.9, GY + 1.0, lerp(1.2, .6, k)], lerp(46, 42, k), lerp(-1, 1, k)), [guardC, guardB, bors, guardA], 6); },
};
// `throw`: the act's lens turned about the thrower (and a little more head room), so that the levee and Chu's host stand behind him where he came from (the lead: keep the timing)
const TURN = { throw: c => { const tp = thrower.getWorldPosition(V(0, 0, 0)).sub(OFF), off = c.pos.clone().sub(tp), d = c.look.clone().sub(c.pos); d.y = 0;
  let best = 0, bx = -9; for (let a = -75; a <= 75; a += 5) { const o = off.clone().applyAxisAngle(V(0, 1, 0), a * PI / 180), dx = -o.x / Math.max(1e-6, hypot(o.x, o.z)) - .01 * Math.abs(a); if (dx > bx) { bx = dx; best = a; } }
  const o2 = off.clone().applyAxisAngle(V(0, 1, 0), best * PI / 180); return { ...c, pos: tp.clone().add(o2), look: c.look.clone().add(V(0, .3, 0)), fov: c.fov + 3 }; } };
const SUN = { dir: LIGHT_DAWN.sun, color: '#ffdcb4', intensity: 1.8 };
const HAZE = { start: 22, reach: 190 };
const LENS = {}, LOOK = {};
const subjectOf = id => ({ loose: SM, arc: [], glowhit: MEN, bors: [bors], behind: MEN }[id] ?? []);
for (const sh of CUT) {
  const q = ATK.shots.find(x => x.id === sh.id);
  if (q) { LENS[sh.id] = t => { poseAt(t); let c = actCam(q.cam(t)); if (TURN[sh.id]) c = TURN[sh.id](c); return camW(c); }; LOOK[sh.id] = { name: 'natural', time: 'dusk', sun: SUN, subject: q.subject, ...(q.lookMore ?? {}), side: 'face', haze: REED_HAZE, air: { strength: .08 } }; }
  else { LENS[sh.id] = t => { poseAt(t); let c; place(false); try { c = OWN[sh.id](t); void 0; } finally { place(true); } return camW(c); };
    const lo = sh.at, hi = sh.at + sh.frames / FPS;
    LOOK[sh.id] = { name: 'natural', time: 'dusk', sun: SUN, subject: subjectOf(sh.id).length ? subjectOf(sh.id) : (t => LENS[sh.id](t).look), ...(['loose', 'arc', 'behind'].includes(sh.id) ? {} : { side: 'face' }), sources: [...fxA.sourcesIn(lo, hi), ...ATK.fx.sourcesIn(ATK.clock(lo), ATK.clock(hi))], haze: REED_HAZE, air: { strength: .08 } }; }
}
const rig = createLookRig(stage, { default: 'natural' });
const shots = rig.shots(CUT.map(sh => { const q = ATK.shots.find(x => x.id === sh.id); return { at: sh.at, scene: 'battle', name: sh.id, cam: LENS[sh.id], look: LOOK[sh.id], ...(q?.smear ? { smear: q.smear } : {}) }; }));
compactCast([...W.cast, ...W.beasts, ...MINE], { rig, skipHidden: true });
directors.battle = W.steady(directors.battle, CUT, END);      // (nobody of the crowds comes or goes inside a shot: reedBattle/allyWorld.js)
const physics = createBake({ duration: END, from: 0 });

// ================================================================== the sound
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: makeSound(ATK.times), seed: 314, ...MIX, ...opts });
await D.mount({ shots, directors, reset, light, physics, soundtrack, wavBase64, watch: [] });
Object.assign(window.pilot, { cast: [...W.cast, ...MINE], fps: FPS, sound: makeSound(ATK.times), solidsAllow: [], compact: compactPilot(), times: { ...S, ...E }, shotsList: CUT, debug: { W, D, mg, rot, stage, F, camW, ATK, VOLLEY, MEN, bors, thrower, WITCH, fxA },
  probe: () => { const out = []; for (const t of [0.5, 1.0, 2.0, 3.0, 3.4, 3.8, 6.0, 9.0, 10.0, 12.0]) { poseAt(t); place(false); mg.updateMatrixWorld(true); const wp = o => { const p = o.getWorldPosition(V(0, 0, 0)); return [+p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1)]; };
    out.push({ t, bors: wp(bors), guardB: wp(guardB), witch: wp(WITCH), thrower: wp(thrower), sh: SHM.map(wp), hero: wp(fireShields[0]), arch: wp(boltArchers[0]), arrow: VOLLEY.seqs.slice(0, 3).map(q => wp(q.list[0].mesh)) }); place(true); } return out; } });
