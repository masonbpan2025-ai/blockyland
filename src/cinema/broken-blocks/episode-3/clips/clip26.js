import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn, whipIn, travelCam, truck } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { standItem, CUP_PARTS } from '../../../skillTests/armActingMoves.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import * as EC from '../../episode-2/cast.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets } from './clip26/sets.js';
import { flashPockets } from '../pockets.js';
import { THRONE_X, THRONE_Z, markAt, sprawl } from './clip26/hall.js';
import { PROP as SICK_LIE, propped, ST } from './clip26/sickroom.js';
const GAL_Y = SICK_LIE.y - .435;   // propped() seats the hips .56 above the figure's origin: the origin sits .435 under the mattress top so his hips lie on it
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip26/timeline.js';
import { MIX, makeSound } from './clip26/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 26 (row 22 of PLAN.md, V.1: the soft court), the speed process, 2026-12-15. Goldport's Gilded Throne Hall by day (clip26/hall.js, which clips 29-31 import) and Galen's sickroom (clip26/sickroom.js, which clips 27-28 import), one world.
// FACIAL_ACTING S5 (a court in a line, each face its own) on CAMERA_SHOTS S2's low dolly, ARM G7 (Yorick holds the bowl out: G.give, nobody takes it), a FLASH of Jasper on his donkey with his tea chests (CAMERA S12, 9 frames, horse-riding's ridePath and createMount),
// FACE S4 `joy` on Kaelen, CAMERA S6 `whip` onto Bors at the door (whipIn + travelCam), a FLASH of Galen in his sickbed (9 frames), FACIAL_ACTING S6 on Haldor and Bors, ARM G10 (the cup set down hard: G.putDown, fast). A draft: lenses and timings are the first.
const sets = await makeSets();
const { stage, scene, at, hall, F, DAIS } = sets;
const { PI, sin, hypot, atan2, min, max } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const WEST = PI / 2, EAST = -PI / 2, NORTH = 0, SOUTH = PI;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const W = (x, z) => { const [wx, , wz] = at(x, 0, z); return { x: wx, z: wz }; };

// ================================================================== the cast
const mk = (id, name) => K.makeFigure(id, { name });
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const all = ps => Promise.all(ps);
const [haldor, yorick, slythe, kaelen, bors, galen, jasper] = await all([mk('haldor', 'haldor'), mk('yorick', 'yorick'), mk('slythe', 'slythe'), mk('kaelen', 'kaelen'), mk('bors', 'bors'), mk('galenOld', 'galen'), mk('jasper', 'jasper')]);
const nobles = await all([0, 1, 2].map(i => copy('qiNoble0', () => EC.qiNoble(i), 'n' + i)));
for (const f of [haldor, bors, yorick, kaelen, ...nobles]) for (const k of ['sword', 'weapon', 'bow', 'shield', 'axe', 'spear', 'arrow', 'quiver', 'stick']) if (f.props?.[k]) f.props[k].visible = false;
const cast = [haldor, yorick, slythe, kaelen, bors, galen, jasper, ...nobles];
const byName = Object.fromEntries(cast.map(f => [f.name, f]));
const story = { id: 'broken-blocks-3-clip26', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · A Soft Court', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.haha + 1.0, duration: END, fps: FPS, lines: LINES, labels: [{ from: S.court + .5, to: S.court + 3.4, text: 'Kaelen, a noble exile  ·  开方' }, { from: S.bowl + .2, to: S.bowl + 2.0, text: 'Yorick, the royal cook  ·  易牙' }, { from: S.bowl + 2.1, to: S.bowl + 4.0, text: 'Slythe, the attendant  ·  竖刁' }] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const lvl = p => ({ ...p, headRoll: 0, tilt: 0, headYaw: 0 });
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base: lvl(base), energy, kinds: ['adjust', 'glance'] }); return t => i(t); };
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const idle = Object.fromEntries(cast.map((f, i) => [f.name, live(260 + i)]));
const CARRY = [.02, -.5, .5];
const PF = Object.fromEntries(cast.map(f => [f.name, G.perform(f)]));
let tNow = 0;

// ================================================================== where each stands (the hall's own coordinates: x east, z south; the floor 6, the dais 8)
const SP = (x, z, yaw, y = F) => ({ x, z, yaw, y });
const SPOTS = { yorick: SP(13.1, 32.15, EAST, DAIS), slythe: SP(15.3, 34.2, WEST, DAIS), kaelen: SP(7.0, 27.4, SOUTH), n0: SP(3.0, 27.4, SOUTH), n1: SP(5.0, 27.4, SOUTH), n2: SP(1.0, 27.4, SOUTH) };
const stills = new Map();
// B-18 (sweep, 2026-12-20): when Bors bursts in at the west door the four of the court each start, turn to the door and step back (a back step: the route's `back` leg, feet planted, he faces the door while he goes away from it), each at his own moment, by his own width and turn
const COURT_REACT = { n1: { turn: 'DOOR + .35', yaw: PI / 2 - .12, step: 'DOOR + 1.0', dx: .5 }, n0: { turn: 'DOOR + .8', yaw: PI / 2 + .2, step: 'DOOR + 1.45', dx: .8 }, n2: { turn: 'DOOR + 1.3', yaw: PI / 2 - .3, step: 'DOOR + 1.9', dx: .4 }, kaelen: { turn: 'DOOR + 1.7', yaw: PI / 2 + .1, step: 'DOOR + 2.5', dx: .65 } };
const stillOf = name => { if (!stills.has(name)) { const s = SPOTS[name], w = W(s.x, s.z), r = COURT_REACT[name];
  const keys = r ? [[0, w.x, w.z, { yaw: s.yaw }], [E.DOOR + (+r.turn.slice(7)), w.x, w.z, { yaw: r.yaw }], [E.DOOR + (+r.step.slice(7)), w.x, w.z, { back: true }], [E.DOOR + (+r.step.slice(7)) + r.dx / .9, w.x + r.dx, w.z, { yaw: r.yaw }], [END + 30, w.x + r.dx, w.z, { yaw: r.yaw }]] : [[0, w.x, w.z, { yaw: s.yaw }], [END + 30, w.x, w.z, { yaw: s.yaw }]];
  stills.set(name, { s, rt: route(keys, { leg: byName[name], turnTime: .55 }) }); } return stills.get(name); };
const mixP = (a, b, k, fig) => (k <= 0 ? a : k >= 1 ? b : A.blendPose(a, b, k, fig));
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
function figAt(fig, rt, Pf, base, t, y) {
  const g = rt(t), moving = (g.stride ?? 0) > .01; fig.visible = true;
  if (moving) { const q = A.runStyle(g, {}), q2 = Pf ? Pf.pose(t, { x: g.x, z: g.z, yaw: g.yaw, y }, { ...q, y }) : q; act(fig, { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase ?? 0, stride: g.stride ?? 0, run: g.run, y }, t, { ...q2, y }); }
  else { const r = A.resolve(fig, { x: g.x, z: g.z, yaw: g.yaw, y }, base), q = Pf ? Pf.pose(t, r, r.q) : r.q; act(fig, { x: r.x, z: r.z, yaw: r.yaw, y }, t, { ...q, y }); }
}

// ================================================================== Haldor on the throne (clip 3's sprawl: the thighs on the seat), the cup in his right fist (ARM G10: set down hard on the throne's arm)
const SEATM = markAt(at, THRONE_X, THRONE_Z, WEST), SPR = sprawl(haldor);
const CUPAT = P(15.5, DAIS + .86 + .12, 30.95);                                         // the throne's right arm (north: Haldor faces west), its top
const cup = new T.Group(); cup.name = 'cup';
{ const clay = new T.MeshStandardMaterial({ color: 0xdfe3ea, metalness: .5, roughness: .3 }), drink = new T.MeshStandardMaterial({ color: 0x7a1f2a, roughness: .4 });
  for (const [size, pos, kind] of CUP_PARTS) { const m = new T.Mesh(new T.BoxGeometry(...size), kind === 'drink' ? drink : clay); m.position.set(...pos); m.castShadow = true; cup.add(m); } }
cup.visible = false; scene.add(cup);
G.hold(PF.haldor, 0, 'R', { arm: CARRY });
const cupM = PF.haldor.add(E.CUPGO, G.putDown(haldor, { side: 'R', at: CUPAT, from: { arm: CARRY }, lean: .05, tempo: 1.8 }));
function haldorAct(t) {
  const lau = t >= S.joke + 1.0 && t < S.ka + 2.0 ? .07 * sin(t * 14) : 0, shock = sm(E.BORS + 3.0, E.BORS + 5.2, t);
  const body = { ...SPR, lean: SPR.lean + lau - .25 * shock, spine: SPR.spine - .1 * shock, headPitch: SPR.headPitch + (lau ? -.12 + lau * .5 : 0) + .1 * shock };
  const q = PF.haldor.pose(t, SEATM, { ...idle.haldor(t), ...body, y: DAIS });
  haldor.visible = true; act(haldor, SEATM, t, q);
}
// ARM G7: Yorick holds the bowl of soup out to Haldor (G.give, held out long: nobody takes it; clip 25 drinks it), then it is back in his fist
const SOUPAT = P(14.45, DAIS + 1.12, 32.05);
G.hold(PF.yorick, 0, 'R', { arm: CARRY });
const giveM = PF.yorick.add(E.BOWL, G.give(yorick, { side: 'R', to: SOUPAT, wait: 11, lean: .04, turn: .05, look: () => headOf(haldor), lookAmt: .8, from: { arm: CARRY } }));
G.hold(PF.yorick, giveM.end + .05, 'R', { arm: CARRY });
// B-16 (sweep, 2026-12-20): the bowl was held out 3.6 s and nobody took it. The story names neither a taking nor a refusal, so Haldor takes it (ARM G7: G.give / G.take, his left hand: his right fist keeps the cup), holds it a moment, and sets it down on the throne's far arm (G.putDown)
const takeM = PF.haldor.add(E.BOWL + .2, G.take(haldor, { side: 'L', at: SOUPAT, off: [0, 0, .1], wait: 5, lean: .03, look: () => headOf(yorick) }));
const BOWLAT = P(15.5, DAIS + .86 + .03, 33.1), BOWL_UP = .12;
const bowlM = PF.haldor.add(takeM.carried + .6, G.putDown(haldor, { side: 'L', at: BOWLAT, from: { arm: CARRY }, lean: .04 }));
const bowl = new T.Group(); bowl.name = 'soup';
{ const g = await createMinecraftSword(null, 'beetroot_soup', { length: 1, depth: .05, metalness: 0, roughness: .9 }), mesh = g.children[0]; standItem(mesh.geometry, .5); mesh.removeFromParent(); bowl.add(mesh); }
bowl.visible = false; scene.add(bowl);

// ================================================================== Yorick steps back to the court line once the hall turns to the door (the body-acting step: the walk, feet planted)
const YW0 = W(13.1, 32.15), YW1 = W(9.4, 27.4), YT0 = E.DOOR + 2.4, YT1 = YT0 + hypot(YW1.x - YW0.x, YW1.z - YW0.z) / 1.35;
const YORICK_RT = route([[0, YW0.x, YW0.z, { yaw: EAST }], [YT0, YW0.x, YW0.z, { yaw: EAST }], [YT1, YW1.x, YW1.z, { yaw: SOUTH }], [END + 30, YW1.x, YW1.z, { yaw: SOUTH }]], { leg: yorick, turnTime: .9 });
const yorickY = t => { const gx = YORICK_RT(t).x - W(0, 0).x; return F + (DAIS - F) * clamp((gx - 10) / 2); };

// ================================================================== Bors: from the doorway down the hall (he hurries: 2.6 m/s)
const BORS_RT = (() => { const w0 = W(-16.4, 32.0), w1 = W(8.6, 31.4), d = hypot(w1.x - w0.x, w1.z - w0.z), t1 = E.DOOR + d / 3.6;
  return route([[0, w0.x, w0.z, { yaw: EAST }], [E.DOOR, w0.x, w0.z, { yaw: EAST }], [t1, w1.x, w1.z, { yaw: EAST }], [END + 30, w1.x, w1.z, { yaw: EAST }]], { leg: bors, turnTime: .9 }); })();

// ================================================================== the flashes: Jasper on his donkey with his tea chests (Qi's sand east of the city), Galen in his sickbed (the chambers)
const donkeyJ = EC.donkey({ name: 'donkeyJ' }); scene.add(donkeyJ); donkeyJ.visible = false;
const JA = { x: 56, z: 19.5 }, JW = W(JA.x, JA.z), GJ = stage.groundAt(JW.x, JW.z), JSPD = 1.9;
const pathJ = R.ridePath([[0, JW.x - JSPD * S.flashJ, JW.z], [END + 10, JW.x + JSPD * (END + 10 - S.flashJ), JW.z]], { horse: donkeyJ, groundAt: () => GJ, yaw0: EAST });
const mountJ = R.createMount(donkeyJ, jasper, q => { const { x, z, yaw, ...rest } = q; act(jasper, { x, z, yaw }, tNow, rest); });
const [galX, , galZ] = ST(SICK_LIE.x, 0, SICK_LIE.z);

// ================================================================== bodies
const COURT = ['haldor', 'yorick', 'slythe', 'kaelen', 'n0', 'n1', 'n2'];
const VIS = { wide: COURT, court: COURT, bowl: COURT, joke: COURT, flashJ: ['jasper'], haha: COURT, laugh: COURT, ka: ['haldor', 'yorick', 'slythe', 'kaelen'], roar: COURT, hall: [...COURT, 'bors'], whip: [...COURT, 'bors'], flashG: ['galen'], walk: [...COURT, 'bors'], pair: [...COURT, 'bors'], cup: [...COURT, 'bors'], end: [...COURT, 'bors'] };
const LIGHT_KEY = { flashJ: 'e3Beach', flashG: 'e3Sick' };
function bodiesAt(t) {
  tNow = t;
  const nm = shotAt(t).name, vis = new Set(VIS[nm] ?? []);
  for (const f of cast) f.visible = false; cup.visible = false; bowl.visible = false; donkeyJ.visible = false;
  if (nm === 'flashJ') { donkeyJ.visible = true; mountJ.ride(pathJ.at(t), { path: pathJ }); jasper.visible = true; return; }
  if (nm === 'flashG') {
    galen.visible = true;
    act(galen, { x: galX, z: galZ, yaw: SICK_LIE.yaw, y: GAL_Y }, t, { ...REST, ...propped(galen), y: GAL_Y });
    return;
  }
  for (const name of vis) {
    if (name === 'haldor') { haldorAct(t); continue; }
    if (name === 'bors') { figAt(bors, BORS_RT, PF.bors, idle.bors(t), t, F); continue; }
    if (name === 'yorick') { figAt(yorick, YORICK_RT, PF.yorick, idle.yorick(t), t, yorickY(t)); continue; }
    const { s, rt } = stillOf(name);
    let base = idle[name](t);
    if (name === 'kaelen') { const bent = sm(S.haha - .2, S.haha + .6, t) * (1 - sm(E.DOOR + 1.2, E.DOOR + 2.2, t)), sh = bent * .08 * sin(t * 12.5); base = mixP(base, A.addPose(REST, { lean: .5 + sh, spine: .2 + sh * .6, headPitch: .35, headRoll: .08 }), bent, kaelen); }
    figAt(byName[name], rt, PF[name], base, t, s.y);
  }
  // the bowl, in Yorick's fist (stood upright as the test stands the bread, turned to the lens of `bowl`); the cup, in Haldor's right fist to the set down, then on the throne's arm
  if (vis.has('yorick')) { bowl.visible = true; bowl.rotation.set(0, 0, 0);
    if (t < takeM.taken) { yorick.updateMatrixWorld(true); yorick.handR.getWorldPosition(bowl.position); }
    else if (t < bowlM.down) { haldor.updateMatrixWorld(true); haldor.handL.getWorldPosition(bowl.position); }
    else bowl.position.copy(BOWLAT);
    bowl.position.y += BOWL_UP; }
  if (vis.has('haldor')) {
    cup.visible = true;
    if (t < cupM.down) { haldor.updateMatrixWorld(true); haldor.handR.getWorldPosition(cup.position); G.cupFrame(haldor, 'R', 0, cup.quaternion); }
    else { cup.position.copy(CUPAT); cup.quaternion.setFromEuler(new T.Euler(0, WEST, 0)); }
  }
}

// ================================================================== faces (FACIAL_ACTING S4-S6: each its own)
const actors = Object.fromEntries(cast.map(f => [f.name, f]));
const toH = () => headOf(haldor), toB = () => headOf(bors), toK = () => headOf(kaelen);
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'smile', yorick: 'smile', slythe: 'calm', kaelen: 'smile', bors: 'resolve', galen: 'pain', jasper: 'smile', n0: 'smile', n1: 'calm', n2: 'smile' },
  beats: [
    { who: 'n0', t: S.court, emotion: 'smile', amount: .7, look: toH, snap: true }, { who: 'n1', t: S.court, emotion: 'doubt', amount: .4, look: toH, snap: true }, { who: 'n2', t: S.court, emotion: 'joy', amount: .6, look: toH, snap: true }, { who: 'kaelen', t: S.court, emotion: 'smile', amount: .9, look: toH, snap: true },
    { who: 'yorick', t: S.bowl, emotion: 'smile', amount: .8, look: toH, snap: true }, { who: 'slythe', t: S.bowl, emotion: 'contempt', amount: .3, look: toH, snap: true }, { who: 'haldor', t: S.bowl, emotion: 'calm', amount: .5, snap: true },
    { who: 'haldor', t: S.joke, emotion: 'smile', amount: .8 }, { who: 'haldor', t: S.haha, emotion: 'joy', amount: 1 }, { who: 'kaelen', t: S.haha, emotion: 'joy', amount: 1, look: toH }, { who: 'n0', t: S.haha, emotion: 'joy', amount: .9 }, { who: 'n2', t: S.haha + .3, emotion: 'joy', amount: 1 },
    { who: 'yorick', t: S.haha + .6, emotion: 'joy', amount: .7 }, { who: 'slythe', t: S.haha + .4, emotion: 'smile', amount: .35 }, { who: 'n1', t: S.haha + .5, emotion: 'smile', amount: .5, blink: true },
    { who: 'haldor', t: S.ka + 2.0, emotion: 'smile', amount: .8 },
    { who: 'jasper', t: S.flashJ, emotion: 'smile', amount: .7, snap: true }, { who: 'galen', t: S.flashG, emotion: 'pain', amount: .55, snap: true },
    { who: 'kaelen', t: E.DOOR + 1.6, emotion: 'fear', amount: .9, look: toB }, { who: 'n0', t: E.DOOR + .7, emotion: 'surprise', amount: .9, look: toB }, { who: 'n2', t: E.DOOR + 1.2, emotion: 'alarm', amount: .8, look: toB }, { who: 'n1', t: E.DOOR + .3, emotion: 'fear', amount: .8, look: toB },
    { who: 'yorick', t: E.DOOR + 1.4, emotion: 'notice', amount: .7, look: toB }, { who: 'slythe', t: E.DOOR + 1.2, emotion: 'doubt', amount: .6, look: toB }, { who: 'haldor', t: E.DOOR + 1.6, emotion: 'notice', amount: .7, look: toB },
    { who: 'bors', t: S.hall, emotion: 'resolve', amount: .9, look: toH, snap: true }, { who: 'bors', t: S.pair, emotion: 'grief', amount: .6, look: toH },
    { who: 'haldor', t: S.flashG + .6, emotion: 'doubt', amount: .6, look: toB }, { who: 'haldor', t: S.pair + .4, emotion: 'surprise', amount: .6, look: toB }, { who: 'haldor', t: S.cup, emotion: 'grief', amount: .7 }, { who: 'haldor', t: S.end, emotion: 'grief', amount: .85 },
    { who: 'kaelen', t: S.end, emotion: 'fear', amount: .4, look: toH }, { who: 'yorick', t: S.end, emotion: 'doubt', amount: .6 }, { who: 'slythe', t: S.end, emotion: 'calm', amount: .5 },
  ],
  lines: LINES.map(l => ({ ...l, to: l.who === 'bors' ? 'haldor' : l.who === 'kaelen' ? 'haldor' : 'kaelen', emotion: l.who === 'bors' ? 'resolve' : 'joy', amount: l.who === 'bors' ? .85 : 1, after: l.who === 'bors' ? 'grief' : 'joy' })) });
const FACES = { wide: [], court: ['n2', 'n0', 'n1', 'kaelen'], bowl: ['yorick', 'haldor', 'slythe'], joke: ['haldor'], flashJ: ['jasper'], haha: ['haldor', 'slythe'], laugh: ['kaelen', 'n1', 'n0', 'n2'], ka: ['kaelen'], roar: ['n0', 'n1', 'n2'], hall: ['n2', 'n0', 'n1', 'kaelen'], whip: ['bors'], flashG: ['galen'], walk: ['bors', 'n2', 'n0', 'n1', 'kaelen'], pair: ['haldor', 'bors'], cup: ['haldor'], end: ['haldor', 'yorick', 'slythe', 'kaelen', 'bors'] };
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); }
const directors = { goldport: t => { FP.sync(t); bodiesAt(t); applyFaces(t, FACES[shotAt(t).name] ?? []); if (!FP.pk.pocketAt(t)) sets.light('e2Hall'); } };

// ================================================================== the lenses (the hall's own coordinates)
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const fl = keys => Camera.flight(keys.map(k => ({ t: k[0], pos: P(...k[1]).toArray(), look: P(...k[2]).toArray(), fov: k[3], roll: 0 })));
const D1 = DAIS + 1;
const borsAt = t => BORS_RT(t);
const CAMS = {
  wide: fl([[S.wide, [-7.0, F + 2.3, 33.6], [7.0, F + 2.1, 30.4], 40], [S.wide + 2.4, [-3.2, F + 2.1, 33.2], [8.0, F + 2.1, 30.4], 40]]),
  court: fl([[S.court, [9.4, F + 1.45, 31.6], [8.2, F + 1.5, 27.4], 42], [S.court + 3.6, [-.6, F + 1.45, 31.6], [.6, F + 1.5, 27.4], 42]]),                  // CAMERA S2 `line`: along the line at chest height, every face its own
  bowl: fixed(P(14.3, D1 + .5, 27.4), P(14.3, D1 + .3, 32.0), 36, .004, S.bowl),
  joke: fixed(P(10.8, DAIS + 1.55, 34.6), P(15.45, DAIS + 1.5, 32.0), 30, .005, S.joke),
  flashJ: fixed(V(...at(JA.x - 6.6, GJ + 2.0, JA.z - 3.4)), V(...at(JA.x + 1.0, GJ + 1.3, JA.z)), 40, .004, S.flashJ),
  haha: fixed(P(12.6, DAIS + 1.65, 29.9), P(15.5, DAIS + 1.6, 32.0), 24, .006, S.haha),
  laugh: fl([[S.laugh, [8.4, F + 1.9, 33.2], [3.4, F + 1.6, 27.4], 42], [S.laugh + 2.6, [7.2, F + 1.8, 32.2], [3.2, F + 1.6, 27.4], 42]]),
  roar: truck(fixed(P(.4, F + 1.7, 34.0), P(4.6, F + 1.6, 27.4), 40, 0, S.roar), { from: S.roar, across: .65 }),      // CAM S2 `line`: a dolly of .65 m/s along the line of the court, as the test's along the line of men
  ka: fixed(P(8.4, F + 1.3, 30.8), P(7.0, F + 1.15, 27.4), 28, .006, S.ka),
  hall: truck(fixed(P(14.0, F + 3.3, 29.8), P(-17.0, F + 1.7, 32.2), 28, 0, S.hall), { from: S.hall, up: .35, along: .2, pan: 0 }),      // CAM S3 `crowd`: from above the heads, the crane that keeps looking down the hall at the far door
  whip: whipIn(travelCam(borsAt, { side: -1, dist: 2.4, height: 1.3, ground: F, lookUp: 1.6, ahead: 2.2, gain: .3, aim: .75, fov: 44, from: S.whip }), { at: S.whip, frames: 11, hold: 1, from: bors }),
  flashG: fixed(V(...ST(11.4, 4 + 1.9, 3.2)), V(...ST(16.2, 4 + .95, .5)), 40, .004, S.flashG),
  walk: fixed(P(10.6, F + 1.55, 35.8), P(5.8, F + 1.6, 30.0), 42, .004, S.walk),      // (sweep B-15, 2026-12-20: the travelling lens ran ahead of Bors and onto the blank wall when he stopped at 30.2; this one stands south of his path and holds him and the court behind him the whole shot)
  pair: fixed(P(6.0, F + 2.9, 31.8), P(15.45, F + 3.5, 31.1), 18, .004, S.pair),
  cup: fixed(P(12.8, DAIS + 1.3, 27.8), P(15.5, DAIS + 1.0, 31.0), 30, .005, S.cup),
  end: fixed(P(3.4, F + 2.3, 37.6), P(13.0, DAIS + 1.0, 31.0), 44, .004, S.end),
};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const nn = .3; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));
const SUBJ = { wide: [haldor], court: [nobles[0]], bowl: [yorick, haldor], joke: [haldor], flashJ: [jasper], haha: [haldor], laugh: [kaelen], ka: [kaelen], roar: [nobles[0]], hall: [bors], whip: [bors], flashG: [galen], walk: [bors], pair: [haldor, bors], cup: [haldor], end: [haldor, bors] };
const CLOSE = ['bowl', 'joke', 'haha', 'ka', 'laugh', 'pair', 'cup', 'court', 'whip', 'walk'];
const rig = createLookRig(stage, { default: 'natural' });
const BYSHOT = { flashJ: 'jasperRoad', flashG: 'sickbed' };
const FP = flashPockets({ stage, shots: SHOTS, byShot: BYSHOT });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: BYSHOT[sh.name] ? { ...FP.look(sh.name), subject: SUBJ[sh.name], close: CLOSE.includes(sh.name) } : { name: 'natural', time: 'day', subject: SUBJ[sh.name], sources: sets.lightSources, close: CLOSE.includes(sh.name), exposure: 1.05 } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 2626, ...MIX, ...opts });
console.log('clip26', JSON.stringify({ F, DAIS, GJ, cupDown: +cupM.down.toFixed(2), giveEnd: +giveM.end.toFixed(2) }));
await director.mount({ shots: litShots, light: FP.light((site, t) => sets.light('e2Hall'), sets.forgetLight), directors, soundtrack, wavBase64 });
if (window.__scenery) window.__scenery.placeOfShot = () => 'qi';   // (episode 1's SCENE_LIGHT has a 'hall' scene at the citadel: this shot's name; the clip is all Goldport's)
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, haldor, yorick, slythe, kaelen, bors, galen, jasper, nobles, bodiesAt, headOf, cup, bowl, cupM, giveM, donkeyJ, GJ } });
