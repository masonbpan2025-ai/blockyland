import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactFigure, compactPilot } from '../../../cineCompact.js';
import { pushIn, truck, frameFor, framedShot, shotKind, smearOf, rackFocus } from '../../../cineShots.js';
import * as AR from '../../../cineArchery.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as S from '../../../cineSwordFight.js';
import * as DR from '../../../cineDrum.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { lensCull } from '../../../cineCrowd.js';   // (B-27, the vanish sweep: draws cut only from what is not in the frame)
import { createModelArmy } from '../../../cineArmy.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import { poseFigure, wristFists } from '../../../ironFigure.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { BLOCKS } from '../../../../blocks.js';
import * as Cb from '../../../brokenCastGemini4.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as EC from '../cast.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { layHelmet } from './clip21/helmet.js';
import { makeSets, F, TOP, QB, STD, FP, HM, DZ, FLAGS } from './clip26/sets.js';
import { E, END, FPS, FRAMES, LINES, S as SH, SHOTS, BEATS, PERIOD, corpsBeat } from './clip26/timeline.js';
import { MIX, makeSound } from './clip26/sound.js';
export { END, E, FPS, FRAMES, LINES, MIX };
export const S_ = SH;

// Clip 26 (V.3, the host musters; the end of episode 2), the speed process, 2026-12-12 (clips/INVENTIONS.md I26-1..). It opens in clip 25's war room on the slow fierce grin spreading across Haldor's face, where clip 25 stopped; he steps round
// Galen to the table, takes the golden helmet (clip 21's prop, arm-gestures' hand to it, then to his crown) and puts it on. Cut to Goldport's parade square: the host drawn up (one template a kind, instanced: azure-and-gold swordsmen with the
// shields, archers, heavy cavalry in the gilded barding, each man at his own phase and breath, the horses tossing their heads), the Emperor's crimson standard flying beside Qi's anchor banner (episode 1's flag(): cloth that waves). Haldor
// strides out before it, Galen at his shoulder, draws his game's golden sword from the hip (the sword-fight kit's hand to the hilt, the blade out, stood up) and, on ha-march, raises it (looked at from lowHero, CAMERA S4). The war drums are the
// drumming skill's corps (five drummers, five great drums, each his own humanized list, each stroke keyed to its sound); the swordsmen beat their swords on their shields on the drums' beat, each at his own offset; the host roars from four real
// takes; the picture goes to black and the card (episode 1's form) carries the drums to the end.
// Round B-28 (2026-12-14, the skills' scenes): the corps beats a march from the cut to the square and doubles on "Sound the war drums!", the cut to dm on the first doubled stroke (DRUMMING S6 -> S7 -> S8: lh is the order,
// dm rakes the row from its end, d2 two skins); cd is DRUMMING S16, rising back over the drums to the host as the swords go up, into the fade. The vanish sweep's fix is kept (no per-shot army table read, lensCull).
const sets = await makeSets();
const { stage, scene, at } = sets;
const { PI, sin, cos, min, max, exp, abs, floor } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const [OX, , OZ] = at(0, 0, 0);
const W2 = (x, z) => ({ x: x + OX, z: z + OZ });
const SOUTH = PI, NORTH = 0, EAST = -PI / 2, WEST = PI / 2;
const sm = (a, b, t) => { const k = min(1, max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const hsh = (i, a) => { const s = sin((i + 1) * 12.9898 + a * 78.233) * 43758.5453; return s - floor(s); };

// ================================================================== the cast
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [haldor, galen] = await Promise.all([K.makeFigure('haldorArmour', { name: 'haldor' }), K.makeFigure('galen', { name: 'galen' })]);
const dms = await Promise.all([0, 1, 2, 3, 4].map(k => copy('qiSwordsman0', () => EC.qiSwordsman(k), `dm${k}`)));      // Qi's drummers, one to each great drum
// (B-21 skills round) sh: three of the front rank as full figures with the cast's sword and board (CROWD S3's few: crowdShotsFilm.js:200-207, 323-324), at the slots of front-rank columns 3-5 (between drums 0 and 1, clear of the standards)
const FR_COL = [2, 3, 4];   // (B-39: columns 2-4 of 17 at 1.85 m stand about where 3-5 of 26 stood, between drums 0 and 1)
const frs = await Promise.all(FR_COL.map((c, k) => copy('qiSwordsman0', () => EC.qiSwordsman(k), `fr${k}`)));
const OFF = ['sword', 'weapon', 'bow', 'shield', 'mace', 'spear', 'staff', 'stick', 'tip', 'crop', 'crossbow'];
const hide = f => { for (const k of OFF) if (f.props?.[k]) f.props[k].visible = false; for (const o of Object.values(f.props ?? {})) if (o && o.parent && (o.parent === f.handR || o.parent === f.handL) && o !== f.props.helmet) o.visible = false; };
for (const f of [haldor, galen, ...dms]) hide(f);
// layers that lay flush (the outfits check): the boot cuffs and the scout's mantle plates, each made a few millimetres bigger than the one beside it
const apart = (fig, rules) => fig.traverse(o => { if (!o.isMesh || !o.geometry || o.name === 'frost') return; o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox, sz = [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z];
  for (const [want, extra, alt] of rules) if (want.every((w, i) => abs(w - sz[i]) < .004)) { const n = (apart.n = (apart.n ?? 0) + 1); o.scale.set(...sz.map((v, i) => (v + (alt && n % 2 ? (Array.isArray(alt) ? alt[i] : alt) : (Array.isArray(extra) ? extra[i] : extra))) / v)); break; } });
const CUFF = [[.25, .1, .29], [.03, .016, .016], [.03, .06, .06]], MANTLE = [[[.58, .12, .58], .01], [[.06, .655, .58], .03], [[.58, .655, .06], .05], [[.07, .625, .07], .07]];
apart(haldor, [CUFF]); apart(galen, [CUFF]); for (const f of [...dms, ...frs]) apart(f, [CUFF]);
// Haldor's golden sword (clip 20's armWith: the game's sword in his right fist, sheathed on his right hip: a scabbard on the thigh), drawn in this clip
async function armWith(f, item, length) {
  // Haldor's golden sword is the cast's (castIndex haldorArmour: the flat to his front, the armour's gold, the dark outline; B-10 2026-12-12): kept, with only the scabbard and the draw made here
  const own = item === 'golden_sword' && f.props?.sword?.userData?.gameItem === 'golden_sword' ? f.props.sword : null;
  if (item === 'golden_sword') console.info(`[clip26] Haldor's sword: ${own ? "the cast's" : 'MADE HERE (the cast gave none)'}`);
  if (!own) for (const k of ['sword', 'weapon', 'spear']) if (f.props?.[k]) { f.props[k].parent?.remove(f.props[k]); delete f.props[k]; }
  const sw = own ?? await createMinecraftSword(f.handR, item, { length, depth: .062 });
  const pommel = new T.Object3D(); pommel.name = 'PommelGrip'; pommel.position.set(0, -.12, 0); sw.add(pommel); sw.userData.pommelGrip = pommel;
  sw.userData.mcSword = true; sw.userData.hold = 'upright'; f.props.sword = sw; f.props.weapon = sw; const tip = new T.Object3D(); tip.position.y = length; sw.add(tip); f.props.tip = tip;
  A.gripAtGuard(sw); wristFists(f); f.userData.hold = null; sw.visible = true;
  // (B-39, 2026-12-16: hung straight down the right thigh, its tip and scabbard were 27-39 cm in the floor before the draw (b38/low-sweep.txt). Now worn at the belt on the hips, angled back
  //  43 degrees, as a sheathed sword hangs: the hilt 6 cm over the hip line beside the right thigh, the tip clear of the floor; it no longer swings with the thigh. The draw takes it from there)
  const home = { pos: sw.position.clone(), quat: sw.quaternion.clone() }, hip = { pos: V(0, 0, 0), rot: new T.Euler(PI, 0, 0) };
  const h = Math.max(.2, length - .22), sh = new T.Mesh(new T.BoxGeometry(.07, h, .06), new T.MeshStandardMaterial({ color: 0x2a1c12, roughness: .8 }));
  const belt = new T.Group(); belt.name = 'swordBelt'; belt.position.copy(f.legR.position).add(V(.17, .09, .01)); belt.rotation.set(-.85, 0, 0);   // (49 degrees back, 9 cm over the hip joint: at 43 and 6 cm the tip came down to the carpet, b39/side-bors) f.hips.add(belt);
  sh.position.set(0, -.22 - h / 2, 0); belt.add(sh);
  const st = { sw, tip, sheathed: null, set(on) { if (on === st.sheathed) return; st.sheathed = on;
    if (on) { belt.add(sw); sw.position.copy(hip.pos); sw.rotation.copy(hip.rot); } else { f.handR.add(sw); sw.position.copy(home.pos); sw.quaternion.copy(home.quat); } } };
  st.set(true); return st;
}
const swH = await armWith(haldor, 'golden_sword', .98);
// the helmet: lying on the table as clip 25 left it (clip 21's layHelmet), then in his fist, then on his head
const helmet = haldor.props.helmet;
compactFigure(haldor, { skipHidden: true });   // (Haldor is compacted with the helmet on his head: once it lies on the table it is no longer his, and it is 60 draws)
const HOME = { parent: helmet.parent, pos: helmet.position.clone(), quat: helmet.quaternion.clone(), scale: helmet.scale.clone() };
layHelmet(helmet, scene, P, TOP);
const LAY = { pos: helmet.position.clone(), quat: helmet.quaternion.clone() }, WS = helmet.scale.clone();
const HC = new T.Box3().setFromObject(helmet).getCenter(new T.Vector3());
helmet.quaternion.identity(); helmet.updateMatrixWorld(true); const HH = (b => b.max.y - b.min.y)(new T.Box3().setFromObject(helmet)); helmet.quaternion.copy(LAY.quat); helmet.updateMatrixWorld(true);
const cast = [haldor, galen, ...dms, ...frs];
const story = { id: 'broken-blocks-2-clip26', subsEndAtCut: true, title: '临淄', englishTitle: 'The host musters', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, posterTime: E.RAISE + .8, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .03, headPitch: .03 });
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const live = (seed, base, energy = .03) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const lvl = p => ({ ...p, headRoll: 0 });                                              // (the head's roll kept within 10 degrees)
const idle = { haldor: live(81, lvl(A.addPose(REST, { lean: .03 })), .02), galen: live(82, lvl(A.addPose(REST, { lean: .03 })), .012) };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };

// ================================================================== where they stand and walk
const rt = (t, x, z, o) => [t, W2(x, z).x, W2(x, z).z, ...(o ? [o] : [])];
// (B-39, 2026-12-16, the B-37 rule: at 0.8 m Galen's left forearm was 11.5 cm in Haldor's right forearm (0-3.1 s). Haldor stands where clip 25 now leaves him,
//  1.55 m east of Galen)
// (B-39, the coordinator, 2026-12-16: the helmet now lies at clip 21's new place (clip21/helmet.js HELMET_AT [-3.38, 10.7], 0.4 m south onto the table, moved by clip 21's fixer): 1.15 m from his old
//  mark at the north rim, out of his reach without a lean past the test's. He takes it from the table's west end now, where it lies 0.77 m before him (his mark 0.55 m back from the end, so his cuffs clear the table by 0.15 m), as it lay 0.75 m before his old mark: his way round
//  behind Galen keeps 1.3 m from Galen's middle (at 1.1 m their swinging arms met, clip 23's pass, b39/gap-after.txt) and goes round the table's north-west corner. 5.6 m, so he sets off at 1.3 s (E.WALK
//  1.4, was 2.9: gr gives 1.2 s to hm), at 1.9 m/s (his old way was 3.6 m at 2.3 m/s); the hands on the helmet (E.GRAB) and the crowning (E.CROWN) are where they were)
const HX = -.6, GX = -2.15, TW = 3.0, HT = [-4.25, 10.65], TAKE_YAW = SOUTH + PI / 2;   // (TAKE_YAW: facing east, turned the short way from the south)
// the war room: Haldor steps round behind Galen (clear of him) and round the table's north-west corner to its west end, where the helmet lies before him; faces the table there
// (B-39, 2026-12-16, the coordinator: Haldor's buckle and cuffs were 4-9 cm inside the table's top at the rim (z 9.55-9.6; b39/clear-before.txt, the top box from clip10/sets.js): every mark of his at the north rim is at z 9.22, so his armour clears the top by 0.1 m: at 9.39 his right cuff still came to 0-2 cm of it as he spoke, and walking side-on along the rim his right arm went in, b39/clear-after.txt)
const wHw = route([rt(0, HX, 9.22, { yaw: SOUTH }), rt(E.WALK - .1, HX, 9.22, { yaw: SOUTH }), rt(E.WALK + .28, -.95, 9.0, { yaw: PI / 4 }), rt(E.WALK + .72, -1.6, 8.35, { yaw: WEST }),
  // (B-39, the table probe b39/clear-final.txt: passing the table's west end at x -4.0 his left arm went 7.7 cm into its north-west leg and under its top; and from a mark 0.55 m off the end (b39/clear-final2.txt,
  //  b39/sheet-take.jpg) the helmet was at the end of his arm (0.82 m) and the take bowed him down until his upper arms were in the top: he comes down the west end 0.6 m off it, facing south,
  //  turns to the table and steps up to 0.4 m off it (HT), where his shoulders are 0.5-0.7 m from the helmet's sides, so the take needs a third of the lean (.06); about 2 m/s all the way, as before.
  //  Down the west end 0.8 m off it, round the north-west corner wide (at 0.6 m off, b39/clear-final4.txt, his left arm swung 1-3 cm into the corner, 3.4-4.0 s))
  rt(E.WALK + 1.27, -2.7, 8.3, { yaw: 2.2 }), rt(E.WALK + 1.95, -4.0, 8.9, { yaw: 2.6 }), rt(E.WALK + 2.4, -4.4, 9.7, { yaw: SOUTH }), rt(E.WALK + 2.85, -4.4, 10.65, { yaw: SOUTH }), rt(E.WALK + 3.15, HT[0], HT[1], { yaw: TAKE_YAW }), rt(SH.pw, HT[0], HT[1], { yaw: TAKE_YAW })], { leg: haldor });
// the parade: Haldor strides out to his mark before the host, Galen a pace behind his left shoulder
const wHp = route([rt(SH.pw, HM[0] + 4.6, HM[1] - .8, { yaw: WEST }), rt(SH.pw + 2.95, HM[0], HM[1], { yaw: WEST }), rt(END, HM[0], HM[1], { yaw: WEST })], { leg: haldor });
const wGp = route([rt(SH.pw, HM[0] + 6.1, HM[1] + 2.6, { yaw: WEST }), rt(SH.pw + 3.05, HM[0] + 1.7, HM[1] + 2.4, { yaw: WEST }), rt(END, HM[0] + 1.7, HM[1] + 2.4, { yaw: WEST })], { leg: galen });

// ---- the helmet (rule 0b, 2026-12-15: the user's clip 10 note, "holding the helmet is an invented thing and is buggy because the helmet looks like floating in the air"; restaged as clip 10's B-30 beat, clip10.js:120-151):
// G6's take with a hand each side (G.pickUp, carry null, a 10-frame reach, 3 on it), up in both hands and the crowning move onto his head (clip 8's: both palms at its sides), the hands let go and go to rest.
// The helmet is the midpoint of the two palms from the grab to the crown: lying on its cheek as clip 25 left it, it turns upright between his hands as he lifts it, then goes down onto his head.
const pH = G.perform(haldor);
const UPV = V(0, 1, 0), fwdOf = y => V(-sin(y), 0, -cos(y)), rightOf = y => V(cos(y), 0, -sin(y));
const DROP = .1;   // (clip 10's: the palms a tenth under the box's middle, the crest being in the box)
const OFFL = HC.clone().sub(LAY.pos).applyQuaternion(LAY.quat.clone().invert());                                     // the helmet's middle from its origin, in its own frame
const dropOf = q => V(0, DROP, 0).applyQuaternion(q);
const RIML = (b => (b.max.z - b.min.z) / 2 + .04)(new T.Box3().setFromObject(helmet));   // half its width across his front as it lies (B-39: from the table's west end, so along z; he faces east: his right is south)
helmet.quaternion.identity(); helmet.updateMatrixWorld(true);
const RIMU = (b => (b.max.x - b.min.x) / 2 + .06)(new T.Box3().setFromObject(helmet));                                  // half its width upright (clip 10's RIM)
helmet.quaternion.copy(LAY.quat); helmet.updateMatrixWorld(true);
const onHead = () => { HOME.parent.updateWorldMatrix(true, false); const hq = HOME.parent.getWorldQuaternion(new T.Quaternion()), q = hq.clone().multiply(HOME.quat);
  const pos = HOME.parent.localToWorld(HOME.pos.clone()); return { pos, quat: q, mid: pos.clone().add(OFFL.clone().applyQuaternion(q)).sub(dropOf(q)), right: V(1, 0, 0).applyQuaternion(hq) }; };
const rimTable = s => () => HC.clone().sub(dropOf(LAY.quat)).addScaledVector(rightOf(TAKE_YAW), s * RIML);                // its sides as it lies on the table
const rimHead = s => () => { const o = onHead(); return o.mid.addScaledVector(o.right, s * RIMU); };                   // its side plates, on his head
const rimUp = s => () => rimHead(s)().add(V(0, .15, 0)).addScaledVector(fwdOf(haldor.rotation.y), .12);                // lifted clear of the head and a hand's breadth forward
// (B-39: his reach to the helmet from the west end, measured on the rig at his mark with the take's own lean, logged: each shoulder to its side of the helmet, against his arm's length)
{ const m = { x: W2(...HT).x, z: W2(...HT).z, yaw: TAKE_YAW, phase: 0, stride: 0, y: F }, r = A.resolve(haldor, m, { ...idle.haldor(E.GRAB), lean: .06, y: F }), at = o => o.getWorldPosition(new T.Vector3()); haldor.poseFn(haldor, { ...r, ...r.q, y: F }); haldor.updateMatrixWorld(true);
  console.info(`[clip26] Haldor at the table's west end: right shoulder to the helmet's right side ${at(haldor.armR).distanceTo(rimTable(1)()).toFixed(2)} m, left ${at(haldor.armL).distanceTo(rimTable(-1)()).toFixed(2)} m; his arm ${A.armLength(haldor).toFixed(2)} m`); }
const gSnR = G.pickUp(haldor, { side: 'R', at: rimTable(1), carry: null, lean: .06, reach: 10, wait: 3 });   // (B-39: .06, was .16: from 0.4 m off the table's end the helmet is near; at .16 he bowed over it and his belt went 4 cm into the table, b39/sheet-take2.jpg)
const gSnL = G.pickUp(haldor, { side: 'L', at: rimTable(-1), carry: null, reach: 10, wait: 3 }); delete gSnL.body;
// (B-39: the helmet lies 0.86 m wide across his front, so his hands close on it only 0.4 m from his shoulders: left to the default pole his elbows hung down 0.45 m, into the table's top and
//  its north-west leg (b39/clearbox-take2.txt, 4.6-5.1 s). Held out to the sides, as anyone holds a thing that wide, they stay at the hands' height, over the top)
//  And his mark 0.65 m off the table's end (was 0.4: even the take's small lean carried his shoulders over its edge, so the hands came up through it and closed 0.4 m from them, b39/clearbox-final6.txt);
//  the hands rise more on their way (bow .35, was .12), over the edge to the helmet's sides
for (const k of [...gSnR.R, ...gSnL.L]) if (k.world) { k.elbow = 'out'; if (k.off) k.bow = .35; }
const SN0 = E.GRAB - gSnR.marks.grab / FPS;
const mSn = pH.add(SN0, gSnR); pH.add(SN0, gSnL);
const onSide = s => [{ f: 0, world: rimTable(s), elbow: 'out' }, { f: 12, world: rimUp(s), ease: 'inout', bow: .1, drag: .3, elbow: 'out' }, { f: 16, world: rimUp(s), drag: 0 }, { f: 20, world: rimHead(s), ease: 'snap', bow: 0, drag: 0 }, { f: 24, world: rimHead(s), drag: 0 },
  { f: 28, world: rimHead(s), off: [0, .06, 0], ease: 'soft', bow: 0 }, { f: 40, rest: true, ease: 'inout', bow: .08, poleLead: 2 }];
const gCrown = { R: onSide(1), L: onSide(-1), body: [{ f: -2, v: {} }, { f: 12, v: { lean: -.08, headPitch: -.1 }, ease: 'inout' }, { f: 20, v: { lean: -.03 } }, { f: 40, v: {}, ease: 'inout' }], marks: { crown: 20, end: 40 }, frames: 40 };
const mCr = pH.add(SN0 + 16 / FPS, gCrown);
if (Math.abs(mCr.crown - E.CROWN) > .02) console.warn('clip26 helmet: the crown lands at', mCr.crown.toFixed(3), 'not E.CROWN', E.CROWN);
const mid = () => handOf(haldor, 'R').add(handOf(haldor, 'L')).multiplyScalar(.5);
function helmetAt(t) {
  if (t >= mCr.crown) { if (helmet.parent !== HOME.parent) HOME.parent.add(helmet); helmet.position.copy(HOME.pos); helmet.quaternion.copy(HOME.quat); helmet.scale.copy(HOME.scale); return; }
  helmet.parent !== scene && scene.add(helmet); helmet.scale.copy(WS);
  if (t < mSn.grab) { helmet.position.copy(LAY.pos); helmet.quaternion.copy(LAY.quat); return; }
  const q = LAY.quat.clone().slerp(onHead().quat, sm(mSn.grab, SN0 + 28 / FPS, t));                                     // (it turns upright in his hands as he lifts it)
  helmet.quaternion.copy(q); helmet.position.copy(mid()).add(dropOf(q)).sub(OFFL.clone().applyQuaternion(q));
}

// ---- the sword (sword-fight kit, as clip 20): the hand to the hilt at the hip, the blade out, stood up before him; on ha-march it goes up (the arm straight, the blade in line)
const KH = S.swordKit(haldor, { hand: 'R' });
const readyOf = kit => A.addPose(kit.P.ready, { lean: .02 });
const hipH = upper(S.armed(haldor, readyOf(KH), { at: [.14, .44, .15], blade: [.1, -.3, 1], flat: [1, 0, 0] }));
const midH = upper(S.armed(haldor, readyOf(KH), { at: [.46, .52, .36], blade: [.6, .2, 1], flat: [1, 0, 0] }));
const stoodH = upper(KH.upright);
// the raise (B-21 skills round): ARMY_RUSH S2's orderMan (armyRushBattleFilm.js:594-609, Haldor's out .22): the weapon low a breath before, then straight up over the head in 3 frames, held (keep: here to the end);
// the up and the low are orderMan's numbers given to the sword kit's armed() (the blade on the arm's line), so the cast's golden sword (B-10) is held by the sword kit as before
const PHal = A.posesFor(haldor);   // (orderMan's own bodies: commandRaise for the up, chin up and the free fist out; commandSlouch for the low; armyRushBattleFilm.js:598-601)
const upH = upper(S.armed(haldor, PHal.commandRaise, { toward: [.22, 1, .12], extend: 1, blade: 'arm', flat: [1, 0, 0] }));
const lowH = upper(S.armed(haldor, PHal.commandSlouch, { toward: [.2, -1, .3], extend: .95, blade: [.3, -.4, .85], flat: [1, 0, 0] }));
const raiseH = A.act(haldor, { base: t => ({ ...idle.haldor(t), ...stoodH }), beats: [{ name: 'the order', at: E.RAISE, wind: lowH, hit: upH, anticipation: 8, top: 2, strike: 3, hold: 520, settle: 18, over: .04, then: upH }] });
function swordArm(t) {
  const d = E.DRAW, r = E.RAISE;
  if (t < d) { swH.set(true); return null; }
  swH.set(t < d + .22);
  const base = idle.haldor(t), a = sm(d, d + .2, t), b = sm(d + .24, d + .46, t), c = sm(d + .46, d + .9, t);
  if (t < d + .24) return A.blendPose(base, hipH, a, haldor);
  if (t < d + .46) return A.blendPose(hipH, midH, b, haldor);
  if (t < r - .6) return A.blendPose(midH, stoodH, c, haldor);
  return upper(raiseH(t));
}
function haldorAt(t) {
  if (t < SH.pw) { swH.set(true); const w = wHw(t); act(haldor, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: F }, t, pH.pose(t, { x: w.x, z: w.z, yaw: w.yaw }, { ...idle.haldor(t), y: F })); return; }
  const w = wHp(t), arm = swordArm(t);
  act(haldor, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: FP }, t, { ...idle.haldor(t), ...(arm ?? {}), y: FP });
}
function galenAt(t) {
  if (t < SH.pw) { act(galen, { ...W2(GX, 9.55), yaw: SOUTH, y: F }, t, { ...idle.galen(t), y: F }); return; }
  const w = wGp(t); act(galen, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: FP }, t, { ...idle.galen(t), y: FP });
}

// ================================================================== the host: instanced copies of the cast's own figures (clip 12's armyOf: the template prep, one template a kind), each man his own phase and breath
const armyOf = async (makers, n, { keep = [], army = {}, prep = null } = {}) => {   // (prep: clip12.js:181-191's, a template turned for the arm pose its copies carry)
  const templates = await Promise.all(makers), cached = new Map();
  for (const template of templates) {
    for (const k of ['shield', 'sword', 'weapon', 'bow', 'mace']) if (template.props?.[k] && !keep.includes(k)) template.props[k].visible = false;
    template.traverse(o => { if (!o.isMesh) return; const make = m => { if (!m?.isMeshStandardMaterial || m.transparent || m.alphaTest || m.emissiveMap) return m; if (!cached.has(m)) { const mat = m.clone(); mat.normalMap = null; mat.roughnessMap = null; cached.set(m, mat); } return cached.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material); });
    for (const o of Object.values(template.props ?? {})) if (o?.parent === template.handR || o?.parent === template.handL) { const nm = Object.keys(template.props).find(k => template.props[k] === o); if (!keep.includes(nm)) o.visible = false; }
    { const planes = []; template.traverse(o => { if (!o.isMesh || o.name || o.parent?.name === 'actingFace') return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (Math.abs(b.max.z - b.min.z) < 1e-4 && o.parent === template.head) planes.push(o); }); planes.forEach(o => { o.visible = false; }); }
    { let k = 0; template.traverse(o => { if (o.isMesh && o.parent?.name === 'actingFace' && o.name !== 'face:brow-1' && o.name !== 'face:brow1') { o.geometry = o.geometry.clone().translate(0, 0, ++k * .004); } }); }
    poseFigure(template, {}); prep?.(template);
  }
  const { army: a, meshes } = createSurfacedArmy(scene, createModelArmy, { n, figures: templates.map(t => () => t), weapon: null, ...army });
  return { army: a, templates, meshes };
};
const cullTo = (a, list, pad = 4) => {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const f of list) { if (f.x < x0) x0 = f.x; if (f.x > x1) x1 = f.x; if (f.z < z0) z0 = f.z; if (f.z > z1) z1 = f.z; }
  const any = list.length > 0, r = Math.hypot(x1 - x0, z1 - z0) / 2 + pad;
  for (const m of a.meshes) { m.visible = any && m.count > 0; if (!any) continue; m.frustumCulled = true; (m.boundingSphere ??= new T.Sphere()).center.set((x0 + x1) / 2, FP + 1.5, (z0 + z1) / 2); m.boundingSphere.radius = r + 3; }
};
// (B-39, 2026-12-16, the B-37 rule for the host: at 1.1 m apart the three of the front rank put a sword 17-22 cm into the next man's head and a forearm 10 cm into his arm on every
//  beat (grip-sweep, 19.8-29.7 s); at 1.45 m the held sword was still 7 cm in the next man's chest between the beats (b39/gap-after-fr.txt, look-fr2/). The swordsmen now stand 1.75 m apart
//  across the rank, 18 to a rank on about the same frontage (29.8 m, was 27.5; 180 of them, was 260), clear of the cavalry's flank blocks; the archers' block is as it was)
const NC = 26, NS = 170, NA = 78, NCV = 36, NCS = 17, SW_GAP = 1.85;   // (1.85, 17 to a rank: at 1.75 the held sword was still touching the next man's arm, b39/gap-final-fr.txt)
const horseTpl = EC.warhorse({ name: 'cavHorse', coat: 'white' }); horseTpl.props.tail = horseTpl.tail[0];
const swords = await armyOf([copy('qiSwordsman0', () => EC.qiSwordsman(0), 'swm0')], NS, { keep: ['shield', 'sword', 'weapon'] });
// (B-21 skills round, SKILL_CALLS rule 3: the archers' bow is the archery kit's (AR.makeBow), held as clip 12's crowd archers hold it: clip12.js:204 the template, :244-254 bowUpFor (copied), :280 the copies at rest, the forearm
//  before him so the bow stands up in the fist; was episode 1's cast bow in an aim)
const AX3 = [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)];
const bowUpFor = tpl => { try { const b = tpl.props.bow; if (!b) return; tpl.updateMatrixWorld(true);   // (clip12.js:244-254, copied)
  const TQ = tpl.getWorldQuaternion(new T.Quaternion()), toW = v => v.clone().applyQuaternion(TQ), toL = v => tpl.worldToLocal(v.clone()), fp = tpl.face?.plane;
  const fz = fp ? (Math.sign(toL(fp.getWorldPosition(V(0, 0, 0))).z - toL(tpl.head.getWorldPosition(V(0, 0, 0))).z) || -1) : -1;
  const inv = new T.Matrix4().copy(b.matrixWorld).invert(), box = new T.Box3(), skip = new Set(); b.traverse(c => { if (c.name === 'nockedArrow') c.traverse(d => skip.add(d)); });
  b.traverse(c => { if (!c.isMesh || skip.has(c)) return; c.geometry.computeBoundingBox(); box.union(c.geometry.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv, c.matrixWorld))); });
  const sz = box.getSize(V(0, 0, 0)).toArray(), [, iD, iL] = [0, 1, 2].sort((i, j) => sz[i] - sz[j]), sD = Math.sign(box.getCenter(V(0, 0, 0)).toArray()[iD]) || 1, dA = AX3[iD].clone().multiplyScalar(sD);
  tpl.armL.rotation.set(.3, 0, -.13); tpl.foreL.rotation.set(1.35, 0, 0); tpl.updateMatrixWorld(true);
  const L = new T.Matrix4().makeBasis(AX3[iL], dA, AX3[iL].clone().cross(dA)), up = toW(V(0, 1, 0)), back = toW(V(0, 0, -fz)), W = new T.Matrix4().makeBasis(up, back, up.clone().cross(back));
  b.quaternion.copy(tpl.handL.getWorldQuaternion(new T.Quaternion()).invert().multiply(new T.Quaternion().setFromRotationMatrix(W.multiply(L.transpose())))); b.updateMatrixWorld(true);
  tpl.armL.rotation.set(0, 0, 0); tpl.foreL.rotation.set(0, 0, 0); tpl.updateMatrixWorld(true);
} catch (e) { console.info('clip26 bow up FAILED', e.message); } };
const archers = await armyOf([copy('qiArcher0', () => { const f = EC.qiArcher(0); for (const k of ['bow']) if (f.props?.[k]) { f.props[k].parent?.remove(f.props[k]); delete f.props[k]; } f.props.bow = AR.makeBow({ side: -1 }); f.handL.add(f.props.bow); f.props.bow.rotation.x = -PI / 2; return f; }, 'arm0')], NA, { keep: ['bow'], prep: bowUpFor, army: { weapon: 'bow' } });
// (B-21 skills round, B-12, SKILL_CALLS rule 6a: the riders carry their swords upright in the fist, clip12.js:174-178 swordUp and SC (copied) and :259 / :285 the copies' arm)
const SC = [.7, .85, .32];
const swordUp = ([ax, ex, az], tilt = .22) => tpl => { const s = tpl.props.sword ?? tpl.props.weapon; if (!s) return; let o = s; while (o.parent && o.parent !== tpl.handR) o = o.parent;
  tpl.armR.rotation.set(ax, 0, az); tpl.foreR.rotation.set(ex, 0, 0); tpl.updateMatrixWorld(true);
  const inv = tpl.handR.getWorldQuaternion(new T.Quaternion()).invert(); o.quaternion.copy(inv).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -tilt)); delete o.userData.hold;
  tpl.armR.rotation.set(0, 0, 0); tpl.foreR.rotation.set(0, 0, 0); tpl.updateMatrixWorld(true); };
const swordArmC = i => ({ armR: SC[0] + .06 * hsh(i, 72), elbowR: SC[1], armRz: SC[2] });
const cav = await armyOf([copy('qiCavalry0', () => EC.qiCavalry(0), 'cav0')], NCV, { keep: ['sword', 'weapon'], prep: swordUp(SC), army: { kind: 'horse', horses: [() => horseTpl], weapon: 'sword' } });
lensCull(scene, [swords, archers, cav].flatMap(a => a.meshes), { radius: 2 });   // (B-27, the vanish sweep: every army in every shot once the parade is on; an army none of whose men is in the lens costs no draw, not a per-shot table)
// the slots (parade coordinates): swordsmen 26 across, 10 ranks, the front rank at x -119.5 (the host faces east, toward Haldor); archers three ranks behind them; the heavy cavalry in two flank blocks of 3 x 6
const swSpot = i => { const r = floor(i / NCS), c = i % NCS; return [-119.5 - r * 1.25 + (hsh(i, 1) - .5) * .14, 32 + (c - (NCS - 1) / 2) * SW_GAP + (hsh(i, 2) - .5) * .1]; };
const arSpot = i => { const r = floor(i / NC), c = i % NC; return [-132.5 - r * 1.3 + (hsh(i, 3) - .5) * .16, 32 + (c - (NC - 1) / 2) * 1.1 + (hsh(i, 4) - .5) * .1]; };
const cvSpot = i => { const side = i < 18 ? -1 : 1, j = i % 18, r = floor(j / 6), c = j % 6; return [-121.5 - r * 3.0 + (hsh(i, 5) - .5) * .25, 32 + side * (16.9 + c * 1.9) + (hsh(i, 6) - .5) * .12]; };
const breath = (i, t, a = 1) => a * .012 * sin(t * (1.9 + .5 * hsh(i, 7)) + hsh(i, 8) * 6);
const lerpV = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
// the swordsmen's beat on the shields: on each drum beat the sword (right arm) comes down on the board (left arm, the shield held up at the chest), each man at his own offset and strength; between beats it lifts again
const REST_A = [.22, 0, .13, .16], STRIKE = [1.0, -.95, .0, .8], WIND = [2.3, -.2, .25, .4];
const swordArmOf = (i, t) => {
  const off = (hsh(i, 9) - .3) * .09, a = .75 + .25 * hsh(i, 10), tt = t - off, k0 = 1, b0 = E.DRUM0 + k0 * PERIOD;
  if (tt < b0 - .6) return REST_A;
  const wind = lerpV(REST_A, WIND, a);
  if (tt < b0 - .12) return lerpV(REST_A, wind, sm(b0 - .6, b0 - .12, tt));
  const u = (((tt - E.DRUM0) / PERIOD) % 1 + 1) % 1;
  if (u < .12) return lerpV(STRIKE, lerpV(STRIKE, wind, .25), sm(0, .12, u));
  if (u < .65) return lerpV(lerpV(STRIKE, wind, .25), wind, sm(.12, .65, u));
  if (u < .78) return wind;
  return lerpV(wind, STRIKE, sm(.78, 1, u) ** 2);
};
const ROARM = E.ROAR + 5.2;
// (B-21 skills round) from the roar the host answers as CROWD S3's does (crowdShotsFilm.js:203-204, the cheer copied): weapons up and shaken, each man on his own beat (cineArmy's brandish), fierce; the three of the front rank
// are full figures from sh on (their slots left out of the copies)
const FR_IDX = new Set(FR_COL);
const cheer = (i, t) => { const h = hsh(i, 61), on = sm(E.ROAR + .05 + .7 * h, E.ROAR + .4 + .7 * h, t); return on > 0 ? on * (.6 + .4 * abs(sin(t * (2.2 + h) + h * 9))) : 0; };
const swordList = t => { const list = [], beating = t > E.DRUM0 + PERIOD - .6, heroes = t >= SH.sh - 1e-6;
  for (let i = 0; i < NS; i++) { if (heroes && FR_IDX.has(i)) continue; const [x0, z0] = swSpot(i), x = x0 + OX, z = z0 + OZ, sh = beating ? swordArmOf(i, t) : REST_A, shout = t > E.ROAR - .1 + hsh(i, 11) * .25 && t < ROARM, b = cheer(i, t);
    list.push({ x, y: FP + breath(i, t), z, yaw: EAST + (hsh(i, 12) - .5) * .06, phase: 0, stride: 0, tall: 1 + (hsh(i, 13) - .5) * .06, key: `s${i}`, template: 0, expr: shout ? 'fierce' : 'stern', guard: beating ? .5 + .04 * sin(t * 1.4 + i) : .32 + .05 * sin(t * 1.4 + i), headYaw: .22 * sin(t * .4 + i * 2.1) * (t > E.DRUM0 ? .4 : 1),
      ...(b > 0 ? { brandish: b, armRy: sh[1] * (1 - b), armRz: sh[2] * (1 - b), elbowR: sh[3] + (.25 - sh[3]) * b } : { armR: sh[0], armRy: sh[1], armRz: sh[2], elbowR: sh[3] }), lean: .012 * sin(t * .5 + i) }); }
  return list; };
const archerList = t => { const list = []; for (let i = 0; i < NA; i++) { const [x0, z0] = arSpot(i), x = x0 + OX, z = z0 + OZ, w = .5 + .5 * sin(t * (.5 + .3 * hsh(i, 15)) + hsh(i, 16) * 6), shout = t > E.ROAR - .1 + hsh(i, 17) * .25 && t < ROARM;
  list.push({ x, y: FP + breath(i, t, .8), z, yaw: EAST + (hsh(i, 18) - .5) * .06, phase: 0, stride: 0, tall: 1 + (hsh(i, 19) - .5) * .06, key: `a${i}`, template: 0, expr: shout ? 'fierce' : 'stern', headYaw: .3 * sin(t * .35 + i * 1.7),
    armL: .3 + breath(i, t, 2) * w, elbowL: 1.35, armR: .2, elbowR: .75 + breath(i, t, 3), draw: 0, guard: 0 }); } return list; };   // (clip12.js:280: at rest, the bow up in the fist; no aim)
const cavList = t => { const list = []; for (let i = 0; i < NCV; i++) { const [x0, z0] = cvSpot(i), x = x0 + OX, z = z0 + OZ, toss = max(0, sin(t * (.7 + .5 * hsh(i, 33)) + hsh(i, 34) * 9)) ** 5, st = .16 + .22 * toss;
  list.push({ x, y: FP, z, yaw: EAST + (hsh(i, 35) - .5) * .06, phase: hsh(i, 36) * 9 + t * 2.6, stride: st, gallop: 0, tall: 1, key: `c${i}`, template: 0, expr: 'stern', ...swordArmC(i) }); } return list; };
// the banners (clip 12's I12-4): every heavy cavalryman carries two azure-and-gold banners on poles, instanced, snapping
const bannerTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#1b6fd0'; g.fillRect(0, 0, 64, 96); g.fillStyle = '#d8aa38'; g.fillRect(0, 8, 64, 10); g.fillRect(0, 78, 64, 10); g.fillRect(26, 26, 12, 44); g.fillRect(14, 40, 36, 12);
  const t = new T.CanvasTexture(c); t.magFilter = t.minFilter = T.NearestFilter; t.colorSpace = T.SRGBColorSpace; return t; })();
const NB = NCV * 2, poles = new T.InstancedMesh(new T.BoxGeometry(.05, 3.4, .05), new T.MeshStandardMaterial({ color: 0x5a3a22, roughness: .8 }), NB), cloths = new T.InstancedMesh(new T.BoxGeometry(.03, 1.5, .95), new T.MeshStandardMaterial({ map: bannerTex, roughness: .9 }), NB);
for (const m of [poles, cloths]) { m.frustumCulled = false; m.castShadow = true; scene.add(m); }
const m4 = new T.Matrix4(), q4 = new T.Quaternion(), e4 = new T.Euler(), p4 = new T.Vector3(), s4 = new T.Vector3(1, 1, 1);
const bannersAt = t => { let n = 0; const put = (x, y, z, k) => { p4.set(x, y + 1.7, z); q4.setFromEuler(e4.set(.08 * sin(t * 1.3 + k), 0, .1 * sin(t * 1.1 + k * 2))); poles.setMatrixAt(n, m4.compose(p4, q4, s4));
  p4.set(x + .02, y + 2.55, z + .5); q4.setFromEuler(e4.set(.1 * sin(t * 7 + k * 3), .5 * sin(t * 5.2 + k), .06 * sin(t * 2 + k))); cloths.setMatrixAt(n, m4.compose(p4, q4, s4)); n++; };
  for (let i = 0; i < NCV; i++) { const [lx, lz] = cvSpot(i), [x, y, z] = at(lx, FP, lz); put(x + .1, y, z - .42, i * 2); put(x + .1, y, z + .42, i * 2 + 1); }
  poles.count = cloths.count = n; poles.instanceMatrix.needsUpdate = cloths.instanceMatrix.needsUpdate = true; };

// ---- Qi's corps: five drummers at five great drums, each his own humanized list, each stroke keyed to its sound (cineDrum.drummer: the stick lands on the frame of its sound)
const drummers = dms.map((f, i) => DR.drummer(f, { drum: sets.drums[i], strikes: corpsBeat(i), hands: 'R', mallet: true, lift: 1.5, seed: 70 + i }));
const play = t => { for (const d of drummers) d.play(t, (fig, r, tt, q) => director.act(fig, { phase: 0, stride: 0, ...r }, tt, q)); };
// ---- sh (B-21 skills round): the three of the front rank (CROWD S3's few) with the sword kit (cineSwordFight.swordKit, shield: the board braced before the chest, kit.takes.braced); the sword up beside the head
// (the kit's own high guard's numbers, cineSwordFight.js:192) and on each beat of the drums down onto the board's face, the flat across it (the story's "swords beating on shields"); each man a hair from the next,
// as the sound's three strikes a beat are (clip26/sound.js: beat -.025, +.01, +.05); BODY S2-S3's beat (cineActing.act: wind, strike in 2 frames, hold 2, settle); from the roar they shout (faces)
const FR_OFF = [-.025, .01, .05];
// (B-21 follow-up, 2026-12-14, the lead: "the strike must meet the board's face with the middle of the blade". The probe (window.__c26.probe) found every blade the kit asked for turned 90 degrees in
//  the fist: the cast lays its sword forward in the fist for the carry (cast.js kitSword, rotation.x -PI/2, kept as the carry's restQ), the sword kit points the blade along the hand's up. As clip 14's
//  kitProps (clip14.js:89-95): on these three the sword is seated the kit's way, the blade along the hand's up, with props.weapon and props.tip at its point; the shared cast is not touched)
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const boxOf = o => { o.updateMatrixWorld(true); const inv = o.matrixWorld.clone().invert(), b = new T.Box3(); o.traverse(m => { if (!m.isMesh || !m.geometry) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld))); }); return b; };
function frSeat(f) {
  const sw = f.props.sword; if (!sw || sw.parent !== f.handR) throw new Error('clip 26: ' + f.name + ' holds no sword in his right fist');
  sw.quaternion.identity(); sw.userData.restQ = new T.Quaternion();
  const tip = new T.Object3D(); tip.name = 'tip'; tip.position.y = boxOf(sw).max.y; sw.add(tip); f.props.weapon = sw; f.props.tip = tip;
}
// the board's face (cineSwordFight.aimBoard: its face looks along the grip's -Y, its top is the grip's -Z): the face's centre, its normal, its width toward his right, its top, its size
function boardFace(f) { const sh = f.props.shield, bb = boxOf(sh), c = bb.getCenter(V3()), q = sh.getWorldQuaternion(new T.Quaternion()), ex = V3(1, 0, 0).applyQuaternion(q), rt = V3(1, 0, 0).applyQuaternion(f.getWorldQuaternion(new T.Quaternion()));
  return { face: sh.localToWorld(V3(c.x, bb.min.y, c.z)), n: V3(0, -1, 0).applyQuaternion(q), rb: ex.multiplyScalar(Math.sign(ex.dot(rt)) || 1), up: V3(0, 0, -1).applyQuaternion(q), size: bb.getSize(V3()) }; }
const bladeMid = f => f.props.weapon.localToWorld(V3(0, f.props.tip.position.y * .6, 0));   // (the blade's middle: the kit's blade runs from 22% of its length to the point)
// the strike, solved where the kit solves (at the mark, x 0 z 0 yaw 0, forward -z): the board measured in the hit's body; the blade's middle laid on its face a little right of and above its centre,
// the blade across the face to his left and a little down, its edge to the board (its flat looks along blade x the face's normal: SWORD_FIGHT, a swing meets edge-first with its middle); the fist
// by the kit's own reach (toward, extend) and the blade by its grip (S.armed), then moved by what the blade's middle still misses; if a straight arm cannot reach, he leans into the blow
// (the probe, first build: the blade lay across the face but its middle .20 m behind it, the fist .15 m short at every lean: a board held .88 m out is past a sword arm's reach, and a lean carries the
//  board on with the chest. So in the blow he draws the board in to meet it (the board arm's reach shortened, aimed as braced aims it), then leans if he must)
const boardIn = (f, base, extend) => S.aimBoard(f, { ...base, ...A.reach(f, base, { side: 'L', toward: [-.12, -.45, .7], extend, blade: null }) }, { normal: [0, .1, 1] });
function frStrike(f, braced) {
  const O = { x: 0, z: 0, yaw: 0, y: 0 }, show = q => { const r = A.resolve(f, O, { ...q, ...O, twoHand: 0 }); f.poseFn(f, { ...r, ...r.q, keepIn: true }); f.updateMatrixWorld(true); }, mk = v => [v.x, v.y, -v.z];
  let best = null; const tries = [];
  for (const [extL, lean] of [[.54, 0], [.48, 0], [.48, .06], [.42, .06], [.42, .12], [.38, .12]]) {
    const body = boardIn(f, { ...braced, lean: (braced.lean ?? 0) + lean }, extL); show(body);
    const B = boardFace(f), m = B.face.clone().addScaledVector(B.n, .012).addScaledVector(B.rb, B.size.x * .12).addScaledVector(B.up, B.size.z * .08);
    const d = B.rb.clone().negate().addScaledVector(B.up, -.3).normalize(), flat = d.clone().cross(B.n).normalize(), sho = f.armR.getWorldPosition(V3()), Lr = A.armLength(f);
    const P = m.clone().addScaledVector(d, -bladeMid(f).distanceTo(f.props.weapon.getWorldPosition(V3())));
    let pose = body, miss = 9;
    for (let i = 0; i < 4 && miss > .005; i++) { const v = P.clone().sub(sho); pose = S.armed(f, body, { toward: mk(v), extend: Math.min(1, v.length() / Lr), blade: mk(d), flat: mk(flat) }); show(pose); const e = m.clone().sub(bladeMid(f)); miss = e.length(); P.add(e); }
    tries.push([extL, lean, +miss.toFixed(3)]); if (!best || miss < best.miss) best = { pose, miss, lean, extL };
    if (miss < .015) break;
  }
  return { ...best, tries };
}
const frKit = frs.map((f, k) => {
  frSeat(f);
  const kit = S.swordKit(f, { hand: 'R', shield: true }), braced0 = kit.takes.braced;
  // (the board held at the chest, its face to the front, so the face is seen over it: the kit's own boardLow call, cineSwordFight.js:243, at the chest's height, not the shins'; INVENTIONS I26-5)
  const braced = boardIn(f, braced0, .54);   // (B-21 follow-up: .62 -> .54, the board a hand nearer the chest, so the blow can reach its face)
  const high = S.armed(f, braced, { toward: [.55, .62, -.15], extend: .58, blade: [.1, .8, -.6], flat: [1, 0, 0] });
  const strike = frStrike(f, braced), onBoard = strike.pose;   // (the blade's middle on the board's face, edge-first: frStrike above)
  const [x0, z0] = swSpot(FR_COL[k]);
  const beats = BEATS.filter((b, j) => j >= 1).map(b => ({ name: 'on the board', at: b + FR_OFF[k], wind: high, hit: onBoard, anticipation: 7, top: 1, strike: 2, hold: 2, settle: 5, over: 0, then: high }));   // (over 0: the board stops the blade; .04 carried it 4 cm through the face, the probe)
  return { f, kit, strike, x: x0 + OX, z: z0 + OZ, yaw: EAST + (hsh(FR_COL[k], 12) - .5) * .06, act: A.act(f, { base: A.idle(140 + k, { base: braced, kinds: ['glance'], energy: .3 }), beats }) };
});
function frontAt(t) { for (const m of frKit) { const r = A.resolve(m.f, { x: m.x, z: m.z, yaw: m.yaw, y: FP }, m.act(t)); act(m.f, { x: r.x, z: r.z, yaw: r.yaw, phase: 0, stride: 0, y: FP }, t, { ...r.q, y: FP }); } }

// ================================================================== the scene's bodies (what each shot can see, and nothing else drawn: the draws budget)
const GROUPS = { dm: [...dms, ...sets.drums], flags: [sets.crimson, sets.anchor], fr: frs };
const SHOW = { gr: [], hm: [], pw: ['dm', 'flags'], ps: ['flags'], dr: [], hh: [], lh: [], dm: ['dm', 'flags'], d2: ['dm', 'flags'], sh: ['dm', 'flags', 'fr'], rw: ['dm', 'flags', 'fr'], cd: ['dm', 'flags', 'fr'], card1: [], card2: [] };   // (B-43: under the end titles' black, nothing of the square drawn)
const ARMY_ON = { dr: ['sw', 'ar'], pw: ['sw', 'ar', 'cav'], dm: ['sw'], d2: ['sw'], sh: ['sw'], rw: ['sw', 'ar', 'cav'], cd: ['sw', 'ar', 'cav'] };
const farAt = (name, t) => ((name === 'cd' || name === 'card1' || name === 'card2') && t >= E.CARD) || ((name === 'pw' || name === 'rw') && t >= SH[name] + 1.0);   // (the pass goes 1.25 m from the faces: the far rules only once it is out and up)
const showFor = name => { const on = new Set(SHOW[name] ?? Object.keys(GROUPS)); for (const [g, list] of Object.entries(GROUPS)) for (const o of list) if (o) o.visible = on.has(g);
  if (name === 'pw') for (const i of [1, 3]) { dms[i].visible = false; sets.drums[i].visible = false; } };   // (the host's wides draw three of the five drums: the draws budget)
const NEAR0 = stage.camera.near;
function bodies(t, name = '') {
  { const nn = farAt(name, t) ? 1.5 : NEAR0; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } }
  showFor('x'); haldorAt(t); galenAt(t); helmetAt(t);
  const parade = t >= SH.pw - .2;
  if (parade) {
    const sl = swordList(t), al = archerList(t), cl = cavList(t); swords.army.draw(sl); archers.army.draw(al); cav.army.draw(cl); cullTo(swords, sl); cullTo(archers, al); cullTo(cav, cl); bannersAt(t);
    sets.crimson.userData.update(t, 1.5); sets.anchor.userData.update(t + 1.3, 1.5); play(t);
    DR.drumAnswer && sets.drums.forEach((d, i) => DR.drumAnswer(d, corpsBeat(i), t));
    if (t >= SH.sh - 1e-6) frontAt(t);
  }
  showFor(name);
  { const on = parade ? ['sw', 'ar', 'cav'] : []; for (const [k, ar] of Object.entries({ sw: swords, ar: archers, cav })) if (!on.includes(k)) for (const m of ar.meshes) m.visible = false; poles.visible = cloths.visible = on.includes('cav'); }   // (B-27, the vanish sweep: every army in every shot once the parade is on, frustum-culled (cullTo); was the per-shot table ARMY_ON)
  // a host seen from 25-60 m: no shadows (draws in every shadow map; the draws budget). Faces and small parts stay drawn (B-27)
  { const far = farAt(name, t); for (const o of [...GROUPS.dm, ...GROUPS.flags, galen]) o?.traverse(m => { if (!m.isMesh) return; m.userData.cs ??= m.castShadow; m.castShadow = far ? false : m.userData.cs; }); }
  { const far = farAt(name, t) || name === 'dr'; for (const ar of [swords, archers, cav]) for (const m of ar.meshes) { m.userData.cs ??= m.castShadow; m.castShadow = far ? false : m.userData.cs; } }   // (B-27: the faces and the parts under 26 cm are no longer hidden when the lens goes far: they went out mid-shot in `pw` and `rw` (men 9-11 m from the lens), and hidden for `cd` alone 30 riders lost them at the cut)
}

// ================================================================== faces (facial-acting S6): the slow fierce grin, the resolve, the shout
const actors = { haldor, galen, fr0: frs[0], fr1: frs[1], fr2: frs[2] };
const toBan = () => P(QB[0], TOP + .75, QB[1]), toHelm = () => HC.clone(), toHost = () => P(-124, FP + 1.5, 32), toHal = () => headOf(haldor), toGal = () => headOf(galen), toSky = () => P(HM[0] - 4, FP + 7, HM[1]);
const GA = E.GA;
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'resolve', galen: 'calm', fr0: 'resolve', fr1: 'resolve', fr2: 'resolve' },
  beats: [
    { who: 'haldor', t: .05, emotion: 'resolve', amount: .5, look: toBan },
    { who: 'haldor', t: .8, emotion: 'smile', amount: .3, look: toBan },
    { who: 'haldor', t: 1.7, emotion: 'smile', amount: .65, look: toBan },
    { who: 'haldor', t: 2.5, emotion: 'smile', amount: .9, look: toBan },
    { who: 'haldor', t: 3.3, emotion: 'smile', amount: .75, look: toHelm },
    { who: 'haldor', t: 4.6, emotion: 'resolve', amount: .7, look: toHelm },
    { who: 'haldor', t: 5.6, emotion: 'smile', amount: .55, look: toGal },
    { who: 'haldor', t: SH.pw, emotion: 'resolve', amount: .7, look: toHost },
    { who: 'haldor', t: GA - .1, emotion: 'resolve', amount: .75, look: toHost },
    { who: 'haldor', t: GA + 4.0, emotion: 'resolve', amount: .85, look: toHost },
    { who: 'haldor', t: GA + 6.4, emotion: 'shout', amount: .6, look: toHost },
    { who: 'haldor', t: GA + 9.9, emotion: 'shout', amount: .75, look: toHost },
    { who: 'haldor', t: GA + 12.0, emotion: 'resolve', amount: .8, look: toHost },
    { who: 'galen', t: .1, emotion: 'calm', amount: .5, look: toBan },
    { who: 'galen', t: 3.4, emotion: 'calm', amount: .4, look: toHal },
    { who: 'galen', t: SH.pw, emotion: 'resolve', amount: .5, look: toHost },
    { who: 'galen', t: GA + 6.0, emotion: 'resolve', amount: .6, look: toHost },
    // the three of the front rank: set, on Haldor; the roar (CROWD S3's answer, a face each at its own moment)
    ...[0, 1, 2].flatMap(k => [{ who: `fr${k}`, t: .05, emotion: 'resolve', amount: .55 + .1 * k, look: toHal }, { who: `fr${k}`, t: E.DRUM0 + .3 * k, emotion: 'fury', amount: .45, look: toHal },
      { who: `fr${k}`, t: E.ROAR - .06 + .05 * k, emotion: 'shout', amount: .9 - .05 * k, look: toHal }]),
  ],
  lines: [{ ...LINES[0], to: P(-124, FP + 1.5, 32), emotion: 'resolve', amount: .6, after: 'resolve' }] });
const FACES = { gr: ['haldor', 'galen'], hm: ['haldor', 'galen'], pw: ['haldor', 'galen'], ps: ['haldor', 'galen'], dr: ['haldor', 'galen'], hh: ['haldor'], lh: ['haldor'], dm: [], d2: [], sh: ['fr0', 'fr1', 'fr2'], rw: ['haldor', 'fr0', 'fr1', 'fr2'], cd: [] };
function applyFaces(t, names) { for (const n of names) actors[n].updateMatrixWorld(true); face.apply(t, names, { headShare: .22 }); }
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const directors = { war: t => { const n = shotAt(t).name; bodies(t, n); applyFaces(t, FACES[n] ?? []); }, parade: t => { const n = shotAt(t).name; bodies(t, n); applyFaces(t, FACES[n] ?? []); } };

// ================================================================== the lenses (B-21 skills round, 2026-12-14: clip 12's lens kit, clip12.js:337-344, B-36: every lens with a subject framed by cineShots' frameFor / framedShot and
// focused by the crowd kit's fewSharp on its heads, no focus typed by hand; the host's wides are CROWD S1's passAndRise (crowdShotsFilm.js:314-317), at most 2.7 s; the few are S3's (crowdShotsFilm.js:322-324))
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const fixed = (pos, look, fov, rate = .02, from = 0) => pushIn(() => ({ pos: P(...pos), look: P(...look), fov }), { from, rate });
const few = (cam, heads, o) => (t, k) => Camera.fewSharp(cam(t, k), heads().filter(Boolean), o);
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); bodies(t, shotAt(t).name); } return c(t, k); }; };
const framedAt = (t0, subject, o, move) => lazy(() => { bodies(t0, 'x'); const f = frameFor(subject, o); return move(() => ({ pos: f.pos.clone(), look: f.look.clone(), fov: f.fov, roll: f.roll ?? 0 }), f); });
const GP = P(0, FP, 0).y, WX = x => x + OX, WZ = z => z + OZ, F_ = 1 / FPS, hd = (...fs) => () => fs.map(headOf);
const HOST_C = P(-126, FP + 1, 32);
// pw: CROWD S1 (crowdShotsFilm.js:314-317): along the front rank's north stretch at head height, 1.25 m from the faces (clear of both standards and the drums), out and up, an arc that never stops, 2.3 s; the wide keys
// are placed for the kit's key times at this length (p2 at 1.43 s, then wide[1], wide[0], wide[2]: the lens slowing all the way)
const passPw = Camera.passAndRise({ at: SH.pw, rank: [[WX(-119.5), WZ(44.5)], [WX(-119.5), WZ(37.2)]], out: [1, 0], ground: GP, centre: [WX(-126), WZ(32)], wide: [[WX(-104.6), 7.4, WZ(33.9)], [WX(-106.9), 5.8, WZ(33.4)], [WX(-103.6), 8.0, WZ(34.1)]], len: SH.ps - SH.pw, lookUp: 7, fov: [46, 46] });
// rw: the roar, CROWD S1 again along the front rank's south stretch, past the three, out and up over the square; cd carries the same arc on as the picture goes to black
const passRw = Camera.passAndRise({ at: SH.rw, rank: [[WX(-119.5), WZ(26.6)], [WX(-119.5), WZ(19.4)]], out: [1, 0], ground: GP, centre: [WX(-126), WZ(32)], wide: [[WX(-102.5), 8.3, WZ(17.4)], [WX(-104.0), 7.0, WZ(16.6)], [WX(-99.5), 10.5, WZ(18.8)]], len: SH.cd - SH.rw, lookUp: 7, fov: [46, 46] });
const s1 = (fly, at) => Object.assign(t => Camera.deepLens(fly(t), HOST_C, t < fly.pass[1] ? 4 : 9), { smear: [at, fly.smear[1]] });   // (crowdShotsFilm.js:317: f/4 in the pass, f/9 after)
// sh: CROWD S3 (crowdShotsFilm.js:322-324, copied): the three from the knee, the whole of the raised sword inside, a small move across them and in; the few by fewLens behind 11, the host a soft band
const FRM = () => frs[1];
const CAMS = {
  // (B-34 parity round, 2026-12-15: CAMERA S1 itself, cameraShotsFilm.js:336: both in the two-shot, pushed in 7% a second, the focus pulled from Galen's face to Haldor's in 12 frames at +.45 s, fstop 1.4)
  gr: rackFocus(framedAt(SH.gr + .3, [haldor, galen], { ...shotKind('twoShot'), size: 1.4, side: 'frontLeft', height: 'chest', tilt: 0 }, b => pushIn(b, { from: SH.gr, rate: .07 })), { from: () => headOf(galen), to: () => headOf(haldor), at: SH.gr + .45, frames: 12, fstop: 1.4 }),   // clip 25's last lens, pushing on
  // hm: the table's corner, Haldor round behind Galen and the helmet taken up and set on: framed on both as the hand closes on it (twoShot's size), focused on both heads and the helmet
  hm: few(framedAt(E.GRAB, [haldor, galen], { ...shotKind('twoShot'), size: 1.05, side: -25, height: 'chest', fov: 40, margin: .08 }, b => pushIn(b, { from: SH.hm, rate: .03 })), () => [headOf(haldor), headOf(galen), helmet.getWorldPosition(V(0, 0, 0))], { behind: 3 }),
  pw: s1(passPw, SH.pw),
  // ps: CROWD S2's hard cut to the one face (crowdShotsFilm.js:319-321: frameFor size 2.3, chest, frontLeft, tilt 6, fov 30, x .08; fewLens behind 10), framed on him every 7 frames as he strides (cameraShotsFilm.js:340)
  ps: (() => { const c = lazy(() => framedShot({ pose: t => bodies(t, 'ps'), subject: haldor, ease: false, keys: [0, 7, 14, 21, 28].map(n => ({ t: SH.ps + n * F_, size: 2.3, height: 'chest', side: 'frontLeft', tilt: 6, fov: 30, x: .08 })) })); return (t, k) => Camera.fewLens(c(t, k), headOf(haldor), { behind: 10 }); })(),
  dr: few(fixed([HM[0] + 4.0, 5.6, HM[1] - 4.5], [HM[0] - 4.5, 5.3, HM[1] + .5], 42, .008, SH.dr), hd(haldor), { behind: 6 }),   // CAMERA S3 the draw: from behind his sword arm (north-east), the host's front ranks filling the far side
  hh: few(framedAt(SH.hh + .4, haldor, { ...shotKind('closeUp'), size: 1.8, side: 'front', x: .1, height: 'chest', tilt: 0 },   /* (item 6, the tilt sweep: level, "Qi keeps its word" is a vow, not a rage; S14's push kept) */ b => pushIn(b, { from: SH.hh, rate: .08 })), hd(haldor), { behind: 1.5 }),   // (B-34 parity: a lone face is CAMERA S14: tilted 10 degrees, pushing 8% a second, the square behind him soft)
  // lh: CAMERA S4 the low hero (cameraShotsFilm.js:316-317, 346, copied): framedShot keys every 2-6 frames through the raise, each framed on its own pose, the whole sword inside from the raise on (weapon 1); after the last key a push of 3% a second
  lh: few(lazy(() => { const HERO_LENS = { side: 'frontLeft', x: .2, fov: 56 }, HERO_KEYS = [[2, 1.0], [6, 1.0], [10, 1.04], [12, 1.08], [14, 1.12], [20, 1.22], [26, 1.32], [32, 1.42], [38, 1.5]], T0 = E.RAISE - 12 * F_;
    const fs = framedShot({ pose: t => bodies(t, 'lh'), subject: haldor, ease: false, keys: HERO_KEYS.map(([n, size]) => ({ t: T0 + n * F_, ...shotKind('lowHero'), ...HERO_LENS, size, weapon: n >= 12 ? 1 : .5 })) });
    return pushIn(fs, { from: T0 + 38 * F_, rate: .03 }); }), hd(haldor), { behind: 4 }),
  // dm: DRUMMING S5 (drummingMoves.js:103; clip12.js:378): two of the corps from the front, the near drummer's head and his drum's skin sharp, the host soft behind
  // (B-28) dm: DRUMMING S7 (drummingMoves.js:106: truck from beyond the row's end, 2.3 m before it, back down the line, across .35, pan .5), the first doubled stroke on the cut; the great drums' row is 26 m, so 4.2 m beyond
  // drum 5 and 3.2 m before it, looking down the line to its middle; the three near heads sharp
  dm: (() => { const c = truck(() => ({ pos: P(-111.9, FP + 1.55, 47.6), look: P(-114.9, FP + 1.45, 36.0), fov: 36, roll: 0 }), { from: SH.dm, across: .35, pan: .5 });   /* (B-34 parity: DRUMMING S7's lens is down the line and close: 2 m nearer the first drummer, lower) */ return (t, k) => Camera.fewSharp(c(t, k), [headOf(dms[4]), headOf(dms[3]), headOf(dms[2])], { soft: 1.5 }); })(),
  // (B-28) d2: DRUMMING S8 (drummingMoves.js:107: two of them from the front, pushIn rate .04), the old dm's framing of drums 4 and 5 (B-21), the near drummer's head and his skin sharp
  d2: (() => { const c = framedAt(SH.d2 + .3, dms[3], { size: 1.3, side: -25, height: 'chest', tilt: 0, fov: 34, also: [DR.drumHead(sets.drums[3]).C], margin: .06 }, b => pushIn(b, { from: SH.d2, rate: .04 })); /* (B-34 parity: S8 holds the drummers' faces big; frameFor from his front) */ return (t, k) => Camera.fewSharp(c(t, k), [headOf(dms[3]), DR.drumHead(sets.drums[3]).C], { soft: 2.5 }); })(),
  sh: (() => { const c = framedAt(E.DRUM0 + 3 * PERIOD - .12, FRM(), { size: .54, height: 'knee', side: 3, fov: 40, weapon: 1, also: [frs[0], frs[2]], x: 0, margin: .1 }, b => pushIn(truck(() => ({ ...b(), roll: 3 * PI / 180 }), { from: SH.sh, across: .12 }), { from: SH.sh, rate: .03, arc: 1.5 }));
    // (focus: S3's fewLens keeps 11 m behind its lead sharp, where the test's host stands far back; here the host is one rank (1.1 m) behind the three, so the crowd kit's fewSharp on the three heads, the host soft)
    return (t, k) => Camera.fewSharp(c(t, k), frs.map(headOf)); })(),
  rw: s1(passRw, SH.rw),
  // (B-28) cd: DRUMMING S16 (drummingMoves.js:115: truck up .85 and back .9 a second, across -.3, from beyond the row's middle and before it, looking across it to the host): from 7.5 m before the drums and 10 m north of
  // the row's middle, looking over drums 3-4 to the two standards and the host, the lens rising as the host's swords go up and the banners filling the top of the picture; the fade at the card's time (E.CARD)
  cd: truck(() => ({ pos: P(-106.7, FP + 2.0, 42.0), look: P(-119.2, FP + 2.7, 32.0), fov: 40, roll: 0 }), { from: SH.cd, up: .85, along: -.9, across: -.3, pan: 0 }),   // (B-34 parity: DRUMMING S16 goes up and back over the drums: the look 1.8 m lower, so the drum line is in the picture under the standards)
  card1: (t, k) => CAMS.cd(SH.card1 - 1 / FPS, k), card2: (t, k) => CAMS.cd(SH.card1 - 1 / FPS, k),   // (B-43: the end titles: the black is over the picture; the lens held where cd ends, as episode 1 holds its)
};
const OV = Object.fromEntries((new URLSearchParams(location.search).get('cams') || '').split(';').filter(Boolean).map(q => { const [n, v] = q.split(':'); return [n, v.split(',').map(Number)]; }));   // (a lens by hand for a look: ?cams=sh:x,y,z,lx,ly,lz,fov)
for (const [n, v] of Object.entries(OV)) CAMS[n] = few(fixed(v.slice(0, 3), v.slice(3, 6), v[6], 0, SH[n]), hd(haldor));
// the near plane: the pass goes 1.25 m from the faces, the far views keep 1.5 (the far shots' depth)
const NEAR = { gr: .3, hm: .4, ps: .3, dr: .3, hh: .3, lh: .3, dm: .4, d2: .4, sh: .4, cd: .6 };
const nearOf = (name, t) => (name === 'pw' || name === 'rw') && t < SH[name] + 1.0 ? .3 : NEAR[name] ?? 1.5;
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { { const nn = nearOf(shot.name, t); if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } } const o = CAMS[shot.name](t, k); return o.lens ? o : deep(o); },
  ...(CAMS[shot.name].smear ? { smear: smearOf(CAMS[shot.name], { from: CAMS[shot.name].smear[0], to: CAMS[shot.name].smear[1], flow: .6 }) } : {}) }));
// (the look rig needs a subject in every shot: sh's was [], and cineLook's subjectPoint([]) read it as one point, NaN: every light of the cinema pass was NaN and the bloom spread it over the frame, the shot black)
const SUBJ = { gr: [haldor], hm: [haldor, galen], pw: [haldor, galen], ps: [haldor], dr: [haldor], hh: [haldor], lh: [haldor], dm: [dms[4], dms[3]], d2: [dms[3], dms[4]], sh: frs, rw: [haldor], cd: [dms[2], dms[3]] };
const CLOSE = ['gr', 'hh', 'lh', 'dr', 'dm', 'd2', 'ps', 'sh'];
const SUN = { dir: [.35, .75, .45], color: '#fff0d6', intensity: 1.0, shadow: .8, soft: .06 }, SUN_P = { dir: [-.3, .72, .62], color: '#fff2da', intensity: 1.05, shadow: .8, soft: .06 };
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: sh.scene === 'war' ? SUN : SUN_P, subject: SUBJ[sh.name], sources: sh.scene === 'war' ? sets.lightSources : [], close: CLOSE.includes(sh.name), exposure: sh.scene === 'war' ? .85 : .92 } })));

// the end cards (episode 1's form, copied from its clip21.js endCard, not imported: English in Georgia over Chinese on the black the picture has gone to; a title in italics)
// (B-43, 2026-12-16, the user: "end the episode 2 the same way as episode 1, show a line of the lesson learned, and show the name of the next episode": the Goldport card kept; "END OF EPISODE 2"
//  replaced by the lesson and "Next time", STORY.md V.3 "The end")
const clamp01 = x => min(1, max(0, x));
const CARDS = [{ at: E.CARD + 1.6, len: 1.4, en: '663 BC · Goldport', zh: '公元前六六三年 · 临淄' },
  { at: E.CARD1, len: E.CARD1_LEN, en: 'A bully with brute force stands alone; fight for what is right and befriend your neighbors to win the world.', zh: '恃强凌弱者终将孤立无援；为正义而战、与邻为善，方能赢得天下。' },   // (B-45, 2026-12-17: the user's own lesson line)
  { at: E.CARD2, len: E.CARD2_LEN, en: 'Next time: The First Hegemon', zh: '下集：第一霸主', italic: 'The First Hegemon' }];
function endCard(ink, t, { at, len, en, zh, italic }, last = false) {
  if (t < at || t > at + len + .02) return;
  const a = clamp01(min((t - at) / .5, last ? 1 : (at + len - t) / .4)), W = 1280, H = 720, maxW = 1000;
  ink.save(); ink.globalAlpha = a; ink.textAlign = 'center'; ink.textBaseline = 'alphabetic'; ink.fillStyle = '#f3e7c8'; ink.shadowColor = 'rgba(0,0,0,.6)'; ink.shadowBlur = 6;
  const SERIF = '40px Georgia, "Times New Roman", serif', ITAL = 'italic 40px Georgia, "Times New Roman", serif', CJK = '30px "Microsoft YaHei", "PingFang SC", sans-serif';
  const wrap = (text, font) => { ink.font = font; const words = text.split(' '), lines = []; let cur = ''; for (const w of words) { const tryIt = cur ? cur + ' ' + w : w; if (ink.measureText(tryIt).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tryIt; } if (cur) lines.push(cur); return lines; };
  let y = H * .44;
  if (italic && en.includes(italic)) { const pre = en.slice(0, en.indexOf(italic)); ink.font = SERIF; const w0 = ink.measureText(pre).width; ink.font = ITAL; const w1 = ink.measureText(italic).width, x0 = W / 2 - (w0 + w1) / 2;
    ink.textAlign = 'left'; ink.font = SERIF; ink.fillText(pre, x0, y); ink.font = ITAL; ink.fillText(italic, x0 + w0, y); ink.textAlign = 'center'; y += 54; }
  else for (const line of wrap(en, SERIF)) { ink.font = SERIF; ink.fillText(line, W / 2, y); y += 52; }
  y += 14; ink.font = CJK; for (const line of wrap(zh.replace(/([，。])/g, '$1 '), CJK)) { ink.fillText(line.trim().replace(/([，。]) /g, "$1"), W / 2, y); y += 42; }   // (B-45: the break spaces added after ，。 taken out again, so no gap shows inside a line)
  ink.restore();
}
function overlay(ink, t) {
  const a = clamp01((t - E.CARD) / 1.1); if (a > 0) { ink.save(); ink.globalAlpha = a; ink.fillStyle = '#000'; ink.fillRect(0, 0, 1280, 720); ink.restore(); }
  CARDS.forEach((c, i) => endCard(ink, t, c, i === CARDS.length - 1));
}

for (const f of dms) f.traverse(o => { if (o.name === 'shoulderCapR') o.scale.multiplyScalar(.8); });   // (the cap and the pauldron's rim lay 0.5 mm apart: they flickered)
compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 2626, ...MIX, ...opts });
// (a probe of the three's grip, page only: window.__c26.probe(t) -> each man's wrist key, his hand's props, the blade's tip and middle, the board's centre and face; B-21 follow-up)
window.__c26 = { probe(t) {
  bodies(t, 'sh');
  const W = o => { const v = []; o.updateMatrixWorld(true); o.traverse(m => { if (!m.isMesh || !m.geometry?.attributes?.position) return; const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i += Math.max(1, a.count >> 6)) v.push(new T.Vector3().fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld)); }); return v; };
  const r3 = v => v && [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)];
  return frs.map((f, k) => {
    const B = boardFace(f), mid = bladeMid(f), off = mid.clone().sub(B.face), tipW = f.props.tip.getWorldPosition(new T.Vector3()), dB = tipW.clone().sub(f.props.weapon.getWorldPosition(new T.Vector3())).normalize();
    return { k, built: { miss: +frKit[k].strike.miss.toFixed(3), lean: frKit[k].strike.lean, extL: frKit[k].strike.extL, tries: frKit[k].strike.tries }, midToFace: +off.dot(B.n).toFixed(3), across: +off.dot(B.rb).toFixed(3), upFace: +off.dot(B.up).toFixed(3), board: [+B.size.x.toFixed(2), +B.size.z.toFixed(2)],
      bladeVsFace: +dB.dot(B.n).toFixed(3), mid: [mid.x, mid.y, mid.z].map(x => +x.toFixed(3)) };
  });
  return frs.map((f, k) => {
    const p = frKit[k].act(t), hand = f.handR, hp = hand.getWorldPosition(new T.Vector3()), sw = f.props.sword ?? f.props.weapon, sh = f.props.shield;
    const sv = sw ? W(sw) : [], tip = sv.reduce((b, v) => (!b || v.distanceTo(hp) > b.distanceTo(hp) ? v : b), null);
    const bv = sh ? W(sh) : [], bc = bv.reduce((c, v) => c.add(v), new T.Vector3()).multiplyScalar(1 / Math.max(1, bv.length));
    const bn = sh ? new T.Vector3(0, -1, 0).applyQuaternion(sh.getWorldQuaternion(new T.Quaternion())) : null, mid = tip ? hp.clone().lerp(tip, .55) : null;
    return { k, poseFn: !!f.poseFn, wristR: p.wristR?.map(x => +x.toFixed(3)), wristL: p.wristL?.map(x => +x.toFixed(3)), kids: hand.children.map(c => `${c.name || c.type}:${c.userData?.hold ?? '-'}:${c.visible}:${c === sw}`), swParent: sw?.parent?.name,
      hand: r3(hp), tip: r3(tip), mid: r3(mid), board: r3(bc), boardN: r3(bn), midToFace: mid && bn ? +mid.clone().sub(bc).dot(bn).toFixed(3) : null, midOffFace: mid && bn ? +(mid.clone().sub(bc).addScaledVector(bn, -mid.clone().sub(bc).dot(bn))).length().toFixed(3) : null,
      chest: r3(f.torso?.getWorldPosition(new T.Vector3())), yaw: +f.rotation.y.toFixed(3) };
  });
} };
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t, shotAt(t).scene), directors, soundtrack, wavBase64, overlay, reset() {} });
// the solids check's blocks pass (as clip 23's)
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
// the drums, handed over to film/scripts/check-film-drums.mjs (cineDrum auditDrumming: each stroke on its sound, the stick on the skin, a rebound, a whip, nobody in step, nobody filmed from behind)
window.pilot.checkDrums = async ({ before = false } = {}) => {
  const found = DR.auditDrumming({ drummers, pose: t => { window.pilot.renderFrame(t); scene.updateMatrixWorld(true); }, spans: Object.fromEntries(dms.map(d => [d.name, [[SH.pw, END]]])) });
  if (!before) for (const s of SHOTS) { const t = s.at + .2; window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    for (const [i, d] of dms.entries()) { if (!d.visible) continue; const m = drummers[i].mark ?? d, c = stage.camera.position, dot = -Math.sin(d.rotation.y) * (c.x - d.position.x) + -Math.cos(d.rotation.y) * (c.z - d.position.z); if (dot < 0) found.push({ kind: 'from-behind', who: d.name, hand: null, t: s.at, value: dot, text: `${d.name} is filmed from behind in "${s.name}"` }); } }
  return found;
};
Object.assign(window.pilot, { checkSolids: checkBlocks, solidsAllow: [], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { stage, sets, haldor, galen, dms, helmet, bodies, swords, archers, cav, drummers, hand: handOf, swH, poseAt: t => directors.parade(t) } });
