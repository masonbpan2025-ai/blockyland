// The Player Inspector's "How the player works" and "Survival, Hardcore and Creative" cases: health, hunger, air, falling,
// mining, fighting and dying, each played by the game's own Player on the live stage beside a second one that does it
// differently. The numbers expected are the wiki's.
import { BLOCKS } from './blocks.js';
import { playLive, plainOf } from './liveStage.js';
import { StatusBars, HARDCORE_ROW } from './statusBars.js';
import { deathButtons } from './deathNames.js';
import { controlFirst } from './playerPlate.js';
import { modeRules } from './gameModeRules.js';

const verdict = (checks) => ({ ok: checks.every(([ok]) => ok), detail: checks.map(([ok, text]) => `${ok ? '✓' : '✗'} ${text}`).join('\n') });
const WALK = () => ({ KeyW: true }), SPRINT = () => ({ KeyW: true, ControlLeft: true });
const near = (a, b, by) => Math.abs(a - b) <= by;
const round = (n) => Math.round(n * 100) / 100;
/** The two players of a view, `seconds` in. */
const both = (view, seconds) => [playLive(view, seconds), playLive(plainOf(view), seconds)];

const STALAGMITE = [0, 1].map((y) => [0, y, 0, BLOCKS.POINTED_DRIPSTONE]); // two blocks high

export function playerWorksScenarios() {
  const add = (group) => (id, title, rule, view, run) => ({ id, group, title, rule, view, run: () => verdict(run(view)) });
  const works = add('How the player works'), modes = add('Survival, Hardcore and Creative');
  /** `this` way beside `that` way. */
  const versus = (withLabel, live, label, other, measure, more = {}) => ({ ...more, live, compare: { withLabel, label, live: other }, measure });
  const LEDGE = [-1, 0, 1, 2].flatMap((z) => [0, 1, 2, 3].flatMap((y) => [-1, 0].map((x) => [x, y, z, BLOCKS.STONE])));

  const ROOF = [-2, -1, 0, 1].flatMap((x) => [-2, -1, 0, 1].map((z) => [x, 7, z, BLOCKS.STONE]));
  const controlled = (...of) => controlFirst(versus(...of)); // its first player is the control
  const survival = (live, measure, more) => controlFirst(versus('Survival', live, 'Creative', { mode: 'creative' }, measure, more));
  return [
    works('works-eat', 'Eating fills the hunger bar', 'Wiki, Food: eating takes 1.6 s; a steak gives back 8 hunger.', { main: 'cooked_beef', live: { hunger: 10, saturation: 0, eat: 1, loop: 5 }, measure: ['hunger'] }, (view) => {
      const start = playLive(view, 2.4).player.hunger, end = playLive(view, 3).player.hunger;
      return [[start === 10, `still chewing after 1.4 s: hunger ${start}`], [end === 18, `eaten: hunger ${end}`]];
    }),
    works('works-heal', 'A well-fed player heals', 'Wiki, Healing: with 18 hunger or more health comes back by itself; with less it does not.', versus('Hunger 20', { health: 10, hunger: 20, saturation: 5, loop: 7 }, 'Hunger 10', { hunger: 10 }, ['health', 'hunger']), (view) => {
      const [fed, hungry] = both(view, 6);
      return [[fed.player.health > 11, `hunger 20: from 10 health to ${round(fed.player.health)}`], [hungry.player.health === 10, `hunger 10: still ${hungry.player.health}`]];
    }),
    works('works-starve', 'With no hunger left, it starves', 'With 0 hunger the player loses a point of health every second, and dies of it: on every difficulty here but Peaceful (in Java only on Hard).', { live: { health: 6, hunger: 0, saturation: 0, loop: 8 }, measure: ['health', 'hunger'] }, (view) => {
      const half = playLive(view, 3.5).player.health, end = playLive(view, 7.5).player;
      return [[half === 3, `from 6 health to ${half} in 3.5 s`], [end.isDead, 'and dead after 6']];
    }),
    works('works-sprint', 'Sprinting makes hungry, walking does not', 'Wiki, Hunger: sprinting costs 0.1 exhaustion a block, walking none; 4 exhaustion take a point of hunger.', versus('Sprinting', { circle: true, saturation: 0, keys: SPRINT, loop: 30 }, 'Walking', { keys: WALK }, ['speed', 'distance', 'hunger'], { rate: 3, apart: 5.4 }), (view) => {
      const [run, walk] = both(view, 29);
      return [[run.player.hunger <= 17, `29 s of sprinting: hunger ${run.player.hunger}`], [walk.player.hunger === 20, `of walking: ${walk.player.hunger}`]];
    }),
    works('works-too-hungry', 'Too hungry to sprint', 'Wiki, Sprinting: a player with 6 hunger or less cannot sprint.', controlled('Hunger 7', { start: [0, 5], hunger: 7, keys: SPRINT, loop: 1.8 }, 'Hunger 6', { hunger: 6 }, ['speed', 'hunger']), (view) => {
      const [can, cannot] = both(view, 1.5);
      return [[can.player.isSprinting, 'with 7 hunger: sprints'], [!cannot.player.isSprinting, 'with 6: walks']];
    }),
    works('works-sneak', 'Crouching keeps it from falling off an edge', 'Wiki, Sneaking: a sneaking player does not walk off the edge of a block.', versus('Crouching', { height: 4, blocks: LEDGE, start: [0, 0.5], keys: () => ({ KeyW: true, ShiftLeft: true }), loop: 3.5 }, 'Walking', { keys: WALK }, ['height', 'health'], { apart: 3 }), (view) => {
      const [safe, fell] = both(view, 3.4);
      return [[safe.player.position.y === 4, `crouching: still ${safe.player.position.y} blocks up`], [fell.player.position.y === 0 && fell.landed === 1, `walking: fell off, ${fell.landed} damage`]];
    }),
    works('works-fall', 'Falling hurts from more than 3 blocks', 'Wiki, Damage: a fall costs one health for every block after the third.', versus('From 8 blocks', { height: 8, hunger: 10, loop: 2.5 }, 'From 3 blocks', { height: 3 }, ['height', 'health']), (view) => {
      const [high, low] = both(view, 2.4);
      return [[high.landed === 5, `8 blocks: ${high.landed} damage`], [low.landed === 0, `3 blocks: ${low.landed}`]];
    }),
    works('works-stalagmite', 'Falling onto a stalagmite: a higher one hurts more', 'This game\'s own rule: a fall of N blocks onto a stalagmite costs 2 x N health if it is one block high, 3 x N if it is two. Here N is 3.', versus('One block high', { start: [0.5, 0.5], height: 4, hunger: 10, blocks: STALAGMITE.slice(0, 1), loop: 2.5 }, 'Two blocks high', { height: 5, blocks: STALAGMITE }, ['height', 'health']), (view) => {
      const [one, two] = both(view, 2.4);
      return [[one.player.health === 14, `3 blocks down onto one block: ${20 - one.player.health} damage`], [two.player.health === 11, `onto two: ${20 - two.player.health}`]];
    }),
    ...[['side', 'Walking into the side of a cactus', { start: [0, 0.5], keys: WALK, blocks: [0, 1].map((y) => [0, y, -2, BLOCKS.CACTUS]) }], ['top', 'Standing on top of a cactus', { start: [0.5, 0.5], height: 1, blocks: [[0, 0, 0, BLOCKS.CACTUS]] }]].map(([id, title, live]) =>
      works(`works-cactus-${id}`, `${title} hurts`, 'Wiki, Cactus: touching it costs 1 health every half second, on any side, its top too.', versus('A cactus', { hunger: 10, loop: 4, ...live }, 'Stone', { blocks: live.blocks.map(([x, y, z]) => [x, y, z, BLOCKS.STONE]) }, ['health']), (view) => {
        const [cactus, stone] = both(view, 3.5);
        return [[cactus.player.health <= 17, `cactus: from 20 health to ${cactus.player.health}`], [stone.player.health === 20, `stone: still ${stone.player.health}`]];
      })),
    works('works-shulker', 'A shulker\'s bullet makes it float up, then fall', 'Wiki, Shulker: its bullet does 4 damage and gives Levitation for 10 s. A block overhead stops the player until it is over; then it falls, and is hurt by the height.', versus('A roof 7 blocks up', { hunger: 10, blocks: ROOF, mobs: [{ type: 'shulker', x: 0, z: -6, frozen: false }], oneShot: true, loop: 15 }, 'Open sky', { blocks: [] }, ['height', 'health'], { apart: 5 }), (view) => {
      const [roof, sky] = both(view, 9), [after, fell] = both(view, 14.8);
      return [[near(roof.player.position.y, 7 - roof.player.height, 0.05), `under the roof: held at ${round(roof.player.position.y)} blocks`], [sky.player.position.y > 6, `open sky: ${round(sky.player.position.y)} blocks up and rising`],
        [after.landed === 2, `then the fall: ${after.landed} damage from under the roof`], [fell.landed >= 5, `${fell.landed} from the open sky`]];
    }),
    works('works-crossbow', 'A crossbow is loaded first, then shot', 'Wiki, Crossbow: holding use loads it with one arrow (here in 1 s) and it stays loaded; using it again shoots, for 7 to 11 damage.', { main: 'crossbow', live: { target: 'zombie', targetAt: -7, crossbow: { arrows: 5, use: [[0.5, 1.8], [2.6, 2.7], [3.6, 4.9], [5.7, 5.8]] }, loop: 7 }, measure: ['arrows', 'dealt'] }, (view) => {
      const early = playLive(view, 1.3), loaded = playLive(view, 2.5), shot = playLive(view, 3.4);
      const left = (s) => s.crossbow.game.inventory.hotbar[0]?.count, charged = (s) => Boolean(s.crossbow.active().charged);
      return [[!charged(early) && left(early) === 5, 'after 0.8 s: still loading, 5 arrows'], [charged(loaded) && left(loaded) === 4 && loaded.dealt === 0, 'after 1 s: loaded, 4 arrows left, nothing shot'], [!charged(shot) && left(shot) === 4 && shot.dealt >= 7 && shot.dealt <= 11, `used again: ${shot.dealt} damage, still 4 arrows`]];
    }),
    works('works-crossbow-firework', 'A crossbow shoots firework rockets', 'Wiki, Crossbow: a rocket held in the off hand is loaded before any arrow, flies straight and bursts on what it hits.', { main: 'crossbow', off: 'firework_rocket', live: { target: 'zombie', targetAt: -8, crossbow: { arrows: 5, offhand: { id: 'firework_rocket', isBlock: false, count: 3 }, use: [[0.5, 1.8], [2.6, 2.7]] }, loop: 4.5 }, measure: ['arrows', 'dealt'] }, (view) => {
      const { crossbow, dealt } = playLive(view, 4);
      return [[crossbow.game.inventory.offhand.count === 2 && crossbow.game.inventory.hotbar[0].count === 5, 'one rocket used, no arrow'], [dealt === 6, `its burst: ${dealt} damage`]];
    }),
    works('works-drown', 'Under water the air runs out', 'Wiki, Damage: after 15 seconds under water the player takes 2 damage every second. Shown four times as fast.', { rate: 4, live: { water: 3, hunger: 10, loop: 20 }, measure: ['breath', 'health'] }, (view) => {
      const before = playLive(view, 14).player, after = playLive(view, 19.5).player;
      return [[before.health === 20, `14 s: unhurt, ${Math.ceil(before.breath)} s of air`], [after.health < 20 && after.breath === 0, `19.5 s: no air, ${after.health} health`]];
    }),
    works('works-fire', 'Burning hurts, and water puts it out', 'Wiki, Fire: a burning player takes a point of damage at a time; water puts the fire out.', controlled('On dry land', { fire: true, hunger: 10, loop: 11 }, 'In water', { water: 2 }, ['health']), (view) => {
      const [dry, wet] = both(view, 10.5);
      return [[dry.player.health === 14, `on land: ${20 - dry.player.health} damage in all`], [!wet.player.isOnFire && wet.player.health > dry.player.health, `in water: out, ${wet.player.health} health left`]];
    }),
    works('works-armour', 'Armour takes part of the damage', 'Wiki, Armor: a full set of iron has 15 armour points, and takes over half off a small hit.', { ...versus('Iron armour', { arrows: { at: [1, 2.5, 4], damage: 5 }, hunger: 10, loop: 5.5 }, 'No armour', {}, ['health'], { armour: 'iron', apart: 2.6 }), compare: { withLabel: 'Iron armour', label: 'No armour', live: {}, view: { armour: '' } } }, (view) => {
      const [iron, bare] = both(view, 5);
      return [[bare.player.health === 5, `none: three arrows of 5 leave ${bare.player.health} health`], [iron.player.health > 10, `iron: ${round(iron.player.health)}`]];
    }),
    works('works-mine', 'The right tool mines faster', 'Wiki, Breaking: stone takes 7.5 s by hand and 0.4 s with an iron pickaxe.', { main: 'iron_pickaxe', live: { mine: BLOCKS.STONE, loop: 8.5 }, compare: { withLabel: 'Iron pickaxe', label: 'Bare hand', live: {}, view: { main: null } }, measure: ['mined'], apart: 2.4 }, (view) => {
      const [tool, hand] = both(view, 8);
      return [[tool.mined >= 10 && hand.mining.seconds / tool.mining.seconds > 15, `pickaxe: ${tool.mined} blocks in 8 s`], [hand.mined === 1 && near(hand.mining.seconds, 7.5, 0.01), `hand: ${hand.mined}, ${hand.mining.seconds} s each`]];
    }),
    works('works-hit', 'A sword hits harder than a fist', 'Wiki, Damage: a fist deals 1, an iron sword 6; a zombie has 20 health.', { main: 'iron_sword', live: { target: 'zombie', attack: true, loop: 6 }, compare: { withLabel: 'Iron sword', label: 'Fist', live: {}, view: { main: null } }, measure: ['dealt'], apart: 2.6 }, (view) => {
      const [sword, fist] = both(view, 5.5);
      return [[!(sword.target.health > 0), `sword: dead after ${sword.hits} hits`], [fist.target.health > 10, `fist: ${round(fist.dealt)} damage in ${fist.hits} hits`]];
    }),
    works('works-critical', 'A hit while falling is a critical one', 'Wiki, Damage: a hit while falling deals half as much again.', versus('Falling', { target: 'zombie', keys: (t) => ({ Space: t > 0.5 && t < 0.6 }), strikes: [1.05], loop: 2.6 }, 'Standing', { keys: () => ({}) }, ['dealt'], { main: 'iron_sword', apart: 2.6 }), (view) => {
      const [falling, standing] = both(view, 2);
      return [[near(falling.dealt / standing.dealt, 1.5, 0.01), `falling: ${round(falling.dealt)}, standing: ${round(standing.dealt)}`]];
    }),

    modes('mode-fall', 'Falling: Creative is not hurt', 'Wiki, Creative: the player takes no damage from a fall.', survival({ height: 10, hunger: 10, loop: 2.8 }, ['height', 'health'], {}), (view) => {
      const [s, c] = both(view, 2.7);
      return [[s.player.health === 13, `Survival: ${s.landed} damage`], [c.player.health === 20, 'Creative: none']];
    }),
    modes('mode-hurt', 'Arrows: Creative is not hurt', 'Wiki, Creative: the player cannot be hurt or killed, but for the void and the /kill command.', survival({ arrows: { at: [1, 2.5, 4], damage: 5 }, hunger: 10, loop: 5.5 }, ['health'], { apart: 2.6 }), (view) => {
      const [s, c] = both(view, 5);
      return [[s.player.health === 5, `Survival: ${s.player.health} health left`], [c.player.health === 20, `Creative: ${c.player.health}`]];
    }),
    modes('mode-hunger', 'Hunger: Creative never gets hungry', 'Wiki, Creative: there is no hunger. Sprinting, three times as fast as life.', survival({ circle: true, saturation: 0, keys: SPRINT, loop: 30 }, ['hunger'], { rate: 3, apart: 5.4 }), (view) => {
      const [s, c] = both(view, 29);
      return [[s.player.hunger < 18, `Survival: hunger ${s.player.hunger}`], [c.player.hunger === 20, `Creative: ${c.player.hunger}`]];
    }),
    modes('mode-air', 'Air: Creative does not drown', 'Wiki, Creative: the player does not drown. Four times as fast as life.', survival({ water: 3, hunger: 10, loop: 20 }, ['breath', 'health'], { rate: 4 }), (view) => {
      const [s, c] = both(view, 19.5);
      return [[s.player.health < 20, `Survival: ${s.player.health} health after 19.5 s`], [c.player.health === 20 && c.player.breath === 15, 'Creative: all its air and health']];
    }),
    modes('mode-fly', 'Flying: only in Creative', 'Wiki, Creative: a double tap of the jump key starts flying.', versus('Creative', { mode: 'creative', fly: 0.8, keys: (t) => ({ Space: t > 1 && t < 1.6, KeyW: t > 1.6 && t < 2.4 }), loop: 3.5 }, 'Survival', { mode: 'survival' }, ['height', 'speed']), (view) => {
      const [c, s] = both(view, 3.4);
      return [[c.player.isFlying && c.player.position.y > 3, `Creative: hovers ${round(c.player.position.y)} blocks up`], [!s.player.isFlying && s.player.position.y === 0, 'Survival: only jumps']];
    }),
    modes('mode-mine', 'Mining: Creative breaks a block at once', 'Wiki, Creative: blocks break at once, whatever is held; here obsidian by hand.', survival({ mine: BLOCKS.OBSIDIAN, loop: 5 }, ['mined'], { apart: 2.4 }), (view) => {
      const [s, c] = both(view, 4.5);
      return [[s.mined === 0 && s.mining.seconds > 200, `Survival: obsidian by hand takes ${round(s.mining.seconds)} s`], [c.mined > 8, `Creative: ${c.mined} blocks in 4.5 s`]];
    }),
    modes('mode-items', 'Items: Creative does not use them up', 'Wiki, Creative: what is used is not taken from the hand; here a potion.', survival({ drink: [[1.5, 'potion_of_swiftness']], loop: 4 }, ['items'], { main: 'potion_of_swiftness' }), (view) => {
      const [s, c] = both(view, 2);
      const has = (stage) => stage.player.inventory.getActiveItem()?.id === 'potion_of_swiftness';
      return [[!has(s) && s.player.hasStatusEffect('speed'), 'Survival: drunk, and gone'], [has(c) && c.player.hasStatusEffect('speed'), 'Creative: drunk, and still there']];
    }),
    modes('mode-hearts', 'Hardcore has its own hearts', 'Java Gui.renderHearts: in a Hardcore world every heart is the one with dark eyes, poisoned, withered and golden ones too.', versus('Hardcore', { hardcore: true, health: 15, hunger: 10, loop: 5, apply: [[2.5, 'poison']] }, 'Survival', { hardcore: false }, ['mode', 'health']), (view) => {
      const [h, s] = both(view, 1), rows = (stage) => new Set(new StatusBars().look(stage.player).hearts.flatMap((i) => i.layers.map(([, v]) => v)));
      return [[[...rows(h)].join() === String(HARDCORE_ROW), 'Hardcore: every heart is one with eyes'], [[...rows(s)].join() === '0', 'Survival: the plain ones']];
    }),
    modes('mode-death', 'Dying: Survival respawns, Hardcore does not', 'Wiki, Hardcore: the player cannot respawn, only watch in Spectator mode, or delete the world.', versus('Hardcore', { hardcore: true, die: 1.2, respawn: 4, loop: 6.5 }, 'Survival', { hardcore: false }, ['mode', 'drops'], { main: 'iron_sword', apart: 2.6 }), (view) => {
      const [h, s] = both(view, 5), names = deathButtons(true);
      return [[both(view, 2.5).every((x) => x.player.isDead), 'both die'], [s.player.gamemode === 'survival' && !s.player.isDead && s.player.health === 20, 'Survival: respawned'],
        [h.player.gamemode === 'spectator', 'Hardcore: spectating'], [names.title === 'Delete World' && names.respawn === 'Spectate Game', `its buttons: ${names.title}, ${names.respawn}`]];
    }),
    modes('mode-mobs', 'Mobs leave a Creative player alone', 'Wiki, Creative: hostile mobs do not attack the player.', survival({ hunger: 10, mobs: [{ type: 'zombie', x: 0, z: -5, frozen: false }], loop: 9 }, ['health'], { apart: 7 }), (view) => {
      const [s, c] = both(view, 8.9);
      return [[s.player.health < 20, `Survival: the zombie came, ${round(s.player.health)} health left`], [c.player.health === 20 && !modeRules('creative').noticed, 'Creative: not touched']];
    }),
  ];
}
