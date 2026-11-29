// Skill test for film/guides/HORSE_RIDING.md: eight acts of riding, one for each key scene of the reference
// (horseRidingStory.js has the list; outputs/skill-tests/horse-riding/round-01/REFERENCE.md section 7 the scenes).
// Every horse is the game's own (src/horseModel.js) as src/cinema/cineRide.js builds it; every seat, footfall and fall
// comes from cineRide, through the moves and cameras of horseRidingMoves.js (which film/guides/tests/HORSE_RIDING/
// study.mjs also plays, on box riders, without a browser). The archers are cineArchery.js's; where a blade meets a
// board or a body is read by cineSwordFight.js's contact. The foundations are used as they stand: the look `natural`
// of cineLook.js on every shot (a clear day: the scene's own sun, no light the set does not have), figures painted and
// plated by cineFigureSurface.js, acting faces of cineFaceAct.js on the two leads, bodies posed by cineActing.js. This
// file is the set, the cast's dress, the horses' coats, the dust, the sound and what the checks need.
//   Yul, captain of the northern horse-archers, and Ren, his best bow; eight riders of their troop: dark blue-grey
//   cloth under steel lamellar. Six riders and six footmen of a southern kingdom: ochre and red under bronze, boards
//   and swords (their second rider carries a bow).
// All of them are this project's own figures (the cast kit's person(), dressed here) on the game's horses.
// Who rides what size of horse is one table, HORSES in horseRidingStory.js (the user, 2026-11-27: "the horse should be
// about 50% bigger", then "make the horses have a few different sizes in the horse riding test"); nothing else here
// names a size, and the set is laid round the places of horseRidingMoves.js FIELD.
//   ?fault=hop      breaks every horse in one way (cineRide's mutant: the legs of a pair land together), for the check
//   ?cheap=0        draws every rider and footman as a full figure (default: the bodies of all but the leads, the two
//                   southern riders and the two footmen a close shot is on are one draw call a piece in the piece's
//                   own mean colours; heads and faces are kept). In Theater Mode the default is full figures: compact
//                   (cineCompact.js) draws a full figure in fewer calls than a cheap one, whose vertex-coloured pieces it
//                   cannot take (theater-speed round 01: the troop shots 945 -> 850 draws, no slower); ?cheap=1 there
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { HORSE_RIDING_STORY as story, T as HT, FPS, CUT, HORSES } from './horseRidingStory.js';
import { createMoves, FIELD } from './horseRidingMoves.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from '../claudeStage.js';
import { createDirector } from '../claudeDirector.js';
import * as IF from '../ironFigure.js';
import { CAST_KIT, FACE_STYLE } from '../brokenCastGemini4.js';
import { createMinecraftSword, createMinecraftShield } from '../minecraftWeapons.js';
import { watchLayers } from '../../outfitLayers.js';
import { createLookRig, createLookProbe } from '../cineLook.js';
import { replacePaintedFace, faceScript } from '../cineFaceAct.js';
import * as SF from '../cineFigureSurface.js';
import { createEpicSound } from '../epicSound.js';
import { wavBase64 } from '../claudeSound.js';
import { auditCamera } from '../cineCamera.js';
import * as A from '../cineActing.js';
import * as AR from '../cineArchery.js';
import * as R from '../cineRide.js';
import { contact as bladeContact } from '../cineSwordFight.js';
import { compactCast, compactPilot, compactEnabled } from '../cineCompact.js';

const { paintedFace } = IF, { person, SKIN } = CAST_KIT;
const F = 1 / FPS, v = (x, y, z) => new T.Vector3(x, y, z);
const PARAMS = new URLSearchParams(location.search), FAULT = PARAMS.get('fault'), CHEAP = PARAMS.has('cheap') ? PARAMS.get('cheap') !== '0' : !compactEnabled();

// ------------------------------------------------------------------ set: a dry steppe under a clear day, a camp at its western edge
const GY = 3;
const stage = await createStage({ seed: 9127, chunks: 5, cine: true });
const { scene, put, fill } = stage;
const groundAt = () => GY;
// (the field is 144 m across: a horse half as big again gallops half as fast again, and the acts' runs are that much longer)
const EDGE = 72;
for (let x = -EDGE; x < EDGE; x++) for (let z = -EDGE; z < EDGE; z++) {
  put(x, 0, z, B.DIRT); put(x, 1, z, B.DIRT);
  // worn earth where the horses are worked (the gait line, the turning ground, the lanes before the boards), grass elsewhere
  const worn = (Math.abs(z - FIELD.gaits[1]) < 2 && x > FIELD.gaits[0] - 2 && x < 34) || (z > FIELD.line[1] - 3 && z < FIELD.line[1] + 17 && x > -40 && x < FIELD.line[0] - 2) || (z > FIELD.clash[1] && z < FIELD.clash[1] + 26 && x > -50 && x < 50 && rand(x, z, 3) < .5) || rand(x, z, 2) < .05;
  put(x, 2, z, worn ? B.COARSE_DIRT ?? B.DIRT : B.GRASS);
  fill(x, 3, z, x, 16, z, B.AIR);
}
for (let x = -EDGE + 1; x < EDGE - 1; x++) for (let z = -EDGE + 1; z < EDGE - 1; z++) { const edge = Math.abs(x) > EDGE - 4 || Math.abs(z) > EDGE - 4; if (edge && rand(x, z, 5) < .1) put(x, 3, z, rand(x, z, 6) < .5 ? B.POPPY : B.DANDELION); }
function tree(x, z, h = 5) {
  for (let y = GY; y < GY + h; y++) put(x, y, z, B.BIRCH_LOG ?? B.OAK_LOG);
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = h - 2; dy <= h + 1; dy++) { if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy - h) * 2 > 3) continue; if (dx || dz || dy >= h) put(x + dx, GY + dy, z + dz, B.BIRCH_LEAVES ?? B.OAK_LEAVES); }
}
// (none where a lane or a lens comes within 6 m of the set's edge: the riders of Acts III, IV, VI and VII start and end there, and a lens behind them was under a tree's leaves)
for (const [x, z, h] of [[-69, -30, 6], [69, -62, 6], [-45, 69, 6], [-12, 69, 5], [21, 69, 6], [51, 68, 5], [-60, -32, 5], [58, -66, 6], [-69, 66, 6], [69, 66, 5]]) tree(x, z, h);
function banner(x, z, h = 6, c = B.BLUE_WOOL ?? B.RED_WOOL) { for (let y = GY; y < GY + h; y++) put(x, y, z, B.OAK_LOG); for (let y = GY + h - 3; y < GY + h; y++) put(x + 1, y, z, c); }
function tent(x0, z0, c = B.WHITE_WOOL) { for (let i = 0; i < 3; i++) for (let x = x0 + i; x < x0 + 5 - i; x++) for (let z = z0; z < z0 + 4; z++) if (i === 2 || x === x0 + i || x === x0 + 4 - i || z === z0 + 3) put(x, GY + i, z, i === 2 ? B.BLUE_WOOL ?? B.WHITE_WOOL : c); }
tent(FIELD.camp[0], FIELD.camp[1] - 4); tent(FIELD.camp[0], FIELD.camp[1] + 4); banner(FIELD.pole[0], FIELD.pole[1], 7); banner(FIELD.camp[0] + 4, FIELD.camp[1] - 8, 6);   // the pole the captain turns round, the camp
banner(FIELD.line[0] + 4, FIELD.line[1] - 5, 6, B.RED_WOOL); banner(FIELD.line[0] + 4, FIELD.line[1] + 21, 7, B.RED_WOOL);                                                // the southerners' colours behind their line
meshWorld(stage, { surfaces: { pbr: true } });
Object.assign(stage, addSkyAndHorizon(stage, [
  [0, -175, 0, 1, 14, 0x7c8a9c, 2], [175, 0, 1, 0, 12, 0x8492a2, 4], [-175, 0, 1, 0, 13, 0x7a889a, 6], [0, 175, 0, -1, 12, 0x8090a0, 8],
]), { groundAt });
// The scene's light is a clear day near noon: the sun stands high (72 degrees up), a little to the south-west, and the shadows lie under the horses, where
// the time a gallop spends in the air is read. (The first build left the sun to the time of day, 51 degrees up: every shot from the north had it behind the
// riders, and `natural` then drew a pale edge along their outlines, over the whole top of a dark-haired head: the glow of the user's 0:23 frame. The noon sun
// was declared to keep that edge away: one this high stands behind nobody. Since 2026-11-27 09:55 `natural` draws no edge unless a shot asks for one, so the
// sun is free again; noon is kept because no build with a lower sun has been looked at since.)
const SUN = [-.25, .95, .2];
const BASE = { sun: SUN, sunColor: 0xfff0d8, sunI: 3.2, hemiSky: 0xa8c8f0, hemiGround: 0x8a9468, hemiI: 1.0, top: 0x3f84e0, horizon: 0xd4e6f6, glow: 0xfff0c8, fog: 0xbcd4f0, exposure: 1.0, hills: 0x7c8a9c, focus: [0, 3, 0] };
applyLook(stage, BASE);
const rig = createLookRig(stage);

// ------------------------------------------------------------------ cast, on the foundations
const LOOKS = {
  yul: { skin: '#b98a62', iris: '#3a6a8a', hair: ['#1e1814', 0], beard: '#1e1814', browThick: .44 },
  ren: { skin: '#caa07a', iris: '#4a3a1e', hair: ['#3e2a1a', 0], browThick: .38 },
};
const M = (c, cols, rows, kind, seed, over) => SF.mosaic(c, cols, rows, { kind, seed, over });
FACE_STYLE.human = true;
function withFace(name, o) {
  const look = LOOKS[name];
  const fig = person({ name, nose: false, skin: look.skin, face: { iris: look.iris, hair: [look.hair[0], look.hair[1] * 2], beard: look.beard, split: true }, ...o });
  replacePaintedFace(fig, look, paintedFace); fig.userData.skin = look.skin;
  return fig;
}
const BRONZE = { base: '#6a4826', mid: '#8e6434', plateC: '#b8884a' };
const cloth = (c, skin, seed) => ({ legs: M('#2a2c36', 4, 12, 'cloth', seed), sleeve: M(c, 4, 12, 'cloth', seed + 1), front: M(c, 8, 12, 'cloth', seed + 2, g => g.r(.375, 0, .25, 1 / 12, skin)), side: M(c, 5, 12, 'cloth', seed + 3), back: M(c, 8, 12, 'cloth', seed + 4) });
// Yul: the captain. Navy-grey under steel, an azure gem on the breast, bare-headed (his face acts)
const yul = withFace('yul', { robe: '#2f3d55', skirt: false, tall: 1.03, boot: '#241a14', ...cloth('#2f3d55', LOOKS.yul.skin, 41),
  extras: f => { SF.hairShell(f, LOOKS.yul.hair[0], { crown: .08, len: .3, seed: 5 }); SF.pauldrons(f); SF.breastplate(f); SF.cuffs(f, { kind: 'leather', colour: '#3a2a20', band: '#5a4634' }); SF.belt(f, { colour: '#2a1c14', buckle: '#c8a248' }); } });
SF.surfaceFigure(yul, { skin: LOOKS.yul.skin });
// Ren: the bow. A hood of the troop's blue pushed back, no pauldron on the string side
const ren = withFace('ren', { robe: '#33435a', skirt: false, tall: .99, boot: '#241a14', ...cloth('#33435a', LOOKS.ren.skin, 53),
  extras: f => { SF.hairShell(f, LOOKS.ren.hair[0], { crown: .08, len: .34, seed: 9 }); SF.breastplate(f, { glow: null, seed: 13 }); SF.cuffs(f, { kind: 'leather', colour: '#3a2a20', band: '#5a4634' }); SF.belt(f, { colour: '#2a1c14', buckle: '#8a8e94' }); } });
SF.surfaceFigure(ren, { skin: LOOKS.ren.skin });
const SKINS = [SKIN.light, SKIN.villager, SKIN.olive, SKIN.dark], NORTH = ['#33435a', '#2f3e56', '#37475e', '#2c3a50'];
const troopers = Array.from({ length: 8 }, (_, i) => {
  const skin = SKINS[i % 4], c = NORTH[i % 4];
  const f = person({ name: `rider${i}`, skin, robe: c, skirt: false, tall: [1, .97, 1.03, .99][i % 4], boot: '#241a14', ...cloth(c, skin, 60 + i * 7),
    face: { iris: ['#3a6a8a', '#4a3a1e', '#2e7a3a', '#5a4a2a'][i % 4], brow: '#2a1a12', beard: i % 3 === 1 ? '#3a2a1c' : undefined },
    extras: g => {
      if (i % 3 === 0) SF.hood(g, '#2c3a50', { edge: '#56647a' }); else if (i % 3 === 1) SF.helmet(g, { glow: null, seed: 3 + i }); else SF.hairShell(g, ['#2a1c14', '#3e2a1a', '#1e1814'][i % 3], { crown: .08, len: .32, seed: 5 + i });
      SF.breastplate(g, { glow: null, seed: 11 + i }); if (i % 2 === 0) SF.pauldrons(g, { glow: null, k: .85, seed: 5 + i });
      SF.cuffs(g, { kind: 'leather', colour: '#3a2a20', band: '#5a4634' }); SF.belt(g, { colour: '#2a1c14', buckle: '#8a8e94' });
    } });
  SF.surfaceFigure(f, { skin }); return f;
});
const SOUTH = ['#8a4a22', '#93502a', '#7e4220', '#8f4826', '#84461e', '#8c4c24'];
const footmen = Array.from({ length: 6 }, (_, i) => {
  const skin = SKINS[(i + 1) % 4], c = SOUTH[i];
  const f = person({ name: `foot${i}`, skin, robe: c, skirt: false, tall: [1.01, .98, 1.02, 1, .99, 1.01][i], boot: '#301d12', hand: '#3a2a20', ...cloth(c, skin, 140 + i * 7),
    face: { iris: '#4a3a1e', brow: '#2a1a12', beard: i % 2 ? '#2a1c14' : undefined },
    extras: g => { SF.helmet(g, { ...BRONZE, glow: null, crest: i % 2 === 0, seed: 3 + i }); SF.pauldrons(g, { ...BRONZE, glow: null, seed: 5 + i }); SF.breastplate(g, { ...BRONZE, glow: null, seed: 11 + i }); SF.cuffs(g, { colour: BRONZE.base, band: BRONZE.mid, glow: null }); SF.belt(g, { colour: '#3d2516', buckle: '#c8a248' }); } });
  SF.surfaceFigure(f, { skin }); return f;
});
// The southern riders: the same ochre and red under bronze as their footmen. The first is their champion (a crest); the second their horse-archer (no board).
const southRiders = Array.from({ length: 6 }, (_, i) => {
  const skin = SKINS[(i + 2) % 4], c = SOUTH[(i + 3) % 6];
  const f = person({ name: `south${i}`, skin, robe: c, skirt: false, tall: [1.02, .99, 1.01, 1, .98, 1.01][i], boot: '#301d12', hand: '#3a2a20', ...cloth(c, skin, 220 + i * 7),
    face: { iris: '#4a3a1e', brow: '#2a1a12', beard: i % 2 ? undefined : '#2a1c14' },
    extras: g => { SF.helmet(g, { ...BRONZE, glow: null, crest: i === 0, seed: 23 + i }); if (i !== 1) SF.pauldrons(g, { ...BRONZE, glow: null, seed: 25 + i }); SF.breastplate(g, { ...BRONZE, glow: null, seed: 31 + i }); SF.cuffs(g, { colour: BRONZE.base, band: BRONZE.mid, glow: null }); SF.belt(g, { colour: '#3d2516', buckle: '#c8a248' }); } });
  SF.surfaceFigure(f, { skin }); return f;
});
const boarded = [...footmen, ...southRiders.filter((_, i) => i !== 1)];
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
async function arm(f, item, length, o = {}) { f.props.weapon = await createMinecraftSword(f.handR, item, { length, depth: .06, hand: 'R', ...o });   // (hand: an axe's edge turned to the work, film/README.md guideline 6)
 f.props.tip = tipOf(f.props.weapon, length); A.gripAtGuard?.(f.props.weapon); IF.wristFists?.(f); return f; }
await Promise.all([arm(yul, 'iron_sword', 1.0), ...[6].map(i => arm(troopers[i], 'iron_sword', 1.0)), ...footmen.map((f, i) => arm(f, ['iron_sword', 'stone_sword', 'iron_sword', 'stone_sword', 'iron_axe', 'iron_sword'][i], 1.0)), ...southRiders.filter((_, i) => i !== 1).map(f => arm(f, 'iron_sword', 1.0))]);
for (const f of boarded) { f.props.shield = createMinecraftShield(f.handL, { width: .62, height: .94, gripGap: .125 }); f.props.shield.userData.face = .185; }
const people = [yul, ren, ...troopers, ...southRiders, ...footmen];

// ------------------------------------------------------------------ the horses: the game's own (src/horseModel.js), each rider his coat
const COATS = HORSES.coats.troop, MARKS = HORSES.markings.troop;   // (the coats, like the sizes, from the story's one table)
const horses = { yul: R.createRideHorse({ name: 'horseYul', coat: HORSES.coats.yul, marking: HORSES.markings.yul, size: HORSES.big }), ren: R.createRideHorse({ name: 'horseRen', coat: HORSES.coats.ren, size: HORSES.north }),
  troop: troopers.map((_, i) => R.createRideHorse({ name: `horse${i}`, coat: COATS[i], marking: MARKS[i], size: HORSES.bigTroop.includes(i) ? HORSES.big : HORSES.north })),
  south: southRiders.map((_, i) => R.createRideHorse({ name: `southHorse${i}`, coat: HORSES.coats.south[i], marking: HORSES.markings.south[i], size: HORSES.south })) };
const allHorses = [horses.yul, horses.ren, ...horses.troop, ...horses.south];
for (const h of allHorses) { h.visible = false; scene.add(h); h.traverse(o => { if (o.isMesh && /rein|leather|stirrup|mane|ear|eye|nose|blaze|strap|band/.test(o.name)) o.castShadow = false; }); }

// ------------------------------------------------------------------ what a frame costs
// a figure's small pieces lie on a body that throws the shadow already
let shadowsOff = 0;
for (const a of people) a.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || !o.castShadow) return; o.geometry.computeBoundingBox(); const s = o.geometry.boundingBox.getSize(new T.Vector3()).multiply(o.scale); if (Math.max(s.x, s.y, s.z) < .2) { o.castShadow = false; shadowsOff++; } });
/**
 * A box piece of a cast-kit figure is one draw call for each of its faces (about 190 a figure: outputs/skill-tests/
 * archery/round-02/DELIVERY.md section 3). A rider who is never nearer than a medium shot is given ONE draw call a
 * piece: each face keeps its own mean colour (as vertex colours) and loses its pixels; the head, the face and what is
 * worn on the head are left as they are. cheapen(fig) -> draw calls before and after.
 */
const _px = document.createElement('canvas'); _px.width = _px.height = 4; const _pc = _px.getContext('2d', { willReadFrequently: true });
const meanOf = m => { const c = m.color.clone(); if (m.map?.image?.width) { _pc.clearRect(0, 0, 4, 4); _pc.drawImage(m.map.image, 0, 0, 4, 4); const d = _pc.getImageData(0, 0, 4, 4).data; let r = 0, g = 0, b = 0; for (let i = 0; i < 64; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } c.multiply(new T.Color().setRGB(r / 16 / 255, g / 16 / 255, b / 16 / 255, T.SRGBColorSpace)); } return c; };
const CHEAP_MAT = { cloth: new T.MeshStandardMaterial({ vertexColors: true, roughness: .86, metalness: 0 }), metal: new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .55 }) };
const geoUses = new Map(); for (const a of people) a.traverse(o => { if (o.isMesh) geoUses.set(o.geometry, (geoUses.get(o.geometry) ?? 0) + 1); });
function cheapen(fig) {
  const keep = new Set(); fig.head.traverse(o => keep.add(o)); let before = 0, after = 0;
  fig.traverse(o => {
    if (!o.isMesh) return; const n = Array.isArray(o.material) ? (o.geometry.groups.length || 1) : 1; before += n;
    if (keep.has(o) || !Array.isArray(o.material) || !o.geometry.groups.length || geoUses.get(o.geometry) !== 1 || !o.material.every(m => m?.isMeshStandardMaterial && !m.transparent && !m.alphaTest)) { after += n; return; }
    const g = o.geometry, col = new Float32Array(g.attributes.position.count * 3), idx = g.index; let metal = 0;
    for (const gr of g.groups) { const m = o.material[gr.materialIndex], c = meanOf(m); metal += m.metalness; for (let i = gr.start; i < gr.start + gr.count; i++) { const vi = idx ? idx.getX(i) : i; col[vi * 3] = c.r; col[vi * 3 + 1] = c.g; col[vi * 3 + 2] = c.b; } }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); const kind = metal / g.groups.length > .3 ? 'metal' : 'cloth'; g.clearGroups(); o.material = CHEAP_MAT[kind]; after++;
  });
  return { before, after };
}
const cheap = { on: CHEAP, figures: 0, before: 0, after: 0 };
// (full figures: the two leads, the southern champion and the southern archer, and the two footmen a close shot is on: the one who is cut down and the one whose board takes the arrow)
if (CHEAP) for (const f of [...troopers, ...southRiders.slice(2), ...footmen.filter((_, i) => i !== 3 && i !== 1)]) { const r = cheapen(f); cheap.figures++; cheap.before += r.before; cheap.after += r.after; }
// A cheap figure throws its shadow from its big boxes only (the torso, the head, the halves of its limbs): under a rider the rest falls inside the horse's
// shadow. The shadow pass draws every mesh that casts one a second time: this takes a cheap rider from about 80 shadow draws to about 12. The troop's and the
// southern riders' horses likewise (ears, mane, eyes and tack throw none); the two leads and their horses keep every shadow.
const bigOnly = (root, min) => { let off = 0; root.traverse(o => { if (!o.isMesh || !o.castShadow) return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox.getSize(new T.Vector3()).multiply(o.scale); if (Math.max(b.x, b.y, b.z) < min) { o.castShadow = false; off++; } }); return off; };
if (CHEAP) { for (const f of [...troopers, ...southRiders.slice(2), ...footmen.filter((_, i) => i !== 3 && i !== 1)]) shadowsOff += bigOnly(f, .34); for (const h of [...horses.troop, ...horses.south]) shadowsOff += bigOnly(h, .3); }
for (const a of people) scene.add(a);
const dust = A.createDust(scene, { color: 0xc9b48a, max: 220, life: .8 }), clods = A.createDust(scene, { color: 0x5e4a30, max: 90, life: .5, size: 1.1 });

const D = await createDirector({ story, stage, cast: people, audioDir: null });
const MV = createMoves({ yul, ren, troopers, south: { riders: southRiders, footmen }, horses }, { GY, pose: (fig, w, t, q) => D.act(fig, w, t, q), root: scene, fault: FAULT });
const TM = MV.times;

// ------------------------------------------------------------------ faces: the two leads act; the others keep one look each
const AHEAD = v(40, GY + 2, 0);
const script = faceScript({
  cast: { yul, ren }, lines: [], duration: story.duration, opening: { yul: 'calm', ren: 'calm' }, cuts: MV.cuts,
  beats: [
    { t: 0, who: 'yul', emotion: 'calm', look: AHEAD, snap: true }, { t: HT.canter, who: 'yul', emotion: 'resolve', snap: true },
    { t: HT.start, who: 'yul', emotion: 'resolve', look: null, snap: true }, { t: HT.start + .45, who: 'yul', emotion: 'shout', blink: false }, { t: HT.charge, who: 'yul', emotion: 'fury', snap: true },
    { t: HT.stop, who: 'yul', emotion: 'resolve', snap: true }, { t: HT.rear, who: 'yul', emotion: 'resolve', snap: true }, { t: HT.rear + .5, who: 'yul', emotion: 'shout', blink: false },
    { t: HT.hunted, who: 'yul', emotion: 'resolve', snap: true }, { t: HT.glance + .2, who: 'yul', emotion: 'alarm', blink: false }, { t: HT.duck, who: 'yul', emotion: 'fury', snap: true }, { t: HT.stuck, who: 'yul', emotion: 'resolve', snap: true },
    { t: HT.draw3, who: 'ren', emotion: 'resolve', snap: true }, { t: TM.RELT[0] - .3, who: 'ren', emotion: 'fury', blink: false }, { t: HT.rear3, who: 'ren', emotion: 'resolve', snap: true }, { t: TM.RELT[1] - .3, who: 'ren', emotion: 'fury', blink: false },
    { t: HT.ahead4, who: 'yul', emotion: 'fury', snap: true }, { t: HT.ahead4, who: 'ren', emotion: 'resolve', snap: true },
    { t: HT.closing6, who: 'yul', emotion: 'fury', snap: true }, { t: TM.TC6 - .25, who: 'yul', emotion: 'shout', blink: false },
    { t: HT.groups7, who: 'yul', emotion: 'fury', snap: true }, { t: TM.TC7[0] - .25, who: 'yul', emotion: 'shout', blink: false }, { t: HT.groups7, who: 'ren', emotion: 'resolve', snap: true }, { t: TM.TC7[3] - .5, who: 'ren', emotion: 'fury', blink: false },
    { t: HT.line5, who: 'yul', emotion: 'fury', snap: true }, { t: TM.TC8 - .25, who: 'yul', emotion: 'shout', blink: false }, { t: HT.held5, who: 'yul', emotion: 'resolve', snap: true }, { t: HT.held5 + 1.2, who: 'yul', emotion: 'shout', blink: false },
    { t: HT.hurryOff2, who: 'yul', emotion: 'fury', snap: true }, { t: MV.hurry.off[1].land - .15, who: 'yul', emotion: 'shout', blink: false },
  ],
});
function faces(t) { for (const a of [yul, ren]) if (a.visible) a.updateMatrixWorld(true); script.apply(t, undefined, { headShare: 0 }); }
troopers.forEach((a, i) => D.expressions(a.name, [[0, i % 2 ? 'fierce' : 'stern']]));
footmen.forEach((a, i) => D.expressions(a.name, [[0, i % 2 ? 'stern' : 'strain'], [HT.line5 + .6, 'strain'], [TM.TC8, 'fear']]));
southRiders.forEach((a, i) => D.expressions(a.name, [[0, i % 2 ? 'stern' : 'fierce']]));

// ------------------------------------------------------------------ the ground answers: pale dust and dark clods from every hoof
for (const e of MV.events) { dust.burst(e, e.n); if (e.strength > .3) clods.burst({ ...e, strength: e.strength * 1.5, size: .22, low: .5, n: 2 }, 2); }
function settle() { for (const a of people) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a); } }
function reset(t) { for (const h of allHorses) h.visible = false; dust.update(t); clods.update(t); MV.hideArrows(); }

// ------------------------------------------------------------------ the horse sheet: the same rider on each of the film's sizes, side by side (looked at before anything is filmed)
// pilot.sheet.set(i) puts the three mounts of the film's first beat (one rider of one height on each size of horse) in a row before a set lens,
// whatever the film's time; set(null) gives the film back. Rows nose to tail for the side views, abreast for the front and the back; and each head close.
const SHEET = (() => {
  const trio = [MV.mounts.south[3], MV.mounts.troop[0], MV.mounts.yul].sort((a, b) => a.horse.size - b.horse.size), X0 = 40, Z0 = 12;   // (an empty part of the field)
  const L = Math.max(...trio.map(m => m.horse.measure.length)), H = Math.max(...trio.map(m => R.mountMeasure(m.horse, m.rider).head)), gap = L * 1.2, wide = 1.5 * R.passLane(trio[2].horse, trio[2].horse, { riderA: trio[2].rider, riderB: trio[2].rider });
  const place = (i, lay) => (lay === 'row' ? [X0 + (i - 1) * gap, Z0] : [X0, Z0 + (i - 1) * wide]);
  const mk = (i, lay, kind) => { const [x, z] = place(i, lay), h = trio[i].horse; if (kind === 'stand') return R.ridePath([[0, x, z, { stop: true }], [4, x, z]], { groundAt, horse: h, yaw0: R.headingOf(1, 0) }); const vv = R.gaitSpeed('gallop', h.size); return R.ridePath([[0, x - 2 * vv, z], [4, x + 2 * vv, z]], { groundAt, horse: h }); };
  const P = {}; for (const lay of ['row', 'abreast']) for (const kind of ['stand', 'gallop']) P[lay + kind] = [0, 1, 2].map(i => mk(i, lay, kind));
  const tan = Math.tan(20 * Math.PI / 180), D = Math.max(H * .62 / tan, (1.5 * gap + .8) / (tan * 16 / 9));
  const VIEWS = { side: ['row', [0, .45, 1]], threeQuarter: ['row', [.62, .55, .8]], front: ['abreast', [.7, .45, .05]], behind: ['abreast', [-.66, .55, .3]], above: ['row', [.001, 1.5, .25]] };
  const frames = [];
  for (const [view, [lay]] of Object.entries(VIEWS)) frames.push({ name: `standing, ridden · ${view}`, lay, kind: 'stand', ridden: true, view });
  for (const view of ['side', 'threeQuarter']) frames.push({ name: `gallop, ridden · ${view}`, lay: 'row', kind: 'gallop', ridden: true, view });
  for (const view of ['side', 'threeQuarter']) frames.push({ name: `standing, no riders · ${view}`, lay: 'row', kind: 'stand', ridden: false, view });
  trio.forEach((m, i) => frames.push({ name: `the head of the ${['small', 'middle', 'big'][i]} horse (${m.horse.size})`, lay: 'row', kind: 'stand', ridden: false, view: 'head', who: i }));
  // and the captain's horse, the coat and marking of the user's screenshot (marking 1: white stockings, and no white stripe on the head)
  const capt = R.ridePath([[0, X0, Z0 + 2 * wide, { stop: true }], [4, X0, Z0 + 2 * wide]], { groundAt, horse: horses.yul, yaw0: R.headingOf(1, 0) });
  for (const view of ['head', 'headFront']) frames.push({ name: `the captain's horse (${horses.yul.size}, marking 1) · ${view === 'head' ? 'its head' : 'its head from the front'}`, captain: true, view });
  let cur = null; const tOf = f => (f.kind === 'stand' ? 1 : 2 - 4 / 30);
  const sheet = { names: frames.map(f => f.name), sizes: trio.map(m => m.horse.size), set(i) { cur = i == null ? null : frames[i]; }, get on() { return !!cur; },
    pose() { if (!cur) return false; for (const a of people) a.visible = false; for (const h of allHorses) h.visible = false;
      if (cur.captain) { horses.yul.pose(capt.at(1)); horses.yul.updateMatrixWorld(true); cur.head = horses.yul.skull.localToWorld(v(0, 0, .2)); cur.span = horses.yul.measure.length; return true; }
      const paths = P[cur.lay + cur.kind], t = tOf(cur);
      trio.forEach((m, i) => { const st = paths[i].at(t); if (cur.ridden) { m.ride(st, { path: paths[i] }); if (m.rider.props.weapon) m.rider.props.weapon.visible = false; } else m.horse.pose(st); m.horse.updateMatrixWorld(true); });
      if (cur.view === 'head') { const m = trio[cur.who]; cur.head = m.horse.skull.localToWorld(v(0, 0, .2)); cur.span = m.horse.measure.length; } return true; },
    cam() { if (!cur) return null; if (cur.view === 'head' || cur.view === 'headFront') { if (!cur.head) sheet.pose(); const p = cur.head, k = cur.span, o = cur.view === 'head' ? [.55, .14, .75] : [1.05, .1, .12]; return { pos: v(p.x + o[0] * k, p.y + o[1] * k, p.z + o[2] * k), look: p.clone(), fov: 32, roll: 0 }; }
      const paths = P[cur.lay + cur.kind], t = tOf(cur), c = paths.map(p => p.sample(t)), mx = (c[0].x + c[2].x) / 2, mz = (c[0].z + c[2].z) / 2, o = VIEWS[cur.view][1];
      return { pos: v(mx + o[0] * D, GY + (cur.view === 'above' ? o[1] * D : o[1] * H), mz + o[2] * D), look: v(mx, GY + (cur.view === 'above' ? 0 : .45 * H), mz), fov: 40, roll: 0 }; } };
  return sheet;
})();

// ------------------------------------------------------------------ shots: the moves' cameras under `natural`, a clear day (the scene's own sun; no light the set does not have)
const shots = rig.shots(MV.shots.map(({ subject, side, id, cam, ...s }) => ({ ...s, cam: (t, k) => SHEET.cam() ?? cam(t, k), look: { name: 'natural', time: 'day', sun: SUN, subject } })));
const directors = Object.fromEntries(Object.entries(MV.direct).map(([sc, fn]) => [sc, t => { if (SHEET.pose(t)) { settle(); return; } fn(t); settle(); faces(t); }]));

// ------------------------------------------------------------------ sound: hooves on earth, leather, the bow, the blade; no music under the gaits
async function soundtrack() {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * story.duration), SR), E = createEpicSound(ctx, { seed: 71 });
  E.wind(0, story.duration, { gain: .035 });
  const beats = (path, from, to, gain, p = 0) => { for (const f of path.footfalls(from, to)) if (Number.isFinite(f.t) && f.gait !== 'stand' && f.t >= 0 && f.t < story.duration) E.steps(f.t, f.t + .001, { rate: 1000, gain: gain * (f.gait === 'gallop' ? 1.3 : f.gait === 'walk' ? .6 : 1), p }); };
  const P = MV.paths;
  beats(P.P1, HT.walk, HT.start, .2); beats(P.P2, HT.start, HT.hunted, .22);
  beats(P.PY3, HT.hunted, HT.draw3, .2, -.2); beats(P.PS3, HT.hunted, HT.draw3, .12, .4);
  beats(P.P4r, HT.draw3, HT.ahead4, .2, -.2); beats(P.P4s, HT.draw3, HT.ahead4, .12, .4);
  E.gallop(HT.ahead4, HT.closing6, { rate: 2.5, gain: .3, riders: 6 }); beats(P.P5[0], HT.ahead4, HT.closing6, .16);
  beats(P.PY6, HT.closing6, HT.groups7, .2, -.3); beats(P.PS6, HT.closing6, HT.groups7, .18, .3);
  E.gallop(HT.groups7, HT.after7 + .6, { rate: 2.5, gain: .32, riders: 8 }); beats(P.north7[0].p, HT.groups7, HT.line5, .16);
  E.gallop(HT.line5, TM.T8 + 5.2, { rate: 2.5, gain: .26, riders: 4 }); beats(P.P8.yul, HT.line5, HT.end, .18);
  E.strings(HT.start, HT.hunted - HT.start, ['D3', 'A3', 'F4'], { gain: .03 }); E.strings(HT.hunted, HT.ahead4 - HT.hunted, ['D3', 'Bb3', 'F4'], { gain: .034, trem: .2 }); E.strings(HT.ahead4, HT.end - HT.ahead4, ['C3', 'G3', 'Eb4'], { gain: .036, trem: .2 });
  // every arrow: the bow, and what it ends in (earth, the straw mark or a board, a man)
  for (const sh of MV.seqs.flatMap(q => q.list)) { E.bowCreak(sh.release - .4, { len: .36, gain: .16 }); E.bowRelease(sh.release, { gain: .28 }); E.arrowHit(sh.flight.hit, /mark|board/.test(sh.name) ? 'wood' : /hunter, at/.test(sh.name) ? 'earth' : 'armor', { gain: .45 }); }
  // every blow and every fall
  for (const i of MV.impacts) {
    if (i.to === 'the ground' && i.res === 'hit') { E.bodyFall(i.t, { gain: .7 }); E.mail(i.t + .03, { gain: .16, len: .4 }); continue; }
    if (i.by === 'ren' || i.res === 'miss') continue;                                          // (an arrow: above)
    E.swish(i.t - .08, { gain: .2, len: .14 });
    if (i.res === 'block') { E.arrowHit(i.t, 'wood', { gain: .6 }); E.warDrum(i.t, { gain: .4, pitch: .7 }); }
    else if (i.res === 'hit') { E.arrowHit(i.t, 'armor', { gain: .5 }); E.warDrum(i.t, { gain: .36, pitch: .7 }); E.grunt(i.t + .06, { gain: .16, pitch: .7, vowel: 'o', len: .3 }); }
  }
  // in a hurry (round 03): an order shouted in the southern lines, the runners' feet, each spring and each seat; the riders who come in, their landing feet and their run
  beats(P.QP[0], HT.hurry, HT.sizes, .16, .2); beats(P.QP[1], HT.hurry, HT.sizes, .12, -.2); beats(P.OP[0], HT.hurryOff, HT.end, .2, .2); beats(P.OP[1], HT.hurryOff, HT.end, .16, -.2);
  E.grunt(HT.hurry + .12, { gain: .2, pitch: .85, vowel: 'a', len: .5, p: -.4 });
  for (const fn of MV.hurry.on) { for (const t of fn.footfalls) E.steps(t, t + .001, { rate: 1000, gain: .09 }); E.steps(fn.plant, fn.plant + .001, { rate: 1000, gain: .16 }); E.grunt(fn.take, { gain: .1, pitch: 1.05, vowel: 'o', len: .18 }); E.mail(fn.seated - .05, { gain: .14, len: .3 }); }
  for (const fn of MV.hurry.off) { E.mail(fn.release, { gain: .12, len: .25 }); E.steps(fn.land, fn.land + .001, { rate: 1000, gain: .3 }); E.mail(fn.land + .02, { gain: .16, len: .3 }); for (const t of fn.footfalls.filter(t => t > fn.land + .05 && t < HT.end)) E.steps(t, t + .001, { rate: 1000, gain: .1 }); }
  E.grunt(HT.start + .45, { gain: .14, pitch: 1.0, vowel: 'a', len: .3 }); E.grunt(HT.rear + .5, { gain: .14, pitch: 1.0, vowel: 'a', len: .4 }); E.grunt(HT.held5 + 1.2, { gain: .16, pitch: 1.05, vowel: 'a', len: .45 });
  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

// Theater Mode: every rider, footman and horse drawn in a few calls (cineCompact.js; theater-speed round 01). ?compact=0 draws their own
// pieces; the checks' pages do too. (The cheap riders' vertex-coloured bodies stay as they are: cheapen() already made them one draw a piece.)
const compacted = compactCast([...people, ...allHorses], { rig });
await D.mount({ shots, directors, reset, light: () => {}, grade: () => 'none', soundtrack, wavBase64, watch: [] });

// ------------------------------------------------------------------ for the checks
window.pilot.cast = people;
window.pilot.crowd = () => []; window.pilot.THREE = T; window.pilot.debug = { stage, cast: [...people, ...allHorses], rig, moves: MV, horses: allHorses };
window.pilot.compact = Object.assign(compactPilot(), { cast: compacted });
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration }));
window.pilot.faceScript = script;
window.pilot.fps = FPS; window.pilot.times = TM; window.pilot.sheet = SHEET;
window.pilot.lookProbe = createLookProbe({ stage, rig, cast: people, render: t => window.pilot.renderFrame(t) });
window.pilot.impacts = () => MV.impacts.map(i => ({ ...i }));
window.pilot.combat = () => [{ name: 'two riders at each other', from: HT.closing6, to: HT.groups7, holds: [] }, { name: 'two groups of cavalry', from: HT.groups7, to: HT.line5, holds: [] }, { name: 'horse against foot', from: HT.line5, to: HT.end, holds: [] }];
const plan = Object.fromEntries(MV.shots.map(s => [s.name, { kind: 'free', subject: s.subject[0] }]));
window.pilot.checkCamera = (o = {}) => auditCamera({ render: t => window.pilot.renderFrame(t), camera: stage.camera, shots: window.pilot.shotList(), plan, cast: people, fps: FPS, ...o });
window.pilot.checkActing = (o = {}) => A.auditActing({ render: t => window.pilot.renderFrame(t), camera: stage.camera, duration: story.duration, fps: story.fps, cast: people, groups: [], cuts: MV.cuts, actions: [], landings: [], ...o });
window.pilot.actingReport = () => [];
/** film/scripts/check-film-horses.mjs: what a viewer would name on a paused frame of riding (cineRide.auditRide), on the film's own figures. */
window.pilot.checkRiding = (o = {}) => R.auditRide({ render: t => window.pilot.renderFrame(t), mounts: MV.audit.mounts, troops: MV.audit.troops, fallen: MV.audit.fallen, groundAt, fps: FPS, from: 0, to: story.duration - F, ...o });
/** film/scripts/check-film-archery.mjs: the five shots loosed from the saddle. */
const shotAudit = MV.seqs.flatMap(q => q.list).map(sh => { const i = CUT.findLastIndex(s => sh.flight.hit >= s.at - 1e-6), sc = CUT[i].scene; let a = i, b = i; while (CUT[a - 1]?.scene === sc) a--; while (CUT[b + 1]?.scene === sc) b++; return { who: sh.name, archer: MV.seqs[0].list.includes(sh) ? MV.archers.hunter : MV.archers.ren,   /* (the archer by his sequence: Act III is the hunter's; a name test read Ren's "into the hunter" as the hunter's shot) */ shot: sh, target: null, from: CUT[a].at, until: (CUT[b + 1]?.at ?? CUT.end) - F }; });
window.pilot.checkArcheryForm = (o = {}) => AR.auditArchery({ render: t => window.pilot.renderFrame(t), shots: shotAudit, ranks: [], fps: FPS, ...o });
window.pilot.checkArchery = async () => shotAudit.map(S => ({ label: S.who, release: S.shot.release, flight: S.shot.flight.time, distance: S.shot.flight.from.distanceTo(S.shot.flight.to), problems: [] }));
window.__armyTemplates = [];
/** The numbers of the delivery's tables, read off the film's own figures. */
window.pilot.rideReport = () => {
  const out = { strides: {}, seats: [], arrows: [], cut: null, cheap, contacts: TM.contacts, falls: Object.fromEntries(Object.entries(MV.falls).map(([k, f]) => [k, { kind: f.kind, struck: +f.at.toFixed(3), land: +f.land.toFixed(3), still: +f.rest.toFixed(3), spot: f.spot.map(x => +x.toFixed(2)) }])) };
  for (const [name, t] of [['walk', HT.walk + .4], ['trot', HT.walk + 2.7], ['canter', HT.walk + 4.9], ['gallop', HT.walk + 7.0]]) out.strides[name] = R.strideTable(MV.paths.P1, t);
  for (const S of shotAudit.filter(s => s.shot.stuck?.box)) { const hitF = Math.ceil(S.shot.flight.hit * FPS - 1e-6) / FPS; window.pilot.renderFrame(hitF + F); scene.updateMatrixWorld(true); const seat = AR.arrowSeat(S.shot); out.arrows.push({ who: S.who, release: +S.shot.release.toFixed(3), hit: +S.shot.flight.hit.toFixed(3), speed: +S.shot.flight.speed.toFixed(1), range: +S.shot.flight.range.toFixed(1), shown: S.shot.mesh.visible, depth: +(seat.depth * 100).toFixed(1), inside: +(seat.inside * 100).toFixed(1) }); }
  if (yul.props.weapon) { out.cut = { t: TM.TC8, built: TM.contacts, frames: [] }; for (const df of [-2, -1, 0, 1, 2, 3, 4]) { window.pilot.renderFrame(TM.TC8 + df * F); scene.updateMatrixWorld(true); const c = bladeContact(yul, footmen[MV.marks.STRUCK], { hands: false }), a = A.armOf(yul, 'R'); out.cut.frames.push({ frame: df, depth: +(c.depth * 100).toFixed(1), part: c.part, along: c.u, elbow: +a.elbow.toFixed(0), line: +(a.line ?? NaN).toFixed(0) }); } }
  // every mount's seat and hands on a frame of each gait, off the film's figures
  for (const [name, t] of [['walk', HT.walk + 1.2], ['trot', HT.walk + 3.4], ['canter', HT.walk + 5.5], ['gallop', HT.walk + 7.8], ['rear', HT.rear + 28 * F], ['stop', HT.stop + 30 * F]]) { window.pilot.renderFrame(t); scene.updateMatrixWorld(true); const h = horses.yul, up = new T.Vector3(0, 1, 0).applyQuaternion(h.body.getWorldQuaternion(new T.Quaternion())), d = yul.hips.getWorldPosition(new T.Vector3()).sub(h.seatWorld()), st = h.userData.ride;
    out.seats.push({ at: name, t: +t.toFixed(3), speed: +st.v.toFixed(2), hipsOverSaddle: +((d.dot(up) - .1 * (yul.baseScale ?? 1)) * 100).toFixed(1), pitch: +(st.pitch * 180 / Math.PI).toFixed(1), roll: +(st.roll * 180 / Math.PI).toFixed(1), fistToRein: [yul.handL, yul.handR].map((o, i) => +(o.getWorldPosition(new T.Vector3()).distanceTo(h.userData.reinEnds[i]) * 100).toFixed(1)), hoovesDown: h.soles().filter(s => s.planted).map(s => s.leg).join(' ') }); }
  return out;
};
window.pilot.frameCost = t => { const info = stage.renderer.info, auto = info.autoReset; info.autoReset = false; info.reset(); window.pilot.renderFrame(t); const r = { t, calls: info.render.calls, triangles: info.render.triangles, figures: people.filter(a => a.visible).length, horses: allHorses.filter(a => a.visible).length, shadowsOff, cheap }; info.autoReset = auto; return r; };

// ------------------------------------------------------------------ nothing through anything solid (check-film-solids.mjs)
const PASS = new Set([0, B.POPPY, B.DANDELION, B.SHORT_GRASS, B.TALL_GRASS].filter(x => x !== undefined));
const solidAt = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return !!id && !PASS.has(id); };
const shownIn = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
/** Every 1/12 s: each shown figure's hips, chest, head and hands, a held blade, a bow's tips and every hoof against the world's blocks; and the lens. */
window.pilot.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 12, times } = {}) => {
  const found = [], P = new T.Vector3(), Q = new T.Vector3();
  const note = (what, through, t) => { const f = found.findLast(o => o.what === what && o.through === through); if (f && t - f.to < .3) f.to = t; else found.push({ what, through, from: t, to: t }); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (const t of ts) {
    window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    if (solidAt(stage.camera.position.x, stage.camera.position.y, stage.camera.position.z)) note('the camera', 'a block', t);
    for (const a of people) {
      if (!shownIn(a)) continue;
      const lying = !!a.userData.gait?.lie || Math.abs(a.userData.gait?.fly ?? 0) > .5, riding = !!a.userData.gait?.ride;
      const pts = lying ? [] : [['hips', a.hips.getWorldPosition(P.clone())], ['chest', a.chest.getWorldPosition(P.clone())], ['head', a.head.getWorldPosition(P.clone()).add(Q.set(0, .3, 0))], ['left hand', a.handL.getWorldPosition(P.clone())], ['right hand', a.handR.getWorldPosition(P.clone())]];
      if (!lying && !riding) pts.push(['left foot', A.soleOf(a, 'L').add(Q.set(0, .06, 0))], ['right foot', A.soleOf(a, 'R').add(Q.set(0, .06, 0))]);
      if (a.props.tip && !lying && shownIn(a.props.weapon)) for (const k of [.45, .75, .97]) pts.push([`weapon (${Math.round(k * 100)}% along)`, a.props.weapon.localToWorld(P.set(0, a.props.tip.position.y * k, 0).clone())]);
      if (a.props.bow && !lying) for (const [i, tip] of (a.props.bow.userData.tips ?? []).entries()) pts.push([`bow's ${i ? 'lower' : 'upper'} tip`, a.props.bow.localToWorld(tip.clone())]);
      for (const [name, p] of pts) if (solidAt(p.x, p.y, p.z)) note(`${a.name}'s ${name}`, `a block at ${[p.x, p.y, p.z].map(Math.floor)}`, t);
    }
    for (const h of allHorses) if (shownIn(h)) for (const s of h.soles()) if (solidAt(s.p.x, s.p.y + .04, s.p.z)) note(`${h.name}'s ${s.leg} hoof`, `a block at ${[s.p.x, s.p.y, s.p.z].map(Math.floor)}`, t);
    await new Promise(r => setTimeout(r, 0));
  }
  return found;
};
