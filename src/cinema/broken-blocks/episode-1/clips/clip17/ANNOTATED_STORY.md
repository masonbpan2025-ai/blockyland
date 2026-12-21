# Clip 17 of 21 · The Gate and the Harbinger · ANNOTATED STORY

*(Round 02, 2026-12-08/09: the fix round after the user's look (B-52): far fewer End-Walkers, every one doing something
the scene needs, and the sword fights at the level of the sword-fight test (`skilltest-sword-fight-theater`), Vex-Ahl's
above all. This file replaces round 01's plan and is in step with the code: `../clip17.js`, and `timeline.js`,
`sets.js`, `fights.js`, `duel.js`, `sound.js`, `sfx.js` here; the page `broken-blocks-1-clip17.html`; the bundle
`EP/theater_mode_clips/theater17`. The round's notes are `EP/build-critic/clip17/round-02/BUILD.md`.)*

60.63 s (1819 frames), 44 shots, two places in the Citadel: the gate (the passage inside the burst gate, the cross
street at its inner mouth, the avenue) and the forum (the throne dais's steps). The world: CONTINUITY 3.3 (the gate
stands 6 m clear), 3.15, clip 16's end state (the leaves against the jambs, the bar's halves, the five men on their
backs at z ~74.45, the ram's head in the gap).

## Where it is played (round 02)

The line forms at the passage's inner mouth (z 70.8, the west man 0.8 m in front of the others), 3.5 m north of where the
men were thrown: there a lens can stand west of a fight (in the cross street) or south of it (in the passage), with the
city behind, and see two fighters whole and side-on, as the test's lenses do. Inside the passage the towers stand
1.5 m from every fight and no side-on lens is possible: that was round 01's fault (the duel filmed far tighter than the
test). The duel is fought on an east-west line at z 69.9, Bram to the west, and filmed from the passage looking into
the city. The End-Walkers who fight (walker1, walker2, walker5) and Vex-Ahl hold their blades in the left hand, the men
in the right: both blades are on the lens's side and no board is between a face and the lens.

## The End-Walkers (the user's first note)

| Shots | How many can be read | What each does |
| --- | --- | --- |
| pour | 5 | Two run in beside the ram at the line (5.8 m/s, each at his own phase, one with his blade up); three more run in the lane behind them. None stands. |
| shields | 0-2 | The same two, running, behind the sergeant. |
| boards, boardsCut | 1, then 2 | walker1 runs in, lays his cut on the west man's board, is cut down; walker2 runs in as he falls. |
| bash | 1 | walker2 cuts at the board and is bashed back on his feet. |
| order (behind Bram) | 3 | Three strike at three boards of the line, again and again (a swing of 0.6 s, a breath, the next), each at his own phase. |
| struck, struckCut, bramBlock, bramCut | 1 | walker5 runs in, beats down the west man, comes on at Bram and is cut down. |
| duck, beside | 1 | walker2 (another End-Walker) cuts at the young man's head and is cut down by the sergeant. |
| thins | 0 | Only the fallen. |
| harbinger, lock, sweep, and the whole duel | 0 | Vex-Ahl alone: no End-Walker is in any picture of VII.20 or VII.21. |
| over, pours | a stream | 26 run past up the avenue on both sides of the ram and of the fallen man (5.6-6 m/s, each at his own phase, one in five with his blade up): the story's horde, seen from behind and high. |

Nobody walks in place, stands in a rank or idles behind a fight. walker3, walker4 and walker6 are not drawn.

## The fights, beat by beat (the user's second note)

Every blow is stood for its own two figures (`swordKit`, `standCut`/`standFor`); all 24 stands land. A different parry
for each cut; the board takes the blow where the story gives one; the smear on every cut (`S.createSweep`), sparks on
steel, `impactCam` with `fightTier` on every fight shot, `finisherSlowMo` on the end, `twoSharp` on every two-shot.

| # | Shot | s | Blow (film s) | What is seen | The test's scene |
| --- | --- | --- | --- | --- | --- |
| 3 | boards | 0.73 | 3.68 | An End-Walker's diagonal laid on the west man's board; he is driven back | S6 (a cut on a board; army-rush F1) |
| 4 | boardsCut | 0.97 | 4.35 | Cut on action: the man's level cut; the End-Walker down on his back | S10 (the cut that ends it) |
| 5 | bash | 1.3 | 5.1, 5.5 | A second End-Walker's cut on the board, and the bash that drives him back on his feet | S6, S7 (act III's bash) |
| 13 | struck | 0.6 | 20.92 | VII.19: an End-Walker's diagonal on the west man's board | S6 |
| 14 | struckCut | 0.8 | 21.52 | Cut on action: his level cut into the man, who folds where he stands | S10 (the End-Walker's) |
| 15 | bramBlock | 0.63 | 22.33 | The same End-Walker comes on at Bram: his cut on Bram's board | S6 |
| 16 | bramCut | 0.97 | 23.0 | Cut on action, from Bram's face's side: he steps in and cuts him down | S10 |
| 17 | duck | 1.0 | 24.1 (air) | The young man ducks a head cut (the blade passes 0.9 m from his head's centre, over it) | S9 (act V's duck) |
| 18 | beside | 1.2 | 25.03 | The sergeant beside him cuts the End-Walker down | S10 |
| 22 | sweep | 2.4 | 31.55, 32.12 | Vex-Ahl's level sweep into one board and the backhand into the other; both men thrown north | S8 (the heavy blow on a board that throws), twice |
| 23 | alone | 1.5 | | Bram alone, his men down around him; the giant's back comes into the picture | S2 (the circling) |
| 24-25 | faceB, faceV | 0.6, 0.57 | | The two faces before the fight | S2 (the two close-ups) |
| 26 | clashA | 0.57 | 36.27 | Vex-Ahl's diagonal on Bram's upright blade | S3 |
| 27 | clashB | 0.5 | 36.5, 36.73 | Bram's level cut on the giant's low blade; the backhand on Bram's hanging blade | S3 |
| 28 | apart | 0.4 | | A breath apart, guards up | S3's `apart` |
| 29 | bind | 0.63 | 37.63 | The overhead held on Bram's high blade: the bind | S4 |
| 30 | off | 0.5 | 38.3 (air) | Thrown off; the rising cut he steps back from (0.88 m from his head) | S4 |
| 31 | low | 0.53 | 38.73 | The low sweep on the board dropped to it | S6 |
| 32 | under | 0.63 | 39.6 (air) | The head cut he ducks (0.90 m from his head) | S9 |
| 33 | pauldron | 0.73 | 39.87 | His rising cut out of the duck stopped on the pauldron, in a burst of sparks | S9's cut out of the duck |
| 34 | overhead | 1.2 | 41.1 | The great blow on the board turned up to it; the board breaks; he is thrown on his back | S8 |
| 35 | rises | 1.57 | | He gets up, alone in the picture | S8's rise |
| 36-38 | oath, faceV2, oathB | 2.0, 0.7, 1.0 | | "I swore an oath. Somebody has to keep one." on his face, the giant's, his | S9's faces |
| 39 | charge | 0.8 | | His cry; he runs at the giant | S8's run in |
| 40 | steel | 0.73 | 47.9, 48.13 | His two cuts on the giant's parries | S3 |
| 41 | finds | 1.17 | 48.63 | The giant's level cut finds him, in slow motion | S10 (`finisherSlowMo`) |
| 42 | falls | 2.0 | | To his knees, his sword still in his hand, then forward onto the stones | S10's fall |

**Measured (the test, then the clip).** Blows a second: the test 0.61 (14 blows in the 23 s of acts II-V), 1.92 in its
exchange (5 in 2.6 s); the clip 0.83 over its fights (24 blows in 28.9 s), 1.92 in the duel's same five shots, 1.58
from the first clash to the board's break (9 in 5.7 s). Median fight shot: the test 0.60 s (17 shots); the clip 0.73 s
over all 24 fight shots, 0.61 s over the duel's 14. Bram's face in the duel's shots, and the dodged blades' passes:
`BUILD.md`.

**The duel's lenses.** Every two-shot is side-on from the passage, 5-7 m from the two (none nearer than 0.4 m to the gate's leaves), 0.8-1 m off the ground, both
whole with the blades in the picture; all but one stand towards Vex-Ahl's end of the line (20-36 degrees), where Bram's
face is turned to the lens (measured, `builder/azface.js`): the giant's face is in his two close-ups and in `off`.

## The other shots

| # | Shot | s | What is seen | Skill |
| --- | --- | --- | --- | --- |
| 1 | pour | 2.0 | High behind the line: the runners come through the gap on both sides of the ram; the five thrown men get up and fall back to the line | ARMY_RUSH runners; SWORD_FIGHT `knockdown` with `rise`; a walked fall back |
| 2 | shields | 1.3 | The sergeant shouts "Shields!", from his sword side, his crest inside the picture | FACIAL `shout` |
| 6 | lookUp | 1.0 | Bram looks up at the walk | CAMERA S4 low hero |
| 7 | runDown | 2.0 | The emperor comes out of the gatehouse's stair and runs at the lens | CAMERA S9 `travelCam` |
| 8 | order | 3.3 | "Majesty, run! I'll hold the gate!"; the emperor runs past; on "I'll" Bram turns back | FACIAL `shout` then `resolve`; BODY_ACTING S14 |
| 9 | flight | 2.0 | Up the avenue: the emperor, Valen, Selene in `robeWalk` | CAMERA S7 the side travel |
| 10-12 | chest, snatch, shadow | 1.3, 3.1, 1.6 | VII.18 as round 01 (the chest, Vesper's two hands, the shadow), with the heads inside the pictures | ARM_ACTING G6; CINEMATIC_LOOK one source |
| 19 | thins | 1.6 | High over the passage's mouth: the fallen, the line thin | CROWD a big view |
| 20 | harbinger | 2.2 | Vex-Ahl comes in stooping east of the ram and straightens | CAMERA S11 `snapZoom`; BODY_ACTING rise |
| 21 | lock | 1.2 | "Lock shields!": the young man and the sergeant lock their boards in front of him | FACIAL `shout` |
| 43 | over | 3.8 | High from the north-west: he lies; Vex-Ahl goes past his head and on up the avenue; the narrator | a walked route |
| 44 | pours | 5.3 | The horde pours past up the avenue | CROWD S1 (`Camera.flight`) |

## The meaningful sounds (never 3 s without one)

The lines (subtitled): `c17-shields` (2.05), `b-go` (9.5), `g-emeralds` (16.1), `c17-lock` (29.6), `b-oath`, `n-bram-fell`
(51.9-60.3, over the last two shots). Without words: `b-cry`, `b-breath`. Story sounds (`clip17/sound.js`): the pour (horde, feet), the men
getting up (groan), the boards (wood on wood), the line's roar, every blow on the frame it lands (board, steel, body,
the bash, the sweeps), the emperor's feet, the chest, the emeralds, each gem snatched, the steps behind Vesper, the
giant's steps, the clatter of the thrown men, his stride and Bram's breath before the faces (new in round 02, takes
already recorded), the shield's shattering, his ragged breath, the find, his fall, the steps past him, the horde. The
score: dark strings, brass for the Harbinger, everything at once to the find, then one high string note as he falls.
No new take was recorded in round 02: the mix follows the blows' new times.
