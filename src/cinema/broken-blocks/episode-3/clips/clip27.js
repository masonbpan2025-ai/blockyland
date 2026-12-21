import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { turnHead } from './clip28/faceTurn.js';
import { createLookRig } from '../../../cineLook.js';
import { texBox, blockMaterial, blockTex } from '../../../claudeStage.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as E3 from '../cast.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { flashPockets, raiseHouses } from '../pockets.js';
import { placeAt3 } from '../sets.js';
import { makeSets } from './clip27/sets.js';
import { PROP as SICK_LIE, propped } from './clip26/sickroom.js';
const GAL_Y = SICK_LIE.y - .435;   // propped() seats the hips .56 above the figure's origin: the origin sits .435 under the mattress top so his hips lie on it
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip27/timeline.js';
import { MIX, makeSound } from './clip27/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 27 (row 23 of PLAN.md, V.2a: Galen's deathbed), the speed process, 2026-12-15. Galen's sickroom (clip26/sickroom.js, imported unchanged) in the rain at dusk: Haldor kneels (POSES.kneelBeside), his hand on Galen's shoulder (ARM G17: `handOn`),
// FACIAL_ACTING S9 (the old regent and the lord) and S3 (the exchange); four lines, each with a 9-frame FLASH (CAMERA S12): Yorick lifting a block off his own roof (ARM G6 `pickUp`, I-5 run backwards; Stonehill's hill and house, pockets.js), the family under the open rafters in
// the rain (ARM G16 `cower`), Slythe at the palace door by day then by night (BODY S1's idle), the brick set into the doorway (clip 1's own calls: its corridor, its bricks, `putDown` on one knee). A draft: lenses and timings are the first.
const sets = await makeSets();
const { stage, scene, F, ST } = sets;
const { PI, sin, hypot, min, max } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const G0 = 4;
const SP_ = (x, y, z) => V(...ST(x, y, z));                              // a mark in the sickroom (its own coordinates: x east, z south, a figure stands at y 4)
const LORD_POS = SP_(11.8, G0 + 1.8, -.1), GAL_POS = SP_(12.0, G0 + 1.75, .2);                      // the lenses stand in front of the faces (FACIAL S9: both faces to the lens): due west of the bed's head
const HP = (x, y, z) => V(...sets.at(x, y, z));                          // a mark in the hall
const SH = (x, y, z) => V(...placeAt3('stonehill', [x, y, z]));          // a mark at Stonehill (its own coordinates)
const WEST = PI / 2, EAST = -PI / 2, NORTH = 0, SOUTH = PI;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };

// ================================================================== the cast
const mk = (id, name) => K.makeFigure(id, { name });
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const all = ps => Promise.all(ps);
const [haldor, galen, yorick, slythe] = await all([mk('haldor', 'haldor'), mk('galenOld', 'galen'), mk('yorick', 'yorick'), mk('slythe', 'slythe')]);
const [vill, kid] = await all([all([0, 1].map(i => copy('westmarchVillager0', () => E3.westmarchVillager(i), 'v' + i))), copy('westmarchChild0', () => E3.westmarchChild(0), 'k0')]);
for (const f of [haldor, yorick, slythe]) for (const k of ['sword', 'weapon', 'bow', 'shield', 'axe', 'spear', 'arrow', 'quiver', 'stick', 'key']) if (f.props?.[k]) f.props[k].visible = false;
const cast = [haldor, galen, yorick, slythe, ...vill, kid];
const actors = Object.fromEntries(cast.map(f => [f.name, f]));
const story = { id: 'broken-blocks-3-clip27', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Three Warnings', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.lord2 + 1.0, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const lvl = p => ({ ...p, headRoll: 0, tilt: 0, headYaw: 0 });
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base: lvl(base), energy, kinds: ['adjust', 'glance'] }); return t => i(t); };
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const idle = Object.fromEntries(cast.map((f, i) => [f.name, live(270 + i)]));
const CARRY = [.02, -.5, .5];
const PF = Object.fromEntries(cast.map(f => [f.name, G.perform(f)]));
let tNow = 0;

// ================================================================== the sickroom: Galen on his bed (head east), Haldor kneeling at its north side, his hand on Galen's shoulder (ARM G17-G18: handOn, held to the end)
const [galX, , galZ] = ST(SICK_LIE.x, 0, SICK_LIE.z);
const KNEEL = A.posesFor(haldor).kneelBeside;
const HK = ST(16.15, 0, -.8), HKW = { x: HK[0], z: HK[2], yaw: SOUTH };
const HOLD = Math.round((END - E.HAND - 1.4) * FPS);
const handM = PF.haldor.add(E.HAND, G.handOn(haldor, { side: 'R', of: galen, spot: 'shoulder', spotSide: 'R', hold: HOLD, pats: 0, lean: .08 }));
function sickBodies(t) {
  galen.visible = true;
  act(galen, { x: galX, z: galZ, yaw: SICK_LIE.yaw, y: GAL_Y }, t, { ...REST, ...propped(galen), y: GAL_Y });
  galen.updateMatrixWorld(true);
  const k = sm(E.KNEEL, E.KNEEL + 1.6, t), sway = .012 * sin(t * 1.9) * k;
  const base0 = k > .002 ? A.blendPose(REST, KNEEL, k * .95, haldor) : REST, base = k > .002 ? { ...base0, headPitch: (base0.headPitch ?? 0) * (1 - k) - .12 * k } : base0;   // (his head up to Galen's face, not down on the shoulder: FACIAL S9 needs both faces)
  const q = PF.haldor.pose(t, { ...HKW, y: G0 }, { ...base, lean: (base.lean ?? 0) + sway, y: G0 });
  haldor.visible = true; act(haldor, { ...HKW, y: G0 }, t, q);
}

// ================================================================== the flashes
// ---- Y: Yorick on the roof of his own house at Stonehill (clip 12's house, pockets.js), lifting a spruce block out of it (ARM G6 pickUp; I-5 run backwards); the roof is hand-made boxes so one block can come out (INVENTIONS I-5)
const houses = await raiseHouses(scene);
const TOPY = 10, Y0 = TOPY + 1;                                                                        // the plots' top (clip11/sets.js: G0 - 1 + TOP) and the walls' first course
const X0 = -13, Z0 = -11;                                                                              // the first plot's walls: x -13..-9, z -11..-7 (cells)
const roof = new T.Group(); roof.name = 'roof'; scene.add(roof); roof.visible = false;
const oakM = blockMaterial(await blockTex('oak_planks.png')), spruceM = blockMaterial(await blockTex('spruce_planks.png')), logM = blockMaterial(await blockTex('oak_log.png'));
const spruceCells = [];
for (let i = 0; i < 5; i++) for (let k = 0; k < 5; k++) texBox(roof, [1, 1, 1], SH(X0 + i + .5, Y0 + 3.5, Z0 + k + .5).toArray(), oakM);
for (let i = 1; i < 4; i++) for (let k = 1; k < 4; k++) { const m = texBox(roof, [1, 1, 1], SH(X0 + i + .5, Y0 + 4.5, Z0 + k + .5).toArray(), spruceM); spruceCells.push({ i, k, m }); }
const rafters = new T.Group(); rafters.name = 'rafters'; scene.add(rafters); rafters.visible = false;
for (const i of [0, 2, 4]) texBox(rafters, [.3, .3, 5.4], SH(X0 + i + .5, Y0 + 3.4, Z0 + 2.5).toArray(), logM);
const gap = spruceCells.find(c => c.i === 2 && c.k === 3);                                             // the block he lifts: the middle of the south edge of the upper course
const GAPP = SH(X0 + 2.5, Y0 + 4.5, Z0 + 3.5);
const YW = (() => { const p = SH(X0 + 2.5, 0, Z0 + 4.5); return { x: p.x, z: p.z, yaw: NORTH, y: Y0 + 4 }; })();
const pickM = PF.yorick.add(E.FLASHY - .1, G.pickUp(yorick, { side: 'R', at: GAPP.clone().add(V(0, .05, 0)), lean: .12, carry: CARRY, tempo: 2.2 }));
function yorickRoof(t) {
  roof.visible = true; houses[0].set(1, 0); houses[0].group.visible = true;
  gap.m.visible = t < pickM.grab;
  const q = PF.yorick.pose(t, YW, { ...idle.yorick(t), y: YW.y }); act(yorick, YW, t, q); yorick.visible = true; yorick.updateMatrixWorld(true);
  held.visible = !gap.m.visible; if (held.visible) { yorick.handR.getWorldPosition(held.position); held.position.y += .1; }
}
const held = new T.Mesh(new T.BoxGeometry(1, 1, 1), spruceM); held.scale.setScalar(.9); held.visible = false; scene.add(held);
// ---- F: the family under the open rafters in the rain (ARM G16 cower; the rain falls into the roofless house)
const FAMILY = [[vill[0], X0 + 1.7, Z0 + 1.7, SOUTH], [vill[1], X0 + 3.2, Z0 + 1.6, SOUTH], [kid, X0 + 2.4, Z0 + 2.6, SOUTH]];
const cowerM = FAMILY.map(([f], i) => PF[f.name].add(E.FLASHF - .3 - i * .04, G.cower(f, { hold: 40, peek: 0, tremble: 1.4 })));
function familyRoof(t) {
  houses[0].set(1, 0); houses[0].group.visible = true; rafters.visible = true;
  for (const [f, x, z, yaw] of FAMILY) { const p = SH(x, 0, z), w = { x: p.x, z: p.z, yaw, y: Y0 }; const crouch = f === kid ? {} : { crouch: .1 };
    act(f, w, t, PF[f.name].pose(t, w, { ...idle[f.name](t), ...crouch, y: Y0 })); f.visible = true; }
}
// ---- S: Slythe at the palace door (the hall's main door, the west wall) by day, then by night (BODY S1: his living idle)
const SLW = (() => { const [x, , z] = sets.at(-16.4, 0, 28.3); return { x, z, yaw: EAST, y: F }; })();
function slytheDoor(t) { act(slythe, SLW, t, { ...idle.slythe(t), y: F }); slythe.visible = true; }
// ---- B: the brick set into the doorway (clip 1's own calls: its corridor, its stone bricks, the bricks `putDown` with both arms on one knee)
const CB = (x, z) => V(...sets.CORR(x, 0, z)), CP = (x, y, z) => V(...sets.CORR(x, y, z));
const BRICK = .5, brickM = blockMaterial(await blockTex('stone_bricks.png'));
const ROW = [[-4.75, -1.0], [-4.75, -1.5], [-4.75, -2.0]];
const bricks = new T.Group(); scene.add(bricks); bricks.visible = false;
const setBricks = ROW.slice(2).map(([x, z]) => texBox(bricks, [BRICK, BRICK, BRICK], sets.CORR(x, G0 + BRICK / 2, z), brickM));
const carried = texBox(bricks, [BRICK, BRICK, BRICK], sets.CORR(-4, G0 + 1, -1), brickM);
const SLB = (() => { const [x, , z] = sets.CORR(-3.95, 0, -1.0); return { x, z, yaw: WEST, y: G0 }; })();
const KN = A.posesFor(slythe).kneelBeside, ry = G0 + BRICK / 2, spotC = CB(ROW[0][0], ROW[0][1]).setY(ry);
const spotR = V(spotC.x + .03, ry + .12, spotC.z - .36), spotL = V(spotC.x + .03, ry + .12, spotC.z + .36);
G.hold(PF.slythe, 0, 'R', { arm: CARRY }); G.hold(PF.slythe, 0, 'L', { arm: CARRY });
const T0 = E.FLASHB - .4;
const putR = PF.slythe.add(T0, G.putDown(slythe, { side: 'R', at: spotR, from: { arm: CARRY }, lean: .3 })), putL = PF.slythe.add(T0, G.putDown(slythe, { side: 'L', at: spotL, from: { arm: CARRY }, lean: .3 }));
const DOWN = putR.down;
function brickFlash(t) {
  bricks.visible = true; slythe.visible = true;
  const k = sm(T0 - .3, T0 + .5, t) * (1 - sm(DOWN + .15, DOWN + .75, t));
  const base = k > .002 ? A.blendPose(REST, KN, k * .9, slythe) : idle.slythe(t);
  act(slythe, SLB, t, PF.slythe.pose(t, SLB, { ...base, y: G0 }));
  slythe.updateMatrixWorld(true);
  const mid = slythe.handR.getWorldPosition(V(0, 0, 0)).lerp(slythe.handL.getWorldPosition(V(0, 0, 0)), .5); mid.y -= .02;
  carried.position.copy(t < DOWN ? mid.lerp(spotC, sm(DOWN - .3, DOWN, t)) : spotC);
}

// ================================================================== bodies
const VIS = { flashY: ['yorick'], flashF: [], flashS1: ['slythe'], flashS2: ['slythe'], flashB: ['slythe'] };
const SICK = new Set(['wide', 'lord1', 'galenL', 'lord2', 'lord3', 'galen1', 'galen2', 'hal2', 'galen3', 'lord4', 'exch2', 'lord5', 'galen4', 'galen5', 'hal3', 'end']);
function bodiesAt(t) {
  tNow = t;
  const nm = shotAt(t).name;
  for (const f of cast) f.visible = false;
  roof.visible = false; rafters.visible = false; bricks.visible = false; held.visible = false; sets.rain.visible = false;
  if (SICK.has(nm)) { sets.rainAt(8.6, G0 - .5, 6.5, 4.8, 3.2, 7); sets.rain.position.set(...ST(0, 0, 0)); sets.rainUpdate(t); sets.rain.visible = true; sickBodies(t); return; }
  if (nm === 'flashY') { yorickRoof(t); return; }
  if (nm === 'flashF') { const o = SH(-15, Y0 - 1, -14); sets.rain.position.set(0, 0, 0); sets.rainAt(o.x, o.y, o.z, 12, 12, 10); sets.rainUpdate(t); sets.rain.visible = true; familyRoof(t); return; }
  if (nm === 'flashS1' || nm === 'flashS2') { slytheDoor(t); return; }
  if (nm === 'flashB') { brickFlash(t); return; }
}

// ================================================================== faces (FACIAL_ACTING S9, S3, S6: the old regent and the lord, the exchange)
let curT = 0;                                                                                  // the film time of the frame being faced: Haldor's eyes go to the lens on his own shots, as the test's speaker looks across it
const toH = () => headOf(haldor), toG = () => /^(lord|hal)/.test(shotAt(curT).name) ? LORD_POS : headOf(galen);
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'grief', galen: 'pain', yorick: 'resolve', slythe: 'calm', v0: 'fear', v1: 'fear', k0: 'fear' },
  beats: [
    { who: 'haldor', t: 0, emotion: 'grief', amount: .55, look: toG, snap: true }, { who: 'galen', t: 0, emotion: 'pain', amount: .45, look: toH, snap: true },
    { who: 'haldor', t: S.lord1, emotion: 'grief', amount: .8, look: toG }, { who: 'galen', t: S.galenL, emotion: 'calm', amount: .55, look: toH },
    { who: 'haldor', t: S.lord2, emotion: 'smile', amount: .35, look: toG }, { who: 'galen', t: S.lord2, emotion: 'doubt', amount: .4, look: toH },
    { who: 'haldor', t: S.lord3, emotion: 'smile', amount: .5, look: toG },
    { who: 'galen', t: S.galen1 - .3, emotion: 'resolve', amount: .75, look: toH }, { who: 'haldor', t: S.galen1 + .4, emotion: 'doubt', amount: .6, look: toG },
    { who: 'haldor', t: S.hal2, emotion: 'grief', amount: .9, look: toG }, { who: 'galen', t: S.galen3, emotion: 'resolve', amount: .85, look: toH },
    { who: 'haldor', t: S.lord4, emotion: 'doubt', amount: .6, look: toG }, { who: 'galen', t: S.lord4, emotion: 'calm', amount: .5, look: toH },
    { who: 'haldor', t: S.lord5, emotion: 'surprise', amount: .35, look: toG },
    { who: 'galen', t: S.galen4 - .3, emotion: 'resolve', amount: .95, look: toH }, { who: 'haldor', t: S.galen4 + .5, emotion: 'grief', amount: .85, look: toG },
    { who: 'haldor', t: S.hal3, emotion: 'grief', amount: 1, look: toG }, { who: 'galen', t: S.end, emotion: 'calm', amount: .6, look: toH }, { who: 'haldor', t: S.end, emotion: 'grief', amount: .95, look: toG },
    { who: 'yorick', t: S.flashY, emotion: 'resolve', amount: .7, snap: true }, { who: 'v0', t: S.flashF, emotion: 'fear', amount: .8, snap: true }, { who: 'v1', t: S.flashF, emotion: 'fear', amount: .9, snap: true }, { who: 'k0', t: S.flashF, emotion: 'fear', amount: .9, snap: true },
    { who: 'slythe', t: S.flashS1, emotion: 'calm', amount: .5, snap: true }, { who: 'slythe', t: S.flashS2, emotion: 'resolve', amount: .5, snap: true }, { who: 'slythe', t: S.flashB, emotion: 'resolve', amount: .8, snap: true },
  ],
  lines: LINES.map(l => ({ ...l, to: l.who === 'galenSick' ? 'haldor' : 'galen', emotion: l.who === 'galenSick' ? 'resolve' : 'grief', amount: l.who === 'galenSick' ? .8 : .9, after: l.who === 'galenSick' ? 'calm' : 'grief' })) });
const FACES = Object.fromEntries(SHOTS.map(s => [s.name, SICK.has(s.name) ? ['haldor', 'galen'] : s.name === 'flashY' ? ['yorick'] : s.name === 'flashF' ? ['v0', 'v1', 'k0'] : ['slythe']]));
function applyFaces(t, names) { curT = t; const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: SICK.has(shotAt(t).name) ? .7 : .22 }); }
const turnFaces = t => { const nm = shotAt(t).name; if (/^(lord|hal)/.test(nm)) { turnHead(haldor, LORD_POS, .9); turnHead(galen, LORD_POS, .55); } else if (/^(galen|smile)/.test(nm)) { turnHead(galen, GAL_POS, .9); turnHead(haldor, GAL_POS, .55); } };
const directors = { sickroom: t => { FP.sync(t); bodiesAt(t); applyFaces(t, FACES[shotAt(t).name] ?? []); turnFaces(t); if (!FP.pk.pocketAt(t)) sets.light('e3Rain'); } };

// ================================================================== the lenses (the sickroom's own coordinates; the flashes' own places)
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const flS = keys => Camera.flight(keys.map(k => ({ t: k[0], pos: SP_(...k[1]).toArray(), look: SP_(...k[2]).toArray(), fov: k[3], roll: 0 })));
const CAMS = {
  wide: flS([[S.wide, [6.2, G0 + 1.8, -5.6], [15.4, G0 + 1.1, -.1], 34], [S.wide + 4.2, [7.4, G0 + 1.7, -4.4], [15.6, G0 + 1.0, -.1], 32]]),                       // from the door corner: the window, the lantern, the bed
  lord1: fixed(LORD_POS, SP_(16.2, G0 + 1.85, -.1), 26, .006, S.lord1),                                                                         // FACIAL S9: the lord, the old man's head soft in front
  galenL: fixed(GAL_POS, SP_(16.3, G0 + 1.65, .5), 24, .006, S.galenL),
  lord2: fixed(LORD_POS, SP_(16.2, G0 + 1.85, -.1), 24, .007, S.lord2),
  flashY: fixed(SH(X0 + 6.0, Y0 + 6.4, Z0 + 3.0), SH(X0 + 2.5, Y0 + 4.6, Z0 + 4.2), 36, .004, S.flashY),                                                                  // from the yard beside the house, level with him on the roof: the reach and the lift of the block seen side-on
  lord3: fixed(LORD_POS, SP_(16.2, G0 + 1.85, -.1), 24, .008, S.lord3),
  galen1: fixed(GAL_POS, SP_(16.3, G0 + 1.65, .5), 24, .006, S.galen1),
  flashF: fixed(SH(-6.2, Y0 + 6.2, -1.6), SH(X0 + 2.5, Y0 + .9, Z0 + 2.5), 30, .004, S.flashF),                                                                    // above the open roof, looking down on the three under the rafters
  galen2: fixed(GAL_POS, SP_(16.3, G0 + 1.65, .5), 24, .007, S.galen2),
  hal2: fixed(LORD_POS, SP_(16.2, G0 + 1.85, -.1), 24, .005, S.hal2),                                                                          // FACIAL S3: he listens: doubt
  galen3: fixed(GAL_POS, SP_(16.3, G0 + 1.65, .5), 28, .007, S.galen3),
  lord4: fixed(LORD_POS, SP_(16.2, G0 + 1.85, -.1), 24, .006, S.lord4),
  exch2: fixed(SP_(11.8, G0 + 1.5, 2.8), SP_(16.2, G0 + 1.5, -.05), 34, .005, S.exch2),                                                                         // FACIAL S3e: the two of them
  flashS1: fixed(HP(-9.6, F + 1.55, 30.6), HP(-16.9, F + 1.35, 29.4), 40, .004, S.flashS1),
  flashS2: fixed(HP(-9.6, F + 1.55, 30.6), HP(-16.9, F + 1.35, 29.4), 40, .004, S.flashS2),
  lord5: fixed(LORD_POS, SP_(16.2, G0 + 1.85, -.1), 24, .008, S.lord5),
  galen4: fixed(GAL_POS, SP_(16.3, G0 + 1.65, .5), 24, .006, S.galen4),
  flashB: fixed(CP(-3.1, G0 + 1.15, -3.3), CP(-4.6, G0 + .55, -1.0), 34, .004, S.flashB),
  galen5: fixed(GAL_POS, SP_(16.3, G0 + 1.65, .5), 24, .006, S.galen5),
  hal3: fixed(LORD_POS, SP_(16.2, G0 + 1.85, -.1), 24, .006, S.hal3),
  end: flS([[S.end, [8.6, G0 + 1.9, -3.6], [15.8, G0 + .95, -.1], 42], [S.end + 4.5, [10.4, G0 + 1.7, -2.4], [15.9, G0 + .95, -.1], 38]]),
};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const nn = .3; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));
const SUBJ = { wide: [haldor, galen], lord1: [haldor], galenL: [galen], lord2: [haldor], flashY: [yorick], lord3: [haldor], galen1: [galen], flashF: [vill[0], vill[1], kid], galen2: [galen], hal2: [haldor], galen3: [galen], lord4: [haldor], exch2: [haldor, galen],
  flashS1: [slythe], flashS2: [slythe], lord5: [haldor], galen4: [galen], flashB: [slythe], galen5: [galen], hal3: [haldor], end: [haldor, galen] };
const CLOSE = ['lord1', 'galenL', 'lord2', 'lord3', 'galen1', 'galen2', 'hal2', 'galen3', 'lord4', 'exch2', 'lord5', 'galen4', 'galen5', 'hal3', 'flashY', 'flashB', 'flashS1', 'flashS2'];
const BYSHOT = { flashY: 'houses', flashF: 'houses', flashS1: 'palaceDay', flashS2: 'palaceNight', flashB: 'doorway' };
const FP = flashPockets({ stage, shots: SHOTS, byShot: BYSHOT });
FP.hold('houses', ...houses.map(h => h.group), roof, rafters, held); FP.hold('doorway', bricks);
const NIGHT_LOOK = { time: 'night', exposure: 1.3, sources: [{ kind: 'moon', dir: [-.5, .45, .3] }, { at: sets.doorLamp.position.toArray(), kind: 'lamp', color: '#ffb066', intensity: 5.5 }] };
const RAIN_LOOK = { sun: { dir: [.3, .9, .2], color: '#9fb0c8', intensity: .9, shadow: .3, soft: .2 }, exposure: 1.25 };
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: BYSHOT[sh.name] ? { ...FP.look(sh.name, sh.name === 'flashF' ? RAIN_LOOK : sh.name === 'flashS2' ? NIGHT_LOOK : {}), subject: SUBJ[sh.name], close: CLOSE.includes(sh.name) }
  : { name: 'natural', time: 'day', subject: SUBJ[sh.name], sources: sets.sickSources, close: CLOSE.includes(sh.name), exposure: 1.45 } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 2727, ...MIX, ...opts });
console.log('clip27 windows', JSON.stringify(FP.windowCheck([...SHOTS.map(x => x.at), SHOTS.end])), JSON.stringify({ handOn: handM.on, grab: pickM.grab, putDown: putR.down }));
await director.mount({ shots: litShots, light: FP.light((site, t) => sets.light('e3Rain'), sets.forgetLight), directors, soundtrack, wavBase64 });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, haldor, galen, yorick, slythe, vill, kid, bodiesAt, houses, roof, handM, pickM, putR, FP } });
