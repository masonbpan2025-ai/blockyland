# War animation: the craft of a blocky war film

How to make a Blockyland history or war film move, cut and hit like a good blocky war animation. Written for *The
Warring States* series (the first episode: `src/cinema/warFilm.js`), from a frame-by-frame study of a well-made fan
war animation (`outputs/references/villager-pillager/`, analysed by Gemini through Antigravity: `analysis-c*.md`).
**Take the craft, never the content**: no story, character, design, shot or music of the reference is copied; our
films tell their own stories (here, Chinese history) with their own cast and sets.

The rules below are what made the reference feel smooth, epic and funny, written as things to do.

## 1. Cutting

- **Cut often.** The reference averages **2.7 s a shot**: 1-1.8 s in action and work, 3-4.5 s for a wide view to
  take in or an emotional reaction. A shot on one face rarely runs past 3 s: cut to the listener, a closer angle, a
  wider one. `warFilm.js` does this automatically for any held shot on one actor longer than 5.5 s (coverage).
- **Alternate wide chaos and small duels**: about 3 s of a whole battle, then 2-3 s of two fighters, then back. Never
  stay wide for more than one beat; never stay on one duel so long that the battle is forgotten.
- **Hold the establishing shots** (an aerial of the city, a mountain, an army) 3-4.5 s, locked or slowly moving, so the
  eye can read them; return to the same aerial angle when a place changes (the city before and after).
- **Cut on action**: mid-stride, mid-swing, at the top of a jump; on the downbeat of the music in a montage.
- **Dissolve** between places and across time (a night passes); hard cut inside a scene.
- **Plant a gag in the background of a serious shot**, then cut to it close for the punchline, then straight back.

## 2. Camera

- **Never completely still.** Even a two-second close-up creeps in, drifts or turns a little, so the background moves
  against the foreground (`shaken` in `warFilm.js` adds a slow creep to every shot; the director adds a breath of
  handheld drift).
- **Low angles for power** (a king, an army, a wall, a giant); **high or bird's-eye angles** for the small, the busy and
  the defeated; **ground level** for marching feet and charging hooves.
- **Shallow focus on faces** (`story.lens.fstop` 2-3): long-lens close-ups (fov 22-30) with the background soft; deep
  focus for the wide shots.
- **Over the shoulder**: frame a close-up past the listener's blurred shoulder or head on one third of the frame.
- **Track alongside a charge or a ride** at its speed (`follow` / `track`), low by the wheels and hooves.
- **One long compound move** (a crane up from the faces to the whole scene) to calm the pace after a run of cuts.

## 3. Faces and bodies

- **The brows act.** On a blocky face the brows (tilt, height) and the eyes (open, gaze, crescents for laughing) carry
  the acting; keep them readable: no hat, crown bead or prop in front of the eyes in a close-up (`blockFace` in
  `warCast.js`).
- **Every gesture has a counter-move and a settle**: a chin lifts before a nod, the body dips before it stands, a hammer
  rises before it falls, and everything eases out at the end.
- **Nobody is a statue**: idle breathing, weight shifts, head turns (`story.gestures`), and the rules of
  `CHARACTER_MOVEMENT.md` for every walk and run.
- **Crowds and armies are offset**: no two soldiers step, draw a bow or turn on the same frame; give each a few frames
  of delay and a little head and body noise. Fill the edges of medium shots with ranks to make an army feel huge,
  rather than relying on tiny figures in a wide shot (the instanced crowd in `warFilm.js` is for the far ranks only).

## 4. Fighting

- **Slow wind-up, fast snap, slow aftermath**: the wind-up reads at about two-thirds speed (8-14 frames), the strike
  takes 3-4 frames, then a **two-frame hit-stop** (`hitstop` in `warFilm.js`), then the follow-through and the
  flying debris slower again.
- **Knockback is ballistic**: a body hit hard leaves the ground on an arc (g = 9.8), tumbles, bounces once and skids
  to a stop lying where it lands; it does not play a fall in place.
- **Blocks and parries** spark; heavy blows splinter shields and gates; arrows that hit armour glance off.
- **Volleys ripple**: archers loose in a staggered wave over a third of a second; arrows fly on real arcs, about 45° up,
  and stick where they land (half in the turf).
- **A beat of stillness before a catastrophe**: a second of faces (wide eyes, a look exchanged) before the charge
  hits makes the hit land twice as hard.
- Follow `FIGHT_SCENES.md` for the choreography and its checks.

## 5. Physics and effects

- **Debris falls and stays**: splinters, stones, mud and sparks fly from the point of impact, bounce and come to rest
  (`createBake().debris` from `cineBake.js`), and they are still there in the next shot.
- **Weight**: a heavy step or hit fires three cues on the same frame: a camera shake, a dust or dirt burst, and a
  delayed bounce of whatever rides on it (a rider, a saddle, armour).
- **Fire, smoke and embers** in the war scenes; **dust** under feet, hooves and wheels; **water splashes**.
- **Depth**: a cool fill and warm firelight, or coloured rim light, and a layer of smoke or haze between the near
  fighters and the far ranks, so silhouettes never merge.

## 6. Comedy in a war film

- The joke's timing is setup, pause, reaction, cut: let the face react for a beat (the reference holds about a second)
  and cut before it overstays.
- Comic characters stay consistent (the jolly lord who is always flustered; the keeper eager to light his fire), and
  the jokes come from the story (the lords tricked by the beacons) rather than from outside it.
- Undercut a heroic build-up with a small deflation (the arrows plink off), then let the real threat come back.

## 7. Look and sound

- Warm sunlight with soft shadows, bloom and light shafts by day; fire against deep blue at night; dawn pink for
  arrivals; ash grey for the aftermath.
- Music swells under the establishing shots and drops out for a joke or a shock; drums drive marches and battles; a
  gong marks the big turns. Every impact has its sound on the same frame as its flash.
- **The sound of a real battle, never of a video game.** Steel on steel (a bright strike, inharmonic ringing, a scrape),
  shields struck, cries, an army's roar, and under the duels on screen the battle all around (`melee()` in
  `epicSound.js`). Drums are struck skins (`membrane()`: a mallet pulse ringing the skin's modes), not synthesiser
  kicks. A pure tone swept far in pitch in a moment (a sine falling 120 -> 48 Hz) is the "boo" of a game: it was
  the war drum, the field drum, the timpani and the hoofbeats of *The Age of Broken Blocks* until the user heard it.
  `node film/scripts/check-film-sound.mjs <page>` lists every such tone and must say `clean`.
- **Water is water.** Turn the water blocks' material into moving water (`cineWater.js` `animateWater`: waves,
  rings from what went in, foam) and make splashes with `createSplashes` (drops that fall back and are gone, a crown
  of spray, a ring). Never splash with `cineBake.js` debris: the chips bounce on the pool's floor and lie there like
  broken glass.
- Render at 30 fps (`story.fps`) with the cinematic renderer's motion blur (16 samples in a 180° shutter): smooth like
  the reference.

## 8. Checks before a render

The usual five, from `film/`: `check-film-motion.mjs`, `check-film-solids.mjs`, `check-film-story.mjs --still`,
`check-film-shots.mjs`, `check-film-bodies.mjs`, all `clean`, and `check-film-sound.mjs` (no game-like tones). Then stills of every shot (`eval-film.mjs` with a script that renders each shot's
middle frame, tiled with ffmpeg `xstack`) looked at one by one, against this guide.
