import { EDIT0, FPS as RATE, layout } from './trailer.js';

// Clip 0 (NOTES B-21, 2026-12-21; the user: study the trailer, "re-make the cold open part (clip0 and clip1)"): the logo, then the first half of the trailer: quiet, drop, run, ending on its loudest blow, cut hard into clip 1's silence.
// The edit list is trailer.js (both clips); this file only puts it on the clock. The hooks of 2026-12-17 are kept as timeline-hooks.js.
export const FPS = RATE;
export const SHOTS = layout(EDIT0);
export const FRAMES = SHOTS.at(-1).to, END = FRAMES / FPS;
export const S = Object.fromEntries(SHOTS.map(s => [s.name, s.at]));
export const LOGO = SHOTS[0].frames / FPS;
export const E = {};
export const LINES = [];
