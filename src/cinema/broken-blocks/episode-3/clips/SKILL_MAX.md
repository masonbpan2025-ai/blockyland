# Episode 3 · Skill use, maximized with pictures, for every clip (NOTES B-06)

The user, 2026-12-15: "there was an update on the guidelines in the other claude session regarding how to maximze the
usage of skills. You are supposed to also use visuals and some more ways other than just text to maximize the usage of
skills. Be sure do to that for all the clips in episode 3".

The update is `film/guides/SKILL_CALLS.md` rule 0 ("the mark", 2026-12-15), 0b and 0c, with the tools in `film/README.md`
(`skill-share.mjs`, `parity-from-plan.mjs`) and the pocket kit (`src/cinema/cinePocket.js`, `cineRealmHost.js`). Episode 2
did it first: `outputs/broken-blocks/episode 2 - Honor the Emperor/build-critic/{skill-share,scene-max,clipNN/parity}`
are the models. `EP` = `outputs/broken-blocks/episode 3 - The First Hegemon`.

## For every clip (a new one in its first build, a built one in its next rebuild)

1. **The menu by eye.** Open the contact sheet of every test the clip's kinds touch (`film/references/skill-tests/menu/
   <TEST>.jpg`, with `film/guides/SCENE_MENU.md`'s groups), and look at it, not only at the names. Write
   `EP/build-critic/scene-max/OPPS-clipNN.md`: every test scene that fits a beat of the clip and is not used yet, with
   the beat, the scene id and its file:line. Default: use it, bending the story slightly (the essence kept; a dated note
   in STORY.md).
2. **The mark on every shot.** The plan's shot table in `ANNOTATED_STORY.md` has a `Mark` column, and every shot of
   `timeline.js` has a row: `copy of <TEST> <S-id>` (with its backticked CUT key for a move: `copy of HORSE_RIDING S8
   \`struck4\``), `lens of <TEST> <S-id>`, `crowd`, or `invented: <why>`. A shot no row names counts as nothing.
3. **Restage, never invent business (rule 0b).** A held or carried thing or an act the kits have no call for is
   restaged with what the figure wears or has on its cast page and the tests' moves (`putDown`, `pickUp`, `give`,
   `take`, put on, take off). One found = a sweep of every clip's INVENTIONS rows of its kind.
4. **Cutaways and flashes by the pocket kit (rule 0c).** A scene that needs a place or people the clip does not build
   is staged in a pocket (`cinePocket.js`: `placePocket`, `flashWindows`, `pocketFrame`, `pocketLens`; a ruler before
   his host by `cineRealmHost.js`); episode 2's `clips/flashes/v2/giants.js` is the worked example. "The clip does not
   build that place" or "those people are not in this clip" is never a reason to skip a scene.
5. **The parity sheets, looked at.** After the build, start (detached, Start-Process)
   `node film/scripts/parity-from-plan.mjs broken-blocks-ep3-clipNN.html "EP/theater_mode_clips/theaterN"
   src/cinema/broken-blocks/episode-3/clips/clipNN/ANNOTATED_STORY.md` (out: `EP/build-critic/clipNN/parity/`). Look at
   every sheet (the film's shot over the test scene at the same fractions) and write the "Falls short" line in
   `PARITY.md`: the lens, the timing, the pose, missing detail, or "as good". Fix what falls short in the same rebuild
   and write "Fixed: ..." after the line. A copy keeps its guide's limits (no Dutch tilt on a calm line).
6. **The share, counted.** `node film/scripts/skill-share.mjs src/cinema/broken-blocks/episode-3/clips
   "--out=EP/build-critic/skill-share/SHARE.md" "--opps=EP/build-critic/scene-max" "--json=EP/build-critic/skill-share/
   share.json"` (no page, seconds). Every OPPS row is made or answered with its reason ("dear" only for a new KIND of
   thing no place and no cast of the movie has).
7. **The report** to the coordinator names the clip's share before and after, the sheets that fell short and what was
   fixed.

## Who does which clips (2026-12-15, 17:00)

- Builder A: clips 9 and 10 (in the rebuild now running), then 22-25 as they are built.
- Builder B: clips 11 and 12, then 26-33 as they are built.
- Builder C: clips 13 and 14, then 15-21 as they are built.
- Builder D (the skill pass): clips 1-8, one at a time, one rebuild each; it does not change clips 9-33.

## The baseline (skill-share, 2026-12-15 16:55, before this pass)

100 of 216 shots copy a test scene (46%); 85 shots unmarked; 5 invented. Low: clip 3 (1/9), clip 6 (5/19), clip 9
(5/15), clip 10 (0/14, no shot table), clip 13 (7/19), clip 22 (not built yet, no table). `EP/build-critic/skill-share/SHARE.md`.

## Lens bugs parity catches (builder D, 2026-12-15)

A parity sheet shows these before a viewer does; look for them in your own sheets.

- **A flat blue plane with the keep's top at the edge, and nobody in frame**: the lens is under the ground. Two causes found.
  A lens placed with `gAt` where the clip levels a terrace (clip 4's rank stands on `LEVEL`; the clip's own `gT` knows it, `stage.groundAt` does not) sits under the levelled crest.
  A `Camera.turningWide` turning round a centre whose y was written with the wrong base (clip 6's `wheel`) puts the lens underground.
  Fix: place every lens with the clip's own ground function (`LP`, `gT`, and `gMx` for a clearance: `max(g + 4.6, gMx(x, z) + 3.5)`), and check a high lens's first frame on the sheet.
- **A black first frame**: the lens starts inside a wall (clip 7's `hurry2`, a lens 6.8 m from the horse on the wall side). Move it toward the subject, not away.
- **A close orbit that shows the attacker's back**: an orbit round the one blow (clip 7's `clang`, CAMERA S10) hides the blow behind the nearer man's head. Put the lens square to the line between the two (SWORD S6 `block`: a two-shot from the side at about 6 m) and turn it only 20-30 degrees.
- **A getting-on or getting-off from behind the horse**: the man is hidden by the horse's quarters. The tests (HORSE S13 `off`, S1 `on`) stand on the near side, 7 m out and 2.7 m ahead; the rider mounts and dismounts on the horse's left.
- **A lens that follows a rider closes on his horse**: a gap that shrinks with time (clip 6's `bors`) ends inside the blanket. Clamp the gap (`min(k, 4)`).
- **A horse with an empty saddle, or a man huge in the foreground**: look for the cause before moving the lens. Clip 8's `answer` and `cheerA` showed Haldor's horse with nobody on it for the last 10 s of the film, because the call that places the seated rider, `mountOf.haldor.put(k);`, stood after a `//` comment on the same line and never ran; and its `off` and `wave` lenses were hidden by the Yan scouts standing 2-3 m from the lens (their `VIS` letter is `y`). Read each parity frame for who is in it, not only for how it is framed; `d.haldor.visible` can be read after `pilot.poster(t)` with `clip08/probe.mjs`.

## How to make a flash (builder A, 2026-12-15: the episode 3 pocket adapter, `../pockets.js` and `../places.js`; worked examples clip 22 (five flashes) and clip 23 (one))

A flash restages its source scene's own calls in the place where that scene happened, in that place's own light and sky, shown only in its 9 frames (SKILL_CALLS rule 0c). Four steps:
1. **The place**: `../places.js` `FLASH_PLACES` names each place a flash of this episode stages (`gate`, `ridge`, `kestrel`, `houses`, `river`): its source clip and call, its SCENE_LIGHT key, light and look (sun, exposure). A place that is not there yet (a clip's own sets that cannot be raised in another clip's world) gets a row and a builder in `pockets.js` like `raiseStonehill(st)` (the hill, from clip 11's exports) and `raiseHouses(scene)` (clip 12's houses, copied: its sets.js raises them only in its own world). Raise it in your clip's world with clip 22's `makeSets` pattern (an `also(st)` into `clip02/sets.js` makeSets) or import `clip22/sets.js`, which already holds Yan, Kestrel and Stonehill.
2. **The calls**: copy the source clip's poses for that moment (`flashQ` of clip 23: clip 3's crest as clip 8 stages it: seats, banners, `heroLow`; `flashG` of clip 22: clip 2's third blow). Put the figures and props only on the flash's shot (`bodiesAt`), as the clip does for every shot. Never invent business (rule 0b): a call that cannot be copied is a stand-in marked OPEN in the shot table and in INVENTIONS (clip 22's `flashC`).
3. **The pocket**: `const FP = flashPockets({ stage, shots: SHOTS, byShot: { flashQ: 'ridge' } });` (windows are the shots' own edges: `FP.windowCheck(cuts)` says a pop-in; a flash is 9 frames: `flashParts` / the timeline's `9 / FPS`), `FP.hold('houses', ...things)` for a set or prop that is shown only in its window, then
   - the director: `FP.sync(t)` first each frame, and your own place's light only outside a window (`if (!FP.pk.pocketAt(t)) sets.light();`);
   - `director.mount({ light: FP.light((site, t) => sets.light(site, t), sets.forgetLight), ... })`: in a window the pocket's light (`K.applyLight` with the place's key, so the game's sky follows its sun), else the clip's, and `forgetLight` sets the clip's again at the cut back (your sets' light caches: give it a `forgetLight = () => { lit = false; }`);
   - the look: `look: FP.look('flashQ')` for the flash's shot (the place's sun and exposure), with your `subject` and `close`.
4. **The lens**: the source clip's own lens in the pocket's coordinates (`pocketLens` for a test scene's; for a clip's own, its function with the world mark of the place). Look at the 9 frames on the scout's contact sheet: a flash that is dark or flat is the wrong light key, not a darker exposure.
