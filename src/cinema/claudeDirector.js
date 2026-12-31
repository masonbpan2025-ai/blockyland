// Shared director for Blockyland films: voice-clip validation and lip-sync, acting helpers,
// camera grammar, the compositor (dissolves, grade, letterbox, title, subtitles, end card)
// and the playback/export API used by scripts/render-film.mjs.
// Everything is a pure function of the film clock t, so preview, scrubbing and the
// fixed-24fps export show the same frame for the same t.
import * as T from 'three';
import { shutterTime } from './cineLens.js';
import { faceFocus, faceRead, focusDepth, focusLens, lensBlur } from './cineFocus.js';
import { eyePoint } from './cineFaceAct.js';
import { FRAME } from './claudeStage.js';
import { draftClip } from './draftVoice.js';
import { createCineRenderer } from './cineRender.js';
import { applyGI } from './cineGI.js';
import { trackPose, shotsFromEdit, checkEdit } from './cineTracks.js';
import { pose, blocking, expressionTrack, blink, clamp, ease, lerp, facing, wrap } from './claudeActors.js';

export const v = (x, y, z) => new T.Vector3(x, y, z);
export const S = Math.PI, N = 0, E = -Math.PI / 2, Wd = Math.PI / 2; // actor yaw facing south (+z), north, east (+x), west
/** Blocking from compact keys [t, x, z, yaw?]. */
export const at = (keys, opts) => blocking(keys.map(k => ({ t: k[0], at: [k[1], k[2]], ...(k[3] !== undefined ? { yaw: k[3] } : {}) })), opts);
export const arc = (p0, p1, k, h = .25) => p0.clone().lerp(p1, k).add(new T.Vector3(0, Math.sin(k * Math.PI) * h, 0));

const _pointOf = (target, t) => {
  const p = typeof target === 'function' ? target(t) : target;
  if (!p) return v(0, 0, 0);
  if (p.isObject3D) return p.getWorldPosition(new T.Vector3());
  if (p.isVector3) return p.clone();
  return v(p[0] ?? 0, p[1] ?? 0, p[2] ?? 0);
};

/**
 * 4-8 frame whip-pan/whip-tilt stitch between two cameras (FIGHT_SCENES.md §1b/§5, WAR_ANIMATION.md).
 * Steep cubic velocity peak in [t0, t0 + dur] lets the cinematic renderer's shutter produce directional whip-pan blur.
 */
export function whipCam(camA, camB, t0, dur = .22) {
  return (t, k) => {
    if (t <= t0) return camA(t, k);
    if (t >= t0 + dur) return camB(t, k);
    const u = clamp((t - t0) / Math.max(1e-4, dur));
    const s = u < .5 ? 4 * u * u * u : 1 - ((-2 * u + 2) ** 3) / 2;
    const a = camA(t, k), b = camB(t, k);
    return {
      pos: a.pos.clone().lerp(b.pos, s),
      look: a.look.clone().lerp(b.look, s),
      fov: lerp(a.fov, b.fov, s),
      roll: lerp(a.roll ?? 0, b.roll ?? 0, s),
      ...(s < .5 ? (a.lens ? { lens: a.lens } : {}) : (b.lens ? { lens: b.lens } : {})),
    };
  };
}

/**
 * Wide-angle flanking orbit/chase camera around a moving actor or point (FIGHT_SCENES.md §5, fight-reference 11:04).
 */
export function orbitCam(target, { r = 4.5, h = 1.1, a0 = 0, a1 = Math.PI * .6, fov = 56, fov1 = fov, lookOff = [0, 1.0, 0], roll = 0, roll1 = roll } = {}) {
  return (t, k) => {
    const c = _pointOf(target, t), a = lerp(a0, a1, k);
    return {
      pos: v(c.x + Math.sin(a) * r, c.y + h, c.z + Math.cos(a) * r),
      look: v(c.x + lookOff[0], c.y + lookOff[1], c.z + lookOff[2]),
      fov: lerp(fov, fov1, k),
      roll: lerp(roll, roll1, k),
    };
  };
}

/**
 * Directional camera impact kick + damped settle + optional FOV punch-in & roll (FIGHT_SCENES.md §7e, SOUND_EFFECTS.md §3).
 * impulses: [{ t, dir?: [x, y, z], amp?: number, punch?: number (0..0.15 FOV tightening), roll?: number, decay?: number }]
 */
export function kickCam(cam, impulses = []) {
  return (t, k) => {
    const c = cam(t, k);
    let ox = 0, oy = 0, oz = 0, punch = 0, roll = c.roll ?? 0;
    for (const imp of impulses) {
      const d = t - imp.t;
      if (d < 0 || d > 1.1) continue;
      const dec = imp.decay ?? 7.5;
      const env = Math.exp(-d * dec);
      const kick = env * Math.cos(d * 34); // directional jolt on frame 0, then damped rebound
      const amp = imp.amp ?? .2;
      const dir = imp.dir ?? [0, -1, 0];
      const len = Math.hypot(dir[0], dir[1], dir[2]) || 1;
      ox += (dir[0] / len) * amp * kick;
      oy += (dir[1] / len) * amp * kick;
      oz += (dir[2] / len) * amp * kick;
      if (imp.punch) punch += imp.punch * Math.exp(-d * 5.2);
      if (imp.roll) roll += imp.roll * env * Math.cos(d * 24);
    }
    const pos = c.pos.clone().add(v(ox, oy, oz));
    const look = c.look.clone().add(v(ox * .45, oy * .45, oz * .45));
    return { ...c, pos, look, fov: c.fov * (1 - clamp(punch, 0, .2)), roll };
  };
}

/**
 * Arrow follow-cam or tail-POV camera for long flights (ARCHERY.md §2, Mounts of Mayhem 8.5-11.9s).
 * posFn(t) -> [x,y,z]|Vector3, velFn(t) -> [vx,vy,vz]|Vector3. mode: 'side' | 'pov'.
 */
export function arrowCam(posFn, velFn, { mode = 'side', dist = 1.6, side = .7, up = .22, back = 1.15, fov = 46 } = {}) {
  return t => {
    const p = _pointOf(posFn, t), vel = _pointOf(velFn, t);
    const dir = vel.lengthSq() > 1e-6 ? vel.clone().normalize() : v(0, 0, -1);
    const worldUp = Math.abs(dir.y) > .95 ? v(1, 0, 0) : v(0, 1, 0);
    const right = new T.Vector3().crossVectors(dir, worldUp).normalize();
    if (mode === 'pov') {
      return {
        pos: p.clone().addScaledVector(dir, -back).addScaledVector(right, side * .22).add(v(0, up, 0)),
        look: p.clone().addScaledVector(dir, 14),
        fov,
      };
    }
    return {
      pos: p.clone().addScaledVector(right, dist).addScaledVector(dir, -.25).add(v(0, up, 0)),
      look: p.clone().addScaledVector(dir, 1.8),
      fov,
    };
  };
}

/** When a line's burned-in subtitle goes, the same rule as cineTheater.js subtitleAt: its voice and a .45 s tail, never
 *  into the next line. Opt-in, story.subsEndAtCut (with the film's shots, each with `at`): the tail also ends at the first
 *  cut after the voice has ended; a line still spoken across a cut keeps its subtitle over it. */
export function subtitleEnd(story, l, i, shots) {
  const voice = l.start + l.duration;
  let end = Math.min(voice + .45, (story.lines[i + 1]?.start ?? 999) - .05);
  if (story.subsEndAtCut && Array.isArray(shots)) for (const sh of shots) if (sh.at >= voice && sh.at < end) { end = sh.at; break; }
  return end;
}

/**
 * story: { id, title, englishTitle, tagline, basedOn?, duration, lines, moral, brand?, label?, storybook? }
 * stage: { scene, camera, renderer, groundAt }
 * audioDir: folder under public/ holding audio/<line>.wav and audio/manifest.json
 */
export async function createDirector({ story, stage, cast, audioDir, voiceScript }) {
  const BASE = import.meta.env?.BASE_URL ?? '/';
  const { scene, camera, renderer, groundAt } = stage;
  // a film with no spoken lines (a test reel) needs no voice manifest
  // a draft (not yet voiced) brings its own estimated clip lengths and a made-up syllable rhythm for the mouths
  const manifest = story.draftManifest ?? (story.lines.length ? await fetch(`${BASE}${audioDir}/audio/manifest.json`).then(r => r.ok ? r.json() : {}).catch(() => ({})) : {});
  for (const [i, line] of story.lines.entries()) {
    const clip = manifest[line.id] ?? draftClip(line, i, { like: story.draftVoice }); if (clip.draft) console.info(`Voice clip ${line.id} is not recorded yet: played silent for ${clip.duration} s (${voiceScript ?? 'no voice script'})`);
    Object.assign(line, { duration: clip.duration, envelope: clip.envelope, draft: !!clip.draft }); // (draft: no recording yet; a help for the made-up mouth must not touch a real voice)
    const next = story.lines[i + 1];
    if (next && line.start + clip.duration > next.start - .12) throw new Error(`Line ${line.id} (${clip.duration}s) runs into ${next.id}`);
  }
  const speaking = (who, t) => { for (const l of story.lines) if (l.face === who && t >= l.start && t < l.start + l.duration) return l.envelope[Math.floor((t - l.start) * 48)] ?? 0; return 0; };
  for (const a of cast) scene.add(a);
  const seeds = new Map(cast.map((a, i) => [a, 1.3 + i * 2.17]));

  // ---------------------------------------------------------------- acting helpers
  const G = (x, z) => groundAt(x, z);
  function smoothGround(x, z) { // bilinear across block centres: hooves and paws glide up slopes
    const gx = x - .5, gz = z - .5, x0 = Math.floor(gx), z0 = Math.floor(gz), fx = gx - x0, fz = gz - z0, h = (a, b) => groundAt(a + .5, b + .5);
    return lerp(lerp(h(x0, z0), h(x0 + 1, z0), fx), lerp(h(x0, z0 + 1), h(x0 + 1, z0 + 1), fx), fz);
  }
  function walkY(w) { const dx = -Math.sin(w.yaw) * .18, dz = -Math.cos(w.yaw) * .18; return (G(w.x - dx, w.z - dz) + G(w.x, w.z) * 2 + G(w.x + dx, w.z + dz)) / 4; }
  const headPos = (a, out = new T.Vector3()) => { a.head.getWorldPosition(out); return out.add(new T.Vector3(0, .25 * a.scale.x, 0)); };
  const looks = [];
  /** Pose an actor at a walker sample w (from `at`/`blocking`); q adds pose overrides, `look`, `lookAmt`, and `stride` as a gait multiplier. */
  let edit = null; // the film's edit (cineTracks.js): its tracks override the code's pose keys within their spans
  function act(a, w, t, q = {}) {
    a.visible = true;
    if (edit?.tracks?.[a.name]) q = { ...q, ...trackPose(edit.tracks, a.name, t) };
    const { stride: gait = 1, ...rest } = q;
    if (story.gestures && (w.stride ?? 0) * gait < .05) Object.assign(rest, gestureFor(a, t, rest));
    pose(a, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, run: w.run, back: w.back, y: q.y ?? walkY(w), breathe: t + seeds.get(a), ...rest, stride: gait * w.stride });
    if (q.look) looks.push([a, q.look, q.lookAmt ?? 1]);
  }
  /**
   * Body language (story.gestures; film/guides/STORY_CONSISTENCY.md, "Nobody stands still through a story"): a speaker
   * gestures with the voice, the hands rising on stressed syllables (the clip's loudness), the head nodding, the
   * shoulders turning; a listener shifts its weight and turns its head a little. On keys the scene did not set the
   * gesture is the whole pose; on keys it set (a hand on a hip, a thing held) it is added to them, smaller. Only for a
   * body standing in place (walking, lying, flying and fighting bodies are left alone).
   */
  function gestureFor(a, t, q) {
    if (q.lie || q.fly || q.legL !== undefined || !a.poseFn) return {};
    const s = seeds.get(a) ?? 1, out = {}, put = (k, v) => { if (q[k] === undefined) out[k] = v; };
    // on a joint the scene set itself (a hand on a hip, a thing held), the gesture is added to it, smaller
    const lay = (k, v, d) => { if (q[k] === undefined) out[k] = v; else out[k] = Array.isArray(q[k]) ? [q[k][0] + d, ...q[k].slice(1)] : q[k] + d; };
    const line = story.lines.find(l => l.face === a.name && t >= l.start && t < l.start + l.duration);
    if (line) {
      let e = 0; const i0 = Math.floor((t - line.start) * 48); for (let i = i0 - 7; i <= i0 + 7; i++) e += line.envelope[i] ?? 0; e = Math.min(1, e / 15 * 1.6);
      const ph = t * 2.3 + s, right = story.lines.indexOf(line) % 2 === 0, k = Math.min(1, (t - line.start) / .4, (line.start + line.duration - t) / .4);
      const hand = [(.3 + .7 * e + .25 * Math.sin(ph)) * k, .22 + .12 * Math.sin(ph * .7)], other = [(.15 + .35 * e * (.5 + .5 * Math.sin(ph + 1.7))) * k, .18];
      const beat = (.3 * e + .14 * Math.sin(ph)) * k;
      lay(right ? 'armR' : 'armL', right ? hand : [hand[0], -hand[1]], beat); lay(right ? 'elbowR' : 'elbowL', (.6 + .5 * e + .25 * Math.sin(ph * 1.3)) * k + .12, .3 * e * k);
      lay(right ? 'armL' : 'armR', right ? [other[0], -other[1]] : other, .12 * e * k); put(right ? 'elbowL' : 'elbowR', (.4 + .4 * e) * k + .12);
      lay('headPitch', .14 * Math.sin(t * 5.1 + s) * e - .03, .12 * Math.sin(t * 5.1 + s) * e); put('headYaw', .14 * Math.sin(ph * .5)); lay('twist', .12 * Math.sin(ph * .6) * k, .08 * Math.sin(ph * .6) * k);
      lay('lean', .04 + .05 * e, .04 * e);
    } else {
      // listening: a slow weight shift and small turns of the head
      put('twist', .06 * Math.sin(t * .7 + s)); put('headRoll', .05 * Math.sin(t * .5 + s * 2)); put('headYaw', .08 * Math.sin(t * .33 + s * 3)); put('lean', .03 * Math.sin(t * .45 + s));
    }
    return out;
  }
  const still = (a, x, z, yaw, t, q = {}) => act(a, { x, z, yaw, phase: 0, stride: 0 }, t, q);
  function applyLooks() { // heads turn after every body is placed, so mutual looks are frame-exact
    for (const a of cast) if (a.visible) a.updateMatrixWorld(true);
    for (const [a, target, amt] of looks) {
      const p = !target.isObject3D ? target : target.face ? headPos(target) : target.getWorldPosition(new T.Vector3()).add(v(0, target.isMesh ? 0 : 1.5, 0)), h = headPos(a);
      const yawW = facing(p.x - h.x, p.z - h.z), rel = clamp(wrap(yawW - a.rotation.y), -1.2, 1.2) * amt;
      a.head.rotation.y += rel; a.head.rotation.x += clamp(Math.atan2(p.y - h.y, Math.hypot(p.x - h.x, p.z - h.z)), -.32, .45) * amt;
    }
    looks.length = 0;
  }
  const tracks = {}, exprCache = {};
  const exprOf = name => (exprCache[name] ??= expressionTrack([[0, name]])(0));
  /** Expression keys for one actor: [[t, 'expression'], ...], blended over 0.35 s. */
  const expressions = (name, keys, fade) => { tracks[name] = expressionTrack(keys, fade); };   // (fade, opt-in: a track's own change time in s; 0.35 when not given)
  function face(a, t) {
    if (!a.visible) return;
    const ov = a.userData?.faceOverride;
    const base = ov ? (typeof ov === 'string' ? exprOf(ov) : ov) : (tracks[a.name] ?? (() => exprOf('calm')))(t);
    const e = { ...base }, talk = speaking(a.name, t), seed = seeds.get(a);
    e.eyeOpen *= 1 - blink(t, seed);
    if (talk > 0) { e.mouthOpen = Math.max(e.mouthOpen, talk * .95); e.browY -= talk * .35; e.smile *= 1 - talk * .4; a.head.rotation.x += (talk - .35) * .07 * Math.sin(t * 9 + seed); }
    a.face.set(e);
    if (a.userData) a.userData.faceOverride = null;
  }
  const hold = (a, fwd = .45, up = 1.0, side = 0) => { a.updateMatrixWorld(true); return a.localToWorld(new T.Vector3(side, up, -fwd)); };

  // ---------------------------------------------------------------- cameras: (t, k) => { pos, look, fov }, k = eased shot progress
  const tmpA = new T.Vector3(), tmpB = new T.Vector3();
  const cams = {
    fixed: (pos, look, fov) => () => ({ pos: v(...pos), look: v(...look), fov }),
    move: (p0, p1, l0, l1, f0, f1 = f0) => (t, k) => ({ pos: v(...p0).lerp(v(...p1), k), look: v(...l0).lerp(v(...l1), k), fov: lerp(f0, f1, k) }),
    /** Over the listener's shoulder onto the speaker's face. */
    ots: (speaker, listener, { back = .95, side = .32, up = .1, fov = 32, fov1 } = {}) => (t, k) => {
      const s = headPos(speaker, tmpA).clone(), l = headPos(listener, tmpB).clone(), d = l.clone().sub(s); d.y = 0; d.normalize();
      const right = v(-d.z, 0, d.x);
      return { pos: l.clone().addScaledVector(d, back).addScaledVector(right, side).add(v(0, up, 0)), look: s.clone().add(v(0, -.03, 0)).addScaledVector(right, side * -.25), fov: fov1 ? lerp(fov, fov1, k) : fov };
    },
    /** A clean single on the speaker from just off the listener's eyeline. Use the opposite angle for the reverse shot (180° rule). */
    single: (speaker, listener, { dist = 1.5, angle = .5, up = .02, fov = 32, fov1, drop = .05 } = {}) => (t, k) => {
      const s = headPos(speaker, tmpA).clone(), l = headPos(listener, tmpB).clone(), d = l.clone().sub(s); d.y = 0; d.normalize();
      const c = Math.cos(angle), sn = Math.sin(angle), r = v(d.x * c - d.z * sn, 0, d.x * sn + d.z * c);
      return { pos: s.clone().addScaledVector(r, dist).add(v(0, up + (l.y - s.y) * .35, 0)), look: s.clone().add(v(0, -drop, 0)), fov: fov1 ? lerp(fov, fov1, k) : fov };
    },
    /** In front of an actor along its facing, with a sideways offset. */
    front: (a, { dist = 1.4, side = .3, up = .05, fov = 32, fov1 } = {}) => (t, k) => {
      const h = headPos(a, tmpA).clone(), f = v(-Math.sin(a.rotation.y), 0, -Math.cos(a.rotation.y)), r = v(-f.z, 0, f.x);
      return { pos: h.clone().addScaledVector(f, dist).addScaledVector(r, side).add(v(0, up, 0)), look: h, fov: fov1 ? lerp(fov, fov1, k) : fov };
    },
    follow: (p0, p1, target, offset = [0, 0, 0], fov = 40) => (t, k) => ({ pos: v(...p0).lerp(v(...p1), k), look: headPos(target, tmpA).clone().add(v(...offset)), fov }),
    whip: whipCam,
    orbit: orbitCam,
    kick: kickCam,
    arrowCam,
  };

  /**
   * shots: [{ at, scene, name, cam, dissolve? }]; directors: { [scene]: t => void }
   * reset(t): hide per-frame props; light(scene, t); grade(scene) → canvas filter; soundtrack() → Promise<{ buffer, report }>
   * overlay(ink, t, shot): optional 2D layer drawn over the picture, under the letterbox and subtitles (labels, diagrams)
   * physics: a bake from cineBake.js (cloth, spring-bone chains, debris); it is simulated here, once, over the whole
   *   film, and each frame then reads it, so a frame stays a pure function of t
   * gi: { volume (from cineGI.js bakeStageGI), sky, bounce }: baked bounce light and sky occlusion for every lit material
   * edit: the film's edit as data (cineTracks.js): its shot list (used when `shots` is not given) and animation tracks.
   *   With ?studio the page opens the studio (cineStudio.js) to change it, and loads the studio's saved copy.
   */
  async function mount({ shots: givenShots, directors, reset = () => {}, light, grade = () => 'none', soundtrack, wavBase64, overlay, physics, gi, edit: givenEdit, watch = [], crowds = () => ({}) }) {
    const params = new URLSearchParams(location.search);
    const studio = params.has('studio'), editKey = `cinema-edit:${story.id}`;
    const theaterWanted = !params.has('export') && !studio && (params.has('theater') || Boolean(globalThis.__THEATER_CONFIG__));
    const fileEdit = givenEdit && structuredClone(givenEdit);
    if (givenEdit) {
      edit = givenEdit;
      if (studio) try { const saved = localStorage.getItem(editKey); if (saved) Object.assign(edit, JSON.parse(saved)); } catch { /* no saved copy */ }
      const problems = checkEdit(edit, { cast: cast.map(a => a.name), scenes: Object.keys(directors) });
      if (problems.length) throw new Error(`The edit has problems: ${problems.join('; ')}`);
    }
    const shotsFrom = list => shotsFromEdit(list, { actor: name => cast.find(a => a.name === name), headPos: a => headPos(a) });
    let shots = givenShots ?? shotsFrom(edit.shots);
    const layout = () => shots.forEach((s, i) => { s.end = shots[i + 1]?.at ?? story.duration; });
    layout();
    const shotAt = t => shots.findLast(s => t >= s.at) ?? shots[0];
    // The cinematic renderer (stage.cine, see cineRender.js) poses the film several times per frame, at moments inside
    // the shutter, and averages the renders; without it the frame is one plain render, as before.
    const cine = stage.cine && createCineRenderer({ renderer, scene, camera, sun: stage.sun, width: FRAME.width, height: FRAME.height, fps: story.fps, ...story.cine, ...stage.cine });
    stage.cineRenderer = cine || null; // for a look rig (cineLook.js): the bloom, grade and sun softness of each shot
    // The lens of a shot: shot.lens = { fstop, focus } (focus: world units, an actor whose head to hold sharp, or a
    // point), a camera may return its own; by default the film's lens, focused on the point the camera looks at.
    // Every lens then goes through the face rule on the posed frame (cineFocus.js focusLens, B-54): the faces it names
    // (focusTargets, an actor, a point inside a head) are sharp at their eyes, a rack keeps both its ends, and a lens
    // that names none never leaves every face a viewer reads soft (focusIntent 'object' or 'rack' says a soft face is meant).
    let lastLens = null;
    function lensFor(shot, c, t, probe) {
      const lens = { ...story.lens, ...shot.lens, ...c.lens }, focus = typeof lens.focus === 'function' ? lens.focus(t) : lens.focus;
      const actor = focus?.face && focus.head ? focus : null;
      const point = focus?.isObject3D ? (actor ? eyePoint(actor) : focus.getWorldPosition(new T.Vector3())) : focus?.isVector3 ? focus : null;
      const settings = cine?.settings;
      const base = {
        fstop: lens.fstop ?? settings?.fstop,
        focus: typeof focus === 'number' ? focus : Math.max(camera.near, focusDepth(camera, point ?? c.look)),
        backgroundBlur: lens.backgroundBlur, point: point?.clone() ?? null, focusIntent: lens.focusIntent,
      };
      const focusTargets = lens.focusTargets ?? (actor ? [actor] : point ? [point] : undefined);
      lastLens = focusLens(camera, { ...base, ...(focusTargets && { focusTargets }), ...(lens.rack && { rack: lens.rack }) }, cast, settings ?? {});
      if (probe) probe.base = { ...base, focus: typeof focus === 'number' ? focus : (point ?? c.look).distanceTo(camera.position) };
      return lastLens;
    }
    // This probe poses a frame without drawing it. A render check can inspect every shot's intended and visible faces.
    function focusFrame(t) {
      const shot = shotAt(t), probe = {}, lens = lensFor(shot, poseFrame(t, shot), t, probe);
      const look = typeof shot.look === 'function' ? shot.look(t) : shot.look;
      const subject = typeof look?.subject === 'function' ? look.subject(t) : look?.subject;
      const declared = Array.isArray(subject) ? subject : [subject];
      const settings = cine?.settings ?? {};
      const blur = (lens, depths) => Math.max(...depths.map(z => lensBlur(camera, lens, z, settings)));   // (the renderer's blur, the look's far blur in it)
      const faces = [];
      for (const actor of cast) {
        if (actor.visible === false || !actor.face || !actor.head) continue;
        const d = faceFocus(camera, actor), v = d.point.clone().project(camera);
        if (!(d.near > camera.near && Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1)) continue;
        const { read, width, facing, covered } = faceRead(camera, d, cast), depths = [d.near, d.far];
        faces.push({ name: actor.name, declared: declared.includes(actor), target: lens.subjects?.some(s => s.actor === actor) ?? false,
          guarded: lens.guard?.held?.includes(actor) ? lens.guard.weight : 0, x: v.x, y: v.y, depth: d.depth, facing, width, read, covered,
          before: blur(probe.base, depths), blur: blur(lens, depths) });
      }
      return { shot: shot.name, focus: lens.focus, fstop: lens.fstop, focusIntent: lens.focusIntent, tracked: !!lens.subjects?.length, guard: lens.guard?.weight ?? 0, faces };
    }
    // ?draw=off (a film check run with --nodraw: film/README.md, "Running the checks fast"): a frame is posed and its
    // lens placed as always, but not drawn. A check that reads no picture (motion, solids, bodies, story, grips) finds
    // the same 6-15 times faster: the 3840x2160 draw with soft shadows is 254 of a frame's 264 ms
    // (outputs/test-logs/check-speed-ep1/REPORT.md). What reads the picture still gets it: a gl.readPixels of the screen
    // (the faces check's contrast sampler) draws the posed frame first, once; a read from a render target (crowdcam's
    // depth picture) is left alone; capture() and poster() always draw. Off unless the query asks for it.
    const NO_DRAW = params.get('draw') === 'off' ? { pending: null, forced: false } : null;
    const drawnFrame = t => { if (!NO_DRAW) return renderFrame(t); NO_DRAW.forced = true; try { return renderFrame(t); } finally { NO_DRAW.forced = false; } };
    if (NO_DRAW) {
      const gl = renderer.getContext(), read = gl.readPixels.bind(gl);
      gl.readPixels = (...a) => {
        const p = NO_DRAW.pending;
        if (p && !NO_DRAW.forced && !renderer.getRenderTarget()) { NO_DRAW.forced = true; try { stageFrame(p.t, p.shot); } finally { NO_DRAW.forced = false; } }
        return read(...a);
      };
      console.log('[draw=off] frames are posed, not drawn; a pixel read of the screen draws its frame first');
    }
    function stageFrame(t, shot) {
      if (NO_DRAW && !NO_DRAW.forced) { poseFrame(t, shot); scene.updateMatrixWorld(); camera.updateMatrixWorld(); NO_DRAW.pending = { t, shot }; return; }
      if (NO_DRAW) NO_DRAW.pending = null;
      if (!cine) { poseFrame(t, shot); renderer.render(scene, camera); return; }
      cine.render(dt => { const ts = shutterTime(t, dt, shot); return lensFor(shot, poseFrame(ts, shot), ts); }, { seed: Math.round(t * story.fps) }); // no sample outside the shot: no ghost of the last staging on a cut
    }
    // the bodies alone, for the physics bake: no faces, light or camera
    function poseBodies(t, shot = shotAt(t)) {
      for (const a of cast) { a.visible = false; a.userData.poof = false; }
      reset(t, shot); directors[shot.scene](t); applyLooks();
      for (const a of cast) if (a.visible) a.updateMatrixWorld(true);
    }
    const bakePhysics = () => physics.run(t => poseBodies(Math.min(t, story.duration)));
    if (physics) {
      const started = performance.now();
      bakePhysics();
      for (const sim of physics.sims) scene.add(sim.mesh);
      console.log(`Physics baked in ${Math.round(performance.now() - started)} ms`);
    }
    if (gi) applyGI(scene, gi.volume, gi); // after the physics: the cloth is lit by it too
    // the studio's free camera: while it flies, it takes the place of every shot's camera (no handheld drift)
    let camOverride = null, lastCam = null;
    function poseFrame(t, shot) {
      for (const a of cast) { a.visible = false; a.userData.poof = false; }
      reset(t, shot);
      light(shot.scene, t); directors[shot.scene](t); applyLooks();
      for (const a of cast) face(a, t);
      for (const a of cast) if (a.visible) a.updateMatrixWorld(true);
      physics?.apply(t);
      const span = shot.end - shot.at, k = ease((t - shot.at) / span);
      const c = camOverride ? { pos: v(...camOverride.pos), look: v(...camOverride.look), fov: camOverride.fov } : shot.cam(t, clamp(k));
      // a breath of handheld drift so locked-off shots still feel alive
      if (!camOverride) { lastCam = { pos: c.pos.toArray(), look: c.look.toArray(), fov: c.fov }; c.pos.add(v(Math.sin(t * .63 + shot.at) * .012, Math.sin(t * .87) * .008, Math.cos(t * .51 + shot.at) * .012)); }
      camera.position.copy(c.pos); camera.lookAt(c.look); if (c.roll) camera.rotateZ(c.roll); camera.fov = c.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      stage.onFrame?.(t, shot, c); // the frame is posed and the camera placed: a look rig lights the shot from here (cineLook.js)
      return c;
    }

    if (stage.onShots) await stage.onShots({ shots, poseFrame }); // (a film's own work that needs every shot's lens: the game's land round a place, drawn only where a shot looks; opt-in, set by cineGameLand gameLook)
    await stage.filmLook?.prepare({ shots, poseFrame }); // (the films' look: its textures loaded, its block light laid where the shots look)
    if (theaterWanted) {
      let pendingAudio;
      const buildAudio = () => pendingAudio ??= soundtrack().then(r => { window.pilot.audioReport = r.report; return r.buffer; });
      const { parseTheaterConfig, mountTheater } = await import('./cineTheater.js');
      const config = parseTheaterConfig(location.search, globalThis.__THEATER_CONFIG__, story.duration);
      const th = await mountTheater({
        story, stage, cine, shots, shotAt, poseFrame, lensFor, grade, overlay,
        buildAudio, audioDir, baseUrl: BASE, config,
        setCamOverride: c => { camOverride = c ? structuredClone(c) : null; },
        getLastCam: () => lastCam,
      });
      window.pilot = {
        ready: true, story, renderFrame: th.renderFrame, buildAudio, mixSoundtrack: soundtrack, // mixSoundtrack: a fresh mix every call (export-soundtrack-fast.mjs mixes it in segments)
        shots: () => shots.map(s => ({ at: s.at, end: s.end, name: s.name, scene: s.scene })),
        theater: th, focusFrame, get lastLens() { return lastLens; },
        camera, renderer, scene, THREE: T, // the lens as the last frame left it, the page's renderer and scene, and the page's own three.js, for a tool that draws with the page's renderer (the scout's FLICKER passes, film/scripts/flickerPass.mjs)
      };
      return window.pilot;
    }

    // everything is laid out in 1280×720 units and scaled to the output frame, so an export is sharp, not stretched
    const canvas = document.createElement('canvas'); canvas.width = FRAME.width; canvas.height = FRAME.height;
    const ink = canvas.getContext('2d', { alpha: false });
    const prev = document.createElement('canvas'); prev.width = FRAME.width; prev.height = FRAME.height; const prevInk = prev.getContext('2d', { alpha: false });
    for (const c of [ink, prevInk]) { c.setTransform(FRAME.width / 1280, 0, 0, FRAME.height / 720, 0, 0); c.imageSmoothingQuality = 'high'; }
    document.querySelector('#stage').replaceChildren(canvas);
    await document.fonts.load('25px "Microsoft YaHei"'); await document.fonts.ready;
    function draw3d(target, t, shot) { stageFrame(t, shot); target.filter = grade(shot.scene); target.drawImage(renderer.domElement, 0, 0, 1280, 720); target.filter = 'none'; }
    function text(words, x, y, font, color = '#fbf3e1', align = 'center', blur = 10) {
      ink.font = font; ink.textAlign = align; ink.fillStyle = color; ink.shadowColor = 'rgba(5,8,6,.85)'; ink.shadowBlur = blur; ink.shadowOffsetY = 2; ink.fillText(words, x, y); ink.shadowBlur = 0; ink.shadowOffsetY = 0;
    }
    function spaced(words, x, y, font, color, spacing) { ink.font = font; const w = [...words].reduce((s, c) => s + ink.measureText(c).width + spacing, -spacing); let cx = x - w / 2; for (const c of words) { text(c, cx, y, font, color, 'left', 8); cx += ink.measureText(c).width + spacing; } }
    const format = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
    const BAR = 38, endCard = story.noEndCard ? Infinity : story.duration - 6.2, storybook = story.storybook;
    // The cold open (story.coldOpen = { length, clips: [{ at, from, to, subs }] }): the film opens on moments flashed
    // forward from later in it, each clip the film's own frames of [from, to] shown from `at`, cut hard with a white
    // flash on each cut, ending in black; the film proper (title and all) starts at coldOpen.length. Its sound is copied
    // from the same moments by the film's soundtrack. (src/cinema/broken-blocks/GUIDELINE.md, "Hook the viewer")
    const coldOpen = story.coldOpen;
    const URLQ = new URLSearchParams(globalThis.location?.search ?? ''), CHROME = URLQ.get('chrome') !== 'off' && story.chrome !== false, SUBS_OFF = URLQ.get('subs') === 'off';
    function coldOpenFrame(t) {
      const clip = coldOpen.clips.findLast(c => t >= c.at), tt = clip ? clip.from + (t - clip.at) : Infinity;
      if (!clip || tt > clip.to) { ink.fillStyle = '#000'; ink.fillRect(0, 0, 1280, 720); return { time: t, shot: 'cold open (black)', scene: null }; }
      const shot = shotAt(tt);
      draw3d(ink, tt, shot);
      const vg = ink.createRadialGradient(640, 380, 260, 640, 380, 820); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.4)'); ink.fillStyle = vg; ink.fillRect(0, 0, 1280, 720);
      overlay?.(ink, tt, shot);
      ink.fillStyle = '#0b0f0c'; ink.fillRect(0, 0, 1280, BAR); ink.fillRect(0, 720 - BAR, 1280, BAR);
      const line = clip.subs && story.lines.find(l => tt >= l.start && tt < l.start + (l.duration ?? l.est) + .3);
      if (line) {
        const g = ink.createLinearGradient(0, 560, 0, 720 - BAR); g.addColorStop(0, 'rgba(6,10,7,0)'); g.addColorStop(1, 'rgba(6,10,7,.78)'); ink.fillStyle = g; ink.fillRect(0, 560, 1280, 720 - BAR - 560);
        if (story.english) { text(line.en, 640, 624, '25px Georgia', '#fff8ea'); text(line.zh, 640, 659, '500 20px "Microsoft YaHei", sans-serif', '#e6dcc4'); }
        else { text(line.zh, 640, 627, '500 25px "Microsoft YaHei", sans-serif'); text(line.en, 640, 660, '20px Georgia', '#f6efdf'); }
      }
      const cut = t - clip.at; if (cut < .07 && clip.at > 0) { ink.fillStyle = `rgba(255,244,226,${.55 * (1 - cut / .07)})`; ink.fillRect(0, 0, 1280, 720); }
      const fade = Math.max(1 - ease(t / .2), ease((tt - clip.to + .3) / .3) * (clip === coldOpen.clips.at(-1) ? 1 : 0)); if (fade > 0) { ink.fillStyle = `rgba(0,0,0,${fade})`; ink.fillRect(0, 0, 1280, 720); }
      return { time: t, shot: `cold open: ${shot.name}`, scene: shot.scene };
    }
    function renderFrame(t) {
      // (the end is the last frame held, never a frame of its own: a clip cut from a longer clock crossed into the next shot's people on that tick, episode 3 B-20)
      t = clamp(t, 0, Math.max(0, story.duration - .5 / (story.fps ?? 30)));
      if (coldOpen && t < coldOpen.length) return coldOpenFrame(t);
      const open = t - (coldOpen?.length ?? 0); // the film proper: its title and fade-in come after the cold open
      const shot = shotAt(t), next = shots[shots.indexOf(shot) + 1];
      // dissolves straddle the cut: half before, half after
      const incoming = next?.dissolve && t > next.at - next.dissolve / 2 ? next : null, outgoingD = shot.dissolve && t < shot.at + shot.dissolve / 2 ? shot : null;
      if (incoming || outgoingD) {
        const into = incoming ?? outgoingD, before = shots[shots.indexOf(into) - 1], mix = ease((t - (into.at - into.dissolve / 2)) / into.dissolve);
        draw3d(prevInk, t, before); draw3d(ink, t, into);
        ink.globalAlpha = 1 - mix; ink.drawImage(prev, 0, 0, 1280, 720); ink.globalAlpha = 1;
        const flash = Math.sin(mix * Math.PI) * (into.scene === storybook || before.scene === storybook ? .28 : .1); if (flash) { ink.fillStyle = `rgba(255,236,200,${flash})`; ink.fillRect(0, 0, 1280, 720); }
      } else draw3d(ink, t, shot);
      // vignette, stronger in the storybook
      const vg = ink.createRadialGradient(640, 380, 260, 640, 380, 820); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, shot.scene === storybook ? 'rgba(40,24,8,.55)' : 'rgba(0,0,0,.32)'); ink.fillStyle = vg; ink.fillRect(0, 0, 1280, 720);
      overlay?.(ink, t, shot);
      // letterbox
      ink.fillStyle = '#0b0f0c'; ink.fillRect(0, 0, 1280, BAR); ink.fillRect(0, 720 - BAR, 1280, BAR);
      // the brand and title in the top bar; ?chrome=off (or story.chrome = false) leaves the bars clean for a YouTube master
      if (CHROME) { ink.font = '11px Arial'; ink.textAlign = 'left'; ink.fillStyle = '#cfc6b0'; ink.fillText(story.brand ?? 'BLOCKYLAND PICTURES  ·  CLAUDE’S CUT', 30, 24); ink.textAlign = 'right'; ink.fillText(`${story.title}  ·  ${story.englishTitle}`, 1250, 24); }
      for (const l of story.labels ?? []) if (t > l.from && t < l.to) { const a = Math.min(ease((t - l.from) / 1), 1 - ease((t - l.to + .8) / .8)); ink.globalAlpha = a; text(l.text, 40, 72, '600 14px "Microsoft YaHei", Georgia', '#f3dcae', 'left', 6); ink.globalAlpha = 1; }
      // title
      if (open < 5.6 && !story.noTitle) {
        const a = ease((open - .5) / 1) * (1 - ease((open - 4.6) / .9)); ink.globalAlpha = a;
        { const band = ink.createLinearGradient(0, 150, 0, story.basedOn ? 440 : 400); band.addColorStop(0, 'rgba(6,9,7,0)'); band.addColorStop(.18, 'rgba(6,9,7,.62)'); band.addColorStop(.82, 'rgba(6,9,7,.62)'); band.addColorStop(1, 'rgba(6,9,7,0)'); ink.fillStyle = band; ink.fillRect(0, 150, 1280, story.basedOn ? 290 : 250); } // deep enough to read over a bright sky
        text(story.title, 640, 270, story.english ? '600 68px Georgia' : '600 84px "Microsoft YaHei", serif', '#fff8ea', 'center', 18);
        spaced(story.englishTitle, 640, 322, '28px Georgia', '#f3d5a0', 9);
        text(story.tagline, 640, 356, 'italic 16px Georgia', '#efe6d2');
        if (story.basedOn) text(story.basedOn, 640, 392, '14px Georgia, "Microsoft YaHei"', '#cfc3a6', 'center', 3); // story.basedOn: the source note under the title
        ink.globalAlpha = 1;
      }
      // subtitles: Chinese above English (story.english: English above the Chinese); voice-over in italics
      const line = story.lines.find((l, i) => t >= l.start && t < subtitleEnd(story, l, i, shots));
      if (line && t < endCard && !story.hideSubtitles && !SUBS_OFF) { // ?subs=off: no burned-in subtitles (a clean master; subtitles go in a sidecar)
        const g = ink.createLinearGradient(0, 560, 0, 720 - BAR); g.addColorStop(0, 'rgba(6,10,7,0)'); g.addColorStop(1, 'rgba(6,10,7,.78)'); ink.fillStyle = g; ink.fillRect(0, 560, 1280, 720 - BAR - 560);
        // a long line may be subtitled part by part (line.parts: [{ at: seconds into the line, en, zh }]), as the voice says each
        const part = line.parts?.findLast(q => t >= line.start + q.at), sub = part ?? line, from = line.start + (part?.at ?? 0);
        const a = Math.min(1, (t - from) / .15); ink.globalAlpha = a;
        if (story.english) { // English on top, the Chinese below it
          text(sub.en, 640, 624, `${line.face ? '' : 'italic '}25px Georgia`, line.face ? '#fff8ea' : '#f2e8d2');
          text(sub.zh, 640, 659, '500 20px "Microsoft YaHei", sans-serif', '#e6dcc4');
        } else {
          text(sub.zh, 640, 627, '500 25px "Microsoft YaHei", sans-serif');
          text(sub.en, 640, 660, `${line.face ? '' : 'italic '}20px Georgia`, line.face ? '#f6efdf' : '#eadfc3');
        }
        ink.globalAlpha = 1;
      }
      // ending card
      if (t > endCard) {
        const a = ease((t - endCard) / 1.6); ink.fillStyle = `rgba(8,11,9,${a * .62})`; ink.fillRect(0, BAR, 1280, 720 - BAR * 2);
        ink.globalAlpha = a; if (story.english) { // the moral wrapped inside the frame (8% margins each side), the Chinese under it
          ink.font = 'italic 600 34px Georgia'; const rows = []; for (const w of story.moral.en.split(' ')) { const r = rows.length ? `${rows.at(-1)} ${w}` : w; if (rows.length && ink.measureText(r).width <= 1075) rows[rows.length - 1] = r; else rows.push(w); }
          const y0 = 330 - (rows.length - 1) * 21; rows.forEach((r, i) => text(r, 640, y0 + i * 42, 'italic 600 34px Georgia', '#fff6e4', 'center', 14)); text(story.moral.zh, 640, y0 + (rows.length - 1) * 42 + 48, '500 22px "Microsoft YaHei", serif', '#efd9ad'); } else { text(story.moral.zh, 640, 330, '600 46px "Microsoft YaHei", serif', '#fff6e4', 'center', 14); text(story.moral.en, 640, 378, 'italic 20px Georgia', '#efd9ad'); }
        ink.globalAlpha = ease((t - endCard - 2.2) / 1.2); spaced(story.englishTitle, 640, 450, '16px Georgia', '#d8ccb2', 6); ink.globalAlpha = 1;
      }
      const fadeInDur = story.fadeIn ?? .8, fadeOutDur = story.fadeOut ?? 1.2;
      const fade = Math.max(fadeInDur > 0 ? 1 - ease(open / fadeInDur) : 0, fadeOutDur > 0 ? ease((t - story.duration + fadeOutDur) / fadeOutDur) : 0); if (fade > 0) { ink.fillStyle = `rgba(4,6,5,${fade})`; ink.fillRect(0, 0, 1280, 720); }
      const seek = document.querySelector('#seek'); if (seek) seek.value = t;
      const time = document.querySelector('#time'); if (time) time.textContent = `${format(t)} / ${format(story.duration)}`;
      const label = document.querySelector('#shot'); if (label) label.textContent = shot.name;
      return { time: t, shot: shot.name, scene: shot.scene };
    }

    let pendingAudio;
    const buildAudio = () => pendingAudio ??= soundtrack().then(r => { window.pilot.audioReport = r.report; return r.buffer; });
    let playing = false, position = 0, source, clock, ctx;
    const play = document.querySelector('#play'), restart = document.querySelector('#restart'), seekBar = document.querySelector('#seek');
    function stop() { playing = false; source?.stop(); source = null; play.textContent = 'Play film'; }
    async function start() { if (position >= story.duration) position = 0; const data = await buildAudio(); ctx ??= new AudioContext(); await ctx.resume(); source = ctx.createBufferSource(); source.buffer = data; source.connect(ctx.destination); source.start(0, position); clock = performance.now() / 1000 - position; playing = true; play.textContent = 'Pause'; }
    function tick() { if (playing) { position = Math.min(story.duration, performance.now() / 1000 - clock); renderFrame(position); if (position >= story.duration) stop(); } requestAnimationFrame(tick); }
    play.disabled = restart.disabled = false;
    play.onclick = () => playing ? stop() : start().catch(e => { document.querySelector('#shot').textContent = e.message; });
    restart.onclick = () => { stop(); position = 0; renderFrame(0); };
    seekBar.oninput = e => { stop(); position = Number(e.target.value); renderFrame(position); };
    window.pilot = {
      ready: true, story, renderFrame, buildAudio, mixSoundtrack: soundtrack, shots: () => shots.map(s => ({ at: s.at, end: s.end, name: s.name, scene: s.scene })), async wavBase64() { return wavBase64(await buildAudio()); },
      capture(t) { drawnFrame(t); return canvas.toDataURL('image/jpeg', .97).split(',')[1]; }, poster(t) { drawnFrame(t); return canvas.toDataURL('image/png').split(',')[1]; },
      checkMotion: (o = {}) => checkMotion(o),
      checkSubtitles: () => checkSubtitles(),
      checkBodies: (o = {}) => checkBodies(o),
      focusFrame, get lastLens() { return lastLens; }, // the lens of the last frame drawn, for check-film-render.mjs
      camera, cast, // for check-film-camera.mjs: the lens and the bodies as the last renderFrame left them
      renderer, scene, THREE: T, // the page's renderer and scene and its own three.js, for a tool that draws with them (the scout's FLICKER passes, film/scripts/scout-shots.mjs)
    };
    /**
     * Is every body in one piece (cineBodies.js)? At the middle of every shot and every `step` seconds, renders the
     * frame and checks each shown actor's parts, and each instance of the film's instanced crowds (mount({ crowds:
     * () => ({ name: { partName: InstancedMesh } }) })), for a part that touches no other: a floating head, an arm left
     * behind. Also anything held in a hand that passes through its holder's torso, head, legs or other arm (kind
     * 'through', gap = how deep, reported from `held` metres; film/guides/CHARACTER.md, "Holding things").
     * Returns [{ who, part, gap, from, to, n, kind }] (a crowd's instances are reported once per crowd and part).
     */
    async function checkBodies({ step = 2, tol = .04, held = .05, times: givenTimes } = {}) {
      const { bodyGaps, actorParts, crowdParts, heldClashes } = await import('./cineBodies.js');
      const times = Array.isArray(givenTimes) && givenTimes.length
        ? [...new Set(givenTimes.map(n => +Number(n).toFixed(2)))].sort((a, b) => a - b)
        : [...new Set([...shots.map(sh => +((sh.at + sh.end) / 2).toFixed(2)), ...Array.from({ length: Math.floor(story.duration / step) }, (_, i) => i * step)])].sort((a, b) => a - b);
      const found = new Map();
      const note = (who, part, gap, t, kind = 'floats') => { const k = who + '|' + part, f = found.get(k); if (f) { f.to = t; f.n++; f.gap = Math.max(f.gap, gap); f.at.push(t); } else found.set(k, { who, part, gap, from: t, to: t, n: 1, kind, at: [t] }); };
      for (const t of times) {
        renderFrame(t);
        for (const a of cast) {
          if (!a.visible) continue;
          for (const g of bodyGaps(actorParts(a), { tol })) note(a.name, g.part, g.gap, t);
          if (inView(a)) a.traverse(f => { if (f.spec?.torso && f.handL && shownObj(f)) for (const c of heldClashes(f)) if (c.depth >= held) note(a.name, `${c.prop} (hand ${c.hand}) through the ${c.part}`, c.depth, t, 'through'); });
        }
        for (const [name, meshes] of Object.entries(crowds())) {
          const n = Math.max(0, ...Object.values(meshes).map(m => m?.count ?? 0));
          for (let i = 0; i < n; i++) for (const g of bodyGaps(crowdParts(meshes, i), { tol })) note(`${name} (crowd)`, g.part, g.gap, t);
        }
        await new Promise(r => setTimeout(r, 0));
      }
      return [...found.values()].map(f => ({ ...f, gap: +f.gap.toFixed(2) })).sort((a, b) => a.from - b.from);
    }
    // is any of the actor in the camera's view (held props are judged where they can be seen)
    const _fr = new T.Frustum(), _pm = new T.Matrix4(), _bx = new T.Box3();
    function inView(a) { camera.updateMatrixWorld(); _pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); _fr.setFromProjectionMatrix(_pm); _bx.setFromObject(a); return !_bx.isEmpty() && _fr.intersectsBox(_bx); }
    function shownObj(o) { for (let x = o; x; x = x.parent) if (x.visible === false) return false; return true; }
    /** Does every subtitle fit the frame (1280 wide, 40 of margin each side)? A line too long to read in one row is
     *  split into lines, or given parts (line.parts) shown one after another. Returns the ones that do not fit. */
    function checkSubtitles({ room = 1200 } = {}) {
      const out = [], fonts = story.english ? { en: ['25px Georgia', 'italic 25px Georgia'], zh: '500 20px "Microsoft YaHei", sans-serif' } : { en: ['20px Georgia', 'italic 20px Georgia'], zh: '500 25px "Microsoft YaHei", sans-serif' };
      for (const l of story.lines) for (const sub of l.parts ?? [l]) {
        ink.font = fonts.en[l.face ? 0 : 1]; const en = ink.measureText(sub.en).width; ink.font = fonts.zh; const zh = ink.measureText(sub.zh).width;
        if (Math.max(en, zh) > room) out.push({ id: l.id, start: l.start + (sub.at ?? 0), width: Math.round(Math.max(en, zh)), room, text: (en >= zh ? sub.en : sub.zh) });
      }
      return out;
    }
    /**
     * Does everyone move like a person (film/guides/CHARACTER.md)? Poses the bodies (no render) every `step`
     * seconds and reports, per actor, the stretches where it:
     *  - slides: travels over the ground without stepping (or steps far too slowly or fast for its speed: the feet skate);
     *  - crabs: walks one way while its body faces another (more than 50 degrees off; backwards walks say so: q.back);
     *  - jumps: moves faster than any runner (a teleport inside a scene, not a cut);
     *  - collides: comes inside another actor's body (centres closer than their two body radii).
     *  - lurches: rises or drops more than 0.3 m in one frame (a block or plant under a walker or a horse), unless thrown,
     *    flying or mounting.
     *  - appears / vanishes: shows up or disappears out of thin air inside a shot, in the camera's view; or pops: moves
     *    more than 2 m in one frame while in view (riders, fliers and props too). A body may come and go in view only as
     *    a shown effect (smoke, a blink, a portal): the director marks that moment with a.userData.poof = true.
     *    Props that can come and go (a slime, a boat) are checked when the film passes them to mount({ watch: [...] }).
     *    It tests the frame, not what stands in front: a body that steps out from behind a wall is reported too, so
     *    look at the frame before changing anything.
     * Off the ground (flying, thrown, riding, lying, sitting, kneeling), moving is not walking and is not checked.
     */
    async function checkMotion({ from = 0, to = story.duration, step = 1 / 24, slip = [.6, 1.7], crabDeg = 50, minSpeed = .3, lurch = .3 } = {}) {
      const found = [], lastY = new Map(), prev = new Map(), hist = new Map(), P = new T.Vector3(), WIN = Math.max(2, Math.round(.25 / step));
      const radius = a => .22 * (a.height ?? 1.8) * (a.baseScale ?? a.scale.x); // a block body seen from above, ~ shoulder half-width
      // where the camera of each moment looks: who is in its view (centre inside the frame, at least 4% of its height)
      const lens = new T.PerspectiveCamera(40, camera.aspect, .1, 3000), frustum = new T.Frustum(), M = new T.Matrix4(), seen = new Map(), C = new T.Vector3();
      const shown = o => { for (let x = o; x; x = x.parent) if (x.visible === false) return false; return true; };
      const tall = o => (o.height ?? 1.8) * (o.baseScale ?? o.scale?.x ?? 1);
      const viewOf = o => { o.getWorldPosition(C); const h = tall(o); C.y += h / 2; const d = C.distanceTo(lens.position); return frustum.containsPoint(C) && h / (2 * d * Math.tan(lens.fov * Math.PI / 360)) >= .04; };
      for (let t = from; t <= to + 1e-9; t = +(t + step).toFixed(5)) {
        const shot = shotAt(t); poseBodies(t, shot);
        { // appearing, vanishing, popping in view
          const c = shot.cam(t, clamp(ease((t - shot.at) / Math.max(.01, shot.end - shot.at))));
          lens.position.copy(c.pos); lens.lookAt(c.look); lens.fov = c.fov; lens.updateProjectionMatrix(); lens.updateMatrixWorld();
          frustum.setFromProjectionMatrix(M.multiplyMatrices(lens.projectionMatrix, lens.matrixWorldInverse));
          for (const o of [...cast, ...watch]) {
            o.updateWorldMatrix(true, false);
            const on = shown(o), now_ = { on, view: on && viewOf(o), x: C.x, y: C.y, z: C.z, poof: !!o.userData.poof, shot }, was = seen.get(o);
            if (!on) { now_.x = was?.x; now_.y = was?.y; now_.z = was?.z; }
            if (was && was.shot === shot) {
              const name = o.name || 'a prop';
              if (!was.on && on && now_.view && !now_.poof) found.push([name, 'appears', t, 'out of thin air, in the camera’s view']);
              if (was.on && was.view && !on && !was.poof) found.push([name, 'vanishes', t, 'into thin air, in the camera’s view']);
              if (was.on && on && (was.view || now_.view) && !now_.poof && !was.poof && Math.hypot(now_.x - was.x, now_.y - was.y, now_.z - was.z) > 2) found.push([name, 'pops', t, `${Math.hypot(now_.x - was.x, now_.z - was.z).toFixed(1)} m in one frame, in view`]);
            }
            seen.set(o, now_);
          }
        }
        { // lurches: a body (a person, a horse, a mob) that rises or drops more than `lurch` m in one frame without being
          // thrown, flying or mounting: a block or a plant under the feet lifting a walker or a galloping horse (episode
          // 2's riders bounced a block high over a low rise; check-film-heights.mjs)
          for (const a of cast) {
            if (!a.visible) { lastY.delete(a); continue; }
            a.getWorldPosition(P);
            const was = lastY.get(a), free = a.userData.airborne || a.userData.mounting || a.userData.poof || a.userData.gait?.fly;
            if (was && was.shot === shot && !free && !was.free && Math.abs(P.y - was.y) > lurch) found.push([a.name, 'lurches', t, `${P.y > was.y ? 'rises' : 'drops'} ${Math.abs(P.y - was.y).toFixed(2)} m in one frame`]);
            lastY.set(a, { y: P.y, shot, free });
          }
        }
        const now = new Map();
        for (const a of cast) {
          if (!a.visible || !a.userData.gait) continue;
          a.getWorldPosition(P); const q = a.userData.gait, leg = (a.legLen ?? .75) * (a.baseScale ?? a.scale.x);
          const ground = G(P.x, P.z), off = P.y - ground > .3 * leg * 2 || q.fly || q.lie || q.sit || q.sitFloor || q.kneel || q.ride || a.userData.airborne || (q.squash && q.squash < .6);
          now.set(a, { x: P.x, z: P.z, yaw: a.rotation.y, q, off, leg, scene: shot.scene, shot });
        }
        for (const [a, s] of now) {
          const p = prev.get(a);
          // the last quarter second of this actor, unbroken (same scene, on the ground): speed and steps are measured
          // over it, so a tremble or a recoil that goes nowhere is not travel
          const h = hist.get(a) ?? []; if (!p || p.scene !== s.scene || s.off || p.off) h.length = 0;
          h.push(s); if (h.length > WIN + 1) h.shift(); hist.set(a, h);
          if (!p || p.scene !== s.scene || s.off || p.off) continue;
          const jump = Math.hypot(s.x - p.x, s.z - p.z) / step;
          // a jump at a cut can be time skipped by the story ("then came..."); within one shot it is a teleport
          if (jump > 14) { if (p.shot === s.shot && !s.q.skid) found.push([a.name, 'jumps', t, `${(jump * step).toFixed(1)} m in one frame`]); h.length = 0; continue; }
          if (h.length < WIN + 1) continue;
          const o = h[0], span = WIN * step, dx = s.x - o.x, dz = s.z - o.z, v = Math.hypot(dx, dz) / span;
          if (v < minSpeed || s.q.shuffle || s.q.skid) continue; // a fighter's sideways shuffle is footwork; a skid from a blow slides
          const legsSet = s.q.legL !== undefined || s.q.legR !== undefined;
          const stepping = (s.q.stride ?? 0) > .05 && !legsSet;
          if (!stepping) { if (!legsSet) found.push([a.name, 'slides', t, `${v.toFixed(1)} m/s without stepping`]); continue; }
          // how fast the feet carry the body: a step (half a cycle, π of phase) spans about 2·leg·sin(stride)
          const steps = Math.abs((s.q.phase ?? 0) - (o.q.phase ?? 0)) / Math.PI / span, run = s.q.run ?? 0;
          const stride = ((s.q.stride ?? 0) + (o.q.stride ?? 0)) / 2, feet = steps * 2 * s.leg * Math.sin(Math.min(1.2, stride)) * (1 + .45 * run), r = feet / v;
          if (r < slip[0] || r > slip[1]) found.push([a.name, 'slides', t, `feet carry ${feet.toFixed(1)} m/s at ${v.toFixed(1)} m/s`]);
          const off = Math.abs(wrap(facing(dx, dz) - s.yaw - (s.q.back ? Math.PI : 0))) * 180 / Math.PI;
          if (off > crabDeg) found.push([a.name, 'crabs', t, `walks ${off.toFixed(0)}° off the way it faces`]);
        }
        const standing = [...now].filter(([, s]) => !s.off);
        for (let i = 0; i < standing.length; i++) for (let j = i + 1; j < standing.length; j++) {
          const [a, s] = standing[i], [b, u] = standing[j], d = Math.hypot(s.x - u.x, s.z - u.z), r = radius(a) + radius(b);
          if (a.userData.mounting === b || b.userData.mounting === a) continue; // a rider getting on or off their own horse
          if (d < r * .8) found.push([`${a.name} and ${b.name}`, 'collide', t, `${d.toFixed(2)} m apart, bodies need ${r.toFixed(2)}`]);
        }
        prev.clear(); for (const [a, s] of now) prev.set(a, s);
        if (Math.round(t / step) % 48 === 0) await new Promise(r => setTimeout(r, 0));
      }
      const out = []; // one line per actor, kind and stretch (gaps up to a quarter second joined)
      for (const [who, kind, t, why] of found) {
        const last = out.findLast(o => o.who === who && o.kind === kind);
        if (last && t - last.to <= .25) { last.to = t; last.n++; } else out.push({ who, kind, from: t, to: t, why, n: 1 });
      }
      return out.filter(o => ['jumps', 'collide', 'appears', 'vanishes', 'pops', 'lurches'].includes(o.kind) || o.to - o.from >= .2).sort((a, b) => a.from - b.from);
    }
    if (studio && edit) {
      window.pilot.studio = {
        edit, fileEdit, key: editKey, cast: cast.map(a => a.name), scenes: Object.keys(directors), duration: story.duration, fps: story.fps,
        get time() { return position; }, seek(t) { stop(); position = t; renderFrame(t); },
        /** After the edit changed: rebuild the shots, check it, redraw. Returns the problems (none: []). */
        refresh() {
          const problems = checkEdit(edit, { cast: cast.map(a => a.name), scenes: Object.keys(directors) });
          if (!problems.length) { if (!givenShots) shots = shotsFrom(edit.shots); layout(); renderFrame(position); }
          return problems;
        },
        rebake: physics ? () => { bakePhysics(); renderFrame(position); } : null,
        /** The shot under the playhead: its index in the edit's shot list and where it ends. */
        shotHere() { const sh = shotAt(position); return { index: shots.indexOf(sh), at: sh.at, end: sh.end, name: sh.name }; },
        camera: {
          /** The set-up the picture shows now: the free camera's, or the shot's (without the handheld drift). */
          get: () => structuredClone(camOverride ?? lastCam),
          /** Fly: { pos, look, fov } as arrays takes over from the shots' cameras; null gives the picture back to them. */
          set(c) { camOverride = c && structuredClone(c); renderFrame(position); },
          /** Lens samples per frame (the cinematic renderer only): fewer while flying, so the picture keeps up. */
          samples(n) { if (cine) { const was = cine.settings.samples; if (n) cine.settings.samples = n; return was; } return 0; },
          canvas,
        },
      };
      (await import('./cineStudio.js')).openStudio(window.pilot.studio);
    }
    renderFrame(story.posterTime); requestAnimationFrame(tick);
    return window.pilot;
  }

  return { act, still, applyLooks, expressions, hold, headPos, walkY, smoothGround, speaking, cams, mount, seeds };
}
