// Skill test for film/guides/BODY_ACTING.md: five acts on one evening field, each paired with a shot of the reference
// (bodyActingStory.js has the list and the frame counts). Everything a body does here comes from src/cinema/cineActing.js,
// through the moves and cameras of bodyActingMoves.js (which film/guides/tests/BODY_ACTING/study.mjs also plays, on box
// figures, without a browser):
//   - the line-up: lineup() idles on five POSES stances at three heights (Act I), against the rig by itself (Before)
//   - the order (round 06): a swing of the sword as the reference's captain makes it: the stand, the raise with the blade behind the
//     travelling arm, the fist stopping beside the helmet, the hand turning the sword over to a cock (act()'s cock), out to the side,
//     down into both hands (swing, fold), the crouch; then the blade levelled on a straight arm; soldiers answering on their own delays (Act II)
//   - the run: cineGait routes styled by runStyle() and groupRun(); leap() with a two-handed slam on the arms (Act III)
//   - the fall-in: landing() with a pivot into a whip beat; a cape in five lengths and a plume that follow
//     (follow(): what is still moving while the pose is held) (Act IV)
//   - the blow: two chained beats onto a shield, a hit-stop and a camera kick from cineCamera.js (Act V)
//   - arms (rounds 04 and 05): a drill in the yard in six shots: the user's two examples as they were (Before), then a
//     salute at the sky on a straight arm, the blade in line on the frame the fist stops (round 06: no trail), a beckon, a thrust that
//     is cocked, straight and recovered, a two-handed lift, a shove and a grab (reach(), pointArm, thrustArm, cockArm,
//     carryArm); every carry lives (idle's carry) (Act VI)
//   - the basics of round 07, each on its own (round 08, bodyActingBasics.js): a point beside a cut on one cane (swing(): the middle of the
//     blade meets, the point past it, then on through; the cane is cut and stays cut), four cuts in four planes with no guard between
//     (chain()), a lean, a turn and a step out of the way of a mace (dodge()), a duck, a step in and a kick with the kicked man's answer
//     on the contact frame (kick(), a beat's `answer`), a body thrown by a blade as Act III throws one (BEFORE), and down where he stands
//     in two kinds with what he held dropped (collapse(), dropPath()) (Act VII)
// This file is the set, the cast's costumes, the light (cineLook.js looks: a warm key, a cool fill, a rim), the sound
// and what the checks need. The weapons are the game's own items.
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { BODY_ACTING_STORY as story, T as AT } from './bodyActingStory.js';
import { createMoves } from './bodyActingMoves.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from '../claudeStage.js';
import { createDirector } from '../claudeDirector.js';
import { part, wristFists } from '../ironFigure.js';
import { CAST_KIT } from '../brokenCastGemini4.js';
import { createMinecraftSword, createMinecraftShield } from '../minecraftWeapons.js';
import { watchLayers } from '../../outfitLayers.js';
import { compactCast, compactPilot } from '../cineCompact.js';
import { createLookRig, createLookProbe } from '../cineLook.js';
import { createEpicSound } from '../epicSound.js';
import { wavBase64 } from '../claudeSound.js';
import * as A from '../cineActing.js';

const { SKIN, pixels, worn, plates, strap, belt, fur, compose, person, pauldron, bracers, hood } = CAST_KIT;
const PI = Math.PI, F = 1 / 30;

// ------------------------------------------------------------------ set: an evening field with a camp, a rock, a wall
const GY = 3;
const stage = await createStage({ seed: 4127, chunks: 3, cine: true });
const { scene, put, fill } = stage;
const onRock = (x, z) => x >= 31 && x < 33 && z >= 1 && z < 3;   // the captain's rock: one block high
const onBank = (x, z) => x >= 21 && x < 39 && z >= -18 && z < -4; // the bank his men stand on, as high as his rock: a lens at his knees sees them whole
const groundAt = (x, z) => (onRock(x, z) || onBank(x, z) ? GY + 1 : GY);
for (let x = -48; x <= 47; x++) for (let z = -48; z <= 47; z++) {
  put(x, 0, z, B.DIRT); put(x, 1, z, B.DIRT);
  const yard = z >= -44 && z <= -37 && x >= -12 && x <= 40, track = Math.abs(z - 20) < 1.6 && x < 0;
  put(x, 2, z, yard ? ((x * 7 + z * 3) % 5 === 0 ? B.GRAVEL : B.COBBLESTONE) : track ? (rand(x, z, 9) < .5 ? B.COARSE_DIRT ?? B.DIRT : B.DIRT) : (rand(x, z, 2) < .06 ? B.COARSE_DIRT ?? B.DIRT : B.GRASS));
  fill(x, 3, z, x, 16, z, B.AIR);
}
for (let x = 31; x < 33; x++) for (let z = 1; z < 3; z++) put(x, 3, z, (x + z) % 2 ? B.STONE : B.COBBLESTONE);
for (let x = 21; x < 39; x++) for (let z = -18; z < -4; z++) put(x, 3, z, rand(x, z, 2) < .06 ? B.COARSE_DIRT ?? B.DIRT : B.GRASS);
// flowers: a row beside the run (the travelling camera passes them), and scattered where nobody walks or stands
for (let x = -30; x <= -9; x++) if (rand(x, 22, 4) < .55) put(x, 3, 22 + (rand(x, 3, 4) < .4 ? 1 : 0), rand(x, 5, 4) < .5 ? B.POPPY : B.DANDELION);
for (let x = -47; x <= 46; x++) for (let z = -47; z <= 44; z++) {
  const clear = (Math.abs(z) < 9 && x > -8 && x < 9) || (x > 24 && x < 42 && z > -15 && z < 8) || (Math.abs(z - 20) < 4.5 && x < 2) || (z < -34 && z > -47) || (z > 2 && z < 9 && Math.abs(x) < 8);
  if (!clear && rand(x, z, 5) < .035) put(x, 3, z, rand(x, z, 6) < .5 ? B.POPPY : B.DANDELION);
}
function tree(x, z, h = 5) {
  for (let y = GY; y < GY + h; y++) put(x, y, z, B.OAK_LOG);
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = h - 2; dy <= h + 1; dy++) {
    if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy - h) * 2 > 3) continue;
    if (dx || dz || dy >= h) put(x + dx, GY + dy, z + dz, B.OAK_LEAVES);
  }
}
for (const [x, z, h] of [[-31, -14, 6], [9, -15, 5], [16, -11, 6], [-20, -9, 5], [47, -7, 6], [44, 6, 5], [19, -19, 5], [-34, 9, 6], [-38, 2, 5], [5, 13, 6], [-44, 13, 5], [-42, 30, 6], [-30, 32, 5], [10, -32, 5], [-26, 6, 6], [9, 11, 5], [15, -27, 6], [44, 12, 5]]) tree(x, z, h);
// the camp behind the line-up: tents of wool on oak poles, banners
function tent(x0, z0, c = B.WHITE_WOOL) {
  for (let i = 0; i < 3; i++) for (let x = x0 + i; x < x0 + 5 - i; x++) for (let z = z0; z < z0 + 4; z++) if (i === 2 || x === x0 + i || x === x0 + 4 - i || z === z0 + 3) put(x, GY + i, z, i === 2 ? B.RED_WOOL : c);
}
tent(-9, -15); tent(4, -16); tent(-18, -17); tent(16, -20);
function banner(x, z, h = 6, c = B.RED_WOOL) { for (let y = GY; y < GY + h; y++) put(x, y, z, B.OAK_LOG); for (let y = GY + h - 3; y < GY + h; y++) put(x + 1, y, z, c); }
banner(-7, -11); banner(8, -12, 7);
// the wall of the yard behind the fall-in and the duel, with gaps
for (let x = -12; x <= 40; x++) { const h = 2 + (rand(x, 3, 8) < .35 ? 1 : 0) + (x % 7 === 0 ? 1 : 0); if (x % 11 !== 5) for (let y = GY; y < GY + h; y++) put(x, y, -46, (x + y) % 3 ? B.STONE_BRICKS : B.COBBLESTONE); }
for (const [x, z, h] of [[-9, -46, 5], [10, -46, 5], [24, -46, 5], [37, -46, 5]]) fill(x, GY, z, x, GY + h - 1, z, B.STONE_BRICKS);
meshWorld(stage, { surfaces: { pbr: true } });
Object.assign(stage, addSkyAndHorizon(stage, [
  [0, -175, 0, 1, 16, 0x6f6a8a, 2], [175, 0, 1, 0, 14, 0x7a6f8e, 4], [-175, 0, 1, 0, 14, 0x74688a, 6], [0, 175, 0, -1, 16, 0x6a6486, 8],
]), { groundAt });
// the light of the film itself, for a frame the look rig does not light (?look=off: every shot)
const BASE = { sun: [-.5, .42, .6], sunColor: 0xffd9a8, sunI: 3.0, hemiSky: 0x9cb4ef, hemiGround: 0x6a7a5a, hemiI: 1.2, top: 0x4a6ab8, horizon: 0xf0c8a8, glow: 0xffe0b0, fog: 0xe0c8c0, exposure: 1.0, hills: 0x6f6a8a, focus: [0, 3, 0] };
applyLook(stage, BASE);
const rig = createLookRig(stage);

// ------------------------------------------------------------------ cast: a company of our own
function capHelmet(f, metal = '#a4a8ae', crest = null) {
  part(f.head, [.56, .2, .56], [0, .555, 0], { all: plates(metal, [0, 1], 2), top: pixels(metal, 6, 6, .12, 2) }, { metalness: .7, roughness: .35 });
  part(f.head, [.07, .22, .05], [0, .39, -.285], { all: pixels(metal, 1, 3, .12, 4) }, { metalness: .7, roughness: .35 });
  if (crest) for (let i = 0; i < 5; i++) part(f.head, [.09, .2 - Math.abs(i - 2) * .03, .08], [0, .76 - Math.abs(i - 2) * .015, -.18 + i * .09], { all: pixels(crest, 2, 3, .2, i) });
}
/**
 * A cape as wide as the shoulders in five hinged lengths (cineActing.follow bends it: a wave runs down it):
 * fig.props.cape is the top one, its userData.chain the rest.
 */
function cape(f, c, { w = .86, len = 1.3, n = 5, trim = null } = {}) {
  const L = len / n, seg = (parent, y, i) => {
    const g = new T.Group(); g.position.set(0, y, i ? 0 : .2); parent.add(g);
    part(g, [w + i * .03, L + .012, .05 - i * .004], [0, -L / 2, 0], { all: worn(c, 11 + i), back: compose(worn(c, 12 + i), trim && (p => { p.r(0, 0, .06, 1, trim); p.r(.94, 0, .06, 1, trim); if (i === n - 1) p.r(0, .7, 1, .3, trim); })) });
    return g;
  };
  const segs = [seg(f.chest, .7, 0)]; for (let k = 1; k < n; k++) segs.push(seg(segs[k - 1], -L, k));
  segs[0].userData.chain = segs.slice(1); f.props.cape = segs[0]; return segs[0];
}
/** Something that hangs from a body in hinged lengths (a plume down the back of a helmet, a tail of hair, a scabbard). */
function hanging(parent, at, { w = .1, d = .08, len = .5, n = 3, c = '#c8242e', taper = .012, tip = null } = {}) {
  const L = len / n, seg = (p, pos, k) => { const g = new T.Group(); g.position.set(...pos); p.add(g); part(g, [w - k * taper, L + .008, d - k * taper * .6], [0, -L / 2, 0], { all: tip && k === n - 1 ? pixels(tip, 2, 3, .1, k) : pixels(c, 2, 3, .22, k + 3) }); return g; };
  const segs = [seg(parent, at, 0)]; for (let k = 1; k < n; k++) segs.push(seg(segs[k - 1], [0, -L, 0], k));
  segs[0].userData.chain = segs.slice(1); return segs[0];
}
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
async function arm(f, item, length, { guard = false, ...o } = {}) {
  f.props.weapon = await createMinecraftSword(f.handR, item, { length, depth: .06, hand: 'R', ...o }); // (hand: 'R': an axe's edge the right way round: minecraftWeapons.js faceHeld; the user, 2026-11-27: "why the axe is hold is the reverse way?")
  f.props.tip = tipOf(f.props.weapon, length);
  // (round 06, guard: the fist under the guard, the pommel showing behind it, as the reference holds a sword; held by the end of its handle it swung out from the fist like a flag)
  if (guard) A.gripAtGuard(f.props.weapon);
  return f;
}
const soldier = (i, o = {}) => {
  const c = ['#7a2424', '#6a2a1e', '#74301e', '#6e2228'][i % 4], iron = ['#a4a8ae', '#8e9298', '#9a9ea6', '#b0b4ba'][i % 4];
  return person({
    name: o.name ?? `guard${i}`, skin: [SKIN.light, SKIN.villager, SKIN.olive, SKIN.dark][i % 4], robe: c,
    front: compose(worn(c, 2 + i), plates(iron, [.04, .56], 4), belt('#3a2416', '#c8a440', .66)), side: compose(worn(c, 5 + i), plates(iron, [.04, .56], 4)),
    skirt: [c, .4], legs: '#3a2c22', boot: '#241810', sleeve: c, tall: [1, .97, 1.03, .99][i % 4],
    face: { iris: ['#3a6a8a', '#4a3a1e', '#2e7a3a', '#5a4a2a'][i % 4], brow: '#2a1a12', beard: i % 2 ? '#4a3220' : undefined },
    extras: f => { capHelmet(f, iron); pauldron(f, -1, iron); if (i % 2 === 0) pauldron(f, 1, iron); bracers(f, '#3a2416'); },
  });
};
const rook = person({ // the captain
  name: 'rook', skin: SKIN.light, robe: '#1f4e5a',
  front: compose(worn('#1f4e5a', 2), plates('#b0b4ba', [.03, .5], 4), g => g.r(.44, .03, .12, .48, '#d8b448'), belt('#3a2416', '#d8b448', .64)), side: compose(worn('#1f4e5a', 5), plates('#b0b4ba', [.03, .5], 4)),
  skirt: ['#1f4e5a', .46], legs: '#2a2c34', boot: '#1c1410', sleeve: '#1f4e5a', tall: 1.06,
  face: { iris: '#3a7a5a', brow: '#3a2414', beard: '#5a3a22', scar: true },
  extras: f => { capHelmet(f, '#b0b4ba', '#c8242e'); pauldron(f, -1, '#b0b4ba', { trim: '#d8b448' }); pauldron(f, 1, '#b0b4ba', { trim: '#d8b448' }); bracers(f, '#3a2416', '#d8b448'); cape(f, '#8a1f2a', { trim: '#d8b448' });
    f.props.plume = hanging(f.head, [0, .68, .34], { w: .12, d: .09, len: .62, n: 3, c: '#c8242e' });                      // a horsehair plume down the back of the helmet
    f.userData.hung = [f.props.cape, { part: f.props.plume, period: 11, gain: 1.5, max: 1.2 }]; },
});
const brakk = person({ // the heavy
  name: 'brakk', skin: SKIN.olive, robe: '#4e4034', wide: .68, tall: 1.2,
  front: compose(worn('#4e4034', 3), plates('#5a5e66', [.02, .62], 3), strap('#2a1c12'), belt('#2a1c12', '#8a8e96', .7)), side: compose(worn('#4e4034', 6), plates('#5a5e66', [.02, .62], 3)),
  skirt: ['#3e3228', .42], legs: '#2e2620', boot: '#1a1410', sleeve: '#4e4034',
  face: { iris: '#8a5a1e', brow: '#1a1210', beard: '#2a1c14', scar: true },
  extras: f => { pauldron(f, -1, '#5a5e66', { k: 1.3, gauntlet: true }); pauldron(f, 1, '#5a5e66', { k: 1.3, gauntlet: true }); part(f.chest, [.74, .16, .46], [0, .68, 0], { all: fur('#6a5a48') }); },
});
const kes = person({ // the duellist
  name: 'kes', skin: SKIN.pale, robe: '#3a2a5a', tall: .96,
  front: compose(worn('#3a2a5a', 4), strap('#1e1630', -1, '#c8ccd2'), g => g.r(.4, 0, .2, .13, SKIN.pale), belt('#1e1630', '#c8ccd2', .68)), side: worn('#3a2a5a', 7),
  skirt: false, legs: '#241c38', boot: '#141020', sleeve: '#4a3870', cuff: '#c8ccd2', hair: '#b4532a',
  face: { iris: '#6a4ab8', brow: '#7a3a1c', lashes: true },
  extras: f => { bracers(f, '#1e1630', '#c8ccd2'); pauldron(f, 1, '#8e92a0', { k: .9 });
    f.props.tail = hanging(f.head, [0, .5, .31], { w: .16, d: .1, len: .6, n: 3, c: '#b4532a' });                          // her hair tied back in a long tail
    f.userData.hung = [{ part: f.props.tail, period: 10, gain: 1.6, max: 1.3 }]; },
});
const oda = soldier(0, { name: 'oda' }); // the shield-bearer
oda.props.shield = createMinecraftShield(oda.handL, { width: .62, height: .94, gripGap: .125 });
const fenn = person({ // the archer
  name: 'fenn', skin: SKIN.dark, robe: '#2f5a34',
  front: compose(worn('#2f5a34', 5), strap('#3a2416'), belt('#3a2416', '#b4b8be', .66)), side: worn('#2f5a34', 8),
  skirt: ['#2a4e2e', .34], legs: '#3a3024', boot: '#241a10', sleeve: '#2f5a34', tall: 1.0,
  face: { iris: '#2e7a3a', brow: '#141010' },
  extras: f => { hood(f.head, '#274a2c', { c: '#d8d2c0', fur: true }); bracers(f, '#3a2416'); part(f.chest, [.16, .36, .12], [.12, .2, .24], { all: worn('#5a3a20', 4), top: '#d8d8d8' }, null, [0, 0, -.25]); // a quiver, clear of the hood when the head tips back
    // the hood's brow strip is built exactly as wide as the head (0.5 m), so each of its ends lies in the plane of the
    // head's side over a sliver 6 cm by 1 cm (under the hood's side panel: never seen). That is the flush pair
    // check-film-outfits.mjs found at 5.1 s in round 02: the area is exactly the check's floor, and the chest's
    // breathing shear tips it over. A strip 3% wider ends inside the fur posts and shares a plane with nothing.
    for (const m of f.head.children) { const p = m.geometry?.parameters; if (m.isMesh && p && Math.abs(p.width - .5) < 1e-3 && Math.abs(p.height - .08) < 1e-3 && Math.abs(p.depth - .06) < 1e-3) m.scale.x = 1.03; } },
});
const guards = [0, 1, 2, 3].map(i => soldier(i + 1));
await Promise.all([arm(rook, 'iron_sword', 1.05, { guard: true }), arm(brakk, 'mace', 1.1, { depth: .11 }), arm(kes, 'netherite_sword', 1.38), arm(oda, 'iron_sword', 1.0),
  ...guards.map((g, i) => arm(g, ['stone_sword', 'iron_sword', 'iron_axe', 'stone_sword'][i], 1.0, { guard: i < 2 }))]); // (the captain, the sergeant and the recruit: the swords of the swing, the salute and the drill)
// the game's bow, held at the middle of its stave (the item sprite is built from its corner, as a sword is from its hilt)
fenn.props.bow = await createMinecraftSword(fenn.handL, 'bow', { length: 1.15, depth: .05 });
A.gripAtMiddle(fenn.props.bow);
const cast = [rook, brakk, kes, oda, fenn, ...guards];
// Round 06 (the user: "as if the sword is going to fall out of the hand"): every fist of this cast turns with its wrist (a cube, so a turned fist is a
// fist and not a paddle). As the rig builds a figure the hand is a block fixed on the forearm, and a wrist key turns only the sword in it.
for (const a of cast) wristFists(a);
for (const a of cast) scene.add(a);
const dust = A.createDust(scene, { color: 0xd8c4a0 });

const D = await createDirector({ story, stage, cast, audioDir: null });
const M = createMoves({ rook, brakk, kes, oda, fenn, guards }, { GY, pose: (fig, w, t, q) => D.act(fig, w, t, q), hung: fig => fig.userData.hung ?? [] });
const { T_RAISE, T_HANDS, T_POINT, T_DOWN, T_TK, T_SLAM, T_HIT, T_LAND, T_WHIP, T_THRUST, T_BLOW, ANSWER, ANSWER2 } = M.times;
// what the moves need standing on the set (the arms act: a staff planted in the yard, a pennant at its head)
for (const p of M.props ?? []) if (p.kind === 'staff') { const s = part(scene, [.07, p.height, .07], [p.at[0], p.at[1] + p.height / 2, p.at[2]], { all: pixels('#5a3a20', 1, 8, .12, 3) }); part(s, [.46, .3, .025], [.265, p.height / 2 - .2, 0], { all: worn('#8a1f2a', 5) }); }
// Act VII's canes (round 08): a stump and jointed lengths, each length a mesh of its own (it falls when it is cut and lies where it fell). They are
// not figures: compactCast leaves them alone. Shown only while Act VII plays (reset, below): every older act has the yard as it was.
for (const p of M.props ?? []) if (p.kind === 'stump' || p.kind === 'cane') {
  part(p.group, p.size, [0, 0, 0], p.kind === 'stump' ? { all: pixels('#5a3a20', 3, 2, .16, 5), top: pixels('#8a6a40', 3, 3, .12, 7) }
    : { all: pixels('#a8b84a', 1, Math.max(1, Math.round(p.size[1] / .13)), .22, Math.round(p.size[1] * 100)), top: pixels('#e0dca0', 1, 1, .04, 1), bottom: pixels('#e0dca0', 1, 1, .04, 2) });
  p.group.visible = false; scene.add(p.group);
}
scene.add(M.set);                                                          // (what has left a hand in Act VII lies in it)
const B7 = M.times.BASICS;
D.expressions('rook', [[0, 'stern'], [AT.line, 'knowing'], [AT.command, 'stern'], [T_RAISE - .1, 'fierce'], [AT.fallBefore, 'calm'], [AT.fall, 'determined'], [T_WHIP - .1, 'fierce'], [T_WHIP + .5, 'proud']]);
D.expressions('brakk', [[0, 'bored'], [AT.line, 'sulk'], [AT.run, 'fierce'], [T_TK, 'angry'], [AT.basics, 'angry'], [B7.T_BLOWS[0] - .2, 'fierce'], [B7.T_KICK, 'shock'], [B7.T_KICK + .5, 'strain']]);
D.expressions('kes', [[0, 'calm'], [AT.line, 'knowing'], [AT.blowBefore, 'calm'], [AT.blow, 'determined'], [T_BLOW - .4, 'fierce'], [T_BLOW + 1, 'stern']]);
D.expressions('oda', [[0, 'calm'], [AT.line, 'curious'], [AT.blow, 'stern'], [T_BLOW - .3, 'strain'], [T_BLOW + 1.1, 'worried']]);
D.expressions('fenn', [[0, 'calm'], [AT.line, 'warm']]);
guards.forEach((g, i) => D.expressions(g.name, [[0, 'stern'], [T_RAISE + ANSWER[i] * F - .1, 'excited'], [AT.run, 'fierce'], [T_HIT, i === 3 ? 'shock' : 'fierce'], [AT.armsBefore, 'stern'], [AT.arms, i === 0 ? 'knowing' : 'determined'], [M.times.T_SKY - .1, i === 0 ? 'knowing' : 'proud'], [M.times.T_JAB - .2, i === 0 ? 'calm' : 'fierce'], [M.times.T_JAB, i === 0 ? 'strain' : 'fierce'], [M.times.T_JAB + .7, i === 0 ? 'knowing' : 'determined'], [M.times.T_PUSH - .1, i === 0 ? 'fierce' : 'strain'], [M.times.T_PUSH + .1, i === 0 ? 'fierce' : 'shock'], [M.times.T_GRAB + .3, i === 0 ? 'stern' : 'worried'],
  // Act VII: the recruit (i = 1) works; the three a blade reaches (3: thrown, 0: folded, 2: to his knees) come on fierce and are struck
  ...(i === 1 ? [[AT.basics, 'determined'], [B7.T_CUT - .25, 'fierce'], [B7.CUT.chain, 'determined'], [B7.T_CUTS[0] - .15, 'fierce'], [B7.CUT.dodge, 'stern'], [B7.T_BLOWS[0] - .1, 'shock'], [B7.T_BLOWS[0] + .4, 'determined'], [B7.T_BLOWS[2] - .1, 'worried'], [B7.CUT.kick, 'determined'], [B7.T_KICK - .2, 'fierce'], [B7.T_KICK + .6, 'stern'], [B7.CUT.thrown, 'fierce'], [B7.T_KNEES + .6, 'stern']]
    : [[AT.basics, 'fierce'], [[B7.T_FOLD, 0, B7.T_KNEES, B7.T_THROWN][i], 'shock']])]));

// ------------------------------------------------------------------ dust, the shock ring, the layers
for (const e of M.events) dust.burst(e, e.n);
const ring = new T.Mesh(new T.RingGeometry(.82, 1, 40), new T.MeshBasicMaterial({ color: new T.Color(0xfff4dc).multiplyScalar(1.6), transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
ring.rotation.x = -PI / 2; ring.position.set(M.marks.X_LAND + 1.5, GY + .06, M.marks.RZ); ring.visible = false; scene.add(ring);
function settle() { for (const a of cast) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a); } }
function reset(t, shot) {
  // Act VII's canes are in the picture only while it plays, and what it moved is put back for every other act (a dropped sword into its hand)
  const act7 = shot?.scene === 'basics'; for (const p of M.props ?? []) p.group.visible = act7; if (!act7) M.basics.away();
  dust.update(t);
  const u = (t - T_HIT) / (7 * F); ring.visible = u > 0 && u < 1;
  if (ring.visible) { ring.scale.setScalar(.4 + 3.4 * (1 - (1 - u) ** 2)); ring.material.opacity = .8 * (1 - u) ** 1.5; }
}

// ------------------------------------------------------------------ shots: the moves' cameras, lit by the look rig
// This cast is dark-skinned, and no look exposes a dark skin (the looks read pale and ruddy skins only): every shot gets a
// warm bounce beside the lens, which lifts the figures and leaves the scene's sun where it is, and a shot may name its
// key side (`side: 'face'` in the moves' shot list). 0.9 for the one pale face of the line-up (1.2 took it to 165 of 255).
const BOUNCE = { color: '#f2c8a8', intensity: .9, az: 14, el: -10 };
const shots = rig.shots(M.shots.map(({ look, subject, size, side, ...s }) => ({ ...s, look: { name: look, subject, bounce: BOUNCE, ...(size ? { size } : {}), ...(side ? { side } : {}) } })));
const directors = Object.fromEntries(Object.entries(M.direct).map(([scene_, fn]) => [scene_, t => { fn(t); settle(); }]));

// ------------------------------------------------------------------ sound: steps, cloth and steel on the beats
async function soundtrack() {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * story.duration), SR);
  const E = createEpicSound(ctx, { seed: 23 });
  E.wind(0, story.duration, { gain: .04 });
  E.strings(0, AT.command, ['D3', 'A3', 'F4'], { gain: .03 });
  E.strings(AT.command, AT.run - AT.command, ['Bb2', 'F3', 'D4'], { gain: .034 });
  E.strings(AT.run, AT.fallBefore - AT.run, ['C3', 'G3', 'Eb4'], { gain: .036, trem: .2 });
  E.strings(AT.fallBefore, AT.end - AT.fallBefore, ['D3', 'A3', 'D4'], { gain: .034 });
  E.strings(AT.basics, AT.finish - AT.basics, ['A2', 'E3', 'C4'], { gain: .034, trem: .15 });
  E.swish(T_RAISE - .12, { gain: .16, len: .16 }); E.mail(T_RAISE, { gain: .1 }); E.swish(T_HANDS - .1, { gain: .12, len: .12, pitch: .85 }); E.mail(T_HANDS, { gain: .07 }); // (the swing up, and the sword brought down into both hands)
  ANSWER.forEach((f, i) => { E.swish(T_RAISE + f * F - .1, { gain: .08, len: .14, p: -.3 + i * .15 }); E.grunt(T_RAISE + f * F, { gain: .07, pitch: .9 + i * .08, vowel: 'a', len: .3, p: -.3 + i * .15 }); });
  E.swish(T_POINT - .1, { gain: .14, len: .14 });
  E.swish(T_DOWN - .1, { gain: .14, len: .14, pitch: .9 });
  ANSWER2.forEach((f, i) => E.grunt(T_DOWN + f * F, { gain: .08, pitch: .85 + i * .08, vowel: 'a', len: .4, p: -.2 + i * .12 }));
  { const route = M.parts.heavyRoute; let prev = route(AT.run).phase; for (let t = AT.run; t < T_TK; t += 1 / 240) { const w = route(t); if (Math.floor(w.phase / PI) !== Math.floor(prev / PI)) { E.steps(t, t + .001, { rate: 1000, gain: .2 }); E.mail(t + .01, { gain: .05 }); } prev = w.phase; } }
  E.swish(T_HIT - .16, { gain: .22, len: .2, pitch: .7 }); E.bodyFall(T_SLAM, { gain: .7 }); E.warDrum(T_HIT, { gain: .5, pitch: .75 }); E.grunt(T_HIT + .08, { gain: .12, pitch: 1.05, vowel: 'o', len: .25, p: .2 });
  E.bodyFall(T_LAND, { gain: .5 }); E.mail(T_LAND + .03, { gain: .14, len: .35 }); E.swish(T_WHIP - .12, { gain: .2, len: .16, pitch: 1.1 });
  E.swish(T_THRUST - .1, { gain: .18, len: .14, pitch: 1.2 }); E.shieldHit(T_THRUST, { gain: .32, breaks: false });
  E.swish(T_BLOW - .1, { gain: .24, len: .16, pitch: .8 }); E.shieldHit(T_BLOW, { gain: .55, breaks: false }); E.swordClash(T_BLOW, { gain: .3, heavy: 1.3 }); E.warDrum(T_BLOW, { gain: .4, pitch: .8 });
  // the arms act: cloth and steel on each reach
  for (const [t, pitch] of [[M.times.T_OLD_SKY, 1.0], [M.times.T_OLD_JAB, 1.2], [M.times.T_SKY, 1.0], [M.times.T_JAB, 1.25], [M.times.T_LIFT, .85]]) E.swish(t - .1, { gain: .14, len: .14, pitch, p: -.3 });
  E.swish(M.times.T_PUSH - .08, { gain: .1, len: .1, pitch: .9, p: .3 }); E.bodyFall(M.times.T_PUSH, { gain: .22 }); E.grunt(M.times.T_PUSH + .06, { gain: .09, pitch: 1.0, vowel: 'o', len: .22, p: -.2 }); E.mail(M.times.T_GRAB, { gain: .08 });
  // Act VII: steel through the air and through a cane, the mace's heavier air, cloth and feet, a sole on a belly, bodies on the ground
  E.swish(B7.T_POINT - .1, { gain: .16, len: .12, pitch: 1.25, p: -.2 }); E.swish(B7.T_CUT - .16, { gain: .2, len: .5, pitch: .6, p: -.2 }); // (the cut is shown at a fifth: its air is long and low)
  B7.T_CUTS.forEach((t, i) => E.swish(t - .08, { gain: .18, len: .12, pitch: [1.1, 1.3, .95, 1.2][i], p: -.1 + i * .1 }));
  B7.T_BLOWS.forEach((t, i) => { E.swish(t - .12, { gain: .22, len: .2, pitch: [.7, .62, .74][i], p: -.3 }); E.mail(t - .05, { gain: .06 }); });
  E.steps(B7.T_BLOWS[2] - .06, B7.T_BLOWS[2] - .059, { rate: 1000, gain: .16 });
  E.swish(B7.T_BACK - .12, { gain: .22, len: .2, pitch: .68, p: -.3 }); E.swish(B7.T_KICK - .08, { gain: .12, len: .1, pitch: 1.0, p: .1 });
  E.bodyFall(B7.T_KICK, { gain: .3 }); E.grunt(B7.T_KICK + .05, { gain: .12, pitch: .8, vowel: 'o', len: .3, p: -.3 }); E.mail(B7.T_KICK + .1, { gain: .1, len: .3 });
  for (const [t, land, gain] of [[B7.T_THROWN, B7.T_THROWN + .3, .4], [B7.T_FOLD, B7.FLAT1, .5], [B7.T_KNEES, B7.FLAT2, .5]]) {
    E.swish(t - .1, { gain: .2, len: .14, pitch: .9, p: -.2 }); E.grunt(t + .04, { gain: .1, pitch: 1.0, vowel: 'a', len: .2, p: .3 }); E.bodyFall(land, { gain }); E.mail(land + .03, { gain: .1, len: .3 });
  }
  E.bodyFall(B7.T_KNEES + 4 / 30, { gain: .25 }); E.mail(B7.LET1 + .28, { gain: .08 }); E.mail(B7.LET2 + .28, { gain: .08 }); // (knees on the ground; what each man held, landing)
  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

// Theater Mode: every figure is drawn in a few calls (cineCompact.js). ?compact=0 draws the figures' own pieces; the checks' pages do too.
const compacted = compactCast(cast, { rig });
await D.mount({ shots, directors, reset, light: () => {}, grade: () => 'none', soundtrack, wavBase64, watch: [] });

// ------------------------------------------------------------------ for the checks and the critic
window.pilot.cast = cast;
// for check-film-crowdcam.mjs: no instanced crowd here, only the cast
window.pilot.crowd = () => []; window.pilot.THREE = T; window.pilot.debug = { stage, cast, rig }; window.pilot.compact = Object.assign(compactPilot(), { cast: compacted });
/** check-film-look.mjs: the measured look of the frame just drawn (cineLook.js createLookProbe). */
window.pilot.lookProbe = createLookProbe({ stage, rig, cast, render: t => window.pilot.renderFrame(t) });
window.pilot.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration }));
/**
 * film/scripts/check-film-acting.mjs: stiff bodies, groups in step, beats without wind-up, slow strikes, flat landings.
 * The three "Before" stretches show those faults on purpose and are skipped; { before: true } (the script's --before)
 * checks them instead, with the even blow and the even fall declared: the check must then find them.
 */
const AFTER = M.shots.map((s, i) => [s, M.shots[i + 1]?.at ?? story.duration]).filter(([s]) => !s.name.startsWith('Before')).map(([s, end]) => [s.at, end]);
window.pilot.checkActing = ({ before = false, ...o } = {}) => A.auditActing({ render: t => window.pilot.renderFrame(t), camera: stage.camera, duration: story.duration, fps: story.fps, cast, groups: M.groups, cuts: M.cuts,
  ...(before ? { actions: M.beforeActions, landings: M.beforeLandings, skip: AFTER } : { actions: M.actions, landings: M.landings, skip: M.before }), ...o });
/** The numbers of each beat as played (frames at 30 fps), for the delivery and the critic: the tip's speed profile. */
window.pilot.actingReport = () => M.actions.map(a => {
  const P = []; for (let i = -30; i <= 30; i++) { window.pilot.renderFrame(a.at + i * F); a.who.updateMatrixWorld(true); P.push(a.tip.getWorldPosition(new T.Vector3())); }
  const s = A.strikeProfile(P, 30); return { name: a.name, who: a.who.name, at: +a.at.toFixed(3), strike: s.strike, wind: s.wind, rise: s.rise, topHeld: s.topHeld, holdFrames: s.holdFrames, back: +s.back.toFixed(2), held: s.held, top: +(s.top * 30).toFixed(1) };
});
window.pilot.measure = (name, t) => { window.pilot.renderFrame(t); return A.measure(cast.find(a => a.name === name)); };
window.pilot.times = M.times;
// the controls, meant (the scout's FROZEN, 2026-12-17): the two BEFORE demonstrations show a body with no life laid over its held pose, beside the ones that live
const stillSpan = name => { const i = shots.findIndex(s => s.name === name); return [shots[i].at, shots[i + 1]?.at ?? story.duration]; };
window.pilot.stillAllow = [
  ...['fenn', 'rook', 'kes', 'oda'].map(who => ({ who, from: stillSpan('Before: the rig by itself')[0], to: stillSpan('Before: the rig by itself')[1], why: 'BEFORE: the rig by itself, one held pose with no idle over it: the control of the line-up' })),
  { who: 'oda', from: stillSpan('Before: an even blow, an upright body')[0], to: stillSpan('Before: an even blow, an upright body')[1], why: 'BEFORE: an even blow on an upright body, the control of the sergeant\'s blow' }];
// the contact the story means (the scout's INTO, 2026-12-16): the sergeant's left fist is closed on the recruit's right forearm from the grab to the end of Act VI (the heads were measured clear of each other: 10 cm and more)
window.pilot.solidsAllow = [{ a: 'guard1', b: 'guard2', from: M.times.T_GRAB - .15, to: M.times.T_GRAB + 2.3, why: "the sergeant's fist is closed on the recruit's forearm (the grab, \"he steps in on the arm he holds\")" }];

// ------------------------------------------------------------------ nothing through anything solid (check-film-solids.mjs)
const PASS = new Set([0, B.POPPY, B.DANDELION, B.SHORT_GRASS, B.TALL_GRASS].filter(x => x !== undefined));
const solidAt = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return !!id && !PASS.has(id); };
const shownIn = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
/**
 * Every 1/12 s (or at `times`): each shown actor's hips, chest, head, hands and soles, and three points along whatever
 * it holds, against the world's blocks; every blade against the shield (a point more than 5 cm behind the board, on
 * the bearer's side, has gone through it); and the lens against the blocks.
 */
window.pilot.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 12, times } = {}) => {
  const found = [], P = new T.Vector3(), Q = new T.Vector3(), shield = oda.props.shield;
  const note = (what, through, t) => { const f = found.findLast(o => o.what === what && o.through === through); if (f && t - f.to < .3) f.to = t; else found.push({ what, through, from: t, to: t }); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (const t of ts) {
    window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    if (solidAt(stage.camera.position.x, stage.camera.position.y, stage.camera.position.z)) note('the camera', 'a block', t);
    for (const a of cast) {
      if (!shownIn(a)) continue;
      const pts = [['hips', a.hips.getWorldPosition(P.clone())], ['chest', a.chest.getWorldPosition(P.clone())], ['head', a.head.getWorldPosition(P.clone()).add(Q.set(0, .3, 0))],
        ['left hand', a.handL.getWorldPosition(P.clone())], ['right hand', a.handR.getWorldPosition(P.clone())],
        ['left foot', A.soleOf(a, 'L').add(Q.set(0, .06, 0))], ['right foot', A.soleOf(a, 'R').add(Q.set(0, .06, 0))]];
      if (a.props.tip) for (const k of [.45, .75, .97]) pts.push([`weapon (${Math.round(k * 100)}% along)`, a.props.weapon.localToWorld(P.set(0, a.props.tip.position.y * k, 0).clone())]);
      for (const [name, p] of pts) if (solidAt(p.x, p.y, p.z)) note(`${a.name}'s ${name}`, `a block at ${[p.x, p.y, p.z].map(Math.floor)}`, t);
      if (a !== oda && a.props.tip && shownIn(oda)) for (const k of [.3, .5, .7, .85, .97]) {
        const p = shield.worldToLocal(a.props.weapon.localToWorld(P.set(0, a.props.tip.position.y * k, 0).clone()));
        if (Math.abs(p.x) < .31 && Math.abs(p.z) < .47 && p.y > -.125 + .05 && p.y < .5) { note(`${a.name}'s blade`, 'the shield', t); break; }
      }
    }
    await new Promise(r => setTimeout(r, 0));
  }
  return found;
};
