# Clip 15, round 08: VII.6-VII.11, the siege begins (as built)

- **The story:** `STORY.md`, the beats word for word with the B-43 and B-44 notes.
- **The build:** `outputs/broken-blocks/episode 1 - Ashes of the Oath/build-critic/clip15/round-08/BUILD.md` (round 04's holds the skills' inventory, each moment with the file and lines copied).
- **Length:** 48.63 s, 1459 frames at 30 fps (round 09: the cry in Young Aurelian's own voice, `k-help-2`, 4.30 s: `emperor` and `signal` 0.3 s longer each, +0.6 s. Round 08: the killing cut's slow motion and the guard's face, +0.5 s; the cry's 3.74 s on its own two shots, +1.6 s; Pell's face through his whole line, +0.4 s).
- **Light:** night, cinematic-look's `natural` over the siege's own light (`common.js` `SIEGE_NIGHT`, `siegeNight`), its sources declared: the moon, the burning roofs that carry a real light, the signal brazier and the gate's torches, the Great Beacon. L3 `backlitFire` on `roofs` and `skyFire`. Each close shot's face is exposed for itself (`expose`).
- **The lenses:** every close and medium shot is `frameFor` on what it shows (`framedShot`), with `pushIn` (0.08 a second on a face, 0.05 on a group) and its few sharp, focused on their eyes (`fewSharp`, `twoSharp`). The placed lenses kept are the wides: `bells` (`turningWide`), `horde`, `rain`, `roofs`, `skyFire`, `summit`, with the big view's deep lens; `walls`, `blink` and `shot2` keep their place with their few sharp.
- **Places** (CONTEXT 3.4-3.7):
  - the south wall's walk at y 14;
  - the plain at y 4;
  - the moat at z 80-82;
  - the gatehouse walk, x 25-33;
  - the summit at y 45.

## The shots

Times are film seconds. "Done when" is what the still must show beside the test's frame.

| # | Shot | At | Beat | What is seen | Skill and test scene | Done when |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | bells | 0.00 | VII.6 | From over the city, the lens turning over the host as it comes on at a run, the wall below | CROWD_SHOTS S4 `turningWide`; the model army | the runners read as running, and the bells are heard from 0.15 |
| 2 | horde | 2.00 | VII.6 | Low on the plain, End-Walkers lope past the lens | the model army at the crowd test's rush speed (5.8 m/s); no copy within 2.6 m of the lens | the runners pass on both sides, none through the lens |
| 3 | ram | 4.20 | VII.6 | Low, ahead and to the side of the ram: its trunk and wheels, four cultists pushing on straight arms as they walk | body-acting: hands on a world point by IK, walked feet; the lens travels with it | the ram's head and their hands on it are seen |
| 4 | walls | 6.00 | VII.6 | Archers run along the walk to their places; the sergeant bellows "To the walls!" | `cineGait.route` run; the archery kit's carry; `fewSharp` on the first three | they run in a file, stop and turn stepped |
| 5 | nock | 8.20 | VII.6 | Three of the rank from the front, three-quarter: hands to the quivers, arrows nocked | archery III (take, grasp, nock); `frameFor` on the three, `pushIn` 0.05, `fewSharp` | every arrow is on its string |
| 6 | boy | 9.40 | VII.7 | The boy's face from the front, nocked, white and fierce; "Draw!" | `frameFor(boy, front, 1.3, chest)`, `pushIn` 0.08, focus on the eyes; facial-acting | his face reads fear turning to fury |
| 7-9 | draw, loose, hit | 10.60 | VII.7 | The draw closing in; "Loose!"; the release again in slow motion, the lens riding behind and above the arrow out over the moat and the horde, coming down short of the leading End-Walker as it comes in (round 09, B-56 note 2; CAMERA_SHOTS S21 "follow what flies", as the volleys shot); the arrival in the leading End-Walker at the moat's edge | camera-shots S13 = archery II (`archerShot` through the kit's `shooter`); round 08: the slow release's own lens (G-04) | the arrow is seen in the slow motion |
| 10 | rain | 15.83 | VII.7 | Arrows fall among the horde; black shapes fall; the runners behind leap over the fallen leader and come on | archery III's arrows in the ground; body-acting S4 (`A.leap`) | a leap is long and flat, 0.3 of a height |
| 11 | cheer | 17.63 | VII.7 | The boy's face close from the front, his fear going out of it; the rank behind cheers as it reaches for the next arrow | FACIAL_ACTING S8's recruit; `frameFor`, `pushIn` 0.08, the rank soft behind | his face reads relief, and no fist is raised |
| 12 | volleys | 19.63 | VII.8 | The wall looses again, one after another (`AR.rankOrder`); the lens rides one lobbed arrow from over its archer's shoulder down onto the man it kills | army-rush-battle S6, "follow what flies" (`armyRushBattleMoves.js` 268-284), and S12 | the arrow goes into his chest and he goes down before the cut |
| 13 | cultists | 21.43 | VII.8 | Three cultists from the front, at waist height and tilted (no poppy before the lens), loose fire arrows high over the wall; the line behind them looses too | MAGIC_VFX S2's low tilted front; archery (`shots`, `arc: 'high'`); the line's arrows from the cultists in it | the masks and drawn bows are seen, and the arrows burn |
| 14 | roofs | 23.43 | VII.8 | The fire arrows stand in the roofs; the fire catches | archery's arrows standing where they strike; the game's fire; L3 `backlitFire` | the arrows stand in the tiles, and the fire grows from them |
| 15 | skyFire | 25.83 | VII.8 | The burning city from the plain | a placed wide; L3 `backlitFire` | the roofs burn |
| 16 | blink | 27.23 | VII.9 | A flicker of violet: End-Walkers stand on the walk among the archers; a snap zoom; each archer starts and looks at them, his own way and moment; "On the wall! Swords!" | the game's enderman particles; CAMERA_SHOTS S11 `snapZoom`; facial-acting (`alarm`, `fear`, `surprise`, each with a look) | the particles are where the walkers appear |
| 17-18 | block, lean | 28.73 | VII.9 | A Praetorian takes the End-Walker's cut on his shield (past the End-Walker's sword shoulder at his face, a fight's whip in), then leans out of its level cut at his neck (from above, the blade's smear) | sword-fight kit (`swordKit`, `standCut`, `common.js kitScript`), act III; the test's `onStruck`, `fightWhip`, `createSweep`, `twoSharp`; his face: effort, fear, fury | the test's `board` and `lean` frames; no turn in one frame |
| 19 | shot2 | 30.63 | VII.9 | The archer looses into the End-Walker running at him; it goes down at his feet, the arrow in it | archery I (side-on, the arrow IN the body); the run into the fall over 4 frames | the arrow is in the chest to the cut |
| 20-21 | face5, cut5 | 32.13 | VII.9 | The guard's face as the End-Walker comes; he ducks its cut at his head, and its backhand across his chest cuts him down, in slow motion; he lies still, his sword out of his hand | sword-fight kit, act V (`goDown`); S9's face; `finisherSlowMo`; `onStruck` at chest height; the blade's smear | the test's `face5A` and `cut5` frames; the cut is seen |
| 22-24 | bash, kick, fall | 34.33 | VII.9 | The shield bash and the kick through the gap, square to its line at the chest's height; the body falls into the moat, the lens going down with it to the splash | sword-fight kit, S7's bash (`standFor`, a 0.65 m drive) and kick (`throwDown`); I-241; round 09 (B-56 notes 3-4): he goes out at the speed that brings him over the moat's middle, turns in the air to lie along it, his arms come to his sides and he sinks under the surface (I-260); the game's water (`meshWorld` `water: 'game'`) and the game's splash (`WaterSplashes`, `waterEntry` on his hips, head and feet) | the test's `bash` and `kick` frames; the splash is seen |
| 25 | emperor | 37.43 | VII.10 | The emperor's face from the front, his hands on the stone, crying out in panic; fire arrows hiss past behind him | body-acting: hands on a world point; `frameFor`, `pushIn` 0.08; `alarm` (the lids wide) | his hands are on the stone, his eyes wide |
| 26 | signal | 39.43 | VII.10 | From outside the parapet, under his eyes: Bram turns and points his sword arm, the sword in it, at the brazier; two torches go in; it roars | `pointArm` (`give: .2`); `frameFor(bram, side 70, chest)`; hands on a world point | the arm and blade are in line, and the roar comes after the point |
| 27-29 | summit, light, pillar | 42.43 | VII.11 | Pell sees the signal far below, turns, and leans his torch to the basin; the pillar climbs; he turns back to the city and says "It's lit, Majesty... but will anyone come?" to it, the pillar soft behind him | `cineGait` stepped turns; the cast's torch carry and a lean; `frameFor(pell)`, `pushIn` 0.08 | his face is seen through his whole line |

## The meaningful sounds (never more than 3 s without one)

Every take is new for this round (`sfx-c15r4-*`) except the wind.

| At (s) | Sound |
| --- | --- |
| 0.00 | Historical medieval army march & battle advance: heavy rhythmic marching, shields banging, deep war drums and grim battle shouts (`sfx-c15r10-battle1`, `sfx-c15r10-wardrums`, `sfx-c15r10-battle2`, round 10b replacing both synthesized `armyRush` and `sfx-c15r4-bells`), distant bed on to the blink |
| 2.02 | Enemy warriors rush past the lens: thunderous iron-shod boots and clanking armour (`sfx-c15r10-march1`) |
| 4.25 | The heavy wooden battering ram rolls forward on iron-rimmed wheels, timber groaning (`sfx-c15r10-ram`) |
| 5.95 | Feet running on the walk |
| 6.30 | "To the walls!" |
| 8.25 | Arrows drawn from quivers and nocked |
| 9.75 | "Draw!" |
| 10.73 | The bow's creak |
| 11.68 | "Loose!" |
| 12.13 | The release |
| 14.97 | Thock |
| 15.17 | The rank's volley |
| 15.98 | Arrows falling on the horde |
| 17.88 | The cheer |
| 19.28-27.2 | n-walls, over the volleys (19.83), the flame tearing through the air (22.23) and the roofs catching (24.33) |
| 27.55 | The blink (round 08: on its first frame, E.BLINK + 0.12) |
| 27.90 | The second blink |
| 29.18 | Steel on the shield |
| 30.03 | The level cut whooshes past the leaning guard |
| 31.48 | The release at a few paces |
| 31.55 | Thock |
| 32.93 | The cut whooshes over the ducked guard |
| 33.28 | A cry cut short |
| 34.71 | The bash |
| 35.16 | The kick |
| ~36.7 | The splash |
| 37.38 | Arrows hiss |
| 37.58-41.88 | k-help-2, Young Aurelian's own voice (its subtitle gone at 42.33, before the summit at 42.43) |
| 40.56 | The brazier's roar |
| 42.43 | Wind on the summit |
| 44.03 | The beacon catches |
| 44.73-48.43 | pell-anyone |

- **Silent start:** 0.15 s.
- **Silent end:** about 0.2 s.
- **No fade at either seam.**

## Recorded for this clip

- **The sergeant's orders,** on Gemini Enceladus, auditioned in `EP/sound/clip15/audition/`:
  - `c15r4-walls` 1.27 s
  - `c15r4-draw` 1.03 s
  - `c15r4-loose` 0.59 s
  - `c15r4-swords` 2.19 s
- **The SFX takes:** the 26 `sfx-c15r4-*` in `clip15/sfx.js`. The listener scored them 7-10, except two retaken as `volley2` and `volleys2`.

## Inventions

- **I-241:** the fall from the wall after the kick.
- **I-242:** the signal fire and the pillar growing.
- **I-247:** the roof fires (the game's fire blocks on the roofs the fire arrows strike).
