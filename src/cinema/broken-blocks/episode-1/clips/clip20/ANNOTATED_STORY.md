# Clip 20 · The Eastern Keep · ANNOTATED STORY (the speed process, 2026-12-09)

Beats VIII.5-VIII.7 (`STORY.md` here), 28.9 s, 867 frames. One table: the shot, the time, the beat, the skill (test scene in `film/references/skill-tests/NOTES.md`) and the code.

| Shot | At (s) | Beat | Skill and test scene | Made by |
| --- | --- | --- | --- | --- |
| hall1 | 0.0 | VIII.5 `n-small-palace`: the herald walks in upright through the keep's big door | body-acting (a route walk), camera-shots (a move on every hold) | `route`, `heraldAct` |
| hall2 | 3.0 | Ilian is already seated on the plain wooden throne; it creaks as he settles (3.5) | body-acting (a seated pose that settles), facial-acting (grief at 0.35) | `ilianSeated`, `sit:true`, sound creak at `E.SETTLE` |
| hall3 | 5.6 | the whole small hall: throne, herald, the two scribes, candles | camera-shots (a wide establishing lens) | `sets.js` hall props |
| summon | 8.0 | VIII.6 `ilian-summon`: he stands and, on "Summon the realms", points at the door (G3) | arm-gestures G3 (a point at a far thing), facial-acting (resolve) | `G.point` left arm, `faceScript` |
| scroll | 11.6 | a scribe hands each sealed scroll to a messenger (G7) | arm-gestures G7 (a thing handed over: `give` / `take`), camera-shots fewSharp | `G.give`, `G.take`, `makeScroll` |
| ride | 13.6 | the messengers run out, vault onto their horses and ride away | horse-riding (the soldier's hurried mount: `getOn` quick), body-acting (a run) | `getOn`, `ridePath`, `createMount` |
| chu | 16.0 | VIII.7 `n-no-listen`: Vira tosses hers (G11) to her frog; the game's tongue takes it | arm-gestures G11 (a thing tossed), the game's `FROG_MODEL` tongue part and `FROG_TONGUE` (0.35 s) | `G.toss`, `G.flight`, `frog.parts.tongue` |
| qi | 17.7 | Florin tosses his into a fish barrel (G11) | arm-gestures G11 | `G.toss`, `sets.barrel` |
| yan | 19.2 | Aaron lets his fall into the snow and walks on | body-acting (a walk away), the arm let go (`toRest`) | `G.toRest`, `route` |
| jin | 20.3 | George reads his while Tusker bites the gold seal (G8-9) | arm-gestures (a carried thing read), facial-acting | the carry pose, a head dip |
| gold | 21.7 | "its own gold": Florin counts gold into his ledger | arm-gestures `pickUp` / `putDown` | `G.pickUp`, `G.putDown`, `sets.lectern` |
| legion | 24.0 | "its own army": the Legion on its parade ground raises its swords on its captain's order | army-rush-battle (a host of 32 in ranks, a raised weapon), camera-shots | `makeHost`-style `createSurfacedArmy`, `armR` raised, staggered |
| banners | 26.7 | "its own law": in Jin the Wei, Zhao and Han figures stand under banners of their own colour beside Jin's red one | body-acting (idle), camera-shots fewSharp | `sets.js` banners |

Lines: `n-small-palace` 0.10, `ilian-summon` 8.50, `n-no-listen` 16.10. END 28.90 s.

Story bends (dated):
- 2026-12-09 (B-59): the hall is the keep's real voxel hall (7 x 4 x 4 m, floor y 4, a one-block dais at the back); there are no beams (the herald's stoop went with them) and the door is made bigger in the world's blocks (5 m x 4 m); Ilian's throne is fitted to his sitting pose.
- 2026-12-09: Tusker's bite at the gold seal is a head dip over a scroll in his hand (no mouth action); the story's G8-9 is not made as an arm move.
- 2026-12-09: the Legion stands as one host of 32 plus the captain; the "parade ground" is Qin's field of clip 2. Their swords are held up by a raised arm; no sword prop on the men (weapon null).
- 2026-12-09 (B-60): the frog turns to face the scroll before the snap; the tongue is the game's own `tongue` part of the frog model (`FROG_MODEL`), shown while it snaps and lengthened (its z scale only) to the scroll; no pink box.
- 2026-12-09: the two messengers are the same guards in both of Ilian's shots; no other messengers are shown, though "each realm gets its summons" is told by the vignettes.
