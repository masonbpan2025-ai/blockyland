// Skill test story for film/guides/MAGIC_VFX.md: the battle of Reedford (The Age of Broken Blocks, episode 2, section
// VII: brokenStoryEp2.js `n-coalition` to `n-turn2`), the Qi alliance against Chu, as the tactical simulator's
// Fire-and-Shock Penetration (outputs/broken-blocks/combined_arms_tactical_simulator.html, STRATEGIES[1]): massed arrows
// blast a gap in Chu's centre, a cavalry wedge punches through it, the foot pours in behind and splits Chu in two. The
// user (2026-11-28, outputs/skill-tests/magic-vfx/round-03/user/NOTE.md): the alliance attacks and Chu defends; "At
// beginning Chu army archer shoot and the witch use lightning to attack, then Qi alliance archer block with shield and
// shoot back, and then infantry move on, and cavalry rush to smash the enemy", with every skill used as its own test
// uses it. Earlier rules that hold: no beast; one wide of a meeting, then the single fights at knee height; every close
// fight by the sword-fight and body-acting kits, the cavalry by the horse-riding kit; invent as little as possible.
//   I    Chu strikes first          -> PI 33.17-34.30 (the glowing archers), 45.97-47.17 (the staff), 49.83-51.67 (the fire)
//   II   the shields, the answer    -> ARCHERY.md (a shield line that takes a volley; a rank ordered and loosing; the archer's
//                                      shot), FR 10:11.6-10:17.2 (volley after volley, men down where they stand)
//   III  the foot moves on          -> the simulator's infantry through the archers' line
//   IV   the wedge                  -> HORSE_RIDING.md acts V (a troop as a body) and VIII (horse against foot)
//   V    into the breach            -> CAMERA_SHOTS.md section 20 (one wide, the grass, one fight at a time), SWORD_FIGHT.md
// The battle is played forward once by cineArmyBattle.js (the army-rush-battle skill's engine) from magicVfxPlan.js;
// the heroes' moves and every effect's time and place are magicVfxMoves.js and the plan.
//
// Two clocks. Shot times (T below) are the FILM's; the battle runs on its own clock, battle(t), which is the film's until
// the archer's shot of act II, where its slow motion holds the scene back (CAMERA_SHOTS.md section 17: never caught up),
// and lags it by a constant after. Everything in the scene is posed at battle(t); the lens and the sound keep film time.
import { sequence, timeRamp } from '../cineShots.js';
import { archerShotTimes } from '../cineArcherShot.js';

export const FPS = 30;
const F = 1 / FPS;
/** Act II's archer's shot: how far his arrow flies and how fast (cineArcherShot.archerShotTimes makes its three shots). */
export const SHOT2 = { distance: 30.4, speed: 52, stay: 30 };
const A2 = archerShotTimes({ at: 0, ...SHOT2 }).shots;

export const CUT = sequence(0, [
  // I · Chu strikes first: the shamans' glowing volley into the shield line, the witch's staff and her bolt from the sky, the fire
  { frames: 90, id: 'open', scene: 'strike', act: 'I', name: 'I · Reedford: the two hosts drawn up' },   // (round 04, F11: the units hold their first key until the simulator's t 0: the title says what is shown)
  { frames: 36, id: 'shamans', scene: 'strike', act: 'I', name: 'I · Chu\'s shamans draw' },
  { frames: 45, id: 'glowhit', scene: 'strike', act: 'I', name: 'I · Into the shield line' },
  { frames: 39, id: 'staff', scene: 'strike', act: 'I', name: 'I · The witch\'s staff' },
  { frames: 45, id: 'bolt', scene: 'strike', act: 'I', name: 'I · Lightning on the archers' },
  { frames: 30, id: 'throw', scene: 'strike', act: 'I', name: 'I · Fire thrown' },
  { frames: 60, id: 'fire', scene: 'strike', act: 'I', name: 'I · Fire in the shield line' },
  // II · the alliance's archers take it behind the boards, then answer, all of it on Chu's centre
  { frames: 45, id: 'behind', scene: 'archers', act: 'II', name: 'II · Behind the boards' },
  { frames: 42, id: 'galen', scene: 'archers', act: 'II', name: 'II · Galen: "Archers!"' },
  { frames: 33, id: 'loose', scene: 'archers', act: 'II', name: 'II · Loose!' },
  // the archer's shot (cineArcherShot.archerShot; CAMERA_SHOTS.md section 17): in on the draw, the release again in slow motion, the arrival
  { frames: A2[0].frames, id: 'draw', scene: 'archers', act: 'II', name: 'II · One archer draws' },
  { frames: A2[1].frames, id: 'slow', scene: 'archers', act: 'II', name: 'II · His arrow' },
  { frames: A2[2].frames, id: 'hit2', scene: 'archers', act: 'II', name: 'II · Into a man of Chu' },
  { frames: 24, id: 'sky', scene: 'archers', act: 'II', name: 'II · Under the arc' },
  { frames: 45, id: 'land', scene: 'archers', act: 'II', name: 'II · Into Chu\'s centre' },
  { frames: 54, id: 'volleys', scene: 'archers', act: 'II', name: 'II · Volley after volley' },
  { frames: 90, id: 'thin', scene: 'archers', act: 'II', name: 'II · From above: the centre thins' },
  // III · the foot moves on, through the archers' files
  { frames: 88, id: 'march', scene: 'foot', act: 'III', name: 'III · The foot moves on' },   // (round 05: +28 frames, so act IV starts at the wedge's push-off)
  { frames: 75, id: 'files', scene: 'foot', act: 'III', name: 'III · Through the archers\' files' },
  // IV · the wedge, ridden as HORSE_RIDING.md's charges are (round 04): the start and the gallop at the lens (act II), from above as it closes, a
  // still lens on the ground the troop passes (act V), the shock as Chu's men brace, step off and run (act VIII's line), the cut from the saddle
  // and a man bowled over, each by a troop that comes after the point (act VIII), through and pulled up
  // (round 05, critic 2's R2: as HORSE_RIDING act II: the start from the push-off, then the gallop AT the lens; "Among the hooves" gives
  //  its time to it; R4: "Through" 1.2 s)
  { frames: 39, id: 'horse', scene: 'wedge', act: 'IV', name: 'IV · The wedge goes' },
  { frames: 30, id: 'above', scene: 'wedge', act: 'IV', name: 'IV · From above: into the gallop' },
  { frames: 36, id: 'atlens', scene: 'wedge', act: 'IV', name: 'IV · At the gallop' },
  { frames: 36, id: 'into', scene: 'wedge', act: 'IV', name: 'IV · The shock' },
  { frames: 27, id: 'saddle', scene: 'wedge', act: 'IV', name: 'IV · From the saddle' },
  { frames: 27, id: 'bowled', scene: 'wedge', act: 'IV', name: 'IV · Bowled over' },
  { frames: 36, id: 'through', scene: 'wedge', act: 'IV', name: 'IV · Through: the centre driven apart' },
  // V · into the breach, as CAMERA_SHOTS.md section 20 films a meeting: one wide (craning down to the runners at the knee), then the grass at
  // knee height, then one fight at a time
  { frames: 152, id: 'pour', scene: 'breach', act: 'V', name: 'V · The foot pours into the breach' },
  { frames: 60, id: 'grass', scene: 'breach', act: 'V', name: 'V · On the grass: man meets man' },
  { frames: 45, id: 'runners', scene: 'breach', act: 'V', name: 'V · With the runners' },
  // (round 04, F6: two of the fights cut as SWORD_FIGHT.md's are, CAMERA_SHOTS.md 19: one action a shot, 0.3-0.8 s; the exchange in a two-shot,
  //  a dodge or a kick, the blow that decides past the attacker's shoulder at the struck man's face in slow motion, the man down)
  { frames: 15, id: 'duel', scene: 'breach', act: 'V', name: 'V · One fight: his cut on the board' },
  { frames: 15, id: 'duel2', scene: 'breach', act: 'V', name: 'V · One fight: a cut at the head, ducked' },
  { frames: 27, id: 'duel3', scene: 'breach', act: 'V', name: 'V · One fight: the cut that decides' },
  { frames: 12, id: 'duel4', scene: 'breach', act: 'V', name: 'V · One fight: down' },
  { frames: 48, id: 'axe', scene: 'breach', act: 'V', name: 'V · The axe' },
  { frames: 15, id: 'board', scene: 'breach', act: 'V', name: 'V · On the board' },
  { frames: 15, id: 'board2', scene: 'breach', act: 'V', name: 'V · The kick' },
  { frames: 27, id: 'board3', scene: 'breach', act: 'V', name: 'V · Through' },
  { frames: 12, id: 'board4', scene: 'breach', act: 'V', name: 'V · Down' },
  { frames: 87, id: 'split', scene: 'breach', act: 'V', name: 'V · From above: Chu split in two' },
], { fps: FPS });
/** Each shot's start (film time) by its id, and the film's end. */
export const T = { ...Object.fromEntries(CUT.map(s => [s.id, s.at])), end: CUT.end };
const actEnd = act => { const i = CUT.findLastIndex(s => s.act === act); return CUT[i + 1]?.at ?? CUT.end; };
const actAt = act => CUT.find(s => s.act === act).at;

/** The archer's shot's times (film time; cineArcherShot.archerShotTimes) and the battle's clock. */
export const TM2 = archerShotTimes({ at: T.draw, ...SHOT2 });
const warp2 = timeRamp(TM2.keys), STOP2 = 3;
/** Battle time at film time t: the film's until the archer's shot, its slow motion and its 3-frame hold on the arrival (cineArcherShot's clock), behind it by LAG after. */
const base = t => warp2(t < TM2.hit ? t : t < TM2.hit + STOP2 * F ? TM2.hit : t - STOP2 * F);
/** Round 04 (F6; CAMERA_SHOTS.md 19, cineCamera.finisherSlowMo): the blow that decides each of the two fights cut close is 9 frames into its
 *  third shot, and the 15 frames from the one after it play at a fifth (the whole scene slows: the battle's clock holds back 12 frames each). */
export const FINISH = { duel: T.duel3 + 9 * F, board: T.board3 + 9 * F };
export const SLOW = Object.values(FINISH).map(t => ({ from: t + F, to: t + 16 * F, rate: .2 }));
const held = t => { let l = 0; for (const q of SLOW) if (t > q.from) l += (Math.min(t, q.to) - q.from) * (1 - q.rate); return l; };
export const battle = t => base(t) - held(t);
export const LAG = T.end - battle(T.end);
/** Film time at battle time b (the first film frame that shows it: inside a slow motion, the frame of it). */
export const filmAt = b => { if (b <= TM2.cut) return b; let lo = TM2.cut, hi = T.end + 10; if (battle(hi) < b) return b + LAG; for (let i = 0; i < 56; i++) { const m = (lo + hi) / 2; if (battle(m) < b) lo = m; else hi = m; } return hi; };
export const FINISH_B = Object.fromEntries(Object.entries(FINISH).map(([k, t]) => [k, battle(t)]));
/** Each shot's start in battle time. */
export const B = Object.fromEntries(Object.entries(T).map(([k, t]) => [k, battle(t)]));

export const MAGIC_VFX_STORY = {
  id: 'skilltest-magic-vfx',
  title: '召陵',
  englishTitle: 'REEDFORD',
  tagline: 'Fire and Shock · Lightning · Arrows · Horse',
  brand: 'BLOCKYLAND PICTURES  ·  MAGIC VFX SKILL TEST',
  duration: CUT.end,
  fps: FPS,
  posterTime: T.fire + 1.0,
  noTitle: true,
  noEndCard: true,
  audioDir: null,
  lens: { fstop: 4 },
  lines: [],
  labels: [
    { from: actAt('I') + .05, to: actEnd('I') - .05, text: 'I · Chu strikes first: glowing arrows into the shield line (eyes up 3 fr before, streak 3, sparks 18); a staff burst; a bolt from the sky; fire white 3 fr, yellow, orange at 12 · ref PI 33-34, 46-47, 50-52' },
    { from: actAt('II') + .05, to: actEnd('II') - .05, text: 'II · Concentrated barrage (simulator t 0.04-0.42): every alliance archer on Chu\'s centre; men down where they stand; the two centre blocks thin · ARCHERY.md, ref FR 10:11.6-10:17.2' },
    { from: actAt('III') + .05, to: actEnd('III') - .05, text: 'III · The foot moves on through the archers\' files (simulator: infantry from t 0 to 0.5)' },
    { from: actAt('IV') + .05, to: actEnd('IV') - .05, text: 'IV · Wedge shock charge (simulator t 0.35-0.68): three troops in a wedge through the softened centre; cut from the saddle, bowled over · HORSE_RIDING.md acts V, VIII' },
    { from: actAt('V') + .05, to: actEnd('V') - .05, text: 'V · Infantry exploitation (simulator t 0.72-1): the foot pours into the breach and splits Chu in two; man against man · CAMERA_SHOTS.md 20, SWORD_FIGHT.md' },
  ],
  moral: { zh: '', en: '' },
};
