// Behaviour tests for cineTheater.js pure helpers: URL/global theater config parsing,
// chapter marker generation, bilingual subtitle resolution (including cold open and line.parts),
// and spherical 3D orbit/pan camera math.
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTheaterConfig, buildChapters, subtitleAt, orbitStep, formatTime } from '../src/cinema/cineTheater.js';
import { subtitleEnd } from '../src/cinema/claudeDirector.js';

test('parseTheaterConfig parses clip window, quality, subtitle mode, and global config fallback', () => {
  const fromUrl = parseTheaterConfig('?theater&from=0&to=180&quality=fast&subs=en', null, 570);
  assert.equal(fromUrl.enabled, true);
  assert.equal(fromUrl.from, 0);
  assert.equal(fromUrl.to, 180);
  assert.equal(fromUrl.clipMode, true);
  assert.equal(fromUrl.quality, 'fast');
  assert.equal(fromUrl.subs, 'en');

  const fromGlobal = parseTheaterConfig('', { from: 0, to: 180, audio: './soundtrack.mp3' }, 570);
  assert.equal(fromGlobal.enabled, true);
  assert.equal(fromGlobal.clipMode, true);
  assert.equal(fromGlobal.audioUrl, './soundtrack.mp3');
  assert.equal(fromGlobal.quality, 'cinema');

  const full = parseTheaterConfig('?theater', null, 570);
  assert.equal(full.clipMode, false);
  assert.equal(full.to, 570);
});

test('buildChapters collects cold open and story labels inside the active clip window', () => {
  const story = {
    duration: 500,
    coldOpen: { length: 9, clips: [{ at: 0, from: 300, to: 309 }] },
    labels: [
      { from: 12, to: 18, text: 'I · East-Hollow' },
      { from: 80, to: 86, text: 'II · The Coup' },
      { from: 260, to: 266, text: 'V · Outside Clip' },
    ],
  };
  const chaps = buildChapters(story, [], { from: 0, to: 180 });
  assert.deepEqual(chaps.map(c => c.title), ['Cold Open', 'I · East-Hollow', 'II · The Coup']);
  assert.equal(formatTime(180), '3:00');
});

test('subtitleAt resolves normal lines, multipart lines, and cold open clips cleanly', () => {
  const story = {
    duration: 200,
    coldOpen: { length: 5, clips: [{ at: 0, from: 50, to: 55, subs: true }] },
    lines: [
      { start: 10, duration: 6, face: null, en: 'Full line', zh: '完整台词', parts: [{ at: 0, en: 'Part 1', zh: '第一段' }, { at: 3, en: 'Part 2', zh: '第二段' }] },
      { start: 51, duration: 3, face: 'haldor', en: 'Charge!', zh: '冲锋！' },
    ],
  };
  const coldSub = subtitleAt(story, 2.0); // maps to tt = 52
  assert.equal(coldSub.en, 'Charge!');
  assert.equal(coldSub.narrator, false);
  assert.equal(coldSub.isColdOpen, true);

  const p1 = subtitleAt(story, 11.0);
  assert.equal(p1.en, 'Part 1');
  assert.equal(p1.narrator, true);

  const p2 = subtitleAt(story, 14.0);
  assert.equal(p2.en, 'Part 2');

  assert.equal(subtitleAt(story, 198), null); // inside end card
});

test('subtitleAt with story.subsEndAtCut ends a finished line\'s tail at the next cut, never a line still spoken', () => {
  const story = { duration: 100, noEndCard: true, lines: [
    { start: 10, duration: 2, en: 'A', face: 'x' },
    { start: 20, duration: 3, en: 'B', face: 'x' },
  ] };
  const shots = [{ at: 0 }, { at: 12.2 }, { at: 21 }, { at: 40 }];
  assert.equal(subtitleAt(story, 12.3, shots).en, 'A'); // off (the default): the .45 s tail runs over the cut
  story.subsEndAtCut = true;
  assert.equal(subtitleAt(story, 12.1, shots).en, 'A'); // the tail before the cut
  assert.equal(subtitleAt(story, 12.3, shots), null);   // ended at the cut, the voice over by 12.0
  assert.equal(subtitleAt(story, 22.0, shots).en, 'B'); // spoken across the cut at 21: kept
  assert.equal(subtitleAt(story, 23.3, shots).en, 'B'); // its tail, no cut in it
  assert.equal(subtitleAt(story, 12.3).en, 'A');        // no shots given: unchanged
});

test('the rendered video (claudeDirector.js subtitleEnd) shows the Theater\'s subtitle at every moment, with and without subsEndAtCut', () => {
  const shots = [{ at: 0 }, { at: 12.2 }, { at: 21 }, { at: 23.1 }, { at: 40 }];
  for (const key of [false, true]) {
    const story = { duration: 100, noEndCard: true, subsEndAtCut: key, lines: [
      { start: 10, duration: 2, en: 'A', face: 'x' }, { start: 12.3, duration: 1, en: 'B' }, { start: 20, duration: 3, en: 'C', face: 'x' },
    ] };
    for (let t = 9; t < 25; t += .01) {
      const film = story.lines.find((l, i) => t >= l.start && t < subtitleEnd(story, l, i, shots));
      assert.equal(film?.en ?? null, subtitleAt(story, t, shots)?.en ?? null, `t ${t.toFixed(2)}, subsEndAtCut ${key}`);
    }
  }
});

test('orbitStep orbits around look target, zooms with wheel, and pans with WASD', () => {
  const cam0 = { pos: [0, 2, 10], look: [0, 2, 0], fov: 45 };
  const turned = orbitStep(cam0, { dx: 100, dy: 0 });
  assert.ok(Math.abs(turned.pos[0]) > 2, 'horizontal drag orbits around target');
  const dist0 = Math.hypot(cam0.pos[0] - cam0.look[0], cam0.pos[1] - cam0.look[1], cam0.pos[2] - cam0.look[2]);
  const distT = Math.hypot(turned.pos[0] - turned.look[0], turned.pos[1] - turned.look[1], turned.pos[2] - turned.look[2]);
  assert.ok(Math.abs(distT - dist0) < 1e-5, 'orbit preserves radius');

  const zoomed = orbitStep(cam0, { wheel: -300 });
  const distZ = Math.hypot(zoomed.pos[0] - zoomed.look[0], zoomed.pos[1] - zoomed.look[1], zoomed.pos[2] - zoomed.look[2]);
  assert.ok(distZ < dist0, 'negative wheel zooms closer');

  const panned = orbitStep(cam0, { moveUp: 2 });
  assert.equal(panned.look[1], 4);
  assert.ok(panned.pos[1] > cam0.pos[1]);
});

test('a paused frame is refined unless the page or the bundle says not to', () => {
  assert.equal(parseTheaterConfig('?theater', null, 60).refine, true, 'by default');
  assert.equal(parseTheaterConfig('?theater&refine=off', null, 60).refine, false, 'the page query');
  assert.equal(parseTheaterConfig('', { refine: false }, 60).refine, false, 'the bundle');
  assert.equal(parseTheaterConfig('?refine=on', { refine: false }, 60).refine, true, 'the query wins over the bundle');
});
