// The Hammer and Anvil · the whole film, built by the deepseek-solo pipeline from
// film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md: 46 shots, 54.0 s, 1,620 frames at 30 a second.
// The field and its light (stage.js), the cast and horses (cast.js), the battle's 475 men (plan.js), the shots
// (shots.js), the faces, the sound and Theater Mode (here).
import * as T from 'three';
import { CUT, T as AT, STORY, GY } from './plan.js';
import { buildField, BASE, SUN } from './stage.js';
import { buildCast, buildCrowds } from './cast.js';
import { battleOnce } from './plan.js';
import { buildShots, warp } from './shots.js';
import { createDirector } from '../../../claudeDirector.js';
import { createLookProbe } from '../../../cineLook.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createEpicSound } from '../../../epicSound.js';
import { wavBase64 } from '../../../claudeSound.js';
import { crowdFigures } from '../../../cineArmy.js';
import * as S from '../../../cineSwordFight.js';
import * as CS from '../../../cineCrowdShots.js';

const PI = Math.PI, F = 1 / 30;
const v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

const { stage, rig, snow, drift } = await buildField();
const { figs: cast, horses } = await buildCast();
const { crowds } = await buildCrowds(stage.scene);
for (const f of Object.values(cast)) stage.scene.add(f);
for (const h of Object.values(horses)) { h.visible = false; stage.scene.add(h); }
const battle = battleOnce();
const D = await createDirector({ story: STORY, stage, cast: Object.values(cast), audioDir: null });
const SH = buildShots({ D, cast, horses, battle, crowds, scene: stage.scene, snow });

// ------------------------------------------------------------------ the faces, written from the story
const P = f => f.getWorldPosition(new T.Vector3());
const LOOK_POINTS = { field: v(30, GY + 1.6, 30), riders: v(25, GY + 2.5, 45), raiders: v(12, GY + 1.6, 0), qi: v(-27, GY + 1.6, 0), sky: v(0, GY + 20, 30), down: v(8.7, GY, 28) };
const B = [];
const beat = (t, who, emotion, o = {}) => B.push({ t, who, emotion, ...o });
// Act I
beat(0, 'HALDOR', 'calm', { look: LOOK_POINTS.field, snap: true }); beat(0, 'CHIEF', 'contempt', { snap: true });
for (const n of ['QF1', 'QF2', 'QF3', 'QF4']) beat(0, n, n === 'QF4' ? 'doubt' : 'resolve', { look: LOOK_POINTS.raiders, snap: true });
for (const n of ['RF1', 'RF2', 'RF3', 'RF4']) beat(0, n, n === 'RF4' ? 'fear' : 'resolve', { look: LOOK_POINTS.raiders, snap: true });
beat(2.70, 'HALDOR', 'calm', { look: LOOK_POINTS.raiders, snap: true }); beat(3.33, 'HALDOR', 'resolve', { blink: false });
beat(3.70, 'HALDOR', 'resolve', { snap: true }); beat(4.10, 'HALDOR', 'fury', { blink: false }); beat(4.30, 'HALDOR', 'shout', { blink: false }); beat(4.85, 'HALDOR', 'fury'); beat(5.15, 'HALDOR', 'shout', { look: LOOK_POINTS.raiders, blink: false });
beat(3.70, 'QF1', 'notice', { look: 'HALDOR', snap: true }); beat(4.55, 'QF1', 'fury'); beat(4.72, 'QF1', 'shout', { blink: false }); beat(5.20, 'QF1', 'resolve', { look: LOOK_POINTS.raiders });
beat(3.70, 'QF2', 'resolve', { snap: true }); beat(4.50, 'QF2', 'notice', { look: 'HALDOR' }); beat(4.85, 'QF2', 'shout', { blink: false }); beat(5.35, 'QF2', 'fury');
beat(3.70, 'QF3', 'notice', { look: 'HALDOR', snap: true }); beat(4.50, 'QF3', 'shout', { blink: false }); beat(5.00, 'QF3', 'fury', { look: LOOK_POINTS.raiders });
beat(3.70, 'QF4', 'doubt', { snap: true }); beat(4.60, 'QF4', 'notice', { look: 'HALDOR' }); beat(5.05, 'QF4', 'resolve'); beat(5.30, 'QF4', 'shout', { blink: false });
beat(5.70, 'CHIEF', 'contempt', { snap: true }); beat(6.03, 'CHIEF', 'fury', { blink: false }); beat(6.33, 'CHIEF', 'shout', { blink: false }); beat(6.95, 'CHIEF', 'fury');
beat(5.70, 'RF1', 'doubt', { look: 'CHIEF', snap: true }); beat(6.60, 'RF1', 'resolve', { look: LOOK_POINTS.qi });
beat(5.70, 'RF2', 'resolve', { snap: true }); beat(6.45, 'RF2', 'fury');
beat(5.70, 'RF3', 'notice', { snap: true }); beat(6.55, 'RF3', 'resolve');
beat(5.70, 'RF4', 'fear', { snap: true }); beat(6.75, 'RF4', 'resolve');
for (const [i, n] of ['QF5', 'QF6', 'QF7', 'QF8', 'QF9'].entries()) beat(7.40, n, ['resolve', 'fury', 'resolve', 'notice', 'doubt'][i], { snap: true, look: LOOK_POINTS.raiders });
beat(7.93, 'QF6', 'shout', { blink: false }); beat(8.00, 'QF9', 'resolve');
// Act II · archers
for (const n of ['CAP', 'AR1', 'AR2', 'AR3', 'AR4']) beat(8.40, n, n === 'CAP' ? 'notice' : n === 'AR4' ? 'doubt' : 'resolve', { snap: true });
beat(8.67, 'CAP', 'fury'); beat(8.82, 'CAP', 'shout', { blink: false }); beat(9.15, 'CAP', 'fury');
beat(9.00, 'AR1', 'fury'); beat(9.25, 'AR3', 'fury'); beat(8.90, 'AR4', 'notice');
beat(10.00, 'CAP', 'fury', { snap: true }); beat(10.30, 'CAP', 'shout', { blink: false }); beat(10.85, 'CAP', 'notice', { look: LOOK_POINTS.sky });
for (const [t, n, e] of [[10.0, 'AR2', 'fury'], [10.65, 'AR2', 'notice'], [10.0, 'AR3', 'fury'], [10.75, 'AR3', 'notice'], [10.0, 'AR1', 'notice'], [10.40, 'AR1', 'fury'], [10.85, 'AR1', 'notice'], [10.0, 'AR4', 'notice'], [10.50, 'AR4', 'fury'], [10.95, 'AR4', 'notice']]) beat(t, n, e, { blink: false });
for (const n of ['QF5', 'QF6', 'QF7', 'QF8', 'QF9']) beat(11.40, n, n === 'QF6' ? 'resolve' : n === 'QF9' ? 'fury' : 'resolve', { snap: true });
beat(11.65, 'QF6', 'shout', { blink: false }); beat(12.07, 'QF8', 'notice', { look: LOOK_POINTS.sky }); beat(12.53, 'QF8', 'resolve', { look: LOOK_POINTS.raiders }); beat(12.40, 'QF9', 'shout', { blink: false });
for (const n of ['RF5', 'RF6', 'RF7', 'RF8', 'RF9']) beat(13.50, n, n === 'RF7' || n === 'RF9' ? 'resolve' : n === 'RF8' ? 'alarm' : 'fear', { snap: true, look: LOOK_POINTS.sky });
beat(14.10, 'RF5', 'notice', { blink: false }); beat(14.40, 'RF5', 'surprise', { look: null, blink: false }); beat(14.47, 'RF5', 'pain', { look: null, blink: false }); beat(14.90, 'RF5', 'asleep');
beat(14.47, 'RF6', 'alarm', { look: 'RF5' }); beat(14.75, 'RF6', 'fear'); beat(14.55, 'RF7', 'shout', { blink: false }); beat(14.50, 'RF8', 'fear'); beat(14.30, 'RF9', 'resolve');
beat(15.10, 'RF7', 'fear', { look: LOOK_POINTS.down, snap: true }); beat(15.57, 'RF7', 'notice', { look: LOOK_POINTS.qi }); beat(15.77, 'RF7', 'fury');
beat(15.10, 'RF6', 'fear', { look: 'RF5', snap: true }); beat(15.63, 'RF6', 'resolve', { look: LOOK_POINTS.qi });
// Act II · champions and the hammer
beat(15.90, 'QC', 'resolve', { look: LOOK_POINTS.raiders, snap: true }); beat(16.50, 'QC', 'fury'); beat(16.95, 'QC', 'shout', { blink: false });
beat(17.10, 'QC', 'fury', { snap: true }); beat(17.60, 'QC', 'shout', { blink: false });
beat(18.10, 'RC', 'fury', { look: 'QC', snap: true }); beat(18.60, 'RC', 'resolve'); beat(18.90, 'RC', 'alarm');
beat(19.10, 'RC', 'alarm', { snap: true }); beat(19.36, 'RC', 'surprise', { look: null, blink: false }); beat(19.45, 'RC', 'pain', { look: null, blink: false }); beat(19.10, 'QC', 'shout', { snap: true });
beat(19.70, 'RC', 'pain', { snap: true }); beat(20.45, 'RC', 'asleep');
for (const [i, n] of ['QR1', 'QR2', 'QR3', 'QR4', 'QR5'].entries()) beat(20.70, n, ['fury', 'fury', 'resolve', 'fury', 'fury'][i], { snap: true });
beat(21.07, 'QR5', 'shout', { blink: false }); beat(21.00, 'QR2', 'fury'); beat(21.20, 'QR3', 'shout', { blink: false });
for (const [t, n, e] of [[22.90, 'QR1', 'fury'], [23.10, 'QR1', 'shout'], [23.40, 'QR1', 'fury'], [22.90, 'RR1', 'fury'], [23.23, 'RR1', 'surprise'], [23.30, 'RR1', 'pain'], [22.90, 'RR2', 'fury'], [23.47, 'RR2', 'shout'], [22.90, 'QR2', 'resolve'], [23.45, 'QR2', 'alarm'], [23.60, 'QR2', 'pain'], [22.90, 'QR3', 'shout']]) beat(t, n, e, { snap: t === 22.90, blink: false });
for (const [n, e] of [['HA1', 'resolve'], ['HA2', 'notice'], ['HA3', 'fury']]) beat(24.40, n, e, { snap: true, look: LOOK_POINTS.raiders });
beat(24.87, 'HA1', 'fury'); beat(24.80, 'HA2', 'fury'); beat(24.67, 'HA3', 'shout', { blink: false });
beat(25.20, 'HA1', 'fury', { look: LOOK_POINTS.riders, snap: true }); beat(25.93, 'HA1', 'notice', { blink: false }); beat(25.20, 'HA2', 'fury', { snap: true });
beat(26.10, 'RV', 'fear', { look: 'HA1', snap: true }); beat(26.30, 'RV', 'surprise', { look: null, blink: false }); beat(26.37, 'RV', 'pain', { blink: false });
beat(26.10, 'RR3', 'fear', { snap: true }); beat(26.40, 'RR3', 'alarm', { look: 'RV' });
beat(26.90, 'RV', 'pain', { snap: true }); beat(27.45, 'RV', 'asleep');
// Act III · archers again
for (const [n, e] of [['CAP', 'fury'], ['AR1', 'fury'], ['AR2', 'fury'], ['AR3', 'fury'], ['AR4', 'fury']]) beat(28.00, n, e, { snap: true });
beat(28.13, 'CAP', 'shout', { blink: false }); beat(28.60, 'CAP', 'notice', { look: LOOK_POINTS.sky }); beat(29.10, 'CAP', 'fury'); beat(29.25, 'CAP', 'shout', { blink: false });
for (const n of ['RF10', 'RF11', 'RF12', 'RF13', 'RF14']) beat(29.60, n, n === 'RF13' ? 'resolve' : n === 'RF14' ? 'notice' : n === 'RF12' ? 'fury' : 'fear', { snap: true, look: LOOK_POINTS.sky });
beat(30.55, 'RF12', 'shout', { look: 'RF11', blink: false }); beat(31.13, 'RF12', 'surprise', { look: null, blink: false }); beat(31.20, 'RF12', 'pain', { blink: false }); beat(31.55, 'RF12', 'asleep');
beat(31.20, 'RF10', 'alarm'); beat(31.23, 'RF11', 'fear', { look: 'RF12' }); beat(31.20, 'RF13', 'fury'); beat(31.27, 'RF14', 'shout', { blink: false });
// Act III · foot and fights
for (const [n, e] of [['D1q', 'fury'], ['D1r', 'fury'], ['D4q', 'fury'], ['D4r', 'contempt'], ['D3q', 'fury']]) beat(33.10, n, e, { snap: true });
beat(33.33, 'D1q', 'shout', { blink: false }); beat(33.42, 'D4q', 'shout', { blink: false }); beat(33.40, 'D1r', 'shout', { blink: false }); beat(33.50, 'D4r', 'fury');
beat(33.90, 'D1q', 'resolve', { look: 'D1r', snap: true }); beat(33.90, 'D1r', 'resolve', { look: 'D1q', snap: true });
const DUEL_BEATS = [
  ['D1q', 'D1r', 34.50, 35.10], ['D1r', 'D1q', 35.57, 36.23], ['D2r', 'D2q', 36.23, 37.30], ['D3r', 'D3q', 38.63, 39.20], ['D3q', 'D3r', 39.20, 40.40],
];
for (const [a, b, t0] of DUEL_BEATS) { beat(t0, a, 'fury', { look: b, snap: true }); beat(t0, b, 'resolve', { look: a, snap: true }); }
for (const [t, n, e] of [[35.0, 'D1q', 'shout'], [35.6, 'D1r', 'surprise'], [36.4, 'D2r', 'shout'], [36.9, 'D2q', 'pain'], [37.2, 'D2r', 'fury'], [37.9, 'D2q', 'shout'], [38.3, 'D2r', 'alarm'], [38.8, 'D3r', 'shout'], [39.1, 'D3q', 'alarm'], [39.45, 'D3r', 'surprise'], [39.55, 'D3r', 'pain']]) beat(t, n, e, { blink: false });
beat(39.60, 'D3r', 'pain', { look: null, blink: false }); beat(40.10, 'D3r', 'asleep');
// Act IV
for (const [n, e] of [['TURNER', 'resolve'], ['RF2', 'fury'], ['RF3', 'notice'], ['RF1', 'fury'], ['RF4', 'shout']]) beat(40.40, n, e, { snap: true, look: LOOK_POINTS.raiders });
beat(40.60, 'TURNER', 'notice', { look: LOOK_POINTS.riders }); beat(40.80, 'TURNER', 'alarm', { blink: false }); beat(41.20, 'TURNER', 'fear', { blink: false });
beat(41.00, 'RF2', 'alarm', { look: LOOK_POINTS.riders }); beat(41.27, 'RF2', 'shout', { look: 'RF1' }); beat(41.13, 'RF3', 'surprise', { look: LOOK_POINTS.riders }); beat(41.40, 'RF3', 'resolve'); beat(41.47, 'RF1', 'fear', { look: LOOK_POINTS.riders });
beat(43.10, 'QR1', 'fury', { snap: true }); beat(43.50, 'QR1', 'shout', { blink: false });
beat(43.10, 'TURNER', 'fear', { look: 'QR1', snap: true }); beat(43.67, 'TURNER', 'surprise', { look: null, blink: false }); beat(43.73, 'TURNER', 'pain', { blink: false }); beat(44.25, 'TURNER', 'asleep');
beat(43.10, 'RF2', 'resolve', { snap: true }); beat(43.75, 'RF2', 'alarm', { look: 'TURNER' }); beat(44.10, 'RF2', 'fear'); beat(43.10, 'RF1', 'fury', { snap: true }); beat(43.85, 'RF1', 'fear'); beat(43.10, 'RF3', 'fear', { snap: true });
beat(44.60, 'BW', 'alarm', { look: 'QR2', snap: true }); beat(44.77, 'BW', 'pain', { look: null, blink: false }); beat(45.30, 'BW', 'asleep');
beat(44.60, 'RF6', 'fear', { snap: true }); beat(44.60, 'RF7', 'resolve', { snap: true }); beat(44.80, 'RF7', 'alarm'); beat(44.60, 'QR2', 'fury', { snap: true });
beat(45.60, 'QR3', 'fury', { snap: true }); beat(46.45, 'QR3', 'shout', { blink: false }); beat(45.60, 'QR4', 'fury', { snap: true }); beat(46.40, 'QR4', 'shout', { blink: false });
beat(45.60, 'RF6', 'fear', { snap: true }); beat(46.37, 'RF6', 'alarm'); beat(45.60, 'RF7', 'fear', { snap: true });
beat(49.00, 'RF10', 'fear', { snap: true }); beat(49.80, 'RF10', 'alarm'); beat(50.35, 'RF10', 'fear');
beat(49.00, 'RF11', 'alarm', { snap: true }); beat(49.32, 'RF11', 'fear'); beat(50.60, 'RF11', 'surprise'); beat(49.00, 'RF13', 'fear', { snap: true }); beat(50.80, 'RF13', 'alarm');
beat(51.40, 'HALDOR', 'fury', { look: LOOK_POINTS.field, snap: true }); beat(52.07, 'HALDOR', 'resolve'); beat(52.40, 'HALDOR', 'resolve', { look: LOOK_POINTS.qi }); beat(53.00, 'HALDOR', 'calm');
beat(51.40, 'QF1', 'fury', { snap: true }); beat(52.20, 'QF1', 'joy'); beat(51.40, 'QF2', 'groggy', { snap: true }); beat(53.10, 'QF2', 'smile');
beat(51.40, 'QF3', 'notice', { look: 'HALDOR', snap: true }); beat(52.60, 'QF3', 'smile', { look: LOOK_POINTS.field }); beat(51.40, 'QF4', 'resolve', { snap: true }); beat(52.75, 'QF4', 'joy');

const script = faceScript({ cast, lines: [], duration: STORY.duration, cuts: CUT.map(s => s.at), opening: Object.fromEntries(Object.keys(cast).map(n => [n, 'calm'])), beats: B });
function faces(t) { for (const a of Object.values(cast)) if (a.visible) a.updateMatrixWorld(true); script.apply(t, undefined, { headShare: .5 }); }

// ------------------------------------------------------------------ the light and the reset
const subjects = { haldorFace: 'HALDOR', order: 'HALDOR', chief: 'CHIEF', haldorEnd: 'HALDOR', champFace: 'RC', champOut: 'QC', peek: 'RF7', turner: 'TURNER' };
const LOOK = id => ({ name: 'natural', time: 'dusk', sun: SUN, subject: cast[subjects[id]] ?? v(0, GY + 1.4, 40) });
function reset(t, shot) {
  for (const f of Object.values(cast)) f.visible = false;
  for (const h of Object.values(horses)) h.visible = false;
  SH.hideArrows(); SH.setHide(SH.HIDE[shot.id] ?? new Set()); drift(t);
}

// ------------------------------------------------------------------ the shots and the directors
const shots = rig.shots(CUT.map(s => ({ at: s.at, scene: s.id, name: s.name, cam: SH.CAMS[s.id], look: LOOK(s.id) })));
const directors = Object.fromEntries(CUT.map(s => [s.id, t => { SH.stage[s.id]?.(t); faces(t); }]));

// ------------------------------------------------------------------ sound: wind, drums, feet, hooves, steel
async function soundtrack() {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * STORY.duration), SR), E = createEpicSound(ctx, { seed: 63 });
  E.wind(0, STORY.duration, { gain: .045 });
  E.strings(0, AT.archersReady, ['D3', 'A3', 'F4'], { gain: .03 }); E.strings(AT.archersReady, AT.archersOrder, ['Bb2', 'F3', 'D4'], { gain: .034, trem: .15 });
  E.strings(AT.archersOrder, AT.turner, ['C3', 'G3', 'Eb4'], { gain: .036, trem: .2 }); E.strings(AT.turner, STORY.duration, ['D3', 'A3', 'D4'], { gain: .034 });
  for (let t = .2; t < STORY.duration; t += 1.1) E.warDrum(t, { gain: .13 + .05 * Math.abs(Math.sin(t)), pitch: .7 + .15 * Math.abs(Math.cos(t * .7)) });
  E.roar(AT.order + .6, 2.2, { gain: .12 }); E.roar(AT.footCharge, 3.0, { gain: .16 });
  E.steps(AT.stepOff, AT.archersReady, { rate: 6, gain: .1 }); E.steps(AT.footCharge, AT.footMeet + .6, { rate: 10, gain: .18 });
  E.gallop(AT.cavClose, AT.chaseDown, { rate: 2.4, gain: .26, riders: 14 }); E.gallop(AT.wheel, AT.pullUp, { rate: 2.4, gain: .22, riders: 10 });
  E.swish(AT.order + .1, { gain: .14, len: .2 }); E.mail(AT.order + .45, { gain: .1 }); E.swish(AT.chief + .4, { gain: .14, len: .2 });
  for (const [t, kind] of [[AT.firstVolley + .3, 'string'], [AT.firstVolley + 1.0, 'string'], [AT.archersOrder + .3, 'string'], [AT.chaseDraw + 20 * F, 'string']]) E.bow?.(t, { gain: .18 });
  E.swordClash(AT.champPass + 7 * F, { gain: .5, heavy: 1.3 }); E.bodyFall(AT.champFall + 9 * F, { gain: .5 });
  E.swordClash(AT.cavClash + 10 * F, { gain: .5, heavy: 1.4 }); E.swordClash(AT.cavClash + 21 * F, { gain: .4 });
  E.bodyFall(AT.chaseHit + .5, { gain: .5 });
  for (const id of ['f1a', 'f1b', 'f2a', 'f2b', 'f2c', 'f2d', 'f2e', 'f3a', 'f3b', 'f3c']) { E.swish(AT[id] + .2, { gain: .16, len: .15 }); E.swordClash(AT[id] + .3, { gain: .35, heavy: 1 }); }
  E.bodyFall(AT.f3c + .4, { gain: .6 }); E.swordClash(AT.saddleCut + 16 * F, { gain: .55, heavy: 1.4 }); E.bodyFall(AT.saddleCut + 20 * F, { gain: .5 });
  E.bodyHit(AT.bowl + 4 * F, { gain: .55 }); E.bodyFall(AT.bowl + 12 * F, { gain: .5 }); E.gallop(AT.pullUp, AT.rout, { rate: 1.6, gain: .16, riders: 8 });
  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

// Theater Mode: every full figure and horse compacted once, last; the copies are instanced already.
const compacted = compactCast([...Object.values(cast), ...Object.values(horses)], { rig, skipHidden: true });

await D.mount({ shots, directors, reset, light: () => {}, grade: () => 'none', soundtrack, wavBase64, watch: [] });

// ------------------------------------------------------------------ for whoever reads the film after me
window.pilot.cast = Object.values(cast); window.pilot.THREE = T; window.pilot.fps = STORY.fps;
window.pilot.crowd = () => crowdFigures();
window.pilot.compact = Object.assign(compactPilot(), { cast: compacted });
window.pilot.debug = { stage, cast: Object.values(cast), horses, rig, battle, cams: SH.CAMS, shots: SH.stage };
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? STORY.duration }));
window.pilot.faceScript = script; window.pilot.times = AT;
window.pilot.lookProbe = createLookProbe({ stage, rig, cast: Object.values(cast), render: t => window.pilot.renderFrame(t) });
window.pilot.warp = warp;
/** film/scripts/check-film-solids.mjs: the lens and every shown figure against the world's blocks. */
const PASS = new Set([0]);
const solidAt = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return !!id && !PASS.has(id); };
const shownIn = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
window.pilot.checkSolids = async ({ from = 0, to = STORY.duration, step = 1 / 12, times } = {}) => {
  const found = [], P_ = new T.Vector3();
  const note = (what, through, t) => { const f = found.findLast(o => o.what === what && o.through === through); if (f && t - f.to < .3) f.to = t; else found.push({ what, through, from: t, to: t }); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (const t of ts) {
    window.pilot.renderFrame(t); stage.scene.updateMatrixWorld(true);
    if (solidAt(stage.camera.position.x, stage.camera.position.y, stage.camera.position.z)) note('the camera', 'a block', t);
    for (const a of Object.values(cast)) {
      if (!shownIn(a) || a.userData.fallen?.lying) continue;
      const pts = [['hips', a.hips?.getWorldPosition(P_.clone())], ['chest', a.chest?.getWorldPosition(P_.clone())], ['head', a.head.getWorldPosition(P_.clone()).add(new T.Vector3(0, .3, 0))]].filter(o => o[1]);
      for (const [n, p] of pts) if (solidAt(p.x, p.y, p.z)) note(`${a.name}'s ${n}`, `a block at ${[p.x, p.y, p.z].map(Math.floor)}`, t);
    }
    await new Promise(r => setTimeout(r, 0));
  }
  return found;
};
window.__heldTemplates = [];
