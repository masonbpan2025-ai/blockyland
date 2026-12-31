import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { pushIn, frameFor, framedShot, shotKind, rackFocus } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import { route } from '../../../cineGait.js';
import * as AR from '../../../cineArchery.js';
import * as Camera from '../../../cineCrowdShots.js';
import { BLOCKS } from '../../../../blocks.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as K from './common.js';
import { skinMarks } from './faceMarks.js';
import * as Cb from '../../../brokenCastGemini4.js';
import { mixClip } from './sound.js';
import { layHelmet } from './clip21/helmet.js';
import { makeSets, addFrost, TABLE, TOP, SPOT, MYAW, STD, EM, EYAW, QB, F } from './clip25/sets.js';
import { D, E, END, FPS, FRAMES, LINES, S as SH, SHOTS } from './clip25/timeline.js';
import { MIX, makeSound } from './clip25/sound.js';
import { makeSeen } from './clip22/seen.js';
import { yanCast, yanFlash } from './clip25/yan.js';
import { chiefCast, chiefFlash } from './clip25/chief.js';
import { snowField } from './clip24/sets.js';
import { buildWatchtower } from '../sets.js';
import { flashCast, flashCrowds, flashScenes } from './clip01/flash.js';
import { S as S1 } from './clip01/timeline.js';
export { END, E, FPS, FRAMES, LINES, MIX };
export const S_ = SH;

// Clip 25 (V.2, the courier at Goldport), the speed process, 2026-12-12 (clips/INVENTIONS.md I25-1..). Clip 23's war room as it ends, eighteen years on, rich: golden armour stands, open chests heaped with emeralds. After the quiet of clip 24's
// last ram boom the north door bangs open and a frostbitten Yan courier (a further copy of Yan's scouts, hooded, frost on his face, hood and shoulders) staggers three steps and goes down on the stone (body-acting's collapse, kind 'fold',
// where he stands), his back heaving, Aaron's blood-stained scroll held out. Haldor steps to him, bends and takes it (arm-gestures pickUp), reads on his feet at the map and hesitates (facial-acting S6: brows knit, a glance north on the map,
// a wince). Galen steps beside him and, on ga-yan, taps the crimson standard and then Qi's azure banner with the pointer (the tip on each, the fist where the tip says). The clip ends on Galen's last word, Haldor's eyes rising to the banners.
const sets = await makeSets({ seen: { luvale: false }, more: ['yan'], edits: [buildWatchtower, snowField] });   // (B-34 follow-up: and clip 24's white field before the keep, for the Chief's flash fChief, clip25/chief.js)   // (B-34: and episode 1's Yan for the pocket flash fYan, clip25/yan.js)   // (B-33: East-Hollow built into the world for the two flashes: the hall, the hamlet)
const { stage, scene, at } = sets;
const { PI, sin, cos, min, max, exp, abs } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const [OX, , OZ] = at(0, 0, 0);
const W2 = (x, z) => ({ x: x + OX, z: z + OZ });
const SOUTH = PI, NORTH = 0, EAST = -PI / 2, WEST = PI / 2;
const sm = (a, b, t) => { const k = min(1, max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const fr = s => Math.round(s * FPS);

// ================================================================== the cast
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [haldor, galen] = await Promise.all([K.makeFigure('haldorArmour', { name: 'haldor' }), K.makeFigure('galen', { name: 'galen' })]);
const msg = await copy('courier0', () => Cb.yanScout(4), 'courier');                 // Yan's scouts' pattern again: hooded, fur mantle; the cast's yanScout3 (the clip dresses him)
const hide = f => { for (const k of ['sword', 'weapon', 'bow', 'shield', 'mace', 'spear', 'staff', 'stick', 'tip', 'crop', 'crossbow']) if (f.props?.[k]) f.props[k].visible = false;
  for (const o of Object.values(f.props ?? {})) if (o && o.parent && (o.parent === f.handR || o.parent === f.handL) && o !== f.props.helmet) o.visible = false; };
for (const f of [haldor, galen, msg]) hide(f);
msg.name = 'courier'; addFrost(msg);
// layers that lay flush (the outfits check): the boot cuffs and the scout's mantle plates, each made a few millimetres bigger than the one beside it
const apart = (fig, rules) => fig.traverse(o => { if (!o.isMesh || !o.geometry || o.name === 'frost') return; o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox, sz = [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z];
  for (const [want, extra, alt] of rules) if (want.every((w, i) => abs(w - sz[i]) < .004)) { const n = (apart.n = (apart.n ?? 0) + 1); o.scale.set(...sz.map((v, i) => (v + (alt && n % 2 ? (Array.isArray(alt) ? alt[i] : alt) : (Array.isArray(extra) ? extra[i] : extra))) / v)); break; } });
const CUFF = [[.25, .1, .29], [.03, .016, .016], [.03, .06, .06]], MANTLE = [[[.58, .12, .58], .01], [[.06, .655, .58], .03], [[.58, .655, .06], .05], [[.07, .625, .07], .07]];
apart(haldor, [CUFF]); apart(galen, [CUFF]); apart(msg, [CUFF, ...MANTLE]);
const helmet = haldor.props.helmet; layHelmet(helmet, scene, P, TOP);
const skin = skinMarks(msg);
const FROST = [[3, 1, '#e8f0f4'], [4, 1, '#d6e4ec'], [0, 2, '#d0e0ea'], [7, 2, '#dbe8ee'], [1, 6, '#cfdfe9'], [6, 6, '#d6e4ec'], [0, 7, '#dbe8ee'], [7, 7, '#cfdfe9'], [3, 3, '#e2edf2']];
// ---- B-33 (2026-12-15, AUDIT.md §B ga-yan): the two flashes' people. The hall's two by clip 22's own code (clip22/seen.js, only the hall); the raid's three villagers and its crowds by clip 1's (clip01/flash.js)
const REST0 = A.addPose(A.POSES.restStand, { lean: .02, spine: .03, headPitch: .03 });
const live0 = (seed, base, energy = .03) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = i(t); return rest; }; };
const seen = await makeSeen({ sets, scene, copy, act: (...a) => act(...a), headOf: f => headOf(f), handOf: (f, s) => handOf(f, s), live: live0, REST: REST0, times: { S: SH, E, drillBeat: () => [] }, only: ['hall'] });
const FC = await flashCast(), crowds1 = await flashCrowds(scene);
const YC = await yanCast();   // (B-34, rule 0c: Aaron of Yan for the flash under "save Yan")
const CC = await chiefCast();   // (B-34 follow-up, item 3: the Raider Chief and his host's templates for the flash under "laughing")
const cast = [haldor, galen, msg, ...seen.people, FC.run0, FC.run1, FC.run2, ...YC.list, ...CC.list];
const story = { id: 'broken-blocks-2-clip25', subsEndAtCut: true, title: '临淄', englishTitle: 'The courier at Goldport', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, posterTime: E.TAP1, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const YF = await yanFlash({ stage, scene, act, sets, cast: YC, shots: SHOTS, fps: FPS, sun: { dir: [.35, .75, .45], color: '#fff0d6', intensity: 1.0, shadow: .8, soft: .06 } });
const CF = await chiefFlash({ stage, scene, act, sets, cast: CC, shots: SHOTS, fps: FPS });
console.info('chief pocket', JSON.stringify(CF.windows.map(w => [w.name, +w.at.toFixed(3), +w.end.toFixed(3)])), 'fit', JSON.stringify(CF.fit));
const syncP = t => { YF.pk.sync(t); CF.pk.sync(t); };
console.info('yan pocket', JSON.stringify(YF.windows.map(w => [w.name, +w.at.toFixed(3), +w.end.toFixed(3)])), 'fit', JSON.stringify(YF.fit));
const FL = flashScenes({ cast: FC, crowds: crowds1, act, P: (x, y, z) => V(...K.placeAt('eastPalace', [x, y, z])), F: 4, headOf: f => headOf(f), handOf: (f, s) => handOf(f, s), CARRY: [.02, -.5, .5], decree: new T.Group(), scene });
const r1 = t => S1.raidOver + (t - SH.raid);
let raidOn = false;
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .03, headPitch: .03 });
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const live = (seed, base, energy = .03) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const lvl = p => ({ ...p, headRoll: 0 });                                              // (the head's roll kept within 10 degrees)
const idle = { haldor: live(81, lvl(A.addPose(REST, { lean: .03 })), .02), galen: live(82, lvl(A.addPose(REST, { lean: .03 })), .012), msg: live(83, lvl(REST), .015) };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };

// ================================================================== where they stand and walk (hall coordinates)
const rt = (t, x, z, o) => [t, W2(x, z).x, W2(x, z).z, ...(o ? [o] : [])];
// (B-39, 2026-12-16, the B-37 rule, film/README.md "Every reach toward another person, too": at 0.8 m Galen's right fist, the pointer's taps, was 14.8 cm in Haldor's chest (11.8-15.2 s) and their hanging
//  forearms 11.4 cm in each other (16-30 s); and Haldor stopping by the courier, 0.94 m from Galen, put his left arm 10.7 cm into Galen's right forearm (6.3-6.5 s), his fist 1 cm from Galen's.
//  Haldor now comes back to the map at HX2, 1.55 m east of Galen's mark beside him (the taps' tips on the map unchanged), and Galen waits 0.4 m further west (GX, where clip 23 now leaves him), 1.3 m
//  from Haldor's stop by the scroll, and that stop 0.12 m east of where it was (Galen's pointer fist reaches 0.85 m to his right and was 0.4 cm from Haldor's arm at 1.2 m: b39/gap-final.txt);
//  b39/gap-before-a.txt and gap-final.txt, the clearances measured on the rig)
const HX = -1.35, GX = -3.4, GX2 = -2.15, CX = -2.2, CZ = 7.0, HX2 = -0.6, HCX = CX + .12, HCZ = 9.05;   // (HX2 -0.6: at -0.75 Galen's pointer fist, turning south as he came to his mark, was 7.4 cm from Haldor's forearm)
// (B-39, 2026-12-16, the coordinator: Haldor's buckle and cuffs were 4-9 cm inside the table's top at the rim (z 9.55-9.6; b39/clear-before.txt, the top box from clip10/sets.js): every mark of his at the north rim is at z 9.22, so his armour clears the top by 0.1 m: at 9.39 his right cuff still came to 0-2 cm of it as he spoke, and walking side-on along the rim his right arm went in, b39/clear-after.txt)
const HZ = 9.22;
const wH = route([rt(0, HX, HZ, { yaw: SOUTH }), rt(E.BANG + .2, HX, HZ, { yaw: SOUTH }), rt(E.BANG + .7, HX, HCZ, { yaw: NORTH }), rt(5.8 + D, HX, HCZ, { yaw: NORTH }), rt(6.5 + D, HCX, HCZ, { yaw: NORTH }), rt(8.7 + D, HCX, HCZ, { yaw: NORTH }),   // (B-46: + D, the courier's line first)
  // (B-39, the table probe b39/clear-final.txt: a step or a turn at z 9.22 swings his arms 2-5 cm into the table's top (2.5 s, 6.0 s, 9.75 s): he turns to the door with a step back to z 9.05,
  // and goes to the map facing east along z 8.9 (at 9.05 his right arm still swung to 3 cm of it, b39/clear-final2.txt), then turns to the table and stays there, at z 8.9 (a step up to 9.22 swung
  // his right cuff into the rim, to 9.05 to 4.9 cm of it, b39/clear-final3.txt); was a side-step facing the table, 1.0 s)
  rt(9.05 + D, HCX, 8.9, { yaw: EAST }), rt(9.95 + D, HX2, 8.9, { yaw: EAST }), rt(10.25 + D, HX2, 8.9, { yaw: SOUTH }), rt(END, HX2, 8.9, { yaw: SOUTH })], { leg: haldor });
const wG = route([rt(0, GX, 9.55, { yaw: SOUTH }), rt(E.BANG + .3, GX, 9.55, { yaw: SOUTH }), rt(E.BANG + .75, GX, 9.55, { yaw: NORTH }), rt(E.WALK, GX, 9.55, { yaw: NORTH }), rt(E.WALK + .3, GX, 9.55, { yaw: EAST }), rt(E.WALK + 1.25, GX2, 9.55, { yaw: EAST }),
  rt(E.WALK + 1.55, GX2, 9.55, { yaw: SOUTH }), rt(END, GX2, 9.55, { yaw: SOUTH })], { leg: galen });
// (B-28, 2026-12-14) ARCHERY V through -> knee (archeryMoves.js:160-176, the calls copied, the names changed): AR.woundedAdvance carries him in, each stumble a blow from behind that takes pace off him for good and lurches
// him forward (AR.stagger, its forward lean); at KNEE a knee goes (AR.fallForward's kneel to .8: the test's KN, down 7 frames, held 4, up 8), he gets up and makes his last steps to the mark and folds there (BODY S16, as before)
const STUM = [{ t: 1.95, dir: [0, 1], w: 1 }, { t: 2.5, dir: [0, 1], w: 1.2 }], KNEE = 2.95, KN = { down: 7, held: 4, up: 8 }, KUP = KNEE + (KN.down + KN.held + KN.up) / FPS;
const M0 = W2(CX, 3.2), M1 = W2(CX, CZ - .45), MF = W2(CX, CZ);
const WA = AR.woundedAdvance({ from: [M0.x, M0.z], to: [M1.x, M1.z], speed: 2.5, start: 1.3, hits: STUM, mass: 1, slow: .2, kneelAt: KNEE, fallAt: 99 });
const wM = route([[0, M0.x, M0.z, { yaw: SOUTH }], ...WA.keys.map(([t, x, z]) => [t, x, z, { yaw: SOUTH }]), [KUP, M1.x, M1.z, { yaw: SOUTH }], [E.KNEEL - .4, MF.x, MF.z, { yaw: SOUTH }], [END, MF.x, MF.z, { yaw: SOUTH }]], { leg: msg });
const kneeOf = t => min(1, max(0, (t - KNEE) * FPS / KN.down)) * (1 - sm(KNEE + (KN.down + KN.held) / FPS, KUP, t));
const CARRY = [.02, -.5, .5], CARRY_G = [.1, -.34, .5], CARRY_READ = [.05, -.3, .52];
const pM = G.perform(msg), pH = G.perform(haldor), pG = G.perform(galen);
G.hold(pM, 0, 'R', { arm: CARRY });                                                    // the scroll in his right fist
G.hold(pG, 0, 'R', { arm: CARRY_G });                                                  // the pointer in Galen's right fist
const stag = t => { const k = sm(1.3, 1.8, t) * (1 - sm(E.KNEEL - .5, E.KNEEL - .3, t)); return { lean: .06 + .26 * k, spine: .1 * k, headPitch: -.22 * k, twist: .16 * k * sin(t * 3.6), tilt: 0, headYaw: 0, headRoll: 0 }; };

// (B-28) the hand-made slump with the test's lurches and the knee on it (archeryMoves.js:172-176: stagger's lean, spine, head and twist added; fallForward's legs, knees and crouch while the knee goes)
const courier = t => { const s0 = stag(t), st = AR.stagger(STUM, t, { mass: 1, facing: SOUTH }), kn = kneeOf(t), ff = kn > 0 ? AR.fallForward(kn * .8, 0, msg) : null;
  return { ...s0, lean: s0.lean + st.lean + (ff ? ff.lean * .7 : 0), spine: s0.spine + st.spine + (ff ? ff.spine * .7 : 0), headPitch: s0.headPitch + st.headPitch + (ff ? ff.headPitch * .6 : 0), twist: s0.twist + st.twist, tilt: s0.tilt + st.tilt,
    ...(ff ? { legL: ff.legL, legR: ff.legR, kneeL: ff.kneeL, kneeR: ff.kneeR, crouch: ff.crouch } : {}) }; };
// ---- the courier's fall: body-acting's collapse, kind 'fold' (down where he stands; flat 14 frames after), then lying with his back heaving and the scroll held out
const MK = { ...W2(CX, CZ), yaw: SOUTH };
// (B-38, 2026-12-15, the user: "the person's body fell into the floor" (0:08, hs). Measured on the bundle (b38/low-before.txt): from the frame he was flat (4.83 s) his lowest surface was
//  43-47 cm under the carpet's top, 89 cm at 5.17 s. Why: ironFigure lays a body `lie: 'front'` by turning the whole figure and lifting its root half the torso's depth (ironFigure.js:258-259),
//  right for a straight body only; face down, the fold's lean .2 and spine .1 (a man bending as he goes down), the heave added to that spine and the head's .55 more bent him INTO the floor;
//  his right arm, swung from the fold's .8 to 4.0 after he was flat, passed straight down through it (the 89 cm); his y was F + .1, a guess, and the carpet (3 cm) was not counted.
//  Now laid as BODY_ACTING's test lays its man on his face (bodyActingBasics.js:265-271: collapse 'fold'; `tuck`, the arms to his sides from .9 of the way down; `lain`, FACE_ARMS and the knees a
//  little bent, toes off the ground; `grounded`, lifted by whatever of him is under the ground), with: his trunk straightened as he comes flat (lean and spine to 0); the heave a lift of the
//  back (the spine back, up to .015: the shoulders 1 cm; at .04 SUNK's FLOAT read his trunk 5.1-5.5 cm over the carpet at each breath's top, 23:35), not a bend into the floor; his right arm, the scroll in its fist, carried forward level with the floor as he goes down (its angle from his body follows his
//  pitch: it never points into the floor) to lie along the carpet past his head; and `grounded` measured on every mesh of him (A.lowestOf reads only boots and shins), both ways (out of the floor
//  or down onto it): his lowest surface on the carpet's top on every frame from the blow on. (Measured 21:50, b38/low-after.txt: the body on the carpet, but the face script's look then turned
//  his head after it, 12.8 cm into the carpet at 6.5 s and the rest of him 5.7 cm over it at 7.7 s: lying, his head is as the pose sets it (the face aims his eyes only, applyFaces), and the
//  grounding is posed through act's own y (not a shift after it), so every check that poses him again finds him where the picture has him.)
const GY = F + .03;                                                                    // the carpet's top: clip10/sets.js, the azure carpet, a box 3 cm high on the floor F
// (B-46, 2026-12-17, the coordinator: a face-down man's face cannot be framed, restage: he drops onto his knees upright at E.KNEEL and says ya-help2 kneeling, the scroll in his fist as carried (no new arm move), his head up toward Haldor; only after
//  "help us!" does he go forward onto his face. BODY_ACTING's collapse kind 'knees' both times: first with stay: true (kneeling), then, from that very pose, its 'knees' kind again whose second half is the forward fall onto the face (8 frames, flat 20 frames after its start))
const KNEE0 = { ...idle.msg(E.KNEEL), ...stag(E.KNEEL - .6), armR: CARRY.slice(0, 2) };
const kneelA = A.collapse(msg, { at: E.KNEEL, kind: 'knees', stay: true, from: KNEE0, mark: MK, ground: GY });
const kneelP = t => { const p = kneelA(t); return { ...p, headPitch: -.04, headYaw: 0, headRoll: 0, armR: [CARRY[0], CARRY[1]], elbowR: CARRY[2], lean: Math.min(p.lean ?? 0, .06), spine: (p.spine ?? 0) + .012 * Math.sin(t * 6.5) }; };   // (the kit's knees bow the head and slacken the arms: the head is up, the scroll carried)
const DOWN = E.FALL - 12 / FPS;
const { x: _kx, z: _kz, y: _ky, yaw: _kyaw, kneeling: _kk, ...KNEELING } = kneelP(DOWN);
const fall = A.collapse(msg, { at: DOWN, kind: 'knees', from: KNEELING, mark: MK, ground: GY });
const FLAT = fall.flat;
const FACE_ARMS = { armL: [-.22, -.3], elbowL: .08 };                                 // (bodyActingBasics.js:268, his left; the right holds the scroll)
const tuck = p => { if (p.lie) return { ...p, ...FACE_ARMS }; const k = sm(.9, 1.45, abs(p.fly ?? 0)); return k > 0 ? A.blendPose(p, { ...p, ...FACE_ARMS }, k, msg) : p; };
// (22:40, measured on the second build (b38/after2/console.txt): flat, with the whole body grounded his HEAD was lowest, the trunk 5.4 cm over the carpet and the legs 17 cm: the rig's
//  head is deeper than its torso and its legs sit higher. So lying he rests on his TRUNK (the grounding leaves the head out, as SUNK's own rule for a lying head does), and three angles are
//  measured once below so the rest of him rests on the carpet too: DIP (the scroll arm below level: the fist on it), LEG (both legs toward the floor: the knees on it) and HEAD (his head
//  lifted as he comes flat: its face level with his chest, not under it))
let DIP = .06, LEG = 0, HEAD = .55;
const lying = t => { const p0 = fall(t), p = tuck(p0), phi = p.lie ? PI / 2 : abs(p.fly ?? 0), f = sm(E.FALL, E.FALL + 6 / FPS, t), flat = sm(1.0, PI / 2, phi), k = sm(FLAT, FLAT + .9, t), h = k * (.5 - .5 * cos((t - FLAT) * 10.5)) * .015;
  const armR = [(p0.armR?.[0] ?? CARRY[0]) * (1 - f) + (PI / 2 + phi - DIP) * f, .18], elbowR = (p0.elbowR ?? .25) * (1 - f) + .12 * f;   // (level with the floor: 90 degrees past his pitch, .06 down: the fist on the carpet)
  return { ...p, armR, elbowR, lean: (p.lean ?? 0) * (1 - flat), spine: (p.spine ?? 0) * (1 - flat) - h, headPitch: (p.headPitch ?? 0) + HEAD * flat, headYaw: (p.headYaw ?? 0) * (1 - flat),   // (collapse's `live` turns a lying head .2 rad: face down, its corner went 5.5 cm into the carpet)
   
    legL: (p.legL ?? 0) + LEG * flat, legR: (p.legR ?? 0) + LEG * flat, ...(p.lie ? { kneeL: max(p.kneeL ?? 0, .34), kneeR: max(p.kneeR ?? 0, .26) } : {}) }; };
const lowestOn = (fig, keep = () => true) => { fig.updateMatrixWorld(true); let lo = Infinity; const seen = o => { for (let m = o; m && m !== fig; m = m.parent) if (!m.visible) return false; return true; };
  fig.traverse(o => { if (!o.isMesh || !seen(o) || !keep(o)) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, e = o.matrixWorld.elements;
    for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) lo = min(lo, e[1] * x + e[5] * y + e[9] * z + e[13]); }); return lo; };
const inPart = (o, part) => { for (let m = o; m; m = m.parent) if (m === part) return true; return false; };
// (B-38 sweep, 23:50, b38/low-knee.txt: where a knee goes under him (3.05-3.7 s, ARCHERY's knee) his left knee was 18.5 cm into the floor at 3.2 s: there, as the test's `grounded`
//  (bodyActingBasics.js:38), he is lifted by crouch by whatever of him A.lowestOf finds under the floor, measured on a direct pose and acted once)
const playM = (t) => { const p = t < E.KNEEL ? null : t < DOWN ? kneelP(t) : lying(t); if (!p) { const w = wM(t), m = { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0 }; let q = pM.pose(t, { x: w.x, z: w.z, yaw: w.yaw }, { ...idle.msg(t), ...courier(t), y: F });
  // (B-39, 2026-12-16, the coordinator's item 4: before the fall his boots were in the stone, the left 1-7 cm, the right 0-3 cm (b38/low-feet.txt): where both feet are under the floor he is
  //  lifted, the whole of him, until the higher foot is on it; the lower (the left, its toe down in his stagger) stays up to 5 cm in, as lifting it out would set the other foot in the air.
//  On the carpet (hall z from 6.5, clip10/sets.js: 14 x 9 m round the table) the ground is its top, GY, 3 cm over the stone: measured against the stone his boots were still 1-4 cm in it, b38/low-b39feet2.txt)
  let y = F;
  if (kneeOf(t) > 0) { msg.poseFn(msg, { ...m, ...q, y: F }); const under = F - A.lowestOf(msg); if (under > .012) q = { ...q, crouch: (q.crouch ?? 0) - (under - .008) }; }
  else { msg.poseFn(msg, { ...m, ...q, y: F }); const hi = max(lowestOn(msg, o => inPart(o, msg.shinL)), lowestOn(msg, o => inPart(o, msg.shinR))), gnd = m.z >= W2(0, 6.5).z ? GY : F, lift = min(.06, gnd - hi); if (lift > .004) y = F + lift - .002; }
  act(msg, { ...m, y }, t, { ...q, y }); return; }
  // (measured on the rig posed directly (poseFn, as the test's standAt), then ONE act at the found height: the Theater replays an actor's act, and a second act was not what it replayed:
  //  the scout's SUNK at 22:35 found the forearm where the first, unmeasured act had it)
  const r = A.resolve(msg, { y: GY }, p), y0 = r.q.y ?? GY, q = { ...r.q, ...(p.lie ? { lie: p.lie } : {}) };
  msg.poseFn(msg, { x: r.x, z: r.z, yaw: r.yaw, phase: 0, stride: 0, ...q, y: y0 }); const lo = p.lie ? lowestOn(msg, o => !inPart(o, msg.head)) : lowestOn(msg);
  const y = Number.isFinite(lo) ? y0 + GY - lo : y0; act(msg, { x: r.x, z: r.z, yaw: r.yaw, y }, t, { ...q, y }); };
// (the three angles: lying flat (FLAT + 1.2, the heave at rest), each part's lowest point less his trunk's, brought to 0 (the head to 5 mm over) by a secant step on its own angle, three rounds)
{ const TC = FLAT + 1.2, others = [msg.armL, msg.armR, msg.legL, msg.legR, msg.head], low = keep => { playM(TC); return lowestOn(msg, keep); };
  const gap = part => { const tr = low(o => !others.some(a => inPart(o, a))); return lowestOn(msg, o => part.some(a => inPart(o, a))) - tr; };
  const knobs = [['DIP', () => DIP, v => { DIP = Math.max(-.3, Math.min(.4, v)); }, [msg.armR], 0], ['LEG', () => LEG, v => { LEG = Math.max(-.4, Math.min(.5, v)); }, [msg.legL, msg.legR], 0], ['HEAD', () => HEAD, v => { HEAD = Math.max(0, Math.min(1.3, v)); }, [msg.head], .005]];
  const was = knobs.map(([n, g, , part]) => `${n} ${g().toFixed(2)}: ${(gap(part) * 100).toFixed(1)} cm`);
  for (let i = 0; i < 3; i++) for (const [, get, set, part, want] of knobs) { const v = get(), a = gap(part); set(v + .05); const b = gap(part), s = (b - a) / .05; set(abs(s) > 1e-3 ? v + (want - a) / s : v); }
  console.info(`[clip25] the courier lying, each part's lowest less his trunk's: before ${was.join(', ')}; after ${knobs.map(([n, g, , part]) => `${n} ${g().toFixed(3)}: ${(gap(part) * 100).toFixed(1)} cm`).join(', ')}`); }
playM(E.GRAB - .2); msg.updateMatrixWorld(true);
const SCR = handOf(msg, 'R');                                                         // where the scroll is in his fist as he kneels, at the grab (B-46: it was on the floor by his head when he lay)

// ---- Haldor bends and takes the scroll (pickUp: the hand comes down onto it, closes, brings it up to a reading carry); later lowers it
const tP = E.GRAB - 20 / FPS;
const gP = G.pickUp(haldor, { side: 'R', at: SCR.clone().add(V(0, -.02, 0)), carry: CARRY_READ, lean: .4, reach: 16, wait: 5 }); gP.body.forEach(k => { if (k.v && k.v.lean > .3) { k.v.crouch = .3; k.v.twist = 0; } });
const mP = pH.add(tP, gP);
const tLow = E.GA + 4.0;
G.hold(pH, tP + 36 / FPS, 'R', { arm: CARRY_READ });
pH.add(tLow, G.toRest(haldor, { side: 'R', from: { arm: CARRY_READ }, frames: 16 }));
// (B-39, 2026-12-16, the coordinator's item 2: in the bend for the scroll his left shin went 9.8 cm under the floor at 7.3-7.7 s (grip-sweep SUNK): the bend's crouch .3 lowered his hips into his stance.
//  As the BODY_ACTING test grounds a crouch (bodyActingBasics.js:38, grounded: what is under the ground is lifted by the crouch), measured here on his own pose over the whole bend and set on the bend's
//  keys before anything is drawn, so the reach for the scroll is solved on the body as it stands: his feet and shins on the floor, his hand on the scroll)
{ const bend = gP.body.filter(k => k.v && k.v.lean > .3), t0 = tP, t1 = tP + gP.marks.carried / FPS + .4;
  const worst = () => { let u = -1; for (let t = t0; t <= t1 + 1e-6; t += 1 / FPS) { const w = wH(t), m = { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: F };
    const r = A.resolve(haldor, m, { ...pH.pose(t, m, { ...idle.haldor(t), y: F }), y: F }); haldor.poseFn(haldor, { ...r, ...r.q, y: F }); haldor.updateMatrixWorld(true); u = Math.max(u, F - A.lowestOf(haldor)); } return u; };
  const was = worst(), c0 = bend[0]?.v.crouch ?? 0; let c = c0;
  for (let i = 0; i < 4 && bend.length; i++) { const u = worst(); if (u <= .012) break; c = Math.max(0, c - (u - .008)); bend.forEach(k => { k.v.crouch = c; }); }
  console.info(`[clip25] Haldor's bend for the scroll: lowest ${(was * 100).toFixed(1)} cm under the floor at crouch ${c0}; at crouch ${c.toFixed(3)}: ${(worst() * 100).toFixed(1)} cm; the scroll at ${SCR.toArray().map(v => v.toFixed(2)).join(', ')}`); }
// ---- Galen's pointer: the tip on the crimson standard (TAP1), then on Qi's azure banner (TAP2): the fist goes where the tip says (tip minus the pointer's reach along its line), a short lift and a tap each
const PLEN = .78, SHD = P(GX2, F + 1.35, 9.5);
const TIP1 = P(STD[0] - .012, TOP + .52, STD[1] + .02), TIP2 = P(QB[0] - .012, TOP + .47, QB[1] + .02);
const pdir = tip => tip.clone().sub(SHD).normalize();
const D1 = pdir(TIP1), D2 = pdir(TIP2), H1 = TIP1.clone().addScaledVector(D1, -PLEN), H2 = TIP2.clone().addScaledVector(D2, -PLEN), UP = V(0, .09, 0);
// (B-21 skills round, 2026-12-14: each tap is the gesture kit's point with its jab, G.point({ jab: true }) (cineGesture.js:512-521; ARM_ACTING G4's point at a near thing, armActingMoves.js:101): the arm out at the tip,
// a breath, drawn back a little and out again, the tap on the jab's re-extension (frame 14 + .4 hold + 7); the pointer is in the fist all along, so each starts from and ends on its carry, not the rest)
const TAPF = 14 + Math.round(20 * .4) + 7;
const tapOf = tip => { const g = G.point(galen, { side: 'R', at: tip, jab: true, hold: 20, lean: .05 }); g.R[0] = { f: 0, arm: CARRY_G }; const L = g.R.length - 1, { rest, ...k } = g.R[L]; g.R[L] = { ...k, arm: CARRY_G }; return g; };
const mT1 = pG.add(E.TAP1 - TAPF / FPS, tapOf(TIP1)); G.hold(pG, mT1.end + .06, 'R', { arm: CARRY_G });   // (a track's gestures are added in time order)
const mT2 = pG.add(E.TAP2 - TAPF / FPS, tapOf(TIP2)); G.hold(pG, mT2.end + .06, 'R', { arm: CARRY_G });
const mTap = { tap1: E.TAP1, tap2: E.TAP2, mT1, mT2 };

// ================================================================== bodies, props
const fwdOf = f => V(-sin(f.rotation.y), 0, -cos(f.rotation.y));
function bodies(t) {
  const wh = wH(t), wg = wG(t);
  act(haldor, { x: wh.x, z: wh.z, yaw: wh.yaw, phase: wh.phase ?? 0, stride: wh.stride ?? 0, run: wh.run, y: F }, t, pH.pose(t, { x: wh.x, z: wh.z, yaw: wh.yaw }, { ...idle.haldor(t), y: F }));
  act(galen, { x: wg.x, z: wg.z, yaw: wg.yaw, phase: wg.phase ?? 0, stride: wg.stride ?? 0, run: wg.run, y: F }, t, pG.pose(t, { x: wg.x, z: wg.z, yaw: wg.yaw }, { ...idle.galen(t), y: F }));
  playM(t);
  thingsAt(t);
}
const smoothV = (a, b, k) => a.clone().lerp(b, k);
const dirG = () => fwdOf(galen).multiplyScalar(.92).add(V(0, -.12, 0)).normalize();
const STDP = P(STD[0], TOP, STD[1]), QP = P(QB[0], TOP, QB[1]), EMP = EM.map(([x, z]) => P(x, TOP + .045, z)), MSPOT = SPOT.map(([x, z]) => P(x, TOP + .06, z));
function thingsAt(t) {
  const hg = handOf(galen, 'R'), w1 = sm(mT1.out - .3, mT1.out, t) * (1 - sm(mT1.back, mT1.end, t)), w2 = sm(mT2.out - .3, mT2.out, t) * (1 - sm(mT2.back, mT2.end, t));
  const d = dirG().lerp(D1, w1).lerp(D2, w2).normalize(); sets.ptr.position.copy(hg).addScaledVector(d, .3); sets.ptr.quaternion.setFromUnitVectors(V(0, 0, 1), d);
  sets.standard.visible = true; sets.standard.position.copy(STDP);
  sets.qiBanner.visible = true; sets.qiBanner.position.copy(QP);
  sets.emeralds.forEach((m, i) => { m.visible = true; m.rotation.y = EYAW[i]; m.scale.setScalar(1); m.position.copy(EMP[i]); });
  sets.markers.forEach((m, i) => { m.visible = true; m.rotation.y = MYAW[i]; m.scale.setScalar(1); m.position.copy(MSPOT[i]); });
  for (const key of ['jura', 'luvale']) sets.pins[key].rotation.y = key === 'jura' ? PI / 2 : PI;
  // the north door: shut, then flung open into the room (the leaves swing south) with a rebound
  const k = t - E.BANG, u = sm(0, .16, k); sets.northDoor.set(t < E.BANG ? 0 : -(1.75 * (1 - (1 - u) ** 2) + .1 * exp(-k * 9) * sin(k * 22)));
  // the scroll: rolled in the courier's fist (held out on the floor), then in Haldor's right hand, opened as he reads
  const sc = sets.scroll, got = t >= E.GRAB, hand = handOf(got ? haldor : msg, 'R'), open = sm(E.GRAB + .3, E.GRAB + 1.3, t) * (1 - sm(tLow + .1, tLow + .6, t)), w = .1 + .42 * open, fig = got ? haldor : msg;
  sc.visible = true; sc.position.copy(hand).add(got ? V(0, .03, 0) : V(0, .02, 0)); sc.rotation.y = fig.rotation.y + PI / 2 + (got ? 0 : .5 * PI * 0); sets.sheet.scale.z = w; sets.rods[0].position.z = -w / 2; sets.rods[1].position.z = w / 2;
}

// ================================================================== faces
const actors = { haldor, galen, courier: msg, ...seen.actors, ...Object.fromEntries([...YC.list, ...CC.list].map(f => [f.name, f])) };
const toDoor = () => P(CX, F + 1.4, 4.4), toCour = () => headOf(msg), toScr = () => handOf(haldor, 'R'), toHal = () => headOf(haldor), toGal = () => headOf(galen), toNorth = () => P(-2.0, TOP, 10.05), toMap = () => P(-1.6, TOP, 10.9);
const toStd = () => P(STD[0], TOP + .55, STD[1]), toBan = () => P(QB[0], TOP + .75, QB[1]), toLow = () => P(CX, F + .3, 8.2);
const GA = E.GA;
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'calm', galen: 'calm', courier: 'fear', ...YF.opening, ...CF.opening },
  beats: [
    { who: 'haldor', t: .1, emotion: 'calm', amount: .5, look: toMap },
    { who: 'haldor', t: E.BANG + .1, emotion: 'surprise', amount: .55, look: toDoor },
    { who: 'haldor', t: 3.2, emotion: 'alarm', amount: .4, look: toCour },
    { who: 'haldor', t: E.KNEEL + .3, emotion: 'alarm', amount: .6, look: toCour },
    { who: 'haldor', t: 5.4, emotion: 'fear', amount: .35, look: toLow },
    { who: 'haldor', t: 7.2 + D, emotion: 'listening', amount: .5, look: toScr },
    { who: 'haldor', t: 8.4 + D, emotion: 'doubt', amount: .55, look: toScr },
    { who: 'haldor', t: 9.5 + D, emotion: 'doubt', amount: .8, look: toScr },
    { who: 'haldor', t: 10.3 + D, emotion: 'doubt', amount: .85, look: toNorth },
    { who: 'haldor', t: 11.2 + D, emotion: 'pain', amount: .45, look: toNorth },
    { who: 'haldor', t: 11.9 + D, emotion: 'doubt', amount: .6, look: toGal },
    { who: 'haldor', t: GA + 1.0, emotion: 'listening', amount: .55, look: toGal },
    { who: 'haldor', t: GA + 6.0, emotion: 'listening', amount: .5, look: toStd },
    { who: 'haldor', t: GA + 9.4, emotion: 'resolve', amount: .35, look: toBan },
    { who: 'haldor', t: GA + 13.8, emotion: 'resolve', amount: .5, look: toBan },
    { who: 'galen', t: .1, emotion: 'calm', amount: .5, look: toMap },
    { who: 'galen', t: E.BANG + .15, emotion: 'surprise', amount: .35, look: toDoor },
    { who: 'galen', t: 3.4, emotion: 'alarm', amount: .3, look: toCour },
    { who: 'galen', t: 5.4, emotion: 'calm', amount: .4, look: toCour },
    { who: 'galen', t: 8.2 + D, emotion: 'doubt', amount: .3, look: toScr },
    { who: 'galen', t: 10.4 + D, emotion: 'calm', amount: .5, look: toHal },
    { who: 'galen', t: GA - .3, emotion: 'resolve', amount: .5, look: toHal },
    { who: 'courier', t: .1, emotion: 'fear', amount: .5, look: toHal },
    { who: 'courier', t: E.KNEEL, emotion: 'pain', amount: .8, look: toHal },
    // (B-46: the courier speaks ya-help2 from YA: pain as he starts (the line's own beat), fear as he says Yan is attacked, grief begging "Please" and "help us", groggy once it is said)
    { who: 'courier', t: E.YA + 1.45, emotion: 'fear', amount: .9, look: toHal },
    { who: 'courier', t: E.YA + 2.9, emotion: 'fear', amount: .85, look: toHal },
    { who: 'courier', t: E.YA + 4.8, emotion: 'fear', amount: 1, look: toHal },
    { who: 'courier', t: DOWN, emotion: 'pain', amount: .8, look: toHal },   // (the slump after "help us!")
    ...seen.beats,
    ...YF.beats,
    ...CF.beats,
  ],
  lines: [{ ...LINES[0], to: 'haldor', emotion: 'pain', amount: .9, after: 'groggy' }, { ...LINES[1], to: 'haldor', emotion: 'resolve', amount: .55, after: 'resolve' }] });
const FACES = Object.fromEntries(SHOTS.map(s => [s.name, seen.faces[s.name] ?? ['haldor', 'galen', 'courier']])); FACES.raid = []; FACES.fYan = YF.faces; FACES.fChief = CF.faces;
function applyFaces(t, names) { for (const n of names) actors[n].updateMatrixWorld(true); const down = t >= E.FALL && names.includes('courier');   // (B-38: the courier down, his head as his pose has it: eyes only)
  face.apply(t, down ? names.filter(n => n !== 'courier') : names, { headShare: .22 }); if (down) face.apply(t, ['courier'], { headShare: .22, eyesOnly: true }); skin.show(FROST); }
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const direct = t => { const sh = shotAt(t); syncP(t); if (raidOn) { FL.off(); raidOn = false; } bodies(t); seen.all(t, sh.scene); applyFaces(t, FACES[sh.name] ?? []); };
const directors = { war: direct, hall: direct, chief: t => { syncP(t); if (raidOn) { FL.off(); raidOn = false; } seen.all(t, 'chief'); CF.pose(t); applyFaces(t, CF.faces); },
  yan: t => { syncP(t); if (raidOn) { FL.off(); raidOn = false; } seen.all(t, 'yan'); YF.pose(t); applyFaces(t, YF.faces); }, raid: t => { syncP(t); seen.all(t, 'raid'); FL.shots.raidOver.pose(r1(t)); raidOn = true; } };   // (B-33: clip 1's raid poses only its own)

// ================================================================== the lenses (B-21 skills round, 2026-12-14: clip 12's lens kit, clip12.js:337-344, B-36: the faces framed by cineShots' frameFor, every lens focused by the
// crowd kit's fewSharp on the heads (and the pointer's marks) the shot is about, no focus typed by hand; the room's fixed lenses keep their places)
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const fixed = (pos, look, fov, rate = .02, from = 0) => pushIn(() => ({ pos: P(...pos), look: P(...look), fov }), { from, rate });
const few = (cam, heads, o) => (t, k) => Camera.fewSharp(cam(t, k), heads().filter(Boolean), o);
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); bodies(t); } return c(t, k); }; };
const framedAt = (t0, subject, o, move) => lazy(() => { bodies(t0); const f = frameFor(subject, o); return move(() => ({ pos: f.pos.clone(), look: f.look.clone(), fov: f.fov, roll: f.roll ?? 0 }), f); });
const faceCam = (fig, t0, o, from, rate = .03) => few(framedAt(t0, fig, { ...shotKind('closeUp'), ...o }, b => pushIn(b, { from, rate })), () => [headOf(fig)], { behind: 3 });
const hd = (...fs) => () => fs.map(headOf);
// (B-34 parity round, 2026-12-15: the CAMERA S1 copies were deep focus and still. Now S1 itself (cameraShotsFilm.js:336 `watch`): the two in one two-shot from the side the shot had, pushed in
// 7% a second, the focus pulled from the other's face to the speaker's in 12 frames at +.45 s (fstop 1.4), so the room goes soft)
const s1 = (spk, oth, t0, side, from, o = {}) => rackFocus(framedAt(t0, [spk, oth], { ...shotKind('twoShot'), size: 1.4, height: 'chest', tilt: 0, side, ...o }, b => pushIn(b, { from, rate: .07 })),
  { from: () => headOf(oth), to: () => headOf(spk), at: from + (o.rack ?? .45), frames: 12, fstop: 1.4 });
const CAMS = {
  w1: few(fixed([-1.5, 9.4, 15.8], [-8.5, 7.1, 8.2], 58, .012, SH.w1), hd(haldor, galen), { behind: 4 }),   // from the south-east corner: the table and the two at it
  // (B-28 frames, 21:45: CAMERA S5's closeOnRun, framed ahead of him, had Haldor and the table's corner between it and him from 2.5 s: the stumble and the knee went unseen. The door's lens is kept, so the whole
  //  stumble, the knee and the fold are in one picture)
  dr: few(fixed([3.8, 8.6, 11.8], [-1.6, 6.6, 6.6], 42, .04, SH.dr), hd(msg), { behind: 3 }),   // (B-34 parity: fov 48 -> 42 and a push of 4% a second, so BODY S16's stumble and fold are bigger; the door's lens kept: a closer one had Haldor and the table between)   // the door and the courier coming through it
  fl: s1(msg, haldor, E.GRAB - .6, -80, SH.fl, { size: 1.0, facing: SOUTH, rack: .1 }),   // (B-46: Haldor steps to the kneeling man, from the east: both in profile, the old low lens cut the kneeling man's head)   // low beside the man on the floor (B-39: the look 15 cm higher: Haldor's mark at the rim is 0.38 m nearer this lens now (z 9.22), his head was at the picture's top at 5.9 s, the scout)
  // (B-46, the user + the coordinator: the Yan courier says his line kneeling and his face is seen: cf and cf2 are CAMERA_SHOTS' closeUp by frameFor (faceCam: the head and shoulders, the head upright, tilt 0), from his front-left then front-right, nothing between the lens and him (Haldor stands behind the lens)
  cf: faceCam(msg, E.YA + 1.0, { side: -22, tilt: 0, size: 1.9 }, SH.cf, .02),
  cf2: faceCam(msg, E.YA + 3.5, { side: 28, tilt: 0, size: 2.0 }, SH.cf2, .015),
  cf3: faceCam(msg, E.YA + 5.5, { side: -22, tilt: 0, size: 1.9 }, SH.cf3, .015),   // (k3: at eye height the lens ended inside the dark oak pillar by his left, a brown wall over the picture)   // (k2: at 2.3 and chest height his own scroll fist and forearm, held forward, were in the lower third of the lens and the gold scroll rods covered his mouth)
  hs: few(fixed([2.8, 8.0, 11.8], [-1.5, 6.9, 8.6], 46, .012, SH.hs), hd(haldor, msg), { behind: 3 }),   // Haldor over him
  hr: s1(haldor, galen, E.WALK + 1.4, 'frontRight', SH.hr, { size: .9 }),   // (B-34 follow-up: from gs's side, wider (.9, gs cuts in to 1.4): from the front, low or high, Galen's walk in put the back of his head over Haldor until 12.5 s, frames 04:18)   // (from the front, framed once Galen has stepped beside him: from frontLeft his walk put his head over Haldor's)
  gs: s1(galen, haldor, SH.gs + .4, 'frontRight', SH.gs),
  ...seen.cams,                                                                 // (B-33: emp, clip 22's own lens for the hall)
  gs2: s1(galen, haldor, SH.gs2 + .3, 'frontRight', SH.gs2, { rack: .15 }),
  // (B-34 parity, as clip 22's: CROWD C1's lens travels over the riders and overtakes them; clip 1's over-the-mass, 6 m to the right off the hut's roof, 3 m higher, gaining 4.5 m/s on them)
  raid: (t, k) => { const c = FL.shots.raidOver.cam(r1(t), k), f = c.look.clone().sub(c.pos).setY(0).normalize(), r = new T.Vector3().crossVectors(f, new T.Vector3(0, 1, 0)), d = f.multiplyScalar(4.5 * (t - SH.raid)).addScaledVector(r, 6);
    return { ...c, pos: c.pos.clone().add(d).add(new T.Vector3(0, 3, 0)), look: c.look.clone().add(d) }; },                          // (B-33: clip 1's own lens for it, CROWD C1's over-the-mass)
  // gb: the taps from the side (the audit: "G.point({ jab: true }) from the side"): from 52 degrees off his front, square to the pointer's line (at -52 Haldor stood before Galen's face; here his shoulder is in the near third), so the arm, the pointer and the two banners' tops cross the picture, his face beside them
  gb: few(framedAt(E.TAP1, galen, { size: .95, height: 'chest', side: 52, fov: 38, tilt: 0, also: [TIP1, TIP2], margin: .06 }, b => pushIn(b, { from: SH.gb, rate: .012 })), () => [headOf(galen), TIP1, TIP2], { behind: 2 }),
  // gm: the two men side by side, CAMERA S1's twoShot (cineShots shotKind) from their front-right as before, both heads sharp (fewSharp: twoSharp's way)
  gm: s1(galen, haldor, SH.gm + .5, 'frontRight', SH.gm, { size: shotKind('twoShot').size, height: shotKind('twoShot').height }),
  hf: s1(haldor, galen, SH.hf + .3, 'frontRight', SH.hf, { size: 1.9 }),   // (a cut in from gm's two-shot, not the same frame again)
  fYan: YF.cam, fChief: CF.cam,
};
CAMS.hs2 = s1(msg, haldor, DOWN, -80, SH.hs2, { size: 1.0, facing: SOUTH, rack: .05 });   // (B-46: he goes forward onto his face after Haldor has the scroll, from the east as fl: the old hs lens had Haldor between it and him)
CAMS.gb2 = CAMS.gb;   // (B-34: gb goes on after the Yan flash, the same lens on its own clock)
// (B-33, the scout 2026-12-15: gb starts 1 s later and caught the courier on the floor with his head under the bottom edge at 21.10: gb framed at Galen's chest, not his waist, the two tips kept in by frameFor's also)
const NEAR = { w1: .5, dr: .4, cf: .2, cf2: .2, cf3: .2, fl: .3, hs2: .4, hs: .4, gb: .3, gm: .3, ...seen.near };
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { { const nn = NEAR[shot.name] ?? .3; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } } const o = CAMS[shot.name](t, k); return o.lens ? o : deep(o); } }));
const SUBJ = { fYan: YF.subject(), fChief: CF.subject(), gb2: [galen], w1: [haldor, galen], dr: [msg], cf: [msg], cf2: [msg], cf3: [msg], fl: [msg, haldor], hs: [haldor, msg], hs2: [haldor, msg], hr: [haldor], gs: [galen], gs2: [galen], raid: [FC.run0, FC.run1, FC.run2], ...seen.subj, gb: [galen], gm: [haldor, galen], hf: [haldor] };
const CLOSE = ['hr', 'gs', 'gs2', 'hf', 'fl', 'gm'];
const SUN = { dir: [.35, .75, .45], color: '#fff0d6', intensity: 1.0, shadow: .8, soft: .06 };
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: sh.scene === 'yan' ? YF.look({ subject: SUBJ[sh.name] }) : sh.scene === 'chief' ? CF.look({ subject: SUBJ[sh.name] }) : sh.scene === 'hall' ? { name: 'natural', subject: SUBJ[sh.name], sources: sets.hallSources } : sh.scene === 'raid' ? { name: 'natural', subject: SUBJ[sh.name] } : { name: 'natural', time: 'day', sun: SUN, subject: SUBJ[sh.name], sources: sets.lightSources, close: CLOSE.includes(sh.name), exposure: .85 } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 2525, ...MIX, ...opts });
await director.mount({ shots: litShots, light: CF.pk.light(YF.pk.light((site, t) => sets.light(site, t))), directors, soundtrack, wavBase64, reset() {} });
// the solids check's blocks pass (as clip 23's)
const PASS = new Set(['TORCH', 'WALL_TORCH', 'LANTERN', 'IRON_BARS', 'GLASS', 'SHORT_GRASS', 'TALL_GRASS'].map(k => BLOCKS[k]).filter(Boolean));
async function checkBlocks({ from = 0, to = END, step = 1 / 12, times } = {}) {
  const found = [], Bx = new T.Box3(), Mx = new T.Box3(), Sz = new T.Vector3(), shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
  let lyingNow = false;                                                                  // (the courier lying on the floor rests on its blocks: the floor's own layer is not a collision for him)
  const solid = (x, y, z) => { if (lyingNow && Math.floor(y) < F) return false; const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !PASS.has(id) && !K.isPlant(id); };
  const body = a => { Bx.makeEmpty(); a.traverse(o => { if (o.isMesh && shown(o) && !o.material?.transparent && !o.isPoints) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); Bx.union(Mx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } }); if (Bx.isEmpty()) return null; return Bx.clone().expandByVector(Bx.getSize(Sz).multiplyScalar(.12).negate()); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (let i = 0; i < ts.length; i++) { const t = ts[i]; window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    for (const a of cast) { if (!shown(a)) continue; lyingNow = a === msg && t >= E.KNEEL; const b = body(a); if (!b) continue; const lo = b.min, hi = b.max, h = hi.y - lo.y; let hit = null;
      for (const fx of [.3, .5, .7]) for (const fy of [.3, .55, .8]) for (const fz of [.3, .5, .7]) { const x = lo.x + (hi.x - lo.x) * fx, y = lo.y + h * fy, z = lo.z + (hi.z - lo.z) * fz; if (!hit && solid(x, y, z)) hit = [x, y, z].map(v => +v.toFixed(1)); }
      if (hit) found.push([a.name, 'a block', t, hit]); }
    if (i % 24 === 0) await new Promise(r => setTimeout(r, 0)); }
  const out = []; for (const [what, through, t, atp] of found) { const last = !times && out.findLast(o => o.what === what); if (last && t - last.to <= step * 1.5) last.to = t; else out.push({ what, through: `${through} at ${atp}`, from: t, to: t }); }
  return out.sort((x, y) => x.from - y.from);
}
Object.assign(window.pilot, { checkSolids: checkBlocks, solidsAllow: [], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { stage, sets, haldor, galen, msg, helmet, bodies, pH, pG, mP, mTap, hand: handOf, SCR: () => SCR, poseAt: t => directors.war(t) } });
