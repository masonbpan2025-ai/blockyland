import { createSnakeView } from './client/view.js';

export function register(api) {
  api.registerMap('arena', { filename: 'Blocky_Snake.json' });
  api.registerGame({ name: 'Blocky Snake', createView: modApi => createSnakeView(modApi) });
}
