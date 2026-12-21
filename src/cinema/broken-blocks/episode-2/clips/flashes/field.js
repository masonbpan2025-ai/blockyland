import * as T from 'three';
import { faceScript } from '../../../../cineFaceAct.js';
import * as Gait from '../../../../cineGait.js';
import { flag, EMBLEMS } from '../../../../brokenSetsGemini4.js';
import { CAST, buildEntry } from '../../castIndex.js';
import * as EC from '../../cast.js';
import * as K from '../common.js';

// Luvale's stolen field (B-33, 2026-12-15; STORY_CONSISTENCY rule 15, the captions-dialogue audit's clip 19 row, high): under Corin's "Give Luvale back her stolen fields," the picture goes to one of
// them. A strip of Luvale's wheat by its highway (the game's own wheat at its last stage on the game's moist farmland, the gravel road beside it), Qi's azure banner planted in it, two of Qi's swordsmen
// on guard at its edge (the cast's `qiSwordsman`, their swords as the cast carries them), and its farmer walking away down the road toward the lens, his head down (a villager of clip 11's,
// cineGait's planted feet, FACIAL `grief`). No arm moves: the story names none. STORY IV.1 has the clause (dated note, 2026-12-15).
// The place is a pocket of its own as the rout flashes' (routs.js): a ground 1400 m across at y 200, 420 m west of the clip's place, with its own light key (FIELD_KEY).

const PI = Math.PI, Y0 = 200;
const V = (x, y, z) => new T.Vector3(x, y, z);
export const FIELD_KEY = 'e2FieldFlash';

function ground(scene, x, z, color, dark, seed) {   // (routs.js's: a plane past the fog, its own mottled texture)
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = color; g.fillRect(0, 0, 256, 256);
  let s = seed; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 900; i++) { g.fillStyle = rnd() < .5 ? dark : color; g.globalAlpha = .25 + .35 * rnd(); const w = 4 + 14 * rnd(); g.fillRect(rnd() * 256, rnd() * 256, w, w * (.5 + rnd())); }
  const tex = new T.CanvasTexture(c); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(350, 350); tex.colorSpace = T.SRGBColorSpace; tex.magFilter = T.NearestFilter;
  const m = new T.Mesh(new T.PlaneGeometry(1400, 1400).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: tex, roughness: 1 })); m.position.set(x, Y0, z); m.receiveShadow = true; m.name = 'field ground'; scene.add(m); return m;
}
const load = async f => { const x = await new T.TextureLoader().loadAsync('/assets/blocks/' + f); x.magFilter = T.NearestFilter; x.minFilter = T.NearestFilter; x.colorSpace = T.SRGBColorSpace; return x; };
/** A flat strip of a block's top, w x d metres, its texture one block a metre. */
const strip = (tex, w, d, x, z, lift) => { const t = tex.clone(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(w, d); t.needsUpdate = true;
  const m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: t, roughness: 1 })); m.position.set(x, Y0 + lift, z); m.receiveShadow = true; return m; };

/** The field's people (made once; the clip puts `list` in its cast before its director is made). */
export async function fieldCast() {
  const sw = CAST.find(e => e.id === 'qiSwordsman0');
  const guards = await Promise.all([1, 2].map(k => buildEntry({ ...sw, make: () => EC.qiSwordsman(k) }).then(r => { r.figure.name = 'fieldGuard' + k; return r.figure; })));
  // the farmer: clip 11's citizen 0 (the game's villager in a brown apron, a straw cap; clip11.js:57-64)
  const apron = { bodyFront: g => { g.r(1 / 8, 2 / 12, 6 / 8, 9 / 12, '#7a5a32'); g.r(1 / 8, 2 / 12, 6 / 8, 1 / 12, '#5a4020'); }, bodySide: g => g.r(0, 5 / 12, 1, 1 / 12, '#5a4020'), bodyBack: g => g.r(0, 5 / 12, 1, 1 / 12, '#5a4020') };
  const farmer = await EC.gameMob('villager', { name: 'fieldFarmer', tall: .93, legLen: .45, over: apron });
  { const [hw, hh, hd] = farmer.spec.head.size, box = (w, h, d, c, x, y, z, n) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: c, roughness: .9 })); m.position.set(x, y, z); m.name = n; m.castShadow = true; farmer.head.add(m); };
    box(hw + .04, .1, hd + .04, '#d8c070', 0, hh / 2 + .03, 0, 'cap'); box(hw + .02, hh * .72, .05, '#4a3322', 0, hh * .1, hd / 2 + .02, 'hood'); }
  for (const g of guards) for (const k of ['sword', 'weapon']) if (g.props?.[k]) g.props[k].visible = false;   // (they stand guard with the Qi shield; a sword held at rest went 3.8 cm into the forearm, the grips check; clip 11 does the same, clip11.js:92)
  const list = [...guards, farmer]; for (const f of list) f.visible = false;
  return { guards, farmer, list };
}

/**
 * The field. ctx: { cast (fieldCast's), scene, act(fig, w, t, q), place: (x, y, z) -> world [x, y, z] in the clip's place's coordinates, at (the shot's start, film s), len (s) }
 * -> { at, len, pose(t), off(), cam(t), subject: () => Vector3 }
 */
export async function fieldScene(ctx) {
  const { cast: c, scene, act, place } = ctx, t0 = ctx.at, len = ctx.len ?? 1.5;
  const [ox, , oz] = place(-420, 0, 0);
  K.SCENE_LIGHT[FIELD_KEY] = { focus: [ox + 1, Y0 + 1, oz + 3], fogNear: 160, fogFar: 600, horizon: 0xd8ecf8, shadow: 16 };   // (in this page's memory only)
  const [wheat, farm, gravel] = await Promise.all([load('wheat_stage_7.png'), load('farmland_moist.png'), load('gravel.png')]);
  const root = new T.Group(); root.name = 'the stolen field'; root.position.set(ox, 0, oz); scene.add(root);
  const gnd = ground(scene, ox, oz, '#6f9a45', '#5a8238', 41);
  // the road (x along it, 4 m wide) and the field beside it (z 2.5-9, x -7..11), its rows the game's wheat
  root.add(strip(gravel, 60, 4, 0, 0, .012), strip(farm, 18, 6.5, 2, 5.75, .014));
  { const geo = new T.BufferGeometry(), a = new T.PlaneGeometry(1, 1).translate(0, .5, 0), b = a.clone().rotateY(PI / 2), m0 = a.clone().rotateY(PI / 4), m1 = b.clone().rotateY(PI / 4);
    const merged = [m0, m1]; const pos = [], uv = [], nor = [], idx = []; let base = 0;
    for (const g of merged) { pos.push(...g.attributes.position.array); uv.push(...g.attributes.uv.array); nor.push(...g.attributes.normal.array); idx.push(...Array.from(g.index.array, i => i + base)); base += g.attributes.position.count; }
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
    const cells = []; for (let x = -7; x <= 10; x++) for (let z = 3; z <= 8; z++) if (!(x === 3 && z === 5)) cells.push([x + .5, z + .5]);
    const mesh = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ map: wheat, alphaTest: .5, side: T.DoubleSide, roughness: 1 }), cells.length); mesh.name = 'wheat';
    const M = new T.Matrix4(); cells.forEach(([x, z], i) => mesh.setMatrixAt(i, M.makeTranslation(x, Y0 + .014, z)));
    mesh.castShadow = true; mesh.receiveShadow = true; root.add(mesh); }
  // Qi's banner planted in the wheat (the episode 1 flag the rout flash throws down, routs.js), its cloth turned to the lens
  const holder = new T.Group(); holder.position.set(3.5, Y0, 5.5); holder.rotation.y = .24; root.add(holder);   // (at -.55 the cloth was edge-on or its back to the lens: only the pole showed; now 45 degrees off either, both faces drawn)
  { const fl = flag(holder, [0, -.3, 0], '#2a5ab0', EMBLEMS.anchor, 3.6, { w: 1.05 }); fl.name = 'Qi banner in the field'; fl.traverse(o => { if (o.material) for (const m of [o.material].flat()) m.side = T.DoubleSide; }); }
  // the farmer walks west down the road at 1 m/s, toward the lens; the guards stand at the field's edge, facing the road
  const way = Gait.route([[t0 - 2.2, ox + 5.2, oz - 1.0], [t0 + len + 1.2, ox + 5.2 - (3.4 + len), oz - 1.0]], { leg: Gait.legOf(c.farmer) });   // (1 m/s, on the road's near side: clear of the guards on the frame)
  const GUARD = [[1.4, 2.1, .2], [6.2, 2.4, .6]];   // (facing the road, turned to where the farmer goes)
  const faces = faceScript({ cast: { farmer: c.farmer, g0: c.guards[0], g1: c.guards[1] }, duration: t0 + len + 2, cuts: [], opening: { farmer: 'grief', g0: 'contempt', g1: 'resolve' },
    beats: [{ who: 'farmer', t: 0, emotion: 'grief', amount: .8, look: () => V(ox - 30, Y0 + .4, oz) }, { who: 'g0', t: 0, emotion: 'contempt', amount: .6, look: () => { c.farmer.updateMatrixWorld(true); return c.farmer.head.getWorldPosition(V(0, 0, 0)); } }, { who: 'g1', t: 0, emotion: 'resolve', amount: .5, look: () => V(ox - 10, Y0 + 1.6, oz) }] });
  const show = on => { gnd.visible = on; root.visible = on; for (const f of c.list) f.visible = on; };
  const L0 = V(ox - 7.5, Y0 + 1.7, oz - 2.0), LK = V(ox + 2.5, Y0 + 1.8, oz + 3.5);   // (11 m back: the whole banner, its cloth, the two guards and the farmer on the frame)
  const out = { at: t0, len, show, off: () => show(false),
    cam: t => { const u = Math.max(0, t - t0) * .035; return { pos: L0.clone().lerp(LK, u), look: LK.clone(), fov: 32 }; },   // (a hold pushed in 3.5 % a second: CAMERA S5's rate)
    subject: () => { c.farmer.updateMatrixWorld(true); return c.farmer.head.getWorldPosition(V(0, 0, 0)); },
    pose(t) { show(true); const w = way(t); act(c.farmer, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: Y0 }, t, { y: Y0, lean: .1, headPitch: -.32 });
      c.guards.forEach((g, i) => { const [x, z, yaw] = GUARD[i]; act(g, { x: ox + x, z: oz + z, yaw, y: Y0 }, t, { y: Y0 }); });
      faces.apply(t, ['farmer', 'g0', 'g1'], { headShare: .22 }); } };
  out.off();
  return out;
}
