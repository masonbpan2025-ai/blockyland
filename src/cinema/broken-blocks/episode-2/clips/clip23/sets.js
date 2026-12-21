import * as T from 'three';
import { makeSets as makeRoom, TABLE, F, TOP, HUDDLE, SPOT, MYAW, STD, EM, EYAW } from '../clip22/sets.js';

// Clip 23's place: clip 22's war room as it ends (clip 10's room by way of clips 21 and 22), plus Qi's azure banner (clips/INVENTIONS.md I23-1): the same pattern as the crimson standard (a brass foot, the oak pole, a
// cross-bar, a cloth with two gold bands, a brass cap), the cloth in Qi's azure.
export { TABLE, F, TOP, HUDDLE, SPOT, MYAW, STD, EM, EYAW };
export const QB = [-1.05, 10.55];                          // where it is planted: .45 east of the crimson standard (hall x, z)
// (B-33, rule 0b, 2026-12-15, INVENTIONS I23-1: it is no longer fetched at Haldor's belt. It lies on the table's north rim from clip 22's first frame, on its side, its foot to the north (QL, hall x, z),
//  its pole along the rim's depth; QLQ its turn lying (the cloth flat, the cross-bar across). QGRIP: where a fist takes it, 0.24 above its foot)
export const QL = [-0.85, 9.95], QFIST = .24;
export const QLQ = new T.Quaternion().setFromEuler(new T.Euler(0, -Math.PI / 2, -Math.PI / 2, 'YXZ'));

export async function makeSets(o) {     // (o: clip 22's options, passed on: B-28, clip 23 shares clip 22's drill and relief column, { seen: { east: false } })
  const sets = await makeRoom(o), { scene, at } = sets;
  const part = (g, sz, p, c) => { const m = new T.Mesh(new T.BoxGeometry(...sz), new T.MeshLambertMaterial({ color: c, side: T.DoubleSide })); m.position.set(...p); m.castShadow = true; g.add(m); return m; };
  const qiBanner = new T.Group(); qiBanner.name = 'qi banner'; scene.add(qiBanner);
  part(qiBanner, [.1, .03, .1], [0, .015, 0], 0xb8902c); part(qiBanner, [.022, .8, .022], [0, .4, 0], 0x6b4a2a); part(qiBanner, [.04, .05, .04], [0, .82, 0], 0xb8902c);
  part(qiBanner, [.02, .03, .34], [0, .74, 0], 0x6b4a2a); part(qiBanner, [.012, .3, .28], [0, .57, 0], 0x2a62c4); part(qiBanner, [.024, .06, .32], [0, .66, 0], 0xe0b838); part(qiBanner, [.024, .04, .32], [0, .45, 0], 0xe0b838);
  qiBanner.visible = false;
  return { ...sets, qiBanner, QBP: at(QB[0], TOP, QB[1]) };
}
