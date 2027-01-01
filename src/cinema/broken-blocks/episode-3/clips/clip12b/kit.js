import * as T from 'three';
import * as A from '../../../../cineActing.js';
import * as G from '../../../../cineGesture.js';
import * as Camera from '../../../../cineCrowdShots.js';
import { pushIn, frameFor, shotKind, rackFocus } from '../../../../cineShots.js';
import * as E2 from '../../../episode-2/cast.js';
import { hostCrowd, realmHost } from '../../../../cineRealmHost.js';
import { fitLayout } from '../../../../cinePocket.js';
import { realmCutaway, realmBanner, clearOf } from '../../../episode-2/pockets.js';
import { raiseHouses, raiseStonehill } from '../../pockets.js';
import { placeAt3, landPlan3, G0 } from '../../sets.js';
import { LIGHT_AM, TOP } from '../clip11/sets.js';
import * as E3 from '../../cast.js';
import { CAST, buildEntry } from '../../castIndex.js';
import * as K from '../common.js';

// What clips 12b (the war room) and 12c (the call to the banners) share (B-41, 2026-12-28): a figure's rest and its lenses (episode 2's clip 25's kit), a realm's ruler before his host (cineRealmHost with
// this episode's own people), and Stonehill's families before the houses Qi built them.
export const V = (x, y, z) => new T.Vector3(x, y, z);
export const sm = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
export const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .03, headPitch: .03 });
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
export const live = (seed, base = REST, energy = .02) => { const i = A.idle(seed, { base: { ...base, headRoll: 0 }, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
export const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
export const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
export const bare = f => { for (const k of ['sword', 'weapon', 'bow', 'shield', 'mace', 'spear', 'staff', 'stick', 'tip', 'crop', 'crossbow', 'axe']) if (f.props?.[k]) f.props[k].visible = false; return f; };
export const copy = async (id, make, name) => { const { figure } = await buildEntry({ ...CAST.find(e => e.id === id), ...(make ? { make } : {}) }); figure.name = name; return figure; };

/** The lenses, made on first use with everybody posed at `poseAt` (episode 2 clip 25's kit: CAMERA_SHOTS S1's two-shot with the focus pulled, the close-up, the held lens). */
export function lensKit(poseAt) {
  const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); poseAt(t); } return c(t, k); }; };
  const few = (cam, heads, o = { behind: 4 }) => (t, k) => Camera.fewSharp(cam(t, k), heads().filter(Boolean), o);
  const fixed = (pos, look, fov, rate = .02, from = 0) => pushIn(() => ({ pos: pos.clone(), look: look.clone(), fov, roll: 0 }), { from, rate });
  const framedAt = (t0, subject, o, move) => lazy(() => { poseAt(t0); const f = frameFor(subject, o); return move(() => ({ pos: f.pos.clone(), look: f.look.clone(), fov: f.fov, roll: f.roll ?? 0 })); });
  const face = (fig, t0, from, o = {}, rate = .03) => few(framedAt(t0, fig, { ...shotKind('closeUp'), tilt: 0, ...o }, b => pushIn(b, { from, rate })), () => [headOf(fig)], { behind: 3 });
  const two = (spk, oth, t0, side, from, o = {}) => rackFocus(framedAt(t0, [spk, oth], { ...shotKind('twoShot'), size: 1.4, height: 'chest', tilt: 0, side, ...o }, b => pushIn(b, { from, rate: .07 })),
    { from: () => headOf(oth), to: () => headOf(spk), at: from + (o.rack ?? .3), frames: 12, fstop: 1.4 });
  return { lazy, few, fixed, framedAt, face, two };
}

/** This episode's people of a realm for cineRealmHost: { ruler, aides, templates, list }. */
export async function people({ ruler, aides = [], templates }) {
  const [r, as, ts] = await Promise.all([K.makeFigure(ruler, { name: ruler }), Promise.all(aides.map(id => K.makeFigure(id, { name: id }))), Promise.all(templates.map((f, i) => f(i)))]);
  return { ruler: r, aides: as, templates: ts, list: [r, ...as] };
}
export const CHU = () => people({ ruler: 'vira', aides: ['chuAssassin0', 'chuArcher0'], templates: [0, 1].map(i => () => K.makeFigure('chuSwordsman0', { name: 'chuT' + i })) });
export const JIN = () => people({ ruler: 'george', aides: ['tusker'], templates: [() => K.makeFigure('piglinBrute0', { name: 'jinT0' })] });
export const YAN = () => people({ ruler: 'aaron', aides: [], templates: [0, 1].map(i => () => K.makeFigure('yanScout1', { name: 'yanT' + i })) });
export { realmCutaway };
/** A host at a mark of the clip's own (no seat in episode 2's places.js REALMS): Haldor and Bors before Qi's swordsmen on Goldport's square. */
export async function hostAt({ stage, scene, act, cast, mark, layout, cheer, aidesAt, mood, banner, seed = 5, keep = ['sword', 'weapon', 'shield'] }) {
  const L = { rows: 4, cols: 12, ...layout }, fit = fitLayout(mark, clearOf(stage, mark.y), { layout: { aides: cast.aides.length, ...L }, yaws: [0], rings: 8, step: 4 }), m = { ...(fit.mark ?? mark), y: mark.y };
  console.info('host at', JSON.stringify(m), 'moved', fit.moved, 'blocked at the mark', fit.blocked.length);
  const crowd = await hostCrowd(scene, cast.templates, L.rows * L.cols, { keep });
  return { mark: m, fit, host: realmHost({ scene, ruler: cast.ruler, aides: cast.aides, crowd, act, mark: m, layout: L, seed, cheer, aidesAt, mood, banner }) };
}
export { realmBanner };

/** Stonehill for makeSets' `edits`, with its land. */
export const stonehillLand = st => { raiseStonehill(st); st.landPlan?.places.push(...landPlan3(['stonehill']).places); };
/** The families of Westmarch before their new houses: they stand, and throw their fists up from `at` on, no two together (ARM_ACTING G21). boards: Westmarch's boards on their arms. */
export async function families({ scene, at, boards = false }) {
  const P = (x, y, z) => V(...placeAt3('stonehill', [x, y, z])), Y = G0 + TOP, houses = await raiseHouses(scene);
  const WHO = [[0, 4.7, -6.3], [1, 6.1, -5.6], [2, 4.2, -4.7], [3, 7.3, -6.6], [4, 5.7, -7.7]], YAW = Math.atan2(-.55, -.83);
  const figs = await Promise.all(WHO.map(([k]) => copy('westmarchVillager0', () => E3.westmarchVillager(k), 'fam' + k)));
  if (boards) for (const f of figs) E2.realmShield(f, E3.boardOf(E3.WESTMARCH));
  const pf = figs.map(f => G.perform(f)), idle = figs.map((f, i) => live(60 + i)), DT = [0, .3, .15, .45, .55];
  figs.forEach((f, i) => pf[i].add(at + DT[i], G.cheer(f, { side: 'R', pumps: 3, hold: 18 + 3 * i })));
  const show = on => { for (const f of figs) f.visible = on; for (const h of houses) h.group.visible = on; };
  houses.forEach(h => h.set(1, 1)); show(false);
  const pose = (t, act) => { show(true); WHO.forEach(([, x, z], i) => { const p = P(x, 0, z), m = { x: p.x, z: p.z, yaw: YAW + (i - 2) * .06, y: Y }; act(figs[i], m, t, { ...pf[i].pose(t, m, { ...idle[i](t), y: Y }), y: Y }); }); };
  const beats = figs.flatMap((f, i) => [{ who: f.name, t: 0, emotion: 'smile', amount: .7 }, { who: f.name, t: at + DT[i], emotion: 'joy', amount: 1, blink: false }]);
  const lens = (from, fov = 42, lookY = 1.75) => { const cam = pushIn(() => ({ pos: P(8.9, Y + 1.35, -.9), look: P(4.9, Y + lookY, -7.0), fov, roll: 0 }), { from, rate: .06 }); return (t, k) => Camera.fewSharp(cam(t, k), figs.map(headOf), { behind: 6 }); };
  return { figs, pose, show, beats, lens, names: figs.map(f => f.name), light: (sets, t) => sets.light('west', t, 'e3Stonehill', LIGHT_AM), sun: { dir: [.62, .5, .32], color: '#ffe6c0', intensity: 2.1, shadow: .9, soft: .05 } };
}
