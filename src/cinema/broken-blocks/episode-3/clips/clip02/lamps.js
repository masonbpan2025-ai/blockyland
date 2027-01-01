// Yan's gate lamps (2026-12-24, the user's rule of 2026-12-23: a place too dark gets lamps that fit the story, never a shader change; CINEMA_RENDERING.md).
// Under the films' look the gate shots of clip 2 were black: the set had no lamp by the gate, only a light with nothing burning there (sets.js `lightSources`).
// A gate's garrison keeps lamps, and the raiders in the dark hang one on their ram. All stand clear of everybody's way (Yan's coordinates: x east, z south, the
// ground y 4, the wall z -62..-60, the passage x 95..98 and 3 high, the wall-walk y 12):
//   - a lantern on each side of the gate, on the wall's outer face under a spruce ledge, 4 m up (x 93 and 99; the ram's roof is x 94.9-98.1);
//   - a lantern in the crown of the passage, a block of the vault let out for it on the yard side, over every head;
//   - a wall torch on each side of the arch on the yard's side, 3.5 m up;
//   - the garrison's brazier in the yard (episode 1's), west of the gate by the keep, where nobody walks;
//   - the raiders' lantern on its chain under the rear end of the ram's roof (2.7 m up, over the pushers' heads and axes); it swings with each blow.
// Nothing here is made unless a clip asks: `makeField({ also: gateLampBlocks })`, then `hangGateLamps(F.sets, blows)` and `at(t)` each frame.
// Clip 2 takes them as they are made here. The clips after it stand on the same ground, so they hang the same lamps by the options of hangGateLamps (2026-12-24):
// clips 3, 4, 6 and 7 at DAWN (turned low, and giving nothing to the faces: `people: []`), clip 4 the outer lantern's light on the Chief in its flash back to clip 2,
// and clip 22 as clip 2 has them for its flash of the bursting gate.
import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { createBlockGeometry } from '../../../../../blockGeometry.js';
import { brazier } from '../../../../brokenSetsGemini4.js';
import * as K from '../common.js';

const OUTER = [93, 99], YARD = [93, 99], CROWN = 96, BRAZIER = [92.6, -66.5];
const WARM = 0xffb066, FIRE = 0xff9a50;
// (round 2, the first pictures: at the game's full level, 15, the snow before the gate was a white floor (220 of 255), not a night. The lamps burn low: the
// level each block lamp gives the look's light by the block (its data, not its shader), and the outer lanterns a metre higher, so the wall is lit and the snow less)
const LEVEL = { outer: 10, crown: 5.5, yard: 9, brazier: 10 };
const BLOCKS_AT = [...OUTER.map(x => [x, 8, -60]), [CROWN, 7, -62], ...YARD.map(x => [x, 7, -63])];

/** The same lamps by day (clips 3-7, the sun up): each burns, with a small pool on the wall by it; the snow keeps the dawn's own white. */
export const DAWN = { outer: 7, crown: 4, yard: 5, brazier: 3 };   // (the brazier lowest: the yard's snow is behind Aaron in clip 3)
const KINDS = ['outer', 'crown', 'yard'], kindOf = ([, y, z]) => (z === -60 ? KINDS[0] : z === -62 ? KINDS[1] : KINDS[2]);
/** The lamps that give the people, the ram and the gate's leaves a light of their own. */
const PEOPLE = ['outerW', 'outerE', 'crown', 'brazier', 'ram'];

/** The lamps that are blocks, put into Yan's world before it is meshed (the look counts them in its light by the block). */
export function gateLampBlocks(st) {
  const put = (x, y, z, id) => { const [wx, , wz] = K.placeAt('yan', [x, y, z]); st.put(wx, y, wz, id); };
  for (const x of OUTER) { put(x, 9, -60, B.SPRUCE_SLAB); put(x, 8, -60, B.LANTERN); }
  put(CROWN, 7, -62, B.LANTERN);
  for (const x of YARD) put(x, 7, -63, B.WALL_TORCH);
}

/** The game's lantern on its chain, as a prop: its hook is the origin. */
function hungLantern(stage) {
  let mat = null; stage.scene.traverse(o => { if (!mat && o.isMesh && o.geometry?.attributes.lightOrigin) mat = o.material; });
  const g = createBlockGeometry(B.LANTERN, stage.textures, { hanging: true }), n = g.attributes.position.count;
  if (!g.attributes.snowExposure) g.setAttribute('snowExposure', new T.Float32BufferAttribute(new Float32Array(n), 1));
  if (!g.attributes.lightOrigin) g.setAttribute('lightOrigin', new T.Float32BufferAttribute(new Float32Array(n * 3), 3));
  { const c = g.attributes.color; for (let i = 0; i < c.array.length; i++) c.array[i] *= .62; }   // (it hangs 2-3 m from `ram`'s lens: dimmer than the wall's, no glare)
  const m = new T.Mesh(g, mat); m.position.set(-.5, -1, -.5); m.castShadow = false; m.name = 'the lantern';
  const h = new T.Group(); h.add(m); return h;
}

/**
 * What the lamps give the people, the ram and the gate's leaves (none of them blocks), the brazier and the ram's lantern. blows: the ram's, for its swing (none: it hangs still).
 * level: the block lamps' levels by kind (LEVEL is clip 2's night, DAWN the day after it); people: which lamps give the people a light (PEOPLE; [] makes none, so a
 * day scene's faces are lit as before and its shader has no light more); strength: t -> 0..1, how much of that light at t (its number of lights never changes).
 */
export function hangGateLamps(sets, blows = [], { level = LEVEL, people = PEOPLE, strength = null } = {}) {
  const { stage, scene, at } = sets, lights = [];
  const light = (name, parent, pos, color, cd, reach, decay) => { if (!people.includes(name)) return null; const l = new T.PointLight(color, cd, reach, decay); l.name = 'lamp ' + name; l.position.set(...pos); parent.add(l); lights.push(l); return l; };
  OUTER.forEach((x, i) => light(i ? 'outerE' : 'outerW', scene, at(x + .5, 7.9, -58.7), WARM, 1.6, 12, 1.2));        // (a little out from the wall: no hot spot on it)
  light('crown', scene, at(CROWN + .5, 7.35, -61.7), WARM, 2.4, 9, 1);
  const [bx, bz] = BRAZIER, by = sets.groundY(bx, bz), fire = brazier(scene, at(bx, by, bz), .8);
  if (!people.includes('brazier')) { const own = []; fire.userData.fire.traverse(o => { if (o.isPointLight) own.push(o); }); own.forEach(l => l.removeFromParent()); }   // (the flame stands in the scene by itself, not in the bowl's group)
  // the look's light by the block: this gate's block lamps turned low, and the brazier (a prop) counted as a block's fire is
  const held = stage.filmLook?.lamps, low = [], coal = { position: new T.Vector3(...at(bx, by + 1.6, bz)), level: level.brazier, color: FIRE };
  for (const b of BLOCKS_AT) { const [x, y, z] = b; const p = new T.Vector3(...at(x + .5, y + .5, z + .5)); for (const s of held?.get('film') ?? []) if (s.position.distanceTo(p) < .4) { s.level = level[kindOf(b)]; low.push(s); } }
  if (held) { held.set('the yard\'s brazier', [coal]); low.push(coal); stage.filmLook.relight?.(); }
  const lamp = hungLantern(stage); lamp.position.set(0, 3.64, 2.45); lamp.name = 'the ram\'s lantern'; sets.ram.frame.add(lamp);
  light('ram', lamp, [0, -1.05, -.25], WARM, 2.2, 9, 1.5);
  const swing = t => { let a = 0; for (const b of blows) { const u = t - b; if (u > 0 && u < 5) a += .24 * Math.exp(-1.1 * u) * Math.sin(5.2 * u); } return a; };   // (a 0.36 m chain's own beat)
  const full = lights.map(l => l.intensity);
  return { lights, full, blocks: low, fire, lamp, at: t => { fire.userData.fire.userData.update(t, .65); lamp.rotation.x = swing(t); if (strength) { const k = strength(t); lights.forEach((l, i) => { l.intensity = full[i] * k; }); } } };
}
