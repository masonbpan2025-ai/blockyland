import '../../../cineCanvas.js';
// The Age of Broken Blocks, episode 1 (Ashes of the Oath), clip 6: the feast in the East Garden, Bram's warning waved
// away, and Selene's entrance (story beats III.1-III.4). Built from its plan, clip06/ANNOTATED_STORY.md beside this file
// (PLAN §n below), the movie's ANNOTATED_COMMON.md (COMMON §n) and clip 4, whose layout, helpers and focus it follows
// (clip04.js is not touched). Never from the old episode (NOTES.md B-01).
//
// The East Garden is the world's own (the Citadel's place, offset 0): the lawn x 49..72, z -10..23 (top y 4), the
// fountain C0 (58.5, 8.5) whose rim is walkable at y 5 on r 4.95, the pavilion, the cherry trees, the colonnade at x 47
// (columns at z 8, 12, 20) which is the way in from the forum. The clip tiles the movie (NOTES B-08): it starts where
// clip 5 ends (Pell at sunset, the feast's music drifting up: the dance tune goes on from its bar 3, the narrator starts
// at once) and ends 1 s after Selene's look; clip 7 opens on the throne hall. No fade at either seam.
//
// What a frame does (PLAN §6.8): reset; light the scene; the copies; the bodies; the props they hold; faces; the lens.

import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { createLookRig } from '../../../cineLook.js';
import * as CS from '../../../cineCrowdShots.js';
import * as A from '../../../cineActing.js';
import { faceScript, EMOTIONS as FACE_EMOTIONS } from '../../../cineFaceAct.js';
import { expressionTrack } from '../../../claudeActors.js';
import { compactCast } from '../../../cineCompact.js';
import { sequence } from '../../../cineShots.js';
import { route } from '../../../cineGait.js';
import { createModelArmy } from '../../../cineArmy.js';
import * as SF from '../../../cineFigureSurface.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { poseFigure } from '../../../ironFigure.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { blockTex, blockMaterial } from '../../../claudeStage.js';
import { wavBase64 } from '../../../claudeSound.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mixClip, RECIPES } from './sound.js';
import * as K from './common.js';
import { throne } from '../../../brokenSetsGemini4.js';
import { BLOCKS } from '../../../../blocks.js';

const PI = Math.PI, FPS = K.FPS;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const V = (x, y, z) => new T.Vector3(x, y, z);
const yawFor = (dx, dz) => Math.atan2(-dx, -dz);
const NORTH = 0, SOUTH = PI, EAST = -PI / 2, WEST = PI / 2;
const FLOOR = 4, RIM_Y = 5, RIM_R = 4.95, DAIS = 7;
const C0 = { x: 58.5, z: 8.5 };
const onCircle = (bearing, r) => { const b = bearing * PI / 180; return { x: C0.x + r * Math.sin(b), z: C0.z - r * Math.cos(b) }; };

// ================================================================== the cut, the times, the words (PLAN §4, §6.1, §6.2)
// 1095 frames = 36.5 s, 20 shots (4 of them the transition, 225 frames). Every shot's start is a picture mark the sounds read (S_); every event is in E.

// The recordings (the voice manifest, 48 values a second). `n-young-king` and `bram-warn` are CHANGED lines (STORY.md,
// III.1 and III.2): until the sound agent records them anew (a manifest hash other than the old take's) their times are
// NEW, planned at about 2.6 English words a second; the old takes are not played in the draft mix.
const VOX = await fetch(`${import.meta.env?.BASE_URL ?? '/'}cinema-broken-g4/audio/manifest.json`).then(r => r.json()).catch(() => ({}));
// the takes the clip is timed to (the sound agent's ids; NOTES B-16, B-19): the Old Emperor's transition line, the young king's line, Bram's, Young Aurelian's answer (his own voice)
const TAKE = { old: 'n-old-emperor', nyk: 'n-young-king-2', warn: 'bram-warn-3', tom: 'k-tomorrow-2', sel: 'n-selene' };
const OLD_HASH = { 'n-young-king': 'd2bac7e9816e', 'bram-warn': 'db7e5a04c76f', 'k-tomorrow': VOX['k-tomorrow']?.hash }; // (k-tomorrow: its old take is the old emperor's voice: always NEW in this clip)
const NEW_PLAN = { 'n-old-emperor': { dur: 7.3, ph: [[.05, 1.95], [2.3, 4.6], [4.85, 7.15]] }, // 17 words, three phrases (1.9 s, 2.3 s, 2.3 s at 2.6 a second)
  'k-tomorrow': { dur: 3.19, ph: [[.02, .6], [1, 1.5], [1.62, 3.04]] }, // re-recorded in Young Aurelian's new voice (`young-emperor`, NOTES B-19) under a new id: the old take's timing is the plan until then
  'k-tomorrow-2': { dur: 2.8, ph: [[0, .13], [.44, 1.1], [1.25, 2.63]] }, 'n-young-king-2': { dur: 9.34, ph: [[.04, 3.04], [3.19, 4.54], [5.35, 6.52], [6.67, 8.02], [8.52, 9.02]] },
  'n-young-king': { dur: 7.3, ph: [[.05, 3.9], [4.2, 7.3]] } }; // 18 words, two sentences (3.85 s and 3.1 s at 2.6 a second, a pause between)
const isNew = id => !VOX[id] || VOX[id].hash === OLD_HASH[id];
const ID_TOMORROW = TAKE.tom; // the new id of the young emperor's take, when it exists
const synthEnv = (dur, ph) => Array.from({ length: Math.ceil(dur * 48) }, (_, i) => (ph.some(([a, b]) => i / 48 >= a && i / 48 < b) ? .6 : .02));
const takeOf = id => (isNew(id) && NEW_PLAN[id]) ? { duration: NEW_PLAN[id].dur, envelope: synthEnv(NEW_PLAN[id].dur, NEW_PLAN[id].ph), hash: 'planned' } : VOX[id];
const phrasesOf = id => { const env = takeOf(id)?.envelope; if (!env) return [[0, 1]]; const out = [];
  env.forEach((v, i) => { const s = i / 48; if (v > .1) { const last = out[out.length - 1]; if (last && s - last[1] < .12) last[1] = s + 1 / 48; else out.push([s, s + 1 / 48]); } }); const real = out.filter(p => p[1] - p[0] >= .1); return real.length ? real : out; };
const PH = { old: phrasesOf(TAKE.old), nyk: phrasesOf(TAKE.nyk), warn: phrasesOf(TAKE.warn), tom: phrasesOf(TAKE.tom), sel: phrasesOf('n-selene') };
const voiceEnd = (id, start, ph) => start + ph[ph.length - 1][1];

// The events (clip seconds). The picture's marks; the sounds read them (never a typed number in SOUND).
// III.0's length O: the Old Emperor's line to its end, 0.36 s, then the young king's line (the old clip begins at O);
// X: what the garden's opening shots grow by when the young king's line runs longer than the planned 7.3 s (the knee falls 1.9 s after it)
const NOLD = .30, f30 = x => Math.round(x * FPS);
export const O = Math.ceil((NOLD + takeOf(TAKE.old).duration + .13 - .30) * FPS) / FPS; // (the director wants the next line 0.12 s after the file end)
const X = Math.max(0, Math.ceil((.30 + PH.nyk[PH.nyk.length - 1][1] + 1.9 - 9.6) * FPS)) / FPS;
const _gaps = PH.old.slice(1).map((p, i) => [p[0] - PH.old[i][1], i + 1]), _thenIdx = _gaps.reduce((a, g) => g[0] > a[0] ? g : a, [0, 1])[1];
const T_THEN = NOLD + PH.old[_thenIdx][0];
const _k2 = PH.old.reduce((b, p, i) => i > _thenIdx && (b < 0 || p[0] - PH.old[i - 1][1] > PH.old[b][0] - PH.old[b - 1][1]) ? i : b, -1); // the longest pause after "Then": "and his son | took the throne"
const T_FUNERAL = f30(T_THEN - .3) / FPS, T_THRONE = f30(NOLD + (PH.old[_k2 - 1][1] + PH.old[_k2][0]) / 2) / FPS; // the funeral's cut in the pause before "Then"; the throne's in the pause before "took the throne" (B-20)
const E0 = {
  NYK: .30,                         // `n-young-king` starts (file start; the voice a little later)
  SLIP: 2.75,                       // the laurel slips over his right eye, just after "laurel"
  RUN0: 5.40, KNEE_DROP: 9.30, KNEE: 9.60,  // Bram's route starts (off screen); his knee is down at 9.30-9.60 and strikes the ground at 9.60
  WARN: 10.10, TOMORROW: 16.05,     // `bram-warn`, `k-tomorrow` (file starts)
  GLANCE: 10.55,                    // the emperor glances down at him once
  RIBS: 14.35,                      // "Glowing blue ribs!" (the loudest phrase, 4.25 s into the take): his hand comes up to his chest
  WAVE: [16.25, 17.20],             // the emperor's lazy wave over his shoulder
  SCROLL: 16.60, SMIRK: 17.75,      // Vesper lifts his scroll; he smirks over it
  RISE: [19.30, 20.90],             // Bram rises slowly, his face very still
  SELENE: 20.68,                    // `n-selene` starts (file start; its voice at SELENE + PH.sel[0][0])
  GATE: [20.60, 21.70],             // the garden gate swings open (the first word is at 20.97)
  PROC0: 20.90,                     // the procession sets out from the gate
  STOP: [23.40, 24.20],             // the music falters, the ring slows and stops, the court's heads turn
  STARE: 24.90,                     // the emperor stares: his mouth open
  END: 29.0,
};
const sh = v => (v >= 5 ? v + X : v) + O; // (every event from Bram's run on moves with the grown opening shots)
const shiftE = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? v.map(sh) : sh(v)]));
export const E = {
  ...shiftE(E0),
  // III.0: the Old Emperor's funeral and the laurel (picture marks the sounds read)
  NOLD,                             // `n-old-emperor` starts (file start)
  BELL: T_FUNERAL + .02,             // the bell tolls once, just after the cut to the funeral and "Then"
  BOW: T_THRONE + .7,               // the court bows to Young Aurelian on the throne, each at its own time (from here over about a second; B-20)
};
E.OLD_VOICE = [E.NOLD + PH.old[0][0], voiceEnd('n-old-emperor', E.NOLD, PH.old)];
E.NYK_VOICE = [E.NYK + PH.nyk[0][0], voiceEnd(TAKE.nyk, E.NYK, PH.nyk)];
E.WARN_VOICE = [E.WARN + PH.warn[0][0], voiceEnd(TAKE.warn, E.WARN, PH.warn)];
E.TOM_VOICE = [E.TOMORROW + PH.tom[0][0], voiceEnd('k-tomorrow', E.TOMORROW, PH.tom)];
E.SEL_VOICE = [E.SELENE + PH.sel[0][0], voiceEnd('n-selene', E.SELENE, PH.sel)];
E.LOOK = E.SELENE + PH.sel[PH.sel.length - 1][0]; // "She never laughed.": her eyes move from nothing to him

// the cut (PLAN §4): the transition's five shots are timed to the Old Emperor's take; the garden's A shots grow by X
const _A = [72, 63, 42, 48], _XF = f30(X), _Aext = _A.map((n, i) => n + Math.floor(_XF * n / 225) + 0), _Arest = _XF - (_Aext.reduce((a, b) => a + b, 0) - 225); _Aext[0] += _Arest;
const _mid = f30(T_FUNERAL / 2);
export const CUT = [
  // III.0 (NOTES B-16, B-17): the transition under the Old Emperor's line
  { id: 'prosperity', frames: _mid, scene: 'avenue', big: true },                                 // "For decades, the empire prospered.": the avenue rich and busy, banners high, from the south
  { id: 'streets', frames: f30(T_FUNERAL) - _mid, scene: 'avenue' },                              // ...the people of the avenue, from among them
  { id: 'funeral', frames: f30(T_THRONE) - f30(T_FUNERAL), scene: 'hall', big: true },           // "Then the old emperor passed away,": the Old Emperor on his bier, the court in mourning (sad faces), a bell
  { id: 'throne', frames: f30(O) - f30(T_THRONE), scene: 'hall' },                              // "and his son took the throne.": Young Aurelian on the throne, the laurel on his head, the sceptre as in cast.html; the court bows (B-20)
  { id: 'feastWide', frames: _Aext[0], scene: 'garden', big: true },
  { id: 'emperorDances', frames: _Aext[1], scene: 'garden' },
  { id: 'feastTable', frames: _Aext[2], scene: 'garden' },
  { id: 'ringDance', frames: _Aext[3], scene: 'garden' },
  { id: 'bramRuns', frames: 48, scene: 'garden' },              // III.2: Bram comes into the garden at a run
  { id: 'bramKneels', frames: 30, scene: 'garden' },            // the knee strikes the ground
  { id: 'warning', frames: 114, scene: 'garden' },              // "Majesty, horned shadow-raiders on the western wastes!"
  { id: 'blueRibs', frames: 57, scene: 'garden' },              // "Glowing blue ribs!"
  { id: 'wave', frames: 51, scene: 'garden' },                  // III.3: "Mm. Put them on..." the emperor waves it away over his shoulder
  { id: 'vesperSmirks', frames: 48, scene: 'garden' },          // "...Thursday's schedule.": Vesper smirks into his scroll
  { id: 'bramStill', frames: 42, scene: 'garden' },             // Bram on one knee a moment longer, then rises, his face very still
  { id: 'gateOpens', frames: 36, scene: 'garden' },             // III.4: the garden gate opens behind him on "Soon"
  { id: 'procession', frames: 51, scene: 'garden' },            // "the cold and stately Consort Selene": the procession comes in
  { id: 'danceStops', frames: 45, scene: 'garden', big: true }, // "entered": the music falters, the ring stops, the court stares
  { id: 'emperorStares', frames: 45, scene: 'garden' },         // "the court.": the emperor stares hardest, his laurel over one eye
  { id: 'seleneLooks', frames: 78, scene: 'garden' },           // "She never laughed.": she looks at him; her face does not change
];
export const SHOTS = sequence(0, CUT, { fps: FPS });
const AT = Object.fromEntries(SHOTS.map(s => [s.id, s.at])), END = Object.fromEntries(SHOTS.map((s, i) => [s.id, SHOTS[i + 1]?.at ?? SHOTS.end]));
const CUT_TIMES = SHOTS.slice(1).map(s => s.at);
const SHOT_OF = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const S_ = Object.fromEntries(SHOTS.map((s, i) => [s.id, [s.at, SHOTS[i + 1]?.at ?? SHOTS.end]]));

export const LINES = [
  { id: TAKE.old, start: E.NOLD, who: 'narrator', new: isNew(TAKE.old), en: 'For decades, the empire prospered. Then the old emperor passed away, and his son took the throne.', zh: '数十年间，帝国繁荣昌盛。后来，老皇帝驾崩，他的儿子继承了皇位。' },
  { id: TAKE.nyk, start: E.NYK, who: 'narrator', new: isNew(TAKE.nyk), en: 'Young Aurelian had worn the laurel for only a season. He preferred feasts and toga dances to war.', zh: '年轻的周幽王戴上桂冠才不过一季，比起治国，他更爱宴会和长袍舞。' },
  { id: TAKE.warn, start: E.WARN, face: 'bram', who: 'bram', new: isNew(TAKE.warn), en: 'Majesty, horned shadow-raiders on the western wastes! Glowing blue ribs!', zh: '陛下，西方荒原出现了长角的暗影袭击者！胸口还发着蓝光！' },
  { id: ID_TOMORROW, start: E.TOMORROW, face: 'emperor', who: 'young-emperor', new: isNew(ID_TOMORROW), en: "Mm. Put them on Thursday's schedule.", zh: '嗯……排到星期四的日程里吧。' },
  { id: 'n-selene', start: E.SELENE, who: 'narrator', en: 'Soon, the cold and stately Consort Selene entered the court. She never laughed.', zh: '不久，冷艳高贵的褒姒来到宫廷。她从未笑过一次。' },
];

// no fade at either seam (film/README.md, "Making a movie clip by clip"; PLAN D1)
const story = { id: 'broken-blocks-1-clip06', title: '花园宴舞', englishTitle: 'The Feast and the Warning',
  noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, duration: E.END, fps: FPS, posterTime: 27.4 + O, lines: LINES, labels: [],
  draftManifest: { ...VOX, ...Object.fromEntries(Object.keys(NEW_PLAN).filter(isNew).map(id => [id, takeOf(id)])) } };

// ================================================================== the world (COMMON §1) and its light (PLAN §3.3)
const W = await K.buildWorld({ gameLand: true, places: ['citadel'] });
const { stage } = W, { scene } = stage;
stage.groundPlane.material.color.set(0x5d7a3e);
stage.camera.far = 700; stage.camera.updateProjectionMatrix();
K.applyLight(stage, K.LIGHT_III, 'garden');
const rig = createLookRig(stage, { default: 'natural' });
K.gameLook(stage); // (the game's sky, fog and shader passes: guideline 15; one shared call)

// ------------------------------------------------------------------ the set pieces (PLAN §3.8; INVENTIONS I-210..I-214)
const tex = {}; for (const n of ['oak_planks', 'white_wool', 'oak_log', 'cake_side', 'cake_top', 'melon_side', 'melon_top', 'iron_bars', 'gold_block', 'spruce_planks', 'dark_oak_planks']) tex[n] = await blockTex(n + '.png');
const MATS = {}, mat = n => (MATS[n] ??= blockMaterial(tex[n]));
/** one mesh a material for a built group (a draw each, not one for every box: the draw budget, PLAN §3.10) */
function bake(group) {
  group.updateMatrixWorld(true); const inv = group.matrixWorld.clone().invert(), by = new Map(), meshes = [];
  group.traverse(o => { if (o.isMesh && !o.isInstancedMesh) meshes.push(o); });
  for (const o of meshes) { const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(inv.clone().multiply(o.matrixWorld));
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push([o, g]); }
  for (const [m, list] of by) { const merged = list.length > 1 ? mergeGeometries(list.map(x => x[1])) : null; if (!merged) continue;
    for (const [o] of list) o.parent.remove(o); const mesh = new T.Mesh(merged, m); mesh.castShadow = mesh.receiveShadow = true; group.add(mesh); }
  return group; }
const box = (g, w, h, d, m, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const item = async (name, len) => { const o = await createMinecraftSword(null, name, { length: len, depth: .02 }); o.updateMatrixWorld(true);
  const g = new T.Group(); g.add(o); o.position.sub(new T.Box3().setFromObject(o).getCenter(V(0, 0, 0))); o.traverse(m => { if (m.isMesh) m.castShadow = false; }); return g; };
/** a long table of the game's oak planks with a white runner, its food on it (I-210): the game's cake block, a melon, and the items as pictures */
async function feastTable(x0, x1, z0, z1, flip = 1) {
  const g = new T.Group(); scene.add(g); const w = x1 - x0, l = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, top = 4.86;
  box(g, w, .08, l, mat('oak_planks'), cx, top, cz); box(g, w * .62, .012, l - .2, mat('white_wool'), cx, top + .046, cz);
  for (const dx of [-1, 1]) for (const dz of [-1, 1]) box(g, .12, .86, .12, mat('oak_log'), cx + dx * (w / 2 - .1), 4.43, cz + dz * (l / 2 - .12));
  const y0 = top + .052, list = [['cake', 0], ['melon_slice', 1], ['golden_apple', 2], ['cooked_beef', 3], ['cooked_chicken', 4], ['golden_apple', 5], ['cooked_porkchop', 6], ['melon_slice', 7], ['cake', 8]];
  const n = Math.floor((l - .6) / .62); let k = 0;
  for (let i = 0; i < n; i++) { const [name] = list[(i + (flip > 0 ? 0 : 3)) % list.length], z = z0 + .45 + i * (l - .9) / Math.max(1, n - 1), x = cx + (i % 2 ? .1 : -.1);
    if (name === 'cake') { box(g, .5, .22, .5, mat('cake_side'), x, y0 + .11, z); box(g, .46, .012, .46, mat('cake_top'), x, y0 + .226, z); }
    else if (name === 'melon_slice' && i % 4 === 1) box(g, .42, .36, .42, mat('melon_side'), x, y0 + .18, z);
    else { const it = await item(name, .34); it.rotation.x = -PI / 2 + .45; it.rotation.y = flip > 0 ? WEST : EAST; it.position.set(x, y0 + .04, z); g.add(it);
      if (name === 'golden_apple') { const it2 = await item(name, .3); it2.rotation.x = -PI / 2 + .3; it2.rotation.z = .8; it2.position.set(x + .05, y0 + .09, z + .08); g.add(it2); } }
    k++; }
  return bake(g); }
const T1 = await feastTable(70.0, 71.0, 3.5, 12.0, 1), T2 = await feastTable(49.0, 50.0, 2.0, 7.0, -1);
/** the garden gate (I-211): two leaves of dark oak with gilded bars, hung on the colonnade's span (the columns at z 8 and 12: the opening z 9..12), swinging into the garden */
const GATE = new T.Group(); scene.add(GATE);
const LEAVES = [9.0, 12.0].map((hz, k) => { const pivot = new T.Group(), g = new T.Group(), s = k ? -1 : 1, wd = 1.5;
  pivot.position.set(47.5, FLOOR, hz); pivot.add(g);
  box(g, .1, 3.0, .12, mat('dark_oak_planks'), 0, 1.5, s * .06); box(g, .1, 3.0, .12, mat('dark_oak_planks'), 0, 1.5, s * (wd - .06));
  // (2026-12-11, flicker fix: the three rails were as thick as the posts (.1), their sides in the posts' planes where they cross: the scout's FLICKER on the gate, 34-41 s; now .098 thick and 2 cm short at each end: inside the posts, their ends off the posts' faces)
  box(g, .098, .14, wd - .02, mat('gold_block'), 0, 2.95, s * wd / 2); box(g, .098, .12, wd - .02, mat('dark_oak_planks'), 0, .1, s * wd / 2); box(g, .098, .1, wd - .02, mat('dark_oak_planks'), 0, 1.5, s * wd / 2);
  for (let i = 1; i < 7; i++) box(g, .06, 2.8, .06, mat('iron_bars'), 0, 1.5, s * (.1 + i * (wd - .2) / 7));
  for (const z of [.06, wd - .06]) box(g, .16, .18, .16, mat('gold_block'), 0, 3.08, s * z);
  bake(g); GATE.add(pivot); return { pivot, s }; });
const gateAngle = t => smooth(E.GATE[0], E.GATE[1], t) * (PI * .5); // open to 90 degrees, into the garden (east)
function gateFrame(t) { const a = gateAngle(t); for (const { pivot, s } of LEAVES) pivot.rotation.y = s * a; }

// ------------------------------------------------------------------ the opening's set pieces (INVENTIONS I-220..I-223)
const BIER_TOP = 4.55, BIER_AT = { x: 29.5, z: 11.05 };
/** the Old Emperor's bier (I-220): dark oak planks on four gilded posts, a black drape hung over its sides; the throne hall's forum, before the tribute step */
const BIER = new T.Group(); scene.add(BIER);
{ const black = new T.MeshStandardMaterial({ color: 0x17151c, roughness: .95 });
  box(BIER, 1.1, .16, 2.7, mat('dark_oak_planks'), BIER_AT.x, BIER_TOP - .08, BIER_AT.z);
  for (const dx of [-1, 1]) for (const dz of [-1, 1]) box(BIER, .14, .42, .14, mat('gold_block'), BIER_AT.x + dx * .5, 4.21, BIER_AT.z + dz * 1.28);
  box(BIER, .08, .5, 2.74, black, BIER_AT.x - .6, BIER_TOP - .3, BIER_AT.z); box(BIER, .08, .5, 2.74, black, BIER_AT.x + .6, BIER_TOP - .3, BIER_AT.z); box(BIER, 1.28, .5, .08, black, BIER_AT.x, BIER_TOP - .3, BIER_AT.z + 1.38);
  bake(BIER); }
// the banners over the avenue (clip 4's I-196, as clip 4 builds them) and two lowered at the bier (I-221)
const BANNER_AT = [[25.45, 36.25], [33.55, 36.25], [25.45, 46.25], [33.55, 46.25], [25.45, 58.75], [33.55, 58.75], [25.45, 71.25], [33.55, 71.25]];
const BANNERS = BANNER_AT.map(([x, z]) => K.poleFlag(scene, 'citadel', [x, FLOOR, z], { yaw: 0, h: 6.5, w: 1.6 }));
const LOWERED = [[26.6, 13.6], [32.4, 13.6]].map(([x, z]) => K.poleFlag(scene, 'citadel', [x, FLOOR, z], { yaw: 0, h: 3.0, w: 1.0 }));

// ------------------------------------------------------------------ the cast (COMMON §3; CONTINUITY §4)
const mf = (id, k, name) => K.makeFigure(id, k, { name });
const oldEmp = await mf('oldEmperor', null, 'oldEmp'); // the Old Emperor's own cast figure (CONTINUITY 4.1), in his son's regalia: the laurel and sceptre are his props
const emperor = await mf('emperor', null, 'emperor'), vesper = await mf('vesper', null, 'vesper'), bram = await mf('bram', null, 'bram'), selene = await mf('consort', null, 'selene'); K.robeWalking(selene); // (her bell skirt walks with robeWalk: guideline 16)
const lute = await mf('courtier', 1, 'lute'), pipe = await mf('courtier', 3, 'pipe'), drum = await mf('courtier', 4, 'drum');
const att = [await mf('courtier', 0, 'att0'), await mf('courtier', 5, 'att1')];
const guards = [await K.makeFigure('guardSword', null, { faces: false, name: 'pg0' }), await K.makeFigure('guardSword', null, { faces: false, name: 'pg1' })];
const hide = p => { if (p) p.visible = false; };
// Bram rides unarmed here (PLAN D26): his sword and shield are the siege's
for (const [k, p] of Object.entries(bram.props ?? {})) if (/sword|shield|weapon|blade/i.test(k)) hide(p);
// the dust of three days on his armour and his cape (PLAN D9; no new cast look: a 12% tan on this clip's copy of the materials)
const DUST_TINT = new T.Color(0xb89c6c);
bram.traverse(m => { if (m.isMesh && m.material?.color) { m.material = m.material.clone(); m.material.color.lerp(DUST_TINT, .14); } });
const SCEPTRE = emperor.props.sceptre; if (SCEPTRE) SCEPTRE.userData.compact = false;
const CROWN = emperor.props.crown; if (CROWN) CROWN.userData.compact = false;
const CROWN0 = CROWN ? { p: CROWN.position.clone(), r: CROWN.rotation.clone() } : null;
const OLD_CROWN = oldEmp.props.crown; if (OLD_CROWN) OLD_CROWN.userData.compact = false;
const THRONE = throne(scene); THRONE.position.set(29.5, DAIS, 2.0); THRONE.rotation.y = PI; THRONE.visible = false;
{ const rough = m => { if (!m?.isMeshStandardMaterial || m.roughness >= .62) return m; const c = m.clone(); c.roughness = .62; return c; };
  THRONE.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(rough) : rough(o.material); }); }
const _sq = new T.Quaternion(), _spq = new T.Quaternion();
/** The sceptre stands in his fist head up, as cast.html holds it, whatever the wrist does (k: 0 as the pose has it, 1 upright). NOTES B-20; check-film-grips --only=upright */
function sceptreUp(k) { if (!SCEPTRE || k <= 0) return; SCEPTRE.parent.updateWorldMatrix(true, false); SCEPTRE.parent.getWorldQuaternion(_spq); _sq.copy(_spq).invert(); SCEPTRE.quaternion.slerp(_sq, Math.min(1, k)); SCEPTRE.updateMatrixWorld(true); }
// the five mourners nearest the lens are full figures (their faces act: the copies' painted faces are fixed to the template's smile, so the copies' heads are bowed);
// two are the attendants (att0, att1: courtiers, back in the garden at O), three more are only here
const mourners = [att[0], att[1], await mf('courtier', 1, 'mn2'), await mf('courtier', 2, 'mn3'), await mf('courtier', 4, 'mn4')];
const people = [emperor, oldEmp, vesper, bram, selene, lute, pipe, drum, ...att, ...guards, ...mourners.slice(2)];

// ------------------------------------------------------------------ the copies (COMMON §3.5; INVENTIONS I-212)
const COURT_TPL = [];
for (const k of [0, 1, 2, 4, 5]) { const tpl = await K.makeFigure('courtier', k, { faces: false, name: `courtTemplate${k}` }); K.slimJoints(tpl); poseFigure(tpl, {}); tpl.updateMatrixWorld(true); COURT_TPL.push(tpl); } // (2026-12-11: slimJoints, the knees' coplanar sides)
// (cineArmy paints only fierce/stern/fear/dead/shock/angry/grim/pain: `sad`, `cry` and `worried` fell back to `stern`, a smile, at the funeral: B-20.
//  So the mourners use three of the painted variants, re-set here to the face kit's grieving faces: `pain` sad (brows up in the middle, the mouth down), `grim` solemn, `angry` crying)
const COURT_FACES = { ...EXPRESSIONS, stern: { smile: .45, happy: .25, browY: -.2, eyeOpen: .95 }, fierce: EXPRESSIONS.joy,
  pained: { browTilt: -1, browY: .5, eyeOpen: .7, gazeY: .5, smile: -1, mouthOpen: 0, teeth: 0, blush: 0, tears: .55 }, determined: { browTilt: -.6, browY: .3, eyeOpen: .85, gazeY: .4, smile: -.7, mouthOpen: 0, teeth: 0, blush: 0, tears: 0 },
  angry: { browTilt: -1, browY: .6, eyeOpen: .35, gazeY: .5, smile: -1, mouthOpen: 0, teeth: 0, blush: .2, tears: 1 } }; // (closed frowns: an open mouth with teeth reads as a laugh at this size)
const COURT_ARMY = SF.createSurfacedArmy(scene, createModelArmy, { n: 40, figures: COURT_TPL.map(t => () => t), faceSets: COURT_FACES, expressions: ['shock', 'pain', 'grim', 'angry'], weapon: null });
let LAST_COPIES = []; { const draw0 = COURT_ARMY.army.draw; COURT_ARMY.army.draw = list => { LAST_COPIES = list; draw0(list); }; } // (check-film-solids reads what was drawn)
for (const t of COURT_TPL) t.visible = false;
// the ring (I-212): 14 dancers at r 7.6, turning anticlockwise, each its own dance; the court at the tables
const RING_N = 14, RING_R = 7.6, RING_B0 = [4, 26, 48, 70, 196, 214, 232, 250, 268, 286, 304, 322, 340, 358]; // none in 87..193 degrees: Bram's run and kneel are there (the ring turns 2.5 degrees a second)
const RING_SPEED = 2.5; // degrees a second, anticlockwise
const ringSlow = t => 1 - smooth(E.STOP[0], E.STOP[1] + .4, t);
const ringTurned = t => { let a = 0; const dt = 1 / 30; for (let s = O; s < t; s += dt) a += RING_SPEED * ringSlow(s) * dt; return a; };
const _turnCache = new Map(); const turnedAt = t => { const k = Math.round(t * 30); let v = _turnCache.get(k); if (v === undefined) { v = ringTurned(k / 30); _turnCache.set(k, v); } return v; };
const TABLERS = [[69.3, 4.8, WEST + PI], [69.3, 6.2, WEST + PI], [69.3, 8.0, WEST + PI], [69.3, 9.6, WEST + PI], [69.3, 10.9, WEST + PI], [50.9, 3.0, EAST + PI], [50.9, 5.0, EAST + PI], [50.9, 6.3, EAST + PI]]
  .map(([x, z, yaw], i) => ({ x, z, yaw: yaw + (i % 2 ? .2 : -.2), seed: 40 + i }));

// ================================================================== the director, the bodies (PLAN §3.5, §3.6)
const D = await createDirector({ story, stage, cast: people, audioDir: 'cinema-broken-g4' });
K.keepHeldClear(stage, people); // (2026-12-11, HELD fix: pg1's sword in the quartz pillar at 34.6 and 36.3 s; what a figure holds is turned out of a wall, common.js keepHeldClear, I-263)
const headOf = (fig, up = .32) => { fig.updateMatrixWorld(true); return fig.head.localToWorld(V(0, up, 0)); };
const REST = A.POSES.restStand, HERO = A.POSES.heroStand;
const armR = (fig, base, toward, extend) => A.reach(fig, base, { side: 'R', toward, extend });
const armL = (fig, base, toward, extend) => A.reach(fig, base, { side: 'L', toward, extend });
const noArm = (p, side) => { const o = { ...p }; delete o['arm' + side]; delete o['elbow' + side]; delete o['wrist' + side]; return o; };
const noArms = p => noArm(noArm(p, 'R'), 'L');
const upper = p => { const { footL, footR, hips, x, z, yaw, ...rest } = p; return rest; };
const play = (fig, mark, p, t, extra) => { const r = A.resolve(fig, mark, p); D.act(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
const armMix = (a, b, k) => Object.fromEntries(Object.keys(b).map(key => [key, Array.isArray(b[key]) ? b[key].map((x, i) => lerp(a[key]?.[i] ?? x, x, k)) : lerp(a[key] ?? b[key], b[key], k)]));
const mk = (x, z, yaw) => ({ x, z, yaw });
const at3 = (w, y, dy = 0) => V(w.x, y + dy, w.z);

// ---- the emperor dances on the fountain's rim (PLAN D5; I-213): clockwise, from the north-east round to the east by the
// knee; on the spot before Bram (two spins, an eye on him once); on, away from him, to the west by the stare; he halts on
// "entered", turns to her and stares
// the rim bearing (degrees, clockwise from north): a steady dance from the north-east round to the east by the knee, on the spot, then on to the west by the stop
const EMP_B = t => { if (t < E.KNEE) return -21 + (75 + 21) * (Math.max(0, t - O) / (E.KNEE - O)); if (t < E.TOMORROW) return 75 + 9 * smooth(E.KNEE, E.TOMORROW, t); return 84 + (258 - 84) * empEase((t - E.TOMORROW) / (E.STOP[0] + EMP_SETTLE - E.TOMORROW)); };
// (the last 5 degrees of the rim are danced, not slid: the bearing eases out over its last 0.8 s and comes to rest at 258
//  EMP_SETTLE after the stop, while the steps still fade (`dance`, 0.5 s). It ran on for 0.8 s after the steps ended, and
//  check-film-motion found him sliding at 0.7 m/s (2026-12-10). The same last spot, reached the same way as before.)
const EMP_SETTLE = .4, empEase = u => { u = clamp(u, 0, 1); const u0 = 1 - .8 / (E.STOP[0] + EMP_SETTLE - E.TOMORROW), k = 2 / (1 + u0);
  return u <= u0 ? k * u : k * u0 + k * (u - u0) - k * (u - u0) ** 2 / (2 * (1 - u0)); };
const EMP_ON_SPOT = t => t >= E.KNEE && t < E.TOMORROW, EMP_STOPPED = t => t >= E.STOP[0] + .5;
const empAt = t => { const p = onCircle(EMP_B(t), RIM_R); return V(p.x, RIM_Y, p.z); };
const onSpotT = t => clamp(t - E.KNEE, 0, E.TOMORROW - E.KNEE);
const EM_SPINS = [[11.3 + O + X, 12.3 + O + X], [13.4 + O + X, 14.4 + O + X]]; // two spins while he dances on the spot before Bram
const spinOf = t => { let s = 0; for (const [a, b] of EM_SPINS) s += smooth(a, b, t) * 2 * PI; return s; };
const EM0 = A.addPose(REST, { headPitch: .02, headYaw: 0, lean: -.04, spine: -.02 });
const idleEmperor = A.idle(31, { base: EM0, energy: .1, kinds: ['glance'] });
const EM_UP = armR(emperor, EM0, [.15, 1, .3], .95), EM_OUT = armL(emperor, EM0, [-.9, .35, .15], .95), EM_FLAP = armL(emperor, EM0, [-.7, .8, .1], .95);
const EM_WAVE_A = armL(emperor, EM0, [-.25, .85, -.5], .8), EM_WAVE_B = armL(emperor, EM0, [-.45, .75, -.35], .72), EM_LAZY = armL(emperor, EM0, [-.2, -.9, .2], .98);
const waveK = t => smooth(E.WAVE[0], E.WAVE[0] + .35, t) * (1 - smooth(E.WAVE[1] - .3, E.WAVE[1], t));
const BEAT = .5; // the dance's beat: 2 a second (the tune's dotted beat is 0.575 s: the picture's skip is its own)
function crownFrame(t) { if (!CROWN || t < O) return; const k = smooth(E.SLIP, E.SLIP + .2, t); CROWN.position.copy(CROWN0.p); CROWN.rotation.copy(CROWN0.r); CROWN.position.y -= .09 * k; CROWN.rotation.z += -.55 * k; CROWN.rotation.x += .3 * k; }
const FACE_SIGN = 1;
function emperorFrame(t) {
  const b = EMP_B(t), p = onCircle(b, RIM_R), tan = yawFor(Math.cos(b * PI / 180), Math.sin(b * PI / 180)); // clockwise: facing along the rim
  const skip = Math.abs(Math.sin(t * PI / BEAT)), hop = .05 * skip * (EMP_STOPPED(t) ? 0 : 1), swayT = Math.sin(t * PI / BEAT * .5);
  const turnTo = smooth(E.STOP[0] + .1, E.STOP[0] + .9, t), spin = spinOf(t);
  const yaw = EMP_STOPPED(t) ? lerp(tan, yawFor(49.6 - p.x, 10.5 - p.z), turnTo) : tan + (EMP_ON_SPOT(t) ? -.9 * smooth(E.KNEE + .2, E.KNEE + 1, t) * (1 - smooth(E.TOMORROW - .6, E.TOMORROW, t)) : 0) + spin;
  const dance = 1 - smooth(E.STOP[0], E.STOP[0] + .5, t);
  const w = { x: p.x, z: p.z, yaw, phase: (RIM_R * b * PI / 180 / .55 + onSpotT(t) * 1.6) * PI, stride: (EMP_ON_SPOT(t) ? .3 : .5) * dance, run: 0, speed: 1 * dance, moving: dance > .05 };
  const id = idleEmperor(t), flap = Math.sin(t * PI / BEAT), wave = waveK(t), wv = Math.sin((t - E.WAVE[0]) * 14) * .5 + .5;
  const stare = smooth(E.STOP[0] + .2, E.STARE, t);
  let armRk = EM_UP;
  if (EMP_STOPPED(t)) armRk = armMix(EM_UP, armR(emperor, EM0, [.1, -.5, .6], .55), stare);
  let armLk = armMix(EM_OUT, EM_FLAP, .5 + .5 * flap);
  if (wave > 0) armLk = armMix(armLk, armMix(EM_WAVE_A, EM_WAVE_B, wv), wave);
  if (EMP_STOPPED(t)) armLk = armMix(armLk, EM_LAZY, stare);
  const dTilt = (1 - stare) * dance;
  const faceLens = smooth(E.TOM_VOICE[0] - .35, E.TOM_VOICE[0] - .05, t) * (1 - smooth(E.TOM_VOICE[1] - .6, E.TOM_VOICE[1], t)), dYaw = Math.atan2(Math.sin(yawFor(-.3, 5.1) - yaw), Math.cos(yawFor(-.3, 5.1) - yaw));
  const pose = { ...noArms(upper(id)), ...armRk, ...armLk, twist: .35 * swayT * dTilt, lean: -.04 + .05 * flap * dTilt - .08 * stare, headRoll: -.08 * swayT * dTilt, headPitch: (id.headPitch ?? 0) + .06 * stare, headYaw: (id.headYaw ?? 0) + FACE_SIGN * clamp(dYaw, -1.1, 1.1) * faceLens, y: RIM_Y + hop };
  D.act(emperor, w, t, pose); sceptreUp(smooth(E.STOP[0] - .1, E.STOP[0] + .3, t));
}
// ---- III.0 (NOTES B-20): Young Aurelian at his father's bier, grieving, the sceptre upright in his right hand as in cast.html (no wrist
// is set on that arm, so the figure's own carry keeps it head up: ironFigure.js carryHeld); then on the throne in the throne hall, the
// laurel on his head, the sceptre as before, the court bowing to him (I-224)
const YA_AT = mk(28.4, 10.2, EAST), YA0 = A.addPose(REST, { headPitch: .25, lean: .02 });
const YA_L = armL(emperor, YA0, [-.05, -1, .25], .95);
const THRONE_AT = mk(29.5, 2.05, SOUTH), SEAT = { sit: true, seat: DAIS + .54, y: DAIS };
const YS0 = A.addPose(REST, { headPitch: -.05, lean: -.05, spine: -.02 }), YS_L = armL(emperor, YS0, [.15, -.7, .5], .8);
function youngFrame(t) {
  if (t < S_.throne[0] - 1e-6) { CROWN.visible = false; play(emperor, YA_AT, { ...noArm(upper(A.idle(31, { base: YA0, energy: .04, kinds: ['glance'] })(t)), 'R'), ...YA_L, headPitch: .38 }, t, { y: FLOOR }); return; }
  CROWN.visible = true; // (the laurel on his head)
  play(emperor, THRONE_AT, { ...noArm(upper(A.idle(32, { base: YS0, energy: .04, kinds: ['glance'] })(t)), 'R'), ...YS_L }, t, SEAT);
}
const OLD_ARMS = { ...armL(oldEmp, REST, [.2, -.5, .6], .6) }; // (F-06: the left hand on his chest; the right holds the sceptre along his side)
function oldEmperorFrame(t) { const on = t >= S_.funeral[0] - 1e-6 && t < S_.throne[0] - 1e-6; oldEmp.visible = on; if (!on) return;
  D.act(oldEmp, { x: BIER_AT.x, z: BIER_AT.z, yaw: PI, phase: 0, stride: 0, run: 0, speed: 0, moving: false }, t, { ...noArms(REST), ...OLD_ARMS, lie: 'back', y: BIER_TOP }); }
const GUARD_AT = [mk(27.9, 6.7, SOUTH), mk(31.1, 6.7, SOUTH)];
const empFollow = t => A.follow(emperor, t < O ? youngFrame : emperorFrame, t, { parts: [emperor.props.cape].filter(Boolean), gain: 1.2 });

// ---- Bram (PLAN D9-D12, D16): the run from the south lawn (5.6 m/s), the knee, the warning, the slow rise
const K_AT = mk(64.7, 8.5, yawFor(63.2 - 64.7, 7.2 - 8.5)), BRAM_PTS = [[62.6, 28.0], [63.2, 16.0], [64.4, 10.2]], RUN_SPEED = 5.6;
const _bk = []; { let t = E.RUN0; _bk.push([t, ...BRAM_PTS[0], { yaw: NORTH }]); for (let i = 1; i < BRAM_PTS.length; i++) { const [ax, az] = BRAM_PTS[i - 1], [bx, bz] = BRAM_PTS[i]; t += Math.hypot(bx - ax, bz - az) / RUN_SPEED; _bk.push([t, bx, bz]); }
  _bk.push([E.KNEE_DROP + .05, K_AT.x, K_AT.z, { yaw: WEST }]); }
const BRAM_ROUTE = route(_bk, { leg: .85, accel: .3, turnTime: .25 });
const BR0 = A.addPose(HERO, { headYaw: 0, headPitch: .04, twist: .05 }), idleBram = A.idle(51, { base: BR0, energy: .05, kinds: ['adjust'] });
const KNEEL = A.addPose(A.POSES.kneelBeside, { headPitch: .3, headYaw: .45, lean: -.18, spine: -.08, twist: -.1, tilt: -.06, headRoll: -.07 } /* a delta on kneelBeside (lean .3, spine .12, head up .34): upright, the head level, the face to the lens */);
const KN_ARMS = { ...armL(bram, KNEEL, [.3, -.55, .75], .55), ...armR(bram, KNEEL, [.25, -.8, .5], .75) };
const KN_RIBS = armR(bram, KNEEL, [-.1, .25, 1], .6); // his right hand comes off his knee in a short gesture at his own chest
const kneelK = t => smooth(E.KNEE_DROP, E.KNEE, t) * (1 - smooth(E.RISE[0], E.RISE[1], t));
const ribsK = t => smooth(E.RIBS - .3, E.RIBS, t) * (1 - smooth(E.RIBS + .8, E.RIBS + 1.2, t));
function bramPlace(t) {
  if (t < E.KNEE_DROP - .1) { const w = BRAM_ROUTE(t), rs = A.runStyle(w, { carry: 'pump' }); D.act(bram, w, t, { ...rs, y: FLOOR, stride: undefined }); return; }
  const k = kneelK(t), breath = .02 * Math.sin(t * 7), id = upper(idleBram(t));
  const stand = { ...noArms(id), ...armL(bram, BR0, [.1, -.95, .2], .98), ...armR(bram, BR0, [-.1, -.95, .2], .98) };
  let q = A.blendPose(stand, { ...noArms(KNEEL), ...KN_ARMS }, k, bram);
  const rb = ribsK(t); if (rb > 0) q = { ...q, ...armMix(KN_ARMS, KN_RIBS, rb) };
  const heave = (1 - smooth(E.WARN + 5.5, E.WARN + 7, t)) * breath; // out of breath through the warning
  const still = smooth(E.TOM_VOICE[1], E.TOM_VOICE[1] + .3, t); // after the answer: his face and body stop
  play(bram, K_AT, { ...q, lean: (q.lean ?? 0) + heave * (1 - still), headPitch: (q.headPitch ?? 0) - .04 * smooth(E.WARN - .3, E.WARN, t) * (1 - smooth(E.TOMORROW, E.TOMORROW + .6, t)) * k + .35 * smooth(E.TOMORROW_END ?? E.TOM_VOICE[1], E.TOM_VOICE[1] + .5, t) * k }, t, { y: FLOOR });
}
const bramFrame = t => A.follow(bram, bramPlace, t, { parts: [bram.props.cape].filter(Boolean), gain: 1.1 });

// ---- Vesper behind the pavilion's south-west pillar (PLAN D17): the scroll to his chin, the smirk
const VESPER_AT = mk(54.5, -2.2, -2.78);
const VE0 = A.addPose(REST, { headYaw: 0, headPitch: .04, lean: .03, twist: .08 }), idleVesper = A.idle(33, { base: VE0, energy: .06, kinds: ['glance'] });
const VE_SCROLL = armR(vesper, VE0, [-.05, .55, 1.0], .5), VE_DOWN = armR(vesper, VE0, [.1, -.4, .8], .45);
function vesperFrame(t) { const k = smooth(E.SCROLL, E.SCROLL + .4, t) * (1 - smooth(E.RISE[0] + .6, E.RISE[0] + 1.2, t)), p = upper(idleVesper(t)); play(vesper, VESPER_AT, { ...noArms(p), ...armMix(VE_DOWN, VE_SCROLL, k), headPitch: (p.headPitch ?? 0) + .06 * k }, t, { y: FLOOR }); }

// ---- the musicians (I-214): in the sun south-east of the pavilion, playing the tune
const MUS = [[lute, 63.4, .7], [pipe, 64.4, -.3], [drum, 64.9, .9]].map(([fig, x, z], i) => ({ fig, mark: mk(x, z, yawFor(C0.x - x, C0.z - z)), idle: A.idle(60 + i, { base: A.addPose(REST, { headPitch: .1, lean: .02 }), energy: .1, kinds: ['glance'] }), i }));
const playing = t => 1 - smooth(E.STOP[0] - .2, E.STOP[0] + .3, t);
const MU_ARMS = [armL(lute, REST, [.2, .1, 1], .6), armR(lute, REST, [-.3, -.05, 1], .5), armR(pipe, REST, [-.1, .55, .9], .45), armL(pipe, REST, [.1, .55, .9], .45), armL(drum, REST, [.15, -.3, 1], .6), armR(drum, REST, [-.2, .1, 1], .5)];
function musiciansFrame(t) {
  MUS.forEach(({ fig, mark, idle, i }) => { const p = upper(idle(t)), pl = playing(t), bounce = Math.sin(t * PI / BEAT * 2 + i);
    const arms = i === 0 ? { ...MU_ARMS[0], ...A.reach(lute, REST, { side: 'R', toward: [-.3 + .15 * bounce * pl, -.05, 1], extend: .5 }) } : i === 1 ? { ...MU_ARMS[2], ...MU_ARMS[3] } : { ...MU_ARMS[4], ...A.reach(drum, REST, { side: 'R', toward: [-.2, .1 + .35 * Math.max(0, bounce) * pl, 1], extend: .55 }) };
    play(fig, mark, { ...noArms(p), ...arms, headPitch: (p.headPitch ?? 0) + .03 * bounce * pl, lean: (p.lean ?? 0) + .02 * bounce * pl }, t, { y: FLOOR }); });
}

// ---- the procession (PLAN D18, D19; I-215): two guards ahead, Selene in the middle, two attendants behind; through the
// gate and on east along z 10.5 to her stop; the guards step aside inward
const SEL_STOP = { x: 49.3, z: 10.5 }, PROC_SPEED = 1.05; // (B-21: she was at 51.6, 0.5 m from the dancer ring11; the ring is at r 7.5 round (58.5, 8.5), she stops outside it, 1.9 m clear)
const G_STOP = [{ x: 50.2, z: 8.2 }, { x: 50.2, z: 12.8 }];
// (B-20, check-film-solids: the colonnade's columns at x 47 stand at z 8..9 and 12..13, the way through is z 9..12: whoever walks it passes x 47.6 at a z of 9.4..11.6, `zg`)
const GATE_X = 47.6;
const mkRoute = (x0, z0, x1, z1, yawEnd, t0 = E.PROC0, zg = null) => { const pts = [[t0, x0, z0, { yaw: EAST }]]; let tt = t0, px = x0, pz = z0;
  if (zg !== null) { const gz = Math.min(11.6, Math.max(9.4, zg)); tt += Math.hypot(GATE_X - px, gz - pz) / PROC_SPEED; pts.push([tt, GATE_X, gz, { yaw: EAST }]); px = GATE_X; pz = gz; }
  pts.push([tt + Math.hypot(x1 - px, z1 - pz) / PROC_SPEED, x1, z1, { yaw: yawEnd }], [E.END + 1, x1, z1, { yaw: yawEnd }]); return route(pts, { leg: .85, accel: .3 }); };
const SEL_END_YAW = yawFor(C0.x - 4.6 - SEL_STOP.x, 9.6 - SEL_STOP.z); // she faces the emperor on the rim
const SEL_ROUTE = mkRoute(44.5, 10.5, SEL_STOP.x, SEL_STOP.z, SEL_END_YAW);
const gYaw = g => yawFor(SEL_STOP.x - g.x, SEL_STOP.z - g.z);
// (B-25: with Selene's robeWalk the guard pg1 touched the column at z 12: the guards take the gate's middle, z 10.1 and 10.9)
const G_ROUTES = [mkRoute(45.6, 9.6, G_STOP[0].x, G_STOP[0].z, gYaw(G_STOP[0]), E.PROC0, 10.1), mkRoute(45.6, 11.4, G_STOP[1].x, G_STOP[1].z, gYaw(G_STOP[1]), E.PROC0, 10.9)];
const A_ROUTES = [mkRoute(42.9, 10.0, 48.8, 8.7, EAST + .3, E.PROC0, 9.8), mkRoute(42.9, 11.0, 48.8, 12.3, EAST - .3, E.PROC0, 11.2)];
const SE0 = A.addPose(REST, { headYaw: 0, headPitch: .02, lean: 0 });
const idleSelene = A.idle(71, { base: SE0, energy: .03, kinds: ['adjust'] });
const procVisible = t => t >= E.GATE[0] - .15;
function processionFrame(t) {
  for (const f of [selene, ...att, ...guards]) f.visible = procVisible(t);
  if (!procVisible(t)) return;
  const w = SEL_ROUTE(t), p = upper(idleSelene(t));
  D.act(selene, w, t, { ...noArms(p), y: FLOOR, headPitch: 0, headYaw: 0 });
  guards.forEach((g, i) => D.act(g, G_ROUTES[i](t), t, { y: FLOOR }));
  att.forEach((a, i) => D.act(a, A_ROUTES[i](t), t, { ...noArms(upper(A.idle(80 + i, { base: SE0, energy: .04, kinds: ['glance'] })(t))), y: FLOOR }));
}
const selPos = t => { const w = SEL_ROUTE(t); return V(w.x, FLOOR, w.z); };

// ---- the dust (I-216): a puff at each of Bram's strides on the lawn, and at his knee
const DUSTER = A.createDustInstanced(scene, { color: 0xc8b48a, max: 220, life: .8, size: 1.3, opacity: .5 });
const DUST_EVENTS = [];
{ let t = E.RUN0 + .3; while (t < E.KNEE_DROP - .2) { const w = BRAM_ROUTE(t); DUST_EVENTS.push({ t, at: [w.x, FLOOR + .02, w.z], dir: [0, -1], strength: .35 }); t += .33; }
  DUST_EVENTS.push({ t: E.KNEE, at: [K_AT.x - .35, FLOOR + .02, K_AT.z + .05], dir: [-1, 0], strength: .9 }); }
for (const e of DUST_EVENTS) DUSTER.burst(e);
// ---- cherry petals (I-217): the game's cherry-leaf pink, a few hundred small squares drifting from the crowns
const CROWNS = [[49.5, 4, -1], [68, 4, 0], [68, 4, 15], [49, 4, 16], [52, 4, 18], [66, 4, 18]];
const PETALS = (() => { const n = 90, geo = new T.BoxGeometry(.07, .008, .05), m = new T.MeshBasicMaterial({ color: 0xe8a8c4 }), mesh = new T.InstancedMesh(geo, m, n); mesh.frustumCulled = false; scene.add(mesh);
  const seeds = Array.from({ length: n }, (_, i) => ({ c: CROWNS[i % CROWNS.length], r: A.rnd(7, i), s: A.rnd(8, i), q: A.rnd(9, i), w: A.rnd(10, i) })); return { mesh, seeds }; })();
const _m4 = new T.Matrix4(), _e4 = new T.Euler(), _q4 = new T.Quaternion(), _s4 = V(1, 1, 1);
function petalsFrame(t) { PETALS.seeds.forEach((p, i) => { const life = 9 + 4 * p.s, u = ((t + p.r * life) % life) / life, [cx, cy, cz] = p.c;
  const x = cx + (p.q - .5) * 5 + 2.2 * u + .5 * Math.sin(t * .8 + i), z = cz + (p.w - .5) * 5 + 1.2 * u + .4 * Math.cos(t * .7 + i), y = cy + 5.5 - 5.4 * u;
  _e4.set(t * .9 + i, t * .6 + i * 2, t * .7); _q4.setFromEuler(_e4); _m4.compose(V(x, Math.max(y, 4.05), z), _q4, _s4); PETALS.mesh.setMatrixAt(i, _m4); }); PETALS.mesh.instanceMatrix.needsUpdate = true; }

// ---- the court's copies, frame by frame (I-212): each at its own phase and dance; the stare
const dancerList = (t, cam) => {
  const turned = turnedAt(t), stopped = smooth(E.STOP[0], E.STOP[1], t), look = smooth(E.STOP[0] + .1, E.STOP[1] + .4, t);
  const lens = cam?.pos;
  return RING_B0.map((b0, i) => { const b = b0 - turned, p = onCircle(b, RING_R + .5 * Math.sin(i * 1.7 + t * .3 * (1 - stopped))), seed = i * 1.37 + 1, rate = 1 + .1 * Math.sin(seed * 5);
    const bt = t * PI / BEAT * rate + seed, hop = .045 * Math.abs(Math.sin(bt)) * (1 - stopped), arms = (1 - stopped) * (.5 + .5 * Math.sin(bt * .5 + seed)), up = A.rnd(11, i) > .5;
    const tan = yawFor(-Math.cos(b * PI / 180), -Math.sin(b * PI / 180)), toSel = yawFor(SEL_STOP.x - p.x, SEL_STOP.z - p.z), yaw = lerp(tan, tan + clamp(Math.atan2(Math.sin(toSel - tan), Math.cos(toSel - tan)), -1.1, 1.1), look * .6);
    return { key: `ring${i}`, x: p.x, z: p.z, y: FLOOR + hop, yaw, tall: .96 + .06 * ((i * 7) % 5) / 4, phase: t * 6.3 * rate + seed, stride: .42 * (1 - stopped), lean: .03 * Math.sin(bt) * (1 - stopped), headYaw: .25 * Math.sin(bt * .5 + i) * (1 - look) + clamp(Math.atan2(Math.sin(toSel - yaw), Math.cos(toSel - yaw)), -.9, .9) * look,
      headPitch: .05 * Math.sin(bt), armR: lerp(.1, up ? 2.5 : 1.7, arms * (.5 + .5 * Math.sin(bt))), elbowR: lerp(.3, .25, arms), armL: lerp(.1, up ? 1.5 : 2.4, arms * (.5 + .5 * Math.cos(bt))), elbowL: lerp(.3, .3, arms),
      template: i % COURT_TPL.length, expr: look > .5 ? 'shock' : (i % 3 ? 'fierce' : 'stern') }; }); };
const tablerList = t => { const stopped = smooth(E.STOP[0], E.STOP[1], t);
  return TABLERS.map((c, i) => { const b = Math.sin(t * 1.1 + c.seed), eat = Math.max(0, Math.sin(t * .9 + c.seed * 2.1)) ** 3, toSel = yawFor(SEL_STOP.x - c.x, SEL_STOP.z - c.z);
    return { key: `tab${i}`, x: c.x, z: c.z, y: FLOOR, yaw: lerp(c.yaw, toSel, stopped * .7), tall: .97 + .03 * (i % 3), phase: 0, stride: 0, lean: .03 + .02 * b + .06 * eat, headYaw: .3 * Math.sin(t * .5 + c.seed) * (1 - stopped), headPitch: .05 - .12 * eat,
      armR: lerp(.25, 1.9, eat) * (1 - stopped) + .15 * stopped, elbowR: lerp(.4, 1.5, eat), armL: .2 + .1 * b, elbowL: .5, template: (i + 2) % COURT_TPL.length, expr: stopped > .5 ? 'shock' : 'stern' }; }); };

// ================================================================== faces (PLAN §6.4)
const acting = Object.fromEntries(people.filter(f => f.userData.actingLook).map(f => [f.name, f]));
const has = n => !!acting[n];
const MOURN_EMO = [['grief', .9], ['grief', .6], ['grief', .65], ['grief', .8], ['grief', .5]]; // (review F-02: `pain` bares the teeth, which reads as a grin at this size)
const at = (x, y, z) => () => V(x, y, z);
const emperorHead = () => headOf(emperor, .2), bramHead = () => headOf(bram, .2), seleneHead = () => headOf(selene, .15);
const ST_FACE = { ...FACE_EMOTIONS.surprise, mouthOpen: .7 };
const beats = [
  ...(has('emperor') ? [
    { t: 0, who: 'emperor', emotion: 'grief', amount: .45, look: at(29.5, 4.9, 11) }, { t: S_.throne[0], who: 'emperor', emotion: 'smile', amount: .75, look: at(29.5, 6.0, 10.5) }, { t: O, who: 'emperor', emotion: 'joy', amount: .85, look: at(58.5, 7.5, 14) }, { t: E.SLIP - .05, who: 'emperor', emotion: 'surprise', amount: .35, look: at(60, 7.5, 5) }, { t: E.SLIP + .5, who: 'emperor', emotion: 'joy', amount: .9, look: at(58.5, 7.5, 14) },
    { t: E.KNEE, who: 'emperor', emotion: 'joy', amount: .7, look: at(58.5, 7.5, 14) }, { t: E.GLANCE, who: 'emperor', emotion: 'notice', amount: .3, look: bramHead }, { t: E.GLANCE + .5, who: 'emperor', emotion: 'joy', amount: .8, look: at(55, 7.5, 14) },
    { t: E.TOMORROW - .1, who: 'emperor', emotion: 'calm', amount: .5, look: at(55, 6.5, 2) }, { t: E.TOM_VOICE[1] + .1, who: 'emperor', emotion: 'smile', amount: .5, look: at(52, 6.5, 0) }, { t: E.STOP[0] - .1, who: 'emperor', emotion: 'joy', amount: .6, look: at(52, 6, 5) },
    { t: E.STOP[0] + .3, who: 'emperor', emotion: 'surprise', amount: .6, look: () => seleneHead() }, { t: E.STARE, who: 'emperor', emotion: ST_FACE, amount: 1, look: () => seleneHead() }] : []),
  ...(has('oldEmp') ? [{ t: 0, who: 'oldEmp', emotion: 'asleep', amount: 1 }] : []),
  ...(has('bram') ? [{ t: 0, who: 'bram', emotion: 'alarm', amount: .6, look: at(58.5, 6, 8.5) }, { t: E.KNEE - .5, who: 'bram', emotion: 'alarm', amount: .7, look: emperorHead }, { t: E.WARN + .6, who: 'bram', emotion: 'alarm', amount: .85, look: emperorHead },
    { t: E.RIBS - .2, who: 'bram', emotion: 'alarm', amount: .95, look: emperorHead }, { t: E.TOM_VOICE[1] + .1, who: 'bram', emotion: 'resolve', amount: .55, look: emperorHead }, { t: E.RISE[0] + .4, who: 'bram', emotion: 'calm', amount: .9, look: emperorHead }] : []),
  ...(has('vesper') ? [{ t: 0, who: 'vesper', emotion: 'smile', amount: .3, look: at(58.5, 6, 8) }, { t: E.SMIRK, who: 'vesper', emotion: 'contempt', amount: .75, look: bramHead }, { t: E.RISE[0] + 1, who: 'vesper', emotion: 'smile', amount: .4, look: at(58.5, 6, 8) }] : []),
  ...(has('selene') ? [{ t: 0, who: 'selene', emotion: 'neutral', amount: 1, look: at(66, 5.7, 10.6) }, { t: E.LOOK, who: 'selene', emotion: 'neutral', amount: 1, look: emperorHead }] : []),
  ...['lute', 'pipe', 'drum'].filter(has).map((who, k) => ({ t: 0, who, emotion: 'smile', amount: .4 + .05 * k })),
  // the mourners (B-20): sad faces from the face kit, each its own: grief, pain, grief, pain, a set jaw; the attendants are themselves again at O
  ...mourners.filter(m => has(m.name)).flatMap((m, i) => [{ t: 0, who: m.name, emotion: MOURN_EMO[i][0], amount: MOURN_EMO[i][1], look: at(29.5, 4.7, 11.05) }, ...(i < 2 ? [{ t: O, who: m.name, emotion: 'calm', amount: .5, look: at(55, 5.7, 10.5) }] : [])]),
];
const LINE_FACE = { [TAKE.warn]: { emotion: 'resolve', amount: .85 }, [TAKE.tom]: { emotion: 'smile', amount: .35 } };
const FACES = faceScript({ cast: acting, opening: Object.fromEntries(Object.keys(acting).map(n => [n, 'calm'])), beats,
  lines: LINES.filter(l => l.face && acting[l.face]).map(l => ({ ...l, ...(LINE_FACE[l.id] ?? { emotion: 'speaking' }) })), duration: story.duration, cuts: CUT_TIMES });
const HALL_NAMES = Object.keys(acting);

// ================================================================== the lenses (PLAN §5)
const fl = keys => CS.flight(keys.map(([t, pos, look, fov]) => ({ t, pos, look, fov, roll: 0 })));
const scouted = (id, own) => t => { const s = globalThis.__scout?.[id]; if (!s) return own(t);
  return fl([[AT[id], s.p0, s.l0, s.f0], [END[id], s.p1 ?? s.p0, s.l1 ?? s.l0, s.f1 ?? s.f0]])(t); };
const two = (id, p0, l0, f0, p1, l1, f1) => scouted(id, fl([[AT[id], p0, l0, f0], [END[id], p1, l1, f1]]));
/** a lens kept at an offset from a point that moves (the dancer, the walker), looking at it (+dy): framing that holds while they dance */
const rel = (id, subj, o0, o1, f0, f1, dy = 1.3, dy1 = null) => t => {
  const s = globalThis.__scout?.[id], u = clamp((t - AT[id]) / (END[id] - AT[id])), e = u * u * (3 - 2 * u), a = s?.o0 ?? o0, b = s?.o1 ?? o1, w = subj(t), d1 = s?.dy1 ?? dy1 ?? s?.dy ?? dy;
  return { pos: V(w.x + lerp(a[0], b[0], e), w.y + lerp(a[1], b[1], e), w.z + lerp(a[2], b[2], e)), look: V(w.x + (s?.lx ?? 0), w.y + lerp(s?.dy ?? dy, d1, e), w.z + (s?.lz ?? 0)), fov: lerp(s?.f0 ?? f0, s?.f1 ?? f1, e), roll: 0 }; };
const deep = (cam, f = 9) => t => { const c = cam(t); return CS.deepLens(c, c.look.clone(), f); };
const few = (cam, heads, o = {}) => t => CS.fewSharp(cam(t), heads(t), { behind: 1.4, soft: 3, min: .22, ...o });
const sharpOn = (cam, atp, fstop) => t => CS.deepLens(cam(t), atp(t), fstop);
const eyesOf = fig => { fig.updateMatrixWorld(true); const z = fig.spec?.head?.size ?? [.5, .625, .5], hw = z[0], hh = z[1], hd = z[2] ?? hw;
  return [fig.head.localToWorld(V(-.2 * hw, .52 * hh, -hd / 2)), fig.head.localToWorld(V(.2 * hw, .52 * hh, -hd / 2))]; };
const bramAt = t => { if (t < E.KNEE_DROP - .1) { const w = BRAM_ROUTE(t); return V(w.x, FLOOR, w.z); } return V(K_AT.x, FLOOR, K_AT.z); };
const cams = {};
// III.1: the big view from the south-east, high, drifting north-west over the lawn: the ring, the fountain, the emperor in the middle, the tables
cams.prosperity = deep(two('prosperity', [29.5, 6.4, 73.0], [29.5, 8.0, 24.0], 40, [29.5, 6.1, 66.0], [29.5, 8.0, 24.0], 38), 11);
cams.streets = deep(two('streets', [29.5, 7.2, 20.5], [29.5, 5.0, 52.0], 36, [29.7, 7.0, 22.5], [29.5, 5.0, 54.0], 33), 10);
// (review F-03) high, from the foot of the bier a little to one side, looking down on him and the ring of heads round him; the carpet before him clear
cams.funeral = deep(two('funeral', [31.2, 10.8, 18.6], [29.5, 5.0, 11.0], 34, [30.6, 10.2, 17.2], [29.5, 5.0, 11.0], 30), 9);
// (review F-01) wide first, the court's backs under the king; it pushes in on the king (about 40% of the frame at the end), the whole crown in frame throughout
cams.throne = deep(two('throne', [30.0, 7.2, 17.0], [29.5, 6.9, 2.0], 30, [29.8, 6.9, 14.4], [29.5, 7.7, 2.0], 24), 12);
cams.feastWide = deep(two('feastWide', [64.0, 20.0, 27.0], [58.5, 5.0, 8.0], 44, [62.0, 19.0, 26.0], [58.5, 5.0, 8.0], 42), 11);
cams.emperorDances = few(rel('emperorDances', empAt, [3.4, .9, 3.4], [3.1, .8, 3.0], 30, 29, 1.7), () => eyesOf(emperor), { behind: 3 });
cams.feastTable = deep(two('feastTable', [72.8, 5.9, 4.4], [69.5, 5.0, 7.8], 36, [72.8, 5.8, 5.6], [69.5, 5.0, 8.4], 34), 7);
cams.ringDance = deep(two('ringDance', [57.0, 7.4, 22.5], [58.5, 5.0, 9.0], 38, [58.0, 7.2, 21.5], [58.5, 5.0, 9.0], 36), 8);
cams.bramRuns = few(two('bramRuns', [68.0, 5.8, 2.5], [63.5, 5.0, 15.0], 34, [67.5, 5.8, 3.5], [64.2, 5.0, 10.0], 30), () => eyesOf(bram), { behind: 8 });
cams.bramKneels = few(two('bramKneels', [60.3, 8.0, 13.6], [64.4, 4.8, 8.2], 30, [60.6, 7.8, 13.2], [64.6, 4.8, 8.2], 28), () => [...eyesOf(bram), ...eyesOf(emperor)], { behind: 4 });
cams.warning = few(two('warning', [60.3, 5.8, 10.6], [64.7, 5.5, 8.5], 21, [60.5, 5.75, 10.1], [64.7, 5.5, 8.5], 19), () => eyesOf(bram), { behind: 3 });
cams.blueRibs = few(two('blueRibs', [61.2, 5.9, 12.2], [64.7, 5.3, 8.5], 20, [61.4, 5.85, 11.9], [64.7, 5.3, 8.5], 18), () => eyesOf(bram), { behind: 3 });
cams.wave = few(rel('wave', empAt, [-.4, 1.1, 5.2], [-.2, 1.0, 5.0], 34, 32, 1.5), () => eyesOf(emperor), { behind: 3 });
cams.vesperSmirks = few(two('vesperSmirks', [54.5, 5.5, 3.6], [54.2, 5.7, -2.1], 24, [54.5, 5.5, 3.3], [54.2, 5.7, -2.1], 23), () => eyesOf(vesper), { behind: 3 });
cams.bramStill = few(two('bramStill', [61.3, 6.4, 5.4], [64.7, 5.2, 8.5], 24, [61.6, 6.3, 5.8], [64.7, 5.4, 8.5], 23), () => eyesOf(bram), { behind: 3 });
cams.gateOpens = few(two('gateOpens', [64.0, 11.5, 8.5], [47.5, 6.0, 10.5], 26, [63.6, 11.0, 8.6], [47.5, 6.0, 10.5], 24), () => [V(47.5, 6.5, 10.5)], { behind: 25 });
cams.procession = few(two('procession', [52.8, 5.7, 10.5], [47.0, 5.6, 10.5], 36, [52.8, 5.7, 10.5], [47.8, 5.6, 10.5], 33), () => [...eyesOf(selene)], { behind: 6 });
cams.danceStops = deep(two('danceStops', [58.0, 21.0, 31.0], [57.0, 5.0, 9.0], 40, [57.5, 20.0, 30.0], [57.0, 5.0, 9.0], 38), 11);
cams.emperorStares = few(two('emperorStares', [50.6, 6.5, 14.4], [53.7, 6.6, 9.6], 28, [50.9, 6.5, 14.0], [53.7, 6.6, 9.6], 26), () => eyesOf(emperor), { behind: 3 });
cams.seleneLooks = few(two('seleneLooks', [56.2, 6.1, 12.4], [51.6, 5.7, 10.5], 24, [55.9, 6.1, 12.1], [51.6, 5.7, 10.5], 22), () => eyesOf(selene), { behind: 3 });

// the looks: every shot under `natural` (the afternoon sun from the south-west); faces turned from the sun expose for the
// face with the warm bounce (R4); inserts and the big views meter on their point
const BOUNCE = (k, color = '#f2c8a8') => ({ bounce: { color, intensity: k, az: 20, el: -8 } });
const SUBJECT = { throne: emperor, emperorDances: emperor, bramRuns: bram, bramKneels: bram, warning: bram, blueRibs: bram, wave: emperor, vesperSmirks: vesper, bramStill: bram, procession: selene, emperorStares: emperor, seleneLooks: selene };
const POINT_SHOTS = new Set(['prosperity', 'streets', 'funeral', 'feastWide', 'feastTable', 'ringDance', 'gateOpens', 'danceStops']);
const lookOf = id => POINT_SHOTS.has(id) ? { name: 'natural', subject: t => cams[id](t).look } : { name: 'natural', subject: SUBJECT[id], expose: true, ...BOUNCE(id === 'seleneLooks' ? .6 : .5) };
const shots = rig.shots(SHOTS.map(s => ({ at: s.at, scene: s.scene, name: s.id, cam: cams[s.id], look: lookOf(s.id) })));

// ================================================================== a frame (PLAN §6.8)
const shotAt = t => shots.findLast(s => t >= s.at - 1e-6) ?? shots[0];
function reset() { COURT_ARMY.army.hide(); }
function light(sceneName, t) { const shot = shotAt(t); if (shot.look && rig.enabled && !rig.keeps?.(shot, t)) return; rig.off(); K.applyLight(stage, K.LIGHT_III, sceneName ?? 'garden'); }
const camAt = t => cams[SHOT_OF(t).id](t);
const _fr = new T.Frustum(), _pc = new T.PerspectiveCamera(40, 16 / 9, .1, 800), _pm = new T.Matrix4(), _sp = new T.Sphere(), _cc = V(0, 0, 0);
function lensFrustum(c) { _pc.fov = c.fov; _pc.position.copy(c.pos); _pc.lookAt(c.look); _pc.updateProjectionMatrix(); _pc.updateMatrixWorld(true); _fr.setFromProjectionMatrix(_pm.multiplyMatrices(_pc.projectionMatrix, _pc.matrixWorldInverse)); }
const seen = list => list.filter(f => _fr.intersectsSphere(_sp.set(_cc.set(f.x, (f.y ?? FLOOR) + 1, f.z), 1.3)));
function cullCast() {
  for (const a of people) { if (a.userData.culled) { a.visible = true; a.userData.culled = false; } if (!a.visible) continue;
    a.getWorldPosition(_cc); _cc.y += 1; _sp.set(_cc, 2.4); if (!_fr.intersectsSphere(_sp)) { a.visible = false; a.userData.culled = true; } }
}
let clockT = 0;
// III.0's copies: the avenue's people (I-223) and the mourners round the bier
const WALKERS = Array.from({ length: 30 }, (_, i) => ({ lane: 25.9 + 6.2 * A.rnd(21, i), z0: 24 + 48 * A.rnd(22, i), dir: i % 2 ? 1 : -1, speed: 1.1 + .6 * A.rnd(23, i), seed: i * 1.7, tpl: i % COURT_TPL.length }));
const walkerList = t => WALKERS.map((w, i) => { const z = 24 + (((w.z0 - 24 + w.dir * w.speed * t) % 48) + 48) % 48, sway = Math.sin(t * w.speed * 4.4 + w.seed);
  return { key: `wk${i}`, x: w.lane + .12 * sway, z, y: FLOOR, yaw: w.dir > 0 ? SOUTH : NORTH, tall: .96 + .06 * ((i * 7) % 5) / 4, phase: t * w.speed * 4.4 + w.seed, stride: .5, lean: .02, headYaw: .2 * Math.sin(t * .9 + i), headPitch: .02, armR: .12, elbowR: .25, armL: .12, elbowL: .25, template: w.tpl, expr: i % 3 ? 'fierce' : 'stern' }; });
const MOURN_AT = []; for (const side of [-1, 1]) for (const row of [0, 1]) for (let k = 0; k < 5; k++) MOURN_AT.push({ x: BIER_AT.x + side * (2.2 + 1.3 * row) + .2 * ((k * 3 + row) % 2), z: 7.4 + 1.2 * k + .3 * row });
const MOURN_FACE = ['pain', 'grim', 'pain', 'angry', 'pain', 'grim', 'pain', 'pain', 'angry', 'grim']; // the painted variants (see COURT_FACES): sad, solemn, crying: varied, none smiling
// the five full-figure mourners stand on the far side of the bier, facing the lens (their faces are seen); the copies stand at its sides, their heads bowed deep
const MOURN_FIG = [[26.5, 8.4], [28.3, 7.9], [30.7, 7.9], [32.5, 8.4], [29.5, 7.5]].map(([x, z]) => ({ x, z }));
const mournerList = t => MOURN_AT.map((m, i) => { const x = m.x, z = m.z, toBier = yawFor(BIER_AT.x - x, BIER_AT.z - z), v = A.rnd(31, i), bow = .5 + .2 * v + .04 * Math.sin(t * .5 + i);
  return { key: `mo${i}`, x, z, y: FLOOR, yaw: toBier + .3 * (v - .5), tall: .97 + .03 * (i % 3), phase: 0, stride: 0, lean: bow, headYaw: .25 * (A.rnd(32, i) - .5), headPitch: -(.78 * bow + .2), armR: .9, elbowR: 1.5, armL: .9, elbowL: 1.5, template: (i + 1) % COURT_TPL.length, expr: MOURN_FACE[(i * 3 + 1) % MOURN_FACE.length] }; }).filter((_, i) => i % 5 >= 2); // (the rear two of each file are the full figures' places)
const MB = A.addPose(REST, { headPitch: .42, lean: .06 });
const MOURN_ARMS = mourners.map(m => ({ ...armR(m, MB, [-.22, -.55, .75], .6), ...armL(m, MB, [.22, -.55, .75], .6) }));
/** the five full-figure mourners, at their places, heads bowed, hands folded, turned to the bier */
function mournerFigFrame(t, on) { mourners.forEach((m, i) => { m.visible = on; if (!on) { m.userData.culled = i < 2; if (i < 2) m.visible = false; return; } const p = MOURN_FIG[i], yaw = yawFor(BIER_AT.x - p.x, BIER_AT.z - p.z) + .3 * (A.rnd(51, i) - .5);
  play(m, mk(p.x, p.z, yaw), { ...noArms(upper(A.idle(60 + i, { base: MB, energy: .05, kinds: ['glance'] })(t))), ...MOURN_ARMS[i], headPitch: .16 + .1 * A.rnd(52, i) + .03 * Math.sin(t * .6 + i), lean: .05 + .03 * A.rnd(53, i) }, t, { y: FLOOR }); }); }
// the court on the forum, two ranks a side of the carpet, bowing to Young Aurelian on the throne from the hips, each at its own time (E.BOW, I-224)
const BOW_AT = []; for (const side of [-1, 1]) for (const file of [0, 1]) for (let k = 0; k < 5; k++) BOW_AT.push({ x: THRONE_AT.x + side * (1.9 + 1.2 * file) + .12 * ((k + file) % 2 ? 1 : -1), z: 7.7 + .8 * k }); // (z from 7.7: the tribute step, z 6..7, is stone)
const bowList = t => BOW_AT.map((m, i) => { const d = .55 * A.rnd(41, i), b = smooth(E.BOW + d, E.BOW + d + .5, t), v = A.rnd(42, i);
  return { key: `bw${i}`, x: m.x, z: m.z, y: FLOOR, yaw: yawFor(THRONE_AT.x - m.x, THRONE_AT.z - m.z), tall: .97 + .03 * (i % 3), phase: 0, stride: 0, lean: .03 + (.75 + .15 * v) * b, headYaw: 0, headPitch: -(.78 * (.03 + (.75 + .15 * v) * b) + .3 * b), armR: .15, elbowR: .3, armL: .15, elbowL: .3, template: (i + 3) % COURT_TPL.length, expr: i % 5 === 0 ? 'pain' : 'grim' }; });
function openingFrame(t, c) {
  const funeralOn = t >= S_.funeral[0] - 1e-6, throneOn = t >= S_.throne[0] - 1e-6;
  BIER.visible = funeralOn && !throneOn; for (const l of LOWERED) l.visible = funeralOn && !throneOn; THRONE.visible = funeralOn; // (the flags and the bier are out of the throne shot: the draw budget)
  for (const b of BANNERS) b.visible = !funeralOn; // (the banners are drawn whether or not they are in view: only where they are seen)
  const list = throneOn ? bowList(t) : funeralOn ? mournerList(t) : walkerList(t);
  COURT_ARMY.army.draw(seen(K.offLens(list, c, 2.6)));
  for (const a of people) if (a.userData.culled) { a.visible = true; a.userData.culled = false; }
  for (const a of [vesper, bram, selene, lute, pipe, drum]) { a.visible = false; a.userData.culled = true; }
  guards.forEach(g => { g.visible = false; g.userData.culled = true; }); // (the Praetorians at the bier are copies: the draw budget)
  emperor.visible = funeralOn; if (funeralOn) { empFollow(t); } oldEmperorFrame(t); mournerFigFrame(t, funeralOn && !throneOn);
  for (const a of people) if (a.visible) { a.traverse(m => { if (m.isMesh) { m.userData.cs0 ??= m.castShadow; m.castShadow = m.userData.cs0; } }); a.updateMatrixWorld(true); }
  FACES.apply(t, HALL_NAMES, { headShare: .5 });
}
function hideOpening() { for (const m of mourners.slice(2)) { m.visible = false; m.userData.culled = false; } for (const b of BANNERS) b.visible = false; emperor.visible = true; BIER.visible = false; for (const l of LOWERED) l.visible = false; THRONE.visible = false; oldEmp.visible = false; oldEmp.userData.culled = false; guards.forEach(g => { g.visible = true; }); if (OLD_CROWN) OLD_CROWN.visible = true; }
const gardenDirector = t => { clockT = t; const c = camAt(t); lensFrustum(c); if (t < O) return openingFrame(t, c); hideOpening(); const big = !!CUT.find(s => s.id === SHOT_OF(t).id)?.big;
    gateFrame(t); petalsFrame(t); DUSTER.update(t);
    // in the wide views the musicians and the attendants are small: drawn as copies, not as full figures (the draw budget)
    const standIns = !big ? [] : [...MUS.map(({ mark }, i) => ({ key: `mu${i}`, x: mark.x, z: mark.z, y: FLOOR, yaw: mark.yaw, tall: 1, phase: 0, stride: 0, lean: .03, headYaw: 0, headPitch: .1, armR: 1.2 + .4 * Math.sin(t * 6 + i), elbowR: .4, armL: 1.0, elbowL: .4, template: (i + 1) % COURT_TPL.length, expr: 'fierce' })),
      ...(procVisible(t) ? A_ROUTES.map((r, i) => { const w = r(t); return { key: `at${i}`, x: w.x, z: w.z, y: FLOOR, yaw: w.yaw, tall: 1, phase: w.phase ?? 0, stride: w.stride ?? 0, lean: 0, headYaw: 0, headPitch: 0, armR: .1, elbowR: .3, armL: .1, elbowL: .3, template: (i + 3) % COURT_TPL.length, expr: 'stern' }; }) : [])];
    COURT_ARMY.army.draw(seen(K.offLens([...dancerList(t, c), ...tablerList(t), ...standIns], c, 2.6)));
    for (const a of people) if (a.userData.culled) { a.visible = true; a.userData.culled = false; }
    empFollow(t); crownFrame(t); bramFrame(t); vesperFrame(t); musiciansFrame(t); processionFrame(t);
    cullCast();
    if (big) for (const f of [...MUS.map(m => m.fig), ...att]) { f.visible = false; f.userData.culled = true; }
    for (const a of people) if (a.visible) { const near = !big || a.position.distanceTo(c.pos) < 14; a.traverse(m => { if (m.isMesh) { m.userData.cs0 ??= m.castShadow; m.castShadow = m.userData.cs0 && near; } }); }
    for (const a of people) if (a.visible) a.updateMatrixWorld(true);
    FACES.apply(t, HALL_NAMES, { headShare: .5 }); };
const directors = { garden: gardenDirector, avenue: gardenDirector, hall: gardenDirector };

// ================================================================== sound (ANNOTATED_COMMON.md §10; PLAN §6.7)
// Sound as data, one row a cue; every time is an event of E or a shot's start in S_. `meaningful`: a story sound for the
// 3-second rule. `record` / `make`: not yet recorded / not yet made (left out of the builder's draft mix). MIX and the
// soundtrack are the sound agent's.
// The dance tune: clip 5's feast music goes on (D major, 6/8, a dotted beat of 0.575 s = 104.3 a minute, a lute, a pipe
// and a hand drum): its bars 3 and 4, then bars 1-4 again, so the cut falls on the downbeat of bar 3 (clip 5's
// `FEAST`: [eighth in the 4-bar tune, pipe note, eighths]); it falters on E.STOP[0] and stops.
const N8 = .575 / 3, B68 = 6 * N8;
const FEAST = [[0, 'D5', 1], [1, 'F#5', 1], [2, 'A5', 1], [3, 'A5', 2], [5, 'F#5', 1], [6, 'E5', 1], [7, 'A5', 1], [8, 'E5', 1], [9, 'C#5', 2], [11, 'E5', 1],
  [12, 'D5', 1], [13, 'G5', 1], [14, 'B5', 1], [15, 'A5', 2], [17, 'G5', 1], [18, 'F#5', 1], [19, 'E5', 1], [20, 'C#5', 1], [21, 'D5', 3]];
const FEAST_CH = [['D3', 'A3', 'F#4'], ['A2', 'E3', 'C#4'], ['G2', 'D3', 'B3'], ['A2', 'E3', 'C#4']];
// (the tune's tempo is clip 5's; frame 0 is the downbeat of bar 3 of its 4-bar tune; the dance at O begins it again on bar 1)
const tuneNotes = (base, reps, bars = 0) => { const out = [];
  for (const rep of reps) { const t0 = base + rep * 4 * B68;
    for (const [k, n, l] of FEAST) out.push([t0 + k * N8, 'flute', n, l * N8 * .95, -2]);
    for (let q = 0; q < 8; q++) { const bar = q >> 1, half = q & 1, ch = bar === 3 && half ? ['D3', 'A3', 'F#4'] : FEAST_CH[bar], tt = t0 + q * 3 * N8;
      ch.forEach((n, i) => out.push([tt + i * .03, 'pluck', n, 1.2, half ? -7 : -4])); out.push([tt, 'drum', null, .2, half ? -6 : -2]); } }
  return out; };
const danceNotesA = tuneNotes(-2 * B68, [0, 1]), danceNotes = tuneNotes(O, [0, 1, 2, 3, 4, 5, 6, 7]);
// B-20 (the opening's end changed): the sounds tie to these two marks only (the throne shot's start; the court's bow). They are now
// the throne shot's start and `E.BOW` (the builder's B-20 shot).
const OPEN_THRONE = S_.throne[0], OPEN_BOW = E.BOW;
export const SOUND = [
  { kind: 'MUSIC', recipe: 'tune', from: 0, to: S_.funeral[0] + .5, gain: -8, lp: 4500, bright: .5, notes: danceNotesA, what: 'III.0: clip 5\'s feast tune goes on over the empire\'s prosperity (bar 3 at frame 0) and falls away as the funeral begins (the pipe stops on the cut; the lute and drum thin out)' },
  { kind: 'MUSIC', recipe: 'tune', from: 0, to: 1.5, gain: -11, lp: 4500, bright: .5, notes: danceNotesA, what: 'A-06: the carry across the seam lifted 3 dB for the first 1.5 s (the same notes again) so that the tune of clip 5 is heard before the bustle leads' },
  { kind: 'MUSIC', recipe: 'strings', gain: -4, bright: .3, attack: .7, release: .5, chords: [[S_.funeral[0] + .05, OPEN_THRONE - S_.funeral[0] - .1, ['D3', 'A3', 'F3']], [OPEN_THRONE, .9, ['Bb2', 'F3', 'D4']]], what: 'III.0: low strings under the funeral (D minor, the bell above it) and the lift of the laurel (Bb, a warmer chord: the good rule of the old man)' },
  { kind: 'MUSIC', recipe: 'strings', gain: -4, bright: .35, attack: .8, release: .2, chords: [[OPEN_BOW - .3, O - (OPEN_BOW - .3) - .08, ['D3', 'A3', 'Eb4']]], what: 'III.0, the turn (B-17): as the laurel is set on the son the strings go cold: D, A and an Eb a half-step over the fifth, the same cold chord that follows the stop of the dance (STORY III.4); it is cut by the picture cut to the feast' },
  { kind: 'MUSIC', recipe: 'tune', from: O, to: E.TOM_VOICE[1], gain: -11, bright: .6, notes: danceNotes, what: 'the dance tune, begun again on the cut to the feast (bar 1 at O), clip 5\'s feast music: D major, 6/8, 104 a minute, a lute, a pipe and a hand drum; frame 0 is the downbeat of bar 3; the lute misses a beat and the pipe trails off at E.STOP[0]' },
  { kind: 'MUSIC', recipe: 'tune', from: E.TOM_VOICE[1], to: E.STOP[0], gain: -5, bright: .6, notes: [...danceNotes, [E.STOP[0] - .22, 'pluck', 'G#3', .5, -2], [E.STOP[0] - .1, 'drum', null, .2, 0]], what: 'A-03 (the critic): the dance tune comes up 6 dB after the line of Young Aurelian so that it is heard until the stop; it breaks off mid-phrase with a slip of a lute string (a G-sharp) and a last off-beat drum hit' },
  { kind: 'MUSIC', recipe: 'strings', gain: 2, bright: .4, chords: [[E.STOP[0] + .55, 3.0, ['D3', 'A3', 'Eb4']]], what: 'a single cold string note after the tune breaks off (STORY III.4)' },
  { kind: 'MUSIC', recipe: 'tune', from: E.STOP[0] + 1.2, to: E.END, gain: 0, bright: .3, notes: [[E.STOP[0] + 1.3, 'pluck', 'A4', 1.6, 0], [E.STOP[0] + 2.0, 'pluck', 'E5', 1.6, -2], [E.STOP[0] + 2.7, 'pluck', 'C#5', 1.8, -3], [E.LOOK, 'pluck', 'A4', 2.2, -2]], what: 'a harp: a few cold, slow notes under her entrance, one more on her look (make: the harp is a pluck till the sound agent has a better)' },
  // ---- ambience (not meaningful): the fountain, birds in the cherry trees, the court chattering and laughing; it goes
  // quiet with the court's stare (E.STOP)
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-funeral-bell', at: E.BELL, offset: .02, len: 4.6, fade: 1.2, gain: -3, meaningful: true, who: 'the funeral bell', what: 'III.0: a single deep bell tolled once for the old emperor, ringing on across the picture cut to the lift (recorded; the listener alone: a gong-like metallic boom with a long decay)' },
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-robes-bow', at: E.BOW, offset: .2, len: 1.5, fadeIn: .1, fade: .5, hp: 400, gain: -4, who: 'the court', what: 'III.0, B-20: the court bows to Young Aurelian on the throne: a soft swell of robes rustling over about a second (recorded, the judge 9; a soft cue, not for the 3-second rule: the narrator speaks)' },
  { kind: 'AMBIENCE', recipe: 'takeTone', stem: 'amb', take: 'sfx-avenue-bustle-3', at: 0, offset: 1.2, len: S_.funeral[0] + .1, fade: .1, fadeIn: .3, lp: 6500, gain: -8, what: 'III.0: the avenue busy and happy: stallholders, a crowd, carts on stone (recorded; the listener alone: lively crowd chatter and shouting)' },
  { kind: 'AMBIENCE', recipe: 'takeTone', stem: 'amb', take: 'sfx-hall-hush', at: S_.funeral[0], offset: 6.6, len: O - S_.funeral[0], fade: .1, fadeIn: .15, lp: 3500, gain: -9, what: 'III.0: the hall at a funeral: a hush, a sniffle and a soft sob, cloth, footsteps far off (recorded)' },
  { kind: 'AMBIENCE', recipe: 'takeLoopTone', take: 'sfx-fountain', from: O, to: E.END, offset: 0, loopAt: 11.5, loopTo: .5, xf: .6, gain: -19, dips: [[E.KNEE - .15, E.KNEE + 1.4, -6, .1], [E.GATE[0] - .1, E.GATE[1] + .3, -6, .15]], what: 'the fountain: water into a basin, a loop under the garden (recorded)' },
  { kind: 'AMBIENCE', recipe: 'takeLoopTone', take: 'sfx-cherry-birds', from: O, to: E.END, offset: 0, loopAt: 11.2, loopTo: .5, xf: .6, gain: -20, dips: [[E.KNEE - .15, E.KNEE + 1.4, -6, .1], [E.GATE[0] - .1, E.GATE[1] + .3, -6, .15]], what: 'birds in the cherry trees: songbirds and a light breeze, a loop (recorded)' },
  { kind: 'AMBIENCE', recipe: 'takeLoopTone', take: 'sfx-court-murmur', from: O, to: E.STOP[0], offset: 2.3, loopAt: 10.4, loopTo: 2.3, xf: .6, lp: 1600, gain: -21, dips: [[E.KNEE - .15, E.KNEE + 1.4, -6, .1], [E.GATE[0] - .1, E.GATE[1] + .3, -6, .15], [E.STOP[0] - .2, E.STOP[1] + .3, -12, .4]], what: 'the court chattering and laughing at the feast (clip 3\'s murmur, outdoors; a dip as they stop)' },
  { kind: 'AMBIENCE', recipe: 'takeLoopTone', take: 'sfx-court-murmur', from: E.STOP[1], to: E.END, offset: 2.3, loopAt: 4.4, loopTo: 2.3, xf: .4, lp: 1600, gain: -19, what: 'CROWD: the court falls silent; a whisper runs through it (clip 3\'s murmur, low; STORY III.4)' },
  { kind: 'AMBIENCE', recipe: 'takeTone', stem: 'amb', take: 'sfx-armor-run-2', at: E.RUN0 + 1.5, offset: 0, len: E.KNEE_DROP - (E.RUN0 + 1.5), fade: .15, gain: -10, what: 'armour jingling as he runs: chain mail and plate on a man at a run (recorded; STORY III.2)' },
  // ---- the story sounds (meaningful)
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-knee-stone-2', at: E.KNEE, offset: .25, len: .7, fade: .15, gain: 0, meaningful: true, who: 'Bram', what: 'his armoured knee striking stone: one thud (0.4 s into the take, so it lands on E.KNEE) and a rattle of plate (recorded; STORY III.2)' },
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-garden-gate', at: E.GATE[0] - .1, offset: 1.4, len: 1.2, fade: .15, gain: 0, meaningful: true, who: 'the garden gate', what: 'the garden gate swinging open: hinges and a latch (sfx-garden-gate, a light wrought-iron gate, made for this; the judge 10, the listener alone heard a latch and a mechanism)' },
];

// The meaningful sounds' gaps, from the cue data (the clip's own `wordless`: the plan's table, §6.7): a line counts from
// the start of its first phrase to the end of its last (what an ear hears), a cue for its `len` or its from-to
function gapsReport() {
  const spans = [];
  for (const [id, start, ph] of [[TAKE.old, E.NOLD, PH.old], [TAKE.nyk, E.NYK, PH.nyk], [TAKE.warn, E.WARN, PH.warn], [ID_TOMORROW, E.TOMORROW, PH.tom], ['n-selene', E.SELENE, PH.sel]]) spans.push([start + ph[0][0], start + ph[ph.length - 1][1], id]);
  for (const c of SOUND.filter(c => c.meaningful)) spans.push([c.at, c.at + (c.len ?? .3), c.what.slice(0, 40)]);
  spans.sort((a, b) => a[0] - b[0]); const out = []; let prev = 0, name = 'start';
  for (const [a, b, n] of spans) { out.push({ from: +prev.toFixed(2), to: +a.toFixed(2), len: +(a - prev).toFixed(2), a: name, b: n }); if (b > prev) { prev = b; name = n; } }
  out.push({ from: +prev.toFixed(2), to: E.END, len: +(E.END - prev).toFixed(2), a: name, b: 'end' });
  return { gaps: out, silentStart: out[0].len, silentEnd: out[out.length - 1].len, longestInside: Math.max(...out.slice(1, -1).map(g => g.len)), spans: spans.map(s => s.map(v => typeof v === 'number' ? +v.toFixed(2) : v)) };
}

// the draft mix (the sound agent's job after this): clip 1's balance; the changed lines' old takes are not played
export const MIX = { levels: { voice: 0, story: -4, amb: -13, music: -15, master: -1.4 }, duck: { amb: -6, music: -8 } };
const soundtrack = (opts = {}) => mixClip({ frames: CUT.reduce((n, c) => n + c.frames, 0), fps: FPS, lines: LINES.filter(l => !l.new), sound: SOUND.filter(c => RECIPES[c.recipe] && !c.make && !c.record), seed: 106, ...MIX, ...opts });

// ================================================================== Theater Mode: the full figures drawn in a few calls, last
const compacted = compactCast(people, { rig, skipHidden: true });
K.glareGuard(stage, { wave: { exposure: 0.8, bloom: { threshold: 3 } } }); // (2026-12-11, the glare fix: the silver helm; common.js glareGuard)
await D.mount({ shots, directors, reset, light, grade: () => 'none', soundtrack, wavBase64, watch: [] });
Object.assign(window.pilot, {
  cast: people, fps: FPS, THREE: T, compacted, times: E, shotsList: SHOTS, lines: LINES, sound: SOUND,
  debug: { tpl: COURT_TPL, stage, rig, cams, people, court: COURT_ARMY, gaps: gapsReport, propKeys: () => Object.fromEntries([bram, emperor, vesper, selene, att[0]].map(f => [f.name, Object.keys(f.props ?? {})])),
    crown: () => CROWN && ({ rot: CROWN.rotation.toArray().slice(0, 3), pos: CROWN.position.toArray(), vis: CROWN.visible, parent: CROWN.parent?.name, compact: CROWN.userData.compact }),
    acting: () => Object.keys(acting), takes: () => ({ PH, isNew: Object.keys(OLD_HASH).map(isNew) }),
    solid: p => !!stage.world?.getVoxel?.(Math.floor(p[0]), Math.floor(p[1]), Math.floor(p[2])),
    where(t) { window.pilot.renderFrame(t); const r = v => v.toArray().map(x => +x.toFixed(2)); return { emperor: r(headOf(emperor, 0)), bram: r(headOf(bram, 0)), selene: r(headOf(selene, 0)), vesper: r(headOf(vesper, 0)) }; },
    ndc(t, p) { window.pilot.renderFrame(t); const v = V(...p).project(stage.camera); return [Math.round((v.x + 1) * 640), Math.round((1 - v.y) * 360), +v.z.toFixed(3)]; } },
  drawCalls(t) { window.pilot.renderFrame(t); const r = stage.renderer; r.render(stage.scene, stage.camera); const calls = r.info.render.calls, triangles = r.info.render.triangles;
    const sm = stage.sun?.castShadow; if (stage.sun) stage.sun.castShadow = false; r.render(stage.scene, stage.camera); const main = r.info.render.calls; if (stage.sun) stage.sun.castShadow = sm;
    const figs = people.filter(a => a.visible).map(a => { let n = 0; a.traverseVisible(o => { if (o.isMesh) n++; }); return `${a.name}:${n}`; });
    return { calls, main, triangles, figs }; },
  focusAt(t) { window.pilot.renderFrame(t); const id = SHOT_OF(t).id, c = cams[id](t); return CS.readableOf(c, { figures: people.filter(a => a.visible), copies: [] }); },
});

// ---- check-film-solids.mjs: nothing goes through anything solid. The crowd's copies (what the army drew) and the figures against the
// world's blocks and the set pieces (B-20: a mourner was inside the stone).
const SOLID_FREE = new Set(['TORCH', 'WALL_TORCH', 'LANTERN', 'SHORT_GRASS', 'TALL_GRASS', 'POPPY', 'DANDELION', 'OAK_LEAVES', 'SPRUCE_LEAVES', 'CHERRY_LEAVES', 'MANGROVE_LEAVES', 'PINK_PETALS', 'LILY_PAD', 'WATER', 'LAVA', 'DARK_OAK_FENCE', 'OAK_FENCE', 'VINE', 'DEAD_BUSH', 'WHEAT', 'IRON_BARS', 'GLASS'].map(k => BLOCKS[k]).filter(Boolean));
const solidAtV = (x, y, z) => { const id = stage.world?.getVoxel?.(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !SOLID_FREE.has(id) ? id : 0; };
window.pilot.copies = () => LAST_COPIES; // (the crowd copies drawn in the last frame: check-film-solids tests people against them)
window.pilot.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 12 } = {}) => {
  const found = [], bx = new T.Box3(), mb = new T.Box3(), P3 = new T.Vector3();
  const shownObj = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
  const SETS = [['the bier', BIER], ['the throne', THRONE], ...LOWERED.map((l, i) => [`the lowered flag ${i}`, l])];
  for (let tt = from; tt <= to; tt = +(tt + step).toFixed(4)) {
    window.pilot.renderFrame(tt); scene.updateMatrixWorld(true);
    const sets = SETS.filter(([, o]) => shownObj(o)).map(([name, o]) => [name, new T.Box3().setFromObject(o).expandByScalar(-.03)]);
    for (const c of LAST_COPIES) {
      const y0 = c.y ?? FLOOR; let hit = null;
      for (const dx of [-.22, 0, .22]) for (const dz of [-.22, 0, .22]) for (const h of [.3, .9, 1.5]) if (!hit) { const id = solidAtV(c.x + dx, y0 + h * (c.tall ?? 1), c.z + dz); if (id) hit = `a block (id ${id}) at ${[c.x + dx, y0 + h, c.z + dz].map(v => Math.floor(v))}`; }
      for (const [name, box] of sets) if (!hit && c.x > box.min.x - .2 && c.x < box.max.x + .2 && c.z > box.min.z - .2 && c.z < box.max.z + .2 && y0 + .5 > box.min.y && y0 + .5 < box.max.y) hit = name;
      if (hit) found.push([`copy ${c.key} at (${c.x.toFixed(2)}, ${c.z.toFixed(2)})`, hit, tt]);
    }
    for (const a of people) {
      if (!shownObj(a)) continue; const g = a.userData.gait ?? {}; if (g.sit || g.lie || g.ride) continue;
      bx.makeEmpty(); a.traverse(o => { if (o.isMesh && shownObj(o) && !o.material?.transparent && !o.isPoints) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); bx.union(mb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } });
      if (bx.isEmpty()) continue; const sz = bx.getSize(P3).multiplyScalar(.12); bx.expandByVector(sz.negate()); let hit = null;
      for (const fx of [.3, .5, .7]) for (const fy of [.3, .55, .8]) for (const fz of [.3, .5, .7]) if (!hit) { const x = bx.min.x + (bx.max.x - bx.min.x) * fx, y = bx.min.y + (bx.max.y - bx.min.y) * fy, z = bx.min.z + (bx.max.z - bx.min.z) * fz, id = solidAtV(x, y, z); if (id) hit = `a block (id ${id}) at ${[x, y, z].map(v => Math.floor(v))}`; }
      if (hit) found.push([a.name, hit, tt]);
    }
    if (Math.round(tt / step) % 12 === 0) await new Promise(r => setTimeout(r, 0));
  }
  const out = [];
  for (const [what, through, tt] of found) { const last = out.findLast(o => o.what === what && o.through === through); if (last && tt - last.to <= step * 1.5) last.to = tt; else out.push({ what, through, from: tt, to: tt }); }
  return out.sort((a, b) => a.from - b.from);
};
