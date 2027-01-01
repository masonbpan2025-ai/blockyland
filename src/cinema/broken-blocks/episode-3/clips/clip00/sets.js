import { createStage, meshWorld } from '../../../../claudeStage.js';
import { buildStudioFloor, createBlockStudioLogo } from '../../../../cineStudioLogo.js';

// Clip 0's world since it is a trailer (B-21, 2026-12-21): the Blocky Studio's soundstage alone, as the logo skill's own test builds it (skillTests/blockStudioLogoFilm.js). Everything after the logo is footage, so no other place is raised.
// The hooks' world of 2026-12-17 (Suncrown, Yan, Reedford and the chambers in one edit) is kept as sets-hooks.js.
export async function makeSets(duration) {
  const stage = await createStage({ seed: 309, chunks: 2, cine: true });
  buildStudioFloor(stage, { gy: 3, radius: 18 }); meshWorld(stage, { surfaces: { pbr: true } });
  const logo = await createBlockStudioLogo(stage, { origin: [0, 3, 0], duration }); logo.lightStage();
  return { stage, logo, empty: emptier(stage.scene) };
}
/** Behind the footage nothing is drawn: every child of the scene is hidden while `on`, and comes back as it was. */
export function emptier(scene) { let kept = null; return on => { if (on && !kept) { kept = scene.children.filter(o => o.visible); for (const o of kept) o.visible = false; } else if (!on && kept) { for (const o of kept) o.visible = true; kept = null; } }; }
