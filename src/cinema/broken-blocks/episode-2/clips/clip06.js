import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { twoSharp, travelCam, truck } from '../../../cineShots.js';
import * as DR from '../../../cineDrum.js';
import { faceScript } from '../../../cineFaceAct.js';
import * as A from '../../../cineActing.js';
import * as R from '../../../cineRide.js';
import { createModelArmy } from '../../../cineArmy.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import { makeUnit } from '../../../cineArmyBattle.js';
import { poseFigure } from '../../../ironFigure.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as EC from '../cast.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets, F } from './clip06/sets.js';
import { E, END, FPS, FRAMES, LINES, LABELS, S, SHOTS } from './clip06/timeline.js';
import { MIX, makeSound } from './clip06/sound.js';
import { CORPS, strikesOf } from './clip06/drums.js';
import { throneFlash } from './flashes/v2/throneFlash.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 6 (I.5, "The Great Race"), the speed process, 2026-12-10. Every moment is its skill's: the riders horse-riding's (S3 the horse's size, createRideHorse at 1.68 and the donkey at .8 of it; S4 the gait the
// route's speed picks: ridePath at 15-16 m/s is the gallop of the couriers and of Jura's pair, at 1.9 m/s the walk of Luvale's column; createMount seats each rider and puts the reins in his fists; dustEvents
// at every gallop), the column army-rush-battle's (a unit marching on the road, each man at his own step, cineCrowdShots marching; the banners and the llamas' string on the same pace), the lenses camera-shots'
// (travel lenses: each keeps its place in the riders' own frame and runs with them, a fixed wide where the shot is a place; twoSharp on the pair), the faces facial-acting's (faceScript), the bodies body-acting's
// (route walks for the banner men). No arm is moved by hand: the riders' fists are on the reins (the skill's), every other arm hangs. Nothing here types an arm angle or drives a pose by a loop.
const sets = await makeSets();
const { stage, scene, atG, atL, atJ } = sets;
const { PI, sin, cos, hypot } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const EAST = -PI / 2, WEST = PI / 2;
const GY = F;

// ================================================================== the cast (cast.html's figures, made by the same calls)
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [lucian, jasper, haldor, bors, ...rest6] = await Promise.all([
  ...['lucian', 'jasper', 'haldor', 'bors'].map(id => K.makeFigure(id, { name: id })),
  ...[0, 1].map(k => copy('courier0', () => EC.courier(k), `courier${k}`)),
  ...[0, 1, 2].map(k => copy('luSwordsman0', () => EC.luSwordsman(k), `bearer${k}`)),
  ...[0, 1, 2, 3, 4].map(k => copy('luShield0', () => EC.luShield(k), `luShield${k}`)),   // (B-28: the drum corps at the gate, four drummers and their leader)
]);
const couriers = rest6.slice(0, 2), bearers = rest6.slice(2, 5), corps = rest6.slice(5), [c0, c1] = couriers;
const riders = [lucian, jasper, haldor, bors, c0, c1];
const HANDS_OFF = ['sword', 'weapon', 'bow', 'shield', 'mace', 'stick', 'staff', 'spear'];
for (const f of [...riders, ...bearers, ...corps]) for (const k of HANDS_OFF) if (f.props?.[k]) f.props[k].visible = false; // (nothing in a hand but the reins, and the banners: INVENTIONS I6-2)
bearers.forEach(b => { b.props.banner = sets.banner(b.handR); });
const cast = [...riders, ...bearers, ...corps];
const story = { id: 'broken-blocks-2-clip06', subsEndAtCut: true, title: '临淄', englishTitle: 'The Great Race', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.esc1 + 1.5, duration: END, fps: FPS, lines: LINES, labels: LABELS };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const REST = A.addPose(A.POSES.restStand, { lean: .05, spine: .05, headPitch: .03 });
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const live = (seed, energy = .05) => { const i = A.idle(seed, { base: REST, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };

// ================================================================== the horses (S3: the game's horse at 1.68; the donkey at .8 of it; the llama at its own size) and their routes (S4: the speed is the gait)
const horse = (name, coat) => { const h = R.createRideHorse({ name, coat, size: 1.68 }); scene.add(h); return h; };
const hC0 = horse('hCourier0', 'gray'), hC1 = horse('hCourier1', 'darkbrown'), hLu = horse('hLucian', 'chestnut'), hJa = horse('hJasper', 'creamy'), hHa = horse('hHaldor', 'white'), hBo = horse('hBors', 'brown');
EC.addLlama();
const donkey = EC.donkey({ name: 'donkeyJasper' }); scene.add(donkey);
const llamas = [0, 1, 2, 3, 4].map(k => { const l = R.createRideBeast({ kind: 'llama', name: `llama${k}` }); scene.add(l); return l; });
// keys [t, x, z] for points [x, z] (a place's own) ridden at one speed from t0 (the first point at t0)
const keysAt = (at, pts, v, t0) => { let t = t0; return pts.map(([x, z], i) => { if (i) t += hypot(x - pts[i - 1][0], z - pts[i - 1][1]) / v; const [wx, , wz] = at(x, GY, z); return [t, wx, wz]; }); };
const trackOf = (beast, keys, yaw0) => R.ridePath(keys, { horse: beast, groundAt: () => GY, yaw0 });

// ---- Goldport: the couriers out of the front gate (x -168, z 29..35) and apart over the sand beyond (the gate's line at E.GATE)
const GO = [[-153, 31.2], [-168, 31.2], [-186, 28.0], [-206, 18.0], [-226, 2.0], [-246, -14.0]], GS = [[-153, 33.4], [-168, 33.4], [-186, 36.8], [-206, 46.8], [-226, 62.8], [-246, 78.8]];
const pC0 = trackOf(hC0, keysAt(atG, GO, E.V_COURIER, 0), WEST), pC1 = trackOf(hC1, keysAt(atG, GS, E.V_COURIER, 0), WEST);
// ---- Luvale: the column crawls east along the highway (z -3..3); XL is the riders' line, the banner rank 7.5 m before it, the foot 8 m behind it, the llamas behind them
const XL = t => 8 + E.V_WALK * (t - S.luWide), T0L = S.drums - 1.0,   // (B-28: the column already moving under the drums shot; where it is from luWide on is unchanged)
  T1L = S.jWide + 1.5;
const lane = (dx, z) => [[XL(T0L) + dx, z], [XL(T1L) + dx, z]];
const pLu = trackOf(hLu, keysAt(atL, lane(0, -1.9), E.V_WALK, T0L), EAST), pJa = trackOf(hJa, keysAt(atL, lane(0, 0), E.V_WALK, T0L), EAST), pDo = trackOf(donkey, keysAt(atL, lane(0, 1.8), E.V_WALK, T0L), EAST);
const LL = [-22.6, -25.8, -29.0, -32.2, -35.4].map(dx => dx), pLl = llamas.map((l, i) => trackOf(l, keysAt(atL, lane(LL[i], i % 2 ? .35 : -.35), E.V_WALK, T0L), EAST));
const BZ = [-1.7, 0, 1.7], rBr = bearers.map((b, i) => { const [a, z] = keysAt(atL, lane(7.5, BZ[i]), E.V_WALK, T0L); return route([[a[0], a[1], a[2], { yaw: EAST }], z], { leg: b }); });
// ---- Jura: Haldor and Bors abreast down the gorge's road (its middle z = 6 sin(x / 30)), 1.9 m apart
const juraMid = x => 6 * sin(x / 30);
const XH = t => -88 + E.V_RACE * (t - S.jWide), RX = []; for (let x = -92; x <= 95; x += 5) RX.push(x);
const juraKeys = off => RX.map(x => { const [wx, , wz] = atJ(x, GY, juraMid(x) + off); return [S.jWide + (x - XH(S.jWide)) / E.V_RACE, wx, wz]; });
const pHa = trackOf(hHa, juraKeys(-.95), EAST), pBo = trackOf(hBo, juraKeys(.95), EAST);

// ================================================================== the riders on them (createMount: seat, reins in both fists)
let tNow = 0;
const seated = (beast, rider) => R.createMount(beast, rider, q => { const { x, z, yaw, ...rest } = q; director.act(rider, { x, z, yaw, phase: 0, stride: 0 }, tNow, rest); });
const mLu = seated(hLu, lucian), mJa = seated(hJa, jasper), mHa = seated(hHa, haldor), mBo = seated(hBo, bors), mC0 = seated(hC0, c0), mC1 = seated(hC1, c1);
const RIDES = { courier: [[mC0, pC0], [mC1, pC1]], luvale: [[mLu, pLu], [mJa, pJa]], jura: [[mHa, pHa], [mBo, pBo]] };
const BEASTS = { courier: [hC0, hC1], luvale: [hLu, hJa, donkey, ...llamas], jura: [hHa, hBo] };
// dust where each hoof lands at the gallop (S4: red clay in Jura, sand at the gate)
const dust = A.createDustInstanced(scene, { color: 0xc9b58c, max: 900, life: .9, size: 2.4 });
for (const [p, col] of [[pC0, 0xcdb88d], [pC1, 0xcdb88d], [pHa, 0xb5663a], [pBo, 0xb5663a]]) for (const e of R.dustEvents(p, { from: p.t0, to: p.t1, amount: 1 })) dust.burst({ ...e, color: col });

// ================================================================== the scene, shot by shot
const placeOf = name => (name === 'gate' || name === 'thr' || name === 'charge' || name === 'courier' ? 'courier' : name === 'drums' || name.startsWith('lu') || name.startsWith('esc') ? 'luvale' : 'jura');
const infantry = await (async () => {
  // eight Luvale men who differ (INVENTIONS I6-6): six swordsmen (each his own skin, hair, height, eyes) and two shield men in steel (shield and sword not drawn)
  const makers = [...[0].map(k => copy('luSwordsman0', () => EC.luSwordsman(k), `foot${k}`)), ...[0].map(k => copy('luShield0', () => EC.luShield(k), `foot${6 + k}`))];     // (2026-12-11, draws: one template per kind of man, as clip 12; a crowd is 100-190 draws a template)
  const templates = await Promise.all(makers), cached = new Map();
  for (const template of templates) {
  for (const k of ['shield', 'sword', 'weapon']) if (template.props?.[k]) template.props[k].visible = false;
  template.traverse(o => { if (!o.isMesh) return; const make = m => { if (!m?.isMeshStandardMaterial || m.transparent || m.alphaTest || m.emissiveMap) return m; if (!cached.has(m)) { const mat = m.clone(); mat.normalMap = mat.roughnessMap = mat.metalnessMap = null; mat.metalness = 0; mat.roughness = .82; cached.set(m, mat); } return cached.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material); });
  for (const o of Object.values(template.props)) if (o?.parent === template.handR || o?.parent === template.handL) o.visible = false;
  { const planes = []; template.traverse(o => { if (!o.isMesh || o.name || o.parent?.name === 'actingFace') return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (Math.abs(b.max.z - b.min.z) < 1e-4 && b.max.y - b.min.y > .5) planes.push(o); }); for (const o of planes.slice(1)) o.visible = false; } // (the template's two identical coplanar face planes fight in an instanced crowd, whose merged materials lose the polygon offset the cast figure's carry: the second is not drawn; INVENTIONS I6-3)
  { let k = 0; template.traverse(o => { if (o.isMesh && o.parent?.name === 'actingFace' && o.name !== 'face:brow-1' && o.name !== 'face:brow1') { o.geometry = o.geometry.clone().translate(0, 0, ++k * .004); } }); } // (each eye layer a hair ahead of the one under it, for the same reason; INVENTIONS I6-3)
  poseFigure(template, {});
  }
  const { army, meshes } = createSurfacedArmy(scene, createModelArmy, { n: 40, figures: templates.map(t => () => t), weapon: null });
  for (const mesh of meshes) mesh.frustumCulled = false;
  const unit = makeUnit({ id: 'luFoot', side: 'ally', rows: 8, cols: 4, anchor: [0, 0], facing: [1, 0], spacing: 1.16, rowGap: 1.39, jitter: .1, seed: 61 });
  return { army, unit };
})();
// ---- DRUMMING S5 (B-28, 2026-12-14): the corps at the gate, its drums on their stands (drummingMoves.js:30-31: makeDrum, the head at .86 of the drummer's height, the great drum's own measures),
//      each drummer by drummer() on his own strike list (drummingMoves.js:50; the leader's mallet as clip 13's, hands R, lift 1.5), the drums turned to face east along the road
const DRUMS = (() => {
  const tallOf = f => (f.height ?? 2.125) * (f.baseScale ?? 1) / 2.125;
  const put = (d, x, z) => { const [wx, wy, wz] = atL(x, GY, z); d.position.set(wx, wy, wz); d.rotation.y = EAST; scene.add(d); d.updateMatrixWorld(true); return d; };
  const drums = CORPS.ROW.map((dz, i) => put(DR.makeDrum({ name: 'drum' + (i + 1), radius: .5, head: .86 * tallOf(corps[i]), seed: 3 + i, shell: CORPS.SHELL[i] }), CORPS.x0, CORPS.zc + dz));
  const great = put(DR.makeDrum({ name: 'great drum', radius: .8, height: .74, head: 1.02, sides: 16, shell: '#6e2018', stud: '#d8b048', seed: 9 }), CORPS.x0, CORPS.zc);
  const players = corps.slice(0, 4).map((f, i) => DR.drummer(f, { drum: drums[i], strikes: strikesOf(i), seed: CORPS.SEEDS[i], lift: CORPS.LIFT[i] }));
  players.push(DR.drummer(corps[4], { drum: great, strikes: strikesOf(4), hands: 'R', mallet: true, lift: 1.5, seed: 7 }));
  return { all: [...drums, great], players };
})();
const [rx0, , rz0] = atL(-60, GY, 0), [rx1, , rz1] = atL(200, GY, 0), ROAD = Camera.pathOf([[rx0, rz0], [rx1, rz1]]);
const sHeadAt = t => atL(XL(t) - 8, GY, 0)[0] - rx0;
function pose(name, t) {
  tNow = t; const here = placeOf(name);
  for (const k of Object.keys(RIDES)) { const on = k === here; for (const b of BEASTS[k]) b.visible = on; if (!on) for (const [m] of RIDES[k]) m.rider.visible = false; }
  for (const [m, p] of RIDES[here]) { m.rider.visible = true; m.ride(p.at(t), { path: p }); }
  const luv = here === 'luvale';
  if (luv) {
    donkey.pose(pDo.at(t)); llamas.forEach((l, i) => l.pose(pLl[i].at(t)));
    bearers.forEach((b, i) => { b.visible = true; const w = rBr[i](t); act(b, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y: GY }, t, { y: GY }); });
    for (const p of DRUMS.players) p.play(t, (fig, r, tt, q) => director.act(fig, { phase: 0, stride: 0, ...r }, tt, q));   // (the corps, as clip13.js:118 plays its drummers)
  } else bearers.forEach(b => { b.visible = false; });
  for (const d of DRUMS.all) d.visible = luv;
  infantry.army.draw(luv ? Camera.marching(ROAD, infantry.unit, sHeadAt(t), t, { y: GY, speed: E.V_WALK, t0: T0L }).map(f => ({ ...f })) : []);
  dust.update(t);
}
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
// ---- "The throne is EMPTY!": CAMERA_SHOTS S12's flash (9 frames) of the empty throne, the cast's crown at rest on its cushion, in Goldport's own hall (this world builds it:
// buildGoldport); the place goldportThrone raised here (clip03/throne.js, places.js), the pocket kit's windows, light, sky and look (clips/flashes/v2/throneFlash.js). Its size the
// montage's medium (the throne whole), from the south-west; the crown at a head's size (a courier's head's world scale, the cast's own)
const TF = throneFlash({ scene, at: atG, shots: SHOTS, byShot: { thr: 'throne' }, lens: { thr: 'whole' }, fps: FPS, scale: c0.head.getWorldScale(new T.Vector3()).x, light: (site, t) => sets.light(site, t, 'thr') });
TF.byShot = { thr: 'throne' }; sets.sky(TF.pk.sky());
console.info('pocket windows', JSON.stringify(TF.windows.map(w => [w.name, +w.at.toFixed(3), +w.end.toFixed(3)])), 'problems', JSON.stringify(TF.problems));

// ================================================================== faces (facial-acting: the cry, the smugness, the sulk, the shout)
const actors = { courier0: c0, courier1: c1, lucian, jasper, haldor, bors, ...Object.fromEntries(corps.map(f => [f.name, f])) };
const ahead = (path, d = 14, h = 7.4) => t => { const s = path.at(t), y = s.yaw ?? 0; return V(s.x - sin(y) * d, h, s.z - cos(y) * d); };
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { courier0: 'fury', courier1: 'fury', lucian: 'smile', jasper: 'doubt', haldor: 'alarm', bors: 'resolve' },
  beats: [
    ...corps.flatMap((f, i) => DR.drumFace(f.name, strikesOf(i), { look: () => V(...atL(CORPS.x0 + 8, GY + 1.6, CORPS.zc + 3)) })),   // (the drummers' faces from their own strikes: drummingFilm.js:99)
    { who: 'courier0', t: .2, emotion: 'fury', amount: .6, look: ahead(pC0) },
    { who: 'courier1', t: .2, emotion: 'fury', amount: .6, look: ahead(pC1) },
    { who: 'lucian', t: S.esc1 - .5, emotion: 'smile', amount: .5, look: () => headOf(jasper) },
    { who: 'lucian', t: E.LU + 5.4, emotion: 'joy', amount: .45, look: () => headOf(jasper) },
    { who: 'jasper', t: S.esc1 - .5, emotion: 'doubt', amount: .55, look: ahead(pJa, 10, 7.2) },
    { who: 'jasper', t: E.LU + 6.0, emotion: 'contempt', amount: .35, look: ahead(pJa, 10, 7.2) },
    { who: 'haldor', t: S.jWide, emotion: 'alarm', amount: .55, look: ahead(pHa, 14, 7.4) },
    { who: 'haldor', t: E.BA + 2.0, emotion: 'resolve', amount: .5, look: ahead(pHa, 14, 7.4) },
    { who: 'bors', t: S.jWide, emotion: 'resolve', amount: .5, look: ahead(pBo, 14, 7.4) },
  ],
  lines: [{ ...LINES[0], to: 'courier1', emotion: 'fury', amount: .7, after: 'alarm' }, { ...LINES[1], to: 'jasper', emotion: 'smile', amount: .5, after: 'smile' }, { ...LINES[2], to: 'haldor', emotion: 'fury', amount: .5, after: 'resolve' }] });
const FACES = { thr: [], drums: corps.map(f => f.name), gate: ['courier0', 'courier1'], charge: ['courier0', 'courier1'], courier: ['courier0'], luWide: ['lucian', 'jasper'], esc1: ['lucian', 'jasper'], esc2: ['lucian', 'jasper'], jWide: [], hooves: ['bors', 'haldor'], ride1: ['haldor', 'bors'], ride2: [] };
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); }
// (the pocket kit: TF.pk.sync(t) first, every frame: the throne and its crown show in the flash's window only)
const directors = { keep: t => { TF.pk.sync(t); const n = shotAt(t).name; pose(n, t); applyFaces(t, FACES[n] ?? []); } };

// ================================================================== the lenses. The skills fix of 2026-12-14 (the user's B-21; EP/build-critic/skills-audit/group-B/AUDIT.md, clip 6; clip06/ANNOTATED_STORY.md "Round 01"):
// every riding lens is a copy of the horse-riding test's own (skillTests/horseRidingMoves.js:483-562), by its numbers, in the measures of the mount it frames (its ms(m) = R.mountMeasure(horse, rider), line 56: hY the
// rider's head over the ground); its travel lens is travelCam through the test's `beside` (line 486); the big view is CROWD_SHOTS D1's flight and crane (skillTests/crowdShotsFilm.js:348-352). No lens is typed in a place's
// coordinates. Two in focus by twoSharp, one by fewSharp; f/8-9 only on the jWide and the high view.
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k;
const heading = (p, t) => { const y = p.at(t).yaw ?? 0; return [-sin(y), -cos(y)]; };
// a rider's way over half a second (as travelCam reads it, cineShots.js:250): a lens set in his frame does not swing with each stride
const wayOf = (p, t) => { const a = p.at(t - .25), b = p.at(t + .25), d = hypot(b.x - a.x, b.z - a.z) || 1; return [(b.x - a.x) / d, (b.z - a.z) / d]; };
const pairCam = (pa, pb, [da, ds, dy], [la, ly], fov) => t => { const a = pa.at(t), b = pb.at(t), [hx, hz] = heading(pa, t), rx = -hz, rz = hx, mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
  return { pos: V(mx + hx * da + rx * ds, GY + dy, mz + hz * da + rz * ds), look: V(mx + hx * la, GY + ly, mz + hz * la), fov }; };
const ms = (h, r) => R.mountMeasure(h, r);                                                   // horseRidingMoves.js:56
const MC0 = ms(hC0, c0), MBO = ms(hBo, bors), MHA = ms(hHa, haldor), hYc = MC0.head;
const beside = (subjectAt, from, o) => travelCam(subjectAt, { ground: GY, from, gain: 0, ...o });   // horseRidingMoves.js:486
// HORSE_RIDING S5 `start` (horseRidingMoves.js:510): low beyond the line the horse starts from (here the gate's, where they burst out), 1.81 heads along his way and drawing back .29 heads a second, 1.61 heads to his
// right, looking from the line toward him (.8 of the way); then S5 `charge` (line 512): 2.45 heads ahead of him and closing .35 heads a second, .48 to his right, low, looking at him
// (the line he starts from is where he clears the gate's towers, .45 s past the gate's line: their fronts stand 3 m out from the wall's, x -171; from the gate's own line the lens stood against the north tower)
const G0 = pC0.at(E.GATE + .45), [gx, gz] = wayOf(pC0, E.GATE + .45), [grx, grz] = [-gz, gx];
const startCam = t => { const u = t - S.gate, s = pC0.at(t), a = (1.81 + .29 * u) * hYc;
  return { pos: V(G0.x + gx * a + grx * 1.61 * hYc, GY + .26 * hYc, G0.z + gz * a + grz * 1.61 * hYc), look: V(lerp(G0.x, s.x, .8) + gx * .13 * hYc, GY + .52 * hYc, lerp(G0.z, s.z, .8) + gz * .13 * hYc), fov: 40, roll: 0 }; };
const chargeCam = t => { const s = pC0.at(t), k = t - S.charge, [hx, hz] = wayOf(pC0, t), rx = -hz, rz = hx, a = (2.45 - .35 * k) * hYc;
  return { pos: V(s.x + hx * a + rx * .48 * hYc, GY + .23 * hYc, s.z + hz * a + rz * .48 * hYc), look: V(s.x, GY + .48 * hYc, s.z), fov: 36, roll: 0 }; };
// CROWD_SHOTS D1 (crowdShotsFilm.js:348-352): high and off the road, drifting round; then down to the few at the column's head with no cut. The flight's three keys are the test's (pos [60, 26, 94] -> [55, 24.5, 87] ->
// [49, 22.5, 80], look [13, 5, 14] -> [14, 4.5, 20] -> [15, 4, 27], fov 34, 1.4 s apart), each put in the column's own frame: the test's head (Tusker, x 16, z 44 + 1.5 (t - TD)) walks +z, ours (the lords' line XL) walks
// east, so its ahead is our +x and its left our -z. Its crane (craneInto, the test's 48 frames, lookFirst .25) arrives on esc1's own lens on esc1's first frame: the big view comes down into the two and the cut to esc1 is
// not seen. The high part is 2.4 s (the user: a wide short and turning; the test's 2.8 s); the lens is f/9 there and opens to the two's (twoSharp) over the crane's first half, as the test opens it to fewLens's.
const D1 = [[0, [50, 44, 26], [-30, -3, 5]], [1.4, [40.9, 39, 24.5], [-26.1, -2, 4.5]], [2.8, [31.8, 33, 22.5], [-21.2, -1, 4]]], ZH = -.95, D1_DOWN = S.luWide + 2.4;
const inCol = (t, [a, l, u]) => atL(XL(t) + a, GY + u, ZH - l);
const D1_HIGH = Camera.flight(D1.map(([dt, p, q]) => ({ t: S.luWide + dt, pos: inCol(S.luWide + dt, p), look: inCol(S.luWide + dt, q), fov: 34, roll: 0 })));
// esc2: FACIAL_ACTING S3b "he listens" (facialActingFilm.js:286: the listener's single, eye height, fov 28, in .25 m through the shot (2.7 m: at the test's 2.1 his head filled the frame),
// the speaker just out of the frame): Jasper from ahead on Lucian's side, 30 degrees off his front, at the walk. The lens rides the
// horse's track (smooth), at the height of his eyes on its first frame; it looks at his head.
const listenCam = (pa, pb, who, t0, t1, { D = 2.7, a = 30, fov = 28, push = .25 } = {}) => { let off = null, y0 = null; return t => {
  const p = pa.at(t), q = pb.at(t), [hx, hz] = heading(pa, t), rx = -hz, rz = hx, sd = Math.sign((q.x - p.x) * rx + (q.z - p.z) * rz) || 1, r = a * Math.PI / 180,
    ux = hx * Math.cos(r) + rx * sd * Math.sin(r), uz = hz * Math.cos(r) + rz * sd * Math.sin(r), k = Math.min(1, Math.max(0, (t - t0) / (t1 - t0))), d = D - push * k, e = headOf(who);
  off ??= [e.x - p.x, e.z - p.z]; y0 ??= e.y + .12;
  return { pos: V(p.x + off[0] + ux * d, y0, p.z + off[1] + uz * d), look: V(e.x, y0 - .03, e.z), fov }; }; };
const ESC1 = pairCam(pLu, pJa, [5.2, -4.4, 4.6], [-.4, 3.5], 38);
const luWideCam = (() => { const crane = Camera.craneInto(D1_HIGH, ESC1, { from: D1_DOWN, to: S.esc1 });
  return (t, k) => { const c = crane(t, k), two = twoSharp(() => c, lucian, jasper)(t, k), w = smooth(D1_DOWN, D1_DOWN + .5 * (S.esc1 - D1_DOWN), t);
    return { ...c, lens: { fstop: +Math.exp(lerp(Math.log(9), Math.log(two.lens.fstop), w)).toFixed(2), focus: two.lens.focus } }; }; })();
// the pair in Jura's gorge (12 m of flat road between steep walls: the gallop lens's 2.6 heads off would stand in the wall): ride1 is the test's `glance` (line 518) on Bors, on his right, three-quarter front, Haldor beyond
// him; ride2 the test's `ahead4` (line 530): ahead of the pair and low, closing .37 lengths a second, looking back along them
const PAIR = { at: t => { const a = pHa.at(t), b = pBo.at(t); return { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, yaw: a.yaw }; } }, Lb = MHA.length;
const ahead4 = t => { const s = PAIR.at(t), k = t - S.ride2, [hx, hz] = wayOf(PAIR, t), rx = -hz, rz = hx, a = (3.94 - .37 * k) * Lb;
  return { pos: V(s.x + hx * a + rx * .54 * Lb, GY + .33 * MHA.top, s.z + hz * a + rz * .54 * Lb), look: V(s.x - hx * 1.04 * Lb, GY + .52 * MHA.head, s.z - hz * 1.04 * Lb), fov: 44, roll: 0 }; };
const CAMS = {
  gate: startCam, thr: TF.cams.thr,
  charge: chargeCam,
  courier: beside(t => pC0.at(t), S.courier, { side: 1, dist: 2.6 * hYc, height: .37 * hYc, lookUp: .53 * hYc, fov: 33, ahead: .5 * MC0.length }),   // the test's `gallop` (line 508)
  // the corps before the host: DRUMMING S5's lens (drummingMoves.js:102: truck from [.9, 1.15, -7.1] to [.1, 1.6, 1], fov 42, across -.3, pan .4), turned into the row's own frame here
  // (its -z is our east); at most five sharp, the five of them
  drums: (() => { const tr = truck(() => ({ pos: V(...atL(CORPS.x0 + 7.1, GY + 1.15, CORPS.zc + .9)), look: V(...atL(CORPS.x0 - 1, GY + 1.6, CORPS.zc + .1)), fov: 42, roll: 0 }), { from: S.drums, across: -.3, pan: .4 });
    return (t, k) => Camera.fewSharp(tr(t, k), corps.map(headOf), { behind: 8 }); })(),
  luWide: luWideCam,
  esc1: ESC1,
  esc2: listenCam(pJa, pLu, jasper, S.esc2, S.jWide),   // (parity 2026-12-15: FACIAL S3b, was the pair from the donkey's side)
  jWide: t => { const k = Math.min(1, (t - S.jWide) / 3.5), a = pHa.at(t), b = pBo.at(t), mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, d = 14 - 4 * k, cx = mx + d, cz = atJ(0, GY, juraMid(cx - atJ(0, GY, 0)[0]))[2]; return { pos: V(cx, GY + 4.6, cz), look: V(mx, GY + 2.9, mz), fov: 48 }; },
  // hooves (B-28, OPPS-clip06 row 2): HORSE_RIDING I `hooves` as the test calls it (horseRidingMoves.js:509): on the ground beside the hooves, 1.83 tops off, .11 up, looking at .25, fov 42, 1.08 lengths
  // ahead and falling back at .3 of the gallop's speed, so the two horses hammer past the lens; on Bors's right (the open side), its distance held 1 m inside the gorge's wall (Bors rides .95 m
  // off the gorge's middle, the wall 6 m from it)
  hooves: beside(t => pBo.at(t), S.hooves, { side: 1, dist: Math.min(1.83 * MBO.top, 4.0), height: .11 * MBO.top, lookUp: .25 * MBO.top, fov: 42, ahead: 1.08 * MBO.length, gain: -.3 * R.gaitSpeed('gallop', 1.68) }),
  ride1: beside(t => pBo.at(t), S.ride1, { side: 1, dist: 2.4, height: MBO.eyes - .7, lookUp: MBO.eyes - .35, fov: 34, ahead: 3.6, aim: 1 }),
  ride2: ahead4,
};
const SUBJ = { thr: null, drums: corps, gate: [c0, c1], charge: [c0, c1], courier: [c0], luWide: [lucian, jasper], esc1: [lucian, jasper], esc2: [jasper], jWide: null, hooves: [bors, haldor], ride1: [haldor, bors], ride2: [haldor, bors] };
const SHARP = { gate: [c0, c1], charge: [c0, c1], esc1: [lucian, jasper], ride1: [bors, haldor], ride2: [haldor, bors] };
const ONE = { courier: c0, esc2: jasper };
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const c = CAMS[shot.name](t, k); if (c.lens) return c; if (ONE[shot.name]) return Camera.fewSharp(c, [headOf(ONE[shot.name])], { behind: 6 });
  const o = SHARP[shot.name] ? twoSharp(() => c, ...SHARP[shot.name])(t, k) : c; return o.lens ? o : deep(o); } }));

// ---- the light: cinematic-look's natural over the film's own light (noon; the shadow box follows the shots)
import { createLookRig } from '../../../cineLook.js';
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: TF.byShot[sh.name] ? TF.look(sh.name) : { name: 'natural', subject: SUBJ[sh.name], sources: [] } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 606, ...MIX, ...opts });
await director.mount({ shots: litShots, light: TF.pk.light((site, t) => sets.light(site, t, shotAt(t).name)), directors, soundtrack, wavBase64, reset() {} });
Object.assign(window.pilot, { solidsAllow: [], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, lucian, jasper, haldor, bors, c0, c1, bearers, pC0, pC1, pLu, pJa, pHa, pBo, pDo, XL, XH } });
