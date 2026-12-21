// Skill test for film/guides/SWORD_FIGHT.md: a fight of five acts between two of the series' own fighters, re-staged in
// round 03 (2026-11-27) to the user's rules for what swords do and to two reference fights (swordFightStory.js has the
// list). Everything a body does comes from src/cinema/cineSwordFight.js on cineActing.js, through the moves and cameras of
// swordFightMoves.js (which film/guides/tests/SWORD_FIGHT/study.mjs also plays, on box figures, without a browser). The
// foundations are used as they stand: the look is `natural` (cineLook.js: the film's own evening light, the lens, a weak
// fill; no named look, because nothing in the story sets one up), figures painted and plated by cineFigureSurface.js,
// acting faces of cineFaceAct.js written as one faceScript, the camera calls of cineCamera.js with a fight's own tiers
// (no frozen frame on steel; slow motion on the blow that decides). This file is the set, the cast's dress, the light, the
// effects (the blade's own smear, sparks, dust, the sword that leaves a hand), the sound and what the checks need.
//   Balin of Qi (The Age of Broken Blocks, episode 2): navy and bronze, a short beard; his cape is off for the fight.
//   A mountain raider of the Yan siege: pelts, a horned hood; left-handed, so both blades are on the lens's side.
// The weapons are the game's own items, held under the guard (cineActing.gripAtGuard, body-acting round 06).
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { SWORD_FIGHT_STORY as story, T as AT, FPS } from './swordFightStory.js';
import { createMoves } from './swordFightMoves.js';
import { groundFallen } from './groundFallen.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from '../claudeStage.js';
import { createDirector } from '../claudeDirector.js';
import * as IF from '../ironFigure.js';
import { CAST_KIT, FACE_STYLE } from '../brokenCastGemini4.js';
import { createMinecraftSword, createMinecraftShield } from '../minecraftWeapons.js';
import { watchLayers } from '../../outfitLayers.js';
import { createLookRig, createLookProbe } from '../cineLook.js';
import { compactCast, compactPilot } from '../cineCompact.js';
import { replacePaintedFace, faceScript } from '../cineFaceAct.js';
import * as SF from '../cineFigureSurface.js';
import { createTerrainScars } from '../cineBattleFx.js';
import { createBake } from '../cineBake.js';
import { createEpicSound } from '../epicSound.js';
import { wavBase64 } from '../claudeSound.js';
import { auditCamera } from '../cineCamera.js';
import * as A from '../cineActing.js';
import * as S from '../cineSwordFight.js';

const { part, paintedFace } = IF, { person } = CAST_KIT;
const PI = Math.PI, F = 1 / FPS, v = (x, y, z) => new T.Vector3(x, y, z);

// ------------------------------------------------------------------ set: an evening field below a broken wall
const GY = 3;
const stage = await createStage({ seed: 6211, chunks: 3, cine: true });
const { scene, put, fill } = stage;
const groundAt = () => GY;
for (let x = -48; x <= 47; x++) for (let z = -48; z <= 47; z++) {
  put(x, 0, z, B.DIRT); put(x, 1, z, B.DIRT);
  put(x, 2, z, rand(x, z, 2) < .07 ? B.COARSE_DIRT ?? B.DIRT : B.GRASS);
  fill(x, 3, z, x, 16, z, B.AIR);
}
// flowers where nobody fights or films from the ground (the fight: x -14..12, z -3..10)
for (let x = -47; x <= 46; x++) for (let z = -47; z <= 44; z++) {
  const clear = x > -16 && x < 14 && z > -5 && z < 12;
  if (!clear && rand(x, z, 5) < .04) put(x, 3, z, rand(x, z, 6) < .5 ? B.POPPY : B.DANDELION);
}
function tree(x, z, h = 5) {
  for (let y = GY; y < GY + h; y++) put(x, y, z, B.OAK_LOG);
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = h - 2; dy <= h + 1; dy++) {
    if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy - h) * 2 > 3) continue;
    if (dx || dz || dy >= h) put(x + dx, GY + dy, z + dz, B.OAK_LEAVES);
  }
}
for (const [x, z, h] of [[-30, -16, 6], [-19, -19, 5], [-6, -22, 6], [9, -20, 5], [21, -17, 6], [33, -21, 5], [-40, -8, 6], [41, -9, 5], [-34, 22, 5], [36, 24, 6], [-22, -28, 5], [16, -30, 6], [-44, -24, 6], [44, -28, 5]]) tree(x, z, h);
// a broken wall beyond the fight, with gaps, and two banners of Qi
for (let x = -26; x <= 26; x++) { const h = 2 + (rand(x, 3, 8) < .4 ? 1 : 0) + (x % 6 === 0 ? 1 : 0); if (x % 9 !== 4 && Math.abs(x) % 13 !== 6) for (let y = GY; y < GY + h; y++) put(x, y, -13, (x + y) % 3 ? B.STONE_BRICKS : B.COBBLESTONE); }
function banner(x, z, h = 6, c = B.BLUE_WOOL ?? B.RED_WOOL) { for (let y = GY; y < GY + h; y++) put(x, y, z, B.OAK_LOG); for (let y = GY + h - 3; y < GY + h; y++) put(x + 1, y, z, c); }
banner(-12, -11); banner(14, -11, 7);
meshWorld(stage, { surfaces: { pbr: true } });
Object.assign(stage, addSkyAndHorizon(stage, [
  [0, -175, 0, 1, 16, 0x6f6a8a, 2], [175, 0, 1, 0, 14, 0x7a6f8e, 4], [-175, 0, 1, 0, 14, 0x74688a, 6], [0, 175, 0, -1, 16, 0x6a6486, 8],
]), { groundAt });
const BASE = { sun: [-.5, .42, .6], sunColor: 0xffd9a8, sunI: 3.0, hemiSky: 0x9cb4ef, hemiGround: 0x6a7a5a, hemiI: 1.2, top: 0x4a6ab8, horizon: 0xf0c8a8, glow: 0xffe0b0, fog: 0xe0c8c0, exposure: 1.0, hills: 0x6f6a8a, focus: [0, 3, 0] };
applyLook(stage, BASE);
const rig = createLookRig(stage, { default: 'natural' }); // (the user's rule, 2026-11-26: the default look is natural; a named look only when the story's setup matches it very well)

// ------------------------------------------------------------------ cast: Balin of Qi and a mountain raider, on the foundations
const LOOKS = {
  balin: { skin: '#b98058', iris: '#2f6a3a', hair: ['#3e2414', 0], beard: '#3e2414', browThick: .42 },
  raider: { skin: '#a8845e', iris: '#5a2a1a', hair: ['#241c16', 0], beard: '#241c16', browThick: .46 },
};
const M = (c, cols, rows, kind, seed, over) => SF.mosaic(c, cols, rows, { kind, seed, over });
function withFace(name, o) {
  const look = LOOKS[name]; FACE_STYLE.human = true;
  const fig = person({ name, nose: false, skin: look.skin, face: { iris: look.iris, hair: [look.hair[0], look.hair[1] * 2], beard: look.beard, split: true }, ...o });
  replacePaintedFace(fig, look, paintedFace); fig.userData.skin = look.skin;
  return fig;
}
const NAVY = '#1b3878', BRONZE = { base: '#6a4826', mid: '#8e6434', plateC: '#b8884a' }, PELT = '#6e5a46';
const balin = withFace('balin', {
  robe: NAVY, skirt: false, tall: 1.04, wide: .54, boot: '#301d12', hand: '#3a2a20',
  legs: M('#2e2a32', 4, 12, 'cloth', 41), sleeve: M(NAVY, 4, 12, 'cloth', 42),
  front: M(NAVY, 8, 12, 'cloth', 43, g => g.r(.375, 0, .25, 1 / 12, LOOKS.balin.skin)), side: M(NAVY, 5, 12, 'cloth', 44), back: M(NAVY, 8, 12, 'cloth', 45),
  extras: f => {
    SF.hairShell(f, LOOKS.balin.hair[0], { crown: .08, len: .3, seed: 5 });
    SF.pauldrons(f, { ...BRONZE, glow: '#d8b04c' }); SF.breastplate(f, { ...BRONZE, glow: '#d8b04c' });
    SF.cuffs(f, { colour: BRONZE.base, band: BRONZE.mid, glow: null }); SF.belt(f, { colour: '#3d2516', buckle: '#c8a248' });
  },
});
const raider = withFace('raider', {
  robe: PELT, skirt: false, tall: 1.06, boot: '#1e1612', hand: '#2a2018',
  legs: M('#2c2622', 4, 12, 'cloth', 51), sleeve: M(PELT, 4, 12, 'leather', 52),
  front: M(PELT, 8, 12, 'leather', 53, g => { g.r(.375, 0, .25, 1 / 12, LOOKS.raider.skin); g.r(.1, .08, .12, .62, SF.tone('#1e1612', 1, 'leather')); }), side: M(PELT, 5, 12, 'leather', 54), back: M(PELT, 8, 12, 'leather', 55),
  extras: f => {
    SF.hood(f, '#5e5448', { edge: '#8a8072' });
    // the hood's sides end behind the plane of his face, and their trim with them: from the side a cheek, the beard and an eye show
    // (round 01: from 70 degrees round he was a blank brown box, and every blow was filmed from there)
    { const hd = f.spec.head.size[2]; for (const m of f.props.hood.children) { if (m.name === 'hood side') { m.scale.z = .5; m.position.z += hd * .27; } else if (m.name === 'hood edge' && Math.abs(m.position.x) > .1) m.position.z += hd * .5; } }
    const [, hh] = f.spec.head.size; for (const s of [-1, 1]) part(f.head, [.08, .22, .08], [s * .31, hh + .02, 0], '#d8d0be', null, [0, 0, s * -.4]); // the horns of the Rong
    SF.cuffs(f, { kind: 'leather', colour: '#3a2a20', band: '#5a4634' }); SF.belt(f, { colour: '#1e1612', buckle: '#8a8e94' });
  },
});
SF.surfaceFigure(balin, { skin: LOOKS.balin.skin }); SF.surfaceFigure(raider, { skin: LOOKS.raider.skin });
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
// This film's steel (round 03, fifth build): duller than createMinecraftSword's default (metalness 0.32, roughness 0.36), which
// mirrored the scene's low sun as a white bar with a halo of bloom when a blade's flat faced it. The film's own knob only.
const STEEL = { metalness: .26, roughness: .62 };
async function arm(f, hand, item, length) {
  f.props.weapon = await createMinecraftSword(f['hand' + hand], item, { length, depth: .06, ...STEEL }); // (a duller steel than the default: see STEEL)
  f.props.tip = tipOf(f.props.weapon, length);
  A.gripAtGuard?.(f.props.weapon);       // the fist under the guard (body-acting round 06)
  IF.wristFists?.(f);                    // ... and a fist that turns with the wrist
  return f;
}
await Promise.all([arm(balin, 'R', 'iron_sword', 1.05), arm(raider, 'L', 'golden_sword', 1.05)]);
balin.props.shield = createMinecraftShield(balin.handL, { width: .62, height: .94, gripGap: .125 });
// (the board's metal rim and trim in the film's duller steel too: the default mirrored the low sun as a white bar with a halo, 12.2 s)
balin.props.shield.traverse(o => { const m = o.material; if (m && !Array.isArray(m) && m.metalness > .3) { o.material = m.clone(); o.material.metalness = STEEL.metalness; o.material.roughness = Math.max(m.roughness, STEEL.roughness); } });
const cast = [balin, raider];
for (const a of cast) scene.add(a);
const dust = A.createDust(scene, { color: 0x5e4a30, size: 1.25 }); // the ground's own brown, nothing paler than the grass, clods of 5-15 cm (round 01: 0xd8c4a0 at 2.4 drew as lit white lumps)

const D = await createDirector({ story, stage, cast, audioDir: null });
// (2026-12-16, the skill tests' own contacts: a man down is lifted by whatever of him is under the ground on that frame, as the body-acting
//  test lays its man: the scout's SUNK found the raider's head 12 cm and his shin 24 cm in it, and Balin's shin 14 cm as he rose)
const MV = createMoves({ balin, raider }, { GY, act3Back: .4, pose: (fig, w, t, q) => { D.act(fig, w, t, q); groundFallen(fig, { ground: GY }); } });   // (act3Back .4, 2026-12-16: gathering for the kick on the kit's own place his board went 11-25 cm into the bashed man's chest and head)
const TM = MV.times;

// ------------------------------------------------------------------ faces, written from the fight
const LENS1 = v(MV.marks.SW.x + .4, GY + 1.3, MV.marks.SW.z + 6), UPL = v(MV.marks.SW.x + 1, GY + 4, MV.marks.SW.z + 8);
const script = faceScript({
  cast: { balin, raider }, lines: [], duration: story.duration, opening: { balin: 'resolve', raider: 'contempt' }, cuts: MV.cuts,
  beats: [
    { t: 0, who: 'balin', emotion: 'resolve', look: LENS1, snap: true }, { t: 0, who: 'raider', emotion: 'contempt', snap: true },
    // I: his chin comes up with the sword; over it in both hands his brows come down
    { t: TM.T_FIST - .1, who: 'balin', emotion: 'shout', look: UPL, blink: false }, { t: TM.T_HANDS, who: 'balin', emotion: 'fury', look: LENS1, blink: false },
    // II: each on the other; the clash run; under the overhead; thrown off; the thrust
    { t: AT.duel, who: 'balin', emotion: 'resolve', look: 'raider', snap: true }, { t: AT.duel, who: 'raider', emotion: 'contempt', look: 'balin', snap: true },
    { t: AT.duel + 1.75, who: 'balin', emotion: 'fury', blink: false }, { t: AT.duel + 2.35, who: 'raider', emotion: 'fury', blink: false },
    { t: TM.T_A1 - .12, who: 'raider', emotion: 'shout', blink: false }, { t: TM.T_A2 - .08, who: 'balin', emotion: 'shout', blink: false }, { t: TM.T_A3 + .15, who: 'balin', emotion: 'fury', blink: false }, { t: TM.T_A3 + .2, who: 'raider', emotion: 'fury', blink: false },
    { t: TM.T_OVER - .2, who: 'raider', emotion: 'shout', blink: false }, { t: TM.T_OVER, who: 'balin', emotion: 'pain', blink: false }, { t: TM.T_OVER + .18, who: 'balin', emotion: 'fury', blink: false }, { t: TM.T_OFF, who: 'balin', emotion: 'shout', blink: false },
    { t: TM.T_OFF + .05, who: 'raider', emotion: 'surprise', blink: false }, { t: TM.T_STEP - .1, who: 'raider', emotion: 'shout', blink: false }, { t: TM.T_STEP, who: 'balin', emotion: 'alarm', blink: false },
    { t: TM.T_THRUST - .15, who: 'balin', emotion: 'shout', blink: false }, { t: TM.T_THRUST, who: 'raider', emotion: 'fury', blink: false }, { t: TM.T_THRUST + .4, who: 'balin', emotion: 'resolve' }, { t: TM.T_THRUST + .5, who: 'raider', emotion: 'contempt' },
    // III
    { t: AT.shield, who: 'balin', emotion: 'resolve', look: 'raider', snap: true }, { t: AT.shield, who: 'raider', emotion: 'fury', look: 'balin', snap: true },
    { t: TM.T_BLOCK - .15, who: 'raider', emotion: 'shout', blink: false }, { t: TM.T_BLOCK, who: 'balin', emotion: 'pain', blink: false }, { t: TM.T_LEAN - .15, who: 'balin', emotion: 'shout', blink: false }, { t: TM.T_LEAN - .05, who: 'raider', emotion: 'alarm', blink: false },
    { t: TM.T_SWEEP - .12, who: 'raider', emotion: 'shout', blink: false }, { t: TM.T_SWEEP, who: 'balin', emotion: 'fury', blink: false }, { t: TM.T_BASH - .12, who: 'balin', emotion: 'shout', blink: false }, { t: TM.T_BASH, who: 'raider', emotion: 'alarm', blink: false },
    { t: TM.T_KICK, who: 'raider', emotion: 'pain', look: null, blink: false }, { t: TM.T_KICK + .5, who: 'balin', emotion: 'resolve' },
    // IV
    { t: AT.oneShot, who: 'raider', emotion: 'fury', look: 'balin', snap: true }, { t: AT.oneShot, who: 'balin', emotion: 'resolve', look: 'raider', snap: true },
    { t: TM.T_TK - .2, who: 'balin', emotion: 'alarm', blink: false }, { t: TM.T_TK, who: 'raider', emotion: 'shout', blink: false }, { t: TM.T_LAND + .1, who: 'raider', emotion: 'fury', blink: false },
    { t: TM.T_BLOW - .3, who: 'raider', emotion: 'shout', blink: false }, { t: TM.T_BLOW - .1, who: 'balin', emotion: 'fear', blink: false }, { t: TM.T_BREAK, who: 'balin', emotion: 'pain', look: null, blink: false }, { t: TM.T_BLOW + .75, who: 'balin', emotion: 'fury', look: 'raider' }, { t: TM.T_BLOW + .5, who: 'raider', emotion: 'contempt' },
    // V
    { t: AT.down, who: 'balin', emotion: 'resolve', look: 'raider', snap: true }, { t: AT.down, who: 'raider', emotion: 'fury', look: 'balin', snap: true },
    { t: AT.down + .35, who: 'balin', emotion: 'fury', blink: false }, { t: AT.down + 1.2, who: 'raider', emotion: 'shout', blink: false },
    { t: TM.T_DUCK - .1, who: 'balin', emotion: 'alarm', blink: false }, { t: TM.T_CUT - .15, who: 'balin', emotion: 'shout', blink: false }, { t: TM.T_CUT, who: 'raider', emotion: 'surprise', look: null, blink: false }, { t: TM.T_CUT + .25, who: 'raider', emotion: 'pain', look: null, blink: false },
    { t: TM.T_DOWN + .4, who: 'balin', emotion: 'resolve' }, { t: TM.T_DOWN + 2.2, who: 'balin', emotion: 'calm' },
  ],
});
function faces(t) { for (const a of cast) if (a.visible) a.updateMatrixWorld(true); script.apply(t, undefined, { headShare: .5 }); }

// ------------------------------------------------------------------ effects: the blade's own smear, dust, sparks, the board broken, the sword that leaves a hand
for (const e of MV.events) if (e.kind === 'land' || e.kind === 'skid') dust.burst(e, e.n);
const sweeps = { balin: S.createSweep(scene, { color: 0xdfefff }), raider: S.createSweep(scene, { color: 0xffe0b0 }) };
const ring = S.createRing(scene, { color: 0xfff0d0 });
const scars = createTerrainScars(scene, { ground: groundAt, events: MV.scars });
const edgeOf = fig => { const w = fig.props.weapon, len = fig.props.tip.position.y; return [w.localToWorld(v(0, len * .22, 0)), w.localToWorld(v(0, len, 0))]; };
const isBlade = b => b.kind === 'cut' || b.kind === 'thrust';
/** The blades' smears: for a cut whose strike or follow-through this frame is in, the surface the edge swept in the last two frames (a fan as wide as the blade: the references' own way of drawing a swing). */
function smears(t, scene_) {
  const live = MV.blows.filter(b => b.kind === 'cut' && b.scene === scene_ && t > b.at - 3.5 * F && t < b.at + (b.on === 'body' || b.on === 'air' ? 4.5 : 1.5) * F + (b.stop ?? 0));
  for (const k of ['balin', 'raider']) {
    const b = live.find(b => b.by.name === k); if (!b) { sweeps[k].hide(); continue; }
    const samples = []; for (let i = 8; i >= 1; i--) { MV.direct[scene_](t - i * F / 4); b.by.updateMatrixWorld(true); samples.push(edgeOf(b.by)); }
    sweeps[k].pending = samples;
  }
  return live;
}
function settle() { for (const a of cast) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a); } }
const physics = createBake({ duration: story.duration });
const CLOTH = [0x5a4a3a, 0x6e5a46, 0x3a2e24], SPARK = [0xfff2a8, 0xffca66, 0xffffff], WOOD = [0x6a4424, 0x8a5b32, 0xb8c0cc, 0x4a2e16];
physics.debris({ ground: groundAt, events: [
  // sparks where steel meets steel or the board, for 2-4 frames (the references: at the point where the blades cross); cloth where a blade reaches a body
  ...MV.blows.filter(b => isBlade(b) && b.on !== 'air').map((b, i) => { const steel = b.on !== 'body'; return { t: b.at, at: () => v(...b.point), dir: [b.dir?.[0] ?? 1, .5, 0], count: steel ? (b.weight >= 3 ? 22 : 12) : 8, speed: steel ? [2.2, 5.2] : [1.2, 2.6], spread: .8, up: .45, size: [.02, .04], colors: steel ? SPARK : CLOTH, life: .5, seed: 7 + i }; }),
  { t: TM.T_BLOCK, at: () => v(...MV.blows.find(b => b.at === TM.T_BLOCK).point), dir: [1, .5, .3], count: 8, speed: [1.5, 3.2], spread: .9, up: .5, size: [.03, .06], colors: WOOD, life: 1.6, seed: 31 },
  { t: TM.T_BREAK, at: () => v(...MV.marks.boardAt), dir: [1, .4, .2], count: 30, speed: [2.0, 5.0], spread: 1.1, up: .5, size: [.06, .15], colors: WOOD, life: 4, seed: 33 },
] });
// the sword that leaves his hand: a twin of it, drawn where cineActing.dropPath has it from the frame he lets go; the one in his fist is hidden from then
const DROP = MV.drops[0], twinHolder = new T.Group(); twinHolder.name = 'dropped sword'; twinHolder.visible = false; scene.add(twinHolder);
{ const twin = await createMinecraftSword(twinHolder, 'golden_sword', { length: 1.05, depth: .06, ...STEEL }); A.gripAtGuard?.(twin); }
let dropPath = null;
function dropped(t) {
  const s = MV.warp(t);
  if (!dropPath && s >= DROP.at) { // found once: where the sword is in his hand on the frame he lets go of it
    MV.direct.down(MV.warp.film(DROP.at)); raider.updateMatrixWorld(true); const w = raider.props.weapon;
    dropPath = A.dropPath({ from: { pos: w.getWorldPosition(v(0, 0, 0)), quat: w.getWorldQuaternion(new T.Quaternion()) }, at: DROP.at, ground: GY, dir: DROP.dir, frames: 8, far: .45 });
  }
  const p = dropPath && s >= DROP.at ? dropPath(s) : null;
  twinHolder.visible = !!p; raider.props.weapon.visible = !p;
  if (p) { twinHolder.position.copy(p.pos); twinHolder.quaternion.copy(p.quat); }
}
function reset(t) {
  dust.update(t); scars.update(t);
  ring.at(t, { t0: TM.T_BLOW, point: MV.marks.boardAt, H: 1.5, normal: [-1, .1, .5] }); // (a heavy blow on a board: the one ring of the film; the references ring only a kick and a slam)
  balin.props.shield.visible = MV.shieldUp(t);
}

// ------------------------------------------------------------------ shots: the moves' cameras, lit by `natural`
// The scene has one light of its own, the low evening sun of BASE (and its sky): `natural` keeps it exactly, and adds the lens (a two-shot carries its own: both
// sharp, cineShots.twoSharp), a weak fill near the lens and, on the close shots of a face, the exposure for that face. No named look: nothing in this story sets one up.
const shots = rig.shots(MV.shots.map(({ look, subject, side, ...s }) => ({ ...s, look: { name: 'natural', subject, ...(side === 'face' ? { expose: true } : {}) } })));
const shotAt = t => shots[Math.max(0, shots.findLastIndex(s => t >= s.at))];
function light(scene_, t) { const shot = shotAt(t); if (shot?.look && rig.enabled && rig.keeps && !rig.keeps(shot, t)) return; rig.off?.(); applyLook(stage, BASE); }
const directors = Object.fromEntries(Object.entries(MV.direct).map(([scene_, fn]) => [scene_, t => {
  const live = smears(t, scene_);
  fn(t); if (scene_ === 'down') dropped(t); else { twinHolder.visible = false; raider.props.weapon.visible = true; }
  settle(); faces(t);
  for (const k of ['balin', 'raider']) { const b = live.find(b => b.by.name === k); if (!b) continue; const s = sweeps[k], fig = b.by; fig.updateMatrixWorld(true); s.show([...s.pending, edgeOf(fig)], { strength: b.weight >= 3 ? 1.25 : 1 }); }
}]));

// ------------------------------------------------------------------ sound: steel on steel, steel on wood, a body, feet on the steps
async function soundtrack() {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * story.duration), SR);
  const E = createEpicSound(ctx, { seed: 47 });
  E.wind(0, story.duration, { gain: .04 });
  E.strings(0, AT.duel, ['D3', 'A3', 'F4'], { gain: .03 });
  E.strings(AT.duel, AT.shield - AT.duel, ['Bb2', 'F3', 'D4'], { gain: .034 });
  E.strings(AT.shield, AT.oneShot - AT.shield, ['C3', 'G3', 'Eb4'], { gain: .036, trem: .2 });
  E.strings(AT.oneShot, AT.end - AT.oneShot, ['D3', 'A3', 'D4'], { gain: .036 });
  E.swish(TM.T_FIST - .12, { gain: .16, len: .16 }); E.mail(TM.T_FIST, { gain: .08 }); E.swish(TM.T_HANDS - .08, { gain: .12, len: .1, pitch: .9 });
  for (const b of MV.blows) {
    const pan = b.by === balin ? -.2 : .2;
    if (b.kind === 'kick') { E.bodyHit(b.at, { gain: .55 }); E.grunt(b.at + .04, { gain: .14, pitch: .78, vowel: 'o', len: .22 }); continue; }
    if (b.kind === 'bash') { E.shieldHit(b.at, { gain: .4, breaks: false }); E.bodyHit(b.at, { gain: .4 }); E.grunt(b.at + .04, { gain: .1, pitch: .8, vowel: 'o', len: .2 }); continue; }
    E.swish(b.at - .1, { gain: b.weight >= 3 ? .26 : .18, len: .16, pitch: b.weight >= 3 ? .8 : 1.15, p: pan });
    if (b.on === 'blade') E.swordClash(b.at, { gain: b.weight >= 3 ? .5 : .36, heavy: b.weight >= 3 ? 1.4 : 1 });
    else if (b.on === 'board') { E.shieldHit(b.at, { gain: b.weight >= 3 ? .6 : .45, breaks: false }); E.swordClash(b.at, { gain: .22, heavy: 1.1 }); if (b.weight >= 3) E.warDrum(b.at, { gain: .45, pitch: .8 }); }
    else if (b.on === 'body') { E.bodyHit(b.at, { gain: .45 }); E.grunt(b.at + .03, { gain: .14, pitch: .78, vowel: 'a', len: .2 }); E.warDrum(b.at, { gain: .5, pitch: .75 }); }
  }
  E.swordClash(TM.T_OVER + .2, { gain: .12, heavy: .8 }); E.swordClash(TM.T_OFF, { gain: .2, heavy: .9 });
  E.shieldHit(TM.T_BREAK, { gain: .6, breaks: true });
  E.bodyFall(TM.T_LAND, { gain: .5 }); E.bodyFall(TM.T_KICKED, { gain: .7 }); E.bodyFall(TM.T_BLOW + 7 * F, { gain: .6 }); E.bodyFall(TM.T_DOWN, { gain: .7 }); E.mail(TM.T_DOWN + .04, { gain: .16, len: .4 }); E.timpani(TM.T_DOWN, 'A1', { gain: .3 });
  E.mail(TM.T_RELEASE + .25, { gain: .1, len: .2 }); // his sword on the ground
  for (const list of Object.values(MV.parts.steps)) for (const s of list) if (s.dist > .12) E.steps(s.to, s.to + .001, { rate: 1000, gain: .1 + .1 * Math.min(1, s.dist) });
  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

// Theater Mode: every figure is drawn in a few calls (cineCompact.js). ?compact=0 draws the figures' own pieces; the checks' pages do too.
// Two pieces change while the film plays and stay their own meshes: the board (hidden from the frame it breaks) and the
// raider's sword (hidden from the frame it leaves his hand: a twin is drawn falling).
for (const piece of [balin.props.shield, raider.props.weapon]) piece.traverse(o => { o.userData.compact = false; });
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
// the bash and the kick are body blows: his board, his fist behind it and his sole are on the man, meant (the scout's INTO reads them so)
window.pilot.solidsAllow = MV.blows.filter(b => b.on === 'body' && (b.kind === 'bash' || b.kind === 'kick')).map(b => ({ a: b.by.name, b: b.to.name, from: b.at - (b.kind === 'kick' ? .1 : .05), to: b.at + .2, why: `${b.name}: a body blow, the board and the sole on him` }));
window.pilot.combat = () => [{ name: 'the duel', from: AT.duel + 2.7, to: AT.shield - .8, holds: [] }, { name: 'sword and shield', from: AT.shield + 1.0, to: AT.oneShot - .9, holds: [] }, { name: 'the one shot', from: AT.oneShot, to: AT.down, holds: [MV.shots.find(s => s.name.startsWith('IV: leap')).name] }, { name: 'the end', from: AT.down + 1.5, to: TM.T_DOWN, holds: [] }];
const plan = Object.fromEntries(MV.shots.map(s => [s.name, { kind: 'free', subject: s.subject[0], weapon: true }]));
window.pilot.checkCamera = (o = {}) => auditCamera({ render: t => window.pilot.renderFrame(t), camera: stage.camera, shots: window.pilot.shotList(), plan, cast, fps: FPS, ...o });
/** film/scripts/check-film-acting.mjs: every blow as a declared action (cineActing.auditActing). */
const ACTIONS = MV.blows.filter(isBlade).map(b => ({ who: b.by, tip: b.by.props.tip, at: b.at, name: b.name, ...(b.stopped ? { reach: false } : {}), swing: true }));
window.pilot.checkActing = (o = {}) => A.auditActing({ render: t => window.pilot.renderFrame(t), camera: stage.camera, duration: story.duration, fps: story.fps, cast, groups: [], cuts: MV.cuts, actions: ACTIONS, landings: [{ who: raider, at: TM.T_LAND, name: 'the leap over the guard' }], ...o });
window.pilot.actingReport = () => ACTIONS.map(a => { const P = []; for (let i = -30; i <= 30; i++) { window.pilot.renderFrame(a.at + i * F); a.who.updateMatrixWorld(true); P.push(a.tip.getWorldPosition(new T.Vector3())); } const s = A.strikeProfile(P, 30); return { name: a.name, who: a.who.name, at: +a.at.toFixed(3), strike: s.strike, wind: s.wind, holdFrames: s.holdFrames }; });
/** The sword-fight check (cineSwordFight.auditBlows) on the film's own figures, and each blow's numbers as played. */
window.pilot.checkBlows = (o = {}) => S.auditBlows({ render: t => window.pilot.renderFrame(t), blows: MV.blows, fighters: cast, from: AT.duel, to: AT.end - F, swords: true, ...o }).map(f => ({ ...f }));
/** What each cut is, as it is played on the film's own figures: where on the blade it meets, how it arrives, how far it sweeps and goes on (cineSwordFight.measureCut). */
window.pilot.cutReport = () => MV.blows.filter(isBlade).map(b => ({ name: b.name, by: b.by.name, at: +b.at.toFixed(3), kind: b.kind, plane: b.plane ?? null, on: b.on, ...S.measureCut({ render: t => window.pilot.renderFrame(t), at: b.at, by: b.by, to: b.to, on: b.on, stop: b.stop }) }));
// A lens tried on the page before it is chosen (tools/lens-probe.mjs of sword-fight round 03): tryLens(shot, kind, o, t0) replaces
// that shot's lens with MV.lens[kind](o, t0) for the stills that follow; kind null puts the film's own back.
window.pilot.tryLens = (name, kind, o, t0) => { (globalThis.__lens ??= {})[name] = kind ? MV.lens[kind](o, t0) : null; return true; };
window.pilot.blowReport = () => MV.blows.filter(isBlade).map(b => ({ name: b.name, by: b.by.name, at: +b.at.toFixed(3), ...S.measureBlow({ render: t => window.pilot.renderFrame(t), at: b.at, by: b.by, kind: b.kind }) }));

// ------------------------------------------------------------------ nothing through anything solid (check-film-solids.mjs)
const PASS = new Set([0, B.POPPY, B.DANDELION, B.SHORT_GRASS, B.TALL_GRASS].filter(x => x !== undefined));
const solidAt = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return !!id && !PASS.has(id); };
const shownIn = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
/**
 * Every 1/12 s (or at `times`): each shown fighter's hips, chest, head, hands and soles and three points along his
 * blade against the world's blocks; each blade against the other's head, chest and hips (inside the box: through him;
 * a cut that reaches a body may be 8 cm inside on its contact frame and goes on THROUGH for the 5 frames after: it is
 * not held in him) and against the shield (a point more than 5 cm behind the board has gone through it); and the lens
 * against the blocks. A body that lies, or is going down, and a sword that has left its hand are left out.
 */
window.pilot.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 12, times } = {}) => {
  const found = [], P = new T.Vector3(), Q = new T.Vector3(), shield = balin.props.shield;
  const note = (what, through, t) => { const f = found.findLast(o => o.what === what && o.through === through); if (f && t - f.to < .3) f.to = t; else found.push({ what, through, from: t, to: t }); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (const t of ts) {
    window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    if (solidAt(stage.camera.position.x, stage.camera.position.y, stage.camera.position.z)) note('the camera', 'a block', t);
    for (const a of cast) {
      if (!shownIn(a)) continue;
      const lying = !!a.userData.gait?.lie || a.rotation.x !== 0 || a.rotation.z !== 0, held = a.props.weapon.visible !== false;
      const pts = lying ? [] : [['hips', a.hips.getWorldPosition(P.clone())], ['chest', a.chest.getWorldPosition(P.clone())], ['head', a.head.getWorldPosition(P.clone()).add(Q.set(0, .3, 0))],
        ['left foot', A.soleOf(a, 'L').add(Q.set(0, .06, 0))], ['right foot', A.soleOf(a, 'R').add(Q.set(0, .06, 0))]];
      const len = a.props.tip.position.y, along = k => a.props.weapon.localToWorld(P.set(0, len * k, 0).clone());
      if (!lying && held) for (const k of [.45, .75, .97]) pts.push([`blade (${Math.round(k * 100)}% along)`, along(k)]);
      for (const [name, p] of pts) if (solidAt(p.x, p.y, p.z)) note(`${a.name}'s ${name}`, `a block at ${[p.x, p.y, p.z].map(Math.floor)}`, t);
      const b = cast.find(o => o !== a); if (!shownIn(b) || !held) continue;
      // his blade in the other man: a blow declared to land may be up to 8 cm inside on its contact and hold frames (the hit-stop
      // counted), and nothing else may be inside at all; his blade and the board: more than 5 cm past its outer face is through it
      const hit = MV.blows.find(o => o.by === a && o.to === b && o.on === 'body' && o.kind === 'cut' && t >= o.at - 1e-6 && t <= o.at + (o.stop ?? 0) + 5 * F);
      const c = S.contact(a, b, { hands: false }); if (c.depth > (hit ? (t <= hit.at + 1e-6 ? .085 : .16) : 0)) note(`${a.name}'s blade`, `${b.name}'s ${c.part}${hit ? ' (a cut passing through: 8 cm on its contact frame, 16 after)' : ''}`, t);
      if (a === raider && shownIn(shield)) { const on = S.contact(a, balin, { on: 'board' }); if (on.over && on.depth > .05 && on.depth < .9) note(`${a.name}'s blade`, 'the shield', t); }
    }
    await new Promise(r => setTimeout(r, 0));
  }
  return found;
};
