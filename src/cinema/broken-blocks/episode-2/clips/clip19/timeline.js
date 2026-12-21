import { sequence } from '../../../../cineShots.js';

// Clip 19 (IV.1, the knife at Kestrel, about 59 s), the speed process, 2026-12-11; rebuilt for B-35 (2026-12-15, the user: the background of the war shown, and the dagger a surprise at the signing; STORY IV.1 as rewritten that day).
// Under Haldor's boast (ha-boast) the three years of war: Qi's host breaking Luvale's line, battle after battle, Luvale's men running, her banner in the grass; Kestrel, where Luvale's party waits at the altar with the treaty
// laid on it; Haldor struts up polishing his buckle. Under Galen's aside (ga-cost) its cost: the treasury half empty, Qi's wounded on the road home, Qi's banner planted in Luvale's wheat. Then the signing: Haldor stamps Qi's
// seal on the treaty with a flourish and slides it across; Lucian, grey-faced, cannot touch it; Corin steps out of his guard, round the altar's east end to the treaty at Haldor's side, bends over it and reaches for Luvale's
// seal; Haldor leans back, his hand on his buckle, grinning, and gloats (ha-gloat); mid-laugh Corin's hand comes up from the treaty with a short bronze dagger from his sleeve, takes the sleeve and sets the blade under his chin;
// the grin freezes. Then as before: the guards draw, ke-knife, the field, Haldor gives in through his teeth (ha-ke), the freeze. The end state is clip 20's start, unchanged.
// PLAN (film seconds; the one table the clip is built from):
//    0.00 war1 a melee line  1.13 duelA / 1.73 duelB a Qi man's board, his cut  2.53 cost a Qi man struck down  3.33 riders Qi's riders at Luvale's line ("Three years, Bors--battle after battle!"; caption)   [B-44]
//    4.47 rout Luvale's line breaks  5.47 knees a Luvale man on his knees  6.97 bnr her banner in the grass ("And at last Luvale is on her knees.")
//    8.17 est    Kestrel: Luvale waits at the altar, the treaty on it, Qi's party comes up (caption)        10.60 strut  Haldor up to the altar, polishing his buckle ("...signs his border fields over to me!")
//   13.70 gal    Galen, low to Bors, wincing ("Three years of victories...")                                   17.40 tre    the treasury half empty ("...paid for with our gold")
//   19.30 trudge Qi's wounded on the road home ("and our men.")                                                21.20 plant  Qi's banner new in Luvale's wheat ("A costly strip of wheat.")
//   23.40 stamp  Haldor stamps the treaty with a flourish and slides it across                               26.70 luc    Lucian, grey-faced, cannot touch it
//   28.30 cor    Corin out of the guard, round the altar's east end to the treaty, bending to it            32.00 gloat  Haldor leans back, hand on his buckle ("Go on, sign it--")
//   34.60 sign   Corin over the treaty, his hand to Luvale's seal                                            36.70 gloat2 "...so every realm can read it... Ha! At last, Qi wins!"; mid-laugh the blade comes up under his chin
//   41.27 grab   the sleeve taken (BODY S11), the blade at his chin                                         42.43 snap   the snap zoom on the blade        43.03 field   Luvale's stolen field (B-33)
//   44.53 draw   Qi's guards draw, one after another                                                         46.43 ck     Corin, locked in        50.63 ha  Haldor sweats (ha-ke)        55.63 wide  the freeze        58.63 end
export const FPS = 30;
// (B-44, 2026-12-17, the user: "It should be showing flash shots of battles, but instead just soldiers running without weapons ... The line is about 3 years of wars, not a running contest")
// The war years, 0-8.17 s as before, are now eight flashes of battles (clip19/war.js; ANNOTATED_STORY "Round B-44"): the boast's first half "Three years, Bors--battle after battle!" (0-4.47 s) shows Qi's years of
// victories and their price: war1 a melee line, duelA / duelB a Qi man's board taking a cut and his cut answering, cost a Qi man struck down, riders a charge at Luvale's braced line; the second half "And at last Luvale is on
// her knees." (4.47-8.17 s): rout Luvale's line breaking, knees a Luvale man on his knees, his sword let go, bnr her banner in the grass.
export const parts = [['war1', 34], ['duelA', 18], ['duelB', 24], ['cost', 24], ['riders', 34], ['rout', 30], ['knees', 45], ['bnr', 36], ['est', 73], ['strut', 93], ['gal', 111], ['tre', 57], ['trudge', 57], ['plant', 66],
  ['stamp', 99], ['luc', 48], ['cor', 111], ['gloat', 78], ['sign', 63], ['gloat2', 121], ['gloat3', 33], ['grab', 18], ['snap', 18], ['field', 45], ['draw', 57], ['ck', 126], ['ha', 150], ['wide', 90]];
export const SHOTS = sequence(0, parts.map(([name, frames]) => ({ name, scene: 'kestrel', frames })), { fps: FPS });
export const END = SHOTS.end, FRAMES = Math.round(END * FPS);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
// the fights' own clocks (frames from each pair's start; a pair is the sword-fight kit's scene, one function of its own time, and each flash shows a window of it: `from` is the pair frame the shot opens on)
export const PAIRS = { duel: { f1: 14, f2: 40 }, cost: { f1: 14, f2: 40 }, knees: { f1: 14, f2: 40 } };
export const WIN = { duelA: { pair: 'duel', from: 6 }, duelB: { pair: 'duel', from: 30 }, cost: { pair: 'cost', from: 31 }, knees: { pair: 'knees', from: 30 } };
/** film time of a pair frame in the shot that shows it (a blow's hit, a fall's landing): for the picture and the sound */
export const atPair = (shot, pairFrame) => +(S[shot] + (pairFrame - WIN[shot].from) / FPS).toFixed(3);
export const TAKE = { boast: 12.27, cost: 9.71, gloat: 9.85, kn: 8.93, ha: 5.01 };    // the real takes (OpenRouter; ha-boast, ga-cost, ha-gloat 2026-12-15; ha-gloat-cut2 is ha-gloat's first 9.85 s, cut mid-laugh as the point arrives under his chin (B-35b; ha-gloat-cut, 9.42 s, cut at 'wins!'): the laugh choked off)
export const E = {
  HB: .35, GC: 13.4,           // ha-boast, ga-cost start
  WALK0: 6.0, WALK1: 14.2,     // Haldor's walk, the south path's flat top (z 11.2) to his stamping place at the altar's south face
  PUFF: 12.1,                  // his chest goes out
  WINCE: 14.6,                 // Galen winces
  STAMP: 23.75,                // the seal starts its flourish (down 18 frames on)
  PUSH: 24.55,                 // his hand to the sheet's edge (the stamp's end); it slides across
  BACK0: 25.95, BACK1: 26.75,  // he steps back from the altar
  STEP: 28.4,                  // Corin steps out of the guard
  ARRIVE: 31.1,                // Corin at the altar's south-east corner, by Haldor
  BEND: 31.15,                 // he bends over the treaty
  HG: 31.433,                  // ha-gloat (the cut take) starts
  REACH: 35.0,                 // his hand goes to Luvale's seal
  REV: 40.733,                 // mid-laugh: the hand comes up with the dagger
  BLADE0: 40.733, BLADE1: 41.283,   // the blade up from the treaty to Haldor's chin
  GRAB: 41.9,    // (B-35b re-time: after the blade is under his chin (41.283) and his alarm, 2 frames after the cut to `grab` (41.833); was 41.37)                 // his left hand takes the sleeve (BODY S11's strike lands)
  KN: 41.633,                  // ke-knife starts
  DRAW: [44.583, 44.933, 45.283],   // the three Qi guards' draws (each starts here; .55 s long), after the field's cutaway
  HA: 51.033,                  // ha-ke starts
  SWEAT: 41.8,                 // the sweat begins (as before, .45 s after the sleeve is taken)
};
// the captions (STORY_CONSISTENCY rule 16; CONTINUITY section 7): the war years on the first battle, the place and the year on the first altar wide
export const LABELS = [{ from: .2, to: 3.6, text: 'Luvale\'s border · 684–681 BC  /  鲁国边境 · 公元前684—前681年' }, { from: S.est + .2, to: S.est + 3.6, text: 'Kestrel · the peace altar · 681 BC  /  柯 · 盟坛 · 公元前681年' }];
export const LINES = [
  { id: 'ha-boast', who: 'haldor', face: 'haldor', start: E.HB, en: 'Three years, Bors—battle after battle! And at last Luvale is on her knees. Today Lucian signs his border fields over to me!',
    parts: [{ at: 0, en: 'Three years, Bors—battle after battle!', zh: '三年了，鲍叔——一仗接一仗！' }, { at: 4.13, en: 'And at last Luvale is on her knees.', zh: '鲁国总算跪下了。' }, { at: 7.91, en: 'Today Lucian signs his border fields over to me!', zh: '今天，鲁侯就要把边境的田土签给寡人！' }] },
  { id: 'ga-cost', who: 'galen', face: 'galen', start: E.GC, en: 'Three years of victories... and every one paid for with our gold and our men. A costly strip of wheat.',
    parts: [{ at: 0, en: 'Three years of victories...', zh: '三年连胜……' }, { at: 2.87, en: 'and every one paid for with our gold and our men.', zh: '每一仗都是拿国库的金子、拿齐国的子弟换来的。' }, { at: 8.01, en: 'A costly strip of wheat.', zh: '这一块麦田，代价太大了。' }] },
  { id: 'ha-gloat-cut2', who: 'haldor', face: 'haldor', start: E.HG, en: 'Go on, sign it—nice and clear, so every realm can read it... Ha! At last, Qi wins!',
    parts: [{ at: 0, en: 'Go on, sign it—nice and clear, so every realm can read it...', zh: '签吧——签清楚点，让天下诸侯都看个明白……' }, { at: 6.89, en: 'Ha! At last, Qi wins!', zh: '哈！总算是齐国赢了！' }] },
  { id: 'ke-knife', who: 'corin', face: 'corin', start: E.KN, en: 'Give Luvale back her stolen fields, or give this altar your blood. Choose, Duke of Qi.',
    parts: [{ at: 0, en: 'Give Luvale back her stolen fields,', zh: '还我鲁国田土，' }, { at: 3.7, en: 'or give this altar your blood.', zh: '否则便在这祭坛上流血。' }, { at: 6.75, en: 'Choose, Duke of Qi.', zh: '齐侯，选吧。' }] },
  { id: 'ha-ke', who: 'haldor', face: 'haldor', start: E.HA, en: 'Fine! Fine! Take your dirt—just get that blade off my throat!',
    parts: [{ at: 0, en: 'Fine! Fine!', zh: '给！给！' }, { at: 1.75, en: 'Take your dirt—', zh: '田土还给鲁国——' }, { at: 3.25, en: 'just get that blade off my throat!', zh: '先把刀拿开！' }] },
];
