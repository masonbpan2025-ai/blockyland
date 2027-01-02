// "Why Iron Golems Never Help Creepers": a 21 s vertical (9:16) short using 100% original Minecraft main-game mobs.
// One clock drives the rescue, the poppy, the fuse, the voxel crater detonation, the sound, and the infinite loop cut.
export const DURATION = 21.0;

export const SHOTS = [
  [1, 0.0,  '1 stuck in the pit'],
  [2, 2.6,  '2 the golem steps in'],
  [3, 5.6,  '3 set down safely'],
  [4, 7.8,  '4 the poppy'],
  [5, 10.0, '5 tssSSSS'],
  [6, 12.0, '6 KABOOM'],
  [7, 16.2, '7 still holding the poppy'],
  [8, 19.2, '8 not again'],
].map(([n, at, name], i, a) => ({ n, at, end: a[i + 1]?.[1] ?? DURATION, name }));

export const shotBy = n => SHOTS.find(s => s.n === n);

export const BLAST = {
  t: 12.0,
  hit: [2.5, 3.6, -2.5],
  push: [0.35, 0.55, -0.75],
  fuseStart: 10.05,
  silenceAt: 9.35,
  boomSilence: 11.86,
};

export const TIMING = {
  liftStart: 4.1,
  liftDone: 5.2,
  setDown: 6.45,
  poppyOut: 7.9,
  nod: [8.45, 8.9],
  shield: 11.75,
  babyPeek: 17.15,
  dropStart: 19.32,
  dropLand: 20.02,
};

// One crisp hook caption inside the Shorts safe zone (top > 180, bottom < 1540, side margins >= 150 px).
export const CAPTIONS = [
  { from: 0.1, to: 2.5, y: 245, lines: ["Don't help", 'the Creeper.'] },
];
export const CAPTION_BOX = { x: 150, width: 780, y: 410, size: 70, leading: 84 };

export const GOLEM_CREEPER_STORY = {
  id: 'short-golem-creeper',
  title: 'Why Iron Golems Never Help Creepers',
  englishTitle: 'Why Iron Golems Never Help Creepers',
  tagline: 'A Blockyland short',
  brand: 'Blockyland',
  english: true,
  chrome: false,
  duration: DURATION,
  fps: 30,
  posterTime: 10.8,
  noTitle: true,
  fadeIn: 0,
  fadeOut: 0,
  noEndCard: true,
  audioDir: null,
  lens: { fstop: 4.0 },
  lines: [],
  labels: [],
  moral: '',
};
