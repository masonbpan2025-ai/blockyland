import * as T from 'three';
import * as A from '../../../../cineActing.js';
import * as S from '../../../../cineSwordFight.js';
import { finisherSlowMo, fightTier, impactCam } from '../../../../cineCamera.js';
import { framedShot, pushIn, twoSharp } from '../../../../cineShots.js';
import { CAST, buildEntry } from '../../castIndex.js';
import * as EC from '../../cast.js';
import * as K from '../common.js';

// THE MURDER OF LUVALE'S DUKE, a flash built once and shared (B-28, 2026-12-14; the scene-max audit's clips 3 and 10, row 1): I.3's "he even had Luvale's visiting duke murdered without a
// reason!" (clip 3, under Bors's whisper) and III.1's "Xander murdered Luvale's duke without a reason" (clip 10, under Galen's line) show the same moment, made by this one file.
// What it is: SWORD_FIGHT S10's finisher (swordFightMoves.js:295-335: swordKit().cut('level'), S.standCut stands the cutter so the middle of his blade lies in the chest, S.goDown puts the struck
// man down where he stands, never thrown; finisherSlowMo, the slow motion from a frame after the contact; onStruck :365-371, the lens past the cutter's sword shoulder at the struck man's face),
// as clip 5 copies it (clip05.js:77-125: script, facingMarks, settle). At Xander's banquet table in the Gilded Throne Hall's west end (Goldport, 'qi' coordinates, the floor y 6), which both
// clips build (episode 2's sets.js buildGoldport): Luvale's old duke (cast luvaleDuke), risen from the table, is cut across the chest by a Qi swordsman; Xander, at the table's head, grins.
// The lens looks north-west, away from the dais (clip 3's throne is at its east end), so both clips show the same room. Its two lights are the hall's west windows', on only in the flash.
import { MURDER, murderSounds } from './murderTimes.js';
import { armSword } from './arm.js';
export { MURDER, murderSounds };
const PI = Math.PI, FPS = 30, F_ = 1 / FPS, GY = 6;
const fr = t => Math.round(t * FPS);
const V = (x, y, z) => new T.Vector3(x, y, z);
K.SCENE_LIGHT.e2Murder = { place: 'qi', focus: [-11, 7, 32], fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 16 };   // (in this page's memory only: episode 1's file is not edited)

/** The flash's people, as cast.html builds them. xander: the clip's own Xander if it has one (his face is the clip's; clip 3), else one is made (clip 10). */
export async function murderCast({ xander = null } = {}) {
  const sw = CAST.find(e => e.id === 'qiSwordsman0');
  const [duke, killer, x] = await Promise.all([K.makeFigure('luvaleDuke', { name: 'luvaleDuke' }), buildEntry({ ...sw, make: () => EC.qiSwordsman(3) }).then(r => { r.figure.name = 'qiSwordsman3'; return r.figure; }),
    xander ? Promise.resolve(xander) : K.makeFigure('xander', { name: 'xander' })]);
  if (killer.props?.shield) killer.props.shield.visible = false;   // (a murder at table: the blade only)
  await armSword(killer);   // (the kit reads props.weapon and props.tip: clip 5's arm, ./arm.js)
  return { duke, killer, xander: x, list: xander ? [duke, killer] : [duke, killer, x] };
}

/**
 * The flash, at film time `at` (its shot's start). ctx: { cast (murderCast's), act(fig, w, t, q), scene, place: (x, y, z) -> world [x, y, z] in 'qi' coordinates, headOf }.
 * -> { len, pose(t), off(), cam, faces, subject, key, beats, opening, sounds(fx), T1 }
 */
export function murderFlash(ctx, at) {
  const { cast: c, act, scene, place, headOf } = ctx;
  const W2 = (x, z) => { const [wx, , wz] = place(x, 0, z); return { x: wx, z: wz }; };
  const P = (x, y, z) => V(...place(x, y, z));
  const T1 = at + MURDER.contact, f1 = fr(T1), END = at + MURDER.len, END_F = fr(END) + 30;
  // SWORD S10's clock (swordFightMoves.js 333-335): from a frame after the contact the scene runs at 1/5 for 15 film frames, and comes back to full speed over 3; the bodies are posed at warp(t)
  const w = finisherSlowMo([{ t: T1, weight: 3, on: 'body', finisher: true }]), warp = t => w(t);
  const play = (fig, p, t = 0, extra = {}) => { const r = A.resolve(fig, { y: GY }, p); act(fig, { x: r.x, z: r.z, yaw: r.yaw, y: GY }, t, { ...r.q, ...extra, y: GY, ...(p.lie ? { lie: p.lie } : {}) }); return r; };
  // (the grip sweep, 2026-12-16, B-38: the duke's shin lay 19 cm in the floor. He is laid as BODY_ACTING's test lays a body, bodyActingBasics.js:262-271: on his back his legs
  //  straight (lain: with the library's bent knee the shin goes down through the floor), and on every frame of the fall lifted by `crouch` over a root that stays on the ground
  //  (grounded); lying, the root itself is lifted by what is left, so he rests on the floor within 1 cm)
  const lain = p => (p.lie === 'back' ? { ...p, kneeL: 0, kneeR: 0, legL: Math.max(0, p.legL ?? 0), legR: Math.max(0, p.legR ?? 0) } : p);
  // (and, as the test's downed(): the last frame before he is flat, the body pitched short of lying with a shin 12 cm in the floor (the sweep, 11.7 s), he is laid flat that frame)
  const flatSooner = (fall, t, p) => (!p.lie && Math.abs(p.fly ?? 0) > 1.1 && fall.flat ? fall(Math.max(t + 1 / 30, fall.flat + 1e-4)) : p);
  const grounded = (fig, p, t) => { const r = play(fig, p, t); fig.updateMatrixWorld(true); const under = GY - A.lowestOf(fig); if (under > .012) { if (p.lie) { fig.position.y += under - .008; fig.updateMatrixWorld(true); } else play(fig, p, t, { crouch: (r.q.crouch ?? 0) - (under - .008) }); } return r; };
  const placeFig = (fig, p, mark, t = 0) => play(fig, { ...p, x: mark.x, z: mark.z, yaw: mark.yaw }, t);
  const L = { ground: GY, show: placeFig };
  const REST = A.addPose(A.POSES.restStand, { lean: .03, spine: .03 });
  // ---- sword-fight's helpers (clip05.js:77-98, as army-rush-battle's)
  const live = (seed, base = REST, carry = null) => A.idle(seed, { base, kinds: ['shiftFoot', 'adjust'], energy: .6, alive: 1.5, rate: .55, period: 1.1, arms: .3, ...(carry ? { carry } : {}) });
  function script(fig, t0, to, seed = 1, leads = A.SWING_LEAD) {
    const keys = []; let played = null;
    const body = () => {
      if (played) return played;
      const ph = S.phrase(fig, keys, { t0, life: S.breath(seed, .6), leads });
      const Kk = [...keys].sort((a, b) => a.f - b.f), all = []; for (let i = 1; i < Kk.length; i++) if (Kk[i].f > Kk[i - 1].f && Kk[i].pose !== Kk[i - 1].pose) all.push({ from: t0 + Kk[i - 1].f * F_, to: t0 + Kk[i].f * F_, ease: Kk[i].ease ?? 'smooth' });
      return (played = S.keepBlade(fig, ph, all));
    };
    const api = {
      key(f, p, e, name) { keys.push({ f, pose: p, ease: e, name }); return api; },
      cut(cc, f, { from, then = from, stopped = false, hold = 2, settle = 4, wind, top } = {}) { const fr_ = { ...(wind !== undefined ? { wind } : {}), ...(top !== undefined ? { top } : {}) }; keys.push(...S.blowKeys(cc, f, { from, then, stopped, hold, press: stopped ? 0 : .03, frames: { settle, ...fr_ } })); return api; },
      perf(mark) { const fw = S.footwork(fig, body(), mark, { from: t0, to }); const fn = t => { const p = fw(t); if (p.x !== undefined) return p; const m = mark(t); return { ...p, x: m.x, z: m.z, yaw: m.yaw }; }; fn.steps = fw.steps; return fn; },
    };
    return api;
  }
  const facingMarks = (kA, kB, t0) => { const pa = S.markPath(kA, { t0 }), pb = S.markPath(kB, { t0 }); return [S.markPath(kA, { t0, face: t => { const p = pb(t); return [p.x, p.z]; } }), S.markPath(kB, { t0, face: t => { const p = pa(t); return [p.x, p.z]; } })]; };
  const mk = (f, m, o = {}) => ({ f, x: m.x, z: m.z, ...(m.turn !== undefined ? { yaw: m.turn } : {}), ...o });
  const inAt = (f, m) => [mk(f - 5, m, { ease: 'smooth' }), mk(f, m)];
  const settle = build => { let m = build(null); for (let i = 0; i < 2; i++) m = build(m); return m; };

  // ---- where they are (the hall's 'qi' coordinates): the table along z at x -13.4..-11.6, z 29..35; Xander at its north end; the duke risen at its east side, the swordsman come from the south
  const DM = W2(-10.0, 31.6), KS = W2(-9.7, 34.6);
  const KK = S.swordKit(c.killer, { hand: 'R' }), cC = KK.cut('level');
  const SEES = A.addPose(REST, { lean: -.12, spine: -.06, headPitch: -.08 });   // (he has seen the blade: back on his heels)
  const m1 = settle(prev => {
    const pD = (f, p) => (prev ? prev.D(f * F_) : p);
    const s1 = S.standCut(c.killer, cC, c.duke, { on: 'body', taking: pD(f1, SEES), mark: DM, line: [0, -1], at: T1, ...L });
    const C1 = s1.attacker;
    const [mK, mD] = facingMarks([mk(0, KS), mk(f1 - 14, KS), ...inAt(f1, C1), mk(END_F, C1)], [mk(0, DM), mk(END_F, DM)], 0);
    const lK = live(3, KK.guard, 'R'), lD = live(4, REST);
    const sK = script(c.killer, 0, END + 1, 3).key(0, lK).key(f1 - 20, lK, 'smooth').cut(cC, f1, { from: KK.guard, then: cC.through, hold: 2, settle: 5, wind: 8 }).key(f1 + 16, KK.guard, 'smooth').key(END_F, live(6, KK.guard, 'R'));
    const sD = script(c.duke, 0, END + 1, 4).key(0, lD).key(f1 - 9, lD, 'smooth').key(f1 - 3, SEES, 'out', 'sees the blade').key(END_F, SEES);
    return { K: sK.perf(mK), D: sD.perf(mD), mK, mD, C1 };
  });
  const fall = S.goDown(c.duke, { kind: 'cut', on: 'body', weight: 2 }, { kind: 'back', at: T1, from: m1.D(T1), mark: m1.mD(T1), dir: [.28, -.96], ground: GY });
  const perfD = t => (t <= T1 ? m1.D(t) : fall(t));
  // Xander at the table's head, seated, leaning on it to watch, grinning (no sword: B-02)
  for (const k of ['sword', 'weapon', 'shield']) if (c.xander.props?.[k]) c.xander.props[k].visible = false;
  const XS = { ...W2(-12.5, 28.3), yaw: PI }, XLIVE = A.idle(17, { base: A.addPose(A.POSES.restStand, { lean: .12, spine: .08 }), kinds: ['glance'], energy: .35 });
  const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };

  // ---- the set: the table (a gold cloth over dark wood), Xander's chair, two cups, and the west windows' daylight (on only in the flash)
  const wd = (col, r = .8) => new T.MeshStandardMaterial({ color: col, roughness: r }), dark = wd(0x3e2818), cloth = wd(0xc8a040, .6), red = wd(0x7a1c1c, .7);
  const box = (w_, h, d, x, y, z, m, parent = set) => { const o = new T.Mesh(new T.BoxGeometry(w_, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const set = new T.Group(); scene.add(set); set.position.copy(P(-12.5, GY, 32.0)); set.rotation.y = 0;
  box(1.8, .06, 6.0, 0, .73, 0, dark); box(.7, .012, 6.0, 0, .766, 0, cloth); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(.08, .7, .08, sx * .8, .35, sz * 2.85, dark);
  const chair = new T.Group(); set.add(chair); chair.position.set(0, 0, -3.7); chair.rotation.y = PI;
  box(.62, .3, .56, 0, .15, .1, dark, chair); box(.62, .03, .56, 0, .315, .1, red, chair); box(.62, 1.1, .1, 0, .55, .38, dark, chair);
  for (const [x, z] of [[-.3, -1.9], [.5, .6]]) { const cup = new T.Mesh(new T.CylinderGeometry(.045, .035, .11, 10), wd(0xd4b050, .35)); cup.position.set(x, .83, z); cup.castShadow = true; set.add(cup); }
  set.visible = false;
  const lights = [[-9.5, 13.4, 19.8], [-9.5, 13.4, 44.2]].map(p => { const l = new T.PointLight(0xfff0d8, 38, 26, 1.5); l.position.copy(P(...p)); l.visible = false; scene.add(l); return l; });
  const sources = lights.map(l => ({ at: l.position.toArray(), kind: 'window', color: '#fff0d8', intensity: 38 }));

  function bodies(s) {
    const pk = m1.K(s); play(c.killer, pk, s);
    const pd = perfD(s); if (s > T1) grounded(c.duke, lain(flatSooner(fall, s, pd)), s); else play(c.duke, pd, s);
    act(c.xander, { ...XS, y: GY }, s, { ...upper(XLIVE(s)), sit: true, seat: GY + .5, lean: .14, spine: .06, y: GY });
  }
  const pose = t => { set.visible = true; for (const l of lights) l.visible = true; bodies(warp(t)); };
  const off = () => { set.visible = false; for (const l of lights) l.visible = false; };
  // onStruck (clip05.js:274-280, swordFightMoves.js:365-371): frameFor for the struck man's size (.72), 50 degrees round his front on the cutter's sword-shoulder side, .5 m up, fov 40, the
  // cutter inside too (the top of his head, his hips, his sword hand), a key at the wind-up and one after the contact, pushed in 4 % a second, both sharp; the fight's camera kick (impactCam)
  const IMP = [{ t: T1, weight: 3, on: 'body', finisher: true, dir: [0, -.3, -1], felt: true }];
  const top = (() => { const o = new T.Object3D(); o.position.y = .66; c.killer.head.add(o); return o; })();
  let cam0 = null;
  const lazy = t => { if (!cam0) { cam0 = framedShot({ pose, subject: c.duke, keys: [at + .05, T1 + .25].map(tt => ({ t: tt, size: .72, side: -50, x: .22, height: .5, fov: 40, also: [top, c.killer.hips ?? c.killer, c.killer.handR], weapon: .4 })) });
    console.info('murder flash lens', JSON.stringify(cam0.keys.map(q => ({ t: +q.of.toFixed(2), pos: q.c.pos.toArray().map(v => +v.toFixed(2)), size: +q.c.fit.size.toFixed(2) })))); pose(t); } return cam0; };
  const cam = twoSharp(impactCam(pushIn((t, k) => lazy(t)(t, k), { from: at, rate: .04 }), IMP, { tier: fightTier }), c.duke, c.killer);
  const beats = [
    { who: 'luvaleDuke', t: at - 1, emotion: 'smile', amount: .4, look: () => headOf(c.xander), snap: true },
    { who: 'luvaleDuke', t: T1 - .25, emotion: 'surprise', amount: .8, look: () => headOf(c.killer), blink: false },
    { who: 'luvaleDuke', t: T1 + .05, emotion: 'pain', amount: .9, blink: false },
    { who: c.killer.name, t: at - 1, emotion: 'resolve', amount: .6, look: () => headOf(c.duke), snap: true }, { who: c.killer.name, t: T1 - .15, emotion: 'fury', amount: .7, blink: false },
    { who: 'xander', t: at - .02, emotion: 'smile', amount: .75, look: () => headOf(c.duke), snap: true },
  ];
  return { len: MURDER.len, pose, off, cam, faces: ['luvaleDuke', c.killer.name, 'xander'], subject: [c.duke, c.killer], key: MURDER.key, sources, beats, opening: { luvaleDuke: 'smile', [c.killer.name]: 'resolve' }, sounds: fx => murderSounds(fx, at), T1, warp };
}
