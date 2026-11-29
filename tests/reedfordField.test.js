// The field of Reedford at the reference trailer's scale (src/cinema/reedfordField.js; film/guides/MAGIC_VFX.md
// section 5). The expected sizes are the reference's, measured on its frames (outputs/skill-tests/magic-vfx/round-01/
// REFERENCE.md sections 3 and 10: a floor of at least 120 m by 70-80 m, cliffs within 25 m of any low lens).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { reedfordGround, reedfordLand, reedfordRelief, riverX, northWall, REEDFORD, G0 } from '../src/cinema/reedfordField.js';

describe('the field (round-01 REFERENCE.md section 10)', () => {
  it('has a floor of 120 m by 76 m at one height, nothing on it but the deck', () => {
    for (let x = -64; x <= 54; x += 2) for (let z = -36; z <= 38; z += 2) {
      const S = REEDFORD.stand, deck = x >= S.x0 && x < S.x1 + 1 && z >= S.z0 && z < S.z1 + 1;
      assert.equal(reedfordGround(x + .5, z + .5), deck ? G0 + 2 : G0, `(${x}, ${z})`);
    }
  });
  it('has rock over 20 m high within 25 m of the floor\'s north edge, the length of the field', () => {
    for (let x = -60; x <= 50; x += 10) { const z = northWall(x); let high = 0; for (let d = 0; d <= 25; d++) high = Math.max(high, reedfordRelief(x, z - d)); assert.ok(high >= 20, `x ${x}: ${high} m`); }
  });
  it('has the river a metre down at its west end, and the shamans\' deck 2 m up', () => {
    assert.equal(reedfordLand(riverX(0), 0), 'river'); assert.equal(reedfordGround(riverX(0), 0), G0 - .1, 'wading');
    assert.equal(reedfordGround(-62.5, -25.5), G0 + 2);
  });
});
