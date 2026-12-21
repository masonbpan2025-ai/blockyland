import * as T from 'three';
import * as A from '../../../../cineActing.js';
import * as G from '../../../../cineGesture.js';
import { route, timed } from '../../../../cineGait.js';
import { framedShot, pushIn, shotKind } from '../../../../cineShots.js';
import { placeAt3 } from '../../../episode-3/sets.js';
import { STACK } from '../../../episode-3/clips/clip01/sets.js';
import { MEN_PLAN } from '../../../episode-3/clips/clip01/timeline.js';

// The FLASH (B-06, PLAN 4.4, CAMERA S12's 9-frame cut) under Yorick's "bricked up their father's door": episode 3's clip 1 (P.2) again, the same calls: the three (Kaelen, Yorick, Slythe) take a half-block brick each off the
// stack in both arms (arm-acting's pickUp, G6), walk up the corridor in single file (cineGait route, the robe's walk) and set it in the row in front of Haldor's oak door (putDown, G7), here at the moment Yorick's brick
// goes down: Kaelen's is set and he rises, Slythe comes up behind with his. The lens is episode 3's `set` shot (framedShot: waist height, from the corridor's far side, facing west, fov 50, size .5, 120 degrees to the side).
// The times are episode 3's own (its MEN_PLAN), shifted: the flash's 9 frames are 29.95 .. 30.25 of episode 3's clip. Nothing of episode 3 is edited: its timeline, sets and bricks are imported.
const { PI } = Math, WEST = PI / 2, SOUTH = PI, CARRY = [.02, -.5, .5];
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
export const FLASH_T0 = MEN_PLAN[1].down - .15;                       // (episode 3's clock: Yorick's brick is on its way down; the 9 frames run from here)
/** ctx: { sets, act, live, REST, handOf, headOf, F, kaelen, yorick, slythe, S (clip 2's shots), FPS, few } -> { pose(t), cam, men, tE } */
export function makeFlash({ sets, act, live, REST, handOf, F, kaelen, yorick, slythe, S, FPS, few }) {
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const P = (x, y, z) => V(...sets.ST(x, y, z));
  const W2 = (x, z) => placeAt3('chambers', x, z);
  const M = (x, z, yaw) => { const [wx, wz] = W2(x, z); return { x: wx, z: wz, yaw, y: F }; };
  const tE = t => FLASH_T0 + (t - S.flash);                             // clip 2's time -> episode 3's
  const THREE = [kaelen, yorick, slythe];
  const MEN = MEN_PLAN.map((m, i) => ({ ...m, fig: THREE[i], spot: sets.ROW[2 - i] }));
  for (const [i, m] of MEN.entries()) {
    m.idle = live(81 + i, REST, .04);
    m.pm = G.perform(m.fig);
    const bx = m.x0, bz = STACK.z[0], by = STACK.y[2];
    m.brick = sets.taken[i]; m.home = m.brick.userData.home.clone();
    const hR = P(bx - .27, F + by + .02, bz - .06), hL = P(bx + .27, F + by + .02, bz - .06);       // (facing south, his right is west)
    m.pm.add(m.pick, G.pickUp(m.fig, { side: 'R', at: hR, lean: .1, carry: CARRY }));
    m.pm.add(m.pick, G.pickUp(m.fig, { side: 'L', at: hL, lean: .1, carry: CARRY }));
    const pts = [[m.x0, 1.45], ...m.via, m.stop].map(p => W2(...p));
    m.route = route([[0, ...W2(m.x0, 1.45), { yaw: SOUTH }], ...timed(m.walk0, m.arrive, pts, { yaw: WEST })], { leg: m.fig });
    const [sx, sz] = m.spot, ry = F + sets.BRICK / 2;
    const spotR = P(sx + .03, ry + .04, sz - .27), spotL = P(sx + .03, ry + .04, sz + .27);          // (facing west, his right is north)
    m.pm.add(m.arrive, G.putDown(m.fig, { side: 'R', at: spotR, from: { arm: CARRY }, lean: .3 }));
    m.pm.add(m.arrive, G.putDown(m.fig, { side: 'L', at: spotL, from: { arm: CARRY }, lean: .3 }));
    m.spotP = P(sx, ry, sz); m.stand = M(m.stop[0], m.stop[1], WEST);
  }
  const KNEEL = fig => A.posesFor(fig).kneelBeside;
  function menAct(m, t, tc) {
    const w = t < m.arrive ? m.route(t) : m.stand;
    const k = smooth(m.arrive - .2, m.arrive + .5, t) * (1 - smooth(m.down + .15, m.down + .75, t));
    const base = k > .002 ? A.blendPose(REST, KNEEL(m.fig), k * .9, m.fig) : m.idle(t);
    const q = m.pm.pose(t, { ...w, y: F }, { ...base, y: F });
    act(m.fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y: F }, tc, q);
  }
  function bricksAt(t) {
    for (const m of MEN) {
      const b = m.brick;
      if (t < m.grab + .02) { b.position.copy(m.home); continue; }
      if (t < m.down) { const mid = handOf(m.fig, 'R').lerp(handOf(m.fig, 'L'), .5); mid.y -= .02; b.position.copy(mid).lerp(m.spotP, smooth(m.down - .3, m.down, t) * smooth(m.arrive, m.down, t)); continue; }
      b.position.copy(m.spotP);
    }
  }
  const pose = t => { const e = tE(t); for (const m of MEN) menAct(m, e, t); bricksAt(e); };
  // the lens: episode 3's `set` shot's call, keyed at the middle of the flash (framedShot solves it on the posed three), a hold with a push (pushIn)
  const D0 = P(-1.55, F + 1.3, -0.1), D1 = P(-5.7, F + 1.0, -1.5);   // (B-06b: from the corridor's east wall across the three to the half-built row in front of the oak door, which stands at x -6, z -2..-1)
  const lensNew = (t, k) => { const u = Math.min(1, Math.max(0, (t - S.flash) / (9 / FPS))); return { pos: D0.clone().addScaledVector(V(-1, 0, -.04), .35 * u), look: D1, fov: 54 }; };
  let cam = null;
  const lensOld = (t, k) => {
    if (!cam) {
      const c = framedShot({ pose: e => { for (const m of MEN) menAct(m, e, S.flash + (e - FLASH_T0)); bricksAt(e); }, subject: THREE, keys: [{ t: FLASH_T0 + .15, ...shotKind('free'), size: .5, height: 'waist', fov: 50, facing: WEST, side: 120 }], ease: true });
      cam = pushIn(c, { from: FLASH_T0, rate: .03 });
      pose(t);                                                          // (the solving posed the three at the key: back to this frame's)
    }
    return cam(tE(t), k);
  };
  const lens = lensOld;   // (the new lens down the row at the door did not show the door: the first one stays)
  return { pose, lens: few(lens, THREE), men: MEN, tE, THREE };
}
