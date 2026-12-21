import { makeField, LIGHT_DAWN } from '../reedBattle/field.js';

// Clip 13's place (III.1; B-10, 2026-12-18): Reedford as the battle's field (reedBattle/field.js: sets.js `reedford` laid as the alliance-rush test's field, with the mud spit
// x 61..79 and the step x 46..47), in the dawn light. `makeSets()` is what `places.js` (`heron`) and the flashes call for the land: the same shape as clip 21's makeSets
// (stage, scene, at, groundY, light, forgetLight, OX, OZ, G0), the field's own coordinates (x east, z south).
export async function makeSets() {
  const F = await makeField();
  let lit = false;
  return { stage: F.stage, scene: F.scene, at: F.at, groundY: F.groundY, OX: F.OX, OZ: F.OZ, G0: F.G0, W: F.W, field: F, LIGHT_PM: LIGHT_DAWN,
    light: () => { if (lit) return; lit = true; F.light(LIGHT_DAWN); }, forgetLight: () => { lit = false; F.forgetLight?.(); } };
}
