// THE ANNOTATED BUILD (2026-12-01): this film is built from film/guides/tests/MAGIC_VFX/ANNOTATED_STORY.md (the plan written from STORY.md), beside the
// magic-vfx test's own film (magicVfxStory.js, which it started as a copy of and never touches). What the plan changes here: `behind` is 60 frames
// (C3), the archer's slow release is cut into `slow` (61) and a new shot `up` (36) (C5), Galen's two orders are lines (C4), the simulator's clock is
// tied to Galen's order (ACT_II_SHIFT), the labels name the model scenes. Its files: reedfordBattle{Story,Plan,Moves,Duels,Film}.js.
//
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
import { syllableEnvelope } from '../cineFaceAct.js';

export const FPS = 30;
const F = 1 / FPS;
/** Act II's archer's shot: how far his arrow flies and how fast (cineArcherShot.archerShotTimes makes its three shots). */
export const SHOT2 = { distance: 30.4, speed: 52, stay: 30 };
const A2 = archerShotTimes({ at: 0, ...SHOT2 }).shots;

/** Round 06 (CAMERA_SHOTS.md section 21, the user, 2026-11-30): the bolt and the fire are the camera-shots test's attack act
 *  (cameraShotsAttack.createAttack, its shots in this order and these lengths), staged on this field. */
export const ATTACK_FRAMES = { staff: 44, strike: 72, throw: 24, follow: 30, slow: 62, land: 68 };
/** This film's shot ids for the act's shots ('slow' is the archer's shot's here). */
export const ATTACK_IDS = { staff: 'staff', strike: 'strike', throw: 'throw', follow: 'follow', slow: 'face', land: 'landing' };
/** The annotated build (C5): how many of the slow release's frames the shot `slow` keeps; the rest are `up`. */
export const SLOW_FRAMES = 61;
export const CUT = sequence(0, [
  // I · Chu strikes first: the shamans' glowing volley into the shield line, the witch's staff and her bolt from the sky, the fire
  // (round 06: the opening is the one exception of CAMERA_SHOTS.md 21: 2.7 s, the camera turning on every frame, nobody readable, the cut in after it)
  { frames: 81, id: 'open', scene: 'strike', act: 'I', name: 'I · Reedford: the two hosts drawn up' },   // (round 04, F11: the units hold their first key until the simulator's t 0: the title says what is shown)
  { frames: 36, id: 'shamans', scene: 'strike', act: 'I', name: 'I · Chu\'s shamans draw' },
  // (round 10, the user at 0:04: "this arrow shoots so low. it doesn't make sense": the glowing volley is lobbed, 2.8 s on a real arc that comes down
  //  steep (ARCHERY S4's sky arc, then the arrows in boards tipped up to it). This shot is S4's "under the arc": the four in the sky over the field)
  { frames: 45, id: 'arc', scene: 'strike', act: 'I', name: 'I · The glowing volley, high over the field' },
  { frames: 45, id: 'glowhit', scene: 'strike', act: 'I', name: 'I · Onto the shield line: boards over their heads' },
  // (round 06: the camera-shots test's act G and H, as the user approved it: the staff, lightning among five archers, the fire thrown, with the
  //  fire, one face in slow motion, the landing)
  { frames: ATTACK_FRAMES.staff, id: 'staff', scene: 'attack', act: 'I', name: 'I · The witch\'s staff' },
  { frames: ATTACK_FRAMES.strike, id: 'strike', scene: 'attack', act: 'I', name: 'I · Lightning among the archers' },
  { frames: ATTACK_FRAMES.throw, id: 'throw', scene: 'attack', act: 'I', name: 'I · Fire thrown' },
  { frames: ATTACK_FRAMES.follow, id: 'follow', scene: 'attack', act: 'I', name: 'I · With the fire' },
  { frames: ATTACK_FRAMES.slow, id: 'face', scene: 'attack', act: 'I', name: 'I · One face, in slow motion' },
  { frames: ATTACK_FRAMES.land, id: 'landing', scene: 'attack', act: 'I', name: 'I · The landing' },
  // II · the alliance's archers take it behind the boards, then answer, all of it on Chu's centre
  // (the annotated build, C3: 60 frames, not 45: a second glowing volley comes down and a comrade is hit beside the men behind their boards)
  { frames: 60, id: 'behind', scene: 'archers', act: 'II', name: 'II · Behind the boards: a comrade is hit' },
  { frames: 42, id: 'galen', scene: 'archers', act: 'II', name: 'II · Galen: "Archers!" ... "Loose!"' },
  { frames: 33, id: 'loose', scene: 'archers', act: 'II', name: 'II · Loose!' },
  // the archer's shot (cineArcherShot.archerShot; CAMERA_SHOTS.md section 17): in on the draw, the release again in slow motion, the arrival
  { frames: A2[0].frames, id: 'draw', scene: 'archers', act: 'II', name: 'II · One archer draws' },
  // (the annotated build, C5: the slow release's 97 frames are two shots: `slow` is cut when his arrow reaches the top of the frame, and `up` follows it into
  //  the sky with his rank's arrows while the clock comes back to speed. The clock (TM2) is not touched)
  { frames: SLOW_FRAMES, id: 'slow', scene: 'archers', act: 'II', name: 'II · His release again, slowly, in his rank' },
  { frames: A2[1].frames - SLOW_FRAMES, id: 'up', scene: 'archers', act: 'II', name: "II · His arrow, high with his rank's" },
  { frames: A2[2].frames, id: 'hit2', scene: 'archers', act: 'II', name: 'II · Into a man of Chu' },
  { frames: 24, id: 'sky', scene: 'archers', act: 'II', name: 'II · The volley comes down' },
  { frames: 45, id: 'land', scene: 'archers', act: 'II', name: 'II · Into Chu\'s centre' },
  { frames: 54, id: 'volleys', scene: 'archers', act: 'II', name: 'II · Volley after volley' },
  // (round 06: the one exception of CAMERA_SHOTS.md 21: a wide of many doing one thing, 2.7 s, turning on every frame, nobody readable; the cut in
  //  to a few runners straight after it. Its 9 frames went to the run, so every later shot shows what it showed)
  { frames: 81, id: 'thin', scene: 'archers', act: 'II', name: 'II · From above: the ranks loose again' },
  // III · the foot moves on, through the archers' files
  { frames: 97, id: 'march', scene: 'foot', act: 'III', name: 'III · The foot runs on' },   // (round 05: +28 frames, so act IV starts at the wedge's push-off)
  { frames: 75, id: 'files', scene: 'foot', act: 'III', name: 'III · They halt in the lanes' },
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
  // (round 06: round 05's one shot of 5.07 s, a crane from 9 m up to the knee, is two: the exception's short turning wide of the masses, then the
  //  cut in to a few runners at the knee, CAMERA_SHOTS.md 20 and 21; the same 152 frames)
  { frames: 81, id: 'pour', scene: 'breach', act: 'V', name: 'V · The foot pours into the breach' },
  // (round 10, the user at 0:49: the run at the knee is cut before anybody reaches a man of Chu: 28 frames, the rest to the meeting and the fights)
  { frames: 28, id: 'runin', scene: 'breach', act: 'V', name: 'V · At the knee, with the runners' },
  { frames: 63, id: 'grass', scene: 'breach', act: 'V', name: 'V · On the grass: man meets man' },   // (round 11, Gemini B5: its last 0.93 s held one man's back: cut as the kicked man lands)
  { frames: 45, id: 'runners', scene: 'breach', act: 'V', name: 'V · With the runners' },
  // (round 04, F6: two of the fights cut as SWORD_FIGHT.md's are, CAMERA_SHOTS.md 19: one action a shot, 0.3-0.8 s; the exchange in a two-shot,
  //  a dodge or a kick, the blow that decides past the attacker's shoulder at the struck man's face in slow motion, the man down)
  // (round 11, both critics: the fights re-typed from the test were still below it (the lens on the winner's back, a clinch, the fall after the slow
  //  motion, no sword let go, no pair behind): the fights ARE the sword-fight test's now (magicVfxDuels.js, swordFightMoves.createMoves), its own shots
  //  at its own lengths: act II's clashA and clashB, act V's duck5, cut5 and slow5 (the fall in the test's slow motion, to the ground), act III's block,
  //  lean, sweep, bash and kick)
  { frames: 17, id: 'duel', scene: 'breach', act: 'V', name: 'V · One fight: a diagonal on an upright blade' },
  { frames: 15, id: 'duel1', scene: 'breach', act: 'V', name: 'V · A level cut on his low blade, a backhand on a hanging one' },
  // (round 12, Opus M6: the axe fight was the one close fight still typed by hand (bout), below SWORD S4. Its time goes to the duel's own act II run,
  //  the sword-fight test's next three shots at their own lengths: apart (12 frames), the overhead on the blade held over the head, a bind (19, S4),
  //  thrown off and his rising cut stepped back from (15))
  { frames: 12, id: 'duel5', scene: 'breach', act: 'V', name: 'V · Apart' },
  { frames: 19, id: 'duel6', scene: 'breach', act: 'V', name: 'V · His overhead on the blade over his head: a bind' },
  { frames: 15, id: 'duel7', scene: 'breach', act: 'V', name: 'V · Thrown off; his rising cut, a pace back' },
  { frames: 19, id: 'duel2', scene: 'breach', act: 'V', name: 'V · His cut at the head, ducked' },
  { frames: 8, id: 'duel3', scene: 'breach', act: 'V', name: 'V · The cut across his chest' },
  { frames: 30, id: 'duel4', scene: 'breach', act: 'V', name: 'V · Slow: down where he stands' },
  { frames: 24, id: 'board', scene: 'breach', act: 'V', name: 'V · His cut across Balin\'s board' },
  { frames: 16, id: 'board2', scene: 'breach', act: 'V', name: 'V · A level cut, leant out of' },
  { frames: 16, id: 'board3', scene: 'breach', act: 'V', name: 'V · A sweep at the legs, on the board' },
  { frames: 14, id: 'board4', scene: 'breach', act: 'V', name: 'V · The bash' },
  { frames: 24, id: 'board5', scene: 'breach', act: 'V', name: 'V · The kick' },
  { frames: 81, id: 'split', scene: 'breach', act: 'V', name: 'V · From above: Chu split in two' },
  // (round 06: the exception's cut in to a few men after its wide: Balin over the man he cut down)
  { frames: 66, id: 'last', scene: 'breach', act: 'V', name: 'V · Balin' },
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
// (round 10: the duel's cut that decides comes out of the duck 8 frames after his cut at the head, which ends duel2: SWORD_FIGHT S9-S10)
// (round 11: the duel is the sword-fight test's act V (magicVfxDuels): its cut across the chest 7 frames into its cut5 shot, and the test's own slow
//  motion after it (cineCamera.finisherSlowMo: 15 frames at a fifth from the frame after, back to full speed over 3): the battle's clock is the test's
//  scene clock there, so the man goes down to the ground inside it as in S10. The board fight is act III: it ends on the kick, no blade, no slow motion)
// (round 13, Opus M3: the grass's cut that decides (Ally 0's on Bog 8, 36 frames into the shot: magicVfxPlan FIGHTS meetA) had no slow motion, where SWORD S10 and
//  CAMERA S17 put the blow that decides in it: 11 frames at a quarter from the frame after (a shorter hold than the duel's, so the other pair's kick, 10 frames
//  of the battle after it, is still thrown and lands inside the shot))
export const FINISH = { grass: T.grass + 36 * F, duel: T.duel3 + 7 * F };
const SLOW_OF = { grass: { frames: 11, rate: .25 }, duel: { frames: 15, rate: .2 } };
export const SLOW = Object.entries(FINISH).map(([k, t]) => ({ from: t + F, to: t + (1 + SLOW_OF[k].frames) * F, rate: SLOW_OF[k].rate, out: 3 }));
const SLOW_RAMP = timeRamp(SLOW.flatMap(q => [{ t: q.from, rate: q.rate, cut: true }, { t: q.to, rate: q.rate }, { t: q.to + q.out * F, rate: 1 }]));
const held = t => SLOW_RAMP.lost(t);
/**
 * Round 06: the attack act's own clock (cameraShotsAttack.createAttack: the bolt's first stroke at a quarter, the fire's white frames at three
 * quarters, 56 frames of one face at 1/16 to 1/10, never caught up), the same keys from the same cut list. magicVfxMoves checks that the act's
 * clock and this one agree on every frame of the act.
 */
export const ATTACK_AT = (() => { const at = {}; let n = 0; for (const [k, len] of Object.entries(ATTACK_FRAMES)) { at[k] = T.staff + n * F; n += len; } at.end = T.staff + n * F; return at; })();
const A_FS = ATTACK_AT.strike + 30 * F, A_TR = ATTACK_AT.throw + 20 * F, A_TF = A_TR + 30 * F;
export const attackClock = timeRamp([
  { t: ATTACK_AT.strike + 24 * F, rate: 1 }, { t: ATTACK_AT.strike + 28 * F, rate: .25 }, { t: A_FS + 8 * F, rate: .25 }, { t: A_FS + 11 * F, rate: 1 },
  { t: A_TF, rate: .75, cut: true }, { t: ATTACK_AT.slow, rate: 1 / 16, cut: true }, { t: ATTACK_AT.slow + 56 * F, rate: 1 / 10 }, { t: ATTACK_AT.land, rate: 1 },
]);
/** The act's moments in battle time: the twirl, the burst, the bolt, the release, the fire (cameraShotsAttack's TW, BURST, TB, TRs, TFs). */
export const ATTACK_TIMES = { twirl: ATTACK_AT.staff + 4 * F, burst: ATTACK_AT.staff + 30 * F, bolt: attackClock(A_FS), throw: attackClock(A_TR), fire: attackClock(A_TR) + 30 * F };
export const battle = t => base(t) - attackClock.lost(t) - held(t);
export const LAG = T.end - battle(T.end);
/** Film time at battle time b (the first film frame that shows it: inside a slow motion, the frame of it). */
export const filmAt = b => { const k0 = attackClock.keys[0].t; if (b <= k0) return b; let lo = k0, hi = T.end + 10; if (battle(hi) < b) return b + LAG; for (let i = 0; i < 56; i++) { const m = (lo + hi) / 2; if (battle(m) < b) lo = m; else hi = m; } return hi; };
export const FINISH_B = Object.fromEntries(Object.entries(FINISH).map(([k, t]) => [k, battle(t)]));
/** Each shot's start in battle time. */
export const B = Object.fromEntries(Object.entries(T).map(([k, t]) => [k, battle(t)]));
/** Round 06: how much later act II starts in battle time than in round 05 (11.5 s): the simulator's clock and the plan's fixed moments move with it. */
// (the annotated build, 2.4: `behind` is 15 frames longer (C3), so the rule is tied to Galen's order: every fixed moment of the plan keeps its distance
//  from it. It was B.behind - 11.5, the same number in the film this was copied from)
export const ACT_II_SHIFT = B.galen - 13.0;

/** The annotated build (C4; STORY.md: "Nobody speaks except Galen, who shouts two orders"): his two orders as lines, subtitled, his face speaking
 *  (facialActingStory.js's form). No recorded voice: the sound is the film's own shout. */
const LINES = [
  { id: 'L1', face: 'galen', start: T.galen + 12 * F, est: .48   /* (the plan: .55, which ends .083 s before L2: the director refuses two lines nearer than .12 s) */, emotion: 'shout', after: 'resolve', en: 'Archers!', zh: '弓手！' },
  { id: 'L2', face: 'galen', start: T.galen + 31 * F, est: .45, emotion: 'shout', after: 'resolve', en: 'Loose!', zh: '放！' },
];

export const REEDFORD_BATTLE_STORY = {
  id: 'skilltest-reedford-battle',
  title: '召陵',
  englishTitle: 'REEDFORD',
  tagline: 'Fire and Shock · Lightning · Arrows · Horse',
  brand: 'BLOCKYLAND PICTURES  ·  MAGIC VFX SKILL TEST  ·  BUILT FROM ANNOTATED_STORY.md',
  duration: CUT.end,
  fps: FPS,
  posterTime: T.face + 1.0,
  noTitle: true,
  noEndCard: true,
  audioDir: null,
  lens: { fstop: 4 },
  english: true,
  // (the plan: the film fades in over its first 12 frames. And out over its last 12: the default, 1.2 s, took the whole of the last shot's ending move)
  fadeIn: .4, fadeOut: .4,
  lines: LINES,
  draftManifest: Object.fromEntries(LINES.map(l => [l.id, { duration: l.est, envelope: syllableEnvelope(l.est, l.start) }])),
  // (round 06, the Gemini critic's G17: labels of 140-210 characters ran under the frame-rate pill; each is under 90 now)
  labels: [
    { from: actAt('I') + .05, to: T.staff - .05, text: 'I · Chu strikes first: glowing arrows onto the shield line · ARCHERY S4' },
    { from: T.staff + .05, to: actEnd('I') - .05, text: 'I · Lightning, then fire: five in focus, the camera shows it · CAMERA_SHOTS S19-S23' },
    { from: actAt('II') + .05, to: actEnd('II') - .05, text: "II · The alliance answers: the order, the archer's shot, the volleys · ARCHERY S2-S4" },
    { from: actAt('III') + .05, to: actEnd('III') - .05, text: "III · The foot runs on through the archers' files, and waits · BODY_ACTING S4, S1" },
    { from: actAt('IV') + .05, to: actEnd('IV') - .05, text: 'IV · The wedge through the thinned centre · HORSE_RIDING S5, S9, S12' },
    { from: actAt('V') + .05, to: actEnd('V') - .05, text: 'V · Into the breach: one wide, then one fight at a time · SWORD_FIGHT S3-S10' },
  ],
  moral: { zh: '', en: '' },
};
