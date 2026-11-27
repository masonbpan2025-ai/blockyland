// A bow that shoots for any figure in a film (film/guides/ARCHERY.md): its string drawn back to the string hand, the arms
// solved to aim at a point (on foot or in the saddle), and the hands' pose from raise to draw, anchor, release and
// follow-through. Taken from the horse-and-archery skill test (src/cinema/skillTests/horseArcheryFilm.js) so every film
// can use it.
import * as T from 'three';
import { bow } from './brokenCastGemini4.js';
import { clamp, ease, lerp } from './claudeActors.js';

const UP = new T.Vector3(0, 1, 0), M4 = new T.Matrix4(), QW = new T.Quaternion(), QP = new T.Quaternion();
const v = (x, y, z) => new T.Vector3(x, y, z);

/** A bow in the figure's left hand with a string that can be drawn: { bowG, staticStr, drawn }. */
export function attachBowWithStrings(fig, wood = '#5b3416') {
  const bowG = bow(fig.handL, wood, false);
  const staticStr = bowG.children[bowG.children.length - 1];
  const strMat = new T.MeshStandardMaterial({ color: '#e8e0cc', roughness: .65 });
  const segGeo = new T.BoxGeometry(.014, 1, .014);
  const drawn = [0, 1].map(() => { const m = new T.Mesh(segGeo, strMat); m.visible = false; bowG.add(m); return m; });
  return { bowG, staticStr, drawn };
}

/**
 * The arms that aim the bow at `target` from the pose `base` (where the figure stands or sits, its yaw, twist and head):
 * { L (bow arm), R0 (string hand at the nock), R1 (at the anchor by the chin), anchor, bowHand, d (the line of the arrow) }.
 * pose(q) poses the figure (poseFigure, or a film's own wrapper). Solved once, ahead, at the moment of the release.
 */
export function solveBow(fig, pose, base, target) {
  const P = new T.Vector3(), Q = new T.Vector3();
  const at3 = (o, out) => { fig.updateMatrixWorld(true); return o.getWorldPosition(out); };
  pose(base);
  const head = at3(fig.head, new T.Vector3());
  const dir = target.clone().sub(head).normalize(), flat = v(dir.x, 0, dir.z).normalize();
  const anchor = head.clone().add(v(0, .12, 0)).addScaledVector(flat, .15);
  const d = target.clone().sub(anchor).normalize();
  const bowHand = anchor.clone().addScaledVector(d, .68), nock = bowHand.clone().addScaledVector(d, -.10);
  let armL0 = [1.4, -.25, 0], elbowL0 = .1;
  function solve(armKey, elbowKey, handObj, foreObj, goal, start, elbowLevel) {
    let x = [...start];
    const cost = p => {
      pose({ ...base, [armKey]: [p[0], p[1], p[2]], [elbowKey]: p[3], ...(armKey === 'armR' ? { armL: armL0, elbowL: elbowL0 } : {}) });
      let c = at3(handObj, P).distanceToSquared(goal);
      if (elbowLevel) { const e = at3(foreObj, Q); c += .45 * (e.y - goal.y) ** 2 + .3 * Math.max(0, e.clone().sub(anchor).dot(d)) ** 2; }
      return c;
    };
    let best = cost(x);
    for (let step = .45; step > .004; step *= .6) for (let it = 0; it < 6; it++) {
      let moved = false;
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const y = [...x]; y[i] += s * step; const c = cost(y); if (c < best) { best = c; x = y; moved = true; } }
      if (!moved) break;
    }
    return { arm: [x[0], x[1], x[2]], elbow: x[3], err: Math.sqrt(best) };
  }
  const L = solve('armL', 'elbowL', fig.handL, fig.foreL, bowHand, [1.45, -.2, 0, .08], false);
  armL0 = L.arm; elbowL0 = L.elbow;
  const R0 = solve('armR', 'elbowR', fig.handR, fig.foreR, nock, [1.45, .1, 0, .55], false);
  const R1 = solve('armR', 'elbowR', fig.handR, fig.foreR, anchor, [1.5, .55, 0, 2.2], true);
  return { L, R0, R1, anchor, bowHand, d };
}

/** Turn the bow across the line `d` (limbs upright, string toward the archer) and draw the string to `nockWorld`
 *  (null: the string straight; d null: the bow back at rest in the hand). */
export function aimBowRig(rig, d, nockWorld) {
  const { bowG, staticStr, drawn } = rig;
  if (!d) { bowG.quaternion.identity(); if (staticStr) staticStr.visible = true; for (const s of drawn) s.visible = false; return; }
  const z = d.clone().negate(), x = UP.clone().cross(z).normalize(), y = z.clone().cross(x).normalize();
  M4.makeBasis(x, y, z); QW.setFromRotationMatrix(M4);
  bowG.parent.getWorldQuaternion(QP);
  bowG.quaternion.copy(QP.invert().multiply(QW));
  bowG.updateMatrixWorld(true);
  if (staticStr) staticStr.visible = !nockWorld;
  for (const s of drawn) s.visible = Boolean(nockWorld);
  if (!nockWorld) return;
  const n = bowG.worldToLocal(nockWorld.clone());
  [-1, 1].forEach((s, i) => {
    const tip = v(0, s * .54, .117), m = drawn[i], dl = n.clone().sub(tip);
    m.position.copy(tip).addScaledVector(dl, .5); m.scale.set(1, dl.length(), 1); m.quaternion.setFromUnitVectors(UP, dl.normalize());
  });
}

const mixArm = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2] ?? 0, b[2] ?? 0, k)];
/** The hands from the solve at t: raise (tRaise..tDraw), draw (..tAnchor), hold at anchor (..tRel), the release (the
 *  string hand springs back past the ear) and the bow lowered after. Merge into the figure's pose. */
export function bowHandsPose(solve, t, tRaise, tDraw, tAnchor, tRel, twist = 0, headYaw = 0) {
  const rest = { armL: [.35, -.12, 0], elbowL: .35, armR: [.3, .12, 0], elbowR: .5 };
  const raise = ease(clamp((t - tRaise) / (tDraw - tRaise))), draw = ease(clamp((t - tDraw) / (tAnchor - tDraw)));
  const lower = ease(clamp((t - tRel - .38) / .55)), snap = clamp((t - tRel) / .08);
  const br = t >= tAnchor && t < tRel ? Math.sin(t * 7.5) * .012 : 0;
  let armL = mixArm(rest.armL, solve.L.arm, raise), elbowL = lerp(rest.elbowL, solve.L.elbow, raise);
  let armR = draw > 0 ? mixArm(solve.R0.arm, solve.R1.arm, draw) : mixArm(rest.armR, solve.R0.arm, raise);
  let elbowR = draw > 0 ? lerp(solve.R0.elbow, solve.R1.elbow, draw) : lerp(rest.elbowR, solve.R0.elbow, raise);
  if (t >= tRel) {
    armR = mixArm(solve.R1.arm, [solve.R1.arm[0] + .25, solve.R1.arm[1] + .45, solve.R1.arm[2]], snap);
    elbowR = lerp(solve.R1.elbow, solve.R1.elbow - .5, snap);
    armL = mixArm(armL, rest.armL, lower); elbowL = lerp(elbowL, rest.elbowL, lower);
    armR = mixArm(armR, rest.armR, lower); elbowR = lerp(elbowR, rest.elbowR, lower);
  }
  const on = t >= tRel ? 1 - lower : raise;
  return { armL: [armL[0] + br, armL[1], armL[2]], elbowL, armR, elbowR, twist: twist * on, headYaw: headYaw * on };
}
