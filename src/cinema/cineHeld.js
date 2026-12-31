// Which way round every held thing is, read on every frame of a film (film/README.md, general guideline 6;
// film/guides/CHARACTER.md, "Holding things"; the rule itself is at the top of the held-things section of
// minecraftWeapons.js). The user, 2026-11-27, on a champion who walked at the lens with his axe's edge turned up and
// back at his own face: "why the axe is hold is the reverse way? ... make sure that no such issue in any case".
//
//   auditHeld({ render, cast, duration, fps, from, to, shots, impacts, templates }) -> findings
//   heldThings(fig)            what each hand of a figure holds now: [{ prop, name, hand, kind, item, edge, ... }]
//   heldFacing(fig, thing)     where one held thing's working side faces now, against its holder's own body
//   shapeOf(prop)              a prop's length, its far (working) end and the side that end leans to, from its vertices
//
// What it reports (film/scripts/check-film-grips.mjs prints them; a film's page needs nothing new):
//   edge-backward   carried or held (its head under 3 m/s against the chest), the working side faces back up the
//                   holder's own forearm (within 60 degrees of the line from the fist to the elbow), or at his chest or
//                   his face (within 45 degrees of the line from the weapon's head to them), for 3 frames or more
//   back-first      in a blow (the head over 6 m/s against the chest for 2 frames or more, travelling forward or down, or ending on a
//                   declared impact), the back of the head leads: the edge is over 105 degrees from the head's travel
//   flat-first      in a blow, the flat leads: the edge is 75-105 degrees from the head's travel
//   wrong-end       the fist is on the working half of the thing (a sword by its blade, an axe by its head)
//   upside-down     a thing with a top (a torch, a banner, a cup; a shield with a device) carried top down
//   unmarked        a thing whose kind has one working side (an axe, a hoe, a scythe, a sabre: told by its item's name
//                   or the key the film keeps it under) that declares none (prop.userData.edgeDir). Its side is then
//                   read from its shape, so it is still checked: a film cannot slip past by declaring nothing
//   mismarked       it declares a working side its own shape contradicts (turned inside the prop after it was marked)
//   not-in-fist     no part of it is in its holder's fist: its drawn geometry lies more than 3 cm (HELD_LIMITS.fist) from the
//                   hand's own box, for 2 frames or more (a banner pole hung on the grip with an offset of its own, carried
//                   away from the fist when the carry stands it upright). The user, 2026-12-15, on episode 2's clip 20:
//                   "there are multiple scenes where flags are floating instead of being held in hand. this kind of issue
//                   should never happen". Measured by cineGrip.js gripGaps; a thing placed in the world says whose fist it
//                   is in (userData.heldBy = { fig, hand }) and is measured the same way; one that floats by the story says
//                   so (userData.floats = '<why>'). With notes: [] a small thing of the world in a fist that declares no
//                   holder is listed there (scene: the page's scene), not a finding.
//   jumps           it jumps in the hand from one frame to the next, or there and back (src/cinema/cineJitter.js heldJitter
//                   says what a smooth motion cannot do; heldTracker below reads the frames). The user, 2026-12-21, on
//                   episode 3's clip 23: "this soldier's sword flickers and changed positions quickly" (B-30)
import * as T from 'three';
import { itemKind, EDGED_KINDS, TOPPED_KINDS } from './minecraftWeapons.js';
import { gripGaps, FIST_GAP } from './cineGrip.js';
import { heldJitter } from './cineJitter.js';

export const HELD_LIMITS = {
  back: .5,       // the cosine of 60 degrees: the edge against the line from the fist to the elbow
  body: .7,       // the cosine of 45 degrees: the edge against the line from the weapon's head to the chest or the face
  hold: 3,        // m/s, the weapon's head against the chest: under this it is carried or held
  blow: 6,        // m/s: over this it is swung (a strike of 3 frames through a metre is 10 m/s)
  strike: 2,      // frames over that speed, at least, for a swing to be a blow (a strike is 3 frames: cineActing.js TIMING.strike)
  lead: .26,      // the cosine of 75 degrees: in a blow the edge within this of the head's travel leads it
  frames: 3,      // an edge turned back for fewer frames than this is a hand turning over, not a carry
  end: .5,        // the fist further than this along the thing, from its butt to its working end, is on the wrong end
  lean: .03,      // a far half that lies this share of the length off the handle's line has a side of its own
  down: -.17,     // a top that points more than 10 degrees below the horizon is upside down
  fist: FIST_GAP, // m (.03): a held thing whose drawn geometry comes no nearer the fist's own box than this is not in the fist (calibrated on
                  // episodes 1 and 2 and the skill tests' bundles, 2026-12-15: every hold that is right meets the box, 0 cm; clip 20's
                  // banners stood 15-27 cm off it)
  fistFrames: 2,  // frames: a thing out of the fist for fewer than this is a hand letting go in a cut's blur, not a carry
};
/** Kinds held by a handle at one end: the fist belongs on the near half. (A staff, a spear and a bow are held in the middle.) */
const HANDLED = new Set([...EDGED_KINDS, 'sword', 'pickaxe', 'shovel', 'hammer', 'mace', 'torch']);

const _v = new T.Vector3(), _m = new T.Matrix4(), _inv = new T.Matrix4();
const shown = o => { for (let x = o; x; x = x.parent) if (x.visible === false) return false; return true; };
const SHAPES = new WeakMap();
/**
 * A held prop's shape, from its own vertices in its own space: { y0, y1 (its extent along its length), far: [x, y, z]
 * (the middle of the half further from the grip: the working end), lean: [x, 0, z] | null (the unit way that half lies
 * off the handle's line, when it does by more than 3% of the length: an axe's head toward its blade), off (that
 * distance, m) }. Kept until the prop's meshes change.
 */
export function shapeOf(prop) {
  const meshes = []; prop.traverse(o => { if (o.isMesh && o.geometry?.attributes?.position) meshes.push(o); });
  prop.updateWorldMatrix(true, true);
  const sig = meshes.map(m => `${m.geometry.uuid}:${m.geometry.attributes.position.version}:${m.matrix.elements.map(x => x.toFixed(4)).join()}`).join('|');
  const had = SHAPES.get(prop); if (had?.sig === sig) return had.shape;
  const P = []; _inv.copy(prop.matrixWorld).invert();
  for (const m of meshes) { const pos = m.geometry.attributes.position; _m.multiplyMatrices(_inv, m.matrixWorld); for (let i = 0; i < pos.count; i++) { _v.fromBufferAttribute(pos, i).applyMatrix4(_m); P.push([_v.x, _v.y, _v.z]); } }
  let shape = null;
  if (P.length) {
    let y0 = Infinity, y1 = -Infinity; for (const p of P) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    // the working end is the +Y end unless the prop says otherwise (userData.headAlong = -1: built point down)
    const dir = prop.userData.headAlong === -1 ? -1 : 1, len = Math.max(1e-6, y1 - y0), along = p => dir > 0 ? (p[1] - y0) / len : (y1 - p[1]) / len;
    const mean = a => a.length ? [0, 1, 2].map(i => a.reduce((s, p) => s + p[i], 0) / a.length) : [0, 0, 0];
    const near = mean(P.filter(p => along(p) < .45)), far = mean(P.filter(p => along(p) >= .5)), off = Math.hypot(far[0] - near[0], far[2] - near[2]);
    shape = { y0, y1, len, dir, far, off, lean: off > HELD_LIMITS.lean * len ? [(far[0] - near[0]) / off, 0, (far[2] - near[2]) / off] : null };
  }
  SHAPES.set(prop, { sig, shape }); return shape;
}

/**
 * What each hand of a figure holds now (a rig with fig.handR / fig.handL grips: ironFigure.js): every shown thing
 * hung on a grip, with its name (the key the film keeps it under in fig.props, else its item's or its mesh's name),
 * its kind, and the working side it declares or, failing that, the one its shape shows.
 */
export function heldThings(fig) {
  const out = [];
  for (const [side, hand] of [['R', fig.handR], ['L', fig.handL]]) {
    if (!hand?.isObject3D) continue;
    for (const prop of hand.children) {
      if (!shown(prop)) continue;
      let mesh = null; prop.traverse(o => { if (!mesh && o.isMesh && shown(o)) mesh = o; }); if (!mesh) continue;
      const U = prop.userData ?? {}, key = Object.entries(fig.props ?? {}).find(([, v]) => v === prop)?.[0] ?? null;
      const item = U.item ?? (mesh.name || prop.name || ''), kind = U.kind ?? itemKind(item) ?? itemKind(prop.name) ?? itemKind(key) ?? (U.axe ? 'axe' : null);
      const declared = Array.isArray(U.edgeDir) && U.edgeDir.length === 3 ? U.edgeDir : null, shape = shapeOf(prop);
      const edged = !!declared || (EDGED_KINDS.has(kind) && !!shape?.lean); // (a double-bitted axe has both sides alike, as a sword has: nothing to turn)
      out.push({ prop, hand: side, grip: hand, name: key ?? (item || 'a held thing'), item, kind, shape, declared, edged, edge: edged ? declared ?? shape?.lean ?? null : null,
        up: Array.isArray(U.up) ? U.up : U.hold === 'upright' ? [0, 1, 0] : null, topped: TOPPED_KINDS.has(kind) || (kind === 'shield' && !!U.device) });
    }
  }
  return out;
}

const _f = new T.Vector3(), _e = new T.Vector3(), _h = new T.Vector3(), _c = new T.Vector3(), _d = new T.Vector3(), _x = new T.Vector3();
/**
 * Where a held thing's working side faces now, against its holder's own body, in the world:
 * { edge (unit, where the side faces), head (the working end), back (the edge against the line from the fist back to
 * the elbow: 1 is straight back up the forearm, -1 straight away from it), toChest, toFace (the edge against the lines
 * from the working end to the chest and to the face), fistAt (how far along the thing the fist is, 0 at its butt, 1 at
 * its working end), upY (its top against straight up, or null) }. Pose the figure first.
 */
export function heldFacing(fig, thing) {
  const { prop, grip, hand, shape, edge, up } = thing;
  fig.updateWorldMatrix(true, true);
  grip.getWorldPosition(_f);
  const fore = fig['fore' + hand] ?? grip.parent; fore.getWorldPosition(_e);
  const out = { fist: _f.clone(), back: null, toChest: null, toFace: null, fistAt: null, upY: null, edge: null, head: null };
  if (shape) {
    out.head = prop.localToWorld(new T.Vector3(...shape.far));
    const y = prop.worldToLocal(_x.copy(_f)).y; out.fistAt = shape.dir > 0 ? (y - shape.y0) / shape.len : (shape.y1 - y) / shape.len;
  }
  if (edge && out.head) {
    const e = out.edge = new T.Vector3(...edge).transformDirection(prop.matrixWorld);
    out.back = e.dot(_d.copy(_e).sub(_f).normalize());
    if (fig.armL && fig.armR) { fig.armL.getWorldPosition(_c); fig.armR.getWorldPosition(_h); _c.add(_h).multiplyScalar(.5); out.toChest = e.dot(_d.copy(_c).sub(out.head).normalize()); }
    if (fig.head?.isObject3D) { const hs = fig.spec?.head?.size?.[1] ?? .6; fig.head.localToWorld(_h.set(0, hs / 2, 0)); out.toFace = e.dot(_d.copy(_h).sub(out.head).normalize()); }
  }
  if (up) out.upY = _d.set(...up).transformDirection(prop.matrixWorld).y;
  return out;
}

/**
 * For a prop built by hand (boxes: a cast kit's axe, a scythe): note what it is and where its one working side is, read
 * from its own shape (the way its far half lies off the handle's line), so faceHeld can turn it and the check has its
 * word for it: faceHeld(declareHeld(prop, { kind: 'axe' }), { hand: 'R' }). edge: [x, y, z] says it outright (a
 * sabre: its shape shows no side). Look at it once: a declaration is a claim.
 */
export function declareHeld(prop, { kind = null, item = null, edge = null } = {}) {
  const U = prop.userData; if (kind) U.kind = kind; if (item) U.item = item;
  const lean = edge ?? shapeOf(prop)?.lean; if (lean) U.edgeDir = lean.map(x => Math.abs(x) < 1e-9 ? 0 : +x.toFixed(6));
  return prop;
}
const clock = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`;
const deg = c => Math.round(Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI);
/**
 * Reads what heldJitter (cineJitter.js) judges: `add(n, shot, cast, inView)` after every frame a film has posed (n: the
 * frame's number, shot: its shot's index, inView(point): is a point of the world in the picture; without it every shown
 * figure is read), then `things()`: for each thing in a hand, stretch by stretch (a thing let go, hidden, out of the
 * picture or in another hand starts a new one), its rotation in its own hand and against the holder's chest, and where
 * its far end is against the chest (m).
 * Self-contained, no import and no name from outside its body: the scout sends its source into a page
 * (film/scripts/lensPass.mjs lensTrackInPage), where it runs on the page's own three.js objects.
 */
export function heldTracker() {
  const open = new Map(), done = [], tips = new Map(), r5 = x => +x.toFixed(5);
  const shown = o => { for (let x = o; x; x = x.parent) if (x.visible === false) return false; return true; };
  const tipOf = p => { // the vertex furthest from the fist, in the thing's own space
    if (tips.has(p)) return tips.get(p); const V = p.position.constructor, at = p.getWorldPosition(new V()), v = new V(); let best = null, far = -1;
    p.traverse(m => { const pos = m.isMesh && shown(m) ? m.geometry?.attributes?.position : null; if (!pos) return; for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); const d = v.distanceToSquared(at); if (d > far) { far = d; best = v.clone(); } } });
    if (best) tips.set(p, best = p.worldToLocal(best)); return best;
  };
  return {
    add(n, shot, cast, inView = null) {
      for (const a of cast) {
        if (!a?.isObject3D || !a.handR || !shown(a)) continue;
        const chest = a.chest ?? a, Q = a.quaternion.constructor, V = a.position.constructor; let cq = null, s = 1;
        for (const [hand, grip] of [['R', a.handR], ['L', a.handL]]) for (const p of grip?.children ?? []) {
          if (!shown(p)) continue;
          if (!cq) { a.updateWorldMatrix(true, true); cq = chest.getWorldQuaternion(new Q()).normalize().invert(); s = new V().setFromMatrixColumn(chest.matrixWorld, 1).length(); }
          const tip = tipOf(p); if (!tip) continue; const w = p.localToWorld(tip.clone());
          if (inView && !inView(w) && !inView(p.getWorldPosition(new V()))) continue;
          const id = a.uuid + p.uuid + hand, U = p.userData ?? {}; let o = open.get(id);
          if (o && (o.n[o.n.length - 1] !== n - 1 || o.shot[o.shot.length - 1] !== shot)) { done.push(o); o = null; }
          if (!o) { o = { who: a.name, name: Object.entries(a.props ?? {}).find(([, v]) => v === p)?.[0] ?? (U.item || p.name || 'a held thing'), hand, n: [], shot: [], q: [], c: [], tip: [] }; open.set(id, o); }
          o.n.push(n); o.shot.push(shot); o.q.push(p.quaternion.clone().normalize().toArray().map(r5));
          o.c.push(cq.clone().multiply(p.getWorldQuaternion(new Q()).normalize()).toArray().map(r5)); o.tip.push(chest.worldToLocal(w).multiplyScalar(s).toArray().map(r5));
        }
      }
    },
    things: () => [...done, ...open.values()].filter(o => o.n.length > 1),
  };
}

/**
 * Every held thing of a film, on every frame: auditHeld({ render: t => (poses the film at t), cast: [figures],
 * duration, fps = 30, from = 0, to = duration, shots: [{ at, name }] (a cut ends a movement), impacts: [{ t, by }] (the
 * film's declared blows: a swing that ends on one is a blow whatever its direction), templates: [{ name, fig }] (a
 * crowd's template figures, read once as they stand), limits, seen: {} (filled with every held thing read and on how
 * many frames), scene (the page's scene: things of the world declared held, userData.heldBy), allow: [{ who, from, to, why }] (jumps the film means: pilot.heldAllow), notes: [] (filled with the
 * small things of the world in a fist that declare no holder, looked for at each shot's middle), facing: false (the
 * not-in-fist test alone), fist: false (without it) }) -> [{ kind, who, prop, item, hand, from, to, n, text }].
 */
export async function auditHeld({ render, cast = [], duration = 0, fps = 30, from = 0, to = duration, shots = [], impacts = [], templates = [], limits = {}, pause = null, seen = null, scene = null, notes = null, facing = true, fist = true, allow = [] } = {}) {
  const LIM = { ...HELD_LIMITS, ...limits }, F = 1 / fps, found = [], once = new Set(), open = new Map(), tracks = new Map(), runs = new Map();
  const endRun = (id, tr) => { if (!tr?.run) return; const list = runs.get(id) ?? []; list.push({ ...tr.run, thing: tr.thing, who: tr.who, shot: tr.shot }); runs.set(id, list); };
  const shotAt = t => shots.findLast?.(s => t >= s.at - 1e-6) ?? null;
  const stretch = (key, t, rec) => { // a finding that lasts: joined while its frames follow one another
    const o = open.get(key);
    if (o && t - o.to <= F * 1.5) { o.to = t; o.n++; if (rec.worst > o.worst) { o.worst = rec.worst; o.at = t; o.what = rec.what; } if (rec.shot && !o.shots.includes(rec.shot)) o.shots.push(rec.shot); }
    else { if (o) found.push(o); open.set(key, { ...rec, from: t, to: t, at: t, n: 1, shots: rec.shot ? [rec.shot] : [] }); }
  };
  const statics = (who, thing, f, t, shot) => { // what does not need movement: the wrong end, a top turned down, a side not declared or declared wrong
    const { prop, kind, name, item, hand, declared, shape, edged } = thing, id = `${who}/${name}/${hand}`;
    if (edged && !declared && !once.has('u' + id)) { once.add('u' + id); found.push({ kind: 'unmarked', who, prop: name, item, hand, from: t, to: t, n: 1, shots: shot ? [shot] : [], text: `a ${kind ?? 'thing with one working side'} that declares no working side (userData.edgeDir): its shape puts the head on [${shape.lean.map(x => +x.toFixed(2))}] of its own space (${(shape.off * 100).toFixed(0)} cm off the haft's line), and it is checked by that (declareHeld, or build it with createMinecraftSword)` }); }
    if (declared && shape?.lean && declared[0] * shape.lean[0] + declared[2] * shape.lean[2] < -.5 && !once.has('m' + id)) { once.add('m' + id); found.push({ kind: 'mismarked', who, prop: name, item, hand, from: t, to: t, n: 1, shots: shot ? [shot] : [], text: `it declares its working side on [${declared.map(x => +x.toFixed(2))}] and its own shape has the head on the other side (${(shape.off * 100).toFixed(0)} cm off the haft's line): turned inside the prop after it was marked` }); }
    if (HANDLED.has(kind) && f.fistAt !== null && f.fistAt > LIM.end) stretch('w' + id, t, { kind: 'wrong-end', who, prop: name, item, hand, shot, worst: f.fistAt, what: '' });
    if (thing.topped && f.upY !== null && f.upY < (kind === 'shield' ? -.5 : LIM.down)) stretch('d' + id, t, { kind: 'upside-down', who, prop: name, item, hand, shot, worst: -f.upY, what: '' });
  };
  const backOf = f => { // the worst way the edge faces its holder: [how much, at what]
    let worst = -Infinity, what = '';
    for (const [v, lim, w] of [[f.back, LIM.back, 'back up the forearm that holds it'], [f.toChest, LIM.body, 'at the holder\'s own chest'], [f.toFace, LIM.body, 'at the holder\'s own face']]) if (v !== null && v > lim && v - lim > worst) { worst = v - lim; what = `${w} (${deg(v)} degrees off it)`; }
    return worst > -Infinity ? { worst, what } : null;
  };
  const steady = facing ? heldTracker() : null, shotNo = t => { let k = -1; shots.forEach((s, i) => { if (t >= s.at - 1e-6) k = i; }); return k; };
  const f0 = Math.ceil(from * fps - 1e-6), f1 = Math.floor(to * fps + 1e-6);
  // the frames nearest each shot's middle: there (and on the first frame) the small things of the world in a fist are looked for
  const mids = new Set(notes ? [f0, ...shots.map((s, i) => Math.round(((s.at + (shots[i + 1]?.at ?? to)) / 2) * fps))] : []);
  const noted = new Map();
  const grips = (figs, t, shot, n) => { // not in the fist: every held thing of every shown figure, and the things in the world that say whose fist they are in
    const g = gripGaps(figs, { scene, notes: mids.has(n) });
    for (const x of g.things) {
      if (x.exempt || x.gap === null || x.gap <= LIM.fist) continue;
      stretch(`f${x.who}/${x.name}/${x.hand}`, t, { kind: 'not-in-fist', who: x.who, prop: x.name, item: x.item, hand: x.hand, shot, worst: x.gap, what: x.how, fistSize: x.fist });
    }
    for (const x of g.notes) { const k = `${x.who}/${x.name}/${x.hand}`, o = noted.get(k); if (o) { o.to = t; if (shot && !o.shots.includes(shot)) o.shots.push(shot); } else noted.set(k, { ...x, from: t, to: t, shots: shot ? [shot] : [] }); }
  };
  for (let n = f0; n <= f1; n++) {
    const t = n / fps; await render(t);
    const shot = shotAt(t)?.name ?? null;
    steady?.add(n, shotNo(t), cast);
    if (fist) grips(cast.filter(a => a?.isObject3D && shown(a) && a.handR), t, shot, n);
    for (const a of cast) {
      if (!facing) break;
      if (!a?.isObject3D || !shown(a) || !a.handR) continue;
      for (const thing of heldThings(a)) {
        const f = heldFacing(a, thing), id = `${a.name}/${thing.name}/${thing.hand}`;
        statics(a.name, thing, f, t, shot);
        if (seen) { const k = `${a.name}'s ${thing.name}${thing.item && thing.item !== thing.name ? ` (${thing.item})` : ''}, ${thing.hand}`; (seen[k] ??= { kind: thing.kind, edged: thing.edged, frames: 0 }).frames++; }
        if (!thing.edge || !f.head) continue;
        // the head against the chest: how fast, and which way, since the frame before (a cut starts a movement anew)
        const chest = a.chest ?? a, pc = chest.worldToLocal(f.head.clone()).multiplyScalar(_v.setFromMatrixColumn(chest.matrixWorld, 1).length());
        const tr = tracks.get(id); let vel = null;
        if (tr && Math.abs(t - tr.t - F) < F * .25 && tr.shot === shot) vel = pc.clone().sub(tr.pc).divideScalar(F);
        const speed = vel ? vel.length() : null, run = tr?.run ?? null;
        const next = { t, pc, shot, run: null, thing, who: a.name };
        if (speed !== null && speed > LIM.blow) {
          const dirW = vel.clone().normalize().transformDirection(chest.matrixWorld), lead = f.edge.dot(dirW);
          next.run = run ?? { from: tr.t, p0: tr.pc.clone(), sum: 0, w: 0, top: 0 };
          next.run.to = t; next.run.p1 = pc.clone(); next.run.sum += lead * speed; next.run.w += speed; next.run.top = Math.max(next.run.top, speed);
        } else endRun(id, tr);
        tracks.set(id, next);
        if (speed !== null && speed < LIM.hold) { const b = backOf(f); if (b) stretch('b' + id, t, { kind: 'edge-backward', who: a.name, prop: thing.name, item: thing.item, hand: thing.hand, shot, ...b }); }
      }
    }
    if (pause && n % 30 === 0) await pause();
  }
  for (const [id, tr] of tracks) endRun(id, tr);
  for (const o of open.values()) found.push(o);
  // ---- the swings: which of them are blows, and whether the edge led
  for (const list of runs.values()) {
    list.forEach((r, i) => {
      const who = r.who, name = r.thing.name, hand = r.thing.hand;
      const d = r.p1.clone().sub(r.p0), len = Math.max(.3, r.thing?.shape?.len ?? 1), nextRun = list[i + 1];
      const declared = impacts.some(m => (m.by === who || m.by === undefined) && m.t >= r.from - F && m.t <= r.to + 3 * F);
      const windup = !declared && nextRun && nextRun.from - r.to < .5 && nextRun.p1.clone().sub(nextRun.p0).dot(d) < 0;
      const forward = -d.z > .2 * len || (d.y < -.3 * len && -d.z > -.1 * len);
      if (windup || !(declared || forward)) return;
      if ((r.to - r.from) * fps < LIM.strike - .5 && !declared) return; // (one fast frame is a hand settling at the top of a raise, not a strike)
      const lead = r.sum / Math.max(1e-6, r.w), kind = lead < -LIM.lead ? 'back-first' : lead < LIM.lead ? 'flat-first' : null; if (!kind) return;
      found.push({ kind, who, prop: name, item: r.thing?.item ?? '', hand, from: r.from, to: r.to, at: r.to, n: Math.round((r.to - r.from) * fps), shots: r.shot ? [r.shot] : [], worst: -lead,
        text: `${kind === 'back-first' ? 'the back of the head leads the blow' : 'the flat leads the blow'}: the edge is ${deg(lead)} degrees from the head's travel (${r.top.toFixed(0)} m/s${declared ? ', a declared blow' : ''})` });
    });
  }
  // ---- a crowd's templates, as they stand
  for (const { name, fig } of templates) {
    if (!fig?.handR) continue;
    if (fist) for (const x of gripGaps([fig]).things) if (!x.exempt && x.gap !== null && x.gap > LIM.fist) found.push({ kind: 'not-in-fist', who: name, prop: x.name, item: x.item, hand: x.hand, from, to: from, n: LIM.fistFrames, shots: [], worst: x.gap, text: `a crowd's template: no part of it is in the fist, ${(x.gap * 100).toFixed(0)} cm from it at its nearest, and every copy carries it so` });
    if (!facing) continue;
    for (const thing of heldThings(fig)) {
      const f = heldFacing(fig, thing); statics(name, thing, f, from, null);
      const b = thing.edge && f.back !== null && f.back > LIM.back ? f.back : null;
      if (b !== null) found.push({ kind: 'edge-backward', who: name, prop: thing.name, item: thing.item, hand: thing.hand, from, to: from, n: 1, shots: [], worst: b, text: `a crowd's template: its working side faces back up the forearm that holds it (${deg(b)} degrees off it), and every copy carries it so` });
    }
  }
  for (const o of open.values()) if (!found.includes(o)) found.push(o);
  // ---- what jumps in the hand
  if (steady) for (const j of heldJitter({ fps, things: steady.things(), shots, impacts, allow })) found.push({ kind: 'jumps', who: j.who, prop: j.name, item: '', hand: j.hand, from: j.from, to: j.to, n: j.jumps, worst: j.turn, shots: j.shot ? [j.shot] : [], text: j.text });
  if (notes) for (const o of noted.values()) notes.push({ ...o, text: `a thing of the world (not on a grip) ${(o.gap * 100).toFixed(0)} cm from ${o.who}'s ${o.hand === 'L' ? 'left' : 'right'} fist that declares no holder: it is not checked as held (userData.heldBy = { fig, hand } while it is in the hand)` });
  const fistText = o => `no part of it is in the fist: ${(o.worst * 100).toFixed(0)} cm from the hand's own box (${(o.fistSize ?? []).map(x => Math.round(x * 100)).join(' x ')} cm) at its nearest, at its worst${o.what === 'declared' ? ' (a thing of the world, declared held: userData.heldBy)' : ''}: it floats beside the hand`;
  const out = found.filter(o => (o.kind !== 'edge-backward' || o.text || o.n >= LIM.frames) && (o.kind !== 'not-in-fist' || o.text || o.n >= LIM.fistFrames)).map(o => ({ ...o, text: o.text ?? (o.kind === 'edge-backward' ? `its working side faces ${o.what}` : o.kind === 'not-in-fist' ? fistText(o) : o.kind === 'wrong-end' ? `the fist is ${(o.worst * 100).toFixed(0)}% of the way from its butt to its working end: it is held by the wrong end` : `its top points ${Math.round(Math.asin(Math.min(1, o.worst)) * 180 / Math.PI)} degrees below the horizon`) }));
  return out.sort((a, b) => a.from - b.from || a.who.localeCompare(b.who));
}
/** One finding as a line of a report. */
export const heldLine = f => `${clock(f.from).padStart(8)}-${clock(f.to).padEnd(8)} [${f.kind}] ${f.who}'s ${f.prop}${f.item && f.item !== f.prop ? ` (${f.item})` : ''}, ${f.hand === 'L' ? 'left' : 'right'} hand: ${f.text}${f.n > 1 && f.kind !== 'jumps' ? `, ${f.n} frames` : ''}${f.shots?.length ? `  [${f.shots.join(' / ')}]` : ''}`;
