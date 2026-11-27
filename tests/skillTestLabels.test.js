// The captions of the skill-test films (story.labels). Theater Mode shows one label at a time, the first whose
// time span holds the playhead, so two labels on screen at once means one of them is never seen, or is seen over
// the wrong picture. The user met exactly that (2026-11-26): Act V's caption of the body-acting test ran on over
// the "before" shot that follows it, so a fault shown on purpose read as the act's own work.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/cinema/skillTests');
const timed = story => story.labels.filter(l => typeof l.from === 'number' && typeof l.to === 'number');

async function stories() {
  const out = [];
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith('Story.js')).sort()) {
    const mod = await import(pathToFileURL(path.join(dir, file)).href);
    const story = Object.values(mod).find(v => v && Array.isArray(v.labels));
    if (story) out.push([file, story]);
  }
  return out;
}

test('no two captions of a skill-test film are on screen at the same time', async () => {
  const all = await stories();
  assert.ok(all.length >= 5, `expected the skill-test stories, found ${all.length}`);
  for (const [file, story] of all) {
    const labels = timed(story);
    for (let i = 0; i < labels.length; i++) for (let j = i + 1; j < labels.length; j++) {
      const a = labels[i], b = labels[j];
      assert.ok(!(a.from < b.to && b.from < a.to),
        `${file}: "${a.text.slice(0, 40)}" (${a.from.toFixed(2)}-${a.to.toFixed(2)} s) is still up when "${b.text.slice(0, 40)}" (${b.from.toFixed(2)}-${b.to.toFixed(2)} s) starts`);
    }
  }
});

test('a caption that says BEFORE is marked as one, so Theater Mode can badge it', async () => {
  for (const [file, story] of await stories()) for (const l of timed(story)) {
    if (/^BEFORE\b/.test(l.text ?? '')) assert.equal(l.kind, 'before', `${file}: "${l.text.slice(0, 40)}" needs kind: 'before'`);
    if (l.kind !== undefined) assert.ok(['before', 'after'].includes(l.kind), `${file}: unknown label kind ${l.kind}`);
  }
});
