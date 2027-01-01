import * as T from 'three';
import { blockTex } from '../../../../claudeStage.js';
import { buildPlaces, landPlan3, placeAt3, G0 } from '../../sets.js';
import { buildKestrel, landPlan2, placeAt2 } from '../../../episode-2/sets.js';
import * as K from '../common.js';
import { makeSets as makeYan } from '../clip02/sets.js';
import { raiseStonehill } from '../../pockets.js';

// Suncrown Bluff (IV.1: clips 22-25 play here), as episode 3's sets.js builds it (the three sandstone terraces trimmed with quartz, the wide steps south, the eight fire pillars round the plaza, the Covenant Altar of red wool and gold, the river south of the bluff), at its own
// offset (4000, 3200), 1.5 km from every other place, with its own horizon (gameLook): a golden late afternoon. Built INTO clip 2's world (clip02/sets.js makeSets{ also }) so that this clip's flashes can stand where they happened: Yan's gate and its eastern ridge (clip 2's and clip 3's own places)
// and Kestrel's peace altar (episode 2's buildKestrel, read and imported only). `makeSets()` returns clip 2's sets (gate, ram, burstAt, dustAt, flurryAt, at: Yan's coordinates, OX/OZ) with `sun` (this place) added: at(x, y, z) in Suncrown's own coordinates, groundY, banners on the eight pillars
// and the two standards at the altar (hand-made: clips/INVENTIONS.md I-11 reused, the realm colours), the silver tray (I-10, episode 1's, its puddle and sliver hidden) with the game's items on it, the light.
// Local coordinates: x east, z south; the steps climb NORTH from z 33 (the foot) to the plaza (z 15, y G0+10); the altar at the centre; the pillars at r 13, angles k*45+22.5 degrees.
export const PLAZA_Y = G0 + 10;
export const REALM_CLOTH = { qi: [0x1e5fbf, 0xd8b040], luvale: [0x2f8f57, 0xe8e0b0], yan: [0xc8d2dc, 0x2a3f78], westmarch: [0xc79a3c, 0xf1e8cc], sorrel: [0x8e3b3b, 0xe0c890], jin: [0x6b3fa0, 0xe0b840], emperor: [0xb02020, 0xd8b040] };
const PILLAR_REALMS = ['qi', 'luvale', 'yan', 'westmarch', 'sorrel', 'jin', 'emperor', 'qi'];
const LIGHT_GOLD = { ...K.LIGHT_I, sun: [-.5, .36, .6], sunColor: 0xffd49a, sunI: 2.3, hemiSky: 0xc8d8ec, hemiGround: 0xa89868, hemiI: 1.0, top: 0x9cc0ea, glow: 0xf0dcb8, fog: 0xe6d6b4 };

export async function makeSets({ also = null, places = [] } = {}) {      // (opt-in, clip 24: `also(st)` raises more pockets in the same edit (pockets.js raiseReedford), `places` their land plan; the default is as clips 22-23 built it)
  const ST = (x, y, z) => placeAt3('suncrown', [x, y, z]);
  const Y = await makeYan({ xMax: 156, zMin: -90, ridge: true, also: st => { buildPlaces(st, ['suncrown']); buildKestrel(st); raiseStonehill(st); also?.(st); } });
  const { stage, scene } = Y;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan3(['suncrown', 'stonehill', ...places]).places, ...landPlan2(['kestrel']).places);
  K.SCENE_LIGHT.e3Suncrown = { focus: ST(0, 14, 6), fogNear: 160, fogFar: 640, horizon: 0xe6d6b4, shadow: 60 };
  K.gameLook(stage);
  const [OXs, , OZs] = ST(0, 0, 0), [OXk, , OZk] = placeAt2('kestrel', [0, 0, 0]);
  const groundS = (x, z) => { const g = stage.groundAt?.(x + OXs, z + OZs); return typeof g === 'number' && isFinite(g) ? g : G0; };
  const groundK = (x, z) => { const g = stage.groundAt?.(x + OXk, z + OZk); return typeof g === 'number' && isFinite(g) ? g : G0 + 6; };
  let lit = false; const light = () => { if (lit) return; lit = true; K.applyLight(stage, LIGHT_GOLD, 'e3Suncrown'); }; const forgetLight = () => { lit = false; };   // (the pockets' light: pockets.js flashPockets calls forgetLight at the cut back)
  const cloth = (c, side = T.DoubleSide) => new T.MeshLambertMaterial({ color: c, side });
  const box = (g, sz, p, c) => { const m = new T.Mesh(new T.BoxGeometry(...sz), c instanceof T.Material ? c : cloth(c)); m.position.set(...p); m.castShadow = true; g.add(m); return m; };

  // ---- the banners on the eight pillars (hung from a bar on the inner face, four strips that swing from their top edges: the river wind), and the two standards at the altar
  const banners = [];
  const hang = (realm, w, h, pos, yaw, name) => { const [c1, c2] = REALM_CLOTH[realm], g = new T.Group(); g.name = name; g.position.set(...pos); g.rotation.y = yaw; scene.add(g);
    box(g, [w + .24, .07, .07], [0, 0, 0], 0x5a3a1e); const strips = [], n = 4, sh = h / n;
    for (let i = 0; i < n; i++) { const piv = new T.Group(); piv.position.set(0, -.04 - i * sh, .05); g.add(piv); box(piv, [w, sh, .03], [0, -sh / 2, 0], i === n - 1 ? c2 : c1); if (i === 1) box(piv, [w * .5, sh * .5, .035], [0, -sh / 2, 0], c2); strips.push(piv); }
    banners.push({ g, strips, k: banners.length, sh, top: [.05, -.04] }); return g; };
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8, px = Math.round(Math.cos(a) * 13) + .5, pz = Math.round(Math.sin(a) * 13) + .5,
      d = Math.abs(Math.cos(a)) > Math.abs(Math.sin(a)) ? [-Math.sign(Math.cos(a)), 0] : [0, -Math.sign(Math.sin(a))];      // (B-27, 2026-12-21: flat on the square pillar's own inner face; it was turned to the altar, 22.5 degrees off the face, and its edges stood in the stone)
    hang(PILLAR_REALMS[k], .84, 2.6, ST(px + d[0] * .56, PLAZA_Y + 5.7, pz + d[1] * .56), Math.atan2(-d[0], -d[1]) + Math.PI, 'pillarBanner' + k); }
  const standard = (realm, x, z) => { const g = new T.Group(); g.name = 'standard-' + realm; g.position.set(...ST(x, PLAZA_Y + 2, z)); scene.add(g);
    box(g, [.1, 6.6, .1], [0, 3.3, 0], 0x6b4a2a); box(g, [.14, .14, .14], [0, 6.7, 0], 0xd8b040); const [c1, c2] = REALM_CLOTH[realm];
    const side = x < 0 ? 1 : -1;      // (B-27: the crossbar and the cloth hang before the pole, on the altar's side, not through it)
    box(g, [.07, .07, 1.5], [side * .085, 6.2, 0], 0x6b4a2a); const strips = []; for (let i = 0; i < 4; i++) { const piv = new T.Group(); piv.position.set(side * .1, 6.16 - i * .62, 0); g.add(piv); box(piv, [.03, .62, 1.3], [0, -.31, 0], i === 3 ? c2 : c1); strips.push(piv); }
    banners.push({ g, strips, k: banners.length, standard: true, side, sh: .62, top: [side * .1, 6.16] }); return g; };
  standard('emperor', -5.2, -3.2); standard('qi', 5.2, -3.2);
  // (B-27) the wind only lifts a cloth AWAY from its pillar or pole, and each strip hangs from the foot of the one above, so the cloth is one piece
  const bannersAt = t => { for (const b of banners) { let [o, y] = b.top;
    b.strips.forEach((s, i) => { const lift = .03 + .035 * i + (.03 + .03 * i) * (1 + Math.sin(t * 3.1 + b.k * 1.7 - i * .9)) + .012 * i * (1 + Math.sin(t * 5.3 + b.k - i * 1.3)), sg = b.standard ? b.side : 1;
      if (b.standard) { s.position.set(o, y, 0); s.rotation.set(0, 0, sg * lift); } else { s.position.set(0, y, o); s.rotation.set(-lift, 0, 0); }
      o += sg * Math.sin(lift) * b.sh; y -= Math.cos(lift) * b.sh; }); } };

  // ---- the silver tray (episode 1's, I-10) with the game's cooked porkchop, a red bow and the written book (the decree); its puddle and its sliver of ice are clip 3's of episode 1: hidden
  const TRAY = await K.silverTray(scene, blockTex, { water: stage.filmWater }); TRAY.group.visible = false;
  TRAY.group.traverse(o => { if (o.name === 'tray-water' || o.name === 'tray-ice') o.visible = false; });
  const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/', loader = new T.TextureLoader();
  const card = async (key, w, tint = null) => { const map = await loader.loadAsync(`${base}assets/items/${key}.png`); map.colorSpace = T.SRGBColorSpace; map.magFilter = T.NearestFilter;
    const m = new T.Mesh(new T.PlaneGeometry(w, w), new T.MeshStandardMaterial({ map, color: tint ?? 0xffffff, roughness: .76, metalness: .05, side: T.DoubleSide, alphaTest: .4 })); m.castShadow = true; return m; };
  for (const [key, w, x, z, ry, tint] of [['cooked_porkchop', .24, -.22, .02, .5, null], ['bow', .3, .02, -.04, -.35, 0xd05a4a], ['written_book', .2, .24, .04, .4, null]]) { try { const c = await card(key, w, tint); c.rotation.set(-Math.PI / 2, 0, ry); c.position.set(x, TRAY_TOP, z); TRAY.group.add(c); } catch (e) { console.error('tray item', key, e); } }

  const lightSources = [...Y.lightSources];
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; lightSources.push({ at: ST(Math.round(Math.cos(a) * 13) + .5, PLAZA_Y + 7.6, Math.round(Math.sin(a) * 13) + .5), kind: 'fire', color: '#ff9a50', intensity: 3 }); }
  return { ...Y, forgetLight, ST, groundS, groundK, OXs, OZs, OXk, OZk, atK: (x, y, z) => placeAt2('kestrel', [x, y, z]), light, bannersAt, tray: TRAY, banners, lightSources, PLAZA_Y };
}
const TRAY_TOP = .03;
