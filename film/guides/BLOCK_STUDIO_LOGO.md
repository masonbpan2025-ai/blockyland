# BLOCK_STUDIO_LOGO

Reference: `film/guides/blocky_studio_logo.gif`
Module: `src/cinema/cineStudioLogo.js`
Test: `skilltest-block-studio-logo.html` (`film/guides/tests/BLOCK_STUDIO_LOGO/skilltest-block-studio-logo-theater`)

## Known limits

- Volumetric spotlight beams use additive Fresnel-faded cones tuned for Theater Mode (`--quality=cinema` with bloom); under `fast` quality they render softer without bloom.
- Audio is synthesized in-browser (`studioLogoSoundtrack`, `--sound=mix`) rather than pre-recorded.

## Animation beats (4.0 s)

1. **0.0–1.0 s — Signal & floating blocks:** Dark deepslate-tile soundstage with overhead lighting trusses and warm volumetric spotlights. A villager cameraman cranks a twin-reel dolly camera on left foreground tracks while ~22 floating Minecraft blocks hover under the center beams and a glowing redstone dust loop propagates across the floor toward the right.
2. **0.85–1.35 s — Ignition & clap:** Redstone reaches the right-foreground stone-brick furnace + anvil rig; the hearth flares, sparks and blocky white smoke rise from the chimney, and the attached studio clapperboard (golden play-triangle slate) snaps shut.
3. **1.22–2.65 s — Castle assembly:** The floating blocks swirl and merge into a golden-spired stone-brick castle rising in five tiers (outer crenellated walls & glowing arched gatehouse -> watchtowers -> inner keep -> central tower & golden stepped spires -> waving pennant, gate lanterns, and wall-base bushes).
4. **1.85–4.0 s — Title reveal & hold:** Dark cracked-stone **BLOCKY** (top-left) and **STUDIO** (top-right) 3D words appear in place around halfway with selective glowing molten lava cracks and rising lava sparkles, while the camera holds on the illuminated castle.

## Usage

```js
import { buildStudioFloor, createBlockStudioLogo, studioLogoSoundtrack } from '../cineStudioLogo.js';

buildStudioFloor(stage, { gy: 3, radius: 18 });
meshWorld(stage, { surfaces: { pbr: true } });
const logo = await createBlockStudioLogo(stage, { origin: [0, 3, 0], duration: 4.0 });
logo.lightStage();
// Per frame: logo.update(t), camera: logo.cameraAt(t)
```
