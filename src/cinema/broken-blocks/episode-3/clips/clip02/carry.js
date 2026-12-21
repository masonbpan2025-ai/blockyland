// Clip 2's marks and the people its end leaves on the field, in one place for clip 2 and for clip 3, which carries them on (B-14, 2026-12-19: the
// user's B-10 question "should clip 3 carry them?" answered yes by the lead's plan). Clip 2 builds these exactly as before; clip 3 builds the same ones
// and poses them as clip 2's last frame has them (`createMoves`' own end state at clip 2's END).
import * as T from 'three';
import * as C1 from '../../../../brokenCastGemini4.js';
import * as EC from '../../../episode-2/cast.js';
import * as SF from '../../../../cineFigureSurface.js';
import { CAST, buildEntry, buildClose } from '../../castIndex.js';

const { PI } = Math;
// ---- the marks (Yan: x east, z south; the wall's outer face z -60, its walk at y 12, the passage x 95-98)
export const CAP_AT = [96.5, -59.2];   // (round 02, Gemini B-02: 0.5 m clear of the open west leaf)                                        // Aaron's mark in the breach for the last shot (the archery test's captain), just outside the passage
export const BOARD_AT = [[99.4, -54.4], [101.2, -55.4], [102.9, -54.6], [104.6, -55.5]];   // the four board men by the ram, east of it under the tower (S4's shield line; the first is the Chief's man)
export const BOARD_BACK = [null, [103.6, -47.6], [105.4, -47.2], [107.2, -47.8]];          // where the other three withdraw to, before the host, while the champion comes on
export const SCROLL_AT = [96.8, -60.4];                                    // East-Hollow's "THOUGHTS & PRAYERS" scroll, trampled in the slush of the gate's mouth, at Aaron's feet
// the archery test's ground laid on the gate: test (x, z) -> Yan (OXA - z, OZA + x); its rank (x = -34) on the wall-walk's outer row (z -60.5), lifted 8 m
export const OXA = 93.5, OZA = -26.5, WALL_LIFT = 8;
export const toA = (X, Z) => ({ x: Z - OZA, z: OXA - X }), yawA = y => y + PI / 2;
export const CHAMP_X = 89.5;   // the champion's lane: west of the ram and the raiders' banner, the test's lenses on his west
// (round 03, 2026-12-19, the lead's answer to Gemini B-01) The wall's crenels are the 1 m gaps at x 88, 90 .. 100 between the merlons (x 87, 89 .. 101;
// the walk z -62..-61 behind them). A side-on archer's length runs along his shot, so each archer at a crenel shoots out through it, his line crossing the
// wall (no more than about 40 degrees off square), and only one fits a crenel. The front rank is seven, one to a crenel at x 88.5 .. 100.5, standing on
// the walk behind it (z -61.55; archers 1, 3 and 4, whose low bows lie to the west, 0.15 m east of the crenel's middle): his drawn bow arm and bow go into the crenel, and his bow held low before the draw lies over the walk, not against the
// merlons (kneeling, the test's front row, put the body in the crenel and the low bow across it into the merlons on both sides, and from the walk a kneeling
// hand is too low for the arrow to clear the crenel's floor; nobody shoots over this rank, so it stands). The other five are the second rank, standing back
// on the west wall's walk (x 88.6, z -63.5 .. -69.1) in a file facing the corner, nocked and waiting, never loosing through stone. In Act III the east
// crenels shoot the boards by the ram (x 99-102: archers 6, 0, 1) and the west ones the snow square before them; in Act V the west crenels (x 88.5-94.5)
// shoot the champion in his lane (x 89.5), each archer's shots a full draw cycle apart (62 frames): three of the test's sixteen arrows go to the ground
// (left out) and one hit (its frame 120) is left out; one hit moves from frame 112 to 126.
export const RANK_DX = () => 0;   // (the marks below are where the men stand; clip 3 shares this)
const SECOND = [-63.5, -64.9, -66.3, -67.7, -69.1];   // the second rank's z (Yan) on the west wall's walk, x 88.5
const GAP = X => OXA - X;   // a crenel's centre x (Yan) as the test's z
const ACT5 = { 30: 1, 64: 5, 69: 4, 79: 3, 95: 2, 112: [5, 126], 136: 4, 145: 3, 208: 5, 212: 4, 214: 3 };
export const archeryMarks = () => ({ TX: toA(0, -54.8).x, SM: BOARD_AT.map(([X, Z]) => toA(X, Z)), orderLate: 1.2, see: -.7, back: 1.05, CAP: { ...toA(...CAP_AT), yaw: -PI / 2 }, from: 14, GZ: OXA - CHAMP_X, noWalk: true,
  markOf: (i, m) => (i < 7 ? { x: -61.55 - OZA - (i === 1 ? .1 : 0) + .04 * ((i * 5) % 3 - 1), z: GAP([98.5, 96.5, 94.5, 92.5, 90.5, 88.5, 100.5][i] + ([1, 3, 4].includes(i) ? .15 : 0)) + .04 * ((i * 7) % 3 - 1), kneel: false } : { x: SECOND[i - 7] - OZA, z: GAP(88.6), kneel: false }),
  towardOf: (i, m, hand) => (i < 7 ? null : [m.x, m.z + (hand === 'L' ? -10 : 10)]),
  volley: i => ({ 6: { j: 1, off: [.15, -.12] }, 0: { j: 1, off: [-.14, .2] }, 1: { j: 0, off: [.02, .3] }, 2: { gz: GAP(94.5) + .5 }, 3: { gz: GAP(92.5) - .6 }, 4: { gz: GAP(90.5) + .4 }, 5: { gz: GAP(88.5) - .3 } })[i] ?? 'hold',
  arrows5: list => list.filter(a => a.by === 'wei' || ACT5[a.f] != null).map(a => { const g = ACT5[a.f]; return a.by === 'wei' ? a : Array.isArray(g) ? { ...a, by: g[0], f: g[1], hold: 5 } : { ...a, by: g, hold: [64, 69, 79].includes(a.f) ? undefined : 5 }; }) });

// ---- the people
const dropProp = (f, n) => { const p = f.props?.[n]; if (p) { p.parent?.remove(p); delete f.props[n]; } };
export const yanArcher = async k => { const base = CAST.find(e => e.id === 'yanScout1');   // (episode 1's northern scout by his own number: each archer his own face)
  const { figure } = await buildEntry({ ...base, make: () => { const f = C1.yanScout(k); for (const n of ['crossbow', 'spear', 'weapon', 'sword', 'shield', 'bow']) dropProp(f, n); return f; } });
  figure.name = `archer${k}`; return figure; };
export const closeRaider = async (k, name) => { const f = await buildClose('raiderVindicatorAct', k); f.name = name; return f; };
export const twelveArchers = () => Promise.all(Array.from({ length: 12 }, (_, i) => yanArcher(3 + i)));
// the board: the realm's (clip 3's board raider's), the planks' face where the test's arrows go in (.185)
export const boardUp = f => { if (!f.props.shield) EC.realmShield(f, { plankColor: '#3a2a22', plankDark: '#241812', trimColor: '#9a9aa2', rimEdgeColor: '#4a4a52' }); f.props.shield.userData.face ??= .185; return f; };
// the champion: the biggest of the raid, his axe in his fist (the test's champion: its weapon is what leaves his hand), in the test's champion's dark iron
export function armChampion(champ) {
  champ.scale.setScalar(1.15); champ.props.weapon = champ.props.axe ?? champ.props.weapon;
  const IRON = { base: '#2c2e36', mid: '#42454e', plateC: '#666a76' };   // (archeryFilm.js gor: the ember on the breast)
  SF.pauldrons(champ, { ...IRON, glow: '#ff6a2a', k: 1.3 }); SF.breastplate(champ, { ...IRON, glow: '#ff6a2a' }); SF.cuffs(champ, { colour: IRON.base, band: IRON.mid, glow: null });
  return champ;
}

// ---- the scroll: rolled paper and its cord, half unrolled and trodden flat, the words up (I-44). at(x, y, z) -> the world point; gy(x, z) -> Yan's ground there
export function makeScroll(scene, at, gy) {
  const g = new T.Group(); g.name = 'THOUGHTS & PRAYERS scroll'; const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#e6dcc0'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#6a5a40'; for (let i = 0; i < 40; i++) x.fillRect((i * 97) % 256, (i * 53) % 128, 3, 2);
  x.fillStyle = '#2a2018'; x.font = 'bold 30px serif'; x.textAlign = 'center'; x.fillText('THOUGHTS', 128, 54); x.fillText('& PRAYERS', 128, 92);
  x.fillStyle = 'rgba(120,130,140,.35)'; x.fillRect(150, 0, 106, 128);
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
  const sheet = new T.Mesh(new T.PlaneGeometry(.56, .28), new T.MeshLambertMaterial({ map: tex })); sheet.rotation.x = -PI / 2; sheet.position.y = .012; sheet.receiveShadow = true; g.add(sheet);
  const roll = new T.Mesh(new T.CylinderGeometry(.035, .035, .3, 10), new T.MeshLambertMaterial({ color: 0xd8cca8 })); roll.rotation.x = PI / 2; roll.position.set(.3, .035, 0); roll.castShadow = true; g.add(roll);
  g.position.set(...at(SCROLL_AT[0], gy(...SCROLL_AT) + .01, SCROLL_AT[1])); g.rotation.y = .5; scene.add(g); return g;
}
