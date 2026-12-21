import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
const lin = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));   // 0 before a, 1 after b, straight between (cineGait's `ramp` is a speed profile over [0,1], not this: it made the twist and the pull-out's fov constant, fixed 2026-12-10)
import * as Camera from '../../../cineCrowdShots.js';
import { twoSharp, pushIn, frameFor, framedShot, snapZoom, travelCam } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import * as A from '../../../cineActing.js';
import * as R from '../../../cineRide.js';
import * as AR from '../../../cineArchery.js';
import * as G from '../../../cineGesture.js';
import { archerShot, createArrowTrail } from '../../../cineArcherShot.js';
import { impactCam } from '../../../cineCamera.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { createModelArmy } from '../../../cineArmy.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import { makeUnit } from '../../../cineArmyBattle.js';
import { poseFigure } from '../../../ironFigure.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as EC from '../cast.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets, F } from './clip07/sets.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS, SA, TM, STOP, HOLD, DIST, AFTER, J, haBackKeys } from './clip07/timeline.js';
import { MIX, makeSound } from './clip07/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 7 (I.6-I.7, "The Ambush and the Stage Death"), the speed process, 2026-12-10. Every moment is its skill's: Galen's walks cineGait's route (robeWalking: his long robe); the bow handed over is
// body-acting's give and take (cineGesture) on the archery kit's bow; the draw, the release, the slow motion and the arrival are CAMERA_SHOTS S17's archerShot through the archery kit's shooter (the arrow ends
// IN the buckle: ARCHERY S4 `stick`); the riders are horse-riding's (createMount; S5's skids for Bors's sliding stop, getOff for the slide down; S6 unseat for the fall over the croup: the army-rush-battle
// S11 throw); Haldor's pat on the buckle and the back of his hand across his lips are cineGesture's handOn and wipe; his faces are facial-acting's (fear, then the wink: INVENTIONS I7-1, the `wink` channel).
// Nothing here types an arm angle or drives a pose by a loop; the horse's graze is the game's own (horseBehavior.js: head.rotation.x = .9 sin(min(1, grazeTime) pi / 2)).
const sets = await makeSets();
const { stage, scene, atL, atJ } = sets;
const { PI, sin, cos, hypot, atan2, min, max } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const EAST = -PI / 2, WEST = PI / 2;
const GY = F, LEDGE = GY + J.SHELF;     // the stand height of the roads, and of Galen's shelf on the south wall (clip07/sets.js ambushPocket; round 02: it was the north wall's ledge at 13)
const juraMid = x => 6 * sin(x / 30);

// ================================================================== the cast (cast.html's figures, made by the same calls)
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [galen, jasper, haldor, bors, luArcher, ...feet] = await Promise.all([
  ...['galen', 'jasper', 'haldor', 'bors', 'luArcher0'].map(id => K.makeFigure(id, { name: id })),
  ...[0].map(k => copy('luSwordsman0', () => EC.luSwordsman(k), `foot${k}`)),     // (2026-12-11, draws: one template for the column, as clip 12)
]);
K.robeWalking(galen);
const HANDS_OFF = ['sword', 'weapon', 'shield', 'mace', 'stick', 'staff', 'spear'];
for (const f of [jasper, haldor, bors, galen]) for (const k of HANDS_OFF) if (f.props?.[k]) f.props[k].visible = false; // (nothing in a hand but the reins, the bow and the berries)
galen.props.bow?.removeFromParent();   // (the cast page's bow: Galen holds the archery kit's own, the Luvale archer's, handed to him)
for (const f of [haldor, bors, jasper]) f.userData.hold = null;
// (round 02 fix, M7: a fistful, out of the fist. At 0.15 m the sprite was inside it: the critics saw an empty fist)
const berries = await createMinecraftSword(haldor.handR, 'sweet_berries', { length: .26 }); berries.rotation.x = PI; berries.visible = false;   // (the item's sprite stands on the hand's +Y, up its forearm: turned over, it comes out of the fist)
 haldor.props.berries = berries;
// the berries' juice on his lips (INVENTIONS I7-2): three thin red pieces laid over the mouth of his face, hidden until the back of his hand has crossed it
const stain = new T.Group(); stain.visible = false;
{ const m = haldor.face.acting.mouthPoint(), px = haldor.face.acting.px, mat = new T.MeshBasicMaterial({ color: 0x9b1030 });
  for (const [w, h, dx, dy, dz] of [[3.2, 1.2, 0, 0, .006], [1.3, 1.0, 1.9, -.7, .007], [1.0, .9, -2.0, -.8, .008]]) { const b = new T.Mesh(new T.BoxGeometry(w * px, h * px, .003), mat); b.position.set(m.x + dx * px, m.y + dy * px, m.z - dz); stain.add(b); }
  haldor.face.group.add(stain); }
const cast = [galen, jasper, haldor, bors, luArcher];
const story = { id: 'broken-blocks-2-clip07', subsEndAtCut: true, title: '莒', englishTitle: 'The Ambush', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.draw + .5, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };

// ================================================================== the horses (S3: the game's horse at 1.68)
const horse = (name, coat) => { const h = R.createRideHorse({ name, coat, size: 1.68 }); scene.add(h); return h; };
const hJa = horse('hJasper', 'creamy'), hHa = horse('hHaldor', 'white'), hBo = horse('hBors', 'brown');
const keysAt = (at, pts, v, t0) => { let t = t0; return pts.map(([x, z], i) => { if (i) t += hypot(x - pts[i - 1][0], z - pts[i - 1][1]) / v; const [wx, , wz] = at(x, GY, z); return [t, wx, wz]; }); };
const trackOf = (beast, keys, yaw0, o = {}) => R.ridePath(keys, { horse: beast, groundAt: () => GY, yaw0, ...o });

// ---- Luvale: Jasper's party halts on the verge (z 4.2) while the column marches by on the road (z -3..3); Galen walks up from the west, the archer stands to hand him the bow
// (round 02 fix, both critics: the archer stood 1.2 m from Galen, square between him and Jasper; their heads rolled to meet over the bow, and every lens on Galen's words had the archer's head or
// Galen's back in it. The archer now stands 1.6 m off his left front (ARM_ACTING G7's spacing), clear of the line from Galen to Jasper, and Jasper's horse is turned to face Galen as he comes up)
const JASPER = [36.0, 4.4], ARCH = [32.75, 4.15], GMARK = [31.4, 5.0], MEET = [(31.4 + 32.75) / 2, (5.0 + 4.15) / 2];
const Y_TO_ARCH = atan2(-(ARCH[0] - GMARK[0]), -(ARCH[1] - GMARK[1])), Y_ARCH = atan2(-(GMARK[0] - ARCH[0]), -(GMARK[1] - ARCH[1]));   // Galen turned to the archer; the archer facing Galen
const pJa = trackOf(hJa, [[0, ...atL(JASPER[0], GY, JASPER[1]).filter((_, i) => i !== 1), { stop: true }], [END, ...atL(JASPER[0], GY, JASPER[1]).filter((_, i) => i !== 1)]], WEST);
const rGalenWalk = route([[0, ...atL(26.0, GY, GMARK[1]).filter((_, i) => i !== 1), { yaw: EAST }], [S.ask - .6, ...atL(GMARK[0], GY, GMARK[1]).filter((_, i) => i !== 1), { yaw: EAST }],
  [E.GIVE - .9, ...atL(GMARK[0], GY, GMARK[1]).filter((_, i) => i !== 1), { yaw: EAST }], [E.GIVE - .2, ...atL(GMARK[0], GY, GMARK[1]).filter((_, i) => i !== 1), { yaw: Y_TO_ARCH }]], { leg: galen, turnTime: .7 });   // (he turns to the archer on "let me borrow a bow": stepped, cineGait's turn)
const [mx, , mz] = atL(MEET[0], GY, MEET[1]);
const MEETP = V(mx, GY + 1.22, mz);

// ---- Jura: Haldor south of the road's middle, Bors north and a length behind; the pair at the gallop, Haldor to be struck at HIT_X
const HIT_S = TM.release + TM.flight, { OFF_H, OFF_B, BACK } = J;                 // scene time of the arrival; the lanes (timeline.js J)
const XH = s => E.HIT_X + E.V_PRE * (s - HIT_S);
const RX = []; for (let x = -94; x <= 95; x += 4) RX.push(x);
const juraKeys = (off, back, upto = 1e9) => RX.filter(x => x <= upto).map(x => { const xs = x - back, [wx, , wz] = atJ(xs, GY, juraMid(xs) + off); return [HIT_S + (x - E.HIT_X) / E.V_PRE, wx, wz]; });
// Haldor's horse to the arrival and a little past it (the unseat is read on this), then its own wandering; Bors's to the brake, the sliding stop, and a halt
const preKeys = juraKeys(OFF_H, 0, E.HIT_X + 12);
const pHaPre = trackOf(hHa, preKeys, EAST);
const tBrake = HIT_S + .3, xBr = XH(tBrake) - BACK;
const stopKeys = [[tBrake + 1.45, ...atJ(xBr + 10.2, GY, juraMid(xBr + 10.2) + OFF_B).filter((_, i) => i !== 1), { stop: true }], [END + 30, ...atJ(xBr + 10.2, GY, juraMid(xBr + 10.2) + OFF_B).filter((_, i) => i !== 1)]];
const pBo = trackOf(hBo, [...juraKeys(OFF_B, BACK, xBr + BACK - 1), [tBrake, ...atJ(xBr, GY, juraMid(xBr) + OFF_B).filter((_, i) => i !== 1)], ...stopKeys], EAST, { skids: [[tBrake + .55, tBrake + 1.45]] });

// ================================================================== the riders on them (createMount: seat, the reins in the left fist)
let tNow = 0;                                                     // (the scene's time: the film's until the archer's shot cuts to the slow motion)
const pH = G.perform(haldor);
const put = (f, P) => q => { const { x, z, yaw, ...rest } = q; act(f, { x, z, yaw }, tNow, P ? P.pose(tNow, { x, z, yaw }, rest) : rest); };
const mHa = R.createMount(hHa, haldor, put(haldor, pH)), mBo = R.createMount(hBo, bors, put(bors, null)), mJa = R.createMount(hJa, jasper, q => { const { x, z, yaw, ...rest } = q; act(jasper, { x, z, yaw }, tNow, rest); });
// Haldor's pat on the buckle (handOn on his own belt), the stage death's hand to the mouth (wipe): each is cineGesture's, its marks read back
const patM = pH.add(E.PAT, G.handOn(haldor, { side: 'R', of: haldor, spot: 'belt', hold: 34, pats: 2, lean: .02 }));
const T_TWIST = E.HA + .3, T_UNTWIST = HIT_S + .2;
const sm = (a, b, t) => { const u = lin(t, a, b); return u * u * (3 - 2 * u); };
const twistOf = s => lin(s, T_TWIST, T_TWIST + .7) * (1 - sm(S.draw, HIT_S - .1, s));   // (round 02 fix, M5: he turns back to the road while the bow is drawn, unseen; it was undone in 2 frames as the arrow landed. The struck body waits for the blow: ARCHERY S2)
const seatHa = s => ({ hands: 'left', extra: { twist: 1.05 * twistOf(s), headYaw: .35 * twistOf(s) } });
// the fall over the croup (S6: 'back' = a heavy blow from the front: he leaves the saddle on the hit, over the croup)
const fall = R.unseat(hHa, haldor, pHaPre, { at: HIT_S, kind: 'back', groundAt: () => GY, seat: seatHa(HIT_S) });
const REST_S = fall.rest, LAND_S = fall.land;                     // he lies from here (scene time); he lands on his back
console.info(`[clip 7] he lands ${(LAND_S - HIT_S).toFixed(2)} s after the arrow (timeline.js E.LAND ${E.LAND}), lies from ${(REST_S - HIT_S).toFixed(2)} s`);
const lyingAt = fall.spot;
// Haldor's horse runs on, circles at the end of the road, trots back and walks the last of it to stand at his head (to graze there)
const X0 = E.HIT_X, laneZ = (x, off) => atJ(x, GY, juraMid(x) + off).filter((_, i) => i !== 1);
// (round 02 fix, M11-M12: the horse stood with its muzzle 0.6-1 m over and beyond his face. HF is now found from his head as he lies: the muzzle's low corner, with the neck lowered 1.0 rad and the
// skull 0.6 forward (LICK below), is 2.12 m ahead of the horse and 0.26 m to its right (measured on the bundle, round 02): HF puts it on his left cheek, and the front hooves 0.39 m short of his crown)
const HEADBOX = (() => { const q = fall(REST_S + .5); act(haldor, { x: q.x, z: q.z, yaw: q.yaw }, REST_S + .5, pH.pose(REST_S + .5, { x: q.x, z: q.z, yaw: q.yaw }, q)); R.finishFall(haldor, q); haldor.updateMatrixWorld(true); return new T.Box3().setFromObject(haldor.head); })();
const CHEEK = [HEADBOX.min.x + .32, HEADBOX.min.z + .06];
// the stand for a horse that stops facing `yaw` with its muzzle on CHEEK; the path is made once, its stop's heading read, and the stand found again for that heading
const hfFor = yaw => { const f = [-sin(yaw), -cos(yaw)], r = [cos(yaw), -sin(yaw)]; return [CHEEK[0] - 2.08 * f[0] - .25 * r[0], CHEEK[1] - 2.08 * f[1] - .25 * r[1]]; };   // (the muzzle's low corner 2.08 m ahead of the horse and .25 m right, neck and skull as the graze sets them: R/probes/lick.js)
const mkHa = hf => trackOf(hHa, [...preKeys.filter(k => k[0] <= HIT_S + 1.0), ...haBackKeys({ HIT_S, X0, laneZ, HF: hf, OFF_H }), [HIT_S + 40, ...hf]], EAST);
let HF = hfFor(EAST), pHa = mkHa(HF); for (let i = 0; i < 2; i++) { HF = hfFor(pHa.at(HIT_S + 18.5).yaw); pHa = mkHa(HF); }
const tGraze = HIT_S + 17.6;
const LICK = s => .366 - .045 * (.5 + .5 * cos(max(0, s - tGraze - .9) * 7.5));   // the neck's extra lowering (skull -.8): .366 puts the muzzle's low corner on his face (1 cm over its top at the lick's low point), the lick lifts it 5 cm (R/probes/lick.js, round 02)
const dust = A.createDustInstanced(scene, { color: 0xb5663a, max: 900, life: .9, size: 2.4 });
for (const [p, from, to] of [[pHa, HIT_S + 1, HIT_S + 6], [pBo, tBrake - 6, tBrake + 1.5], [pHa, preKeys[0][0], HIT_S]]) for (const e of R.dustEvents(p, { from, to, amount: 1 })) dust.burst({ ...e, color: 0xb5663a });
for (const e of fall.events ?? []) dust.burst({ ...e, color: 0xb5663a });

// ---- Bors: off the stopped horse in a hurry (quickOff: slides down its side and runs on, straight at Haldor) and the stop at his side
const tStopped = tBrake + 1.55;
const over = { x: lyingAt[0] - .45, z: lyingAt[2] + 1.9 };   // (round 02 fix, m6: he stood on Haldor's right hand, and solidsAllow hid it. He comes to a mark 0.75 m clear of it, beside his shoulder)
const mkOff = yaw => R.getOff(hBo, bors, pBo, { at: tStopped, groundAt: () => GY, quick: true, run: { speed: 5.6, yaw } });
const off = (() => { const o = mkOff(WEST), [sx, sz] = o.spot; return mkOff(atan2(-(over.x - sx), -(over.z - sz))); })();
const T_RUN = off.land;                                                                  // scene time his feet reach the ground
const T_BARR = (() => { let best = off.free, bd = 1e9; for (let t = off.free; t < off.free + 8; t += .01) { const p = off.track(t); const d = hypot(p.x - over.x, p.z - over.z); if (d < bd) { bd = d; best = t; } } return best; })();  // scene time he is closest to Haldor's side; he brakes over the half second before it
const stand = off.track(T_BARR), BRAKE = .5, TB0 = T_BARR - BRAKE / 2, TK = TB0 + BRAKE;
// (round 02 fix, M10: he stood 13 s with his arms hanging. He stops, turns to him on the spot (cineGait's stepped turn), and goes down on one knee beside him (body-acting's kneelBeside, its stance
// solved on his mark), and breathes there)
const B_YAW = atan2(-(lyingAt[0] - .75 - stand.x), -(lyingAt[2] - stand.z)), RUN_YAW = (() => { const a = off.track(T_BARR - .3), b = off.track(T_BARR); return atan2(-(b.x - a.x), -(b.z - a.z)); })();
const rTurnB = route([[TK, stand.x, stand.z, { yaw: RUN_YAW }], [TK + .55, stand.x, stand.z, { yaw: B_YAW }]], { leg: bors, turnTime: .55 });
const KNEEL = A.resolve(bors, { x: stand.x, z: stand.z, yaw: B_YAW, y: GY }, A.POSES.kneelBeside), STANDQ = A.resolve(bors, { x: stand.x, z: stand.z, yaw: B_YAW, y: GY }, A.POSES.restStand);
const TKN = TK + .6, KN_D = .5;                                                                          // he goes down from TKN, over KN_D
const borsKneel = (s, up = 0) => { const k = sm(TKN, TKN + KN_D, s) * (1 - up), q = A.blendPose(STANDQ.q, KNEEL.q, k, bors), b = .014 * k;
  return { w: { x: STANDQ.x + (KNEEL.x - STANDQ.x) * k, z: STANDQ.z + (KNEEL.z - STANDQ.z) * k, yaw: B_YAW }, q: { ...q, y: GY, lean: (q.lean ?? 0) + b * sin(s * 1.9), spine: (q.spine ?? 0) + b * .7 * sin(s * 1.3 + 1) } }; };
const wipeM = pH.add(HIT_S + 5.25, G.wipe(haldor, { side: 'R' }));   // (round 02 fix: after the shot of Galen he spotted, on the closer lens `berries2`)
const BERRIES = [REST_S, wipeM.off ?? HIT_S + 7];
// the stage death (round 02 fix, M9: he lay still for 7.8 s). On "Tell... Jura..." his right hand goes up to Bors (cineGesture's point: the arm out to him, the eyes and head after it), held through
// the speech; on "blaaagh" it falls back to the clay and his head with it, and his eyes shut (the faces below). Every move is named by the line: a theatrical death.
const HD_S = HIT_S + (E.HD - AFTER(0)), T_DEATH = HD_S + E.DEATH;
const BORS_CHEST = (() => { const k = borsKneel(TKN + KN_D + .1); act(bors, k.w, TKN + KN_D + .1, k.q); bors.updateMatrixWorld(true); return bors.chest.localToWorld(V(0, .05, 0)); })();
const BORS_FACE = (() => { const k = borsKneel(TKN + KN_D + .1); act(bors, k.w, TKN + KN_D + .1, k.q); return headOf(bors); })();
const T_REACH = 2.25;   // into ha-dying: the hand goes up after the close of his face (on "I'm leaving"), so that it does not come between that lens and his face
const reachM = pH.add(HD_S + T_REACH, G.point(haldor, { side: 'R', at: BORS_FACE, extend: .93, lean: 0, hold: Math.round((E.DEATH - T_REACH) * FPS) - 14 }));   // (up to his friend's face, the arm straight)

// ================================================================== Galen: the walk to the ledge, the stance, the nock, the archer's shot
const READY_CANT = +(new URLSearchParams(location.search).get('readyCant') ?? 40);   // degrees: the low bow's lean (the kit's default is 52: its string stood 2.1 cm in his sleeve's forearm while he nocks; 34 and 42 are clear, 62 is 4.2 cm in: check-film-grips on the bundle with --query=readyCant=)
const kit = AR.createArcher(galen, { hand: 'L', root: scene, cheek: .045, readyCant: READY_CANT * PI / 180, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, ...rest } = q; act(galen, { x, z, yaw, phase, stride, run, y: q.y }, tNow, rest); } });
const bowOf = kit.bow;
// the Luvale archer's own bow is carried the way Galen's is (the archery kit stands it up in the hand: the cast's bow, left as the hand's grip has it, lies along the forearm), then handed over
luArcher.props.bow?.removeFromParent();
const kitA = AR.createArcher(luArcher, { hand: 'L', root: scene, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, ...rest } = q; act(luArcher, { x, z, yaw, phase, stride, run, y: q.y }, tNow, rest); } });
const CARRY = [.02, -.5, .5];
const pG = G.perform(galen), pA = G.perform(luArcher);
G.hold(pG, 0, 'L', { arm: CARRY }); G.hold(pA, 0, 'L', { arm: CARRY });
const giveM = pA.add(E.GIVE, G.give(luArcher, { side: 'L', to: MEETP, wait: 5 })), takeM = pG.add(E.GIVE, G.take(galen, { side: 'L', at: MEETP, off: [0, 0, 0], wait: 5, carry: CARRY }));
// (round 02) he comes along the shelf from its east end to his mark at its lip (already walking at the cut), turns side-on to the road the riders come up, and takes an arrow from the quiver on his back
const LEDGE_FROM = [J.GX + 3.2, J.GD + .8], LEDGE_AT = [J.GX, J.GD];          // Jura's x, and metres in from the road's south edge
const gPos = ([x, d]) => atJ(x, LEDGE, juraMid(x) + 6 + d).filter((_, i) => i !== 1);
const AIMXZ = atJ(E.HIT_X, GY, juraMid(E.HIT_X) + OFF_H);
const sideOn = (from, to) => atan2(to[1] - from.z, -(to[0] - from.x));  // (archeryMoves.js: the bow hand toward the target)
const STANCE = { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] };
const [gx, gz] = gPos(LEDGE_AT), GM = { x: gx, z: gz }, G_YAW = sideOn(GM, [AIMXZ[0], AIMXZ[2]]);
const T_MARK = S.ledge + 1.15, NOCK_T = S.nock;   // (round 02: the archery kit's nocking begins ON the cut to the closer shot `nock`: the walk's last pose and the kit's first are not one pose, and within one shot the bow jumped from his side to his thighs in a frame)
//                   // he is on his mark; he has turned side-on (the route's own turn, .45 s) and his hand goes to the quiver
const rLedge = route([[S.ledge - .6, ...gPos(LEDGE_FROM)], [T_MARK, ...gPos(LEDGE_AT), { yaw: G_YAW }]], { leg: galen });
const gBody = (() => { const Rz = A.resolve(galen, { x: GM.x, z: GM.z, yaw: G_YAW, y: LEDGE }, STANCE); return s => ({ ...Rz.q, x: Rz.x, z: Rz.z, yaw: Rz.yaw, y: LEDGE, lean: .012 * sin(s * 1.7), tilt: .012 * sin(s * 1.3), spine: -.012 * sin(s * 2.3) }); })();

const sstep = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const LIE_LIFT = s => .115 * sstep(HD_S + 3.2, HD_S + 4.0, s) * (1 - sstep(T_DEATH + .25, T_DEATH + .75, s));   // (the death's stretch: from the hand's rise to the arm's fall)
// ---- Jura at a scene time s (the film's t until the slow motion; everything is posed from s, never t)
function haldorAt(s) {
  tNow = s; hHa.visible = haldor.visible = true;
  berries.visible = s >= REST_S - .1 && s < BERRIES[1] + .3; stain.visible = s >= wipeM.on + .1;
  if (s < HIT_S) { hHa.pose(pHaPre.at(s)); mHa.ride(pHaPre.at(s), { path: pHaPre, ...seatHa(s) }); return; }
  hHa.pose(pHa.at(s));
  const q = fall(s); if (q) { act(haldor, { x: q.x, z: q.z, yaw: q.yaw }, s, pH.pose(s, { x: q.x, z: q.z, yaw: q.yaw }, q)); R.finishFall(haldor, q); const lift = LIE_LIFT(s); if (lift > 0) { haldor.position.y += lift; haldor.updateMatrixWorld(true); } }   // (SUNK at dying3, the sweep: he lies on his left forearm, 13 cm in the clay; the body rests on that arm, so it rests 11.5 cm higher while the pose holds, as BODY_ACTING's `grounded` lifts a body that is under the ground)
  const g = max(0, (s - tGraze) / 1.0); if (g > 0) { const e = sin(min(1, g) * PI / 2); hHa.neck.rotation.x += (.91 + LICK(s)) * e; hHa.skull.rotation.x -= .8 * e; }   // (the game's graze, lowered on to his cheek: round 02 fix, M12)
}
function borsAt(s) {
  tNow = s; hBo.visible = bors.visible = true;
  if (s < tStopped) { hBo.pose(pBo.at(s)); mBo.ride(pBo.at(s), { path: pBo, hands: 'reins' }); return; }
  if (s < TB0 + BRAKE) { const x = Math.max(0, s - TB0), m = s < TB0 ? s : TB0 + x - x * x / (2 * BRAKE), q = off(m); hBo.pose(m < off.land + .3 ? off.horse(pBo.at(s), m) : pBo.at(s)); act(bors, { x: q.x, z: q.z, yaw: q.yaw }, m, q); off.finish(q); return; }   // (the run, braking to a stop at his side)
  hBo.pose(pBo.at(s));
  if (s < TKN) { const w = rTurnB(s); act(bors, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0 }, s, { ...A.POSES.restStand, y: GY }); return; }   // (he turns to him, stepping)
  const k = borsKneel(s); act(bors, k.w, s, k.q);   // (down on one knee at his side, breathing)
}
// ---- the archer's shot: the target posed where it is struck (the arrow's aim is the buckle's front), then one call (CAMERA_SHOTS S17)
haldorAt(HIT_S); haldor.updateMatrixWorld(true);   // (one frame before the arrival: the buckle where the arrow lands. It read HIT_S - F, F being the road's height 4: the aim was 64 m back down the road, found 2026-12-12)
const plate = haldor.props.buckle.getObjectByName('gold buckle'), AIM = plate.localToWorld(V(0, 0, -.02));
const nock = kit.shots([{ release: 1e3, target: AIM.clone(), bodyAt: gBody, beats: { take: 6, grasp: 3, nock: 8, hold: 10, set: Math.round((1e3 - NOCK_T) * FPS) - (10 + AR.SHOT.draw - AR.SHOT.overlap + AR.SHOT.raise + 8 + 3 + 6) } }]);
scene.add(nock.list[0].mesh);
const REACH = hypot(GM.x - AIM.x, GM.z - AIM.z);   // (the flight over the ground, his mark to the buckle: DIST in timeline.js is its plan, 20 m: the ARCHERY test's)
console.info(`[clip 7] the shot's reach ${REACH.toFixed(1)} m (plan ${DIST})`);
// (round 02: called as the ARCHERY test calls it, archeryMoves.js 86-87: the kit's own lenses, clock, hit-stop and impact; nothing of the sequence is set by hand)
const SEQ = archerShot({ archer: galen, base: { x: GM.x, z: GM.z }, target: haldor, aim: AIM, times: TM, side: 1, wide: { margin: +(new URLSearchParams(location.search).get('wideMargin') ?? .28), fov: +(new URLSearchParams(location.search).get('wideFov') ?? 56) },   // (round 02 fix, M4: the kit's own option. At its default margin the pull-out cut Haldor at the right edge: he is framed where he is struck, and is 1-2 m short of it through the pull-out)
  shooter: kit.shooter({ body: gBody, stick: { ...AR.bodyBox(haldor, 'hips', { armour: .07 }), poseAt: s => haldorAt(s), sink: .06 }, sink: .08, clear: .3 }) });
SEQ.loose.shots.solveAll();
scene.add(SEQ.arrow); if (SEQ.streak) scene.add(SEQ.streak);
const trail = createArrowTrail(scene);   // (the slow-motion arrow's sparks, the ARCHERY test's own: where it has been)
const clock = t => SEQ.clock(t);

// ---- Luvale's column: eight Luvale men who differ (INVENTIONS I6-6), marching east past the party on the road
const infantry = (() => {
  const cached = new Map();
  for (const template of feet) {
    for (const k of ['shield', 'sword', 'weapon']) if (template.props?.[k]) template.props[k].visible = false;
    template.traverse(o => { if (!o.isMesh) return; const make = m => { if (!m?.isMeshStandardMaterial || m.transparent || m.alphaTest || m.emissiveMap) return m; if (!cached.has(m)) { const mat = m.clone(); mat.normalMap = mat.roughnessMap = mat.metalnessMap = null; mat.metalness = 0; mat.roughness = .82; cached.set(m, mat); } return cached.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material); });
    for (const o of Object.values(template.props)) if (o?.parent === template.handR || o?.parent === template.handL) o.visible = false;
    { const planes = []; template.traverse(o => { if (!o.isMesh || o.name || o.parent?.name === 'actingFace') return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (Math.abs(b.max.z - b.min.z) < 1e-4 && b.max.y - b.min.y > .5) planes.push(o); }); for (const o of planes.slice(1)) o.visible = false; } // (the army's coplanar face planes: INVENTIONS I6-3)
    { let k = 0; template.traverse(o => { if (o.isMesh && o.parent?.name === 'actingFace' && o.name !== 'face:brow-1' && o.name !== 'face:brow1') { o.geometry = o.geometry.clone().translate(0, 0, ++k * .004); } }); }
    poseFigure(template, {});
  }
  const { army, meshes } = createSurfacedArmy(scene, createModelArmy, { n: 48, figures: feet.map(t => () => t), weapon: null });
  for (const mesh of meshes) mesh.frustumCulled = false;
  const unit = makeUnit({ id: 'luFoot', side: 'ally', rows: 12, cols: 4, anchor: [0, 0], facing: [1, 0], spacing: 1.2, rowGap: 1.45, jitter: .1, seed: 73 });
  return { army, unit };
})();
const COL = t => 22 + 1.9 * t, [rx0, , rz0] = atL(-60, GY, 0), [rx1, , rz1] = atL(200, GY, 0), ROAD = Camera.pathOf([[rx0, rz0], [rx1, rz1]]);

// ---- Luvale at film time t: the column, Jasper halted, Galen walking up, the bow handed over
const [arx, , arz] = atL(ARCH[0], GY, ARCH[1]);
function luvaleAt(t) {
  nock.hideArrows(); SEQ.arrow.visible = false;
  tNow = t; hJa.visible = jasper.visible = luArcher.visible = galen.visible = true;
  hJa.pose(pJa.at(t)); mJa.ride(pJa.at(t), { path: pJa });
  const w = rGalenWalk(t), base = { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: GY };
  const gq = pG.pose(t, base, { y: GY }), taken = t >= takeM.taken;
  kitA.bow.visible = !taken; bowOf.visible = taken;
  if (taken) kit.carry({ ...gq, x: base.x, z: base.z, yaw: base.yaw, phase: base.phase, stride: base.stride, y: GY }, { tilt: .26 }); else act(galen, base, t, gq);
  const aw = { x: arx, z: arz, yaw: Y_ARCH, y: GY };
  const aq = pA.pose(t, aw, { y: GY }); if (!taken) kitA.carry({ ...aq, ...aw }, { tilt: .26 }); else act(luArcher, aw, t, aq);
  infantry.army.draw(Camera.marching(ROAD, infantry.unit, COL(t) - -60, t, { y: GY, speed: 1.9, t0: 0 }).map((f, i) => ({ ...f, template: i % feet.length })));   // (one list of slots, each given to exactly one template: eight men of each of the six)
}
// ---- Jura at film time t: Galen on the ledge, the pair, the shot, what comes of it
function juraFilmAt(name, t) {
  infantry.army.draw([]);
  const s = clock(t);
  trail.update(t >= TM.at && t <= TM.hit + .5 ? SEQ.flight : null, s);
  hJa.visible = jasper.visible = luArcher.visible = false;
  haldorAt(s); borsAt(s);
  galen.visible = true;
  if (t < NOCK_T) { tNow = t; nock.hideArrows(); SEQ.arrow.visible = false; const w = rLedge(t);   // (B-07: the arrow he will nock is in his quiver until his hand takes it; it stood in the air at his mark, before the rock face, from the clip's first frame)
    bowOf.visible = true; const lb = { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: LEDGE }; kit.carry({ ...pG.pose(t, lb, { y: LEDGE }), ...lb }, { tilt: .5 }); }
  else if (t < TM.at - .02) { tNow = t; SEQ.arrow.visible = false; nock.at(t, gBody(t)); }
  else if (t > AFTER(.3)) { tNow = s; nock.hideArrows(); SEQ.directAt(t); const gb = { x: GM.x, z: GM.z, yaw: gBody(s).yaw, y: LEDGE }; kit.carry({ ...pG.pose(t, gb, { y: LEDGE }), ...gb }, { tilt: .5 }); }   // (he lowers the bow once it is shot: carried, out of every shot)
  else { tNow = s; nock.hideArrows(); SEQ.directAt(t); }
  if (SEQ.streak && t >= TM.cut - 1e-6 && t < TM.cut + .9 / FPS) SEQ.streak.visible = false;   // (Gemini C7-10: on the slow motion's first frame the streak of the full-speed release was still drawn)
  dust.update(s);
}
// ---- (rule 15, 2026-12-15) `race`: under "if Haldor enters Goldport first", the pair at the gallop in Jura's gorge, at the lens: the scene's own paths read 5 s before the brag's stretch of road
// (x -30..-14, 130 m short of the shelf; Galen and the arrow not in the scene yet)
const RACE_S0 = 20.3, sRace = t => RACE_S0 + (t - S.race);
function raceAt(t) { const s = sRace(t); infantry.army.draw([]); trail.update(null, s); hJa.visible = jasper.visible = luArcher.visible = galen.visible = false; tNow = s; nock.hideArrows(); SEQ.arrow.visible = false; haldorAt(s); borsAt(s); dust.update(s); }
function pose(name, t) { if (name === 'race') return raceAt(t); if (LUV.has(name)) { haldor.visible = bors.visible = hHa.visible = hBo.visible = false; luvaleAt(t); } else { juraFilmAt(name, t); } }
const LUV = new Set(['walk', 'ask', 'listen', 'hand', 'give']);
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];

// ================================================================== faces (facial-acting: the ask, the brag, fear and then the wink, the horror, the stage death)
const actors = { galen, jasper, luArcher, haldor, bors };
const toGalen = () => headOf(galen), toBors = () => headOf(bors), toHaldor = () => headOf(haldor), toJasper = () => headOf(jasper);
const WINK = { lidU: .2, wink: 1, smile: .55, smirk: .5, browAsym: .3, headRoll: .05 };           // (facial-acting's `wink` channel: INVENTIONS I7-1)
const DEAD = { lidU: 1, lidL: 0, browY: -.1, mouthOpen: .22, smile: -.1 };                           // ("blaaagh": the eyes shut, the mouth slack; he plays dead from here)
const STRAIN = { lidU: .25, wink: 1, browAsym: .5, browY: -.2, mouthW: 1.2, mouthOpen: 0, smile: -.15, blush: .25 };   // (clip 8's: one eye squeezed shut as the muzzle reaches him)
const horseHead = () => { hHa.updateMatrixWorld(true); return hHa.skull.getWorldPosition(V()); };
const lyingFace = () => V(HEADBOX.min.x + .4, GY + 2.5, (HEADBOX.min.z + HEADBOX.max.z) / 2);   // (straight up from his face: the head back on the clay)
const tBarr = AFTER(T_BARR - HIT_S);                                                                // the film time Bors is at his side
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { galen: 'calm', jasper: 'doubt', luArcher: 'listening', haldor: 'joy', bors: 'doubt' },
  beats: [
    { who: 'jasper', t: E.GA + 1.2, emotion: 'doubt', amount: .6, look: toGalen },
    { who: 'luArcher', t: E.GA + 1.2, emotion: 'listening', look: toGalen },
    { who: 'galen', t: E.GIVE + .5, emotion: 'calm', amount: .4, look: () => V(...atL(MEET[0], GY + 1.2, MEET[1])) },
    { who: 'galen', t: S.ledge - .1, emotion: 'resolve', amount: .3, look: () => V(...atJ(E.HIT_X - 22, GY + 1.6, juraMid(E.HIT_X - 22) + OFF_H)) },   // (on the shelf his eyes are down the road, where the riders will come from; his hands know the quiver)
    { who: 'galen', t: S.draw - .2, emotion: 'resolve', amount: .35, look: () => AIM },
    { who: 'haldor', t: E.HA - .4, emotion: 'joy', amount: .5, look: toBors },
    { who: 'haldor', t: S.draw + .2, emotion: 'joy', amount: .55, look: () => V(...atJ(E.HIT_X + 30, GY + 1.8, juraMid(E.HIT_X + 30) + OFF_H)) },   // (round 02 fix, M5: smug, eyes on the road ahead, until the arrow is IN the buckle)
    { who: 'bors', t: E.HA + 1, emotion: 'doubt', amount: .45, look: toHaldor },
    { who: 'haldor', t: TM.hit + 1 / FPS, emotion: 'fear', amount: 1, look: () => AIM, snap: true },   // (the jolt one frame after the arrival: FACIAL_ACTING S4. It led into the arrow by 3 frames)
    { who: 'bors', t: AFTER(.2), emotion: 'alarm', amount: .8, look: toHaldor },
    { who: 'haldor', t: S.berries + .12, emotion: 'notice', amount: .8, look: toGalen },              // (eyes first: he spots Galen on the shelf; the next shot is what he sees)
    { who: 'galen', t: S.spot - .3, emotion: 'contempt', amount: .4, look: () => V(HEADBOX.min.x + .4, GY + .3, (HEADBOX.min.z + HEADBOX.max.z) / 2) },
    { who: 'haldor', t: AFTER(5.95), emotion: 'smile', amount: .5, look: toGalen },
    { who: 'bors', t: tBarr - 1.0, emotion: 'alarm', amount: .9, look: toHaldor },
    { who: 'haldor', t: S.dying + .12, emotion: WINK, look: toBors, blink: false },                   // (round 02 fix, M8: the wink on the close of his face, Bors kneeling by him, before the speech)
    { who: 'haldor', t: S.dying + .8, emotion: 'neutral', look: toBors },
    { who: 'bors', t: S.dying + .95, emotion: 'doubt', amount: .7, look: toHaldor },
    { who: 'haldor', t: AFTER(T_DEATH - HIT_S) - .05, emotion: DEAD, look: lyingFace, blink: false },
    { who: 'bors', t: S.graze + .7, emotion: 'surprise', amount: .45, look: horseHead },              // (eyes first to the horse coming up to his friend's face)
    { who: 'bors', t: S.graze + 2.3, emotion: 'doubt', amount: .6, look: toHaldor },
    { who: 'haldor', t: AFTER(tGraze - HIT_S) + .75, emotion: STRAIN, look: lyingFace, blink: false },   // (the muzzle on his cheek: one eye squeezed shut; clip 8 opens on it)
  ],
  lines: [{ ...LINES[0], to: 'jasper', emotion: 'calm', amount: .5, after: 'calm', react: [{ who: 'jasper', at: S.listen + .35 - E.GA, emotion: 'doubt', amount: .85 }] }, { ...LINES[1], to: 'bors', emotion: 'joy', amount: .7, after: 'joy' },
    { ...LINES[2], to: 'haldor', emotion: 'alarm', amount: .8, after: 'doubt' }, { ...LINES[3], to: 'bors', emotion: 'grief', amount: .8, after: 'neutral' }] });
const FACES = { race: ['haldor', 'bors'], walk: ['galen'], ask: ['galen', 'jasper', 'luArcher'], listen: ['jasper', 'galen'], hand: ['galen', 'luArcher', 'jasper'], give: ['galen', 'luArcher'], ledge: ['galen'], nock: ['galen'], brag: ['haldor', 'bors'], draw: ['galen'], loose: ['galen'], hit: ['haldor'], struck: ['haldor'], down: ['haldor'], stop: ['bors'],
  berries: ['haldor'], spot: ['galen'], berries2: ['haldor'], arrive: ['haldor', 'bors'], dying: ['haldor', 'bors'], dying2: ['bors', 'haldor'], dying3: ['haldor', 'bors'], graze: ['haldor', 'bors'] };
// (from the nock to the shot's end Galen's face acts with the eyes only: an archer's head is placed by the aim, and the string hand is beside its jaw: the test's faces())
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: on.includes('galen') && t >= NOCK_T && t < AFTER(.3) ? 0 : CHEAT.has(shotAt(t).name) ? .45 : .22 }); }
const CHEAT = new Set(['listen', 'dying', 'dying2']);   // (the listener's and the OTS's faces turned toward the lens a little more: FACIAL_ACTING S3e's cheat)
const directors = { keep: t => { const n = shotAt(t).name; pose(n, t); applyFaces(t, FACES[n] ?? []); } };

// ================================================================== the lenses (camera-shots: travel lenses keep their place in the riders' frame; fixed wides where the shot is a place)
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const heading = (p, t) => { const y = p.at(t).yaw ?? 0; return [-sin(y), -cos(y)]; };
const rideCam = (p, [da, ds, dy], [la, ly], fov) => t => { const st = p.at(t), [hx, hz] = heading(p, t), rx = -hz, rz = hx; return { pos: V(st.x + hx * da + rx * ds, GY + dy, st.z + hz * da + rz * ds), look: V(st.x + hx * la, GY + ly, st.z + hz * la), fov }; };
const fixed = (pos, look, fov) => () => ({ pos: V(...pos), look: V(...look), fov });
const lyingHead = () => { haldorAt(REST_S + .5); haldor.updateMatrixWorld(true); return haldor.head.getWorldPosition(V()); };
// the closer shot of the quiver and the string is the ARCHERY test's own `take` lens (archeryMoves.js: 2.5 m behind him along the line of fire and 3.7 m to his chest's side, at his eyes' height, looking
// 3.6 m down-range of him; it creeps 0.22 m): his string hand goes up to the quiver and brings the arrow to the bow, and the road he watches runs away beyond him
const NOCK_CAM = (() => { const dx = AIM.x - GM.x, dz = AIM.z - GM.z, n = hypot(dx, dz), d = [dx / n, dz / n], f = [-d[1], d[0]], P = (a, b) => [GM.x + d[0] * a + f[0] * b, GM.z + d[1] * a + f[1] * b];
  return t => { const u = min(1, max(0, (t - S.nock) / (S.brag - S.nock))), k = u * u * (3 - 2 * u), [px, pz] = P(-2.5 + .22 * k, 3.7 - .12 * k), [lx, lz] = P(3.6, -.7); return { pos: V(px, LEDGE + 1.62, pz), look: V(lx, LEDGE + 1.22, lz), fov: 38 }; }; })();
let HEAD0 = null; const head0 = () => (HEAD0 ??= lyingHead());
// (round 02 fix, M1: every lens by the camera skill. The Luvale shots and the archer's are framed by frameFor on the figures as they stand (framedShot); the lying man's lenses are placed on his
// head, Bors's mark and the horse's stand, every one with a move (pushIn), focused on the faces the shot is about (twoSharp; fewSharp where a column marches behind: at most five read).
// No lens is stopped down to f/8 on its look point any more.)
const pz = (c, from, rate = .05, o = {}) => pushIn(c, { from, rate, ...o });
const LUVH = (() => { luvaleAt(5.0); return { g: headOf(galen), j: headOf(jasper) }; })();
const PASS = (() => { const [ax, , az] = atL(ARCH[0], GY, ARCH[1]), [gx_, , gz_] = atL(GMARK[0], GY, GMARK[1]), dx = ax - gx_, dz = az - gz_, n = hypot(dx, dz); return atan2(dz / n, -dx / n); })();   // the yaw whose front is square to the pass, on its south side
const BORS_HEAD = (() => { const k = borsKneel(TKN + KN_D + .1); act(bors, k.w, TKN + KN_D + .1, k.q); return headOf(bors); })();
const HB = HEADBOX, HC = V((HB.min.x + HB.max.x) / 2, (HB.min.y + HB.max.y) / 2, (HB.min.z + HB.max.z) / 2);   // his head as he lies
const KM = { x: KNEEL.x, z: KNEEL.z }, KB = [Math.sin(B_YAW), Math.cos(B_YAW)], KR = [Math.cos(B_YAW), -Math.sin(B_YAW)];   // Bors's mark; behind him; his right
// ---- (the skills fix, 2026-12-14; AUDIT.md group B, clip 7) the riding lenses are the horse-riding test's own (skillTests/horseRidingMoves.js:483-562), by its numbers, in the measures of the mount they frame (its
// ms(m) = R.mountMeasure(horse, rider), line 56): the scene's paths are read at clock(t), the film's time turned into the scene's
const MHA = R.mountMeasure(hHa, haldor), MBO = R.mountMeasure(hBo, bors);
const haPath = s => (s < HIT_S ? pHaPre.at(s) : pHa.at(s));
const beside = (subjectAt, from, o) => travelCam(t => subjectAt(clock(t)), { ground: GY, from, gain: 0, ...o });   // horseRidingMoves.js:486
// HORSE S6's look back (`glance`, line 518): beside the man who twists back, three-quarter front, travelling with him. He twists to his left, to Bors a length behind in the north lane, so the lens is on his left
// (the test's is on its captain's right, the side he looks back over)
const BRAG_CAM = beside(haPath, S.brag, { side: -1, dist: 2.4, height: MHA.eyes - .7, lookUp: MHA.eyes - .35, fov: 34, ahead: 3.6, aim: 1 });
// SKILL_CALLS rule 6a, a rider shot from his horse: `struck4` (line 527): beside him, travelling with his horse, 1.23 heads off at his chest less .65, 1.48 heads ahead, aim 1, fov 40, with the impact. On his left: on his
// right (the side the arrow came from, as the test) stands Galen's shelf, a metre off the lens. It travels with HIM, not his horse: the arrival's own lens (`hit`, the archery test's) holds the blow and his first 15
// frames off the saddle, so from here the man is already behind the croup, and a lens on the horse had only the horse running on (the first build of this fix)
// (second build: travelCam reads the way from the motion, and the falling body goes BACK (unseat's keep -.12), so it turned the lens round into the shelf: the way is now his horse's at the arrow, held.
// Third build: on his left Bors rode between the lens and him, a dark blur over the whole frame; so the test's own side, his right (side 1), 4.5 m off, under the shelf: the shelf and Galen are behind the lens)
const HD = (() => { const a = pHa.at(HIT_S), b = pHa.at(HIT_S + .3), dx = b.x - a.x, dz = b.z - a.z, n = hypot(dx, dz) || 1; return [dx / n, dz / n]; })(), HLF = [-HD[1], HD[0]];   // his way at the arrow; his right (the test's side 1)
// (the lead's round, 2026-12-14: Haldor was a sixth of the frame. This horse is a big one (his head sits 3.5 m over the road), so the test's lengths, taken in mount heights, stood the lens 7-8 m off,
// and keyed on the fall's root the lens fell behind his head as he went over the croup. Now the test's side, angle, height, fov and felt blow, keyed on his head (posed once at load, a 60th of a second apart),
// at the test's lengths for a 2.5 m mount (K_), 4.8 m off: he is about half the frame, from the saddle as the arrow lands to the clay)
const HY0 = (() => { haldorAt(HIT_S - .02); return headOf(haldor).y - GY; })(), CHEST0 = HY0 - .5, K_ = 2.5;
const HEADS = Array.from({ length: 73 }, (_, i) => { haldorAt(HIT_S - .1 + i / 60); const h = headOf(haldor); return [h.x, h.y, h.z]; });   // his head from .1 s before the arrow to 1.1 s after
haldorAt(HIT_S);
const headAt = s => { const u = Math.min(72, Math.max(0, (s - HIT_S + .1) * 60)), i = Math.min(71, Math.floor(u)), w = u - i, a = HEADS[i], b = HEADS[i + 1]; return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w]; };
const STRUCK_CAM = impactCam(t => { const h = headAt(clock(t)), A_ = 1.48 * K_, B_ = 1.23 * K_;
  return { pos: V(h[0] + HD[0] * A_ + HLF[0] * B_, GY + CHEST0 - .65, h[2] + HD[1] * A_ + HLF[1] * B_), look: V(h[0], max(GY + .35, h[1] - .75), h[2]), fov: 40, roll: 0 }; }, [SEQ.impact]);
// `down4` (line 528): low where he lands, 4.6 m on along his horse's way and 3.4 m to its right, drawing in .2 m a second, looking 1.2 m back of him, fov 42, the landing felt (impactCam on the ground's blow)
const DOWN_CAM = impactCam(t => { const u = t - S.down; return { pos: V(lyingAt[0] + 4.6, GY + .6, lyingAt[2] + 3.4 - .2 * u), look: V(lyingAt[0] - 1.2, GY + .7, lyingAt[2]), fov: 42, roll: 0 }; },
  [{ t: AFTER(LAND_S - HIT_S), weight: 2, at: [lyingAt[0] + .8, GY + .3, lyingAt[2]], dir: [-.3, -1, 0], by: 'the ground', to: 'haldor', res: 'hit' }]);
// HORSE S5's `stop` (line 514): low, .9 heads beyond the point the horse stops at (closing .1 head a second) and 2.0 heads to its side, looking at the horse's way .55 of the way to that point: the haunches down, the
// hind hooves skidding, the plume. On Bors's left, out of the north wall's bay (clip07/sets.js BAY, carried on to x 56 for it): his right is Galen's shelf
const SP = { x: stopKeys[0][1], z: stopKeys[0][2] }, SPD = (() => { const a = pBo.at(tBrake), dx = SP.x - a.x, dz = SP.z - a.z, n = hypot(dx, dz) || 1; return [dx / n, dz / n]; })(), SPL = [SPD[1], -SPD[0]];
const STOP_CAM = t => { const u = t - S.stop, s = pBo.at(clock(t)), a = (.9 - .1 * u) * MBO.head, b = 2.0 * MBO.head;
  return { pos: V(SP.x + SPD[0] * a + SPL[0] * b, GY + .27 * MBO.head, SP.z + SPD[1] * a + SPL[1] * b), look: V(s.x + .55 * (SP.x - s.x), GY + .45 * MBO.head, s.z + .55 * (SP.z - s.z)), fov: 38, roll: 0 }; };
// (the parity round, 2026-12-15: the invented and lens-only lenses become the tests' own)
// nearer(c, k, fov): the same line of sight, the lens drawn in to k of its distance at the test's fov (FACIAL S3a's 27, S3b's 28: its lens stood 1.7 m off, ours 17 and 16 degrees from a long way back)
const nearer = (c, k, fov) => t => { const o = c(t), p = o.pos.clone().sub(o.look).multiplyScalar(k).add(o.look); return { ...o, pos: p, fov }; };
// CAMERA_SHOTS S7 / HORSE S6's travel lens (travelCam, beside him, travelling with him) on Galen's walk along the shelf and on Bors's run in
const GW = t => { const w = rLedge(Math.min(Math.max(t, S.ledge - .6), T_MARK)); return { x: w.x, z: w.z }; };
const BT = s => s < T_BARR ? off.track(Math.max(s, off.free)) : stand;
const T_ARR_HOLD = (() => { for (let t = S.arrive; t < S.dying; t += .01) if (clock(t) >= T_BARR - .05) return t; return S.dying; })();   // (the lens goes with him while he runs; held from the time he stands, a travel lens has no heading at a standstill)
const ARR_TRV = beside(BT, S.arrive, { side: 1, dist: 3.2, height: 1.3, lookUp: 1.0, fov: 40, ahead: 0, aim: 1 });
const CAMS = {
  walk: (() => { const c = travelCam(t => rGalenWalk(Math.min(t, S.ask - .9)), { side: 1, dist: 4.2, height: 1.4, ground: GY, lookUp: 1.35, ahead: 1.8, gain: 0, aim: 1, from: 0, fov: 34 }); return t => c(Math.min(t, S.ask - .9)); })(),   // (CAMERA_SHOTS S7's travel lens beside him on his right, from ahead, as he walks up the road; held from the time he stops)
  // FACIAL_ACTING S3a: Galen's words on his face, over Jasper's shoulder from behind him on his horse, a long lens
  ask: pz(nearer(() => ({ pos: V(LUVH.j.x + 1.35, LUVH.j.y + .12, LUVH.j.z + .75), look: V(LUVH.g.x, LUVH.g.y - .14, LUVH.g.z) }), .63, 27), S.ask, .04),
  // S3b: the listener: Jasper's doubt, over Galen's right shoulder
  listen: pz(nearer(() => ({ pos: V(LUVH.g.x - 1.4, LUVH.g.y + .45, LUVH.g.z + .8), look: V(LUVH.j.x, LUVH.j.y - .02, LUVH.j.z) }), .6, 28), S.listen, .05),   // (higher and longer: the horse's ears under his face, not in front of it)
  // Galen and the archer: he ends his words and turns to him
  hand: pz(framedShot({ pose: t => luvaleAt(t), subject: galen, keys: [{ t: 11.0, size: 1.05, side: 'frontRight', height: 'chest', fov: 30, also: [luArcher] }] }), S.hand, .05),
  // ARM_ACTING G7: the bow handed over, from the side of the pass, the bow whole between them
  give: pz(framedShot({ pose: t => luvaleAt(t), subject: [galen, luArcher], keys: [{ t: E.GIVE + .4, size: .78, side: 0, facing: PASS, height: 'chest', fov: 36 }] }), S.give, .035),
  ledge: (() => { const c = travelCam(GW, { side: 1, dist: 1.2, height: 1.7, ground: LEDGE, lookUp: 1.2, ahead: 3.2, gain: 0, aim: 1, from: S.ledge, fov: 34 }); return t => c(Math.min(t, S.ledge + .85)); })(),   // (the travel lens beside him as he walks the shelf, on the road's side)   // (from over the road, west of his mark: he comes along the shelf toward the lens)
  // race (rule 15): HORSE_RIDING S9's `ahead4` (horseRidingMoves.js:530), by its numbers in the lengths of the biggest horse: ahead of the lead, low, giving ground as they come on, looking back at the pair
  race: t => { const s = pHaPre.sample(sRace(t)), k = Math.min(1, Math.max(0, (t - S.race) / 1.2)), Lb = Math.max(MHA.length, MBO.length); return { pos: V(s.x + (2.3 - .3 * k) * Lb, GY + .33 * MHA.top, s.z + .54 * Lb), look: V(s.x - 1.04 * Lb, GY + .52 * MHA.head, s.z), fov: 40 }; },   // (2.3 lengths ahead and fov 40, not the troop's 3.94 and 44: two riders, not a troop; at 3.94 they were a quarter of the height)
  brag: BRAG_CAM,   // (the skills fix: HORSE S6 `glance` by travelCam; it was a lens typed in the riders' frame, 11.5 m ahead)
  // the archer's shot: the kit's own three lenses, as the ARCHERY test mounts them (archeryMoves.js 266: draw, slow, hit2), the arrival's with the impact
  nock: NOCK_CAM,
  draw: SEQ.cams.draw, loose: SEQ.cams.loose, hit: impactCam(SEQ.cams.hit, [SEQ.impact]),
  // over the croup into the clay: rule 6a's two hero lenses (above). The old `fall` was 7.8 m off and 2.3 m up: a small man in the air
  struck: STRUCK_CAM, down: DOWN_CAM,
  stop: STOP_CAM,
  // (M6) his eyes go to the shelf: close on his face from his north side (the arrow upright in the buckle stays out of it)
  berries: pz(nearer(() => ({ pos: V(HC.x + .95, GY + 1.2, HC.z - 1.15), look: V(HC.x + .12, GY + .32, HC.z) }), 1.1, 27), S.berries, .07),
  // what he sees: Galen on his shelf, the bow lowered, from where he lies (CAMERA_SHOTS S11, the ambush spotted: a long lens and a snap in)
  spot: snapZoom(() => ({ pos: V(HC.x + .1, GY + .8, HC.z - .4), look: V(GM.x, LEDGE + 1.2, GM.z), fov: 9.5 }), { at: S.spot + .07, by: .3, frames: 3, fps: FPS }),
  // (M7) the fistful crushed across his lips, a little wider: the fist comes up to the mouth
  berries2: pz(nearer(() => ({ pos: V(HC.x + 1.55, GY + 1.5, HC.z - 1.45), look: V(HC.x + .42, GY + .36, HC.z + .12) }), .95, 27), S.berries2, .05),
  // (M8) Bors comes and goes down beside him; the wink, seen from above, both faces sharp
  arrive: t => ARR_TRV(Math.min(t, T_ARR_HOLD)),
  // (M9) the death: his face over Bors's shoulder, the hand coming up to him; Bors's face; the arm falling, the head back, from above
  dying: pz(nearer(() => ({ pos: V(HC.x + 1.25, GY + .95, HC.z + 1.05), look: V(HC.x + .05, HC.y + .12, HC.z) }), .95, 27), S.dying, .06),   // (his face from beside Bors, low: the wink and the first words; his hand goes up on the next shot)
  dying2: pz(nearer(() => ({ pos: V(HC.x + .35, GY + .9, HC.z - 1.0), look: V(BORS_HEAD.x, BORS_HEAD.y - .05, BORS_HEAD.z) }), .95, 28), S.dying2, .05),
  dying3: t => { const u = t - S.dying3; return { pos: V(HC.x + 3.0, GY + .6, HC.z - 2.2 + .2 * u), look: V(HC.x - .5, GY + .6, HC.z + .5), fov: 42, roll: 0 }; },   // (HORSE S12's `down4` lens on the man down: low, 3.0 m along and 2.2 m aside, drawing in .2 m a second, fov 42; Bors kneels beyond him)
  // (M11) the graze side-on to the horse, from the north: its neck lowered to his face, the gap from hoof to head, Bors kneeling beyond, whole
  graze: pz(() => ({ pos: V(HF[0] + 1.25, GY + 1.25, HF[1] - 5.0), look: V(HF[0] + 1.65, GY + .75, HF[1] + .75), fov: 46 }), S.graze, .03),
};
const SUBJ = { race: [haldor, bors], walk: [galen], ask: [galen], listen: [jasper], hand: [galen, luArcher], give: [galen, luArcher], ledge: [galen], nock: [galen], brag: [haldor, bors], draw: [galen], loose: [galen], hit: [haldor], struck: [haldor], down: [haldor], stop: [bors],
  berries: [haldor], spot: [galen], berries2: [haldor], arrive: [haldor, bors], dying: [haldor], dying2: [bors], dying3: [haldor, bors], graze: [haldor, bors] };
const SHARP = { race: [haldor, bors], brag: [haldor, bors], give: [galen, luArcher], arrive: [haldor, bors], dying3: [haldor, bors], graze: [haldor, bors] };
const FEW = { walk: [galen], ask: [galen], listen: [jasper], hand: [galen], struck: [haldor], down: [haldor], stop: [bors] };   // (the skills fix: `hand` is Galen alone sharp, the archer a soft shoulder in front as FACIAL_ACTING S3's over-the-shoulder; it had both, the archer turned away)   // (the column marching behind: soft past the one the shot is about, CROWD_SHOTS S12)
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const c = CAMS[shot.name](t, k), o = SHARP[shot.name] ? twoSharp(() => c, ...SHARP[shot.name])(t, k) : FEW[shot.name] ? Camera.fewSharp(c, FEW[shot.name].map(headOf), { behind: 4 }) : c; return o; } }));   // (no lens of their own: the look rig focuses on the subject's face)
for (const x of SEQ.shots) if (x.smear) { const sh = shots.find(y => y.name === x.id); if (sh) sh.smear = x.smear; }   // (the release's shutter, in the close-up and through the pull-out)
const CLOSE = new Set(['nock', 'draw', 'hit']);   // (as the test: the key to the side the face is turned to)

import { createLookRig } from '../../../cineLook.js';
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', subject: SUBJ[sh.name], sources: [], ...(CLOSE.has(sh.name) ? { side: 'face' } : {}) } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 707, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t, shotAt(t).name), directors, soundtrack, wavBase64, reset() {} });
Object.assign(window.pilot, { solidsAllow: [
  { a: 'galen', b: luArcher.name, from: E.GIVE, to: E.GIVE + 2.2, why: 'the bow handed from hand to hand' },   // (the figure is 'luArcher0': 'luArcher' matched no one, so the scout's INTO saw the hand-over, 2026-12-16)
  { a: 'bors', b: 'hBors', from: AFTER(1.5), to: AFTER(4.2), why: 'he swings down off his braking horse and runs (the ride kit\'s getOff: his legs and hands pass the flank)' },
], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { J, GM, LEDGE, LAND_S, cams: CAMS, HF, HEADBOX, CHEEK, KNEEL, B_YAW, TKN, BORS_CHEST, BORS_HEAD, T_DEATH, HD_S, tGraze, kit, nock, trail, stage, column: t => Camera.marching(ROAD, infantry.unit, COL(t) - -60, t, { y: GY, speed: 1.9, t0: 0 }).map(f => ({ ...f })), poseAt: t => directors.keep(t), bow: bowOf, arrow: SEQ.arrow, feet, stage, sets, galen, jasper, haldor, bors, luArcher, hHa, hBo, fall, SEQ, TM, HIT_S, REST_S, T_RUN, T_BARR, tStopped, lyingAt, haldorAt, borsAt, clock, head0, AIM: AIM.toArray(), REACH, pBo, pHa, off } });
