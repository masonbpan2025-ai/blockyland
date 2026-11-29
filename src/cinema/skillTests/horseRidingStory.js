// Skill test story for film/guides/HORSE_RIDING.md (src/cinema/cineRide.js on the foundations). The horses are the
// game's own (src/horseModel.js). Our own riders: Yul, captain of the northern horse-archers, Ren, his best bow, and
// eight riders of their troop, in dark blue-grey cloth under steel; against them the riders and the footmen of a
// southern kingdom in ochre and red under bronze, with boards and swords. The reference is read at 30 fps
// (outputs/skill-tests/horse-riding/round-01/REFERENCE.md, section 7 lists its key scenes): HA = outputs/references/
// horse-archery. After the user's review of the first build (2026-11-27: "too simple ... all the key scenes"), every
// key scene of the trailer has an act here; the moves and the cameras are in horseRidingMoves.js (which
// film/guides/tests/HORSE_RIDING/study.mjs also plays on box riders, without a browser).
//   I     one horse, four gaits on one line (walk, trot, canter, gallop), then low at the hooves
//                                                    -> HA scenes 2 and 22 (4.60-6.00 s; 77.60-78.57 s, frame by frame)
//   II    a rider: a start that gathers, the gallop at a lens that backs away, a turn leaning in 30 degrees, a stop on
//         sliding hinds, a rear held 16 frames       -> HA scenes 9 and 11 (16.93-18.23 s, 24.0-25.3 s)
//   III   hunted: a rider behind draws and looses; the captain looks back, ducks down beside his horse's neck, and the
//         arrow goes by where his back was and stands in the ground ahead       -> HA scenes 4-7 (7.53-14.57 s)
//   IV    from the saddle: the draw held steady over the stride, loosed at its top into a mark; then the shot to the
//         rear, into the rider who hunts him: struck, off his horse, on the ground, and the horse runs on
//                                                    -> HA scene 4 and 38.8-39.8 s; the user's "arrow shoot another cavalry down"
//   V     a troop of ten: ahead of it, among the hooves, from above, wheeling as a body   -> HA scenes 12, 14, 19
//   VI    two riders at each other: they close at 23 m/s, the captain's cut lands on the other's board, and he goes
//         back over his horse's croup, lands, slides and lies; both horses run on        -> HA scenes 15 and 17
//   VII   two groups of cavalry meet and ride through each other: a board struck and a rider down, a cut ducked, a
//         rider cut from his saddle, a rider shot from his; afterwards the ground      -> HA scenes 12, 13 and 18
//   VIII  horse against foot: an arrow in a board, a cut from the saddle that ends its man, a man bowled over by a
//         horse's shoulder, and the captain pulled up to a rear                         -> HA scenes 20, 21 and 23
import { sequence } from '../cineShots.js';

/**
 * Who rides what: the size of each horse (the scale of the game's horse, src/horseModel.js; round 01 rode every horse at
 * 1.12 under these same riders). The user, 2026-11-27: "the horse should be about 50% bigger", then "make the horses
 * have a few different sizes in the horse riding test". Nothing else in the film names a size: speeds, seats, lanes,
 * spacing, blows, falls and lenses follow these (src/cinema/cineRide.js).
 *   north   every northern trooper's horse: 1.42 (1.27 times). The user, 2026-11-27 (about 19:05, through the lead), on the
 *           quick mount's limit: "you can make the northern horses a bit smaller". 1.42 is the largest every northern
 *           soldier (0.97-1.03 tall) can vault onto with a margin (cineRide.quickPlan: 1.45 refuses the 0.97s); the calm
 *           mount climbs it too. (Rounds 01-02: 1.12, then 1.68, the user's "about 50% bigger".)
 *   big     the captain's horse only: 1.65 (1.47 times), a commander's tall horse; nobody vaults onto it (his dismounts,
 *           calm and quick, are off it)
 *   south   every southern horse: 1.22 (1.09 times), visibly smaller
 */
export const HORSES = { north: 1.42, big: 1.65, south: 1.22, bigTroop: [],
  // coats (the game's): a horse close to the lens on its shaded side has a coat that holds detail in shade (brown is too dark there,
  // black and darkbrown are a cut-out): the captain's chestnut (the brown of the first three builds went near-black in the dismount), troop 0 gray (beside
  // the cream horse in the mount and the standing beat), troop 4 chestnut (the big one of the standing beat). Black stays only where
  // a horse is in the sun or far off.
  coats: { yul: 'chestnut', ren: 'gray', troop: ['gray', 'chestnut', 'creamy', 'darkbrown', 'chestnut', 'black', 'gray', 'chestnut'], south: ['darkbrown', 'black', 'chestnut', 'creamy', 'brown', 'white'] },
  markings: { yul: 1, troop: [0, 1, 0, 3, 0, 1, 4, 0], south: [2, 0, 4, 0, 2, 0] } };

export const FPS = 30;
export const CUT = sequence(0, [
  { frames: 52, id: 'on', scene: 'sizes', act: 'on', name: 'Getting on: he walks up to his horse' },
  { frames: 112, id: 'onSeat', scene: 'sizes', act: 'on', name: 'Getting on: the foot in the stirrup, the spring, the leg over the croup, the saddle' },
  // in a hurry (the user, 2026-11-27, about 17:45: "a fast hop on and off the horse ... the way soldiers do it at war time")
  { frames: 111, id: 'hurry', scene: 'hurryOn', act: 'quickOn', name: 'Getting on, quick: he runs to his horse, hands on the saddle, the spring, the leg over, away' },
  { frames: 99, id: 'hurry2', scene: 'hurryOn', act: 'quickOn', name: 'Getting on, quick: a northern soldier, beside his horse already walking off (the hands and the spring)' },
  { frames: 54, id: 'sizes', scene: 'sizes', act: '0', name: '0 · Three horses, three sizes' },
  { frames: 96, id: 'pace', scene: 'sizes', act: '0', name: '0 · One pace: the big horse canters, the small one gallops' },
  { frames: 72, id: 'walk', scene: 'gaits', act: 'I', name: 'I · The walk, and into the trot' },
  { frames: 63, id: 'trot', scene: 'gaits', act: 'I', name: 'I · The trot, and into the canter' },
  { frames: 60, id: 'canter', scene: 'gaits', act: 'I', name: 'I · The canter, and into the gallop' },
  { frames: 45, id: 'gallop', scene: 'gaits', act: 'I', name: 'I · The gallop' },
  { frames: 30, id: 'hooves', scene: 'gaits', act: 'I', name: 'I · Low at the hooves' },
  { frames: 45, id: 'start', scene: 'rider', act: 'II', name: 'II · The start: gathered, pushed off' },
  { frames: 45, id: 'charge', scene: 'rider', act: 'II', name: 'II · At the lens' },
  { frames: 57, id: 'turn', scene: 'rider', act: 'II', name: 'II · The turn, leaning in' },
  { frames: 54, id: 'stop', scene: 'rider', act: 'II', name: 'II · The stop: back on the haunches' },
  { frames: 57, id: 'rear', scene: 'rider', act: 'II', name: 'II · The rear, held' },
  { frames: 36, id: 'hunted', scene: 'dodge', act: 'III', name: 'III · Hunted' },
  { frames: 24, id: 'glance', scene: 'dodge', act: 'III', name: 'III · He looks back' },
  { frames: 24, id: 'drawn', scene: 'dodge', act: 'III', name: 'III · Drawn, and loosed' },
  { frames: 45, id: 'duck', scene: 'dodge', act: 'III', name: 'III · Down beside the neck' },
  { frames: 21, id: 'stuck', scene: 'dodge', act: 'III', name: 'III · In the ground' },
  { frames: 30, id: 'draw3', scene: 'archer', act: 'IV', name: 'IV · The draw, over a galloping horse' },
  { frames: 17, id: 'loose3', scene: 'archer', act: 'IV', name: 'IV · Loosed at the top of the stride' },
  { frames: 21, id: 'hit3', scene: 'archer', act: 'IV', name: 'IV · In the mark' },
  { frames: 51, id: 'rear3', scene: 'archer', act: 'IV', name: 'IV · The shot to the rear' },
  { frames: 33, id: 'struck4', scene: 'archer', act: 'IV', name: 'IV · Shot from his horse' },
  { frames: 36, id: 'down4', scene: 'archer', act: 'IV', name: 'IV · Down, and the horse runs on' },
  { frames: 36, id: 'ahead4', scene: 'troop', act: 'V', name: 'V · Ahead of the troop' },
  { frames: 27, id: 'under4', scene: 'troop', act: 'V', name: 'V · Among the hooves' },
  { frames: 36, id: 'above4', scene: 'troop', act: 'V', name: 'V · From above, into the wheel' },
  { frames: 45, id: 'wheel4', scene: 'troop', act: 'V', name: 'V · The troop wheels' },
  { frames: 36, id: 'closing6', scene: 'joust', act: 'VI', name: 'VI · Two riders at each other' },
  { frames: 24, id: 'face6', scene: 'joust', act: 'VI', name: 'VI · The board comes up' },
  { frames: 24, id: 'pass6', scene: 'joust', act: 'VI', name: 'VI · The blow on the board' },
  { frames: 45, id: 'fall6', scene: 'joust', act: 'VI', name: 'VI · Back over the croup' },
  { frames: 27, id: 'on6', scene: 'joust', act: 'VI', name: 'VI · His horse runs on' },
  { frames: 24, id: 'groups7', scene: 'clash', act: 'VII', name: 'VII · The southern riders come on' },
  { frames: 24, id: 'fronts7', scene: 'clash', act: 'VII', name: 'VII · The northern front rank' },
  { frames: 36, id: 'first7', scene: 'clash', act: 'VII', name: 'VII · The first to meet' },
  { frames: 54, id: 'clash7', scene: 'clash', act: 'VII', name: 'VII · Through each other' },
  { frames: 45, id: 'after7', scene: 'clash', act: 'VII', name: 'VII · The ground afterwards' },
  { frames: 30, id: 'line5', scene: 'foot', act: 'VIII', name: 'VIII · The line of boards' },
  { frames: 27, id: 'arrow5', scene: 'foot', act: 'VIII', name: 'VIII · An arrow in a board' },
  { frames: 42, id: 'cut5', scene: 'foot', act: 'VIII', name: 'VIII · The cut from the saddle' },
  { frames: 30, id: 'bowl8', scene: 'foot', act: 'VIII', name: 'VIII · Bowled over' },
  { frames: 100, id: 'held5', scene: 'foot', act: 'VIII', name: 'VIII · Pulled up' },
  { frames: 48, id: 'off', scene: 'foot', act: 'off', name: 'Getting off: the leg back over the croup' },
  { frames: 60, id: 'offClose', scene: 'foot', act: 'off', name: 'Getting off: down, and he stands by his horse' },
  { frames: 126, id: 'hurryOff', scene: 'hurryOff', act: 'quickOff', name: 'Getting off, quick: off before his horse has stopped, and away with his sword out' },
  { frames: 96, id: 'hurryOff2', scene: 'hurryOff', act: 'quickOff', name: 'Getting off, quick: the captain from his tall horse, down its side on one hand, the drop and the landing' },
], { fps: FPS });
/** Each shot's start by its id, and the film's end. */
export const T = { ...Object.fromEntries(CUT.map(s => [s.id, s.at])), end: CUT.end };
export const actAt = act => CUT.find(s => s.act === act).at;
export const actEnd = act => { const i = CUT.findLastIndex(s => s.act === act); return CUT[i + 1]?.at ?? CUT.end; };

/** What a chapter says before its text: the calm way on and off against the quick one. */
const ACT_NAME = { on: 'calm', off: 'calm', quickOn: 'quick', quickOff: 'quick' };
const LABEL = {
  on: 'Getting on (a southern horse of 1.22): he walks up, takes the saddle front and back, puts his foot in the stirrup, springs, his arms lift him, the leg over the croup, down into the saddle, the reins gathered · not in the reference: a real mount, 2-3 s from the stirrup to the saddle',
  off: 'Getting off (the captain\'s tall horse of 1.65): the leg back over the croup, down its side on straight arms, he lands with his knees giving, and he stands by his horse with the reins',
  quickOn: 'Getting on in a hurry, as a soldier does at war (a southern horse of 1.22, then a northern one of 1.42, already walking): he runs in beside it, hands on the saddle, both feet down, a crouch of 3 frames, the spring (his arms carry about half his weight up), the right leg swung up behind and over the croup, and away: about 1.2-1.4 s from his hands on the saddle to the seat (calm: 2.3-2.6 s) · no stirrup',
  quickOff: 'Getting off in a hurry, as a soldier does at war (a northern horse of 1.42, then the captain\'s tall 1.65): a hand on the pommel, the leg over the croup while the horse is still moving, (from the tall horse: down its side on that hand), a drop in gravity\'s time, the knees giving, and he runs on with his sword out; the horse stops by itself',
  0: 'Three horses, three sizes under riders of one height (1.09, 1.27 and 1.47 times the old horse: the south\'s, the north\'s and the captain\'s): at one speed the big horse canters and the small one gallops, in the same frames a stride',
  I: 'One horse, four gaits: walk 31 frames a stride (four beats), trot 20 (diagonal pairs), canter 15 (three beats), gallop 12 (hinds, fores, 3-4 frames in the air) · ref HA 77.60-78.57 s',
  II: 'A rider: the start, the gallop at the lens, a turn leaning in 30 degrees, a stop on sliding hinds, a rear held 16 frames · ref HA 16.9-18.2, 24.0-25.3 s',
  III: 'Hunted: he looks back, ducks down beside the neck in 6 frames, and the arrow goes by where his back was · ref HA 7.5-14.6 s',
  IV: 'From the saddle: loosed at the top of the stride into a mark; then to the rear, into the rider who hunts him: off his horse, and the horse runs on · ref HA 38.8-39.8 s',
  V: 'A troop of ten: nobody in step, 1-2 lengths apart, wheeling as a body · ref HA 25.4-29.1, 45-48 s',
  VI: 'Two riders at each other: the cut lands on his board and he goes back over the croup, lands, slides, lies · ref HA 36.0-37.0, 40.0-41.6 s',
  VII: 'Two groups meet and ride through each other: a board struck, a cut ducked, a rider cut down, a rider shot down; the ground afterwards · ref HA 32.4-34.1, 41.6-43.4 s',
  VIII: 'Horse against foot: an arrow in a board, a cut that ends its man, a man bowled over by a horse, pulled up to a rear · ref HA 48.5-58.5, 87-90 s',
};
export const HORSE_RIDING_STORY = {
  id: 'skilltest-horse-riding',
  title: '骑',
  englishTitle: 'THE RIDE',
  tagline: 'Walk · Trot · Canter · Gallop',
  brand: 'BLOCKYLAND PICTURES  ·  HORSE RIDING SKILL TEST',
  duration: CUT.end,
  fps: FPS,
  posterTime: T.gallop + .8,
  noTitle: true,
  noEndCard: true,
  audioDir: null,
  lens: { fstop: 4 },
  lines: [],
  labels: Object.entries(LABEL).map(([act, text]) => ({ from: actAt(act) + .05, to: actEnd(act) - .05, text: `${ACT_NAME[act] ?? act} · ${text}` })),
  moral: { zh: '', en: '' },
};
