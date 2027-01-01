import { sequence } from '../../../../cineShots.js';

// Clip 0 (PLAN row 0, STORY.md "Clip 0 · The logo and the hooks", R24), built last, 2026-12-17, the speed process: the Blocky Studio logo (4.0 s, the block-studio-logo skill as its test plays it), black, then six hooks
// of 2.2 s, each the SOURCE clip's shot staged again by the pocket kit in that clip's own place and light (pockets.js, places.js), with its own sound: Haldor before Qi's host at Yan's south gate at dawn (clip 3; re-pointed 2026-12-18),
// the axe on the gold buckle (clip 7), Chu's boats and the dragon out of the mist (clip 13), Galen at the great drum (clip 17), the red bow raised (clip 23), the six realms' swords to the sky (clip 24's oath; B-19, 2026-12-21: it replaced the brick hook, the old clip 1 being cut).
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const LOGO = 4.0, HOOK = 2.2;
const parts = [['logo', LOGO, 'logo'], ['black', .4, 'logo'], ['ridge', HOOK], ['axe', HOOK], ['boats', HOOK], ['drum', HOOK], ['bow', HOOK], ['oath', HOOK]];
export const SHOTS = sequence(0, parts.map(([name, len, scene = 'world']) => ({ name, scene, frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = { PING: S.ridge + 1.45, CLANG: S.axe + .72, DRUM1: S.drum + .35, RAISE: S.bow + .25, SWORDS: S.oath + .25 };
export const LINES = [];
