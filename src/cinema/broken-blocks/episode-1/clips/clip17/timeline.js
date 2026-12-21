import { sequence } from '../../../../cineShots.js';

// Clip 17 (VII.16-VII.22), round 02 (B-52): the shots, the times of what happens, the lines (clip17/ANNOTATED_STORY.md, "Round 02").
// Bram's fight with Vex-Ahl is cut as the sword-fight test cuts its acts II-V: its shot lengths, in frames, are the test's own.
export const FPS = 30;
const parts = [
  // VII.16 the pour, the line, the boards, the bash
  ['pour', 'gate', 60], ['shields', 'gate', 39], ['boards', 'gate', 22], ['boardsCut', 'gate', 29], ['bash', 'gate', 39],
  // VII.17 Bram looks up; the emperor; the order; the flight
  ['lookUp', 'gate', 30], ['runDown', 'gate', 60], ['order', 'gate', 99], ['flight', 'gate', 60],
  // VII.18 the emeralds
  ['chest', 'forum', 39], ['snatch', 'forum', 93], ['shadow', 'forum', 48],
  // VII.19 the melee
  ['struck', 'gate', 18], ['struckCut', 'gate', 24], ['bramBlock', 'gate', 19], ['bramCut', 'gate', 29], ['duck', 'gate', 30], ['beside', 'gate', 36], ['thins', 'gate', 48],
  // VII.20 the Harbinger
  ['harbinger', 'gate', 66], ['lock', 'gate', 36], ['sweep', 'gate', 72],
  // VII.21 alone. The test's act II (S2-S4): circle 45, two faces 18 + 17, clashA 17, clashB 15, apart 12, bind 19, off 15;
  // S6 the low sweep on the board 16; act V's duck 19 and the cut out of it (S9) 22; act IV's blow on the board 36 and the rise 47 (S8);
  // the oath on three faces (S9's two close-ups, and the giant's); the run in 24, steel twice 22 (S3), the finishing cut in slow motion (S10)
  ['alone', 'gate', 45], ['faceB', 'gate', 18], ['faceV', 'gate', 17], ['clashA', 'gate', 17], ['clashB', 'gate', 15], ['apart', 'gate', 12], ['bind', 'gate', 19], ['off', 'gate', 15],
  ['low', 'gate', 16], ['under', 'gate', 19], ['pauldron', 'gate', 22], ['overhead', 'gate', 36], ['rises', 'gate', 47], ['oath', 'gate', 60], ['faceV2', 'gate', 21], ['oathB', 'gate', 30],
  ['charge', 'gate', 24], ['steel', 'gate', 22], ['finds', 'gate', 35], ['falls', 'gate', 60],
  // VII.22 over him; the horde pours past
  ['over', 'gate', 114], ['pours', 'gate', 159],
];
export const SHOTS = sequence(0, parts.map(([name, scene, frames]) => ({ name, scene, frames })), { fps: FPS });
export const END = SHOTS.end, FRAMES = Math.round(END * FPS);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
/** The duel's blows, in frames from S.alone (the test's FA1, FA2, FA3, FB1, FOFF, FB2; then S6, S9, the pauldron, S8, the charge's two, S10). */
export const DF = { A1: 92, A2: 99, A3: 106, B1: 133, OFF: 144, B2: 153, S: 166, H: 192, P: 200, O: 237, RUN: 411, C1: 441, C2: 448, F: 463 };
const df = n => S.alone + n / FPS;

// what happens, in film time
export const E = {
  RISE: .55,                          // the five thrown men begin to get up (lying since clip 16's burst)
  BACK: 1.25,                         // ... and fall back, stepping, to their commander: the line forms at the passage's inner mouth
  SHIELDS: S.shields + .05,           // "Shields!" (the take's voice .25-1.02 s)
  BOARDS: S.shields + .4,             // the boards come up, shield to shield
  L1: S.boards - .15,                 // the first fight's clock (the cut on the board at frame 16, his cut at 36)
  BASH: S.bash + .5,                  // the bash
  LOOK: S.lookUp + .12,               // Bram looks up at the walk
  GO: S.order + .2,                   // "Majesty, run! I'll hold the gate!" (3.04 s; "I'll hold..." from 1.81 s)
  TURN: S.order + .2 + 1.85,          // he turns back to the gate on "I'll hold the gate!"
  BURST: S.chest + .2,                // the chest bursts on the step
  KNEEL: S.chest + .45,               // Vesper drops to his knees
  GEMS: S.snatch + .2,                // "My emeralds... my emeralds!" (2.88 s)
  PICK_R: S.snatch + .1,              // his right hand goes for an emerald (G6 pickUp: on the stone 17 frames later)
  PICK_L: S.snatch + 1.25,            // then the left
  LOOMS: S.shadow + .15,              // the shadow falls across him
  UP: S.shadow + .55,                 // he looks up
  B19: S.bramBlock - .2,              // Bram's fight's clock
  DUCK: S.duck + .5,                  // the young Praetorian ducks the head cut
  BESIDE: S.beside + .42,             // the man beside him cuts the End-Walker down
  STRUCK: S.struck - .15,             // the lost man's fight's clock (his board, then the cut into him)
  STOOP: S.harbinger,                 // Vex-Ahl comes in stooping
  RISEUP: S.harbinger + 1.15,         // he straightens
  LOCK: S.lock + .0,                  // "Lock shields!" (the take's voice .33-1.35 s)
  SWEEP: S.sweep + .75,               // the sweep on the first board
  BACKSWING: S.sweep + 1.3,           // the backswing on the second
  OATH: S.oath + .15,                 // "I swore an oath. Somebody has to keep one." (3.54 s: over his face, the giant's, his again)
  CRY: S.charge + .03,                // his battle cry (0.95 s)
  FIND: df(DF.F),                     // the blade finds him (the finishing cut: slow from one frame after)
  BREATH: df(DF.F) + 1.05,            // his last breath, on his knees
  NARR: S.over + .35,                 // "Commander Bram held the shattered gate alone..." (8.465 s)
};
// (his cry and his last breath have no words: they are SOUND entries (the voice recipe), not subtitled lines)
export const LINES = [
  { id: 'c17-shields', face: 'sergeant', start: E.SHIELDS, en: 'Shields!', zh: '举盾！' },
  { id: 'b-go', face: 'bram', start: E.GO, en: 'Majesty, run! I\'ll hold the gate!', zh: '陛下快走！我来死守城门！' },
  { id: 'g-emeralds', face: 'vesper', start: E.GEMS, en: 'My emeralds... my emeralds!', zh: '我的绿宝石……我的绿宝石！' },
  { id: 'c17-lock', face: 'sergeant', start: E.LOCK, en: 'Lock shields!', zh: '盾牌合拢！' },
  { id: 'b-oath', face: 'bram', start: E.OATH, en: 'I swore an oath. Somebody has to keep one.', zh: '我立过誓。总得有人守住它。' },
  { id: 'n-bram-fell', start: E.NARR, en: 'Commander Bram held the shattered gate alone against Vex-Ahl, and fell beneath the arch.', zh: '布拉姆统领独自在碎裂的城门下迎战犬戎王，最终壮烈倒下。' },
];
