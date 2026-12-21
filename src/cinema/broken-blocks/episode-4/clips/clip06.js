import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector, arrowCam } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { frameFor, pushIn, travelCam } from '../../../cineShots.js';
import { impactCam } from '../../../cineCamera.js';
import * as FS from '../../../cineFigureSurface.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import * as DR from '../../../cineDrum.js';
import * as AB from '../../../cineArmyBattle.js';
import * as AR from '../../../cineArchery.js';
import { archerShot, arrowFlight, placeArrow, createArrowTrail } from '../../../cineArcherShot.js';
import * as C from '../../../brokenCastGemini4.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeField, REDWATER, G0 as G0F, OX as OXF, OZ as OZF } from './redwater/field.js';
import { BLOCKS as BK } from '../../../../blocks.js';
import { buildTemplates, createHosts } from './redwater/hosts.js';
import * as RB from './redwater/battle.js';
import * as WD from './redwater/waders.js';
import { bannerGroup, CHU_BANNER, openBook, placeBook } from './redwater/props.js';
import { ARCHER, DRUMS, E, END, FPS, FRAMES, LINES, S, SHOTS, TAKE, TM, rwOf, sOf } from './clip06/timeline.js';
import { MIX, makeSound } from './clip06/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 6 (I.2d, the Redwater), the full order, 2026-12-19 (round 02 the same day: the lead's fix brief, items 1-15). The world runs on from clip 5's last frame:
// Sorin on his knoll (his place, dress and light), the battle's copies (clip 6's own run of redwater/battle.js: the rout past the knoll, Chu holding the field),
// Chu's reserve, drummers, Zoltan and his banner on the far bank.
// The arrow is the archery test's act II (cineArcherShot.archerShot with the kit's shooter: ARCH S2 draw, slow, then `fly`: the arrow followed over the river
// with arrowCam and its trail, landing on Sorin; hit2), its scene clock the clock of the whole world (the slow motion slows everything; after the hit-stop the
// scene is a fixed lag behind the film); the arrow stays in the outer face of his right thigh (the kit's stick on his right leg's box). The stagger is
// AR.stagger. Milo's sliding stop is the riding test's act II (ridePath skids, the test's `stop` lens and dust), the led horse at his left side; Sorin's climb
// the kit's getOn (the stirrup: slow, nobody helping) under the test's `onSeat` lens, then a cut; the flight the riding test's act III (duckKeys, an arrow
// over him into the turf), Zoltan's brow and scowl FACE S2 with CAM S14's tilted push-in; the field Chu holds CROWD S1's passAndRise. Only the arm moves the
// story names: the book up and open (clip 3's readKey), the climb, the reins, the page turned.
// The flight's ground west of the set (local x < -96). There the land is the game's own (cineGameLand: the redwater place's plan, relief 4), levelled to
// the banks only at the set's edge and rising over 40 m: the gallop (about 85 m west of the knoll by the flee shot's end) ran through its stone and
// earth humps, the travel lenses inside them (round 01's frames 28.1-29.9). Clip 6 adds a band along the track to the place's KEEP (where the film's own
// blocks stay; the game's land is levelled to them at its edge and blends away from it): 11 m north of the track to 13 m south of it (the travel
// lenses ride 4-9 m south), in five steps west, its ground laid here at the banks' height (makeField's edit; the shared field.js is not changed).
const VALE = { north: 11, south: 13 }, valeZ = x => -50.3 + .12 * (-53.4 - x);
const VALE_KEEPS = [[-230, -203], [-202, -175], [-174, -147], [-146, -119], [-118, -93]].map(([xa, xb]) => [xa, Math.floor(valeZ(xb) - VALE.north), xb, Math.min(REDWATER.shelves[0] - 1, Math.ceil(valeZ(xa) + VALE.south))]);
function cutVale(st) {
  const AIR = BK.AIR ?? 0; let laid = 0;
  // (the stage's world holds chunks only round the set: past its edge put() lands nowhere, so the band's chunks are made first; the world is 'authored', they come empty)
  let made = 0; for (const [xa, za, xb, zb] of VALE_KEEPS) for (let cx = Math.floor((xa + OXF) / 16); cx <= Math.floor((xb + OXF) / 16); cx++) for (let cz = Math.floor((za + OZF) / 16); cz <= Math.floor((zb + OZF) / 16); cz++) if (!st.world.getChunk(cx, cz)) { st.world.getOrCreateChunk(cx, cz); made++; }
  for (const [xa, za, xb, zb] of VALE_KEEPS) for (let x = xa; x <= xb; x++) for (let z = za; z <= zb; z++) {
    for (let y = G0F; y <= G0F + 30; y++) if (st.world.getVoxel(x + OXF, y, z + OZF) !== AIR) st.put(x + OXF, y, z + OZF, AIR);
    for (let y = G0F - 4; y < G0F - 1; y++) st.put(x + OXF, y, z + OZF, BK.DIRT);
    st.put(x + OXF, G0F - 1, z + OZF, BK.GRASS); laid++;
  }
  console.info('clip06 vale', JSON.stringify({ laid, made, check: st.world.getVoxel(-110 + OXF, G0F - 1, -45 + OZF) === BK.GRASS }));
}
// (round 02: the archer's mark cleared of the shelf's and the bank's sugar cane, his face not behind it at the full draw)
const field = await makeField({ clear: [[8, 40, 9, 19], [-36, -19, 14, 19]], edit: cutVale });
const { stage, scene, at, W2, OX, OZ, standY, G0 } = field;
{ const rw = stage.landPlan?.places.find(p => p.name === 'redwater'); if (rw) rw.keep.push(...VALE_KEEPS.map(([xa, za, xb, zb]) => [xa + OX, za + OZ, xb + OX, zb + OZ])); console.info('clip06 vale keep', !!rw); }
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const lerp = (a, b, k) => a + (b - a) * k;
const yawToward = (dx, dz) => Math.atan2(-dx, -dz);
const GY = G0, BANK = G0, F = 1 / FPS;
// The battle's record for clip 6 (round 02, item 13): RB.battle() ends at PT.end (34 s), and every copy stood as a statue from film 12.39; Sorrel's rout ran to one
// point at the knoll's north foot and bunched there. Clip 6 plays the same plans on to its own end (every second clip 5 shows is the same battle): Chu eases to a
// stop where it had walked to at PT.end and stands; from battle second ROUT_ON (clip 6's first half second) the rout's point is far to the north-west, inside the set.
const B6_END = 70, ROUT_ON = 28, ROUT_FAR = [-93, -106];
const B = (() => {
  const plans = RB.makePlans(); let now = -1e9;
  for (const p of Object.values(plans)) {
    const r = p.route; if (r?.length && Math.abs(r.at(-1)[0] - RB.PT.end) < 1e-6) r.push([B6_END, r.at(-1)[1], r.at(-1)[2]]);
    if (p.rout) { const near = p.rout.to, v = p.rout.speed; p.rout = { ...p.rout, to: { get 0() { return now >= ROUT_ON ? ROUT_FAR[0] : near[0]; }, get 1() { return now >= ROUT_ON ? ROUT_FAR[1] : near[1]; } }, speed: (x, z, t) => { now = t; return v; } }; }
  }
  return AB.createBattle({ units: RB.UNITS, plans, from: RB.PT.from, to: B6_END });
})();
const S_HIT = TM.release + TM.flight, LAG = TM.hit + 3 * F - S_HIT;   // (the scene's time of the arrival; after the kit's 3-frame hit-stop the scene is LAG behind the film)
const sc = t => t - LAG;                                              // a post-hit FILM beat in the scene's time

// ================================================================== the cast
const KIT_PROPS = ['sword', 'axe', 'trident', 'dagger', 'daggerL', 'daggerR', 'shield', 'bow', 'spear', 'potion', 'quiver', 'arrows'];
const strip = (f, names) => { for (const k of names) { const p = f.props?.[k]; if (p) { p.parent?.remove(p); delete f.props[k]; } } return f; };
const entryOf = id => CAST.find(e => e.id === id);
async function build(id, name, make = null) { const { figure } = await buildEntry(make ? { ...entryOf(id), make } : entryOf(id)); figure.name = name; return figure; }
const chuMan = (k, name) => build('chuSwordsman0', name, () => strip(C.bogBoatman(k), KIT_PROPS));
const STEEL = { metalness: .26, roughness: .62 };
// (round 02: Sorin's horse a light coat, told from Milo's chestnut and read against its tack in the overcast: HORSE_RIDING "Coats near the lens")
const [sorin, milo, zoltan, horse, archer, hS, hM] = await Promise.all([build('sorinDuke', 'sorin'), build('milo', 'milo'), build('zoltan', 'zoltan'), build('chuWarhorse', 'zoltanHorse'),
  build('chuArcher0', 'archer'), build('horse', 'sorinHorse', () => R.createRideHorse({ name: 'sorinHorse', coat: 'creamy', size: 1.68 })), build('horse', 'miloHorse', () => R.createRideHorse({ name: 'miloHorse', coat: 'chestnut', size: 1.68 }))]);
strip(archer, KIT_PROPS);
/** A prop slung on a figure's torso (round 02, F15: Milo's sword and board slung for the ride, not taken away): the prop's longest axis laid along `long`
 *  (the torso's own frame; its sign from the prop's origin, the grip, toward its far end), its thinnest along `flat`, the middle of its box at `at`. */
function torsoBox(f) {
  f.updateMatrixWorld(true); const inv = new T.Matrix4().copy(f.torso.matrixWorld).invert(), box = new T.Box3(), skip = new Set([f.head, f.armL, f.armR, f.legL, f.legR].filter(Boolean));
  const walk = o => { if (skip.has(o) || Object.values(f.props ?? {}).includes(o)) return; if (o.isMesh && o.geometry) { o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld))); } for (const c of o.children) walk(c); };
  walk(f.torso); return box;
}
function sling(f, prop, { at: where, long, flat }) {
  if (!prop || !f.torso) return null;
  f.updateMatrixWorld(true); f.torso.attach(prop); prop.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(prop.matrixWorld).invert(), box = new T.Box3();
  prop.traverse(o => { if (o.isMesh && o.geometry) { o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld))); } });
  const size = box.getSize(V()), mid = box.getCenter(V()), d = [size.x, size.y, size.z], o = [0, 1, 2].sort((a, b) => d[a] - d[b]);
  const lng = V().setComponent(o[2], Math.sign(mid.getComponent(o[2])) || 1), thin = V().setComponent(o[0], 1);
  const L = long.clone().normalize(), Fl = flat.clone().addScaledVector(L, -flat.dot(L)).normalize();
  const m1 = new T.Matrix4().makeBasis(lng, thin, lng.clone().cross(thin)), m2 = new T.Matrix4().makeBasis(L, Fl, L.clone().cross(Fl));
  prop.quaternion.setFromRotationMatrix(m2.multiply(m1.transpose()));
  const s = prop.scale.clone(), w = where(d[o[0]] * s.x, d[o[2]] * s.x, L);
  prop.position.copy(w).sub(mid.clone().multiply(s).applyQuaternion(prop.quaternion));
  return { thick: d[o[0]] * s.x, long: d[o[2]] * s.x };
}
const SLUNG = (() => {
  const tb = torsoBox(milo), tm = tb.getCenter(V()), back = tb.max.z;   // (the figure faces its own -z: its back is +z, its right +x)
  const board = sling(milo, milo.props?.shield, { at: (th) => V(tm.x, tm.y + .04 * (tb.max.y - tb.min.y), back + th / 2 + .015), long: V(0, 1, 0), flat: V(0, 0, 1) });
  const bt = board?.thick ?? 0;   // the sword behind the board: its hilt over the right shoulder, the blade down across the back to the left hip
  const sword = sling(milo, milo.props?.sword, { at: (th, len, L) => V(tb.max.x - .06, tb.max.y + .1, back + bt + th / 2 + .03).addScaledVector(L, len * .42), long: V(-.42, -1, 0), flat: V(0, 0, 1) });
  for (const k of ['board', 'weapon']) if (milo.props?.[k] && milo.props[k] !== milo.props.sword && milo.props[k] !== milo.props.shield) strip(milo, [k]);
  return { board, sword };
})();
console.info('clip06 milo slung', JSON.stringify(SLUNG));
const bearer = await chuMan(5, 'bearer'); strip(bearer, ['sword']);
const DRUMMER = await Promise.all([8, 12, 13, 14].map((k, i) => chuMan(k, `drum${i}`)));
for (const f of DRUMMER) strip(f, ['sword', 'shield', 'board']);
function dullBoard(f) { let k = 0; f?.props?.shield?.traverse(o => { for (const m of [].concat(o.material ?? [])) if (m && m.metalness > .2) { m.metalness = STEEL.metalness; m.roughness = Math.max(m.roughness, STEEL.roughness); m.needsUpdate = true; k++; } }); return k; }
for (const h of [horse, hS, hM]) { h.visible = true; scene.add(h); }
(() => { const out = []; horse.traverse(o => { for (const m of [].concat(o.material ?? [])) { if (!m?.color) continue; let lum = .3 * m.color.r + .59 * m.color.g + .11 * m.color.b;   // (clip 5's lift of the black coat: never solid black)
  const im = m.map?.image; if (im?.width) { try { const cv = document.createElement('canvas'); cv.width = cv.height = 16; const g = cv.getContext('2d'); g.drawImage(im, 0, 0, 16, 16); const d = g.getImageData(0, 0, 16, 16).data; let a = 0, k = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { a += (.3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]) / 255; k++; } if (k) lum *= a / k; } catch { lum = -1; } }
  const lin = x => (x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4), f = Math.min(24, Math.max(1, .06 / Math.max(lin(lum), 1e-4)));
  if (lum >= 0 && lum < .2) { if (m.map) { m.color.setRGB(1.12 * f * m.color.r, f * m.color.g, .86 * f * m.color.b); if (m.emissive) m.emissive.multiplyScalar(Math.min(f, 8)); } else m.color.setRGB(.05, .038, .03); m.needsUpdate = true; out.push(+lum.toFixed(3)); } } });
  console.info('clip06 horse lifted', JSON.stringify(out)); })();
for (const h of [horse, hS, hM]) { let n = 0; h.traverse(o => { for (const m of [].concat(o.material ?? [])) if (m?.userData?.surfaceFloor) { m.emissiveIntensity = 4.2; n++; } }); if (!n) FS.floorMaterials(h, { level: .3 }); }
const cast = [sorin, milo, zoltan, bearer, archer, ...DRUMMER];
console.info('clip06 boards dulled', cast.reduce((k, f) => k + dullBoard(f), 0));
const story = { id: 'broken-blocks-4-clip06', subsEndAtCut: false, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon · The Redwater', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: E.HIT + .2, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .04, spine: .04, headPitch: .02 });
const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const mixPose = (a, b, k) => { const o = { ...a }; for (const [key, v] of Object.entries(b)) { const u = a[key]; o[key] = typeof v === 'number' && typeof u === 'number' ? lerp(u, v, k) : Array.isArray(v) && Array.isArray(u) ? v.map((x, i) => (typeof x === 'number' && typeof u[i] === 'number' ? lerp(u[i], x, k) : x)) : (k < .5 && u !== undefined ? u : v); } return o; };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .32, 0)); };
const show = (f, on) => { f.visible = on; };
const Mk = (xz, yaw, y) => { const [wx, wz] = W2(xz[0], xz[1]); return { x: wx, z: wz, yaw, y }; };
const local = w => ({ x: w.x - OX, z: w.z - OZ });
const loc = (x, z) => [x - OX, z - OZ];
function turnBlade(fig, side, want, k) {
  if (k <= 0) return; const w = fig.props?.weapon ?? fig.props?.sword, hand = fig['hand' + side]; if (!w || !hand) return;
  fig.updateMatrixWorld(true); let o = w; while (o && o !== hand) o = o.parent; if (!o) return;
  const have = V(0, 1, 0).applyQuaternion(w.getWorldQuaternion(new T.Quaternion())).normalize(), to = want().normalize();
  const hw = hand.getWorldQuaternion(new T.Quaternion()), target = new T.Quaternion().setFromUnitVectors(have, to).multiply(hw);
  hand.quaternion.copy(hand.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(hw.slerp(target, Math.min(1, k)))); hand.updateMatrixWorld(true);
}

// ================================================================== the marks (clip 5's: the knoll, Zoltan, the bearer, the drums; the archer before the reserve's west end)
const { KNOLL } = field, TOP = KNOLL.top, RTOP = 4.25;
const SO = [-48.4, -55.7], FORD = [-4, 0];
const FW = (() => { const dx = FORD[0] - SO[0], dz = FORD[1] - SO[1], L = Math.hypot(dx, dz); return [dx / L, dz / L]; })();
const YAW_S = yawToward(...FW);
const ZO = [9.2, 19.6], YAW_Z = .35, ZF = [-Math.sin(YAW_Z), -Math.cos(YAW_Z)], ZR = [-ZF[1], ZF[0]];
const BE = [ZO[0] + ZR[0] * 1.7 - ZF[0] * 1.9, ZO[1] + ZR[1] * 1.7 - ZF[1] * 1.9];
const DRUM_AT = [14.6, 17.2, 19.8, 22.4].map(x => [x, 16.4]);
const AWl = ARCHER, AY = standY(...AWl), [AWX, AWZ] = W2(...AWl);
const SOW = (() => { const [x, z] = W2(...SO); return { x, z }; })();
const fwOf = yaw => V(-Math.sin(yaw), 0, -Math.cos(yaw)), rtOf = yaw => V(Math.cos(yaw), 0, -Math.sin(yaw));

// ================================================================== Sorin: the book up and open (clip 3's readKey), the arrow, the stagger, the limp, the climb, the ride
const BOOK = openBook(scene, { at: ['100', '101'] });
const BOOK_ON = .14, UPF = 10;
const BOOKG = sorin.props.book ?? null;
let CUR_YAW = YAW_S;
const READ_AT = () => { sorin.updateMatrixWorld(true); const sh = sorin.armR.getWorldPosition(V()); return sh.addScaledVector(fwOf(CUR_YAW), .36).addScaledVector(rtOf(CUR_YAW), -.15).add(V(0, -.46, 0)); };
const readKey = { world: READ_AT, hand: { palm: 'up' }, elbow: 'down' };
const ps = G.perform(sorin);
const ON_S = sc(E.ON), LIMP_S = sc(E.LIMP);
ps.add(E.UP, { R: [{ f: 0, rest: true }, { f: UPF, ...readKey, ease: 'inout', bow: .06, drag: .5 }, { f: Math.round((ON_S - E.UP) * FPS) - 1, ...readKey, drag: 0 }], frames: Math.round((ON_S - E.UP) * FPS) - 1 });
const idleS = live(31, A.addPose(REST, { lean: .02, headPitch: .04 }), .04);
const idleHurt = live(31, A.addPose(REST, { lean: .02, headPitch: .04 }), .1);   // (round 02, F13: the struck man is not a still hunch: the same idle, twice the life)
// the struck body: AR.stagger from the arrow's way (archer to Sorin), the weight off the right leg after it; he looks down at the arrow
const AD = (() => { const d = V(SOW.x - AWX, 0, SOW.z - AWZ).normalize(); return [d.x, d.z]; })();
const HITS = [{ t: S_HIT, dir: AD, w: 1.15, side: .6 }];
const PUSH_END = (() => { const st = AR.stagger(HITS, S_HIT + 3, { mass: 1, facing: YAW_S }); return st.push; })();
const HURT = { lean: .1, spine: .06, tilt: -.05, headPitch: .16 };
let MOUNT = null;   // (the limp and the climb: made once the horses' paths are)
function sorinAt(s, t = s) {
  if (MOUNT && s >= LIMP_S) return MOUNT.sorin(s, t);
  const st = s >= S_HIT - F ? AR.stagger(HITS, s, { mass: 1, facing: YAW_S }) : null;
  const w = Mk(SO, YAW_S, TOP); CUR_YAW = YAW_S;
  let base = s >= S_HIT ? mixPose(idleS(s), idleHurt(s), smooth(S_HIT + .2, S_HIT + .8, s)) : { ...idleS(s) };
  if (st) { w.x += st.push[0]; w.z += st.push[1]; const k = smooth(S_HIT + .25, S_HIT + 1.1, s);
    base = A.addPose(base, { lean: st.lean + HURT.lean * k, twist: st.twist, spine: st.spine + HURT.spine * k, headPitch: st.headPitch + HURT.headPitch * k, tilt: (st.tilt ?? 0) + HURT.tilt * k }); }
  const q = ps.pose(s, w, { ...base, y: TOP }); act(sorin, w, t, q);
}
function bookAt(s) {
  const open = s > E.UP + 7 * F && s < ON_S;
  BOOK.visible = open; if (BOOKG) BOOKG.visible = !open && !(s >= sc(S.flee) - .05);
  if (open) { const shut = smooth(LIMP_S + .2, LIMP_S + .35, s); BOOK.userData.open(smooth(E.OPENED - 4 * F, E.OPENED + 3 * F, s) * (1 - shut)); placeBook(BOOK, handOf(sorin, 'R').add(V(0, BOOK_ON, 0)), CUR_YAW, .25); }
}

// ================================================================== the archer on the far bank (the archery test's act II: his body side-on, the kit's shooter)
const STANCE = { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] };
const sideOn = (hand, from, to) => (hand === 'L' ? Math.atan2(to[1] - from.z, -(to[0] - from.x)) : Math.atan2(-(to[1] - from.z), to[0] - from.x));
const KA = { t: 0 };
KA.archer = AR.createArcher(archer, { hand: 'L', root: scene, cheek: archer.userData.cheek ?? .04, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, back, ...rest } = q; act(archer, { x, z, yaw, phase, stride, run, back, y: AY }, KA.t, { ...rest, y: AY }); } });
const RA = A.resolve(archer, { x: AWX, z: AWZ, yaw: sideOn('L', { x: AWX, z: AWZ }, [SOW.x, SOW.z]), y: AY }, STANCE);
const archerBody = s => ({ ...RA.q, x: RA.x, z: RA.z, yaw: RA.yaw, y: AY, lean: .012 * Math.sin(s * 1.7 + 3), tilt: .012 * Math.sin(s * 1.3 + 6.3), spine: -.012 * Math.sin(s * 2.3 + 9.9) });
sorinAt(S_HIT - F); sorin.updateMatrixWorld(true);
// (round 02, item 10: the arrow in the OUTER face of his right thigh, no armour on the cloth: seated, it stands out to his right, never up through his arm and chest)
const LEG = AR.bodyBox(sorin, 'legR');
const LEG_MID_Z = (LEG.box.min[2] + LEG.box.max[2]) / 2;
const AIM = LEG.part.localToWorld(V(LEG.box.max[0], LEG.box.min[1] * .3, LEG_MID_Z));   // (a third of the way down the leg from the hip: the thigh, above the robe's hem)
const SEQ = archerShot({ archer, base: { x: AWX, z: AWZ }, target: sorin, aim: AIM, times: TM, side: 1,
  shooter: KA.archer.shooter({ body: archerBody, stick: { ...LEG, face: [1, 0, 0], maxOff: 30 * PI / 180, poseAt: s => sorinAt(s), sink: .1 }, sink: .14, clear: .3 }) });
SEQ.loose.shots.solveAll();
// (the kit bakes the arrow's seat in his thigh the first time it is posed past the arrival, by posing him at the arrival: done here, once, so that no frame's
// pose is overwritten by it; in pose() the kit is run after Sorin is posed and shown, or it hides the arrow (its part not shown) and seats it on last frame's leg)
SEQ.directAt(TM.hit + .3);
console.info('clip06 arrow', JSON.stringify({ lag: +LAG.toFixed(3), lagKit: +(TM.end + 1 - SEQ.clock(TM.end + 1)).toFixed(3), sHit: +S_HIT.toFixed(3), aim: AIM.toArray().map(v => +v.toFixed(2)), dist: +V(AWX, AY, AWZ).distanceTo(AIM).toFixed(1) }));
function archerAt(t) { KA.t = t; return SEQ.directAt(t); }
const trail = createArrowTrail(scene);   // (CAM S13: the slow arrow's sparks behind it, seen by the follow lens)

// ================================================================== Milo's sliding stop, Sorin's horse led at his left side; the limp, the climb (getOn), the gallop away
// The horses' 1.68 saddle is 2.5 m up: a man climbs it by the stirrup only from a step of half a metre (cineRide.mountPlan). The knoll is the step: the two
// horses come up its north-west side onto its first ring (one block under the top) and slide to a stop along it, Sorin's horse led on the inside, its head at
// Milo's left knee (Milo 2 m further along the track and 1 m outside it); Sorin limps to the top's edge and climbs on from it, a block above his horse's hooves.
// (round 02, item 11: the top's real blocks: field.standY reads a column's height at its corner, so the top is not a circle and its edge is not at r 4.25 all
// round: round 01's mounting spot stood over the ring's blocks, his feet in the air. The led horse's stop is found where the spot is on the top's blocks and
// both horses' hooves on the ring's, nearest round 01's place: it is the top's straight west edge, x -52, where a column's corner is its far one.)
const RING = GY + 3, KC = W2(KNOLL.x, KNOLL.z);
const HW = (hS.measure?.width ?? 1.1) / 2, HL = (hS.measure?.length ?? 3.6) / 2;
const SPOT_OFF = [.75, -.38];                     // (getOn's spot from the horse's middle: .75 m to its near side, .38 m back: round 01's log)
const MILO_AHEAD = 2.0, MILO_OUT = 1.0;           // Milo's middle from the led horse's: along the track, and outside it
const colY = (wx, wz) => standY(wx - OX, wz - OZ);
function stopFits(phi, rh) {
  const c = [KC[0] + rh * Math.cos(phi), KC[1] + rh * Math.sin(phi)], h = [Math.sin(phi), -Math.cos(phi)], n = [h[1], -h[0]];
  const pt = (a, b, o = c) => [o[0] + h[0] * a + n[0] * b, o[1] + h[1] * a + n[1] * b];
  const sp = pt(SPOT_OFF[1], SPOT_OFF[0]); for (const [dx, dz] of [[0, 0], [.15, 0], [-.15, 0], [0, .15], [0, -.15]]) if (colY(sp[0] + dx, sp[1] + dz) !== TOP) return false;
  for (let a = -HL; a <= HL + 1e-6; a += .3) for (let b = -HW - .05; b <= HW - .1; b += .2) if (colY(...pt(a, b)) !== RING) return false;
  const m = pt(MILO_AHEAD, -MILO_OUT); for (const [a, b] of [[0, 0], [1.2, .3], [1.2, -.3], [-1.2, .3], [-1.2, -.3]]) if (colY(...pt(a, b, m)) !== RING) return false;
  return true;
}
const STOP = (() => { let best = null;
  for (let phi = PI - .2; phi <= PI + 1.5; phi += .01) for (let rh = 4.6; rh <= 5.8; rh += .02) { if (!stopFits(phi, rh)) continue; const v = 3 * Math.abs(phi - (PI + 1.08)) + Math.abs(rh - 5.04); if (!best || v < best.v) best = { phi, rh, v }; }
  console.info('clip06 stop', JSON.stringify(best ? { phi: +(best.phi - PI).toFixed(2), rh: +best.rh.toFixed(2) } : 'none: round 01\'s'));
  return best ?? { phi: PI + 1.08, rh: 5.04 }; })();
const RH = STOP.rh, PHI_S = STOP.phi, PHI_OFF = PI - .03;   // the led horse's stop; the track leaves the ring at its west point
const onRing = phi => [KC[0] + RH * Math.cos(phi), KC[1] + RH * Math.sin(phi)];
// the track: up the slope from the north-west to the ring, round it southward past the west point, then off it down the south-west side and away west
const TRACK = (() => {
  const pts = [], add = p => { const q = pts.at(-1); if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > .05) pts.push(p); };
  const e = PHI_S + .55;   // (the ring joined north of the knoll: they come up from the north-north-west, where Milo ran at the end of clip 5)
  for (let i = 0; i <= 30; i++) { const k = i / 30, r = lerp(30, RH, k), a = lerp(e - .12, e, k * k); add([KC[0] + r * Math.cos(a), KC[1] + r * Math.sin(a)]); }
  for (let a = e; a >= PHI_OFF; a -= .02) add(onRing(a));
  const p0 = onRing(PHI_OFF), t0 = [Math.sin(PHI_OFF), -Math.cos(PHI_OFF)];   // (the ring's tangent with phi falling: south, at its west point)
  for (const [f, w] of [[3, 0], [7, 2], [12, 6], [20, 12], [40, 26], [80, 56], [200, 150]]) { const dir = V(t0[0], 0, t0[1]).lerp(V(-1, 0, .12), clamp(w / 20)).normalize(); add([p0[0] + t0[0] * Math.min(f, 6) + dir.x * Math.max(0, f - 6), p0[1] + t0[1] * Math.min(f, 6) + dir.z * Math.max(0, f - 6)]); }
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const at = d => { let i = cum.findIndex(c => c >= d); if (i <= 0) i = d <= 0 ? 1 : cum.length - 1; const k = clamp((d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1)); return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; };
  let dS = 0, best = 1e9; const s0 = onRing(PHI_S); for (let d = 0; d < cum.at(-1); d += .02) { const p = at(d), dd = Math.hypot(p[0] - s0[0], p[1] - s0[1]); if (dd < best && d > 20) { best = dd; dS = d; } }
  return { at, dS, length: cum.at(-1) };
})();
/** The track's point at distance d, `side` metres to its right (Milo outside the led horse). */
const trackAt = (d, side = 0) => { const p = TRACK.at(d); if (!side) return p; const a = TRACK.at(d - .3), b = TRACK.at(d + .3), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / L * side, p[1] + (b[0] - a[0]) / L * side]; };
const SK = sc(E.SKID), ST = sc(E.STOP), GO = sc(E.GO), SKID_D = 3.0, V_IN = 2 * SKID_D / (ST - SK);
const PC = R.paceOf(1.68) / 1.25, AWAY_D = [[0, 0], [.6, 2.4 * PC], [1.1, 8 * PC], [1.8, 18 * PC], [4, 49 * PC]];
const distAt = (s, d0) => {
  if (s <= SK) return d0 - SKID_D - V_IN * (SK - s);
  if (s <= ST) { const u = (s - SK) / (ST - SK); return d0 - SKID_D * (1 - u) ** 2; }
  if (s <= GO) return d0;
  const tau = s - GO; for (let i = 1; i < AWAY_D.length; i++) if (tau <= AWAY_D[i][0]) { const [a, da] = AWAY_D[i - 1], [b, db] = AWAY_D[i], k = (tau - a) / (b - a); return d0 + lerp(da, db, k); }
  const [a, da] = AWAY_D.at(-1), [b, db] = AWAY_D.at(-2); return d0 + da + (tau - a) * (da - db) / (a - b);
};
/** The horses' ground: the top, the ring's blocks (never under them: the top's real blocks where they reach past r 4.25), then eased down the slope. */
const hillY = (x, z) => { const r = Math.hypot(x - KNOLL.x, z - KNOLL.z); return r <= RTOP ? TOP : r <= 6.75 ? Math.max(RING, standY(x, z)) : r < 15 ? Math.max(standY(x, z), GY + clamp(3 - (r - 6.75) / 2.3, 0, 3)) : standY(x, z); };
const hillW = (x, z) => hillY(x - OX, z - OZ);
function horsePath(h, ahead, phase, side = 0) {
  const aheadAt = typeof ahead === 'function' ? ahead : () => ahead, d0 = TRACK.dS + aheadAt(ST), keys = [];
  for (let s = SK - (d0 - SKID_D - 1) / V_IN; s < GO + 14; s += .1) { if (s > ST && s < GO - .03) continue; const [x, z] = trackAt(distAt(s, TRACK.dS + aheadAt(s)), side); keys.push([+s.toFixed(3), x, z]); }
  const [xs, zs] = trackAt(d0, side); keys.push([ST, xs, zs, { stop: true }], [GO - .03, xs, zs]); keys.sort((a, b) => a[0] - b[0]);
  return R.ridePath(keys, { groundAt: hillW, horse: h, yaw0: (() => { const a = TRACK.at(0), b = TRACK.at(2); return R.headingOf(b[0] - a[0], b[1] - a[1]); })(), skids: [[SK, ST]], phase });
}
// (Milo drops back from 2 m ahead of Sorin to 4.5 m behind him over the stuck shot, the two far off: in flee he rides behind him, not between him and the lens)
const MILO_BACK = [sc(S.stuck) + .2, sc(S.flee) - .1], miloAhead = s => lerp(MILO_AHEAD, -4.5, smooth(MILO_BACK[0], MILO_BACK[1], s));
const pS = horsePath(hS, 0, .2), pM = horsePath(hM, miloAhead, .6, MILO_OUT);
const SEEN = sc(S.milo) - .5 * F;                    // (the two riders come into the world at the milo cut: before it they are beyond the knoll, unseen)
console.info('clip06 saddles', JSON.stringify({ horses: [horse, hS, hM].map(h => [h.name, h.size, +(h.measure?.back ?? -1).toFixed(2), +(h.measure?.width ?? -1).toFixed(2), +(h.measure?.length ?? -1).toFixed(2)]), RH: +RH.toFixed(2), dS: +TRACK.dS.toFixed(1), vIn: +V_IN.toFixed(1) }));
const onS = R.getOn(hS, sorin, pS, { at: ON_S, groundAt: hillW, step: TOP - RING });
const spot = (() => { const p = typeof onS.spot === 'function' ? onS.spot(ON_S) : onS.spot; return [p.x ?? p[0], p.z ?? p[1]]; })();
console.info('clip06 spot', JSON.stringify({ onTop: colY(...spot) === TOP, ground: colY(...spot) - G0 }));
const LIMP = (() => { const st = AR.stagger(HITS, LIMP_S, { mass: 1, facing: YAW_S }); const [x0, z0] = W2(...SO); return route([[LIMP_S, x0 + st.push[0], z0 + st.push[1], { yaw: YAW_S }], [LIMP_S + .25, x0 + st.push[0], z0 + st.push[1]], [ON_S, spot[0], spot[1], { yaw: onS.yaw }]], { leg: sorin }); })();
let tNow = 0;
const putS = q => { const { x, z, yaw, ...rest } = q; CUR_YAW = yaw; act(sorin, { x, z, yaw }, tNow, rest); };
const mS = R.createMount(hS, sorin, putS), mM = R.createMount(hM, milo, q => { const { x, z, yaw, ...rest } = q; act(milo, { x, z, yaw }, tNow, rest); });
// the ride's book: from the flee cut, open on his right palm (the reading place), the left hand on the reins; a wet page turned on "Retreat!"
const pr = G.perform(sorin), FLEE_S = sc(S.flee);
pr.add(FLEE_S - .05, { R: [{ f: 0, ...readKey, drag: 0 }, { f: Math.round((END - S.flee + .2) * FPS), ...readKey, drag: 0 }], frames: Math.round((END - S.flee + .2) * FPS) });
const DUCK = [sc(E.DUCK) - .2, sc(E.DUCK) - .2 + 6 * F, sc(E.PASS) + .45, sc(E.PASS) + 1.1];   // (round 02, F10: down in 6 frames)
const duckK = s => (s < DUCK[0] || s > DUCK[3] ? 0 : s < DUCK[1] ? smooth(DUCK[0], DUCK[1], s) : s < DUCK[2] ? 1 : 1 - smooth(DUCK[2], DUCK[3], s));
const HURT_RIDE = { lean: .1, spine: .05 };
MOUNT = {
  sorin(s, t) {
    tNow = t;
    if (s < ON_S) { const w = LIMP(s); CUR_YAW = w.yaw; const k = smooth(LIMP_S, LIMP_S + .3, s);
      const base = A.addPose({ ...idleS(s) }, { lean: HURT.lean + .04 * k, spine: HURT.spine, headPitch: HURT.headPitch * .7, tilt: HURT.tilt });
      const ww = { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: Math.min(.3, (w.stride ?? 0) * .8), y: TOP }; act(sorin, ww, t, ps.pose(s, ww, { ...base, y: TOP })); return; }
    if (s < onS.seated) { const q = onS(s); hS.pose(onS.horse(pS.at(s), s)); CUR_YAW = q.yaw; act(sorin, { x: q.x, z: q.z, yaw: q.yaw }, t, q); onS.finish(q); return; }
    const st = pS.at(s), k = duckK(s);
    if (s >= FLEE_S) { hS.pose(st); const q = mS.keys(st, { path: pS, hands: 'left', extra: HURT_RIDE }); CUR_YAW = q.yaw ?? CUR_YAW; mS.put(pr.pose(s, { x: q.x, z: q.z, yaw: q.yaw }, q)); return; }
    // (round 02, F10: the duck the test's own, flat along the neck: duckKeys at its full weight, the hurt lean given up to it)
    mS.ride(st, { path: pS, hands: 'reins', extra: k > 0 ? A.addPose({ lean: HURT_RIDE.lean * (1 - k), spine: HURT_RIDE.spine * (1 - k) }, R.duckKeys(k, -1)) : HURT_RIDE });
  },
};
function ridersAt(s, t) {
  const on = s >= SEEN; for (const f of [hM, hS, milo]) show(f, on); if (!on) return;
  tNow = t; mM.ride(pM.at(s), { path: pM, hands: 'reins' });
  if (s < ON_S) hS.pose(pS.at(s));
}
// the lead rein (round 02, item 12): from Milo's left fist to the led horse's bit on his side, a short rope sagging between them; when Sorin's hands go to the
// saddle Milo lets it go over the led horse's neck (its end laid on the withers, in 0.3 s), and it stays there, short, through the ride
const ROPE = [0, 1].map(() => { const m = new T.Mesh(new T.BoxGeometry(.018, .018, 1), new T.MeshLambertMaterial({ color: 0x3a2416 })); m.visible = false; scene.add(m); return m; });
const seg = (m, a, b) => { m.visible = true; m.position.copy(a).add(b).multiplyScalar(.5); m.scale.set(1, 1, Math.max(.05, a.distanceTo(b))); m.lookAt(b); };
function leadAt(s) {
  const on = s >= SEEN; for (const m of ROPE) m.visible = false; if (!on) return;
  hS.updateMatrixWorld(true); const hand = handOf(milo, 'L'), bitW = i => (hS.bitWorld ? hS.bitWorld(i) : hS.bits[i].getWorldPosition(V())), bits = [bitW(0), bitW(1)], bit = bits[0].distanceTo(hand) < bits[1].distanceTo(hand) ? bits[0] : bits[1];
  const withers = (hS.seatWorld ? hS.seatWorld() : hS.getWorldPosition(V()).add(V(0, 2.5, 0))).clone().lerp(bits[0].clone().lerp(bits[1], .5), .3).add(V(0, .12, 0));
  const end = hand.clone().lerp(withers, smooth(ON_S - .1, ON_S + .2, s)), mid = bit.clone().lerp(end, .5); mid.y -= .1 * Math.min(1, bit.distanceTo(end));
  seg(ROPE[0], bit, mid); seg(ROPE[1], mid, end);
}
const PAGE_F = 14;   // (round 02, F11: the wet page laid over in 14 frames, seen)
function pageAt(s) {   // the wet page turned on the flip: the right page laid over to the left (the book's own leaf, a page's thickness), the book turned to the lens on his right
  if (!(s >= FLEE_S)) return; BOOK.visible = true; if (BOOKG) BOOKG.visible = false;
  BOOK.userData.open(1); placeBook(BOOK, handOf(sorin, 'R').add(V(0, BOOK_ON, 0)), CUR_YAW - .5, .55);
  const k = smooth(sc(E.FLIP), sc(E.FLIP) + PAGE_F * F, s); PAGE.visible = k > 0 && k < 1; PAGE.rotation.z = .16 + k * (PI - .32);
}
const PAGE = (() => { const g = new T.Group(); const m = new T.Mesh(new T.BoxGeometry(.2, .004, .3), new T.MeshLambertMaterial({ color: 0xe6d8b4 })); m.position.x = .104; g.add(m); g.position.y = .016; g.visible = false; BOOK.add(g); return g; })();

// ================================================================== the arrow over his back into the turf (the riding test's act III: the duck, the arrow by, `stuck`)
const HUNT = (() => {
  const arrow = AR.makeWarArrow(); arrow.visible = false; scene.add(arrow);
  const PASS = sc(E.PASS), st = pS.at(PASS), back = V(st.x, hillW(st.x, st.z) + 2.15, st.z), from = V(AWX, AY + 1.45, AWZ);
  const u = back.clone().sub(from).setY(0).normalize(), left = V(u.z, 0, -u.x), len = arrow.userData?.length ?? .98;
  const g = back.clone().addScaledVector(u, 4.9).addScaledVector(left, .7); g.y = standY(...loc(g.x, g.z));
  let fl = arrowFlight({ from, to: g, release: 0, time: 2.9 }); const d0 = fl.at(fl.time - 1e-3).dir.clone();
  const to = g.clone().addScaledVector(d0, .22 - len / 2);
  fl = arrowFlight({ from, to, release: 0, time: 2.9 });
  let best = 0, bd = 1e9; for (let s = 0; s < fl.time; s += .005) { const dd = fl.at(s).pos.distanceTo(back); if (dd < bd) { bd = dd; best = s; } }
  const release = PASS - best; fl = arrowFlight({ from, to, release, time: 2.9 });
  const land = release + fl.time, dir = fl.at(land - 1e-3).dir.clone().normalize(), tip = to.clone().addScaledVector(dir, len / 2), axis = V(-dir.z, 0, dir.x).normalize();
  // (Milo rides 2 m ahead and 1 m outside: how near the arrow comes to his horse's middle and his head)
  let mm = 1e9; for (let s = PASS - .3; s < land; s += .01) { const p = fl.at(s).pos, m = pM.sample(s), gm = hillW(m.x, m.z); mm = Math.min(mm, p.distanceTo(V(m.x, gm + 1.5, m.z)), p.distanceTo(V(m.x, gm + 3.6, m.z))); }
  console.info('clip06 hunt', JSON.stringify({ miss: +bd.toFixed(2), milo: +mm.toFixed(2), land: +(land + LAG).toFixed(2), ground: g.toArray().map(v => +v.toFixed(1)), angle: +(Math.asin(-dir.y) * 180 / PI).toFixed(1) }));
  return { arrow, land, ground: g, tip, dir, len, u, at(s) {
    if (s < release) { arrow.visible = false; return; }
    if (s < land) { const p = fl.at(s); placeArrow(arrow, p.pos, p.dir); return; }
    const k = s - land, a = .09 * Math.exp(-k * 1.3) * Math.sin(k * 2 * PI * 6), d = dir.clone().applyAxisAngle(axis, a);
    placeArrow(arrow, tip.clone().addScaledVector(d, -len / 2), d);
  } };
})();
// the dust (round 02, F5/F10: HORSE S5's stop, the gallop away, where the arrow lands)
const dust = A.createDust(scene, { color: 0xd8c4a0, max: 240 });
const DUST = [...R.dustEvents(pS, { from: SK - .3, to: ST + .1, amount: 1 }), ...R.dustEvents(pM, { from: SK - .3, to: ST + .1, amount: 1 }),
  ...R.dustEvents(pS, { from: GO, to: GO + 13, amount: .6 }), ...R.dustEvents(pM, { from: GO, to: GO + 13, amount: .6 })];
for (const e of DUST) dust.burst(e, e.n);
dust.burst({ t: HUNT.land, kind: 'skid', at: HUNT.tip.toArray(), dir: [HUNT.u.x, HUNT.u.z], strength: .35, n: 5, low: .2, back: .2, size: .3 }, 5);

// ================================================================== Zoltan on his horse on the far bank (clip 5's: his sword up), the bearer and the banner
const zPath = R.ridePath([[-9, ...W2(ZO[0] - ZF[0] * 5, ZO[1] - ZF[1] * 5)], [-3, ...W2(...ZO), { stop: true }], [99, ...W2(...ZO), { stop: true }]], { groundAt: (x, z) => standY(x - OX, z - OZ), horse, yaw0: YAW_Z });
let SKY = null; const SKY_BODY = { liftR: .05, shrugR: .06, spine: -.04, lean: -.03, headPitch: .1 };
const skyPose = q => { SKY ??= A.reach(zoltan, q, { side: 'R', toward: [.1, 1, .12], extend: 1, blade: null, via: 'side' }); return A.addPose({ ...q, ...SKY }, SKY_BODY); };
let zT = 0; const mountZ = R.createMount(horse, zoltan, q => { const { x, z, yaw, ...rest } = q; act(zoltan, { x, z, yaw }, zT, skyPose(rest)); });
function zoltanAct(s, t) {
  zT = t; mountZ.ride(zPath.at(s), { path: zPath, hands: 'left', extra: { armR: [.12, .24], elbowR: .3 } });
  turnBlade(zoltan, 'R', () => zoltan.handR.getWorldPosition(V()).sub(zoltan.foreR.getWorldPosition(V())), 1);
}
const BANNER = bannerGroup(CHU_BANNER.cloth, CHU_BANNER.trim); scene.add(BANNER);
// (round 02, F8: the banner's white patch dulled to the cloth's own light: its near-white materials, each its own copy)
console.info('clip06 banner dulled', (() => { let n = 0; BANNER.traverse(o => { if (!o.material) return; o.material = [].concat(o.material).map(m => { if (!m?.color) return m; const l = .3 * m.color.r + .59 * m.color.g + .11 * m.color.b; if (l < .72) return m; const c = m.clone(); c.color.multiplyScalar(.7); if (c.emissive) c.emissive.multiplyScalar(.5); n++; return c; }); if (o.material.length === 1) o.material = o.material[0]; }); return n; })());
const pb = G.perform(bearer), BFW = V(ZF[0], 0, ZF[1]), BRT = V(ZR[0], 0, ZR[1]);
const POLE_FIST = () => { const [x, , z] = at(BE[0], 0, BE[1]); return V(x, BANK + .98, z).addScaledVector(BRT, .3).addScaledVector(BFW, .24); };
G.hold(pb, 0, 'R', { world: POLE_FIST, elbow: 'down' });
const idleB = live(81, REST, .04);
function bearerAct(s, t) {
  const w = Mk(BE, YAW_Z, BANK), q = pb.pose(s, w, { ...idleB(s), y: BANK }); act(bearer, w, t, q);
  const p = handOf(bearer, 'R'); BANNER.position.set(p.x, p.y - .3, p.z); BANNER.rotation.set(0, YAW_Z + .03 * Math.sin(s * .2), 0);
  const c = BANNER.userData.cloth; if (c) c.rotation.y = .12 * Math.sin(s * 1.3) + .05 * Math.sin(s * 2.9);
}
const DRUM = DRUM_AT.map(([x, z], i) => { const d = DR.makeDrum({ name: `drum${i}`, radius: .42, height: .5, head: .84, shell: '#3e5a36', hoop: '#22301e', stud: '#b89a4a', seed: 3 + i }); d.position.set(...at(x, BANK, z)); d.rotation.y = 0; scene.add(d); return d; });
scene.updateMatrixWorld(true);
const PLAYERS = DRUMMER.map((f, i) => DR.drummer(f, { drum: DRUM[i], strikes: DRUMS[i].strikes, seed: 11 + 5 * i, lift: [1.08, 1, .96, 1.04][i], y: BANK }));
function drumsAct(s, t) { DRUMMER.forEach((f, i) => { const { r, q } = PLAYERS[i].pose(s); act(f, { ...r, phase: 0, stride: 0, y: BANK }, t, { ...q, y: BANK }); DR.drumAnswer(DRUM[i], DRUMS[i].strikes, s); }); }

// ================================================================== the hosts' copies (clip 5's: the battle's record from its last frame on; Chu's reserve and tail on the far bank)
const TPL = await buildTemplates();
console.info('clip06 boards dulled (hosts)', [...TPL.chuFoot, ...TPL.sorFoot].reduce((k, f) => k + dullBoard(f), 0));
const hosts = createHosts(scene, TPL, { chu: 700, sorrel: 99 });
const HEAVY = new Map(B.downs.filter(d => d.thrown && !d.rider).map(d => [d.id, d]));
const UNIT_IDS = RB.UNITS.map(u => u.id), LAST = { chu: 0, sor: 0 };
function battleCopies(s0) {
  const s = sOf(s0), out = { chu: [], sor: [] };
  for (const id of UNIT_IDS) for (const st0 of B.list(id, s)) {
    let st = st0; const h = HEAVY.get(st.id); if (h && s >= h.t) st = { ...st, x: h.from[0], z: h.from[1], lift: 0 };
    const e = { ...AB.copyPose(st, { i: st.idx, t: s }), key: st.id }; e.y = standY(e.x, e.z);
    const run = (st.speed ?? 0) > 2.2;
    if (st.dead > 0) e.expr = 'pain'; else if (st.side === 'chu') e.expr = run ? 'angry' : 'grim'; else e.expr = run ? 'shock' : 'grim';
    out[st.side].push(e);
  }
  return out;
}
const SHOT_HIDE = {}; let BUSY = false;
function hideNear(name, from, to, figXZ, { r = 1.5, lens = null, corridor = 1.1, near = 3.4 } = {}) {
  const set = new Set();
  for (let u = from; u <= to + 1e-6; u += 2 * F) {
    const figs = figXZ(u), c = lens ? local(lens(u).pos) : null, all = battleCopies(SEQ.clock(u));
    for (const e of all.chu.concat(all.sor)) {
      if (figs.some(p => (e.x - p[0]) ** 2 + (e.z - p[1]) ** 2 < r * r)) { set.add(e.key); continue; }
      if (c && (e.x - c.x) ** 2 + (e.z - c.z) ** 2 < near * near) { set.add(e.key); continue; }
      if (c) for (const p of figs) { const dx = p[0] - c.x, dz = p[1] - c.z, L2 = dx * dx + dz * dz, k = clamp(((e.x - c.x) * dx + (e.z - c.z) * dz) / (L2 || 1)), qx = c.x + dx * k - e.x, qz = c.z + dz * k - e.z; if (k < 1 && qx * qx + qz * qz < corridor * corridor) { set.add(e.key); break; } }
    }
  }
  console.info('clip06 left out', name, set.size); return set;
}
const ridersXZ = u => { const s = SEQ.clock(u); return [pS.sample(s), pM.sample(s)].map(p => loc(p.x, p.z)); };
let RIDE_SET = null;
function shotAt(t) { let n = SHOTS[0].name; for (const s of SHOTS) if (t >= s.at - 1e-6) n = s.name; return n; }
function hiddenAt(t) {
  const H = []; if (t >= S.away && RIDE_SET) H.push(RIDE_SET);
  const name = shotAt(t); if (LENS_HIDE[name] && (SHOT_HIDE[name] || !BUSY)) { if (!SHOT_HIDE[name]) { BUSY = true; try { SHOT_HIDE[name] = LENS_HIDE[name](); } finally { BUSY = false; } } H.push(SHOT_HIDE[name]); }
  return id => H.some(h => h.has(id));
}
function crowds(s, t) {
  const rw = rwOf(s), hid = hiddenAt(t), all = battleCopies(s);
  const chu = all.chu.filter(e => !hid(e.key)).concat(RB.chuTail(rw), RB.chuReserve(rw).map(e => ({ ...e, expr: 'grim' })));
  const sor = all.sor.filter(e => !hid(e.key));
  hosts.draw({ chuFoot: chu, sorFoot: sor }); LAST.chu = chu.length; LAST.sor = sor.length;
}
function pose(t) {
  const s = SEQ.clock(t);
  sorinAt(s, t); bookAt(s); ridersAt(s, t); archerAt(t); leadAt(s); pageAt(s); HUNT.at(s);
  trail.update(t >= TM.cut && t < S.hit2 ? SEQ.flight : null, s); dust.update(s);
  zoltanAct(s, t); bearerAct(s, t); drumsAct(s, t); crowds(s, t);
}

// ================================================================== faces (FACIAL_ACTING: Sorin calm at his book, pain on the hit, fear in the flight; Zoltan FACE S2's cocked brow, then the scowl)
const actors = { sorin, milo, zoltan, bearer, archer, ...Object.fromEntries(DRUMMER.map(f => [f.name, f])) };
const WRY = { lidU: .12, lidL: 0, browY: .35, browAsym: .6, browTilt: -4, smile: .3, smirk: .7, mouthW: 2.1, headRoll: .06, headPitch: .05 };   // (skillTests/facialActingFilm.js:102: FACE S2's own cocked brow)
const page = () => BOOK.visible ? BOOK.userData.page(-1, .3) : handOf(sorin, 'R');
const thigh = () => LEG.part.localToWorld(V(LEG.box.max[0] + .2, LEG.box.min[1] * .3, LEG_MID_Z));
const fleeing = () => { const p = pS.sample(SEQ.clock(S.brow)); return V(p.x, GY + 2, p.z); };
// (round 02, item 14: the take's last sentence is said low, and the lips read its quiet syllables as shut: the mouth is opened by the envelope lifted there)
const ZO_ENV = LINES[3].envelope ? LINES[3].envelope.map((e, i) => (i / 48 >= TAKE.zo3 - .15 ? Math.min(1, 1.45 * Math.pow(e, .6)) : e)) : undefined;
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { sorin: 'fear', milo: 'resolve', zoltan: 'fury', bearer: WD.GRIM, archer: WD.GRIM, ...Object.fromEntries(DRUMMER.map(f => [f.name, WD.GRIM])) },
  beats: [
    { who: 'sorin', t: E.UP, emotion: 'calm', amount: .7, look: page },                                                     // (clip 5's dismay settles as the book comes up: he reads)
    { who: 'sorin', t: E.PAGE - .1, emotion: 'speaking', amount: .6, look: page },
    { who: 'sorin', t: E.HIT, emotion: 'pain', amount: 1, snap: true, blink: false, look: null },
    { who: 'sorin', t: S.stagger + .6, emotion: 'pain', amount: .85, look: thigh },
    { who: 'sorin', t: E.ARRIVE + .3, emotion: 'surprise', amount: .6, look: () => headOf(milo) },
    { who: 'sorin', t: S.mount + .1, emotion: 'pain', amount: .75, look: () => hS.bits[0].getWorldPosition(V()) },
    { who: 'sorin', t: E.GO, emotion: 'fear', amount: .9, look: null },
    { who: 'sorin', t: E.DUCK, emotion: 'alarm', amount: 1, blink: false, look: null },
    { who: 'sorin', t: S.flee + .1, emotion: 'fear', amount: 1, look: page },
    { who: 'milo', t: S.milo, emotion: 'resolve', amount: .9, look: () => headOf(sorin), snap: true },
    { who: 'milo', t: E.GO, emotion: 'fear', amount: .6, look: null },
    { who: 'archer', t: TM.drawAt, emotion: 'resolve', amount: .85, look: () => AIM, blink: false },
    { who: 'zoltan', t: S.brow, emotion: WRY, amount: 1, look: fleeing, snap: true },
    { who: 'zoltan', t: E.ZO - .1, emotion: 'contempt', amount: .9, look: () => headOf(bearer) },
    // (round 02, item 14: the scowl opens on the contempt the brow ended on, never back to the wry brow; he looks out after them, then the brows drop)
    { who: 'zoltan', t: S.scowl, emotion: 'contempt', amount: .9, look: fleeing },
    { who: 'zoltan', t: E.SCOWL - .12, emotion: 'contempt', amount: .9, look: () => headOf(zoltan).addScaledVector(V(ZF[0], 0, ZF[1]), 8), blink: false },
    { who: 'zoltan', t: E.SCOWL, emotion: 'fury', amount: .6, blink: false },
  ],
  lines: [{ ...LINES[0], emotion: 'speaking', amount: .6, after: 'calm' }, { ...LINES[1], emotion: 'calm', amount: .6, after: 'pain' }, { ...LINES[2], emotion: 'fear', amount: 1, after: 'fear' },
    { ...LINES[3], ...(ZO_ENV ? { envelope: ZO_ENV } : {}), emotion: 'contempt', amount: .9, to: 'bearer', after: 'fury' }] });
const NAMES = Object.keys(actors);
function applyFaces(t) {
  const on = NAMES.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true);
  face.apply(t, on, { headShare: .22 });
  for (const n of on) if (actors[n].head) K.holdHead(actors[n].head);
  face.apply(t, on, { headShare: .22, eyesOnly: true });
}
const directors = { redwater: t => { pose(t); applyFaces(t); } };

// ================================================================== the lenses (each shot its test's: the archery kit's, arrowCam, the riding test's, CROWD S1, FACE S2 / CAM S14)
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const lerpCam = (a, b, k) => ({ pos: a.pos.clone().lerp(b.pos, k), look: a.look.clone().lerp(b.look, k), fov: lerp(a.fov, b.fov, k), roll: lerp(a.roll ?? 0, b.roll ?? 0, k) });
const faceAt = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .14, 0)); };
const sTravel = (o) => travelCam(t => pS.sample(SEQ.clock(t)), { ground: GY, ...o });
// Sorin's lenses on the top are set by hand: frameFor read him at twice his size here (its `size` 1.05 and .95 came out head-to-waist, the
// thigh and the arrow in it out of the picture). `toward` a flat direction from his feet; the lens `deg` round from it, on the side that puts
// what lies `toward` (the archer) on the picture's left, so the arrow comes in from screen left in every shot of him.
const SOF = P(SO[0], TOP, SO[1]), FRONT_S = V(-Math.sin(YAW_S), 0, -Math.cos(YAW_S)), TO_ARCHER = V(AWX - SOW.x, 0, AWZ - SOW.z).normalize();
const turnY = (d, deg) => { const a = deg * PI / 180, c = Math.cos(a), s = Math.sin(a); return V(d.x * c - d.z * s, 0, d.x * s + d.z * c); };
function besideLens(toward, deg, dist, up, lookUp, fov, archerLeft = true) {
  let dir = turnY(toward, deg);
  for (const sg of [1, -1]) { const c = turnY(toward, sg * deg), v = c.clone().negate(), r = V(-v.z, 0, v.x); if ((TO_ARCHER.dot(r) < 0) === archerLeft) { dir = c; break; } }
  return { pos: SOF.clone().addScaledVector(dir, dist).add(V(0, up, 0)), look: SOF.clone().add(V(0, lookUp, 0)), fov };
}
// `slow`: the kit's slowed wide on the archer, only he sharp (the reserve behind him soft) until the kit's own rack to the arrow
const RACK0 = TM.cut + (TM.slowEnd - TM.cut) * 2 / 3, fewSlow = few(t => SEQ.cams.loose(t), [archer], { behind: 4 });
// `fly` (round 02, item 1): the arrow followed over the river (arrowCam's side lens, CAMERA_SHOTS "Known limits": a far target), then round behind it as it
// comes to the knoll, the lens landing on Sorin before the cut to the hit
const flAt = t => SEQ.flight.at(SEQ.clock(t));
const FLY_TURN = [S.hit2 - 1.7, S.hit2 - .5], FLY_B0 = S.hit2 - .4, FLY_R0 = (SEQ.clock(FLY_B0 + .02) - SEQ.clock(FLY_B0 - .02)) / .04;   // (the look over to Sorin; from FLY_B0 the lens slows to a stop at the cut)
const flyS = t => { if (t < FLY_B0) return SEQ.clock(t); const tau = Math.min(t, S.hit2) - FLY_B0, D = S.hit2 - FLY_B0; return SEQ.clock(FLY_B0) + FLY_R0 * (tau - tau * tau / (2 * D)); };
console.info('clip06 fly', JSON.stringify([S.fly, 8, 9, 9.5, S.hit2 - .02].map(t => [t, +flAt(t).pos.distanceTo(AIM).toFixed(1), +flAt(t).pos.y.toFixed(1)])));

// the milo stop's marks: the led horse's stop, Milo's, their middle; the track's way and its near (inner) side there
const HS_STOP = V(onRing(PHI_S)[0], RING, onRing(PHI_S)[1]), HD = V(Math.sin(PHI_S), 0, -Math.cos(PHI_S)), HN = V(HD.z, 0, -HD.x);
const HM_STOP = HS_STOP.clone().addScaledVector(HD, MILO_AHEAD).addScaledVector(HN, -MILO_OUT), STOP_MID = HS_STOP.clone().lerp(HM_STOP, .5);
// `go`: a still wide from outside the knoll's south-west, the two coming off the ring and down the slope across it at the gallop (round 02, item 4: a cut, no swing)
const GO_LENS = (() => {
  const pts = [GO + .2, GO + 2.2].flatMap(s => [pS.sample(s), pM.sample(s)]).map(p => V(p.x, hillW(p.x, p.z), p.z));
  const a = pts[0].clone().lerp(pts[1], .5), b = pts[2].clone().lerp(pts[3], .5), mid = a.clone().lerp(b, .5), u = b.clone().sub(a).setY(0).normalize();
  let side = V(-u.z, 0, u.x); if (side.dot(V(mid.x - KC[0], 0, mid.z - KC[1])) < 0) side.negate();
  const pos = b.clone().addScaledVector(side, 8).addScaledVector(u, 3); pos.y = hillW(pos.x, pos.z) + 1.5;
  const look = a.clone().lerp(b, .6); look.y = Math.max(a.y, b.y) + 1.4; const fov = 42;
  return { pos, look, fov };
})();
// `field` (round 02, F8): CROWD S1's pass along Chu's standing front rank, then out and up over the field it holds (the fallen, the river, the far bank)
const FIELD_CAM = (() => {
  const s = sOf(SEQ.clock(S.field + 1)), men = []; for (const u of RB.UNITS) for (const st of B.list(u.id, s)) if (st.side === 'chu' && !(st.dead > 0)) men.push(st);
  const zf = Math.min(...men.map(m => m.z)), front = men.filter(m => m.z < zf + 2.5).sort((a, b) => a.x - b.x), xm = front[front.length >> 1]?.x ?? 0;   // (the front: the few out ahead and the rank 1.5 m behind them; the lens passes 1.25 m before the foremost)
  const cx = men.reduce((k, m) => k + m.x, 0) / men.length, cz = men.reduce((k, m) => k + m.z, 0) / men.length, z0 = zf + .3;
  const w = (x, z) => W2(x, z), W3 = (x, h, z) => { const [a, b] = W2(x, z); return [a, h, b]; };
  console.info('clip06 field', JSON.stringify({ men: men.length, front: front.length, z0: +z0.toFixed(1), xm: +xm.toFixed(1), centre: [+cx.toFixed(1), +cz.toFixed(1)] }));
  return Camera.passAndRise({ at: S.field, rank: [w(xm - 6, z0), w(xm + 4, z0)], out: [0, -1], ground: GY, centre: w(cx, cz + 10), len: S.scowl - S.field,
    wide: [W3(xm + 9, 5, z0 - 10), W3(xm + 7, 9, z0 - 17), W3(xm + 3, 13, z0 - 25)] });
})();
const CAMS = {
  // Sorin at his book from his front, head to belt, a little above him: the book whole above the subtitles, the rout running past behind him (round 02, F6)
  read: few((t, k) => { const d = turnY(FRONT_S, 16); return { pos: SOF.clone().addScaledVector(d, 3.8 - .25 * k).add(V(0, 2.0, 0)), look: SOF.clone().add(V(0, 1.2, 0)), fov: 40 }; }, [sorin], { behind: 8 }),
  draw: SEQ.cams.draw,
  slow: (t, k) => { const a = SEQ.cams.loose(t), b = fewSlow(t, k), r = smooth(RACK0, RACK0 + 12 * F, t); return { ...a, lens: { fstop: lerp(b.lens?.fstop ?? a.lens.fstop, a.lens.fstop, r), focus: a.lens.focus } }; },
  fly: (t, k) => {
    const f = flAt(t), g = SEQ.flight.at(flyS(t)), dh = g.dir.clone().setY(0).normalize(), rt = V(-dh.z, 0, dh.x), u = smooth(FLY_TURN[0], FLY_TURN[1], t);
    const pos = g.pos.clone().addScaledVector(dh, -lerp(1.5, 3.2, u)).addScaledVector(rt, lerp(1.0, .45, u)).add(V(0, .45, 0));
    const look = f.pos.clone().addScaledVector(f.dir, 4).add(V(0, -.1, 0)).lerp(AIM.clone().add(V(0, .6, 0)), u);
    const dA = pos.distanceTo(f.pos), dS = pos.distanceTo(AIM);
    return { pos, look, fov: lerp(44, 26, u), roll: 0, lens: { fstop: lerp(4, 9, u), focus: lerp(dA, dS, smooth(FLY_B0 - .2, S.hit2, t)) } };
  },
  // the kit's arrival, framed by hand: from the archer's side of him, hat to feet, the thigh the arrow goes into at mid-height, over "OW!" (round 02, F7)
  hit2: impactCam((t, k) => besideLens(TO_ARCHER, 40, 4.6 - .3 * smooth(E.HIT, S.stagger, t), 1.1, 1.05, 38), [SEQ.impact]),
  // the struck man whole, more side-on, his hat in the picture: the arrow standing out of his thigh, the book still on his palm
  stagger: (t, k) => besideLens(TO_ARCHER, 78, 4.6, 1.4, 1.2, 40),
  // HORSE S5 (the test's `stop`): from ahead of the stop and outside the ring, at the ring's height: the two come round it at the lens and slide to a stop, side by side
  milo: (t, k) => { const pos = STOP_MID.clone().addScaledVector(HD, 9.5).addScaledVector(HN, 1.8).add(V(0, 1.5, 0)), m = pM.sample(SEQ.clock(t)), mp = V(m.x, RING + 1.6, m.z);
    return { pos, look: mp.lerp(STOP_MID.clone().add(V(0, 1.9, 0)), .6), fov: 40 }; },
  // the test's `onSeat`: behind the led horse on its near side, the limp to the top's edge, the hands on the saddle, the leg over and the seat, a slow push
  mount: (t, k) => { const c = V(spot[0], TOP, spot[1]); return { pos: c.clone().addScaledVector(HD, -(4.8 - .4 * k)).addScaledVector(HN, 2.1).setY(TOP + 1.4), look: HS_STOP.clone().addScaledVector(HN, .3).addScaledVector(HD, -.2).setY(TOP + 1.6), fov: 52 }; },
  go: (t, k) => { const s = SEQ.clock(t), p = pS.sample(s), q = pM.sample(s), m = V((p.x + q.x) / 2, 0, (p.z + q.z) / 2); m.y = hillW(m.x, m.z) + 1.4;   // (the look follows the riders half way)
    return { pos: GO_LENS.pos.clone(), look: GO_LENS.look.clone().lerp(m, .5), fov: GO_LENS.fov }; },
  // HORSE S6 `duck`: beside the two at the gallop, on their left (south), closer (round 02, F10): the arrow comes over the lens and him and into the turf beyond
  away: sTravel({ from: S.away, side: -1, dist: 6.4, height: 2.1, lookUp: 2.5, fov: 40, ahead: 1.2, gain: 0, aim: 0 }),
  // HORSE S6 `stuck` (round 02, F9): beside the arrow and a little behind it, the shaft whole in the picture's middle and sharp, the two going away soft beyond
  stuck: (() => { const tip = HUNT.tip, d = HUNT.dir, mid = tip.clone().addScaledVector(d, -HUNT.len * .45), r = pS.sample(sc(S.stuck + .75)), u = V(r.x - mid.x, 0, r.z - mid.z).normalize(), side = V(-u.z, 0, u.x);
    return (t, k) => { const pos = mid.clone().addScaledVector(side, 1.4).addScaledVector(u, -(2.2 - .2 * k)).add(V(0, .5, 0)), look = mid.clone().addScaledVector(u, 2.5).add(V(0, .15, 0));
      return { pos, look, fov: 36, lens: { fstop: 4, focus: pos.distanceTo(mid) } }; }; })(),
  // beside him at the gallop on his RIGHT (round 02, items 10 and F11): the book on his right palm turned to the lens, the arrow in his right thigh, a slow push
  flee: (() => { const a = sTravel({ from: S.flee, side: 1, dist: 4.9, height: 3.2, lookUp: 3.0, fov: 40, ahead: 1.2, gain: 0, aim: 1 }), b = sTravel({ from: S.flee, side: 1, dist: 4.3, height: 3.15, lookUp: 3.0, fov: 40, ahead: 1.0, gain: 0, aim: 1 });
    return (t, k) => lerpCam(a(t), b(t), smooth(0, 1, k)); })(),
  // FACE S2: Zoltan from just right of his front, a little under his eyes, close: his board below the picture, the cocked brow read (round 02, F14)
  brow: (t, k) => { const h = faceAt(zoltan), fw = V(ZF[0], 0, ZF[1]), rt = V(ZR[0], 0, ZR[1]); return { pos: h.clone().addScaledVector(fw, 3.4).addScaledVector(rt, .35).add(V(0, .3, 0)), look: h.clone().add(V(0, .1, 0)), fov: 27 }; },
  field: (t, k) => FIELD_CAM(t),
  // CAM S14 (the face test's act II lens): from below on his right, tilted 12 degrees, pushing in 0.8 m: his crest in the picture, his board behind him (item 14, F18)
  scowl: (t, k) => { const h = faceAt(zoltan), fw = V(ZF[0], 0, ZF[1]), rt = V(ZR[0], 0, ZR[1]); return { pos: h.clone().addScaledVector(fw, 3.4 - .8 * k).addScaledVector(rt, .5 + .1 * k).add(V(0, -.3, 0)), look: h.clone().add(V(0, .18, 0)), fov: 28, roll: .21 }; },
};
const LENS_HIDE = {
  go: () => hideNear('go', S.go, S.away, ridersXZ, { r: 2.6, lens: CAMS.go }),
  away: () => hideNear('away', S.away, S.stuck, ridersXZ, { r: 2.6, lens: CAMS.away }),
  stuck: () => hideNear('stuck', S.stuck, S.flee, ridersXZ, { r: 2.6, lens: CAMS.stuck }),
  flee: () => hideNear('flee', S.flee, S.brow, ridersXZ, { r: 2.6, lens: CAMS.flee }),
};
let SHOT_NOW = null;
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const NEAR = .1; if (stage.camera.near !== NEAR) { stage.camera.near = NEAR; stage.camera.updateProjectionMatrix(); } SHOT_NOW = shot.name; return CAMS[shot.name](t, k); } }));
const SUBJ = { read: [sorin], draw: [archer], slow: [archer], fly: [sorin], hit2: [sorin], stagger: [sorin], milo: [milo], mount: [sorin], go: [sorin], away: [sorin], stuck: HUNT.tip.clone(), flee: [sorin], brow: [zoltan], field: P(-4, GY + 1, -75), scowl: [zoltan] };
const CLOSE = ['hit2', 'brow', 'scowl'];
const SIZE = { mount: 'medium', go: 'wide' };   // (item 15: the shot's size pinned: the blur does not jump in the shot)
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'overcast', subject: SUBJ[sh.name], close: CLOSE.includes(sh.name), ...(SIZE[sh.name] ? { size: SIZE[sh.name] } : {}) } })));

// every copy's leaving-out decided before the first frame
BUSY = true; try { RIDE_SET = hideNear('ride', S.mount, END, ridersXZ, { r: 2.4 }); for (const n of Object.keys(LENS_HIDE)) SHOT_HIDE[n] = LENS_HIDE[n](); } finally { BUSY = false; }
for (const f of cast) f.visible = true;
compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 606, ...MIX, ...opts });
await director.mount({ shots: litShots, light: () => field.light(), directors, soundtrack, wavBase64, overlay: () => {}, reset() { trail.update(null); } });
console.info('clip06 times', JSON.stringify({ seated: +(onS.seated + LAG).toFixed(2), on: +(ON_S + LAG).toFixed(2), spot, limpFrom: +LIMP_S.toFixed(2), pushEnd: PUSH_END.map(v => +v.toFixed(2)), land: +(HUNT.land + LAG).toFixed(2), go: GO_LENS.pos.toArray().map(v => +v.toFixed(1)) }));
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { pose, applyFaces, handOf, headOf, counts: () => ({ ...LAST }), stage, field, sorin, milo, zoltan, horse, hS, hM, archer, bearer, DRUMMER, BOOK, BANNER, SEQ, HUNT, pS, pM, onS, B, RB, T, LAG, CAMS } });
