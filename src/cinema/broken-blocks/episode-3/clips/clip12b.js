import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as Camera from '../../../cineCrowdShots.js';
import { route } from '../../../cineGait.js';
import * as E3 from '../cast.js';
import { makeSets, TABLE, TOP, F } from '../../episode-2/clips/clip25/sets.js';
import { skinMarks } from '../../episode-2/clips/faceMarks.js';
import { realmLight } from '../../episode-2/pockets.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { V, sm, REST, live, headOf, handOf, bare, copy, lensKit, CHU, YAN, realmCutaway, families, stonehillLand } from './clip12b/kit.js';
import { makeMap, tip, PIVOT, STD, QI, LINE_Z } from './clip12b/map.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip12b/timeline.js';
import { MIX, makeSound } from './clip12b/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 12b (row 11b, II.4 "Not a Charity: the Best Bargain under Heaven"; B-41, 2026-12-28), the speed process. Episode 2's war room as its clip 25 has it (clip25/sets.js, imported unchanged: the golden armour, the emerald
// chests, the crimson standard, Qi's azure flag, the pointer, the north door), its courier (the door, the run, BODY_ACTING `collapse` onto his knees), its marks at the table's north rim and its lenses. New here: the map's
// pieces (clip12b/map.js) and the pointer that pushes them; the cutaways are Yan and Chu by the realm host (CROWD A2, A3) and the families of Stonehill (ARM_ACTING G21).
const sets = await makeSets({ seen: { east: false, luvale: false }, more: ['yan', 'chu'], edits: [stonehillLand] });
const { stage, scene, at } = sets, { PI, sin, exp, min } = Math;
const P = (x, y, z) => V(...at(x, y, z)), W2 = (x, z) => { const p = P(x, 0, z); return { x: p.x, z: p.z }; };
const SOUTH = PI, NORTH = 0;

// ================================================================== the cast
const [haldor, galen, msg, chuC, yanC] = await Promise.all([K.makeFigure('haldorArmour', { name: 'haldor' }), K.makeFigure('galen', { name: 'galen' }), copy('westmarchGuard0', () => E3.realmGuard('zephyrhold', 1), 'courier'), CHU(), YAN()]);
for (const f of [haldor, galen, msg]) { bare(f); for (const o of Object.values(f.props ?? {})) if (o?.parent && (o.parent === f.handR || o.parent === f.handL)) o.visible = false; }
if (haldor.props.helmet) haldor.props.helmet.visible = false;
const mud = skinMarks(msg), MUD = [[0, 2, '#5a4028'], [1, 5, '#6a4c30'], [6, 6, '#5a4028'], [7, 5, '#6a4c30'], [6, 1, '#5a4028'], [2, 7, '#5a4028']];
const fam = await families({ scene, at: S.west - .1 });
const cast = [haldor, galen, msg, ...chuC.list, ...yanC.list, ...fam.figs];
const story = { id: 'broken-blocks-3-clip12b', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The best bargain under heaven', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, draftVoice: 'take',
  posterTime: S.map1 + 3, duration: END, fps: FPS, lines: LINES, labels: [{ from: .1, to: 3.3, text: 'Goldport · 临淄 · 656 BC' }] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const chu = await realmCutaway({ stage, scene, act, realm: 'chu', cast: chuC, fps: FPS, seed: 31, cheer: { at: S.chu1 - .7, spread: .8, rise: .35 }, aidesAt: [S.chu1 + .3, S.chu1 + .5] });
const yan = await realmCutaway({ stage, scene, act, realm: 'yan', cast: yanC, fps: FPS, seed: 25, cheer: { at: S.yan - .7, spread: .6, rise: .3 }, mood: { ruler: ['smile', 'joy'] } });
const map = await makeMap({ sets, scene, at, TOPY: TOP });

// ================================================================== where they stand (hall coordinates; episode 2 clip 25's marks: 1.55 m between the two, clear of the table's rim)
const HX = -.6, HZ = 8.9, GX = -2.15, GZ = 9.55, CX = -2.2, CZ = 6.95, HYAW = SOUTH - .35, GY0 = F + .03;
const rt = (t, x, z, o) => [t, W2(x, z).x, W2(x, z).z, ...(o ? [o] : [])];
const turns = (x, z, yaw, fig, d) => route([rt(0, x, z, { yaw }), rt(E.BANG + d, x, z, { yaw }), rt(E.BANG + d + .5, x, z, { yaw: NORTH + (fig === haldor ? .6 : 0) }), rt(S.cf2, x, z, { yaw: NORTH + (fig === haldor ? .6 : 0) }), rt(S.cf2 + .55, x, z, { yaw }), rt(END, x, z, { yaw })], { leg: fig });
const wH = turns(HX, HZ, HYAW, haldor, .15), wG = turns(GX, GZ, SOUTH, galen, .3);
const wM = route([rt(0, CX, 2.6, { yaw: SOUTH }), rt(.75, CX, 2.6, { yaw: SOUTH }), rt(E.KNEEL - .25, CX, CZ), rt(E.KNEEL, CX, CZ, { yaw: SOUTH }), rt(END, CX, CZ, { yaw: SOUTH })], { leg: msg });
const idle = { haldor: live(81), galen: live(82, REST, .012), msg: live(83) };
const pM = G.perform(msg), pH = G.perform(haldor), pG = G.perform(galen), CARRY_G = [.1, -.34, .5], CARRY_L = [.02, -.5, .5];
G.hold(pM, 0, 'R', { arm: [.0, -.22, .66] });                                          // the scroll held out before him
G.hold(pG, 0, 'R', { arm: CARRY_G });                                                  // the pointer
// ---- Haldor pats the dented buckle, twice (the story names it); on the grin he does nothing with his arms
{ const on = () => G.spot(haldor, 'belt', { side: 'R' }), off = () => G.spot(haldor, 'belt', { side: 'R', gap: .07 }), k = (f, w, ease = 'inout') => ({ f, world: w, ease, bow: 0, drag: 0 });
  pH.add(E.PAT, { R: [{ f: 0, rest: true }, k(12, on, 'land'), k(17, off), k(21, on, 'land'), k(48, on), { f: 62, rest: true, ease: 'inout', bow: .08 }], frames: 62 }); }
// ---- the Emperor's standard: episode 2 clip 22's set-down (ARM_ACTING G6, G7): Galen's left hand takes it up from the table's rim and stands it on the map beside Qi's flag
const SF = .24, GRIP = P(-1.6, TOP + .05, 9.93), LYQ = new T.Quaternion().setFromEuler(new T.Euler(0, 0, -PI / 2)), STQ = new T.Quaternion().setFromEuler(new T.Euler(0, PI / 2, 0));
const gUp = G.pickUp(galen, { side: 'L', at: () => GRIP.clone(), carry: CARRY_L, lean: .12, reach: 14, wait: 5 }), gDn = G.putDown(galen, { side: 'L', at: P(STD[0], TOP + SF + .02, STD[1]), from: { arm: CARRY_L }, lean: .1 });
const tDn = E.STD - gDn.marks.down / FPS, mUp = pG.add(tDn - gUp.marks.carried / FPS, gUp), mDn = pG.add(tDn, gDn);
// ---- the pointer on the map: the tip goes where map.js says; the fist is where the rod from Galen's shoulder through that tip puts it
let now = 0; const ROD = .78, SH = P(PIVOT[0], F + 1.35, PIVOT[1]);
const tipP = () => { const [x, z, y] = tip(now); return P(x, TOP + y, z); };
const fist = () => { const p = tipP(), d = p.clone().sub(SH).normalize(); return p.addScaledVector(d, -ROD); };
const onMap = (a, b) => { const n = Math.round((b - a) * FPS), k = f => ({ f, world: fist, ease: 'linear', bow: 0, drag: 0 }), v = { lean: .13, spine: .08, look: tipP, lookAmt: .4 };
  pG.add(a, { R: [{ f: 0, arm: CARRY_G }, { ...k(12), ease: 'inout' }, k(n - 12), { f: n, arm: CARRY_G, ease: 'inout' }], body: [{ f: 0, v: {} }, { f: 12, v, ease: 'inout' }, { f: n - 12, v }, { f: n, v: {}, ease: 'inout' }], frames: n }); G.hold(pG, b + .05, 'R', { arm: CARRY_G }); return [a, b]; };
const WIN = [onMap(E.PUSH[0][0] - .5, E.PUSH[2][1] + .9), onMap(E.SWEEP[0] - .6, E.SWEEP[1] + .8)];
const onTip = t => Math.max(...WIN.map(([a, b]) => sm(a, a + .4, t) * (1 - sm(b - .4, b, t))));
// ---- the courier on his knees (BODY_ACTING collapse, 'knees', stay)
const MK = { ...W2(CX, CZ), yaw: SOUTH }, kneel = A.collapse(msg, { at: E.KNEEL, kind: 'knees', stay: true, from: { ...REST }, mark: MK, ground: GY0 });
const lowest = f => { f.updateMatrixWorld(true); const b = new T.Box3(), m = new T.Box3(); f.traverse(o => { if (o.isMesh && o.visible && o.parent !== f.handR && o.geometry) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.union(m.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } }); return b.min.y; };
function courierAt(t) {
  if (t < E.KNEEL) { const w = wM(t), m = { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: GY0 }; act(msg, m, t, { ...pM.pose(t, m, { ...((w.stride ?? 0) > .01 ? A.runStyle(w, {}) : idle.msg(t)), y: GY0 }), y: GY0 }); return; }
  const p = kneel(t), r = A.resolve(msg, { ...MK, y: GY0 }, { ...p, headPitch: .06, headYaw: 0, headRoll: 0, lean: min(p.lean ?? 0, .06), spine: (p.spine ?? 0) + .02 * sin(t * 7) }), m = { x: r.x, z: r.z, yaw: r.yaw }, y0 = r.q.y ?? GY0, q = pM.pose(t, m, { ...r.q, y: y0 });
  msg.poseFn(msg, { ...m, phase: 0, stride: 0, ...q, y: y0 }); const y = y0 + GY0 - lowest(msg); act(msg, { ...m, y }, t, { ...q, y });
}
function bodies(t) {
  now = t; const h = wH(t), g = wG(t), mk = w => ({ x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: F });
  const bow = sm(E.BOW, E.BOW + .45, t) * (1 - sm(E.BOW + 1.0, E.BOW + 1.6, t)), qg = idle.galen(t);
  act(haldor, mk(h), t, { ...pH.pose(t, mk(h), { ...idle.haldor(t), y: F }), y: F });
  act(galen, mk(g), t, { ...pG.pose(t, mk(g), { ...qg, lean: (qg.lean ?? 0) + .2 * bow, spine: (qg.spine ?? 0) + .12 * bow, headPitch: (qg.headPitch ?? 0) + .1 * bow, y: F }), y: F });
  msg.visible = t < S.yan - 1e-6; if (msg.visible) courierAt(t);                       // (led away to food and a bed: from the first cutaway on the two are alone; gone at the cut to Haldor he vanished 5 m from the lens)
  things(t);
}
const carryDir = () => V(-sin(galen.rotation.y) * .92, -.12, -Math.cos(galen.rotation.y) * .92).normalize();
function things(t) {
  const hand = handOf(galen, 'R'), d = carryDir().lerp(tipP().sub(hand).normalize(), onTip(t)).normalize(); sets.ptr.position.copy(hand).addScaledVector(d, .3); sets.ptr.quaternion.setFromUnitVectors(V(0, 0, 1), d);
  sets.qiBanner.visible = true; sets.qiBanner.scale.setScalar(.7);   // (.7: the cloths under the two men's chins in the lenses over the table)
  sets.qiBanner.position.copy(P(QI[0], TOP, QI[1])); sets.qiBanner.quaternion.copy(STQ);
  const st = sets.standard; st.visible = true; st.scale.setScalar(.7);
  if (t < mUp.grab) { st.quaternion.copy(LYQ); st.position.copy(GRIP).add(V(-SF, 0, 0)); }
  else if (t < mDn.down) { st.quaternion.copy(LYQ).slerp(STQ, sm(mUp.grab, mUp.grab + 12 / FPS, t)); st.position.copy(handOf(galen, 'L')).addScaledVector(V(0, 1, 0).applyQuaternion(st.quaternion), -SF); }
  else { st.quaternion.copy(STQ); st.position.copy(P(STD[0], TOP, STD[1])); }
  map.update(t);
  const k = t - E.BANG, u = sm(0, .16, k); sets.northDoor.set(t < E.BANG ? 0 : -(1.75 * (1 - (1 - u) ** 2) + .1 * exp(-k * 9) * sin(k * 22)));
  const sc = sets.scroll, w = .12; sc.visible = msg.visible; if (sc.visible) { sc.position.copy(handOf(msg, 'R')).add(V(0, .02, 0)); sc.rotation.y = msg.rotation.y + PI / 2; sets.sheet.scale.z = w; sets.rods[0].position.z = -w / 2; sets.rods[1].position.z = w / 2; }
}

// ================================================================== faces
const actors = Object.fromEntries(cast.map(f => [f.name, f]));
const toH = () => headOf(haldor), toG = () => headOf(galen), toM = () => headOf(msg), toDoor = () => P(CX, F + 1.4, 4.4), toMap = () => P(-2.4, TOP + .1, LINE_Z), toChu = () => P(tip(now)[0] + .2, TOP + .15, LINE_Z), toStd = () => P(STD[0], TOP + .5, STD[1]), toTip = () => tipP();
const b = (who, t, emotion, amount, look) => ({ who, t, emotion, amount, ...(look ? { look } : {}) });
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'calm', galen: 'calm', courier: 'fear', ...chu.host.opening, ...yan.host.opening },
  beats: [
    b('haldor', .05, 'calm', .5, toMap), b('haldor', E.BANG + .1, 'surprise', .6, toDoor), b('haldor', 3.0, 'alarm', .5, toM), b('haldor', S.haA, 'doubt', .7, toG),
    b('haldor', S.haB, 'doubt', .9, toMap), b('haldor', S.haC, 'pain', .4, toG), b('haldor', S.two + .4, 'doubt', .8, toG), b('haldor', S.gaA + 1, 'listening', .6, toG), b('haldor', S.std + 1.4, 'notice', .6, toStd),
    b('haldor', S.map1 + .2, 'listening', .6, toChu), b('haldor', E.PUSH[0][1], 'surprise', .5, toChu), b('haldor', E.PUSH[1][1], 'alarm', .5, toChu), b('haldor', E.PUSH[2][1], 'fear', .5, toChu), b('haldor', S.two2 + .3, 'listening', .7, toG),
    b('haldor', S.haE, 'pain', .4, toG), b('haldor', S.haE + .9, 'doubt', .6, toG), b('haldor', S.map2 + .4, 'notice', .5, toTip), b('haldor', E.SWEEP[0] + 1.2, 'surprise', .5, toTip), b('haldor', S.ga3 + .5, 'thinking', .7, toMap),
    b('haldor', S.haF + 1.5, 'notice', .7, toMap), b('haldor', S.haG + .5, 'smile', .8, toG), b('haldor', S.two3, 'joy', .8, toG), b('haldor', S.ga4 + .4, 'joy', .7, toG), b('haldor', S.end + .4, 'joy', 1, toG),
    b('galen', .05, 'calm', .5, toMap), b('galen', E.BANG + .2, 'surprise', .35, toDoor), b('galen', 3.0, 'calm', .5, toM), b('galen', S.haA, 'listening', .5, toH), b('galen', S.two + 1.2, 'smile', .35, toH),
    b('galen', S.std + .2, 'calm', .6, toStd), b('galen', S.gaB, 'resolve', .55, toH), b('galen', S.map1, 'resolve', .4, toTip), b('galen', S.two2, 'resolve', .4, toH), b('galen', S.map2 + .5, 'smile', .4, toTip), b('galen', S.ga3, 'smile', .4, toH),
    b('galen', S.haF, 'calm', .6, toH), b('galen', S.ga4 + 1.9, 'smile', .6, toH), b('galen', S.end + 1.2, 'smile', .75, toH),
    b('courier', .05, 'fear', .7, toH), b('courier', E.KNEEL + .1, 'fear', 1, toH),
    ...chu.host.beats(S.chu1), ...yan.host.beats(S.yan), ...fam.beats],
  lines: LINES.map(l => ({ ...l, to: l.who === 'haldor' ? 'galen' : 'haldor', emotion: { courier: 'fear', galen: 'resolve', haldor: l.id === 'ep3-hal-grin' ? 'notice' : 'doubt' }[l.who], amount: { courier: 1, galen: .4, haldor: .75 }[l.who], after: { courier: 'fear', galen: 'smile', haldor: l.id === 'ep3-hal-grin' ? 'joy' : 'doubt' }[l.who] })) });
const WAR = t => ['haldor', 'galen', ...(t < S.yan - 1e-6 ? ['courier'] : [])];
const faces = (t, names) => { for (const n of names) actors[n].updateMatrixWorld(true); face.apply(t, names, { headShare: .22 }); mud.show(MUD); };
const only = who => { if (who !== 'chu') chu.host.off(); if (who !== 'yan') yan.host.off(); if (who !== 'west') fam.show(false); };
const directors = {
  war: t => { only('war'); bodies(t); faces(t, WAR(t)); },
  chu: t => { only('chu'); chu.host.pose(t); faces(t, chu.host.names); }, yan: t => { only('yan'); yan.host.pose(t); faces(t, yan.host.names); },
  west: t => { only('west'); fam.pose(t, act); faces(t, fam.names); } };

// ================================================================== the lenses
const L = lensKit(bodies), two = L.two, hd = (...f) => () => f.map(headOf);
const sH = (n, o = {}) => two(haldor, galen, S[n] + .4, 'frontLeft', S[n], o), sG = (n, o = {}) => two(galen, haldor, S[n] + .4, 'frontRight', S[n], o);
const overMap = (n, o = {}) => L.few(L.fixed(P(o.x ?? -1.9, TOP + (o.up ?? 1.3), o.z ?? 13.1), P(o.lx ?? -2.15, TOP + (o.ly ?? .42), 10.2), o.fov ?? 44, .02, S[n]), () => [toChu(), headOf(galen), toStd()], { behind: 3 });
const CAMS = {
  w1: L.few(L.fixed(P(2.6, 8.7, 14.6), P(-2.4, 7.1, 8.4), 50, .02, S.w1), hd(haldor, galen)),
  dr: L.few(L.fixed(P(-5.6, 8.3, 10.6), P(-1.7, 6.75, 6.4), 44, .04, S.dr), hd(msg)),
  cf: L.face(msg, 4.4, S.cf, { side: -22, size: 1.8 }), cf2: L.face(msg, S.cf2 + .3, S.cf2, { side: 26, size: 2.1 }),
  chu1: chu.host.cams.mid({ at: S.chu1, len: 1.2, x: .15 }), chu2: chu.host.cams.face({ at: S.chu2, len: 1.1, size: 1.4, height: 'eye', side: 'front' }), yan: yan.host.cams.face({ at: S.yan, len: 1.1, size: 1.4, height: 'eye', side: 'front' }), west: fam.lens(S.west),
  haA: sH('haA'), haB: L.face(haldor, S.haB + .6, S.haB, { side: -25, size: 1.7 }), haC: L.few(L.framedAt(E.PAT + .8, haldor, { size: 1.05, height: 'chest', side: -20, tilt: 0, fov: 36 }, c => c), hd(haldor)),
  two: two(haldor, galen, S.two + .5, 'front', S.two, { size: 1.0 }),
  gaA: L.face(galen, S.gaA + .6, S.gaA, { side: -24, size: 1.6 }), std: overMap('std', { x: -1.2, z: 12.4, up: 1.0, lx: -1.7, ly: .6, fov: 42 }), gaB: L.face(galen, S.gaB + .4, S.gaB, { side: -20, size: 1.9 }),
  ga1: L.face(galen, S.ga1 + .4, S.ga1, { side: -26, size: 1.6 }), map1: overMap('map1'), haD: L.face(haldor, S.haD + .4, S.haD, { side: -25, size: 1.8 }), two2: two(galen, haldor, S.two2 + .4, 'front', S.two2, { size: 1.05 }),
  ga2: L.face(galen, S.ga2 + .4, S.ga2, { side: -24, size: 1.5 }), haE: L.face(haldor, S.haE + .4, S.haE, { side: -25, size: 1.7 }), map2: overMap('map2', { z: 13.2, x: -2.4, up: 1.5, ly: .4 }), ga3: L.face(galen, S.ga3 + .4, S.ga3, { side: -24, size: 1.8 }),
  haF: L.face(haldor, S.haF + .4, S.haF, { side: -22, size: 1.5 }), pins: overMap('pins', { x: -2.0, z: 12.2, up: .9, lx: -2.4, ly: .08, fov: 34 }), haG: L.face(haldor, S.haG + .9, S.haG, { side: -25, size: 1.9 }),
  two3: two(haldor, galen, S.two3 + .5, 'front', S.two3, { size: 1.15 }), ga4: L.face(galen, S.ga4 + .6, S.ga4, { side: -22, size: 1.9 }), end: two(galen, haldor, S.end + .4, 'front', S.end, { size: 1.05, rack: .1 }),
};
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const shots = SHOTS.map(s => ({ ...s, cam: (t, k) => { if (stage.camera.near !== .3) { stage.camera.near = .3; stage.camera.updateProjectionMatrix(); } const o = CAMS[s.name](t, k); return o.lens ? o : deep(o); } }));
const SUN = { dir: [.35, .75, .45], color: '#fff0d6', intensity: 1.0, shadow: .8, soft: .06 }, CLOSE = /^(ha|ga|cf|two|end)/;
const subject = n => (/^chu/.test(n) ? chu.host.subject('face') : n === 'yan' ? yan.host.subject('face') : n === 'west' ? fam.figs.slice(0, 2) : /^(cf|dr)/.test(n) ? [msg] : /^ha/.test(n) ? [haldor] : /^ga/.test(n) ? [galen] : [haldor, galen]);
const look = s => (s.scene === 'war' ? { name: 'natural', time: 'day', sun: SUN, subject: subject(s.name), sources: sets.lightSources, close: CLOSE.test(s.name), exposure: .92 }
  : { name: 'natural', time: 'day', sun: s.scene === 'west' ? fam.sun : SUN, subject: subject(s.name), sources: [], close: false, exposure: s.scene === 'west' ? 1.2 : .85 });
const LIGHT = { chu: realmLight(sets, 'chu'), yan: realmLight(sets, 'yan'), west: (s, t) => fam.light(sets, t), war: (s, t) => sets.light('war', t) };

compactCast(cast, { skipHidden: true });
const SOUND = makeSound(), soundtrack = (o = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 1212, ...MIX, ...o });
await director.mount({ shots: createLookRig(stage, { default: 'natural' }).shots(shots.map(s => ({ ...s, look: look(s) }))), light: (site, t) => LIGHT[site](site, t), directors, soundtrack, wavBase64, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, haldor, galen, msg, map, bodies, pG, pH, hand: handOf } });
