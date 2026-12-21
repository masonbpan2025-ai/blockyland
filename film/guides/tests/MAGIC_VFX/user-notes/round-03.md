# The user's note that starts magic-vfx round 03 (2026-11-28, about 00:16 EST)

> **The user's notes filed with round-03 of the magic-vfx test**, moved here from `outputs/skill-tests/magic-vfx/round-03/user/NOTE.md` on 2026-12-03. What it attaches stays in that folder, not in git (1 file: screenshots and the like); a bare file name below is there. A path such as `round-NN/DELIVERY.md` is under `outputs/skill-tests/magic-vfx/`.

The tactical simulator: `outputs/broken-blocks/combined_arms_tactical_simulator.html` (a copy, as it was at 00:18, is
in this folder). The same night the user gave army-rush-battle the Hammer and Anvil from the same simulator
(`film/guides/tests/ARMY_RUSH_BATTLE/user-notes/round-03.md`).

## Word for word

> for magic-vfx, do the Fire-and-Shock Penetration pattern in outputs\broken-blocks\combined_arms_tactical_simulator.html,
> where Qi alliance army is the offensive side and Chu army is the defensive side. At beginning Chu army archer shoot
> and the witch use lightning to attack, then Qi alliance archer block with shield and shoot back, and then infantry
> move on, and cavalry rush to smash the enemy. Again you must use all our skills to do it like in army-rush-battle

## The pattern, read from the simulator's data (`STRATEGIES[1]`, id `fire-and-shock`)

Coordinates are the simulator's, normalised: x across the field (0 left, 1 right), y down the screen (the attacker,
here the Qi alliance, at the bottom; the defender, here Chu, at the top); t is the battle's time from 0 to 1.

| Unit | t 0 | t 0.35-0.5 | t 0.68-0.75 | t 1 |
| --- | --- | --- | --- | --- |
| Alliance archers, three blocks in a line | (.34, .68), (.50, .68), (.66, .68) | (.34, .64), (.45, .64), (.66, .64) at t .4 | (holding) | same |
| Alliance cavalry, a wedge of three troops behind the archers' centre | (.53, .82), (.48, .87), (.58, .87) | (.53, .74), (.48, .79), (.58, .79) at t .35 | (.53, .34), (.47, .38), (.59, .38) at t .68 | (.53, .24), (.44, .28), (.62, .28) |
| Alliance infantry, two blocks on the wings behind | (.36, .84), (.68, .84) | (.42, .60), (.63, .60) at t .5 | | (.43, .42), (.63, .42) |
| Chu infantry, four blocks in line | x .34 / .47 / .59 / .72, y .40 | at t .45 the two centre blocks (.47, .59) are weakened (drawn at 65%) | at t .75 the centre blocks are pushed back and apart: (.38, .33) and (.68, .33), at 35% | (.34, .26) and (.72, .26) at 20%; the outer blocks hold, then give: (.28, .38), (.78, .38) |

Volleys: archer blocks 1 and 2 into Chu's block 2, block 3 into Chu's block 3, from t 0.04 to 0.42: all three
concentrate on Chu's centre-right sector. Phases: 0 "Concentrated Barrage" (all archers focus fire on the enemy
centre-right sector); 0.38 "Wedge Shock Charge" (heavy cavalry charges in a wedge straight into the softened, disordered
enemy centre); 0.72 "Infantry Exploitation" (infantry surges into the breach to split the enemy army in two). The
simulator's summary: "Massed firepower creates the breach; heavy shock cavalry punches through it; infantry
consolidates the captured ground."

## The film's order (the user's)

1. Chu attacks first: its archers shoot and the witch uses lightning.
2. The alliance archers take it behind shields, then shoot back.
3. The infantry move on.
4. The cavalry rush to smash the enemy.

In the simulator the barrage, the wedge and the infantry overlap. The order above is the user's. Where the simulator
puts the infantry into the breach behind the cavalry, the film follows the simulator. All the skills are used, as for
army-rush-battle: ARCHERY, SWORD_FIGHT, HORSE_RIDING, CAMERA_SHOTS (and BODY_ACTING, FACIAL_ACTING, the `natural` look,
the surfaces) and this skill's own magic. The rules of 2026-11-27 22:30 hold: use the skills, invent as little as
possible, no beast, one wide and then the single fights.
