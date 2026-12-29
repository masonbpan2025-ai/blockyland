// Losing blows the player up as a creeper does: white and grey pixel puffs that swell, break up and are gone, all
// within the second before the next attempt (game.js RESTART_SECONDS). Both views draw these puffs, each its own way.
const rand = (n) => { const v = Math.sin(n * 91.7 + 13.3) * 43758.5453; return v - Math.floor(v); };

/** How far a puff is from the middle at most, in the course's units (a block is 30). */
export const EXPLOSION_RADIUS = 66;
export const EXPLOSION_FRAMES = 8;

const PUFFS = Array.from({ length: 34 }, (_, i) => {
  const turn = rand(i) * Math.PI * 2, lift = rand(i + 40) * Math.PI - Math.PI / 2, far = Math.cbrt(rand(i + 80)) * EXPLOSION_RADIUS * (i < 5 ? 0.25 : 1);
  return { x: Math.cos(turn) * Math.cos(lift) * far, y: Math.sin(lift) * far, z: Math.sin(turn) * Math.cos(lift) * far,
    from: i < 5 ? 0 : rand(i + 120) * 0.3, life: 0.35 + rand(i + 160) * 0.25, size: 34 + rand(i + 200) * 34, shade: i % 3 };
});

/** The puffs to draw `age` seconds after the blast: where from its middle, how large, which picture, how grey. */
export function explosionPuffs(age) {
  const out = [];
  for (const p of PUFFS) {
    const t = (age - p.from) / p.life;
    if (t < 0 || t >= 1) continue;
    out.push({ x: p.x * (0.7 + 0.3 * t), y: p.y * (0.7 + 0.3 * t), z: p.z * (0.7 + 0.3 * t), size: p.size * (0.6 + 0.4 * Math.sqrt(t)), frame: Math.floor(t * EXPLOSION_FRAMES), shade: p.shade });
  }
  return out;
}

/** The flash at its start: 1 to 0 over a tenth of a second. */
export const explosionFlash = (age) => Math.max(0, 1 - age / 0.1);

/** The puff's pictures, 16 x 16 pixels: `[shade][frame]`, a cloud that is eaten away from the middle outwards. */
export function explosionPictures(doc = document) {
  return ['#ffffff', '#d9d9d9', '#a8a8a8'].map((colour, shade) => Array.from({ length: EXPLOSION_FRAMES }, (_, frame) => {
    const canvas = doc.createElement('canvas'); canvas.width = canvas.height = 16;
    const g = canvas.getContext('2d'), gone = frame / EXPLOSION_FRAMES;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const d = Math.hypot(x - 7.5, y - 7.5) / 8, n = rand(x * 7 + y * 131 + shade * 17);
      if (d > 0.72 + n * 0.3 || n * 0.55 + (1 - d) * 0.45 < gone * 0.95) continue;
      g.fillStyle = n > 0.75 ? '#8c8c8c' : colour; g.fillRect(x, y, 1, 1);
    }
    return canvas;
  }));
}
