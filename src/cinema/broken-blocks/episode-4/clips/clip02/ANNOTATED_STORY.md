# Clip 2 · annotated (PLAN.md row 2; the speed process: one table; B-06 added I.1b)

Skills used: BODY S11 (the buckle struggle and its two hand-overs: G.take, G.give; the straight arm up, S7), FIGHT IV-V (the shove, the step back), SWORD S7 (the kick), HORSE S2 `hurry` and S4 (the vault and the gallop), CROWD (a column marching in step, the cheer), LOOK N1 (plain day), FACE (fury, alarm, pain, fear, resolve; stern, overawed, sulking).

| Time | What we see and hear | Skill | Lens |
| --- | --- | --- | --- |
| 0-4 | the yard: two sons at the buckle, three pairs of brawlers behind, the two watchers and the horses at the edge; the screech; caption | BODY S11, FIGHT IV | wide, moving |
| 4-8 | the buckle between two fists, pulled and twisted | BODY S11 | profile |
| 8-12.4 | the shove with the empty hand, the step back from a cut | FIGHT IV-V | from the south |
| 12.4-16.4 | the kick, the son on his back, up again | SWORD S7 | square to the kick |
| 16.4-18.7 | Yorick and Slythe turn from the brawl, faces to the lens; "When they stop fighting..."; caption "Yorick - the cook" (top left) | FACE | from the west, slow push |
| 18.7-19.0 | FLASH (9 frames): episode 3's three set the bricks in the row before Haldor's oak door | | from the corridor's east wall across the row to the door |
| 19.0-20.8 | Yorick's face as he goes (his line ends 20.2) | FACE | closer |
| 20.8-23.7 | Slythe's face, the lens going ahead of him as he walks: "Worse. Prince Zane fled to Sorrel-"; caption "Slythe - the courtier" | FACE | travelling, 30 degrees |
| 23.7-28.1 | "he'll be back with Sorrel's army. Ride!" as they run to the horses and vault | HORSE S2 | wide from the north, the men toward the lens |
| 28.1-32.7 | the gallop, out through the gate | HORSE S4 | travelling, then outside the gate |
| 32.7-45.5 | 642 BC: column in at the gate, Sorin and Zane (captions), the sons kneel, Sorin takes the buckle, hands it to Zane (caption), the court bows | CROWD, BODY | gate, dolly, south-east, south narrow, west |
| 47.9-49.6 | "Qi has a duke again!": cut to Zane with the buckle, the sons bowed behind him (Sorin's arm goes up off screen, before the first word) | FACE | from the west, 3.5 m |
| 49.6-56.2 | HERO: Sorin alone, the whole raised arm and the book on his fist against the sky; "And the lords need a new leader... Me!"; a slow push-in on "Me!" | BODY S7, FACE | low, 5.5 m, looking up |
| 56.2-59.2 | the soldiers roar "Sorrel! Sorrel!"; the clip ends on the cheer | CROWD | across the ranks |

## To record (for clip 3's builder: flash this shot under Cyrus's "Sorrel's little duke")
- The shot is `year.lens.hero` in `clip02/year.js` (B-06b): pos P(-90.5, F+.6, 35.1), look P(-87.1, F+1.95, 34.0), fov 52, push rate .004 (a low lens on the soldiers' side, 3.6 m from Sorin, looking up at him; Sorin at P(-87.1, 34.0) faces west, turned to it, nobody before him; Zane beside and behind, the sons bowed). The shot runs 49.6-56.2 s of the clip (`E.HERO` = `S.hero`), with a slow push-in from `E.SO` + 6.5 s (25 percent closer, 10 percent narrower, the look 0.15 m higher) on "Me!".
- `E.RAISE` = 47.6 s: the arm starts up 0.3 s before the first word and is up by 48.1 s, held to the end. It is a straight arm raised 33 degrees out from the vertical (`SKY` = [.55, .83, .05], elbow 'out'): the game's heads are big, so a straight-up arm stands behind the head and the book is lost (probes 7-8); out to the side the fist and book stand clear. The game's shut book stands on the fist, head end up, its cover to the lens (`raiseBook` in clip02.js: its x is .06 thick, its y .22 long, its z .245 broad; the grip at its origin).
- The line `ep4-so-claim` starts at `E.SO` = 48.0 s: "Qi has a duke again!" (cutaway on Zane, 48.0-49.6), "And the lords need a new leader, a true gentleman, to keep Chu out of the north." (49.6-54.9, on the hero lens), "Me!" (55.4, with the push-in).
- For the flash: cut 51.0-52.6 s of the clip (arm up, the book against the sky, face on "a true gentleman").
