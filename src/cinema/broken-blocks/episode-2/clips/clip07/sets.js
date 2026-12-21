import { BLOCKS as B } from '../../../../../blocks.js';
import { buildLuvale, buildJura, landPlan2, placeAt2, PLACES2 } from '../../sets.js';
import * as K from '../common.js';
import { J } from './timeline.js';

// (2026-12-14, the lead after the first-frame sweep; the user on clip 11's crops, B-24: "Why do we need the crops at all? ... maybe some crops on the side"): the wheat fields along Luvale's highway are
// grass in this world, as in clips 8, 11, 22 and 23, but for clip 11's strip by the road (clip22/sets.js:33-41, copied). The story does not need the wheat here: the ambush is in Jura's gorge.
const ROADSIDE = (x, z) => x >= 106 && x <= 132 && z >= -9 && z <= -7;
function fieldsToGrass(st) {
  const [LX, LZ] = PLACES2.luvale.offset, p = (x, y, z, id) => st.put(x + LX, y, z + LZ, id);
  for (const [x0, x1] of [[4, 62], [72, 134], [146, 180]]) for (const [z0, z1] of [[7, 30], [-30, -7]]) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    if (ROADSIDE(x, z)) continue; p(x, 4, z, B.AIR); p(x, 3, z, B.GRASS);
  }
}

// Clip 7's places (I.6-I.7): Luvale's highway at its verge (episode 2's sets.js luvale: the gravel road, the wheat beside it) and Jura's red-clay gorge (sets.js jura) with the ambush's pocket cut into it
// (ambushPocket, below), each at its own offset in the one world, each with its own game's land to its own horizon (cineGameLand: gameLook), as clip 6 builds them. Morning, episode 1's LIGHT_I with its
// shadow box moved to each shot (the pair's gallop up the gorge has its own box, west of the pocket).
export const F = 4;
for (const [k, place, focus] of [['e2Highway', 'luvale', [34, 4, 4]], ['e2Gorge', 'jura', [46, 4, 6]], ['e2GorgeW', 'jura', [-10, 4, -2]]]) K.SCENE_LIGHT[k] = { focus: placeAt2(place, focus), fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: k === 'e2GorgeW' ? 36 : 30 };
export const LUVALE_SHOTS = ['walk', 'ask', 'listen', 'hand', 'give'];
// The gorge's morning sun (round 02): the film's morning (K.LIGHT_I: 58 degrees up) from north of the gorge. The archer's shot's lenses all stand north of Galen (timeline.js J), and with LIGHT_I's sun in the
// south every one of them filmed his shaded side against the south wall's own shade. From here it lights his face, the shelf and the wall behind him, the riders' fronts and the buckle; the north wall's
// shadow ends 2 m north of the road's middle, clear of both lanes. Clip 8's shots in the gorge use the same sun.
export const GORGE_LIGHT = { ...K.LIGHT_I, sun: [-.2, .9, -.45] };

// ---- the ambush's pocket (INVENTIONS I7-6; round 02, 2026-12-12). Two places where the gorge's walls stand back, cut from the walls sets.js built, each wall keeping its own lean (1 m in 4) from the new foot
// and its own bands (nothing is added but the shelf's fill, which is the wall's own rock at that height):
//   the shelf   on the SOUTH wall, 2 m over the road and 6 m deep, x 48..62: Galen shoots from its lip (his chest is to the north: timeline.js J). 6 m deep, so the sun (from the south, 58 degrees up)
//               reaches its outer 2 m over the wall's top, and the wall behind him is far enough to be soft through the lens;
//   the bay     in the NORTH wall opposite where Haldor is struck, at the road's own level and 6.5 m deep, x 34..50: the archer's shot's pull-out wide (cineArcherShot: a lens 12 m off the line of fire at the
//               target's end, 0.55 m over the ground) stands in it. The road is 12 m wide; without the bay that lens is in the wall.
// Their ends run out over 4 m. Clip 8 cuts the same pocket (it opens where this clip ends).
const juraMid = x => 6 * Math.sin(x / 30);
export const SHELF = { x0: 48, x1: 62, depth: 6, height: 2, side: 1 }, BAY = { x0: 34, x1: 56, depth: 10, height: 0, side: -1 };   // (round 02 fix: 10 m, for the pull-out's wider lens, M4; the skills fix 2026-12-14: on to x 56, where HORSE_RIDING S5's `stop` lens stands on Bors's left as his horse slides to its halt at x 49.5)
export function ambushPocket(st) {
  const [ox, , oz] = placeAt2('jura', [0, 0, 0]);
  const get = (x, y, z) => st.world.getVoxel(x + ox, y, z + oz), put = (x, y, z, id) => st.put(x + ox, y, z + oz, id);
  const ease = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
  const hash = (x, z) => { const v = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return v - Math.floor(v); };
  for (const { x0, x1, depth, height, side, taper = 4 } of [SHELF, BAY]) {
    for (let x = x0 - taper; x <= x1 + taper; x++) {
      const w = depth * ease(Math.min(x - (x0 - taper), (x1 + taper) - x) / taper);     // how far the wall stands back at this x
      const dOf = z => side * (z + .5 - juraMid(x + .5)) - 6;                             // metres into this wall (under 0: the road)
      const rock = {}; { let zd = 0; while (dOf(zd * side) < 9) zd++; for (let y = 3; y <= 3 + height; y++) rock[y] = get(x, y, zd * side); }   // the wall's own rock at each height, read deep in it
      for (let z = -47; z <= 46; z++) {
        const d = dOf(z); if (d <= 0) continue;
        let top = 40; while (top > 3 && get(x, top, z) === B.AIR) top--;                  // the column's top block as sets.js built it
        const flat = d <= w, want = flat ? 3 + height : Math.min(top, 3 + height + Math.floor((d - w) * 4));
        for (let y = want + 1; y <= top; y++) put(x, y, z, B.AIR);
        if (!flat || w < .5) continue;
        for (let y = Math.min(top, want) + 1; y < want; y++) put(x, y, z, rock[y] || B.TERRACOTTA);   // (the shelf's lip, where the wall's foot was lower than the shelf)
        put(x, want, z, height ? (hash(x, z) < .22 ? B.RED_SAND : B.TERRACOTTA) : hash(x, z) < .12 ? B.TERRACOTTA : B.RED_SAND);   // the shelf's top as the set's own ledge; the bay's floor as the road
      }
    }
  }
  // the bush (round 03, the user: "Galen's position is too obvious, he should be behind some bush"): a row of leaf blocks along the shelf's lip, the row in front of Galen's own (timeline.js J: he stands at the middle of
  // the next cell), 1 m high where the arrow leaves him (west) and in front of him, 2 m high in clumps beyond his shoulders to the east only (the arrow and the slow lens are west of him: a clump there stood in the lens). Dry-bush plants stand on it in gaps.
  { const zc = Math.floor(juraMid(J.GX) + 6 + J.GD), x0 = Math.floor(J.GX);
    for (let x = x0 - 2; x <= x0 + 5; x++) {
      if (get(x, 5, zc - 1) === B.AIR || get(x, 6, zc - 1) !== B.AIR) continue;      // (the shelf's lip as cut: no floor, no bush)
      const dx = x - x0, east = dx >= 2, tall = east && hash(x, 3) < .8;
      const leaf = k => hash(x, k) < .3 ? B.AZALEA_LEAVES : B.OAK_LEAVES;
      put(x, 6, zc - 1, leaf(5)); if (tall) put(x, 7, zc - 1, leaf(6)); else if (hash(x, 7) < .35) put(x, 7, zc - 1, B.DEAD_BUSH);
    }
  }
}

export async function makeSets() {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: ['qi'], edit: st => { buildLuvale(st); fieldsToGrass(st); buildJura(st); ambushPocket(st); } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan2(['luvale', 'jura']).places);
  stage.groundPlane.material.color.set(0xd6c58e);
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  K.gameLook(stage);
  let key = null;
  const keyOf = name => (LUVALE_SHOTS.includes(name) ? 'e2Highway' : name === 'brag' || name === 'race' ? 'e2GorgeW' : 'e2Gorge');
  const light = (site, t, shot) => { const k = keyOf(shot); if (k !== key) { key = k; K.applyLight(stage, k === 'e2Highway' ? K.LIGHT_I : GORGE_LIGHT, k); } };
  return { stage, scene, W, light, F, keyOf, atL: (x, y, z) => placeAt2('luvale', [x, y, z]), atJ: (x, y, z) => placeAt2('jura', [x, y, z]) };
}
