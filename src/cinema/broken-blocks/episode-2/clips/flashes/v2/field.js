import * as T from 'three';
import { BLOCKS as B } from '../../../../../../blocks.js';
import { faceScript } from '../../../../../cineFaceAct.js';
import * as Gait from '../../../../../cineGait.js';
import { flag, EMBLEMS } from '../../../../../brokenSetsGemini4.js';
import { pocketFrame } from '../../../../../cinePocket.js';
import { buildLuvale, placeAt2, G0 } from '../../../sets.js';
import { STRIP } from '../../clip11/sets.js';
import * as K from '../../common.js';
import { fieldCast } from '../field.js';
export { fieldCast };

// clips/flashes/field.js moved to the real place (the pocket kit's example of a port, 2026-12-15; clip 19 keeps field.js until its builder switches).
// field.js stands the farmer, the two guards and Qi's banner on a plane 1400 m across at y 200 with a hand-made road, farmland and wheat (its
// INVENTIONS rows). The story's field is Luvale's own (places.js `wheatStrip`): the game's wheat that clip 11 keeps by the highway (STRIP, x 106..132,
// z -9..-7, on the road's north side), the gravel road beside it (sets.js buildLuvale), the game's plains round it to the horizon. Here the scene is
// field.js's own, its marks unchanged, written about one origin and copied onto the strip by the kit (pocketFrame): field.js's road runs along its x at
// z 0 and its field lies at +z; turned half round (yaw PI) its field falls on the strip's side of the road. Nothing hand-made is left but Qi's banner.
// The clip must raise Luvale in its world: raiseField() is the edit (buildLuvale, then clip 11's grass but for the strip) and `land: ['luvale']`
// its land. Clip 19's makeSets() takes no options, so its builder adds them there (places.js: "raise").
const PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z);
export const FIELD_KEY2 = 'e2FieldLu';
/** Where field.js's origin goes on Luvale's strip, and its turn (field.js's x -7..11 and z 2.5..9 fall on the strip's x 110..128, z -9..-2.5). */
export const FIELD_AT = { origin: [121, 0, 0], yaw: PI };   // (y 0: the marks below give their own height, G0; pocketFrame adds the origin's y to each)

/** The edit that raises Luvale's strip in a clip's world: Luvale's blocks, then its fields grass but for the strip (clip11/sets.js:29-32's loop). */
export function raiseField(st) {
  buildLuvale(st);
  const [LX, LZ] = placeAt2('luvale', 0, 0), p = (x, y, z, id) => st.put(x + LX, y, z + LZ, id);
  for (const [x0, x1] of [[4, 62], [72, 134], [146, 180]]) for (const [z0, z1] of [[7, 30], [-30, -7]]) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    if (STRIP(x, z)) continue; p(x, G0, z, B.AIR); p(x, G0 - 1, z, B.GRASS);
  }
}
export const FIELD_LAND = ['luvale'];

/**
 * The field on Luvale's strip. ctx: { cast (fieldCast's), scene, act(fig, w, t, q), at (the shot's start, film s), len (s), origin, yaw (FIELD_AT's) }
 * -> { at, len, key, pose(t), off(), show(on), cam(t), subject: () => Vector3 }
 */
export function fieldScene2(ctx) {
  const { cast: c, scene, act } = ctx, t0 = ctx.at, len = ctx.len ?? 1.5, y = G0;
  const F = pocketFrame({ origin: placeAt2('luvale', ctx.origin ?? FIELD_AT.origin), yaw: ctx.yaw ?? FIELD_AT.yaw });
  const W = (x, z) => F.xz(x, z), P = (x, h, z) => F.at(x, h, z);
  K.SCENE_LIGHT[FIELD_KEY2] = { focus: P(1, y + 1, 3).toArray(), fogNear: 160, fogFar: 600, horizon: 0xd8ecf8, shadow: 16 };   // (in this page's memory only; no `place`: a world point, as clip 6's)
  // Qi's banner planted in the wheat (field.js's, INVENTIONS: the flag on its pole), 2 m further into the field than field.js's, so it stands in the game's wheat
  const holder = new T.Group(); holder.position.copy(P(3.5, y, 7.5)); holder.rotation.y = F.yaw(.24); scene.add(holder);
  { const fl = flag(holder, [0, -.3, 0], '#2a5ab0', EMBLEMS.anchor, 3.6, { w: 1.05 }); fl.name = 'Qi banner in the field'; fl.traverse(o => { if (o.material) for (const m of [o.material].flat()) m.side = T.DoubleSide; }); }
  // field.js's marks: the farmer walks down the road at 1 m/s, toward the lens; the guards at the field's edge, facing the road
  const way = Gait.route([[t0 - 2.2, ...W(5.2, -1.0)], [t0 + len + 1.2, ...W(5.2 - (3.4 + len), -1.0)]], { leg: Gait.legOf(c.farmer) });   // (1 m/s, on the road's near side)
  const GUARD = [[1.4, 2.1, .2], [6.2, 2.4, .6]].map(([x, z, yaw]) => { const [wx, wz] = W(x, z); return [wx, wz, F.yaw(yaw)]; });
  const away = P(-30, y + .4, 0), road = P(-6, y + 1.6, 0);
  const faces = faceScript({ cast: { farmer: c.farmer, g0: c.guards[0], g1: c.guards[1] }, duration: t0 + len + 2, cuts: [], opening: { farmer: 'grief', g0: 'contempt', g1: 'resolve' },
    beats: [{ who: 'farmer', t: 0, emotion: 'grief', amount: .8, look: () => away }, { who: 'g0', t: 0, emotion: 'contempt', amount: .6, look: () => { c.farmer.updateMatrixWorld(true); return c.farmer.head.getWorldPosition(V(0, 0, 0)); } },
      { who: 'g1', t: 0, emotion: 'resolve', amount: .5, look: () => road }] });
  const show = on => { holder.visible = on; for (const f of c.list) f.visible = on; };
  const L0 = P(-7.5, y + 1.7, -2.0), LK = P(2.5, y + 1.8, 3.5);   // (field.js's lens: 11 m back, the banner, the two guards and the farmer in the frame)
  const out = { at: t0, len, key: FIELD_KEY2, show, off: () => show(false),
    cam: t => { const u = Math.max(0, t - t0) * .035; return { pos: L0.clone().lerp(LK, u), look: LK.clone(), fov: 32 }; },
    subject: () => { c.farmer.updateMatrixWorld(true); return c.farmer.head.getWorldPosition(V(0, 0, 0)); },
    pose(t) { show(true); const w = way(t); act(c.farmer, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y }, t, { y, lean: .1, headPitch: -.32 });
      c.guards.forEach((g, i) => { const [x, z, yaw] = GUARD[i]; act(g, { x, z, yaw, y }, t, { y }); });
      faces.apply(t, ['farmer', 'g0', 'g1'], { headShare: .22 }); } };
  out.off();
  return out;
}
