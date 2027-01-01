import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { pushIn } from '../../../cineShots.js';
import { createLookRig } from '../../../cineLook.js';
import { studioLogoSoundtrack } from '../../../cineStudioLogo.js';
import { createBoatModel } from '../../../../boatModel.js';
import { createFilmDragon, dragonReady, stride } from '../../../cineDragon.js';
import { texBox, blockTex, blockMaterial } from '../../../claudeStage.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import * as SW from '../../../cineSwordFight.js';
import * as DR from '../../../cineDrum.js';
import { faceScript } from '../../../cineFaceAct.js';
import * as EC from '../../episode-2/cast.js';
import { AT as AT_D } from '../../../skillTests/drummingStory.js';
import { LIGHT_DAWN, LIGHT_MORNING } from './reedBattle/field.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeVariant as MKV } from './variants.js';
import { createDrumMoves } from './drumMoves3.js';
import { bannerGroup } from './clip21/sets.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { wristFists } from '../../../ironFigure.js';
import { MARK as YM, QI_DAWN, CLANG, makeQiFoot, footIdles, standOnBuckle, clangLens, makeSparks } from './yanBattle/flashes.js';   // (re-pointed to the new Yan battle, 2026-12-18: clips 3 and 7's moments, by name)
import { makeSets } from './clip00/sets-hooks.js';
import { flashPockets } from '../pockets.js';
import { placeAt3, G0 } from '../sets.js';
import { E, END, FPS, FRAMES, LINES, LOGO, S, SHOTS } from './clip00/timeline-hooks.js';
import { MIX, makeSound } from './clip00/sound-hooks.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 0 (PLAN row 0, R24), built last, 2026-12-17, the speed process: the Blocky Studio logo as its skill's test plays it (clip00/sets.js: the studio far from every place, episode 1's clip 0 form), black, then six hooks of 2.2 s,
// each its SOURCE clip's shot staged again in that clip's own place and light by the pocket kit (pockets.js, places.js FLASH_PLACES) from the source's own modules and calls, never edited, with its own sound (clip00/sound.js):
// Qi cresting the ridge into the dawn (clip 3 as clip 22's flash stages it), the axe on the gold buckle (clip 7: SWORD S6 standCut on the hips), Chu's boats out of the mist with the dragon wading up between the lead boats (the new clip 13's `boats` shot, re-pointed 2026-12-20),
// Galen at the great drum (the new clip 17: drumMoves3.js, the test's own great-drum lens, the corps fresh), the red bow raised (clip 23: BODY S7's salute, its `hero` lens) and the six realms' swords to the sky (clip 24's oath, B-19, 2026-12-21: it replaced the brick hook of the cut clip 1; BODY S7's salute, ARM G21, CAM S5's low dolly). Marks in ANNOTATED_STORY.md.
const sets = await makeSets();
const { stage, scene, logo, ST, ST1 } = sets;
const { PI, sin, cos, min, max, hypot, atan2 } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const NORTH = 0, SOUTH = PI, EAST = -PI / 2, WEST = PI / 2;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const gA = (wx, wz) => { const g = stage.groundAt?.(wx, wz); return typeof g === 'number' && isFinite(g) ? g : 4; };
const gSm9 = (x, z) => { let a = 0; for (const [dx, dz] of [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5], [3, 0], [-3, 0], [0, 3], [0, -3]]) a += gA(x + dx, z + dz); return a / 9; };
const YA = (x, y, z) => V(...sets.at(x, y, z)), YW = (x, z) => ({ x: x + sets.OX, z: z + sets.OZ });                           // Yan's coordinates (clips 2, 3, 7)
const RA = (x, y, z) => V(...placeAt3('reedford', [x, y, z])), [ROX, , ROZ] = placeAt3('reedford', [0, 0, 0]);                   // Reedford's (clips 13, 17)
const SA = (x, y, z) => V(...ST(x, y, z)), [OXs, , OZs] = ST(0, 0, 0);                                                           // Suncrown's (clip 23)
K.SCENE_LIGHT.e3Yan ??= { focus: sets.at(120, 10, -60), fogNear: 160, fogFar: 600, horizon: 0xd6dde8, shadow: 70 };
const hideProps = (f, ks = ['sword', 'weapon', 'shield', 'axe', 'trident', 'dagger', 'spear', 'bow', 'crop', 'arrow', 'quiver']) => { for (const k of ks) if (f.props?.[k]) f.props[k].visible = false; };
const keysOfPose = q => Object.fromEntries(['twist', 'lean', 'tilt', 'spine', 'headYaw', 'headPitch', 'headRoll', 'look', 'lookAmt', 'shrugL', 'shrugR', 'liftL', 'liftR'].filter(k => q[k] !== undefined).map(k => [k, q[k]]));
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => i(t); };
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };

// ================================================================== the cast of the hooks
const mk = (id, name) => K.makeFigure(id, { name });
const all = ps => Promise.all(ps);
const [hA, bors, cvA, cvB, hB, chief, galen, haldorY, lucian, corin, aaron, duke, sorin, george, tusker] = await all([mk('haldorArmour', 'hA'), mk('bors', 'bors'), mk('qiCavalry0', 'cvA'), mk('qiCavalry0', 'cvB'), mk('haldorArmour', 'hB'), mk('raiderChief', 'chief'), mk('galen', 'galen'), mk('haldor', 'haldorY'),
  mk('lucian', 'lucian'), mk('corin', 'corin'), mk('aaron', 'aaron'), mk('westmarchDuke', 'duke'), mk('sorin', 'sorin'), mk('george', 'george'), mk('tusker', 'tusker')]);
const LORDS = [lucian, corin, aaron, duke, sorin, george, tusker], SWORD_LORDS = [lucian, corin, aaron, duke, sorin];
const corps = await all([0, 1, 2, 3].map(async i => { const f = await MKV('qiSwordsman', i + 1, 'cdr' + i); for (const k of ['sword', 'axe', 'shield', 'bow', 'spear']) if (f.props?.[k]) { f.props[k].removeFromParent(); f.props[k] = null; } return f; }));
for (const f of [hA, bors, cvA, cvB, galen, haldorY, ...LORDS]) hideProps(f);
for (const f of SWORD_LORDS) f.props.axe && (f.props.axe.visible = false);
{ const ax = tusker.props?.axe ?? tusker.props?.weapon; if (ax) { ax.userData.hold = 'upright'; ax.visible = true; } }
{ const st = george.props?.staff; if (st) { st.userData.hold = 'upright'; st.visible = true; } }
await all(SWORD_LORDS.map(async f => { const w = await createMinecraftSword(f.handR, 'iron_sword', { length: 1.0, depth: .06, hand: 'R', metalness: .28, roughness: .6 }); f.props.weapon = f.props.sword = w; { const o = new T.Object3D(); o.position.y = 1.0; w.add(o); f.props.tip = o; } A.gripAtGuard?.(w); wristFists?.(f); w.visible = true; }));
{ const w = hB.props.sword ?? hB.props.weapon; if (w) { hB.props.weapon = w; hB.props.tip ??= tipOf(w, .98); } }
chief.props.weapon = chief.props.axe; chief.props.tip = tipOf(chief.props.axe, .9);
const QIF = await makeQiFoot(mk, EC.realmShield);   // (re-pointed 2026-12-18: three of Qi's foot with their boards before Haldor in the ridge hook)
const cast = [hA, bors, cvA, cvB, hB, chief, galen, ...corps, haldorY, ...LORDS, ...QIF];
const story = { id: 'broken-blocks-3-clip00', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Opening', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, posterTime: S.ridge + 1.6, duration: END, fps: FPS, labels: [], lines: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
let tNow = 0;
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, q);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };

// ---- the sun and the ping: sprites
const spriteTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,248,220,1)'); r.addColorStop(.25, 'rgba(255,214,140,.7)'); r.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx; })();
const mkSprite = (color = 0xffffff) => { const s = new T.Sprite(new T.SpriteMaterial({ map: spriteTex, color, blending: T.AdditiveBlending, depthTest: true, depthWrite: false, transparent: true })); s.frustumCulled = false; scene.add(s); s.visible = false; return s; };
const sunS = mkSprite(), pingS = mkSprite(), pingB = mkSprite();

// ================================================================== 1. RIDGE (re-pointed 2026-12-18 to the new clip 3's heroLow and its PING, E.PING): Qi's host halted on the open snow before
// Yan's south gate at dawn, Haldor riding the last steps out before his centre with the azure and the crimson banners at his sides, three of Qi's foot with their boards
// before him, the PING on the buckle; the lens low in front of him, looking up (yanBattle/flashes.js QI_DAWN; clip 8's flashA and clips 22 and 23's flashQ are the same picture)
const horses = { hA: EC.warhorse({ name: 'hhA', coat: 'white' }), bors: EC.warhorse({ name: 'hbors', coat: 'chestnut' }), cvA: EC.warhorse({ name: 'hcvA', coat: 'chestnut' }), cvB: EC.warhorse({ name: 'hcvB', coat: 'chestnut' }) };
for (const h of Object.values(horses)) { scene.add(h); h.visible = false; }
const rid = { hA, bors, cvA, cvB };
for (const [f, c, tr] of [[cvA, 0x1e5fbf, 0xd8b040], [cvB, 0xb02020, 0xd8b040]]) { const g = bannerGroup(c, tr); g.position.y = -.25; f.handR.add(g); }
const SEATSQ = { hA: QI_DAWN.seats.haldor, bors: QI_DAWN.seats.bors, cvA: QI_DAWN.seats.bearA, cvB: QI_DAWN.seats.bearB }, HALT = 1.2;
const paths3 = Object.fromEntries(Object.entries(SEATSQ).map(([k, [x, z]], i) => { const a = YW(x, z + 2.0 + .2 * i), b = YW(x, z); return [k, R.ridePath([[0, a.x, a.z], [HALT, b.x, b.z, { stop: true }], [END + 10, b.x, b.z, { stop: true }]], { horse: horses[k], groundAt: gSm9, yaw0: QI_DAWN.yaw, phase: .1 * i })]; }));   // (the last two metres at a walk, halted at 1.2 s)
const mounts = Object.fromEntries(Object.keys(rid).map(k => [k, R.createMount(horses[k], rid[k], q => { const { x, z, yaw, ...rest } = q; act(rid[k], { x, z, yaw }, tNow, rest); })]));
const ARMK = ['armR', 'elbowR', 'wristR'];
const upOf = (f, i) => { const s = SW.armed(f, A.POSES.restStand, { toward: [.08 + .02 * (i % 3), 1, .12], extend: .98, blade: [0, 1, 0], side: 'R' }); return Object.fromEntries(ARMK.filter(n => s[n] !== undefined).map(n => [n, s[n]])); };
const UPS = { hA: upOf(hA, 0), bors: upOf(bors, 1), cvA: upOf(cvA, 2), cvB: upOf(cvB, 3) };
let buckleA = null; hA.traverse(o => { if (!buckleA && o.name === 'gold buckle') buckleA = o; });
const FOOT_IDLE = footIdles(QIF, REST);
const ridge = (k, t) => {
  QIF.forEach((f, i) => { const m = YW(...QI_DAWN.foot[i]); figAt(f, { x: m.x, z: m.z, yaw: QI_DAWN.yaw }, null, FOOT_IDLE[i](t), t); });
  for (const kk of Object.keys(rid)) { const st = paths3[kk].at(k); horses[kk].pose(st); horses[kk].visible = true; mounts[kk].ride(st, { hands: kk === 'cvA' || kk === 'cvB' ? 'left' : 'reins', path: paths3[kk], extra: { ...keysOfPose(REST), lean: -.05, ...(UPS[kk] ?? {}) } }); }
  const d = k - 1.45, f = d < -.05 ? 0 : d < .12 ? sm(-.05, .12, d) : Math.exp(-(d - .12) / .35); pingS.visible = f > .01 && !!buckleA; if (buckleA) { hA.updateMatrixWorld(true); pingS.position.copy(buckleA.getWorldPosition(V(0, 0, 0))); } pingS.scale.setScalar(1.7 * f + .1); pingS.material.opacity = min(1, f);   // (the PING at 1.45 s, E.PING; no sun over a crest: the dawn is the light itself)
};
const ridgeCam = t => { const k = t - S.ridge, st = paths3.hA.at(END + 1), g = gA(st.x, st.z); return QI_DAWN.lens(st, g, gA, k); };   // (on his halt: he rides the last steps toward the lens)

// ================================================================== 2. AXE (re-pointed 2026-12-18 to the new clip 7's clang at MARKS.buckle): the Chief's level cut laid across Haldor's gold buckle as on
// a board (INVENTIONS I-1, SWORD S6 standCut `on: 'board'`), Haldor's sword up as clip 7 has it, the sparks off the gold, the axe thrown back (yanBattle/flashes.js CLANG)
const HMa = YW(...CLANG.mark), GYa = gSm9(HMa.x, HMa.z);
const BKa = standOnBuckle(chief, hB, { mark: HMa, line: [1, 0], ground: GYa, at: S.axe + .72 }), KC = BKa.KC, KH = BKa.KH, cutB = BKa.cut, st1 = BKa.st;
console.log('clip0 buckle', JSON.stringify({ lands: st1?.lands, depth: st1?.depth }));
const MCa = st1 ? { x: st1.attacker.x, z: st1.attacker.z, yaw: st1.attacker.yaw } : { x: HMa.x - 1.2, z: HMa.z, yaw: EAST }, MHa = st1 ? { x: st1.target.x, z: st1.target.z, yaw: st1.target.yaw } : { x: HMa.x, z: HMa.z, yaw: WEST };
const HIGH = st1?.taking ?? KH.high;
const LINEa = [1, 0], backA = k => ({ x: MCa.x - LINEa[0] * k, z: MCa.z - LINEa[1] * k, yaw: MCa.yaw });   // (as clip 7's fixed clang, round 02: in from 1.2 m in two steps, the recoil walked back 1.45 m)
const markCa = SW.markPath([{ t: S.axe, ...backA(1.2) }, { t: S.axe + .3, ...backA(1.2) }, { t: S.axe + .66, ...backA(0), ease: 'in' }, { t: S.axe + .76, ...backA(0) }, { t: S.axe + 1.12, ...backA(1.0), ease: 'out' }, { t: S.axe + 1.67, ...backA(1.45), ease: 'smooth' }, { t: S.axe + 2.2, ...backA(1.45) }]);
// the fight's script (SWORD_FIGHT's own machinery, as clip 7 builds its fighters' scripts: keys per fighter, phrased with a breath, the blade kept, the feet from the mark): the two calls this hook uses, `key` and `perf`
const FRc = 1 / FPS;
function script(fig, t0, to, seed = 1, leads = A.SWING_LEAD) {
  const keys = []; let played = null;
  const body = () => { if (played) return played; const ph = SW.phrase(fig, keys, { t0, life: SW.breath(seed, .6), leads });
    const Ks = [...keys].sort((a, b) => a.f - b.f), all = []; for (let i = 1; i < Ks.length; i++) if (Ks[i].f > Ks[i - 1].f && Ks[i].pose !== Ks[i - 1].pose) all.push({ from: t0 + Ks[i - 1].f * FRc, to: t0 + Ks[i].f * FRc, ease: Ks[i].ease ?? 'smooth' });
    return (played = SW.keepBlade(fig, ph, all)); };
  const api = {
    key(f, p, e, name) { keys.push({ f, pose: p, ease: e, name }); return api; },
    pose: t => body()(t),
    perf(mark) { const fw = SW.footwork(fig, body(), mark, { from: t0, to }); return t => { const p = fw(t); if (p.x !== undefined) return p; const m = mark(t); return { ...p, x: m.x, z: m.z, yaw: m.yaw }; }; },
  };
  return api;
}
const breathe = (sc, pose, f0, f1, seed) => { for (let f = f0 + 7, n = 0; f < f1 - 3; f += 7, n++) sc.key(f, A.addPose(pose, { lean: .025 * Math.sin(n * 1.7 + seed), spine: .02 * Math.sin(n * 2.3 + seed), headYaw: .08 * Math.sin(n * 1.1 + seed * 2) }), 'smooth'); return sc; };   // (nobody still for more than 8 frames)
const swayA = A.addPose(BKa.rebound, { lean: -.07, headPitch: -.1 });
const sCa = breathe(script(chief, S.axe, S.axe + 2.2, 3).key(0, KC.guard), KC.guard, 0, 12, 1.1).key(12, KC.guard).key(22, cutB?.hit ?? KC.guard, 'out').key(27, BKa.rebound, 'smooth').key(36, swayA, 'smooth');
breathe(sCa, swayA, 36, 66, 2.3).key(66, swayA);   // (the cut, the axe thrown back off the gold)
const joltA = A.addPose(HIGH, { hips: [0, -.02, .07], lean: .08, spine: .05 }), laughA = A.addPose(HIGH, { spine: -.07, lean: -.1, headPitch: -.16 });   // (the jolt at the buckle; he laughs in his body on his grin)
const sHa = breathe(script(hB, S.axe, S.axe + 2.2, 4).key(0, HIGH), HIGH, 0, 20, .7).key(22, HIGH).key(24, joltA, 'out').key(32, HIGH, 'smooth');
breathe(sHa, HIGH, 32, 43, 1.9).key(43, HIGH).key(46, laughA, 'out').key(50, A.addPose(HIGH, { lean: -.03 }), 'smooth').key(53, laughA, 'out').key(58, HIGH, 'smooth'); breathe(sHa, HIGH, 58, 66, 4.2).key(66, HIGH);   // (his sword stays up: no arm move of his own)
const perfCa = sCa.perf(markCa), perfHa = sHa.perf(() => MHa);
const playA = (fig, p, t) => { const r = A.resolve(fig, { y: GYa }, p); act(fig, { x: r.x, z: r.z, yaw: r.yaw, y: GYa }, t, { ...r.q, y: GYa }); };
const centreA = st1?.point ? V(...st1.point) : V(MHa.x - .5, GYa + 1, MHa.z);
const SPARKS = makeSparks(scene);
let LENSa = null;
const axe = (k, t) => { playA(chief, perfCa(t), t); playA(hB, perfHa(t), t); SPARKS.at(k - .72, centreA, LENSa ? LENSa.pos.clone().sub(centreA) : null); };
LENSa = clangLens({ chief, haldor: hB, line: LINEa, pose: t => axe(t - S.axe, t), times: [S.axe + .45, S.axe + .62, S.axe + .72, S.axe + .82, S.axe + 1.0, S.axe + 1.6], buckle: BKa.buckle.mesh ?? hB.chest });
console.log('clip0 clang lens', JSON.stringify({ da: LENSa.da, worst: LENSa.worst }));
const axeCam = t => { const k = clamp((t - S.axe) / 2.2); return { pos: LENSa.pos.clone().lerp(LENSa.look, .13 * k), look: LENSa.look.clone(), fov: LENSa.fov - 1.5 * k }; };   // (clip 7's fixed clang, round 02: CAMERA S18's lens, the buckle and the axe's edge on it in open air, pushed in)

// ================================================================== 3. BOATS (re-pointed 2026-12-20 to the new clip 13's `boats` shot): Chu's long boats with their soul lanterns closing in through the Heron's mist, the dragon wading up out of the river between the two lead boats, the lens over the water square on (clip13.js OWN.boats), the mist the look's haze from 3 m (HAZE_RIVER)
const LIFTc = 1, WATERg = 3.0, TOPg = 5, XEb = 84, SPEEDb = 1.7, S_LANDb = -13, lerpB = (a, b, k) => a + (b - a) * k;     // (clip 13's marks, in its group's frame: the world adds the place's origin and the block the group is lifted)
const RG = (x, y, z) => V(ROX + x, y + LIFTc, ROZ + z);
const lanternGlow = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(140,255,225,.95)'); gr.addColorStop(.25, 'rgba(70,220,190,.45)'); gr.addColorStop(1, 'rgba(40,180,160,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
const lantern = () => { const g = new T.Group(); const cage = new T.Group(), plate = new T.MeshLambertMaterial({ color: 0x2a2a30 }); for (const y of [-.14, .14]) { const p = new T.Mesh(new T.BoxGeometry(.26, .04, .26), plate); p.position.y = y; cage.add(p); }
  const core = new T.Mesh(new T.BoxGeometry(.2, .2, .2), new T.MeshBasicMaterial({ color: 0x8cf5e0 }));
  const spr = new T.Sprite(new T.SpriteMaterial({ map: lanternGlow, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); spr.scale.setScalar(.9); g.add(cage, core, spr); return g; };
const POLE = new T.MeshLambertMaterial({ color: 0x4a3622 }), lampsOn = g => { for (const [x, z] of [[-2.3, -.3], [2.3, .3]]) { const l = lantern(); l.position.set(x, 1.2, z); g.add(l); const pole = new T.Mesh(new T.BoxGeometry(.06, 1.2, .06), POLE); pole.position.set(x, .6, z); g.add(pole); } };   // a soul lantern at each end, each on its own pole
const makeBoat = () => { const g = new T.Group(), bm = createBoatModel('mangrove_boat'); bm.group.scale.set(1.5, 1, 2.5); for (const o of [bm.leftOar, bm.rightOar]) o.position.z = .15; bm.group.rotation.y = PI / 2; g.add(bm.group);
  bm.group.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); lampsOn(g); g.visible = false; scene.add(g); return { g, bm }; };
const BOATS = [[-9, 0], [9, 3], [-21, 6], [21, 8]].map(([z, lag]) => ({ ...makeBoat(), z, lag }));
const FAR = [[104, -33], [110, -15], [106, 3], [113, 17], [119, -5], [116, 31], [124, -24], [127, 11]].map(([x0, z], i) => ({ ...makeBoat(), x0, z, ph: i * 1.7 }));      // (eight more out in the mist, empty but for their lanterns)
const dragon = createFilmDragon({ name: 'dragon', size: 1.4 }); await dragonReady(); dragon.visible = false; scene.add(dragon);
const bedW = x => LIFTc + lerpB(TOPg, WATERg - 1.6, sm(79, 83, x - ROX));      // (the river bed under the dragon's feet, clip 13's `bed`)
const wade = stride([[-30, ROX + 112, ROZ], [S_LANDb, ROX + XEb + .2, ROZ]], { size: 1.4, ground: bedW, body: bedW, L: 5.6, halt: false });      // (clip 13's wade: up out of the river to the first mark)
const boatSt = (b, s) => { const k = Math.max(0, S_LANDb - s); return { x: XEb + 2 * (b.z === -9 ? 0 : b.z === 9 ? 1.5 : 3) + SPEEDb * k + b.lag, z: b.z, y: WATERg + .06 * sin(s * .8 + b.z) }; };
const boatsS = t => -20.5 + .95 * (t - S.boats);      // (the boats' own clock at clip 13's `boats` cut, closing in to their marks)
const boats = (k, t) => { const s = boatsS(t);
  FAR.forEach(b => { const kk = Math.max(0, S_LANDb - s); b.g.position.copy(RG(b.x0 + .8 * SPEEDb * kk, WATERg + .05 * sin(s * .8 + b.ph), b.z)); b.g.rotation.set(.01 * sin(s * 1.1 + b.ph), 0, .012 * sin(s * .9 + b.ph)); for (const o of [b.bm.leftOar, b.bm.rightOar]) o.rotation.x = kk > 0 ? .5 * sin(s * 2.2 + b.ph) : .1; b.g.visible = true; });
  BOATS.forEach((b, i) => { const st = boatSt(b, s); b.g.position.copy(RG(st.x, st.y, st.z)); b.g.rotation.set(.02 * sin(s * 1.1 + i), 0, .015 * sin(s * .9 + i)); for (const o of [b.bm.leftOar, b.bm.rightOar]) o.rotation.x = s < S_LANDb ? .5 * sin(s * 2.2 + i) : .1; b.g.visible = true; });
  dragon.visible = true; dragon.pose(wade(-23 + (t - S.boats))); };
const D2Rb = PI / 180;
const boatsCam = t => { const k = clamp((t - S.boats) / 3.4), s = boatsS(t), p0 = boatSt(BOATS[0], s), p1 = boatSt(BOATS[1], s);   // (clip 13's OWN.boats: from over the water, square on, the two lead boats and the dragon between them crossing the frame, no bank in the picture)
  return { pos: RG(lerpB(85, 88, k), WATERg + 1.7, lerpB(19, 14, k)), look: RG((p0.x + p1.x) / 2 + 1.5, WATERg + 1.3, (p0.z + p1.z) / 2), fov: lerpB(46, 40, k), roll: lerpB(2, -1, k) * D2Rb }; };

// ================================================================== 4. DRUM (clip 17): Galen at the great drum on the command ridge, four of Qi's men at the corps' drums (the drumming test's own scene: drumMoves3.js, its great-drum lens)
const RY = G0 + 10, AT = { x: ROX - 86.4, z: ROZ, yaw: -PI / 2 };
const ridgePose = (fig, r, t, q) => { fig.visible = true; act(fig, { phase: 0, stride: 0, ...r, y: r.y ?? RY }, t, { ...q, y: q?.y ?? r.y ?? RY }); };
const DM = createDrumMoves({ corps, lord: galen }, { GY: RY, at: AT, pose: ridgePose, lordUntil: AT_D.answer, tired: () => 0, carry: [.05, -.24, .5] });      // (as clip 17 lays it on the ridge: the corps fresh, Galen the warden to the answer, the mallet carried as there)
for (const o of [...DM.drums, DM.great, DM.cover, DM.mallet]) { o.visible = false; scene.add(o); }
const dtD = t => AT_D.great + .05 + (t - S.drum);
const drum = (k, t) => { for (const o of [...DM.drums, DM.great, DM.cover]) o.visible = true; DM.all(dtD(t)); };
const drumCam = t => DM.shots[14].cam(dtD(t), 0);

// ================================================================== 5. BOW (clip 23): Haldor on the altar, the red bow raised on a straight arm at the sun (BODY S7's salute; CAM S4 `hero`)
const PY = sets.PLAZA_Y, ALT = PY + 2, CARRY = [.02, -.5, .5];
const bowTex = await new T.TextureLoader().loadAsync(`${(typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/'}assets/items/bow.png`); bowTex.colorSpace = T.SRGBColorSpace; bowTex.magFilter = T.NearestFilter;
const bowCard = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ map: bowTex, color: 0xff4634, emissive: 0xc81e10, emissiveIntensity: .85, roughness: .76, metalness: .05, side: T.DoubleSide, alphaTest: .4 })); bowCard.castShadow = true;
haldorY.handR.add(bowCard); bowCard.rotation.set(0, PI / 2, -.5); bowCard.position.set(0, -.12, .06); bowCard.scale.setScalar(3.0); bowCard.visible = false;
const idleHY = live(77, REST, .03), markHY = { x: .0 + OXs, z: .2 + OZs, yaw: SOUTH, y: ALT };
const PFh = G.perform(haldorY);
const figAt = (fig, mark, Pf, base, t) => { const y = mark.y ?? gA(mark.x, mark.z), r = A.resolve(fig, { x: mark.x, z: mark.z, yaw: mark.yaw, y }, base), q = Pf ? Pf.pose(t, r, r.q) : r.q; fig.visible = true; act(fig, { x: r.x, z: r.z, yaw: r.yaw, y }, t, { ...q, y }); return { r, q, y }; };
{ figAt(haldorY, markHY, null, idleHY(0), 0); haldorY.updateMatrixWorld(true); const sh = haldorY.armR.getWorldPosition(V(0, 0, 0)), up = V(sh.x + .06, sh.y + 1.2, sh.z + .12), hand = { palm: 'fwd' }, HOLD = 52;
  const keys = [{ f: 0, arm: CARRY }, { f: 14, world: up, ease: 'inout', hand }, { f: HOLD, world: up, hand }, { f: HOLD + 16, arm: CARRY, ease: 'inout' }];
  const body = [{ f: -6, v: {} }, { f: 8, v: { lean: -.07, spine: -.05, headPitch: -.22, twist: -.05 }, ease: 'inout' }, { f: HOLD, v: { lean: -.07, spine: -.05, headPitch: -.22, twist: -.05 } }, { f: HOLD + 18, v: {}, ease: 'inout' }];
  PFh.add(S.bow + .2, { R: keys, body, marks: { end: HOLD + 16 }, frames: HOLD + 16 }); }
const bow = (k, t) => { figAt(haldorY, markHY, PFh, idleHY(t), t); bowCard.visible = true; sets.bannersAt?.(t); };
const bowCam = t => { const n = clamp((t - S.bow) * FPS, 0, 38), size = 1 + .5 * sm(0, 38, n), d = 5.4 / size; return { pos: SA(-1.7 * d / 4.6, ALT + .5, .2 + d), look: SA(.1, ALT + 2.45, .2), fov: 58 }; };

// ================================================================== 6. OATH (clip 24: "WE SWEAR!", the six realms' lords lift their swords to the sky: BODY S7's salute, the arm and the blade one line; ARM G21, each on his own delay; CAM S5's low dolly along the line)
const LX = { corin: -6.0, lucian: -4.2, aaron: -2.4, duke: 2.4, sorin: 4.2, george: 6.0, tusker: 8.3 }, LZ = 8.6;
const armKeysO = (q, ks) => Object.fromEntries(ks.filter(k => q[k] !== undefined).map(k => [k, q[k]]));
const upOfO = (f, i) => { const s = SW.armed(f, A.POSES.restStand, { toward: [.08 + .02 * (i % 3), 1, .12], extend: .98, blade: [0, 1, 0], side: 'R' }); return armKeysO(s, ['armR', 'elbowR', 'wristR']); };
const hipOfO = f => armKeysO(A.carryArm(f, A.posesFor(f).restStand ?? A.POSES.restStand, 'hip'), ['armR', 'elbowR', 'wristR']);
const UPKO = Object.fromEntries(LORDS.map((f, i) => [f.name, upOfO(f, i)])), HIPKO = Object.fromEntries(SWORD_LORDS.map(f => [f.name, hipOfO(f)]));
const DELAYo = Object.fromEntries(LORDS.map((f, i) => [f.name, [0, .22, .1, .38, .5, .3, .6][i]]));
const mixKO = (x, y, k) => (Array.isArray(y) ? y.map((v, i) => (Array.isArray(x) ? x[i] ?? 0 : 0) + (v - (Array.isArray(x) ? x[i] ?? 0 : 0)) * k) : (typeof x === 'number' ? x : 0) + (y - (typeof x === 'number' ? x : 0)) * k);
const UPRo = h => ({ ['arm' + h]: [.42, .1, 0], ['elbow' + h]: 1.25 });
const tuskerHold = UPRo(tusker.props?.axe?.parent === tusker.handL ? 'L' : 'R'), georgeHold = UPRo(george.props?.staff?.parent === george.handL ? 'L' : 'R');
const lordsIdle = Object.fromEntries(LORDS.map((f, i) => [f.name, live(140 + i, REST, f === tusker ? .012 : .025)]));
const oath = (k, t) => {
  for (const f of LORDS) {
    const b0 = lordsIdle[f.name](t), base = f === tusker ? A.addPose(b0, tuskerHold) : f === george ? A.addPose(b0, georgeHold) : A.addPose(b0, HIPKO[f.name]);
    const kk = sm(E.SWORDS + DELAYo[f.name], E.SWORDS + DELAYo[f.name] + .28, t), u = UPKO[f.name];
    const pose = kk < .01 ? base : { ...base, armR: mixKO(base.armR, u.armR, kk), elbowR: mixKO(base.elbowR, u.elbowR, kk), ...(u.wristR ? { wristR: mixKO(base.wristR, u.wristR, kk) } : {}) };
    f.visible = true; figAt(f, { x: LX[f.name] + OXs, z: LZ + OZs, yaw: NORTH, y: PY }, null, pose, t); }
  sets.bannersAt?.(t); };
const oathCam = t => { const k = clamp((t - S.oath) / 2.2), x = -4.4 + 5.6 * k; return { pos: SA(x, PY + .7, 4.6), look: SA(x + .3, PY + 1.95, LZ), fov: 52 }; };

// ================================================================== the faces: each figure acts its source clip's own face beats (never the default face): clip 3's riders (resolve), clip 7's shout, fury, alarm and smile, clip 17's drumFace for the corps and the warden, clip 23's resolve and joy, clip 1's smile
const actors = { hA, bors, cvA, cvB, hB, chief, galen, cd0: corps[0], cd1: corps[1], cd2: corps[2], cd3: corps[3], haldorY, lucian, corin, aaron, duke, sorin, george, tusker };
const tmapD = tt => S.drum + (tt - (AT_D.great + .05)), AHEAD_D = V(AT.x + 30, RY + 1.7, AT.z);
const inDrum = b => b.t > S.drum - 1.5 && b.t < S.bow;
const faceBeats = [
  { who: 'chief', t: S.axe - .05, emotion: 'shout', amount: .9, look: () => headOf(hB), snap: true }, { who: 'hB', t: S.axe + .1, emotion: 'fury', amount: .8, look: () => headOf(chief) },
  { who: 'chief', t: S.axe + .85, emotion: 'alarm', amount: .9, look: () => headOf(hB) }, { who: 'hB', t: S.axe + 1.45, emotion: 'smile', amount: 1, look: () => headOf(chief) },
  ...corps.flatMap((a, i) => DR.drumFace('cd' + i, DM.sound[i].strikes, { tired: () => 0, look: AHEAD_D }).map(b => ({ ...b, t: tmapD(b.t) })).filter(inDrum)),
  ...DM.lordStrikes.flatMap(st => [{ t: tmapD(st.t) - .12, who: 'galen', emotion: 'shout', look: AHEAD_D, snap: true }, { t: tmapD(st.t) + .3, who: 'galen', emotion: 'fury', look: AHEAD_D }]).filter(inDrum),
  { who: 'haldorY', t: S.bow + .9, emotion: 'joy', amount: .8 },
  ...LORDS.map(f => ({ who: f.name, t: E.SWORDS + DELAYo[f.name], emotion: 'joy', amount: .8 })),
];
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.map(s => s.at).slice(1), opening: { hA: 'resolve', bors: 'resolve', cvA: 'resolve', cvB: 'resolve', hB: 'resolve', chief: 'shout', galen: 'resolve', cd0: 'resolve', cd1: 'resolve', cd2: 'resolve', cd3: 'resolve', haldorY: 'resolve', lucian: 'resolve', corin: 'resolve', aaron: 'resolve', duke: 'resolve', sorin: 'resolve', george: 'resolve', tusker: 'contempt' }, beats: faceBeats });
const applyFaces = t => { const on = Object.keys(actors).filter(k => actors[k].visible); for (const k of on) actors[k].updateMatrixWorld(true); if (on.length) face.apply(t, on, { headShare: .3 }); };

// ================================================================== the page: every hook's cast shown only in its shot
const HOOKS = { ridge, axe, boats, drum, bow, oath };
const VIS = { ridge: [hA, bors, cvA, cvB, ...QIF], axe: [chief, hB], boats: [], drum: [], bow: [haldorY], oath: LORDS };
function pose(name, t) {
  tNow = t; for (const f of cast) f.visible = false; for (const h of Object.values(horses)) h.visible = false; for (const s of [sunS, pingS, pingB]) s.visible = false; SPARKS.group.visible = false; for (const b of [...BOATS, ...FAR]) b.g.visible = false; dragon.visible = false; bowCard.visible = false;
  for (const o of [...DM.drums, DM.great, DM.cover, DM.mallet]) o.visible = false;
  const hook = HOOKS[name]; if (!hook) return; for (const f of VIS[name]) f.visible = true; hook(t - S[name], t); applyFaces(t);
}
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const directors = { logo: t => { sets.setLogo(true); logo.update(clamp(t - S.logo, 0, LOGO)); }, world: t => { sets.setLogo(false); pose(shotAt(t).name, t); } };

// ================================================================== lenses, looks, pockets
const CAMS = { ridge: ridgeCam, axe: axeCam, boats: boatsCam, drum: drumCam, bow: bowCam, oath: oathCam };
const BYSHOT = { ridge: 'ridge', axe: 'ridge', boats: 'heron', drum: 'heron', bow: 'altarDay', oath: 'altarDay' };
const FP = flashPockets({ stage, shots: SHOTS, byShot: BYSHOT });
const SUBJECT = { ridge: [hA], axe: [hB, chief], boats: [], drum: [galen], bow: [haldorY], oath: [lucian, corin] };
const CLOSE = ['axe', 'drum', 'bow'];
const LENS = { focus: 12.0, aperture: 0.015 };
const world = SHOTS.filter(s => s.scene === 'world').map(s => ({ ...s, cam: CAMS[s.name] }));
const HAZE_RIVER = { color: '#d2ddd8', from: 3, reach: 34 };      // (clip 13's river mist: the look's haze from 3 m, a pale green-grey)
const SUN17 = { dir: LIGHT_MORNING.sun, color: '#ffe6c2', intensity: 2.8 }, HAZE17 = { start: 30, reach: 190 };      // (clip 17's morning sun, its haze for the lenses near the drums)
const HOOKLOOK = { boats: { time: 'dusk', sun: { dir: LIGHT_DAWN.sun, color: '#ffdcb4', intensity: 2.5, shadow: .9, soft: .05 }, haze: HAZE_RIVER, air: { strength: .32 } },      // (clip 13's `boats` look: its dawn sun, the river mist, the lit air)
  drum: { time: 'day', sun: SUN17, fill: { intensity: .9 }, haze: HAZE17 } };      // (clip 17's great-drum look)
const lit = createLookRig(stage, { default: 'natural' }).shots(world.map(sh => ({ ...sh, look: { ...FP.look(sh.name), ...(HOOKLOOK[sh.name] ?? {}), subject: SUBJECT[sh.name], close: CLOSE.includes(sh.name) } })));
const shots = SHOTS.map(s => s.scene === 'logo' ? { ...s, cam: s.name === 'logo' ? (t => logo.cameraAt(clamp(t - S.logo, 0, LOGO))) : (() => logo.cameraAt(LOGO)), lens: LENS } : lit.find(l => l.name === s.name));
console.log('clip0 windows', JSON.stringify(FP.windowCheck([...SHOTS.map(x => x.at), SHOTS.end])));
function overlay(ink, t) { if (t >= S.black - 1e-6 && t < S.ridge - 1e-6) { ink.fillStyle = '#000'; ink.fillRect(0, 0, 1280, 720); } }

// ================================================================== the sound: the mix, then the logo's own soundtrack over its 4 s
const SOUND = makeSound();
function addInto(out, src) { for (let c = 0; c < out.numberOfChannels; c++) { const o = out.getChannelData(c), s = src.getChannelData(min(c, src.numberOfChannels - 1)); for (let i = 0; i < s.length && i < o.length; i++) o[i] += s[i]; } }
const soundtrack = async (opts = {}) => {
  const out = await mixClip({ frames: FRAMES, fps: FPS, lines: [], sound: SOUND, seed: 100, ...MIX, ...opts }), b = out.buffer, only = opts.only;
  if (!only || only.includes('story')) addInto(b, (await studioLogoSoundtrack(LOGO)).buffer);
  if (!only) { let peak = 0; for (let c = 0; c < b.numberOfChannels; c++) for (const v of b.getChannelData(c)) peak = max(peak, Math.abs(v)); if (peak > .89) for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c), g = .89 / peak; for (let i = 0; i < d.length; i++) d[i] *= g; } }
  return out;
};
compactCast(cast, { skipHidden: true });
await director.mount({ shots, directors, reset: () => logo.update(0), light: FP.light((site, t) => { sets.setLogo(site === 'logo'); }, () => { }), grade: () => 'none', soundtrack, wavBase64, overlay });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, times: E, shotsList: SHOTS, compact: compactPilot(), debug: { stage, sets, logo, hA, bors, hB, chief, galen, haldorY, lucian, DM, dragon, BOATS, st1, MCa, MHa, paths3, pose, FP } });
