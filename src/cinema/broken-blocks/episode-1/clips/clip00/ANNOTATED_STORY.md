# Clip 0 · The opening: the logo, the hooks, the title · ANNOTATED STORY (the speed process, 2026-12-09, B-64)

The logo (4.0 s), six hooks of the siege (P.1-P.6, 7.8 s), black and the title card: 16.7 s, 501 frames. One table: the shot, the time, the beat, the source clip and shot it is cut from (its set, figures, paths, lens and light copied, played at the source clip's own time), the skill and its test scene (`film/references/skill-tests/NOTES.md`), and the code. Nothing here is made new.

| Shot | At (s) | Beat | Source (clip, shot, its time) | Skill and test scene | Made by |
| --- | --- | --- | --- | --- | --- |
| logo | 0.0 | the Blocky Studio logo (4.0 s), then straight into the siege | `BLOCK_STUDIO_LOGO` test, whole (0-4 s) | block-studio-logo (the module: `createBlockStudioLogo`, `logo.update`, `logo.cameraAt`, `logo.lightStage`, `studioLogoSoundtrack(4.0)`) | `clip00/sets.js` (the floor and logo at x 5000, z 5000; the studio's own chunks made and meshed with the skill's pbr surfaces (`K.buildWorld({ surfaceChunks })`); the game's sky, fog and composite pass off there), `clip00.js` |
| gate | 4.0 | P.1 the gate bursts inward on the fourth blow (1.5 s, the burst's slow motion) | clip 16 `burst` (its burst lens, `timeRamp`, `buildGate`, clip 16's four blows) | army-rush-battle (the gate), camera-shots (cut on action) | `sets.gate.update(BURST(t), BLOWS)`, `burstCam` |
| boyDraw | 5.5 | P.2 the boy at full draw, the string let go (0.8 s) | clip 15 `draw`, film 11.5-12.3 (`archerShot` `draw` lens) | archery (the archer's shot, ARCHERY S2), camera-shots S13 | `boyScene`, `SEQ` |
| boyHit | 6.3 | the arrow arrives in the leading End-Walker, who recoils and falls (0.7 s) | clip 15 `hit`, film 14.89-15.59 (`archerShot` `hit` lens) | archery, body-acting (the hit) | `boyScene`, `leaderAt` |
| fire | 7.0 | P.3 fire arrows arc over the battlements onto the burning roofs (1.1 s) | clip 15 `skyFire` (its lens; its fire arrows, `AR.flightArc`, the flame on each arrow) | archery (fire arrows), magic-vfx (the game's fire) | `arrowOf`, `skyFire` |
| emperor | 8.1 | P.4 Aurelian at the parapet, crying (1.5 s of the 4.3 s `k-help-2`, which runs on over the next two shots) | clip 15 `emperor`, film 37.43-38.93 (`framed` lens, his hands on the parapet, `G.perform`) | arm-gestures (hands on a point), facial-acting (alarm), camera-shots (`frameFor` front) | `emperorAt`, `framedEmp`, `faceScript` |
| sweep | 9.6 | P.5 Vex-Ahl's blade into the two raised shields; the men hurled back (1.4 s) | clip 17 `sweep`, film 30.8+ (E.SWEEP -0.45 .. +0.95; the side-on lens from the west) | sword-fight (S6 the low sweep), camera-shots (cut on action) | `FX.sweepTwoBoards` (`SWEEP`), `sweepCam` |
| shatter | 11.0 | P.6 Bram's shield shatters under the overhead blow (1.3 s) | clip 17 `overhead`, film T_BREAK -0.5 .. +0.8 (`DUEL`, `pairCam`, `sets.board`) | sword-fight (S8 the overhead blow; the shield's burst), camera-shots | `makeDuel`, `overCam`, `sets.board` |
| black | 12.3 | P.7 black, the ringing dies away (1.0 s) | the overlay | none | `overlay` |
| title | 13.3 | the title card with the main theme (3.4 s; the card holds 3.0 s from 13.45) | clip 1's card text | none | `overlay` |

- Sound: the logo has the skill's own soundtrack (`studioLogoSoundtrack(4.0)`, summed over the first 4.25 s of the mix); each hook brings its own clip's takes (`sfx-c16-burst`, `sfx-c15r4-draw/loose/thock/fire`, `sfx-c17-sweep/shatter`) and the voice `k-help-2` (young-emperor, Achird) from clip 15's own recording. The music is the `strings` recipe (no recorded theme exists). No narrator.
- The Great Beacon's basin and pillar are hidden: it is not lit yet in the story's order.
- Left out of the hooks (they are in the source clips): the five thrown men of P.1 (clip 16), the horde behind the leading End-Walker (clip 15), the sergeant and the other men of the line (clip 17).
