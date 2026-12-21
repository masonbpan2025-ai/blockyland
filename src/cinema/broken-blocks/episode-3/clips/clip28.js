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
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as E3 from '../cast.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { flashPockets } from '../pockets.js';
import { placeAt3 } from '../sets.js';
import { makeSets } from './clip27/sets.js';
import { PROP as SICK_LIE, propped } from './clip26/sickroom.js';
const GAL_Y = SICK_LIE.y - .435;   // propped() seats the hips .56 above the figure's origin: the origin sits .435 under the mattress top so his hips lie on it
import { gateLens, gateRoutes } from './clip28/gateOut.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip28/timeline.js';
import { MIX, makeSound } from './clip28/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 28 (row 24 of PLAN.md, V.2b: Galen's deathbed, the third warning and the vow), the speed process, 2026-12-17. Galen's sickroom (clip26/sickroom.js, clip 27's staging: clip27/sets.js) straight on from clip 27: Haldor kneels, his hand on Galen's shoulder (ARM G17);
// FACIAL_ACTING S9/S3 (S3c the firm reply); `ep3-who3` + a FLASH (CAMERA S12, 9 frames) of Kaelen mounting to ride away while his parents wave, unanswered (HORSE S1 `getOn`, ARM G2 the big wave; Stonehill's meadow, pockets); `ep3-warn-ka` (coughing softly,
// shaking his head) + a FLASH of the three walked out of Goldport's front gate (clip28/gateOut.js, which clip 29 imports); `ep3-promise`; Galen's last smile pushed in on (CAMERA S14 `last`), his eyes close; the emerald falls (`dropPath`, CAMERA S22 slow, the click and
// the hush); Haldor bows his head over the bed, his hands together (ARM G19). A draft: lenses and timings are the first.
const sets = await makeSets();
const { stage, scene, F, ST } = sets;
const { PI, sin, hypot, min, max, exp } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const G0 = 4;
const SP_ = (x, y, z) => V(...ST(x, y, z));                              // a mark in the sickroom (its own coordinates: x east, z south, a figure stands at y 4)
const LORD_POS = SP_(11.8, G0 + 1.8, -.1), GAL_POS = SP_(12.0, G0 + 1.75, .2);                      // the lenses stand in front of the faces (FACIAL S9: both faces to the lens): due west of the bed's head
const HP = (x, y, z) => V(...sets.at(x, y, z));                          // a mark in the hall's frame (Goldport)
const SH = (x, y, z) => V(...placeAt3('stonehill', [x, y, z]));          // a mark at Stonehill (its own coordinates)
const WEST = PI / 2, EAST = -PI / 2, NORTH = 0, SOUTH = PI;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };

// ================================================================== the cast
const mk = (id, name) => K.makeFigure(id, { name });
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const all = ps => Promise.all(ps);
const [haldor, galen, yorick, slythe, kaelen, elder, g0, g1] = await all([mk('haldor', 'haldor'), mk('galenOld', 'galen'), mk('yorick', 'yorick'), mk('slythe', 'slythe'), mk('kaelen', 'kaelen'), mk('westmarchElder', 'elder'), mk('qiSwordsman0', 'g0'), mk('qiSwordsman0', 'g1')]);
const mum = await copy('westmarchVillager0', () => E3.westmarchVillager(0), 'mum');
for (const f of [haldor, yorick, slythe, kaelen, elder, g0, g1, mum]) for (const k of ['sword', 'weapon', 'bow', 'shield', 'axe', 'spear', 'arrow', 'quiver', 'stick', 'key']) if (f.props?.[k]) f.props[k].visible = false;
const cast = [haldor, galen, yorick, slythe, kaelen, elder, mum, g0, g1];
const actors = Object.fromEntries(cast.map(f => [f.name, f]));
const story = { id: 'broken-blocks-3-clip28', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Vow', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.lord3 + 1.0, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const lvl = p => ({ ...p, headRoll: 0, tilt: 0, headYaw: 0 });
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base: lvl(base), energy, kinds: ['adjust', 'glance'] }); return t => i(t); };
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const idle = Object.fromEntries(cast.map((f, i) => [f.name, live(280 + i)]));
const CARRY = [.02, -.5, .5];
const PF = Object.fromEntries(cast.map(f => [f.name, G.perform(f)]));
let tNow = 0;

// ================================================================== the sickroom: Galen propped on his pillows (head east), Haldor kneeling at the bed's north side, his hand on Galen's shoulder (ARM G17) until the end, then ARM G19
const [galX, , galZ] = ST(SICK_LIE.x, 0, SICK_LIE.z);
const KNEEL = A.posesFor(haldor).kneelBeside;
const HK = ST(16.15, 0, -.8), HKW = { x: HK[0], z: HK[2], yaw: SOUTH };
const HOLDF = Math.round((E.OFF - E.HAND) * FPS) - 17;
const handM = PF.haldor.add(E.HAND, G.handOn(haldor, { side: 'R', of: galen, spot: 'shoulder', spotSide: 'R', hold: HOLDF, pats: 0, lean: .08 }));
const prayM = PF.haldor.add(E.PRAY, G.pray(haldor, { hold: Math.ceil((END - E.PRAY) * FPS) + 60, bow: .3 }));
// the emerald (Galen's old counting stone) in his left fist until it slips (BODY `dropPath`): the game's emerald item, held as the trial key was (clip 12)
const EM = { length: .17, depth: .025, metalness: .1, roughness: .45, hand: 'L' };
const emerald = await createMinecraftSword(galen.handL, 'emerald', EM), twinHand = new T.Group(); scene.add(twinHand);
const twin = await createMinecraftSword(twinHand, 'emerald', EM); twin.visible = false; emerald.visible = false;
G.hold(PF.galen, 0, 'L', { arm: CARRY });
let dropFn = null;
const FLOOR_Y = ST(0, G0, 0)[1];
function sickBodies(t) {
  galen.visible = true;
  const env = sm(E.WARN + 1.0, E.WARN + 1.4, t) * (1 - sm(E.WARN + 3.0, E.WARN + 3.5, t)), cough = exp(-(((t - (E.WARN + 4.45)) / .13) ** 2)), slump = sm(E.CLOSE, E.CLOSE + 1.6, t);
  const gq = { ...REST, ...propped(galen), y: GAL_Y }; gq.headYaw = .3 * sin((t - E.WARN) * 6.4) * env; gq.spine = (gq.spine ?? 0) + .07 * cough; gq.headPitch = (gq.headPitch ?? 0) + .1 * cough + .1 * slump;
  const gp = PF.galen.pose(t, { x: galX, z: galZ, yaw: SICK_LIE.yaw, y: GAL_Y }, gq);
  act(galen, { x: galX, z: galZ, yaw: SICK_LIE.yaw, y: GAL_Y }, t, gp);
  galen.updateMatrixWorld(true);
  const base0 = A.blendPose(REST, KNEEL, .95, haldor), base = { ...base0, headPitch: -.12 };      // (he is on his knee from the start; his head up to Galen's face)
  const q = PF.haldor.pose(t, { ...HKW, y: G0 }, { ...base, lean: (base.lean ?? 0) + .012 * sin(t * 1.9), y: G0 });
  haldor.visible = true; act(haldor, { ...HKW, y: G0 }, t, q);
  // the emerald: in his fist, then falling to the floor from the frame it slips
  if (t < E.DROP) { if (emerald.parent !== galen.handL) galen.handL.add(emerald); emerald.visible = true; twin.visible = false; return; }
  if (!dropFn) {
    const keep = t; tNow = E.DROP; const g1_ = PF.galen.pose(E.DROP, { x: galX, z: galZ, yaw: SICK_LIE.yaw, y: GAL_Y }, gq); act(galen, { x: galX, z: galZ, yaw: SICK_LIE.yaw, y: GAL_Y }, E.DROP, g1_); galen.updateMatrixWorld(true); emerald.updateMatrixWorld(true);
    const pos = emerald.getWorldPosition(V(0, 0, 0)), quat = emerald.getWorldQuaternion(new T.Quaternion());
    dropFn = A.dropPath({ from: { pos, quat }, at: E.DROP, ground: FLOOR_Y, dir: [0, 1], frames: 24, far: .28 }); tNow = keep;
    act(galen, { x: galX, z: galZ, yaw: SICK_LIE.yaw, y: GAL_Y }, t, gp); galen.updateMatrixWorld(true);
  }
  emerald.visible = false; const d = dropFn(t); if (d) { twin.visible = true; twinHand.position.copy(d.pos); twinHand.quaternion.copy(d.quat); }
}

// ================================================================== FLASH K: Kaelen mounts to ride away from his old parents at their gate (Stonehill's meadow: HORSE S1 getOn; ARM G2, the big wave, unanswered)
const GY = G0;                                                                                         // the meadow's ground at the road's east end (hillH is 0 there)
const horse = R.createRideHorse({ name: 'horseK', coat: 'chestnut', marking: 1, size: 1.2 }); horse.visible = false; scene.add(horse);
const HX = 50.0, HZ = -.8, HW = SH(HX, 0, HZ);
const standPath = R.ridePath([[0, HW.x, HW.z, { stop: true }], [END + 10, HW.x, HW.z, { stop: true }]], { horse, groundAt: () => GY, yaw0: EAST });
const AT_ON = E.FLASHK - 30 / FPS;                                                                      // the flash holds frames 30-39 of the mount: the spring off the far leg and the press up over the saddle
const ON = R.getOn(horse, kaelen, standPath, { at: AT_ON, groundAt: () => GY, step: 0 });
const poser = fig => q => { const { x, z, yaw, y, phase, stride, run, back, ...rest } = q; act(fig, { x, z, yaw, y: y ?? GY, phase: phase ?? 0, stride: stride ?? 0, run, back }, tNow, rest); };
const PAR = [[elder, 46.9, -3.6, EAST], [mum, 47.8, -2.7, EAST]];
const KTO = () => V(ON.spot[0], GY + 1.7, ON.spot[1]);
const waveM = PAR.map(([f], i) => PF[f.name].add(E.FLASHK - .55 - i * .1, G.wave(f, { side: 'R', to: KTO, swings: 3, high: 1, size: 1.1 })));
const gatePosts = new T.Group(); gatePosts.name = 'parents gate'; scene.add(gatePosts); gatePosts.visible = false;
{ const oak = blockMaterial(await blockTex('oak_planks.png')), log = blockMaterial(await blockTex('oak_log.png'));
  for (const z of [-6.6, -2.4]) texBox(gatePosts, [.3, 1.5, .3], SH(45.4, GY + .75, z).toArray(), log);                                   // the two posts of the yard's gate
  for (const [y, z0, z1] of [[1.05, -6.6, -5.0], [.55, -6.6, -5.0], [1.05, -2.4, -4.0], [.55, -2.4, -4.0]]) texBox(gatePosts, [.12, .12, Math.abs(z1 - z0)], SH(45.4, GY + y, (z0 + z1) / 2).toArray(), oak);   // the rails, the gate between them standing open
}
function kaelenMount(t) {
  horse.visible = true; gatePosts.visible = true;
  const o = t >= AT_ON && t < ON.seated + .02 ? ON(t) : null;
  if (o) { horse.pose(ON.horse(standPath.at(t), t)); poser(kaelen)(o); ON.finish(o); kaelen.visible = true; }
  else { horse.pose(standPath.at(t)); act(kaelen, { x: ON.spot[0], z: ON.spot[1], yaw: ON.yaw, y: GY }, t, { ...idle.kaelen(t), y: GY }); kaelen.visible = true; }
  for (const [f, x, z, yaw] of PAR) { const p = SH(x, 0, z), w = { x: p.x, z: p.z, yaw, y: GY }; act(f, w, t, PF[f.name].pose(t, w, { ...idle[f.name](t), y: GY })); f.visible = true; }
}

// ================================================================== FLASH G: the three walked out of Goldport's front gate by the guards (clip28/gateOut.js: the lens, the lanes, the walk; clip 29 walks them back in)
const walkers = { yorick, slythe, kaelen, g0, g1 };
const legsG = Object.fromEntries(Object.entries(walkers).map(([n, f]) => [n, f]));
const ROUTES = gateRoutes({ at: (x, y, z) => sets.at(x, y, z), legs: legsG, tMid: E.FLASHG, dir: 'out' });
function figAt(fig, rt, Pf, t, y) {
  const g = rt(t), moving = (g.stride ?? 0) > .01; fig.visible = true;
  if (moving) { const q = A.runStyle(g, {}), q2 = Pf ? Pf.pose(t, { x: g.x, z: g.z, yaw: g.yaw, y }, { ...q, y }) : q; act(fig, { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase ?? 0, stride: g.stride ?? 0, run: g.run, y }, t, { ...q2, y }); }
  else { const r = A.resolve(fig, { x: g.x, z: g.z, yaw: g.yaw, y }, REST), q = Pf ? Pf.pose(t, r, r.q) : r.q; act(fig, { x: r.x, z: r.z, yaw: r.yaw, y }, t, { ...q, y }); }
}
function gateWalk(t) { for (const [n, f] of Object.entries(walkers)) figAt(f, ROUTES[n], PF[n], t, GY); }

// ================================================================== bodies
const SICK = new Set(['wide', 'lord1', 'lord2', 'galen1', 'galen2', 'galen3', 'galen4', 'lord3', 'lord4', 'smile', 'emerald', 'pray', 'end']);
function bodiesAt(t) {
  tNow = t;
  const nm = shotAt(t).name;
  for (const f of cast) f.visible = false;
  sets.rain.visible = false; horse.visible = false; gatePosts.visible = false; emerald.visible = false; twin.visible = false;
  if (SICK.has(nm)) { sets.rainAt(8.6, G0 - .5, 6.5, 4.8, 3.2, 7); sets.rain.position.set(...ST(0, 0, 0)); sets.rainUpdate(t); sets.rain.visible = true; sickBodies(t); return; }
  if (nm === 'flashK') { kaelenMount(t); return; }
  if (nm === 'flashG') { gateWalk(t); return; }
}

// ================================================================== faces (FACIAL_ACTING S9, S3 (S3c: the firm reply): the old regent and the lord)
let curT = 0;                                                                                  // the film time of the frame being faced: Haldor's eyes go to the lens on his own shots, as the test's speaker looks across it
const toH = () => headOf(haldor), toG = () => /^lord/.test(shotAt(curT).name) ? LORD_POS : headOf(galen);
const faceAhead = () => V(...sets.at(-200, 5.5, 32));
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'grief', galen: 'calm', yorick: 'grief', slythe: 'calm', kaelen: 'resolve', elder: 'grief', mum: 'grief', g0: 'calm', g1: 'calm' },
  beats: [
    { who: 'haldor', t: 0, emotion: 'grief', amount: .8, look: toG, snap: true }, { who: 'galen', t: 0, emotion: 'calm', amount: .45, look: toH, snap: true },
    { who: 'haldor', t: S.lord1, emotion: 'fear', amount: .55, look: toG }, { who: 'haldor', t: S.lord2, emotion: 'grief', amount: .95, look: toG },
    { who: 'galen', t: S.lord2 + 1.5, emotion: 'pain', amount: .5, look: toH },
    { who: 'galen', t: S.galen1 - .3, emotion: 'resolve', amount: .7, look: toH }, { who: 'galen', t: S.galen2, emotion: 'pain', amount: .6, look: toH }, { who: 'galen', t: S.galen3, emotion: 'resolve', amount: .9, look: toH },
    { who: 'haldor', t: S.galen3, emotion: 'doubt', amount: .6, look: toG }, { who: 'haldor', t: S.galen4, emotion: 'grief', amount: .95, look: toG },
    { who: 'haldor', t: S.lord3 - .2, emotion: 'resolve', amount: .85, look: toG }, { who: 'galen', t: S.lord3, emotion: 'calm', amount: .55, look: toH },
    { who: 'haldor', t: S.lord4, emotion: 'grief', amount: 1, look: toG },
    { who: 'galen', t: E.SMILE, emotion: 'smile', amount: .38, look: toH }, { who: 'galen', t: E.CLOSE, emotion: 'asleep', amount: 1 },
    { who: 'haldor', t: S.smile, emotion: 'grief', amount: 1, look: toG }, { who: 'haldor', t: E.CLOSE + .5, emotion: 'grief', amount: 1 },
    { who: 'kaelen', t: S.flashK, emotion: 'resolve', amount: .7, look: faceAhead, snap: true }, { who: 'elder', t: S.flashK, emotion: 'grief', amount: .8, snap: true }, { who: 'mum', t: S.flashK, emotion: 'grief', amount: .9, snap: true },
    { who: 'yorick', t: S.flashG, emotion: 'grief', amount: .6, snap: true }, { who: 'slythe', t: S.flashG, emotion: 'calm', amount: .5, snap: true }, { who: 'kaelen', t: S.flashG, emotion: 'grief', amount: .7, snap: true },
    { who: 'g0', t: S.flashG, emotion: 'calm', amount: .4, snap: true }, { who: 'g1', t: S.flashG, emotion: 'calm', amount: .4, snap: true },
  ],
  lines: LINES.map(l => ({ ...l, to: l.who === 'galenSick' ? 'haldor' : 'galen', emotion: l.emotion ?? (l.who === 'galenSick' || l.id === 'ep3-promise' ? 'resolve' : 'grief'), amount: l.who === 'galenSick' ? .8 : l.id === 'ep3-promise' ? 1 : .9, after: l.after ?? (l.who === 'galenSick' ? 'calm' : 'grief') })) });
const FACES = Object.fromEntries(SHOTS.map(s => [s.name, SICK.has(s.name) ? ['haldor', 'galen'] : s.name === 'flashK' ? ['kaelen', 'elder', 'mum'] : ['yorick', 'slythe', 'kaelen', 'g0', 'g1']]));
function applyFaces(t, names) { curT = t; const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: SICK.has(shotAt(t).name) ? .7 : .22 }); }
const turnFaces = t => { const nm = shotAt(t).name; if (/^lord/.test(nm)) { turnHead(haldor, LORD_POS, .9); turnHead(galen, LORD_POS, .55); } else if (/^(galen|smile)/.test(nm)) { turnHead(galen, GAL_POS, .9); turnHead(haldor, GAL_POS, .55); } };
const directors = { sickroom: t => { FP.sync(t); bodiesAt(t); applyFaces(t, FACES[shotAt(t).name] ?? []); turnFaces(t); if (!FP.pk.pocketAt(t)) sets.light('e3Rain'); } };

// ================================================================== the lenses (the sickroom's own coordinates; the flashes' own places)
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const flS = keys => Camera.flight(keys.map(k => ({ t: k[0], pos: SP_(...k[1]).toArray(), look: SP_(...k[2]).toArray(), fov: k[3], roll: k[4] ?? 0 })));
const GL = gateLens('out'), GP = a => V(...sets.at(a[0], a[1], a[2]));
const LORD = (from) => fixed(LORD_POS, SP_(16.2, G0 + 1.85, -.1), 24, .006, from);
const GALEN = (from, fov = 24) => fixed(GAL_POS, SP_(16.3, G0 + 1.65, .5), fov, .006, from);
const CAMS = {
  wide: flS([[S.wide, [6.2, G0 + 1.8, -5.6], [15.4, G0 + 1.1, -.1], 34], [S.wide + 1.5, [6.8, G0 + 1.75, -5.0], [15.5, G0 + 1.05, -.1], 33]]),                      // from the door corner, as clip 27's wide
  lord1: LORD(S.lord1), lord2: LORD(S.lord2), lord3: LORD(S.lord3), lord4: fixed(LORD_POS, SP_(16.2, G0 + 1.85, -.1), 23, .008, S.lord4),             // FACIAL S3c (lord3: the firm reply, he is sure)
  flashK: fixed(SH(53.4, GY + 1.7, -7.4), SH(48.8, GY + 1.4, -2.5), 33, .004, S.flashK),                                                                           // from the far side of the road: Kaelen's back turned at the stirrup, his parents' faces and their wave beyond him
  galen1: GALEN(S.galen1), galen2: GALEN(S.galen2), galen3: GALEN(S.galen3, 26), galen4: GALEN(S.galen4, 22),
  flashG: fixed(GP(GL.pos), GP(GL.look), GL.fov, .004, S.flashG),                                                                                                  // outside the gate on the road, looking back through it as they come out
  smile: fixed(GAL_POS, SP_(16.3, G0 + 1.7, .5), 22, .02, S.smile),                                                                               // CAMERA S14 `last`: pushed in on the face
  emerald: flS([[S.emerald, [13.4, G0 + 1.15, 2.7], [16.1, G0 + 1.1, .9], 32, 0], [E.DROP, [13.7, G0 + .95, 2.5], [16.05, G0 + 1.0, 1.0], 28, 0], [E.DROP + .4, [13.9, G0 + .6, 2.3], [16.0, G0 + .6, 1.1], 26, -4], [E.LAND, [14.1, G0 + .32, 2.1], [16.0, G0 + .1, 1.25], 24, -6], [E.LAND + 1.6, [14.6, G0 + .26, 1.9], [16.0, G0 + .08, 1.25], 20, -6], [S.emerald + 5.0, [14.8, G0 + .25, 1.85], [16.0, G0 + .08, 1.25], 18, -6]]),   // CAMERA S22: the lens travels down WITH the stone in slow motion (24 frames), low and tilted, then a slow push-in on it where it lands
  pray: fixed(SP_(12.6, G0 + 1.7, 3.3), SP_(16.0, G0 + 1.15, -.75), 30, .004, S.pray),
  end: flS([[S.end, [8.6, G0 + 1.9, -3.6], [15.8, G0 + .95, -.1], 42], [S.end + 7.5, [10.6, G0 + 1.7, -2.3], [15.9, G0 + .95, -.1], 38]]),
};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const nn = .3; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));
const SUBJ = { wide: [haldor, galen], lord1: [haldor], lord2: [haldor], flashK: [kaelen, elder], galen1: [galen], galen2: [galen], flashG: [yorick, slythe, kaelen], galen3: [galen], galen4: [galen], lord3: [haldor], lord4: [haldor], smile: [galen], emerald: [galen], pray: [haldor], end: [haldor, galen] };
const CLOSE = ['lord1', 'lord2', 'galen1', 'galen2', 'galen3', 'galen4', 'lord3', 'lord4', 'smile', 'emerald', 'pray', 'flashK', 'flashG'];
const BYSHOT = { flashK: 'parentsGate', flashG: 'goldportGate' };
const FP = flashPockets({ stage, shots: SHOTS, byShot: BYSHOT });
FP.hold('parentsGate', horse, gatePosts);
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: BYSHOT[sh.name] ? { ...FP.look(sh.name), subject: SUBJ[sh.name], close: CLOSE.includes(sh.name) }
  : { name: 'natural', time: 'day', subject: SUBJ[sh.name], sources: sets.sickSources, close: CLOSE.includes(sh.name), exposure: 1.45 } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 2828, ...MIX, ...opts });
console.log('clip28 windows', JSON.stringify(FP.windowCheck([...SHOTS.map(x => x.at), SHOTS.end])), JSON.stringify({ handOn: handM.on, off: handM.off, pray: prayM.met, onSeated: ON.seated, onAt: AT_ON, wave: waveM[0].end }));
await director.mount({ shots: litShots, light: FP.light((site, t) => sets.light('e3Rain'), sets.forgetLight), directors, soundtrack, wavBase64 });
Object.assign(window.pilot, { solidsAllow: [{ a: 'horseK', b: 'kaelen', from: E.FLASHK - .1, to: E.FLASHK + .5, why: 'mounting: his boot is at the stirrup, by the near hind leg (clip 8 declares the same)' }], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, haldor, galen, kaelen, yorick, slythe, elder, mum, g0, g1, horse, bodiesAt, headOf, handM, prayM, ON, FP, emerald, twin } });
