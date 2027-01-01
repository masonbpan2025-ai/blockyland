// The Player Inspector's "Effects" cases and its effect buttons: each status effect on the game's own player, moving,
// jumping, falling and being hit on the live stage (liveStage.js). The numbers expected are the wiki's (Effect).
import { playLive } from './liveStage.js';
import { effectList, iconOpacity } from './effectHud.js';
import { getBrewingResult, potionDataFor } from './brewing.js';
import { EFFECTS, VANILLA_EFFECT_IDS, MAX_PLAYER_EFFECTS, miningSpeedMultiplier } from './statusEffects.js';
import { ignitePlayer } from './playerBurning.js';
import { effectDemo, heroPrices, fishingTable } from './effectDemos.js';
import { plainOf } from './liveStage.js';
import { effectSight, applySight, BLINDNESS_SIGHT, DARKNESS_SIGHT, INVISIBLE_OPACITY } from './effectView.js';
import { underwaterVisibility } from './waterRules.js';
import * as THREE from 'three';

/** What each effect does to the player in this game, for the ones that do something. */
export const EFFECT_NOTES = {
  speed: 'Walks and sprints 20% faster a level.',
  slowness: 'Walks and sprints 15% slower a level.',
  jump_boost: 'Jumps higher, and falls a block farther a level unhurt.',
  slow_falling: 'Sinks slowly and lands unhurt.',
  poison: 'Loses health, but never the last half heart. Yellowish hearts.',
  wither: 'Loses health, and can die of it. Black hearts.',
  regeneration: 'Gains health.',
  absorption: 'Golden hearts, spent before the red ones.',
  resistance: 'Takes 20% less damage a level.',
  fire_resistance: 'Does not burn.',
  strength: 'Hits 3 harder a level.',
  weakness: 'Hits 4 weaker a level.',
  haste: 'Mines 20% faster a level.',
  mining_fatigue: 'Mines at 30%, 9%, 0.27% of the speed.',
  hunger: 'Gets hungry faster. Greenish hunger bar.',
  water_breathing: 'Does not run out of air under water.',
  conduit_power: 'Does not run out of air, and sees farther, under water. Mines 20% faster a level.',
  dolphins_grace: 'Swims faster.',
  night_vision: 'Sees in the dark as by day, and clearly under water.',
  levitation: 'Floats up, faster a level, and falls when it ends.',
  health_boost: 'Two more hearts a level.',
  saturation: 'Fills the hunger bar.',
  unluck: 'Worse luck fishing.',
  darkness: 'Sees 15 blocks at most, in a light that comes and goes.',
  nausea: 'The view sways.',
  glowing: 'A white outline, seen through walls.',
  infested: 'One hit in ten lets silverfish out.',
  oozing: 'Leaves two slimes when killed.',
  weaving: 'Leaves cobwebs when killed.',
  wind_charged: 'Bursts in a gust of wind when killed.',
  luck: 'Better luck fishing.',
  hero_of_the_village: 'Villagers trade cheaper and give presents.',
  bad_omen: 'Turns into Raid Omen in a village, and into Trial Omen near a trial spawner.',
  raid_omen: 'A raid begins when it runs out, 30 seconds later. Milk calls it off.',
  trial_omen: 'Turns trial spawners ominous: armed mobs, things falling from above, a better reward.',
  blindness: 'Sees 5 blocks at most. No critical hits, no sprint-swimming.',
  invisibility: 'The body fades; armour and what is held still show. Other players do not see the body at all.',
};
/** The effects that last, as the page offers them: the ones that do something first. */
export const PLAYER_EFFECTS = VANILLA_EFFECT_IDS.filter((id) => !EFFECTS[id].instant)
  .map((id) => ({ id, name: EFFECTS[id].name, note: EFFECT_NOTES[id] ?? 'Nothing in this game yet.', works: Boolean(EFFECT_NOTES[id]) }))
  .sort((a, b) => b.works - a.works);

const verdict = (checks) => ({ ok: checks.every(([ok]) => ok), detail: checks.map(([ok, text]) => `${ok ? '✓' : '✗'} ${text}`).join('\n') });
const near = (a, b, tolerance) => Math.abs(a - b) <= tolerance;
const WALK = { KeyW: true };
const walking = (effects) => ({ live: { effects, circle: true, keys: () => WALK } });
/** Blocks a second, once at full speed. */
const speedOf = (effects) => {
  const s = playLive({ live: { effects, keys: () => WALK } }, 1), from = s.player.position.z;
  for (let i = 0; i < 60; i++) s.tick(1 / 60);
  return Math.abs(s.player.position.z - from);
};
const jumping = (effects) => ({ live: { effects, loop: 2.4, keys: (t) => ({ Space: t < 0.1 }) } });
const falling = (effects) => ({ live: { effects, height: 8, loop: effects.length ? 4.5 : 3 } });
const shot = (effects) => ({ live: { effects, arrows: { at: [0.6, 2.1, 3.6], damage: 5 }, loop: 5.5 } });
const waiting = (effects, more = {}) => ({ live: { effects, ...more } });

export function playerEffectScenarios() {
  const group = 'Effects';
  // The page plays the effect's demonstration (effectDemos.js) for a case about one effect.
  const DEMOS = { speed: ['speed', 2], slowness: ['slowness', 2], jump: ['jump_boost', 2], 'slow-falling': ['slow_falling', 1], poison: ['poison', 1], wither: ['wither', 1], regeneration: ['regeneration', 1], absorption: ['absorption', 2], resistance: ['resistance', 2], 'fire-resistance': ['fire_resistance', 1], hunger: ['hunger', 3], 'water-breathing': ['water_breathing', 1] };
  const add = (id, title, rule, view, run) => ({ id: `effect-${id}`, group, title, rule, view, effect: DEMOS[id], steps: DEMOS[id] && effectDemo(...DEMOS[id]).steps, run: () => verdict(run(view)) });
  /** A case that is the demonstration of `effect`, checked on each of its steps: `run` gets [with, without] of a step. */
  const demo = (effect, level, title, rule, run) => {
    const { steps } = effectDemo(effect, level);
    const at = (step, seconds) => [playLive(steps[step].view, seconds), playLive(plainOf(steps[step].view), seconds)];
    return { id: `effect-${effect.replaceAll('_', '-')}`, group, title, rule, effect: [effect, level], view: steps[0].view, steps, run: () => verdict(run(at, steps)) };
  };
  /** What the eyes see in a scene at noon, or whatever is given, under the effects of a stage. */
  const seen = (stage, time = 0) => {
    const scene = new THREE.Scene(), light = new THREE.HemisphereLight(0xffffff, 0xffffff, 0.2), camera = new THREE.PerspectiveCamera();
    scene.background = new THREE.Color(0x8fbcff);
    scene.fog = new THREE.Fog(0x8fbcff, 14, 24);
    const straight = camera.projectionMatrix.clone(), back = applySight({ scene, camera, lights: [light] }, effectSight(stage.player.statusEffects, time), time);
    const out = { far: scene.fog.far, light: light.intensity, sways: !camera.projectionMatrix.equals(straight), black: scene.background.getHex() === 0 };
    back();
    return { ...out, restored: scene.fog.far === 24 && light.intensity === 0.2 && camera.projectionMatrix.equals(straight) && scene.background.getHex() === 0x8fbcff };
  };
  const shown = (stage) => effectList(stage.player).map((e) => e.id).join(', ');
  const CORNER = 'The effects are in the top right corner of the view, the first applied at the top';
  const BREWS = [['nether_wart', 'awkward_potion'], ['sugar', 'potion_of_swiftness'], ['glowstone_dust', 'potion_of_swiftness_2']];
  return [
    add('corner', 'Effects show in the top right corner, first applied at the top', `${CORNER}, as Java\'s icons.`, { live: { apply: [[1, 'speed'], [2.5, 'strength'], [4, 'poison']], loop: 7 } }, (view) => {
      const at = (t) => shown(playLive(view, t));
      return [[at(0.9) === '', 'none at first'], [at(1.5) === 'speed', `one: ${at(1.5)}`], [at(3) === 'speed, strength', `two, top to bottom: ${at(3)}`], [at(4.5) === 'speed, strength, poison', `three: ${at(4.5)}`]];
    }),
    add('three', 'Three effects at most: a fourth puts out the top one', `${CORNER}. There are never more than ${MAX_PLAYER_EFFECTS}: a new one puts out the top one, and the others move up.`, { live: { effects: [['speed', 1], ['strength', 1], ['poison', 1]], apply: [[1.5, 'jump_boost'], [3.5, 'resistance'], [5, 'poison', 2]], loop: 7 } }, (view) => {
      const three = playLive(view, 1), four = playLive(view, 2), five = playLive(view, 4), again = playLive(view, 5.5);
      return [[shown(three) === 'speed, strength, poison', `three: ${shown(three)}`], [shown(four) === 'strength, poison, jump_boost', `Jump Boost comes: ${shown(four)}`], [!four.player.hasStatusEffect('speed'), 'Speed is over, not just hidden'],
        [shown(five) === 'poison, jump_boost, resistance', `Resistance comes: ${shown(five)}`], [shown(again) === 'poison, jump_boost, resistance' && again.player.statusEffects.get('poison').level === 2, 'Poison II over Poison: not a new one, it keeps its place']];
    }),
    add('blink', 'An effect about to end blinks', 'Java: an effect\'s icon blinks over its last 10 seconds, faster toward the end.', { live: { effects: [['speed', 1]], seconds: 9, loop: 10 } }, (view) => {
      const seen = new Set();
      const end = playLive(view, 9.5, (s) => { for (const e of effectList(s.player)) seen.add(e.opacity); });
      return [[iconOpacity(11) === 1, 'solid with 11 s left'], [Math.min(...seen) < 0.3 && seen.size > 4, 'then it fades in and out'], [shown(end) === '', 'and is gone at the end']];
    }),
    add('potion', 'Brewing and drinking a potion: its effect shows', 'Wiki, Potion: nether wart in a water bottle, then sugar, then glowstone dust, make a Potion of Swiftness II: Speed II for 1:30.', { main: 'potion_of_swiftness_2', live: { drink: [[1.5, 'potion_of_swiftness_2']], loop: 5 } }, (view) => {
      let bottle = 'water_bottle';
      const steps = BREWS.map(([ingredient, result]) => { bottle = getBrewingResult(bottle, ingredient); return [bottle === result, `+ ${ingredient.replaceAll('_', ' ')}: ${potionDataFor(bottle)?.name}`]; });
      const drunk = playLive(view, 2).player, speed = drunk.statusEffects.get('speed');
      return [...steps, [speed?.level === 2 && Math.abs(speed.duration - 89.5) < 0.2, `drunk: Speed ${speed?.level}, ${speed?.duration.toFixed(0)} s left`], [drunk.inventory.hasItem?.('glass_bottle') ?? true, 'the bottle is empty again']];
    }),
    add('speed', 'Speed II: walks 40% faster', 'Wiki, Speed: movement speed goes up by 20% of the normal speed a level.', { main: 'iron_sword', ...walking([['speed', 2]]) }, () => {
      const plain = speedOf([]), fast = speedOf([['speed', 2]]);
      return [[near(plain, 4.317, 0.05), `without it: ${plain.toFixed(2)} blocks a second`], [near(fast / plain, 1.4, 0.01), `with it: ${fast.toFixed(2)}, ${(fast / plain).toFixed(2)} times as fast`]];
    }),
    add('slowness', 'Slowness II: walks 30% slower', 'Wiki, Slowness: movement speed goes down by 15% of the normal speed a level.', { main: 'iron_sword', ...walking([['slowness', 2]]) }, () => {
      const plain = speedOf([]), slow = speedOf([['slowness', 2]]);
      return [[near(slow / plain, 0.7, 0.01), `${slow.toFixed(2)} blocks a second, ${(slow / plain).toFixed(2)} of the ${plain.toFixed(2)} without it`]];
    }),
    add('jump', 'Jump Boost II: jumps higher', 'Wiki, Jump Boost: the higher the level, the higher the jump; without it, a jump clears one block but not one and a half.', jumping([['jump_boost', 2]]), (view) => {
      const plain = playLive(jumping([]), 1.5).peak, high = playLive(view, 2).peak;
      return [[plain > 1.2 && plain < 1.5, `without it: ${plain.toFixed(2)} blocks`], [high > plain + 0.8, `with it: ${high.toFixed(2)} blocks`]];
    }),
    add('slow-falling', 'Slow Falling: lands gently from 8 blocks up', 'Wiki, Slow Falling: the player falls slowly and takes no damage from the fall.', falling([['slow_falling', 1]]), (view) => {
      const plain = playLive(falling([]), 2.5), slow = playLive(view, 4);
      return [[plain.landed === 5, `without it: ${plain.landed} damage`], [slow.player.onGround && slow.landed === 0, `with it: ${slow.landed} damage`]];
    }),
    add('poison', 'Poison: loses health down to half a heart', 'Wiki, Poison: 1 health every 25 ticks at level I; it cannot kill.', waiting([['poison', 1]], { health: 8, hunger: 10, loop: 12 }), (view) => {
      const at5 = playLive(view, 5.1).player.health, end = playLive({ live: { ...view.live, loop: 0 } }, 15).player.health;
      return [[at5 === 4, `from 8 health to ${at5} in 5 s`], [end === 1, `and stops at ${end}`]];
    }),
    add('wither', 'Wither: loses health', 'Wiki, Wither: 1 health every 40 ticks at level I; it can kill.', waiting([['wither', 1]], { health: 12, hunger: 10, loop: 12 }), (view) => {
      const s = playLive(view, 8.1);
      return [[s.player.health === 8, `from 12 health to ${s.player.health} in 8 s`]];
    }),
    add('regeneration', 'Regeneration: gains health', 'Wiki, Regeneration: gives health back over time, up to the full bar.', waiting([['regeneration', 1]], { health: 6, hunger: 10, loop: 12 }), (view) => {
      const plain = playLive(waiting([], { health: 6, hunger: 10 }), 6).player.health, s = playLive(view, 6).player.health;
      return [[plain === 6, `without it: still ${plain} after 6 s`], [s > 6, `with it: ${s}`]];
    }),
    add('absorption', 'Absorption: the golden hearts are spent first', 'Wiki, Absorption: 4 extra health a level, lost before the player\'s own and not given back.', shot([['absorption', 2]]), (view) => {
      const one = playLive(view, 1.5).player, two = playLive(view, 3).player;
      return [[one.health === 20 && one.absorption === 3, `one arrow of 5: ${one.health} red, ${one.absorption} golden left`], [two.absorption === 0 && two.health === 18, `another: ${two.health} red, ${two.absorption} golden`]];
    }),
    add('resistance', 'Resistance II: takes 40% less damage', 'Wiki, Resistance: damage goes down by 20% a level.', shot([['resistance', 2]]), (view) => {
      const plain = 20 - playLive(shot([]), 1.5).player.health, less = 20 - playLive(view, 1.5).player.health;
      return [[plain === 5, `an arrow without it: ${plain} damage`], [near(less, 3, 0.01), `with it: ${less.toFixed(1)} damage`]];
    }),
    add('fire-resistance', 'Fire Resistance: does not burn', 'Wiki, Fire Resistance: immune to fire and lava damage.', waiting([['fire_resistance', 1]], { fire: true }), (view) => {
      const burnt = playLive(waiting([], { fire: true, hunger: 10 }), 4).player, safe = playLive(view, 4).player;
      return [[burnt.isOnFire && burnt.health < 20, `without it: on fire, ${burnt.health} health after 4 s`], [!ignitePlayer(safe) && !safe.isOnFire && safe.health === 20, `with it: it does not catch fire, ${safe.health} health`]];
    }),
    add('hits', 'Strength II and Weakness: hits harder and weaker', 'Wiki: Strength adds 3 to a hit a level, Weakness takes 4 off.', { main: 'iron_sword', live: { effects: [['strength', 2]], attack: true } }, (view) => {
      const strong = playLive(view, 0.1).player.attackDamageBonus(), weak = playLive(waiting([['weakness', 1]]), 0.1).player.attackDamageBonus();
      return [[strong === 6, `Strength II: +${strong} to every hit`], [weak === -4, `Weakness: ${weak}`]];
    }),
    add('mining', 'Haste II and Mining Fatigue: mines faster and slower', 'Wiki: Haste adds 20% to mining speed a level; Mining Fatigue leaves 30% of it at level I.', { main: 'iron_pickaxe', live: { effects: [['haste', 2]], attack: true } }, (view) => {
      const fast = miningSpeedMultiplier(playLive(view, 0.1).player.statusEffects), slow = miningSpeedMultiplier(playLive(waiting([['mining_fatigue', 1]]), 0.1).player.statusEffects);
      return [[near(fast, 1.4, 1e-6), `Haste II: ${fast.toFixed(1)} times the speed`], [near(slow, 0.3, 1e-6), `Mining Fatigue: ${slow.toFixed(1)} of it`]];
    }),
    add('hunger', 'Hunger: gets hungry faster', 'Wiki, Food: 0.1 exhaustion a second for each level; 4 exhaustion cost a point of hunger.', waiting([['hunger', 3]], { saturation: 0 }), (view) => {
      const plain = playLive(waiting([], { saturation: 0 }), 30).player.hunger, s = playLive(view, 30).player.hunger;
      return [[plain === 20, `standing 30 s without it: ${plain}`], [s === 18, `with Hunger III: ${s}`]];
    }),
    add('water-breathing', 'Water Breathing: keeps its air under water', 'Wiki, Water Breathing: the breath meter does not run down under water.', waiting([['water_breathing', 1]], { water: 3 }), (view) => {
      const plain = playLive(waiting([], { water: 3 }), 5).player.breath, s = playLive(view, 5).player.breath;
      return [[plain < 11, `5 s under without it: ${plain.toFixed(0)} s of air left`], [s === 15, `with it: all ${s} s`]];
    }),
    demo('blindness', 1, 'Blindness: sees only a few blocks', 'Wiki, Blindness: black fog 5 blocks away, and no critical hits and no sprinting under water.', (at) => {
      const [on] = at(0, 4), [off] = at(0, 1), [hit, plain] = at(1, 3.3), [slow, fast] = at(2, 2.5);
      return [[seen(off).far === 24, 'before: sees to the end'], [seen(on).far === BLINDNESS_SIGHT && seen(on).black && seen(on).restored, `with it: ${seen(on).far} blocks, then black`],
        [plain.dealt === hit.dealt * 1.5, `two falling hits: ${plain.dealt} damage, blind ${hit.dealt}`], [fast.player.isSwimming && !slow.player.isSwimming, 'cannot sprint-swim']];
    }),
    demo('darkness', 1, 'Darkness: the view closes in and the light pulses', 'Wiki, Darkness: the player sees 15 blocks at most, and the light goes up and down.', (at) => {
      const [on] = at(0, 4), dim = seen(on, 0), less = seen(on, 2);
      return [[dim.far === DARKNESS_SIGHT, `sees ${dim.far} blocks`], [dim.light < less.light && less.light < 0.2, `the light: ${less.light.toFixed(2)}, then ${dim.light.toFixed(2)}, of 0.20`]];
    }),
    demo('night_vision', 1, 'Night Vision: sees in the dark', 'Wiki, Night Vision: everything is seen as at full light, under water too.', (at) => {
      const [on] = at(0, 4), [off] = at(0, 1);
      return [[seen(on).light > 2 && seen(off).light === 0.2, `the light at night: ${seen(off).light}, with it ${seen(on).light}`], [underwaterVisibility(0, { nightVision: true }).far > underwaterVisibility(0).far * 1.5, 'and sees farther under water at once']];
    }),
    demo('nausea', 1, 'Nausea: the view sways', 'Wiki, Nausea: the player\'s view warps and wobbles.', (at) => {
      const [on] = at(0, 4), [off] = at(0, 1);
      return [[!seen(off, 1).sways, 'before: straight'], [seen(on, 1).sways && seen(on, 1).restored, 'with it: it sways']];
    }),
    demo('invisibility', 1, 'Invisibility: the body fades', 'Wiki, Invisibility: the player\'s body cannot be seen, but armour and held items can. Your own is left faint.', (at) => {
      const [on] = at(1, 4), [off] = at(1, 1), body = (s) => s.player.model.baseMaterial.opacity;
      return [[body(off) === 1, 'before: solid'], [body(on) === INVISIBLE_OPACITY, `with it: ${body(on) * 100}% is left`], [on.player.inventory.armor.chest.id === 'iron_chestplate' && body(on.begin({}) && on.step(0.05) && on) === 1, 'and solid again when it is over']];
    }),
    demo('glowing', 1, 'Glowing: an outline seen through walls', 'Wiki, Glowing: an outline round the body that can be seen through blocks.', (at) => {
      const lines = (s) => { const out = []; s.player.model.traverse((o) => { if (o.userData.isOutline) out.push(o); }); return out; }, [on] = at(0, 4), [off] = at(0, 1), found = lines(on);
      return [[lines(off).length === 0, 'before: none'], [found.length > 5 && found.every((l) => l.material.depthTest === false), 'with it: round every part, over walls'], [lines((on.begin({}), on.step(0.05), on)).length === 0, 'gone when it is over']];
    }),
    demo('levitation', 1, 'Levitation: floats up', 'Wiki, Levitation: the player rises 0.9 blocks a second a level, and falls when it is over.', (at) => {
      const [on, off] = at(0, 3), [end] = at(1, 5.9);
      return [[near(on.player.position.y, 2.6, 0.3) && off.player.position.y === 0, `after 3 s: ${on.player.position.y.toFixed(2)} blocks up`], [end.player.onGround && end.peak > 4, `from ${end.peak.toFixed(1)} blocks up it falls: ${end.landed} damage`]];
    }),
    demo('health_boost', 1, 'Health Boost: two more hearts', 'Wiki, Health Boost: 4 more health a level, empty until healed, and gone with the effect.', (at) => {
      const [on, off] = at(0, 5.5);
      const end = on.player.maxHealth, had = on.player.health;
      on.player.clearStatusEffect('health_boost');
      return [[off.player.maxHealth === 20 && end === 24, `room for ${end} health`], [had === 24, `which fills up: ${had}`], [on.player.maxHealth === 20 && on.player.health === 20, 'and back to 20 when it is over']];
    }),
    demo('saturation', 1, 'Saturation: fills the hunger bar', 'Wiki, Saturation: a point of hunger and two of saturation every tick, for each level.', (at) => {
      const [on, off] = at(0, 2);
      return [[off.player.hunger === 2, `without it: ${off.player.hunger}`], [on.player.hunger >= 11, `half a second of it: ${on.player.hunger}`]];
    }),
    demo('strength', 2, 'Strength II: fewer hits to kill', 'Wiki, Strength: 3 more damage a level; a zombie has 20 health.', (at) => {
      const [on, off] = at(0, 1);
      return [[on.dealt === off.dealt + 6 * on.hits, `${on.hits} hits: ${off.dealt} damage, with it ${on.dealt}`]];
    }),
    demo('weakness', 1, 'Weakness: more hits to kill', 'Wiki, Weakness: 4 less damage a hit.', (at) => {
      const [on, off] = at(0, 1.5);
      return [[on.dealt === off.dealt - 4 * on.hits, `${on.hits} hits: ${off.dealt} damage, with it ${on.dealt}`]];
    }),
    demo('haste', 2, 'Haste II: breaks more blocks', 'Wiki, Haste: mines 20% faster a level.', (at) => {
      const [on, off] = at(0, 6.9);
      return [[on.mined > off.mined, `7 s: ${off.mined} blocks, with it ${on.mined}`], [on.mining.seconds < off.mining.seconds, `each in ${on.mining.seconds} s instead of ${off.mining.seconds} (whole ticks)`]];
    }),
    demo('mining_fatigue', 1, 'Mining Fatigue: breaks fewer blocks', 'Wiki, Mining Fatigue: at level I mining goes at 30% of its speed.', (at) => {
      const [on, off] = at(0, 6.9);
      return [[on.mined < off.mined / 2, `7 s: ${off.mined} blocks, with it ${on.mined}`]];
    }),
    demo('dolphins_grace', 1, 'Dolphin\'s Grace: swims faster', 'Wiki, Dolphin\'s Grace: the player swims much faster.', (at) => {
      const [on, off] = at(0, 2.5), v = (s) => s.player.velocity.length();
      return [[off.player.isSwimming && v(on) > v(off) * 2, `${v(off).toFixed(2)} blocks a second, with it ${v(on).toFixed(2)}`], [on.travelled > off.travelled * 1.8, `${off.travelled.toFixed(1)} blocks, with it ${on.travelled.toFixed(1)}`]];
    }),
    demo('conduit_power', 1, 'Conduit Power: air, sight and mining under water, in turn', 'Wiki, Conduit Power: the player does not drown, sees clearly under water, and mines faster there.', (at, steps) => {
      const [air, drowns] = at(0, 20), [on, off] = at(2, 13.9);
      return [[steps.length === 3, 'three things, one after the other'], [air.player.health === 20 && air.player.breath === 15 && drowns.player.health < 20, `20 s under: ${drowns.player.health} health without it, ${air.player.health} with`],
        [underwaterVisibility(0, { conduitPower: true }).far > underwaterVisibility(0).far * 1.5, 'sees farther at once'], [on.mining.seconds < off.mining.seconds, `a stone: ${off.mining.seconds.toFixed(2)} s, with it ${on.mining.seconds.toFixed(2)}`]];
    }),
    demo('hero_of_the_village', 1, 'Hero of the Village: cheaper trades and presents', 'Wiki, Trading: prices fall by 30% at level I and 6.25% more a level, always by 1 at least; villagers give presents.', (at) => {
      const price = (row) => row.slice(1).map((cell) => parseInt(cell, 10)), [first, ...rest] = heroPrices().rows, [n, one, five] = price(first), [gift] = at(1, 3);
      return [[n === 20 && one === 14 && five === 9, `${first[0]}: ${n} wheat, as a hero ${one}, at level V ${five}`], [rest.every((r) => price(r)[1] < price(r)[0]), 'every trade shown is cheaper'], [gift.player.inventory.getActiveItem()?.id === 'bread', 'the farmer gives bread']];
    }),
    demo('luck', 1, 'Luck: better catches', 'Wiki, Fishing: each level of luck brings more treasure and less junk.', (at, [step]) => {
      const [fish, treasure, junk] = step.example.rows.map((r) => r.slice(1).map(parseFloat));
      return [[fish[0] === 85 && treasure[1] > treasure[0] && junk[1] < junk[0], `treasure ${treasure[0]}%, with it ${treasure[1]}%`]];
    }),
    demo('unluck', 1, 'Bad Luck: worse catches', 'Wiki, Bad Luck: less treasure and more junk.', () => {
      const [, treasure, junk] = fishingTable('unluck', 1).rows.map((r) => r.slice(1).map(parseFloat));
      return [[treasure[1] < treasure[0] && junk[1] > junk[0], `treasure ${treasure[0]}%, with it ${treasure[1]}%`]];
    }),
    demo('bad_omen', 2, 'Bad Omen: turns into Raid Omen or Trial Omen', 'Wiki, Bad Omen: in a village it becomes Raid Omen of the same level; seen by a trial spawner, Trial Omen for 15 minutes a level.', (at) => {
      const [before] = at(0, 1), [village] = at(0, 2), [trial] = at(1, 4), raid = village.player.statusEffects.get('raid_omen'), omen = trial.player.statusEffects.get('trial_omen');
      return [[before.player.statusEffects.size === 0, 'at first nothing'], [raid?.level === 2 && raid.duration > 28 && !village.raid, `in a village: Raid Omen ${raid?.level} for ${Math.round(raid?.duration)} s, no raid yet`],
        [near(omen?.duration ?? 0, 1800, 2), `by a trial spawner: Trial Omen for ${Math.round((omen?.duration ?? 0) / 60)} minutes`], [!village.player.hasStatusEffect('bad_omen') && !trial.player.hasStatusEffect('bad_omen'), 'and Bad Omen is used up']];
    }),
    demo('raid_omen', 1, 'Raid Omen: a raid after 30 seconds', 'Wiki, Raid Omen: a raid begins when it runs out, 30 seconds after the village was entered; milk before that calls it off.', (at) => {
      const [before] = at(0, 29), [after] = at(0, 31), [, milk] = at(1, 35);
      return [[!before.raid && before.player.hasStatusEffect('raid_omen'), '29 s: no raid yet'], [after.raid?.isRaidActive && after.raid.raidMobs.length === 4 && after.raid.maxWaves === 3, `31 s: ${after.raid?.raidMobs.length} pillagers, the first of ${after.raid?.maxWaves} waves`], [!milk.raid, 'with milk: no raid']];
    }),
    demo('trial_omen', 1, 'Trial Omen: an ominous trial', 'Wiki, Trial Omen: trial spawners that see the player turn ominous: armed mobs, things that fall from above every 8 s, a better reward.', (at) => {
      const [on, off] = at(0, 6), [falls, calm] = at(1, 23), [won] = at(2, 12), mobs = (s) => s.trialState()?.spawned ?? [];
      return [[on.trialState()?.ominous && !off.trialState()?.ominous, 'the spawner turns ominous, without it it does not'], [mobs(on).length === 3 && mobs(on).every((m) => /sword/.test(m.trialGear?.weapon.id)) && mobs(off).length === 3 && mobs(off).every((m) => !m.trialGear), `its ${mobs(on).length} zombies have swords`],
        [falls.fell >= 1 && !calm.fell, `23 s: ${falls.fell} things fell from above, without it ${calm.fell}`], [won.drops.length === 1, `all beaten: it gives ${won.drops[0]?.id}`], [on.player.hasStatusEffect('trial_omen'), 'and the omen goes on']];
    }),
    demo('infested', 1, 'Infested: hurt, it lets silverfish out', 'Wiki, Infested: each time it is hurt, 1 in 10 that one or two silverfish come out.', (at) => {
      const [on, off] = at(0, 2), fish = (s) => (s.mobManager?.mobs ?? []).filter((m) => m.type === 'silverfish').length;
      return [[fish(off) === 0 && fish(on) >= 1, `an arrow: ${fish(off)}, with it ${fish(on)}`]];
    }),
    demo('oozing', 1, 'Oozing: killed, it leaves slimes', 'Wiki, Oozing: two slimes come out at death.', (at) => {
      const [on] = at(0, 1.8), slimes = (on.mobManager?.mobs ?? []).filter((m) => m.type === 'slime').length;
      return [[on.player.isDead && slimes === 2, `dead: ${slimes} slimes`]];
    }),
    demo('weaving', 1, 'Weaving: killed, it leaves cobwebs', 'Wiki, Weaving: two or three cobwebs are left at death.', (at) => {
      const [on, off] = at(0, 1.8);
      return [[on.blocks.size >= 2 && on.blocks.size <= 3 && off.blocks.size === 0, `dead: ${on.blocks.size} cobwebs, without it ${off.blocks.size}`]];
    }),
    demo('wind_charged', 1, 'Wind Charged: killed, it bursts', 'Wiki, Wind Charged: a burst of wind at death, like a wind charge\'s.', (at) => {
      const [on, off] = at(0, 1.8);
      return [[on.bursts === 1 && !off.bursts, 'dead: a burst of wind']];
    }),
  ];
}
