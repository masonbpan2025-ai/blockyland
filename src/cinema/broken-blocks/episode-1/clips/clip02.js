import '../../../cineCanvas.js';
// The Age of Broken Blocks, episode 1 (Ashes of the Oath), clip 2: four realms, each with its own business (story beats
// I.4-I.7): Chu (Vira's frog takes the scrap, the bog archers glide out, the assassin in the post's shadow), Qi (golden
// sails, chests down a gangplank, Florin bites a coin), Yan (Aaron on his rampart, the scouts ride out on the game's
// wolves into the white) and Jin (the forges, villager and piglin at work, the three houses under one purple banner,
// George and Tusker pointing apart). Built from its plan, clip02/ANNOTATED_STORY.md beside this file (PLAN §n below), the
// movie's ANNOTATED_COMMON.md (COMMON §n) and clip 1's layout (clip01.js). Never from the old episode (NOTES.md B-01).
// Where this code departs from the plan, the plan says so too.
//
// Every place is its own (round-02/WORLD.md): a mark is written in its place's own coordinates and moved with
// K.placeAt(place, ...); only Chu, Qi, Yan and Jin are built. The clip tiles the movie (NOTES B-08): it starts where clip 1
// ends (the first line 0.60 s in: 1.96 s across the cut, CONTINUITY §6.1) and ends 1.08 s after Tusker's snort.
//
// What a frame does (PLAN §6.8): reset (every beast and loose prop hidden); light the scene; the scene's bodies and
// beasts; its props (the ball, the coin, the chests, the ingots), flags, mist, snow and smoke; faces; the lens.
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { createLookRig } from '../../../cineLook.js';
import * as CS from '../../../cineCrowdShots.js';
import * as A from '../../../cineActing.js';
import { faceScript, EMOTIONS } from '../../../cineFaceAct.js';
import { compactCast } from '../../../cineCompact.js';
import { sequence } from '../../../cineShots.js';
import { route } from '../../../cineGait.js';
import { createRideBeast, createRideHorse, ridePath, createMount } from '../../../cineRide.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { blockTex, blockMaterial, texBox } from '../../../claudeStage.js';
import { wavBase64 } from '../../../claudeSound.js';
import { ship, gateLeaves, chest, fire } from '../../../brokenSetsGemini4.js';
import { smoke } from '../../../wedProps.js';
import { createBoatModel } from '../../../../boatModel.js';
import { createModelArmy } from '../../../cineArmy.js';
import * as SF from '../../../cineFigureSurface.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { poseFigure } from '../../../ironFigure.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { mixClip } from './sound.js';
import * as K from './common.js';

const PI = Math.PI, FPS = K.FPS, F = 1 / FPS;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const V = (x, y, z) => new T.Vector3(x, y, z);
/** A mark of a place, written in the place's own coordinates, in the world: [x, y, z]. */
const at = place => (x, y, z) => K.placeAt(place, [x, y, z]);
const chu = at('chu'), qi = at('qi'), yan = at('yan'), jin = at('jin');
const P3 = (f, x, y, z) => V(...f(x, y, z));
/** A figure's mark { x, z, yaw } from its place's own x, z. yaw: figures face -z at 0, so a body facing (dx, dz) has
 *  yaw atan2(-dx, -dz) (east -PI/2, south PI, west PI/2, north 0: COMMON §2). */
const mk = (f, x, z, yaw) => { const w = f(x, 0, z); return { x: w[0], z: w[2], yaw }; };
const yawFor = (dx, dz) => Math.atan2(-dx, -dz);
/** a place's own x, z in the world, as [x, z] (for routes' keys) */
const xz = (f, x, z) => { const w = f(x, 0, z); return [w[0], w[2]]; };
const EAST = -PI / 2, SOUTH = PI, WEST = PI / 2;

// ================================================================== the cut, the times, the words (PLAN §6.1, §6.2)
// 868 frames = 28.933 s, 13 shots. The story's break is after I.7 (I.8 moves to the Citadel): the clip is under 30 s and
// keeps the break (NOTES B-08: the clips tile the movie). Every stretch without a meaningful sound 1.07 s or less
// (PLAN §3.1, measured from the bundle by builder/wordless.mjs).
// (fix round 01, 2026-12-03, the user's review of clip 2: "show Chu's army, not Vera feeding the frog. The frog should be
//  just like decoration sitting on the side": Chu is Vira with her Bog-Benders. C1 is the big view of the host rowing
//  out, 84 frames (CAMERA_SHOTS §20b: about 2.7 s, moving); C2 is Vira on her deck with her archers, ordering them out,
//  the boats passing below; C3 the few in a boat. Chu keeps its 228 frames, the clip its 868)
export const CUT = [
  { id: 'chuMarsh', frames: 84, scene: 'chu', big: true },   // the big view: six long boats of hooded archers rowing out over the black water past the stilt fortress, the lanterns' glow, the mist
  { id: 'viraDeck', frames: 71, scene: 'chu' },              // "Spymaster Vira": on her deck with two of her archers, she sends the boats out; the frog sits at the side
  { id: 'bogBoats', frames: 73, scene: 'chu' },              // "and her Bog-Benders": a boat passes close, its archer and boatman; the assassin in the post's shadow
  { id: 'qiHarbour', frames: 66, scene: 'qi', big: true },   // "On the gilded coast": golden sails, a chest down the gangplank
  { id: 'florinBite', frames: 90, scene: 'qi' },             // "the Merchant Lords of Qi": the count, the bite, the nod, the click
  { id: 'yanRampart', frames: 66, scene: 'yan' },            // "On the frozen peaks": Aaron and the dire-wolf on the rampart, the snow blowing
  { id: 'scoutsOut', frames: 54, scene: 'yan' },             // "the Frost-Iron Vigil": the gate opens, the lead out, the howl held, the file following
  { id: 'aaronWatch', frames: 41, scene: 'yan' },            // over his shoulder: the lead sets off, the file after him into the white
  { id: 'jinKeep', frames: 55, scene: 'jin', big: true },    // "And in the north": the copper battlements, the forges' smoke
  { id: 'threeHouses', frames: 80, scene: 'jin' },           // "the stout citadel of Jin": wardens drill, the rider circles, the smith hammers, one banner
  { id: 'forgeWork', frames: 60, scene: 'jin' },             // "where villager and piglin": the bellows, the brute with the ingots
  { id: 'craneBanner', frames: 55, scene: 'jin' },           // "stood beneath one banner": down from the keep's banners to the two lords
  { id: 'pointApart', frames: 73, scene: 'jin' },            // the two lords pointing apart; George's huff, Tusker's snort
]; // 868 frames = 28.933 s
export const SHOTS = sequence(0, CUT, { fps: FPS });
const AT = Object.fromEntries(SHOTS.map(s => [s.id, s.at])), END = Object.fromEntries(SHOTS.map((s, i) => [s.id, SHOTS[i + 1]?.at ?? SHOTS.end]));
const CUT_TIMES = SHOTS.slice(1).map(s => s.at);
const SHOT_OF = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
// The lines' starts (by the recordings, PLAN §3.1: each line's voice inside its realm's shots) and the business's beats.
// TOSS: the scrap leaves Vira's hand; SNAP: the tongue leaves the mouth; CATCH: it meets the ball; IN: the ball in the
// mouth; GULP; SET: the boats set out. CLINKS: two coins onto the stack; RAISE: he takes up the coin; BITE; NODS; LAY:
// the coin laid on its stack (its click). GATE: the gate's leaves start to swing; HOWL: the lead wolf's head up; OUT: the
// file sets out. HUFF, SNORT: George's and Tusker's sounds after n-five-jin. END: 1.08 s after the snort's end.
// (fix round 01, the user's review: the frog's toss and catch are gone. TOSS, SNAP, CATCH, IN and GULP have no picture
//  now and are kept only so the soundtrack still mixes until the sound agent drops the frog's two rows. STROKE0: the
//  boats' first stroke, every boat rowing from frame 0, a stroke every STROKE s, each boat ROW_LAG later than the one
//  before; ORDER: Vira's arm out over the water, sending them (her point lands). HOWL_UP: the lead wolf's head up and
//  held, F-05; OUT is now the file's start and LEAD_OUT the lead's, after its howl)
export const E = { CHU: .60, TOSS: 3.62, SNAP: 4.18, CATCH: 4.30, IN: 4.44, GULP: 4.58, SET: 4.90,
  STROKE0: .25, ORDER: 3.80,
  QI: 7.75, CLINKS: [9.98, 10.24], RAISE: 10.42, BITE: 11.00, NODS: [11.28, 11.50], LAY: 12.10,
  YAN: 12.95, GATE: 15.00, HOWL: 16.00, HOWL_UP: [15.90, 16.62], OUT: 16.42, LEAD_OUT: 16.62, JIN: 18.20, HUFF: 26.95, SNORT: 27.40, END: 28.933 };

export const LINES = [
  { id: 'n-five-chu', start: E.CHU, en: 'In the misty southern marshes, Spymaster Vira and her Bog-Benders.',
    zh: '南方迷雾沼泽，是楚国——密探首领维拉和她的沼泽术士。',
    parts: [{ at: 0, en: 'In the misty southern marshes,', zh: '南方迷雾沼泽，是楚国——' },
      { at: 2.75, en: 'Spymaster Vira and her Bog-Benders.', zh: '密探首领维拉和她的沼泽术士。' },
      // (fix round 01, F-15: the subtitle ends on Chu's last frame, 7.60; the director would hold it to 7.70, into Qi)
      { at: 7.00, en: '', zh: '' }] },
  { id: 'n-five-qi', start: E.QI, en: 'On the gilded coast, the Merchant Lords of Qi.', zh: '东方金色海岸，是齐国的商贾领主。' },
  { id: 'n-five-yan', start: E.YAN, en: 'On the frozen peaks, the Frost-Iron Vigil.', zh: '北方冰封雪峰，是燕国的霜铁守望。' },
  { id: 'n-five-jin', start: E.JIN, en: 'And in the north, the stout citadel of Jin, where villager and piglin stood beneath one banner.',
    zh: '还有北境巨垒晋国——村民与猪灵共立一面战旗之下。',
    parts: [{ at: 0, en: 'And in the north, the stout citadel of Jin,', zh: '还有北境巨垒晋国——' },
      { at: 4.45, en: 'where villager and piglin stood beneath one banner.', zh: '村民与猪灵共立一面战旗之下。' }] },
];

// no fade at either seam (film/README.md, "Making a movie clip by clip": no fade at a seam; PLAN D1): a straight cut in
// from clip 1's raised crossbows and a straight cut out into clip 3. The director fades by default, so the 0s are written.
const story = { id: 'broken-blocks-1-clip02', title: '楚齐燕晋', englishTitle: 'Chu, Qi, Yan and Jin',
  noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, duration: E.END, fps: FPS, posterTime: 4.3, lines: LINES, labels: [] };

// Sound as data (PLAN §6.7; ANNOTATED_COMMON.md §10, "Sound"), mixed by clips/sound.js. One row a cue: its kind, its
// time (`at`, or `from`-`to`, cut on the picture's cuts), its recipe in sound.js and its level in dB against the
// recipe's own. `meaningful`: a story sound for the 3-second rule (film/README.md guideline 13); `plot`: for an animal's
// sound that counts, what it does in the story (NOTES B-08). The music, the swamp, the gulls, the wind, the paws, the
// quill, the forges, the drill, the horse and the banners are not meaningful. (2026-12-03: the soundtrack; what each cue
// is and how loud is in EP/sound/clip02/SOUND.md)
const S_ = Object.fromEntries(SHOTS.map((s, i) => [s.id, [s.at, SHOTS[i + 1]?.at ?? SHOTS.end]]));
export const SMITH_HITS = [20.18, 20.73, 21.28, 21.83, 22.38];
export const SOUND = [
  // ---- music: clip 1's theme (D minor: i, VI, III, VII, horns over strings) carried through the four realms, a colour
  // each: Chu low and close (i, VI), Qi bright with horns (III), Yan a bare fifth with no third, cold (VII), Jin warm
  // with horns (i, VI, III), the last chord on "one banner", dead by 26.7 so the lords' quarrel plays without music
  { kind: 'MUSIC', recipe: 'strings', gain: 0, bright: .7, chords: [[0.0, 3.5, ['D2', 'A2', 'F3']], [3.6, 3.7, ['Bb2', 'F3', 'D4']]], what: 'Chu: the theme low and close' },
  { kind: 'MUSIC', recipe: 'strings', gain: 0, bright: 1, chords: [[7.6, 4.5, ['F2', 'C3', 'A3'], ['C4', 'F4']]], what: 'Qi: bright, the horns' },
  { kind: 'MUSIC', recipe: 'strings', gain: -2, bright: .6, attack: .3, chords: [[12.62, 4.9, ['C2', 'G2', 'C3', 'G3']]], what: 'Yan: a bare fifth, cold' },
  { kind: 'MUSIC', recipe: 'strings', gain: 0, bright: .9, release: 1.2, attack: .3, chords: [
    [17.95, 2.55, ['D3', 'A3', 'F4'], ['A3', 'D4']], [20.6, 2.3, ['Bb2', 'F3', 'D4'], ['F3', 'Bb3']], [23.0, 2.5, ['F3', 'C4', 'A4'], ['C4', 'F4']],
  ], what: 'Jin: warm and sturdy, the horns; the last chord ends on "one banner" (26.7)' },
  // ---- Chu (C1-C3), round 01 fix (the critic's A-01, A-05; the user's review: Chu's army, the frog only at the side): a
  // real marsh under the narrator, all Seed Audio 1.5 field recordings, nothing synthesised: frogs croaking close
  // (sfx-marsh-dawn, 0-7.6 s of it), water dripping and trickling with frogs far off (sfx-marsh-drips), the fleet's oars
  // as a bed (sfx-rowing's middle, 2.8-10.4 s: strokes of several boats, not in step, as the fourteen are not), and the
  // two close boats' catches in C3 on their strokes. The host makes no other sound (the fixer's hand-off: none needed)
  { kind: 'AMBIENCE', recipe: 'take', take: 'sfx-marsh-dawn', from: 0, to: S_.bogBoats[1], offset: 0, gain: -11, what: 'Chu: frogs croaking close in the reeds' },
  { kind: 'AMBIENCE', recipe: 'take', take: 'sfx-marsh-drips', from: 0, to: S_.bogBoats[1], offset: .3, gain: -9, what: 'Chu: water dripping from the roots, frogs far off across the marsh' },
  { kind: 'AMBIENCE', recipe: 'take', take: 'sfx-rowing', from: 0, to: S_.bogBoats[1], offset: 2.8, gain: -13, pan: .15, what: "Chu: the fleet's oars, fourteen boats rowing east (C1), far" },
  // a low murmur of the host far off across the water, under all of Chu (sfx-host-murmur-2, its water lapping close)
  { kind: 'AMBIENCE', recipe: 'take', take: 'sfx-host-murmur-2', from: 0, to: S_.bogBoats[1], offset: .3, gain: -22, pan: -.1, what: 'Chu: the host waiting in its boats and ranks, a low murmur far off' },
  // C2: the deck's ranks raise their bows on Vira's order, each man on his own frame 3.95-4.50 (up in 0.2 s): a soft
  // rustle of cloth and leather and the bows' wood knocking (sfx-bows-raised, its 0.55-1.85 s), behind her, cut with C2
  { kind: 'AMBIENCE', recipe: 'takeHits', take: 'sfx-bows-raised', at: [3.90], offset: .55, len: 1.3, fadeIn: .1, fade: .3, gain: -13, pan: .2, from: S_.viraDeck[0], to: S_.viraDeck[1], what: "the deck's ranks raise their bows: a soft rustle of many men" },
  // the boats that push off under the deck (their first catches, out of C2's frame below: A2 4.43 light, B2 4.83), then
  // close in C3: A2 the centre boat 5.53, 6.63; B2 the left boat 5.93, 7.03 (the fixer's hand-off, pilot.debug.strokes);
  // one stroke of the take (its catch at 1.14 s: the blades in, the pull, the drips off them), placed 0.06 s early
  { kind: 'AMBIENCE', recipe: 'takeHits', take: 'sfx-rowing', at: [4.43, 4.83].map(t => t - .06), offset: 1.08, len: 1.0, fade: .4, gain: -19, pan: .05, from: 0, to: S_.bogBoats[1], what: 'the two boats push off under the deck: their first strokes' },
  { kind: 'AMBIENCE', recipe: 'takeHits', take: 'sfx-rowing', at: [5.53, 6.63].map(t => t - .06), offset: 1.08, len: 1.0, fade: .4, gain: -13, pan: .1, from: 0, to: S_.bogBoats[1], what: "C3: the centre boat's oars (A2), close" },
  { kind: 'AMBIENCE', recipe: 'takeHits', take: 'sfx-rowing', at: [5.93, 7.03].map(t => t - .06), offset: 1.08, len: 1.0, fade: .4, gain: -16, pan: -.35, from: 0, to: S_.bogBoats[1], what: "C3: the left boat's oars (B2)" },
  // ---- Qi (Q1-Q2): waves on the harbour wall and gulls (Seed Audio 1.5); the quill, the coins and the bite
  { kind: 'AMBIENCE', recipe: 'take', take: 'sfx-harbour', from: S_.qiHarbour[0], to: S_.florinBite[1], gain: -15, offset: .4, what: 'Qi: waves washing on the stone, gulls' },
  { kind: 'AMBIENCE', recipe: 'take', take: 'sfx-rigging', from: S_.qiHarbour[0], to: S_.qiHarbour[1], offset: 4.8, gain: -11, what: "Q1: the moored ships' masts and rigging creaking, ropes straining" },
  // ---- Yan (Y1-Y3): wind over snow with its hiss, thickening in the white-out; the wolves' paws on the crust
  { kind: 'AMBIENCE', recipe: 'wind', from: S_.yanRampart[0], to: S_.aaronWatch[1], gain: 6, high: 1.5, gust: .9, what: 'Yan: wind over snow, the hiss of blown snow' },
  { kind: 'AMBIENCE', recipe: 'wind', from: S_.aaronWatch[0], to: S_.aaronWatch[1], gain: 2, high: 1.8, gust: 1, what: 'Yan: the snow thickens (the white-out)' },
  { kind: 'AMBIENCE', recipe: 'snowSteps', from: E.GATE + .15, to: S_.scoutsOut[1], rate: 3, gain: 3, pan: .1, what: "the wolves' paws breaking crusted snow" },
  { kind: 'AMBIENCE', recipe: 'snowSteps', from: S_.aaronWatch[0], to: S_.aaronWatch[1], rate: 4, gain: -6, pan: .2, what: "the wolves' paws, far below" },
  // ---- Jin (J1-J5): a low wind under the forges to the end; the forges ring far off; the yard (the smith's hammer, the
  // wardens' drill, the horse walking, the banner); the west smithy (its fire, the bellows); the keep's banners
  { kind: 'AMBIENCE', recipe: 'wind', from: S_.jinKeep[0], to: E.END, gain: 2, high: .9, gust: .3, what: 'Jin: a low wind (3 dB down in the round 01 fix: room for the yard under the 17 dB rule)' },
  { kind: 'AMBIENCE', recipe: 'flags', from: S_.jinKeep[0], to: S_.jinKeep[1], gain: 2, what: "the keep's banners, far" },
  { kind: 'AMBIENCE', recipe: 'anvil', at: [18.55, 19.35], gain: 0, pan: -.4, what: 'the forges ring, far off (their smoke in the picture)' },
  { kind: 'AMBIENCE', recipe: 'flags', from: S_.threeHouses[0], to: S_.threeHouses[1], gain: 5, pan: -.1, what: "the yard's banner over the three houses" },
  // (round 01 fix: the synthesised anvil was heard as sneakers squeaking; a Seed Audio 1.5 smith's blow, sliced onto each stroke)
  { kind: 'AMBIENCE', recipe: 'takeHits', take: 'sfx-anvil', at: [SMITH_HITS[1], SMITH_HITS[4]].map(t => t - .02), offset: 1.58, len: .6, fade: .25, gain: -10, pan: -.3, what: "the Han smith's hammer on his anvil (on the left in threeHouses): the strokes in the line's pauses" },
  { kind: 'AMBIENCE', recipe: 'takeHits', take: 'sfx-anvil', at: [SMITH_HITS[0], SMITH_HITS[2], SMITH_HITS[3]].map(t => t - .02), offset: 1.58, len: .6, fade: .25, gain: -19, pan: -.3, what: "the Han smith's hammer: the strokes under the words" },
  { kind: 'AMBIENCE', recipe: 'drill', at: [20.75, 21.9], men: 2, lag: .07, gain: 14, pan: .3, what: "the Wei wardens' overhead chop, in time (on the right)" },
  { kind: 'AMBIENCE', recipe: 'hooves', from: S_.threeHouses[0], to: S_.threeHouses[1], stride: 1.03, gain: 4, pan: .1, what: "the Zhao rider's horse walking its circle" },
  { kind: 'AMBIENCE', recipe: 'forgeFire', from: S_.forgeWork[0], to: S_.forgeWork[1], gain: 0, pan: -.1, what: "the west smithy's hearth" },
  { kind: 'AMBIENCE', recipe: 'takeHits', take: 'sfx-bellows', at: [22.75, 23.65, 24.55].map(t => t - .55), offset: .2, len: .8, fadeIn: .05, fade: .25, from: S_.forgeWork[0], to: S_.forgeWork[1], gain: -5, what: "the villager's bellows (PUMPS: the board down; a Seed Audio 1.5 push on each)" },
  { kind: 'AMBIENCE', recipe: 'flags', from: S_.craneBanner[0], to: E.END, gain: 11, what: "the keep's two banners over the lords" },
  // ---- the story sounds (meaningful): each on the picture's event
  { kind: 'SFX', recipe: 'coin', at: E.CLINKS, gain: 5, meaningful: true, what: 'two coins clinking onto a stack' },
  { kind: 'SFX', recipe: 'bite', at: E.BITE, gain: 11, meaningful: true, what: 'his teeth on the gold: a small hard click' },
  { kind: 'SFX', recipe: 'coin', at: E.LAY, gain: 2, meaningful: true, what: 'the coin laid on its stack: one click' },
  { kind: 'SFX', recipe: 'takeSlice', take: 'sfx-gate-open', at: E.GATE, offset: .18, len: .62, fade: .25, gain: -9, room: .2, meaningful: true, what: "the gate's two leaves swinging out: a creak of wood and iron" },
  // the howl: a recorded howl from its own onset (sfx-wolf-howl-5, 2.08 s in), its rise from 300 to 400 Hz, faded as the
  // head comes down: 15.90-16.77, before the cut into Y3 (16.80); about level with the narrator's "Vigil"
  { kind: 'SFX', recipe: 'takeSplice', take: 'sfx-wolf-howl-5', at: E.HOWL_UP[0], pieces: [[2.08, 2.95]], fadeIn: .05, fade: .25, gain: 6, meaningful: true, who: "the lead scout's wolf", plot: "the Vigil's riders setting out: the howl sends the file off into the snow", what: 'the lead wolf howls, its head up' },
  { kind: 'VOICE', recipe: 'voice', id: 'george-huff', at: E.HUFF, gain: -4, pan: -.25, room: .25, meaningful: true, who: 'George', what: 'George huffs: "Hmph!" (no word)' },
  { kind: 'VOICE', recipe: 'voice', id: 'tusker-snort-3', at: E.SNORT, gain: -4, pan: .25, room: .2, meaningful: true, who: 'Tusker', what: 'Tusker snorts back: "Snrrk!" (no word)' },
];

// ================================================================== the world (COMMON §1) and its light (PLAN §3.3)
// (fix round 01, the lead's second look: the lily pads on Chu's water and banks, drawn untinted by the stage's mesher,
// read as white litter in C1 (t001400); they are taken off the clip's Chu basin before the world is meshed)
const LILY_PAD = 147;
const W = await K.buildWorld({ gameLand: true, places: ['chu', 'qi', 'yan', 'jin'], edit: st => {
  const [x0, , z0] = K.placeAt('chu', [-100, 0, 15]), [x1, , z1] = K.placeAt('chu', [-40, 0, 84]);
  for (let x = Math.floor(Math.min(x0, x1)); x <= Math.max(x0, x1); x++) for (let z = Math.floor(Math.min(z0, z1)); z <= Math.max(z0, z1); z++)
    for (let y = 3; y <= 6; y++) if (st.world.getVoxel(x, y, z) === LILY_PAD) st.world.getChunk(Math.floor(x / 16), Math.floor(z / 16))?.setVoxel((x % 16 + 16) % 16, y, (z % 16 + 16) % 16, 0);
} });
const { stage } = W, { scene } = stage;
stage.groundPlane.material.color.set(0x5d7a3e);
stage.camera.far = 700; stage.camera.updateProjectionMatrix();
K.applyLight(stage, K.LIGHT_I, 'chu');
const rig = createLookRig(stage, { default: 'natural' });
K.gameLook(stage); // (the game's sky, fog and shader passes: guideline 15; one shared call)
/** Yan's own weather (STORY I.6, CONTINUITY 3.11): the chapter's sun, colder and paler, the sky white at the horizon. */
const LIGHT_YAN = { ...K.LIGHT_I, sunI: 2.7, sunColor: 0xf3f5ff, hemiSky: 0xd2e2ff, hemiGround: 0xc4ccd8, top: 0x6f94c8, glow: 0xf2f6ff, fog: 0xe6edf4 };
const LIGHT_KEY = { chuMarsh: 'chuWide', qiHarbour: 'qiWide', jinKeep: 'jinWide' };

// ------------------------------------------------------------------ the realms' banners as clip 1 flew them (CONTINUITY 3.9-3.12)
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const CLIP1_FLAGS = [ // [realm, foot, h, w, clip 1's lens (the cloth's face turned to it, as clip 1 has it)]
  ['chu', [-71, 6, 40.5], 7, 1.8, [-78, 14.5, 51]], ['qi', [96.5, 15, -1.5], 2.8, 1.8, [95.5, 17, -14]],
  ['yan', [104.5, 12, -66], 3, 1.8, [100, 14, -55]], ['jin', [26.5, 17, -65.5], 3, 1.8, [38, 18.6, -60]],
];
const FLAGS = CLIP1_FLAGS.map(([realm, foot, h, w, lens]) => { const f = K.placeAt(realm, foot), l = K.placeAt(realm, lens); return K.poleFlag(scene, realm, f, { yaw: yawTo(f, l), h, w }); });
// Jin's yard: the realm's banner on a pole over the three houses (STORY I.7 "All three are under the same purple banner";
// INVENTIONS I-176), its cloth turned to threeHouses' lens
{ const f = jin(16.8, 4, -88.5); FLAGS.push(K.poleFlag(scene, 'jin', f, { yaw: yawTo(f, jin(15.4, 6.8, -73.6)), h: 8.5, w: 3 })); }

// ------------------------------------------------------------------ Chu's set pieces (PLAN §3.8)
// the mist (STORY I.4 "Mist hangs over the mangroves"): the marsh's own haze, Chu's fog (COMMON's LIGHT, 18-140 m), in the
// air between the far trees. (Fix round 01, F-02 and the lead's second look: clip 1's mist sheets (I-06) are not laid
// here: at 4.6 and 6.2 they cut through the deck's people and the rowers, and laid on the water, even at 13 and 8 per
// cent, they turned the black water a pale grey floor: white over black adds in linear light, about 116 of 255 measured
// on the water in t001400 against 12-23 without them, fix/scout/water)
// Chu's water is black (STORY I.4 "beneath the black water"; fix round 01, F-03; INVENTIONS I-180): the world's water
// material, one for every place, is darkened while a Chu shot is drawn and given back for the others (directors)
// (B-63, 2026-12-09: the world's water is the game's shader, with no colour to darken per shot: Chu's water takes the black
// tint on its own vertices instead, as the game tints water by its biome (K.tintWater); the game's waves and sky on it)
K.tintWater(W.stage, 'chu', 0x060d0d);
// sea lanterns beneath the black water (STORY I.4 "sea lanterns glow teal beneath the black water"; INVENTIONS I-165):
// the game's sea lantern block just under the surface, seen faintly through the black water (0.93 opaque in Chu), and a
// soft teal glow on the water over it. (Fix round 01, F-03 and the lead's second look: on the black water a glow 3 m
// across at half strength reads as light from beneath; the 4.2 m discs at full strength read as blobs on a floor)
const seaTex = await blockTex('sea_lantern.png');
const LANTERNS = [[-70.5, 48.5], [-63, 47.8], [-58, 43.5], [-60, 35], [-66.5, 34], [-57, 38.5]].map(([x, z], i) => {
  const g = new T.Group(); g.position.set(...chu(x + .5, 3.32, z + .5)); scene.add(g);
  g.add(new T.Mesh(new T.BoxGeometry(.96, .5, .96), new T.MeshBasicMaterial({ map: seaTex, color: 0xbff4ee, fog: true })));
  const c = document.createElement('canvas'); c.width = c.height = 64; const x2 = c.getContext('2d'), gr = x2.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(70,235,205,.55)'); gr.addColorStop(.35, 'rgba(30,175,165,.22)'); gr.addColorStop(1, 'rgba(20,140,140,0)'); x2.fillStyle = gr; x2.fillRect(0, 0, 64, 64);
  const halo = new T.Mesh(new T.PlaneGeometry(3.0, 3.0), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: true }));
  halo.rotation.x = -PI / 2; halo.position.y = .62; halo.renderOrder = 3; g.add(halo); g.userData.halo = halo; g.userData.ph = i * 1.7;
  return g;
});
// the long boats (STORY I.4; INVENTIONS I-167): the game's mangrove boat (src/boatModel.js) drawn 1.9 times as long, the
// game's oars out, moved aft beside the boatman (STORY C9 "the bog boatmen row"), a stroke every 1.1 s as the game
// sweeps its oars (rails.js: sin, 0.35 rad). (Fix round 01, the user's review: Chu's host, six boats of hooded archers.
// Chu's basin (the map, fix/scout/map): water x -76..-48, z 32..50, the dock across it at z 40-43 from the deck (east
// edge x -76) to x -62. Lanes: A z 44.7 and B z 47.9 south of the dock, C z 35.8 north of it. Four row from frame 0 at
// 1 m/s; the two moored under Vira's deck push off on her order (ORDER), A first)
const BOAT_Y = 3.78, BOAT_V = 1.0;
const BOAT_PLAN = [ // [lane z, x at t0, t0: the first stroke (negative: under way from frame 0)]
  [44.7, -62.0, -3], [47.9, -60.0, -3.3], [37.4, -64.5, -2.75], [37.4, -57.5, -3.5],
  [44.7, -73.0, E.ORDER + .35], [47.9, -70.4, E.ORDER + .75],
];
const BOATS = BOAT_PLAN.map(([z, x0, t0]) => {
  const b = createBoatModel('mangrove_boat'); b.group.scale.set(1, 1, 1.9);
  for (const o of [b.leftOar, b.rightOar]) o.position.z = .15;
  b.group.rotation.y = EAST; // (not in the scene: drawn by FLEET's instanced meshes with the fleet, check-theater-draws: 15 meshes a boat)
  return { g: b.group, x0, z, t0, oars: [b.leftOar, b.rightOar] };
});
const STROKE = 1.1;
/** boat i's stroke at t: 0 before its first; u the phase (0..1) of the stroke, `sweep` the oars' turn, `lift` the blades out of the water */
const stroke = (i, t) => { const u0 = (t - BOATS[i].t0) / STROKE; if (u0 <= 0) return { on: 0, u: 0, sweep: 0, lift: 0 };
  const on = smooth(0, .35, u0), u = u0 % 1, a = 2 * PI * u; return { on, u, sweep: on * .4 * Math.sin(a), lift: on * (.5 + .5 * Math.cos(a)) }; };
/** How far boat i has glided at t: still until its first stroke, then up to BOAT_V over about a second. */
const glide = (i, t) => { const u = t - BOATS[i].t0; return u <= 0 ? 0 : BOAT_V * (u - .35 + .35 * Math.exp(-u / .35)); };
const boatAt = (i, t) => chu(BOATS[i].x0 + glide(i, t) - (BOATS[i].t0 < 0 ? glide(i, 0) : 0), BOAT_Y, BOATS[i].z);
/** every stroke's catch (the blades going into the water, a quarter of the stroke in: `lift` through 0.5 on its way
 *  down) in the clip's Chu shots: for the sound agent (pilot.debug.strokes) */
const STROKE_TIMES = BOATS.map((b, i) => { const out = []; for (let k = 0; k < 12; k++) { const t = b.t0 + .25 * STROKE + k * STROKE; if (t >= 0 && t < 7.6) out.push(+t.toFixed(2)); } return out; });
// the fleet (the lead's second look at the fix: "It is not an army"; STORY I.4 "a fleet of long boats, fourteen of them
// in four lanes"; INVENTIONS I-167): eight more of the same long boats, under way from frame 0 at the same 1 m/s, each at
// its own stroke. Lanes N (z 33.8) and C (37.4) north of the dock, B (47.9) south of it; none in lane A, where C3's lens
// sits. They are drawn by instancing: one mesh for every hull, one for each side's oars (3 draws, not 15 a boat).
// Their crews are copies of the cast's bog archer and boatman (CREW, below); four of them fly Chu's banner at the bow
const FLEET_PLAN = [[33.8, -74.0], [33.8, -67.5], [33.8, -61.0], [33.8, -54.5], [37.4, -71.0], [37.4, -51.0], [47.9, -66.5], [47.9, -53.5]];
const FLEET = (() => {
  const b = createBoatModel('mangrove_boat'); b.group.updateMatrixWorld(true);
  const under = (o, g) => { for (let q = o; q; q = q.parent) if (q === g) return true; return false; };
  const rel = (o, ref) => ref.matrixWorld.clone().invert().multiply(o.matrixWorld);
  const geoOf = (root, keep) => { const gs = []; root.traverse(o => { if (o.isMesh && keep(o)) gs.push(o.geometry.clone().applyMatrix4(rel(o, root))); }); return mergeGeometries(gs); };
  const mat = b.group.getObjectByName('floor').material;
  const hull = geoOf(b.group, o => !under(o, b.leftOar) && !under(o, b.rightOar)), oarL = geoOf(b.leftOar, () => true), oarR = geoOf(b.rightOar, () => true);
  const nF = FLEET_PLAN.length, n = nF + BOATS.length, ims = [hull, oarL, oarR].map(g => { const m = new T.InstancedMesh(g, mat, n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.name = 'the fleet'; scene.add(m); return m; });
  const pivots = [b.leftOar, b.rightOar].map(o => o.position.clone().setZ(.15));
  const boats = FLEET_PLAN.map(([z, x0], i) => ({ z, x0, ph: (i * .37 + .11) % 1 }));
  const M = new T.Matrix4(), O = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = V(1, 1, 1), sc = V(1, 1, 1.9);
  return { boats, ims,
    at: (i, t) => chu(boats[i].x0 + BOAT_V * t, BOAT_Y, boats[i].z),
    stroke: (i, t) => { const u = ((t / STROKE + boats[i].ph) % 1 + 1) % 1, a = 2 * PI * u; return { u, sweep: .4 * Math.sin(a), lift: .5 + .5 * Math.cos(a) }; },
    show(on) { for (const m of ims) m.visible = on; },
    update(t) { boats.forEach((_, i) => { const p = FLEET.at(i, t), r = FLEET.stroke(i, t);
      M.compose(V(...p), q.setFromEuler(e.set(0, EAST, 0)), sc); ims[0].setMatrixAt(i, M);
      O.compose(pivots[0], q.setFromEuler(e.set(0, r.sweep, .25 - .2 * r.lift)), one); ims[1].setMatrixAt(i, M.clone().multiply(O));
      O.compose(pivots[1], q.setFromEuler(e.set(0, -r.sweep, -.25 + .2 * r.lift)), one); ims[2].setMatrixAt(i, M.clone().multiply(O)); });
      // the six boats of the cast's figures, by the same meshes (their stroke and glide as before: stroke(), boatAt())
      BOATS.forEach((_, i) => { const p = boatAt(i, t), r = stroke(i, t), j = nF + i;
        M.compose(V(...p), q.setFromEuler(e.set(0, EAST, 0)), sc); ims[0].setMatrixAt(j, M);
        O.compose(pivots[0], q.setFromEuler(e.set(0, r.sweep, .25 - .2 * r.lift)), one); ims[1].setMatrixAt(j, M.clone().multiply(O));
        O.compose(pivots[1], q.setFromEuler(e.set(0, -r.sweep, -.25 + .2 * r.lift)), one); ims[2].setMatrixAt(j, M.clone().multiply(O)); });
      for (const m of ims) m.instanceMatrix.needsUpdate = true; },
  };
})();
const FLEET_FLAGS = [1, 3, 4, 7].map(i => ({ i, g: K.poleFlag(scene, 'chu', chu(0, 0, 0), { yaw: PI, h: 2.4, w: .85 }) }));

// ------------------------------------------------------------------ Qi's set pieces
// golden sails (clip 1's colours): four ships, one alongside pier 1's south side with its gangplank (I-168), one at
// anchor, two at pier 2 (clip 1's berths, nudged clear of the piers' stone)
// Each ship is the sets' boxes, six materials a box (ironFigure part): about 90 draws a ship and as many again for its
// shadow, 935 draws in qiHarbour (check-theater-draws). They never move here, so each is drawn as one mesh per look:
// the faces of one plain colour together, each painted face on its own (the picture is the same)
/** A still group's meshes merged by look: every face group of every mesh, by its material's map or its plain colour. */
function mergeStill(g) {
  g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), buckets = new Map(), old = [];
  g.traverse(o => { if (!o.isMesh || o.isSkinnedMesh) return; old.push(o);
    const mats = Array.isArray(o.material) ? o.material : [o.material], geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    const rel = inv.clone().multiply(o.matrixWorld), groups = geo.groups.length ? geo.groups : [{ start: 0, count: geo.attributes.position.count, materialIndex: 0 }];
    for (const gr of groups) { const m = mats[gr.materialIndex ?? 0]; if (!m) continue;
      const key = m.map || m.emissiveMap || m.transparent ? m.uuid : `${m.type}|${m.color?.getHex()}|${m.emissive?.getHex() ?? 0}|${m.roughness}|${m.metalness}`;
      const sub = new T.BufferGeometry();
      for (const [name, a] of Object.entries(geo.attributes)) sub.setAttribute(name, new T.BufferAttribute(a.array.slice(gr.start * a.itemSize, (gr.start + gr.count) * a.itemSize), a.itemSize));
      sub.applyMatrix4(rel); if (!buckets.has(key)) buckets.set(key, { m, geos: [] }); buckets.get(key).geos.push(sub); } });
  for (const o of old) o.parent.remove(o);
  for (const { m, geos } of buckets.values()) { const me = new T.Mesh(mergeGeometries(geos), m); me.castShadow = me.receiveShadow = true; g.add(me); }
  return { meshes: old.length, after: buckets.size };
}
const SHIPS = [[112, 21.4], [112, 43.6], [112, 51.4], [122, 27]].map(([x, z]) => { const s = ship(scene, { sail: '#e8c040', trim: '#8e1814' }); s.position.set(...qi(x, 3.9, z)); s.rotation.y = -PI / 2; s.userData.merged = mergeStill(s); return s; });
const plankMat = blockMaterial(await blockTex('spruce_planks.png'));
const GANG = [qi(112.5, 5.22, 19.7), qi(112.5, 4.02, 17.9)];
{ const a = V(...GANG[0]), b = V(...GANG[1]), mid = a.clone().lerp(b, .5), len = a.distanceTo(b);
  const g = new T.Group(); g.position.copy(mid); g.rotation.x = -Math.atan2(a.y - b.y, a.z - b.z); scene.add(g);
  texBox(g, [.8, .07, len], [0, 0, 0], plankMat); }
// Florin's table, stool, ledger and coins (STORY I.5; INVENTIONS I-169): spruce, the coins discs of the game's gold
const TABLE = { x: 101.25, z: 22.0, top: 4.80 }, STOOL_TOP = 4.46;
{ const g = new T.Group(); g.position.set(...qi(TABLE.x, 4, TABLE.z)); scene.add(g);
  texBox(g, [.8, .06, 1.6], [0, .77, 0], plankMat);
  for (const [dx, dz] of [[-.34, -.74], [.34, -.74], [-.34, .74], [.34, .74]]) texBox(g, [.07, .74, .07], [dx, .37, dz], plankMat);
  const st = new T.Group(); st.position.set(...qi(100.15, 4, 22.0)); scene.add(st);
  texBox(st, [.42, .06, .42], [0, .43, 0], plankMat); for (const [dx, dz] of [[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17]]) texBox(st, [.05, .4, .05], [dx, .2, dz], plankMat); }
const leather = new T.MeshLambertMaterial({ color: 0x5a3018 }), page = new T.MeshLambertMaterial({ color: 0xf0e6cc }), ink = new T.MeshLambertMaterial({ color: 0x2a2228 });
{ const g = new T.Group(); g.position.set(...qi(101.2, TABLE.top, 21.42)); g.rotation.y = .08; scene.add(g);
  const b = (s, p, m) => { const me = new T.Mesh(new T.BoxGeometry(...s), m); me.position.set(...p); me.castShadow = me.receiveShadow = true; g.add(me); };
  b([.3, .02, .44], [0, .01, 0], leather); b([.27, .022, .2], [0, .025, -.105], page); b([.27, .022, .2], [0, .025, .105], page);
  for (let i = 0; i < 5; i++) b([.16, .003, .008], [-.02, .037, -.17 + i * .03], ink); }
const gold = new T.MeshStandardMaterial({ color: 0xe8c040, metalness: .75, roughness: .32, emissive: 0x3a2800 });
const COIN = new T.CylinderGeometry(.032, .032, .011, 14);
const coinsAt = list => { const geos = list.map(([x, y, z, r]) => { const g = COIN.clone(); g.rotateX(r ?? 0); g.translate(x, y, z); return g; }); return geos; };
{ // the pile (his right, south) and three stacks (before him); one merged mesh
  const parts = [], [px, pz] = [101.18, 22.52];
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .02 + .055 * ((i * .37) % 1); parts.push([px + Math.cos(a) * r, TABLE.top + .006 + .011 * Math.floor(i / 9), pz + Math.sin(a) * r, (i % 3) * .2]); }
  for (const [sx, sz, n] of [[101.36, 21.9, 9], [101.36, 22.0, 7], [101.36, 22.1, 5]]) for (let k = 0; k < n; k++) parts.push([sx, TABLE.top + .0055 + k * .011, sz, 0]);
  const m = new T.Mesh(mergeGeometries(coinsAt(parts.map(([x, y, z, r]) => [...qi(x, y, z).map((v, i) => v), r]))), gold); m.castShadow = true; scene.add(m); }
const STACK_TOP = (n => qi(101.36, TABLE.top + .0055 + n * .011, 22.1))(5);
const HAND_COIN = new T.Mesh(COIN, gold); scene.add(HAND_COIN);       // the coin he tests, at his right fist
const LAID_COIN = new T.Mesh(COIN, gold); LAID_COIN.position.set(...STACK_TOP); scene.add(LAID_COIN); // on its stack after LAY
const DROP_COINS = [0, 1].map(() => { const m = new T.Mesh(COIN, gold); scene.add(m); return m; }); // the two counted coins

// ------------------------------------------------------------------ Yan's set pieces
// the gate's two leaves (STORY I.6 "the gate opens"; INVENTIONS I-171): the sets' gate leaves at 3/7 of their size, the
// opening's own 3 x 3 m, on the wall's outer face; they swing outward
const GATE = gateLeaves(scene, yan(96.5, 4, -59.9)); GATE.scale.setScalar(3 / 7);
const gateOpen = t => smooth(E.GATE, E.GATE + .32, t);
// blown snow (STORY I.6 "Snow blows over the deepslate rampart"; INVENTIONS I-170): flakes drifting east on the wind
// over the wall and the snowfield, wrapping in their box
const SNOW = (() => {
  const n = 1600, pos = new Float32Array(n * 3), seed = new Float32Array(n * 3), [bx, , bz] = yan(86, 4, -70);
  for (let i = 0; i < n; i++) { const r = k => (Math.sin((i + 1) * (12.9898 + k * 7.1) + k * 78.233) * 43758.5453 % 1 + 1) % 1; seed[i * 3] = r(1) * 30; seed[i * 3 + 1] = r(2) * 16; seed[i * 3 + 2] = r(3) * 30; }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const pts = new T.Points(geo, new T.PointsMaterial({ color: 0xffffff, size: .07, transparent: true, opacity: .85, depthWrite: false, fog: true }));
  pts.frustumCulled = false; scene.add(pts);
  return { pts, update(t) { for (let i = 0; i < n; i++) { const sx = seed[i * 3], sy = seed[i * 3 + 1], sz = seed[i * 3 + 2];
    pos[i * 3] = bx + ((sx + t * 3.4) % 30 + 30) % 30; pos[i * 3 + 1] = 4 + ((sy - t * .7 + Math.sin(t * 1.3 + sx) * .3) % 16 + 16) % 16; pos[i * 3 + 2] = bz + ((sz + t * .6 + Math.sin(t * .9 + sy) * .4) % 30 + 30) % 30; }
    geo.attributes.position.needsUpdate = true; } };
})();

// ------------------------------------------------------------------ Jin's set pieces
// the forges' smoke as clip 1 has it (I-24), and the fire in the west smithy's hearth, before its blast furnace (I-174)
const FORGE_SMOKE = [[21.5, 9.6, -71.5, 5], [-0.5, 9.6, -71.5, 6]].map(([x, y, z, seed]) => { const g = smoke(scene, jin(x, y, z), { n: 18, seed }); g.scale.setScalar(1.6); return g; });
const FORGE_AT = jin(.25, 4.0, -71.5), FORGE = fire(scene, FORGE_AT, { size: .55, light: 9 });
// the bellows (STORY I.7; INVENTIONS I-173): two spruce boards and a leather middle, an iron nozzle into the smithy's door;
// the top board hinged at the nozzle end, lifted and pressed with the villager's pumps; on a spruce stand at waist height
const BELLOWS = (() => {
  const g = new T.Group(); g.position.set(...jin(2.05, 4.5, -70.0)); scene.add(g);
  for (const x of [.45, 1.5]) texBox(g, [.14, .5, .5], [x, -.25, 0], plankMat);
  texBox(g, [1.5, .07, .62], [.95, .05, 0], plankMat);
  const lid = new T.Group(); lid.position.set(.2, .32, 0); g.add(lid); texBox(lid, [1.5, .07, .62], [.75, 0, 0], plankMat);
  const bag = new T.Mesh(new T.BoxGeometry(1.3, 1, .56), leather); bag.position.set(.9, .18, 0); g.add(bag);
  const nz = new T.Mesh(new T.BoxGeometry(.5, .1, .1), new T.MeshStandardMaterial({ color: 0x6a6e74, metalness: .6, roughness: .5 })); nz.position.set(-.05, .14, 0); g.add(nz);
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return { g, lid, bag, set(k) { lid.rotation.z = -.05 - .22 * k; const h = .08 + .26 * k; bag.scale.set(1, h, 1); bag.position.y = .09 + h / 2; } };
})();
// the Han smith's anvil (the game's anvil picture on a block-sized anvil; I-175)
const anvilMat = blockMaterial(await blockTex('anvil.png'));
{ const g = new T.Group(); g.position.set(...jin(18.2, 4, -83.25)); scene.add(g);
  texBox(g, [.5, .25, .5], [0, .125, 0], anvilMat); texBox(g, [.25, .35, .3], [0, .42, 0], anvilMat); texBox(g, [.62, .26, .4], [0, .72, 0], anvilMat); }
// the ingots the brute carries (STORY I.7; I-172): bars in the game's iron-ingot colour, stacked on his forearms
const INGOTS = (() => { const g = new T.Group(); scene.add(g); const m = new T.MeshStandardMaterial({ color: 0xd8d8d8, metalness: .7, roughness: .35 });
  for (let i = 0; i < 6; i++) { const b = new T.Mesh(new T.BoxGeometry(.34, .07, .12), m); b.position.set(((i % 3) - 1) * .02, Math.floor(i / 3) * .072, ((i % 3) - 1) * .13); b.castShadow = true; g.add(b); }
  return g; })();
// the mariners' sea chests (the sets' chest at 0.62)
const CHESTS = [0, 1].map(() => { const c = chest(scene, 0xe8c040); c.scale.setScalar(.62); return c; });

// ================================================================== the cast (PLAN §3.6; CONTINUITY §4)
const mf = (id, k, name) => K.makeFigure(id, k, { name });
const vira = await mf('vira', null, 'vira');
const assassin = await mf('bogAssassin', null, 'assassin');
// (fix round 01, the user's review: Chu's host. An archer at the bow and a boatman in each of the six boats, and two
// archers on the deck with Vira: eight archers (the cast's one, as the Qin soldiers share theirs) and six boatmen)
const archers = []; for (let i = 0; i < 8; i++) archers.push(await mf('bogArcher', null, `bogArcher${i}`));
const boatmen = []; for (let i = 0; i < 6; i++) boatmen.push(await mf('bogBoatman', i, `bogBoatman${i}`));
const florin = await mf('florin', null, 'florin');
const scholars = [await mf('qiScholar', 0, 'qiScholar0'), await mf('qiScholar', 1, 'qiScholar1')];
const mariners = [await mf('qiMariner', 0, 'qiMariner0'), await mf('qiMariner', 1, 'qiMariner1')];
const aaron = await mf('aaron', null, 'aaron');
const scouts = []; for (let i = 0; i < 3; i++) scouts.push(await mf('yanScout', i, `yanScout${i}`));
const george = await mf('george', null, 'george'), tusker = await mf('tusker', null, 'tusker');
const wardens = [await mf('jinWarden', 0, 'jinWarden0'), await mf('jinWarden', 1, 'jinWarden1')];
const villager = await mf('jinWarden', 3, 'jinWarden3');
const smith = await mf('jinHanSmith', null, 'jinHanSmith'), rider = await mf('jinZhaoRider', null, 'jinZhaoRider');
const brute = await mf('piglinBrute', 0, 'piglinBrute0');
// what each holds in this clip (CONTINUITY 4.2, the c02 row, as changed by this build): Vira's potion tucked away (her
// right hand tosses the scrap), Florin's sceptre set down (his hands count, bite and write), the mariners' spears and the
// brute's axe set down (they carry chests and ingots), the villager's axe set down (he pumps)
const hide = p => { if (p) p.visible = false; };
hide(vira.props.potion); hide(florin.props.sceptre); hide(florin.props.nightcap); for (const m of mariners) hide(m.props.spear); for (const m of boatmen) hide(m.props.trident); hide(brute.props.axe); hide(villager.props.axe);
// Chu's host in numbers (the lead's second look at the fix: "It is not an army"; STORY I.4; CAMERA_SHOTS §20b): copies of
// the cast's bog archer and bog boatman (cineArmy createModelArmy, as clip 1's legion: the figure itself, instanced, its
// elbows and knees bending; the cast's look, no change), each with the kit's painted face, stern. Two templates, 60 copies
// each: the archers in ranks on the deck behind Vira (21) and on the south bank (16), two standing in each fleet boat (16);
// a boatman rowing in each fleet boat (8). Their bows are in the left fist, as the cast's (brokenCastGemini4 bogArcher)
const CREW_TPL = [];
for (const [id, k] of [['bogArcher', null], ['bogBoatman', 0]]) {
  const tpl = await K.makeFigure(id, k, { faces: false, name: id + 'Template' });
  if (tpl.props.trident) tpl.props.trident.removeFromParent(); // the boatman's hands are at his oars
  poseFigure(tpl, {}); tpl.updateMatrixWorld(true); CREW_TPL.push(tpl);
}
const CREW = SF.createSurfacedArmy(scene, createModelArmy, { n: 120, figures: CREW_TPL.map(t => () => t), faceSets: EXPRESSIONS, expressions: [], weapon: null });
const CREW_MS = CREW_TPL.map(t => ({ ms: t.scale.x, leg: t.legLen ?? .75 }));
const QUILL = await createMinecraftSword(florin.handL, 'feather', { length: .3, hand: 'L' }); QUILL.userData.compact = false;
const MAP = await createMinecraftSword(scholars[0].handR, 'filled_map', { length: .42, hand: 'R' }); MAP.userData.compact = false;
const people = [vira, assassin, ...archers, ...boatmen, florin, ...scholars, ...mariners, aaron, ...scouts, george, tusker, ...wardens, villager, smith, rider, brute];
// the beasts (CONTINUITY 4.3): Vira's frog (the game's cold frog at 2.4), Aaron's dire-wolf (the game's wolf at 2.4, Yan's
// collar), the scouts' wolves (1.8, reins), the Zhao rider's chestnut horse (1.68)
const frog = createRideBeast({ kind: 'frog', name: 'frogVira' }); scene.add(frog);
const direWolf = createRideBeast({ kind: 'wolf', name: 'wolfAaron', size: 2.4, collar: '#4a5a6a' }); scene.add(direWolf);
const scoutWolves = [0, 1, 2].map(i => { const w = createRideBeast({ kind: 'wolf', name: `wolfScout${i}`, size: 1.8, collar: '#4a5a6a' }); scene.add(w); return w; });
const horse = createRideHorse({ name: 'horseZhao', coat: 'chestnut', size: 1.68 }); scene.add(horse);
const BEASTS = [frog, direWolf, ...scoutWolves, horse];

// ================================================================== the director, the bodies (PLAN §3.5, §3.6)
const D = await createDirector({ story, stage, cast: people, audioDir: 'cinema-broken-g4' });
K.keepHeldClear(stage, people); // (2026-12-11, HELD fix: what a figure holds is turned out of a floor, a step or a wall, common.js keepHeldClear)
const headOf = (fig, up = .32) => { fig.updateMatrixWorld(true); return fig.head.localToWorld(V(0, up, 0)); };
const fistOf = (fig, side = 'R') => fig['hand' + side].getWorldPosition(new T.Vector3());
const play = (fig, mark, p, t, extra) => { const r = A.resolve(fig, mark, p); D.act(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
/** A figure posed by its own carry (the archery kit's archers: Aaron, the bog archers): its castPose, at y. */
const carryPose = (fig, mark, p, y) => { const r = A.resolve(fig, mark, p); fig.visible = true; fig.userData.castPose({ ...r.q, x: r.x, z: r.z, yaw: r.yaw, y, phase: 0, stride: 0 }); };
const REST = A.POSES.restStand, HERO = A.POSES.heroStand;
let RIDE_T = 0;
const poser = fig => q => { const { x, z, yaw, ...rest } = q; D.act(fig, { x, z, yaw, phase: 0, stride: 0 }, RIDE_T, rest); };
/** A keyed track of poses: [[t, pose], ...], each blended into the next on a smooth step (A.blendPose). */
const keyed = (fig, keys) => t => { let i = keys.findIndex(k => k[0] > t); if (i < 0) return keys[keys.length - 1][1]; if (i === 0) return keys[0][1];
  const [t0, p0] = keys[i - 1], [t1, p1] = keys[i], u = (t - t0) / (t1 - t0); return A.blendPose(p0, p1, u * u * (3 - 2 * u), fig); };
const armR = (fig, base, toward, extend, blade = null) => A.reach(fig, base, { side: 'R', toward, extend, blade });
const armL = (fig, base, toward, extend, blade = null) => A.reach(fig, base, { side: 'L', toward, extend, blade });
/** a pose without one arm's keys: that arm takes the carry of what its fist holds (ironFigure CARRY; COMMON §3) */
const noArm = (p, side) => { const o = { ...p }; delete o['arm' + side]; delete o['elbow' + side]; delete o['wrist' + side]; return o; };

// ---- Chu: Vira and her Bog-Benders (PLAN §5 C1-C3; fix round 01, the user's review). Vira at her deck's east edge over
// the boats, facing east-south-east (bearing 100: the sun's side), stern; two of her archers a step behind her on either
// side; her frog sitting at the deck's south side, still, looking out over the water (decoration: no toss, no catch).
// On ORDER she points out over the water with a straight arm (BODY_ACTING: the elbow straight at the end of the reach),
// holds it and lowers it; her archers nod on it, and the two boats moored under the deck push off (BOAT_PLAN).
const VIRA = mk(chu, -76.75, 44.05, -100 * PI / 180);
const FROG_AT = chu(-79.3, 6, 47.0), FROG_YAW = -150 * PI / 180;
const idleVira = A.idle(41, { base: A.addPose(REST, { headPitch: .04 }), energy: .1, kinds: ['glance', 'shiftFoot'] });
const PT_W0 = A.addPose(REST, { lean: .02, twist: -.08, headPitch: .02 }), PT_H0 = A.addPose(REST, { lean: .06, twist: .1, headPitch: -.04 });
const PT_W = { ...PT_W0, ...armR(vira, PT_W0, [.35, -.6, .5], .55) };     // the fist drawn in at her side
const PT_H = { ...PT_H0, ...armR(vira, PT_H0, [.18, .12, 1], 1) };        // the arm straight out over the water
const viraAct = A.act(vira, { base: idleVira, parts: ['torso', 'head', 'arm', 'fore', 'wrist'], beats: [
  { at: E.ORDER, wind: PT_W, hit: PT_H, anticipation: 9, top: 2, strike: 4, hold: 26, settle: 14, over: .03, give: .08, then: idleVira },
] });
const viraPose = t => play(vira, VIRA, viraAct(t), t, { y: 6 });
const frogPath = ridePath([[0, FROG_AT[0], FROG_AT[2], { stop: true }], [40, FROG_AT[0], FROG_AT[2], { stop: true }]], { horse: frog, groundAt: () => 6, yaw0: FROG_YAW });
function frogPose(t) { frog.pose({ ...frogPath.at(t), headDown: .56, headYaw: .1 * Math.sin(t * .45) }); }
const TMESH = frog.parts.tongue, CROAK = frog.parts.croaking_body;
// the deck's two archers (bows in their carry), a step behind Vira north and south of her; a nod on her order
const DECK_ARCHERS = [mk(chu, -77.7, 42.75, -95 * PI / 180), mk(chu, -77.85, 45.35, -108 * PI / 180)];
const deckIdle = DECK_ARCHERS.map((_, i) => A.idle(44 + i, { base: REST, energy: .08, kinds: ['glance', 'shiftFoot'] }));
const nod = (t, at) => { const u = (t - at) / .45; return u > 0 && u < 1 ? Math.sin(PI * u) : 0; };
// the assassin in the post's shadow (STORY I.4): north of the deck's south-east post, facing the water, very still
const ASSASSIN = mk(chu, -75.45, 46.32, EAST);
const idleAssassin = A.idle(43, { base: A.addPose(REST, { lean: .02, headPitch: .04 }), energy: .02, kinds: ['adjust'], alive: .5 });
// the boats' people: the boatman sitting on the floor amidships, his fists at the oars, leaning into each stroke; the
// archer sitting at the bow (its legs forward), each boat's own; they ride the boat. Boat i has boatman i and archer i.
const ROW0 = { ...REST, sitFloor: 1 };
const ROWS = boatmen.map(m => [
  { ...ROW0, lean: .28, headPitch: -.12, ...armR(m, { ...ROW0, lean: .28 }, [.5, -.45, .75], .98), ...armL(m, { ...ROW0, lean: .28 }, [-.5, -.45, .75], .98) },  // reached forward
  { ...ROW0, lean: -.12, headPitch: .05, ...armR(m, { ...ROW0, lean: -.12 }, [.62, -.55, .12], .72), ...armL(m, { ...ROW0, lean: -.12 }, [-.62, -.55, .12], .72) }, // pulled back
]);
const BOW_LOOK = [-.15, .2, .1, -.2, -.05, .15];
// the ranks (STORY I.4 "More of her hooded archers stand drawn up in ranks on the bank and on her deck"; INVENTIONS
// I-181): three on the deck between Vira's group and her house (its east wall at x -85; the deck's two barrels at
// (-82, 37) and (-82, 43) left clear), facing the water as she does; two on the south bank facing the water (north).
// On her ORDER they raise their bows to the full arm, each on his own frame within half a second, and hold them
const RANKS = [];
for (const [r, x] of [-83.3, -81.7, -80.2].entries()) for (let j = 0; j < 8; j++) { const z = 35.2 + 1.4 * j;
  if (x > -82.6 && x < -80.6 && ((z > 36.4 && z < 38.6) || (z > 42.4 && z < 44.6))) continue;
  const w = chu(x + .12 * Math.sin(j * 1.7 + r), 6, z + .1 * Math.cos(j * 2.3 + r)); RANKS.push({ x: w[0], y: 6, z: w[2], yaw: EAST + .06 * Math.sin(j + 2 * r), key: `deck${r}-${j}`, row: r, col: j }); }
for (const [r, z] of [52.6, 54.0].entries()) for (let j = 0; j < 8; j++) { const w = chu(-77.5 + 1.5 * j + .1 * Math.sin(j * 1.3 + r), 0, z);
  RANKS.push({ x: w[0], y: stage.groundAt(w[0], w[2]), z: w[2], yaw: .08 * Math.sin(j * 2 + r), key: `bank${r}-${j}`, row: 3 + r, col: j }); }
const hsh = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
/** a rank man's bow: 0 in his carry, 1 at the full arm; up on his own frame within half a second of ORDER, held to ORDER + 1.6 */
const raiseOf = (m, t) => { const d = .15 + .35 * hsh(m.row + 1, m.col + 1); return smooth(E.ORDER + d, E.ORDER + d + .2, t) * (1 - smooth(E.ORDER + 1.6 + d, E.ORDER + 2.0 + d, t)); };
/** an archer copy at his carry (u 0) or with his bow out at the full arm (u 1) */
const archerCopy = (f, u, b) => Object.assign(f, { template: 0, expr: 'stern', armL: lerp(.5, 1.45, u) + .02 * b, elbowL: lerp(.55, .08, u), armR: .12 + .02 * b, elbowR: .3, headPitch: -.05 * u });
function chuCrew(t, cam) {
  const list = [];
  for (const m of RANKS) { const b = Math.sin(t * (1.1 + .3 * hsh(m.col, m.row)) + 6.283 * hsh(m.row, m.col)); list.push(archerCopy({ x: m.x, y: m.y, z: m.z, yaw: m.yaw, key: m.key, headYaw: .12 * Math.sin(t * .4 + m.col) }, raiseOf(m, t), b)); }
  FLEET.boats.forEach((_, i) => {
    const p = FLEET.at(i, t), r = FLEET.stroke(i, t), c = Math.cos(2 * PI * r.u), { ms, leg } = CREW_MS[1];
    for (const [dx, dz, k] of [[1.05, .1, 0], [-1.45, -.1, 1]]) list.push(archerCopy({ x: p[0] + dx, y: BOAT_Y + .18, z: p[2] + dz, yaw: EAST + (k ? .15 : -.1), key: `fleet${i}-${k}`, headYaw: .15 * Math.sin(i + k) }, 0, Math.sin(t + i)));
    list.push({ x: p[0] - .62, y: BOAT_Y + .31 - leg * ms, z: p[2], yaw: EAST, key: `oar${i}`, template: 1, seated: true, expr: 'stern', lean: .22 * c, headPitch: -.08,
      armR: 1.05 + .4 * c, armL: 1.05 + .4 * c, elbowR: .35 + .3 * (1 - c), elbowL: .35 + .3 * (1 - c) });
    const fl = FLEET_FLAGS.find(f => f.i === i); if (fl) { fl.g.position.set(p[0] + 1.5, BOAT_Y + .2, p[2]); fl.g.visible = true; fl.g.userData.update(t, 1); }
  });
  CREW.army.draw(K.offLens(list, cam, 1.4)); FLEET.show(true); FLEET.update(t);
}
function chuFrame(t, cam) {
  chuCrew(t, cam);
  viraPose(t); frogPose(t); TMESH.visible = false; CROAK.visible = false;
  play(assassin, ASSASSIN, idleAssassin(t), t, { y: 6 });
  DECK_ARCHERS.forEach((m, i) => { const n = nod(t, E.ORDER + .18 + .12 * i), q = deckIdle[i](t);
    carryPose(archers[6 + i], m, { ...q, headPitch: (q.headPitch ?? 0) + .3 * n, headYaw: (i ? .25 : -.2) * (1 - smooth(E.ORDER - .6, E.ORDER, t)) }, 6); });
  BOATS.forEach((b, i) => {
    const p = boatAt(i, t); b.g.position.set(...p);
    const r = stroke(i, t); b.oars[0].rotation.y = r.sweep; b.oars[1].rotation.y = -r.sweep;
    b.oars[0].rotation.z = .25 - .2 * r.lift; b.oars[1].rotation.z = -.25 + .2 * r.lift;
    // the boats face east (+x): the boatman amidships, a little aft of the oarlocks; the archer at the bow
    const k = r.on ? .5 - .5 * Math.cos(2 * PI * r.u) : .5;
    play(boatmen[i], { x: p[0] - .62, z: p[2], yaw: EAST }, A.blendPose(ROWS[i][0], ROWS[i][1], k, boatmen[i]), t, { y: BOAT_Y + .18 });
    carryPose(archers[i], { x: p[0] + .72, z: p[2], yaw: EAST }, { ...REST, sitFloor: 1, headYaw: BOW_LOOK[i] }, BOAT_Y + .18);
  });
  for (const [i, g] of LANTERNS.entries()) g.userData.halo.material.opacity = .85 + .15 * Math.sin(t * 1.1 + g.userData.ph);
}

// ---- Qi: the mariners with their chests (PLAN §5 Q1), Florin's count and bite (Q2), the scholars arguing behind him
// the mariners: down the gangplank from ship 1's deck to pier 1, then west along it; one already on the pier
const MARINER_ROUTES = [
  route([[7.0, ...xz(qi, 112.5, 20.4)], [7.9, ...xz(qi, 112.5, 19.6)], [9.25, ...xz(qi, 112.5, 17.8)], [10.4, ...xz(qi, 110.6, 17.4)], [13, ...xz(qi, 106.6, 17.4)]]),
  route([[7.0, ...xz(qi, 110.2, 17.5)], [13, ...xz(qi, 102.4, 17.5)]]),
];
const CARRY0 = A.addPose(REST, { lean: -.06 });
/** the arms of a carry, and the lean back under the load: only these keys go to a walker (its legs are the route's) */
const armsOnly = (p, lean) => { const o = { lean }; for (const k of ['armR', 'elbowR', 'wristR', 'armL', 'elbowL', 'wristL']) if (p[k] !== undefined) o[k] = p[k]; return o; };
const CARRY = fig => armsOnly({ ...armR(fig, CARRY0, [.18, -.42, .9], .66), ...armL(fig, CARRY0, [-.18, -.42, .9], .66) }, -.06);
const CARRIES = mariners.map(CARRY);
/** the gangplank's height under a walker at z (own coordinates): 5.22 on the deck's edge to 4.02 on the pier */
const plankY = zOwn => lerp(5.22, 4.02, clamp((19.7 - zOwn) / (19.7 - 17.9)));
function marinersPose(t) {
  mariners.forEach((m, i) => {
    const w = MARINER_ROUTES[i](t), zOwn = w.z - qi(0, 0, 0)[2];
    const y = i === 0 && zOwn > 17.85 ? (zOwn > 19.7 ? 5.22 : plankY(zOwn)) : undefined;
    D.act(m, w, t, { ...CARRIES[i], ...(y !== undefined ? { y } : {}) });
  });
  mariners.forEach((m, i) => { m.updateMatrixWorld(true); const a = fistOf(m, 'L'), b = fistOf(m, 'R'), c = CHESTS[i]; c.visible = true;
    c.position.copy(a.lerp(b, .5)).add(V(0, -.2, 0)); c.rotation.y = m.rotation.y; });
}
// Florin at his table (STORY I.5): seated facing east, his right hand at the pile and the stacks, the quill in his left
const FLORIN = mk(qi, 100.15, 22.0, EAST);
const SEAT = { sit: true, seat: STOOL_TOP };
// (fix round 01, F-01: the head pitches less, the reach does the work, so his face stays to the lens and his head never
//  swings into it; every gesture is a BODY_ACTING `act` beat, anticipation, strike, a hold that lives and a settle, on
//  the times of E, where round 01 blended keyed poses on a smooth step; F-16: the quill rests in his left on the ledger,
//  no longer scratched by a sine)
const FB = A.addPose(REST, { lean: .08, headPitch: .2, spine: .03 });   // counting: bent a little to the table
const FQ = armL(florin, FB, [-.28, -.7, .72], .86);                    // the quill on the ledger
const F_PILE = { ...FB, ...FQ, ...armR(florin, FB, [.42, -.68, .72], .9) };
const F_STACK = { ...FB, ...FQ, ...armR(florin, FB, [.12, -.7, .82], .9) };
const FE = A.addPose(REST, { lean: .03, headPitch: -.02, spine: 0 });
const F_EYE = { ...FE, ...FQ, ...armR(florin, FE, [-.32, .48, .81], .83), headPitch: .08 };
const F_BITE = { ...FE, ...FQ, ...armR(florin, FE, [-.77, -.08, .63], .74), headPitch: .12, lean: .07 };
const F_NOD = { ...F_EYE, headPitch: .26 }, F_NOD_UP = { ...F_EYE, headPitch: .02 };
const FL = A.addPose(REST, { lean: .02, headPitch: .08, spine: .01 });  // the lay: the arm reaches, the eyes go down to the stack
const F_LAY = { ...FL, ...armL(florin, FL, [-.28, -.7, .72], .86), ...armR(florin, FL, [.12, -.7, .82], .95) };
const florinIdle = A.idle(64, { base: F_PILE, energy: .1, kinds: ['glance'], arms: .05 });
const fBeat = (at, wind, hit, o = {}) => ({ at, wind, hit, anticipation: 5, top: 1, strike: 3, hold: 3, settle: 5, over: .03, give: .06, ...o });
const florinAct = A.act(florin, { base: florinIdle, parts: ['torso', 'head', 'arm', 'fore', 'wrist'], beats: [
  ...E.CLINKS.map(at => fBeat(at, F_PILE, F_STACK, { hold: 2, settle: 4, then: F_PILE })),           // a coin from the pile onto the stack
  fBeat(10.62, F_STACK, F_EYE, { anticipation: 4, strike: 5, hold: 6, settle: 0, then: F_EYE }),        // the third coin up to his eye (taken up from RAISE)
  fBeat(E.BITE, F_EYE, F_BITE, { anticipation: 2, top: 0, strike: 3, hold: 4, settle: 5, then: F_EYE }), // the bite
  ...E.NODS.map(at => fBeat(at, F_NOD_UP, F_NOD, { anticipation: 2, top: 0, strike: 3, hold: 1, settle: 3, then: F_EYE })),
  fBeat(E.LAY, F_EYE, F_LAY, { anticipation: 6, strike: 5, hold: 8, settle: 10, over: .02, then: F_PILE }), // laid on its stack
] });
function florinPose(t) { play(florin, FLORIN, florinAct(t), t, { ...SEAT, y: 4 }); }
function coinsFrame(t, cam) {
  florin.updateMatrixWorld(true);
  const f = fistOf(florin, 'R'); HAND_COIN.visible = t >= E.RAISE - .06 && t < E.LAY; HAND_COIN.scale.setScalar(1.7);
  // held up between finger and thumb at the fist's top; on the bite, in the near corner of his mouth (a coin is tested
  // with the side teeth), in front of the fist. (Fix round 01, F-01: his right corner, the one this lens sees; round 01
  // put it in the far corner, half behind his cheek)
  const held = f.clone().add(V(0, .085, 0)), z = florin.spec?.head?.size ?? [.5, .625, .5], mouth = florin.head.localToWorld(V(.24 * z[0], .2 * z[1], -(z[2] ?? z[0]) / 2 - .03));
  const bite = smooth(E.BITE - .1, E.BITE - .02, t) * (1 - smooth(E.BITE + .1, E.BITE + .18, t));
  if (cam) mouth.addScaledVector(cam.pos.clone().sub(mouth).normalize(), .06); // in front of the fist below it, to the lens
  HAND_COIN.position.copy(held.lerp(mouth, bite));
  if (cam) HAND_COIN.quaternion.setFromUnitVectors(V(0, 1, 0), cam.pos.clone().sub(HAND_COIN.position).normalize()); // its face to the lens
  LAID_COIN.visible = t >= E.LAY;
  // the two counted coins: in his fist from the pile, dropped onto the middle stack on CLINKS
  DROP_COINS.forEach((m, i) => { const t1 = E.CLINKS[i], t0 = t1 - .3; m.visible = t >= t0 - .05; if (!m.visible) return;
    if (t < t1) { m.position.copy(f).add(V(0, .02, 0)); m.rotation.set(.4, 0, 0); } else { m.position.set(...qi(101.36, TABLE.top + .0055 + (7 + i) * .011, 22.0)); m.rotation.set(0, 0, 0); } });
}
// the scholars in the arcade behind him, arguing over a chart: the elder holds it out, the younger jabs at it
const SCHOLAR = [mk(qi, 97.35, 20.55, yawFor(.25, 1) + .7), mk(qi, 97.75, 21.85, yawFor(-.25, -1) - .7)];
const SB = [A.addPose(REST, { lean: .04 }), A.addPose(HERO, { lean: .06, twist: .05 })];
const S0_HOLD = { ...SB[0], ...armR(scholars[0], SB[0], [.1, -.15, 1], .72) };
const S1_W = { ...SB[1], ...armR(scholars[1], SB[1], [.15, -.1, .7], .55) }, S1_H = { ...SB[1], ...armR(scholars[1], SB[1], [-.05, -.12, 1], .98) };
const idleS = [A.idle(61, { base: S0_HOLD, energy: .3, kinds: ['glance'] }), A.idle(62, { base: SB[1], energy: .3, kinds: ['tap'] })];
const s1Act = A.act(scholars[1], { base: idleS[1], parts: ['torso', 'head', 'arm', 'fore', 'wrist'], beats: [8.0, 9.2, 10.3, 11.4, 12.4].map(at => ({ at, wind: S1_W, hit: S1_H, anticipation: 7, top: 2, strike: 3, hold: 8, settle: 8, over: .03, give: .12, then: idleS[1] })) });
function qiFrame(t, cam) {
  marinersPose(t); florinPose(t); coinsFrame(t, cam);
  play(scholars[0], SCHOLAR[0], { ...idleS[0](t), armR: S0_HOLD.armR, elbowR: S0_HOLD.elbowR }, t);
  play(scholars[1], SCHOLAR[1], s1Act(t), t);
}

// ---- Yan: Aaron and the dire-wolf on the rampart (PLAN §5 Y1, Y3), the file of scouts out of the gate (Y2)
// Aaron at the crenel over the gate (the walk's top at 12), facing south, very still; the wolf standing beside him to
// the east on the walk, facing him, its head turning after the scouts
const AARON = mk(yan, 96.5, -61.35, SOUTH);
const idleAaron = A.idle(71, { base: A.addPose(HERO, { headPitch: .06 }), energy: .05, kinds: ['adjust'] });
const WOLF_AT = yan(99.4, 12, -61.6);
const wolfPath = ridePath([[0, WOLF_AT[0], WOLF_AT[2], { stop: true }], [40, WOLF_AT[0], WOLF_AT[2], { stop: true }]], { horse: direWolf, groundAt: stage.groundAt, yaw0: WEST });
const scoutLead = () => headOf(scouts[0]);
function aaronAndWolf(t) {
  const watch = smooth(E.OUT + .4, E.OUT + 1.6, t);
  carryPose(aaron, AARON, { ...idleAaron(t), headYaw: .32 * watch, headPitch: .06 + .1 * watch }, 12);
  const st = wolfPath.at(t); direWolf.pose({ ...st, headYaw: .15 * Math.sin(t * .6) * (1 - watch) + .85 * watch, headDown: .5 - .12 * watch });
}
// the scouts: the lead waits in the gateway behind the closed gate; as it opens (GATE) it trots out clear of the leaves,
// bearing south-east (its profile to scoutsOut's lens), stops, howls (HOWL: its head up 60 degrees) and sets off (OUT); the other two follow from the yard, 0.5 s apart, through the gate and up the
// snowfield to the south-east, into the white
const ROUTE_OUT = [[.6, 96.5, -58.6], [1.3, 98.9, -54.4], [2.1, 103.4, -49.4], [3.0, 109.5, -46.6], [4.0, 117.0, -45.8], [5.0, 124.0, -45.6]];
const SCOUT_WAIT = [[96.5, -61.4], [96.5, -63.9], [96.5, -66.3]];
const scoutPaths = SCOUT_WAIT.map(([wx, wz], i) => {
  // scout i is in the gateway at tg; the second and third leave their places .55 and 1.1 s before it. (Fix round 01,
  // F-05: the lead stops sooner, howls with its head held up HOWL_UP, and sets off only on LEAD_OUT, after the file)
  const tg = i ? E.OUT + .5 * i : E.LEAD_OUT, w0 = K.placeAt('yan', [wx, wz]);
  const keys = [[0, w0[0], w0[1], { stop: true }], [tg - .55 * i, w0[0], w0[1], { stop: true }]];
  if (i) { const g = K.placeAt('yan', [96.5, -61.4]); keys.push([tg, g[0], g[1]]); }
  else { const a = K.placeAt('yan', [96.6, -59.6]), m = K.placeAt('yan', [97.2, -58.3]);
    keys.splice(1, 1, [E.GATE + .15, w0[0], w0[1], { stop: true }], [E.GATE + .55, a[0], a[1]], [E.GATE + .85, m[0], m[1], { stop: true }], [tg, m[0], m[1], { stop: true }]); }
  // (the lead, already out of the gate, joins the route at its second point, a little sooner)
  for (const [dt, x, z] of (i ? ROUTE_OUT : ROUTE_OUT.slice(1).map(([d, ...r]) => [d - .45, ...r]))) { const w = K.placeAt('yan', [x, z]); keys.push([tg + dt, w[0], w[1]]); }
  return ridePath(keys, { horse: scoutWolves[i], groundAt: stage.groundAt, yaw0: SOUTH, phase: .3 * i, tempo: [1, .96, 1.04][i] });
});
const scoutMounts = scouts.map((s, i) => createMount(scoutWolves[i], s, poser(s)));
function scoutsRide(t) {
  RIDE_T = t;
  scoutPaths.forEach((path, i) => {
    // (fix round 01, F-05: the head up in 5 frames, held to HOWL_UP's end, down in 6; higher than round 01's; the
    //  riders sit up with their faces to the snowfield, not bowed to the reins)
    const howl = i === 0 ? smooth(E.HOWL_UP[0], E.HOWL_UP[0] + .17, t) * (1 - smooth(E.HOWL_UP[1], E.HOWL_UP[1] + .2, t)) : 0, st = path.at(t);
    scoutMounts[i].ride(howl > 0 ? { ...st, headDown: lerp(st.headDown ?? .5, -.6, howl) } : st, { hands: 'reins', path, extra: { headPitch: -.06 } });
    if (howl > 0) scoutWolves[i].head.rotation.x -= .75 * howl;
  });
  const k = gateOpen(t); GATE.userData.leaves[0].rotation.y = -1.5 * k; GATE.userData.leaves[1].rotation.y = 1.5 * k;
}
function yanFrame(t) { aaronAndWolf(t); scoutsRide(t); SNOW.pts.visible = true; SNOW.update(t); }

// ---- Jin: the three houses in the east yard (PLAN §5 J2), the bellows and the brute (J3), the two lords (J4, J5)
// the Wei wardens drilling the overhead chop together, facing south (a drill: in time, the second a beat behind)
const WARDEN = [mk(jin, 21.3, -80.6, SOUTH), mk(jin, 23.1, -81.4, SOUTH)];
const DRILL = (fig, i) => { const idle = A.idle(81 + i, { base: A.POSES.ready ?? HERO, energy: .1, kinds: ['shiftFoot'] });
  return A.act(fig, { base: idle, parts: ['torso', 'head', 'arm', 'fore', 'wrist'], beats: [18.45, 19.6, 20.75, 21.9, 23.05, 24.2, 25.35, 26.5, 27.65].map(at => ({ at: at + .07 * i, wind: A.POSES.overheadWind, hit: A.POSES.overheadHit, anticipation: 9, top: 3, strike: 3, hold: 6, settle: 8, over: .04, give: .15, then: idle })) }); };
const wardenActs = wardens.map(DRILL);
// the Han smith at his anvil, facing south (the lens), the blade in his left fist on the anvil, the hammer in his right
const SMITH = mk(jin, 18.2, -84.1, SOUTH);
const SM0 = A.addPose(REST, { lean: .2, spine: .08, headPitch: .3 });
const SM_L = armL(smith, SM0, [-.08, -.62, .78], .86, [.12, -.08, 1]);
const SM_W = { ...SM0, ...SM_L, ...armR(smith, SM0, [.2, .55, .45], .55) }, SM_H = { ...SM0, ...SM_L, ...armR(smith, SM0, [.06, -.55, .84], .92) };
const smithIdle = A.idle(91, { base: { ...SM0, ...SM_L }, energy: .05, kinds: ['adjust'] });
const smithAct = A.act(smith, { base: smithIdle, parts: ['torso', 'head', 'arm', 'fore', 'wrist'], beats: SMITH_HITS.concat([22.93, 23.48, 24.03]).map(at => ({ at, wind: SM_W, hit: SM_H, anticipation: 6, top: 1, strike: 3, hold: 2, settle: 4, over: .05, give: .1, then: smithIdle })) });
// the Zhao rider walking his chestnut horse in a circle (2.4 m) in the yard's north-east
const RIDE_C = [20.2, -90.5], RIDE_R = 2.4, RIDE_W = 1.5 / 2.4;
const horsePath = ridePath(Array.from({ length: 24 }, (_, i) => { const t = 17.0 + i * .55, a = 1.1 + RIDE_W * (t - 17.0), w = K.placeAt('jin', [RIDE_C[0] + RIDE_R * Math.cos(a), RIDE_C[1] + RIDE_R * Math.sin(a)]); return [t, w[0], w[1]]; }), { horse, groundAt: stage.groundAt });
const riderMount = createMount(horse, rider, poser(rider));
// the villager at the bellows' tail (north of it, facing south: the lens), pressing its lid and lifting it; the brute
// carrying his ingots past behind him to the smithy's door
const VILLAGER = mk(jin, 3.5, -70.78, SOUTH);
const VB = A.addPose(REST, { lean: .1, spine: .05, headPitch: .06 });
const VD = { ...VB, lean: .2, headPitch: .1 };
const V_UP = { ...VB, ...armR(villager, VB, [.14, -.22, .9], .8), ...armL(villager, VB, [-.14, -.22, .9], .8) };
const V_DN = { ...VD, ...armR(villager, VD, [.12, -.62, .75], .95), ...armL(villager, VD, [-.12, -.62, .75], .95) };
const PUMPS = [22.75, 23.65, 24.55, 25.45, 26.35];
const pumpK = t => { let k = 0; for (const p of PUMPS) { const u = (t - (p - .45)) / .9; if (u >= 0 && u <= 1) k = Math.max(k, Math.sin(PI * u)); } return k; };
const BRUTE_ROUTE = route([[22.2, ...xz(jin, 6.4, -76.2)], [24.6, ...xz(jin, 3.0, -72.25)]]);
const BR0 = A.addPose(REST, { lean: -.05 });
const BRUTE_CARRY = armsOnly({ ...armR(brute, BR0, [.16, -.4, .9], .66), ...armL(brute, BR0, [-.16, -.4, .9], .66) }, -.05);
// George and Tusker at the top of the steps, side by side, turned a little to each other, pointing apart, arguing:
// George (west) points west with his staff, Tusker (east) points east with his free left arm, his axe in its carry in
// his right; jabs on their beats
const GEORGE = mk(jin, 8.9, -76.4, SOUTH + .3), TUSKER = mk(jin, 11.6, -76.4, SOUTH - .3);
const T0 = noArm(A.addPose(HERO, { headYaw: -.55, lean: .04 }), 'R'), G0 = A.addPose(REST, { headYaw: .55, lean: -.02 });
const T_PT = { ...T0, ...armL(tusker, T0, [-1, .22, .3], 1) }, T_WD = { ...T0, ...armL(tusker, T0, [-.7, .1, .45], .62) };
const G_PT = { ...G0, ...armR(george, G0, [1, .2, .3], 1, 'arm') }, G_WD = { ...G0, ...armR(george, G0, [.65, .1, .5], .6, 'arm') };
const tIdle = A.idle(95, { base: T_PT, energy: .12, kinds: ['glance'], arms: .15 }), gIdle = A.idle(96, { base: G_PT, energy: .12, kinds: ['glance'], arms: .15 });
const jabs = (base, wind, hit, ats) => ats.map(at => ({ at, wind, hit, anticipation: 6, top: 2, strike: 3, hold: 8, settle: 8, over: .03, give: .15, then: base }));
const tuskerAct = A.act(tusker, { base: tIdle, parts: ['torso', 'head', 'arm', 'fore', 'wrist'], beats: [
  ...jabs(tIdle, T_WD, T_PT, [24.0, 25.5, 26.55]),
  // (fix round 01, F-09: the snort in the body: drawn back and up, then thrust at George, head down like a charging boar)
  { at: E.SNORT + .04, wind: A.addPose(T_PT, { lean: -.14, headPitch: -.22, spine: -.08 }), hit: A.addPose(T_PT, { lean: .18, headPitch: .28, spine: .08 }), anticipation: 5, top: 1, strike: 3, hold: 9, settle: 12, over: .04, give: .12, then: tIdle },
] });
const georgeAct = A.act(george, { base: gIdle, parts: ['torso', 'head', 'arm', 'fore', 'wrist'], beats: [
  ...jabs(gIdle, G_WD, G_PT, [24.6, 26.0]),
  // (fix round 01, F-09: the huff in the body: a breath in, then back on his heels, chest out, chin up, nose in the air)
  { at: E.HUFF + .05, wind: A.addPose(G_PT, { lean: .08, spine: .1, headPitch: .14 }), hit: A.addPose(G_PT, { lean: -.16, spine: -.18, headPitch: -.36 }), anticipation: 7, top: 2, strike: 4, hold: 9, settle: 12, over: .04, give: .12, then: gIdle },
] });
function jinFrame(t) {
  RIDE_T = t;
  wardens.forEach((w, i) => play(w, WARDEN[i], wardenActs[i](t), t));
  play(smith, SMITH, smithAct(t), t);
  riderMount.ride(horsePath.at(t), { hands: 'reins', path: horsePath });
  const k = pumpK(t); BELLOWS.set(1 - k); play(villager, VILLAGER, A.blendPose(V_UP, V_DN, k, villager), t);
  const w = BRUTE_ROUTE(t); D.act(brute, w, t, BRUTE_CARRY);
  brute.updateMatrixWorld(true); INGOTS.visible = true; INGOTS.position.copy(fistOf(brute, 'L').lerp(fistOf(brute, 'R'), .5)).add(V(0, .04, 0)); INGOTS.rotation.y = brute.rotation.y;
  play(tusker, TUSKER, noArm(tuskerAct(t), 'R'), t); play(george, GEORGE, georgeAct(t), t);
  FORGE.userData.update(t, 1); for (const g of FORGE_SMOKE) g.at(t);
}

// ---- faces (PLAN §3.7, §6.4): the acting faces by faceScript; the painted ones (Vira, Tusker, the masked Chu figures,
// the brute) by expression keys. Lords stern or in character, never cute (N-02).
const acting = Object.fromEntries(people.filter(f => f.userData.actingLook).map(f => [f.name, f]));
const has = n => !!acting[n];
const coinAt = () => HAND_COIN.position.clone(), tableAt = () => V(...qi(101.3, TABLE.top, 22.1)), mapAt = () => fistOf(scholars[0], 'R');
const beats = [
  ...(has('florin') ? [{ t: 7.6, who: 'florin', emotion: 'thinking', amount: .5, look: tableAt }, { t: E.RAISE, who: 'florin', emotion: 'notice', amount: .55, look: coinAt },
    { t: E.RAISE + .2, who: 'florin', emotion: 'doubt', amount: .85, look: coinAt }, { t: E.BITE - .1, who: 'florin', emotion: 'shout', amount: .3, look: coinAt },
    { t: E.BITE + .12, who: 'florin', emotion: 'doubt', amount: .55, look: coinAt }, { t: E.NODS[0] - .08, who: 'florin', emotion: { ...EMOTIONS.resolve, headPitch: 0 }, amount: .85, look: coinAt },
    { t: E.LAY - .25, who: 'florin', emotion: { ...EMOTIONS.resolve, headPitch: 0 }, amount: .7, look: tableAt }] : []),
  ...(has('qiScholar0') ? [{ t: 7.6, who: 'qiScholar0', emotion: 'doubt', amount: .6, look: () => headOf(scholars[1]) }, { t: 9.1, who: 'qiScholar0', emotion: 'shout', amount: .45, look: () => headOf(scholars[1]) }, { t: 10.6, who: 'qiScholar0', emotion: 'contempt', amount: .55, look: mapAt }, { t: 11.9, who: 'qiScholar0', emotion: 'shout', amount: .4, look: () => headOf(scholars[1]) }] : []),
  ...(has('qiScholar1') ? [{ t: 7.6, who: 'qiScholar1', emotion: 'fury', amount: .45, look: mapAt }, { t: 9.6, who: 'qiScholar1', emotion: 'shout', amount: .5, look: () => headOf(scholars[0]) }, { t: 11.2, who: 'qiScholar1', emotion: 'fury', amount: .5, look: mapAt }] : []),
  ...(has('aaron') ? [{ t: 12.8, who: 'aaron', emotion: 'resolve', amount: .8, look: () => P3(yan, 104, 12, -40) }, { t: E.OUT + .4, who: 'aaron', emotion: 'resolve', amount: .85, look: scoutLead }] : []),
  ...(has('george') ? [{ t: 18.2, who: 'george', emotion: 'contempt', amount: .7, look: () => headOf(tusker) }, { t: E.HUFF - .12, who: 'george', emotion: 'fury', amount: .7, look: () => headOf(tusker) }, { t: E.HUFF + .4, who: 'george', emotion: 'contempt', amount: .85, look: () => headOf(tusker) }] : []),
  ...['jinWarden0', 'jinWarden1'].filter(has).map(who => ({ t: 18.2, who, emotion: 'resolve', amount: .7, look: () => P3(jin, 22, 6, -60) })),
  ...(has('jinHanSmith') ? [{ t: 18.2, who: 'jinHanSmith', emotion: 'resolve', amount: .6, look: () => P3(jin, 18.2, 4.9, -83.2) }] : []),
  ...(has('jinZhaoRider') ? [{ t: 18.2, who: 'jinZhaoRider', emotion: 'calm', amount: .6 }] : []),
  ...(has('jinWarden3') ? [{ t: 18.2, who: 'jinWarden3', emotion: 'resolve', amount: .55, look: () => P3(jin, .6, 5.0, -71.4) }] : []),
  // (fix round 01, F-05: resolve without its bow of the head, so the scouts' faces are up and seen)
  ...['yanScout0', 'yanScout1', 'yanScout2'].filter(has).map(who => ({ t: 12.8, who, emotion: { ...EMOTIONS.resolve, headPitch: 0 }, amount: .7 })),
  ...boatmen.map(m => m.name).filter(has).map(who => ({ t: 0, who, emotion: 'resolve', amount: .55 })),
  ...['qiMariner0', 'qiMariner1'].filter(has).map(who => ({ t: 0, who, emotion: 'calm', amount: .5 })),
];
const FACES = faceScript({ cast: acting, opening: Object.fromEntries(Object.keys(acting).map(n => [n, 'calm'])), beats, duration: story.duration, cuts: CUT_TIMES });
// (fix round 01: Vira stern throughout, fierce on her order; N-02, never cute)
D.expressions('vira', [[0, 'stern'], [E.ORDER - .2, 'fierce'], [E.ORDER + 1.1, 'stern']], .12);
D.expressions('tusker', [[0, 'stern'], [23.9, 'angry'], [E.SNORT - .08, 'fierce'], [E.SNORT + .45, 'angry']], .12);
for (const n of ['assassin', ...archers.map(a => a.name), 'piglinBrute0']) D.expressions(n, [[0, 'stern']]);
const SCENE_NAMES = { chu: boatmen.map(m => m.name), qi: ['florin', 'qiScholar0', 'qiScholar1', 'qiMariner0', 'qiMariner1'], yan: ['aaron', 'yanScout0', 'yanScout1', 'yanScout2'],
  jin: ['george', 'jinWarden0', 'jinWarden1', 'jinWarden3', 'jinHanSmith', 'jinZhaoRider'] };

// ================================================================== the lenses (PLAN §5)
const fl = keys => CS.flight(keys.map(([t, pos, look, fov]) => ({ t, pos, look, fov, roll: 0 })));
const two = (id, f, p0, l0, f0, p1, l1, f1) => { const own = fl([[AT[id], f(...p0), f(...l0), f0], [END[id], f(...p1), f(...l1), f1]]);
  return t => { const s = globalThis.__scout?.[id]; if (!s) return own(t);
    return fl([[AT[id], f(...s.p0), f(...s.l0), s.f0], [END[id], f(...(s.p1 ?? s.p0)), f(...(s.l1 ?? s.l0)), s.f1 ?? s.f0]])(t); }; };
const deep = (cam, f = 9) => t => { const c = cam(t); return CS.deepLens(c, c.look.clone(), f); };
const few = (cam, heads, o = {}) => t => CS.fewSharp(cam(t), heads(t), { behind: 1.4, soft: 3, min: .22, ...o });
const eyesOf = fig => { fig.updateMatrixWorld(true); const z = fig.spec?.head?.size ?? [.5, .625, .5], hw = z[0], hh = z[1], hd = z[2] ?? hw;
  return [fig.head.localToWorld(V(-.2 * hw, .52 * hh, -hd / 2)), fig.head.localToWorld(V(.2 * hw, .52 * hh, -hd / 2))]; };
const cams = {};
// (fix round 01, the user's review: Chu's host first, then the few; CAMERA_SHOTS §20b, §21)
// C1 chuMarsh: the big view of the host doing one thing: from high over the basin's north-east shore, moving in toward
// the boats as they row out east, no detail on the people: the fleet in its lanes on both sides of the dock, the ranks on
// the south bank (left) and on Vira's deck (right), her stilt fortress and its tower, the lanterns glowing in the black
// water, the haze in the trees beyond. (The lead's second look: the first fix's lens, from the east, saw six boats and
// two archers; fix/scout/army1 c1-ne is this lens's first try, with the tower turned off the centre here)
cams.chuMarsh = deep(two('chuMarsh', chu, [-44.0, 13.5, 30.5], [-69.5, 4.6, 47.0], 50, [-46.6, 12.8, 31.6], [-70.5, 4.6, 47.2], 48), 9);
// C2 viraDeck: from the dock north-east of her at a man's eye height, a slow push: Vira at her deck's edge, her face 33
// degrees off the lens in the sun, her archers a step behind on either side, the assassin and the frog on the left; her
// order points across the frame to the left, out over the boats; the few sharp (Vira and her archers), the ranks of her
// archers behind them soft, raising their bows on her order
cams.viraDeck = few(two('viraDeck', chu, [-67.6, 7.85, 40.45], [-76.6, 7.05, 44.4], 36, [-68.3, 7.8, 40.75], [-76.6, 7.05, 44.35], 35),
  () => [...eyesOf(vira), headOf(archers[6], .1), headOf(archers[7], .1)], { behind: 2.5, share: .45 }); // the ranks behind them a soft band (§20b)
// C3 bogBoats: low on the water ahead of the boat that pushed off under the deck, looking west at it: its archer at the
// bow coming at the lens, its boatman rowing behind him, the second boat on the left, Vira and the assassin on the deck
// above them, soft; the few sharp (the two boats' people)
cams.bogBoats = few(two('bogBoats', chu, [-63.0, 4.8, 45.1], [-71.5, 5.05, 46.6], 40, [-63.3, 4.85, 45.1], [-71.5, 5.1, 46.6], 38),
  () => [headOf(archers[4], .1), headOf(boatmen[4], .1), headOf(archers[5], .1), headOf(boatmen[5], .1)]);
// Q1 qiHarbour: a big view from high over the sea north-east of the harbour: pier 1 with the gangplank and the chests
// coming down it, the golden sails, the lighthouse, the quay and its arcade behind
cams.qiHarbour = deep(two('qiHarbour', qi, [129, 15.5, 3.5], [107.5, 5.5, 22.5], 46, [126.5, 13.2, 6.8], [107.5, 5.2, 22.5], 45), 9);
// Q2 florinBite: from the quay's edge south-east of him, at his seated eye height: Florin at his three-quarter, the
// table, and in the arcade behind him the two scholars arguing; a push in to his face for the bite and the click
// (fix round 01, F-01: the push ends on the bite, close on his face, the coin in the near corner of his mouth; then
//  eases back and down for the lay, the stack in the picture. Keys [t, pos, look, fov]; a scout sets __scout.florinBite.keys)
const keysCam = (id, f, keys) => { const own = fl(keys.map(([t, p, l, v]) => [t, f(...p), f(...l), v]));
  return t => { const k = globalThis.__scout?.[id]?.keys; return k ? fl(k.map(([u, p, l, v]) => [u, f(...p), f(...l), v]))(t) : own(t); }; };
cams.florinBite = few(keysCam('florinBite', qi, [[AT.florinBite, [103.25, 5.75, 19.55], [99.3, 5.45, 22.0], 40], [E.BITE, [102.2, 5.64, 20.55], [100.1, 5.45, 22.0], 34],
  [E.LAY - .1, [102.8, 5.85, 20.05], [100.7, 5.15, 22.0], 37], [END.florinBite, [102.85, 5.85, 20.0], [100.7, 5.15, 22.0], 37]]), () => [...eyesOf(florin), ...eyesOf(scholars[0]), ...eyesOf(scholars[1])]);
// Y1 yanRampart: from over the snowfield south of the wall, at the walk's height: Aaron in his crenel, the dire-wolf
// standing beside him, the keep's tower and the pines behind, the snow blowing; a slight push
cams.yanRampart = few(two('yanRampart', yan, [94.3, 13.0, -52.6], [97.6, 13.6, -61.4], 40, [94.5, 13.1, -53.3], [97.6, 13.6, -61.4], 39), () => eyesOf(aaron));
// Y2 scoutsOut: low on the snowfield south-west of the gate: the leaves swing out on the cut, the lead wolf walks out
// clear of them and howls in profile, and sets off east past the lens; the next comes into the gateway
cams.scoutsOut = deep(two('scoutsOut', yan, [91.2, 5.3, -55.2], [96.6, 6.0, -59.0], 44, [91.0, 5.3, -54.8], [97.6, 5.9, -56.6], 46), 8);
// Y3 aaronWatch: high behind Aaron and the dire-wolf, looking down over the rampart after the scouts riding south-east up
// the snowfield; the white closes over them (light(), below). (Fix round 01, F-04: over his shoulder at his head's height
// was tried, fix/scout/y3: the rampart's ice merlons hide the riders, who are under the wall; this lens is kept)
cams.aaronWatch = deep(two('aaronWatch', yan, [95.0, 19.0, -65.5], [103, 6, -50], 40, [95.1, 18.9, -65.6], [103.5, 6, -49.5], 40), 9);
// J1 jinKeep: a big view from high south-west of the walls, descending: the copper battlements, the keep with its
// purple banners, the west smithy's smoke and the east one's
cams.jinKeep = deep(two('jinKeep', jin, [-22, 25, -44], [11, 9, -80], 44, [-18.5, 22.5, -47], [11, 9, -80.5], 44), 9);
// J2 threeHouses: down the east yard from its south end, between the keep and the east wall: the wardens drilling on the
// right, the smith at his anvil on the left, the rider circling behind them, and over them the banner on its pole
cams.threeHouses = deep(two('threeHouses', jin, [20.0, 7.5, -74.6], [20.0, 5.2, -87.0], 50, [20.2, 7.4, -75.1], [20.2, 5.2, -87.0], 49), 6);
// J3 forgeWork: south-east of the west smithy's door, at a man's height: the villager at his bellows facing the lens,
// the hearth's fire in the door beyond, the brute walking in with his ingots behind him
cams.forgeWork = few(two('forgeWork', jin, [5.4, 5.35, -67.3], [3.2, 5.1, -71.4], 48, [5.3, 5.35, -67.5], [3.1, 5.1, -71.6], 47), () => [...eyesOf(villager), ...eyesOf(brute)]);
// J4 craneBanner: "beneath one banner": from the keep's two purple banners down to the two lords at the top of the steps
// (fix round 01, F-08/F-17: a slower crane, 29 degrees of tilt in 1.83 s where round 01 had 36, from farther back and
//  wider at its start so the banners stay in; it lands lower, the lords' heads above the subtitle)
cams.craneBanner = deep(two('craneBanner', jin, [10.25, 7.0, -67.4], [10.2, 11.6, -79.2], 54, [10.25, 6.7, -68.6], [10.2, 5.7, -76.4], 46), 8);
// J5 pointApart: the two-shot from before the steps: both faces, both arms out
// (fix round 01, F-08/F-09: off J4's axis by 35 degrees, from the south-east, Tusker's side, at the lords' eye height,
//  a slow push: George's face to the lens, Tusker at his three-quarter)
cams.pointApart = few(two('pointApart', jin, [13.9, 6.95, -71.4], [10.0, 7.45, -76.4], 46, [13.6, 6.95, -71.8], [10.0, 7.45, -76.4], 44), () => [...eyesOf(george), ...eyesOf(tusker)]);

// the looks: every shot under `natural` (the scene's own sun); the close shots expose for the face, with the warm bounce
// off the deck, the quay's sandstone or the snow; the forge's fire declared where it is in the picture
const BOUNCE = (k, color = '#f2c8a8') => ({ bounce: { color, intensity: k, az: 20, el: -8 } });
const SUBJECT = { viraDeck: vira, bogBoats: archers[4], florinBite: florin, yanRampart: aaron, aaronWatch: aaron, forgeWork: villager, pointApart: [george, tusker], threeHouses: smith };
const EXPOSE = new Set(['viraDeck', 'florinBite', 'yanRampart', 'forgeWork', 'pointApart']);
const LOOK_OWN = { viraDeck: BOUNCE(.5), florinBite: BOUNCE(.5), yanRampart: BOUNCE(.4, '#dfe8f4'), forgeWork: BOUNCE(.4), pointApart: BOUNCE(.5) };
const FORGE_SRC = [{ kind: 'fire', at: FORGE_AT, color: 0xff7a22, intensity: 1.0 }];
const lookOf = id => {
  const s = SUBJECT[id], subject = s ?? (t => cams[id](t).look);
  const sources = id === 'forgeWork' || id === 'jinKeep' ? FORGE_SRC : null;
  return { name: 'natural', subject, ...(EXPOSE.has(id) ? { expose: true } : {}), ...(LOOK_OWN[id] ?? {}), ...(sources ? { sources } : {}) };
};
const shots = rig.shots(SHOTS.map(s => ({ at: s.at, scene: s.scene, name: s.id, cam: cams[s.id], look: lookOf(s.id) })));

// ================================================================== a frame (PLAN §6.8)
const LOOSE = [HAND_COIN, LAID_COIN, ...DROP_COINS, INGOTS, ...CHESTS, SNOW.pts];
function reset() { for (const b of BEASTS) b.visible = false; for (const o of LOOSE) o.visible = false; TMESH.visible = false; CROAK.visible = false;
  CREW.army.hide(); FLEET.show(false); for (const f of FLEET_FLAGS) f.g.visible = false; }
const shotAt = t => shots.findLast(s => t >= s.at - 1e-6) ?? shots[0];
function light(sceneName, t) {
  const shot = shotAt(t); if (shot.look && rig.enabled && !rig.keeps?.(shot, t)) return;
  rig.off(); const id = SHOT_OF(t).id;
  K.applyLight(stage, sceneName === 'yan' ? LIGHT_YAN : K.LIGHT_I, LIGHT_KEY[id] ?? sceneName);
  // aaronWatch: "the snow takes them" (STORY I.6): the white closes over the snowfield; Aaron and the wolf, within 9 m of the lens, stay clear
  if (id === 'aaronWatch') { const k = smooth(AT.aaronWatch, END.aaronWatch - .1, t); stage.scene.fog.near = lerp(70, 10, k); stage.scene.fog.far = lerp(380, 30, k); }
}
function flagsAt(t) { for (const f of FLAGS) f.userData.update(t, 1.2); }
const camAt = t => cams[SHOT_OF(t).id](t);
const directors = {
  chu: t => { chuFrame(t, camAt(t)); flagsAt(t); for (const a of people) if (a.visible) a.updateMatrixWorld(true); FACES.apply(t, SCENE_NAMES.chu.filter(has), { headShare: .5 }); },
  qi: t => { qiFrame(t, camAt(t)); flagsAt(t); for (const a of people) if (a.visible) a.updateMatrixWorld(true); FACES.apply(t, SCENE_NAMES.qi.filter(has), { headShare: .5 }); },
  yan: t => { yanFrame(t); flagsAt(t); for (const a of people) if (a.visible) a.updateMatrixWorld(true); FACES.apply(t, SCENE_NAMES.yan.filter(has), { headShare: .5 }); },
  jin: t => { jinFrame(t); flagsAt(t); for (const a of people) if (a.visible) a.updateMatrixWorld(true); FACES.apply(t, SCENE_NAMES.jin.filter(has), { headShare: .5 }); },
};

// ================================================================== sound (ANNOTATED_COMMON.md §10; EP/sound/clip02/SOUND.md)
// the mix (clips/sound.js): exactly the picture's 868 frames; the ambience full on frame 0 (no `open`: only the movie's first
// clip brings its sound up with the picture's fade; this clip opens and ends on straight cuts, PLAN D1)
// clip 1's balance (the user, B-09: "current balance is good"): the same stems, master and ducking
export const MIX = { levels: { voice: 0, story: -4, amb: -13, music: -15, master: -.8 }, duck: { amb: -6, music: -8 } };
const soundtrack = (opts = {}) => mixClip({ frames: CUT.reduce((n, c) => n + c.frames, 0), fps: FPS, lines: LINES, sound: SOUND, seed: 102, ...MIX, ...opts });

// ================================================================== Theater Mode: the full figures drawn in a few calls, last
const compacted = compactCast(people, { rig, skipHidden: true });
await D.mount({ shots, directors, reset, light, grade: () => 'none', soundtrack, wavBase64, watch: [] });
Object.assign(window.pilot, {
  cast: people, fps: FPS, THREE: T, compacted, times: E, shotsList: SHOTS, lines: LINES, sound: SOUND,
  debug: { stage, rig, cams, beasts: BEASTS, frog, direWolf, scoutWolves, horse, people, strokes: STROKE_TIMES,
    /** where a place's own point is in the world (fix/scout) */
    place: { chu, qi, yan, jin },
    /** the boats at t: their centres in Chu's own numbers */
    boats(t) { return BOATS.map((b, i) => { const p = boatAt(i, t); return [+(p[0] - chu(0, 0, 0)[0]).toFixed(2), +(p[2] - chu(0, 0, 0)[2]).toFixed(2)]; }); },
    /** a world point on the screen at t, in pixels of 1280 x 720 (fix/scout) */
    ndc(t, p) { window.pilot.renderFrame(t); const v = V(...p).project(stage.camera); return [Math.round((v.x + 1) * 640), Math.round((1 - v.y) * 360), +v.z.toFixed(3)]; },
    heads(t, names) { window.pilot.renderFrame(t); return Object.fromEntries(names.map(n => { const f = people.find(a => a.name === n); return [n, headOf(f, 0).toArray().map(v => +v.toFixed(2))]; })); } },
  /** draw calls of the frame at t (PLAN §3.10), as clip 1 counts them */
  drawCalls(t) { window.pilot.renderFrame(t); const r = stage.renderer; r.render(stage.scene, stage.camera); const calls = r.info.render.calls, triangles = r.info.render.triangles;
    const sm = stage.sun?.castShadow; if (stage.sun) stage.sun.castShadow = false; r.render(stage.scene, stage.camera); const main = r.info.render.calls; if (stage.sun) stage.sun.castShadow = sm;
    const figs = [...people, ...BEASTS].filter(a => a.visible).map(a => { let n = 0; a.traverseVisible(o => { if (o.isMesh) n++; }); return `${a.name}:${n}`; });
    return { calls, main, triangles, figs }; },
  focusAt(t) { window.pilot.renderFrame(t); const id = SHOT_OF(t).id, c = cams[id](t); return CS.readableOf(c, { figures: people.filter(a => a.visible), copies: [] }); },
});
