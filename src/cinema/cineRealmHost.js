// A RULER BEFORE HIS HOST, for a cutaway (the pocket kit, cinePocket.js; 2026-12-15). The CROWD test's scene A
// (src/cinema/skillTests/crowdShotsFilm.js:163-195, its lenses :315-324; film/guides/SCENE_MENU.md, CROWD_SHOTS S2-S3),
// with its calls and its numbers, made general: any ruler (a cast figure), up to two beside him, a host of crowd copies
// made from the movie's own soldiers, under its banners. Cheap enough for a 9-frame flash (the host is one instanced
// army: a few draws; the lenses are made once, on their first frame), good enough for a 2 s shot (the test's own A2/A3).
//
//   const crowd = await hostCrowd(scene, [tplA, tplB], 48, { keep: ['sword'] });     // the movie's soldiers, copied
//   const H = realmHost({ scene, ruler, aides: [a, b], crowd, act, mark: { x, z, yaw, y }, banner: (at, yaw) => flag(...) });
//   H.pose(t)          the bodies, the host and its answer, each frame of its shots (and H.show(false) off them)
//   H.cams.face({ at })  CROWD A2 standFace: the cut lands on his face, the host a soft band behind
//   H.cams.lead({ at })  CROWD A3 standThree: the three from the knee, the raised weapons inside
//   H.cams.mid({ at })   between: him and the two from the waist, the host behind (a flash montage's third size)
//   H.beats(at)        the faces' beats (cineFaceAct faceScript) for a shot starting at `at`; H.opening
// The ruler makes no arm move (BODY_ACTING B-34: no arm move the story does not name): he stands as the test's leader
// stands (heroStand, alive), and his face acts. What he holds he holds as his cast page does (the lead's notes on the pocket
// demo, 2026-12-15: heroStand's wrist lays the test leader's blade on his shoulder, and on George it turned his staff point
// down and on Ignis it laid his crossbow across his face): a hand that holds something is left to his rig (cinePocket.js
// castHold: his carry, the staff stood head up), an archer is posed by his own castPose (the archery kit's carry), and each
// lens is made from the first of its sides where nothing held and no forearm or fist covers his face in the picture
// (heldOverHead: what he and the two beside him hold, and their arms, at the shot's start, middle and end: from his left-front
// his armoured near shoulder rose over Ignis's jaw); each lens says which side it took (console 'pocket lens'). The two beside him and the host answer as the test's do: weapons up, each
// man on his own beat (cineArmy's brandish), timed by `cheer` so that it is happening inside the shot.
import * as T from 'three';
import * as A from './cineActing.js';
import * as AB from './cineArmyBattle.js';
import * as CS from './cineCrowdShots.js';
import { createModelArmy } from './cineArmy.js';
import { createSurfacedArmy } from './cineFigureSurface.js';
import { poseFigure } from './ironFigure.js';
import { EXPRESSIONS } from './claudeFace.js';
import { frameFor, pushIn, truck, SIDES } from './cineShots.js';
import { hostLayout, holdingSides, castHold, heldOverHead, FLASH_CLOSE } from './cinePocket.js';
import { heldThings, heldFacing } from './cineHeld.js';

const V = (x, y, z) => new T.Vector3(x, y, z), D2R = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };

// ------------------------------------------------------------------ the host: copies of the movie's own soldiers
// (episode 2's clip 1 crowdOf, clip 22's army: the templates' materials made plain and their face planes left out, so a
// crowd draws in a few calls and nothing flickers; their hand props hidden but those in `keep`)
const plainFor = (cached = new Map()) => mt => {
  if (!mt?.isMeshStandardMaterial || mt.transparent || mt.alphaTest || (mt.emissiveMap && !mt.userData.surfaceFloor)) return mt;
  if (!cached.has(mt)) { const mat = mt.clone(); mat.normalMap = null; mat.roughnessMap = null; if (mt.userData.surfaceFloor) { mat.emissiveMap = null; mat.emissive.set(0); mat.emissiveIntensity = 1; mat.userData.surfaceFloor = false; } cached.set(mt, mat); }
  return cached.get(mt);
};
/**
 * A host of n copies of the templates (built figures, the movie's soldiers; their faces as the kit paints them, no face
 * rig). keep: the props kept in their hands (the rest are hidden); army: createSurfacedArmy's options (weapon: the army
 * kit's own weapon for every copy, e.g. 'sword', when the templates' own are hidden).
 * -> { army, meshes, draw(list), show(on) }: show(false) draws none (the pocket kit's hold takes it).
 */
export async function hostCrowd(scene, templates, n, { keep = [], army = {} } = {}) {
  const tpls = await Promise.all(templates), make = plainFor();
  for (const tpl of tpls) {
    tpl.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material); });
    for (const [nm, o] of Object.entries(tpl.props ?? {})) if (o?.isObject3D && !keep.includes(nm) && (o.parent === tpl.handR || o.parent === tpl.handL || ['shield', 'bow'].includes(nm))) o.visible = false;
    { const planes = []; tpl.traverse(o => { if (!o.isMesh || o.name || o.parent?.name === 'actingFace') return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (Math.abs(b.max.z - b.min.z) < 1e-4 && o.parent === tpl.head) planes.push(o); }); planes.forEach(o => { o.visible = false; }); }
    poseFigure(tpl, {});
  }
  const { army: a, meshes } = createSurfacedArmy(scene, createModelArmy, { n, figures: tpls.map(t => () => t), weapon: null, faceSets: EXPRESSIONS, expressions: [], ...army });
  for (const m of meshes) m.frustumCulled = false;
  // (B-36b, 2026-12-16, the scout's FLICKER in clip 20's Jin flash: a soldier's armour plates are separate instanced meshes whose faces lie flush on the body's, 24 men x 3 templates, so the depth buffer could not order them.
  //  The metal plates (the meshes given skyOn) are drawn one depth step nearer, which is how the scout and outfitLayers.js order flush layers on purpose)
  for (const m of meshes) if (m.userData.skyOn != null) for (const mt of [].concat(m.material)) { mt.polygonOffset = true; mt.polygonOffsetFactor = -1; mt.polygonOffsetUnits = -1; }
  const draw = list => { a.draw(list); for (const m of meshes) m.visible = list.length > 0; };
  return { army: a, meshes, draw, show: on => { if (!on) draw([]); } };
}

// ------------------------------------------------------------------ the scene
/**
 * realmHost(o) -> { layout, pose(t), show(on), off(), things, cams: { face, lead, mid }, subject(kind), heads(), beats(at), opening, names,
 *   lenses (each lens made: its side and what held covered his face), held (the sides whose hand holds something) }
 * A lens: cams.face({ at, flash, len, size, side, x, rate, ... }); flash: true for a 9-frame flash (len .3 s; face's size FLASH_CLOSE).
 * o: scene; ruler (a built figure, named: faceScript finds him by name); aides: up to two figures beside him; crowd
 *    (hostCrowd's); act(fig, w, t, q) (the director's); mark { x, z, yaw, y } (world: where he stands, the way he faces,
 *    the ground's height); layout: hostLayout's options (rows, cols, behind, spacing, rowGap, banners...); seed;
 *    cheer { at, spread = .7, rise = .35 }: the host's weapons go up from at + .45 + spread * h over `rise` seconds, h each
 *    man's own (0..1) (the test: T_ORDER + .45 + .7h to + .8 + .7h); in a 9-frame flash give at ~ the flash's start - .6 and
 *    spread ~ .5, so some are up, some going up, some still low in its 9 frames; aidesAt: the two answer (the test: 9 and
 *    15 frames after the order); answer: false keeps the two still; banner(at [x, y, z], yaw) -> Object3D: the movie's
 *    flag; mood { ruler: [emotion, then], aides }: the faces (default: the ruler's contempt into a proud smile; the two
 *    resolve into a shout as they raise their weapons).
 */
export function realmHost({ scene, ruler, aides = [], crowd, act, mark, layout = {}, seed = 11, cheer = {}, aidesAt = null, answer = true, banner = null, fps = 30, mood = {} }) {
  const L = hostLayout(mark, { aides: aides.length, ...layout }), y = mark.y ?? 0, F1 = 1 / fps;
  const C = { at: 0, spread: .7, rise: .35, ...cheer };
  const ANSWER = aidesAt ?? [C.at + 9 * F1, C.at + 15 * F1];
  // ---- the bodies (crowdShotsFilm.js:176-187: orderMan's stand, without the order; balinAct and tuskerAct)
  const PR = A.posesFor(ruler);
  const rulerAct = A.act(ruler, { base: A.idle(seed, { base: PR.heroStand, kinds: ['glance', 'shiftFoot'], energy: .5, alive: 1.3, arms: .3, carry: 'R' }), beats: [] });
  // (the test's two, as episode 2's clip 1 copies them for Chu: the first on his hero stand, the second hunched and hefting his weapon; each answers with the cheer, his own way)
  const AIDE = [{ base: P => P.heroStand ?? P.ready, kinds: ['shiftFoot', 'glance'], idle: {}, hit: { tilt: .05, twist: .1 }, anticipation: 5, head: [.12, 2.3, 1], arm: [6.5, 0] },
    { base: P => P.hunch ?? P.ready, kinds: ['heft', 'lookDown'], idle: { period: 1.2 }, hit: { tilt: -.07, twist: -.12, lean: -.05 }, anticipation: 6, head: [-.14, 2.1, 2], arm: [6.1, 1] }];
  const aideActs = aides.map((f, i) => { const P = A.posesFor(f), W = AIDE[i], at = ANSWER[i] ?? ANSWER[0];
    return A.act(f, { base: A.idle(seed + 20 + 16 * i, { base: W.base(P), kinds: W.kinds, energy: .7, carry: 'R', ...W.idle }),
      beats: answer ? [{ name: 'he answers', at, wind: P.cheerWind, hit: A.addPose(P.cheer, W.hit), anticipation: W.anticipation, top: 1, strike: 4, hold: 10, settle: 6, over: .1 }] : [],
      life: t => (answer && t > at ? { headYaw: W.head[0] * Math.sin(t * W.head[1] + W.head[2]), armR: [.1 * Math.sin(t * W.arm[0] + W.arm[1]), 0] } : {}) }); });
  const play = (fig, m, p, t, held = []) => { const r = A.resolve(fig, m, p), q = held.length ? castHold(r.q, held) : r.q; act(fig, { ...r, y }, t, { ...q, y });
    if (held.length && fig.userData?.castPose) fig.userData.castPose({ ...q, x: r.x, z: r.z, yaw: r.yaw, y, phase: 0, stride: 0 });   // (an archer: the archery kit's carry, as his cast page poses him)
    return r; };
  const HELD = holdingSides(ruler);
  const unit = AB.makeUnit({ id: `host${seed}`, side: 'host', rows: layout.rows ?? 4, cols: layout.cols ?? 12, anchor: L.anchor, facing: L.facing, spacing: layout.spacing ?? 1.3, rowGap: layout.rowGap ?? 1.5, jitter: .14, seed, knots: { share: 0, size: [4, 6], ahead: [0, 0] } });
  const cheerOf = t => f => { const h = AB.rnd(Math.round(f.x * 31), Math.round(f.z * 17)), s = C.at + .45 + C.spread * h, on = smooth(s, s + C.rise, t);
    if (on > 0) { f.brandish = on * (.6 + .4 * Math.abs(Math.sin(t * (2.2 + h) + h * 9))); f.expr = 'fierce'; } return f; };
  // ---- the banners (behind the host's flanks, the cloth toward the lens side)
  const flags = banner ? L.banners.map(b => { const g = banner([b.x, y, b.z], b.yaw); if (g) g.visible = false; return g; }).filter(Boolean) : [];
  const figs = [ruler, ...aides];
  let shown = null;
  const show = on => { if (shown === on) return; shown = on; for (const f of figs) f.visible = on; for (const g of flags) g.visible = on; if (!on) crowd.draw([]); };
  show(false);
  function pose(t) {
    show(true);
    play(ruler, L.ruler, rulerAct(t), t, HELD);
    aides.forEach((f, i) => play(f, L.aides[i], aideActs[i](t), t));
    crowd.draw(CS.standing(unit, t, { y }).map(cheerOf(t)));
    for (const g of flags) g.userData.update?.(t, .6);
  }
  // ---- the lenses (crowdShotsFilm.js:315-324), each made on its first frame from the bodies at a time inside its shot
  const lazy = (t0, make) => { let cam = null; return (t, k) => { if (!cam) { pose(t0); cam = make(); pose(t); } return cam(t, k); }; };
  // each lens from the first of its sides (degrees round him) where nothing he or the two beside him hold, and no forearm or fist, covers his face
  // in the picture at the shot's start, middle and end (or the side where least does, said in the console)
  const deg = s => (typeof s === 'string' ? SIDES[s] : s);
  const lensLog = [];
  const overAt = (cam, at, len) => { let worst = 0; for (const u of [0, .5, 1]) { const t = at + u * len; pose(t); worst = Math.max(worst, heldOverHead(figs, ruler, cam(t)).over); } return worst; };
  const choose = (kind, t0, at, len, sides, build) => {
    let best = null; const tried = [];
    for (const sd of [...new Set(sides.map(v => Math.round(v)))]) { pose(t0); const cam = build(sd), over = overAt(cam, at, len); tried.push([sd, over]);
      if (!best || over < best.over) best = { cam, side: sd, over }; if (!over) break; }
    pose(t0); const at0 = heldOverHead(figs, ruler, best.cam(at)); pose(t0); const held = heldThings(ruler).map(h => { const f = heldFacing(ruler, h); return `${h.name}${f?.upY != null ? ` up ${f.upY.toFixed(2)}` : ''}`; });
    const rec = { who: ruler.name, kind, at, side: best.side, over: best.over, tried, held }; lensLog.push(rec);
    (best.over ? console.warn : console.info)(`pocket lens ${ruler.name} ${kind} at ${at.toFixed(2)}: side ${best.side} deg, held things, hands or his body's pieces over his face ${best.over} points (tried ${tried.map(([a, o]) => `${a}:${o}`).join(' ')}); holds ${held.join(', ') || 'nothing'}; in his head's box at its first frame, at any depth: held ${at0.inRect.held}, arms ${at0.inRect.arm}, his body's pieces ${at0.inRect.body}`);
    return best.cam;
  };
  const raised = () => aides.map(f => handOf(f, 'R').add(V(0, .5, 0)));
  const cams = {
    // A2 standFace: the cut lands on his face, from below his chin on the sun's side, a push of 8% a second (a flash: 30%)
    // (flash: true, a 9-frame flash to his place: the close at FLASH_CLOSE, 1.5, so his wall, his banner and a band of his host read behind him,
    //  from his eyes' height: from his chest, at that size, his near shoulder rose over his jaw, the pocket demo's Ignis, 2026-12-15)
    face: ({ at, flash = false, len = flash ? .3 : 2, size = flash ? FLASH_CLOSE : 2.3, height = flash ? 'eye' : 'chest', rate = .08, side = 'frontLeft', tilt = 6, fov = 30, x = .08, arc = 2, behind = 10, ...o } = {}) => lazy(at + 2 * F1, () => {
      const s0 = deg(side);
      return choose('face', at + 2 * F1, at, len, [s0, -s0, s0 / 2, -s0 / 2, 0, s0 * 1.5], sd => {
        const c0 = frameFor(ruler, { size, height, side: sd, tilt, fov, x, ...o }), base = pushIn(() => ({ pos: c0.pos.clone(), look: c0.look.clone(), fov: c0.fov, roll: c0.roll }), { from: at, rate, arc });
        return t => CS.fewLens(base(t), headOf(ruler), { behind }); }); }),
    // A3 standThree: the three from the knee, the raised weapons inside; a small move across them and in. The test's 3 degrees
    // toward his sword hand frame two aides evenly; ONE aide (who stands there, a metre nearer the lens) then fills the frame and
    // reads as the subject (the pocket demo's Jin flash, 2026-12-15), so with one aide the lens goes to the ruler's other side.
    lead: ({ at, flash = false, len = flash ? .3 : 2, size = .54, rate = .03, across = .12, side = aides.length === 1 ? -25 : 3, fov = 40, roll = 3, behind = 11, ...o } = {}) => lazy(at + 6 * F1, () => {
      const s0 = deg(side);
      return choose('lead', at + 6 * F1, at, len, [s0, s0 - 15, s0 + 15, s0 - 30, -s0], sd => {
        const c0 = frameFor(ruler, { size, height: 'knee', side: sd, fov, weapon: 1, also: aides.length ? [...aides, ...raised()] : null, x: 0, margin: .1, ...o });   // (a ruler alone: nothing else to fit; frameFor refuses an empty list)
        const base = pushIn(truck(() => ({ pos: c0.pos.clone(), look: c0.look.clone(), fov: c0.fov, roll: roll * D2R }), { from: at, across }), { from: at, rate, arc: 1.5 });
        return t => CS.fewLens(base(t), headOf(ruler), { behind }); }); }),
    // between the two: him and the two from the waist, from the other side, all three pairs of eyes sharp (CS.fewSharp, crowdShotsFilm.js:320-346)
    mid: ({ at, flash = false, len = flash ? .3 : 2, size = 1.0, rate = .08, side = 'frontRight', fov = 34, tilt = 4, x = -.1, behind = 9, ...o } = {}) => lazy(at + 4 * F1, () => {
      const s0 = deg(side);
      return choose('mid', at + 4 * F1, at, len, [s0, -s0, s0 / 2, -s0 / 2, 0], sd => {
        const c0 = frameFor(ruler, { size, height: 'waist', side: sd, fov, tilt, x, also: aides.length ? aides.map(headOf) : null, headroom: .12, ...o });
        const base = pushIn(() => ({ pos: c0.pos.clone(), look: c0.look.clone(), fov: c0.fov, roll: c0.roll }), { from: at, rate, arc: -1.5 });
        return t => CS.fewSharp(base(t), figs.map(headOf), { behind }); }); }),
  };
  // ---- the faces: the ruler swaggers (contempt into a proud smile, eyes on the far distance before him); the two shout as they raise
  const far = () => { const f = L.facing; return V(mark.x + f[0] * 30, y + 1.7, mark.z + f[1] * 30); };
  const M = { ruler: ['contempt', 'smile'], aides: ['resolve', 'shout'], ...mood };
  const names = figs.map(f => f.name);
  const beats = at => [
    { who: ruler.name, t: 0, emotion: M.ruler[0], amount: .45, look: far, snap: true },
    { who: ruler.name, t: at + 3 * F1, emotion: M.ruler[1], amount: .55, blink: false },
    ...aides.flatMap((f, i) => [{ who: f.name, t: 0, emotion: M.aides[0], look: far, snap: true }, ...(answer ? [{ who: f.name, t: (ANSWER[i] ?? ANSWER[0]) - .1, emotion: M.aides[1], blink: false }] : [])]),
  ];
  const opening = Object.fromEntries([[ruler.name, M.ruler[0]], ...aides.map(f => [f.name, M.aides[0]])]);
  return {
    layout: L, unit, pose, show, off: () => show(false), things: [...figs, ...flags, crowd], cams, names, lenses: lensLog, held: HELD,
    subject: (kind = 'face') => (kind === 'face' ? [ruler] : figs), heads: () => figs.map(headOf), beats, opening,
  };
}
