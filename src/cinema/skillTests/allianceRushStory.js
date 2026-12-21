// The Alliance Rush (合纵冲阵), a test of the army-rush-battle skill held to the pillager-invasion rush battle
// (outputs/references/pillager-invasion-rush-battle; film/references/skill-tests/ARMY_RUSH_BATTLE/PILLAGER_RUSH_NOTES.md,
// "PI" below: its frames are source frames at 30 a second). Chu's host with its dragon runs at the alliance of Qi,
// Luvale and Jin's piglins, with their hoglins and Qi's horse. The story and the plan are in
// film/guides/tests/ARMY_RUSH_BATTLE/STORY-alliance-rush.md and ANNOTATED_STORY-alliance-rush.md.
//
// Each shot is its own scene (its own director in allianceRushFilm.js). `s` is the battle's clock on the shot's first
// frame: the rush is cut across (Chu, the alliance, Chu, ...), so its nine views show the same eight seconds of the
// battle from both sides, as the reference's do; a shot with no `s` goes on from the one before it.
import { sequence } from '../cineShots.js';

export const FPS = 30;
const PI = (shot, frames, secs) => `PI shot ${shot} (f${frames}, ${secs} s)`;
export const CUT = sequence(0, [
  // Act I · The hosts and the order
  { frames: 84, id: 'chuHost', act: 'I', s: -13.0, name: 'I · Chu comes on: the host, its dragon behind', ref: PI(1, '0-219', '0.00-7.33'), skill: "CAMERA_SHOTS S2 (a low line-up at shin height, a few before their host)" },
  { frames: 30, id: 'staff', act: 'I', s: -9.5, name: 'I · The staff set down: the host has stopped', ref: PI(2, '220-264', '7.33-8.83'), skill: "CAMERA_SHOTS section 3 (an insert)" },
  { frames: 108, id: 'rollCall', act: 'I', s: -8.4, name: 'I · The alliance: Luvale, Qi, Jin and their beasts', ref: PI('8-10', '600-904', '20.00-30.17'), skill: "CAMERA_SHOTS S2 (the pass at shin height); BODY_ACTING S1 (five stances, living idles); FACIAL_ACTING (each face changes as the lens reaches him)" },
  { frames: 45, id: 'heroFace', act: 'I', s: -4.6, name: 'I · The captain of Qi', ref: PI(13, '1035-1109', '34.50-37.00'), skill: "FACIAL_ACTING S2 (low and tilted: a face that sets); CROWD_SHOTS S2 (the cut from the host to one face)" },
  { frames: 48, id: 'order', act: 'I', s: -1.9, name: "I · The order: her staff levelled, the dragon roars", ref: PI(14, '1110-1159', '37.00-38.67'), skill: "ARMY_RUSH_BATTLE S2 (a leader's order: up in 3 frames, held); BODY_ACTING S3 (the levelled order, the staggered answer)" },
  // Act II · The rush: nine views, the two sides in turn, none twice
  { frames: 66, id: 'crest', act: 'II', s: .2, name: 'II · Empty ground: Chu leaps the bank', ref: PI(15, '1160-1239', '38.67-41.33'), skill: "CAMERA_SHOTS S9 (ground level, a run at the lens); BODY_ACTING S4 (the leap)" },
  { frames: 21, id: 'surge', act: 'II', s: -.1, name: 'II · He goes', ref: PI(17, '1370-1386', '45.67-46.23'), skill: "ARMY_RUSH_BATTLE S3 (the foot steps off: one goes, the men beside him each at his own moment)" },
  { frames: 96, id: 'chuRun', act: 'II', s: 2.9, name: 'II · Chu at the run, man after man', ref: PI(16, '1240-1369', '41.33-45.67'), skill: "CAMERA_SHOTS S7 (beside the runners, tilted, slower than they are)" },
  { frames: 105, id: 'stream', act: 'II', s: 1.0, name: "II · The alliance streams past: Qi's foot, a hoglin", ref: PI(18, '1387-1499', '46.23-50.00'), skill: "CROWD_SHOTS S5 (the cut to the grass; runners cross the lens)" },
  { frames: 66, id: 'chuDragon', act: 'II', s: 2.6, name: "II · Chu's front rank; the dragon down the bank", ref: PI(20, '1586-1654', '52.87-55.17'), skill: "CAMERA_SHOTS S8 (ground level ahead of the front rank: travelCam)" },
  { frames: 84, id: 'hoglinOver', act: 'II', s: 4.6, name: "II · Among Jin's piglins: a hoglin over the lens", ref: PI(19, '1500-1585', '50.00-52.87'), skill: "CROWD_SHOTS S11 (the crane down into a few, no cut); HORSE_RIDING (the game beast on legs that step)" },
  { frames: 66, id: 'chuLift', act: 'II', s: 4.9, name: "II · Beside Vira: the dragon takes wing", ref: PI(21, '1655-1721', '55.17-57.40'), skill: "CAMERA_SHOTS S8 (inside the run, ground level); cineDragon (new)" },
  { frames: 54, id: 'cavalry', act: 'II', s: 5.6, name: "II · Qi's horse at the gallop", ref: PI(21, '1655-1721', '55.17-57.40') + ' (its kind: the mounts at the runners\' shoulders)', skill: "HORSE_RIDING S9 (a troop at the gallop, ahead4); ARMY_RUSH_BATTLE S7" },
  { frames: 63, id: 'aerial', act: 'II', s: 6.0, name: 'II · From above: the gap closes under the dragon', ref: PI(22, '1722-1784', '57.40-59.50'), skill: "CROWD_SHOTS S4 (two hosts closing, high and turning); ARMY_RUSH_BATTLE S1", big: true },
  // Act III · The meeting: blade on blade (the sword-fight test's clash run and bind, by its own lenses)
  { frames: 47, id: 'meet', act: 'III', s: 7.7, name: 'III · The meeting, at knee height: blades cross', ref: PI(23, '1785-1854', '59.50-61.83') + ': the first blow 42 frames in', skill: "ARMY_RUSH_BATTLE S14 (single men meet, side-on at the ground); SWORD_FIGHT S3 (the clash run's first cut)" },
  { frames: 15, id: 'clashB', act: 'III', name: 'III · Cut on parry, cut on parry', ref: PI(24, '1855-1875', '61.83-62.50') + ': blade on blade inside the mass', skill: "SWORD_FIGHT S3 clashB (a level cut on a low blade, a backhand on a hanging blade)" },
  { frames: 12, id: 'apart', act: 'III', name: 'III · Apart, and in again', ref: PI(24, '1876-1890', '62.53-63.00'), skill: "SWORD_FIGHT S3 apart" },
  { frames: 19, id: 'bind', act: 'III', name: 'III · An overhead on the high blade: the bind', ref: PI(26, '2283-2295', '76.10-76.50') + ': weapon on weapon, held', skill: "SWORD_FIGHT S4 bind (an overhead on a high parry, the knees giving, a bind of 9 frames)" },
  // Act IV · Man against man, and the beasts among them
  { frames: 54, id: 'breath', act: 'IV', name: 'IV · Under the breath: boards up', ref: PI(23, '1827-1854', '60.90-61.83') + ' (the breath)', skill: "ARMY_RUSH_BATTLE S5 (boards up, each to his own height); CAMERA_SHOTS section 21" },
  { frames: 16, id: 'bash', act: 'IV', name: 'IV · The board in his chest', ref: PI(26, '2318-2332', '77.27-77.73') + ': pushed back with the board', skill: "SWORD_FIGHT S7 bash" },
  { frames: 24, id: 'kick', act: 'IV', name: 'IV · The kick throws him', ref: PI(26, '2333-2345', '77.77-78.17') + ': a man driven off his feet (the reference: by her board)', skill: "SWORD_FIGHT S7 kick" },
  { frames: 22, id: 'back', act: 'IV', name: "IV · Behind a Chu man's back: the two again", ref: PI(24, '1855-1875', '61.83-62.50'), skill: "ARMY_RUSH_BATTLE S15 (two men square up inside a battle); SWORD_FIGHT S9" },
  { frames: 19, id: 'duck', act: 'IV', name: 'IV · A cut at the head, ducked', ref: PI(24, '2168-2192', '72.27-73.07') + ': the wind-up and its hold', skill: "SWORD_FIGHT S9 duck5" },
  { frames: 8, id: 'cut', act: 'IV', name: 'IV · The cut across his chest', ref: PI(24, '2193-2197', '73.10-73.23') + ': a cut of 4 frames', skill: "SWORD_FIGHT S10 cut5" },
  { frames: 34, id: 'slow', act: 'IV', name: 'IV · Slow: he goes down where he stands', ref: PI(24, '2198-2227', '73.27-74.23'), skill: "SWORD_FIGHT S10 slow5" },
  { frames: 39, id: 'tossed', act: 'IV', s: 16.8, name: "IV · A hoglin through Chu's men: thrown, bowled over", ref: PI(27, '2584-2596', '86.13-86.53') + ': a beast through men on foot', skill: "cineBeastCharge (new); HORSE_RIDING S12 bowl8" },
  { frames: 18, id: 'tossedDown', act: 'IV', name: 'IV · Where he fell', ref: PI(27, '2608-2630', '86.93-87.67') + ': the lens stays on the men on the ground', skill: "cineSwordFight.knockdown (a thrown man stays where he lands); the lens stays on him" },
  { frames: 69, id: 'leap', act: 'IV', name: 'IV · A piglin leaps: the axe on the board', ref: PI(26, '2296-2316', '76.53-77.20') + ': the leap and the cut on the shield', skill: "SWORD_FIGHT S8 one shot" },
  { frames: 30, id: 'onBack', act: 'IV', name: 'IV · The board in planks; the piglin over him', ref: PI(26, '2360-2372', '78.67-79.07') + ': the shield breaks; f2460-2478: down on his back, the lens on the winner', skill: "SWORD_FIGHT S8 over4; FIGHT_SCENES (a board that splits: createBreakable)" },
  // Act V · Riders among men on foot
  { frames: 45, id: 'saddleCut', act: 'V', s: 22.0, name: 'V · A cut from the saddle', ref: PI(27, '2536-2582', '84.53-86.07'), skill: "HORSE_RIDING S12 cut5; ARMY_RUSH_BATTLE S19, S21" },
  { frames: 39, id: 'bowl', act: 'V', name: "V · Bowled over by a horse's shoulder", ref: PI(27, '2584-2606', '86.13-86.87'), skill: "HORSE_RIDING S12 bowl8; ARMY_RUSH_BATTLE S22" },
  // Act VI · The dragon answered
  { frames: 54, id: 'archers', act: 'VI', s: 24.9, name: "VI · Qi's archers: at the dragon", ref: 'no shot of the reference (its dragon is never answered); the brief: the alliance answers it', skill: "ARCHERY S3 (a rank, a captain, the order); ARMY_RUSH_BATTLE S4, S12" },
  { frames: 48, id: 'dragonHit', act: 'VI', name: 'VI · Arrows in its hide', ref: PI(22, '1722-1784', '57.40-59.50') + ' (the dragon over the field)', skill: "ARCHERY S7-S8 (a heavy target struck by arrow after arrow)" },
  { frames: 54, id: 'dragonLands', act: 'VI', name: 'VI · It comes down among them', ref: PI(28, '2631-2665', '87.70-88.83'), skill: "cineDragon (new); CAMERA_SHOTS section 4 (a landing shakes the lens)" },
  { frames: 120, id: 'dragonGround', act: 'VI', name: 'VI · It rears; a hoglin charges it, and is thrown', ref: PI(28, '2631-2759', '87.70-92.00') + ': the beast thrown f2735-2749', skill: "cineDragon, cineBeastCharge (new); HORSE_RIDING S5 (a rear)" },
  { frames: 60, id: 'end', act: 'VI', name: 'VI · They go at it', ref: PI(24, '2215-2245', '73.83-74.83') + ' (the hold on the two who stand); ' + PI(25, '2246-2281', '74.87-76.03'), skill: "ARMY_RUSH_BATTLE S26 (the leader's sword raised and held); BODY_ACTING S3 (the levelled order, the answer)" },
], { fps: FPS });
/** Each shot's first second by its id, and the film's end. */
export const T = { ...Object.fromEntries(CUT.map(s => [s.id, s.at])), END: CUT.end };
/** Each shot's last second (exclusive). */
export const END_OF = Object.fromEntries(CUT.map((s, i) => [s.id, CUT[i + 1]?.at ?? CUT.end]));
/** The battle's clock on each shot's first frame (see the head of this file). */
export const S0 = (() => { const out = {}; let s = 0; CUT.forEach((sh, i) => { if (sh.s !== undefined) s = sh.s; out[sh.id] = +s.toFixed(4); s += (END_OF[sh.id] - sh.at); }); return out; })();
/** The shot on screen at film time t, and the battle's clock then. */
export const shotAt = t => { let k = 0; for (let i = 0; i < CUT.length; i++) if (t >= CUT[i].at - 1e-9) k = i; return CUT[k]; };
export const sceneClock = t => { const sh = shotAt(t); return S0[sh.id] + (t - sh.at); };

/** A shot's caption: its name and the number of the reference shot it is held to (the frames and seconds are in `ref`, for the plan and the side-by-sides). At most 66 characters: the page's fps pill stands at the right end of that line. */
export const caption = s => { const m = /PI shot ([\w-]+)/.exec(s.ref); return `${s.name}  ·  ${m ? 'ref PI ' + m[1] : 'no ref shot'}`; };

export const ALLIANCE_RUSH_STORY = {
  id: 'skilltest-alliance-rush',
  title: '合纵冲阵',
  englishTitle: 'THE ALLIANCE RUSH',
  tagline: 'Chu and its dragon · Qi, Luvale, Jin, the hoglins and the horse',
  brand: 'BLOCKYLAND PICTURES  ·  ARMY RUSH BATTLE · HELD TO THE PILLAGER-INVASION RUSH',
  duration: CUT.end,
  fps: FPS,
  posterTime: 22.5,
  noTitle: true,
  noEndCard: true,
  fadeIn: 0,
  fadeOut: 0,
  audioDir: null,
  lens: { fstop: 5.6 },
  lines: [],
  // every shot names the reference shot it is held to (frames at 30 a second, and seconds)
  labels: CUT.map(s => ({ from: s.at + .03, to: END_OF[s.id] - .03, text: caption(s) })),
  moral: { zh: '', en: '' },
};
