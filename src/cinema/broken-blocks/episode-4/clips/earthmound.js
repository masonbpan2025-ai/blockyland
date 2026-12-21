import * as T from 'three';
import { BLOCKS as B } from '../../../../blocks.js';
import { buildPlaces, landPlan4, placeAt4, G0, EARTHMOUND } from '../sets.js';
import { blockTex } from '../../../claudeStage.js';
import * as AR from '../../../cineArchery.js';
import { CAST as CAST3, buildEntry as buildEntry3 } from '../../episode-3/castIndex.js';
import * as K from './common.js';

// EARTHMOUND (V.1-V.2; built for clip 33, loaded by clips 34-36). A module of the speed process, 2026-12-20.
//   makeEarthWorld({ time })   the game's land with episode 4's `earthmound` (sets.js: the lower terrace at G0+3, the upper plaza at G0+6, the wide steps x -6..6 up from the south over z 31..33 and z 11..13,
//                              the hall x -20..20, z -32..-8 with its open south front between dark oak columns, the balcony x 29..33, z -14..-2 with its stone-brick-wall rail, the plains round it)
//                              -> { stage, scene, light, fill, SUN, EM, EW, F }.  time: 'afternoon' (L1, golden) | 'dusk' (N3).
//   Marks are in Earthmound's own coordinates (EM(x, y, z) / EW(x, z) give the world's); north is -z; y is over G0 (plaza 6, lower terrace 3).
//   groundY(x, z) is the walking height (the steps as ramps through the tread tops); rampY(z) is the steps' own line.
//   makeEnvoy(), makeTray(scene, stage), makeBow() are clip 33's props (the servant, episode 3's silver tray, the red bow as episode 3's card); guards() builds the soft ranks of copies.
export const F = G0, LOWER = G0 + 3, PLAZA = G0 + 6;
export const EM = (x, y, z) => placeAt4('earthmound', [x, y, z]);
export const EW = (x, z) => placeAt4('earthmound', x, z);
export const SUN_AFTERNOON = [-.9, .26, .3];
const SUNV = (() => { const v = new T.Vector3(...SUN_AFTERNOON).normalize(); return [v.x, v.y, v.z]; })();
const DAYE = { ...K.LIGHT_I, sun: SUNV, sunColor: 0xffbd7c, sunI: 2.9, hemiSky: 0xd4cce0, hemiGround: 0xa8895a, hemiI: .9, top: 0x7a98d4, glow: 0xffd08c, fog: 0xecd0a4, exposure: .98 };
// V.2 at dusk (clip 35): the sun gone down behind the palace, a rose-and-violet sky, the haze purple, the light low and weak; the lanterns are the light on faces
const DUSKE = { ...K.LIGHT_I, sun: [-.95, .1, .28], sunColor: 0xff9068, sunI: 1.5, hemiSky: 0x8a86c4, hemiGround: 0x6a5262, hemiI: .8, top: 0x4a5ab0, glow: 0xff9a70, fog: 0xb09ab8, exposure: 1.06 };
const lerpTab = (tab, z) => { if (z >= tab[0][0]) return tab[0][1]; for (let i = 1; i < tab.length; i++) if (z >= tab[i][0]) { const [z0, y0] = tab[i - 1], [z1, y1] = tab[i]; return y0 + (y1 - y0) * (z0 - z) / (z0 - z1); } return tab[tab.length - 1][1]; };
const LOW_STEPS = [[34.6, 0], [33.5, .75], [32.5, 1.75], [31.5, 2.75], [30.6, 3]], UP_STEPS = [[14.6, 3], [13.5, 3.75], [12.5, 4.75], [11.5, 5.75], [10.6, 6]];
/** The walking height (G0-relative absolute y: G0 + ...) at a place's own x, z. */
export function groundY(x, z) {
  const E = EARTHMOUND, cx = Math.floor(x), cz = Math.floor(z), inR = (r, a, b) => a >= r[0] && a <= r[2] && b >= r[1] && b <= r[3];   // (the rects are cells: cell k spans k..k+1)
  if (Math.abs(x) <= 6.4) { if (z > 30.6 && z < 34.6) return G0 + lerpTab(LOW_STEPS, z); if (z > 10.6 && z < 14.6) return G0 + lerpTab(UP_STEPS, z); }
  return G0 + (inR(E.upper, cx, cz) || inR(E.balcony, cx, cz) ? 6 : inR(E.lower, cx, cz) ? 3 : 0);
}

export async function makeEarthWorld({ time = 'afternoon' } = {}) {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => { buildPlaces(st, ['earthmound']); st.world.light?.relightAll?.(); } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan4(['earthmound']).places);
  stage.camera.far = 600; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e4Earth = { focus: EM(0, 6, 4), fogNear: 200, fogFar: 520, horizon: 0xf0dcb8, shadow: 56 };
  K.gameLook(stage);
  const fill = new T.PointLight(0xfff0dc, 0, 7, 2); scene.add(fill);
  const hallLight = new T.PointLight(0xffd7a0, 7, 38, 1.5); hallLight.position.set(...EM(0, G0 + 10.5, -16)); scene.add(hallLight);   // (the hall's inside is lit warm: the open front shows it)
  let done = false;
  const light = () => { if (done) return; done = true; K.applyLight(stage, time === 'dusk' ? DUSKE : DAYE, 'e4Earth'); };
  if (time === 'dusk') hallLight.intensity = 9;
  return { stage, scene, light, fill, SUN: time === 'dusk' ? DUSKE.sun : SUNV, EM, EW, F, hallLight };
}

/** The Emperor's servant (episode 3's Royal Envoy, crimson and gold court robes: East-Hollow's colours), built by episode 3's call. */
export async function makeEp3(id, name = id) { const entry = CAST3.find(e => e.id === id); const { figure } = await buildEntry3(entry); figure.name = name; return figure; }
export async function makeEnvoy(name = 'servant') {
  const entry = CAST3.find(e => e.id === 'royalEnvoy'); const { figure } = await buildEntry3(entry); figure.name = name; return figure;
}
/** Episode 1's silver tray (clip 3's), hidden until used; its puddle and ice off. -> the kit { group, update, grips, ... }. */
export async function makeTray(stage) {
  const TRAY = await K.silverTray(stage.scene, blockTex, { water: stage.filmWater }); TRAY.group.visible = false;
  TRAY.group.traverse(o => { if (o.name === 'tray-water' || o.name === 'tray-ice') o.visible = false; });
  return TRAY;
}
/** The red bow (the lead's look on clip 33, 2026-12-20): the archery kit's own bow (cineArchery.makeBow: a grip, limbs and a string tip to tip, 1.5 m), red as episode 3's bow; unstrung-at-rest string. Its frame: +Y up the upper limb, +Z the string's side, the curve is in the Y-Z plane
 *  (so a lens sees the curve looking along X). placeBow puts it in the world: grip at pos, limb axis Y, the string's side toward zHint (default up). */
export function makeRedBow() {
  const b = AR.makeBow({ length: 1.5, brace: .18, wood: '#a8241a', belly: '#e0503c', wrap: '#3a1810', tip: '#f1e6c8', string: '#f4eedc' }); b.userData.set?.(null); b.name = 'red bow'; return b;
}
const _m = new T.Matrix4(), _x = new T.Vector3(), _z = new T.Vector3(), _y = new T.Vector3();
export function bowQuat(Y, zHint = new T.Vector3(0, 1, 0), out = new T.Quaternion()) {
  _y.copy(Y).normalize(); _z.copy(zHint).addScaledVector(_y, -zHint.dot(_y)); if (_z.lengthSq() < 1e-6) _z.set(0, 0, 1); _z.normalize(); _x.crossVectors(_y, _z);
  _m.makeBasis(_x, _y, _z); return out.setFromRotationMatrix(_m);
}

// ------------------------------------------------------------------ the light of V.1 (the lead's note 2026-12-20: "late-afternoon sun: low in the west, warm on faces, no glare"; clip 35 goes on from here to dusk)
// A shot's look under cineLook 'natural': the day's sky and haze turned to late afternoon (a low gold sun, a pale warm horizon, the grade warm), the key from the side the lens stands (dir), never higher than 15 degrees.
export const LATE_SKY = { zenith: '#5f86cc', mid: '#a9bddf', horizon: '#f2cf9e', glow: '#ffc27a', anti: '#9db2da', glowWide: .22, clouds: .36, cloud: '#ffe4c4', disc: 0 };
export const LATE = { sky: LATE_SKY, haze: { color: '#e6cba4', start: 2.5, reach: 120, hills: .5 }, exposure: .96, grade: { saturation: 1.08, contrast: 1.03, lift: [0, 0, 0], gain: [1.03, 1, .93], grain: .012 } };
export const lateDir = d => [d[0], Math.min(d[1], .27), d[2]];
export const lateLook = (dir, o = {}) => ({ name: 'natural', time: 'day', sun: { dir: lateDir(dir), color: '#ffbf80', intensity: 2.7, shadow: 1, soft: .04 }, ...LATE, ...o });

// ------------------------------------------------------------------ V.2 at dusk (clip 35): the lanterns of the terrace as declared lights, and the dusk look
const glowTex = (() => { let t = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,214,150,1)'); r.addColorStop(.25, 'rgba(255,170,90,.55)'); r.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); t = new T.CanvasTexture(c); return t; }; })();
/** One lantern on a dark-oak post: an iron frame round a glowing amber core, a soft additive glow; `real`: a PointLight too (the few near the figures; the rest only glow). */
export function makeLantern({ real = false, intensity = 5.5, post = 1.15 } = {}) {
  const g = new T.Group(); g.name = 'lantern';
  const wood = new T.MeshStandardMaterial({ color: 0x3a2412, roughness: .85 }), iron = new T.MeshStandardMaterial({ color: 0x1c1a1a, roughness: .6, metalness: .5 }), core = new T.MeshStandardMaterial({ color: 0xffc070, emissive: 0xffa040, emissiveIntensity: 2.4, roughness: .5 });
  const box = (sz, p, m) => { const b = new T.Mesh(new T.BoxGeometry(...sz), m); b.position.set(...p); b.castShadow = true; g.add(b); return b; };
  box([.13, post, .13], [0, post / 2, 0], wood); box([.34, .06, .34], [0, post + .03, 0], iron);
  box([.2, .3, .2], [0, post + .21, 0], core);
  for (const [x, z] of [[-.11, -.11], [.11, -.11], [-.11, .11], [.11, .11]]) box([.035, .32, .035], [x, post + .21, z], iron);
  box([.3, .05, .3], [0, post + .395, 0], iron); box([.12, .08, .12], [0, post + .46, 0], iron);
  const spr = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: 0xffffff, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .85 })); spr.scale.setScalar(1.6); spr.position.set(0, post + .22, 0); g.add(spr);
  let light = null; if (real) { light = new T.PointLight(0xffb060, intensity, 13, 1.6); light.position.set(0, post + .3, 0); g.add(light); }
  g.userData.light = light; g.userData.glow = spr; g.userData.top = new T.Vector3(0, post + .22, 0);
  return g;
}
/** The terrace's lanterns (Earthmound's own coordinates; h over G0): along the balcony's rail, the plaza's east edge and its south edge. -> { group, list, sources } (sources: the rig's declared lamps). */
export const LANTERN_AT = [[33.5, -12.2, 1, 1], [33.5, -4.6, 1, 1], [33.5, -14.8, 0, 1], [33.5, -2.4, 0, 1], [28.5, -22, 0, 1], [28.5, -31, 0, 1], [28.5, 6, 0, 1], [20, 9.5, 0, 0], [8, 9.5, 0, 0], [-8, 9.5, 0, 0], [-20, 9.5, 0, 0], [-27, -4, 0, 0], [-27, -20, 0, 0]];
export function makeLanterns(scene, at = LANTERN_AT) {
  const group = new T.Group(); group.name = 'lanterns'; scene.add(group); const list = [], sources = [];
  for (const [x, z, real, wall] of at) {
    const L = makeLantern({ real: !!real, post: wall ? .26 : 1.15, intensity: 3.2 }); L.position.set(...EM(x, groundY(x, z) + (wall ? .875 : 0), z)); group.add(L); list.push(L);
    L.updateMatrixWorld(true); const top = L.localToWorld(L.userData.top.clone());
    sources.push({ at: [top.x, top.y, top.z], kind: 'lamp', color: '#ffb060', intensity: real ? 7 : 4, ...(L.userData.light ? { light: L.userData.light } : {}) });
  }
  return { group, list, sources };
}
/** A dusk look for a shot (cineLook 'natural', time dusk): the key from the lens side (dir, low), the lanterns as declared lamps. */
export const duskLook = (dir, o = {}) => ({ name: 'natural', time: 'dusk', sun: { dir: [dir[0], Math.min(dir[1], .2), dir[2]], color: '#ff9a70', intensity: 1.7, shadow: .9, soft: .06 }, ...o });
