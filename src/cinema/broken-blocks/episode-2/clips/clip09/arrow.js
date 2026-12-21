import * as T from 'three';
import * as R from '../../../../cineRide.js';
import * as AR from '../../../../cineArchery.js';
import * as A from '../../../../cineActing.js';
import { archerShot, createArrowTrail } from '../../../../cineArcherShot.js';
import { impactCam } from '../../../../cineCamera.js';
import * as K from '../common.js';
import { placeAt2 } from '../../sets.js';
import { E as E7, J } from '../clip07/timeline.js';
import { arrowTimes } from './arrowTimes.js';

// (B-28, 2026-12-14; OPPS-clip09 row 1) "You shot straight for my heart, scholar": two flashes of clip 7's arrow (CAMERA S12), re-staged in Jura's gorge (built into clip 9's world: clip09/sets.js)
// by clip 7's own calls (clip07.js:74, 86-103 the riders' road, 157-176 the archer on his shelf, 196-210 the shot; ARCHERY S2 `slow` and `hit2`, T/archeryStory.js:35-36): Galen on the shelf with the
// archery kit's bow, Haldor (uncrowned, as he rode to Goldport) on the white horse at the gallop, the arrow into his gold buckle and the fall over the croup it starts. Only the two moments are
// shown, each through the kit's own lens at its own scene time: `loose7` the release (its slow motion), `hit7` the arrival with impactCam. Bors is not in either lens and is not made.
const { PI, sin, atan2 } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const GY = 4, EAST = -PI / 2;
const atJ = (x, y, z) => placeAt2('jura', [x, y, z]);
const juraMid = x => 6 * sin(x / 30);                                   // (clip07.js:42)
const HANDS_OFF = ['sword', 'weapon', 'shield', 'mace', 'stick', 'staff', 'spear'];

/** The flash's two people, made as clip 7 makes them (clip07.js:46-53). */
export async function arrowCast() {
  const [galen, haldor] = await Promise.all([K.makeFigure('galen', { name: 'galenF' }), K.makeFigure('haldor', { name: 'haldorF' })]);
  for (const f of [galen, haldor]) for (const k of HANDS_OFF) if (f.props?.[k]) f.props[k].visible = false;
  galen.props.bow?.removeFromParent(); haldor.userData.hold = null;
  return { galen, haldor, list: [galen, haldor] };
}

/** ctx: { cast (arrowCast's), scene, act }; at: { loose, hit } the flashes' film starts. -> { pose(t), off(), cams, horse, times, faces, beats, opening, sources } */
export function arrowFlash(ctx, at) {
  const { cast: c, scene, act } = ctx, { galen, haldor } = c;
  const { TM, remap, hitFilm } = arrowTimes(at);
  let tNow = 0;
  // ---- Haldor on the white horse up the gorge's road to the arrival (clip07.js:72-74, 88-94, 99-110)
  const hHa = R.createRideHorse({ name: 'hHaldorF', coat: 'white', size: 1.68 }); hHa.visible = false; scene.add(hHa);
  const HIT_S = TM.release + TM.flight, RX = []; for (let x = -94; x <= 95; x += 4) RX.push(x);
  const keys = RX.filter(x => x <= E7.HIT_X + 12).map(x => { const [wx, , wz] = atJ(x, GY, juraMid(x) + J.OFF_H); return [HIT_S + (x - E7.HIT_X) / E7.V_PRE, wx, wz]; });
  const pHa = R.ridePath(keys, { horse: hHa, groundAt: () => GY, yaw0: EAST });
  const mHa = R.createMount(hHa, haldor, q => { const { x, z, yaw, ...rest } = q; act(haldor, { x, z, yaw }, tNow, rest); });
  const fall = R.unseat(hHa, haldor, pHa, { at: HIT_S, kind: 'back', groundAt: () => GY, seat: { hands: 'left' } });
  function haldorAt(s) {
    tNow = s; hHa.visible = haldor.visible = true; hHa.pose(pHa.at(s));
    const q = s >= HIT_S ? fall(s) : null;
    if (q) { act(haldor, { x: q.x, z: q.z, yaw: q.yaw }, s, q); R.finishFall(haldor, q); } else mHa.ride(pHa.at(s), { path: pHa, hands: 'left' });
  }
  // ---- Galen on his shelf, side-on to the road, the archery kit's bow in his left hand (clip07.js:158-176)
  const kit = AR.createArcher(galen, { hand: 'L', root: scene, cheek: .045, readyCant: 40 * PI / 180, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, ...rest } = q; act(galen, { x, z, yaw, phase, stride, run, y: q.y }, tNow, rest); } });
  const LEDGE = GY + J.SHELF, gPos = ([x, d]) => atJ(x, LEDGE, juraMid(x) + 6 + d).filter((_, i) => i !== 1);
  const AIMXZ = atJ(E7.HIT_X, GY, juraMid(E7.HIT_X) + J.OFF_H), sideOn = (from, to) => atan2(to[1] - from.z, -(to[0] - from.x));
  const STANCE = { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] };
  const [gx, gz] = gPos([J.GX, J.GD]), GM = { x: gx, z: gz }, G_YAW = sideOn(GM, [AIMXZ[0], AIMXZ[2]]);
  const gBody = (() => { const Rz = A.resolve(galen, { x: GM.x, z: GM.z, yaw: G_YAW, y: LEDGE }, STANCE); return s => ({ ...Rz.q, x: Rz.x, z: Rz.z, yaw: Rz.yaw, y: LEDGE, lean: .012 * sin(s * 1.7), tilt: .012 * sin(s * 1.3), spine: -.012 * sin(s * 2.3) }); })();
  // ---- the shot (clip07.js:197-210): the target posed where it is struck, the aim the buckle's front, then one call
  haldorAt(HIT_S); haldor.updateMatrixWorld(true);
  const plate = haldor.props.buckle.getObjectByName('gold buckle'), AIM = plate.localToWorld(V(0, 0, -.02));
  const SEQ = archerShot({ archer: galen, base: { x: GM.x, z: GM.z }, target: haldor, aim: AIM, times: TM, side: 1, wide: { margin: .28, fov: 56 },
    shooter: kit.shooter({ body: gBody, stick: { ...AR.bodyBox(haldor, 'hips', { armour: .07 }), poseAt: s => haldorAt(s), sink: .06 }, sink: .08, clear: .3 }) });
  SEQ.loose.shots.solveAll();
  scene.add(SEQ.arrow); if (SEQ.streak) scene.add(SEQ.streak);
  const trail = createArrowTrail(scene);
  const hide = () => { hHa.visible = false; SEQ.arrow.visible = false; if (SEQ.streak) SEQ.streak.visible = false; };
  hide();
  const HIT = impactCam(SEQ.cams.hit, [SEQ.impact]);
  return {
    times: { TM, hitFilm }, horse: hHa,
    pose(t) { const tp = remap(t), s = SEQ.clock(tp); haldorAt(s); tNow = s; SEQ.directAt(tp); trail.update(SEQ.flight, s); },
    off() { hide(); trail.update(null, 0); },
    cams: { loose7: (t, k) => SEQ.cams.loose(remap(t), k), hit7: (t, k) => HIT(remap(t), k) },
    faces: { loose7: ['galenF'], hit7: ['haldorF'] },
    opening: { galenF: 'resolve', haldorF: 'joy' },
    beats: [{ who: 'galenF', t: at.loose - .2, emotion: 'resolve', amount: .7 }, { who: 'haldorF', t: hitFilm, emotion: 'surprise', amount: 1 }, { who: 'haldorF', t: hitFilm + .15, emotion: 'pain', amount: .8 }],
    subject: { loose7: galen, hit7: haldor },
  };
}
