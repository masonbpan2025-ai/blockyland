// Each hidden or private drawing layer of the films has its own number: the water pass on the layer where compacted figures' pieces are parked drew every figure of a frame again, piece by piece (2026-12-28).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

test('no two film passes share a layer number', () => {
  const at = {};
  for (const f of readdirSync('src/cinema').filter(n => n.endsWith('.js'))) for (const m of readFileSync(`src/cinema/${f}`, 'utf8').matchAll(/\b(?:const|let|,)\s*(FRONT|[A-Z_]*LAYER)\s*=\s*(\d+)\b/g)) (at[m[2]] ??= new Set()).add(`${f} ${m[1]}`);
  assert.ok(at[30] && [...Object.values(at)].some(s => [...s].some(x => x.startsWith('filmLook.js'))), 'the layers are found');
  for (const [n, who] of Object.entries(at)) assert.equal(who.size, 1, `layer ${n}: ${[...who].join(', ')}`);
});
