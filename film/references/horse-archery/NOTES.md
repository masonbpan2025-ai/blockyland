# Reference: *Mounts of Mayhem*, Official Trailer (Minecraft, 1:56, 1080p, 30 fps)

> **This file is in git; the frames it names are not.** Relative paths below (`frames30/`, `sheets/` and the like) are under `outputs/references/horse-archery/`. Moved here from there on 2026-12-03 (`film/README.md`, "Where files live").

Source: https://www.youtube.com/watch?v=79RwQe6EN_4, downloaded 2026-11-21 at the user's request, for the riding and
archery guides (`film/guides/HORSE_RIDING.md`, `film/guides/ARCHERY.md`). Contact sheets: `sheet-N-2fps.jpg`, 15 s each
(sheet N covers (N-1)·15 to N·15 s, 30 frames left to right, top to bottom). Full-rate strips of the key moments in
`detail/`. Cuts (ffmpeg scene > 0.3): `cuts.txt`.

## Where to look

| Time | What | Strip |
| --- | --- | --- |
| 5.5-7.0 | ground-level hooves of a skeleton horse walking past the lens, legs as dark pillars | `detail/bow-draw-5.5s-10fps.jpg` row 1 |
| 7.5-8.4 | husk skeleton raises bow, draws to the chin, holds (~0.35 s) | `detail/draw-release-7.8s-24fps.jpg` rows 1-2 |
| 8.4-8.5 | release: two frames of the arrow leaving the frame | same, row 3 |
| 8.5-10.4 | follow-cam on the arrow: the camera flies beside it, rock spires whip past blurred | same, rows 3-6 |
| 10.4-11.9 | arrow-POV: the camera behind the arrow, the target (a rider) small and growing | `detail/bow-draw...` rows 6-7 |
| 11.9-13.5 | the target, Alex on an armoured horse, galloping; arrows stick in the sand around her | `detail/gallop-a-11.9s-10fps.jpg` |
| 15.5-28 | close-ups of Alex riding: her head and shoulders bounce with the stride, background streams | sheet 2 |
| 31-34 | the charge: horses, camels, a skeleton horse, riders swinging weapons over the necks | `detail/charge-32.4s-24fps.jpg` |
| 36-42 | mounted archers: a pillager on a red horse shoulders a crossbow while galloping; bolts kick sand | `detail/mounted-archer-36s-10fps.jpg` |
| 77.4-78.3 | side-on gallop across the frame, the clearest leg cycle in the trailer | `detail/gallop-side-77.1s-fullfps.jpg` rows 4-6 |

## What it does with horses

- **Vanilla horse model, unchanged**: single-block legs with no knee, block head on a thick neck, saddle, armour. It
  reads as a horse because of how it moves, not because of joints.
- **Gallop cycle about 0.35-0.4 s** (2.5-3 strides a second; 77.5-78.3 s). Huge leg swing, about ±55-60° from vertical:
  an extended frame (fore legs reaching forward, hind legs pushed far back, body stretched) and a gathered frame (all
  four under the belly, hooves nearly touching). Within a pair the two legs are visibly out of step; the fore and hind
  pairs are about half a cycle apart. It never looks like four legs swinging in two locked pairs.
- **The body pitches** with the stride (nose up as the hind legs land, nose down as the fore legs land, roughly ±8°)
  and **rises** in the gathered phase. The head and neck reach forward and nod, opposite to the body pitch.
- **Ground speed matches the stride**: the side-on horse crosses half the frame in about one stride; no sliding.
- **Dust**: a puff of block particles on footfalls, more in the charge, staying behind as the horse leaves.
- **Riders**: lean forward over the neck in a gallop, knees bent, hands low and forward. The rider rises and sinks with
  the horse but less than it (the legs absorb the bounce); the head stays almost level and looks ahead. Weapons are held
  out to the side or over the neck, swung from the shoulder.
- **Mounted crossbow** (38.5-40): the rider's upper body turns to the target and stays steady while the horse bucks
  under it; the crossbow is shouldered, both hands on it.

## What it does with arrows

- **Draw** (7.8-8.35): bow arm straight toward the target, the bow upright with a slight cant; the string hand comes
  back to the chin in about half a second; the head tilts down along the arrow. **Hold** about a third of a second,
  still. **Release** (8.38): the arrow is gone in two frames.
- **The flight gets screen time only with a moving camera.** For a long canyon shot the trailer gives the arrow about
  3.4 s over two shots (a follow-cam beside it with the background whipping past, then a POV from behind it toward the
  target). The arrow itself is always fast against its background: motion blur, streaking spires. A slow arrow in a
  still wide shot never appears.
- **The target is established before the hit**: we see the rider galloping (11.9) right after the POV, then arrows
  thud into the sand around her and stay there.
- **Arrows point along their flight** and fly almost flat at short range; long volleys arc.
