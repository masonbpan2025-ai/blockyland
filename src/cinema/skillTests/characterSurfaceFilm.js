// Skill test for film/guides/CHARACTER_SURFACE.md: three of our own figures (bare skin and hair; cloth, a hood and a
// cape; full armour with trims that glow) turn in place in close-up under two looks each, stand together against a
// set, a rank of fourteen armoured soldiers (three men, dealt in turn) stands in fog, and three figures of The Age of
// Broken Blocks stand as the series builds them and then after the one call. The acts and the reference shots they are paired with
// are in characterSurfaceStory.js and on screen. Every figure exists twice: surfaced (src/cinema/cineFigureSurface.js)
// and plain (the cast kit as the films used it). The "before" acts show the plain ones; ?surface=plain shows the
// plain ones in every act, which is the control film/scripts/check-film-surface.mjs must fault.
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { CHARACTER_SURFACE_STORY as story, ACTS } from './characterSurfaceStory.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from '../claudeStage.js';
import { clamp, ease } from '../claudeActors.js';
import { createDirector, v } from '../claudeDirector.js';
import { buildCast, buildSeriesCast } from './characterSurfaceCast.js';
import { createModelArmy, crowdFigures } from '../cineArmy.js';
import { watchLayers, DEPTH_STEP } from '../../outfitLayers.js';
// the layers' watch, fast (outfitLayers.js): the matrices were just made, and only pieces near a piece on another bone are compared
const WATCH = { fresh: true, quick: true };
import { compactCast, compactPilot } from '../cineCompact.js';
import { createFlickerProbe, orbitViews } from '../cineFlicker.js';
import { createLookRig, createLookProbe, LOOKS } from '../cineLook.js';
import { createSurfaceProbe, createSurfacedArmy, auditFigure, judgeAudit, KINDS, STEEL } from '../cineFigureSurface.js';
import { createEpicSound } from '../epicSound.js';
import { wavBase64 } from '../claudeSound.js';

const PI = Math.PI;
const smooth = (a, b, x) => ease(clamp((x - a) / (b - a)));
const QUERY = (() => { try { return new URLSearchParams(location.search); } catch { return new URLSearchParams(''); } })();
const PLAIN_ALL = QUERY.get('surface') === 'plain';
// a trial knob for the steel's material, read before the cast is built: ?steel=<metalness>,<roughness>[,n] (n: paint
// nearer neutral). Round 02 used it to try steel under goldenHour and neutral (CHARACTER_SURFACE.md, "Steel under a warm key").
if (QUERY.get('steel')) { const [metal, rough, paint] = QUERY.get('steel').split(','); if (metal) KINDS.steel.metalness = +metal; if (rough) KINDS.steel.roughness = +rough; if (paint === 'n') Object.assign(STEEL, { base: '#383c48', mid: '#4c5160', plate: '#646978', dark: '#262a36' }); }

// ------------------------------------------------------------------ the set: a meadow under a warm ridge
// The figures stand near the origin facing south (+z); every lens is south of them and looks north at a hedge 7 blocks
// behind them and, over it, a terraced ridge of terracotta, granite and stone. Round 01 had the ridge alone behind the
// heads: lit skin is that ridge's colour, and a face stood 8% off it (F5). Skin cannot be chosen, so what is behind a
// head is: dark foliage, as in the reference's close-ups. Under their feet the meadow is gravel: the rank's dark legs
// stood L 25 on grass of L 27 (F7). The palette is chosen against the set: CHARACTER_SURFACE.md, 6.
const GY = 3;
const stage = await createStage({ seed: 47, chunks: 3, cine: true });
const { scene, put } = stage;
const noise = (x, z, s) => { const x0 = Math.floor(x), z0 = Math.floor(z), fx = x - x0, fz = z - z0, u = fx * fx * (3 - 2 * fx), w = fz * fz * (3 - 2 * fz); return (rand(x0, z0, s) * (1 - u) + rand(x0 + 1, z0, s) * u) * (1 - w) + (rand(x0, z0 + 1, s) * (1 - u) + rand(x0 + 1, z0 + 1, s) * u) * w; };
function rise(x, z) {
  const north = Math.max(0, -z - 11), side = Math.max(0, Math.abs(x) - 22);
  const h = north ** 1.2 * .55 * (.5 + noise(x / 14, z / 14, 3)) + side ** 1.1 * .35 * (.4 + noise(x / 12, z / 12, 5));
  return Math.max(0, Math.min(30, Math.round(h < 2 ? h : 3 * Math.round(h / 3)))); // terraces three blocks high
}
const H = new Map(), riseAt = (x, z) => { const k = x * 4096 + z; let h = H.get(k); if (h === undefined) H.set(k, h = rise(x, z)); return h; };
const groundAt = (x, z) => GY + riseAt(Math.floor(x), Math.floor(z));
const BANDS = [B.TERRACOTTA, B.BROWN_TERRACOTTA, B.GRANITE, B.LIGHT_GRAY_TERRACOTTA, B.TERRACOTTA, B.STONE]; // warm, muted and darker than a lit face: orange and red sandstone took the skin's own colour
const PLANTS = new Set([B.SHORT_GRASS, B.FERN, B.POPPY, B.DANDELION, B.CORNFLOWER]);
const CLEAR = (x, z) => Math.abs(x) < 12 && z > -6 && z < 16;
function tree(x, z, h, log, leaves) {
  const g = groundAt(x, z);
  for (let y = g; y < g + h; y++) put(x, y, z, log);
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = h - 2; dy <= h + 1; dy++) { if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy - h) * 2 > 3) continue; if (dx || dz || dy >= h) put(x + dx, g + dy, z + dz, leaves); }
}
const PARADE = (x, z) => Math.abs(x) < 9 && z > -5 && z < 3; // where the figures stand: pale gravel
for (let x = -48; x <= 47; x++) for (let z = -48; z <= 47; z++) {
  const h = riseAt(x, z), top = 2 + h;
  for (let y = 0; y <= top; y++) put(x, y, z, h === 0 ? (y === top ? (PARADE(x, z) ? B.GRAVEL : B.GRASS) : B.DIRT) : BANDS[Math.floor((y + 2 * noise(x / 9, z / 9, 8)) / 3) % BANDS.length]);
  if (h === 0 && !CLEAR(x, z)) { const r = rand(x, z, 13); if (r < .07) put(x, top + 1, z, B.SHORT_GRASS); else if (r < .09) put(x, top + 1, z, [B.POPPY, B.DANDELION, B.CORNFLOWER][Math.floor(rand(x, z, 14) * 3)]); else if (r < .1) put(x, top + 1, z, B.FERN); }
}
// the hedge: 3 to 5 blocks of leaves, two deep, with a gap either side of the middle
for (let x = -13; x <= 13; x++) { if (x === -6 || x === 7) continue; const hh = 3 + Math.round(2 * noise(x / 3, 1, 21)); for (let dz = 0; dz < 2; dz++) for (let y = 0; y < hh - dz; y++) put(x, groundAt(x, -7 - dz) + y, -7 - dz, noise(x / 2, y / 2, 23) < .4 ? B.SPRUCE_LEAVES : B.OAK_LEAVES); }
tree(-15, -8, 6, B.ACACIA_LOG, B.ACACIA_LEAVES); tree(16, -9, 6, B.OAK_LOG, B.OAK_LEAVES); tree(-20, 4, 5, B.OAK_LOG, B.OAK_LEAVES); tree(21, 3, 6, B.ACACIA_LOG, B.ACACIA_LEAVES);
meshWorld(stage, { surfaces: { pbr: true } });
Object.assign(stage, addSkyAndHorizon(stage, [
  [0, -150, 0, 1, 16, 0xa08a7a, 2], [150, 0, 1, 0, 14, 0x96948c, 4], [-150, 0, 1, 0, 14, 0x908e92, 6], [0, 150, 0, -1, 16, 0x8a8a8a, 8],
]), { groundAt, lookPass: id => PLANTS.has(id) });
const rig = createLookRig(stage);

// ------------------------------------------------------------------ the figures, each twice
const made = { on: buildCast({ surfaced: true }), off: buildCast({ surfaced: false }) };
const NAMES = ['tamsin', 'odo', 'alwen'];
// three figures of the series, as it builds them (kit) and after the one call (one)
const series = { one: buildSeriesCast({ surfaced: true }), kit: buildSeriesCast({ surfaced: false }) };
const SERIES = ['haldor', 'galen', 'guard'];
const castOn = NAMES.map(n => made.on[n]), castOff = NAMES.map(n => made.off[n]), cast = [...castOn, ...castOff, ...SERIES.map(n => series.one[n]), ...SERIES.map(n => series.kit[n])];
// the rank: fourteen soldiers from three templates dealt in turn (surfaced), and fourteen copies of the kit's one (plain)
const RANK = 14;
const armyOn = createSurfacedArmy(scene, createModelArmy, { n: RANK, kind: 'foot', figures: made.on.soldiers }).army;
const armyOff = createModelArmy(scene, { n: RANK, kind: 'foot', figure: made.off.soldier });
const SLOTS = Array.from({ length: RANK }, (_, i) => { const row = i < 8 ? 0 : 1, k = row ? i - 8 : i, n = row ? 6 : 8; return { x: (k - (n - 1) / 2) * 1.25 + (row ? .2 : 0) + .12 * (rand(i, 2, 5) - .5), z: -1.2 - row * 1.5 + .2 * (rand(i, 3, 5) - .5), yaw: PI + .18 * (rand(i, 4, 5) - .5), tall: .96 + .09 * rand(i, 6, 5), s: i }; });

const D = await createDirector({ story, stage, cast, audioDir: null });
for (const set of [series.one, series.kit]) { // a change of expression inside the "after" shot: the kit's face is redrawn, and stays clean
  D.expressions(set.haldor.name, [[0, 'stern'], [28.9, 'warm'], [30.0, 'determined']]);
  D.expressions(set.galen.name, [[0, 'calm'], [28.6, 'knowing']]);
  D.expressions(set.guard.name, [[0, 'stern']]);
}
for (const set of [made.on, made.off]) {
  D.expressions(set.tamsin.name, [[0, 'calm'], [1.0, 'curious'], [2.2, 'warm'], [15.4, 'determined'], [18.6, 'calm']]);
  D.expressions(set.odo.name, [[0, 'calm'], [5.2, 'thinking'], [6.6, 'knowing'], [15.4, 'stern'], [18.4, 'calm']]);
  D.expressions(set.alwen.name, [[0, 'stern'], [9.6, 'determined'], [12.0, 'stern'], [13.2, 'determined'], [15.4, 'stern'], [19.0, 'determined']]);
}

// where they stand: a line across the meadow, each turned a little its own way
const AT = { tamsin: [-1.55, .35, PI + .2], odo: [0, 0, PI], alwen: [1.6, .3, PI - .22] };
// The close shots: who, from which side of them the lens stands, and how far. In a close act the figure faces the
// lens and turns 13 to 30 degrees to the lens's own side and back, so every plane changes its angle to the key and the
// face never crosses the lens's axis: side: 'face' puts the key where the face is turned at the shot's first frame and
// keeps it there. Round 01 swung each figure from 35 degrees one way to 20 the other, and a face was in shade for two
// thirds of its close-up (F5).
const CLOSE = [
  { at: 0.0, to: 2.2, who: 'tamsin', side: .95, dist: 2.8 }, { at: 2.2, to: 4.4, who: 'tamsin', side: -.8, dist: 2.7 },
  { at: 4.4, to: 6.6, who: 'odo', side: -.9, dist: 2.9 }, { at: 6.6, to: 8.8, who: 'odo', side: .85, dist: 2.8 },
  { at: 8.8, to: 11.0, who: 'alwen', side: -.95, dist: 3.2 }, { at: 11.0, to: 13.2, who: 'alwen', side: -.95, dist: 3.2 }, { at: 13.2, to: 15.4, who: 'alwen', side: .9, dist: 3.1 },
];
const closeAt = (name, t) => CLOSE.find(c => c.who === name && t >= c.at && t < c.to);
const yawOf = (name, t) => { const c = closeAt(name, t); if (!c) return AT[name][2]; const u = (t - c.at) / (c.to - c.at); return PI + Math.atan2(c.side, c.dist) + Math.sign(c.side) * (.22 + .3 * Math.sin(PI * u) ** 2); };
const SER_AT = { haldor: [-.75, .25, PI + .16], galen: [.8, .1, PI - .12], guard: [1.95, -.9, PI - .3] };
function directAll(t) {
  const act = ACTS.findLast(a => t >= a.from) ?? ACTS[0], plainNow = PLAIN_ALL || act.tag === 'before', rankNow = t >= 20.4 && t < 26, seriesNow = t >= 26;
  for (const [set, on] of [[made.on, !plainNow], [made.off, plainNow]]) {
    const { tamsin, odo, alwen } = set;
    const sway = (s, k = 1) => ({ headYaw: (t < 15.4 ? .06 : .14) * k * Math.sin(t * .8 + s), headPitch: .04 * Math.sin(t * 1.1 + s * 2), twist: .05 * Math.sin(t * .6 + s) }); // in a close act the head stays on its side of the lens
    const group = t >= 15.4 && t < 20.4, lift = smooth(11.6, 12.3, t) * (1 - smooth(13.0, 13.2, t)) + smooth(18.2, 19.0, t) * (1 - smooth(20.2, 20.4, t));
    D.still(tamsin, AT.tamsin[0], AT.tamsin[1], yawOf('tamsin', t), t, { ...sway(1), armL: [.1, -.14], elbowL: .5, armR: [.22, .12], elbowR: .9 + .1 * Math.sin(t * .7), crouch: .03, tilt: .03, ...(group ? { look: set.alwen, lookAmt: .4 } : {}) });
    D.still(odo, AT.odo[0], AT.odo[1], yawOf('odo', t), t, { ...sway(2, .8), armL: [.3, -.1], elbowL: 1.0, armR: [.26, .1], elbowR: 1.1, lean: .03 });
    D.still(alwen, AT.alwen[0], AT.alwen[1], yawOf('alwen', t), t, { ...sway(3, .7), armL: [.08, -.16], elbowL: .35, armR: [.2 + .75 * lift, .14], elbowR: .5 + .95 * lift, twist: .06, crouch: .02 });
    // after the director has posed them (acting a figure shows it). A close act is about one figure: the other two
    // stood half in its frame, in focus, once the lens came nearer (round 02's first stills)
    for (const [n, f] of [['tamsin', tamsin], ['odo', odo], ['alwen', alwen]]) f.visible = on && t < 20.4 && (t >= 15.4 || !!closeAt(n, t));
  }
  // the series' three: the kit's in the "before", the one call's after
  for (const [set, on] of [[series.one, !plainNow], [series.kit, plainNow]]) {
    const { haldor, galen, guard } = set, sw = s => ({ headYaw: .08 * Math.sin(t * .8 + s), headPitch: .03 * Math.sin(t * 1.1 + s * 2), twist: .04 * Math.sin(t * .6 + s) });
    D.still(haldor, SER_AT.haldor[0], SER_AT.haldor[1], SER_AT.haldor[2], t, { ...sw(1), armL: [.08, -.16], elbowL: .35, armR: [.16, .14], elbowR: .55, crouch: .02 });
    D.still(galen, SER_AT.galen[0], SER_AT.galen[1], SER_AT.galen[2], t, { ...sw(2), armL: [.3, -.1], elbowL: 1.0, armR: [.26, .1], elbowR: 1.1, lean: .03 });
    D.still(guard, SER_AT.guard[0], SER_AT.guard[1], SER_AT.guard[2], t, { ...sw(3) });
    for (const f of [haldor, galen, guard]) f.visible = on && seriesNow;
  }
  // the rank: each soldier his own height, turn of the head and shift of weight
  const men = SLOTS.map(s => ({ x: s.x, z: s.z, y: GY, yaw: s.yaw + .05 * Math.sin(t * .5 + s.s), tall: s.tall, phase: 0, stride: 0, armR: .18 + .06 * Math.sin(t * .7 + s.s * 1.7), armL: .1 + .05 * Math.sin(t * .6 + s.s), elbowR: .45 + .1 * Math.sin(t * .5 + s.s * 2.1), elbowL: .3, headPitch: .04 * Math.sin(t * .9 + s.s * 1.3) }));
  if (rankNow && !plainNow) armyOn.draw(men); else armyOn.hide();
  if (rankNow && plainNow) armyOff.draw(men); else armyOff.hide();
  for (const a of cast) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a, WATCH); }
}

// the light of a shot without a look (?look=off): the stage's plain day
const DAY = { sun: [-.45, .78, .45], sunColor: 0xfff0d8, sunI: 2.9, hemiSky: 0xd8e6f6, hemiGround: 0x8a8a6a, hemiI: 1.5, top: 0x5f98d8, horizon: 0xdfe8ee, glow: 0xfff2d0, fog: 0xd4dde4, exposure: 1.0, hills: 0x8a9a8a, focus: [0, GY, 0] };

// ------------------------------------------------------------------ shots
const head = a => D.headPos(a).clone();
const now = name => (t => { const act = ACTS.findLast(a => t >= a.from) ?? ACTS[0]; return (PLAIN_ALL || act.tag === 'before' ? made.off : made.on)[name]; });
/** A close lens on one figure: south of it, `side` to the east, `up` above its eyes, pushing in; aimed between the
 *  face and the chest so the head, the shoulders and the breast are in the picture. */
const close = (name, { up = 0, fov = 30, roll = 0, drop = .12, t0 }) => (t, k) => { const a = now(name)(t0), [x, z] = AT[name], h = head(a), { side, dist } = closeAt(name, t0); return { pos: v(x + side, h.y + up, z + dist - .32 * k), look: v(x, h.y - drop, z), fov, roll }; };
const nowS = name => (t => (PLAIN_ALL || (ACTS.findLast(a => t >= a.from) ?? ACTS[0]).tag === 'before' ? series.kit : series.one)[name]);
const seriesThree = t => SERIES.map(n => nowS(n)(t));
// the picture is letterboxed to 0.83 of the frame's height: at 4.1 blocks and 32 degrees it holds 1.9 blocks, thigh to hat
const seriesCam = (t, k) => ({ pos: v(.3 - .45 * k, GY + 1.62, 4.5 - .25 * k), look: v(.45, GY + 1.58, 0), fov: 32, roll: .03 });
const seriesClose = (t, k) => { const h = head(nowS('haldor')(t)); return { pos: v(SER_AT.haldor[0] - .75, h.y - .12, SER_AT.haldor[1] + 3.6 - .3 * k), look: v(SER_AT.haldor[0] + .05, h.y - .3, SER_AT.haldor[1]), fov: 30, roll: -.05 }; }; // his circlet inside the letterbox
const sub = name => t => now(name)(t);
const three = t => NAMES.map(n => now(n)(t));
const mediumCam = (t, k) => ({ pos: v(-1.1 + .7 * k, GY + .62, 5.9 - .45 * k), look: v(.05, GY + 1.5, .2), fov: 36, roll: -.04 });
const rankCam = (t, k) => ({ pos: v(-3.6 + 2.6 * k, GY + .8, 5.2), look: v(-.6 + 1.1 * k, GY + 1.45, -1.6), fov: 40 });
const L = (name, subject, more = {}) => ({ name, subject, side: 'face', ...more });
const shots = rig.shots([
  { at: 0.0, scene: 'meadow', name: 'skin and hair: goldenHour', cam: close('tamsin', { t0: 0, up: -.05, roll: .05 }), look: L('goldenHour', sub('tamsin')) },
  { at: 2.2, scene: 'meadow', name: 'skin and hair: neutral', cam: close('tamsin', { t0: 2.2, up: .05 }), look: L('neutral', sub('tamsin')) },
  { at: 4.4, scene: 'meadow', name: 'cloth and hood: goldenHour', cam: close('odo', { t0: 4.4, up: -.3, drop: .14, roll: -.06 }), look: L('goldenHour', sub('odo')) },
  { at: 6.6, scene: 'meadow', name: 'cloth and hood: neutral', cam: close('odo', { t0: 6.6, up: .1, drop: .14 }), look: L('neutral', sub('odo')) },
  { at: 8.8, scene: 'meadow', name: 'Before: armour from the kit', cam: close('alwen', { t0: 8.8, up: -.3, drop: .1, roll: .07 }), look: L('goldenHour', sub('alwen')), lookCheck: false, surfaceCheck: false },
  { at: 11.0, scene: 'meadow', name: 'After: armour, goldenHour', cam: close('alwen', { t0: 11.0, up: -.3, drop: .1, roll: .07 }), look: L('goldenHour', sub('alwen')) },
  { at: 13.2, scene: 'meadow', name: 'armour: neutral', cam: close('alwen', { t0: 13.2, up: -.1, drop: .1, roll: -.05 }), look: L('neutral', sub('alwen')) },
  { at: 15.4, scene: 'meadow', name: 'Before: the three from the kit', cam: mediumCam, look: L('goldenHour', three), lookCheck: false, surfaceCheck: false },
  { at: 17.0, scene: 'meadow', name: 'After: the three against the set', cam: mediumCam, look: L('goldenHour', three) },
  { at: 20.4, scene: 'meadow', name: 'Before: a rank from the kit', cam: rankCam, look: { name: 'overcastBattle', subject: () => v(0, GY + 1.4, -1.6) }, lookCheck: false, surfaceCheck: false },
  { at: 22.0, scene: 'meadow', name: 'After: a rank of fourteen', cam: rankCam, look: { name: 'overcastBattle', subject: () => v(0, GY + 1.4, -1.6) } },
  { at: 26.0, scene: 'meadow', name: 'Before: Haldor, Galen and a guard as the series builds them', cam: seriesCam, look: L('neutral', seriesThree), lookCheck: false, surfaceCheck: false },
  { at: 27.8, scene: 'meadow', name: 'After: the same three, one call each', cam: seriesCam, look: L('neutral', seriesThree) },
  { at: 30.0, scene: 'meadow', name: 'After: Haldor close, goldenHour', cam: seriesClose, look: L('goldenHour', nowS('haldor')) },
]);
const shotAt = t => shots.findLast(s => t >= s.at) ?? shots[0];
function light(sceneName, t) {
  const shot = shotAt(t); if (shot.look && rig.enabled) return;
  rig.off(); applyLook(stage, DAY, { fogNear: 30, fogFar: 120 });
}

function overlay(ink, t) {
  const act = ACTS.findLast(a => t >= a.from); if (!act) return;
  const a = Math.min(1, (t - act.from) / .25, (act.to - t) / .2); if (a <= 0) return;
  ink.save(); ink.globalAlpha = Math.max(0, a);
  ink.textAlign = 'left'; ink.shadowColor = 'rgba(0,0,0,.9)'; ink.shadowBlur = 8; ink.shadowOffsetY = 1;
  const before = act.tag === 'before' || PLAIN_ALL;
  ink.font = '700 30px Georgia'; ink.fillStyle = before ? '#ffb4a8' : '#fff4dc'; ink.fillText(PLAIN_ALL && act.tag !== 'before' ? `${act.title} (plain control)` : act.title, 40, 86);
  ink.font = '500 15px Georgia'; ink.fillStyle = '#f0e6cc'; ink.fillText(act.note, 41, 110);
  ink.restore();
}

async function soundtrack() {
  const sr = 48000, ctx = new OfflineAudioContext(2, Math.ceil(story.duration * sr), sr), E = createEpicSound(ctx, { reverbSec: 1.4 });
  E.strings(0, 8.8, ['D3', 'A3', 'F#4'], { gain: .026 }); E.strings(8.8, 6.6, ['B2', 'F#3', 'D4'], { gain: .028 });
  E.strings(15.4, 5, ['G2', 'D3', 'B3'], { gain: .028 }); E.strings(20.4, 5.6, ['E2', 'B2', 'G3'], { gain: .028, trem: .15 }); E.strings(26, 6, ['D3', 'A3', 'F#4'], { gain: .028 });
  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

// Theater Mode: every figure is drawn in a few calls (cineCompact.js). ?compact=0 draws the figures' own pieces; the checks' pages do too.
const compacted = compactCast(cast, { rig });
await D.mount({ shots, directors: { meadow: directAll }, reset: () => {}, light, grade: () => 'none', overlay, soundtrack, wavBase64 });

// ------------------------------------------------------------------ hooks for the checks
const P = window.pilot;
P.cast = cast; P.debug = { stage, cast, rig }; P.THREE = T; P.crowd = () => crowdFigures(); P.compact = Object.assign(compactPilot(), { cast: compacted }); P.watch = WATCH;
P.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration, look: typeof s.look === 'string' ? s.look : s.look?.name ?? null, lookCheck: s.lookCheck !== false, surfaceCheck: s.surfaceCheck !== false }));
P.looks = LOOKS;
P.lookProbe = createLookProbe({ stage, rig, cast, render: t => P.renderFrame(t) });
/** check-film-surface.mjs: every figure's surfaces in the frame at t, measured and judged. */
P.surfaceProbe = createSurfaceProbe({ stage, cast, render: t => P.renderFrame(t), subjects: () => rig.current.actors });
/** The rank's soldiers: createSurfacedArmy audits its templates itself and the probe reports them with the crowd; only
 *  the plain control's one soldier (an army made without it) is handed over here. */
P.surfaceTemplates = () => { if (!PLAIN_ALL) return []; const f = made.off.soldier(), a = auditFigure(f); return [{ name: 'soldier-plain', copies: RANK, audit: a, problems: judgeAudit(a) }]; };
/** Flicker in pixels (cineFlicker.js, check-film-flicker.mjs): the film's camera at each time and close orbit views
 *  round each figure at grazing angles, where two pieces would take turns if they lay flush. */
const FLICKER = createFlickerProbe({ renderer: stage.renderer });
P.flicker = ({ times = [1.1, 5.5, 12.1, 18.8, 28.9], orbit = true, depth, minPixels = 10, size } = {}) => {
  const keep = { ...DEPTH_STEP }; if (depth) Object.assign(DEPTH_STEP, depth);
  const out = [];
  try {
    for (const t of times) {
      P.renderFrame(t);
      for (const a of cast) {
        if (!a.visible) continue;
        const cams = [stage.camera, ...(orbit ? orbitViews(a, { camera: stage.camera }) : [])];
        for (const q of FLICKER([a], cams, { minPixels, size })) out.push({ t, actor: a.name, ...q });
      }
    }
  } finally { Object.assign(DEPTH_STEP, keep); }
  return out;
};
const solidAt = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !PLANTS.has(id); };
const shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
P.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 12, times } = {}) => {
  const found = [], box = new T.Box3(), m = new T.Box3(), s = new T.Vector3();
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (const t of ts) {
    P.renderFrame(t); scene.updateMatrixWorld(true);
    for (const a of cast) {
      if (!a.visible) continue;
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
