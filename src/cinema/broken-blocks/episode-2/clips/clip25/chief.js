import * as T from 'three';
import { createPockets, windowsOf, fitLayout } from '../../../../cinePocket.js';
import { realmHost, hostCrowd } from '../../../../cineRealmHost.js';
import * as K from '../common.js';
import * as EC from '../../cast.js';
import { CAST, buildEntry } from '../../castIndex.js';
import { addSnowSkirt } from '../../snowCloak.js';
import { clearOf } from '../../pockets.js';
import { LIGHT_DAWN } from '../clip24/sets.js';

// "...and the raiders are laughing at the Emperor's name" (ga-yan p3, B-34 follow-up 2026-12-15, the coordinator's list item 3): a 9-frame flash of the Raider
// Chief laughing before his host on the white field before Yan's keep (CAMERA_SHOTS S12's flash; the CROWD test's scene A by cineRealmHost, its lens A2 standFace
// as a flash, crowdShotsFilm.js:163-195), by the pocket kit (film/guides/SKILL_CALLS.md rule 0c) as clip25/yan.js makes Yan's: the place is clip 24's
// (places.js `yanSnow`: clip24/sets.js snowField, raised in this world by makeSets' `edits`), the ruler clip 24's Chief with his battle-axe as his cast page holds
// it, no one beside him (the records name no aide of his), the host clip 24's two raider templates in their snow cloaks (the pillager's crossbow put away: no
// crossbow is a way to fight), their axes going up each on his own beat inside the 9 frames. His face from contempt into the laugh (clip 24's joy .85 on
// ct1, no arm move). Clip 24's dawn light (e2Yan, LIGHT_DAWN), the war room's again on the cut back.
// (frames 04:25: from the side the lens chose to keep the axe off his face the laugh was in profile, the mouth turned away: from his front, the axe at his shoulder beside his head)
export const CHIEF = { fChief: 'chief' };
const SEAT = { at: [92, -42], yaw: -1.98 };   // (yan's own x, z: before the gate; turned to the low sun in the south-east (LIGHT_DAWN's [.82, .27, .36]) so his face is lit, frames 04:18: facing the wall it was in shadow; the host behind him, the keep beyond)
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };

/** The Chief (renamed: clip 25 has no other) and the host's two templates, as clip 24 makes them (clip24.js:49-50, 62). */
export async function chiefCast() {
  const [ruler, tPill, tVind] = await Promise.all([K.makeFigure('raiderChief', { name: 'chiefF' }), copy('raiderPillager0', () => EC.raiderPillager(1), 'chiefT0'), copy('raiderVindicator0', () => EC.raiderVindicator(0), 'chiefT1')]);
  addSnowSkirt(tPill); addSnowSkirt(tVind);
  // the mouth's planes 3 mm in front of the cheeks' (the scout 04:28: FLICKER on the laugh seen from his front, cheek and mouth in one plane): along the face's way (the head's -z) in each mesh's own frame
  ruler.updateMatrixWorld(true);
  const outW = new T.Vector3(0, 0, -1).applyQuaternion(ruler.head.getWorldQuaternion(new T.Quaternion()));
  ruler.getObjectByName('actingFace')?.traverse(m => { if (!m.isMesh || !/mouth/.test(m.name)) return; const o = outW.clone().applyQuaternion(m.getWorldQuaternion(new T.Quaternion()).invert()).multiplyScalar(.003); m.geometry = m.geometry.clone().translate(o.x, o.y, o.z); });
  return { ruler, aides: [], templates: [tPill, tVind], list: [ruler] };
}

/** ctx: { stage, scene, act, sets (light(site, t, key, L)), cast (chiefCast's), shots (the clip's cut list), fps } */
export async function chiefFlash({ stage, scene, act, sets, cast, shots, fps = 30 }) {
  const windows = windowsOf(shots, CHIEF).map(w => ({ ...w, flash: true })), a = windows[0].at, y = 4;
  const pk = createPockets({ windows });
  const L = { rows: 4, cols: 12 }, [wx, , wz] = K.placeAt('yan', [SEAT.at[0], 0, SEAT.at[1]]);
  const fit = fitLayout({ x: wx, z: wz, yaw: SEAT.yaw }, clearOf(stage, y), { layout: { aides: 0, ...L }, yaws: [0, Math.PI / 2, -Math.PI / 2, Math.PI], rings: 12, step: 4 });
  const mark = fit.mark ? { ...fit.mark, y } : { x: wx, z: wz, yaw: SEAT.yaw, y };
  const crowd = await hostCrowd(scene, cast.templates, L.rows * L.cols, { keep: ['axe', 'weapon', 'sword'] });
  const H = realmHost({ scene, ruler: cast.ruler, aides: [], crowd, act, mark, layout: L, seed: 26, cheer: { at: a - .6, spread: .5, rise: .3 }, fps, mood: { ruler: ['contempt', 'joy'] } });
  pk.add('chief', { light: (site, t) => sets.light(site, t, 'e2Yan', LIGHT_DAWN), sun: LIGHT_DAWN.sun,
    look: { name: 'natural', time: 'day', sun: { dir: [.82, .27, .36], color: '#ffe2bc', intensity: 1.0, shadow: .8, soft: .06 }, sources: [], exposure: .95 } }).hold('chief', H);
  return {
    pk, windows, fit: { moved: fit.moved, blocked: fit.blocked.length, mark },
    cam: H.cams.face({ at: a, flash: true, rate: .3, x: .12, side: 'front' }), faces: H.names, beats: H.beats(a), opening: H.opening,
    pose: t => H.pose(t), subject: () => H.subject('face'), look: (more = {}) => pk.look('chief', { close: true, ...more }),
  };
}
