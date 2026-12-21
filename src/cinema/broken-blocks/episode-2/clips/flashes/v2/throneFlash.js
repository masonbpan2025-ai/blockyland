import * as T from 'three';
import { createPockets, windowsOf, checkWindows, flashPush } from '../../../../../cinePocket.js';
import * as K from '../../common.js';
import { raiseThrone, restingCrown } from '../../clip03/throne.js';

// The empty throne with the crown on its cushion, as a pocket flash (the pocket kit's rows, 2026-12-15; film/guides/SKILL_CALLS.md
// rule 0c). The place is places.js `goldportThrone` (clip03/throne.js) in the clip's own Goldport hall (buildGoldport); the prop is
// the cast's crown (cast.js xander(): C.crown) at rest where clip 5 left it. The lens is CAMERA_SHOTS S12's flash (section 13):
// 9 frames, one size of the montage's, a push of 30% a second (cinePocket flashPush), on a thing, so laid on the place (as clip 5's
// `crown`) rather than sized on a figure. Two sizes, so the two clips that use it do not repeat each other:
//   whole  the throne whole from the south-west, 30 degrees off its front, 4.2 m: the montage's medium (clip 6, "The throne is empty!")
//   close  the crown on the cushion from the north-west, 32 degrees off its front and above it, 2.2 m: the montage's close (clip 8, ja-tea4)
// Coordinates are the hall's (clip 3's `at`: K.placeAt('qi', ...)).
export const THRONE_LENS = {
  whole: { pos: [12.0, 9.9, 30.0], look: [15.6, 9.05, 32.1], fov: 32 },   // (first try 5.2 m at fov 34: the throne under half the frame, white hall round it)
  close: { pos: [13.7, 9.5, 33.4], look: [15.57, 8.7, 32.21], fov: 28 },
};

/**
 * shots: the clip's cut list ([{ name, at }] with its end); byShot: { shotName: 'throne' }; lens: { shotName: 'whole' | 'close' }.
 * raise: build the throne and its window light here (a clip whose hall has no throne yet); else the clip's own (clip 8's, from
 * clip09/sets.js dressHall) and `crown` its own crown, which its own code puts on the cushion before the crowning.
 * light(site, t): the pocket's light (the clip's light with the hall's key, e2Hall). -> { pk, windows, problems (checkWindows: []),
 * cams, prop, seat, look(name, more) }
 */
export function throneFlash({ scene, at, shots, byShot, lens = {}, fps = 30, raise = true, crown = null, scale = 1, light, sun = K.LIGHT_I.sun, sources = [], look = {} }) {
  const windows = windowsOf(shots, byShot).map(w => ({ ...w, flash: true }));
  const cuts = [...shots.map(s => s.at), shots.end], problems = checkWindows(windows, cuts, { fps });
  const pk = createPockets({ windows });
  const place = raise ? raiseThrone(scene, at) : null;
  const prop = crown ?? restingCrown(scene, at, { scale });
  pk.add('throne', { light, sun, look: { name: 'natural', time: 'day', sources: place?.sources ?? sources, ...look } });
  // (the throne and the crown show only in the flash's window; the window lamps stay lit, as clip 8's do: a light that came and went would recompile the shaders on the cut)
  if (raise) pk.hold('throne', place.seat, prop);
  const V = (x, y, z) => new T.Vector3(...at(x, y, z)), cams = {};
  for (const w of windows) { const L = THRONE_LENS[lens[w.name] ?? 'whole']; cams[w.name] = flashPush(() => ({ pos: V(...L.pos), look: V(...L.look), fov: L.fov, roll: 0 }), w.at, { rate: .3 }); }
  const subject = () => prop.getWorldPosition(new T.Vector3());
  return { pk, windows, problems, cams, prop, seat: place?.seat ?? null, sources: place?.sources ?? sources, look: (name, more = {}) => pk.look('throne', { subject, close: lens[name] === 'close', ...more }) };
}
