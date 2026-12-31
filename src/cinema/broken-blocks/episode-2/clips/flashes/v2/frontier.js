import * as T from 'three';
import { BLOCKS as B } from '../../../../../../blocks.js';
import { createPockets, windowsOf, checkWindows, flashPush } from '../../../../../cinePocket.js';
import * as A from '../../../../../cineActing.js';
import * as K from '../../common.js';
import { raisePlaces } from '../../../pockets.js';
import { REALMS } from '../../../places.js';
import { buildWatchtower } from '../../../sets.js';

// "Frontier captains--no relief for you this winter!" (clip 3, xa-decree; the pocket kit's rows, 2026-12-15, film/guides/SKILL_CALLS.md
// rule 0c; clips/flashes/v2/giants.js is the worked example): CAMERA_SHOTS S12's flash (9 frames, the montage's medium, a push of 30% a
// second) of the two frontier captains standing in the snow before the northern frontier's keep (places.js yanKeep: episode 1's
// Frost-Iron Keep, raised by raisePlaces(['yan']); its white field as clip 24 makes it), its gate behind them. They are the hall's two
// captains (cast.js frontierCaptain(0) and (1)) as copies, so the hall's own stay kneeling; each stands his own cold stance, hunched,
// head down (no arm move: the story names none); their faces grief, as in the hall. Yan's own light (episode 1's realmYan), the hall's
// again at the cut back (cinePocket createPockets().light through clip 3's light function).
export const FRONTIER = { yanF: 'yan' };

/** clip 24's white field (clip24/sets.js:44-55), the part before the gate: its trees and plants cleared, its surface the snow block. */
export function whiteField(st) {
  buildWatchtower(st);   // (2026-12-22: Yan's castle, yanCastle.js)
  const [fox, , foz] = K.placeAt('yan', [0, 0, 0]);
  const ch = (x, z) => st.world.getChunk(Math.floor(x / 16), Math.floor(z / 16)), vox = (x, y, z) => ch(x, z)?.getVoxel((x % 16 + 16) % 16, y, (z % 16 + 16) % 16);
  for (let x = 84; x <= 110; x++) for (let z = -56; z <= -36; z++) {
    const wx = x + fox, wz = z + foz, top = vox(wx, 3, wz);
    if (top === undefined || top === B.AIR) continue;
    for (let y = 4; y <= 34; y++) { const id = vox(wx, y, wz); if (id && /LEAVES|LOG|SNOW|ICE|FERN|GRASS|BUSH|MOSS/.test(Object.keys(B).find(k => B[k] === id) ?? '')) st.put(wx, y, wz, B.AIR); }
    st.put(wx, 3, wz, B.SNOW);
  }
}
/** The world options for clip 3's makeSets: Yan's place raised beside Goldport's, and its field. */
export const frontierWorld = (base = ['qi']) => ({ places: raisePlaces(['yan'], base), edit: whiteField });

const Y = 4, MARKS = [[95.6, -52.7], [97.5, -52.3]], FACE = Math.PI;   // (the ground's top; the two a step apart, 7 m before the gate (z -59.9); facing the field, +z: clip 24's SOUTH)
/** ctx: { act (the clip's), sets (light(site, t, key, L)), cast: [the two copies], shots (the clip's cut list with its end), fps } */
export function frontierFlash({ act, sets, cast: [a, b], shots, fps = 30 }) {
  const windows = windowsOf(shots, FRONTIER).map(w => ({ ...w, flash: true })), cuts = [...shots.map(s => s.at), shots.end];
  const problems = checkWindows(windows, cuts, { fps }), w = windows[0];
  const pk = createPockets({ windows });
  pk.add('yan', { light: (site, t) => sets.light(site, t, REALMS.yan.light, K.LIGHT_I), sun: K.LIGHT_I.sun, look: { name: 'natural', time: 'day', sources: [], exposure: .85 } }).hold('yan', a, b);
  const P = (x, y, z) => new T.Vector3(...K.placeAt('yan', [x, y, z]));
  const COLD = [A.addPose(A.POSES.restStand, { lean: .08, spine: .1, headPitch: .16 }), A.addPose(A.mirrorPose(A.POSES.restStand), { lean: .05, spine: .08, headPitch: .1, twist: .06 })];
  const pose = t => [a, b].forEach((f, i) => { const [x, z] = MARKS[i], [wx, , wz] = K.placeAt('yan', [x, Y, z]); act(f, { x: wx, z: wz, yaw: FACE + (i ? -.12 : .1), y: Y }, t, COLD[i]); });
  // the montage's medium from the field, at their chests, the gate and the keep's wall behind them; pushed in 30% a second
  const cam = flashPush(() => ({ pos: P(96.9, Y + 1.5, -48.6), look: P(96.55, Y + 1.3, -52.5), fov: 36, roll: 0 }), w.at, { rate: .3 });
  return { pk, windows, problems, pose, cam, faces: [a.name, b.name], subject: [a, b], key: REALMS.yan.light, L: K.LIGHT_I,
    opening: { [a.name]: 'grief', [b.name]: 'grief' }, look: (more = {}) => pk.look('yan', { subject: [a, b], ...more }) };
}
