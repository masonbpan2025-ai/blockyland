// What the Player Inspector shows around the player (src/inspectorHud.js): an effect's symbol, and no health or hunger
// for a Creative player.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { hasBars, numberRows, symbolsOf } from '../src/inspectorHud.js';
import { effectList } from '../src/effectHud.js';
import { effectDemo } from '../src/effectDemos.js';
import { PLAYER_EFFECTS } from '../src/playerEffectScenarios.js';
import { playerScenarios } from '../src/playerShowcase.js';
import { playLive, plainOf } from '../src/liveStage.js';
import { drawPlate, plateHeight } from '../src/playerPlate.js';

const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const symbols = (of) => effectList(symbolsOf(of)).map((e) => e.id);

test('each effect\'s demonstration shows its own symbol and no other, whatever its player has', () => {
  for (const { id } of PLAYER_EFFECTS) {
    const playing = effectDemo(id, 2), player = { statusEffects: new Map([['raid_omen', { duration: 3, level: 1 }]]) };
    assert.deepEqual(effectList(symbolsOf({ playing, player })), [{ id, level: 2, opacity: 1 }], id);
  }
});

test('Bad Omen keeps its symbol when it has become Raid Omen', () => {
  const playing = effectDemo('bad_omen', 1), { player } = playLive(playing.steps[0].view, 3);
  assert.deepEqual([...player.statusEffects.keys()], ['raid_omen']);
  assert.deepEqual(symbols({ playing, player }), ['bad_omen']);
  // Its picture is the dark cloud with red eyes, not the raid's face.
  const picture = (id) => createHash('sha256').update(readFileSync(new URL(`../public/assets/gui/effects/${id}.png`, import.meta.url))).digest('hex');
  assert.notEqual(picture('bad_omen'), picture('raid_omen'));
});

test('switched off, the symbol goes; another effect takes its place; a case about one effect shows that one', () => {
  const player = { statusEffects: new Map([['speed', { duration: 9, level: 1 }]]) };
  assert.deepEqual(symbols({ playing: {}, chosen: new Map(), player }), []);
  assert.deepEqual(symbols({ playing: {}, chosen: new Map([['haste', 1]]), player }), ['haste']);
  assert.deepEqual(symbols({ playing: {}, player }), ['speed'], 'any other case: what its player has');
  for (const s of playerScenarios().filter((x) => x.effect)) assert.deepEqual(symbols({ playing: s, player }), [s.effect[0]], s.id);
  const script = read('src/playerInspector.js');
  assert.match(script, /const on = effects\.has\(effect\.id\);\n    own\(\);\n    effects\.clear\(\);\n    if \(!on\)/, 'a click on the effect that is on switches it off');
});

test('a Creative player has no health, hunger or experience on show, dying or not', () => {
  for (const live of [{ mode: 'creative' }, { mode: 'creative', die: 0.5, loop: 4 }]) {
    const stage = playLive({ live }, 1);
    assert.equal(hasBars(stage.player), false);
    assert.deepEqual(numberRows(['health', 'hunger'], [stage]), []);
    assert.deepEqual(numberRows(['height', 'health'], [stage]).map(([name]) => name), ['Height']);
  }
  assert.ok(hasBars(playLive({ live: {} }, 0.1).player));
  const view = playerScenarios().find((s) => s.id === 'mode-hurt').view, both = [playLive(view, 5), playLive(plainOf(view), 5)];
  assert.deepEqual(numberRows(['health'], both), [['Health', '5 of 20', '—']]);
  // Its plate has the words alone.
  const words = [], c = new Proxy({}, { get: (_, k) => (k === 'fillText' ? (text) => words.push(text) : k === 'drawImage' ? () => assert.fail('an icon') : () => {}), set: () => true });
  drawPlate(c, { role: 'Control player', label: 'Creative', look: null, sheet: { width: 256 } });
  assert.deepEqual(words, ['Control player', 'Creative']);
  assert.ok(plateHeight(null) > 0);
  assert.match(read('player-inspector.html'), /id="bar-sliders"/);
});

test('the death showcase has no table of health at its side', () => {
  assert.match(read('src/playerInspector.js'), /\n  dead: \{ live: \{ die: 1\.5, loop: 6 \} \},\n/);
  assert.ok(!playerScenarios().find((s) => s.id === 'mode-death').view.measure.includes('health'));
});
