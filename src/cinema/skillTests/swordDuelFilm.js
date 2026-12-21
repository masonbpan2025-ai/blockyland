// The sword-duel skill test (film/guides/tests/SWORD_FIGHT/duel/PLAN.md): one duel between two heroes at the pace of
// two reference fights (REFERENCE_STUDY.md beside the plan). The user, 2026-12-19, on the sword-fight test's own bundle:
// "not intense enough": study the references "and see how fast and intense the sword fight is, how swift the body
// movement is, how it used different ways of camera shots and how it used slow motion camera shot at critical scenes".
//
// Everything a body does comes from src/cinema/cineSwordFight.js on cineActing.js, strung together at the references'
// pace by swordDuelMoves.js (which film/guides/tests/SWORD_FIGHT/duel/study.mjs also plays, on box figures, without a
// browser); the clock (60 frames a second, four slow-motion stretches on cineShots.timeRamp) is swordDuelStory.js.
// The foundations are used as they stand: the look is `natural` (cineLook.js: the scene's own evening light), figures
// painted and plated by cineFigureSurface.js, acting faces of cineFaceAct.js written as one faceScript, the lens's
// answers to a blow from cineCamera.js with a fight's own tiers (no frozen frame on steel).
// This file is the set, the cast's dress, the light, the effects and the sound.
//   The Maiden of Yue (越女): slight, jade and white, a red sash, her hair in a tail; a teal blade, right-handed.
//   Tao, sword-champion of Wu: broad, crimson and black under bronze, a top-knot and a short beard; a golden blade,
//   left-handed, so both blades are on the same side of the pair.
// Both are heroes of the story (userData.hero): the one blade that reaches a body wounds, and he stands again.
// Made here and nowhere in the kits (the film's own, small): the sparks. They are drawn on the SCENE clock, so in slow
// motion they hang with the blades (cineBake's debris runs on the film's clock and would fly at full speed through it).
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { SWORD_DUEL_STORY as story, FR, FPS, KF, SLOW, warp, filmOf } from './swordDuelStory.js';
import { createMoves } from './swordDuelMoves.js';
import { groundFallen } from './groundFallen.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from '../claudeStage.js';
import { createDirector } from '../claudeDirector.js';
import * as IF from '../ironFigure.js';
import { CAST_KIT, FACE_STYLE } from '../brokenCastGemini4.js';
import { createMinecraftSword } from '../minecraftWeapons.js';
import { watchLayers } from '../../outfitLayers.js';
import { createLookRig, createLookProbe } from '../cineLook.js';
import { compactCast, compactPilot } from '../cineCompact.js';
import { replacePaintedFace, faceScript } from '../cineFaceAct.js';
import * as SF from '../cineFigureSurface.js';
import { createBake } from '../cineBake.js';
import { createEpicSound } from '../epicSound.js';
import { wavBase64 } from '../claudeSound.js';
import { auditCamera } from '../cineCamera.js';
import * as A from '../cineActing.js';
import * as S from '../cineSwordFight.js';

const { part, paintedFace } = IF, { person } = CAST_KIT;
const F = 1 / KF, v = (x, y, z) => new T.Vector3(x, y, z);

// ------------------------------------------------------------------ set: the paved yard before the gate of Wu, at evening
const GY = 3;
const stage = await createStage({ seed: 7319, chunks: 3, cine: true });
const { scene, put, fill } = stage;
const groundAt = () => GY;
const yard = (x, z) => Math.abs(x) <= 21 && Math.abs(z) <= 17;
for (let x = -48; x <= 47; x++) for (let z = -48; z <= 47; z++) {
  put(x, 0, z, B.DIRT); put(x, 1, z, B.DIRT);
  // the yard: worn paving, a darker band round its middle ring and moss toward its edges; grass beyond
  const r = Math.hypot(x, z), k = rand(x, z, 2);
  put(x, 2, z, !yard(x, z) ? B.GRASS : Math.abs(r - 9.5) < .6 ? B.COBBLESTONE : k < .1 + Math.max(0, r - 12) * .03 ? B.MOSSY_COBBLESTONE : k < .32 ? B.COBBLESTONE : k < .4 ? B.STONE : B.STONE_BRICKS);
  fill(x, 3, z, x, 18, z, B.AIR);
}
const wallBlock = (x, y, z) => (rand(x * 3 + y, z, 9) < .22 ? B.COBBLESTONE : rand(x, z * 5 + y, 4) < .08 ? B.MOSSY_COBBLESTONE : B.STONE_BRICKS);
// the gate of Wu behind him (x 20-22): a wall five high with merlons, its gate shut (dark planks), a tower either side, red banners
for (let z = -17; z <= 17; z++) for (let x = 20; x <= 22; x++) {
  const gate = Math.abs(z) <= 2, tower = Math.abs(Math.abs(z) - 5) <= 1, h = tower ? 9 : 6;
  for (let y = GY; y < GY + h; y++) put(x, y, z, gate && y < GY + 4 ? (x === 20 ? B.AIR : B.DARK_OAK_PLANKS) : wallBlock(x, y, z));
  if (!tower && x !== 21 && z % 2 === 0) put(x, GY + h, z, wallBlock(x, GY + h, z));
  if (tower && (x !== 21 || Math.abs(z) % 5 !== 0) && (x + z) % 2 === 0) put(x, GY + h, z, wallBlock(x, GY + h, z));
}
for (const z of [-5, 5]) for (let y = GY + 4; y < GY + 8; y++) put(19, y, z, y === GY + 7 ? B.DARK_OAK_LOG : B.RED_WOOL);
// the yard's own walls: low and broken toward the evening sun (which is over the corner at -x, +z), higher on the far side
for (let x = -21; x <= 19; x++) {
  const far = 3 + (rand(x, 3, 8) < .45 ? 1 : 0) + (x % 7 === 0 ? 1 : 0); if (x % 11 !== 5) for (let y = GY; y < GY + far; y++) put(x, y, -17, wallBlock(x, y, -17));
  const near = rand(x, 5, 3) < .55 ? 1 : rand(x, 7, 3) < .5 ? 2 : 0; if (Math.abs(x + 4) > 3) for (let y = GY; y < GY + near; y++) put(x, y, 17, wallBlock(x, y, 17));
}
for (let z = -17; z <= 17; z++) { const h = Math.abs(z) <= 2 ? 0 : 1 + (rand(z, 11, 6) < .5 ? 1 : 0) + (z % 6 === 0 ? 1 : 0); for (let y = GY; y < GY + h; y++) put(-21, y, z, wallBlock(-21, y, z)); }
// four broken pillars at the ring's corners, well outside the fight (it stays within 8 m of the middle) and the lens (within 13)
for (const [x, z, h] of [[-14, -13, 4], [13, -14, 5], [-15, 13, 2], [14, 13, 3]]) for (let y = GY; y < GY + h; y++) for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (y < GY + h - 1 || rand(x + dx, z + dz, y) < .6) put(x + dx, y, z + dz, wallBlock(x + dx, y, z + dz));
function tree(x, z, h = 5) {
  for (let y = GY; y < GY + h; y++) put(x, y, z, B.OAK_LOG);
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = h - 2; dy <= h + 1; dy++) {
    if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy - h) * 2 > 3) continue;
    if (dx || dz || dy >= h) put(x + dx, GY + dy, z + dz, B.OAK_LEAVES);
  }
}
for (const [x, z, h] of [[-30, -24, 6], [-18, -27, 5], [-4, -25, 6], [10, -26, 5], [-36, -6, 6], [-33, 12, 5], [-28, 27, 6], [-10, 28, 5], [8, 26, 6], [30, 27, 5], [36, -26, 6], [40, 8, 5], [-42, -30, 6], [-44, 22, 5], [24, -32, 6]]) tree(x, z, h);
for (let x = -47; x <= 46; x++) for (let z = -47; z <= 46; z++) if (!yard(x, z) && Math.abs(x) < 46 && rand(x, z, 5) < .03 && stage.world.getVoxel(x, GY, z) === 0) put(x, GY, z, rand(x, z, 6) < .5 ? B.POPPY : B.DANDELION);
meshWorld(stage, { surfaces: { pbr: true } });
Object.assign(stage, addSkyAndHorizon(stage, [
  [0, -175, 0, 1, 16, 0x6f6a8a, 2], [175, 0, 1, 0, 14, 0x7a6f8e, 4], [-175, 0, 1, 0, 14, 0x74688a, 6], [0, 175, 0, -1, 16, 0x6a6486, 8],
]), { groundAt });
// (the sword-fight test's own evening: a low warm sun over a cool sky)
const BASE = { sun: [-.5, .42, .6], sunColor: 0xffd9a8, sunI: 3.0, hemiSky: 0x9cb4ef, hemiGround: 0x6a6a66, hemiI: 1.2, top: 0x4a6ab8, horizon: 0xf0c8a8, glow: 0xc8a680, fog: 0xe0c8c0, exposure: 1.0, hills: 0x6f6a8a, focus: [7, 3, 0] };
applyLook(stage, BASE);
const rig = createLookRig(stage, { default: 'natural' }); // (the default look is natural: nothing in this story sets up a named one)

// ------------------------------------------------------------------ cast: two heroes, on the foundations
const LOOKS = {
  yue: { skin: '#d8a680', iris: '#1f5a3c', hair: ['#17110f', 1], fringe: [6, 2, 1, 1, 1, 1, 2, 6], lashes: true, browThick: .3 },
  tao: { skin: '#b0764e', iris: '#5a2a12', hair: ['#1c1512', 0], beard: '#1c1512', browThick: .5 },
};
const M = (c, cols, rows, kind, seed, over) => SF.mosaic(c, cols, rows, { kind, seed, over });
function withFace(name, o) {
  const look = LOOKS[name]; FACE_STYLE.human = true;
  const fig = person({ name, nose: false, skin: look.skin, face: { iris: look.iris, hair: [look.hair[0], look.hair[1] * 2], beard: look.beard, lashes: look.lashes, split: true }, ...o });
  replacePaintedFace(fig, look, paintedFace); fig.userData.skin = look.skin;
  return fig;
}
const JADE = '#2c8a6a', CREAM = '#e6dfcc', SASH = '#b02a2a', CRIMSON = '#8a1c1c', BLACK = '#201c22', BRONZE = { base: '#6a4826', mid: '#8e6434', plateC: '#b8884a' };
const yue = withFace('yue', {
  robe: JADE, skirt: false, tall: .98, wide: .46, boot: '#2a2a30', hand: LOOKS.yue.skin,
  legs: M(CREAM, 4, 12, 'cloth', 61), sleeve: M(CREAM, 4, 12, 'cloth', 62),
  // a wrapped collar in cream over the jade, the throat's skin at its top
  front: M(JADE, 8, 12, 'cloth', 63, g => { g.r(.375, 0, .25, 1 / 12, LOOKS.yue.skin); g.r(.25, 1 / 12, .125, .25, SF.tone(CREAM, 1, 'cloth')); g.r(.625, 1 / 12, .125, .25, SF.tone(CREAM, 1, 'cloth')); g.r(.375, 4 / 12, .25, 1 / 12, SF.tone(CREAM, 1, 'cloth')); }),
  side: M(JADE, 5, 12, 'cloth', 64), back: M(JADE, 8, 12, 'cloth', 65),
  extras: f => {
    SF.hairShell(f, LOOKS.yue.hair[0], { crown: .08, len: .46, seed: 7 }); // (to the cheekbone: from the side her jaw and cheek are skin, so a profile reads as a head)
    // her tail: tied in red at the crown, down the back of the head and out a little at its end; it ends at the head's own foot, above the shoulders (a head that turns takes it round clear of them)
    const [, hh, hd] = f.spec.head.size;
    part(f.head, [.15, .5, .1], [0, hh * .5 - .03, hd / 2 + .1], LOOKS.yue.hair[0], null, [-.22, 0, 0]);
    part(f.head, [.19, .07, .13], [0, hh - .1, hd / 2 + .07], SASH);
    SF.belt(f, { colour: SASH, buckle: '#e8d8a0' }); SF.cuffs(f, { kind: 'leather', colour: '#3a2a20', band: SASH });
  },
});
const tao = withFace('tao', {
  robe: CRIMSON, skirt: false, tall: 1.10, wide: .58, boot: '#1a1614', hand: '#2a2018',
  legs: M(BLACK, 4, 12, 'cloth', 71), sleeve: M(CRIMSON, 4, 12, 'cloth', 72),
  front: M(CRIMSON, 8, 12, 'cloth', 73, g => g.r(.375, 0, .25, 1 / 12, LOOKS.tao.skin)), side: M(BLACK, 5, 12, 'leather', 74), back: M(CRIMSON, 8, 12, 'cloth', 75),
  extras: f => {
    SF.hairShell(f, LOOKS.tao.hair[0], { crown: .08, len: .3, seed: 9 });
    const [, hh] = f.spec.head.size; // a top-knot and its bronze pin
    part(f.head, [.17, .13, .17], [0, hh + .085, .03], LOOKS.tao.hair[0]); part(f.head, [.34, .035, .035], [0, hh + .1, .03], '#c8a248');
    SF.pauldrons(f, { ...BRONZE, glow: '#d8b04c' }); SF.breastplate(f, { ...BRONZE, glow: '#d8b04c' });
    SF.cuffs(f, { colour: BRONZE.base, band: BRONZE.mid, glow: null }); SF.belt(f, { colour: '#1a1614', buckle: '#c8a248' });
  },
});
SF.surfaceFigure(yue, { skin: LOOKS.yue.skin }); SF.surfaceFigure(tao, { skin: LOOKS.tao.skin });
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
const STEEL = { metalness: .26, roughness: .62 }; // (the sword-fight test's duller steel: the default mirrored a low sun as a white bar)
async function arm(f, hand, item, length) {
  f.props.weapon = await createMinecraftSword(f['hand' + hand], item, { length, depth: .06, ...STEEL });
  f.props.tip = tipOf(f.props.weapon, length);
  A.gripAtGuard?.(f.props.weapon); IF.wristFists?.(f);
  return f;
}
await Promise.all([arm(yue, 'R', 'diamond_sword', 1.12), arm(tao, 'L', 'golden_sword', 1.05)]);
const cast = [yue, tao];
for (const a of cast) { a.userData.hero = true; scene.add(a); }
const dust = A.createDust(scene, { color: 0x8a8078, size: 1.1 }); // the paving's own grey-brown

const D = await createDirector({ story, stage, cast, audioDir: null });
const MV = createMoves({ yue, tao }, { GY, pose: (fig, w, t, q) => { D.act(fig, w, t, q); groundFallen(fig, { ground: GY }); } });
const TM = MV.times, blowN = n => MV.blows.find(b => b.n === n), at = f => filmOf(f);

// ------------------------------------------------------------------ faces, written from the fight (film time)
const B_ = (f, who, emotion, o = {}) => ({ t: at(f), who, emotion, blink: false, ...o });
const script = faceScript({
  cast: { yue, tao }, lines: [], duration: story.duration, opening: { yue: 'resolve', tao: 'contempt' }, cuts: MV.cuts,
  beats: [
    { t: 0, who: 'tao', emotion: 'contempt', look: 'yue', snap: true }, { t: 0, who: 'yue', emotion: 'resolve', look: 'tao', snap: true },
    B_(FR.wide + 10, 'tao', 'fury'), B_(FR.raise, 'yue', 'fury'), B_(FR.go, 'yue', 'shout'),
    // I
    B_(FR.lunge - 3, 'tao', 'alarm'), B_(FR.r1[0] - 3, 'tao', 'shout'), B_(FR.r1[1] - 2, 'yue', 'shout'), B_(FR.r1[2] - 2, 'tao', 'fury'), B_(FR.r1[3] - 3, 'yue', 'shout'), B_(FR.r1[3] + 1, 'tao', 'pain'), B_(FR.r1[3] + 4, 'tao', 'fury'),
    B_(FR.off1, 'tao', 'shout'), B_(FR.off1 + 2, 'yue', 'surprise'), B_(FR.hop - 5, 'tao', 'fury'), B_(FR.hop - 3, 'yue', 'alarm'), B_(FR.hop + 8, 'yue', 'resolve'), B_(FR.hop + 8, 'tao', 'contempt'),
    // II
    B_(FR.dash2 - 8, 'tao', 'shout'), B_(FR.dash2 - 3, 'yue', 'alarm'), B_(FR.r2[0] - 2, 'yue', 'shout'), B_(FR.r2[1] - 2, 'tao', 'shout'), B_(FR.r2[1], 'yue', 'pain'), B_(FR.r2[2] - 2, 'yue', 'fury'),
    B_(FR.r2[3] - 2, 'tao', 'shout'), B_(FR.r2[3], 'yue', 'alarm'), B_(FR.r2[5] - 3, 'yue', 'fear'), B_(FR.r2b[0] - 3, 'yue', 'shout'), B_(FR.r2b[0], 'tao', 'alarm'), B_(FR.r2b[1], 'tao', 'fury'), B_(FR.r2b[3] - 3, 'tao', 'alarm'),
    // III
    B_(FR.leap - 13, 'tao', 'shout'), B_(FR.leap - 10, 'yue', 'fear'), B_(FR.leap - 2, 'yue', 'shout'), B_(FR.leap + 1, 'yue', 'pain'), B_(FR.leap + 1, 'tao', 'fury'),
    B_(FR.shove - 1, 'tao', 'shout'), B_(FR.shove + 1, 'yue', 'pain', { look: null }), B_(FR.shove + 12, 'yue', 'fury', { look: 'tao' }), B_(FR.whirl, 'tao', 'contempt'), B_(FR.dash3 - 12, 'yue', 'fury'), B_(FR.dash3 - 7, 'yue', 'shout'),
    // IV
    B_(FR.dash3 - 2, 'tao', 'alarm'), B_(FR.r3[0], 'tao', 'fury'), B_(FR.r3[1] - 3, 'tao', 'shout'), B_(FR.r3[1] - 2, 'yue', 'resolve'), B_(FR.r3[2] - 3, 'yue', 'shout'), B_(FR.r3[2], 'tao', 'alarm'),
    B_(FR.r3[3] - 2, 'yue', 'shout'), B_(FR.r3[3], 'tao', 'pain'), B_(FR.r3[4] - 2, 'tao', 'shout'), B_(FR.r3[4] + 2, 'yue', 'fury'), B_(FR.kick - 2, 'yue', 'shout'), B_(FR.kick, 'tao', 'pain', { look: null }),
    B_(FR.kick + 16, 'tao', 'fury', { look: 'yue' }), B_(FR.kick + 12, 'yue', 'resolve'),
    // V
    B_(FR.r4[0] - 4, 'yue', 'shout'), B_(FR.r4[1] - 2, 'tao', 'shout'), B_(FR.r4[2] - 3, 'yue', 'fury'), B_(FR.r4[2] - 2, 'tao', 'alarm'), B_(FR.r4[3] - 3, 'tao', 'shout'), B_(FR.r4[3], 'yue', 'pain'),
    B_(FR.r4[4] - 1, 'yue', 'alarm'), B_(FR.r4[5] - 2, 'yue', 'shout'), B_(FR.r4[6] - 2, 'yue', 'fury'), B_(FR.r4[6] + 1, 'tao', 'fury'), B_(FR.off4, 'tao', 'shout'), B_(FR.off4 + 2, 'yue', 'surprise'),
    // VI: her level cut at his body; he goes over it and over her, flat in the air, his own blade over her as she ducks into the follow-through; he lands and skids
    B_(FR.barrel - 5, 'yue', 'shout'), B_(FR.barrel - 3, 'tao', 'alarm'), B_(FR.barrel + 3, 'tao', 'shout'), B_(FR.barrel + 4, 'yue', 'fear'), B_(FR.barrel + 15, 'tao', 'fury'), B_(FR.barrel + 20, 'yue', 'fury'),
    // VII: he whirls, and his blade comes round low at her; she dives away from it, over a shoulder, and is up on a hand and a knee
    B_(FR.roll - 7, 'tao', 'shout'), B_(FR.roll - 4, 'yue', 'alarm'), B_(FR.roll + 6, 'tao', 'fury'), B_(FR.roll + 13, 'yue', 'resolve'),
    // VIII: his level cut at her as she kneels; she springs over it and over his head, and lands behind him
    B_(FR.vault - 7, 'tao', 'shout'), B_(FR.vault - 4, 'yue', 'alarm'), B_(FR.vault + 4, 'yue', 'resolve'), B_(FR.vault + 9, 'tao', 'surprise'), B_(FR.vault + 22, 'tao', 'fury'),
    // IX: his overhead, her dive and roll; she spins away; they stand apart
    B_(FR.chop - 9, 'tao', 'shout'), B_(FR.chop - 5, 'yue', 'alarm'), B_(FR.chop + 3, 'tao', 'fury'), B_(FR.chop + 11, 'yue', 'fury'),
    B_(FR.spin2 - 3, 'tao', 'shout'), B_(FR.spin2 - 3, 'yue', 'alarm'), B_(FR.spin2 + 8, 'yue', 'resolve'), B_(FR.spin2 + 9, 'tao', 'fury'),
    B_(FR.stare + 14, 'tao', 'contempt', { blink: true }), B_(FR.stare + 24, 'tao', 'fury'), B_(FR.stare + 22, 'yue', 'resolve'), B_(FR.stare + 39, 'yue', 'resolve', { blink: true }),
    // X: his charge, her duck, the cut across his breastplate: he is thrown back, lands crouched, skids, is hurt, and stands again
    B_(FR.charge - 11, 'tao', 'shout'), B_(FR.charge - 3, 'yue', 'resolve'), B_(FR.cut - 2.3, 'yue', 'shout'), B_(FR.cut, 'tao', 'surprise', { look: null }), B_(FR.cut + 3, 'tao', 'pain', { look: null }),
    B_(FR.cut + 14, 'yue', 'resolve'), B_(FR.cut + 24, 'tao', 'pain', { look: 'yue' }), B_(FR.stands - 4, 'tao', 'resolve', { look: 'yue', blink: true }), B_(FR.lowers + 4, 'tao', 'calm', { blink: true }), B_(FR.lowers + 16, 'yue', 'calm', { blink: true }),
    B_(FR.bow - 6, 'tao', 'calm', { look: null, blink: true }), B_(FR.bow + 8, 'yue', 'calm', { look: null }), B_(FR.bow + 24, 'yue', 'calm', { look: 'tao' }),
  ].sort((a, b) => a.t - b.t),
});
function faces(t) { for (const a of cast) if (a.visible) a.updateMatrixWorld(true); script.apply(t, undefined, { headShare: .5 }); }

// ------------------------------------------------------------------ effects: the blades' own smears, sparks, dust, the ring of the kick
for (const e of MV.events) if (e.kind === 'land' || e.kind === 'skid') dust.burst(e, e.n);
const sweeps = { yue: S.createSweep(scene, { color: 0xc8fff0 }), tao: S.createSweep(scene, { color: 0xffe0a8 }) };
const ring = S.createRing(scene, { color: 0xfff0d0 });
const edgeOf = fig => { const w = fig.props.weapon, len = fig.props.tip.position.y; return [w.localToWorld(v(0, len * .22, 0)), w.localToWorld(v(0, len, 0))]; };
/** The blades' smears, on the SCENE clock: the surface the edge swept in the last two frames of the fight, so the fan keeps its width when the film slows (the references draw a swing so, at any speed). */
function smears(s) {
  const live = MV.blows.filter(b => b.kind === 'cut' && s > b.at - 3.5 * F && s < b.at + (b.smear ?? (b.on === 'blade' ? 1.5 : 4.5)) * F); // (a blow's own `smear`: frames its fan lasts past the blow)
  for (const k of ['yue', 'tao']) {
    const b = live.find(b => b.by.name === k); if (!b) { sweeps[k].hide(); continue; }
    const from = b.at - (b.smearFrom ?? 99) * F; // (a blow's own `smearFrom`: frames before the contact from which its fan is drawn. The cut that decides gives 1.4, the start of its close shot: held through the slow motion, the fan of its first frames was a pale wedge behind her for a fifth of a second)
    if (s <= from) { sweeps[k].pending = []; continue; }
    const samples = []; for (let i = 8; i >= 1; i--) { MV.scene(Math.max(from, s - i * F / 4)); b.by.updateMatrixWorld(true); samples.push(edgeOf(b.by)); }
    sweeps[k].pending = samples;
  }
  return live;
}
/**
 * Sparks where steel meets steel (and embers off the bronze when the last cut crosses it), on the SCENE clock: each a
 * streak along its own way, thrown from the point of contact, falling, gone in a quarter of a second of the fight; and a
 * star on the contact for three frames (the references: a white cross, 2-3 frames, where the blades meet).
 */
function createSparks() {
  const MAX = 280, mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .95, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }), MAX);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); mesh.frustumCulled = false; mesh.count = 0; mesh.name = 'sparks'; mesh.renderOrder = 7; scene.add(mesh);
  const star = new T.Group(); star.name = 'spark star'; star.visible = false; star.renderOrder = 8; scene.add(star);
  const sm = new T.MeshBasicMaterial({ color: new T.Color(0xfff6d8).multiplyScalar(1.8), transparent: true, opacity: 1, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, side: T.DoubleSide });
  for (const a of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]) { const m = new T.Mesh(new T.PlaneGeometry(1, .07), sm); m.rotation.z = a; if (Math.abs(a) === Math.PI / 4) m.scale.set(.55, .7, 1); star.add(m); }
  const rnd = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
  const bursts = MV.blows.filter(b => b.kind === 'cut' && b.on !== 'air').map((b, i) => {
    const steel = b.on === 'blade', n = steel ? (b.weight >= 3 ? 34 : 18) : 26, P = [];
    for (let j = 0; j < n; j++) { // thrown mostly across the blow's own line and up
      const a = rnd(i + 1, j) * 6.283, e = (rnd(i + 1, 50 + j) - .25) * 1.3, sp = (steel ? 2.4 : 1.6) + rnd(i + 1, 100 + j) * (b.weight >= 3 ? 6 : 4);
      P.push({ v: v(Math.cos(a) * Math.cos(e) + b.dir[0] * .5, Math.sin(e) + .35, Math.sin(a) * Math.cos(e) + b.dir[2] * .5).normalize().multiplyScalar(sp), life: .12 + rnd(i + 1, 150 + j) * .2, w: .012 + rnd(i + 1, 200 + j) * .014 });
    }
    return { at: b.at, film: warp.film(b.at), long: !steel, point: v(...b.point), P, col: new T.Color(steel ? 0xffd890 : 0xffb060), hot: new T.Color(0xfff8e0), size: b.weight >= 3 ? 1.5 : 1 };
  });
  // the cut that reaches him drags its sparks across the breastplate: three more showers along the way the blade goes (HS 1:09.40-9.98)
  for (const b of MV.blows.filter(b => b.kind === 'cut' && b.on === 'body')) {
    const mid = s => { MV.scene(s); b.by.updateMatrixWorld(true); const [g, tip] = edgeOf(b.by); return g.add(tip).multiplyScalar(.5); };
    const way = mid(b.at + 1.5 * F).sub(mid(b.at - .5 * F)); way.y = 0; if (way.length() < 1e-3) continue; way.normalize();
    const first = bursts.find(o => o.at === b.at);
    for (let k = 1; k <= 3; k++) bursts.push({ ...first, at: b.at + k * .45 * F, film: warp.film(b.at + k * .45 * F), point: first.point.clone().addScaledVector(way, .13 * k), P: first.P.map((p, j) => ({ ...p, v: p.v.clone().applyAxisAngle(v(0, 1, 0), k * 1.3 + j), life: p.life * (.7 + .1 * k) })).filter((_, j) => j % 2 === k % 2), size: .5 });
  }
  // and the blow that throws him: his breastplate goes on shedding sparks into the air he has crossed, a stream behind him as he flies (HS 1:10.00-1:10.62). No star of their own
  for (const b of MV.blows.filter(b => b.kind === 'cut' && b.on === 'body' && b.throws)) {
    const first = bursts.find(o => o.at === b.at), chest = s => { MV.scene(s); b.to.updateMatrixWorld(true); return b.to.chest.getWorldPosition(v(0, 0, 0)); };
    for (let k = 1; k <= 12; k++) {
      const at = b.at + k * .42 * F, P = [];
      for (let j = 0; j < 6; j++) { const a = rnd(90 + k, j) * 6.283, sp = .6 + rnd(90 + k, 20 + j) * 2.2; P.push({ v: v(Math.cos(a) * .6 - b.dir[0] * .8, .2 + rnd(90 + k, 40 + j) * .9, Math.sin(a) * .6 - b.dir[2] * .8).normalize().multiplyScalar(sp), life: .1 + rnd(90 + k, 60 + j) * .16, w: .01 + rnd(90 + k, 80 + j) * .01 }); }
      bursts.push({ ...first, at, film: warp.film(at), point: chest(at).addScaledVector(v(b.dir[0], 0, b.dir[2]), -.2), P, size: .4, noStar: true });
    }
  }
  const m4 = new T.Matrix4(), q = new T.Quaternion(), p3 = v(0, 0, 0), s3 = v(1, 1, 1), up = v(0, 1, 0), c = new T.Color(), G = 9.8;
  return {
    update(s, camera, t) {
      let used = 0, lit = null;
      for (const b of bursts) {
        const age = s - b.at; if (age < 0 || age > .34) continue;
        // the star: four frames of the film, however slow the scene is going (held through a slow stretch it was a second of white on a chest); the one cut that reaches him keeps it three times as long
        const lifeS = b.long ? .4 : .13, ageF = t - b.film; if (!b.noStar && ageF >= 0 && ageF < lifeS) lit = { b, k: 1 - ageF / lifeS };
        for (const p of b.P) {
          if (age > p.life || used >= MAX) continue;
          const u = age / p.life, vel = p.v.clone().multiplyScalar(Math.exp(-age * 3)); vel.y -= G * age;
          p3.copy(b.point).addScaledVector(p.v, (1 - Math.exp(-age * 3)) / 3); p3.y -= .5 * G * age * age;
          const len = Math.max(.03, vel.length() * F * .9); q.setFromUnitVectors(up, vel.normalize()); s3.set(p.w * (1 - .6 * u), len, p.w * (1 - .6 * u));
          m4.compose(p3, q, s3); mesh.setMatrixAt(used, m4); mesh.setColorAt(used, c.copy(b.hot).lerp(b.col, Math.min(1, u * 1.6)).multiplyScalar(1.7 * (1 - u * u))); used++;
        }
      }
      mesh.count = used; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      star.visible = !!lit; if (lit) { star.position.copy(lit.b.point); star.quaternion.copy(camera.quaternion); star.scale.setScalar((.4 + .6 * (1 - lit.k)) * lit.b.size); sm.opacity = lit.k ** .8; }
    },
  };
}
const sparks = createSparks();
function settle() { for (const a of cast) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a); } }
// chips of the paving where a body comes down hard (the film's clock: none of them falls inside a slow stretch)
const physics = createBake({ duration: story.duration });
const STONE = [0x8a8680, 0x6e6a66, 0xa09a92];
physics.debris({ ground: groundAt, events: MV.events.filter(e => e.kind === 'land' && e.strength >= .9).map((e, i) => ({ t: warp.film(e.t), at: () => v(e.at[0], GY + .05, e.at[2]), dir: [e.dir[0], .6, e.dir[1]], count: 10, speed: [1.2, 3.2], spread: 1.2, up: .6, size: [.03, .07], colors: STONE, life: 1.2, seed: 21 + i })) });
const KICK = MV.blows.find(b => b.kind === 'kick');
function reset(t) {
  const s = warp(t);
  dust.update(s);
  ring.at(s, { t0: KICK.at, point: KICK.point, H: 1.5, normal: [KICK.line[0], .15, KICK.line[1]] }); // (the references ring only a kick and a slam: the one ring of the film)
}

// ------------------------------------------------------------------ shots: the moves' cameras, lit by `natural`
const BY = { yue, tao };
const shots = rig.shots(MV.shots.map(({ look, subject, side, f0, ...s }) => ({ ...s, look: { name: 'natural', subject: subject.map(n => BY[n]), ...(side === 'face' ? { expose: true } : {}) } })));
const shotAt = t => shots[Math.max(0, shots.findLastIndex(s => t >= s.at))];
function light(scene_, t) { const shot = shotAt(t); if (shot?.look && rig.enabled && rig.keeps && !rig.keeps(shot, t)) return; rig.off?.(); applyLook(stage, BASE); }
const directors = {
  duel: t => {
    const s = warp(t), live = smears(s);
    MV.direct.duel(t); settle(); faces(t);
    for (const k of ['yue', 'tao']) { const b = live.find(b => b.by.name === k); if (!b) continue; const sw = sweeps[k], fig = b.by; fig.updateMatrixWorld(true); sw.show([...sw.pending, edgeOf(fig)], { strength: b.smearStrength ?? (b.weight >= 3 ? 1.3 : 1.05) }); }
    sparks.update(s, stage.camera, t);
  },
};

// ------------------------------------------------------------------ sound: steel, feet, bodies; the slow stretches under a held low note
async function soundtrack() {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * story.duration), SR);
  const E = createEpicSound(ctx, { seed: 53 }), film = s => warp.film(s);
  E.wind(0, story.duration, { gain: .04 });
  E.strings(0, at(FR.go), ['D3', 'A3', 'F4'], { gain: .03 });
  E.strings(at(FR.go), at(FR.r2b[3] + 4) - at(FR.go), ['Bb2', 'F3', 'D4'], { gain: .034, trem: .2 });
  E.strings(at(FR.r2b[3] + 4), at(FR.kick + 22) - at(FR.r2b[3] + 4), ['C3', 'G3', 'Eb4'], { gain: .036, trem: .2 });
  E.strings(at(FR.kick + 22), story.duration - at(FR.kick + 22), ['D3', 'A3', 'D4'], { gain: .036 });
  E.swish(at(FR.raise) - .05, { gain: .1, len: .14 }); E.warDrum(at(FR.go), { gain: .4, pitch: .9 });
  E.timpani(at(FR.stare), 'D2', { gain: .2 }); E.warDrum(at(FR.charge - 9), { gain: .45, pitch: .8 }); E.grunt(at(FR.charge - 8), { gain: .12, pitch: .8, vowel: 'a', len: .3 });
  for (const b of MV.blows) {
    const t = film(b.at), pan = b.by === yue ? -.2 : .2, heavy = b.weight >= 3;
    if (b.kind === 'kick') { E.bodyHit(t, { gain: .6 }); E.grunt(t + .04, { gain: .14, pitch: .78, vowel: 'o', len: .22 }); E.warDrum(t, { gain: .5, pitch: .7 }); continue; }
    if (b.kind === 'shove') { E.bodyHit(t, { gain: .45 }); E.swordClash(t, { gain: .2, heavy: .9 }); E.grunt(t + .03, { gain: .12, pitch: 1.15, vowel: 'a', len: .18 }); continue; }
    E.swish(t - .08, { gain: heavy ? .26 : .18, len: .14, pitch: heavy ? .8 : b.by === yue ? 1.3 : 1.05, p: pan });
    if (b.on === 'blade') { E.swordClash(t, { gain: heavy ? .5 : .34, heavy: heavy ? 1.4 : 1 }); if (heavy) E.warDrum(t, { gain: .35, pitch: .85 }); }
    else if (b.on === 'body') { E.swordClash(t, { gain: .4, heavy: 1.3 }); E.bodyHit(t, { gain: .45 }); E.grunt(t + .2, { gain: .14, pitch: .78, vowel: 'a', len: .3 }); E.timpani(t, 'A1', { gain: .32 }); if (b.throws) E.warDrum(t, { gain: .5, pitch: .65 }); } // (the one blade that throws a body: the drum of the kick, lower)
  }
  for (const s of SLOW) { E.timpani(s.t0, 'D2', { gain: .22 }); E.strings(s.t0, s.t1 - s.t0, ['D2', 'A2'], { gain: .05 }); E.swish(s.t1 - .04, { gain: .16, len: .12, pitch: .7 }); }
  E.swordClash(at(FR.off1 + 2), { gain: .2, heavy: .9 }); E.swordClash(at(FR.off4 + 2), { gain: .2, heavy: .9 });
  for (const e of MV.events) if (e.kind === 'land') E.bodyFall(film(e.t), { gain: .2 + .3 * Math.min(1, e.strength) });
  // the bodies that turn over (cineAcrobatics.js): the air they push from the take-off on, low; a skid is feet dragged over stone
  for (const list of Object.values(MV.parts.over)) for (const o of list) E.swish(film(o.from) + .02, { gain: .22, len: Math.min(.5, Math.max(.2, film(o.to) - film(o.from))), pitch: .55, p: o.k === 'Y' ? -.2 : .2 });
  for (const e of MV.events) if (e.kind === 'skid') E.steps(film(e.t), film(e.t) + .001, { rate: 1000, gain: .07 + .08 * Math.min(1, e.strength) });
  E.mail(at(FR.kick + 7), { gain: .16, len: .4 }); E.mail(at(FR.lowers + 10), { gain: .08, len: .2 });
  for (const list of Object.values(MV.parts.steps)) for (const s of list) if (s.dist > .12) E.steps(film(s.to), film(s.to) + .001, { rate: 1000, gain: .08 + .1 * Math.min(1, s.dist) });
  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

// Theater Mode: every figure is drawn in a few calls (cineCompact.js). Nothing of these two changes its visibility while the film plays.
const compacted = compactCast(cast, { rig });

await D.mount({ shots, directors, reset, light, grade: () => 'none', physics, soundtrack, wavBase64, watch: [] });

// ------------------------------------------------------------------ for the checks
window.pilot.cast = cast;
window.pilot.compact = Object.assign(compactPilot(), { cast: compacted });
window.pilot.crowd = () => []; window.pilot.THREE = T; window.pilot.debug = { stage, cast, rig, moves: MV };
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration }));
window.pilot.faceScript = script;
window.pilot.fps = FPS; window.pilot.times = TM;
window.pilot.lookProbe = createLookProbe({ stage, rig, cast, render: t => window.pilot.renderFrame(t) });
window.pilot.impacts = () => MV.impacts.map(i => ({ ...i }));
// the kick and the shove are body blows: her sole and his blade-arm are on the other, meant (the scout's INTO reads them so)
window.pilot.solidsAllow = MV.blows.filter(b => b.kind === 'kick' || b.kind === 'shove').map(b => ({ a: b.by.name, b: b.to.name, from: warp.film(b.at) - .1, to: warp.film(b.at) + .25, why: `${b.name}: a body blow` }));
window.pilot.combat = () => [{ name: 'the duel', from: at(FR.go), to: at(FR.cut + 24), holds: MV.shots.filter(s => /one take/.test(s.name)).map(s => s.name) }];
const plan = Object.fromEntries(MV.shots.map(s => [s.name, { kind: 'free', subject: BY[s.subject[0]], weapon: true }]));
window.pilot.checkCamera = (o = {}) => auditCamera({ render: t => window.pilot.renderFrame(t), camera: stage.camera, shots: window.pilot.shotList(), plan, cast, fps: FPS, ...o });
/** The sword-fight check (cineSwordFight.auditBlows) on the film's own figures, on the SCENE clock (the fight at full speed: the film's clock slows four stretches of it). */
const sceneFrame = s => window.pilot.renderFrame(warp.film(s));
window.pilot.checkBlows = (o = {}) => S.auditBlows({ render: sceneFrame, blows: MV.blows, fighters: cast, from: FR.go * F, to: (FR.cut + 30) * F, swords: true, ...o }).map(f => ({ ...f }));
/** What each cut is, as it is played on the film's own figures (cineSwordFight.measureCut). */
window.pilot.cutReport = () => MV.blows.filter(b => b.kind === 'cut').map(b => ({ n: b.n, name: b.name, by: b.by.name, f: b.f, plane: b.plane, on: b.on, ...S.measureCut({ render: sceneFrame, at: b.at, by: b.by, to: b.to, on: b.on === 'air' ? 'body' : b.on, stop: 0 }) }));
window.pilot.blowTable = () => MV.blows.map(b => ({ n: b.n, f: b.f, film: +warp.film(b.at).toFixed(3), by: b.by.name, kind: b.kind, plane: b.plane ?? null, on: b.on, parry: b.parry ?? null, dodge: b.dodge?.kind ?? null, name: b.name, ref: b.ref ?? null }));

// ------------------------------------------------------------------ nothing through anything solid (check-film-solids.mjs)
const PASS = new Set([0, B.POPPY, B.DANDELION, B.SHORT_GRASS, B.TALL_GRASS].filter(x => x !== undefined));
const solidAt = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return !!id && !PASS.has(id); };
/**
 * Every 1/30 s of the film (or at `times`): each fighter's hips, chest, head and soles and three points along the blade
 * against the world's blocks; each blade against the other's head, chest and hips (a cut that reaches a body may be 8 cm
 * inside on its contact frame and goes on THROUGH for the 5 frames after); and the lens against the blocks.
 */
window.pilot.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 30, times } = {}) => {
  const found = [], P = new T.Vector3(), Q = new T.Vector3();
  const note = (what, through, t) => { const f = found.findLast(o => o.what === what && o.through === through); if (f && t - f.to < .3) f.to = t; else found.push({ what, through, from: t, to: t }); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (const t of ts) {
    window.pilot.renderFrame(t); scene.updateMatrixWorld(true); const s = warp(t);
    if (solidAt(stage.camera.position.x, stage.camera.position.y, stage.camera.position.z)) note('the camera', 'a block', t);
    for (const a of cast) {
      const lying = !!a.userData.gait?.lie || a.rotation.x !== 0 || a.rotation.z !== 0;
      const pts = lying ? [] : [['hips', a.hips.getWorldPosition(P.clone())], ['chest', a.chest.getWorldPosition(P.clone())], ['head', a.head.getWorldPosition(P.clone()).add(Q.set(0, .3, 0))],
        ['left foot', A.soleOf(a, 'L').add(Q.set(0, .06, 0))], ['right foot', A.soleOf(a, 'R').add(Q.set(0, .06, 0))]];
      const len = a.props.tip.position.y, along = k => a.props.weapon.localToWorld(P.set(0, len * k, 0).clone());
      if (!lying) for (const k of [.45, .75, .97]) pts.push([`blade (${Math.round(k * 100)}% along)`, along(k)]);
      for (const [name, p] of pts) if (solidAt(p.x, p.y, p.z)) note(`${a.name}'s ${name}`, `a block at ${[p.x, p.y, p.z].map(Math.floor)}`, t);
      const b = cast.find(o => o !== a);
      const hit = MV.blows.find(o => o.by === a && o.to === b && o.on === 'body' && o.kind === 'cut' && s >= o.at - 1e-6 && s <= o.at + 5 * F);
      const c = S.contact(a, b, { hands: false }); if (c.depth > (hit ? (s <= hit.at + 1e-6 ? .085 : .16) : 0)) note(`${a.name}'s blade`, `${b.name}'s ${c.part}${hit ? ' (a cut passing through: 8 cm on its contact frame, 16 after)' : ''}`, t);
    }
    await new Promise(r => setTimeout(r, 0));
  }
  return found;
};
