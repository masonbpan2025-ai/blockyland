# Scene consistency: the picture shows the place the story is in

What the camera sees in a scene belongs to that scene: its season, its land, its time of day, and nothing from another
place. Learned on *The Age of Broken Blocks* episode 2, where a winter siege of Yan showed a pond in front of the city
and walls of green leaves, and a camera looked into a tower wall. Read this before building a set or placing a shot;
`STORY_CONSISTENCY.md` is the same rule for what the words say, `CAMERA_SHOTS.md` for the lens.

The user: "why do we need this pool in front of the city?", "never allow such big leaves blocks to show up to block the
view. Also it's a winter scene. Having such large blocks of green leaves doesn't make sense. Previously you showed a
water pond in the scene which also makes no sense", "why would you ever let the camera focusing on the wall like this".

## 1. One world, many places

A film's sets share one voxel world, and every earlier episode's sets are still in it. A place another scene needs (a
harbour, a town, a canyon) can stand a few metres behind the battle you are filming.

- **Before placing a battle, look at the ground round it from above**, 100 m up (a top-down render), at the times the
  battle runs, and read the earlier sets' code for the area (`SITES` in `brokenSets.js`). Episode 2's Yan field ended
  26 m in front of the wall, where Qi's harbour and quay began; the Chu bowmen of Reedford first stood in episode 1's
  harbour water, inside its watchtower.
- **Give a scene its own ground when the shared world will not do**: edit the chunks round it (a snow plain, the enemy's
  camp, hills of pine), mesh them into their own group with `meshed.remesh`, put every block back, and show one set or
  the other per scene (`yanWinter` in `brokenSetsEp2.js`, as episode 1's `citadelRuins`). Water is meshed separately:
  hide its meshes over the edited chunks too. The ground plane past the world's edge takes the scene's colour.
- **Expose what the scene shows** for the checks: `window.__scenery = { voxelAt(x, y, z, scene), nameOf(id), rules }`.

## 2. The season and the land

Every scene declares its season in `__scenery.rules` (`{ yan: { season: 'winter' } }`), and nothing on screen
contradicts it.

- **Winter**: snow on the ground and on the trees; no green grass, no broadleaf leaves, no flowers or tall grass, no
  open water (a moat is ice), no sand or sandstone from a southern set. Evergreens carry snow. Breath, snowfall and a
  cold light (`look: 'snow'`).
- **Every scene**: no stray set pieces of another place (a harbour's quay, a palace's banners); the land matches the
  story (Yan is a northern city on a plain below mountains, Reedford a river border).
- **Make the whole view consistent, not only the field**: the ground in front of the city, the land behind it, the far
  hills, the land west of the march. Episode 2's first winter set covered only the plain north of the field; the west
  of the field kept green grass, an oak farm and an old town, all seen behind later shots.

## 3. Nothing blocks the view

- **No camera inside a block**, and no frame filled by a wall closer than 3 m: a camera placed before towers were built
  ends inside one, and the depth checks see through a block from inside.
- **No foliage across the picture**: leaves closer than 10 m covering more than 15% of the frame read as a green wall.
  Move the camera or clear the trees from the scene's own version of the ground.
- **Nothing floats**: what rests on something (a snow layer, a carpet) goes with it. Clearing trees out of a scene's
  ground left the snow that lay on their leaves hanging in the air at head height ("why is there this float snow").
  Sweep from the ground up after any removal: a snow layer or carpet with air beneath it goes too.
- After **any set change**, rerun the checks over the scene: new towers, houses and trees land in front of cameras.
- **Rerun the check over the whole film after any camera or set change**, not only the scene being worked on: episode
  2's "Along the wall" was left inside the keep's wall after the city was built, and the check, not run over it again,
  never said so.

## 4. The check

`node film/scripts/check-film-scenery.mjs <page> [--from= --to=] [--scene=name]` casts rays through the scene's own
blocks from every shot's lens (3 samples a shot, a 32 x 18 grid) and reports:

| kind | what |
| --- | --- |
| inside | the lens inside a solid block |
| wall | more than 45% of the picture a block face closer than 3 m (the ground under the lens not counted) |
| floating | snow or a carpet with air beneath it in more than 0.2% of the picture within 40 m |
| foliage | leaves covering more than 15% of the picture closer than 10 m |
| season | blocks the scene's season forbids covering more than 0.6% of the picture, with an example position |

It must say `clean` before a render, with `check-film-crowdcam.mjs`, `check-film-shots.mjs` and the other film checks.
When the user finds a place that does not belong, add its blocks to the season's rule or the scene's `forbid`, and a line
to "Mistakes made once" below.

## 5. Mistakes made once

- Episode 2, Yan (2026-11-24): Qi's harbour 26 m in front of Yan's wall seen from the wall as "a pool"; fixed with the
  scene's own winter ground. Then green oaks of an old farm and an old town in the west of the field; fixed by clearing
  broadleaf trees and the west band in the winter version. A camera inside a tower of the new city wall ("They run, and
  the horse goes after them").
- Episode 2, Yan: snow left floating where the broadleaf trees were cleared ("Back to the line"); the camera of "Along the
  wall" inside the keep's front wall, flagged by the check but never run over it.
- Episode 2, Reedford: the Chu bowmen placed in episode 1's harbour water inside its watchtower.
