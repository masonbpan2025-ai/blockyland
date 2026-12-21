// Chu's masked shamans loosing glowing arrows from real bows (clip 13's "Shamans-loose!", clip 14's volley): the archery kit's createArcher on each shaman (a bow in the left hand, the draw
// solved on the body as it stands), the magic-vfx test's glowing arrow (cineMagicFx.arrows: the eyes up three frames before the release, the star, the train of sparks, the arrival), every
// arrow on a real arc under gravity (cineArchery.flightArc, solved by solveShots) that stays in what it strikes (the ground here; a board or a body when `stick` is given).
// Written for two clips, so it knows no clip: the film gives the figures, the place of each, the times, the targets and a `pose` that poses a figure by the director.
//
//   const V = createShamanVolley({ shamans: [{ fig, x, z, y, toward: [x, z] }], shots: [{ who, release, target: [x, y, z] | s => Vector3, time, stick }], root, fx, pose })
//   V.at(t)                every shaman at scene time t: in his stance, drawing, loosing, following through; and every arrow of the volley
//   V.carry(t)             the shamans with their bows low (before the order), no arrows
//   V.flightsOf(who)       the solved flights of one shaman (a lens that follows an arrow reads them)
//   V.seqs, V.list         the archer's sequences and the solved shots
// `pose(fig, w, t, q)` is the film's way of posing a figure ({ x, z, yaw, phase, stride, y } in w, the pose keys in q). `fx` is a createMagicFx(root) that this call registers its arrows with.
import * as T from 'three';
import * as A from '../../../../cineActing.js';
import * as AR from '../../../../cineArchery.js';

const STANCE = { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] };
const sideOn = (hand, from, to) => (hand === 'L' ? Math.atan2(to[1] - from.z, -(to[0] - from.x)) : Math.atan2(-(to[1] - from.z), to[0] - from.x));
const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

export function createShamanVolley({ shamans, shots, root, fx = null, pose, fade = 1.0, cheek = .055, beats = { take: false, set: 4, hold: 3 }, arrow = { glow: 3.6, shaft: '#a47cff', head: '#e4d4ff', fletch: '#f04cff' }, eyeK = 2.4, id = 'the shamans\' arrows' }) {
  const now = { t: 0 }, kits = shamans.map((s, i) => {
    const k = { ...s, i, mark: { x: s.x, z: s.z } };
    k.archer = AR.createArcher(s.fig, { hand: 'L', root, cheek, arrow, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, back, y, ...rest } = q; pose(s.fig, { x, z, yaw, phase, stride, run, back, y: y ?? s.y }, now.t, { ...rest, y: y ?? s.y }); } });
    const toward = s.toward ?? [s.x - 40, s.z];
    k.body = t => { const R0 = A.resolve(s.fig, { x: s.x, z: s.z, yaw: sideOn('L', k.mark, toward), y: s.y }, STANCE);
      return { ...R0.q, x: R0.x, z: R0.z, yaw: R0.yaw, y: s.y, lean: .012 * Math.sin(t * 1.7 + i), tilt: .012 * Math.sin(t * 1.3 + i * 2.1), spine: -.012 * Math.sin(t * 2.3 + i * 3.3) }; };
    return k;
  });
  const seqs = kits.map((k, i) => {
    const mine = shots.filter(sh => sh.who === i);
    return k.archer.shots(mine.map(sh => ({ release: AR.releaseAt(sh.release), time: sh.time ?? 2.8, target: sh.target, beats: { ...beats, ...(sh.beats ?? {}) }, bodyAt: k.body, sink: sh.sink ?? .04, stick: sh.stick, name: `${k.fig.name}'s glowing arrow`, ...(sh.arc ? { arc: sh.arc } : {}), ...(sh.gravity ? { gravity: sh.gravity } : {}), ...(sh.onSolved ? { onSolved: sh.onSolved } : {}) })));
  });
  const prev = now.t; now.t = 0;
  const list = AR.solveShots(seqs);
  now.t = prev;
  // each arrow its own material (makeWarArrow shares one among its kind), so that its glow can die after it lands: the magic-vfx test's glow dies after the hit and leaves sparks (round 03, the lead's second look)
  const GLOW = arrow.glow ?? 0, dying = GLOW > 0 ? seqs.flatMap(q => q.list).map(sh => { const ms = []; sh.mesh.traverse(o => { if (o.isMesh && o.material?.emissiveIntensity > 0) { o.material = o.material.clone(); ms.push(o.material); } }); sh.glowMats = ms; return sh; }) : [];
  const fadeArrows = t => { for (const sh of dying) { const k = Math.min(1, Math.max(0, (t - (sh.flight?.hit ?? 1e9) - .15) / fade)); for (const m of sh.glowMats) m.emissiveIntensity = GLOW * (1 - .93 * k * k * (3 - 2 * k)); } };
  if (fx) fx.arrows({ id, star: .5, shots: seqs.flatMap((q, i) => q.list.map(sh => ({ ...sh, flight: sh.flight, eyes: kits[i].fig.userData?.eyes ?? [], eyeK, bow: () => kits[i].fig.props.bow.getWorldPosition(v()), seat: null }))) });
  const hasShots = kits.map((_, i) => shots.some(sh => sh.who === i));
  return {
    kits, seqs, list,
    at(t) { now.t = t; kits.forEach((k, i) => { if (hasShots[i]) seqs[i].at(t, k.body(t)); else k.archer.carry(k.body(t)); }); seqs.forEach((q, i) => { if (hasShots[i]) q.arrowsAt(t); }); fadeArrows(t); },
    carry(t) { now.t = t; kits.forEach(k => k.archer.carry(k.body(t))); },
    flightsOf: who => seqs[who].list.map(sh => sh.flight),
  };
}
