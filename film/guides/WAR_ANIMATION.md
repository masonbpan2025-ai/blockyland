# War animation: the craft of a blocky war film

How to make a Blockyland history or war film move, cut and hit like a good blocky war animation. Written for *The
Warring States* series (the first episode: `src/cinema/warFilm.js`), from a frame-by-frame study of a well-made fan
war animation (`outputs/references/villager-pillager/`, analysed by Gemini through Antigravity: `analysis-c*.md`).
**Take the craft, never the content**: no story, character, design, shot or music of the reference is copied; our
films tell their own stories (here, Chinese history) with their own cast and sets.

The rules below are what made the reference feel smooth, epic and funny, written as things to do.

## 1. Cutting

- **Open in medias res.** Start the episode with about 15 s of peak tension (a burning gate, a betrayal, or a
  hilarious clash), then the title card. Never open with a narrated map or faction lecture: a film that opens with a
  slow tour of its world loses viewers before the story starts, and the realms are better introduced while something
  happens. Picture and sound come from the film itself: `story.coldOpen` in the story file (`claudeDirector.js` shows
  the clips, the film's soundtrack copies their sound). Take four to six clips where no narrator speaks, cut hard on
  action, one spoken line at most. Rules and the worked example: `outputs/broken-blocks/GUIDELINE.md`, "Open in medias
  res".

- **Cut often.** The reference averages **2.7 s a shot**: 1-1.8 s in action and work, 3-4.5 s for a wide view to
  take in or an emotional reaction. A shot on one face rarely runs past 3 s: cut to the listener, a closer angle, a
  wider one. `warFilm.js` does this automatically for any held shot on one actor longer than 5.5 s (coverage).
- **Alternate wide chaos and small duels**: about 3 s of a whole battle, then 2-3 s of two fighters, then back. Never
  stay wide for more than one beat; never stay on one duel so long that the battle is forgotten.
- **Hold the establishing shots** (an aerial of the city, a mountain, an army) 3-4.5 s, locked or slowly moving, so the
  eye can read them; return to the same aerial angle when a place changes (the city before and after).
- **Cut on action**: mid-stride, mid-swing, at the top of a jump; on the downbeat of the music in a montage. Use
  **whip-pan match cuts** (`whipCam` in `claudeDirector.js`) to carry energy from a commander's gesture straight into a
  blacksmith hammer or a sprinting squad (`villager-pillager` clip 2), and **foreground wipes** (a raised axe blade,
  banner, or galloping horse crossing the lens) to reveal a rack-focused reaction behind it (`villager-pillager` clip 3).
- **Protect peak battle windows from continuous narration.** Give major clashes **8-15 s of un-narrated action** (via
  story `pause`), using short shouted commands or visual turning points (a snapped weapon rolling across the grass in
  rack focus, a falling banner, eyes widening) instead of documentary voiceover ducking the whole fight.
- **Dissolve** between places and across time (a night passes); hard cut inside a scene.
- **Plant a gag in the background of a serious shot**, then cut to it close for the punchline, then straight back.

## 2. Camera

- **Never completely still.** Even a two-second close-up creeps in, drifts or turns a little, so the background moves
  against the foreground (`shaken` in `warFilm.js` adds a slow creep to every shot; the director adds a breath of
  handheld drift).
- **Low angles for power** (a king, an army, a wall, a giant); **high or bird's-eye angles** for the small, the busy,
  the defeated, and clear spatial race/collision geography; **ground level** for marching feet and charging hooves.
- **Shallow focus on faces and duels** (`shot.lens = { fstop: 2.2-2.8, focus: actor }`): long-lens close-ups (fov
  22-30) and medium duels with the background army soft; deep focus for establishing wides; rack focus from a broken
  weapon or foreground prop to the shocked fighter behind it (`fight-reference` 11:16, `villager-pillager` clip 2/3).
- **Over the shoulder & aperture threading**: frame close-ups past a blurred shoulder/helmet, or dolly smoothly
  *through* a gap between ranks of spearmen from a King close-up straight out to an extreme wide of the whole army or
  fleet (`villager-pillager` clips 3-4).
- **Track alongside a charge or a ride** at its speed (`follow` / `track` / `orbitCam`), low by wheels and hooves, with
  foreground grass, flames, or snow whipping past the lens for speed parallax.
- **One long compound move** (a crane up from the faces to the whole scene) to calm the pace after a run of cuts.

## 3. Faces and bodies

- **The brows act, and eyes lead head turns.** On a blocky face the brows (tilt, height) and eyes (open, gaze, crescents
  for laughing; `angry`, `fierce`, `strain`, `dread` in `claudeFace.js`) carry the acting; keep hats/crowns clear of the
  eyes in close-ups. Eyes dart toward a threat a beat *before* the head finishes turning (`villager-pillager` clip 3).
- **Every gesture has a counter-move and a settle**: a chin lifts before a nod, the body dips before it stands, a hammer
  rises before it falls, and everything eases out at the end.
- **Nobody is a statue**: idle breathing, weight shifts, head turns (`story.gestures`), combat facial overrides
  (`combatExpression`), and `CHARACTER.md` for every walk and run.
- **Crowds propagate in waves, never in lockstep**: offset steps, draws, turns, and victory cheers by 2-6 frames (and by
  radial distance for shockwaves and routs; `villager-pillager` clip 4). Never let a row of soldiers raise arms in
  synchronized `CHEER` poses on the same frame or stand idle watching a hero duel behind them. Fill medium-shot edges
  with living ranks so an army feels huge (instanced crowds are for far ranks only).

## 4. Fighting & 5-Stage Large-Battle Structure

### Three ways to fight, and no other weapons

The user, episode 2: "don't use spear at all. We don't have a spear battle skill, and the soldiers with spear looks super
stiff ... there should be only 3 ways of fights in any battle scenes". In every battle of every film:

1. **Horse**: cavalry and knights, ridden and fought as `HORSE_RIDING.md` says (the game's horse, a real gallop, the
   rider seated and leaning, a sword in hand).
2. **Bow**: archers and crossbowmen, drawn, aimed and loosed as `ARCHERY.md` says (the arrow leaves at the release, flies
   at a real speed and lands on a body).
3. **Sword and axe**: every soldier on foot has a sword and a shield; the enemy may carry axes, fought exactly like
   swords (`SWORD_FIGHT.md`: binds, blocks, ripostes, shield bashes, knockdowns).

No spears, lances, halberds, pikes, staves or anything else in a fighter's hand: they have no fighting skill behind them
and they look stiff. Siege engines (the ram, the ballista, chariots) are engines, not weapons in a hand. For variety
give the armies and the generals different swords (a bronze-hilted jian, plain iron, copper hilts, a netherite blade
for a chief) and different axes, never a different kind of weapon. Every fight is rigged and physical as
`RIG_ANIMATION.md` says: bent elbows and knees, the weapon gripped and solved onto its target, hit-stop, knockback.
Close fights are actors with blow lists; armies use the same swords in their instanced templates (`qiSwordsman`,
`yanSwordsman`, `bogAxeman` in `brokenFilmEp2.js`). `film/scripts/check-film-weapons.mjs` finds a spear or a lance on
screen.

- **Stage every major battle in five readable phases** (from `fight-reference` 9:54-11:45 and `villager-pillager` clip 4):
  1. **Scale & Geography:** opposing armies facing across clear ground, commanders/banners establishing both sides;
  2. **Collision Impact:** high wide of the two lines meeting, hard-cutting straight to grass-level impact at the seam;
  3. **Combined-Arms Relay:** alternate 2-3 s beats across heavy vanguard breakers, advancing staggered ranged lines,
     flankers/cavalry, and one brief 2 s visual gag—never a monotonous string of identical 1v1 sword swings;
  4. **Champion Escalation & Arena Pocket:** an enemy champion/boss breaks through, clears an uncluttered 6-10 block
     foreground pocket, and triggers the centerpiece hero duel (with background troops still fighting out of focus);
  5. **Visible Rout & Aftermath:** a physical turning point (broken weapon, shattered shield, fallen banner), enemy ranks
     crumbling outward in a wave, bruised heroes amid persistent terrain scars and stuck arrows.
- **Night sieges & verticality (`villager-pillager` clip 1):** layer drifting foreground smoke with cool moonlit stone
  and warm amber torch/window rim light so dark soldiers read cleanly; escalate vertically with staggered siege ladders
  hitting parapets, rampart grapples, and defenders hurled off walls.
- **Weapons are forged and polished, never sticks**, and the battle feels dangerous (directional `kickCam` shake and
  5-8% punch-in on heavy blows, 3D curved blade smears instead of blinding bloom orbs, bodies never at rest):
  `film/guides/FIGHT_SCENES.md` sections 1b, 6, 7d, 7e.
- **Slow wind-up, fast snap, slow aftermath**: wind-up ~0.3-0.6 s, strike 2-4 frames with a 3D blade smear
  (`createBladeSmears`), **2-4 frame hit-stop**, then pose hold / bind (`0.2-0.9 s`) and ballistic knockback (g = 9.8,
  tumble, single bounce, skid, persistent crater via `createTerrainScars`).
- **Blocks and parries** spark without whiting out the blades; heavy blows splinter shields and gates; arrows that hit
  heavy armour glance off, and arrows that hit shields/giants stay bristling (`attachStuckArrow`).
- **Volleys ripple**: archers loose in a staggered wave over 0.3 s; arrows fly on real arcs with crisp bolt streaks
  (`createBoltStreaks`) and stick where they land.
- **A beat of stillness before a catastrophe**: 1.0-1.5 s of faces (shrunk pupils, wide eyes, a look exchanged, music
  dipping) before a charge or blow lands makes the impact hit twice as hard.
- Follow `FIGHT_SCENES.md` for choreography, `auditBattle()`, and checks.

## 4b. Armies: a battle is hundreds, not a dozen (Lord of the Rings scale)

The user, after episode 2's first battles: "too short and not intense enough, and there are only a handful of
soldiers... I want to see large groups of armies, cavalry, drums, arrows, sword fights, siege... All battle scenes
should reference Lord of the Rings and should involve large groups of arms, and should be intense and historical."

- **One polished soldier, duplicated: never a second, cruder figure for the crowd** (the user: "Why would you create
  some different looking soldiers, and they don't have polished look and they look like toy figures ... You should
  create one polished soldier with good look and duplicate a lot of them"; "You already have the horse mob from the
  game ... Didn't I mention clearly in the guideline that you should re-use the mobs in the game as much as
  possible?"). Every man of an army is an instanced copy of a finished cast figure (`createModelArmy` in
  `cineArmy.js` over `modelCrowd` in `cineCrowd.js`): the Qi soldier (`qiMariner`: gold-studded lamellar, hood and
  crest), the mountain raider, the Dire Horde raider, the bog-bender, each with its rig (limbs that swing and bend),
  armour and painted face (captured once per expression: fierce, stern, dread, dead). Variety comes from small changes
  to the one template (a shield added, a bow instead of the spear), never from a new figure. Horses are the game's
  horse (`gameHorse`, its coats for variety, its barding for chariot teams); beasts are the film's beast actors. The
  crowd costs one draw call per mesh of the template, so it stays as fast as the box figures it replaced, and the
  copies look exactly like the soldiers of the duels around them. The box figures of `createArmy` stay only for tests.
- **Write the battle plan before placing a man** (the user: "The enemy soldier is march right behind the Qi soldiers
  and the Qi soldiers are just drumming as if nothing is happening ... evaluate the battle scene carefully ... make
  the battle scene realistic and reasonable"). In the film file, above the armies, write the field (where the city,
  the wall, the gate, open ground, other sets are), each side's place and facing at every phase, and the phases with
  their lines (episode 2's Yan: siege at the wall facing it; the relief host marching in from the west in order,
  spearmen, archers behind, drums at the rear facing the march, allied horse on a flank level with the foot; the
  raiders turning from the wall into a line; volleys; the cavalry into the flank as the lines close; the rout). Then
  check it from above: render the field top-down at each phase (a camera 40-60 m up) and look for a unit behind the
  wrong side, two units in one place, a unit facing sideways to the action. Rules from it:
  - **Allies wear the host's colours** (or carry its banners): episode 2's Wuzhong horsemen in brown leather, riding
    behind Qi's lines, read as the enemy;
  - **nobody faces sideways to the action or carries on as if nothing happened**: drummers face the way their host
    goes and beat it forward; a besieging army faces the wall until it turns to meet the relief;
  - **every unit is somewhere sensible at every moment of every shot**: a reserve waits behind its own line, a flank
    guard beside it, never in front of another unit's charge;
  - a relief battle follows its history: the besiegers busy at the walls, the relief army arriving in order, the
    besiegers turning, the clash, the defenders on the wall shooting into the besiegers, the rout away from both. The hero duels stay actors (blow by blow, `brokenBattle.js`,
  `SWORD_FIGHT.md`); around them, **instanced armies** from `src/cinema/cineArmy.js` fill the field: 100-180 per
  side, foot (spear, sword, axe, bow; shields), cavalry (horse and rider, a gallop with the legs in sequence, lances),
  beasts (frogs, ravagers, wolves). One InstancedMesh per body part keeps it as fast as a dozen actors (measured:
  episode 2's Yan battle frame costs the same with its 300 instanced figures on or off).
- **Each soldier is a pure function of time**: `soldierAt(slot, t, plan)` from a `formation()` slot and a plan
  (`advance` keys: march, halt, charge; `fight` window for the front ranks, each man's blows offset; `die(slot)`: when
  he falls, and he stays down where he fell; `rout`: the unit breaks one man at a time and runs). Write the battle as
  keys tied to the story's lines (`X('n-yan')`), never in absolute seconds.
- **The machinery of war, on screen**:
  - **drums** (`createDrums`): drummers beating at the march (90-100 bpm) and doubling for the charge ("when the drums
    double, cavalry, charge!"). **The drummers are soldiers of the army they drum for**, in its uniform, helmeted and
    armoured, faces yelling on the beat (pass `colors`), the drum tilted toward them and low enough that the face
    shows over it, and filmed from the front. A drummer in plain brown behind a blue army read as the enemy (the user:
    "the drummers seem to wear enemy uniform, but Qi's blue army is marching in front of them");
  - **volleys** (`createVolleys`): every archer **draws** over the second before (`f.draw`) and looses within 0.35 s of
    the call, on ballistic arcs (flight time = distance / 30 m/s, apex a quarter of the range), **aimed at men**:
    `aimVolleys()` in episode 2 picks a man for each arrow, leads him to where he will be when it lands, and about one
    in four strikes and drops him there (his `die` time; the losers' `contactTimes` are computed after). The rest
    stick in the ground among the ranks and stay (`stay`, 9 s). While a volley is coming down the men under it raise
    their shields (or their arms) and their faces go afraid. An arrow that lands and does nothing is a prop (the user:
    "the arrow falls down but nothing happened to the soldiers standing there");
  - **cavalry** that rides *through* a line: the men in its lane fall as the wedge's head reaches them (`die` = the
    time the wedge arrives), not at random;
  - **siege, as the period fought it** (look it up first): ladders go against high walls, not against a palisade a
    man can see over. For a Spring and Autumn stockade the shock arm was the **war chariot**: four horses abreast in
    barding, a crew of three (the driver in the middle, an archer on the left, a dagger-axe man on the right), formed
    up in front of the foot, charging in a staggered wedge and smashing through; each log they hit falls and stays
    down, and the foot pours through the gap after them while the enemy breaks (episode 2's Lingzhi; the user: "you
    are not supposed to climb those blockade. There should be war wagons rush through to break the blockade").
    Before a charge, clear its lane: chariots never drive through their own infantry.
- **Magic and beasts, when the story has them** (episode 2's Chu, the bog-benders): beasts that rise out of the
  river and charge in waves (hounds first, frogs leaping, ravagers last and heaviest), fireballs from the witches'
  barges (`createFireballs`: a glowing core, a trail, a blast where it lands) and lightning from the sky
  (`createLightning`: a forking bolt held a few frames, a flash). **Magic kills where it lands**: the men within a
  metre and a half of a blast fall at that moment. Rain over the field, and the witches' fire going out with the
  turn of the battle.
- **Shape of each battle (the 5 stages of section 4, at army scale)**: (1) the host on the march, drums, a crane shot
  over the ranks; (2) the volleys and the charge, the lines meeting; (3) the melee with the hero duel in the middle
  and the armies fighting in the depth of every shot; (4) the turn (a cavalry wedge through the flank, a gate broken,
  the beasts falling); (5) the rout, one man at a time, and the pursuit. 25-40 s for a major battle, with 8-15 s of
  un-narrated action (story `pause`), shots of 1.5-2.5 s (`CAMERA_SHOTS.md`).
- **Ground for armies**: level the field (`box(..., B.AIR)` over the bumps) so ranks do not pop a block up and down,
  and keep cameras out of the ranks: a camera inside a marching formation shows nothing but giant heads (episode 2's
  first "Archers—loose!" shot). Put the camera on the flank, high on a crane, or behind the last rank.
- **Every soldier is armed and armoured like the soldiers of the duels** (the user: "All soldiers should have armor,
  helmet, and face and face expression that goes with the scene and the story, just like those soldiers in the sword
  battle scenes"): a helmet with a crown, a neck guard (from behind, a bare skin-coloured head reads as faceless),
  cheek guards, a brow rim and a crest in the side's colour; a lamellar cuirass and skirt, shoulder guards and a belt;
  the weapon held the right way (positive arm angles swing forward in `cineArmy`: a spear carried upright, levelled
  in the charge and the fight; a lance couched forward; a bow held out in front). Episode 2's crowd once carried its
  spears tip-down behind it, its lances backwards and its bows behind its back, unseen until stills were looked at.
- **Nobody in the ranks is a statue** (the user: "the soldiers are just standing there not moving"): a man waiting
  shifts and looks about, and every few seconds shakes his weapon over his head and yells (`brandish` in
  `soldierAt`, offset per man so it ripples); under arrows he ducks behind his shield; in a crew everyone has a task.
- **Every soldier has a face, and it acts** (the user: "soldiers in the army have no face... show battle facial
  expressions that go with the scene"). `cineArmy.js` gives each instanced man eyes, pupils, brows and a mouth, set
  by `expressionOf()`: stern on the march, fierce in the charge and the melee (brows driven down, mouth open in a
  battle cry), afraid in the rout (brows up in the middle, eyes wide), eyes shut in death. Beasts have eyes too.
- **The losers give way where the winners reach them**: `contactTimes(losers, plan, winners, plan)` gives each man
  the time an enemy comes within 0.7 m; set it as his `breakAt`, and he breaks there, alone, before the general rout.
  A man who breaks **throws his weapon down** (it falls from his hand and lies where he broke: `drop` in
  `soldierAt`) and runs with his arms flailing and fear on his face. Nobody stands still while the enemy walks
  through him; beasts rout too.
- **A rout never vanishes or jumps**: the fleeing run on, continuously, out of the picture; route the flight over
  open ground (not up a cliff, into a wall or across another set).
- **The battle ends on the defeat**: a shot of the break (weapons going down, the turn), then a shot of the flight
  with the dropped weapons in the foreground and the winners advancing past them.
- **Machines and riders do their job**: a siege engine fires on every release of its arm (a bolt that lands among
  the enemy), a ram swings with its crew, ladders carry climbers, cavalry rides through the line and on out of the
  field instead of halting in the enemy camp.
- **The heroes' pocket and the lens's pocket**: an instanced man never stands on an actor (he steps aside to 1.7 m)
  or within 2.6 m of a low camera (the crowd parts round the lens). Look at a still of every battle shot and run
  `check-film-crowdcam.mjs`: cameras placed by coordinates alone sat in the cavalry, in the ranks and behind the
  enemy's backs. Shoot an enemy from the front to see its faces.
- **Know the ground before you place an army**: render a top-down view of the field at the battle's time (a camera
  60 m up) and look for other sets. Episode 2's Yan field was first laid over the Eastern Palace's yard (its
  levelling box cut the hall's wall), and Westmarch's armies stand beside the black Qin wall and its towers. The
  set-map tool (`film-set-map.mjs`) misses raised ground and props; the picture does not.
- **A siege must look dangerous** (the user, of episode 2's first Yan siege: "the front of the city is almost empty with
  only a handful of enemy right under the city ... That's like enjoying a good view rather than fighting a siege"):
  - **the city is a city**: walls the length of a street front (episode 2's Yan: 76 × 57 m of curtain wall, 8 m high,
    crenellated, towers at the corners and along the front, roofs inside), not a keep the size of a house. Episode 1's
    citadel (96 × 92 m, 10 m walls, gate towers, moat) is the scale; build it in the episode's own sets;
  - **the attackers keep coming**: waves running at the wall across the open ground in front of it, from more than one
    side, so every wide shot of the wall has men running at it and more behind them;
  - **the defenders fight back from the walls**: a crossbowman or archer every couple of metres along the walk, each
    spanning, aiming and loosing on his own rhythm, and their bolts drop some of the runners (about a third: enough
    to see the cost, few enough that the wall foot fills up); the siege engines on the walls shoot into the crowd;
  - **ladders, and fights at the top**: ladders against the wall, men climbing one after another, a fight at each
    ladder head with a defender, and the man thrown back down off the wall (a ballistic fall, he stays down);
  - **look at every shot of it for an empty frame**: a camera on the wall that looks out over empty grass and a pond
    tells the audience the city is safe. Aim it where the assault is.
- **Learn from the siege that worked** (episode 1's, `brokenFilm.js` `directSiege`): nothing on its field is idle. The
  attackers keep coming in waves, the archers on the wall draw and loose without pause, defenders are thrown back on
  ballistic arcs, duels with hit-stop and sparks run in the foreground, the ram's hits throw splinters that stay, and
  under all of it a drum beats every 0.45 s from the charge to the end, with a whoosh for each volley, a thud for each
  ram hit and a clang for each clash. Before staging a battle, watch that one and match its density.
- **Historical first**: look the battle up (episode 2: *Zuo Zhuan*, *Shiji*: Qi's march north to save Yan with
  Wuzhong's 2,000 horsemen as guides; Wey's duke and his cranes, "let the cranes fight for you"; Qi rebuilding Wey at
  Chuqiu), stage what happened, and mark an invented battle as invented in the story file (the Chu battle at Reedford:
  at Zhaoling, 656 BCE, Qu Wan made a treaty without a fight).

## 4c. Design every battle from its history, then build it

The user, after episode 2's first Yan battle: "Research the history and understand the setup of each battle ... what
the city should be like, how big it should be, what are the enemy's battle strategy ... make the battle intense and
reflect how it happened in the history, not like having a parade ... the enemy should attack really hard and Yan will
have a hard time defending, and then Qi showed up, and it can't be a one sided win either ... both sides best leveraged
their strength ... a heated tie, and then Yan opened the city gate and rush out to defeat the enemy with Qi."

Before a line of code, write the battle's design (episode 2: `outputs/broken-blocks/episode 2 - The First Hegemon/battle-design.md`):

1. **History**: what happened, who fought, where, the outcome. Mark what the film invents.
2. **The ground and the city at the period's scale**: Yan's capital (the Liulihe site) had layered rammed-earth walls
   6-9 m thick, an 829 m north wall and a moat 7-8 m wide; build the city as a city (curtain walls, towers, a gate that
   can open, a moat, houses), not a keep.
3. **Each side's way of fighting, from the sources**, and give each its strength on screen. Episode 2: the Rong fought
   on foot, "rash and undisciplined, greedy, loyal to no one; in defeat they do not rescue each other" (Zuo zhuan,
   Duke Yin 9), and won by the lure and the ambush; Qi fought in Guan Zhong's five-man squads that "know each other's
   voices at night", advancing on the drum; Yan had its walls, its crossbows and its garrison.
4. **Phases tied to lines**, each with what every unit does. The pattern for a relief battle: the besiegers press hard
   and the city nearly falls (a breach on the walk, defenders killed, a ladder shoved over with its men, fire on a
   tower); the relief arrives in order; the besiegers turn and try their trick (the bait band, the flight into the
   pines, the ambush that brings riders down: round one to them); the relief answers with its own strength (the squads
   stepping forward on the drum); the lines lock and grind, the hero goes down, the line bends (a heated tie); a third
   force decides it (the garrison sallies from the gate into the flank); the enemy breaks band by band, weapons thrown
   down; the pursuit; the field after. Not one-sided: each side wins a round before the end.
5. **A unit table**: each unit, its model, its number, its place and job in every phase.

Then build it and check it phase by phase:

- **Top-down at every phase** (a camera 40-60 m up over the field): every unit where the design says, nobody behind
  the wrong side or in another unit, the lanes clear.
- **Clear the ground the armies use**: episode 2's Yan field still held an old 5 m voxel pillar among the Qi ranks and
  spike barricades in the horse's lane, and a pine of the new grove stood in the lane; riders and actors were lifted
  1-7 m onto them in one frame. Crowd figures now never stand on anything more than 2.5 m above the ground (`placeY`),
  but actors and set pieces must be routed round them: `check-film-motion.mjs` over the battle finds every lurch.
- **Walls have towers**: men on a wall walk stand on the open walk between the towers, ladders lean on the walk, and
  reinforcements come out of the tower doors; a first version put crossbowmen and a ladder inside the towers.
- **Every actor's path through the battle**: front-line actors, riderless horses, standard-bearers and fleeing reserves
  each need their own space; check them with `check-film-motion.mjs --from= --to=` until it says clean.
- **Stills of every shot**, `check-film-crowdcam.mjs` over the battle: cameras end up inside the crowd at the wall,
  behind a tree trunk, against a tower, beside the dropped ram.
- **Know what the earlier episodes built on the same ground.** A film's world carries every earlier set: episode 2's
  "far bank" at Reedford was episode 1's Chu harbour (open water, a dock, a watchtower, a hall on stilts), and the Chu
  bowmen first stood in the water inside the tower. Before placing a unit, look at a top-down of its ground at that
  moment and read the earlier sets' code for the area (`brokenSets.js` `SITES`); put men where the place gives them a
  footing (Chu's bowmen on its dock and deck).
- **When you build a town, re-aim its cameras.** Westmarch's houses went up after its shots were written: two cameras
  ended inside new houses and five in the new guards, mariners and the routing crowd. Rerun the stills and
  `check-film-crowdcam.mjs` after every set change, not only after army changes.
- **Time each event inside the shot that shows it.** Chu's boats had landed and emptied before 'Chu boats on the south
  flank' began, and the bowmen's first volley came after 'Chu bows on the far bank' ended; both shots showed nothing
  happening. Write each event's time from its shot (`n-bogwar + 10`: the boats arrive, `+ 10.8`: the men climb out),
  then the next shot shows its consequence (the south ranks turning).
- **Kill men where the blow lands.** A fireball aimed at the shallows killed Jin axemen who were still running across
  the field 5 m away. A death from a missile counts only for men already at its target when it lands.
- **Ease every add-on movement in and out.** The heroes' lunge in Reedford's melee stopped dead at the end of the
  fight, and eight actors jumped 0.25 m in a frame (`check-film-motion.mjs`: "slides without stepping"). Multiply any
  offset laid on top of a director's pose by a ramp at both ends.
- **A close fight is two actors, never two army copies.** Episode 2's wall fight was framed close on instanced
  soldiers, whose fight is one looping swing ("these two people seem to have no rig ... like two people wave stiff
  arms at each other"). Episode 1's battlements did it right: cast figures fighting blow by blow (`createBattle`:
  block, parry, hit, a bash that throws a man over the parapet). Any shot closer than a wide on fighting men needs
  actors with a blow list (`skirmish`), the army only behind them. On a wall walk give the fight a floor (`hold(...,
  { y })`), climbs up the ladders, and throws over the parapet or into the city (`wall: ±1`); keep the walk clear of
  army men where the actors fight, and let only the attacker press (two who press close the gap twice).
- **A siege looks like one when the wall is swamped.** Attackers come in dense masses, each running together at one
  sector (the west ladders, the breach, the centre), one mass every 5-6 s, and pile three deep at the wall foot;
  from the wall the plain, the attackers' camp and their next masses are in view. 120 men spread evenly over 70 m of
  wall and 30 s read as "a handful of enemy" (the user). Masses run (5-6 m/s), they never walk to a wall.
- **The shared world puts other places in the picture.** Episode 2's Qi harbour lay 26 m in front of Yan's wall and
  read as "a pool in front of the city". Build the scene its own ground the way episode 1 built its ruins: edit the
  chunks (snow plain, the enemy camp, hills of pine), `meshed.remesh` them into a group, put the blocks back, and show
  one set or the other per scene (`yanWinter` in `brokenSetsEp2.js`; water meshes are outside `chunkMeshes`, hide them
  by where they lie). Check the far ground too: a top-down 100 m up over the battle.
- **Tell the battle's story from its first minute.** The user asked for the alarm before the siege: a sentry sees the
  horde come down the hills, runs to wake the general (a messy, funny scene: a slip down an icy stair, a door burst
  open, a trip over the general's boots, the general out of bed with the table and under his own blanket), the general
  runs barefoot to the wall and calls the garrison out; the masses charge as he calls; he begs for help and the enemy
  chief laughs that no one will come; then the relief, its riders first and the foot behind. Every unit has to exist
  from that first minute: the horde descends and masses on the plain, the defenders and the engine's crew come out of
  the towers and up the stairs, ladders are raised when the first men reach the wall, and nobody of the relief stands
  on the field before it arrives (episode 2's heroes had plans from `-1e9` and stood there from the dawn).
- **Relief battles, three ways (episode 2)**: Yan, where the city's own sally decides it; Westmarch, where the relief
  first saves the people, sticks in the street (riders down, round one to the raiders), and wins only when its main
  body hits the flank; Reedford, where each side wins a round (Chu's bows, boats and fire against the Jin; the shield
  wall against the beasts) and nobody crosses the river, so the battle ends in a treaty, as history did.

## 5. Physics and effects

- **Debris falls and stays**: splinters, stones, mud and sparks fly from the point of impact, bounce and come to rest
  (`createBake().debris` from `cineBake.js`), and they are still there in the next shot.
- **Weight**: a heavy step or hit fires three cues on the same frame: a camera shake, a dust or dirt burst, and a
  delayed bounce of whatever rides on it (a rider, a saddle, armour).
- **Fire, smoke and embers** in the war scenes; **dust** under feet, hooves and wheels; **water splashes**.
- **Depth**: a cool fill and warm firelight, or coloured rim light, and a layer of smoke or haze between the near
  fighters and the far ranks, so silhouettes never merge.

## 6. Comedy in a war film

- The joke's timing is setup, pause, reaction, cut: let the face react for a beat (the reference holds about a second)
  and cut before it overstays.
- Comic characters stay consistent (the jolly lord who is always flustered; the keeper eager to light his fire), and
  the jokes come from the story (the lords tricked by the beacons) rather than from outside it.
- Undercut a heroic build-up with a small deflation (the arrows plink off), then let the real threat come back.

## 7. Look and sound

- Warm sunlight with soft shadows, bloom and light shafts by day; fire against deep blue at night; dawn pink for
  arrivals; ash grey for the aftermath.
- Music swells under the establishing shots and drops out for a joke or a shock; drums drive marches and battles; a
  gong marks the big turns. Every impact has its sound on the same frame as its flash.
- **Everything that moves in a battle makes its sound, and the sound comes from the battle's own data** (the user:
  "this is supposed to be a quite intense scene, but there is no people shouting, no sound of drum, no arrow shooting
  sound, no horse sound"). Episode 2's battles were enlarged after their sound was written, so whole battles played in
  silence. Generate the cues from the same constants the picture uses: a drum stroke for every beat the drummers
  strike (`beatTimes`), bow releases, a volley's whoosh and its landing for every volley time, a hit and a cry for
  every man an arrow drops, a thump for every ballista release, gallops for every ride, a crash for every log or
  gate broken, war cries while the ranks wait, the screams and the clatter of weapons thrown down in the rout. When a
  battle's timing changes, its sound moves with it. **Mind the mix's cost**: every cue is a handful of Web Audio nodes, rendered offline all
  at once. Episode 2's first battle pass scheduled 67,000 nodes (a war drum per stick stroke, at ~43 nodes each, and
  a murmur under every war cry) and the soundtrack did not finish mixing in two hours; at ~50,000 (a stroke every
  0.45 s at most, as episode 1, on a light three-mode skin) it is minutes. Thin the repeats, never drop a kind of sound. Mix a
  long film with `film/scripts/export-soundtrack-fast.mjs` (below, and SOUND_EFFECTS.md): Chromium's offline renderer
  charges every connected node for the whole length of the render, playing or not, so the one-pass mix grows with
  (all nodes) x (film length); the segmented exporter connects only each 30 s segment's own cues.
- **The sound of a real battle, never of a video game.** Steel on steel (a bright strike, inharmonic ringing, a scrape),
  shields struck, cries, an army's roar, and under the duels on screen the battle all around (`melee()` in
  `epicSound.js`). Drums are struck skins (`membrane()`: a mallet pulse ringing the skin's modes), not synthesiser
  kicks. A pure tone swept far in pitch in a moment (a sine falling 120 -> 48 Hz) is the "boo" of a game: it was
  the war drum, the field drum, the timpani and the hoofbeats of *The Age of Broken Blocks* until the user heard it.
  `node film/scripts/check-film-sound.mjs <page>` lists every such tone and must say `clean`.
- **Water is water.** Turn the water blocks' material into moving water (`cineWater.js` `animateWater`: waves,
  rings from what went in, foam) and make splashes with `createSplashes` (drops that fall back and are gone, a crown
  of spray, a ring). Never splash with `cineBake.js` debris: the chips bounce on the pool's floor and lie there like
  broken glass.
- Render at 30 fps (`story.fps`) with the cinematic renderer's motion blur (16 samples in a 180° shutter): smooth like
  the reference.

## 8. Checks before a render

The usual five, from `film/`: `check-film-motion.mjs`, `check-film-solids.mjs`, `check-film-story.mjs --still`,
`check-film-shots.mjs`, `check-film-bodies.mjs`, all `clean`, and `check-film-sound.mjs` (no game-like tones). Then stills of every shot (`eval-film.mjs` with a script that renders each shot's
middle frame, tiled with ffmpeg `xstack`) looked at one by one, against this guide.
