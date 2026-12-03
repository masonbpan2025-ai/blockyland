// Skill test for film/guides/BLOCK_STUDIO_LOGO.md (reference: film/guides/blocky_studio_logo.gif).
// Plays the 4-second Blocky Studio Logo animation in Theater Mode using src/cinema/cineStudioLogo.js.
import * as T from 'three';
import { createStage, meshWorld } from '../claudeStage.js';
import { createDirector } from '../claudeDirector.js';
import { wavBase64 } from '../claudeSound.js';
import { buildStudioFloor, createBlockStudioLogo, studioLogoSoundtrack } from '../cineStudioLogo.js';

const DURATION = 4.0;
const story = {
  title: 'Blocky Studio',
  englishTitle: '',
  duration: DURATION,
  fps: 24,
  noTitle: true,
  noEndCard: true,
  fadeIn: 0.25,
  fadeOut: 0.28,
  lines: [],
  chapters: [
    { t: 0.0, title: 'Redstone Signal & Floating Blocks' },
    { t: 1.0, title: 'Furnace Ignition & Clapperboard' },
    { t: 1.3, title: 'Castle Assembly' },
    { t: 2.6, title: 'Blocky Studio Reveal' },
  ],
};

const stage = await createStage({ seed: 309, chunks: 2, cine: true });
buildStudioFloor(stage, { gy: 3, radius: 18 });
meshWorld(stage, { surfaces: { pbr: true } });

const logo = await createBlockStudioLogo(stage, { origin: [0, 3, 0], duration: DURATION });
logo.lightStage();

const shots = [
  {
    at: 0,
    name: 'studioLogo',
    scene: 'logo',
    cam: t => logo.cameraAt(t),
    lens: { focus: 12.0, aperture: 0.015 },
  },
];

const D = await createDirector({ story, stage, cast: [], audioDir: null });
await D.mount({
  shots,
  directors: { logo: t => logo.update(t) },
  reset: () => logo.update(0),
  light: () => logo.lightStage(),
  grade: () => 'none',
  soundtrack: () => studioLogoSoundtrack(DURATION),
  wavBase64,
});

// Hooks for film probes
window.pilot.debug = { stage, logo };
window.pilot.THREE = T;
