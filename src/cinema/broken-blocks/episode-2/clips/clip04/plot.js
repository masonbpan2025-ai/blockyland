import * as A from '../../../../cineActing.js';
import { framedShot, shotKind, rackFocus } from '../../../../cineShots.js';

// (rule 15, 2026-12-15, the captions-dialogue audit, AUDIT.md B clip 4 row ba-warn p1) Under Bors's "rebellion is already at the gate": the fear he names, seen. On the dark palace terrace
// before the Gilded Throne Hall's main door (sets.js: the terrace 2 m up, x -24..28; the hall's west wall x -18, its door z 29-35), Wylan and the two frontier captains of clip 3 stand together,
// their eyes on the hall. No arm moves: they stand (BODY_ACTING S1's idle at a court's energy, as clip 5's guards); the faces are FACIAL S5's (facialActingFilm.js:147, the listener's look
// held on what he watches). The lens is CAMERA S1's `watch` (cameraShotsFilm.js:336): framedShot's two-shot from under the chins, the focus pulled from one face to the other in 12 frames
// at .45 s, its second key on the one the focus goes to; here 1.5 s, so its second key at the shot's end.
export const PLOT = { wylan: [-21.3, 26.0], cap0: [-22.1, 25.3], cap1: [-20.4, 25.1], door: [-18, 32] };   // (a knot, Wylan a half step ahead)

/** ctx: { act, at, F (the paving), wylan, cap0, cap1, S0 (the shot's start), len, REST, upper } */
export function makePlot({ act, at, F, wylan, cap0, cap1, S0, len, REST, upper }) {
  const TOP = F + 2;   // the terrace's top
  const W = (x, z) => { const [wx, , wz] = at(x, TOP, z); return [wx, wz]; };
  const [dx, dz] = W(...PLOT.door);
  const who = [[wylan, 'wylan', 61], [cap0, 'cap0', 62], [cap1, 'cap1', 63]].map(([f, k, seed]) => {
    const [x, z] = W(...PLOT[k]), yaw = Math.atan2(-(dx - x), -(dz - z)), idle = A.idle(seed, { base: REST, energy: .04, kinds: ['adjust', 'glance'] });
    return { f, x, z, yaw, idle };
  });
  const pose = t => { for (const w of who) { w.f.visible = true; for (const [k, pr] of Object.entries(w.f.props ?? {})) if (/sword|blade|scabbard/i.test(k) && pr) pr.visible = false; act(w.f, { x: w.x, z: w.z, yaw: w.yaw, phase: 0, stride: 0, y: TOP }, t, { ...upper(w.idle(t)), y: TOP }); } };
  const off = () => { for (const w of who) w.f.visible = false; };
  // (rule 0b: no sword is carried here; the story gives them none on the terrace. The scout found Wylan's cast sword in his right fist, its tip in the terrace)
  for (const w of who) for (const [k, pr] of Object.entries(w.f.props ?? {})) if (/sword|blade|scabbard/i.test(k) && pr) pr.visible = false;
  // (the test's size 1.3 from under the chins filled the frame with Wylan's face and cut his head at the top: here clip 4's own two-shot numbers (bors1: size 1.0 at the chest, side -30), on both for the 1.5 s)
  // (parity round, 2026-12-15: the test's push is 9% a second and its second key is framed on the one the focus goes to (cameraShotsFilm.js 333-335); ours went 1.0 -> 1.05
  //  on the pair. Framed on the captain alone, Wylan came between: now the pair to 1.15 in 1.5 s, 10% a second, with the test's rack focus)
  const camMake = () => rackFocus(framedShot({ pose, ease: false, subject: [wylan, cap0],
    keys: [{ t: S0, ...shotKind('twoShot'), size: 1.0, height: 'chest', fov: 40, side: -30, x: .05 }, { t: S0 + len, ...shotKind('twoShot'), size: 1.15, height: 'chest', fov: 40, side: -30, x: -.1 }] }),
  { from: wylan, to: cap0, at: S0 + .45, frames: 12, fstop: 1.2 });

  return { pose, off, camMake };
}
