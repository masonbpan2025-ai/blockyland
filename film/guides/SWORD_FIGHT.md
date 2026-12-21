# Sword fights

How two figures in a Blockyland film fight with swords (and a shield) so that every blow is right when the film is
paused. **A sword fight is swings**: cuts in every direction that land on the other man's blade or on his board, or
that he gets out of the way of; a thrust is rare and never at a board. **A cut is not a point**: it meets with the
middle of its blade, edge-first, and goes on through. **A blade that reaches a man puts him down where he stands**; a
blade throws nobody. The feet step, the trunk turns, the blade meets what it strikes, the struck body waits for it and
answers. The tools are `src/cinema/cineSwordFight.js` on `cineActing.js`; the test is `skilltest-sword-fight.html`.
**Read the user's review of 2026-11-27 and "Known limits" first**: the skill had one review (2026-11-26, "not yet"), a
fix round no critic read, the user's rejection of how its swords were used, and a third round (2026-11-27) that
nobody but its builder has looked at. Everything about blades is in this guide.

This guide starts where the foundations stop and does not repeat them:

| For | Read | Its tools |
| --- | --- | --- |
| a pose, a reach, an elbow, a held blade against the forearm, landings, leaps, idles | `BODY_ACTING.md` | `cineActing.js`: `reach`, `posesFor`, `holdBlade`, `gripAtGuard`, `idle`, `leap`, `resolve` |
| the lens: sizes, a blow's orbit, the kick on a contact, the hit-stop, pace, a whip | `CAMERA_SHOTS.md` | `cineCamera.js`: `impactCam`, `hitStop`, `blowOrbit`, `frameFor`, `framedShot`, `pushIn`, `whipIn`, `smearOf` |
| light for a close shot | `CINEMATIC_LOOK.md` ("Which look to use today") | `cineLook.js`: `createLookRig`, `rig.shots` |
| a face that acts | `FACIAL_ACTING.md` | `cineFaceAct.js`: `replacePaintedFace`, `faceScript` |
| a figure's paint and plates | `CHARACTER_SURFACE.md` | `cineFigureSurface.js`: `mosaic`, `surfaceFigure`, the pieces |
| a swing, a dodge, a kick, going down where one stands, the two tempos (any body, not only one with a sword) | `BODY_ACTING.md`, "A cut is not a point" and the sections after it | `cineActing.js`: `swing`, `chain`, `dodge`, `kick`, `collapse`, `wounded` |
| super-powered fighters, blasts, auras; nothing through anything solid (not for blades: everything about swords is here) | `FIGHT_SCENES.md` | `cineFight.js`, `cineAura.js` |

## The user's words (the standard for every blow)

On elbows (2026-11-26):

> "the characters in BODY_ACTING is still stiff, especially the elbow part ... the character's arm movemeng is much
> smoother and the elbow part is sometimes bent and sometimes straight. However in the BODY_ACTING test, almost all
> character's elbow is always bent at the same degree all time ... when the soldier lift up the arm and poit the sword
> to sky, his elbow should definitely be straight ... when the soldier thrust out his sword, the sword is straight out
> but the elbow is still bent. That looks really weird"

On the sword in the hand (2026-11-26):

> "the sword didn't move very well with the body and the arm of the solider and the physics didn't make good sense
> ... the arm is pointing up but the sword is tilted side ways as if the sword is going to fall out of the hand of the
> solider. Study carefully how the pillager swing his sword in outputs\references\pillager-invasion\frames30\sec_3{5|6}.jpg
> and show a similar sword swing move"

On armies in a melee (episode 2): "they are just standing there waving their arms". On weapons: "We have axe in the
game, why you don't use it?" (section 8 is the check that came of those two.)

The one review of this skill, on blows whose arms and blades were right (2026-11-26): "the blades do not meet what
they hit, the fight is filmed small and side-on with no faces, and the pair is out of focus." Rules 4, 7, 10 and 11
and sections 4 and 6 came of it.

## The user's review of 2026-11-27, and the rules that came of it (round 03)

The user watched a melee built on this skill and rejected how its swords were used. Word for word (the note in full,
in git: `film/guides/tests/SWORD_FIGHT/user-notes/round-03.md`; its five screenshots:
`outputs/skill-tests/sword-fight/round-03/user/`):

> "it make sense if a strong hit on the shield with weapon knock the person fly away like here, but it doesn't make
> sense that a sword hit a person and still knock the person fly away. There is too many thrust in sword fight and
> many posture doesn't make sense. If a thrust actually hit a person, the person should be down instead of keep
> fighting. Using a thrust to hit a shield also doesn't make sense. In a sword fight it is much more common to swing
> a sword and hit a shield or enemy's sword blocking the swing, rather than using thrust. The body movement of the
> sword fighters also lacks variety. I will give you two reference that should be used as good examples for sword
> fight ... 1. outputs\references\herobrine-revenge, from 0:01:55 to 0:02:20 is a great exampel for group sword fight.
> Notice how swing is much more common than thrust, and how much variety there is in body movement and how dodge
> works and how body position change when the sword is used, and how foot may also be used in the fight; 2.
> references\herobrine-vs-steve, from 0:01:00 to 0:01:15. Note that at the end Herobrine cut a big wound on Steve.
> For a regular soldier, this person should be down and not fighting any more. Fighting can only continue if the
> figure is a hero in the story and is supposed to be especially strong based on the story setup"

What "variety" asks of every fight (as `AGENTS.md` put it from 2026-11-27 to 2026-12-04): **bodies vary and every
posture makes sense.** Dodges (a duck under a cut, a lean, a sidestep, a jump back), turns, crouches, changes of level
and of side, a foot used (a kick, a trip), the body moving with the sword. No two exchanges alike, and no pose a real
fighter could not be in.

A critic read both fights at 30 frames a second, every action by frame
(`outputs/skill-tests/sword-fight/round-03/critic/REFERENCE-STUDY.md`; HR = herobrine-revenge, HS =
herobrine-vs-steve), and held the two sword tests against them (`.../critic/REVIEW.md`). Round 03 is the rework. Its
rules stand OVER everything older in this guide (which rules below they replace is said at each).

### What a blow does (`whatBlowDoes`; the review's section 2.1)

| Blow | On a blade or a haft | On a board | In a regular soldier's body | In a hero's body |
| --- | --- | --- | --- | --- |
| **A cut** (any swing) | stopped on the middle of the blade, slid into a bind (3-19 frames) or carried past; the defender's knees give 20-40 degrees; nobody is moved more than a step | the MIDDLE of the blade lies across the board's face (never its point); it comes off or is pressed; the bearer is driven 0.3-0.5 m. A **heavy** blow (weight 3: from a leap, an axe) may knock him over where he stands or **throw** him 1-2 body heights | it goes on **through** (90-180 degrees more) and he goes **down where he stands**: `fold`, `knees`, `side`, `back` (`cineActing.collapse`). **Never in the air. He does not strike or parry again** | shown hurt for 20 frames at least (`cineActing.wounded`), then he fights on. `hero: true` on the blow or `fig.userData.hero`: the story has set him up as especially strong |
| **A thrust** (rare: 3 in 52 blade blows of the references) | swept up by a rising blade (HR 2:18.067) or caught on an upright one (HS 1:04.667) | **never**: `whatBlowDoes` throws, the audit names `thrust-on-board` | down where he stands | as a cut |
| **A kick, a bash, a shove, a tackle** | - | a bash or a kick may drive or throw him | **these are what move a man**: driven a metre, or thrown 1-2 body heights, in the air 6 frames after the contact (HR 2:19.267-.567) | the same, and he rises |

In the references a blade reached four regular fighters and all four went down where they stood within 3-14 frames;
none was thrown; none fought on. The only men thrown were kicked or tackled.

### A cut is not a point (the rule that was missing)

The first two rounds applied two rules written for a sword held still ("the arm straight ... at a blow landed", "the
blade on the forearm's line when the fist stops") to cuts, and stood the POINT of every cut on what it struck: 17 of
the melee's 22 sword blows arrived within 30 degrees of the line between the men, and two of the user's five
screenshots are that picture. The critic measured eleven reference cuts on native frames: **in none is the point on
what the cut strikes.** The full table is `BODY_ACTING.md`, "A cut is not a point"; for a sword:

| | A POINT (the thrust; a levelled blade; a salute) | A CUT (overhead, diagonal, level, low, rising, backhand) |
| --- | --- | --- |
| The arm | straight, the blade in the forearm's line on the frame the fist stops (the notes of 2026-11-26) | at the contact: straight with the blade in its line (a long cut), or bent 45-70 with the blade laid across (a close cut); at the finish: long, pointing away from the man |
| What meets | the point | the **middle third** of the blade (0.3-0.7 from the guard); the point 0.3-0.6 of a blade beyond |
| How | along the blade's own line | **edge-first**, after a sweep of 45-150 degrees in the two frames before |
| After | held on the aim | through a body (90-180 degrees more, never held in him); stopped or slid on a blade; laid across a board, then off it |
| Stood by | `standFor` (the point brought in from afar) | **`standCut`** (the middle of the blade on his body, across his board, or on his blade) |

### The counts: the references, round 02, and the test now

| | Group fight (HR, 25 s) | Duel (HS, 15 s) | Round 02's test (26.6 s) | **The test now** (26.6 s) |
| --- | --- | --- | --- | --- |
| Swings | 28 | ~21 | 6 | **11**, in seven planes (diagonal, level, backhand, overhead, rising; close: diagonal, low, level) |
| Thrusts (share of blade blows) | 2 (7%) | 1 (5%) | 2 (25%) | **1 (8%)**, swept up by a rising blade |
| Cuts whose point lands on what they hit | 0 of 10 read | 0 | 2 of the 3 on a guard | **0** (every cut that meets something meets at 0.43-0.62 of its blade) |
| Meets a blade | 16 (57%) | 13 (60%) | 1 of 9 | **5** of 12 blade blows; with the board, 7 of 11 swings (64%) |
| Meets a board | no shields | no shields | 2 | **3**, each laid across it |
| Meets the air | 6 + 1 thrust | 4 | 2 | **3** (a pace back, a lean, a duck) |
| A blade in a body | 5 (4 men) | 1 | 3 | **1** |
| ... down where he stands | 4 of 4 | (the hero) | 0 | **1 of 1**: folds, his sword out of his hand, never in the air, 0.3 of his height from where he stood |
| ... thrown through the air | 0 | 0 | 1 (2.2 m) | **0** |
| ... fights on | 0 regulars | 1 (the hero, shown wounded) | 2 | **0** |
| Thrown by a kick / a board | 1 / - | 1 / - | 0 | **1** by the kick (2.6 m, 1.2 of his height); the heavy blow on the board puts its bearer on his back where he stood |
| Dodges | 5 | 4 | 2 | **3**, three kinds |
| Parries by kind | high, hanging, low, upright, rising, haft, rescue | low, upright | 1 (a bind) | **5**: upright, low, hanging, high, rising |
| Binds | 6 (6-19 frames) | 4 (3-8) | 1 (20) | **1** (9 frames, thrown off) |
| Distinct shapes at a contact | 18 in 28 | 12 | ~6 (one lunge on 7 of 9) | **13** in 14 |
| Contact to contact in an exchange | 4-16 frames | 2-8 in bursts | 9-30 | **7, 7** in the clash run; 14-20 elsewhere |
| A foot used | a flying kick | a kick | none | **a kick** |
| Hit-stops / slow motion | none / none | none / 15 frames on the wound | 2 blows of 2 frames / none | **none / 15 frames at a fifth** on the cut that decides |

(The test's column is made from its own data by `outputs/skill-tests/sword-fight/round-03/tools/blows.mjs`:
`.../round-03/checks/blows.md`.)

## Known limits after round 03 (2026-11-27: read first; no critic has read the round)

By what a viewer sees first:

1. **Nobody but the builder has looked at it**, and he looked at stills. The user's look at the Theater bundle
   decides.
2. **The fighters are close and low, and a blade laid across lies across the line of the fight.** A cut that meets
   with the middle of its blade is made half a blade nearer than one that touches with its point, and every `swing()`
   sinks into a lunge: at most contacts the two bodies are 1.3-2.2 m apart with their heads at 0.55 of standing. The
   references' fighters stand up between blows, lean and travel. A blade LAID ACROSS a board (`close: true`) points
   across the line between the two men: of the test's two such blows **the cut on the board at 11.67 s is edge-on to
   the lens and cannot be made out** (seven lenses were drawn on the film page: a left-hander's blade points away from
   the fight's side, his back or forearm is in front of it from his end, his head is over it from above), and **the
   sweep on the lowered board at 12.80 s is the blow that shows a blade on a board**, from a high lens over it, with
   the top of the bearer's hat a quarter of the picture. The side two-shot of the cut at 11.67 stands 6.2 m off so that
   the attacker's head and whole wind-up are inside it: the men are 0.5-0.6 of the picture's height there. The shot
   after it (the level cut he leans out of, 12.00-12.53) stands 6.8 m off and 32 degrees toward the raider's end so that
   his whole raised sword is inside it on every frame as he leans back (at 5 m its top third was out of the picture on every captured frame from 12.13 to the cut): the
   men are about 0.45 of the picture's height, and for 4 frames the nearer man stands over the other's side. A raised
   sword sets the lens of the whole shot, not of its contact frame (limit 7).
2b. **The end of the test (22.2-25.0 s) was restaged twice** (the user's note is about it). A cut laid across the
   chest in passing could not be seen from the fight's side at all; the man who folded forward folded INTO the winner.
   It is now a LONG level cut out of the duck (broadside to a side lens: level on his chest on the paused frame,
   22.40 s) and a fall onto the back, away from the winner. Still short in it: the blade's own pass through him is the
   two frames before the slow motion (22.40, 22.43), and through the slow motion the winner's blade is behind his own
   body; the man who is cut goes a step back before he is down (0.95 m: the user's "down" may want him on the spot);
   the raider stands open, arms spread, for 8 frames before the cut (22.17-22.40). (The slow motion's lens eases out
   from its last frame to hold him as he lands: held still, it lost his upper body for 5 frames.)
3. **A close cut is driven, not swung, in its last frame.** A blade laid across a board or a chest (`close: true`)
   comes over the top in the two frames before and is pushed in by the fist and the body on the last: right on the
   paused contact frame, and it has no blade-length fan of smear on that frame as a long cut has.
4. **A winner who goes on after a cut steps; and a turn is the short way round.** Balin stands through the slow
   motion and then goes 2.3 m in 18 frames to stand over the man (`footwork` steps him when the mark's speed is one a
   man can step: his second build's pass, 2.5 m in 7 frames in a held pose, was a glide). `cineSwordFight.facing()`
   can return a negative angle: the third build's "- 2 * PI" after it turned him 437 degrees over the fallen man. Take
   the angle nearest the one he turns from.
5. **Feet.** On about 50 of the test's 800 frames both soles of a standing fighter move over a centimetre: 10-26 cm a
   frame where a body is driven by a bash, reels back cut, or steps on fast, 1-6 cm elsewhere. `cineActing.leap`'s
   take-off glide (4 frames) is as it was. (The kick's standing foot was 7 cm IN the ground for two frames in the first
   bundle: `BODY_ACTING.md`, round 07's limit 4, and what the test does about it.)
6. **The man who is cut lets go of his sword 2 frames after the blow** (the references: 4-8), 6 film frames into the
   slow motion, so that the slow motion shows it leave; it falls on `cineActing.dropPath` and lies level.
   **`cineActing.collapse` gives a time for letting go (`fn.release`) for a fold only**: for a fall onto the back the
   film must say when (the test: `LET_GO`); "nothing minus two frames" hid the raider's sword from the film's first
   frame.
7. **Exchanges are in two-shots written by hand** (the test's `pair()`); there is no `twoShot` helper and no check
   that both faces are within 60 degrees of the lens, or that a lens sees the blow at all. **A lens is drawn on the
   film's own figures before it is built** (the film's `window.pilot.tryLens` and
   `outputs/skill-tests/sword-fight/round-03/tools/lens-probe.mjs`: one page load, a still for every lens and time of
   a plan): tried only on the study's box figures, the second build's lenses cut off a head and filmed a huddle.
   **And every frame of the shot is looked at, not the contact frame**: a lens that was right at the contact cut off
   the attacker's head through his wind-up (the fourth build, 11.2-11.6 s) and a third of his raised sword (the lens
   after it); `outputs/skill-tests/sword-fight/round-03/tools/in-frame.mjs` gives, without a browser, how high each
   head, sword tip and foot comes in the picture through a whole shot on the study's figures (keep 0.3 of the
   half-frame clear: the film's figures are bigger). Through the bind (8.03-8.33 s) Balin's face is behind the arms
   from every lens tried.
8. **One raider's two descending cuts 1.4 s apart have the same shape** (the diagonal at 6.67 s and the overhead at
   8.03 s: the audit REPORTS `same-shape`; it does not refuse).
9. **No hero has been filmed** (`wounded()`, `hero: true`, the audit's `hero-unhurt`): both fighters of the test are
   regular soldiers.
10. **Not built**: the drop and roll, the jump over a sweep, the hop back, the spin cut, the tackle; a cut that slides
    down a blade into a bind (a bind here is a parried cut held, then thrown off or borne down); ways out of a bind
    other than `throwOff` and `bearDown`; a rescue parry by a third man; axes (`swing()` reads what is held by its
    middle, which is wrong for an axe's head).
11. **`standCut`, `contact`, `measureCut` and the audit measure boxes and a blade's line, not the picture**: a body
    is three boxes 5 cm inside what is drawn, a board is its outline and outer face, a blade is a line. Look at every
    frame of every blow.
11b. **The audit does not measure how near a dodged or parried blade passes.** In the first bundle the rising cut
    Balin steps back from passed 8 cm from his head and the thrust's point was 7 cm from the raider's chest when his
    blade met it: clean to every check, and ON the man in the side two-shot. Measure it
    (`outputs/skill-tests/sword-fight/round-03/tools/gaps.mjs` prints it frame by frame) and keep a dodged blade 25 cm
    or more from the body in the lens's own view: make the cut from a quarter metre further off (it would still have
    reached the man who stood there).
11c. **Held things graze their holders** (`check-film-grips`: 23 stretches in the test's fourth build, whose poses the fifth has (22 in its first; round 02's film: 11), 2-9 cm deep). What put a
    blade through its holder where a lens saw it, and what the test does: a kick's bare arms (the sword arm is given
    its guard), a thrown and lying body's folded sword arm (flung out, the blade in its line), a leap's air pose (the
    blade laid back level, as on the landing), a close cut's own follow-through (`BODY_ACTING.md`, round 07's limit
    4b). `outputs/skill-tests/sword-fight/round-03/tools/grips-proxy.mjs` finds such poses on the study's figures
    without a browser; it is not the check (the film's figures have other boxes).
11d. **Light that is not the scene's**: under the `natural` look the default steel of `createMinecraftSword`
    (metalness 0.32, roughness 0.36) and the metal rim of `createMinecraftShield` (0.45-0.62 / 0.36-0.48) mirror a low
    sun as a white bar with a halo for 3-6 frames. The test gives its own swords and its board's rim a duller steel
    (`createMinecraftSword(..., { metalness: .26, roughness: .62 })`, and the rim's materials cloned and set the
    same): no halo, the blade's pixels can be made out, and a flat that faces the sun is still the brightest thing in
    the picture. It is the film's own knob: the kit does not do it, no light is moved and the look is untouched. The
    kit's older impact ring (`createRing`) still draws a ring of light a metre across on the heavy blow (18.03 s);
    the references flash at the point of contact and draw no ring.
11e. **The test is drawn with compact figures in the Theater** (`compactCast` in `src/cinema/cineCompact.js`): played
    there, its 28 shots went from a median of 28 to 32 frames a second on an Iris Xe laptop, and 5 shots still play
    under 30 (27.7 the slowest). One figure is over the Theater's budget of 60 draw calls (61-69 in the 9 shots while
    his board is whole, 47-52 elsewhere): the film keeps the board as its own meshes (`userData.compact = false`: 17
    draws while it is shown). Taking the board into the compact figure was tried and is worse: `cineCompact` collapses
    a hidden piece but still draws its runs, so the board cost 12 draws in EVERY shot and the figure was over in 23 of
    28. A film with a duel calls `compactCast` before it mounts, and for a big prop hidden for much of the film (a board
    that breaks, a sword that is dropped) passes `skipHidden: true` (`compactCast(cast, { rig, skipHidden: true })`,
    added to `cineCompact.js` on 2026-11-27: a hidden piece's runs are not drawn) or keeps that prop as its own meshes;
    `userData.compact = false` also for a piece whose picture or shape changes. The test does not use `skipHidden` yet.
11f. **The board in the man it bashed** (2026-12-16, the scout's INTO, `film/scripts/grip-sweep.mjs`): gathering for the kick
    on the kit's own place (0.19 of his height behind where he kicks from), the bearer stepped in while the bashed man was
    still doubled over, and the board he holds up before him went 11-25 cm into the man's chest and head for the 4
    frames before the kick. `createMoves(..., { act3Back: .4 })` has him gather 0.4 m further back and come in onto the
    kick; the sword-fight, army-rush-battle, hammer-anvil and alliance-rush tests pass it (the kit's default is as the test
    was closed, for the episodes that play it). What is left is the kick's own reach, 8-11 cm of the kicked man's sword
    hand on the kicker in the 3 frames before the sole lands: declared with the kick (`pilot.solidsAllow`, from 0.1 s
    before it to 0.2 s after).
12. **`cineMelee.js` (several fighters at once) has not been moved onto any of this**: it still builds on the kit's
    older entry points (`kit.blows.cut` / `rise` / `overhead`, `kit.takes`, `knockdown` for a cut), which are kept so
    that it loads and are the picture the user rejected. Do not build on them (`kit.deprecated` lists them).

## Known limits of rounds 01 and 02 (2026-11-26), and what round 03 did to each

**What round 03 changed in this list**: 2 (a blade arrives point-first) is the rule it was built to end: gone from the
test (0 cuts meet past 0.7 of the blade). 4 (the thrown man) is gone with the throw: nobody is thrown by a blade. 5:
the raider's point is out of the ground on the landing (17.43 s); the top of the great blow is filmed as it was. 7: the
bind and the parries now have references (HR 1:57.4, 2:03.3; five parries by kind); the bash still has none. 8:
`contact` now measures a blade against a blade and says where along the blade a meeting is. 14: no hit-stop is left.
1 is half answered (exchanges are in two-shots; one blow is still over a shoulder). 3, 6, 9-13 and 15-17 stand.

The skill had its one review against the references (round 01, 2026-11-26: **not yet**, 2 blockers, 8 majors, 8
minors: `outputs/skill-tests/sword-fight/round-01/critic/REVIEW.md`) and one fix round the same day, **which no critic
read** (the user's rule of one review: the user's own look at the Theater bundle decides). What each finding became,
in the critic's own measures, and the frames: `outputs/skill-tests/sword-fight/round-02/DELIVERY.md`. The two blockers
(a sword through a shield; blows that stopped in the air) are gone by the numbers and on the frames. What is still
short, by what a viewer sees first:

1. **A blow is filmed past the attacker's sword shoulder: the attacker is a back.** The struck man's face is 36-50
   degrees from the lens and he is 62-69% of the frame's height; the man who strikes fills the near third of the
   frame from behind and has no face. Both faces at once need the fighters cheated out to the lens, which nothing
   here does. A blocky face reads within about 50 degrees of the lens: a profile wide shows none.
2. **A blade arrives point-first.** The kit's cut ends on a long arm toward the other man with the blade on the
   forearm's line, so a cut "onto" a board touches it with its point, like a thrust, and the great blow of Act IV ends
   level at chest height on two straight arms: a sword held against a shield, not driven down onto it. A blade lying
   across a board's face (the reference: an axe's head on a shield) needs a blow whose blade ends across the line of
   attack; the kit has none. From the lens behind the attacker a cut to the chest also crosses the struck man's face
   on the contact frame.
3. **Theater draws no motion blur.** Paused inside a strike the arm is sharp and 0.6-1.1 m from where it was a frame
   before. The smear (`createSweep`) covers the blade only, and is faint against a pale sky. A shot that carries
   `smear` (the whip into the bash, the lens going with the fallen man) is drawn as five ghosts on its fast frames,
   not as a blur, and on every fast frame of the shot unless the smear is given the whip's frames only (section 6).
   The test's bundle as built at 21:07 on 2026-11-26 was not, and drew the contact frames of the bash and of the last
   cut and nine frames of Act IV's one shot as multiple exposures; the lead rebuilt it at 22:44 from the source with
   the smear windowed to the whip, and those frames are single and sharp in it (looked at: 12.60, 17.00, 22.43 s).
4. **The man who is thrown** flies flat as a plank on one shape of fall (onto his back, his head away from the
   blow), stays down, and lies with his sword where his hand had it (`check-film-grips` finds it in his own arm:
   `knockdown` poses the body, not the sword hand).
5. **The top of the great blow** (17.6-18.0 s) is a profile wide in which the lens sees 36-42% of the raised blade
   and the fighters are 36-40% of the frame. The leap's own rise (`cineActing.leap`) puts
   the raider's point 25-43 cm under the ground for two frames (17.43-17.47 s).
6. **Act I is as round 01 left it**: under the swing the body is square to the lens and upright, the free arm level
   for 12 frames, and the downstroke points the blade at the lens.
7. **The bind, the parry, the bash and the block have no reference** (neither film shows two blades held against
   each other or a shield bash). The bind is filmed in the two-shot from the raider's end with the crossed blades
   between the lens and Balin; it has no close shot that works.
8. **`standFor`, `contact` and `auditBlows` measure a figure's core, not the picture**: chest, hips and head as boxes
   5 cm inside what is drawn, hands as balls of 12 cm. They know no forearm, no leg and no blade against a blade (a
   bind is still `bindPoses`), they aim by turning the attacker and cannot change a height (`lands: false`: aim the
   blow with `kit.aimed`), and they cannot see a contact the lens hides, a face, a spark or dust. Every frame of
   every blow is still drawn and looked at. And the probes of this skill run on box figures, which no director breathes:
   ask `window.pilot.checkBlows()` of the film itself as well, with one shutter sample a frame (section 8).
9. **The marks are found three times at load** (`settle` in the test's moves file: a planted foot holds a hip a few
   centimetres from its stance). That loop and the test's `script()` are some 40 lines a second duel would copy, and
   they cost the test about 12 s of loading (29 s to play, where round 01 took 14).
10. **A fight's two-shot is sharp from front to back.** The look's lens has no setting for two subjects (it focuses
    on one point and opens until the far background is soft, which takes both fighters out of focus), so the test's
    blow shots carry their own lens at f/7: both men sharp, and the wall 15 m behind them nearly sharp too.
11. **The test still fails two film checks.** `check-film-grips`: 11 held things in their holders (15 before the fix
    round): a sword carried behind a board 9 cm in its holder's forearm through most of two acts (the kit's `braced`,
    `high`, `crushed`), the fallen man's sword in his own arm, a sword in an arm in the leap's tuck, the board in its
    bearer's forearm for a fifth of a second after the bash, guard corners 2-3 cm in a forearm. The film's lenses hide
    most of them; the Theater's 3D Orbit finds them all. `check-film-solids`: 2 (14 before): the fallen man's blade in
    the ground on the frame he lands.
    `check-film-motion` is clean. The film checks that had not run on the final film when the round was handed over
    are named in its delivery.
    **Five more checks reported after the round was handed over** (22:40-23:20, on the final source; the lead's note):
    `check-film-outfits` finds two actors with flickering layers: the acting face's whites and brows lie 0.0-0.1 mm
    from the face under them on Balin and the raider (they can flicker as a head turns; not fixed).
    `check-film-crowdcam`: one shot, "V: the man on the ground" (23.7 s), has something within 2.2 m over 38% of the
    frame. `check-film-camera`: 30 findings, among them a hit-stop of 1 frame on the last cut where it wants 3-4, the
    fallen man's head 33% out of the picture at 23.67 s and the back of a head at 25.07 s. `check-film-acting`: 13,
    among them the cut he slips at 22.13 s with 26% of the blade toward the lens. `check-film-weapons`: clean. Their
    output: `outputs/skill-tests/sword-fight/round-02/checks/`.
12. **Both soles of a fighter move on a few frames** (8 of the test's 800, up to 10 cm, where a body is driven faster
    than a foot can follow), and `cineActing.leap`'s take-off crouch glides for 5 frames.
13. **`footwork` knows no ground**: flat ground only. **Axes are not in the skill**: an axe strikes with its head,
    and `reach()`, `contact` and the smear read a blade's line and its point.
14. **A hit-stop of 2 frames on two blows**; the references have none.
15. **The older engine is fitted, not replaced** (`fitStrike`, section 9), and no episode uses any of this.
16. **Nobody has listened to the sound.**
17. **Two ways to write a turn of the hand exist**: `cineActing.act()`'s `cock` beat, and `keepBlade` over a `phrase`
    here. A move is written in one or the other.

## 1. What the references show, in numbers

Read at 30 fps, frame by frame, in `outputs/skill-tests/sword-fight/round-01/REFERENCE.md` (the strips are beside
it). PI is `outputs/references/pillager-invasion`; FR is `outputs/references/fight-reference`.

| What | Reference | Frames |
| --- | --- | --- |
| A thrust | wind-up 3 (the trunk bows 45 and turns, the elbow folds to 90, the blade already level at the target), strike 3 (the fist travels 0.8 m), held 8-10 on a straight arm with the blade its continuation (0-5 degrees off); the struck man's sword arm thrown up on the contact frame, his trunk bent back 20, his feet still on the ground | FR 10:07.13-10:07.63 |
| ... in a close shot | the same thrust held 18 frames, her brows down and her eyes on him throughout, the lens pushing in | FR 10:07.9-10:08.5 |
| A cut | the trunk turned away 60-70 with the sword low behind on a long arm (3 frames); strike 3, the blade a fan of its own colour 90 degrees wide; **the blade goes on** to the far side for 4 frames and ends on a long level arm; held 12; the struck man on the ground 1.5 m away 8 frames after the contact | FR 6:49.77-6:50.5 |
| A great two-handed blow onto a shield | up in 4, held at the top 5 with the weapon turning 35 degrees across the two straight arms, down in 3 (the hips drop and the trunk pitches 40 before the blade is half way), **pressed 10** at full stretch with the weapon within 15 degrees of the arms; the shield man bent back and pushed 0.3 m; the shield in pieces 11-13 frames after the contact | PI shot 19, f 1184-1209 |
| The entry before it | a leap (8 frames seen), a skid of 8 in one deep lunge with both arms long, a rise of 7 turning away, 6 more turning back into a guard: 31 frames from touchdown to the strike | PI shot 19, f 1154-1193 |
| A leap and a slam | arms wide 6, up 4, cocked back 4, down 3; a white ring one body-height across on the contact frame, growing 0.6 of a height a frame for 3 frames; the cut 3 frames after | PI shot 18, f 1134-1153 |
| One swing with no opponent | the sword at his side 11 frames; the arm out through the side and up in 5 with the blade hanging 50-90 degrees behind it; the fist stops beside the head and the hand turns the blade over at 12-18 degrees a frame for 5; held 4; out 3; down into both hands in 1; a crouch over it 4; away | PI shot 16, f 1030-1067 |
| A sword raised to a guard | level to upright in 8 frames, 5-15 degrees a frame, the fist rising only from hip to chest | FR 10:50.27-10:50.53 |
| The fist on the sword | under the guard, the pommel showing behind it | FR 10:07.23; PI f 1041 |
| A body thrown down | the ground broken on the landing frame (a bare patch 2-3 body-widths across, 60-80 clods thrown low to 2 m in 10 frames, the patch there for every later shot); it lies 10 frames, is on hands and knees in 6, on its feet in 6 more | FR 10:03.23-10:03.97, 10:06.5 |
| The lens | at the knees or lower (0.2-0.8 m); the pair in profile at 45-60% of the frame for the blow, 80% and over for the hold; never still; never a cut between a wind-up and its contact: the cut or the whip comes in the hold; 0.6-0.8 s a blow when blows follow each other, 1.3-2.1 s for a set piece | all |
| What is not there | a freeze frame (what reads as a stop is the hold: the bodies stop, the lens does not); a ring on a parry or a thrust; an exchange longer than two blows; a blade-on-blade bind; a shield bash | all |

## 1b. Round 03's rules (they stand over rules 2, 3, 4, 5, 7, 10 and 11 of section 2)

R1. **Swings, not thrusts.** At most one blade blow in seven is a thrust (the references: 6%; the audit refuses over
    15%), and never at a board. The swings are in different planes: `kit.cuts.overhead`, `diagonal`, `diagonalBack`,
    `level`, `backhand`, `low`, `rising`.
R2. **A cut meets with the middle of its blade** (0.3-0.7 from the guard), the point beyond what it meets, **edge-first**
    (60-90 degrees off its own length on the contact frame) after a sweep of 45 degrees and more in the two frames
    before. (Over rules 2 and 3: the straight arm with the blade in its line is a thrust's, a long cut's contact, and
    every cut's finish.)
R3. **Nobody types a mark, and a cut is stood by its middle**: `standCut(attacker, cut, target, { on })`. On a body
    the edge is 5 cm inside the face of his head, chest or hips that it enters by; on a board the blade is LAID on its
    face (the attacker turned until his blade lies in the board's own plane, its middle over the board's middle, the
    point past its edge); on a blade his parry is solved onto the point where the cut's middle is. (Over rule 4's
    `standFor` for cuts; `standFor` is still right for a thrust and a bash.)
R4. **Most swings meet a blade or the board** (40% or more; the references 57-60%), and each parry is of its kind:
    `high` (the blade level over the head, on its forte, the knees giving), `hanging`, `low`, `upright`, `rising`
    (`PARRIES`, `parryPose`). A parry is in place a frame before the blow, holds on the contact frame, then the body
    gives (the trunk back, the knees 20-40 degrees).
R5. **A cut on a body goes through; a cut on a blade or a board is stopped.** Through: 90 degrees and more further
    round four frames later, to a finish on the far side. Stopped on a board: held 2 frames, then the man draws back
    with his arm as it struck (a blade swung back to a guard from a board goes through the board or its bearer).
R6. **What a blow does is the rule's, not the script's** (the table above): `goDown(fig, blow, { kind })` for a man a
    blade has reached (it refuses a hero, a parried cut and a throw), `throwDown(fig, blow, o)` for a man thrown (it
    refuses a blade in a body and a light blow on a board). (Over rule 7's "thrown 2.2 m and down only by the blow that
    ends it" and the older `kit.takes`.)
R7. **A dodge starts by the strike's first frame and is a body action** (`cineActing.dodge`: `step`, `lean`, `turn`,
    `duck`); the cut it avoids is stood for the place where he was (`standCut ... on: 'body'` with his guard), goes
    through, and one dodge in six blade blows at least.
R8. **The man who strikes is on his mark five frames before the contact.** The end of his wind-up is made standing and
    in the strike only his front foot travels, landing with the blow (rule 6, made exact: a mark that travels in
    during the strike slides both soles 17-27 cm on the contact frame).
R9. **Exchanges run**: contacts 4-16 frames apart inside an exchange, each cut out of the last parry (the parry is the
    wind-up), no return to a guard between them; no two neighbouring blows of one man in the same shape.
R10. **No frozen frame on steel; the blow that decides is in slow motion** (`fightTier`, `finisherSlowMo`:
    `CAMERA_SHOTS.md`). **Exchanges in two-shots at knee height, both whole and both sharp** (`twoSharp`); over the
    attacker's shoulder only for the blow that decides and a face under a bind. (Over rules 10 and 11.)

## 2. The rules, by what a paused frame shows

1. **Wind-up 3-9 frames, strike 3, hold 8-18.** `BLOW_FRAMES` has them per blow. The body is half a frame ahead of
   the blade (`BLOW_LEAD`: hips 0.6, chest 0.5): the point is seen to travel for 3 or 4 frames. A thrust's fist goes
   straight (a key half way, on the line); a cut's swings round the shoulder.
2. **The arm is straight on the contact frame and through the hold** (under 15 degrees; the check's limit is 20),
   **folded in the guard and the wind-up** (60 and more). A blow stopped by a bind is the exception: its arm is folded,
   and the film says so (`stopped: true`).
3. **The blade is on the forearm's line when the fist stops on a straight arm** (0 in the kit; the check's limits:
   10 for a thrust, 15 for a blow pressed on a guard). It lags only while the fist travels, and it turns in one
   plane with its edge leading (`keepBlade`).
4. **A blow meets what it is for** (round 02: the review found a sword 45-74 cm through a shield for a whole press and
   three blows that stopped 39-83 cm short in the air, on a film whose check said clean). On the contact frame and on
   every frame of its hold a blade that lands is 0-8 cm inside the body's core; a blade stopped by a board is 0-3 cm
   past its outer face and never more; a bash has the board's face on him; a thrust that is voided stops 15-25 cm short
   of him with nothing of his in front of the point. **Nobody types a mark**: `standFor` stands the pair for each
   blow, `keepOn` keeps the blade there through a press or a hold (section 4), and `auditBlows` names `no-contact`,
   `through-guard` and `early-answer` (section 8).
5. **A cut goes through**: on to a long arm on the far side in 4 frames, then held. A thrust, a bash and a blow onto
   a guard stop and press.
6. **The feet are set before the strike.** The back foot goes to where the lunge will want it during the wind-up; in
   the strike only the front foot travels and it lands with the blow; nothing moves a foot in the hold. Between
   blows the fighters step (`footwork`): a foot is planted or it is in the air, one at a time.
7. **The struck man waits for the blow and then answers it.** Nothing of his moves away in the frames before the
   contact: his last still key is on the contact frame plus one (the hips of a phrase lead by 0.6 of a frame), and
   his mark starts to travel on the contact frame. Then he answers by the kind of blow (`kit.takes`): a thrust folds
   him 20 degrees over the point with both hands coming in, and he stays on the blade until it is drawn out; a bash
   leaves him upright with his head snapped back and his arms wide, and his feet carry him back; a cut turns his
   shoulders the way the blade went, and down. No take bends a trunk back over 25 degrees unless he is falling;
   pushed 0.3 m under a press, 1 m staggering on his feet from a cut or a bash; thrown 2.2 m and down only by the
   blow that ends it.
8. **Nobody waits in a pose.** A guard is an idle with its sword arm carried (`cineActing.idle` with `carry`); the
   check names a fighter whose hands, head and hips are all still for 8 frames. A struck pose goes on moving (a head
   that drops, a knee that gives): give its hold a key every 3-4 frames.
9. **The smear is the blade's own path**, on every strike frame, in the weapon's colour (`createSweep`). A ring
   belongs to a slam (`createRing`), not to a parry or a thrust. **Sparks start where the blade is** (the place
   `contact` gives on the contact frame), and only steel on steel or on a board throws them. Dust is the ground's own
   brown, in clods of 5-15 cm thrown low: a pale dust draws as lit white lumps.
10. **One blow, one shot, cut on the action**: the wind-up, the strike and 8 frames of hold with no cut, 0.7-1.1 s.
    Low (half a metre up), from the side both sword hands are on (a left-handed opponent puts both blades on the
    lens's side: `swordKit(fig, { hand: 'L' })`).
11. **The lens is on the face of the man the blow is for**: past the attacker's sword shoulder, 40-48 degrees round
    from the struck man's front, 3.3-3.7 m from the pair, pushing in 4% a second. In a wide square to the fight
    there are no faces and the pair is a third of the frame (section 6).

## 3. A fighter's kit: `swordKit(fig, { hand, shield, tall, flat })`

```js
import * as S from './cineSwordFight.js';
const KA = S.swordKit(balin, { hand: 'R', shield: true }), KB = S.swordKit(raider, { hand: 'L' });
// KA.guard, .high, .low, .upright, .drawn      guards (folded; a different one for each fighter and each close shot);
//                                              drawn: the sword back high to cut again, the free forearm across the body
// KA.blows.thrust | cut | rise | overhead | bash   { wind, hit, through?, frames, kind }
// KA.aimed('overhead', [right, up, forward])   the same blow with its arm ending straight toward another direction
// KA.takes.thrust | bash | cut | voided        how he takes each kind of blow (rule 7); voided: a thrust he hollows away from
// KA.takes.struck | folded | braced | high | crushed   bent back (the fall's start); folded over; behind the board, the board up, driven under it
// KA.reach('thrust')                           { ahead, up, side } (m): where the point lands from the mark
```

Every pose is solved for that body by `armed()` (= `cineActing.reach` for the arm, then `grip` for the wrist): the
arm from the shoulder, the wrist in the world. Nothing in the module types an elbow or a wrist. `flat` (default
`[1, 0, 0]`, the fighter's own right) is the way the broad face of the blade looks: across the plane of a swing that
goes forward and down, which for a fight filmed from the side is toward the lens. Every pose of a kit holds the blade
the same way round, so no blend rolls it over. A swing out through the side (the single swing of Act I) is written
with `flat: [0, 0, 1]`.

**A blow ends where what it strikes is.** The kit's `overhead` ends level at the waist: under a board held high
(round 01: 15 cm short, then off it). `kit.aimed('overhead', [-.427, .2, .9])` ends on the board. The kit's `rise`
ends at the height of a standing man's throat: at a man who is coming up out of his own cut, `kit.aimed('rise',
[.05, -.15, 1])` ends in his chest. When `standFor` says `lands: false`, the blow passes over or beside what it is
for at every distance: aim the blow or change the other man's pose, not the marks.

Mount the sword with the fist under the guard: `A.gripAtGuard(fig.props.weapon)` after `createMinecraftSword`, and
`ironFigure.wristFists(fig)` so the fist block turns with the wrist (both from `body-acting` round 06).

### Added in round 03: cuts by direction, parries, the ways out of a bind

```js
const KB = S.swordKit(raider, { hand: 'L' }), KA = S.swordKit(balin, { hand: 'R', shield: true });
KB.cuts.diagonal                               // cineActing.swing() for this fighter: { kind: 'cut', plane, wind, mid, hit, through, frames, meet }
KB.cut('overhead', { tall: .9, step: .3 })     // any plane with swing()'s options; cached
KB.cut('diagonal', { close: true, tall: .64, across: 3 })   // laid square across: for a board's face
KA.cut('level', { close: true, tall, across: 8, meetX: -.5 }) // laid across to his left: a cut made in passing a man
KA.parry('high', { point, mark })              // parryPose: his blade put on a point by its middle (standCut does this)
KA.out.throwOff, KB.out.thrown                 // out of a bind: his blade swept up and across; the other man's arm flung wide
KA.out.bearDown, KB.out.borneDown              // ... or the blades pressed down to the hip
KA.out.boardLow, KA.out.boardUp                // the board dropped to a sweep; turned up to a blow from above
KB.deprecated                                  // ['blows.cut', 'blows.rise', 'blows.overhead', 'takes.voided', ...]: kept, not to be built on
```

| Plane (`kit.cut`) | From | The middle of the blade meets at (share of his height) | Use |
| --- | --- | --- | --- |
| `overhead` | over the head, down | 0.98 (0.9 onto a blade held over a head or a board turned up) | onto a guard; from a leap |
| `diagonal` | the sword shoulder, down to the other hip | 0.8 | the commonest cut of the references (9 of 28) |
| `diagonalBack` | the other shoulder | 0.8 | |
| `level` | the sword side, across | 0.62 (a chest); 0.8 a neck; 0.5 a hip | |
| `backhand` | the other side, back across | 0.62 | the return of a level cut: no wind-up of its own |
| `low` | a deep lunge, across at the shins | 0.2 | a sweep at the legs |
| `rising` | low on the sword side, up on a slant | 0.62 | out of a crouch or a blade thrown low |

A cut goes into a script as a blow does (`blowKeys(cut, f, { from, then, stopped })`: `stopped: true` leaves out its far
side), with `leads: A.SWING_LEAD` on the phrase.

## 4. A move written as keys, and a pair stood for it

```js
const keys = [
  { f: 0, pose: liveGuard },                                                    // a pose, or t => pose (an idle)
  ...S.blowKeys(KA.blows.thrust, 96, { from: liveGuard, then: KA.guard, hold: 8 }),   // the contact on frame 96
];
const body = S.keepBlade(balin, S.phrase(balin, keys, { t0, life: S.breath(3, .8) }), spansBetweenEveryTwoKeys); // t => the body as it is played
// the other man's body the same way: theirs = t => pose. Then the pair is stood for the blow, not typed:
const st = S.standFor(balin, body(tHit), raider, { taking: theirs(tHit), mark: { x: 1.7, z: 0 }, ground: GROUND, at: tHit, show });
//   st.attacker { x, z, yaw }, st.target, st.apart, st.turn, st.depth, st.part, st.point, st.lands
const mark = S.markPath([{ f: 0, x: -1.6, z: 0 }, { f: 93, x: st.attacker.x, z: st.attacker.z, yaw: st.turn }], { t0, face: t => [other(t).x, other(t).z] });
const perf = S.footwork(balin, body, mark, { from: t0, to: t1 });               // t => a pose with its own place
const r = A.resolve(balin, { y: GROUND }, perf(t)); D.act(balin, r, t, r.q);
```

- **`standFor(attacker, blow, target, { on, bite, taking, with, stay, mark, line, aim, show, at, ground })`** puts the
  two face to face and brings the one who is stood in from 5 m until the blade first bites `bite`, to a millimetre.
  - `blow`: the attacker's pose on the contact frame (a kit's blow, or the phrase's own pose at the contact time,
    which carries the lead of the hips and the breath); `taking`: the pose the other man is in on that frame.
  - `on: 'body'` (default): into his chest or hips, `bite` 0.05 m. `on: 'board'`: onto the outer face of the board on
    his arm, `bite` 0.015. `with: 'board'`: a bash, the attacker's own board onto him (hands and head count),
    `bite` 0. A `bite` under 0 stops short: `-.2` for a thrust that is voided.
  - `stay: 'target'` (default) or `'attacker'`: who stands on `mark`; the other is stood. `line`: the way from the
    attacker to the target (default `[1, 0]`).
  - **It aims by turning the attacker** (`st.turn`, radians). Two fighters who face each other's marks keep the sword
    arm 0.17 m to one side whatever the marks are, and a chest's core is 0.2 m to each side: unaimed, a thrust grazes
    and a cut passes beside. In a `markPath` with `face`, a key's own `yaw` is that offset: `{ f, x, z, yaw: st.turn }`.
  - `show: (fig, pose, mark) => ...`: how a figure is posed. A film whose director turns a held blade out of its
    holder's body (ironFigure's last guard) passes its own posing, so what is measured is what is drawn (2 cm).
  - `at`: the film time of the contact frame, handed to `show(fig, pose, mark, at)`: the films' director breathes
    every figure by the clock (`claudeDirector.js` `act()`: `breathe: t + seed`), so a pair is stood as it will be
    posed on that frame. `keepOn` passes each frame's own time.
  - `lands: false`: at no distance and no turn does the blade bite: the blow passes over or beside. Aim the blow
    (`kit.aimed`) or change the pose.
- **`keepOn(attacker, t => blow, target, { taking: t => pose, mark: t => ({ x, z }), from, to, ... })`**: the same,
  for every frame of a span: `[{ t, x, z, yaw, turn, depth, lands }]`, keys for `markPath` with `ease: 'even'`. A
  board pushed back 0.35 m is followed by the blade (`stay: 'target'`: the attacker comes on with it); a man who
  folds over a thrust stays on the point (`stay: 'attacker'`: his mark gives 2-5 cm while his feet stay). Give it the
  `turn` of the stand it continues (`turn: st.turn, aim: false`).
- **Stand a pair by the bodies as they are played, twice more.** A planted foot holds a hip 2-5 cm from where its
  stance has it, so marks found from the keyed poses leave a blade 5 cm short on the contact frame. The test finds
  them three times: from the phrases, then twice from the footwork's own output (`settle(stage, [bodyA, bodyB])` in
  `swordFightMoves.js`: a stage returns its marks and `played: [perfA, perfB]`). After the third the blade is within
  a millimetre of the `bite` asked for on every frame of a press whose board keeps its shape, and within 1.5 cm where
  the board moves under the blade (the test's great blow: 1.4 to 3.0 cm past the face, asked 1.5).
- **`contact(attacker, target, { with, on, parts, hands })`** is the measure under both: `{ depth, part, u, point,
  over }` for the figures as they are posed now. `depth` over 0: inside by that much (a body: to the nearest face of
  the box it is in; a board: past its outer face, inside its outline); under 0: short by that much. A figure's core
  is `bodyBoxes(fig)`: chest, hips and head, each 5 cm inside what is drawn, hands as balls of 12 cm
  (`fig.userData.body` replaces them for another build); a board is `boardOf(shield)`.
- **`phrase`**: key poses at frame numbers (30 fps), each with the easing it arrives by: `'in'` a strike, `'out'`
  an arrival that slows, `'even'` a turn of the hand or a top that travels, `'slow'` an anticipation, `'smooth'`.
- **`blowKeys(blow, f, { from, then, hold, press, frames })`**: wind-up, top, hit on frame `f`, the follow-through of
  a cut, the hold (the body sinks a little further; the arm's keys stay, so the blade keeps its line), the return.
- **`keepBlade(fig, perf, spans)`**: between two keys the blade's line turns on the great circle from one to the
  other and its flat is carried with it. Give it a span for **every** pair of different keys, not only the strikes
  (the test's `script()` helper does): a blend of the wrist's three angles carried a blade through its holder's
  head between a crouch and a guard. A great circle from a point forward-down to a point back-down goes through
  straight down: a blade in the grass. Put a key between them with the blade out to the side.
- **`footwork(fig, perf, mark, { from, to, step, lift, slack, lag })`**: each foot stays planted in the world until
  where it wants to be has begun to move and is `slack` of the body's height away, then steps there in 2-4 frames
  while the other stays down. `perf.steps` lists them (for sound). A body knocked back takes steps of 2-3 frames; a
  foot does not leave a stance that is still held. A mark that travels 0.6 m in 9 frames on an `'in'` ease outruns
  the feet (both soles slide 18 cm): 12 frames, `'smooth'`.
- **`markPath(keys, { face })`**: where a fighter stands and which way he faces (toward the other man, plus a key's
  own `yaw`).
- **`bindPoses(a, b, { point, marks, poses, angle, along })`**: both blades through one world point, crossed in the
  plane of the fight, flat against flat, on folded arms. Solve it at two or three moments of the press (the point
  driven toward one man, then back) and key them. Put the point 0.25-0.3 m to the sword hands' side of the fight's
  line: on the line the blades stand in front of both faces and the leaning head meets its own blade.
- **`knockdown(fig, { at, from, dir, dist, apex, slide, rise, from0 })`**: thrown on a low arc, down in 10 frames, a
  slide, and it stays (or gets up in 22 frames with `rise: {}`). **Give it `from0`: the pose with its own place he
  stood in on the contact frame** (the footwork's output at `at`): he is then exactly there on that frame and
  through a hit-stop, with the blade in him; without it he is already bent back and 38 cm away on the contact frame.
  Throw him the way the blade went and away from the lens (`dir`). `fn.events` are the landing and the skid (dust,
  the scar); `fn.spot` is where it lies.
- **`aimBoard(fig, pose, { normal, up })`**: a shield turned to face the blow, whatever the arm does. Under a press
  keep the board arm as it is and let the man give at the knees: a board that swings while a blade is on it leaves
  the blade (`keepOn` says `lands: false` for those frames, and the attacker stays where he was).
- **`createSweep(scene)`**, **`createRing(scene)`**: the smear and the ring. The film samples the blade's guard and
  point at the last 8 quarter-frames (the fight is a pure function of time) and hands them to `sweep.show(samples)`.

### Added in round 03: `standCut`, `parryPose`, `whatBlowDoes`, `goDown`, `throwDown`, `measureCut`

```js
// on his blade: the pair is stood so that the cut's middle is PARRIES[kind].gap ahead of his mark, and his parry is solved onto it
const st = S.standCut(raider, KB.cuts.diagonal, balin, { on: 'blade', parry: 'upright', mark: balinAt, line: [-1, 0], ground, show });
st.attacker, st.target        // { x, z, yaw, turn }: turn is the yaw as an offset from facing the other (markPath with face)
st.taking                     // Balin's parry pose (st.taking.miss: m his blade passes from the point)
// on his board: LAID on it
S.standCut(raider, KB.cut('diagonal', { close: true, across: 3 }), balin, { on: 'board', taking: KA.takes.braced, mark, line: [-1, 0] });
// on his body: the edge 5 cm in by the face it enters, the middle of the blade level with the middle of the part
S.standCut(balin, KA.cut('level', { tall: .8 }), raider, { on: 'body', parts: ['head', 'chest'], taking: KB.guard, mark, line: [1, 0] });
// what follows, by the rule
const fall = S.goDown(raider, { kind: 'cut', on: 'body', weight: 3 }, { kind: 'fold', at, from: poseAt, mark, dir, ground });   // cineActing.collapse
const flung = S.throwDown(raider, { kind: 'kick', on: 'body', weight: 3 }, { at, from: [x, z], dir: [1, 0], dist: 2.6, ground, yaw }); // knockdown, in the air 6 frames
S.whatBlowDoes({ kind: 'thrust', on: 'board' });   // throws: a thrust is never made at a board
S.measureCut({ render, at, by, to, on });          // { along, depth, edge, sweep, through } as it is played
```

- **`contact()`** now also returns `along` (where on the blade the meeting is: the middle of the stretch that is as
  deep as its deepest point) and `span`, takes `upto`, and `on: 'blade'` (his own blade: depth is 3.5 cm less the
  distance between the two lines there; `other`: where on his).
- **The scripts keep the pair on the line** for a cut: `standCut` turns nobody to face the other's mark (`standFor`
  does, which undoes a move across the line); what it returns as `turn` is each one's offset from facing the other.
- **A cut made in passing** (the reference's finisher, HS 1:09.400): `kit.cut('level', { close: true, meetX: -.5 })`
  and `standCut(..., { on: 'body', beside: .55 })`: he stands beside the line, his blade laid across to the other side,
  and goes on past; the man he cut folds forward into the place he has left.

## 5. The five acts of the test, as recipes (round 03)

`src/cinema/skillTests/swordFightMoves.js`; each exchange is modelled on one of the study's phrases (its section 5).
Times are the film's.

| Act | Exchange | Modelled on | The calls |
| --- | --- | --- | --- |
| I, 0-3.6 s | one swing, a flourish at nobody (kept from round 02) | PI shot 16 | `act`-style keys, `keepBlade` |
| II, 6.67-7.13 s | **the clash run**: his diagonal on Balin's upright blade (6.667), Balin's level cut on his low blade (6.900), his backhand on Balin's hanging blade (7.133): three contacts 7 frames apart, each cut out of the last parry | P9, HS 1:03.400-1:04.000 | `standCut ... on: 'blade'` three times; `cut(c, f, { stopped: true, wind: 1 })` |
| II, 8.03-8.70 s | his **overhead** on a blade held level over the head, on its forte, the knees giving (8.033); a **bind** of 9 frames; **thrown off** (8.400); his **rising cut**, which Balin has **stepped back** a pace from (8.700) | P1, HR 1:57.200-.967 | `parry: 'high', parryAlong: .32`; `kit.out.throwOff` / `thrown`; `A.dodge({ kind: 'step' })` |
| II, 9.17 s | **the one thrust**: Balin's lunge, met at 0.6 of its blade by a rising blade and carried up and past; its point stops short of his chest | HR 2:18.067 | `standCut(balin, thrust.hit, raider, { on: 'blade', parry: 'rising', span: [.5, .7], gap: .7 })` |
| III, 11.67 s | his diagonal **laid across the board's face**; Balin driven 0.35 m; the raider draws back | P5 with the board for the haft, HR 2:06.267 | `kit.cut('diagonal', { close: true, across: 3 })`, `standCut ... on: 'board'` |
| III, 12.33 s | Balin's level cut at the neck; he **leans back** out of it | HR 2:08.033 | `standCut ... on: 'body'` for where he stood; `A.dodge({ kind: 'lean' })` |
| III, 12.80 s | his **sweep** at the legs, laid across the board dropped to it | HR 2:07.267 | `kit.cut('level', { close: true, tall: .3, level: 'deep' })`, `kit.out.boardLow` |
| III, 13.33 / 13.80 s | **what moves a man**: the bash drives him 1 m; the **kick** throws him 2.6 m (in the air 6 frames, on his back; he was not cut) | HR 2:19.100-.567 | `kit.blows.bash`, `standFor ... with: 'board'`; `A.kick`, `S.throwDown` |
| IV, 15.2-20.0 s | the run, the leap over the guard, the skid and the rise that turns (kept); an **overhead** onto the board turned up to it as a roof at the blade's own slope (18.033); **knocked onto his back where he stood** in 7 frames, the board broken; he gets up | PI 18-19; HR 2:17.200-.700, 2:03.867-2:04.200 | `kit.cut('overhead', { tall: .9 })`, `aimBoard`, `A.collapse({ kind: 'guard', rise })` |
| V, 22.13 s | his cut at the head; Balin **ducks** under it and holds the low wind-up 5 frames | P11, HS 1:09.100-.333 | `A.dodge({ kind: 'duck' })`: the duck's pose is the cut's wind-up |
| V, 22.40 s | **the cut across his chest**: a LONG level cut out of the duck, broadside to the side lens, and on through; **slow motion** 15 frames at a fifth; he reels **a step back and goes over on his back**, his sword out of his hand 2 frames after the blow, flat 13 frames after; the winner steps on after him | HS 1:09.367-1:10.567; HR 2:14.400-.833 | `kit.cut('level', { tall: <his chest> })`, `standCut ... on: 'body'`; `S.goDown(..., { kind: 'back' })`; `finisherSlowMo`; `A.dropPath` (the film says when he lets go) |

The script's own helpers there (`script()`, `settle()`, `inAt()`, `facingMarks()`) are some 40 lines a second duel would
copy: they are not in the kit yet.

## 6. The lens and the light for a fight

Round 01 filmed every blow as a profile wide and its review said: small (34-56% of the frame's height), side-on,
nobody's face, both men soft, the lens standing still. What the test does now, with the tools of `CAMERA_SHOTS.md`:

- **A shot for each blow, on the man it is for** (`onStruck` in the moves file, 15 lines on `framedShot` and
  `frameFor`): `frameFor(struck, { size: .72, side: 50 toward the lens's side of the fight, height: .5, also: [the top
  of the attacker's head, his hips, his sword hand], weapon: .4, x: a fifth off centre, away from the attacker })`,
  a key 4-5 frames before the contact and one 4-6 frames into the hold, so the lens goes with a man who is driven
  back; `pushIn(cam, { rate: .04 })` from the cut; `impactCam(cam, impacts)` round it. The struck man comes out 62-69%
  of the frame's height with his face 36-50 degrees from the lens, the attacker 71-92% from behind his sword
  shoulder. (At 44 degrees and 0.8 the attacker was a slab cut by the frame's edge with his head out of it.) Give `also` the attacker's head and hips, not the figure: asked to keep his boots in too, the lens backs
  off until the struck man is 52%.
- **Cut on the action**, 0.7-1.1 s a blow: the cut into a blow's shot is where its wind-up begins (the test: 6.27,
  7.13, 8.20, 11.33, 12.13, 12.87, 21.70, 22.20 s). The lens never crosses the fight: every shot is from the side both
  sword hands are on.
- **A board is filmed from the attacker's end**: its outer face is then toward the lens with the bearer's eyes over
  it (the test's block and the press of the great blow). From the bearer's end, or square-on, it is a line.
- **Both men sharp**: a look's own lens opens to about f/0.7 for a soft background and is focused on one point; in a
  three-quarter two-shot one man is a metre nearer than the other and both go soft. A fight's two-shot returns its
  own lens from its camera: `{ ...cam, lens: { fstop: 7, focus: the point between the two heads } }` (`sharp()` in
  the moves file; at f/3.6 the man whose shoulder the lens looks past was still soft). The price is a background that is nearly sharp (limit 10).
- **One whip**: `whipIn(cam, { at, frames: 8, hold: 1, from: () => frameFor(balin, { size: 2.3, height: 'chest', side:
  36 }) })` into the bash, from Balin's face over the board. Solve `from` once, at the cut's own time, with the figures posed
  for it: a camera aimed at a mark landed on the top of a hat. **Give the shot its smear for the frames of the whip
  only**: `smear: t => (t >= cut && t <= cut + 10 / 30 ? smearOf(cam)(t) : 0)`. Theater Mode asks a shot's `smear` on
  every frame, and `impactCam`'s kick on a heavy contact, a framed shot that goes with a man who is driven back and
  an orbit round a turning man all move the picture fast enough: with a bare `smear: smearOf(cam)` the contact frame
  itself was drawn as five ghosts.
- **The last blow from in front of the man who gives it**, at his knees on his sword side (`frameFor(balin, { size:
  .72, side: 35, height: .55, x: -.2 })`, one framing solved on the contact frame: he is two thirds of the frame, his
  face 38 degrees from the lens, the struck man's back in the near corner); then the lens goes with the body (a pan of 65 degrees in 6 frames, `smear`
  on the shot) and is on the place he will lie three frames before he lands, 3.3 m from it. Take the head's lag out
  of that blow's phrase (`leads: { ...S.BLOW_LEAD, head: 0 }`): a head 1.5 frames behind a strike of 3 is still
  looking where the wind-up looked, away from the lens.
- **No lens stands still**: every hold has a push (2-4% a second) or a drift; the test's longest run of still frames
  is 3.
- **Through a great blow**: `blowOrbit(center, { at, target, side: 'frontRight', swing: 34, h1: 1.5 })` for the leap,
  the skid, the rise and the top of the raise; with the strike the test leaves it for the shot from the attacker's
  end (the board's face). The top of the raise is still a profile wide in which the blade is a stub (limit 5).
- **Close shots**: 36 degrees round from the fighter's front on the lens's side of the fight, 2.5 m off, at his
  eyes, with the sword in a low guard. A blade held up at the other man's face stands between that lens and the
  fighter's own face.
- **The hit-stop** is 2 frames on the two heaviest blows only (`stop: 2 / 30` on the impact; 0 on the rest): the
  references have none, and `CAMERA_SHOTS.md` asks for 2-3 on a heavy blow.
- **Light**: `goldenHour`, with `bounce: { color: '#f2c8a8', intensity: 1, az: 20, el: -8 }` on every shot (two faces
  turned to each other cannot both be lit by the key: `CINEMATIC_LOOK.md`, limit 5) and `side: 'face'` on the close shots.
- **A fighter who is read from the side**: a hood whose sides cover the whole head makes its wearer a blank box from
  70 degrees round. Cut its sides back behind the plane of the face. A dark blade on a dark man is lost in a bind:
  give each fighter a blade as bright as the other's.

### Round 03: the look, the two-shots, the clocks

- **The look is `natural`** (the user's rule, 2026-11-26: the default look is natural; a named look only when the
  story's setup matches it very well): `createLookRig(stage, { default: 'natural' })`, each shot `look: { name:
  'natural', subject }`, the film's own evening sun kept exactly; `expose: true` on the close shots of a face. Rounds
  01 and 02 dressed the fight in `goldenHour`; nothing in this story sets that look up.
- **Exchanges are in two-shots at knee height, both whole**, from the side both sword hands are on, and they carry
  their own lens so both men are sharp: `twoSharp(cam, balin, raider)` (`CAMERA_SHOTS.md` section 18). The shot past
  the attacker's shoulder is kept for the face under the bind, the cut across the board and the cut that decides.
- **Pace**: 17 shots with fighting in them, median 0.60 s (`paceOf(..., { pace: FIGHT_PACE })`: 0.3-0.8).
- **No hit-stop anywhere** (`hitStop(impacts, { tier: fightTier })`: 0 stops); the cut that decides is 15 film frames
  at a fifth of the speed (`finisherSlowMo`), in a two-shot. No whip, so no shot carries a `smear`.

## 7. Mistakes made once (rounds 01 and 02)

| Mistake | How it showed | Now |
| --- | --- | --- |
| The older study's "X bind at 10:06.9" | at 30 fps it is a thrust into the body, held 8 frames | read a blow at 30 fps before naming it; the bind has no reference |
| The wrist's three angles blended between two keys | a blade 40-70 degrees out of the plane of its swing in the middle of a strike; a blade through its holder's head between a crouch and a guard | `keepBlade` over every pair of keys |
| A bind solved with the blade's flat the other way round from the kit's poses | the blade rolled half a turn on its way into the bind and left its plane by 40 degrees | `bindPoses` holds the flat as the kit does |
| The bind's point on the fight's line | the leaning head met its own blade; the rig's guard turned the sword 17 degrees and the bind came apart by 30 cm | the point 0.28 m to the sword hands' side; `guardTurn` listed by the study |
| A strike's keys 3 frames apart with the body leading by 1.5 (`cineActing.LEAD`) | the point travelled for 5 frames (the references: 3) | `BLOW_LEAD`: hips 0.6 of a frame ahead |
| A strike's keys 2 frames apart on a steep curve (`k ** 1.7`) | the fist covered 1.04 m in the frame before the contact: with no motion blur, an arm in two places | 3 frames apart on `k ** 1.2` (27, 35, 38% of the way); a thrust's fist on a straight line through a key half way |
| A strike measured as "the frames over 40% of the top speed" | a 9-frame accelerating strike measured 4; a fast wind-up was counted into the strike | the run of frames, back from the contact, that go the way the blow goes at a quarter of its top speed |
| "The struck body answers" measured as 5 cm of travel | a man slid back upright by his mark passed; so did a slow blend to a guard | the head against the hips, a hand against the chest: 0.2 m in 2 frames for a blow that lands, 0.06 for one taken on a guard |
| A wind-up measured as "the weapon moves in the frames before" | a blade that trembled in a bind counted as wound up | and the fist drawn back 8 cm against the way it will strike |
| A foot called planted when its ankle was within 1.2 cm of the ground | no foot ever was (an ankle stands 6-12 cm above its sole): the first "0 sliding frames" checked nothing | a slide moves both soles: the slower sole of each frame is measured |
| The lunge's stance blended from the guard's | the back foot went 0.7 m backward after the blow had landed | the wind-up sets the back foot where the lunge wants it |
| A film's frame counted from a time that was not on the frame grid | the contact key fell half a frame after the declared contact: the hit-stop froze the blade 21 degrees short of the board | every time of a fight is a whole number of frames |
| A lens aimed at a fighter's mark while a move of the foundation (`leap`'s rise, turning on one foot) carried his hips 1.06 m off it | six frames of a torso without a head, half out of the picture | the mark the lens reads is led to where the rise leaves him; `tools/where-probe.mjs` in the round's folder measures a body against its mark |
| The study's "no blade inside the other body" taken for "nothing through anything solid" | it has no ground and no shield: the film's own checks, run last, found 14 blades in the ground or the board and 15 held things in their holders, with no time left to fix one | `check-film-solids` and `check-film-grips` on the first draft; the study should learn the ground and the board |
| Waiting guards with the point at the other man's face | every close shot had a blade across the face | a low guard between exchanges |
| The pair filmed square-on in the close shot of the bind | two blank heads: a block face seen from the side is an edge | the lens comes round over the nearer shoulder |
| **Round 02.** Every mark typed, by a rule of thumb ("mark to mark = `ahead` + 0.17 less the bite") | five of the six blows meant to land stopped 15-83 cm short or stood 45-74 cm through a board, and `auditBlows` said clean | `standFor` and `keepOn` stand every pair; `auditBlows` has `no-contact`, `through-guard`, `early-answer`; loop on the critic's `contact-probe.mjs` |
| Aiming a blow by moving the attacker across the line of the fight | two fighters who face each other's marks keep the sword arm 17 cm to one side wherever they stand: the offset grew by 17 cm a pass and never closed | `standFor` turns the attacker (`turn`) |
| Aiming by where the blade is nearest the body | a cut's nearest point moves along the blade as he turns: the search turned the wrong way and said the blow could not land | the middle of the turns at which it lands at all |
| A stand measured with the rig's own poser while the film poses with the director | the director's last guard turns a held blade out of its holder's body: 2 cm on a board | `standFor({ show })`: the film's own posing |
| The film's own `checkBlows` asked of the export page with six shutter samples (`?export&samples=6`) | the cinematic renderer poses the scene at six moments inside each frame's shutter (half a frame wide) and leaves the figures at the last of them: a contact was read a fraction of a frame early ("6 cm short of the board" for a point that travels 40 cm a frame), and round 01's cuts were "7-11 degrees off the forearm" on their contact frames for the same reason. An hour went on the wrong cause (the director's breathing) | ask the film with one sample a frame (`?export&samples=1`) |
| A stand found from the keyed poses | a planted foot holds a hip 2-5 cm from its stance: the blade 5 cm short on the contact frame | found three times: the phrases, then the footwork's own output twice (`settle`) |
| A struck man's answer keyed from the contact frame | a phrase's hips lead by 0.6 of a frame: his chest had gone 5 cm on the contact frame | his last still key on the contact frame plus one, the take two frames later |
| A void written as "hips back 0.2 of the body's height" | the legs could not reach: the solver sat him on the ground in three frames | hips back 0.1 and the trunk hollowed forward |
| A board that swings under a pressed blade (braced to crushed in 2 frames) | the blade 51 cm through it a frame later | under a press the board arm keeps its shape and the man gives at the knees; `keepOn` follows |
| An overhead blow that ends level at the waist against a board held high | it ended under the board: `lands: false` at every distance | `kit.aimed('overhead', ...)`: a blow ends where what it strikes is |
| `knockdown` without the pose he stood in | on the contact frame he was already bent back and 38 cm away from the blade | `from0` |
| A turn of the blade from a low guard to a low wind-up behind | the great circle between them goes straight down: the point 42 cm under the grass | a key between with the blade out to the side |
| A mark that closes 0.6 m in 9 frames, accelerating | both soles slid 18 cm for three frames | 12 frames, `'smooth'` |
| The lens for a blow asked to keep the attacker's whole figure in | it backed off until the struck man was 52% of the frame | `also`: the top of his head, his hips, his sword hand |
| The same lens 44 degrees round at 0.8 of the picture | the attacker a slab cut by the frame's edge, his head out of it for ten frames | 50 degrees, 0.72, the struck man a fifth off centre |
| Two keys of a framed shot three frames apart through a strike | the lens jumped a metre and the smear drew the contact frame as a multiple exposure | one framing, solved on the contact frame |
| A lens "where he lies" aimed at `knockdown`'s `spot` | he lies from that mark onward, his head 1.9 m beyond it: the lens was on his boots, and at 24 s among the clods, out of focus | the middle of him (`spot` + 0.95 along the throw); the lens 3.3 m off and 0.7 m up, with its own focus |
| A whip that lands on a camera aimed at a mark | it landed on the top of a hat | `from: frameFor(figure, ...)` solved at the cut's own time |
| `smear: smearOf(cam)` on a whole shot for the sake of its whip | the contact frame of the bash, the contact frame of the last cut and nine frames of the one shot were drawn as five ghosts | the smear in the whip's frames only |
| Dust in a pale sand colour (`0xd8c4a0`, size 2.4) | lit white lumps under a knee and behind a skid | the ground's own brown, size 1.25 |
| A guard with the point at the other man's face, held before a blow lands on its holder | from the lens behind the attacker the blade lay across the struck man's face on the contact frame | a low guard, or the sword drawn back high (`kit.drawn`) |

### Round 03: what was seen while the duel was re-staged, and what each became

| Seen (in `study.mjs`'s numbers or its strips) | Cause | What it became |
| --- | --- | --- |
| A cut "across" the board with its point 10-20 cm through it | the blade was laid by the swing's own plane, not the board's, and `standFor` turned both men to face each other, which undoes any move across the line | `standCut ... on: 'board'`: the attacker turned until his blade lies in the board's plane, the pair kept on the line, the blade's middle put over the board's middle |
| The same cut measured as travelling back toward its holder | it was turned about the fist in its last frame | a close cut is laid a frame early and driven in (`BODY_ACTING.md`) |
| A level cut at 0.68 of the height never "landed" on a chest | a chest's box ends there: the top face is nearer than 5 cm | the kit's level cuts are at 0.62; a neck cut asks for `parts: ['head', 'chest']` |
| A high parry 36 cm short of the blade it was for | a blade held level over the head by its middle puts the fist 0.5 m out to the side at 2.2 m up | a high parry takes the blow on its forte (`parryAlong: .32`) and the overhead comes to the top of the head (0.9) |
| A blade swung back to a guard off a board went 29-41 cm through the board | Balin was coming in behind it while the blade came round to point at him | off a board the man draws back with his arm as it struck, and goes to a high guard |
| Thrown off, Balin's blade passed 11 cm through the raider's head | the throw-off reached forward | `kit.out.throwOff` goes up and across, close to him |
| The man cut down folded forward INTO the man who cut him | the cut was made standing in front of him | the cut is made in passing (`meetX`, `beside`), and the winner goes on 7 frames beyond him |
| Both soles slid 17-27 cm on contact frames | the mark was still travelling in during the strike | rule R8 |

## 8. Checks

- **`auditBlows({ render, blows, fighters, from, to })`** (`cineSwordFight.js`; the film's `window.pilot.checkBlows()`):
  for each declared blow `{ at, by, to, kind, stopped?, unfelt?, stop?, hold? }`, at the reference's numbers
  (`BLOW_LIMITS`). `hold`: the film frames after the contact through which the blow is still on what it struck (a
  thrust held in him, a blade pressed on a board).

  | Kind | Finds | The reference |
  | --- | --- | --- |
  | `bent-arm` | the striking arm's elbow over 20 degrees at the contact | 0-15 |
  | `loose-blade` | the blade over 10 degrees off the forearm at the contact or in the hold of a thrust; 15 for a cut or a press | 0-5; 15 on a shield |
  | `slow-strike` | a strike over 4 frames, or 1 (a jump) | 3 |
  | `jump` | the fist over 1.2 m in one frame of the wind-up or the strike | about 0.4 m a frame (with motion blur) |
  | `no-wind` | under 3 frames in which the weapon moves in the 12 before the strike, or a fist not drawn back 8 cm against the way it will strike | 3-9 frames; 0.3-0.8 m |
  | `off-plane` | the blade over 20 degrees out of the plane of its swing in the strike | not measurable on the references (motion blur) |
  | `no-contact` | a blow meant to land (not `unfelt`, not `stopped`) over 5 cm short of what it is for on its contact frame or a frame of its `hold`: the blade against his chest, hips, head and hands; a `press` against the board on his arm; a `bash` the attacker's board against him | the fist at his chest and the blade in him for 10 frames (FR 10:05.8); a weapon's head on a shield for 10 (PI f1196-1205) |
  | `through-guard` | the blade over 5 cm past the outer face of the board on the struck man's arm, inside its outline, on one of those frames | on its face |
  | `early-answer` | between 3 frames and 1 frame before the contact the struck man's trunk bends away from the attacker by over 5 cm (the head against the hips, along the line of the blow), or his chest goes back 5 cm more than it went in the two frames before | he is still until the contact frame |
  | `no-answer` | 2 frames after the contact (and the hit-stop) the struck body's head has not moved 0.2 m against its hips nor a hand against its chest (0.06 m for a blow taken on a guard) | an arm thrown up and the trunk bent back on the contact frame |
  | `still` | a fighter's hands, head and hips all under 0.4 cm a frame for over 8 frames (a guard that only breathes passes: make it an idle with gestures) | nobody waits in a pose |

  Asked of round 01's own marks, the three new kinds name what its review measured
  (`outputs/skill-tests/sword-fight/round-02/checks/audit-round01.txt`): the cut on the board `through-guard` 77 cm (the
  review: 74 to 45), the bash `no-contact` 16 cm and `early-answer` 18 cm (16 cm; 14-19 cm), the thrust `no-contact`
  60 cm and `early-answer` 6 cm (39 to 60), the great blow `no-contact` 19 cm (15, then 6-18), the rising cut
  `no-contact` 83 cm (83). It measures a figure's core boxes, not the picture: limit 8.

  `measureBlow({ render, at, by, kind })` gives a blow's frames and angles as played, for a delivery's table.
- **Without a browser**: `node film/guides/tests/SWORD_FIGHT/study.mjs` prints every blow measured, `auditBlows`, the
  bind's blades frame by frame, every frame on which the rig's guard turned a sword, every frame on which both soles
  move, and every blade inside the other body (a declared hit may be 8 cm inside on its contact and hold frames),
  through the board (over 5 cm) or under the ground. `outputs/skill-tests/sword-fight/round-01/critic/tools/
  contact-probe.mjs` (the critic's, 17 s) prints for every blow what the blade touches frame by frame, when the struck
  man starts to move, how big the fighters are in the frame and how much of a face the lens sees: loop on it after
  every change to a mark, a pose or a lens. `tests/cineSwordFight.test.js` holds the kit, the frames, the bind, the
  footwork, `fitStrike`, the knockdown, `contact`, `standFor`, `keepOn`, the takes and the check's eleven kinds (group
  `render`; the expected distances of the contact tests are worked by hand in the test).
- **The film's own figures**: `window.pilot.checkBlows()` on the page is `auditBlows` on the cast. Ask it with one
  shutter sample a frame: `node film/scripts/heavy.mjs node outputs/skill-tests/sword-fight/round-01/tools/film-probe.mjs
  <page> "export&samples=1" <a time> <dir> --report=<file.json>`. With more samples the cinematic renderer leaves
  the figures posed a fraction of a frame from the time asked for, and a contact reads short. (The test, 2026-11-26: with
  six samples `no-contact` 6 cm on one blow and every cut's blade 7-11 degrees off its forearm on the contact frame;
  with one sample `clean` and 0.2-0.5 degrees.)
- **The film checks** (`film/README.md`, general guideline 5): `check-film-solids`, `-motion`, `-bodies`, `-grips`, `-acting`, `-camera`,
  `-crowdcam`, `-outfits`, `-weapons`, each through `film/scripts/heavy.mjs`. **Run `check-film-solids` and
  `check-film-grips` on the first draft of a fight**, not last. A film's own `checkSolids` should allow a declared hit
  8 cm inside on its contact and hold frames and nothing more (the test's does, by `contact`).
- **`film/scripts/check-film-swords.mjs <page> [--from= --to= --scene=]`** (from episode 2, unchanged): for every
  declared blow (`window.pilot.impacts()`) by a man with a sword or an axe it checks, at the wind-up and the contact:
  the weapon in his hand and shown (episode 2's Balin once struck with an empty hand), facing his man within 50
  degrees, his hand within reach (2 m, 2.6 m in the saddle), the hand travelling at least 0.45 m through the swing,
  and the chest turning or the feet stepping. For every army in the melee it checks the men turn and move between
  blows: an army that only waves its arms fails ("they are just standing there waving their arms").
  - **Crowds fight with their bodies too**: in the melee a soldier of an army stands in a fighting stance, turns
    away into the wind-up and through into the strike, steps into the blow and back, and shifts his feet between
    blows. Episode 2 does it for all its armies (`meleeMotion` in `brokenFilmEp2.js`).
  - **Use the game's items**: an axe is the game's own (`iron_axe.png`, extruded by `createMinecraftSword`), cloned
    into every hand that carries one, never a box built by hand ("We have axe in the game, why you don't use it?").

### Round 03: the audit of what swords do

`auditBlows({ ..., swords: true })` adds `auditSwords` (off by default: an older film's audit is what it was). A blow
says what it meets: `{ at, by, to, kind: 'cut' | 'thrust' | 'bash' | 'kick', on: 'body' | 'blade' | 'board' | 'air', weight,
close, dodge: { who }, hero, hurt }`.

| Kind | Refuses | Limit | The references |
| --- | --- | --- | --- |
| `point-cut` | a cut that meets past 0.7 of its blade, or travels under 60 degrees off its own length on the contact frame (measured over the last quarter frame), or swept under 45 degrees in the two frames before | 0.7 / 60 / 45 | 0 of 10 cuts; sweeps 45-150 |
| `held-in-body` | a cut on a body that has not gone on 90 degrees four frames later | 90 | 90-180 |
| `thrust-share` | more than 15% of the blade blows are thrusts (asked of 4 blade blows or more) | 15% | 6% |
| `thrust-on-board` | a thrust whose `on` is a board | 0 | 0 |
| `blade-throw` | a body in the air (`userData.airborne`) within 30 frames of a blade reaching it | 0 frames | 0 of 6 |
| `fights-on` | a regular soldier who strikes, parries or blocks after a blade reached his body | never | 0 of 4 |
| `hero-unhurt` | a hero a blade reached with no `hurt` of 20 frames declared | 20 | HS 1:10.600-1:11.167 |
| `late-dodge` | a dodger whose first move (2 cm in a frame) is after the strike's first frame | 0 frames late | all 9 on or before |
| `no-contact` (a cut on a blade) | the two blades more than 8 cm apart on the contact frame | 8 cm | - |
| `blade-share` (**reports only**) | under 40% of the swings meet a blade or a board | 40% | 57-60% |
| `slow-exchange` (**reports only**) | inside the exchanges the median from contact to contact is over 16 frames | 16 | 4-16 |
| `no-dodge` (**reports only**) | six blade blows in a row with no dodge | 1 in 6 | 9 in 52 |
| `same-shape` (**reports only**) | two contacts by one man within 3 s with his head within 0.06 of his height, his trunk within 20 degrees and his blade travelling within 30 degrees | - | none in 49 swings |

Each kind has a blow made wrong on purpose that it must find (`tests/cineSwordRules.test.js`, "the audit of what swords
do"): the older kit's cut for `point-cut`, a cut stopped in a body for `held-in-body`, the older `knockdown` after a
cut for `blade-throw`, a later blow by the struck man for `fights-on`, a hero with 6 frames of hurt, a thrust at a
board, 2 thrusts in 4 blows, a lean begun 4 frames late. What it cannot see: the picture (a blade that "meets" a box
5 cm inside a body may be drawn in front of an arm); a hero's wound (it reads the declared `hurt`); whether a dodge
clears the blade (it reads when it starts; `tests/cineActingFight.test.js` holds each dodge 5 cm clear of a swung
blade); the thrust's own line (a thrust of this kit travels 27-31 degrees off its blade as the body sinks into the
lunge, not under 15).

`node film/guides/tests/SWORD_FIGHT/study.mjs` (no browser, 15 s) prints where every pair was stood, every blow's
`along`, `edge`, `sweep` and `through` as played, the audit with the sword rules, what follows each blow (frames in
the air, metres moved), the pace, the clocks, feet and blades through bodies, boards and the ground. On the test:
`auditBlows (with the sword rules)`: clean, and one report (limit 8); `blades: none inside the other body, through the
board or under the ground`. `window.pilot.checkBlows()` and `window.pilot.cutReport()` are the same
on the film's own figures.

## 9. The older engine: `brokenBattle.js` and `cineFight.js`

Their blow tables type every arm as angles and no wrist at all (each film wrote its own table of wrists beside
them): `SWINGS.thrust.hit` is an elbow of 0 with the blade wherever the film's wrist puts it. Both episodes use them
and stay as they are. For a new film, or an episode when it is opened again:

```js
import { SWINGS, createBattle } from './brokenBattle.js';
const fitted = S.fitSwings(fig, SWINGS);                     // each hit: the arm at full stretch where the table had the fist, the blade on its line
const BAT = createBattle(blows, { swings: fitted });         // opt-in; without the option nothing changes
const perBody = createBattle(blows, { swings: b => tables[b.by][b.move] });   // a table per fighter
```

`fitStrike` touches the arm that holds the weapon and nothing else: the tables' legs do not step and their trunks are
typed. A duel that matters is written with section 4; `createBattle` is for the many (an army's melee).

Shields: mount with `createMinecraftShield(fig.handL)` (the fist on a handle behind the board: it cannot come through
the face of it) and turn the board with `aimBoard` or the kit's `takes`. Do not film a block from behind the board.
