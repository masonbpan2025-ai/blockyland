# Episode 2 work queue (2026-11-24, from the user's notes while reviewing the theater copy)

Done in code, not yet verified on screen:
- Yan: duel on the snow (n-riders, DD0 in brokenFilmEp2.js; skill-test grammar), lure (n-lure) and ambush (ba-ambush)
  cut (CUT_LINES), stockade at Lingzhi cut (n-stockade), Qi foot charge at a run with wedges (breakQi/breakRong),
  Balin and Haldor armed through the Yan battle, scenery fixes (floating snow, winter ground, cameras).

Done 2026-11-24 and in the theater build: Yan review (leftover shots dropped/renamed, wedge and knot shots, volley on the
Rong, Haldor's order ends on "Charge!" and the run starts on it, ground follows the winter set, hills ground for crowds).
Still to check on Yan: the pursuit crowds may hover over the snow hills (verify y against the winter heightAt).

To do, in order:
2. Westmarch: the Dire horde has no proper rig, stands waving arms ("Qi strikes the horde's flank", 9:44 old build):
   rigged men who run, turn the body and swing per film/guides/SWORD_FIGHT.md and film/guides/tests/SWORD_FIGHT.
3. Check scripts: sword fight behaviour (SWORD_FIGHT.md), horse riding (HORSE_RIDING.md), arrow shooting
   (ARCHERY.md) — film/scripts/check-film-*.mjs, plus README rows.
4. Reedford: the coalition march ("Eight-realm coalition", 10:33 old build) walks too slowly: fast, intense march.
5. Reedford: fireballs and lightning ("Lightning on the ranks", 11:34) fall and do nothing: convincing effects
   (men thrown, burning, scorch marks that stay, shock, smoke). "Hold yourself to a high standard."
6. Checks over the whole film (scenery, crowdcam, motion, outfits, weapons, shots), soundtrack re-mix, theater rebuild.
7. Reedford, Chu army: holds an improper axe; use the game's axe item (reuse game items, the guideline); bodies rigid, no
   running or turning ("The bog-warriors waver", 12:01 old build): SWORD_FIGHT.md and film/guides/tests/SWORD_FIGHT.
8. Yan, found in review: riders west of the city floated in the air (G() read the old towns); fixed with a winter ground.

Status 2026-11-24 (later): done in code, not yet in the theater build and not yet checked on screen:
- every army's men fight with their bodies (meleeMotion in brokenFilmEp2.js; kept out of cineArmy.js until episode 1's
  session says its render is done); every axe is the game's iron axe (GAME_AXE); Chu bog-warriors charge at a run.
- Reedford: the coalition comes 24 m at a quick march (2.4 m/s) with three new shots; fireballs and bolts are aimed at men,
  throw them, stagger their neighbours, leave scorch scars, ring and flash (MAGIC_HITS, blasted()).
- ground: plants no longer lift anyone (solidGround); the field before Yan is flat snow; the house and spruces in the
  duel's lanes are cleared.
- new checks: film/scripts/check-film-swords.mjs, check-film-horses.mjs, check-film-archery.mjs (archery: clean);
  tests/cineBow.test.js (3 pass).
Still open: rerun horses + swords (stopped for low memory), fix the remaining real blows (Westmarch d5/d6 drift apart:
press: true; d6 -> g1 and d0 -> HA face their other foe: a hold step facing the one struck; the chief's overhead at
2.5 m), stills of Westmarch and Reedford, the other film checks, soundtrack, theater rebuild.

Status 2026-11-24 (evening), in the theater build: real fireballs and explosions (src/cinema/cineFireball.js, tests 4 pass;
seen in stills of "Lightning on the ranks"); army blades forward (sword check: no army flagged); Reedford march kept west
of the town wall (x -22..-18), 11.5 m at a quick march, cameras out of the buildings, the long march and rebuild shots
split; Haldor and the masons at the rebuilding; press/facing fixes for the blows the sword check flagged (chief, Dire men,
wall guard); the sword check knows riders by their horse.
Still open: the horse check and the sword check over the fixed code (both stopped twice by low memory), stills of the new
Reedford and Westmarch shots, scenery/crowdcam checks over them, the soundtrack re-mix.

Status 2026-11-24 (night), in code, not yet seen on screen (render memory short):
- the game's iron sword replaces every hand-built sword (gameSword: armies with the grip's tilt on the sword, cast marked
  mcSword); archer armies carry bows upright (bowUpright); volleys aimed where seen, shot cut while arrows fly.
- Yan's end on the road home west of the city: old horses, the walk past the border stone (x 31), the farewell, no sword.
- Westmarch: cranes cut (line n-cranes -> unvoiced n-breach; crane shots dropped; CRANES hidden); Haldor at the rebuild
  faces the people, waves, smiles; rebuild cameras placed from the street map (open z -3..5, houses z<=-4 and z>=6,
  wall x -20).
Next, in order:
1. DRUMMING (the user): film/guides/DRUMMING.md + skill .claude/skills/drumming/SKILL.md + a test of a drummer (sticks
   in the fists, strikes on the beat at the tempo, wrists and elbows, the stick bouncing off the head) + fix the
   drums in the film (createDrums in cineArmy.js draws the sticks apart from the hands; cineArmy.js is off-limits until
   episode 1's session says its render is done: do it in episode 2's code). Also the 'Drums of eight realms' camera
   films the drummers' backs: put it in front of them.
2. Westmarch battle: the Qi rush in and break the horde into knots (like Yan's breakQi/breakRong, but the Qi there
   advance along z: W_QI_S front [-58.5, -12.5] yaw AS), cameras on each knot ("The flank caves in").
3. Verify with stills (finale, rebuild, march, drums, archers, volley) and run the checks one at a time (scenery,
   crowdcam, swords, horses, archery); soundtrack re-mix; theater rebuild.

Status 2026-11-24 (late): drumming done (src/cinema/cineDrum.js, tests/cineDrum.test.js 5 pass, film/guides/DRUMMING.md,
.claude/skills/drumming; playDrums for Y_DRUMS/W_DRUMS/C_DRUMS; drum camera in front); Chu boats raised (hull above the
water, men seated); game swords seen in "The eight realms march"; rebuild shots seen and readable.
Seen and still wrong: the farewell at the border stone is washed out by the snow fog (ha-valley: lighten the look or move
the cameras closer and lower); the volley's arrows are not visible in a mid-shot still (check frames while they fall).
Next (the user, Reedford):
- frogs and ravagers do not fight: they sit at the side (no frog or ravager battle skill: "whenever you don't have the
  skill and try to invent something on the spot, it looks bad");
- the Chu soldiers rush into the alliance and fight a regular sword/axe battle (SWORD_FIGHT.md), knots and cameras as
  at Yan;
- the Chu retreat by boat (nobody walks on water); some fall into the water, a hurried defeat.
Then: the Westmarch wedges and knots; checks one at a time; soundtrack; theater rebuild.

Status 2026-11-24 (latest), in the theater build: Reedford in daylight (seen: readable); beasts sit at the river's side
(n-bogwar/ga-hold/n-turn rewritten as unvoiced n-bogwar2/ga-hold2/n-turn2, LINE_ALIAS keeps the old ids as anchors);
the Chu retreat by six boats (RET_BOATS, chuRetreat: run to the bank, climb in, row west; one in eight falls in and
sinks); beast shots renamed, "They run for the boats" aimed at the bank. Not yet seen: the boat retreat itself (stills
of "They run for the boats" and the n-turn2 shots), the landing men (C_LAND) still rout west over the water: send them to
the boats too. Still to do: Westmarch wedges and knots; the farewell's whiteout; the volley's arrows; checks one at a
time; soundtrack re-mix.
