import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn, travelCam } from '../../../cineShots.js';
import { createLookRig } from '../../../cineLook.js';
import { faceScript } from '../../../cineFaceAct.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { strip, KIT_PROPS } from './copperHall.js';
import { bannerGroup } from './redwater/props.js';
import { makeSiegeWorld, makeTent, makeCrates, chuBanner, F, SP, SW } from './sorrelSiege.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS, TAKE } from './clip25/timeline.js';
import { MIX, makeSound } from './clip25/sound.js';
import { seatSize, dayHorse } from './qinHost.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 25 (IV.1c, Chu's siege camp before Sorrel's wall, the king's letter in the mud, 633 BC), the speed process, 2026-12-20, on the siege module `sorrelSiege.js` (clip 23's field: the wall in the distance, Chu's camp of box tents, banners and crates made here):
// King Cyrus's courier (episode 2's `courier0` in Chu's green) gallops in along the camp's lane and slides to a stop (HORSE S5), swings down (HORSE S13) and holds the letter up to Zoltan's saddle (ARM G7, give / take); the paper, large in frame, carries the king's words (an insert);
// Zoltan, mounted on a brown horse, reads it, brow and scowl (FACE S2), a snort; HERO: the overarm throw (ARM G12) into the mud, the paper lands flat and the lens holds; under "Jin's banner" a 9-frame flash of Jin's banner; his sneer; the letter in the mud.
// Arms at rest unless the story names the move: the hand-over, the reading hold, the throw.
const MUD = [[1, 18, 7, 23], [2, 16, 4, 17], [5, 23, 8, 24], [0, 21, 1, 23]];
const sets = await makeSiegeWorld({ jin: false, mud: MUD, clear: [[21, 27, 27, 33], [36, 22, 44, 30], [30, 26, 36, 34]] });
const { stage, scene } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, h, z) => V(...SP(x, F + h, z));                           // a point of Chu's camp (Sorrel's own coordinates), h over the ground
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const CARRY = [.02, -.5, .5];
const EAST = -PI / 2, WEST = PI / 2;

// ================================================================== the cast
const mk = async (id, name) => strip(await K.makeFigure(id, { name }), KIT_PROPS);
const [zoltan, courier] = await Promise.all([mk('zoltan', 'zoltan'), mk('courier0', 'courier')]);
const guards = await Promise.all([0, 1, 2, 3].map(i => mk('chuArcher0', 'guard' + i)));
// the king's courier in Chu's colours: the cloth and the steel a step toward Chu's moss-green, the face and hands as they are
{ const chu = new T.Color(0x3a8a58); const skin = o => [courier.head, courier.handL, courier.handR].some(p => p && (o === p || p.getObjectById?.(o.id))); courier.traverse(o => { if (!o.isMesh || skin(o)) return; o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone(); for (const m of [].concat(o.material)) {
      if (m.color) m.color.lerp(chu, .55);
      const im = m.map?.image; if (im && im.width) {      // (the figure's faces are drawn from their pictures: a copy of each, washed with Chu's green)
        const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
        g.globalCompositeOperation = 'multiply'; g.fillStyle = '#4fa070'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0);
        const t2 = new T.CanvasTexture(c); t2.colorSpace = m.map.colorSpace; t2.magFilter = m.map.magFilter; t2.minFilter = m.map.minFilter; t2.wrapS = m.map.wrapS; t2.wrapT = m.map.wrapT; t2.flipY = m.map.flipY; m.map = t2; m.needsUpdate = true;
      } } }); }
const cast = [zoltan, courier, ...guards];

let director = null;
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const story = { id: 'broken-blocks-4-clip25', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 The letter in the mud', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.throw + 1.0, duration: END, fps: FPS, lines: LINES, labels: [] };
const horseZ = R.createRideHorse({ name: 'zoltanHorse', coat: 'brown', size: Math.min(1.36, seatSize(zoltan)) }); dayHorse(horseZ); scene.add(horseZ);
director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });

// ================================================================== Chu's camp: tents, the pavilion, banners, crates (box-built, in the module), the rank at rest
const props = [];
const place = (o, x, z, yaw = 0, y = 0) => { o.position.set(...SP(x, F + y, z)); o.rotation.y = yaw; scene.add(o); props.push(o); return o; };
for (const [x, z, yaw] of [[-17, 15, .1], [-13, 27, -.1], [-21.5, 24, .25], [-9, 34, 0], [11, 15.5, -.1], [31, 17, .2], [22, 17, 0], [-6, 36, .1], [-26, 16, .1], [30, 11, -.2], [-12, 34, .1]]) place(makeTent(), x, z, yaw);
place(makeTent({ w: 4.6, d: 6.2, wall: 1.5, body: 0x4a7a52, roof: 0x1f5a62 }), 14.5, 11.5, -.05);
const banners = [[-6.5, 14.5], [6.5, 13.5], [-19, 20], [19, 19], [-9.5, 31], [25, 13], [-11.5, 10]].map(([x, z], i) => { const b = chuBanner(i % 3 === 0 ? 1.15 : 1); place(b, x, z, .2 * Math.sin(i * 2.3), b.userData.foot); return b; });
for (const [x, z, y] of [[3.8, 15.2, 0], [-12.8, 19.6, .3], [13.2, 29.0, -.2], [-15.3, 30.3, 0]]) place(makeCrates(3, .8, 0x8a5a2e, x), x, z, y);
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const live = (seed, base = REST, energy = .04, kinds = ['glance']) => { const i = A.idle(seed, { base, energy, kinds }); return t => upper(i(t)); };
const GUARD_AT = [[-9, 10.5], [-6.4, 10.8], [-3.8, 10.4], [-1.2, 10.7]];
const idleG = guards.map((g, i) => live(510 + i, REST, .035));
function poseGuards(t) { guards.forEach((g, i) => { const [x, z] = SW(...GUARD_AT[i]); act(g, { x, z, yaw: 0, y: F }, t, { ...idleG[i](t), y: F }); }); }

// ================================================================== the king's letter (the game's paper: parchment, the words in dark ink, a red seal), Jin's banner for the flash, the mud's landing mark
function letterTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 720; const x = c.getContext('2d');
  x.fillStyle = '#e9dcbc'; x.fillRect(0, 0, 512, 720); x.fillStyle = 'rgba(120,96,56,.16)'; for (let i = 0; i < 40; i++) x.fillRect(Math.random() * 480, Math.random() * 700, 6 + Math.random() * 20, 2);
  x.strokeStyle = '#8a7048'; x.lineWidth = 6; x.strokeRect(14, 14, 484, 692);
  x.fillStyle = '#2a1c10'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = 'bold 74px Georgia, serif'; x.fillText('Pull back.', 256, 130);
  x.font = '37px Georgia, serif'; x.fillText('Nineteen years of hardship', 256, 250); x.fillText('forged Caspian.', 256, 310);
  x.font = 'bold 50px Georgia, serif'; x.fillText('Do not fight him.', 256, 420);
  x.font = '34px "Microsoft YaHei", "PingFang SC", sans-serif'; x.fillStyle = '#4a3a28'; x.fillText('退兵。十九年的磨难，铸成了晋公。', 256, 540); x.fillText('不可与他交战。', 256, 590);
  x.fillStyle = '#9a2c24'; x.beginPath(); x.arc(256, 664, 24, 0, 7); x.fill();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
const LETTER = (() => {
  const g = new T.Group(); g.name = 'king\u2019s letter';
  const paper = new T.Mesh(new T.BoxGeometry(.26, .36, .006), [0, 1, 2, 3].map(() => new T.MeshLambertMaterial({ color: 0xcfc2a0 })).concat([new T.MeshLambertMaterial({ map: letterTexture(), emissive: 0x2a2418, emissiveMap: null }), new T.MeshLambertMaterial({ color: 0xcfc2a0 })]));
  paper.castShadow = true; g.add(paper); g.visible = false; scene.add(g); return g;
})();
const JBANNER = bannerGroup(0x9a2a22, 0xd8b040, 1); scene.add(JBANNER); JBANNER.position.set(...SP(20, F + .8, 36)); JBANNER.visible = false;
const MD = V(...SP(3.3, F + .02, 21.5));
// the splash: nine clods of the mud thrown up where the paper lands, falling back round it within half a second
const SPL = Array.from({ length: 9 }, (_, i) => { const m = new T.Mesh(new T.BoxGeometry(.045, .045, .045), new T.MeshLambertMaterial({ color: i % 2 ? 0x5a4a3a : 0x6e5a42 })); m.visible = false; scene.add(m);
  const a = i * 2.4 + .6, r = .16 + .1 * ((i * 37) % 7) / 7; return { m, dx: Math.cos(a) * r, dz: Math.sin(a) * r, h: .12 + .05 * (i % 3) }; });
const splashAt = t => { const u = (t - E.LAND) / .45; for (const s of SPL) { if (u < 0 || u > 1.6) { s.m.visible = false; continue; } const k = Math.min(1, u); s.m.visible = true; s.m.position.set(MD.x + s.dx * k, MD.y + .02 + s.h * 4 * k * (1 - k), MD.z + s.dz * k); s.m.rotation.set(u * 5, u * 3, 0); } };                                   // where the letter will lie in the mud

// ================================================================== Zoltan on his horse; the courier's ride (HORSE S4, S5), the dismount (HORSE S13)
const ZX = -1.0, ZZ = 20.0, ZY = EAST;
const zPath = R.ridePath([[-9, ...SW(ZX - 1, ZZ)], [-3, ...SW(ZX, ZZ), { stop: true }], [END + 99, ...SW(ZX, ZZ), { stop: true }]], { groundAt: () => F, horse: horseZ, yaw0: ZY });
const MEET = P(-.85, 1.95, 20.85), READ = P(-.35, 2.4, 20.3);
let NOWZ = 0, mTake = null;
const pz = G.perform(zoltan);
const putZ = q => { const { x, z, yaw, ...rest } = q; const p = pz.pose(NOWZ, { x, z, yaw }, rest); delete p.wristR; delete p.freeR; act(zoltan, { x, z, yaw }, NOWZ, p); };
const mZ = R.createMount(horseZ, zoltan, putZ);
const CM = [-.9, 21.3], STOPX = 8.0, RZ = 24.0, GY = F;
function buildRide(size) {
  const horse = R.createRideHorse({ name: 'courierHorse', coat: 'chestnut', size }); dayHorse(horse); scene.add(horse);
  const T0 = E.T0, keys = [[T0 - 1.0, ...SW(70, RZ - .3)], [T0 + 1.2, ...SW(40, RZ - .2)], [T0 + 2.85, ...SW(STOPX + 9.6, RZ)], [T0 + 3.95, ...SW(STOPX, RZ), { stop: true }], [END + 30, ...SW(STOPX, RZ)]];
  const path = R.ridePath(keys, { horse, groundAt: () => GY, yaw0: WEST, skids: [[T0 + 3.1, T0 + 3.95]] });
  const [cx, cz] = SW(...CM);
  const mkOff = yaw => R.getOff(horse, courier, path, { at: E.OFF, groundAt: () => GY, quick: true, run: { speed: 5.0, yaw } });
  const o0 = mkOff(WEST), [sx, sz] = o0.spot, off = mkOff(Math.atan2(-(cx - sx), -(cz - sz)));
  return { horse, path, off, cx, cz };
}
let ride = null, lastErr = null;
for (const size of [Math.min(1.5, seatSize(courier)), 1.44, 1.36, 1.28, 1.2, 1.1]) { try { ride = buildRide(size); break; } catch (e) { lastErr = e; console.warn('clip25: horse size ' + size + ': ' + e.message); } }
if (!ride) throw lastErr;
const { horse, path, off, cx, cz } = ride;
const dust = A.createDustInstanced(scene, { color: 0xcdb78c, max: 900, life: .8, opacity: .34 });
for (const e of R.dustEvents(path, { from: path.t0, to: E.T0 + 5.0, amount: 1 })) dust.burst(e);
let NOW = 0;
const mCou = R.createMount(horse, courier, q => { const { x, z, yaw, ...rest } = q; act(courier, { x, z, yaw }, NOW, rest); });
const T_LAND = off.land;
const T_BARR = (() => { let best = off.land, bd = 1e9; for (let t = off.land; t < off.land + 6; t += .01) { const p = off.track(t); const d = Math.hypot(p.x - cx, p.z - cz); if (d < bd) { bd = d; best = t; } } return best; })();
const BRAKE = .5, TB0 = T_BARR - BRAKE / 2, TK = TB0 + BRAKE, stand = off.track(T_BARR);
const RUNYAW = (() => { const a = off.track(T_BARR - .3), b = off.track(T_BARR); return Math.atan2(-(b.x - a.x), -(b.z - a.z)); })();
console.info('clip25 ride', JSON.stringify({ land: +T_LAND.toFixed(2), barr: +T_BARR.toFixed(2), TK: +TK.toFixed(2), size: horse.size, stand: [+stand.x.toFixed(2), +stand.z.toFixed(2)], GIVE: E.GIVE }));
const idle = { courier: live(521, A.addPose(REST, { lean: .12, spine: .08 }), .07, ['adjust']), zoltan: live(522, A.addPose(REST, { lean: .03 }), .035) };
const pcu = G.perform(courier);
const hold = (p, side, a, b, from = false) => p.add(a, { [side]: [from ? { f: 0, rest: true } : { f: 0, arm: CARRY }, { f: 9, arm: CARRY, ease: 'inout' }, { f: Math.round((b - a) * FPS), arm: CARRY }] });
hold(pcu, 'R', TK, E.GIVE - .05, true);                                                                                                       // the letter at his chest as he stops
const mGive = pcu.add(E.GIVE, G.give(courier, { side: 'R', to: MEET, wait: Math.round((E.TAKE + 16 / FPS - E.GIVE) * FPS) - 11, lean: .06, look: () => headOf(zoltan) }));        // ARM G7: held up to the saddle, let go
mTake = pz.add(E.TAKE, G.take(zoltan, { side: 'R', at: MEET, off: [0, 0, .06], wait: 5, lean: .12, look: () => headOf(courier) }));                                              // (and taken)
const HOLDN = Math.floor((E.THROW0 - mTake.end) * FPS) - 2;
pz.add(mTake.end, { R: [{ f: 0, arm: CARRY }, { f: 16, world: () => READ, ease: 'inout', bow: .06 }, { f: HOLDN, world: () => READ, live: .004 }] });                                  // he holds it up to read
let AIM = V(MD.x, MD.y + .02, MD.z), gThrow = pz.add(E.THROW0, G.throwOver(zoltan, { side: 'R', at: AIM, from: { world: () => READ } }));                                           // ARM G12: the overarm throw
function poseCourier(t) {
  NOW = t; horse.visible = courier.visible = true;
  if (t < E.OFF) { horse.pose(path.at(t)); mCou.ride(path.at(t), { path, hands: 'reins' }); return; }
  if (t < TK) { const x = Math.max(0, t - TB0), m = t < TB0 ? t : TB0 + x - x * x / (2 * BRAKE), q = off(m); horse.pose(m < off.land + .3 ? off.horse(path.at(t), m) : path.at(t)); act(courier, { x: q.x, z: q.z, yaw: q.yaw }, m, q); off.finish(q); return; }
  horse.pose(path.at(t));
  const w = { x: stand.x, z: stand.z, yaw: RUNYAW + .2 * smooth(TK, TK + .6, t), y: F }; act(courier, w, t, pcu.pose(t, w, { ...idle.courier(t), y: F }));
}
const zYaw = ZY;
function poseZoltan(t) {
  NOWZ = t; horseZ.visible = zoltan.visible = true; horseZ.pose(zPath.at(t));
  mZ.ride(zPath.at(t), { path: zPath, hands: 'left', extra: { spine: .012 * Math.sin(t * 1.7), headYaw: 0 } });
  zoltan.updateMatrixWorld(true);
}
// the letter: in the courier's hand from the landing, in Zoltan's from the taking, in the air from the release (G.flight), then flat in the mud
const handPt = (f, side, out = V()) => { (side === 'L' ? f.handL : f.handR).getWorldPosition(out); return out.add(V(0, .2, 0)); };
let FL = null, HAND = null;
const camPos = () => stage.camera.position;
const LY = .5;
function letterAt(t) {
  const inHand = t >= T_LAND - .05;
  LETTER.visible = inHand; if (!inHand) return;
  if (t < E.REL) {
    if (t < mTake.taken) handPt(courier, 'R', LETTER.position); else handPt(zoltan, 'R', LETTER.position);
    LETTER.lookAt(camPos());
  } else if (t < E.LAND) {
    const u = t - E.REL; FL.at(u, LETTER.position);
    LETTER.rotation.set(0, 0, 0); LETTER.lookAt(camPos()); LETTER.rotateZ(u * 7.5).rotateX(u * 5.0);
  } else {
    const k = smooth(E.LAND, E.LAND + .12, t);
    LETTER.position.copy(MD).add(V(0, -.006 + .03 * (1 - k), 0)); LETTER.rotation.set(-PI / 2 + .11 + (1 - k) * .5, LY, .09, 'YXZ');       // (half-sunk: its near edge and a corner under the mud's top, the other edge up)
  }
}
function prepare() {                                      // the flight: from the hand at the release to the mud
  poseZoltan(E.REL); HAND = handPt(zoltan, 'R').add(V(0, -.05, 0)); FL = G.flight(HAND, MD.clone().add(V(0, .02, 0)), { time: E.FLY });
}
const sitePose = {
  camp(t) { poseGuards(t); poseCourier(t); poseZoltan(t); dust.update(t); banners.forEach((b, i) => { const c2 = b.userData.cloth; if (c2) c2.rotation.y = .12 * Math.sin(t * 1.3 + i) + .05 * Math.sin(t * 2.9 + i * 2); }); courier.updateMatrixWorld(true); zoltan.updateMatrixWorld(true); letterAt(t); splashAt(t); },
  flag(t) { const c = JBANNER.userData.cloth; if (c) c.rotation.y = .22 * Math.sin(t * 4.1) + .08 * Math.sin(t * 7.7); },
};
prepare();
const campList = [...props, ...guards, courier, zoltan, horse, horseZ, LETTER, ...SPL.map(s => s.m)];
const lists = { camp: campList, flag: [JBANNER] };
const every = new Set([...campList, JBANNER]);

// ------------------------------------------------------------------ the faces
const WRY = { lidU: .12, lidL: 0, browY: .35, browAsym: .6, browTilt: -4, smile: .3, smirk: .7, mouthW: 2.1, headRoll: .06, headPitch: .05 };        // FACE S2's cocked brow (clip 6's)
const SNEER = { lidU: .45, lidL: .1, browY: -.12, browTilt: 7, browAsym: .5, gazeX: .45, smile: .1, smirk: -.95, mouthW: 2.2, headPitch: .08, headRoll: -.08 };
const letterPt = () => LETTER.position.clone();
const faceActors = { zoltan, courier };
const BEATS = [
  ['zoltan', 0, 'contempt', .5, () => P(0, 4, -7)], ['zoltan', E.T0 + 1.6, 'notice', .6, () => P(30, 2, RZ)], ['zoltan', E.OFF, 'doubt', .5, () => headOf(courier)], ['zoltan', E.TAKE - .2, 'doubt', .6, letterPt],
  ['zoltan', S.insert, 'calm', .6, letterPt], ['zoltan', S.read - .15, WRY, 1, letterPt], ['zoltan', E.SNORT, 'contempt', .9, letterPt], ['zoltan', E.L_Z + 3.0, 'fury', .55, letterPt], ['zoltan', E.THROW0 + .3, 'fury', .8, () => MD],
  ['zoltan', E.LAND + .2, 'contempt', .9, () => MD], ['zoltan', S.sneer - .1, SNEER, 1, () => P(12, 2, 24)], ['zoltan', S.last, SNEER, 1, () => P(12, 2, 24)],
  ['courier', 0, 'alarm', .5, null], ['courier', E.OFF, 'fear', .5, () => headOf(zoltan)], ['courier', E.GIVE - .2, 'alarm', .5, () => headOf(zoltan)], ['courier', E.TAKE + .8, 'fear', .6, () => headOf(zoltan)],
].map(([who, t, emotion, amount, look]) => ({ who, t, emotion, amount, ...(look ? { look } : {}) }));
const face = faceScript({ cast: faceActors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { zoltan: 'contempt', courier: 'alarm' }, beats: BEATS,
  lines: [{ ...LINES[0], emotion: 'contempt', amount: .9, after: SNEER, look: letterPt }] });
function applyFaces(t) {
  const names = ['zoltan', 'courier'];
  for (const n of names) faceActors[n].updateMatrixWorld(true);
  face.apply(t, names, { headShare: .22 });
  for (const n of names) K.holdHead(faceActors[n].head);
  face.apply(t, names, { headShare: .22, eyesOnly: true });
}
function sceneAt(t, site) {
  for (const o of every) o.visible = false;
  for (const o of lists[site]) o.visible = true;
  sitePose[site](t);
  if (site === 'camp') { applyFaces(t); for (const g of guards) K.holdHead(g.head); LETTER.visible = t >= T_LAND - .05; }
  for (const o of lists[site]) if (o.isObject3D) o.updateMatrixWorld(true);
}
const directors = { camp: t => sceneAt(t, 'camp'), flag: t => sceneAt(t, 'flag') };
sceneAt(0, 'camp');

// ================================================================== the lenses
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const Lh = (shot, pos, who, fov, dy = 0, rate = .004) => pushIn(() => ({ pos: P(pos[0], pos[1], pos[2]), look: (typeof who === 'function' ? who() : headOf(who)).add(V(0, dy, 0)), fov }), { from: S[shot], rate });
const runAt = t => { const p = path.at(clamp(t, path.t0, path.t1 - 1e-3)); return { x: p.x, z: p.z }; };
const tc = travelCam(runAt, { side: -1, dist: 8.6, height: 1.3, ground: F, lookUp: 1.7, ahead: .6, gain: .5, fov: 34, from: S.gallop });
const zHead = () => headOf(zoltan);
const CAMS = {
  camp: few(fixed(P(-3.0, 3.3, 31.5), P(-.3, 2.6, 19.5), 40, .004, S.camp), [zoltan], { behind: 16, share: .2, soft: .5 }),
  gallop: (t, k) => { const p = runAt(t); return Camera.fewSharp(tc(t), [V(p.x, F + 2.5, p.z)], { behind: 8 }); },
  slide: few(fixed(P(3.6, 1.1, 29.2), P(10.0, 2.0, 24.0), 40, .004, S.slide), [horse]),
  off: few(Lh('off', [2.4, 1.5, 28.0], courier, 40, -.2, .004), [courier], { behind: 9, share: .5, soft: .5 }),
  hand: few(fixed(P(2.6, 2.9, 25.4), P(-.7, 2.3, 20.9), 36, .002, S.hand), [letterPt, zHead], { behind: 8, share: .3, soft: .4 }),
  insert: few(pushIn(() => ({ pos: letterPt().add(V(-1.0, .22, .8)), look: letterPt(), fov: 24 }), { from: S.insert, rate: .003 }), [letterPt], { behind: 4, share: .2, soft: .3 }),
  read: few(Lh('read', [3.9, 3.55, 22.9], zoltan, 21, -.02, .003), [zoltan]),
  throw: few(fixed(P(4.9, 3.0, 16.6), P(1.4, 2.2, 20.7), 40, .003, S.throw), [zoltan], { behind: 14, share: .3, soft: .5 }),
  mud: few(fixed(P(4.6, .17, 22.5), P(3.3, .12, 21.55), 28, .003, S.mud), [() => MD.clone().add(V(0, .03, 0))], { behind: 2.2, share: .2, soft: .3 }),
  flash: fixed(P(17.6, .9, 40.0), P(20.0, 4.8, 36.0), 54, .003, S.flash),
  sneer: few(Lh('sneer', [4.8, 3.45, 23.2], zoltan, 20, .0, .003), [zoltan]),
  last: few(fixed(P(6.3, .45, 24.5), P(2.2, 1.25, 21.5), 44, .003, S.last), [() => MD.clone().add(V(0, .05, 0)), zHead], { behind: 14, share: .4, soft: .5 }),
};
const FILL = ['hand', 'insert', 'read', 'sneer', 'last', 'mud', 'throw'];
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => {
  if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); }
  const c = CAMS[shot.name](t, k); sets.fill.position.copy(c.pos).add(V(0, .12, 0)); sets.fill.intensity = FILL.includes(shot.name) ? 2.0 : 0; return c; } }));
const rig = createLookRig(stage, { default: 'natural' });
const SUBJ = { camp: [zoltan], gallop: [courier], slide: [courier], off: [courier], hand: [zoltan, courier], insert: [zoltan], read: [zoltan], throw: [zoltan], mud: [], flash: [], sneer: [zoltan], last: [zoltan] };
const CLOSE = ['hand', 'insert', 'read', 'sneer', 'last', 'throw'];
const SE_ = [.45, .62, .62], SUN_OF = { camp: SE_, gallop: SE_, slide: SE_, off: SE_, hand: [.5, .62, .6], insert: [-.5, .6, .6], read: SE_, throw: [.6, .6, -.25], mud: SE_, flash: [.2, .7, .7], sneer: SE_, last: SE_ };
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: SUN_OF[sh.name] ?? sets.SUN, subject: SUBJ[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: .9 } })));

function overlay() {}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound({ land: T_LAND, tk: TK });
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 425, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { face, applyFaces, headOf, F, stage, cast, zoltan, courier, horse, horseZ, path, off, CAMS, pz, pcu, LETTER, FL, MEET, READ, MD, T_LAND, T_BARR, TB0, TK, stand, dust, guards, props, banners, JBANNER, mTake, gThrow } });
