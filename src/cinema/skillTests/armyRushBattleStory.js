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
  { frames: f(1.6), id: 'rdCav', scene: 'battle', act: 'II', name: 'II · The first volley comes down on their line', ref: '9:46.93-9:48.93' },
  { frames: f(2.0), id: 'anvilAdv', scene: 'battle', act: 'II', name: 'II · At the same time: the anvil holds, boards up', ref: '9:48.97-9:53.13' },
  // ROUND 04 (critic 1, F2-F5, F8, F9): the champions gallop at each other ahead of their troops and pass first (HORSE_RIDING act VI, its
  // lenses); then the troops' charge at the gallop and their meeting (act II's charge, act VII through each other); then their horse breaks
  // and the horse-archers on its flank shoot a man out of his saddle (act IV)
  { frames: f(1.4), id: 'cavRide', scene: 'battle', act: 'II', name: 'II · The Qi champion rides out', ref: 'HORSE_RIDING section 8: beside a gait, travelling' },
  { frames: f(1.0), id: 'cavMeet', scene: 'battle', act: 'II', name: 'II · Their champions ride at each other', ref: 'HORSE_RIDING act VI closing6' },
  { frames: f(.6), id: 'joustFace', scene: 'battle', act: 'II', name: 'II · His board comes up', ref: 'HORSE_RIDING act VI face6' },
  { frames: f(1.1), id: 'joust', scene: 'battle', act: 'II', name: 'II · A blade ridden into a board', ref: 'HORSE_RIDING act VI pass6' },
  { frames: f(.7), id: 'unseat', scene: 'battle', act: 'II', name: 'II · Back over the croup; his horse runs on', ref: 'HORSE_RIDING act VI fall6' },
  { frames: f(1.4), id: 'cavLens', scene: 'battle', act: 'II', name: 'II · The hammer charges', ref: 'HORSE_RIDING act II charge; 9:37.47-9:38.90' },
  { frames: f(1.2), id: 'ridersAfter', scene: 'battle', act: 'II', name: 'II · Through each other', ref: 'HORSE_RIDING act VII clash7' },
  { frames: f(.7), id: 'driven', scene: 'battle', act: 'II', name: 'II · Their horse breaks; horse-archers on its flank', ref: 'the simulator, t .35-.6; HORSE_RIDING act V ahead4' },
  { frames: f(.7), id: 'chaseDraw', scene: 'battle', act: 'II', name: 'II · Drawn over the gallop', ref: 'HORSE_RIDING act IV draw3' },
  { frames: f(.8), id: 'chaseHit', scene: 'battle', act: 'II', name: 'II · Shot from his horse', ref: 'HORSE_RIDING act IV struck4' },
  { frames: f(1.4), id: 'chaseDown', scene: 'battle', act: 'II', name: 'II · Down; his horse runs on', ref: 'HORSE_RIDING act IV down4' },
  { frames: f(1.4), id: 'anvilWide', scene: 'battle', act: 'III', name: 'III · The anvil holds; the archers shoot over it', ref: 'the simulator, t .35-.65; 9:53.17 (the aerial)' },
  { frames: f(1.3), id: 'archers', scene: 'battle', act: 'III', name: 'III · The archers loose', ref: '10:11.63-10:12.80' },
  { frames: f(1.2), id: 'struck', scene: 'battle', act: 'III', name: 'III · Into the outer raider blocks', ref: '10:12.83-10:13.60' },
  { frames: f(2.0), id: 'footMeet', scene: 'battle', act: 'III', name: 'III · On the snow: single men meet', ref: '9:55.90-9:57.97' },
  { frames: f(1.0), id: 'mass', scene: 'battle', act: 'III', name: 'III · Among them', ref: '9:58.00-9:58.37' },
  { frames: f(4.8), id: 'fights', scene: 'battle', act: 'III', name: 'III · One fight at a time', ref: '9:58.40-10:09.97' },
  // ROUND 04 (critic 1, F6, F7): the wheel at the gallop as HORSE_RIDING act V, the strike as act VIII (a cut from the saddle onto the man
  // who turned, a man bowled over by a horse's shoulder)
  { frames: f(1.1), id: 'round', scene: 'battle', act: 'IV', name: 'IV · The hammer rounds the end of their line', ref: 'the simulator, t .65-.8' },
  { frames: f(1.0), id: 'turn', scene: 'battle', act: 'IV', name: 'IV · A raider at the back turns', ref: 'FACIAL_ACTING, BODY_ACTING' },
  { frames: f(1.1), id: 'wheel', scene: 'battle', act: 'IV', name: 'IV · The hammer wheels in', ref: 'HORSE_RIDING act V wheel4' },
  { frames: f(.7), id: 'strike', scene: 'battle', act: 'IV', name: 'IV · The cut from the saddle', ref: 'HORSE_RIDING act VIII cut5; the simulator, t .85' },
  { frames: f(1.0), id: 'strikeBowl', scene: 'battle', act: 'IV', name: 'IV · Bowled over', ref: 'HORSE_RIDING act VIII bowl8' },
  { frames: f(.9), id: 'rear', scene: 'battle', act: 'IV', name: 'IV · Pulled up among them', ref: 'HORSE_RIDING act II rear, act VIII held5' },
  { frames: f(1.6), id: 'strikeWide', scene: 'battle', act: 'IV', name: 'IV · Hammer and anvil', ref: 'the simulator, t .85-1' },
  { frames: f(2.1), id: 'rout', scene: 'battle', act: 'IV', name: 'IV · The raider blocks break', ref: '10:44.23-10:45.83' },
  { frames: f(2.4), id: 'wide', scene: 'battle', act: 'IV', name: 'IV · The field', ref: '10:44.23-10:45.83' },
  { frames: f(2.8), id: 'end', scene: 'battle', act: 'IV', name: 'IV · Haldor', ref: '10:57.20-10:58.70' },
], { fps: FPS });
/** Each shot's start by its id, and the film's end. */
export const T = { ...Object.fromEntries(CUT.map(s => [s.id, s.at])), end: CUT.end };
export const actAt = act => CUT.find(s => s.act === act).at;
export const actEnd = act => { const i = CUT.findLastIndex(s => s.act === act); return CUT[i + 1]?.at ?? CUT.end; };

const LABEL = {
  I: 'The plan: Qi attacks, the raiders hold. The anvil (three blocks of foot, two of archers behind) goes straight at their line; the hammer (two troops of horse) goes up the right flank · the Hammer and Anvil, t 0',
  II: 'The hammer meets their horse: it waits on the right flank while the archers loose and the anvil holds, two champions at each other, the hammer and the anvil away at the gallop and the run, the charge at the gallop, the troops through each other, their horse breaks and a horse-archer shoots one from his saddle · t .2-.6',
  III: 'The anvil: the lines locked, the archers shooting over their own foot into the outer raider blocks; on the open wing single men meet, then one sword fight at a time · t .35-.65',
  IV: 'The hammer: round the end of their line at the gallop, wheeled inward into the backs of the right and centre blocks while the anvil holds the front; the raider blocks break · t .65-1',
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
  audioDir: null,
  lens: { fstop: 5.6 },
  lines: [],
  labels: Object.entries(LABEL).map(([act, text]) => ({ from: actAt(act) + .05, to: actEnd(act) - .05, text: `${act} · ${text}` })),
  moral: { zh: '', en: '' },
  plan: PT,
};
