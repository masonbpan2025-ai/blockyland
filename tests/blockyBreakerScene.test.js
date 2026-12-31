// Blocky Breaker's picture, built with no WebGL and no page: the scene is made of plain three.js objects.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { STAGES, FIELD } from '../src/mods/blocky-breaker/logic/stages.js';
import { KINDS, POWERS, PADDLES } from '../src/mods/blocky-breaker/logic/blocks.js';
import { createGame } from '../src/mods/blocky-breaker/server/game.js';

import { createBreakerScene, fitCamera } from '../src/mods/blocky-breaker/client/scene.js';
import { blockTextures } from '../src/mods/blocky-breaker/client/textures.js';
import { BITMAPS } from '../src/mods/blocky-breaker/client/icons.js';

/** A test with a stand-in canvas. Test files share one process here, so the page's document is put back after it. */
function drawing(name, body) {
  test(name, () => {
    const before = Object.getOwnPropertyDescriptor(globalThis, 'document');
    Object.defineProperty(globalThis, 'document', { configurable: true, value: { createElement: () => ({ getContext: () => ({ fillRect() {} }) }) } });
    try { body(); } finally { if (before) Object.defineProperty(globalThis, 'document', before); else delete globalThis.document; }
  });
}

drawing('every block has a texture and every power-up a picture', () => {
  assert.deepEqual(Object.keys(blockTextures()).sort(), Object.keys(KINDS).sort());
  assert.deepEqual(Object.keys(BITMAPS).sort(), Object.keys(POWERS).sort());
  for (const [name, rows] of Object.entries(BITMAPS)) assert.ok(rows.length === 9 && rows.every(r => r.length === 9), name);
});

test('the whole field is in view between the margins, on wide, square and phone pages', () => {
  const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 260), margin = { top: 80, bottom: 20, side: 6 };
  for (const [width, height] of [[1920, 1080], [900, 900], [390, 844], [844, 390]]) {
    const distance = fitCamera(camera, width, height, margin);
    assert.ok(distance < 199, `${width}x${height}: it never fitted`);
    let used = 0;
    for (const [x, y] of [[0, 0], [FIELD.width, 0], [0, FIELD.height], [FIELD.width, FIELD.height]]) {
      const p = new THREE.Vector3(x, y, 0).project(camera), px = (p.x + 1) / 2 * width, py = (1 - p.y) / 2 * height;
      assert.ok(px >= margin.side && px <= width - margin.side && py >= margin.top && py <= height - margin.bottom, `${width}x${height}: ${px}, ${py}`);
      used = Math.max(used, Math.abs(p.x), Math.abs(p.y));
    }
    assert.ok(used > 0.7, `${width}x${height}: the field is small, ${used}`);
  }
});

drawing('a point of the page and a place in the field lead to each other', () => {
  const picture = createBreakerScene();
  picture.resize(1280, 720);
  for (const x of [0.5, 6, 11]) {
    const page = picture.toPage(x, 1), back = picture.fieldX(page.x, page.y);
    assert.ok(Math.abs(back - x) < 0.35, `${x} came back as ${back}`);
  }
  picture.dispose();
});

drawing('every stage, paddle, power-up and event draws, with every number finite and every block shown', () => {
  const picture = createBreakerScene();
  picture.resize(1280, 720);
  STAGES.forEach((stage, index) => {
    const game = createGame({ seed: index + 1, autopilot: true, paddle: Object.keys(PADDLES)[index % 4] });
    game.input(0, { type: 'button', id: 'start', stage: index });
    picture.reset();
    for (let frame = 0; frame < 900; frame++) {
      game.update(1 / 60);
      if (frame === 60) {
        Object.assign(game.state.effects, { fire: 3, wide: 3, stun: 1 });
        Object.keys(POWERS).forEach((power, i) => game.state.capsules.push({ id: 900 + i, x: 1 + i * 2, y: 8, power }));
      }
      for (const event of game.drainEvents()) picture.onEvent(event);
      picture.update(game.state, 1 / 60, frame / 60);
    }
    for (const type of ['roar', 'won', 'lost']) picture.onEvent({ type });
    picture.onEvent({ type: 'bolt', x: 3, y: 12 });
    picture.update(game.state, 1 / 60, 15);
    let instances = 0;
    picture.scene.traverse(object => {
      if (!object.isInstancedMesh) return;
      assert.ok(object.count <= object.instanceMatrix.count, 'more instances than there is room for');
      for (let i = 0; i < object.count * 16; i++) assert.ok(Number.isFinite(object.instanceMatrix.array[i]), stage.name);
      instances += object.count;
    });
    assert.ok(instances >= game.state.bricks.length, stage.name);
    assert.ok(Number.isFinite(picture.camera.position.x + picture.camera.position.y));
  });
  assert.ok(picture.pieces > 0);
  picture.dispose();
  assert.equal(picture.scene.children.length, 0);
});
