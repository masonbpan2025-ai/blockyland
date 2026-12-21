import '../../../cineCanvas.js';
// The Age of Broken Blocks, episode 1 (Ashes of the Oath), clip 1: the Hallowed Citadel from the air, the five realms,
// and Qin (story beats I.1-I.3). Built from its plan,
// clip01/ANNOTATED_STORY.md beside this file (PLAN §n below), and the movie's ANNOTATED_COMMON.md (COMMON §n).
// Never from the old episode (NOTES.md B-01). Where this code departs from the plan, the plan says so too.
//
// Round 02 (2026-12-03, the user's review of clip 1): never more than 3 s of picture without words (GUIDELINE.md §0).
// I.3 is now all under the narrator's one line: the volcanic land, Ignis before his Legion, the bark and the raise, and
// the raised crossbows held for a moment. The ravager, Ignis's walk down the rank, the stare, the correction and the
// walk on are cut. The places stand far apart (round-02/WORLD.md): every Qin mark is written in Qin's own coordinates
// and moved with placeAt('qin', ...); every realm's with its own place.
//
// What a frame does (PLAN §6.8): reset; light the scene; the bodies (Ignis, the four soldiers the lens reads, the
// raise); the Legion's copies; flags, swallows, mist; faces; the lens; the card.
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { createLookRig } from '../../../cineLook.js';
import * as CS from '../../../cineCrowdShots.js';
import { makeUnit, rnd } from '../../../cineArmyBattle.js';
import { createModelArmy } from '../../../cineArmy.js';
import * as SF from '../../../cineFigureSurface.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import * as A from '../../../cineActing.js';
import { faceScript, EMOTIONS } from '../../../cineFaceAct.js';
import { poseFigure } from '../../../ironFigure.js';
import { compactCast } from '../../../cineCompact.js';
import { sequence, frameFor, pushIn, smearOf } from '../../../cineShots.js';
import { mixClip } from './sound.js';
import { withMusic } from './musicTrial.js';
import { wavBase64 } from '../../../claudeSound.js';
import { ship } from '../../../brokenSetsGemini4.js';
import { smoke } from '../../../wedProps.js';
import * as K from './common.js';

const PI = Math.PI, FPS = K.FPS, F = 1 / FPS, G = K.G0;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const V = (x, y, z) => new T.Vector3(x, y, z);
/** A Qin mark, written in Qin's own coordinates (the numbers measured so far), in the world: [x, y, z]. */
const q = (x, y, z) => K.placeAt('qin', [x, y, z]);

// ================================================================== the cut, the times, the words (PLAN §6.1, §6.2)
// (round 02: 909 frames = 30.30 s, 15 shots; every stretch without words 2.5 s or less by the recordings, PLAN §3.1)
// (round 02's fix, 2026-12-03: 866 frames = 28.87 s, 14 shots; every stretch without a meaningful sound (film/README.md
// guideline 13: lines, the bark, the clack, the grunt) 2.51 s or less by the recordings, PLAN §3.1. n-five 0.30 s earlier (F-10), and with it every shot and
//  time after it; S11 is CROWD_SHOTS S1's pass-and-rise (F-03); S15 is cut and S14 runs on as the hold (F-07); the clip
//  ends 1.36 s after n-five-qin's recording, so that clip 2 opens inside the 3 s across the cut: PLAN §3.1)
export const CUT = [
  { id: 'citadelHigh', frames: 165, scene: 'citadelAir', big: true },
  { id: 'palaceGold', frames: 87, scene: 'citadelAir', big: true },
  { id: 'gateAndMoat', frames: 81, scene: 'citadelAir', big: true },
  { id: 'citadelWhole', frames: 74, scene: 'citadelAir', big: true },
  { id: 'beyondWalls', frames: 78, scene: 'landAir', big: true },   // the city alone on its plain, under the clouds; the card; "Around it"
  { id: 'realmQin', frames: 33, scene: 'realms' },                   // "stood": each realm's banner over its own land
  { id: 'realmChu', frames: 33, scene: 'realms' },
  { id: 'realmQi', frames: 33, scene: 'realms' },
  { id: 'realmYan', frames: 33, scene: 'realms' },
  { id: 'realmJin', frames: 33, scene: 'realms' },
  { id: 'qinLand', frames: 58, scene: 'qin', big: true },            // "In the volcanic west": along the front rank, out and up over the lava
  { id: 'ignisHero', frames: 51, scene: 'qin' },                     // "Warlord Ignis": before his Legion
  { id: 'ignisBark', frames: 27, scene: 'qin' },                     // "and his Redstone": the bark, an order before the host
  { id: 'legionRaise', frames: 80, scene: 'qin' },                   // "Legion": the few raise against the sky, and hold
]; // 866 frames = 28.867 s
export const SHOTS = sequence(0, CUT, { fps: FPS });
const AT = Object.fromEntries(SHOTS.map(s => [s.id, s.at])), END = Object.fromEntries(SHOTS.map((s, i) => [s.id, SHOTS[i + 1]?.at ?? SHOTS.end]));
const CUT_TIMES = SHOTS.slice(1).map(s => s.at);
const SHOT_OF = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
// OPEN, FIVE, QIN: the lines' starts. CARD: the chapter card, inside the gap before n-five. BARK: the bark's peak, on
// "Red-" of "his Redstone Legion" (the line's phrase at 25.67-26.15). RAISE: the Legion's raise (each man's strike from
// here to 2.5 frames later), on "Le-" of "Legion" (26.17-27.10). END: the clip's end, 1.36 s after the line's recording
// (27.51) and 1.77 s after its voice (27.10): PLAN §3.1. (round 02's fix: FIVE 15.65 -> 15.35 and the card 13.60-15.62 ->
// 13.35-15.30 (F-10); QIN and every time after it 0.30 s earlier with it, so the gap n-five -> n-five-qin stays 2.68 s
// by the voice; END 30.30 -> 28.867 (F-07, F-10))
export const E = { OPEN: 1.10, CARD: [13.35, 15.30], FIVE: 15.35, QIN: 21.75, BARK: 25.75, RAISE: 26.33, CLACK: 26.38,
  GRUNT: 26.40, END: 28.867 };

export const LINES = [
  { id: 'n-open', start: E.OPEN,
    en: 'Before the age of broken blocks, one imperial laurel ruled from a palace of marble and gold: the Hallowed Citadel.',
    zh: '在方块破碎的纪元之前，一顶帝国桂冠统御着大理石与黄金铸就的宫殿——镐京。',
    parts: [
      { at: 0, en: 'Before the age of broken blocks,', zh: '在方块破碎的纪元之前，' },
      { at: 2.05, en: 'one imperial laurel ruled', zh: '一顶帝国桂冠统御着' },
      { at: 4.49, en: 'from a palace of marble and gold:', zh: '大理石与黄金铸就的宫殿——' },
      { at: 10.06, en: 'the Hallowed Citadel.', zh: '镐京。' },
    ] },
  { id: 'n-five', start: E.FIVE, en: 'Around it stood five great realms.', zh: '王冠之下，屹立着五大王国。' },
  { id: 'n-five-qin', start: E.QIN, en: 'In the volcanic west, Warlord Ignis and his Redstone Legion.',
    zh: '西方火山峡谷，是秦国——秦襄公和他的红石军团。' },
];

// No fade at a seam (film/README.md, "Making a movie clip by clip"; ANNOTATED_COMMON.md §10.4, 2026-12-03): fadeOut 0,
// a straight cut into clip 2 (the director's default is 1.2, so the 0 is written); fadeIn 1.0 stays, because clip 0
// ends on its title over black (CONTINUITY 6.4, P.7).
const story = { id: 'broken-blocks-1-clip01', title: '镐京与秦', englishTitle: 'The Hallowed Citadel and the realm of Qin',
  noTitle: true, noEndCard: true, english: true, fadeIn: 1.0, fadeOut: 0, duration: E.END, fps: FPS, posterTime: 12.4, lines: LINES, labels: [] };

// Sound as data (PLAN §6.7; ANNOTATED_COMMON.md §10, "Sound"), mixed by clips/sound.js. One row a cue: its kind, its
// time (`at`, or `from`-`to`, cut on the picture's cuts), its recipe in sound.js and its level in dB against the
// recipe's own. `meaningful`: a story sound, for the 3-second rule (film/README.md guideline 13): the bark, the clack,
// the grunt. The music, the bells, the birds, the frogs, the gulls, the hammer and the wind are not (the animals here are
// background: they serve no plot). (2026-12-03: the soundtrack; what each cue is and how loud is in EP/sound/clip01/SOUND.md)
const S_ = Object.fromEntries(SHOTS.map((s, i) => [s.id, [s.at, SHOTS[i + 1]?.at ?? SHOTS.end]]));
export const SOUND = [
  // ---- music: the main theme, horns over strings, wide and slow (D minor: i, VI, III, VII); strings alone from Qin;
  // low plucked strings and a hide drum under the Legion from 25.3; the last note on the raise, dead before the end
  { kind: 'MUSIC', recipe: 'strings', gain: 0, chords: [
    [0.0, 4.3, ['D3', 'A3', 'F4']],
    [4.4, 4.3, ['Bb2', 'F3', 'D4'], ['F3', 'Bb3']],
    [8.8, 4.4, ['F3', 'C4', 'A4'], ['C4', 'F4']],
    [13.3, 2.2, ['C3', 'G3', 'E4'], ['G3', 'C4', 'E4']],          // the card: the horns lift in the gap (13.29-15.35)
    [15.5, 3.0, ['D3', 'A3', 'F4']],
  ], what: 'the main theme: horns over strings, wide and slow' },
  { kind: 'MUSIC', recipe: 'strings', gain: 0, release: .6, chords: [[18.6, 2.85, ['Bb2', 'F3', 'D4'], ['D4', 'F4']]], what: 'the realms; the horns in the gap (19.24-21.75), let go on the cut to Qin' },
  { kind: 'MUSIC', recipe: 'strings', gain: -2, bright: .7, release: 1.1, chords: [[21.667, 3.4, ['A2', 'E3', 'C4']]], what: 'Qin: strings alone, low' },
  { kind: 'MUSIC', recipe: 'pulse', gain: 0, plucks: [[25.3, 'A2', .9], [25.75, 'E2', .7], [26.38, 'A2', .5]], drums: [25.3, 25.75], what: 'low plucked strings and a hide drum under the Legion; the last pluck on the raise, dead 2 s before the end' },
  // ---- the Citadel (S01-S04): wind high up, the city's bells far below, swallows round the towers (on screen in S01, near in S03)
  { kind: 'AMBIENCE', recipe: 'wind', from: 0, to: S_.beyondWalls[0], gain: 0, high: 1.15 },
  { kind: 'AMBIENCE', recipe: 'bells', at: [1.8, 4.2, 6.6], notes: ['D4', 'A3', 'F4'], gain: 0, pan: -.2 },
  { kind: 'AMBIENCE', recipe: 'take', take: 'sfx-swallows', from: S_.citadelHigh[0] + 1.6, to: S_.citadelHigh[1], gain: -10, pan: .3, offset: 0 },
  { kind: 'AMBIENCE', recipe: 'take', take: 'sfx-swallows', from: S_.gateAndMoat[0], to: S_.gateAndMoat[1], gain: 0, offset: .4 },
  // ---- beyond the walls and the five realms (S05-S10): high wind under the clouds; each realm 1.1 s of its own
  { kind: 'AMBIENCE', recipe: 'wind', from: S_.beyondWalls[0], to: S_.realmJin[1], gain: -3, high: 1.3 },
  { kind: 'AMBIENCE', recipe: 'wind', from: S_.realmQin[0], to: S_.realmQin[1], gain: 6, high: .8, gust: .6 },          // Qin: hot wind
  { kind: 'AMBIENCE', recipe: 'lava', from: S_.realmQin[0], to: S_.realmQin[1], gain: 1 },
  { kind: 'AMBIENCE', recipe: 'take', take: 'sfx-swamp', from: S_.realmChu[0], to: S_.realmChu[1], gain: 0, offset: .5 },  // Chu: frogs, dripping
  { kind: 'AMBIENCE', recipe: 'take', take: 'sfx-harbour', from: S_.realmQi[0], to: S_.realmQi[1], gain: -11, offset: .5 }, // Qi: gulls, surf
  { kind: 'AMBIENCE', recipe: 'wind', from: S_.realmYan[0], to: S_.realmYan[1], gain: 3, high: 1.6, gust: 1 },          // Yan: a cold gust
  { kind: 'AMBIENCE', recipe: 'anvil', at: [S_.realmJin[0] + .2, S_.realmJin[0] + .62], gain: 0, pan: .25 },              // Jin: a hammer on an anvil
  // ---- Qin (S11-S14): hot wind over rock, the slow bubble and spit of lava, banners cracking; at full level to the end
  { kind: 'AMBIENCE', recipe: 'wind', from: S_.qinLand[0], to: E.END, gain: 5, high: .8, gust: .5 },
  { kind: 'AMBIENCE', recipe: 'lava', from: S_.qinLand[0], to: E.END, gain: 5 },
  { kind: 'AMBIENCE', recipe: 'flags', from: S_.qinLand[0], to: E.END, gain: 3 },
  // ---- the story sounds: Ignis's bark (on "Red-"), the raise's clack and the Legion's grunt (on "Le-")
  { kind: 'VOICE', recipe: 'voice', id: 'ignis-bark', at: E.BARK, gain: -13, room: .3, meaningful: true, what: 'Ignis barks: "Hah!" (one syllable, no word)' },
  { kind: 'SFX', recipe: 'crossbowRaise', at: E.CLACK, gain: -4, meaningful: true, what: 'a hundred wooden stocks raised at once: one sharp clack, leather creaking' },
  { kind: 'CROWD', recipe: 'crowd', ids: [1, 2, 3, 4, 5, 6].map(k => `legion-grunt-${k}`), at: E.GRUNT, spread: .03, gain: -4, meaningful: true, what: 'the Legion: one short grunt in unison, "Hut!"' },
];

// ================================================================== the world (COMMON §1) and its light (PLAN §3.3)
// (round 02: the places far apart; only the places this clip shows are built, WORLD.md §8)
const W = await K.buildWorld({ gameLand: true, places: ['citadel', 'qin', 'chu', 'qi', 'yan', 'jin'] });
const { stage } = W, { scene } = stage;
stage.groundPlane.material.color.set(0x5d7a3e);
stage.camera.far = 700; stage.camera.updateProjectionMatrix();
K.applyLight(stage, K.LIGHT_I, 'citadelAir');
const rig = createLookRig(stage, { default: 'natural' });
K.gameLook(stage); // (the game's sky, fog and shader passes: guideline 15; one shared call)
// (round 02's fix, F-08) the clouds raised 25 m, to 87-105 m: S05's lens stands under them
if (stage.clouds) stage.clouds.position.y += 25;
// (round 02's fix, F-12) the Great Beacon's crystal, "small and bright" (STORY I.1): an unlit warm-white cube over the
// beacon block on the mountain's tower (found in the world, BLOCKS.BEACON under SITES.peak) and a soft glow round it
const BEACON_AT = (() => { const [bx, bz] = [-82, -82]; for (let y = 160; y > 0; y--) if (stage.world?.getVoxel?.(bx, y, bz) === 208) return [bx + .5, y + .5, bz + .5]; return [-81.5, 60.5, -81.5]; })();
{ const g = new T.Group(); g.position.set(...BEACON_AT); scene.add(g);
  g.add(new T.Mesh(new T.BoxGeometry(1.06, 1.06, 1.06), new T.MeshBasicMaterial({ color: 0xfff6dc, toneMapped: false, fog: false })));
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,248,224,1)'); gr.addColorStop(.12, 'rgba(255,244,214,.95)'); gr.addColorStop(.3, 'rgba(255,236,190,.45)'); gr.addColorStop(1, 'rgba(255,230,180,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const halo = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
  halo.scale.set(7, 7, 1); g.add(halo); g.userData.compact = false; } // (a light through fog: neither the crystal nor its glow is fogged, so it stays a small bright point in S01's haze)

// ------------------------------------------------------------------ set pieces (PLAN §3.8)
// The Citadel's flags (I-03). The towers' tops are stepped spires (probe towers.mjs): a pole stands on the spire's
// shoulder one metre off its end rod, toward S01's lens, and its cloth turns to that lens. (The Citadel's offset is 0.)
const S01_LENS = V(64, 52, 137);
const yawTo = (from, to) => Math.atan2(to.x - from[0], to.z - from[2]);
const TOWERS = [ // [block x, block z, foot y (the shoulder's top)]
  [-20, -14, 31], [76, -14, 31], [-20, 78, 31], [76, 78, 31],
  [-20, 22, 27], [-20, 50, 27], [76, 22, 27], [76, 50, 27], [2, -14, 27], [58, -14, 27],
  [22, 77, 27], [36, 77, 27], [29, -28, 61],
];
const FLAGS = [];
for (const [bx, bz, fy] of TOWERS) {
  const c = [bx + .5, fy, bz + .5], d = V(S01_LENS.x - c[0], 0, S01_LENS.z - c[2]).normalize();
  const foot = [c[0] + d.x * 1.0, fy, c[2] + d.z * 1.0];
  FLAGS.push(K.poleFlag(scene, 'citadel', foot, { yaw: yawTo(foot, S01_LENS), h: 6, w: 3 }));
}
FLAGS.push(K.poleFlag(scene, 'citadel', [29.5, 14, 77.5], { yaw: yawTo([29.5, 14, 77.5], S01_LENS), h: 6, w: 3 })); // over the gate
// The realms (PLAN §3.8, §5 S06-S10; round 02's fix, F-02): each realm's banner flown from its own building, near the lens
// and 25-35% of the frame's height, and its land behind it to its own horizon, the landmark in the middle distance; no
// tower top and no beacon block in the frame. `foot` is the pole's foot ON the building (measured with fix/probe.mjs:
// Qin's war tent, Chu's stilt deck, Qi's arcade along the quay, Yan's ice wall, Jin's copper corner tower), `lens` and
// `look` the lens's first key; all in the realm's own coordinates, moved to its place. Each banner turns its face to
// its lens with its cloth to the right of the pole (the same for the five), and each shot opens on the same phase of
// the cloth's swing (`swing` below): the five read as one motion, cut on the swing. The lens pushes 1.3 m toward its
// look over the shot's 1.10 s (1.2 m/s). A key may be tried without a rebuild through globalThis.__scout[id] = { lens,
// look, fov, foot } (own coordinates: fix/scout.mjs); the film never sets it.
const REALM_SHOTS = {
  // Qin: on the ridge of the east war tent; over the Legion's tents and ranks to the mesas and the lava channels glowing
  // between them, the red-brown hills on the horizon (8.5 m up, 10 degrees down)
  realmQin: { realm: 'qin', foot: [-72, 7, 2], h: 4.6, w: 1.8, lens: [-61.3, 12.5, -2.1], look: [-104, 4, 26], fov: 38 },
  // Chu: on the dock at the foot of the stilt tower; the tower with its teal lanterns, the black water, mangroves and the
  // mist going away (10.5 m over the water, 9 degrees down)
  realmChu: { realm: 'chu', foot: [-71, 6, 40.5], h: 7, w: 1.8, lens: [-78, 14.5, 51], look: [-50, 9, 30], fov: 38 },
  // Qi: on the arcade along the quay; the lighthouse, the gold-sailed ships at the piers and the open sea (13 m over the
  // sand, 1.5 m over the arcade's top: its wall; 9 degrees down)
  realmQi: { realm: 'qi', foot: [96.5, 15, -1.5], h: 2.8, w: 1.8, lens: [95.5, 17, -14], look: [117, 8, 36], fov: 38 },
  // Yan: on the ice wall's south-east corner, seen from outside the south wall; over the ice crenels and the snowy spruce
  // to the great white peak in the north-east (10 m over the snow, looking 3 degrees up so the peak's top is in the frame;
  // the keep's dark tower out of the frame on the left. Tried on the bundle, fix/scout/r6-r8: from the west side the
  // spruce hid the peaks, and the tower filled a side)
  realmYan: { realm: 'yan', foot: [104.5, 12, -66], h: 3, w: 1.8, lens: [100, 14, -55], look: [130, 17, -100], fov: 38, push: .5 },
  // Jin: on its copper corner tower; the keep's copper top over the walls and the plains (14.6 m up, 1.6 m over the
  // tower's battlement; 6.4 degrees down)
  realmJin: { realm: 'jin', foot: [26.5, 17, -65.5], h: 3, w: 1.8, lens: [38, 18.6, -60], look: [8, 14, -88], fov: 40 },
};
const scoutOf = id => globalThis.__scout?.[id] ?? null;
const realmKey = id => { const r = REALM_SHOTS[id], o = scoutOf(id) ?? {}; return { ...r, ...o }; };
const REALM_FLAG = {};
for (const [id, r] of Object.entries(REALM_SHOTS)) {
  const foot = K.placeAt(r.realm, r.foot), lens = V(...K.placeAt(r.realm, r.lens));
  const f = K.poleFlag(scene, r.realm, foot, { yaw: yawTo(foot, lens), h: r.h, w: r.w }); f.userData.at0 = foot[0];
  REALM_FLAG[id] = f;
}
/** The banner of a realm shot where its key puts it (a scouted foot moves the pole; its face turns to the lens). */
function placeRealmFlag(id) {
  const k = realmKey(id), f = REALM_FLAG[id], foot = K.placeAt(k.realm, k.foot), lens = V(...K.placeAt(k.realm, k.lens));
  f.position.set(...foot); f.rotation.y = yawTo(foot, lens);
}
const SWALLOWS = K.swallows(scene, [[22.5, 24, 77.5], [36.5, 24, 77.5], [30.5, 14.5, 101]], 5); // (round 02's fix, F-11: the third flock within 6-10 m of S03's lens)
// Chu's mist over its own water (Chu's box x -100..-58, z 15..84 in its own coordinates); Qi's ships at its piers
const [mx0, mz0] = K.placeAt('chu', [-100, 15]), [mx1, mz1] = K.placeAt('chu', [-58, 84]);
const MIST = K.mist(scene, [mx0, mz0, mx1, mz1]);
for (const z of [19.5, 49.5]) { const s = ship(scene, { sail: '#e8c040', trim: '#8e1814' }); s.position.set(...K.placeAt('qi', [112, 3.9, z])); s.rotation.y = -PI / 2; }
// (round 02's fix, F-03) the lava glows: every lava block of Qin's channels and pools (found in the world: block 13 at
// y 3 in Qin's box) gets a thin unlit sheet of molten yellow-orange just over its surface, its brightness rippling slowly,
// so the lava reads as light between the mesas against the orange of the red sand; one mesh, one draw (INVENTIONS I-19)
// Jin's forges (STORY I.2, round 02's fix, F-02: "a copper-topped keep in the north with the smoke of its forges rising"):
// a column of grey puffs over each smithy's roof ridge (Jin's own (21.5, 9.6, -71.5) and (-0.5, 9.6, -71.5)), the film
// kit's own smoke (wedProps.smoke: opaque puffs, so they never re-sort as the lens moves), made 1.6 times as large
// (INVENTIONS I-24)
const FORGE_SMOKE = [[21.5, 9.6, -71.5, 5], [-0.5, 9.6, -71.5, 6]].map(([x, y, z, seed]) => { const g = smoke(scene, K.placeAt('jin', [x, y, z]), { n: 18, seed }); g.scale.setScalar(1.6); return g; });
const LAVA_GLOW = (() => {
  const [x0, z0] = K.placeAt('qin', [-160, -80]), [x1, z1] = K.placeAt('qin', [-33, 47]), pos = [], col = [], idx = [];
  for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) for (let z = Math.min(z0, z1); z <= Math.max(z0, z1); z++) {
    if (stage.world?.getVoxel?.(x, G - 1, z) !== 13) continue;
    const b = pos.length / 3, k = .85 + .3 * ((Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1 + 1) % 1;
    pos.push(x, G - .08, z, x, G - .08, z + 1, x + 1, G - .08, z + 1, x + 1, G - .08, z);
    for (let v = 0; v < 4; v++) col.push(1.0 * k, .55 * k, .12 * k);
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeBoundingSphere();
  const mat = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .85, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: true });
  const m = new T.Mesh(geo, mat); m.name = 'the lava glow of Qin'; m.userData.compact = false; scene.add(m);
  return { mesh: m, update: t => { mat.opacity = .78 + .12 * Math.sin(t * 1.3); } };
})();

// ================================================================== the cast (PLAN §3.6)
const ignis = await K.makeFigure('ignis', null, { name: 'ignis' });
const SOLDIER_K = [9, 10, 11, 12], SOLDIER_NAMES = ['qin9', 'qin10', 'qin11', 'qin12'];
const soldiers = [];
for (const [i, k] of SOLDIER_K.entries()) soldiers.push(await K.makeFigure('qinCrossbow', k, { name: SOLDIER_NAMES[i] }));
const [qin9, qin10, qin11, qin12] = soldiers;
const people = [ignis, ...soldiers];

// ------------------------------------------------------------------ the Legion (PLAN §3.2, §3.5)
const ANCHOR = q(-80.0, G, 7.5);
const LEGION = makeUnit({ id: 'legion', side: 'qin', rows: 8, cols: 13, n: 100, anchor: [ANCHOR[0], ANCHOR[2]], facing: [1, 0], spacing: 1.15, rowGap: 1.4, jitter: .04, seed: 7, knots: { share: 0, size: [4, 6], ahead: [0, 0] }, tall: [.98, 1.02] });
const FULL = new Set(SOLDIER_K.map(c => `legion:${c}`));
const SLOT = Object.fromEntries(CS.standing(LEGION, 0, { y: G }).map(f => [f.key, f]));
const SLOT_RC = Object.fromEntries(LEGION.slots.map(s => [s.id, s]));
const MARKS = SOLDIER_K.map(c => { const f = SLOT[`legion:${c}`]; return { x: f.x, z: f.z, yaw: f.yaw }; });
// the copies' templates (COMMON §3.5): the cast's soldier with the kit's painted face, posed in the carry; the right
// shoulder and elbow of the carry are read, then zeroed, so a copy's own arm keys reproduce the carry exactly
// (cineCrowd keeps a segment's rest turn and adds the copy's on top of it)
const TEMPLATES = [];
for (let k = 0; k < 4; k++) {
  const tpl = await K.makeFigure('qinCrossbow', 20 + k, { faces: false, name: `qinTemplate${k}` });
  poseFigure(tpl, {}); tpl.updateMatrixWorld(true);
  TEMPLATES.push(tpl);
}
const R0 = TEMPLATES[0].armR.rotation, CARRY = { x: R0.x, y: R0.y, z: R0.z, e: TEMPLATES[0].foreR.rotation.x };
for (const tpl of TEMPLATES) { tpl.armR.rotation.set(0, 0, 0); tpl.foreR.rotation.set(0, 0, 0); tpl.updateMatrixWorld(true); }
// at ease the crossbow leans forward 46 degrees (.38 + .42 rad below the carry): a copy's crossbow is frozen to its
// forearm, so the lean at ease is how the raise reads (INVENTIONS I-09; round 01's BUILD.md D-1)
const EASE = { arm: CARRY.x - .38, elbow: CARRY.e - .42 }, EASE_TILT = .80;
// (round 02's fix, F-05: a larger travel) raised past the carry: the upper arm up by RAISE_K radians and the elbow opened
// by as much, so the forearm keeps the carry's angle (a copy's crossbow, frozen to it, does not tip) and the fist rises
// to the shoulder, the crossbow's top above the head (measured on the bundle, fix/scout/r4: the fist 1.6 m over the sand,
// the top 0.05-0.1 m over the head's; RAISE_K .7 left the top 0.5 m under it). The arm travels about 2.2 rad from ease
// (INVENTIONS I-09)
const RAISE_K = 1.8, RAISED = { arm: CARRY.x + RAISE_K, elbow: CARRY.e - RAISE_K }; // the upper arm up by RAISE_K, the elbow opened by as much: the forearm keeps the carry's angle, so a copy's crossbow (frozen to it) stays upright and rises
const raisedNow = () => { const o = globalThis.__scout?.raise; return o ? { arm: CARRY.x + o.arm, elbow: CARRY.e + o.elbow } : RAISED; }; // (a scout's override, read each frame)
// (round 02's fix, F-06) the copies' painted `stern` repainted: brows low and drawn in, lids half shut, the mouth a flat
// line (the kit's stern, wide eyes and an open downturned mouth, read as fright beside the four's resolve). Only the
// copies wear it: the cast's figures and cast.html are not changed (INVENTIONS I-17)
const COPY_STERN = { ...EXPRESSIONS.stern, browTilt: 1.0, browY: .55, eyeOpen: .5, smile: -.08, mouthOpen: 0 };
const ARMY = SF.createSurfacedArmy(scene, createModelArmy, { n: 96, figures: TEMPLATES.map(t => () => t), faceSets: { ...EXPRESSIONS, stern: COPY_STERN }, expressions: [], weapon: null });

/** A man's raise (PLAN §3.5): 0 at ease, 1 raised. Each man's strike lands on his own frame (no two neighbours in the
 *  same frame: (col + 2 row) mod 3, and a hash of half a frame), an anticipation of 3 frames that sinks the fist, a
 *  strike of 3 (ease-in), an overshoot of 5-10% settling in 4. */
function raiseU(t, slotId) {
  const s = SLOT_RC[slotId], d = ((s.col + 2 * s.row) % 3) + .5 * rnd(s.seed, 61), tS = E.RAISE + d * F, ov = .05 + .05 * rnd(s.seed, 62);
  const a0 = tS - 6 * F, s0 = tS - 3 * F, e1 = tS + 4 * F;
  if (t < a0) return 0;
  if (t < s0) return -.06 * Math.sin(PI / 2 * (t - a0) / (3 * F));
  if (t < tS) { const k = (t - s0) / (3 * F); return lerp(-.06, 1 + ov, k * k); }
  if (t < e1) { const k = (t - tS) / (4 * F); return lerp(1 + ov, 1, 1 - (1 - k) * (1 - k)); }
  return 1;
}
function legionList(t) {
  return CS.standing(LEGION, t, { y: G }).filter(f => !FULL.has(f.key)).map(f => {
    const s = SLOT_RC[f.key], u = raiseU(t, f.key), b = Math.sin(t * (1.1 + .3 * rnd(s.seed, 101)) + rnd(s.seed, 102) * 6.283);
    const RZ = raisedNow(); f.armR = lerp(EASE.arm, RZ.arm, u) + .015 * b; f.armRy = CARRY.y; f.armRz = CARRY.z; f.elbowR = lerp(EASE.elbow, RZ.elbow, u) - .015 * b;
    f.armL = .05 + .1 * rnd(s.seed, 104) + .01 * b; f.elbowL = .12 + .2 * rnd(s.seed, 105); f.guard = 0;
    const att = clamp(u); f.headYaw *= lerp(1, .3, att); f.lean = lerp(f.lean ?? 0, -.01, att) + (u < 0 ? -u * .4 : 0);
    f.template = s.i % 4; f.expr = 'stern';
    return f;
  });
}

// ================================================================== the director, the bodies (PLAN §3.5, §3.6)
const D = await createDirector({ story, stage, cast: people, audioDir: 'cinema-broken-g4' });
const headOf = (fig, up = .32) => { fig.updateMatrixWorld(true); return fig.head.localToWorld(V(0, up, 0)); };
const play = (fig, mark, p, t, extra) => { const r = A.resolve(fig, mark, p); D.act(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
const noRight = p => { const { armR, elbowR, wristR, ...rest } = p; return rest; };
/** The carry of the right hand, given as keys (the scene owns the arm; carryHeld still stands the crossbow): q.armR
 *  is [forward, out, turn] (ironFigure poseFigure), so the carry (x, y, z) is [x, z, y]. */
const carryKeys = (u, b = 0) => ({ armR: [lerp(EASE.arm, CARRY.x, u) + .012 * b, CARRY.z, CARRY.y], elbowR: lerp(EASE.elbow, CARRY.e, u) - .012 * b });
/** A soldier's raise as keys: at ease (u 0) to RAISED (u 1), past the carry (F-05) */
const raiseKeys = (u, b = 0) => { const RZ = raisedNow(); return { armR: [lerp(EASE.arm, RZ.arm, u) + .012 * b, CARRY.z, CARRY.y], elbowR: lerp(EASE.elbow, RZ.elbow, u) - .012 * b }; };

// ---- Ignis: before his Legion, facing out over the field the way his men face, his face in the sun's half; the bark
// (PLAN §3.5, S12-S15). (round 02: he stands 4.6 m in front of the front rank's middle, facing bearing 115: a face
// turned to 115 takes cos 58 x cos(149 - 115) = +0.44 of the sun of chapter I (round 01 kept him facing west, -0.27,
// lit only by the bounce). 3.6 m south of the east tent's corner, so the lenses on his near side stand clear of it.)
const Y_A = -115 * PI / 180; // yaw for bearing 115 (yaw = -bearing)
const [ax, , az] = q(-75.4, G, 9.0);
const MARK_A = { x: ax, z: az, yaw: Y_A };
const HERO = A.POSES.heroStand;
const idleIgnis = A.idle(11, { base: HERO, energy: .2, kinds: ['glance', 'shiftFoot'] });
// The bark (round 01 fix, F-06): the breath in curls the chest in and sinks the chin (the wind), and the strike drives
// the chest up and the chin out: the head travels about 33 degrees from the wind to the hit and ends 9 degrees back of
// his stance (INVENTIONS I-08)
// (round 02's fix, F-04: BODY_ACTING S3, the captain's order) his free LEFT arm makes it an order: drawn in to his belt,
// folded, in the wind (reach at .45 of its length, down and forward), then thrown up and out to his left front, straight
// on the strike (reach extend 1: the elbow straight at the end of the reach), held the beat's 10 frames and let down in
// the settle; over .02 and give .15 as the test's captain (a straight arm is a long lever). The right hand keeps the
// crossbow's carry (carryKeys)
const BARK_W0 = A.addPose(HERO, { lean: .12, spine: .10, headPitch: -.20 }), BARK_H0 = A.addPose(HERO, { lean: -.02, spine: -.06, headPitch: .08 });
const BARK_WIND = { ...BARK_W0, ...A.reach(ignis, BARK_W0, { side: 'L', toward: [-.25, -.55, .55], extend: .45, blade: null }) };
const BARK_HIT = { ...BARK_H0, ...A.reach(ignis, BARK_H0, { side: 'L', toward: [-.3, .9, .3], extend: 1, blade: null }) };
const ignisAct = A.act(ignis, { base: idleIgnis, parts: ['torso', 'head', 'arm', 'fore', 'wrist'], beats: [
  { at: E.BARK, wind: BARK_WIND, hit: BARK_HIT, anticipation: 9, top: 2, strike: 3, hold: 10, settle: 8, over: .02, give: .15, then: idleIgnis },
] });
function ignisPose(t) {
  const p = noRight(ignisAct(t)), b = Math.sin(t * 1.9 + 1.3);
  play(ignis, MARK_A, { ...p, ...carryKeys(1, b) }, t);
}

// ---- the four soldiers the lens reads (cols 9-12 of the front rank): at ease, the raise, at attention (PLAN §3.6)
// (round 02's fix, F-14: BODY_ACTING S1's line-up, every figure its own stance, height and idle) each man's own base at
// ease (weight on one leg or the other, a lean, a turn of the head) and his own idle; heights 0.97-1.03 (STANCE.tall)
const REST = A.POSES.restStand;
const STANCE = [
  { tall: .985, ease: { hips: [.03, 0, .01], tilt: .05, headYaw: -.08, lean: .02 }, kinds: ['shiftFoot', 'heft'], energy: .16 },
  { tall: 1.025, ease: { hips: [-.025, 0, 0], tilt: -.04, twist: .06, headPitch: .05 }, kinds: ['glance', 'heft'], energy: .12 },
  { tall: .97, ease: { hips: [0, 0, .02], lean: .05, spine: .04, headYaw: .1 }, kinds: ['shiftFoot', 'adjust'], energy: .2 },
  { tall: 1.01, ease: { hips: [.02, 0, -.01], tilt: .03, twist: -.05, headPitch: -.04 }, kinds: ['heft', 'glance'], energy: .14 },
];
soldiers.forEach((fig, i) => { fig.baseScale = (fig.baseScale ?? 1) * STANCE[i].tall; fig.scale.setScalar(fig.baseScale); }); // (poseFigure sets the scale from baseScale every frame)
const ATTN = { ...REST, lean: -.01, spine: 0, twist: 0, tilt: 0, headYaw: 0, headRoll: 0, headPitch: .02 };
const idlesEase = soldiers.map((_, i) => A.idle(30 + SOLDIER_K[i], { base: A.addPose(REST, STANCE[i].ease), energy: STANCE[i].energy, kinds: STANCE[i].kinds }));
const idlesAttn = soldiers.map((_, i) => A.idle(130 + SOLDIER_K[i], { base: ATTN, energy: .06, kinds: ['shiftFoot', 'adjust'] }));
const propOf = fig => fig.props.crossbow;
function soldierPose(i, t) {
  const fig = soldiers[i], u = raiseU(t, `legion:${SOLDIER_K[i]}`), att = clamp(u);
  const p = noRight(A.blendPose(idlesEase[i](t), idlesAttn[i](t), smooth(0, 1, att), fig));
  const b = Math.sin(t * (1.15 + .1 * i) + i * 1.7);
  const prop = propOf(fig); if (prop) prop.userData.tilt = lerp(EASE_TILT, 0, u); // the crossbow's lean goes with the arm
  if (u < 0) { p.lean = (p.lean ?? 0) - u * .5; p.spine = (p.spine ?? 0) - u * .4; } // the anticipation: the chest in
  play(fig, MARKS[i], { ...p, ...raiseKeys(u, b) }, t);
}

// ---- faces (PLAN §3.7, §6.4)
// (round 01 fix, F-03: the kit's `resolve` is a one-sided smirk (smirk .65, smile .2). STEADY is resolve's brows, lids
//  and gaze with a flat mouth, for every soldier at attention: INVENTIONS I-11)
const STEADY = { ...EMOTIONS.resolve, smirk: 0, smile: 0, mouthW: 1.6 };
const AHEAD = V(...q(-60, 5.6, 12.7)); // eyes front: a point due east of the four
const ignisEyes = () => headOf(ignis, .25);
const Q4 = ['qin9', 'qin10', 'qin11', 'qin12'];
const FACES = faceScript({
  cast: { qin9, qin10, qin11, qin12 },
  opening: { qin9: STEADY, qin10: STEADY, qin11: STEADY, qin12: STEADY },
  beats: [
    ...Q4.map(who => ({ t: 1, who, emotion: STEADY, amount: .75, look: AHEAD })),
    // the bark: a flicker of the eyes to Ignis (each on his own frame), then eyes front as the crossbows come up
    ...Q4.map((who, i) => ({ t: E.BARK + .02 + i * .05, who, emotion: 'alarm', amount: .35, look: ignisEyes })),
    ...Q4.map((who, i) => ({ t: E.RAISE + .10 + i * .04, who, emotion: STEADY, amount: .85, look: AHEAD })),
  ],
  duration: story.duration, cuts: CUT_TIMES,
});
D.expressions('ignis', [[0, 'stern'], [E.BARK - .30, 'stern'], [E.BARK - .08, 'fierce'], [E.BARK + .28, 'stern']], .14);

// ================================================================== the lenses (PLAN §5)
const fl = keys => CS.flight(keys.map(([t, pos, look, fov]) => ({ t, pos, look, fov, roll: 0 })));
const two = (id, p0, l0, f0, p1, l1, f1) => fl([[AT[id], p0, l0, f0], [END[id], p1, l1, f1]]);
const deep = (cam, f = 9) => t => { const c = cam(t); return CS.deepLens(c, c.look.clone(), f); };
const few = (cam, heads, o = {}) => t => CS.fewSharp(cam(t), heads(t), { behind: 1.4, soft: 3, min: .22, ...o });
// where a face is sharp: its two eyes on the face's own plane (cineFaceAct puts the face at (0, hh/2, -hd/2) of the head),
// never the head's middle, a quarter of a metre behind the face (round 01, BUILD.md D-7)
const eyesOf = fig => { fig.updateMatrixWorld(true); const z = fig.spec?.head?.size ?? [.5, .625, .5], hw = z[0], hh = z[1], hd = z[2] ?? hw;
  return [fig.head.localToWorld(V(-.2 * hw, .52 * hh, -hd / 2)), fig.head.localToWorld(V(.2 * hw, .52 * hh, -hd / 2))]; };
const cams = {};
cams.citadelHigh = deep(fl([[0, [70, 58, 152], [26, 12, 6], 46], [5.5, [58, 47, 122], [26, 10, 14], 44]]));
cams.palaceGold = deep(two('palaceGold', [48, 30, 44], [33, 15, -6], 42, [46, 28, 38], [38, 14, -3], 42));
// S03 (round 02's fix, F-11, F-15): 5 m higher than round 02's (18.5 m), 34 m south of the gate, looking 17 degrees down
// onto the gate and the moat at the wall's foot: the water a band above the subtitle, the gate, its towers and banners;
// a flock of swallows crossing within 6-10 m of the lens; never grazing down the pale avenue
cams.gateAndMoat = deep(two('gateAndMoat', [32.5, 18.5, 112], [29.5, 8.2, 78], 52, [32.2, 18.2, 108.5], [29.5, 8.2, 78], 50));
cams.citadelWhole = deep(two('citadelWhole', [96, 36, 112], [20, 12, 16], 46, [104, 50, 124], [18, 12, 10], 46));
// S05 beyondWalls (round 02; round 01's fiveHorizons lens, its keys spread over the new shot): from high above the clouds
// south-east of the city, rising, looking 22 degrees down: the city alone on its green plain, the beacon's mountain
// behind it, the plain and the blue hills to the horizon, no realm anywhere (STORY I.2: "from the Citadel none of them
// can be seen"); the card over the top band, then "Around it"
const pitchTo = (pos, look, deg) => { const d = V(...look).sub(V(...pos)), h = Math.hypot(d.x, d.z), c = Math.cos(deg * PI / 180), r = 150;
  return [pos[0] + d.x / h * c * r, pos[1] - Math.sin(deg * PI / 180) * r, pos[2] + d.z / h * c * r]; };
// (round 02's fix, F-08: under the clouds) the lens 74-80 m up, below the clouds (raised to 87-105 m for this clip:
// stage.clouds), south-east of the city, looking 20 degrees down toward the beacon's mountain (-82, -82) and the ring of
// hills: the city on its green plain in the lower middle, the mountain and the hills above it; rising 6 m and drifting
// north-west over the shot. The haze takes only the ground beyond 300 m (SCENE_LIGHT.landAir)
{ const t0 = AT.beyondWalls, t1 = END.beyondWalls, tm = (t0 + t1) / 2, M = [-82, 40, -82];
  cams.beyondWalls = deep(fl([[t0, [124, 74, 132], pitchTo([124, 74, 132], M, 20), 50], [tm, [120, 77, 128], pitchTo([120, 77, 128], M, 20), 49.5], [t1, [116, 80, 124], pitchTo([116, 80, 124], M, 20), 49]])); }
// S06-S10 (round 02's fix, F-02: the banner and its land in one picture): REALM_SHOTS' key, pushed 1.3 m toward its look
// over the shot (1.2 m/s, F-15), the look point carried with it; fov 38 to 37. (A key's `push` overrides the 1.3 m: Yan's
// is 0.5 m, its near spruce's leaves crawled under the full push: check-theater-shimmer, 38-49 hot tiles at 1.4 m/s)
function realmCam(id) {
  return t => { const k = realmKey(id), p0 = V(...K.placeAt(k.realm, k.lens)), L = V(...K.placeAt(k.realm, k.look)), d = L.clone().sub(p0).normalize();
    const u = clamp((t - AT[id]) / (END[id] - AT[id])), e = u * u * (3 - 2 * u) * .35 + u * .65, m = k.push ?? 1.3, pos = p0.clone().addScaledVector(d, m * e), look = L.clone().addScaledVector(d, m * e);
    return { pos, look, fov: lerp(k.fov, k.fov - 1, u), roll: 0 }; };
}
for (const id of Object.keys(REALM_SHOTS)) cams[id] = deep(realmCam(id));
// S11 qinLand (round 02's fix, F-03: CROWD_SHOTS S1, a host standing): passAndRise along the front rank's northern
// stretch (cols 0-4, z 0.8-6.2) 1.25 m from its faces at head height, rolled; out of the rank east and up, the look
// swinging west over the host; it ends 9.5 m over the sand east-south-east of the host, looking 10 degrees down over
// it, the fortress and the mesas, to the lava channels glowing between them (the channel from the pool behind the
// Legion running west between the mesas at (-104, 4) and (-104, 34), and the great western channel beyond). The
// shot is the pass, the way out and the start of the rise (58 frames); the function's len of 4.0 s puts its first
// wide key just past the cut, so the last frames still travel. Copies within 0.95 m of the lens are left out (offLens).
const q2 = (x, z) => { const w = q(x, 0, z); return [w[0], w[2]]; };
{ const fly = CS.passAndRise({ at: AT.qinLand, rank: [q2(-80, .8), q2(-80, 6.2)], out: [1, 0], ground: G, centre: q2(-117.6, 13.0), lookUp: -1.4,
    wide: [[...q2(-56, 19)].flatMap((v, i) => i ? [9.5, v] : [v]), [...q2(-54, 21.5)].flatMap((v, i) => i ? [10.5, v] : [v]), [...q2(-51, 25)].flatMap((v, i) => i ? [12, v] : [v])],
    len: 4.0, clear: 14, lift: 4.5, fov: [46, 42] });
  const FOCUS = V(...q(-85, G + 1, 7.5)), FAR = V(...q(-112, G, 12));
  cams.qinLand = Object.assign(t => CS.deepLens(fly(t), t < fly.pass[1] ? FOCUS : FAR, t < fly.pass[1] ? 4 : 9), { smear: [AT.qinLand, fly.smear[1]], raw: fly }); }
// S12 ignisHero (round 02: "Warlord Ignis" before his Legion; round 02's fix, F-13: CAMERA_SHOTS' frameFor in place of
// the hand-made aim, INVENTIONS I-12 replaced): his body posed on the shot's first frame (as the camera-shots test's
// bodiesAt does), then frameFor from his front-left, chest height and a hero's tilt up, his head and his crossbow inside
// the picture and his head 14% under the top, so the subtitle band under the frame's middle lies over his belt and the
// sand; a push of 6% a second; the front rank soft behind him (fewSharp on his eyes)
const poseQinAt = t => { ignisPose(t); soldiers.forEach((_, i) => soldierPose(i, t)); for (const a of people) a.updateMatrixWorld(true); };
const camOf = c => () => ({ pos: c.pos.clone(), look: c.look.clone(), fov: c.fov, roll: c.roll ?? 0 });
poseQinAt(AT.ignisHero + .02);
{ const c0 = frameFor(ignis, { size: .95, height: 'chest', side: 'frontLeft', tilt: 0, fov: 32, x: .22, headroom: .12, weapon: 1 });
  cams.ignisHero = few(pushIn(camOf(c0), { from: AT.ignisHero, rate: .06, arc: 2 }), () => eyesOf(ignis)); }
// S13 ignisBark (round 02's fix, F-04: CROWD_SHOTS S3, the one who leads with his host behind him): his body posed on
// the bark's hit, then frameFor from his front-left quarter, 4.5-6 m, with the heads of qin10 and qin11 (the front rank,
// 4.6 m behind him) inside the picture and his raised arm too; fewLens: his eyes sharp, the rank behind soft but read
// as men, the rest a soft band. A push of 5% a second
poseQinAt(E.BARK + 3 * F);
{ const c0 = frameFor(ignis, { size: .62, height: 'chest', side: 'frontLeft', fov: 38, weapon: 1, also: [headOf(qin10), headOf(qin11), ignis.handL.getWorldPosition(new T.Vector3())], margin: .08 });
  const eyeMid = () => { const [l, r] = eyesOf(ignis); return l.lerp(r, .5); };
  cams.ignisBark = Object.assign(t => CS.fewLens(pushIn(camOf(c0), { from: AT.ignisBark, rate: .05, arc: 1 })(t), eyeMid(), { behind: 11 }), { c0 }); }
// S14 legionRaise (round 02's fix, F-05 and F-07: the raise against the sky, then the hold on the few): a lens 0.6 m
// above the sand, 4.6 m straight in front of the four full figures (cols 9-12, their middle at z 12.7), looking west at
// them and up 12 degrees: their faces to the lens, and over their shoulders the sky and the mesa's top, so the raised
// crossbows break the skyline. Ignis, 3.7 m north of the lens, is out of the frame. It pushes in 5% a second (CROWD_SHOTS
// S3's slow push) through the raise and on through the hold to the clip's end. The copies of rows 1-2, cols 7-12 and
// col 8 of the front rank are left out of this shot (RAISE_OUT), so the nearest copies are 4.2 m back and soft (F-06,
// F-14); fewSharp on the four's eyes. Each man raises on his own frame (raiseU). (Tried on the bundle, fix/scout/r5: from
// the north-east (-76.6, 10.2) the arms crossed the faces; from the south-east the crossbows rose against the black
// fortress, not the sky. The scout key globalThis.__scout.legionRaise = { lens, aim, up, fov } tries others.)
const RAISE_KEY = { lens: [-75.4, G + .6, 12.7], aim: [-80.0, G + 1.2, 12.7], up: 12, fov: 46 };
{ const key = () => ({ ...RAISE_KEY, ...(scoutOf('legionRaise') ?? {}) });
  const base = () => { const k = key(), P = V(...q(...k.lens)), Q = V(...q(...k.aim)), d = Q.sub(P), h = Math.hypot(d.x, d.z);
    return { pos: P, look: P.clone().add(V(d.x, h * Math.tan(k.up * PI / 180), d.z)), fov: k.fov, roll: 0 }; };
  cams.legionRaise = few(pushIn(base, { from: AT.legionRaise, rate: .05, arc: 0 }), () => [qin9, qin10, qin11, qin12].flatMap(eyesOf)); }

// the looks (round 01, F-02): every close shot under `natural` (the scene's own sun) with the face's exposure; Ignis's
// face is now in the sun's half (+0.44), with a weaker ground bounce than round 01's 1.0 (CINEMATIC_LOOK's limit 5: the
// warm light off the red sand, a light the scene has). `side: 'face'` is not used: under natural the rig takes the
// side from the scene's own sun (cineLook frame())
const BOUNCE = k => ({ bounce: { color: '#f2c8a8', intensity: k, az: 20, el: -8 } });
const SUBJECT = { ignisHero: ignis, ignisBark: ignis, legionRaise: [qin9, qin10, qin11, qin12] };
// (round 02's fix, F-12) the Great Beacon's crystal lit, and declared to the looks of the Citadel's shots as the lamp it
// is (natural adds no light the scene does not have: this one it has)
const BEACON_LAMP = { kind: 'lamp', at: BEACON_AT, color: 0xfff0c8, intensity: 2 };
const CITADEL = new Set(['citadelHigh', 'palaceGold', 'gateAndMoat', 'citadelWhole', 'beyondWalls']);
const LOOK_OWN = { ignisHero: BOUNCE(.6), ignisBark: BOUNCE(.6), legionRaise: BOUNCE(.4) };
const EXPOSE = new Set(['ignisHero', 'ignisBark', 'legionRaise']);
// the lava: the pool behind the Legion and the channel running west from it (round 02's fix: channels, F-03)
const LAVA = [{ kind: 'fire', at: q(-95, 4, 9.5), color: 0xff7a22, intensity: 1.2 }, { kind: 'fire', at: q(-110, 4, 12.5), color: 0xff7a22, intensity: 1.2 }];
const lookOf = id => {
  const s = SUBJECT[id], subject = s ?? (t => cams[id](t).look);
  const sources = id === 'qinLand' || id === 'realmQin' ? LAVA : CITADEL.has(id) ? [BEACON_LAMP] : null;
  return { name: 'natural', subject, ...(EXPOSE.has(id) ? { expose: true } : {}), ...(LOOK_OWN[id] ?? {}), ...(sources ? { sources } : {}) };
};
// the shutter (CROWD_SHOTS S1): the pass along the rank and the way out are smeared, as the test's pass is
const SMEAR = { qinLand: smearOf(cams.qinLand.raw, { from: cams.qinLand.smear[0], to: cams.qinLand.smear[1], flow: .6 }) };
const shots = rig.shots(SHOTS.map(s => ({ at: s.at, scene: s.scene, name: s.id, cam: cams[s.id], look: lookOf(s.id), ...(SMEAR[s.id] ? { smear: SMEAR[s.id] } : {}) })));

// ================================================================== a frame (PLAN §6.8)
function reset() { ARMY.army.hide(); }
// the film's own light (cineLook's way for a shot under natural that names no time: rig.off(), then the film's light;
// cinematicLookFilm.js light()); the rig adds the lens, a weak fill and soft shadows from stage.onFrame
const shotAt = t => shots.findLast(s => t >= s.at - 1e-6) ?? shots[0];
function light(sceneName, t) {
  const shot = shotAt(t); if (shot.look && rig.enabled && !rig.keeps?.(shot, t)) return;
  rig.off(); K.applyLight(stage, K.LIGHT_I, sceneName === 'realms' ? SHOT_OF(t).id : sceneName);
}
/** The realms' banners on one swing: the cloth's wave is sin(3x - 5t + x0) (brokenSetsGemini4 flag(), x0 the pole's x),
 *  so each banner is played on its own clock, shifted to open its shot at the same phase SWING (mid-swing, the cloth's
 *  free end coming toward the lens) as the other four (F-02: "cut on the banner's swing"). */
const SWING = 0;
const swingClock = (id, t) => t + ((REALM_FLAG[id].userData.at0 - SWING) / 5 - AT[id]);
function setPieces(t) {
  for (const f of FLAGS) f.userData.update(t, 1.2);
  for (const id of Object.keys(REALM_FLAG)) { placeRealmFlag(id); REALM_FLAG[id].userData.update(swingClock(id, t), 1.2); }
  SWALLOWS.update(t); MIST.update(t); LAVA_GLOW.update(t); for (const g of FORGE_SMOKE) g.at(t);
}
function qinFrame(t) {
  const id = SHOT_OF(t).id;
  ignisPose(t);
  soldiers.forEach((_, i) => soldierPose(i, t));
  for (const a of people) if (a.visible) a.updateMatrixWorld(true);
  FACES.apply(t, Q4, { headShare: .5 });
  ARMY.army.draw(K.offLens(id === 'legionRaise' ? legionList(t).filter(f => !RAISE_OUT(SLOT_RC[f.key])) : legionList(t), cams[id](t), .95));
  setPieces(t);
}
/** (round 02's fix, F-06, F-14) left out of S14 only: the copies of the two ranks behind the four (rows 1-2, cols 7-12),
 *  so the nearest copies behind them are 4.2 m back and soft; and col 8 of the front rank, the sharp fifth man at the
 *  frame's right edge (INVENTIONS I-18) */
const RAISE_OUT = s => (s.row >= 1 && s.row <= 2 && s.col >= 7) || (s.row === 0 && s.col === 8);
const directors = {
  citadelAir: t => setPieces(t),
  landAir: t => setPieces(t),
  realms: t => { setPieces(t); if (SHOT_OF(t).id === 'realmQin') ARMY.army.draw(legionList(t)); },
  qin: qinFrame,
};
const overlay = (ink, t) => K.chapterCard(ink, t, { at: E.CARD[0], len: E.CARD[1] - E.CARD[0], fade: .4, en: 'I · The Hallowed Crown', zh: '一 · 天子之冠', band: [.055, .265] }); // (F-07: over the frame's top band, not the land)

// ================================================================== sound (only when the user asks for it)
// the mix (clips/sound.js): exactly the picture's 866 frames long; the movie opens with the picture's 1.0 s fade from
// black, so the ambience and the music come up with it; `opts.only` keeps some stems (clips/soundExport.mjs)
// (measured 2026-12-03: -16.1 LUFS integrated, true peak -1.7 dBTP; the voice 17-23 dB over the beds under every line)
export const MIX = { levels: { voice: 0, story: -4, amb: -13, music: -15, master: -0.8 }, duck: { amb: -6, music: -8 }, open: story.fadeIn };
// `opts.music`: the music trial (clips/musicTrial.js): the same mix with a music model's piece for the orchestra
const soundtrack = (opts = {}) => mixClip({ frames: CUT.reduce((n, c) => n + c.frames, 0), fps: FPS, lines: LINES, sound: opts.music ? withMusic(SOUND, opts.music) : SOUND, seed: 101, ...MIX, ...opts });

// ================================================================== Theater Mode: the full figures drawn in a few calls, last
const compacted = compactCast(people, { rig, skipHidden: true });
await D.mount({ shots, directors, reset, light, grade: () => 'none', soundtrack, wavBase64, overlay, watch: [] });
Object.assign(window.pilot, {
  cast: people, fps: FPS, THREE: T, compacted, times: E, shotsList: SHOTS, lines: LINES,
  debug: { stage, rig, army: ARMY, legion: LEGION, cams, carry: CARRY, ease: EASE, realmFlags: REALM_FLAG, beacon: BEACON_AT, soldiers, ignis },
  /** draw calls of the frame at t (PLAN §3.10): one plain render of the posed frame (the cine renderer's last call is
   *  its own composite), with the sun's shadow pass and without it; the full figures are counted as built (export), not compacted */
  drawCalls(t) { window.pilot.renderFrame(t); const r = stage.renderer; r.render(stage.scene, stage.camera); const calls = r.info.render.calls, triangles = r.info.render.triangles;
    const sm = stage.sun?.castShadow; if (stage.sun) stage.sun.castShadow = false; r.render(stage.scene, stage.camera); const main = r.info.render.calls; if (stage.sun) stage.sun.castShadow = sm;
    const figs = people.filter(a => a.visible).map(a => { let n = 0; a.traverseVisible(o => { if (o.isMesh) n++; }); return `${a.name}:${n}`; });
    return { calls, main, triangles, figs }; },
  focusAt(t) { window.pilot.renderFrame(t); const id = SHOT_OF(t).id, c = cams[id](t); return CS.readableOf(c, { figures: people.filter(a => a.visible), copies: legionList(t) }); },
});
