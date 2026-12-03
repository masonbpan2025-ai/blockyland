// The field of Reedford (The Age of Broken Blocks, episode 2, section VII: the eight realms against Chu at the river
// crossing), at the scale of the reference trailer's battle (outputs/skill-tests/magic-vfx/round-01/REFERENCE.md
// sections 3 and 10; round-02/REFERENCE.md section 6): one aerial frame of the reference is about 80 m by 55 m and the
// ground runs out of it; the raiders' main body alone is 30 m by 21 m; every ground-level shot has rock behind it.
// Episode 2's Reedford (brokenSetsEp2.js) is 28 m by 24 m; this one is a valley floor of 122 m by 78 m between terraced
// cliffs, with the river and Chu's swamp at its west end and a rise for the alliance's archers at its east end.
//
//   const stage = await createStage({ seed, chunks: 6, cine: true });   // the world: x and z -96..111
//   const field = buildReedfordField(stage);                           // blocks only; then meshWorld(stage, { water: true })
//   field.groundAt(x, z)    where a figure's feet are (the shamans' deck, the rise, wading in the river)
//   REEDFORD                the sites, in metres (x east, z south)
//   field.ranges            the far silhouettes for addSkyAndHorizon (a range past each end of the valley)
//
// Pure functions of (x, z): reedfordRelief, reedfordLand, reedfordHeight, reedfordGround, riverX, so a battle plan can be
// drawn and checked without a browser (film/guides/tests/MAGIC_VFX/plan-map.mjs). Nothing here belongs to another
// set or season: reeds, mud, moss, mangroves on Chu's side; grass, trodden earth and oaks on the alliance's; stone and
// terracotta strata in the cliffs. Built for the magic-vfx skill test; episode 2 can move onto it later (it is not a
// `broken*` file and imports nothing of the episode).
import { BLOCKS as B } from '../blocks.js';

export const G0 = 4;                      // the height a figure's feet are at on the valley floor
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const hash2 = (x, z, s = 0) => { let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, z, s) => { const x0 = Math.floor(x), z0 = Math.floor(z), fx = x - x0, fz = z - z0, u = fx * fx * (3 - 2 * fx), w = fz * fz * (3 - 2 * fz); return lerp(lerp(hash2(x0, z0, s), hash2(x0 + 1, z0, s), u), lerp(hash2(x0, z0 + 1, s), hash2(x0 + 1, z0 + 1, s), u), w); };

/** The sites of the field (metres; x west to east, z north to south). */
export const REEDFORD = {
  G0,
  world: { x0: -96, x1: 111, z0: -96, z1: 111 },
  // the valley floor the armies charge over: every metre of it at G0, nothing on it higher than a tuft
  plain: { x0: -66, x1: 56, z0: -38, z1: 40 },
  // the trodden earth where the two armies run (the reference: red-brown earth under the charge, a colour of its own)
  lane: { z0: -27, z1: 27 },
  river: { half: 6, reeds: 13 },          // its centre line is riverX(z); water one block deep under the floor's level
  // the rise at the east end: a ramp up from x 54 to a flat top 3 m over the floor (the archers, the banners, Galen)
  rise: { x0: 54, top0: 63, top1: 88, x1: 96, z0: -28, z1: 28, height: 3 },   // (its sides end 5 m inside the troops' lanes along the flanks: a horse on its whole-block steps dropped a metre in a frame)
  // a ruined field wall on the north side of the lane, 3 m high, gaps in it (the fire's run beside it: PI 49.83-51.67)
  wall: { x0: 6, x1: 28, z: -35, height: 3 },   // (round 03: moved from z -24 to the plain's north edge: the alliance's north archer block and its foot stand where it was)
  // the shamans' deck: timber on posts 2 m up at the reed bank, its front toward the east (PI 33.17: the archers on a deck)
  stand: { x0: -65, x1: -60, z0: -31, z1: -19, deck: 2 },
  // the eight realms' banners along the rise's top
  banners: [-24, -17, -10, -3, 4, 11, 18, 25].map((z, i) => ({ x: 86, z, wool: ['BLUE_WOOL', 'GRAY_WOOL', 'PURPLE_WOOL', 'RED_WOOL', 'ORANGE_WOOL', 'GREEN_WOOL', 'YELLOW_WOOL', 'LIGHT_BLUE_WOOL'][i] })),
};

/** The river's centre line: down a gorge in the north cliff, across the valley's west end, out by a gorge in the south. */
export const riverX = z => -80 + 3 * Math.sin(z / 24) + 1.4 * Math.sin(z / 9 + 1);
/** Where the north and south walls begin (metres of z): they wander, so the valley is not a corridor. */
export const northWall = x => -44 - 5 * (vnoise(x / 29, 3.3, 11) - .5) * 2 - 2 * (vnoise(x / 9, 1.7, 12) - .5) * 2;
export const southWall = x => 46 + 5 * (vnoise(x / 27, 8.1, 13) - .5) * 2 + 2 * (vnoise(x / 8, 5.2, 14) - .5) * 2;
/** The east wall, behind the rise. */
export const eastWall = z => 97 + 4 * (vnoise(z / 23, 2.2, 15) - .5) * 2;

// a cliff in terraces: flat ledges (60% of each 5 m step) with faces between, higher further in
function terraces(d, a, b, H, seed) {
  const n = vnoise(a / 13, b / 13, seed), big = vnoise(a / 37, b / 41, seed + 1);
  const raw = H * (.55 + .6 * big) * smooth(0, 14 + 10 * n, d) + 2.4 * n * Math.min(1, d / 4);
  const k = raw / 5, f = k - Math.floor(k);
  return (Math.floor(k) + smooth(.6, .95, f)) * 5;
}
/** Metres of land above the valley floor at (x, z): the cliffs and the rise; 0 on the floor. */
export function reedfordRelief(x, z) {
  const gorge = smooth(8, 22, Math.abs(x - riverX(z)));          // the river has cut both walls
  let h = 0;
  const dn = northWall(x) - z; if (dn > 0) h = Math.max(h, terraces(dn, x, z, 36, 21) * gorge);
  const ds = z - southWall(x); if (ds > 0) h = Math.max(h, terraces(ds, x, z, 26, 23) * gorge);
  const de = x - eastWall(z); if (de > 0) h = Math.max(h, terraces(de, z, x, 30, 25));
  const R = REEDFORD.rise, kx = smooth(R.x0, R.top0, x) * (1 - smooth(R.top1 + 6, R.x1 + 8, x)), kz = 1 - smooth(R.z1 - 4, R.z1 + 5, Math.abs(z));
  h = Math.max(h, R.height * kx * kz);
  return Math.min(56, Math.round(h));
}
const inside = (r, x, z, pad = 0) => x >= r.x0 - pad && x <= r.x1 + pad && z >= r.z0 - pad && z <= r.z1 + pad;
/** What the land is at (x, z): 'river' | 'reeds' | 'swamp' | 'pool' | 'plain' | 'lane' | 'rise' | 'cliff'. */
export function reedfordLand(x, z) {
  const rel = reedfordRelief(x, z), dr = x - riverX(z), R = REEDFORD.river;
  if (rel > 0) return x >= REEDFORD.rise.x0 - 2 && x < eastWall(z) && z > northWall(x) && z < southWall(x) && rel <= REEDFORD.rise.height ? 'rise' : 'cliff';
  if (Math.abs(dr) < R.half) return 'river';
  if (dr < 0) return vnoise(x / 6, z / 6, 31) + .35 * vnoise(x / 2.5, z / 2.5, 32) > .86 ? 'pool' : 'swamp';
  if (dr < R.reeds) return vnoise(x / 4, z / 4, 33) > .8 ? 'pool' : 'reeds';
  return z > REEDFORD.lane.z0 + 3 * (vnoise(x / 11, 1, 34) - .5) && z < REEDFORD.lane.z1 + 3 * (vnoise(x / 11, 2, 35) - .5) ? 'lane' : 'plain';
}
/** The height of the top face of the land at (x, z) (a figure's feet on dry land; a river's bed is a metre down). */
export function reedfordHeight(x, z) {
  const fx = Math.floor(x), fz = Math.floor(z), land = reedfordLand(fx + .5, fz + .5);
  if (land === 'river' || land === 'pool') return G0 - 1;
  return G0 + reedfordRelief(fx + .5, fz + .5);
}
/** Where a figure's feet are at (x, z): the shamans' deck, the land, or wading (0.1 m under the water) in the river and the pools. */
export function reedfordGround(x, z) {
  const s = REEDFORD.stand; if (x >= s.x0 && x < s.x1 + 1 && z >= s.z0 && z < s.z1 + 1) return G0 + s.deck;
  const h = reedfordHeight(x, z);
  return h < G0 ? G0 - .1 : h;
}

/** A character map of the field, one character per `cell` metres (for the plan's drawing): ~ river, , pool, " reeds,
 *  % swamp, . plain, : lane, ^ rise, # cliff (by height: # over 15 m, = under), | the wall, D the deck. */
export function reedfordMap({ x0 = -96, x1 = 111, z0 = -60, z1 = 60, cell = 1 } = {}) {
  const rows = [];
  for (let z = z0; z <= z1; z += cell) {
    let row = '';
    for (let x = x0; x <= x1; x += cell) {
      const W = REEDFORD.wall, S = REEDFORD.stand;
      if (Math.abs(z - W.z) < .6 && x >= W.x0 && x <= W.x1) { row += '|'; continue; }
      if (inside(S, x, z)) { row += 'D'; continue; }
      const L = reedfordLand(x + .5, z + .5);
      row += { river: '~', pool: ',', reeds: '"', swamp: '%', plain: '.', lane: ':', rise: '^', cliff: reedfordRelief(x + .5, z + .5) > 15 ? '#' : '=' }[L];
    }
    rows.push(row);
  }
  return rows;
}

/**
 * Build the field's blocks into a stage's world (createStage({ chunks: 6 }): -96..111 each way). opts: { trees, decor }.
 * Returns { groundAt, G0, sites: REEDFORD, riverX, ranges, bannerTops: [{ x, y, z, wool }], standTop }.
 */
// the field's worn tracks (east-west, wandering) and how far from the river the ground is wet (m)
const TRACKS = [{ z: -15, a: 3, w: 19, p: .4, half: 1.3 }, { z: 1, a: 4, w: 23, p: 2.1, half: 1.6 }, { z: 17, a: 3.5, w: 17, p: 4.0, half: 1.2 }], R_WET = 72;
export function buildReedfordField(stage, { trees = true, decor = true } = {}) {
  const { put } = stage, W = REEDFORD.world, bannerTops = [];
  const r = (x, z, s) => hash2(x, z, s);
  // the cliffs' strata: grey stone with bands of terracotta and tuff, mossy where a ledge holds water
  const TERRA = [B.TERRACOTTA, B.ORANGE_TERRACOTTA, B.BROWN_TERRACOTTA, B.RED_TERRACOTTA, B.LIGHT_GRAY_TERRACOTTA];
  const strata = (x, y, z) => {
    const yy = y + Math.round(2.2 * (vnoise(x / 17, z / 17, 41) - .5) * 2), band = ((yy % 11) + 11) % 11, n = r(x + y * 7, z - y * 3, 42);
    if (band === 3 || band === 4) return TERRA[(Math.floor(yy / 11) + (n < .25 ? 1 : 0)) % TERRA.length];
    if (band === 8) return n < .6 ? B.TUFF : B.ANDESITE;
    return n < .1 ? B.COBBLESTONE : n < .18 ? B.ANDESITE : n < .22 ? B.GRANITE : B.STONE;
  };
  // ---------------------------------------------------------------- the land
  for (let x = W.x0; x <= W.x1; x++) for (let z = W.z0; z <= W.z1; z++) {
    const land = reedfordLand(x + .5, z + .5), rel = land === 'river' || land === 'pool' ? 0 : reedfordRelief(x + .5, z + .5), top = G0 - 1 + rel;
    if (land === 'river' || land === 'pool') { for (let y = 0; y < G0 - 2; y++) put(x, y, z, B.STONE); put(x, G0 - 2, z, land === 'river' && r(x, z, 2) < .3 ? B.CLAY : B.MUD); put(x, G0 - 1, z, B.WATER); if (decor && land === 'pool' && r(x, z, 3) < .12) put(x, G0, z, B.LILY_PAD); continue; }
    for (let y = 0; y < Math.min(top, G0 - 1); y++) put(x, y, z, B.DIRT);
    if (land === 'cliff') {
      for (let y = G0 - 1; y <= top; y++) put(x, y, z, strata(x, y, z));
      // a ledge or a top: grass with moss and stone showing; the step below it a face of strata
      const ledge = reedfordRelief(x + 1.5, z + .5) <= rel && reedfordRelief(x - .5, z + .5) <= rel && reedfordRelief(x + .5, z + 1.5) <= rel && reedfordRelief(x + .5, z - .5) <= rel;
      if (ledge) { const n = r(x, z, 4); put(x, top, z, n < .7 ? B.GRASS : n < .88 ? B.MOSS_BLOCK : B.COARSE_DIRT); if (decor && r(x, z, 5) < .06) put(x, top + 1, z, B.SHORT_GRASS); }
      else if (decor && r(x, z, 6) < .05) put(x, top, z, B.MOSSY_COBBLESTONE);
      continue;
    }
    const n = r(x, z, 7);
    if (land === 'swamp') { put(x, top, z, n < .45 ? B.MUD : n < .75 ? B.MOSS_BLOCK : n < .9 ? B.PACKED_MUD : B.GRASS); if (decor && r(x, z, 8) < .1) put(x, top + 1, z, r(x, z, 9) < .5 ? B.FERN : B.TALL_GRASS); continue; }
    if (land === 'reeds') { put(x, top, z, n < .5 ? B.MUD : n < .8 ? B.GRASS : B.PACKED_MUD); if (decor && r(x, z, 10) < .28 && Math.abs(x - riverX(z + .5)) < 11) { const hh = 1 + Math.floor(r(x, z, 11) * 3); for (let y = 1; y <= hh; y++) put(x, top + y, z, B.SUGAR_CANE); } continue; }
    if (land === 'rise') { put(x, top, z, n < .85 ? B.GRASS : B.COARSE_DIRT); for (let y = G0 - 1; y < top; y++) put(x, y, z, B.DIRT); if (decor && r(x, z, 12) < .05 && !(x > 60 && x < 80)) put(x, top + 1, z, r(x, z, 13) < .5 ? B.POPPY : B.DANDELION); continue; }
    // the valley floor (round 02, after the lead saw the aerial: patches of 5 m in two colours read as a checkerboard from 60 m up). Now: grass
    // that is wetter toward the river (moss, mud, packed mud in drifts under Chu's half), worn by three tracks that wander east-west
    // (coarse dirt and dirt, podzol where it is wet), trampled in specks where the armies stand, the colours mixed block by block at the
    // edges of every drift; puddles and reeds only where nobody walks (the plain beyond the lane's edges, west of the wall's end).
    // (No dirt path: the films' mesher leaves a hole for it. groundAt is unchanged: a puddle is not on any figure's route. No plants on the
    //  lane: trampled, and the low lenses stood inside tufts of grass there, check-film-scenery.)
    const wet = clamp((riverX(z + .5) + R_WET - x) / R_WET) * .8 + .4 * vnoise(x / 13, z / 13, 51) - .05 + .18 * (vnoise(x / 3.2, z / 3.2, 52) - .5) + .1 * (n - .5);
    const onTrack = TRACKS.some(k => vnoise(x / 21, k.z, 62) > .3 && Math.abs(z - (k.z + k.a * Math.sin(x / k.w + k.p) + 1.6 * (vnoise(x / 7, k.z, 53) - .5))) < k.half + .6 * (r(x, z, 54) - .5));
    const inLane = land === 'lane', trod = inLane ? .35 + .4 * vnoise(x / 9, z / 9, 55) : .08;
    let b = B.GRASS;
    if (onTrack) b = wet > .62 ? (n < .5 ? B.PODZOL : B.MUD) : n < .55 ? B.COARSE_DIRT : n < .85 ? B.DIRT : B.GRASS;
    else if (wet > .66) b = n < .4 ? B.MUD : n < .7 ? B.PACKED_MUD : n < .85 ? B.MOSS_BLOCK : B.GRASS;
    else if (wet > .5) b = n < .35 ? B.MOSS_BLOCK : n < .5 ? B.MUD : B.GRASS;
    else if (r(x, z, 56) < trod * .16) b = r(x, z, 57) < .6 ? B.COARSE_DIRT : B.DIRT;
    const plainEdge = !inLane && (z < -31 || z > 31) && !(x > -24 && x < 6 && z < -24);   // (an open stretch of grass north of the meeting, x -24..6: the low lenses stand there)
    const open = x > -24 && x < 6 && z < -24 && z > -40;
    if (decor && plainEdge && x < 0 && wet > .5 && vnoise(x / 4, z / 4, 58) > .72) { put(x, top, z, B.WATER); if (r(x, z, 59) < .1) put(x, top + 1, z, B.LILY_PAD); continue; }
    put(x, top, z, b);
    if (!decor) continue;
    if (plainEdge && wet > .45 && r(x, z, 60) < .16) { const hh = 1 + Math.floor(r(x, z, 61) * 2.4); for (let y = 1; y <= hh; y++) put(x, top + y, z, B.SUGAR_CANE); }
    else if (b === B.GRASS && !inLane && !open && r(x, z, 14) < .07) put(x, top + 1, z, wet > .5 ? (r(x, z, 15) < .5 ? B.FERN : B.SHORT_GRASS) : r(x, z, 15) < .7 ? B.SHORT_GRASS : r(x, z, 16) < .5 ? B.POPPY : B.BLUE_ORCHID);
  }
  // ---------------------------------------------------------------- the wall, the deck, the banners
  const WL = REEDFORD.wall;
  for (let x = WL.x0; x <= WL.x1; x++) { const gap = (x % 11 === 6) || (x % 13 === 2); if (gap) continue; const hh = WL.height - (r(x, 5, 17) < .3 ? 1 : 0) - (x % 7 === 3 ? 1 : 0); for (let y = G0; y < G0 + hh; y++) put(x, y, WL.z, r(x, y, 18) < .3 ? B.MOSSY_STONE_BRICKS : r(x, y, 19) < .3 ? B.CRACKED_STONE_BRICKS : B.STONE_BRICKS); }
  const S = REEDFORD.stand, deckY = G0 + S.deck - 1;
  for (let x = S.x0; x <= S.x1; x++) for (let z = S.z0; z <= S.z1; z++) {
    put(x, deckY, z, (x + z) % 3 ? B.DARK_OAK_PLANKS : B.SPRUCE_PLANKS);
    const post = (x === S.x0 || x === S.x1) && (z - S.z0) % 4 === 0; if (post) for (let y = G0 - 1; y < deckY; y++) put(x, y, z, B.DARK_OAK_LOG);
    if (x === S.x0 && (z - S.z0) % 2 === 0) put(x, deckY + 1, z, B.SPRUCE_FENCE);        // a rail along the back, open to the front (east)
  }
  for (const b of REEDFORD.banners) { const y0 = G0 + REEDFORD.rise.height; for (let y = y0; y < y0 + 7; y++) put(b.x, y, b.z, B.OAK_LOG); for (let y = y0 + 4; y < y0 + 7; y++) put(b.x + 1, y, b.z, B[b.wool]); bannerTops.push({ x: b.x, y: y0 + 7, z: b.z, wool: b.wool }); }
  // ---------------------------------------------------------------- trees: oaks on the ledges and the plain's edges, mangroves in the swamp
  // (none on the plain east of the field's middle inside 44 m of it: the troops ride there; round 02's solids check found riders' heads in leaves)
  const oak = (x, z, y, hh = 6, log = B.OAK_LOG, leaves = B.OAK_LEAVES, rad = 3) => {
    for (let k = 0; k < hh; k++) put(x, y + k, z, log);
    for (let dx = -rad; dx <= rad; dx++) for (let dz = -rad; dz <= rad; dz++) for (let dy = hh - 3; dy <= hh + 1; dy++) { const d = Math.abs(dx) + Math.abs(dz) + Math.max(0, dy - hh) * 2; if (d > rad + 1 || (d === rad + 1 && r(x + dx, z + dz, dy) < .5)) continue; if (dx || dz || dy >= hh) put(x + dx, y + dy, z + dz, leaves); }
  };
  const mangrove = (x, z, hh) => {
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (let k = 0; k < 3; k++) put(x + dx, G0 - 1 + k, z + dz, B.MANGROVE_ROOTS);
    for (let k = 2; k < hh; k++) put(x, G0 - 1 + k, z, B.MANGROVE_LOG);
    for (let dx = -4; dx <= 4; dx++) for (let dz = -4; dz <= 4; dz++) for (let dy = hh - 3; dy <= hh + 1; dy++) { const d = Math.hypot(dx, dz) + Math.max(0, dy - hh + 1) * 1.6; if (d > 4.3 || r(x + dx, z + dz, dy + 50) < .12) continue; put(x + dx, G0 - 1 + dy, z + dz, B.MANGROVE_LEAVES); }
    if (r(x, z, 60) < .6) for (let k = 1; k < hh - 3; k++) if (r(x, k, 61) < .7) put(x + 1, G0 - 1 + k, z + 5, B.VINE ?? B.AIR);
  };
  if (trees) {
    for (let x = W.x0 + 3; x < W.x1 - 3; x += 7) for (let z = W.z0 + 3; z < W.z1 - 3; z += 7) {
      const jx = x + Math.floor(r(x, z, 70) * 5) - 2, jz = z + Math.floor(r(x, z, 71) * 5) - 2, land = reedfordLand(jx + .5, jz + .5);
      if (land === 'swamp' && r(jx, jz, 72) < .7) { if (jx >= W.x0 + 14) mangrove(jx, jz, 9 + Math.floor(r(jx, jz, 73) * 7)); }   // (round 14, Gemini M5: at the west edge the mangroves' crowns were not drawn and their trunks stood as bare poles on the horizon of 'split': none within 14 m of it)
      else if (land === 'cliff') { const top = G0 + reedfordRelief(jx + .5, jz + .5); const flat = [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => reedfordRelief(jx + a + .5, jz + b + .5) === top - G0); if (flat && r(jx, jz, 74) < .45) oak(jx, jz, top, 5 + Math.floor(r(jx, jz, 75) * 4), r(jx, jz, 76) < .3 ? B.DARK_OAK_LOG : B.OAK_LOG, r(jx, jz, 76) < .3 ? B.DARK_OAK_LEAVES : B.OAK_LEAVES); }
      else if (land === 'plain' && (jz < -36 || jz > 38) && (jx < -2 || Math.abs(jz) > 44) && r(jx, jz, 77) < .35) oak(jx, jz, G0, 6 + Math.floor(r(jx, jz, 78) * 3));
      else if (land === 'rise' && jx > 89 && r(jx, jz, 79) < .5) oak(jx, jz, G0 + REEDFORD.rise.height, 6);
    }
  }
  const groundAt = (x, z) => reedfordGround(x, z);
  // the far silhouettes past each end of the valley and over the cliffs (addSkyAndHorizon's ranges: [cx, cz, dirX, dirZ, count, colour, seed])
  const ranges = [[-175, 0, 1, 0, 14, 0x5a6a66, 2], [175, 0, 1, 0, 14, 0x66707a, 4], [0, -175, 0, 1, 16, 0x5e6a70, 6], [0, 175, 0, -1, 16, 0x626c6e, 8]];
  return { groundAt, G0, sites: REEDFORD, riverX, ranges, bannerTops, standTop: G0 + S.deck };
}
