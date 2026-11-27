// Does the picture show what the words say? (film/guides/STORY_CONSISTENCY.md)
//
// A film declares, for the lines that state or promise something visible, what must be on screen while (or just after)
// the line is heard: "claims", each a label and a test of one moment. claimChecker() poses and frames the film at every
// step of each line's span and reports the claims that never hold long enough. onScreen() is the usual test: the thing
// is shown, in front of the camera, inside the frame and big enough to see.
//
//   const SHOWS = { 'p-full-power': [['the laser beam fires', t => laser.visible && onScreen(camera, laser)]], ... };
//   window.pilot.checkStory = o => claimChecker({ claims: SHOWS, lines: story.lines, render: pilot.renderFrame, ...o });
//
// What it cannot see: whether a thing is hidden behind another (it tests the frame, not occlusion), and every claim
// nobody wrote down. That is what the line sheets are for (storySheets): stills of each line with its words, to read
// side by side.
import * as T from 'three';

const box = new T.Box3(), tmp = new T.Box3(), v = new T.Vector3();
/** Is `obj` shown, in front of `camera`, with its centre inside the frame (margin: NDC units) and at least `minSize`
 *  of the frame's height tall? */
export function onScreen(camera, obj, { margin = .05, minSize = .03 } = {}) {
  if (!obj) return false;
  for (let o = obj; o; o = o.parent) if (o.visible === false) return false;
  obj.updateWorldMatrix(true, true); box.makeEmpty();
  obj.traverse(o => { if (o.isMesh && o.visible) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box.union(tmp.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } });
  if (box.isEmpty()) return false;
  camera.updateMatrixWorld(); const c = box.getCenter(new T.Vector3());
  v.copy(c).applyMatrix4(camera.matrixWorldInverse); if (v.z > -camera.near) return false; // behind the lens
  const p = c.clone().project(camera); if (Math.abs(p.x) > 1 - margin || Math.abs(p.y) > 1 - margin) return false;
  // its height on screen: the box's top and bottom projected at its centre
  const top = new T.Vector3(c.x, box.max.y, c.z).project(camera), bottom = new T.Vector3(c.x, box.min.y, c.z).project(camera);
  return Math.abs(top.y - bottom.y) / 2 >= minSize;
}

/**
 * Check every line's claims. lines: the story's lines ({ id, start, est | duration }); render(t): poses and frames the
 * film at t. A claim holds if its test is true for at least `need` seconds in [start - before, end + after] (a claim's
 * own { before, after } override them).
 * A claim tied to some of the line's words ([label, test, { words: 'a ravager flattened a frog' }]) must hold through
 * most (share, default .6) of the time those words are spoken, not just for a moment anywhere in the line: a sentence
 * about one thing is shown with that thing, all the way through.
 * Returns [{ id, label, from, to, held (s), ok }].
 */
export async function claimChecker({ claims, lines, render, step = 1 / 12, need = .4, before = .5, after = 1.5, only } = {}) {
  const out = [];
  for (const [id, list] of Object.entries(claims)) {
    if (only && !only.includes(id)) continue;
    const l = lines.find(x => x.id === id); if (!l) { out.push({ id, label: '(no such line)', ok: false, held: 0 }); continue; }
    // a claim may widen its own window: [label, test, { before, after }] (an action in the pause after a line)
    const end = l.start + (l.duration ?? l.est), span = list.map(([, , o = {}]) => o.words ? spoken(l, o.words) : [l.start - (o.before ?? before), end + (o.after ?? after)]);
    const needs = list.map(([, , o = {}], i) => o.words ? (o.share ?? .6) * (span[i][1] - span[i][0]) : need);
    const from = Math.min(...span.map(s => s[0])), to = Math.max(...span.map(s => s[1])), held = list.map(() => 0);
    for (let t = from; t <= to; t += step) {
      render(t);
      list.forEach(([, test], i) => { if (t >= span[i][0] && t <= span[i][1] && test(t)) held[i] += step; });
      await new Promise(r => setTimeout(r, 0));
    }
    list.forEach(([label], i) => out.push({ id, label, from: +span[i][0].toFixed(2), to: +span[i][1].toFixed(2), held: +held[i].toFixed(2), ok: held[i] >= needs[i] - 1e-9 }));
  }
  return out;
}

/** When are these words of a line spoken? From the line's parts (line.parts: [{ at, en }], at = seconds into the line)
 *  when it has them, else by their place in its text (characters spread evenly over the line's duration). */
export function spoken(l, words) {
  const d = l.duration ?? l.est, parts = l.parts ?? [{ at: 0, en: l.en }];
  const k = parts.findIndex(q => q.en.includes(words));
  if (k < 0) { const i = l.en.indexOf(words); if (i < 0) throw new Error(`"${words}" is not in line ${l.id}`); return [l.start + d * i / l.en.length, l.start + d * (i + words.length) / l.en.length]; }
  const q = parts[k], a = q.at, b = parts[k + 1]?.at ?? d, i = q.en.indexOf(words);
  return [l.start + a + (b - a) * i / q.en.length, l.start + a + (b - a) * (i + words.length) / q.en.length];
}

/**
 * Each sentence on its own picture: a line's sentences (or its parts) each told over one scene. A sentence whose
 * time is shared between two scenes (the second realm's shot cutting in while the first realm is still being named)
 * is the commonest way a montage of places drifts off its words. shots: [{ at, end, scene, name }].
 * Returns [{ id, sentence, from, to, scenes: [[scene, seconds]...] }] for the sentences under 70% (share) in one scene.
 */
export function sentenceScenes({ lines, shots, share = .7 }) {
  const out = [];
  for (const l of lines) {
    const d = l.duration ?? l.est;
    const sentences = l.parts ? l.parts.map((q, i) => [q.en, l.start + q.at, l.start + (l.parts[i + 1]?.at ?? d)])
      : (() => { const list = l.en.match(/[^.!?…]+(?:[.!?…]+|$)/g)?.map(x => x.trim()).filter(x => /w/.test(x)) ?? [l.en]; let i = 0; return list.map(x => { const at = l.en.indexOf(x, i); i = at + x.length; return [x, l.start + d * at / l.en.length, l.start + d * i / l.en.length]; }); })();
    if (sentences.length < 2) continue;
    for (const [text, a, b] of sentences) {
      const by = new Map();
      for (const sh of shots) { const o = Math.min(b, sh.end) - Math.max(a, sh.at); if (o > 0) by.set(sh.scene, (by.get(sh.scene) ?? 0) + o); }
      const list = [...by].sort((x, y) => y[1] - x[1]);
      if (list.length > 1 && list[0][1] < share * (b - a)) out.push({ id: l.id, sentence: text, from: +a.toFixed(2), to: +b.toFixed(2), scenes: list.map(([sc, s2]) => [sc, +s2.toFixed(1)]) });
    }
  }
  return out;
}

/**
 * One sheet per line: stills at its start, middle and end side by side, the line's words over them (JPEG, base64).
 * capture(t) returns a JPEG (base64) of the frame at t (pilot.capture). For reading the words against the picture.
 */
export async function storySheets({ lines, capture, ids, width = 1440 }) {
  const sheets = [];
  for (const l of lines) {
    if (ids && !ids.includes(l.id)) continue;
    const d = l.duration ?? l.est, times = [l.start + .3, l.start + d / 2, l.start + d - .2];
    const imgs = [];
    for (const t of times) { const im = new Image(); im.src = 'data:image/jpeg;base64,' + capture(t); await im.decode(); imgs.push(im); }
    const w = width / 3, h = w * imgs[0].height / imgs[0].width, c = document.createElement('canvas'); c.width = width; c.height = h + 70;
    const g = c.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, c.width, c.height);
    imgs.forEach((im, i) => { g.drawImage(im, i * w, 70, w, h); g.fillStyle = '#ddd'; g.font = '13px Arial'; g.fillText(`${times[i].toFixed(1)} s`, i * w + 8, 86); });
    g.fillStyle = '#fff'; g.font = '18px "Microsoft YaHei", sans-serif'; g.fillText(`${l.id} · ${l.who} · ${l.zh}`.slice(0, 90), 10, 26);
    g.fillStyle = '#bbb'; g.font = 'italic 15px Georgia'; g.fillText(l.en.slice(0, 160), 10, 52);
    sheets.push({ id: l.id, start: l.start, jpeg: c.toDataURL('image/jpeg', .85).split(',')[1] });
  }
  return sheets;
}

const JOINTS = ['legL', 'legR', 'shinL', 'shinR', 'armL', 'armR', 'foreL', 'foreR', 'torso', 'head'];
/**
 * How much the characters on screen move, line by line: a still picture under a line that tells a story is the
 * commonest gap between text and film (STORY_CONSISTENCY.md, "Nobody stands still through a story"). At every `step`
 * it measures, for each actor on screen, how far its body moved and its joints turned since the last step (a head
 * turning to look counts a little, breathing and talking mouths not at all) and sums them: the motion of the frame,
 * per second. A frame with no actor on screen (a landscape, a city, the beacons spreading) is judged by the camera
 * instead (and so is one where every actor is under 15% of the frame's height, a wide view): how far it travels and turns (metres, plus three times the radians its view turns, per second), so an aerial
 * move over the realms is not a still picture but a locked-off empty view is. Returns per line { id, who, start, end,
 * motion (mean per s), still (longest run in seconds below
 * `quiet`), from (where that run starts), onScreen (most actors seen at once) }.
 */
export async function stillness({ lines, render, cast, camera, step = .25, quiet = .35, only }) {
  const out = [];
  const sig = a => { const s = [a.position.x, a.position.y, a.position.z, a.rotation.y]; for (const k of JOINTS) { const j = a[k]; s.push(j ? j.rotation.x : 0, j ? j.rotation.y : 0, j ? j.rotation.z : 0); } return s; };
  for (const l of lines) {
    if (only && !only.includes(l.id)) continue;
    const end = l.start + (l.duration ?? l.est); let prev = null, prevCam = null, sum = 0, n = 0, run = 0, best = 0, bestFrom = l.start, runFrom = l.start, most = 0;
    for (let t = l.start; t <= end; t += step) {
      render(t);
      const seen = cast.filter(a => a.visible && onScreen(camera, a, { minSize: .08 }));
      most = Math.max(most, seen.length);
      const now = new Map(seen.map(a => [a, sig(a)]));
      camera.updateMatrixWorld(); const cam = { p: camera.position.clone(), d: camera.getWorldDirection(new T.Vector3()) };
      if (prev) {
        let m = 0;
        for (const [a, s] of now) { const p = prev.get(a); if (!p) continue; m += Math.hypot(s[0] - p[0], s[1] - p[1], s[2] - p[2]); for (let i = 3; i < s.length; i++) m += .3 * Math.abs(s[i] - p[i]); }
        // nobody on screen, or nobody bigger than a figure in a wide view: the camera's own move is the picture's motion
        if (prevCam && !seen.some(a => onScreen(camera, a, { minSize: .15 }))) m += cam.p.distanceTo(prevCam.p) + 3 * cam.d.angleTo(prevCam.d);
        m /= step; sum += m; n++;
        if (m < quiet) { if (!run) runFrom = t - step; run += step; if (run > best) { best = run; bestFrom = runFrom; } } else run = 0;
      }
      prev = now; prevCam = cam;
      await new Promise(r => setTimeout(r, 0));
    }
    out.push({ id: l.id, who: l.who, zh: l.zh, start: +l.start.toFixed(1), end: +end.toFixed(1), motion: +(sum / Math.max(1, n)).toFixed(2), still: +best.toFixed(2), from: +bestFrom.toFixed(1), onScreen: most });
  }
  return out;
}

// ------------------------------------------------------------------ action lines must carry a claim
// A line that states an action (a strike, a chase, a fight, a shot, a ride, a charge) and declares no claim is never
// checked: the stillness check counts a stroll as motion, so a coup told over people walking passes it (episode 2's
// n-coup, "strike Xander down ... cut Wylan down", over a walk). Every such line declares what must be on screen
// (contact, running, the arrow), or is waived by the film with the reason it is not shown (a threat, a memory, a
// hypothetical: `waived: { 'ga-bare': 'a hypothetical: what would happen if...' }`).
export const ACTION_WORDS = /\b(strik(e|es|ing)|struck|cut(s|ting)? [\w’']+( [\w’']+)? down|chas(e|ed|es|ing)|f(ight|ought|ights|ighting)|charg(e|ed|es|ing)|shoot(s|ing)?|shot|fir(ed|es|ing) (at|on)|spurr(ed|ing)|rac(ed|es|ing)|r(ode|ides|iding) (out|off|hard|to|through)|smash(ed|es|ing)|shatter(ed|s|ing)|dr(ove|ives|iving) (deep|off|back|into|out)|dragg(ed|ing)|storm(ed|s|ing)|attack(ed|s|ing)?|ambush(ed|es)?|stab(bed|s|bing)?|sl(ew|ay|ays|aying)|kill(ed|s|ing)|swept|battering|flee(s|ing)?|fled|rescu(e|ed|es|ing)|crush(ed|es|ing)?|seiz(e|ed|es|ing)|hurl(ed|s|ing)?|threw)\b/i;
/** The lines whose words state an action and that carry no claim and no waiver: [{ id, start, words }]. */
export function unclaimedActions({ lines, claims, waived = {} }) {
  const out = [];
  for (const l of lines) {
    const m = ACTION_WORDS.exec(l.en);
    if (m && !(claims[l.id]?.length) && !waived[l.id]) out.push({ id: l.id, start: +l.start.toFixed(2), words: m[0] });
  }
  return out;
}

// ------------------------------------------------------------------ arrows (film/guides/ARCHERY.md §6)
/**
 * Every arrow shot a film declares, in story order and at a real speed. shots: [{ label, arrow (the arrow Object3D),
 * stringHand, bowHand, head (the archer's head, Object3D), target (Object3D: what it hits), release, impact (s),
 * cue (s: the reaction it lands on), setup (s: the end of the line that sets the shot up), speed: [min, max] m/s }].
 * render(t) poses the film; camera frames it. Returns [{ label, release, impact, flight, distance, problems: [] }]:
 *   - before the release the arrow is on the string (within 0.3 m of the string hand) or not shown;
 *   - between release and impact it covers the distance at the bow's speed (flight time within 30% of distance/speed);
 *   - the release comes after the setup line, the target is on screen in the second before it;
 *   - at the release the string hand is at the face (within 0.3 m of the head) and the arrow points at the target
 *     (within 20 degrees): the archer is at anchor, not throwing;
 *   - the impact lands within 0.2 s of its cue.
 */
export async function archeryChecker({ shots, render, camera }) {
  const out = [], P = new T.Vector3(), Q = new T.Vector3(), R = new T.Vector3();
  const pos = (o, v3) => { o.updateWorldMatrix(true, false); return o.getWorldPosition(v3); };
  for (const s of shots) {
    const problems = [], [vmin, vmax] = s.speed ?? [45, 95];
    if (s.setup != null && s.release < s.setup - .05) problems.push(`released at ${s.release.toFixed(2)} s, before its setup line ends (${s.setup.toFixed(2)} s)`);
    if (s.cue != null && Math.abs(s.impact - s.cue) > .2) problems.push(`lands ${(s.impact - s.cue).toFixed(2)} s off its cue (${s.cue.toFixed(2)} s)`);
    // before the release: on the string or not shown
    for (let t = s.release - 2; t < s.release - .02; t += 1 / 30) {
      render(t);
      if (s.arrow.visible && pos(s.arrow, P).distanceTo(pos(s.stringHand, Q)) > .55) { problems.push(`at ${t.toFixed(2)} s, before the release, the arrow is ${P.distanceTo(Q).toFixed(1)} m from the string hand (out early)`); break; }
    }
    // the target seen in the second before the release
    let seen = 0;
    for (let t = s.release - 1; t <= s.release; t += .1) { render(t); if (onScreen(camera, s.target, { minSize: .004 })) seen += .1; } // a buckle, a shield: small things
    if (seen < .29) problems.push(`the target is on screen only ${seen.toFixed(1)} s in the second before the release`);
    // the anchor at the release
    render(s.release - .02);
    const hand = pos(s.stringHand, P).clone(), head = pos(s.head, Q).clone(), bow = pos(s.bowHand, R).clone(), tgt = pos(s.target, new T.Vector3());
    const reach = hand.distanceTo(head), line = bow.clone().sub(hand).normalize(), want = tgt.clone().sub(hand).normalize();
    const off = Math.acos(Math.max(-1, Math.min(1, line.dot(want)))) * 180 / Math.PI;
    if (reach > .3) problems.push(`at the release the string hand is ${reach.toFixed(2)} m from the head: not drawn to the anchor`);
    if (off > 20) problems.push(`at the release the arrow points ${off.toFixed(0)} degrees off the target`);
    // the flight
    render(s.release + .01); const a0 = pos(s.arrow, P).clone();
    render(s.impact - .01); const a1 = pos(s.arrow, Q).clone();
    const distance = a0.distanceTo(a1) + .02 * 2 * (a0.distanceTo(a1) / Math.max(.01, s.impact - s.release - .02)), flight = s.impact - s.release;
    const vMid = (vmin + vmax) / 2, ideal = distance / vMid;
    if (flight < distance / vmax * .7 || flight > distance / vmin * 1.3) problems.push(`${flight.toFixed(2)} s for ${distance.toFixed(1)} m is ${(distance / flight).toFixed(0)} m/s: a bow sends it at ${vmin}-${vmax} m/s (about ${ideal.toFixed(2)} s)`);
    out.push({ label: s.label, release: s.release, impact: s.impact, flight, distance, problems });
  }
  return out;
}
