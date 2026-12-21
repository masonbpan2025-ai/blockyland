import '../../../cineCanvas.js';
// The Age of Broken Blocks, episode 1 (Ashes of the Oath), clip 3: Oath Day and the first three gifts (story beats
// I.8-I.11): the lords climb the marble avenue between the Praetorians; the emperor on his throne, Vesper at his
// shoulder, Bram at the foot of the dais counting each lord's armed men; the herald's staff; Ignis's five-bolt crossbow
// and the ember pinched out on "Fireproof"; Vira's pink potion and the court stepping back on "assassin"; Florin's
// chest of gold and his back giving on "lumbar". Built from its plan, clip03/ANNOTATED_STORY.md beside this file (PLAN
// §n below), the movie's ANNOTATED_COMMON.md (COMMON §n) and clips 1 and 2. Never from the old episode (NOTES.md B-01).
// Where this code departs from the plan, the plan says so too.
//
// The Citadel is the world's own (round-02/WORLD.md; its offset is 0, so a mark here is a world point): the avenue
// (x 25..33, z 22..75), the forum (z 7..21, floor top y 4), the tribute step (z 6..7, top 5), the side steps (top 6) and
// the dais under the crimson canopy (top 7). Only the Citadel is built. The clip tiles the movie (NOTES B-08): it starts
// where clip 2 ends (the narrator's first word 0.56 s in: 1.64 s across the cut, CONTINUITY §6.1) and ends 1.05 s after
// the chest's jingle, on the emperor's wince, before Aaron (I.12, clip 4).
//
// What a frame does (PLAN §6.8): reset (every loose prop hidden); light the scene; the copies; the scene's bodies; the
// props they hold (the gift crossbow, the potion, the chest, the herald's staff), the smoke; faces; the lens.
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { createLookRig } from '../../../cineLook.js';
import * as CS from '../../../cineCrowdShots.js';
import * as A from '../../../cineActing.js';
import { faceScript, EMOTIONS } from '../../../cineFaceAct.js';
import { compactCast } from '../../../cineCompact.js';
import { sequence, frameFor, pushIn } from '../../../cineShots.js';
import { route, paced } from '../../../cineGait.js';
import { createModelArmy } from '../../../cineArmy.js';
import * as SF from '../../../cineFigureSurface.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { poseFigure } from '../../../ironFigure.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { blockTex, blockMaterial } from '../../../claudeStage.js';
import { wavBase64 } from '../../../claudeSound.js';
import { throne, } from '../../../brokenSetsGemini4.js';
import { staff } from '../../../brokenCastGemini4.js';
import { mixClip, RECIPES } from './sound.js';
import * as K from './common.js';

const PI = Math.PI, FPS = K.FPS, F = 1 / FPS;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const V = (x, y, z) => new T.Vector3(x, y, z);
/** yaw: figures face -z at 0, so a body facing (dx, dz) has yaw atan2(-dx, -dz) (east -PI/2, south PI, west PI/2, north 0: COMMON §2) */
const yawFor = (dx, dz) => Math.atan2(-dx, -dz);
const fwdOf = yaw => V(-Math.sin(yaw), 0, -Math.cos(yaw)), rightOf = yaw => V(Math.cos(yaw), 0, -Math.sin(yaw));
const NORTH = 0, SOUTH = PI, EAST = -PI / 2, WEST = PI / 2;
const FLOOR = 4, STEP = 5, SIDE = 6, DAIS = 7;

// ================================================================== the cut, the times, the words (PLAN §6.1, §6.2)
// 1434 frames = 47.8 s, 24 shots, by the recordings (public/cinema-broken-g4/audio/manifest.json). The avenue under the
// narrator's one line, the throne on "to swear the Beacon Oath"; then each lord in the same order of shots: the herald's
// knock and call, Bram's count, the lord's walk, the gift three-quarter from the floor, its business, the emperor's
// reaction. Every stretch without a meaningful sound 2.05 s or less (PLAN §3.1, measured from the bundle by
// round-01/builder/wordless.mjs).
export const CUT = [
  { id: 'avenueHigh', frames: 87, scene: 'avenue', big: true }, // the big view: the procession up the marble avenue between the Praetorians, banners over them
  { id: 'lordsWalk', frames: 72, scene: 'avenue' },              // "climbed the marble avenue": Ignis at the head, the crossbow across him; Vira and Florin behind
  { id: 'throne', frames: 99, scene: 'hall' },                   // "to swear the Beacon Oath": up the aisle to the emperor on his throne, Vesper at his shoulder, Bram below
  { id: 'heraldIgnis', frames: 54, scene: 'hall' },              // the staff's knock; "Warlord Ignis..."
  { id: 'bramCount1', frames: 33, scene: 'hall' },               // Bram's eyes on the two crossbowmen
  { id: 'ignisStrides', frames: 66, scene: 'hall' },             // "...of the Redstone Legion!": he strides up the hall, the shortest bow
  { id: 'ignisGift', frames: 111, scene: 'hall' },               // "A five-bolt Redstone Crossbow, Majesty": held out, three-quarter from the floor
  { id: 'fireproof', frames: 81, scene: 'hall' },                // "Fireproof": the curl of smoke, the pinch, "...Mostly."
  { id: 'emperorMostly', frames: 27, scene: 'hall' },            // the emperor's smile falters
  { id: 'giggle', frames: 30, scene: 'hall' },                   // a courtier giggles and stops
  { id: 'boyInLaurel', frames: 30, scene: 'hall' },              // *A boy in a laurel*: Ignis's half-smile at the emperor; he steps up to lay the crossbow down (the fix, F-17: to 23.00, cut before he walks out of the frame)
  { id: 'heraldVira', frames: 63, scene: 'hall' },               // the knock; "Spymaster Vira..." (the fix: from 23.00)
  { id: 'bramCount2', frames: 30, scene: 'hall' },               // Bram's eyes on the assassin; his brows drop
  { id: 'viraGlides', frames: 69, scene: 'hall' },               // she glides up the hall, her assassin a step behind; Ignis going back past them
  { id: 'viraGift', frames: 102, scene: 'hall' },                // "A potion of eternal friendship": the pink bottle held out, swirling
  { id: 'courtStep', frames: 45, scene: 'hall' },                // "My assassin insists...": the front row steps back in a ripple of silk
  { id: 'emperorLeans', frames: 45, scene: 'hall' },             // the emperor leans away; Vesper's smile thins
  { id: 'viraEnjoys', frames: 21, scene: 'hall' },               // Vira enjoys every bit of it (the fix, F-15: cut before she turns away, 0.4 s earlier)
  { id: 'heraldFlorin', frames: 54, scene: 'hall' },             // the knock; "Lord Florin..." (from 35.50: the 12 frames C7 gave up)
  { id: 'bramCount3', frames: 27, scene: 'hall' },               // Bram's eyes on the two mariners
  { id: 'florinBustles', frames: 60, scene: 'hall' },            // he bustles up, the mariners puffing behind with the chest; they set it down and he turns to them (the fix, F-07: to 40.20)
  { id: 'florinWave', frames: 49, scene: 'hall' },               // (the fix, 2026-12-04, F-07: a new shot, 40.20-41.833) from the south, past the mariners: his face as he waves them off, bends and lifts
  { id: 'florinLift', frames: 47, scene: 'hall' },               // "Pure coastal gold, Majesty!": cut on his turn to the throne (41.833): the great show
  { id: 'lumbar', frames: 86, scene: 'hall' },                   // "The finest--oof--my lumbar!": the back gives, the mariners start in, the chest drops the last inch (the fix, F-06: cut 2 frames after the knock)
  { id: 'emperorWince', frames: 46, scene: 'hall' },             // the emperor winces at the knock (from 46.267, frame 1388)
]; // 1434 frames = 47.8 s
export const SHOTS = sequence(0, CUT, { fps: FPS });
const AT = Object.fromEntries(SHOTS.map(s => [s.id, s.at])), END = Object.fromEntries(SHOTS.map((s, i) => [s.id, SHOTS[i + 1]?.at ?? SHOTS.end]));
const CUT_TIMES = SHOTS.slice(1).map(s => s.at);
const SHOT_OF = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
// The lines' starts (file starts; each voice's first word a little later, PLAN §3.1) and the business's beats.
// K1-K3: the staff lands; WALK_*: a lord leaves the row; BOW: Ignis's bow lands; OUT_*: the gift held out (the strike
// lands); SMOKE: the first curl; PINCH: the fingers close on the ember (the hiss); GIGGLE: the courtier's giggle, cut off
// at GIGGLE_END; STEP_I: Ignis steps up to the tribute step; LAY_I: the crossbow laid on it; BACK_I: he turns back;
// STEPBACK: the court's front row steps back ("assassin" 32.15-32.85); LEAN: the emperor leans away; SET: the mariners set
// the chest down; TURN_F: Florin turns round to it; WAVE: he waves them off; BEND, LIFT, TURN_N: the lift; FINEST: the
// heave to the chin; OOF: the jolt; LUMBAR: the back gives; DROP: the chest's last inch (the knock and the jingle);
// HURRY: the mariners run in. END: 1.05 s after the jingle.
// (the fix, 2026-12-04, F-02: the curl rises on "Fireproof" (17.91-18.52) and is pinched out on it: SMOKE 17.95 -> 17.80,
// PINCH 18.75 -> 18.45; F-06/F-14: HURRY 46.30 -> 45.95, the mariners start in as his back gives, before the cut on the knock)
// (the critic's sound review, A-02: the hiss is heard only in the 0.4 s pause after "Fireproof" (the voice under -60 dBFS
// 18.64-19.04): PINCH 18.45 -> 18.68, the curl rising through the whole word; A-07: the giggle's two notes are over by
// 21.34, so her hand reaches her mouth then: GIGGLE_END 21.55 -> 21.36)
export const E = { OATH: .50, K1: 8.85, IGNIS: 9.05, WALK_I: 10.20, BOW: 13.50, GIFT_I: 13.55, OUT_I: 13.95, SMOKE: 17.80, PINCH: 18.68, MOSTLY: 19.47,
  GIGGLE: 21.10, GIGGLE_END: 21.36, SMILE_I: 22.05, STEP_I: 22.55, LAY_I: [23.75, 24.30], BACK_I: 24.60,
  K2: 23.60, VIRA: 23.80, WALK_V: 24.70, GIFT_V: 28.20, OUT_V: 28.65, ASSASSIN: 32.15, STEPBACK: 32.45, LEAN: 33.45, BACK_V: 35.30,
  K3: 36.10, FLORIN: 36.30, WALK_M: 36.30, WALK_F: 36.55, SET: [39.80, 40.10], TURN_F: 39.95, WAVE: 40.55, STEP_F: 40.55, BEND: 41.20, LIFT: 41.45, TURN_N: 41.50,
  GIFT_F: 40.65, FINEST: 43.55, OOF: 44.91, LUMBAR: [45.45, 45.85], DROP: 46.20, HURRY: 45.95, END: 47.8 };

export const LINES = [
  { id: 'n-oath', start: E.OATH, en: 'Each year, the five lords climbed the marble avenue to swear the Beacon Oath.', zh: '每年，五国领主都会踏上大理石大道，立下烽火之誓。' },
  { id: 'h-ignis', start: E.IGNIS, face: 'herald', who: 'herald', en: 'Warlord Ignis of the Redstone Legion!', zh: '秦国，秦襄公到——' },
  { id: 'ignis-gift', start: E.GIFT_I, face: 'ignis', who: 'ignis', en: 'A five-bolt Redstone Crossbow, Majesty. Fireproof. ...Mostly.', zh: '陛下，五连发红石重弩。防火的。……大部分时候。',
    // (the fix, F-09: "...Mostly." is not shown before it is said: a third part at 5.85, "Mostly" voiced 5.92-6.40 into the take)
    parts: [{ at: 0, en: 'A five-bolt Redstone Crossbow, Majesty.', zh: '陛下，五连发红石重弩。' }, { at: 4.2, en: 'Fireproof.', zh: '防火的。' }, { at: 5.85, en: 'Fireproof. ...Mostly.', zh: '防火的。……大部分时候。' }] },
  { id: 'h-vira', start: E.VIRA, face: 'herald', who: 'herald', en: 'Spymaster Vira of the Bog-Benders!', zh: '楚国密探首领，维拉到——' },
  { id: 'vira-gift', start: E.GIFT_V, face: 'vira', who: 'vira', en: 'A potion of eternal friendship. My assassin insists you try it.', zh: '一瓶永恒友谊药水。我的刺客强烈建议陛下尝一口。',
    parts: [{ at: 0, en: 'A potion of eternal friendship.', zh: '一瓶永恒友谊药水。' }, { at: 3.55, en: 'My assassin insists you try it.', zh: '我的刺客强烈建议陛下尝一口。' }] },
  { id: 'h-florin', start: E.FLORIN, face: 'herald', who: 'herald', en: 'Lord Florin of the Gilded Maritime!', zh: '齐国，弗罗林领主到——' },
  { id: 'florin-gift', start: E.GIFT_F, face: 'florin', who: 'florin', en: 'Pure coastal gold, Majesty! The finest—oof—my lumbar!', zh: '陛下，纯正海岸黄金！最好的——哎哟——我的老腰！',
    parts: [{ at: 0, en: 'Pure coastal gold, Majesty!', zh: '陛下，纯正海岸黄金！' }, { at: 2.7, en: 'The finest—oof—my lumbar!', zh: '最好的——哎哟——我的老腰！' }] },
];

// no fade at either seam (film/README.md, "Making a movie clip by clip"; PLAN D1): a straight cut in from clip 2's
// pointing lords and a straight cut out into clip 4. The director fades by default, so the 0s are written.
const story = { id: 'broken-blocks-1-clip03', title: '烽火之誓', englishTitle: 'Oath Day',
  noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, duration: E.END, fps: FPS, posterTime: 18.6, lines: LINES, labels: [] };

// Sound as data (PLAN §6.7; ANNOTATED_COMMON.md §10, "Sound"), mixed by clips/sound.js. One row a cue: its kind, its
// time (`at`, or `from`-`to`, cut on the picture's cuts), its recipe and its level in dB against the recipe's own.
// `meaningful`: a story sound for the 3-second rule (film/README.md guideline 13). MIX and the soundtrack are the sound
// agent's (2026-12-03, EP/sound/clip03/SOUND.md): every story sound and bed below is a recording (the court's voices,
// clips/voices.js; the takes, clips/sound.js SFX_TAKES), at clip 1's balance (B-09); the music is epicSound's orchestra
// until the user chooses its source.
const S_ = Object.fromEntries(SHOTS.map((s, i) => [s.id, [s.at, SHOTS[i + 1]?.at ?? SHOTS.end]]));
const PROCESSION_DRUMS = Array.from({ length: 10 }, (_, i) => +(0.10 + i * .833).toFixed(2)); // 72 a minute, stately, to the throne
export const SOUND = [
  // ---- music: a processional (STORY I.8): horns over strings and stick drums, F major, stately, to the throne; a short
  // horn call on each herald's call; strings alone and low under each gift; nothing after "lumbar"
  // (round 01 fix, A-05, A-06: the processional 1.5 dB lower under the narrator; its first stroke, at 0.10 before the
  // narrator and so not ducked, was a boom 8 dB over the others on the cut from clip 2: the drums start on the second)
  { kind: 'MUSIC', recipe: 'strings', gain: -3.5, bright: .9, chords: [[0.0, 2.9, ['F2', 'C3', 'A3'], ['C4', 'F4']], [2.9, 2.4, ['Bb2', 'F3', 'D4'], ['D4', 'F4']], [5.3, 2.9, ['C3', 'G3', 'E4'], ['E4', 'G4', 'C5']]], what: 'the processional: the avenue, then the throne' },
  { kind: 'MUSIC', recipe: 'pulse', gain: -3.5, drums: PROCESSION_DRUMS.slice(1), what: 'stick drums at the pace of the procession' },
  { kind: 'MUSIC', recipe: 'strings', gain: -2, bright: 1, release: 1.0, chords: [[8.75, 1.8, ['F2', 'C3', 'F3', 'A3'], ['F3', 'A3', 'C4']], [23.5, 1.8, ['D3', 'A3', 'D4', 'F4'], ['A3', 'D4', 'F4']], [36.0, 1.8, ['Bb2', 'F3', 'Bb3', 'D4'], ['F3', 'Bb3', 'D4']]], what: 'a horn call on each herald\'s call' },
  { kind: 'MUSIC', recipe: 'strings', gain: -6, bright: .6, chords: [[13.6, 4.2, ['F2', 'C3', 'A3']], [28.3, 3.8, ['D2', 'A2', 'F3']], [40.7, 3.0, ['Bb2', 'F3', 'D4']]], what: 'strings alone, low, under each gift; dead by 45.1' },
  // ---- ambience (the sound agent, 2026-12-03: recorded beds, Seed Audio 1.5 takes in clips/sound.js SFX_TAKES, cut on
  // the shots' cuts): the avenue (a light wind, the banners, the procession's feet on marble, the court far off on the
  // hall's steps); the hall (still air, the court murmuring, from the throne's cut to the last frame)
  // (the first mix had the avenue's beds at -26 dBFS, the narrator 12.8 dB over them: all 3-5 dB down)
  // (round 01 fix, A-05, A-06: the avenue's beds 1 dB lower under the narrator, and the banners and the feet 3 dB up in
  // the 0.5 s before he starts, so the place is heard first: a copy of each take in phase, 7.5 dB under it, fading out by 0.8 s)
  { kind: 'AMBIENCE', recipe: 'wind', from: 0, to: S_.lordsWalk[1], gain: -5, high: 1, gust: .3, what: 'the avenue: a light wind' },
  { kind: 'AMBIENCE', recipe: 'takeTone', stem: 'amb', take: 'sfx-banners', at: 0, offset: .4, len: .8, fadeIn: .006, fade: .35, hp: 150, gain: -19.5, what: 'the banners, up before the narrator' },
  { kind: 'AMBIENCE', recipe: 'takeTone', stem: 'amb', take: 'sfx-procession-2', at: 0, offset: .1, len: .8, fadeIn: .006, fade: .35, gain: -19.5, what: 'the feet, up before the narrator' },
  // (round 01 fix, A-06: the banners' flaps carried a low thump, under 150 Hz, which the listener named "a cinematic boom"
  // at the start: high-passed at 150 Hz, and 2 dB up for what that takes away)
  { kind: 'AMBIENCE', recipe: 'takeTone', stem: 'amb', take: 'sfx-banners', at: 0, len: S_.lordsWalk[1], offset: .4, fadeIn: .006, fade: .03, hp: 150, gain: -12, what: 'the banners snapping overhead (a recording)' },
  // (sfx-procession, one man walking, is not used)
  { kind: 'AMBIENCE', recipe: 'take', take: 'sfx-procession-2', from: 0, to: S_.lordsWalk[1], offset: .1, gain: -12, what: 'the procession\'s feet on marble, unhurried (a recording)' },
  { kind: 'AMBIENCE', recipe: 'takeLoopTone', take: 'sfx-court-murmur', from: 0, to: S_.lordsWalk[1], offset: 5.0, lp: 1500, gain: -20, what: 'the court far off on the hall\'s steps' },
  { kind: 'AMBIENCE', recipe: 'wind', from: S_.throne[0], to: E.END, gain: -6, high: .8, what: 'the hall: still air under the canopy' },
  // (the take's first 2.3 s hold a woman's close laugh, which would be heard as the giggler: it is played from 2.3 s and
  // crossed back to 2.3 s at 10.4.) (Round 01 fix, A-03: the take is close walla, and words were understood in it in
  // every stretch the listener was played, "This is", "Vipers" among them: low-passed at 1.5 kHz, where speech's
  // consonants are, so it stays a hum, and 3 dB lower; and the hall hushed after the giggle, 8 dB down from her hand at
  // her mouth to the herald's knock: the court catches its breath. A first pass at 1.5 kHz still let a listener make out
  // a phrase, so the walla is made as walla is: two copies of the loop 4 s apart, each 3 dB under the one it replaces, so
  // the voices cover each other, and the low-pass at 1.2 kHz)
  ...[2.3, 6.35].map(offset => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', take: 'sfx-court-murmur', from: S_.throne[0], to: E.END, offset, loopAt: 10.4, loopTo: 2.3, xf: .6, lp: 1200, dips: [[E.GIGGLE_END, E.K2, -8, .3]], gain: -19, what: 'the court murmuring in the open hall (a recording, two layers; it dips under every line)' })),
  // ---- the story sounds (meaningful), each a recording on the picture's event. The staff: one strike of
  // `sfx-staff-crack` for each call (its 2nd, 3rd and 2nd), the first loud sample on the staff's landing, with the take's
  // own ring of the hall, through a high-pass at 120 Hz (no boom). (The first mix had `sfx-staff-marble`'s knocks: a
  // dull 120-1000 Hz knock the listener heard as "a breath")
  ...[[E.K1, 2.3751, 2], [E.K2, 5.4345, 0], [E.K3, 2.3751, 2]].map(([t, off, g], k) => ({ kind: 'SFX', recipe: 'takeTone', take: 'sfx-staff-crack', at: t - .003, offset: off - .002, len: .8, fadeIn: .002, fade: .4, hp: 120, gain: g, meaningful: true, what: `the herald's staff struck on marble: one clear knock (${['Ignis', 'Vira', 'Florin'][k]})` })),
  // the ember: `sfx-ember-pinch`, a wet fingertip's "tsss" (its sizzle 0.11-0.25 s), the sizzle's first sample on the
  // fingers' closing, in the pause between "Fireproof." and "...Mostly." (no voice 18.64-19.04). (The first mixes had
  // `sfx-ember-hiss`'s tick and hiss: the listener heard "a sniff".) (Round 01 fix, A-02: `sfx-ember-pinch` rose and died
  // in 0.15 s, heard on its own as a handclap, and slowed it still did. Now `sfx-ember-drip`, a drop of water sizzling on
  // hot iron (4-24 kHz, a steady 0.08 s, then a fade): played at 0.7 of its speed, a sizzle of a third of a second on the
  // fingers' closing (18.68-19.00), its attack softened over 18 ms, dry, gone before "...Mostly." at 19.06. Recorded and
  // not used: `sfx-ember-sizzle` (heard as "a nasal snort") and `sfx-ember-quench` (a click, then room noise))
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-ember-drip', rate: .7, at: E.PINCH, offset: .015, len: .32, fadeIn: .018, fade: .12, gain: 11.5, meaningful: true, what: 'a tiny hiss as the ember is pinched out' },
  { kind: 'VOICE', recipe: 'voiceCut', id: 'court-giggle', at: E.GIGGLE, len: E.GIGGLE_END - E.GIGGLE, fade: .03, gain: -4, pan: -.15, room: .3, meaningful: true, who: 'the courtier on the west step (courtier 3)', what: 'one giggle, high and nervous, cut short (no word)' },
  // the step back, on "assassin" (32.22-32.84, the word under it): three gasps, one each, staggered over a quarter of a
  // second across the front row (with two copies each and the bright swish on top, the listener heard the gasps alone as
  // "a sneeze"); the silks after them and under them, a soft swish (`sfx-silk-swish` through a high-pass at 250 Hz,
  // faded in over 0.2 s, so it is not a burst after the intake)
  // (round 01 fix, A-04: 3 dB lower, and each gasp on its own courtier, as his hand comes up in C5's frame and where he
  // stands in it: the bearded man in the centre first (32.42, a man's gasp), the man left of centre (32.52), the man on
  // the right last (32.65); so they come from the court across the frame, under and after "assassin", not from the voice)
  { kind: 'CROWD', recipe: 'crowdVoices', ids: ['court-gasp-2', 'court-gasp-1', 'court-gasp-3'], at: E.STEPBACK, times: [E.STEPBACK - .03, E.STEPBACK + .07, E.STEPBACK + .20], pans: [.1, -.3, .55], copies: 1, gain: 0, room: .3, meaningful: true, who: "the court's front row", what: 'the front row: a sharp intake of breath' },
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-silk-swish', at: E.STEPBACK + .12, offset: .05, len: .62, fadeIn: .2, fade: .3, hp: 250, gain: -6, pan: .1, meaningful: true, what: 'silk rustling as the front row steps back' },
  // the chest: `sfx-chest-drop` (a wooden clunk, the coins inside jingling and settling, 0.78 s), its first sample on the
  // last inch, through a high-pass at 90 Hz (the boom under it was heard as "a cinematic sub-bass impact"). (The first
  // mixes had `sfx-chest-coins`, cut at 1.3 s: heard as "a sub-bass boom", then filtered, as "glass breaking")
  // (round 01 fix, A-01: the take's loudest clunk is 0.24 s into it, so it fell 7 frames after the landing, after the
  // emperor's wince had begun: the slice starts at the clunk (0.2377 s), which is on DROP; the small knocks before it are
  // left out. The coins: `sfx-coins-jingle`, a recorded jingle 60 ms after the clunk, high-passed at 2 kHz, about 7 dB
  // under it)
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-chest-drop', at: E.DROP - .01, offset: .2377, fadeIn: .002, fade: .15, hp: 90, gain: 0, meaningful: true, what: 'the chest landing on marble: a wooden knock and a jingle of coins inside' },
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-coins-jingle', at: E.DROP + .06, offset: .013, len: .65, fadeIn: .01, fade: .3, hp: 2000, gain: -1, pan: .1, meaningful: true, what: 'the coins inside the chest jingling as they settle' },
];

// ================================================================== the world (COMMON §1) and its light (PLAN §3.3)
const W = await K.buildWorld({ gameLand: true, places: ['citadel'] });
const { stage } = W, { scene } = stage;
stage.groundPlane.material.color.set(0x5d7a3e);
stage.camera.far = 700; stage.camera.updateProjectionMatrix();
K.applyLight(stage, K.LIGHT_I, 'avenue');
const rig = createLookRig(stage, { default: 'natural' });
K.gameLook(stage); // (the game's sky, fog and shader passes: guideline 15; one shared call)

// ------------------------------------------------------------------ the set pieces (PLAN §3.8)
// the throne (STORY I.8 "his golden throne under the crimson canopy"; INVENTIONS I-190): the kit's, on the dais under the
// canopy, its back to the north; the seat's top at y 7.54
const THRONE = throne(scene); THRONE.position.set(29.5, DAIS, 2.0); THRONE.rotation.y = PI;
// (the fix, F-12: the throne's gold rougher, so the hot glare on its base in A3 is gone; this clip's copy of the materials)
{ const rough = m => { if (!m?.isMeshStandardMaterial || m.roughness >= .62) return m; const c = m.clone(); c.roughness = .62; return c; };
  THRONE.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(rough) : rough(o.material); }); }
const SEAT_TOP = DAIS + .54;
// the banners over the avenue (STORY I.8 "banners snap overhead"; INVENTIONS I-196): the Citadel's crimson on poles in
// the Praetorians' lines, between two men, their cloth to the south (the big view's side)
const BANNER_AT = [[25.45, 36.25], [33.55, 36.25], [25.45, 46.25], [33.55, 46.25], [25.45, 58.75], [33.55, 58.75], [25.45, 71.25], [33.55, 71.25]];
const BANNERS = BANNER_AT.map(([x, z]) => K.poleFlag(scene, 'citadel', [x, FLOOR, z], { yaw: 0, h: 6.5, w: 1.6 }));
// the chest of gold (STORY I.11; INVENTIONS I-195): the game's chest (its own block pictures: front with the latch,
// sides, top), 0.8 m long, carried by its two ends; its origin at its foot, its latch to its carrier's front
const CHEST_L = .8, CHEST_H = .56, CHEST_D = .56;
const CHEST = await (async () => {
  const g = new T.Group(); scene.add(g);
  const [front, side, top] = await Promise.all(['chest_front.png', 'chest_side.png', 'chest_top.png'].map(blockTex));
  const m = [side, side, top, top, side, front].map(t => blockMaterial(t));
  const box = new T.Mesh(new T.BoxGeometry(CHEST_L, CHEST_H, CHEST_D), m); box.position.y = CHEST_H / 2; box.castShadow = box.receiveShadow = true; g.add(box);
  return g;
})();
// Ignis's gift (STORY I.9 "a heavy crossbow with five bolts in its magazine and redstone veins glowing along its stock";
// INVENTIONS I-191): the game's loaded crossbow picture, five of the game's arrows stacked over its stock in a box of
// spruce, three glowing red veins along the stock. Its own frame: the stock along +Z (the prod at +Z), the limbs along
// +Y, the picture's face along X; the fists' grips and the ember's point in that frame
const GIFT = await (async () => {
  const g = new T.Group(); scene.add(g);
  const fit = async (item, len, opts = {}) => { const o = await createMinecraftSword(null, item, { length: 1, ...opts }); o.updateMatrixWorld(true);
    const b = new T.Box3().setFromObject(o), c = b.getCenter(V(0, 0, 0)), s = b.getSize(V(0, 0, 0)); return { o, c, s }; };
  const xb = await fit('crossbow_arrow');
  const k = .92 / xb.s.z; xb.o.scale.setScalar(k); xb.o.position.copy(xb.c).multiplyScalar(-k); g.add(xb.o);
  const half = xb.s.x * k / 2;
  const plank = blockMaterial(await blockTex('spruce_planks.png'));
  const mag = new T.Mesh(new T.BoxGeometry(half * 2 + .02, .085, .34), plank); mag.position.set(0, .095, -.06); g.add(mag);
  for (let i = 0; i < 5; i++) {
    const a = await fit('arrow', .5, { depth: .02 }); const ka = .56 / Math.max(a.s.y, a.s.z);
    const h = new T.Group(); h.rotation.x = PI / 2; a.o.scale.setScalar(ka); a.o.position.copy(a.c).multiplyScalar(-ka); h.add(a.o);
    h.position.set((i - 2) * .007, .145 + i * .022, .02); g.add(h);
  }
  const vein = new T.MeshStandardMaterial({ color: 0xff2a1a, emissive: 0xff2a1a, emissiveIntensity: 2.2, roughness: .5 });
  for (const s of [-1, 1]) for (const [y, z, l] of [[.012, -.18, .26], [-.018, .02, .2], [.004, .2, .14]]) { // (the fix, F-03: the veins 10 x 24 mm, to read at film distance)
    const m = new T.Mesh(new T.BoxGeometry(.01, .024, l), vein); m.position.set(s * (half + .006), y, z); g.add(m);
  }
  // (the fix, F-02: the ember on top of the bolts' stack near its rear, where B5's lens from above sees it; it was inside
  // the magazine's box and never seen)
  g.userData.grip = { R: V(.09, -.06, -.26), L: V(.09, -.065, .16), ember: V(0, .25, -.18) };
  return g;
})();
// the curl of smoke from the stock (STORY I.9 "a thin curl of smoke rises from the stock"; INVENTIONS I-192): the game's
// smoke particles (grey squares that rise, grow and thin), spawned every 0.08 s from SMOKE until the pinch, each drawn
// from its own spawn time (scrub-safe).
// (The fix, 2026-12-04, F-02: the curl was a white blob that grew after the pinch. Now: squares of 2.5-4 cm in a thin
// S-curl, a fixed mid-grey that `expose` and the tone map do not whiten (toneMapped off), still opaque, so the depth of
// field keeps them sharp with the stock (a see-through square writes no depth: PLAN §5 B5), every one gone by PINCH+0.12;
// the ember a 5.5 cm square of the game's orange on top of the bolts' stack, bright past the bloom's threshold, lit from
// 17.75 to the pinch)
const SMOKE_MAT = new T.MeshBasicMaterial({ color: 0x7a7a7a, toneMapped: false });
const PUFFS = Array.from({ length: 10 }, () => { const m = new T.Mesh(new T.BoxGeometry(.03, .03, .03), SMOKE_MAT.clone()); scene.add(m); return m; });
const EMBER = new T.Mesh(new T.BoxGeometry(.055, .03, .055), new T.MeshBasicMaterial({ color: new T.Color(2.4, .75, .1), toneMapped: false })); scene.add(EMBER);
// the herald's staff (STORY I.9 "The herald strikes his staff on the floor"; INVENTIONS I-193): the kit's staff, stood on
// its foot on the floor in a holder the scene places, his right fist on it 1.1 m up
const STAFF = new T.Group(); scene.add(STAFF); staff(STAFF, 0x2ee86a, '#d8b038');
const STAFF_FOOT = .37, STAFF_GRIP = 1.12; // the staff's foot below its origin; the fist's height on it over the floor
// Aaron's silver tray and George's velvet cushion (STORY I.12 "carrying a silver tray ... a puddle of water and a sliver of
// ice the size of a thumb"; I.13 "a velvet cushion"; INVENTIONS I-200, I-201): their gifts are clip 4's, but they carry
// them from the avenue on, so the cut into clip 4 finds them in their hands. The tray: the game's iron block picture, a
// puddle in the meshed water's blue, a sliver of the game's ice; the cushion: the game's purple wool (Jin's purple),
// gold tassels at its corners
// (B-15, 2026-12-04, the user: "the plate is too small and has no depth. The blue patch doesn't look like water": the
// tray is built once in common.js, silverTray, for clips 3 and 4: 0.76 x 0.56 m, a rim 6.5 cm high, two handles, the
// game's water (its own strip, rippling) and the game's ice. Was a plate 0.46 x 0.32 m with a blue patch on it)
const TRAY_KIT = await K.silverTray(scene, blockTex, { water: stage.filmWater }), TRAY = TRAY_KIT.group; // (B-63: its puddle the game's water)
const CUSHION = await (async () => { const g = new T.Group(); scene.add(g);
  const [wool, gold] = await Promise.all(['purple_wool.png', 'gold_block.png'].map(blockTex));
  const pad = new T.Mesh(new T.BoxGeometry(.42, .1, .42), blockMaterial(wool)); g.add(pad);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const tas = new T.Mesh(new T.BoxGeometry(.035, .07, .035), blockMaterial(gold)); tas.position.set(x * .2, -.07, z * .2); g.add(tas); }
  return g; })();

// ================================================================== the cast (PLAN §3.6; CONTINUITY §4)
const mf = (id, k, name) => K.makeFigure(id, k, { name });
const emperor = await mf('oldEmperor', null, 'oldEmperor'), vesper = await mf('vesper', null, 'vesper');
const bram = await mf('bram', null, 'bram'), herald = await mf('herald', null, 'herald');
const giggler = await mf('courtier', 3, 'courtier3');
// (the fix, 2026-12-04, F-01: three of the cast's courtiers, with acting faces, stand in the east block's front row in
// place of three copies: the few the step back on "assassin" is filmed on, CROWD_SHOTS S3; PLAN §5 C5)
const courtFront = [await mf('courtier', 2, 'courtier2'), await mf('courtier', 4, 'courtier4'), await mf('courtier', 5, 'courtier5')];
// (the fix: like the copies (K.offLens, 2.6 m), a cast courtier is not drawn when a lens stands among the court: D1's long
// lens stands in the east block's front row, and courtier 4's robe filled the whole of D1)
for (const f of courtFront) f.userData.offLens = true;
const ignis = await mf('ignis', null, 'ignis');
const xbowmen = [await mf('qinCrossbow', 0, 'qinCrossbow0'), await mf('qinCrossbow', 1, 'qinCrossbow1')];
const vira = await mf('vira', null, 'vira'), assassin = await mf('bogAssassin', null, 'assassin');
const florin = await mf('florin', null, 'florin');
const mariners = [await mf('qiMariner', 0, 'qiMariner0'), await mf('qiMariner', 1, 'qiMariner1')];
const aaron = await mf('aaron', null, 'aaron');
const george = await mf('george', null, 'george'), tusker = await mf('tusker', null, 'tusker');
const warden = await mf('jinWarden', 0, 'jinWarden0');
// what each holds in this clip (CONTINUITY 4.2, the c03 row): Ignis's own crossbow set down (his hands carry the gift);
// the emperor's cup hidden (the sceptre in his hand); Florin's sceptre and nightcap hidden (his hands take the chest);
// the mariners' spears set down (they carry the chest: no spears, the three ways to fight)
const hide = p => { if (p) p.visible = false; };
hide(george.props.staff); // (his hands hold the cushion; U-154)
hide(ignis.props.crossbow); hide(emperor.props.cup); hide(florin.props.sceptre); hide(florin.props.nightcap); for (const m of mariners) hide(m.props.spear);
// Vira's potion of eternal friendship is pink and swirls by itself (STORY I.10; INVENTIONS I-194): the game's potion of
// regeneration (pink) in place of the cast's potion of harming, at the same size; its liquid's pixels brighten in a
// wave that runs round the bottle
const POTION = vira.props.potion, POTION_MESH = (() => { let m = null; POTION?.traverse(o => { if (o.isMesh && o.geometry?.attributes?.color && !m) m = o; }); return m; })();
if (POTION_MESH) {
  const old = new T.Box3().setFromBufferAttribute(POTION_MESH.geometry.attributes.position).getSize(V(0, 0, 0));
  const probe = await createMinecraftSword(null, 'potion_of_regeneration', { length: 1, hand: 'R' });
  let pm = null; probe.traverse(o => { if (o.isMesh && !pm) pm = o; });
  const s1 = new T.Box3().setFromBufferAttribute(pm.geometry.attributes.position).getSize(V(0, 0, 0));
  const fresh = await createMinecraftSword(null, 'potion_of_regeneration', { length: Math.max(old.x, old.y, old.z) / Math.max(s1.x, s1.y, s1.z), hand: 'R' });
  let fm = null; fresh.traverse(o => { if (o.isMesh && !fm) fm = o; });
  POTION_MESH.geometry = fm.geometry;
  POTION.userData.compact = false; POTION.userData.gameItem = 'potion_of_regeneration';
  POTION.scale.multiplyScalar(1.6); // (the fix, F-04: the bottle 1.6 times the cast's, so it stands out of her fist at film distance)
  if (POTION_MESH.material?.emissive) { POTION_MESH.material = POTION_MESH.material.clone(); POTION_MESH.material.emissive.set(0xff5fc8); POTION_MESH.material.emissiveIntensity = .28; }
}
const SWIRL = POTION_MESH ? (() => { const c = POTION_MESH.geometry.attributes.color, p = POTION_MESH.geometry.attributes.position, base = Float32Array.from(c.array), liquid = [];
  for (let i = 0; i < c.count; i++) { const r = c.getX(i), gg = c.getY(i), b = c.getZ(i); if (r > gg + .12 && r > .35) liquid.push(i); }
  // (the fix, F-04: the swirl stronger, the pixels' light 0.5-1.4 (was 0.48-1.08), and the bottle's glow pulsing)
  return t => { for (const i of liquid) { const k = .95 + .45 * Math.sin(t * 5.2 + p.getY(i) * 38 + p.getX(i) * 21 + p.getZ(i) * 17); c.setXYZ(i, Math.min(1, base[3 * i] * k), Math.min(1, base[3 * i + 1] * k), Math.min(1, base[3 * i + 2] * k)); } c.needsUpdate = true;
    if (POTION_MESH.material?.emissive) POTION_MESH.material.emissiveIntensity = .3 + .28 * (.5 + .5 * Math.sin(t * 3.1)); }; })() : () => {};
// the potion held out upright whatever the wrist does: its turn in the world as Vira's carry gives it at rest, facing north
poseFigure(vira, {}); vira.updateMatrixWorld(true);
const POTION_Q0 = POTION ? POTION.getWorldQuaternion(new T.Quaternion()) : null, POTION_LQ0 = POTION ? POTION.quaternion.clone() : null;
const people = [emperor, vesper, bram, herald, giggler, ...courtFront, ignis, ...xbowmen, vira, assassin, florin, ...mariners, aaron, george, tusker, warden];

// ------------------------------------------------------------------ the copies (COMMON §3.5; INVENTIONS I-197, I-198)
// The Praetorians: one template of the cast's guard with the kit's painted face, posed in the salute (STORY I.8 "swords
// held upright before their faces and shields on their arms"); a copy draws the template's arms as posed (its arm keys
// 0: cineCrowd adds a copy's turn to the segment's rest turn). Down the avenue, in the aisle and beside the throne.
const SALUTE_TPL = K.slimJoints(await K.makeFigure('guardSword', null, { faces: false, name: 'guardTemplate' })); // (2026-12-11: slimJoints, the knees' coplanar sides)
poseFigure(SALUTE_TPL, { ...A.reach(SALUTE_TPL, {}, { side: 'R', toward: [.1, .32, 1], extend: .42, blade: [0, 1, .06] }) }); SALUTE_TPL.updateMatrixWorld(true);
const GUARDS = [];
{ const skip = (x, z) => (x < 29 && ((z > 27.6 && z < 33) || (z > 63.6 && z < 69))) || (x > 29 && z > 49.6 && z < 55);
  for (let k = 0; k <= 20; k++) { const z = 24.25 + 2.5 * k; for (const [x, yaw] of [[25.55, EAST], [33.45, WEST]]) if (!skip(x, z)) GUARDS.push({ key: `av${x < 29 ? 'W' : 'E'}${k}`, x, z, y: FLOOR, yaw, where: 'avenue' }); }
  for (const z of [16.2, 18.6]) for (const [x, yaw] of [[25.9, EAST], [33.1, WEST]]) // (no pair at the doors, z 21: the dais's wide was over the draw budget)
    GUARDS.push({ key: `ai${x < 29 ? 'W' : 'E'}${z}`, x, z, y: FLOOR, yaw, where: 'hall' });
  for (const x of [25.45, 33.55]) GUARDS.push({ key: `th${x}`, x, z: 1.6, y: DAIS, yaw: SOUTH, where: 'hall' }); }
const HALL_GUARDS = [];
for (const g of GUARDS.filter(g => g.where === 'hall')) {
  const f = await K.makeFigure('guardSword', null, { faces: false, name: `praetorian_${g.key}` }); scene.add(f);
  f.userData.salute = { x: g.x, z: g.z, y: g.y, yaw: g.yaw, ...A.reach(f, {}, { side: 'R', toward: [.1, .32, 1], extend: .42, blade: [0, 1, .06] }) };
  poseFigure(f, f.userData.salute); f.updateMatrixWorld(true); HALL_GUARDS.push(f);
}
const GUARD_ARMY = SF.createSurfacedArmy(scene, createModelArmy, { n: GUARDS.length + 2, figures: [() => SALUTE_TPL], faceSets: { ...EXPRESSIONS }, expressions: [], weapon: null });
// The court (STORY I.8 "Courtiers in coloured silks crowd the steps of the throne hall"): the six courtiers of the cast
// as templates, in two blocks either side of the floor, three rows deep, and a few on the steps' ends; each turned to
// the lord who presents. On "assassin" the front row steps back 0.6 m from Vira in a ripple, the rows behind 0.3 m
const COURT_TPL = [];
for (let k = 0; k < 2; k++) { const tpl = await K.makeFigure('courtier', k, { faces: false, name: `courtTemplate${k}` }); K.slimJoints(tpl); poseFigure(tpl, {}); tpl.updateMatrixWorld(true); COURT_TPL.push(tpl); } // (2026-12-11: slimJoints, the knees' coplanar sides)
const COURT = [];
{ let i = 0; const add = (x, z, y, row, side) => COURT.push({ key: `ct${i}`, x, z, y, row, side, template: (i + (i >> 2)) % 2, seed: i++ }); // (two templates: each is ~95 draws a frame whenever one copy is seen)
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) add(24.3 - r * 1.15 + .12 * Math.sin(c * 2.1 + r), 7.7 + c * 1.02 + .08 * Math.cos(c + r * 1.7), FLOOR, r, -1);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) add(34.75 + r * 1.15 + .12 * Math.sin(c * 1.7 + r), 8.4 + c * 1.02 + .08 * Math.cos(c * 1.3 + r), FLOOR, r, 1);
  add(23.55, 6.5, STEP, 0, -1); add(35.45, 6.5, STEP, 0, 1); add(34.55, 3.4, SIDE, 1, 1); }
// (the fix, F-01: the east block's front row, its 2nd-4th places (ct13-ct15), are the three cast courtiers, not copies)
courtFront.forEach((fig, k) => { COURT[13 + k].cast = fig; });
// (the fix, F-01/F-08: the copies can change face. `shock` is painted for the step back (it was drawn as `fear`), and
// the court's own faces put a pleasant face in the `stern` slot, which `curious` and `happy` fall back to: a festive
// court, not the Praetorians' scowl)
const COURT_FACES = { ...EXPRESSIONS, stern: { smile: .4, happy: .2, browY: -.25, eyeOpen: .95 } };
const COURT_ARMY = SF.createSurfacedArmy(scene, createModelArmy, { n: COURT.length + 3, figures: COURT_TPL.map(t => () => t), faceSets: COURT_FACES, expressions: ['shock'], weapon: null });
for (const t of [SALUTE_TPL, ...COURT_TPL]) t.visible = false;

// ================================================================== the director, the bodies (PLAN §3.5, §3.6)
const D = await createDirector({ story, stage, cast: people, audioDir: 'cinema-broken-g4' });
const headOf = (fig, up = .32) => { fig.updateMatrixWorld(true); return fig.head.localToWorld(V(0, up, 0)); };
const fistOf = (fig, side = 'R') => fig['hand' + side].getWorldPosition(new T.Vector3());
const play = (fig, mark, p, t, extra) => { const r = A.resolve(fig, mark, p); D.act(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
const REST = A.POSES.restStand, HERO = A.POSES.heroStand;
const keyed = (fig, keys) => t => { let i = keys.findIndex(k => k[0] > t); if (i < 0) return keys[keys.length - 1][1]; if (i === 0) return keys[0][1];
  const [t0, p0] = keys[i - 1], [t1, p1] = keys[i], u = (t - t0) / (t1 - t0); return A.blendPose(p0, p1, u * u * (3 - 2 * u), fig); };
const armR = (fig, base, toward, extend, blade = null) => A.reach(fig, base, { side: 'R', toward, extend, blade });
const armL = (fig, base, toward, extend, blade = null) => A.reach(fig, base, { side: 'L', toward, extend, blade });
/** a pose without one arm's keys: that arm takes the carry of what its fist holds (ironFigure CARRY; COMMON §3) */
const noArm = (p, side) => { const o = { ...p }; delete o['arm' + side]; delete o['elbow' + side]; delete o['wrist' + side]; return o; };
const noArms = p => noArm(noArm(p, 'R'), 'L');
/** the upper body's keys of a pose, for a figure whose legs a route walks (its stance is the walk's) */
const upper = p => { const { footL, footR, hips, x, z, yaw, ...rest } = p; return rest; };
const mk = (x, z, yaw) => ({ x, z, yaw });
const beat = (at, wind, hit, o = {}) => ({ at, wind, hit, anticipation: 7, top: 2, strike: 4, hold: 10, settle: 8, over: .03, give: .08, ...o });
const PARTS = ['torso', 'head', 'arm', 'fore', 'wrist'];
/** the place on a route at t: { x, z, yaw } */
const at3 = (w, y, dy = 0) => V(w.x, y + dy, w.z);
/** paced() keys whose first key faces north: a lord waits in the row facing the throne, then turns to his way */
const pk = (t0, pts, speed, o) => { const k = paced(t0, pts, speed, o); k[0][3] = { yaw: NORTH }; return k; };

// ---- the marks (CONTINUITY 3.2 HALL): the presenting mark PM, Florin's PMf, the lords' row, their people behind them
const PM = { x: 29.5, z: 8.9 }, PMF = { x: 29.95, z: 9.25 };
const ROW = { ignis: [25.7, 12.6], vira: [27.5, 12.6], florin: [29.4, 12.6], aaron: [31.3, 12.6], george: [33.1, 12.6], tusker: [34.8, 12.8] };
const XB_AT = [[24.9, 14.3], [26.5, 14.3]], ASSASSIN_AT = [28.2, 13.6], WARDEN_AT = [33.95, 14.3];
const MAR_AT = [[28.7, 14.6], [30.2, 14.6]]; // side by side, the chest between them (its long axis east-west)
const EYE_PM = V(PM.x, FLOOR + 1.75, PM.z); // a presenting lord's eyes, for the court's looks
const EMPEROR_EYES = V(29.5, SEAT_TOP + 1.0, 2.1);

// ---- the procession on the avenue (PLAN §5 A1, A2): every lord and his people walking north at 1.3 m/s, Ignis at the
// head with the gift across him; each on his own straight route at his offset (right, back) from Ignis
const PACE = 1.3, Z0 = 50.0;
// (the fix, 2026-12-04, F-05: "the five lords climbed the marble avenue": the lords walk at the procession's head, not in
// single file: Vira, Ignis and Florin abreast, Aaron and George a pace behind in their gaps, Tusker at George's side half
// a pace back; their people behind them: the assassin, the two crossbowmen, the warden, the mariners with the chest)
const FILE = { vira: [-1.5, .1], ignis: [0, 0], florin: [1.5, .15], aaron: [-.75, 1.65], george: [.75, 1.6], tusker: [2.05, 2.5],
  assassin: [-2.1, 2.7], qinCrossbow0: [-1.2, 3.9], qinCrossbow1: [-.15, 4.0], jinWarden0: [1.1, 3.9], qiMariner0: [-.35, 5.4], qiMariner1: [1.15, 5.4] };
const AVENUE = Object.fromEntries(Object.entries(FILE).map(([n, [dx, dz]]) => [n, route([[-3, 29.5 + dx, Z0 + dz + 3 * PACE], [8, 29.5 + dx, Z0 + dz - 8 * PACE]])]));

// ---- the court on the floor, the steps and the dais (static marks; their idles)
const EMPEROR = mk(29.5, 2.05, SOUTH), VESPER = mk(31.15, 2.1, 2.75), BRAM = mk(33.6, 7.9, 1.95), HERALD = mk(26.7, 7.85, -1.9);
const GIGGLER = mk(24.7, 5.5, yawFor(PM.x - 24.7, PM.z - 5.5) + .25);
const SEAT = { sit: true, seat: SEAT_TOP, y: DAIS };

// ---- Ignis (PLAN §5 B3-B8): from his place in the row to PM at a stride (2 m/s), the bow, the gift held out; the curl
// of smoke and the pinch; the half-smile; two steps up to the tribute step, the crossbow laid on it; back to his place
const IGNIS_ROUTE = route([
  ...pk(E.WALK_I, [ROW.ignis, [PM.x, PM.z]], 2.0, { yaw: NORTH }),
  [E.STEP_I, PM.x, PM.z, { yaw: NORTH }], [E.STEP_I + 1.15, PM.x, 7.45, { yaw: NORTH }], [E.BACK_I, PM.x, 7.45, { yaw: NORTH }],
  ...paced(E.BACK_I, [[PM.x, 7.45], [27.3, 8.4], [25.7, 10.6], ROW.ignis], 1.4, { yaw: NORTH }).slice(1),
]);
const I0 = A.addPose(HERO, { headYaw: 0, headPitch: .02, twist: .05, lean: .02 });
const idleIgnis = A.idle(11, { base: I0, energy: .08, kinds: ['adjust'] });
const ignisAct = A.act(ignis, { base: idleIgnis, parts: PARTS, beats: [
  // the shortest bow the court has ever seen: a nod of the shoulders and the chin, down and up in 0.4 s
  beat(E.BOW, A.addPose(I0, { lean: -.02, headPitch: .06 }), A.addPose(I0, { lean: .16, spine: .05, headPitch: -.3 }), { anticipation: 4, top: 1, strike: 3, hold: 2, settle: 5, give: 0, then: idleIgnis }),
  // "Fireproof": chin up, proud (the eyes stay on the emperor: he pinches without looking down)
  beat(17.85, I0, A.addPose(I0, { headPitch: .1, lean: -.03, spine: -.03 }), { anticipation: 5, strike: 4, hold: 14, settle: 8, then: idleIgnis }),
  // *A boy in a laurel*: the head tips a little, the weight back on his heels
  beat(E.SMILE_I + .1, I0, A.addPose(I0, { headRoll: .1, headYaw: .08, lean: -.04 }), { anticipation: 6, strike: 5, hold: 8, settle: 6, then: idleIgnis }),
  // the lay: bent from the hips over the step, then up again
  beat(E.LAY_I[1], A.addPose(I0, { lean: .2, headPitch: -.2 }), A.addPose(I0, { lean: .62, spine: .12, headPitch: -.45 }), { anticipation: 8, top: 2, strike: 8, hold: 3, settle: 9, give: 0, then: idleIgnis }),
] });
/** where the gift is, at t (PLAN §5 B4-B8): across his body at the belt as he walks; held out at his chest from OUT_I;
 *  back to the belt as he steps up; laid flat on the tribute step from LAY_I; then left there */
const GIFT_STEP = V(PM.x, STEP + .035, 6.6);
// (the fix, 2026-12-04, F-03: held out toward the throne at arm's length, 0.68 m before him and 1.42 m up (was 0.5 and
// 1.3, a chest-high carry), and turned 25 degrees about its upright so its picture faces B4's lens on his right, not
// edge-on across his chest)
const GIFT_TURN = .44;
function giftAt(t, w) {
  const f = fwdOf(w.yaw), out = smooth(E.GIFT_I + .1, E.OUT_I, t) * (1 - smooth(E.STEP_I - .25, E.STEP_I + .2, t));
  const p = at3(w, FLOOR, lerp(1.02, 1.42, out)).addScaledVector(f, lerp(.32, .68, out));
  const lay = smooth(E.LAY_I[0], E.LAY_I[1], t);
  return { p: p.lerp(GIFT_STEP, lay), yaw: lerp(w.yaw, NORTH, lay) - PI / 2 - GIFT_TURN * out * (1 - lay), roll: lay * PI / 2, left: t >= E.LAY_I[1] + .02 };
}
function ignisFrame(t, { avenue = false } = {}) {
  const w = avenue ? AVENUE.ignis(t) : IGNIS_ROUTE(t), y = FLOOR;
  const g = avenue ? { p: at3(w, y, 1.02).addScaledVector(fwdOf(w.yaw), .32), yaw: w.yaw - PI / 2, roll: 0, left: false } : giftAt(t, w);
  GIFT.visible = true; GIFT.position.copy(g.p); GIFT.rotation.set(0, g.yaw, g.roll, 'YXZ'); GIFT.updateMatrixWorld(true);
  const gR = GIFT.localToWorld(GIFT.userData.grip.R.clone()), gL = GIFT.localToWorld(GIFT.userData.grip.L.clone()), em = GIFT.localToWorld(GIFT.userData.grip.ember.clone());
  // the pinch (a written beat): the left hand leaves its grip, reaches the ember over the stock, closes on it on PINCH,
  // holds, and goes back (anticipation 0.27 s, strike 0.1, hold 0.15, settle 0.3)
  const pin = smooth(E.PINCH - .37, E.PINCH - .02, t) * (1 - smooth(E.PINCH + .17, E.PINCH + .47, t));
  const tipL = gL.clone().lerp(em.clone().add(V(0, .035, 0)), pin);
  const p = upper(ignisAct(t)), hands = g.left ? {} : { ikR: gR, ikL: tipL };
  D.act(ignis, w, t, { ...noArms(p), ...hands, y, ...(g.left ? IGNIS_DOWN : {}) });
  // the smoke and the ember (PLAN §5 B5)
  smokeFrame(t, em);
}
const armsDown = (fig, p) => ({ ...armR(fig, p, [.12, -1, .1], .98), ...armL(fig, p, [-.12, -1, .1], .98) });
const IGNIS_DOWN = armsDown(ignis, I0);
const PUFF_DT = (E.PINCH - E.SMOKE - .06) / 10; // (the ten puffs spread from SMOKE to the pinch, so the curl stays on the ember)
function smokeFrame(t, root) {
  root = root.clone().add(V(0, .03, 0)); // (on the stock's top face, not in it)
  // (the fix, F-02) the ember glows from 17.75 and flickers; it dies in the fingers on the pinch
  EMBER.visible = t > E.SMOKE - .05 && t < E.PINCH + .02;
  if (EMBER.visible) { EMBER.position.copy(root); EMBER.scale.setScalar(1 + .08 * Math.sin(t * 23) - .5 * smooth(E.PINCH - .06, E.PINCH + .02, t)); }
  // the curl: a puff every PUFF_DT (0.082 s) from SMOKE to the pinch, each rising 0.3 m/s on one slow sway (one thin S, not a cloud), a
  // little bigger with age and gone by 1 s; the whole curl gone in the 0.12 s after the pinch. The grey is set in the
  // working (linear) space: 0.19-0.27 is a mid-grey on screen (the first take's 0.43-0.69 read as white)
  const gone = 1 - smooth(E.PINCH, E.PINCH + .12, t);
  PUFFS.forEach((m, i) => {
    const t0 = E.SMOKE + .04 + i * PUFF_DT, age = t - t0;
    m.visible = gone > .02 && t0 < E.PINCH && age > 0 && age < 1.0; if (!m.visible) return;
    const sway = Math.sin(age * 4.2 + 1.1) * .035 * Math.min(1, age * 2.5);
    m.position.set(root.x + sway, root.y + .015 + age * .3, root.z + .5 * sway);
    m.scale.setScalar(((.85 + age * .5) * (1 - smooth(.6, 1, age)) + .001) * gone);
    m.material.color.setScalar(.19 + .08 * age);
  });
}

// ---- Vira and her assassin (PLAN §5 C3-C7): she glides up the hall (1.6 m/s), he a step behind on her left; the
// potion held out toward the throne, upright; on "assassin" a turn of the head to him; she enjoys it; back to the row
/** paced() keys whose first key is a hold facing `yaw` (a walk back that starts from a mark, not a drift from the arrival) */
const held = (k, yaw) => { k[0][3] = { yaw }; return k; };
const VIRA_ROUTE = route([...pk(E.WALK_V, [ROW.vira, [28.6, 10.4], [PM.x, PM.z]], 1.6, { yaw: NORTH }), ...held(paced(E.BACK_V, [[PM.x, PM.z], [28.6, 10.2], ROW.vira], 1.5, { yaw: NORTH }), NORTH)]);
const ASSASSIN_ROUTE = route([...pk(E.WALK_V + .2, [ASSASSIN_AT, [27.9, 11.0], [28.75, 9.55]], 1.6, { yaw: -.3 }), ...held(paced(E.BACK_V + .2, [[28.75, 9.55], [27.9, 11.2], ASSASSIN_AT], 1.5, { yaw: NORTH }), -.3)]);
const V0 = A.addPose(REST, { headYaw: 0, headPitch: .04, lean: .0, twist: .05 });
const idleVira = A.idle(41, { base: V0, energy: .07, kinds: ['glance'] });
const viraAct = A.act(vira, { base: idleVira, parts: PARTS, beats: [
  // "My assassin...": the head turned over her left shoulder to him, the chin lifted, back on "try it"
  beat(E.ASSASSIN - .05, V0, A.addPose(V0, { headYaw: .55, headPitch: .06, twist: -.12 }), { anticipation: 6, strike: 5, hold: 18, settle: 9, then: idleVira }),
  // she enjoys it: a slow tilt of the head, the shoulders easy
  beat(34.95, V0, A.addPose(V0, { headRoll: -.12, headPitch: .08, lean: -.04 }), { anticipation: 7, strike: 6, hold: 12, settle: 8, then: idleVira }),
] });
// (the fix, F-04: the bottle held out to her right toward the emperor on the dais, so from the front it stands clear of
// her face. The user's note, 2026-12-04: "Vira's arm is bending up which looks awkward": the fist put by IK at 1.70 m,
// beside her temple, folded the forearm straight up. Now she offers it on a straight arm (BODY_ACTING: an arm is folded
// or straight): reach() from the shoulder, forward toward the dais, a little up (11°) and out to her right (23°), the
// fist at shoulder height in front of her; the arm swings up straight from her side on OUT_V and down after "try it")
const OFFER_R = armR(vira, V0, [.42, .2, 1], 1), HANG_R = armR(vira, V0, [.12, -1, .1], 1);
const armMix = (a, b, k) => Object.fromEntries(Object.keys(b).map(key => [key, Array.isArray(b[key]) ? b[key].map((x, i) => lerp(a[key]?.[i] ?? x, x, k)) : lerp(a[key] ?? b[key], b[key], k)]));
const _q = new T.Quaternion(), _qy = new T.Quaternion(), _qp = new T.Quaternion();
function viraFrame(t) {
  const w = VIRA_ROUTE(t), out = smooth(E.OUT_V - .35, E.OUT_V, t) * (1 - smooth(33.05, 33.55, t)), ik = t >= AT.viraGift - 1e-6 && t < 33.65;
  const p = upper(viraAct(t)); if (POTION_LQ0) POTION.quaternion.copy(POTION_LQ0);
  D.act(vira, w, t, { ...noArms(p), ...(ik ? armMix(HANG_R, OFFER_R, out) : {}), y: FLOOR });
  if (POTION && POTION_Q0) { POTION.visible = true;
    if (ik) { vira.updateMatrixWorld(true); _qy.setFromAxisAngle(V(0, 1, 0), w.yaw); _q.copy(_qy).multiply(POTION_Q0);
      POTION.parent.getWorldQuaternion(_qp); POTION.quaternion.copy(_qp.invert().multiply(_q)); } }
  SWIRL(t);
  const a = ASSASSIN_ROUTE(t), pa = upper(idleAssassin(t));
  D.act(assassin, a, t, { ...noArms(pa), y: FLOOR });
}
const idleAssassin = A.idle(43, { base: A.addPose(REST, { lean: .02, headPitch: .02, headYaw: -.1 }), energy: .03, kinds: ['adjust'] });

// ---- Florin, his mariners and the chest (PLAN §5 D3-D6)
// the mariners carry it side by side by its two ends, up the floor behind him; set it down behind him at (29.95, 10.15);
// step back when he waves them off; run in on the drop and take his arms
const MAR_ROUTES = MAR_AT.map(([x, z], i) => route([
  ...pk(E.WALK_M, [[x, z], [x + .5, 10.15]], 1.5, { yaw: NORTH }),
  [E.WAVE + .05, x + .5, 10.15, { yaw: NORTH }], [E.WAVE + .9, i ? 31.25 : 28.65, 11.2, { yaw: i ? -.5 : .5 }],
  [E.HURRY, i ? 31.25 : 28.65, 11.2, { yaw: i ? -.5 : .5 }], [E.HURRY + .55, i ? 30.4 : 29.3, i ? 10.2 : 9.7, { yaw: i ? .6 : EAST }],
]));
const FLORIN_ROUTE = route([
  ...pk(E.WALK_F, [ROW.florin, [PMF.x, PMF.z]], 2.0, { yaw: NORTH }),
  [E.TURN_F, PMF.x, PMF.z, { yaw: SOUTH }], [E.STEP_F, PMF.x, PMF.z, { yaw: SOUTH }], [E.STEP_F + .45, PMF.x, 9.6, { yaw: SOUTH }],
  [E.TURN_N, PMF.x, 9.6, { yaw: NORTH }], [E.END, PMF.x, 9.6, { yaw: NORTH }],
], { turnTime: .42 });
const FL0 = A.addPose(REST, { headYaw: 0, headPitch: .06, lean: -.04, spine: -.04 });
const idleFlorin = A.idle(64, { base: FL0, energy: .14, kinds: ['glance', 'shiftFoot'] });
const FL_WAVE_W = { ...FL0, ...armR(florin, FL0, [.35, .2, .6], .5) }, FL_WAVE_H = { ...FL0, ...armR(florin, FL0, [.9, .3, .3], 1) };
const florinAct = A.act(florin, { base: idleFlorin, parts: PARTS, beats: [
  // the wave: "off with you", the back of his hand flung out to the side, twice
  beat(E.WAVE, FL_WAVE_W, FL_WAVE_H, { anticipation: 4, top: 1, strike: 3, hold: 2, settle: 3, give: .1, then: FL_WAVE_W }),
  beat(E.WAVE + .3, FL_WAVE_W, FL_WAVE_H, { anticipation: 3, top: 0, strike: 3, hold: 3, settle: 5, give: .1, then: idleFlorin }),
] });
/** Florin's body over the lift: bend (crouch, lean) to the chest, the lift, the great show (the chest up, chin up), the
 *  trembling hold, the heave to the chin on "finest", the jolt on "oof", the back giving on "lumbar" (folded, the chest a
 *  few centimetres off the floor), frozen bent; his right hand to the small of his back after the drop */
// (the fix, 2026-12-04, F-07/F-14: the show is a beat: the chest up to his chin in 0.3 s once he faces the throne
// (41.95-42.25), the chin up and the weight back, held 14 frames, settled to the carry by 43.15; the heave on "finest" has
// its anticipation (a dip 0.35-0.15 s before) and a tremble of 0.05 that grows after it)
function florinBody(t) {
  const bend = smooth(E.BEND - .3, E.BEND, t) * (1 - smooth(E.LIFT - .05, E.LIFT + .25, t));
  const give = smooth(E.LUMBAR[0], E.LUMBAR[1], t), jolt = Math.exp(-Math.max(0, t - E.OOF) * 9) * (t > E.OOF ? 1 : 0);
  const show = smooth(E.TURN_N + .45, E.TURN_N + .75, t) * (1 - smooth(E.TURN_N + 1.2, E.TURN_N + 1.65, t)) * (1 - give);
  const dip = smooth(E.FINEST - .35, E.FINEST - .15, t) * (1 - smooth(E.FINEST - .15, E.FINEST + .05, t)) * (1 - give);
  const heave = smooth(E.FINEST - .1, E.FINEST + .2, t) * (1 - give);
  const tremble = t > E.LIFT && t < E.DROP + .6 ? (.6 + .4 * smooth(E.FINEST, E.FINEST + .4, t)) * (.035 * Math.sin(t * 31) + .018 * Math.sin(t * 47)) : 0;
  return { lean: lerp(-.04, .62, bend) - .14 * show - .06 * heave + .06 * dip + .1 * jolt + .72 * give + tremble, crouch: .42 * bend + .3 * give + .12 * dip, headPitch: .06 + .25 * show + .1 * heave - .32 * give - .15 * jolt, spine: -.04 - .08 * show - .06 * heave + .2 * give, bend, give, show, heave, dip, jolt, tremble };
}
/** the chest at t: carried between the mariners; on the floor behind Florin where they set it (CHEST_DOWN); in his
 *  hands; on the floor before him. Its latch to the north while the mariners carry it, and turned with Florin from the
 *  lift on (his yaw + PI: he lifts it facing south, so it does not turn on the frame he takes it) */
const CHEST_DOWN = V((MAR_AT[0][0] + MAR_AT[1][0]) / 2 + .5, FLOOR, 10.15);
function chestAt(t) {
  const set = smooth(E.SET[0], E.SET[1], t);
  if (t < E.SET[1]) {
    const a = MAR_ROUTES[0](t), b = MAR_ROUTES[1](t);
    return { p: V((a.x + b.x) / 2, FLOOR + lerp(.32, 0, set), (a.z + b.z) / 2), yaw: NORTH, held: 'mariners' };
  }
  if (t < E.LIFT - .25) return { p: CHEST_DOWN.clone(), yaw: NORTH, held: null };
  const w = FLORIN_ROUTE(t), b = florinBody(t), f = fwdOf(w.yaw);
  const lift = smooth(E.LIFT - .25, E.LIFT + .05, t), down = b.give, drop = smooth(E.DROP - .07, E.DROP, t);
  const h = FLOOR + lerp(0, lerp(.72, .95, b.heave) + .32 * b.show - .05 * b.dip - .05 * b.jolt, lift * (1 - down)) + (1 - drop) * down * .03 * (t > E.LUMBAR[0] ? 1 : 0) + b.tremble * .5; // (the fix: the show lifts it 0.32 m, to his chin)
  const reach = lerp(.55, .48, lift) + .06 * down;
  return { p: at3(w, h).addScaledVector(f, reach), yaw: w.yaw + PI, held: t < E.DROP ? 'florin' : null };
}
function florinFrame(t) {
  const c = chestAt(t), w = FLORIN_ROUTE(t), b = florinBody(t);
  CHEST.visible = true; CHEST.position.copy(c.p); CHEST.rotation.set(0, c.yaw, 0); CHEST.updateMatrixWorld(true);
  const r = rightOf(w.yaw), end = s => c.p.clone().addScaledVector(r, s * (CHEST_L / 2 + .02)).add(V(0, CHEST_H * .72, 0)); // s: +1 his right
  const endN = s => c.p.clone().add(V(s * (CHEST_L / 2 + .02), CHEST_H * .72, 0)); // the chest's ends while it faces north (+1 east)
  const p = upper(florinAct(t)), body = { lean: b.lean, crouch: b.crouch, headPitch: b.headPitch, spine: b.spine };
  const onChest = t > E.BEND - .25 && t < E.DROP + .1, backHand = smooth(E.DROP + .05, E.DROP + .35, t);
  const back = at3(w, FLOOR, lerp(1.0, .84, b.give)).addScaledVector(fwdOf(w.yaw), -.14 - .1 * b.give).addScaledVector(r, .12); // the small of his back
  const hands = onChest ? { ikL: end(-1), ikR: end(1) } : t >= E.DROP + .1 ? { ikL: end(-1), ikR: end(1).lerp(back, backHand) } : {};
  const arms = onChest || t >= E.DROP + .1 ? noArms(p) : p;
  D.act(florin, w, t, { ...arms, ...body, ...hands, y: FLOOR });
  // the mariners: their inner hands on the chest's ends while they carry it; then their hands free; on the drop, on his arms
  MAR_ROUTES.forEach((r, i) => {
    const m = mariners[i], mw = r(t), carry = c.held === 'mariners', side = i ? -1 : 1, hold = smooth(E.HURRY + .35, E.HURRY + .6, t);
    // (the fix, F-16: they puff: a lean and a head bob in time with the steps under the load, and a slump on the set-down)
    const slump = t > E.SET[1] ? .16 * smooth(E.SET[1] - .1, E.SET[1] + .15, t) * (1 - smooth(E.SET[1] + .5, E.SET[1] + 1.3, t)) : 0;
    const pm = upper(marIdle[i](t)), puff = carry ? .08 + .05 * Math.sin(t * 7 + i) : slump + .03 * Math.sin(t * 3 + i);
    const inner = i ? 'L' : 'R', outer = i ? 'R' : 'L';
    let q = { ...noArms(pm), lean: (pm.lean ?? 0) + puff, headPitch: (pm.headPitch ?? 0) + (carry ? .07 * Math.sin(t * 7 + i + .6) : -.6 * slump), tilt: carry ? -side * .1 : 0, y: FLOOR };
    if (carry) { q[`ik${inner}`] = endN(i ? 1 : -1); Object.assign(q, MAR_OUT[i]); }
    else if (hold > 0) { florin.updateMatrixWorld(true); const arm = florin[`fore${i ? 'R' : 'L'}`]; if (arm) q[`ik${inner}`] = arm.localToWorld(V(0, -.05, 0)); Object.assign(q, MAR_OUT_FREE[i]); }
    else Object.assign(q, MAR_DOWN[i]);
    D.act(m, mw, t, q);
  });
}
const MAR0 = A.addPose(REST, { lean: .04, headPitch: .02, headYaw: 0 });
const marIdle = mariners.map((m, i) => A.idle(70 + i, { base: MAR0, energy: .1, kinds: ['glance'] }));
// the outer arm out for balance under the load; the arms down at rest; the free (outer) arm as he runs in
const MAR_OUT = mariners.map((m, i) => (i ? armR : armL)(m, MAR0, [i ? .5 : -.5, -.6, .2], .95));
const MAR_OUT_FREE = mariners.map((m, i) => (i ? armR : armL)(m, MAR0, [i ? .2 : -.2, -1, .15], .95));
const MAR_DOWN = mariners.map(m => armsDown(m, MAR0));

// ---- the herald (PLAN §5 B1, C1, D1): his staff stood on the floor in his right fist; three knocks (a 9-frame lift of
// 0.3 m, a 3-frame strike landing on the knock, a small rebound); chin up and the call on each line
const KNOCKS = [E.K1, E.K2, E.K3];
const staffLift = t => { let v = 0; for (const k of KNOCKS) { const u = t - k; if (u > -.42 && u <= -.12) v = Math.max(v, .3 * smooth(-.42, -.12, u)); else if (u > -.12 && u <= 0) v = Math.max(v, .3 * (1 - ((u + .12) / .12) ** 2)); else if (u > 0 && u < .2) v = Math.max(v, .015 * Math.sin(PI * u / .2)); } return v; };
const H0 = A.addPose(REST, { headYaw: -.2, headPitch: .06, lean: -.03 });
const idleHerald = A.idle(21, { base: H0, energy: .08, kinds: ['glance'] });
const heraldAct = A.act(herald, { base: idleHerald, parts: PARTS, beats: KNOCKS.flatMap(k => [
  beat(k + .12, A.addPose(H0, { lean: .06, headPitch: -.04 }), A.addPose(H0, { lean: -.08, spine: -.06, headPitch: .16, headYaw: -.35 }), { anticipation: 6, strike: 5, hold: 40, settle: 10, then: idleHerald }),
]) });
function heraldFrame(t) {
  const y = FLOOR, f = fwdOf(HERALD.yaw), r = rightOf(HERALD.yaw), lift = staffLift(t);
  const foot = V(HERALD.x, y, HERALD.z).addScaledVector(f, .3).addScaledVector(r, .4); // (the fix, F-10: .4 m to his right (was .24), so the staff stands clear of his face as he turns to call)
  STAFF.visible = true; STAFF.position.set(foot.x, y + STAFF_FOOT + lift, foot.z); STAFF.rotation.set(0, HERALD.yaw, 0);
  const p = heraldAct(t);
  play(herald, HERALD, noArm(p, 'R'), t, { y, ikR: V(foot.x, y + STAFF_GRIP + lift, foot.z) });
}

// ---- the emperor and Vesper (PLAN §5 A3, B6, C6, D6): seated, bored and delighted at once; his smile falters on
// "Mostly"; he leans away on "assassin"; he winces at the chest's knock. Vesper at his shoulder smiling at nothing
const EM0 = A.addPose(REST, { headPitch: .02, headYaw: 0, lean: -.05, spine: -.02 });
const idleEmperor = A.idle(31, { base: EM0, energy: .2, kinds: ['glance', 'adjust'] });
const emperorAct = A.act(emperor, { base: idleEmperor, parts: PARTS, beats: [
  // the feast on his mind: the head drifts up and aside, a little slump
  beat(6.4, EM0, A.addPose(EM0, { headYaw: .3, headPitch: .14, lean: -.1 }), { anticipation: 9, strike: 8, hold: 30, settle: 10, then: idleEmperor }),
  // "Mostly": a small start back, the chin in
  // (the fix, F-06: the start back lands at 20.33, inside B6 (from 20.10), with the face's doubt at 20.25)
  beat(20.33, EM0, A.addPose(EM0, { lean: -.12, headPitch: -.08 }), { anticipation: 4, strike: 4, hold: 14, settle: 10, then: idleEmperor }),
  // the assassin: he leans away to his left, away from Vira, the head back
  beat(E.LEAN, A.addPose(EM0, { lean: .02 }), A.addPose(EM0, { lean: -.22, tilt: .16, twist: .18, headPitch: .04, headYaw: -.2 }), { anticipation: 5, strike: 6, hold: 30, settle: 12, then: idleEmperor }),
  // the chest's knock: the wince, the shoulders up
  // (the fix, F-06: the wince on screen in D6 (from 46.267, the knock 46.20), held to the cut; the critic's sound review,
  // A-01: it starts after the knock, on D6's first frame, and lands at 46.43, 7 frames after it; the face's pain from 46.30)
  beat(46.43, EM0, A.addPose(EM0, { lean: .06, spine: .08, headPitch: -.12, headYaw: .1 }), { anticipation: 2, top: 0, strike: 3, hold: 26, settle: 12, then: idleEmperor }),
] });
const VE0 = A.addPose(REST, { headYaw: .25, headPitch: .02, lean: .04, twist: .1 });
const idleVesper = A.idle(33, { base: VE0, energy: .06, kinds: ['glance'] });
function thronesFrame(t) {
  play(emperor, EMPEROR, noArm(emperorAct(t), 'R'), t, SEAT);
  play(vesper, VESPER, noArm(idleVesper(t), 'R'), t, { y: DAIS });
}

// ---- Bram at the foot of the dais (PLAN §5 B2, C2, D2): still, his sword and shield in their carry; his eyes count
const BR0 = A.addPose(HERO, { headYaw: .1, headPitch: 0, twist: .05 });
const idleBram = A.idle(51, { base: BR0, energy: .05, kinds: ['adjust'] });
// the giggler (PLAN §5 B7): on the west step, delighted by Ignis's "Mostly"; the giggle in her shoulders, then her hand
// to her mouth and still
const GG0 = A.addPose(REST, { headYaw: 0, headPitch: .04 });
const idleGiggler = A.idle(81, { base: GG0, energy: .12, kinds: ['glance'] });
const GG_MOUTH = { ...GG0, ...armL(giggler, GG0, [.42, .62, .55], .6), lean: -.06, headPitch: .02 };
const gigglerAct = A.act(giggler, { base: idleGiggler, parts: PARTS, beats: [
  beat(E.GIGGLE_END, A.addPose(GG0, { lean: .06 }), GG_MOUTH, { anticipation: 4, top: 0, strike: 3, hold: 40, settle: 12, give: .05, then: idleGiggler }),
] });
// the three cast courtiers in the east block's front row (the fix, 2026-12-04, F-01; PLAN §5 C5; CROWD_SHOTS S3): each
// stands in its place facing the presenting mark, its head on the lord who presents (faceScript's looks); on "assassin"
// each steps back 0.55 m from Vira (a step walked backwards: cineGait's `back`), leaning back with the chin pulled in
// and a hand up to the chest, in a ripple (0, 0.06, 0.13 s), and stays there to the clip's end
const CF_DELAY = [.06, 0, .13];
const CF = courtFront.map((fig, k) => {
  const c = COURT[13 + k], yaw = yawFor(PM.x - c.x, PM.z + .6 - c.z), dx = c.x - PM.x, dz = c.z - PM.z, n = Math.hypot(dx, dz);
  const t0 = E.STEPBACK - .04 + CF_DELAY[k], away = .55;
  const go = route([[0, c.x, c.z, { yaw }], [t0, c.x, c.z, { yaw, back: true }], [t0 + .5, c.x + dx / n * away, c.z + dz / n * away, { yaw }]], { leg: fig, accel: .2 });
  const base = A.addPose(REST, { headPitch: .03, headYaw: 0, lean: -.01 * k });
  const idle = A.idle(301 + k, { base, energy: .1, kinds: ['glance'] });
  const side = k === 1 ? 'L' : 'R', hand = (side === 'R' ? armR : armL)(fig, base, [side === 'R' ? -.25 : .25, .5, .7], .45);
  const recoil = { ...A.addPose(base, { lean: -.15 - .03 * k, spine: -.07, headPitch: -.12 }), ...hand };
  const act = A.act(fig, { base: idle, parts: PARTS, beats: [beat(t0 + .12, A.addPose(base, { lean: .04 }), recoil, { anticipation: 3, top: 0, strike: 4, hold: 36 + 6 * k, settle: 14, then: idle })] });
  return { fig, go, act };
});
function courtFrontFrame(t) { for (const { fig, go, act } of CF) D.act(fig, go(t), t, { ...upper(act(t)), y: FLOOR }); }
function courtFiguresFrame(t) {
  play(bram, BRAM, noArms(idleBram(t)), t, { y: FLOOR });
  const gp = gigglerAct(t), shake = t > E.GIGGLE && t < E.GIGGLE_END ? Math.abs(Math.sin((t - E.GIGGLE) * PI * 7)) : 0;
  play(giggler, GIGGLER, { ...gp, lean: (gp.lean ?? 0) + .05 * shake, headPitch: (gp.headPitch ?? 0) + .07 * shake }, t, { y: SIDE });
  courtFrontFrame(t);
}

// ---- the other lords and their people in the row (PLAN §5): standing, stern, each with his own idle
const STANDERS = [
  [aaron, mk(...ROW.aaron, NORTH), A.idle(91, { base: A.addPose(HERO, { headYaw: 0 }), energy: .05, kinds: ['adjust'] }), 'L'],
  [george, mk(...ROW.george, NORTH - .1), A.idle(92, { base: A.addPose(REST, { headYaw: .1 }), energy: .08, kinds: ['glance'] }), 'R'],
  [tusker, mk(...ROW.tusker, NORTH - .15), A.idle(93, { base: A.addPose(HERO, { headYaw: .15 }), energy: .1, kinds: ['glance', 'shiftFoot'] }), 'R'],
  [warden, mk(...WARDEN_AT, NORTH), A.idle(94, { base: REST, energy: .05, kinds: ['adjust'] }), 'R'],
  [xbowmen[0], mk(...XB_AT[0], NORTH), A.idle(95, { base: REST, energy: .04, kinds: ['adjust'] }), 'R'],
  [xbowmen[1], mk(...XB_AT[1], NORTH), A.idle(96, { base: REST, energy: .04, kinds: ['adjust'] }), 'R'],
];
/** Aaron's tray in both fists by its two handles (B-15, 2026-12-04; it was on his right forearm, and his fist and cuff
 *  went through it): level before his middle, its back 4 cm off his chest, his forearms under its two sides, folded
 *  about 90 degrees (BODY_ACTING, "Arms: folded or straight": "folded about 90 on a thing carried in both hands"); the
 *  fists on the handles by IK, the elbows out. Placed from his shoulders as posed (common.js trayBefore), so call it
 *  after posing him once without it. Clip 4 carries it the same way to the throne. */
const TRAY_CARRY = { drop: .385, fwd: .5 };
function trayCarry(t) { const h = K.trayBefore(aaron, TRAY_KIT, TRAY_CARRY); TRAY_KIT.update(t); return h.ik; }
/** the cushion before George at his belt, his fists on its two sides */
function cushionAt(w) { const c = V(w.x, FLOOR + 1.0, w.z).addScaledVector(fwdOf(w.yaw), .36), r = rightOf(w.yaw);
  CUSHION.visible = true; CUSHION.position.copy(c); CUSHION.rotation.set(0, w.yaw, 0); CUSHION.updateMatrixWorld(true);
  return { ikL: c.clone().addScaledVector(r, -.235), ikR: c.clone().addScaledVector(r, .235) }; }
function rowFrame(t) { for (const [fig, mark, idle, side] of STANDERS) {
  if (fig === aaron) { play(fig, mark, noArms(idle(t)), t, { y: FLOOR }); play(fig, mark, noArms(idle(t)), t, { y: FLOOR, ...trayCarry(t) }); }
  else if (fig === george) play(fig, mark, noArms(idle(t)), t, { y: FLOOR, ...cushionAt(mark) });
  else play(fig, mark, noArm(idle(t), side), t, { y: FLOOR }); } }

// ---- the procession on the avenue (PLAN §5 A1, A2): each walks his route; the mariners carry the chest between them
const AVENUE_FIGS = { qinCrossbow0: xbowmen[0], qinCrossbow1: xbowmen[1], vira, assassin, florin, aaron, george, tusker, jinWarden0: warden };
const avIdle = Object.fromEntries(Object.keys(FILE).map((n, i) => [n, A.idle(200 + i, { base: A.addPose(REST, { headYaw: 0, headPitch: .02 }), energy: .05, kinds: ['glance'] })]));
function avenueFrame(t) {
  ignisFrame(t, { avenue: true });
  for (const [n, fig] of Object.entries(AVENUE_FIGS)) {
    const p = upper(avIdle[n](t)), side = n === 'aaron' || n === 'vira' ? 'L' : 'R';
    const w = AVENUE[n](t);
    if (fig === aaron) { D.act(fig, w, t, { ...noArms(p), y: FLOOR }); D.act(fig, w, t, { ...noArms(p), ...trayCarry(t), y: FLOOR }); }
    else if (fig === george) D.act(fig, w, t, { ...noArms(p), ...cushionAt(w), y: FLOOR });
    else D.act(fig, w, t, { ...noArm(p, side), y: FLOOR });
  }
  const a = AVENUE.qiMariner0(t), b = AVENUE.qiMariner1(t);
  CHEST.visible = true; CHEST.position.set((a.x + b.x) / 2, FLOOR + .32, (a.z + b.z) / 2); CHEST.rotation.set(0, NORTH, 0); CHEST.updateMatrixWorld(true);
  mariners.forEach((m, i) => { const pm = upper(marIdle[i](t)), inner = i ? 'L' : 'R';
    D.act(m, AVENUE[`qiMariner${i}`](t), t, { ...noArms(pm), lean: .06, [`ik${inner}`]: CHEST.localToWorld(V((i ? 1 : -1) * (CHEST_L / 2 + .02), CHEST_H * .72, 0)), ...MAR_OUT[i], y: FLOOR }); });
  for (const b of BANNERS) b.userData.update(t, 1.2);
}

// ---- the copies, frame by frame
const STEPPED = (c, t) => { // the court's step back on "assassin" (PLAN §5 C5): a ripple from the floor's middle outward
  const d = c.row === 0 ? .6 : .3, t0 = E.STEPBACK + .03 * c.row + .025 * (c.seed % 5) - .06;
  return d * smooth(t0, t0 + .35, t);
};
function courtList(t, cam) {
  const presenter = t < E.WALK_V ? EYE_PM : t < E.WALK_F ? EYE_PM : V(PMF.x, FLOOR + 1.7, PMF.z);
  return K.offLens(COURT.filter(c => !c.cast).map(c => { // (the fix, F-01: the three cast courtiers are drawn as figures)
    const away = STEPPED(c, t), dx = c.x - PM.x, dz = c.z - PM.z, n = Math.hypot(dx, dz) || 1;
    const x = c.x + dx / n * away, z = c.z + dz / n * away, look = t < 8.6 ? EMPEROR_EYES : presenter;
    const yaw = yawFor(PM.x - c.x, PM.z + .6 - c.z), want = yawFor(look.x - x, look.z - z);
    const hy = clamp(Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw)), -.6, .6), b = Math.sin(t * (.9 + .2 * (c.seed % 3)) + c.seed);
    const shock = smooth(E.STEPBACK - .05, E.STEPBACK + .15, t) * (1 - smooth(E.STEPBACK + 1.6, E.STEPBACK + 2.4, t));
    const u = away / (c.row === 0 ? .6 : .3); // (the fix: the step back is a step, its legs swinging back, not a slide)
    return { key: c.key, x, z, y: c.y, yaw, tall: .96 + .06 * ((c.seed * 7) % 5) / 4, phase: -1.5 * PI * u, stride: .3 * Math.sin(PI * u), lean: .02 * b - .1 * shock, headYaw: hy + .05 * b, headPitch: .05 * shock + .02 * b,
      armR: .06 + .03 * b, elbowR: .3, armL: .06 - .03 * b, elbowL: .3, template: c.template, expr: shock > .3 ? 'shock' : (c.seed % 3 ? 'curious' : 'happy') };
  }), cam, 1.2);
}
function guardList(t, where, cam) {
  return K.offLens(GUARDS.filter(g => g.where === where).map((g, i) => { const b = Math.sin(t * 1.1 + i * 1.7);
    return { key: g.key, x: g.x, z: g.z, y: g.y, yaw: g.yaw, tall: 1 + .02 * Math.sin(i * 3.1), phase: 0, stride: 0, lean: .005 * b, headYaw: .02 * b, headPitch: 0, armR: .006 * b, armRy: 0, armRz: 0, elbowR: 0, armL: 0, elbowL: 0, template: 0, expr: 'stern' }; }), cam, 1.2);
}

// ---- faces (PLAN §3.7, §6.4): the acting faces by faceScript; the painted ones (Ignis, Vira, Tusker, the assassin) by
// expression keys. Lords stern or in character, never cute (N-02).
const acting = Object.fromEntries(people.filter(f => f.userData.actingLook).map(f => [f.name, f]));
const has = n => !!acting[n];
const at = (x, y, z) => () => V(x, y, z);
const giftLook = () => GIFT.position.clone(), chestLook = () => CHEST.position.clone().add(V(0, .3, 0)), potionLook = () => (POTION ? POTION.getWorldPosition(V(0, 0, 0)) : EYE_PM);
const lordAt = (route, dy = 1.7) => () => { const w = route(clockT); return V(w.x, FLOOR + dy, w.z); };
let clockT = 0; // the frame's time, for looks that follow a walker
/** every hall figure posed as at film time t (frameFor reads the pose a body is in now; clip 1's poseQinAt) */
function poseHallAt(t) { clockT = t; thronesFrame(t); heraldFrame(t); courtFiguresFrame(t); ignisFrame(t); viraFrame(t); florinFrame(t); rowFrame(t);
  for (const a of people) a.updateMatrixWorld(true); GIFT.updateMatrixWorld(true); CHEST.updateMatrixWorld(true); }
/** the eight corners of a prop's box in the world (what frameFor must keep inside the picture beside a face) */
const cornersOf = o => { o.updateMatrixWorld(true); const b = new T.Box3().setFromObject(o); return [0, 1, 2, 3, 4, 5, 6, 7].map(i => V(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z)); };
/** is the world point inside a block of the world (a lens must never be) */
const solidAt = p => !!stage.world?.getVoxel?.(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z));
const beats = [
  ...(has('oldEmperor') ? [
    { t: 5.2, who: 'oldEmperor', emotion: 'smile', amount: .45, look: at(29.5, 5.6, 14) }, { t: 6.4, who: 'oldEmperor', emotion: 'thinking', amount: .55, look: at(27.5, 10.5, 9) },
    { t: 8.6, who: 'oldEmperor', emotion: 'smile', amount: .4, look: lordAt(IGNIS_ROUTE) }, { t: 14.2, who: 'oldEmperor', emotion: 'joy', amount: .45, look: giftLook },
    // (the fix, F-06: each reaction starts on screen, 4-6 frames into the emperor's own shot: doubt at 20.25 (B6 from
    // 20.10), alarm at 33.40 with the lean (C6 from 33.30), pain at 46.30 (D6 from 46.267, the knock 46.20))
    { t: 20.25, who: 'oldEmperor', emotion: 'doubt', amount: .75, look: lordAt(IGNIS_ROUTE, 1.75) }, { t: 22.0, who: 'oldEmperor', emotion: 'smile', amount: .3, look: lordAt(IGNIS_ROUTE) },
    { t: 26.5, who: 'oldEmperor', emotion: 'smile', amount: .45, look: lordAt(VIRA_ROUTE) }, { t: 29.0, who: 'oldEmperor', emotion: 'joy', amount: .4, look: potionLook },
    { t: 33.40, who: 'oldEmperor', emotion: 'alarm', amount: .7, look: lordAt(ASSASSIN_ROUTE) }, { t: 34.35, who: 'oldEmperor', emotion: 'doubt', amount: .6, look: lordAt(VIRA_ROUTE) },
    { t: 38.5, who: 'oldEmperor', emotion: 'smile', amount: .5, look: lordAt(FLORIN_ROUTE) }, { t: 42.0, who: 'oldEmperor', emotion: 'joy', amount: .55, look: chestLook },
    { t: E.LUMBAR[0] + .1, who: 'oldEmperor', emotion: 'surprise', amount: .5, look: lordAt(FLORIN_ROUTE, 1.2) }, { t: 46.30, who: 'oldEmperor', emotion: 'pain', amount: .85, look: chestLook },
  ] : []),
  ...(has('vesper') ? [{ t: 0, who: 'vesper', emotion: 'smile', amount: .35, look: at(28, 6.5, 12) }, { t: 33.55, who: 'vesper', emotion: 'smile', amount: .1, look: lordAt(ASSASSIN_ROUTE) }, { t: 35.5, who: 'vesper', emotion: 'smile', amount: .3, look: at(29, 6, 11) }] : []),
  ...(has('bram') ? [
    { t: 5.2, who: 'bram', emotion: 'resolve', amount: .7, look: at(29.5, 8.6, 2.2) },
    { t: 10.35, who: 'bram', emotion: 'notice', amount: .5, look: () => headOf(xbowmen[0], .1) }, { t: 10.95, who: 'bram', emotion: 'notice', amount: .55, look: () => headOf(xbowmen[1], .1) },
    { t: 12.0, who: 'bram', emotion: 'resolve', amount: .7, look: lordAt(IGNIS_ROUTE) },
    { t: 25.05, who: 'bram', emotion: 'notice', amount: .5, look: lordAt(ASSASSIN_ROUTE) }, { t: 25.55, who: 'bram', emotion: 'resolve', amount: .55, look: lordAt(ASSASSIN_ROUTE) },
    { t: 27.0, who: 'bram', emotion: 'resolve', amount: .7, look: lordAt(VIRA_ROUTE) }, { t: E.STEPBACK + .1, who: 'bram', emotion: 'contempt', amount: .7, look: lordAt(ASSASSIN_ROUTE) },
    { t: 37.25, who: 'bram', emotion: 'notice', amount: .5, look: () => headOf(mariners[0], .1) }, { t: 37.75, who: 'bram', emotion: 'notice', amount: .55, look: () => headOf(mariners[1], .1) },
    { t: 38.6, who: 'bram', emotion: 'resolve', amount: .7, look: lordAt(FLORIN_ROUTE) },
  ] : []),
  ...(has('herald') ? [{ t: 0, who: 'herald', emotion: 'resolve', amount: .6, look: at(29, 6, 13) }] : []),
  ...(has('courtier3') ? [{ t: 0, who: 'courtier3', emotion: 'smile', amount: .35, look: lordAt(IGNIS_ROUTE) }, { t: E.GIGGLE - .1, who: 'courtier3', emotion: 'joy', amount: .9, look: lordAt(IGNIS_ROUTE) },
    { t: E.GIGGLE_END - .02, who: 'courtier3', emotion: 'alarm', amount: .8, look: lordAt(IGNIS_ROUTE) }, { t: 23.5, who: 'courtier3', emotion: 'fear', amount: .35, look: lordAt(VIRA_ROUTE) }] : []),
  ...(has('florin') ? [{ t: 0, who: 'florin', emotion: 'smile', amount: .35, look: at(29.5, 8.6, 2.2) }, { t: E.WAVE - .15, who: 'florin', emotion: 'contempt', amount: .6, look: () => headOf(mariners[0], .1) },
    // (the fix, F-07, N-24: a proud boast, not anger: pleased with his gold from his line's first word, beaming at the
    // emperor through the show; the strain (`resolve`) only from "The finest", then the pain on "oof" and "lumbar")
    { t: E.WAVE + .4, who: 'florin', emotion: 'joy', amount: .6, look: chestLook }, { t: E.TURN_N + .3, who: 'florin', emotion: 'joy', amount: .85, look: at(29.5, 8.6, 2.2) },
    { t: E.FINEST - .1, who: 'florin', emotion: 'resolve', amount: .7, look: at(29.5, 8.6, 2.2) }, { t: E.OOF - .03, who: 'florin', emotion: 'pain', amount: .7, look: chestLook },
    { t: E.LUMBAR[0] - .05, who: 'florin', emotion: 'pain', amount: .95, look: chestLook }] : []),
  // the three cast courtiers in the east block's front row (the fix, F-01): pleased and curious, their eyes on the lord
  // who presents; alarm on "assassin" as they step back, each on its own frame; wary of Vira after
  ...courtFront.map(f => f.name).flatMap((who, k) => !has(who) ? [] : [
    { t: 5.2 + .3 * k, who, emotion: 'smile', amount: .3 + .05 * k, look: at(29.5, 8.6, 2.2) }, { t: 9.2 + .2 * k, who, emotion: 'smile', amount: .35, look: lordAt(IGNIS_ROUTE) },
    { t: 24.4 + .2 * k, who, emotion: 'notice', amount: .4, look: lordAt(VIRA_ROUTE) },
    { t: E.STEPBACK - .06 + CF_DELAY[k], who, emotion: k === 1 ? 'fear' : 'alarm', amount: .85, look: lordAt(ASSASSIN_ROUTE) },
    { t: 34.6 + .25 * k, who, emotion: 'doubt', amount: .45, look: lordAt(VIRA_ROUTE) }, { t: 38.4 + .2 * k, who, emotion: 'smile', amount: .3, look: lordAt(FLORIN_ROUTE) },
    { t: E.LUMBAR[0] + .15 + .1 * k, who, emotion: 'surprise', amount: .55, look: lordAt(FLORIN_ROUTE, 1.2) },
  ]),
  ...['qiMariner0', 'qiMariner1'].filter(has).flatMap(who => [{ t: 0, who, emotion: 'resolve', amount: .5 }, { t: E.WAVE + .1, who, emotion: 'doubt', amount: .4, look: lordAt(FLORIN_ROUTE) }, { t: E.LUMBAR[0] + .2, who, emotion: 'alarm', amount: .8, look: lordAt(FLORIN_ROUTE, 1.2) }]),
  ...['aaron', 'george', 'jinWarden0', 'qinCrossbow0', 'qinCrossbow1'].filter(has).map(who => ({ t: 0, who, emotion: 'resolve', amount: .6 })),
];
const FACES = faceScript({ cast: acting, opening: Object.fromEntries(Object.keys(acting).map(n => [n, 'calm'])), beats, lines: LINES.filter(l => l.face && acting[l.face]).map(l => ({ ...l, duration: l.duration, envelope: l.envelope, ...(l.face === 'herald' ? { emotion: 'shout', amount: .7 } : { emotion: 'speaking' }) })), duration: story.duration, cuts: CUT_TIMES });
D.expressions('ignis', [[0, 'stern'], [E.GIFT_I + .1, 'proud'], [17.6, 'stern'], [E.MOSTLY - .1, 'knowing'], [20.4, 'stern'], [E.SMILE_I, 'knowing'], [23.6, 'stern']], .12);
D.expressions('vira', [[0, 'calm'], [E.GIFT_V, 'knowing'], [E.ASSASSIN - .1, 'wink'], [E.ASSASSIN + .5, 'knowing'], [34.8, 'happy'], [35.9, 'knowing']], .12);
D.expressions('tusker', [[0, 'stern']]); D.expressions('assassin', [[0, 'stern']]);
const HALL_NAMES = Object.keys(acting);

// ================================================================== the lenses (PLAN §5)
const fl = keys => CS.flight(keys.map(([t, pos, look, fov]) => ({ t, pos, look, fov, roll: 0 })));
const two = (id, p0, l0, f0, p1, l1, f1) => { const own = fl([[AT[id], p0, l0, f0], [END[id], p1, l1, f1]]);
  return t => { const s = globalThis.__scout?.[id]; if (!s) return own(t);
    return fl([[AT[id], s.p0, s.l0, s.f0], [END[id], s.p1 ?? s.p0, s.l1 ?? s.l0, s.f1 ?? s.f0]])(t); }; };
/** a lens that moves from p0 to p1 and keeps a walker's head (at dy over the floor, its route's place) in the picture */
const follow = (id, p0, p1, f0, f1, routeOf, dy = 1.55, lead = [0, 0, 0]) => t => {
  const s = globalThis.__scout?.[id], u = clamp((t - AT[id]) / (END[id] - AT[id])), e = u * u * (3 - 2 * u);
  const a = s?.p0 ?? p0, b = s?.p1 ?? p1, w = routeOf(t);
  return { pos: V(lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e)), look: V(w.x + lead[0], FLOOR + dy + lead[1], w.z + lead[2]), fov: lerp(s?.f0 ?? f0, s?.f1 ?? f1, e), roll: 0 };
};
const deep = (cam, f = 9) => t => { const c = cam(t); return CS.deepLens(c, c.look.clone(), f); };
const few = (cam, heads, o = {}) => t => CS.fewSharp(cam(t), heads(t), { behind: 1.4, soft: 3, min: .22, ...o });
const eyesOf = fig => { fig.updateMatrixWorld(true); const z = fig.spec?.head?.size ?? [.5, .625, .5], hw = z[0], hh = z[1], hd = z[2] ?? hw;
  return [fig.head.localToWorld(V(-.2 * hw, .52 * hh, -hd / 2)), fig.head.localToWorld(V(.2 * hw, .52 * hh, -hd / 2))]; };
const cams = {};
// frameFor lenses (CAMERA_SHOTS' frameFor; RC2 F-01: hand, object and face together; the scout: round-01/builder/scout/s1):
// the hall posed at the shot's key time (poseHallAt, as clip 1's poseQinAt), the lens found for the figure with what it
// holds inside the picture, turned 10 degrees at a time further round when it stands in the steps' blocks or sees the
// figure through them, then a slow push from the shot's first frame (N-33). __scout[id] overrides it for the scout.
const camOf = c => () => ({ pos: c.pos.clone(), look: c.look.clone(), fov: c.fov, roll: c.roll ?? 0 });
const SIDE_DEG = { front: 0, frontRight: 40, right: 90, frontLeft: -40, left: -90 };
const ALSO = { gift: () => cornersOf(GIFT), chest: () => cornersOf(CHEST), potion: () => (POTION ? cornersOf(POTION) : []), staffFoot: () => [V(STAFF.position.x, FLOOR, STAFF.position.z)],
  // (the fix, F-02: the ember and the curl over it, for B5's close lens)
  ember: () => { GIFT.updateMatrixWorld(true); const e = GIFT.localToWorld(GIFT.userData.grip.ember.clone()); return [e, e.clone().add(V(0, .3, 0))]; } };
const blocked = (p, l) => solidAt(p) || [1, 2, 3, 4, 5, 6, 7, 8, 9].some(k => solidAt(p.clone().lerp(l, k * .07)));
const FRAMED = {};
function findLens(tPose, name, o) {
  poseHallAt(tPose); const fig = people.find(a => a.name === name);
  const also = (o.also ?? []).flatMap(x => ALSO[x]?.() ?? (typeof x === 'string' ? [people.find(a => a.name === x)] : [V(...x)]));
  let side = typeof o.side === 'string' ? SIDE_DEG[o.side] : (o.side ?? 0), c = null, turns = 0; const dir = Math.sign(side) || 1;
  for (; turns < 7; turns++) { c = frameFor(fig, { ...o, side, also: also.length ? also : undefined }); if (!blocked(c.pos, c.look)) break; side += dir * 10; }
  return { c, info: { pose: tPose, side, turns, pos: c.pos.toArray().map(v => +v.toFixed(2)), look: c.look.toArray().map(v => +v.toFixed(2)), fov: c.fov, clear: !blocked(c.pos, c.look) } };
}
function framed(id, tPose, name, o, { rate = .035, arc = 0 } = {}) {
  let own = null;
  try {
    const { c, info } = findLens(tPose, name, o); FRAMED[id] = info;
    own = pushIn(camOf(c), { from: AT[id], rate, arc });
  } catch (e) { console.warn(`clip03 lens ${id}: ${e.message}`); FRAMED[id] = { error: e.message }; }
  return t => { const s = globalThis.__scout?.[id]; if (s) return fl([[AT[id], s.p0, s.l0, s.f0], [END[id], s.p1 ?? s.p0, s.l1 ?? s.l0, s.f1 ?? s.f0]])(t);
    return own ? own(t) : fl([[AT[id], [31, 6, 11], [29.5, 5.5, 8], 40], [END[id], [31, 6, 11], [29.5, 5.5, 8], 40]])(t); };
}
// A1 avenueHigh: the big view (CAMERA_SHOTS §20b): from high over the avenue behind the procession, moving with it toward
// the throne hall at its far end; the two ranks of Praetorians saluting, the banners; no face readable
cams.avenueHigh = deep(two('avenueHigh', [32.6, 13.2, 73], [29.5, 4.6, 46], 46, [32.1, 12.2, 69], [29.5, 4.8, 42.5], 45), 9);
// A2 lordsWalk (the fix, 2026-12-04, F-05; CROWD_SHOTS S12, the three at the head of the column): "the five lords
// climbed": a lens 1.7 m up backing before the lords at the procession's head and closing on them at 0.34 m/s; the five
// (Vira, Ignis, Florin abreast, Aaron and George a pace behind) the five in focus, their people soft behind them
cams.lordsWalk = few(t => { const w = AVENUE.ignis(t), s = t - AT.lordsWalk;
  return { pos: V(29.75 - .05 * s, FLOOR + 1.7, w.z - 5.4 + .34 * s), look: V(29.55, FLOOR + 1.45, w.z + .7), fov: 40, roll: 0 }; },
  () => [ignis, vira, florin, aaron, george].flatMap(eyesOf), { behind: 2.2 });
// A3 throne: "to swear the Beacon Oath": a slow push from the aisle up to the throne: the emperor on it under the
// canopy, Vesper at his shoulder, Bram at the foot of the dais, the herald on the floor, the court either side
// (the fix, F-12: the push ends closer, fov 36 -> 28, and its look 0.45 m higher: his face bigger, the canopy's edge in)
cams.throne = few(two('throne', [29.75, 6.6, 13.6], [29.6, 8.0, 2.3], 40, [30.5, 7.95, 10.2], [30.0, 8.15, 2.6], 28), () => [...eyesOf(emperor), ...eyesOf(vesper)]); // (the fix: the focus on the emperor and Vesper only: with Bram 4.5 m nearer, the closer push left the emperor soft)
// B1 heraldIgnis: low on the floor before the herald, looking up at him: the staff's lift and knock, the call
cams.heraldIgnis = few(framed('heraldIgnis', 8.85, 'herald', { size: .74, side: 'frontRight', height: 'knee', fov: 36, also: ['staffFoot'], margin: .1 }), () => eyesOf(herald));
// B2 bramCount1 (and C2, D2): close on Bram's face from the row's side: his eyes go to the armed men behind the lord
cams.bramCount1 = few(framed('bramCount1', 10.9, 'bram', { size: 1.3, side: -60, height: 'chest', fov: 30, headroom: .12 }), () => eyesOf(bram));
// B3 ignisStrides: from the tribute step's east end, the lens on Ignis as he strides up the hall and bows
cams.ignisStrides = few(follow('ignisStrides', [32.0, 6.0, 6.4], [31.8, 5.95, 6.5], 40, 36, t => IGNIS_ROUTE(t), 1.4), () => eyesOf(ignis));
// B4 ignisGift: three-quarter from the floor (BARS clip 3): from the north-east, low, the crossbow held out, his hands
// and his face together in the picture (frameFor on hand, object and face: F-01)
// (the fix, F-03: from his right, a little below (the waist), the side the crossbow's picture is turned to, so the huge
// left pauldron is on the far side; the crossbow held out at arm's length stands off his chest)
cams.ignisGift = few(framed('ignisGift', 15.2, 'ignis', { size: 1.3, side: 'frontRight', height: 'waist', fov: 32, also: ['gift'], headroom: .1 }), () => eyesOf(ignis));
// B5 fireproof: closer, the stock's rear and his face: the curl of smoke, the pinch, his eyes on the emperor
// (the fix, F-02: from his front-right and above (2.15 m up, looking down 12 degrees), closer: his head and the top of
// the crossbow, the ember and the curl over it, the fingers closing on it; both his eyes and the ember in focus; the
// root in the picture's middle, clear of the subtitle (scout f4 b5c))
cams.fireproof = few(two('fireproof', [31.04, 6.15, 6.5], [29.61, 5.68, 8.55], 33, [30.95, 6.12, 6.6], [29.61, 5.68, 8.55], 32), () => [...eyesOf(ignis), ALSO.ember()[0]]);
// B6 emperorMostly (and C6, D6): up from the floor to the throne: his face under the canopy, Vesper at his shoulder
cams.emperorMostly = few(framed('emperorMostly', 20.4, 'oldEmperor', { size: 1.2, side: 'front', height: 'chest', fov: 30, also: ['vesper'] }), () => [...eyesOf(emperor), ...eyesOf(vesper)]);
// B7 giggle: from the floor below the west step, up at the courtier who giggles
cams.giggle = few(framed('giggle', 21.4, 'courtier3', { size: 1.15, side: 'frontRight', height: 'chest', fov: 30, headroom: .12 }), () => eyesOf(giggler));
// B8 boyInLaurel: Ignis's face at three-quarter, his half-smile at the emperor; he starts up to the step
// (the fix, F-17: from his left, the darker side of his face and his mouth to the lens)
cams.boyInLaurel = few(framed('boyInLaurel', 22.4, 'ignis', { size: 1.3, side: 'frontLeft', height: 'chest', fov: 30, headroom: .1 }), () => eyesOf(ignis));
// C1 heraldVira: from the tribute step, up at the herald (another side of him than B1): the knock, the call
cams.heraldVira = few(framed('heraldVira', 23.6, 'herald', { size: .78, side: 'front', height: 1.2, fov: 30, also: ['staffFoot'], margin: .1 }), () => eyesOf(herald));
cams.bramCount2 = few(framed('bramCount2', 25.6, 'bram', { size: 1.35, side: 'front', height: 'chest', fov: 30, headroom: .12 }), () => eyesOf(bram));
// C3 viraGlides: from the tribute step looking down the hall: Vira gliding up, her assassin a step behind, Ignis going
// back to his place past them
// (the fix, F-15: the push ends wider (fov 36 -> 40) and its look lower, so her hat stays inside as she nears)
cams.viraGlides = few(follow('viraGlides', [30.2, 5.9, 6.5], [30.1, 5.85, 6.6], 30, 43, t => VIRA_ROUTE(t), 1.46), () => [...eyesOf(vira), ...eyesOf(assassin)]); // (the fix, F-15: wider at the end and looking 8 cm higher: her hat was still cut as she neared)
// C4 viraGift: three-quarter from the floor: the potion held out, her face
// (the fix, F-04: from the tribute step nearly before her (17 degrees to her left), so the staff in her left hand stands
// beside her face, not through it, and the potion raised in her right hand stands clear of it on the picture's left; from
// her right side (scout f3) her raised arm crossed her face)
cams.viraGift = few(two('viraGift', [28.55, 5.3, 6.15], [29.35, 5.68, 8.75], 38, [28.6, 5.3, 6.27], [29.35, 5.68, 8.75], 37), () => eyesOf(vira));
// C5 courtStep (the fix, 2026-12-04, F-01; CROWD_SHOTS S3, the few who take it sharp, the many a soft band that moves):
// low (1.1 m up) from the aisle, 3.8 m before the east block's front row: the three cast courtiers sharp, pleased, then
// alarmed and stepping back from Vira on "assassin" in a ripple, hands to mouths; the rows of copies behind them soft and
// stepping back too (scout f4 c5e; framed's search stood the lens behind George's shoulder)
cams.courtStep = few(two('courtStep', [31.3, 5.1, 9.5], [35.1, 5.3, 10.22], 38, [31.38, 5.1, 9.52], [35.1, 5.3, 10.22], 37),
  () => courtFront.flatMap(eyesOf), { behind: 1.2 });
cams.emperorLeans = few(two('emperorLeans', [26.57, 8.31, 5.68], [29.76, 8.29, 1.92], 30, [26.69, 8.31, 5.55], [29.76, 8.29, 1.92], 29.5), () => [...eyesOf(emperor), ...eyesOf(vesper)]);
cams.viraEnjoys = few(framed('viraEnjoys', 35.2, 'vira', { size: 1.3, side: 'frontLeft', height: 'chest', fov: 30, headroom: .12 }), () => eyesOf(vira));
// D1 heraldFlorin: a long lens across the hall from the east, through the court, onto the herald
cams.heraldFlorin = few(framed('heraldFlorin', 36.1, 'herald', { size: .82, side: 'front', height: 'waist', fov: 20, also: ['staffFoot'], margin: .1 }), () => eyesOf(herald));
cams.bramCount3 = few(framed('bramCount3', 37.7, 'bram', { size: 1.25, side: 'frontLeft', height: 'chest', fov: 30, headroom: .12 }), () => eyesOf(bram));
// D3 florinBustles: from the step's east end: Florin bustling up, the mariners puffing behind with the chest; they set
// it down and he waves them off
cams.florinBustles = few(follow('florinBustles', [32.2, 6.0, 6.6], [32.0, 6.0, 6.8], 42, 40, t => FLORIN_ROUTE(t), 1.1, [0, 0, .5]), () => [...eyesOf(florin), ...eyesOf(mariners[0]), ...eyesOf(mariners[1])]);
// D4a florinWave (the fix, 2026-12-04, F-07: "the shot opens on his back"; a block head shows no face side-on, so D4 is
// two shots cut on his turn): low from the south, over the two mariners' shoulders as they let go of the chest: Florin
// facing the lens, waving them off, the bend and the lift; the throne behind him
cams.florinWave = few(two('florinWave', [29.95, 5.1, 13.1], [29.95, 5.15, 9.4], 36, [29.95, 5.1, 12.85], [29.95, 5.15, 9.4], 35), () => eyesOf(florin));
// D4b florinLift: three-quarter from the floor: the turn back to the throne and the great show
// (the fix, F-07: from 41.833, cut on his turn back to the throne, so the shot opens on his face coming round)
cams.florinLift = few(framed('florinLift', 42, 'florin', { size: 1.2, side: 'frontRight', height: 'waist', fov: 34, also: ['chest'] }), () => eyesOf(florin));
// D5 lumbar: closer and lower: "the finest" heaved, the jolt, the back giving, the chest's last inch, the mariners in
// (the fix, F-14: lower (0.75 m) and a little south, so the chest's bottom and the floor are seen under him at the drop)
cams.lumbar = few(two('lumbar', [33.0, 4.75, 8.45], [30.0, 5.05, 9.3], 46, [32.9, 4.75, 8.5], [30.0, 5.0, 9.3], 45), () => [...eyesOf(florin), ...eyesOf(mariners[0]), ...eyesOf(mariners[1])]);
cams.emperorWince = few(framed('emperorWince', 47.2, 'oldEmperor', { size: 1.4, side: 15, height: 'chest', fov: 28, also: ['vesper'] }), () => [...eyesOf(emperor), ...eyesOf(vesper)]);

// the looks: every shot under `natural` (the Citadel's own sun, CONTINUITY §5); the faces turned from the sun expose
// for the face with the warm bounce of the marble; the emperor's shots declare the emerald's green light over the throne
// (INVENTIONS I-199; W-10: the world's emerald block is unlit)
const BOUNCE = (k, color = '#f2c8a8') => ({ bounce: { color, intensity: k, az: 20, el: -8 } });
const EMERALD = [{ kind: 'lamp', at: [29.5, 11.7, 2.0], color: 0x40ff80, intensity: .6 }];
const SUBJECT = { lordsWalk: ignis, throne: emperor, heraldIgnis: herald, bramCount1: bram, ignisStrides: ignis, ignisGift: ignis, fireproof: ignis, emperorMostly: emperor,
  giggle: giggler, boyInLaurel: ignis, heraldVira: herald, bramCount2: bram, viraGlides: vira, viraGift: vira, courtStep: courtFront[1], emperorLeans: emperor, viraEnjoys: vira,
  heraldFlorin: herald, bramCount3: bram, florinBustles: florin, florinWave: florin, florinLift: florin, lumbar: florin, emperorWince: emperor };
const THRONE_SHOTS = new Set(['throne', 'emperorMostly', 'emperorLeans', 'emperorWince']), VIRA_SHOTS = new Set(['viraGlides', 'viraGift', 'viraEnjoys']);
const lookOf = id => {
  if (id === 'avenueHigh') return { name: 'natural', subject: t => cams[id](t).look };
  return { name: 'natural', subject: SUBJECT[id], expose: true, ...BOUNCE(THRONE_SHOTS.has(id) ? .4 : VIRA_SHOTS.has(id) ? .75 : .5), ...(THRONE_SHOTS.has(id) ? { sources: EMERALD } : {}) };
};
const shots = rig.shots(SHOTS.map(s => ({ at: s.at, scene: s.scene, name: s.id, cam: cams[s.id], look: lookOf(s.id) })));

// ================================================================== a frame (PLAN §6.8)
const LOOSE = [GIFT, CHEST, STAFF, EMBER, TRAY, CUSHION, ...PUFFS];
function reset() { for (const o of LOOSE) o.visible = false; GUARD_ARMY.army.hide(); COURT_ARMY.army.hide(); }
const shotAt = t => shots.findLast(s => t >= s.at - 1e-6) ?? shots[0];
function light(sceneName, t) {
  const shot = shotAt(t); if (shot.look && rig.enabled && !rig.keeps?.(shot, t)) return;
  rig.off(); K.applyLight(stage, K.LIGHT_I, sceneName === 'avenue' ? 'avenue' : 'hall');
}
const camAt = t => cams[SHOT_OF(t).id](t);
const _fr = new T.Frustum(), _pc = new T.PerspectiveCamera(40, 16 / 9, .1, 800), _pm = new T.Matrix4(), _sp = new T.Sphere(), _cc = V(0, 0, 0);
function lensFrustum(c) {
  _pc.fov = c.fov; _pc.position.copy(c.pos); _pc.lookAt(c.look); _pc.updateProjectionMatrix(); _pc.updateMatrixWorld(true);
  _fr.setFromProjectionMatrix(_pm.multiplyMatrices(_pc.projectionMatrix, _pc.matrixWorldInverse));
}
const seen = list => list.filter(f => _fr.intersectsSphere(_sp.set(_cc.set(f.x, (f.y ?? FLOOR) + 1, f.z), 1.3)));
function cullCast(extra = []) {
  for (const a of [...people, ...extra]) {
    if (a.userData.culled) { a.visible = true; a.userData.culled = false; }
    if (!a.visible) continue;
    a.getWorldPosition(_cc); _cc.y += 1; _sp.set(_cc, 2.4); // the body and its shadow (the sun at 58 degrees: under 1.3 m)
    const onLens = a.userData.offLens && (_cc.x - _pc.position.x) ** 2 + (_cc.z - _pc.position.z) ** 2 < 2.6 * 2.6;
    if (onLens || !_fr.intersectsSphere(_sp)) { a.visible = false; a.userData.culled = true; }
  }
}
const directors = {
  avenue: t => { clockT = t; const c = camAt(t); lensFrustum(c);
    avenueFrame(t); GUARD_ARMY.army.draw(seen(guardList(t, 'avenue', c))); COURT_ARMY.army.hide(); // (the court is inside the hall: no avenue lens sees it)
    for (const f of HALL_GUARDS) f.visible = false; cullCast(); for (const a of people) if (a.visible) a.updateMatrixWorld(true); FACES.apply(t, ['qinCrossbow0', 'qinCrossbow1', 'florin', 'qiMariner0', 'qiMariner1', 'aaron', 'george', 'jinWarden0'].filter(has), { headShare: .5 }); },
  hall: t => { clockT = t; const c = camAt(t), lordsIn = t >= AT.heraldIgnis - 1e-6;
    lensFrustum(c); GUARD_ARMY.army.hide(); COURT_ARMY.army.draw(seen(courtList(t, c)));
    HALL_GUARDS.forEach((f, i) => { f.visible = true; poseFigure(f, { ...f.userData.salute, breathe: t + 1.7 * i }); });
    thronesFrame(t); heraldFrame(t); courtFiguresFrame(t);
    if (lordsIn) { ignisFrame(t); viraFrame(t); florinFrame(t); rowFrame(t); } // (A3 is before the lords come in: the lens passes their row)
    cullCast(HALL_GUARDS);
    // a Praetorian more than 10 m from the lens casts no shadow (as the court's copies cast none): the shadow pass draws a
    // compact figure again, and the dais's view down the hall (courtStep) was 32 over the budget with the six at the doors
    for (const f of HALL_GUARDS) if (f.visible) { const near = f.position.distanceTo(c.pos) < 10; f.traverse(m => { if (m.isMesh) { m.userData.cs0 ??= m.castShadow; m.castShadow = m.userData.cs0 && near; } }); }
    for (const a of [...people, ...HALL_GUARDS]) if (a.visible) a.updateMatrixWorld(true); FACES.apply(t, HALL_NAMES, { headShare: .5 }); },
};

// ================================================================== sound (ANNOTATED_COMMON.md §10; PLAN §6.7)
// The mix (the sound agent, 2026-12-03): clip 1's balance (B-09: "current balance is good"), the master as clips 1 and
// 2 (-0.8 dB). Exactly the picture's 1434 frames; no `open` (straight cuts, PLAN D1).
// (round 01 fix, A-05: the herald's calls 2 dB down and Ignis's and Vira's gifts 1.5 dB down, which were 2-3.5 LU over
// the narrator and made the clip 1 LU louder than clips 1 and 2; `MIX.levels` and `duck` are clip 1's, unchanged)
export const MIX = { levels: { voice: 0, story: -4, amb: -13, music: -15, master: -.8 }, duck: { amb: -6, music: -8 }, lineGain: { 'h-ignis': -2, 'h-vira': -2, 'h-florin': -2, 'ignis-gift': -1.5, 'vira-gift': -1.5 } };
const soundtrack = (opts = {}) => mixClip({ frames: CUT.reduce((n, c) => n + c.frames, 0), fps: FPS, lines: LINES, sound: SOUND.filter(c => RECIPES[c.recipe]), seed: 103, ...MIX, ...opts });

// ================================================================== Theater Mode: the full figures drawn in a few calls, last
const compacted = compactCast(people, { rig, skipHidden: true }), compactedGuards = compactCast(HALL_GUARDS, { rig, skipHidden: true });
await D.mount({ shots, directors, reset, light, grade: () => 'none', soundtrack, wavBase64, watch: [] });
Object.assign(window.pilot, {
  cast: people, fps: FPS, THREE: T, compacted, times: E, shotsList: SHOTS, lines: LINES, sound: SOUND,
  debug: { stage, rig, cams, people, gift: GIFT, tray: TRAY, chest: CHEST, staff: STAFF, guards: GUARD_ARMY, court: COURT_ARMY, hallGuards: HALL_GUARDS,
    /** a world point on the screen at t, in pixels of 1280 x 720 (fix/scout) */
    ndc(t, p) { window.pilot.renderFrame(t); const v = V(...p).project(stage.camera); return [Math.round((v.x + 1) * 640), Math.round((1 - v.y) * 360), +v.z.toFixed(3)]; },
    /** frameFor on a figure posed at t; also: names of figures, 'gift', 'chest', 'potion' or [x, y, z] (the scout) */
    frame(t, name, o = {}) { poseHallAt(t); const fig = people.find(a => a.name === name);
      const also = (o.also ?? []).flatMap(x => x === 'gift' ? cornersOf(GIFT) : x === 'chest' ? cornersOf(CHEST) : x === 'potion' ? (POTION ? cornersOf(POTION) : []) : typeof x === 'string' ? [people.find(a => a.name === x)] : [V(...x)]);
      const c = frameFor(fig, { ...o, also: also.length ? also : undefined });
      return { p0: c.pos.toArray().map(v => +v.toFixed(3)), l0: c.look.toArray().map(v => +v.toFixed(3)), f0: c.fov, fit: c.fit, solid: solidAt(c.pos) }; },
    solid: p => solidAt(V(...p)), framed: FRAMED,
    /** the lens framed() would find (the scout): { p0, l0, f0, info } */
    lens(t, name, o) { const { c, info } = findLens(t, name, o); return { p0: c.pos.toArray(), l0: c.look.toArray(), f0: c.fov, info }; },
    heads(t, names) { window.pilot.renderFrame(t); return Object.fromEntries(names.map(n => { const f = people.find(a => a.name === n); return [n, headOf(f, 0).toArray().map(v => +v.toFixed(2))]; })); } },
  /** draw calls of the frame at t (PLAN §3.10), as clips 1 and 2 count them */
  drawCalls(t) { window.pilot.renderFrame(t); const r = stage.renderer; r.render(stage.scene, stage.camera); const calls = r.info.render.calls, triangles = r.info.render.triangles;
    const sm = stage.sun?.castShadow; if (stage.sun) stage.sun.castShadow = false; r.render(stage.scene, stage.camera); const main = r.info.render.calls; if (stage.sun) stage.sun.castShadow = sm;
    const figs = people.filter(a => a.visible).map(a => { let n = 0; a.traverseVisible(o => { if (o.isMesh) n++; }); return `${a.name}:${n}`; });
    return { calls, main, triangles, figs }; },
  focusAt(t) { window.pilot.renderFrame(t); const id = SHOT_OF(t).id, c = cams[id](t); return CS.readableOf(c, { figures: people.filter(a => a.visible), copies: [] }); },
});
