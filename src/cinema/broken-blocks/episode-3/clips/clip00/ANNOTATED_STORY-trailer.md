# Clip 0 · the trailer, first half · plan and as-built (B-21, 2026-12-21)

The hooks before it: `ANNOTATED_STORY-hooks.md`. The study it follows: `film/references/trailer-alex-steve-82D9gUs6v2I.md`.

- **Footage, not a new staging.** Every shot after the logo is a run of frames taken from the finished Theater bundle of its clip by `capture.mjs`, so faces, light and moves are the clip's own. Nothing in a source clip is changed. A shot's own lens, where the table names one, is laid over the source's camera as the frame is drawn; no picture is enlarged afterwards.
- **One edit list for clips 0 and 1:** `trailer.js`. This table and `EDL.md` are written from it.
- **The page:** the studio's soundstage alone (`sets.js`); the footage and the cards are drawn by the director's overlay (`footage.js`), exact to the frame, every picture decoded before the page is ready.
- **The sound:** one mix for both clips (`score.js`); this page plays its first 35.4 s.
- **When a source clip is rebuilt:** `capture.mjs` (or `--clips=13-21`), a look at its shots, then `deliver.sh 0 export build` and `deliver.sh 1 export build`.

| Time (s) | Length | Act | Shot | Source | What we see | Size | Lens | Sound on the picture | It matches |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.00 | 120 f | logo | `logo` | logo | the Blocky Studio logo | - | - | - | - |
| 4.00 | 12 f | logo | `black0` | black | black | - | - | - | - |
| 4.40 | 75 f | quiet | `snow` | clip 2, 0.1 s | the keep at Yan in the snow before dawn, the raiders’ blocks drawn up before it | wide | zoom 1 to 1.06 | - | - |
| 6.90 | 75 f | quiet | `home` | clip 12, 39.4 s | the rebuilt village at Stonehill in gold light, smoke from its roofs | wide | the source’s own | - | - |
| 9.40 | 60 f | quiet | `beam` | clip 11, 37.55 s | the Duke himself under a beam too heavy for him; he looks round at Bors, who only stands there (the one smile) | medium | the source’s own | - | - |
| 11.40 | 75 f | quiet | `eyes` | clip 13, 13 s | Chu’s dragon in the river mist, its eyes lit | beast | a camera of the trailer’s own, at 0.6 speed | - | - |
| 13.90 | 30 f | card | `card1` | card | All the realms. / 天下诸侯 | - | - | - | - |
| 14.90 | 15 f | card | `black1` | black | black: a held breath | - | - | - | - |
| 15.40 | 30 f | drop | `chief` | clip 2, 10.45 s | the raider Chief throws his axe at the night sky and roars | medium | the source’s own | the Chief and his raiders roar (e3a-roar) | - |
| 16.40 | 15 f | drop | `gate` | clip 2, 12.75 s | Yan’s gate bursts inward | wide | zoom 1.5 to 1.35, tilt 1.5 | the gate bursts (e3a-burst); its boards break (e3j-bashwood), on frame 2 | - |
| 16.90 | 15 f | drop | `aaron` | clip 2, 44.7 s | Aaron’s face in the breach | face | zoom 1 to 1.14, roll 0 to -4 | - | - |
| 17.40 | 15 f | drop | `draw` | clip 2, 20.95 s | his bow comes up, drawn | face | the source’s own | the bow drawn (c15-creak) | - |
| 17.90 | 15 f | drop | `falls` | clip 2, 23.55 s | the raiders’ champion goes down, full of arrows | medium | the source’s own | the champion falls (e3m-bodyfall), on frame 4 | - |
| 18.40 | 30 f | drop | `dawn` | clip 3, 22.12 s | the answer, in daylight: Haldor on his golden horse before Qi’s line, his sword goes up and his men’s after it | medium | the source’s own | the horn of Qi over the snow (ls16-horn) | the sword goes up here and falls level two shots on |
| 19.40 | 15 f | drop | `haldor` | clip 3, 20.4 s | Haldor’s face | face | zoom 1 to 1.14, roll 0 to 4 | - | - |
| 19.90 | 15 f | drop | `level` | clip 4, 7.85 s | his sword falls level: charge | medium | the source’s own | the sword comes level (e3y-clang), on frame 6 | - |
| 20.40 | 15 f | drop | `charge` | clip 5, 7.6 s | the hammer: Qi’s riders at the gallop | wide | zoom 1.95 to 1.6, pan 2 to 0, tilt 1.2 | the hammer: Qi’s riders (e3y-gallop) | - |
| 20.90 | 30 f | drop | `clash` | clip 5, 10.6 s | the riders meet, a man leaves his saddle | close | the source’s own | the riders meet (e3p-ridecut); a man thrown from his horse (e3-fall), on frame 16 | - |
| 21.90 | 30 f | card | `card2` | card | One oath. / 一盟 | - | - | - | - |
| 22.90 | 15 f | run | `pour` | clip 9, 33.6 s | the Horde pours through Westmarch’s gate | wide | the source’s own | the Horde pours in (e3y-charge) | - |
| 23.40 | 15 f | run | `mother` | clip 9, 46.9 s | a mother’s face, her people behind her | face | zoom 1 to 1.12, roll 0 to 4 | cries (e3h-cry) | - |
| 23.90 | 15 f | run | `riders` | clip 10, 8.52 s | Qi’s rider in from the right, the sword up and down through the line | medium | the source’s own | a rider in from the right (e3k-gallop); the sword comes down (e3e-clash), on frame 12 | - |
| 24.40 | 15 f | run | `axe` | clip 10, 20.05 s | an axe falls on a raised board | medium | the source’s own | the axe on the raised board (e3j-axeboard), on frame 6 | - |
| 24.90 | 15 f | run | `order` | clip 10, 14.55 s | Bors shouting his order | face | the source’s own | Bors shouts (e3a-roar) | - |
| 25.40 | 30 f | run | `wings` | clip 15, 16.05 s | the dragon opens its wings over Chu’s line | beast | at 0.9 speed | the dragon opens its wings (e3r-wing); it roars (e3m-dragonroar) | - |
| 26.40 | 15 f | run | `vira` | clip 16, 19.6 s | Vira’s arm comes down: go | face | the source’s own | the staff (e3m-staffcharge) | - |
| 26.90 | 15 f | run | `breath` | clip 16, 18.3 s | the dragon’s breath falls on the coalition | beast | the source’s own | the dragon’s breath (e3m-blast) | Vira’s arm falls and the breath falls |
| 27.40 | 15 f | run | `loose` | clip 7, 8.55 s | Aaron looses at the lens, in the dark gate at Yan | medium | the source’s own | Aaron looses (e3q-loose), on frame 12 | - |
| 27.90 | 15 f | run | `lands` | clip 14, 3.62 s | the glowing arrows strike the boards at Reedford | medium | the source’s own | the arrows land (c15-arrows-land); on a board (e3p-swordboard), on frame 6 | the arrow loosed at Yan lands at Reedford |
| 28.40 | 15 f | run | `chuRun` | clip 15, 5.1 s | a Chu swordsman runs into the lens | face | the source’s own | Chu charges (e3-charge) | - |
| 28.90 | 15 f | run | `mallet` | clip 17, 14.35 s | Galen’s mallet falls on the great drum | close | the source’s own | Galen’s mallet on the drum (e3q-drumhit), on frame 8 | - |
| 29.40 | 15 f | run | `saddle` | clip 19, 2 s | a sword falls from the saddle | medium | the source’s own | the sword from the saddle (e3p-ridecut); steel (e3t-clang), on frame 4 | the falling mallet becomes the falling sword |
| 29.90 | 15 f | run | `staff` | clip 14, 6.57 s | Vira’s staff goes up and flares | face | the source’s own | light gathers on the staff (e3m-bolt), on frame 2 | - |
| 30.40 | 15 f | run | `strike` | clip 14, 8.1 s | the lightning comes down among the archers | wide | zoom 0.6 to 0.66 | the lightning strikes (e3m-blast), on frame 0 | the staff goes up, the lightning comes down |
| 30.90 | 15 f | run | `tossed` | clip 16, 9.3 s | the hoglin throws a man | medium | zoom 1.4, tilt 3.5 | a man goes over the hoglin’s tusks (e3f-bash); the hoglin (e3r-hoglin), on frame 1 | - |
| 31.40 | 30 f | run | `rears` | clip 17, 20.9 s | Haldor’s horse rears before the dragon | beast | zoom 1.05 to 1.15, pan 2.5, tilt 1.2 | the horse rears before the dragon (e3k-rear); the dragon (e3m-dragonroar) | - |
| 32.40 | 15 f | run | `fear` | clip 18, 7.95 s | Chu’s faces as they see the wall coming | face | zoom 1.2 to 1.35, pan -2, tilt 2 | Chu sees the wall coming (e3e-cryh) | - |
| 32.90 | 15 f | run | `crash` | clip 18, 8.75 s | Luvale’s wall of shields hits | medium | zoom 1.4, tilt 2.5 | the wall hits (c15-shield); steel (e3f-parry), on frame 6 | - |
| 33.40 | 15 f | run | `tusk` | clip 15, 15.05 s | Tusker running, his axe back | face | the source’s own | Tusker’s men (e3s-hogline) | - |
| 33.90 | 15 f | run | `smash` | clip 16, 12.3 s | his axe goes through a board | medium | the source’s own | the axe through the board (e3j-bashwood); splinters (e3j-axeboard), on frame 5 | the axe drawn back in one shot lands in the next |
| 34.40 | 15 f | run | `sword` | clip 18, 16.95 s | Haldor’s face behind the golden sword | face | the source’s own | the wedge behind Haldor (e3g-cheer) | - |
| 34.90 | 15 f | run | `slam` | clip 17, 18.97 s | the dragon comes down out of the sky: cut on it, into silence | beast | zoom 0.72, pan -9, tilt 4 to 3 | the dragon comes down (e3-ram-boom); the ground under it (e3-fall); its breath driven out (e3m-blast), on frame 10 | - |
