// The second fight on the west wall on the sword-fight kit (The Age of Broken Blocks, episode 1, the siege, clip 12;
// build-critic round 02, REVIEW-09-12 12-01: the wall's fights were the old battle table, "a dark back over 60% of the
// frame; the blow not seen", and round 01 had changed only their lenses). Guard 8 against End-Walker 9, written as the
// gate's pairs and Bram's first fight are (brokenGatePairs.js, brokenGateDuel.js Act A; SWORD_FIGHT.md section 5):
//   P1  the guard's diagonal on the End-Walker's hanging blade (a parry: steel on steel, no hit-stop)
//   P2  12 frames later the End-Walker's level cut at the guard's head, which the guard ducks (cineActing.dodge 'duck')
//   P3  9 frames later, out of the duck, the guard's level cut through his body: down where he stands, on his back along the
//       wall walk (whatBlowDoes: a blade in a body puts a man down; a sword throws nobody). The parry, the cut and the fall were
//       chosen in a study on the film's figures (round-02/builder-09-12/studies/wallpair.mjs): every contact stood, auditBlows
//       clean, no blade in the floor
// The End-Walker blinks in on the battlements at T0, and blinks out 1.2 s after he is down (as the battle table had him).
//   createWallPair({ g, e }, { GY, pose, times: { T0, P1 } }) -> { direct(t), owns(fig, t), blows, impacts, times, stands, marks }
import * as T from 'three';
import * as A from '../../cineActing.js';
import * as S from '../../cineSwordFight.js';
import { duelTools } from './brokenGateDuel.js';
import { armForKit } from './brokenGatePairs.js';

const F = 1 / 30;
const snapF = t => Math.round(t / F) * F;

export function createWallPair({ g, e }, { GY, pose, times }) {
  armForKit(g);
  const { play, live, script, facingMarks, settle, mk, inAt, stood, stands, L, wide, tallAt, given } = duelTools({ GY, pose });
  const add = A.addPose;
  const blows = [], impacts = [], events = [];
  const blow = o => { blows.push({ stop: 0, ...o }); impacts.push({ t: o.at, weight: o.weight ?? 2, by: o.by.name, to: o.to?.name, at: o.point, on: o.on, res: o.res, felt: true }); };
  const pointOf = st => (st?.point ? [st.point.x, st.point.y, st.point.z] : null);
  /** standCut on a blade with the distance his parry is solved at searched (an End-Walker's reach is not a guard's): the first that lands, else the nearest */
  const onBlade = (attacker, cut, target, o) => { let best = null; for (const gap of [null, .2, .3, .4, .5, .6, .7, .8, .9, 1.0, 1.1]) { const st = S.standCut(attacker, cut, target, { ...o, on: 'blade', ...(gap === null ? {} : { gap }) }); const score = st.lands ? 0 : Math.abs(st.depth ?? 9); if (!best || score < best.score) best = { st, score }; if (st.lands) break; } return best.st; };
  const KG = S.swordKit(g, { hand: 'R', shield: true }), KE = S.swordKit(e, { hand: 'R' });
  const T0 = snapF(times.T0), f = n => T0 + n * F, n = t => Math.round((t - T0) / F);
  const P1 = n(times.P1), P2 = P1 + 12, P3 = P2 + 9, END = P3 + 40;
  // the wall walk is 3 m deep (z 76-79, merlons on its outer row): the fight runs ALONG it (ax, the guard to the End-Walker),
  // where two figures 2.1 and 2.9 m tall have room, not across it (across, the guard stood off its inner edge and the
  // End-Walker in the merlons: studies/wallpair.mjs). The guard starts where the battle table had him; the End-Walker
  // blinks in on the walk beside him.
  const ax = times.axis ?? [1, 0], G0 = times.guard ?? { x: 41.5, z: 76.55 }, E0 = times.walker ?? { x: 43.3, z: 77.55 };
  const duck = A.dodge(g, { kind: 'duck', base: KG.guard, then: false });
  const cG = { diag: KG.cuts.diagonal, through: KG.cuts.level };
  const stage = prev => {
    const pG = (k, p) => (prev ? prev.G(f(k)) : p), pE = (k, p) => (prev ? prev.E(f(k)) : p);
    // P1: the guard's diagonal on the End-Walker's upright blade (the End-Walker stays; the guard steps in to it)
    const st1 = stood('wall diagonal on the hanging blade', onBlade(g, cG.diag, e, { parry: 'hanging', pose: pG(P1, cG.diag.hit), mark: E0, line: ax, at: f(P1), ...L }));
    const G1 = st1.attacker;
    // P2: his level cut at the guard's head, stood for the head as the guard stands in his guard; made from a quarter metre further (the duck takes it)
    const head = wide(KE.cut('level', { tall: tallAt(g, KG.guard, { ...G1, yaw: S.facing(ax[0], ax[1]) }, 'head', e, .25) }));
    const st2 = stood('wall head cut he ducks', S.standCut(e, head, g, { on: 'body', parts: ['head'], taking: KG.guard, mark: G1, line: [-ax[0], -ax[1]], at: f(P2), ...L }));
    const E2 = { x: st2.attacker.x + .25 * ax[0], z: st2.attacker.z + .25 * ax[1] };
    // P3: out of the duck, the guard's level cut through his body, the End-Walker as he is at the end of his missed cut
    const st3 = stood('wall level cut through him', S.standCut(g, cG.through, e, { on: 'body', parts: ['hips', 'chest'], pose: pG(P3, cG.through.hit), taking: pE(P3, head.through), mark: E2, line: ax, at: f(P3), ...L }));
    const G3 = st3.attacker, TT = (m, st) => ({ ...m, turn: st.target.turn });
    const [mG, mE] = facingMarks(
      [mk(0, G0), mk(P1 - 24, G0), mk(P1 - 6, G1, { ease: 'smooth' }), mk(P1, G1), mk(P1 + 3, G1), mk(P2 + duck.start, G1), mk(P3 - 5, G1), mk(P3, G3, { ease: 'in' }), mk(P3 + 8, G3), mk(END, G3)],
      [mk(0, E0), ...inAt(P1, TT(E0, st1)), mk(P1 + 3, E0), ...inAt(P2, E2), mk(P3, E2), mk(END, E2)], T0);
    const upr = st1.taking, heldLow = add(duck.pose, { hips: [0, 0, .02], twist: -.08 });
    const sG = script(g, T0, f(END), 81)
      .key(0, live(KG, 81)).key(P1 - 12, live(KG, 81))
      .cut(cG.diag, P1, { from: KG.guard, then: cG.diag.hit, stopped: true, hold: 2, settle: 0, wind: 4 })
      .key(P2 + duck.start - 3, KG.guard, 'smooth').keys(duck.keys.slice(1), P2)
      .cut({ ...cG.through, wind: heldLow }, P3, { from: heldLow, then: cG.through.through, hold: 3, settle: 0, wind: 2, strike: 4 })
      .key(P3 + 16, KG.guard, 'smooth', 'he stops').key(END, live(KG, 82, KG.takes.braced));
    const sE = script(e, T0, f(END), 91)
      .key(0, live(KE, 91)).key(P1 - 6, live(KE, 91))
      .key(P1 - 1, upr, 'out', 'upright parry').key(P1, upr).key(P1 + 2, given(upr, .04), 'out')
      .cut(head, P2, { from: given(upr, .04), then: head.through, hold: 8, settle: 0, wind: 4, strike: 4 }).key(P3 + 2, head.through);
    const G = sG.perf(mG), E = sE.perf(mE);
    return { mG, mE, G, E, st1, st2, st3, G3, E2, sG, sE };
  };
  const SP = settle(stage);
  const T_P3 = f(P3), T_END = f(END);
  const fallE = S.goDown(e, { kind: 'cut', on: 'body', weight: 3 }, { kind: times.fall ?? 'back', ...(times.fall === 'knees' ? { stay: true } : {}), at: T_P3, from: SP.E(T_P3), mark: SP.mE(T_P3), dir: times.fallDir ?? ax, ground: GY });
  // on a walk 2 m clear between its inner edge and the merlons, a man 2.9 m tall lies with his arms nearer his sides than
  // collapse's 'back' (0.9 rad out: a span of 3.2 m, a hand in a merlon or over the drop): times.armsIn scales how far
  // they go out, blended in over the fall
  const IN = times.armsIn ?? 1, sm = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  const armsIn = (p, t) => { if (IN === 1) return p; const k = 1 - (1 - IN) * sm((t - T_P3 - .1) / .5), q = { ...p }; for (const key of ['armL', 'armR']) if (Array.isArray(q[key])) q[key] = [q[key][0], q[key][1] * k, ...q[key].slice(2)]; return q; };
  const eAt = t => (t <= T_P3 ? SP.E(t) : armsIn(fallE(t), t));
  const after = live(KG, 83, KG.takes.braced), gAt = t => (t <= T_END ? SP.G(t) : { ...after(t), ...SP.mG(T_END) });
  blow({ at: f(P1), by: g, to: e, kind: 'cut', plane: 'diagonal', on: 'blade', parry: 'hanging', res: 'parry', stopped: true, weight: 2, point: pointOf(SP.st1), name: 'G8 diagonal on the hanging blade' });
  blow({ at: f(P2), by: e, to: g, kind: 'cut', plane: 'level', on: 'air', dodge: { who: g, kind: 'duck' }, res: 'dodge', unfelt: true, weight: 1, name: 'E9 head cut, ducked' });
  blow({ at: T_P3, by: g, to: e, kind: 'cut', plane: 'level', on: 'body', res: 'kill', weight: 3, point: pointOf(SP.st3), downs: 'back', name: 'G8 level cut through E9' });
  for (const ev of fallE.events ?? []) events.push({ ...ev, n: 10, low: .3, size: .5 });
  const GONE = T_P3 + 1.4;
  // (both are this pair's from T0 on: after GONE the End-Walker is not posed, so he is not drawn, and the battle table does not pose him either)
  const owns = (fig, t) => (fig === g || fig === e) && t >= T0;
  function direct(t) {
    if (owns(g, t)) play(g, gAt(t), t);
    if (owns(e, t) && t < GONE) {
      // (skid on the blink: he comes out of the horde below in a puff, not a run of 23 m in one frame; check-film-motion)
      const p = eAt(t); play(e, p, t, { ...(p.lie ? { lie: p.lie } : {}), ...(t - T0 < .3 ? { skid: true } : {}) });
      if (Math.abs(t - T0) < .2 || t > T_P3 + 1.2) e.userData.poof = true;
      if (e.props?.aura) e.props.aura.visible = t - T0 >= 0 && t - T0 < .4;
    }
  }
  // where his body lies when he goes up in smoke (the middle of the body, a little over the walk): for the film's puff
  const lies = (() => { const t = GONE - F, p = eAt(t); play(e, p, t, p.lie ? { lie: p.lie } : undefined); e.updateMatrixWorld(true); const c = new T.Box3().setFromObject(e).getCenter(new T.Vector3()); return [c.x, GY + .35, c.z]; })();
  return { direct, owns, blows, impacts, events, stands, lies, times: { T0, P1: f(P1), P2: f(P2), P3: T_P3, END: T_END, GONE }, marks: { g: t => SP.mG(Math.min(t, T_END)), e: t => SP.mE(t) } };
}
