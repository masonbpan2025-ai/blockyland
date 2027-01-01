import * as T from 'three';
import { blockTex, blockMaterial } from '../../../../claudeStage.js';
import { fire } from '../../../../brokenSetsGemini4.js';
import { placeAt3, G0 } from '../../sets.js';
import { makeSets as makeStonehill, PLOTS, TOP, DOOR_Z } from '../clip11/sets.js';
export { PLOTS, TOP, DOOR_Z };

// Clip 12's world (row 11, II.3b): clip 11's Stonehill unchanged (imported), Westmarch built in the same world for the flash (PLAN 4.4), and the four houses of the plots, raised block by block:
// each house is a few instanced meshes (stone-brick walls, oak-log corner posts, oak and spruce roof boards) whose `count` is the number of blocks set by film time t, in building order: walls course by course round the house, the roof from its edge in.
// A house is 5 x 5 cells at the plot's x0 + 1, z0 + 1 (the course's 8 x 8 ring round it), the wall 3 high (cells y TOPY + 1 .. + 3), the door in the east wall at z0 + DOOR_Z (in line with the gap in the course), three windows, the roof one board thick over the whole house and a smaller one on top.
// INVENTIONS I-5 (the houses rising, the game placing one block at a time) and I-15 (the beam laid across the first walls).
const hs = (i, k) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
export async function makeSets() {
  const sets = await makeStonehill({ places: ['westmarch'] });
  const { stage, scene, at, TOPY } = sets;
  const [stone, log, oak, spruce] = await Promise.all(['stone_bricks', 'oak_log', 'oak_planks', 'spruce_planks'].map(async k => blockMaterial(await blockTex(k + '.png'))));
  const Y0 = TOPY + 1, geo = new T.BoxGeometry(1, 1, 1);
  const cells = (p) => {                                                    // one house's blocks, in the order they are set
    const walls = [], roof = [], X = p.x0 + 1, Z = p.z0 + 1, ring = [];
    for (let i = 0; i < 5; i++) for (let k = 0; k < 5; k++) if (i === 0 || i === 4 || k === 0 || k === 4) ring.push([i, k]);
    const ang = ([i, k]) => Math.atan2(k - 2, i - 2);
    ring.sort((a, b) => ang(a) - ang(b));
    for (let y = 0; y < 3; y++) for (const [i, k] of ring) {
      if (i === 4 && k === DOOR_Z - 1 && y < 2) continue;                                  // the door (z0 + DOOR_Z is cell k = DOOR_Z - 1 of the house)
      if (y === 1 && ((i === 0 && k === 2) || (k === 0 && i === 2) || (k === 4 && i === 2))) continue;      // the windows
      const post = (i === 0 || i === 4) && (k === 0 || k === 4);
      walls.push({ x: X + i, y: Y0 + y, z: Z + k, m: post ? 'log' : 'stone' });
    }
    const board = [];
    for (let i = 0; i < 5; i++) for (let k = 0; k < 5; k++) board.push({ x: X + i, y: Y0 + 3, z: Z + k, m: 'oak', r: Math.max(Math.abs(i - 2), Math.abs(k - 2)) });
    for (let i = 1; i < 4; i++) for (let k = 1; k < 4; k++) board.push({ x: X + i, y: Y0 + 4, z: Z + k, m: 'spruce', r: 3 + Math.max(Math.abs(i - 2), Math.abs(k - 2)) });
    board.sort((a, b) => ((a.m === 'spruce') - (b.m === 'spruce')) || (b.r - a.r)); for (const b of board) roof.push(b);      // (2026-12-20, B-17: the oak layer first, its eaves in, then the spruce on top, as boards are laid; the first order set the spruce before the oak and left it hanging in the air)
    return { walls, roof };
  };
  const houses = PLOTS.map((p, h) => {
    const { walls, roof } = cells(p), group = new T.Group(); scene.add(group);
    const mk = (list, mat) => { const m = new T.InstancedMesh(geo, mat, Math.max(1, list.length)); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.count = 0; group.add(m); return m; };
    for (const b of walls) b.p = at(b.x + .5, b.y + .5, b.z + .5); for (const b of roof) b.p = at(b.x + .5, b.y + .5, b.z + .5);
    const parts = { stone: mk(walls.filter(b => b.m === 'stone'), stone), log: mk(walls.filter(b => b.m === 'log'), log), oak: mk(roof.filter(b => b.m === 'oak'), oak), spruce: mk(roof.filter(b => b.m === 'spruce'), spruce) };
    const lists = { stone: walls.filter(b => b.m === 'stone'), log: walls.filter(b => b.m === 'log'), oak: roof.filter(b => b.m === 'oak'), spruce: roof.filter(b => b.m === 'spruce') };
    const M4 = new T.Matrix4();
    /** The house at one moment (B-17, 2026-12-20: no block appears but in a mason's hand). kw, kr in 0..1: the share of the walls and of the roof set (counted over the blocks not in `hold`, in building order); hold: blocks left out of that share (the live ones, the cell a mason stands on); shown: blocks added, a Map block -> scale or [scale, dx, dz off the cell's middle] (the live ones once the mason's hand has set them: they grow from the hand's block to the full block as the hand lets go). */
    const set = (kw, kr, hold = null, shown = null) => {
      const pick = (arr, k) => { const free = arr.filter(b => !hold?.has(b)), n = Math.round(free.length * Math.min(1, Math.max(0, k))); const vis = new Set(free.slice(0, n)); if (shown) for (const b of shown.keys()) vis.add(b); return vis; };
      const done = new Set([...pick(walls, kw), ...pick(roof, kr)]);
      for (const key of Object.keys(parts)) { let n = 0; for (const b of lists[key]) { if (!done.has(b)) continue; const [sc, ox = 0, oz = 0] = [shown?.get(b) ?? 1].flat(); if (sc < 1) M4.makeScale(sc, sc, sc).setPosition(b.p[0] + ox, b.p[1] - .5 + sc / 2, b.p[2] + oz); else M4.makeTranslation(b.p[0], b.p[1], b.p[2]); parts[key].setMatrixAt(n++, M4); } parts[key].count = n; parts[key].instanceMatrix.needsUpdate = true; }
    };
    /** a house block by cell: wall (i, k in 0..4, course y in 0..2), roof (y 3 oak, 4 spruce) */
    const blockAt = (i, k, y) => (y < 3 ? walls : roof).find(b => b.x === p.x0 + 1 + i && b.z === p.z0 + 1 + k && b.y === Y0 + y);
    return { p, h, walls, roof, set, blockAt, group, cell: (b) => at(b.x + .5, b.y + .5, b.z + .5) };
  });
  // ---- Westmarch's burning roofs, for the flash (the same functions as clip 9's sets.js roofsAt, on this world's Westmarch: PLAN 4.4)
  const AW = (x, y, z) => placeAt3('westmarch', [x, y, z]);
  const gW = (x, z) => { const g = stage.groundAt?.(AW(x, 0, z)[0], AW(x, 0, z)[2]); return typeof g === 'number' && isFinite(g) ? g : G0; };
  const tops = []; for (let x = -38; x <= 38; x++) for (let z = -30; z <= 30; z++) { const y = gW(x, z); if (y >= G0 + 3.5 && Math.abs(z) >= 3) tops.push({ x, y, z }); }
  const sites = []; for (const p of tops.sort((a, b) => a.x - b.x || b.y - a.y)) if (sites.length < 9 && sites.every(q => Math.hypot(q.x - p.x, q.z - p.z) >= 7)) sites.push(p);
  const flames = sites.map((p, i) => ({ p, i, fires: [[0, 0], [1.1, .5], [-.9, -.6]].map(([dx, dz]) => { const g = fire(scene, AW(p.x + dx, p.y - .1, p.z + dz), { size: 2.6 + .5 * hs(i, 3), light: 0 }); for (const c of [...g.children]) if (c.isLight) g.remove(c); g.visible = false; return g; }) }));
  const SM = 14, smokes = sites.map((p, i) => { const g = new T.BufferGeometry(), pos = new Float32Array(SM * 3); g.setAttribute('position', new T.BufferAttribute(pos, 3));
    const pts = new T.Points(g, new T.PointsMaterial({ color: 0x2c2826, size: 1.5, sizeAttenuation: true, transparent: true, opacity: .55, depthWrite: false })); pts.frustumCulled = false; pts.visible = false; scene.add(pts); return { pts, pos, p, i }; });
  const roofsAt = (t, ignite) => { flames.forEach(({ p, i, fires }) => { const k = Math.min(1, Math.max(0, (t - ignite(i)) / 1.8)); fires.forEach((g, j) => { g.visible = k > .02; g.userData.update(t + j * .31 + i, k); }); });
    smokes.forEach(({ pts, pos, p, i }) => { const k = Math.min(1, Math.max(0, (t - ignite(i)) / 1.4)); pts.visible = k > .02; if (!pts.visible) return;
      for (let j = 0; j < SM; j++) { const u = ((t * .35 + j / SM + hs(i, j)) % 1), [x, y, z] = AW(p.x + 1.2 * Math.sin(j * 2.1 + i) * (.4 + u) + 2.2 * u, p.y + .8 + u * 11 * k, p.z + 1.2 * Math.cos(j * 1.7 + i) * (.4 + u)); pos[j * 3] = x; pos[j * 3 + 1] = y; pos[j * 3 + 2] = z; }
      pts.geometry.attributes.position.needsUpdate = true; pts.material.opacity = .55 * Math.min(1, k * 1.5); }); };
  return { ...sets, houses, roofsAt, AW, mats: { stone, log, oak, spruce } };
}
