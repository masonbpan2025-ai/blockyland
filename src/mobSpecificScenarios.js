// Scenarios for individual mobs, taken from the "Behavior" sections of their wiki pages.
//
// mobBehaviorScenarios.js covers what every mob shares (health, hitbox, falling, drowning, drops, ...). This file is
// for what makes a particular mob that mob: the creeper's fuse, the enderman's teleport, the cave spider's poison.
// A scenario reports `observed` when the game does what the page says and `not observed` when it does not, with the
// numbers in the detail, so a gap shows up as a red line in the Inspector rather than as a mob that merely feels off.
import * as THREE from 'three';
import { MOB_WIKI_DATA } from './mobWikiData.js';
import { BLOCKS } from './blocks.js';
import { endermanPredicate } from './spawning/mobSpawnPredicates.js';
import { skyDarkenFor } from './spawning/spawnClock.js';
import { JavaRandom } from './spawning/spawnRandom.js';
import { CREEPER_FUSE_SECONDS, explosionDamage } from './creeperBehavior.js';
import { BOW_DROP_CHANCE, skeletonBowDrop } from './skeletonBow.js';
import { SHELL_SECONDS, SHELL_PROTECTION } from './shulkerShell.js';
import { animalScenarios } from './mobAnimalScenarios.js';

const DIFFICULTIES = ['easy', 'normal', 'hard'];

/** Record every hit the player takes, so a scenario can compare the amounts with the wiki. */
function recordHits(s) {
  const p = s.player;
  if (!p._takeDamageOriginal) p._takeDamageOriginal = p.takeDamage;
  p.takeDamage = p._takeDamageOriginal;
  s.hits = [];
  p.takeDamage = function (n, ...rest) { s.hits.push(n); return p._takeDamageOriginal.call(this, n, ...rest); };
}
function stopRecording(s) {
  if (s.player._takeDamageOriginal) s.player.takeDamage = s.player._takeDamageOriginal;
}

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const alive = (s) => s.manager.mobs.includes(s.mob) && s.mob.health > 0;
const survival = (s, z = 1.4) => { s.player.gamemode = 'survival'; s.player.health = 100; s.player.position.set(0, 0, z); };

/** Melee-only mobs whose infobox gives one Easy / Normal / Hard damage figure. Neutral ones must be provoked first. */
// (The drowned is left out: it usually carries a trident, so its damage is a thrown trident's.)
const MELEE_DAMAGE_MOBS = 'zombie husk zombie_villager spider wolf enderman polar_bear ravager warden vex'.split(' ');
const NEEDS_PROVOKING = new Set(['wolf', 'enderman', 'polar_bear', 'panda']);

function meleeDamageScenarios(type) {
  const wiki = MOB_WIKI_DATA[type];
  if (!wiki?.meleeDamage || !MELEE_DAMAGE_MOBS.includes(type)) return [];
  return DIFFICULTIES.map((difficulty) => ({
    id: `damage_${difficulty}`,
    label: `Melee hit deals ${wiki.meleeDamage[difficulty]} damage on ${difficulty[0].toUpperCase()}${difficulty.slice(1)}`,
    duration: 6,
    setup(s) {
      survival(s, 1.2);
      s.manager.game.difficulty = difficulty;
      s.manager.game.worldTime = 18000; s.manager.game.isDaytime = false; // the spider is neutral in daylight
      recordHits(s);
      if (NEEDS_PROVOKING.has(type)) s.manager.damageMob(s.mob, 1, s.player.position, true, s.player);
    },
    check(s) {
      stopRecording(s);
      const first = s.hits[0];
      s.checkDetail = first === undefined ? 'never hit the player' : `hit for ${first}`;
      return first !== undefined && Math.abs(first - wiki.meleeDamage[difficulty]) < 0.01;
    }
  }));
}

function creeperScenarios() {
  const cases = [];
  const add = (id, label, duration, setup, check, update) => cases.push({ id, label, duration, setup, check, ...(update ? { update } : {}) });

  add('creeper_chase', 'Chases a player within 16 blocks', 4, s => { survival(s, 12); s.closest = 12; },
    s => { s.checkDetail = `closest approach ${s.closest.toFixed(1)} blocks (started at 12)`; return s.closest < 8 || !alive(s); },
    s => { if (alive(s)) s.closest = Math.min(s.closest, distance(s.mob.mesh.position, s.player.position)); });

  add('creeper_ignores_far', 'Ignores a player more than 16 blocks away', 4, s => { survival(s, 22); s.startDistance = 22; },
    s => { const d = distance(s.mob.mesh.position, s.player.position); s.checkDetail = `distance ${d.toFixed(1)}`; return alive(s) && d > 18; });

  add('creeper_fuse', `Swells for a ${CREEPER_FUSE_SECONDS} s fuse inside 3 blocks, standing still`, 0.8, s => { survival(s, 2); s.hits = []; },
    s => {
      const v = Math.hypot(s.mob.velocity.x, s.mob.velocity.z);
      s.checkDetail = `fuse ${(s.mob.fuseTime ?? 0).toFixed(2)} s, speed ${v.toFixed(2)}`;
      return alive(s) && s.mob.fuseTime > 0.5 && s.mob.fuseTime < CREEPER_FUSE_SECONDS && v < 0.05;
    });

  add('creeper_explodes', 'Explodes when the fuse runs out and hurts the player', 3, s => { survival(s, 2); recordHits(s); },
    s => {
      stopRecording(s);
      const total = s.hits.reduce((a, b) => a + b, 0);
      s.checkDetail = `${alive(s) ? 'did not explode' : 'exploded'}, player took ${total}`;
      return !alive(s) && total > 0;
    });

  add('creeper_damage', 'Explosion damage follows the wiki formula for the distance', 3, s => { survival(s, 2); recordHits(s); s.expected = null; },
    s => {
      stopRecording(s);
      const total = s.hits.reduce((a, b) => a + b, 0);
      // The creeper stands at about 2.2 blocks (3 to ignite) by the time it goes off, so accept the band that spans
      // 1 to 3.5 blocks rather than pinning one exact distance.
      const lo = explosionDamage(3, 3.5, 'normal'), hi = explosionDamage(3, 1, 'normal');
      s.checkDetail = `took ${total}, wiki formula gives ${lo}-${hi} at 1-3.5 blocks`;
      return total >= lo && total <= hi;
    });

  add('creeper_cancel', 'Fuse winds down if the player leaves', 3, s => { survival(s, 2); s.left = false; },
    s => { s.checkDetail = `${alive(s) ? 'alive' : 'exploded'}, fuse ${(s.mob.fuseTime ?? 0).toFixed(2)}`; return alive(s) && (s.mob.fuseTime ?? 0) < 0.2; },
    (s, elapsed) => { if (!s.left && elapsed > 0.5) { s.left = true; s.player.position.set(0, 0, 40); } });

  add('creeper_creative', 'Ignores a player in Creative mode', 4, s => { survival(s, 1.5); s.player.gamemode = 'creative'; s.hits = []; recordHits(s); },
    s => { stopRecording(s); s.checkDetail = alive(s) ? 'did nothing' : 'exploded'; return alive(s) && s.hits.length === 0; });

  add('creeper_breaks_blocks', 'Explosion destroys nearby blocks', 3, s => { survival(s, 2); s.world.setVoxel(1, 0, 0, BLOCKS.DIRT); s.world.setVoxel(0, 0, 1, BLOCKS.DIRT); },
    s => { const left = [s.world.getVoxel(1, 0, 0), s.world.getVoxel(0, 0, 1)].filter(v => v === BLOCKS.DIRT).length; s.checkDetail = `${left} of 2 blocks left`; return left === 0; });

  add('creeper_no_loot', 'Drops nothing when it explodes', 3, s => { survival(s, 2); s.entities.drops = []; },
    s => { s.checkDetail = `${s.entities.drops.length} drops`; return !alive(s) && s.entities.drops.length === 0; });
  return cases;
}

/** Every picture of the bow, in the order seen, as the mob draws and shoots. */
function drawsBow(archerOf) {
  return {
    id: 'archer_draws', label: 'Its bow bends further and further before each arrow (three pulls), then is at rest', duration: 6,
    setup(s) {
      survival(s, 8);
      // An illusioner in a fight is invisible for a minute at a time: not here, so that its bow is seen.
      s.mob.invisibilityCooldown = 999;
      s.pulls = [];
    },
    update(s) {
      const { bowVisual, bowPictures } = archerOf(s.mob), pull = bowPictures.indexOf(bowVisual.material.map);
      if (pull !== s.pulls.at(-1)) s.pulls.push(pull);
    },
    check(s) {
      s.checkDetail = `pulls seen: ${s.pulls.join(', ')} (0: at rest)`;
      return s.pulls.join().includes('1,2,3');
    }
  };
}

function skeletonScenarios(type) {
  const slow = type === 'bogged' || type === 'parched';
  const cases = [drawsBow((mob) => mob)];
  cases.push({
    id: 'archer_volleys', label: slow ? 'Fires arrows more slowly than a skeleton' : 'Fires an arrow about every 2.5 s', duration: 12,
    setup(s) { survival(s, 8); s.seen = new Set(); s.manager.game.difficulty = 'normal'; },
    update(s) { for (const a of s.manager.arrows) s.seen.add(a); },
    check(s) { s.checkDetail = `${s.seen.size} arrows in 12 s`; return slow ? s.seen.size >= 1 && s.seen.size <= 3 : s.seen.size >= 3; }
  });
  cases.push({
    id: 'archer_holds_range', label: 'Closes to about 10 blocks, then stands and shoots', duration: 8,
    setup(s) { survival(s, 16); },
    check(s) { const d = distance(s.mob.mesh.position, s.player.position); s.checkDetail = `ended ${d.toFixed(1)} blocks away`; return d > 6 && d < 12; }
  });
  const holdsBow = (mob) => mob.bowVisual?.visible && [mob.leftArm, mob.rightArm].includes(mob.bowVisual.parent);
  cases.push({
    id: 'archer_aims', label: 'Holds its bow, and raises both arms to aim at a player', duration: 2,
    setup(s) { survival(s, 8); s.restHeld = holdsBow(s.mob); },
    check(s) {
      const raised = [s.mob.leftArm, s.mob.rightArm].every((arm) => arm.rotation.x < -1.4);
      s.checkDetail = `bow in hand ${holdsBow(s.mob) ? 'yes' : 'no'}, arms ${raised ? 'raised' : 'down'}`;
      return s.restHeld && holdsBow(s.mob) && raised;
    }
  });
  cases.push({
    id: 'archer_hands', label: 'Always spawns with a bow; half are left-handed, half right-handed', duration: 0.1,
    setup() {},
    check(s) {
      const many = Array.from({ length: 200 }, () => s.manager.spawnMob(type, 0, 0, -20));
      const bows = many.filter(holdsBow).length, left = many.filter((m) => m.leftHanded).length;
      for (const mob of many) s.manager.removeMob(mob);
      s.checkDetail = `of 200: ${bows} hold a bow, ${left} left-handed, ${200 - left} right-handed`;
      return bows === 200 && left > 65 && left < 135;
    }
  });
  cases.push({
    id: 'archer_drops_bow', label: 'A bow it drops is worn, never broken', duration: 2,
    setup(s) {
      survival(s, 3); s.entities.drops = [];
      s.random = s.manager.random; s.manager.random = () => 0.05; // a lucky kill
      const drop = s.entities.spawnDroppedItem;
      s.entities.spawnDroppedItem = function (pos, id, isBlock, count, options) { if (id === 'bow') s.bow = options; return drop.call(this, pos, id, isBlock, count, options); };
      s.restoreDrops = () => { s.manager.random = s.random; s.entities.spawnDroppedItem = drop; };
      s.manager.damageMob(s.mob, 1000, s.player.position, true, s.player);
    },
    check(s) {
      s.restoreDrops();
      s.checkDetail = s.bow ? `dropped a bow, durability ${s.bow.durability} of ${s.bow.itemData.maxDurability}` : 'no bow dropped';
      return s.bow?.durability > 0 && s.bow.durability <= s.bow.itemData.maxDurability;
    }
  });
  cases.push({
    id: 'archer_bow_chance', label: 'Drops its bow only now and then (8.5%, more with Looting), never at zero durability', duration: 0.1,
    setup() {},
    check(s) {
      const kills = (mob) => Array.from({ length: 10000 }, () => skeletonBowDrop({ bowVisual: {}, ...mob })).filter(Boolean);
      const bows = kills({ playerDamaged: true }), looting = kills({ playerDamaged: true, lootingLevel: 3 }), other = kills({});
      const wear = bows.map((b) => b.durability), pct = (list) => (list.length / 100).toFixed(1) + '%';
      s.checkDetail = `10,000 kills each: ${pct(bows)}, Looting III ${pct(looting)}, not by a player ${pct(other)}; durability ${Math.min(...wear)} to ${Math.max(...wear)}`;
      return Math.abs(bows.length / 10000 - BOW_DROP_CHANCE) < 0.015 && looting.length > bows.length && !other.length
        && Math.min(...wear) > 0 && new Set(wear).size > 100;
    }
  });
  return cases;
}

function spiderScenarios(type) {
  const cases = [];
  const daylight = (s) => { s.manager.game.worldTime = 6000; s.manager.game.isDaytime = true; };
  cases.push({
    id: 'spider_night_hostile', label: 'Hostile after dark: attacks an adjacent player', duration: 6,
    setup(s) { survival(s, 1.2); s.manager.game.worldTime = 18000; s.manager.game.isDaytime = false; recordHits(s); },
    check(s) { stopRecording(s); s.checkDetail = `${s.hits.length} hits`; return s.hits.length > 0; }
  });
  cases.push({
    id: 'spider_day_neutral', label: 'Neutral in daylight: leaves an unprovoked player alone', duration: 6,
    setup(s) { survival(s, 1.2); daylight(s); recordHits(s); },
    check(s) { stopRecording(s); s.checkDetail = `${s.hits.length} hits`; return s.hits.length === 0; }
  });
  cases.push({
    id: 'spider_day_provoked', label: 'Attacks in daylight once hit', duration: 6,
    setup(s) { survival(s, 1.2); daylight(s); recordHits(s); s.manager.damageMob(s.mob, 1, s.player.position, true, s.player); },
    check(s) { stopRecording(s); s.checkDetail = `${s.hits.length} hits`; return s.hits.length > 0; }
  });
  if (type === 'cave_spider') {
    cases.push({
      id: 'cave_spider_poison', label: 'Bite poisons the player on Normal and Hard', duration: 6,
      setup(s) { survival(s, 1.2); s.manager.game.difficulty = 'hard'; s.manager.game.worldTime = 18000; s.player.statusEffects = {}; },
      check(s) { s.checkDetail = `effects: ${Object.keys(s.player.statusEffects).join(', ') || 'none'}`; return !!s.player.statusEffects.poison; }
    });
    cases.push({
      id: 'cave_spider_no_poison_easy', label: 'Bite does not poison on Easy', duration: 6,
      setup(s) { survival(s, 1.2); s.manager.game.difficulty = 'easy'; s.manager.game.worldTime = 18000; s.player.statusEffects = {}; },
      check(s) { s.checkDetail = `effects: ${Object.keys(s.player.statusEffects).join(', ') || 'none'}`; return !s.player.statusEffects.poison; }
    });
  }
  return cases;
}

/** The Overworld at that hour, with the target out of the way. */
function outdoors(s, worldTime) {
  s.world.dimension = 'overworld'; s.manager.game.worldTime = worldTime; s.manager.game.isDaytime = worldTime < 12000;
  s.player.position.set(0, 0, 80);
}
function countTeleports(s) {
  const original = s.manager.teleportEnderman;
  s.tries = 0;
  s.restoreTeleport = () => { s.manager.teleportEnderman = original; };
  s.manager.teleportEnderman = (...a) => { s.tries++; return original.apply(s.manager, a); };
}

function endermanScenarios() {
  return [
    ...['overworld', 'nether', 'end'].map((dimension) => ({ id: `enderman_pearl_${dimension}`, label: `Killed in the ${dimension === 'end' ? 'End' : dimension === 'nether' ? 'Nether' : 'Overworld'}, it drops an ender pearl`, duration: 2,
      setup(s) { s.world.dimension = dimension; s.hit(1000); },
      check(s) { s.checkDetail = `dropped ${s.entities.drops.map((d) => `${d.count} ${d.id}`).join(', ') || 'nothing'}`; return s.entities.drops.some((d) => d.id === 'ender_pearl' && d.count >= 1); } })),
    {
      id: 'enderman_neutral', label: 'Neutral: ignores an unprovoked player beside it', duration: 5,
      setup(s) { survival(s, 1.5); recordHits(s); },
      check(s) { stopRecording(s); s.checkDetail = `${s.hits.length} hits`; return s.hits.length === 0; }
    },
    {
      id: 'enderman_teleports_when_hit', label: 'Tries to teleport away when hurt (up to 32 blocks)', duration: 3,
      // The debug floor offers almost no valid destination, so the evidence is the attempt, not the distance.
      setup(s) {
        survival(s, 3); s.before = s.mob.mesh.position.clone(); s.tries = 0;
        const original = s.manager.teleportEnderman.bind(s.manager);
        s.restoreTeleport = () => { s.manager.teleportEnderman = original; };
        s.manager.teleportEnderman = (...a) => { s.tries++; return original(...a); };
        s.manager.damageMob(s.mob, 1, s.player.position, true, s.player);
      },
      check(s) { s.restoreTeleport?.(); const moved = s.mob.mesh.position.distanceTo(s.before); s.checkDetail = `${s.tries} teleport attempts, moved ${moved.toFixed(1)} blocks`; return s.tries >= 1; }
    },
    {
      id: 'enderman_retaliates', label: 'Attacks the player once provoked', duration: 6,
      setup(s) { survival(s, 1.5); recordHits(s); s.manager.damageMob(s.mob, 1, s.player.position, true, s.player); },
      check(s) { stopRecording(s); s.checkDetail = `${s.hits.length} hits`; return s.hits.length > 0; }
    },
    {
      id: 'enderman_daylight_teleports', label: 'Daylight: teleports away at random until it is somewhere dark', duration: 8,
      setup(s) { outdoors(s, 6000); countTeleports(s); },
      check(s) { s.restoreTeleport(); s.checkDetail = `${s.tries} teleports, health ${s.mob.health}/${s.mob.maxHealth}`; return s.tries >= 1 && s.mob.health === s.mob.maxHealth; }
    },
    {
      id: 'enderman_dark_by_day', label: 'By day in a cave or under a roof: stays', duration: 8,
      setup(s) {
        outdoors(s, 6000); countTeleports(s);
        for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) s.world.setVoxel(x, 3, z, BLOCKS.OAK_PLANKS);
      },
      update(s) { s.mob.mesh.position.x = 0; s.mob.mesh.position.z = 0; }, // it would stroll out into the sun
      check(s) { s.restoreTeleport(); s.checkDetail = `${s.tries} teleports`; return s.tries === 0; }
    },
    {
      id: 'enderman_night_stays', label: 'Night, dusk and dawn: stays out in the open', duration: 9,
      setup(s) { outdoors(s, 12500); countTeleports(s); },
      update(s, t) { s.manager.game.worldTime = t < 3 ? 12500 : t < 6 ? 18000 : 23500; },
      check(s) { s.restoreTeleport(); s.checkDetail = `${s.tries} teleports`; return s.tries === 0; }
    },
    {
      id: 'enderman_angry_by_day', label: 'Daylight does not end a fight: an angry one keeps after the player', duration: 6,
      setup(s) { outdoors(s, 6000); survival(s, 1.5); recordHits(s); s.manager.damageMob(s.mob, 1, s.player.position, true, s.player); },
      check(s) { stopRecording(s); s.checkDetail = `${s.hits.length} hits`; return s.hits.length > 0; }
    },
    {
      id: 'enderman_rain', label: 'Rain: hurts it, and it teleports to look for a dry spot', duration: 1.5,
      setup(s) { outdoors(s, 18000); countTeleports(s); s.manager.game.weather.weatherType = 'rain'; },
      check(s) { s.restoreTeleport(); s.checkDetail = `${s.tries} teleports, health ${s.mob.health}/${s.mob.maxHealth}`; return s.tries >= 1 && s.mob.health < s.mob.maxHealth; }
    },
    {
      id: 'enderman_where_it_spawns', label: 'Spawns in the open from dusk to dawn, and in dark places at any hour', duration: 0.1,
      setup() {},
      check(s) {
        const random = new JavaRandom(1);
        const share = (worldTime, skyLight, blockLight = 0) => {
          let n = 0;
          for (let i = 0; i < 400; i++) n += endermanPredicate({ worldTime, skyLight, blockLight, random, dimension: 'overworld',
            skyDarken: skyDarkenFor(worldTime), blockAt: BLOCKS.AIR, blockBelow: BLOCKS.STONE });
          return Math.round(n / 4);
        };
        const open = { noon: share(6000, 15), dusk: share(12500, 15), midnight: share(18000, 15), dawn: share(22600, 15) };
        const cave = share(6000, 0), torch = share(6000, 0, 10);
        s.checkDetail = `tries that pass: in the open ${Object.entries(open).map(([k, v]) => `${k} ${v}%`).join(', ')}; cave at noon ${cave}%, with a torch ${torch}%`;
        return open.noon === 0 && open.dusk > 0 && open.midnight > 0 && open.dawn > 0 && cave > 0 && torch === 0;
      }
    },
  ];
}

/** The shell opening and closing, what it stops, and staying put (shulkerShell.js). */
function shulkerScenarios() {
  const hit = (s, amount, punch = true, bypassArmor = false) => {
    const before = s.mob.health;
    s.mob.hitCooldown = 0;
    s.manager.damageMob(s.mob, amount, s.player.position.clone(), punch, s.player, bypassArmor);
    const lost = before - s.mob.health;
    s.mob.health = s.mob.maxHealth;
    return lost;
  };
  /** The same hits with the shell as it is: a sword's 10, a fist's 1, an arrow's 6, magic's 5. */
  const hits = (s) => [hit(s, 10), hit(s, 1), hit(s, 6, false), hit(s, 5, false, true)];
  return [
    {
      id: 'shulker_cycle', label: `Opens and closes its shell by turns, every ${SHELL_SECONDS} s`, duration: 21,
      setup(s) { survival(s, 6); s.player.gamemode = 'creative'; s.clock = 0; s.turns = []; s.wasOpen = s.mob.shellOpen; },
      update(s, elapsed, dt) { s.clock += dt; if (s.mob.shellOpen !== s.wasOpen) { s.wasOpen = s.mob.shellOpen; s.turns.push([s.clock, s.wasOpen]); } },
      check(s) {
        s.checkDetail = s.turns.map(([at, open]) => `${open ? 'opened' : 'closed'} at ${at.toFixed(1)} s`).join(', ') || 'never turned';
        return s.turns.length === 4 && s.turns.every(([at, open], i) => Math.abs(at - SHELL_SECONDS * (i + 1)) < 0.2 && open === (i % 2 === 1));
      }
    },
    {
      id: 'shulker_closed_hits', label: `Closed: every hit does ${SHELL_PROTECTION} less damage`, duration: 6,
      setup(s) { survival(s, 3); s.player.gamemode = 'creative'; },
      check(s) {
        const closed = s.mob.shellOpen === false, [sword, fist, arrow, magic] = hits(s);
        s.checkDetail = `shell ${closed ? 'closed' : 'open'}: a sword's 10 does ${sword}, a fist's 1 does ${fist}, an arrow's 6 does ${arrow}, magic's 5 does ${magic}`;
        return closed && sword === 6 && fist === 0 && arrow === 2 && magic === 1;
      }
    },
    {
      id: 'shulker_open_hits', label: 'Open: hits do their full damage', duration: 1,
      setup(s) { survival(s, 3); s.player.gamemode = 'creative'; },
      check(s) {
        const [sword, fist, arrow, magic] = hits(s);
        s.checkDetail = `shell ${s.mob.shellOpen ? 'open' : 'closed'}: a sword's 10 does ${sword}, a fist's 1 does ${fist}, an arrow's 6 does ${arrow}, magic's 5 does ${magic}`;
        return s.mob.shellOpen && sword === 10 && fist === 1 && arrow === 6 && magic === 5;
      }
    },
    {
      id: 'shulker_stays', label: 'Never moves, whatever hits or pushes it', duration: 7,
      setup(s) { survival(s, 1.1); s.player.gamemode = 'creative'; s.from = null; s.farthest = 0; s.nextHit = 0.5; },
      update(s, elapsed, dt) {
        if (elapsed < 0.2) return; // it settles on the floor
        s.from ??= s.mob.mesh.position.clone();
        s.nextHit -= dt;
        if (s.nextHit <= 0) { s.nextHit = 0.5; hit(s, 5); }
        s.farthest = Math.max(s.farthest, s.mob.mesh.position.distanceTo(s.from));
      },
      check(s) { s.checkDetail = `hit every half second for 7 s: moved ${s.farthest.toFixed(2)} blocks`; return s.farthest < 0.01; }
    },
    {
      id: 'shulker_shoots_open', label: 'Shoots only while its shell is open', duration: 12,
      setup(s) { survival(s, 8); s.shots = { open: 0, closed: 0 }; s.shoot = s.manager.fireShulkerBullet; s.manager.fireShulkerBullet = function (mob, ...rest) { s.shots[mob.shellOpen ? 'open' : 'closed']++; return s.shoot.call(this, mob, ...rest); }; },
      check(s) { delete s.manager.fireShulkerBullet; if (s.manager.fireShulkerBullet !== s.shoot) s.manager.fireShulkerBullet = s.shoot; s.checkDetail = `${s.shots.open} shots open, ${s.shots.closed} closed`; return s.shots.open >= 3 && s.shots.closed === 0; }
    },
  ];
}

function cubeScenarios(type) {
  return [
    {
      id: 'cube_splits', label: 'A large cube splits into smaller cubes when killed', duration: 2,
      setup(s) { s.mob.playerDamaged = true; s.beforeCount = s.manager.mobs.length; s.manager.damageMob(s.mob, 100000, s.player.position, true, s.player); },
      check(s) {
        const kids = s.manager.mobs.filter(m => m.type === type && m !== s.mob);
        s.checkDetail = `${kids.length} smaller cubes (sizes ${kids.map(k => k.slimeSize).join(', ')})`;
        return kids.length >= 2 && kids.length <= 4 && kids.every(k => k.slimeSize < 4);
      }
    },
    {
      id: 'cube_small_no_split', label: 'The smallest cube does not split', duration: 2,
      setup(s) { const small = type === 'slime' ? s.manager.spawnSlime(3, 0, 0, 1) : s.manager.spawnMagmaCube(3, 0, 0); if (small.slimeSize !== 1) { small.slimeSize = 1; } s.small = small; s.manager.damageMob(small, 100000, s.player.position, true, s.player); },
      check(s) { const kids = s.manager.mobs.filter(m => m.type === type && m !== s.mob && m !== s.small); s.checkDetail = `${kids.length} spawned`; return kids.length === 0; }
    },
  ];
}

export function specificScenarios(type) {
  const cases = [];
  if (type === 'creeper') cases.push(...creeperScenarios());
  if (['skeleton', 'stray', 'bogged', 'parched'].includes(type)) cases.push(...skeletonScenarios(type));
  if (type === 'illusioner') cases.push(drawsBow((mob) => mob.archer));
  if (type === 'spider' || type === 'cave_spider') cases.push(...spiderScenarios(type));
  if (type === 'shulker') cases.push(...shulkerScenarios());
  if (type === 'enderman') cases.push(...endermanScenarios());
  if (type === 'slime' || type === 'magma_cube') cases.push(...cubeScenarios(type));
  cases.push(...animalScenarios(type));
  cases.push(...meleeDamageScenarios(type));
  return cases;
}
