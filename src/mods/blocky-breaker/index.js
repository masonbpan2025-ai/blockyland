import { createBreakerView } from './client/view.js';

export function register(api) {
  api.registerMap('arena', { filename: 'Blocky_Breaker.json' });
  api.registerGame({ name: 'Blocky Breaker', createView: modApi => createBreakerView(modApi) });
}
