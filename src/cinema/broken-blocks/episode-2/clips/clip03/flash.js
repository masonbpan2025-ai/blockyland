import * as T from 'three';
import * as A from '../../../../cineActing.js';
import * as G from '../../../../cineGesture.js';
import { frameFor, pushIn, twoSharp } from '../../../../cineShots.js';
import { CAST, buildEntry } from '../../castIndex.js';
import * as EC from '../../cast.js';
import * as K from '../common.js';
import { armSword } from '../flashes/arm.js';

// Clip 3's two flashes under Bors's whisper (B-28, 2026-12-14; the scene-max audit's clip 3 row 1), cut in as CAMERA S12's flash (cameraShotsFilm.js:369-374): "Gold medals at sunrise,
// chopping blocks by noon". The third, Luvale's duke murdered, is the shared flash (../flashes/murder.js).
//   medal   ARM_ACTING G7's give and take (armActingMoves.js:117-119: G.give from the carry, G.take 16 frames before the hand lets go): at sunrise, on the palace terrace before the hall's
//           main door, Xander, beaming, holds out a gold medal and the knight kneeling before him (the captains' kneel, clip03.js:89: collapse 'knees', stay) takes it.
//   block   BODY_ACTING VI's two-handed lift (bodyActingMoves.js:424-430, beat :455; its lens :553): at noon, in the plaza below the terrace, the same knight on his knees bowed at a
//           block, a headsman's sword going up in both hands, both arms long at the top for 5 frames; the cut comes before it falls.
// Goldport's 'qi' coordinates: the terrace's top and the hall's floor at y 6, the plaza's paving at y 4 (sets.js goldport: G0 = 4).
const PI = Math.PI, FPS = 30, F1 = 1 / FPS, GY = 6, GP = 4;
const V = (x, y, z) => new T.Vector3(x, y, z);
const qy = y => new T.Quaternion().setFromAxisAngle(V(0, 1, 0), y);
/** Sunrise: a low warm sun from the south-east over the sea (LIGHT_I's sky, warmed). */
export const SUNRISE = { ...K.LIGHT_I, sun: [.62, .22, .75], sunColor: 0xffc890, sunI: 2.4, hemiSky: 0xc6d2ec, hemiGround: 0x8a6e5a, hemiI: .75, top: 0x6c8ccc, horizon: 0xf6c89a, glow: 0xffd09a, fog: 0xecd2bc };
K.SCENE_LIGHT.e2Medal = { place: 'qi', focus: [-21, 6, 32], fogNear: 140, fogFar: 560, horizon: 0xf6c89a, shadow: 12 };   // (in this page's memory only: episode 1's file is not edited)
K.SCENE_LIGHT.e2Block = { place: 'qi', focus: [-41, 4, 32], fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 12 };

/** The knight and the headsman: two Qi swordsmen as cast.html builds them (copies 4 and 5). The knight unarmed (a man honoured, then condemned); the headsman's sword kept, his shield put away. */
export async function medalCast() {
  const sw = CAST.find(e => e.id === 'qiSwordsman0');
  const [knight, headsman] = await Promise.all([4, 5].map(k => buildEntry({ ...sw, make: () => EC.qiSwordsman(k) }).then(r => { r.figure.name = `qiSwordsman${k}`; return r.figure; })));
  for (const k of ['sword', 'weapon', 'shield', 'bow']) if (knight.props?.[k]) knight.props[k].visible = false;
  if (headsman.props?.shield) headsman.props.shield.visible = false;
  await armSword(headsman);   // (the lift reads props.weapon and props.tip, as the test's armed guards: clip 5's arm, ../flashes/arm.js)
  return { knight, headsman, list: [knight, headsman] };
}

/** ctx: { cast (medalCast's), xander (the clip's), act, scene, place (x, y, z) -> world [x, y, z], headOf, handOf, CARRY }; at: { medal, block, lift } film times. */
export function medalFlashes(ctx, at) {
  const { cast: c, xander, act, scene, place, headOf, handOf, CARRY } = ctx;
  const P = (x, y, z) => V(...place(x, y, z));
  const M = (x, z, yaw, y) => { const [wx, , wz] = place(x, 0, z); return { x: wx, z: wz, yaw, y }; };
  const REST = A.addPose(A.POSES.restStand, { lean: .05, spine: .05, headPitch: .03 });
  const xIdle = A.idle(41, { base: REST, energy: .04, kinds: ['adjust', 'glance'] });
  const kneel = (mark, ground, up = null) => { const k = A.collapse(c.knight, { at: -1, kind: 'knees', from: REST, mark, stay: true, ground }); return A.resolve(c.knight, {}, up ? A.addPose(k(1), up) : k(1)); };

  // ================================================================== the medal: face to face on the terrace, the knight on both knees 1.5 m before him
  const XM = M(-20.3, 32.0, PI / 2, GY), KM = M(-22.0, 32.0, -PI / 2, GY), MEET = P(-21.12, GY + 1.05, 32.0);   // (1.7 m apart: at 1.5 the kneeling man's shoulders were in the duke's chest from the lens)
  const KQ = kneel(KM, GY, { lean: -.3, spine: -.15, headPitch: -.2 });   // (on his knees but upright, his face up to the duke: the fallen man's slump of collapse('knees') bowed his head into the duke's belt)
  const pX = G.perform(xander), pK = G.perform(c.knight);
  // (armActingMoves.js:117-118, as the test calls them; the turn is 0: there the two sit side by side, here they face each other, so his left hand meets the duke's right)
  const gv = pX.add(at.medal - .3, G.give(xander, { side: 'R', to: MEET, turn: 0, lean: .03, look: () => headOf(c.knight), lookAmt: .6, from: { arm: CARRY } }));
  // (the grip sweep, 2026-12-16, B-37: with the test's off [.15, 0, -.03] his fist was 8 cm in the duke's forearm, the offset along the line the two face on (x here). The two
  //  fists side by side across the medal instead: his 0.34 m to the side (-z: both reach from that side, the duke's right shoulder and his left), a fist's width (0.24) and 0.1 m
  //  between them, so nothing of either comes within 0.1 m of the other; the medal goes from the one fist to the other over the four frames of the taking)
  const tk = pK.add(gv.taken - 16 * F1, G.take(c.knight, { side: 'L', at: MEET, off: [0, 0, -.34], turn: 0, lean: .08, carry: CARRY }));
  const medalPeople = t => {
    const r = A.resolve(xander, XM, xIdle(t)), q = pX.pose(t, r, r.q); act(xander, { ...r, y: GY }, t, { ...q, y: GY });
    const w = { x: KQ.x, z: KQ.z, yaw: KQ.yaw, y: KQ.q.y ?? GY }; act(c.knight, w, t, pK.pose(t, w, { ...KQ.q, y: w.y }));
  };
  // the medal: a gold disc on a short red ribbon, held by the ribbon
  const gold = new T.MeshStandardMaterial({ color: 0xe8c040, metalness: .55, roughness: .35 }), ribbon = new T.MeshStandardMaterial({ color: 0xa01c1c, roughness: .7 });
  const medal = new T.Group(); { const d = new T.Mesh(new T.CylinderGeometry(.1, .1, .022, 18), gold); d.rotation.x = PI / 2; d.position.y = -.2; d.castShadow = true; medal.add(d); const r = new T.Mesh(new T.BoxGeometry(.05, .14, .012), ribbon); r.position.y = -.07; medal.add(r); }
  medal.visible = false; scene.add(medal);
  const medalThings = t => { medal.visible = true; const f = t < gv.taken ? xander : c.knight, k = Math.min(1, Math.max(0, (t - (gv.taken - 2 * F1)) / (4 * F1)));
    medal.position.copy(handOf(xander, 'R')).lerp(handOf(c.knight, 'L'), k * k * (3 - 2 * k)); medal.quaternion.copy(qy(f.rotation.y)); };

  // ================================================================== the block: in the plaza, the knight on his knees, bowed at it; the headsman to its west, facing it
  const BC = P(-41.0, GP, 32.0), KB = M(-41.0, 32.85, 0, GP), HM = M(-42.3, 32.3, -PI / 2, GP);
  const KQ2 = kneel(KB, GP), BOW = A.addPose(KQ2.q, { lean: .4, spine: .2, headPitch: .3 });
  // the lift, the test's calls on the headsman (bodyActingMoves.js:400, 404-405, 424-430, 455)
  const hs = c.headsman, PS = A.posesFor(hs), fwd = p => ({ ...p, headYaw: (p.headYaw ?? 0) * .3 });
  const GUARD_S = A.carryArm(hs, fwd(PS.ready), 'guard');
  const guardS = A.idle(59, { base: GUARD_S, kinds: ['reseat', 'glance'], period: 1.2, carry: 'R' });
  const LIFT_LOW = { ...A.addPose(GUARD_S, { hips: [0, 0, .1], lean: .16 }), twoHand: 1 };
  const LIFT_AT = { ...fwd(PS.slamWind), lean: -.1, spine: -.05, headPitch: .12, headRoll: 0, tilt: 0 };
  const LIFT_TOP = { ...LIFT_AT, ...A.reach(hs, LIFT_AT, { toward: [-.14, 1, -.1], extend: 1, blade: [0, .5, -.87] }), twoHand: 1 };
  const HIGH_BODY = A.addPose(fwd(PS.ready), { lean: -.06, hips: [0, -.02, .05] });
  const HIGH_GUARD = { ...HIGH_BODY, ...A.reach(hs, HIGH_BODY, { toward: [.3, .3, .62], extend: .5, blade: [.05, .95, -.3] }), twoHand: 1 };
  const lifeS = t => ({ headYaw: .07 * Math.sin(t * 2.3), spine: -.02 * Math.sin(t * 3.1) });
  const lift = A.act(hs, { base: guardS, beats: [{ name: 'the two-handed lift', at: at.lift, wind: LIFT_LOW, hit: LIFT_TOP, anticipation: 6, top: 1, strike: 5, hold: 5, settle: 6, over: .04, give: .15, then: HIGH_GUARD }], life: lifeS });
  const blockPeople = t => {
    const r = A.resolve(hs, HM, lift(t)); act(hs, { x: r.x, z: r.z, yaw: r.yaw, y: GP }, t, { ...r.q, y: GP });
    act(c.knight, { x: KQ2.x, z: KQ2.z, yaw: KQ2.yaw, y: KQ2.q.y ?? GP }, t, { ...BOW, y: KQ2.q.y ?? GP });
  };
  // the block: a squat round of elm, its top cut pale
  const wood = new T.MeshStandardMaterial({ color: 0x5e4028, roughness: .95 }), cut = new T.MeshStandardMaterial({ color: 0x9c7c56, roughness: .9 });
  const block = new T.Group(); { const b = new T.Mesh(new T.CylinderGeometry(.34, .38, .46, 12), wood); b.position.y = .23; b.castShadow = b.receiveShadow = true; block.add(b); const tp = new T.Mesh(new T.CylinderGeometry(.335, .335, .012, 12), cut); tp.position.y = .466; block.add(tp); }
  block.position.copy(BC); block.visible = false; scene.add(block);

  // ================================================================== the lenses (each made once, on the figures as posed at its key, then the frame is posed again)
  const once = (make, repose) => { let c0 = null; return (t, k) => { if (!c0) { c0 = make(); repose(t); } return c0(t, k); }; };
  const still = f0 => () => ({ pos: f0.pos.clone(), look: f0.look.clone(), fov: f0.fov, roll: f0.roll ?? 0 });
  const medalPose = t => { block.visible = false; medalPeople(t); medalThings(t); };
  const blockPose = t => { medal.visible = false; block.visible = true; blockPeople(t); };
  // the medal: a two-shot from the duke's left, the knight and the meeting hands inside, at the moment the hand is out; pushed in with an arc; both sharp
  const medalCam = twoSharp(once(() => { medalPose(gv.out); const f0 = frameFor(xander, { size: .55, height: 'eye', side: -65, fov: 36, also: [c.knight, MEET] });   // (from his left, square to the two: from his front-left the lens looked into the hall's door and the two were one shape)
    console.info('clip03 medal lens', f0.pos.toArray().map(v => +v.toFixed(2)).join(',')); return pushIn(still(f0), { from: at.medal, rate: .05, arc: .8 }); }, medalPose), xander, c.knight);
  // the block: the test's lens on the lift (bodyActingMoves.js:553: size .75, knee height, fov 48, the weapon inside, tilt -6, margin .075, two frames after the top), from his front so the
  // knight at the block is in the picture with him (the test's back-right has no one else to show)
  const blockCam = twoSharp(once(() => { blockPose(at.lift + 2 * F1); const f0 = frameFor(hs, { size: .5, side: 'frontLeft', height: 'knee', fov: 48, weapon: 1, tilt: -6, margin: .075, also: [c.knight, BC.clone().add(V(0, .5, 0))] });   // (from his front, the knight and the block between: from his front-right the knight was cut off at the frame's foot)
    console.info('clip03 block lens', f0.pos.toArray().map(v => +v.toFixed(2)).join(',')); return pushIn(still(f0), { from: at.block, rate: .03 }); }, blockPose), hs, c.knight);

  const kn = c.knight.name, hn = hs.name;
  const beats = [
    { who: 'xander', t: at.medal - .05, emotion: 'joy', amount: .85, look: () => headOf(c.knight), snap: true },
    { who: kn, t: at.medal - .05, emotion: 'joy', amount: .5, look: () => medal.position.clone(), snap: true },
    { who: kn, t: at.block - .05, emotion: 'fear', amount: .7, look: () => BC.clone(), snap: true },
    { who: hn, t: at.block - .05, emotion: 'resolve', amount: .55, look: () => headOf(c.knight), snap: true },
  ];
  return {
    shots: {
      medal: { pose: medalPose, cam: medalCam, faces: ['xander', kn], subject: [xander, c.knight], key: 'e2Medal', L: SUNRISE },
      block: { pose: blockPose, cam: blockCam, faces: [kn, hn], subject: [hs, c.knight], key: 'e2Block', L: K.LIGHT_I },
    },
    off: () => { medal.visible = false; block.visible = false; },
    beats, opening: { [kn]: 'joy', [hn]: 'resolve' }, gv, tk, MEET, BC,
  };
}
