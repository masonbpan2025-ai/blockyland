// Village lane & cottage set for "Why Iron Golems Never Help Creepers".
// Built from authentic Minecraft game blocks; uses cineCatapultOpusBreak.js for the deterministic Creeper detonation crater.
import { BLOCKS as B } from '../../blocks.js';
import { crater, breakWall, hanging, cellKey } from '../cineCatapultOpusBreak.js';
import { BLAST } from './golemCreeperStory.js';

export const GY = 3; // GRASS_BLOCK sits at y = 2, so its top surface is y = 3.0
export const PIT_FLOOR = 2; // 1-block-deep pit (y = 2 carved to AIR inside x = 2..3, z = -2..-1) so Creeper's full face peeks over the rim!
export const PIT_SPOT = { x: 3.0, y: PIT_FLOOR, z: -1.0 };
export const CHUNKS = [[-3, -3], [3, 3]]; // 7x7 chunks around the village (plenty of horizon hills & trees)

/** Areas kept clear of parked masonry so actors and lenses stay completely unobstructed after the blast. */
export const CLEAR = {
  golem: [-1.8, 1.0, 0.2, 3.2],
  baby:  [-3.2, -0.4, 0.8, 3.8],
  pit:   [1.7, 4.3, -2.2, 0.3],
};

function makeRng(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

/** Build the cozy Plains village lane, cottage, stone pit, trees, hay bales, and distant rolling hills. */
export function buildVillageSet(stage) {
  const w = stage.world;
  const put = (x, y, z, id) => w.setVoxel(x, y, z, id);
  const get = (x, y, z) => w.getVoxel(x, y, z);
  const fill = (x0, y0, z0, x1, y1, z1, id) => {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) put(x, y, z, id);
  };
  const rnd = makeRng(1337);

  // Base terrain across chunks [-48..63]
  for (let x = -48; x < 64; x++) {
    for (let z = -48; z < 64; z++) {
      put(x, 0, z, B.COBBLESTONE);
      put(x, 1, z, B.DIRT);
      // Gentle rolling background hills well behind the cottage (z < -16 or |x| > 20)
      const dist = Math.hypot(x - 0, Math.min(0, z + 15) * 1.1);
      let top = 2;
      if (z < -16 || Math.abs(x) > 18) {
        const ridge = Math.max(0, (Math.max(-16 - z, Math.abs(x) - 18)) * 0.22);
        const bump = Math.sin(x * 0.14) * Math.cos(z * 0.12) * 2.2 + Math.sin(x * 0.06 + 1.2) * 1.6;
        top = Math.min(13, 2 + Math.floor(Math.max(0, ridge + bump)));
      }
      for (let y = 2; y < top; y++) put(x, y, z, B.DIRT);
      put(x, top, z, B.GRASS_BLOCK);
    }
  }

  // Cobblestone lane in front of the cottage & mossy flecks for organic village texture
  for (let x = -18; x <= 18; x++) {
    for (let z = 0; z <= 3; z++) {
      put(x, 2, z, rnd() < 0.22 ? B.MOSSY_COBBLESTONE : B.COBBLESTONE);
    }
  }
  for (let x = -2; x <= 1; x++) put(x, 2, -1, rnd() < 0.25 ? B.MOSSY_COBBLESTONE : B.COBBLESTONE);
  for (let x = -1; x <= 1; x++) put(x, 2, -2, B.COBBLESTONE);

  // Subtle side path extending forward for Shot 6 wide framing
  for (let z = 4; z <= 12; z++) {
    for (let x = -2; x <= 2; x++) {
      if (rnd() < 0.85) put(x, 2, z, rnd() < 0.2 ? B.MOSSY_COBBLESTONE : B.COBBLESTONE);
    }
  }

  // The village cottage (x = -5..3, y = 3..7, z = -9..-3)
  fill(-5, 3, -9, 3, 3, -3, B.COBBLESTONE);
  fill(-4, 4, -8, 2, 6, -4, B.AIR); // hollow interior
  fill(-5, 4, -9, 3, 6, -9, B.OAK_PLANKS);
  fill(-5, 4, -3, 3, 6, -3, B.OAK_PLANKS);
  fill(-5, 4, -9, -5, 6, -3, B.OAK_PLANKS);
  fill(3, 4, -9, 3, 6, -3, B.OAK_PLANKS);
  // Corner oak logs
  for (const [cx, cz] of [[-5, -9], [3, -9], [-5, -3], [3, -3]]) {
    fill(cx, 3, cz, cx, 7, cz, B.OAK_LOG);
  }
  // Recessed doorway (-1, y=3..4, z=-3) and dark interior backing
  fill(-1, 3, -3, -1, 4, -3, B.AIR);
  fill(-1, 3, -4, -1, 5, -4, B.SPRUCE_PLANKS);
  // Glass windows
  put(-3, 5, -3, B.GLASS);
  put(1, 5, -3, B.GLASS);
  put(3, 5, -6, B.GLASS);
  // Pitched spruce roof overhanging front/back (z = -10..-2, x = -6..4)
  for (let step = 0; step <= 4; step++) {
    const ry = 7 + step;
    const zF = -2 - step;
    const zB = -10 + step;
    for (let x = -6; x <= 4; x++) {
      put(x, ry, zF, B.SPRUCE_PLANKS);
      put(x, ry, zB, B.SPRUCE_PLANKS);
    }
    // Gable fill on sides
    if (step > 0 && step < 4) {
      for (let z = zB + 1; z < zF; z++) {
        put(-5, ry, z, B.OAK_PLANKS);
        put(3, ry, z, B.OAK_PLANKS);
      }
    }
  }
  // Wooden roof rim right beside the pit (where creeper2 slips off at 19.3 s!)
  for (let x = 2; x <= 4; x++) put(x, 7, -2, B.SPRUCE_PLANKS);

  // Small neighbouring house on the far left for depth
  fill(-14, 3, -10, -8, 3, -5, B.COBBLESTONE);
  fill(-14, 4, -10, -8, 6, -5, B.OAK_PLANKS);
  fill(-13, 4, -9, -9, 6, -6, B.AIR);
  for (const [cx, cz] of [[-14, -10], [-8, -10], [-14, -5], [-8, -5]]) fill(cx, 3, cz, cx, 7, cz, B.OAK_LOG);
  for (let x = -15; x <= -7; x++) for (let z = -11; z <= -4; z++) put(x, 7, z, B.SPRUCE_PLANKS);
  for (let x = -14; x <= -8; x++) for (let z = -10; z <= -5; z++) put(x, 8, z, B.SPRUCE_PLANKS);
  put(-11, 5, -5, B.GLASS);

  // Garden well/planter on the far right (framing)
  fill(7, 3, -7, 10, 3, -5, B.COBBLESTONE);
  fill(8, 3, -6, 9, 3, -6, B.DIRT);
  put(8, 4, -6, B.OAK_LOG);
  put(9, 4, -6, B.OAK_LOG);

  // Classic oak trees behind & beside the village
  const tree = (tx, tz, h = 5) => {
    const gy = (() => { for (let y = 15; y >= 2; y--) if (get(tx, y, tz) === B.GRASS_BLOCK) return y + 1; return 3; })();
    for (let y = gy; y < gy + h; y++) put(tx, y, tz, B.OAK_LOG);
    for (let dy = -2; dy <= 1; dy++) {
      const r = dy <= -1 ? 2 : 1;
      for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) === r && Math.abs(dz) === r && dy >= 0) continue;
        const lx = tx + dx, ly = gy + h - 1 + dy, lz = tz + dz;
        if (!get(lx, ly, lz)) put(lx, ly, lz, B.OAK_LEAVES);
      }
    }
  };
  tree(-10, -14, 5);
  tree(6, -13, 6);
  tree(12, -8, 5);
  tree(-17, -4, 5);
  tree(-2, -16, 6);

  // THE PIT (2 x 2, 1 block deep right beside the cottage's front-right corner so the Creeper's full face peeks out!)
  for (let x = 2; x <= 3; x++) {
    for (let z = -2; z <= -1; z++) {
      put(x, 0, z, B.COBBLESTONE);
      put(x, 1, z, B.DIRT);
      put(x, 2, z, B.AIR);
    }
  }
  // Cracked stone rim framing the pit cleanly (so the opening pops on camera)
  for (const [rx, rz] of [[1, -2], [1, -1], [4, -2], [4, -1], [2, 0], [3, 0]]) {
    put(rx, 2, rz, rnd() < 0.45 ? B.MOSSY_COBBLESTONE : B.COBBLESTONE);
  }
  // Subtle cobblestone blocks near x=4..-3 for ground contrast
  put(5, 3, -1, B.COBBLESTONE);
  put(5, 3, -2, B.MOSSY_COBBLESTONE);
  put(-4, 3, -2, B.STONE_BRICKS);
  put(-5, 3, -2, B.COBBLESTONE);

  return { put, get };
}

/** Break plan for the Creeper detonation right beside the cottage corner & pit rim. */
export function breakPlans(get, seed = 17) {
  const inBox = (x0, y0, z0, x1, y1, z1) => {
    const out = [];
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) {
      const id = get(x, y, z);
      if (id) out.push({ x, y, z, id });
    }
    return out;
  };
  return {
    house: {
      hit: BLAST.hit,
      out: [0.15, 0.55, -0.82],
      crater: { at: [2.5, 4.2, -3.2], r: 2.55, seed, above: 1 },
      burst: 8.5,
      wave: 40,
      sections: [
        // Blow the front-right oak/spruce cottage corner back/upward so the pit & foreground stay open for Shot 8!
        { list: inBox(0, 3, -5, 3, 7, -3), at: 0.02, hinge: [2.5, 4.0, -4.5], axis: [-1, 0, 0], free: 0.16, kick: 4.5, span: [2, 2, 2], max: 22, apart: 0.25 },
      ],
      clear: [CLEAR.golem, CLEAR.baby, CLEAR.pit],
    },
  };
}

export const fallOf = b => `${b.events.length}:${b.events.reduce((s, e) => s + e.t * e.mass * e.speed, 0).toFixed(4)}`;

/** Carve breaks and keep the first clean run (update PINNED_FALL after first smoke check if desired). */
export function carveClean({ set, seed = 17, pinned = null }) {
  const { put, get } = set;
  const runOnce = (s) => {
    const plans = breakPlans(get, s), cells = {}, out = {}, touched = new Map();
    for (const [name, p] of Object.entries(plans)) {
      const list = crater({ ...p.crater, block: get });
      const have = new Set(list.map(c => cellKey(c.x, c.y, c.z)));
      p.sections = p.sections.map(sec => {
        const own = sec.list.filter(c => !have.has(cellKey(c.x, c.y, c.z)));
        own.forEach(c => { have.add(cellKey(c.x, c.y, c.z)); list.push(c); });
        return { ...sec, cells: new Set(own.map(c => cellKey(c.x, c.y, c.z))) };
      }).filter(sec => sec.cells.size);
      // Keep y=0..1 solid beneath the pit; break GLASS out of the wall but skip it in rubble (prevents floating panes AND black cubes!)
      const raw = list.filter(c => c.y >= 2);
      const shatterGlass = raw.filter(c => c.id === B.GLASS);
      cells[name] = raw.filter(c => c.id !== B.GLASS);
      for (const g of shatterGlass) { put(g.x, g.y, g.z, 0); cells[name].glass ??= []; cells[name].glass.push(g); }
    }
    for (const list of Object.values(cells)) for (const c of list) put(c.x, c.y, c.z, 0);
    const solid = (x, y, z) => y < 0 || !!get(x, y, z);
    const within = (boxes, x, z) => boxes.some(([x0, x1, z0, z1]) => x + 0.5 > x0 && x + 0.5 < x1 && z + 0.5 > z0 && z + 0.5 < z1);
    for (const [name, p] of Object.entries(plans)) {
      const b = out[name] = {
        ...breakWall({
          t: BLAST.t, hit: p.hit, push: BLAST.push, out: p.out,
          cells: cells[name],
          solid: p.clear ? (x, y, z) => solid(x, y, z) || within(p.clear, x, z) : solid,
          ground: () => GY,
          sections: p.sections, shards: [], seed: p.crater.seed,
          burst: p.burst, wave: p.wave, dur: 6.5,
        }),
        hit: p.hit, face: p.out, cells: cells[name],
      };
      const up = hanging(b, { solid, ground: () => GY });
      b.hang = () => up;
      const keys = new Set();
      for (const c of cells[name]) for (const [a, d] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) keys.add(`${(c.x + a) >> 4},${(c.z + d) >> 4}`);
      for (const k of keys) touched.set(k, name);
      b.keys = [...keys];
    }
    return { breaks: out, touched, seed: s, restore() { for (const list of Object.values(cells)) { for (const c of list) put(c.x, c.y, c.z, c.id); for (const g of list.glass ?? []) put(g.x, g.y, g.z, g.id); } } };
  };

  if (pinned) {
    for (let i = 1; i <= 24; i++) {
      const c = runOnce(seed);
      if (fallOf(c.breaks.house) === pinned) return { ...c, pinned: true, tried: [`pinned run ${i}`] };
      c.restore();
    }
  }
  const seeds = [seed, 19, 23, 29, 31, 37, 41];
  const tried = [];
  for (const s of seeds) {
    const c = runOnce(s);
    const b = c.breaks.house;
    const clean = !b.unsettled && !b.hang().length;
    tried.push(`${s}:${clean ? 'clean' : `${b.hang().length}h/${b.unsettled}u`}`);
    if (clean || s === seeds.at(-1)) return { ...c, pinned: clean, tried };
    c.restore();
  }
}
