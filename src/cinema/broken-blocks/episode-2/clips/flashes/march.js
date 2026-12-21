import * as T from 'three';
import * as Camera from '../../../../cineCrowdShots.js';
import * as R from '../../../../cineRide.js';
import { route } from '../../../../cineGait.js';
import { createModelArmy } from '../../../../cineArmy.js';
import { createSurfacedArmy } from '../../../../cineFigureSurface.js';
import { makeUnit } from '../../../../cineArmyBattle.js';
import { poseFigure } from '../../../../ironFigure.js';
import { CAST, buildEntry } from '../../castIndex.js';
import * as EC from '../../cast.js';
import * as K from '../common.js';

// LUVALE'S COLUMN MARCHING, a flash built once and shared (B-28 follow-up, 2026-12-15, the lead: "Luvale's march as a flash from clip 6" under Haldor's "march an army to put him on my throne!", clip 10, STORY III.1):
// clip 6's column on its highway, made by clip 6's own calls (clip06.js:63-116, clip06/sets.js's banner): Lucian and Jasper on their horses at the walk (HORSE_RIDING S3 createRideHorse at 1.68, S4 ridePath at the
// column's walk 1.9 m/s, createMount: seat and reins), three banner bearers a rank behind them (cineGait route, the I6-1 banner upright in the fist), and the foot behind the bearers, a block of 14 ranks of 6
// marching (CROWD_SHOTS S10's Camera.marching over army-rush-battle's makeUnit, clip 6's two templates of Luvale's foot, swords and shields not drawn). The lens is clip 6's `luWide` (CROWD S10's high drift,
// crowdShotsFilm.js:348: flight of keys 1.4 s apart, ahead of the column and off the road, looking back down it, the banners in front of the lens), brought down to ride level at the start so the two riders are the picture and the column
// the field behind them. Where: its own pocket of ground 200 m up and 420 m west, 230 m north of Goldport's 'qi' place (as flashes/routs.js's), the clip's own sky; the clip's light() sets its key.
// Hand-made (clips/INVENTIONS.md I10-b30d): the pocket's ground (a green mottled plane and a sandy road strip, as routs.js's ground()), the banner's cloth (clip 6's I6-1), the plain crowd materials (I6-3).
const PI = Math.PI, FPS = 30, Y0 = 200, EAST = -PI / 2;
export const MARCH_KEY = 'e2MarchFlash';
K.SCENE_LIGHT.e2MarchFlash = { place: 'qi', focus: [-420, Y0 + 2, 230], fogNear: 160, fogFar: 600, horizon: 0xd8ecf8, shadow: 28 };   // (this page's memory only: episode 1's file is not edited)
const V = (x, y, z) => new T.Vector3(x, y, z);
const HANDS_OFF = ['sword', 'weapon', 'bow', 'shield', 'mace', 'stick', 'staff', 'spear', 'tip', 'crop', 'potion', 'arrow', 'quiver'];

function ground(scene, x, z, color, dark, seed, repeat = 350, size = [1400, 1400], dy = 0) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = color; g.fillRect(0, 0, 256, 256);
  let s = seed; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 900; i++) { g.fillStyle = rnd() < .5 ? dark : color; g.globalAlpha = .25 + .35 * rnd(); const w = 4 + 14 * rnd(); g.fillRect(rnd() * 256, rnd() * 256, w, w * (.5 + rnd())); }
  const tex = new T.CanvasTexture(c); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(repeat, repeat * size[1] / size[0]); tex.colorSpace = T.SRGBColorSpace; tex.magFilter = T.NearestFilter;
  const m = new T.Mesh(new T.PlaneGeometry(...size).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: tex, roughness: 1 })); m.position.set(x, Y0 + dy, z); m.receiveShadow = true; m.name = 'march flash ground'; m.visible = false; scene.add(m); return m;
}
// clip 6's banner (clip06/sets.js, INVENTIONS I6-1): a pole in the fist with a cross-bar and a teal cloth with a white band, head end up
const banner = hand => {
  const pole = new T.MeshLambertMaterial({ color: 0x6b4a2a }), teal = new T.MeshLambertMaterial({ color: 0x1f8a8f, side: T.DoubleSide }), white = new T.MeshLambertMaterial({ color: 0xf2f2ec, side: T.DoubleSide });
  const g = new T.Group(); g.name = 'banner'; g.userData.hold = 'upright'; hand.add(g);
  const part = (sz, at, mat) => { const m = new T.Mesh(new T.BoxGeometry(...sz), mat); m.position.set(...at); m.castShadow = true; g.add(m); return m; };
  part([.06, 4.3, .06], [0, 1.35, 0], pole); part([.07, .1, .07], [0, 3.58, 0], white); part([.06, .06, .96], [0, 3.38, 0], pole);
  part([.03, 1.5, .9], [0, 2.6, 0], teal); part([.035, .34, .9], [0, 2.7, 0], white);
  return g;
};

/** The flash's people, as cast.html builds them (made once; the clip puts `list` in its cast before its director is made): Lucian and Jasper, three banner bearers; the foot's two templates. */
export async function marchCast() {
  const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
  const [lucian, jasper, ...bearers] = await Promise.all([K.makeFigure('lucian', { name: 'marchLucian' }), K.makeFigure('jasper', { name: 'marchJasper' }),
    ...[0, 1, 2].map(k => copy('luSwordsman0', () => EC.luSwordsman(k), 'marchBearer' + k))]);
  const foot = await Promise.all([copy('luSwordsman0', () => EC.luSwordsman(0), 'marchFoot0'), copy('luShield0', () => EC.luShield(0), 'marchFoot1')]);
  for (const f of [lucian, jasper, ...bearers]) for (const k of HANDS_OFF) if (f.props?.[k]) f.props[k].visible = false;   // (nothing in a hand but the reins and the banners: clip 6's I6-2)
  const list = [lucian, jasper, ...bearers]; for (const f of list) f.visible = false;
  return { lucian, jasper, bearers, foot, list };
}

/**
 * The flash. ctx: { cast (marchCast's), scene, act(fig, w, t, q), place: (x, y, z) -> world [x, y, z] in 'qi' coordinates, len }; at: the shot's start (film s)
 * -> { len, pose(t), off(), cam(t, k), subject, faces, key, sources, beats, opening, sounds(fx) }
 */
export function marchFlash(ctx, at) {
  const { cast: c, scene, act, place, len } = ctx, { lucian, jasper, bearers, foot } = c;
  const [ox, , oz] = place(-420, 0, 230), y = Y0, V_ = 1.9;
  const gnd = ground(scene, ox, oz, '#6f9a45', '#55803a', 41);
  const roadStrip = ground(scene, ox, oz, '#c9b58c', '#b09a6c', 17, 60, [600, 7], .03);
  const XL = t => 8 + V_ * (t - at), T0 = at - 1.5, X0 = -90;        // the riders' line (column-local x), the column's start
  // ---- the horses (S3 at 1.68) and their walk (S4: the speed is the gait), the riders seated (createMount)
  const horse = (name, coat) => { const h = R.createRideHorse({ name, coat, size: 1.68 }); h.visible = false; scene.add(h); return h; };
  const hLu = horse('hMarchLucian', 'chestnut'), hJa = horse('hMarchJasper', 'creamy');
  const lane = (dx, z) => [[T0, ox + XL(T0) + dx, oz + z], [at + len + 1.5, ox + XL(at + len + 1.5) + dx, oz + z]];
  const trackOf = (beast, keys) => R.ridePath(keys, { horse: beast, groundAt: () => y, yaw0: EAST });
  const pLu = trackOf(hLu, lane(0, -1.9)), pJa = trackOf(hJa, lane(0, 0));
  let tNow = at;
  const seated = (beast, rider) => R.createMount(beast, rider, q => { const { x, z, yaw, ...rest } = q; act(rider, { x, z, yaw, phase: 0, stride: 0, y }, tNow, rest); });
  const mLu = seated(hLu, lucian), mJa = seated(hJa, jasper);
  // ---- the bearers: three abreast, 7.5 m before the riders' line, walking (cineGait route; clip 6's rBr)
  bearers.forEach((b, i) => { b.props.banner = banner(b.handR); });
  const BZ = [-1.7, 0, 1.7];
  const rBr = bearers.map((b, i) => { const [a, z] = lane(7.5, BZ[i]); return route([[a[0], a[1], a[2], { yaw: EAST }], [z[0], z[1], z[2], { yaw: EAST }]], { leg: b }); });
  // ---- the foot: 14 ranks of 6 in clip 6's two templates, marching along the road behind the bearers (Camera.marching)
  const infantry = (() => {
    const cached = new Map();
    for (const template of foot) {
      for (const k of ['shield', 'sword', 'weapon']) if (template.props?.[k]) template.props[k].visible = false;
      template.traverse(o => { if (!o.isMesh) return; const make = m => { if (!m?.isMeshStandardMaterial || m.transparent || m.alphaTest || m.emissiveMap) return m; if (!cached.has(m)) { const mat = m.clone(); mat.normalMap = mat.roughnessMap = mat.metalnessMap = null; mat.metalness = 0; mat.roughness = .82; cached.set(m, mat); } return cached.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material); });
      for (const o of Object.values(template.props)) if (o?.parent === template.handR || o?.parent === template.handL) o.visible = false;
      { const planes = []; template.traverse(o => { if (!o.isMesh || o.name || o.parent?.name === 'actingFace') return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (Math.abs(b.max.z - b.min.z) < 1e-4 && b.max.y - b.min.y > .5) planes.push(o); }); for (const o of planes.slice(1)) o.visible = false; }   // (clip 6's I6-3)
      { let k = 0; template.traverse(o => { if (o.isMesh && o.parent?.name === 'actingFace' && o.name !== 'face:brow-1' && o.name !== 'face:brow1') { o.geometry = o.geometry.clone().translate(0, 0, ++k * .004); } }); }
      poseFigure(template, {});
    }
    const { army, meshes } = createSurfacedArmy(scene, createModelArmy, { n: 90, figures: foot.map(t => () => t), weapon: null });
    for (const mesh of meshes) { mesh.frustumCulled = false; mesh.visible = false; }
    const unit = makeUnit({ id: 'luFootFlash', side: 'ally', rows: 14, cols: 6, anchor: [0, 0], facing: [1, 0], spacing: 1.16, rowGap: 1.39, jitter: .1, seed: 61 });
    return { army, unit, meshes };
  })();
  const ROAD = Camera.pathOf([[ox + X0, oz], [ox + 260, oz]]);
  const headAt = t => XL(t) - 8 - X0;                                 // how far along the road the foot's head is
  // ---- the lens: clip 6's luWide (a flight of three keys 1.4 s apart, ahead of the column and off the road), in the column's own frame; brought to the riders' height so the two are the picture and the foot the field behind
  const inCol = (t, [a, l, u]) => V(ox + XL(t) + a, y + u, oz + l);
  const KEYS = [[0, [13.5, 5.2, 2.2], [0, -.6, 2.0]], [1.35, [10.5, 7.0, 3.4], [-5, -.6, 1.8]], [2.7, [7.5, 9.0, 5.2], [-12, -.6, 1.4]]];
  const flight = Camera.flight(KEYS.map(([dt, p, q]) => ({ t: at + dt, pos: inCol(at + dt, p), look: inCol(at + dt, q), fov: 40, roll: 0 })));
  const heads = () => [lucian, jasper, ...bearers].map(f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); });
  const cam = (t, k) => { const f = flight(t), pos = f.pos.isVector3 ? f.pos : V(...f.pos), look = f.look.isVector3 ? f.look : V(...f.look); return Camera.fewSharp({ ...f, pos, look }, heads(), { behind: 3 }); };
  const show = on => { gnd.visible = on; roadStrip.visible = on; for (const f of [hLu, hJa, ...c.list]) f.visible = on; for (const m of infantry.meshes) m.visible = on; if (!on) infantry.army.draw([]); };
  const pose = t => {
    show(true); tNow = t;
    mLu.ride(pLu.at(t), { path: pLu }); mJa.ride(pJa.at(t), { path: pJa });
    bearers.forEach((b, i) => { const w = rBr[i](t); act(b, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y }, t, { y }); });
    infantry.army.draw(Camera.marching(ROAD, infantry.unit, headAt(t), t, { y, speed: V_, t0: T0 }).map(f => ({ ...f })));
  };
  const toRoad = () => V(ox + XL(at + len / 2) + 12, y + 1.7, oz);
  const beats = [{ who: 'marchLucian', t: at, emotion: 'smile', amount: .5, look: toRoad }, { who: 'marchJasper', t: at, emotion: 'doubt', amount: .5, look: toRoad },
    ...bearers.map(b => ({ who: b.name, t: at, emotion: 'resolve', amount: .5, look: toRoad }))];
  show(false);
  return { len, pose, off: () => show(false), cam, faces: c.list.map(f => f.name), subject: [lucian, jasper], key: MARCH_KEY, sources: [], beats, opening: Object.fromEntries(c.list.map(f => [f.name, 'neutral'])) };
}
