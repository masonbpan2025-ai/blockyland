import * as T from 'three';
import { createMount, createRideBeast, ridePath } from '../../../../cineRide.js';
import { createMinecraftSword } from '../../../../minecraftWeapons.js';
import { poseFigure } from '../../../../ironFigure.js';
import { framedShot, pushIn } from '../../../../cineShots.js';
import { beacon } from '../../../../warSets.js';
import * as CS from '../../../../cineCrowdShots.js';
import * as K from '../common.js';
import { makeFigure as makeFigure1 } from '../../../episode-1/clips/common.js';

// Clip 2's flashes (B-28, 2026-12-14; the scene-max audit's clip 2 row 1): under Florin's "Fake midnight beacons? Pig-rides in pajamas?!", what he is sick of, from episode 1 (its
// STORY 280-283: woken by the beacon in his nightshirt; the third time riding the game's pig in it). CAMERA S12's flash montage (cameraShotsStory.js:74-77, cameraShotsFilm.js:366-374):
// 9 frames a flash, one action each, each lens pushed in 30 % a second, no two neighbours within 30 % of each other's size.
//   beacon   a beacon fire blazing on Goldport's north-east wall tower at midnight, its smoke going up (warSets.js beacon(): the fire and smoke the war films light their beacons with)
//   pig      Florin in his nightshirt and nightcap on the saddled pig, the carrot on a stick held out over its snout, trotting down the avenue at night: episode 1's own ride
//            (episode-1/clips/clip13.js:117-146: createRideBeast pig at 1.5, the carrot_on_a_stick in his left fist, ridePath, createMount, ride.ride with hands 'none'), from the side, whole
//   pigFace  the same, his face close (the montage's close-up: size 2.1 from the front-left, as flashC)
// Night: episode 1's SIEGE_NIGHT (its moon and sky) on these shots only, each its own shadow box.
const PI = Math.PI, F1 = 1 / 30;
const V = (x, y, z) => new T.Vector3(x, y, z);
K.SCENE_LIGHT.e2Beacon = { place: 'qi', focus: [43, 18, -55], fogNear: 90, fogFar: 460, horizon: 0x30344e, shadow: 18 };   // (in this page's memory only: episode 1's file is not edited)
K.SCENE_LIGHT.e2Pig = { place: 'qi', focus: [-64, 4, 32], fogNear: 90, fogFar: 460, horizon: 0x30344e, shadow: 14 };

/** Florin in his nightclothes (episode 1's florinNight, as its clip 13 makes him), his pig and his carrot on a stick. */
export async function flashCast() {
  const florin = await makeFigure1('florinNight', null, { name: 'florinNight' });
  for (const o of Object.values(florin.props ?? {})) if (o?.parent === florin.handR || o?.parent === florin.handL) o.visible = false;   // (episode-1/clips/clip13.js:51-55)
  // (episode-1/clips/clip10.js:287-296: the pajamas replace the robe's material list; the unused robe groups are dropped so the fabric fits the compact atlas)
  florin.traverse(mesh => {
    if (!mesh.isMesh || !Array.isArray(mesh.material)) return;
    const groups = mesh.geometry.groups.filter(g => mesh.material[g.materialIndex]);
    if (groups.length === mesh.geometry.groups.length) return;
    const geometry = mesh.geometry.clone(); geometry.clearGroups();
    for (const { start, count, materialIndex } of groups) geometry.addGroup(start, count, materialIndex);
    mesh.geometry = geometry;
  });
  const pig = createRideBeast({ kind: 'pig', size: 1.5, name: 'florinPig' });
  const rod = await createMinecraftSword(florin.handL, 'carrot_on_a_stick', { length: .98, hand: 'L' });
  florin.props.carrot = rod;
  return { florin, pig, rod, list: [florin] };
}

/** ctx: { cast (flashCast's), scene, place (x, y, z) -> world [x, y, z] }; at: { beacon, pig, pigFace } (each shot's start). */
export function flashScenes(ctx, at) {
  const { cast: c, scene, place } = ctx;
  const P = (x, y, z) => V(...place(x, y, z));
  // ================================================================== the beacon on the north-east wall tower (its top at y 18)
  const fire = beacon(scene, place(43, 18, -55), { size: 2.4, light: 30 }); fire.visible = false;
  const beaconPose = t => { fire.userData.update(t, 1); };
  // the lens: over the wall walk, level with the tower's top, the sea beyond; a thing has no frameFor, so the lens is placed, and pushed as the montage's are
  const beaconPush = pushIn(() => ({ pos: P(25, 20, -50), look: P(43, 19.6, -55), fov: 36, roll: 0 }), { from: at.beacon, rate: .3 });
  const beaconCam = (t, k) => { const cm = beaconPush(t, k); return CS.deepLens(cm, cm.pos.distanceTo(cm.look), 8); };   // (no face to focus on: the fire and its tower sharp, as episode 1 focuses its fires)
  // ================================================================== the pig ride, down the avenue west of the plaza (paved, y 4), heading east
  const { florin, pig, rod } = c;
  scene.add(pig); pig.visible = false;
  const t0 = at.pig - 1.0, t1 = at.pigFace + .6;
  const pigRoute = ridePath([[t0, -71.0, 31.4], [t1, -64.2, 31.4]].map(([t, x, z]) => { const [wx, , wz] = place(x, 0, z); return [t, wx, wz]; }), { horse: pig, groundAt: () => place(0, 4, 0)[1], yaw0: -PI / 2 });
  const ride = createMount(pig, florin, keys => { poseFigure(florin, keys); florin.visible = true; });
  // (episode-1/clips/clip13.js:128-146, the rider and his rod; no stop, no gesture and no turn here: the trot alone)
  function rider(t) {
    const state = pigRoute.at(t), hurry = T.MathUtils.smoothstep(state.v ?? 0, 2.2, 4.3);
    pig.visible = true;
    ride.ride(state, { path: pigRoute, hands: 'none', steady: .70 - .21 * hurry, extra: {
      lean: .11 * hurry, armL: [1.08 + .09 * hurry, -.28], elbowL: .43, armR: [.32, .17], elbowR: .62, headPitch: .14 - .09 * hurry,
    } });
    const fwd = V(-Math.sin(state.yaw), 0, -Math.cos(state.yaw)), up = V(0, 1, 0), y = fwd.clone().add(up).normalize();
    const x = y.clone().cross(up).negate().normalize(), z = x.clone().cross(y).normalize();
    const transform = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
    rod.quaternion.copy(florin.handL.getWorldQuaternion(new T.Quaternion()).invert().multiply(transform));
  }
  // the montage's lenses (cameraShotsFilm.js:369-374): framedShot on the one man at a key one frame in, pushed in 30 % a second. The wide whole (flashA: .5 from the shin, tilt 8,
  // fov 44); the close-up (flashC: 2.1 at the chest from the front-left, tilt 6, fov 32, x .1)
  // (the tilt sweep, 2026-12-15: level, no battle here)
  const pigCam = () => pushIn(framedShot({ pose: rider, subject: florin, keys: [{ t: at.pig + F1, size: .5, height: 'shin', side: 'left', tilt: 0, fov: 44, x: -.1, whole: true }] }), { from: at.pig, rate: .3 });
  const faceCam = () => pushIn(framedShot({ pose: rider, subject: florin, keys: [{ t: at.pigFace + F1, size: 1.5, height: 'chest', side: 'frontRight', tilt: 0, fov: 32, x: -.1 }] }), { from: at.pigFace, rate: .3 });
  const lazy = (make, repose) => { let cam = null; return (t, k) => { if (!cam) { cam = make(); repose(t); } return cam(t, k); }; };
  const off = () => { fire.visible = false; pig.visible = false; };
  const moon = { kind: 'moon', dir: K.SIEGE_NIGHT.sun };
  return {
    shots: {
      beacon: { pose: t => { pig.visible = false; beaconPose(t); }, cam: beaconCam, faces: [], subject: null, key: 'e2Beacon', L: K.SIEGE_NIGHT, night: true,
        sources: [moon, { at: place(43, 19.5, -55), kind: 'fire', color: '#ffa040', intensity: 30 }] },
      pig: { pose: t => { fire.visible = false; rider(t); }, cam: lazy(pigCam, rider), faces: ['florinNight'], subject: florin, key: 'e2Pig', L: K.SIEGE_NIGHT, night: true, sources: [moon] },
      pigFace: { pose: t => { fire.visible = false; rider(t); }, cam: lazy(faceCam, rider), faces: ['florinNight'], subject: florin, key: 'e2Pig', L: K.SIEGE_NIGHT, night: true, sources: [moon] },
    },
    off,
    beats: [{ who: 'florinNight', t: at.pig - .2, emotion: 'alarm', amount: .85, look: () => florin.position.clone().add(V(0, 1, 0)).addScaledVector(V(-Math.sin(florin.rotation.y), 0, -Math.cos(florin.rotation.y)), 4), snap: true }],
    opening: { florinNight: 'alarm' },
  };
}
