// The Hammer and Anvil (冲阵), built by Opus from film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md alone: the cut
// list of its section 5.1 (46 shots, 54.0 s) and the captions of its section 2.11. Each shot is its own scene (its own
// director in hammerAnvilOpusFilm.js), so a shot poses only the figures it shows.
import { sequence } from '../cineShots.js';

export const FPS = 30;
export const CUT = sequence(0, [
  // Act I · The plan
  { frames: 81, id: 'plan', act: 'I', name: 'I · The two hosts and the two lines of attack', ref: 'CROWD_SHOTS S1, S4', big: true },
  { frames: 30, id: 'haldorFace', act: 'I', name: 'I · Haldor', ref: 'CROWD_SHOTS S2; FACIAL_ACTING S2' },
  { frames: 60, id: 'order', act: 'I', name: 'I · The order', ref: 'CROWD_SHOTS S3; BODY_ACTING S3' },
  { frames: 51, id: 'chief', act: 'I', name: 'I · The raider chief: they stand', ref: 'CROWD_SHOTS S3; BODY_ACTING S1' },
  { frames: 30, id: 'stepOff', act: 'I', name: 'I · The anvil steps off', ref: 'ARCHERY S6; CAMERA_SHOTS S2' },
  // Act II · The hammer meets their horse
  { frames: 48, id: 'archersReady', act: 'II', name: 'II · The archers make ready', ref: 'ARCHERY S3 rank' },
  { frames: 42, id: 'firstVolley', act: 'II', name: 'II · Loose!', ref: 'ARCHERY S3 order' },
  { frames: 42, id: 'anvilMarch', act: 'II', name: 'II · The anvil comes on, boards up', ref: 'ARCHERY S6 duck; BODY_ACTING S4' },
  { frames: 21, id: 'volleySky', act: 'II', name: 'II · The first volley in the sky', ref: 'ARCHERY S4 sky' },
  { frames: 48, id: 'volleyLands', act: 'II', name: 'II · It comes down on their line', ref: 'ARCHERY S4 rain' },
  { frames: 24, id: 'peek', act: 'II', name: 'II · Under the boards', ref: 'ARCHERY S4 peek' },
  { frames: 36, id: 'champOut', act: 'II', name: 'II · The Qi champion rides out', ref: 'HORSE_RIDING S5 start, S9 ahead4' },
  { frames: 30, id: 'champsClose', act: 'II', name: 'II · Their champions ride at each other', ref: 'HORSE_RIDING S10 closing6' },
  { frames: 30, id: 'champFace', act: 'II', name: 'II · His board comes up', ref: 'HORSE_RIDING S10 face6' },
  { frames: 18, id: 'champPass', act: 'II', name: 'II · A blade ridden into a board', ref: 'HORSE_RIDING S10 pass6' },
  { frames: 30, id: 'champFall', act: 'II', name: 'II · Back over the croup; his horse runs on', ref: 'HORSE_RIDING S10 fall6, on6' },
  { frames: 27, id: 'hammerCharge', act: 'II', name: 'II · The hammer charges', ref: 'HORSE_RIDING S9 ahead4' },
  { frames: 39, id: 'cavClose', act: 'II', name: 'II · The two troops close', ref: 'CROWD_SHOTS S4', big: true },
  { frames: 45, id: 'cavClash', act: 'II', name: 'II · Through each other', ref: 'HORSE_RIDING S11 first7, clash7' },
  { frames: 24, id: 'raiderBreak', act: 'II', name: 'II · Their horse breaks; horse-archers on its flank', ref: 'HORSE_RIDING S9 ahead4' },
  { frames: 27, id: 'chaseDraw', act: 'II', name: 'II · Drawn over the gallop', ref: 'HORSE_RIDING S7 draw3' },
  { frames: 24, id: 'chaseHit', act: 'II', name: 'II · Shot from his horse', ref: 'HORSE_RIDING S8 struck4' },
  { frames: 33, id: 'chaseDown', act: 'II', name: 'II · Down; his horse runs on', ref: 'HORSE_RIDING S8 down4' },
  // Act III · The anvil
  { frames: 48, id: 'archersOrder', act: 'III', name: 'III · On the order they loose again', ref: 'ARCHERY S3 order' },
  { frames: 60, id: 'volley2Lands', act: 'III', name: 'III · Into the outer raider blocks', ref: 'ARCHERY S4 sky, rain; CAMERA_SHOTS S20' },
  { frames: 45, id: 'footCharge', act: 'III', name: "III · The anvil's charge", ref: 'CROWD_SHOTS S4', big: true },
  { frames: 24, id: 'footMeet', act: 'III', name: 'III · On the snow, man against man', ref: 'CROWD_SHOTS S5' },
  { frames: 18, id: 'circle', act: 'III', name: 'III · Guards that circle', ref: 'SWORD_FIGHT S2' },
  { frames: 16, id: 'f1a', act: 'III', name: 'III · A diagonal on an upright blade', ref: 'SWORD_FIGHT S3 clashA' },
  { frames: 16, id: 'f1b', act: 'III', name: 'III · A level cut, a backhand: two parries', ref: 'SWORD_FIGHT S3 clashB' },
  { frames: 20, id: 'f2a', act: 'III', name: 'III · His cut across the board', ref: 'SWORD_FIGHT S6 block; CAMERA_SHOTS S18' },
  { frames: 18, id: 'f2b', act: 'III', name: 'III · A level cut, leant out of', ref: 'SWORD_FIGHT S6 lean' },
  { frames: 14, id: 'f2c', act: 'III', name: 'III · A sweep at the legs, on the board', ref: 'SWORD_FIGHT S6 sweep' },
  { frames: 16, id: 'f2d', act: 'III', name: 'III · The bash', ref: 'SWORD_FIGHT S7 bash' },
  { frames: 24, id: 'f2e', act: 'III', name: 'III · The kick throws him', ref: 'SWORD_FIGHT S7 kick' },
  { frames: 17, id: 'f3a', act: 'III', name: 'III · A cut at the head, ducked', ref: 'SWORD_FIGHT S9 duck5' },
  { frames: 8, id: 'f3b', act: 'III', name: 'III · The cut across his chest', ref: 'SWORD_FIGHT S10 cut5' },
  { frames: 28, id: 'f3c', act: 'III', name: 'III · Slow: he goes down where he stands', ref: 'SWORD_FIGHT S10 slow5' },
  // Act IV · The hammer
  { frames: 36, id: 'turner', act: 'IV', name: 'IV · At the back of their line, a man turns', ref: 'FACIAL_ACTING S1; BODY_ACTING S1' },
  { frames: 45, id: 'wheel', act: 'IV', name: 'IV · The hammer rounds the end of their line', ref: 'CROWD_SHOTS S7', big: true },
  { frames: 45, id: 'saddleCut', act: 'IV', name: 'IV · The cut from the saddle', ref: 'HORSE_RIDING S12 cut5' },
  { frames: 30, id: 'bowl', act: 'IV', name: 'IV · Bowled over', ref: 'HORSE_RIDING S12 bowl8' },
  { frames: 39, id: 'pullUp', act: 'IV', name: 'IV · Pulled up among them', ref: 'HORSE_RIDING S5 stop, rear; S12 held5' },
  { frames: 63, id: 'rout', act: 'IV', name: 'IV · The raider blocks break', ref: 'CROWD_SHOTS S7', big: true },
  { frames: 72, id: 'lastOfRout', act: 'IV', name: 'IV · The last of the rout', ref: 'CROWD_SHOTS S8' },
  { frames: 78, id: 'haldorEnd', act: 'IV', name: 'IV · Haldor', ref: 'CAMERA_SHOTS S14; CROWD_SHOTS S3' },
], { fps: FPS });
/** Each shot's first second by its id, and the film's end (never a key named `end` beside a shot's id). */
export const T = { ...Object.fromEntries(CUT.map(s => [s.id, s.at])), END: CUT.end };
/** Each shot's last second (exclusive). */
export const END_OF = Object.fromEntries(CUT.map((s, i) => [s.id, CUT[i + 1]?.at ?? CUT.end]));

const CAPTIONS = [
  ['I', 'plan', 'stepOff', 'I · The plan: the anvil ahead · the hammer on the right wing'],
  ['II', 'archersReady', 'chaseDown', 'II · The hammer meets their horse · the anvil comes on, boards up'],
  ['III', 'archersOrder', 'f3c', 'III · The anvil: arrows over its own foot · man against man'],
  ['IV', 'turner', 'haldorEnd', 'IV · The hammer on their backs · the raider blocks break'],
];
export const HAMMER_ANVIL_OPUS_STORY = {
  id: 'skilltest-hammer-anvil-opus',
  title: '冲阵',
  englishTitle: 'THE HAMMER AND ANVIL',
  tagline: 'The anvil holds · the hammer strikes',
  brand: 'BLOCKYLAND PICTURES  ·  ARMY RUSH BATTLE · BUILT FROM THE ANNOTATED STORY (OPUS)',
  duration: CUT.end,
  fps: FPS,
  posterTime: 1.5,
  noTitle: true,
  noEndCard: true,
  fadeIn: 0,
  fadeOut: 0,
  audioDir: null,
  lens: { fstop: 5.6 },
  lines: [],
  labels: CAPTIONS.map(([, a, b, text]) => ({ from: T[a] + .05, to: END_OF[b] - .05, text })),
  moral: { zh: '', en: '' },
};
