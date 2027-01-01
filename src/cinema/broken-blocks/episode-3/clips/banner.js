import * as T from 'three';

// The banner a bearer carries (clips 3-8, 22, 23, one shared function: the user's B-27, 2026-12-21, "the flags are stuck inside the poles").
// The crossbar, the cloth and its trim hang beside the pole, touching it, not on its axis: the pole used to run through the cloth.
// Same hand, size and colours as before; `turn` is the eighth some clips turn the whole banner about its pole.
export const BANNER_SIDE = .06;       // the bar's and the cloth's centre, off the pole's axis (the pole is .06 across: its face is at .03; the bar is .06 thick, the cloth .03)
export function carriedBanner(hand, cloth, trim, { turn = 0, side = BANNER_SIDE } = {}) {
  const g = new T.Group(); g.name = 'banner'; g.userData.hold = 'upright'; g.position.y = -.25; g.rotation.y = turn; hand.add(g);
  const part = (sz, p, c) => { const m = new T.Mesh(new T.BoxGeometry(...sz), new T.MeshLambertMaterial({ color: c, side: T.DoubleSide })); m.position.set(...p); m.castShadow = true; g.add(m); return m; };
  part([.06, 4.3, .06], [0, 1.35, 0], 0x6b4a2a); part([.07, .1, .07], [0, 3.58, 0], 0xd8b040);
  part([.06, .06, .96], [side, 3.38, 0], 0x6b4a2a); part([.03, 1.5, .9], [side, 2.6, 0], cloth); part([.046, .34, .916], [side, 2.7, 0], trim);      // (the trim 8 mm out of the cloth all round: at 2.5 mm, its ends flush, it flickered; B-43)
  return g;
}
