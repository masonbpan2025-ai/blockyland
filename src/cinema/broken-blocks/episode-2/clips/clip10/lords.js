import * as T from 'three';
import * as A from '../../../../cineActing.js';
import * as Camera from '../../../../cineCrowdShots.js';
import { makeFigure as makeFigure1 } from '../../../episode-1/clips/common.js';
import { crownOn } from '../clip01/flash.js';
import * as K from '../common.js';
import { LORDS_LEN } from './timeline.js';

// THE REALMS' LORDS, JUDGING (B-28 scene-max row 2, 2026-12-14; EP/build-critic/scene-max/OPPS-clip10.md): the flash under Galen's "Invade now and every realm sees a bully, not a leader." (STORY III.1).
// FACIAL_ACTING S5's court line-up (skillTests/facialActingFilm.js:296-302, lineCam :300): people of rank side by side, every face its own, a dolly along the line at chest height 3.5 m off, at most five in focus
// (fewSharp), with S4's `doubt` and `contempt`, one face after another as the lens passes it, as if Haldor stood before them. Four rulers (Lord Aaron of Yan, Duke Lucian of Luvale, Emperor Ilian, Chu's ruler Vira) stand along the war room's west wall, facing east; two braziers' worth of warm light (one PointLight, on only in the flash) is the light. Nobody is in the war room's
// other shots: they are hidden outside this one.
const PI = Math.PI, GY = 6;
const V = (x, y, z) => new T.Vector3(x, y, z);
const sm = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
// (the lead's note, 2026-12-15: the rulers must read as ELSEWHERE, not in Haldor's war room) the line stands in the Gilded Throne Hall's west pocket (z 34, x -6..-2.4: Goldport's hall, the one place of this world that is not the war room: other walls, other floor), facing north,
// the lens 3.5 m north of it; the hall's own light (a key of its own, e2Council) and two braziers in front of the line, warm, in the flash only
const LINE_Z = 34, XS = [-6.0, -4.8, -3.6, -2.4], OFF = 3.5;
K.SCENE_LIGHT.e2Council = { place: 'qi', focus: [-4.2, 7, LINE_Z], fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 14 };   // (this page's memory only)
// the test's two braziers in front of the line (facialActingFilm.js:71-72, out of the lens's sides), and two more behind it, in the hall's own warm light, so the cut says another place at a glance (the lead, 2026-12-15)
export const BRAZIER_AT = [[-7.6, GY + 1.3, 32.0, 24], [-0.8, GY + 1.3, 32.0, 24], [-11.5, GY + 1.5, 38.5, 22], [3.5, GY + 1.5, 38.5, 22]];

/** The flash's people (from the builder before's draft, 2026-12-14): the four rulers the cast has, "every realm": Lord Aaron of Yan, Duke Lucian of Luvale, Emperor Ilian, and Chu's ruler (episode 1's Vira, crowned as clip 1's flash does, clip01/flash.js crownOn). Weapons hidden. */
export async function lordsCast() {
  const [aaron, lucian, emperor, vira] = await Promise.all([K.makeFigure('aaron', { name: 'lordAaron' }), K.makeFigure('lucian', { name: 'lordLucian' }), K.makeFigure('emperorIlian', { name: 'lordEmperor' }), makeFigure1('vira', null, { name: 'lordVira' })]);
  const list = [aaron, lucian, emperor, vira];   // (left to right as the lens sees them: Yan, Luvale, the Emperor, Chu)
  for (const f of list) for (const k of ['bow', 'arrow', 'quiver', 'potion', 'sword', 'weapon', 'shield', 'mace', 'spear', 'staff', 'stick', 'tip', 'crop']) if (f.props?.[k]) f.props[k].visible = false;
  crownOn(vira);
  return { list };
}

/** The flash at film time `at` (its shot's start). ctx: { cast (lordsCast's), act(fig, w, t, q), place: (x, y, z) -> world [x, y, z] }; lamps: the braziers (rig.practical's), pushed in by the clip. */
export function lordsFlash(ctx, at) {
  const { cast: c, act, place } = ctx;
  const P = (x, y, z) => V(...place(x, y, z));
  const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .03, headPitch: .02 });
  const idles = c.list.map((_, i) => A.idle(91 + i, { base: REST, energy: .04, kinds: ['adjust'] }));
  const marks = c.list.map((f, i) => { const [x, , z] = place(XS[i], GY, LINE_Z); return { x, z, yaw: 0, y: GY }; });   // (facing north, toward the lens)
  const lamps = [];
  const pose = t => { lamps.forEach((l, i) => { l.group.visible = true; l.set(1 + .1 * Math.sin(t * 9.7 + i * 2) + .07 * Math.sin(t * 21.3 + i)); }); c.list.forEach((f, i) => { f.visible = true; const r = A.resolve(f, marks[i], idles[i](t)); act(f, { x: r.x, z: r.z, yaw: r.yaw, y: GY }, t, { ...r.q, y: GY }); }); };
  const off = () => { lamps.forEach(l => { l.group.visible = false; l.set(0); }); for (const f of c.list) f.visible = false; };
  off();
  // FACIAL S5's lineCam (facialActingFilm.js:300): along the line at chest height, 3.5 m off, eased as the test's (.7 smooth + .3 linear), fov 30
  const dollyX = t => { const u = sm(at, at + LORDS_LEN, t) * .7 + Math.min(1, Math.max(0, (t - at) / LORDS_LEN)) * .3; return XS[0] + .25 + (XS[3] - XS[0] - .5) * u; };
  const cam = (t, k) => { const x = dollyX(t); return Camera.fewSharp({ pos: P(x, GY + 1.72, LINE_Z - OFF), look: P(x, GY + 1.66, LINE_Z), fov: 30, roll: 0 }, c.list.map(f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); }), { behind: 3 }); };
  const nearest = t => { const x = dollyX(t); let b = 0; XS.forEach((v, i) => { if (Math.abs(v - x) < Math.abs(XS[b] - x)) b = i; }); return c.list[b]; };
  // each face its own: doubt, then contempt, one after another as the lens comes to it (S4's emotions; each looks at the man who would stand before them)
  const toHaldor = P(-4.2, GY + 1.75, LINE_Z - OFF);
  const beats = c.list.flatMap((f, i) => [{ who: f.name, t: at + .05 + .34 * i, emotion: 'doubt', amount: .55, look: () => toHaldor }, { who: f.name, t: at + .3 + .34 * i, emotion: 'contempt', amount: [.8, .9, .7, .85][i], look: () => toHaldor }]);
  return { len: LORDS_LEN, pose, off, cam, nearest, lamps, faces: c.list.map(f => f.name), subject: c.list, beats, opening: Object.fromEntries(c.list.map(f => [f.name, 'neutral'])), key: 'e2Council' };
}
