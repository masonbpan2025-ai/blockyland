import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route, timed } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { framedShot, pushIn, shotKind, twoSharp } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets } from './clip01/sets.js';
import { E, END, FPS, FRAMES, LINES, LABELS, S, SHOTS } from './clip01/timeline.js';
import { MIX, makeSound } from './clip01/sound.js';
import { flashCast, flashCrowds, flashScenes } from './clip01/flash.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 1 (I.1, "The Emperor's seal"), the speed process, 2026-12-09. Every moment is its skill's: the lenses camera-shots' (frameFor and shotKind('closeUp'), twoSharp, a pushIn on every hold),
// the faces facial-acting's (faceScript: S6 a ruler and his messenger, S3 the dialogue's two-shot and the listener's own beat), the bodies body-acting's (route walks, a living idle, a seated pose),
// the arms arm-gestures' (armActingMoves.js Act IV: pickUp / putDown with the carry [.02, -.5, .5]; the stamp is putDown on the wax, the armload set down is putDown with both arms), the light
// cinematic-look's natural (an interior at grey dawn, its sources declared). Nothing here types an arm angle or drives a pose by a loop.
const sets = await makeSets();
const { stage, scene, at, F } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const SOUTH = PI;
const yawTo = (from, to) => Math.atan2(-(to[0] - from[0]), -(to[1] - from[1]));
const P = (x, y, z) => V(...at('eastPalace')(x, y, z));
const W2 = (x, z) => { const [wx, , wz] = at('eastPalace')(x, 0, z); return [wx, wz]; };
const M = (x, z, yaw, y = F) => ({ ...(([wx, wz]) => ({ x: wx, z: wz }))(W2(x, z)), yaw, y });

// ================================================================== the cast (cast.html's figures, made by the same calls)
const [ilian, herald] = await Promise.all([K.makeFigure('emperorIlian', { name: 'ilian' }), K.makeFigure('herald', { name: 'herald' })]);
// B-28: the flashes' people (clip01/flash.js: Aaron and a second Herald for the toss, three villagers, Vira and her two) and crowds (the hamlet, the raiders, Chu's host)
const FC = await flashCast(), crowds = await flashCrowds(scene);
const cast = [ilian, herald, ...FC.list];
const story = { id: 'broken-blocks-2-clip01', subsEndAtCut: true, title: '东都', englishTitle: 'The Emperor\'s seal', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.news3 + 1.0, duration: END, fps: FPS, lines: LINES, labels: LABELS };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q); // (the director reads a body's height from its pose keys)
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .05, spine: .05, headPitch: .03 });
const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const idle = { ilian: live(61, REST, .035), herald: live(62, REST, .05) };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
const CARRY = [.02, -.5, .5]; // (armActingMoves.js: CARRY = [.02, -.5, .5], where a hand carries a thing)
const FL = flashScenes({ cast: FC, crowds, act, P, F, headOf, handOf, CARRY, decree: sets.decree, scene });

// ================================================================== Ilian: seated at his desk, stamping (armActingMoves.js Act IV: putDown on the wax, from the carry; the signet is the thing in his fist)
const SEAT = M(68.2, -36.55, SOUTH), SEAT_Y = F + .5;
const WAX = sets.SHEET_AT.map(([x, z]) => P(x, F + .765 + .09, z)); // (the hand's middle when the signet's face is on the wax)
const pI = G.perform(ilian);
G.hold(pI, 0, 'R', { arm: CARRY });                                        // (the signet in his fist, at the carry: armActingMoves.js 133, G.hold before a gesture)
const s1 = pI.add(E.STAMP1, G.putDown(ilian, { side: 'R', at: WAX[0], from: { arm: CARRY }, lean: .08 }));
G.hold(pI, S.seal1, 'R', { arm: CARRY });                                  // (picked up again on the cut)
const s2 = pI.add(E.STAMP2, G.putDown(ilian, { side: 'R', at: WAX[1], from: { arm: CARRY }, lean: .08 }));
G.hold(pI, S.seal2, 'R', { arm: CARRY });
const s3 = pI.add(E.STAMP3, G.putDown(ilian, { side: 'R', at: WAX[2], from: { arm: CARRY }, lean: .08 }));
const DOWNS = [s1.down, s2.down, s3.down];
function ilianAct(t) {
  const q = idle.ilian(t);
  act(ilian, SEAT, t, pI.pose(t, SEAT, { ...q, sit: true, seat: SEAT_Y, lean: .03, spine: .04, headPitch: .05 + (q.headPitch ?? 0) * .3, y: F }));
}

// ================================================================== the Herald: in at the door with his armload, to the pile, both hands set it down (putDown, each arm), round to the desk
const PL = sets.PILE, HP = [66.6, -35.85], ST = [68.2, -34.75];
// (the user's note, 2026-12-14, "clip 1 started with camera on the stone": he starts on the door's sill, not 2 m outside it, so the hall's lens can hold him and Ilian from inside the room)
const R1 = route(timed(E.WALK, E.ARRIVE, [[68.2, -33.25], [67.3, -34.7], HP].map(p => W2(...p)), { yaw: yawTo(HP, [PL.x, PL.z]) }), { leg: herald });
const R2 = route(timed(E.GO, E.AT_DESK, [HP, [67.05, -35.0], [67.65, -34.7], ST].map(p => W2(...p)), { yaw: yawTo(ST, [68.2, -36.55]) }), { leg: herald });
const pH = G.perform(herald);
G.hold(pH, 0, 'R', { arm: CARRY }); G.hold(pH, 0, 'L', { arm: CARRY });    // (an armload in both arms)
const right = yaw => [Math.cos(yaw), -Math.sin(yaw)], toward = [(HP[0] - PL.x), (HP[1] - PL.z)], tl = Math.hypot(...toward);
const hy = yawTo(HP, [PL.x, PL.z]), rt = right(hy);
const onTop = side => P(PL.x + toward[0] / tl * .22 + (side === 'R' ? 1 : -1) * rt[0] * .1, PL.top + .07, PL.z + toward[1] / tl * .22 + (side === 'R' ? 1 : -1) * rt[1] * .1);
const dR = pH.add(E.DUMP, G.putDown(herald, { side: 'R', at: onTop('R'), from: { arm: CARRY }, lean: .06 }));
const dL = pH.add(E.DUMP, G.putDown(herald, { side: 'L', at: onTop('L'), from: { arm: CARRY }, lean: .06 }));
const HERALD_PILE = M(HP[0], HP[1], hy), HERALD_DESK = M(ST[0], ST[1], yawTo(ST, [68.2, -36.55]));
function heraldAct(t) {
  let w;
  if (t < E.ARRIVE) w = R1(t); else if (t < E.GO) w = HERALD_PILE; else if (t < E.AT_DESK) w = R2(t); else w = HERALD_DESK;
  const q = pH.pose(t, w, { ...idle.herald(t), y: F });
  act(herald, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y: F }, t, q);
}

// ================================================================== the things: the signet in the fist, the wax from each stamp, the armload carried and set on the pile (armActingMoves.js `things`: at the hand, then where it is set down)
const UP = new T.Quaternion(), qy = y => new T.Quaternion().setFromAxisAngle(V(0, 1, 0), y);
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
function things(t) {
  sets.signet.visible = true; sets.signet.position.copy(handOf(ilian, 'R')); sets.signet.quaternion.copy(qy(ilian.rotation.y));
  sets.waxes.forEach((w, i) => { w.visible = t >= DOWNS[i]; });
  const a = sets.armload;
  if (t < dR.down - .05) { a.visible = true; a.position.copy(handOf(herald, 'R').lerp(handOf(herald, 'L'), .5)); a.quaternion.copy(qy(herald.rotation.y)); }
  else { a.visible = true; const k = smooth(dR.down - .05, dR.down + .25, t); a.position.copy(handOf(herald, 'R').lerp(handOf(herald, 'L'), .5)); a.position.lerp(P(PL.x + toward[0] / tl * .12, PL.top + .04, PL.z + toward[1] / tl * .12), k);
    a.quaternion.copy(qy(herald.rotation.y)).slerp(sets.FLAT.clone().premultiply(qy(hy)), k); }
}

// ================================================================== faces (facial-acting: S6 a ruler and his messenger, S3 a dialogue: the speaker's line, the listener's own beat)
const actors = { ilian, herald, aaron: FC.aaron, heraldB: FC.heraldB, villager0: FC.run0, villager1: FC.run1, villager2: FC.run2, vira: FC.vira, chu1: FC.chu1, chu2: FC.chu2 };
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { ilian: 'neutral', herald: 'resolve', ...FL.opening },
  beats: [
    { who: 'ilian', t: .15, emotion: 'neutral', amount: 1, look: () => WAX[0] },
    { who: 'herald', t: E.WALK + .2, emotion: 'resolve', amount: .5, look: () => P(PL.x, PL.top, PL.z) },
    { who: 'herald', t: E.DUMP + .2, emotion: 'grief', amount: .35, look: () => P(PL.x, PL.top, PL.z) },
    { who: 'ilian', t: E.NEWS - .5, emotion: 'notice', amount: .5, look: () => headOf(herald) },
    { who: 'ilian', t: E.NEWS + 3.3, emotion: 'grief', amount: .55, look: () => headOf(herald) },
    { who: 'ilian', t: E.NEWS + 8.2, emotion: 'doubt', amount: .45, look: () => headOf(herald) },
    { who: 'herald', t: E.NEWS + 10.8, emotion: 'grief', amount: .5, look: () => headOf(ilian) },
    { who: 'ilian', t: E.SEAL - .35, emotion: 'grief', amount: .55, look: () => WAX[1] },
    { who: 'ilian', t: E.SEAL + 2.75, emotion: 'resolve', amount: .35, look: () => headOf(herald) },
    { who: 'ilian', t: E.SEAL + 5.0, emotion: 'grief', amount: .5, look: () => WAX[2] },
    ...FL.beats,
  ],
  lines: [{ ...LINES[0], to: 'ilian', emotion: 'alarm', amount: .55, after: 'grief' }, { ...LINES[1], emotion: 'grief', amount: .5, after: 'grief' }] });
const FACES = { hall: ['ilian', 'herald'], dump: ['ilian', 'herald'], news1: ['herald', 'ilian'], news2: ['ilian', 'herald'], news3: ['ilian', 'herald'], seal1: ['ilian', 'herald'], seal2: ['ilian', 'herald'], ...Object.fromEntries(Object.entries(FL.shots).map(([k, v]) => [k, v.faces])) };
// (the skills-fix round's tilt follow-up, 2026-12-14: a head's roll held within 10 degrees, the rule clips 15 and 16 keep by clamping the head's own roll. Here the roll that is held is
//  the eye line's against the horizontal, so a roll the neck or the body carries (a sprawl, a lunge, a recoil) is held too: the head's own roll is turned back by what is over.)
const ROLL_MAX = 10 * Math.PI / 180, _hr = new T.Vector3(), _hq = new T.Quaternion();
const eyeRoll = h => { _hr.set(1, 0, 0).applyQuaternion(h.getWorldQuaternion(_hq)); return Math.asin(Math.max(-1, Math.min(1, _hr.y))); };
function holdRoll(h) { for (let i = 0; i < 3; i++) { const r = eyeRoll(h), over = r - Math.max(-ROLL_MAX, Math.min(ROLL_MAX, r)); if (Math.abs(over) < .003) return; const z0 = h.rotation.z; h.rotation.z = z0 - over; if (Math.abs(eyeRoll(h)) > Math.abs(r)) h.rotation.z = z0 + over; } }
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); for (const n of on) if (actors[n].head) holdRoll(actors[n].head); }

// ================================================================== the scene, shot by shot
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
function pose(name, t) { const fl = FL.shots[name]; if (fl) { fl.pose(t); return; } FL.off(); sets.update(t); ilianAct(t); heraldAct(t); things(t); }   // (a flash poses only its own people: the director hides the rest)
const scene_ = () => t => { const n = shotAt(t).name; pose(n, t); applyFaces(t, FACES[n] ?? []); };
const directors = { keep: scene_() };

// ================================================================== the lenses: the camera skill's own calls (CAMERA_SHOTS; the pattern clips 12 and 16 now use; the skills-fix round, 2026-12-14)
// Every lens is framedShot / frameFor with a shotKind, solved on the figures as the film poses them (cineShots.js 145, 197); every hold moves (pushIn, 8 % a second on a face, 5 % on two: section 12).
// One subject: no lens of the clip's own, so the look rig gives it its lens, focused on the face (cineLook.js 988, 1047-1059; B-36). Two: twoSharp (cineShots.js 486, as CAMERA S15
// cameraShotsFight.js 210). A group: fewSharp (cineCrowdShots.js 94, as armyRushBattleFocus.js 30). No `fixed`, `sharpOn` or `deep` (f/8) any more.
// The side a lens stands on is the bearing the speed build's lens stood on inside the hall (`bearing`), unless the shot asks for another (news3, seal1).
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); pose(shotAt(t).name, t); } return c(t, k); }; };
const LENSES = [];
const framed = (what, subject, keys, { from, rate = .08, arc = 0, ease = true } = {}) => lazy(() => {
  const c = framedShot({ pose: t => pose('x', t), subject, keys, ease });
  LENSES.push({ what, keys: c.keys.map(q => ({ t: +q.of.toFixed(2), pos: q.c.pos.toArray().map(v => +v.toFixed(2)), size: +q.c.fit.size.toFixed(2), dist: +q.c.fit.dist.toFixed(2), short: q.c.fit.short })) });
  console.info('clip01 lens', what, JSON.stringify(LENSES.at(-1).keys));
  return pushIn(c, { from, rate, arc });
});
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const bearing = (fromXZ, yaw, camXZ) => { const f = [-Math.sin(yaw), -Math.cos(yaw)], r = [-f[1], f[0]], d = [camXZ[0] - fromXZ[0], camXZ[1] - fromXZ[1]]; return Math.atan2(d[0] * r[0] + d[1] * r[1], d[0] * f[0] + d[1] * f[1]) * 180 / PI; }; // (frameFor's `side`, degrees from the front)
const DESK = [68.2, -35.65];  // (the middle between his seat and where the Herald stands to speak)
// (the tilt follow-up, 2026-12-14: a close-up's Dutch tilt is the closeUp kind's 10 degrees (cineShots.js 560), turned against the head where the head leans the lens's way (tilt: -10),
//  so the picture never adds the two: before, the duke's sprawl and the lens leaned the same way, 21-34 degrees in the picture)
// hall (the user's note, 2026-12-14: "clip 1 started with camera on the stone"; the lead's frames: cobble and stone from 0.00 to 1.00 s, a dark post at 1.50). It was framedShot's
// fit from the desk at side -72 (toward x 71.5, z -34.6), size .55: the fit's distance put the lens 1-2 m inside the hall's east wall and its path came out of the wall at 1.2 s. Now the
// same side of Ilian and the same group hold, from where the room allows. The room is too small for a lens inside it to hold the two without a wide angle (the first try, from its
// south-east corner, had the Herald 1.8 m off at the picture's edge, his head cut; the second, 0.4 m outside the door, had his back filling a third of the picture): the lens stands
// 2.4 m outside the door's opening, off its east jamb, and looks north-west through it, the jamb 10 degrees outside the picture's right edge and the lintel above it. Ilian at his desk faces it from his front-left; the Herald steps over the sill away from it and goes to the pile. It is
// at a standing eye's height and looks at the middle of where the two heads go through the shot (sampled every .2 s, the hall posed at each time as framedShot does), its fov just wide
// enough for both with 12 degrees to spare at each side, pushed in 5 % a second (pushIn's formula).
const hallLens = lazy(() => {
  const y = F + 1.75, walls = [sets.solidAt(71.2, y, -30.6), sets.solidAt(70.2, y, -33.5), sets.solidAt(69.6, y, -33.5)];   // (the lens's place and the door's opening in front of it: air)
  const pos0 = P(71.2, y, -30.6), from = S.hall, len = 3.0, RATE = .05, HALF_V = 16 / 9;
  const heads = []; for (let t = from; t <= from + len + 1e-6; t += .2) { pose('x', t); heads.push({ t, a: headOf(ilian), b: headOf(herald) }); }
  const yawOf = (p, q) => Math.atan2(q.x - p.x, q.z - p.z);
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  let aim = yawOf(pos0, heads[0].a.clone().lerp(heads[0].b, .5)), look = null, posAt = null, half = 0;
  for (let pass = 0; pass < 3; pass++) {
    look = pos0.clone().add(V(Math.sin(aim) * 3, 0, Math.cos(aim) * 3)); look.y = F + 1.57;   // (level with the middle of the Herald from his head to his waist at his nearest: at 1.35 his head was cut by the top)
    posAt = t => look.clone().add(pos0.clone().sub(look).divideScalar(1 + RATE * Math.max(0, t - from)));
    const angs = heads.flatMap(h => [h.a, h.b].map(q => wrap(yawOf(posAt(h.t), q) - aim)));
    const lo = Math.min(...angs), hi = Math.max(...angs); aim = wrap(aim + (lo + hi) / 2); half = (hi - lo) / 2 + 12 * PI / 180;
  }
  const fov = Math.max(32, 2 * Math.atan(Math.tan(half) / HALF_V) * 180 / PI);   // (at least 32 degrees high: the Herald head to waist at his nearest)
  console.info('clip01 hall lens', JSON.stringify({ walls, pos0: pos0.toArray().map(v => +v.toFixed(2)), look: look.toArray().map(v => +v.toFixed(2)), fov: +fov.toFixed(1) }));
  LENSES.push({ what: 'hall', walls, pos0: pos0.toArray(), fov });
  return t => ({ pos: posAt(t), look: look.clone(), fov, roll: 0 });
});
const CAMS = {
  // hall: a group hold by framedShot on the two (the Herald walking in: a key on his way and one at the pile), pushed in 5 % a second; twoSharp on the two
  hall: twoSharp(hallLens, ilian, herald),
  // dump: the Herald at the pile, his armload going down (fewSharp on him, as before)
  dump: few(framed('dump', herald, [{ t: E.DUMP + .4, ...shotKind('free'), size: .5, height: 'chest', fov: 50, facing: yawTo(HP, [71.4, -34.3]), side: 0, x: -.1 }], { from: S.dump, rate: .05 }), [herald]),
  // news1: FACIAL S3 "she speaks" (facialActingFilm.js 284-285: the speaker past the listener's shoulder), the Herald by framedShot and shotKind('closeUp'), level
// (the tilt sweep, 2026-12-15, PARITY_ROUND.md item 6: CAMERA_SHOTS.md, a roll "in the chaos of a battle, never in calm dialogue": every talking face here level (tilt 0), its push kept; the raid flash keeps its tilts, clip01/flash.js)
  news1: framed('news1', herald, [{ t: S.news1 + 1.2, ...shotKind('closeUp'), size: 1.35, height: 'eye', tilt: 0, fov: 30, side: 32, x: -.12 }], { from: S.news1, rate: .06 }),
  // news2: FACIAL S3 the listener's own beat: his close-up (frameFor closeUp, as the speed build), no lens of its own
  news2: framed('news2', ilian, [{ t: S.news2 + .5, ...shotKind('closeUp'), size: 1.15, side: 'frontLeft', height: 'chest', headroom: .1, tilt: 0 }], { from: S.news2, rate: .08 }),
  // news3: "the two of them" (FACIAL S6 two of different rank, CAMERA S15 twoSharp over a frameFor two-shot: cameraShotsFight.js 188, 210): shotKind('twoShot') at the eyes' height, square to the line between them, so both faces are in the picture
  news3: twoSharp(framed('news3', [ilian, herald], [{ t: S.news3 + .5, ...shotKind('twoShot'), size: 1.15, height: 'chest', facing: SOUTH, side: -72 }], { from: S.news3, rate: .05 }), ilian, herald),
  // seal1: his own line while he stamps: his face from the front, the hand and the wax inside (frameFor's `also`)
  seal1: framed('seal1', ilian, [{ t: E.STAMP2 + .3, ...shotKind('closeUp'), size: 1.25, side: 'frontLeft', height: 'waist', tilt: 0, also: [WAX[1]] }], { from: S.seal1, rate: .08 }),
  ...Object.fromEntries(Object.entries(FL.shots).map(([k, v]) => [k, v.cam])),   // (B-28: each flash's lens is its test scene's own: clip01/flash.js)
  seal2: framed('seal2', ilian, [{ t: S.seal2 + .5, ...shotKind('closeUp'), size: 1.5, side: 'frontRight', height: 'chest', tilt: 0 }], { from: S.seal2, rate: .08 }),
};
const shots = SHOTS.map(shot => ({ ...shot, cam: CAMS[shot.name] }));

// ---- the light: cinematic-look's natural over the hall's own light (grey dawn, the door and the torches declared as its sources); each close shot names its subject
const rig = createLookRig(stage, { default: 'natural' });
const SUBJECT = { hall: [ilian, herald], dump: herald, news1: herald, news2: ilian, news3: [ilian, herald], seal1: ilian, seal2: ilian };
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: FL.shots[sh.name] ? { name: 'natural', subject: FL.shots[sh.name].subject } : { name: 'natural', subject: SUBJECT[sh.name], sources: sets.lightSources } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 201, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t, FL.shots[shotAt(t).name]?.key ?? 'eastKeep'), directors, soundtrack, wavBase64, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, FL, FC, crowds, ilian, herald, pI, pH, s1, s2, s3, dR, dL, WAX, HERALD_DESK } });
