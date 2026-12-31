import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { pushIn, frameFor, shotKind, twoSharp, framedShot, truck } from '../../../cineShots.js';
import { faceScript, eyePoint } from '../../../cineFaceAct.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { BLOCKS } from '../../../../blocks.js';
import * as K from './common.js';
import { skinMarks, HALDOR_MUD, HALDOR_BRUISE } from './faceMarks.js';
import { mixClip } from './sound.js';
import { makeSets, F, STOOL2 } from './clip18/sets.js';
import { E, END, FPS, FRAMES, LINES, S as SH, SHOTS, NSTAMPS, STAMP_AT, STAMP_DOWN } from './clip18/timeline.js';
import { MIX, makeSound } from './clip18/sound.js';
import { routCast, routFlashes, FLASH_KEY } from './flashes/routs.js';
export { END, E, FPS, FRAMES, LINES, MIX };
export const S_ = SH;

// Clip 18 (III.7, the treasury at night), the speed process, 2026-12-11 (clips/INVENTIONS.md I18-1..). Goldport's treasury, lamplit (episode 1's siege night, cinematic-look's `natural`, four hanging lamps declared): Galen stamps ledgers
// and never stops (arm-gestures putDown, clip 1's stamp); Bors crosses the floor and leans in to whisper (ba-wait, a walked route, facial-acting S3 a whispered two-shot); Haldor sits bruised on a stool beside his dented helmet, nursing his
// bruise, then dozing; Galen answers (ga-wait) with a small smile on "wait". Continuity from clip 17: Haldor keeps the red mud on his armour and face; his shield and the arrows are gone (pulled out; he carries no shield here).
const sets = await makeSets();
const { stage, scene, at } = sets;
const { PI, sin, cos, min, max, exp } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const EAST = -PI / 2;
const w2 = (x, z) => { const p = at(x, 0, z); return [p[0], p[2]]; };
const yawTo = (a, b) => Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]));
const sm = (a, b, t) => { const k = min(1, max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };

// ================================================================== the cast
const [haldor, galen, bors] = await Promise.all([K.makeFigure('haldorArmour', { name: 'haldor' }), K.makeFigure('galen', { name: 'galen' }), K.makeFigure('bors', { name: 'bors' })]);
const OFF = ['sword', 'weapon', 'bow', 'shield', 'mace', 'stick', 'staff', 'spear', 'tip', 'crop'];
for (const f of [haldor, galen, bors]) { for (const k of OFF) if (f.props?.[k]) f.props[k].visible = false; for (const o of Object.values(f.props ?? {})) if (o && o.parent && (o.parent === f.handR || o.parent === f.handL)) o.visible = false; }
// ---- the mud (clip 17's I17-1): red Longspoon clay dried on Haldor's armour, tunic and cape, a canvas copy of each texture with blotches; the head is left to the face's own patches
function muddy(fig) {
  const skip = new Set(); fig.head.traverse(o => skip.add(o)); const done = new Map(); let s = 29; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const MUD = ['rgba(128,52,30,.93)', 'rgba(98,38,24,.93)', 'rgba(150,70,40,.9)'], MC = new T.Color(0x7a3a24);
  fig.traverse(o => { if (!o.isMesh || skip.has(o)) return; const mats = [].concat(o.material), made = mats.map(m => { if (!m) return m; if (done.has(m)) return done.get(m); let out = m;
    if (m.map?.image) { const src = m.map.image, w = src.width || 16, h = src.height || 16, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(src, 0, 0);
      for (let i = 0; i < Math.round(w * h / 6); i++) { const y = r() * h; if (r() > .16 + .62 * (y / h) ** 2) continue; g.fillStyle = MUD[Math.floor(r() * 3)]; g.fillRect(Math.floor(r() * w), Math.floor(y), 1 + Math.floor(r() * 3), 1 + Math.floor(r() * 3)); }
      const tex = m.map.clone(); tex.image = c; tex.needsUpdate = true; out = m.clone(); out.map = tex; }
    else if (m.color) { out = m.clone(); out.color.lerp(MC, .24); }
    done.set(m, out); return out; }); o.material = Array.isArray(o.material) ? made : made[0]; });
}
muddy(haldor);
// ---- his dented helmet (clip 17's I17-2), on the floor at his left: squashed a tenth, a dark notch on the crown, laid on its side
const helmet = haldor.props.helmet;
const WS = helmet.getWorldScale(V(0, 0, 0)).clone();
scene.add(helmet); helmet.scale.copy(WS);
const hBox = new T.Box3().setFromObject(helmet), HH = hBox.max.y - hBox.min.y, HW = hBox.max.x - hBox.min.x;
{ const dent = new T.Mesh(new T.BoxGeometry(.17 / WS.x, .06 / WS.y, .15 / WS.z), new T.MeshStandardMaterial({ color: 0x3a3020, roughness: .9 })); dent.position.set(.06 / WS.x, (HH * .93) / WS.y, -.02 / WS.z); dent.rotation.z = .4; helmet.add(dent); }
const WSD = WS.clone(); WSD.y *= .9;
const HELM = { x: STOOL2.x, z: STOOL2.z };   // (G-1: the low table's place, sets.js STOOL2; was (-7.0, 51.6), the helmet's forearm contact with Haldor in `hal`)
helmet.scale.copy(WSD); helmet.position.set(...P(HELM.x, F + .42 + HW * .42, HELM.z)); helmet.rotation.set(.1, 1.0, PI / 2 + .12);
// ---- the mud on his face (clip 17's I17-4, dried, not wiped) and the bruise (I18-2): painted into his own skin pixels (faceMarks.js), flush with the face, the eyes, brows and mouth clear
const skin = skinMarks(haldor); skin.show([...HALDOR_MUD, ...HALDOR_BRUISE]);
const RC = await routCast();   // (B-28: the two routs' flashes, shared with clip 21)
const cast = [haldor, galen, bors, ...RC.list];
const story = { id: 'broken-blocks-2-clip18', subsEndAtCut: true, title: '临淄', englishTitle: 'The treasury at night', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, posterTime: SH.two + 1, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const live = (seed, base, energy = .04) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
const CARRY = [.02, -.5, .5];
const idle = { haldor: live(81, A.addPose(REST, { lean: .06, spine: .05, headPitch: -.06 }), .02), galen: live(82, REST, .015), bors: live(83, A.addPose(REST, { lean: .02 }), .02) };

// ================================================================== where they are (the treasury's coordinates, the floor at y 6)
const DESK_FRONT = 58.15, GAL = { x: 3.0, z: DESK_FRONT, yaw: 0 }, BORS_END = { x: 1.5, z: DESK_FRONT };
const GALW = w2(GAL.x, GAL.z), STOOL = { x: -7.0, z: 52.6 }, HALW = w2(STOOL.x, STOOL.z);
const rt = (t, x, z, yaw) => [t, ...w2(x, z), ...(yaw !== undefined ? [{ yaw }] : [])];
const wB = route([rt(0, -1.5, 51.0, yawTo(w2(-1.5, 51.0), w2(1.2, 57.2))), rt(3.8, 1.2, 57.2), rt(4.7, BORS_END.x, BORS_END.z, EAST)], { leg: bors });
// ---- Galen's stamps (arm-gestures putDown from the carry, as clip 1's Ilian): the stamp in his right fist, on a ledger's page each 2.5 s
const pG = G.perform(galen);
const PTS = [[2.78, 57.5], [3.3, 57.55], [2.7, 57.4], [3.4, 57.48], [2.85, 57.58], [3.25, 57.42]], HAND_Y = sets.TOP + .178;
const PT = i => P(...[PTS[i % PTS.length][0], HAND_Y, PTS[i % PTS.length][1]]);
const downs = [];
for (let i = 0; i < NSTAMPS; i++) {
  G.hold(pG, i ? STAMP_AT(i) - .5 : 0, 'R', { arm: CARRY });
  const m = pG.add(STAMP_AT(i), G.putDown(galen, { side: 'R', at: PT(i), from: { arm: CARRY }, lean: .08 })); downs.push(m.down);
  const m2 = sets.markAt(PTS[i % PTS.length][0] + ((i * 7) % 5 - 2) * .012, PTS[i % PTS.length][1] + ((i * 3) % 5 - 2) * .01); m2.userData.at = STAMP_DOWN(i);
}
if (downs.some((d, i) => Math.abs(d - STAMP_DOWN(i)) > 1e-3)) console.warn('clip18: a stamp\'s down mark is not STAMP_DOWN', downs.slice(0, 3), STAMP_DOWN(0));
// ---- (B-21) Haldor's arms are at rest: the story says only that he "sits bruised" (SKILL_CALLS "nothing named"; film/README.md guideline 17). The nursing gesture that was here covered the bruise
// the shot is about, and is gone; at E.NURSE he winces instead (his face, with the grunt the sound has there)
// the doze: his head sinks (negative pitch is down), jerks up once, sinks again
const dozeAt = t => { const d = sm(8.7, 10.2, t) * -.3 + sm(10.7, 10.85, t) * .24 + sm(11.0, 11.8, t) * -.24; return { headPitch: d, lean: .05 * sm(8.7, 10.2, t) }; };
const SEAT_Y = F + .59;
function haldorAt(t) { const w = { x: HALW[0], z: HALW[1], yaw: EAST }, q = { ...idle.haldor(t), y: F }, dz = dozeAt(t); q.headPitch = (q.headPitch ?? 0) + dz.headPitch; q.lean = (q.lean ?? 0) + dz.lean;
  act(haldor, w, t, { ...q, sit: true, seat: SEAT_Y, y: F }); }
function galenAt(t) { const w = { x: GALW[0], z: GALW[1], yaw: GAL.yaw }, q = { ...idle.galen(t), y: F }; act(galen, w, t, pG.pose(t, w, { ...q, lean: .02, y: F })); }
function borsAt(t) { const w = wB(t), q = { ...idle.bors(t), y: F }, k = sm(4.4, 5.4, t);
  act(bors, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: F }, t, { ...q, lean: (q.lean ?? 0) + .3 * k, spine: (q.spine ?? 0) + .08 * k, headPitch: (q.headPitch ?? 0) + .05 * k, y: F }); }
function things(t) {
  sets.stamp.position.copy(handOf(galen, 'R')); sets.stamp.quaternion.setFromAxisAngle(V(0, 1, 0), galen.rotation.y);
  for (const m of sets.marks) m.visible = t >= m.userData.at;
}

// ================================================================== faces (facial-acting S3, a whispered two-shot: the speaker's line, the listener's own beat; S4 the bruised man dozing)
const actors = { haldor, galen, bors };
const toGalen = () => headOf(galen), toBors = () => headOf(bors), ledger = () => P(3.0, sets.TOP + .1, 57.5), floorH = () => P(-5.8, F + .1, 52.9), ahead = () => P(1.0, F + 1.4, 56.0);
const GA = E.GA, BA = E.BA;
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { haldor: 'pain', galen: 'calm', bors: 'alarm' },
  beats: [
    { who: 'haldor', t: 0, emotion: 'pain', amount: .5, look: floorH }, { who: 'haldor', t: E.NURSE + .55, emotion: 'pain', amount: .9, look: floorH }, { who: 'haldor', t: E.NURSE + 1.6, emotion: 'pain', amount: .55, look: floorH }, { who: 'haldor', t: 8.4, emotion: 'groggy', amount: .7, look: floorH }, { who: 'haldor', t: 10.0, emotion: 'asleep', amount: 1, look: floorH },
    { who: 'galen', t: 0, emotion: 'calm', amount: .7, look: ledger }, { who: 'galen', t: BA + 7.4, emotion: 'listening', amount: .6, look: toBors }, { who: 'galen', t: BA + 9.6, emotion: 'calm', amount: .75, look: ledger },
    { who: 'galen', t: GA - .2, emotion: 'calm', amount: .85, look: toBors }, { who: 'galen', t: GA + 3.4, emotion: 'calm', amount: .8, look: ledger }, { who: 'galen', t: GA + 9.9, emotion: 'calm', amount: .8, look: toBors }, { who: 'galen', t: E.SMILE - .1, emotion: 'smile', amount: .4, look: toBors },
    { who: 'bors', t: 0, emotion: 'alarm', amount: .35, look: toGalen }, { who: 'bors', t: BA + 4.4, emotion: 'listening', amount: .55, look: toGalen }, { who: 'bors', t: BA + 7.4, emotion: 'alarm', amount: .5, look: toGalen },
    { who: 'bors', t: GA - .3, emotion: 'doubt', amount: .45, look: toGalen }, { who: 'bors', t: GA + 4.9, emotion: 'grief', amount: .25, look: toGalen }, { who: 'bors', t: GA + 10.3, emotion: 'listening', amount: .4, look: toGalen },
  ],
  lines: [{ ...LINES[0], emotion: 'alarm', amount: .45, after: 'doubt' }, { ...LINES[1], emotion: 'calm', amount: .75, after: 'calm' }] });
const FACES = { est: ['bors', 'galen', 'haldor'], two: ['bors', 'galen'], twoA: ['bors', 'galen'], twoB: ['bors', 'galen'], hal: ['haldor'], gal: ['galen'], two2: ['bors', 'galen'], gal2: ['galen'] };
// (B-21) the whispered two-shots cheat both faces toward their lens (FACIAL_ACTING S3e, facialActingFilm.js:204, :236: cheat { toward: the lens, by .35 }): Bors's face is no longer behind Galen's head
const TWO_CAM = V(0, 0, 0);
function applyFaces(t, names) { for (const n of names) actors[n].updateMatrixWorld(true); const nm = shotAt(t).name; face.apply(t, names, nm === 'two' || nm === 'twoA' || nm === 'twoB' || nm === 'two2' ? { headShare: .22, cheat: { toward: TWO_CAM, by: .35 } } : { headShare: .22 }); }

// ================================================================== the bodies, shot by shot (near plane set on each shot's first frame)
const NEAR = { est: .6, two: .4, twoA: .4, twoB: .4, fR: .3, fG: .3, hal: .3, gal: .3, two2: .4, gal2: .3 };
function bodiesAt(t, name) {
  { const nn = NEAR[name] ?? .5; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } }
  haldorAt(t); galenAt(t); borsAt(t); things(t);
}
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const FL = routFlashes({ cast: RC, scene, act, place: at, at: { rout: SH.fR, gate: SH.fG } });
const directors = { treasury: t => { const n = shotAt(t).name, f = n === 'fR' ? FL.rout : n === 'fG' ? FL.gate : null; FL.offAll(); if (f) { f.pose(t); return; } bodiesAt(t, n); applyFaces(t, FACES[n] ?? []); } };

// ================================================================== the lenses (B-21, the skills fix: every lens is the camera kit's; SKILL_CALLS rule 2)
// frameFor / framedShot (cameraShotsFilm.js:326-379); every hold moves at the CAMERA test's rates (a close-up 8% a second, :379; a two-shot 9%); the focus on the eyes (cineFaceAct eyePoint) by
// Camera.fewSharp (crowdShotsFilm.js:320-346, as clips 12 and 16 now do) or twoSharp on the two pairs of eyes (cameraShotsFight.js:210)
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const fixed = (pos, look, fov, rate = .02, from = 0) => pushIn(() => ({ pos: P(...pos), look: P(...look), fov }), { from, rate });
const eyesOf = f => { f.updateMatrixWorld(true); return eyePoint(f, V(0, 0, 0)); };
const few = (cam, figs, o) => (t, k) => Camera.fewSharp(cam(t, k), figs.map(eyesOf), o);
const endOf = name => { if (name === 'two') name = 'twoB'; const i = SHOTS.findIndex(s => s.name === name);   // (B-28: the whisper's two-shot is one push from 3.0 to 7.0, the flashes cut into it)
  return SHOTS[i + 1]?.at ?? END; };
// a held shot that pushes in at `rate` while the frame keeps the heads where frameFor puts them: two framed keys, the second `rate` a second bigger (cameraShotsFilm.js:358, HERO_KEYS)
const grow = (name, subj, o, rate = .08) => framedShot({ pose: t => bodiesAt(t, name), subject: subj, ease: false, keys: [{ t: SH[name], ...o }, { t: endOf(name), ...o, size: o.size * (1 + rate * (endOf(name) - SH[name])) }] });
const face1 = (name, fig, o, behind = 6) => few(grow(name, fig, { ...shotKind('closeUp'), ...o }), [fig], { behind });
// the pair: lens from the north across the desk, a little to Galen's side, so the two stand side by side in it (Bors's face clear of Galen's head) and the cheat turns both to it
const yawFrom = (dx, dz) => Math.atan2(-dx, -dz);
const pairCam = (name, o) => { const c = grow(name, [bors, galen], { ...shotKind('twoShot'), size: 1.3, headroom: .16, ...o }, .09), two = twoSharp(c, () => eyesOf(bors), () => eyesOf(galen));
  TWO_CAM.copy(c(SH[name]).pos); return (t, k) => { const r = two(t, k); TWO_CAM.copy(r.pos); return r; }; };
const HELM_P = P(HELM.x, F + .42, HELM.z);
const CAMS = {
  // est: the CAMERA test's company shot (cameraShotsFilm.js:333 `crowd`: crowdHold from over the heads, a crane rising .45 m/s along .2, the look held), on the three; the room's old side (from the south-east)
  est: few(truck(framedShot({ pose: t => bodiesAt(t, 'est'), subject: [bors, galen, haldor], keys: [{ t: SH.est + 1.5, ...shotKind('crowdHold'), size: .62, facing: yawFrom(.8, -.59) }] }), { from: SH.est, up: .45, along: .2, pan: 0 }), [bors, galen, haldor], { behind: 4 }),
  two: pairCam('two', { facing: yawFrom(.3, -1), x: .05 }),
  // hal: Haldor on his stool from his left (the bruise's side), his dented helmet in the frame (frameFor `also`); his arms at rest
  hal: face1('hal', haldor, { size: .8, side: 'frontLeft', height: 'chest', tilt: 0, headroom: .22, also: [HELM_P] }, 5),
  gal: face1('gal', galen, { size: 1.5, side: 0, height: 'chest', x: .12, tilt: 0, headroom: .2 }),   // (parity round: from frontRight Bors's head, beside him, crossed half his face; from the front, S14's x .12)
  two2: pairCam('two2', { facing: yawFrom(.08, -1), x: -.05 }),
  fR: t => FL.rout.cam(t), fG: t => FL.gate.cam(t),
  gal2: face1('gal2', galen, { size: 1.25, side: 0, height: 'chest', x: .12, tilt: 0, headroom: .2 }),   // (as gal)
};
const QS = new URLSearchParams(location.search);
const OV = Object.fromEntries((QS.get('cams') || '').split(';').filter(Boolean).map(q => { const [n, v] = q.split(':'); return [n, v.split(',').map(Number)]; }));
for (const [n, v] of Object.entries(OV)) CAMS[n] = fixed(v.slice(0, 3), v.slice(3, 6), v[6], 0, SH[n]);
CAMS.twoA = CAMS.twoB = CAMS.two;
const SUBJ = { est: [bors, galen, haldor], two: [bors, galen], twoA: [bors, galen], twoB: [bors, galen], hal: [haldor], gal: [galen], two2: [bors, galen], gal2: [galen] };
const CLOSE = ['two', 'twoA', 'twoB', 'hal', 'gal', 'two2', 'gal2'];
const EXPO = { est: 1.0, two: 1.0, twoA: 1.0, twoB: 1.0, hal: 1.0, gal: 1.0, two2: 1.0, gal2: 1.0 };
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const o = CAMS[shot.name](t, k); return o.lens ? o : deep(o); } }));
// (B-28: the two flashes are day, as in clip 21: the same look rig, its natural look by day with clip 21's sun, on each flash's own subject)
const FLASH_SUN = { dir: [.35, .75, .45], color: '#fff0d6', intensity: 1.0, shadow: .8, soft: .06 }, FLASH_SUBJ = { fR: () => FL.rout.subject()[0], fG: () => FL.gate.subject()[0] };
const litShots = sets.night.rig.shots(shots.map(sh => ({ ...sh, look: FLASH_SUBJ[sh.name] ? { name: 'natural', time: 'day', sun: FLASH_SUN, subject: FLASH_SUBJ[sh.name], sources: [], close: false, exposure: .85 }
  : { ...sets.night.look({ subject: SUBJ[sh.name], close: CLOSE.includes(sh.name) }), exposure: EXPO[sh.name] } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 1818, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t, FLASH_KEY[shotAt(t).name] ?? null), directors, soundtrack, wavBase64, reset() {} });
// the solids check's blocks pass (as clip 17's): a figure's box, shrunk by an eighth, must hold no solid block's centre (the desk, the chests, the walls)
const PASS = new Set(['TORCH', 'WALL_TORCH', 'LANTERN', 'IRON_BARS', 'GLASS', 'SHORT_GRASS', 'TALL_GRASS'].map(k => BLOCKS[k]).filter(Boolean));
async function checkBlocks({ from = 0, to = END, step = 1 / 12, times } = {}) {
  const found = [], Bx = new T.Box3(), Mx = new T.Box3(), Sz = new T.Vector3(), shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
  const solid = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !PASS.has(id) && !K.isPlant(id); };
  const body = a => { Bx.makeEmpty(); a.traverse(o => { if (o.isMesh && shown(o) && !o.material?.transparent && !o.isPoints) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); Bx.union(Mx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } }); if (Bx.isEmpty()) return null; return Bx.clone().expandByVector(Bx.getSize(Sz).multiplyScalar(.12).negate()); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (let i = 0; i < ts.length; i++) { const t = ts[i]; window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    for (const a of cast) { if (!shown(a)) continue; const b = body(a); if (!b) continue; const lo = b.min, hi = b.max, h = hi.y - lo.y; let hit = null;
      for (const fx of [.3, .5, .7]) for (const fy of [.3, .55, .8]) for (const fz of [.3, .5, .7]) { const x = lo.x + (hi.x - lo.x) * fx, y = lo.y + h * fy, z = lo.z + (hi.z - lo.z) * fz; if (!hit && solid(x, y, z)) hit = [x, y, z].map(v => +v.toFixed(1)); }
      if (hit) found.push([a.name, 'a block', t, hit]); }
    if (i % 24 === 0) await new Promise(r => setTimeout(r, 0)); }
  const out = []; for (const [what, through, t, atp] of found) { const last = !times && out.findLast(o => o.what === what); if (last && t - last.to <= step * 1.5) last.to = t; else out.push({ what, through: `${through} at ${atp}`, from: t, to: t }); }
  return out.sort((x, y) => x.from - y.from);
}
if (window.__scenery) window.__scenery.placeOfShot = () => 'qi';   // (episode 1's SCENE_LIGHT has scenes whose place is not Goldport's: this clip is Goldport's treasury)
Object.assign(window.pilot, { checkSolids: checkBlocks, solidsAllow: [], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { stage, at, sets, haldor, galen, bors, helmet, skin, bodiesAt, downs, poseAt: t => directors.treasury(t) } });
