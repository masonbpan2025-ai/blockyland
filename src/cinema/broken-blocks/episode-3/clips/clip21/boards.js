import * as T from 'three';
import * as A from '../../../../cineActing.js';
import * as S from '../../../../cineSwordFight.js';

// The swords on the boards (episode 2's clip 26 `sh`, B-21: BODY_ACTING S3's answers, CROWD S3's few as full figures with the cast's sword and board): the figure's sword is seated the kit's way (the blade along the hand's up), the board held at the
// chest, and the blow solved where the kit solves it (the blade's middle on the board's face). Copied from episode 2's clip26.js (frSeat, boxOf, boardFace, bladeMid, boardIn, frStrike), which is not a module; nothing of episode 2 is edited.
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const boxOf = o => { o.updateMatrixWorld(true); const inv = o.matrixWorld.clone().invert(), b = new T.Box3(); o.traverse(m => { if (!m.isMesh || !m.geometry) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld))); }); return b; };
export function seatSword(f) {
  const sw = f.props.sword; if (!sw || sw.parent !== f.handR) throw new Error('clip 21: ' + f.name + ' holds no sword in his right fist');
  sw.quaternion.identity(); sw.userData.restQ = new T.Quaternion();
  const tip = new T.Object3D(); tip.name = 'tip'; tip.position.y = boxOf(sw).max.y; sw.add(tip); f.props.weapon = sw; f.props.tip = tip;
}
function boardFace(f) { const sh = f.props.shield, bb = boxOf(sh), c = bb.getCenter(V3()), q = sh.getWorldQuaternion(new T.Quaternion()), ex = V3(1, 0, 0).applyQuaternion(q), rt = V3(1, 0, 0).applyQuaternion(f.getWorldQuaternion(new T.Quaternion()));
  return { face: sh.localToWorld(V3(c.x, bb.min.y, c.z)), n: V3(0, -1, 0).applyQuaternion(q), rb: ex.multiplyScalar(Math.sign(ex.dot(rt)) || 1), up: V3(0, 0, -1).applyQuaternion(q), size: bb.getSize(V3()) }; }
const bladeMid = f => f.props.weapon.localToWorld(V3(0, f.props.tip.position.y * .6, 0));
const boardIn = (f, base, extend) => S.aimBoard(f, { ...base, ...A.reach(f, base, { side: 'L', toward: [-.12, -.45, .7], extend, blade: null }) }, { normal: [0, .1, 1] });
function strike(f, braced) {
  const O = { x: 0, z: 0, yaw: 0, y: 0 }, show = q => { const r = A.resolve(f, O, { ...q, ...O, twoHand: 0 }); f.poseFn(f, { ...r, ...r.q, keepIn: true }); f.updateMatrixWorld(true); }, mk = v => [v.x, v.y, -v.z];
  let best = null;
  for (const [extL, lean] of [[.54, 0], [.48, 0], [.48, .06], [.42, .06], [.42, .12], [.38, .12]]) {
    const body = boardIn(f, { ...braced, lean: (braced.lean ?? 0) + lean }, extL); show(body);
    const B = boardFace(f), m = B.face.clone().addScaledVector(B.n, .012).addScaledVector(B.rb, B.size.x * .12).addScaledVector(B.up, B.size.z * .08);
    const d = B.rb.clone().negate().addScaledVector(B.up, -.3).normalize(), flat = d.clone().cross(B.n).normalize(), sho = f.armR.getWorldPosition(V3()), Lr = A.armLength(f);
    const P = m.clone().addScaledVector(d, -bladeMid(f).distanceTo(f.props.weapon.getWorldPosition(V3())));
    let pose = body, miss = 9;
    for (let i = 0; i < 4 && miss > .005; i++) { const v = P.clone().sub(sho); pose = S.armed(f, body, { toward: mk(v), extend: Math.min(1, v.length() / Lr), blade: mk(d), flat: mk(flat) }); show(pose); const e = m.clone().sub(bladeMid(f)); miss = e.length(); P.add(e); }
    if (!best || miss < best.miss) best = { pose, miss, lean, extL };
    if (miss < .015) break;
  }
  return best;
}
/** One man of the front rank: { braced, high, onBoard } (the kit's takes: the board at the chest, the sword up, the blade on the board's face). Seat the sword first. */
export function boardMan(f) {
  const kit = S.swordKit(f, { hand: 'R', shield: true }), braced0 = kit.takes.braced;
  const braced = boardIn(f, braced0, .54);
  const high = S.armed(f, braced, { toward: [.55, .62, -.15], extend: .58, blade: [.1, .8, -.6], flat: [1, 0, 0] });
  return { braced, high, onBoard: strike(f, braced).pose };
}
