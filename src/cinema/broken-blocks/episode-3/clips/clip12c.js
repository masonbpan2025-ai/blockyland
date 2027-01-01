import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as AB from '../../../cineArmyBattle.js';
import * as G from '../../../cineGesture.js';
import * as Camera from '../../../cineCrowdShots.js';
import { hostCrowd } from '../../../cineRealmHost.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import * as E2 from '../../episode-2/cast.js';
import { makeSets } from '../../episode-2/clips/clip22/sets.js';
import { realmLight } from '../../episode-2/pockets.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeVariant } from './variants.js';
import { emptyHands } from './yanBattle/kit.js';
import { makeBearers, bannerGroup, CLOTH } from './reedHammer/bearers.js';
import { V, sm, REST, live, headOf, handOf, bare, copy, lensKit, CHU, JIN, people, realmCutaway, hostAt, families, stonehillLand } from './clip12b/kit.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip12c/timeline.js';
import { MIX, makeSound } from './clip12c/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 12c (row 11c, II.5 "Calling the Banners"; B-41, 2026-12-28), the speed process: Haldor's call runs over the places it reaches, each its own scene of the world. Goldport's square, Chu and Jin are CROWD A2-A3 by the realm
// host (cineRealmHost); Luvale's gate is ARM_ACTING G7 (the sword given and taken); Stonehill is ARM_ACTING G21 (clip12b/kit.js families, with Westmarch's boards); the banners and the column are clip 13's bearers and
// CROWD S10 (episode 2's clip 22 `col`, on the same highway), six banners abreast and five realms' men behind them.
const sets = await makeSets({ seen: { east: false }, more: ['chu', 'jin'], edits: [stonehillLand] });
const { stage, scene, luAt } = sets, { PI, sin } = Math, LU = 4, SOUTH = PI, WEST = PI / 2, EAST = -PI / 2;
for (const o of [...sets.drums, sets.gift]) o.visible = false;
const LP = (x, y, z) => V(...luAt(x, y, z));

// ================================================================== the cast
const [qiC, chuC, jinC, lucian, corin] = await Promise.all([people({ ruler: 'haldorArmour', aides: ['bors'], templates: [0, 1, 3].map(k => () => copy('qiSwordsman0', () => E2.qiSwordsman(k), 'qiT' + k)) }), CHU(), JIN(), K.makeFigure('lucian', { name: 'lucian' }), K.makeFigure('corin', { name: 'corin' })]);
const STRIP = ['sword', 'weapon', 'shield', 'axe', 'trident', 'dagger', 'spear', 'bow', 'staff', 'stick', 'mace', 'crossbow'];
const strip = f => { for (const k of STRIP) if (f.props?.[k]) { f.props[k].removeFromParent(); f.props[k] = null; } };
const BR = await makeBearers({ mk: (id, name) => K.makeFigure(id, { name }), MKV: makeVariant, emptyHands, strip });
bare(lucian); bare(corin);
const fam = await families({ scene, at: E.CHEER, boards: true });
const cast = [...qiC.list, ...chuC.list, ...jinC.list, lucian, corin, ...fam.figs, ...BR.bearers];
const story = { id: 'broken-blocks-3-clip12c', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · Calling the banners', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, draftVoice: 'take',
  posterTime: S.raise + 2, duration: END, fps: FPS, lines: LINES, labels: [{ from: S.chuM + .1, to: S.chuF + 2.4, text: 'Chu · 楚国' }, { from: S.letter + .1, to: S.sword + 2.2, text: 'Luvale · 鲁国' }, { from: S.west + .1, to: S.west + 3, text: 'Westmarch · 卫国' }, { from: S.jin + .1, to: S.tusk + 1.5, text: 'Jin · 晋国' }] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);

// ================================================================== the three rulers before their hosts
const [gx, , gz] = K.placeAt('qi', [-125, 4, 80]); let flagN = 0;
const banner = ([x, y, z], yaw) => { const c = CLOTH[flagN++ % 2 ? 3 : 4], g = bannerGroup(c[0], c[1], 1.7); g.position.set(x, y + 1.36, z); g.rotation.y = yaw + PI; scene.add(g); return g; };
const qi = await hostAt({ stage, scene, act, cast: qiC, mark: { x: gx, z: gz, yaw: SOUTH, y: 4 }, layout: { behind: 6, bannerOut: 3.6, bannerBack: 3.6 }, banner, cheer: { at: S.proc2 + 1.4, spread: .8 }, aidesAt: [S.proc2 + 2.2], mood: { ruler: ['resolve', 'resolve'] }, keep: ['sword', 'weapon', 'shield'] });
const chu = await realmCutaway({ stage, scene, act, realm: 'chu', cast: chuC, fps: FPS, seed: 31, cheer: { at: S.chuM + .2, spread: 1.0, rise: .4 }, aidesAt: [S.chuM + .9, S.chuM + 1.3] });
const george = jinC.ruler, jinAct = (f, w, t, q) => { if (f === george) { const k = sm(E.SHRUG, E.SHRUG + .2, t) * (1 - sm(E.SHRUG + .8, E.SHRUG + 1.1, t)); q = { ...q, shrugL: (q.shrugL ?? 0) + .085 * k, shrugR: (q.shrugR ?? 0) + .085 * k, headRoll: (q.headRoll ?? 0) + .14 * k }; } return act(f, w, t, q); };
const jin = await realmCutaway({ stage, scene, act: jinAct, realm: 'jin', cast: jinC, fps: FPS, seed: 11, cheer: { at: E.AXE - .2, spread: .6, rise: .3 }, aidesAt: [E.AXE], mood: { ruler: ['contempt', 'smile'], aides: ['smile', 'shout'] } });

// ================================================================== Luvale's gate: the letter, the nod, the sword (ARM_ACTING G7; the marks are episode 2 clip 22's captain and envoy)
const at2 = (x, z) => { const p = LP(x, 0, z); return { x: p.x, z: p.z }; };
const ML = { ...at2(-13.3, .4), yaw: EAST - .25, y: LU }, MC = { ...at2(-11.6, .5), yaw: WEST + .35, y: LU };
const pL = G.perform(lucian), pC = G.perform(corin), iL = live(41), iC = live(42), MEET = V((ML.x + MC.x) / 2, LU + 1.3, (ML.z + MC.z) / 2 + .1), READ = [.05, -.3, .52], SIDE = [.1, -.5, .42];
G.hold(pL, 0, 'L', { arm: READ }); G.hold(pL, 0, 'R', { arm: SIDE });
const gG = G.give(lucian, { side: 'R', to: MEET, from: { arm: SIDE }, wait: 12, turn: .1, lean: 0, look: () => headOf(corin), lookAmt: .6 }), mG = pL.add(E.GIVE, gG);
const mT = pC.add(mG.taken - 16 / FPS, G.take(corin, { side: 'L', at: MEET, off: [.03, -.13, .02], turn: .1, lean: 0, look: () => headOf(lucian), lookAmt: .6, carry: [.06, -.36, .52] }));
const blade = await createMinecraftSword(null, 'iron_sword', { length: 1 }), sword = new T.Group(); scene.add(sword);
{ blade.updateMatrixWorld(true); const bx = new T.Box3().setFromObject(blade), sz = bx.getSize(V(0, 0, 0)), ax = sz.z > sz.y && sz.z > sz.x ? 'z' : sz.y > sz.x ? 'y' : 'x';   // stood on its pommel, the grip at the group's origin
  const g = new T.Group(); g.add(blade); if (ax === 'z') g.rotation.x = -PI / 2; else if (ax === 'x') g.rotation.z = PI / 2; g.updateMatrixWorld(true); const b2 = new T.Box3().setFromObject(g); g.position.y = -b2.min.y - .13; sword.add(g); console.info('sword axis', ax, sz.toArray().map(v => +v.toFixed(2)).join()); }
const letter = new T.Group(); { const m = (s, p, c) => { const o = new T.Mesh(new T.BoxGeometry(...s), new T.MeshLambertMaterial({ color: c })); o.position.set(...p); o.castShadow = true; letter.add(o); }; m([.24, .32, .012], [0, 0, 0], 0xf0e6cc); m([.07, .07, .03], [0, -.09, 0], 0x2a62c4); for (let i = 0; i < 3; i++) m([.16, .014, .02], [0, .1 - .045 * i, 0], 0x4a3a28); scene.add(letter); }
function luvale(t) {
  lucian.visible = corin.visible = sword.visible = letter.visible = true;
  const nod = Math.max(0, sin(PI * sm(E.NOD, E.NOD + .5, t))), pose = pL.pose(t, ML, { ...iL(t), y: LU });
  act(lucian, ML, t, { ...pose, headPitch: (pose.headPitch ?? 0) - .22 * nod, y: LU }); act(corin, MC, t, { ...pC.pose(t, MC, { ...iC(t), y: LU }), y: LU });
  const k = sm(mG.taken - .03, mG.taken + .1, t); sword.position.copy(handOf(lucian, 'R')).lerp(handOf(corin, 'L').add(V(0, .13 * (1 - sm(mG.taken + .1, mG.taken + .5, t)), 0)), k);
  letter.position.copy(handOf(lucian, 'L')).add(V(0, .15, 0)); letter.rotation.set(-.35, lucian.rotation.y, 0);
}
const luOff = () => { lucian.visible = corin.visible = sword.visible = letter.visible = false; };

// ================================================================== the banners on the road: six bearers abreast, and behind them a block of each realm's men
const RH = [await hostCrowd(scene, [0, 1, 3].map(k => copy('qiSwordsman0', () => E2.qiSwordsman(k), 'mQi' + k)), 30, { keep: ['shield'] }), ...await Promise.all(['luShield0', 'westmarchGuard0', 'sorrelSoldier0', 'piglinBrute0'].map(id => hostCrowd(scene, [K.makeFigure(id, { name: 'm' + id })], 30, { keep: ['shield', 'axe', 'weapon'] })))];
const ROAD = Camera.pathOf(Array.from({ length: 116 }, (_, i) => { const p = luAt(200 - 2 * i, 0, 0); return [p[0], p[2]]; })), SPEED = 1.5;
const UNITS = RH.map((_, i) => AB.makeUnit({ id: 'col' + i, side: 'ally', rows: 5, cols: 6, anchor: [0, 0], facing: [-1, 0], spacing: 1.35, rowGap: 1.6, jitter: .1, seed: 61 + i, knots: { share: 0, size: [4, 6], ahead: [0, 0] } }));
const headX = t => 64 - SPEED * (t - S.raise), ORDER = [3, 4, 0, 1, 2, 5];                    // (the Emperor's crimson in the middle, Qi's azure beside it)
const ACROSS = [-.8, .8, -2.4, 2.4, -4.0, 4.0], legs = BR.bearers.map((f, i) => .35 * i);
function march(t) {
  BR.bearers.forEach((f, j) => { const slot = ORDER.indexOf(j), p = LP(headX(t) + .25 * (slot % 3), LU, ACROSS[slot]), up = sm(E.RAISE(slot), E.RAISE(slot) + .22, t), u = BR.UPS[j];
    const w = { x: p.x, z: p.z, yaw: WEST, y: LU, stride: .52, phase: PI * 1.75 * t + legs[j] }, pose = A.runStyle({ ...w, run: 0, speed: SPEED }, {}); f.visible = true; BR.flags[j].visible = true;
    const arm = Object.fromEntries(Object.entries(u).map(([k, v]) => [k, Array.isArray(v) ? v.map((x, i) => (i ? x : x * (.62 + .38 * up))) : v]));
    act(f, w, t, { ...pose, ...arm, y: LU }); const c = BR.flags[j].userData.cloth; c.rotation.y = .12 * sin(t * 1.3 + j); c.rotation.z = .05 * sin(t * 1.7 + 2 * j); });
  RH.forEach((h, i) => h.draw(Camera.marching(ROAD, UNITS[i], 200 - headX(t) - 4 - 9.6 * i, t, { y: LU, speed: SPEED, t0: -4 }).map(f => ({ ...f, y: LU, expr: 'grim' }))));
}
const marchOff = () => { BR.bearers.forEach((f, j) => { f.visible = false; BR.flags[j].visible = false; }); RH.forEach(h => h.draw([])); };

// ================================================================== faces
const actors = Object.fromEntries(cast.map(f => [f.name, f])), toCorin = () => headOf(corin), toLucian = () => headOf(lucian), toLetter = () => letter.position.clone(), far = f => () => { const y = f.rotation.y; return headOf(f).add(V(-sin(y) * 30, 1, -Math.cos(y) * 30)); };
const b = (who, t, emotion, amount, look) => ({ who, t, emotion, amount, ...(look ? { look } : {}) });
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { ...qi.host.opening, ...chu.host.opening, ...jin.host.opening },
  beats: [...qi.host.beats(S.proc2 + 1.4), ...chu.host.beats(S.chuM + .8), ...jin.host.beats(E.AXE), ...fam.beats,
    b('george', S.jin + .1, 'doubt', .8), b('george', E.SHRUG + .5, 'smile', .5), b('tusker', S.jin + .4, 'notice', .8),
    b('lucian', S.letter - .2, 'resolve', .3, toLetter), b('lucian', E.NOD - .1, 'resolve', .6, toCorin), b('lucian', mG.taken + .2, 'smile', .5, toCorin), b('corin', S.letter - .2, 'listening', .6, toLucian), b('corin', E.GIVE + .4, 'notice', .5, toLucian), b('corin', mT.taken + .3, 'resolve', .8, toLucian),
    ...BR.bearers.map((f, j) => b(f.name, S.raise - .2, j % 2 ? 'resolve' : 'shout', .7))],
  lines: LINES.map(l => ({ ...l, emotion: { tusker: 'joy', villagers: 'shout', haldor: 'resolve' }[l.who], amount: .9, after: { tusker: 'joy', villagers: 'joy', haldor: 'resolve' }[l.who] })) });
const faces = (t, names) => { for (const n of names) actors[n].updateMatrixWorld(true); face.apply(t, names, { headShare: .22 }); };
const OFF = { qi: () => qi.host.off(), chu: () => chu.host.off(), jin: () => jin.host.off(), luvale: luOff, west: () => fam.show(false), march: marchOff };
const POSE = { qi: t => qi.host.pose(t), chu: t => chu.host.pose(t), jin: t => jin.host.pose(t), luvale, west: t => fam.pose(t, act), march };
const NAMES = { qi: qi.host.names, chu: chu.host.names, jin: jin.host.names, luvale: ['lucian', 'corin'], west: fam.names, march: BR.bearers.map(f => f.name) };
const directors = Object.fromEntries(Object.keys(POSE).map(s => [s, t => { for (const k of Object.keys(OFF)) if (k !== s) OFF[k](); POSE[s](t); faces(t, NAMES[s]); }]));

// ================================================================== the lenses
const LK = lensKit(luvale), J = lensKit(t => jin.host.pose(t)), M = V(0, 0, 0);
const roadLens = (from, a, z, up, look, fov, rate = 0) => (t, k) => { const h = headX(t); return { pos: LP(h - a + rate * (t - from), LU + up, z), look: LP(h + look[0], LU + look[1], look[2]), fov, roll: 0 }; };
const colFly = Camera.flight([[0, [15, 6, 11], [8, 1.5, 0]], [1.8, [18, 8.5, 14], [9, 1.5, 0]], [3.6, [21, 12, 18], [9, 1.5, 0]]].map(([dt, p, l]) => { const h = headX(S.column); return { t: S.column + dt, pos: luAt(h - p[0], LU + p[1], p[2]), look: luAt(h + l[0], LU + l[1], l[2]), fov: 38, roll: 0 }; }));
const vec = c => ({ ...c, pos: c.pos.isVector3 ? c.pos : V(...c.pos), look: c.look.isVector3 ? c.look : V(...c.look) });
const CAMS = {
  proc: qi.host.cams.lead({ at: S.proc, len: 3.2, size: .5 }), proc2: qi.host.cams.face({ at: S.proc2, len: 3.2, size: 1.9 }),
  chuM: chu.host.cams.lead({ at: S.chuM, len: 3.2, size: .7, height: 'chest' }), chuF: chu.host.cams.face({ at: S.chuF, len: 3.0, size: 1.2, height: 'eye', side: 'front' }),
  letter: LK.few(LK.fixed(LP(-11.75, LU + 1.5, 2.9), LP(-12.95, LU + 1.36, .42), 30, .04, S.letter), () => [headOf(lucian)], { behind: 4 }),
  sword: LK.few(LK.fixed(LP(-11.6, LU + 1.45, 4.2), LP(-12.5, LU + 1.32, .45), 32, .025, S.sword), () => [headOf(lucian), headOf(corin)], { behind: 3 }),
  west: fam.lens(S.west, 50, 1.45), jin: jin.host.cams.mid({ at: S.jin, len: 2.2, size: .9, side: 'frontLeft' }),
  tusk: J.few(J.framedAt(S.tusk + 1, jinC.aides[0], { size: .72, height: 'waist', side: 20, tilt: 4, fov: 38, headroom: .3 }, c => c), () => [headOf(jinC.aides[0])], { behind: 5 }),
  raise: (t, k) => Camera.fewSharp(roadLens(S.raise, 8.6, 3.4, .75, [1, 2.6, -.2], 54, .4)(t, k), BR.bearers.map(headOf), { behind: 8 }),
  column: t => vec(colFly(t)),
};
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 9);
const shots = SHOTS.map(s => ({ ...s, cam: (t, k) => { if (stage.camera.near !== .3) { stage.camera.near = .3; stage.camera.updateProjectionMatrix(); } const o = CAMS[s.name](t, k); return o.lens ? o : deep(o); } }));
const SUN = { dir: [.35, .75, .45], color: '#fff0d6', intensity: 1.0, shadow: .8, soft: .06 };
const SUBJ = { proc: qiC.list, proc2: [qiC.ruler], chuM: [chuC.ruler], chuF: [chuC.ruler], letter: [lucian], sword: [lucian, corin], west: fam.figs.slice(0, 2), jin: jinC.list, tusk: [jinC.aides[0]], raise: BR.bearers.slice(3, 5), column: BR.bearers.slice(3, 5) };
const look = s => ({ name: 'natural', time: 'day', sun: s.scene === 'west' ? fam.sun : SUN, subject: SUBJ[s.name], sources: [], close: /proc2|chuF|letter|tusk/.test(s.name), exposure: s.scene === 'west' ? 1.2 : .92 });
const LIGHT = { qi: t => sets.light('drill', t), chu: t => realmLight(sets, 'chu')('chu', t), jin: t => realmLight(sets, 'jin')('jin', t), luvale: t => sets.light('gate', t), march: t => sets.light('march', t), west: t => fam.light(sets, t) };

compactCast(cast, { skipHidden: true });
const SOUND = makeSound(), soundtrack = (o = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 1213, ...MIX, ...o });
await director.mount({ shots: createLookRig(stage, { default: 'natural' }).shots(shots.map(s => ({ ...s, look: look(s) }))), light: (site, t) => LIGHT[site](t), directors, soundtrack, wavBase64, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, lucian, corin, qi, chu, jin, fam, BR, headX } });
