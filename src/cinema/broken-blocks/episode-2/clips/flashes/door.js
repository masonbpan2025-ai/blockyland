import * as T from 'three';
import { faceScript } from '../../../../cineFaceAct.js';
import * as G from '../../../../cineGesture.js';
import { CAST, buildEntry } from '../../castIndex.js';
import * as EC from '../../cast.js';
import * as K from '../common.js';

// The farmer's last basket (B-33, 2026-12-15; STORY_CONSISTENCY rule 15, the captions-dialogue audit's clip 17 row ga-ruin, medium): under Galen's "Bleed your own farmers to fund reckless
// wars", 1.5 s at a Goldport house door: a farmer holds out his last basket of the game's carrots and potatoes (ARM G6 `give`, cineGesture.js:642) and Qi's collector, in Qi's azure, takes it (G7's
// `take`, :654; clip 2's hand-over the model, clip02.js:63-81), his wife and his boy watching from the doorway (FACIAL S3b's listeners). Nobody walks: everyone stands on his mark.
// The place is a pocket of its own as the rout flashes' (routs.js): a sandstone house front and a smooth sandstone street on a ground at y 200, 420 m west of the clip's place, its own light (DOOR_KEY).

const PI = Math.PI, Y0 = 200, FPS = 30, WEST = PI / 2, EAST = -PI / 2, SOUTH = PI;
const V = (x, y, z) => new T.Vector3(x, y, z);
export const DOOR_KEY = 'e2DoorFlash';
const CARRY = [.02, -.5, .5];   // (armActingMoves.js: where a hand carries a thing)

const load = async f => { const x = await new T.TextureLoader().loadAsync('/assets/blocks/' + f); x.magFilter = T.NearestFilter; x.minFilter = T.NearestFilter; x.colorSpace = T.SRGBColorSpace; return x; };
/** A box of a block's texture, one block a metre on every face. */
const blockBox = (tex, w, h, d, x, y, z) => {
  const mats = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]].map(([a, b]) => { const t = tex.clone(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(a, b); t.needsUpdate = true; return new T.MeshStandardMaterial({ map: t, roughness: 1 }); });
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), mats); m.position.set(x, Y0 + y, z); m.castShadow = true; m.receiveShadow = true; return m; };
const flat = (c, w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: c, roughness: .95 })); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; };

/** The basket: a wicker box with a handle, carrots and potatoes heaped in it; its origin is the handle's top, where the fist closes. */
function basket() {
  const g = new T.Group(); g.name = 'the last basket'; const W = '#9a6e3e', D = '#7a5430';
  const cy = -.27;   // the box's middle, below the fist
  g.add(flat(D, .32, .02, .22, 0, cy - .08, 0), flat(W, .32, .16, .02, 0, cy, .11), flat(W, .32, .16, .02, 0, cy, -.11), flat(W, .02, .16, .22, .16, cy, 0), flat(W, .02, .16, .22, -.16, cy, 0));
  g.add(flat(D, .02, .19, .02, .15, -.1, 0), flat(D, .02, .19, .02, -.15, -.1, 0), flat(D, .32, .02, .02, 0, 0, 0));   // the handle
  const heap = [['#e07a1e', .05, .05, .11, -.07, .03, .2], ['#e8891f', .1, .02, .05, .1, .04, -.4], ['#c99a56', -.09, -.03, .08, .08, .06, .1], ['#b88a48', .04, .04, .08, .07, .06, .5], ['#e07a1e', -.02, -.05, .11, .05, .05, -.2]];
  for (const [c, x, z, a, b, h, r] of heap) { const m = flat(c, a, h, b, x, cy + .1, z); m.rotation.y = r; g.add(m); }
  for (const [x, z] of [[.05, .05], [.1, .02], [-.02, -.05]]) g.add(flat('#4f9a2e', .03, .06, .03, x, cy + .16, z));   // (the carrots' green tops)
  return g;
}

/** The door's people (made once; the clip puts `list` in its cast before its director is made). */
export async function doorCast() {
  const apron = (c, d) => ({ bodyFront: g => { g.r(1 / 8, 2 / 12, 6 / 8, 9 / 12, c); g.r(1 / 8, 2 / 12, 6 / 8, 1 / 12, d); }, bodySide: g => g.r(0, 5 / 12, 1, 1 / 12, d), bodyBack: g => g.r(0, 5 / 12, 1, 1 / 12, d) });
  // (clip 11's citizens 0 and 2, clip11.js:57-64: the game's villager in an apron, a cap and a hood; the boy a smaller one)
  const villager = async (name, tall, over, cap, hair) => { const f = await EC.gameMob('villager', { name, tall, legLen: .45, over }); const [hw, hh, hd] = f.spec.head.size;
    const box = (w, h, d, c, x, y, z, n) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: c, roughness: .9 })); m.position.set(x, y, z); m.name = n; m.castShadow = true; f.head.add(m); };
    if (cap) box(hw + .04, .1, hd + .04, cap, 0, hh / 2 + .03, 0, 'cap'); if (hair) box(hw + .02, hh * .72, .05, hair, 0, hh * .1, hd / 2 + .02, 'hood'); return f; };
  const cu = CAST.find(e => e.id === 'courier0');
  const [farmer, wife, boy, collector] = await Promise.all([villager('doorFarmer', .93, apron('#7a5a32', '#5a4020'), '#d8c070', '#4a3322'), villager('doorWife', .95, apron('#ece8e0', '#d4cec4'), '#ece8e0', '#3a2a1c'),
    villager('doorBoy', .72, apron('#3a3430', '#26211e'), '#2c2826', '#2c2826'), buildEntry({ ...cu, make: () => EC.courier(1) }).then(r => { r.figure.name = 'doorCollector'; return r.figure; })]);
  const list = [farmer, wife, boy, collector]; for (const f of list) f.visible = false;
  return { farmer, wife, boy, collector, list };
}

/**
 * The door. ctx: { cast (doorCast's), scene, act(fig, w, t, q), place: (x, y, z) -> world [x, y, z] in the clip's place's coordinates, at (the shot's start, film s), len (s), offset ([x, z] in the place) }
 * -> { at, len, pose(t), off(), cam(t), subject: () => Vector3 }
 */
export async function doorScene(ctx) {
  const { cast: c, scene, act, place } = ctx, t0 = ctx.at, len = ctx.len ?? 1.5, [px, pz] = ctx.offset ?? [-420, 120];
  const [ox, , oz] = place(px, 0, pz);
  K.SCENE_LIGHT[DOOR_KEY] = { focus: [ox, Y0 + 1, oz + 1], fogNear: 120, fogFar: 500, horizon: 0xd8ecf8, shadow: 12 };   // (in this page's memory only)
  const [sand, smooth, cut, planks] = await Promise.all(['sandstone.png', 'smooth_sandstone.png', 'cut_sandstone.png', 'spruce_planks.png'].map(load));
  const root = new T.Group(); root.name = 'the farmer\'s door'; root.position.set(ox, 0, oz); scene.add(root);
  // the street (smooth sandstone, as Goldport's) and the house front along x at z 0, facing south (+z): a doorway 1 m wide and 2 m tall at x -.5..+.5, a dark room behind it (the house's body a block of sandstone behind the front), spruce eaves above
  root.add(blockBox(smooth, 40, .2, 30, 0, -.1, 6), blockBox(sand, 6.5, 4, 1, -3.75, 2, -.5), blockBox(sand, 6.5, 4, 1, 3.75, 2, -.5), blockBox(sand, 1, 2, 1, 0, 3, -.5),
    blockBox(cut, 14, .3, .3, 0, .15, .15), blockBox(planks, 14, .25, 1.6, 0, 4.1, -.2), blockBox(sand, 14, 4, 6, 0, 2, -4));
  root.add(flat('#1e1812', 1, 2, .05, 0, Y0 + 1, -.98));   // (the room behind the doorway, in shadow)
  const bk = basket(); scene.add(bk);
  const ground = new T.Mesh(new T.PlaneGeometry(1400, 1400).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: '#c9b98a', roughness: 1 })); ground.position.set(ox, Y0 - .2, oz); ground.receiveShadow = true; scene.add(ground);
  // the marks: the farmer on his step facing east, the collector 1.2 m from him facing west; the wife in the doorway, the boy at the wall by his father
  const MARK = { farmer: [-.45, .95, EAST], collector: [.8, .95, WEST], wife: [-.05, -.35, SOUTH + .2], boy: [-1.25, .55, -1.75] };
  const W = k => { const [x, z, yaw] = MARK[k]; return { x: ox + x, z: oz + z, yaw, y: Y0 }; };
  const MEET = V(ox + .17, Y0 + .98, oz + .95);
  const pF = G.perform(c.farmer), pC = G.perform(c.collector);
  G.hold(pF, 0, 'R', { arm: CARRY });
  const head = f => { f.updateMatrixWorld(true); return f.head.getWorldPosition(V(0, 0, 0)); };
  const mGive = pF.add(t0 - .1, G.give(c.farmer, { side: 'R', to: MEET, from: { arm: CARRY }, wait: 8, lean: .05, look: () => head(c.collector), lookAmt: .4 }));
  const mTake = pC.add(mGive.taken - 16 / FPS, G.take(c.collector, { side: 'R', at: MEET, off: [.12, 0, -.03], carry: CARRY, lean: .03, look: () => head(c.farmer) }));   // (his eyes on the farmer: looking down at the basket rolled his head over)
  const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
  const faces = faceScript({ cast: { farmer: c.farmer, wife: c.wife, boy: c.boy, collector: c.collector }, duration: t0 + len + 2, cuts: [], opening: { farmer: 'grief', wife: 'grief', boy: 'fear', collector: 'contempt' },
    beats: [{ who: 'farmer', t: 0, emotion: 'grief', amount: .7, look: () => head(c.collector) }, { who: 'farmer', t: t0 + .9, emotion: 'grief', amount: .9, look: () => MEET.clone().setY(Y0 + .3) },
      { who: 'wife', t: 0, emotion: 'grief', amount: .6, look: () => MEET }, { who: 'boy', t: 0, emotion: 'fear', amount: .5, look: () => head(c.collector) }, { who: 'collector', t: 0, emotion: 'contempt', amount: .55, look: () => head(c.farmer) }] });
  const show = on => { root.visible = on; ground.visible = on; bk.visible = on; for (const f of c.list) f.visible = on; };
  const L0 = V(ox + .3, Y0 + 1.4, oz + 5.6), LK = V(ox + .05, Y0 + 1.1, oz + .5);   // from the street 5.6 m back (at 4.4 m both men were cut at the frame's edges; at 7.4 the wall took half the frame): the hand-over in the middle, the doorway, the wife and the boy behind it
  const out = { at: t0, len, show, off: () => show(false), marks: { give: mGive, take: mTake },
    cam: t => { const u = Math.max(0, t - t0) * .05; return { pos: L0.clone().lerp(LK, u), look: LK.clone(), fov: 36 }; },   // (a hold pushed in 5 % a second)
    subject: () => MEET.clone(),
    pose(t) { show(true);
      for (const [k, p] of [['farmer', pF], ['collector', pC], ['wife', null], ['boy', null]]) { const f = c[k], w = W(k); const q = p ? p.pose(t, w, { y: Y0 }) : { y: Y0 }; act(f, w, t, { ...q, y: Y0, ...(k === 'farmer' && t > t0 + 1.0 ? { headPitch: -.25 } : {}) }); }
      const g = t < mGive.taken ? c.farmer : c.collector, hp = handOf(g, 'R'); bk.position.copy(hp); bk.quaternion.setFromAxisAngle(V(0, 1, 0), g.rotation.y);
      faces.apply(t, ['farmer', 'wife', 'boy', 'collector'], { headShare: .22 }); } };
  out.off();
  return out;
}
