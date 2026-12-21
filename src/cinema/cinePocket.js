// THE POCKET KIT: a test scene copied into a cutaway, far from the clip's own set (2026-12-15; the user: "further improve
// skill usage"). A builder skipped a fitting test scene as too dear whenever it needed a place or a cast the clip's world
// does not have (a realm's ruler before his host, a prince sheltered in another realm, flashes of a far keep in a war room).
// Episode 2 of The Age of Broken Blocks then wrote seven pockets by hand (clips/flashes/*.js, clip01/flash.js,
// clip22/seen.js), and one went wrong: clip 18's flashes kept the treasury's night sky until the game sky was aimed at the
// day's sun on the flash's frames. What every pocket needs, whatever the movie, is here:
//   - where it is: far from the clip's set and from every other pocket (film/README.md, "places far apart": each place more
//     than 1.5 km from another, with its own horizon), on the game's own land (guideline 15: a land plan entry, so the game's
//     terrain in the pocket's biome runs to its own horizon; no hand-made ground plane);
//   - when it is: its frame windows, a flash exactly 9 frames (CAMERA_SHOTS section 13, the flash montage), several in a row;
//   - what is drawn: its things shown in its windows and hidden in every other frame, switched only on a cut (no pop-in);
//   - its light: its own time of day, the game sky's sun, the look's key, set on the first frame of its window and the clip's
//     own put back on the cut back (the clip 18 fix made general);
//   - its lens: a test scene's marks and lens, written in the test's coordinates, copied into the pocket by one frame.
// A movie's own adapter (episode 2: src/cinema/broken-blocks/episode-2/places.js) turns these into its world's calls.
import * as T from 'three';
import { pushIn } from './cineShots.js';

/** Metres between two places (film/README.md: every place more than 1.5 km from every other). */
export const POCKET_APART = 1500;
/** A flash is exactly 9 frames (CAMERA_SHOTS section 13). */
export const FLASH_FRAMES = 9;
/** The reference montage's sizes, a fraction of the picture's height a subject fills: a wide, a close-up, a medium, a close-up. */
export const FLASH_SIZES = [.5, 2.1, 1.0, 1.8];
/** The close of a flash to a PLACE (a pocket: a ruler before his host, a keep, a camp): 1.5 of the picture's height, wider than the
 *  montage's 2.1, so the place and the people behind read inside its 9 frames (the pocket demo's Qin flash, 2026-12-15: at 2.1 only
 *  his face and a strip of wall). Use it in place of 2.1 in flashSizes' list: flashSizes(3, [.54, FLASH_CLOSE, 1.0]). */
export const FLASH_CLOSE = 1.5;

// ------------------------------------------------------------------ where: a pocket far from the set and from each other
/** An area as a box [x0, z0, x1, z1] (world x, z): a box, { box }, or { centre: [x, z], half }. */
export function boxOf(a) {
  if (Array.isArray(a) && a.length === 4) return a;
  if (a?.box) return a.box;
  if (a?.centre) { const [x, z] = a.centre, h = a.half ?? 0; return [x - h, z - h, x + h, z + h]; }
  throw new Error('cinePocket.boxOf: an area is [x0, z0, x1, z1], { box } or { centre, half }');
}
/** Metres between two boxes (0 when they touch or overlap). */
export function gapBetween(a, b) {
  const [ax0, az0, ax1, az1] = boxOf(a), [bx0, bz0, bx1, bz1] = boxOf(b);
  return Math.hypot(Math.max(bx0 - ax1, ax0 - bx1, 0), Math.max(bz0 - az1, az0 - bz1, 0));
}
const snap = (v, g) => Math.round(v / g) * g;

/**
 * A place for a pocket: its centre and its box (`half` metres each way), at least `apart` metres from every area in
 * `taken` (the clip's set, the world's other places, the pockets placed before it). `prefer`: a centre tried first (a
 * realm's own place in the world, when this clip does not build it: the pocket then stands where the story's map puts
 * it). Else candidates on rings round `from` (radius apart + half, growing by `step`; `spokes` a ring), the first that is
 * far enough; centres snapped to `grid` (16: a chunk). Deterministic.
 * -> { centre: [x, z], box: [x0, z0, x1, z1], half, gap (metres to the nearest taken area), preferred: bool }
 */
export function placePocket({ taken = [], apart = POCKET_APART, half = 32, prefer = null, from = [0, 0], step = 250, rings = 40, spokes = 16, grid = 16 } = {}) {
  const boxes = taken.map(boxOf);
  const at = (x, z) => { const c = [snap(x, grid), snap(z, grid)], box = [c[0] - half, c[1] - half, c[0] + half, c[1] + half];
    const gap = boxes.length ? Math.min(...boxes.map(b => gapBetween(box, b))) : Infinity; return { centre: c, box, half, gap }; };
  if (prefer) { const p = at(prefer[0], prefer[1]); if (p.gap >= apart) return { ...p, preferred: true }; }
  for (let r = 0; r < rings; r++) {
    const R = apart + half + r * step;
    for (let s = 0; s < spokes; s++) {
      const a = (s + (r % 2) * .5) / spokes * Math.PI * 2, p = at(from[0] + R * Math.cos(a), from[1] + R * Math.sin(a));
      if (p.gap >= apart) return { ...p, preferred: false };
    }
  }
  throw new Error(`cinePocket.placePocket: no place ${apart} m from ${boxes.length} areas within ${rings} rings`);
}
/** Several pockets, each far from `taken` and from the ones placed before it: specs { name: { half, prefer } } -> { name: pocket }. */
export function placePockets(specs, { taken = [], ...o } = {}) {
  const out = {}, all = [...taken];
  for (const [name, spec] of Object.entries(specs)) { const p = placePocket({ ...o, ...spec, taken: all }); out[name] = { name, ...p }; all.push(p.box); }
  return out;
}

// ------------------------------------------------------------------ when: frame windows
/** Seconds snapped to the frame. */
export const onFrame = (t, fps = 30) => Math.round(t * fps) / fps;
/**
 * Flashes in a row from `start` (snapped to a frame), each exactly `frames` frames: names -> [{ name, at, end, frames }].
 * The edges are frame times, so a cut list made from them (cineShots.sequence) has its cuts on the same frames.
 */
export function flashWindows(start, names, { fps = 30, frames = FLASH_FRAMES } = {}) {
  const f0 = Math.round(start * fps);
  return names.map((name, i) => ({ name, at: (f0 + i * frames) / fps, end: (f0 + (i + 1) * frames) / fps, frames }));
}
/** The parts of a clip's cut list for flashes ([[name, seconds], ...], as the episode's timelines write them). */
export const flashParts = (names, { fps = 30, frames = FLASH_FRAMES } = {}) => names.map(n => [n, frames / fps]);
/**
 * The windows of a cut list's shots: shots [{ name, at }] (each ends where the next starts, or at its own `end`, or at
 * `end`), byShot { shotName: pocketName } -> [{ name: shotName, pocket, at, end }] in film order.
 */
export function windowsOf(shots, byShot, { end = shots.end ?? Infinity } = {}) {
  const out = [];
  shots.forEach((s, i) => { const pocket = byShot[s.name]; if (pocket) out.push({ name: s.name, pocket, at: s.at, end: s.end ?? shots[i + 1]?.at ?? end }); });
  return out;
}
/** The window holding t (half-open: [at, end)), or null. eps: the cut's own slack (the director's shotAt). */
export function windowAt(windows, t, eps = 1e-6) {
  for (const w of windows) if (t >= w.at - eps && t < w.end - eps) return w;
  return null;
}
/**
 * What is wrong with a clip's windows: an edge that is not a cut (the pocket would show or hide inside a shot: a pop-in),
 * two windows that overlap, a flash that is not `frames` frames. cuts: the film's cut times (every shot's start, and its end).
 * -> [{ kind: 'edge' | 'overlap' | 'flash', name, t, what }]
 */
export function checkWindows(windows, cuts, { fps = 30, eps = .5 / 30, frames = FLASH_FRAMES } = {}) {
  const out = [], isCut = t => cuts.some(c => Math.abs(c - t) <= eps);
  const sorted = [...windows].sort((a, b) => a.at - b.at);
  for (const w of sorted) {
    for (const [edge, t] of [['start', w.at], ['end', w.end]]) if (!isCut(t)) out.push({ kind: 'edge', name: w.name, t, what: `the ${edge} of ${w.name} (${t.toFixed(3)} s) is not a cut: the pocket would pop in or out inside a shot` });
    if (w.flash) { const n = Math.round((w.end - w.at) * fps); if (n !== frames) out.push({ kind: 'flash', name: w.name, t: w.at, what: `${w.name} is ${n} frames, a flash is ${frames}` }); }
  }
  for (let i = 1; i < sorted.length; i++) if (sorted[i].at < sorted[i - 1].end - 1e-6) out.push({ kind: 'overlap', name: sorted[i].name, t: sorted[i].at, what: `${sorted[i].name} starts inside ${sorted[i - 1].name}` });
  return out;
}

// ------------------------------------------------------------------ what is drawn, and the light: a clip's pockets
const showThing = (x, on) => { if (!x) return; if (typeof x.show === 'function' && !x.isObject3D) x.show(on); else if (x.isObject3D) x.visible = on; };
/**
 * A clip's pockets. Each pocket is registered once with its light and its things; the clip's windows say which shot is
 * in which pocket. Every frame the clip calls `sync(t)` first (its director): the pocket of t's window is shown, every
 * other pocket hidden (the things change only when the window does, and a window's edges are cuts: checkWindows), and
 * its light comes from `light(base)` and its sky from `sky(own)`.
 *
 * add(name, { light(site, t), sun: [x, y, z], look: { ...a cinematic-look settings object }, things: [...] })
 *   light: puts the pocket's light on (its time of day, the look's key: the movie's own call, e.g. episode 2's
 *          sets.light(site, t, key, L)); sun: the direction to its sun, for the game's sky; look: the shot's look
 *          (cineLook natural: { name: 'natural', time: 'day', sun: { dir, ... } }) which `look(name, more)` completes.
 * hold(name, ...things): Object3D (its `visible`) or { show(on) } (a crowd, a set); hidden until its window.
 * setWindows(windows): [{ name, pocket, at, end }] (windowsOf); pocketAt(t): the pocket name or null.
 * light(base, { forget }): the clip's light function (site, t) wrapped: in a window the pocket's, else base; `forget()` is
 *   called on every change of pocket (a base light that caches what it set must set it again at the cut back).
 * sky(own): gameLook's `sunDirection`: the pocket's sun on its frames, else own(t) (null: the stage's own lightSun).
 */
export function createPockets({ windows = [] } = {}) {
  const P = new Map(); let W = windows, shown = undefined, lit = undefined;
  const api = {
    add(name, { light = null, sun = null, look = null, things = [] } = {}) { P.set(name, { name, light, sun, look, things: [...things] }); for (const x of things) showThing(x, false); return api; },
    hold(name, ...things) { const p = P.get(name); if (!p) throw new Error(`cinePocket: no pocket ${name}`); for (const x of things.flat()) { p.things.push(x); showThing(x, shown === name); } return api; },
    setWindows(w) { W = w; shown = undefined; lit = undefined; return api; },
    get windows() { return W; },
    get names() { return [...P.keys()]; },
    windowAt: t => windowAt(W, t),
    pocketAt: t => windowAt(W, t)?.pocket ?? null,
    /** Shows the pocket of t's window, hides the others; returns its name or null. It sets every thing again each frame (a flag on an Object3D; a crowd's own show, which does nothing when unchanged), so a thing a lens posed while it was being made, off its window, is hidden again on the next frame. */
    sync(t) {
      const name = windowAt(W, t)?.pocket ?? null;
      for (const p of P.values()) if (p.name !== name) for (const x of p.things) showThing(x, false);
      { const p = P.get(name); if (p) for (const x of p.things) showThing(x, true); } shown = name;
      return name;
    },
    light(base, { forget = null } = {}) {
      return (site, t) => {
        const name = windowAt(W, t)?.pocket ?? null;
        if (name !== lit) { lit = name; forget?.(); }
        const p = name ? P.get(name) : null;
        if (p?.light) p.light(site, t); else base?.(site, t);
      };
    },
    sky(own = null) {
      const v = new T.Vector3();
      return t => { const p = P.get(windowAt(W, t)?.pocket); if (p?.sun) return v.set(...p.sun).normalize(); return own ? own(t) : null; };
    },
    /** The look of a shot in a pocket (cineLook settings), with the shot's own subject and the rest. */
    look(name, more = {}) { const p = P.get(name); return { name: 'natural', time: 'day', sources: [], close: false, ...(p?.look ?? {}), ...more }; },
  };
  return api;
}

// ------------------------------------------------------------------ the lens: a test scene's coordinates copied into the pocket
/**
 * The frame a test scene is copied in: its origin (where the test's 0, 0, 0 is in the pocket's world) and its yaw (the
 * test turned about the vertical, as a figure's rotation.y turns it: a figure that faced yaw a faces a + yaw).
 * -> { at(x, y, z) -> Vector3, xz(x, z) -> [x, z], yaw(a) -> a + yaw, dir(dx, dz) -> [dx, dz], mark({ x, z, yaw, y }) -> the same in the world, origin, turn }
 */
export function pocketFrame({ origin = [0, 0, 0], yaw = 0 } = {}) {
  const [ox, oy, oz] = origin, c = Math.cos(yaw), s = Math.sin(yaw);
  const rot = (x, z) => [x * c + z * s, -x * s + z * c];
  const xz = (x, z) => { const [rx, rz] = rot(x, z); return [rx + ox, rz + oz]; };
  return {
    origin: [...origin], turn: yaw,
    at: (x, y, z) => { const [wx, wz] = xz(x, z); return new T.Vector3(wx, y + oy, wz); },
    xz, yaw: a => a + yaw, dir: (dx, dz) => rot(dx, dz),
    mark: m => { const [wx, wz] = xz(m.x, m.z); return { ...m, x: wx, z: wz, ...(m.yaw !== undefined ? { yaw: m.yaw + yaw } : {}), ...(m.y !== undefined ? { y: m.y + oy } : {}) }; },
  };
}
/**
 * A test scene's lens copied into the pocket: cam(t, k) written in the test's coordinates and on the test's clock
 * (shift: film time minus test time) -> (t, k) => the same lens in the pocket's world. Its pos and look are moved by the
 * frame; fov, roll and the rest are kept; a lens's focus point (a Vector3) moves with them, a focus in metres stays.
 */
export function pocketLens(frame, cam, { shift = 0 } = {}) {
  const move = p => (p?.isVector3 ? frame.at(p.x, p.y, p.z) : Array.isArray(p) ? frame.at(p[0], p[1], p[2]) : p);
  return (t, k) => { const c = cam(t - shift, k); if (!c) return c; const out = { ...c, pos: move(c.pos), look: move(c.look) };
    if (c.lens?.focus?.isVector3) out.lens = { ...c.lens, focus: move(c.lens.focus) }; return out; };
}
// ------------------------------------------------------------------ a host's ground: the CROWD test's layout, and a place on the set where it fits
/** The way a figure turned by yaw faces, and its right hand, on the ground (x, z): yaw 0 faces -z (north), its right is +x. */
export const facingOf = yaw => [-Math.sin(yaw), -Math.cos(yaw)];
export const rightOf = yaw => [Math.cos(yaw), -Math.sin(yaw)];
/**
 * Where a ruler, the two beside him, his host and his banners stand, from his mark (x, z, yaw): the CROWD test's scene A
 * (crowdShotsFilm.js:170: the three who lead it a step ahead of the host; Galen in the middle, Balin 2.4 m to his right
 * and 1 m ahead turned .2 in, Tusker 2.5 m to his left and 1.1 m ahead turned .22 in; the host's front `behind` metres
 * behind him, rows `rowGap` apart, men `spacing` apart, every other row half a man across: cineArmyBattle.makeUnit).
 * banners: at the host's two flanks, `bannerBack` metres behind him (clip 1's Chu: 7 m out, 16 m back). lens: how far in
 * front of him the lens corridor runs (it must be clear for the lenses that look back at him).
 * -> { ruler, aides: [{ x, z, yaw }], anchor: [x, z], facing: [fx, fz], slots: [[x, z]], banners: [{ x, z, yaw }], lens: [[x, z]] }
 */
export function hostLayout(mark, { aides = 2, rows = 4, cols = 12, behind = 9, spacing = 1.3, rowGap = 1.5, banners = 2, bannerOut = null, bannerBack = null, lens = 10, lensWidth = 3 } = {}) {
  const { x, z, yaw } = mark, f = facingOf(yaw), r = rightOf(yaw);
  const at = (right, ahead) => [x + r[0] * right + f[0] * ahead, z + r[1] * right + f[1] * ahead];
  const AIDE = [[2.4, 1.0, .2], [-2.5, 1.1, -.22]];     // (right, ahead, turn) from the CROWD test's TRIO; a bigger yaw turns a figure to its left, so each turns in toward the ruler
  const anchor = at(0, -behind), slots = [];
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) slots.push(at((col - (cols - 1) / 2) * spacing + (row % 2 ? spacing * .5 : 0), -behind - row * rowGap));
  const out = bannerOut ?? (cols * spacing / 2 + 1), back = bannerBack ?? (behind + rows * rowGap + 1.5);
  const lensPts = []; for (let d = 1.5; d <= lens; d += 1) for (const s of [-lensWidth / 2, 0, lensWidth / 2]) lensPts.push(at(s, d));
  return {
    ruler: { x, z, yaw }, facing: f, anchor, slots,
    aides: AIDE.slice(0, aides).map(([rt, ah, turn]) => { const [ax, az] = at(rt, ah); return { x: ax, z: az, yaw: yaw + turn }; }),
    banners: (banners >= 2 ? [-1, 1] : banners === 1 ? [0] : []).map(s => { const [bx, bz] = at(s * out, -back); return { x: bx, z: bz, yaw }; }),
    lens: lensPts,
  };
}
/**
 * A place on the set where a layout fits: the mark asked for if every cell of it is clear, else the first clear one on
 * rings round it (step metres apart, `spokes` a ring), turned by each of `yaws` in order. clear(x, z) -> bool: the
 * movie's own (no solid block in the column over the ground, the ground at the level the host stands on). cells(layout):
 * the points to check (default: the ruler, the aides, every man, the banners and the lens corridor).
 * -> { mark, layout, moved: metres from the mark asked, blocked: [[x, z]] of the mark asked }
 */
export function fitLayout(mark, clear, { layout = {}, step = 4, rings = 10, spokes = 12, yaws = [0], cells = null } = {}) {
  const all = L => cells ? cells(L) : [[L.ruler.x, L.ruler.z], ...L.aides.map(a => [a.x, a.z]), ...L.slots, ...L.banners.map(b => [b.x, b.z]), ...L.lens];
  const blockedOf = L => all(L).filter(([x, z]) => !clear(x, z));
  const first = hostLayout(mark, layout), blocked = blockedOf(first);
  if (!blocked.length) return { mark, layout: first, moved: 0, blocked };
  for (let r = 0; r <= rings; r++) for (const dy of yaws) for (let s = 0; s < (r ? spokes : 1); s++) {
    if (!r && !dy) continue;
    const a = s / spokes * Math.PI * 2, m = { ...mark, x: mark.x + r * step * Math.cos(a), z: mark.z + r * step * Math.sin(a), yaw: mark.yaw + dy };
    const L = hostLayout(m, layout); if (!blockedOf(L).length) return { mark: m, layout: L, moved: Math.hypot(m.x - mark.x, m.z - mark.z), blocked };
  }
  return { mark: null, layout: null, moved: Infinity, blocked };
}

/** A flash's push (CAMERA_SHOTS section 13: "each with a push (rate: .3) so that even 9 frames move"). */
export const flashPush = (cam, at, { rate = .3, arc = 0 } = {}) => pushIn(cam, { from: at, rate, arc });
/** n flash sizes from the reference's (a wide, a close-up, a medium, a close-up, again), no two neighbours within 30% (CAMERA_SHOTS section 13). */
export function flashSizes(n, sizes = FLASH_SIZES) {
  const out = Array.from({ length: n }, (_, i) => sizes[i % sizes.length]);
  for (let i = 1; i < n; i++) { const a = out[i - 1], b = out[i]; if (Math.max(a, b) / Math.min(a, b) < 1.3) throw new Error(`cinePocket.flashSizes: ${a} and ${b} are within 30% of each other`); }
  return out;
}

// ------------------------------------------------------------------ what a figure holds: as its cast page holds it, and never over a face
// (the pocket demo, 2026-12-15: a ruler stood in the CROWD test's heroStand, whose wrist lays the test leader's blade on his
// shoulder; on a ruler that holds something else it turned George's staff point down and laid Ignis's crossbow across his face)
const HAND_KEYS = ['arm', 'elbow', 'wrist', 'free', 'ik', 'reach', 'pin', 'pole'];
const shownProp = p => p.visible !== false && (p.isMesh || p.children?.some(c => c.visible !== false));
/** The sides ('L', 'R') whose hand holds something shown (a hand's children are what it holds: ironFigure.js). */
export function holdingSides(fig) {
  return ['L', 'R'].filter(k => (fig?.['hand' + k]?.children ?? []).some(shownProp));
}
/**
 * A pose with the hands that hold something left to the figure's own rig: no arm, elbow, wrist, IK, reach or pin key on
 * those sides, so poseFigure carries what they hold as the cast page shows it (the figure's carry, carryArms; an upright
 * thing stood head up by carryHeld; keepHeldClear last). The rest of the pose (the stand, the trunk, the head) is kept.
 */
export function castHold(q, sides) {
  const out = { ...q };
  for (const k of sides) for (const key of HAND_KEYS) delete out[key + k];
  return out;
}
const _cam = new T.PerspectiveCamera(40, 16 / 9, .05, 2000), _v = new T.Vector3(), _hb = new T.Box3();
const shownAll = o => { for (let x = o; x; x = x.parent) if (x.visible === false) return false; return true; };
/** A three.js camera for a lens { pos, look, fov, roll (rad) } (one, reused: read it at once). */
export function lensCamera(c, aspect = 16 / 9) {
  _cam.fov = c.fov ?? 40; _cam.aspect = aspect; _cam.updateProjectionMatrix();
  _cam.position.copy(c.pos); _cam.up.set(0, 1, 0); _cam.lookAt(c.look); if (c.roll) _cam.rotateZ(c.roll);
  _cam.updateMatrixWorld(true);
  return _cam;
}
/** The world points of what a figure's hands hold: each shown mesh's box, its faces sampled every `step` (at most `max` a side). */
export function heldPoints(fig, { step = .1, max = 12 } = {}) {
  const out = [];
  fig.updateMatrixWorld?.(true);
  for (const k of ['L', 'R']) for (const prop of fig?.['hand' + k]?.children ?? []) {
    if (!shownProp(prop)) continue;
    prop.traverse(o => boxPoints(o, out, step, max));
  }
  return out;
}
function boxPoints(o, out, step = .1, max = 12) {
  if (!o?.isMesh || !o.geometry || o.isSkinnedMesh || !shownAll(o)) return;
  o.geometry.boundingBox ?? o.geometry.computeBoundingBox();
  const b = o.geometry.boundingBox, d = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z];
  const n = d.map(x => Math.max(1, Math.min(max, Math.ceil(x * o.matrixWorld.getMaxScaleOnAxis() / step))));
  for (let i = 0; i <= n[0]; i++) for (let j = 0; j <= n[1]; j++) for (let l = 0; l <= n[2]; l++) {
    if (i && i < n[0] && j && j < n[1] && l && l < n[2]) continue;   // (the faces only)
    out.push(new T.Vector3(b.min.x + d[0] * i / n[0], b.min.y + d[1] * j / n[1], b.min.z + d[2] * l / n[2]).applyMatrix4(o.matrixWorld));
  }
}
/** The world points of a figure's arms: every rigid piece on an arm (ironFigure armL/armR: a pauldron, a cuff, the fist, what
 *  it holds) by its box, and the arm's own line from the shoulder (armL/armR) through the elbow (foreL/foreR) to the grip
 *  (handL/handR): the limb is one skinned mesh, so its box does not follow the bend. (The pocket demo's pick, 2026-12-15: the
 *  "pale blade" over Ignis's jaw was his armoured left shoulder, seen from a lens at his chest on his left-front.) */
export function armPoints(fig) {
  const out = [], a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  fig.updateMatrixWorld?.(true);
  for (const k of ['L', 'R']) {
    const arm = fig?.['arm' + k], fore = fig?.['fore' + k], hand = fig?.['hand' + k];
    if (arm) arm.traverse(o => boxPoints(o, out)); else boxPoints(fig?.['fist' + k], out);
    if (!fore || !hand || !shownAll(hand)) continue;
    fore.getWorldPosition(b); hand.getWorldPosition(c);
    if (arm) { arm.getWorldPosition(a); for (let i = 0; i < 6; i++) out.push(a.clone().lerp(b, i / 6)); }
    for (let i = 0; i <= 6; i++) out.push(b.clone().lerp(c, i / 6));
  }
  return out;
}
/**
 * Whether what `figs` hold, and their forearms and fists (arms: true, the default: the lead's notes, 2026-12-15, Ignis's own fist
 * before the chin from his left-front read as a blade across his face), cover `who`'s head in a lens c { pos, look, fov, roll }: the points that fall inside the
 * head's box in the picture (shrunk by `inset` of its size each side: a touch at its edge is not a cover), ABOVE its chin
 * line, and nearer the lens than the head's middle (a thing behind the head is hidden by it). The head's box: its skull's
 * own box (fig.skull) carried by the skull, else the head's world box (a crown and hair with it).
 * -> { over: the points over the face, of: the points looked at, share: over / of, held, arm: of `over`, those of held things and of
 *   arms; inRect: { held, arm }, the points inside the head's box above the chin at any depth (in front of it or behind) }
 */
/** The world points of the rigid pieces on a figure's own body, its head, arms and hands left out (they are counted by
 *  armPoints and heldPoints): a pauldron or a plate on the chest bone, a collar, a quiver. The pocket demo's pick,
 *  2026-12-15: the pale piece over Ignis's jaw hung on his torso's chest bone, not on an arm. */
export function bodyPoints(fig) {
  const out = [], skip = new Set([fig?.head, fig?.armL, fig?.armR, fig?.handL, fig?.handR].filter(Boolean));
  fig?.updateMatrixWorld?.(true);
  const walk = o => { if (skip.has(o) || o.visible === false) return; boxPoints(o, out); for (const k of o.children) walk(k); };
  if (fig) walk(fig);
  return out;
}
export function heldOverHead(figs, who, c, { aspect = 16 / 9, inset = .06, arms = true, body = arms } = {}) {
  const cam = lensCamera(c, aspect), th = Math.tan(cam.fov * Math.PI / 360), inv = cam.matrixWorldInverse;
  const view = p => { _v.copy(p).applyMatrix4(inv); const d = -_v.z; return d > .05 ? { x: _v.x / d / (th * aspect), y: _v.y / d / th, d } : null; };
  who.updateMatrixWorld?.(true);
  const sk = who.skull?.geometry ? who.skull : null, corners = [];
  if (sk) { sk.geometry.boundingBox ?? sk.geometry.computeBoundingBox(); const b = sk.geometry.boundingBox;
    for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) corners.push(new T.Vector3(x, y, z).applyMatrix4(sk.matrixWorld)); }
  else { _hb.setFromObject(who.head); for (const x of [_hb.min.x, _hb.max.x]) for (const y of [_hb.min.y, _hb.max.y]) for (const z of [_hb.min.z, _hb.max.z]) corners.push(new T.Vector3(x, y, z)); }
  const pc = corners.map(view).filter(Boolean); if (pc.length < 8) return { over: 0, of: 0, share: 0 };
  const x0 = Math.min(...pc.map(p => p.x)), x1 = Math.max(...pc.map(p => p.x)), y0 = Math.min(...pc.map(p => p.y)), y1 = Math.max(...pc.map(p => p.y));
  const ix = (x1 - x0) * inset, iy = (y1 - y0) * inset, mid = corners.reduce((a, p) => a.add(p), new T.Vector3()).multiplyScalar(1 / corners.length), dm = view(mid)?.d ?? 0;
  // (his own body counts from his mouth up: from a low lens his collar and his chest's top always rise a little over his chin)
  const chin = (y1 - y0) * .3;
  let over = 0, of = 0; const n = { held: 0, arm: 0, body: 0 }, inRect = { held: 0, arm: 0, body: 0 };
  for (const f of figs) for (const [src, pts] of [['held', heldPoints(f)], ['arm', arms ? armPoints(f) : []], ['body', body && f === who ? bodyPoints(f) : []]]) for (const p of pts) { const q = view(p); if (!q) continue; of++;
    if (q.x > x0 + ix && q.x < x1 - ix && q.y > y0 + (src === 'body' ? chin : iy) && q.y < y1 - iy) { inRect[src]++; if (q.d < dm) { over++; n[src]++; } } }
  return { over, of, share: of ? over / of : 0, ...n, inRect };
}
