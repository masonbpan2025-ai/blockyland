// The coalition's banners on the command ridge (clips 17-18, E, 2026-12-19): clip 13's five realm bearers and the Emperor's (its ids and cloths), where clip 13 stood them (x -90, z -15..15),
// each banner held high in his right fist (cineSwordFight.armed), the banner flicker-free (every face at least 1 cm from any other: the trim proud of the cloth and wider, the cloth's top
// below the crossbar, the crossbar deeper than the pole).
import * as T from 'three';
import * as A from '../../../../cineActing.js';
import * as SW from '../../../../cineSwordFight.js';
const { PI, sin } = Math;
export const BEARER_IDS = ['piglinBrute0', 'westmarchGuard0', 'luShield0', null, 'qiSwordsman0', 'sorrelSoldier0'];
export const CLOTH = [[0x6b3fa0, 0xe0b840], [0xc79a3c, 0xf1e8cc], [0x2f8f57, 0xe8e0b0], [0xb02020, 0xd8b040], [0x1e5fbf, 0xd8b040], [0xc8d2dc, 0x2a3f78]];
export const RX = -90, BZ = [-15, -9, -3, 3, 9, 15], BAN = [0, 1, 2, 4, 5];   // Jin, Westmarch, Luvale, Qi, Sorrel (the Emperor's is the sixth, not a realm's)
export const REST = A.addPose(A.POSES.restStand, { lean: .03, spine: .03, headPitch: .03 });
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride: _s, ...rest } = p; return rest; };
const SIDE = .085;   // B-27 (2026-12-21, "the flags are stuck inside the poles"): the bar, cloth and trim hang beside the pole, not on its axis: the pole's face is at .03, the bar and the trim are .08 thick, so their near faces are at .045
export function bannerGroup(cloth, trim, tall = 1) {
  const g = new T.Group(); g.name = 'banner'; g.userData.hold = 'upright';
  const part = (sz, p, c) => { const m = new T.Mesh(new T.BoxGeometry(...sz), new T.MeshLambertMaterial({ color: c, side: T.DoubleSide })); m.position.set(...p); m.castShadow = true; g.add(m); return m; };
  part([.06, 4.3, .06], [0, 1.35, 0], 0x6b4a2a); part([.08, .1, .08], [0, 3.68, 0], 0xd8b040); part([.96, .06, .08], [0, 3.38, SIDE], 0x6b4a2a);
  const c = part([.9, 1.47, .03], [0, 2.585, SIDE], cloth); const tr = part([.92, .34, .08], [0, 0, 0], trim); c.add(tr); tr.position.set(0, .115, 0); g.userData.cloth = c;   // (clip 18 round 02, m3: the trim rides on the cloth, 2.5 cm proud of it and 1 cm off the pole)
  if (tall !== 1) g.scale.setScalar(tall);
  return g;
}
/** The six bearers, their banners in their right fists, the arm that holds each up. */
export async function makeBearers({ mk, MKV, emptyHands, strip }) {
  const bearers = await Promise.all(BEARER_IDS.map((id, i) => (id ? mk(id, 'bearer' + i) : MKV('qiSwordsman', 5, 'bearer' + i))));
  for (const f of bearers) { emptyHands(f); strip(f); }
  const flags = bearers.map((f, i) => { const g = bannerGroup(CLOTH[i][0], CLOTH[i][1], i === 3 ? 1.12 : 1.3); g.position.y = -.25; g.rotation.y = PI / 4; f.handR.add(g); return g; });
  const ARMK = ['armR', 'elbowR', 'wristR'];
  const UPS = bearers.map((f, i) => { const s = SW.armed(f, A.POSES.restStand, { toward: [.08 + .02 * (i % 3), 1, .12], extend: .98, blade: [0, 1, 0], side: 'R' }); return Object.fromEntries(ARMK.filter(n => s[n] !== undefined).map(n => [n, s[n]])); });
  const idles = bearers.map((f, i) => { const it = A.idle(40 + i, { base: A.addPose(REST, { ...UPS[i], lean: .02 }), energy: .02, kinds: ['adjust', 'glance'] }); return t => upper(it(t)); });
  return { bearers, flags, UPS, idles };
}
/** Every bearer at his mark at t, facing yaw (east over the field), the cloth stirring. act(fig, where, t, pose); groundAt(x, z). */
export function poseBearers({ bearers, flags, UPS, idles }, t, { act, groundAt, yaw, over = null }) {   // (over(i, t): arm keys that replace UPS[i], a beat of the pole)
  bearers.forEach((f, i) => { f.visible = true; flags[i].visible = true; const y = groundAt(RX, BZ[i]); act(f, { x: RX, z: BZ[i], yaw, y }, t, { ...REST, ...idles[i](t), ...UPS[i], ...(over?.(i, t) ?? {}), y });
    const c = flags[i].userData.cloth; if (c) { c.rotation.y = .12 * sin(t * 1.3 + i); c.rotation.z = .05 * sin(t * 1.7 + 2 * i); } });
}
