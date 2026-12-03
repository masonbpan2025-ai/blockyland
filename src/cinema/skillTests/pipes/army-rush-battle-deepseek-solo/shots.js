// Every shot of The Hammer and Anvil: its few, its lens, its arrows and what its figures do (the plan's section 4).
// The bodies are cineActing/cineSwordFight/cineArchery/cineRide calls; the masses are cineArmyBattle's copies, read every
// frame; the lenses are cineShots/cineCrowdShots calls. Nothing here is copied from an existing film.
import * as T from 'three';
import * as A from '../../../cineActing.js';
import * as S from '../../../cineSwordFight.js';
import * as AR from '../../../cineArchery.js';
import * as R from '../../../cineRide.js';
import * as AB from '../../../cineArmyBattle.js';
import * as CS from '../../../cineCrowdShots.js';
import { frameFor, pushIn, truck, travelCam, whipIn, whipSmear, toScreen } from '../../../cineShots.js';
import { makeWarArrow, makeArrowStreak, placeArrow, makeBow } from '../../../cineArchery.js';
import { FPS, GY, CUT, T as AT, END } from './plan.js';

const PI = Math.PI, D2R = PI / 180, F = 1 / FPS;
const v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const yawTo = (dx, dz) => Math.atan2(-dx, -dz);
const yawBearing = b => yawTo(Math.sin(b * D2R), -Math.cos(b * D2R));
const EAST = -PI / 2, WEST = PI / 2, SOUTH = PI, NORTH = 0;

const lensAt = (M, beta, D) => [M[0] + D * Math.sin(beta * D2R), M[1] - D * Math.cos(beta * D2R)];
const markOf = (M, beta) => (s, d = 0) => [M[0] - s * Math.cos(beta * D2R) - d * Math.sin(beta * D2R), M[1] - s * Math.sin(beta * D2R) + d * Math.cos(beta * D2R)];
// a path at an even speed through a place at a time
const through = (tm, at, dir, sp, half = 8) => { const L = sp * (half - .6); return [[tm - half, at[0] - dir[0] * L, at[1] - dir[1] * L], [tm + half, at[0] + dir[0] * L, at[1] + dir[1] * L]]; };

/** The scene clock: three-frame hit-stops (caught up) and the slow motion of the blow that decides. */
const STOPS = [[19.333, 3], [23.20, 3], [26.267, 3], [43.63, 3], [44.67, 3]];
const SLOW = { from: 39.20, to: 39.95, rate: .32 };
export function warp(t) {
  let s = t;
  for (const [at, frames] of STOPS) { const d = frames / FPS; if (t >= at + d) s -= d; else if (t > at) return at; }
  if (t > SLOW.from) s -= (Math.min(t, SLOW.to) - SLOW.from) * (1 - SLOW.rate);
  return Math.max(0, s);
}

export function buildShots({ D, cast, horses, battle, crowds, scene, snow }) {
  const now = { t: 0 };
  const pose = (fig, w, t, q) => D.act(fig, w, t, q);
  const put = (fig, x, z, yaw, t, q = {}) => pose(fig, { x, z, yaw, phase: q.phase ?? 0, stride: q.stride ?? 0 }, t, q);
  const P = f => A.posesFor(f);
  const headOf = (fig, up = .32) => { fig.updateMatrixWorld(true); return fig.head.localToWorld(v(0, up, 0)); };
  const heads = (...fs) => fs.map(f => headOf(f));
  const on = (t, a, b) => smooth(a, b, t);

  // ---- the mounts
  const MOUNTS = {}, MOUNTED = ['HALDOR', 'QC', 'QR1', 'QR2', 'QR3', 'QR4', 'QR5', 'HA1', 'HA2', 'HA3', 'RC', 'RR1', 'RR2', 'RR3', 'RV'];
  for (const n of MOUNTED) MOUNTS[n] = R.createMount(horses[n], cast[n], q => { const { x, z, yaw, ...rest } = q; pose(cast[n], { x, z, yaw, phase: 0, stride: 0 }, now.t, rest); });
  const ride = (name, path, t, extra = {}, o = {}) => { now.t = t; horses[name].visible = true; return MOUNTS[name].ride(path.at(t), { path, hands: o.hands ?? 'left', extra, ...o }); };
  const hideHorses = () => { for (const n of MOUNTED) horses[n].visible = false; };
  const pathOf = (keys, name, o = {}) => R.ridePath(keys, { groundAt: () => GY, horse: horses[name], ...o });

  // ---- the arrows
  const arrowGroup = new T.Group(); arrowGroup.name = 'arrows'; scene.add(arrowGroup);
  const pool = Array.from({ length: 34 }, () => { const m = makeWarArrow(); const s = makeArrowStreak({ color: 0xfff4d8, opacity: .55, width: .03 }); m.visible = false; s.visible = false; arrowGroup.add(m, s); return { m, s }; });
  const hideArrows = () => { for (const a of pool) { a.m.visible = false; a.s.visible = false; } };
  const land = (a, p, dir, streak) => { a.m.visible = true; placeArrow(a.m, p, dir); a.s.visible = !!streak; if (streak) { a.s.position.copy(p).addScaledVector(dir, -streak / 2); a.s.quaternion.setFromUnitVectors(v(0, 0, 1), dir); a.s.scale.set(1, 1, streak); } };
  const DOWN = 45 * D2R, V_IMPACT = 45, G_IMPACT = 9.8, LEAD = 2.0;
  const landing = (events, t, way = [1, 0]) => { now.t = t; hideArrows(); for (const [i, e] of events.entries()) { const tau = e.hit - t; if (tau > LEAD) continue; const tip = e.tip(); if (!tip) continue; if (tau <= 0) { land(pool[i], tip, e.dir ?? v(way[0] * .6, -1, way[1] * .6).normalize(), 0); continue; } const vx = V_IMPACT * Math.cos(DOWN), vy = -V_IMPACT * Math.sin(DOWN); const p = v(tip.x - way[0] * vx * tau, tip.y - vy * tau - .5 * G_IMPACT * tau * tau, tip.z - way[1] * vx * tau); const d = v(way[0] * vx, vy + G_IMPACT * tau, way[1] * vx).normalize(); land(pool[i], p, d, Math.hypot(vx, vy + G_IMPACT * tau) / 30); } };

  // ---- the copies
  const CROWD_OF = { qiInf1: 'qi', qiInf2: 'qi', qiInf3: 'qi', qiArch1: 'arch', qiArch2: 'arch', qiCav1: 'qcav', qiCav2: 'qcav', qiChamp: 'qcav', qiChase: 'qcav', qiSkirm: 'qi', rdInf1: 'rd', rdInf2: 'rd', rdInf3: 'rd', rdCav: 'rcav', rdChamp: 'rcav', rdSkirm: 'rd' };
  let HIDE_NOW = new Set();
  const nearLens = (f, cam, r = 2.3) => (f.x - cam.pos.x) ** 2 + (f.z - cam.pos.z) ** 2 < r * r;
  const inCone = (f, cam, plane) => { const q = toScreen(cam, v(f.x, GY + 1.62 * (f.tall ?? 1), f.z)); return q.z > .2 && Math.abs(q.x) < 1.05 && Math.abs(q.y) < 1.02 && q.z < plane - .8; };
  let DRAWN = {};
  function drawCrowds(t, cam, close) {
    DRAWN = {}; const plane = cam.look.distanceTo(cam.pos);
    for (const u of battle.units) {
      const k = CROWD_OF[u.id]; if (!k) continue;
      let L = battle.list(u.id, t).map(s => ({ ...s, key: s.id, y: GY, ...(s.kind === 'horse' ? { phase: (s.phase ?? 0) * (u.side === 'qi' ? 1.25 : 1.5), stride: clamp(s.speed / 10), gallop: clamp((s.speed - 5) / 6) } : {}) }));
      if (HIDE_NOW.size) L = L.filter(f => !HIDE_NOW.has(f.id));
      L = L.filter(f => !nearLens(f, cam) && !(close && inCone(f, cam, plane)));
      (DRAWN[k] ??= []).push(...L);
    }
    for (const [k, c] of Object.entries(crowds)) { const L = DRAWN[k] ?? []; if (!L.length) { c.army.hide(); for (const m of c.meshes) m.visible = false; continue; } c.army.draw(L); for (const m of c.meshes) m.visible = true; }
  }
  const skyArrows = pool.slice(24);
  function drawSkyArrows(t, pick) {
    let n = 0;
    for (const a of battle.arrows) { if (!pick(a)) continue; if (t < a.t0) continue; const e = AB.arrowAt(a, t); if (!e.flying) continue; if (n >= skyArrows.length) break; const g = skyArrows[n++]; const p = v(...e.p), dir = v(...e.d).normalize(); g.m.visible = true; placeArrow(g.m, p, dir); const len = 1.8; g.s.visible = true; g.s.position.copy(p).addScaledVector(dir, -len / 2); g.s.quaternion.setFromUnitVectors(v(0, 0, 1), dir); g.s.scale.set(1, 1, len); }
    for (let i = n; i < skyArrows.length; i++) { skyArrows[i].m.visible = false; skyArrows[i].s.visible = false; }
  }

  const ids = (unit, from, to) => Array.from({ length: to - from + 1 }, (_, i) => `${unit}:${from + i}`);
  const wing = [...ids('qiSkirm', 0, 4), ...ids('rdSkirm', 0, 4)];
  const HIDE = {
    plan: new Set(), haldorFace: new Set(), order: new Set(), chief: new Set(),
    stepOff: new Set(ids('qiInf3', 7, 11)), anvilMarch: new Set(ids('qiInf3', 7, 11)),
    archersReady: new Set([...ids('qiArch2', 4, 7), ...ids('qiArch2', 12, 15)]), firstVolley: new Set([...ids('qiArch2', 4, 7), ...ids('qiArch2', 12, 15)]), archersOrder: new Set([...ids('qiArch2', 4, 7), ...ids('qiArch2', 12, 15)]),
    volleyLands: new Set(ids('rdInf3', 0, 4)), peek: new Set(ids('rdInf3', 0, 4)), volley2Lands: new Set(ids('rdInf1', 0, 4)), champOut: new Set(['qiChamp:0']), champsClose: new Set(['qiChamp:0', 'rdChamp:0']), champFace: new Set(['qiChamp:0', 'rdChamp:0']), champPass: new Set(['qiChamp:0', 'rdChamp:0']), champFall: new Set(['rdChamp:0']), raiderBreak: new Set(ids('qiChase', 0, 2)),
    turner: new Set([...ids('rdInf3', 60, 64), ...ids('qiCav2', 0, 4)]), saddleCut: new Set([...ids('rdInf3', 60, 64), ...ids('qiCav2', 0, 4)]),
    bowl: new Set(['rdInf3:61', ...ids('qiCav2', 0, 4)]), pullUp: new Set(['rdInf3:61', ...ids('qiCav2', 0, 4)]),
    rout: new Set(['rdInf3:61', ...ids('qiCav2', 0, 4)]), lastOfRout: new Set(['rdInf3:61', ...ids('qiCav2', 0, 4)]),
    haldorEnd: new Set([...ids('qiCav2', 0, 4), ...ids('qiSkirm', 0, 4), ...ids('rdInf1', 0, 71), ...ids('rdInf2', 0, 71), ...ids('rdInf3', 0, 71), ...ids('rdCav', 0, 11), ...ids('rdSkirm', 0, 4), 'rdChamp:0']),
    hammerCharge: new Set(ids('qiCav2', 0, 4)), cavClose: new Set(ids('qiCav2', 0, 4)), cavClash: new Set([...ids('qiCav2', 0, 4), 'rdCav:2', 'rdCav:10']),
    chaseDraw: new Set([...ids('qiCav2', 0, 4), ...ids('qiChase', 0, 2)]), chaseHit: new Set([...ids('qiCav2', 0, 4), ...ids('qiChase', 0, 2), 'rdCav:8']), chaseDown: new Set([...ids('qiCav2', 0, 4), ...ids('qiChase', 0, 2), 'rdCav:8']),
    ...Object.fromEntries(CUT.filter(s => s.at >= AT.footMeet - .01 && s.at < AT.turner).map(s => [s.id, new Set(wing)])),
  };

  const stage = {}, CAMS = {}, BASE_CAM = {};
  /** Pose the shot at `probe`, then give it its own lens (every one of the few sharp). */
  const finish = (id, probe, fs, behind = 8) => { BASE_CAM[id] = BASE_CAM[id] ?? CAMS[id]; CAMS[id] = BASE_CAM[id]; stage[id](probe); CAMS[id] = t => CS.fewSharp(BASE_CAM[id](t), heads(...fs), { behind }); };

  // ================================================================== Act I
  // S01 plan: two hosts from high behind Qi's right rear
  {
    const wide = CS.turningWide({ at: AT.plan, len: END.plan - AT.plan, centre: [-8, GY, 20], az: [-52, -30], r: [124, 116], h: [58, 52], drift: [3, -4], fov: 46, roll: [-1.5, 1.5] });
    CAMS.plan = t => CS.deepLens(wide(t), v(-8, GY + 1, 20), 9);
    const haldor = pathOf([[0, -27.5, 0], [54, -27.5, 0]], 'HALDOR');
    const B = markOf([-27.5, 0], 125), guards = [['QF1', -2.5, -.2], ['QF2', -1.3, .25], ['QF3', 1.35, -.25], ['QF4', 2.6, .15]];
    stage.plan = t => { ride('HALDOR', haldor, t, {}); guards.forEach(([n, s, d], i) => { const [x, z] = B(s, d); put(cast[n], x, z, EAST + .1 * (i - 1.5), t, A.idle(70 + i, { base: P(cast[n]).heroStand, kinds: ['shiftFoot', 'glance'] })(t)); }); drawCrowds(t, CAMS.plan(t), false); };
  }

  // S02 haldorFace: the cut lands on his face
  {
    const haldor = pathOf([[0, -27.5, 0], [54, -27.5, 0]], 'HALDOR'), B = markOf([-27.5, 0], 125), guards = [['QF1', -2.5, -.2], ['QF2', -1.3, .25], ['QF3', 1.35, -.25], ['QF4', 2.6, .15]];
    stage.haldorFace = t => { ride('HALDOR', haldor, t, { armR: [.38, -.05], elbowR: 1.15, headYaw: .42 * on(t, 2.75, 2.95) - .28 * on(t, 3.1, 3.35), lean: .02 }); guards.forEach(([n, s, d], i) => { const [x, z] = B(s, d); put(cast[n], x, z, EAST + .1 * (i - 1.5), t, A.idle(70 + i, { base: P(cast[n]).heroStand, kinds: ['shiftFoot', 'glance'] })(t)); }); drawCrowds(t, CAMS.haldorFace(t), true); };
    CAMS.haldorFace = () => ({ pos: v(0, 0, 0), look: v(0, 0, -1), fov: 30, roll: 0 });
    stage.haldorFace(2.8);
    const c0 = frameFor(cast.HALDOR, { size: 2.3, height: 'chest', side: 'frontRight', tilt: 6, fov: 30, x: .08 });
    BASE_CAM.haldorFace = pushIn(() => ({ pos: c0.pos.clone(), look: c0.look.clone(), fov: c0.fov, roll: c0.roll }), { from: AT.haldorFace, rate: .08, arc: 2 });
    finish('haldorFace', 3.0, [cast.HALDOR], 9);
  }

  // S03 order: the sword up at 4.37, levelled by 5.15, four guards answering on four frames
  {
    const M = [-27.5, 0], B = markOf(M, 125), guards = [['QF1', -2.5, -.2], ['QF2', -1.3, .25], ['QF3', 1.35, -.25], ['QF4', 2.6, .15]];
    const acts = {};
    for (const [n, [s, d]] of guards.map(([n, s, d]) => [n, [s, d]])) {
      const f = cast[n], PP = P(f), up = { ...PP.commandRaise, ...A.reach(f, PP.commandRaise, { side: 'R', toward: [.16, 1, .12], extend: 1, blade: 'arm' }) }, low = { ...PP.commandSlouch, ...A.reach(f, PP.commandSlouch, { side: 'R', toward: [.25, -.6, .4], extend: .9, blade: [.4, -.3, .8] }) };
      const at = 4.5 + ['QF3', 'QF1', 'QF2', 'QF4'].indexOf(n) * .22;
      acts[n] = A.act(f, { base: A.idle(71 + s * 10, { base: n === 'QF2' ? PP.shieldBrace : PP.heroStand, kinds: ['shiftFoot', 'glance'] }), beats: [{ name: 'the answer', at, wind: low, hit: up, anticipation: 6, top: 2, strike: 3, hold: 12, settle: 10, then: n === 'QF1' ? up : low, show: false }] });
    }
    const haldor = pathOf([[0, -27.5, 0], [5.15, -27.5, 0], [5.7, -26.7, 0], [54, -26.7, 0]], 'HALDOR');
    const PH = P(cast.HALDOR), upP = { ...PH.commandRaise, ...A.reach(cast.HALDOR, PH.commandRaise, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }) }, lvlP = A.pointArm(cast.HALDOR, PH.heroStand, [1, .03, 0]), lowP = { ...PH.heroStand, ...A.reach(cast.HALDOR, PH.heroStand, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }) };
    stage.order = t => {
      const toUp = on(t, 4.02, 4.37), toLevel = on(t, 4.78, 5.15);
      const q = A.blendPose(A.blendPose(lowP, upP, toUp, cast.HALDOR), lvlP, toLevel, cast.HALDOR);
      ride('HALDOR', haldor, t, { armR: q.armR, elbowR: q.elbowR, wristR: q.wristR, headYaw: t < 4.9 ? .06 : -.04, lean: .03 });
      for (const [n, s, d] of guards) { const [x, z] = B(s, d); put(cast[n], x, z, EAST + .15, t, acts[n](t)); }
      drawCrowds(t, CAMS.order(t), true);
    };
    CAMS.order = () => ({ pos: v(0, 0, 0), look: v(0, 0, -1), fov: 40, roll: 0 });
    stage.order(4.6);
    const c0 = frameFor(cast.HALDOR, { size: .46, height: 'knee', side: 35, fov: 40, weapon: 1, also: [cast.QF1, cast.QF2, cast.QF3, cast.QF4], margin: .1 });
    BASE_CAM.order = pushIn(truck(() => ({ pos: c0.pos.clone(), look: c0.look.clone(), fov: c0.fov, roll: 0 }), { from: AT.order, across: .12 }), { from: AT.order, rate: .03, arc: 1.5 });
    finish('order', 4.5, [cast.HALDOR, cast.QF1, cast.QF2, cast.QF3, cast.QF4], 9);
  }

  // S04 chief: his axe up, four boards
  {
    const M = [3.2, 0], B = markOf(M, 222), guards = [['RF1', -2.5, .2], ['RF2', -1.25, -.15], ['RF3', 1.3, .1], ['RF4', 2.55, -.1]];
    const acts = {};
    for (const [n, s, d] of guards) {
      const f = cast[n], PP = P(f), up = S.aimBoard(f, { ...PP.shieldBrace, armL: PP.shieldHigh?.armL ?? PP.shieldBrace.armL }, { normal: [0, .15, 1] });
      acts[n] = A.act(f, { base: A.idle(81 + s * 10, { base: PP.shieldBrace, kinds: ['shiftFoot', 'glance'] }), beats: [{ name: 'the board', at: 6.0 + (.5 + .2 * s), wind: PP.shieldBrace, hit: up, anticipation: 4, top: 1, strike: 6, hold: 18, settle: 12, then: up, show: false }] });
    }
    const CP = P(cast.CHIEF), axeUp = { ...CP.commandRaise, ...A.reach(cast.CHIEF, CP.commandRaise, { side: 'R', toward: [.25, 1, .1], extend: 1, blade: 'arm' }) }, axeLow = { ...CP.ready, ...A.reach(cast.CHIEF, CP.ready, { side: 'R', toward: [.3, -.6, .35], extend: .9, blade: [.4, -.2, .9] }) };
    const chiefAct = A.act(cast.CHIEF, { base: A.idle(91, { base: CP.heroStand, kinds: ['shiftFoot', 'glance'], carry: 'R' }), beats: [{ name: 'the axe', at: 6.40, wind: axeLow, hit: axeUp, anticipation: 7, top: 2, strike: 3, hold: 14, settle: 12, then: { ...CP.ready, ...A.reach(cast.CHIEF, CP.ready, { side: 'R', toward: [.5, -.2, .65], extend: .7, blade: 'arm' }) }, show: false }] });
    stage.chief = t => { const [cx, cz] = B(0, -.3); put(cast.CHIEF, cx, cz, WEST, t, chiefAct(t)); for (const [n, s, d] of guards) { const [x, z] = B(s, d); put(cast[n], x, z, WEST + .1, t, acts[n](t)); } drawCrowds(t, CAMS.chief(t), true); };
    CAMS.chief = () => ({ pos: v(0, 0, 0), look: v(0, 0, -1), fov: 40, roll: 0 });
    stage.chief(6.4);
    const c0 = frameFor(cast.CHIEF, { size: .62, height: 'waist', side: -48, fov: 40, weapon: 1, also: [cast.RF1, cast.RF2, cast.RF3, cast.RF4], margin: .08 });
    BASE_CAM.chief = pushIn(truck(() => ({ pos: c0.pos.clone(), look: c0.look.clone(), fov: c0.fov, roll: 0 }), { from: AT.chief, across: -.1 }), { from: AT.chief, rate: .04 });
    finish('chief', 6.4, [cast.CHIEF, cast.RF1, cast.RF2, cast.RF3, cast.RF4], 9);
  }

  // S05 stepOff: five of the anvil off the mark behind their boards
  {
    const few = ['QF5', 'QF6', 'QF7', 'QF8', 'QF9'], marks = [[-2.5, 0], [-1.25, .2], [0, -.15], [1.25, .15], [2.5, -.1]], M0 = [-27.9, 30.4], B = markOf(M0, 140);
    const starts = [2, 5, 0, 7, 13];
    stage.stepOff = t => {
      for (const [i, n] of few.entries()) {
        const [x0, z] = B(...marks[i]), x = x0 + 2.4 * on(t, 7.4, 8.4), start = 7.4 + starts[i] * F, sp = 3.0 * on(t, start, start + .4);
        const w = { x, z, yaw: EAST, phase: Math.max(0, t - start) * PI * AB.cadence(3) * (.96 + .015 * i), stride: AB.strideOf(sp), run: clamp(sp / 5.8), speed: sp };
        const PP = P(cast[n]), body = A.runStyle(w, { carry: 'shield', weight: 1, who: A.groupRun(5, 3)[i] }), brd = S.aimBoard(cast[n], body, { normal: [0, .05, 1] });
        put(cast[n], x, z, EAST, t, { ...body, armL: brd.armL, elbowL: brd.elbowL, wristL: brd.wristL, lean: .12 });
      }
      drawCrowds(t, CAMS.stepOff(t), true);
    };
    CAMS.stepOff = t => { const k = (t - AT.stepOff) / (END.stepOff - AT.stepOff), M = [lerp(M0[0], M0[0] + 2.4, k), M0[1]], L = lensAt(M, 140, lerp(5.4, 4.9, k)); return { pos: v(L[0], GY + lerp(.35, .6, k), L[1]), look: v(M[0], GY + lerp(.95, 1.15, k), M[1]), fov: 40, roll: .02 * Math.sin(t * 3) }; };
    finish('stepOff', 8.0, few.map(n => cast[n]), 8.5);
  }

  // ================================================================== Act II · the archers
  const ARCH_M = [-49.5, 26.3], ARCH_MARKS = { CAP: [-2.6, -.25], AR1: [-1.3, 0], AR2: [-.1, .15], AR3: [1.15, -.05], AR4: [2.35, .1] };
  const kneelPose = { footL: [-.19, .12, 0], footR: [.17, -.2, 0], hips: [0, -.03, .44] };
  const standPose = { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] };
  const ARCHERS = {};
  {
    const B = markOf(ARCH_M, 150), CAP = cast.CAP, PP = P(CAP);
    const capArm = { ...PP.commandRaise, ...A.reach(CAP, PP.commandRaise, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }) }, capDown = A.pointArm(CAP, PP.heroStand, [0, .05, 1]);
    const capAct = A.act(CAP, { base: A.idle(101, { base: PP.heroStand, kinds: ['glance', 'shiftFoot'] }), beats: [{ name: 'draw!', at: 8.75, wind: PP.ready, hit: capArm, anticipation: 5, top: 1, strike: 3, hold: 18, settle: 8, then: capArm, show: false }, { name: 'loose!', at: 10.40, wind: capArm, hit: capDown, anticipation: 2, top: 0, strike: 2, hold: 8, settle: 10, then: capDown, show: false }] });
    const order1 = AR.rankOrder(4, { order: 10.40, react: [.2, .5], since: 8.40, seed: 11 }), order2 = AR.rankOrder(4, { order: 28.167, react: [.2, .5], since: 27.2, seed: 9 });
    const SLOT1 = { AR2: 0, AR3: 1, AR1: 2, AR4: 3 }, SLOT2 = { AR3: 0, AR1: 1, AR4: 2, AR2: 3 };
    for (const n of ['AR1', 'AR2', 'AR3', 'AR4']) {
      const f = cast[n], kneel = n === 'AR1' || n === 'AR3', bodyForm = kneel ? kneelPose : standPose;
      const bodyAt = (x, z) => () => { const r = A.resolve(f, { x, z, yaw: yawTo(1, 0), y: GY }, bodyForm); return { ...r.q, x: r.x, z: r.z, yaw: r.yaw, y: GY }; };
      const archer = AR.createArcher(f, { hand: 'L', root: arrowGroup, pose: q => { const { x, z, yaw, phase = 0, stride = 0, ...rest } = q; pose(f, { x, z, yaw, phase, stride }, now.t, rest); } });
      const part = (M, beta, ord, slot) => { const [s, d] = ARCH_MARKS[n], [x, z] = markOf(M, beta)(s, d); return { seq: archer.shots([{ release: AR.releaseAt(ord[slot].release), target: [x + 45, GY + 40, z], speed: 50, arc: 'low', stick: null, beats: { ...ord[slot].beats, take: false }, bodyAt: bodyAt(x, z), then: 'lower', clear: .3 }]), x, z }; };
      ARCHERS[n] = { f, archer, a: part(ARCH_M, 150, order1, SLOT1[n]), b: part([-29.9, 26.3], 128, order2, SLOT2[n]) };
    }
    AR.solveShots([...Object.values(ARCHERS).flatMap(a => [a.a.seq, a.b.seq])]);
    const stageA = (t, which) => {
      now.t = t;
      const M = which === 1 ? ARCH_M : [-29.9, 26.3], beta = which === 1 ? (t < AT.firstVolley ? 150 : 142) : 128, [cx, cz] = markOf(M, beta)(...ARCH_MARKS.CAP);
      put(CAP, cx, cz, EAST, t, capAct(t));
      for (const n of ['AR1', 'AR2', 'AR3', 'AR4']) { const A_ = ARCHERS[n], part = which === 1 ? A_.a : A_.b; part.seq.at(t, part.seq.list[0].bodyAt(t)); for (const sh of part.seq.list) if (t > sh.release + .5 || t < sh.release) { sh.mesh.visible = false; if (sh.streak) sh.streak.visible = false; } }
      drawCrowds(t, CAMS[which === 1 ? (t < AT.firstVolley ? 'archersReady' : 'firstVolley') : 'archersOrder'](t), true);
    };
    stage.archersReady = t => stageA(t, 1); stage.firstVolley = t => stageA(t, 1); stage.archersOrder = t => stageA(t, 2);
    CAMS.archersReady = t => { const k = (t - AT.archersReady) / (END.archersReady - AT.archersReady), L = lensAt(ARCH_M, 150, 6.0 - .5 * k); return { pos: v(L[0], GY + .7 + .04 * k, L[1]), look: v(ARCH_M[0] - .3 * k, GY + 1.05, ARCH_M[1]), fov: 42, roll: -.01 * k }; };
    CAMS.firstVolley = t => { const k = (t - AT.firstVolley) / (END.firstVolley - AT.firstVolley), L = lensAt(ARCH_M, 142, 5.0 - .2 * k); return { pos: v(L[0], GY + 1.45 + .02 * k, L[1]), look: v(ARCH_M[0], GY + 1.35, ARCH_M[1]), fov: 34, roll: 0 }; };
    CAMS.archersOrder = t => { const k = (t - AT.archersOrder) / (END.archersOrder - AT.archersOrder), L = lensAt([-29.9, 26.3], 128, 5.6 - .4 * k); return { pos: v(L[0], GY + 1.5, L[1] + .4 * k), look: v(-29.9, GY + 1.3, 26.3), fov: 38, roll: .01 }; };
    const fs = [cast.CAP, cast.AR1, cast.AR2, cast.AR3, cast.AR4];
    finish('archersReady', 9.0, fs, 9); finish('firstVolley', 10.5, fs, 8); finish('archersOrder', 28.6, fs, 8);
  }

  // S08 anvilMarch: five at the double, boards up, the volley going over
  {
    const few = ['QF5', 'QF6', 'QF7', 'QF8', 'QF9'], marks = [[-2.4, .1], [-1.2, -.1], [0, .15], [1.2, -.15], [2.4, 0]];
    stage.anvilMarch = t => {
      const mx = lerp(-16.2, -11.7, (t - AT.anvilMarch) / (END.anvilMarch - AT.anvilMarch)), B = markOf([mx, 30.4], 106);
      for (const [i, n] of few.entries()) {
        const [x, z] = B(...marks[i]), w = { x, z, yaw: EAST, phase: (t - AT.anvilMarch) * PI * AB.cadence(3.2) * (.93 + .03 * i) + i, stride: AB.strideOf(3.2), run: 1, speed: 3.2 };
        const PP = P(cast[n]), body = A.runStyle(w, { carry: 'shield', weight: 1, who: A.groupRun(5, 9)[i] }), brd = S.aimBoard(cast[n], body, { normal: [0, .05, 1] });
        put(cast[n], x, z, EAST, t, { ...body, armL: brd.armL, elbowL: brd.elbowL, wristL: brd.wristL, lean: .15 });
      }
      drawSkyArrows(t, a => a.t0 > 10.3 && a.t0 < 12.6);
      drawCrowds(t, CAMS.anvilMarch(t), true);
    };
    CAMS.anvilMarch = t => { const k = (t - AT.anvilMarch) / (END.anvilMarch - AT.anvilMarch), M = [lerp(-16.2, -11.7, k), 30.4]; return { pos: v(M[0] + 5.6, GY + 1.15 + .35 * k, M[1] + 1.6), look: v(M[0], GY + 1.2 + .15 * k, M[1]), fov: 38, roll: .01 }; };
    finish('anvilMarch', 12.0, few.map(n => cast[n]), 8);
  }

  // S09 volleySky
  {
    const cam = t => { const k = (t - AT.volleySky) / (END.volleySky - AT.volleySky); return { pos: v(-4, GY + 1.3, 47), look: v(lerp(-17, 2, k), GY + lerp(12.5, 7.5, k), lerp(22, 26, k)), fov: 52, roll: lerp(-3, 0, k) * D2R }; };
    CAMS.volleySky = t => CS.deepLens(cam(t), v(0, GY + 10, 24), 8);
    stage.volleySky = t => { for (const f of Object.values(cast)) f.visible = false; hideArrows(); drawSkyArrows(t, a => a.t0 > 10.2 && a.t0 < 12.4); drawCrowds(t, CAMS.volleySky(t), false); };
  }

  // S10 volleyLands
  {
    const M = [12.2, 30.7], B = markOf(M, 222), names = ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'], marks = { RF9: [-2.5, .1], RF8: [-1.25, -.1], RF7: [0, 0], RF6: [1.25, .15], RF5: [2.5, -.1] };
    const hit5 = AT.volleyLands + 26 * F;
    const [x5, z5] = B(...marks.RF5), fall5 = A.collapse(cast.RF5, { at: hit5, kind: 'fold', from: P(cast.RF5).shieldBrace, mark: { x: x5, z: z5, yaw: WEST }, ground: GY });
    const ev = [
      { hit: AT.volleyLands + 10 * F, board: 'RF7' }, { hit: AT.volleyLands + 12 * F, snow: [-1.8, -.7] }, { hit: AT.volleyLands + 14 * F, board: 'RF9' },
      { hit: AT.volleyLands + 17 * F, board: 'RF6' }, { hit: AT.volleyLands + 19 * F, snow: [1.9, .5] }, { hit: AT.volleyLands + 21 * F, board: 'RF8' },
      { hit: AT.volleyLands + 24 * F, board: 'RF7' }, { hit: hit5, body: 'RF5' }, { hit: AT.volleyLands + 29 * F, snow: [-2.2, .4] },
      { hit: AT.volleyLands + 31 * F, board: 'RF9' }, { hit: AT.volleyLands + 34 * F, board: 'RF6' }, { hit: AT.volleyLands + 38 * F, snow: [2.2, -.6] }, { hit: AT.volleyLands + 41 * F, board: 'RF5' },
    ].map(e => ({ ...e, tip: () => { if (e.snow) { const [x, z] = B(...e.snow); return v(x, GY + .45, z); } const [s, d] = marks[e.board ?? e.body], [x, z] = B(s, d); return e.body ? v(x + .18, GY + .95 - .45 * clamp((now.t - e.hit) / .7), z + .06) : v(x + .2, GY + (e.board === 'RF7' ? 1.66 : e.board === 'RF9' ? 1.52 : 1.42), z + .04); }, dir: v(.45, -1, .08).normalize() }));
    stage.volleyLands = t => {
      for (const n of names) {
        const [x, z] = B(...marks[n]), f = cast[n], PP = P(f), dead = n === 'RF5' ? clamp((t - hit5) / .75) : 0;
        const brd = S.aimBoard(f, { ...PP.shieldBrace, armL: PP.shieldHigh?.armL ?? PP.shieldBrace.armL }, { normal: [0, .78, .3] });
        if (n === 'RF5' && t >= hit5) put(f, x5, z5, WEST, t, fall5(t));
        else put(f, x, z, WEST + .08, t, { ...A.idle(121 + x * 10, { base: PP.shieldBrace, kinds: ['shiftFoot', 'glance'] })(t), armL: brd.armL, elbowL: brd.elbowL, wristL: brd.wristL, crouch: .24, headPitch: .04 });
      }
      landing(ev, t); drawCrowds(t, CAMS.volleyLands(t), true);
    };
    CAMS.volleyLands = t => { const k = (t - AT.volleyLands) / (END.volleyLands - AT.volleyLands), L = lensAt(M, 222, 5.2 - .3 * k); return { pos: v(L[0], GY + 1.0 + .25 * k, L[1]), look: v(M[0], GY + 1.05, M[1]), fov: 42, roll: -.02 }; };
    finish('volleyLands', 14.0, names.map(n => cast[n]), 8);
  }

  // S11 peek: one man rises over his bristling board
  {
    const LM = [12.2, 30.7], [x, z] = markOf(LM, 215)(0, 0), [x6, z6] = markOf(LM, 215)(1.3, .1);
    const pre = [{ hit: AT.peek - .4, tip: () => v(x + .2, GY + 1.58, z + .05) }, { hit: AT.peek - .4, tip: () => v(x - .18, GY + 1.52, z + .04) }];
    const late = [{ hit: AT.peek + 4 * F, tip: () => v(x + .35, GY + .45, z + 1.1) }, { hit: AT.peek + 9 * F, tip: () => v(x + .18, GY + 1.58, z + .08) }];
    stage.peek = t => {
      const f = cast.RF7, PP = P(f), rise = on(t, AT.peek + .45, AT.peek + .7), brd = S.aimBoard(f, A.blendPose(PP.shieldHigh, PP.shieldBrace, .5, f), { normal: [0, .5 + .35 * rise, .65] });
      put(f, x, z, WEST + .1, t, { ...A.blendPose(PP.shieldBrace, PP.heroStand, rise * .35, f), armL: brd.armL, elbowL: brd.elbowL, wristL: brd.wristL, crouch: .3 * (1 - rise) });
      const f6 = cast.RF6, P6 = P(f6); put(f6, x6, z6, WEST, t, A.blendPose(P6.shieldBrace, P6.shieldCrush, .55, f6));
      landing([...pre, ...late], t); drawCrowds(t, CAMS.peek(t), true);
    };
    CAMS.peek = () => ({ pos: v(0, 0, 0), look: v(0, 0, -1), fov: 30, roll: 0 });
    stage.peek(15.45);
    const c0 = frameFor(cast.RF7, { size: 1.5, height: 'chest', side: 'frontLeft', fov: 30, also: [cast.RF6] });
    BASE_CAM.peek = pushIn(() => ({ pos: c0.pos.clone(), look: c0.look.clone(), fov: c0.fov, roll: 0 }), { from: AT.peek, rate: .06 });
    finish('peek', 15.45, [cast.RF7, cast.RF6], 8);
  }

  // ================================================================== Act II · the champions
  const QM = R.mountMeasure(horses.QC, cast.QC), RM = R.mountMeasure(horses.RC, cast.RC);
  const QC_PATH = pathOf([[0, -31.9, 52], [15.9, -31.9, 52], [19.33, 6.2, 52], [20, 16, 52], [24, 34, 52], [54, 44, 52]], 'QC');
  const RC_PATH = pathOf([[0, 40, 53.8], [15.9, 30, 53.8], [19.33, 6.2, 53.8], [20, -2, 53.8], [24, -26, 53.8], [54, -40, 53.8]], 'RC');
  const QC_ARM = () => { const f = cast.QC; return A.reach(f, P(f).ready, { side: 'R', toward: [1, -.02, .35], extend: 1, blade: 'arm' }); };
  const RC_BOARD = () => S.aimBoard(cast.RC, { ...P(cast.RC).shieldBrace, armL: P(cast.RC).shieldHigh?.armL ?? P(cast.RC).shieldBrace.armL }, { normal: [0, .1, 1] });
  // S12 champOut
  {
    stage.champOut = t => { const q = QC_ARM(); ride('QC', QC_PATH, t, { armR: q.armR, elbowR: q.elbowR, wristR: q.wristR, lean: .02 }); drawCrowds(t, CAMS.champOut(t), true); };
    const cam = t => travelCam(s => QC_PATH.at(s), { side: 1, dist: 2.4, height: .64 * QM.head, lookUp: .56 * QM.head, fov: 30, ahead: 8.4, gain: -.5, aim: 1, ground: GY, from: AT.champOut })(t);
    CAMS.champOut = cam; stage.champOut(AT.champOut + .8);
    CAMS.champOut = t => CS.fewLens(cam(t), headOf(cast.QC), { behind: 6 });
  }
  // S13 champsClose: from behind RC, QC growing
  {
    const cam = t => { const r = RC_PATH.at(t), q = QC_PATH.at(t), fx = -Math.sin(r.yaw), fz = -Math.cos(r.yaw), rx = Math.cos(r.yaw), rz = -Math.sin(r.yaw), back = 4.5 * RM.head, side = 1.48 * RM.head; return { pos: v(r.x - fx * back + rx * side, GY + RM.head * 1.42, r.z - fz * back + rz * side), look: v(lerp(r.x, q.x, .5) - fz * .3, GY + RM.head * .92, lerp(r.z, q.z, .5) + fx * .3), fov: 20, roll: .02 }; };
    stage.champsClose = t => { ride('QC', QC_PATH, t, QC_ARM()); const b = RC_BOARD(); ride('RC', RC_PATH, t, { armL: b.armL, elbowL: b.elbowL, wristL: b.wristL }, { hands: 'none' }); drawCrowds(t, cam(t), true); };
    CAMS.champsClose = cam; stage.champsClose(AT.champsClose + .6);
    CAMS.champsClose = t => CS.fewSharp(cam(t), [headOf(cast.QC), headOf(cast.RC)], { behind: 6 });
  }
  // S14 champFace: the board comes up
  {
    const cam = t => { const r = RC_PATH.at(t), fx = -Math.sin(r.yaw), fz = -Math.cos(r.yaw), rx = Math.cos(r.yaw), rz = -Math.sin(r.yaw), d = (2.52 - .5 * (t - AT.champFace)) * RM.head; return { pos: v(r.x + fx * d - rx * .3 * RM.head, GY + RM.head * .98, r.z + fz * d - rz * .3 * RM.head), look: v(r.x, GY + RM.head * .62, r.z), fov: 36, roll: .015 }; };
    stage.champFace = t => { const up = on(t, AT.champFace + .35, AT.champFace + .55), b = RC_BOARD(); ride('RC', RC_PATH, t, { armL: b.armL, elbowL: b.elbowL, wristL: b.wristL, twist: -.08 * up }, { hands: 'none' }); drawCrowds(t, cam(t), true); };
    CAMS.champFace = cam; stage.champFace(AT.champFace + .6);
    CAMS.champFace = t => CS.fewLens(cam(t), headOf(cast.RC), { behind: 5 });
  }
  // S15 champPass: a blade ridden into a board
  {
    const cam = t => { const q = QC_PATH.at(t), r = RC_PATH.at(t); return { pos: v(q.x - 2.6, GY + 1.95, q.z + 3.6), look: v(r.x, GY + 1.35, r.z), fov: 40, roll: .01 }; };
    stage.champPass = t => {
      const k = on(t, AT.champPass + 7 * F, AT.champPass + 11 * F);
      const q = QC_ARM(), b = RC_BOARD();
      ride('QC', QC_PATH, t, { ...q, lean: -.05 * k });
      ride('RC', RC_PATH, t, { armL: b.armL, elbowL: b.elbowL, wristL: b.wristL, lean: -.16 * k, twist: -.12 * k }, { hands: 'none' });
      drawCrowds(t, cam(t), true);
    };
    CAMS.champPass = cam;
  }
  // S16 champFall: back over the croup, and his horse runs on
  {
    const fall = R.unseat(horses.RC, cast.RC, RC_PATH, { at: AT.champFall + 2 * F, kind: 'back', groundAt: () => GY });
    const cam = t => { const h = fall(t), p = h ? v(h.x, GY + 1.3, h.z) : v(cast.RC.getWorldPosition(v()).x, GY + 1.3, 53); return { pos: v(6.2 - 3.1, GY + 1.05, 56.4 + .25 * (t - AT.champFall)), look: p, fov: 42, roll: .01 }; };
    stage.champFall = t => { horses.RC.visible = true; horses.RC.pose(RC_PATH.at(t)); const q = fall(t); now.t = t; if (q) { pose(cast.RC, { x: q.x, z: q.z, yaw: q.yaw, phase: 0, stride: 0 }, t, q); R.finishFall(cast.RC, q); } else { const b = RC_BOARD(); MOUNTS.RC.put({ ...MOUNTS.RC.keys(RC_PATH.at(t), { hands: 'none', path: RC_PATH, extra: { armL: b.armL, elbowL: b.elbowL, wristL: b.wristL } }) }); } drawCrowds(t, cam(t), true); };
    CAMS.champFall = cam;
  }

  // ================================================================== Act II · the hammer
  const QP = [1, 2, 3, 4, 5].map(k => pathOf([[0, -34 - 2 * k, 74 - 3 * k], [19.9, -30 - 2 * k, 68 - 2 * k], [23, 8 - 2 * k, 66 + 2 * k], [24.5, 12 - 2 * k, 64 + 2 * k], [31, 24 - k, 58 + k], [54, 40 - k, 68 + k]], 'QR' + k));
  // S17 hammerCharge: five at the gallop
  {
    const cam = t => { const p = QP[4].at(t), fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw), rx = Math.cos(p.yaw), rz = -Math.sin(p.yaw), d = 3.3 * QM.head; return { pos: v(p.x + fx * d + rx * .22, GY + 2.2, p.z + fz * d + rz * .22), look: v(p.x - fx * 1.2, GY + 1.7, p.z - fz * 1.2), fov: 46, roll: .02 }; };
    stage.hammerCharge = t => { for (let k = 1; k <= 5; k++) { const q = A.reach(cast['QR' + k], P(cast['QR' + k]).ready, { side: 'R', toward: k === 5 ? [1, .1, .8] : [.3, .1, 1], extend: 1, blade: 'arm' }); ride('QR' + k, QP[k - 1], t, { ...q, lean: .05 }); } drawCrowds(t, cam(t), true); };
    CAMS.hammerCharge = cam; stage.hammerCharge(AT.hammerCharge + .5);
    CAMS.hammerCharge = t => CS.fewSharp(cam(t), [1, 2, 3, 4, 5].map(k => headOf(cast['QR' + k])), { behind: 7 });
  }
  // S18 cavClose: two troops closing, a big view
  {
    const wide = CS.turningWide({ at: AT.cavClose, len: END.cavClose - AT.cavClose, centre: [2.7, GY, 53.9], az: [-30, -13], r: [80, 74], h: [31, 27], drift: [0, -5], fov: 42, roll: [-2, 1.5] });
    CAMS.cavClose = t => CS.deepLens(wide(t), v(8.7, GY + 1, 67.9));
    stage.cavClose = t => { for (const f of Object.values(cast)) f.visible = false; hideHorses(); drawCrowds(t, CAMS.cavClose(t), false); };
  }
  // S19 cavClash: three lanes, a raider cut down and a Qi rider cut down
  {
    const C = [9, 68], lane = R.passLane(horses.QR1, horses.RR1);
    const PATH = {
      QR1: pathOf(through(AT.cavClash + 10 * F, [C[0] - 1.2, C[1] - lane], [1, 0], 13.8), 'QR1'),
      RR1: pathOf(through(AT.cavClash + 10 * F, [C[0] + 1.2, C[1] + lane], [-1, 0], 11.5), 'RR1'),
      RR2: pathOf(through(AT.cavClash + 21 * F, [C[0] + 1.2, C[1] - .3], [-1, 0], 11.5), 'RR2'),
      QR2: pathOf(through(AT.cavClash + 21 * F, [C[0] - 1.2, C[1] + .6], [1, 0], 13.8), 'QR2'),
      QR3: pathOf(through(AT.cavClash + 33 * F, [C[0] - 1.2, C[1] + 2.2], [1, 0], 13.8), 'QR3'),
    };
    const fall1 = R.unseat(horses.RR1, cast.RR1, PATH.RR1, { at: AT.cavClash + 12 * F, kind: 'side', side: -1, groundAt: () => GY });
    const fall2 = R.unseat(horses.QR2, cast.QR2, PATH.QR2, { at: AT.cavClash + 23 * F, kind: 'side', side: 1, groundAt: () => GY });
    const cam = t => ({ pos: v(C[0] + 1.6 + .3 * (t - AT.cavClash), GY + 2.7, C[1] + 6.4), look: v(C[0], GY + 1.3, C[1]), fov: 44, roll: .015 });
    stage.cavClash = t => {
      const cut1 = on(t, AT.cavClash + 2 * F, AT.cavClash + 9 * F);
      const qa = A.reach(cast.QR1, P(cast.QR1).ready, { side: 'R', toward: [1, -.05, .2], extend: 1, blade: 'arm' });
      ride('QR1', PATH.QR1, t, { armR: qa.armR, elbowR: qa.elbowR, wristR: qa.wristR, twist: -.3 * cut1, lean: -.05 });
      const q3 = A.reach(cast.QR3, P(cast.QR3).ready, { side: 'R', toward: [.2, 0, 1], extend: 1, blade: 'arm' });
      ride('QR3', PATH.QR3, t, { armR: q3.armR, elbowR: q3.elbowR, wristR: q3.wristR });
      for (const [n, path, fall] of [['RR1', PATH.RR1, fall1], ['RR2', PATH.RR2, null]]) { horses[n].visible = true; horses[n].pose(path.at(t)); const q = fall?.(t); now.t = t; if (q) { pose(cast[n], { x: q.x, z: q.z, yaw: q.yaw, phase: 0, stride: 0 }, t, q); R.finishFall(cast[n], q); } else { const arm = n === 'RR2' ? A.reach(cast.RR2, P(cast.RR2).ready, { side: 'R', toward: [-1, -.05, .2], extend: 1, blade: 'arm' }) : null; MOUNTS[n].put({ ...MOUNTS[n].keys(path.at(t), { path, extra: arm ? { armR: arm.armR, elbowR: arm.elbowR, wristR: arm.wristR } : {} }) }); } }
      horses.QR2.visible = true; horses.QR2.pose(PATH.QR2.at(t)); { const q = fall2(t); now.t = t; if (q) { pose(cast.QR2, { x: q.x, z: q.z, yaw: q.yaw, phase: 0, stride: 0 }, t, q); R.finishFall(cast.QR2, q); } else MOUNTS.QR2.put({ ...MOUNTS.QR2.keys(PATH.QR2.at(t), { path: PATH.QR2 }) }); }
      drawCrowds(t, cam(t), true);
    };
    CAMS.cavClash = cam;
  }

  // ================================================================== Act II · the chase
  const HA_PATH = [1, 2, 3].map(k => pathOf([[0, -49 + 2 * k, 64 + 2 * k], [20, -36 + 2 * k, 68 + 2 * k], [24.4, -13 + 2 * k, 74 + 2 * k], [25.2, -6 + 2 * k, 84], [28, 2 + 2 * k, 92], [54, 20 + 2 * k, 110]], 'HA' + k));
  for (const k of [2, 3]) { const f = cast['HA' + k]; if (!f.props.bow) { f.props.bow = makeBow({ side: -1 }); f.props.bow.rotation.x = PI / 2; f.handL.add(f.props.bow); } }
  // S20 raiderBreak: three horse-archers on the flank
  {
    const cam = t => { const p = HA_PATH[0].at(t); return { pos: v(p.x + .6, GY + 2.05, p.z + 4.6), look: v(p.x - .4, GY + 1.75, p.z - 1.2), fov: 44, roll: .01 }; };
    stage.raiderBreak = t => { for (let k = 1; k <= 3; k++) { const f = cast['HA' + k], q = A.reach(f, P(f).ready, { side: 'R', toward: [.2, .2, 1], extend: .4, blade: null }); ride('HA' + k, HA_PATH[k - 1], t, { armL: [.75, -.15], elbowL: .35, ...q, lean: .02 }); } drawCrowds(t, cam(t), true); };
    CAMS.raiderBreak = cam; stage.raiderBreak(AT.raiderBreak + .5);
    CAMS.raiderBreak = t => CS.fewSharp(cam(t), [1, 2, 3].map(k => headOf(cast['HA' + k])), { behind: 8 });
  }
  // S21 chaseDraw: one draws over the gallop and looses
  {
    const RV_PATH = pathOf([[0, 40, 74], [24, 34, 60], [54, -30, 40]], 'RV');
    const REL = AR.releaseAt(AT.chaseDraw + 20 * F);
    const HH = R.mountMeasure(horses.HA1, cast.HA1);
    const HA_ARCH = AR.createArcher(cast.HA1, { hand: 'L', root: arrowGroup, cant: 46 * D2R, pose: q => MOUNTS.HA1.put(q) });
    const bodyAt = s => { const st = HA_PATH[0].at(s); horses.HA1.pose(st); return { ...MOUNTS.HA1.keys(st, { hands: 'none', steady: 1, path: HA_PATH[0], extra: { twist: .5 } }) }; };
    const seq = HA_ARCH.shots([{ release: REL, speed: 58, arc: 'low', target: [RV_PATH.at(REL + .4).x, GY + 1.3, RV_PATH.at(REL + .4).z], stick: null, clear: .3, bodyAt, waiting: 1, beats: { take: false, set: 6, hold: 10 }, then: 'hold' }]);
    AR.solveShots([seq]);
    stage.chaseDraw = t => { now.t = t; seq.at(t, bodyAt(t)); for (const sh of seq.list) if (t > sh.release + .5) { sh.mesh.visible = false; if (sh.streak) sh.streak.visible = false; } ride('HA2', HA_PATH[1], t, { armL: [.9, -.2], elbowL: .5 }); drawCrowds(t, CAMS.chaseDraw(t), true); };
    const cam = t => travelCam(s => HA_PATH[0].at(s), { side: -1, dist: .9, height: HH.eyes - .35, lookUp: HH.eyes - .3, fov: 36, ahead: 4.8, aim: 1, gain: 0, ground: GY })(t);
    CAMS.chaseDraw = cam; stage.chaseDraw(AT.chaseDraw + 1.0);
    CAMS.chaseDraw = t => CS.fewSharp(cam(t), [headOf(cast.HA1), headOf(cast.HA2)], { behind: 7 });
  }
  // S22 chaseHit: a raider shot from his saddle
  {
    const RV_PATH = pathOf([[0, 40, 74], [24, 34, 60], [54, -30, 40]], 'RV'), RR_PATH = pathOf([[0, 44, 75], [24, 38, 61], [54, -26, 41]], 'RR3');
    const HIT = AT.chaseHit + 5 * F, fall = R.unseat(horses.RV, cast.RV, RV_PATH, { at: HIT, kind: 'side', side: -1, groundAt: () => GY });
    const cam = t => { const p = RV_PATH.at(t); return { pos: v(p.x - 3.0, GY + 2.7, p.z + 2.8), look: v(p.x, GY + 1.35, p.z), fov: 40, roll: .01 }; };
    stage.chaseHit = t => {
      horses.RV.visible = true; horses.RV.pose(RV_PATH.at(t)); const q = fall(t); now.t = t;
      if (q) { pose(cast.RV, { x: q.x, z: q.z, yaw: q.yaw, phase: 0, stride: 0 }, t, q); R.finishFall(cast.RV, q); } else MOUNTS.RV.put({ ...MOUNTS.RV.keys(RV_PATH.at(t), { path: RV_PATH, extra: { headYaw: 1.1, twist: .4 } }) });
      ride('RR3', RR_PATH, t, { headPitch: .4, lean: .2 });
      hideArrows(); if (t >= HIT) land(pool[0], v(RV_PATH.at(t).x, GY + 1.15, RV_PATH.at(t).z), v(.2, -.1, -1).normalize(), 0);
      drawCrowds(t, cam(t), true);
    };
    CAMS.chaseHit = cam; stage.chaseHit(AT.chaseHit + .3);
    CAMS.chaseHit = t => CS.fewSharp(cam(t), [headOf(cast.RV), headOf(cast.RR3)], { behind: 6 });
  }
  // S23 chaseDown: down; his horse runs on
  {
    const RV_PATH = pathOf([[0, 40, 74], [24, 34, 60], [54, -30, 40]], 'RV'), fall = R.unseat(horses.RV, cast.RV, RV_PATH, { at: AT.chaseHit + 5 * F, kind: 'side', side: -1, groundAt: () => GY });
    const cam = t => { const p = fall(t) ?? { x: 34, z: 60 }; return { pos: v(p.x + 2.4 + .2 * (t - AT.chaseDown), GY + 1.45, p.z + 5.2), look: v(p.x, GY + .5, p.z), fov: 42, roll: .01 }; };
    stage.chaseDown = t => { horses.RV.visible = true; horses.RV.pose(RV_PATH.at(t)); const q = fall(t); now.t = t; if (q) { pose(cast.RV, { x: q.x, z: q.z, yaw: q.yaw, phase: 0, stride: 0 }, t, q); R.finishFall(cast.RV, q); } hideArrows(); if (q) land(pool[0], v(q.x, GY + .95, q.z), v(.2, -.1, -1).normalize(), 0); for (let k = 1; k <= 3; k++) ride('HA' + k, HA_PATH[k - 1], t, {}); drawCrowds(t, cam(t), true); };
    CAMS.chaseDown = cam;
  }

  // ================================================================== Act III · the anvil
  // S25 volley2Lands: the second volley comes down into the north block
  {
    const M = [12.0, -21.3], B = markOf(M, 218), names = ['RF10', 'RF11', 'RF12', 'RF13', 'RF14'], marks = { RF10: [-2.5, .1], RF11: [-1.25, -.1], RF12: [0, .05], RF13: [1.25, -.15], RF14: [2.5, .1] };
    const hit12 = AT.volley2Lands + 45 * F;
    const [x12, z12] = B(...marks.RF12), fall12 = A.collapse(cast.RF12, { at: hit12, kind: 'knees', from: P(cast.RF12).shieldBrace, mark: { x: x12, z: z12, yaw: WEST }, ground: GY });
    const ev = [
      { hit: AT.volley2Lands + 38 * F, board: 'RF13' }, { hit: AT.volley2Lands + 39 * F, snow: [-1.4, -.9] }, { hit: AT.volley2Lands + 40 * F, board: 'RF11' }, { hit: AT.volley2Lands + 43 * F, board: 'RF10' },
      { hit: AT.volley2Lands + 44 * F, snow: [2.1, .6] }, { hit: hit12, body: 'RF12' }, { hit: AT.volley2Lands + 47 * F, board: 'RF14' }, { hit: AT.volley2Lands + 49 * F, board: 'RF13' },
      { hit: AT.volley2Lands + 50 * F, snow: [-2.4, .3] }, { hit: AT.volley2Lands + 52 * F, board: 'RF11' }, { hit: AT.volley2Lands + 55 * F, board: 'RF10' }, { hit: AT.volley2Lands + 57 * F, snow: [1.2, -1.1] }, { hit: AT.volley2Lands + 58 * F, board: 'RF14' },
    ].map(e => ({ ...e, tip: () => { if (e.snow) { const [x, z] = B(...e.snow); return v(x, GY + .45, z); } const [s, d] = marks[e.board ?? e.body], [x, z] = B(s, d); return e.body ? v(x + .18, GY + .95 - .45 * clamp((now.t - e.hit) / .7), z + .06) : v(x + .2, GY + (e.board === 'RF13' ? 1.7 : e.board === 'RF11' ? 1.5 : 1.45), z + .04); }, dir: v(.45, -1, .06).normalize() }));
    stage.volley2Lands = t => {
      for (const n of names) {
        const [x, z] = B(...marks[n]), f = cast[n], PP = P(f), brd = S.aimBoard(f, { ...PP.shieldBrace, armL: PP.shieldHigh?.armL ?? PP.shieldBrace.armL }, { normal: [0, .85, .2] });
        if (n === 'RF12' && t >= hit12) put(f, x12, z12, WEST, t, fall12(t));
        else put(f, x, z, WEST + .08, t, { ...A.idle(131 + x * 10, { base: PP.shieldBrace, kinds: ['shiftFoot', 'glance'] })(t), armL: brd.armL, elbowL: brd.elbowL, wristL: brd.wristL, crouch: .3, headPitch: .04 });
      }
      landing(ev, t);
      drawSkyArrows(t, a => a.t0 > 28.0 && a.t0 < 28.6);
      drawCrowds(t, CAMS.volley2Lands(t), true);
    };
    CAMS.volley2Lands = t => { const k = (t - AT.volley2Lands) / (END.volley2Lands - AT.volley2Lands), up = 1 - on(t, 30.55, 31.10), L = lensAt(M, 218, 5.4 - .3 * k); return { pos: v(L[0], GY + 1.05 + .35 * k, L[1]), look: v(M[0] - 2.2 * up, GY + 1.2 + 4.2 * up, M[1]), fov: lerp(40, 44, up), roll: 0 }; };
    finish('volley2Lands', 30.8, names.map(n => cast[n]), 8);
  }

  // S26 footCharge: the anvil's charge, a big view
  {
    const wide = CS.turningWide({ at: AT.footCharge, len: END.footCharge - AT.footCharge, centre: [-1, GY, -2], az: [-9, 7], r: [84, 78], h: [30, 27], drift: [0, -5], fov: 40, roll: [-2, 2] });
    CAMS.footCharge = t => CS.deepLens(wide(t), v(-1, GY + 1, 0));
    stage.footCharge = t => { for (const f of Object.values(cast)) f.visible = false; hideHorses(); drawCrowds(t, CAMS.footCharge(t), false); };
  }

  // S27 footMeet: single men meet on the snow; one crosses the lens
  {
    const few = [['D1q', -4.6, 46.9, 1, 5.8], ['D1r', 2.2, 46.9, -1, 5.6], ['D4q', -5.4, 47.9, 1, 5.8], ['D4r', 3.0, 47.9, -1, 5.6], ['D3q', -7.5, 51.3, 1, 6.0]];
    stage.footMeet = t => {
      for (const [n, x0, z, dir, sp] of few) {
        const f = cast[n], stop = AT.footMeet + (n.startsWith('D4') ? .12 : .04), moving = t < stop;
        const x = x0 + dir * sp * (t - AT.footMeet);
        const w = { x, z, yaw: dir > 0 ? EAST : WEST, phase: Math.max(0, t - AT.footMeet) * PI * AB.cadence(sp), stride: moving ? AB.strideOf(sp) : 0, run: moving ? 1 : 0, speed: sp };
        const PP = P(f), guard = A.blendPose(A.runStyle({ ...w, stride: 0 }, { carry: f.props.shield ? 'shield' : 'weapon' }), PP.ready, on(t, stop - .1, stop + .15), f);
        if (moving) put(f, x, z, w.yaw, t, A.runStyle(w, { carry: f.props.shield ? 'shield' : 'weapon', weight: 1, who: A.groupRun(5, 17)[few.findIndex(q => q[0] === n)] }));
        else put(f, x, z, w.yaw, t, guard);
      }
      drawCrowds(t, CAMS.footMeet(t), true);
    };
    CAMS.footMeet = t => { const k = (t - AT.footMeet) / (END.footMeet - AT.footMeet); return { pos: v(-4.5 + .45 * (t - AT.footMeet), GY + .6 + .5 * k, 52.8), look: v(0, GY + 1.5, 46.9), fov: lerp(46, 40, k), roll: .01 }; };
    finish('footMeet', 33.5, [cast.D1q, cast.D1r, cast.D4q, cast.D4r], 12);
  }

  // S28 circle: pairs circle in guard
  {
    stage.circle = t => {
      const k = (t - AT.circle) / (END.circle - AT.circle), ang = .18 + .35 * k;
      const putPair = (a, b, cx, cz, r, phase) => {
        const ax = cx + Math.cos(phase + ang) * r, az = cz + Math.sin(phase + ang) * r, bx = cx - Math.cos(phase + ang) * r, bz = cz - Math.sin(phase + ang) * r;
        const fa = cast[a], fb = cast[b];
        put(fa, ax, az, yawTo(bx - ax, bz - az), t, { ...P(fa).ready, lean: .05, headYaw: .1 * Math.sin(t * .8) });
        put(fb, bx, bz, yawTo(ax - bx, az - bz), t, { ...(fb.props.shield ? S.aimBoard(fb, P(fb).shieldBrace, { normal: [0, 0, 1] }) : P(fb).ready), lean: .04 });
      };
      putPair('D1q', 'D1r', -.76, 46.9, 1.5, 0); putPair('D4q', 'D4r', -7, 46.77, 1.5, 1.2);
      stage.circle._mid = [(cast.D1q.position.x + cast.D1r.position.x) / 2, (cast.D1q.position.z + cast.D1r.position.z) / 2];
      drawCrowds(t, CAMS.circle(t), true);
    };
    CAMS.circle = t => { const M = [-.76, 46.9]; const L = lensAt(M, 145, 4.2 + .4 * (t - AT.circle)); return { pos: v(L[0], GY + 1.5, L[1]), look: v(M[0], GY + 1.2, M[1]), fov: 46, roll: .01 }; };
    finish('circle', 34.2, [cast.D1q, cast.D1r, cast.D4q, cast.D4r], 8);
  }

  // ---- the single fights: a pair stood for each blow (cineSwordFight.standCut), swung through it by the kit's own poses
  const keysAt = (fig, keys, f) => { if (f <= keys[0].f) return keys[0].pose; for (let i = 0; i < keys.length - 1; i++) { const a = keys[i], b = keys[i + 1]; if (f <= b.f) { const k = smooth(a.f, b.f, f); return A.blendPose(a.pose, b.pose, k, fig); } } return keys.at(-1).pose; };
  const DUELS = {};
  function makeDuel(id, aName, bName, { cut = 'diagonal', on = 'blade', parry = 'high', mark = [0, 0], line = [1, 0], contactF = 8, fall = null, liftB = null, attack = null, defend = null }) {
    const a = cast[aName], b = cast[bName], handA = aName.endsWith('r') ? 'L' : 'R', handB = bName.endsWith('r') ? 'L' : 'R';
    const ka = S.swordKit(a, { hand: handA, shield: !!a.props.shield }), kb = S.swordKit(b, { hand: handB, shield: !!b.props.shield });
    const guardA = ka.high, guardB0 = b.props.shield ? S.aimBoard(b, kb.P.shieldBrace, { normal: [0, 0, 1] }) : kb.high;
    put(a, mark[0] - 1.2, mark[1], EAST, 0, guardA); put(b, mark[0] + 1.2, mark[1], WEST, 0, guardB0);
    let res = null;
    if (on !== 'air' && on !== 'bash' && on !== 'kick') res = S.standCut(a, ka.cuts[cut], b, { on, parry, taking: on === 'body' || on === 'board' ? guardB0 : null, mark: { x: mark[0], z: mark[1] }, line, ground: GY, at: 0, span: [.34, .7] });
    const AM = res ? { x: res.attacker.x, z: res.attacker.z, yaw: res.attacker.yaw + res.attacker.turn } : { x: mark[0] - 1.45, z: mark[1], yaw: EAST };
    const BM = res ? { x: res.target.x, z: res.target.z, yaw: res.target.yaw + res.target.turn } : { x: mark[0] + 1.45, z: mark[1], yaw: WEST };
    const taking = res?.taking ?? guardB0;
    const fallFn = fall ? A.collapse(b, { at: AT[id] + (contactF + 2) * F, kind: fall, from: taking, mark: { x: BM.x, z: BM.z, yaw: BM.yaw }, ground: GY }) : null;
    const knock = null;
    const contactAt = AT[id] + contactF * F;
    const dodge = on === 'air' ? A.dodge(b, { kind: 'duck', base: guardB0, strike: 3 }) : null;
    DUELS[id] = {
      a, b, ka, kb, guardA, guardB: guardB0, res, AM, BM, taking, fallFn, contactAt, dodge, on, cut,
      play(t, slow = 1) {
        const f = (t - contactAt) * FPS * slow;
        let qA = A.blendPose(guardA, ka.cuts[cut].wind, smooth(-10, -2, f), a);
        qA = A.blendPose(qA, ka.cuts[cut].hit, smooth(-2, 0, f), a);
        if (ka.cuts[cut].through) qA = A.blendPose(qA, ka.cuts[cut].through, smooth(0, 5, f), a);
        qA = A.blendPose(qA, guardA, smooth(10, 24, f), a);
        let qB;
        if (dodge) qB = keysAt(b, dodge.keys, f);
        else if (on === 'body' && f >= 0) qB = A.blendPose(taking, taking, 0, b);
        else if (on === 'board') qB = { ...guardB0, lean: (guardB0.lean ?? 0) + .12 * Math.exp(-Math.abs(f) / 3) * (f > -2 ? 1 : 0) };
        else qB = A.blendPose(guardB0, taking, smooth(-2, 0, f), b);
        if (dodge) qB = A.blendPose(qB, guardB0, smooth(8, 18, f), b);
        if (fallFn && f >= 0) { const ft = contactAt + (t - contactAt) * slow; pose(b, { x: BM.x, z: BM.z, yaw: BM.yaw, phase: 0, stride: 0 }, t, fallFn(ft)); }
        else pose(b, { x: BM.x, z: BM.z, yaw: BM.yaw, phase: 0, stride: 0 }, t, qB);
        pose(a, { x: AM.x, z: AM.z, yaw: AM.yaw, phase: 0, stride: 0 }, t, qA);
      },
    };
    const bk = { x: BM.x, z: BM.z };
    stage[id] = t => { DUELS[id].play(t, id === 'f3c' ? .32 : 1); drawCrowds(t, CAMS[id](t), true); };
    DUELS[id].play(contactAt, id === 'f3c' ? .32 : 1);
    const mid = [(AM.x + BM.x) / 2, (AM.z + BM.z) / 2];
    const side = id === 'f2a' || id === 'f2c' ? 40 : 145;
    CAMS[id] = t => { const L = lensAt([mid[0], mid[1]], side, 3.6 + .3 * (t - AT[id])); return { pos: v(L[0], GY + 1.45, L[1]), look: v(mid[0], GY + 1.15, mid[1]), fov: id === 'f3b' ? 34 : 40, roll: .01 }; };
    finish(id, contactAt, [a, b], 5);
  }
  makeDuel('f1a', 'D1q', 'D1r', { cut: 'diagonal', on: 'blade', parry: 'high', mark: [-.76, 46.9], contactF: 8 });
  makeDuel('f1b', 'D1r', 'D1q', { cut: 'level', on: 'blade', parry: 'low', mark: [-.76, 46.9], contactF: 8 });
  makeDuel('f2a', 'D2r', 'D2q', { cut: 'diagonal', on: 'board', mark: [10.06, 40.04], contactF: 10 });
  makeDuel('f2b', 'D2r', 'D2q', { cut: 'level', on: 'air', mark: [10.06, 40.04], contactF: 8 });
  makeDuel('f2c', 'D2r', 'D2q', { cut: 'low', on: 'board', mark: [10.06, 40.04], contactF: 8 });
  { // S34 the bash: Qi's board in his chest
    const a = cast.D2q, b = cast.D2r, BA = P(a).lunge, BB = P(b).recoil;
    stage.f2d = t => { const f = (t - AT.f2d) * FPS, hit = smooth(6, 9, f), back = smooth(8, 16, f); const x = 10.06 + .6 * back; put(a, x, 40.04, WEST, t, { ...A.blendPose(S.aimBoard(a, P(a).shieldBrace, { normal: [0, 0, 1] }), S.aimBoard(a, BA, { normal: [0, 0, 1] }), hit, a) }); put(b, x + 1.9, 40.04, EAST, t, A.blendPose(BB, P(b).ready, back, b)); drawCrowds(t, CAMS.f2d(t), true); };
    CAMS.f2d = t => { const L = lensAt([10.06, 40.04], 145, 3.8); return { pos: v(L[0], GY + 1.4, L[1]), look: v(10.06, GY + 1.1, 40.04), fov: 44, roll: .01 }; };
    finish('f2d', AT.f2d + .3, [a, b], 4);
  }
  { // S35 the kick throws him
    const a = cast.D2q, b = cast.D2r, K = A.kick(a, { tall: .5 }), KICK = AT.f2e + 14 * F;
    const knock = S.knockdown(b, { at: KICK, from: [4.0, 42.46], dir: [-1, 0], dist: 2.6, apex: .5, slide: .5, ground: GY, yaw: WEST });
    stage.f2e = t => { const f = (t - KICK) * FPS; const q = keysAt(a, K.keys, f); put(a, 2.4, 42.46, WEST, t, q); const qb = t >= KICK ? knock(t) : P(b).recoil; put(b, 4.0, 42.46, EAST, t, qb); drawCrowds(t, CAMS.f2e(t), true); };
    CAMS.f2e = t => { const L = lensAt([3.2, 42.46], 150, 5.0); return { pos: v(L[0], GY + 1.25, L[1]), look: v(3.2, GY + 1.2, 42.46), fov: 46, roll: .01 }; };
    finish('f2e', AT.f2e + .8, [a, b], 4);
  }
  makeDuel('f3a', 'D3r', 'D3q', { cut: 'overhead', on: 'air', mark: [4.72, 42.46], contactF: 8 });
  makeDuel('f3b', 'D3q', 'D3r', { cut: 'diagonal', on: 'body', mark: [4.72, 42.46], contactF: 5, fall: 'fold' });
  makeDuel('f3c', 'D3q', 'D3r', { cut: 'diagonal', on: 'body', mark: [4.72, 42.46], contactF: 5, fall: 'fold' });

  // ================================================================== Act IV · the hammer
  // S39 turner: five of the rear rank, one turns and the others after him
  {
    const M = [8.7, 28.0], B = markOf(M, 135), marks = { RF4: [-2.5, 0], RF1: [-1.25, .1], TURNER: [0, -.15], RF2: [1.2, .1], RF3: [2.4, -.05] };
    const turn = { TURNER: 40.55, RF2: 40.95, RF3: 41.10, RF1: 41.45, RF4: 99 };
    const yawB = b => yawTo(Math.sin(b * D2R), -Math.cos(b * D2R));
    stage.turner = t => {
      for (const [n, [s, d]] of Object.entries(marks)) {
        const [x, z] = B(s, d), f = cast[n], PP = P(f);
        const turned = on(t, turn[n], turn[n] + .4);
        const yaw = lerp(yawBearing(285), yawBearing(135), turned);
        const poseQ = n === 'TURNER' ? { ...PP.ready, twist: -.35 * turned, headYaw: -1.1 * turned, headPitch: .05 } : { ...A.idle(140 + s * 10, { base: PP.ready, kinds: ['shiftFoot', 'glance'] })(t), headYaw: (n === 'RF3' ? -.9 : .8) * turned, twist: (n === 'RF3' ? -.3 : .3) * turned };
        put(f, x, z, yaw, t, poseQ);
      }
      drawCrowds(t, CAMS.turner(t), true);
    };
    CAMS.turner = t => { const L = lensAt(M, 135, 5.2 - .5 * (t - AT.turner) / (END.turner - AT.turner)); return { pos: v(L[0], GY + 1.62, L[1]), look: v(M[0], GY + 1.45, M[1]), fov: 36, roll: .01 }; };
    finish('turner', 41.0, [cast.TURNER, cast.RF1, cast.RF2, cast.RF3, cast.RF4], 6);
  }
  // S40 wheel: the hammer rounds the end of the line
  {
    const mass = t => ({ x: lerp(25.6, 21, clamp((t - AT.wheel) / 1.5)), z: lerp(48.5, 32, clamp((t - AT.wheel) / 1.5)), dir: [-.25, -.97] });
    const over = CS.overTheMass(mass, { at: AT.wheel, len: END.wheel - AT.wheel, back: [24, 12], up: [18, 15], side: [12, 8], ahead: [16, 19], lookY: [1.2, 1.3], fov: 46, roll: [-6, 2], ground: GY });
    CAMS.wheel = t => CS.deepLens(over(t), v(mass(t).x + 12, GY + 1, mass(t).z - 12), 6);
    stage.wheel = t => { for (const f of Object.values(cast)) f.visible = false; hideHorses(); drawCrowds(t, CAMS.wheel(t), false); };
  }
  // S41 saddleCut: a rider cuts the man who turned down
  {
    const TM = [8.7, 28.0], turner = cast.TURNER, B = markOf(TM, 135);
    const riderPath = pathOf([[0, -14, 34], [42.3, -8, 32], [43.63, 10.2, 28], [44.4, 18, 26], [54, 30, 20]], 'QR1');
    const fall = A.collapse(turner, { at: AT.saddleCut + 17 * F, kind: 'fold', from: S.aimBoard(turner, P(turner).shieldBrace, { normal: [0, 0, 1] }), mark: { x: TM[0], z: TM[1], yaw: WEST }, ground: GY });
    stage.saddleCut = t => {
      const st = riderPath.at(t), cut = on(t, AT.saddleCut + 7 * F, AT.saddleCut + 16 * F);
      const qa = A.reach(cast.QR1, P(cast.QR1).ready, { side: 'R', toward: [-.7, -.75, .3], extend: 1, blade: 'arm' });
      ride('QR1', riderPath, t, { ...qa, twist: .45 * cut, lean: -.3 * cut, headYaw: -.4 });
      const [x, z] = B(0, -.15);
      if (t >= AT.saddleCut + 17 * F) put(turner, x, z, yawBearing(135), t, fall(t)); else put(turner, x, z, yawBearing(135), t, S.aimBoard(turner, P(turner).shieldBrace, { normal: [0, .1, 1] }));
      for (const [n, s, d] of [['RF1', -1.25, .1], ['RF2', 1.2, .1], ['RF3', 2.4, -.05]]) { const [xx, zz] = B(s, d), f = cast[n]; put(f, xx, zz, yawBearing(135), t, n === 'RF3' ? A.runStyle({ x: xx, z: zz, yaw: yawBearing(135), phase: t * 18, stride: .6, run: 1, speed: 5 }, { carry: 'weapon' }) : { ...P(f).shieldBrace, lean: .05 }); }
      drawCrowds(t, CAMS.saddleCut(t), true);
    };
    CAMS.saddleCut = t => { const p = riderPath.at(t), T = [8.7, 28]; return { pos: v(T[0] + 6.6 - .45 * (t - AT.saddleCut), GY + 1.75, T[1] + 3.0), look: v(T[0], GY + 1.25, T[1]), fov: 40, roll: .01 }; };
    finish('saddleCut', 43.5, [cast.TURNER, cast.RF1, cast.RF2, cast.RF3, cast.QR1], 6);
  }
  // S42 bowl: a horse's shoulder bowls a man over
  {
    const BW = [8.4, 23.7], riderPath = pathOf([[0, -12, 30], [43.6, -6, 28], [44.7, 6.2, 23.7], [45.4, 16, 22], [54, 30, 18]], 'QR2');
    const knock = S.knockdown(cast.BW, { at: AT.bowl + 4 * F, from: BW, dir: [-1, 0], dist: 1.9, apex: .4, slide: .5, ground: GY, yaw: EAST });
    stage.bowl = t => {
      ride('QR2', riderPath, t, { armR: A.reach(cast.QR2, P(cast.QR2).ready, { side: 'R', toward: [.2, .1, 1], extend: .7, blade: 'arm' }).armR });
      if (t >= AT.bowl + 4 * F) { const q = knock(t); pose(cast.BW, { x: q.x, z: q.z, yaw: q.yaw, phase: 0, stride: 0 }, t, q); }
      else put(cast.BW, BW[0], BW[1], yawBearing(225), t, S.aimBoard(cast.BW, P(cast.BW).shieldBrace, { normal: [0, 0, 1] }));
      put(cast.RF6, BW[0] + 1.5, BW[1] + .8, EAST, t, { ...P(cast.RF6).shieldBrace, lean: .2 });
      put(cast.RF7, BW[0] - 1.4, BW[1] + 1.1, EAST, t, { ...P(cast.RF7).ready, twist: .4 });
      drawCrowds(t, CAMS.bowl(t), true);
    };
    CAMS.bowl = t => ({ pos: v(BW[0] + 3.6, GY + 1.9, BW[1] + 5.0), look: v(BW[0], GY + 1.0, BW[1]), fov: 44, roll: .01 });
    finish('bowl', 45.0, [cast.BW, cast.RF6, cast.RF7, cast.QR2], 6);
  }
  // S43 pullUp: two riders pull up, one rears
  {
    const keys = [[0, 0, 20], [45.4, -4, 22], [45.7, 6, 22], [46.3, 9.2, 22], [54, 9.2, 22]];
    const p2 = pathOf(keys, 'QR3', { skids: [[46.0, 46.3]], rears: [{ at: 46.5, up: 9, hold: 16, down: 7 }] }), p4 = pathOf([[0, -8, 26], [45.6, 0, 26], [46.4, 6.5, 25.2], [54, 9, 24]], 'QR4');
    stage.pullUp = t => {
      ride('QR3', p2, t, { armR: A.reach(cast.QR3, P(cast.QR3).ready, { side: 'R', toward: [.1, 1, .1], extend: 1, blade: 'arm' }).armR });
      ride('QR4', p4, t, { armR: A.reach(cast.QR4, P(cast.QR4).ready, { side: 'R', toward: [1, .2, .3], extend: 1, blade: 'arm' }).armR, lean: .1 });
      put(cast.RF6, 6.4, 20.0, WEST, t, { ...P(cast.RF6).shieldBrace, lean: .1 });
      put(cast.RF7, 4.8, 20.8, WEST, t, A.runStyle({ x: 4.8, z: 20.8, yaw: WEST, phase: t * 15, stride: .5, run: 1, speed: 5.5 }, { carry: 'pump' }));
      drawCrowds(t, CAMS.pullUp(t), true);
    };
    CAMS.pullUp = t => { const p = p2.at(t); return { pos: v(p.x + 4.4, GY + 2.1, p.z + 4.2), look: v(p.x, GY + 1.5, p.z), fov: 40, roll: .01 }; };
    finish('pullUp', 46.2, [cast.QR3, cast.QR4, cast.RF6, cast.RF7], 6);
  }
  // S44 rout: the raider blocks break, seen from ahead
  {
    const rout = t => { const k = clamp((t - 46.9) / 2.1); return { x: lerp(18, 30, k), z: lerp(40, 55, k), dir: [.5, .85] }; };
    const over = CS.overTheMass(rout, { at: AT.rout, len: END.rout - AT.rout, back: [-34, -14], up: [21, 17], side: [-8, -3], ahead: [-6, -10], lookY: [1, 1.2], fov: 46, roll: [4, -3], ground: GY });
    CAMS.rout = t => CS.deepLens(over(t), v(rout(t).x, GY + 1, rout(t).z), 7);
    stage.rout = t => { for (const f of Object.values(cast)) f.visible = false; hideHorses(); drawCrowds(t, CAMS.rout(t), false); };
  }
  // S45 lastOfRout: three who run at the lens, riders behind
  {
    const few = ['RF11', 'RF10', 'RF13'], x0 = [0, 1.6, 3.2], z0 = [64, 66, 65], sp = [5.9, 6.2, 5.8];
    const r2 = pathOf([[0, 4, 200], [30, 4, 160], [49, 4, 40], [54, 4, 52]], 'QR2'), r5 = pathOf([[0, -2, 204], [30, -2, 164], [49, -1, 44], [54, -1, 56]], 'QR5');
    stage.lastOfRout = t => {
      for (const [i, n] of few.entries()) { const f = cast[n], w = { x: x0[i] + .3 * (t - AT.lastOfRout), z: z0[i] + sp[i] * (t - AT.lastOfRout), yaw: SOUTH, phase: (t - AT.lastOfRout) * PI * AB.cadence(sp[i]), stride: AB.strideOf(sp[i]), run: 1, speed: sp[i] }; put(f, w.x, w.z, SOUTH, t, A.runStyle(w, { carry: i === 0 ? 'weapon' : i === 2 ? 'shield' : 'pump', weight: 1, who: A.groupRun(3, 37)[i] })); }
      ride('QR2', r2, t, { armR: A.reach(cast.QR2, P(cast.QR2).ready, { side: 'R', toward: [1, .1, .3], extend: 1, blade: 'arm' }).armR });
      ride('QR5', r5, t, { armR: A.reach(cast.QR5, P(cast.QR5).ready, { side: 'R', toward: [1, .1, .3], extend: 1, blade: 'arm' }).armR });
      drawCrowds(t, CAMS.lastOfRout(t), true);
    };
    CAMS.lastOfRout = t => { const k = clamp((t - AT.lastOfRout) / (END.lastOfRout - AT.lastOfRout)); return { pos: v(1 + .4 * k, GY + 1.55, 78 - 1.2 * k), look: v(1.6, GY + 1.5, 68), fov: 40, roll: -.01 }; };
    finish('lastOfRout', 50.0, few.map(n => cast[n]), 7);
  }
  // S46 haldorEnd: he looks over the field; it is won
  {
    const M = [10.5, 13], B = markOf(M, 130), marks = { QF1: [-2.4, .1], QF2: [-1.2, -.1], HALDOR: [0, 0], QF3: [1.3, .15], QF4: [2.5, -.1] };
    const haldor = pathOf([[0, 10.5, 13], [51.87, 10.5, 13], [54, 10.5, 13]], 'HALDOR');
    stage.haldorEnd = t => {
      ride('HALDOR', haldor, t, { armR: [.45, -.15], elbowR: 1.1, headYaw: -.7 * on(t, 51.4, 52.4) + .5 * on(t, 52.4, 53.2), lean: .02 });
      for (const [n, [s, d]] of Object.entries(marks)) { if (n === 'HALDOR') continue; const [x, z] = B(s, d), f = cast[n]; put(f, x, z, yawBearing(135), t, A.idle(150 + s * 10, { base: n === 'QF2' ? P(f).leanOnWeapon ?? P(f).heroStand : P(f).heroStand, kinds: ['shiftFoot', 'glance'] })(t)); }
      drawCrowds(t, CAMS.haldorEnd(t), true);
    };
    CAMS.haldorEnd = t => { const L = lensAt(M, 130, 5.4 - .6 * (t - AT.haldorEnd) / (END.haldorEnd - AT.haldorEnd)); return { pos: v(L[0], GY + 1.95, L[1]), look: v(M[0], GY + 2.25, M[1]), fov: 40, roll: 9 * D2R }; };
    finish('haldorEnd', 52.0, [cast.HALDOR, cast.QF1, cast.QF2, cast.QF3, cast.QF4], 8);
  }

  return { stage, CAMS, HIDE, MOUNTS, ride, pathOf, drawCrowds, drawSkyArrows, hideArrows, landing, warp, headOf, heads, pose, put, now, setHide: s => { HIDE_NOW = s; } };
}
