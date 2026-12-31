import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { pushIn, frameFor, shotKind, twoSharp, framedShot, truck, snapZoom } from '../../../cineShots.js';
import { faceScript, eyePoint } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as S from '../../../cineSwordFight.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { wristFists } from '../../../ironFigure.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { DAGGER, dressDagger, daggerGlint } from './clip19/dagger.js';   // (B-35b: the dagger's look in one place, for clip 20 too)
import { BLOCKS } from '../../../../blocks.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as EC from '../cast.js';
import * as K from './common.js';
import { skinMarks, HALDOR_BRUISE_FADED, HALDOR_SWEAT } from './faceMarks.js';
import { mixClip } from './sound.js';
import { makeSets, F } from './clip19/sets.js';
import { E, END, FPS, FRAMES, LINES, LABELS, S as SH, SHOTS } from './clip19/timeline.js';
import { fieldCast } from './flashes/field.js';
import { fieldScene2, FIELD_AT, FIELD_KEY2 as FIELD_KEY } from './flashes/v2/field.js';   // (B-57: on Luvale's own strip, its planted plain round it, not a bare plane)
import { pocketFrame } from '../../../cinePocket.js';
import { placeAt2 } from '../sets.js';
import { warCast, warScenes, kestrelHost, WAR_KEY, WAR_SHOTS } from './clip19/war.js';
import { kestrelHeight, G0 } from '../sets.js';
import { MIX, makeSound } from './clip19/sound.js';
export { END, E, FPS, FRAMES, LINES, MIX };
export const S_ = SH;

// Clip 19 (IV.1, the knife at Kestrel), the speed process, 2026-12-11 (clips/INVENTIONS.md I19-1..). Kestrel by day (episode 2's sets.js kestrel: the hill, the platform, the peace altar; the game's plains round it, cinematic-look's
// natural, daylight): Haldor, in his gilded armour with the dented buckle and the faded bruise, struts up the path to the altar polishing the buckle (arm-gestures: a hand circling at the belt), chest out; Galen winces; Corin steps out
// of Duke Lucian's guard, round the altar's east end, takes Haldor's sleeve (arm-gestures: the grab, as clip 13's) and sets the game's copper sword under his chin (sword-fight kit: the blade stood up, the point at the chin,
// never through the skin); Qi's three guards draw, each on his own frame, each with a different face; Haldor sweats (painted into his skin pixels, faceMarks.js) and gives in through his teeth.
// (B-35, 2026-12-15, the user: the war's background shown, the dagger a surprise at the signing) the three years of war under ha-boast and ga-cost (clip19/war.js: Luvale's fields, the treasury, the road home;
// flashes/field.js's field as the planting); the treaty on the altar (a copy of I20-1), Qi's seal stamped on it with a flourish (arm-gestures putDown) and the sheet slid across; Lucian grey-faced; Corin come to sign at
// Haldor's side, his hand to Luvale's seal; Haldor gloating, hand on his buckle (ha-gloat, its laugh cut off by the blade); mid-laugh the hand comes up from the treaty with a short bronze dagger out of his sleeve.
const sets = await makeSets();
const { stage, scene, at } = sets;
const { PI, sin, cos, min, max, hypot } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const EAST = -PI / 2, WEST = PI / 2, SOUTH = PI;
const w2 = (x, z) => { const p = at(x, 0, z); return [p[0], p[2]]; };
const yawTo = (a, b) => Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]));
const sm = (a, b, t) => { const k = min(1, max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };

// ================================================================== the cast
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [haldor, galen, bors, lucian, corin] = await Promise.all([K.makeFigure('haldorArmour', { name: 'haldor' }), K.makeFigure('galen', { name: 'galen' }), K.makeFigure('bors', { name: 'bors' }), K.makeFigure('lucian', { name: 'lucian' }), K.makeFigure('corin', { name: 'corin' })]);
const qg = await Promise.all([1, 2, 3].map((k, i) => copy('qiSwordsman0', () => EC.qiSwordsman(k), `qg${i}`)));      // Qi's three guards, each his own face
const lg = await Promise.all([0, 1, 2, 3, 4, 5].map(k => copy('luSwordsman0', () => EC.luSwordsman(k), `lg${k}`)));     // Lucian's guard (B-36: round the platform, six)
const OFF = ['sword', 'weapon', 'bow', 'shield', 'mace', 'stick', 'staff', 'spear', 'tip', 'crop'];
const everyone = [haldor, galen, bors, lucian, corin, ...qg, ...lg];
for (const f of everyone) { for (const k of OFF) if (f.props?.[k]) f.props[k].visible = false; for (const o of Object.values(f.props ?? {})) if (o && o.parent && (o.parent === f.handR || o.parent === f.handL) && o !== f.props.helmet) o.visible = false; }
// ---- the swords: the game's copper sword for Corin (plain, short: 0.8 m), the iron sword for Qi's guards; each hung at the right hip in a plain scabbard until its draw, then in the fist (the sword kit's mount: the fist under the guard)
async function armWith(f, item, length, { hidden = false, tint = null, metalness, roughness } = {}) {   // (B-35: hidden: no scabbard; the blade in his hand out of sight, up his sleeve, until it comes up)
  for (const k of ['sword', 'weapon', 'spear']) if (f.props?.[k]) { f.props[k].parent?.remove(f.props[k]); delete f.props[k]; }
  const sw = await createMinecraftSword(f.handR, item, { length, depth: .062, ...(metalness != null ? { metalness } : {}), ...(roughness != null ? { roughness } : {}) });
  if (tint != null) dressDagger(sw);
  const pommel = new T.Object3D(); pommel.name = 'PommelGrip'; pommel.position.set(0, -.12, 0); sw.add(pommel); sw.userData.pommelGrip = pommel;
  sw.userData.mcSword = true; sw.userData.hold = 'upright'; f.props.sword = sw; f.props.weapon = sw; const tip = new T.Object3D(); tip.position.y = length; sw.add(tip); f.props.tip = tip;
  A.gripAtGuard(sw); wristFists(f); f.userData.hold = null; sw.visible = true;
  const home = { pos: sw.position.clone(), quat: sw.quaternion.clone() }, hip = { pos: V(.17, -.06, .01), rot: new T.Euler(PI + .75, 0, 0) };   // (B-35b, the scout's new WORN test: hung straight down, the guards' 0.98 m swords went 30 cm into the platform; slung back 43 degrees, as a scabbard hangs)
  const h = Math.max(.2, length - .22), sh = new T.Mesh(new T.BoxGeometry(.07, h, .06), new T.MeshStandardMaterial({ color: 0x2a1c12, roughness: .8 }));
  sh.geometry.translate(0, -h / 2, 0); sh.position.set(hip.pos.x, hip.pos.y - .22 * Math.cos(.75), hip.pos.z - .22 * Math.sin(.75)); sh.rotation.x = .75; if (!hidden) f.legR.add(sh);
  const st = { sw, tip, sheathed: null, glint(k) { daggerGlint(sw, k); }, set(on) { if (on === st.sheathed) return; st.sheathed = on; if (hidden) { sw.visible = !on; return; }
    if (on) { f.legR.add(sw); sw.position.copy(hip.pos); sw.rotation.copy(hip.rot); } else { f.handR.add(sw); sw.position.copy(home.pos); sw.quaternion.copy(home.quat); } } };
  st.set(true); return st;
}
const [swC, ...swQ] = await Promise.all([armWith(corin, DAGGER.item, DAGGER.length, { hidden: true, tint: DAGGER.tint, metalness: DAGGER.metalness, roughness: DAGGER.roughness }), ...qg.map(f => armWith(f, 'iron_sword', .98))]);
// ---- Haldor's face: the faded bruise (his left cheek) and, from the grab on, the sweat: painted into his own skin pixels (faceMarks.js), the eyes, brows and mouth clear
const skin = skinMarks(haldor);
const skinAt = t => skin.show([...HALDOR_BRUISE_FADED, ...(t >= E.SWEAT ? HALDOR_SWEAT.slice(0, 3) : []), ...(t >= E.KN + 1.2 ? HALDOR_SWEAT.slice(3) : [])]);
const FC = await fieldCast();
const WC = await warCast();      // (B-35: the war years' hosts and Qi's three wounded, clip19/war.js)   // (B-33: Luvale's stolen field, the cutaway under "Give Luvale back her stolen fields": flashes/field.js)
const cast = [...everyone, ...FC.list, ...WC.list];
const story = { id: 'broken-blocks-2-clip19', subsEndAtCut: true, title: '柯', englishTitle: 'The knife at Kestrel', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, posterTime: SH.grab + 1.5, duration: END, fps: FPS, lines: LINES, labels: LABELS };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const live = (seed, base, energy = .04) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const heightOf = f => (f.height ?? 2) * (f.baseScale ?? 1);
const idle = { haldor: live(91, A.addPose(REST, { lean: -.03, spine: -.04, headPitch: .06 }), .02), galen: live(92, REST, .02), bors: live(93, REST, .02), lucian: live(94, REST, .02), corin: live(95, REST, .012),
  qg: qg.map((_, i) => live(96 + i, REST, .02)), lg: lg.map((_, i) => live(99 + i, REST, .02)) };

// ================================================================== where they are (Kestrel's coordinates: the altar's top y 11, the platform's top y 10; the south path flat to z 11.9)
// (B-35) Haldor stamps the treaty from HS at the altar's south face and steps back to HAL (where clip 20 finds him); Corin signs from SIGN, by the altar's south-east corner at Haldor's side, and steps in to COR with the blade
const HAL = { x: 2.3, z: 3.3 }, COR = { x: 3.55, z: 3.15 }, LUC = { x: .6, z: -2.3 }, HS = { x: 2.1, z: 2.72 }, SIGN = { x: 3.42, z: 2.5 };
const ALT_TOP = F + 1, T_A = { x: 2.1, z: 1.72 }, T_B = { x: 2.1, z: 1.40 }, QS_OFF = { x: -.08, z: .05 }, LSEAL = { x: 2.72, z: 1.7 }, SEAL_Y = ALT_TOP + .0925 + .006;
const rt = (t, x, z, yaw) => [t, ...w2(x, z), ...(yaw !== undefined ? [{ yaw }] : [])];
const yawHC = yawTo(w2(HAL.x, HAL.z), w2(COR.x, COR.z)), yawCH = yawTo(w2(COR.x, COR.z), w2(HAL.x, HAL.z));        // each toward the other
const yawSL = yawTo(w2(SIGN.x, SIGN.z), w2(LSEAL.x, LSEAL.z)), yawHS = yawTo(w2(HAL.x, HAL.z), w2(SIGN.x, SIGN.z));  // Corin to Luvale's seal; Haldor to Corin signing
const wH = route([rt(0, 1.0, 11.2, 0), rt(E.WALK0, 1.0, 11.2), rt(E.WALK1, HS.x, HS.z, 0), rt(E.BACK0, HS.x, HS.z, 0), rt(E.BACK1, HAL.x, HAL.z, 0), rt(E.ARRIVE - .5, HAL.x, HAL.z, 0),
  rt(E.REV, HAL.x, HAL.z, 0), rt(E.REV + .3, HAL.x, HAL.z, yawHC), rt(E.GRAB, HAL.x, HAL.z, yawHC)], { leg: haldor });   // (B-35b: turned to Corin by 41.13, not 41.37: turning late, his right arm was in the way of the fist with the blade at 41.2, 5 cm in)
const wG = route([rt(0, -.7, 11.9, 0), rt(5.5, -.7, 11.9), rt(13.5, .4, 6.2, 0)], { leg: galen });
const wB = route([rt(0, 1.7, 11.8, 0), rt(5.8, 1.7, 11.8), rt(10.49, 3.7, 8.3), rt(13.4, 4.4, 5.9, 0)], { leg: bors });   // (B-35b, the coordinator's sweep: straight, he passed qg1 at 0.89 m and their arms crossed 12 cm at 10.4-11.0; bent east through (3.7, 8.3), 1.2 m off him, the same length and pace)
const QG = [[-1.9, 6.8], [2.6, 7.7], [6.2, 6.5]];
// (B-36) Lucian's guard round the platform: his two behind him, four at its corners and sides, each facing the altar (clear of Corin's way round its east end)
const LG = [[-1.0, -2.6], [-2.5, -3.1], [-5.6, -5.4], [5.6, -5.4], [-6.2, .6], [4.8, -4.4]].map(([x, z], i) => [x, z, i < 2 ? SOUTH : yawTo(w2(x, z), w2(0, 0))]);                         // Qi's three guards wait on the platform's south side; the party walks up through them
const wQ = QG.map(([x, z]) => { const w = w2(x, z); return () => ({ x: w[0], z: w[1], yaw: 0 }); });
const corinPts = [[3.8, -1.3], [4.15, 1.0], [SIGN.x, SIGN.z]];
const d = [0]; { let px = 2.5, pz = -2.2; for (const [x, z] of corinPts) { d.push(d.at(-1) + hypot(x - px, z - pz)); px = x; pz = z; } }
const wC = route([rt(0, 2.5, -2.2, SOUTH), rt(E.STEP, 2.5, -2.2), ...corinPts.map(([x, z], i) => rt(E.STEP + (E.ARRIVE - E.STEP) * d[i + 1] / d.at(-1), x, z, i === corinPts.length - 1 ? yawSL : undefined)),
  rt(E.REV - .05, SIGN.x, SIGN.z, yawSL), rt(E.REV + .3, COR.x, COR.z, yawCH)], { leg: corin });   // (B-35b re-time: at Haldor's side by 41.03, so the blade rises (41.0-41.28) in front of Haldor's chest, in his frame, not beside Corin's own arm and head)
// ---- (B-35) the treaty and the two seals: the treaty a copy of I20-1 (the deeds' paper and roll, one sheet unrolled, its two rolled edges), the seals copies of I18-1 (clip 18's stamp; Qi's capped in gold, Luvale's in teal)
const wd = (c, r = .8) => new T.MeshStandardMaterial({ color: c, roughness: r });
const box = (g, w, h, dd, x, y, z, m) => { const o = new T.Mesh(new T.BoxGeometry(w, h, dd), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
const treaty = new T.Group(); treaty.name = 'treaty'; scene.add(treaty);
box(treaty, .42, .006, .3, 0, .003, 0, wd(0xe6dcc0, .95)); for (const z of [-.16, .16]) box(treaty, .44, .036, .036, 0, .018, z, wd(0xe6dcc0, .95));
for (const [z, w] of [[-.09, .3], [-.04, .26], [.01, .3], [.06, .18]]) box(treaty, w, .007, .012, -.01, .004, z, wd(0x2a2018, .9));
const sealOf = (name, cap) => { const g = new T.Group(); g.name = name; scene.add(g); box(g, .045, .15, .045, 0, 0, 0, wd(0x6a4428)); box(g, .065, .03, .065, 0, .09, 0, wd(cap, .5)); box(g, .07, .035, .05, 0, -.075, 0, wd(0x8a5a30)); return g; };
const sealQ = sealOf('Qi seal', 0xd8b030), sealL = sealOf('Luvale seal', 0x1d8a88);
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); const o = f['fist' + side]; return o ? new T.Box3().setFromObject(o).getCenter(V(0, 0, 0)) : f['hand' + side].localToWorld(V(0, -.12, .05)); };   // (the fist box's middle: the handle through the fist, the grips check's not-in-fist)
const TREATY_YAW = .08, DOWN = E.STAMP + 18 / 30, PUSH = E.PUSH;
const treatyAt = t => { const k = sm(PUSH + 10 / 30, PUSH + 22 / 30, t); return { x: T_A.x + (T_B.x - T_A.x) * k, z: T_A.z + (T_B.z - T_A.z) * k }; };
let tNow = 0;
const STAMP_P = P(T_A.x + QS_OFF.x, SEAL_Y + .03, T_A.z + QS_OFF.z);
const edgeNow = () => { const c = treatyAt(tNow); return P(c.x, ALT_TOP + .01, c.z + .15); };
function things(t) {
  const c = treatyAt(t); treaty.position.copy(P(c.x, ALT_TOP, c.z)); treaty.rotation.set(0, TREATY_YAW, 0);
  sealQ.userData.heldBy = t < DOWN ? { fig: haldor, hand: 'R' } : null;   // (the grips check measures it in his fist while he carries it)
  if (t < DOWN) { sealQ.position.copy(handOf(haldor, 'R')); sealQ.quaternion.setFromAxisAngle(V(0, 1, 0), haldor.rotation.y); }
  else { sealQ.position.copy(P(c.x + QS_OFF.x, SEAL_Y, c.z + QS_OFF.z)); sealQ.rotation.set(0, TREATY_YAW, 0); }
  sealL.position.copy(P(LSEAL.x, SEAL_Y - .006, LSEAL.z)); sealL.rotation.set(0, -.2, 0);
}

// ---- Haldor polishing his buckle: his left hand at the belt, a small circle, all the way up the path and while he stands, until the sleeve is taken (arm-gestures: spot 'belt')
const pH = G.perform(haldor);
// (B-35b: the polishing stops when the point is under his chin, not at the grab)
{ const keys = [{ f: 0, rest: true }], N = Math.round(E.BLADE1 * 30); let f = 12, k = 0;
  keys.push({ f, spot: 'belt', side: 'L', gap: .03, off: [-.01, .02, 0], ease: 'inout', bow: .06, elbow: 'out', hand: { palm: 'in', fingers: 'down' } });
  while (f < N) { f += 7; const a = k++ * PI / 2, r = .05; keys.push({ f, spot: 'belt', side: 'L', gap: .03, off: [-.01 + r * cos(a), .02 + r * sin(a), 0], elbow: 'out', hand: { palm: 'in', fingers: 'down' } }); }
  keys.push({ f: f + 12, rest: true, ease: 'inout' });
  pH.add(0, { L: keys, marks: {}, frames: f + 12 }); }
// ---- (B-35) Qi's seal: carried in his right fist up the hill (clip 18's carry), stamped on the treaty with a flourish (arm-gestures putDown, its fall begun 36 cm higher), then his hand flat on the sheet's near edge
//      slides it across toward Lucian (the hand's world key carried by the sheet), and the arm back to his side
const CARRY = [.02, -.5, .5];
G.hold(pH, 0, 'R', { arm: CARRY });
const stampG = (() => { const g = G.putDown(haldor, { side: 'R', at: STAMP_P, from: { arm: CARRY }, lean: .2, rest: false }), k = g.R;
  g.R = [k[0], { f: 9, world: STAMP_P, off: [0, .36, 0], ease: 'inout', bow: .12, drag: .3 }, { f: 13, world: STAMP_P, off: [0, .38, 0], drag: 0 }, { ...k[1], f: 16, ease: 'in' }, { ...k[2], f: 18 }, { ...k[3], f: 24 }];
  g.marks = { down: 18, end: 24 }; g.frames = 24; return g; })();
pH.add(E.STAMP, stampG);
pH.add(PUSH, { R: [{ f: 0, world: STAMP_P, drag: 0 }, { f: 8, world: edgeNow, off: [0, .04, 0], ease: 'inout', bow: .08, hand: { palm: 'down' } }, { f: 10, world: edgeNow, off: [0, .03, 0], drag: 0, hand: { palm: 'down' } },
  { f: 22, world: edgeNow, off: [0, .03, 0], drag: 0, hand: { palm: 'down' } }, { f: 34, rest: true, ease: 'inout', bow: .1, poleLead: 2 }],
  body: [{ f: -3, v: {} }, { f: 10, v: { lean: .22, spine: .15 }, ease: 'inout' }, { f: 22, v: { lean: .26, spine: .18 } }, { f: 34, v: {}, ease: 'inout' }], marks: {}, frames: 34 });
// ---- Corin: the sleeve taken in his left hand (the grab: clip 13's world key), held to the end
const pC = G.perform(corin);
// (B-35b, the coordinator: clip 20's copy found the fist 8 cm inside the forearm; a hand on a sleeve rests on it, at most about 2 cm in) a world key is the fist's middle (cineGesture spot()),
// so the point is 20 cm up Haldor's forearm from his hand, then out of its axis toward Corin's chest by the forearm box's half-depth that way and the fist box's, less SLEEVE_PRESS
const SLEEVE_PRESS = .012, _sq = new T.Quaternion(), _ss = V(0, 0, 0), _sn = V(0, 0, 0);
const halfAlong = (o, half, n) => { o.getWorldQuaternion(_sq).invert(); o.getWorldScale(_ss); _sn.copy(n).applyQuaternion(_sq); return Math.abs(_sn.x) * half[0] * _ss.x + Math.abs(_sn.y) * half[1] * _ss.y + Math.abs(_sn.z) * half[2] * _ss.z; };
const sleeve = () => { haldor.updateMatrixWorld(true); corin.updateMatrixWorld(true);
  const fo = haldor.foreR, h = haldor.handR.getWorldPosition(V(0, 0, 0)), e = fo.getWorldPosition(V(0, 0, 0)), ax = e.sub(h).normalize(), p = h.addScaledVector(ax, .2);
  const n = corin.getWorldPosition(V(0, 0, 0)).add(V(0, 1.3, 0)).sub(p); n.addScaledVector(ax, -n.dot(ax)); if (n.lengthSq() < 1e-6) return p; n.normalize();
  const A = haldor.spec.arm.size, fg = corin.fistL.geometry; if (!fg.boundingBox) fg.computeBoundingBox(); const fb = fg.boundingBox;
  const out = halfAlong(fo, [A[0] / 2, 0, A[2] / 2], n) + halfAlong(corin.fistL, [(fb.max.x - fb.min.x) / 2, (fb.max.y - fb.min.y) / 2, (fb.max.z - fb.min.z) / 2], n) - SLEEVE_PRESS;
  return p.addScaledVector(n, out); };
const T_GRAB = E.GRAB - 10 / 30, nf = s_ => Math.round(s_ * 30);
// (B-35) Corin bends over the treaty and his right hand goes to Luvale's seal as if to take it up and sign (arm-gestures: putDown's reach to a point on the table, without the release), held there until mid-laugh;
// then the hand comes up from the treaty with the blade (the sword kit's raise, below) as his left takes the sleeve
const LSEAL_HAND = P(LSEAL.x, SEAL_Y + .03, LSEAL.z), BENT = { lean: .36, spine: .24, twist: -.06, look: LSEAL_HAND, lookAmt: .55 };
{ const fr0 = Math.round((E.REACH - .45 - E.BEND) * 30), fr1 = Math.round((E.REACH - E.BEND) * 30), frR = Math.round((E.REV - E.BEND) * 30);
  pC.add(E.BEND, { R: [{ f: 0, rest: true }, { f: fr0, rest: true }, { f: fr1 - 4, world: LSEAL_HAND, off: [0, .06, 0], ease: 'inout', bow: .1, drag: .4, hand: { palm: 'down' } }, { f: fr1, world: LSEAL_HAND, ease: 'land', bow: 0, drag: 0, hand: { palm: 'down' } },
      { f: frR, world: LSEAL_HAND, drag: 0, hand: { palm: 'down' } }, { f: frR + 4, rest: true, ease: 'inout', bow: 0 }],
    body: [{ f: -3, v: {} }, { f: 16, v: BENT, ease: 'inout' }, { f: frR, v: BENT }, { f: frR + 10, v: {}, ease: 'inout' }], marks: { reach: fr1 }, frames: frR + 10 }); }
// (B-28, OPPS-clip19 row 1: BODY_ACTING S11, the grab, by its beats (bodyActingMoves.js:489-509): the arm drawn in for the wind, 2 frames of anticipation, 4 of strike onto the sleeve with a dead stop
//  (over 0, sink 0), hold 4, settle 8 as he bears down on it, the elbow folding down; the hand on the sleeve on the same frame as before, held to the end)
const ON = 10, HAND = { palm: 'down' };
const mG = pC.add(T_GRAB, { L: [{ f: 0, rest: true }, { f: ON - 6, arm: [.16, -.3, .4], elbow: 'down', ease: 'inout', bow: .08, hand: HAND }, { f: ON - 4, arm: [.16, -.3, .4], elbow: 'down', hand: HAND },
  { f: ON, world: sleeve, ease: 'out', bow: 0, hand: HAND, drag: 0, live: 0 }, { f: ON + 4, world: sleeve, hand: HAND, drag: 0, live: 0 }, { f: ON + 12, world: sleeve, elbow: 'down', ease: 'inout', bow: 0, hand: HAND, drag: 0 },
  { f: nf(END - T_GRAB), world: sleeve, elbow: 'down', hand: HAND, drag: 0 }],
  marks: { grab: ON }, frames: nf(END - T_GRAB) });   // (no body keys: his lean onto the sleeve brought his chest 6.4 cm onto the blade he raises at 17.9-18.3, the grips check; the arm's beats only)
// ---- the blade (sword-fight kit): Corin's right hand to the hilt at his hip, the sword out, then the blade stood up before Haldor's chest, its point under his chin; and each guard's draw, hand to hilt then to the guard
const KC = S.swordKit(corin, { hand: 'R' }), kq = qg.map(f => S.swordKit(f, { hand: 'R' }));
const HIP_AT = [.115, .40, .03], HIP_BLADE = [.1, -.3, 1];     // (drawn forward and a little down, clear of the hips; B-21 follow-up: the fist .04 of his height lower, on the hilt's grip below the breastplate, so the grip is outside the breastplate's box on the frames the sword leaves the scabbard: at y .44 it was 3.2 cm inside)
const poseHip = (f, kit, at = HIP_AT, blade = HIP_BLADE) => S.armed(f, kit.P.ready ? A.addPose(kit.P.ready, { lean: .02 }) : REST, { at, blade, flat: [1, 0, 0] });
// (B-28 follow-up, 2026-12-14, the grips check: Corin's blade lay 7.4 cm in his hips at 17.9-18.3, held at the hilt by his hip) his hilt held out from the hip: the fist further forward and the blade out to his right and less down
const HIP_C_AT = [.13, .40, .10], HIP_C_BLADE = [.4, -.15, 1];
const hipC = upper(poseHip(corin, KC, HIP_C_AT, HIP_C_BLADE)), hipQ = qg.map((f, i) => upper(poseHip(f, kq[i], i === 1 ? [.17, .41, .15] : HIP_C_AT, HIP_C_BLADE))), guardQ = kq.map(k => upper(k.guard)), midQ = qg.map((f, i) => upper(S.armed(f, A.addPose(kq[i].P.ready, { lean: .02 }), { at: [.34, .52, .36], blade: i === 1 ? [.55, .3, 1] : [.4, .3, 1], flat: [1, 0, 0] })));   // (B-35: qg1's out to his right, the grips check's 1.6 cm in the chest at the draw)   // (the sword out ahead on the way to the guard: the blade clear of the trunk)
let BLADE_C = null;                       // Corin's raised pose, solved below once everyone stands where the story puts them
const BD = [.04, .56, .83], TIPD = .42;   // (B-35: a short dagger, .5 m)  // the blade's way up and ahead ([right, up, forward] in Corin's frame) and the fist's distance to the point
// (B-21) the raise and the draws are body beats (cineActing act: anticipation, strike, hold, settle; BODY_ACTING S2, bodyActingMoves.js:160) through the SAME sword-kit poses as before
// (hip, out, guard; for Corin hip, then the solved blade): no smoothstep blends. A swing's shoulders and wrists are mixed as turns (`swing`), so the blade goes round the body, not through it.
// Corin's last beat has no overshoot, sink or breath: its hit is the solved pose, the point under the chin within 1 cm (I19-3).
const QUIET = { over: 0, sink: 0, drift: 0, breath: 0 };
let CORIN_ACT = null;
// (B-35b re-time, the contact probe: the sword kit's ready pose holds the off hand forward, and with Corin at Haldor's side by 41.03 his left fist went 11 cm into Haldor's forearm before the grab)
// the dagger poses keep the left arm as it hangs at rest; the grab (from T_GRAB) moves it
const restL = p => { const q = { ...p }; for (const k of Object.keys(q)) if (/^(arm|elbow|wrist|hand|fingers)L$/.test(k)) delete q[k]; for (const k of Object.keys(REST)) if (/^(arm|elbow|wrist|hand|fingers)L$/.test(k)) q[k] = REST[k]; return q; };
const LOW_C = restL(upper(S.armed(corin, A.addPose(KC.P.ready, { lean: .3, spine: .2 }), { at: [.1, .55, .42], blade: [.4, .8, .45], flat: [1, 0, 0] })));   // (B-35: the fist low over the treaty, the blade out ahead of him, clear of his arm and body)
const SHOW = E.BLADE1 - 8 / 30;   // (B-35b re-time: out of the sleeve as it starts to rise (41.02), not at the low pose (40.87): while he straightened, the low blade touched his own head or forearm, the grips check)
   // (B-35b: from the frame the fist is at the low pose, the blade standing up out of it: before, the blend from the seal swung it through his hips)   // the blade seen from here: out of his sleeve as the hand leaves the seal
const corinAct = () => A.act(corin, { base: t => ({ ...idle.corin(t) }), beats: [
  { name: 'the hand up from the treaty, the blade out of his sleeve', at: E.REV + 4 / 30, hit: LOW_C, anticipation: 0, top: 0, strike: 4, chain: true, swing: true, ...QUIET },
  { name: 'the blade up under his chin', at: E.BLADE1, hit: BLADE_C, anticipation: 0, top: 0, strike: 9, hold: 9e3, settle: 0, swing: true, then: BLADE_C, ...QUIET }] });   // (B-35: the hand comes up from the treaty, no hilt at the hip)
function corinPose(t) {
  const base = { ...idle.corin(t), y: F };
  swC.glint(.18 * Math.max(0, 1 - Math.abs(t - (E.BLADE1 - 4 / 30)) / (2 / 30)));   // (B-35b re-time: .45 washed the bronze out to cream for 3 frames)   // (B-35b: the bronze catching the sun as it comes out, 4 frames)
  swC.set(t < SHOW);    // (B-35: up his sleeve until the hand comes up from the treaty: nobody sees it coming)
  if (t < E.REV || !CORIN_ACT) return base;
  return { ...upper(CORIN_ACT(t)), y: F };
}
const GUARD_ACT = qg.map((f, i) => { const t0 = E.DRAW[i]; return A.act(f, { base: t => ({ ...idle.qg[i](t) }), beats: [
  { name: 'the hand to the hilt', at: t0 + .2, hit: hipQ[i], anticipation: 2, top: 0, strike: 4, chain: true, ...QUIET },
  { name: 'the sword out', at: t0 + .46, hit: midQ[i], anticipation: 0, top: 0, strike: 7, chain: true, swing: true, ...QUIET },
  { name: 'to the guard', at: t0 + .75, hit: guardQ[i], anticipation: 0, top: 0, strike: 8, hold: 9e3, settle: 0, swing: true, then: guardQ[i], over: .04, sink: .02, drift: 0 }] }); });
function guardPose(i, t) {
  const t0 = E.DRAW[i];
  if (t < t0) { swQ[i].set(true); return { ...idle.qg[i](t), y: F }; }
  swQ[i].set(t < t0 + .22);
  return { ...upper(GUARD_ACT[i](t)), y: F };
}

// ---- Haldor's body: chest out on the strut, then thrown back when the blade is set (chin up, weight on his heels), the fear in his stance
// (B-21) the chest puffed out is a beat on E.PUFF (cineActing act, BODY_ACTING S2's timing: anticipation 5, strike 4, settle; bodyActingMoves.js:160) into heroStand's chest (A.POSES.heroStand: lean -.06,
// the shoulders back) on his own stance, held; the arms are not in it (his left hand is on the buckle, his right hangs)
const H_REST = A.addPose(REST, { lean: -.03, spine: -.04, headPitch: .06 }), HERO = A.POSES.heroStand;
const PUFFED = A.addPose(H_REST, { lean: HERO.lean - .05, spine: -.08, tilt: HERO.tilt * .5, headPitch: .1 });
const PUFF_ACT = A.act(haldor, { base: t => ({ ...idle.haldor(t) }), beats: [{ name: 'the chest out', at: E.PUFF + .25, wind: A.addPose(H_REST, { lean: .04, spine: .03, headPitch: -.03 }), hit: PUFFED, anticipation: 5, top: 1, strike: 4, hold: 9e3, settle: 0, then: PUFFED, over: .06, sink: .02, breath: .01 }] });
const UPPER_KEYS = ['lean', 'spine', 'tilt', 'twist', 'headPitch', 'headYaw', 'headRoll'];
// (B-35b, the coordinator: his whole body tipped back ~30 degrees at the blade) the start is BODY_ACTING's reaction beat by its timing (bodyActingMoves.js:507 'gives ground': anticipation 3, strike 3,
// hold 7, settle 9), its recoil a third of the test's size (he is not struck: the blade is set, not driven), then held, chin up off the point; the puffed chest goes out of him as it comes
const FEAR_ACT = A.act(haldor, { base: t => ({ ...idle.haldor(t) }), beats: [{ name: 'the start', at: E.BLADE1 + 5 / 30, wind: A.addPose(H_REST, { lean: .02, headPitch: -.03 }), hit: A.addPose(H_REST, { lean: -.1, spine: -.06, headPitch: .22 }),
  anticipation: 3, top: 0, strike: 3, hold: 7, settle: 9, then: A.addPose(H_REST, { lean: -.05, spine: -.03, headPitch: .18 }), over: .04, sink: .01, breath: .01 }] });
function haldorBody(t) {
  const q = { ...idle.haldor(t), y: F }, p = PUFF_ACT(t), fa = FEAR_ACT(t), w = sm(E.BLADE1, E.BLADE1 + .2, t), gl = sm(E.ARRIVE - .3, E.ARRIVE + .6, t) * (1 - sm(E.BLADE1, E.BLADE1 + .2, t));   // (B-35b re-time: the gloat held until the point is under his chin, then the start)   // (B-35: the gloat: chin up)
  for (const k of UPPER_KEYS) { const a = p[k] ?? q[k], b = fa[k] ?? q[k]; if (a !== undefined || b !== undefined) q[k] = (a ?? 0) * (1 - w) + (b ?? 0) * w; }
  q.lean = (q.lean ?? 0) - .03 * gl; q.spine = (q.spine ?? 0) - .02 * gl; q.headPitch = (q.headPitch ?? 0) + .09 * gl;
  return q;
}
function bodiesAt(t, name) {
  setNear(name); tNow = t;
  const wh = wH(t), q = haldorBody(t);
  act(haldor, { x: wh.x, z: wh.z, yaw: wh.yaw, phase: wh.phase ?? 0, stride: wh.stride ?? 0, run: wh.run, y: F }, t, pH.pose(t, { x: wh.x, z: wh.z, yaw: wh.yaw }, q));
  const wg = wG(t); act(galen, { x: wg.x, z: wg.z, yaw: wg.yaw, phase: wg.phase ?? 0, stride: wg.stride ?? 0, run: wg.run, y: F }, t, { ...idle.galen(t), y: F });
  const wb = wB(t); act(bors, { x: wb.x, z: wb.z, yaw: wb.yaw, phase: wb.phase ?? 0, stride: wb.stride ?? 0, run: wb.run, y: F }, t, { ...idle.bors(t), y: F });
  const wl = w2(LUC.x, LUC.z); act(lucian, { x: wl[0], z: wl[1], yaw: SOUTH, y: F }, t, { ...idle.lucian(t), y: F });
  const wc = wC(t); act(corin, { x: wc.x, z: wc.z, yaw: wc.yaw, phase: wc.phase ?? 0, stride: wc.stride ?? 0, run: wc.run, y: F }, t, pC.pose(t, { x: wc.x, z: wc.z, yaw: wc.yaw }, corinPose(t)));
  qg.forEach((g, i) => { const w = wQ[i](t); act(g, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: F }, t, guardPose(i, t)); });
  LG.forEach(([x, z, yaw], i) => { const w = w2(x, z); act(lg[i], { x: w[0], z: w[1], yaw, y: F }, t, { ...idle.lg[i](t), y: F }); });
  skinAt(t); things(t);
}
// solve the raised blade: the point on the soft of Haldor's chin (the face plane's lower edge, a hand's breadth in from its front), the fist a blade's length (less the grip) back along BD from it; twice, the tip read back from the posed sword
const TNOW = E.BLADE1 + .8;   // (B-35b re-time: after Haldor's start has settled (its hit at BLADE1 + 5 f, hold 7, settle 9): solved on his recoil's hit, the settle brought his head 4-5 cm onto the point)
function solveBlade() {
  bodiesAt(TNOW, 'grab'); for (const f of everyone) f.updateMatrixWorld(true);
  const bx = new T.Box3().setFromObject(skin.plane), chin = V((bx.min.x + bx.max.x) / 2, bx.min.y + .015, (bx.min.z + bx.max.z) / 2);
  const hf = V(-sin(haldor.rotation.y + (haldor.head.rotation?.y ?? 0)), 0, -cos(haldor.rotation.y)); chin.addScaledVector(hf, -.015);   // (B-35b: 1.5 cm in from the chin's front edge, not 7: further in, the blade under it went 3.8 cm into the top of his chest)
  // (B-35b: the face's lowest edge is above the head block's underside, so the point was 7 cm up inside his head: now 1.2 cm under the head block's underside, where it is)
  if (haldor.skull?.geometry) { const sk = haldor.skull, g = sk.geometry; if (!g.boundingBox) g.computeBoundingBox(); const lp = sk.worldToLocal(chin.clone()); lp.y = g.boundingBox.min.y - .012 / sk.getWorldScale(V(0, 0, 0)).y; chin.copy(sk.localToWorld(lp)); }
  const cp = corin.position.clone(), yaw = corin.rotation.y, fw = V(-sin(yaw), 0, -cos(yaw)), rg = V(cos(yaw), 0, -sin(yaw)), H = heightOf(corin);
  const bd = rg.clone().multiplyScalar(BD[0]).add(V(0, BD[1], 0)).addScaledVector(fw, BD[2]).normalize();
  const local = p => { const r = p.clone().sub(cp); return [r.dot(rg) / H, (p.y - cp.y) / H, r.dot(fw) / H]; };   // (the kit's reach() poses the figure at the origin: the mark is kept here)
  let fist = chin.clone().addScaledVector(bd, -TIPD), at_ = local(fist);
  for (let i = 0; i < 3; i++) {
    BLADE_C = restL(upper(S.armed(corin, A.addPose(KC.P.ready, { lean: .02 }), { at: at_, blade: BD, flat: [1, 0, 0] })));
    act(corin, { x: cp.x, z: cp.z, yaw, y: F, phase: 0, stride: 0 }, TNOW, { ...BLADE_C, y: F }); corin.updateMatrixWorld(true);
    swC.set(false); corin.updateMatrixWorld(true);
    const tp = swC.tip.getWorldPosition(V(0, 0, 0)), err = chin.clone().sub(tp); at_ = at_.map((v, k) => v + [err.dot(rg), err.y, err.dot(fw)][k] / H);
    if (err.length() < .01) break;
  }
  BLADE_C = restL(upper(S.armed(corin, A.addPose(KC.P.ready, { lean: .02 }), { at: at_, blade: BD, flat: [1, 0, 0] })));
  return { chin: chin.toArray().map(v => +v.toFixed(2)), at: at_.map(v => +v.toFixed(3)) };
}

// ================================================================== faces (facial-acting S2 Corin locking in, S4 Haldor's fear; the guards each a different face)
const actors = Object.fromEntries(everyone.map(f => [f.name, f]));
const to = f => () => headOf(f);
const D0 = E.DRAW[0], D1 = E.DRAW[1], D2 = E.DRAW[2];
const TREATY = () => P(T_B.x, ALT_TOP, T_B.z), SEAL = () => LSEAL_HAND.clone();
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { haldor: 'smile', galen: 'calm', bors: 'doubt', lucian: 'grief', corin: 'calm', qg0: 'resolve', qg1: 'doubt', qg2: 'calm', lg0: 'resolve', lg1: 'grief', lg2: 'resolve', lg3: 'contempt', lg4: 'resolve', lg5: 'calm' },
  beats: [
    { who: 'haldor', t: 0, emotion: 'smile', amount: .45, look: to(lucian) }, { who: 'haldor', t: E.PUFF, emotion: 'smile', amount: .7, look: to(lucian) },
    { who: 'haldor', t: E.STAMP - .3, emotion: 'joy', amount: .6, look: TREATY }, { who: 'haldor', t: E.BACK1, emotion: 'smile', amount: .8, look: to(lucian) },
    { who: 'haldor', t: E.ARRIVE, emotion: 'joy', amount: .9, look: to(corin) },   // (B-35: 得意洋洋, gloating as Corin bends to sign)
    { who: 'haldor', t: E.HG + 6.5, emotion: 'joy', amount: 1, look: to(lucian) },   // (the laugh out to Lucian and the realms)
    { who: 'haldor', t: E.BLADE1 + .1, emotion: 'alarm', amount: .9, look: to(corin) }, { who: 'haldor', t: E.BLADE1 + .45, emotion: 'fear', amount: 1, look: to(corin) },   // (B-35b re-time: the grin held while the blade rises; the alarm's mouth leads by .13 s, so the grin goes on the arrival and the alarm is there 4-8 frames after; its beat .45 s before the cut to `grab`, or faceScript snaps it to the cut, FACE_TIMING.cutHold)   // (the grin freezes as the blade comes up)
    { who: 'galen', t: 0, emotion: 'calm', amount: .6, look: to(haldor) }, { who: 'galen', t: E.WINCE, emotion: 'pain', amount: .4, look: to(haldor) }, { who: 'galen', t: E.WINCE + 1.5, emotion: 'doubt', amount: .4, look: to(haldor) },
    { who: 'galen', t: E.STAMP, emotion: 'doubt', amount: .45, look: TREATY }, { who: 'galen', t: E.REV + .3, emotion: 'alarm', amount: .5, look: to(corin) },
    { who: 'bors', t: 0, emotion: 'doubt', amount: .35, look: to(lucian) }, { who: 'bors', t: E.REV + .3, emotion: 'alarm', amount: .6, look: to(corin) },
    { who: 'lucian', t: 0, emotion: 'grief', amount: .3, look: to(haldor) }, { who: 'lucian', t: DOWN - .1, emotion: 'grief', amount: .6, look: TREATY },   // (B-35: grey-faced, he cannot touch it)
    { who: 'lucian', t: E.STEP, emotion: 'grief', amount: .45, look: to(corin) }, { who: 'lucian', t: E.REV + .2, emotion: 'surprise', amount: .5, look: to(corin) }, { who: 'lucian', t: E.BLADE1, emotion: 'alarm', amount: .35, look: to(haldor) },
    { who: 'corin', t: 0, emotion: 'calm', amount: .7, look: to(haldor) }, { who: 'corin', t: E.STEP - .3, emotion: 'calm', amount: .8, look: TREATY }, { who: 'corin', t: E.REACH - .5, emotion: 'resolve', amount: .45, look: SEAL },
    { who: 'corin', t: E.REV - .15, emotion: 'resolve', amount: .9, look: to(haldor) },
    { who: 'corin', t: E.KN - .3, emotion: 'resolve', amount: 1, look: to(haldor) }, { who: 'corin', t: E.KN + 4.9, emotion: 'fury', amount: .7, look: to(haldor) }, { who: 'corin', t: E.KN + 6.55, emotion: 'resolve', amount: 1, look: to(haldor) },   // (B-21, FACIAL S2: the resolve rising to fury on "blood", then set again on "Choose")
    { who: 'qg0', t: 0, emotion: 'resolve', amount: .5, look: to(haldor) }, { who: 'qg0', t: D0 - .2, emotion: 'fury', amount: .9, look: to(corin) },
    { who: 'qg1', t: 0, emotion: 'doubt', amount: .3, look: to(haldor) }, { who: 'qg1', t: D1 - .2, emotion: 'alarm', amount: .9, look: to(corin) },
    { who: 'qg2', t: 0, emotion: 'calm', amount: .4, look: to(haldor) }, { who: 'qg2', t: D2 - .2, emotion: 'contempt', amount: .85, look: to(corin) },
    { who: 'lg0', t: 0, emotion: 'resolve', amount: .5, look: to(haldor) }, { who: 'lg0', t: E.REV + .3, emotion: 'resolve', amount: .75, look: to(haldor) },
    { who: 'lg1', t: 0, emotion: 'grief', amount: .35, look: to(haldor) }, { who: 'lg1', t: E.REV + .3, emotion: 'alarm', amount: .45, look: to(corin) },
  ],
  lines: [{ ...LINES[0], emotion: 'smile', amount: .8, after: 'smile' }, { ...LINES[1], emotion: 'doubt', amount: .6, after: 'doubt' }, { ...LINES[2], emotion: 'joy', amount: 1, after: 'alarm' },
    { ...LINES[3], emotion: 'resolve', amount: 1, after: 'resolve' }, { ...LINES[4], emotion: 'fear', amount: 1, after: 'fear' }] });
const NAMES = Object.keys(actors);
const FACES = Object.fromEntries(SHOTS.map(s => [s.name, NAMES]));
function applyFaces(t, names) { for (const n of names) actors[n].updateMatrixWorld(true); face.apply(t, names, { headShare: .22 }); }

// ================================================================== the bodies, shot by shot (near plane set on each shot's first frame)
const NEAR = { field: .3, est: .6, strut: .3, gal: .3, cor: .4, grab: .3, snap: .2, draw: .3, ck: .3, ha: .3, wide: .6, blade: .1, gloat3: .15, war1: .5, duelA: .3, duelB: .3, cost: .3, riders: .5, rout: .5, knees: .3, bnr: .15, tre: .2, trudge: .3, plant: .3, stamp: .2, luc: .3, gloat: .3, sign: .3, gloat2: .3 };
function setNear(name) { const nn = NEAR[name] ?? .4; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } }
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const FS = fieldScene2({ cast: FC, scene, act, at: SH.field, len: 1.5 });
const WS = warScenes({ scene, act, sets, cast: WC, S: SH });
const HOST = kestrelHost({ scene, cast: WC, at, heightAt: kestrelHeight, G0 });   // (B-36: Luvale's host at the hill's north foot, drawn on every frame)
// ---- plant (B-35): flashes/field.js's field shown as the planting: Qi's banner still rocking in the ground where it was just driven in, its two guards at their posts; the farmer not yet on the road
const PL = (() => { const Q = pocketFrame({ origin: placeAt2('luvale', FIELD_AT.origin), yaw: FIELD_AT.yaw }), P = (x, h, z) => Q.at(x, G0 + h, z), holder = scene.getObjectByName('Qi banner in the field')?.parent;
  const lens = pushIn(() => ({ pos: P(5.0, 1.4, -2.5), look: P(3.6, 2.4, 7.5), fov: 38 }), { from: SH.plant, rate: .05 });
  return { pose(t) { FS.pose(t); FC.farmer.visible = false;
      if (holder) { const dt = Math.max(0, t - SH.plant); holder.rotation.x = .11 * Math.exp(-1.6 * dt) * Math.sin(8.5 * dt + .4); } },
    reset() { if (holder) holder.rotation.x = 0; }, cam: (t, k) => deep(lens(t, k)), subject: () => P(3.5, 2.2, 7.5) }; })();
const keyOf = n => WAR_KEY[n] ?? (n === 'field' || n === 'plant' ? FIELD_KEY : 'e2Kestrel');
const directors = { kestrel: t => { const n = shotAt(t).name; setNear(n); HOST.draw(t); WS.off(); FS.off(); PL.reset();
  if (WS.pose(n, t)) return; if (n === 'plant') { PL.pose(t); return; } if (n === 'field') { FS.pose(t); return; }
  bodiesAt(t, n); applyFaces(t, FACES[n] ?? NAMES); } };

// ================================================================== the lenses (B-21, the skills fix: every lens is the camera kit's; SKILL_CALLS rule 2)
// frameFor / framedShot (cameraShotsFilm.js:326-379); every hold moves at the CAMERA test's rates (a close-up 8% a second, :379; a two-shot 9%; the line-up's dolly .65 m/s, :331; the company's
// crane .45 m/s, :333); the focus on the eyes (cineFaceAct eyePoint) by Camera.fewSharp (crowdShotsFilm.js:320-346, as clips 12 and 16 now do) or twoSharp on the two pairs of eyes (cameraShotsFight.js:210)
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const fixed = (pos, look, fov, rate = .02, from = 0) => pushIn(() => ({ pos: P(...pos), look: P(...look), fov }), { from, rate });
const eyesOf = f => { f.updateMatrixWorld(true); return eyePoint(f, V(0, 0, 0)); };
const few = (cam, figs, o) => (t, k) => Camera.fewSharp(cam(t, k), figs.map(eyesOf), o);
const endOf = name => { const i = SHOTS.findIndex(s => s.name === name); return SHOTS[i + 1]?.at ?? END; };
const grow = (name, subj, o, rate = .08) => framedShot({ pose: t => bodiesAt(t, name), subject: subj, ease: false, keys: [{ t: SH[name], ...o }, { t: endOf(name), ...o, size: o.size * (1 + rate * (endOf(name) - SH[name])) }] });
const face1 = (name, fig, o, behind = 6) => few(grow(name, fig, { ...shotKind('closeUp'), ...o }), [fig], { behind });
const yawFrom = (dx, dz) => Math.atan2(-dx, -dz);
// a walker followed by a key every 7 frames, each framed on his pose (cameraShotsFilm.js:326 closeOnRun), then a last key that holds him `rate` a second bigger
const onWalk = (name, subj, t0, t1, o, rate = .05, last = null) => { const n = Math.floor((t1 - t0) * FPS / 7), keys = Array.from({ length: n + 1 }, (_, i) => ({ t: t0 + 7 * i / FPS, ...o }));
  const tl = keys.at(-1).t, te = endOf(name); if (te > tl + .1) keys.push({ t: te, ...o, ...last, size: (last?.size ?? o.size) * (1 + rate * (te - tl)) });
  return framedShot({ pose: t => bodiesAt(t, name), subject: last?.subject ? (t => (t > tl + 1e-3 ? last.subject : subj)) : subj, ease: false, keys }); };
// (the lenses are made on the first frame, after the blade is solved: their keys frame Corin as he will stand)
let CAMS = null;
const makeCams = () => ({
  // est (B-36: from behind Qi's party, south-south-east and 7 m up, so Lucian at the altar and Luvale's host at the hill's far foot are before them): the party up the path, Luvale at the altar: a key at each end of the shot from the old side (north-west, high), the lens travelling between them
  est: few(pushIn(() => ({ pos: P(2.8, 16.0, 21.0), look: P(.4, 10.0, -5.0), fov: 44 }), { from: SH.est, rate: .03 }), [haldor, lucian, corin], { behind: 6 }),   // (B-36: 6 m over the south slope behind Qi's party, so the altar, Lucian's guard and Luvale's host at the north foot are all before them)
  // strut: the lens backs before him as he struts up, on his left (his buckle hand), the knee up, then holds him growing as he puffs out (CROWD_SHOTS S12's lens before walkers; CAMERA closeOnRun)
  strut: few(onWalk('strut', haldor, SH.strut, E.WALK1, { size: .72, height: 'chest', side: 'frontLeft', tilt: 0, fov: 40, x: .05 }), [haldor, galen], { behind: 4 }),
  gal: face1('gal', galen, { size: 1.5, side: 'frontLeft', height: 'chest', tilt: 0, headroom: .2 }),
  // (B-35) stamp: over the altar onto the treaty and his face (clip 21's deeds lens: 1.3 m over the altar's top, 1.8 m beyond the sheet, looking down across it), the sheet sliding toward the lens
  // (B-35b: at the altar's height across it, ARM_ACTING G7's table lens: the seal's fall onto the sheet, his face over it)
  stamp: (() => { const c = pushIn(() => ({ pos: P(1.35, ALT_TOP + .45, .35), look: P(2.05, ALT_TOP + .35, 2.0), fov: 44 }), { from: SH.stamp, rate: .05 }); return (t, k) => Camera.fewSharp(c(t, k), [eyesOf(haldor)], { behind: 4 }); })(),
  // luc: CAMERA S14 `last` level (the tilt sweep): Lucian grey-faced, his eyes on the treaty
  luc: face1('luc', lucian, { size: 1.3, side: 'frontRight', height: 'chest', tilt: 0, headroom: .2 }),
  // gloat / gloat2: CAMERA S14 `last` level (not rage: no Dutch tilt, SKILL_CALLS), from his front-left over the altar: leaning back, his hand on the buckle (gloat from the waist), then closer for the laugh,
  // Corin bent at the right of the frame; the blade comes up into it under his chin
  gloat: few(grow('gloat', haldor, { ...shotKind('closeUp'), size: 1.0, side: 'frontLeft', height: 'waist', tilt: 0, headroom: .15 }), [haldor], { behind: 5 }),
  sign: (() => { const c = pushIn(() => ({ pos: P(2.0, ALT_TOP + .5, -.25), look: P(2.6, ALT_TOP + .3, 2.1), fov: 38 }), { from: SH.sign, rate: .05 }); return (t, k) => Camera.fewSharp(c(t, k), [eyesOf(haldor), P(LSEAL.x, SEAL_Y, LSEAL.z)], { behind: 4 }); })(),   // (B-35b: ARM_ACTING G7's table lens from Lucian's side)
  // (B-35b) gloat3: CAMERA S14 `last` level, pushed as CAMERA S12's flash (cameraShotsFilm.js:369 flashA, 30% a second), from his front on Corin's side and a little low: the grin freezing,
  // the head going with it (look x 2.6, not 2.5: the scout's HEAD, Bors's head just off the left edge with his body in), then the bronze rising into the frame from below on the left and stopping under his chin, catching the sun
  gloat3: (() => { const c = pushIn(() => ({ pos: P(3.0, F + 1.75, 1.55), look: P(2.6, F + 1.55, 3.2), fov: 44 }), { from: SH.gloat3, rate: .1 }); return (t, k) => Camera.fewSharp(c(t, k), [eyesOf(haldor)], { behind: 4 }); })(),
  gloat2: few(grow('gloat2', haldor, { ...shotKind('closeUp'), size: 1.0, side: 'frontLeft', height: 'chest', tilt: 0, headroom: .15, also: [P(3.08, F + 1.2, 2.28)] }), [haldor], { behind: 5 }),
  // cor: Corin round the altar's east end, followed side-on from the east (his left) a key every 7 frames; Lucian behind him soft
  // (his heading held: the lens does not swing round with him as he turns to Haldor, into Bors's back; the last key frames the two from the grab's side, the same screen line)
  cor: few(onWalk('cor', corin, SH.cor, E.ARRIVE, { size: .7, height: 'chest', side: -70, facing: PI, tilt: 0, fov: 40 }, .05, { subject: [corin, haldor], size: .8, side: 0, facing: yawFrom(.84, .54) }), [corin, haldor], { behind: 4 }),
  // grab: the pair from the south-east (the old side), the blade coming up between them; a push of 9% and both pairs of eyes sharp
  grab: twoSharp(grow('grab', [haldor, corin], { ...shotKind('twoShot'), size: 1.3, facing: yawFrom(.84, .54) }, .09), () => eyesOf(haldor), () => eyesOf(corin)),   // (B-28, kept in the parity round: BODY S11's side lens, tried, put Bors beside them across two thirds of the frame)
  // (B-28, OPPS-clip19 row 2: CAMERA_SHOTS S11 `snap` by its call, cameraShotsFilm.js:363: a hard cut, a framed shot pushed 5 % a second with an arc of 4, held 10 frames, then a snap zoom of 15 % in 2 frames;
  //  here on the copper blade under Haldor's chin, from his front-left, as the guards' steel is about to ring)
  snap: few(snapZoom(pushIn(framedShot({ pose: t => bodiesAt(t, 'snap'), subject: [haldor], keys: [{ t: SH.snap, ...shotKind('closeUp'), size: 1.4, side: 'frontLeft', height: 'chest', tilt: 0 }] }), { from: SH.snap, rate: .05, arc: 4 }), { at: SH.snap + 10 / 30, by: .15, frames: 2 }), [haldor], { behind: 6 }),
  // draw: CROWD_SHOTS S3 (crowdShotsFilm.js:320-322): the three from the knee with the whole of each raised sword inside (weapon 1), Haldor and Corin inside too (`also`), a small move across
  // and in (truck .12, push .03, arc 1.5), framed when all three are drawn; from the guards' front-left, over Corin's shoulder clear of him; the three guards' eyes sharp, each draw on its own frame
  draw: few(pushIn(truck(framedShot({ pose: t => bodiesAt(t, 'draw'), subject: qg, keys: [{ t: E.DRAW[2] + .8, size: .54, height: 'knee', side: 'frontLeft', fov: 40, weapon: 1, tilt: 3, x: 0, margin: .1 }] }), { from: SH.draw, across: .12 }), { from: SH.draw, rate: .03, arc: 1.5 }), qg, { behind: 11 }),   // (parity round: CROWD S3 `standThree` whole, crowdShotsFilm.js:323: the three guards from the knee, the roll; Haldor and Corin had widened it, all five small and sharp)
  // ck: FACIAL_ACTING S2 / CAMERA S14: the lock-in close-up from under the chin, tilted (the close-up kind's 10 degrees), a push of 8%
  ck: face1('ck', corin, { size: 1.3, side: 'frontLeft', height: 'chest', tilt: 0 }),   // (the tilt sweep, 2026-12-15: level; a tilt only on battle action or a raging, shouted line): his threat is cold, not shouted
  ha: few(pushIn(framedShot({ pose: t => bodiesAt(t, 'ha'), subject: haldor, keys: [{ t: SH.ha + .3, ...shotKind('closeUp'), tilt: 0, side: 'frontLeft', x: .12 }] }), { from: SH.ha, rate: .08 }), [haldor], { behind: 4 }),   // (parity round: CAMERA S14 `last` whole, cameraShotsFilm.js:378; was the 2026-12-11 fixed lens)   // (the 2026-12-11 lens, kept: from Haldor's open north side over the altar; a push of .05, focus on his eyes)
  // wide: the CAMERA test's company shot (cameraShotsFilm.js:333: crowdHold from over the heads, a crane rising .45 m/s, the look held), from the old side (south-east)
  wide: few(truck(framedShot({ pose: t => bodiesAt(t, 'wide'), subject: [haldor, corin, lucian, ...qg], keys: [{ t: SH.wide + 1, ...shotKind('crowdHold'), size: .62, facing: yawFrom(.6, .8) }] }), { from: SH.wide, up: .45, along: .2, pan: 0 }), [haldor, corin, lucian], { behind: 6 }),
});
const QS = new URLSearchParams(location.search);
const OV = Object.fromEntries((QS.get('cams') || '').split(';').filter(Boolean).map(q => { const [n, v] = q.split(':'); return [n, v.split(',').map(Number)]; }));
const camsAt = t => { if (!CAMS) { CAMS = makeCams(); CAMS.field = t => FS.cam(t); Object.assign(CAMS, WS.cams); CAMS.plant = PL.cam; for (const [n, v] of Object.entries(OV)) CAMS[n] = fixed(v.slice(0, 3), v.slice(3, 6), v[6], 0, SH[n]); bodiesAt(t, shotAt(t).name); } return CAMS; };
const SUBJ0 = null;
const SUBJ = { ...Object.fromEntries(WAR_SHOTS.map(n => [n, WS.subject(n)])), plant: PL.subject, stamp: [haldor], luc: [lucian], gloat: [haldor], sign: [corin], gloat2: [haldor], blade: [haldor], gloat3: [haldor], field: () => FS.subject(), est: [haldor, lucian, corin], strut: [haldor], gal: [galen], cor: [corin, lucian], grab: [haldor, corin], snap: [haldor], draw: [haldor, corin, ...qg], ck: [corin], ha: [haldor], wide: [haldor, corin, lucian] };
const CLOSE = ['strut', 'gal', 'grab', 'snap', 'ck', 'ha', 'stamp', 'luc', 'gloat', 'sign', 'gloat2', 'blade', 'gloat3'];
const EXPO = { tre: 1.2, field: 1.0, est: 1.0, strut: 1.0, gal: 1.0, cor: 1.0, grab: 1.0, draw: 1.0, ck: 1.0, ha: 1.0, wide: 1.0 };
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const o = camsAt(t)[shot.name](t, k); return o.lens ? o : deep(o); } }));
const SUN = { dir: [.35, .75, .45], color: '#fff0d6', intensity: 3.0, shadow: .9, soft: .05 };
const rig = createLookRig(stage, { default: 'natural' });
// (B-44: each battle of the war years its own day, CINEMATIC_LOOK's named looks: war1 a clear morning (natural), the south duel a low afternoon sun with long shadows (natural, sun 18 degrees up, warm), the cost an overcastBattle fog,
//  the riders goldenHour, the last battle (rout, knees, bnr) duskSmoke; every other shot as before)
const SUN_LOW = { dir: [.85, .32, .4], color: '#ffd9a8', intensity: 3.4, shadow: .9, soft: .05 };
const WAR_LOOK = { duelA: { time: 'day', sun: SUN_LOW }, duelB: { time: 'day', sun: SUN_LOW }, cost: { name: 'overcastBattle' }, riders: { name: 'goldenHour' }, rout: { name: 'duskSmoke' }, knees: { name: 'duskSmoke' }, bnr: { name: 'duskSmoke' } };
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: SUN, subject: SUBJ[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: EXPO[sh.name] ?? 1.0, ...(WAR_LOOK[sh.name] ?? {}) } })));

compactCast(cast, { skipHidden: true });
const SOLVED = solveBlade(); CORIN_ACT = corinAct();
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 1919, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t, keyOf(shotAt(t).name)), directors, soundtrack, wavBase64, reset() {} });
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
Object.assign(window.pilot, { checkSolids: checkBlocks, solidsAllow: [
  { a: 'corin', b: 'haldor', from: E.GRAB - .1, to: END, why: "Corin's hand holds Haldor's sleeve; the blade's point rests under his chin (the story: the knife at his throat)" }], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { HOST, LG, WS, PL, treaty, sealQ, sealL, treatyAt, stage, at, sets, haldor, galen, bors, lucian, corin, qg, lg, swC, swQ, skin, bodiesAt, SOLVED, poseAt: t => directors.kestrel(t) } });
