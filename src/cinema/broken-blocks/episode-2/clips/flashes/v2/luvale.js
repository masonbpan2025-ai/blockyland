import * as T from 'three';
import { createPockets, windowsOf, checkWindows, flashPush } from '../../../../../cinePocket.js';
import * as K from '../../common.js';
import { buildLuvale, landPlan2, placeAt2 } from '../../../sets.js';

// "And Prince Jasper rides west with me to LUVALE." (clip 4, ga-flee; the menu's rule-15 row, made with the pocket kit, 2026-12-15:
// film/guides/SKILL_CALLS.md rule 0c, clips/flashes/v2/giants.js the worked example): CAMERA_SHOTS S12's flash (9 frames, the montage's
// wide, a push of 30% a second) of Luvale's city gate in its east wall (places.js luvaleGate: episode 2's buildLuvale), from the road
// before it, where Galen is taking the prince. Nobody in it: the place the line names, by day (Luvale's own light, clip 11's e2GateLu),
// the midnight plaza's own again at the cut back.
K.SCENE_LIGHT.e2GateLu ??= { focus: placeAt2('luvale', [-30, 4, 0]), fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 40 };   // (clip11/sets.js:16, the same)
export const LUVALE = { luF: 'luvale' };
/** The world options for a Goldport clip's makeSets: Luvale built beside it, and its land. */
export const luvaleWorld = () => ({ edit: st => buildLuvale(st), land: landPlan2(['luvale']).places });

/** ctx: { sets (light(site, t, key)), shots (the clip's cut list with its end), fps } */
export function luvaleFlash({ sets, shots, fps = 30 }) {
  const windows = windowsOf(shots, LUVALE).map(w => ({ ...w, flash: true })), cuts = [...shots.map(s => s.at), shots.end];
  const problems = checkWindows(windows, cuts, { fps }), w = windows[0];
  const pk = createPockets({ windows });
  pk.add('luvale', { light: (site, t) => sets.light(site, t, 'e2GateLu'), sun: K.LIGHT_I.sun, look: { name: 'natural', time: 'day', sources: [], exposure: .85 } });
  const P = (x, y, z) => new T.Vector3(...placeAt2('luvale', [x, y, z]));
  // the gate (sets.js luvale: x -17..-16, z -3..3, 8 m tall) between its two towers (z -11..-5 and 5..11, to y 17), from the highway 25 m out,
  // a little to the south, at a rider's eye: the whole gate and both towers in the frame
  const cam = flashPush(() => ({ pos: P(8.0, 6.6, 5.0), look: P(-16.5, 9.5, 0), fov: 44, roll: 0 }), w.at, { rate: .3 });
  return { pk, windows, problems, cam, faces: [], look: (more = {}) => pk.look('luvale', { subject: P(-16.5, 6, 0), ...more }) };
}
