// The game's torch (castIndex.js `hold`, length .62) is an extruded picture held at a grip point, so where its tip is
// depends on the picture: a flame set at a typed height above the grip (clip 9: .62, clip 10: .72) hung in the air (the
// coordinator, 2026-12-24: clip 10 at 30.586 s, the flame a flame's height above the stick). The tip is taken from the
// torch itself: the vertex farthest from the grip, once, in the prop's own space (kept as an array: Object3D.clone copies
// userData through JSON). `torchTipAt(prop, out)` is that point in the world, wherever the torch is held, thrown or lying.
import * as T from 'three';
export function torchTip(prop) {
  const U = prop.userData; if (Array.isArray(U.torchTipArr)) return new T.Vector3(...U.torchTipArr);
  prop.updateWorldMatrix(true, true); const inv = new T.Matrix4().copy(prop.matrixWorld).invert(), m = new T.Matrix4(), v = new T.Vector3(), P = [];
  prop.traverse(o => { const pos = o.isMesh && o.geometry?.attributes?.position; if (!pos) return; m.multiplyMatrices(inv, o.matrixWorld); for (let i = 0; i < pos.count; i++) P.push(v.fromBufferAttribute(pos, i).applyMatrix4(m).clone()); });
  if (!P.length) return new T.Vector3(0, .62, 0);
  let far = 0; for (const p of P) far = Math.max(far, p.length());
  const top = P.filter(p => p.length() > far - .03), tip = top.reduce((a, p) => a.add(p), new T.Vector3()).multiplyScalar(1 / top.length);
  U.torchTipArr = tip.toArray(); return tip;
}
/** the tip of `prop` in the world (the prop's matrices must be current), written to `out` */
export const torchTipAt = (prop, out = new T.Vector3()) => prop.localToWorld(out.copy(torchTip(prop)));
/** a flame (brokenSetsGemini4 fire, size 1: .5-1.1 m tall) a little smaller than the torch it sits on */
export const FLAME_SCALE = .6;
