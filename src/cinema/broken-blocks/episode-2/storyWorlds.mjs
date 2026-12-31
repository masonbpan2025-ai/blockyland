// Episode 2's land with and without its biomes, for film/scripts/story-ground.mjs (bake, check).
import { buildPlaces, PLACES2 } from './sets.js';
export { PLACES2 as PLACES };
export const RECORDINGS = 'outputs/broken-blocks/episode 2 - Honor the Emperor/build-critic/story-ground', BAKED = null, CLIPS = Array.from({ length: 27 }, (_, i) => i);
export function build(stage, dressed) { stage.design = true; stage.bareFields = !dressed; buildPlaces(stage); return stage; }
