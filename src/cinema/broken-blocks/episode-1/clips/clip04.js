import '../../../cineCanvas.js';
// The Age of Broken Blocks, episode 1 (Ashes of the Oath), clip 4: the last gifts and the oath (story beats I.12-I.15):
// Aaron walks past the bent Florin with his tray of melted ice; George's empty cushion, Tusker chewing, the gold crumb;
// the emperor's laugh, his rise, the sceptre up on "Five banners"; the lords' fists to their hearts, Ignis last; Bram's
// unease; the Praetorians' swords struck on their shields and the hall's cheer; George and Tusker bickering down the
// avenue. Built from its plan, clip04/ANNOTATED_STORY.md beside this file (PLAN §n below), the movie's
// ANNOTATED_COMMON.md (COMMON §n) and clip 3, whose hall, court, lords, marks and helpers it reuses (clip03.js is not
// changed). Never from the old episode (NOTES.md B-01). Where this code departs from the plan, the plan says so too.
//
// The Citadel is the world's own (its offset is 0): the avenue (x 25..33, z 22..75), the forum (z 7..21, floor top
// y 4), the tribute step (z 6..7, top 5), the side steps (top 6), the dais under the crimson canopy (top 7). The clip
// tiles the movie (NOTES B-08): it starts where clip 3 ends (the emperor's wince, Florin bent and held by his mariners,
// the chest on the floor before him, Ignis's crossbow on the tribute step; Aaron's first word 1.87 s in, clip 3's
// silent end 0.94 s: 2.81 s across the cut, so at most 2.06 s may open this clip) and ends on the lords going down the
// avenue, 0.25 s after the bickering. Round 02 (2026-12-04): the critic's F-01..F-06 and the easy minors (PLAN §11).
//
// What a frame does (PLAN §6.8): reset (every loose prop hidden); light the scene; the copies; the bodies; the props
// they hold (the tray, the drop, the cushion, the gold, the sceptre); faces; the lens.
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { createLookRig } from '../../../cineLook.js';
import * as CS from '../../../cineCrowdShots.js';
import * as A from '../../../cineActing.js';
import { faceScript, EMOTIONS as FACE_EMOTIONS } from '../../../cineFaceAct.js';
import { expressionTrack } from '../../../claudeActors.js';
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
import { throne } from '../../../brokenSetsGemini4.js';
import { staff } from '../../../brokenCastGemini4.js';
import { mixClip, RECIPES } from './sound.js';
import * as K from './common.js';

const PI = Math.PI, FPS = K.FPS;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const V = (x, y, z) => new T.Vector3(x, y, z);
/** yaw: figures face -z at 0, so a body facing (dx, dz) has yaw atan2(-dx, -dz) (east -PI/2, south PI, west PI/2, north 0: COMMON §2) */
const yawFor = (dx, dz) => Math.atan2(-dx, -dz);
const fwdOf = yaw => V(-Math.sin(yaw), 0, -Math.cos(yaw)), rightOf = yaw => V(Math.cos(yaw), 0, -Math.sin(yaw));
const NORTH = 0, SOUTH = PI, EAST = -PI / 2;
const FLOOR = 4, STEP = 5, SIDE = 6, DAIS = 7;

// ================================================================== the cut, the times, the words (PLAN §4, §6.1, §6.2)
// 1170 frames = 39.0 s, 21 shots, by the recordings (public/cinema-broken-g4/audio/manifest.json) and, for the sounds
// not yet recorded, the lengths the plan gives them (PLAN §6.7). Every stretch without a meaningful sound 2.39 s or
// less (PLAN §6.7; measured from the bundle by round-01/builder/wordless.mjs).
export const CUT = [
  { id: 'aaronPasses', frames: 48, scene: 'hall' },    // I.12: Aaron walks past the mariners holding the bent Florin up, his tray on his fist
  { id: 'aaronGift', frames: 78, scene: 'hall' },      // "Ice from the northern summit.": the tray held out on a straight arm, three-quarter from the floor
  { id: 'courtLooks', frames: 33, scene: 'hall' },     // the beat of silence: the court's front row looks at the puddle
  { id: 'tuesday', frames: 54, scene: 'hall' },        // "...It was bigger on Tuesday.": Aaron's deadpan face, his eyes on the emperor
  { id: 'drip', frames: 27, scene: 'hall' },           // a drop runs off the tray's edge and lands on the marble (the drip)
  { id: 'georgeSteps', frames: 72, scene: 'hall' },    // I.13: "Jin brings a crown of pure gold,": George steps forward proudly with the cushion, Tusker at his side
  { id: 'crownSpeech', frames: 108, scene: 'hall' },   // "forged by our finest smiths--": he lifts the cushion to present it
  { id: 'emptyCushion', frames: 24, scene: 'hall' },   // the cushion is empty
  { id: 'georgeTurns', frames: 18, scene: 'hall' },    // he turns slowly to Tusker (round 02, F-01: B4 split in the same silence)
  { id: 'tuskerChews', frames: 21, scene: 'hall' },    // close on Tusker's snout: chewing, the glint of gold between his tusks; a crumb drops from his lips
  { id: 'crumb', frames: 21, scene: 'hall' },          // the gold crumb tinkles on the marble
  { id: 'georgeAte', frames: 125, scene: 'hall' },     // "Tusker." (the gulp) "Did you eat the tribute again?!": the two of them
  { id: 'shiny', frames: 95, scene: 'hall' },          // "...It was shiny.": Tusker, caught
  { id: 'emperorLaughs', frames: 46, scene: 'hall' },  // the emperor bursts out laughing; the court laughs with him
  { id: 'sceptreUp', frames: 75, scene: 'hall' },      // I.14: still laughing, he rises; the sceptre up on "Five banners,"
  { id: 'fistsHearts', frames: 38, scene: 'hall' },    // "one oath!": the lords' fists to their hearts
  { id: 'ignisLast', frames: 43, scene: 'hall' },      // "When the Great Beacon burns,": Ignis's fist last, his eyes on the emperor
  { id: 'bramUneasy', frames: 31, scene: 'hall' },     // Bram sees the slow fist; something tightens
  { id: 'swordsShields', frames: 63, scene: 'hall' },  // "you ride to me!": the Praetorians strike their swords on their shields
  { id: 'hallCheers', frames: 63, scene: 'hall', big: true }, // the big view: the hall cheers, the sceptre up at its end
  { id: 'downAvenue', frames: 87, scene: 'avenue' },   // I.15: down the avenue in the noon sun, George and Tusker bickering (one picture, 2.9 s)
]; // 1170 frames = 39.0 s
export const SHOTS = sequence(0, CUT, { fps: FPS });
const AT = Object.fromEntries(SHOTS.map(s => [s.id, s.at])), END = Object.fromEntries(SHOTS.map((s, i) => [s.id, SHOTS[i + 1]?.at ?? SHOTS.end]));
const CUT_TIMES = SHOTS.slice(1).map(s => s.at);
const SHOT_OF = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
// The lines' starts (file starts; each voice's first word a little later, PLAN §3.4) and the business's beats.
export const E = {
  WALK_A: -2.60, STOP_A: 1.55, GIFT_A: 1.60, OFFER_A: [1.62, 1.95], FLORIN_OFF: [2.30, 3.00, 8.80, 9.60], DROP: [7.00, 7.40, 7.70],
  LAY_A: [8.05, 8.30, 8.85, 9.35], ASIDE_A: [9.50, 11.20], GIFT_G: 8.00, WALK_G: 6.60, WALK_T: 6.70,
  LIFT_G: 12.25, LOOK_G: 13.35, TURN_G: 14.85, LOWER_G: [14.90, 15.60],
  CHEW: [12.40, 17.00], GLINT: [15.40, 15.72], CRUMB: [15.72, 16.25], ATE: 16.75, NAME: 17.06, GULP: 18.00, ACCUSE: 18.60,
  SHINY: 21.40, LAUGH: 24.20, COURT_LAUGH: 24.40, RISE: [25.70, 26.45], SCEPTRE: 26.80, OATH: 26.60,
  // CHEER (last touch, 2026-12-04): 33.95, with the sound's cheer (S_.hallCheers[0] - .05), just before the cut to C6 (was 33.55)
  FISTS: 28.30, FIST_LAND: [28.30, 28.44, 28.52, 28.64, 28.82], IGNIS_FIST: 30.25, BRAM_SEE: 30.95, RIDE: 31.57, RAISE_S: 32.45, STRIKES: [33.22, 33.64], CHEER: 33.95,
  BICKER: 36.15, JABS: [36.45, 37.35, 38.20], END: 39.0,
};

export const LINES = [
  { id: 'aaron-gift', start: E.GIFT_A, face: 'aaron', who: 'aaron', en: 'Ice from the northern summit. ...It was bigger on Tuesday.', zh: '来自北境之巅的寒冰。……星期二的时候还挺大块的。',
    parts: [{ at: 0, en: 'Ice from the northern summit.', zh: '来自北境之巅的寒冰。' }, { at: 3.65, en: '...It was bigger on Tuesday.', zh: '……星期二的时候还挺大块的。' }] },
  { id: 'george-gift', start: E.GIFT_G, face: 'george', who: 'george', en: 'Jin brings a crown of pure gold, forged by our finest smiths—', zh: '晋国献上一顶由我们最好的铁匠锻造的纯金王冠——',
    parts: [{ at: 0, en: 'Jin brings a crown of pure gold,', zh: '晋国献上一顶由我们最好的铁匠锻造的纯金王冠——' }, { at: 3.15, en: 'forged by our finest smiths—', zh: '晋国献上一顶由我们最好的铁匠锻造的纯金王冠——' }] },
  { id: 'george-ate', start: E.ATE, face: 'george', who: 'george', en: 'Tusker. Did you eat the tribute again?!', zh: '獠牙汗！你是不是又把贡品吃了？！',
    parts: [{ at: 0, en: 'Tusker.', zh: '獠牙汗！' }, { at: 1.75, en: 'Tusker. Did you eat the tribute again?!', zh: '獠牙汗！你是不是又把贡品吃了？！' }] },
  { id: 'tusker-shiny', start: E.SHINY, face: 'tusker', who: 'tusker', en: '...It was shiny.', zh: '……它亮闪闪的嘛。' },
  { id: 'k-oath', start: E.OATH, face: 'oldEmperor', who: 'emperor', en: 'Five banners, one oath! When the Great Beacon burns, you ride to me!', zh: '五面旗帜，一个誓言！大烽火台一燃，你们就要赶来护驾！',
    parts: [{ at: 0, en: 'Five banners, one oath!', zh: '五面旗帜，一个誓言！' }, { at: 2.85, en: 'When the Great Beacon burns, you ride to me!', zh: '大烽火台一燃，你们就要赶来护驾！' }] },
];

// The takes' lengths and loudness (the voice manifest, 48 values a second; round 02, F-06): the laugh's mouth, its shake
// and its slaps, and Tusker's beats in "...It was shiny." follow the recordings, so a new take moves them with no edit
const VOX = await fetch(`${import.meta.env?.BASE_URL ?? '/'}cinema-broken-g4/audio/manifest.json`).then(r => r.json()).catch(() => ({}));
/** a take's phrases: runs of its envelope over 0.1 joined across gaps under 0.12 s ([start, end], s from its start) */
const phrasesOf = (id, fallback) => { const env = VOX[id]?.envelope; if (!env) return fallback; const out = [];
  env.forEach((v, i) => { const s = i / 48; if (v > .1) { const last = out[out.length - 1]; if (last && s - last[1] < .12) last[1] = s + 1 / 48; else out.push([s, s + 1 / 48]); } }); return out.length ? out : fallback; };
/** a take's bursts: the envelope's peaks of 0.45 or more, at least 0.12 s apart (s from its start) */
const burstsOf = (id, fallback) => { const env = VOX[id]?.envelope; if (!env) return fallback; const out = [];
  env.forEach((v, i) => { if (v >= .45 && v >= (env[i - 1] ?? 0) && v >= (env[i + 1] ?? 0) && !(out.length && i / 48 - out[out.length - 1] < .12)) out.push(i / 48); }); return out.length ? out : fallback; };
const LAUGH_ID = 'k-laugh-4'; // (the sound agent, round 01 fix, A-04: the laugh's take, 1.77 s; the picture reads its length and envelope. `k-laugh`, 1.34 s, is kept and can go back)
const LAUGH_TAKE = VOX[LAUGH_ID] ?? { duration: 1.9 }, LAUGH_LEN = LAUGH_TAKE.duration, LAUGH_BURSTS = burstsOf(LAUGH_ID, [.2, .4, .6, .75, 1.0]);
const SHINY_P = phrasesOf('tusker-shiny', [[.06, .43], [1.1, 1.61], [1.88, 2.55]]), SHINY_W = E.SHINY + SHINY_P[SHINY_P.length - 1][0];

// no fade at either seam (film/README.md, "Making a movie clip by clip"; PLAN D1): a straight cut in from clip 3's
// wincing emperor and a straight cut out into chapter II's card over the summit (clip 5).
const story = { id: 'broken-blocks-1-clip04', title: '烽火之誓', englishTitle: 'The Oath',
  noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, duration: E.END, fps: FPS, posterTime: 26.9, lines: LINES, labels: [] };

// Sound as data (PLAN §6.7; ANNOTATED_COMMON.md §10), mixed by clips/sound.js. One row a cue. `meaningful`: a story
// sound for the 3-second rule. MIX and the soundtrack are the sound agent's: the rows marked `record` (a voice not yet
// recorded: PLAN §6.7, "To record") or `make` (a take to make) are left out of the builder's draft mix; the drafts on
// takes already recorded (the crumb, the shields) are the sound agent's to replace.
const S_ = Object.fromEntries(SHOTS.map((s, i) => [s.id, [s.at, SHOTS[i + 1]?.at ?? SHOTS.end]]));
export const SOUND = [
  // ---- music (STORY I.14 "the main theme, full"; the sound agent, 2026-12-04): low strings under each gift; nothing
  // through the crown gag (the comedy's timing); a march into the oath from the emperor's rise (a hide drum every 5/6 s
  // from E.RISE, its last two beats on the swords' strikes), the theme swelling on "Five banners", the cheer over it, and
  // the strings gone by the cut to the avenue (their last chord ends its release on S_.downAvenue[0])
  { kind: 'MUSIC', recipe: 'strings', gain: -6, bright: .6, chords: [[E.GIFT_A + .1, 5.6, ['D2', 'A2', 'F3']], [E.GIFT_G + .1, 5.6, ['Bb2', 'F3', 'D4']]], what: 'strings alone, low, under each gift' },
  { kind: 'MUSIC', recipe: 'strings', gain: -2, bright: 1, release: 1.2, chords: [[E.RISE[0], 2.5, ['F2', 'C3', 'A3'], ['C4', 'F4']], [E.FISTS - .05, 3.4, ['Bb2', 'F3', 'D4'], ['D4', 'F4', 'Bb4']], [E.RIDE + .03, 2.0, ['C3', 'G3', 'E4'], ['E4', 'G4', 'C5']], [E.CHEER - .35, S_.downAvenue[0] - 1.2 - (E.CHEER - .35), ['F2', 'C3', 'F3', 'A3'], ['F4', 'A4', 'C5']]], what: 'the main theme, full: the rise, the oath, the cheer; gone by the avenue' },
  { kind: 'MUSIC', recipe: 'pulse', gain: -4, drums: [...Array.from({ length: 9 }, (_, k) => E.RISE[0] + k * 5 / 6), ...E.STRIKES], what: 'a hide drum marching into the oath from the rise, its last two beats on the swords\' strikes' },
  // ---- ambience: the hall (still air, the court murmuring, from the first frame: clip 3's beds, so the cut is
  // straight); the avenue (wind, the banners) in I.15, the hall's cheer far behind
  { kind: 'AMBIENCE', recipe: 'wind', from: 0, to: S_.hallCheers[1], gain: -6, high: .8, what: 'the hall: still air under the canopy' },
  ...[2.3, 6.35].map(offset => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', take: 'sfx-court-murmur', from: 0, to: S_.hallCheers[1], offset, loopAt: 10.4, loopTo: 2.3, xf: .6, lp: 1200, gain: -19, dips: [[S_.emptyCushion[0], E.ATE, -8, .4]], what: 'the court murmuring in the open hall (clip 3\'s two layers)' })),
  { kind: 'AMBIENCE', recipe: 'wind', from: S_.downAvenue[0], to: E.END, gain: -5, high: 1, gust: .3, what: 'the avenue: a light wind' },
  { kind: 'AMBIENCE', recipe: 'takeTone', stem: 'amb', take: 'sfx-banners', at: S_.downAvenue[0], len: E.END - S_.downAvenue[0], offset: .4, fadeIn: .006, fade: .03, hp: 150, gain: -12, what: 'the banners snapping over the avenue' },
  // ---- the story sounds (meaningful; the sound agent, 2026-12-04). Each Seed Audio take is put with its first loud
  // sample on its event: `offset` is where that sample is in the take (soundMeasure.py --onsets), less 2 ms
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-water-drip-2', at: E.DROP[2], offset: .09 - .002, len: .33, fadeIn: .015, fade: .12, hp: 300, lp: 5000, gain: 0, pan: -.1, meaningful: true, what: 'a single drip into the puddle on the marble (STORY I.12): one liquid "plink", its attack rounded (A-03: 15 ms in, low-passed at 5 kHz) (Seed Audio, 10 of 10)' },
  // the crumb: its first contact on E.CRUMB[1] and the two bounces the picture gives it (crumbFrame: +0.17 s, +0.27 s),
  // the one tink three times, each smaller and a little higher (A-01)
  ...[[0, 4, 1], [.17, -2, 1.06], [.27, -6, 1.12]].map(([dt, gain, rate], k) => ({ kind: 'SFX', recipe: 'takeTone', take: 'sfx-gold-crumb', at: E.CRUMB[1] + dt, offset: .17 - .002, len: .17, rate, fadeIn: .002, fade: .06, hp: 1000, gain, pan: .15, meaningful: !k, what: ['the gold crumb lands on the marble: a tink', 'its first bounce', 'its second bounce'][k] + ' (Seed Audio, 10 of 10)' })),
  { kind: 'SFX', recipe: 'takeTone', take: 'sfx-gulp-4', at: E.GULP, offset: 0, len: .36, fadeIn: .002, fade: .08, hp: 180, gain: 11, pan: .2, meaningful: true, who: 'Tusker', what: 'a big wet comic gulp: a click, then a deep "glunk" falling in pitch (A-01; Seed Audio, 10 of 10)' },
  // swords on shields, two beats (E.STRIKES): each the take's knock laid seven times, +-15 ms, +-1 semitone, across the
  // hall, so that it is many swords on wood (A-02)
  ...E.STRIKES.flatMap((at, b) => [[0, 0, 0], [-.015, -1, -.75], [.011, .7, .7], [-.007, .35, -.4], [.006, -.5, .4], [.015, 1, -.15], [-.012, -.25, .85]].map(([dt, st, pan], k) => ({
    kind: 'SFX', recipe: 'takeTone', take: 'sfx-swords-shields-2', at: at + dt, offset: (b ? 1.04 : .14) - .002, len: b ? .5 : .4, rate: 2 ** (st / 12), fadeIn: .002, fade: b ? .3 : .2, hp: 150,
    gain: (b ? 1 : 0) - 7.5, pan, meaningful: !k, what: `swords struck on shields, beat ${b + 1} of 2: the take's ${b ? 'second' : 'first'} knock, layer ${k + 1} of 7` }))),
  { kind: 'VOICE', recipe: 'voice', id: LAUGH_ID, at: E.LAUGH, gain: 0, meaningful: true, who: 'Emperor Aurelian (Gemini Puck)', what: 'he bursts out laughing: "Ha! Ha-ha-ha-ha-ha!" (k-laugh-4, 1.77 s: its loudest burst on his rise)' },
  { kind: 'CROWD', recipe: 'crowdVoices', ids: ['court-laugh-1', 'court-laugh-2', 'court-laugh-3'], at: E.COURT_LAUGH + .2, spread: .3, gain: -1, meaningful: true, who: 'the court (Gemini Aoede, Umbriel, Despina)', what: 'laughter a beat after the emperor\'s, three voices twice each' },
  // the cheer: the audition's choice, Seed Audio's crowd in one prompt, two takes layered; from just before the cut to
  // the big view (A-02: the two strikes stand alone, and the hall answers them), then its tail far behind on the avenue
  // (low-passed, the ambience stem). (The picture's E.CHEER, 33.55, is the court's arms; the sound starts 0.4 s later)
  ...[['sfx-hall-cheer', .13, 0, 0, .1], ['sfx-hall-cheer-2', .06, .08, -3, -.25]].flatMap(([take, on, lag, gain, pan]) => [
    { kind: 'CROWD', recipe: 'takeTone', take, at: S_.hallCheers[0] - .05 + lag, offset: on - .002, len: S_.hallCheers[1] - (S_.hallCheers[0] - .05) - lag, fadeIn: .01, fade: .02, hp: 250, gain, pan, meaningful: true, who: 'the court and the Praetorians', what: 'a great cheer: "Hail! Hail the Emperor!" (Seed Audio, a crowd; 10 and 9 of 10)' },
    { kind: 'AMBIENCE', recipe: 'takeTone', stem: 'amb', take, at: S_.downAvenue[0], offset: on - .002 + S_.downAvenue[0] - (S_.hallCheers[0] - .05) - lag, len: 1.0, fade: .6, lp: 900, gain: gain + 2, pan, what: 'the cheer\'s tail, far behind the lords on the avenue' }]),
  // the bickering: the recordings' pauses left out (takeSplice on the voice), so the quarrel fits the avenue's 2.6 s;
  // George runs into the cut to chapter II and is cut off by it (the last piece ends on E.END, A-06); Tusker's "Still
  // hungry" ends 0.45 s before it
  { kind: 'VOICE', recipe: 'takeSplice', dir: 'audio', take: 'george-bicker-2', at: E.BICKER, pieces: [[.25, 1.76], [2.08, 3.21], [3.46, 3.46 + E.END - E.BICKER - (1.76 - .25 - .05) - (3.21 - 2.08 - .05)]], xf: .05, fadeIn: .01, fade: .015, gain: -2, pan: .25, meaningful: true, who: 'Old George (Gemini Schedar)', what: '"A whole crown, Tusker! A whole crown, you gr—", cut off by the cut (A-06; indistinct, under Tusker; no subtitle)' },
  { kind: 'VOICE', recipe: 'takeSplice', dir: 'audio', take: 'tusker-bicker-2', at: E.BICKER + .35, pieces: [[0, .33], [.72, 1.5], [2.3, 3.36]], xf: .05, fadeIn: .005, fade: .1, gain: -2, pan: -.25, meaningful: true, who: 'Tusker-Khan (Gemini Zubenelgenubi)', what: '"Hmph. Was shiny. ...Still hungry." (grunting back; no subtitle)' },
];

// ================================================================== the world (COMMON §1) and its light (PLAN §3.3)
const W = await K.buildWorld({ gameLand: true, places: ['citadel'] });
const { stage } = W, { scene } = stage;
stage.groundPlane.material.color.set(0x5d7a3e);
stage.camera.far = 700; stage.camera.updateProjectionMatrix();
K.applyLight(stage, K.LIGHT_I, 'hall');
const rig = createLookRig(stage, { default: 'natural' });
K.gameLook(stage); // (the game's sky, fog and shader passes: guideline 15; one shared call)

// ------------------------------------------------------------------ the set pieces (PLAN §3.8): clip 3's, as clip 3 left them
// the throne (I-190), its gold rougher as in clip 3's fix (F-12)
const THRONE = throne(scene); THRONE.position.set(29.5, DAIS, 2.0); THRONE.rotation.y = PI;
{ const rough = m => { if (!m?.isMeshStandardMaterial || m.roughness >= .62) return m; const c = m.clone(); c.roughness = .62; return c; };
  THRONE.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(rough) : rough(o.material); }); }
const SEAT_TOP = DAIS + .54;
// the banners over the avenue (I-196), for I.15
const BANNER_AT = [[25.45, 36.25], [33.55, 36.25], [25.45, 46.25], [33.55, 46.25], [25.45, 58.75], [33.55, 58.75], [25.45, 71.25], [33.55, 71.25]];
const BANNERS = BANNER_AT.map(([x, z]) => K.poleFlag(scene, 'citadel', [x, FLOOR, z], { yaw: 0, h: 6.5, w: 1.6 }));
// Florin's chest of gold (I-195), on the floor before him where clip 3 dropped it
const CHEST_L = .8, CHEST_H = .56, CHEST_D = .56;
const CHEST = await (async () => { const g = new T.Group(); scene.add(g);
  const [front, side, top] = await Promise.all(['chest_front.png', 'chest_side.png', 'chest_top.png'].map(blockTex));
  const box = new T.Mesh(new T.BoxGeometry(CHEST_L, CHEST_H, CHEST_D), [side, side, top, top, side, front].map(t => blockMaterial(t))); box.position.y = CHEST_H / 2; box.castShadow = box.receiveShadow = true; g.add(box);
  return g; })();
const CHEST_AT = V(29.95, FLOOR, 9.06), CHEST_YAW = NORTH + PI;
// Ignis's gift (I-191), laid flat on the tribute step at (29.5, 5.035, 6.6) in clip 3 and left there: built as clip 3 builds it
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
  for (const s of [-1, 1]) for (const [y, z, l] of [[.012, -.18, .26], [-.018, .02, .2], [.004, .2, .14]]) { const m = new T.Mesh(new T.BoxGeometry(.01, .024, l), vein); m.position.set(s * (half + .006), y, z); g.add(m); }
  g.position.set(29.5, STEP + .035, 6.6); g.rotation.set(0, -PI / 2, PI / 2, 'YXZ');
  return g; })();
// the herald's staff (I-193), stood on its foot by his right fist
const STAFF = new T.Group(); scene.add(STAFF); staff(STAFF, 0x2ee86a, '#d8b038');
const STAFF_FOOT = .37, STAFF_GRIP = 1.12;
// Aaron's silver tray (I-200) and George's velvet cushion (I-201): clip 3's, carried from the avenue on
// (B-15, 2026-12-04, the user: "the plate is too small and has no depth. The blue patch doesn't look like water": built
// once in common.js, silverTray, for clips 3 and 4: 0.76 x 0.56 m, a rim 6.5 cm high, two handles, the game's water (its
// own strip, rippling) and the game's ice. Was a plate 0.46 x 0.32 m with a blue patch on it)
const TRAY_KIT = await K.silverTray(scene, blockTex, { water: stage.filmWater }), TRAY = TRAY_KIT.group; // (B-63: its puddle the game's water)
// (PLAN D5: laid on the tribute step before him, west of Ignis's crossbow; B-15: 5 cm north, so the larger tray lies
// wholly on the step, whose edge is at z 7, and 5 cm east, square before him, so both arms reach it alike)
const TRAY_STEP = V(28.6, STEP + .002, 6.70);
const CUSHION = await (async () => { const g = new T.Group(); scene.add(g);
  const [wool, gold] = await Promise.all(['purple_wool.png', 'gold_block.png'].map(blockTex));
  g.add(new T.Mesh(new T.BoxGeometry(.42, .1, .42), blockMaterial(wool)));
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const tas = new T.Mesh(new T.BoxGeometry(.035, .07, .035), blockMaterial(gold)); tas.position.set(x * .2, -.07, z * .2); g.add(tas); }
  return g; })();
// the gold (STORY I.13 "A glint of gold shows between his tusks, and a crumb of gold falls and tinkles on the floor";
// INVENTIONS I-202): the game's gold nugget, twice: one between Tusker's tusks as he chews (the glint), one that falls
const nugget = async len => { const o = await createMinecraftSword(null, 'gold_nugget', { length: len, depth: .012 }); const g = new T.Group(); g.add(o);
  o.rotation.y += PI / 2; o.updateMatrixWorld(true); o.position.sub(new T.Box3().setFromObject(o).getCenter(V(0, 0, 0))); // (round 02: its face to the front (the item lies in its own y-z plane), its middle on the origin)
  o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); if (m.material.emissive) { m.material.emissive.set(0xffd040); m.material.emissiveIntensity = .15; } m.castShadow = false; } }); scene.add(g); return g; };
const GLINT = await nugget(.2), CRUMB = await nugget(.16); // (round 02, F-01: the icon 20 and 16 cm, the nugget in it about half that, so the gold is seen)
// the drop off the tray (STORY I.12 "A drop runs off the edge of the tray"; INVENTIONS I-203): a 2.2 cm drop of the
// tray's puddle blue, and four specks when it lands
const WATER = K.gameDropMaterial(); // (B-63, 2026-12-09: the game's drop, src/waterSplashes.js; was a hand-made blue)
const DROP = new T.Mesh(new T.BoxGeometry(.03, .04, .03), WATER); scene.add(DROP);
const SPECKS = Array.from({ length: 4 }, () => { const m = new T.Mesh(new T.BoxGeometry(.008, .006, .008), WATER); scene.add(m); return m; });

// ================================================================== the cast (PLAN §3.6; CONTINUITY §4): clip 3's, where clip 3 left them
const mf = (id, k, name) => K.makeFigure(id, k, { name });
const emperor = await mf('oldEmperor', null, 'oldEmperor'), vesper = await mf('vesper', null, 'vesper');
const bram = await mf('bram', null, 'bram'), herald = await mf('herald', null, 'herald');
const giggler = await mf('courtier', 3, 'courtier3');
const courtFront = [await mf('courtier', 2, 'courtier2'), await mf('courtier', 4, 'courtier4'), await mf('courtier', 5, 'courtier5')];
for (const f of courtFront) f.userData.offLens = true;
const ignis = await mf('ignis', null, 'ignis');
const xbowmen = [await mf('qinCrossbow', 0, 'qinCrossbow0'), await mf('qinCrossbow', 1, 'qinCrossbow1')];
const vira = await mf('vira', null, 'vira'), assassin = await mf('bogAssassin', null, 'assassin');
const florin = await mf('florin', null, 'florin');
const mariners = [await mf('qiMariner', 0, 'qiMariner0'), await mf('qiMariner', 1, 'qiMariner1')];
const aaron = await mf('aaron', null, 'aaron');
const george = await mf('george', null, 'george'), tusker = await mf('tusker', null, 'tusker');
const warden = await mf('jinWarden', 0, 'jinWarden0');
// what each holds (CONTINUITY 4.2, the c04 row): Ignis's own crossbow still set down; Vira's potion put away (PLAN D6);
// George's staff hidden (the cushion); the emperor's cup hidden (the sceptre); Florin's sceptre and nightcap and the
// mariners' spears hidden, as in clip 3
const hide = p => { if (p) p.visible = false; };
hide(george.props.staff); hide(ignis.props.crossbow); hide(vira.props.potion); hide(emperor.props.cup); hide(florin.props.sceptre); hide(florin.props.nightcap); for (const m of mariners) hide(m.props.spear);
// the sceptre held upright in the world whatever the arm does (as clip 3's potion): its turn as the carry gives it at rest
const SCEPTRE = emperor.props.sceptre;
if (SCEPTRE) SCEPTRE.userData.compact = false;
poseFigure(emperor, {}); emperor.updateMatrixWorld(true);
const SCEPTRE_Q0 = SCEPTRE ? SCEPTRE.getWorldQuaternion(new T.Quaternion()) : null, SCEPTRE_LQ0 = SCEPTRE ? SCEPTRE.quaternion.clone() : null;
const people = [emperor, vesper, bram, herald, giggler, ...courtFront, ignis, ...xbowmen, vira, assassin, florin, ...mariners, aaron, george, tusker, warden];

// ------------------------------------------------------------------ the copies (COMMON §3.5; INVENTIONS I-197, I-198, I-204, I-205)
// The Praetorians: clip 3's salute template down the avenue (I.15); six full figures in the hall, who strike their
// swords on their shields on "you ride to me!" (I-204)
const SALUTE_TPL = K.slimJoints(await K.makeFigure('guardSword', null, { faces: false, name: 'guardTemplate' })); // (2026-12-11: slimJoints, the knees' coplanar sides)
poseFigure(SALUTE_TPL, { ...A.reach(SALUTE_TPL, {}, { side: 'R', toward: [.1, .32, 1], extend: .42, blade: [0, 1, .06] }) }); SALUTE_TPL.updateMatrixWorld(true);
const GUARDS = [];
{ const skip = (x, z) => (x < 29 && ((z > 27.6 && z < 33) || (z > 63.6 && z < 69))) || (x > 29 && z > 49.6 && z < 55);
  for (let k = 0; k <= 20; k++) { const z = 24.25 + 2.5 * k; for (const [x, yaw] of [[25.55, EAST], [33.45, -EAST]]) if (!skip(x, z)) GUARDS.push({ key: `av${x < 29 ? 'W' : 'E'}${k}`, x, z, y: FLOOR, yaw, where: 'avenue' }); }
  for (const z of [16.2, 18.6]) for (const [x, yaw] of [[25.9, EAST], [33.1, -EAST]]) GUARDS.push({ key: `ai${x < 29 ? 'W' : 'E'}${z}`, x, z, y: FLOOR, yaw, where: 'hall' });
  for (const x of [25.45, 33.55]) GUARDS.push({ key: `th${x}`, x, z: 1.6, y: DAIS, yaw: SOUTH, where: 'hall' }); }
const HALL_GUARDS = [];
for (const g of GUARDS.filter(g => g.where === 'hall')) {
  const f = K.slimJoints(await K.makeFigure('guardSword', null, { faces: false, name: `praetorian_${g.key}` })); scene.add(f); // (2026-12-11: slimJoints, the hall guards' knee and pad planes, FLICKER at 33 s)
  const at = { x: g.x, z: g.z, y: g.y, yaw: g.yaw };
  // the salute (clip 3); the blade up high; the strike: the shield brought before the chest on the left forearm, the
  // blade's middle brought down flat across its top rim (I-204)
  const shield = A.reach(f, {}, { side: 'L', toward: [.3, -.1, 1], extend: .5 });
  f.userData.salute = { ...at, ...A.reach(f, {}, { side: 'R', toward: [.1, .32, 1], extend: .42, blade: [0, 1, .06] }) };
  f.userData.up = { ...at, ...shield, ...A.reach(f, {}, { side: 'R', toward: [.2, 1, .35], extend: .95, blade: [-.1, 1, .25] }) };
  f.userData.hit = { ...at, ...shield, ...A.reach(f, {}, { side: 'R', toward: [-.15, .05, 1], extend: .72, blade: [-1, .25, .45] }) };
  f.userData.key = g.key; poseFigure(f, f.userData.salute); f.updateMatrixWorld(true); HALL_GUARDS.push(f);
}
const GUARD_ARMY = SF.createSurfacedArmy(scene, createModelArmy, { n: GUARDS.length + 2, figures: [() => SALUTE_TPL], faceSets: { ...EXPRESSIONS }, expressions: [], weapon: null });
// The court (I-198): clip 3's two templates and its places, stepped back from Vira (it stays so: CONTINUITY 4.1);
// the kit's joy painted for the laugh and the cheer (I-205)
const COURT_TPL = [];
for (let k = 0; k < 2; k++) { const tpl = await K.makeFigure('courtier', k, { faces: false, name: `courtTemplate${k}` }); K.slimJoints(tpl); poseFigure(tpl, {}); tpl.updateMatrixWorld(true); COURT_TPL.push(tpl); } // (2026-12-11: slimJoints, the knees' coplanar sides)
const PM = { x: 29.5, z: 8.9 };
const COURT = [];
{ let i = 0; const add = (x, z, y, row, side) => COURT.push({ key: `ct${i}`, x, z, y, row, side, template: (i + (i >> 2)) % 2, seed: i++ });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) add(24.3 - r * 1.15 + .12 * Math.sin(c * 2.1 + r), 7.7 + c * 1.02 + .08 * Math.cos(c + r * 1.7), FLOOR, r, -1);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) add(34.75 + r * 1.15 + .12 * Math.sin(c * 1.7 + r), 8.4 + c * 1.02 + .08 * Math.cos(c * 1.3 + r), FLOOR, r, 1);
  add(23.55, 6.5, STEP, 0, -1); add(35.45, 6.5, STEP, 0, 1); add(34.55, 3.4, SIDE, 1, 1);
  for (const c of COURT) { const d = c.row === 0 ? .6 : .3, dx = c.x - PM.x, dz = c.z - PM.z, n = Math.hypot(dx, dz) || 1; c.x += dx / n * d; c.z += dz / n * d; } } // (stepped back in clip 3, C5)
courtFront.forEach((fig, k) => { COURT[13 + k].cast = fig; });
// (a copy paints only fierce, stern, fear and dead, and shock asked for: cineArmy FACE_OF; so the court's 'fierce' is painted
// with the kit's joy, for the laugh and the cheer (I-205), as clip 3 painted its 'stern' with a pleasant smile)
const COURT_FACES = { ...EXPRESSIONS, stern: { smile: .4, happy: .2, browY: -.25, eyeOpen: .95 }, fierce: EXPRESSIONS.joy };
const COURT_ARMY = SF.createSurfacedArmy(scene, createModelArmy, { n: COURT.length + 3, figures: COURT_TPL.map(t => () => t), faceSets: COURT_FACES, expressions: ['shock'], weapon: null });
for (const t of [SALUTE_TPL, ...COURT_TPL]) t.visible = false;

// ================================================================== the director, the bodies (PLAN §3.5, §3.6)
const D = await createDirector({ story, stage, cast: people, audioDir: 'cinema-broken-g4' });
K.keepHeldClear(stage, people); // (2026-12-11, HELD fix: what a figure holds is turned out of a floor, a step or a wall, common.js keepHeldClear)
const headOf = (fig, up = .32) => { fig.updateMatrixWorld(true); return fig.head.localToWorld(V(0, up, 0)); };
const fistOf = (fig, side = 'R') => fig['hand' + side].getWorldPosition(new T.Vector3());
const play = (fig, mark, p, t, extra) => { const r = A.resolve(fig, mark, p); D.act(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
const REST = A.POSES.restStand, HERO = A.POSES.heroStand;
const armR = (fig, base, toward, extend, blade = null) => A.reach(fig, base, { side: 'R', toward, extend, blade });
const armL = (fig, base, toward, extend, blade = null) => A.reach(fig, base, { side: 'L', toward, extend, blade });
const noArm = (p, side) => { const o = { ...p }; delete o['arm' + side]; delete o['elbow' + side]; delete o['wrist' + side]; return o; };
const noArms = p => noArm(noArm(p, 'R'), 'L');
const upper = p => { const { footL, footR, hips, x, z, yaw, ...rest } = p; return rest; };
const mk = (x, z, yaw) => ({ x, z, yaw });
const beat = (at, wind, hit, o = {}) => ({ at, wind, hit, anticipation: 7, top: 2, strike: 4, hold: 10, settle: 8, over: .03, give: .08, ...o });
const PARTS = ['torso', 'head', 'arm', 'fore', 'wrist'];
const at3 = (w, y, dy = 0) => V(w.x, y + dy, w.z);
const pk = (t0, pts, speed, o) => { const k = paced(t0, pts, speed, o); k[0][3] = { yaw: NORTH }; return k; };
const armMix = (a, b, k) => Object.fromEntries(Object.keys(b).map(key => [key, Array.isArray(b[key]) ? b[key].map((x, i) => lerp(a[key]?.[i] ?? x, x, k)) : lerp(a[key] ?? b[key], b[key], k)]));
const armsDown = (fig, p) => ({ ...armR(fig, p, [.12, -1, .1], .98), ...armL(fig, p, [-.12, -1, .1], .98) });
const downR = (fig, p) => armR(fig, p, [.12, -1, .1], .98), downL = (fig, p) => armL(fig, p, [-.12, -1, .1], .98);
/** a fist to the heart (STORY I.14; BODY_ACTING: an arm folded or straight): the reach from the shoulder to the left
 *  breast, a hand's breadth before it, measured on the figure posed at the origin (reach poses there too) */
function heartFist(fig, base, side = 'R') {
  const show = p => { const r = A.resolve(fig, { x: 0, z: 0, yaw: 0, y: 0 }, p); fig.poseFn(fig, { ...r, ...r.q, keepIn: true }); fig.updateMatrixWorld(true); };
  show({ ...base, ...A.reach(fig, base, { side, toward: [0, -1, 0], extend: 1 }) }); // the arm straight down: its whole length
  const S = fig['arm' + side].getWorldPosition(V(0, 0, 0)), len = S.distanceTo(fig['hand' + side].getWorldPosition(V(0, 0, 0))) || .6;
  const d = heartOf(fig).sub(S);
  return A.reach(fig, base, { side, toward: [d.x, d.y, -d.z], extend: clamp(d.length() / len, .25, .95) });
}
/** the left breast, a hand's breadth before the chest (the torso's own frame: its right +x, its front -z) */
function heartOf(fig) { fig.updateMatrixWorld(true); const s = fig.spec?.torso?.size ?? [.5, .72, .28]; return fig.torso.localToWorld(V(-.2 * s[0], .7 * s[1], -s[2] / 2 - .07)); }
/** round 02 (F-03): a fist to the heart as a beat: it leaves slowly (0.42 s before), its last 3 frames carry more than
 *  half its travel (the strike), and it lands on `land`; joltK: the chest's small jolt as it lands */
const fistK = (t, land) => { const u = clamp((t - land + .42) / .42); return u * u * u; };
const joltK = (t, land) => { const v = t - land; return v < 0 || v > .4 ? 0 : v < .06 ? v / .06 : 1 - smooth(.06, .4, v); };
/** a pulse: up over `rise` to `at`, held `hold`, down over `fall` */
const pulse = (t, at, rise, hold, fall) => t < at - rise || t > at + hold + fall ? 0 : t < at ? smooth(at - rise, at, t) : t < at + hold ? 1 : 1 - smooth(at + hold, at + hold + fall, t);

// ---- the marks (CONTINUITY 3.2 HALL; PLAN §3.5): clip 3's, and this clip's presenting marks
const ROW = { ignis: [25.7, 12.6], vira: [27.5, 12.6], florin: [29.4, 12.6], aaron: [31.3, 12.6], george: [33.1, 12.6], tusker: [34.8, 12.8] };
const XB_AT = [[24.9, 14.3], [26.5, 14.3]], ASSASSIN_AT = [28.2, 13.6], WARDEN_AT = [33.95, 14.3];
const EMPEROR = mk(29.5, 2.05, SOUTH), EM_UP = mk(29.5, 2.85, SOUTH), VESPER = mk(31.15, 2.1, 2.75), BRAM = mk(33.6, 7.9, 1.95), HERALD = mk(26.7, 7.85, -1.9);
const GIGGLER = mk(24.7, 5.5, yawFor(PM.x - 24.7, PM.z - 5.5) + .25);
const SEAT = { sit: true, seat: SEAT_TOP, y: DAIS };
const EMPEROR_EYES = V(29.5, SEAT_TOP + 1.0, 2.1);
// Aaron presents at the tribute step, west of the chest and the bent Florin (PLAN D3), and steps aside after laying his
// tray on the step; George presents where Florin did, by the chest, once the mariners have walked Florin back to the row;
// Tusker at his east side (PLAN D4)
const PM_A = { x: 28.6, z: 7.45 }, ASIDE = { x: 27.85, z: 8.7 }, PM_G = { x: 30.5, z: 8.3 }, TUSK = { x: 31.85, z: 8.65 };
const G_YAW = yawFor(29.5 - PM_G.x, 2.05 - PM_G.z), T_YAW = yawFor(29.5 - TUSK.x, 2.05 - TUSK.z), A_YAW = yawFor(29.5 - ASIDE.x, 2.05 - ASIDE.z);

// ---- Aaron (PLAN §5 A1-A5): he does not wait for the herald: up the floor past the mariners holding Florin, round the
// chest to the tribute step (1.8 m/s, a brisk walk); the tray swung out level on a straight right arm as he stops; after
// the drip he bends and lays it on the step before him (8.05-9.35, while B1 looks at George), and steps back aside,
// backwards, facing the throne
const AARON_ROUTE = route([...pk(E.WALK_A, [ROW.aaron, [31.2, 10.3], [30.6, 8.3], [PM_A.x, PM_A.z]], 1.8, { yaw: NORTH }),
  [E.ASIDE_A[0], PM_A.x, PM_A.z, { yaw: NORTH, back: true }], [E.ASIDE_A[1], ASIDE.x, ASIDE.z, { yaw: A_YAW }], [E.END, ASIDE.x, ASIDE.z, { yaw: A_YAW }]]);
const A0 = A.addPose(HERO, { headYaw: 0, headPitch: .02 });
const idleAaron = A.idle(91, { base: A0, energy: .05, kinds: ['adjust'] });
// (B-15, 2026-12-04) the tray in both fists by its two handles, the fists on it by IK (it was on his right forearm, and
// his fist and cuff went through it): carried level before his middle, folded about 90 degrees (as in clip 3); lifted
// out to the throne to his chest (OFFER_A), still folded (straight arms close on the tray's rim: a figure's forearm is
// 27 cm thick), tipped 4 degrees so its top is seen; laid flat on the step as he bends
// (LAY_A[0]-[2]: level, its water level, U-155); let go, the fists coming to his sides as he straightens (LAY_A[2]-[3])
// (placed from his shoulders as posed, common.js trayBefore: drop and fwd from the shoulders, so he is posed once
// without the fists on it, then again with them)
const TRAY_CARRY = { drop: .385, fwd: .5 }, TRAY_OFFER = { drop: .25, fwd: .62, tip: -.07 }, AARON_BEND = .45;
const AARON_DOWN = downR(aaron, A0), AARON_FIST = heartFist(aaron, A0);
function trayAt(t) {
  const offer = smooth(E.OFFER_A[0], E.OFFER_A[1], t), lay = smooth(E.LAY_A[0] + .1, E.LAY_A[2], t);
  const h = K.trayBefore(aaron, TRAY_KIT, { drop: lerp(TRAY_CARRY.drop, TRAY_OFFER.drop, offer), fwd: lerp(TRAY_CARRY.fwd, TRAY_OFFER.fwd, offer), tip: TRAY_OFFER.tip * offer });
  TRAY_KIT.update(t);
  if (!(lay > 0)) return h.ik;
  const turn = ((NORTH - h.yaw + 3 * PI) % (2 * PI)) - PI;
  // (level before it nears the step, and never under the step's top as he bends over it)
  TRAY.position.lerp(TRAY_STEP, lay); TRAY.position.y = Math.max(TRAY.position.y, TRAY_STEP.y);
  TRAY.rotation.set(TRAY_OFFER.tip * offer * (1 - smooth(E.LAY_A[0], E.LAY_A[1], t)), h.yaw + turn * lay, 0);
  return { ...TRAY_KIT.hands(h.right), ...K.TRAY_POLES };
}
function aaronFrame(t) {
  const w = AARON_ROUTE(t), p = upper(idleAaron(t)), bend = smooth(E.LAY_A[0], E.LAY_A[2], t) * (1 - smooth(E.LAY_A[2] + .05, E.LAY_A[3], t));
  const j = joltK(t, E.FIST_LAND[1]);
  const q = { ...noArms(p), lean: (p.lean ?? 0) + AARON_BEND * bend + .05 * j, headPitch: (p.headPitch ?? 0) - .25 * bend - .03 * j, y: FLOOR };
  if (t < E.LAY_A[2]) { D.act(aaron, w, t, q); D.act(aaron, w, t, { ...q, ...trayAt(t) }); }
  else {
    TRAY.visible = true; TRAY.position.copy(TRAY_STEP); TRAY.rotation.set(0, NORTH, 0); TRAY_KIT.update(t);
    if (t < E.LAY_A[3]) { // let go: the fists from the handles to where they hang, the elbows opening as he straightens
      D.act(aaron, w, t, { ...q, ...AARON_DOWN }); const u = smooth(E.LAY_A[2], E.LAY_A[3], t), hL = fistOf(aaron, 'L'), hR = fistOf(aaron, 'R'), g = TRAY_KIT.hands(rightOf(w.yaw));
      D.act(aaron, w, t, { ...q, ikL: g.ikL.lerp(hL, u), ikR: g.ikR.lerp(hR, u), ...K.TRAY_POLES }); }
    else D.act(aaron, w, t, { ...q, ...armMix(AARON_DOWN, AARON_FIST, fistK(t, E.FIST_LAND[1])) });
  }
  TRAY.updateMatrixWorld(true);
  dropFrame(t);
}
/** the drop (I-203): it swells on the tray's east edge, runs off, falls 1.3 m and lands on DROP[2] (the drip), four specks */
// (its west half: clear of Ignis's crossbow on the step; B-15: the rim's top on its far side, the throne's, which the
// tray held out is tipped down to, so the drop runs off there and falls onto the step, where the drip shot looks)
const TRAY_EDGE = V(-.22, TRAY_KIT.size.rim, -(TRAY_KIT.size.d / 2 + .004));
let DROP_P0 = null, DROP_LAND = STEP; // set after the hall can be posed (below): the edge at DROP[1]; the step's top or the floor under it
function dropFrame(t) {
  DROP.visible = t > E.DROP[0] && t < E.DROP[2]; for (const s of SPECKS) s.visible = false;
  if (!DROP_P0) return;
  if (DROP.visible) {
    if (t < E.DROP[1]) { const e = TRAY.localToWorld(TRAY_EDGE.clone()), g = smooth(E.DROP[0], E.DROP[1], t); DROP.position.set(e.x, e.y - .012 * g, e.z); DROP.scale.set(.4 + .6 * g, .3 + .9 * g, .4 + .6 * g); }
    else { const u = t - E.DROP[1], T0 = E.DROP[2] - E.DROP[1], g = 2 * (DROP_P0.y - DROP_LAND - .012) / (T0 * T0); DROP.position.set(DROP_P0.x + .03 * u, DROP_P0.y - .5 * g * u * u, DROP_P0.z); DROP.scale.set(.85, 1.25, .85); }
  }
  const u = t - E.DROP[2];
  if (u >= 0 && u < .2) SPECKS.forEach((s, i) => { const a = i * PI / 2 + .4; s.visible = true; s.position.set(DROP_P0.x + .036 + Math.cos(a) * u * .35, DROP_LAND + .01 + .05 * Math.sin(PI * u / .2), DROP_P0.z + Math.sin(a) * u * .35); });
}

// ---- George and Tusker (PLAN §5 B1-B7, C2): up from the row together (George 1.3 m/s, proud; Tusker a pace east of
// him); the cushion lifted on "forged by our finest smiths"; his eyes drop to it; he lowers it as he turns slowly to
// Tusker, who is chewing; the crumb; "Tusker." and the gulp; Tusker caught. Their fists to their hearts on "one oath!"
const G_TURNED = G_YAW - .9; // (toward Tusker, cheated to the lens north of them; his head turns the rest)
const GEORGE_ROUTE = route([...pk(E.WALK_G, [ROW.george, [32.0, 10.6], [PM_G.x, PM_G.z]], 1.3, { yaw: G_YAW }),
  [E.TURN_G, PM_G.x, PM_G.z, { yaw: G_YAW }], [E.TURN_G + .75, PM_G.x, PM_G.z, { yaw: G_TURNED }],
  [E.FISTS - .9, PM_G.x, PM_G.z, { yaw: G_TURNED }], [E.FISTS - .2, PM_G.x, PM_G.z, { yaw: G_YAW }], [E.END, PM_G.x, PM_G.z, { yaw: G_YAW }]], { turnTime: .7 });
const TUSKER_ROUTE = route([...pk(E.WALK_T, [ROW.tusker, [33.4, 10.8], [TUSK.x, TUSK.z]], 1.3, { yaw: T_YAW }),
  [E.NAME, TUSK.x, TUSK.z, { yaw: T_YAW }], [E.NAME + .5, TUSK.x, TUSK.z, { yaw: T_YAW + .3 }], [E.FISTS - .7, TUSK.x, TUSK.z, { yaw: T_YAW + .3 }],
  [E.FISTS - .1, TUSK.x, TUSK.z, { yaw: T_YAW }], [E.END, TUSK.x, TUSK.z, { yaw: T_YAW }]], { turnTime: .5 });
const G0 = A.addPose(REST, { headYaw: 0, headPitch: .08, lean: -.05, spine: -.04 }); // proud: the chin up, the chest out
const idleGeorge = A.idle(92, { base: G0, energy: .08, kinds: ['glance'] });
/** the cushion: at his belt in both fists; lifted out to present (to 1.45 m, 0.6 m before him: the arms nearly
 *  straight); lowered as he turns; from the fist to the heart in his left fist alone */
function cushionAt(w, t) {
  const up = smooth(E.LIFT_G - .3, E.LIFT_G + .15, t) * (1 - smooth(E.LOWER_G[0], E.LOWER_G[1], t));
  const one = fistK(t, E.FIST_LAND[0]), free = smooth(E.FIST_LAND[0] - .6, E.FIST_LAND[0] - .3, t), f = fwdOf(w.yaw), r = rightOf(w.yaw);
  const c = V(w.x, FLOOR + lerp(1.0, 1.45, up), w.z).addScaledVector(f, lerp(.36, .6, up)).addScaledVector(r, -.05 * free);
  CUSHION.visible = true; CUSHION.position.copy(c); CUSHION.rotation.set(0, w.yaw, 0); CUSHION.updateMatrixWorld(true);
  return { ikL: c.clone().addScaledVector(r, -.235), ikR: c.clone().addScaledVector(r, .235), one };
}
function georgeFrame(t) {
  const w = GEORGE_ROUTE(t), p = upper(idleGeorge(t)), c = cushionAt(w, t);
  // his eyes drop to the cushion (the head down) and come up slowly as he turns
  const look = smooth(E.LOOK_G - .1, E.LOOK_G + .25, t) * (1 - smooth(E.TURN_G + .2, E.TURN_G + .8, t));
  const j = joltK(t, E.FIST_LAND[0]);
  const q = { ...noArms(p), headPitch: (p.headPitch ?? 0) - .32 * look - .03 * j, lean: (p.lean ?? 0) + .04 * look + .05 * j, y: FLOOR, ikL: c.ikL, ikR: c.ikR };
  D.act(george, w, t, q);
  if (c.one > 0) { const h = heartOf(george); D.act(george, w, t, { ...q, ikR: c.ikR.lerp(h, c.one) }); }
}
const TK0 = A.addPose(HERO, { headYaw: .05, headPitch: .02 });
const idleTusker = A.idle(93, { base: TK0, energy: .1, kinds: ['glance', 'shiftFoot'] });
const TUSK_DOWN_L = downL(tusker, TK0), TUSK_FIST_L = heartFist(tusker, TK0, 'L');
const MOUTH = V(0, .01, -.37); // at his lips, under the snout, before the golden tusks (the piglin's head, its own frame: the box y 0..0.5, front z -0.25; the snout y .06-.26 out to z -0.35; the tusks x ±0.16-0.22, y .02-.18)
// round 02 (F-01): the chew a jaw-sized motion at 2.5 Hz, the head pitched +-.13 with a small roll, his mouth opening
// with it (`open`, 0..1)
const jawOf = t => { const chew = smooth(E.CHEW[0], E.CHEW[0] + .3, t) * (1 - smooth(E.CHEW[1] - .4, E.CHEW[1], t)), s = Math.sin(PI * 2.5 * (t - E.CHEW[0])) ** 2; return { chew, s, open: chew * s }; };
// round 02 (F-02): caught, acted by the body: a start on "Tusker." (the head up, the body back); the head lowered under
// the accusation; from 21.2 the head drops and turns aside, the back hunched; his free left hand rubs the back of his
// head through "was" (the take's phrases); on "shiny" his eyes and his head come up to George
const RUB = [E.SHINY + SHINY_P[Math.min(1, SHINY_P.length - 1)][0] - .15, SHINY_W - .1], HANG = 21.2;
const TUSK_KEYS = [[0, 'stern'], [E.CHEW[0], 'greedy'], [E.NAME - .1, 'surprised'], [E.GULP + .3, 'sheepish'], [E.LAUGH + .5, 'proud'], [26.6, 'stern'], [AT.downAvenue, 'sulk']];
const TUSK_FACE = expressionTrack(TUSK_KEYS, .12);
/** the painted face (when Tusker's face is not an acting one): the keys, the mouth opening with the chew, the eyes up on "shiny" */
function tuskerFace(t, open, up) {
  const e = { ...TUSK_FACE(t) };
  if (open > 0) { e.mouthOpen = Math.max(e.mouthOpen ?? 0, .1 + .65 * open); e.teeth = 1; }
  if (up > 0) { e.gazeY = lerp(e.gazeY ?? 0, -.45, up); e.gazeX = lerp(e.gazeX ?? 0, 0, up); }
  return e;
}
function tuskerFrame(t) {
  const w = TUSKER_ROUTE(t), p = upper(idleTusker(t)), { chew, s, open } = jawOf(t);
  const g = t - E.GULP, gulp = g > -.12 && g < .5 ? (g < .1 ? -smooth(-.12, .08, g) : -1 + 1.4 * smooth(.08, .3, g) - .4 * smooth(.3, .5, g)) : 0;
  const start = pulse(t, E.NAME + .12, .1, .12, .4), end = 1 - smooth(E.LAUGH + .1, E.LAUGH + .6, t);
  const caught = smooth(E.NAME + .3, E.NAME + .7, t) * (1 - smooth(HANG, HANG + .3, t));      // lowered under the accusation
  const hang = smooth(HANG, HANG + .35, t) * end, up = smooth(SHINY_W - .15, SHINY_W + .2, t) * end;
  const rub = smooth(RUB[0] - .25, RUB[0], t) * (1 - smooth(RUB[1], RUB[1] + .3, t));
  const fist = fistK(t, E.FIST_LAND[3]), j = joltK(t, E.FIST_LAND[3]);
  const q = { ...noArms(p), ...armMix(TUSK_DOWN_L, TUSK_FIST_L, fist), y: FLOOR,
    headPitch: (p.headPitch ?? 0) + .13 * chew * (2 * s - 1) + .16 * start - .14 * caught - .35 * hang * (1 - .55 * up) + .16 * gulp - .03 * j,
    headYaw: (p.headYaw ?? 0) - .25 * hang * (1 - .8 * up),
    headRoll: (p.headRoll ?? 0) + .04 * chew * Math.sin(2 * PI * 1.25 * t) + .07 * hang * (1 - up),
    lean: (p.lean ?? 0) - .07 * start + .06 * hang + .05 * j, spine: (p.spine ?? 0) + .1 * hang };
  D.act(tusker, w, t, q);
  tusker.updateMatrixWorld(true);
  if (rub > 0) { // his left hand at the back of his head, rubbing (4 Hz)
    const hand = fistOf(tusker, 'L'), head = tusker.head.localToWorld(V(-.26 + .03 * Math.sin(2 * PI * 4 * t), .5 + .03 * Math.cos(2 * PI * 4 * t), .08)); // (on the top of his head at its left back: seen over it from before him)
    D.act(tusker, w, t, { ...noArm(q, 'L'), ikL: hand.lerp(head, rub) }); tusker.updateMatrixWorld(true); }
  if (!has('tusker')) tusker.userData.faceOverride = tuskerFace(t, open, up);
  // the glint: the gold between his tusks as he chews, flashing as his jaw opens; gone with the crumb
  GLINT.visible = t > E.GLINT[0] - .5 && t < E.CRUMB[0];
  if (GLINT.visible) { const m = tusker.head.localToWorld(MOUTH.clone()); GLINT.position.copy(m).add(V(0, -.02 * open, 0)); GLINT.quaternion.copy(tusker.head.getWorldQuaternion(new T.Quaternion()));
    const flash = (t > E.GLINT[0] ? .5 + 1.8 * s : .15 + .4 * s) * Math.max(.3, chew);
    GLINT.traverse(o => { if (o.isMesh && o.material.emissive) o.material.emissiveIntensity = flash; }); GLINT.updateMatrixWorld(true); }
  crumbFrame(t, w);
}
/** the crumb (I-202): it slips from his lips on CRUMB[0] (0.12 s), drops straight down and lands on CRUMB[1] on a white
 *  square of the floor before him (CRUMB_LAND; round 02, F-10), a tinkle and two small bounces, and lies there to the end */
let CRUMB_P0 = null, CRUMB_LAND = null;
function crumbFrame(t, w) {
  CRUMB.visible = !!CRUMB_P0 && t >= E.CRUMB[0]; if (!CRUMB.visible) return;
  const SLIP = .12, T0 = E.CRUMB[1] - E.CRUMB[0] - SLIP, v = t - E.CRUMB[0], b = t - E.CRUMB[1];
  const top = CRUMB_P0.y - .05, g = 2 * (top - FLOOR - .01) / (T0 * T0), u = clamp(v - SLIP, 0, T0);
  const bounce = b < 0 ? 0 : b < .17 ? .045 * Math.sin(PI * b / .17) : b < .27 ? .015 * Math.sin(PI * (b - .17) / .1) : 0;
  const k = .85 * (u / T0) ** 2 + .15 * clamp(b / .27); // (a straight line down to the square: the drift goes as the fall; the bounces the rest)
  CRUMB.traverse(o => { if (o.isMesh && o.material.emissive) o.material.emissiveIntensity = b < 0 ? .9 : .35; }); // (it catches the light as it falls)
  CRUMB.position.set(lerp(CRUMB_P0.x, CRUMB_LAND.x, k), v < SLIP ? CRUMB_P0.y - .05 * smooth(0, SLIP, v) : Math.max(FLOOR + .01, top - .5 * g * u * u) + bounce, lerp(CRUMB_P0.z, CRUMB_LAND.z, k));
  CRUMB.rotation.set(b < 0 ? 2 * u : PI / 2, w.yaw + 1.5 * u, 0); CRUMB.updateMatrixWorld(true);
}

// ---- Florin (PLAN D13): held bent by his mariners at the chest, as clip 3 left them; on Aaron's first words they turn
// him round and walk him back, still bent, to his place in the row (0.45 m/s), and turn him to the throne again. His
// right hand at the small of his back; on "one oath!" it comes round to his heart, still bent
const FL_BENT = { lean: .68, crouch: .3, headPitch: -.26, spine: .16 };
const idleFlorin = A.idle(64, { base: A.addPose(REST, FL_BENT), energy: .06, kinds: ['glance'] });
const FL_HOME = [29.4, 12.25], [F0, F1, F2, F3] = E.FLORIN_OFF;
const FLORIN_ROUTE = route([[0, 29.95, 9.6, { yaw: NORTH }], [F0, 29.95, 9.6, { yaw: NORTH }], [F1, 29.95, 9.6, { yaw: SOUTH }],
  [F2, ...FL_HOME, { yaw: SOUTH }], [F3, ...FL_HOME, { yaw: NORTH }], [E.END, ...FL_HOME, { yaw: NORTH }]], { turnTime: .7 });
// the mariners: clip 3's holding places, then beside him (west and east, 0.62 m), facing his way
const MAR_START = [mk(29.3, 9.7, EAST), mk(30.4, 10.2, .6)];
const MAR_ROUTES = [-1, 1].map((sd, i) => { const m = MAR_START[i], x = FL_HOME[0] + .62 * sd;
  return route([[0, m.x, m.z, { yaw: m.yaw }], [F0, m.x, m.z, { yaw: m.yaw }], [F1, 29.95 + .62 * sd, 9.7, { yaw: SOUTH }], [F2, x, FL_HOME[1] + .1, { yaw: SOUTH }],
    [F3, x, FL_HOME[1] - .05, { yaw: NORTH }], [E.END, x, FL_HOME[1] - .05, { yaw: NORTH }]], { turnTime: .6 }); });
const MAR0 = A.addPose(REST, { lean: .08, headPitch: .02, headYaw: 0 });
const marIdle = mariners.map((m, i) => A.idle(70 + i, { base: MAR0, energy: .08, kinds: ['glance'] }));
const MAR_DOWN = mariners.map(m => ({ R: armR(m, MAR0, [.2, -1, .15], .95), L: armL(m, MAR0, [-.2, -1, .15], .95) }));
function florinFrame(t) {
  const w = FLORIN_ROUTE(t), p = upper(idleFlorin(t)), r = rightOf(w.yaw), f = fwdOf(w.yaw), breathe = .02 * Math.sin(t * 2.3);
  CHEST.visible = true; CHEST.position.copy(CHEST_AT); CHEST.rotation.set(0, CHEST_YAW, 0); CHEST.updateMatrixWorld(true);
  const end = CHEST_AT.clone().add(V(-(CHEST_L / 2 + .02), CHEST_H * .72, 0)); // the chest's west end (his left hand, as clip 3 left it)
  const back = at3(w, FLOOR, .84).addScaledVector(f, -.24).addScaledVector(r, .12); // the small of his back
  const hang = at3(w, FLOOR, .5).addScaledVector(f, .3).addScaledVector(r, -.28);   // his left hand hanging, bent over
  const q = { ...noArms(p), ...FL_BENT, lean: FL_BENT.lean + breathe, y: FLOOR, ikL: hang.lerp(end, 1 - smooth(F0 - .1, F0 + .4, t)), ikR: back };
  const fist = fistK(t, E.FIST_LAND[4]);
  D.act(florin, w, t, fist > 0 ? { ...q, ikR: back.clone().lerp(heartOf(florin), fist) } : q);
  florin.updateMatrixWorld(true);
  const FA = [florin.armL.localToWorld(V(0, -.22, 0)), florin.armR.localToWorld(V(0, -.22, 0))];
  mariners.forEach((m, i) => { const mw = MAR_ROUTES[i](t), pm = upper(marIdle[i](t)), toF = V(w.x - mw.x, 0, w.z - mw.z);
    const inner = rightOf(mw.yaw).dot(toF) > 0 ? 'R' : 'L', outer = inner === 'R' ? 'L' : 'R';
    const d = a => Math.hypot(a.x - mw.x, a.z - mw.z), grip = d(FA[0]) < d(FA[1]) ? FA[0] : FA[1];
    D.act(m, mw, t, { ...noArms(pm), ...MAR_DOWN[i][outer], [`ik${inner}`]: grip, y: FLOOR }); });
}

// ---- the herald (no knock: Aaron did not wait for him), his staff stood on the floor in his right fist
const H0 = A.addPose(REST, { headYaw: -.2, headPitch: .06, lean: -.03 });
const idleHerald = A.idle(21, { base: H0, energy: .08, kinds: ['glance'] });
function heraldFrame(t) {
  const f = fwdOf(HERALD.yaw), r = rightOf(HERALD.yaw), foot = V(HERALD.x, FLOOR, HERALD.z).addScaledVector(f, .3).addScaledVector(r, .4);
  STAFF.visible = true; STAFF.position.set(foot.x, FLOOR + STAFF_FOOT, foot.z); STAFF.rotation.set(0, HERALD.yaw, 0);
  play(herald, HERALD, noArm(idleHerald(t), 'R'), t, { y: FLOOR, ikR: V(foot.x, FLOOR + STAFF_GRIP, foot.z) });
}

// ---- the emperor and Vesper (PLAN §5 B8, C1, C6): seated, then the laugh (the head thrown back, the shoulders shaking);
// still laughing he rises (a cut on the action: from a crouch to standing 0.8 m before the throne, 25.70-26.45); the
// sceptre up on "Five banners" (lands 26.80), held high through the oath; a thrust on "you ride to me!"
const EM0 = A.addPose(REST, { headPitch: .02, headYaw: 0, lean: -.05, spine: -.02 });
const idleEmperor = A.idle(31, { base: EM0, energy: .2, kinds: ['glance', 'adjust'] });
// round 02 (F-06): the laugh as long as its take (LAUGH_LEN, the voice manifest), the head thrown back, the torso back;
// settled before the oath
const LAUGH_HOLD = Math.max(8, Math.min(Math.round((LAUGH_LEN - .45) * FPS), Math.round((E.OATH - E.LAUGH - .05) * FPS) - 27));
const emperorAct = A.act(emperor, { base: idleEmperor, parts: ['torso', 'head'], beats: [
  beat(E.LAUGH + .05, EM0, A.addPose(EM0, { lean: -.22, spine: -.1, headPitch: .34 }), { anticipation: 3, top: 0, strike: 4, hold: LAUGH_HOLD, settle: 14, then: idleEmperor }),
  beat(E.OATH + .2, EM0, A.addPose(EM0, { lean: -.08, spine: -.06, headPitch: .06 }), { anticipation: 6, strike: 6, hold: 160, settle: 12, then: idleEmperor }),
] });
const EM_CARRY = armR(emperor, EM0, [.15, -.35, 1], .45), EM_UP_R = armR(emperor, EM0, [.12, 1, .28], 1), EM_THRUST = armR(emperor, EM0, [.1, .9, .55], 1);
/** the shake: the take's own loudness (each burst a heave of the shoulders), or a fading shake when there is no take */
const laughShake = t => { const u = t - E.LAUGH; if (u <= 0 || u > LAUGH_LEN + .25) return 0;
  let e = 0; if (LAUGH_TAKE.envelope) for (let i = -5; i <= 2; i++) e = Math.max(e, LAUGH_TAKE.envelope[Math.floor(u * 48) + i] ?? 0); else e = 1 - smooth(LAUGH_LEN * .7, LAUGH_LEN, u);
  return Math.min(1, e * 1.25) * Math.abs(Math.sin(u * PI * 5.5)); };
/** the slaps: his free left hand up and down on his thigh on the take's second and fourth bursts (0.1 s down) */
const SLAPS = [LAUGH_BURSTS[1], LAUGH_BURSTS[3]].filter(b => b !== undefined && b < LAUGH_LEN).map(b => E.LAUGH + b);
const slapLift = t => { let v = 0; for (const s of SLAPS) v = Math.max(v, t < s ? smooth(s - .32, s - .1, t) * (1 - smooth(s - .1, s, t)) : t < s + .25 ? .15 * Math.sin(PI * (t - s) / .25) : 0); return v; };
const _q = new T.Quaternion(), _qy = new T.Quaternion(), _qp = new T.Quaternion();
function emperorFrame(t) {
  const p = emperorAct(t), sh = laughShake(t), shake = { lean: (p.lean ?? 0) - .08 * sh, headPitch: (p.headPitch ?? 0) + .08 * sh };
  if (SCEPTRE_LQ0) SCEPTRE.quaternion.copy(SCEPTRE_LQ0);
  if (t < E.RISE[0]) { const lift = slapLift(t), aL = p.armL ?? [0, 0];
    const slap = lift > 0 ? { armL: Array.isArray(aL) ? [aL[0] + .6 * lift, aL[1]] : aL + .6 * lift, elbowL: (p.elbowL ?? 0) + .8 * lift } : {};
    play(emperor, EMPEROR, { ...noArm(p, 'R'), ...shake, ...slap }, t, SEAT); return; }
  const u = smooth(E.RISE[0], E.RISE[1], t), up = smooth(E.SCEPTRE - .38, E.SCEPTRE, t);
  const thrust = smooth(E.RIDE + .1, E.RIDE + .4, t) * (1 - smooth(E.RIDE + .9, E.RIDE + 1.5, t)), cheer = t > E.CHEER ? .5 + .5 * Math.sin((t - E.CHEER) * 7) : 0;
  const mark = mk(29.5, lerp(2.35, EM_UP.z, u), SOUTH);
  const arm = armMix(armMix(EM_CARRY, EM_UP_R, up), EM_THRUST, Math.max(thrust, .6 * cheer));
  play(emperor, mark, { ...noArm(p, 'R'), ...arm, ...shake, crouch: lerp(.5, 0, u), lean: shake.lean + lerp(.38, 0, u) }, t, { y: DAIS });
  if (SCEPTRE && SCEPTRE_Q0) { emperor.updateMatrixWorld(true); _qy.setFromAxisAngle(V(0, 1, 0), SOUTH); _q.copy(_qy).multiply(SCEPTRE_Q0); SCEPTRE.parent.getWorldQuaternion(_qp); SCEPTRE.quaternion.copy(_qp.invert().multiply(_q)); SCEPTRE.updateMatrixWorld(true); }
}
const VE0 = A.addPose(REST, { headYaw: .25, headPitch: .02, lean: .04, twist: .1 });
const idleVesper = A.idle(33, { base: VE0, energy: .06, kinds: ['glance'] });
function thronesFrame(t) { emperorFrame(t); play(vesper, VESPER, noArm(idleVesper(t), 'R'), t, { y: DAIS }); }

// ---- Bram at the foot of the dais (PLAN §5 C4): still, his sword and shield in their carry; he sees Ignis's slow fist,
// and something tightens: a breath in, the chin down a little, the eyes staying on Ignis
const BR0 = A.addPose(HERO, { headYaw: .1, headPitch: 0, twist: .05 });
const idleBram = A.idle(51, { base: BR0, energy: .05, kinds: ['adjust'] });
const bramAct = A.act(bram, { base: idleBram, parts: ['torso', 'head'], beats: [
  beat(E.BRAM_SEE + .35, BR0, A.addPose(BR0, { lean: -.05, headPitch: -.07, spine: -.04 }), { anticipation: 6, top: 2, strike: 8, hold: 40, settle: 14, then: idleBram }),
] });
// the giggler on the west step and the three cast courtiers in the east block's front row (stepped back, as clip 3
// left them): their heads on whoever the hall watches; the laugh (24.40: the shoulders shaking, the head back); the
// cheer (33.55: both arms up)
const GG0 = A.addPose(REST, { headYaw: 0, headPitch: .04 });
const idleGiggler = A.idle(81, { base: GG0, energy: .12, kinds: ['glance'] });
const CHEER_UP = fig => ({ ...armR(fig, REST, [.25, 1, .3], 1), ...armL(fig, REST, [-.25, 1, .3], 1) });
const GG_CHEER = CHEER_UP(giggler), GG_DOWN = armsDown(giggler, GG0);
const courtShake = (t, k = 0) => { const u = t - E.COURT_LAUGH - .07 * k; return u > 0 && u < 2.2 ? Math.abs(Math.sin(u * PI * 5 + k)) * (1 - smooth(1.5, 2.2, u)) : 0; };
const cheerK = (t, k = 0) => smooth(E.CHEER + .05 * k, E.CHEER + .35 + .05 * k, t);
const CF = courtFront.map((fig, k) => {
  const c = COURT[13 + k], yaw = yawFor(PM.x - c.x, PM.z + .6 - c.z), base = A.addPose(REST, { headPitch: .03, headYaw: 0, lean: -.01 * k });
  return { fig, mark: mk(c.x, c.z, yaw), idle: A.idle(301 + k, { base, energy: .1, kinds: ['glance'] }), up: CHEER_UP(fig), down: armsDown(fig, REST) };
});
function courtFiguresFrame(t) {
  play(bram, BRAM, noArms(bramAct(t)), t, { y: FLOOR });
  const gp = idleGiggler(t), gs = courtShake(t, 2), gc = cheerK(t, 1);
  play(giggler, GIGGLER, { ...gp, lean: (gp.lean ?? 0) - .07 * gs, headPitch: (gp.headPitch ?? 0) + .08 * gs, ...(gc > 0 ? armMix(GG_DOWN, GG_CHEER, gc) : {}) }, t, { y: SIDE });
  CF.forEach(({ fig, mark, idle, up, down }, k) => { const p = idle(t), s = courtShake(t, k), c = cheerK(t, k);
    play(fig, mark, { ...p, lean: (p.lean ?? 0) - .06 * s, headPitch: (p.headPitch ?? 0) + .07 * s, ...(c > 0 ? armMix(down, up, c) : {}) }, t, { y: FLOOR }); });
}

// ---- the row: Ignis and Vira back in it since clip 3, their people behind them; the warden (PLAN §5 C2, C3). Ignis's
// fist comes to his heart last and slowly (29.65-30.25), his eyes on the emperor; Vira's on "one oath!"
const I0 = A.addPose(HERO, { headYaw: 0, headPitch: .02, twist: .05, lean: .02 });
const idleIgnis = A.idle(11, { base: I0, energy: .06, kinds: ['adjust'] });
const IGNIS_DOWN = armsDown(ignis, I0), IGNIS_FIST = heartFist(ignis, I0);
const VR0 = A.addPose(REST, { headYaw: 0, headPitch: .04, twist: .05 });
const idleVira = A.idle(41, { base: VR0, energy: .07, kinds: ['glance'] });
const VIRA_DOWN = downR(vira, VR0), VIRA_FIST = heartFist(vira, VR0);
const idleAssassin = A.idle(43, { base: A.addPose(REST, { lean: .02, headPitch: .02, headYaw: -.1 }), energy: .03, kinds: ['adjust'] });
const STANDERS = [
  [warden, mk(...WARDEN_AT, NORTH), A.idle(94, { base: REST, energy: .05, kinds: ['adjust'] }), 'R'],
  [xbowmen[0], mk(...XB_AT[0], NORTH), A.idle(95, { base: REST, energy: .04, kinds: ['adjust'] }), 'R'],
  [xbowmen[1], mk(...XB_AT[1], NORTH), A.idle(96, { base: REST, energy: .04, kinds: ['adjust'] }), 'R'],
  [assassin, mk(...ASSASSIN_AT, -.3), idleAssassin, 'both'],
];
function rowFrame(t) {
  const ik = smooth(E.IGNIS_FIST - .6, E.IGNIS_FIST, t), pi = upper(idleIgnis(t));
  play(ignis, mk(...ROW.ignis, yawFor(29.5 - ROW.ignis[0], 2.05 - ROW.ignis[1]) * .6), { ...noArms(pi), ...armMix(IGNIS_DOWN, IGNIS_FIST, ik * ik) }, t, { y: FLOOR });
  const pv = upper(idleVira(t));
  play(vira, mk(...ROW.vira, NORTH), { ...noArms(pv), ...noArm({}, 'L'), ...armMix(VIRA_DOWN, VIRA_FIST, smooth(E.FISTS + .05 - .25, E.FISTS + .05, t)) }, t, { y: FLOOR });
  for (const [fig, mark, idle, side] of STANDERS) play(fig, mark, side === 'both' ? noArms(idle(t)) : noArm(idle(t), side), t, { y: FLOOR });
}

// ---- the Praetorians in the hall (PLAN §5 C5, C6; I-204): the salute; on "you ride to me!" the blade up (32.45-32.80),
// struck flat on the shield's rim on 33.22 and again on 33.64, then up with the cheer
const keyed = (fig, keys) => t => { let i = keys.findIndex(k => k[0] > t); if (i < 0) return keys[keys.length - 1][1]; if (i === 0) return keys[0][1];
  const [t0, p0] = keys[i - 1], [t1, p1] = keys[i], u = (t - t0) / (t1 - t0); return A.blendPose(p0, p1, u * u * (3 - 2 * u), fig); };
const [S1, S2] = E.STRIKES;
for (const f of HALL_GUARDS) { const { salute: s, up: u, hit: h } = f.userData, d = f.userData.key.endsWith('16.2') ? .03 : 0; // (the two in a pair a frame apart)
  f.userData.strike = keyed(f, [[E.RAISE_S + d, s], [E.RAISE_S + .35 + d, u], [S1 - .14 + d, u], [S1 + d, h], [S1 + .1 + d, h], [S2 - .14 + d, u], [S2 + d, h], [S2 + .16 + d, h], [S2 + .5 + d, u]]); }
function guardsFrame(t) {
  HALL_GUARDS.forEach((f, i) => { const b = t > S2 + .5 ? .5 + .5 * Math.sin((t - S2) * 6 + i) : 0;
    poseFigure(f, { ...(t < E.RAISE_S ? f.userData.salute : f.userData.strike(t)), ...(b ? { lean: -.03 * b } : {}), breathe: t + 1.7 * i }); f.visible = true; });
}

// ---- the court's copies, frame by frame (I-198, I-205): their heads on whoever the hall watches; laughing with the
// emperor; cheering with both arms up
const lookTarget = t => t < E.STOP_A ? at3(AARON_ROUTE(t), FLOOR, 1.7) : t < E.DROP[2] + .2 ? TRAY.position.clone() : t < E.TURN_G ? at3(GEORGE_ROUTE(t), FLOOR, 1.6)
  : t < E.LAUGH ? V(TUSK.x, FLOOR + 2.0, TUSK.z) : V(29.5, DAIS + 1.6, 2.6);
function courtList(t, cam, big = false) {
  const look = lookTarget(t);
  return K.offLens(COURT.filter(c => !c.cast || big).map(c => { // (the big view: the cast courtiers drawn as copies too)
    const yaw = yawFor(PM.x - c.x, PM.z + .6 - c.z), want = yawFor(look.x - c.x, look.z - c.z);
    const hy = clamp(Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw)), -.6, .6), b = Math.sin(t * (.9 + .2 * (c.seed % 3)) + c.seed);
    const s = courtShake(t, c.seed % 4), ch = cheerK(t, c.seed % 5), pump = ch * Math.sin((t - E.CHEER) * 7 + c.seed);
    return { key: c.key, x: c.x, z: c.z, y: c.y, yaw, tall: .96 + .06 * ((c.seed * 7) % 5) / 4, phase: 0, stride: 0, lean: .02 * b - .08 * s - .04 * ch, headYaw: hy + .05 * b, headPitch: .02 * b + .1 * s + .1 * ch,
      armR: lerp(.06 + .03 * b, 2.75 + .15 * pump, ch), elbowR: lerp(.3, .15, ch), armL: lerp(.06 - .03 * b, (c.seed % 2 ? 2.6 : .4) - .15 * pump, ch), elbowL: .3, template: c.template,
      expr: s > .2 || ch > .3 ? 'fierce' : (c.seed % 3 ? 'curious' : 'happy') }; // ('fierce' is the court's joy, above)
  }), cam, 1.2);
}
function guardList(t, where, cam) {
  return K.offLens(GUARDS.filter(g => g.where === where).map((g, i) => { const b = Math.sin(t * 1.1 + i * 1.7);
    return { key: g.key, x: g.x, z: g.z, y: g.y, yaw: g.yaw, tall: 1 + .02 * Math.sin(i * 3.1), phase: 0, stride: 0, lean: .005 * b, headYaw: .02 * b, headPitch: 0, armR: .006 * b, armRy: 0, armRz: 0, elbowR: 0, armL: 0, elbowL: 0, template: 0, expr: 'stern' }; }), cam, 1.2);
}

// ---- I.15: down the avenue in the noon sun (PLAN §5 D1): the lords walking south at 1.3 m/s, George and Tusker in front
// still at it (George's head on Tusker, his right hand jabbing at him, the empty cushion in his left; Tusker's snout
// jerking back at him), Aaron, Ignis and Vira a pace behind, their people behind them. Florin and his mariners are not
// in it (STORY I.15: his hand to his back cut)
const LEAD_Z = t => 30.0 + 1.3 * (t - AT.downAvenue);
const OUT = { tusker: [-.75, -.1], george: [.65, 0], aaron: [-2.45, -1.75], ignis: [.05, -1.9], vira: [1.95, -1.75], assassin: [2.25, -3.45], qinCrossbow0: [-1.0, -3.6], qinCrossbow1: [.15, -3.75], jinWarden0: [1.2, -3.2] };
const OUT_FIGS = { tusker, george, aaron, ignis, vira, assassin, qinCrossbow0: xbowmen[0], qinCrossbow1: xbowmen[1], jinWarden0: warden };
const AVENUE = Object.fromEntries(Object.entries(OUT).map(([n, [dx, dz]]) => [n, route([[33, 29.65 + dx, LEAD_Z(33) + dz], [40, 29.65 + dx, LEAD_Z(40) + dz]])]));
const avIdle = Object.fromEntries(Object.keys(OUT).map((n, i) => [n, A.idle(200 + i, { base: A.addPose(REST, { headYaw: 0, headPitch: .02 }), energy: .05, kinds: ['glance'] })]));
// round 02 (F-04): each jab a beat (the hand drawn back, a 3-frame strike toward Tusker's shoulder, held, let fall); his
// head cheated to the lens (his eyes on Tusker: the bickering's `to`, below); Tusker's snout jerking back from each jab
// (0.2 rad in 3 frames); Aaron and Vira in the gaps, so that five faces read
const G_POINT = armR(george, REST, [1, .22, .3], .95), G_HANG = downR(george, REST), G_BACK = armR(george, REST, [.3, -.2, .5], .55);
const jab = t => { let v = 0, back = 0; for (const a of E.JABS) { v = Math.max(v, t < a ? (t > a - .1 ? ((t - a + .1) / .1) ** 2 : 0) : 1 - smooth(a + .22, a + .55, t)); back = Math.max(back, pulse(t, a - .1, .15, 0, .1)); } return { v, back }; };
const jerk = t => { let v = 0; for (const a of E.JABS) v = Math.max(v, pulse(t, a + .1, .1, .12, .35)); return v; };
function avenueFrame(t) {
  for (const [n, fig] of Object.entries(OUT_FIGS)) {
    const w = AVENUE[n](t), p = upper(avIdle[n](t));
    if (fig === george) { const f = fwdOf(w.yaw), r = rightOf(w.yaw), c = V(w.x, FLOOR + .98, w.z).addScaledVector(f, .33).addScaledVector(r, -.05);
      CUSHION.visible = true; CUSHION.position.copy(c); CUSHION.rotation.set(0, w.yaw, 0); CUSHION.updateMatrixWorld(true);
      const jb = jab(t); D.act(fig, w, t, { ...noArms(p), ikL: c.clone().addScaledVector(r, -.235), ...armMix(armMix(G_HANG, G_BACK, jb.back), G_POINT, jb.v), headYaw: .04 * Math.sin(t * 3), lean: (p.lean ?? 0) + .04 * jb.v, y: FLOOR }); }
    else if (fig === tusker) { const k = jerk(t); tusker.userData.faceOverride = null; D.act(fig, w, t, { ...noArm(p, 'L'), ...TUSK_DOWN_L, headYaw: .3 - .22 * k, headPitch: .02 + .12 * k, lean: (p.lean ?? 0) - .03 * k, y: FLOOR }); }
    else if (fig === ignis) D.act(fig, w, t, { ...noArms(p), ...IGNIS_DOWN, y: FLOOR });
    else if (fig === vira) D.act(fig, w, t, { ...noArms(p), ...noArm({}, 'L'), ...VIRA_DOWN, y: FLOOR });
    else if (fig === aaron) D.act(fig, w, t, { ...noArms(p), ...AARON_DOWN, y: FLOOR });
    else D.act(fig, w, t, { ...noArm(p, fig === assassin ? 'L' : 'R'), y: FLOOR });
  }
  for (const b of BANNERS) b.userData.update(t, 1.2);
}

// ---- faces (PLAN §3.7, §6.4): the acting faces by faceScript; the painted ones (Ignis, Vira, Tusker, the assassin) by
// expression keys. Lords stern or in character, never cute (N-02)
const acting = Object.fromEntries(people.filter(f => f.userData.actingLook).map(f => [f.name, f]));
const has = n => !!acting[n];
const at = (x, y, z) => () => V(x, y, z);
const routeAt = (r, dy = 1.7) => () => { const w = r(clockT); return V(w.x, FLOOR + dy, w.z); };
const trayLook = () => TRAY.position.clone(), cushionLook = () => CUSHION.position.clone(), tuskerHead = () => headOf(tusker, .15), emperorHead = () => headOf(emperor, .2);
let clockT = 0; // the frame's time, for looks that follow a walker
/** every hall figure posed as at film time t (frameFor reads the pose a body is in now) */
function poseHallAt(t) { clockT = t; thronesFrame(t); heraldFrame(t); courtFiguresFrame(t); rowFrame(t); florinFrame(t); aaronFrame(t); georgeFrame(t); tuskerFrame(t);
  for (const a of people) a.updateMatrixWorld(true); }
// the drop's and the crumb's start points, read once from the hall posed at their times (scrub-safe)
poseHallAt(E.DROP[1]); DROP_P0 = TRAY.localToWorld(TRAY_EDGE.clone()); DROP_LAND = DROP_P0.z < 7 ? STEP : FLOOR;
poseHallAt(E.CRUMB[0]); CRUMB_P0 = tusker.head.localToWorld(MOUTH.clone()).add(V(0, -.04, 0));
// (round 02, F-10: the crumb lands on a white square of the checker floor before him, clear of the yellow stripe)
CRUMB_LAND = V(32.2, FLOOR, 7.8); // (the smooth quartz square x 32, z 7, 0.65 m before his mouth: the polished andesite and the yellow wool under him are not)
const LAUGH_FACE = { ...FACE_EMOTIONS.joy, lidU: .62, lidL: .45, mouthOpen: .72, headRoll: 0, headPitch: .12 };
const beats = [
  ...(has('oldEmperor') ? [
    { t: 0, who: 'oldEmperor', emotion: 'doubt', amount: .45, look: routeAt(AARON_ROUTE) }, { t: 2.2, who: 'oldEmperor', emotion: 'smile', amount: .35, look: trayLook },
    { t: 5.45, who: 'oldEmperor', emotion: 'doubt', amount: .6, look: trayLook }, { t: 8.3, who: 'oldEmperor', emotion: 'smile', amount: .45, look: routeAt(GEORGE_ROUTE) },
    { t: 12.4, who: 'oldEmperor', emotion: 'joy', amount: .45, look: cushionLook }, { t: 13.7, who: 'oldEmperor', emotion: 'surprise', amount: .55, look: cushionLook },
    { t: 15.9, who: 'oldEmperor', emotion: 'surprise', amount: .45, look: tuskerHead }, { t: 19.0, who: 'oldEmperor', emotion: 'smile', amount: .5, look: tuskerHead },
    // (round 02, F-06: the laugh's face from the take's start, the eyes squeezed, the mouth wide; the head thrown back,
    // looking up; then back to Tusker, still laughing)
    { t: E.LAUGH, who: 'oldEmperor', emotion: LAUGH_FACE, amount: 1, look: at(29.5, SEAT_TOP + 3.4, 7.5) }, { t: E.LAUGH + .6 * LAUGH_LEN, who: 'oldEmperor', emotion: LAUGH_FACE, amount: .9, look: tuskerHead },
    { t: Math.max(26.2, Math.min(E.OATH - .3, E.LAUGH + LAUGH_LEN + .1)), who: 'oldEmperor', emotion: 'joy', amount: .75, look: at(29.5, 6.2, 11) },
    { t: 33.6, who: 'oldEmperor', emotion: 'joy', amount: .9, look: at(29.5, 6.0, 13) },
  ] : []),
  ...(has('vesper') ? [{ t: 0, who: 'vesper', emotion: 'smile', amount: .3, look: at(29.5, 5.8, 9) }, { t: 13.8, who: 'vesper', emotion: 'doubt', amount: .3, look: cushionLook }, { t: 24.4, who: 'vesper', emotion: 'smile', amount: .55, look: emperorHead }, { t: 27.0, who: 'vesper', emotion: 'smile', amount: .35, look: at(29.5, 5.8, 10) }] : []),
  ...(has('bram') ? [
    { t: 0, who: 'bram', emotion: 'resolve', amount: .65, look: routeAt(AARON_ROUTE) }, { t: 8.5, who: 'bram', emotion: 'resolve', amount: .6, look: routeAt(GEORGE_ROUTE) },
    { t: 16.3, who: 'bram', emotion: 'contempt', amount: .4, look: tuskerHead }, { t: 26.8, who: 'bram', emotion: 'resolve', amount: .7, look: emperorHead },
    { t: E.BRAM_SEE, who: 'bram', emotion: 'notice', amount: .55, look: () => headOf(ignis, .1) }, { t: E.BRAM_SEE + .4, who: 'bram', emotion: 'doubt', amount: .65, look: () => headOf(ignis, .1) },
    { t: 33.3, who: 'bram', emotion: 'resolve', amount: .75, look: emperorHead },
  ] : []),
  ...(has('herald') ? [{ t: 0, who: 'herald', emotion: 'surprise', amount: .4, look: routeAt(AARON_ROUTE) }, { t: 2.0, who: 'herald', emotion: 'contempt', amount: .35, look: routeAt(AARON_ROUTE) }, { t: E.COURT_LAUGH, who: 'herald', emotion: 'joy', amount: .6, look: emperorHead }, { t: 26.8, who: 'herald', emotion: 'resolve', amount: .6, look: emperorHead }] : []),
  ...['courtier3', ...courtFront.map(f => f.name)].filter(has).flatMap((who, k) => [
    { t: 0, who, emotion: 'listening', amount: .4, look: routeAt(AARON_ROUTE) }, { t: 4.15 + .06 * k, who, emotion: 'doubt', amount: .55, look: trayLook },
    { t: 8.4 + .2 * k, who, emotion: 'smile', amount: .35, look: routeAt(GEORGE_ROUTE) }, { t: 14.1 + .1 * k, who, emotion: 'surprise', amount: .5, look: cushionLook },
    { t: 16.0 + .15 * k, who, emotion: 'notice', amount: .5, look: tuskerHead }, { t: E.COURT_LAUGH + .07 * k, who, emotion: 'joy', amount: .9, look: tuskerHead },
    { t: 26.6, who, emotion: 'smile', amount: .5, look: emperorHead }, { t: E.CHEER + .05 * k, who, emotion: 'joy', amount: .95, look: emperorHead },
  ]),
  ...(has('aaron') ? [{ t: 0, who: 'aaron', emotion: 'resolve', amount: .4, look: at(29.5, 8.4, 2.4) }, { t: 4.25, who: 'aaron', emotion: 'neutral', amount: .5, look: emperorHead }, { t: 7.5, who: 'aaron', emotion: 'calm', amount: .3, look: emperorHead },
    { t: 16.3, who: 'aaron', emotion: 'calm', amount: .2, look: tuskerHead }, { t: 26.8, who: 'aaron', emotion: 'resolve', amount: .6, look: emperorHead },
    { t: AT.downAvenue, who: 'aaron', emotion: 'calm', amount: .3, look: at(29.2, 5.7, 90), snap: true }] : []),
  ...(has('george') ? [{ t: 0, who: 'george', emotion: 'smile', amount: .25, look: routeAt(AARON_ROUTE) }, { t: 7.7, who: 'george', emotion: 'smile', amount: .45, look: emperorHead },
    { t: E.LOOK_G - .05, who: 'george', emotion: 'doubt', amount: .7, look: cushionLook }, { t: E.TURN_G, who: 'george', emotion: 'surprise', amount: .45, look: tuskerHead },
    { t: E.CRUMB[1], who: 'george', emotion: 'contempt', amount: .55, look: tuskerHead }, { t: E.LAUGH + .3, who: 'george', emotion: 'contempt', amount: .45, look: tuskerHead },
    { t: 26.8, who: 'george', emotion: 'resolve', amount: .6, look: emperorHead }, { t: 33.6, who: 'george', emotion: 'smile', amount: .35, look: emperorHead }] : []),
  ...(has('florin') ? [{ t: 0, who: 'florin', emotion: 'pain', amount: .75, look: at(29.95, 4.2, 8.6) }, { t: 9.0, who: 'florin', emotion: 'pain', amount: .55, look: at(29.95, 4.2, 8.6) }, { t: E.FISTS, who: 'florin', emotion: 'pain', amount: .7, look: emperorHead }] : []),
  ...['qiMariner0', 'qiMariner1'].filter(has).flatMap(who => [{ t: 0, who, emotion: 'alarm', amount: .55, look: () => headOf(florin, 0) }, { t: 3.0, who, emotion: 'doubt', amount: .45, look: () => headOf(florin, 0) }, { t: E.COURT_LAUGH + .2, who, emotion: 'smile', amount: .35, look: emperorHead }]),
  ...['jinWarden0', 'qinCrossbow0', 'qinCrossbow1'].filter(has).map(who => ({ t: 0, who, emotion: 'resolve', amount: .6 })),
];
// the lines' faces (FACIAL_ACTING §5; a spoken line gets resolve, doubt, speaking or a smile); the sounds not yet
// recorded move their mouths by the syllable rhythm (the emperor's laugh, George's bickering)
const LINE_FACE = { 'aaron-gift': { emotion: 'speaking' }, 'george-gift': { emotion: 'smile', amount: .4 }, 'george-ate': { emotion: 'resolve', amount: .8 }, 'k-oath': { emotion: 'smile', amount: .7 } };
// (round 02, F-06: the laugh's mouth from its take, its length and its bursts, read from the voice manifest; F-04: George's
// eyes on Tusker, his head cheated to the lens: he looks at a point 3 m before Tusker, toward the lens)
const MOUTHS = [{ id: LAUGH_ID, face: 'oldEmperor', start: E.LAUGH, duration: LAUGH_LEN, ...(LAUGH_TAKE.envelope ? { envelope: LAUGH_TAKE.envelope } : {}), en: 'Ha ha ha ha ha!', emotion: LAUGH_FACE, amount: 1, after: 'joy' },
  { id: 'george-bicker', face: 'george', start: E.BICKER, duration: 2.5, en: 'A whole crown, you great gilded pig, a whole crown', emotion: 'resolve', amount: .7, to: () => headOf(tusker, .1).add(V(0, 0, 3)) }];
const FACES = faceScript({ cast: acting, opening: Object.fromEntries(Object.keys(acting).map(n => [n, 'calm'])), beats,
  lines: [...LINES.filter(l => l.face && acting[l.face]).map(l => ({ ...l, ...(LINE_FACE[l.id] ?? { emotion: 'speaking' }) })), ...MOUTHS.filter(l => acting[l.face])], duration: story.duration, cuts: CUT_TIMES });
D.expressions('ignis', [[0, 'stern'], [E.FISTS, 'stern'], [E.IGNIS_FIST - .7, 'knowing'], [31.4, 'stern']], .12);
D.expressions('vira', [[0, 'calm'], [4.3, 'knowing'], [E.COURT_LAUGH, 'happy'], [26.5, 'knowing']], .12);
D.expressions('tusker', TUSK_KEYS, .12);
D.expressions('assassin', [[0, 'stern']]);
const HALL_NAMES = Object.keys(acting);

// ================================================================== the lenses (PLAN §5)
const fl = keys => CS.flight(keys.map(([t, pos, look, fov]) => ({ t, pos, look, fov, roll: 0 })));
const scouted = (id, own) => t => { const s = globalThis.__scout?.[id]; if (!s) return own(t);
  return fl([[AT[id], s.p0, s.l0, s.f0], [END[id], s.p1 ?? s.p0, s.l1 ?? s.l0, s.f1 ?? s.f0]])(t); };
const two = (id, p0, l0, f0, p1, l1, f1) => scouted(id, fl([[AT[id], p0, l0, f0], [END[id], p1, l1, f1]]));
/** a lens that moves from p0 to p1 and keeps a walker's head (at dy over the floor, its route's place) in the picture */
const follow = (id, p0, p1, f0, f1, routeOf, dy = 1.55) => t => {
  const s = globalThis.__scout?.[id], u = clamp((t - AT[id]) / (END[id] - AT[id])), e = u * u * (3 - 2 * u), a = s?.p0 ?? p0, b = s?.p1 ?? p1, w = routeOf(t);
  return { pos: V(lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e)), look: V(w.x, FLOOR + (s?.dy ?? dy), w.z), fov: lerp(s?.f0 ?? f0, s?.f1 ?? f1, e), roll: 0 };
};
const deep = (cam, f = 9) => t => { const c = cam(t); return CS.deepLens(c, c.look.clone(), f); };
const few = (cam, heads, o = {}) => t => CS.fewSharp(cam(t), heads(t), { behind: 1.4, soft: 3, min: .22, ...o });
const eyesOf = fig => { fig.updateMatrixWorld(true); const z = fig.spec?.head?.size ?? [.5, .625, .5], hw = z[0], hh = z[1], hd = z[2] ?? hw;
  return [fig.head.localToWorld(V(-.2 * hw, .52 * hh, -hd / 2)), fig.head.localToWorld(V(.2 * hw, .52 * hh, -hd / 2))]; };
const cornersOf = o => { o.updateMatrixWorld(true); const b = new T.Box3().setFromObject(o); return [0, 1, 2, 3, 4, 5, 6, 7].map(i => V(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z)); };
const solidAt = p => !!stage.world?.getVoxel?.(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z));
const cams = {};
const camOf = c => () => ({ pos: c.pos.clone(), look: c.look.clone(), fov: c.fov, roll: c.roll ?? 0 });
const SIDE_DEG = { front: 0, frontRight: 40, right: 90, frontLeft: -40, left: -90 };
const ALSO = { tray: () => cornersOf(TRAY), cushion: () => cornersOf(CUSHION), sceptre: () => (SCEPTRE ? cornersOf(SCEPTRE) : []) };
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
  try { const { c, info } = findLens(tPose, name, o); FRAMED[id] = info; own = pushIn(camOf(c), { from: AT[id], rate, arc }); }
  catch (e) { console.warn(`clip04 lens ${id}: ${e.message}`); FRAMED[id] = { error: e.message }; }
  return scouted(id, t => own ? own(t) : fl([[AT[id], [31, 6, 11], [29.5, 5.5, 8], 40], [END[id], [31, 6, 11], [29.5, 5.5, 8], 40]])(t));
}
/** an insert: a lens at `off` from a point read from the hall posed at tPose, looking at it, easing 6% closer */
function insert(id, tPose, point, off, fov) {
  poseHallAt(tPose); const look = point(), pos = look.clone().add(V(...off)); FRAMED[id] = { pose: tPose, pos: pos.toArray().map(v => +v.toFixed(2)), look: look.toArray().map(v => +v.toFixed(2)), fov, clear: !blocked(pos, look) };
  return scouted(id, t => { const u = clamp((t - AT[id]) / (END[id] - AT[id])); return { pos: pos.clone().lerp(look, .06 * u), look: look.clone(), fov, roll: 0 }; });
}
// A1 aaronPasses (round 02, F-05): from the tribute step's west part, looking down the floor: Aaron comes toward the lens
// past the mariners holding the bent Florin, the tray's top to the lens, and stops in a medium
cams.aaronPasses = few(follow('aaronPasses', [26.3, 6.35, 6.35], [26.35, 6.33, 6.4], 36, 35, AARON_ROUTE, 1.6), () => [...eyesOf(aaron), ...eyesOf(florin)], { behind: 4 });
// A2 aaronGift: from the tribute step's east part, three-quarter on his right (the tray's side; clip 3's F-03): hand,
// tray and face, Ignis's crossbow on the step below (round 02, F-05: 0.4 m west and higher, the tray in the lower middle)
cams.aaronGift = few(two('aaronGift', [30.5, 6.85, 6.35], [28.6, 5.5, 6.95], 46, [30.47, 6.83, 6.4], [28.6, 5.5, 6.95], 45), () => [...eyesOf(aaron), TRAY.position.clone()]);
// A3 courtLooks (CROWD_SHOTS S3: the few sharp, the many a soft band): low from the floor before the east block's front
// row (clip 3's C5 lens, moved to where they stand now): the three cast courtiers looking at the puddle
cams.courtLooks = few(two('courtLooks', [31.75, 5.1, 9.6], [35.6, 5.35, 10.6], 36, [31.8, 5.1, 9.62], [35.6, 5.35, 10.6], 35), () => courtFront.flatMap(eyesOf), { behind: 1.2 });
// A4 tuesday: Aaron's deadpan face, nearly from the front, his eyes on the emperor
cams.tuesday = few(two('tuesday', [30.0, 6.45, 6.4], [28.6, 5.78, 7.45], 44, [29.97, 6.43, 6.45], [28.6, 5.78, 7.45], 43), () => eyesOf(aaron)); // (round 02, F-08: a close-up, not an extreme one: 0.55 m east along the step (the dais is behind), fov 44)
// A5 drip: low by the floor, the tray's edge above and the marble below: the drop runs off and lands
cams.drip = few(insert('drip', E.DROP[1], () => V(DROP_P0.x, DROP_LAND + .15, DROP_P0.z), [-.4, .9, -.4], 40), () => [DROP_P0.clone(), V(DROP_P0.x, DROP_LAND, DROP_P0.z)], { behind: .6 });
// B1 georgeSteps: from the tribute step, looking down the floor: George coming up proudly with the cushion, Tusker at his side
cams.georgeSteps = few(follow('georgeSteps', [31.05, 5.95, 6.5], [30.95, 5.95, 6.6], 40, 37, GEORGE_ROUTE, 1.5), () => [...eyesOf(george), ...eyesOf(tusker)]);
// B2 crownSpeech: from the tribute step's east end: George presenting, the cushion lifted; Tusker chewing at his shoulder
cams.crownSpeech = few(two('crownSpeech', [32.6, 6.35, 6.05], [31.2, 5.75, 8.55], 36, [32.55, 6.33, 6.1], [31.2, 5.75, 8.55], 34), () => [...eyesOf(george), ...eyesOf(tusker)], { behind: 2 }); // (round 02, F-07: 0.1 m north (the side step's top at z < 6), higher, looking between them: Tusker no longer a blurred wipe)
// B3 emptyCushion: down onto the cushion over his hands: empty
cams.emptyCushion = few(insert('emptyCushion', 14.3, () => CUSHION.position.clone(), [-.45, .8, -.65], 32), () => [CUSHION.position.clone()], { behind: .6 });
// B4 georgeTurns: the two of them from the tribute step's east end (both faces open): George turning slowly to Tusker
cams.georgeTurns = few(two('georgeTurns', [31.25, 5.9, 6.2], [31.2, 5.7, 8.5], 42, [31.25, 5.9, 6.3], [31.2, 5.7, 8.5], 41), () => [...eyesOf(george), ...eyesOf(tusker)]);
// B4b tuskerChews (round 02, F-01): close on his snout from low before him: the chew, the glint as the jaw opens, the
// crumb slipping from his lips and dropping down the frame
// (last touch, 2026-12-04: the coordinator found B4b and B5's first frames soft all over. fewSharp on one point a metre
// away opens the lens to its floor, f/0.22, and only a sheet a few cm deep was sharp. Now a set stop, focused on the
// snout and the glint (f/4: the snout and the tusks sharp, his eyes nearly, the hall behind soft) and on the crumb's
// landing square (f/8: the crumb's last fall and the floor round the square sharp, his feet behind soft).)
const sharpOn = (cam, at, fstop) => t => CS.deepLens(cam(t), at(t), fstop);
cams.tuskerChews = sharpOn(two('tuskerChews', [31.36, 5.8, 7.09], [31.8, 5.86, 8.31], 32, [31.39, 5.8, 7.17], [31.8, 5.86, 8.31], 31), () => tusker.head.localToWorld(MOUTH.clone()), 4);
// B5 crumb: low at Tusker's feet: the crumb lands and bounces on the marble (round 02, F-10: in focus where it lands)
cams.crumb = sharpOn(insert('crumb', 16.6, () => CRUMB_LAND.clone().add(V(0, .03, 0)), [.45, .3, -.45], 24), () => CRUMB_LAND.clone(), 8); // (from before him, low: his feet behind it)
// B6 georgeAte: closer on the two (FACIAL_ACTING §5: the two-shot cheated to the lens): "Tusker." the gulp, "Did you eat
// the tribute again?!"
cams.georgeAte = few(two('georgeAte', [31.25, 5.85, 6.4], [31.2, 5.9, 8.5], 36, [31.25, 5.85, 6.55], [31.2, 5.9, 8.5], 34), () => [...eyesOf(george), ...eyesOf(tusker)]); // (round 02, F-09: the look 0.15 m up)
// B7 shiny: Tusker close, from George's side: "...It was shiny."
cams.shiny = few(two('shiny', [31.4, 6.0, 6.25], [31.85, 5.8, 8.65], 40, [31.42, 6.0, 6.35], [31.85, 5.8, 8.65], 39), () => eyesOf(tusker)); // (round 02, F-02: his head and shoulders, so the body's guilt reads)
// B8 emperorLaughs: up from the floor to the throne: he bursts out laughing, Vesper at his shoulder
cams.emperorLaughs = few(two('emperorLaughs', [30.05, 8.45, 4.5], [30.25, 8.3, 2.1], 36, [30.03, 8.45, 4.35], [30.25, 8.3, 2.1], 35), () => [...eyesOf(emperor), ...eyesOf(vesper)]); // (round 02, F-06: closer, his face about a fifth of the frame, his slapping hand in it, Vesper at his shoulder)
// C1 sceptreUp: low from the floor west of the tribute step: he rises, still laughing, and the sceptre goes up under
// the canopy on "Five banners"
cams.sceptreUp = few(two('sceptreUp', [29.3, 6.4, 11.2], [29.5, 8.45, 2.85], 22, [29.45, 6.4, 11.0], [29.5, 8.5, 2.85], 21), () => [...eyesOf(emperor), ...eyesOf(vesper)]); // (round 02, F-07: 1 m higher, the dais edge a thin band)
// C2 fistsHearts (round 02, F-03): a medium at chest height from the tribute step, west of George: George and Tusker
// sharp, Florin bent and soft behind them with his mariners; their fists to their hearts in a ripple on "one oath!"
// (28.30-28.82; Aaron's and Vira's off the frame's left). From the east, Tusker's axe filled the frame; from the west,
// George hid Tusker
cams.fistsHearts = few(two('fistsHearts', [29.6, 5.8, 6.2], [30.8, 5.5, 8.6], 44, [29.62, 5.8, 6.25], [30.8, 5.5, 8.6], 42), () => [george, tusker].flatMap(eyesOf), { behind: 1.5 });
// C3 ignisLast: Ignis in the row from before him: the slow fist, the eyes on the emperor, measuring him
cams.ignisLast = few(framed('ignisLast', 30.2, 'ignis', { size: 1.25, side: 'front', height: 'chest', fov: 30, headroom: .1 }), () => eyesOf(ignis));
// C4 bramUneasy: Bram at the foot of the dais, nearly from the front: his eyes on Ignis, the breath in
cams.bramUneasy = few(two('bramUneasy', [33.94, 5.46, 10.78], [33.8, 5.75, 7.9], 28, [33.92, 5.47, 10.6], [33.8, 5.75, 7.9], 27), () => eyesOf(bram)); // (round 02, F-07: from the south, 83 degrees off his front: Tusker's axe out of the frame)
// C5 swordsShields: low in the aisle, the two west Praetorians facing the lens: the blades up, struck on the shields twice
cams.swordsShields = few(two('swordsShields', [29.6, 5.5, 17.4], [25.9, 5.4, 17.4], 38, [29.45, 5.5, 17.45], [25.9, 5.4, 17.4], 37), () => HALL_GUARDS.filter(f => f.userData.key.startsWith('aiW')).flatMap(f => [f.head.getWorldPosition(V(0, 0, 0))]));
// C6 hallCheers: the big view (CAMERA_SHOTS §20b; R12): high over the forum's mouth, moving in: the court cheering
// either side, the lords before the dais, the emperor with the sceptre up at its end; no face readable
cams.hallCheers = deep(two('hallCheers', [31.5, 12.5, 25.0], [29.5, 5.8, 5.8], 34, [30.6, 11.2, 22.3], [29.5, 6.1, 4.6], 32), 9);
// D1 downAvenue (CROWD_SHOTS S12: a lens backing before the walkers): south of the lords, looking north up the avenue to
// the hall: George and Tusker in front, Aaron, Ignis and Vira a pace behind, the five in focus; closing at 0.25 m/s
cams.downAvenue = few(t => { const s = t - AT.downAvenue, z = LEAD_Z(t);
  return { pos: V(30.0 - .04 * s, FLOOR + 1.8, z + 4.9 - .25 * s), look: V(29.8, FLOOR + 1.5, z - 1.2), fov: 40, roll: 0 }; }, // (round 02, F-07: 0.3 m east)
  () => [george, tusker, aaron, ignis, vira].flatMap(eyesOf), { behind: 2.4 });

// the looks: every shot under `natural` (the Citadel's own sun); the faces turned from the sun expose for the face with
// the warm bounce of the marble; the emperor's shots declare the emerald's green light over the throne (I-199)
const BOUNCE = (k, color = '#f2c8a8') => ({ bounce: { color, intensity: k, az: 20, el: -8 } });
const EMERALD = [{ kind: 'lamp', at: [29.5, 11.7, 2.0], color: 0x40ff80, intensity: .6 }];
const SUBJECT = { aaronPasses: aaron, aaronGift: aaron, courtLooks: courtFront[1], tuesday: aaron, georgeSteps: george, crownSpeech: george, georgeTurns: george, tuskerChews: tusker, georgeAte: george,
  shiny: tusker, emperorLaughs: emperor, sceptreUp: emperor, fistsHearts: george, ignisLast: ignis, bramUneasy: bram, swordsShields: HALL_GUARDS[0], downAvenue: george };
const THRONE_SHOTS = new Set(['emperorLaughs', 'sceptreUp']), POINT_SHOTS = new Set(['drip', 'emptyCushion', 'crumb', 'hallCheers']);
const lookOf = id => {
  if (POINT_SHOTS.has(id)) return { name: 'natural', subject: t => cams[id](t).look };
  return { name: 'natural', subject: SUBJECT[id], expose: true, ...BOUNCE(THRONE_SHOTS.has(id) ? .4 : .5), ...(THRONE_SHOTS.has(id) ? { sources: EMERALD } : {}) };
};
const shots = rig.shots(SHOTS.map(s => ({ at: s.at, scene: s.scene, name: s.id, cam: cams[s.id], look: lookOf(s.id) })));

// ================================================================== a frame (PLAN §6.8)
const LOOSE = [CHEST, STAFF, TRAY, CUSHION, GLINT, CRUMB, DROP, ...SPECKS];
function reset() { for (const o of LOOSE) o.visible = false; GUARD_ARMY.army.hide(); COURT_ARMY.army.hide(); }
const shotAt = t => shots.findLast(s => t >= s.at - 1e-6) ?? shots[0];
function light(sceneName, t) {
  const shot = shotAt(t); if (shot.look && rig.enabled && !rig.keeps?.(shot, t)) return;
  rig.off(); K.applyLight(stage, K.LIGHT_I, sceneName === 'avenue' ? 'avenue' : 'hall');
}
const camAt = t => cams[SHOT_OF(t).id](t);
const _fr = new T.Frustum(), _pc = new T.PerspectiveCamera(40, 16 / 9, .1, 800), _pm = new T.Matrix4(), _sp = new T.Sphere(), _cc = V(0, 0, 0);
function lensFrustum(c) { _pc.fov = c.fov; _pc.position.copy(c.pos); _pc.lookAt(c.look); _pc.updateProjectionMatrix(); _pc.updateMatrixWorld(true); _fr.setFromProjectionMatrix(_pm.multiplyMatrices(_pc.projectionMatrix, _pc.matrixWorldInverse)); }
const seen = list => list.filter(f => _fr.intersectsSphere(_sp.set(_cc.set(f.x, (f.y ?? FLOOR) + 1, f.z), 1.3)));
function cullCast(extra = []) {
  for (const a of [...people, ...extra]) {
    if (a.userData.culled) { a.visible = true; a.userData.culled = false; }
    if (!a.visible) continue;
    a.getWorldPosition(_cc); _cc.y += 1; _sp.set(_cc, 2.4);
    const onLens = a.userData.offLens && (_cc.x - _pc.position.x) ** 2 + (_cc.z - _pc.position.z) ** 2 < 2.6 * 2.6;
    if (onLens || !_fr.intersectsSphere(_sp)) { a.visible = false; a.userData.culled = true; }
  }
}
const HALL_ONLY = [emperor, vesper, bram, herald, giggler, ...courtFront, florin, ...mariners];
const directors = {
  hall: t => { clockT = t; const c = camAt(t); lensFrustum(c); const big = !!CUT.find(s => s.id === SHOT_OF(t).id)?.big;
    GUARD_ARMY.army.hide(); COURT_ARMY.army.draw(seen(courtList(t, c, big)));
    for (const a of people) if (a.userData.away) { a.visible = true; a.userData.away = false; } // (whoever the last frame put away)
    guardsFrame(t); thronesFrame(t); heraldFrame(t); courtFiguresFrame(t); rowFrame(t); florinFrame(t); aaronFrame(t); georgeFrame(t); tuskerFrame(t);
    // (the big view, for the draw budget: the cast courtiers drawn as copies; the lords' attendants, at the frame's foot, not drawn)
    if (big) for (const a of [giggler, ...courtFront, ...xbowmen, assassin, warden]) { a.visible = false; a.userData.away = true; }
    cullCast(HALL_GUARDS);
    // (the big view: no full figure further than 12 m casts a shadow, as no Praetorian further than 10 m ever does: the
    // draw budget, check-theater-draws counts the shadow map's draws)
    for (const a of people) if (a.visible) { const near = !big || a.position.distanceTo(c.pos) < 12; a.traverse(m => { if (m.isMesh) { m.userData.cs0 ??= m.castShadow; m.castShadow = m.userData.cs0 && near; } }); }
    for (const f of HALL_GUARDS) if (f.visible) { const near = f.position.distanceTo(c.pos) < 10; f.traverse(m => { if (m.isMesh) { m.userData.cs0 ??= m.castShadow; m.castShadow = m.userData.cs0 && near; } }); }
    for (const a of [...people, ...HALL_GUARDS]) if (a.visible) a.updateMatrixWorld(true); FACES.apply(t, HALL_NAMES, { headShare: .5 }); },
  // I.15: only the walkers; the hall's people, the court and the hall's Praetorians are not drawn (25-35 m behind, in
  // the depth of field: the draw budget)
  avenue: t => { clockT = t; const c = camAt(t); lensFrustum(c);
    for (const a of people) if (a.userData.away) { a.visible = true; a.userData.away = false; }
    for (const a of HALL_ONLY) { a.visible = false; a.userData.away = true; } for (const f of HALL_GUARDS) f.visible = false;
    avenueFrame(t); GUARD_ARMY.army.draw(seen(guardList(t, 'avenue', c))); COURT_ARMY.army.hide();
    cullCast(); for (const a of people) if (a.visible) a.updateMatrixWorld(true); FACES.apply(t, ['aaron', 'george', 'jinWarden0', 'qinCrossbow0', 'qinCrossbow1'].filter(has), { headShare: .5 }); },
};

// ================================================================== sound (ANNOTATED_COMMON.md §10; PLAN §6.7)
// The mix is the sound agent's: clip 1's balance (B-09), exactly the picture's 1170 frames; no `open` (straight cuts)
export const MIX = { levels: { voice: 0, story: -4, amb: -13, music: -15, master: -.5 }, duck: { amb: -6, music: -8 }, lineGain: { 'tusker-shiny': -3, 'george-gift': -1.5, 'george-ate': -1 } }; // (round 01 fix, A-05: the gag's lines to clips 1-3's level)
const soundtrack = (opts = {}) => mixClip({ frames: CUT.reduce((n, c) => n + c.frames, 0), fps: FPS, lines: LINES, sound: SOUND.filter(c => RECIPES[c.recipe]), seed: 104, ...MIX, ...opts });

// ================================================================== Theater Mode: the full figures drawn in a few calls, last
const compacted = compactCast(people, { rig, skipHidden: true }), compactedGuards = compactCast(HALL_GUARDS, { rig, skipHidden: true });
await D.mount({ shots, directors, reset, light, grade: () => 'none', soundtrack, wavBase64, watch: [] });
Object.assign(window.pilot, {
  cast: people, fps: FPS, THREE: T, compacted, times: E, shotsList: SHOTS, lines: LINES, sound: SOUND,
  debug: { stage, rig, cams, people, tray: TRAY, cushion: CUSHION, crumb: CRUMB, glint: GLINT, drop: DROP, sceptre: SCEPTRE, guards: GUARD_ARMY, court: COURT_ARMY, hallGuards: HALL_GUARDS,
    dropP0: () => DROP_P0?.toArray(), crumbP0: () => CRUMB_P0?.toArray(), crumbLand: () => CRUMB_LAND?.toArray(),
    acting: () => Object.keys(acting), takes: () => ({ LAUGH_LEN, LAUGH_BURSTS, SLAPS, LAUGH_HOLD, SHINY_P, SHINY_W, RUB }),
    voxels(x0, x1, z0, z1, y) { const out = []; for (let z = z0; z <= z1; z++) { const row = []; for (let x = x0; x <= x1; x++) row.push(stage.world?.getVoxel?.(x, y, z) ?? -1); out.push(`z${z}: ${row.join(' ')}`); } return out; },
    walk(t) { const r = w => [+w.x.toFixed(2), +w.z.toFixed(2), +(w.yaw ?? 0).toFixed(2)]; return { aaron: r(AARON_ROUTE(t)), george: r(GEORGE_ROUTE(t)), tusker: r(TUSKER_ROUTE(t)), florin: r(FLORIN_ROUTE(t)) }; },
    /** a world point on the screen at t, in pixels of 1280 x 720 */
    ndc(t, p) { window.pilot.renderFrame(t); const v = V(...p).project(stage.camera); return [Math.round((v.x + 1) * 640), Math.round((1 - v.y) * 360), +v.z.toFixed(3)]; },
    solid: p => solidAt(V(...p)), framed: FRAMED,
    lens(t, name, o) { const { c, info } = findLens(t, name, o); return { p0: c.pos.toArray(), l0: c.look.toArray(), f0: c.fov, info }; },
    heads(t, names) { window.pilot.renderFrame(t); return Object.fromEntries(names.map(n => { const f = people.find(a => a.name === n); return [n, headOf(f, 0).toArray().map(v => +v.toFixed(2))]; })); },
    /** where things are at t: fists, the tray, the sceptre's top (the scout) */
    where(t) { window.pilot.renderFrame(t); const r = v => v.toArray().map(x => +x.toFixed(2)); const up = SCEPTRE ? V(0, 1, 0).applyQuaternion(SCEPTRE.getWorldQuaternion(new T.Quaternion())) : null;
      return { aaronR: r(fistOf(aaron)), tray: r(TRAY.position), cushion: r(CUSHION.position), georgeR: r(fistOf(george)), heartG: r(heartOf(george)), emperorR: r(fistOf(emperor)), sceptreUp: up && r(up), crumb: r(CRUMB.position), glint: r(GLINT.position) }; } },
  drawCalls(t) { window.pilot.renderFrame(t); const r = stage.renderer; r.render(stage.scene, stage.camera); const calls = r.info.render.calls, triangles = r.info.render.triangles;
    const sm = stage.sun?.castShadow; if (stage.sun) stage.sun.castShadow = false; r.render(stage.scene, stage.camera); const main = r.info.render.calls; if (stage.sun) stage.sun.castShadow = sm;
    const figs = people.filter(a => a.visible).map(a => { let n = 0; a.traverseVisible(o => { if (o.isMesh) n++; }); return `${a.name}:${n}`; });
    return { calls, main, triangles, figs }; },
  focusAt(t) { window.pilot.renderFrame(t); const id = SHOT_OF(t).id, c = cams[id](t); return CS.readableOf(c, { figures: people.filter(a => a.visible), copies: [] }); },
});
