import * as T from 'three';
import * as SW from '../../../../cineSwordFight.js';
import * as A from '../../../../cineActing.js';
import { E as E3, S as S3 } from '../clip03/timeline.js';
import { S as S5 } from '../clip05/timeline.js';
import { MARKS as M7 } from '../clip07/timeline.js';

// The Yan battle as the other clips flash back to it or hook it (2026-12-18, the re-pointing brief `EP/build-critic/yan-repoint/BRIEF.md`). These are the moments
// the new clips 3, 5 and 7 show, staged again in the pages that flash to them: clip 0 (its `ridge` and `axe` hooks), clip 8 (`flashA`-`flashC`) and clips 22 and 23
// (`flashQ`). Each page builds Yan's land with clip 2's `makeSets` (the field before the south gate cleared and snowed); these are the places and the lenses on
// that field, in Yan's coordinates (a page maps them with its own `W`/`YW`), and the marks of the source clips by name.
//   (all of them on Yan's stored land, north of z -17 and south of the wall's face at z -57.5: the snow before the gate)
//   QI_DAWN    the new clip 3's `heroLow` and its PING (E.PING): Qi's host halted on the open snow at dawn, Haldor mounted before his centre facing the gate
//              (north), the two banners at his sides, Qi's foot with their boards before him; the lens low in front of him, looking up past the foot.
//   CHARGE     the new clip 5's `hammerCharge`: Qi's riders at a gallop over the flat snow, straight at a lens on the ground.
//   CLANG      the new clip 7's `clang` (MARKS.buckle) as its round 02 fixed it: the Chief's level cut laid across Haldor's gold buckle (INVENTIONS I-1: the board's box on
//              the buckle), the rebound, the big sparks; the lens CAMERA S18's (clangLens), the buckle and the axe on it in open air.
export const MARK = { PING: E3.PING, HERO: S3.heroLow, CHARGE: S5.hammerCharge, BUCKLE: M7.buckle };
export const NORTH = 0;
export const QI_DAWN = {
  seats: { haldor: [88.0, -36.0], bors: [92.6, -34.8], bearA: [85.4, -34.0], bearB: [90.6, -33.6], cav: [87.4, -31.2] },
  foot: [[86.2, -38.8], [89.8, -39.0], [84.0, -37.8]],
  yaw: NORTH,
  /** the lens: low in front of him (he faces north, -z), looking up at him; k (s) pushes it in a little */
  lens(st, g, gAt, k = 0) { const cx = st.x - .6 + .15 * k, cz = st.z - 8.4 + .45 * k; return { pos: new T.Vector3(cx, Math.max(gAt(cx, cz) + .45, g + .5), cz), look: new T.Vector3(st.x + .1, g + 2.8, st.z), fov: 40 - k }; },
};
export const CHARGE = {
  // (Yan's stored land ends at z -17: south of it the game's own snowy slopes. The riders start inside it and the lens looks south over them at the slopes and the sky)
  lanes: [94.0, 91.4, 96.6, 89.0, 99.0], lead: [0, 1.6, 1.2, 3.0, 2.6], z0: -27.0, speed: 8.5, warm: .8,
  /** a rider's ride keys in Yan's coordinates: at `warm` s (the flash's first frame) the lead is at z0, galloping north at `speed` */
  keys(i, x0 = 0, z0off = 0) { const x = this.lanes[i] + x0, zA = this.z0 + this.lead[i] + this.speed * this.warm + z0off; return [[0, x, zA], [12, x, zA - this.speed * 12]]; },
  lens: { pos: [94.0, .6, -38.5], look: [94.0, 2.4, -18.0], fov: 50 },
};
export const CLANG = { mark: [82.0, -47.0], d: 3.2, fov: 36, tall: [.5, .46, .54, .42, .58, .38, .62] };
/** INVENTIONS I-1: the cut is stood on the buckle as on a board (an empty box on the gold plate, 24 x 18 cm, its face 2 cm out); fn runs with it as his board */
export function onBuckle(haldor) {
  let mesh = null; haldor.traverse(o => { if (!mesh && o.name === 'gold buckle') mesh = o; });
  const box = new T.Object3D(); box.name = 'buckle as a board'; box.rotation.x = Math.PI / 2; mesh?.add(box);
  return { mesh, box, board: { half: [.12, .09], face: -.02 }, with(fn) { const was = haldor.props.shield; haldor.props.shield = box; try { return fn(); } finally { haldor.props.shield = was; } } };
}
/** the Chief's level cut laid across the buckle (SWORD S6 on a board), as clip 7's fixed clang (round 02) has it: the Chief's kit single-edged (B-01), the first height at which
 *  it lands, Haldor taking it with his sword up (KH.high); `rebound`: the arm thrown back off the gold and the hips back; `recoil`: how far back (m) he is u s after the contact */
export function standOnBuckle(chief, haldor, { mark, line = [1, 0], ground, at = 0 }) {
  const KC = SW.swordKit(chief, { hand: 'R', edge: true }), KH = SW.swordKit(haldor, { hand: 'R' }), B = onBuckle(haldor);
  let best = null;
  for (const tall of CLANG.tall) { const c = KC.cut('level', { close: true, tall }), r = B.with(() => SW.standCut(chief, c, haldor, { on: 'board', board: B.board, taking: KH.high, stay: 'target', mark, line, ground, at }));
    if (!best || (r.lands && !best.r.lands) || (!best.r.lands && (r.depth ?? -9) > (best.r.depth ?? -9))) best = { cut: c, r }; if (best.r.lands) break; }
  const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  return { KC, KH, cut: best.cut, st: best.r, buckle: B, rebound: A.addPose(best.cut.hit, { hips: [0, -.06, -.04], lean: -.1, spine: -.04 }), recoil: u => 1.0 * sm(.07, .4, u) + .45 * sm(.4, .95, u) };
}
/** CAMERA S18's lens on the buckle, found as clip 7's `clang` finds it (round 02): behind the Chief, from .72 rad off his line to Haldor outward on both sides, 3.2 m out and 0.22 m
 *  over the buckle; the first bearing from which neither man's head, chest, hips or sword arm comes within 0.3 m of the sight line to the buckle, nor the Chief's head within
 *  0.25 m of the line to Haldor's eyes, at every one of `times` (pose(t) poses them). line: from the Chief to Haldor, world [x, z] */
export function clangLens({ chief, haldor, line, pose, times, buckle }) {
  const W = o => o.getWorldPosition(new T.Vector3()), head = f => f.head.localToWorld(new T.Vector3(0, .12, 0)), eyes = f => f.head.localToWorld(new T.Vector3(0, .27, -.27));
  const seg = (h, a, b) => { const ab = b.clone().sub(a), k = Math.min(1, Math.max(0, h.clone().sub(a).dot(ab) / ab.lengthSq())); return a.clone().addScaledVector(ab, k).distanceTo(h); };
  let best = null; const base = Math.atan2(-line[1], -line[0]);
  search: for (const da of [.72, .9, 1.05, 1.2, 1.4, 1.6, 1.8, 2.0]) for (const sg of [1, -1]) { const a = base + sg * da, dir = new T.Vector3(Math.cos(a), 0, Math.sin(a)); let worst = 9;
    for (const t of times) { pose(t); chief.updateMatrixWorld(true); haldor.updateMatrixWorld(true); const bk = W(buckle), pos = bk.clone().addScaledVector(dir, CLANG.d); pos.y = bk.y + .22;
      const hc = W(chief.handR), ch = W(chief.chest); for (const q of [head(chief), ch, W(chief.hips), hc, ch.clone().lerp(hc, .5), W(haldor.handR)]) worst = Math.min(worst, seg(q, pos, bk));
      worst = Math.min(worst, seg(head(chief), pos, eyes(haldor)) + .05); if (Math.hypot(ch.x - pos.x, ch.z - pos.z) < 1.3) worst = 0; }
    if (!best || worst > best.worst) best = { da: sg * da, dir, worst }; if (worst >= .3) { best = { da: sg * da, dir, worst }; break search; } }
  pose(times[Math.min(2, times.length - 1)]); haldor.updateMatrixWorld(true); const bk = W(buckle), pos = bk.clone().addScaledVector(best.dir, CLANG.d); pos.y = bk.y + .22;
  return { pos, look: bk.clone().add(new T.Vector3(0, .3, 0)).lerp(eyes(haldor), .12), fov: CLANG.fov, da: best.da, worst: +best.worst.toFixed(2) };
}
/** sparks off the buckle, as clip 7's (round 02): big enough to read (4-6.5 cm), thrown out toward the lens's side and up, shown for u in [0, .6) s after the contact */
export function makeSparks(scene, n = 40) {
  const SPK = [...Array(n)].map((_, i) => { const a = i * 2.399, e = .3 + .9 * ((i * 37 % 11) / 11); return { d: new T.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e) + .2, Math.sin(a) * Math.cos(e)), sp: 2.6 + 3.8 * ((i * 13 % 7) / 7), s: .04 + .025 * ((i * 5 % 3) / 2) }; });
  const g = new T.Group(); g.name = 'buckle sparks'; scene.add(g); g.visible = false;
  const ms = SPK.map((sk, i) => { const m = new T.Mesh(new T.BoxGeometry(sk.s, sk.s, sk.s), new T.MeshBasicMaterial({ color: [0xfff2a8, 0xffca66, 0xffffff][i % 3] })); g.add(m); return m; });
  return { group: g, at(u, o, toward = null) { g.visible = u >= 0 && u < .6; if (!g.visible) return; const tw = toward ? toward.clone().setY(0).normalize().multiplyScalar(.75) : new T.Vector3();
    SPK.forEach((sk, i) => { const m = ms[i], d = sk.d.clone().add(tw).normalize(); m.position.set(o.x + d.x * sk.sp * u, o.y + d.y * sk.sp * u - 2.45 * u * u, o.z + d.z * sk.sp * u); m.scale.setScalar(Math.max(.01, 1 - u / .6)); }); } };
}
/** three of Qi's foot from their card, with the azure-and-gold boards (episode 2's realmShield in Qi's colours, as yanBattle/kit.js gives them), for QI_DAWN */
export async function makeQiFoot(mk, realmShield) {
  const figs = await Promise.all([0, 1, 2].map(i => mk('qiSwordsman0', 'qf' + i)));
  for (const f of figs) realmShield(f, { plankColor: '#2a62c4', plankDark: '#1c4590', trimColor: '#e4b838', rimEdgeColor: '#8a6a1a', handleColor: '#3a2212' });
  return figs;
}
/** their stance: the board braced, as clip 3's foot hold it before Haldor; a small idle (a glance), no arm move */
export function footIdles(figs, REST) { return figs.map((f, i) => A.idle(70 + i, { base: A.blendPose(REST, A.posesFor(f).shieldBrace ?? REST, .6, f), kinds: ['glance'], energy: .4 })); }
