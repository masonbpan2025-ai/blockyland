import * as T from 'three';
import * as R from '../../../../cineRide.js';
import { route } from '../../../../cineGait.js';

// (B-28, 2026-12-14, OPPS-clip04 row 1) "we flee south to the neighbor state Jura tonight!" and they go: the quick mount and the gallop start, after Galen's line (`mount`, replacing the empty
// plaza). HORSE_RIDING's getting on in a hurry (`hurry`, T/horseRidingStory.js:53; T/horseRidingMoves.js:136-150: the horse stands until he is seated, then the test's gathered start into the
// gallop, `away`), with clip 8's calls for these horses (clip08.js:79-82, 161-173: the game's horse at 1.68, `R.quickOn` from 0.8 s before the hands, back .4, and a mounting block of 0.5 m
// under each man, INVENTIONS I8-4: at 1.68 his legs cannot spring to the saddle from the ground). The lens is the test's `hurry` (T/horseRidingMoves.js:561): from the near side, wide enough for
// the run in and the leg over, panning as they go, here a little farther out to hold both men. Where: Goldport's parade square inside the front gate (the clear ground the couriers of clip 6
// ride across), the two horses waiting in one lane facing the gate, Bors's ahead; Bors runs in and is up first, Haldor .35 s behind him. Only their own bodies are posed here: no arm move
// but the vault's own (the hands on the saddle, the spring, the leg over), the reins after it.
const lin = (s, a, b) => Math.min(1, Math.max(0, (s - a) / (b - a)));
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const PLACE = { z: 36.0, xB: -112.0, gap: 4.2 };   // (the lane, place coords: Bors's horse; Haldor's 4.2 m behind it, east)

/** ctx: { scene, act (clip 4's), at (place -> world), F (the paving's height), bors, haldor, S0 (the shot's start), atB, atH (their hands on the saddles) } */
export function makeMount({ scene, act, at, F, bors, haldor, S0, atB, atH }) {
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const W = (x, z) => { const [wx, , wz] = at(x, F, z); return [wx, wz]; };
  const groundAt = () => F, WEST = R.headingOf(-1, 0), FPS = 30, STEP = .5, QF = R.QUICK_FRAMES.on;
  const horse = (name, coat) => { const h = R.createRideHorse({ name, coat, size: 1.68 }); h.visible = false; scene.add(h); return h; };
  const hBo = horse('hBors4', 'brown'), hHa = horse('hHaldor4', 'white');   // (their horses of clips 6-8: Haldor's white, Bors's brown)
  const XB = PLACE.xB, XH = XB + PLACE.gap, Z0 = PLACE.z;
  // the test's seated time and gathered start (T/horseRidingMoves.js:137-140), the pace the horse's own
  const seatedAt = (h, rider, a) => a + (QF.plant + QF.crouch + QF.push + QF.over + QF.seat) / FPS + R.quickPlan(h, rider, { step: STEP }).climb;
  const pc = R.paceOf(1.68) / 1.25;
  const away = (t0, x0, z) => [[t0 + .6, ...W(x0 - 2.4 * pc, z)], [t0 + 1.1, ...W(x0 - 8 * pc, z)], [t0 + 1.8, ...W(x0 - 18 * pc, z)], [t0 + 4, ...W(x0 - 49 * pc, z)]];
  const path = (keys, h, o = {}) => R.ridePath(keys, { groundAt, horse: h, ...o });
  const QS_B = seatedAt(hBo, bors, atB), QS_H = seatedAt(hHa, haldor, atH);
  const pBo = path([[S0 - 2, ...W(XB, Z0), { stop: true }], [QS_B - .03, ...W(XB, Z0)], ...away(QS_B, XB, Z0)], hBo, { yaw0: WEST, phase: .2 });
  const pHa = path([[S0 - 2, ...W(XH, Z0), { stop: true }], [QS_H - .03, ...W(XH, Z0)], ...away(QS_H, XH, Z0)], hHa, { yaw0: WEST, phase: .6 });
  // clip 8's vaults (clip08.js:170-172)
  // (from .4 s before the hands, not clip 8's .8: here he comes in at the run, and quickOn's own approach on the block is only its last step)
  const onB = R.quickOn(hBo, bors, pBo, { at: atB, from: atB - .4, step: STEP, back: .4, groundAt });
  const onH = R.quickOn(hHa, haldor, pHa, { at: atH, from: atH - .4, step: STEP, back: .4, groundAt });
  // clip 8's mounting blocks (clip08.js:166-169), in the city's stone: 0.62 m wide, 0.22 m out from his line
  const stepMat = new T.MeshStandardMaterial({ color: 0xb9a57a, roughness: .92 });
  const stepBox = (a, b) => { const d = V(b.x - a.x, 0, b.z - a.z), L = d.length() || 1, out = V(-d.z, 0, d.x).divideScalar(L), m = new T.Mesh(new T.BoxGeometry(L + 1.6, STEP, .62), stepMat); m.position.set((a.x + b.x) / 2 + out.x * .22, F + STEP / 2, (a.z + b.z) / 2 + out.z * .22); m.rotation.y = Math.atan2(-d.z, d.x); m.castShadow = m.receiveShadow = true; m.visible = false; scene.add(m); return m; };
  const boxes = [stepBox(onB.spot(onB.from), onB.spot(onB.at)), stepBox(onH.spot(onH.from), onH.spot(onH.at))];
  // the runs in (as clip 8's Bors, clip08.js:175-176), from the east (the plaza), into the frame from its right: Bors past Haldor's horse on a line 1.6 m out from its block, Haldor behind
  // him; the last 1.2 m along the block's own line, slower (4 m/s), up onto it in its last 0.13 s. Bors at 5.8 m/s, Haldor at 4.2 (the run's band, 5.6-6.5, is Bors's; the prince is slower)
  const runOf = (on, pts, v) => { const s = on.spot(on.from), e = on.spot(on.at), d = V(e.x - s.x, 0, e.z - s.z).normalize(), mid = [s.x - 1.2 * d.x, s.z - 1.2 * d.z];
    const P = [...pts.map(([x, z]) => W(x, z)), mid], keys = [[0, s.x, s.z]]; let tt = on.from - .3; keys.unshift([tt, ...mid]);
    for (let i = P.length - 2; i >= 0; i--) { tt -= Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) / v; keys.unshift([tt, ...P[i]]); }
    keys[keys.length - 1][0] = on.from; keys[0].push({ yaw: WEST }); return route(keys, { leg: fig(on) }); };
  const fig = on => (on === onB ? bors : haldor);
  const rB = runOf(onB, [[XH + 2.0, Z0 + 3.0], [XH - 1.8, Z0 + 2.9]], 5.8), rH = runOf(onH, [[XH + 5.0, Z0 + 2.4]], 4.2);
  let tNow = 0;
  const put = f => q => { const { x, z, yaw, ...rest } = q; act(f, { x, z, yaw }, tNow, rest); };
  const mBo = R.createMount(hBo, bors, put(bors)), mHa = R.createMount(hHa, haldor, put(haldor));
  function rider(t, h, p, on, run, m, fig) {
    tNow = t; h.visible = true;
    if (t < on.from) { h.pose(p.at(t)); const w = run(t), up = STEP * lin(t, on.from - .15, on.from - .02); act(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: F + up }, t, { y: F + up }); return; }
    if (t < on.seated) { const q = on(t); h.pose(on.horse(p.at(t), t)); act(fig, { x: q.x, z: q.z, yaw: q.yaw }, t, q); on.finish(q); return; }
    m.ride(p.at(t), { path: p, hands: 'reins' });
  }
  const pose = t => { for (const b of boxes) b.visible = true; rider(t, hBo, pBo, onB, rB, mBo, bors); rider(t, hHa, pHa, onH, rH, mHa, haldor); };
  const off = () => { hBo.visible = hHa.visible = false; for (const b of boxes) b.visible = false; };
  // the lens: the test's `hurry` (T/horseRidingMoves.js:561): fixed on the near side, panning with them as they go; 9.5 m out (the test's 8.2, for one man) and 1.45 heads high (1.35) to hold both
  const M = R.mountMeasure(hHa, haldor), up = .5 * M.head, [MX, MZ] = W((XB + XH) / 2, Z0), DIST = 8.2;   // (parity round: the test's 8.2 m and 1.35 heads, horseRidingMoves.js 560; it was 9.5 and 1.45)
  const fov = 2 * Math.atan(M.head * 1.35 / 2 / DIST) * 180 / Math.PI;
  const cam = t => { const x = (pBo.sample(t).x + pHa.sample(t).x) / 2, k = smooth(QS_B - .2, QS_H + 1.6, t), lx = lerp(MX - .2, Math.max(x + 1.2, MX - 24), k);
    return { pos: V(MX + 2.2, F + up + .25, MZ + DIST), look: V(lx, F + up + .1, MZ - 1.2 * k), fov, roll: 0 }; };
  console.info('clip04 mount', JSON.stringify({ seatedB: +onB.seated.toFixed(2), seatedH: +onH.seated.toFixed(2), fromB: +onB.from.toFixed(2), fromH: +onH.from.toFixed(2), fov: +fov.toFixed(1) }));
  return { pose, off, cam, horses: [hBo, hHa], times: { fromB: onB.from, fromH: onH.from, seatedB: onB.seated, seatedH: onH.seated, goB: QS_B, goH: QS_H }, debug: { pBo, pHa, onB, onH } };
}
