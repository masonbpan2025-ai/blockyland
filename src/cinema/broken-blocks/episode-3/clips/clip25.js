import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import { pushIn, rackFocus, truck } from '../../../cineShots.js';
import { s3Lens } from './skillLens.js';
import { faceScript, eyePoint } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { texBox } from '../../../claudeStage.js';
import { CUP_PARTS } from '../../../skillTests/armActingMoves.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets } from './clip22/sets.js';
import { sprawl } from './clip26/hall.js';
import { BEAM } from './clip11/sets.js';
import { flashPockets, buildBeam } from '../pockets.js';
import { placeAt3 } from '../sets.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip25/timeline.js';
import { MIX, makeSound } from './clip25/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 25 (row 21 of PLAN.md, IV.2: the shadows at the feast), builder A, 2026-12-17, the speed process, at Suncrown Bluff in the blue night (clip22/sets.js, imported unchanged; the plan is in clip25/timeline.js and ANNOTATED_STORY.md).
// Haldor sits at the high table (clip 26's sprawl on a chair); the three step in behind his chair (BODY S1), Yorick sets the silver tray (I-10, the cooked chicken) on the table, Slythe holds out the cup (ARM G7: G.give), Haldor drains it (G.drink),
// wipes his mouth (G.wipe) and sets it down (the drink's down), Kaelen bows, hands together (G.pray, a low bow); flashes: the red bow raised (clip 23's hero, pocket `altarDay`) and Haldor under the beam (clip 11's `under`, pocket `houses`).
// No arm moves but the ones the story names. This is a draft: the lenses and the timings are the first.
const sets = await makeSets();
const { stage, scene, ST, OXs, OZs } = sets;
const { PI, sin, cos, min, max, atan2, sqrt } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const FZ = 4.5;                                           // the feast stands south of the altar: its own z (the chair at 3.9) is the bluff's z - 4.5
const FW = (x, z) => ({ x: x + OXs, z: z + FZ + OZs });
const FPt = (x, y, z) => V(...ST(x, PY + y, z + FZ));      // (y: metres above the plaza floor)
const NORTH = 0, SOUTH = PI, WEST = PI / 2, EAST = -PI / 2;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const PY = sets.PLAZA_Y, ALT = PY + 2;
const gA = (wx, wz) => { const g = stage.groundAt?.(wx, wz); return typeof g === 'number' && isFinite(g) ? g : 4; };
const TABLE_Y = PY + .95, SEAT_Y = PY + .69;

// ================================================================== the cast
const mk = (id, name) => K.makeFigure(id, { name });
const all = ps => Promise.all(ps);
const [haldor, galen, yorick, slythe, kaelen, lucian, corin, aaron, duke, sorin] = await all([['haldor', 'haldor'], ['galenOld', 'galen'], ['yorick', 'yorick'], ['slythe', 'slythe'], ['kaelen', 'kaelen'], ['lucian', 'lucian'], ['corin', 'corin'], ['aaron', 'aaron'], ['westmarchDuke', 'duke'], ['sorin', 'sorin']].map(([id, n]) => mk(id, n)));
const GUESTS = [lucian, corin, aaron, duke, sorin];
for (const f of [haldor, galen, yorick, slythe, kaelen, ...GUESTS]) for (const k of ['sword', 'weapon', 'bow', 'shield', 'axe', 'spear', 'arrow', 'quiver', 'stick', 'crop', 'staff']) if (f.props?.[k]) f.props[k].visible = false;
const cast = [haldor, galen, yorick, slythe, kaelen, ...GUESTS];
const byName = Object.fromEntries(cast.map(f => [f.name, f]));
const story = { id: 'broken-blocks-3-clip25', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Shadows at the Feast', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.galenF + 1.5, duration: END, fps: FPS, lines: LINES,
  labels: [{ from: S.line + 1.6, to: S.line + 3.9, text: 'Yorick, the royal cook  ·  易牙' }, { from: S.line + 2.0, to: S.line + 3.9, text: 'Slythe, the palace eunuch  ·  竖刁' }, { from: S.line + 2.4, to: S.line + 3.9, text: 'Kaelen, a noble exile  ·  开方' }] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const lvl = p => ({ ...p, headRoll: 0, tilt: 0, headYaw: 0 });
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base: lvl(base), energy, kinds: ['adjust', 'glance'] }); return t => i(t); };
const idle = Object.fromEntries(cast.map((f, i) => [f.name, live(320 + i)]));
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const PF = Object.fromEntries(cast.map(f => [f.name, G.perform(f)]));
const CARRY = [.02, -.5, .5];
function figAt(fig, mark, Pf, base, t) { const y = mark.y ?? PY, r = A.resolve(fig, { x: mark.x, z: mark.z, yaw: mark.yaw, y }, base), q = Pf ? Pf.pose(t, r, r.q) : r.q; fig.visible = true; act(fig, { x: r.x, z: r.z, yaw: r.yaw, y }, t, { ...q, y }); return { r, q, y }; }
const walker = (fig, rt, Pf, base, t, y = PY) => {
  const g = rt(t), moving = (g.stride ?? 0) > .01; fig.visible = true;
  if (moving) { const q = A.runStyle(g, {}); act(fig, { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase ?? 0, stride: g.stride ?? 0, y }, t, { ...base, ...q, y }); return { g, moving }; }
  figAt(fig, { x: g.x, z: g.z, yaw: g.yaw, y }, Pf, base, t); return { g, moving };
};

// ================================================================== the feast: the high table, the chair, the lamps (hand-made boxes)
const cloth = c => new T.MeshLambertMaterial({ color: c, side: T.DoubleSide });
const box = (g, sz, p, c) => { const m = new T.Mesh(new T.BoxGeometry(...sz), c instanceof T.Material ? c : cloth(c)); m.position.set(...p); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
const feast = new T.Group(); scene.add(feast);
{ const t0 = FPt(0, 0, 5.2); const tb = (sz, p, c) => box(feast, sz, [p[0] + t0.x, p[1], p[2] + t0.z], c);
  tb([4.4, .08, 1.3], [0, TABLE_Y - .04, 0], 0x6b4a2a); tb([4.5, .02, 1.4], [0, TABLE_Y + .0, 0], 0x7a1f2a); for (const sx of [-1, 1]) for (const sz of [-1, 1]) tb([.12, TABLE_Y - .08, .12], [sx * 2.0, (TABLE_Y - .08) / 2 + PY * 0 + 0, sz * .55], 0x4a3220);
  const c0 = FPt(0, 0, 3.9); const cb = (sz, p, c) => box(feast, sz, [p[0] + c0.x, p[1], p[2] + c0.z], c);
  cb([.62, .08, .56], [0, SEAT_Y - .04, -.28], 0x5a2a20); cb([.62, .9, .08], [0, SEAT_Y + .45, -.6], 0x5a2a20); cb([.08, .3, .5], [-.3, SEAT_Y + .2, -.3], 0x4a2218); cb([.08, .3, .5], [.3, SEAT_Y + .2, -.3], 0x4a2218); cb([.08, SEAT_Y - .08, .08], [-.26, (SEAT_Y - .08) / 2, -.54], 0x4a2218); cb([.08, SEAT_Y - .08, .08], [.26, (SEAT_Y - .08) / 2, -.54], 0x4a2218); }
const LAMPS = [], lampAt = (x, z, y = TABLE_Y + .22) => { const p = FPt(x, 0, z); p.y = y; const m = box(feast, [.11, .18, .11], [p.x, p.y, p.z], new T.MeshBasicMaterial({ color: 0xffc070 })); LAMPS.push({ at: p.clone(), kind: 'fire', color: '#ffb060', intensity: 12, distance: 7 }); return m; };
lampAt(-2.0, 4.8); lampAt(2.0, 4.8); lampAt(-1.0, 5.6); lampAt(1.0, 5.6);
const lightSources = [...sets.lightSources, ...LAMPS];
const LIGHT_EVE = { ...K.LIGHT_I, sun: [.3, -.12, .25], sunColor: 0x7f95e0, sunI: .8, hemiSky: 0x39466e, hemiGround: 0x2a2630, hemiI: .45, exposure: 1.5, top: 0x0a1030, fog: 0x0e1224, glow: 0x161c38, hills: 0x121628 };
let lit = false; const eveLight = () => { if (lit) return; lit = true; K.applyLight(stage, LIGHT_EVE, 'e3Suncrown'); }; const forgetEve = () => { lit = false; };

// ================================================================== where each stands (the feast's own coordinates: x east, z south of the altar's plaza + 4.5)
const SPOT = { slythe: [-2.7, 2.4], kaelen: [-1.8, 2.4], yorick: [-.9, 2.4] }, DT = { slythe: .55, kaelen: 0, yorick: .25 }, TRAYSPOT = [1.25, 4.2], CUPSPOT = [-.85, 4.15];      // (BODY S1's spacing for the line, a metre apart, nobody in step)
const stillAt = (f, x, z, yaw, y = PY) => { const w = FW(x, z); return route([[0, w.x, w.z, { yaw }], [END + 30, w.x, w.z, { yaw }]], { leg: f }); };
const seat = FW(0, 3.9), SEATM = { x: seat.x, z: seat.z, yaw: SOUTH, y: PY }, SPR = sprawl(haldor, { lean: .02, spine: .0, headPitch: .06, headRoll: 0 });
const lineWalk = (f, name, extra = []) => { const [x, z] = SPOT[name], d = DT[name], a = FW(x - 4.6, z), b = FW(x, z), last = extra.length ? extra[extra.length - 1] : [0, b.x, b.z, { yaw: SOUTH }];
  return route([[0, a.x, a.z, { yaw: EAST }], [E.STEP + d, a.x, a.z, { yaw: EAST }], [E.STEP + 3.4 + d, b.x, b.z, { yaw: SOUTH }], ...extra, [END + 30, last[1], last[2], { yaw: SOUTH }]], { leg: f }); };
const tS = FW(...TRAYSPOT), cS = FW(...CUPSPOT);
const ROUTE = {
  yorick: lineWalk(yorick, 'yorick', [[E.TRAY, FW(...SPOT.yorick).x, FW(...SPOT.yorick).z, { yaw: SOUTH }], [E.TRAY + 1.7, tS.x, tS.z, { yaw: SOUTH }]]),
  slythe: lineWalk(slythe, 'slythe', [[E.CUP - 2.6, FW(...SPOT.slythe).x, FW(...SPOT.slythe).z, { yaw: SOUTH }], [E.CUP - .7, cS.x, cS.z, { yaw: SOUTH }], [E.CUP + 2.6, cS.x, cS.z, { yaw: SOUTH }], [E.CUP + 4.4, FW(...SPOT.slythe).x, FW(...SPOT.slythe).z, { yaw: SOUTH }]]),
  kaelen: lineWalk(kaelen, 'kaelen'),
  galen: stillAt(galen, 3.1, 4.9, WEST),
};
const GUEST_AT = { lucian: [-3.7, 5.7, EAST], corin: [-3.9, 4.1, EAST], aaron: [4.9, 5.7, WEST], duke: [5.1, 4.1, WEST], sorin: [-5.7, 4.9, EAST] };
for (const f of GUESTS) { const [x, z, yaw] = GUEST_AT[f.name]; ROUTE[f.name] = stillAt(f, x, z, yaw); }

// ---- the tray (I-10, with the cooked chicken), carried in by Yorick, set on the table in front of Haldor
const TRAY = sets.tray; TRAY.group.visible = false;
{ const planes = []; TRAY.group.traverse(o => { if (o.isMesh && o.geometry?.type === 'PlaneGeometry' && o.material?.color && !/^tray-/.test(o.name)) planes.push(o); });
  const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/', tex = await new T.TextureLoader().loadAsync(`${base}assets/items/cooked_chicken.png`); tex.colorSpace = T.SRGBColorSpace; tex.magFilter = T.NearestFilter;
  if (planes[0]) { planes[0].material = planes[0].material.clone(); planes[0].material.map = tex; planes[0].material.color.setHex(0xffffff); planes[0].material.needsUpdate = true; planes[0].scale.setScalar(1.6); }
  for (const p of planes.slice(1)) if (p.material?.color?.getHex?.() !== 0xd05a4a) p.visible = false; }       // (the cooked chicken on the tray; the red bow card stays for the flash)
const T_REL = E.TRAY + 2.5, TABLEPOS = FPt(.45, 0, 5.2);
const trayDrop = (f, y) => { f.updateMatrixWorld(true); const l = f.armL.getWorldPosition(V(0, 0, 0)), r = f.armR.getWorldPosition(V(0, 0, 0)); return (l.y + r.y) / 2 - y - TRAY.grips[0].y; };
let trayFinal = null;
function poseYorick(t) {
  const base = A.addPose(idle.yorick(t), { lean: .04 }), rel = !!trayFinal && t > T_REL + .001;
  const g = ROUTE.yorick(t), moving = (g.stride ?? 0) > .01, k = rel ? 1 : sm(E.TRAY + 1.6, T_REL, t);
  const w = { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase ?? 0, stride: g.stride ?? 0, y: PY }, q0 = moving ? { ...base, ...noArms(A.runStyle(g, {})) } : base;
  yorick.visible = true; act(yorick, w, t, { ...noArms(q0), y: PY }); yorick.updateMatrixWorld(true);
  const drop = lerp(.385, trayDrop(yorick, TABLE_Y + .02), k), fwd = .55, h = K.trayBefore(yorick, TRAY, { drop, fwd }); TRAY.update(t);
  let ik = h.ik;
  if (rel) {                                                       // (G7: both hands stay on the tray while it rests, then they leave it, down to his sides)
    TRAY.group.position.copy(trayFinal.p); TRAY.group.rotation.set(0, trayFinal.ry, 0); TRAY.group.updateMatrixWorld(true);
    const grip = TRAY.hands(h.right), leave = sm(T_REL + .3, T_REL + 1.0, t);
    if (leave > 0) { const hang = f => { const v = f.getWorldPosition(V(0, 0, 0)); v.y -= .62; return v; }; ik = { ...h.ik, ikL: grip.ikL.clone().lerp(hang(yorick.armL), leave), ikR: grip.ikR.clone().lerp(hang(yorick.armR), leave) }; } else ik = { ...h.ik, ...grip };
  }
  act(yorick, w, t, { ...noArms(q0), ...ik, y: PY });
  if (!trayFinal && t >= T_REL - .001 && t <= T_REL + .001) { trayFinal = { p: TRAY.group.position.clone(), ry: TRAY.group.rotation.y }; }
}
const noArms = p => { const q = { ...p }; for (const k of ['armL', 'elbowL', 'wristL', 'armR', 'elbowR', 'wristR']) delete q[k]; return q; };
poseYorick(T_REL);                                    // (once, to find where the tray lands)
function yorickAt(t) {
  if (t < T_REL + 1.1 || !trayFinal) { poseYorick(t); TRAY.group.visible = true; return; }
  walker(yorick, ROUTE.yorick, null, A.addPose(idle.yorick(t), { lean: .03 }), t);
  TRAY.group.visible = true; TRAY.group.position.copy(trayFinal.p); TRAY.group.rotation.set(0, trayFinal.ry, 0); TRAY.group.updateMatrixWorld(true);
}

// ---- the cup (the arm-acting test's, G7 give, G8 drink, G9 wipe, G10 set down)
const cup = new T.Group(); cup.name = 'cup';
{ const clay = new T.MeshStandardMaterial({ color: 0xe8c860, metalness: .6, roughness: .3 }), drink = new T.MeshStandardMaterial({ color: 0x7a1f2a, roughness: .4 });
  for (const [size, pos, kind] of CUP_PARTS) { const m = new T.Mesh(new T.BoxGeometry(...size), kind === 'drink' ? drink : clay); m.position.set(...pos); m.castShadow = true; cup.add(m); } }
cup.visible = false; scene.add(cup);
const CUPT = FPt(-.35, 0, 4.85); CUPT.y = TABLE_Y + .12;
G.hold(PF.slythe, 0, 'R', { arm: CARRY });
const giveM = PF.slythe.add(E.CUP, G.give(slythe, { side: 'R', to: CUPT.clone().add(V(0, .08, 0)), wait: 34, lean: .04, turn: .05, look: () => headOf(haldor), lookAmt: .6, from: { arm: CARRY } }));
PF.kaelen.add(E.BOW, G.pray(kaelen, { hold: 66, bow: .55 }));
const drink = G.drink(haldor, { side: 'R', cup: CUPT, rim: [.195, .08, .08], pause: 20 });
const drinkM = PF.haldor.add(giveM.taken - 5 / FPS, drink);
const wipeM = PF.haldor.add(drinkM.lowered + 2 / FPS, G.wipe(haldor, { side: 'L' }));
const cupTable = { position: CUPT, quaternion: new T.Quaternion().setFromEuler(new T.Euler(0, SOUTH, 0)) };
G.hold(PF.slythe, giveM.end + .05, 'R', { arm: CARRY });
console.log('clip25 marks', JSON.stringify({ taken: +giveM.taken.toFixed(2), giveEnd: +giveM.end.toFixed(2), grab: +drinkM.grab.toFixed(2), mouth: +drinkM.mouth.toFixed(2), down: +drinkM.down.toFixed(2), lowered: +drinkM.lowered.toFixed(2), drEnd: +drinkM.end.toFixed(2), wipeOn: +wipeM.on.toFixed(2), wipeEnd: +wipeM.end.toFixed(2) }));

// ================================================================== the flashes (the pocket kit): the red bow raised (clip 23's hero), Haldor under the beam (clip 11's `under`)
const FP = flashPockets({ stage, shots: SHOTS, byShot: { flashB: 'altarDay', flashT: 'houses' } });
const ALTM = (x, z) => { const w = { x: x + OXs, z: z + OZs }; return { x: w.x, z: w.z, yaw: SOUTH, y: ALT }; };
const PFH2 = G.perform(haldor), HOLDB = 40;                              // (the flash's own performer: BODY S7's salute, clip 23's: the arm straight up, the red bow in the fist)
const bowCard = (() => { let c = null; TRAY.group.traverse(o => { if (o.isMesh && o.geometry?.type === 'PlaneGeometry' && o.material?.color?.getHex?.() === 0xd05a4a) c = o; }); return c; })();
let bowHome = null; if (bowCard) { bowHome = { parent: bowCard.parent, pos: bowCard.position.clone(), rot: bowCard.rotation.clone(), scale: bowCard.scale.clone() }; bowCard.material = bowCard.material.clone(); bowCard.material.color.setHex(0xff4634); if (bowCard.material.emissive) { bowCard.material.emissive.setHex(0xc81e10); bowCard.material.emissiveIntensity = .85; } }
let upAt = null;
function flashB(t) {
  if (!upAt) { figAt(haldor, ALTM(0, .2), null, idle.haldor(0), 0); haldor.updateMatrixWorld(true); const sh = haldor.armR.getWorldPosition(V(0, 0, 0)); upAt = V(sh.x + .06, sh.y + 1.2, sh.z + .12);
    PFH2.add(S.flashB - 14 / FPS, { R: [{ f: 0, arm: CARRY }, { f: 14, world: upAt, ease: 'inout', hand: { palm: 'fwd' } }, { f: HOLDB, world: upAt, hand: { palm: 'fwd' } }], body: [{ f: -6, v: {} }, { f: 8, v: { lean: -.07, spine: -.05, headPitch: -.22, twist: -.05 }, ease: 'inout' }, { f: HOLDB, v: { lean: -.07, spine: -.05, headPitch: -.22, twist: -.05 } }], marks: {}, frames: HOLDB }); }
  figAt(haldor, ALTM(0, .2), PFH2, idle.haldor(t), t);
  figAt(galen, ALTM(-1.5, .3), null, idle.galen(t), t);
  if (bowCard) { haldor.handR.add(bowCard); bowCard.visible = true; bowCard.rotation.set(0, PI / 2, -.5); bowCard.position.set(0, -.12, .06); bowCard.scale.setScalar(3.0); }
}
function flashBdone() { if (bowCard && bowHome && bowCard.parent === haldor.handR) { bowHome.parent.add(bowCard); bowCard.position.copy(bowHome.pos); bowCard.rotation.copy(bowHome.rot); bowCard.scale.copy(bowHome.scale); bowCard.visible = false; } }
const [OXh, , OZh] = placeAt3('stonehill', [0, 0, 0]), SHV = (x, y, z) => V(OXh + x, y, OZh + z), GH = gA(OXh + 6.5, OZh - 6.5);
const beam = await buildBeam(scene);
const HX = 7.5, HZ = 4.6, ZT = HZ + .6, UPRC = A.addPose(REST, { lean: -.1, spine: -.04, hips: [0, 0, .08], tilt: -.08, headPitch: -.04 });
const PFB = G.perform(haldor);                                                       // (a performer of its own: the carry is only in the flash)
let beamUp = false;
const HM = { x: OXh + HX, z: OZh + HZ, yaw: WEST, y: GH };
haldor.visible = true; act(haldor, HM, 0, { ...A.resolve(haldor, HM, REST).q, y: GH }); haldor.updateMatrixWorld(true);
const SHY = haldor.armL.getWorldPosition(V(0, 0, 0)).y - GH, CARRY_Y = GH + SHY + .38, LOW_Y = GH + .34;
{ const dy = CARRY_Y - LOW_Y, H = V(OXh + HX, CARRY_Y, OZh + ZT), Tt = V(OXh + HX + sqrt(Math.max(.1, BEAM.L * BEAM.L - dy * dy)), LOW_Y, OZh + ZT), u = H.clone().sub(Tt).normalize();
  beam.quaternion.setFromUnitVectors(V(0, 0, -1), u); beam.position.copy(H).addScaledVector(u, BEAM.hand); beam.updateMatrixWorld(true); }
const onBeam = (zLocal, ox, oy, oz) => () => V(ox, oy, zLocal).applyMatrix4(beam.matrixWorld).add(V(0, 0, oz ?? 0));
const carryG = (zc) => { const Lh = onBeam(zc - .35, 0, .36, 0), Rh = onBeam(zc + .45, 0, .02, -.4);
  return { L: [{ f: 0, rest: true }, { f: 10, world: Lh, ease: 'inout', bow: .1, through: true }, { f: 700, world: Lh, through: true, drag: 0 }], R: [{ f: 0, rest: true }, { f: 10, world: Rh, ease: 'inout', bow: .1, through: true }, { f: 700, world: Rh, through: true, drag: 0 }], marks: { on: 10 }, frames: 700 }; };
PFB.add(S.flashT - 10 / FPS, carryG(BEAM.hand));
function flashT(t) { beam.visible = true; beam.updateMatrixWorld(true); const r = A.resolve(haldor, HM, UPRC), q = PFB.pose(t, r, r.q); haldor.visible = true; act(haldor, { x: r.x, z: r.z, yaw: r.yaw, y: GH }, t, { ...q, y: GH }); }

// ================================================================== which figures are in which shot
const GN = GUESTS.map(f => f.name), TRIO = ['yorick', 'slythe', 'kaelen'], MAIN = ['haldor', 'galen', ...TRIO];
const VIS = { open: ['haldor', 'galen', ...GN], line: [...MAIN, ...GN], tray: MAIN, cup: MAIN, drain: MAIN, down: MAIN, toast: MAIN, bow: MAIN, haldorF: ['haldor', 'galen', ...TRIO], flashB: [], haldorG: MAIN, cough: MAIN, galenF: MAIN, flashT: [], galenG: MAIN, watch: MAIN };
function bodiesAt(t) {
  const nm = shotAt(t).name, vis = new Set(VIS[nm] ?? []);
  for (const f of cast) f.visible = false; TRAY.group.visible = false; cup.visible = false; beam.visible = false; feast.visible = true; flashBdone();
  sets.bannersAt(t);
  if (nm === 'flashB') { flashB(t); return; }
  if (nm === 'flashT') { flashT(t); return; }
  if (vis.has('haldor')) { const q = PF.haldor.pose(t, SEATM, { ...idle.haldor(t), ...SPR, y: PY }); haldor.visible = true; act(haldor, SEATM, t, { ...q, y: PY }); }
  if (vis.has('galen')) { const base = A.addPose(idle.galen(t), { lean: -.02 + .05 * sin(clamp((t - E.COUGH) / .9) * PI) * (t > E.COUGH - .1 && t < E.COUGH + 1.0 ? 1 : 0), headPitch: .2 - .08 * (t > E.COUGH && t < E.COUGH + .9 ? 1 : 0) }); walker(galen, ROUTE.galen, null, base, t); }
  if (vis.has('yorick')) yorickAt(t);
  if (vis.has('slythe')) { walker(slythe, ROUTE.slythe, PF.slythe, idle.slythe(t), t); }
  if (vis.has('kaelen')) walker(kaelen, ROUTE.kaelen, PF.kaelen, idle.kaelen(t), t);
  for (const n of GN) if (vis.has(n)) walker(byName[n], ROUTE[n], null, idle[n](t), t);
  // the cup: in Slythe's fist until Haldor's hand takes it, in Haldor's to the drink's end, then on the table
  if (vis.has('slythe') && t >= E.CUP - .9) { cup.visible = true;
    if (t < giveM.taken) { slythe.updateMatrixWorld(true); slythe.handR.getWorldPosition(cup.position); G.cupFrame(slythe, 'R', 0, cup.quaternion); }
    else { haldor.updateMatrixWorld(true); G.cupPose(cup, haldor, 'R', drink, t, cupTable); } }
}

// ================================================================== the faces
const actors = { haldor, galen, yorick, slythe, kaelen, lucian, corin, aaron, duke, sorin };
const toH = () => headOf(haldor), toG = () => headOf(galen), toY = () => headOf(yorick);
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'joy', galen: 'calm', yorick: 'smile', slythe: 'calm', kaelen: 'smile', lucian: 'smile', corin: 'calm', aaron: 'smile', duke: 'calm', sorin: 'smile' },
  beats: [{ who: 'galen', t: E.STEP + 2.0, emotion: 'fear', amount: .5, look: toY }, { who: 'haldor', t: E.CUP, emotion: 'smile', amount: .8, look: () => headOf(slythe) }, { who: 'haldor', t: E.DRINK + 1.2, emotion: 'joy', amount: .9 }, { who: 'kaelen', t: E.BOW, emotion: 'smile', amount: .9, look: toH },
    { who: 'galen', t: S.haldorF, emotion: 'doubt', amount: .6, look: toH }, { who: 'haldor', t: S.haldorF, emotion: 'joy', amount: 1, look: toG }, { who: 'galen', t: E.COUGH, emotion: 'grief', amount: .5, look: toY }, { who: 'galen', t: S.galenF, emotion: 'resolve', amount: .9, look: toH },
    { who: 'haldor', t: S.flashT + .3, emotion: 'doubt', amount: .6, look: toG }, { who: 'galen', t: S.galenG + 2.5, emotion: 'fear', amount: .7, look: toY }, { who: 'yorick', t: S.watch + 1, emotion: 'smile', amount: .8, look: toH }, { who: 'haldor', t: S.watch + 2.5, emotion: 'doubt', amount: .4, look: toG }],
  lines: LINES.map(l => ({ ...l, to: l.who === 'yorick' ? 'haldor' : l.who === 'haldor' ? 'galen' : 'haldor', emotion: l.who === 'yorick' ? 'smile' : l.who === 'haldor' ? 'joy' : 'resolve', amount: .9, after: l.who === 'galen' ? 'fear' : 'smile' })) });
const FACES = { open: MAIN, line: MAIN, tray: MAIN, cup: MAIN, drain: MAIN, down: MAIN, toast: MAIN, bow: MAIN, haldorF: ['haldor', 'galen'], flashB: [], haldorG: ['haldor', 'galen'], cough: ['galen', 'yorick'], galenF: ['galen'], flashT: [], galenG: ['galen', 'haldor'], watch: MAIN };
function applyFaces(t, names) { const on = names.filter(n => actors[n]?.visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); }

// ================================================================== the lenses
const fixed = (pos, look, fov, rate = .012, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const EYE = (() => { const at = (t, a, b) => { bodiesAt(t); for (const f of [haldor, galen, yorick]) f.updateMatrixWorld(true); return [eyePoint(a, V(0, 0, 0)), eyePoint(b, V(0, 0, 0))]; };
  const [toastY, toastH] = at(S.toast + 1.0, yorick, haldor), [coughG, coughH] = at(S.cough + .5, galen, haldor); return { toastY, toastH, coughG, coughH }; })();
const CAMS = {
  open: truck(fixed(FPt(-1.8, 3.4, 8.6), FPt(.4, 1.2, 4.4), 40, 0, S.open), { from: S.open, up: .45, along: .2, pan: 0 }),      // CAM S3 `crowd`: from above the heads, a crane that keeps looking at the same table
  line: fixed(FPt(.4, 1.5, 7.8), FPt(-1.6, 1.3, 2.4), 34, .006, S.line),                    // (BODY S1: the three in a line from the front, low)
  tray: fixed(FPt(3.8, 1.5, 9.8), FPt(.7, 1.1, 4.6), 34, .006, S.tray),
  cup: fixed(FPt(2.3, 1.75, 7.5), FPt(-.2, 1.45, 4.5), 34, .006, S.cup),
  drain: fixed(FPt(.5, 1.75, 7.0), FPt(0, 1.6, 4.1), 30, .006, S.drain),
  down: fixed(FPt(1.9, 1.6, 6.9), FPt(-.2, 1.4, 4.4), 34, .004, S.down),
  toast: s3Lens('speaks', EYE.toastY, EYE.toastH, { from: S.toast, yaw: SOUTH }),      // FACIAL S3a: Yorick speaks, seen over the listener's shoulder (32 degrees off the line, fov 27, the push)
  bow: fixed(FPt(-3.2, 1.7, 7.4), FPt(-1.8, 1.3, 2.4), 28, .006, S.bow),
  haldorF: fixed(FPt(-.6, 1.55, 9.0), FPt(1.5, 1.45, 4.2), 30, .008, S.haldorF),            // (FACIAL_ACTING S6: the ruler and the wary counsellor in one frame)
  flashB: fixed(P3(-2.0, ALT + .5, 5.8), P3(.1, ALT + 2.45, .2), 58, 0, S.flashB),
  haldorG: fixed(FPt(-2.2, 1.3, 8.8), FPt(.2, 1.5, 4.0), 30, .008, S.haldorG),
  cough: s3Lens('listens', EYE.coughG, EYE.coughH, { from: S.cough, yaw: WEST }),      // FACIAL S3b: the one who hears, held (-40 degrees off the line, fov 28): Galen at the cough
  galenF: fixed(FPt(.4, 1.65, 6.8), FPt(3.1, 1.7, 4.9), 24, .01, S.galenF),               // (FACIAL_ACTING S3: a firm reply in close-up)
  flashT: fixed(SHV(4.4, GH + 1.75, 2.0), SHV(7.4, GH + 1.75, 4.6), 32, 0, S.flashT),      // (clip 11's `under`)
  galenG: fixed(FPt(1.0, 1.6, 7.8), FPt(3.1, 1.7, 4.9), 26, .008, S.galenG),
  watch: rackFocus(fixed(FPt(-3.6, 1.3, 10.6), FPt(1.0, 1.5, 4.2), 36, .008, S.watch), { from: haldor, to: galen, at: E.RACK, frames: 12, fstop: 1.2 }),      // (CAMERA_SHOTS S1 `watch`: the push on the two, the focus pulled inside the shot as the test does)
};
function P3(x, y, z) { return V(...ST(x, y, z)); }
const NEAR = {};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const nn = NEAR[shot.name] ?? .3; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));
const SUBJ = { open: [haldor], line: [haldor, kaelen], tray: [yorick], cup: [slythe, haldor], drain: [haldor], down: [haldor], toast: [yorick], bow: [kaelen], haldorF: [haldor], flashB: [haldor], haldorG: [haldor], cough: [galen], galenF: [galen], flashT: [haldor], galenG: [galen], watch: t => (t > E.RACK ? galen : haldor) };
const CLOSE = ['line', 'tray', 'cup', 'drain', 'down', 'toast', 'bow', 'haldorF', 'haldorG', 'cough', 'galenF', 'galenG', 'watch'];
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: sh.name === 'flashB' || sh.name === 'flashT' ? { ...FP.look(sh.name), subject: SUBJ[sh.name], close: false } : { name: 'natural', time: 'night', exposure: sh.name === 'toast' || sh.name === 'cough' ? .85 : 1.0, subject: SUBJ[sh.name], sources: [{ kind: 'moon', dir: [.3, .5, .25], intensity: .4 }, ...(sh.name === 'toast' || sh.name === 'cough' ? [...sets.lightSources, ...LAMPS.map(l => ({ ...l, intensity: l.intensity * .4 }))] : lightSources)],      // (`toast`: the lens is a metre from two faces: the lamps at 40% and the exposure .85, so a candlelit face is warm, not white)
    close: CLOSE.includes(sh.name) } })));      // (LOOK L4's blue night, as clip 27 makes its night: the game's sky at night, the lamps as sources)
FP.hold('houses', beam);
console.log('clip25 windows', JSON.stringify(FP.windowCheck([...SHOTS.map(x => x.at), SHOTS.end])));
const directors = { suncrown: t => { FP.sync(t); bodiesAt(t); applyFaces(t, FACES[shotAt(t).name] ?? []); if (!FP.pk.pocketAt(t)) eveLight(); } };

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 2500, ...MIX, ...opts });
await director.mount({ shots: litShots, light: FP.light((site, t) => eveLight(), forgetEve), directors, soundtrack, wavBase64, reset() { beam.visible = false; flashBdone(); } });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { stage, sets, haldor, galen, yorick, slythe, kaelen, bodiesAt, giveM, drinkM, wipeM, TRAY, cup, beam, trayFinal: () => trayFinal } });
