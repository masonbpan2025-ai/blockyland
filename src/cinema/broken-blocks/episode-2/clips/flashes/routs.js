import * as T from 'three';
import { travelCam } from '../../../../cineShots.js';
import { faceScript } from '../../../../cineFaceAct.js';
import * as A from '../../../../cineActing.js';
import * as Gait from '../../../../cineGait.js';
import * as R from '../../../../cineRide.js';
import * as AR from '../../../../cineArchery.js';
import { flag, EMBLEMS } from '../../../../brokenSetsGemini4.js';
import { CAST, buildEntry } from '../../castIndex.js';
import * as EC from '../../cast.js';
import * as K from '../common.js';

// THE TWO ROUTS, two flashes built once and shared (B-28, 2026-12-14; the scene-max audit's clips 18 and 21, row 1): "Two campaigns, two humiliations" (clip 18, under Bors's whisper) and
// "Two wars burned our gold and left us bruised" (clip 21, under Haldor's line) flash the same two moments, made by this one file:
//   rout  Longspoon (clips 12-16): Qi's foot in flight at the lens across the red clay, an azure banner thrown down in the mud before them. CROWD_SHOTS S6 `rushOne` by its numbers (crowdShotsFilm.js:335-336:
//         ahead of the one man on his right, 2.2 m out, 1.0 m up, looking at 1.68 m, 4.0 m ahead, giving ground 1.3 m/s slower than he comes, 36 degrees, 8 of Dutch), as clip 16's `banner` lens copies it.
//   gate  the war speedrun (clip 17 `back`, B-41): Haldor in at the gallop through Goldport's own front gate, down on the neck, Luvale's arrows in his shield and cape, the ragged remains of
//         Qi's and Sorrel's hosts on foot behind him, and nobody of Luvale's at Goldport (the war was lost at Chariot Hill, on Luvale's land). Clip 17's own lens of it (backBeside:
//         travelCam beside him on his left at 0.6 of his seated head's height, 9 m ahead, aimed at him, 34 degrees), and HORSE_RIDING S6's duck (R.duckKeys).
// CAMERA_SHOTS S12 (cameraShotsStory.js:74-77): each a flash of 9 frames, one action, ending on the cut. Where: two pockets of their own ground far out over the clip's world (200 m up, 400 m west of
// Goldport's 'qi' place, a plane larger than the fog's reach), so either clip shows them whatever its own set is. Every figure is the cast's (cast.html's calls); the clay is clip 12's colour.
const PI = Math.PI, FPS = 30, F_ = 1 / FPS, Y0 = 200, GATE_FG = 4;   // (GATE_FG: the road's top at Goldport's front gate, clip 17's FG; buildGoldport raises the same gate in every clip on the 'qi' place)
export const FLASH = 9 / FPS;
// (B-28 follow-up, 2026-12-14, the coordinator: clip 18's flashes were lit as day under the treasury's night sky; a flash must have its own sky) each pocket's own key: episode 1's LIGHT_I day
// (its sky, sun and fog) with the shadow box on the pocket, set by the clip's light() for the flash frames, and the clip's own light set again at the cut back (clip 2's flashes, the other way round)
K.SCENE_LIGHT.e2RoutFlash = { place: 'qi', focus: [-420, Y0 + 2, -60], fogNear: 160, fogFar: 600, horizon: 0xd8ecf8, shadow: 24 };   // (in this page's memory only: episode 1's file is not edited)
K.SCENE_LIGHT.e2GateFlash = { place: 'qi', focus: [-165, GATE_FG + 2, 32], fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 34 };   // (B-41: at the gate itself, clip 17's e2Gate)
export const FLASH_KEY = { fR: 'e2RoutFlash', fG: 'e2GateFlash' };
const V = (x, y, z) => new T.Vector3(x, y, z);
const sm = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };

function ground(scene, x, z, color, dark, seed) {   // a plane 1400 m across (past the fog), its own mottled texture
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = color; g.fillRect(0, 0, 256, 256);
  let s = seed; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 900; i++) { g.fillStyle = rnd() < .5 ? dark : color; g.globalAlpha = .25 + .35 * rnd(); const w = 4 + 14 * rnd(); g.fillRect(rnd() * 256, rnd() * 256, w, w * (.5 + rnd())); }
  const tex = new T.CanvasTexture(c); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(350, 350); tex.colorSpace = T.SRGBColorSpace; tex.magFilter = T.NearestFilter;
  const m = new T.Mesh(new T.PlaneGeometry(1400, 1400).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: tex, roughness: 1 })); m.position.set(x, Y0, z); m.receiveShadow = true; m.name = 'flash ground'; m.visible = false; scene.add(m); return m;
}

/** Their story sounds, for a clip's sound.js: fx(at, take, len, gain, what, extra) is the clip's own cue maker; rout, gate: the two flash shots' starts (film time). */
export const routSounds = (fx, rout, gate) => [
  fx(rout, 'sfx-c13-charge', .4, -9, 'Flash: Qi\'s foot running for their lives at Longspoon', { meaningful: true }),
  fx(gate, 'sfx-c20-hooves', .45, -8, 'Flash: Haldor\'s gallop in through the gate, on the stone road', { meaningful: true }),
  fx(gate + .05, 'sfx-c15r3-feet', .4, -12, 'Flash: the ragged remains running in behind him', { meaningful: true, offset: 1.5 }),   // (B-41, 2026-12-17: was an arrow's thud, which said someone shot at Qi's own gate; clip 17's `back` recording of the remains)
];
/** The flashes' people and horses, as cast.html builds them (made once; the clip puts `list` in its cast before its director is made). */
export async function routCast() {
  const sw = CAST.find(e => e.id === 'qiSwordsman0'), so = CAST.find(e => e.id === 'sorrelSoldier0');
  const [haldor, ...rest] = await Promise.all([K.makeFigure('haldorArmour', { name: 'haldorFlash' }), ...[0, 1, 2, 3].map(k => buildEntry({ ...sw, make: () => EC.qiSwordsman(k) }).then(r => { r.figure.name = 'qiFlee' + k; return r.figure; })),
    ...[0, 1].map(k => buildEntry({ ...so, make: () => EC.sorrelSoldier(k) }).then(r => { r.figure.name = 'sorRemFlash' + k; return r.figure; }))]);   // (B-41: Sorrel's remains for Luvale's two riders)
  const qi = rest.slice(0, 4), sor = rest.slice(4);
  for (const f of [...qi, ...sor]) for (const k of ['sword', 'weapon', 'shield']) if (f.props?.[k]) f.props[k].visible = false;   // (they threw down what they carried; the shields too: held, they went 2 cm into the forearm in the run, the grips check)
  for (const k of ['sword', 'weapon', 'bow', 'shield', 'mace', 'stick', 'staff', 'spear', 'tip', 'crop']) if (haldor.props?.[k]) haldor.props[k].visible = false;   // (as clip 17 hides them: he flees with no sword in his fist; his board is the realm shield below)
  const list = [haldor, ...qi, ...sor]; for (const f of list) f.visible = false;
  return { haldor, qi, sor, list };
}

/**
 * The two flashes. ctx: { cast (routCast's), scene, act(fig, w, t, q), place: (x, y, z) -> world [x, y, z] in 'qi' coordinates, at: { rout, gate } (each flash's shot start, film s) }
 * -> { rout, gate, all }: each { at, len, pose(t), off(), cam(t), subject: () => [Vector3], show(on) }
 */
export function routFlashes(ctx) {
  const { cast: c, scene, act, place } = ctx;
  const W = (x, z) => { const [wx, , wz] = place(x, 0, z); return [wx, wz]; };
  const out = {};
  // ---------------------------------------------------------------- rout: Longspoon, the foot in flight at the lens
  { const t0 = ctx.at.rout, [ox, oz] = W(-420, -60), gnd = ground(scene, ox, oz, '#9a4a2a', '#6e3420', 12), y = Y0;
    const holder = new T.Group(); holder.rotation.order = 'YXZ'; scene.add(holder); holder.visible = false;
    const fl = flag(holder, [0, -.3, 0], '#2a5ab0', EMBLEMS.anchor, 3.5, { w: 1.05 }); fl.name = 'anchor banner (flash)';
    // four men run east at the lens, each on his own line and pace (6.2-6.6 m/s: B-26's run), feet planted by cineGait; the lead man is the lens's
    const lines = [[0, 0, 6.4], [-2.2, 1.4, 6.6], [-3.6, -1.5, 6.2], [-5.8, .6, 6.5]];
    const ways = lines.map(([dx, dz, v]) => Gait.route([[t0 - 1.5, ox + dx - v * 1.5 - 4, oz + dz], [t0 + FLASH + 1.5, ox + dx + v * (FLASH + 1.5) - 4, oz + dz]], { leg: Gait.legOf(c.qi[0]), accel: .01 }));
    // the banner lies across the lead man's way 1.6 m ahead of where he is at the cut's middle, on his right (he leaps it as the flash ends)
    { const w = ways[0](t0 + FLASH / 2); holder.position.set(w.x + 2.6, y + .1, w.z + .9); holder.rotation.set(-(PI / 2 - .03), -PI / 2 + .9, 0); }
    const faces = faceScript({ cast: Object.fromEntries(c.qi.map((f, i) => ['q' + i, f])), duration: t0 + 2, cuts: [], opening: Object.fromEntries(c.qi.map((f, i) => ['q' + i, 'fear'])),
      beats: c.qi.map((f, i) => ({ who: 'q' + i, t: 0, emotion: 'fear', amount: .85 + .05 * i, look: () => V(ox - 40, y + 1.6, oz) })) });
    const glance = i => ({ headYaw: (i % 2 ? .9 : -.9) * (i === 0 ? 0 : 1) });   // (three look back over their shoulders; the lead man's eyes are on the way ahead)
    const lens = travelCam(t => { const w = ways[0](t); return { x: w.x, z: w.z }; }, { side: 1, dist: 2.2, height: 1.0, ground: y, lookUp: 1.68, ahead: 4.0, gain: -1.3, aim: 1, lookAhead: .4, fov: 36, tilt: 8, from: t0 });
    const show = on => { gnd.visible = on; holder.visible = on; for (const f of c.qi) f.visible = on; };
    out.rout = { at: t0, len: FLASH, show, off: () => show(false), cam: t => lens(t, 0),
      subject: () => [V(ways[0](t0).x, y + 1.6, ways[0](t0).z)],
      pose(t) { show(true); c.qi.forEach((f, i) => { const w = ways[i](t); act(f, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y }, t, { y, lean: .12, ...glance(i) }); });
        faces.apply(t, c.qi.map((f, i) => 'q' + i), { headShare: .22 }); } };
  }
  // ---------------------------------------------------------------- gate: Haldor in through Goldport's own front gate, arrows in his shield and cape, the remains on foot behind him
  // (B-41, 2026-12-17: clip 17's `back` at the gate itself, no longer a pocket of sand with two of Luvale's riders on his heels: the war was lost on Luvale's land, at Chariot Hill, and nobody
  //  of Luvale's is at Goldport. The lens is clip 17's last of it, backBeside (clip17.js:406), as he comes in past the towers' inner ends (local x -162..-159, clip 17 at 40.3-40.6): the gate's
  //  opening behind him, and through it the ragged remains of the two hosts on foot, two of Sorrel's and four of Qi's, 15-25 m back, running in for home (clip 17's remList: 3.8-5 m/s, fear),
  //  their feet planted by cineGait as the rout's are)
  { const t0 = ctx.at.gate, y = GATE_FG, V_ = 11, GZ = 32, XM = -160.5, MID = t0 + FLASH / 2;
    const hHa = EC.warhorse({ name: 'hHaldorFlash', coat: 'white' }); hHa.visible = false; scene.add(hHa);
    if (c.haldor.props?.helmet) c.haldor.props.helmet.visible = false;   // (clip 17: his helmet was flung across the hall's floor; he rides bare-headed)
    const shield = EC.realmShield(c.haldor, { plankColor: EC.QI.azure, plankDark: EC.QI.deep, trimColor: EC.QI.gold, rimEdgeColor: '#8a6a1a' });   // (clip 17's I17-3)
    const [hx0, hz] = W(XM - V_ * (MID - (t0 - 2)), GZ), [hx1] = W(XM + V_ * (t0 + 2 - MID), GZ);
    const pHa = R.ridePath([[t0 - 2, hx0, hz], [t0 + 2, hx1, hz]], { horse: hHa, groundAt: () => y, yaw0: -PI / 2 });
    const put = rider => q => { const { x, z, yaw, ...rest } = q; act(rider, { x, z, yaw, phase: 0, stride: 0, y }, tNow, rest); };
    let tNow = t0; const mHa = R.createMount(hHa, c.haldor, put(c.haldor));
    const DUCK = R.duckKeys(1, 1);
    // (the grips check: with both fists on the reins the board in his left went 11 cm into his arm and thigh as he ducked. The reins knotted, his right on the knot, and the shield arm out from his side clear of
    //  his leg: HORSE_RIDING's BOWARM, horseRidingMoves.js:212, "carried in the left hand out from his side, clear of his leg", with its hands 'knot')
    const SHIELD_OUT = { armL: [.42, -.6], elbowL: 1.0 };
    const ride = t => { tNow = t; const st = pHa.at(t); hHa.pose(st); mHa.ride(st, { hands: 'knotR', path: pHa, extra: { ...DUCK, ...SHIELD_OUT, lean: .3 + (DUCK.lean ?? 0), headPitch: (DUCK.headPitch ?? 0) - .1 } }); };
    // the remains: each on his own line in the road between the towers' line (local z 29.6-34.4) and pace, his x at the flash's middle XM + dx
    const rem = [c.qi[0], c.sor[0], c.qi[1], c.sor[1], c.qi[2], c.qi[3]];
    const lines = [[-15, 31.0, 4.6], [-17.5, 33.6, 4.2], [-19.5, 30.2, 5.0], [-21.5, 32.7, 3.8], [-23.5, 34.2, 4.4], [-25, 31.4, 4.0]];
    const ways = lines.map(([dx, z, v], i) => { const [x0, z0] = W(XM + dx - v * (MID - (t0 - 1.5)), z), [x1] = W(XM + dx + v * (t0 + FLASH + 1.5 - MID), z);
      return Gait.route([[t0 - 1.5, x0, z0], [t0 + FLASH + 1.5, x1, z0]], { leg: Gait.legOf(rem[i]), accel: .01 }); });
    const glance = i => ({ headYaw: i % 3 === 1 ? (i % 2 ? .7 : -.7) : 0 });   // (two of them look back over their shoulders at the road they fled down)
    // the arrows (clip 17's stickArrows: archery's war arrows seated IN the shield's and the cape's own boxes, carried by the part)
    const localBox = obj => { obj.updateWorldMatrix(true, true); const inv = obj.matrixWorld.clone().invert(), box = new T.Box3(); obj.traverse(m => { if (m.isMesh && m.geometry) { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld))); } }); return { min: box.min.toArray(), max: box.max.toArray() }; };
    const arrows = [];
    { ride(t0 + FLASH / 2); const cape = c.haldor.props.cape;
      const mk = (part, box, local, dir) => { const a = AR.makeWarArrow(); scene.add(a); const aimed = part.localToWorld(V(...local)), d = V(...dir).normalize(), pos = aimed.clone().addScaledVector(d, -.5); AR.seatArrow(part, { box, inset: .04 }, pos, d, { len: .98, aimed, sink: .12 }); AR.placeArrow(a, pos, d); part.attach(a); arrows.push(a); };
      const sb = localBox(shield), mid = (b, i) => (b.min[i] + b.max[i]) / 2, face = (b, i, k) => b.min[i] + (b.max[i] - b.min[i]) * k;
      if (cape) { const cb = localBox(cape); mk(cape, cb, [mid(cb, 0) - .1, face(cb, 1, .65), mid(cb, 2)], [.93, -.1, .3]); mk(cape, cb, [mid(cb, 0) + .12, face(cb, 1, .35), mid(cb, 2)], [.9, -.2, -.15]); }
      mk(shield, sb, [mid(sb, 0) - .12, mid(sb, 1) + .1, mid(sb, 2)], [.35, -.12, .9]); mk(shield, sb, [mid(sb, 0) + .1, mid(sb, 1) - .12, mid(sb, 2)], [.5, -.05, .85]); }
    const RW = Object.fromEntries(rem.map((f, i) => ['r' + i, f]));
    const faces = faceScript({ cast: { h: c.haldor, ...RW }, duration: t0 + 2, cuts: [], opening: { h: 'fear', ...Object.fromEntries(rem.map((f, i) => ['r' + i, 'fear'])) },
      beats: [{ who: 'h', t: 0, emotion: 'pain', amount: .9, look: () => V(pHa.at(t0).x + 20, y + 2, hz) }, ...rem.map((f, i) => ({ who: 'r' + i, t: 0, emotion: 'fear', amount: .8 + .03 * i, look: () => V(pHa.at(t0).x + 30, y + 1.6, hz) }))] });
    c.haldor.updateMatrixWorld(true); const HEAD_H = 3.2;
    const lens = travelCam(t => { const s = pHa.at(t); return { x: s.x, z: s.z }; }, { side: -1, dist: .6 * HEAD_H, height: .5 * HEAD_H, ground: y, lookUp: .6 * HEAD_H, fov: 34, ahead: 9, aim: 1, gain: -.5, from: t0 });
    const show = on => { shield.visible = on; for (const a of arrows) a.visible = on; for (const f of [c.haldor, hHa, ...rem]) f.visible = on; };
    out.gate = { at: t0, len: FLASH, show, off: () => show(false), cam: t => lens(t, 0), subject: () => [V(pHa.at(t0).x, y + 2.6, pHa.at(t0).z)],
      pose(t) { show(true); ride(t); rem.forEach((f, i) => { const w = ways[i](t); act(f, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y }, t, { y, lean: .1, ...glance(i) }); });
        faces.apply(t, ['h', ...Object.keys(RW)], { headShare: .22 }); } };
  }
  out.all = [out.rout, out.gate];
  out.offAll = () => { for (const f of out.all) f.off(); };
  out.offAll();
  return out;
}
