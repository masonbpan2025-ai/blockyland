import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { buildKestrel, placeAt2, placeBox2, PLACES2, kestrelHeight, G0 } from '../../sets.js';
import { raisePlaces } from '../../pockets.js';
import { makeSets as makeWar } from '../clip10/sets.js';
import * as K from '../common.js';

// Clip 20's places (IV.2-IV.3), B-36 (2026-12-15): Kestrel by day as clip 19 builds it (sets.js kestrel: the hill, the platform, the peace altar; the two altars' sheets and seals), Goldport's war room as clip 10 builds it (clip10/sets.js, imported: the
// room, the table and the game's own map, the pins, the windows' light, the azure carpet and flags, the doors), Goldport's front gate with the sand road west of it as clip 6 lays it, and the realms' seats the pocket kit raises (Jin, Qin, Chu: pockets.js
// raisePlaces), each at its own offset in the one world with its own game's land to its own horizon (gameLook). Hand-made (clips/INVENTIONS.md I20-1..): the deeds, the banners, the second sheet and the seals (copies of clip 19's).
export const F = 10, FG = 4, FW = 6;                          // a figure stands at y 10 on Kestrel's platform, y 4 on Goldport's road, y 6 on the war room's floor
export const WEST = { x0: -262, x1: -177, z0: -34, z1: 98 };
K.SCENE_LIGHT.e2Kestrel = { focus: placeAt2('kestrel', [0, 10, 0]), fogNear: 160, fogFar: 600, horizon: 0xd8ecf8, shadow: 36 };
K.SCENE_LIGHT.e2Gate = { focus: K.placeAt('qi', [-197, 4, 32]), fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 30 };
/** The hill's surface along Qi's path (x -2..2), smoothed over 4 m, as the riders' ground (a horse cannot take the stair's metre in one stride): a stand's y (the game's block top + 1). */
export const kestrelGround = (lx, lz) => { let s = 0, n = 0; for (let dz = -2; dz <= 2; dz += 1) for (const dx of [-.5, .5]) { s += kestrelHeight(Math.round(lx + dx), Math.round(lz + dz)); n++; } return 4 + s / n; };
const GROUND = { e2Kestrel: 0xa6c46a, e2FieldFlash: 0x8fae5a };

export async function makeSets() {
  const edit = st => {
    buildKestrel(st);
    { const [ax, , az] = K.placeAt('qi', [WEST.x0, 0, WEST.z0]), [bx, , bz] = K.placeAt('qi', [WEST.x1, 0, WEST.z1]); for (let cx = ax >> 4; cx <= bx >> 4; cx++) for (let cz = az >> 4; cz <= bz >> 4; cz++) st.world.getOrCreateChunk(cx, cz); }
    for (let x = WEST.x0; x <= WEST.x1; x++) for (let z = WEST.z0; z <= WEST.z1; z++) {
      const [wx, , wz] = K.placeAt('qi', [x, 0, z]);
      for (let y = 1; y <= 3; y++) st.put(wx, y, wz, y === 3 ? (z >= 30 && z <= 34 ? ((x * 7 + z * 13) % 5 < 2 ? B.COARSE_DIRT : B.GRAVEL) : (x * 7 + z * 13) % 10 < 9 ? B.SAND : B.SANDSTONE) : B.SAND);
    }
    st.world.light?.relightAll?.();
  };
  const sets = await makeWar({ places: raisePlaces(['jin', 'qin', 'chu']), edit, land: ['kestrel'], gain: .4 });
  { // Goldport's own land kept flat out to the west road (the place's box from WEST.x0), as clip 21's keepRoad does, before the director mounts (gameLook lays the land then)
    const g = sets.stage.landPlan?.places.find(p => p.name === 'goldport'), box = placeBox2('goldport', [WEST.x0, PLACES2.goldport.box[1], PLACES2.goldport.box[2], PLACES2.goldport.box[3]]);
    if (g) { g.box = box; g.keep = [box]; } else console.warn('clip20: no goldport land entry; the west road may be under the game land'); }
  const { stage, scene } = sets;
  const atK = (x, y, z) => placeAt2('kestrel', [x, y, z]), atG = (x, y, z) => K.placeAt('qi', [x, y, z]);
  sets.markers.forEach(m => { m.visible = false; });                 // (clip 21's room: Galen's strip of markers is not on the map)
  const baseLight = sets.light;
  sets.light = (site, t, key = 'e2War', L = K.LIGHT_I) => { stage.groundPlane.material.color.set(GROUND[key] ?? 0xd6c58e); return baseLight(site, t, key, L); };
  const wd = (c, r = .8) => new T.MeshStandardMaterial({ color: c, roughness: r });
  const box = (g, w, h, dd, x, y, z, m) => { const o = new T.Mesh(new T.BoxGeometry(w, h, dd), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
  // ---- the deeds (I20-1): three rolled sheets of the land's deeds tied in red, each with a red wax seal; 34 cm; the group's origin is the roll's middle
  const deeds = new T.Group(); deeds.name = 'deeds'; scene.add(deeds);
  for (const [dz, ry] of [[-.045, .1], [0, 0], [.045, -.1]]) { const g = new T.Group(); g.position.z = dz; g.rotation.y = ry; deeds.add(g);
    const roll = new T.Mesh(new T.BoxGeometry(.34, .05, .05), wd(0xe6dcc0, .95)); roll.castShadow = true; g.add(roll);
    for (const x of [-.1, .1]) { const rb = new T.Mesh(new T.BoxGeometry(.024, .058, .058), wd(0xa8281e, .6)); rb.position.x = x; g.add(rb); }
    const seal = new T.Mesh(new T.BoxGeometry(.04, .014, .04), wd(0x8a1810, .5)); seal.position.set(.0, .03, 0); g.add(seal); }
  // ---- a treaty sheet (I20-8, a copy of clip 19's treaty, I19-1: the deeds' paper and roll, one sheet unrolled with its two rolled edges and a few lines of writing): its origin the sheet's middle, `lines` its writing
  const sheet = (name, lines = true) => { const g = new T.Group(); g.name = name; scene.add(g);
    box(g, .42, .006, .3, 0, .003, 0, wd(0xe6dcc0, .95)); for (const z of [-.16, .16]) box(g, .44, .036, .036, 0, .018, z, wd(0xe6dcc0, .95));
    if (lines) for (const [z, w] of [[-.09, .3], [-.04, .26], [.01, .3], [.06, .18]]) box(g, w, .007, .012, -.01, .004, z, wd(0x2a2018, .9));
    return g; };
  // ---- a seal (I20-9, a copy of clip 18's stamp, I18-1, as clip 19 makes it): a handle, a capped top and a wide base; Qi's capped in gold, Luvale's in teal; its origin the handle's middle (the grip)
  const seal = (name, cap) => { const g = new T.Group(); g.name = name; scene.add(g); box(g, .045, .15, .045, 0, 0, 0, wd(0x6a4428)); box(g, .065, .03, .065, 0, .09, 0, wd(cap, .5)); box(g, .07, .035, .05, 0, -.075, 0, wd(0x8a5a30)); return g; };
  // ---- the banners' cloth (I20-2, B-36): a pole with a cross-bar and a cloth in the realm's colour with a pale band. THE ORIGIN IS THE GRIP: the pole runs from .4 m below the fist to 3.6 m above it, so a fist closed at the group's origin
  // is a fist closed on the pole. (Until B-36 the group sat .5 m along the hand's own axis from the fist: the film turns an 'upright' prop about the fist each frame, but the offset is in the HAND's frame, and a forearm held forward
  // put the pole half a metre in front of the fist: "flags floating instead of being held in hand".)
  const banner = (cloth, band = 0xf2f0e4) => {
    const g = new T.Group(); g.name = 'banner';
    const part = (sz, at, c) => { const m = new T.Mesh(new T.BoxGeometry(...sz), new T.MeshLambertMaterial({ color: c, side: T.DoubleSide })); m.position.set(...at); m.castShadow = true; g.add(m); return m; };
    part([.06, 4.0, .06], [0, 1.6, 0], 0x6b4a2a); part([.07, .1, .07], [0, 3.62, 0], band); part([.05, .05, .96], [0, 3.42, 0], 0x6b4a2a);
    part([.03, 1.4, .9], [0, 2.62, 0], cloth); part([.05, .3, .86], [0, 2.72, 0], band);
    return g;
  };
  return { ...sets, stage, scene, atK, atG, deeds, banner, sheet, seal, G0, kestrelHeight };
}
