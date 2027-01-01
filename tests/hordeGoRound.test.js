// The Dire Horde's men step aside for the full figures (westmarchBattle/crowd.js sidestep, episode 3 clips 9 and 10, B-39).
import { it } from 'node:test';
import assert from 'node:assert/strict';
import { sidestep, sidestepAt } from '../src/cinema/broken-blocks/episode-3/clips/westmarchBattle/crowd.js';
const dt = 1 / 15, N = 60, steps = f => Array.from({ length: N }, (_, i) => f(i * dt));
const run = (man, fig, o) => { const men = steps(t => [man(t)]), figs = steps(t => [fig(t)]), off = sidestep(men, figs, o); return men.map(([p], i) => ({ p: [p[0] + off[i][0][0], p[1] + off[i][0][1]], f: figs[i][0], o: off[i][0] })); };
const check = (r, near = .72) => r.forEach((s, i) => { const d = Math.hypot(s.p[0] - s.f[0], s.p[1] - s.f[1]); assert.ok(d > near, `${d.toFixed(2)} m at step ${i}`); if (i) assert.ok(Math.hypot(s.o[0] - r[i - 1].o[0], s.o[1] - r[i - 1].o[1]) <= 2.4 * dt + 1e-6, `a jump at step ${i}`); });
it('a man running straight at a standing figure bends round him, no step a jump, and comes back to his way', () => { const r = run(t => [0, 9 - 6 * t], () => [0, 0]); check(r); assert.ok(Math.hypot(...r.at(-1).o) < .5); });
it('a man running beside a figure whose way crosses his never changes sides in one step', () => check(run(t => [-.9 + .45 * t, 6 * t], t => [0, 6 * t])));
it('a man far from everyone keeps his way', () => assert.ok(run(t => [5, 6 * t], () => [0, 0]).every(s => s.o[0] === 0 && s.o[1] === 0)));
it('the baked steps are read between two steps, and only in their own shot', () => { const B = { fps: 10, cuts: [0, 2], men: { 7: [[2, [0, 0, 100, 0]]] } }; assert.deepEqual(sidestepAt(B, 7, 2.05).map(x => +x.toFixed(3)), [.5, 0]); assert.deepEqual(sidestepAt(B, 7, 1.9), [0, 0]); assert.deepEqual(sidestepAt(B, 8, 2.05), [0, 0]); });
