// The attack act of the camera-shots skill test (film/guides/CAMERA_SHOTS.md, section 21: "an attack among many: at most
// five in focus, the camera shows the effect"; the user, 2026-11-30). The magic-vfx test's lightning attack and its
// fireball attack, each staged again the way Tricky Trials films a blast among many (outputs/references/tricky-trials/
// frames30/, TT, read at 30 frames a second):
//   G  the lightning (TT 1:57.633-1:59.433: a low lens among about five, the thing comes down through the frame, a flash
//      from the ground, every one of them thrown out of the picture, the lens holds on the emptied floor)
//      staff    the witch alone: two turns in 24 frames, the staff raised, the burst (cineMagicFx's staff, as its test)
//      strike   a low lens among five archers who look up; the sky flickers; the lens tilts down WITH the stroke; the
//               strike at a quarter speed (the two strokes 8 film frames each, the flash on five faces); back to speed as
//               the two nearest are thrown and the next two go down; the fifth ducks out of the bottom of the frame; the
//               lens holds on the scorch, the smoke and a bow that has left a hand
//   H  the fireball (TT 1:37.733-1:41.967: the thrower alone, the lens travelling with the charge, four white frames,
//      two seconds of slow motion on ONE face in the air with the others small and soft behind, a smeared push-in back
//      to speed, his landing at full speed)
//      throw    the thrower alone: a wind-up of 9 frames, the release, the cut 4 frames after it
//      follow   the lens beside the fireball at its speed and height (claudeDirector.arrowCam on cineMagicFx.fireFlight);
//               the shield men it comes down among pass big and quick; the burst fills the frame
//      slow     56 frames at 1/16 to 1/10: the one man the blast throws TOWARD the lens, low, tilted 28 degrees, his face
//               to it, his sword and his board leaving his hands; the others behind him small and soft, thrown the other
//               way; 6 frames back to speed as he comes at the lens, smeared
//      land     he lands at full speed and slides; what he held lands beside him; the fire's column stands behind
// Every effect is the magic-vfx kit's (cineMagicFx.js: staff, bolt, fire, burn; blastThrow says who is thrown and how
// far), every body the body-acting and sword-fight kits' (act, idle, dodge, collapse, dropPath; knockdown for a man thrown
// backwards), every lens a call of the shot grammar (frameFor, timeRamp, whipSmear, arrowCam) with its own lens
// (fstopFor: how far the others are from the plane of focus decides the f-number). What this act writes itself: a man
// thrown FORWARD by a blast behind him (blown(); knockdown throws a man backwards, face to the blast), and readable(),
// which counts the figures a viewer can read in a frame.
// The scene has its own clock (timeRamp: never caught up): every body and effect is posed at clock(t); the lens, the
// faces and the cuts keep film time.
// This module knows nothing of how a figure is dressed or drawn: the film (cameraShotsFilm.js), the unit test
// (tests/cameraShotsAttack.test.js) and a browser-free study (outputs/skill-tests/camera-shots/round-04/tools/
// attack-study.mjs) all play it.
//
//   createAttack({ witch, thrower, archers: [5], shields: [5] }, { GY, pose, at, root, places }) -> { direct(t), away(), shots,
//     plan, cuts, faceBeats, faceCast, expressions, impacts, events, times, clock, set, fx, focus(t), report() }
//   witch.props.staff (userData.crystal: where its light is); thrower.props.ember (optional: what he throws, in his fist
//   until it leaves); archers[i].props.bow (in the left hand); shields[i].props.weapon / tip (right hand) and .shield
//   places (opt-in, the magic-vfx test's: its own field): { bolt: [x, z], fire: [x, z], witch: [x, z, y], thrower: [x, z] }: where the bolt
//   strikes (the archers stand round it), where the fire goes off (the shield men stand round it), where the witch stands and the height of
//   what she stands on, where the thrower stands. Every lens is placed from these. Left out: this test's own places, as they were.
import * as T from 'three';
import * as A from '../cineActing.js';
import * as S from '../cineSwordFight.js';
import { createMagicFx, blastThrow, twirlTurn, fireFlight } from '../cineMagicFx.js';
import { frameFor, timeRamp, whipSmear, impactCam, toScreen, camAxes, LETTERBOX } from '../cineCamera.js';
import { arrowCam } from '../claudeDirector.js';
import { ATTACK_FRAMES } from './cameraShotsStory.js';
import { lowestBody } from './bodyGround.js';

const PI = Math.PI, F = 1 / 30, D2R = PI / 180;
const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, smooth = (a, b, x) => ease((x - a) / (b - a));
const facing = (dx, dz) => Math.atan2(-dx, -dz);

// ------------------------------------------------------------------ the lens: how soft is a thing off the plane of focus
/** The radius (pixels of a 1080-line frame) of the blur of a point `z` m in front of a lens of field of view `fov` (degrees) focused at `d` m with f-number `fstop` (cineLens.js's optics, as cineShots.twoSharp uses them). */
export const blurAt = (fov, fstop, d, z) => { const tan = Math.tan(fov * D2R / 2); return fstop > 0 ? (12 / tan) * (540 / tan) * Math.abs(1 / d - 1 / z) / (2000 * fstop) : 0; };
/** The f-number that blurs a point `z` m off by `px` pixels of radius when the lens is focused at `d` m (a renderer's lens opens further than a film lens can: cineLook.lookLens does the same for a background). */
export const fstopFor = (fov, d, z, px, { min = .22, max = 11 } = {}) => { const tan = Math.tan(fov * D2R / 2); return clamp((12 / tan) * (540 / tan) * Math.abs(1 / d - 1 / z) / (2000 * px), min, max); };
/**
 * WHO A VIEWER CAN READ in the picture of camera c (CAMERA_SHOTS.md section 21: "a figure is in focus when a viewer can
 * read his face or his body: he is sharp, big enough and on screen"). readable(c, figs) -> [{ name, head (its width,
 * pixels of a 1080-line frame), blur (the radius its head is blurred by), in }] for the figures that are shown, whose
 * head is inside the visible picture, at least `big` (40) pixels wide (an eye is a quarter of that: under it nothing of
 * a face or a body's action is read) and blurred by less than `soft` (0.12) of its own width (an eye is a quarter of
 * the head's width: blurred over half an eye, a face is a soft shape). c.lens: { fstop, focus (a point or metres) }.
 */
export function readable(c, figs, { big = 40, soft = .12, aspect = 16 / 9, letterbox = LETTERBOX } = {}) {
  const ax = camAxes(c), tan = Math.tan(c.fov * D2R / 2), out = [];
  const d = c.lens?.focus === undefined ? null : typeof c.lens.focus === 'number' ? c.lens.focus : c.lens.focus.clone().sub(c.pos).dot(ax.fwd);
  for (const fig of figs) {
    if (!fig || fig.visible === false || !fig.head) continue;
    fig.updateMatrixWorld(true);
    const s = fig.baseScale ?? fig.scale?.x ?? 1, [hw, hh] = fig.spec?.head?.size ?? [.5, .625], p = fig.head.localToWorld(v(0, hh / 2, 0)), q = toScreen(c, p, aspect, ax);
    if (!(q.z > .2) || Math.abs(q.x) > 1 || Math.abs(q.y) > 1 - 2 * letterbox) continue;
    const head = hw * s / (2 * q.z * tan) * 1080, blur = d && c.lens?.fstop ? blurAt(c.fov, c.lens.fstop, Math.max(.2, d), q.z) : 0;
    if (head >= big && blur <= soft * head) out.push({ name: fig.name, head: +head.toFixed(1), blur: +blur.toFixed(1), z: +q.z.toFixed(2) });
  }
  return out;
}

export function createAttack(C, { GY = 3, pose, at: T0, root = null, frames: LEN = ATTACK_FRAMES, places = null } = {}) {
  const { witch: WI, thrower: TH, archers: AR, shields: SH } = C, HERO = SH[0], add = A.addPose;
  if (AR.length !== 5 || SH.length !== 5) throw new Error('cameraShotsAttack: five archers and five shield men');
  const heightOf = fig => fig.height * (fig.baseScale ?? 1);
  const play = (fig, mark, p, t, extra) => { const r = A.resolve(fig, { y: GY, ...mark }, p); pose(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
  const placed = (fig, p, t, extra) => { const r = A.resolve(fig, { y: p.y ?? GY }, p); pose(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };   // a pose that carries its own place (collapse, knockdown, blown)
  /** ... and lifted by whatever of it is under the ground on this frame (cineActing.collapse on a man struck in a wide stance: BODY_ACTING.md, Known limits). */
  // (upright: by `crouch`, so the body rises over feet that stay where they are. On its side or tipping over backwards the whole body is raised or
  //  lowered: collapse()'s 'side' rolls a wide stance's lower leg 24 cm into the ground, and its 'back' carries the heels 15 cm off it on the last frames of the tip)
  // (2026-12-16, the scout's SUNK: A.lowestOf reads the legs only. A man lying is grounded by the lowest of ANY part, his head allowed the 9 cm the rig's own lie
  //  puts under the trunk's line, as bodyActingBasics.js does: the blown leader propped on his forearms had one 15 cm in the grass.)
  const grounded = (fig, p, t) => { const r = placed(fig, p, t); if (p.airborne) return r; fig.updateMatrixWorld(true); const low = (p.lie ? Math.min(A.lowestOf(fig), lowestBody(fig, { headSink: .09 }).y) : A.lowestOf(fig)) - GY;
    if (p.lie) { if (low < -.012) placed(fig, { ...p, y: (p.y ?? GY) - low + .004 }, t); }   // (a landing's bounce is left: it is raised only)
    else if (Math.abs(p.roll ?? 0) > .3 || (p.fly && !p.lie)) { if (low < -.012 || low > .03) placed(fig, { ...p, y: (p.y ?? GY) - low + .004 }, t); }
    else if (low < -.012) placed(fig, p, t, { crouch: (r.q.crouch ?? 0) - (-low - .008) });
    return r; };
  const FACE_ARMS = { armL: [-.22, -.3], elbowL: .08, armR: [-.22, .3], elbowR: .08, twist: 0 };
  const lain = p => (p.lie === 'front' ? { ...p, ...FACE_ARMS, lean: 0, spine: 0, headPitch: 0, kneeL: Math.max(p.kneeL ?? 0, .34), kneeR: Math.max(p.kneeR ?? 0, .26) } : p.lie === 'back' ? { ...p, kneeL: 0, kneeR: 0, headPitch: Math.min(p.headPitch ?? 0, 0) } : p);   // (2026-12-16: the fall's lean, spine and nod left a head 40 cm under the ground; level, he lies on it)   // (bodyActingBasics.js: on his back his legs are straight; on his face his arms lie beside him)
  /** A collapse played: flat on the frame its last tip would stand it on its head, lain, kept on the ground. */
  // (... and a man who goes over sideways brings his legs together as he rolls: the spread of the stance he stood in would point one of them down)
  const downed = (fig, fall, s, t) => { let p = fall(s); p = lain(!p.lie && Math.abs(p.fly ?? 0) > 1.1 ? fall(Math.max(s + F, fall.flat + 1e-4)) : p);
    if (p.roll) { const e = 1 - Math.min(1, Math.abs(p.roll) / (PI / 2)); p = { ...p, legLz: (p.legLz ?? 0) * e, legRz: (p.legRz ?? 0) * e }; }
    return grounded(fig, p, t); };
  const mirror = A.mirrorPose;

  // ---------------------------------------------------------------- the cut list (film time) and the scene's clock
  const names = Object.keys(LEN), AT = {}; { let n = 0; for (const k of names) { AT[k] = T0 + n * F; n += LEN[k]; } AT.end = T0 + n * F; }
  const endOf = k => AT[names[names.indexOf(k) + 1]] ?? AT.end;
  const FS = AT.strike + 30 * F;                              // film: the bolt's first stroke, 30 frames into its shot
  const TR = AT.throw + 20 * F, FLIGHT = 30 * F, TF = TR + FLIGHT;   // film: the fire leaves his hand; it goes off
  if (Math.abs(AT.follow - (TR + 4 * F)) > 1e-6 || Math.abs(AT.slow - (TF + 4 * F)) > 1e-6) throw new Error('cameraShotsAttack: the cut list and the fire\'s flight do not agree (ATTACK_FRAMES.throw 24, follow 30)');
  // G: full speed until 6 frames before the stroke; a quarter through the sky's flicker and the bolt's first stroke (8 film frames of it, the lens still up: the
  // bolt is seen against the sky); full speed again 3 frames later, so its second stroke is a flash of 2-3 frames and the men are thrown at full speed.
  // (The first build held a quarter through both strokes with the lens down among the men: 16 of 24 frames were white.)
  // H: the burst's 4 white frames at three quarters (its 3 frames of white: the slow motion starts when they are over; begun a frame earlier, its first 16 frames were a white veil), then the cut into 56 frames at 1/16 rising to 1/10 (TT 1:39.233-1:41.267: 61 frames, almost still), and 6 frames back to speed (TT 1:41.300-.467).
  const SLOW = { strike: [AT.strike + 24 * F, AT.strike + 28 * F, FS + 8 * F, FS + 11 * F], face: [AT.slow, AT.slow + 56 * F, AT.land] };
  const clock = timeRamp([
    { t: SLOW.strike[0], rate: 1 }, { t: SLOW.strike[1], rate: .25 }, { t: SLOW.strike[2], rate: .25 }, { t: SLOW.strike[3], rate: 1 },
    { t: TF, rate: .75, cut: true }, { t: SLOW.face[0], rate: 1 / 16, cut: true }, { t: SLOW.face[1], rate: 1 / 10 }, { t: SLOW.face[2], rate: 1 },
  ]);
  // scene times of what happens
  const TW = AT.staff + 4 * F, BURST = AT.staff + 30 * F;     // the twirl starts; the staff's burst (the scene's clock is the film's until the strike)
  const TB = clock(FS), TRs = clock(TR), TFs = TRs + FLIGHT;  // the bolt; the release; the fire goes off
  const shotId = t => names.findLast(k => t >= AT[k] - 1e-9) ?? names[0];

  // ---------------------------------------------------------------- where everybody stands (the alliance faces west, Chu east; the low sun is in the south-west)
  const WEST = PI / 2, EAST = -PI / 2;
  const P = places?.bolt ?? [37, 29];                         // the bolt strikes here, among the archers
  const W0 = places?.witch ? places.witch.slice(0, 2) : [8, 24], GW = places?.witch?.[2] ?? GY, YAW_W = EAST + .4;   // the witch (GW: the height she stands at)
  const TH0 = places?.thrower ?? [13.5, 19];                  // the thrower
  const BL = places?.fire ?? [31.5, 20.1];                    // the fire goes off here, straight behind the shield men's leader: it throws him at the lens and the others, on both sides of it, away
  // (the shield men round it: this test's own places, or the same places round another field's fire)
  const SHM = places ? [[-1.5, -.1], [.7, -1.2], [1.9, 1.1], [2.7, -1.5], [3.1, 1.5]].map(([a, b]) => [BL[0] + a, BL[1] + b]) : [[30, 20], [32.2, 18.9], [33.4, 21.2], [34.2, 18.6], [34.6, 21.6]];
  const yawTo = (a, b) => facing(b[0] - a[0], b[1] - a[1]);
  const set = new T.Group(); set.name = 'attack act: what has left a hand';
  const fx = createMagicFx(root ?? set, { ground: () => GY, lights: 2 });
  const events = [], drops = [];

  // ---------------------------------------------------------------- G · the witch (magicVfxMoves.js's twirl: two turns in 24 frames, the staff across the shoulders, raised, the burst)
  const PW = A.posesFor(WI), staff = WI.props.staff;
  const STAFF_OUT = A.pointArm(WI, add(PW.heroStand, { lean: .05 }), [1, .35, .1], { side: 'R', via: 'side' }), STAFF_UP = A.pointArm(WI, add(PW.heroStand, { lean: -.12, headPitch: .25 }), [.12, 1, .2], { side: 'R', via: 'side' });
  const OTHER_OUT = A.pointArm(WI, {}, [-1, .3, .1], { side: 'L', via: 'side' });
  function witchAt(s, t = s) {
    const u = s - TW, turn = u < 0 ? 0 : twirlTurn(u), up = smooth(BURST - 7 * F, BURST - 2 * F, s), spin = u < 0 ? 0 : u * 2, held = smooth(BURST, BURST + 5 * F, s);
    const base = A.blendPose(add(STAFF_OUT, { armL: OTHER_OUT.armL, elbowL: OTHER_OUT.elbowL }), STAFF_UP, up, WI);
    // (after the burst she is thrown back a little by it and her free arm comes down: the hold goes on moving)
    play(WI, { x: W0[0], z: W0[1], yaw: YAW_W + turn, y: GW }, add(base, { lean: .06 * Math.sin(spin * 3) - .1 * held, spine: -.06 * held, headPitch: .12 * held, tilt: .08 * Math.sin(turn) * (1 - up), armL: [-.5 * held, .25 * held] }), t);
    if (staff) { staff.rotation.set(0, 0, (1 - up) * (PI / 2 + Math.sin(turn * 1.5) * .6)); staff.rotation.x = (1 - up) * .3 * Math.cos(turn); }
    for (const m of WI.userData?.eyes ?? []) if (m.material) m.material.emissiveIntensity = .7 + 2.4 * smooth(BURST - 6 * F, BURST, s);   // (her eyes come up with the burst, as the kit's glowing shots do before a release)
  }
  // the crystal's place by time, read once (the kit asks for it on every frame it glows: the witch is not posed again for it)
  const CRY = (() => { const a = TW - .5, b = BURST + 1.5, N = 120, n = Math.ceil((b - a) * N), tab = [];
    for (let i = 0; i <= n; i++) { witchAt(a + i / N); WI.updateMatrixWorld(true); tab.push((staff?.userData.crystal ?? WI.handR).getWorldPosition(v())); }
    return s => { const k = clamp((s - a) * N, 0, n - 1e-6), i = Math.floor(k); return tab[i].clone().lerp(tab[i + 1], k - i); }; })();
  const staffFx = fx.staff({ id: 'the witch\'s staff', t0: TW, burst: BURST, crystal: CRY, reach: 3.4 });

  // ---------------------------------------------------------------- G · the bolt among five archers
  const BOLT = { at: [P[0], GY, P[1]], size: .6 };            // (as a blast: thrown inside 1.56 m, knocked down inside 2.52 m, nobody beyond: cineMagicFx.blastThrow)
  const boltFx = fx.bolt({ id: 'the bolt', t: TB, at: BOLT.at, top: [P[0] + 26, GY + 40, P[1] - 9], seed: 7, flash: .15, cast: .5 });   // (it leans away from the lens: 20 m of it are inside the picture)
  const SKY = v(P[0] + 3.5, GY + 22, P[1] - 3);               // what they look up at
  const S0 = AT.strike;                                       // (before the first slow motion the scene's clock is the film's)
  /** A man a blast throws backwards: knockdown with blastThrow's numbers, from the pose and the place he stood in, turned to it as he goes, and his own way of flying (no two alike). */
  function thrown(fig, at, blast, from0, o = {}) {
    const r = blastThrow(blast, { x: from0.x, z: from0.z }, { seed: o.seed ?? 1 });
    if (r?.kind !== 'thrown') throw new Error(`cameraShotsAttack: ${fig.name} is ${r ? r.d.toFixed(2) : '?'} m from the blast: not thrown (${r?.kind ?? 'out of reach'})`);
    const fall = S.knockdown(fig, { at, from: [from0.x, from0.z], dir: r.dir, dist: r.dist, apex: r.apex, air: r.air, ground: GY, yaw: from0.yaw, from0 });
    const want = facing(-r.dir[0], -r.dir[1]); let turn = want - from0.yaw; turn = Math.atan2(Math.sin(turn), Math.cos(turn));   // (round to face the blast, the short way, while he is in the air)
    const fn = s => { const p = fall(s); if (s <= at) return p; const u = clamp((s - at) / (r.air * F)), k = smooth(0, .7, u);
      return add(p, { turn: turn * k, ...(p.airborne ? { roll: (o.roll ?? 0) * Math.sin(u * PI * .85), twist: (o.twist ?? 0) * k, ...(o.air ?? {}) } : (o.down ?? {})) }); };
    Object.assign(fn, { at, r, land: fall.land, rest: fall.rest, spot: fall.spot, kind: 'thrown' }); events.push(...fall.events);
    return fn;
  }
  const ARCH = (() => {
    const [a, b, c, d, e] = AR, Pa = AR.map(f => A.posesFor(f));
    // a: the man it strikes beside. He shades his eyes with his free hand; thrown furthest
    const UP_A = add(mirror(A.POSES.lookUp), { headPitch: -.1 });
    // b: low behind his bow, a scout; he comes half up to look
    const LOW_B = Pa[1].crouchReady, UP_B = add(LOW_B, { lean: -.26, spine: -.1, headPitch: .22, hips: [0, 0, -.22], headYaw: -.2 });
    // c: the bow hand thrown up over his head against the sky (cineActing's lookUp), a half pace back
    const UP_C = add(A.POSES.lookUp, { hips: [0, -.05, 0], lean: -.06 });
    // d: he points at the sky and shouts to the others
    const POINT_D = A.pointArm(d, add(Pa[3].heroStand, { lean: -.1, headPitch: .34, twist: .12 }), [.18, .9, .45], { side: 'R' });
    // e: the nearest to the lens: he only looks up, and ducks when it lands (cineActing.dodge's duck, his bow arm over his head)
    const BASE_E = mirror(A.POSES.restStand), UP_E = add(BASE_E, { lean: -.1, spine: -.06, headPitch: .42, headYaw: -.15 });
    const DUCK_E = add(A.dodge(e, { kind: 'duck', base: BASE_E, then: false }).pose, { headPitch: -.55, armL: [.5, 0], elbowL: .5 });
    const looks = (fig, base, upAt, up, o = {}) => A.act(fig, { base, beats: [{ name: 'he looks up', at: upAt, wind: o.wind ?? base, hit: up, anticipation: o.anticipation ?? 3, top: 0, strike: o.strike ?? 5, hold: 400, settle: 8, over: .06, then: up, show: false }, ...(o.beats ?? [])],
      life: s => (s > upAt ? { headYaw: .05 * Math.sin(s * 3.1 + (o.seed ?? 1)), spine: -.02 * Math.sin(s * 2.3 + (o.seed ?? 1) * 2) } : {}) });
    const idle = (seed, base, kinds = ['shiftFoot', 'glance']) => A.idle(seed, { base, kinds, period: 1.1, energy: .7 });
    const spec = [
      { fig: a, at: [.45, .55], yaw: WEST - .15, pre: looks(a, idle(11, Pa[0].restStand), S0 + 9 * F, UP_A, { seed: 1 }), go: 'thrown', o: { seed: 3, roll: .3, twist: .25, air: { armL: [-.4, -.3], legL: .25 } } },
      { fig: b, at: [-.3, -1.15], yaw: WEST + .45, pre: looks(b, idle(23, LOW_B, ['glance', 'adjust']), S0 + 16 * F, UP_B, { seed: 2, strike: 6 }), go: 'thrown', o: { seed: 5, roll: -.45, twist: -.3, air: { armR: [-.7, .3], elbowR: .5, kneeR: -.35, legR: .4, headPitch: .25 }, down: { armR: [.5, -.2], kneeL: .2 } } },
      { fig: c, at: [1.9, -.6], yaw: WEST + .05, pre: looks(c, idle(31, Pa[2].heroStand), S0 + 12 * F, UP_C, { seed: 3, anticipation: 4 }), go: 'back' },
      { fig: d, at: [.9, 2.2], yaw: WEST - .3, pre: looks(d, idle(43, Pa[3].heroStand, ['chinUp', 'shiftFoot']), S0 + 5 * F, POINT_D, { seed: 4, anticipation: 2, strike: 4 }), go: 'side' },
      { fig: e, at: [-2.4, -1.15], yaw: WEST + .2, go: 'duck', pre: looks(e, idle(57, BASE_E), S0 + 13 * F, UP_E, { seed: 5, beats: [{ name: 'he ducks', at: TB, answer: true, react: 3, hit: DUCK_E, hold: 400, settle: 8, then: DUCK_E, show: false }] }) },
    ];
    return spec.map(m => {
      const mark = { x: P[0] + m.at[0], z: P[1] + m.at[1], yaw: m.yaw }, r0 = A.resolve(m.fig, { ...mark, y: GY }, m.pre(TB)), from0 = { x: r0.x, z: r0.z, yaw: r0.yaw, y: GY, ...r0.q };
      const away = (() => { const dx = mark.x - P[0], dz = mark.z - P[1], n = Math.hypot(dx, dz) || 1; return [dx / n, dz / n]; })();
      let fall = null;
      if (m.go === 'thrown') fall = thrown(m.fig, TB, BOLT, from0, m.o);
      else if (m.go === 'back' || m.go === 'side') { fall = A.collapse(m.fig, { at: TB, kind: m.go, from: s => m.pre(Math.min(s, TB)), mark, dir: away, ground: GY, drop: m.go === 'back' }); events.push(...fall.events); }
      const at = (s, t = s) => { if (fall && s > TB) { if (fall.kind === 'thrown') grounded(m.fig, lain(fall(s)), t); else downed(m.fig, fall, s, t); } else play(m.fig, mark, m.pre(s), t); };
      return { ...m, mark, from0, fall, away, at, d: Math.hypot(m.at[0], m.at[1]) };
    });
  })();

  // ---------------------------------------------------------------- H · the thrower (magicVfxMoves.js's: a wind-up of 9 frames, the release, the arm straight after it)
  const PTH = A.posesFor(TH), yawTH = yawTo(TH0, BL);
  const THROW_BACK = A.pointArm(TH, add(PTH.ready, { twist: -.45, lean: -.1, hips: [0, 0, .06] }), [.4, .5, -1], { side: 'R', via: 'side' }), THROW_OUT = A.pointArm(TH, add(PTH.lunge ?? PTH.ready, { twist: .35, lean: .18 }), [.05, .25, 1], { side: 'R' });
  const throwAct = A.act(TH, { base: A.idle(17, { base: PTH.ready, kinds: ['shiftFoot', 'glance'], period: 1.1 }), beats: [
    { name: 'the fire thrown', at: TRs, wind: THROW_BACK, hit: THROW_OUT, anticipation: 9, top: 1, strike: 3, hold: 10, settle: 8, then: PTH.ready, show: false }] });
  const ember = TH.props?.ember ?? null;
  function throwerAt(s, t = s) {
    play(TH, { x: TH0[0], z: TH0[1], yaw: yawTH }, throwAct(s), t);
    for (const m of TH.userData?.eyes ?? []) if (m.material) m.material.emissiveIntensity = .8 + 2.2 * smooth(TRs - 12 * F, TRs - 3 * F, s);
  }
  const HAND = (() => { throwerAt(TRs); TH.updateMatrixWorld(true); return TH.handR.getWorldPosition(v()).toArray(); })();
  // (show, ball, cast: the kit's options for a lens close to an effect. show 0.6: the blast drawn six tenths its size: at its full size its billow reaches
  //  2-3 m from its middle and the leader, 1.5 m from it, was inside it: a yellow veil over the slow motion's first second. Its reach and who it throws are
  //  its size's, 1. ball: the fire in flight half its size beside a lens 3 m off. cast: under a fifth of its light, on a man 1.5-3 m from it: at three tenths his blue cloth was green for a second)
  const FIRE = { id: 'the fireball', t: TFs, at: [BL[0], GY, BL[1]], from: HAND, flight: FLIGHT, arc: 4.1, size: 1, show: .6, ball: .5, cast: .18 };
  const fireFx = fx.fire(FIRE), burnFx = fx.burn({ id: 'what the fire leaves burning', at: [BL[0] + .5, GY, BL[1] - .6], from: TFs + .7, until: TFs + 60, size: .7 });
  const ball = s => v(...fireFlight(FIRE, s));

  // ---------------------------------------------------------------- H · the shield men: their leader a pace ahead, the fire comes down behind him
  const BLAST = { at: [BL[0], GY, BL[1]], size: 1 };          // thrown inside 2.6 m, knocked down inside 4.2 m (cineMagicFx.BLAST_REACH)
  /**
   * A man thrown FORWARD by a blast behind him (this act's own: cineSwordFight.knockdown throws a man backwards, his face
   * to the blast). blastThrow's numbers; the middle of his body rides the arc while he tips forward about it, his arms
   * flung wide and then out ahead of him; he lands on his front, slides, and pushes himself up on his arms.
   */
  function blown(fig, at, blast, from0, { yaw = from0.yaw, eye = null, slide = .7, seed = 1 } = {}) {
    const r = blastThrow(blast, { x: from0.x, z: from0.z }, { seed });
    if (r?.kind !== 'thrown') throw new Error(`cameraShotsAttack: ${fig.name} is not inside the blast's thrown reach`);
    // eye: [ahead, to his right] (m): where the lens that films his flight stands, from where he stood: he turns to it as he goes (his face is the shot's)
    const lensAt = eye ? [from0.x + r.dir[0] * eye[0] - r.dir[1] * eye[1], from0.z + r.dir[1] * eye[0] + r.dir[0] * eye[1]] : null; if (lensAt) yaw = facing(lensAt[0] - from0.x, lensAt[1] - from0.z);
    const H = heightOf(fig), h = .52 * H, [dx, dz] = r.dir, tL = at + r.air * F, tS = tL + 9 * F, fw = [-Math.sin(yaw), -Math.cos(yaw)];
    const { x: x0, z: z0, yaw: yaw0, y: _y, ...F0 } = from0, bare = (({ ankles, crouch, ...q }) => q)(F0);
    // in the air: first thrown open (the chest out, the head up, the arms flung wide and unequal, the legs left behind), then reaching for the ground
    const OPEN = { legL: -.5, kneeL: .95, legLz: -.1, legR: .28, kneeR: .65, legRz: .12, lean: -.16, spine: -.2, twist: .22, tilt: -.08, headPitch: .4, headYaw: -.1, armR: [-.6, .7], elbowR: .3, armL: [1.5, -1.15], elbowL: .45 };
    const REACH = { legL: -.75, kneeL: 1.25, legLz: -.15, legR: -.3, kneeR: .8, legRz: .1, lean: -.05, spine: -.1, twist: .1, headPitch: .6, armR: [2.3, .5], elbowR: .35, armL: [2.0, -.75], elbowL: .5 };
    const DOWN = { lie: 'front', legL: .06, kneeL: .34, legR: -.04, kneeR: .26, armR: [2.75, .45], elbowR: .5, armL: [2.6, -.6], elbowL: .7, headPitch: .25, headYaw: .5 };
    const UP = { lie: 'front', legL: .1, kneeL: .36, legR: -.05, kneeR: .28, lean: -.4, spine: -.3, armR: [1.2, .3], elbowR: 1.2, armL: [1.3, -.35], elbowL: 1.3, headPitch: .55, headYaw: .75 };   // (pushed up on his forearms, his head up and round to the lens)
    const tip = u => lerp(.14, 1.36, u ** 1.2);
    const mid = s => { const u = clamp((s - at) / (tL - at)), g = s < tL ? r.dist * u : r.dist + slide * (1 - (1 - clamp((s - tL) / (tS - tL))) ** 2); return { u, x: x0 + dx * g, z: z0 + dz * g, y: GY + lerp(h, .17, u ** 1.7) + 4 * r.apex * u * (1 - u) }; };
    const fn = s => {
      if (s <= at) return { ...from0 };
      const m = mid(s);
      if (s < tL) { const fly = tip(m.u), k = clamp(m.u * 3.5), p = A.blendPose(A.blendPose(bare, OPEN, k, fig), REACH, smooth(.5, 1, m.u), fig), turn = Math.atan2(Math.sin(yaw - yaw0), Math.cos(yaw - yaw0)) * smooth(0, .4, m.u);
        return { ...p, x: m.x - h * Math.sin(fly) * fw[0], z: m.z - h * Math.sin(fly) * fw[1], y: m.y - h * Math.cos(fly), yaw: yaw0 + turn, fly, roll: .2 * Math.sin(m.u * PI), airborne: true }; }
      const since = (s - tL) / F, lift = smooth(14, 30, since), bounce = .05 * H * Math.exp(-since / 2.2) * Math.abs(Math.sin(since / 5 * PI));
      const p = A.blendPose(DOWN, UP, lift, fig), w = Math.sin(Math.max(0, s - tS) * 2 * PI * .8);
      return add({ ...p, lie: 'front', x: m.x - h * fw[0], z: m.z - h * fw[1], y: GY + bounce, yaw, skid: s < tS, down: true }, { spine: .03 * w * lift, headYaw: .08 * Math.sin(s * 2.1) * lift });
    };
    const hit = [x0 + dx * r.dist, z0 + dz * r.dist];
    Object.assign(fn, { at, r, land: tL, rest: tS, kind: 'blown', lensAt, yaw, spot: [x0 + dx * (r.dist + slide), z0 + dz * (r.dist + slide)], mid, events: [{ t: tL, kind: 'land', at: [hit[0], GY, hit[1]], dir: [dx, dz], strength: 1.2 }, ...[1, 2, 3].map(i => { const g = r.dist + slide * i / 4; return { t: tL + i * 3 * F, kind: 'skid', at: [x0 + dx * g, GY, z0 + dz * g], dir: [dx, dz], strength: .5 }; })] });
    events.push(...fn.events);
    return fn;
  }
  const MEN = (() => {
    const Pm = SH.map(f => A.posesFor(f)), idle = (seed, base) => A.idle(seed, { base, kinds: ['shiftFoot', 'glance'], period: 1.2, energy: .6, carry: { L: 'board' } });
    const guard = i => A.blendPose(Pm[i].ready, Pm[i].shieldBrace, [.35, .6, .2, .45, .3][i], SH[i]);
    // each takes the fire coming his own way, at his own time: the board over his head and then down under it on one knee as it passes over him (the
    // leader), down behind his board, the board up late with a step back, half turned to run, the board up and leaning away from it
    const seen = (i, when, hit, o = {}) => A.act(SH[i], { base: idle(61 + i * 7, guard(i)), beats: [{ name: 'he sees it come', at: TFs - when * F, wind: guard(i), hit, anticipation: o.anticipation ?? 3, top: 0, strike: o.strike ?? 5, hold: 400, settle: 8, over: .05, then: o.then ?? hit, show: false }, ...(o.beats ?? [])],
      life: s => ({ spine: -.02 * Math.sin(s * 3.3 + i), headYaw: .04 * Math.sin(s * 2.7 + i * 2) }) });
    const TURNED = add(Pm[3].recoil, { twist: -.5, headYaw: .6, lean: .1, armL: [.5, -.2], elbowL: .9 });
    const spec = [
      { fig: SH[0], at: SHM[0], yaw: WEST - .05, pre: seen(0, 16, Pm[0].shieldHigh, { beats: [{ name: 'under it', at: TFs - 5 * F, wind: Pm[0].shieldHigh, hit: add(Pm[0].shieldCrush, { headPitch: -.1 }), anticipation: 2, top: 0, strike: 4, hold: 400, settle: 8, show: false }] }), go: 'blown' },
      { fig: SH[1], at: SHM[1], yaw: WEST + .2, pre: seen(1, 20, Pm[1].shieldBrace, { strike: 6 }), go: 'thrown', o: { seed: 7, roll: .35, twist: .3, air: { armL: [-.5, -.4], legR: .3 } } },
      { fig: SH[2], at: SHM[2], yaw: WEST - .2, pre: seen(2, 9, add(Pm[2].shieldHigh, { hips: [0, -.1, .05], lean: -.08 }), { anticipation: 2, strike: 4 }), go: 'thrown', o: { seed: 9, roll: -.4, twist: -.25, air: { armR: [-.6, .2], elbowR: .6, kneeL: -.3, headPitch: .2 }, down: { armL: [.4, .2] } } },
      { fig: SH[3], at: SHM[3], yaw: WEST + .35, pre: seen(3, 7, TURNED, { anticipation: 2, strike: 4 }), go: 'back' },
      { fig: SH[4], at: SHM[4], yaw: WEST - .3, pre: seen(4, 13, add(Pm[4].shieldHigh, { twist: .35, lean: -.16, headYaw: .45, hips: [0, -.06, .08] }), { strike: 6 }), go: 'side' },
    ];
    return spec.map((m, i) => {
      const mark = { x: m.at[0], z: m.at[1], yaw: m.yaw }, r0 = A.resolve(m.fig, { ...mark, y: GY }, m.pre(TFs)), from0 = { x: r0.x, z: r0.z, yaw: r0.yaw, y: GY, ...r0.q };
      const away = (() => { const dx = mark.x - BL[0], dz = mark.z - BL[1], n = Math.hypot(dx, dz) || 1; return [dx / n, dz / n]; })();
      let fall;
      if (m.go === 'blown') fall = blown(m.fig, TFs, BLAST, from0, { seed: 3, eye: [3.6, .3] });
      else if (m.go === 'thrown') fall = thrown(m.fig, TFs, BLAST, from0, m.o);
      else { fall = A.collapse(m.fig, { at: TFs, kind: m.go, from: s => m.pre(Math.min(s, TFs)), mark, dir: away, ground: GY, drop: m.go === 'back' }); events.push(...fall.events); }
      const at = (s, t = s) => { if (s > TFs) { if (fall.kind === 'thrown' || fall.kind === 'blown') grounded(m.fig, fall.kind === 'thrown' ? lain(fall(s)) : fall(s), t); else downed(m.fig, fall, s, t); } else play(m.fig, mark, m.pre(s), t); };
      return { ...m, mark, from0, fall, away, at, d: Math.hypot(mark.x - BL[0], mark.z - BL[1]) };
    });
  })();
  const heroFall = MEN[0].fall, dirH = heroFall.r.dir;

  // ---------------------------------------------------------------- what leaves a hand (cineActing.dropPath; the thing itself lies in `set` afterwards)
  /** `prop` leaves `fig`'s hand at scene time `at`, goes `far` m the way `dir` says in `frames` frames, turning over `turns` times, and lies there. */
  function dropper(fig, prop, poseAt, { at, dir, frames = 12, far = 1, turns = 0, lift = 0, rest = .04, flat = false }) {
    if (!prop) return null;
    const hand = prop.parent, home = { p: prop.position.clone(), q: prop.quaternion.clone(), s: prop.scale.clone() };
    poseAt(at); fig.updateMatrixWorld(true);
    const pos = prop.getWorldPosition(v()), quat = prop.getWorldQuaternion(new T.Quaternion()), scale = prop.getWorldScale(v(1, 1, 1));
    const path = A.dropPath({ from: { pos, quat }, at, ground: GY, dir, frames, far }), n = Math.hypot(dir[0], dir[1]) || 1, axis = v(dir[1] / n, 0, -dir[0] / n), spin = new T.Quaternion();
    // flat (a board): it ends with its handle side up, its face on the ground (dropPath lays a thing's own length level: for a board that is its normal, and it stood on its edge)
    const laid = flat ? new T.Quaternion().setFromUnitVectors(v(0, 1, 0).applyQuaternion(quat), v(0, 1, 0)).multiply(quat) : null;
    const fn = s => {
      const d = s >= at ? path(s) : null;
      if (!d) { if (prop.parent !== hand) { hand.add(prop); prop.position.copy(home.p); prop.quaternion.copy(home.q); prop.scale.copy(home.s); } return; }
      if (prop.parent !== set) set.add(prop);
      const u = clamp((s - at) / (frames * F));
      prop.position.copy(d.pos); prop.position.y = Math.max(d.pos.y + lift * 4 * u * (1 - u), GY + rest);
      if (laid) prop.quaternion.copy(quat).slerp(laid, ease(u)); else prop.quaternion.copy(d.quat);
      if (turns && u < 1) prop.quaternion.premultiply(spin.setFromAxisAngle(axis, -2 * PI * turns * u));
      prop.scale.copy(scale);
    };
    Object.assign(fn, { fig, prop, at, lands: at + frames * F });
    drops.push(fn); return fn;
  }
  // the archers the bolt throws let go of their bows, and the one who goes over backwards (collapse's own release); the two others keep theirs
  for (const [i, o] of [[0, { at: TB + 2 * F, frames: 15, far: 1.5, turns: 1, lift: .5 }], [1, { at: TB + 3 * F, frames: 12, far: 1.1, turns: 1, lift: .3 }], [2, { at: ARCH[2].fall.release ?? TB + 2 * F, frames: 9, far: .5 }]])
    dropper(ARCH[i].fig, ARCH[i].fig.props?.bow, s => ARCH[i].at(s), { dir: ARCH[i].fall.r?.dir ?? ARCH[i].away, rest: .05, ...o });
  // the shield men the fire throws let go of sword and board (the leader's fly on with him and land beside him); the one who goes over backwards drops his sword
  { const right = [-dirH[1], dirH[0]];   // (his right as he faces the way he is thrown)
    dropper(HERO, HERO.props?.weapon, s => MEN[0].at(s), { at: TFs + F, dir: [dirH[0] * .5 + right[0], dirH[1] * .5 + right[1]], frames: 16, far: 1.9, turns: 1, lift: .6 });
    dropper(HERO, HERO.props?.shield, s => MEN[0].at(s), { at: TFs + F, dir: [dirH[0] * .7 - right[0], dirH[1] * .7 - right[1]], frames: 15, far: 2.6, turns: 2, lift: .2, rest: .2, flat: true });
    for (const i of [1, 2]) { dropper(SH[i], SH[i].props?.weapon, s => MEN[i].at(s), { at: TFs + 2 * F, dir: MEN[i].fall.r.dir, frames: 13, far: 1.6, turns: 1, lift: .4 }); dropper(SH[i], SH[i].props?.shield, s => MEN[i].at(s), { at: TFs + 3 * F, dir: [MEN[i].fall.r.dir[0] + (i === 1 ? .5 : -.5) * MEN[i].fall.r.dir[1], MEN[i].fall.r.dir[1] - (i === 1 ? .5 : -.5) * MEN[i].fall.r.dir[0]], frames: 14, far: 1.3, turns: 1, lift: .3, rest: .2, flat: true }); }
    dropper(SH[3], SH[3].props?.weapon, s => MEN[3].at(s), { at: MEN[3].fall.release ?? TFs + 2 * F, dir: MEN[3].away, frames: 9, far: .5 }); }

  // ---------------------------------------------------------------- the scene, by shot: only the figures a shot shows are posed
  function bodies(id, s, t = s) {
    if (id === 'staff') witchAt(s, t);
    else if (id === 'strike') for (const m of ARCH) m.at(s, t);
    else if (id === 'throw') throwerAt(s, t);
    else { if (id === 'follow' && s < TRs + 14 * F) throwerAt(s, t); for (const m of MEN) m.at(s, t); }
    for (const d of drops) d(s);
    if (ember) ember.visible = s < TRs;
  }
  // a figure's head by scene time, read once (a lens that follows a head is a pure function of time: the shot grammar reads it between frames)
  const track = (id, fig, from, to, up = .3) => { const N = 240, n = Math.max(2, Math.ceil((to - from) * N)), tab = [];
    for (let i = 0; i <= n; i++) { bodies(id, from + i / N); fig.updateMatrixWorld(true); tab.push(fig.head.localToWorld(v(0, up, 0))); }
    return s => { const k = clamp((s - from) * N, 0, n - 1e-6), i = Math.floor(k); return tab[i].clone().lerp(tab[i + 1], k - i); }; };
  const posed = (id, s, fn) => { bodies(id, s); for (const f of [WI, TH, ...AR, ...SH]) f.updateMatrixWorld(true); return fn(); };

  // ---------------------------------------------------------------- the lenses (film time; each carries its own lens: what is off its plane of focus is soft)
  const mixCam = (a, b, k) => ({ pos: a.pos.clone().lerp(b.pos, k), look: a.look.clone().lerp(b.look, k), fov: lerp(a.fov, b.fov, k), roll: lerp(a.roll ?? 0, b.roll ?? 0, k) });
  const lens = (c, focus, off, px, min = .22) => { const d = Math.max(.3, focus.clone().sub(c.pos).dot(camAxes(c).fwd)); return { ...c, lens: { fstop: +fstopFor(c.fov, d, d + off, px, { min }).toFixed(2), focus } }; };
  // G staff: from her knee, in and under as she turns (the reference's staff shot, PI 46.0-47.17: "the lens goes in and under"); the raised crystal inside the picture
  const C_W0 = posed('staff', TW + 2 * F, () => frameFor(WI, { facing: YAW_W, side: -40, size: .7, height: 'knee', fov: 38, tilt: -5, x: .08 }));
  const C_W1 = (() => { const a = YAW_W - 22 * D2R, f = [-Math.sin(a), -Math.cos(a)]; return { pos: v(W0[0] + f[0] * 3.7, GW + .32, W0[1] + f[1] * 3.7), look: v(W0[0], GW + 3.1, W0[1]), fov: 54, roll: 8 * D2R }; })();   // (from under her: her head low in the picture, the crystal 3.9 m up and its rays above it)
  const witchHead = track('staff', WI, AT.staff, AT.strike);
  const camStaff = t => { const c = mixCam(C_W0, C_W1, smooth(AT.staff + 4 * F, BURST + 2 * F, t)), push = 1 + .05 * (t - AT.staff); c.pos = c.look.clone().add(c.pos.clone().sub(c.look).divideScalar(push)); return lens(c, witchHead(t), 14, 9); };
  // G strike: low among them, looking up over their heads at the sky; down WITH the stroke (5 frames); in on the struck ground; up and over the scorch when they are gone
  const Lg = [P[0] - 4.3, P[1] + .35], FSn = (FS - AT.strike) / F;
  const headA = track('strike', AR[0], clock(AT.strike), TB);
  const camStrike = t => {
    const f = (t - AT.strike) / F, sky = smooth(FSn - 9, FSn, f), down = smooth(FSn + 5, FSn + 10, f), gone = smooth(FSn + 20, FSn + 36, f), k = f / LEN.strike;
    const pos = v(lerp(Lg[0], Lg[0] + .3, k) + .2 * gone, GY + .42 + .08 * k + 1.5 * gone, Lg[1] - .1 * k);
    const up = v(P[0] + 1.2, GY + 2.5 + 1.2 * sky, P[1] - .3), among = v(P[0] + .15, GY + 1.0, P[1] + .05), scorch = v(P[0] + .2, GY + .2, P[1]);
    const c = { pos, look: up.lerp(among, down).lerp(scorch, gone), fov: 46, roll: (6 - 9 * down + 3 * gone) * D2R };
    return lens(c, headA(Math.min(clock(t), TB)).lerp(v(P[0], GY + .6, P[1]), Math.max(down * .5, gone)), 9, 8);
  };
  // H throw: from his knee on his throwing side; the last 4 frames go with the fire
  const C_T = posed('throw', TRs - 2 * F, () => frameFor(TH, { facing: yawTH, side: 54, size: .82, height: 'knee', fov: 40, tilt: 7, x: -.15 }));
  const throwerHead = track('throw', TH, clock(AT.throw), clock(AT.follow));
  const camThrow = t => { const push = 1 + .09 * (t - AT.throw), c = { ...C_T, pos: C_T.look.clone().add(C_T.pos.clone().sub(C_T.look).divideScalar(push)), look: C_T.look.clone() }, go = smooth(TR, TR + 4 * F, t);
    c.look.lerp(ball(clock(t)), .7 * go); return lens(c, throwerHead(clock(t)), 12, 8); };
  // H follow: beside the fireball at its speed and height, on its south side (the camp and the trees stream past behind it); it stops with the burst and goes in on it
  const SIDE = arrowCam(t => ball(Math.min(clock(t), TFs - F / 4)), t => { const s = Math.min(clock(t), TFs - F), d = ball(s + F / 2).sub(ball(s - F / 2)); d.y *= .25; return d; }, { mode: 'side', dist: 3.1, up: .3, fov: 46 });
  const camFollow = t => { const c = SIDE(Math.min(t, TF)), burst = smooth(TF, TF + 4 * F, t); c.pos = c.pos.clone().lerp(c.look, .22 * burst); c.roll = -5 * D2R;
    return lens(c, ball(Math.min(clock(t), TFs)), 5, 5); };
  // H slow: low, ahead of where the blast throws him, on his sword side; rolled 28 degrees; it creeps in on film time and he comes at it; the last 6 frames it rushes in on his face
  const LEFT_H = [dirH[1], -dirH[0]], RIGHT_H = [-dirH[1], dirH[0]];   // (his left and his right as he faces the way he is thrown)
  const Lh = heroFall.lensAt;
  const heroHead = track('slow', HERO, TFs - 2 * F, clock(AT.end) + .2, .22);
  const camSlow = t => {
    const s = clock(t), head = heroHead(s), k = (t - AT.slow) / (SLOW.face[1] - AT.slow), rush = clamp((t - SLOW.face[1]) / (AT.land - SLOW.face[1])) ** 2;
    const from = v(Lh[0], GY + .6, Lh[1]), pos = from.lerp(head, .1 * clamp(k) + .5 * rush);
    // (the lens looks below his head, so the fire and the others are in the picture under him: by a drop that shrinks as he nears, 0.62 m at 3.3 m,
    //  so his head keeps its height in the picture; a fixed drop let it climb out of the top before the rush-in)
    const drop = .62 * Math.min(1, pos.distanceTo(head) / 3.3) * (1 - smooth(SLOW.face[1], AT.land - F, t));
    return lens({ pos, look: head.clone().add(v(0, -drop, 0)), fov: 56, roll: -(28 - 5 * clamp(k)) * D2R }, head, 2.4, 12, .15);
  };
  // H land: from the ground beside where he comes down, the fire behind him; the lens kicked as he lands
  const SPOT = heroFall.spot, LAND_F = clock.film(heroFall.land);
  const Ld = [SPOT[0] + dirH[0] * .9 + LEFT_H[0] * 3.3, SPOT[1] + dirH[1] * .9 + LEFT_H[1] * 3.3];
  const camLand0 = t => { const s = clock(t), head = heroHead(s), k = (t - AT.land) / (AT.end - AT.land);
    const pos = v(Ld[0] - .5 * dirH[0] * k, GY + .28 + .12 * k, Ld[1] - .5 * dirH[1] * k), look = v(SPOT[0] - dirH[0] * .9, GY + .55, SPOT[1] - dirH[1] * .9).lerp(v(BL[0], GY + 1.2, BL[1]), .3).lerp(head, .35);
    return lens({ pos, look, fov: 46, roll: (-6 + 3 * k) * D2R }, head, 4.5, 11); };
  const impacts = [
    { t: FS, weight: 3, at: [P[0], GY + .5, P[1]], dir: [0, -1, 0], by: 'the bolt', to: ARCH[0].fig.name, res: 'launch', felt: true, stop: 0 },
    { t: LAND_F, weight: 3, at: [SPOT[0], GY + .2, SPOT[1]], dir: [dirH[0] * .5, -1, dirH[1] * .5], by: 'the fire', to: HERO.name, res: 'launch', felt: true, stop: 0 },
  ];
  const cams = { staff: camStaff, strike: impactCam(camStrike, [impacts[0]]), throw: camThrow, follow: camFollow, slow: camSlow, land: impactCam(camLand0, [impacts[1]]) };
  const NAME = { staff: 'G: the witch\'s staff', strike: 'G: lightning among the archers', throw: 'H: fire thrown', follow: 'H: with the fireball', slow: 'H: one face, in slow motion', land: 'H: the landing' };
  const SUBJ = { staff: WI, strike: [AR[0], AR[1], AR[2], AR[3]], throw: TH, follow: HERO, slow: HERO, land: HERO };
  const SMEAR = { strike: whipSmear(camStrike, { from: FS + 5 * F, to: FS + 10 * F }), slow: whipSmear(camSlow, { from: SLOW.face[1], to: AT.land - F, flow: .6 }) };
  const shots = names.map(k => ({ at: AT[k], id: k, scene: 'attack', name: NAME[k], cam: cams[k], look: 'natural', subject: SUBJ[k],
    lookMore: { sources: fx.sourcesIn(clock(AT[k]), clock(endOf(k))) }, ...(SMEAR[k] ? { smear: SMEAR[k] } : {}) }));
  // what the camera check holds each shot to (auditCamera's plan): each states its own size and lens; a man thrown out of the picture is the shot
  const free = (subject, o = {}) => ({ kind: 'free', subject, size: [.2, 2.6], lens: [0, 2.6], ...o });
  const plan = { [NAME.staff]: free(WI), [NAME.strike]: free(AR[0], { whip: true, lets: ['face-out', 'head-hidden', 'crown', 'out'] }), [NAME.throw]: free(TH), [NAME.follow]: free(HERO, { lets: ['face-out', 'head-hidden', 'crown', 'out'] }),
    [NAME.slow]: free(HERO, { whip: true, lets: ['crown', 'out'] }), [NAME.land]: free(HERO, { lets: ['face-out', 'head-hidden', 'crown', 'out'] }) };

  // ---------------------------------------------------------------- the faces (film time): what each man the lens can read feels, and when (FACIAL_ACTING.md)
  // No two change on one frame; a jolt (alarm, fear, surprise: its mouth leads its beat by 4 frames) is never placed where it would show before the effect it answers.
  const [a, b, c, d, e] = AR.map(f => f.name), hero = HERO.name, WESTP = v(P[0] - 30, GY + 2.5, P[1] - 4);
  const faceCast = Object.fromEntries([...AR, HERO].map(f => [f.name, f]));
  const faceBeats = [
    // G: they have seen the staff's burst (the cut is on it): one after another they look up, and the bolt takes each his own way
    { t: S0, who: a, emotion: 'notice', look: WESTP, snap: true }, { t: S0 + 11 * F, who: a, emotion: 'alarm', look: SKY }, { t: FS + 2 * F, who: a, emotion: 'pain', look: null },
    { t: S0, who: b, emotion: 'resolve', look: WESTP, snap: true }, { t: S0 + 17 * F, who: b, emotion: 'notice', look: SKY, blink: false }, { t: FS + 6 * F, who: b, emotion: 'pain', look: null },
    { t: S0, who: c, emotion: 'listening', look: WESTP, snap: true }, { t: S0 + 14 * F, who: c, emotion: 'notice', look: SKY, blink: false }, { t: FS + 10 * F, who: c, emotion: 'fear', look: null },
    { t: S0, who: d, emotion: 'resolve', look: SKY, snap: true }, { t: S0 + 8 * F, who: d, emotion: 'shout', look: SKY, blink: false }, { t: FS + 14 * F, who: d, emotion: 'surprise', look: null },
    { t: S0, who: e, emotion: 'calm', look: WESTP, snap: true }, { t: S0 + 20 * F, who: e, emotion: 'notice', look: SKY, blink: false }, { t: FS + 5 * F, who: e, emotion: 'fear', look: null },
    // H: the leader watches it come; in the slow motion his shock is already there and goes to fear slowly (a face in slow motion changes slowly); the landing hurts
    { t: AT.follow, who: hero, emotion: 'alarm', look: s => ball(clock(s)), snap: true },   // (no change of face inside the follow shot: he is small and soft in it; his eyes and his head go with the fire)
    { t: AT.slow, who: hero, emotion: 'alarm', look: null, snap: true }, { t: AT.slow + 20 * F, who: hero, emotion: 'fear', tempo: 3.5, blink: false, eyes: [.35, -.2] },
    { t: AT.land, who: hero, emotion: 'fear', snap: true }, { t: LAND_F + 2 * F, who: hero, emotion: 'pain', blink: false }, { t: LAND_F + 30 * F, who: hero, emotion: 'groggy', blink: false },
  ];
  // the men who are never sharp wear the director's own faces, changed in 3 frames (a claudeFace expression each)
  const expressions = [
    [WI.name, [[0, 'fierce']]], [TH.name, [[0, 'fierce']]],
    ...[1, 2, 3, 4].map(i => [SH[i].name, [[0, 'stern'], [clock.film(TFs) - (20 - i * 3) * F, 'dread'], [clock.film(TFs) + (1 + i) * F, 'shock'], [clock.film(TFs) + 14 * F + i * 3 * F, 'pained']]]),
  ];

  // ---------------------------------------------------------------- playing it
  const camAt = t => { const id = shotId(t); return cams[id](t, (t - AT[id]) / (endOf(id) - AT[id])); };
  function direct(t) { const id = shotId(t), s = clock(t); bodies(id, s, t); fx.update(s, { position: camAt(t).pos }); }
  /** Outside the act: everything is back in its hand and no effect is drawn. */
  function away() { for (const d of drops) d(-1e9); fx.hide(); if (ember) ember.visible = true; }
  /** The figures a viewer can read on the frame at film time t (after direct(t)): readable() with the shot's own lens. */
  const everyone = [WI, TH, ...AR, ...SH];
  const focus = t => readable(camAt(t), everyone);
  /** The frames of each effect in which the picture is its flash (the burst's white: nobody is read in it). */
  const flash = [[FS, clock.film(TB + 2 * F)], [clock.film(TB + 3 * F), clock.film(TB + 5 * F)], [TF, AT.slow]];
  const times = { AT, FS, TR, TF, TW, BURST, TB, TRs, TFs, LAND_F, SLOW, P, BL, heroLand: heroFall.land, heroRest: heroFall.rest, flash, end: AT.end };
  function report() {
    const out = [], say = x => out.push(x);
    say(`the attack act: ${T0.toFixed(3)} to ${AT.end.toFixed(3)} s; the scene's clock is ${(AT.end - clock(AT.end)).toFixed(2)} s behind the film at its end`);
    for (const k of names) say(`  ${AT[k].toFixed(3)}  ${k.padEnd(7)} ${NAME[k]}  (scene ${clock(AT[k]).toFixed(3)}-${clock(endOf(k)).toFixed(3)})`);
    say(`the bolt: film ${FS.toFixed(3)}, scene ${TB.toFixed(3)}; the fire: thrown film ${TR.toFixed(3)}, goes off film ${TF.toFixed(3)} (scene ${TFs.toFixed(3)}); he lands film ${LAND_F.toFixed(3)}`);
    for (const m of ARCH) say(`  archer ${m.fig.name}: ${m.d.toFixed(2)} m from the bolt: ${m.go}${m.fall?.r ? ` (${m.fall.r.dist.toFixed(2)} m, ${m.fall.r.apex.toFixed(2)} m up, ${m.fall.r.air} frames in the air)` : ''}`);
    for (const m of MEN) say(`  shield man ${m.fig.name}: ${m.d.toFixed(2)} m from the fire: ${m.go}${m.fall?.r ? ` (${m.fall.r.dist.toFixed(2)} m, ${m.fall.r.apex.toFixed(2)} m up, ${m.fall.r.air} frames in the air)` : ''}`);
    // who can be read, on every frame of every shot
    for (const k of names) { let most = 0, who = new Set(), hist = {};
      for (let t = AT[k]; t < endOf(k) - 1e-6; t += F) { if (flash.some(([x, y]) => t >= x - 1e-6 && t < y - 1e-6)) continue; direct(t); const r = focus(t); most = Math.max(most, r.length); for (const q of r) who.add(q.name); hist[r.length] = (hist[r.length] ?? 0) + 1; }
      say(`  in focus, ${k}: at most ${most} on a frame (${Object.entries(hist).map(([n, c]) => `${n}: ${c} fr`).join(', ')}); ever: ${[...who].join(', ') || 'nobody'}`); }
    away(); return out;
  }
  return { direct, away, shots, cams, plan, cuts: names.map(k => AT[k]), faceBeats, faceCast, expressions, impacts, events, times, clock, set, fx, effects: { staffFx, boltFx, fireFx, burnFx }, focus, bodies, camAt, archers: ARCH, men: MEN, drops, report, cast: everyone };
}
