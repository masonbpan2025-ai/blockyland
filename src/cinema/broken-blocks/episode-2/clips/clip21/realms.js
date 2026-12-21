import * as K from '../common.js';
import { realmCast, realmCutaway, realmLight } from '../../pockets.js';
import { REALMS } from '../../places.js';
import { flashSizes, FLASH_CLOSE } from '../../../../cinePocket.js';

// Clip 21's realms on the pocket kit (2026-12-15; film/guides/SKILL_CALLS.md rule 0c), the worked example clips/flashes/v2/giants.js made the clip's own:
//   "Look at Jin, Qin, and Chu, my lord." Each realm cuts in on its own name, a flash of 9 frames (CAMERA_SHOTS S12, section 13) on the frame Galen's marker for it lands
//   (E.JIN, E.QIN, E.CHU: the names' stressed vowels, 670, 695, 716), back to the map between them. Each a ruler before his host in his realm's own place (episode 1's
//   seats: Jin's yard in the savanna, Qin's parade ground in the badlands, Chu's deck in the mangrove swamp), the CROWD test's scene A (crowdShotsFilm.js:163-195) by
//   cineRealmHost: fJin CROWD A3 standThree (size .54), fQin CROWD A2 standFace (the kit's FLASH_CLOSE), fChu between (1.0), the kit's three sizes. Each ruler holds his prop by the kit's castHold (realmHost), the lens side as CAMERA_SHOTS section 13 says.
//   "...and ignore the Emperor": Chu's queen who crowned herself King before her host (OPPS-clip21 row 1's held medium row, the coordinator 2026-12-15; clip 1's
//   `chuThree`, which is CROWD A3 standThree): chuKing, 1.0 s, the same Chu pocket, her host's weapons up since the fChu flash.
// No arm move (B-34): the rulers stand as the test's leader stands; the aides and the host answer with their weapons, each man on his own beat.
export const REALM_SHOTS = { fJin: 'jin', fQin: 'qin', fChu: 'chu', chuKing: 'chu' };
export const FLASHES = ['fJin', 'fQin', 'fChu'];
const KIND = { fJin: 'lead', fQin: 'face', fChu: 'mid', chuKing: 'lead' };
const SIDE = { fJin: .12, fQin: -.12, fChu: .2, chuKing: .1 };      // (the subject on the other side of the frame each time: section 13)

/** The three realms' people (made once; the clip puts `list` in its cast before its director is made). */
export async function realmsCast() {
  const [jin, qin, chu] = await Promise.all(['jin', 'qin', 'chu'].map(r => realmCast(r)));
  return { jin, qin, chu, list: [...jin.list, ...qin.list, ...chu.list] };
}

/**
 * The realms' shots into the clip's pockets. ctx: { pk (the clip's createPockets, its windows set), stage, scene, act, sets, cast (realmsCast's), S (the shot
 * starts), fps, sun }. -> { cams, pose(name, t), subject(name), look(name, more), faces, beats, opening, fits }
 */
export async function realmShots({ pk, stage, scene, act, sets, cast, S, fps = 30, sun }) {
  const sizes = flashSizes(3, [.54, FLASH_CLOSE, 1.0])   /* (the lead, 2026-12-15: the kit's wider Qin close, his wall, banner and crossbowmen behind him) */, H = {}, cams = {}, faces = {}, beats = [], opening = {}, fits = {}, F1 = 1 / fps;
  for (const [i, name] of FLASHES.entries()) {
    const realm = REALM_SHOTS[name], a = S[name];
    // the men's weapons start up from .75 s before the flash's cut (some up, some going up, some low in its 9 frames); the two beside a ruler answer 3 and 6 frames into it
    const c = await realmCutaway({ stage, scene, act, realm, cast: cast[realm], fps, seed: 11 + 7 * i, cheer: { at: a - .75, spread: .6, rise: .3 }, aidesAt: [a + 3 * F1, a + 6 * F1] });
    H[realm] = c.host; fits[realm] = { moved: c.fit.moved, blocked: c.fit.blocked.length, mark: c.mark };
    pk.add(realm, { light: realmLight(sets, realm), sun: K.LIGHT_I.sun, look: { name: 'natural', time: 'day', sun, sources: [], exposure: .85 } }).hold(realm, c.host);
    Object.assign(opening, c.host.opening);
  }
  for (const [name, realm] of Object.entries(REALM_SHOTS)) {
    const a = S[name], flash = FLASHES.includes(name), i = FLASHES.indexOf(name);
    const o = flash ? { at: a, flash: true, size: sizes[i], rate: .3, x: SIDE[name] } : { at: a, len: 1.0, size: .7, height: 'chest', x: SIDE[name] };   // (a flash pushes 30% a second: section 13; chuKing as clip 1's chuThree, but from the chest and nearer, .7: from the knee the swamp's grass stood between the lens and her)
    cams[name] = H[realm].cams[KIND[name]](o);
    faces[name] = H[realm].names;
    beats.push(...H[realm].beats(a));
  }
  return {
    cams, faces, beats, opening, fits, hosts: H,
    pose: (name, t) => H[REALM_SHOTS[name]]?.pose(t),
    subject: name => H[REALM_SHOTS[name]]?.subject(KIND[name]),
    look: (name, more = {}) => pk.look(REALM_SHOTS[name], { close: KIND[name] === 'face', ...more }),
    lightKey: name => REALMS[REALM_SHOTS[name]]?.light,
  };
}
