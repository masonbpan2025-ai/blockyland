// The ground a film's story uses, so nothing of a biome stands in its way (the user, 2026-12-28: "when soldiers are battling, clearly there can't be a tree in the way of the soldiers' movement path").
// film/scripts/story-ground.mjs measures it on the built clips and writes one entry a place into the episode's own storyGround.js; dressBiome (biomes.js) takes it as `story`:
//   solid(x, z): no tree, rock, hay or other solid thing here: a body, a horse, a prop or an arrow passes within a metre, a lens stands within two, or somebody is seen across it
//   plant(x, z): no plant either: a lens looks along the ground here, or a prop stands on it
// Both in the place's own coordinates. NO_STORY: a place no clip plays in.
export const NO_STORY = { solid: () => false, plant: () => false };
const unpack = (rows, w) => rows.map(r => { const o = new Uint8Array(w); let x = 0, v = 0; for (const n of r ? r.split(',').map(Number) : []) { o.fill(v, x, x + n); x += n; v ^= 1; } return o; });
/** Row lengths of clear, taken, clear, ... starting with clear. */
export const packRow = o => { const out = []; let v = 0, n = 0; for (const c of o) { if ((c ? 1 : 0) !== v) { out.push(n); n = 0; v ^= 1; } n++; } if (v) out.push(n); return out.join(','); };
export function storyGround({ x0, z0, w, solid, plant }) {
  const at = rows => { const m = unpack(rows, w); return (x, z) => m[z - z0]?.[x - x0] === 1; };
  return { solid: at(solid), plant: at(plant) };
}
