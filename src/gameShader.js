import { createShader, OPUS_STORAGE_KEY } from './shaders/opus/index.js';
import { SHADER_STORAGE_KEY } from './lightweightShader.js';

/**
 * The game's shader: the Daylight Shader (src/shaders/opus), the user's choice of 2026-12-22 over the Lightweight Shader and
 * Fable's. One menu button steps Off, Low, Medium, High. Off until a player turns it on, as the Lightweight Shader was;
 * a player who had that one on gets this one, at Medium.
 */
export const SHADER_QUALITY_KEY = 'blockyland-shader-quality';
export const SHADER_STEPS = Object.freeze(['off', 'low', 'medium', 'high']);

export function createGameShader(game, { storage } = {}) {
  let store = storage; if (!store) try { store = globalThis.localStorage; } catch { store = null; }
  const read = key => { try { return store?.getItem(key) ?? null; } catch { return null; } };
  const write = (key, value) => { try { store?.setItem(key, value); } catch { /* the choice lasts this session */ } };
  if (read(OPUS_STORAGE_KEY) === null && read(SHADER_STORAGE_KEY) === 'on') write(OPUS_STORAGE_KEY, 'on');
  const saved = read(SHADER_QUALITY_KEY);
  const shader = createShader(game, { storage: store ?? undefined, quality: SHADER_STEPS.indexOf(saved) > 0 ? saved : 'medium' });

  let button = null;
  const step = () => shader.enabled ? shader.quality : 'off';
  // The shader calls this whenever it goes on or off, also by itself after a rendering error.
  shader.updateButton = () => {
    if (!button) return; const at = step();
    button.textContent = `${shader.title}: ${at === 'off' ? 'OFF' : at[0].toUpperCase() + at.slice(1)}`; button.setAttribute('aria-pressed', String(shader.enabled));
  };
  shader.choose = at => {
    if (!SHADER_STEPS.includes(at)) return;
    if (at !== 'off') { shader.setQuality(at); write(SHADER_QUALITY_KEY, at); }
    shader.setEnabled(at !== 'off'); shader.updateButton();
  };
  shader.bindButton = el => { button = el ?? null; button?.addEventListener('click', () => shader.choose(SHADER_STEPS[(SHADER_STEPS.indexOf(step()) + 1) % SHADER_STEPS.length])); shader.updateButton(); };
  return shader;
}
