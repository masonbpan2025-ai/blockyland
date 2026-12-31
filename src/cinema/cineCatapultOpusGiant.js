// A siege giant: my own rig on ironFigure.js. Two and a half times a man, long arms, a head carried low and forward of the
// chest, hands with three fingers and a thumb that close, feet that stay flat on the ground, and an acting face.
//   const gor = createGiant({ name, skin, look, armour, ... });
//   poseGiant(gor, D.act, t, w, q, { boulder: { p, r, grip } })   w: a heavyWalk sample; q: pose keys on top of it
// The hands are put ON a boulder: each palm's middle lies on its surface, turned to its middle, fingers round it; `grip`
// 1 is a hold, 0 is open hands moved clear. Everything in a hand is held by the palms, never by a point in the air.
import * as T from 'three';
import * as IF from './ironFigure.js';
import * as SF from './cineFigureSurface.js';
import { replacePaintedFace } from './cineFaceAct.js';

const { makeFigure, part, paintedFace } = IF;
export const GIANT = { scale: 2.55, leg: .66, width: 1.06, depth: .66 };

function paw(fig, k, s, skin, nail) {
  const g = new T.Group(); g.name = 'paw' + k; fig['hand' + k].add(g);
  const M = (c, a, b, seed) => ({ all: SF.mosaic(c, a, b, { kind: 'skin', seed }) });
  part(g, [.2, .3, .38], [0, -.13, 0], M(skin, 3, 4, 31 + s));
  const fingers = [-.125, 0, .125].map((z, i) => { const f = new T.Group(); f.position.set(-s * .02, -.26, z); g.add(f); part(f, [.125, .19, .112], [0, -.08, 0], M(skin, 2, 3, 40 + i)); const tip = new T.Group(); tip.position.y = -.165; f.add(tip); part(tip, [.112, .17, .102], [0, -.075, 0], M(skin, 2, 2, 50 + i)); part(tip, [.05, .06, .08], [s * .045, -.135, 0], nail); return [f, tip]; });
  const th = new T.Group(); th.position.set(-s * .05, -.1, -.2); g.add(th); part(th, [.12, .17, .12], [0, -.06, -.02], M(skin, 2, 2, 61)); const tt = new T.Group(); tt.position.set(0, -.14, -.02); th.add(tt); part(tt, [.108, .14, .108], [0, -.06, 0], M(skin, 2, 2, 62)); part(tt, [.05, .05, .08], [s * .04, -.11, 0], nail);
  return { g, curl(c) { for (const [f, tip] of fingers) { f.rotation.z = -s * (.12 + .75 * c); tip.rotation.z = -s * (.16 + .85 * c); } th.rotation.set(.5 - .1 * c, 0, -s * (.2 + .6 * c)); tt.rotation.z = -s * .6 * c; } };
}

/** look: an acting face's (skin, iris, brows...); dress: 'chief' | 'hauler' | 'brute' (what iron and hide he wears). */
export function createGiant({ name, look, dress = 'hauler', scale = GIANT.scale, wide = 1, seed = 1, leather = '#4a3426', iron = '#5b6068', cloth = '#5a4a3a' }) {
  const skin = look.skin, W = GIANT.width * wide, S = (c, a, b, k = 0, o = {}) => SF.mosaic(c, a, b, { kind: 'cloth', seed: seed * 7 + k, ...o }), L = (a, b, k = 0) => SF.mosaic(leather, a, b, { kind: 'leather', seed: seed * 5 + k }), ST = (a, b, k = 0) => SF.mosaic(iron, a, b, { kind: 'steel', seed: seed * 3 + k });
  const dark = SF.tone(skin, .62, 'skin');
  const fig = makeFigure({
    name, scale,
    leg: { size: [.37, GIANT.leg, .4], gap: .275 * wide, faces: { sides: S(skin, 5, 9, 1, { over: g => { g.r(0, .0, 1, .3, SF.tone(cloth, 1, 'cloth')); g.r(0, .27, 1, .05, SF.tone(cloth, .7, 'cloth')); g.r(0, .62, 1, .2, leather); g.r(0, .7, 1, .04, SF.tone(leather, 1.25, 'leather')); } }), top: cloth, bottom: dark } },
    hips: { size: [W * .84, .26, GIANT.depth * .98], at: .06, faces: { sides: S(cloth, 9, 4, 2), top: cloth, bottom: SF.tone(cloth, .7, 'cloth') } },
    torso: { size: [W, .84, GIANT.depth], waist: .36, lift: .02, faces: {
      front: S(skin, 12, 10, 3, { mirror: true, over: g => { for (const s of [0, 1]) { g.r(s ? .54 : .08, .16, .38, .27, SF.tone(skin, 1.12, 'skin')); g.r(s ? .54 : .08, .41, .38, .03, dark); } g.r(.485, .1, .03, .34, dark); g.r(.2, .62, .6, .3, SF.tone(skin, 1.12, 'skin')); g.r(.47, .74, .06, .06, dark); } }),
      sides: S(skin, 8, 10, 4), back: S(skin, 12, 10, 5, { mirror: true, over: g => { g.r(.48, .05, .04, .8, dark); for (const y of [.2, .34, .48]) g.r(.44, y, .12, .04, SF.tone(skin, 1.12, 'skin')); } }), top: S(skin, 10, 6, 6), bottom: dark } },
    arm: { size: [.35, 1.0, .37], shoulderY: .7, inset: .05, joint: .5, faces: { sides: S(skin, 4, 11, 7, { pattern: 'limb' }), top: S(skin, 4, 4, 8), bottom: skin } },
    head: { size: [.52, .5, .5], neck: -.15, forward: -.27, faces: { all: S(skin, 8, 8, 9), top: S(skin, 8, 8, 10), back: S(skin, 8, 8, 11) } },
    extras(f) {
      const add = (g, size, at, faces, rot) => part(g, size, at, faces, null, rot);
      // the bulk: a neck hump behind the head, round shoulders, a belly that hangs over the belt
      add(f.chest, [W * .7, .3, .46], [0, .56, .08], { all: S(skin, 8, 4, 12) }, [-.12, 0, 0]);
      add(f.chest, [.4, .2, .34], [0, .5, -.24], { all: S(skin, 5, 3, 13) }, [.35, 0, 0]);
      add(f.torso, [W * .8, .34, .16], [0, .24, -GIANT.depth / 2 - .05], { all: S(skin, 9, 4, 14, { mirror: true }) });
      for (const [s, k] of [[-1, 'L'], [1, 'R']]) {
        add(f['arm' + k], [.42, .36, .45], [s * .02, -.08, 0], { all: S(skin, 5, 4, 15 + s) }); add(f['fore' + k], [.4, .3, .42], [0, -.17, 0], { all: S(skin, 5, 4, 18 + s) });
        // ears, tusks
        add(f.head, [.07, .17, .14], [s * .29, .25, .05], { all: S(skin, 1, 3, 20) }, [0, s * .35, s * .2]);
        add(f.head, [.055, .13, .055], [s * .165, .115, -.285], '#e6dcbc', [-.12, 0, s * .1]);
        // feet of his own, that stay level: a block of a foot and three toes
        const foot = new T.Group(); foot.position.y = -GIANT.leg / 2 + .07; f['shin' + k].add(foot); add(foot, [.4, .14, .56], [0, 0, -.09], { all: S(skin, 5, 2, 22), bottom: dark }); for (const x of [-.13, 0, .13]) { add(foot, [.115, .12, .13], [x, -.01, -.41], { all: S(skin, 1, 1, 23) }); add(foot, [.07, .05, .04], [x, .03, -.48], '#3a3028'); } f['foot' + k] = foot;
        f['paw' + k] = paw(f, k, s, skin, '#4a4034');
        add(f['fore' + k], [.44, .17, .46], [0, -.36, 0], { all: L(6, 2, 24) }); add(f['fore' + k], [.46, .05, .48], [0, -.36, 0], { all: ST(6, 1, 25) });
      }
      // jaw and cheek bones under the acting face: the face's own plane stays clear
      add(f.head, [.44, .09, .07], [0, .04, -.265], { all: S(skin, 7, 1, 26) }); add(f.head, [.5, .07, .055], [0, .475, -.262], { all: S(skin, 8, 1, 27) });
      add(f.head, [.12, .12, .1], [0, .225, -.285], { all: S(skin, 2, 2, 28) }); add(f.head, [.17, .06, .085], [0, .18, -.28], { all: S(skin, 3, 1, 29) });
      // what he wears: a belt with an iron buckle, a hide before and behind, a harness, iron on one shoulder
      add(f.torso, [W * .9, .15, GIANT.depth + .24], [0, .02, -.03], { all: L(12, 2, 30) }); add(f.torso, [.26, .21, .05], [0, .02, -GIANT.depth / 2 - .17], { all: ST(3, 3, 31) });
      add(f.torso, [.46, .36, .05], [0, -.2, -GIANT.depth / 2 - .1], { all: S(cloth, 6, 5, 32) }, [.06, 0, 0]); add(f.torso, [.5, .38, .05], [0, -.2, GIANT.depth / 2 + .03], { all: S(cloth, 6, 5, 33) }, [-.06, 0, 0]);
      const strap = (s, w = .13) => { add(f.chest, [w, .8, .045], [s * .16, .24, -GIANT.depth / 2 - .03], { all: L(2, 9, 34) }, [0, 0, s * .52]); add(f.chest, [w, .8, .045], [s * .16, .24, GIANT.depth / 2 + .03], { all: L(2, 9, 35) }, [0, 0, -s * .52]); };
      const pad = (s, big) => { const g = f[s < 0 ? 'armL' : 'armR']; add(g, [.56, .2, .58], [s * .03, .13, 0], { all: ST(7, 3, 36) }, [0, 0, -s * .12]); add(g, [.5, .16, .54], [s * .08, -.05, 0], { all: ST(7, 2, 37) }, [0, 0, -s * .1]); if (big) for (const z of [-.16, .02, .2]) add(g, [.08, .22, .08], [s * .08, .3, z], '#8b9099', [0, 0, -s * .3]); };
      if (dress === 'chief') { strap(1); strap(-1); pad(-1, true); pad(1, false); add(f.chest, [.28, .28, .06], [0, .22, -GIANT.depth / 2 - .06], { all: ST(4, 4, 38) }, [0, 0, .785]); }
      if (dress === 'hauler') { strap(1, .17); strap(-1, .1); pad(-1, false); add(f.head, [.56, .13, .55], [0, .5, .01], { all: L(8, 2, 39) }); }
      if (dress === 'brute') { strap(-1, .17); pad(-1, false); for (const [s, k] of [[-1, 'L'], [1, 'R']]) { add(f['fore' + k], [.08, .24, .1], [s * .2, -.5, .05], { all: ST(1, 3, 41) }); add(f['fore' + k], [.1, .1, .08], [s * .2, -.65, .05], { all: ST(1, 1, 42) }); } add(f.head, [.12, .16, .4], [0, .56, .06], '#2a2420'); }
    },
  });
  replacePaintedFace(fig, look, paintedFace); fig.userData.skin = skin; fig.userData.giant = true;
  IF.shoulderCaps?.(fig); return fig;
}

const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3(), _n = new T.Vector3(), _d = new T.Vector3(), _x = new T.Vector3(), _m = new T.Matrix4(), _q = new T.Quaternion(), _p = new T.Quaternion();
/** Where a palm goes on a boulder: side s (+1 the right hand), its middle, its radius, the way he faces. under: how far below the sides (radians), ahead: how far round the front. */
export function palmOn(s, p, r, yaw, { under = .5, ahead = .15, off = 0 } = {}) {
  const right = _a.set(Math.cos(yaw), 0, -Math.sin(yaw)), fwd = _b.set(-Math.sin(yaw), 0, -Math.cos(yaw));
  const u = _c.set(0, 0, 0).addScaledVector(right, s * Math.cos(under) * Math.cos(ahead)).addScaledVector(fwd, Math.sin(ahead)).add(_n.set(0, -Math.sin(under), 0)).normalize();
  const at = new T.Vector3(...p).addScaledVector(u, r + off), normal = u.clone().negate();
  const down = new T.Vector3(0, -1, 0).multiplyScalar(.55).addScaledVector(fwd, .85); down.addScaledVector(normal, -down.dot(normal)).normalize(); // the fingers point forward and under
  return { at, normal, fingers: down };
}
/**
 * Pose him: act is the director's act(fig, w, t, q). w from heavyWalk (its legs, its sinking). q on top: lean, spine, twist,
 * head, arms. hold: { p, r, grip (0-1), under, ahead } puts both palms on a boulder; curlL / curlR else.
 */
export function poseGiant(fig, act, t, w, q = {}, { hold = null, curlL = .35, curlR = .35 } = {}) {
  const s = fig.baseScale, yaw = w.yaw + (q.turnBody ?? 0), side = .06 * w.sway * s, keys = { y: fig.userData.groundY ?? 3, lean: .16, spine: .14, legL: w.legL, legR: w.legR, kneeL: w.kneeL, kneeR: w.kneeR, crouch: w.drop + (q.drop ?? 0), tilt: w.tilt, keepIn: true, ...q }; // (keepIn: his hands hang on the grips where a man's weapon would, and the rig would turn them clear of his own body)
  delete keys.drop; delete keys.turnBody;
  const pt = new T.Vector3(); let palms = null;
  if (hold) {
    palms = {}; for (const [k, sg] of [['L', -1], ['R', 1]]) {
      const P = palmOn(sg, hold.p, hold.r, yaw + (q.twist ?? 0), { under: hold.under, ahead: hold.ahead, off: .1 * s + (1 - (hold.grip ?? 1)) * .75 });
      // the hand's own axes: its fingers hang down -y, its palm looks inward (-s x)
      const Y = P.fingers.clone().negate(), X = P.normal.clone().multiplyScalar(-sg), Z = new T.Vector3().crossVectors(X, Y).normalize(); X.crossVectors(Y, Z);
      palms[k] = { q: new T.Quaternion().setFromRotationMatrix(_m.makeBasis(X, Y, Z)), wrist: P.at.clone().addScaledVector(Y, .15 * s) };
      keys['ik' + k] = palms[k].wrist; keys['pole' + k] ??= [sg * .75, -.75, .35];
    }
  }
  act(fig, { x: w.x + Math.cos(yaw) * side, z: w.z - Math.sin(yaw) * side, yaw, phase: 0, stride: 0 }, t, keys);
  fig.footL.rotation.x = w.footL + (q.lieFeet ?? 0); fig.footR.rotation.x = w.footR + (q.lieFeet ?? 0);
  fig.updateMatrixWorld(true);
  for (const k of ['L', 'R']) {
    const hand = fig['hand' + k]; if (palms) { fig['fore' + k].getWorldQuaternion(_p); _q.copy(_p).invert().multiply(palms[k].q); const g = hold.grip ?? 1; hand.quaternion.copy(_q); fig['paw' + k].curl(.12 + .5 * g); } else { if (!q['wrist' + k]) hand.quaternion.identity(); fig['paw' + k].curl(k === 'L' ? curlL : curlR); }
  }
  fig.updateMatrixWorld(true);
  // how far each palm is from where it should be: the check that he holds it (metres)
  if (palms) fig.userData.holdGap = Math.max(...['L', 'R'].map(k => fig['hand' + k].getWorldPosition(pt).distanceTo(palms[k].wrist)));
  return fig;
}
/** From the last held pose to a free one without a jump: pose him holding, then free, and turn every arm joint k of the way between the two. */
export function blendArms(fig, k, held, free) {
  const joints = ['armL', 'armR', 'foreL', 'foreR', 'handL', 'handR'].map(n => fig[n]).filter(Boolean); held(); const from = joints.map(j => [j.quaternion.clone(), j.position.clone()]);
  free(); joints.forEach((j, i) => { const q = j.quaternion.clone(), p = j.position.clone(); j.position.lerpVectors(from[i][1], p, k); j.quaternion.copy(from[i][0]).slerp(q, k); }); fig.updateMatrixWorld(true); return fig;
}
/** Where a boulder rides when he carries it against his belly, for a pose without a boulder (a body mark in the chest's own frame). */
export function bellyPoint(w, scale, { ahead = 1.72, up = 2.35 } = {}) { return [w.x - Math.sin(w.yaw) * ahead, (w.gy ?? 3) + up - w.drop * .8, w.z - Math.cos(w.yaw) * ahead]; }
