# The Hammer and Anvil, built from the annotated story · INVENTIONS

Everything in `src/cinema/skillTests/hammerAnvil*.js` that no skill or engine module has, each because the plan
(`ANNOTATED_STORY.md`, section 7) or the build needed it. Everything else is a call into a skill's kit, the battle engine
(`cineArmyBattle.js`) or the current film's own modules, copied and re-timed.

## The plan's six (its section 7)

| # | What | Why no skill has it | Where | How it is kept small |
| --- | --- | --- | --- | --- |
| 1 | **A volley drawn in three legs**, each a true arc: out of the bow (the archery kit, 50 m/s to a point of the sky 45 m along the bow's line), in the sky (the engine's lob), onto the boards (45 m/s, 45 degrees down, from 2.0 s before the hit) | the archery kit flies one arc; over 60 m a steep fall and a real speed need two | `hammerAnvilFilm.js`: `skyPoint`, `landingAt`, `drawArrows`, `SHAFTS` | one function of 3 lines for the landing leg; the engine's own arrow everywhere else; the stuck arrow is the engine's (or a mesh in the board or chest it hit) |
| 2 | **The five of a rank stood as its end, bent back along the lens's band** (an echelon) | BODY_ACTING's line-up has no army behind it to keep soft | `hammerAnvilShots.js`: `BANDS`, `lensAt`, `markOf`, `bandMarks`, `bandCam`; `hammerAnvilFilm.js`: `volleyPiece`, `ANVIL`, `REAR5`, `CHIEF_SET`, `GUARDS` | the plan's numbers as one table of data; the figures are posed by `cineActing` (`lineup`, `act`, `idle`, `collapse`, `runStyle`) and `cineSwordFight.aimBoard` |
| 3 | **The horses' pass on lanes of its own, at a cheated angle** | the engine's troops cross at about 70 degrees; HORSE S11's lens needs lanes side by side | `hammerAnvilClash.js` | the horse test's own `solveBlow`, `cutPoses`, `cutAt`, `unseat`, ported; five pool mounts on straight `ridePath`s |
| 4 | **A mounted blow staged as the horse's shoulder whatever the engine calls it** | the engine's shoves did not fall in the shot | `hammerAnvilShots.js` `strikeBlows` (`bowlAt`, `bowlDelay`); `hammerAnvilFilm.js` `BOWL` | `cineSwordFight.knockdown`; the rider's own track, read 0.47 s late |
| 5 | **Haldor's ride and his guards' routes** | they are not men of the engine | `hammerAnvilShots.js` `HALDOR_KEYS`; `hammerAnvilFilm.js` `HPATH`, `H_ARM`, `GUARDS` | `cineRide.ridePath` / `createMount`, `cineGait.route`, `cineActing.act` |
| 6 | **The rout seen from ahead of it** (`overTheMass` with a negative `back`) | CROWD S7 looks from behind, which here looks into the sun | `hammerAnvilShots.js` `CAMS.rout` | one call; `cineCrowdShots.overTheMass` took the negative `back` as it stands (its own doc allows it) |

## The builder's own (each where the plan was silent or could not be built as written)

| # | What | Why | Where |
| --- | --- | --- | --- |
| 7 | **S17 read 0.7 s ahead** (`CHARGE_LEAD`): in that one shot the riders (the five full mounts, the copies and the lens) are read 0.7 s ahead on their own tracks | the plan has the hammer "at 11.9 to 14.1 m/s" through S17; that was its leading file. The far end of the front rank is at 9 to 10 m/s on the shot's first frames, which is a canter for a horse of 1.42 (it gallops from about 11.7 m/s). The plan's "done when" asks that every horse gallops | `hammerAnvilShots.js` `CHARGE_LEAD`; `hammerAnvilFilm.js` `CHARGE5`, `directors.battle` |
| 8 | **A pose track** (`poseTrack`): key poses in time, blended by `cineActing.blendPose` | a rider's sword arm is an `extra` of `mount.ride`, which `cineActing.act` cannot drive (it poses a standing figure); Haldor's order needs five key poses in a row | `hammerAnvilFilm.js` `poseTrack`, `H_ARM` |
| 9 | **The copies' boards over their heads under a volley**: the copy's shield arm is raised (`armL`, `elbowL`) while a volley is over its block | the plan asks it of the copies (2.3); the engine's startle raises a board before the chest (`guard`) only | `hammerAnvilFilm.js` `drawCopies`, `UNDER_VOLLEY` |
| 10 | **The rider's line moved onto the man** (S41): the cutter rides his copy's track shifted so that his blade comes down on the man where S39 left him | the plan's band stands the man up to a metre from his copy's place, and the plan asks the man "within a step of his S39 mark" | `hammerAnvilFilm.js`, "saddleCut: the solve" |
| 11 | **Horse coats by name**: a table (`COAT_IX`) of which copy wears which coat, so the full mounts of the plan's 2.5 and their copies agree | the current film gives a copy the coat `k % 4` of its place; the plan names coats for QC, HA1-HA3, RC, RV | `hammerAnvilFilm.js` `COAT_IX`, `COAT_K` |
| 12 | **A set piece that fails names its shot and the film goes on** (`piece`) | forty set pieces are built at load; one error would otherwise stop the page | `hammerAnvilFilm.js` `piece`, `window.__pieceErrors` |
| 13 | **Two escorts as archers of the kit** (HA2 at the half draw, HA3 pointing with his bow arm): `archer.apply` and `archer.carry` called directly | the current film's escorts were sword riders of the pool; the plan gives them bows and parts to act | `hammerAnvilChase.js` `escortAt` |

## Tools made for the build (not part of the film)

`outputs/skill-tests/army-rush-battle/annotated/build/tools/`: `assemble.mjs` (what of the film file came from the fork and
what was written new), `rename-ids.mjs`, `undef.mjs` (a crude undeclared-identifier scan: there is no parser in
`node_modules`), `tune-wheel.mjs` (the plan's "tune `PT.wheel`"), `scan-f2c.mjs` (the sweep lens's turn), `probe-b.mjs`,
`probe-c.mjs`, `probe-s08.mjs` (where the first volley is from S08's lens), `ed5.mjs` and `ed6.mjs` (what the first and second
looks at the frames changed, each with its reason), `hold.sh`, `hold-final.sh`, `inner.sh`, `launch.ps1`, `multi.mjs`
(round 15's, with the build's own report added), `make-pairs.mjs` (the parity pairs), `focus-table.mjs`.
