// Clip 0 (the opening; PLAN.md section 4 row 0, STORY.md Prologue and R15), built last, 2026-12-14, the speed process, on episode 1's clip 0 (B-64):
// the Blocky Studio logo (4.0 s, the block-studio-logo skill as its test plays it), then the hooks, then the title card.
// A hook is a run of its source clip's OWN picture at that clip's own film times, drawn from the clip's current Theater bundle (clip00/hooks.mjs bakes the frames),
// with its own sound (the source's voice, story and ambience stems over the same times; the source's music left out, one bed under all the hooks: clip00/sound.js).
// The buckle (P.1-P.4, clip 7) first, then the strongest moments to come in story order, then the title (STORY.md Prologue: "the beats below at their core (the buckle), then a handful of the strongest moments").
// No imports: hooks.mjs reads this file in node.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const LOGO = 4.0, TITLE = 3.0;

// [name, source clip, source film time (s), length (s), the source stems kept, the beat]. A source stem is left out where it would bring half a line.
export const HOOKS = [
  ['ride',   7, 21.6,  1.2,  'story amb',       'P.1 Haldor and Bors at the gallop in the red gorge, his hand on the gold buckle (clip 7 `brag`; ha-brag is left out: it is mid-sentence here)'],
  ['draw',   7, 24.37, .97, 'story amb',       'P.1 on the shelf above, Galen at full draw (clip 7 `draw`, the archery kit\'s draw lens)'],
  ['loose',  7, 25.33, .77,  'voice story amb', 'P.2 the release, into the slow motion (clip 7 `loose`)'],
  ['hit',    7, 27.9,  1.43,  'voice story amb', 'P.2 the arrow arrives: the CLANG on the gold buckle, Haldor thrown over the croup into the clay (clip 7 `loose` end, `hit`, `fall`)'],
  ['ledge',  7, 32.7,  .7,   'story amb',       'P.3 Galen on the shelf, the bow lowered (clip 7 `spot`; ba-gasp left out)'],
  ['wink',   7, 36.03, .7,   'story amb',       'P.4 the "dead" rider, red at the mouth, winks at Bors (clip 7 `dying`, its first 0.7 s: the wink; the old `arrive` is now Bors\'s face; ha-dying\'s "Tell" starts at 36.88, after the cut)'],
  ['dying',  7, 41.67, 1.53,  'voice story amb', 'P.4 the stage death: "...my boots... blaaagh..." (clip 7 `dying3`, ha-dying)'],
  ['pileup', 13, 21.3, 1.23,  'voice story amb', 'Longspoon: the golden cavalry slides in the mud into the boards, "I can\'t stop!" (clip 13 `burst`, `breach`; the take is now "Hold! Hold! I can\'t stop!" 19.8-22.55: kept from the gap before "I can\'t stop!" 21.5-22.55, cut before the archers shot)'],
  ['charge', 15, 34.33, 2.2,  'voice story amb', 'Longspoon: Corin\'s "RIDE!" 34.5-35.3, the mallet up, Luvale\'s drum hit at 36.0 (clip 15 `chg`, `thun`; 2026-12-17 the run is 0.27 s longer, to hear the first drum hit)'],
  ['blade',  19, 41.4, 1.58, 'story amb',       'Kestrel: the dagger at Haldor\'s chin, the sleeve taken, the snap zoom on the blade (clip 19 `gloat3`, `grab`, `snap` 41.4-42.98, B-35; ke-knife\'s first words are left out: its voice is kept only for "Choose")'],
  ['choose', 19, 47.95, 2.0, 'voice story amb', 'Kestrel: Corin\'s blade at Haldor, "Choose, Duke of Qi." 48.0-49.8 in the `ke-knife` take (clip 19 `ck`, 46.43-50.63)'],
  ['ram',    24, 19.45, 1.85, 'voice story amb', 'Yan: the raiders\' ram at the north gate, THUD 19.5, THUD 20.9 (clip 24 `rm1`, 19.0-21.7)'],
].map(([name, clip, from, len, stems, beat]) => ({ name, clip, from: fr(from) / FPS, frames: fr(len), stems: stems.split(' '), beat }));

// the shots: the logo, one per hook, the title card (cut on frames, as cineShots.js sequence() does)
const parts = [{ name: 'logo', scene: 'logo', frames: fr(LOGO) }, ...HOOKS.map(h => ({ name: h.name, scene: 'hooks', frames: h.frames })), { name: 'title', scene: 'hooks', frames: fr(TITLE) }];
export const SHOTS = []; { let f = 0; for (const p of parts) { SHOTS.push({ ...p, at: f / FPS, end: (f + p.frames) / FPS }); f += p.frames; } }
export const FRAMES = SHOTS.at(-1).end * FPS, END = FRAMES / FPS;
export const S = Object.fromEntries(SHOTS.map(s => [s.name, s.at]));
export const HOOK = Object.fromEntries(HOOKS.map(h => [h.name, h]));
// a hook's clip-0 time for a source film time
export const at = (name, src) => S[name] + src - HOOK[name].from;

export const E = {
  CLANG: S.title + .02,        // the buckle's CLANG again under the title (clip 7's own take): the title lands on it
  CARD: S.title + .25, CARD_LEN: TITLE - .3,
};
// The subtitles of the words the hooks keep (the voices are in the hooks' own sound, so these lines carry no take: the page gives their lengths itself).
// Times from the source stems' loudness (clip00/env.py, 0.1 s windows).
export const LINES = [
  { id: 'c0-ha-dying', who: 'haldor', face: 'haldor', start: at('dying', 41.68), len: 1.3, en: '...my boots... blaaagh...', zh: '……我的战靴……呃啊……' },
  { id: 'c0-qi-slip2', who: 'host2', face: 'host2', start: at('pileup', 21.5), len: 1.05, en: "I can't stop!", zh: '停不住了！' },
  { id: 'c0-co-drum2', who: 'corin', face: 'corin', start: at('charge', 34.5), len: .8, en: 'RIDE!', zh: '冲锋！' },
  { id: 'c0-ke-knife', who: 'corin', face: 'corin', start: at('choose', 48.0), len: 1.85, en: 'Choose, Duke of Qi.', zh: '齐侯，选吧。' },
];
