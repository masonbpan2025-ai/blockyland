import { createTanksView } from './client/view.js';

export function register(api) {
  api.registerMap('arena', { filename: 'Blocky_Tanks.json' });
  api.registerGame({ name: 'Blocky Tanks', createView: modApi => createTanksView(modApi) });
}
