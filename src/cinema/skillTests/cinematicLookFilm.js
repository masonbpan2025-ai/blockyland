// Skill test for film/guides/CINEMATIC_LOOK.md: five of our own figures on one meadow under mountains, lit by each look
// of src/cinema/cineLook.js in close-up, medium and wide, with two before/after pairs (the plain day and the night as
// the episodes lit them, then the same shot under a look). The acts and the reference shots they are paired with are
// in cinematicLookStory.js and on screen. Everything about the light comes from the rig: a shot only names its look and
// its subject; the film's own light() is used for the two "before" shots alone, and for every shot with ?look=off.
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { CINEMATIC_LOOK_STORY as story, ACTS } from './cinematicLookStory.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from '../claudeStage.js';
import { clamp, ease } from '../claudeActors.js';
import { createDirector, v } from '../claudeDirector.js';
import { bram as makeBram, maren as makeMaren, citadelGuard } from '../brokenCastGemini4.js';
import { route, timed } from '../cineGait.js';
import { watchLayers } from '../../outfitLayers.js';
// the layers' watch, fast (outfitLayers.js): the matrices were just made, and only pieces near a piece on another bone are compared
const WATCH = { fresh: true, quick: true };
import { compactCast, compactPilot } from '../cineCompact.js';
import { createLookRig, createLookProbe, LOOKS } from '../cineLook.js';
import { createEpicSound } from '../epicSound.js';
import { paintedFace } from '../ironFigure.js';
import { replacePaintedFace, faceScript, auditFaces } from '../cineFaceAct.js';
import { surfaceFigure } from '../cineFigureSurface.js';
import { FACES } from './facialActingCast.js';
import { wavBase64 } from '../claudeSound.js';

const PI = Math.PI;
const smooth = (a, b, x) => ease(clamp((x - a) / (b - a)));

// ------------------------------------------------------------------ the set: a meadow under mountains
// The figures stand near the origin and face south (+z); every lens is south of them and looks north, so what is
// behind them is: the meadow's far edge with trees, foothills from 20 blocks, mountains from 30 to 64 with a valley
// through them (sky and the far ranges show in the gap), then the stage's far silhouettes. Distance is what the haze
// and the lens work on: nothing tall stands within 20 blocks behind the figures.
const GY = 3;
const stage = await createStage({ seed: 91, chunks: 4, cine: true });
const { scene, put } = stage;
const noise = (x, z, s) => { const x0 = Math.floor(x), z0 = Math.floor(z), fx = x - x0, fz = z - z0, u = fx * fx * (3 - 2 * fx), w = fz * fz * (3 - 2 * fz); return (rand(x0, z0, s) * (1 - u) + rand(x0 + 1, z0, s) * u) * (1 - w) + (rand(x0, z0 + 1, s) * (1 - u) + rand(x0 + 1, z0 + 1, s) * u) * w; };
const fbm = (x, z, s) => noise(x, z, s) * .6 + noise(x * 2.1, z * 2.1, s + 1) * .28 + noise(x * 4.3, z * 4.3, s + 2) * .12;
/** Blocks of ground above the meadow at (x, z). */
function rise(x, z) {
  const north = Math.max(0, -z - 20), side = Math.max(0, Math.abs(x) - 28), south = Math.max(0, z - 27);
  const gap = .07 + .93 * smooth(3, 18, Math.abs(x - 9 + (z + 20) * .1)); // the valley: it runs north and drifts east
  let h = north ** 1.3 * .36 * (.35 + 1.1 * fbm(x / 26, z / 26, 2)) * gap + side ** 1.15 * .3 * (.3 + fbm(x / 18, z / 18, 5)) + south * .3 * (.3 + fbm(x / 16, z / 16, 7));
  if (h > 5) { // ledges and rock faces: the slope is gathered into steps of about eight blocks, each ledge at its own height
    const p = (h + 5 * noise(x / 13, z / 13, 21)) / 8, f = p - Math.floor(p);
    h = Math.max(5, 8 * (Math.floor(p) + smooth(.5, .92, f)) - 2.5 * noise(x / 13, z / 13, 21));
  }
  return Math.max(0, Math.min(52, Math.round(h)));
}
const H = new Map(), riseAt = (x, z) => { const k = x * 4096 + z; let h = H.get(k); if (h === undefined) H.set(k, h = rise(x, z)); return h; };
const groundAt = (x, z) => GY + riseAt(Math.floor(x), Math.floor(z));
const FLOWERS = [B.POPPY, B.DANDELION, B.AZURE_BLUET, B.CORNFLOWER, B.OXEYE_DAISY, B.PINK_TULIP];
const PLANTS = new Set([...FLOWERS, B.SHORT_GRASS, B.FERN]);
const CLEAR = (x, z) => (Math.abs(x) < 5 && z > -7 && z < 13) || (x > -11 && x <= -5 && z > 2 && z < 14); // where figures stand and walk, and between the dusk wide's lens and the rank: nothing grows here
/** The rock of a mountain at a block: grey stone with blotches of pink granite, pale diorite and andesite. */
const rockAt = (x, y, z) => { const n = noise(x / 7 + y * .13, z / 7 - y * .09, 9), m = noise(x / 3.1, z / 3.1 + y * .6, 12); return n > .64 ? B.GRANITE : n < .27 ? B.DIORITE : m > .78 ? B.ANDESITE : B.STONE; };
function tree(x, z, h, log, leaves) {
  const g = groundAt(x, z);
  for (let y = g; y < g + h; y++) put(x, y, z, log);
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = h - 2; dy <= h + 1; dy++) {
    if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy - h) * 2 > 3) continue;
    if (dx || dz || dy >= h) put(x + dx, g + dy, z + dz, leaves);
  }
}
const TREES = [];
for (let x = -64; x <= 63; x++) for (let z = -64; z <= 63; z++) {
  const h = riseAt(x, z), top = 2 + h;
  const steep = Math.max(Math.abs(h - riseAt(x + 1, z)), Math.abs(h - riseAt(x - 1, z)), Math.abs(h - riseAt(x, z + 1)), Math.abs(h - riseAt(x, z - 1))) > 1;
  for (let y = 0; y <= top; y++) {
    const depth = top - y;
    put(x, y, z, depth === 0 ? (steep ? rockAt(x, y, z) : B.GRASS) : depth < 3 && !steep && h < 6 ? B.DIRT : rockAt(x, y, z));
  }
  if (steep || CLEAR(x, z)) continue;
  const r = rand(x, z, 13);
  if (h === 0 || h < 5) { // the meadow and the foothills: grass tufts and flowers
    if (r < .085) put(x, top + 1, z, B.SHORT_GRASS); else if (r < .12) put(x, top + 1, z, FLOWERS[Math.floor(rand(x, z, 14) * FLOWERS.length)]); else if (r < .13) put(x, top + 1, z, B.FERN);
  }
  // trees on the ledges of the mountains, and a few at the meadow's far edge
  const far = Math.hypot(x, z);
  if (far > 19 && z < 14 && rand(x, z, 15) < (h >= 5 ? .03 : .012) && x > -62 && x < 61 && z > -62 && z < 61) TREES.push([x, z]);
}
for (const [i, [x, z]] of TREES.entries()) {
  if (TREES.slice(0, i).some(([a, b]) => Math.abs(a - x) < 5 && Math.abs(b - z) < 5)) continue; // room for each crown
  const k = rand(x, z, 16);
  if (k < .16) tree(x, z, 6, B.CHERRY_LOG, B.CHERRY_LEAVES); else if (k < .42) tree(x, z, 6 + (k * 50 | 0) % 2, B.BIRCH_LOG, B.BIRCH_LEAVES); else tree(x, z, 5 + (k * 70 | 0) % 2, B.OAK_LOG, B.OAK_LEAVES);
}
// the trees that frame the figures: behind them and to the sides, none to the south where the front lights come from
tree(-13, -15, 6, B.BIRCH_LOG, B.BIRCH_LEAVES); tree(15, -16, 6, B.CHERRY_LOG, B.CHERRY_LEAVES); tree(-17, -9, 5, B.OAK_LOG, B.OAK_LEAVES);
tree(19, -8, 6, B.BIRCH_LOG, B.BIRCH_LEAVES); tree(-7, -18, 6, B.CHERRY_LOG, B.CHERRY_LEAVES); tree(4, -19, 5, B.OAK_LOG, B.OAK_LEAVES);
// and a few far to the south, behind the lenses, for the shots that look back that way (too far to shade the group)
tree(-9, 21, 6, B.OAK_LOG, B.OAK_LEAVES); tree(8, 23, 6, B.BIRCH_LOG, B.BIRCH_LEAVES); tree(-1, 26, 5, B.OAK_LOG, B.OAK_LEAVES); tree(17, 19, 6, B.CHERRY_LOG, B.CHERRY_LEAVES); tree(-18, 24, 6, B.BIRCH_LOG, B.BIRCH_LEAVES);
// foreground dressing: flowers and grass near the lenses' lines of sight, never in a block a lens passes through
// (check-film-crowdcam: nothing within 2.2 m may cover 30% of a frame that is not a close shot of an actor)
for (const [x, z, id] of [[3, 5, B.POPPY], [4, 5, B.SHORT_GRASS], [-4, 5, B.OXEYE_DAISY], [-4, 6, B.SHORT_GRASS], [3, 9, B.CORNFLOWER], [-3, 9, B.SHORT_GRASS], [-2, 10, B.DANDELION],
  [4, 8, B.DANDELION], [3, 7, B.SHORT_GRASS], [-3, 11, B.POPPY], [2, 12, B.SHORT_GRASS], [4, 12, B.PINK_TULIP], [-4, 3, B.AZURE_BLUET], [4, 3, B.SHORT_GRASS]]) put(x, GY, z, id);
// three watch fires in a row behind the group, a camp fire close behind it, and two lantern posts (all dark by day)
const PYRES = [[-6.5, -8.5, 1.7], [.5, -9.5, 2.0], [7.5, -8.5, 1.6]], CAMP = [3.5, -2.5, .8];
for (const [px, pz] of [...PYRES, CAMP]) {
  const x0 = Math.floor(px), z0 = Math.floor(pz), small = px === CAMP[0];
  if (!small) for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) put(x0 + dx, GY, z0 + dz, B.COBBLESTONE);
  put(x0, GY, z0, small ? B.COBBLESTONE : B.OAK_LOG); if (!small) put(x0, GY + 1, z0, B.OAK_LOG);
}
// a room by a window (natural's interior): plank walls four high, a roof, a window two blocks square in its west wall.
// Inside is x 19-25, z 18-24: the south-east corner of the meadow, behind every lens of the outdoor shots and too far
// for its shadow to reach their frames.
const ROOM = { x0: 18, x1: 26, z0: 17, z1: 25, window: [18.9, GY + 2, 21] };
for (let x = ROOM.x0; x <= ROOM.x1; x++) for (let z = ROOM.z0; z <= ROOM.z1; z++) {
  const wall = x === ROOM.x0 || x === ROOM.x1 || z === ROOM.z0 || z === ROOM.z1;
  put(x, GY - 1, z, B.SPRUCE_PLANKS);
  for (let y = GY; y <= GY + 3; y++) put(x, y, z, wall && !(x === ROOM.x0 && (z === 20 || z === 21) && (y === GY + 1 || y === GY + 2)) ? B.OAK_PLANKS : 0);
  put(x, GY + 4, z, B.SPRUCE_PLANKS);
}
meshWorld(stage, { surfaces: { pbr: true } });
Object.assign(stage, addSkyAndHorizon(stage, [
  [0, -190, 0, 1, 16, 0x7f8f96, 2], [190, 0, 1, 0, 14, 0x86948c, 4], [-190, 0, 1, 0, 14, 0x808e92, 6], [0, 190, 0, -1, 16, 0x7a8a8a, 8],
]), { groundAt, lookPass: id => PLANTS.has(id) }); // lookPass: plants do not stop the key light (cineLook.js)

// ------------------------------------------------------------------ the look rig, the fires and the lanterns
const rig = createLookRig(stage);
/** A fire: flame boxes brighter than white that stretch and sway, embers that rise and drift, and its light
 *  (rig.practical). Pure functions of t. size 1: a watch fire two blocks high. */
function makeFire([x, z, size], seed) {
  const y = GY + (size > 1 ? 1.9 : .9);
  const lamp = rig.practical({ at: [x, y + .7 * size, z], color: '#ffa040', intensity: 30 * size * size, distance: 12 + 12 * size, size: [.3 * size, .3 * size, .3 * size], glow: 2.3, unlit: null });
  const flames = new T.Group(); flames.position.set(x, y, z); scene.add(flames);
  const FL = Array.from({ length: Math.round(8 + 6 * size) }, (_, i) => { const m = new T.Mesh(new T.BoxGeometry(.3, 1, .3), new T.MeshBasicMaterial({ color: new T.Color(i % 3 ? 1.7 : 2.2, i % 3 ? .62 : 1.15, i % 3 ? .1 : .32) })); flames.add(m); return m; });
  const N = Math.round(34 * size), embers = new T.InstancedMesh(new T.BoxGeometry(.055, .055, .055), new T.MeshBasicMaterial({ color: new T.Color(3.2, 1.35, .34) }), N), E = new T.Object3D();
  embers.frustumCulled = false; scene.add(embers);
  const play = (t, level) => {
    flames.visible = embers.visible = level > .01;
    lamp.set(level * (.86 + .14 * Math.sin(t * 13.1 + seed) * Math.sin(t * 7.3 + 1 + seed)));
    if (!flames.visible) return;
    FL.forEach((m, i) => {
      const a = i * 2.399 + seed, r = (.1 + .42 * rand(i, 3, seed)) * size, life = (t * (.9 + rand(i, 5, seed) * .9) + rand(i, 7, seed)) % 1;
      const tall = (.7 + 1.3 * rand(i, 9, seed)) * size * level * (1 - life * .35);
      m.position.set(Math.cos(a) * r * (1 - life * .5) + .1 * size * Math.sin(t * 5 + i), tall / 2 + life * .8 * size, Math.sin(a) * r * (1 - life * .5));
      m.scale.set((1 - life * .55) * size, tall, (1 - life * .55) * size);
    });
    for (let i = 0; i < N; i++) {
      const life = (t * (.16 + rand(i, 1, seed) * .2) + rand(i, 2, seed)) % 1, a = rand(i, 3, seed + 9) * 6.283, r = (.3 + rand(i, 4, seed) * 1.4 + life * 2.4) * size;
      E.position.set(x + Math.cos(a + life * 1.4) * r, y + life * 9 * size + Math.sin(t * 2 + i) * .15, z + Math.sin(a + life * 1.4) * r - life * 1.5);
      E.scale.setScalar((1 - life) * level * (.6 + rand(i, 6, seed)));
      E.updateMatrix(); embers.setMatrixAt(i, E.matrix);
    }
    embers.instanceMatrix.needsUpdate = true;
  };
  play.lamp = lamp; // the fire as a source a look can be told of (sources: [...])
  return play;
}
const pyres = PYRES.map((p, i) => makeFire(p, i * 3 + 1)), camp = makeFire(CAMP, 11);
const FIRES = [...pyres.map(f => f.lamp), camp.lamp]; // what backlitFire's and duskSmoke's edge of light comes from: declared to those looks
/** A paper lantern on a post: the rig's practical (a glowing box and its light) hung from a wooden arm. */
function lanternPost(x, z, side) {
  const g = new T.Group(); g.position.set(x, GY, z); scene.add(g);
  const wood = new T.MeshStandardMaterial({ color: 0x3a2a1e, roughness: .9 }), cap = new T.MeshStandardMaterial({ color: 0x241a16, roughness: .8 });
  const box = (size, at, m) => { const b = new T.Mesh(new T.BoxGeometry(...size), m); b.position.set(...at); b.castShadow = b.receiveShadow = true; g.add(b); };
  box([.16, 3.3, .16], [0, 1.65, 0], wood); box([.9, .12, .12], [side * .37, 3.2, 0], wood); box([.04, .3, .04], [side * .72, 3.0, 0], cap);
  box([.5, .08, .5], [side * .72, 2.86, 0], cap); box([.42, .08, .42], [side * .72, 2.18, 0], cap);
  return rig.practical({ ...LOOKS.blueNight.practical, at: [x + side * .72, GY + 2.52, z], size: [.4, .56, .4], glow: 2.5, unlit: '#4a3440' }); // the night look's own lamp: its colour, its mist
}
// behind the rank, in the gaps between its figures as the night lens sees them: the figures stand in front of the
// lamps' mist (round 02 had them at the frame's edges, and nothing bright behind the rank)
const lamps = [lanternPost(-2.9, -5.2, 1), lanternPost(1.6, -5.6, 1)];
// the torch of "a night with one torch": a stake with a flame. The flame is a glowing box with no lamp of its own; its
// light is declared to the look (sources: [TORCH]), which lights the scene from where it stands
const TORCH = { at: [-1.6, GY + 1.95, 2.2], kind: 'fire', color: '#ffa040', intensity: 9 }; // to the left of the lens and a little in front of the captain: it lights that side of his face
const torch = rig.practical({ at: TORCH.at, color: TORCH.color, intensity: 0, distance: 1, size: [.16, .3, .16], glow: 2.8, unlit: null });
{ const stake = new T.Mesh(new T.BoxGeometry(.1, 1.85, .1), new T.MeshStandardMaterial({ color: 0x3a2a1e, roughness: .9 })); stake.position.set(TORCH.at[0], GY + .92, TORCH.at[2]); stake.castShadow = stake.receiveShadow = true; scene.add(stake); torch.stake = stake; }
const WINDOW = { at: ROOM.window, kind: 'window', color: '#dce8ff', intensity: 12 };

// ------------------------------------------------------------------ the figures (brokenCastGemini4.js: rigged, painted faces, armour)
const bram = makeBram(), maren = makeMaren(), guard = citadelGuard(1, 'sword', { name: 'guard', crest: '#2a6ab4' });
const tall = citadelGuard(2, 'sword', { name: 'tall', crest: '#d8b030', tall: 1.04 }), young = citadelGuard(3, 'sword', { name: 'young', crest: '#2a8a5a', tall: .97 });
const cast = [bram, maren, guard, tall, young];
// swords only: a shield at rest hides half a figure behind a dark board, and this test is about light on figures
for (const f of cast) if (f.props?.shield) { f.props.shield.removeFromParent(); delete f.props.shield; }
// nothing is done to the cast's materials for the light: the rig gives every figure it sees the look's shading (the
// edge, the ramp, the cap on mirror highlights), so the armour stays polished metal and cannot burn
//
// Round 04 (the user, 2026-11-26: "People's look is quite rough"; "apply your FACIAL_ACTING skill to the CINEMATIC_LOOK
// test theater mode so that I can see how the new cinematic look would work on the real face"): every figure gets the
// facial-acting skill's face (a clean pixel skin with whites, irises, lids, brows and a mouth that act:
// replacePaintedFace) and the character-surface skill's surfaces (flat clean pixels of one size on skin, cloth and
// steel: surfaceFigure). The captain wears the face the facial-acting test designed and reviewed (FACES.bram), the queen
// its scout's skin and eyes under her own brown hair; the three guards have faces made with the same calls, each checked
// by auditFaceDesign (outputs/skill-tests/cinematic-look/round-04/tools/audit-faces.mjs). ?surface=off draws the
// figures as rounds 1-3 had them: the cast kit's painted faces and noisy textures.
const NEW_FIGURES = new URLSearchParams(location.search).get('surface') !== 'off';
const FACE = {
  bram: FACES.bram,
  maren: { ...FACES.wren, hair: ['#5a3418', 1], fringe: [4, 2, 1, 1, 1, 1, 2, 4] },
  guard: { skin: '#be8e6e', iris: '#1b348f', hair: ['#2a1a12', 1], fringe: [2, 1, 1, 1, 1, 1, 1, 2] },
  tall: { skin: '#8a5a44', iris: '#48208a', hair: ['#1c1210', 1], fringe: [2, 1, 1, 1, 1, 1, 1, 2] },
  young: { skin: '#aa785a', iris: '#00468c', hair: ['#3a2416', 1], fringe: [2, 1, 1, 1, 1, 1, 1, 2] },
};
if (NEW_FIGURES) for (const f of cast) {
  const swap = replacePaintedFace(f, FACE[f.name], paintedFace);
  f.userData.skinPlane = swap.skinPlane; f.userData.faceMode = swap.show;
  f.userData.surfaceReport = surfaceFigure(f, { skin: FACE[f.name].skin });
}
const group = [maren, bram, guard], rank = [maren, bram, guard, tall, young];

// where they stand: a line across the meadow (A), or, for the fog, the captain walking in toward the other four (F)
const A = { maren: [0, .2, PI], bram: [-1.45, .5, PI + .22], guard: [1.45, .45, PI - .26], tall: [-3.0, .1, PI + .34], young: [3.0, 0, PI - .4] };
const F = { maren: [-.9, -4.4, PI - .08], guard: [1.3, -4.9, PI + .1], tall: [-3.1, -5.3, PI + .2], young: [3.4, -4.7, PI - .22] };
const DUSK_WALK0 = 11.0, DUSK_WALK1 = 13.0, FOG0 = 28.6, FOG1 = 34.6;
// the captain comes at the lens (already walking when the shot begins), and later walks into the fog and stops
const COME = route([...timed(DUSK_WALK0 - .7, DUSK_WALK1 + .5, [[.75, 1.4], [1.6, 5.6]])], { leg: bram });
const WALK = route([...timed(FOG0 - .6, 30.7, [[.4, 10.4], [.4, 6.6]])], { leg: bram });

const D = await createDirector({ story, stage, cast, audioDir: null });
D.expressions('bram', [[0, 'calm'], [4.2, 'stern'], [5.0, 'determined'], [8.6, 'worried'], [11, 'determined'], [13, 'calm'], [14.8, 'fierce'], [20.8, 'stern'], [28.6, 'determined'], [33.4, 'knowing'], [34.6, 'warm']]);
D.expressions('maren', [[0, 'calm'], [2.6, 'warm'], [8.6, 'thinking'], [9.5, 'dread'], [11, 'worried'], [13, 'calm'], [14.8, 'stern'], [19.0, 'determined'], [19.9, 'proud'], [20.8, 'calm'], [31, 'worried'], [34.6, 'happy']]);
D.expressions('guard', [[0, 'calm'], [8.6, 'curious'], [9.6, 'surprised'], [11, 'determined'], [14.8, 'stern'], [25, 'curious'], [25.9, 'fierce'], [28.6, 'worried'], [34.6, 'calm'], [35.2, 'warm']]);
D.expressions('tall', [[0, 'stern'], [14.8, 'fierce'], [20.8, 'stern'], [28.6, 'worried'], [34.6, 'calm']]);
D.expressions('young', [[0, 'curious'], [8.6, 'worried'], [14.8, 'determined'], [20.8, 'curious'], [28.6, 'dread'], [34.6, 'happy']]);

const UP = v(-2.5, GY + 3.4, 12); // something in the sky past the lens that the two-shot looks up at
// The faces (FACIAL_ACTING.md section 5): one script for the film. No lines are spoken here, so every change is a beat:
// in each close and medium shot a small change of feeling, 4-8 frames long with the head moving in the same frames, eyes
// on a point or on each other, blinks at a human rate and never on a cut (CUTS: the shots' own start times, below).
const N0 = 39; // the default look's stretch begins: six settings, a close-up and a medium of 2 s each, then the user's case
const CUTS = [0, 2, 4.2, 6.2, 8.6, 11, 13, 14.8, 17.2, 19, 20.8, 22.6, 25, 26.8, 28.6, 31, 32.8, 34.6, 36, 37.4, ...Array.from({ length: 13 }, (_, i) => N0 + 2 * i), 65.2, 67.4, 69.4];
const LENS_OUT = v(1.4, GY + 1.75, 5.4), LENS_ROOM = v(20.9, GY + 1.75, 22.4);
const AHEAD = v(1.5, GY + 1.9, 10), ROAD = v(-2.6, GY + 2.5, 7.5), NEAR = v(2.6, GY + 1.0, 9.5), RIDGE = v(3.2, GY + 2.4, 12), DARK = v(-3.5, GY + 2.1, 8), SOUTH = v(.5, GY + 1.8, 12);
const script = NEW_FIGURES ? faceScript({
  cast: { bram, maren, guard, tall, young }, lines: [], duration: story.duration, cuts: CUTS,
  opening: { bram: 'calm', maren: 'calm', guard: 'calm', tall: 'calm', young: 'calm' },
  beats: [
    // the plain day and the same shot under the look: the queen turns to the captain; he has seen something on the road
    { t: 0, who: 'bram', emotion: 'calm', look: AHEAD }, { t: 0, who: 'maren', emotion: 'calm', look: AHEAD }, { t: 0, who: 'guard', emotion: 'calm', look: AHEAD },
    { t: 1.0, who: 'maren', emotion: 'smile', look: 'bram', amount: .6 },
    { t: 2.7, who: 'guard', emotion: 'thinking' }, { t: 3.3, who: 'bram', emotion: 'notice', look: ROAD },
    // goldenHour close-up (the frame the user paused at 0:05): calm, then he sees it (brows up, eyes wide, the head
    // lifting, settled by 4.9), then the jaw sets
    { t: 4.2, who: 'bram', emotion: 'calm', look: AHEAD, snap: true },
    { t: 4.6, who: 'bram', emotion: 'notice', look: ROAD, blink: false },
    { t: 5.5, who: 'bram', emotion: 'resolve', look: ROAD, blink: false },
    // the line-up: the young guard looks to his captain, the tall one doubts
    { t: 6.2, who: 'bram', emotion: 'resolve', look: SOUTH, snap: true }, { t: 6.9, who: 'young', emotion: 'notice', look: 'bram' }, { t: 7.5, who: 'tall', emotion: 'doubt', look: SOUTH }, { t: 7.9, who: 'maren', emotion: 'resolve', look: SOUTH },
    // dusk two-shot: the eyes, then the heads, go up past the lens
    { t: 8.6, who: 'guard', emotion: 'calm', look: NEAR, snap: true }, { t: 8.6, who: 'maren', emotion: 'thinking', snap: true },
    { t: 9.25, who: 'guard', emotion: 'notice', look: UP, blink: false }, { t: 9.5, who: 'maren', emotion: 'notice', look: UP },
    { t: 10.15, who: 'guard', emotion: 'alarm', look: UP, amount: .8 }, { t: 10.4, who: 'maren', emotion: 'fear', look: UP, amount: .5 },
    // dusk medium: the captain comes at the lens
    { t: 11.0, who: 'bram', emotion: 'resolve', look: NEAR, snap: true }, { t: 11.7, who: 'bram', emotion: 'notice', look: RIDGE, blink: false }, { t: 12.45, who: 'bram', emotion: 'resolve', look: NEAR },
    // against the fire: medium (the two look at each other), then her close-up
    { t: 14.8, who: 'bram', emotion: 'resolve', look: SOUTH, snap: true }, { t: 14.8, who: 'maren', emotion: 'calm', look: SOUTH, snap: true },
    { t: 17.2, who: 'bram', emotion: 'resolve', look: 'maren', snap: true }, { t: 17.2, who: 'maren', emotion: 'doubt', look: 'bram', snap: true },
    { t: 17.85, who: 'bram', emotion: 'smile', look: 'maren', amount: .7 }, { t: 18.3, who: 'maren', emotion: 'smile', look: 'bram', amount: .6 },
    { t: 19.0, who: 'maren', emotion: 'calm', look: SOUTH, snap: true }, { t: 19.55, who: 'maren', emotion: 'doubt', look: DARK, blink: false }, { t: 20.2, who: 'maren', emotion: 'resolve', look: SOUTH },
    // the night: a sound in the dark
    { t: 20.8, who: 'guard', emotion: 'calm', look: SOUTH, snap: true }, { t: 20.8, who: 'maren', emotion: 'calm', look: SOUTH, snap: true }, { t: 20.8, who: 'bram', emotion: 'calm', look: SOUTH, snap: true },
    { t: 25.0, who: 'guard', emotion: 'calm', look: SOUTH, snap: true }, { t: 25.5, who: 'guard', emotion: 'notice', look: DARK, blink: false }, { t: 26.2, who: 'guard', emotion: 'doubt', look: DARK },
    // the fog: they watch him come in; her face when he is there
    { t: 28.6, who: 'maren', emotion: 'fear', look: 'bram', amount: .5, snap: true }, { t: 28.6, who: 'guard', emotion: 'doubt', look: 'bram', snap: true }, { t: 28.6, who: 'bram', emotion: 'resolve', snap: true },
    { t: 31.6, who: 'maren', emotion: 'smile', look: 'bram', amount: .7 }, { t: 32.0, who: 'guard', emotion: 'calm', look: 'bram' },
    { t: 32.8, who: 'maren', emotion: 'smile', look: 'bram', amount: .6, snap: true }, { t: 33.35, who: 'maren', emotion: 'thinking', blink: false }, { t: 34.05, who: 'maren', emotion: 'resolve', look: 'bram' },
    // the plain day again: at ease
    { t: 34.6, who: 'guard', emotion: 'calm', look: SOUTH, snap: true }, { t: 34.6, who: 'maren', emotion: 'calm', look: SOUTH, snap: true }, { t: 34.6, who: 'bram', emotion: 'calm', look: SOUTH, snap: true },
    { t: 35.0, who: 'guard', emotion: 'smile', look: NEAR, blink: false },
    { t: 36.45, who: 'maren', emotion: 'smile', look: 'bram' }, { t: 36.8, who: 'bram', emotion: 'smile', look: 'maren', amount: .7 },
    // the default look, six settings: in each close-up the captain's face changes once; in each medium the queen answers him
    ...['smile', 'thinking', 'resolve', 'notice', 'doubt', 'smile'].flatMap((emotion, i) => { const c = N0 + 4 * i, m = c + 2, lens = i === 5 ? LENS_ROOM : LENS_OUT; return [
      { t: c, who: 'bram', emotion: 'calm', look: lens, snap: true }, { t: c + .55, who: 'bram', emotion, look: lens, blink: false, amount: .8 },
      { t: m, who: 'bram', emotion: 'calm', look: 'maren', snap: true }, { t: m, who: 'maren', emotion: 'calm', look: 'bram', snap: true }, { t: m + .65, who: 'maren', emotion: 'smile', look: 'bram', amount: .6 },
    ]; }),
    { t: 63, who: 'bram', emotion: 'calm', look: LENS_OUT, snap: true }, { t: 63, who: 'maren', emotion: 'calm', look: LENS_OUT, snap: true }, { t: 63.9, who: 'maren', emotion: 'doubt', look: 'bram' },
    { t: 65.2, who: 'bram', emotion: 'calm', look: LENS_OUT, snap: true }, { t: 65.2, who: 'maren', emotion: 'calm', look: LENS_OUT, snap: true }, { t: 66.1, who: 'bram', emotion: 'resolve', look: LENS_OUT },
    { t: 67.4, who: 'bram', emotion: 'calm', look: LENS_OUT, snap: true }, { t: 67.4, who: 'maren', emotion: 'calm', look: 'bram', snap: true }, { t: 67.95, who: 'bram', emotion: 'smile', look: LENS_OUT, blink: false, amount: .8 },
    { t: 69.4, who: 'bram', emotion: 'calm', look: 'maren', snap: true }, { t: 69.4, who: 'maren', emotion: 'calm', look: 'bram', snap: true }, { t: 70.05, who: 'maren', emotion: 'smile', look: 'bram', amount: .6 },
  ],
}) : null;
// a guard at rest: the left arm loose, the sword low and forward in the right
const ARMS = { armL: [.06, -.12], elbowL: .25, armR: [.14, .15], elbowR: .4 };
function directAll(t) {
  const fog = t >= FOG0 && t < FOG1, dusk = t >= DUSK_WALK0 && t < DUSK_WALK1;
  // the fires: out by day, the camp fire behind the dusk two-shot, a blaze behind the rank, banked low at night
  const blaze = t >= 14.8 && t < 20.8 ? 1 : 0, night = t >= 22.6 && t < 28.6;
  pyres.forEach((f, i) => f(t, blaze));
  camp(t, t >= 8.6 && t < 11 ? .85 : blaze ? .8 : night ? .6 : 0);
  for (const l of lamps) l.set(night ? 1 : 0);
  const sway = (s, k = 1) => ({ headYaw: .16 * k * Math.sin(t * .7 + s), headPitch: .04 * Math.sin(t * .9 + s * 2), twist: .05 * Math.sin(t * .5 + s) });
  const P = fog ? F : A;
  const up = smooth(9.3, 10.0, t) * (1 - smooth(10.99, 11, t)); // the two-shot: eyes, then heads, go up past the lens
  const raise = smooth(15.0, 15.7, t) * (1 - smooth(16.8, 17.19, t)); // against the fire the captain's sword comes up, for the wide shot
  if (fog) {
    const w = WALK(t);
    D.act(bram, w, t, { ...ARMS, ...(w.stride > .05 ? {} : sway(1, .5)) });
  } else if (dusk) {
    D.act(bram, COME(t), t, { ...ARMS });
  } else D.still(bram, A.bram[0], A.bram[1], A.bram[2], t, { ...sway(1), ...ARMS, armR: [.14 + 1.5 * raise, .15 + .1 * raise], elbowR: .4 + .3 * raise, lean: .02, ...(up > 0 ? { look: UP, lookAmt: up * .8 } : {}) });
  D.still(maren, P.maren[0], P.maren[1], P.maren[2], t, { ...sway(2), armL: [.34, -.08], elbowL: 1.0 + .12 * Math.sin(t * .6), armR: [.3, .08], elbowR: .95, ...(fog ? { look: bram, lookAmt: .6 } : up > 0 ? { look: UP, lookAmt: up * .9 } : {}) });
  D.still(guard, P.guard[0], P.guard[1], P.guard[2], t, { ...sway(3), ...ARMS, crouch: .04 + .03 * Math.sin(t * .8), ...(fog ? { look: bram, lookAmt: .5 } : up > 0 ? { look: UP, lookAmt: up } : {}) });
  D.still(tall, P.tall[0], P.tall[1], P.tall[2], t, { ...sway(4, 1.3), ...ARMS, armR: [.2, .2], elbowR: .7, lean: -.02, ...(fog ? { look: bram, lookAmt: .5 } : {}) });
  D.still(young, P.young[0], P.young[1], P.young[2], t, { ...sway(5, .8), ...ARMS, crouch: .07, twist: .12 + .05 * Math.sin(t * .6), ...(fog ? { look: bram, lookAmt: .6 } : {}) });
  // the faces: eyes, lids, brows, mouth and the head's share of each look, once every body is posed
  if (script) { for (const a of cast) a.updateMatrixWorld(true); script.apply(t, undefined, { headShare: .5 }); }
  for (const a of cast) { a.updateMatrixWorld(true); watchLayers(a, WATCH); }
}

// The default look's stretch: the captain and the queen, on the meadow or in the room. Fires and lanterns are out; the
// torch burns only in its own setting.
const SET = { out: { bram: [0, 1.4, PI + .1], maren: [1.35, .9, PI - .2] }, room: { bram: [20.3, 19.6, PI + .35], maren: [21.75, 19.95, PI + .05] } };
function directSet(t, where, lit = false, lanterns = false) {
  // lanterns: the user's case with the lamps behind the figures lit and declared (window.pilot.lampCase: how the check is shown to pass it)
  pyres.forEach(f => f(t, 0)); camp(t, 0); for (const l of lamps) { const on = lanterns && t < 65.2 && !!window.pilot?.lampCase; l.set(on ? 1 : 0); l.glow.visible = on; } // an unlit lantern is a box of one flat colour: in a night with no source it would look lit
  torch.set(lit ? .9 + .1 * Math.sin(t * 11.3) * Math.sin(t * 6.1) : 0); torch.stake.visible = lit;
  const P = SET[where], sway = (s, k = 1) => ({ headYaw: .1 * k * Math.sin(t * .7 + s), headPitch: .03 * Math.sin(t * .9 + s * 2), twist: .04 * Math.sin(t * .5 + s) });
  D.still(bram, P.bram[0], P.bram[1], P.bram[2], t, { ...sway(1), ...ARMS, lean: .02 });
  D.still(maren, P.maren[0], P.maren[1], P.maren[2], t, { ...sway(2), armL: [.34, -.08], elbowL: 1.0 + .1 * Math.sin(t * .6), armR: [.3, .08], elbowR: .95 });
  if (script) { for (const a of cast) a.updateMatrixWorld(true); script.apply(t, undefined, { headShare: .5 }); }
  for (const a of cast) { a.updateMatrixWorld(true); watchLayers(a, WATCH); }
}

// ------------------------------------------------------------------ the "before" light: as the episodes are lit today
const DAY = { sun: [-.45, .78, .45], sunColor: 0xfff0d8, sunI: 2.9, hemiSky: 0xd8e6f6, hemiGround: 0x8a8a6a, hemiI: 1.5, top: 0x5f98d8, horizon: 0xdfe8ee, glow: 0xfff2d0, fog: 0xd4dde4, exposure: 1.0, hills: 0x8a9a8a, focus: [0, GY, 0] };
const NIGHT = { sun: [.3, .6, .4], sunColor: 0x8aa8ff, sunI: 1.35, hemiSky: 0x5a6aa0, hemiGround: 0x22283a, hemiI: .95, top: 0x081028, horizon: 0x1c2a50, glow: 0x5a7ac0, fog: 0x101a30, exposure: 1.3, hills: 0x141a2c, focus: [0, GY, 0] };

// ------------------------------------------------------------------ shots
const head = a => D.headPos(a).clone();
const mid = (...as) => as.reduce((p, a) => p.add(head(a)), v(0, 0, 0)).divideScalar(as.length);
/** In front of an actor's face: `dist` along its facing, `side` to its left (+) or right, `up` above the eyes. */
const facePos = (a, dist, side = 0, up = 0) => { const h = head(a), f = v(-Math.sin(a.rotation.y), 0, -Math.cos(a.rotation.y)), r = v(-f.z, 0, f.x); return h.addScaledVector(f, dist).addScaledVector(r, side).add(v(0, up, 0)); };
const groupCam = t => { const u = clamp(t / 4.2); return { pos: v(1.7 - .5 * u, GY + 1.2, 5.6 - .7 * u), look: v(-.1, GY + 1.45, .3), fov: 36 }; };
const nightCam = t => { const u = clamp((t - 20.8) / 4.2); return { pos: v(1.3 - .7 * u, GY + .85, 7.7 - .6 * u), look: v(0, GY + 1.5, -1), fov: 40, roll: .05 }; };
const shots = rig.shots([
  { at: 0.0, scene: 'hill', name: 'Before: the plain day', cam: groupCam, lookCheck: false },
  { at: 2.0, scene: 'hill', name: 'After: goldenHour, medium', cam: groupCam, look: { name: 'goldenHour', subject: group } },
  { at: 4.2, scene: 'hill', name: 'goldenHour: close-up',
    cam: (t, k) => ({ pos: facePos(bram, 2.6 - .28 * k, 1.1, .05), look: head(bram).add(v(0, -.1, 0)), fov: 30, roll: .12 }), look: { name: 'goldenHour', subject: bram, side: 'face', key: { az: 60 } } }, // the key nearer the lens for this cast: a box nose under a side key shades the mouth
  { at: 6.2, scene: 'hill', name: 'goldenHour: line-up dolly',
    cam: (t, k) => ({ pos: v(-2.4 + 2.3 * k, GY + .7, 7.6), look: v(-.3 + .5 * k, GY + 1.4, .3), fov: 40 }), look: { name: 'goldenHour', subject: rank, key: { az: 52 } } }, // a rank facing the lens: the key nearer the lens, or every face is its shade side
  { at: 8.6, scene: 'hill', name: 'pinkDusk: low two-shot',
    cam: (t, k) => ({ pos: v(-1.9 + .25 * k, GY + 1.05, 2.9 - .2 * k), look: head(guard).add(v(-.55, -.02, 0)), fov: 34 }), // duskSmoke: smoke close behind them, lit magenta, and the camp fire's edge on helmet and shoulder
    look: { name: 'duskSmoke', subject: guard, size: 'close', side: 1, rim: { edge: .3 }, sources: [camp.lamp] } }, // the guide's own advice under duskSmoke: at the band's own 0.45 the queen's black hair is outlined in red
  { at: 11.0, scene: 'hill', name: 'pinkDusk: low medium',
    cam: (t, k) => ({ pos: v(2.6, GY + .42, 8.5 - .3 * k), look: head(bram).add(v(.25, -.5, 0)), fov: 40, roll: -.14 }), look: { name: 'pinkDusk', subject: bram, side: 1 } },
  { at: 13.0, scene: 'hill', name: 'pinkDusk: wide',
    cam: (t, k) => ({ pos: v(-8.5 + .8 * k, GY + 1.6, 12.5), look: v(.5, GY + 3.2, -4), fov: 44 }), look: { name: 'pinkDusk', subject: rank } },
  { at: 14.8, scene: 'hill', name: 'backlitFire: the rank against the fire',
    cam: (t, k) => ({ pos: v(2.3 - 1.5 * k, GY + .42, 9.6), look: v(.2, GY + 2.0, -2), fov: 44, roll: .09 }), look: { name: 'backlitFire', subject: rank, sources: FIRES } },
  { at: 17.2, scene: 'hill', name: 'backlitFire: medium',
    cam: (t, k) => ({ pos: v(-3.3 + .35 * k, GY + 1.25, 3.9), look: mid(bram, maren), fov: 36 }), look: { name: 'backlitFire', subject: [bram, maren], sources: FIRES } },
  { at: 19.0, scene: 'hill', name: 'backlitFire: close-up',
    cam: (t, k) => ({ pos: facePos(maren, 2.6 - .3 * k, -.8, -.12), look: head(maren).add(v(0, -.1, 0)), fov: 30 }), look: { name: 'backlitFire', subject: maren, side: 'face', sources: FIRES } },
  { at: 20.8, scene: 'hill', name: 'Before: night as lit today', cam: nightCam, lookCheck: false },
  { at: 22.6, scene: 'hill', name: 'After: blueNight, the rank', cam: nightCam, look: { name: 'blueNight', subject: rank, sources: lamps } }, // the lanterns behind the rank: what the look's edge of light comes from
  { at: 25.0, scene: 'hill', name: 'blueNight: close-up',
    cam: (t, k) => ({ pos: facePos(guard, 2.25 - .2 * k, -1.4, .12), look: head(guard).add(v(0, -.08, 0)), fov: 30, roll: -.08 }), look: { name: 'blueNight', subject: guard, side: 'face', sources: lamps } },
  { at: 26.8, scene: 'hill', name: 'blueNight: low wide',
    cam: (t, k) => ({ pos: v(-1.8 + 1.1 * k, GY + .3, 6.9), look: v(0, GY + 1.45, -1), fov: 46 }), look: { name: 'blueNight', subject: rank, sources: lamps } },
  { at: 28.6, scene: 'hill', name: 'overcastBattle: into the fog',
    cam: (t, k) => ({ pos: v(1.5 - .3 * k, GY + .8, 12.6 - .8 * k), look: v(.3, GY + 1.45, 2), fov: 40 }), look: { name: 'overcastBattle', subject: bram, haze: { from: 3 } } },
  { at: 31.0, scene: 'hill', name: 'overcastBattle: medium',
    cam: (t, k) => ({ pos: v(.6 - .35 * k, GY + .9, -.3 - .3 * k), look: mid(maren, guard).add(v(0, .05, 0)), fov: 36 }), look: { name: 'overcastBattle', subject: [maren, guard] } },
  { at: 32.8, scene: 'hill', name: 'overcastBattle: close-up',
    cam: (t, k) => ({ pos: facePos(maren, 2.55 - .25 * k, -1.0, -.18), look: head(maren).add(v(0, -.08, 0)), fov: 30, roll: .06 }), look: { name: 'overcastBattle', subject: maren, side: 'face' } },
  { at: 34.6, scene: 'hill', name: 'neutral: close-up',
    cam: (t, k) => ({ pos: facePos(guard, 2.6 - .25 * k, -1.1, -.28), look: head(guard).add(v(0, -.08, 0)), fov: 30 }), look: { name: 'neutral', subject: guard, side: 'face' } },
  { at: 36.0, scene: 'hill', name: 'neutral: medium',
    cam: (t, k) => ({ pos: v(-2.0 + .45 * k, GY + .55, 5.3 - .3 * k), look: v(0, GY + 1.6, .3), fov: 36 }), look: { name: 'neutral', subject: group, side: 'face' } }, // the key on the side the faces are turned to: from the lens's left the queen's pale face was grey (0.24)
  { at: 37.4, scene: 'hill', name: 'neutral: wide',
    cam: (t, k) => ({ pos: v(4 + .6 * k, GY + 1.2 + .3 * k, 13 + 1.2 * k), look: v(0, GY + 4.2, -5), fov: 44 }), look: { name: 'neutral', subject: rank } },
  // natural, the default look: the scene says its time of day and its sources, the look adds the lens, the exposure and
  // a fill, and no light the scene does not have. One face, six settings, a close-up and a medium of each
  ...[['setDay', 'a plain day', { time: 'day' }], ['setOvercast', 'an overcast day', { time: 'overcast' }], ['setDusk', 'dusk', { time: 'dusk' }], ['setNight', 'a plain night', { time: 'night' }],
    ['setTorch', 'a night, one torch', { time: 'night', sources: [TORCH] }], ['setRoom', 'a room by a window', { time: 'interior', sources: [WINDOW] }]].flatMap(([scene, what, setting], i) => {
    const room = scene === 'setRoom', c = N0 + 4 * i;
    return [
      { at: c, scene, name: `natural: ${what}, close-up`, cam: (t, k) => ({ pos: facePos(bram, 2.5 - .2 * k, room ? .5 : -.85, .04), look: head(bram).add(v(0, -.08, 0)), fov: 30 }), look: { name: 'natural', subject: bram, ...setting } },
      { at: c + 2, scene, name: `natural: ${what}, medium`, cam: (t, k) => ({ pos: room ? v(22.9 - .2 * k, GY + 1.3, 24.2) : v(1.9 - .3 * k, GY + 1.25, 6.4), look: mid(bram, maren), fov: 36 }), look: { name: 'natural', subject: [bram, maren], ...setting } },
    ];
  }),
  // the user's case: a plain night with nothing behind the figures. Under blueNight the outlines glow and there is no
  // lamp (a look used where its staging is absent: shown on purpose, not counted by the check); then natural
  { at: 63.0, scene: 'nightCase', name: 'Before: a plain night under blueNight', cam: (t, k) => ({ pos: v(1.5 - .2 * k, GY + 1.3, 4.9), look: mid(bram, maren), fov: 34 }), look: () => ({ name: 'blueNight', subject: [bram, maren], ...(window.pilot?.lampCase ? { sources: lamps } : {}) }), lookCheck: false },
  { at: 65.2, scene: 'nightCase', name: 'After: the same night under natural', cam: (t, k) => ({ pos: v(1.5 - .2 * k, GY + 1.3, 4.9), look: mid(bram, maren), fov: 34 }), look: { name: 'natural', subject: [bram, maren], time: 'night' } },
  // natural over a film's own light: no time of day is named, so the light is what this film's light() sets (the plain
  // day of the first shot): its sun, sky, haze and exposure are kept; natural adds the lens and a weak fill
  { at: 67.4, scene: 'setOwn', name: 'natural: the film’s own light, close-up', cam: (t, k) => ({ pos: facePos(bram, 2.5 - .2 * k, -.85, .04), look: head(bram).add(v(0, -.08, 0)), fov: 30 }), look: { name: 'natural', subject: bram } },
  { at: 69.4, scene: 'setOwn', name: 'natural: the film’s own light, medium', cam: (t, k) => ({ pos: v(1.9 - .3 * k, GY + 1.25, 6.4), look: mid(bram, maren), fov: 36 }), look: { name: 'natural', subject: [bram, maren] } },
]);
const shotAt = t => shots.findLast(s => t >= s.at) ?? shots[0];
function light(sceneName, t) {
  const shot = shotAt(t); if (shot.look && rig.enabled && !rig.keeps?.(shot, t)) return; // the rig lights it (stage.onFrame); a shot under natural that names no time keeps this film's own light, set below
  rig.off();
  const dark = (t >= 20.8 && t < 28.6) || (t >= 51 && t < 59) || (t >= 63 && t < 67.4);
  if (!dark) applyLook(stage, DAY, { fogNear: 30, fogFar: 120 }); else applyLook(stage, NIGHT, { fogNear: 22, fogFar: 90 });
}

// ------------------------------------------------------------------ the label of each act: the look, and what it is held against
function overlay(ink, t) {
  const act = ACTS.findLast(a => t >= a.from); if (!act) return;
  const a = Math.min(1, (t - act.from) / .25, (act.to - t) / .2); if (a <= 0) return;
  ink.save(); ink.globalAlpha = Math.max(0, a);
  ink.textAlign = 'left'; ink.shadowColor = 'rgba(0,0,0,.9)'; ink.shadowBlur = 8; ink.shadowOffsetY = 1;
  const before = act.tag === 'before';
  if (act.tag) { // a badge, as Theater Mode draws for a label with a kind: red for a fault shown on purpose, green for its fix
    const words = before ? '✗  BEFORE  ·  the old light, shown on purpose' : '✓  AFTER  ·  the same shot under the look';
    ink.save(); ink.shadowBlur = 0; ink.shadowOffsetY = 0; ink.font = '800 19px Arial, sans-serif';
    ink.fillStyle = before ? '#b3261e' : '#1e7d3a'; ink.fillRect(40, 122, ink.measureText(words).width + 24, 30); ink.fillStyle = '#fff'; ink.fillText(words, 52, 143); ink.restore();
  }
  ink.font = '700 30px Georgia'; ink.fillStyle = before ? '#ffb4a8' : '#fff4dc'; ink.fillText(rig.enabled || before ? act.look : `${act.look} (looks off)`, 40, 86);
  ink.font = '500 15px Georgia'; ink.fillStyle = '#f0e6cc'; ink.fillText(act.note, 41, 110);
  ink.font = '500 12px Georgia'; ink.fillStyle = 'rgba(240,230,204,.72)'; ink.textAlign = 'right'; ink.fillText('L: looks off / on', 1240, 668);
  ink.restore();
}

// ------------------------------------------------------------------ sound: a quiet pad (sound is not what this test judges)
async function soundtrack() {
  const sr = 48000, ctx = new OfflineAudioContext(2, Math.ceil(story.duration * sr), sr), E = createEpicSound(ctx, { reverbSec: 1.4 });
  E.strings(0, 8.6, ['D3', 'A3', 'F#4'], { gain: .026 }); E.strings(8.6, 6.2, ['B2', 'F#3', 'D4'], { gain: .026 });
  E.strings(14.8, 6, ['A2', 'E3', 'C4'], { gain: .03, trem: .2 }); E.strings(20.8, 7.8, ['F2', 'C3', 'A3'], { gain: .026 });
  E.strings(28.6, 6, ['E2', 'B2', 'G3'], { gain: .026 }); E.strings(34.6, 4.4, ['D3', 'A3', 'F#4'], { gain: .026 });
  E.strings(39, 12, ['G2', 'D3', 'B3'], { gain: .024 }); E.strings(51, 12, ['E2', 'B2', 'G3'], { gain: .024 }); E.strings(63, 8.4, ['D3', 'A3', 'F#4'], { gain: .024 });
  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

const SETS = { hill: directAll, setDay: t => directSet(t, 'out'), setOvercast: t => directSet(t, 'out'), setDusk: t => directSet(t, 'out'), setNight: t => directSet(t, 'out'), setTorch: t => directSet(t, 'out', true), setRoom: t => directSet(t, 'room'), setOwn: t => directSet(t, 'out'), nightCase: t => directSet(t, 'out', false, true) };
// Theater Mode: every figure is drawn in a few calls (cineCompact.js). ?compact=0 draws the figures' own pieces; the checks' pages do too.
const compacted = compactCast(cast, { rig });
await D.mount({ shots, directors: SETS, reset: () => { torch.set(0); torch.stake.visible = false; }, light, grade: () => 'none', overlay, soundtrack, wavBase64 });

// ------------------------------------------------------------------ hooks for the checks
const P = window.pilot;
P.cast = cast; P.debug = { stage, cast, rig }; P.THREE = T; P.crowd = () => []; P.compact = Object.assign(compactPilot(), { cast: compacted }); P.watch = WATCH;
P.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration, look: typeof s.look === 'string' ? s.look : s.look?.name ?? null, lookCheck: s.lookCheck !== false }));
P.looks = LOOKS;
/** check-film-faces.mjs: frozen faces, blinks, the declared emotion and look of every beat, features that stand off the skin. */
if (script) {
  P.faceScript = script;
  const pixel = new Uint8Array(4);
  const sample = (x, y) => { const gl = stage.renderer.getContext(); gl.readPixels(Math.round((x * .5 + .5) * (gl.drawingBufferWidth - 1)), Math.round((y * .5 + .5) * (gl.drawingBufferHeight - 1)), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); return [pixel[0], pixel[1], pixel[2]]; };
  P.faceReport = (o = {}) => auditFaces({ script, renderFrame: t => P.renderFrame(t), camera: stage.camera, duration: story.duration, fps: story.fps, shotAt: t => shots.findLast(s => t >= s.at)?.at, sample, ...o });
}
/** check-film-look.mjs: the measured look of the frame just drawn (cineLook.js createLookProbe). */
P.lookProbe = createLookProbe({ stage, rig, cast, render: t => P.renderFrame(t) });
const SOLID_PASS = new Set([0, ...PLANTS].filter(x => x !== undefined));
const solidAt = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !SOLID_PASS.has(id); };
const shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
P.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 12, times } = {}) => {
  const found = [], box = new T.Box3(), m = new T.Box3(), s = new T.Vector3();
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (const t of ts) {
    P.renderFrame(t); scene.updateMatrixWorld(true);
    for (const a of cast) {
      box.makeEmpty();
      a.traverse(o => { if (o.isMesh && shown(o) && !o.material?.transparent) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box.union(m.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } });
      if (box.isEmpty()) continue;
      const b = box.clone().expandByVector(box.getSize(s).multiplyScalar(-.14)), lo = b.min, hi = b.max; let hit = null;
      for (const fx of [.3, .5, .7]) for (const fy of [.3, .55, .8]) for (const fz of [.3, .5, .7]) { const x = lo.x + (hi.x - lo.x) * fx, y = lo.y + (hi.y - lo.y) * fy, z = lo.z + (hi.z - lo.z) * fz; if (!hit && solidAt(x, y, z)) hit = [x, y, z].map(Math.floor); }
      if (hit) found.push({ what: a.name, through: `a block at ${hit}`, from: t, to: t });
    }
    const c = stage.camera.position; if (solidAt(c.x, c.y, c.z)) found.push({ what: 'the lens', through: `a block at ${[c.x, c.y, c.z].map(Math.floor)}`, from: t, to: t });
    await new Promise(r => setTimeout(r, 0));
  }
  return found;
};
