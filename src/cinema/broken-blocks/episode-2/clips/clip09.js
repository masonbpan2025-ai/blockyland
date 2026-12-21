import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { frameFor, framedShot, pushIn, shotKind, twoSharp } from '../../../cineShots.js';
import { impactCam } from '../../../cineCamera.js';
import { faceScript } from '../../../cineFaceAct.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as S from '../../../cineSwordFight.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { wristFists } from '../../../ironFigure.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as EC from '../cast.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets, NAVE, DAIS, CAUL, CRATE, STEP_TOP } from './clip09/sets.js';
import { E, END, FPS, FRAMES, LINES, S as SH, SHOTS } from './clip09/timeline.js';
import { MIX, makeSound } from './clip09/sound.js';
import { arrowCast, arrowFlash } from './clip09/arrow.js';
import { makeArrest } from './clip09/arrest.js';
import { waysCast, waysScenes, WAY_NAMES } from './clip09/ways.js';   // (B-48: the five ways' flashes)
export { END, E, FPS, FRAMES, LINES, MIX };
export const S_ = SH;

// Clip 9 (II.1-II.2, "The pickle cauldron and Father Galen"), the speed process, 2026-12-10. Every moment is its skill's: the guards haul Galen in on cineGait's route (robeWalking for his robe), his hands chained before him
// at the carry (cineGesture G.hold); the chef's three tosses are G.pickUp then G.toss, the vegetables G.flight into the brine; Haldor polishes and taps the dent with G.handOn (on his own belt), the seat is clip 3's
// (the thighs on the throne's top, B-69); Bors drops to one knee on A.POSES.kneelBeside (solved onto his legs by A.resolve); the faces facial-acting's (faceScript: S4 contempt and joy, S6 and S9 the two of different rank,
// the twitch the `wink` channel); the leap is cineActing's leapTuck, leapArch and crouchLand; the cut on the chain is sword-fight's (S.swordKit().cut('level'), S.standCut stood short of Galen's hips so the blade
// crosses the chain in front of them, S.blowKeys through the script's phrase), the draw as clip 5's (INVENTIONS I5-1). Hand-made (clips/INVENTIONS.md I9-1..): the brine's bubbles and steam, the crate, the chain, the dent.
const sets = await makeSets();
const { stage, scene, at } = sets;
const S_CUTIN = SH.cutin;
const { PI, sin, cos, hypot, atan2, min, max } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const [OX, , OZ] = at(0, 0, 0);
const W2 = (x, z) => ({ x: x + OX, z: z + OZ });
const yawTo = (a, b) => atan2(-(b.x - a.x), -(b.z - a.z));
const M = (x, z, yaw) => ({ ...W2(x, z), yaw });
const WEST = PI / 2, EAST = -PI / 2;
const lin = (t, a, b) => min(1, max(0, (t - a) / (b - a)));

// ================================================================== the cast (cast.html's figures, made by the same calls)
// (B-23, 2026-12-14: Haldor is crowned in clip 8 (STORY I.8): here he wears the crown from the first shot, through the leap and the chain cut: castIndex.js haldorCrowned, Xander's crown fitted to his head)
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [haldor, bors, galen, chef, ...guards] = await Promise.all([
  K.makeFigure('haldorCrowned', { name: 'haldor' }), K.makeFigure('bors', { name: 'bors' }), K.makeFigure('galen', { name: 'galen' }), K.makeFigure('chef', { name: 'chef' }),
  ...[0, 1].map(k => copy('qiSwordsman0', () => EC.qiSwordsman(k), `guard${k}`)),
]);
// (rule 15, 2026-12-15: the two Luvale shield men who march Galen in at the gate, `arrest`: cast.html's luShield, by clip 6's call)
const shields = await Promise.all([0, 1].map(k => copy('luShield0', () => EC.luShield(k), `luShield${k}`)));
K.robeWalking(galen);
for (const f of [bors, galen, chef, haldor, ...guards]) for (const k of ['sword', 'weapon', 'bow', 'shield', 'mace', 'spear', 'staff', 'stick']) if (f.props?.[k]) f.props[k].visible = false;   // (no swords at the court but the one cut: B-02)
for (const f of [bors, galen, chef, ...guards]) f.userData.hold = null;
// Haldor's sword: the cast's golden sword (the user's B-10, the lead's call of 2026-12-14: castIndex.js haldorArmour's, the game's golden sword in the armour's gold and turned flat to his front), taken from a figure
// of that entry and put in his fist in the same hand-local place (the same rig: E.haldor), from the draw, hidden before. It was the game's iron sword made here (INVENTIONS I5-1's). Carried as clip 20's armWith carries the cast's
{ const f = haldor; for (const k of ['sword', 'weapon', 'spear']) if (f.props?.[k]) { f.props[k].parent?.remove(f.props[k]); delete f.props[k]; }
  const { figure: donor } = await buildEntry(CAST.find(e => e.id === 'haldorArmour')), sw = donor.props?.sword;
  if (!sw || sw.userData.gameItem !== 'golden_sword') throw new Error('clip09: the cast gave Haldor no golden sword');
  console.info("[clip09] Haldor's sword: the cast's golden sword"); f.handR.add(sw);
  const pommel = new T.Object3D(); pommel.name = 'PommelGrip'; pommel.position.set(0, -.12, 0); sw.add(pommel); sw.userData.pommelGrip = pommel;
  sw.userData.mcSword = true; sw.userData.hold = 'upright'; f.props.sword = sw; f.props.weapon = sw; const tip = new T.Object3D(); tip.position.y = .98; sw.add(tip); f.props.tip = tip;
  A.gripAtGuard(sw); wristFists(f); sw.visible = false; }
// the chef's ladle (INVENTIONS I9-1): the game's stick with a small iron bowl at its head, in his left hand, hanging
const ladle = await createMinecraftSword(chef.handL, 'stick', { length: .55, depth: .05 }); ladle.userData.hold = null;
{ const bowl = new T.Mesh(new T.BoxGeometry(.1, .05, .1), new T.MeshStandardMaterial({ color: 0x55585e, metalness: .6, roughness: .5 })); bowl.position.set(0, .56, 0); ladle.add(bowl); }
ladle.rotation.x = -1.25; chef.props.ladle = ladle;                                   // (held forward, clear of the forearm)
// the vegetables: the game's carrot, potato and beetroot items (extruded as the sword is), two more of each lie in the crate
const ITEMS = ['carrot', 'potato', 'beetroot'];
const veg = await Promise.all(ITEMS.map(n => createMinecraftSword(scene, n, { length: .2, depth: .05 })));
const spare = await Promise.all(['carrot', 'potato', 'beetroot', 'potato', 'carrot'].map(n => createMinecraftSword(scene, n, { length: .2, depth: .05 })));
// the dent in the buckle (INVENTIONS I9-1): the arrow's mark, a small darker square pressed into the plate's face
const plate = haldor.props.buckle.getObjectByName('gold buckle');
{ plate.geometry.computeBoundingBox(); const b = plate.geometry.boundingBox, dent = new T.Mesh(new T.BoxGeometry(.045, .045, .012), new T.MeshStandardMaterial({ color: 0x6a4a0a, metalness: .6, roughness: .5 })); dent.position.set((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, b.min.z - .002); plate.add(dent); }

const AC = await arrowCast();   // (B-28: the arrow flash's Galen and Haldor, as clip 7 made them)
const WC = await waysCast();   // (B-48: Galen's five ways, the flashes under ba-five2: clip09/ways.js)
const cast = [haldor, bors, galen, chef, ...guards, ...shields, ...AC.list, ...WC.list];
const story = { id: 'broken-blocks-2-clip09', subsEndAtCut: true, title: '临淄', englishTitle: 'The Pickle Cauldron', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: SH.pickle + 1, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const REST = A.addPose(A.POSES.restStand, { lean: .05, spine: .05, headPitch: .03 });
const AF = arrowFlash({ cast: AC, scene, act }, { loose: SH.loose7, hit: SH.hit7 }), FL = new Set(['loose7', 'hit7']);   // (B-28, OPPS-clip09 row 1: clip09/arrow.js)
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const live = (seed, energy = .05) => { const i = A.idle(seed, { base: REST, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const idle = { haldor: live(51, .03), bors: live(52, .05), galen: live(53, .02), chef: live(54, .1), g: guards.map((_, i) => live(60 + i, .03)) };
const idleW = {}; let idN = 100; const idleOf = name => (idleW[name] ??= live(idN++, .04));
const WY = waysScenes({ cast: WC, scene, act, place: at, S: SH, REST, idle: idleOf, PX: [-420, 120] }), WYS = new Set(WAY_NAMES);   // (B-48)
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
const QP = new URLSearchParams(location.search), HZ = +(QP.get('hz') ?? 1.0), HY = +(QP.get('hy') ?? .3), HX = +(QP.get('hx') ?? .2);   // (hz, hy, hx, sh: tuning from the page's query, cut.mjs)
const CARRYL = [HX, HY, HZ], CARRYR = [-HX, HY, HZ];                              // (Galen holds his chained wrists out before him, .4 m apart)
const F_ = 1 / FPS, END_F = Math.round(END * FPS), fr = t => Math.round(t * FPS);

// ================================================================== where everyone is (hall coordinates; the dais top y 8, the nave's carpet y 6)
const GMARK = M(6.0, 32.0, EAST), GA0 = W2(-4.8, 32.0);
const GUARD = [M(4.8, 30.7, EAST), M(4.8, 33.3, EAST)], GUARD0 = [W2(-4.8, 30.7), W2(-4.8, 33.3)];
const BMARK = M(8.4, 28.6, 0), CMARK = M(CAUL[0] + 2.4, CAUL[1] + .7, 0);
const SEAT = { ...M(15.45, 32.0, WEST), y: DAIS }, SEAT_Y = DAIS + .69;
BMARK.yaw = yawTo(BMARK, SEAT); CMARK.yaw = yawTo(CMARK, W2(CAUL[0] + .5, CAUL[1] + .5));
const CTURN = yawTo(CMARK, W2(7.5, 32.0));

// ================================================================== Galen: hauled in between two guards (route), hands chained before him (G.hold at the carry); the cut frees them
const WALK0 = E.WALK, WALK1 = 4.7;
const wG = route([[WALK0, GA0.x, GA0.z, { yaw: EAST }], [WALK1, GMARK.x, GMARK.z], [WALK1 + .4, GMARK.x, GMARK.z, { yaw: EAST }]], { leg: galen });
const wGd = guards.map((g, i) => route([[WALK0, GUARD0[i].x, GUARD0[i].z, { yaw: EAST }], [WALK1, GUARD[i].x, GUARD[i].z], [WALK1 + .4, GUARD[i].x, GUARD[i].z, { yaw: EAST }]], { leg: g }));
const pGa = G.perform(galen); G.hold(pGa, 0, 'L', { arm: CARRYL }); G.hold(pGa, 0, 'R', { arm: CARRYR });
G.release(pGa, E.CUT + .6, 'L', { arm: CARRYL }); G.release(pGa, E.CUT + .6, 'R', { arm: CARRYR });
const walkAct = (f, w, t, q) => act(f, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: NAVE }, t, q);
function galenAt(t) { const w = wG(t); walkAct(galen, w, t, pGa.pose(t, { x: w.x, z: w.z, yaw: w.yaw }, { ...(t < WALK1 + .4 ? {} : idle.galen(t)), y: NAVE })); }
function guardAt(i, t) { const w = wGd[i](t); walkAct(guards[i], w, t, t < WALK1 + .4 ? { y: NAVE } : { ...idle.g[i](t), y: NAVE }); }

// ================================================================== the chef: three cycles of pick up (G.pickUp from the crate), toss (G.toss over the cauldron's rim); each vegetable then flies (G.flight) into the brine
const pCh = G.perform(chef);
const CRATE_TOP = P(CRATE[0], NAVE + .43, CRATE[1]), BRINE = sets.brine.clone();
const cyc = E.TOSS.map((t0, i) => { const pk = G.pickUp(chef, { side: 'R', at: CRATE_TOP, lean: .12 }), tg = G.toss(chef, { side: 'R', at: BRINE });
  const m1 = pCh.add(t0, pk), m2 = pCh.add(t0 + pk.frames / FPS, tg); return { grab: m1.grab, carried: m1.carried, release: m2.release, land: m2.release + .37, i }; });
const wC = route([[0, CMARK.x, CMARK.z, { yaw: CMARK.yaw }], [E.CS - 2.4, CMARK.x, CMARK.z], [E.CS - 1.2, CMARK.x, CMARK.z, { yaw: CTURN }], [END, CMARK.x, CMARK.z, { yaw: CTURN }]], { leg: chef });
function chefAt(t) { const r = wC(t), w = { x: r.x, z: r.z, yaw: r.yaw, phase: r.phase ?? 0, stride: r.stride ?? 0, y: NAVE }; act(chef, w, t, pCh.pose(t, w, { ...idle.chef(t), y: NAVE })); }
const flights = [];                                                                   // (made once the chef's hand is posed at each release)
function vegAt(t) {
  chefAt(t);
  cyc.forEach((c, i) => { const m = veg[i];
    if (t < c.grab) { const [x, , z] = at(CRATE[0] - .18 + i * .17, 0, CRATE[1] - .1 + (i % 2) * .13); m.visible = true; m.position.set(x, NAVE + .42, z); m.rotation.set(0, i * 1.1 + .4, 0); }
    else if (t < c.release) { m.visible = true; m.position.copy(handOf(chef, 'R')); m.rotation.set(0, chef.rotation.y, 0); }
    else if (t < c.land) { if (!flights[i]) { chefAt(c.release); flights[i] = G.flight(handOf(chef, 'R'), BRINE.clone().add(V(0, .05, 0)), { time: c.land - c.release }); chefAt(t); } m.visible = true; m.position.copy(flights[i].at(t - c.release)); m.rotation.set(t * 9, chef.rotation.y, t * 7); }
    else m.visible = false; });
  spare.forEach((m, i) => { const [x, , z] = at(CRATE[0] + .08 * (i % 3) - .12, 0, CRATE[1] + .09 * (i % 2) - .02); m.visible = true; m.position.set(x, NAVE + .42 + .06 * (i > 2), z); m.rotation.set(0, i * 1.7, 0); });
}

// ================================================================== Haldor on the throne (clip 3's seat: the thighs on its top), polishing and tapping the dent (G.handOn on his own belt); then the laugh, the leap, the run, the cut
const sH = haldor.scale.x, CRH = (haldor.legLen + (haldor.spec?.hipLift ?? 0)) * sH - (SEAT_Y - DAIS);
const SPRAWL = { crouch: CRH, legL: 1.5, kneeL: 1.5, legR: 1.5, kneeR: 1.5, lean: -.12, spine: -.03, headPitch: .05, legLz: -.3, legRz: .3 };
const pHa = G.perform(haldor);
const belt = () => G.spot(haldor, 'belt', { side: 'R', by: haldor });
const polish = (t0, hold, pats) => { const g = G.handOn(haldor, { side: 'R', of: haldor, spot: 'belt', spotSide: 'R', hold, pats, lean: .08 }); g.body = g.body.map(b => b.v?.look ? { ...b, v: { ...b.v, look: belt } } : b); return { t0, g, m: pHa.add(t0, g), end: t0 + g.frames / FPS }; };
const POL1 = polish(.3, 80, 3), POL2 = polish(S_.buckle - .9, 80, 3), TAPG = polish(E.TAP - .55, 44, 2);
for (const p of [POL1, POL2, TAPG]) if (p.end > p.t0 + 6) console.warn('long gesture', p.end - p.t0);
const LAND_X = 12.6;                                                    // the dais's front is x 12; the cut stands him 1.9 m from Galen
const LEAP_T = .6, T_RISE = E.LEAP - .22, T_LAND = E.LEAP + LEAP_T;
// the dais's three half-steps as a height of x (each edge a few frames wide: no lurch)
const stepY = x => NAVE + [[8.55, 9.45], [9.55, 10.45], [10.55, 11.45], [11.55, 12.45]].reduce((y, [a, b]) => y + .5 * lin(x, a, b), 0);
const hallX = w => w.x - OX;
// ---- sword-fight's own helpers (as clip 5): the phrase of keys, the marks, the kit
const liveS = (seed, base = REST, carry = null) => A.idle(seed, { base, kinds: ['shiftFoot', 'adjust'], energy: .6, alive: 1.5, rate: .55, period: 1.1, arms: .3, ...(carry ? { carry } : {}) });
function script(fig, t0, to, seed = 1, leads = A.SWING_LEAD) {
  const keys = []; let played = null;
  const body = () => {
    if (played) return played;
    const ph = S.phrase(fig, keys, { t0, life: S.breath(seed, .6), leads });
    const Kk = [...keys].sort((a, b) => a.f - b.f), all = []; for (let i = 1; i < Kk.length; i++) if (Kk[i].f > Kk[i - 1].f && Kk[i].pose !== Kk[i - 1].pose) all.push({ from: t0 + Kk[i - 1].f * F_, to: t0 + Kk[i].f * F_, ease: Kk[i].ease ?? 'smooth' });
    return (played = S.keepBlade(fig, ph, all));
  };
  const api = {
    key(f, p, e, name) { keys.push({ f, pose: p, ease: e, name }); return api; },
    cut(c, f, { from, then = from, stopped = false, hold = 2, settle = 4, wind, top } = {}) { const fr_ = { ...(wind !== undefined ? { wind } : {}), ...(top !== undefined ? { top } : {}) }; keys.push(...S.blowKeys(c, f, { from, then, stopped, hold, press: stopped ? 0 : .03, frames: { settle, ...fr_ } })); return api; },
    perf(mark) { const fw = S.footwork(fig, body(), mark, { from: t0, to }); const fn = t => { const p = fw(t); if (p.x !== undefined) return p; const m = mark(t); return { ...p, x: m.x, z: m.z, yaw: m.yaw }; }; fn.steps = fw.steps; return fn; },
  };
  return api;
}
const play = (fig, p, t = 0) => { const r = A.resolve(fig, { y: NAVE }, p); act(fig, { x: r.x, z: r.z, yaw: r.yaw, y: NAVE }, t, { ...r.q, y: NAVE, ...(p.lie ? { lie: p.lie } : {}) }); return r; };
const place = (fig, p, mark, t = 0) => play(fig, { ...p, x: mark.x, z: mark.z, yaw: mark.yaw }, t);
const kit = S.swordKit(haldor, { hand: 'R' }), cutL = kit.cut('level', QP.get('cut') === 'close' ? { tall: +(QP.get('tall') ?? .55), close: true } : QP.get('cut') === 'tall' ? { tall: +(QP.get('tall') ?? .55) } : { level: QP.get('lv') ?? 'deep' });   // (the kit's own level cut; ?cut=close|tall tries the other forms)
// the pair stood for the cut. Galen holds his chained wrists 1.0 m out before him (HZ), so the chain hangs where a second man's hips would be: a stand-in figure (never shown) is put there, and sword-fight's standCut
// stands Haldor so that the middle of a level cut's blade meets the stand-in's hips edge-first, 5 cm short of them: the blade crosses the air at the chain, 0.7 m clear of Galen's own body and head
const dummy = await K.makeFigure('galen', { name: 'dummy' }); dummy.visible = false;
// (B-28, OPPS-clip09 row 2) "Smash the chains!": BODY_ACTING VI's two-handed lift (bodyActingMoves.js:424-430, the beat :455: low in both hands, both arms long at the top for 5 frames) into SWORD_FIGHT
// IV's overhead (the kit's `cut('overhead')`, swordFightMoves.js:115, 154: the blow's wind is the lift's top, both hands on the grip through the stroke), down on the chain between his wrists; it was a level cut
const PS9 = A.posesFor(haldor), fwd9 = p => ({ ...p, headYaw: (p.headYaw ?? 0) * .3 });
const GUARD9 = A.carryArm(haldor, fwd9(PS9.ready), 'guard');
const LIFT_LOW = { ...A.addPose(GUARD9, { hips: [0, 0, .1], lean: .16 }), twoHand: 1 };
const LIFT_AT = { ...fwd9(PS9.slamWind), lean: -.1, spine: -.05, headPitch: .12, headRoll: 0, tilt: 0 };
const LIFT_TOP = { ...LIFT_AT, ...A.reach(haldor, LIFT_AT, { toward: [-.14, 1, -.1], extend: 1, blade: [0, .5, -.87] }), twoHand: 1 };
const cutO = kit.cut('overhead', { tall: +(QP.get('tall') ?? .55) }), cut2 = { ...cutO, wind: LIFT_TOP, hit: { ...cutO.hit, twoHand: 1 }, through: { ...cutO.through, twoHand: 1 } };
const DUM = { x: GMARK.x + (+(QP.get('dx') ?? 1.36)), z: GMARK.z };
const cutW = (QP.get('wup') ?? 'high') === 'high' ? { ...cutL, wind: kit.high } : cutL;   // (the wind-up carried beside the shoulder: the kit's own high guard, fist by the head and the blade back over the shoulder, so the blade never lies on his forearm)
const stand = S.standCut(haldor, cut2, dummy, { on: 'body', parts: ['hips'], bite: -.05, taking: REST, mark: DUM, line: [-1, 0], at: E.CUT, ground: NAVE, show: place });
const SHIFT = +(QP.get('sh') ?? 0), HS = { ...stand.attacker, x: stand.attacker.x + SHIFT }, fCut = fr(E.CUT), fDraw = fr(E.DRAW);
const RET = QP.get('ret') ?? 'low', lH = liveS(7, REST, 'R'), gH = liveS(8, kit.upright, 'R');
const sc = script(haldor, 0, END, 5).key(fr(E.ARR), lH).key(fDraw, lH).key(fDraw + 9, gH, 'out', 'draw').key(fCut - 22, LIFT_LOW, 'smooth', 'low in both hands').cut(cut2, fCut, { from: LIFT_LOW, then: cut2.through, hold: 2, settle: 5, wind: 6, top: 5 }).key(fCut + 20, RET === 'low' ? kit.low : RET === 'guard' ? kit.guard : gH, 'smooth').key(fCut + 44, gH, 'smooth').key(END_F, liveS(9, kit.upright, 'R'));
// BODY_ACTING S4's leap (skillTests/bodyActingMoves.js:229, cineActing.leap): the 5-frame crouch out of his seat into the take-off (`pre`, from SPRAWL), 14 frames in the air (the test's reference), arched at the top
// (leapArch), the pitch into the take-off, back at the top, forward onto the landing; down on the dais's front in the kit's crouch, a 4-frame skid and a 6-frame rise into his run down the steps. The apex is the
// clip's own 1.1 m (the throne's arm is between: the test's .32 of his height would not clear it). It was four poses blended by hand on a typed arc.
const LEAP = A.leap(haldor, { at: T_RISE + 5 / FPS, from: [SEAT.x, SEAT.z], to: [LAND_X + OX, SEAT.z], air: 14, apex: 1.1, pre: 5, run: SPRAWL, airPose: A.POSES.leapArch, crouch: A.POSES.crouchLand, into: A.POSES.restStand,
  slide: 4, rise: 6, ground: DAIS, yaw0: WEST, pitch: [.3, -.28, .2] });
const T_RUN = LEAP.end, RUN0 = LEAP(T_RUN);
const runH = route([[LEAP.end, RUN0.x, RUN0.z, { yaw: WEST }], [E.ARR, HS.x, HS.z], [E.ARR + .2, HS.x, HS.z, { yaw: HS.yaw }]], { leg: haldor });
const perfH = sc.perf(S.markPath([{ f: 0, x: HS.x, z: HS.z, yaw: HS.turn }, { f: END_F, x: HS.x, z: HS.z, yaw: HS.turn }], { t0: 0, face: () => [GMARK.x, GMARK.z] }));
const smoothK = k => k * k * (3 - 2 * k);
const blend = (a, b, k) => A.blendPose(a, b, smoothK(max(0, min(1, k))), haldor);
function haldorAt(t) {
  haldor.userData.airborne = false;
  const sword = haldor.props.sword; if (sword) sword.visible = t >= E.DRAW;
  if (t < T_RISE) { act(haldor, SEAT, t, pHa.pose(t, SEAT, { ...idle.haldor(t), ...SPRAWL, y: DAIS })); return; }
  if (t < T_RUN) {                                                                // the leap (A.leap above): the throne's top, up and over, down on the dais's front
    const r = A.resolve(haldor, { ...SEAT, y: DAIS }, LEAP(t)); act(haldor, { x: r.x, z: r.z, yaw: r.yaw, y: r.q.y ?? DAIS }, t, r.q); return;
  }
  if (t < E.ARR) { const w = runH(t), y = stepY(hallX(w)); act(haldor, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y }, t, { ...A.POSES.restStand, y }); return; }
  play(haldor, perfH(t), t);
}

// ================================================================== Bors: at the dais's foot; he goes down on his knees for his plea (body-acting's kneel, A.collapse 'knees' held, eased in over .7 s by blendPose), the arms slack, the head up
const kneelFn = A.collapse(bors, { at: 0, kind: 'knees', from: REST, mark: BMARK, stay: true, ground: NAVE }), KPOSE = kneelFn(5);
// (the jitter sweep, 2026-12-17, B-42: held, KPOSE stood still 1.4 s in `run` (FROZEN). The kit's idle laid over the kneel, as clip12.js:167 wallPose lays it over
//  the brace: he breathes and shifts his weight, kneeling still; a glance now and then)
const KUP = { headPitch: .4, headRoll: 0, headYaw: 0, tilt: 0, twist: 0, lean: .12, spine: .08 }, kneelLive = A.idle(53, { base: { ...KPOSE, ...KUP }, energy: .25, kinds: ['glance'] });
// (B-48, 2026-12-18) he counts the five ways, still on his knees: ARM_ACTING G... `point` (cineGesture.js:512), a jab for each number, the hand up before his face (the hands are blocks: no finger-by-finger rig, the jab is the count);
// then, on "He is a genius", he comes up off his knees (the kneel's pose blended back to his stand over .9 s, as it was blended in) and takes three steps (cineGait's route) to stand between the throne and Galen
const BSTAND = M(7.6, 29.4, 0); BSTAND.yaw = yawTo(BSTAND, SEAT);
const T_UP = E.BG + .25, T_UP1 = T_UP + .9;
const wB = route([[T_UP1, BMARK.x, BMARK.z, { yaw: BMARK.yaw }], [T_UP1 + 1.3, BSTAND.x, BSTAND.z], [T_UP1 + 1.7, BSTAND.x, BSTAND.z, { yaw: BSTAND.yaw }]], { leg: bors });
const pBo = G.perform(bors);
{ const sy = BMARK.yaw, fwd = V(-sin(sy), 0, -cos(sy)), rgt = V(cos(sy), 0, -sin(sy)), up = V(BMARK.x, NAVE + 1.95, BMARK.z).addScaledVector(fwd, .5).addScaledVector(rgt, .2);
  ['cnt1', 'cnt2', 'cnt3', 'cnt4', 'cnt5'].forEach(n => pBo.add(SH[n] - .5, G.point(bors, { side: 'R', at: up.clone(), hold: 10, jab: true, extend: .95, lean: .04, tempo: 1.25 }))); }
function borsAt(t) {
  if (t >= T_UP1 + 1e-6) { const w = wB(t); act(bors, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: NAVE }, t, { ...idle.bors(t), y: NAVE }); return; }
  const k = lin(t, E.BP - .95, E.BP - .25), st = { ...REST, ...idle.bors(t), x: BMARK.x, z: BMARK.z, yaw: BMARK.yaw, y: NAVE };
  const kn = kneelLive(t); let p = k >= 1 ? kn : k <= 0 ? st : A.blendPose(st, kn, smoothK(k), bors);
  if (t >= T_UP) p = A.blendPose(kn, st, smoothK(lin(t, T_UP, T_UP1)), bors);
  const r = A.resolve(bors, {}, p), y = r.q.y ?? NAVE;
  act(bors, { x: r.x, z: r.z, yaw: r.yaw, y }, t, pBo.pose(t, { x: r.x, z: r.z, yaw: r.yaw }, { ...r.q, y }));
}

// ================================================================== Galen's chain (INVENTIONS I9-3, P-1): nine thick iron links (the game's chain.png colours) between two iron cuffs on his wrists, .7 m long and sagging; at the cut the two ends drop and hang
// from the wrists and the middle three fall to the stone, bounce once and two of them skitter away (a small fixed-step fall, the same every frame it is asked for)
const iron = new T.MeshStandardMaterial({ color: 0xa4aab6, metalness: .45, roughness: .35 }), cuffMat = new T.MeshStandardMaterial({ color: 0x6b717c, metalness: .5, roughness: .4 });
const N_LINK = 9, links = Array.from({ length: N_LINK }, () => { const m = new T.Mesh(new T.BoxGeometry(.09, .05, .16), iron); m.castShadow = true; scene.add(m); return m; });
const cuffs = [0, 1].map(() => { const m = new T.Mesh(new T.BoxGeometry(.14, .06, .14), cuffMat); m.castShadow = true; scene.add(m); return m; });
const FLOOR = NAVE + .03, FREE = [3, 4, 5], FALLEN = {};
const linkAt = (a, b, i) => { const u = i / (N_LINK - 1), pos = a.clone().lerp(b, u); pos.y -= .17 * 4 * u * (1 - u); return pos; };
function simulate() {                                                                  // the free links, from the chain as it was at the cut
  galenAt(E.CUT); galen.updateMatrixWorld(true); const a = handOf(galen, 'L'), b = handOf(galen, 'R'), dt = 1 / 120, out = {};
  FREE.forEach((i, k) => { const p = linkAt(a, b, i), v = V((i - 4) * .7 + (k === 0 ? -.5 : k === 2 ? .6 : .1), .9 + .3 * k, (k - 1) * .35), ax = V(.3, 1, .2).normalize(), rot = [0, i * 1.3, 0], spin = V(5 + k * 3, 0, 4 - k * 2), trace = [];
    const skit = k !== 1; let rest = false, bounced = false;
    for (let n = 0; n <= 360; n++) { trace.push([p.x, p.y, p.z, rot[0], rot[1], rot[2]]);
      v.y -= 9.8 * dt; p.addScaledVector(v, dt); rot[0] += spin.x * dt; rot[2] += spin.z * dt;
      if (p.y <= FLOOR) { p.y = FLOOR; if (v.y < -.4 && !bounced) { v.y *= -.28; bounced = true; v.x *= skit ? 1.1 : .6; v.z *= skit ? 1.1 : .6; } else { v.y = 0; const f = Math.exp(-(skit ? 2.2 : 7) * dt); v.x *= f; v.z *= f; spin.multiplyScalar(Math.exp(-9 * dt)); } } }
    out[i] = trace; });
  galenAt(0); return out;
}
function chainAt(t) {
  galen.updateMatrixWorld(true);
  const a = handOf(galen, 'L'), b = handOf(galen, 'R'), dt = t - E.CUT, e = lin(dt, 0, .22), mid = a.clone().lerp(b, .5);
  cuffs[0].position.copy(a).add(V(0, .02, 0)); cuffs[1].position.copy(b).add(V(0, .02, 0)); cuffs.forEach(c => c.rotation.y = galen.rotation.y);
  const dir = b.clone().sub(a).setY(0).normalize();
  if (dt >= 0 && !FALLEN.t) { Object.assign(FALLEN, simulate()); FALLEN.t = 1; }
  links.forEach((m, i) => {
    if (dt < 0) { const pos = linkAt(a, b, i); m.position.copy(pos); m.rotation.set(0, galen.rotation.y + PI / 2, 0); m.lookAt(pos.clone().add(dir)); if (i % 2) m.rotateZ(PI / 2); return; }
    if (FREE.includes(i)) { const tr = FALLEN[i], k = Math.min(tr.length - 1, Math.round(dt * 120)), q = tr[k]; m.position.set(q[0], q[1], q[2]); m.rotation.set(q[3], q[4], q[5]); return; }
    const left = i < FREE[0], h = left ? a : b, k = left ? FREE[0] - 1 - i : i - FREE.at(-1) - 1, hang = h.clone().add(V(Math.sin(t * 7) * .01 * (k + 1) * (1 - e) , -.08 * (k + 1) * (.5 + e / 2) - .03, 0)), taut = linkAt(a, b, i);
    m.position.copy(taut.lerp(hang, e)); m.rotation.set(0, 0, 0); m.lookAt(m.position.clone().add(V(0, -1, 0).lerp(dir, 1 - e))); if (i % 2) m.rotateZ(PI / 2);
  });
}

// ================================================================== the scene's bodies
// the brazier's warmth on the chain for the insert: the hall's braziers stand far from the wrists, so for the one close shot a small warm light (the brazier's colour) lies over the links
const cutLight = new T.PointLight(0xffa860, 0, 3.2, 1.5); scene.add(cutLight);
function bodies(t) {
  haldorAt(t); borsAt(t); galenAt(t); guards.forEach((_, i) => guardAt(i, t)); vegAt(t); chainAt(t);
  const inCut = t >= S_CUTIN && t < S_CUTIN + 1.35; cutLight.intensity = inCut ? +(QP.get('li') ?? 7) : 0;
  if (inCut) { const m = handOf(galen, 'L').lerp(handOf(galen, 'R'), .5); cutLight.position.set(m.x, m.y + .55, m.z); }
  sets.update(t);
}

// ================================================================== faces (facial-acting: S4 contempt and joy, S6 and S9 the two of different rank, the twitch)
const actors = { haldor, bors, galen, chef, guard0: guards[0], guard1: guards[1], galenF: AC.galen, haldorF: AC.haldor, ...Object.fromEntries(WC.list.map(f => [f.name, f])) };
const WINK = { lidU: .25, wink: 1, browAsym: .5, browY: -.1, smirk: .2 };            // (the twitch: INVENTIONS I7-1's `wink` channel, held for a few frames)
const toHal = () => headOf(haldor), toGal = () => headOf(galen), toBor = () => headOf(bors), toChef = () => headOf(chef), toDent = () => belt();
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'smile', bors: 'resolve', galen: 'calm', chef: 'fear', guard0: 'neutral', guard1: 'neutral', ...AF.opening, ...WY.opening },
  beats: [
    ...AF.beats, ...WY.beats,
    { who: 'bors', t: E.BF, emotion: 'resolve', amount: .85, look: toHal }, { who: 'galen', t: E.BF + 1.0, emotion: 'listening', amount: .5, look: toBor },
    { who: 'bors', t: E.BG, emotion: 'fury', amount: .65, look: toHal }, { who: 'bors', t: SH.gkeep - .1, emotion: 'fury', amount: 1, look: toHal },
    { who: 'haldor', t: SH.stand, emotion: 'surprise', amount: .35, look: toBor }, { who: 'haldor', t: SH.ghal, emotion: 'alarm', amount: .5, look: toBor }, { who: 'haldor', t: SH.gkeep, emotion: 'doubt', amount: .65, look: toBor },
    { who: 'galen', t: SH.stand + 1.0, emotion: 'surprise', amount: .35, look: toBor },
    { who: 'haldor', t: .6, emotion: 'smile', amount: .55, look: toDent },
    { who: 'chef', t: .3, emotion: 'fear', amount: .45, look: () => sets.brine },
    { who: 'galen', t: 3.0, emotion: 'calm', amount: .4, look: toHal },
    { who: 'haldor', t: SH.buckle + .1, emotion: 'joy', amount: .45, look: toDent },
    { who: 'galen', t: SH.wince, emotion: 'pain', amount: .4, look: toDent },
    { who: 'galen', t: SH.wince + 1.2, emotion: 'calm', amount: .3, look: toHal },
    { who: 'haldor', t: E.HP + .3, emotion: 'fury', amount: .55, look: toGal },
    { who: 'haldor', t: E.HP + 2.0, emotion: 'contempt', amount: .6, look: toGal },   // (rule 15: at 2.0, not 2.8: the cut to `arrest` is at 2.7 now)
    { who: 'galen', t: SH.arrest - .2, emotion: 'calm', amount: .5 }, { who: 'guard0', t: SH.arrest - .2, emotion: 'resolve', amount: .5 }, { who: 'guard1', t: SH.arrest - .2, emotion: 'resolve', amount: .45 },   // (B-29: the gloat on "We've caught the archer from the ambush")
    { who: 'haldor', t: E.TAP, emotion: 'contempt', amount: .75, look: toDent },
    { who: 'bors', t: E.BP - 1.2, emotion: 'alarm', amount: .55, look: toHal },
    { who: 'bors', t: E.BP + .3, emotion: 'resolve', amount: .75, look: toHal },
    { who: 'haldor', t: E.BP + .5, emotion: 'doubt', amount: .45, look: toBor },
    { who: 'galen', t: E.BP + 3.5, emotion: 'listening', amount: .5, look: toBor },
    { who: 'galen', t: E.GS - .2, emotion: 'resolve', amount: .35, look: toHal },
    { who: 'haldor', t: E.GS + 1.8, emotion: 'doubt', amount: .55, look: toGal },
    { who: 'haldor', t: E.TW - .2, emotion: 'fury', amount: .35, look: toGal },
    { who: 'haldor', t: E.TW, emotion: WINK, look: toGal },
    { who: 'haldor', t: E.TW + .45, emotion: 'fury', amount: .4, look: toGal },
    { who: 'haldor', t: E.HF - .25, emotion: 'joy', amount: 1, look: toGal },
    { who: 'bors', t: E.HF, emotion: 'surprise', amount: .6, look: toHal },
    { who: 'galen', t: E.HF + .6, emotion: 'surprise', amount: .5, look: toHal },
    { who: 'haldor', t: E.ARR, emotion: 'joy', amount: .8, look: toGal },
    { who: 'galen', t: E.ARR - .2, emotion: 'alarm', amount: .4, look: () => headOf(haldor) },
    { who: 'galen', t: E.CUT + .5, emotion: 'surprise', amount: .6, look: () => handOf(galen, 'L') },
    { who: 'galen', t: E.CUT + 2.2, emotion: 'contempt', amount: .3, look: toHal },
    { who: 'haldor', t: E.CUT + 1.0, emotion: 'joy', amount: .9, look: toGal },
    { who: 'chef', t: SH.soup, emotion: 'doubt', amount: .6, look: toHal },
    { who: 'chef', t: E.CS + 1.0, emotion: 'grief', amount: .55, look: () => sets.brine },
  ],
  lines: [{ ...LINES[0], to: 'galen', emotion: 'fury', amount: .6, after: 'contempt' }, { ...LINES[1], to: 'haldor', emotion: 'resolve', amount: .8, after: 'resolve' }, { ...LINES[2], to: 'haldor', emotion: 'resolve', amount: .75, after: 'resolve' }, { ...LINES[3], to: 'haldor', emotion: 'fury', amount: .8, after: 'resolve' },
    { ...LINES[4], to: 'haldor', emotion: 'calm', amount: .3, after: 'calm' }, { ...LINES[5], to: 'galen', emotion: 'joy', amount: 1, after: 'joy' }, { ...LINES[6], to: 'haldor', emotion: 'grief', amount: .55, after: 'grief' }] });
const FACES = { ...AF.faces, arrest: ['galen', 'guard0', 'guard1'], wide: ['haldor', 'galen', 'chef'], chef: ['chef'], buckle: ['haldor'], wince: ['galen'], pickle: ['haldor'], pickle2: ['galen', 'bors', 'guard0', 'guard1'], pickle3: ['haldor'], plea: ['bors'], plea2: ['bors', 'galen'], cnt1: ['bors'], cnt2: ['bors'], cnt3: ['bors'], cnt4: ['bors'], cnt5: ['bors'], stand: ['bors', 'haldor'], gcu: ['bors'], ghal: ['haldor'], gkeep: ['bors'], ...WY.faces, six: ['galen'], twitch: ['haldor'],
  laugh: ['haldor', 'galen'], run: ['haldor'], cutin: ['galen', 'haldor'], cut: ['haldor', 'galen'], pm: ['haldor', 'galen'], soup: ['chef'] };
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); }

// ================================================================== the scene, shot by shot
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const AR = makeArrest({ scene: stage.scene, at, act, W2, P, galen, guards, shields, S0: SH.arrest, len: 1.5, REST, upper, pGa, FPS });   // (rule 15: clip09/arrest.js)
// (B-48 round 2) the two hall flashes (the seal, the scrolls) are in the hall itself: its own people and props are hidden for the shot, shown again after
const REAL = [haldor, bors, galen, chef, ...guards];
const hideReal = on => { for (const f of REAL) f.visible = !on; for (const o of [...links, ...cuffs, ...veg, ...spare]) if (on) o.visible = false; if (!on) { links.forEach(o => { o.visible = true; }); cuffs.forEach(o => { o.visible = true; }); } };
const directors = { keep: t => { const n = shotAt(t).name; hideReal(false); bodies(t); if (WY.hall.has(n)) hideReal(true); if (n === 'arrest') { AR.pose(t); chainAt(t); } else AR.off(); if (FL.has(n)) AF.pose(t); else AF.off(); if (WYS.has(n)) WY.pose(n, t); else WY.off(); applyFaces(t, FACES[n] ?? []); } };

// ================================================================== the lenses (camera-shots: a move on every hold; focus on the face)
// ================================================================== the lenses. The skills fix of 2026-12-14 (the user's B-21; AUDIT.md group B, G-2: this clip's lenses were typed in the hall's coordinates, focused by a typed
// f-stop on the head's middle every frame, the rest at f/8). Now the camera skill's way, as clips 12 and 16 do it (clip16.js:482-498): frameFor solves each lens on the figures as they stand at the beat (the kind gives
// the size, the height, the angle of view); a hold is pushed in from its first frame (8 % a second on a close-up, 9 % on a two-shot, 2-4 % on a wide); a man who moves is followed by framedShot's keys
// (skillTests/cameraShotsFilm.js:336); one face in focus is the look rig's (its subject's eyes: no lens of our own), two are twoSharp's (skillTests/cameraShotsFight.js:210), three to five fewSharp's; impactCam on the blow
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); bodies(t); } return c(t, k); }; };
const framed = (subj, t0, o, { from = t0, rate = .08, arc = 0 } = {}) => lazy(() => { bodies(t0); const q = frameFor(typeof subj === 'function' ? subj() : subj, o); return pushIn(() => ({ pos: q.pos.clone(), look: q.look.clone(), fov: q.fov, roll: q.roll ?? 0 }), { from, rate, arc }); });
const followed = (subj, keys, rate = 0) => lazy(() => { const c = framedShot({ pose: t => bodies(t), subject: subj, keys }); return rate ? pushIn(c, { from: keys[0].t, rate }) : c; });
const few = (cam, figs, behind = 4) => (t, k) => Camera.fewSharp(cam(t, k), figs.map(headOf), { behind });
const CU = o => ({ ...shotKind('closeUp'), tilt: 0, fov: 27, height: 'eye', ...o });                    // (the close-up's kind, level: a talk scene, not the trailer's tilted hero)
const TWO = o => ({ ...shotKind('twoShot'), ...o });
const chainAt_ = () => { galenAt(E.CUT); return handOf(galen, 'L').lerp(handOf(galen, 'R'), .5); };
const CUT_HIT = (() => { const m = chainAt_(); return [{ t: E.CUT, weight: 3, at: [m.x, m.y, m.z], dir: [0, -1, 0], felt: true }]; })();
const CAMS = {
  // Galen hauled in between the guards: followed from his front-left, whole, the chef at his cauldron in it; the three sharp (FACIAL_ACTING S5's faces to the lens)
  wide: few(framed([galen, chef, haldor], 3.0, { size: .3, side: 'front', facing: 1.26, height: 'high', fov: 50 }, { from: SH.wide, rate: .02 }), [galen, chef, haldor], 4),   // (the hall from its south-west corner, high, as it was: the three in it; following Galen in had the guards across the lens)
  chef: framed(chef, SH.chef + .5, CU({ size: 1.15, side: 'frontLeft', also: [haldor] }), { rate: .08 }),
  buckle: framed(haldor, SH.buckle + .5, CU({ size: 1.2, side: 'frontLeft' }), { rate: .08 }),
  wince: framed(galen, SH.wince + .4, CU({ size: 1.5, side: 'frontLeft' }), { rate: .08 }),
  pickle: framed(haldor, SH.pickle + .5, CU({ size: 1.55, side: 'frontLeft' }), { rate: .08 }),
  // arrest (rule 15): side-on to the hand-over at the gate (clip09/arrest.js); Galen, the two guards and the near shield man sharp
  arrest: few(AR.cam, [galen, ...guards, shields[1]], 4),
  pickle2: few(framed([galen, bors], SH.pickle2 + .5, TWO({ size: .8, side: 'frontLeft', height: 'high', fov: 40 }), { rate: .04 }), [galen, bors, ...guards], 4),   // (high, as from the throne: at the chest the dais's 2 m front stood across the lower frame)
  loose7: AF.cams.loose7, hit7: AF.cams.hit7,   // (B-28: the archer's shot's own lenses, ARCHERY S2 slow and hit2, at their own scene times: clip09/arrow.js)
  pickle3: framed(haldor, SH.pickle3 + .5, CU({ size: 1.15, side: 'frontLeft' }), { rate: .06 }),
  plea: framed(bors, SH.plea + .5, CU({ size: 1.7, side: 'frontRight' }), { rate: .08 }),
  // FACIAL_ACTING S6's pair two-shot (skillTests/facialActingFilm.js:306-309): Bors's face as he pleads, Galen beside him, both sharp (twoSharp); it was 6.6 s of the kneeling man's back at f/8
  plea2: twoSharp(framed(bors, SH.plea2 + .5, TWO({ size: 1.0, side: 'frontRight', height: 'chest', also: [galen] }), { rate: .05 }), bors, galen),
  // (B-48) the count: Bors kneeling, his hand up before his face, a jab a number (ARM point); then the rise and the steps; then the genius (close-ups as plea's)
  ...Object.fromEntries(['cnt1', 'cnt2', 'cnt3', 'cnt4', 'cnt5'].map(n => [n, framed(bors, SH[n] + .3, CU({ size: .8, side: 'frontRight', height: 'chest', fov: 36 }), { from: SH[n], rate: .05 })])),
  stand: (() => { let c = null; return (t, k) => { c ??= pushIn(() => ({ pos: P(8.4, NAVE + 1.7, 34.2), look: P(7.9, NAVE + 1.4, 29.6), fov: 40, roll: 0 }), { from: SH.stand, rate: .05 }); return c(t, k); }; })(),   // (placed from the nave's south side: the first frames' followed lens stood in the hall's wall)
  gcu: framed(bors, SH.gcu + .5, CU({ size: 1.6, side: 'frontLeft' }), { from: SH.gcu, rate: .07 }),
  ghal: framed(haldor, SH.ghal + .5, CU({ size: 1.3, side: 'frontRight' }), { from: SH.ghal, rate: .06 }),
  gkeep: framed(bors, SH.gkeep + .3, CU({ size: 1.9, side: 'front' }), { from: SH.gkeep, rate: .12 }),
  ...WY.cams,
  six: framed(galen, SH.six + .5, CU({ size: 1.5, side: 'front' }), { rate: .08 }),
  twitch: framed(haldor, SH.twitch + .5, CU({ size: 1.6, side: 'front' }), { rate: .08 }),
  // BODY_ACTING S4: a lens that holds the whole leap, followed through its keys: seated and laughing, at the top of the arc, down and up on the dais's front
  laugh: followed(haldor, [{ t: SH.laugh + .4, size: .5, side: 'frontRight', height: 'waist', fov: 40 }, { t: LEAP.contact - 7 / FPS, at: LEAP.takeoff, size: .45, side: 'frontRight', height: 'waist', fov: 40 }, { t: LEAP.end, size: .5, side: 'frontRight', height: 'waist', fov: 40 }]),
  run: few(followed(haldor, [{ t: SH.run + .1, size: .55, side: 'left', height: 'eye', fov: 40 }, { t: E.ARR, size: .6, side: 'left', height: 'eye', fov: 40, also: [galen] }]), [haldor, galen], 4),   // (from his left, the south: on his right the north guard stood where the lens did)
  // the insert is the chain itself: the camera above it, a little to one side, looking down on the links between the cuffs (no face in the frame, the floor behind), the blade coming in from Haldor's side
  // cutin (B-28, row 2): BODY_ACTING VI's lens on the lift (bodyActingMoves.js:553: knee height, fov 48, the weapon inside, tilt -6, margin .075, two frames after the top), from his front-left (side -45: from his left, the lifted left arm hid his face, 2026-12-14 frames)
  // (the insert above the chain it replaces could not hold an overhead: the blade came down through its lens), Galen and the chain inside; impactCam on the blade's meeting the chain
  cutin: impactCam(twoSharp(framed(haldor, E.CUT - .2, { size: .6, side: -45, height: 'knee', fov: 48, weapon: 1, tilt: -6, margin: .075, also: [galen] }, { from: SH.cutin, rate: .03 }), haldor, galen), CUT_HIT),
  // the two after the blow, both sharp; impactCam on the blade's meeting the chain (CAMERA_SHOTS S10, skillTests/cameraShotsFight.js:211-213) in the insert above and here
  cut: twoSharp(impactCam(framed([haldor, galen], SH.cut + .3, TWO({ size: 1.0, side: 'front', facing: 0, height: 'chest' }), { rate: .09 }), CUT_HIT), haldor, galen),
  pm: twoSharp(framed(haldor, SH.pm + .5, TWO({ size: 1.2, side: 'frontRight', height: 'chest', also: [galen] }), { rate: .06 }), haldor, galen),   // (from Haldor's front-left, Galen's shoulder in it: Haldor's face as he names him; from the pair's side his back was to the lens)
  soup: (() => { let c = null; return (t, k) => { if (!c) { bodies(SH.soup + .5); const h = headOf(chef), d = V(-sin(CTURN), 0, -cos(CTURN)), sd = V(cos(CTURN), 0, -sin(CTURN)); c = pushIn(() => ({ pos: h.clone().addScaledVector(d, 2.0).addScaledVector(sd, .35).add(V(0, .08, 0)), look: h.clone().add(V(0, -.04, 0)), fov: 30 }), { from: SH.soup, rate: .08 }); bodies(t); } return c(t, k); }; })(),   // (a close-up laid off his face as he turns from the brine; the rig focuses on his eyes)
};
CAMS.cutin = impactCam(CAMS.cutin, CUT_HIT);
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => CAMS[shot.name](t, k) }));   // (no f/8 and no typed f-stop: a lens without its own is focused by the look rig on its subject's face)
const SUBJ = { cnt1: bors, cnt2: bors, cnt3: bors, cnt4: bors, cnt5: bors, stand: bors, gcu: bors, ghal: haldor, gkeep: bors, ...WY.subject, arrest: [galen, ...guards], loose7: AC.galen, hit7: AC.haldor, wide: [galen, chef, haldor], chef: chef, buckle: haldor, wince: galen, pickle: haldor, pickle2: [galen, bors], pickle3: haldor, plea: bors, plea2: [bors, galen], six: galen, twitch: haldor, laugh: haldor, run: haldor, cutin: [galen, haldor], cut: [haldor, galen], pm: [haldor, galen], soup: chef };
const litShots = sets.night.rig.shots(shots.map(sh => ({ ...sh, look: WYS.has(sh.name) && !WY.hall.has(sh.name) ? { name: 'natural', subject: SUBJ[sh.name], sources: [] } : FL.has(sh.name) ? { name: 'natural', subject: SUBJ[sh.name], sources: [] } : (sh.name === 'run' ? { ...sets.night.look({ subject: SUBJ[sh.name], close: false }), bloom: { strength: .1, radius: .5, threshold: 1.15 } } : sets.night.look({ subject: SUBJ[sh.name], close: ['wince', 'pickle', 'plea', 'six', 'twitch', 'soup', 'cnt1', 'cnt2', 'cnt3', 'cnt4', 'cnt5', 'gcu', 'ghal', 'gkeep'].includes(sh.name) })) })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 909, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => { const n = shotAt(t).name; sets.light(site, t, FL.has(n), WYS.has(n) && !WY.hall.has(n) ? WY.key[n] : null); }, directors, soundtrack, wavBase64, reset() {} });
Object.assign(window.pilot, { solidsAllow: [], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { AF, AC, stage, at, KPOSE, chainAt, handOf, headOf, sets, haldor, bors, galen, chef, guards, hHaldorAt: haldorAt, stand, HS, perfH, SEAT, SPRAWL, CRH, links, veg, cyc, belt, poseAt: t => directors.keep(t) } });
