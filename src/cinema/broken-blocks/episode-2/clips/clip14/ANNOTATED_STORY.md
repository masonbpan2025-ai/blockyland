# Clip 14 · III.4 Second Drum · the plan (the full order, 2026-12-12)

## Read first

- The story: `clip14/STORY.md` (III.4, word for word; Haldor carries the golden sword, NOTES B-10).
- The battle: `clip12/battle.js`, read only, one record for clips 12-16. This clip is its seconds 32 to 70 (`PT.drum2` to `PT.drum3`). `B.makeBattle({ to: 70.5 })` (its own defaults since change 2); no `scripted`, no `arrowUnseats` of my own.
- The place, the light, the drums, the banner: `clip12/sets.js` (`makeSets({ merge: false })`: the drums are beaten here).
- The bar: NOTES B-06 (drums intense, no flag without its bearer, every arrow that hits does something, everyone in view reacts), B-04 (hooves 0.3 m from every body), B-10 (the golden sword), B-48 (`impactCam`), B-51 (every close blow stood by the kit).
- Film time and battle time: every shot has its own battle clock (`timeline.js` `BT`). Under Haldor's line the battle is held at 32 (Qi's men stand until the drum); under the drums it runs at 0.44 (nothing of the battle is in view); from `go` on it runs at 1 (`hit` opens slowed to 0.6 for 0.7 s) and is cut forward between shots. The first frame is the battle at 32, the last at 70.

## The shots (30 fps, 40.0 s; rebuilt on the battle's change 2, 2026-12-12 evening)

Every crowd lens is the camera skill's frameFor on the record's men themselves (a subject of each man's feet and head top, read off the battle at the shot's first frame: `clip14.js` `crowdOf`, `nearestOf`), high enough to see over the men between, with a push or a truck; nobody of the record within 3.2 m of a crowd lens is drawn. The events each shot shows are read off the record (`EVT`: the unseats, the dismounts, the cut), so the clip follows a change of the record.

| # | Shot | Film s | Battle s | What is seen | Skill, its scene | Done when |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `ha1` | 0-2.4 | 32 | Haldor close on his gold-armoured horse, purple with fury: "Why are the horses stuck?!" The golden sword upright in his right fist. | FACIAL S4, CAMERA `fewSharp` + `pushIn`, HORSE_RIDING `createMount` | his mouth with the line; the sword head up, clear of his face |
| 2 | `stuck` | 2.4-4.2 | held at 32; the horses' acts run 32-33.8 (`lifeAt`) | From the mud before them: qiC1:1's horse rears and screams, qiC1:2 lays the flat of his sword on his horse's quarters again and again and shouts; the ranks stuck behind. "Push through!" | P2 `bogAct` on the copies (rear, plunge, lash), frameFor on the two | the horse goes up and down without a jump; the lashing arm is seen through its frames |
| 3 | `slam` | 4.2-7.3 | 32 | Haldor slams the flat of his golden sword on his saddle: "Beat the drums AGAIN, break that wall!" | ARM_GESTURES (cineGesture), `impactCam` | the flat lands on the bow; no blade through his leg |
| 4 | `drum` | 7.3-10.5 | 32-32.4 | Qi's colossal drums, beaten a second time, flatter: the drummers' arms tired | DRUMMING S10 | each stroke on its sound |
| 5 | `go` | 10.5-12.8 | 33.0-35.3 | The foot runs west past the stuck horses (qiNi1), the bogged riders qiC1:11 and :12 at the side | ARMY_RUSH copies | nobody slides; no runner within 3 m of the glass |
| 6 | `loose` | 12.8-14.6 | 34.4-36.2 | Luvale's centre archers (luAC) in a row from the north, drawing and loosing over the boards | I14-5 (each archer's own releases) | each loose on its arrow |
| 7 | `pick` | 14.6-16.8 | 36.0-38.2 (round 02: battle 54.3-56.5, qiC2:8 shot at 55.53, the kit rider and archer) | qiC1:10 shot out of the saddle as his horse plunges (36.37), his neighbours' horses shy; qiC1:3 struck beyond (36.47) | P1 arrows unseat, startle, `impactCam` on the fall | the arrow is in him as he falls; his neighbours answer |
| 8 | `down` | 16.8-19.0 | 40.3-42.5 | qiC1:2 gets down into the mud on his horse's south side (40.6) and wades west; qiC1:5 the same (41.9) while his horse rears | P3 `GET_DOWN`, the afoot copies (I14-15) | from the stirrup to the mud without a jump; no body in a horse |
| 9 | `back` | 19.0-20.9 | 42.3-44.2 | Two of the four who turned back (qiC2:9, :12), labouring east, shot in the back (42.83, 42.97) | P1, `TURN_BACK` | the arrows come from behind them |
| 10 | `c1` | 20.9-22.8 | 44.2-46.1 | Lucian and Corin on foot by the command drum, their horses standing riderless behind: "Not yet, my lord." | P5 marks, the acting kit's idle | no arm move; feet planted |
| 11 | `c2` | 22.8-26.2 | 46.1-49.5 | Corin close: "Let them spend their rage against oak and mud." | FACIAL | |
| 12 | `round` | 26.2-28.8 | 47.9-50.5 | High and wide: the outer columns across the mud onto the middle of the wall; the volley of 48.5 takes qiC1:4 and :1 out of the saddle | `turningWide` | |
| 13 | `hack` | 28.8-30.8 | 49.9-51.9 | From behind the wall, high: Qi hacking at the boards of the north-middle (luW2 v qiNo0) | ARMY_RUSH blows, `impactCam` | every blow on its sound |
| 14 | `rim` | 30.8-34.2 | 51.95-55.35 | From the south: luW1:2's short cut over his rim into qiNi0:1 at the boards of the north section (52.95; change 3), who falls; his sword and board fall from his hands; a rider who got down (qiC1:12) wades up behind | SWORD_FIGHT S6 (`oneCut`, the wall man stays on his mark), the cast's own sword and board | the cut lands; no blade through an arm (check-film-grips) |
| 15 | `ebb` | 34.2-37.2 | 59.5-62.5 | From high at the north end of the north-middle: the assault ebbs, Qi's men giving back spent, the wall where it was | P4 `spentOf` | |
| 16 | `end` | 37.2-40.0 | 67.2-70 | Behind the wall, looking east over it: Qi's foot falling back worn, the banners going | P4 | the last frame is battle 70 |

## Round 03 (the Opus builder, 2026-12-13, `EP/build-critic/longspoon/BRIEF-opus-13-16.md`): every beat a copy of a test's scene

The user's notes B-15, B-16, B-18, B-19 and the lead's look (B-20) were all one fault: scenes rebuilt by hand round the battle crowd. Each shot below is now the test's own scene: its calls,
its lens (the test's numbers, turned only into the subject's own frame), its focus (`fewLensOf`, `armyRushBattleFilm.js:1149`) and its keep-out (`keepOut`, `armyRushBattleFilm.js:1160`: any
copy a viewer would read, any in front of the few, any within 3 m of the lens is left out of the whole shot). The two focus helpers are imported from `skillTests/armyRushBattleFocus.js`
(read-only); the lenses are copied into `clip14.js` with the file and line they came from. Test frames: `outputs/references/skill-tests/ARMY_RUSH_BATTLE/frames30` (the round-15 film, S-numbers of
`film/references/skill-tests/ARMY_RUSH_BATTLE/NOTES.md`). Sheets: `EP/build-critic/clip14/round-03/fx/`.

| # | Shot | Film s | Story beat (`STORY.md` 1-12) | The test scene copied (file:line) | Sharp |
| --- | --- | --- | --- | --- | --- |
| 1 | `ha1` | 0-2.4 | 1 Haldor purple: "Why are the horses stuck?!" | ARMY_RUSH S2, one leader's face (CROWD_SHOTS S2, FACIAL_ACTING S2): frameFor close-up + `fewSharp` (kept from round 02) | 1 |
| 2 | `stuck` | 2.4-4.2 | 2 the bogged horse: one rears, a rider lashes; the ranks behind | ARMY_RUSH S23 (a rider pulled up to a rear, the melee soft behind: `armyRushBattleMoves.js:422-430`); the bog acts I14-14; lens frameFor on the two (kept), `fewLensOf` behind 6 + keep-out | 2 |
| 3 | `slam` | 4.2-7.3 | 3 the flat of the golden sword on the saddle | none in the tests (I14-4); `impactCam` | 1 (+Bors soft) |
| 4 | `drum` | 7.3-10.5 | 4 the drums a second time, flatter | DRUMMING S10 (`cineDrum.drummer`, each drummer's tired list) | 1-2 |
| 5 | `go` | 10.5-12.8 | 5 the foot runs through the mud past the stuck horses | ARMY_RUSH S14 `footMeet` lens (`armyRushBattleMoves.js:197-201`): side-on, 5.2 m back and 7.6 m out on their left, 0.6 m up, travelling with them; behind 8, keepBehind 8 | 3 |
| 6 | `loose` | 12.8-14.6 | 6 behind the boards Luvale's archers draw and loose | ARMY_RUSH S12: the four of the rank's south end (`armyRushBattleFilm.js:343` FILES_AT), the copies of both rows' four south files left out (:358; the test's later band 3 m out put this lens in the valley's south slope); the lens `CAMS.archers` (`armyRushBattleMoves.js:332` = ARCHERY S3 `archeryMoves.js:268`); the archery kit's `createArcher` on the record's releases; behind 6.5, keepBehind 5.5 | 4 |
| 7 | `pick` | 14.6-15.9 | 7 a rider shot out of the saddle as his horse plunges | ARMY_RUSH S11 `chaseHit` = HORSE_RIDING struck4 (`armyRushBattleMoves.js:186`): beside him, travelling, `impactCam`; the kit's archer and arrow; `unseat` 'back' (an arrow from the front, B-13) | 1 |
| 8 | `pickD` | 15.9-16.8 | 7 down; his horse runs on | S11 `chaseDown` = down4 (`armyRushBattleMoves.js:353-355`, clearCam 91-97), the lens behind his fall; the horse bolts on as the test's (`armyRushBattleChase.js` PV) | 1 |
| 9 | `down` | 16.8-19.0 | 8 riders get down into the mud and wade for the boards | HORSE_RIDING "in a hurry: getting off" (`horseRidingMoves.js:414-432`: `getOff({ quick, armed })`) and its lens `hurryOff` (`horseRidingMoves.js:564`); the army-rush tests have no dismount | 1 |
| 10 | `back` | 19.0-20.1 | 8 a rider who turned back is shot in the back | S11 `chaseHit`; the fall is the test's own (`armyRushBattleChase.js:84`: 'side', half a roll, face down, the arrow up) | 1 |
| 11 | `backD` | 20.1-20.9 | 8 down | S11 `chaseDown` | 1 |
| 12 | `c1` | 20.9-22.8 | 9 Lucian strains; Corin: "Not yet, my lord." | ARMY_RUSH S2 (two faces, CROWD_SHOTS S2); keep-out on the reserves (a reserve's sword crossed Corin's face) | 2 |
| 13 | `c2` | 22.8-26.2 | 9 "Let them spend their rage against oak and mud." | as 12, one face | 1 |
| 14 | `round` | 26.2-27.8 | 10 into another volley; two more riders fall | S11 `chaseHit` | 1 |
| 15 | `roundD` | 27.8-28.8 | 10 | S11 `chaseDown` | 1 |
| 16 | `hack` | 28.8-30.8 | 11 they hack at the boards | SWORD_FIGHT S6 (`makeFights.boardThenCut`) = ARMY_RUSH S17 sword on board; side-on two-shot (kept from round 02) | 2 |
| 17 | `rim` | 30.8-34.2 | 11 a short cut over a rim puts a Qi man down | SWORD_FIGHT S3-S6 `boardThenCut` = ARMY_RUSH S17-S18 (kept from round 02) | 2 |
| 18 | `ebb` | 34.2-37.2 | 12 the assault ebbs: Qi's foot falls back, spent | ARMY_RUSH S25, three who come at the lens (`armyRushBattleMoves.js:221`, CAMS.wide: ahead of them, chest high, craning up .5 m/s, fov 40); behind 5 | 3 |
| 19 | `end` | 37.2-40.0 | 12 the boards are where they were | ARMY_RUSH S5 boards up (`armyRushBattleMoves.js:140`, CAMS.anvilAdv: square to the line 4.6 m before it, 1.0 m up, sliding along it .9 m/s, fov 34); behind 3, keepBehind 3.2 | 5 |


## Round 04 (the Opus builder, 2026-12-13): the lead's fix list on both critics' round-03 reviews (`EP/build-critic/clip14/round-03/REVIEW.md`, `GEMINI_REVIEW.md`)

Shot times changed (`timeline.js`): a beat-10 wide put in after `c2`; c2 3.2, round 1.3, roundD .9, rim 3.2, ebb 2.6, end 2.5. Frames: `EP/build-critic/clip14/round-03/fx/fin5`; sheets `EP/build-critic/clip14/round-04/`.

| # | Shot | Film s | Beat | What changed (the test it copies) | Sharp |
|---|------|--------|------|-----------------------------------|-------|
| 6 | `go` | 10.5-12.8 | 8 the foot go round the stuck horses | ARMY_RUSH S25's lens ahead of three runners beside the stuck horses (`armyRushBattleMoves.js:221`), 5.5 m ahead of the first, drawing back as they close; the stuck rider in it | 4 |
| 7 | `loose` | 12.8-14.6 | 9 the volley | the test's last S12 lens (`armyRushBattleFilm.js:939`, band 356-358): 6.2 m off on the bow side, 32 degrees off their aim, faces to the lens; the four two from each row (LINE_AT, line 344) | 4 |
| 8-9 | `pick`, `pickD` | 14.6-16.8 | 10 a rider shot from the saddle | one path through the hit (the test's PV): no whirl, no lens jump; the test's carry (`armyRushBattleJoust.js:41`), 'side' fall, half a roll; his horse 4 m and more on as he lands; the landing lens square on his side; `impactCam` on the landing | 1 |
| 10 | `down` | 16.8-19.0 | 10 riders get down | the quick dismount (HORSE_RIDING), out square from the horse; the lens before the horse, so he wades out across the picture | 1 |
| 11-12 | `back`, `backD` | 19.0-20.9 | 10 | as `pick` | 1 |
| 15 | `wide` | 26.0-27.5 | 10 the foot come round the stuck horses onto the wall, into a volley | CROWD_SHOTS S4 `turningWide` (`cineCrowdShots.js:187`): 50 to 44 m off, 24 to 20 up, turning 22 degrees, from the east down the valley | crowd |
| 16-17 | `round`, `roundD` | 27.5-29.7 | 10 | as `pick`, the struck lens on his other side | 1 |
| 18 | `hack` | 29.7-31.7 | 11 | the sword-fight test's `fightCam` (`armyRushBattleMoves.js:292-305`, 1.6 m up over the dead), then `broad` (316-319) at the cut; `fewSharp` behind 4; folds where he stands | 2 |
| 19 | `rim` | 31.7-34.9 | 11 | `fightWhip` into `fightCam` from the south, square, the stakes behind the pair; down to his knees where he stands | 2 |
| 20 | `ebb` | 34.9-37.5 | 12 | unchanged (S25) | 3 |
| 21 | `end` | 37.5-40.0 | 12 the boards hold | S5's five: five templates, five stances, boards up (the army's guard), faces to the lens | 5 |

## Round B-26/B-28 (the clip 14 builder, 2026-12-14): nobody vanishes; the foot run; the shield runner; the rim's finisher

The user (NOTES B-26): men vanished and came back (`go` 0:11, `ebb` 0:36); the foot "too slow and feels like walking"; "soldier rushing with shield getting hit by arrow scene in the archery skill ... a perfect use case in this clip". B-28: "use the scenes in the skill tests as much as possible" (the auditor's list `EP/build-critic/scene-max/OPPS-clip14.md`, its high-value row: the rim's cut as the sword test's slow-motion finisher).

- **Vanishing (I14-31)**: the keep-out round the lens was read every frame at the lens's place of that frame (`clearFn`), so a man running into it went and came back. It is now read once over the shot's whole lens path (`glassSet`) and those men are out of the whole shot; a shot and its second of the same place (pick/pickD, round/roundD, back/backD) leave out the same men; round 04's removal of the dead is gone; the heroes' skip sets 2.2 m (were 9-10 m); `SPEC.backD` (it sat in a comment, so backD drew every army) fixed.
- **The run (I14-32, the episode's rule 5.6-6.5 m/s)**: `clip12/battle.js` Qi's foot at RUN 5.8 m/s (they jogged at 3.0; the dismounted 2.6; catch-up 2-3); `path.run()` stands them, then runs them, to the same arrival, so the story's times hold. The walks the story names (Luvale's wall, luFill, Lucian's drum walk, the reserves' infantry "at a walk behind") are kept.
- **At the cuts (B-28, the pop-in finder `find-popins.mjs`, I14-33)**: every army in every shot with `lensCull`; `wide` draws the leads; down/back/backD and wide/round/roundD leave out the same men; a hero's kit horse starts on the record's place; the dismounted man runs on in back/backD; the rim's dead man and his dropped sword and board lie on in ebb/end; the shield runner's forearm folds up so his sword clears the mud. The finder on theater14: 0 vanish, 0 pop-in, 0 blink, 0 jump; at the cuts only rim -> ebb and ebb -> end, which skip 4-5 s of the battle (men there have moved).
- Shot times changed (`timeline.js`): `duck` 1.8 s put in after `loose`; `wide`'s clock 46.7 (it meets `round`'s); the clip is 41.8 s. `rim`'s clock moved to 52.3 so the record's own cut (luW0:0 into qiNi1:2, 54.03, after B-26's runs) lands 1.7 s in, with time for the slow motion and his fall.

| # | Shot | Film s | Beat | The test scene (file:line) | Copy / crowd / invented | Sharp |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `ha1` | 0-2.4 | 1 Haldor: "Why are the horses stuck?!" | ARMY_RUSH S2, one leader's face (CROWD_SHOTS S2, FACIAL_ACTING S2) | copy | 2 |
| 2 | `stuck` | 2.4-4.2 | 2 the horses bog | ARMY_RUSH S23 (`armyRushBattleMoves.js:422-430`) | copy | 2 |
| 3 | `slam` | 4.2-7.3 | 3 the flat of the sword on the saddle | none in the tests (I14-4); `impactCam` | invented | 2 |
| 4 | `drum` | 7.3-10.5 | 4 the second drum | DRUMMING S10 (`cineDrum.drummer`) | copy | 2 |
| 5 | `go` | 10.5-12.8 | 8 the foot go round the stuck horses, running | ARMY_RUSH S25 (`armyRushBattleMoves.js:221`), the lens drawing back as they close at 5.5-5.7 m/s | copy | 3 |
| 6 | `loose` | 12.8-14.6 | 9 the volley | ARMY_RUSH S12 (`armyRushBattleFilm.js:939`) | copy | 4 |
| 7 | `duck` (new) | 14.6-16.4 | 9 a Qi runner takes the volley on his board | ARCHERY IV "Onto the arrows" `duck` (`archeryStory.js:43`; `archeryMoves.js:131-146` the runner, `:237` advance, `:275` the lens): runStyle carrying the board, the brace, `AR.stagger` per hit, ducked behind the board; three arrows from luAS:10-12's record releases INTO the board (sink 3.5 cm) at 15.43, 15.85, 16.11, a thud each; `impactCam`; the runner the record's qiSi0:7 at RUN (I14-30) | copy | 1 |
| 8-9 | `pick`, `pickD` | 16.4-18.6 | 10 a rider shot from the saddle | ARMY_RUSH S11 `chaseHit`/`chaseDown` = HORSE_RIDING struck4/down4 (`armyRushBattleMoves.js:186`, `:353-355`); the hero now qiC1:10 (struck 35.90) | copy | 1 |
| 10 | `down` | 18.6-20.8 | 10 riders get down | HORSE_RIDING quick dismount (`horseRidingMoves.js:414-432`, lens `:564`); he runs off at RUN | copy | 1 |
| 11-12 | `back`, `backD` | 20.8-22.7 | 10 | as `pick` | copy | 1 |
| 13 | `c1` | 22.7-24.6 | Lucian strains; `co-hold1` | ARMY_RUSH S2 (two faces) | copy | 2 |
| 14 | `c2` | 24.6-27.8 | Corin: "Not yet, my lord" | as 13, one face | copy | 1 |
| 15 | `wide` | 27.8-29.3 | 10 the foot round the stuck horses onto the wall | CROWD_SHOTS S4 `turningWide` (`cineCrowdShots.js:187`) | crowd | crowd |
| 16-17 | `round`, `roundD` | 29.3-31.5 | 10 | as `pick` | copy | 1 |
| 18 | `hack` | 31.5-33.5 | 11 sword on board at the wall | SWORD_FIGHT S6 = ARMY_RUSH S17 (`boardThenCut`; `fightCam` `armyRushBattleMoves.js:292-305`) | copy | 2 |
| 19 | `rim` | 33.5-36.7 | 11 "short, disciplined sword cuts over the rims": a Qi man put down | SWORD_FIGHT S10 cut5/slow5 (`swordFightMoves.js:334`, `:419-420`) = ARMY_RUSH S18 f3b/f3c (`armyRushBattleStory.js:77-78`), CAMERA_SHOTS S22's clock: `finisherSlowMo` (15 frames at a fifth from the frame after the cut, back to full in 3); the whole shot posed at the slowed time, the lens and faces and sound on the film's; he staggers back in the slow motion and goes over backwards (collapse 'back': the test's 'fold' and 'knees' put his head in the lunging wall man's, I14-34), his sword and board leaving his hands as he goes over; the lens eases to hold both, as the test's slow5 (`swordFightMoves.js:420`); he lies on in `ebb` and `end`; the cut is the record's 54.03 | copy | 2 |
| 20 | `ebb` | 36.7-39.3 | 12 the spent men run back | ARMY_RUSH S25 (`armyRushBattleMoves.js:221`), the lens receding as in `go` so the first runner closes to about 3.4 m | copy | 3 |
| 21 | `end` | 39.3-41.8 | 12 the boards hold | ARMY_RUSH S5 (`armyRushBattleMoves.js:140`) | copy | 5 |

20 of 21 shots copy a test scene (one `crowd`); `slam` is invented. Not taken from the auditor's list (left for the user): row 2 (`slam` as BODY_ACTING S2's swing: that swing is a captain's order on foot, not a flat on a saddle from the saddle; a new arm move of the lead), row 3 (an insert behind two Luvale boards, MAGIC_VFX S9 / ARCHERY III `peek` + FACIAL S8: a new shot and two new faces), row 4 (`c2`'s lens as FACIAL S6: low).

## Marks (film seconds; `timeline.js` `E`)

| Mark | Time | What |
| --- | --- | --- |
| `HA` | 0.20 | `ha-drum2` (6.811 s): "Why are the horses stuck?!" 0-1.85, "Push through!" 2.2-3.05, "Beat the drums AGAIN" 3.55-5.05, "break that wall!" 5.45-6.65 |
| `SLAM` | 4.82 | the flat of the sword on the saddle (on "AGAIN"); the wind-up starts 11 frames before |
| `DRUM` | 7.45 | the first stroke of the second beating; the strokes go on to 33.7, weaker and later as the arms tire |
| `CO` | 21.20 | `co-hold1` (4.77 s): "Not yet, my lord." 0-0.95, "Let them spend their rage against oak and mud." 1.55-4.6 |
| blows, arrows, falls | from the record | every blow, release, hit and fall of the battle that a shot shows is at `film(bt)`: its shot's start plus the battle seconds into it |

## Meaningful sounds (never more than 3 s without one; silent start and end under 1.5 s; no fade at a seam)

`clip14/sound.js` (rebuilt for change 2). Every release, hit, fall, blow, lash and rear a shot shows is placed on its frame from the record (`clip14.js` `EV`).

| From | What | Take |
| --- | --- | --- |
| 0 | The host behind Haldor; `ha-drum2` from 0.2 | `sfx-ls12-host`, `sfx-banners` |
| 2.4 | The bogged horses; each lash in view (the flat on the quarters, the rider's shout), each rear (a scream) | `sfx-ls14-bogged`, `sfx-ls14-lash` (new), `sfx-ls15-rear` / `sfx-ls13-rear` |
| 4.82 | The flat of the sword on the saddle; the horse snorts | `sfx-ls14-slam`, `sfx-c15r4-bash`, `sfx-ls12-blow` |
| 7.45 | The second drum (each drummer's tired list), close, then far under the assault to 33.7 | `drumStrikes14` (cineDrum) |
| 10.5 | The foot runs through the mud | `sfx-ls14-mudrun` |
| 12.8 | Bows at full draw; each loose; the arrows over the boards | `sfx-ls12-bows`, `sfx-c15r3-loose`, `sfx-c15-whiz` |
| 14.6 | The arrows into the bogged horse: each rider struck (the arrow, his cry, his fall in the mud, his horse squealing) | `sfx-c15r4-thock`, `sfx-c16-groan`, `sfx-c17-fall`, `sfx-ls15-rear`, `sfx-ls15-flounder` |
| 16.8 | Each rider getting down into the mud and wading | `sfx-ls14-down` (new) |
| 19.0 | The volley after the two turned back; their falls | as at 14.6 |
| 20.9 | The wings at the boards beyond, the wind; each archer's loose before Lucian; `co-hold1` from 21.2; a riderless horse blows after it | `sfx-ls14-hack`, `sfx-c19-wind`, `sfx-c15r3-loose`, `sfx-ls12-blow` |
| 26.2 | The outer column across the mud; the volley; two riders struck far | `sfx-ls14-mudrun`, `sfx-ls14-hack`, `sfx-c15-whiz` |
| 28.8 | Swords hacking at the oak boards; every seen blow; the cut; the fall | `sfx-ls14-hack`, `sfx-c15r4-thock` / `-steel` / `-bash`, `sfx-c16-steel`, `sfx-c16-groan`, `sfx-c17-fall` |
| 34.2 | The foot gives back, gasping; a wounded man; the wind over the mud; a stuck horse blows | `sfx-ls14-gasp`, `sfx-c16-groan`, `sfx-ls12-mist`, `sfx-ls12-blow` |

## To record (new ids only; the recording lock; the manifest backed up to the round's folder first)

`sfx-ls14-slam`, `sfx-ls14-bogged`, `sfx-ls14-mudrun`, `sfx-ls14-hack`, `sfx-ls14-gasp` (round 01), and for change 2 `sfx-ls14-lash` (a rider lashing his stuck horse with the flat of his sword, shouting) and `sfx-ls14-down` (a rider getting down into deep mud and wading): `clip14/sfxTakes.mjs`; only each prompt is sent. Recorded 2026-12-12 19:57 under the lock (the manifest before: `R/sfx-manifest.before-clip14-takeover.json`).

## Hand-made (rows in `clips/INVENTIONS.md`)

- I14-1: the battle clock per shot (film time to battle time: held, slowed under the drums, cut forward).
- I14-2: the bogged horse (a copy's legs work in bursts and it sinks a hand into the mud; a rider hauls and kicks).
- I14-3: the riderless horses drawn from `battle.horseOf` (a `rider: false` team of the game's horse) and their standing life.
- I14-4: the flat of the sword on the saddle: the wrist turned palm down for the slam's frames, the blade level across the bow.
- I14-5: an archer copy's draw from his own arrow in the record.
- I14-6: Haldor's face purple (cells of his own face skin repainted: cheeks, jaw, temples).
- I14-7: mud on Qi's foot (the leg materials mixed toward a mud brown).
- I14-8: the record's arrows as one instanced mesh, thicker by the shot's distance.
- I14-9: the close fight stood by the sword kit inside the record (the wall man keeps his mark; the Qi men are stood for him and beside him; the lens's ground cleared of the record's men).
- I14-10: sound (five new takes; the second drum's numbers).
- I14-11: what the struck Qi man held is laid flat on the mud (twins of his sword and board from the collapse's `release`, drop: true; held on, they stood in the mud as he lay: the scout).
- I14-12: the crowd's materials made plain (clip 12's I12-11) for the draws budget.
- I14-13: (round 01's struck wall man: no wall man is cut down at the boards in this window after change 2; retired.)
- I14-14: the bogged horse's acts on the copies (P2 `bogAct`): a rear (the copy's `rear`, the rider leaning with it), a plunge (the forehand heaved up in beats), a lash (the rider's sword arm up and down behind him on the quarters); each 0 at its two ends, the legs' extra phase whole turns.
- I14-15: the rider who gets down (P3): in the saddle leaning out to his side for 35% of the record's 0.8 s, then a man of his own on his feet beside the horse, dropping into the mud with his knees giving.
- I14-16: a crowd as frameFor's subject (each man of the record from his feet to his head top) and the ground before a lens cleared of the record's men.
- I14-17: the leads on foot (P5): the acting kit's idle on the marks by the command drum, their horses standing riderless at their marks; the drumstick on the cloth over the command drum (clip 13's place), Corin's sword at his left hip (the lead, 2026-12-13 00:05).

## Change 3 (2026-12-12 night, the user): Luvale's Fortified Kill Zone

See `../clip12/ANNOTATED_STORY.md`, "Change 3": the layout, the stakes, and what moves in each clip. For clip 14: the hacking is at the wall's middle only; the crossfire is seen from a stake line; Corin's `co-hold1` is said looking back once at the hidden cavalry. Not built yet.

## Parity round (2026-12-15, the clip 15 builder): every shot's mark

This table restates every shot's mark (SKILL_CALLS rule 0). For each shot's "falls short" line, after looking at its sheet, see `build-critic/clip14/parity/verdicts.json`. No lens was changed for parity this round.

| Shot | Mark | Note |
| --- | --- | --- |
| ha1 | copy of CROWD_SHOTS S2 |  |
| stuck | copy of ARMY_RUSH_BATTLE S23 `rear` |  |
| slam | invented: the flat of the sword on the saddle; no test scene has it (I14-4) |  |
| drum | copy of DRUMMING S10 |  |
| go | copy of ARMY_RUSH_BATTLE S25 |  |
| loose | copy of ARMY_RUSH_BATTLE S12 `archers` |  |
| duck | copy of ARCHERY IV `duck` |  |
| pick | copy of ARMY_RUSH_BATTLE S11 `chaseHit` |  |
| pickD | copy of ARMY_RUSH_BATTLE S11 `chaseDown` | corrected: the fall, not the hit |
| down | copy of HORSE_RIDING S14 `hurryOff` | corrected: the move's key |
| back | copy of ARMY_RUSH_BATTLE S11 `chaseHit` |  |
| backD | copy of ARMY_RUSH_BATTLE S11 `chaseDown` | corrected |
| c1 | lens of CAMERA_SHOTS S15 | corrected: the two leaders talking at the drum (lensOf, a two-shot), not ARMY_RUSH S2's commander; FACIAL_ACTING S6 (ruler and counsellor) is the scene to copy here (OPPS) |
| c2 | invented: the speaker's close-up, CAMERA_SHOTS' shotKind('closeUp') by the clip's own lens | corrected, as c1 |
| oak | crowd | new 2026-12-15 (the audit's B row): Qi's foot hacking at the north boards, the record's own men; not SWORD_FIGHT S6's lens |
| wide | crowd | CROWD_SHOTS S4 `turningWide` |
| round | copy of ARMY_RUSH_BATTLE S11 `chaseHit` |  |
| roundD | copy of ARMY_RUSH_BATTLE S11 `chaseDown` | corrected |
| hack | copy of SWORD_FIGHT S6 |  |
| rim | copy of ARMY_RUSH_BATTLE S18 |  |
| ebb | copy of ARMY_RUSH_BATTLE S25 |  |
| end | copy of ARMY_RUSH_BATTLE S5 |  |

## Round RP-14 (render pass, 2026-12-18): `end` showed an empty field

Plan row 21 (`end`, 39.3-41.8, "the boards hold", ARMY_RUSH S5 `anvilAdv`, five men, behind 3) and the code agree: the five of luW0 stand at the boards, boards up, faces to the lens, the lens 4.6 m before them sliding .9 m/s. They were not drawn: every army's meshes had been left hidden by the shot loop since the first shot without them (`clip14.js`, the armies loop; NOTES RP-14). Fixed there; `ebb` (36.7-39.3) shows its spent foot again too. Frames: `EP/build-critic/clip14/rp14/s2.jpg`. No arm move was added.
