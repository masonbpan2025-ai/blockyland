import { doorCast, doorScene, DOOR_KEY } from '../door.js';
import { clipFlashes } from './kit.js';
export { doorCast };

// clips/flashes/door.js on the pocket kit (an example; clip 17 keeps door.js until its builder switches): the key through the clip's light, shown only in its
// window. The next step (places.js): a real Goldport house door (buildGoldport's houses are the game's village houses: sets.js gameTemplate), which clip 17's
// world already builds, instead of the hand-made house front on a plane at y 200; doorScene takes `place` and `offset`, so the port is its origin.
/** ctx: doorScene's; shots: the clip's cut list; name: the flash's shot; lightFn: the clip's light(site, t, key). -> clipFlashes' and DO (doorScene's) */
export async function doorPocket(ctx, { shots, lightFn, name = 'door' }) {
  const DO = await doorScene(ctx);
  return { ...clipFlashes({ shots, lightFn, flashes: { [name]: { flash: DO, key: DOOR_KEY } } }), DO };
}
