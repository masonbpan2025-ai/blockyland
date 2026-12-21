# cinematic-look, round 04: the user's note (2026-11-26, about 22:55 EST)

> **The user's notes filed with round-04 of the cinematic-look test**, moved here from `outputs/skill-tests/cinematic-look/round-04/user/NOTE.md` on 2026-12-03. What it attaches stays in that folder, not in git (2 files: screenshots and the like); a bare file name below is there. A path such as `round-NN/DELIVERY.md` is under `outputs/skill-tests/cinematic-look/`.

The user watched `film/guides/tests/CINEMATIC_LOOK/skilltest-cinematic-look-theater` in Chrome, Theater Mode's
"Cinema (Bloom+DOF)" preset, paused at 0:05 ("goldenHour: close-up", the counter reading 21 fps), and wrote, with two
screenshots:

> "the CINEMATIC_LOOK zoomed in view is not right. If you look at this screenshot [Image #6], background is like look
> through a semi transparent glass, not smooth at all. People's look is quite rough and has a lot of small triangular
> spike patterns. If you look at the zoomed in view of the outputs\references\pillager-invasion, the background is
> blurred but quite smooth, and the people's face is also very clear and smooth with no spiky patterns[Image #7]"

- `user_theater_0m05_goldenHour_closeup.png`: the user's screenshot of our bundle. The user drew two blue lines: one
  ends on the out-of-focus background at the upper left (purple and pink blotches with a fine pattern over them), the
  other on the face under the helmet's brim, where the shadow's edge on the forehead and nose is a row of small
  triangles.
- `user_reference_pillager_invasion_0m02.png`: the reference trailer at 0:02 (`outputs/references/pillager-invasion`,
  sheet `frames30/sec_03.jpg`): two faces close, the background a smooth soft blur, the faces flat clean pixels with
  smooth shading and no pattern on them.

No critic reads the answer to this note: the user reviews it.

## The user's second note (2026-11-26, about 23:05 EST)

> "apply your FACIAL_ACTING skill to the CINEMATIC_LOOK test theater mode so that I can see how the new cinematic look
> would work on the real face"

Passed to the round's builder at once: the figures of the look test's close and medium shots get the facial-acting
skill's faces (`installActingFace`, `faceSkin`; the faces of `src/cinema/skillTests/facialActingCast.js` where they
fit), acting in each close shot, one face per look, with a section "Faces under the looks" in the delivery.

## The user's third note (2026-11-26, about 23:50 EST)

After asking whether `neutral` can be used for a night scene (the lead's answer: it is a day look; `blueNight` is the
night look, built with a warm light behind the figures):

> "blueNight assumed lighting coming from the back, but if the story is just night without lighting coming from the
> back, it creates a glow around people's outline which looks weird because there is no light source around. Shouldn't
> there be a default mode that has the cinematic effect such as blurred background when zoomed in, etc, and works for
> all kinds of settings? I feel the cinematic look we have now are for special setups, but there should be a default
> setup which works for any setup if the setup doesn't fit into any of the cinematic look mode"

Passed to the round's builder as part 2: a default look that takes its light from the scene (a time of day and the
scene's declared sources), adds only what any well-shot film has (focus by shot size, a face exposed to be read, a
soft fill, soft shadows, haze, bloom on what gives light), and never an unmotivated light: no rim on an outline
unless a declared source is behind the subject. Six settings on one face in the test, the user's case (a plain night
under `blueNight`) as a before and after, and a check kind for a rim with no source behind it.

## The user's fourth note (2026-11-26, about 23:58 EST)

> "add to the guideline that the default is natural, unless the story suggested a setup that matches some mode in
> cinematic mode very well"

The name is `natural`. The lead wrote the rule into `AGENTS.md` ("Light and colour in films"); the builder writes it
into `film/guides/CINEMATIC_LOOK.md` and the skill file.
