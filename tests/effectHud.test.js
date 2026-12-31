// The effects in the corner of the view (src/effectHud.js) and the limit of three at once (src/player.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { drawEffects, effectIcon, effectLabel, effectList, iconOpacity } from '../src/effectHud.js';
import { playLive } from '../src/liveStage.js';
import { applyPlayerState } from '../src/saveSchema.js';
import { VANILLA_EFFECT_IDS } from '../src/statusEffects.js';

const held = (player) => [...player.statusEffects.keys()];
const fresh = () => playLive({ live: {} }, 0.05).player;
const page = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');

test('a fourth effect puts out the oldest, and one already running keeps its place', () => {
  const p = fresh();
  for (const id of ['speed', 'strength', 'poison']) p.applyStatusEffect(id, 60, 1);
  p.applyStatusEffect('speed', 90, 2);
  assert.deepEqual(held(p), ['speed', 'strength', 'poison']);
  p.applyStatusEffect('haste', 60, 1);
  assert.deepEqual(held(p), ['strength', 'poison', 'haste']);
});

test('Absorption put out takes its golden hearts along', () => {
  const p = fresh();
  p.applyStatusEffect('absorption', 60, 1);
  assert.equal(p.absorption, 4);
  for (const id of ['speed', 'strength', 'poison']) p.applyStatusEffect(id, 60, 1);
  assert.equal(p.absorption, 0);
});

test('a save with more than three effects loads its latest three', () => {
  const p = fresh();
  applyPlayerState(p, { statusEffects: ['speed', 'strength', 'poison', 'haste'].map((id) => [id, { duration: 60, level: 1 }]) });
  assert.deepEqual(held(p), ['strength', 'poison', 'haste']);
});

test('every effect has its icon, and both pages have the corner', () => {
  for (const id of [...VANILLA_EFFECT_IDS, 'frame']) assert.ok(existsSync(new URL(`../public${effectIcon(id)}`, import.meta.url)), id);
  for (const name of ['index.html', 'player-inspector.html']) assert.match(page(name), /id="effect-hud"/, name);
  assert.equal(effectLabel('speed', 2), 'Speed II');
});

test('the icons are drawn top to bottom, and only again when something changes', () => {
  const doc = { createElement: () => ({ style: {}, dataset: {}, children: [], append(...c) { this.children.push(...c); this.firstChild = this.children[0]; } }) };
  let drawn = 0;
  const corner = { children: [], replaceChildren(...c) { drawn++; this.children = c; } }, p = fresh();
  p.applyStatusEffect('speed', 60, 1); p.applyStatusEffect('poison', 5, 1);
  drawEffects(corner, p, doc); drawEffects(corner, p, doc);
  assert.equal(drawn, 1);
  assert.deepEqual(corner.children.map((c) => c.dataset.effect), ['speed', 'poison']);
  assert.equal(corner.children[0].firstChild.style.opacity, '1');
  assert.equal(effectList(p).length, 2);
  p.clearStatusEffect('speed'); drawEffects(corner, p, doc);
  assert.deepEqual(corner.children.map((c) => c.dataset.effect), ['poison']);
  assert.equal(iconOpacity(Infinity), 1);
});
