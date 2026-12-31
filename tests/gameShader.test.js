import test from 'node:test';
import assert from 'node:assert/strict';
import { createGameShader, SHADER_QUALITY_KEY } from '../src/gameShader.js';
import { OPUS_STORAGE_KEY } from '../src/shaders/opus/index.js';
import { SHADER_STORAGE_KEY } from '../src/lightweightShader.js';

const store = (entries = []) => { const m = new Map(entries); return { m, getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };
const game = () => ({ renderer: { shadowMap: {}, getRenderTarget: () => null, setRenderTarget() {}, clear() {}, render() {} }, scene: { add() {}, traverse() {} }, camera: {} });
const button = () => { const b = { attrs: {}, textContent: '', addEventListener(_, f) { this.press = f; }, setAttribute(k, v) { this.attrs[k] = v; } }; return b; };

test('off until a player turns it on; the button steps Off, Low, Medium, High and says which', () => {
  const storage = store(), shader = createGameShader(game(), { storage }), b = button(); shader.bindButton(b);
  assert.equal(shader.enabled, false); assert.equal(b.textContent, 'Daylight Shader: OFF');
  for (const [text, on, quality] of [['Low', true, 'low'], ['Medium', true, 'medium'], ['High', true, 'high'], ['OFF', false, 'high']]) {
    b.press(); assert.equal(b.textContent, `Daylight Shader: ${text}`); assert.equal(shader.enabled, on); assert.equal(shader.quality, quality); assert.equal(b.attrs['aria-pressed'], String(on));
  }
});

test('the choice is remembered', () => {
  const storage = store(); createGameShader(game(), { storage }).choose('low');
  const again = createGameShader(game(), { storage }); assert.equal(again.enabled, true); assert.equal(again.quality, 'low');
});

test('a player who had the Lightweight Shader on gets this one; one who turned this one off keeps it off', () => {
  assert.equal(createGameShader(game(), { storage: store([[SHADER_STORAGE_KEY, 'on']]) }).enabled, true);
  assert.equal(createGameShader(game(), { storage: store([[SHADER_STORAGE_KEY, 'on'], [OPUS_STORAGE_KEY, 'off']]) }).enabled, false);
  assert.equal(createGameShader(game(), { storage: store([[SHADER_QUALITY_KEY, 'nonsense']]) }).quality, 'medium');
});

test('a rendering error turns it off and the button says so; storage that throws does not break it', () => {
  const g = game(), shader = createGameShader(g, { storage: { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } } }), b = button(), warn = console.warn;
  shader.bindButton(b); b.press(); assert.equal(shader.enabled, true);
  console.warn = () => {}; try { shader.render(0.016); } finally { console.warn = warn; } // this small renderer cannot draw a frame
  assert.equal(shader.enabled, false); assert.equal(b.textContent, 'Daylight Shader: OFF');
});
