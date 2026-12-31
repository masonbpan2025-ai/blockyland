// The plates over the two players of a comparison: control and experimental, each with its own health and hunger.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PLATE_WIDTH, drawPlate, plateHeight, playerRoles } from '../src/playerPlate.js';
import { FOOD, HEARTS, StatusBars } from '../src/statusBars.js';
import { playerScenarios } from '../src/playerShowcase.js';
import { effectDemo } from '../src/effectDemos.js';
import { plainOf, playLive } from '../src/liveStage.js';

function drawn(player, role = 'Control player') {
  const words = [], icons = [], look = new StatusBars(() => 0).look(player);
  const c = { clearRect() {}, fillRect() {}, fillText: (t) => words.push(t), drawImage: (_, u, v, w, h, x, y) => icons.push({ u, v, x, y }) };
  drawPlate(c, { role, label: 'Without Speed', look, sheet: { width: 256 } });
  const count = ([u, v]) => icons.filter((i) => i.u === u && i.v === v).length;
  return { words, icons, count, height: plateHeight(look) };
}

test('a plate says which player it is and shows its hearts and food, inside its edges', () => {
  const { words, icons, count, height } = drawn({ health: 13, hunger: 9 });
  assert.deepEqual(words, ['Control player', 'Without Speed']);
  assert.deepEqual([count(HEARTS.normal.full), count(HEARTS.normal.half), count(FOOD.normal.full), count(FOOD.normal.half), count(FOOD.normal.empty)], [6, 1, 4, 1, 10]);
  for (const { x, y } of icons) assert.ok(x >= 0 && x + 72 <= PLATE_WIDTH && y >= 100 && y + 72 <= height);
  assert.ok(drawn({ health: 20, hunger: 20, absorption: 4 }).height > height, 'golden hearts have a row of their own');
});

test('in every comparison one is the control and one the experimental player; Survival is the control beside Creative', () => {
  const views = playerScenarios().flatMap((s) => (s.steps ?? [s]).map((step) => step.view)).concat(effectDemo('speed').steps.map((s) => s.view)).filter((v) => v.compare);
  assert.ok(views.length > 20);
  for (const { compare } of views) {
    assert.deepEqual([...playerRoles(compare)].sort(), ['Control player', 'Experimental player']);
    if (/^Without/.test(compare.label)) assert.equal(playerRoles(compare)[1], 'Control player', compare.label);
    if (compare.withLabel === 'Survival') assert.equal(playerRoles(compare)[0], 'Control player');
  }
});

test('each plate follows its own player', () => {
  const [{ view }] = effectDemo('poison').steps, hearts = (v) => drawn(playLive(v, 8).player).count(HEARTS.normal.full) + drawn(playLive(v, 8).player).count(HEARTS.poison.full);
  assert.ok(hearts(view) < hearts(plainOf(view)));
});
