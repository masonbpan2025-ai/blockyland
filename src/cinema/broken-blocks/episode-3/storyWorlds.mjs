// Episode 3's land with and without its biomes, for film/scripts/story-ground.mjs (bake, check).
import { buildPlaces, PLACES3 } from './sets.js';
import { dressPlaces } from './biomes.js';
export { PLACES3 as PLACES };
export const RECORDINGS = 'outputs/broken-blocks/episode 3 - The First Hegemon/build-critic/story-ground', BAKED = 'src/cinema/broken-blocks/episode-3/storyGround.js', CLIPS = [0, ...Array.from({ length: 24 }, (_, i) => i + 2)];
export function build(stage, dressed) { buildPlaces(stage); if (dressed) dressPlaces(stage, PLACES3); return stage; }
