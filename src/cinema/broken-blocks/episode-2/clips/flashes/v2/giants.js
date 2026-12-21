import { createPockets, windowsOf, flashSizes, FLASH_CLOSE } from '../../../../../cinePocket.js';
import * as K from '../../common.js';
import { realmCast, realmCutaway, realmLight, raisePlaces } from '../../../pockets.js';
import { REALMS } from '../../../places.js';

// "Look at Jin, Qin, and Chu, my lord. They are giants--" (clip 21, ga-pitch1; STORY IV.4: "three giants that swagger"), the
// pocket kit's worked example (2026-12-15; film/guides/SKILL_CALLS.md rule 0c). Three flashes of 9 frames (CAMERA_SHOTS S12,
// section 13), each a ruler before his host in his realm's own place, on the game's land of that realm (episode 1's seats:
// Jin's yard in the savanna, Qin's parade ground in the badlands, Chu's deck in the mangrove swamp), each the CROWD test's
// scene A (crowdShotsFilm.js:163-195) by cineRealmHost:
//   fJin  George, Tusker beside him, Jin's wardens behind under Jin's purple   CROWD A3 standThree (the lead, from the knee)   size .54
//   fQin  Ignis, his legion behind under Qin's red sun                          CROWD A2 standFace (the cut lands on his face)  size 2.1
//   fChu  Vira crowned, two bog assassins beside her, Chu's host behind        between (the three from the waist)             size 1.0
// The action of each: the host's weapons going up, each man on his own beat, inside the 9 frames; the ruler's face from contempt
// to a proud smile (no arm move: B-34). Each in its own light (episode 1's realmJin, realmQin, realmChu: its own fog and
// horizon), the clip's own on the cut back (cinePocket createPockets().light through the clip's light function).
export const GIANTS = { fJin: 'jin', fQin: 'qin', fChu: 'chu' };
const KIND = { jin: 'lead', qin: 'face', chu: 'mid' };
const SIDE = { jin: .12, qin: -.22, chu: .2 };       // (the subject on the other side of the frame each time: section 13; chu's mid lens fits two aides too, so it asks for more: .12 sat at .04; Ignis well left, his wall, banner and host on the open side)

/** The world options for the clip's makeSets (clip 10's: { places }), so the three seats are built in its world. */
export const giantsWorld = (base = ['qi']) => ({ places: raisePlaces(Object.values(GIANTS), base) });

/** The three realms' people (made once; the clip puts `list` in its cast before its director is made). */
export async function giantsCast() {
  const [jin, qin, chu] = await Promise.all(Object.values(GIANTS).map(r => realmCast(r)));
  return { jin, qin, chu, list: [...jin.list, ...qin.list, ...chu.list] };
}

/**
 * The flashes. ctx: { stage, scene, act, sets (the clip's: its light(site, t, key, L)), cast (giantsCast's), shots (the
 * clip's cut list: [{ name, at }] with its end), fps, sun (the look's sun: the clip's own SUN), sources }.
 * -> { pk (the pockets: sync(t) each frame, light(base), sky()), windows, byShot, cams: { fJin, ... }, pose(name, t),
 *      look(name), faces: { fJin: [names] }, beats, opening, fits }
 */
export async function giantsFlashes({ stage, scene, act, sets, cast, shots, fps = 30, sun }) {
  const windows = windowsOf(shots, GIANTS).map(w => ({ ...w, flash: true }));
  const sizes = flashSizes(3, [.54, FLASH_CLOSE, 1.0]);   // (the close at 1.5, not 2.1: a flash to a place shows the place, cinePocket.js FLASH_CLOSE)
  const pk = createPockets({ windows }), R = {}, cams = {}, faces = {}, beats = [], opening = {}, fits = {};
  for (const [i, w] of windows.entries()) {
    const realm = w.pocket, a = w.at, F1 = 1 / fps;
    // the men's weapons start up from .3 s before the cut to the flash's last frame (some up, some going up, some low in its 9 frames); the two beside a ruler
    // answer 3 and 6 frames into it (the test: 9 and 15 frames after the order, here inside the 9)
    const c = await realmCutaway({ stage, scene, act, realm, cast: cast[realm], fps, seed: 11 + 7 * i, cheer: { at: a - .75, spread: .6, rise: .3 }, aidesAt: [a + 3 * F1, a + 6 * F1] });
    const H = c.host; R[w.name] = H; fits[realm] = { moved: c.fit.moved, blocked: c.fit.blocked.length, mark: c.mark };
    pk.add(realm, { light: realmLight(sets, realm), sun: K.LIGHT_I.sun, look: { name: 'natural', time: 'day', sun, sources: [], exposure: .85 } }).hold(realm, H);
    const kind = KIND[realm], o = { at: a, flash: true, len: w.end - w.at, size: sizes[i], rate: .3, x: SIDE[realm] };   // (a push of 30% a second on each: section 13)
    cams[w.name] = H.cams[kind](o);
    faces[w.name] = H.names;
    beats.push(...H.beats(a)); Object.assign(opening, H.opening);
  }
  return {
    pk, windows, byShot: GIANTS, cams, faces, beats, opening, fits, hosts: R,
    pose: (name, t) => R[name]?.pose(t),
    subject: name => R[name]?.subject(KIND[GIANTS[name]]),
    look: (name, more = {}) => pk.look(GIANTS[name], { close: KIND[GIANTS[name]] === 'face', ...more }),
    lightKey: name => REALMS[GIANTS[name]]?.light,
  };
}
