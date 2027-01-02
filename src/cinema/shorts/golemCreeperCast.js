// Cast of "Why Iron Golems Never Help Creepers" — 100% original Minecraft main-game mobs (src/cinema/shorts/README.md).
// Zero imports from brokenCast*.js, broken-blocks/, catapultOpusCast.js, or custom non-vanilla rigs.
import { createVanillaIronGolem, createVanillaVillager, createVanillaCreeper, createVanillaPoppy } from './originalMobs.js';

export async function buildCast(scene) {
  const [golem, baby, creeper1, creeper2, poppy] = await Promise.all([
    createVanillaIronGolem({ name: 'golem', scale: 0.96 }),
    createVanillaVillager({ name: 'baby', type: 'plains', profession: 'nitwit', baby: true }),
    createVanillaCreeper({ name: 'creeper1', scale: 1.0 }),
    createVanillaCreeper({ name: 'creeper2', scale: 1.0 }),
    createVanillaPoppy(scene, { px: 0.036 }),
  ]);
  return { golem, baby, creeper1, creeper2, poppy };
}
