// The Old Court dies (The Age of Broken Blocks, episode 1, clip 14, at the Great Beacon; build-critic round 01, 14-01):
// "At midnight, Vex-Ahl struck down both Emperor Aurelian and his young heir Valen." Before this round the king went from
// kneeling to flat on his back in one frame with no blade near him (Vex-Ahl's mark was 2.8 m away), and a second crown
// flew while the first was still on his head. Now it is the sword-fight kit's (SWORD_FIGHT.md sections 4-6; the test's act
// V): Vex-Ahl has a kit on the sword he holds, comes on a pace and makes ONE long diagonal cut at the kneeling king, stood
// by standCut so that the middle of the blade is in his chest on the contact frame and goes on through; the king goes
// down where he kneels (goDown 'knees': bowed, then forward onto his face, cineActing.collapse), and the boy who clings to
// him goes down with him on the same sweep (goDown 'fold'); the crown leaves the king's head on the contact frame and
// falls by cineActing.dropPath; then Vex-Ahl's roar, both arms up (posesFor(..).cheer), as keys of the same script.
//
//   createKingFalls({ vl, king, valen }, { GY, pose, times: { from, kneel, blink, turn, cut }, marks: { king, valen, vl0 } })
//     -> { direct(t), owns(fig, t), blows, impacts, crownAt(t) (null before the cut: { pos, quat, lying }), times, stands }
// The tower top is GY; everything is a pure function of time.
import * as T from 'three';
import * as A from '../../cineActing.js';
import * as S from '../../cineSwordFight.js';
import { duelTools } from './brokenGateDuel.js';

const F = 1 / 30;
const snapF = t => Math.round(t / F) * F;
const smooth01 = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
const v = (x, y, z) => new T.Vector3(x, y, z);

export function createKingFalls({ vl, king, valen }, { GY, pose, times, marks, nudge: NUDGE0 = 0, drop = 0 }) {
  const { play, script, settle, mk, stood, stands, place, L, share, given } = duelTools({ GY, pose });
  const add = A.addPose, PK = A.posesFor(king), PV = A.posesFor(valen), PL = A.posesFor(vl);
  const KV = S.swordKit(vl, { hand: 'R' });
  const T0 = snapF(times.blink), f = n => T0 + n * F, n = t => Math.round((t - T0) / F);
  const FC = n(times.cut), FT = n(times.turn), FEND = FC + 150;
  const KM = { ...marks.king }, VM = { ...marks.valen }, V0 = { ...marks.vl0 };
  // the king kneels where he looked out for the riders; the boy kneels at his side, pressed to him
  const kneelK = add(PK.kneelBeside, { headPitch: -.1, headYaw: 0, twist: 0 });
  const kneelV = A.mirrorPose(add(PV.kneelBeside, { lean: .38, headPitch: -.05 }));
  const standK = PK.restStand;
  const kingIdle = A.idle(41, { base: kneelK, kinds: ['glance'], energy: .4, alive: 1.2, period: 1.9 });
  const boyIdle = A.idle(42, { base: kneelV, kinds: ['glance'], energy: .5, alive: 1.4, period: 1.3 });
  // the cut: a long diagonal from his sword shoulder, its middle at the kneeling king's chest
  place(king, kneelK, KM); king.updateMatrixWorld(true);
  const chestY = king.chest.localToWorld(v(0, .3, 0)).y - GY;
  // (a LEVEL sweep: a diagonal at a man on his knees ends its follow-through with the giant's blade in the stones; level, it goes
  //  on across both, the king and the boy kneeling at his side: 'struck down both')
  const cut = { ...KV.cut('level', { tall: share(chestY - drop, vl) }), midAt: 2 }; // (drop: the sweep made that much lower; as played on the study's figures it passed over his chest)
  const line = (() => { const dx = KM.x - V0.x, dz = KM.z - V0.z, d = Math.hypot(dx, dz) || 1; return [dx / d, dz / d]; })();
  const live = A.idle(43, { base: KV.guard, kinds: ['shiftFoot', 'adjust'], energy: .7, alive: 1.5, rate: .6, period: 1.0, arms: .3, carry: 'R' });
  let nudge = NUDGE0; // (round 01, the builder that took over: an option, chosen on the study's figures) (m along the line: the giant's lunge, played on his feet, leaves him short of where the kit stood him; measured below and made up)
  const stage = prev => {
    const pV = (k, p) => (prev ? prev.V(f(k)) : p);
    // Vex-Ahl is stood for the cut (the king does not move); the middle of the blade 5 cm into his chest, by its face
    const st = stood('the cut at the kneeling king', S.standCut(vl, cut, king, { on: 'body', parts: ['chest', 'head'], taking: kingIdle(f(FC)), pose: pV(FC, cut.hit), mark: KM, line, at: f(FC), ...L }));
    const VC = { ...st.attacker, x: st.attacker.x + line[0] * nudge, z: st.attacker.z + line[1] * nudge };
    const mV = S.markPath([mk(0, V0), mk(FT, V0), mk(FC - 14, VC, { ease: 'smooth' }), mk(FC, VC), mk(FC + 20, VC), mk(FEND, VC)], { t0: T0, face: () => [KM.x, KM.z] });
    // after it, he straightens over them, the sword low, and roars at the sky (the head up and the chest out: no arm typed)
    const roar = add(KV.low, { lean: -.22, spine: -.12, headPitch: -.55 });
    const sV = script(vl, T0, f(FEND), 44)
      .key(0, live).key(FC - 16, live)
      .cut(cut, FC, { from: KV.guard, then: cut.through, hold: 6, settle: 0, wind: 6, top: 2, strike: 4 })
      .key(FC + 24, KV.low, 'smooth', 'he straightens').key(FC + 34, roar, 'out', 'the roar').key(FC + 80, add(roar, { lean: .04, headPitch: .2 }), 'smooth').key(FC + 100, live, 'smooth').key(FEND, live);
    const V = sV.perf(mV);
    return { st, VC, mV, V, sV };
  };
  const played = m => { place(king, kingIdle(f(FC)), KM, f(FC)); const p = m.V(f(FC)); play(vl, p, f(FC), undefined, { level: false }); king.updateMatrixWorld(true); vl.updateMatrixWorld(true); return S.contact(vl, king, { hands: false }).depth; };
  let SV = settle(stage);
  // (a loop that moved him by what was missing, played, diverged on the study's figures: 0.86 m and 46 cm short. Left at
  //  the kit's stand; as played on the study's figures the edge stops 9-16 cm short of the chest box: the film's checkBlows decides)
  const SHORT = played(SV);
  const NUDGE = nudge;
  const T_CUT = f(FC);
  // the king (from his kneel at the contact) and the boy, three frames later on the same sweep: down where they kneel
  const kingPose = t => (t < times.kneel ? standK : t < times.kneel + 15 * F ? A.blendPose(standK, kneelK, smooth01((t - times.kneel) / (15 * F)), king) : kingIdle(t));
  const fallK = S.goDown(king, { kind: 'cut', on: 'body', weight: 3 }, { kind: 'knees', at: T_CUT, from: kingPose(T_CUT), mark: { ...KM }, dir: line, ground: GY });
  const T_BOY = T_CUT + 3 * F;
  const fallV = S.goDown(valen, { kind: 'cut', on: 'body', weight: 3 }, { kind: 'fold', at: T_BOY, from: boyIdle(T_BOY), mark: { ...VM }, dir: line, ground: GY });
  // the crown: off his head on the contact frame, falling to the stones away from the blow
  place(king, kingPose(T_CUT), KM, T_CUT); king.updateMatrixWorld(true);
  const crown = king.props?.crown, from = crown ? { pos: crown.getWorldPosition(v(0, 0, 0)), quat: crown.getWorldQuaternion(new T.Quaternion()) } : null;
  const crownAt = from ? A.dropPath({ from, at: T_CUT, ground: GY, dir: line, frames: 12, far: .7 }) : () => null;
  const blows = [{ at: T_CUT, by: vl, to: king, kind: 'cut', plane: 'level', on: 'body', res: 'kill', weight: 3, finisher: true, downs: 'knees', name: 'Vex-Ahl cuts down the emperor', stop: 0 }];
  const impacts = [{ t: T_CUT, weight: 3, by: vl.name, to: king.name, on: 'body', res: 'kill', finisher: true, felt: true }];
  const OWN = new Map([[vl, [times.blink, Infinity]], [king, [times.from, Infinity]], [valen, [times.from, Infinity]]]);
  const owns = (fig, t) => { const w = OWN.get(fig); return !!w && t >= w[0] && t < w[1]; };
  function direct(t, { look = null } = {}) {
    if (owns(king, t)) { const p = t <= T_CUT ? { ...kingPose(t), x: KM.x, z: KM.z, yaw: KM.yaw } : fallK(t); play(king, p, t, { ...(p.lie ? { lie: p.lie } : {}), ...(look && ((t > times.turn && t < times.turn + 1.2) || (t > T_CUT - 1.1 && t <= T_CUT)) ? { look: vl, lookAmt: .7 } : {}) }); }
    if (owns(valen, t)) { const p = t <= T_BOY ? { ...boyIdle(t), x: VM.x, z: VM.z, yaw: VM.yaw } : fallV(t); play(valen, p, t, { ...(p.lie ? { lie: p.lie } : {}), ...(t > times.turn && t <= T_BOY ? { look: vl, lookAmt: .6 } : {}) }); }
    if (owns(vl, t)) play(vl, SV.V(t), t);
  }
  return { played: t => SV.V(t), direct, owns, blows, impacts, crownAt, stands, times: { SHORT, T_CUT, T_BOY, KING_FLAT: fallK.flat, BOY_FLAT: fallV.flat, VC: SV.VC }, marks: { vl: t => SV.mV(t), king: () => KM, valen: () => VM } };
}
