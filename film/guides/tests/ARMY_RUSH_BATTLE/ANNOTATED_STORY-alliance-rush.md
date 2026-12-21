# The Alliance Rush (合纵冲阵) · an army-rush-battle skill test · ANNOTATED STORY

The shot-by-shot plan of `STORY-alliance-rush.md`: every beat as a shot, each with the reference shot it is held
against, the skill scene it is made from, its lens, who is in focus and what each of them does, and when it is done.
The code follows this file; when one changes, the other changes with it.

- **Page:** `skilltest-alliance-rush.html` (59.4 s, 36 shots, 30 fps; round 02). **Bundle:**
  `film/guides/tests/ARMY_RUSH_BATTLE/skilltest-alliance-rush-theater`, rebuilt in place.
- **Reference:** `outputs/references/pillager-invasion-rush-battle/` (92 s, 28 shots), studied frame by frame in
  `film/references/skill-tests/ARMY_RUSH_BATTLE/PILLAGER_RUSH_NOTES.md`. "PI shot N" below is a row of its cut list.
- **Inventions:** `INVENTIONS-alliance-rush.md`. **Round files:** `outputs/skill-tests/alliance-rush/round-NN/`.

## 0. Read this first

1. **The reference gives the KIND of each moment, never its content.** Our cast, our ground, our story. No shot copies a
   composition; each takes the reference shot's size, height, movement and length.
2. **Skills first.** A blow, a fall, a run, a rider, an archer, a face, a lens: each is a call into its skill's kit, used
   as that skill's own test uses it. The three single fights ARE the sword-fight test's acts III, IV and V
   (`swordFightMoves.createMoves`), with its own lenses, on our figures. What no skill had is in the inventions file.
3. **Three ways to fight:** a horse, a bow, a sword or an axe with a shield. The beasts fight with their bodies.
4. **A blade puts a soldier down where he stands.** Only a board, a kick, a hoglin's tusks, a horse's shoulder or the
   dragon throws anyone.
5. **Everyone in view acts.** Nobody strolls; a man who stands is braced, looking, turning, shouting. Runners 5.6 to
   6.1 m/s, hoglins 9.4, horses 11.4 at the gallop.
6. **At most five in focus,** sharp, with acting faces, the rest soft or left out (`hideSets`, `lensClear`).
7. **Signs:** x east, z south, metres; ground `GY` = 3; yaw 0 faces -z (north); a bearing is degrees clockwise from
   north. "s" is a second of the battle (the order is at 0); "t" is a second of the film.

## 1. Decisions and interpretations

| # | The brief or the reference | This plan | Why |
| --- | --- | --- | --- |
| D1 | "Chu army will be the pillager side and it will have a dragon" | Chu attacks from a terrace two blocks high and leaps its bank (PI shot 15's crest); its dragon walks behind the centre block, runs, takes wing, breathes on the alliance, is shot down and fights on the ground | The reference's dragon is seen four ways (striding behind the rank, in the air, over the meeting, on the ground at the end): ours is seen the same four ways |
| D2 | "Qi army alliance ... Qi army, Luvale army and Jin piglin army, with Hoglin and cavalry rushing with them" | One line, from the north: Luvale, Qi (two blocks), Jin (two blocks), a wing of nine picked men (three of each realm), Qi's horse; a hoglin in each gap of the line, Tusker-Khan riding the middle one, a fifth at the wing's end | Every realm and both kinds of beast are in the roll-call and in the rush |
| D3 | The reference's leader is a wizard with a staff, and his order is a war horn (PI shot 14) | Spymaster Vira, lord of Chu, from episode 1's own cast (`C.vira`): her staff in her left hand as on her cast page, gripped 0.8 m from its butt, the potion left off. A bog assassin and a bog archer (`C.bogAssassin`, `C.bogArcher(0)`) beside her. She sets the staff down, lifts it and levels it at the alliance, and the dragon roars: that is Chu's order. Duke Haldor of Qi, mounted, is the alliance's face | Round 02, both critics: round 01 took the magic-vfx test's witch and shamans, who are not Chu's in the series. The cast look stays; Chu has no horn in its cast |
| D4 | PI shot 24 is one roaming take of 13 s through nine fights | Its fights are staged one at a time and handed on by cuts on action (CAMERA_SHOTS section 20: hosts meet = one wide, then single fights) | The user's rule for a meeting of hosts; a 13 s take of nine fights cannot keep five in focus |
| D5 | The reference's dragon is never answered | Act VI: Qi's archers bring it down, it lands among the second line, a hoglin charges it and is thrown, the Duke leads the wing at it | The brief: "the dragon attacks the alliance and the alliance answers it" |
| D6 | Crossbows, spears, tridents in the sources | Swords and boards for Chu's boatmen; bows only for Qi's archers | Three ways to fight |
| D7 | The reference's prologue (the wizard's potion, the ice slide), its small animals, its witches on brooms, its potion clouds | Left out | Not a part of a rush battle; nothing in the brief asks for them |
| D8 | "about 45 to 90 s" | 59.4 s in 36 shots; median shot 1.6 s (the reference: 2.4 s with its 13 s take) | Every kind of shot the reference has, once |
| D9 | The rush is cut between both hosts while they close | Each shot begins at its own second of the battle (`S0`): the nine views of the rush show the same eight seconds from both sides | The reference does the same; one clock would have the hosts meet after two shots |
| D10 | The sun | South, a third of the way up (`SUN.dir = [.22, .5, .84]`): on the faces of both hosts from the south side, where the lenses of the wing stand, and out of the roll-call's frame | The first stills had the sun in the roll-call's frame and the faces in shade |
| D11 | The dragon's hide | The game's sheet, lifted by a curve in the material (1.5% to 15% albedo, the wing bones 33%: `HIDE_FLOOR`, round 02) | At the film's exposure the sheet was a black cut-out |
| D12 | The dragon's breath | A stream of half-clear cubes in the game's dragon-breath purple, a cloud that thins by shrinking, scorched ground | As added light it turned the frame white from inside the cloud |
| D13 | PI shot 24: the background never stops (8-15 figures fighting behind in a frame) | The fight-scenes skill's backdrop (`allianceRushBackdrop.js`): two baked exchanges (`LOOPS` A and B: a cut on a board, a bash, a cut parried, home) played by instanced copies in 21 slots (`SLOTS`), each at its own frame, each opened and shut on a cut; a second wave of six units behind the wings (`SUPPORT`) that reaches the fight after the first clash; the crowd's own copies give way to a pair (`draw(s, { drop })`) | Round 02, both critics: men stood and waited around the fights, and the meeting was a thin band |
| D14 | The fights at the meeting | Each pair runs on one clock from its first blow to its end; the kit's lenses are used unturned; every cut from `meet` to `slow` begins on the battle second the shot before ended on (the slow shot runs the clock slower); a man who goes down stays down, and his sword lies where it fell | Round 01 froze a pair between its shots, turned the kit's lenses (blades went out of the frame and through bodies) and let the beaten get up |
| D15 | The rush (PILLAGER_RUSH_NOTES section 3) | Light men lean 40-50 deg, heavies 20-30; boards at the side until the meeting; a left-hander's arms are the mirror of a right-hander's (`W.rushKeys`); faces are grim (`GRIM`), never `resolve` | Both critics: upright runners, boards braced forward, a left-hander's sword arm pumping, and `resolve`'s smirk read as a grin |
| D16 | Qi's horse | The crowd's horses are built by `E.warhorse()`, as the heroes' are, and stood by `R.standState` for the herd's template | The lead's change to the fix brief: heroes and crowd match, and both take episode 2's barding as it is redesigned |
| D17 | Lanes past a fight and past a body | Q1's last run holds z 50.0 from x -4 to 2.4, 1.2 m south of the first pair's line (`lastRun`'s `clear`); LS1's last run in `end` bears for the dragon, to (-5.2, 57.0), 0.9 m north of the feet of the man the horse bowled (C9, lying at (1.0, 59.8)) | The final frames: Q1 ran 0.45 m past CL1 as the first blades met, and LS1 ran over C9 in the film's last six frames. Measured by a pass over the page (`round-02/tools/clear.js`), before and after |
| D18 | The Duke's sword at the gallop | Forward and high (`ARM.ride`) from the order to go until battle second 8.0, then levelled as the lines meet | The final frames: the levelled blade pointed at `cavalry`'s low lens and lay across his mouth for the whole shot |

## 2. Globals

### 2.1 Files

| File | What it holds |
| --- | --- |
| `src/cinema/skillTests/allianceRushStory.js` | the cut (33 shots), `S0` (each shot's first battle second), the labels with each reference shot |
| `allianceRushPlan.js` | the field, the units, the routes, the times; the battle (`cineArmyBattle`); `groundY` (the terrace and the arc off its bank) |
| `allianceRushDragon.js` | the dragon's part by the second (`createDragonPlan`), the breath's aim, the arrows that reach it |
| `allianceRushCast.js` | the full figures and their copies' templates, from the episodes' cast files |
| `allianceRushCrowds.js` | the hosts as instanced copies; the leap off the bank; `alter` (the copies the breath falls on) |
| `allianceRushField.js` | the plain, the terrace, the step, the hills |
| `allianceRushActsA.js` | Acts I and II (14 shots) and what is always on the field (`W.world`) |
| `allianceRushActsB.js` | Acts III and IV (12 shots): the three pairs, the breath's five, the hoglin through Chu's second rank |
| `allianceRushActsC.js` | Acts V and VI (7 shots): the riders, the archers, the dragon on the ground |
| `allianceRushFilm.js` | the assembly: clocks, hit-stops, hide sets, the look, faces, sound, the debug hooks |
| `src/cinema/cineDragon.js`, `src/cinema/cineBeastCharge.js` | the new reusable tools (inventions V-1 to V-6) |
| `tests/allianceRushPlan.test.js`, `tests/cineDragon.test.js`, `tests/cineBeastCharge.test.js` | 10 + 10 + 6 unit tests: `node scripts/test.mjs --files src/cinema/cineDragon.js,src/cinema/cineBeastCharge.js,src/cinema/skillTests/allianceRushPlan.js` |

### 2.2 The field and the light

- The plain is flat at `GY`; Chu's terrace is `GY + 2` east of the bank (x = 48). A runner who goes off the edge is in the
  air 0.64 s and lands 3.7 m out (`groundY`). The bank has a step a block high at z -9 to 9 for the dragon.
- The fronts at the order: the alliance at x = -49 facing east, Chu at x = 51 facing west. They meet near x = 1.
- The south wing (z 38 to 58) is where the single fights are. Qi's horse starts at (-53, 64); Qi's archers stand at
  (-30.5, 9.6); the dragon comes down at (-12, 49).
- Light: `natural`, `time: 'day'`, the sun of D10. No named look, no rim, no glow.

### 2.3 The hosts (copies) and the engine

| Unit | Side | Men | Where (the middle of its front, z) |
| --- | --- | --- | --- |
| `luInf` | Luvale | 40 (10 x 4) | -27 |
| `qiInf1`, `qiInf2` | Qi | 40 each | -9, 9 |
| `jinInf1`, `jinInf2` | Jin | 20 each (5 x 4) | 23.5, 34.5 |
| `wingLu`, `wingQi`, `wingJin` | the wing | 3 each (the full figures stand in for them) | 42.5, 47, 51.5 |
| `hog0` to `hog3` | hoglins | 4 (`hog1` is Tusker-Khan's) | -18, 0, 18, 29 |
| `qiCav` | Qi's horse | the captain and his riders | (-53, 64) |
| `qiArch` | Qi's archers | behind the line | (-66, 0); the film's five stand at (-30.5, 9.6) |
| `chuInf1`, `chuInf0`, `chuInf2` | Chu | 80, 30, 80 | -23, 0, 23 |
| `chuWing` | Chu | 10 (the full figures stand in) | 47 |
| `supLu`, `supQi`, `supJin` | the alliance's second wave (round 02) | 8, 6, 8 (4 x 2, 3 x 2, 4 x 2) | 35.6, 41, 58.2: behind the wing, from 4 to 30 m back |
| `chuSup1`, `chuSup2`, `chuSup3` | Chu's second wave (round 02) | 10, 9, 6 | 35.2, 41, 57.8 |

The battle is `cineArmyBattle`'s, played forward once (446 men, 669 blows, 237 down; round 02) and read at any second. The
copies are instanced (`allianceRushCrowds.js`): the frame's draws stay under the Theater's 700.

### 2.4 The full figures

| Who | From | In the film |
| --- | --- | --- |
| WITCH (Vira), SH1, SH2 | episode 1's cast index: `C.vira` (the potion taken off, the staff slid 0.43 m down in her left fist), `C.bogAssassin`, `C.bogArcher(0)`, with the game's items | Chu's command; the staff is the order (D3) |
| C1 to C3, C6 to C9, CL1, CL2 | episode 1's bog boatmen (`brokenCastGemini4.js`, `brokenDressGemini4.js`), with the game's sword and a teal board; CL1 and CL2 left-handed (the sword-fight kit's second fighter is) | Chu's left wing |
| HALDOR, QC1 to QC3 | episode 2 `cast.js` (`haldor`, `qiCavalry`, `warhorse` at 1.68) | the captain and three riders |
| Q1 to Q3 | episode 2 `qiSwordsman` | the wing's Qi men |
| LU1, LU2, LS1 | episode 2 `luShield`, `luSwordsman` | the wing's Luvale men |
| PG1 to PG3, TUSK | episode 1 `piglinBrute`, `tusker`; PG1 left-handed | the wing's piglins; Tusker-Khan on a hoglin |
| CAP, AR1 to AR4 | episode 2 `frontierCaptain`, `qiArcher` | the archers' captain and four of his rank |
| five hoglins | the game's hoglin at 1.25 (`cineRide.createRideBeast`) | HG0 to HG3 on the battle's tracks, HG4 the wing's own |
| the dragon | the game's ender dragon at 1.4 (`cineDragon.createFilmDragon`) | D1 |
| three puppets | `E.qiSwordsman(6)`, `E.luShield(3)`, `C.bogBoatman(13)` as crowd templates | the copies of the background pairs (D13): 12 Qi, 8 Luvale, 18 Chu |
| the crowd's horse | `E.warhorse({ coat, size })` | the herd of Qi's riders (D16) |

### 2.5 The clocks

- **The battle's** (s): the order at 0, the fronts meet near 9, the film ends at 36.1.
- **The film's** (t): `T[id]` is a shot's first second; `S0[id]` its first battle second. A shot with no `s` in the cut
  goes on from the one before it.
- Hit-stops (3 frames, caught up in 0.12 s) on the heavy blows of film time; the 'slow' shot runs on the sword kit's own
  slow clock (`MV.warp`).

### 2.6 The battle by the second

| s | What happens |
| --- | --- |
| -13 to -9.5 | Chu comes on at a march (6.3 m in 3.5 s) and halts 3 m behind its bank; the witch's staff is on the ground at -9.1 |
| -1.4 to 0 | the staff up in 3 frames, held 13, levelled; the dragon roars; the order |
| 0 to 9 | both hosts run; Chu leaps the bank (0.6 to 1.8); the dragon runs behind the centre block and takes wing at 5; the hoglins leave the rank at 6.5; Qi's horse gallops from 3.6 |
| 8.7 | the wing's hoglin (HG4) tosses C7 back among Chu's second rank (he lands at 9.67) |
| 9.1 | the first blow: LS1 and CL1, blade on blade, 42 frames into `meet` |
| 9.27 on | the background pairs fight (D13): from the first clash to the end |
| 9.27 to 10.8 | LS1 and CL1: cut on parry twice, apart, the blades bound |
| 9.3 | Qi's horse passes the south end of Chu's line |
| 10.9 to 12.5 | the breath along the wing's second line: four boards up, PG2 down |
| 12.6 to 13.9 | Q1 and CL2: the bash, the kick; CL2 stays down |
| 13.93 to 16.3 | LS1 and CL1: the duck, the cut, CL1 down where he stands (the slow shot: 15.57 to 16.3) |
| 17.42 | HG4 back through Chu's second rank from behind: C6 tossed, C1 bowled (17.34), C2 dives clear |
| 18.7 to 22.0 | PG1's leap, the axe on C3's board, the board in planks, C3 down for good |
| 22.73 | QC1's cut from the saddle on C8 |
| 23.9 | QC2's horse bowls C9 over |
| 25.95 | the archers' order; they loose 0.2 to 0.5 s after; the arrows reach the dragon at 27.3 |
| 29.45 | the dragon touches down at (-13, 50); it rears at 30.4 |
| 32.0 to 32.35 | HG4 charges it from (11, 47); the jaws; the throw; it lands at (-22.5, 66.1) |
| 34.1 to 36.1 | the Duke's sword up and levelled; Q1, LS1, PG1 and PG3 run past him at it |

## 3. The shot list

Lens heights are above the ground under the lens. "In focus" lists at most five.

| # | Shot (film s) | s | Held against | Made from | Lens | In focus, and what each does | Done when |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | chuHost 0-2.8 | -13.0 | PI shot 1 (f0-219, 0.00-7.33 s): the attackers come on, low, the beast behind | CAMERA_SHOTS S2 (a low line-up at shin height, a few before their host) | shin height on the terrace before the witch, backing away slower than she walks | WITCH (staff carried upright, walking), SH1, SH2 (each his own gait); the host soft behind; the dragon walking | the dragon's feet are planted while they bear weight; nobody in the host in step with his neighbour |
| 2 | staff 2.8-3.8 | -9.5 | PI shot 2 (f220-264, 7.33-8.83 s): the staff set down beside his boots | CAMERA_SHOTS section 3 (an insert) | 0.13 m up, 1.25 m west of the butt; the staff in the middle, her boots at its right | the staff's butt comes down at frame 12; dust; the host's legs halt behind | the butt is on the ground (0.012 m) and stays; the thud on its frame |
| 3 | rollCall 3.8-7.4 | -8.4 | PI shots 8-10 (f600-904, 20.00-30.17 s): the roll-call | CAMERA_SHOTS S2 (the pass at shin height); BODY_ACTING S1 (five stances, living idles); FACIAL_ACTING (each face changes as the lens reaches him) | 0.4 to 0.6 m, travelling south along the wing 1.7 m before it, looking up; past the last piglin it comes round to the hoglin, 4 m off | nine men pass, at most five at once: LU2 afraid, LU1 sets his board, LS1 rolls his shoulders, Q2, Q1 calm, Q3 looks at Q1, PG2, PG1 shakes his axe, PG3; the pass ends on the hoglin before the line, which throws its head up, a rider of Qi beyond it | no two stand alike; each face changes as the lens reaches him |
| 4 | heroFace 7.4-8.9 | -4.6 | PI shot 13 (f1035-1109, 34.50-37.00 s): the hero's face, low, a slow push | FACIAL_ACTING S2 (low and tilted: a face that sets); CROWD_SHOTS S2 (the cut from the host to one face) | chest-up from the front right, 6 degrees of tilt, pushing in | HALDOR: he looks at the dragon; doubt to resolve; his riders soft behind | the change of face is inside the shot, with the head |
| 5 | order 8.9-10.5 | -1.9 | PI shot 14 (f1110-1159, 37.00-38.67 s): the order | ARMY_RUSH_BATTLE S2 (a leader's order: up in 3 frames, held); BODY_ACTING S3 (the levelled order, the staggered answer) | from under the bank, looking up | WITCH (staff up, held, levelled; shout), SH1, SH2 (arms thrown up); the dragon roars behind; the host's swords go up | the staff is level on the frame of the order; the roar on the roar |
| 6 | crest 10.5-12.7 | 0.2 | PI shot 15 (f1160-1239, 38.67-41.33 s): empty ground, then men leap the crest | CAMERA_SHOTS S9 (ground level, a run at the lens); BODY_ACTING S4 (the leap) | 0.3 m, under the bank, looking up at its edge; empty for 9 frames | Chu's wing leaps: tucked in the air, a crouch on landing, dust, and on past both sides | each man lands on his own frame; nobody slides |
| 7 | surge 12.7-13.4 | -0.1 | PI shot 17 (f1370-1386, 45.67-46.23 s): still, then he goes | ARMY_RUSH_BATTLE S3 (the foot steps off: one goes, the men beside him each at his own moment) | chest-up on Q1 | Q1 still for 12 frames, then he goes; the wing with him | the cut is on the surge |
| 8 | chuRun 13.4-16.6 | 2.9 | PI shot 16 (f1240-1369, 41.33-45.67 s): beside one runner, a Dutch tilt, the lens slower than the men | CAMERA_SHOTS S7 (beside the runners, tilted, slower than they are) | 0.8 m, 3 m south of the wing, 16 degrees of roll, 4 m/s against their 5.9 | C9, CL2, C3, CL1, C1 pass one after another, leaning, each in his own phase | the lead man drifts out and the next comes in |
| 9 | stream 16.6-20.1 | 1.0 | PI shot 18 (f1387-1499, 46.23-50.00 s): the line streams past | CROWD_SHOTS S5 (the cut to the grass; runners cross the lens) | a still lens in a lane of Qi's foot, 0.4 m up | Qi's copies on both sides; TUSK on his hoglin 3 m off, then the hoglin at arm's length | the lens turns with the hoglin, never over 100 degrees a second |
| 10 | chuDragon 20.1-22.3 | 2.6 | PI shot 20 (f1586-1654, 52.87-55.17 s): the front rank, the dragon behind it | CAMERA_SHOTS S8 (ground level ahead of the front rank: travelCam) | a long lens 9.5 m ahead of the witch, backing at her speed | WITCH, SH1, SH2 running; the front rank; the dragon coming down the bank behind them | the dragon's wings and neck are over the rank; its feet take the step |
| 11 | hoglinOver 22.3-25.1 | 4.6 | PI shot 19 (f1500-1585, 50.00-52.87 s): from above to ground level, a beast over the lens | CROWD_SHOTS S11 (the crane down into a few, no cut); HORSE_RIDING (the game beast on legs that step) | comes down among Jin's piglins to knee height | piglin copies running; a hoglin passes and lowers its tusks | the tusks go down on the frame it leaves the rank |
| 12 | chuLift 25.1-27.3 | 4.9 | PI shot 21 (f1655-1721, 55.17-57.40 s): inside the mass, one man half the frame, the beasts above | CAMERA_SHOTS S8 (inside the run, ground level); cineDragon (new) | 0.7 to 0.95 m, 3.3 m before the witch on her north side, 5 to 11 degrees of roll | WITCH (shout), SH1, SH2; behind and above them the dragon takes wing | the dragon leaves the ground inside the shot |
| 13 | cavalry 27.3-29.1 | 5.6 | PI shot 21, its kind (the mounts at the runners' shoulders) | HORSE_RIDING S9 (a troop at the gallop, ahead4); ARMY_RUSH_BATTLE S7 | ahead of the captain, 0.75 m, backing slower than the gallop | HALDOR (shout; his sword forward and high, clear of his face from this lens), QC1 to QC3, sword arms out | hooves planted; dust; nobody in step |
| 14 | aerial 29.1-31.2 | 6.0 | PI shot 22 (f1722-1784, 57.40-59.50 s): from above, the dragon across, cut before they touch | CROWD_SHOTS S4 (two hosts closing, high and turning); ARMY_RUSH_BATTLE S1 | 30 to 34 m up, 60 m off, turning | the hosts, the hoglins ahead of the line, the horse on the flank, the dragon over the gap | the cut is before the fronts touch |
| 15 | meet 31.2-32.77 | 7.7 | PI shot 23 (f1785-1854, 59.50-61.83 s): the first blow 42 frames in | ARMY_RUSH_BATTLE S14 (single men meet, side-on at the ground); SWORD_FIGHT S3 (the clash run's first cut) | 0.45 m up in the gap, south of the pair, pushing in from (1.9, 55.4) on (0.5, 48.8) | LS1 and CL1 run at each other ahead of their lines; a hoglin and the closing fronts behind; the dragon far in the sky | first contact 42 frames in, blade on blade; nothing through a body; the dragon nowhere near the lens |
| 16 | clashB 32.77-33.27 | 9.27 | PI shot 24 (f1855-1875, 61.83-62.50 s): blade on blade inside the mass | SWORD_FIGHT S3 clashB (a level cut on a low blade, a backhand on a hanging blade) | the kit's, unturned | LS1, CL1: a level cut on a low blade, a backhand on a hanging blade; a pair of D13 behind | the poses of the kit's own frames at the same kit second; a spark on each contact frame |
| 17 | apart 33.27-33.67 | 9.77 | PI shot 24 (f1876-1890, 62.53-63.00 s) | SWORD_FIGHT S3 apart | the kit's | they break apart, blades up between them | the cut is on the battle second `clashB` ended on |
| 18 | bind 33.67-34.3 | 10.17 | PI shot 26 (f2283-2295, 76.10-76.50 s): weapon on weapon, held | SWORD_FIGHT S4 bind (an overhead on a high parry, the knees giving, a bind of 9 frames) | the kit's | the blades bound, both pushing | both blades in the frame, crossed at their middles |
| 19 | breath 34.3-36.1 | 10.8 | PI shot 23 (f1827-1854, 60.90-61.83 s) (the breath) | ARMY_RUSH_BATTLE S5 (boards up, each to his own height); CAMERA_SHOTS section 21 | 0.5 m, from (-7.6, 51.6) looking north-east along the second line at (-5.2, 44.0) | LU2, LU1, Q2, PG2, Q3: each sees it, lifts his board over his head on his own frame (PG2 an arm); the stream falls on them 10.9 to 12.5; PG2 down | boards up before the fire; no white in the frame; every man seen from the chest up in the cloud |
| 20 | bash 36.1-36.63 | 12.6 | PI shot 26 (f2318-2332, 77.27-77.73 s): pushed back with the board | SWORD_FIGHT S7 bash | the kit's, whip-panned in | Q1 drives his board into CL2's chest | the board's face on him on the contact frame |
| 21 | kick 36.63-37.43 | 13.13 | PI shot 26 (f2333-2345, 77.77-78.17 s): a man driven off his feet (the reference: by her board) | SWORD_FIGHT S7 kick | the kit's | Q1's kick; CL2 thrown on his back | he lands and stays (he is there in every later shot of this ground) |
| 22 | back 37.43-38.17 | 13.93 | PI shot 24 (f1855-1875, 61.83-62.50 s) | ARMY_RUSH_BATTLE S15 (two men square up inside a battle); SWORD_FIGHT S9 | the kit's, past CL1's left shoulder | LS1 comes at CL1 again; pairs of D13 and running men behind | nobody behind them stands |
| 23 | duck 38.17-38.8 | 14.67 | PI shot 24 (f2168-2192, 72.27-73.07 s): the wind-up and its hold | SWORD_FIGHT S9 duck5 | the kit's (duck5) | CL1 cuts at his head; LS1 ducks under it | the blade passes over his helmet, clear |
| 24 | cut 38.8-39.07 | 15.3 | PI shot 24 (f2193-2197, 73.10-73.23 s): a cut of 4 frames | SWORD_FIGHT S10 cut5 | the kit's (cut5), 8 frames | LS1's cut across CL1's chest | the middle of the blade is in him on the contact frame |
| 25 | slow 39.07-40.2 | 15.57 | PI shot 24 (f2198-2227, 73.27-74.23 s) | SWORD_FIGHT S10 slow5 | the kit's (slow5), on its slow clock, unturned | CL1 goes down where he stands; his sword leaves his hand and lies; LS1 follows through | the body and the sword are where they fell in the next shots |
| 26 | tossed 40.2-41.5 | 16.8 | PI shot 27 (f2584-2596, 86.13-86.53 s): a beast through men on foot | cineBeastCharge (new); HORSE_RIDING S12 bowl8 | 0.4 m, at (-4.6, 49.6), beside the beast's way | C6, C1 and C2 run at the lens with HG4 behind them: C6 tossed on its tusks (17.42), C1 taken by its shoulder, C2 dives; their swords fall | `hit6.miss` under 0.15 m; `lanes`: C1 touches at the shoulder (0.02 m), C2 0.5 m clear; C3 comes in on the cut, not inside a shot |
| 27 | tossedDown 41.5-42.1 | 18.1 | PI shot 27 (f2608-2630, 86.93-87.67 s): the lens stays on the men on the ground | cineSwordFight.knockdown (a thrown man stays where he lands); the lens stays on him | low, on the men on the ground | C6 lands (18.32) and lies; C2 gets up and runs | the lens stays 18 frames on what the beast did |
| 28 | leap 42.1-44.4 | 18.7 | PI shot 26 (f2296-2316, 76.53-77.20 s): the leap and the cut on the shield | SWORD_FIGHT S8 one shot | the kit's (one shot) | PG1 runs leaning, leaps, the axe down on C3's raised board | the axe's head on the board's face; PG1's face acts (the piglins' faces are driven, round 02) |
| 29 | onBack 44.4-45.4 | 21 | PI shot 26 (f2360-2372, 78.67-79.07 s): the shield breaks; f2460-2478: down on his back, the lens on the winner | SWORD_FIGHT S8 over4; FIGHT_SCENES (a board that splits: createBreakable) | the kit's low two-shot | the board breaks into its planks; C3 on his back, and he stays; PG1 roars over him | planks, not a vanished board; C3 down in every later frame |
| 30 | saddleCut 45.4-46.9 | 22 | PI shot 27 (f2536-2582, 84.53-86.07 s) | HORSE_RIDING S12 cut5; ARMY_RUSH_BATTLE S19, S21 | 0.7 m, behind C8, QC1 coming at the gallop | QC1's cut from the saddle on C8 (22.73); QC3 passes on the far side | `cut.depth` about 7 cm; the blade clear of his own horse; C8 0.6 m clear of the horse's box |
| 31 | bowl 46.9-48.2 | 23.5 | PI shot 27 (f2584-2606, 86.13-86.87 s) | HORSE_RIDING S12 bowl8; ARMY_RUSH_BATTLE S22 | low, 6.6 m ahead and to the side, fov 46 | QC2's horse takes C9 with its shoulder (23.9) and he is thrown aside | the rider's head in the frame; the horse touches him on the contact frame and not before (`lanes`) |
| 32 | archers 48.2-50 | 24.9 | no shot of the reference (its dragon is never answered); the brief: the alliance answers it | ARCHERY S3 (a rank, a captain, the order); ARMY_RUSH_BATTLE S4, S12 | 1.2 to 1.45 m, 5.5 m off, on the bow-arm side, 58 deg off their aim | CAP's sword up, held, down (25.95); AR1 to AR4 draw, and loose 0.2 to 0.5 s after | all four have loosed inside the shot; four faces clear of fists and strings |
| 33 | dragonHit 50-51.6 | 26.7 | PI shot 22 (f1722-1784, 57.40-59.50 s) (the dragon over the field) | ARCHERY S7-S8 (a heavy target struck by arrow after arrow) | from the ground under it | the arrows (thick enough to read) arrive at 27.3 and stand in its hide; it throws its head back | arrows seen in flight and in the hide |
| 34 | dragonLands 51.6-53.4 | 28.3 | PI shot 28 (f2631-2665, 87.70-88.83 s) | cineDragon (new); CAMERA_SHOTS section 4 (a landing shakes the lens) | 0.5 m, east of the four at (-9.4, 34.6), looking west of south | LU2, LU1, Q2, Q3: boards over their heads as it comes over; it touches down at 29.45 behind them | the sun out of the frame (round 01: a white corner); nobody sunk in the ground |
| 35 | dragonGround 53.4-57.4 | 30.1 | PI shot 28 (f2631-2759, 87.70-92.00 s): the beast thrown f2735-2749 | cineDragon, cineBeastCharge (new); HORSE_RIDING S5 (a rear) | 1 m, from (11.6, 65.2), fov 42 to 39 | the dragon rears; Haldor's horse rears; HG4 charges, is taken a body length ahead of the jaw line with its legs going, and is thrown; pairs of D13 fight left of it and behind | the hoglin never inside the head; at least three pairs in the frame |
| 36 | end 57.4-59.4 | 34.1 | PI shot 24 (f2215-2245, 73.83-74.83 s) (the hold on the two who stand); PI shot 25 (f2246-2281, 74.87-76.03 s) | ARMY_RUSH_BATTLE S26 (the leader's sword raised and held); BODY_ACTING S3 (the levelled order, the answer) | 1 m, from (-10.4, 61.6), fov 40 to 44 | Haldor whole in the frame, sword up, held, levelled; Q1, LS1, PG1, PG3 run in and past him | nobody stops and stands; his horse and sword inside the frame |

**Round 02, shots 1 to 14** (their rows above are round 01's; these lines are what changed):

- 1 `chuHost`, 10 `chuDragon`, 12 `chuLift`: Vira, the bog assassin and the bog archer before the centre (D3).
- 2 `staff`: the staff is in her left hand; she has stopped 0.15 s after the halt, the butt is on the ground 0.5 s after it (1.4 cm over the grass on the page), and she does not sway while it stands. The lens is mirrored to her left.
- 3 `rollCall`: the track is 2.7 m off the rank (was 1.75) with a 35 deg lens, sharp from the man 1.2 m ahead to the one 3.9 m ahead; nobody blinks as the lens passes him.
- 5 `order`: the lens is at the terrace's height, 4.5 m before her and coming in: her host and the roaring dragon are behind her in the frame.
- 6 `crest`: the lens pulls back 6 m as the first men land, so the ground under the bank is empty for under half a second; three in focus.
- 7 `surge`, 9 `stream`: D15. The stream's lens stands at (-37.5, 5.5), 0.42 m up: Tusker-Khan is whole in the frame and the men are on the lens from the first second.
- 8 `chuRun`: three-quarters from the front, 5.4 m ahead of CL2 and looking back at their faces; four in focus.
- 11 `hoglinOver`: the lens comes down onto HG3's own lane, and the cut is the frame its body fills the picture.
- 13 `cavalry`: the crowd's riders are on the same barded warhorse as the Duke's (D16); four in focus.
- 14 `aerial`: from the south end, 9.5 to 8 m up, looking north along the gap: Qi's mass left, Chu's right, the whole dragon over the far end.

## 4. The wing's set pieces, on the ground

| What | Where (x, z) | When (s) |
| --- | --- | --- |
| LS1 and CL1 (the duel: acts III and IV) | (0.8, 48.8) | 9.1 to 16.3; CL1 lies there |
| Q1 and CL2 (the shield fight) | (6.6, 49.8) | 12.6 to 13.9; CL2 lies there |
| C3 and PG1 (the leap) | (17.5, 48.4) | C3 runs in on the cut at 16.8; the fight 18.7 to 22.0; C3 lies there |
| C7 tossed by HG4 | hit (3.6, 44.4); lies at (7.6, 40.9) | 8.7; lands 9.67 |
| the second line under the breath | (-5.4 to -3.9, 42 to 47.4) | 10.9 to 12.5; PG2 lies at (-5.4, 46.2) |
| where it forms again | (-16, 37.2 to 41.4) | from 12.8 |
| Chu's second three run in (nobody holds and waits) | from 14 m east of the hit mark | from 14.9 |
| HG4 through them | (1.0, 44.6); C6 lies at (-1.8, 48.1), C1 at (0.1, 41.9) | 17.42 |
| C8 and the cut from the saddle | (3.7, 39.2) | 22.73 |
| C9 holds; is bowled | (17.0, 55.2); (1.5, 57.5) | to 20.9; 23.93 |
| the dragon comes down | (-13, 50), heading 200 deg | 29.45 |
| the four run to the Duke and past him | from (8 to 11, 55 to 60) to (-3 to -5, 55 to 61) | 33 to 36 |
| the background pairs (D13) | `SLOTS` in `allianceRushBackdrop.js`: 21 places, none within 1.4 m of a scripted man's way, 2.8 m of a beast's, 3.2 m of a lens, 10 m of the dragon | from 9.27; each on a cut |

Clearances are read from the page, not from this table: `window.pilot.where(t)`, the view from above
(`pilot.debug.setTop([x, z, height])`), and the builder's `tools/diag2.js` (the dragon's boxes against everyone on the
ground: nobody within 1.2 m of its body, legs or tail from the touch on).

## 5. Faces

`ctx.beat(t, who, emotion, { look, blink, snap })` rows in the acts files, on film time; a `snap` row on every shot's
first frame, so that no face changes on a cut. Only figures with a designed acting face are in the script (the
bog assassin's and the bog archer's visors are painted: they act with their bodies; the piglins' faces are driven from
round 02 on). After any attack the men near
it answer it, each in his own way (fear, alarm, fury, pain: never calm, never alike).

## 6. Sound

`epicSound` only: steps under the marches, the staff's thud, drums from the order, the roar (three voices, low),
hooves, the breath (fire), each blow's clash on its frame from the kit's own blows, a body's fall on its landing, the
bows' releases and the arrows' hits, the landing's boom. No music.

## 7. Build and look

1. `node scripts/test.mjs --files src/cinema/cineDragon.js,src/cinema/cineBeastCharge.js,src/cinema/skillTests/allianceRushPlan.js`
2. The page, headless, as a detached job (the builder's `outputs/skill-tests/alliance-rush/round-01/tools/probe.ps1`):
   stills at chosen seconds, `--report`, `--where`, views from above.
3. `node film/scripts/build-theater.mjs skilltest-alliance-rush.html --out=film/guides/tests/ARMY_RUSH_BATTLE/skilltest-alliance-rush-theater --in-place`
   (detached, with a log), then `theater-samples.mjs` and `shot-sheets.mjs`.
4. Each shot's sheet beside its reference shot at the same sampling (`tools/pairs.mjs`).

## 8. The user's list against this film

| The user asked for | Where it is |
| --- | --- |
| how the camera is used | shots 1 to 14 travel with the fronts or stand in their way, all under 1 m except the aerial; cuts on action at 6/7, 14/15, 18 to 22, 27/28; the wide of many only at 14 |
| people's body movement | every runner by `cineActing`'s run with his own phase and lean; the leap off the bank; the roll-call's nine stances; the second line under the breath |
| how people rush and do the sword battle as they meet | 15 (first contact on frame 42), 17 to 22 and 25 to 26: the sword-fight test's acts III, V and IV on three pairs |
| how animals rush and battle with the people | hoglins: 3, 9, 11, 15, 23, 32; horses: 13, 27, 28; the dragon: 1, 5, 10, 12, 14, 16, 30 to 33 |
| Chu with a dragon; Qi, Luvale and Jin's piglins with hoglins and cavalry | D1, D2 |

## 9. Risks

- Vira's two attendants wear visors: they cannot change expression. (The piglins' faces are driven from round 02.)
- The engine's knot men run at 6.2 m/s for a few seconds of the rush.
- The copies the breath falls on go down; the Chu copies they were fighting are left without an opponent for the
  seconds that remain of their exchange.
