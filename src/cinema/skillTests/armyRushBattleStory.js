// Skill test story for film/guides/ARMY_RUSH_BATTLE.md (src/cinema/cineArmyBattle.js on the foundations), round 03: the
// battle illustrates THE HAMMER AND ANVIL of the combined-arms tactical simulator (outputs/broken-blocks/
// combined_arms_tactical_simulator.html, STRATEGIES[0]), Qi attacking and the Mountain Raiders defending
// (outputs/skill-tests/army-rush-battle/round-03/user/NOTE.md). The plan is armyRushBattlePlan.js (the simulator's tracks
// on the snow at Yan). The film's order is the user's: "show the calvary fight first, and then the infantry and archer
// going forward to battle enemy, and finally cavalry gets to attach enemy infantry from the back". One clock: where the
// cavalry fight and the anvil's advance happen at once, the film cuts between them (the anvil marching at 12 s, between
// the hammer's ride and its charge). Nobody speaks; the captions say what to look at.
//   I    The plan: a high wide of both armies and the two lines of attack; Haldor's order; the chief's; the anvil steps off
//   II   The hammer meets their horse (round 04: every charge at the horse kit's gallop): the cavalry up the right flank (the archers' first volley and the anvil marching cut
//        in), the two champions at each other (HORSE_RIDING act VI), back over the croup, the troops' charge at the lens (act II),
//        through each other (act VII), the raider horse breaks and a horse-archer on its flank shoots a man out of his saddle (act IV)
//   III  The anvil: a high wide of the lines locked with the archers shooting over them; the archers' volley; the raiders
//        it strikes; on the snow at knee height the first men meet (CAMERA_SHOTS section 20); among them; one sword fight at
//        a time (SWORD_FIGHT)
//   IV   The hammer: a high wide as the cavalry rounds the end of the raider line; a raider at the back turns; the wheel at the gallop (act V); the strike on
//        the backs (act VIII); the high wide of the hammer in their rear with the anvil holding; the raider blocks break;
//        the field; Haldor
import { sequence } from '../cineShots.js';
import { PT } from './armyRushBattlePlan.js';

export const FPS = 30;
const f = s => Math.round(s * FPS);
// Shot lengths in frames, laid so each event of the plan falls inside the shot that shows it (the study checks it): the
// cavalry's first blows (PT.cavMeet) and the champions' pass in the joust, the anvil's lock behind the cavalry fight, the
// archers' volley (PT.volley) inside theirs, the bands' meeting (PT.bandsMeet) on the snow, the hammer's strike (PT.rearStrike).
export const CUT = sequence(0, [
  { frames: f(3.0), id: 'plan', scene: 'battle', act: 'I', name: 'I · The two hosts and the two lines of attack', ref: 'the simulator, t 0; fight-reference 9:53.17 (the aerial)' },
  { frames: f(1.2), id: 'haldor', scene: 'battle', act: 'I', name: 'I · Haldor\'s order', ref: '9:36.67-9:37.43' },
  { frames: f(1.7), id: 'chief', scene: 'battle', act: 'I', name: 'I · The raider chief: they stand', ref: '9:41.50-9:43.77' },
  { frames: f(1.0), id: 'stepOff', scene: 'battle', act: 'I', name: 'I · The anvil stands to the order', ref: '9:30.87-9:33.40 (shin height, travelling)' },   // (round 04: 5.9-6.9, so the anvil, which steps off at 6.6, is not a line standing still for most of it; Haldor runs through it)
  { frames: f(2.1), id: 'cavGo', scene: 'battle', act: 'II', name: 'II · The archers make ready', ref: 'ARCHERY III (the rank, each at his own moment)' },
  { frames: f(1.4), id: 'volley1', scene: 'battle', act: 'II', name: 'II · At the same time: the archers\' first volley', ref: '10:11.63-10:12.80' },
  // (round 08, Opus B2, the user's "this arrow shoots so low": a volley is lobbed high (ARCHERY S4's sky) and is 3.1 s in the air, so it lands in the shot after
  // the anvil's: the anvil holds with its boards up while the arrows are over it, then they come down on the raider line)
  { frames: f(1.6), id: 'anvilAdv', scene: 'battle', act: 'II', name: 'II · At the same time: the anvil holds, boards up', ref: '9:48.97-9:53.13; BODY_ACTING S1 (five, each his own)' },
  // (round 14, Opus M2, Gemini M6, the user's "this arrow shoots so low": the follow ends while the arrows are still high in the sky (its pitch 1-17 degrees down), and a CUT
  // takes the lens to the five under the arc, tipped up at the volley coming down on them and down with it onto their boards (ARCHERY S4's sky and rain, as shot 21 is staged);
  // round 13's follow rode the arrow down into the block at chest height and blended into the landing)
  { frames: 18, id: 'rdFollow', scene: 'battle', act: 'II', name: 'II · The first volley in the sky', ref: '9:46.93-9:47.53; CAMERA_SHOTS S21 follow' },
  { frames: 42, id: 'rdCav', scene: 'battle', act: 'II', name: 'II · The first volley comes down on their line', ref: '9:47.53-9:48.93; ARCHERY S4 sky, rain and peek' },
  // ROUND 04 (critic 1, F2-F5, F8, F9): the champions gallop at each other ahead of their troops and pass first (HORSE_RIDING act VI, its
  // lenses); then the troops' charge at the gallop and their meeting (act II's charge, act VII through each other); then their horse breaks
  // and the horse-archers on its flank shoot a man out of his saddle (act IV)
  { frames: f(1.4), id: 'cavRide', scene: 'battle', act: 'II', name: 'II · The Qi champion rides out', ref: 'HORSE_RIDING section 8: beside a gait, travelling' },
  { frames: f(1.0), id: 'cavMeet', scene: 'battle', act: 'II', name: 'II · Their champions ride at each other', ref: 'HORSE_RIDING act VI closing6' },
  { frames: 25, /* (round 15, Opus m1, Gemini M4: 7 frames more here, 7 fewer in 'joust': its first 9 frames were the side of his hood alone) */ id: 'joustFace', scene: 'battle', act: 'II', name: 'II · His board comes up', ref: 'HORSE_RIDING act VI face6' },
  // (round 11, Opus B1 and M2: cut as HORSE_RIDING S10 cuts its pass: the blow 12 frames into pass6 and 11 after it, then fall6 from the man in the air beside his horse;
  // round 10's 33 + 21 frames held the blow's shot until he lay on the snow, and the fall's shot opened on a body already down)
  { frames: 16, id: 'joust', scene: 'battle', act: 'II', name: 'II · A blade ridden into a board', ref: 'HORSE_RIDING act VI pass6' },
  { frames: 31, id: 'unseat', scene: 'battle', act: 'II', name: 'II · Back over the croup; his horse runs on', ref: 'HORSE_RIDING act VI fall6' },
  // (round 09, Opus M6, Gemini B3: the big view of the two troops opens 0.6 s before they meet (CROWD_SHOTS S4: the gap closing, then through each other); it opened
  // as they were already through)
  { frames: 27, id: 'cavLens', scene: 'battle', act: 'II', name: 'II · The hammer charges', ref: 'HORSE_RIDING act II charge; 9:37.47-9:38.90' },
  { frames: 51, id: 'ridersAfter', scene: 'battle', act: 'II', name: 'II · They close, and ride through each other', ref: 'CROWD_SHOTS S4; HORSE_RIDING act VII clash7' },
  { frames: f(.7), id: 'driven', scene: 'battle', act: 'II', name: 'II · Their horse breaks; horse-archers on its flank', ref: 'the simulator, t .35-.6; HORSE_RIDING act V ahead4' },
  { frames: f(.7), id: 'chaseDraw', scene: 'battle', act: 'II', name: 'II · Drawn over the gallop', ref: 'HORSE_RIDING act IV draw3' },
  { frames: f(.8), id: 'chaseHit', scene: 'battle', act: 'II', name: 'II · Shot from his horse', ref: 'HORSE_RIDING act IV struck4' },
  { frames: f(1.4), id: 'chaseDown', scene: 'battle', act: 'II', name: 'II · Down; his horse runs on', ref: 'HORSE_RIDING act IV down4' },
  // (round 09, Opus M3, Gemini B1: 'The anvil holds; the archers shoot over it' showed 1.4 s of empty sky over a row of 43 helmets and no arrow read. It is gone; its
  // time is the archers' own shot, ARCHERY S3 whole: the rank making ready, the captain's arm up and down, each archer loosing on his own frame, the volley climbing)
  { frames: f(2.7), id: 'archers', scene: 'battle', act: 'III', name: 'III · On the order the archers loose', ref: 'ARCHERY S3 (the rank, the order); 10:11.63-10:12.80' },
  { frames: 51, id: 'struck', scene: 'battle', act: 'III', name: 'III · Into the outer raider blocks', ref: '10:12.83-10:13.60; ARCHERY S4 sky and rain; CAMERA_SHOTS S20' },
  { frames: 24, id: 'footMeet', scene: 'battle', act: 'III', name: 'III · On the snow: single men meet', ref: '9:55.90-9:57.97; CROWD_SHOTS S5' },
  // (round 08, Opus B3, Gemini B1, the user: "the zoomed in sword fight ... not as good as those in the sword fight skill tests"): three pairs, each playing
  // one act of the sword-fight test by the test's own moves (swordFightMoves.createMoves) and filmed by its own lenses, cut at its pace (FIGHT_PACE,
  // 8-28 frames a shot), a whip between pairs; the other pairs fight behind the one in the lens (armyRushBattleDuels.js)
  { frames: 18, id: 'mass', scene: 'battle', act: 'III', name: 'III · Among them: guards that circle', ref: '9:58.00-9:58.37; SWORD_FIGHT S2 (the circle)' },
  { frames: 16, id: 'f1a', scene: 'battle', act: 'III', name: 'III · A diagonal on an upright blade', ref: 'SWORD_FIGHT S3 (clashA)' },
  { frames: 16, id: 'f1b', scene: 'battle', act: 'III', name: 'III · A level cut on a low blade, a backhand on a hanging blade', ref: 'SWORD_FIGHT S3 (clashB)' },
  { frames: 22, /* (checks-final: f2b on the test's own cut at 32.6, check-film-motion's jump) */ id: 'f2a', scene: 'battle', act: 'III', name: 'III · His cut across the board', ref: 'SWORD_FIGHT S6 (block); CAMERA_SHOTS S16 whip' },
  { frames: 16, id: 'f2b', scene: 'battle', act: 'III', name: 'III · A level cut, leant out of', ref: 'SWORD_FIGHT S6 (lean)' },
  { frames: 16, /* (checks-final: f2d on the test's own cut at 33.667) */ id: 'f2c', scene: 'battle', act: 'III', name: 'III · A sweep at the legs, on the board', ref: 'SWORD_FIGHT S6 (sweep)' },
  { frames: 14, id: 'f2d', scene: 'battle', act: 'III', name: 'III · The bash', ref: 'SWORD_FIGHT S7 (bash)' },
  { frames: 24, id: 'f2e', scene: 'battle', act: 'III', name: 'III · The kick throws him', ref: 'SWORD_FIGHT S7 (kick)' },
  { frames: 17, id: 'f3a', scene: 'battle', act: 'III', name: 'III · A cut at the head, ducked', ref: 'SWORD_FIGHT S9 (duck5); CAMERA_SHOTS S16 whip' },
  { frames: 8, id: 'f3b', scene: 'battle', act: 'III', name: 'III · The cut across his chest', ref: 'SWORD_FIGHT S10 (cut5)' },
  { frames: 28, id: 'f3c', scene: 'battle', act: 'III', name: 'III · Slow: he goes down where he stands', ref: 'SWORD_FIGHT S10 (slow5, finisherSlowMo)' },
  // ROUND 04 (critic 1, F6, F7): the wheel at the gallop as HORSE_RIDING act V, the strike as act VIII (a cut from the saddle onto the man
  // who turned, a man bowled over by a horse's shoulder)
  // (round 09, Opus M6, Gemini B3: the high wide over the pressed fronts ('The hammer rounds the end of their line') is gone; its time is the view over the hammer as
  // it rounds their line and wheels in, CROWD_SHOTS S7, 2.2 s)
  { frames: f(1.0), id: 'turn', scene: 'battle', act: 'IV', name: 'IV · A raider at the back turns', ref: 'FACIAL_ACTING, BODY_ACTING' },
  { frames: 48, id: 'wheel',   /* (round 11, Opus M5: ends at 39.3, before the anvil's contact with the raider line comes into its frame at 39.33-39.87) */ scene: 'battle', act: 'IV', name: 'IV · The hammer rounds their line and wheels in', ref: 'CROWD_SHOTS S7; HORSE_RIDING act V wheel4' },
  // (round 08, Opus B4, Gemini B5, the user's "fighting with air": the cut from the saddle held through the man it strikes going down where he stands, 17 frames after the
  // blow (HORSE_RIDING S12, SWORD_FIGHT S10); the time from the rear's shot)
  { frames: 48, id: 'strike',   /* (round 11: the wheel's last 18 frames: the rider coming on at the man who turned, as cut5's 42) */ scene: 'battle', act: 'IV', name: 'IV · The cut from the saddle', ref: 'HORSE_RIDING act VIII cut5; the simulator, t .85' },
  { frames: f(1.0), id: 'strikeBowl', scene: 'battle', act: 'IV', name: 'IV · Bowled over', ref: 'HORSE_RIDING act VIII bowl8' },
  { frames: f(1.2), id: 'rear', scene: 'battle', act: 'IV', name: 'IV · Pulled up among them', ref: 'HORSE_RIDING act II rear, act VIII held5' },
  // (round 07, Opus M1 and Gemini R4: the high wide 'IV · Hammer and anvil' (42.5-44.1) is gone: it held a big view while the hammer's charge landed, and
  // the view over the rout followed it, two big views in a row. Its 1.6 s went to the rear (+0.6), the rout (+0.5) and its three (+0.5))
  { frames: f(2.6), id: 'rout', scene: 'battle', act: 'IV', name: 'IV · The raider blocks break', ref: '10:44.23-10:45.83' },
  { frames: f(2.9), id: 'wide', scene: 'battle', act: 'IV', name: 'IV · The last of the rout', ref: "the crowd test S8: a whip that lands on a face; three who run" },
  { frames: f(2.8), id: 'end', scene: 'battle', act: 'IV', name: 'IV · Haldor', ref: '10:57.20-10:58.70' },
], { fps: FPS });
/** Each shot's start by its id, and the film's end. */
export const T = { ...Object.fromEntries(CUT.map(s => [s.id, s.at])), end: CUT.end };
/** (round 06) The start of the last shot, "IV · Haldor": T.end is the film's end (the key 'end' is taken), so round 05's end lens and his face beats keyed to T.end never began. */
export const END_SHOT = CUT.find(s => s.id === 'end').at;
export const actAt = act => CUT.find(s => s.act === act).at;
export const actEnd = act => { const i = CUT.findLastIndex(s => s.act === act); return CUT[i + 1]?.at ?? CUT.end; };

// (round 06, Opus m3 and Gemini F9, round 05's G7: each act's caption one line of 65 characters or less, clear of the frame-rate badge; round 05's ran
// 200-310 characters over two or three lines under it)
const LABEL = {
  I: 'The plan: Qi attacks, the raiders hold · the Hammer and Anvil',
  II: 'The hammer meets their horse; the anvil holds · t .2-.6',
  III: 'The anvil: arrows over their own foot; single fights · t .35-.65',
  IV: 'The hammer on their backs; the raider blocks break · t .65-1',
};
export const ARMY_RUSH_STORY = {
  id: 'skilltest-army-rush-battle',
  title: '冲阵',
  englishTitle: 'HAMMER AND ANVIL',
  tagline: 'The anvil holds · the hammer strikes',
  brand: 'BLOCKYLAND PICTURES  ·  ARMY RUSH BATTLE SKILL TEST',
  duration: CUT.end,
  fps: FPS,
  posterTime: T.plan + 1.5,   // (the Theater opens on its poster: a frame of part IV there broke the film's order, the lead's note of 03:15)
  noTitle: true,
  noEndCard: true,
  fadeIn: 0,   // (round 10, Opus m6 and Gemini B5: the Theater's 0.8 s fade from black made frame 0 a dead black frame; the film cuts in on the two hosts)
  audioDir: null,
  lens: { fstop: 5.6 },
  lines: [],
  labels: Object.entries(LABEL).map(([act, text]) => ({ from: actAt(act) + .05, to: actEnd(act) - .05, text: `${act} · ${text}` })),
  moral: { zh: '', en: '' },
  plan: PT,
};
