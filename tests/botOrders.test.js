// Bed Wars bots take orders in chat (agentArena/scriptedBot/orders.mjs): "@bot_1 defend the bed @bot_2 attack team
// Green". Each bot reads only what is addressed to it (by name, or "@bots" for its whole team), answers in chat, takes
// orders from its own team only, and while it has an order plays it instead of its playbook: what it then does is
// checked here against a fake view and fake skills (the moves it makes), and end to end against a real Bed Wars host.
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseAddressed, parseOrder, findShopItem, mentionsMe, BotOrders, attachBotOrders } from '../agentArena/scriptedBot/orders.mjs';

// --- reading the chat line ---------------------------------------------------------------------------------------------

test('one chat line can give different orders to several bots', () => {
  assert.deepEqual(parseAddressed('@bot_1 defend the bed @bot_2 attack team Green'), [
    { targets: ['bot_1'], text: 'defend the bed' },
    { targets: ['bot_2'], text: 'attack team Green' },
  ]);
  assert.deepEqual(parseAddressed('@bot_1 and @bot_2 follow me'), [{ targets: ['bot_1', 'bot_2'], text: 'follow me' }]);
  assert.deepEqual(parseAddressed('@bot_1 defend the bed, and @bot_3 farm resources'), [
    { targets: ['bot_1'], text: 'defend the bed' },
    { targets: ['bot_3'], text: 'farm resources' },
  ]);
  assert.deepEqual(parseAddressed('gg everyone'), [], 'no mention, no orders');
  assert.deepEqual(parseAddressed('@bot_2'), [{ targets: ['bot_2'], text: '' }]);
});

test('a mention names a bot in any case or spelling, or speaks to the whole team', () => {
  assert.equal(mentionsMe('bot_1', 'bot_1'), 'name');
  assert.equal(mentionsMe('Bot1', 'bot_1'), 'name');
  assert.equal(mentionsMe('bot_12', 'bot_1'), null);
  for (const g of ['bots', 'all', 'team', 'everyone']) assert.equal(mentionsMe(g, 'bot_1'), 'group');
});

test('orders in plain words', () => {
  const ctx = { teams: ['red', 'blue', 'green', 'yellow'], myTeam: 'red', commander: { id: 'host', name: 'Alex' },
    players: [{ id: 'host', name: 'Alex', team: 'red' }, { id: 'p2', name: 'Steve', team: 'green' }, { id: 'p3', name: 'Kai', team: 'red' }] };
  const kind = (t) => parseOrder(t, ctx);
  assert.deepEqual(kind('defend the bed'), { kind: 'defend' });
  assert.deepEqual(kind('protect our bed'), { kind: 'defend' });
  assert.deepEqual(kind('stay home'), { kind: 'defend' });
  assert.deepEqual(kind('attack team Green'), { kind: 'attack', team: 'green' });
  assert.deepEqual(kind('break the blue bed!'), { kind: 'attack', team: 'blue' });
  assert.deepEqual(kind('rush yellow'), { kind: 'attack', team: 'yellow' });
  assert.deepEqual(kind('attack'), { kind: 'attack', team: null }, 'no team: the nearest bed');
  assert.deepEqual(kind('follow me'), { kind: 'follow', player: { id: 'host', name: 'Alex' }, team: null });
  assert.deepEqual(kind('follow me to attack the green bed'), { kind: 'follow', player: { id: 'host', name: 'Alex' }, team: 'green' });
  assert.deepEqual(kind('follow Kai'), { kind: 'follow', player: { id: 'p3', name: 'Kai' }, team: null });
  assert.deepEqual(kind('come here'), { kind: 'come', player: { id: 'host', name: 'Alex' } });
  assert.deepEqual(kind('farm resources at the base'), { kind: 'farm', resource: 'base' });
  assert.deepEqual(kind('collect iron'), { kind: 'farm', resource: 'base' });
  assert.deepEqual(kind('get diamonds'), { kind: 'farm', resource: 'diamond' });
  assert.deepEqual(kind('farm emeralds'), { kind: 'farm', resource: 'emerald' });
  assert.deepEqual(kind('kill Steve'), { kind: 'hunt', player: { id: 'p2', name: 'Steve' } });
  assert.deepEqual(kind('buy wool'), { kind: 'buy', item: 'wool', label: 'Wool', count: 1 });
  assert.deepEqual(kind('buy 3 wool'), { kind: 'buy', item: 'wool', label: 'Wool', count: 3 });
  assert.deepEqual(kind('buy an iron sword'), { kind: 'buy', item: 'iron_sword', label: 'Iron Sword', count: 1 });
  assert.equal(kind('stop').kind, 'stop');
  assert.equal(kind('do your own thing').kind, 'stop');
  assert.equal(kind('status').kind, 'status');
  assert.equal(kind('').kind, 'status', 'a bare mention asks how it is doing');
  assert.equal(kind('help').kind, 'help');
  assert.equal(kind('sing a song').kind, 'unknown');
  // What cannot be done is refused with the reason.
  assert.match(kind('attack team Red').reason, /our own team/);
  assert.match(kind('attack team Aqua').reason, /no Aqua team/);
  assert.match(kind('kill Kai').reason, /on our team/);
  assert.match(kind('buy a spaceship').reason, /do not know that item/);
});

test('shop items by everyday names', () => {
  assert.equal(findShopItem('golden apple').key, 'gapple');
  assert.equal(findShopItem('some blocks').key, 'wool');
  assert.equal(findShopItem('ender pearl').key, 'pearl');
  assert.equal(findShopItem('sword').key, '@sword');
  assert.equal(findShopItem('pickaxe').key, 'pickaxe');
  assert.equal(findShopItem('nothing useful'), null);
});

// --- answering ------------------------------------------------------------------------------------------------------

function fakeBot(name = 'bot_1', team = 'red', { phase = 'playing' } = {}) {
  return {
    name, clientId: `id-${name}`, gameMode: 'bedwars', health: 17, sent: [],
    bedwarsState: {
      phase,
      teams: [{ id: 'red' }, { id: 'blue' }, { id: 'green' }],
      players: [
        { id: 'id-bot_1', name: 'bot_1', team: 'red' }, { id: 'id-bot_2', name: 'bot_2', team: 'red' },
        { id: 'host', name: 'Alex', team: 'red' }, { id: 'p-steve', name: 'Steve', team: 'green' },
        { id: 'id-bot_3', name: 'bot_3', team: 'green' },
      ],
    },
    inventory: { countItem: (id) => ({ iron_ingot: 12, gold_ingot: 3 })[id] ?? 0, countPlaceableBlocks: () => 16 },
    peers: new Map(),
    sendChat(t) { this.sent.push(t); return true; },
  };
}

test('each bot answers the part of the line meant for it, and takes the order', () => {
  const b1 = fakeBot('bot_1'), b2 = fakeBot('bot_2');
  const d1 = new BotOrders(b1), d2 = new BotOrders(b2);
  const line = '@bot_1 defend the bed @bot_2 attack team Green';
  d1.hear('Alex', line, 'host');
  d2.hear('Alex', line, 'host');
  assert.equal(d1.order.kind, 'defend');
  assert.deepEqual([d2.order.kind, d2.order.team], ['attack', 'green']);
  assert.deepEqual(b1.sent, ['On it! Defending the Red bed.']);
  assert.deepEqual(b2.sent, ['Roger! Attacking team Green: going for their bed.']);
  // A line for someone else is not answered.
  const b3 = fakeBot('bot_9');
  assert.equal(new BotOrders(b3).hear('Alex', line, 'host'), null);
  assert.deepEqual(b3.sent, []);
});

test('@bots orders every bot of the speaker\'s team; a bot of another team neither answers nor obeys', () => {
  const mine = fakeBot('bot_2'), theirs = fakeBot('bot_3');
  theirs.clientId = 'id-bot_3'; // on green
  const dm = new BotOrders(mine), dt = new BotOrders(theirs);
  dm.hear('Alex', '@bots follow me', 'host');
  dt.hear('Alex', '@bots follow me', 'host');
  assert.equal(dm.order.kind, 'follow');
  assert.match(mine.sent[0], /^Following you!/);
  assert.equal(dt.order, null);
  assert.deepEqual(theirs.sent, []);
  // Named directly by an enemy, it says no.
  dt.hear('Alex', '@bot_3 stop defending', 'host');
  assert.match(theirs.sent[0], /only take orders from my own team \(Green\)/);
  assert.equal(dt.order, null);
});

test('status, help, stop and unknown words get an answer; bots do not order each other', () => {
  const b = fakeBot();
  const d = new BotOrders(b);
  d.hear('Alex', '@bot_1 farm resources', 'host');
  d.hear('Alex', '@bot_1 status', 'host');
  assert.equal(b.sent[1], "I'm farming iron and gold at our forge. Carrying 12 iron, 3 gold, 0 diamonds, 0 emeralds, 16 blocks. Health 17/20.");
  d.hear('Alex', '@bot_1 help', 'host');
  assert.match(b.sent[2], /defend the bed, attack team <colour>, follow me/);
  d.hear('Alex', '@bot_1 dance', 'host');
  assert.match(b.sent[3], /didn't understand/);
  assert.equal(d.order.kind, 'farm', 'an unknown order changes nothing');
  d.hear('bot_2', '@bot_1 attack team Blue', 'id-bot_2');
  assert.equal(b.sent.length, 4, 'another bot\'s chat is not read');
  d.hear('Alex', '@bot_1 stop', 'host');
  assert.equal(b.sent[4], 'Okay, back to playing on my own.');
  assert.equal(d.order, null);
});

test('an order given in the lobby is taken for when the game starts', () => {
  const b = fakeBot('bot_1', 'red', { phase: 'lobby' });
  new BotOrders(b).hear('Alex', '@bot_1 defend the bed', 'host');
  assert.equal(b.sent[0], 'On it! Defending the Red bed. (When the game starts.)');
});

// --- playing an order -------------------------------------------------------------------------------------------------

// A small map: Red's bed at z = -20 facing the middle (+z), Green's at z = +20, a diamond generator to the east.
const RED_BED = [0, 30, -20], GREEN_BED = [0, 30, 20];
function viewOf({ at = { x: 0.5, y: 31, z: -16 }, carrying = {}, beds = {}, teams = {}, players = [] } = {}) {
  const c = { iron: 0, gold: 0, diamond: 0, emerald: 0, blocks: 0, ...carrying };
  return {
    game: 'bedwars', phase: 'playing',
    players: [{ id: 'id-bot_1', name: 'bot_1', team: 'red', alive: true }, { id: 'host', name: 'Alex', team: 'red', alive: true },
      { id: 'p-steve', name: 'Steve', team: 'green', alive: true }, ...players],
    teams: ['red', 'green'].map((id) => ({ id, alive: teams[id] ?? true, bed: (beds[id] ?? 'standing') === 'standing' })),
    objectives: [
      { id: 'bed-red', kind: 'bed', team: 'red', at: RED_BED, state: beds.red ?? 'standing' },
      { id: 'bed-green', kind: 'bed', team: 'green', at: GREEN_BED, state: beds.green ?? 'standing' },
      { id: 'f-red', kind: 'generator', team: 'red', at: [0, 30, -26], resource: 'iron', stock: {} },
      { id: 'f-green', kind: 'generator', team: 'green', at: [0, 30, 26], resource: 'iron', stock: {} },
      { id: 'd1', kind: 'generator', team: null, at: [24, 30, 0], resource: 'diamond', stock: { diamond: 2 } },
    ],
    places: [],
    me: { id: 'id-bot_1', team: 'red', canAct: true, at, carrying: c },
  };
}
/** Skills that record what the bot did. `air`: cells (x,y,z keys) that are air. */
function fakeSkills({ enemies = [], air = null, buy = () => ({ ok: true }), voidCells = 10 } = {}) {
  const did = [];
  const s = {
    did,
    enemies: () => enemies,
    heal() {}, keepInZone: () => null, say() {}, faceToward() {}, creative: () => false,
    bestWeaponDamage: () => 4,
    baseFacing: (team) => (team === 'red' ? { x: 0, z: 1 } : { x: 0, z: -1 }),
    baseSpawn: (team) => (team === 'red' ? { x: 0.5, y: 31, z: -23 } : { x: 0.5, y: 31, z: 23 }),
    baseKeepers: () => ({ shop: { x: 4, y: 31, z: -24 }, upgrades: { x: -4, y: 31, z: -24 } }),
    baseBedFoot: (team) => (team === 'red' ? [...RED_BED] : [...GREEN_BED]),
    voidCellsToward: () => voidCells,
    standable: () => true,
    isAir: (c) => (air ? air.has(c.join(',')) : false),
    async goTo(at, opts = {}) { did.push(['goTo', at, opts]); return { ok: true }; },
    async fight(target) { did.push(['fight', target.id]); return { ok: true }; },
    async breakBed(at) { did.push(['breakBed', at]); return { ok: true }; },
    place(at) { did.push(['place', at]); return { ok: true }; },
    async guard(at) { did.push(['guard', at]); return { ok: true }; },
    async collectIfReached(id, at) { did.push(['collect', id]); return { ok: true, reached: true }; },
    buy(key, n) { const r = buy(key, n); did.push(['buy', key, r.ok]); return r; },
  };
  return s;
}
const deskWith = (text, bot = fakeBot()) => { const d = new BotOrders(bot); d.hear('Alex', text, 'host'); return d; };

test('with no order, the bot plays its own playbook', async () => {
  const d = new BotOrders(fakeBot());
  assert.equal(await d.tick(viewOf(), fakeSkills()), false);
});

test('defend: an intruder at the bed is fought first', async () => {
  const d = deskWith('@bot_1 defend the bed');
  const skills = fakeSkills({ enemies: [{ id: 'p-steve', name: 'Steve', x: 1, y: 31, z: -19 }] });
  assert.equal(await d.tick(viewOf(), skills), true);
  assert.deepEqual(skills.did, [['fight', 'p-steve']]);
  assert.match(d.session.sent.at(-1), /Steve is at our bed/);
});

test('defend: with blocks, the bed is covered, the nearest gap first; then it stands guard in front of it', async () => {
  const d = deskWith('@bot_1 defend the bed');
  const skills = fakeSkills({ air: new Set(['0,31,-20', '-1,30,-20']) });
  await d.tick(viewOf({ at: { x: 0.5, y: 31, z: -18 }, carrying: { blocks: 8 } }), skills);
  assert.deepEqual(skills.did.filter(([k]) => k === 'place'), [['place', [0, 31, -20]]], 'the gap on top, closest to me');
  const covered = fakeSkills({ air: new Set() });
  await d.tick(viewOf({ at: { x: 0.5, y: 31, z: -18 }, carrying: { blocks: 8 } }), covered);
  assert.deepEqual(covered.did.at(-1), ['guard', [0.5, 30, -16.5]], 'three blocks in front of the bed, toward the middle');
});

test('attack: it bridges to the named team\'s bed with blocks, breaks it in reach, then hunts the team', async () => {
  const d = deskWith('@bot_2 attack team Green', fakeBot('bot_2'));
  d.session.clientId = 'id-bot_1'; // the view's "me"
  const far = fakeSkills();
  await d.tick(viewOf({ at: { x: 0.5, y: 31, z: -16 }, carrying: { blocks: 32 } }), far);
  const [kind, to, opts] = far.did.at(-1);
  assert.deepEqual([kind, to, opts.bridge], ['goTo', [0.5, 30, 20.5], true]);

  const close = fakeSkills();
  await d.tick(viewOf({ at: { x: 0.5, y: 31, z: 17 }, carrying: { blocks: 20 } }), close);
  assert.deepEqual(close.did, [['breakBed', GREEN_BED]]);
  assert.match(d.session.sent.at(-1), /I broke the Green bed!/);

  const hunt = fakeSkills({ enemies: [{ id: 'p-steve', name: 'Steve', x: 0.5, y: 31, z: 22 }] });
  await d.tick(viewOf({ at: { x: 0.5, y: 31, z: 17 }, carrying: { blocks: 20 }, beds: { green: 'broken' } }), hunt);
  assert.deepEqual(hunt.did, [['fight', 'p-steve']]);

  const done = fakeSkills();
  assert.equal(await d.tick(viewOf({ beds: { green: 'broken' }, teams: { green: false } }), done), false, 'their team is out: back to its own plan');
  assert.match(d.session.sent.at(-1), /Team Green is out of the game! Back to my own plan/);
  assert.equal(d.order, null);
});

test('attack: without blocks for the crossing it buys wool at the shop, or fetches iron first', async () => {
  const d = deskWith('@bot_1 attack team Green');
  const withIron = fakeSkills();
  await d.tick(viewOf({ carrying: { blocks: 0, iron: 8 } }), withIron);
  assert.deepEqual(withIron.did.filter(([k]) => k === 'buy').at(-1), ['buy', 'wool', true]);
  const broke = fakeSkills();
  await d.tick(viewOf({ carrying: { blocks: 0, iron: 0 } }), broke);
  assert.deepEqual(broke.did.at(-1), ['collect', 'f-red']);
});

test('follow me: it walks to the player, fights at their side, and breaks the enemy bed they lead it to', async () => {
  const bot = fakeBot();
  bot.peers.set('host', { id: 'host', name: 'Alex', x: 10.5, y: 31, z: 0.5 });
  const d = deskWith('@bot_1 follow me to attack the green bed', bot);
  assert.match(bot.sent[0], /Following you! Lead me to the Green bed and I'll break it/);
  const walk = fakeSkills();
  await d.tick(viewOf({ at: { x: 0.5, y: 31, z: 0.5 }, carrying: { blocks: 10 } }), walk);
  const [kind, to, opts] = walk.did.at(-1);
  assert.deepEqual([kind, to, opts.bridge], ['goTo', [10.5, 31, 0.5], true]);

  const brawl = fakeSkills({ enemies: [{ id: 'p-steve', name: 'Steve', x: 12, y: 31, z: 1 }] });
  await d.tick(viewOf({ at: { x: 7.5, y: 31, z: 0.5 } }), brawl);
  assert.deepEqual(brawl.did, [['fight', 'p-steve']], 'the foe on the player, in reach of me');

  bot.peers.set('host', { id: 'host', name: 'Alex', x: 1.5, y: 31, z: 18 });
  const atBed = fakeSkills();
  await d.tick(viewOf({ at: { x: 0.5, y: 31, z: 17.5 } }), atBed);
  assert.deepEqual(atBed.did, [['breakBed', GREEN_BED]]);
  assert.match(bot.sent.at(-1), /I broke the Green bed!/);
});

test('follow me: while the player is dead, it guards the bed and says so', async () => {
  const bot = fakeBot();
  const d = deskWith('@bot_1 follow me', bot);
  const v = viewOf();
  v.players.find((p) => p.id === 'host').alive = false;
  v.players.find((p) => p.id === 'host').respawnIn = 4;
  const skills = fakeSkills();
  assert.equal(await d.tick(v, skills), true);
  assert.match(bot.sent.at(-1), /You are down\. I'll guard our bed/);
  assert.equal(d.order.kind, 'follow', 'still following when they are back');
});

test('come here: it walks over, says it has arrived, and holds that spot', async () => {
  const bot = fakeBot();
  bot.peers.set('host', { id: 'host', name: 'Alex', x: 0.5, y: 31, z: -10 });
  const d = deskWith('@bot_1 come here', bot);
  const walk = fakeSkills({ voidCells: 0 }); // on its own island: no blocks needed
  await d.tick(viewOf({ at: { x: 0.5, y: 31, z: -18 } }), walk);
  assert.equal(walk.did.at(-1)[0], 'goTo');
  await d.tick(viewOf({ at: { x: 0.5, y: 31, z: -11 } }), fakeSkills());
  assert.equal(bot.sent.at(-1), "I'm here! Holding this spot.");
  assert.equal(d.order.kind, 'hold');
  const hold = fakeSkills();
  await d.tick(viewOf({ at: { x: 3.5, y: 31, z: -11 } }), hold);
  assert.deepEqual(hold.did, [['guard', [0.5, 31, -11]]]);
});

test('farm: iron and gold at our forge, or diamonds at the generator; an enemy close by is fought first', async () => {
  const base = deskWith('@bot_1 farm resources at the base');
  const s1 = fakeSkills();
  await base.tick(viewOf(), s1);
  assert.deepEqual(s1.did, [['collect', 'f-red']]);
  assert.match(base.session.sent.at(-1), /At the forge/);

  const dia = deskWith('@bot_1 collect diamonds');
  const s2 = fakeSkills();
  await dia.tick(viewOf({ carrying: { blocks: 30 } }), s2);
  assert.deepEqual(s2.did, [['collect', 'd1']]);

  const s3 = fakeSkills({ enemies: [{ id: 'p-steve', name: 'Steve', x: 3, y: 31, z: -14 }] });
  await base.tick(viewOf(), s3);
  assert.deepEqual(s3.did, [['fight', 'p-steve']]);
});

test('buy: it walks to the shop when too far, buys, says so, and goes back to its last order', async () => {
  const bot = fakeBot();
  const d = deskWith('@bot_1 defend the bed', bot);
  d.hear('Alex', '@bot_1 buy an iron sword', 'host');
  assert.equal(bot.sent.at(-1), 'Okay! Going to the shop for Iron Sword.');
  let near = false;
  const shop = () => (near ? { ok: true } : { ok: false, reason: 'Too far from your team\'s item shop (20.0 blocks; buy within 6)' });
  const s1 = fakeSkills({ buy: shop });
  await d.tick(viewOf(), s1);
  assert.deepEqual(s1.did.at(-1)[0], 'goTo');
  assert.deepEqual(s1.did.at(-1)[1], [4, 31, -24], 'to the item shop keeper');
  near = true;
  await d.tick(viewOf(), fakeSkills({ buy: shop }));
  assert.equal(bot.sent.at(-1), 'Bought Iron Sword.');
  assert.equal(d.order.kind, 'defend', 'back to defending');

  d.hear('Alex', '@bot_1 buy a diamond sword', 'host');
  await d.tick(viewOf(), fakeSkills({ buy: () => ({ ok: false, reason: 'Not enough emeralds.' }) }));
  assert.equal(bot.sent.at(-1), "I couldn't buy Diamond Sword: Not enough emeralds.");
});

test('a new game clears the last game\'s order', async () => {
  const d = deskWith('@bot_1 defend the bed');
  await d.tick(viewOf(), fakeSkills());
  await d.tick({ ...viewOf(), phase: 'ended' }, fakeSkills());
  assert.equal(d.order, null);
});

test('attached to a bot, chat reaches the desk and an order replaces the playbook\'s step', async () => {
  const bot = fakeBot();
  let ownSteps = 0;
  Object.assign(bot, { connected: true, runBrainTick: async () => { ownSteps++; }, skillSet: fakeSkills() });
  const desk = attachBotOrders(bot);
  await bot.runBrainTick();
  assert.equal(ownSteps, 1, 'no order: its own playbook');
  await bot.handlePlayerChat('Alex', '@bot_1 stay home', 'host');
  assert.equal(desk.order.kind, 'defend');
  assert.equal(bot.sent[0], 'On it! Defending the Red bed.');
});

// --- end to end ---------------------------------------------------------------------------------------------------------

test('in a real Bed Wars room, the host orders a house bot in chat and it answers', async (t) => {
  const { createMiniGameHost } = await import('./helpers/miniGameHost.js');
  const { startBot, stopBot } = await import('../agentArena/botHost.mjs');
  const host = await createMiniGameHost('bedwars');
  t.after(() => host.close());
  host.manager.chooseTeam('blue'); // the host plays on Blue, the bot's team
  const heard = [];
  host.session.on('chat', (m) => heard.push(m));
  const bot = await startBot({ name: 'bot_1', code: host.code, game: 'bedwars', team: 'blue', ai: 'Scripted', url: host.shareUrl });
  t.after(() => stopBot('bot_1'));
  const said = (re) => heard.find((m) => m.sender === 'bot_1' && re.test(m.text));
  for (let i = 0; i < 40 && !said(/bot_1 here/); i++) await host.tick(0.1);
  assert.ok(said(/bot_1 here, on Blue\. Order me in chat: @bot_1 defend the bed/), 'it says how to order it when it joins');

  host.session.sendChat('@bot_1 defend the bed @bot_2 attack team Green');
  for (let i = 0; i < 40 && !said(/Defending/); i++) await host.tick(0.1);
  assert.ok(said(/^On it! Defending the Blue bed\. \(When the game starts\.\)$/), heard.map((m) => `${m.sender}: ${m.text}`).join('\n'));
  assert.equal(bot.orders.order.kind, 'defend');

  host.session.sendChat('@bot_1 status');
  for (let i = 0; i < 40 && !said(/^I'm defending/); i++) await host.tick(0.1);
  assert.ok(said(/^I'm defending the Blue bed\./));
}, { timeout: 60000 });
