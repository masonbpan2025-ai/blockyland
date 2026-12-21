// The arm-gestures test of the body-acting skill (film/guides/BODY_ACTING.md, "Arm gestures"; round 09): twelve short
// acts round a camp table, three people, no weapons (armActingStory.js has the list). Every arm move is a gesture of
// src/cinema/cineGesture.js, through the scenes, the things and the lenses of armActingMoves.js (which
// film/guides/tests/BODY_ACTING/study-arms.mjs also plays, on box figures, without a browser).
// This file is the set (a field, a table of two blocks, a bale on a post, a board on a post), the three figures'
// clothes (sleeves of another colour than the trunk, so an arm across the body is seen), the things (a clay cup of
// boxes; the game's bread, apple and snowball items), the light (`natural`: a morning, a grey sky for the thunder and
// what follows it, the sun again for the prayer), the sound and what a check needs.
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { ARM_ACTING_STORY as story, T as AT } from './armActingStory.js';
import { createArmMoves, standItem, tableBlocks } from './armActingMoves.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from '../claudeStage.js';
import { createDirector } from '../claudeDirector.js';
import { part, wristFists, shoulderCaps } from '../ironFigure.js';
import { CAST_KIT, FACE_STYLE } from '../brokenCastGemini4.js';
import { createMinecraftSword } from '../minecraftWeapons.js';
import { watchLayers } from '../../outfitLayers.js';
import { compactCast, compactPilot } from '../cineCompact.js';
import { createLookRig, createLookProbe } from '../cineLook.js';
import { createEpicSound } from '../epicSound.js';
import { wavBase64 } from '../claudeSound.js';
import * as G from '../cineGesture.js';

const { SKIN, pixels, worn, belt, strap, compose, person } = CAST_KIT;
const F = 1 / 30;

// ------------------------------------------------------------------ set: a field with a camp table
const GY = 3;
const stage = await createStage({ seed: 5231, chunks: 3, cine: true });
const { scene, put, fill } = stage;
const dirt = B.COARSE_DIRT ?? B.DIRT;
// nothing stands where the three act or a lens goes: x 17-45, z -8-14
const open = (x, z) => x > 16 && x < 46 && z > -9 && z < 15;
for (let x = -48; x <= 47; x++) for (let z = -48; z <= 47; z++) {
  put(x, 0, z, B.DIRT); put(x, 1, z, B.DIRT);
  const trodden = Math.hypot(x - 30.5, (z - 1) * 1.4) < 4.4 && rand(x, z, 9) < .5;   // the ground round the table, worn
  put(x, 2, z, trodden || rand(x, z, 2) < .05 ? dirt : B.GRASS);
  fill(x, 3, z, x, 16, z, B.AIR);
}
for (let x = -47; x <= 46; x++) for (let z = -47; z <= 46; z++) if (!open(x, z) && rand(x, z, 5) < .04) put(x, 3, z, rand(x, z, 6) < .5 ? B.POPPY : B.DANDELION);
function tree(x, z, h = 5) {
  for (let y = GY; y < GY + h; y++) put(x, y, z, B.OAK_LOG);
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = h - 2; dy <= h + 1; dy++) {
    if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy - h) * 2 > 3) continue;
    if (dx || dz || dy >= h) put(x + dx, GY + dy, z + dz, B.OAK_LEAVES);
  }
}
for (const [x, z, h] of [[10, -9, 6], [13, 7, 5], [8, 16, 6], [15, 21, 5], [25, 24, 6], [34, 26, 5], [42, 22, 6], [44, 17, 5], [44, -12, 5], [37, -17, 6], [27, -16, 5], [18, -13, 6], [2, 3, 5],
  [1, -15, 6], [-6, 9, 5], [20, 32, 6], [38, 34, 5], [30, -27, 6], [12, -25, 5], [-10, -6, 6], [-14, 20, 5], [-20, 4, 6], [4, 30, 5]]) tree(x, z, h);
// the camp, far behind: two tents of wool, a banner on a pole
function tent(x0, z0, c = B.WHITE_WOOL, roof = B.RED_WOOL) {
  for (let i = 0; i < 3; i++) for (let x = x0 + i; x < x0 + 5 - i; x++) for (let z = z0; z < z0 + 4; z++) if (i === 2 || x === x0 + i || x === x0 + 4 - i || z === z0 + 3) put(x, GY + i, z, i === 2 ? roof : c);
}
tent(5, -3); tent(7, 9, B.WHITE_WOOL, B.BLUE_WOOL ?? B.RED_WOOL);
for (let y = GY; y < GY + 7; y++) put(11, y, -5, B.OAK_LOG);
for (let y = GY + 4; y < GY + 7; y++) put(12, y, -5, B.RED_WOOL);
for (const [x, y, z] of tableBlocks(GY)) put(x, y, z, B.OAK_PLANKS);   // the table
meshWorld(stage, { surfaces: { pbr: true } });
const groundAt = () => GY;
Object.assign(stage, addSkyAndHorizon(stage, [
  [0, -175, 0, 1, 16, 0x6f8a7a, 2], [175, 0, 1, 0, 14, 0x7a9282, 4], [-175, 0, 1, 0, 14, 0x74907e, 6], [0, 175, 0, -1, 16, 0x6a8878, 8],
]), { groundAt });
const SUN = [.55, .62, -.56];   // a morning sun, north-east and 38 degrees up: on the faces that look east across the table and at the board, and on those that pray facing north
const BASE = { sun: SUN, sunColor: 0xfff0d8, sunI: 3.2, hemiSky: 0xa8c8f0, hemiGround: 0x8a9468, hemiI: 1.0, top: 0x5a8ad0, horizon: 0xd8e8f0, glow: 0xfff2d0, fog: 0xd0e0ea, exposure: 1.0, hills: 0x6f8a7a, focus: [31, 3, 2] };
applyLook(stage, BASE);
const rig = createLookRig(stage, { default: 'natural' });

// ------------------------------------------------------------------ cast: three people of a camp, no weapons
// Sleeves of another colour than the trunk: an arm that crosses the body (a cup at the mouth, hands together, a guard)
// is then read against it; none of them pale (a cream sleeve in the sun burned white, with a glow round it). Hair on
// every head, nothing round a neck.
FACE_STYLE.human = true;   // people's faces (a small nose), as the films' casts have
const bram = person({ // the big one: drinks, tosses, points, punches, comforts
  name: 'bram', skin: SKIN.olive, robe: '#4a6238', wide: .56, tall: 1.08, hair: '#2a1c14',
  front: compose(worn('#4a6238', 2), strap('#3a2416'), belt('#3a2416', '#c8a440', .66)), side: worn('#4a6238', 5),
  skirt: ['#42582f', .3], legs: '#4a3a2a', boot: '#241810', sleeve: '#a08a62', cuff: '#6a4e2c',
  face: { iris: '#5a3a1e', brow: '#1e140e', beard: '#3a2618' },
});
const tam = person({ // the young one: waves back, catches, is afraid, is comforted
  name: 'tam', skin: SKIN.light, robe: '#4a5e8e', tall: .94, hair: '#c89a4a',
  front: compose(worn('#4a5e8e', 3), belt('#2a2018', '#b4b8be', .68)), side: worn('#4a5e8e', 6),
  skirt: false, legs: '#5a5046', boot: '#2e2218', sleeve: '#a8946c', cuff: '#3a4a72',
  face: { iris: '#3a78b0', brow: '#a8782e' },
});
const ilsa = person({ // the quick one: waves, points, hands the bread over, throws, prays first
  name: 'ilsa', skin: SKIN.villager, robe: '#a2482c', tall: 1.0, hair: '#1c1412',
  front: compose(worn('#a2482c', 4), belt('#3a2416', '#d8b448', .62)), side: worn('#a2482c', 7),
  skirt: ['#8e3e26', .5], legs: '#3a2c22', boot: '#1c1410', sleeve: '#bc9648', cuff: '#7e3620',
  face: { iris: '#2e7a4a', brow: '#141010', lashes: true },
});
const cast = [bram, tam, ilsa];
// a fist that turns with its wrist: the palm goes where the gesture puts it; a shoulder cap: a raised arm's root stays
// in the trunk (the user, 2026-12-08: "some arms are too detached from the body"); before the cast is made compact
for (const a of cast) { wristFists(a); shoulderCaps(a); scene.add(a); }

const D = await createDirector({ story, stage, cast, audioDir: null });
const M = createArmMoves({ bram, tam, ilsa }, { GY, pose: (fig, w, t, q) => D.act(fig, w, t, q) });

// ------------------------------------------------------------------ the things

const rings = g => { g.r(0, 0, 1, 1, '#e6dcc6'); g.r(.14, .14, .72, .72, '#b83a2a'); g.r(.27, .27, .46, .46, '#e6dcc6'); g.r(.4, .4, .2, .2, '#b83a2a'); };
const straw = seed => g => { pixels('#d2ae3e', 9, 9, .2, seed)(g); g.r(0, .3, 1, .06, '#8a6a30'); g.r(0, .66, 1, .06, '#8a6a30'); };
const PAINT = {
  clay: { all: pixels('#b0603a', 2, 3, .1, 3), top: '#8e4a2c' }, drink: { all: '#3a1e18' },
  post: { all: pixels('#6a4a2a', 2, 8, .14, 5), top: pixels('#8a6a40', 2, 2, .1, 7) },
  hay: { all: straw(11), top: pixels('#dcb848', 9, 9, .18, 13), bottom: pixels('#b8963a', 9, 9, .18, 14) },
  target: { all: pixels('#8a6a40', 2, 9, .12, 9), left: rings, right: pixels('#7a5a34', 3, 9, .12, 4) },   // (the rings face the thrower: -x)
  snow: { all: '#f4f8ff' },
};
for (const p of M.props) {
  if (p.kind === 'item') {
    // the game's own item, as a thing: its sprite's geometry stood upright and centred (armActingMoves.js standItem)
    const g = await createMinecraftSword(null, p.item, { length: 1, depth: .05, metalness: 0, roughness: .9 });
    const mesh = g.children[0]; standItem(mesh.geometry, p.size); mesh.removeFromParent(); p.group.add(mesh);
  } else for (const [size, at, kind] of p.parts) part(p.group, size, at, PAINT[kind], { roughness: kind === 'drink' ? .3 : .9 });
  scene.add(p.group);
}
for (const [name, keys] of Object.entries(M.faces)) D.expressions(name, keys);

// ------------------------------------------------------------------ the thunder's flash: a bolt somewhere behind the lens lights the field twice
const E9 = M.events.thunder, bolt = new T.DirectionalLight(0xdfe8ff, 0);
bolt.position.set(24, 40, 30); bolt.target.position.set(33.8, GY + 1, .6); scene.add(bolt, bolt.target);
/** The flash's strength at a time: a stroke of 2 frames, 2 frames of dark, a stroke that dies in 5. */
const flash = t => { const f = (t - (E9 - 4 * F)) / F; return f < 0 || f > 9 ? 0 : f < 2 ? 1 : f < 4 ? .08 : Math.max(0, 1 - (f - 4) / 5) * .8; };
function settle() { for (const a of cast) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a); } }
function reset(t) { bolt.intensity = 5 * flash(t); }

// ------------------------------------------------------------------ shots: the moves' lenses, lit by `natural`
// One morning: the sun for Acts I-VIII; the sky goes grey before the thunder and stays grey while the fright is
// comforted (IX, X: `overcast`, a soft light from overhead); the sun is back for the prayer and the cheer.
const GREY = new Set(['fear', 'comfort']);
// Under the thunder cloud the light is what is left of the open sky in the west, where the two of them look.
const WEST_SKY = [-.62, .72, -.2];
// Acts in which the face the shot is about is turned from the sun (measured on the page: the face's own direction
// against the sun's is -0.16 to 0.36 there: a man looking down at a cup, at a loaf held out to him, at a bale he
// hits): the set-up gets a warm bounce board, as a crew would hold one (cineLook.js: "the fill stays near the lens ...
// as a film crew relights each set-up").
const BOUNCE = new Set(['bread', 'cup', 'toss', 'punch', 'pray']);
// The fill is a film's bounce board beside the lens, stronger than the look's own (0.35 by day, 0.4 under cloud): three
// people who look at each other across a table are never all turned to one sun, and a face turned from it went near black.
const shots = rig.shots(M.shots.map(({ subject, ...s }) => ({ ...s, look: { name: 'natural', subject, ...(GREY.has(s.scene) ? { time: 'overcast', sun: { dir: WEST_SKY }, fill: { intensity: .75 } } : { time: 'day', sun: { dir: SUN }, fill: BOUNCE.has(s.scene) ? { intensity: 1.6, color: '#ffe6c4' } : { intensity: .9 } }) } })));
const directors = Object.fromEntries(Object.entries(M.direct).map(([scene_, fn]) => [scene_, t => { fn(t); settle(); }]));

// ------------------------------------------------------------------ sound: cloth on every move, a thing on every contact
async function soundtrack() {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * story.duration), SR);
  const E = createEpicSound(ctx, { seed: 31 });
  const { m1, m2, m4, m5, m6, m7, m7b, m8, m9, m10, m11, m12 } = M.times;
  /** A sleeve moving: a short soft air. */
  const cloth = (t, gain = .05, o = {}) => E.swish(t - .06, { gain, len: .14, pitch: .8, ...o });
  /** Something set on wood, a hand on cloth, a thing caught: a short low knock. */
  const tap = (t, gain = .12, f0 = 420, p = 0) => { E.noise(t, .018, { f0: f0 * 3, type: 'bandpass', q: 1.2, gain: gain * .6, r: .04, p }); E.noise(t, .03, { f0, type: 'lowpass', gain, r: .08, p }); };
  E.wind(0, story.duration, { gain: .035 });
  E.strings(0, AT.bread, ['G3', 'D4', 'B4'], { gain: .024 });
  E.strings(AT.bread, AT.throw - AT.bread, ['C3', 'G3', 'E4'], { gain: .024 });
  E.strings(AT.throw, AT.fear - AT.throw, ['D3', 'A3', 'F#4'], { gain: .026 });
  E.strings(AT.fear, AT.pray - AT.fear, ['A2', 'E3', 'C4'], { gain: .024, trem: .12 });
  E.strings(AT.pray, AT.end - AT.pray, ['G2', 'D3', 'B3', 'G4'], { gain: .03 });
  // I: three waves
  for (const [m, n, p] of [[m1.ilsa, 3, -.2], [m1.tam, 2, .3], [m1.bram, 3, 0]]) for (let i = 0; i < n; i++) cloth(m.up + (i + .5) * (m.down - m.up) / n, .04, { p, pitch: .9 + i * .05 });
  E.grunt(m1.bram.up + .15, { gain: .05, pitch: .95, vowel: 'e', len: .3 });   // (a call from far)
  // II, III: the arm out, the second thrust; the near point; the hand to the brow
  cloth(m2.bram.out, .08, { pitch: 1 }); cloth(m2.bram.out + .62, .07, { pitch: 1.1 }); cloth(m2.ilsa.out, .06, { p: .2 }); cloth(m2.tam.up, .05, { p: -.2 });
  // IV: the bread picked up, changing hands, set down
  cloth(m4.pick.on, .05); tap(m4.pick.grab, .05, 700); tap(m4.give.taken, .06, 600); cloth(m4.put.down - .2, .04, { p: .2 }); tap(m4.put.down, .1, 380, .2);
  // V: the cup off the table, a swallow, the wipe, the cup set down
  tap(m5.grab, .07, 900, -.2); cloth(m5.lifted, .04); for (const k of [.25, .6]) tap(m5.tipped + k, .035, 260, -.1); cloth(m5.wipe.on + .1, .06, { len: .2, pitch: .7 }); tap(m5.down, .13, 520, -.2);
  // VI: the toss, the apple into two hands
  cloth(m6.release, .08, { p: -.3 }); tap(m6.caught, .14, 300, .4);
  // VII: two throws, snow on the board
  for (const m of [m7, m7b]) { E.swish(m.release - .08, { gain: .16, len: .14, pitch: 1.2, p: -.2 }); E.noise(m.hit, .09, { f0: 2400, type: 'bandpass', q: .7, gain: .16, r: .12, p: .5 }); tap(m.hit, .2, 240, .5); }
  // VIII: the jab and the cross on the bale
  E.swish(m8.jab - .08, { gain: .1, len: .09, pitch: 1.3 }); E.bodyHit(m8.jab, { gain: .14, p: .1 });
  E.swish(m8.hit - .1, { gain: .16, len: .12, pitch: 1.0 }); E.bodyHit(m8.hit, { gain: .3, p: .1 }); E.grunt(m8.hit - .02, { gain: .07, pitch: .85, vowel: 'o', len: .16 });
  // IX: the thunder (the crack, then the roll), a gasp
  E.noise(E9, .08, { f0: 3200, type: 'bandpass', q: .5, gain: .5, r: .2 }); E.explosionBass(E9 + .02, { gain: .5, len: .7 });
  E.noise(E9 + .05, 2.6, { f0: 140, f1: 60, type: 'lowpass', gain: .34, a: .05, r: 1.6, pink: true }); E.noise(E9 + .7, 1.6, { f0: 90, type: 'lowpass', gain: .2, a: .3, r: 1.0, pink: true, p: -.4 });
  E.grunt(m9.start + .08, { gain: .09, pitch: 1.35, vowel: 'a', len: .16, p: .2 }); cloth(m9.start + .1, .07); cloth(m9.down, .04);
  // X: the hand on the shoulder, two pats
  tap(m10.on, .06, 320, .2); tap(m10.pat1, .08, 340, .2); tap(m10.pat2, .08, 330, .2); cloth(m10.off + .2, .04);
  // XI: hands together, three times; a held chord under the prayer
  for (const [m, p] of [[m11.ilsa, 0], [m11.tam, -.4], [m11.bram, .4]]) tap(m.met, .05, 800, p);
  E.choir(m11.ilsa.bowed, m11.ilsa.up - m11.ilsa.bowed, ['G3', 'D4'], { vowel: 'u', gain: .022 });
  // XII: three fists, three voices
  for (const [m, pitch, p] of [[m12.bram, .85, .4], [m12.ilsa, 1.25, 0], [m12.tam, 1.1, -.4]]) { E.swish(m.up - .1, { gain: .1, len: .12, pitch: 1.1, p }); E.grunt(m.up, { gain: .11, pitch, vowel: 'a', len: .42, p }); }
  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

// Theater Mode: every figure is drawn in a few calls (cineCompact.js). ?compact=0 draws the figures' own pieces.
const compacted = compactCast(cast, { rig });
await D.mount({ shots, directors, reset, light: () => {}, grade: () => 'none', soundtrack, wavBase64, watch: [] });

// ------------------------------------------------------------------ for the checks and the critic
window.pilot.cast = cast;
window.pilot.crowd = () => []; window.pilot.THREE = T; window.pilot.debug = { stage, cast, rig, moves: M }; window.pilot.compact = Object.assign(compactPilot(), { cast: compacted });
window.pilot.lookProbe = createLookProbe({ stage, rig, cast, render: t => window.pilot.renderFrame(t) });
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration }));
window.pilot.times = M.times;
const shownIn = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
/**
 * The arms of the film as it plays, every frame (the same things study-arms.mjs looks for on box figures): an arm
 * inside its own or another's trunk or head (cineGesture.js armThrough), an arm whose root is off the trunk
 * (shoulderGap), a contact the hand does not reach, a hand that moves more than `jump` m in a frame inside a shot.
 * -> [{ what, from, to, most }]
 */
window.pilot.checkArms = async ({ from = 0, to = story.duration, jump = .6 } = {}) => {
  const found = [], prev = new Map(), P = new T.Vector3();
  const note = (what, t, most) => { const f = found.findLast(o => o.what === what); if (f && t - f.to < .11) { f.to = t; f.most = Math.max(f.most, most); } else found.push({ what, from: t, to: t, most }); };
  const n0 = Math.round(from * 30), n1 = Math.round(to * 30);
  for (let n = n0; n < n1; n++) {
    const t = n * F, cut = M.cuts.some(c => Math.abs(c - t) < F * .6 || (c > t - F && c <= t)); window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    const shown = cast.filter(shownIn);
    for (const a of shown) {
      for (const h of G.armThrough(a, { others: shown.filter(o => o !== a), slack: .03 })) note(`${a.name}'s ${h.side} arm is inside ${h.of === a.name ? 'its own' : h.of + "'s"} ${h.part}`, t, h.depth);
      const gap = G.shoulderGap(a);
      for (const side of ['L', 'R']) {
        if (gap[side] > .01) note(`${a.name}'s ${side} arm is off its shoulder`, t, gap[side]);
        const last = M.perf[a.name].last?.[side]; if (last?.short > .015) note(`${a.name}'s ${side} hand is short of what it holds`, t, last.short);
        const p = a['hand' + side].getWorldPosition(P).clone(), key = a.name + side, q = prev.get(key); prev.set(key, p);
        if (q && !cut && p.distanceTo(q) > jump) note(`${a.name}'s ${side} hand jumps in a frame`, t, p.distanceTo(q));
      }
    }
    for (const a of cast) if (!shown.includes(a)) { prev.delete(a.name + 'L'); prev.delete(a.name + 'R'); }
    if (n % 30 === 0) await new Promise(r => setTimeout(r, 0));
  }
  return found.map(o => ({ ...o, from: +o.from.toFixed(2), to: +o.to.toFixed(2), most: +o.most.toFixed(3) }));
};

// ------------------------------------------------------------------ nothing through anything solid (check-film-solids.mjs)
const PASS = new Set([0, B.POPPY, B.DANDELION, B.SHORT_GRASS, B.TALL_GRASS].filter(x => x !== undefined));
const solidAt = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return !!id && !PASS.has(id); };
/** Every 1/12 s (or at `times`): each shown figure's hips, chest, head, hands and feet, and the lens, against the world's blocks. */
window.pilot.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 12, times } = {}) => {
  const found = [], P = new T.Vector3();
  const note = (what, through, t) => { const f = found.findLast(o => o.what === what && o.through === through); if (f && t - f.to < .3) f.to = t; else found.push({ what, through, from: t, to: t }); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (const t of ts) {
    window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    if (solidAt(stage.camera.position.x, stage.camera.position.y, stage.camera.position.z)) note('the camera', 'a block', t);
    for (const a of cast) {
      if (!shownIn(a)) continue;
      const pts = [['hips', a.hips.getWorldPosition(P.clone())], ['chest', a.chest.getWorldPosition(P.clone())], ['head', a.head.getWorldPosition(P.clone())], ['left hand', a.handL.getWorldPosition(P.clone())], ['right hand', a.handR.getWorldPosition(P.clone())]];
      for (const [name, p] of pts) if (solidAt(p.x, p.y, p.z)) note(`${a.name}'s ${name}`, `a block at ${[p.x, p.y, p.z].map(Math.floor)}`, t);
    }
    await new Promise(r => setTimeout(r, 0));
  }
  return found;
};
