// Does the picture show what the words say? (src/cinema/cineStory.js; film/guides/STORY_CONSISTENCY.md)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { onScreen, claimChecker } from '../src/cinema/cineStory.js';

// a camera at the origin looking down -z, 50 degrees tall, 16:9
const camera = new T.PerspectiveCamera(50, 16 / 9, .1, 500); camera.updateMatrixWorld();
const box = (x, y, z, size = 1) => { const m = new T.Mesh(new T.BoxGeometry(size, size, size)); m.position.set(x, y, z); return m; };

describe('on screen', () => {
  it('sees a body in front of the lens, in the frame', () => assert.ok(onScreen(camera, box(0, 0, -5))));
  it('does not see one behind the lens, or off to the side', () => {
    assert.equal(onScreen(camera, box(0, 0, 5)), false);
    // at 5 m a 50-degree frame is 2·5·tan(25°) = 4.66 m tall and 8.3 m wide: 6 m to the side is outside it
    assert.equal(onScreen(camera, box(6, 0, -5)), false);
  });
  it('does not count a speck: too small to see at that distance', () => assert.equal(onScreen(camera, box(0, 0, -200, .2)), false));
  it('does not see what is hidden', () => { const b = box(0, 0, -5); b.visible = false; assert.equal(onScreen(camera, b), false); });
});

describe('claims', () => {
  const lines = [{ id: 'boom', start: 10, est: 2 }];
  // the "laser" is on screen from 11.0 to 11.3 s, or from 11 to 12 s
  const claims = until => ({ boom: [['the laser', t => t >= 11 && t < until]] });
  it('holds when the thing is seen long enough while the line is heard', async () => {
    const [r] = await claimChecker({ claims: claims(12), lines, render: () => {}, step: .05 });
    assert.equal(r.ok, true);
  });
  it('fails when it is seen too briefly', async () => {
    const [r] = await claimChecker({ claims: claims(11.3), lines, render: () => {}, step: .05, need: .4 });
    assert.equal(r.ok, false);
  });
  it('lets a claim reach into the pause after its line (an action between two lines)', async () => {
    const late = { boom: [['the chase', t => t > 16 && t < 17], ['the chase, looked for later', t => t > 16 && t < 17, { after: 6 }]] };
    const [plain, widened] = await claimChecker({ claims: late, lines, render: () => {}, step: .05 });
    assert.equal(plain.ok, false, 'the line ends at 12 s and the window 1.5 s after');
    assert.equal(widened.ok, true);
  });
});
