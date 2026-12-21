// Episode 3's adapter for the pocket kit (src/cinema/cinePocket.js), builder A, 2026-12-15, on episode 2's model (episode-2/pockets.js).
// A flash restages its source scene's own calls in the place where that scene happened (places.js), with the place's own light
// and sky, shown only in its 9-frame window. What a clip does (clip 22's is the worked example):
//   makeSets:  `also: st => { ...; raiseStonehill(st); }` raises the places (a hill the clip's own world lacks), landPlan3 lists it
//   clip:      const FP = flashPockets({ stage, sets, shots: SHOTS, byShot: { flashG: 'gate', flashH: 'houses' } });
//              FP.hold('houses', houses.group, ...)   what is shown only in the window (a prop, a set; figures are posed by bodiesAt)
//              await director.mount({ shots: FP.shots(litShots), light: FP.light((site, t) => sets.light(site, t), sets.forgetLight), ... })
//              each frame (directors): FP.sync(t)    FP.look(shotName) is the shot's look, FP.windowCheck(cuts) says a pop-in
import * as T from 'three';
import { BLOCKS as B } from '../../../blocks.js';
import { blockTex, blockMaterial, rand } from '../../claudeStage.js';
import { createPockets, windowsOf, checkWindows } from '../../cinePocket.js';
import { placeAt3, G0, PLACES3, buildReedford } from './sets.js';
import { placeAt2, buildLongspoon } from '../episode-2/sets.js';
import * as K from './clips/common.js';
import { LIGHT_BLIZZARD } from './clips/clip02/sets.js';
import { LIGHT_AM, hillH, TOP, PLOTS, BELONGINGS, DOOR_Z } from './clips/clip11/sets.js';
import { FLASH_PLACES } from './places.js';
import { texBox } from '../../claudeStage.js';

const LIGHTS = {
  blizzard: LIGHT_BLIZZARD,
  dawn: { ...LIGHT_BLIZZARD, sun: [.82, .27, .36], sunColor: 0xffe2bc, sunI: 2.0, hemiSky: 0xc4d0e6, hemiGround: 0xb0b4bc, hemiI: .9 },
  day: K.LIGHT_I,
  dawnMist: { ...K.LIGHT_I, sun: [-.5, .3, -.62], sunColor: 0xffe2b8, sunI: 2.5, hemiSky: 0xc9d6e6, hemiGround: 0x8d9a86, hemiI: 1.05, top: 0x9fb4cc, horizon: 0xdde5e6, glow: 0xffefd2, fog: 0xd7e0e2, exposure: 1.0 },      // (clip 13's LIGHT_DAWN: Reedford at dawn)
  am: LIGHT_AM,
  gold: { ...K.LIGHT_I, sun: [-.5, .36, .6], sunColor: 0xffd49a, sunI: 2.3, hemiSky: 0xc8d8ec, hemiGround: 0xa89868, hemiI: 1.0, top: 0x9cc0ea, glow: 0xf0dcb8, fog: 0xe6d6b4 },
  hallDay: { ...K.LIGHT_I, sunI: 2.5, hemiI: 1.0 },
  hallNight: { ...K.LIGHT_I, sun: [.3, .5, .25], sunColor: 0x7f95e0, sunI: .7, hemiSky: 0x39466e, hemiGround: 0x2a2630, hemiI: .45, exposure: 1.5, top: 0x0a1030, fog: 0x0e1224, glow: 0x161c38, hills: 0x121628 },
  corridor: { ...K.LIGHT_I, sun: [-.2, .9, .1], sunColor: 0xc9d4ff, sunI: .2, hemiSky: 0x5a6a99, hemiGround: 0x2e2a3a, hemiI: .35, exposure: 1.5 },
  beach: { ...K.LIGHT_I, sun: [.5, .55, -.2], sunColor: 0xfff0d0, sunI: 2.6, hemiI: .9 },
  dawnLs: { ...K.LIGHT_I, sun: [.3, .52, .8], sunColor: 0xffe6c8, sunI: 2.4, hemiSky: 0xcfd9e6, hemiGround: 0x8f7c66, hemiI: 1.0, top: 0x86a6cf, horizon: 0xe4ddd2, glow: 0xffe9c8, fog: 0xdfdbd3, exposure: 1.0, hills: 0xa39c9c },      // (episode 2 clip 12's LIGHT_DAWN: Longspoon at dawn, read and copied; clip 18)
  gorge: { ...K.LIGHT_I, sun: [-.2, .9, -.45] },                                   // (episode 2 clip 7's GORGE_LIGHT: the morning sun from the north of the gorge)
  sick: { ...K.LIGHT_I, sun: [.1, .9, .1], sunColor: 0xc9d4ff, sunI: .45, hemiSky: 0x8ea2c8, hemiGround: 0x4a4038, hemiI: .5, exposure: 1.25 },
};
/** The SCENE_LIGHT rows these places need (in this page's memory only: episode 1's and 2's files are not edited). */
const SCENE = {
  e3Kestrel: { focus: placeAt2('kestrel', [0, 10, 0]), fogNear: 160, fogFar: 600, horizon: 0xd8ecf8, shadow: 36 },
  e3Reedford: { focus: placeAt3('reedford', [0, 5, 0]), fogNear: 24, fogFar: 300, horizon: 0xdbe3e4, shadow: 115 },      // (clip 13's own row)
  e3Stonehill: { focus: placeAt3('stonehill', [4, 8, 0]), fogNear: 170, fogFar: 560, horizon: 0xc9d8e2, shadow: 60 },
};
SCENE.e3Longspoon = { focus: placeAt2('longspoon', [-12, 4, 0]), fogNear: 34, fogFar: 250, horizon: 0xe4ddd2, shadow: 44 };      // (clip 18: episode 2 clip 12's e2LsWall row)
SCENE.e3Gorge = { focus: placeAt2('jura', [46, 4, 6]), fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 36 };
for (const [k, v] of Object.entries(SCENE)) K.SCENE_LIGHT[k] = K.SCENE_LIGHT[k] ?? v;

/** Longspoon (episode 2's buildLongspoon, read and imported, never edited) built into a clip's world: call inside makeSets' `also(st)`; its land plan is episode-2/sets.js landPlan2(['longspoon']). Clip 18. */
export function raiseLongspoon(st) { buildLongspoon(st); }

/** Reedford (sets.js buildReedford: the Heron River, the meadow, the levee) built into a clip's world: call inside makeSets' `also(st)`; add 'reedford' to its `places`. */
export function raiseReedford(st) { buildReedford(st); }

/** The oak beam of clip 11 (its sets.js buildBeam, copied: not exported there): episode 1's ram trunk, no frame. Origin at the middle of the log; the head end is local -z. */
export async function buildBeam(scene) {
  const [log, iron] = await Promise.all(['dark_oak_log', 'blackstone'].map(async key => blockMaterial(await blockTex(key + '.png'))));
  log.color.setScalar(2.6); iron.color.setScalar(2.2);
  const g = new T.Group(); g.name = 'oakBeam'; scene.add(g);
  texBox(g, [.68, .68, 5.4], [0, 0, 0], log); texBox(g, [.86, .86, .95], [0, 0, -2.95], iron);
  g.visible = false; return g;
}

/** Stonehill (clip 11's hill, plots and belongings; no trees: a flash's lens does not want them) built into a clip's world: call inside makeSets' `also(st)`. */
export function raiseStonehill(st) {
  const [ox, oz] = PLACES3.stonehill.offset, [bx0, bz0, bx1, bz1] = PLACES3.stonehill.box;
  for (let cx = (bx0 + ox) >> 4; cx <= (bx1 + ox) >> 4; cx++) for (let cz = (bz0 + oz) >> 4; cz <= (bz1 + oz) >> 4; cz++) st.world.getOrCreateChunk(cx, cz);
  const put = (x, y, z, id) => st.put(x + ox, y, z + oz, id);
  for (let x = bx0; x <= bx1; x++) for (let z = bz0; z <= bz1; z++) {
    const h = hillH(x, z), top = G0 - 1 + h;
    for (let y = 0; y < top - 2; y++) put(x, y, z, B.STONE);
    for (let y = Math.max(0, top - 2); y < top; y++) put(x, y, z, B.DIRT);
    put(x, top, z, rand(x, z, 9) < .04 && h > 0 ? B.COARSE_DIRT : B.GRASS);
  }
  for (let x = 0; x <= 63; x++) for (let z = -1; z <= 1; z++) put(x, G0 - 1 + hillH(x, z), z, B.DIRT_PATH);
  const TOPY = G0 - 1 + TOP;
  for (const p of PLOTS) { for (let x = p.x0; x <= p.x1; x++) for (const z of [p.z0, p.z1]) put(x, TOPY + 1, z, B.COBBLESTONE); for (let z = p.z0; z <= p.z1; z++) for (const x of [p.x0, p.x1]) if (!(x === p.x1 && z === p.z0 + 3)) put(x, TOPY + 1, z, B.COBBLESTONE); }
  for (const [k, list] of Object.entries(BELONGINGS)) for (const [x, z] of list) put(x, TOPY + 1, z, { hay: B.HAY_BLOCK, barrel: B.BARREL, chest: B.CHEST }[k]);
}

/** The four houses of Stonehill rising (clip 12's builder, copied: its sets.js raises them only in its own world). -> [{ set(kw, kr), group }] (kw, kr in 0..1: the share of the walls and of the roof set) */
export async function raiseHouses(scene) {
  const at = (x, y, z) => placeAt3('stonehill', [x, y, z]), TOPY = G0 - 1 + TOP, Y0 = TOPY + 1;
  const [stone, log, oak, spruce] = await Promise.all(['stone_bricks', 'oak_log', 'oak_planks', 'spruce_planks'].map(async k => blockMaterial(await blockTex(k + '.png'))));
  const geo = new T.BoxGeometry(1, 1, 1);
  const cells = p => {
    const walls = [], roof = [], X = p.x0 + 1, Z = p.z0 + 1, ring = [];
    for (let i = 0; i < 5; i++) for (let k = 0; k < 5; k++) if (i === 0 || i === 4 || k === 0 || k === 4) ring.push([i, k]);
    const ang = ([i, k]) => Math.atan2(k - 2, i - 2); ring.sort((a, b) => ang(a) - ang(b));
    for (let y = 0; y < 3; y++) for (const [i, k] of ring) {
      if (i === 4 && k === DOOR_Z - 1 && y < 2) continue;
      if (y === 1 && ((i === 0 && k === 2) || (k === 0 && i === 2) || (k === 4 && i === 2))) continue;
      walls.push({ x: X + i, y: Y0 + y, z: Z + k, m: (i === 0 || i === 4) && (k === 0 || k === 4) ? 'log' : 'stone' });
    }
    const board = [];
    for (let i = 0; i < 5; i++) for (let k = 0; k < 5; k++) board.push({ x: X + i, y: Y0 + 3, z: Z + k, m: 'oak', r: Math.max(Math.abs(i - 2), Math.abs(k - 2)) });
    for (let i = 1; i < 4; i++) for (let k = 1; k < 4; k++) board.push({ x: X + i, y: Y0 + 4, z: Z + k, m: 'spruce', r: 3 + Math.max(Math.abs(i - 2), Math.abs(k - 2)) });
    board.sort((a, b) => (b.r - a.r) || (a.k - b.k)); for (const b of board) roof.push(b);
    return { walls, roof };
  };
  return PLOTS.map(p => {
    const { walls, roof } = cells(p), group = new T.Group(); scene.add(group); group.visible = false;
    const mk = (list, mat) => { const m = new T.InstancedMesh(geo, mat, Math.max(1, list.length)); m.frustumCulled = false; m.castShadow = m.receiveShadow = true;
      list.forEach((b, j) => { const [x, y, z] = at(b.x + .5, b.y + .5, b.z + .5); m.setMatrixAt(j, new T.Matrix4().setPosition(x, y, z)); }); m.instanceMatrix.needsUpdate = true; m.count = 0; group.add(m); return m; };
    const lists = { stone: walls.filter(b => b.m === 'stone'), log: walls.filter(b => b.m === 'log'), oak: roof.filter(b => b.m === 'oak'), spruce: roof.filter(b => b.m === 'spruce') };
    const parts = { stone: mk(lists.stone, stone), log: mk(lists.log, log), oak: mk(lists.oak, oak), spruce: mk(lists.spruce, spruce) };
    const set = (kw, kr) => {
      const nw = Math.round(walls.length * Math.min(1, Math.max(0, kw))), nr = Math.round(roof.length * Math.min(1, Math.max(0, kr)));
      const done = new Set([...walls.slice(0, nw), ...roof.slice(0, nr)]);
      for (const key of Object.keys(parts)) { let n = 0; for (const b of lists[key]) { if (!done.has(b)) break; n++; } parts[key].count = n; }
    };
    return { p, set, group };
  });
}

/**
 * The flashes of a clip as pockets. ctx: { stage, sets (its light is the clip's own: sets.light(site, t)), shots (the cut list [{ name, at }] with .end),
 * byShot { shotName: placeName } (places.js FLASH_PLACES) }.
 * -> { pk, windows, hold(place, ...things), sync(t) (call first each frame), light(base, forget) (the director's light function),
 *      look(shot, more) (the shot's look: its place's sun and exposure), windowCheck(cuts), sky(own) }
 */
export function flashPockets({ stage, shots, byShot }) {
  const windows = windowsOf(shots, byShot).map(w => ({ ...w, flash: true })), pk = createPockets({ windows });
  let cur = null; const looks = {};
  for (const place of new Set(Object.values(byShot))) {
    const P = FLASH_PLACES[place]; if (!P) throw new Error(`flashPockets: no place ${place} in places.js`);
    const L = LIGHTS[P.light]; if (!L) throw new Error(`flashPockets: no light ${P.light}`);
    pk.add(place, { light: () => { if (cur !== place) { cur = place; K.applyLight(stage, L, P.key); } }, sun: L.sun, look: { name: 'natural', time: 'day', sun: P.look.sun, sources: [], exposure: P.look.exposure } });
  }
  return {
    pk, windows, hold: (place, ...things) => pk.hold(place, ...things), sync: t => pk.sync(t),
    light: (base, forget = null) => pk.light(base, { forget: () => { cur = null; forget?.(); } }),
    look: (shot, more = {}) => pk.look(byShot[shot], more),
    windowCheck: cuts => checkWindows(windows, cuts), sky: own => pk.sky(own),
  };
}
