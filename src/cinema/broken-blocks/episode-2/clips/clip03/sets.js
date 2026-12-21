import * as T from 'three';
import { createMinecraftSword } from '../../../../minecraftWeapons.js';
import { standItem } from '../../../../skillTests/armActingMoves.js';
import { raiseThrone, DAIS, THRONE } from './throne.js';
import { buildGoldport, landPlan2 } from '../../sets.js';
import * as K from '../common.js';

// Clip 3's place (I.3): the Gilded Throne Hall of Goldport as episode 2's sets.js builds it (its blocks: pillars, the dais's half-steps, the high windows), by day. The throne is episode 1's
// throne() (brokenSetsGemini4.js) on the dais, facing west. The light is the film's own noon with the high windows declared as its sources (a window's daylight at each, none the windows do not motivate).
// Hand-made things (clips/INVENTIONS.md I3-1..): the game's melon on a box at a held size, the protest scroll's black border, the burst's twin of the game's block particles.
export const F = 6;                 // the hall's floor: a figure stands at y 6
export { DAIS, THRONE };            // the dais's top (8) and the throne's width and depth: clip03/throne.js (the place goldportThrone, 2026-12-15)
export const STEP_TOP = { 9: 6.5, 10: 7, 11: 7.5 };   // the three half-steps of the dais (x), their tops
export const MELON = .3;            // a held melon's edge (the block is 1 m: INVENTIONS I3-1)

export async function makeSets({ places = ['qi'], edit = null } = {}) {   // (world options: the pocket kit raises other places here, 2026-12-15: clips/flashes/v2/frontier.js)
  const W = await K.buildWorld({ gameLand: true, merge: true, places, edit: st => { buildGoldport(st); if (edit) { edit(st); st.world.light?.relightAll?.(); } } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan2(['goldport']).places);
  stage.groundPlane.material.color.set(0xd6c58e);
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  const at = (x, y, z) => K.placeAt('qi', [x, y, z]);
  let skyOf = null; K.gameLook(stage, { sunDirection: t => skyOf?.(t) ?? null });   // (the pocket kit: a flash's sky from its pocket, sets.sky(pk.sky()))
  let lit = null;
  const light = (site, t, key = 'e2Hall', L = K.LIGHT_I) => { if (lit !== key) { lit = key; K.applyLight(stage, L, key); } };   // (B-28: a flash names its own key and light: clip03/flash.js, flashes/murder.js)
  // ---- the high windows' daylight, the two lamps before the dais and the throne: clip03/throne.js (moved there as they were, 2026-12-15, so that clips 6 and 8 raise the same place)
  const { seat, sources } = raiseThrone(scene, at);
  // ---- the game's melon on a box (block textures melon_side, melon_top)
  const loader = new T.TextureLoader();
  const tex = async name => { const t = await loader.loadAsync(`/assets/blocks/${name}.png`); t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; t.colorSpace = T.SRGBColorSpace; return t; };
  const [mSide, mTop] = await Promise.all(['melon_side', 'melon_top'].map(tex));
  const melon = tint => { const g = new T.Group(), mats = [mSide, mSide, mTop, mTop, mSide, mSide].map(t => new T.MeshStandardMaterial({ map: t, roughness: .8, color: tint })); const m = new T.Mesh(new T.BoxGeometry(MELON, MELON, MELON), mats); m.castShadow = m.receiveShadow = true; g.add(m); g.visible = false; scene.add(g); return g; };
  const ripe = [melon(0xffffff), melon(0xffffff)], rotten = melon(0xb0905a); // (the half-rotten one: the game's texture, browned)
  // ---- the protest scroll: the game's paper, a black border behind it
  const itemGeo = async (name, size) => { const g = await createMinecraftSword(null, name, { length: 1, depth: .05, metalness: 0, roughness: .9 }); const m = g.children[0]; standItem(m.geometry, size); return m; };
  const paperMesh = await itemGeo('paper', .36);
  const scroll = new T.Group(); scroll.add(new T.Mesh(paperMesh.geometry, paperMesh.material));
  { const bb = new T.Box3().setFromObject(scroll), s = bb.getSize(new T.Vector3()), c = bb.getCenter(new T.Vector3());
    const edge = new T.Mesh(new T.BoxGeometry(s.x + .05, s.y + .05, Math.max(.01, s.z * .5)), new T.MeshStandardMaterial({ color: 0x0b0b0e, roughness: .9 })); edge.position.copy(c); edge.position.z -= s.z * .3; scroll.add(edge); }
  scroll.visible = false; scene.add(scroll);
  const FLAT = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0));
  // ---- the burst: the game's block particles (entities.js spawnBlockParticles: 14 cubes of 0.1 m, a velocity of +-2, 1..4, +-2, gravity 16, 0.7 s), on the film's clock with a seeded draw
  const COLORS = [0x4e7d2c, 0xb8503c, 0x6b4a2b], cubes = Array.from({ length: 14 }, (_, i) => { const m = new T.Mesh(new T.BoxGeometry(.1, .1, .1), new T.MeshLambertMaterial({ color: COLORS[i % 3] })); m.visible = false; scene.add(m); return m; });
  let s = 9173; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const VEL = cubes.map(() => new T.Vector3((rnd() - .5) * 4, rnd() * 3 + 1, (rnd() - .5) * 4)), OFF = cubes.map(() => new T.Vector3((rnd() - .5) * .3, (rnd() - .5) * .3, (rnd() - .5) * .3));
  const burst = (at0, k) => cubes.forEach((m, i) => { const on = k >= 0 && k < .7; m.visible = on; if (on) m.position.set(at0.x + OFF[i].x + VEL[i].x * k, at0.y + OFF[i].y + VEL[i].y * k - 8 * k * k, at0.z + OFF[i].z + VEL[i].z * k); });
  return { stage, scene, at, W, light, sky: g => { skyOf = g; }, F, seat, ripe, rotten, scroll, FLAT, burst, lightSources: sources };
}
