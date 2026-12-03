// The Hammer and Anvil (冲阵), built from film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md (2026-12-01): the cut list
// of its section 5.1 (54.0 s, 1,620 frames at 30 fps, 46 shots: 41 close shots and 5 big views) and the captions of its
// section 2.11. The story is film/guides/tests/ARMY_RUSH_BATTLE/STORY.md; the battle plan is hammerAnvilPlan.js (one clock
// with this cut: PT). Nobody speaks; the captions name each part of the battle.
//   I    The plan: the two hosts from above; Haldor, mounted, looks along the raider line; his order and his guards'
//        answers; the raider chief and his four; five of the anvil step off
//   II   The hammer meets their horse: the archers make ready and loose; the anvil at the double behind its boards, the
//        volley over it; the volley in the sky, down on five raiders, one down, one looks over his bristling board; the
//        champions (HORSE_RIDING S10); the hammer's charge; the troops close (a big view) and ride through each other; the
//        raider horse breaks, the horse-archers on its flank, a raider shot from his saddle
//   III  The anvil: the archers loose again on the order; the arrows into the north block; the charge (a big view); single
//        men meet on the snow; pairs circle; eight fights, one at a time (SWORD_FIGHT)
//   IV   The hammer: five of the rear rank, one turns; the hammer rounds the end of their line (a big view); the cut from
//        the saddle; a man bowled over; the riders pull up; the blocks break (a big view); the last of the rout; Haldor
import { sequence } from '../cineShots.js';
import { PT } from './hammerAnvilPlan.js';

export const FPS = 30;
export const CUT = sequence(0, [
  // Act I · The plan
  { frames: 81, id: 'plan',         act: 'I',   name: 'I · The two hosts and the two lines of attack', ref: 'CROWD_SHOTS S1, S4' },
  { frames: 30, id: 'haldorFace',   act: 'I',   name: 'I · Haldor',                                   ref: 'CROWD_SHOTS S2; FACIAL_ACTING S2' },
  { frames: 60, id: 'order',        act: 'I',   name: 'I · The order',                                ref: 'CROWD_SHOTS S3; BODY_ACTING S3' },
  { frames: 51, id: 'chief',        act: 'I',   name: 'I · The raider chief: they stand',             ref: 'CROWD_SHOTS S3; BODY_ACTING S1' },
  { frames: 30, id: 'stepOff',      act: 'I',   name: 'I · The anvil steps off',                      ref: 'ARCHERY S6; CAMERA_SHOTS S2' },
  // Act II · The hammer meets their horse
  { frames: 48, id: 'archersReady', act: 'II',  name: 'II · The archers make ready',                  ref: 'ARCHERY S3 rank' },
  { frames: 42, id: 'firstVolley',  act: 'II',  name: 'II · Loose!',                                  ref: 'ARCHERY S3 order' },
  { frames: 42, id: 'anvilMarch',   act: 'II',  name: 'II · The anvil comes on, boards up',           ref: 'ARCHERY S6 duck; BODY_ACTING S4' },
  { frames: 21, id: 'volleySky',    act: 'II',  name: 'II · The first volley in the sky',             ref: 'ARCHERY S4 sky' },
  { frames: 48, id: 'volleyLands',  act: 'II',  name: 'II · It comes down on their line',             ref: 'ARCHERY S4 rain' },
  { frames: 24, id: 'peek',         act: 'II',  name: 'II · Under the boards',                        ref: 'ARCHERY S4 peek' },
  { frames: 36, id: 'champOut',     act: 'II',  name: 'II · The Qi champion rides out',               ref: 'HORSE_RIDING S5 start, S9 ahead4' },
  { frames: 30, id: 'champsClose',  act: 'II',  name: 'II · Their champions ride at each other',      ref: 'HORSE_RIDING S10 closing6' },
  { frames: 30, id: 'champFace',    act: 'II',  name: 'II · His board comes up',                      ref: 'HORSE_RIDING S10 face6' },
  { frames: 18, id: 'champPass',    act: 'II',  name: 'II · A blade ridden into a board',             ref: 'HORSE_RIDING S10 pass6' },
  { frames: 30, id: 'champFall',    act: 'II',  name: 'II · Back over the croup; his horse runs on',  ref: 'HORSE_RIDING S10 fall6, on6' },
  { frames: 27, id: 'hammerCharge', act: 'II',  name: 'II · The hammer charges',                      ref: 'HORSE_RIDING S9 ahead4' },
  { frames: 39, id: 'cavClose',     act: 'II',  name: 'II · The two troops close',                    ref: 'CROWD_SHOTS S4' },
  { frames: 45, id: 'cavClash',     act: 'II',  name: 'II · Through each other',                      ref: 'HORSE_RIDING S11 first7, clash7' },
  { frames: 24, id: 'raiderBreak',  act: 'II',  name: 'II · Their horse breaks; horse-archers on its flank', ref: 'HORSE_RIDING S9 ahead4' },
  { frames: 27, id: 'chaseDraw',    act: 'II',  name: 'II · Drawn over the gallop',                   ref: 'HORSE_RIDING S7 draw3' },
  { frames: 24, id: 'chaseHit',     act: 'II',  name: 'II · Shot from his horse',                     ref: 'HORSE_RIDING S8 struck4' },
  { frames: 33, id: 'chaseDown',    act: 'II',  name: 'II · Down; his horse runs on',                 ref: 'HORSE_RIDING S8 down4' },
  // Act III · The anvil
  { frames: 48, id: 'archersOrder', act: 'III', name: 'III · On the order they loose again',          ref: 'ARCHERY S3 order' },
  { frames: 60, id: 'volley2Lands', act: 'III', name: 'III · Into the outer raider blocks',           ref: 'ARCHERY S4 sky, rain; CAMERA_SHOTS S20' },
  { frames: 45, id: 'footCharge',   act: 'III', name: "III · The anvil's charge",                     ref: 'CROWD_SHOTS S4' },
  { frames: 24, id: 'footMeet',     act: 'III', name: 'III · On the snow, man against man',           ref: 'CROWD_SHOTS S5' },
  { frames: 18, id: 'circle',       act: 'III', name: 'III · Guards that circle',                     ref: 'SWORD_FIGHT S2' },
  { frames: 16, id: 'f1a',          act: 'III', name: 'III · A diagonal on an upright blade',         ref: 'SWORD_FIGHT S3 clashA' },
  { frames: 16, id: 'f1b',          act: 'III', name: 'III · A level cut, a backhand: two parries',   ref: 'SWORD_FIGHT S3 clashB' },
  { frames: 20, id: 'f2a',          act: 'III', name: 'III · His cut across the board',               ref: 'SWORD_FIGHT S6 block; CAMERA_SHOTS S18' },
  { frames: 18, id: 'f2b',          act: 'III', name: 'III · A level cut, leant out of',              ref: 'SWORD_FIGHT S6 lean' },
  { frames: 14, id: 'f2c',          act: 'III', name: 'III · A sweep at the legs, on the board',      ref: 'SWORD_FIGHT S6 sweep' },
  { frames: 16, id: 'f2d',          act: 'III', name: 'III · The bash',                               ref: 'SWORD_FIGHT S7 bash' },
  { frames: 24, id: 'f2e',          act: 'III', name: 'III · The kick throws him',                    ref: 'SWORD_FIGHT S7 kick' },
  { frames: 17, id: 'f3a',          act: 'III', name: 'III · A cut at the head, ducked',              ref: 'SWORD_FIGHT S9 duck5' },
  { frames: 8,  id: 'f3b',          act: 'III', name: 'III · The cut across his chest',               ref: 'SWORD_FIGHT S10 cut5' },
  { frames: 28, id: 'f3c',          act: 'III', name: 'III · Slow: he goes down where he stands',     ref: 'SWORD_FIGHT S10 slow5' },
  // Act IV · The hammer
  { frames: 36, id: 'turner',       act: 'IV',  name: 'IV · At the back of their line, a man turns',  ref: 'FACIAL_ACTING S1; BODY_ACTING S1' },
  { frames: 45, id: 'wheel',        act: 'IV',  name: 'IV · The hammer rounds the end of their line', ref: 'CROWD_SHOTS S7' },
  { frames: 45, id: 'saddleCut',    act: 'IV',  name: 'IV · The cut from the saddle',                 ref: 'HORSE_RIDING S12 cut5' },
  { frames: 30, id: 'bowl',         act: 'IV',  name: 'IV · Bowled over',                             ref: 'HORSE_RIDING S12 bowl8' },
  { frames: 39, id: 'pullUp',       act: 'IV',  name: 'IV · Pulled up among them',                    ref: 'HORSE_RIDING S5 stop, rear; S12 held5' },
  { frames: 63, id: 'rout',         act: 'IV',  name: 'IV · The raider blocks break',                 ref: 'CROWD_SHOTS S7' },
  { frames: 72, id: 'lastOfRout',   act: 'IV',  name: 'IV · The last of the rout',                    ref: 'CROWD_SHOTS S8' },
  { frames: 78, id: 'haldorEnd',    act: 'IV',  name: 'IV · Haldor',                                  ref: 'CAMERA_SHOTS S14; CROWD_SHOTS S3' },
].map(s => ({ scene: 'battle', ...s })), { fps: FPS });   // 1,620 frames: CUT.end === 54.0
/** Each shot's start by its id, and the film's end (never a key named `end` beside a shot's id). */
export const T = { ...Object.fromEntries(CUT.map(s => [s.id, s.at])), END: CUT.end };
/** A shot's [first second, the next shot's first second) by its id. */
export const shotOf = id => { const i = CUT.findIndex(c => c.id === id); if (i < 0) throw new Error(`hammerAnvilStory: no shot "${id}"`); return [CUT[i].at, CUT[i + 1]?.at ?? CUT.end]; };
export const endOf = id => shotOf(id)[1];
export const actAt = act => CUT.find(s => s.act === act).at;
export const actEnd = act => { const i = CUT.findLastIndex(s => s.act === act); return CUT[i + 1]?.at ?? CUT.end; };
/** The five big views (CAMERA_SHOTS section 20b): nobody in focus, the lens moving on every frame. */
export const BIG_VIEWS = ['plan', 'cavClose', 'footCharge', 'wheel', 'rout'];

// (the plan's 2.11: one line each, 65 characters at most, clear of the frame-rate badge, from each act's first frame to its last)
const LABEL = {
  I: 'I · The plan: the anvil ahead · the hammer on the right wing',
  II: 'II · The hammer meets their horse · the anvil comes on, boards up',
  III: 'III · The anvil: arrows over its own foot · man against man',
  IV: 'IV · The hammer on their backs · the raider blocks break',
};
export const HAMMER_ANVIL_STORY = {
  id: 'skilltest-hammer-anvil',
  title: '冲阵',
  englishTitle: 'THE HAMMER AND ANVIL',
  tagline: 'The anvil holds · the hammer strikes',
  brand: 'BLOCKYLAND PICTURES  ·  ARMY RUSH BATTLE SKILL TEST  ·  FROM THE ANNOTATED STORY',
  duration: CUT.end,
  fps: FPS,
  posterTime: 1.5,
  noTitle: true,
  noEndCard: true,
  fadeIn: 0,   // (the film cuts in on the two hosts: frame 0 is a picture, not black)
  fadeOut: 0,  // (the plan's S46: "The film ends on a cut": the director's default is 1.2 s to black, over his last look)
  audioDir: null,
  lens: { fstop: 5.6 },
  lines: [],
  labels: Object.entries(LABEL).map(([act, text]) => ({ from: actAt(act) + .05, to: actEnd(act) - .05, text })),
  moral: { zh: '', en: '' },
  plan: PT,
};
