# Fight scenes

**Work on this skill is stopped (the user, 2026-11-27): "fight-scenes currently is almost the same as sword-fight. There is no point to work on that".** For anything about blades, shields and what a blow does, use `SWORD_FIGHT.md` and the rules in
`film/README.md` (general guideline 12; `SWORD_FIGHT.md`, "The user's review of 2026-11-27"). Do not copy this guide's test: its choreography breaks those rules and will not be
re-staged. What is this skill's own and is kept for the army skills to use is the module `src/cinema/cineMelee.js`
(several pairs on one ground, each with its own clock; the action handed from pair to pair; background fights baked
once and played by copies; axes by their head); its defaults for a man who is struck (thrown 2.2 m, or fighting on)
are wrong by the user's rules and must be changed before it is used.

The fight as a scene: several fighters at once in one place. Pairs that go on fighting when the lens is not on them,
the action handed from one pair to the next on a blow, one fighter against several who do not wait their turn, axes
and shields beside swords, bodies thrown into things that break and stay broken, and a frame that is full of fighting
without dropping the Theater's frame rate. The tools are `src/cinema/cineMelee.js`; the test is
`skilltest-fight-scenes.html`. **Read "Known limits" first: this is round 01 of the rebuilt skill, delivered on
2026-11-27; the user reviewed its test that morning and it breaks the rules that review set for sword fighting: see the top of
"Known limits". A rework is coming.**

One blow between two fighters (the wind-up, the strike, the arm, the blade, the contact, the take) is
`SWORD_FIGHT.md`; this guide starts where that one stops and does not repeat it or the foundations:

| For | Read | Its tools |
| --- | --- | --- |
| one attacker, one blow, one target, right on any paused frame | `SWORD_FIGHT.md` | `cineSwordFight.js`: `swordKit`, `phrase`, `blowKeys`, `keepBlade`, `footwork`, `contact`, `knockdown`, `bindPoses`, `auditBlows` |
| a pose, a reach, an elbow, a held blade, idles, runs | `BODY_ACTING.md` | `cineActing.js` |
| the lens: sizes, a whip, travelling, the kick on a contact | `CAMERA_SHOTS.md` | `cineCamera.js`: `frameFor`, `framedShot`, `whipIn`, `smearOf`, `pushIn`, `impactCam` |
| light for a close shot; a figure's paint and plates; a face that acts | `CINEMATIC_LOOK.md`, `CHARACTER_SURFACE.md`, `FACIAL_ACTING.md` | `cineLook.js`, `cineFigureSurface.js`, `cineFaceAct.js` |
| armies in ranks, a charge, a battle plan | `ARMY_RUSH_BATTLE.md` | `cineArmy.js` |
| brawls, super-powered fighters, blasts, auras, comic fights | the older guide below (not rebuilt this round) | `cineFight.js`, `cineAura.js` |

**Only three ways to fight in a battle** (the user, episode 2): on horseback (`HORSE_RIDING.md`), with the bow
(`ARCHERY.md`), and with the sword or the axe and a shield. No spears, lances or other weapons in any hand. A fighter
who has lost his weapon or his board shoves with his empty hand.

## The user's words

- On a melee of armies (episode 2): "they are just standing there waving their arms".
- On weapons: "We have axe in the game, why you don't use it?"; and of episode 1's guards, "holding sticks".
- On the siege of episode 1: the fighters "somewhat stiff", the clashes "quiet".
- On elbows (2026-11-26): "almost all character's elbow is always bent at the same degree all time".
- On the sword in the hand (2026-11-26): "as if the sword is going to fall out of the hand of the solider".
- On what the battle should be (2026-11-26): "smooth and intense battle"; "brave soliders knockdown Chu's solider and
  archer with swords and axes but rushing into Chu's army".
- On an axe in another test (2026-11-27): "why the axe is hold is the reverse way? ... make sure that no such issue in
  any case" (its head was turned about the haft so the edge faced up and back at the holder's own face).
- On a "before" shot shown without a label: "is this shot an example of the problem before fixing? ... If so make it clear".

## Known limits (2026-11-26: read before using the skill)

Round 01. First the user's review of the test, then the builder's own list. What each number is and where it was measured is
in `outputs/skill-tests/fight-scenes/round-01/DELIVERY.md`.

**THE USER HAS REVIEWED THE TEST (2026-11-27, about 08:20) AND IT BREAKS THE RULES BELOW. It is being reworked,
with `sword-fight`, from two reference stretches the user named; until that rework lands, do not copy this test's
choreography.** The note, word for word (`film/guides/tests/SWORD_FIGHT/user-notes/round-03.md`, with five screenshots
of this film):

> "it make sense if a strong hit on the shield with weapon knock the person fly away like here [Image #9], but it
> doesn't make sense that a sword hit a person and still knock the person fly away [Image #10]. There is too many
> thrust in sword fight and many posture doesn't make sense, like this [Image #11]. If a thrust actually hit a person,
> the person should be down instead of keep fighting [Image #12]. Using a thrust to hit a shield also doesn't make
> sense[Image #13]. In a sword fight it is much more common to swing a sword and hit a shield or enemy's sword
> blocking the swing, rather than using thrust. The body movement of the sword fighters also lacks variety. I will
> give you two reference that should be used as good examples for sword fight. Use 30fps sample to study the time
> period that I specify carefully: 1. outputs\references\herobrine-revenge, from 0:01:55 to 0:02:20 is a great exampel
> for group sword fight. Notice how swing is much more common than thrust, and how much variety there is in body
> movement and how dodge works and how body position change when the sword is used, and how foot may also be used in
> the fight; 2. references\herobrine-vs-steve, from 0:01:00 to 0:01:15. Note that at the end Herobrine cut a big wound
> on Steve. For a regular soldier, this person should be down and not fighting any more. Fighting can only continue if
> the figure is a hero in the story and is supposed to be especially strong based on the story setup"

(Image #9 is 0:07 of this film, #10 0:11, #11 0:12, #12 0:21, #13 0:29.)

The rules that follow from it (they are at the top of `SWORD_FIGHT.md`, and in `film/README.md`, general guideline 12), and
what this test does instead (its own data: `outputs/skill-tests/fight-scenes/round-01/checks/blows.md`, and the
section "What the user's review of 2026-11-27 overturns" in that round's `DELIVERY.md`):

| The rule | This test, as built |
| --- | --- |
| a man is thrown through the air by a heavy blow on his SHIELD, never by a sword in his body | four men are thrown 2.1-4.0 m by a sword in the body, one by a board; every `down` in `cineMelee.js` is a throw (`knockdown`: 2.2 m and 0.45 m up unless the script says otherwise) |
| swings far more than thrusts; a swing meets a shield or the blade that blocks it | 5 of 22 sword blows are thrusts by name, but 17 of 22 land with the blade pointing at the man along a straight arm: every `cut` is the picture of a thrust when it lands |
| a thrust is never aimed at a shield | one is by name; all six swings on a board arrive point-on |
| a blade that reaches a regular soldier puts him down for good; only a hero the story has set up fights on | four of the eight edges that reach a body leave the man fighting (`stagger`, `fold`); the engine has no rule that ties a take to what the blow met |
| variety of body movement: dodges, changes of position and level, feet | four written sword blows and seven takes; no dodge, duck, turn or kick; a pair walks round in one guard between exchanges |

What does not depend on the choreography and stands: the pair as an object with its own clock, the melee and its
handovers, the baked fights behind and their copies, the relay as data, the set that breaks and stays broken, the axe
(edge first and the right way round), and the measures.

0. **It does not play at 30 frames a second.** The test's Theater bundle drew 11-29 frames a second in the Cinema
   preset over four headless runs of three builds; no shot reached 30 in any run, the opening act (four full figures)
   never passed 22, and one run differs from the next by up to two times on a shared machine. It is not the fights: the engine poses every fighter in about
   1 ms a frame on box figures, and on the film's figures everything before the draw is about 6 ms. It is the draws:
   1,040-1,080 a frame with two full figures, 1,450-1,850 with four (200-250 a full figure, every face of every box a
   material of its own; the set, the copies of both crowds and the renderer's passes about 600 however many
   copies) and what the cinematic renderer costs with nothing in it (two figures alone play at 23-26). So: at most four full figures in a wide shot, two or three in a
   close one, everyone else a copy; and do not promise 30 until the figures are one material a piece (the test has
   that as an experiment behind `?atlas=1`; the delivery says what it measured).
1. **Every hold is a still picture, and nobody is seen coming.** For 8-14 frames after each contact neither man
   visibly moves; between exchanges a pair stands in a guard for up to 18 frames; and the three men who "run in" on
   the one are found by the cut already at sword's length. These are what the builder saw first in the frames.
1b. **The man who strikes is still a back** in every blow's own shot (`struckShot` is the sword-fight test's
   `onStruck`, made a tool: it inherits that skill's first known limit).
2. **Between exchanges the fighters only walk round each other in a living guard** (`drift`: 14 degrees a second,
   one way and then the other), and an exchange comes every 1-1.8 s; the references' fighters feint, close and break
   all the time. `auditMelee` names a frozen fighter (`idle`) and a fight with over 1.8 s between contacts
   (`waiting`); it cannot tell a guard from a wait.
3. **The last centimetres of a contact are a glide.** A pair is stood by its keyed poses, stood again by the bodies
   as they are played and its marks laid again (twice at most); what is still left is taken up by moving the whole
   body, feet and all, over the 10 frames before the contact (median 0 cm, up to 37 cm through the hold of a press,
   on box figures). The study counts 146 frames of 1,128 on which both soles of a standing fighter move over 1 cm.
4. **A man handed from a run to a fight** sinks from standing into his guard in 6 frames (the run's last stride is
   not his blow's first step, as the older guide asks), and a man handed from one pair to the next is planted afresh.
5. **Background fighters are copies of two figures** (one of each side), posed by baked performances: no faces that
   act, a fist block that does not follow a shield carried at rest, and a loop repeats every 5.8 s. Where a baked loop
   wraps, its idles are a frame apart.
6. **A blow at a body may land on his head.** `stand` brings a blade in until it first bites his chest, hips or
   head; a man in a low guard has his head where a standing man's chest is. A blow is aimed in height by `kit.aimed`
   only where the film asks.
7. **An axe's `hew` has no reference** (neither film shows an axe from the side), nor has the shove, the bash or the
   parry. The check for a `poke` (an axe swung like a sword) reads the haft against the arm's line and the body's
   core boxes: it is a rule of thumb.
8. **The set that breaks is boxes on arcs**: a fence, a stack of crates, a board's two halves. Nothing bends or
   splinters, pieces do not strike each other or the fallen man, and nobody trips on the wreck. A cart and a low wall
   were not built.
9. **A parry is `bindPoses` at four keys**; between them the two blades drift up to a few centimetres apart.
10. **No sound was listened to.**
11. **The stands are searched for at page load** (the test: 44 blows in about 6 s on box figures). `pair.table()`
    and `createPair({ table })` skip the search on a later load; the test does not use them yet.
12. **Flat ground only** (`footwork`), and the fights do not know the set: a pair is kept clear of a fence by where
    the film puts it.
13. **Every man who goes `down` is thrown** (`knockdown`: in the test 2.1-4.0 m level and 0.3-0.6 m up in 0.8 s),
    the man ended by a thrust too, where `sword-fight` asks that he fold over it. A `down` that drops him where he
    stands (`throw: { dist: 0 }`) was not tried.
15. **The film's own checks have not been run on the test** (`check-film-solids`, `-grips`, `-motion`, `-bodies`,
    `-crowdcam`, `-weapons`, `-outfits`, `-camera`, `-acting`): each loads the film's dev page, whose server took
    3.2 GB of memory on the day the round ended, more than the machine could give. Contact and the melee's check
    were asked in the Theater bundle's own page instead (`capture.mjs --report` in the round's tools).
14. **The check does not see the lens or the set.** In the test's first build a whip travelled through two bodies,
    the lens of the axe's shot was inside a crate for 8 frames, a fence post stood before a blow for 6 and the lens
    of two shots stood inside a background fight; in its second a fence rail stood 18 cm from a lens. `auditMelee`
    was clean on box figures and named only the frozen pair under the whip on the film. Four small tools of the
    round measure these on box figures after every change to where a fight stands (`camdist.mjs`, `slotdist.mjs`,
    `setcheck.mjs`, `camside.mjs` in `outputs/skill-tests/fight-scenes/round-01/tools/`); they are not part of the
    engine yet. `check-film-crowdcam` is the film's own check for a lens in a crowd.

## 1. What the references show, in numbers

Read at 30 fps in `outputs/skill-tests/fight-scenes/round-01/REFERENCE.md` (PI is `outputs/references/pillager-invasion`,
FR `outputs/references/fight-reference`; sizes are shares of the frame's height read on sheet tiles, good to 3%).

| What | Reference | Where |
| --- | --- | --- |
| Three depths in every frame of a fight | the fighters the shot is about at 45-85% of the frame; one to three fights in the mid-ground at 10-25%; a band of small figures at the horizon, 5-8% | PI 36.0-40.5 s; FR 10:07-10:09, 10:13, 10:33, 10:46 |
| What the fights behind are doing | real exchanges, each at its own moment: a wind-up, a blow and a fall in 17 frames behind a figure who does not move; two pairs seen together are 10-12 frames of an exchange apart | FR 10:46.20-10:46.77; PI 36.67-37.43 |
| Nobody in a fight is still | no living figure in the mid-ground holds a pose for a third of a second | all tiles read |
| A pass from one fight to the next | on a blow or in its hold, and it lands on action: a whip of 4-5 frames with the next contact 2-6 frames after; a cut 1-2 frames after a contact into a move that has begun; the lens with a thrown body; a fighter who runs through 7 frames after a man falls; a body that wipes the lens | FR 10:07.17, 10:07.67, 10:08.80, 10:04.1, 10:13.23, 10:57.17; PI 38.43 |
| One against several | three men in 53 frames, 18 and 35 frames apart, from three places, ended by three different blows held 9, 17 and 10 frames; each is seen coming before the hold on the man before him ends; they stay down | FR 10:07.2-10:09.4 |
| A hafted weapon on a shield | up in 4 frames, held overhead 5, down in 3; the head on the upper part of the board with the haft across the way it travelled, pressed 10 frames; the board in 6-8 pieces 11-13 frames after the contact | PI 39.47-40.50 s |
| The lens in the fighting | 0.3-1.0 m up, never still; a blow in one shot; shots of 0.6-2 s, or one take with a whip every 0.4-1.2 s | PI 36.0-40.5; FR 9:58-10:11 |
| Faces | a blow's shot has one face, three-quarter, its head 30% of the frame's height in a close one; the fighters 45-70% | FR 10:07.4, 10:08.0 |
| What stays | a broken patch of ground on the impact frame with 60-80 clods, a dropped sword, the bodies: all there in every later shot; nobody who falls gets up | FR 10:03.2, 10:06.6, 10:08.0, 10:09.4, 10:44.2 |
| How a scene ends | on a held pose of about 10 frames with the dead at the fighters' feet, or in the hold of a blow | FR 10:09.40-10:09.73 |
| What is not there | a man thrown through a fence or a wall (the ground is what answers a body); a shield bash; an axe from the side; a blade caught on a blade | both |

## 2. The rules, by what a viewer sees

1. **Every fighter in the frame is in a fight.** No rank in one pose, nobody waiting his turn. A fight has a contact
   at least every 1.8 s (`MELEE_LIMITS.wait`: 54 frames) and nobody in it is still for half a second.
2. **Three depths.** The pair the shot is about; one to three fights 6-12 m behind it; and beyond them more, small.
   The fights behind are real exchanges (`createPair`), baked once and played by copies (`bakePair`,
   `createBackdrop`), each from its own frame: two copies of one loop are at least 4 frames apart, and better 20.
3. **The action is handed on, on a blow.** A cut comes 1-4 frames into the hold of a blow and goes to a fight whose
   wind-up begins on that frame or the next; a whip is 4-8 frames and lands 3-6 frames before the next contact; a
   thrown body is followed to where it lands, and the next blow comes within 15 frames; a fighter who has finished
   his man is handed to the next pair where the first leaves him (`leave`). Write the relays as data (`relay`).
4. **One against several is a run of pairs on one man** (`gauntlet`): each opponent comes from his own side at his
   own time, running, and his run ends in his blow; the next is in the frame before the last is down; each is ended
   by a different blow.
5. **Every contact is stood, never typed** (`SWORD_FIGHT.md` rule 4), in a melee too: `createPair` stands each
   exchange, checks it again by the bodies as they are played and brings them on. A blade is 1-8 cm in a body, 0-3 cm
   past a board's face; two blades in a bind are within 4.5 cm.
6. **An axe lands by its head.** The chop comes down on a shoulder, a helmet or a board turned up to it, on a
   straight arm, with the haft 40 degrees above the arm's line and the edge down and forward; never the haft's end
   toward the man. On a board it presses 10 frames; the board splits 10 frames after the contact.
7. **A take ends in a named state** (`TAKES`): standing (a void, a brace, a parry), staggered (a cut, a bash or a
   chop that lands; a thrust he folds over), disarmed, down. A man who is down is down for the rest of the film. A
   staggered man cannot be struck again for 10-14 frames or strike for 28-44.
8. **A hit-stop belongs to its pair.** `pair.clock` freezes the two who are in the blow; the fights behind go on.
9. **What a body breaks is broken on the frame the body reaches it, and stays** (`createBreakable`): its state is a
   function of time. Dust and clods are the ground's own colours; a scar stays where a man landed
   (`cineBattleFx.createTerrainScars`).
10. **It plays at 30 frames a second.** Seven full figures are the most a shot draws; everyone else is a copy in a
    crowd (one instanced mesh for each body part and surface, no shadows cast), and a figure that is not in the act
    is not drawn. Measure every shot (section 6).
11. **The lens**: each blow in its own shot, on the face of the man it is for (`struckShot`); a wide that travels;
    a whip whose smear is windowed to the whip (`whipTo`); both fighters sharp with the fights behind them readable
    (`sharpOn`, f/6-f/11). No lens stands still.

## 3. The recipe, by call

```js
import * as S from './cineSwordFight.js';
import * as M from './cineMelee.js';
// how the film poses a figure from a cineActing pose with its own place (the same for every pair):
const play = (fig, p, t, extra) => { const r = A.resolve(fig, { y: GROUND }, p); D.act(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
```

**Kits.** `S.swordKit(fig, { hand, shield })` as before. An axe: put the game's axe in the hand
(`createMinecraftSword(hand, 'iron_axe', { length })`, no `gripAtGuard`), `M.markAxe(fig, length)` (where its head
and edge are), then `M.axeKit(fig, { hand, shield })`: the sword kit's guards and takes with the hand turned so the
edge faces forward and down, and the blows `chop`, `hew` and `bash`. `kit.aimed('chop', [right, up, forward], [haft])`
ends a chop somewhere else.

**A pair as an object.**

```js
const pair = M.createPair(qi, raider, { name: 'the gate', kits: [KQ, KR], t0, to, start: { a: { x, z }, b: { x, z } }, ground: GROUND, play, script: [
  { f: 36, by: 'b', blow: 'chop', on: 'board', take: 'brace', hold: 10 },     // frames from t0 (30 fps): the contact
  { f: 66, by: 'a', blow: 'bash', take: 'stagger', push: .8 },
  { f: 110, by: 'b', blow: 'cut', take: 'parry', hold: 14 },                  // caught on the blade: a bind
  { f: 146, by: 'a', blow: 'thrust', take: 'fold', hold: 10 },
  { f: 200, circle: 40, over: 28 },                                            // they walk round each other on their feet
  { f: 250, by: 'a', blow: 'cut', take: 'down', stop: 2 / 30, throw: { dir: [1, -.3], dist: 2.3 } },
] });
pair.draw(t);                 // poses both (pair.draw(t, [qi]) one of them); pair.pose(t) the two poses
pair.where(t);                // { a: { x, z, yaw }, b, mid: [x, z], line: [dx, dz] }
pair.contacts;                // [{ t, f, by, to, blow, tool, on, take, state, hold, stop, point, depth, name }]
pair.next(t);                 // the first contact at or after t
pair.state(qi, t);            // 'standing' | 'winding' | 'striking' | 'holding' | 'staggered' | 'disarmed' | 'down'
pair.free(qi, t);             // can he strike, or be handed to another fight?
pair.clock(t);                // film time -> this pair's own time (its hit-stops)
pair.blows, pair.impacts, pair.events;   // for the audit, the camera's kicks and the sound, dust and scars
pair.problems;                // what it could not do (a blow that lands at no distance, keys that overlap)
```

- **Blows**: `thrust`, `cut`, `rise`, `overhead`, `bash` (the sword kit's), `chop`, `hew` (an axe kit's), `shove`
  (the empty hand of a man without a board). `on: 'board'` puts it on the board on the other man's arm; `aim` and
  `haft` aim it (`kit.aimed`).
- **Takes** (`M.TAKES`): `void` (he hollows away: stood 20 cm short), `brace` (on the board: pushed 0.35 m; under a
  chop the board is turned up like a roof and he ducks), `parry` (two blades on one point for `hold` frames, then
  up and back out of it), `stagger`, `fold` (on the point through the hold), `disarm`, `down` (`throw: { dir, dist,
  apex, slide, air }`).
- **Spacing in time.** A fighter's next blow begins after his keys end (`pair.problems` says when they overlap): a
  take frees him after `TAKES[take].free` frames (16 a void, 18 a brace, 28 a stagger, 44 and the hold a fold). Two
  blows by one man within 16 frames are a flurry: the second starts from its own wind-up.
- **A man with a board presents his point** for 7 frames before he winds up: his sword hand rests low behind the
  board, and a blow from there has nothing to draw back from (`auditBlows`: `no-wind`).
- **Handing a pair on**: `enter: { a: pose, b: pose, frames }` starts a pair from the poses another, or a run,
  leaves its men in;
  `rests: { a, b }` replaces a man's guard; `table: pair.table()` lays the marks without searching.
- **`drift: 14`** (degrees a second; 0 by default): wherever two exchanges leave room, the two walk round each other
  on their feet, one way and then the other, so a fight does not stand on one spot. A loop still ends where it
  began (`home`).
- **How it is stood.** Each exchange by `M.stand` (the tool aimed by two poses and a secant, the distance by steps of
  5 cm and halving: 20-30 poses where `cineSwordFight.standFor` takes over a thousand); then every contact is stood
  again by the bodies as they are played on their feet and the marks are laid again, twice at most; then the whole
  body is brought on over the 10 frames before the contact, and through a hold at four of its frames (the contact,
  two frames in, the middle, the end), in straight lines between.
- **Poses are drawn with `keepIn`** (`lastGuard: false`): ironFigure's last guard turns a held thing 17 degrees or
  more out of its holder's body on the frame it grazes it, which is a blade that pops for one frame, and a pair stood
  for a blade that is somewhere else when the blow is played.

**A melee.** `M.createMelee({ pairs, loose, gait, cuts })`: a fighter belongs, at any time, to the latest of his
pairs that has begun. `melee.draw(t, { only })`, `melee.where(fig, t)`, `melee.state(fig, t)` (down for good),
`melee.contacts`, `melee.blows`, `melee.impacts`, `melee.downs`, `melee.problems` (a man handed on while he is not
free, or to a mark he is not on; `cuts: [t]` are the times a new scene begins and he may be somewhere else).
`M.leave(pair, fig)` says when and where a man can be handed on: give the next pair that `t0` and that start mark.

**One against several.**

```js
const three = M.gauntlet(hero, [r1, r2, r3], { kits: { hero: KH, foes: [K1, K2, K3] }, t0, to, at: { x, z }, play, route, runKeys, ground: GROUND, entries: [
  { foe: 0, from: [7, 2], arrive: 20, script: [{ f: 16, by: 'foe', blow: 'cut', on: 'board', take: 'brace' }, { f: 64, by: 'hero', blow: 'cut', take: 'down' }] },
  { foe: 1, from: [-9, -4], arrive: 100, script: [{ f: 14, by: 'foe', blow: 'thrust', take: 'void' }, { f: 44, by: 'hero', blow: 'bash', take: 'down' }] },
  { foe: 2, from: [-2, 8], arrive: 160, script: [{ f: 12, by: 'foe', blow: 'cut', take: 'parry' }, { f: 50, by: 'hero', blow: 'thrust', take: 'down' }] },
] });
const melee = M.createMelee({ pairs: [...others, ...three.pairs], loose: three.loose, gait });
```

`arrive` is the frame a man is in reach; he runs in before it (`route` is `cineGait.route`, `runKeys` gives
`cineActing.runStyle`'s keys), so set it no earlier than the hero is free of the man before (`three.problems`). `at:
[x, z]` in an entry is a man who is already there.

**The fights behind.**

```js
const loop = M.createPair(puppetQ, puppetR, { ..., to: 176 / 30, script: [ ...three or four exchanges..., { f: 174, home: true, over: 26 } ] });   // ends where it began
const bake = M.bakePair(loop, { from: 0, to: 176 / 30 });                 // every frame's matrices, once
const crowds = { qi: M.crowdOf(scene, modelCrowd, templateQ, 14), raider: M.crowdOf(scene, modelCrowd, templateR, 14) };
const back = M.createBackdrop({ crowds, slots: [{ bake, at: [x, z], yaw, phase: 0, a: 'qi', b: 'raider' }, { bake, at: [..], yaw, phase: 59, a: 'qi', b: 'raider' }] });
back.draw(t);          // each frame; back.figures(t) for the checks
```

- The templates are figures built as the puppets are (the same `makeFigure` spec), dressed, armed and surfaced with
  `surfaceFigure(f, { floor: false })`; **make the crowds while the templates stand in their rest pose**, before any
  kit poses them, then `floorMaterials(meshes)` on the crowd's meshes. The puppets can be the templates themselves.
- A bake with `loop: false` is a fight played once in film time by copies (the test's third fight of Act I, whose
  last blow throws a man toward another fight).
- `modelCrowd.draw` takes `world: { segment: Matrix4 }` for a segment's whole world matrix (added for this, opt-in).

**The relay.** `M.relay(melee, [{ at, from: 'pair name', to: 'pair name', by: 'cut' | 'whip' | 'body' | 'runner',
frames }])` measures each step: `since` (frames after the last contact of the fight it leaves), `until` (frames
before the next contact of the fight it goes to), `ok`. Put the cut in the hold of a blow and the next fight's
wind-up on it.

**What breaks.** `M.createBreakable(scene, { pieces, breakAt, hit, dir, radius, ground, energy })` with pieces from
`M.fencePieces({ from, to, ground })`, `M.stackPieces({ at, cols, rows })` or `M.splitBoardPieces(shield)` (pose the
film on the frame before it splits; `hidden: true, radius: 9`). `update(t)` each frame; `solid(t)` for the film's
solids check; `breakAt` from the throw: the frame the body's place reaches the thing.

**The lens.** `M.struckShot({ pose, struck, attacker, where, times: [a frame of the wind-up, a frame of the hold],
keep: [x, z] })` is a blow's own shot (wrap it in `impactCam(cam, melee.impacts)`); `M.whipTo(cam, { at, frames: 6,
from: () => the camera it leaves })` returns `{ cam, smear }` for the shot; `M.sharpOn(cam, t => focus, fstop)`;
`M.sweepSamples(melee, t)` gives `createSweep` its samples by posing only the man who strikes.

## 4. The five acts of the test, as recipes

`src/cinema/skillTests/fightScenesMoves.js` is all of it; `film/guides/tests/FIGHT_SCENES/study.mjs` plays it on box
figures without a browser (run by itself it prints every contact as played, the relays, the shots and `auditMelee`;
`node film/scripts/acting-strip.mjs film/guides/tests/FIGHT_SCENES/study.mjs act1_all,blow07 --out=<dir>` draws frames).

| Act | What | By | Reference |
| --- | --- | --- | --- |
| I · three fights in one yard | two pairs of full figures and a third of copies, each with its own script; the lens goes from the west pair to the middle one by a cut 4 frames into a bash's hold, back by a whip of 6 frames, and from the east fight to the middle one with a man thrown 2.3 m | three `createPair`, the third baked (`loop: false`); `relay` | PI 36.0-38.4 s; FR 10:04.1, 10:46.2 |
| II · one against three | the man he was fighting, then one at a run from behind, then one from the lens's side: a cut on his board and a cut that ends the first, a thrust he voids and a bash, a cut caught on the blade and a thrust | `gauntlet` | FR 10:07.2-10:09.4 |
| III · axe and shield | a chop on the board turned up to it, pressed 10 frames; a second, and the board splits 10 frames after it lands; the answer, a thrust he folds over | `axeKit`; `take: 'brace'` under a `chop`; `splitBoardPieces`; a second pair with the kit of a man without a board (`enter`) | PI 39.47-40.50 s |
| IV · through the set | they walk round; a shove with the empty hand; a hew he steps back from; a rising cut that throws him 2.7 m through a fence that breaks on the frame he reaches it; the next man runs through the gap | `circle`, `blow: 'shove'`, `throw`; `createBreakable` | FR 10:03.2, 10:13.2 |
| V · a duel in a melee | five pairs of copies round it, on both sides of the fence, playing two loops from five frames; a bind, a cut on his board, his bash, a bind, a great blow that breaks his board, the cut that ends it; a held pose with the field | `bakePair`, `createBackdrop`; two pairs (his kit with and without the board) | FR 10:44.2, 10:09.4 |

## 5. The check

- **`M.auditMelee({ render, melee, backdrop, relays, from, to })`** (the film's `window.pilot.checkMelee()`): every
  declared blow by `cineSwordFight.auditBlows` (asked one blow at a time, so a board that has been broken is not
  taken for a guard), and of its own:

  | Kind | Finds | The reference |
  | --- | --- | --- |
  | `no-contact` (axe, hand) | an axe's edge, or a shoving hand, over 5 cm short of what it is for on its contact frame | the head on the board for 10 frames (PI 39.87) |
  | `through-guard` (axe) | its edge over 5 cm past the face of the board that stops it | on its face |
  | `poke` | an axe whose haft is within 20 degrees of the striking arm's line and itself 2 cm in the man | the head lands, the haft across (PI 39.87) |
  | `back-first` | an axe whose edge trails the head's travel on the frame it lands (edge . travel under 0.2; the test's blows 0.61-0.92) | the axe is the wrong way round in the hand (the user, 2026-11-27) |
  | `waiting` | a fight with over 54 frames between two contacts while both are on their feet | something every 1.2-1.8 s; 18 and 35 frames (FR 10:07-10:09) |
  | `idle` | a fighter inside a fight whose hands, head and hips are all under 0.4 cm a frame for over 15 frames | nobody holds a pose for a third of a second |
  | `same-pose` | two background pairs playing one loop within 4 frames of each other | two pairs seen together are 10-12 frames apart (PI 36.67) |
  | `overlap` | two fighters whose middles are under 0.5 m apart, unless one is bashing or shoving the other | |
  | `risen` | a man who was thrown down and whose head is over half his height up later | nobody who falls gets up (FR 9:30-11:00: 10 of 10) |
  | `dead-relay` | a relay whose next fight has no contact within 15 frames (plus a whip's own), or whose fighters' hands move under 25 cm in the 6 frames after it | 2-6 frames after a whip lands; 11 after a cut |
  | `handover` | a fighter handed on while he is not free, or to a mark he is not on | |

- **Without a browser**: `node film/guides/tests/FIGHT_SCENES/study.mjs` (the same audit, each contact as played,
  the relays, what each blow's shot reached, sliding feet, blades in bodies and in the ground). `--contacts` prints
  each blow frame by frame. `tests/cineMelee.test.js` holds the axe kit, the measures (by hand), `stand`, a pair's
  contacts and states, the clock, the handover, the gauntlet, the bake and the backdrop, the fence, and the audit's
  kinds, each on a mutant (group `render`).
- **The film's own figures**: `window.pilot.checkMelee()` and `window.pilot.contactReport()` with one shutter sample
  a frame (`?export&samples=1`: `SWORD_FIGHT.md` section 8).
- **The film checks** (`film/README.md`, general guideline 5), each through `film/scripts/heavy.mjs`: `check-film-solids` and `-grips` on the
  first draft; `-motion`, `-bodies`, `-crowdcam`, `-outfits`, `-weapons`, `-camera`, `-acting`.
- **How it plays**: one playing measurement of the Theater bundle, shot by shot, Cinema preset
  (`outputs/skill-tests/archery/round-02/tools/capture.mjs <bundle> <dir> <times> --quality=cinema --shots`), with
  the free memory at the time.

## 6. Mistakes made once (round 01)

| Mistake | How it showed | Now |
| --- | --- | --- |
| A pair drawn by working out both performances and then posing one man | working out a performance poses its figure at the origin (to read the hand): the man posed first was left at the origin, 7 m from his fight, on every other frame | `pair.draw` works out and plays one man at a time |
| Keys added to a fighter after his body was first asked for | the bind's keys were not in the phrase: two blades 89 cm apart | the body is built again when a key is added (`fighterKeys.touch`) |
| A stand that started its search inside the other man's guard | a board is held 0.9 m ahead of its bearer: the search began past it and said the blow could not land | the search starts beyond what the tool is for |
| A pair stood by its keyed poses only | a foot still 6 cm in the air on the contact frame tips the trunk: the point was 18 cm from where the keyed pose had it, in his head | stood again by the bodies as they are played; the marks laid again |
| The rig's last guard left on | it turns a blade 17 degrees out of its holder's body on the frames it grazes it: a stand measured a blade that was elsewhere when played | pairs are drawn with `keepIn`, the prop put back on its rest first |
| Hips moved over planted feet to bring a body onto a contact | in a lunge the legs are at full stretch: the hips did not move | the whole body is moved, over 10 frames |
| A blow at a body measured against chest and hips only | a cut at a man in a low guard was 5 cm in his chest by the measure and 14 cm through his head | chest, hips or head, whichever it meets first |
| A man's mark pushed back from the frame before the contact | he had gone 7 cm on the contact frame | from the contact frame |
| An axe left in a man who staggers | 10 cm in his chest, then in his head, for 8 frames | an axe goes on through a body, as a cut does |
| A cut at a man with a board on his arm | 77 cm through the board (`through-guard`) | break the board first, or strike the board |
| A bind's blades brought down to a low guard the short way | through the other man's head | up and back first (`high`, `upright`) |
| A sword-and-board man's blow from his rest | the fist had nothing to draw back from (`no-wind`) | he presents the point first |
| A poke measured by the way the head travels, by the face it goes in by, by the haft's top against the edge | each named the kit's own chop or missed an axe held like a sword | the haft against the arm's line, and the haft itself in the man |
| The film's last second | the held pose was in the fade | a second of tail |
| A whip begun at the lens of the shot it leaves | it travelled 6 m in two frames, through the bodies of the pair it was going to | a whip is a pan from where the new shot's lens stands, begun 60-70 degrees off on the side the old lens stood (looking back at the fight it leaves was no pan when that fight stood straight behind the new one) |
| A whip whose start asked another shot's camera on every frame (`from: () => otherCam(tCut)`) | a shot's camera poses its pair to frame it: the pair stood frozen at `tCut` for the whip's six frames. The film's own `checkMelee` named it (`dead-relay`: "fastest hand travels 0 cm"); the study on box figures never asks a camera and was clean | work the start out once, when the fights are built, and hand `whipTo` that; never ask a camera for a time other than the frame's |
| A man running in from the lens's side | he ran through the place of the next shot's lens: 0.67 m from it | his way in is laid clear of every lens (`tools/camdist.mjs` in the round's folder prints how near the lens comes to anyone, shot by shot) |
| Sparks, chips and clods whose place was read from the film (`at: () => ...`) | the physics bake posed the whole film 120 times a second: 13 s of the Theater's loading | every burst from a fixed point (`at: [x, y, z]`: `pair.impacts[i].at`) |
| An axe held "the reverse way" (the user, of another test: the head turned about the haft, the edge up and back at the holder's face) | the game's item picture is mounted in one plane whatever it is and whichever hand holds it; an axe has its edge on one side only | `markAxe` records the edge on the prop (`userData.edge = [0, 0, 1]`, a unit vector in the prop's frame); `axeKit` writes every pose with the head's broad face to the side, so the edge is forward and down in a guard (measured: 0.95 down), forward and up at the top of a raise, and leads the head in every strike (0.61-0.92); a left-handed kit is the right-handed one mirrored. `auditMelee` names a blow whose edge trails its head (`back-first`); `tools/axeway.mjs` in the round's folder reads every frame, carries too. Look at each axe on a still in its guard, at the top of its raise and at its contact |
| An axe brought down to a low guard after the board under it split | its head went through where the board had been, past the bearer's face | he tears it back up over his shoulder (`rests: { b: kit.high }` for the pair that follows) |
| A thrust held in a man, followed by the slope of its depth | a point deep in a body is nearest a face its line does not cross: no slope, and the blade stayed 11 cm in | he is drawn back along the line of the blow, 2 cm at a time |

## 7. Solid things: nothing goes through anything

Something that passes through a wall, a prop or another body without breaking it reads as a mistake, and viewers
notice. **Do not let anything go through an object unless the story breaks it.** If it does break it:

- show it breaking at that moment (pieces, a hole, a crack), and
- keep it broken (its state is a function of time: broken from that moment on, every frame after),
- and if the story needs it whole later, show it being repaired (Iron Door's gate is punched in and stays down; the
  door between the worlds is cracked by a slam and stays cracked until the gems mend it on screen).

Otherwise stage the fight round it. In practice:

1. **Map the set before blocking.** Print a height map of the area (blocks above the ground, per metre) and list
   the solid props (doors, gates, statues, furniture) with their sizes from the set code:
   `node film/scripts/film-set-map.mjs iron-door.html --x=28..52 --z=44..68`; the set code (`ironSets.js`) gives props' sizes (the iron door: 2.4 × 3.4 m, 2.9 × 3.75 m
   with its frame).
2. **Keep bodies clear by their real width**, not their centre: a fighter with arms out is about 1 m either side of
   its centre, more when launched (the tumble). Give a prop at least 1.5 m from a fighter's centre at chest height.
3. **Clear lines** for everything that flies: beams, blasts, lasers, thrown things, and fighters knocked through the
   air. Check the line from the hand (or gun tip) to the target, not from the feet; a gun's tip is ahead of the body.
4. **Falls and launches arc over obstacles**: put a waypoint high enough on the far side. Tumbling stops when the
   body lands (`spin` only while airborne), or the rotated body sinks into the ground.
5. **Lying fighters lie on the surface**: lift them 0.1-0.2 m, set `crouch`, `lean` and `kneel` to 0, and lay the
   arms along the body (arms that swing "forward" go into the ground when face-down).
6. **Walk paths go round** pillars and rubble with a waypoint; a straight line between two marks is the usual way
   a character ends up inside a block.
7. **Test it two ways**: pure tests over the choreography (no fighter within body width of a prop, clear lines for
   blasts; `tests/ironFight.test.js`), and the rendered check over the whole scene, which also catches the scenes
   around the fight: `node film/scripts/check-film-solids.mjs iron-door.html --from=565 --to=700` must say `clean`.
   It tests every visible actor's opaque body and every beam against the solid props (`SOLID_PROPS` in the film,
   listed only while they stand) and the world's blocks, and names the block (`a block at 34,5,47`).

A fence, a stack of crates or a board that a body or a blow breaks in a melee is `cineMelee.createBreakable` (section 3): broken on the frame it is reached, and it stays; its `solid(t)` gives a film's solids check what still stands.

# The older guide: brawls, super-powered fighters, auras, comic fights (not rebuilt this round)

What follows is the guide as it stood before 2026-11-26, written for *Room 309: The Iron Door* and episode 1 of *The
Age of Broken Blocks* on `cineFight.js`, `brokenBattle.js` and `cineAura.js`. It is kept whole: its measurements of
the fight reference, its rules for hand-to-hand blows, blasts and auras, its sections on comic fights, props and
weapons and its list of mistakes still hold for the films made on those engines. Where it and the guide above
disagree about a fight with swords, axes and shields, the guide above and `SWORD_FIGHT.md` are the newer. Its section
3 ("Solid things") is section 7 above.

How to make a fight scene in a Blockyland film that reads as a battle and not as two figures bumping chests, and how
to check it before anyone watches it. Learned making the Saiyan fight of *Room 309: The Iron Door*
(`ironFight.js`) against a study of a professional blocky fight (Squared Media's "Nether vs Overworld": first 10:00-11:45, then the whole film move by move, section 1b;
notes and frames, kept out of git, in `outputs/references/fight-reference/`). Read this before making or changing any fight;
`CINEMA_GUIDELINES.md` still applies.

**Only three ways to fight in a battle** (the user, episode 2): on horseback (`HORSE_RIDING.md`), with the bow
(`ARCHERY.md`), and with the sword and shield, the enemy's axe fought the same way (`SWORD_FIGHT.md`). No spears,
lances or other weapons in any hand: there is no skill behind them and they look stiff. Every fight is rigged and
physical (`RIG_ANIMATION.md`). The check: `film/scripts/check-film-weapons.mjs`.

The tools:

| What | Where |
| --- | --- |
| Choreography as data: paths, blows, reactions, hit-stop, the impacts list | `cineFight.js` (hand-to-hand) and `brokenBattle.js` (weapons, `combatExpression`, `auditBattle`) |
| Reusable battle VFX: 3D curved blade smears, persistent terrain scars, bolt streaks, stuck arrows | `cineBattleFx.js` (`createBladeSmears`, `createTerrainScars`, `createBoltStreaks`, `attachStuckArrow`) |
| Kinetic battle cameras: whip-pan stitches, flanking orbits, directional impact kicks, arrow follow/POV | `claudeDirector.js` (`whipCam`, `orbitCam`, `kickCam`, `arrowCam` / `D.cams.*`) |
| An example fight: two pairs, ground and air, a relay, its cameras and effects | `ironFight.js` |
| Power auras: flames on the outline, lightning, sparks | `cineAura.js` |
| Nothing goes through anything solid | `window.pilot.checkSolids()`, `node film/scripts/check-film-solids.mjs <page> --from= --to=` |
| Camera rules (lens in a block, the picture covered, the speaker hidden) | `node film/scripts/check-film-shots.mjs <page>` |
| A top-down map of the blocks round a set | `node film/scripts/film-set-map.mjs <page> --x=a..b --z=a..b` |
| Side and top views + automated pose/occlusion telemetry (head lock, leg spread, overlap, sightline blockers) | `node film/scripts/film-pose-study.mjs <page> a,b t1,t2 <dir>` |
| Stills of chosen moments | `node film/scripts/probe-film.mjs <page> "export&cine=off" t1,t2,... <dir>` |
| A preview clip, and re-rendering only what changed | `node scripts/render-film.mjs --movie=<film> --query=cine=off --from= --to=`, then `--redo=<from>-<to>` (`PARTIAL_RERENDER.md`) |

## 1. What makes a fight intense (measured)

From the reference, frame by frame (ffmpeg scene detection plus contact sheets; Gemini's breakdown agrees):

- **Accordion rhythm.** Bursts of 3-4 s cut every 0.4-1 s, then 1.5-3 s of stillness (a two-shot of the heroes, a
  villain posing, a face), then the next burst. Standoffs run 2 s shots; exchanges about 1 s; after a big blow, 2 s.
  Scene detection reports a median shot of 1.7 s, but it undercounts: motion blur and whip-pans hide half the cuts.
- **Exchanges, not queues.** A flurry is 3-5 blows at 2.5-3 a second, mixing blocked, ducked and landed blows, and
  ends with one heavy blow that resets the distance. Something happens every 1.2-1.8 s.
- **Binds.** Before the biggest knockbacks the two lock (fist on fist, weapon on weapon) and shake against each other
  for 0.8-1.0 s, then the stored force throws them apart.
- **Whole-body blows.** Every strike has a wind-up (5-9 frames), a strike of 1-2 frames, a held contact, and a
  recovery. The torso twists 35-60° and leans 20-45°; nothing is thrown at arm's length from a standing pose.
- **Real knockback.** A blocked heavy blow slides the defender 2-4 m with trenches under their feet; a clean hit
  launches them 3-7 body heights, tumbling; a slam leaves a crater. Fighters get up again on screen.
- **Hit-stop.** Light blows freeze 1-2 frames, heavy ones 3-5, with the camera shaking through the freeze.
- **Two on a side.** A relay with no idle partner: while one is knocked into the air, the other attacks; the one in
  the air dives back in from where the knock sent them. Partners stand together between bursts.
- **Camera.** Low, at grass height, with a wide lens close to the fighters; a foreground fighter filling a third of
  the frame while the other leaps against the sky; a tilt beside a fallen face; whip-pans and fast orbits between
  beats; a cut from a tight clash straight to an extreme wide shot of the shockwave; fighters flying past the lens.
- **Effects.** A white-gold flare over a third of the frame for 2-3 frames; blocky shockwave rings; bursts of block
  debris; damage that stays (grass turned to dirt, craters).

## 1b. Move by move: the whole reference, studied frame by frame

The first study looked only at 10:00-11:45. A second study (2026-11-21) mapped the whole film and looked at 8-15
frames a second at each kind of move: `film/references/fight-reference/STUDY-2026-11-21.md`, with strips in
`study/`. What it shows, as numbers for our rig (`ironFigure.js` keys) and our engines (`brokenBattle.js` SWINGS and
REACTS, `cineFight.js`):

### Pace: pose to pose, flow-through bursts, and binds (never a metronome)
- **Every blow ends in a held pose.** After contact both bodies freeze 6-10 frames (0.2-0.35 s) in the extreme of the
  follow-through (the attacker's blade low on the far side, the defender folded or braced), then move on. A fight that
  flows at one speed with no holds reads as a dance. In `brokenBattle.js` that is the swing's `h` (hold) plus `stop`
  (hit-stop): give a heavy blow `h` 0.2-0.3, not 0.06-0.12.
- **Cluster bursts, never metronomic 0.8 s turn-taking.** A duel where fighters stand on one mark trading blows every
  0.8 s reads as turn-based. Cluster 2-4 blows into **0.25-0.45 s flurries** (one follow-through feeding the next
  attack or off-hand strike), lock into a **0.5-0.9 s weapon bind** (`hold: .65` on a `parry`/`block` in
  `brokenBattle.js`, vibrating against each other), then break into a **1.5-3 s breather** (a face, heroes in guard,
  a reposition across 3-8 m of ground). Run `auditBattle(blows)` to catch metronomic spacing and missing hit-stops.
- **Whip-pans carry the eye** between fighters and places: 4-8 frames of directional blur (`whipCam` in
  `claudeDirector.js`), stitching Fighter A's hit directly into Fighter B's counter like a continuous battlefield oner.

### Arena clearing, silhouette contrast & kinetic camera
- **Open a readable foreground clearing.** Even inside a 10,000-mob war, give the focal duel an uncluttered **6-10 block
  pocket** with low-contrast turf underfoot and bright sky/haze behind the upper torsos. Never let a horse rump, ice
  block, shield, or bystander cross between the lens and weapon contact (checked by `film-pose-study.mjs`).
- **Shallow depth of field & silhouette separation.** Set `lens: { fstop: 2.2-2.8, focus: actor }` on close/medium duel
  shots and face breathers so foreground fighters pop sharply against the blurred fighting background; use rim light or
  cool/warm smoke contrast (`villager-pillager` clip 1) in night fights so dark armor never vanishes into dark walls.
- **Five high-energy camera patterns** (all wired in `claudeDirector.js`):
  1. **Whip-pan / whip-tilt stitch (`whipCam`):** 4-8 frames connecting beats across the clearing;
  2. **Wide-angle flanking orbit/chase (`orbitCam`):** fov 50-62 sweeping behind a sprinting flanker so grass streaks;
  3. **Deep-focus two-layer anticipation:** oblivious target in foreground third while teammate lands/leaps in background
     0.8 s before striking;
  4. **Fly-past-the-lens knockback:** high-angle camera where a launched fighter hurtles past the lens corner;
  5. **Micro → Macro scale whiplash:** tight clash close-up cutting directly to a 30-block grass-level extreme wide for
     the shockwave, then straight back to a tight hero two-shot.
- **Low and moving:** at waist or knee height looking slightly up, tracking with runs, backing away from charges, rising
  with leaps, and jolting along the blow's direction (`kickCam`, not just uniform noise). Locked camera only on holds.
- **The background always fights**: duels, falls, archers, flying debris in every shot, out of focus.
- **A face between bursts**: 1-2 s on a face reacting (a frown, wide eyes, a grin).

### Stance, body rotation, and head lock
- **Wide, low, bladed stances**: feet a body width or more apart, knees bent, front foot toward the target, back leg
  long (`legL` 0.6-0.8 with `kneeL` 0.4-0.6, `legR` -0.5 to -0.7), hips dropped (`crouch` 0.15-0.25). In `ironFigure.js`,
  `crouch` drops the hips without erasing explicit `legL`/`legR` strides; never rely on `crouch` alone for a fighting
  stance (that produces a narrow two-legged squat).
- **Exact coil & uncoil signs (`ironFigure.js` faces −z, right is +x, +Y drives right shoulder forward):**
  - **Right-hand forehand swings (`chop`, `slash`, `thrust`)** start with hips (`turn`) and shoulders (`twist`) coiled
    **negative** (`turn` -0.35 to -0.45, `twist` -0.48 to -0.70, total 55-70° right) and uncoil **positive** past square
    (`turn` +0.22 to +0.28, `twist` +0.35 to +0.52). **Left-hand bashes and right-hand backhand sweeps mirror the sign.**
  - **The head stays locked on the opponent** the whole time: counter-rotate `headYaw` against `turn + twist`
    (`brokenBattle.js` does this automatically) or pass `look: foe`, so the fighter never stares 70° off into space on a
    wind-up.
- **The free arm balances**: it swings back as the weapon arm comes through (or holds a second weapon/shield in guard).
- **Faces act *during* combat**, not only in breathers: wire `a.userData.faceOverride = combatExpression(st)` (using
  `angry`, `fierce`, `strain`, `shock`, `dread`, `pained` in `claudeFace.js`) so brows furrow on strikes, narrow in
  binds, and widen in dread on launches.

### Running
- **A sprint leans 25-35 degrees forward** (`lean` 0.45-0.6), the arms pumping with the elbows near square, or the
  weapon trailed low and back in one hand; long strides with both feet off the ground between them (`cineGait.js` at
  run speed does the legs; add the lean and the arms).
- **The camera tracks alongside at the runner's height**, so the ground streaks past; or sits low ahead of them and
  lets them run past the lens.
- **A dash ends in the blow**: the last stride is the strike's front foot; never stop, then swing.

### Jumping
- **Anticipation**: a crouch of 4-6 frames (`crouch` 0.3, arms back). **Take-off**: the arms swing up, the body
  extends.
- **A heroic leap hangs 0.8-1.2 s** at 3-5 body heights, longer than physics, the back arched and the weapon raised
  overhead at the apex, against the sky or the sun with a low camera looking up (Steve and Alex together, 10:09.5).
- **Landing**: a deep crouch (`crouch` 0.4, `kneel` 0.5), one hand or the weapon to the ground, dust and a ring, still
  for 0.3 s, then up. A strike from a leap lands on the down-swing.

### Swinging a sword
- **Wind-up 0.3-0.5 s** (`a`), the weapon cocked over the shoulder or behind the hip; **the strike 2-4 frames**
  (`s` 0.07-0.13) with a smear along the arc; **a wide arc, 120-180 degrees**, from behind the body to past it: the
  wind-up and hit poses of a slash must differ by about 2.5 rad of arm swing plus 1.5-2 rad of twist.
- **The arm is straight at contact** (`elbowR` 0-0.15); **the follow-through ends low on the far side** and holds.
- **Two weapons**: one strikes while the other stays in guard (a trident thrust with the sword held low; a punch
  with the mace cocked behind the hip). Never both arms idle.
- **The thrust**: the body behind the point, the arm and shoulder in one line, the back leg straight, a long lunge
  (`lunge` 0.4-0.6 m); the one struck folds forward over it (`lean` +0.3, head down), not back.

### Blocking
- **Blade on blade, an X**: the defender's blade crosses the attacker's at chest or head height, the arm out and up
  (`armR` [2.0-2.4, ±0.4], `elbowR` 0.3-0.6), the body braced low (`crouch` 0.15-0.25, back leg long), leaning into
  it. A heavy block becomes a bind: 0.3-0.5 s of the two pushing (`hold` in `cineFight.js`), sparks at the cross,
  then one shoves the other off or slips round.
- **Haft across the body**: a staff or spear held level in both hands takes an overhead blow.
- **Shield**: up at the chest, the body crouched behind it, the head ducked; what hits it stays in it (arrows); the
  eyes come up over the rim after.
- **The blocker gives ground**: a skid of 0.2-0.6 m back (`push`), never a dead stop, and never an arm raised in
  empty air: the blocking weapon must be where the blow lands (check the contact frame in `film-pose-study.mjs`).

### Reactions
- **The struck sell it**: the head snaps back (`headPitch` -0.35 or more), the arms fly wide, a big blow lifts them off
  the ground and they tumble; a thrust folds them forward over the weapon.
- **What hits stays**: arrows in bodies and shields, scars in the ground, broken weapons on the grass.

### The checklist for a fight's poses
At the wind-up and the contact frame of every heavy blow (`film-pose-study.mjs`, side and top views + telemetry):
1. stance wide, knees bent, back leg long (`legSpread >= 0.5 rad`, never collapsed into a narrow squat);
2. hips (`turn`) + shoulders (`twist`) coiled 55-75° away at wind-up (negative for right-hand forehand) and driven
   30-50° past square at contact;
3. weapon arm straight at contact, weapon touching the target or the blocking weapon;
4. free arm swung back or holding a second weapon/shield in guard;
5. head locked on the opponent (`headOffDeg <= 35°`) with live combat facial expression (`combatExpression`);
6. defender's weapon or shield where the blow lands, or defender visibly hit/folded;
7. both held 0.2-0.35 s after a heavy contact (or 0.5-0.9 s on a weapon bind), and zero foreground occluders or blinding
   bloom orbs hiding the contact.

## 2. Plan the fight from the story

1. **Write the beats first**, one line each: who has the upper hand, what changes it. A fight is a story: the heroes
   strong one-on-one, the villains winning as a team, a mistake, a comeback. Put the story's point on screen (in
   Iron Door: "they don't fight as a team yet" is the relay that makes the heroes crash into each other).
2. **Budget the time.** A fight needs 12-20 s for two pairs. Films time everything from voiced lines: add silent
   action with the line's `pause` (seconds of action before it) in the story file, and let narration fall over the
   second half. Name the fight's start from a line (`FT0 = LEND('<line>') + .3`) and its moments as offsets from it.
3. **Lay out the accordion**: standoff, burst, breather, burst, turn of the story, finale. Give each burst one heavy
   blow and each breather a face.
4. **Hand over cleanly.** Write down where every fighter must be when the fight ends: the next scene's code expects
   them there (Iron Door: the heroes at the crash point, Nappa where he fires his blast). Let the fight's paths end
   there, and test it.

## 4. The choreography as data (cineFight.js)

```js
const fight = createFight({
  fighters: {
    superGolem: { height: 3.0, stance: GROUND, foe: 'nappa', path: path([[0, 38.4, 0, 53], [2.12, 36.4, 0, 55, 'in'], ...]) },
    nappa: { height: 2.5, stance: SAIYAN, foe: 'superGolem', path: path([...]), extra: s => s > 9.4 && s < 12.2 ? { lie: 'back', ... } : null },
  },
  moves: [
    { t: 2.2, by: 'superGolem', to: 'nappa', move: 'clash', react: 'meet', hold: .8 },   // a bind
    { t: 3.0, to: 'superGolem', react: 'hit', from: [36.4, 56.45] },                     // a blast, no attacker
    { t: 7.3, by: 'nappa', to: 'superGolem', move: 'jab', side: 'L', react: 'block' },
    { t: 8.2, by: 'superGolem', to: 'nappa', move: 'upper', react: 'launch', stop: .12 }, // hit-stop
  ],
  faces: [{ t: 10.6, name: 'nappa', foe: 'raditz' }],                                    // a look between partners
});
fight.pose(name, s)  // { x, h, z, face, pose, spin, speed, vel, striking, dir }
fight.impacts        // one per blow that lands: t, at, dir, weight, shake, flash, light, ball, sparks
fight.whooshes       // one per blow, landed or not
```

- **Paths** are keys `[t, x, h, z, ease]`, h above the ground. Eases: `in` for dives and falls, `out` for launches,
  `kick` for knockbacks (most of the distance at once, then a slide), `io` otherwise. A path holds before its first
  and after its last key.
- **Moves**: `jab cross hook upper kick round knee elbow hammer headbutt clash`, each with wind, hit, timings, lunge,
  contact height and weight; `side: 'L'` mirrors. **Reactions**: `block duck sway dodge hit gut launch slam meet`.
  Blocks come up before the blow; dodged, ducked and swayed blows make no impact but still whoosh.
- **Poses layer**: a blow or reaction moves only the joints it names; the stance keeps the rest.
- **The body delivers the blow.** A punch is thrown by the hips and shoulders, not the arm: Steve at 11:08.4 of the
  reference and Goku in every exchange are nearly side-on at contact, the punching shoulder leading, the other arm
  pulled back behind, the legs in a long stride, the body leaning in. In poses, `turn` swings the whole body (hips
  and legs; the film adds it to the fighter's facing) and `twist` the shoulders on top; both > 0 bring the right
  shoulder forward and turn the chest to the fighter's left (figures face −z, right is +x). Guards are bladed (turn
  about −0.5: lead shoulder to the foe). A right cross winds up with the shoulders about 55° right of the target and
  lands about 25° past square, a swing of about 85°; the arm then angles out by as much as the body turned (`armR`'s
  second number), so the fist still points at the target. A right side kick turns the right hip to lead (turn > 0)
  and drives the leg out sideways (`legRz`), the body tilting away. Striding poses set `crouch: 0`: crouch sets both
  legs alike and would undo the stride.
- **Fists land on bodies, bodies never bump.** Each blow's step is worked out from the distance (`lungeOf`): the
  striker steps in until the striking limb's reach (`REACH`, a share of the striker's height: 0.62 for a straight
  punch, 0.7 for a kick, 0.22 for a headbutt) meets the target's front (`BODY`, 0.16 of its height), measured
  between the bodies' centres, height included. Place fighters so every blow needs a step forward of 0.2-0.8 m
  (about reach + body + 0.4 m apart; a clash about both reaches + 0.8 m): closer, and the fist would sink into the
  body and the two torsos collide, which reads as bumping, not fighting. The staging test checks every blow's step.
- **Reach (old rule, kept for the vertical).** At contact the attacker's centre must be within about 1.8 m (flat) and 1.8 m (height) of the target's,
  for fighters of 2.3-3 m; most blows land at 1.3-1.7 m. A hammer from above needs the attacker no more than a body
  height higher. Test it (`throws every blow from within reach`).
- **Spacing.** Two lunges together close about 1.2-1.4 m: start a clash 2.8-3 m apart. Outside a blow's ±0.3 s,
  no two fighters' centres closer than 0.7 m (test it).
- **Contact height** is measured on the one hit (a punch at the face, a kick at the waist), not the attacker.
- **The film poses each fighter** from `fight.pose`: `still(actor, x, z, yawTo(face), t, { ...pose, y: ground + h })`,
  adds the dash lean when the fighter moves faster than 4 m/s, tumble (`spin`) only while airborne, and the dazed sway
  after the finale. `ironFight.js` `pose()` shows it.

## 5. Cameras

- **Distance.** These fighters are 2.3-3 m tall. A two-shot needs both across the frame's width and 1.5 body heights
  in its height: `D = max((separation + 2.5) / (2 tan(fov/2) · 16/9), 1.5 · height / (2 tan(fov/2)))`, about 7 m at
  a 34° lens. Our first cameras sat at 3 m and showed only torsos (`pair()` in `ironFight.js` does the sum).
- **Kinds of shot**: a side-on pair that keeps both in frame (and can orbit), a chase behind a flyer looking at whom
  it chases, a low fixed wide for rushes and crashes, a low angle under an uppercut so the one launched flies out of
  the top, a fixed camera on the ground where someone will land, close-ups for looks between partners.
- **Aim where they will be.** A fixed camera on a fall must look up where the fighter is when the shot starts and
  tilt down to the landing (`C.move` with the look moving); otherwise the picture is empty sky or empty ground.
- **Nothing between lens and action**: map the props, keep doors and pillars out of the line; move the action
  rather than accept a prop in the middle of the frame.
- **Not inside an aura or a body**: a camera within about 2 m of a fighter with an aura sees only glow.
- **Cut on contact**, and cut from a tight clash to an extreme wide for the shockwave.
- Run `node film/scripts/check-film-shots.mjs <page>` after moving cameras.

## 6. Effects

- **Every blow is one impact** (film's IMPACTS from `fight.impacts` or `brokenBattle.impacts`): sparks (baked by
  `cineBake.js`), directional camera kick (`kickCam`), light, and sound, so they cannot drift apart. Big moments
  (a bind's blast, take-offs, landings, craters) are extra impacts with biome-matched debris (`chunks`).
- **3D curved blade smears, not blinding bloom orbs (`createBladeSmears` in `cineBattleFx.js`).** Ordinary sword/axe
  swings read via a crisp 2-4 frame curved ribbon along the weapon arc (`st.smear`) plus tight sparks at the cross.
  Keep ordinary melee `FLASH.intensity <= 12` so weapon contact is never whited out under bloom; reserve screen-filling
  impact flares (`drawFlares`) and big white-gold flashes strictly for true finishers (`weight >= 3` launches/shatters).
- **Shockwave rings** face along the blow (or hug the turf on slams), about 1 m across for a medium blow and 2-3 m for
  a heavy one, gone in 0.35-0.45 s, at 0.6 opacity.
- **Impact frame**: radial lines from the point of contact for 2-3 frames on finishers, restrained (0.3-0.48 opacity).
- **Persistent ground scars (`createTerrainScars` in `cineBattleFx.js`):** every launch landing and heavy slam leaves a
  biome-matched crater or churned patch (dirt, snow, scorch) with tilted voxel clods that stays for the rest of the
  scene. Disarmed or broken weapons fly out of struck hands and roll across the turf.
- **Whooshes** for every blow, landed or not.

## 7. Power auras (cineAura.js)

`powerAura(actor, { color, lightning, height, radius, seed })`, then `aura.userData.update(t, flare)` every frame.

- What it should look like: flames hugging the outline and licking upward with sharp tips, saturated colour with a
  thin white-hot core, the body clearly visible inside; short jagged lightning bolts crackling and flickering; sparks
  rising. Not a cone of translucent spikes around the figure.
- `height` and `radius` are the body's own (before the actor's scale), not bigger: the aura is a child of the actor.
- Brightness is set for the cinematic renderer's bloom: flames about 1.5× the colour at 0.24-0.34 opacity, bolts 5×.
  Brighter, and bloom turns the fighter into a white blob; check with `cine` on, not only `cine=off`.
- Tongues between the camera and the body fade, so close-ups show the face.
- `flare` (0..1) for power-ups and beams.

## 7b. Small and comic fights

Not every fight is a battle. A king swinging a sword at two children, skeletons shooting at them in a tunnel, a cart
bowling them over: these can be quick and funny, but they obey the same physics. Examples in `ironFilm.js`:
`directThrone` (the King's sword) and `directTunnel` (the skeleton archers and the minecart).

- **Make the threat real, then let it miss in a funny way.** The King's chop is a full overhead blow; the twins dive
  apart in a heap; the blade bites the floor and sticks, and the King heaves at it, bracing a foot, through his whole
  line. The joke is in the reaction, not in breaking the physics.
- **A weapon that meets the set damages it.** A blade that goes into the floor cracks it (a crack decal that appears
  at the blow and stays, chips of stone); an arrow sticks a hand's breadth into a post or the floor, with a puff of
  splinters. Nothing passes through and leaves the surface whole.
- **Solve the weapon onto its target.** A held prop is fixed to the hand, so aim the arm: search the arm angle until
  the tip is where it must be (`chopAngle`: the tip 25 cm into the floor), then, while it is stuck, move the body by
  however much the tip drifted, so it stays exactly where it bit. Breathing and bracing move a body by 10-20 cm.
  A weapon fixed along the forearm points up when the arm swings down: turn the wrist for a chop.
- **Projectiles fly.** Every arrow, bullet or thrown thing has a start (the bow, the hand), a flight (about 18 m/s
  for an arrow: a few frames, so give it a shot that shows where it lands), and an end where it stops or breaks.
  Things do not appear already stuck in a wall.
- **Vehicles and their victims.** Put the victims in the vehicle's path (on the rails, within its width), work out
  when its front reaches each one from its motion (`SKEL_HIT`), and throw each one from that moment: an arc over
  the vehicle, a tumble while airborne, a landing and a slide, beyond where the vehicle stops. A victim off the
  rails, or beyond where the cart stops, cannot be hit by it.
- **Cover is a real object.** Characters taking cover crouch behind something solid between them and the shooter
  (the tunnel's posts), and the shots land in it.
- **No teleporting.** A character who must be somewhere else by a line gets there on screen: the twins sprint to the
  posts between "Skeleton archers!" and the first arrows, instead of jumping 7 m in one frame.

## 7c. Props look the same all the way through

A prop the story returns to (a door, a gate, a statue) must look the same each time, apart from what the story does
to it on screen (cracked, mended, opened).

- **A picture painted across two boxes**: each box's face is seen with its own left and right. On a box's front
  (−z) face, +x is on the viewer's left, so the box on the −x side shows on the viewer's right from the front: it
  must carry the right half of the picture there and the left half on its back (`ironDoor`: the golem was split
  in two, its halves swapped, on the door's front, and whole on its back).
- **Lights a prop carries** (glowing gems) must not recolour the whole prop at night: a glint, not a wash.
- Render the prop straight on from every side it is seen from, in each scene's light, and compare.

## 7d. Weapons: forged and polished, never sticks

The user saw the Praetorian guards of *The Age of Broken Blocks*, episode 1, "holding sticks": a sword that was a
plain grey slab on a bar, and a spear that was a brown pole with a small grey cap. In a battle the weapons are on
screen in every shot, so they must look made, and be worth looking at.

- **Every weapon is built, not a single box.** It has the parts a real one has, each its own box:
  - **sword**: a wrapped grip (leather bands), a pommel with a stone, a crossguard with flared quillons, a blade with
    bright bevelled edges either side of a darker fuller, and a point;
  - **spear**: a grained shaft with iron bands and a butt cap, a socket and a gilt collar, and a leaf-shaped head,
    widest a third of the way up, with a raised midrib and bright bevels;
  - **axe**: a banded haft, a bearded head with a bright edge;
  - **bow**: curved limbs, a grip, a string (`film/guides/ARCHERY.md`).
- **Polished metal**: steel low in roughness (0.06-0.16) and high in metalness (0.9+), edges brighter than the
  flat, so the blades catch the fire and the sky. Gilt fittings (guard, collar, pommel) at roughness 0.2.
- **It reads at a glance, even small**: the silhouette must say "sword" or "spear" in a wide shot, so the guard is
  wider than the blade, the spear head wider than the shaft.
- **Each side its own steel**: the realms' blades differ in colour and fittings (gold-hilted Praetorian steel,
  black-iron horde blades with a cyan glow, copper fittings for the north), the same for every soldier of a side.
- **Built once, used everywhere**: the shared `sword()`, `spear()` and `axe()` in `src/cinema/brokenCastGemini4.js`
  (the episodes import them). Improve those, not a copy in one film.
- **Check**: a still of the weapons close, in the battle's own light, before the battle is rendered, and the battle
  stills read for "what is in their hands".

## 7e. Intensity: the battle must feel dangerous

After episode 1 a viewer found the siege's fighters "somewhat stiff" and the clashes "quiet". What makes it intense,
besides the sound (`check-film-sound`, done with the sound work):
- **Camera**: a shake on every heavy blow (a decaying shake of 0.15-0.3 m, with a little roll), stronger on the hero's
  blows and the blows he takes; a 5-8% punch-in of the lens on the heaviest, easing back over half a second; a
  hit-stop (`stop`) on every one of them. Episode 1's `SHAKES` and `KICKS` in `brokenFilmGemini4.js`.
- **Bodies never stand at rest in a battle**: fighters not trading blows still sway, step and look about, shields up;
  the ones in a duel lunge and recoil (`lunge`, knockback). A figure holding one pose for more than a second in a
  melee reads as stiff.
- **The background fights too**: duels in the depth of the frame, bodies falling, arrows crossing, dust and embers.
- **The hero's last stand** gets its own beat: the close shots, the heaviest shake, a slow-motion moment or a
  hit-stop, and the sound of it is a layer above the battle bed.

## 8. Workflow and checks

1. Study a reference when the user gives one (section 9). Write the beats; budget the time (`pause`).
2. Map the set; list solid props.
3. Write the fighters' paths and blows; run the choreography tests (reach, spacing, props, clear lines, the end
   positions, shot lengths): `node scripts/test.mjs --files tests/<fight>.test.js`.
4. Wire it into the film: impacts, poses, auras, effects, sound, shots. Keep the scenes around it consistent (the
   heroes' and villains' positions handed over, beams aimed at the new places).
5. A pose study of every heavy blow and clash (`film-pose-study.mjs`): side and top views at the wind-up and at
   contact. The wind-up shows the striking shoulder drawn back; the contact shows it driven through, the fist on the
   target's front, the other arm back, the legs in a stride, and the two bodies apart.
   Stills of every second with `probe-film.mjs` (cine off), tiled into one sheet with ffmpeg `xstack`; look at every
   frame. Then stills with `cine` on for auras and lighting.
6. `check-film-solids.mjs` over the scene and its neighbours: `clean`. `check-film-shots.mjs`: no new problems.
7. A preview clip (`--query=cine=off --from --to`), a contact sheet of it at 3 frames a second, then watch it.
8. Fix, and re-render only what changed with `--redo`.

## 9. Studying a reference video

- The user may download it (`yt-dlp`); keep it under `outputs/references/` (never commit or deploy video).
- `ffmpeg -vf "select='gt(scene,0.12)',showinfo"` for cuts (it undercounts under motion blur; check with sheets),
  `fps=2,scale=320:-1,drawtext=...,tile=6x7` for contact sheets (give `drawtext` a `fontfile` on Windows), full-size
  key frames with `-ss <t> -frames:v 1`.
- Without a file: a YouTube tab in Chrome can be read frame by frame by drawing the `<video>` to a canvas from the
  page (seek, wait for `seeked`, `drawImage`), tiled into sheets and shown in the page for screenshots.
- Gemini can watch a local clip through Antigravity: cut a 720p clip into an empty folder and run
  `agy -p "<what to describe>" --model gemini-4-argon-high --sandbox` there; it reads the file with its own tools and
  needs no command permission. Ask it to say first whether it saw the frames: without the file it only reads the
  page and will describe generic technique instead.
- Take the craft, not the content: no characters, designs or shots copied.

## 10. Mistakes made once (do not repeat)

- The first fight was three identical dash-punches at one spot: no wind-up, no reaction, no knockback, no rhythm.
- Cameras at 3 m from 3 m fighters: torsos filling the frame.
- Punches thrown with the shoulders turning the wrong way (the twist's sign reversed), no whole-body turn, and fixed
  lunges that left the fighters inside each other's reach: two bodies bumping chests instead of a fight.
- Shockwave rings 4.5 m wide and opaque.
- The fight staged next to a free-standing door: fighters and a blast went through it while it stayed whole.
- A laser fired through a rubble pile; a villain standing with an arm in a block; a villain lying face-down with
  his arms in the ground; the blown-away villains flying through the palace on a shallow arc; a child walking
  through a pillar on the way to the King. All found by `check-film-solids`, none visible in a handful of stills.
- Auras far too bright under bloom.
- The iron door's golem painted with its halves swapped on the door's front, and its gems' lights turning it teal.
- A king's sword chopping beside a child instead of between the two; its tip sliding 60 cm along the floor while
  "stuck"; skeletons standing off the rails yet bowled over by the cart; arrows found already in the wall; children
  jumping 7 m in a frame to take cover.
- A helper named like an imported constant (`S` is the director's "facing south").
- `ffmpeg` not on the shell's PATH: renders fail at the encode; set `FFMPEG_PATH`.
