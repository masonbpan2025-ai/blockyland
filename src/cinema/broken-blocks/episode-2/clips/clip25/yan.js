import { createPockets, windowsOf } from '../../../../cinePocket.js';
import * as K from '../common.js';
import { realmCast, realmCutaway, realmLight } from '../../pockets.js';

// "March north to save Yan--" (ga-yan p4): a 9-frame flash of Yan (CAMERA_SHOTS S12), its lord Aaron before his men in the
// snow before the Frost-Iron Keep, by the pocket kit (film/guides/SKILL_CALLS.md rule 0c, B-34 parity round, 2026-12-15;
// clips/flashes/v2/giants.js is the worked example): the CROWD test's scene A by cineRealmHost (crowdShotsFilm.js:163-195),
// lens A2 standFace as a flash (his face at 1.5, his keep and a band of his men behind; A3's lens needs the two beside a ruler and
// Yan's has none: with none its frameFor got an empty `also` and threw), the host's weapons going up each on his own beat inside the 9 frames; Aaron's
// face from resolve into a shout (no arm move). Yan's own light (episode 1's realmYan), the war room's on the cut back.
export const YAN = { fYan: 'yan' };
export const yanCast = () => realmCast('yan');

/** ctx: { stage, scene, act, sets (light(site, t, key, L)), cast (yanCast's), shots (the clip's cut list), fps, sun } */
export async function yanFlash({ stage, scene, act, sets, cast, shots, fps = 30, sun }) {
  const windows = windowsOf(shots, YAN).map(w => ({ ...w, flash: true })), w = windows[0], a = w.at;
  const pk = createPockets({ windows });
  const c = await realmCutaway({ stage, scene, act, realm: 'yan', cast, fps, seed: 25, cheer: { at: a - .6, spread: .5, rise: .3 }, mood: { ruler: ['resolve', 'shout'] } });
  const H = c.host;
  pk.add('yan', { light: realmLight(sets, 'yan'), sun: K.LIGHT_I.sun, look: { name: 'natural', time: 'day', sun, sources: [], exposure: .85 } }).hold('yan', H);
  return {
    pk, windows, fit: { moved: c.fit.moved, blocked: c.fit.blocked.length, mark: c.mark },
    cam: H.cams.face({ at: a, flash: true, rate: .3, x: .12 }), faces: H.names, beats: H.beats(a), opening: H.opening,
    pose: t => H.pose(t), subject: () => H.subject('face'), look: (more = {}) => pk.look('yan', { close: true, ...more }),
  };
}
