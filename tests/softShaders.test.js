// Dust, smoke, fire and magic are blended and write no depth, so they need no `discard`; with the check pictures' browser (Vulkan) it drew a
// dotted white outline round every puff (2026-12-24, episode 5 clip 12).
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
for (const f of ['cineCatapultOpusDust', 'cineBodyFightOpusFx', 'cineFireball', 'cineMagicFx']) test(`${f}: a clear pixel is transparent, never discarded`, () => {
  const s = readFileSync(new URL(`../src/cinema/${f}.js`, import.meta.url), 'utf8');
  assert.doesNotMatch(s, /\bdiscard\s*;/); assert.match(s, /\*= step\(/); assert.match(s, /depthWrite: false/); assert.doesNotMatch(s, /depthWrite: true/);
});
