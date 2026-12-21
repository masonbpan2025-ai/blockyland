import * as T from 'three';
import * as A from '../../../../cineActing.js';
import { texBox, blockMaterial, blockTex } from '../../../../claudeStage.js';
import { pushIn } from '../../../../cineShots.js';
import { qiPrince } from '../../cast.js';
import * as E2 from '../../../episode-2/cast.js';
import { CAST, buildEntry } from '../../castIndex.js';
import * as K from '../common.js';
import { buildGoldport, landPlan2 } from '../../../episode-2/sets.js';
import { F, W2, STEPS, STEPS_Z } from '../clip02/sets.js';
import { makeYear } from '../clip02/year.js';
import { makeRaiseBook } from '../clip02/book.js';
import { E as EY, S as SY, END as ENDY, FPS } from '../clip02/timeline.js';

// Clip 3's FLASH (B-06, 2026-12-19; CAM S12): 9 frames of clip 2's HERO shot under Cyrus's "Sorrel's little duke": Sorin holding the book up to the sky in
// Goldport's yard a year on (642 BC). Clip 2's own figures (made by the same calls as clip02.js), poses (clip02/year.js makeYear), lens (year.lens.hero)
// and time (its E.RAISE), imported by name, never copied, so clip 2's fixes carry over by themselves. Goldport is episode 2's set (buildGoldport) in the
// same world as the Redwater and Chu's deck; the palace steps are clip 2's I-14 (its STEPS, the same calls). What clip 2 keeps in its page and does not
// export is made here the same way: the book turned on the raised fist (clip02.js raiseBook: its long axis up, its thin axis to the lens, eased in from
// E.RAISE + 0.2 over 0.35 s), the yard's day light (clip02/sets.js DAY and e4Yard), the yard's buckle (an empty stand-in: clip 2's plate is made in its
// makeSets; in the hero frame Zane holds it out of view).
const at = (x, y, z) => K.placeAt('qi', [x, y, z]);
export const YARD_LIGHT = [{ ...K.LIGHT_I, exposure: 1.0 }, 'e4Yard'];
export const yardPlans = () => landPlan2(['goldport']).places;
export function yardEdit(st) { buildGoldport(st); }
export function yardSceneLight() { K.SCENE_LIGHT.e4Yard ??= { focus: at(-90, 4, 36), fogNear: 120, fogFar: 520, horizon: 0xd8ecf8, shadow: 40 }; }
// (clip 2's time of the flash's first frame: 1.5 s into its hero shot, in its best stretch (51.0-52.6 s as clip 2 was approved, 2026-12-19: the fist and the
// book clear against the sky, Sorin's proud face, Zane beside him); by name, so a change of clip 2's times carries over; clip 2's lens has no push there (its
// push-in on "Me!" starts at E.SO + 6.5)
export const FLASH_FROM = () => EY.HERO + 1.5;

const entryOf = id => CAST.find(e => e.id === id);
const makeFrom = async (id, name, make) => { const { figure } = await buildEntry({ ...entryOf(id), make }); figure.name = name; return figure; };
/** The year's figures, as clip02.js makes them (before the director: they join the clip's cast). */
export async function yardCast() {
  const sons = Object.fromEntries(await Promise.all(['sonA', 'sonB', 'sonC', 'sonD', 'sonE', 'sonF'].map(async (n, k) => [n, await makeFrom('qiPrince0', 'y' + n, () => qiPrince(k))])));
  const [zane, sorin] = await Promise.all([K.makeFigure('zane', { name: 'yzane' }), K.makeFigure('sorinDuke', { name: 'ysorin' })]);
  const guards = await Promise.all([1, 2].map((k, i) => makeFrom('qiSwordsman0', 'yg' + i, () => E2.qiSwordsman(k))));
  const soldiers = await Promise.all(Array.from({ length: 8 }, (_, i) => makeFrom('sorrelSoldier0', 'ys' + i, () => E2.sorrelSoldier(i + 1))));
  for (const n of ['sonC', 'sonD', 'sonE', 'sonF']) { const g = sons[n]; if (g.props.sword) g.props.sword.visible = false; if (g.props.shield) g.props.shield.visible = false; }   // (laid aside for the kneel, as clip 2's year)
  return { sons, zane, sorin, guards, soldiers, figures: [...Object.values(sons), zane, sorin, ...guards, ...soldiers] };
}

/** The yard posed at clip 2's time for the flash's frames, and its lens. */
export async function makeYard({ scene, act, upper, REST, Y }) {
  const V = (x, y, z) => new T.Vector3(x, y, z), P = (x, y, z) => V(...at(x, y, z));
  const mat = blockMaterial(await blockTex('stone_bricks.png')), steps = new T.Group(); steps.name = 'palace steps (clip 2, I-14)'; scene.add(steps);
  const z0 = (STEPS_Z[0] + STEPS_Z[1]) / 2, zl = STEPS_Z[1] - STEPS_Z[0];
  for (const [xa, xb, h] of STEPS) texBox(steps, [xb - xa, h, zl], at((xa + xb) / 2, F + h / 2, z0), mat);
  const buckle = new T.Group(); buckle.name = 'buckle stand-in'; scene.add(buckle);
  const actR = (f, w, t, q) => { const r = A.resolve(f, { x: w.x, z: w.z, yaw: w.yaw, y: F }, { ...q, y: F }); act(f, { ...w, x: r.x, z: r.z, yaw: r.yaw, y: F }, t, { ...r.q, y: F }); };
  const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['glance'] }); return t => upper(i(t)); };
  const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
  const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
  const year = makeYear({ P, V, W2, F, act, actR, upper, REST, live, handOf, headOf, sets: { buckle }, S: SY, E: EY, END: ENDY, FPS, sons: Y.sons, zane: Y.zane, sorin: Y.sorin, guards: Y.guards, soldiers: Y.soldiers });
  const L = year.lens.hero, book = Y.sorin.props.book ?? null;
  const raiseBook = makeRaiseBook({ book, fist: () => handOf(Y.sorin, 'R'), cam: () => L.pos, raise: EY.RAISE });   // (clip02/book.js: clip 2's own steps)
  const tyOf = (t, t0) => FLASH_FROM() + (t - t0);
  const show = on => { for (const f of Y.figures) f.visible = on; steps.visible = on; };
  show(false);
  // the lens: clip 2's hero lens and its push, at clip 2's own time (heroBase: pushIn from S.hero at its rate)
  const base = pushIn(() => ({ pos: L.pos, look: L.look, fov: L.fov }), { from: SY.hero, rate: L.rate });
  return {
    year, show,
    pose(t, t0) { show(true); const ty = tyOf(t, t0); year.pose(ty); raiseBook(ty); },
    lens: (t, t0, k) => base(tyOf(t, t0), k),
    subject: () => [Y.sorin],
  };
}
