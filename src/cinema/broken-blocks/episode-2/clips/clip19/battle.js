import * as T from 'three';
import * as A from '../../../../cineActing.js';
import * as S from '../../../../cineSwordFight.js';
import * as Camera from '../../../../cineCrowdShots.js';
import { impactCam, fightTier } from '../../../../cineCamera.js';
import { faceScript } from '../../../../cineFaceAct.js';
import { copyPose, rnd } from '../../../../cineArmyBattle.js';
import { makeFights } from '../../../episode-1/clips/clip17/fights.js';
import { layDown } from '../rest.js';
import { PAIRS } from './timeline.js';

// Clip 19's battle flashes (B-44, 2026-12-17, the user: "It should be showing flash shots of battles, but instead just soldiers running without weapons"). What this file holds:
//   - three PAIRS, each the sword-fight kit's own fight (SWORD_FIGHT S3-S6 and S10, as army-rush-battle's close fights F1 / F4 and episode 1's clip17/fights.js play them: boardThenCut, boardThenStruck; the same
//     calls as clip 14's close fight): a Luvale man's diagonal cut laid on a Qi man's board, the Qi man's level cut answering; a Qi man's board beaten aside and his side cut. Every blow is stood by the kit's standCut
//     (nobody types a mark); a blade in a regular soldier's body puts him down where he stands (goDown), what he held let go (dropPath's twin: clip 14's);
//   - the fight lens (ARMY_RUSH_BATTLE armyRushBattleMoves.js:292-305 `fightCam`, as clip 14 copies it: the sword-fight test's two-shot square to the pair's line, 4.8-6 m off, 0.8 up, looking at the pair's middle 1.2 up,
//     fov 38, pushing .15 m/s, both faces sharp by fewSharp, the blows' kick by impactCam / fightTier), turned round the pair by `ang` for the over-the-shoulder flashes;
//   - the melee line (ARMY_RUSH_BATTLE's crowd of fighting copies: cineArmyBattle.copyPose with `attack`, each man his own blow and his own plane) for the host behind a pair and for the first flash.
const FPS = 30, PI = Math.PI;
const V = (x, y, z) => new T.Vector3(x, y, z);
const topOf = (f, k) => { let o = f.props[k]; if (!o) return null; while (o.parent && o.parent !== f.handR && o.parent !== f.handL) o = o.parent; return o; };
const boxIn = o => { const bb = new T.Box3(), b2 = new T.Box3(), m4 = new T.Matrix4(); o.updateWorldMatrix(true, true); const inv = new T.Matrix4().copy(o.matrixWorld).invert(); o.traverse(c => { if (!c.isMesh) return; c.geometry.computeBoundingBox(); bb.union(b2.copy(c.geometry.boundingBox).applyMatrix4(m4.multiplyMatrices(inv, c.matrixWorld))); }); return bb; };
/** (clip 14's kitProps / boardClear) the cast's own sword and board as cast.html shows them, made readable by the sword kit: props.weapon, props.tip at the point; the board 3.5 cm further off the forearm */
export function kitProps(f, turn = 0, board = .035) {
  const sw = topOf(f, 'sword') ?? topOf(f, 'weapon'); if (!sw) throw new Error('clip 19: the cast gave ' + f.name + ' no sword');
  sw.rotation.set(0, turn, 0); sw.visible = true; sw.updateMatrixWorld(true);
  const tip = new T.Object3D(); tip.name = 'tip'; tip.position.y = boxIn(sw).max.y; sw.add(tip); f.props.weapon = sw; f.props.sword = sw; f.props.tip = tip;
  const sh = topOf(f, 'shield'); if (sh) { sh.visible = true; const bb = boxIn(sh), sz = bb.getSize(V(0, 0, 0)), c = bb.getCenter(V(0, 0, 0)), ax = sz.x <= sz.y && sz.x <= sz.z ? 0 : sz.y <= sz.z ? 1 : 2;
    const n = V(0, 0, 0).setComponent(ax, Math.sign(c.getComponent(ax)) || 1); sh.position.add(n.applyQuaternion(sh.quaternion).multiplyScalar(board)); sh.updateMatrixWorld(true); }
  return sw;
}

/**
 * One fight of the kit, stood once: standPair({ scene, act, ground, kind, q, r, QM, u, seed, faces }) -> { draw(t), at(t) (the let-go sword and board), off(), perf: { q, r }, T1, T2, blows, heads(t), figs }.
 * Pair time is the kit's own (frames from 0: PAIRS[kind].f1 the board cut, .f2 the cut into the body); a shot shows a window of it (timeline WIN).
 *   'duel'   q: a Qi man with his board, r: a Luvale swordsman: r's diagonal laid across the board, q's level cut into r; r goes over backwards (goDown 'back')   (boardThenCut)
 *   'cost'   q: a Qi man with his board, r: a Luvale swordsman: r's diagonal beats the board aside, r's level cut into q; q folds where he stands (goDown 'fold')   (boardThenStruck)
 *   'knees'  as 'duel', but r goes down on his knees and STAYS there, his sword let go (goDown 'knees', stay, drop), q lowering his blade
 * q is u-ward of nothing: r stands on the u side of q (the cut travels along u).
 */
export function standPair({ scene, act, ground, kind, q, r, QM, u, seed = 1 }) {
  const FX = makeFights({ GY: ground, pose: (f, w, t, qq) => act(f, w, t, qq) }), { f1, f2 } = PAIRS[kind], until = (f2 + 44) / FPS, G = () => ground;
  const p = kind === 'cost' ? FX.boardThenStruck({ q, r, QM, u, t0: 0, f1, f2, until, down: 'fold', seed })
    : FX.boardThenCut({ q, r, QM, u, t0: 0, f1, f2, until, down: kind === 'knees' ? 'knees' : 'back', lead: .3, seed, fallDir: u });
  const victim = kind === 'cost' ? q : r, hand = victim === q ? p.perfQ : p.perfR;
  let fall = p.fall, perfV = hand;
  if (kind === 'knees') {   // he goes onto his knees and stays: his sword leaves his hand; a breath and a bowed head's sway on the held pose, so he is never a statue
    fall = S.goDown(r, { kind: 'cut', on: 'body', weight: 2 }, { kind: 'knees', stay: true, drop: true, at: p.T2, from: p.m.R(p.T2), mark: p.m.mR(p.T2), dir: u, ground });
    perfV = t => { if (t <= p.T2) return p.m.R(t); const k = fall(t), w = Math.max(0, Math.min(1, (t - p.T2 - 9 / FPS) * 6));
      return w > 0 ? { ...k, headPitch: (k.headPitch ?? 0) + w * .05 * Math.sin(t * 1.5 + 1), spine: (k.spine ?? 0) + w * .02 * Math.sin(t * 2.1), tilt: (k.tilt ?? 0) + w * .02 * Math.sin(t * 1.7) } : k; }; }
  const perf = { q: victim === q ? perfV : p.perfQ, r: victim === r ? perfV : p.perfR };
  const figs = [q, r];
  const draw = t => { const a = perf.q(t), b = perf.r(t); for (const [f, pose] of [[q, a], [r, b]]) { f.visible = true; FX.play(f, pose, t); f.userData.airborne = !!pose.airborne; } layDown(victim, G); };
  // what the struck man held leaves his hand as he goes over (clip 14's twins: a copy of his sword and of his board laid flat on the ground in 8 frames; held on, they stood in the ground as he lay)
  const REL = fall?.release ?? (fall?.flat ? fall.flat - 5 / FPS : null), DROPS = [];
  if (REL !== null) for (const key of ['weapon', 'shield']) { const o = key === 'shield' ? topOf(victim, 'shield') : victim.props[key]; if (!o) continue;
    const twin = o.clone(true); twin.visible = false; delete twin.userData.hold; { const tips = []; twin.traverse(c => { if (c.name === 'tip') tips.push(c); }); tips.forEach(c => c.removeFromParent()); } scene.add(twin); DROPS.push({ o, twin, path: null }); }
  const read = () => { draw(REL); victim.updateMatrixWorld(true);
    for (const d of DROPS) { const o = d.o, pos = new T.Vector3(), quat = new T.Quaternion(), sc = new T.Vector3(); o.matrixWorld.decompose(pos, quat, sc); d.twin.scale.copy(sc);
      const box = boxIn(o), size = box.getSize(new T.Vector3()), c = box.getCenter(new T.Vector3()), ax = size.x <= size.y && size.x <= size.z ? 'x' : size.y <= size.z ? 'y' : 'z', n0 = new T.Vector3().setComponent('xyz'.indexOf(ax), 1).applyQuaternion(quat);
      const q1 = new T.Quaternion().setFromUnitVectors(n0, new T.Vector3(0, n0.y >= 0 ? 1 : -1, 0)).multiply(quat), off = c.clone().multiply(sc), c0 = pos.clone().add(off.clone().applyQuaternion(quat));
      const dir = kind === 'cost' ? [-u[0], -u[1]] : u, c1 = new T.Vector3(c0.x + dir[0] * .3, ground + size[ax] * sc[ax] / 2 + .03, c0.z + dir[1] * .3), p1 = c1.clone().sub(off.clone().applyQuaternion(q1));
      d.path = t => { if (t < REL) return null; const k = Math.min(1, (t - REL) * FPS / 8), e = k * k; return { pos: pos.clone().lerp(p1, e), quat: quat.clone().slerp(q1, e) }; }; } };
  const at = t => { if (REL !== null && t >= REL && DROPS.length && !DROPS[0].path) { try { read(); } catch (e) { console.error('clip 19: the drop', e); DROPS.length = 0; } draw(t); }
    for (const d of DROPS) { const pp = !d.path ? null : d.path(t); d.o.visible = !pp; d.twin.visible = !!pp; if (pp) { d.twin.position.copy(pp.pos); d.twin.quaternion.copy(pp.quat); } } };
  // the pair's heads, frame by frame, worked out ONCE here (the kit poses a figure to measure it: read while the picture is drawn it left a fighter at the origin, clip 14's probe r4e)
  const N = Math.round(until * FPS), HT = []; for (let i = 0; i <= N; i++) { const t = i / FPS; HT.push([perf.q(t), perf.r(t)].map(pp => [pp.x, pp.z])); }
  const heads = t => HT[Math.max(0, Math.min(N, Math.round(t * FPS)))].map(([x, z]) => V(x, ground + 1.7, z));
  const mid = (a, b) => { let x = 0, z = 0, n = 0; for (let i = a; i <= b; i++) for (const [px, pz] of HT[Math.min(N, i)]) { x += px; z += pz; n++; } return [x / n, z / n]; };
  const blows = p.blows.map(b => ({ t: b.at, on: b.on, weight: b.weight, at: b.point, by: b.by, to: b.to }));
  // faces (FACIAL_ACTING, the sword-fight test's beats: resolve, then fury; a shout on each blow; pain on the man struck), on the pair's own clock
  const names = { q: q.name, r: r.name }, T1 = p.T1, T2 = p.T2, head = f => () => f.head.getWorldPosition(V(0, 0, 0));
  const faces = faceScript({ cast: { [names.q]: q, [names.r]: r }, duration: until + 1, cuts: [], opening: { [names.q]: 'resolve', [names.r]: 'fury' }, beats: [
    { who: names.q, t: 0, emotion: 'fury', amount: .8, look: head(r), snap: true }, { who: names.r, t: 0, emotion: 'fury', amount: .9, look: head(q), snap: true },
    { who: names.r, t: T1 - .15, emotion: 'shout', amount: 1, blink: false, look: head(q) }, { who: names.q, t: T1 + .05, emotion: 'fury', amount: 1, blink: false, look: head(r) },
    { who: names.q, t: T2 - .15, emotion: 'shout', amount: 1, blink: false, look: head(r) },
    { who: victim.name, t: T2 + .02, emotion: 'pain', amount: 1, blink: false, look: null }, { who: victim === q ? names.r : names.q, t: T2 + .3, emotion: 'resolve', amount: .8 }] });
  const apply = t => { for (const f of figs) f.updateMatrixWorld(true); faces.apply(t, [names.q, names.r], { headShare: .22 }); };
  const off = () => { for (const f of figs) f.visible = false; for (const d of DROPS) { d.o.visible = true; d.twin.visible = false; } };
  return { draw, at, apply, off, perf, T1, T2, blows, heads, mid, victim, figs, fall, report: p.report };
}

/**
 * The fight lens over a window of a pair (the army-rush test's fightCam, copied: clip 14's fightLens without the field's clear-spot search; nobody else stands near these pairs):
 * fightLens(pair, { toPair: t -> pair time, from, frames, ang, dist, h, look, fov, push, roll, side, impacts }) -> (t, k) => the camera, with its own two-faces-sharp lens.
 * The look point is the middle of the pair over the window, fixed (the camera never follows a per-frame mean of a moving set); `ang` turns the lens about it (degrees, positive: behind the Qi man's shoulder).
 */
export function fightLens(pair, { u, toPair, from, frames, ang = 0, dist = 5.2, h = .85, look = 1.2, fov = 38, push = .15, roll = .03, side = 1, impacts = [], ground, t0 }) {
  const [mx, mz] = pair.mid(from, from + frames), n = [-u[1] * side, u[0] * side], th = ang * PI / 180, d = [n[0] * Math.cos(th) - u[0] * Math.sin(th), n[1] * Math.cos(th) - u[1] * Math.sin(th)];
  const raw = t => { const k = push * Math.max(0, t - t0); return { pos: V(mx + d[0] * (dist - k), ground + h, mz + d[1] * (dist - k)), look: V(mx, ground + look, mz), fov, roll: roll * side }; };
  return impactCam((t) => Camera.fewSharp(raw(t), pair.heads(toPair(t)), { behind: 4 }), impacts, { tier: fightTier });
}

/**
 * A melee line: two ranks that fight, as the army-rush test's crowd of copies does (copyPose with `attack`: each man his own blow, his own plane and his own pace, none a statue).
 * meleeLine(units: [qiUnit, luUnit], t, { y, at: [x, z] the middle of the line, gap: 2.0 m between the front ranks, push: m/s the front moves }) -> [qiMen, luMen] (lists of copies)
 */
export function meleeLine([uq, ul], t, { y, at, gap = 2.0, push = .3, t0 = 0 }) {
  const x = at[0] + push * (t - t0);
  const side = (u, ax, facing) => Camera.standing(u, t, { y, at: [ax, at[1]], facing }).map((f, i) => {
    const h1 = rnd(f.id.length * 7 + i, 5), h2 = rnd(i, 6), P = .8 + .5 * h1, c = t / P + h2, k = c - Math.floor(c), blowAt = Math.floor(c) * P;
    return copyPose({ ...f, fighting: true, attack: k < .72 ? k / .72 : 0, blowAt, speed: 0, stride: 0 }, { i: f.id.length * 31 + i, t }); });
  return [side(uq, x - gap / 2, [1, 0]), side(ul, x + gap / 2, [-1, 0])];
}
