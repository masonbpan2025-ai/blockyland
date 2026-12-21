import * as T from 'three';
import { createMinecraftSword } from '../../../../minecraftWeapons.js';
import { standItem } from '../../../../skillTests/armActingMoves.js';
import { makeSets as makeWar, TABLE, F } from '../clip10/sets.js';

// Clip 21's place (IV.4): the war room exactly as clip 10 builds it (clip10/sets.js: walls, table, the game's own map, the realms' pins, the windows' lights, the azure carpet and flags, the doors' leaves), imported and not rebuilt.
// Its nine loose markers (clip 10's sweep) are hidden; the north door's leaves swing open; the pins huddle at the map's middle. Hand-made (clips/INVENTIONS.md I21-1..): the wooden pointer, the three realms' markers
// (the game's ingots and emerald, Chu's with a crown), the friendship scroll (the game's paper, as clip 2's).
export { TABLE, F };
export const TOP = TABLE.top;
const LAMP = .35;
export const HUDDLE = { luvale: [-2.05, 10.98], qi: [-1.72, 11.1], jura: [-1.9, 10.82] };     // the small realms' pins, huddled (hall x, z)

export async function makeSets(o) {     // (o: clip 10's world options, passed on: B-28, clip 22's cutaways)
  const sets = await makeWar(o), { scene, at } = sets;
  sets.markers.forEach(m => { m.visible = false; });
  // the windows' and the lamp's PointLights are scaled down (and their declared sources with them): the room's white walls washed out under them (the scout's GLARE); clip 10's source is not edited
  scene.traverse(o => { if (o.isPointLight) o.intensity *= LAMP; });
  for (const s of sets.lightSources) s.intensity *= LAMP;
  // the north door (CONTINUITY: x -3..-1 in z 4): clip 10 hinges its leaves at (-3, 4.5) and (0, 4.5) and does not return them; swung out to the north (leaf A +theta, leaf B -theta)
  const [lx, ly, lz] = at(-3, F, 4.5), [rx] = at(0, F, 4.5), near = (o, x) => o.isGroup && Math.abs(o.position.x - x) < .01 && Math.abs(o.position.y - ly) < .01 && Math.abs(o.position.z - lz) < .01;
  const leafA = scene.children.find(o => near(o, lx)), leafB = scene.children.find(o => near(o, rx));
  // each leaf's gold band ends in the very plane of the leaf's own ends (the scout's FLICKER once the leaf stands open in a close-up): the band is made 6% longer and 4% deeper; clip 10's source is not edited
  for (const leaf of [leafA, leafB]) leaf?.children.forEach(o => { const g = o.isMesh && o.geometry?.parameters; if (g && o.geometry.type === 'BoxGeometry' && g.height < .2 && g.width > 1.4) o.geometry = new T.BoxGeometry(g.width * 1.06, g.height, g.depth * 1.04); });
  sets.northDoor = { leafA, leafB, set(theta) { if (leafA) leafA.rotation.y = theta; if (leafB) leafB.rotation.y = -theta; } };
  for (const [k, [x, z]] of Object.entries(HUDDLE)) sets.pins[k].position.set(...at(x, TOP + .005, z));
  const wd = (c, r = .8, m = 0) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  // ---- the wooden pointer (I21-1): 1 m, a 2.2 cm square rod of oak with a brass cap on each end; its group's +z runs from the butt to the tip, the origin at its middle
  const ptr = new T.Group(); ptr.name = 'pointer'; scene.add(ptr);
  { const rod = new T.Mesh(new T.BoxGeometry(.022, .022, .96), wd(0x9a7440, .85)); rod.castShadow = true; ptr.add(rod);
    for (const z of [-.49, .49]) { const cap = new T.Mesh(new T.BoxGeometry(.03, .03, .04), wd(0xb8902c, .4, .5)); cap.position.z = z; ptr.add(cap); } }
  // ---- the realms' markers (I21-2): the game's iron ingot (Jin), copper ingot (Qin) and emerald (Chu), 0.3 m, lying flat as clip 10's; Chu's wears a small gold crown (a band and four points) on it
  const markers = [];
  for (const [item, name] of [['iron_ingot', 'jin'], ['copper_ingot', 'qin'], ['emerald', 'chu']]) {
    const it = await createMinecraftSword(null, item, { length: .6, depth: .1, metalness: .3, roughness: .5 }), g = new T.Group(); it.rotation.x = -Math.PI / 2; g.add(it); g.name = 'marker ' + name; scene.add(g); markers.push(g); }
  { const crown = new T.Group(), gold = wd(0xe8b830, .35, .6);     // Chu's crown: a gold band with four points, on the emerald's middle
    crown.add(new T.Mesh(new T.BoxGeometry(.16, .045, .16), gold));
    for (const [x, z] of [[-.065, -.065], [.065, -.065], [-.065, .065], [.065, .065]]) { const p = new T.Mesh(new T.BoxGeometry(.035, .065, .035), gold); p.position.set(x, .055, z); crown.add(p); }
    crown.position.y = .05 + .022; crown.name = 'crown'; markers[2].add(crown); }
  // ---- the friendship scroll (the game's paper, 0.36 m, as clip 2's: I2-4)
  const paper = await createMinecraftSword(null, 'paper', { length: 1, depth: .05, metalness: 0, roughness: .9 }), pm = paper.children[0]; standItem(pm.geometry, .36);
  const scroll = new T.Group(); scroll.add(new T.Mesh(pm.geometry, pm.material)); scene.add(scroll);
  return { ...sets, ptr, markers, scroll };
}
