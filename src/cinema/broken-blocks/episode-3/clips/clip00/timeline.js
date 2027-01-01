// Clip 0, the whole opening (B-34, 2026-12-28; the user: "clip 1 and clip 0 should be connected and essentially be the same thing, and the openning should be not very long and detailed. Episode 2 did the right thing"), on episode 2's
// clip 0: the Blocky Studio logo (4.0 s), the hooks, the title card. A hook is a run of its source clip's OWN picture at that clip's own film times, with its own sound (clip00/hooks.mjs bakes both from the clip's current bundle).
// In story order, the axe on the gold buckle and "Still undefeated!" the longest. Nobody is explained and nothing shows how it ends; clip 2 follows the title at once, there is no clip 1.
// The trailer of B-21 (clips 0 and 1) is kept as clip00-trailer.js, timeline-trailer.js and clip01.js. No imports: hooks.mjs reads this file in node.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const LOGO = 4.0, TITLE = 3.0;

// [name, source clip, source film time (s), length (s), the source stems kept, the beat]
export const HOOKS = [
  ['gate',   2,  12.3,  1.3,  'story amb',       'Yan: the ram runs, the gate bursts inward (clip 2 `burst`)'],
  ['axe',    7,  23.9,  1.6,  'story amb',       'Yan: the Chief\'s axe comes down on Haldor\'s gold belt buckle: CLANG (clip 7 `clang`)'],
  ['grin',   7,  25.5,  2.6,  'voice story amb', 'Haldor looks at the dent and grins: "Ha! Still undefeated!" (clip 7 `grin`, 25.5-28.1)'],
  ['staff',  14, 6.4,   2.1,  'story amb',       'Reedford: Vira\'s staff goes up, the lightning comes down (clip 14 `staff`, `strike`)'],
  ['dragon', 16, 17.9,  1.4,  'story amb',       'Reedford: the dragon\'s breath falls on the line (clip 16 `breath`)'],
  ['crash',  18, 8.43,  1.0,  'story amb',       'Luvale\'s wall of shields hits (clip 18 `crash`)'],
  ['charge', 18, 18.67, 1.5,  'voice story amb', 'Haldor on his golden horse: "CHARGE!" (clip 18 `horse`)'],
  ['bow',    25, 3.5,   2.0,  'story amb',       'Suncrown Bluff: Haldor raises the red bow of command over his head, seen from below (clip 25 `lift`; B-44)'],
].map(([name, clip, from, len, stems, beat]) => ({ name, clip, from: fr(from) / FPS, frames: fr(len), stems: stems.split(' '), beat }));

const parts = [{ name: 'logo', scene: 'logo', frames: fr(LOGO) }, ...HOOKS.map(h => ({ name: h.name, scene: 'hooks', frames: h.frames })), { name: 'title', scene: 'hooks', frames: fr(TITLE) }];
export const SHOTS = []; { let f = 0; for (const p of parts) { SHOTS.push({ ...p, at: f / FPS, end: (f + p.frames) / FPS }); f += p.frames; } }
export const FRAMES = Math.round(SHOTS.at(-1).end * FPS), END = FRAMES / FPS;
export const S = Object.fromEntries(SHOTS.map(s => [s.name, s.at]));
export const HOOK = Object.fromEntries(HOOKS.map(h => [h.name, h]));
// a hook's clip-0 time for a source film time
export const at = (name, src) => S[name] + src - HOOK[name].from;
export const E = { CLANG: S.title + .02, CARD: S.title + .25, CARD_LEN: TITLE - .3 };
// The subtitles of the words the hooks keep (their voices are in the hooks' own sound: the lines carry no take)
export const LINES = [
  { id: 'c0-buckle-win', who: 'haldor', face: 'haldor', start: at('grin', 25.53), len: 2.5, en: 'Ha! Still undefeated!', zh: '哈！本君的金带钩——依旧不败！' },
  { id: 'c0-charge', who: 'haldor', face: 'haldor', start: at('charge', 18.95), len: .95, en: 'CHARGE!', zh: '冲锋！' },
];
