import { sequence } from '../../../../cineShots.js';
import { archerShotTimes } from '../../../../cineArcherShot.js';

// Clip 7 (I.6-I.7, "The Ambush and the Stage Death"), the speed process, 2026-12-10: the shots, the times of what happens, the lines.
// PLAN (film seconds; the one table the clip is built from):
//   0-16.4   Luvale's highway: Galen walks up to Jasper's party (0), asks (ga-bow 3.6-15.6), the Luvale archer holds his bow out and Galen takes it (12.9-15.4)
//   16.4-24.1  Jura's gorge: Galen walks out on the ledge (16.4); Haldor and Bors gallop in, Haldor twisting back to brag, patting the buckle (19.6; ha-brag 19.8-26.85)
//   24.1-27.93 the archer's shot (CAMERA_SHOTS S17: the draw, the release, the slow motion, the arrival; the CLANG at TM.hit)
//   27.93-46.6 Haldor thrown over the croup, Bors's sliding stop, slide off and run (ba-gasp 29.5), the berries and the wink, the stage death (ha-dying 35.3-42.83), the horse grazes
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { ga: 12.003, ha: 7.05, ba: 5.131, hd: 7.526 };     // public/cinema-broken-e2/audio/manifest.json
export const SA = 24.1;                                                   // the archer's shot begins (the draw's lens)
// (2026-12-12, the user: "use the zoom in slow motion in film/guides/tests/ARCHERY"): the ARCHERY test's own shot, SHOT2 = { distance: 20, speed: 52, stay: 40 } (src/cinema/skillTests/archeryStory.js): the lens goes in on the
// draw, the release at full speed and again in slow motion from the wide (53 frames at 1/18-1/12), the pull-out, the arrival. 7 m (the first staging) cut the slow stretch to 30 frames and the pull-out to 14: the arrow
// could not be seen leave the string or arrive. The riders now meet the arrow 20 m from the ledge (E.HIT_X).
// (round 02) STAY, the arrival's shot: the test's is 40 frames on a man who stands and recoils. Haldor is thrown out of that lens's picture 0.6 s after the arrow (it held an empty road for 16 frames): the
// arrival is cut on the throw, 15 frames in, to the fall seen from the side (the shot `fall`).
export const DIST = 20, SPEED = 52, STAY = 15;                           // metres, his mark to the buckle where it is struck (clip07.js measures it: debug.reach)
export const TM = archerShotTimes({ at: SA, distance: DIST, speed: SPEED, stay: STAY });
export const HOLD = 3;                                                    // frames the scene holds on the arrival: the kit's own hit-stop, as the test (round 02, 2026-12-12: it was 8)
export const STOP = HOLD / FPS;
export const AFTER = e => TM.hit + STOP + e;
const HIT_END = Math.round((TM.hit + 3 / FPS) * FPS) / FPS;                  // the cut from the archer's `hit` lens to `struck`                              // the film time of a scene event e seconds after the hit
const parts = [
  ['walk', 3.4], ['ask', 4.5], ['race', 1.2], ['listen', .7], ['hand', 2.6], ['give', 4.0],   // Luvale: Galen comes up; asks (on his face, past Jasper); Jasper's doubt; Galen turns to the archer; the bow handed over, from the side of the pass (round 02 fix: FACIAL_ACTING S3, ARM_ACTING G7)
  ['ledge', 1.9], ['nock', 1.3], ['brag', SA - 19.6],                     // Jura: Galen comes to his mark on the shelf and turns to the road; closer: an arrow from his quiver, onto the string (round 02); Haldor's brag from ahead of the pair
  // (the lead, 2026-12-14: `struck` opens on him in the saddle as the arrow lands, as S12's struck4 does: the archer's `hit` lens ends 3 frames after the CLANG (TM.hit, its sound unmoved) and gives its last frames to `struck`)
  ...TM.shots.map(s => [s.id, s.id === 'hit' ? HIT_END - (TM.end - s.frames / FPS) : s.frames / FPS]),   // the archer's shot's own three shots (draw, loose, hit)
  // (the skills fix, 2026-12-14, SKILL_CALLS rule 6a: the fall is the hero scene of HORSE_RIDING S12, filmed by its own two lenses: `struck` = struck4, beside him and travelling as he leaves the saddle; `down` = down4,
  // low where he lands (AFTER(E.LAND)). The two take the old `fall`'s 25 frames and 4 of `stop`'s: the sliding stop starts in `down`'s background and its end is still `stop`'s)
  ['struck', TM.end + 12 / FPS - HIT_END], ['down', AFTER(1.15) - TM.end - 8 / FPS], ['stop', 2.5 - 4 / FPS],   // over the croup into the clay; Bors's sliding stop and slide off (the cut to `stop` 4 frames later than before)
  ['berries', .7], ['spot', 1.0], ['berries2', .9], ['arrive', 1.5],      // (round 02 fix) Haldor's eyes go to the shelf; Galen on it, the bow lowered (what he sees); the berries crushed across his lips; Bors arrives and kneels, the wink
  ['dying', 2.87], ['dying2', 1.7], ['dying3', 3.63], ['graze', 3.5],     // the stage death: his face, his hand up to Bors ("Tell... Jura..."); Bors's face; the arm falls, the head back, the eyes shut ("blaaagh"); the horse grazes
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'keep', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));

export const E = {
  GA: 3.6,                 // ga-bow starts (to 15.6)
  GIVE: 12.9,              // the archer holds the bow out ("let me borrow a bow")
  HA: 18.2,                // ha-brag starts (to 25.25: heard as the riders come up the gorge, over the nock; it ends before the slow motion. Round 02 fix: it ran 1.5 s into it, its subtitle over the release)
  PAT: 21.6,               // Haldor pats the buckle
  BA: AFTER(2.55),         // ba-gasp starts (to +4.83): 2.55 s after the scene goes on from the hit
  HD: AFTER(8.4),          // ha-dying starts (to +7.53, the graze's cut; after the wink on the close of his face): "Tell" +.2, "Jura" +1.7, "I'm leaving" +3.2, "my boots" +5.1, "blaaagh" +5.6 (the take's loudness, 0.1 s windows)
  DEATH: 5.65,             // seconds into ha-dying: the arm falls, the head goes back, the eyes shut ("blaaagh")
  LAND: .8,                // seconds after the arrow that he lands on his back (cineRide.unseat's fall.land, measured on the bundle: debug.LAND_S 26.35 - the arrival 25.55): the thud
  V_RACE: 16,              // metres a second: Haldor and Bors at the gallop
  V_PRE: 13,               // metres a second until the arrow: the pair is 79 m up the road (it ends at x -96) when the brag shot begins, 6 s before the arrow (the hit is 12 m nearer the ledge's far end than it was)
  HIT_X: 37,               // where on the road (Jura's x) Haldor is when the arrow arrives: 20 m from Galen on his shelf (round 02: it was -15, under the high north ledge)
};
// Round 02 (2026-12-12, the user's B-07: "you are supposed to use this slow motion in ARCHERY skill ... Your current implementation doesn't look like that at all"): the shot is staged where the kit's own four
// lenses work as they do in the test (INVENTIONS I7-6). The kit's lenses all stand on the archer's chest side of the line of fire. Galen holds the bow in his left hand (cast.html) and the riders come from the
// west, so his chest is to the NORTH: on the north wall's ledge every lens was in the rock, and from 9 m up the arrow fell out of the slow lens's picture. He now shoots from a low shelf of the SOUTH wall
// (clip07/sets.js ambushPocket), 2 m over the road: his anchor is 0.9 m above the buckle 20 m away (a flight 2.6 degrees down: the test's is level), and the lenses stand over the road.
const juraMid = x => 6 * Math.sin(x / 30);
export const J = (() => {
  const OFF_H = 1.1, OFF_B = -.9, BACK = 1.6;                             // the riders' lanes from the road's middle (Haldor south, Bors north and a length behind), as before
  let GD = .9; const SHELF = 2;                                               // the shelf's height over the road; Galen's mark, metres in from the road's south edge
  const hx = E.HIT_X + .23, hz = juraMid(E.HIT_X) + OFF_H;                // the buckle at the arrival
  let gx = E.HIT_X + DIST; for (let i = 0; i < 30; i++) { const gz = juraMid(gx) + 6 + GD; gx = hx + Math.sqrt(DIST * DIST - (gz - hz) ** 2); }   // Galen's x: DIST from the buckle, over the ground
  // (round 03, the user: "Galen's position is too obvious, he should be behind some bush"): the bush is a row of leaf blocks on the shelf's lip (sets.js ambushPocket) and Galen stands one block behind it, at the
  // middle of his own cell: his mark is moved in from the lip (GD .9 -> 1.4-2.4, to the cell's middle) and the x found again for it.
  const cellMid = x => { const z0 = juraMid(x) + 6; return Math.ceil(z0 + .9) + .5 - z0; };   // the depth at which he stands in the middle of a cell, 1.4 m in or more
  GD = cellMid(gx); for (let i = 0; i < 3; i++) { gx = hx + Math.sqrt(DIST * DIST - (juraMid(gx) + 6 + GD - hz) ** 2); GD = cellMid(gx); }
  return { OFF_H, OFF_B, BACK, SHELF, GD, GX: gx };
})();
// (rule 15, 2026-12-15, AUDIT.md B clip 7 row ga-bow p1: `race`, 1.2 s from the head of `listen`, under "if Haldor enters Goldport first" (7.97-9.47): Haldor and Bors at the gallop in the gorge, at the lens)
export const LINES = [
  { id: 'ga-bow', who: 'galen', face: 'galen', start: E.GA, en: "Prince Jasper, Luvale's army is too slow—if Haldor enters Goldport first, our march ends tonight. Hold still; let me borrow a bow.", zh: '公子纠，鲁军行军太慢——若让小白先入临淄，今夜大局便定。且停步，借弓一用。', parts: [{ at: 0, en: "Prince Jasper, Luvale's army is too slow—if Haldor enters Goldport first, our march ends tonight.", zh: "公子纠，鲁军行军太慢——若让小白先入临淄，今夜大局便定。" }, { at: 8.8, en: "Hold still; let me borrow a bow.", zh: "且停步，借弓一用。" }] },
  { id: 'ha-brag', who: 'haldor', face: 'haldor', start: E.HA, en: "See this three-pound solid-gold buckle, Bors? When we hit Goldport, I'm going to look magnificent!", zh: '鲍叔，瞧见寡人这三斤重的纯金大带钩没？冲进临淄城门时绝对帅呆了！' },
  { id: 'ba-gasp', who: 'bors', face: 'bors', start: E.BA, en: "Haldor! You're hit—wait... is that jam?!", zh: '小白！你中箭了——等等……你嘴角那是果酱？！', parts: [{ at: 0, en: "Haldor! You're hit—", zh: '小白！你中箭了——' }, { at: 2.2, en: 'wait... is that jam?!', zh: '等等……你嘴角那是果酱？！' }] },   // ("wait" at 2.3 s in the take)
  { id: 'ha-dying', who: 'haldor', face: 'haldor', start: E.HD, en: 'Tell... Jura... I\'m leaving... my boots... blaaagh...', zh: '告诉莒国……我的战靴……谁也不给……呃啊……' },
];

// Haldor's horse after the throw (scene seconds after the arrival), shared by clips 7 and 8 (round 02 fix, Gemini C7-02: its last turn was a hairpin of 1.5 m at 2.8 m/s, and
// ridePath leaned it 35 degrees, a walk banked like a gallop). It runs on, circles at the road's end, gallops back along the north side past him, slows, and walks a turn of 2.6 m
// at 1.6 m/s (ridePath's lean atan(v w / g): under 6 degrees) to come up his lane from the west and stop at HF, facing east, its muzzle at his left cheek.
//   at(e, xFromHit, laneOffset) -> a key; HF: [x, z] the stand (world); X0: the hit's x on Jura's road
export const HA_TURN_R = 2.6;
export function haBackKeys({ HIT_S, X0, laneZ, HF, OFF_H }) {
  const U = (e, x, off) => [HIT_S + e, ...laneZ(X0 + x, off)], R = HA_TURN_R, A = [HF[0] - 1.2, HF[1]], C = [A[0], A[1] - R], s2 = Math.SQRT1_2 * R;
  const k85 = U(8.5, 6, -4.4), S0 = [C[0], C[1] - R];                                                       // (world x, z from here on)
  return [U(1.6, 25.6, OFF_H), U(2.9, 33, OFF_H), U(4.2, 36.5, -2.0), U(5.5, 32.5, -4.6), U(6.6, 23, -4.5), U(7.6, 14, -4.4), k85,
    [HIT_S + 9.8, k85[1] + (S0[0] - k85[1]) * .74, k85[2] + (S0[1] - k85[2]) * .74], [HIT_S + 10.76, ...S0],   // slowing (9 to 1.6 m/s), past his head, 3 m north of it
    [HIT_S + 12.04, C[0] - s2, C[1] - s2], [HIT_S + 13.31, C[0] - R, C[1]], [HIT_S + 14.59, C[0] - s2, C[1] + s2], [HIT_S + 15.87, ...A], [HIT_S + 16.75, A[0] + .7, A[1]],   // the turn, walked; then straight up his lane, so that it stops facing east
    [HIT_S + 17.6, ...HF, { stop: true }]];
}
