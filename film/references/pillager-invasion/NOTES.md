# Reference: *The Ultimate Pillager Invasion* trailer (68.6 s, 1920x1080, 30 fps)

> **This file is in git; the frames it names are not.** Relative paths below (`frames30/`, `sheets/` and the like) are under `outputs/references/pillager-invasion/`. Moved here from there on 2026-12-03 (`film/README.md`, "Where files live").

A trailer of a blocky war animation. It is the standard for **craft** (light, surfaces, faces, bodies, camera, the
pace and weight of a fight, magic), never for content: do not copy its characters, costumes, sets or story.

Studied 2026-11-25. The picture ends at 57.5 s (title cards after).

## Files here

| What | Where | Use |
| --- | --- | --- |
| every frame, 30 fps, one sheet per second (6x5 tiles, time burnt in) | `frames30/sec_NN.jpg` = second NN-1 to NN | **fast moves: always read these**, 2 fps loses them |
| one clip per shot, 960x540 | `shots/shotNN_<start>s.mp4` | play, or cut frames from |
| the cut list | `cuts.txt` | shot lengths |
| overview at 2 fps | `sheets-2fps/sheet_NN.jpg` | finding a moment |

Full-size frames of any moment (do this for anything you compare closely: light, surfaces, a face):

```bash
ffmpeg -ss 38.2 -i "outputs/references/pillager-invasion/THE ULTIMATE PILLAGER INVASION - Trailer [pqWBqUtrXSI].mp4" -t 0.5 -q:v 2 out_%02d.jpg   # every frame of 0.5 s
```

## The edit

35 shots in 56.8 s. **Median shot 1.2 s**; action shots 0.3-1.2 s; the held shots are the three "look at us" moments
(the two-shot 3.8 s, the hilltop 3.6 s, the line-up 2.8 s + the crowd 3.8 s) and the aerial of the armies (6.1 s).
A run of four 0.3 s shots at 54.0-55.2 (a flash montage). Whip-pans and motion-blur smears carry several cuts
(8.1, 38.4, 44.0, 48.4).

## Shot list

| # | Time | What happens | Standard for |
| --- | --- | --- | --- |
| 1 | 0.67-4.5 | Two-shot close-up, low angle. She is on the ground, groggy, mouth open, brows low. He kneels beside her with a visor down; at 1.50-1.70 (6 frames) the visor lifts; 1.8-2.0 his mouth opens, brows rise; 2.0-4.5 both look up past the lens, eyes widen, a slow push-in | faces, light (magenta fill, warm fire rim behind), depth of field, surfaces |
| 2 | 4.5-8.1 | Extreme wide from below a pink hill; one tiny figure walks onto the crest and plants a banner | scale, silhouette against sky, atmospheric colour |
| 3 | 8.1-10.1 | Whip-pan in; a banner-bearer close, then the camera drops to a column: a beast hauling a wagon, soldiers running past the lens with motion blur | whip-pan, foreground wipes, run cycles, golden rim |
| 4 | 10.1-11.0 | Low Dutch angle: a mage sweeps a staff, a blue-white wind slash leaves it | magic cast: wind-up, release, trail |
| 5 | 11.0-12.0 | Wide: the slash travels across a cliff face | effect at scale, travel |
| 6 | 12.0-13.0 | An army pours down a snow slope, mounts and foot, camera pulling back | charge down a slope, layered depth |
| 7 | 13.0-15.8 | Hero line-up, ground-level, slow lateral dolly; each figure a different idle (weight shift, weapon tap), a wolf walks in | line-up, idles, dolly, rim light |
| 8 | 15.8-19.6 | High front view of a dense crowd, slow push-in; every head slightly different, small movements | crowd alive, readable faces in a mass |
| 9 | 19.6-22.4 | Backlit rank silhouetted against teal and gold fire, a dragon's wings open behind, embers rise | backlight, silhouettes, particles, bloom |
| 10 | 22.4-24.7 | Night: a rank with lances and red eye-lights, long shadows, a pink banner glow behind, slow push | night lighting that reads, emissive accents |
| 11 | 24.7-25.5 | Close-up, Dutch tilt: a hero's brow drops into a determined scowl, a half-smile; shield arm comes up | expression change in 0.8 s, shallow focus |
| 12 | 25.5-30.9 | (25.5-28.9) tracking side shot of a charging line, camera travelling with them, everyone at a different run phase, animals alongside, bees overhead; ground speed and legs agree. (29.0-30.9) straight-down aerial: two masses, one red-tinted, meet on a field | charge, tracking, aerial geography |
| 13 | 30.9-32.1 | Ground level inside the charge: front rank fills the frame, beast centre, flyers above | collision imminent, depth layers |
| 14 | 32.1-33.2 | The other side charging, shields forward, low angle | counter-charge |
| 15 | 33.2-34.3 | Archers on a wagon, purple glowing crossbows, dusk pink | archers, emissive weapons |
| 16 | 34.3-35.6 | Low hero shot: a captain raises a red jagged sword, sky behind, soldiers small below | low angle, weapon raise, command |
| 17 | 35.6-36.7 | A heavy with glowing gauntlets runs at the lens, Dutch tilt, flowers in foreground, mountains in haze | run toward camera, atmosphere, glow |
| 18 | 36.7-38.5 | Side-on: he sprints, leaps (38.0-38.2 arms up, 6 frames), slams down on a gunner (38.27-38.43, 5 frames) with a white shock ring and radial blur | leap strike: anticipation, strike, impact ring |
| 19 | 38.5-40.5 | **One continuous shot.** A fighter leaps over a shield-man (38.5-38.6), lands and skids (38.7-39.0), turns away then back (39.0-39.4), raises a long glowing glaive over her head in both hands (39.47-39.75, 9 frames, held high for 4), and brings it down (39.77-39.87, **3 frames**, a purple smear the full arc) onto the shield; camera orbits her, whips on the swing | melee: timing, smear, camera on the blow |
| 20 | 40.5-41.2 | Low close-up: a mage flings a book open, god rays behind | prop acting, rays |
| 21 | 41.2-43.2 | (41.2-41.5) three stand; (41.5-42.0) magenta beams link them, bodies tinted; (42.0-43.2) close-up: an ice block forms on a fist, the head turns | magic link, tint, forming effect |
| 22 | 43.2-44.0 | Wide low: he punches (43.17-43.33), ice shards streak past; close: the arm extended, shards as long blurred streaks crossing the frame | projectiles at speed, streak length |
| 23 | 44.0-46.0 | **Hero landing.** Falls in from the sky (44.03-44.2, camera tilting with him), hits the ground crouched (44.27), dust, slides low for 10 frames, rises turning (44.6-44.8), whips a chain weapon round (44.83-44.93) and holds a pose | landing: fall, squash, hold, recover, pose |
| 24 | 46.0-47.2 | Dusk fog: a hooded figure walks in with a scythe, crowd behind; the scythe lights magenta | fog depth, emissive reveal |
| 25-26 | 47.2-48.4 | Dark red void: two fly at each other, glowing weapons, floor reflections | duel in silhouette, colour script |
| 27 | 48.4-49.8 | Whip-pan to a rider on a beast with escort, low angle, pink cliff, birch | whip-pan, group staging |
| 28 | 49.8-51.7 | A fighter runs along a wall as a flame jet and a tornado of fire chase him | fire, scale, running under threat |
| 29 | 51.7-52.8 | Two run from a small dragon; it lands and skids | creature landing |
| 30 | 52.8-54.0 | A cyan beam fills the frame toward a small target on snow | beam, light on the ground |
| 31-34 | 54.0-55.2 | Four 0.3 s flashes: a flyer, a witch throwing, a bow close-up, a hooded archer | flash montage |
| 35 | 55.2-57.5 | A hooded archer fires a glowing bolt from a roof, pink particles | shot and recoil |

## What it does that our films do not (2026-11-25, against Broken Blocks episodes 1-2)

**Light and colour.** Every shot has a colour idea: a warm key (low sun, fire) against a cool or magenta fill, and a
bright **rim light** separating every figure from the background. Skies are graded gradients (pink, violet, teal,
gold), never flat blue or black. Distant terrain fades into coloured haze. Shadows are soft and never black: you can
always read a face. Night (shot 10) is blue with warm and pink practicals, not dark. Ours: flat or single-source light,
black interiors, faces in shadow, grey-brown palettes, a near wall or a hat filling the frame.

**Depth.** Shallow depth of field on every close and medium shot (background a soft blur, foreground objects out of
focus too), three layers in almost every frame (foreground flowers or a shoulder, the subject, a hazy far ground).
Ours: mostly everything sharp, or a blur with no subject.

**Surfaces ("smooth skin").** Skins are clean flat pixel colours with gentle shading between neighbours, no per-pixel
noise. Lit surfaces show a smooth gradient from light to shadow across a face. Armour, helmets, crowns, cuffs and belts
are **real 3D pieces with thickness** standing off the body, edges catching the rim light. Emissive trims (eyes, gems,
weapon edges) glow and bloom. Ours: noisy block textures on heads and bodies, flat-lit faces, layers that read as
paint, little glow.

**Faces.** Eyes with whites, coloured irises and pupils that move; eyelids; brows as separate pieces that tilt and
drop; mouths that open, close and change shape. Expressions *change inside a shot* (shot 1, shot 11) and lead with the
eyes. Ours: faces that hold one expression, small features that vanish at film distance.

**Bodies.** Nobody stands straight: bent knees, wide stances, a tilted torso, a head off the body's axis, asymmetric
arms. Every action has anticipation (9 frames up), a strike of 3-5 frames, and a held pose after (shots 18, 19, 23).
Landings squash low and hold. Runs lean 20-30 degrees with long strides and each runner at a different phase. In a
line-up each figure has its own idle. Ours: upright bodies, symmetric arms, even timing, crowds in step.

**Camera.** Low angles looking up at heroes, Dutch tilts of 10-25 degrees on action, the camera travelling with the
action, whip-pans into cuts, orbits around a blow, a slow push-in on every held shot. Never a locked-off camera.
Motion blur on everything fast. Ours: eye-level or high, level horizons, often static.

**Battle.** Readable chaos: a few heroes in mid-ground sharp, crowd behind in haze, something crossing the foreground.
Blows land with a ring, a flash, radial blur and a camera kick. Weapons leave coloured smears along the whole arc.

**Magic.** Each effect has a wind-up on the body, a release frame, a travelling body with a trail, light cast on the
caster and the ground, and an impact. Projectiles at speed are long streaks, not dots.
