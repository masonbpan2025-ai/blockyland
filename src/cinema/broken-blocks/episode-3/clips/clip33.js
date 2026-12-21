import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { framedShot, pushIn, shotKind } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { placeAt3 } from '../sets.js';
import { flashPockets } from '../pockets.js';
import { propped, PROP as SICK_LIE, ST } from './clip26/sickroom.js';
import { makeSets, F } from './clip33/sets.js';
import { createCanyon } from './clip33/canyon.js';
import { E, END, FPS, FRAMES, LINES, PH, S, SHOTS } from './clip33/timeline.js';
import { MIX, makeSound } from './clip33/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 33 (VI.3, "The Last Word"; PLAN row 29; R48; the episode's last clip), the speed process, 2026-12-17: inside the sealed bedchamber, Haldor slumped against the door; the maid whispers down through the hatch
// (ep3-maid) and under "sealed every door with brick" the bricks flash (clip 32's wall); he stares at the dent in the buckle and sees the canyon arrow again (a flash: ARCHERY S2 `slow` and `hit2`, as episode 2's clip 7 made it);
// his hand goes over his eyes (ARM G5); ep3-death, with three flashes of Galen in his sickbed (clips 27-28's room); CAMERA S14 `last`; the fist opens and the buckle falls into the bar of moonlight (BODY `dropPath`,
// CAMERA S22 slow); the END card. Every shot is marked (clip33/ANNOTATED_STORY.md, `Mark` column). Clip 32's world (clip 1's chambers) with Galen's sickroom and episode 2's gorge added, all imported and never edited.
const sets = await makeSets();
const { stage, scene, at } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const EAST = -PI / 2, WEST = PI / 2;
const P = (x, y, z) => V(...at(x, y, z));
const W2 = (x, z) => placeAt3('chambers', x, z);
const M = (x, z, yaw, y = F) => { const [wx, wz] = W2(x, z); return { x: wx, z: wz, yaw, y }; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const qy = y => new T.Quaternion().setFromAxisAngle(V(0, 1, 0), y);

// ================================================================== the cast (cast.html's figures, made by the same calls)
const [haldor, maid, yorick, slythe, kaelen, galenOld, haldorY, galenY] = await Promise.all([K.makeFigure('haldorOld', { name: 'haldor' }), K.makeFigure('palaceMaid', { name: 'maid' }), K.makeFigure('yorick', { name: 'yorick' }), K.makeFigure('slythe', { name: 'slythe' }),
  K.makeFigure('kaelen', { name: 'kaelen' }), K.makeFigure('galenOld', { name: 'galen' }), K.makeFigure('haldor', { name: 'haldorY' }), K.makeFigure('galen', { name: 'galenY' })]);
for (const f of [haldor, maid, yorick, slythe, kaelen, galenOld, galenY]) K.robeWalking(f);
if (slythe.props?.key) slythe.props.key.visible = false;
const cast = [haldor, maid, yorick, slythe, kaelen, galenOld, haldorY, galenY];
const story = { id: 'broken-blocks-3-clip33', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Last Word', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.last + 2.0, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
let tNow = 0;
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .04, spine: .04, headPitch: .02 });
const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
const CARRY = [.02, -.5, .5];
// propped() seats the hips .56 above the figure's origin (a seat at a bed's height, the origin on the floor): lowered to hip m above the origin for a man on the floor
const sitAt = (fig, o, hip = .56) => { const p = propped(fig, o); p.crouch += .56 - hip; return p; };                                          // (armActingMoves.js: where a hand carries a thing)

// ================================================================== the buckle in his right fist (clip 1's `takeBuckle`: the four plates of the figure's own belt buckle, off the belt)
const buckle = (() => {
  const belt = haldor.props.buckle, names = ['gold buckle', 'buckle emerald', 'arrow dent rim', 'arrow dent'], g = new T.Group(), parts = names.map(n => belt.getObjectByName(n)).filter(Boolean), c = parts[0].position.clone();
  for (const p of parts) { const q = p.clone(); q.position.sub(c); g.add(q); p.visible = false; }
  g.traverse(o => { o.castShadow = true; }); scene.add(g); return g;
})();

// ================================================================== Haldor: slumped against the door (propped's sitter on the floor: his back to the oak, his legs along the boards), the buckle in his right fist (ARM G5 on the left: the hand over the eyes)
const HW = M(-6.22, -1.38, WEST);                                       // (he faces the room; the door's inner face is x -6.0)
const idleH = live(71, REST, .035);
const pH = G.perform(haldor);
G.hold(pH, 0, 'R', { arm: CARRY });
const SHADE_AT = P(-10.5, F + .9, -1.6);
const mShade = pH.add(E.SHADE, G.shade(haldor, { side: 'L', at: SHADE_AT, hold: 120 }));      // ARM G5: flat at the brow, the elbow out and up; it stays over his eyes into the start of the line
function haldorAct(t) {
  const q = idleH(t), br = .012 * Math.sin(t * 1.7), sob = .01 * Math.sin(t * 5.3) * smooth(E.SHADE, E.SHADE + 1, t);
  const base = { ...REST, ...q, ...sitAt(haldor, { lean: -.04 + br, spine: .17, headPitch: -.36 + sob, headRoll: .07 }, .13), y: F };
  act(haldor, HW, t, pH.pose(t, { ...HW, y: F }, base));
}
// the buckle: in his fist until the fist opens (E.SLIP), then dropPath's fall (8 frames) onto the stone, turned on to its flat as it lands
const FLAT = qy(HW.yaw).multiply(new T.Quaternion().setFromAxisAngle(V(1, 0, 0), PI / 2));
let dropFn = null, dropQ0 = null;
function buckleAt(t) {
  const inHand = handOf(haldor, 'R').add(V(0, .03, 0)), q0 = qy(haldor.rotation.y);
  if (t < E.SLIP) { buckle.position.copy(inHand); buckle.quaternion.copy(q0); dropFn = null; buckle.visible = true; return; }
  if (!dropFn) {
    haldorAt(E.SLIP); const p0 = handOf(haldor, 'R').add(V(0, .03, 0)), q = qy(haldor.rotation.y); dropQ0 = q.clone();
    dropFn = A.dropPath({ from: { pos: p0, quat: q }, at: E.SLIP, ground: F + .012, dir: [-1, .15], frames: 8, far: .3, fps: FPS });
  }
  const d = dropFn(t); if (!d) { buckle.position.copy(inHand); buckle.quaternion.copy(q0); return; }
  buckle.position.copy(d.pos); buckle.quaternion.copy(dropQ0).slerp(FLAT, smooth(0, 1, clamp((t - E.SLIP) * FPS / 8))); buckle.visible = true;
}
const haldorAt = t => haldorAct(t);

// ================================================================== the maid: in the corridor, her face at the hatch (the hatch is the wall cell x -6, z 3, y F+1: sets.js chambers), looking in and down
const MW = M(-4.62, 3.5, WEST);
const idleM = live(91, A.addPose(A.POSES.restStand, { lean: .05, spine: .03, headPitch: -.1 }), .06);
const maidAct = t => act(maid, MW, t, { ...REST, ...idleM(t), lean: .06, headPitch: -.12, y: F });

// ================================================================== the three, for the flash of the bricks: in a line before the finished wall (clip 32's last shot)
const LINEX = -3.3, LINEZ = { kaelen: -3.0, yorick: -2.45, slythe: -.45 };
const idleL = { kaelen: live(81, REST, .035), yorick: live(82, REST, .035), slythe: live(83, REST, .035) };
const threeAct = t => { for (const [f, n] of [[kaelen, 'kaelen'], [yorick, 'yorick'], [slythe, 'slythe']]) { const w = M(LINEX - .45, LINEZ[n], EAST); act(f, w, t, { ...REST, ...idleL[n](t), y: F }); } };
// the wall: twelve of the stack's bricks, four courses of three in the doorway cell (x -4.75), as clip 32's last frame
{ const keys = [...sets.bricks.keys()].slice(0, 12); let i = 0;
  for (let j = 0; j < 4; j++) for (const z of [-2.0, -1.5, -1.0]) sets.bricks.get(keys[i++]).position.copy(P(-4.75, F + .25 + .5 * j, z)); }
sets.setDoor(0);
// the corridor torch on the wall behind the three (LOOK N5: warm key from a practical, the rest of the corridor in blue): a point light that is on in the flash only
const wallLight = new T.PointLight(0xffb066, 0, 9, 1.4); wallLight.position.copy(P(-3.0, F + 2.3, -1.5)); scene.add(wallLight);

// ================================================================== Galen in his sickbed (clip 26's flash, imported pose: `propped`, the sickroom's own coordinates), three times
const [galX, , galZ] = ST(SICK_LIE.x, 0, SICK_LIE.z);
const GAL_Y = SICK_LIE.y - .435;                                   // (the origin on the floor: his legs, .435 below the hips, lie on the mattress)
const galenAct = t => act(galenOld, { x: galX, z: galZ, yaw: SICK_LIE.yaw, y: GAL_Y }, t, { ...REST, ...propped(galenOld), y: GAL_Y });

// ================================================================== the canyon (episode 2's clip 7's arrow, restaged in Jura's gorge: canyon.js)
const canyon = createCanyon({ scene, act, atJ: sets.atJ, galen: galenY, haldor: haldorY, t0: S.flashA, lead: .75, GY: F });

// ================================================================== bodies, shot by shot
const VIS = { slump: ['haldor'], maidA: ['haldor', 'maid'], flashB: ['kaelen', 'yorick', 'slythe'], maidB: ['haldor', 'maid'], buckle: ['haldor'], flashA: [], eyes: ['haldor'], d1: ['haldor'], flashG1: ['galen'], d2: ['haldor'], flashG2: ['galen'], d3: ['haldor'], flashG3: ['galen'], last: ['haldor'], drop: ['haldor'], fade: ['haldor'], end: [] };
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
function pose(name, t) {
  tNow = t; sets.update?.(t); wallLight.intensity = name === 'flashB' ? 9 : 0;
  for (const f of cast) f.visible = false; buckle.visible = false; canyon.hide();
  const vis = new Set(VIS[name] ?? []);
  if (name === 'flashA') { canyon.sceneAt(t); return; }
  if (vis.has('haldor')) { haldor.visible = true; haldorAct(t); buckleAt(t); }
  if (vis.has('maid')) { maid.visible = true; maidAct(t); }
  if (name === 'flashB') { threeAct(t); for (const f of [kaelen, yorick, slythe]) f.visible = true; }
  if (name.startsWith('flashG')) { galenOld.visible = true; galenAct(t); }
}

// ================================================================== faces (facial-acting S4 `grief` on Haldor, `fear` on the maid; Galen's pain in his flashes)
const actors = { haldor, maid, galen: galenOld, yorick, slythe, kaelen };
const HATCH_LOOK = () => P(-4.4, F + 1.5, 3.5);
const FLOOR_LOOK = () => P(-8.0, F + .15, -1.2);
const BUCKLE_LOOK = () => handOf(haldor, 'R');
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { haldor: 'grief', maid: 'fear', galen: 'pain', yorick: 'calm', slythe: 'calm', kaelen: 'calm' },
  beats: [
    { who: 'haldor', t: .2, emotion: 'grief', amount: .55, look: FLOOR_LOOK },
    { who: 'haldor', t: E.MAID + .5, emotion: 'grief', amount: .6, look: () => P(-6.0, F + 1.5, 3.5) },
    { who: 'haldor', t: E.MAID + 5.2, emotion: 'grief', amount: .75, look: FLOOR_LOOK },
    { who: 'haldor', t: S.buckle + .2, emotion: 'grief', amount: .8, look: BUCKLE_LOOK },
    { who: 'haldor', t: S.eyes + .1, emotion: 'grief', amount: .9, look: BUCKLE_LOOK },
    { who: 'haldor', t: S.last, emotion: 'grief', amount: .9, look: FLOOR_LOOK },
    { who: 'haldor', t: E.SLIP, emotion: 'grief', amount: 1, look: BUCKLE_LOOK },
    { who: 'maid', t: .2, emotion: 'fear', amount: .6, look: () => P(-7.0, F + .6, -1.5) },
    { who: 'galen', t: S.flashG1, emotion: 'pain', amount: .6, snap: true }, { who: 'galen', t: S.flashG2, emotion: 'resolve', amount: .5, snap: true }, { who: 'galen', t: S.flashG3, emotion: 'grief', amount: .6, snap: true },
    ...['kaelen', 'yorick', 'slythe'].map((n, i) => ({ who: n, t: S.flashB, emotion: 'calm', amount: .5, look: () => P(-4.75, F + 1.0, -1.5), snap: true })),
  ],
  lines: [{ ...LINES[0], emotion: 'fear', amount: .85, after: 'fear', to: 'haldor' }, { ...LINES[1], emotion: 'grief', amount: .8, after: 'grief' }] });
const FACES = { slump: ['haldor'], maidA: ['maid', 'haldor'], flashB: ['kaelen', 'yorick', 'slythe'], maidB: ['haldor', 'maid'], buckle: ['haldor'], flashA: [], eyes: ['haldor'], d1: ['haldor'], flashG1: ['galen'], d2: ['haldor'], flashG2: ['galen'], d3: ['haldor'], flashG3: ['galen'], last: ['haldor'], drop: ['haldor'], fade: ['haldor'], end: [] };
const ROLL_MAX = 10 * PI / 180, _hr = new T.Vector3(), _hq = new T.Quaternion();
const eyeRoll = h => { _hr.set(1, 0, 0).applyQuaternion(h.getWorldQuaternion(_hq)); return Math.asin(Math.max(-1, Math.min(1, _hr.y))); };
function holdRoll(h) { for (let i = 0; i < 3; i++) { const r = eyeRoll(h), over = r - Math.max(-ROLL_MAX, Math.min(ROLL_MAX, r)); if (Math.abs(over) < .003) return; const z0 = h.rotation.z; h.rotation.z = z0 - over; if (Math.abs(eyeRoll(h)) > Math.abs(r)) h.rotation.z = z0 + over; } }
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); for (const n of on) if (actors[n].head) holdRoll(actors[n].head); }

// ================================================================== the scene, shot by shot (the pocket kit's windows: the flashes' own light and look)
K.SCENE_LIGHT.e3Sick ??= { focus: ST(11, 6, 0), fogNear: 60, fogFar: 300, horizon: 0x2a2f3c, shadow: 12 };
K.SCENE_LIGHT.e3Corr ??= { focus: ST(-4, 6, -1), fogNear: 60, fogFar: 300, horizon: 0x0e1224, shadow: 14 };
const BYSHOT = { flashB: 'doorway', flashA: 'canyon', flashG1: 'sickbed', flashG2: 'sickbed', flashG3: 'sickbed' };
const FP = flashPockets({ stage, shots: SHOTS, byShot: BYSHOT });
const directors = { chambers: t => { FP.sync(t); const n = shotAt(t).name; pose(n, t); applyFaces(t, FACES[n] ?? []); if (!FP.pk.pocketAt(t)) sets.light(); } };

// ================================================================== the lenses (camera-shots' own calls: framedShot with a shotKind, pushIn on every hold; the POV and the room's wides are fixed lenses with their numbers named)
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); pose(shotAt(t).name, t); } return c(t, k); }; };
const LENSES = [];
const framed = (what, shot, subject, keys, { rate = .05, arc = 0, ease = true } = {}) => lazy(() => {
  const c = framedShot({ pose: t => pose(shot, t), subject, keys, ease });
  LENSES.push({ what, keys: c.keys.map(q => ({ t: +q.of.toFixed(2), pos: q.c.pos.toArray().map(v => +v.toFixed(2)), size: +q.c.fit.size.toFixed(2), dist: +q.c.fit.dist.toFixed(2), short: q.c.fit.short })) });
  console.info('clip33 lens', what, JSON.stringify(LENSES.at(-1).keys));
  return pushIn(c, { from: S[shot], rate, arc });
});
const fixed = (shot, pos, look, fov, rate = .012) => pushIn(() => ({ pos, look, fov }), { from: S[shot], rate });
const sick = (x, y, z) => V(...ST(x, F + y, z));
const CAMS = {
  // slump: the dark room from the bed's side: the old man at the oak door, the bar of moonlight at his knees (CAMERA S1's wide, slow)
  slump: framed('slump', 'slump', haldor, [{ t: S.slump + 1.0, ...shotKind('twoShot'), size: .3, height: 'waist', side: -40, x: -.1, fov: 34 }, { t: S.slump + 3.6, ...shotKind('twoShot'), size: .34, height: 'waist', side: -40, x: -.15, fov: 34 }], { rate: .09 }),      // CAMERA S1 `watch`: the low two-key lens under the chin with the push of 9% a second (the wide of the room kept: size .55-.6, the moon's bar at his knees)
  // maidA: from inside, up at the hatch: the maid's face in the little oak opening, the torch's warm light on it
  maidA: fixed('maidA', P(-8.6, F + 1.25, 2.4), P(-5.6, F + 1.45, 3.5), 26, .012),
  // flashB: the bricked doorway from the corridor, the three in a line before it (clip 32's `done`)
  flashB: fixed('flashB', P(-2.05, F + 1.45, -1.5), P(-4.75, F + 1.25, -1.5), 62, .01),
  // maidB: his face as he listens (CAMERA S22's slow close-up), from the room's side
  maidB: framed('maidB', 'maidB', haldor, [{ t: S.maidB + .5, ...shotKind('closeUp'), size: 1.3, height: 'eye', fov: 30, side: -55 }], { rate: .05 }),
  // buckle: the buckle in his fist, the dent; from his front-left and above (CAMERA S22 on the thing)
  buckle: fixed('buckle', P(-8.1, F + 1.15, -2.8), P(-6.85, F + .5, -1.75), 30, .025),
  // flashA: ARCHERY S2's staging (the draw, the slow arrow, the arrival: episode 2's clip 7's own archerShot); the lens is mine: from the road ahead of him, the arrow coming at the gold, close past the lens (the library lens  stood behind the gorge wall in this world)
  flashA: pushIn(() => { const a = canyon.AIM, g = canyon.GM, dx = a.x - g.x, dz = a.z - g.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L; return { pos: V(a.x - ux * 3.0 - uz * 3.0, a.y + .35, a.z - uz * 3.0 + ux * 3.0), look: V(a.x - ux * 1.0, a.y - .05, a.z - uz * 1.0), fov: 36 }; }, { from: S.flashA, rate: .015 }),
  // eyes: the hand over the eyes, the elbow out, the other fist on the buckle: medium, from his front-left
  eyes: framed('eyes', 'eyes', haldor, [{ t: S.eyes + 1.5, ...shotKind('free'), size: .8, height: 'chest', fov: 34, side: -50 }], { rate: .03 }),
  // d1..d3: his face (the line); the flashes between are Galen's
  d1: framed('d1', 'd1', haldor, [{ t: S.d1 + .4, ...shotKind('closeUp'), size: 1.2, height: 'eye', fov: 30, side: -42 }], { rate: .05 }),
  d2: framed('d2', 'd2', haldor, [{ t: S.d2 + .3, ...shotKind('closeUp'), size: 1.2, height: 'eye', fov: 30, side: -42 }], { rate: .05 }),
  d3: framed('d3', 'd3', haldor, [{ t: S.d3 + .3, ...shotKind('closeUp'), size: 1.2, height: 'eye', fov: 30, side: -42 }], { rate: .05 }),
  // the three flashes of Galen in his sickbed: from the foot, from the side and close (clip 26's flash lens, and two more)
  flashG1: fixed('flashG1', sick(11.4, 1.9, 3.2), sick(16.2, .95, .5), 40, .004),
  flashG2: fixed('flashG2', sick(14.3, 1.6, .35), sick(16.3, 1.62, .5), 26, .004),
  flashG3: fixed('flashG3', sick(12.4, 1.2, -1.9), sick(16.3, 1.45, .5), 38, .004),
  // last: CAMERA S14 `last` (framedShot closeUp, side frontLeft, x .12, pushIn .08): the slow close face to the end of the line
  last: framed('last', 'last', haldor, [{ t: S.last + .3, ...shotKind('closeUp'), side: 'frontLeft', x: .12, size: 1.3, height: 'eye' }], { rate: .08 }),
  // drop: CAMERA-A S22 slow: low on the stone where the buckle falls into the moonlight
  drop: fixed('drop', P(-8.4, F + .55, -2.6), P(-7.15, F + .08, -1.75), 28, .02),
  fade: fixed('fade', P(-8.4, F + .55, -2.6), P(-7.15, F + .08, -1.75), 28, .004),
  end: fixed('end', P(-8.4, F + .55, -2.6), P(-7.15, F + .08, -1.75), 28, .004),
};
const shots = SHOTS.map(shot => ({ ...shot, cam: CAMS[shot.name] }));
const SUBJECT = { slump: haldor, maidA: maid, flashB: [kaelen, yorick, slythe], maidB: haldor, buckle: haldor, flashA: haldorY, eyes: haldor, d1: haldor, flashG1: galenOld, d2: haldor, flashG2: galenOld, d3: haldor, flashG3: galenOld, last: haldor, drop: haldor, fade: haldor, end: haldor };
const CLOSE = ['maidA', 'maidB', 'buckle', 'flashA', 'd1', 'd2', 'd3', 'flashG2', 'last', 'drop'];
const litShots = sets.night.rig.shots(shots.map(sh => ({ ...sh, look: BYSHOT[sh.name] ? { ...FP.look(sh.name), subject: SUBJECT[sh.name], close: CLOSE.includes(sh.name) } : sets.night.look({ subject: SUBJECT[sh.name], close: CLOSE.includes(sh.name) }) })));

// ---- the END card over black (a hard cut from the last shot's fade: the card itself fades in .8 s); the last shot fades to black (the story: "Fade to black")
function overlay(ink, t) {
  const fadeFrom = S.fade + 4.2;
  if (t >= fadeFrom && t < S.end) { ink.fillStyle = `rgba(0,0,0,${clamp((t - fadeFrom) / (S.end - fadeFrom))})`; ink.fillRect(0, 0, 1280, 720); return; }
  if (t < S.end - 1e-6) return;
  ink.fillStyle = '#000'; ink.fillRect(0, 0, 1280, 720);
  const k = clamp(Math.min((t - E.TITLE) / .8, (END - t) / .5)); if (k <= 0) return;
  ink.save(); ink.globalAlpha = k; ink.textAlign = 'center'; ink.textBaseline = 'alphabetic'; ink.fillStyle = '#f3e7c8'; ink.shadowColor = 'rgba(0,0,0,.6)'; ink.shadowBlur = 6;
  const SER = (px, it = false) => `${it ? 'italic ' : ''}${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  ink.font = SER(44, true); ink.fillText('643 BC · Goldport', 640, 300);
  ink.font = CJK(34); ink.fillText('公元前六四三年 · 临淄', 640, 360);
  ink.font = SER(54); ink.fillText('END OF EPISODE 3', 640, 450);
  ink.font = CJK(30); ink.fillText('第三集 完', 640, 504);
  ink.restore();
}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 3301, ...MIX, ...opts });
await director.mount({ shots: litShots, light: FP.light((site, t) => sets.light(), sets.forgetLight), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, FP, haldor, maid, yorick, slythe, kaelen, galenOld, haldorY, galenY, canyon, LENSES, pose, buckle, HW, MW } });
