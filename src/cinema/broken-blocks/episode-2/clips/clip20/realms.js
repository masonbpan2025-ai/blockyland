import * as K from '../common.js';
import { realmCast, realmCutaway, realmLight } from '../../pockets.js';
import { REALMS } from '../../places.js';
import { FLASH_CLOSE } from '../../../../cinePocket.js';

// Clip 20's three realms on the pocket kit (B-36, 2026-12-15; SKILL_CALLS rule 0c; the worked example is clip 21's clip21/realms.js, which this copies): under Galen's "every realm under heaven will know Qi is faithless" the picture
// goes to the rulers of Jin, Qin and Chu, each in his realm's own place before his host (episode 1's seats), HEARING it and turning cold. Clip 21's are 9-frame flashes on the markers' landing with the hosts' weapons going up; these are holds of
// 1.0-1.5 s (a face held long enough to read), the men standing and listening, no weapon raised (the cheer put out of reach), the ruler's face going from a listening calm into a cold contempt, the two beside him resolved.
// Each: the CROWD test's scene A by cineRealmHost (fJin A3 standThree, fQin A2 standFace, fChu between), the kit's lenses at the sizes of clip 21's, at a held push (8% a second).
export const REALM_SHOTS = { fJin: 'jin', fQin: 'qin', fChu: 'chu' };
export const HOLDS = ['fJin', 'fQin', 'fChu'];
const KIND = { fJin: 'lead', fQin: 'face', fChu: 'mid' };
const SIDE = { fJin: .12, fQin: -.12, fChu: .2 };
const SIZE = { fJin: .54, fQin: FLASH_CLOSE, fChu: 1.0 };
const FAR = 1e6;

export async function realmsCast() {
  const [jin, qin, chu] = await Promise.all(['jin', 'qin', 'chu'].map(r => realmCast(r)));
  return { jin, qin, chu, list: [...jin.list, ...qin.list, ...chu.list] };
}

/** ctx: { pk, stage, scene, act, sets, cast (realmsCast's), S (the shot starts), len (name -> seconds), fps, sun } -> { cams, pose(name, t), subject, look, faces, beats, opening, fits } */
export async function realmShots({ pk, stage, scene, act, sets, cast, S, len, fps = 30, sun }) {
  const H = {}, cams = {}, faces = {}, beats = [], opening = {}, fits = {};
  for (const [i, name] of HOLDS.entries()) {
    const realm = REALM_SHOTS[name];
    const c = await realmCutaway({ stage, scene, act, realm, cast: cast[realm], fps, seed: 11 + 7 * i, cheer: { at: FAR, spread: .6, rise: .3 }, aidesAt: [FAR, FAR], mood: { ruler: ['calm', 'contempt'], aides: ['resolve', 'resolve'] } });
    H[realm] = c.host; fits[realm] = { moved: c.fit.moved, blocked: c.fit.blocked.length, mark: c.mark };
    pk.add(realm, { light: realmLight(sets, realm), sun: K.LIGHT_I.sun, look: { name: 'natural', time: 'day', sun, sources: [], exposure: .85 } }).hold(realm, c.host);
    Object.assign(opening, c.host.opening);
  }
  for (const name of HOLDS) {
    const realm = REALM_SHOTS[name], a = S[name];
    cams[name] = H[realm].cams[KIND[name]]({ at: a, len: len[name], size: SIZE[name], rate: .08, x: SIDE[name] });
    faces[name] = H[realm].names;
    beats.push(...H[realm].beats(a + .35));
  }
  return {
    cams, faces, beats, opening, fits, hosts: H,
    pose: (name, t) => H[REALM_SHOTS[name]]?.pose(t),
    subject: name => H[REALM_SHOTS[name]]?.subject(KIND[name]),
    look: (name, more = {}) => pk.look(REALM_SHOTS[name], { close: KIND[name] === 'face', ...more }),
    lightKey: name => REALMS[REALM_SHOTS[name]]?.light,
  };
}
