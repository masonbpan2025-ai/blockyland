import * as T from 'three';
import { BLOCKS as B } from '../../../../blocks.js';
import { parseBlockState } from '../../../../worldgen/template.js';
import { gameBlockFromState } from '../../../../io/gameBlockStates.js';
import * as A from '../../../cineActing.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { openBook } from './redwater/props.js';
import { MOON, NIGHT } from '../../episode-3/clips/clip01/sets.js';
import { buildPlaces, landPlan4, placeAt4, G0, COPPER_HALL } from '../sets.js';
import * as K from './common.js';

// COPPER KEEP'S THRONE HALL, shared by clip 18 (III.1a: George's grudge book into the hearth's fire) and clip 20 (III.1c: the rewards, Jorah's empty place, the window): the same hall, hearth, window, cast and light in both. Built 2026-12-19 (clip 18).
// Nothing is rebuilt: it is episode 4's `copperHall` place (sets.js: the hall x -14..14, z -6..20, the dais and throne at its north end, two rows of pillars, the red carpet from the door (x -2..2, z 20) to the dais, the 3 x 3 stone-brick hearth with
// the game's campfire at (-10, G0, 4), four wall torches), with these additions in this page's own world: a WINDOW cut through the west wall beside the hearth (x -14, y G0+2..G0+4, z 3..5), the duke's CHAIR at the fire (the game's dark oak stairs
// at (-7, G0, 4), its back to the east), and two torches on posts outside the door. The light is cinematic-look's natural at night (LOOK N6, a room by a window and a hearth) through siegeNight: episode 3's moon, west and 25 degrees up, comes in at the
// window and lays a cool bar across the floor; the hearth's fire, the four wall torches and the two door torches are the declared warm sources, so the faces have a warm key from the fire and a cool fill from the window, never one orange wash.
export const F = G0, PI = Math.PI;
export const ST = (x, y, z) => placeAt4('copperHall', [x, y, z]);
export const W2 = (x, z) => placeAt4('copperHall', x, z);
const V = (x, y, z) => new T.Vector3(x, y, z);
const H = COPPER_HALL;
/** The marks, in copperHall's own coordinates [x, z]. A seated figure's mark is where his hips are. */
export const MK = {
  fire: [-9.5, 4.5], fireY: F + .34,                   // the campfire's logs: the book lands here
  chair: [-7, 4], caspian: [-6.7, 4.5],                // the duke's chair block and the duke on it, facing west to the fire
  george: [-6.65, 3.15], gStart: [0, 19.8],            // where old George stops (north of the chair, facing south to the duke), and where he walks in
  courtiers: [[-1.3, 22.6], [.3, 23.4], [1.5, 22.2]],  // the old court, outside the hall doors
  door: [0, 20],
  window: { x: -14, z: [3, 5], y: [F + 2, F + 4] },
};
export const YAW = { caspian: PI / 2, george: PI, courtiers: [.05, -.12, .1] };
export const SEAT = F + .62;
export const KIT_PROPS = ['sword', 'axe', 'trident', 'dagger', 'daggerL', 'daggerR', 'shield', 'bow', 'spear', 'potion', 'staff'];
export const strip = (f, names) => { for (const k of names) { const p = f.props?.[k]; if (p) { p.parent?.remove(p); delete f.props[k]; } } return f; };
/** The faces under a warm fire and a cool window: a lower exposure and a cool fill near the lens (the look's angles are measured from the camera). */
export const FACE_LOOK = { exposure: .8, ambient: { sky: '#5f7fd8', ground: '#34405e', intensity: 1.15 }, fill: { color: '#5f84e8', intensity: 2.4, az: 28, el: 12 } };

/** The world: copperHall with the window, the chair and the door torches; the fire, the torches and the night. */
export const SUN = [-.9, .42, -.12];                                                                                       // clip 20: the morning sun, west and 25 degrees up, where the moon stood: its bar comes in at the window
export const DAY_HALL = { sun: SUN, sunColor: 0xffe2b4, sunI: 2.5, exposure: 1.15, hemiSky: 0xbcd2f2, hemiGround: 0x9a8e74, hemiI: .9, top: 0x7ea8e4, fog: 0xc2d2ea, glow: 0xe8d6b0, hills: 0x6f8cc0 };
/** opts.day: the hall by day (clip 20: the sun low in the west, through the windows); opts.windows: more openings in the west wall, [{ z: [a, b], y: [y0, y1] }]. */
export async function makeHallWorld({ day = false, windows = [], skySun = null } = {}) {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => {
    buildPlaces(st, ['copperHall']);
    const state = (x, y, z, s) => { const b = parseBlockState(s), { id, orientation } = gameBlockFromState(b), [wx, , wz] = ST(x, y, z); st.put(wx, y, wz, id); if (orientation) st.world.applyStructureOrientation?.({ x: wx, y, z: wz, id, name: b.name, ...orientation }); };
    for (const w of [MK.window, ...windows.map(o => ({ x: MK.window.x, ...o }))]) for (let z = w.z[0]; z <= w.z[1]; z++) for (let y = w.y[0]; y <= w.y[1]; y++) { const [wx, , wz] = ST(w.x, y, z); st.put(wx, y, wz, B.AIR); }
    for (const w of windows) if (w.z[0] <= 11 && w.z[1] >= 11) { const [tx, , tz] = ST(-13, F + 3, 11); st.put(tx, F + 3, tz, B.AIR); }   // (the wall torch the opening takes)
    state(MK.chair[0], F, MK.chair[1], 'minecraft:spruce_stairs[facing=east,half=bottom]');
    for (const x of [-4, 4]) { state(x, F, 22, 'minecraft:stone_brick_wall'); state(x, F + 1, 22, 'minecraft:stone_brick_wall'); state(x, F + 2, 22, 'minecraft:torch'); }
    st.world.light?.relightAll?.();
  } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan4(['copperHall']).places);
  stage.camera.far = 400; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e4Hall = { focus: ST(-6, 3, 5), fogNear: 45, fogFar: 170, horizon: 0x0e1224, shadow: 18 };
  K.SCENE_LIGHT.e4HallDay = { focus: ST(-6, 3, 5), fogNear: 90, fogFar: 380, horizon: 0xc2d2ea, shadow: 18 };
  K.gameLook(stage, { sunDirection: () => (skySun ? new T.Vector3(...skySun).normalize() : new T.Vector3(-MOON[0], -Math.abs(MOON[1]) - .1, -MOON[2])) });   // (skySun: where the game's sky puts its sun, for a clip that looks out of a window at a day sky: the sky alone, the light is the declared one)
  // the hearth's fire, the four wall torches, the two torches outside the door: warm point lights declared to the look
  const fireAt = V(...ST(MK.fire[0], F + .9, MK.fire[1])), fire = new T.PointLight(0xff9a48, 0, 16, 1.4); fire.position.copy(fireAt); scene.add(fire);
  const wallT = [[-13, 3], [-13, 11], [13, 3], [13, 11]].map(([x, z]) => { const p = V(...ST(x + (x < 0 ? .6 : .4), F + 3.2, z + .5)), l = new T.PointLight(0xffa860, 0, 9, 1.5); l.position.copy(p); scene.add(l); return { l, p }; });
  const doorT = [-4, 4].map(x => { const p = V(...ST(x + .5, F + 2.8, 22.5)), l = new T.PointLight(0xffa860, 0, 8, 1.5); l.position.copy(p); scene.add(l); return { l, p }; });
  const SRC = [{ at: fireAt, kind: 'fire', color: '#ff9a48', intensity: 8 }, ...wallT.map(({ p }) => ({ at: p, kind: 'lamp', color: '#ffb066', intensity: 5 })), ...doorT.map(({ p }) => ({ at: p, kind: 'lamp', color: '#ffb066', intensity: 4 }))];
  /** the fire's flicker on the film clock; burnK 0..1 the book's flare on top */
  const flicker = (t, burnK = 0) => { fire.intensity = 7.5 * (1 + .1 * Math.sin(t * 9.1) * Math.sin(t * 5.3 + 1) + .05 * Math.sin(t * 23)) * (1 + .3 * burnK); wallT.forEach(({ l }, i) => { l.intensity = (day ? 1.5 : 5) * (windows.some(w => w.z[0] <= 11 && w.z[1] >= 11) && i === 1 ? 0 : 1) * (1 + .08 * Math.sin(t * 7.3 + i * 1.9)); }); doorT.forEach(({ l }, i) => { l.intensity = (day ? 1.5 : 4.5) * (1 + .1 * Math.sin(t * 8.1 + i * 2.3)); }); };
  const amb = new T.AmbientLight(0x6f86c8, .32); amb.name = 'the hall\u2019s cool fill'; scene.add(amb);   // (the pillars and the floor away from the fire are not pitch black)
  const night = K.siegeNight(stage, { key: day ? 'e4HallDay' : 'e4Hall', moon: day ? SUN : MOON, light: day ? DAY_HALL : NIGHT, sources: [] });
  let site = false;
  const light = () => { if (site) return; site = true; if (day) amb.intensity = .12; night.apply(day ? DAY_HALL : NIGHT, day ? 'e4HallDay' : 'e4Hall'); };
  const lookOf = ({ subject, close, wide = false, sources = null, exposure = null }) => day ? { ...night.look({ subject, close, sources: sources ?? SRC }), ...(wide ? { exposure: 1.3 } : {}), ...(exposure ? { exposure } : {}) } : ({ ...night.look({ subject, close, sources: SRC }), ...(wide ? { exposure: 1.25 } : FACE_LOOK) });
  return { stage, scene, at: ST, W2, F, W, light, night, SRC, flicker, lookOf, fireAt, lightSources: [{ kind: 'moon', dir: MOON }] };
}

/** The cast: Caspian (Duke of Jin), old George (the staff put by), and three of the old court (Slythe, two of Livia's men with their hoods down). */
export async function makeHallCast() {
  const [caspian, george, c0, c1, c2] = await Promise.all([['caspian', 'caspian'], ['george', 'george'], ['slythe', 'court0'], ['jinAssassin0', 'court1'], ['jinAssassin0', 'court2']].map(([id, name]) => K.makeFigure(id, { name })));
  for (const f of [caspian, george, c0, c1, c2]) strip(f, KIT_PROPS);
  for (const f of [c1, c2]) { const h = f.head?.getObjectByName('hood'); if (h) h.visible = false; }
  for (const f of [caspian, george, c0, c1, c2]) K.robeWalking(f);
  return { caspian, george, court: [c0, c1, c2], all: [caspian, george, c0, c1, c2] };
}

/** The grudge book (the lead, 2026-12-20): Sorin's book of clip 13 (redwater/props.js openBook, I-2), SHUT and fat, its cover dark leather: a free prop, its centre at `g.position`, its front cover (local +y) turned to the lens by `face(camPos)` with the spine upright. */
export async function makeBook(scene) {
  const ob = openBook(scene, { at: ['200', '201'] }); ob.visible = true; ob.userData.open(0); scene.remove(ob);
  const inner = new T.Group(); inner.name = 'grudge book body'; ob.position.set(.1, 0, 0); inner.add(ob); inner.scale.set(1.2, 2.4, 1.3);   // (a fat book: 24 x 39 cm, about 17 cm thick as drawn)
  const g = new T.Group(); g.name = 'grudge book'; g.add(inner); scene.add(g);
  const mats = []; ob.traverse(o => { if (o.isMesh) { for (const m of [].concat(o.material)) if (!mats.includes(m)) mats.push(m); } });
  const leather = new T.Color(0x4a2a18), edge = new T.Color(0xcfc09a), black = new T.Color(0x0d0907), ash = new T.Color(0x1a1512);
  const cover = mats.find(m => m.color && m.color.getHex() === 0xa8703c), pageEdge = mats.find(m => m.color && m.color.getHex() === 0xe6d8b4);
  const gold = new T.MeshStandardMaterial({ color: 0xc9a23c, roughness: .5, metalness: .4, emissive: 0x3a2a08 });   // (the title plate, the corner pieces and the spine bands: a dark book reads as a book)
  for (const [sz, p] of [[[.1, .008, .13], [-.1, .02, 0]], [[.02, .008, .3], [-.012, .02, 0]], [[.035, .008, .035], [-.185, .02, .135]], [[.035, .008, .035], [-.185, .02, -.135]], [[.035, .008, .035], [-.02, .02, .135]], [[.035, .008, .035], [-.02, .02, -.135]]]) { const b = new T.Mesh(new T.BoxGeometry(...sz), gold); b.position.set(...p); ob.add(b); }
  if (cover) { cover.color.copy(leather); cover.emissive?.setRGB(.06, .035, .02); }
  if (pageEdge) pageEdge.color.copy(edge);
  const up = V(0, 1, 0), ys = V(), xs = V(), zs = V(), m = new T.Matrix4();
  /** stand the book upright (spine vertical), its cover toward `toward` (a world point) tipped up by `tilt`, then spun `spin` about its own spine (tumbling) and tipped `lean` about x */
  const face = (toward, spin = 0, lean = 0, tilt = .35) => {
    ys.copy(toward).sub(g.position); ys.y = 0; if (ys.lengthSq() < 1e-6) ys.set(1, 0, 0); ys.normalize(); ys.multiplyScalar(Math.cos(tilt)).addScaledVector(up, Math.sin(tilt));
    xs.crossVectors(ys, up).normalize(); zs.crossVectors(xs, ys).normalize();
    m.makeBasis(xs, ys, zs); g.quaternion.setFromRotationMatrix(m);
    if (spin) g.quaternion.multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), spin));
    if (lean) g.quaternion.multiply(new T.Quaternion().setFromAxisAngle(V(1, 0, 0), lean));
  };
  /** lying flat, cover up, turned `yaw` */
  const lay = yaw => { g.quaternion.setFromEuler(new T.Euler(0, yaw, 0, 'YXZ')); };
  /** the burning k 0..1: the leather darkens to black and the page edges to ash, a dull red-orange glow in the middle of it (never white), the book shrinks */
  const char = k => {
    if (cover) { cover.color.copy(leather).lerp(black, Math.min(1, k * 1.3)); const glow = 4 * k * (1 - k); cover.emissive?.setRGB(.06 + .16 * glow, .035 + .03 * glow, .02 * (1 - k)); cover.emissiveIntensity = 1; }
    if (pageEdge) { pageEdge.color.copy(edge).lerp(ash, Math.min(1, k * 1.6)); pageEdge.emissive?.setRGB(.3 * 4 * k * (1 - k), .06 * 4 * k * (1 - k), 0); }
    g.scale.setScalar(1 - .35 * k);
  };
  return { g, face, lay, char, mats };
}

/** The bodies: idles, the duke's seat, George's stand and the old court's. */
export function hallBodies({ act, cast }) {
  const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
  const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
  const live = (seed, base = REST, energy = .04, kinds = ['glance']) => { const i = A.idle(seed, { base, energy, kinds }); return t => upper(i(t)); };
  const idle = { caspian: live(201, A.addPose(REST, { lean: .02, headPitch: .02 }), .03), george: live(202, A.addPose(REST, { lean: .05, spine: .05 }), .025), court: [0, 1, 2].map(i => live(210 + i, A.addPose(REST, { lean: .04 * (i % 2 ? 1 : -1) }), .08, ['glance', 'adjust'])) };
  const m = (x, z, yaw, y = F) => { const [wx, wz] = W2(x, z); return { x: wx, z: wz, yaw, y }; };
  const seat = (fig, [x, z], yaw, t, pose) => { const w = m(x, z, yaw); act(fig, w, t, { ...pose, sit: true, seat: SEAT, y: F }); fig.updateMatrixWorld(true); return w; };
  const stand = (fig, [x, z], yaw, t, pose) => { const w = m(x, z, yaw); act(fig, w, t, { ...pose, y: F }); fig.updateMatrixWorld(true); return w; };
  return { upper, REST, live, idle, m, seat, stand };
}

/** The lenses both clips share (copperHall's coordinates, y above the floor). */
export const LENS = {
  wide: { pos: [1.8, 2.6, -1.2], look: [-5.5, 1.0, 7.0], fov: 46 },                 // the hall from the dais end: the window and the hearth at the left, the carpet to the far door
  fire: { pos: [-8.6, 1.5, 7.0], look: [-6.8, 1.35, 4.5], fov: 22 },                // the duke's face from the fire's side
  hearth: { pos: [-6.4, 1.2, 8.4], look: [-9.5, .5, 4.5], fov: 30 },                // the fire from the south-east
};
