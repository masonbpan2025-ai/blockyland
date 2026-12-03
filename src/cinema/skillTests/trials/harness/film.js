// BUILD_TRIALS harness: everything a shot of the benchmark reel needs but no shot decides (film/guides/tests/BUILD_TRIALS/
// PLAN.md section 3, HARNESS_API.md). Forked from the Fable build of the same plan (src/cinema/skillTests/hammerAnvilFilm.js,
// left as it stands): the snow field at Yan, the cast with acting faces, the horses' table, the battle played forward once
// (hammerAnvilPlan.js), its copies drawn as a soft band (by kind, culled, baked strides for the riders), the look rig
// (`natural`, the plan's low winter sun), the face script built from the shot modules' beats, the shafts in the sky, the
// pool of full mounts, compactCast. NONE of the Fable film's set pieces, lenses or stagings is here: each shot module of an
// arm (src/cinema/skillTests/trials/<arm>/shots/Rnn.js) brings its own.
//   runReel({ arm, shots: [R01, ..., R12] })   called by the arm's reel.js (made by tools/new-arm.mjs)
import * as T from 'three';
import { BLOCKS as B } from '../../../../blocks.js';
import { REEL, REEL_END, FPS, reelAt, clockOf, tauOf } from './reel.js';
import { GY, v, clamp, lerp, smooth, PT, FIELD, QI_INF, RD_INF, QI_ARCH, QI_CAV, BANDS, HALDOR_KEYS, haldorAt, MEASURE, EAST, D2R, makeBattle, PLAN_IDS, RECIPES } from './recipes.js';
import { createRiders } from '../../hammerAnvilRiders.js';
import { buildCast, tame, downOf } from './cast.js';
import { closestOnSegments, createSparks } from './sparks.js';
import { holderVolumes, propDepth, heldClashes } from '../../../cineBodies.js';
import { cutPoses } from '../../hammerAnvilJoust.js';
import { fewLensOf, keepOut, focusOf } from '../../hammerAnvilFocus.js';
import * as SET from '../../hammerAnvilSet.js';
import * as S from '../../../cineSwordFight.js';
import * as AR from '../../../cineArchery.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook } from '../../../claudeStage.js';
import { createDirector } from '../../../claudeDirector.js';
import * as IF from '../../../ironFigure.js';
import { CAST_KIT, FACE_STYLE, bow as castBow, villagerFace } from '../../../brokenCastGemini4.js';
import { haldor as haldorFig, mountainRaider } from '../../../brokenCastEp2.js';
import { createMinecraftSword, createMinecraftShield } from '../../../minecraftWeapons.js';
import { watchLayers } from '../../../../outfitLayers.js';
import { createLookRig } from '../../../cineLook.js';
import { replacePaintedFace, faceScript } from '../../../cineFaceAct.js';
import * as SF from '../../../cineFigureSurface.js';
import { createEpicSound } from '../../../epicSound.js';
import { wavBase64 } from '../../../claudeSound.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { createModelArmy, crowdFigures } from '../../../cineArmy.js';
import { modelCrowd } from '../../../cineCrowd.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import * as CAM from '../../../cineCamera.js';
import * as SH from '../../../cineShots.js';
import * as A from '../../../cineActing.js';
import * as R from '../../../cineRide.js';
import * as AB from '../../../cineArmyBattle.js';
import * as CS from '../../../cineCrowdShots.js';
import { route } from '../../../cineGait.js';

const { person, SKIN } = CAST_KIT;
const PI = Math.PI, F = 1 / FPS;
const hash01 = (s, k) => { let h = 2166136261 ^ k; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };

export async function runReel({ arm, shots: modules }) {
  const PARAMS = new URLSearchParams(location.search);
  const ERRORS = []; window.__trialErrors = ERRORS;
  const REPORT = { arm, lines: [] }; window.__trialReport = REPORT;
  const fail = (where, e) => { const msg = `${where}: ${e?.message ?? e}`; if (!ERRORS.includes(msg)) { ERRORS.push(msg); console.error(`[trial ${arm}] ${msg}`, e); } };
  const SHOTS = REEL.map(r => { const mod = modules.find(m => m?.id === r.id) ?? { id: r.id, figs: [], big: true, cam: null, pose() {} }; return { ...r, mod, clock: clockOf(r), st: null, cam: null, keep: new Set(), figs: [...(mod.figs ?? [])] }; });
  const story = { id: `skilltest-trial-${arm}`, title: `BUILD_TRIALS · ${arm}`, englishTitle: `BUILD TRIALS · ${arm.toUpperCase()}`, tagline: 'The Hammer and Anvil · the benchmark reel', brand: 'BLOCKYLAND PICTURES  ·  BUILD TRIALS', duration: REEL_END, fps: FPS, posterTime: 1.0, noTitle: true, noEndCard: true, fadeIn: 0, fadeOut: 0, audioDir: null, lens: { fstop: 5.6 }, lines: [],
    labels: SHOTS.map(s => ({ from: s.at + .02, to: s.end - .02, text: s.name })), moral: { zh: '', en: '' }, plan: PT };

  // ------------------------------------------------------------------ the battle, played once (the plan's 2.3); HIDDEN grows as shots leave copies out
  const t0Battle = performance.now();
  const HIDDEN = [];
  const BATTLE = makeBattle(HIDDEN);
  const battleMs = Math.round(performance.now() - t0Battle);

  // ------------------------------------------------------------------ the set: open snow at dawn (hammerAnvilSet.js), the light (the plan's 2.2)
  const stage = await createStage({ seed: 4417, chunks: 6, cine: true });
  const { scene, put } = stage;
  const groundAt = () => GY;
  Object.assign(stage, addSkyAndHorizon(stage, []), { groundAt });
  stage.clouds.visible = false; stage.groundPlane.material.color.set(0xe9ecf2);
  const FAR = SET.buildFarLand(stage, { GY });
  const TRODDEN = SET.createTrodden(scene, BATTLE, { GY, end: PT.end }), SNOWFALL = SET.createSnowfall(scene);
  function standard(x, z, c, h = 8) { for (let y = GY; y < GY + h; y++) put(x, y, z, B.SPRUCE_LOG); for (let y = GY + h - 3; y < GY + h; y++) { put(x + 1, y, z, c); put(x + 2, y, z, c); } }
  const SUN = { dir: [.19, .38, .90], color: '#ffd0a8', intensity: 2.7 };
  applyLook(stage, { sun: SUN.dir, sunColor: 0xffd0a8, sunI: 2.7, hemiSky: 0xb8c8f0, hemiGround: 0xc8c4c8, hemiI: 1.25, top: 0x6a7ec8, horizon: 0xf2c8c0, glow: 0xffd8b8, fog: 0xe8d8e0, exposure: .95, hills: 0xd8dee8, focus: [0, 3, 0] });
  const rig = createLookRig(stage, { default: 'natural' });
  // v2: a close shot's subject is every one of its few in the picture (v1: only figs[0], so the key's side and the exposure
  // were set for one face), and its fill is the snow's bounce (2.0, natural's dusk fill 0.65; 1.2 in v2check's cycle 2 lifted a shaded face by 1 of 255): v1's faces in the shade of a
  // horse, a helmet or the low sun read black (R02, R08, R10, R12: 41 face-dark breaks).
  const LOOK = (subject, sh) => ({ name: 'natural', time: 'dusk', sun: SUN, subject, ...(sh.mod.big ? {} : { side: 'face', expose: true, fill: { intensity: 2.0 } }), ...(sh.mod.look ?? {}) });

  // ------------------------------------------------------------------ the cast (HARNESS_API.md section 3): harness/cast.js (v2: shared with tools/probe-cast.mjs)
  const CASTB = await buildCast(), { CAST, HORSE, POOLS, TPL, ARMY_TEMPLATES, HORSES } = CASTB, haldor = CAST.HALDOR; window.__armyTemplates = ARMY_TEMPLATES;
  scene.add(haldor);
  const RIDER_UNITS = { qiRiders: [...QI_CAV, 'qiChamp', 'qiChase'], rdRiders: ['rdCav', 'rdChamp'] };
  const COAT_OF = new Map(), COAT_K = new Map(); for (const side of ['qiRiders', 'rdRiders']) BATTLE.men.filter(m => RIDER_UNITS[side].includes(m.unit)).forEach((m, k) => { const ci = k % HORSES[side].coats.length; COAT_K.set(m.id, ci); COAT_OF.set(m.id, { coat: HORSES[side].coats[ci], marking: ci % 2 }); });
  const ALL_HORSES = CASTB.ALL_HORSES;
  const ALL_FIGS = Object.values(CAST);
  for (const f of ALL_FIGS) { f.visible = false; if (!f.parent) scene.add(f); }
  for (const h of ALL_HORSES) { h.visible = false; scene.add(h); }
  const NAME_OF = new Map(Object.entries(CAST).map(([n, f]) => [f, n]));
  window.__heldTemplates = Object.entries(TPL).map(([name, fig]) => ({ name, fig }));   // (check-film-grips reads a crowd by its templates)
  const D0 = await createDirector({ story, stage, cast: ALL_FIGS, audioDir: null });

  // ------------------------------------------------------------------ the copies (the Fable build's): foot by kind, riders on baked strides, culled by the lens
  const units = Object.fromEntries(BATTLE.units.map(u => [u.id, u])), sizeOf = u => units[u].slots.length;
  const CULL = {};
  function noted(key, make) { const before = new Set(scene.children), out = make(); CULL[key] = { meshes: scene.children.filter(o => !before.has(o) && o.isInstancedMesh), pts: [] }; SF.floorMaterials(CULL[key].meshes); for (const m of CULL[key].meshes) tame(m); return out; }
  function cullAll(pad = 3) { for (const c of Object.values(CULL)) { let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const [x, z] of c.pts) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    const any = c.pts.length > 0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, r = Math.hypot(x1 - x0, z1 - z0) / 2 + pad; for (const m of c.meshes) { m.visible = any && m.count > 0; if (!any) continue; m.frustumCulled = true; (m.boundingSphere ??= new T.Sphere()).center.set(cx, GY + 1, cz); m.boundingSphere.radius = r; } c.pts.length = 0; } }
  const FOOT_KINDS = { qiFoot: [...QI_INF, 'qiSkirm'], qiArch: [...QI_ARCH], rdFoot: [...RD_INF, 'rdSkirm'] };
  const kindSize = k => FOOT_KINDS[k].reduce((a, u) => a + sizeOf(u), 0), EXPR = { faceSets: EXPRESSIONS, expressions: ['shock', 'angry', 'grim', 'pain'] };
  const ARMIES = {
    qiFoot: noted('qiFoot', () => createModelArmy(scene, { n: kindSize('qiFoot'), figure: () => TPL.qiFoot, weapon: 'sword', ...EXPR })),
    qiArch: noted('qiArch', () => createModelArmy(scene, { n: kindSize('qiArch'), figure: () => TPL.qiArcher, weapon: 'bow', ...EXPR })),
    rdFoot: noted('rdFoot', () => createModelArmy(scene, { n: kindSize('rdFoot'), figure: () => TPL.rdFoot, weapon: 'sword', ...EXPR })),
    qiRiderDown: noted('qiRiderDown', () => createModelArmy(scene, { n: RIDER_UNITS.qiRiders.reduce((a, u) => a + sizeOf(u), 0), figure: () => TPL.qiRiderDown, weapon: 'sword', ...EXPR })),
    rdRiderDown: noted('rdRiderDown', () => createModelArmy(scene, { n: RIDER_UNITS.rdRiders.reduce((a, u) => a + sizeOf(u), 0), figure: () => TPL.rdRiderDown, weapon: 'sword', ...EXPR })),
  };
  window.__armies = Object.entries(ARMIES).map(([k, a]) => ({ weapon: k === 'qiArch' ? 'bow' : 'sword', kind: 'foot', army: a }));
  const HORSE_SEGS = h => ({ body: h.body, neck: h.neck, skull: h.skull, tail: h.tail[0], ...Object.fromEntries(h.limbs.flatMap((L, i) => [[`leg${i}`, L.g], [`low${i}`, L.low], [`hoof${i}`, L.hoof]])) });
  const RIDER_SEGS = ['hips', 'torso', 'pelvis', 'chest', 'head', 'armL', 'foreL', 'handL', 'fistL', 'armR', 'foreR', 'handR', 'fistR', 'legL', 'shinL', 'legR', 'shinR'];
  function bakeStride(horse, rider, gait, { n = 48 } = {}) {
    const v0 = R.gaitSpeed(gait, horse.size), Ts = R.strideTime(v0, horse.size), L = v0 * 6, path = R.ridePath([[0, 0, 0], [6, L, 0]], { groundAt: () => 0, horse });
    const mount = R.createMount(horse, rider, q => { const { x, z, yaw, ...rest } = q; D0.act(rider, { x, z, yaw, phase: 0, stride: 0 }, 0, rest); });
    const hs = HORSE_SEGS(horse), hk = Object.keys(hs), rk = RIDER_SEGS.filter(k => rider[k]), out = { gait, v: v0, T: Ts, len: v0 * Ts, n, horse: [], rider: [], hk, rk }, inv = new T.Matrix4(), m = new T.Matrix4();
    for (let i = 0; i < n; i++) { const t = 3 + Ts * i / n, st = path.at(t); mount.ride(st, { path, hands: 'left' }); horse.updateMatrixWorld(true); rider.updateMatrixWorld(true); inv.makeRotationY(st.yaw).setPosition(st.x, 0, st.z).invert();
      out.horse.push(Object.fromEntries(hk.map(k => [k, m.multiplyMatrices(inv, hs[k].matrixWorld).clone()]))); out.rider.push(Object.fromEntries(rk.map(k => [k, m.multiplyMatrices(inv, rider[k].matrixWorld).clone()])));
      out.horse[i].__root = m.multiplyMatrices(inv, horse.matrixWorld).clone(); out.rider[i].__root = m.multiplyMatrices(inv, rider.matrixWorld).clone(); }
    return out; }
  const RIDE = {}, RIDERS_CROWD = {};
  for (const side of ['qiRiders', 'rdRiders']) { const H = HORSES[side], n = RIDER_UNITS[side].reduce((a, u) => a + sizeOf(u), 0), tplRider = side === 'qiRiders' ? TPL.qiRider : TPL.rdRider, cycles = {}, crowds = [];
    for (const [ci, coat] of H.coats.entries()) { const h = R.createRideHorse({ name: `${side} horse ${coat}`, coat, size: H.size, marking: ci % 2 }); scene.add(h);
      if (ci === 0) { RIDERS_CROWD[side] = noted(`${side}:riders`, () => createModelArmy(scene, { n, figure: () => tplRider, weapon: 'sword', ...EXPR })); RIDERS_CROWD[side].hipUp = (tplRider.legLen + (tplRider.spec?.hipLift ?? 0)) * tplRider.scale.x; for (const g of ['walk', 'trot', 'canter', 'gallop']) cycles[g] = bakeStride(h, tplRider, g); }
      h.pose(R.standState(H.size)); h.position.set(0, 0, 0); h.rotation.set(0, 0, 0); h.updateMatrixWorld(true); crowds.push(noted(`${side}:${ci}`, () => modelCrowd(scene, h, n, { segments: HORSE_SEGS(h) }))); }
    RIDE[side] = { H, cycles, crowds, riders: RIDERS_CROWD[side] }; }
  const gaitsFor = (vv, size) => { const w = R.gaitAt(vv, size).w, out = []; for (const g of ['walk', 'trot', 'canter', 'gallop']) { const k = g === 'walk' ? w.walk + w.stand : w[g]; if (k > .01) out.push([g, k]); } return out.length ? out : [['walk', 1]]; };
  const _ma = new T.Matrix4(), lerpM = (out, a, b, k) => { const e = out.elements, x = a.elements, y = b.elements; for (let i = 0; i < 16; i++) e[i] = x[i] + (y[i] - x[i]) * k; return out; }, addM = (out, a, k) => { const e = out.elements, x = a.elements; for (let i = 0; i < 16; i++) e[i] += x[i] * k; return out; };
  function strideFrame(cycs, u0Of, keys, which, out = {}) { for (const key of keys) { const m = (out[key] ??= new T.Matrix4()); m.elements.fill(0); for (const [cyc, w] of cycs) { const u = u0Of(cyc) * cyc.n, i0 = Math.floor(u) % cyc.n, i1 = (i0 + 1) % cyc.n, f = u - Math.floor(u); addM(m, lerpM(_ma, cyc[which][i0][key], cyc[which][i1][key], f), w); } } return out; }
  const turnOf = (idx, t) => { const a = BATTLE.horseOf(idx, t - .25), b = BATTLE.horseOf(idx, t + .25); return Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw)) / .5; };
  const _q = new T.Quaternion(), _p = new T.Vector3(), _s = new T.Vector3(1, 1, 1), _e = new T.Euler(), _off = new T.Vector3(), _hip = new T.Matrix4();
  const pools = { horse: [], world: [], root: [] }, _FR = {}, _RF = {}, HORSE_KEYS = new Map(), mat4 = (pool, i) => (pool[i] ??= new T.Matrix4());
  const cuts = s => s.cut !== null && s.cut !== undefined;
  const riderArm = (s, id, fast) => (cuts(s) ? AB.saddleCut(s.cut, s.cutSide ?? 1) : { armR: lerp(.9, 1.55 + .9 * hash01(id, 3), fast), elbowR: lerp(.8, .22 + .32 * hash01(id, 4), fast) });
  const riderFace = (s, id, fast, side, t) => (cuts(s) ? 'angry' : side === 'rdRiders' && t > 24.4 - .3 ? (hash01(id, 5) < .5 ? 'fear' : 'shock') : fast > .35 ? (hash01(id, 6) < .55 ? 'fierce' : 'angry') : 'stern');
  let KO_NOW = new Set(); const EMPTY = new Set(), DRAWN = { foot: [], riders: [] }, RIDER_MEN = {};
  function drawRiders(t) { let mi = 0;
    for (const side of ['qiRiders', 'rdRiders']) { const Rd = RIDE[side], lists = Rd.crowds.map(() => []), rlist = [], downList = [];
      (RIDER_MEN[side] ??= BATTLE.men.filter(m => RIDER_UNITS[side].includes(m.unit))).forEach((m, k) => { const s = BATTLE.state(m.idx, t), h = BATTLE.horseOf(m.idx, t); if (s.hidden || KO_NOW.has(m.id)) return;
        const pace = Rd.H.size / R.GAIT_SIZE, cycs = (h.speed < .3 ? [['walk', 1]] : gaitsFor(h.speed, Rd.H.size)).map(([g, w]) => [Rd.cycles[g], w]), u0Of = cyc => (h.speed < .3 ? .05 + .05 * Math.sin(t * (.8 + .3 * ((k * 7) % 5) / 5) + k * 1.9) : ((h.phase / cyc.len) % 1 + 1) % 1);
        const hk = cycs[0][0].hk, hkr = HORSE_KEYS.get(hk) ?? HORSE_KEYS.set(hk, [...hk, '__root']).get(hk), fr = strideFrame(cycs, u0Of, hkr, 'horse', _FR), rf = strideFrame(cycs, u0Of, ['hips'], 'rider', _RF);
        const roll = clamp(Math.atan(h.speed / pace * turnOf(m.idx, t) / 9.8), -.45, .45) * clamp((h.speed - 1) / 3), gw = R.gaitAt(Math.max(0, h.speed), Rd.H.size).w;
        _e.set(0, h.yaw, roll, 'YXZ'); _q.setFromEuler(_e); _p.set(h.x, GY, h.z); const root = mat4(pools.horse, mi++).compose(_p, _q, _s), world = (pools.world[mi - 1] ??= {}); for (const key of hk) (world[key] ??= new T.Matrix4()).multiplyMatrices(root, fr[key]);
        const ck = COAT_K.get(m.id) ?? k % lists.length; lists[ck].push({ root: mat4(pools.root, mi - 1).multiplyMatrices(root, fr.__root), world }); CULL[`${side}:${ck}`].pts.push([h.x, h.z]); if (h.ridden) CULL[`${side}:riders`].pts.push([h.x, h.z]);
        if (h.ridden) { const hip = _hip.multiplyMatrices(root, rf.hips).elements, fast = clamp((h.speed / pace - 6) / 4), lean = .04 * (gw.stand + gw.walk) + .1 * gw.trot + .16 * gw.canter + .3 * gw.gallop; _e.set(-lean, h.yaw, roll, 'YXZ'); _off.set(0, Rd.riders.hipUp, 0).applyEuler(_e);
          const a = riderArm(s, m.id, fast); rlist.push({ x: hip[12] - _off.x, z: hip[14] - _off.z, y: hip[13] - _off.y, yaw: h.yaw, lean: lean + (a.lean ?? 0), roll, seated: true, phase: 0, stride: 0, ...a, lean: lean + (a.lean ?? 0), expr: riderFace(s, m.id, fast, side, t), id: m.id, key: m.id }); }
        else { downList.push({ ...AB.copyPose(s, { i: k, t }), y: GY, key: m.id }); CULL[side === 'qiRiders' ? 'qiRiderDown' : 'rdRiderDown'].pts.push([s.x, s.z]); } });
      Rd.crowds.forEach((c, i) => c.draw(lists[i])); Rd.riders.draw(rlist); DRAWN.riders.push(...rlist); (side === 'qiRiders' ? ARMIES.qiRiderDown : ARMIES.rdRiderDown).draw(downList); } }
  // Startle (cineArmyBattle's): a block under a volley 0.8 s before its first arrow lands, the raiders' front ranks as the anvil comes on, the raider troop as its champion goes down
  { const SE = [], vols = [];
    for (const a of [...BATTLE.arrows].sort((p, q) => p.t0 - q.t0)) { const u = String(a.by).split(':')[0]; let vv = vols.find(o => o.u === u && a.t0 - o.last < .7); if (!vv) vols.push(vv = { u, arrows: [], last: a.t0 }); vv.arrows.push(a); vv.last = a.t0; }
    for (const vv of vols) { const land = vv.arrows.filter(a => a.hitAt && a.to); if (!land.length) continue; const t = Math.min(...land.map(a => a.hitAt)), x = land.reduce((q, a) => q + a.to[0], 0) / land.length, z = land.reduce((q, a) => q + a.to[2], 0) / land.length; SE.push({ t: t - .8, at: [x, z], r: 8, kind: 'volley', side: 'rd' }); }
    for (const m of BATTLE.men) if (RD_INF.includes(m.unit) && m.row <= 1 && m.col % 2 === 0) { const w = BATTLE.where(m.idx, PT.anvilLocks - .6); SE.push({ t: PT.anvilLocks - .6, at: [w.x - 1.5, w.z], r: 3.2, kind: 'charge', side: 'rd' }); }
    const dn = BATTLE.downs.find(d => d.id === PLAN_IDS.joust.r); if (dn) { const w = BATTLE.where(PLAN_IDS.joust.r, dn.t + .5); SE.push({ t: dn.t + .4, at: [w.x, w.z], r: 16, kind: 'down', side: 'rd' }); }
    BATTLE.startle({ events: SE, boards: m => !QI_ARCH.includes(m.unit) && m.kind !== 'horse', seed: 4, downReach: 5 }); }   // (v2: downReach 5 m, the kit's default 3)
  const ROW_OF = new Map(BATTLE.men.map(m => [m.id, m.row])), COL_OF = new Map(BATTLE.men.map(m => [m.id, m.col ?? 0]));
  const archersDraw = new Map(); for (const a of BATTLE.arrows) (archersDraw.get(a.by) ?? archersDraw.set(a.by, []).get(a.by)).push(a.t0);
  const UNDER_VOLLEY = [[PT.order1 + 1.4, PT.order1 + 4.9], [PT.order2 + .9, PT.order2 + 3.6]];
  let SHOT = SHOTS[0];
  /** The copies at battle time t: the plan's band (the Fable build's drawCopies: the order answered, boards up, the volleys, the rout's fear, the cheer at the end). */
  function drawCopies(t) {
    const bows = !!SHOT.mod.arrows?.bows;
    for (const [kind, us] of Object.entries(FOOT_KINDS)) { const all = []; for (const u of us) {
      const list = BATTLE.list(u, t).filter(s => !KO_NOW.has(s.id)).map((s, i) => { const f = AB.copyPose(s, { i, t }); f.y = GY; f.key = s.id;
        const row = ROW_OF.get(s.id) ?? 0, col = COL_OF.get(s.id) ?? i, h1 = (row * 7 + col * 13) % 11 / 11, alive = !s.dead;
        if (RD_INF.includes(u) && t >= PT.rout && alive && (s.speed ?? 0) > 3.5) { const h = hash01(s.id, 7); f.expr ??= h < .4 ? 'fear' : h < .7 ? 'shock' : 'pain'; if (h < .33) f.headYaw = (h < .17 ? 1 : -1) * .9 * clamp(Math.sin(t * (1.3 + h) + h * 9) * 2.5 - 1.2); }
        if (QI_ARCH.includes(u)) { const order = t < 20 ? PT.order1 : PT.order2, tr0 = (archersDraw.get(s.id) ?? []).find(r => t < r + .25 && !(bows && r < order - .05)); f.draw = tr0 === undefined ? 0 : t < tr0 - 1.1 ? 0 : t < tr0 ? smooth(tr0 - 1.1, tr0 - .5, t) : Math.max(0, 1 - (t - tr0) / .25);
          if ((s.speed ?? 0) > .6) f.draw = Math.max(f.draw, .8); else if (row === 0 && alive) f.crouch = Math.max(f.crouch ?? 0, .62);
          if (f.draw > 0 && (s.speed ?? 0) <= .6 && alive) { const up = .75 * f.draw; f.armL = .9 + .65 * Math.max(f.draw, .3) + up; f.armR = 1.5 - .5 * f.draw + up; f.lean = (f.lean ?? 0) - .1 * f.draw; } }
        if (QI_INF.includes(u) && alive) { const a0 = 3.7 + 24 * F + 18 * F * h1, on3 = smooth(a0, a0 + 5 * F, t) * (1 - smooth(a0 + .75, a0 + 1.1, t)); if (on3 > 0) { f.brandish = Math.max(f.brandish ?? 0, on3); f.expr = ['fierce', 'angry', 'fierce', 'stern'][i % 4]; }
          if (t >= PT.start + .25 * h1 && t < PT.charge + .3 * h1) f.guard = Math.max(f.guard ?? 0, (.7 + .25 * ((row * 5 + col * 3) % 7) / 7) * smooth(PT.start + .25 * h1, PT.start + .25 * h1 + .3, t));
          if (t >= 50.5 && !s.pair) { const on = smooth(50.5 + .5 * h1, 51.1 + .5 * h1, t); if (on > 0) { f.brandish = Math.max(f.brandish ?? 0, on * (.6 + .4 * Math.abs(Math.sin(t * (2.2 + h1) + i)))); f.expr = ['fierce', 'angry', 'shock', 'fierce'][i % 4]; } } }
        if (RD_INF.includes(u) && alive && t < PT.rdCounter) { const b0 = 5.7 + 28 * F + .5 * h1, wall = smooth(b0, b0 + .3, t), over = Math.max(...UNDER_VOLLEY.map(([a, b]) => smooth(a + .4 * h1, a + .4 * h1 + .35, t) * (1 - smooth(b, b + .5, t))));
          if (wall > 0) f.guard = Math.max(f.guard ?? 0, wall * (.72 + .2 * ((row * 5 + col * 3) % 7) / 7)); if (over > 0) { f.guard = Math.max(f.guard ?? 0, .95 * over); f.armL = lerp(f.armL ?? 1.3, 2.55, over); f.elbowL = lerp(f.elbowL ?? .9, .5, over); f.headPitch = (f.headPitch ?? 0) + .28 * over; f.crouch = Math.max(f.crouch ?? 0, .25 * over * (.5 + h1)); } }
        return f; });
      all.push(...list); }
      ARMIES[kind].draw(all); DRAWN.foot.push(...all); for (const f of all) CULL[kind].pts.push([f.x, f.z]); }
    drawRiders(t); }

  // ------------------------------------------------------------------ the arrows (the plan's 2.7): the engine's in the sky; the leg onto the boards; the shots' own shafts
  const ARROW_N = BATTLE.arrows.length + 96;
  const arrowGeo = (() => { const parts = [[new T.BoxGeometry(.03, .03, .9), 0xc89a58], [new T.BoxGeometry(.055, .055, .11).translate(0, 0, -.49), 0xe6e9ee], [new T.BoxGeometry(.12, .008, .16).translate(0, 0, .36), 0xf4efe2], [new T.BoxGeometry(.008, .12, .16).translate(0, 0, .36), 0xf4efe2]];
    const pos = [], col = [], idx = []; let o = 0; const c = new T.Color(); for (const [g, hex] of parts) { const p = g.attributes.position.array; c.setHex(hex).convertSRGBToLinear?.(); for (let i = 0; i < p.length; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); col.push(c.r, c.g, c.b); } for (const i of g.index.array) idx.push(i + o); o += p.length / 3; }
    const out = new T.BufferGeometry(); out.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new T.Float32BufferAttribute(col, 3)); out.setIndex(idx); out.computeVertexNormals(); return out; })();
  const arrowMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .7 });
  const arrows = new T.InstancedMesh(arrowGeo, arrowMat, ARROW_N); arrows.frustumCulled = false; arrows.count = 0; scene.add(arrows);
  const streaks = new T.InstancedMesh(new T.BoxGeometry(.028, .028, 1), new T.MeshBasicMaterial({ color: 0xfff4d8, transparent: true, opacity: .7, depthWrite: false, blending: T.AdditiveBlending }), ARROW_N); streaks.frustumCulled = false; streaks.count = 0; streaks.userData.noFrame = true; scene.add(streaks);
  const _s2 = new T.Vector3(), _p2 = new T.Vector3(), _m = new T.Matrix4(), _d = new T.Vector3(), _Z = new T.Vector3(0, 0, 1), _tip = new T.Vector3(), _dd = new T.Vector3(), _pp = new T.Vector3();
  const LEAN = new Map(), leanOf = a => { let o = LEAN.get(a); if (!o) { const k = String(a.by) + a.t0; o = [(hash01(k, 21) - .5) * .7, (hash01(k, 22) - .5) * .35, (hash01(k, 23) - .5) * .7]; LEAN.set(a, o); } return o; };
  const V_IMPACT = 45, DOWN = 45 * D2R, G_ = 9.8, LEAD_S = 2.0;
  function landingAt(tip, way, tau, down = DOWN) { const vx = V_IMPACT * Math.cos(down), vy = -V_IMPACT * Math.sin(down); return { p: new T.Vector3(tip.x - way[0] * vx * tau, tip.y - vy * tau - .5 * G_ * tau * tau, tip.z - way[1] * vx * tau), d: new T.Vector3(way[0] * vx, vy + G_ * tau, way[1] * vx).normalize(), speed: Math.hypot(vx, vy + G_ * tau) }; }
  const VOLLEY_OF = { first: BATTLE.arrows.filter(a => a.t0 > PT.order1 - .1 && a.t0 < PT.order1 + 2), second: BATTLE.arrows.filter(a => a.t0 > PT.order2 - .1 && a.t0 < PT.order2 + 2) };
  const VOLLEY_SET = new Map([...VOLLEY_OF.first.map(a => [a, 'first']), ...VOLLEY_OF.second.map(a => [a, 'second'])]);
  const wayOf = a => { const dx = a.to[0] - a.from[0], dz = a.to[2] - a.from[2], n = Math.hypot(dx, dz) || 1; return [dx / n, dz / n]; };
  function putArrow(n, p, d, back) { _q.setFromUnitVectors(_Z, _s2.copy(d).negate()); _p.copy(p).addScaledVector(d, -back); _s.set(1, 1, 1); _m.compose(_p, _q, _s); arrows.setMatrixAt(n, _m); }
  function putStreak(ns, tail, d, len) { _p.copy(tail).addScaledVector(d, -len / 2); _s.set(1, 1, len); _m.compose(_p, _q.setFromUnitVectors(_Z, d), _s); streaks.setMatrixAt(ns, _m); _s.set(1, 1, 1); }
  function drawArrows(t) {
    let n = 0, ns = 0; const ar = SHOT.mod.arrows ?? {}, land = ar.land ?? null, bows = !!ar.bows, order = t < 20 ? PT.order1 : PT.order2, skip = SHOT.skipArrows;
    for (const a of BATTLE.arrows) { if (n >= ARROW_N - 1) break;
      if (skip && skip(a, t)) continue;
      if (bows && a.t0 < order - .05 && t < a.hitAt) continue;                       // (nothing in the sky before the order in a shot that shows the order)
      if (KO_NOW.size && ((t < a.t0 + .3 && KO_NOW.has(a.by)) || (a.who && t >= a.hitAt && KO_NOW.has(a.who)))) continue;
      if (land && VOLLEY_SET.get(a) === land && t < a.hitAt) { const tau = a.hitAt - t; if (tau > LEAD_S) continue; const way = wayOf(a), dn = DOWN + (hash01(String(a.by) + a.t0, 31) - .5) * .12; _tip.set(a.to[0], a.to[1] + GY, a.to[2]); const L = landingAt(_tip, way, tau, dn);
        putArrow(n++, L.p, L.d, .545); if (ns < ARROW_N) putStreak(ns++, _s2.copy(L.p).addScaledVector(L.d, -1.0), L.d, L.speed / FPS); continue; }
      const e = AB.arrowAt(a, t, { battle: BATTLE, ground: GY }); if (!e) continue; _d.set(...e.d); if (e.stuck && a.into !== 'body') { const L = leanOf(a); _d.x += L[0]; _d.y += L[1] - (land || t > a.hitAt ? .12 : 0); _d.z += L[2]; _d.normalize(); }
      _q.setFromUnitVectors(_Z, _s2.copy(_d).negate()); _p.set(...e.p).addScaledVector(_d, e.stuck ? -.3 : 0); _s.set(1, 1, 1); _m.compose(_p, _q, _s); arrows.setMatrixAt(n++, _m);
      if (!e.stuck && t > a.t0 + F) { const e0 = AB.arrowAt(a, t - F, { battle: BATTLE, ground: GY }); if (e0 && !e0.stuck) { const went = _p2.set(...e.p).distanceTo(_s2.set(...e0.p)), len = Math.min(went, _p2.distanceTo(_s2.set(a.from[0], a.from[1] + GY, a.from[2])) - .85);
        if (len > .25 && ns < ARROW_N) { _p2.set(...e.p).addScaledVector(_d, -.45 - len / 2); _s.set(1, 1, len); _m.compose(_p2, _q.setFromUnitVectors(_Z, _d), _s); streaks.setMatrixAt(ns++, _m); _s.set(1, 1, 1); } } } }
    for (const sft of SHOT.shafts) { if (n >= ARROW_N || ns >= ARROW_N) break; const tau = sft.th - t;
      if (tau > 0) { if (tau > LEAD_S) continue; const L = landingAt(sft.tip, sft.way, tau, sft.down); putArrow(n++, L.p, L.d, .545); putStreak(ns++, _s2.copy(L.p).addScaledVector(L.d, -1.0), L.d, L.speed / FPS); continue; }
      if (sft.kind === 'snow' && t < (sft.until ?? 99)) { const L = landingAt(sft.tip, sft.way, 0, sft.down); _dd.copy(L.d); _dd.x += sft.lean[0]; _dd.z += sft.lean[2]; _dd.normalize(); putArrow(n++, _pp.copy(sft.tip).addScaledVector(_dd, .1), _dd, .545); } }
    arrows.count = n; arrows.instanceMatrix.needsUpdate = true; streaks.count = ns; streaks.instanceMatrix.needsUpdate = true; }
  const ALL_SHAFT_MESHES = [];

  // ------------------------------------------------------------------ the ground: trodden snow, snowfall, snow and clods thrown up, the hooves' spray
  const snow = A.createDustInstanced(scene, { color: 0xe4e8ee, max: 400, life: .9, size: .95, opacity: .6 }), clods = A.createDustInstanced(scene, { color: 0x6e5e50, max: 500, life: .6, size: 1.0 }), spray = A.createDustInstanced(scene, { color: 0xb4aea8, max: 1600, life: .8, size: 1.25, opacity: .55 });
  for (const e of BATTLE.events) { if (e.kind === 'loose') continue; const at = [e.at[0], GY, e.at[1]]; snow.burst({ t: e.t, at, dir: [0, 0], strength: e.strength ?? .6, n: e.kind === 'land' ? 14 : 8, low: .4, size: .5 }, e.kind === 'land' ? 14 : 8); if (e.kind === 'land') clods.burst({ t: e.t, at, dir: [0, 0], strength: .8, n: 5, low: .4, size: .3 }, 5); }
  for (let t = 0; t < PT.end; t += .5) for (const m of BATTLE.men) { if (m.kind === 'horse' || (m.idx * 7 + Math.round(t * 2)) % 9) continue; const s = BATTLE.state(m.idx, t); if (s.down || s.speed < 4) continue; snow.burst({ t, at: [s.x, GY, s.z], dir: [0, 0], strength: .5, n: 3, low: .3, size: .4 }, 3); }

  // ------------------------------------------------------------------ the pool of full mounts, Haldor's ride, the champions' seats
  // v2: a rider keeps what he holds out of his own legs and his horse. After every pose of a mounted figure (Haldor, the
  // champions, the pool's riders), a blade or a board inside his legs, his body or his horse's body, neck or head swings
  // his arm out from the shoulder, 0.07 rad a step, up to 0.42, the first side that clears (cineBodies.propDepth on the
  // holder's volumes and the horse's boxes). v1: Haldor's hanging blade through his shin and his horse (R12), the raider
  // champion's board in his horse (R05), the rider's blade in his shin (R11).
  const horseVols = h => { const out = []; for (const part of [h.body, h.neck, h.skull, ...(h.limbs ?? []).map(L => L.g)]) part?.traverse?.(m => { if (!m.isMesh || !m.geometry) return; m.geometry.computeBoundingBox?.(); const bb = m.geometry.boundingBox; if (!bb) return; out.push({ o: m, min: bb.min.toArray(), max: bb.max.toArray(), inv: new T.Matrix4().copy(m.matrixWorld).invert(), arm: null }); }); return out; };
  const GUARD = { tried: 0, moved: 0 };
  function heldClear(fig, horse, rest, redo) {   // (unused since the late cycle-1 fix: clearBlades, below, does it after every pose)
    if (!horse?.visible) return;
    const test = () => { fig.updateMatrixWorld(true); horse.updateMatrixWorld(true); const vols = [...(holderVolumes(fig) ?? []), ...horseVols(horse)]; let worst = { R: 0, L: 0 };
      for (const [side, pr] of [['R', fig.props?.weapon]]) if (pr?.visible && pr.parent) worst[side] = propDepth(vols, pr, side, { margin: .02 }); return worst; };   // (blades only: v2check's first cycle swung RC's braced board out of R05's contact)
    let w = test(); GUARD.tried++;
    for (const side of ['R']) { if (!(w[side] > .02)) continue; const key = 'arm' + side, a0 = rest[key]; if (!Array.isArray(a0)) continue; let best = { d: w[side], q: null };
      for (let k = 1; k <= 6 && best.d > .02; k++) for (const sg of [1, -1]) { const q = { ...rest, [key]: [a0[0], a0[1] + sg * .07 * k, ...a0.slice(2)] }; redo(q); const d = test()[side]; if (d < best.d - .005) best = { d, q }; if (d <= .02) break; }
      if (best.q) { Object.assign(rest, best.q); GUARD.moved++; } redo(rest); w = test(); } }
  const RIDERS = createRiders({ battle: BATTLE, pools: POOLS, groundAt, pose: (fig, w, t, q) => { D0.act(fig, w, t, q); }, hidden: HIDDEN, coatOf: id => COAT_OF.get(id)?.coat });
  let hNow = 0; const MOUNT_OF = new Map([[CAST.HALDOR, HORSE.HALDOR], [CAST.QC, HORSE.QC], [CAST.RC, HORSE.RC]]);
  const poserAt = fig => q => { const { x, z, yaw, ...rest } = q, w = { x, z, yaw, phase: 0, stride: 0 }; D0.act(fig, w, hNow, rest); };
  const SEAT = { HALDOR: R.createMount(HORSE.HALDOR, haldor, poserAt(haldor)), QC: R.createMount(HORSE.QC, CAST.QC, poserAt(CAST.QC)), RC: R.createMount(HORSE.RC, CAST.RC, poserAt(CAST.RC)) };
  const HPATH = R.ridePath(HALDOR_KEYS.flatMap(k => (k[0] === 48.0 ? [[46.4, k[1], k[2]]] : k[0] === 5.70 ? [k, [6.4, -25.6, 0]] : k[0] === 8.9 ? [[9.6, k[1], k[2]]] : [k])), { horse: HORSE.HALDOR, groundAt, yaw0: EAST });

  // ------------------------------------------------------------------ ctx (HARNESS_API.md section 2): one per shot
  const POSED = { tau: NaN };
  const figOf = name => { const f = CAST[name]; if (!f) throw new Error(`no figure "${name}" in the cast (HARNESS_API.md section 3)`); return f; };
  const FACE_UP = v(0, .3, -.26), FQ_ = new T.Quaternion();
  const faceOf = f => { const k = f.scale?.x ?? 1, p = f.head.getWorldPosition(v(0, 0, 0)); f.head.getWorldQuaternion(FQ_); return p.add(FACE_UP.clone().multiplyScalar(k).applyQuaternion(FQ_)); };
  /** A rider's sword carried up before the sword shoulder, its blade up (the horse test's carry): the default arm of rideHaldor and ride. */
  const CARRY = {};
  function makeCtx(sh) {
    const ctx = {
      GY, FPS, F, v, T, scene, shot: { id: sh.id, plan: sh.plan, at: sh.at, planAt: sh.planAt, planEnd: sh.planEnd, frames: sh.frames, len: sh.len, slow: sh.slow },
      PT, FIELD, BANDS, HALDOR_KEYS, DUELS: PLAN_IDS.duels, JOUST: PLAN_IDS.joust, battle: BATTLE, cast: CAST, horse: HORSE, seat: SEAT, MEASURE,
      A, S, AR, R, CS, SH, CAM, AB, ...RECIPES, route: (keys, o = {}) => route(keys, { ...o, leg: typeof o.leg === 'string' ? figOf(o.leg) : o.leg }),
      stand: (name, mark, q, s) => { const fig = figOf(name), r = A.resolve(fig, { y: GY }, { ...q, x: mark.x, z: mark.z, yaw: mark.yaw }); D0.act(fig, r, s, r.q); fig.visible = true; return r; },
      act: (name, w, s, q = {}) => { const fig = figOf(name); D0.act(fig, { ...w, phase: w.phase ?? 0, stride: w.stride ?? 0 }, s, { ...(w.y !== undefined && q.y === undefined ? { y: w.y } : {}), ...q }); fig.visible = true; },   // (v2: phase and stride default 0 and a sample's y is kept: v1 sent NaN for a collapse sample, a black frame)
      poser: name => { const fig = figOf(name); return q => { const { x, z, yaw, phase = 0, stride = 0, run, ...rest } = q; D0.act(fig, { x, z, yaw, phase, stride, run }, hNow, rest); fig.visible = true; }; },
      rideHaldor: (s, extra = null) => { extra ??= (CARRY.HALDOR ??= cutPoses(CAST.HALDOR, [1, 0, 0]).carry); hNow = s; haldor.visible = HORSE.HALDOR.visible = true; SEAT.HALDOR.ride(HPATH.at(s), { path: HPATH, hands: 'left', extra }); },
      haldorPath: HPATH, haldorAt,
      ride: (name, st, o = {}) => { if (o.extra === undefined) o = { ...o, extra: (CARRY[name] ??= cutPoses(CAST[name], [1, 0, 0]).carry) }; hNow = o.t ?? hNow; const seat = SEAT[name]; if (!seat) throw new Error(`ctx.ride: ${name} has no seat (HALDOR, QC, RC)`); HORSE[name].visible = CAST[name].visible = true; return seat.ride(st, o); },
      assign: o => { const a = RIDERS.assign(o); if (!a) throw new Error(`ctx.assign: no free mount of the ${o.side} pool for ${o.id}`); a.shot = sh.id; a.name = NAME_OF.get(a.rider); return a; },
      track: (id, a, b) => RIDERS.track(id, a, b),
      posedAt: (f, st) => { if (st !== undefined) sh.st = st; directFrame(tauOf(sh, Math.max(0, Math.min(sh.frames - 1e-3, f))));   // (v2: clamped: v1 ran the next shot's pose past the last frame)
        for (const g of ALL_FIGS) if (g.visible) g.updateMatrixWorld(true); },
      frameFor: (name, o) => SH.frameFor(figOf(name), o),
      headOf: name => { const fig = figOf(name); fig.updateMatrixWorld(true); return faceOf(fig); },
      fewLens: (cam, names, o = {}) => fewLensOf(typeof cam === 'function' ? cam : () => cam, t => { const tau = sh.at + (t - sh.planAt); if (!(Math.abs(POSED.tau - tau) < 1e-6)) directFrame(tau); return names.map(n => CAST[n]).filter(f => f?.visible && f.head).map(faceOf); }, { behind: 6, soft: .9, share: .18, min: .25, pad: .2, inFrame: true, ...o }),
      landingAt,
      shaft: ({ th, tip, way, down = DOWN, kind = 'snow', part = null, until = 99, lean = null }) => { const e = { th, tip: tip.clone ? tip.clone() : v(...tip), way, down, kind, until, lean: lean ?? [(hash01(th, 8) - .5) * .5, 0, (hash01(th, 9) - .5) * .5] };
        if (part && kind !== 'snow') { const d = new T.Vector3(way[0] * Math.cos(down), -Math.sin(down), way[1] * Math.cos(down)).normalize(), mesh = new T.Mesh(arrowGeo, arrowMat), qq = new T.Quaternion().setFromUnitVectors(v(0, 0, 1), d.clone().negate()); part.updateMatrixWorld(true);
          mesh.position.copy(part.worldToLocal(e.tip.clone().addScaledVector(d, -.545))); mesh.quaternion.copy(part.getWorldQuaternion(new T.Quaternion()).invert().multiply(qq)); mesh.visible = false; mesh.userData.compact = false; part.add(mesh); e.mesh = mesh; ALL_SHAFT_MESHES.push(e); }
        sh.shafts.push(e); if (kind === 'snow') snow.burst({ t: th, at: [e.tip.x, GY, e.tip.z], dir: [0, 0], strength: .5, n: 8, low: .35, size: .4 }, 8); return e; },
      skipArrows: fn => { sh.skipArrows = fn; },
      burst: (at, o = {}) => { snow.burst({ t: o.t ?? sh.planAt, at, dir: o.dir ?? [0, 0], strength: o.strength ?? .8, n: o.n ?? 12, low: .35, size: .5 }, o.n ?? 12); if (o.clods !== false) clods.burst({ t: o.t ?? sh.planAt, at, dir: o.dir ?? [0, 0], strength: .8, n: 4, low: .4, size: .3 }, 4); },
      log: (...a) => REPORT.lines.push(`${sh.id}: ${a.map(x => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ')}`),
    };
    return ctx;
  }
  for (const sh of SHOTS) { sh.shafts = []; sh.skipArrows = null; sh.ctx = makeCtx(sh); }

  // ------------------------------------------------------------------ a frame of the reel (the plan's 5.7, the Fable build's order)
  function hideCast() { for (const f of ALL_FIGS) f.visible = false; for (const h of ALL_HORSES) h.visible = false; }
  function settle() { for (const a of ALL_FIGS) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a); } }
  let script = null; const FX = [];   // (v2: the sparks and chips, found below)
  // v2: what a shot's setup or pose changes stays in that shot. A prop's visibility is put back to what the shot's own
  // setup left before every pose (v1: R06 hid RC's board and R05, drawn earlier, lost it); the meshes a shot adds to the
  // scene (in setup or pose) are hidden in every other shot.
  const PROPS = ALL_FIGS.flatMap(f => Object.values(f.props ?? {}).filter(o => o?.isObject3D)), BASE_VIS = new Map(PROPS.map(o => [o, o.visible])), OWNER = new Map();
  function restoreShotState(sh) { for (const o of PROPS) o.visible = sh.propVis?.get(o) ?? BASE_VIS.get(o); for (const [o, owner] of OWNER) o.visible = owner === sh ? (owner.ownedVis?.get(o) ?? o.visible) : false; }
  // v2: a man who goes down lets go. From the first frame he is down (cast.js downOf: his chest past 60 degrees and his hips
  // under 0.65 m, or both feet 0.25 m off the snow: thrown; a deep cut on his feet is not down) [07:50 fix; before it a chest past 45 degrees was enough and took the R10 winner's sword]
  // (found once for every close shot, below), what is still in his hands falls out of them (cineActing.dropPath) and lies
  // on the snow beside him: a sword along the ground, a board flat. v1 kept RC's board upright in his fist over his face
  // as he lay (R06), the fallen's swords and boards through their own bodies and the snow (R04, R06, R11).
  const DROPS = new Map(), _up = new T.Vector3(), _hp = new T.Vector3(), _pq = new T.Quaternion();
  const lyingOf = fig => { fig.chest.getWorldQuaternion(_pq); _up.set(0, 1, 0).applyQuaternion(_pq); fig.hips.getWorldPosition(_hp); return _up.y < .5 && _hp.y < GY + .65; };
  function cloneOf(prop) { let c = prop.userData.v2Drop; if (!c) { const ud = prop.userData; prop.userData = {}; try { c = prop.clone(true); } finally { prop.userData = ud; } c.traverse(o => { o.userData.compact = false; }); c.visible = false; c.userData.v2Clone = true; scene.add(c); prop.userData.v2Drop = c; } return c; }
  function letGo(sh, at) {
    for (const o of PROPS) if (o.userData.v2Drop) o.userData.v2Drop.visible = false;
    if (sh.mod.big || sh.mod.letGo === false) return;
    for (const n of sh.figs) { const fig = CAST[n]; if (!fig?.visible) continue; let d = (sh.downs ??= new Map()).get(n);
      if (!d && sh.finding && downOf(fig, GY)) {   // (fix 07:50: only a man put down lets go; cast.js downOf)
        fig.updateMatrixWorld(true); fig.hips.getWorldPosition(_hp); d = { s: at.s, props: [] };
        for (const k of ['weapon', 'shield']) { const pr = fig.props?.[k]; if (!pr?.visible || !pr.parent) continue; const pos = pr.getWorldPosition(new T.Vector3()), quat = pr.getWorldQuaternion(new T.Quaternion()), dir = [pos.x - _hp.x, pos.z - _hp.z];
          const path = A.dropPath({ from: { pos, quat }, at: at.s, ground: GY, dir: Math.hypot(...dir) > .05 ? dir : [1, 0], frames: 8, far: .45 });
          let flat = null; if (k === 'shield') { const ax = new T.Vector3(0, 1, 0).applyQuaternion(quat), to = new T.Vector3(0, ax.y >= 0 ? 1 : -1, 0); flat = new T.Quaternion().setFromUnitVectors(ax, to).multiply(quat); }
          d.props.push({ prop: pr, path, flat, q0: quat }); }
        sh.downs.set(n, d); }
      if (!d || at.s < d.s) continue;
      for (const e of d.props) { const p = e.path(at.s); if (!p || !e.prop.visible) continue; e.prop.visible = false; const c = cloneOf(e.prop); c.visible = true; c.position.copy(p.pos); if (e.flat) { const u = Math.min(1, (at.s - d.s) * FPS / 8); c.quaternion.copy(e.q0).slerp(e.flat, u * u * (3 - 2 * u)); c.position.y = Math.max(c.position.y, GY + .05); } else c.quaternion.copy(p.quat); c.updateMatrixWorld(true); } } }
  // v2: a man lying on the snow lies ON it. A figure of the shot whose chest lies past 60 degrees is raised until his head's
  // middle is 0.2 m and his chest's 0.15 m over the snow (v1: the kits' collapse put RF5's and TURNER's heads into the ground,
  // check-film-solids' two finds in every arm, the judges' "sunk into the snow").
  const _hd = new T.Vector3(), _ch = new T.Vector3();
  function liftLying(sh) { if (sh.mod.big) return; for (const n of sh.figs) { const fig = CAST[n]; if (!fig?.visible || !fig.chest) continue; fig.updateMatrixWorld(true); if (!lyingOf(fig)) continue;
    fig.head.getWorldPosition(_hd); fig.chest.getWorldPosition(_ch); const k = fig.scale?.x ?? 1, need = Math.max(GY + .2 * k - _hd.y, GY + .15 * k - _ch.y); if (need > 0) { fig.position.y += Math.min(.6, need); fig.updateMatrixWorld(true); } } }
  // v2: nobody's blade in his own body or his own horse. After every pose, a figure of the shot (and every mounted one)
  // whose blade is inside his legs, body or the horse he sits has his sword arm swung out from the shoulder (the arm's
  // rotation, 0.07 rad a step, up to 0.7, the first side that clears; cineBodies.propDepth). Blades only: a braced board is
  // the shot's contact (cycle 1 of v2check swung RC's board out of R05's blow).
  const POOL_HORSE = new Map([...POOLS.qi, ...POOLS.rd].map(p => [p.rider, p.horse]));
  function clearBlades(sh) { if (sh.mod.big) return; const figs = new Set(sh.figs.map(n => CAST[n]).filter(Boolean)); for (const [f] of MOUNT_OF) figs.add(f);
    for (const fig of figs) { const pr = fig.props?.weapon; if (!fig.visible || !pr?.visible || !pr.parent || !fig.armR) continue; if (lyingOf(fig)) continue;
      const horse = MOUNT_OF.get(fig) ?? POOL_HORSE.get(fig), mounted = horse?.visible && Math.hypot(horse.position.x - fig.position.x, horse.position.z - fig.position.z) < 1.5;
      const near = mounted ? [horse] : ALL_HORSES.filter(h => h.visible && Math.hypot(h.position.x - fig.position.x, h.position.z - fig.position.z) < 3);   // (a rider: his own horse; a man on foot: every full horse within 3 m)
      const test = () => { fig.updateMatrixWorld(true); const own = Math.max(0, ...heldClashes(fig, { margin: .03 }).filter(x => x.prop === 'weapon').map(x => x.depth - .03)); return Math.max(own, near.length ? propDepth(near.flatMap(horseVols), pr, 'R', { margin: .02 }) : 0); };
      let d = test(); GUARD.tried++; if (!(d > .02)) continue;
      const z0 = fig.armR.rotation.z, x0 = fig.armR.rotation.x; let best = { d, z: z0, x: x0 };
      for (let k = 1; k <= 10 && best.d > .02; k++) for (const [ax, sg] of [['z', 1], ['z', -1], ['x', 1], ['x', -1]]) { fig.armR.rotation.z = ax === 'z' ? z0 + sg * .07 * k : z0; fig.armR.rotation.x = ax === 'x' ? x0 + sg * .07 * k : x0; const dd = test(); if (dd < best.d - .005) best = { d: dd, z: fig.armR.rotation.z, x: fig.armR.rotation.x }; if (dd <= .02) break; }
      fig.armR.rotation.z = best.z; fig.armR.rotation.x = best.x; fig.updateMatrixWorld(true); if (best.z !== z0 || best.x !== x0) GUARD.moved++; } }
  function directFrame(tau) {
    const at = reelAt(tau), sh = SHOTS[at.i]; SHOT = sh; POSED.tau = NaN;
    KO_NOW = sh.keep ?? EMPTY; DRAWN.foot.length = 0; DRAWN.riders.length = 0;
    drawCopies(at.s); cullAll(); hideCast();
    restoreShotState(sh);
    if (sh.mod.pose && !sh.dead) { const before = new Set(scene.children); try { sh.mod.pose(sh.ctx, at.f, at.s, sh.st); } catch (e) { fail(`${sh.id} pose`, e); } if (scene.children.length !== before.size) for (const o of scene.children) if (!before.has(o) && !OWNER.has(o)) OWNER.set(o, sh); }
    try { liftLying(sh); clearBlades(sh); letGo(sh, at); } catch (e) { fail(`${sh.id} letGo (harness)`, e); }
    RIDERS.draw(at.s); { const mine = new Set(RIDERS.assigned.filter(a => a.shot === sh.id && at.s >= a.from && at.s < a.to).map(a => a.rider)); for (const a of RIDERS.assigned) if (a.shot !== sh.id && !mine.has(a.rider)) a.horse.visible = a.rider.visible = false; }   // (lead fix 2026-12-02 00:20: a pool mount used by two shots stayed hidden in both)
    for (const e of ALL_SHAFT_MESHES) e.mesh.visible = false; for (const e of sh.shafts) if (e.mesh) e.mesh.visible = at.s >= e.th && at.s < e.until;
    for (const e of FX) e.fx.update(e.sh === sh ? at.s : -99);
    drawArrows(at.s); TRODDEN.update(at.s); SNOWFALL.update(at.s); settle();
    POSED.tau = tau;
    if (script) { for (const a of ALL_FIGS) if (a.visible) a.updateMatrixWorld(true); let cheat = null; if (!sh.mod.big && sh.raw && sh.mod.cheat !== false) { try { const c = sh.raw(tau); if (c?.pos) cheat = { toward: c.pos, by: .7 }; } catch { cheat = null; } } script.apply(tau, undefined, { headShare: .5, cheat }); }   // (v2: a look at a figure is cheated 0.7 m toward the lens: FACIAL_ACTING's two-shot cheat)
    POSED.tau = tau; return at;
  }
  const posedHeads = (sh, tau) => { if (!(Math.abs(POSED.tau - tau) < 1e-6)) directFrame(tau); return sh.figs.map(n => CAST[n]).filter(f => f?.visible && f.head && f.parent).flatMap(f => { f.updateMatrixWorld(true); const face = faceOf(f); return face.y < GY + .9 ? [face, f.hips.getWorldPosition(v(0, 0, 0))] : [face]; }); };

  // ------------------------------------------------------------------ the shots: setup once, the lens in reel time, the copies each leaves out
  const STILL = sh => () => ({ pos: v(-60, GY + 40, 70), look: v(-8, GY + 1, 20), fov: 46, roll: 0 });
  const PRE_SETUP = new Set(); for (const f of ALL_FIGS) f.traverse(o => PRE_SETUP.add(o));   // (v2: see 'never baked' below)
  for (const sh of SHOTS) {
    for (const o of PROPS) o.visible = BASE_VIS.get(o); const kids0 = new Set(scene.children);
    if (sh.mod.setup) { try { sh.st = await sh.mod.setup(sh.ctx) ?? {}; } catch (e) { fail(`${sh.id} setup`, e); sh.st = {}; } } else sh.st = {};
    sh.propVis = new Map(PROPS.filter(o => o.visible !== BASE_VIS.get(o)).map(o => [o, o.visible])); sh.ownedVis = new Map();
    for (const o of scene.children) if (!kids0.has(o) && !OWNER.has(o)) { OWNER.set(o, sh); sh.ownedVis.set(o, o.visible); }
    for (const o of PROPS) o.visible = BASE_VIS.get(o);
    let ids = []; if (sh.mod.hide) { try { ids = sh.mod.hide(sh.ctx, sh.st) ?? []; } catch (e) { fail(`${sh.id} hide`, e); } }
    for (const id of ids) HIDDEN.push({ id, from: sh.planAt - 1e-6, to: sh.planEnd });
    const raw = tau => { const at = reelAt(tau); if (!sh.mod.cam) return STILL(sh)(); try { const c = sh.mod.cam(sh.ctx, (tau - sh.at) * FPS, sh.planAt + (tau - sh.at), sh.st); if (!c?.pos || !c?.look) throw new Error('cam() gave no { pos, look }'); return { fov: 40, roll: 0, ...c }; } catch (e) { fail(`${sh.id} cam`, e); return STILL(sh)(); } };
    sh.raw = raw;
    const lensOpt = { behind: sh.mod.focus?.behind ?? 6, soft: .9, share: .18, min: .25, pad: .2, inFrame: true };
    sh.cam = sh.mod.big || !sh.figs.length ? raw : Object.assign(tau => { const c = raw(tau); if (c.lens) return c; const hs = posedHeads(sh, tau); return hs.length ? CS.fewSharp(c, hs, lensOpt) : c; }, {});
  }
  // keepOut (CAMERA_SHOTS 21): for every close shot, the copies that would be read, stand in front of its few or within 3 m of the lens are left out of it, first frame to last
  const DEAD = new Map(BATTLE.downs.map(d => [d.id, d.t])), tKeep = performance.now();
  // v2: and every copy that would stand inside a full figure or a full horse of the shot (a horse through a horse in R06, the
  // men of R11 standing in the fallen) is left out too: within 0.9 m of a figure on foot, 1.7 m where a horse is one of the two
  // (three points along each horse), 1.5 m of a copy lying dead.
  const RIDER_IDX = new Set(BATTLE.men.filter(m => [...RIDER_UNITS.qiRiders, ...RIDER_UNITS.rdRiders].includes(m.unit)).map(m => m.idx));
  function clearOfCast(sh, s) {
    const foot = [], horse = []; for (const g of ALL_FIGS) if (g.visible) { g.hips.getWorldPosition(_hp); foot.push([_hp.x, _hp.z]); }
    for (const h of ALL_HORSES) if (h.visible) { const L = 1.0 * (h.size ?? 1.42) / 1.42, fx = -Math.sin(h.rotation.y), fz = -Math.cos(h.rotation.y); for (const k of [-L, 0, L]) horse.push([h.position.x + fx * k, h.position.z + fz * k]); }
    if (!foot.length && !horse.length) return;
    const near = (x, z, r, list) => list.some(([a, b]) => Math.hypot(a - x, b - z) < r);
    for (const m of BATTLE.men) { if (sh.keep.has(m.id)) continue; const st = BATTLE.state(m.idx, s); if (!st || st.hidden) continue;
      if (RIDER_IDX.has(m.idx) && !st.dead && !st.down) { const h = BATTLE.horseOf(m.idx, s); if (h && !h.hidden) { const fx = Math.sin(h.yaw ?? 0), fz = Math.cos(h.yaw ?? 0); if ([-1, 0, 1].some(k => near(h.x + fx * k, h.z + fz * k, 1.7, [...foot, ...horse]))) { sh.keep.add(m.id); continue; } } }
      const lying = st.dead || st.down; if (near(st.x, st.z, lying ? 1.5 : .9, foot) || near(st.x, st.z, 1.7, horse)) sh.keep.add(m.id); } }
  for (const sh of SHOTS) { if (sh.mod.big || !sh.figs.length || sh.mod.keepOut === false) continue;
    try { const kb = sh.mod.focus?.keepBehind ?? null; sh.finding = true;
      for (let f = 0; f < sh.frames; f += 2) { const tau = tauOf(sh, f + .5), at = reelAt(tau), c = sh.cam(tau); if (!c?.pos) continue; const hs = posedHeads(sh, tau); try { clearOfCast(sh, at.s); } catch (e) { fail(`${sh.id} clearOfCast`, e); }
        const got = keepOut({ battle: BATTLE, cam: () => c, from: at.s, to: at.s + 1e-3, step: 1, few: [], heads: () => hs, ground: GY, keepBehind: kb, half: { foot: .9, horse: 1.3 },
          dead: (m, t) => { if (!((DEAD.get(m.id) ?? Infinity) < t - .4) || m.kind === 'horse') return false; const w = BATTLE.where(m.idx, t); return Math.hypot(w.x - c.pos.x, w.z - c.pos.z) >= 4.5; } });
        for (const id of got) sh.keep.add(id); } } catch (e) { fail(`${sh.id} keepOut`, e); } sh.finding = false; }
  // v2: sparks where two blades meet and chips where a blade meets a board, found on the posed figures of every close shot
  // (every frame; a meeting is a blade within 4 cm of the other blade, or a blade on a board's face, after they were apart).
  // v1 had none: R08-1 and R09-2 were met by no arm that did not write its own, and "no sparks, no chips" was a below-skill
  // on every parity sheet of R08-R09.
  const SIDE_OF = g => (/^(RF|RC|RR|TURNER)|r$/.test(NAME_OF.get(g) ?? '') ? 'rd' : 'qi');
  for (const sh of SHOTS) { if (sh.mod.big || !sh.figs.length || sh.mod.sparks === false) continue;
    try { const last = new Map();
      for (let f = 0; f < sh.frames; f++) { const tau = tauOf(sh, f), at = reelAt(tau); directFrame(tau);
        const armed = ALL_FIGS.filter(g => g.visible && g.props?.weapon?.visible && g.props.tip); if (armed.length < 2) continue;
        for (const a of armed) for (const b of armed) { if (a === b || SIDE_OF(a) === SIDE_OF(b)) continue;   // (only foes: v2check's first cycle threw chips between guards' crossing blades and boards in R02 and R12)
          const a0 = a.props.weapon.getWorldPosition(new T.Vector3()), a1 = a.props.tip.getWorldPosition(new T.Vector3());
          let kind = null, point = null;
          if (NAME_OF.get(a) < NAME_OF.get(b)) { const b0 = b.props.weapon.getWorldPosition(new T.Vector3()), b1 = b.props.tip.getWorldPosition(new T.Vector3()), c = closestOnSegments(a0, a1, b0, b1); if (c.gap < .04 && c.u > .2 && c.w > .2) { kind = 'steel'; point = c.pa.clone().lerp(c.pb, .5); } }
          if (!kind && b.props.shield?.visible) { const r = S.contact(a, b, { on: 'board' }); if (r.over && r.depth > -.01 && r.depth < .12 && r.point) { kind = 'wood'; point = r.point.clone(); } }
          const key = NAME_OF.get(a) + '|' + NAME_OF.get(b) + '|' + (kind ?? ''), was = last.get(NAME_OF.get(a) + '|' + NAME_OF.get(b));
          if (kind && (!was || f - was.f > 6)) { const c = sh.raw(tau), toCam = c?.pos ? c.pos.clone().sub(point).normalize() : new T.Vector3(0, 0, 1);
            FX.push({ sh, kind, s: at.s, fx: createSparks(scene, kind === 'steel' ? { at: point, s0: at.s, axis: new T.Vector3(0, 1, 0).addScaledVector(toCam, .5).normalize(), toward: toCam, n: 18, seed: 31 + FX.length }
              : { at: point, s0: at.s, axis: toCam.clone().add(new T.Vector3(0, .8, 0)).normalize(), toward: toCam, n: 14, seed: 57 + FX.length, colors: [0x8a6038, 0xb08850, 0x6a4a2a], speed: [1.6, 1.8], size: [.03, .03], flash: false }) });
            REPORT.lines.push(`${sh.id}: v2 ${kind === 'steel' ? 'sparks' : 'chips'} f${f} (${NAME_OF.get(a)} on ${NAME_OF.get(b)})`); }
          if (kind) last.set(NAME_OF.get(a) + '|' + NAME_OF.get(b), { f }); void key; } } } catch (e) { fail(`${sh.id} sparks`, e); } }
  for (const e of FX) e.fx.update(-99);
  const keepMs = Math.round(performance.now() - tKeep);
  // the hooves' dust of every assigned mount
  for (const e of RIDERS.dust()) { spray.burst(e, e.n); if (e.strength > .3) clods.burst({ ...e, strength: e.strength * 1.5, size: .22 * (e.size ?? 1), low: .5, n: 2 }, 2); }

  // ------------------------------------------------------------------ the near land: flat and clear wherever a lens, a man or a horse goes
  const LENS_SPOTS = [];
  for (const sh of SHOTS) { if (sh.mod.big) continue; for (let f = 0; f < sh.frames; f += 6) { const c = sh.cam(tauOf(sh, f)); if (!c?.pos) continue; LENS_SPOTS.push([c.pos.x, c.pos.z]); const fx = c.look.x - c.pos.x, fz = c.look.z - c.pos.z, n = Math.hypot(fx, fz) || 1; for (const d of [2.5, 4.5, 7]) for (const sd of [-2.2, 0, 2.2]) LENS_SPOTS.push([c.pos.x + fx / n * d - fz / n * sd, c.pos.z + fz / n * d + fx / n * sd]); for (const fig of ALL_FIGS) if (fig.visible) { const p = fig.position; LENS_SPOTS.push([p.x, p.z]); } } }
  for (let t = 0; t <= PT.end; t += .5) { const h = haldorAt(t); LENS_SPOTS.push([h.x, h.z]); }
  const CLEAR = SET.keepOut(BATTLE, { lenses: LENS_SPOTS, pads: { qiSkirm: 5, rdSkirm: 5, qiChamp: 6, rdChamp: 6 } }), NEAR = SET.buildNearLand(stage, { GY, B, clear: CLEAR });
  standard(-84, -6, B.BLUE_WOOL ?? B.WHITE_WOOL); standard(-84, 10, B.BLUE_WOOL ?? B.WHITE_WOOL, 9); standard(86, -4, B.RED_WOOL ?? B.WHITE_WOOL); standard(86, 12, B.BROWN_WOOL ?? B.RED_WOOL, 9);
  const LAND = SET.mergeLand(stage, meshWorld(stage, { surfaces: { pbr: true } }).chunkMeshes);

  // ------------------------------------------------------------------ the faces: one script from every shot's beats (reel time), the blinks moved off the close shots
  const beatsOf = sh => { let list = []; try { list = typeof sh.mod.faces === 'function' ? sh.mod.faces(sh.ctx, sh.st) ?? [] : sh.mod.faces ?? []; } catch (e) { fail(`${sh.id} faces`, e); }
    return list.filter(b => CAST[b.who]).map(b => ({ t: tauOf(sh, b.f ?? 0), who: b.who, emotion: b.emotion, ...(b.look === undefined ? {} : { look: Array.isArray(b.look) ? v(...b.look) : b.look }), ...(b.snap ? { snap: true } : {}), ...(b.blink === false ? { blink: false } : {}), ...(b.eyes ? { eyes: b.eyes } : {}) })).filter(b => Number.isFinite(b.t) && (typeof b.look !== 'string' || CAST[b.look])); };
  const BEATS = SHOTS.flatMap(beatsOf), OPENING = Object.fromEntries(Object.keys(CAST).map(n => [n, n.startsWith('R') || n === 'TURNER' || /r$/.test(n) ? 'fury' : 'resolve']));
  const makeScript = (seeds = {}) => faceScript({ seeds, cast: CAST, lines: [], duration: REEL_END, opening: OPENING, cuts: SHOTS.map(s => s.at), beats: BEATS });
  try { script = makeScript(); } catch (e) { fail('faceScript', e); script = faceScript({ cast: CAST, lines: [], duration: REEL_END, opening: OPENING, cuts: SHOTS.map(s => s.at), beats: [] }); }
  const BLINK_SEEDS = {}; let blinkBad = [];
  for (let round = 0; round < 40; round++) { blinkBad = [];
    for (const sh of SHOTS) for (const name of sh.figs) { let tr = null; try { tr = script.track(name); } catch { tr = null; } if (!tr) continue; const hits = tr.blinks(sh.at - .17, sh.end - .03); if (hits.length) { blinkBad.push([name, sh.id]); BLINK_SEEDS[name] = 2.9 + 1.37 * (round + 1) + .113 * name.length + .07 * (name.charCodeAt(0) % 11) + .031 * (name.charCodeAt(name.length - 1) % 13); } }
    if (!blinkBad.length) break; try { script = makeScript(BLINK_SEEDS); } catch (e) { fail('faceScript (blinks)', e); break; } }

  // ------------------------------------------------------------------ the shots for the director, the look rig
  const shotsRaw = SHOTS.map(sh => ({ at: sh.at, scene: 'battle', name: sh.name, cam: sh.cam, subject: sh.mod.big || !sh.figs.length ? null : (() => { const few = sh.figs.map(n => CAST[n]).filter(Boolean); return tau => { const vis = few.filter(f => f.visible); return vis.length ? vis : few[0]; }; })(), sh }));
  const shots = rig.shots(shotsRaw.map(({ subject, sh, ...s }) => ({ ...s, look: LOOK(subject ?? (tau => s.cam(tau).look), sh) })));
  const directors = { battle: tau => { directFrame(tau); } };
  const HIGH = new Set(SHOTS.filter(s => s.mod.big).map(s => s.id));
  function reset(tau) { const at = reelAt(tau); snow.update(at.s); clods.update(at.s); spray.update(at.s); snow.group.visible = clods.group.visible = spray.group.visible = !HIGH.has(at.shot.id); }
  async function soundtrack() { const SR = 48000, ctxA = new OfflineAudioContext(2, Math.ceil(SR * REEL_END), SR), E = createEpicSound(ctxA, { seed: 91 }); E.wind(0, REEL_END, { gain: .05 }); return { buffer: await ctxA.startRendering(), report: { silent: false, sweeps: E.sweeps } }; }

  // v2: what a shot's setup added to a figure (the archery kit's bow and quiver, a shaft in a board) is not baked into the
  // figure: the kit rewrites a bow's wood and string in place every frame (cineCompact.js: "a piece whose picture or shape
  // changes while the film plays" is marked). A precaution: on v2check's frames R03's strings ran to the hands before and after.
  for (const f of ALL_FIGS) f.traverse(o => { if (!PRE_SETUP.has(o)) o.userData.compact = false; });
  // Theater Mode: the cast compacted once, last (cineCompact.js; the plan's 2.9)
  const compacted = compactCast([...ALL_FIGS, ...ALL_HORSES], { rig, skipHidden: true });
  try { const shown = []; scene.traverse(o => { if (!o.visible) { shown.push(o); o.visible = true; } }); stage.renderer.compile(scene, stage.camera); for (const o of shown) o.visible = false; } catch (e) { console.warn('warm-up compile:', e.message); }
  await D0.mount({ shots, directors, reset, light: () => {}, grade: () => 'none', soundtrack, wavBase64, watch: [] });

  // ------------------------------------------------------------------ for the tools and the checks (the Fable build's pilot, cut to what the trials read)
  window.pilot.cast = ALL_FIGS;
  window.pilot.crowd = () => crowdFigures();
  window.pilot.compact = Object.assign(compactPilot(), { cast: compacted });
  window.pilot.THREE = T;
  window.pilot.debug = { stage, cast: [...ALL_FIGS, ...ALL_HORSES], horses: ALL_HORSES, rig, battle: BATTLE, battleMs, keepMs, ride: RIDE, templates: TPL, cull: CULL, set: { far: FAR, near: NEAR, land: LAND, lensSpots: LENS_SPOTS.length }, shots: SHOTS };
  window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? REEL_END }));
  window.pilot.faceScript = script; window.pilot.fps = FPS; window.pilot.times = { ...PT };
  window.pilot.frameCost = t => { const info = stage.renderer.info, auto = info.autoReset; info.autoReset = false; info.reset(); window.pilot.renderFrame(t); const r = { t, calls: info.render.calls, triangles: info.render.triangles }; info.autoReset = auto; return r; };
  /** The focus count (CAMERA_SHOTS 21): per shot, the frame with the most readable people and the softest of its few (px of 1080, share of the head). */
  window.pilot.focusReport = ({ step = 3 } = {}) => SHOTS.map(sh => { let most = { all: -1 }, softest = null;
    for (let f = .5; f < sh.frames; f += step) { const tau = tauOf(sh, f); window.pilot.renderFrame(tau); directFrame(tau); const c = { ...SH.poseOf(stage.camera), lens: sh.cam(tau)?.lens }, figs = ALL_FIGS.filter(g => g.visible);
      const few = sh.mod.big ? [] : posedHeads(sh, tau).filter(p => { const q = SH.toScreen(c, p, 16 / 9, SH.camAxes(c)); return q.z > 1.6 && Math.abs(q.x) < 1.05 && Math.abs(q.y) < 1.05; }).map((p, k) => ({ name: 'few ' + k, at: p }));
      const r = focusOf(c, { figures: figs, copies: [...DRAWN.foot, ...DRAWN.riders.map(g => ({ ...g, up: 1.62 }))], few });
      if (r.all > most.all) most = { f: +f.toFixed(1), ...r }; for (const q of r.few) if (!softest || q.share > softest.share) softest = { f: +f.toFixed(1), ...q }; }
    return { id: sh.id, name: sh.name, big: !!sh.mod.big, figs: sh.figs, kept: sh.keep.size, most: { f: most.f, all: most.all, figures: most.figures, copies: most.copies, soft: most.soft }, softest }; });
  const PASS = new Set([0, B.SNOW_LAYER, B.SHORT_GRASS, B.TALL_GRASS].filter(x => x !== undefined)), solidAt = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return !!id && !PASS.has(id); };
  window.pilot.checkSolids = async ({ from = 0, to = REEL_END, step = 1 / 12, times } = {}) => { const found = [], P = new T.Vector3(), note = (what, through, t) => { const f = found.findLast(o => o.what === what && o.through === through); if (f && t - f.to < .3) f.to = t; else found.push({ what, through, from: t, to: t }); };
    const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
    for (const t of ts) { window.pilot.renderFrame(t); scene.updateMatrixWorld(true); if (solidAt(stage.camera.position.x, stage.camera.position.y, stage.camera.position.z)) note('the camera', 'a block', t);
      for (const a of ALL_FIGS) { if (!a.visible) continue; for (const [nm, o] of [['hips', a.hips], ['chest', a.chest], ['head', a.head]]) { const p = o.getWorldPosition(P.clone()); if (solidAt(p.x, p.y, p.z)) note(`${a.name}'s ${nm}`, 'a block', t); } }
      await new Promise(r => setTimeout(r, 0)); }
    return found; };
  REPORT.heldGuard = GUARD; REPORT.battleMs = battleMs; REPORT.keepMs = keepMs; REPORT.errors = ERRORS; REPORT.kept = Object.fromEntries(SHOTS.map(s => [s.id, s.keep.size])); REPORT.blinksLeft = blinkBad; REPORT.mounts = RIDERS.assigned.map(a => [a.shot, a.id, a.name]);
  console.log(`[trial ${arm}] ready: battle ${battleMs} ms, keepOut ${keepMs} ms, ${ERRORS.length} error(s)`);
}
