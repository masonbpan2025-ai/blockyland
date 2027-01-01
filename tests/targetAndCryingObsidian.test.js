// Crying Obsidian and the Target look as in Java: its own pictures, on a whole cube (blocks.js, extraContent.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { BLOCKS, BLOCK_DEFS } from '../src/blocks.js';
import { createBlockGeometry } from '../src/blockGeometry.js';
import { blockIconFaces } from '../src/blockIcons.js';
import { FAITHFUL_64X_FILES } from '../src/faithful64xManifest.js';

/** The picture asked for on every side of the block as it is built. */
function built(id) {
  const asked = new Set(), textures = { getFaceUVs: (block, face) => { const t = BLOCK_DEFS[block].textures; asked.add(t[face] ?? t.all ?? t.side); return { u0: 0, v0: 0, u1: 1, v1: 1 }; } };
  const geometry = createBlockGeometry(id, textures, {});
  geometry.computeBoundingBox();
  return { asked: [...asked].sort(), size: geometry.boundingBox.max.clone().sub(geometry.boundingBox.min).toArray(), colours: new Set(geometry.attributes.color?.array ?? []) };
}

test('both Target blocks: a whole cube, target_top above and below, target_side around, in the hand and the slot too', () => {
  for (const id of [BLOCKS.TARGET, BLOCKS.TARGET_BLOCK]) {
    const { asked, size } = built(id);
    assert.deepEqual(asked, ['target_side.png', 'target_top.png']);
    assert.deepEqual(size, [1, 1, 1], 'nothing sticks out of it');
    const icon = blockIconFaces(id);
    assert.deepEqual([icon?.top, icon?.left, icon?.right], ['target_top.png', 'target_side.png', 'target_side.png']);
  }
  assert.equal(BLOCK_DEFS[BLOCKS.TARGET_BLOCK].redstone, true, 'and it is still a redstone block');
});

test('Crying Obsidian: its own picture on every side', () => {
  assert.deepEqual(built(BLOCKS.CRYING_OBSIDIAN).asked, ['crying_obsidian.png']);
  assert.equal(blockIconFaces(BLOCKS.CRYING_OBSIDIAN).top, 'crying_obsidian.png');
});

test('the pictures are there, in both texture packs', () => {
  for (const name of ['crying_obsidian.png', 'target_top.png', 'target_side.png']) {
    assert.ok(existsSync(new URL(`../public/assets/blocks/${name}`, import.meta.url)), name);
    assert.ok(FAITHFUL_64X_FILES.includes?.(name) ?? FAITHFUL_64X_FILES.has(name), `${name} in the 64x pack`);
  }
});
