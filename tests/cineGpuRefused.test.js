// A film page the browser refuses a 3D picture (src/cinema/cineGpuLoss.js orRetryGpu): it says so and loads itself again a few times, then says what to do.
import { it } from 'node:test';
import assert from 'node:assert/strict';
import { orRetryGpu } from '../src/cinema/cineGpuLoss.js';

it('retries a refused picture five times, then stops; a picture that comes clears the count', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const store = new Map(), notes = []; let loads = 0;
  const was = { document: globalThis.document, location: globalThis.location, sessionStorage: Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage') };
  globalThis.location = { pathname: '/', reload: () => { loads++; } }; globalThis.document = { createElement: () => ({ style: {} }), body: { append: n => notes.push(n.textContent) } };
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) } });
  try {
    const refuse = () => { throw new Error('Error creating WebGL context.'); };
    for (let i = 0; i < 6; i++) { assert.throws(() => orRetryGpu(refuse), /WebGL/); t.mock.timers.tick(30000); }
    assert.equal(loads, 5); assert.match(notes[0], /Trying again/); assert.match(notes[5], /Close all/);
    assert.throws(() => orRetryGpu(refuse)); assert.equal(store.size, 1);
    assert.equal(orRetryGpu(() => 'renderer'), 'renderer'); assert.equal(store.size, 0);
  } finally { globalThis.document = was.document; globalThis.location = was.location; if (was.sessionStorage) Object.defineProperty(globalThis, 'sessionStorage', was.sessionStorage); else delete globalThis.sessionStorage; }
});
