import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { pushIn } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as SW from '../../../cineSwordFight.js';
import * as K from './common.js';
import { createSuncrownHost } from './suncrownHost.js';
import { makeBowKit, HOLD } from './bowKit.js';
import { mixClip } from './sound.js';
import { makeSets } from './clip22/sets.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS, LESSON, CARD_LESSON } from './clip25/endTimeline.js';
import { MIX, makeSound } from './clip25/endSound.js';
import { E as E23, END as T23 } from './clip23/timeline.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 25, the ending (B-19, 2026-12-21; STORY IV.2), at Suncrown Bluff (clip22/sets.js, imported unchanged). It goes on from clip 23's last frame (B-46, 2026-12-28: clip 24, the Covenant, is out of the film): the same crane
// still rising, the same people in the same places, the ring still beating its swords on its boards, the hosts' swords up: `T23` is clip 23's length, and everything that moves over the seam is asked for its place at t + T23, by clip 23's own numbers.
// Then the red bow goes up over Haldor's head and every sword with it (B-44), the sun going down; fade to black; the cards over black (episode 4's clip 36 style). The old clip 25 is clip25-cut.js.
const sets = await makeSets();
const { stage, scene, ST, OXs, OZs } = sets;
const { PI, sin, cos, min, max, atan2 } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...ST(x, y, z));
const W = (x, z) => ({ x: x + OXs, z: z + OZs });
const NORTH = 0, SOUTH = PI;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const PY = sets.PLAZA_Y, ALT = PY + 2, LINE_Z = 8.6;
const gA = (wx, wz) => { const g = stage.groundAt?.(wx, wz); return typeof g === 'number' && isFinite(g) ? g : 4; };
const hash = (i, k) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

// ================================================================== the cast (clip 23's, its last shot's)
const mk = (id, name) => K.makeFigure(id, { name });
const all = ps => Promise.all(ps);
const [haldor, galen, bors, lucian, corin, aaron, duke, sorin, george, tusker] = await all([['haldor', 'haldor'], ['galen', 'galen'], ['bors', 'bors'], ['lucian', 'lucian'], ['corin', 'corin'], ['aaron', 'aaron'], ['westmarchDuke', 'duke'], ['sorin', 'sorin'], ['george', 'george'], ['tusker', 'tusker']].map(([id, n]) => mk(id, n)));
const GUARD_IDS = ['qiSwordsman0', 'luShield0', 'yanScout1', 'westmarchGuard0', 'sorrelSoldier0', 'piglinBrute0'];
const RING_I = [0, 2, 3, 5, 6, 8, 9, 11];      // (clip 23's `wide`: these eight of its ring of twelve; the other four are never seen here, so they are not made)
const guards = await all(RING_I.map(i => mk(GUARD_IDS[i % 6], 'g' + i)));
const hide = (f, ks) => { for (const k of ks) if (f.props?.[k]) f.props[k].visible = false; };
const LORDS_ALL = [lucian, corin, aaron, duke, sorin, george, tusker];
const cast = [haldor, galen, bors, ...LORDS_ALL, ...guards];
const byName = Object.fromEntries(cast.map(f => [f.name, f]));
for (const f of guards) hide(f, ['spear', 'bow', 'axe', 'arrow', 'quiver']);
hide(bors, ['spear', 'bow', 'axe', 'arrow', 'quiver']);
for (const f of [haldor, galen, lucian, corin, aaron, duke, sorin, george]) hide(f, ['sword', 'weapon', 'spear', 'shield', 'bow', 'crop', 'arrow', 'quiver']);
hide(tusker, ['sword', 'spear', 'shield', 'bow', 'crop', 'arrow', 'quiver']);
{ const ax = tusker.props?.axe ?? tusker.props?.weapon; if (ax) { ax.userData.hold = 'upright'; ax.visible = true; } }
{ const st = george.props?.staff; if (st) { st.userData.hold = 'upright'; st.visible = true; } }
const swordOf = f => f.props?.sword ?? f.props?.weapon;
const story = { id: 'broken-blocks-3-clip25', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Sun over Suncrown', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.sky + 3.0, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const lvl = p => ({ ...p, headRoll: 0, tilt: 0, headYaw: 0 });
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base: lvl(base), energy, kinds: ['adjust', 'glance'] }); return t => i(t); };
const SEED23 = f => 120 + (RING_I.includes(+f.name.slice(1)) && /^g\d/.test(f.name) ? 14 + +f.name.slice(1) : [haldor, galen, bors, null, ...LORDS_ALL].indexOf(f));      // (clip 23's idles: its cast's order)
const idle = Object.fromEntries(cast.map(f => { const i = live(SEED23(f), REST, f.name === 'tusker' ? .015 : .03); return [f.name, t => i(t + T23)]; }));
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
function figAt(fig, mark, Pf, base, t) { const y = mark.y ?? gA(mark.x, mark.z), r = A.resolve(fig, { x: mark.x, z: mark.z, yaw: mark.yaw, y }, base), q = Pf ? Pf.pose(t, r, r.q) : r.q; fig.visible = true; act(fig, { x: r.x, z: r.z, yaw: r.yaw, y }, t, { ...q, y }); return { r, q, y }; }
const stand = (fig, mark, base, t) => figAt(fig, mark, null, base, t);
const armKeys = (q, ks) => Object.fromEntries(ks.filter(k => q[k] !== undefined).map(k => [k, q[k]]));
const UPR = h => ({ ['arm' + h]: [.42, .1, 0], ['elbow' + h]: 1.25 });

// ================================================================== the altar, the line of lords, the ring: as clip 23 leaves them
const LINE_X = { corin: -6.0, lucian: -4.2, aaron: -2.4, duke: 2.4, sorin: 4.2, george: 6.0, tusker: 8.3 };
const ALTAR = { haldor: [0, .2], galen: [-1.5, .3], bors: [1.5, .3] };
const altarMark = n => { const w = W(...ALTAR[n]); return { x: w.x, z: w.z, yaw: SOUTH, y: ALT }; };
const RING_R = 12.4, RING_A = Array.from({ length: 12 }, (_, i) => ([-135, -90, -45, 0][Math.floor(i / 3)] + [-9, 0, 9][i % 3]) * PI / 180);
const headingOf = (dx, dz) => atan2(-dx, -dz);
const ringMark = i => { const a = RING_A[RING_I[i]], x = cos(a) * RING_R, z = sin(a) * RING_R, w = W(x, z); return { x: w.x, z: w.z, yaw: headingOf(-x, -z) }; };
const upOf = (f, i, stance = A.POSES.restStand) => { const s = SW.armed(f, stance, { toward: [.08 + .02 * (i % 3), 1, .12], extend: .98, blade: [0, 1, 0], side: 'R' }); return armKeys(s, ['armR', 'elbowR', 'wristR']); };
const hipOf = f => armKeys(A.carryArm(f, A.posesFor(f).restStand ?? A.POSES.restStand, 'hip'), ['armR', 'elbowR', 'wristR']);
const kitOf = {};
for (const g of [bors, ...guards]) { kitOf[g.name] = SW.swordKit(g, { hand: 'R', shield: true }); if (g.props?.shield) g.props.shield.visible = true; const sw = swordOf(g); if (sw) sw.visible = true; }
const UPK = Object.fromEntries(guards.map((f, i) => [f.name, upOf(f, i)]));
const HIPK = Object.fromEntries([...guards, bors, haldor].map(f => [f.name, hipOf(f)]));
const up = (f, base) => { const u = UPK[f.name]; return { ...base, armR: u.armR, elbowR: u.elbowR, ...(u.wristR ? { wristR: u.wristR } : {}) }; };
// the beat on the boards: clip 23's, copied (its STRIKE, WIND, swordArm, beatPose), so the ring goes on beating over the seam
const STRIKE = [1.25, -.95, .0, .8], WIND = [1.9, -.1, .2, .5], PERIOD = .55, lerpV = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const swordArm = (i, t, b0, ramp, REST) => {
  const off = (hash(i, 9) - .3) * .09, a = (.75 + .25 * hash(i, 10)) * ramp, tt = t - off, wind = lerpV(REST, WIND, Math.min(1, a));
  if (tt < b0 - .6) return REST; if (tt < b0 - .12) return lerpV(REST, wind, sm(b0 - .6, b0 - .12, tt));
  const u = (((tt - b0) / PERIOD) % 1 + 1) % 1;
  if (u < .12) return lerpV(STRIKE, lerpV(STRIKE, wind, .25), sm(0, .12, u)); if (u < .65) return lerpV(lerpV(STRIKE, wind, .25), wind, sm(.12, .65, u)); if (u < .78) return wind; return lerpV(wind, STRIKE, sm(.78, 1, u) ** 2);
};
const HIP = Object.fromEntries([bors, ...guards].map(f => [f.name, A.carryArm(f, A.posesFor(f).restStand ?? A.POSES.restStand, 'hip')]));
const restOf = f => { const c = HIP[f.name]; return Array.isArray(c.armR) && c.armR.length >= 3 && Number.isFinite(c.elbowR) ? [c.armR[0], c.armR[1], c.armR[2], c.elbowR] : [1.5, 0, .1, .3]; };
const beatPose = (f, i, t, b0, ramp) => { const sa = swordArm(i, t + T23, b0, ramp, restOf(f)), c = HIP[f.name]; return A.addPose(A.addPose(A.addPose(idle[f.name](t), kitOf[f.name].takes.braced), c.wristR !== undefined ? { wristR: c.wristR } : {}), { armR: [sa[0], sa[1], sa[2]], elbowR: sa[3] }); };
const tuskerHold = UPR(tusker.props?.axe?.parent === tusker.handL ? 'L' : 'R'), georgeHold = UPR(george.props?.staff?.parent === george.handL ? 'L' : 'R');
const POSE = {};
for (const f of LORDS_ALL) POSE[f.name] = (g, t) => { const w = W(LINE_X[f.name], LINE_Z), b = idle[f.name](t); stand(g, { x: w.x, z: w.z, yaw: NORTH }, f === tusker ? A.addPose(b, tuskerHold) : f === george ? A.addPose(b, georgeHold) : b, t); };
guards.forEach((g, i) => { POSE[g.name] = (f, t) => stand(f, ringMark(i), t < S.lift ? beatPose(f, RING_I[i], t, E23.BEAT0, 1) : up(f, A.addPose(idle[f.name](t), HIPK[f.name])), t); });      // (the bow up: every sword of the ring with it)
// from `army` on his two men stand half a step behind their lord, one at each side: the picture is Haldor's
const flank = (n, t) => { const m = altarMark(n); if (t >= S.army - 1e-6) { m.x += n === 'bors' ? .5 : -.5; m.z -= 1.4; } return m; };
POSE.bors = (g, t) => stand(g, flank('bors', t), t < S.lift ? beatPose(bors, 99, t, E23.BORS + .12, 1.1) : A.addPose(idle.bors(t), HIPK.bors), t);      // (once the bow goes up he stands at ease, his sword low at his hip)
POSE.galen = (g, t) => stand(g, flank('galen', t), idle.galen(t), t);

// ---- Haldor: the red bow of the tray in his right fist at the carry (as on the cast page), his head up, the crown whole
const TRAY = sets.tray;
const kit = makeBowKit({ scene });      // (B-29, 2026-12-22: redBow.js's dragon bow, bowKit.js; one size, held after Haldor is posed, update(t) with the clip's own time)
// (as in clip 24 the arm hangs and the bow is at his side; from E.RAISE it goes up over his head, chest out, and stays: clip 23's salute, BODY S7)
const PFH = G.perform(haldor, { fps: FPS });
{ stand(haldor, altarMark('haldor'), idle.haldor(0), 0); haldor.updateMatrixWorld(true); const sh = haldor.armR.getWorldPosition(V(0, 0, 0)), up = V(sh.x - .02, sh.y + 1.2, sh.z + .34), hand = { palm: 'fwd' }, HOLDF = Math.round((S.c1 + .2 - E.RAISE) * FPS), PROUD = { lean: -.02, spine: -.04, headPitch: -.06, twist: -.05 };
  PFH.add(E.RAISE, { R: [{ f: 0, rest: true }, { f: 14, world: up, ease: 'inout', hand }, { f: HOLDF, world: up, hand }], body: [{ f: -6, v: {} }, { f: 9, v: PROUD, ease: 'inout' }, { f: HOLDF, v: PROUD }], marks: { end: HOLDF }, frames: HOLDF }); }
const HIGH = { along: [-.45, .89, .05], back: [.76, .38, -.52] };      // (steeper than HOLD.sky: the bow stands clear over his head, not behind it)
const mixPose = (a, b, k) => ({ along: a.along.map((v, i) => v + (b.along[i] - v) * k), back: a.back.map((v, i) => v + (b.back[i] - v) * k) });
POSE.haldor = (g, t) => figAt(g, altarMark('haldor'), PFH, idle.haldor(t), t);

// ================================================================== which figures are in which shot
const RINGG = guards.map(g => g.name), LN = LORDS_ALL.map(f => f.name), TR = ['haldor', 'galen', 'bors'];
const VIS = { wide: [...TR, ...LN, ...RINGG], lift: ['haldor', 'bors'], army: [...TR, ...RINGG], sky: TR, fade: TR, c1: [], c2: [], c3: [] };
function bodiesAt(t) {
  const nm = shotAt(t).name, vis = new Set(VIS[nm] ?? []);
  for (const f of cast) f.visible = false; TRAY.group.visible = false;
  sets.bannersAt(t + T23);
  for (const n of vis) { const f = byName[n]; if (f) POSE[n]?.(f, t); }
  if (vis.has('haldor')) { kit.hold(haldor, mixPose(HOLD.carry, HIGH, sm(E.RAISE, E.RAISE + 14 / FPS, t))); kit.bow.update(t); } else kit.hide();
}

// ================================================================== the faces
const actors = { haldor, galen, bors, lucian, corin, aaron, duke, sorin, george, tusker };
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'joy', galen: 'joy', bors: 'joy', lucian: 'joy', corin: 'joy', aaron: 'joy', duke: 'joy', sorin: 'joy', george: 'joy', tusker: 'joy' },
  beats: [{ who: 'haldor', t: S.lift + .05, emotion: 'resolve', amount: .5, look: () => headOf(haldor).add(V(0, .3, 6)) }, { who: 'haldor', t: E.RAISE + .6, emotion: 'joy', amount: .75, look: () => headOf(haldor).add(V(0, .5, 6)) }, { who: 'haldor', t: S.sky + .1, emotion: 'resolve', amount: .5, look: () => headOf(haldor).add(V(0, .5, 6)) }, { who: 'haldor', t: S.sky + 2.4, emotion: 'smile', amount: .85, look: () => headOf(haldor).add(V(0, .4, 6)) }, { who: 'bors', t: S.lift + .2, emotion: 'joy', amount: .8 }, { who: 'galen', t: S.sky + .1, emotion: 'smile', amount: .8, look: () => headOf(haldor) }],
  lines: [] });
const FACES = { wide: [], lift: ['haldor', 'bors'], army: TR, sky: TR, fade: TR, c1: [], c2: [], c3: [] };
function applyFaces(t, names) { const on = names.filter(n => actors[n]?.visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); }

// ================================================================== the lenses
// `wide`: clip 23's own last lens (its crane: up .45 m/s, in .2 m/s, on the altar) carried on without a cut in its path, and then turning slowly round the bluff to the east
const wideCam = t => { const k = sm(0, S.lift + .6, t), az = lerp(0, 34, k) * PI / 180, r = 26 - .2 * (E23.WIDE + t), dy = sm(0, S.lift, t);
  return { pos: P(sin(az) * r, PY + 6.8 + .45 * (E23.WIDE + t), cos(az) * r), look: P(0, PY + 2.4 - .7 * dy, 0), fov: 46, roll: 0 }; };
// `lift`: before him at the waist; as the bow goes up the lens looks up after it and goes down and back, so he grows
const HX = ALTAR.haldor[0], HZ = ALTAR.haldor[1];
const liftCam = t => { const k = sm(E.RAISE - .05, E.RAISE + .75, t), n = sm(E.RAISE + .5, S.army, t); return { pos: P(HX - lerp(.9, .8, k), ALT + lerp(1.25, .4, k), HZ + lerp(2.7, 3.3, k) - .35 * n), look: P(HX - .12, ALT + lerp(1.2, 1.95, k), HZ), fov: lerp(50, 43, k), roll: 0 }; };
// `army`: before him and high, coming down and in: Haldor with the bow over his head, and at his back the hosts of all the realms, their swords up
const armyCam = t => { const k = sm(S.army - .5, S.sky + .5, t); return { pos: P(HX + lerp(2.3, 1.2, k), ALT + lerp(3.3, 2.5, k), HZ + lerp(4.6, 3.4, k)), look: P(HX + .1, ALT + lerp(1.55, 1.85, k), HZ), fov: 44, roll: 0 }; };
// `sky`: CAM S4 `hero`, close at his feet, Haldor and the bow filling the sky, a slow arc round him and in; it goes on through the fade.
const skyCam = t => { const k = clamp((t - S.sky) / (S.c1 - S.sky)), a = lerp(9, 30, k) * PI / 180, d = lerp(3.35, 2.8, k); return { pos: P(HX + sin(a) * d, ALT + .42, HZ + cos(a) * d), look: P(HX - .04, ALT + 1.93, HZ), fov: 41, roll: 0 }; };
const CAMS = { wide: wideCam, lift: liftCam, army: armyCam, sky: skyCam, fade: skyCam, c1: wideCam, c2: wideCam, c3: wideCam };
const shots = SHOTS.map(shot => ({ ...shot, ...(shot.name === 'army' ? { lens: { focus: 5.2, aperture: .004 } } : {}), cam: (t, k) => { if (stage.camera.near !== .3) { stage.camera.near = .3; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));
const SUBJ = { wide: [], lift: [haldor], army: [haldor], sky: [haldor], fade: [haldor], c1: [], c2: [], c3: [] };
const CLOSE = ['lift', 'sky', 'fade'];
const SUN_GOLD = { dir: [-.5, .36, .6], color: '#ffc884', intensity: 1.9, shadow: .9, soft: .05 };
const SUN_LOW = { dir: [-.5, .2, .6], color: '#ff9a52', intensity: 1.7, shadow: .9, soft: .05 };      // (the sun going down: lower and redder for the last shots)
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: sh.name === 'wide' ? SUN_GOLD : SUN_LOW, subject: SUBJ[sh.name], sources: sets.lightSources, close: CLOSE.includes(sh.name), exposure: sh.name === 'wide' ? 1.1 : 1.2 } })));
// the six realms' hosts round the bluff (B-32, 2026-12-21: suncrownHost.js, one module for clips 1 and 22-25: the same army stands there all day)
const host = await createSuncrownHost({ stage, scene, sets, makeFigure: mk });
const directors = { suncrown: t => { bodiesAt(t); applyFaces(t, FACES[shotAt(t).name] ?? []); sets.light(); host.at(t + T23, { raise: E23.BEAT0, pump: [[E23.BEAT0 + 1.2, T23 + END]] }); }, cards: t => { host.hide(); for (const f of cast) f.visible = false; kit.hide(); sets.light(); } };

// ---- the fade to black, and the cards (cream, a shadow, no box, over black; each fades in .5 s and out .45 s: episode 4's clip 36, episode 3's own style)
const SER = (px, it = false) => `${it ? 'italic ' : ''}${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
const CARDS = {
  c1: [[SER(44, true), '651 BC \u00b7 Suncrown Bluff', 330], [CJK(34), '公元前六五一年 · 葵丘', 390]],
  c3: [[SER(42, true), 'Next time: Episode 4 \u00b7 The Exiled Hegemon', 330], [CJK(34), '下集预告：第四集 · 流亡霸主', 392]],
};
const LEN = Object.fromEntries(SHOTS.map((s, i) => [s.name, (SHOTS[i + 1]?.at ?? END) - s.at]));
/** the lesson (episode 2's endCard, clip26.js: the English wrapped over the Chinese, 40 px Georgia over 30 px YaHei, cream with a shadow, 0.5 s in and 0.4 s out, on black) */
function lessonCard(ink, t) {
  ink.fillStyle = '#000'; ink.fillRect(0, 0, 1280, 720);
  const { at, len } = CARD_LESSON; if (t < at || t > at + len + .02) return;
  const a = clamp(Math.min((t - at) / .5, (at + len - t) / .4)), W = 1280, H = 720, maxW = 1180;
  ink.save(); ink.globalAlpha = a; ink.textAlign = 'center'; ink.textBaseline = 'alphabetic'; ink.fillStyle = '#f3e7c8'; ink.shadowColor = 'rgba(0,0,0,.6)'; ink.shadowBlur = 6;
  const SERIF = SER(40), CJKF = CJK(30);
  const wrap = (text, font) => { ink.font = font; const words = text.split(' '), lines = []; let cur = ''; for (const w of words) { const tryIt = cur ? cur + ' ' + w : w; if (ink.measureText(tryIt).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tryIt; } if (cur) lines.push(cur); return lines; };
  let y = H * .44; for (const raw of LESSON.en.split('\n')) for (const line of wrap(raw, SERIF)) { ink.font = SERIF; ink.fillText(line, W / 2, y); y += 52; }      // (the two sentences are the two lines, by hand: "you." alone on a third line was the user's eye)
  y += 14; ink.font = CJKF; for (const line of wrap(LESSON.zh.replace(/([，。])/g, '$1 '), CJKF)) { ink.fillText(line.trim().replace(/([，。]) /g, '$1'), W / 2, y); y += 42; }
  ink.restore();
}
function overlay(ink, t, shot) {
  const n = shot?.name;
  if (n === 'fade') { ink.fillStyle = `rgba(0,0,0,${clamp((t - S.fade) / LEN.fade)})`; ink.fillRect(0, 0, 1280, 720); return; }
  if (n === 'c2') { lessonCard(ink, t); return; }
  const card = CARDS[n]; if (!card) return;
  ink.fillStyle = '#000'; ink.fillRect(0, 0, 1280, 720);
  const k = clamp(Math.min((t - S[n]) / .5, (S[n] + LEN[n] - t) / .45)); if (k <= 0) return;
  ink.save(); ink.globalAlpha = k; ink.textAlign = 'center'; ink.textBaseline = 'alphabetic'; ink.fillStyle = '#f3e7c8'; ink.shadowColor = 'rgba(0,0,0,.6)'; ink.shadowBlur = 6;
  for (const [font, text, y] of card) { ink.font = font; ink.fillText(text, 640, y); }
  ink.restore();
}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 325, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, haldor, bors, galen, guards, bodiesAt, kit, host, UPK, wideCam, skyCam } });
