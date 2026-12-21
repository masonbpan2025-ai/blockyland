# The user's note that starts army-rush-battle round 03 (2026-11-28, about 00:08 EST)

> **The user's notes filed with round-03 of the army-rush-battle test**, moved here from `outputs/skill-tests/army-rush-battle/round-03/user/NOTE.md` on 2026-12-03. What it attaches stays in that folder, not in git (1 file: screenshots and the like); a bare file name below is there. A path such as `round-NN/DELIVERY.md` is under `outputs/skill-tests/army-rush-battle/`.

Given after bundle 4 (built 2026-11-27 23:09). The tactical simulator the user pointed to is
`outputs/broken-blocks/combined_arms_tactical_simulator.html` (a copy, as it was at 00:10, is in this folder).

## Word for word

> the coordination of archer, infantry and cavalry can be improved in army-rush-battle. Take a look at
> outputs\broken-blocks\combined_arms_tactical_simulator.html. I want you to make this battle to illustrate the The
> Hammer and Anvil offensive pattern, where the Qi army is on offensive and raiders are on defensive. Look at the
> trajectory of the the Hammer and Anvil pattern carefully. There are two lines of attack: archer and infantry both move
> forward to attack enemy infantry, and at the same time cavalry attack and defeat enemy cavalry and then got to the back
> of the enemy infantry to attack them from the back while offensive side infantry and archer attack them from the
> front. Use good camera shot to show the calvary fight first, and then the infantry and archer going forward to battle
> enemy, and finally cavalry gets to attach enemy infantry from the back. You must use all the skills with have, and our
> skills ARCHERY, SWORD_FIGHT, HORSE_RIDING and CAMERA_SHOT have all the elements needed to illustrate this well

## The pattern, read from the simulator's data (`STRATEGIES[0]`, id `hammer-anvil`)

Coordinates are the simulator's, normalised: x across the field (0 left, 1 right), y down the screen (the friendly
side, here Qi, at the bottom; the enemy, here the raiders, at the top); t is the battle's time from 0 to 1. The
canvas is 16:9.

| Unit | t 0 | t 0.35 | t 0.65 | t 0.85 | t 1 |
| --- | --- | --- | --- | --- | --- |
| Qi infantry, three blocks (the anvil) | x .38/.50/.62, y .76 | same x, y .50 | (holding) | | y .47 |
| Qi archers, two blocks behind them | x .42/.58, y .86 | y .64 | y .64 (shooting) | | y .64 |
| Qi cavalry, two troops (the hammer), right wing | (.76, .78), (.83, .82) | (.85, .46), (.90, .48) | (.76, .24), (.80, .20) | (.58, .34), (.64, .32) | (.54, .37), (.60, .36) |
| Raider infantry, three blocks | x .38/.50/.62, y .36 | y .42 | | (.36,.41) (.50,.42) (.60,.42) | broken: (.30,.32) (.48,.41) (.66,.35), fading |
| Raider cavalry, one troop, their left wing | (.78, .36) | (.82, .40) | (.93, .22) at t .6, fading | | (.96, .12), gone |

Volleys: archer block 1 into raider block 1 and archer block 2 into raider block 3 (the two outer blocks), t 0.05 to
0.65. Phases: 0 "Approach & Volley" (archers loose while the infantry marches to pin the enemy centre); 0.35 "The
Anvil Locks" (the infantry engages head-on; the cavalry swings wide round the right flank); 0.70 "The Hammer Strikes"
(the cavalry wheels inward and charges into the unguarded rear). The simulator's own caution: "The anvil must hold
long enough for the hammer to arrive. If the infantry breaks early or the cavalry loses the flank battle, the maneuver
fails."

So the cavalry meets the raiders' cavalry at about t 0.35, on the right wing beside and a little ahead of the infantry
fronts; beats it and drives the survivors off to the far corner; rides on past the end of the raider line, behind it
(t 0.65); wheels left and strikes the backs of the right and centre blocks (t 0.85); the raider blocks break and run
for the back corners. The Qi infantry advances, meets and holds; the archers follow it, stop about 14% of the field
behind it, and shoot over it until the cavalry is close to the raiders' rear.

## The film's order (the user's)

1. The cavalry fight first.
2. Then the infantry and the archers going forward to battle the enemy.
3. Finally the cavalry striking the enemy infantry from the back.

With every skill used: ARCHERY, SWORD_FIGHT, HORSE_RIDING, CAMERA_SHOTS (and with them BODY_ACTING, FACIAL_ACTING,
the `natural` look, the surfaces). The rule of 2026-11-27 22:30 holds: use the skills, invent as little as possible.
