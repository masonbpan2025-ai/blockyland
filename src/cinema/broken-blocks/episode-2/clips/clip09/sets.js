import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { throne, brazier } from '../../../../brokenSetsGemini4.js';
import { blockTex } from '../../../../claudeStage.js';
import { buildGoldport, buildJura, landPlan2 } from '../../sets.js';
import { ambushPocket, GORGE_LIGHT } from '../clip07/sets.js';   // (B-28: the flash of clip 7's arrow is in Jura's gorge, built here by clip 7's own calls: clip09/arrow.js)
import * as K from '../common.js';
import { THRONE, STEP_TOP } from '../clip03/sets.js';
import { MOON, HALL_NIGHT, BRAZIERS, DAIS } from '../clip05/sets.js';

// Clip 9's place (II.1-II.2): the Gilded Throne Hall of Goldport at night, as clip 5 lit it (its braziers, the moon through the windows, the widened throne of clip 3), with a cauldron of sea brine over a campfire in
// the nave south of the carpet: the game's campfire block with the game's water cauldron on it (blockModelShapes.js draws its model: the legs, the rim, the water), its flames the game's fire block (as clip 8's camp), its
// bubbles and steam rising squares (INVENTIONS I9-1). Hand-made things (clips/INVENTIONS.md I9-1..): the brine's bubbles and steam, the chef's crate of vegetables, Galen's chain between his wrists, the dent in the buckle.
export { DAIS, STEP_TOP };
export const NAVE = 6;                       // the nave's floor (the carpet); the dais top is DAIS (8)
export const CAUL = [3, 36];                 // the campfire's block (x, z); the cauldron stands on it at y 7
export const CRATE = [4.6, 38.0];            // the chef's crate of vegetables, beside him

/** The hall's dressing as this clip sets it: clip 5's braziers (each with its warm light) and clip 3's widened throne, in any scene whose world is built on 'qi' with buildGoldport
 *  (at = K.placeAt('qi', ...)). Clip 8's crowning (B-23, 2026-12-14: the hall the morning after the dash) takes the hall from here. -> { sources, fires, lights, seat } */
export function dressHall(scene, at) {
  const sources = [], fires = [], lights = [];
  for (const [x, y, z] of BRAZIERS) {
    const b = brazier(scene, at(x, y, z), .8); fires.push(b.userData.fire);
    const l = new T.PointLight(0xffa860, 5, 16, 1.8); l.position.set(...at(x, y + 1.9, z)); scene.add(l); lights.push(l);
    sources.push({ at: at(x, y + 1.9, z), kind: 'fire', color: '#ffa860', intensity: 5 });
  }
  const seat = throne(scene); seat.scale.set(THRONE.w, 1, THRONE.k); seat.position.set(...at(15.5 + .475 * (THRONE.k - 1), DAIS, 32)); seat.rotation.y = Math.PI / 2;
  return { sources, fires, lights, seat };
}

export async function makeSets() {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: ['qi'], edit: st => { buildGoldport(st); buildJura(st); ambushPocket(st);
    const [wx, , wz] = K.placeAt('qi', [CAUL[0], 0, CAUL[1]]); st.put(wx, NAVE, wz, B.CAMPFIRE); st.put(wx, NAVE + 1, wz, B.WATER_CAULDRON); st.world.light?.relightAll?.(); } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan2(['goldport', 'jura']).places);
  stage.groundPlane.material.color.set(0xd6c58e);
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  const at = (x, y, z) => K.placeAt('qi', [x, y, z]);
  const NIGHT_SKY = new T.Vector3(.5, -.2, -.8).normalize(); let day = false;
  K.gameLook(stage, { sunDirection: () => (day ? null : NIGHT_SKY) });   // (B-28: the gorge's flash is by day, its sky the light's own sun)
  const { sources, fires, seat } = dressHall(scene, at);
  // ---- the campfire under the cauldron: a warm light, declared to the night's look as a source
  const [fx, , fz] = at(CAUL[0] + .5, NAVE, CAUL[1] + .5), fire = new T.PointLight(0xff9a40, 9, 12, 1.6); fire.position.set(fx, NAVE + 1.3, fz); scene.add(fire);
  sources.push({ at: [fx, NAVE + 1.3, fz], kind: 'fire', color: '#ff9a40', intensity: 9 });
  const night = K.siegeNight(stage, { key: 'e2HallNight', moon: MOON, light: HALL_NIGHT, sources });
  let lit = null;
  const light = (site, t, flash = false, own = null) => { day = flash || !!own; const k = own ?? (flash ? 'e2Gorge' : 'night'); if (k !== lit) { lit = k; if (own) K.applyLight(stage, GORGE_LIGHT, own); else if (flash) K.applyLight(stage, GORGE_LIGHT, 'e2Gorge'); else night.apply(); } };   // (B-48: own, a way's pocket key: clip09/ways.js)   // (B-28: clip 7's gorge light on its flash)
  // ---- the flames (the game's fire block: its cross of two faces, fire.svg, as clip 8's camp and clip 15's roofs), under the cauldron's legs
  const fireTex = await blockTex('fire.svg'), cross = (() => { const a = new T.PlaneGeometry(1, 1).translate(0, .5, 0).toNonIndexed(), b = a.clone(); a.rotateY(Math.PI / 4); b.rotateY(-Math.PI / 4);
    const g = new T.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(k, new T.Float32BufferAttribute([...a.attributes[k].array, ...b.attributes[k].array], n)); return g; })();
  const fireMat = new T.MeshBasicMaterial({ map: fireTex, alphaTest: .3, side: T.DoubleSide, color: new T.Color(1.5, 1.35, 1.2) }), fireMatB = fireMat.clone();
  fireMatB.map = fireTex.clone(); fireMatB.map.repeat.set(-1, 1); fireMatB.map.offset.set(1, 0); fireMatB.map.needsUpdate = true;
  const camp = new T.Group(); scene.add(camp);
  const flames = [[0, 0, 1], [.28, .18, .8], [-.26, -.2, .85], [.1, -.3, .7]].map(([x, z, k]) => { const m = new T.Mesh(cross, fireMat); m.position.set(fx + x, NAVE + .42, fz + z); m.scale.setScalar(.95 * k); m.userData.sz = .95 * k; camp.add(m); return m; });
  // ---- bubbles on the brine and its steam: squares that rise and fade, each a function of the film's time (INVENTIONS I9-1)
  const puffGeo = new T.BoxGeometry(1, 1, 1), frac = u => u - Math.floor(u);
  const puffs = (n, rgb) => { const ms = Array.from({ length: n }, () => { const q = new T.Mesh(puffGeo, new T.MeshBasicMaterial({ color: rgb, transparent: true, depthWrite: false, opacity: 0 })); q.frustumCulled = false; camp.add(q); return q; });
    return { set(t, rate, base, rise, spread, size, ring = false) { ms.forEach((q, i) => { const u = frac(t * .45 * rate + i / n), a = i * 2.399, rr = ring ? spread * Math.sqrt((i % 7 + 1) / 7) : spread * u; q.position.set(base.x + Math.cos(a) * rr, base.y + rise * u, base.z + Math.sin(a) * rr); q.scale.setScalar(size * (.5 + 1.4 * u)); q.rotation.set(a, a * 1.3, 0); q.material.opacity = .75 * (1 - u) * Math.min(1, u * 8); }); } }; };
  const bubbles = puffs(16, new T.Color(.9, .95, 1)), steam = puffs(14, new T.Color(.85, .88, .92));
  const brine = new T.Vector3(fx, NAVE + 1.93, fz);
  const update = t => {
    flames.forEach((m, i) => { const u = t * 8 + i * 1.7; m.scale.set(m.userData.sz * (1 + .1 * Math.sin(u * 2.9)), m.userData.sz * (1 + .14 * Math.sin(u * 2.1)), m.userData.sz); m.material = Math.floor(u) % 2 ? fireMatB : fireMat; });
    fire.intensity = 9 * (.88 + .12 * Math.sin(t * 17));
    bubbles.set(t, 3.2, brine, .16, .3, .075, true);
    steam.set(t, 1, brine.clone().setY(NAVE + 2.0), 1.7, .22, .3);
  };
  // ---- the chef's crate (INVENTIONS I9-1): a low box of the game's oak planks beside him, the vegetables in it
  const planks = await blockTex('oak_planks.png'), crate = new T.Mesh(new T.BoxGeometry(.7, .4, .5), new T.MeshStandardMaterial({ map: planks, roughness: .85 }));
  { const [cx, , cz] = at(CRATE[0], NAVE + .2, CRATE[1]); crate.position.set(cx, NAVE + .2, cz); crate.castShadow = crate.receiveShadow = true; scene.add(crate); }
  return { stage, scene, at, W, light, night, sources, fires, seat, update, crate, brine, F: DAIS };
}
