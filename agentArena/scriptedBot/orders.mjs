// Orders for Bed Wars bots, given in chat: "@bot_1 defend the bed", or several bots in one line,
// "@bot_1 defend the bed @bot_2 attack team Green". "@bots" (or @all, @team, @everyone) speaks to every bot on the
// speaker's team. Each bot answers in chat, so the player knows it understood, and says so again when the order is
// done (the bed is broken, the team is out) or cannot go on.
//
// The orders (ORDER_HELP): defend the bed; attack team <colour> (or just "attack": the nearest bed); kill <player>;
// follow me (or follow <player>) -- it fights beside them and breaks any enemy bed they lead it to; come here (then it
// holds that spot); farm resources (iron and gold at our forge) or collect diamonds / emeralds; buy <item>; status;
// stop (back to its own plan); help.
//
// A bot takes orders from its own team only. While it has an order, the order plays instead of its playbook; with
// none, its playbook plays as before. Bots never command each other: chat from a house bot (bot_<n>) is not read.
//
// Used by every house bot, whichever AI wrote it (agentArena/botHost.mjs attaches it): it plays through the skills
// all of them share (agentArena/scriptedBot/skills.mjs).
import { TEAM_IDS } from '../../src/mods/bedwars/teams.js';
import { ITEM_SHOP, UPGRADES, TRAPS } from '../../src/mods/bedwars/shop.js';
import { objectivesOf, buildView } from '../skills/view.mjs';
import { bedCover } from './playbooks/bedwars.mjs';

export const ORDER_HELP = 'defend the bed, attack team <colour>, follow me, come here, farm resources, collect diamonds, kill <player>, buy <item>, status, stop';

/** Mentions that speak to every bot on the speaker's team. */
const GROUP_MENTIONS = new Set(['bots', 'all', 'allbots', 'team', 'everyone', 'squad', 'everybody']);
/** A house bot's name (server/houseBotsVite.js): their chat is never read as orders. */
const HOUSE_BOT_NAME = /^bot_\d+$/i;
const TEAM_ALIASES = Object.freeze({ grey: 'gray', lime: 'green', cyan: 'aqua', silver: 'gray', purple: 'pink', magenta: 'pink' });

const norm = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
const titleCase = (s) => String(s ?? '').replace(/^./, (c) => c.toUpperCase());
const flat = (a, b) => Math.hypot((a.x ?? 0) - (b.x ?? 0), (a.z ?? 0) - (b.z ?? 0));
const atOf = (at) => (Array.isArray(at) ? { x: at[0] + 0.5, y: at[1], z: at[2] + 0.5 } : at);

/**
 * A chat line split by its mentions: [{ targets: ['bot_1'], text: 'defend the bed' }, ...]. A mention takes the text
 * after it, up to the next mention; mentions side by side ("@bot_1 and @bot_2 follow me") share the text after the
 * last. Text before the first mention is no one's. A mention with no text after it gets ''.
 */
export function parseAddressed(line) {
  const text = String(line ?? '');
  const out = [];
  let pending = [], last = 0, m;
  const re = /@([A-Za-z0-9_-]+)/g;
  const flush = (segment) => {
    const t = segment.replace(/^[\s,;:.!-]+/, '').replace(/([\s,;:]+(and|then|also|&))?[\s,;:]*$/i, '').trim();
    if (!pending.length || /^(and|&|\+|also|,)?$/i.test(t)) return; // nothing to say, or only "and" between mentions
    out.push({ targets: pending, text: t });
    pending = [];
  };
  while ((m = re.exec(text))) { flush(text.slice(last, m.index)); pending.push(m[1]); last = re.lastIndex; }
  flush(text.slice(last));
  if (pending.length) out.push({ targets: pending, text: '' });
  return out;
}

/** Whether a mention speaks to this bot: its name (any case, any punctuation: @Bot1 is bot_1), or the group. */
export function mentionsMe(mention, myName) {
  const n = norm(mention);
  return GROUP_MENTIONS.has(n) ? 'group' : n && n === norm(myName) ? 'name' : null;
}

/** A shop item from words ("iron sword", "wool", "gapple"): { key, label } or null. 'sword' and 'armor' are the next tier up. */
export function findShopItem(words) {
  const t = ` ${String(words ?? '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()} `;
  const aliases = [
    ['knockback stick', 'kb_stick'], ['kb stick', 'kb_stick'], ['stone sword', 'stone_sword'], ['iron sword', 'iron_sword'],
    ['diamond sword', 'diamond_sword'], ['chainmail', 'chain_armor'], ['chain armor', 'chain_armor'], ['chain armour', 'chain_armor'],
    ['iron armor', 'iron_armor'], ['iron armour', 'iron_armor'], ['diamond armor', 'diamond_armor'], ['diamond armour', 'diamond_armor'],
    ['golden apple', 'gapple'], ['gapple', 'gapple'], ['apple', 'gapple'], ['ender pearl', 'pearl'], ['pearl', 'pearl'],
    ['end stone', 'end_stone'], ['endstone', 'end_stone'], ['heal pool', 'healPool'], ['bridge egg', 'bridge_egg'],
    ['pop up tower', 'tower'], ['tower', 'tower'], ['invisibility', 'invis'], ['invis', 'invis'], ['water bucket', 'water'],
    ['planks', 'wood'], ['blocks', 'wool'], ['wool', 'wool'], ['arrows', 'arrows'], ['arrow', 'arrows'], ['pickaxe', 'pickaxe'],
    ['pick', 'pickaxe'], ['shears', 'shears'], ['axe', 'axe'], ['bow', 'bow'], ['sword', '@sword'], ['armor', '@armor'], ['armour', '@armor'],
    ['tnt', 'tnt'], ['fireball', 'fireball'], ['water', 'water'], ['ladder', 'ladder'], ['obsidian', 'obsidian'], ['clay', 'clay'],
    ['glass', 'glass'], ['wood', 'wood'], ['speed', 'speed'], ['jump', 'jump'], ['milk', 'milk'], ['sponge', 'sponge'],
    ['sharpness', 'sharpness'], ['protection', 'protection'], ['haste', 'haste'], ['forge', 'forge'], ['cushioned', 'cushioned'],
  ];
  for (const [phrase, key] of aliases) {
    if (!t.includes(` ${phrase} `)) continue;
    if (key === '@sword') return { key, label: 'a better sword' };
    if (key === '@armor') return { key, label: 'better armour' };
    const entry = ITEM_SHOP.find((e) => e.key === key);
    return { key, label: entry?.name ?? UPGRADES[key]?.name ?? TRAPS[key]?.name ?? key };
  }
  return null;
}

/** A team named in the words (red, Green, grey...), among `teams`; null when none. */
export function findTeam(words, teams = TEAM_IDS) {
  for (const w of String(words ?? '').toLowerCase().split(/[^a-z]+/)) {
    const id = TEAM_ALIASES[w] ?? w;
    if (teams.includes(id)) return id;
  }
  return null;
}

/** A player named in the words ("me" is the commander); null when none. Team colours are not names. */
function findPlayer(words, players, commander) {
  const tokens = String(words ?? '').toLowerCase().split(/[^a-z0-9_-]+/).filter(Boolean);
  if (tokens.some((w) => w === 'me' || w === 'myself')) return commander;
  for (const p of players ?? []) {
    const n = norm(p.name);
    if (n && tokens.some((w) => norm(w) === n)) return { id: p.id, name: p.name };
  }
  return null;
}

/**
 * One order from its words. `ctx`: { teams (ids in the round), players ({ id, name, team }), myTeam, commander ({ id, name }) }.
 * @returns {{kind: string, ...}} an order -- defend, attack { team }, hunt { player }, follow { player, team }, come
 *   { player }, farm { resource: 'base' | 'diamond' | 'emerald' }, buy { item, count }, stop, status, help -- or
 *   { kind: 'unknown' } / { kind: 'invalid', reason }.
 */
export function parseOrder(words, ctx = {}) {
  const t = String(words ?? '').toLowerCase().replace(/[^a-z0-9_ -]/g, ' ').replace(/\s+/g, ' ').trim();
  const teams = ctx.teams?.length ? ctx.teams : [...TEAM_IDS];
  const commander = ctx.commander ?? { id: 'host', name: 'you' };
  const has = (re) => re.test(t);
  if (!t || has(/^(hi|hello|hey|yo|ping|you there|are you there)\b/)) return { kind: 'status' };
  if (has(/^(help|commands|orders|what can you do)\b/)) return { kind: 'help' };
  if (has(/\b(status|report|what are you doing|where are you|how are you|sitrep|whats up)\b/)) return { kind: 'status' };
  if (has(/^(stop|cancel|halt|never ?mind|reset|free|dismissed|at ease|resume|carry on|as you were|ok stop)\b/) || has(/\b(own thing|your own|play normally|on your own|do whatever|go back to normal)\b/)) return { kind: 'stop' };

  const team = findTeam(t, TEAM_IDS);
  const others = (ctx.players ?? []).filter((p) => p.id !== commander.id);
  if (has(/^(buy|purchase|get me|grab me|go buy|shop for|shop)\b/)) {
    const item = findShopItem(t.replace(/^(buy|purchase|get me|grab me|go buy|shop for|shop)\b/, ''));
    if (!item) return { kind: 'invalid', reason: 'I do not know that item. Try: buy wool, buy iron sword, buy armour, buy gapple, buy pickaxe.' };
    const n = Number(/\b(\d{1,2})\b/.exec(t)?.[1] ?? 1);
    return { kind: 'buy', item: item.key, label: item.label, count: Math.max(1, Math.min(10, n)) };
  }
  if (has(/\b(follow|escort|come with|stick with|stay with|go with|cover me|guard me|protect me|back me up|with me)\b/)) {
    const player = findPlayer(t.replace(/\b(team|bed)\b.*$/, ''), others, commander) ?? commander;
    const goal = team && team !== ctx.myTeam ? team : null;
    return { kind: 'follow', player, team: goal };
  }
  if (has(/\b(come here|come to me|come back to me|over here|regroup|rally|to me)\b/)) return { kind: 'come', player: commander };
  if (has(/\b(defend|protect|guard|stay home|stay at base|stay back|hold the base|watch the bed|camp|cover (the |our )?bed|wool the bed|go home|back to base)\b/)) {
    if (team && ctx.myTeam && team !== ctx.myTeam) return { kind: 'invalid', reason: `I can only defend our own bed (${titleCase(ctx.myTeam)}).` };
    return { kind: 'defend' };
  }
  const attackWords = /\b(attack|rush|break|destroy|raid|push|go for|take out|kill|hunt|fight|invade|charge|wreck|bed|get)\b/;
  if (team && (has(attackWords) || t === team || has(/^team\b/))) {
    if (team === ctx.myTeam) return { kind: 'invalid', reason: `${titleCase(team)} is our own team!` };
    if (ctx.teams?.length && !ctx.teams.includes(team)) return { kind: 'invalid', reason: `There is no ${titleCase(team)} team in this game.` };
    return { kind: 'attack', team };
  }
  if (has(/\b(kill|hunt|attack|fight|chase|take out)\b/)) {
    const player = findPlayer(t, others, null);
    if (player) {
      const p = others.find((q) => q.id === player.id);
      if (p?.team && p.team === ctx.myTeam) return { kind: 'invalid', reason: `${p.name} is on our team!` };
      return { kind: 'hunt', player };
    }
  }
  const resource = has(/\bemeralds?\b/) ? 'emerald' : has(/\bdiamonds?\b/) ? 'diamond'
    : has(/\b(iron|gold|resources?|money|forge|generators?|ingots?|loot)\b/) ? 'base' : null;
  if (resource || has(/\b(farm|collect|gather|grind|mine|eco|economy)\b/)) return { kind: 'farm', resource: resource ?? 'base' };
  if (has(attackWords)) return { kind: 'attack', team: null };
  return { kind: 'unknown' };
}

/** What an order is, in a few words, for replies and status. */
export function describeOrder(order, myTeam = null) {
  if (!order) return 'playing on my own';
  switch (order.kind) {
    case 'defend': return `defending the ${myTeam ? `${titleCase(myTeam)} ` : ''}bed`;
    case 'attack': return order.team ? `attacking team ${titleCase(order.team)}` : 'attacking the nearest enemy bed';
    case 'hunt': return `hunting ${order.player?.name ?? 'them'}`;
    case 'follow': return `following ${order.player?.name ?? 'you'}${order.team ? ` to the ${titleCase(order.team)} bed` : ''}`;
    case 'come': return `coming to ${order.player?.name ?? 'you'}`;
    case 'hold': return 'holding this spot';
    case 'farm': return order.resource === 'base' ? 'farming iron and gold at our forge' : `collecting ${order.resource}s`;
    case 'buy': return `buying ${order.label}`;
    default: return order.kind;
  }
}

/** The answer when a bot takes an order. */
function acceptReply(order, { myTeam, commander }) {
  const you = order.player && commander && order.player.id === commander.id ? 'you' : order.player?.name;
  switch (order.kind) {
    case 'defend': return `On it! Defending the ${titleCase(myTeam ?? 'our')} bed.`;
    case 'attack': return order.team ? `Roger! Attacking team ${titleCase(order.team)}: going for their bed.` : 'Roger! Going for the nearest enemy bed.';
    case 'hunt': return `Roger! Hunting ${order.player.name}.`;
    case 'follow': return `Following ${you}!${order.team ? ` Lead me to the ${titleCase(order.team)} bed and I'll break it.` : ' I will fight beside you and break any bed we reach.'}`;
    case 'come': return `Coming to ${you}!`;
    case 'farm': return order.resource === 'base' ? 'Okay! Farming iron and gold at our forge.' : `Okay! Heading out to collect ${order.resource}s.`;
    case 'buy': return `Okay! Going to the shop for ${order.label}.`;
    default: return 'Okay!';
  }
}

/**
 * The orders desk of one bot: reads the chat, answers, and plays the order it was given. `session` is the bot (a
 * ScriptedBotSession: name, clientId, sendChat, peers, bedwarsState, position); `now` is for tests.
 */
export class BotOrders {
  constructor(session, { now = () => Date.now() } = {}) {
    this.session = session;
    this.now = now;
    this.order = null;
    this.sawPlaying = false;
  }

  /** My team in the round, or null. */
  myTeam() { return this.session.bedwarsState?.players?.find((p) => p.id === this.session.clientId)?.team ?? null; }

  /** The round as orders need it: team ids, players (id, name, team). */
  context(commander) {
    const st = this.session.bedwarsState;
    return {
      teams: (st?.teams ?? []).map((t) => t.id),
      players: (st?.players ?? []).map((p) => ({ id: p.id, name: p.name ?? p.id, team: p.team ?? null })),
      myTeam: this.myTeam(),
      commander,
    };
  }

  reply(text) { if (text) this.session.sendChat(text); return text; }

  /**
   * A chat line from a player. Returns my reply (also sent to chat), or null when the line is not for me.
   */
  hear(sender, text, peerId = 'host') {
    if (this.session.gameMode && this.session.gameMode !== 'bedwars') return null;
    if (HOUSE_BOT_NAME.test(String(sender ?? '')) || peerId === this.session.clientId) return null;
    const ctx0 = this.context({ id: peerId, name: sender || 'you' });
    const senderTeam = ctx0.players.find((p) => p.id === peerId)?.team ?? null;
    const mine = parseAddressed(text).filter((seg) => seg.targets.some((m) => {
      const how = mentionsMe(m, this.session.name);
      // "@bots" speaks to the bots of the speaker's team (all bots when the speaker has none yet).
      return how === 'name' || (how === 'group' && (!senderTeam || !ctx0.myTeam || senderTeam === ctx0.myTeam));
    }));
    if (!mine.length) return null;
    if (senderTeam && ctx0.myTeam && senderTeam !== ctx0.myTeam) {
      return this.reply(`Sorry ${sender}, I only take orders from my own team (${titleCase(ctx0.myTeam)}).`);
    }
    // Several lines for me in one message: the last order counts; status and help are answered as well.
    const answers = [];
    for (const seg of mine) answers.push(this.take(parseOrder(seg.text, ctx0), ctx0));
    return this.reply(answers.filter(Boolean).join(' '));
  }

  /** Take one parsed order (or answer a question). Returns the reply. */
  take(order, ctx) {
    switch (order.kind) {
      case 'help': return `Orders: ${ORDER_HELP}.`;
      case 'status': return this.statusLine();
      case 'unknown': return `Sorry, I didn't understand. Try: ${ORDER_HELP}.`;
      case 'invalid': return order.reason;
      case 'stop': this.order = null; return 'Okay, back to playing on my own.';
      default: {
        const bs = this.session.bedwarsState;
        if (order.kind === 'attack' && order.team) {
          const ts = bs?.teams?.find((t) => t.id === order.team);
          if (ts?.eliminated) return `Team ${titleCase(order.team)} is already out of the game.`;
        }
        if (order.kind === 'buy') order.then = this.order?.kind === 'buy' ? this.order.then : this.order;
        this.order = { ...order, by: ctx.commander?.id ?? null, since: this.now(), said: new Set() };
        const lobby = bs?.phase && bs.phase !== 'playing';
        return acceptReply(order, ctx) + (lobby ? ' (When the game starts.)' : '');
      }
    }
  }

  statusLine() {
    const s = this.session, inv = s.inventory;
    const count = (id) => inv?.countItem?.(id) ?? 0;
    const blocks = inv?.countPlaceableBlocks?.() ?? 0;
    const hp = Math.round(s.health ?? 20);
    return `I'm ${describeOrder(this.order, this.myTeam())}. Carrying ${count('iron_ingot')} iron, ${count('gold_ingot')} gold, ${count('diamond')} diamonds, ${count('emerald')} emeralds, ${blocks} blocks. Health ${hp}/20.`;
  }

  /** Say something about the order once (by key). */
  once(key, text) {
    if (!this.order || this.order.said.has(key)) return;
    this.order.said.add(key);
    this.reply(text);
  }

  /** The order is done: say why, and go back to my own plan (or the order before a purchase). */
  finish(text) {
    const then = this.order?.kind === 'buy' ? this.order.then : null;
    this.order = then ? { ...then, said: new Set(then.said ?? []) } : null;
    if (text) this.reply(text);
  }

  /**
   * One brain step with an order: true when the order played it, false to let the playbook play (no order, or not
   * in a game). A new game clears an order from the last one.
   */
  async tick(view, skills) {
    if (!view || view.game !== 'bedwars') return false;
    if (view.phase !== 'playing') {
      if (this.sawPlaying && (view.phase === 'ended' || view.phase === 'lobby')) { this.order = null; this.sawPlaying = false; }
      return false;
    }
    this.sawPlaying = true;
    if (!this.order) return false;
    const me = view.me;
    if (!me.canAct) return true; // waiting to respawn: the order stands
    skills.heal?.();
    const foes = skills.enemies?.() ?? [];
    const nearFoe = (range, from = me.at) => foes.find((f) => flat(f, from) <= range) ?? null;
    // The closing zone overrides everything but a foe on me.
    if (!nearFoe(6)) { const walk = skills.keepInZone?.(); if (walk) { await walk; return true; } }
    const play = this[`play_${this.order.kind}`];
    if (!play) { this.order = null; return false; }
    return play.call(this, view, skills, { me, foes, nearFoe });
  }

  // --- the orders, one brain step each ------------------------------------------------------------------------------

  /** Blocks for a crossing: buy wool at the shop, or fetch iron from the forge. Returns a walk/true when busy. */
  async restock(view, skills, need) {
    const me = view.me, c = me.carrying;
    if (c.blocks >= need || skills.creative?.()) return false;
    if (c.iron >= 4) {
      if (skills.buy('wool', 1)?.ok) return true;
      const shop = skills.baseKeepers?.(me.team)?.shop;
      if (shop) { await skills.goTo([shop.x, shop.y, shop.z], { bridge: c.blocks > 0, stopWithin: 3, summary: 'going home for blocks' }); return true; }
    }
    const forge = objectivesOf(view, 'generator', { team: me.team })[0];
    if (forge) { await skills.collectIfReached(forge.id, forge.at, { bridge: c.blocks > 0, stopWithin: 1.2, summary: 'fetching iron for blocks' }); return true; }
    return false;
  }

  /** A better sword when I can afford one (at the shop; elsewhere the purchase simply fails). */
  gearUp(view, skills) {
    const c = view.me.carrying, sword = skills.bestWeaponDamage?.() ?? 0;
    if (c.gold >= 7 && sword < 6) skills.buy('iron_sword', 1);
    else if (c.iron >= 14 && sword < 5) skills.buy('stone_sword', 1);
  }

  async play_defend(view, skills, { me, foes, nearFoe }) {
    const team = me.team;
    const bed = objectivesOf(view, 'bed', { team })[0];
    const standing = bed?.state === 'standing';
    if (bed && standing) {
      const bedAt = atOf(bed.at);
      const intruder = foes.find((f) => flat(f, bedAt) <= 14 && flat(f, me.at) <= 24);
      if (intruder) { await skills.fight(intruder, { summary: `defending the bed from ${intruder.name || 'an intruder'}` }); this.once(`intruder-${intruder.id}`, `${intruder.name || 'Someone'} is at our bed. Fighting them off!`); return true; }
    }
    const foe = nearFoe(6);
    if (foe) { await skills.fight(foe); return true; }
    if (!bed || !standing) {
      this.once('bedGone', 'Our bed is gone. I will guard the base anyway.');
      const spawn = skills.baseSpawn?.(team);
      if (spawn) await skills.guard?.([spawn.x, spawn.y, spawn.z], { radius: 4 });
      return true;
    }
    this.gearUp(view, skills);
    // Cover the bed: a layer of blocks on it and all round it, the nearest gap first.
    const c = me.carrying;
    const facing = skills.baseFacing?.(team) ?? { x: 0, z: 0 };
    const foot = bed.at, head = [foot[0] + (facing.x ?? 0), foot[1], foot[2] + (facing.z ?? 0)];
    const gaps = bedCover(foot, head).filter((g) => skills.isAir(g)).sort((a, b) => flat({ x: a[0] + 0.5, z: a[2] + 0.5 }, me.at) - flat({ x: b[0] + 0.5, z: b[2] + 0.5 }, me.at));
    if (gaps.length) {
      if (c.blocks > 0) {
        if (flat({ x: gaps[0][0] + 0.5, z: gaps[0][2] + 0.5 }, me.at) > 3.2) {
          await skills.goTo([gaps[0][0] + 0.5, foot[1], gaps[0][2] + 0.5], { stopWithin: 2.2, summary: 'going to cover the bed' });
          return true;
        }
        if (skills.place(gaps[0])?.ok) { skills.say?.(`covering the bed (${gaps.length - 1} to go)`); if (gaps.length === 1) this.once('covered', 'The bed is covered. Standing guard.'); return true; }
      } else if (await this.restock(view, skills, 8)) return true;
    }
    // Stand in front of the bed, where their rush comes in.
    const gx = foot[0] + 0.5 + (facing.x ?? 0) * 3, gz = foot[2] + 0.5 + (facing.z ?? 0) * 3;
    const spot = skills.standable?.(gx, foot[1], gz) ? [gx, foot[1], gz] : [foot[0] + 0.5, foot[1], foot[2] + 0.5];
    await skills.guard([spot[0], spot[1], spot[2]], { radius: 2 });
    return true;
  }

  async play_attack(view, skills, { me, foes, nearFoe }) {
    const order = this.order;
    if (!order.team) {
      // The nearest standing enemy bed, chosen once.
      const beds = objectivesOf(view, 'bed', { state: 'standing' }).filter((b) => b.team !== me.team)
        .sort((a, b) => flat(atOf(a.at), me.at) - flat(atOf(b.at), me.at));
      const aliveTeams = (view.teams ?? []).filter((t) => t.alive && t.id !== me.team).map((t) => t.id);
      order.team = beds[0]?.team ?? aliveTeams[0] ?? null;
      if (!order.team) { this.finish('No enemy team is left to attack. Back to my own plan.'); return false; }
      this.reply(`Target: team ${titleCase(order.team)}.`);
    }
    const name = titleCase(order.team);
    const ts = (view.teams ?? []).find((t) => t.id === order.team);
    if (!ts || !ts.alive) { this.finish(`Team ${name} is out of the game! Back to my own plan.`); return false; }
    const foe = nearFoe(6);
    if (foe) { await skills.fight(foe); return true; }
    const bed = objectivesOf(view, 'bed', { team: order.team })[0];
    const c = me.carrying;
    if (bed && bed.state === 'standing') {
      const at = atOf(bed.at), d = flat(at, me.at);
      if (d <= 4.2) {
        const r = await skills.breakBed(bed.at, { summary: `breaking the ${name} bed!` });
        if (r?.ok) this.once('bedDown', `I broke the ${name} bed! Now hunting their players.`);
        return true;
      }
      const atHome = this.atHome(view, skills);
      if (atHome) this.gearUp(view, skills);
      const need = (skills.voidCellsToward?.(at.x, at.z) ?? 0) + 4;
      if ((c.blocks < 4 || (atHome && c.blocks < need)) && await this.restock(view, skills, Math.max(need, 16))) return true;
      await skills.goTo([at.x, bed.at[1], at.z], { bridge: c.blocks > 0 || skills.creative?.(), stopWithin: 2.2, summary: `bridging to the ${name} bed` });
      return true;
    }
    this.once('bedDown', `The ${name} bed is down! Hunting their last players.`);
    return this.chaseTeam(view, skills, order.team);
  }

  /** Go after the nearest living player of a team; with none in sight, to their spawn. */
  async chaseTeam(view, skills, team) {
    const me = view.me, c = me.carrying;
    const ids = new Set((view.players ?? []).filter((p) => p.team === team && p.alive).map((p) => p.id));
    const target = (skills.enemies?.() ?? []).find((f) => ids.has(f.id));
    if (target) {
      if (flat(target, me.at) <= 6) await skills.fight(target);
      else {
        if (c.blocks < 4 && await this.restock(view, skills, 16)) return true;
        await skills.goTo([target.x, target.y, target.z], { bridge: c.blocks > 0, stopWithin: 2, summary: `chasing ${target.name || 'them'}` });
      }
      return true;
    }
    const spawn = skills.baseSpawn?.(team);
    if (spawn) {
      if (c.blocks < 4 && (skills.voidCellsToward?.(spawn.x, spawn.z) ?? 0) > 0 && await this.restock(view, skills, 16)) return true;
      await skills.goTo([spawn.x, spawn.y, spawn.z], { bridge: c.blocks > 0, stopWithin: 2, summary: `going to the ${titleCase(team)} base` });
    }
    return true;
  }

  async play_hunt(view, skills, { me }) {
    const order = this.order, who = order.player;
    const vp = (view.players ?? []).find((p) => p.id === who.id);
    if (!vp) { this.finish(`${who.name} is not in the game any more. Back to my own plan.`); return false; }
    const theirTeam = (view.teams ?? []).find((t) => t.id === vp.team);
    if (!vp.alive && (vp.respawnIn === null || vp.respawnIn === undefined) && (!theirTeam || !theirTeam.alive || !theirTeam.bed)) {
      this.finish(`${who.name} is out for good! Back to my own plan.`); return false;
    }
    if (!vp.alive) {
      this.once(`dead-${vp.respawnIn}`, `${who.name} is down. Waiting at their spawn.`);
      return this.chaseTeam(view, skills, vp.team);
    }
    const c = me.carrying;
    const seen = (skills.enemies?.() ?? []).find((f) => f.id === who.id) ?? this.session.peers?.get(who.id);
    if (!seen) return this.chaseTeam(view, skills, vp.team);
    if (flat(seen, me.at) <= 6) { await skills.fight(seen, { summary: `fighting ${who.name}` }); return true; }
    if (c.blocks < 4 && await this.restock(view, skills, 16)) return true;
    await skills.goTo([seen.x, seen.y, seen.z], { bridge: c.blocks > 0, stopWithin: 2, summary: `hunting ${who.name}` });
    return true;
  }

  /** The player I follow (or come to), where they stand now; null while they are dead or gone. */
  leader(view) {
    const who = this.order.player;
    const vp = (view.players ?? []).find((p) => p.id === who.id);
    const peer = this.session.peers?.get(who.id);
    return { vp, peer: vp?.alive && peer && Number.isFinite(peer.x) ? peer : null };
  }

  async play_follow(view, skills, ctx) {
    const { me, foes, nearFoe } = ctx;
    const { vp, peer } = this.leader(view);
    const you = this.order.player.id === this.order.by, who = you ? 'you' : this.order.player.name;
    if (!vp) { this.finish(`I lost track of ${who}. Back to my own plan.`); return false; }
    if (!peer) {
      this.once(`down-${vp.respawnIn ?? 'x'}`, `${you ? 'You are' : `${who} is`} down. I'll guard our bed until ${you ? 'you are' : 'they are'} back.`);
      return this.play_defend(view, skills, ctx);
    }
    if (this.order.said.has(`down-${vp.respawnIn ?? 'x'}`)) this.order.said.clear();
    // Fight anyone on me, or on them while I am close.
    const foe = nearFoe(6) ?? foes.find((f) => flat(f, peer) <= 5 && flat(f, me.at) <= 12);
    if (foe) { await skills.fight(foe, { summary: `fighting beside ${who}` }); return true; }
    // An enemy bed in reach: break it (they led me to it).
    const bed = objectivesOf(view, 'bed', { state: 'standing' }).find((b) => b.team !== me.team && flat(atOf(b.at), me.at) <= 4.2);
    if (bed) {
      const r = await skills.breakBed(bed.at, { summary: `breaking the ${titleCase(bed.team)} bed!` });
      if (r?.ok) this.reply(`I broke the ${titleCase(bed.team)} bed!`);
      return true;
    }
    const c = me.carrying, d = flat(peer, me.at);
    if (d > 3.5) {
      if (c.blocks < 2 && (skills.voidCellsToward?.(peer.x, peer.z) ?? 0) > 0 && this.atHome(view, skills) && await this.restock(view, skills, 16)) return true;
      await skills.goTo([peer.x, peer.y, peer.z], { bridge: c.blocks > 0 || skills.creative?.(), stopWithin: 2.5, summary: `following ${who}` });
      return true;
    }
    if (this.atHome(view, skills)) this.gearUp(view, skills);
    skills.faceToward?.(peer.x, (peer.y ?? me.at.y) + 1.5, peer.z);
    skills.say?.(`following ${who}`);
    return true;
  }

  async play_come(view, skills, ctx) {
    const { me, nearFoe } = ctx;
    const { vp, peer } = this.leader(view);
    const who = this.order.player.id === this.order.by ? 'you' : this.order.player.name;
    if (!vp || !peer) { this.finish(`I can't find ${who} right now. Back to my own plan.`); return false; }
    const foe = nearFoe(5);
    if (foe) { await skills.fight(foe); return true; }
    if (flat(peer, me.at) <= 3) {
      this.order = { kind: 'hold', at: { ...me.at }, since: this.now(), said: new Set() };
      this.reply("I'm here! Holding this spot.");
      return true;
    }
    const c = me.carrying;
    if (c.blocks < 2 && (skills.voidCellsToward?.(peer.x, peer.z) ?? 0) > 0 && await this.restock(view, skills, 16)) return true;
    await skills.goTo([peer.x, peer.y, peer.z], { bridge: c.blocks > 0 || skills.creative?.(), stopWithin: 2.5, summary: `coming to ${who}` });
    return true;
  }

  async play_hold(view, skills, { nearFoe }) {
    const foe = nearFoe(8);
    if (foe) { await skills.fight(foe); return true; }
    const at = this.order.at;
    await skills.guard([at.x, at.y, at.z], { radius: 2 });
    return true;
  }

  async play_farm(view, skills, { me, nearFoe }) {
    const foe = nearFoe(8);
    if (foe) { await skills.fight(foe); return true; }
    const res = this.order.resource;
    if (res === 'base') {
      const forge = objectivesOf(view, 'generator', { team: me.team })[0];
      if (!forge) { this.finish('I cannot find our forge. Back to my own plan.'); return false; }
      const r = await skills.collectIfReached(forge.id, forge.at, { bridge: me.carrying.blocks > 0, stopWithin: 1.2, summary: 'farming at our forge' });
      if (r?.reached) this.once('atForge', 'At the forge, collecting iron and gold.');
      return true;
    }
    const gens = objectivesOf(view, 'generator', { team: null }).filter((g) => g.resource === res);
    if (!gens.length) { this.finish(`There are no ${res} generators on this map.`); return false; }
    const byDist = (a, b) => flat(atOf(a.at), me.at) - flat(atOf(b.at), me.at);
    const gen = gens.filter((g) => (g.stock?.[res] ?? 0) > 0).sort(byDist)[0] ?? [...gens].sort(byDist)[0];
    const at = atOf(gen.at);
    const c = me.carrying;
    const need = (skills.voidCellsToward?.(at.x, at.z) ?? 0) + 2;
    if (c.blocks < need && await this.restock(view, skills, Math.max(need, 16))) return true;
    const r = await skills.collectIfReached(gen.id, gen.at, { bridge: c.blocks > 0 || skills.creative?.(), stopWithin: 0.8, summary: `collecting ${res}s at ${gen.id}` });
    if (r?.reached) this.once(`at-${gen.id}`, `At the ${res} generator, collecting.`);
    return true;
  }

  async play_buy(view, skills, { me, nearFoe }) {
    const order = this.order, c = me.carrying;
    const foe = nearFoe(5);
    if (foe) { await skills.fight(foe); return true; }
    let key = order.item;
    if (key === '@sword') key = c.emerald >= 4 ? 'diamond_sword' : c.gold >= 7 ? 'iron_sword' : 'stone_sword';
    if (key === '@armor') key = c.emerald >= 6 ? 'diamond_armor' : c.gold >= 12 ? 'iron_armor' : 'chain_armor';
    const label = ITEM_SHOP.find((e) => e.key === key)?.name ?? UPGRADES[key]?.name ?? TRAPS[key]?.name ?? key;
    let bought = 0, why = null;
    for (let i = 0; i < order.count; i++) {
      const r = skills.buy(key, 1);
      if (r?.ok) bought++; else { why = r?.reason ?? 'the shop said no'; break; }
    }
    if (bought) { this.finish(`Bought ${order.count > 1 ? `${bought} x ` : ''}${label}.${why && bought < order.count ? ` (No more: ${why.replace(/\.$/, '')}.)` : ''}`); return true; }
    if (/too far/i.test(why ?? '')) {
      if (this.now() - order.since > 45000) { this.finish(`I couldn't reach the shop for ${label}.`); return true; }
      const keeper = UPGRADES[key] || TRAPS[key] ? 'upgrades' : 'shop';
      const npc = skills.baseKeepers?.(me.team)?.[keeper];
      if (npc) { await skills.goTo([npc.x, npc.y, npc.z], { bridge: c.blocks > 0, stopWithin: 3, summary: `going to the shop for ${label}` }); return true; }
    }
    this.finish(`I couldn't buy ${label}: ${String(why ?? 'unknown reason').replace(/\.$/, '')}.`);
    return true;
  }

  /** On my own island (its square reaches 12 from the bed at the most). */
  atHome(view, skills) {
    const foot = skills.baseBedFoot?.(view.me.team);
    return Boolean(foot && flat({ x: foot[0] + 0.5, z: foot[2] + 0.5 }, view.me.at) <= 12);
  }
}

/**
 * Give a house bot its orders desk: chat is read for orders (instead of being ignored), and while it has one, the
 * order plays each brain step instead of the bot's own playbook. Returns the desk.
 */
export function attachBotOrders(session, options = {}) {
  const desk = new BotOrders(session, options);
  session.orders = desk;
  session.handlePlayerChat = async (sender, text, peerId) => { desk.hear(sender, text, peerId); return { ok: true }; };
  const ownTick = session.runBrainTick.bind(session);
  session.runBrainTick = async () => {
    if (!desk.order || session.gameMode !== 'bedwars') return ownTick();
    if (!session.connected || session.manualActionBusy || session.brainBusy) return undefined;
    session.brainBusy = true;
    let handled = false;
    try {
      session.noteLand?.();
      if (session.skills?.pearls !== 'none' && session.pearlClutch?.()) handled = true;
      else handled = await desk.tick(buildView(session), session.skillSet);
    } catch {
      handled = true; // a transient error, as the brain treats one: try again next step
    } finally {
      session.brainBusy = false;
    }
    return handled ? undefined : ownTick();
  };
  return desk;
}

/** What a bot says when it joins a Bed Wars team, so the player knows its name and what to tell it. */
export function greeting(name, team) {
  return `${name} here${team ? `, on ${titleCase(team)}` : ''}. Order me in chat: @${name} defend the bed / attack team Green / follow me / farm resources / status / stop. @bots speaks to all of us.`;
}
