// The Battle of Wallsford's props (clips 27-32): Chu's banner (the Redwater's, redwater/props.js), the drums of both hosts (cineDrum's), the arrows of the
// volleys as two instanced meshes (the hammer-and-anvil build's createArrows: shafts, and the streaks of those in the air), and the war arrow that stands in
// a board a full figure holds (cineArchery's makeWarArrow, fixed to the board).
import * as T from 'three';
import * as DR from '../../../../cineDrum.js';
import { makeWarArrow } from '../../../../cineArchery.js';
import { bannerGroup, CHU_BANNER } from '../redwater/props.js';
import { at } from './field.js';

export const chuBanner = (tall = 1) => bannerGroup(CHU_BANNER.cloth, CHU_BANNER.trim, tall);
/** Chu's drums (moss green, as clip 26's) at marks [[x, z], ...] on ground y, their heads toward yaw. */
export function chuDrums(scene, marks, y, yaw = Math.PI / 2) {
  return marks.map(([x, z], i) => { const d = DR.makeDrum({ name: `chuDrum${i}`, radius: .42, height: .5, head: .84, shell: '#3e5a36', hoop: '#22301e', stud: '#b89a4a', seed: 3 + i }); const [wx, , wz] = at(x, 0, z); d.position.set(wx, y, wz); d.rotation.y = yaw; scene.add(d); return d; });
}

/** Arrows: shafts (shaft, head and fletching in one geometry with vertex colours) and streaks, instanced. show(list) with list [{ tip: [x, y, z] (world), d (the way it points), streak (m), len }]. */
export function createArrows(scene, { max = 240 } = {}) {
  const parts = [[.014, .014, .78, 0, 0, 0, 0x8b6a40], [.03, .03, .09, 0, 0, -.43, 0x6a7078], [.05, .004, .14, 0, 0, .33, 0xe8e0d0], [.004, .05, .14, 0, 0, .33, 0xe8e0d0]];
  const pos = [], col = [];
  for (const [w, h, d, x, y, z, c] of parts) { const g = new T.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z); const cc = new T.Color(c); pos.push(...g.attributes.position.array); for (let i = 0; i < g.attributes.position.count; i++) col.push(cc.r, cc.g, cc.b); }
  const merged = new T.BufferGeometry(); merged.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); merged.setAttribute('color', new T.Float32BufferAttribute(col, 3)); merged.computeVertexNormals();
  const shafts = new T.InstancedMesh(merged, new T.MeshStandardMaterial({ vertexColors: true, roughness: .75 }), max); shafts.frustumCulled = false; shafts.castShadow = true; shafts.name = 'arrows'; scene.add(shafts);
  const sg = new T.BoxGeometry(.012, .012, 1); sg.translate(0, 0, .5);
  const streaks = new T.InstancedMesh(sg, new T.MeshBasicMaterial({ color: 0xf4f0e6, transparent: true, opacity: .4, depthWrite: false }), max); streaks.frustumCulled = false; streaks.name = 'arrow streaks'; scene.add(streaks);
  const m4 = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(), Z = new T.Vector3(0, 0, -1), Zb = new T.Vector3(0, 0, 1), d = new T.Vector3();
  function show(list, { w = 1 } = {}) {
    let n = 0, k = 0;
    for (const a of list) {
      if (n >= max) break;
      d.set(...a.d).normalize(); q.setFromUnitVectors(Z, d); p.set(...a.tip).addScaledVector(d, -.475); m4.compose(p, q, s.set(w, w, a.len ?? 1)); shafts.setMatrixAt(n++, m4);
      if (a.streak > .05 && k < max) { p.set(...a.tip).addScaledVector(d, -.5); q.setFromUnitVectors(Zb, d.clone().negate()); m4.compose(p, q, s.set(1.4 * w, 1.4 * w, a.streak)); streaks.setMatrixAt(k++, m4); }
    }
    shafts.count = n; streaks.count = k; shafts.visible = n > 0; streaks.visible = k > 0; shafts.instanceMatrix.needsUpdate = true; streaks.instanceMatrix.needsUpdate = true;
  }
  return { show, hide: () => { shafts.visible = streaks.visible = false; }, shafts, streaks };
}

/** The arrow that stands in a full figure's board: a war arrow (cineArchery: nose along its -z) put with its point `sink` m into the board at `tip` (world), pointing
 *  along `dir` (world: the way it flew), then fixed to the board (board.attach keeps where it is), so it goes where the board goes. */
export function stickArrow(scene, board, tip, dir, { len = .98, sink = .14 } = {}) {
  const a = makeWarArrow({ length: len }); a.visible = true; a.name = 'arrow in the board'; scene.add(a);
  const d = new T.Vector3(...dir).normalize();
  a.quaternion.setFromUnitVectors(new T.Vector3(0, 0, -1), d);
  a.position.set(...tip).addScaledVector(d, -(len / 2 - sink));
  a.updateMatrixWorld(true); board.updateMatrixWorld(true); board.attach(a); return a;
}
