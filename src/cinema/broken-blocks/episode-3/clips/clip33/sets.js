import * as T from 'three';
import { landPlan2, buildJura, placeAt2 } from '../../../episode-2/sets.js';
import { ambushPocket } from '../../../episode-2/clips/clip07/sets.js';
import { makeSets as makeBase } from '../clip32/sets.js';
import { sickroomEdit, raiseSickroom } from '../clip26/sickroom.js';
import * as K from '../common.js';
import { F } from '../clip32/sets.js';

// Clip 33's place (VI.3, the last word): clip 32's world (clip 1's chambers and corridor, the same night and bar of moonlight; the oak leaf shut), with the four things the flashes stand in, all in the one world
// (PLAN 4.4: a flash is staged in the movie's own place): Galen's sickroom with his bed (clip 26's sickroom.js, imported) 15 m east of the bedchamber, the bricked doorway (the corridor itself), and episode 2's
// Jura gorge with the ambush's shelf (episode-2/sets.js buildJura and clip07/sets.js ambushPocket, imported, 3.6 km off: the arrow into the buckle). Nothing of episode 1's, 2's or the other clips' files is edited.
// The one change to the room is the moon's bar: in clip 1 it falls at x -10.4, where he walks; here it falls where he sits (the story: the buckle comes to rest in the single bar of moonlight).
export async function makeSets() {
  const base = await makeBase({ also: st => { sickroomEdit(st); buildJura(st); ambushPocket(st); }, plans: landPlan2(['jura']).places });
  const { scene, at, beam } = base;
  const room = raiseSickroom(scene);
  beam.target.position.set(...at(-7.3, F, -1.45));                         // (the spot's cone ends at his knees: its bar is the one thin bar of light on the floor)
  // the hatch: the corridor's warm light on the maid's face from the wall torch beyond her, and a faint warm spill on the stone round the hatch
  const hatch = new T.PointLight(0xffa860, 2.4, 3.2, 1.6); hatch.position.set(...at(-4.1, F + 2.0, 3.6)); scene.add(hatch);
  return { ...base, room, hatch, atJ: (x, y, z) => placeAt2('jura', [x, y, z]) };
}
export { F };
