import { sequence } from '../../../../cineShots.js';

// Clip 20 (IV.2-IV.3: the forced seal, the angry ride home, Goldport's war room, the kept word, the envoys), the speed process; REBUILT 2026-12-15 for B-36 (the user: after the forced signing Haldor goes back in anger, the talk with
// Galen is in Goldport and shown with scenes, "flags are floating instead of being held in hand ... should never happen"). STORY IV.2-IV.3 as rewritten that day.
// PLAN (film seconds, the shot starts as the frames tile them; takes: co-seal 3.99, ha-storm 2.79, ha-renege3 7.11, ga-ke 15.64, ha-ke-give 7.26, en-wait 4.48 / 4.03 / 2.40; END 84.73):
//   KESTREL  0.00 lay    Lucian round the altar's east end with the second sheet (clip 19's last frame, its `wide` crane continued)    2.40 lay2  he lays it beside the first    4.00 co    Corin: "Now seal it." (co-seal from 3.9)
//    5.30 stamp  Haldor's shaking LEFT hand takes up Qi's seal, stamps the sheet (down 8.07), the blade at his chin on every frame    8.90 low   Corin lowers the blade, steps back; Haldor bolts    10.70 dive  behind Bors's board, his hand at his throat
//   12.70 look   his eyes round the hill    14.30 host   Luvale's host at the hill's foot (a long lens over the platform)    16.30 storm  "Back to Goldport. NOW!" (ha-storm 16.45), purple with rage    19.30 down  the party after him, off the platform
//   22.50 rideA  Qi's company rides home (HORSE S4)    26.50 rideB  Haldor's face like thunder (HORSE S4 from ahead, the rage's tilt)
//   GOLDPORT 29.10 wr0 the war room: Haldor paces before the map    32.07 knife (9-frame flash) the blade at his throat    32.37 wr1 "doesn't count!" (the lens west of him, he walks to it)    33.77 wr1b he turns east, "Ride to our men..." (the lens east of him)
//   34.93 fld1  Qi's swordsmen guarding the banner in Luvale's wheat    36.43 wr2  "hold every pebble!", Galen steps in round the messenger    38.53 stop  Galen between (ga-ke from 38.53)    40.13 h1  Haldor stung    41.13 gal  "Trade your word for"    42.43 patch  the wheat, "a tiny patch of dirt"
//   43.93 h2 "just to save face"    45.43 fJin 46.43 fQin 47.43 fChu  the rulers of the realms turn cold ("every realm under heaven"; caption Jin Qin Chu)    48.93 map  the carved map, Qi alone ("you lose the whole world")    53.13 gal2  "Give them the land!"
//   54.53 throat 55.53 eyes 56.33 maplook 56.60 slam  (the silence 54.17-57.12: 2.95 s)  58.37 give 60.47 give2 ("I, Haldor of Qi, keep my word!" is 60.5-64.0 on his face; the messenger takes the deeds up at the table's east end, out of the picture but for his hand) (ha-ke-give from 56.85)    64.23 gallop  the messenger out of Goldport with the deeds (snap-cut)
//   66.83 leave  Qi's banner out of Luvale's wheat (in the guard's fist), its swordsmen march off, the farmer walks back    72.33 gate1  75.93 gate2  80.33 gate3  the envoys ride in under their banners, each banner IN ITS RIDER'S FIST on every frame (the origin of the held group is the fist: sets.js banner); end 84.73
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const parts = [['lay', 2.4], ['lay2', 1.6], ['co', 1.3], ['stamp', 3.6], ['low', 1.8], ['dive', 2.0], ['look', 1.6], ['host', 2.0], ['storm', 3.0], ['down', 3.2], ['rideA', 4.0], ['rideB', 2.6],
  ['wr0', 2.95], ['knife', .3], ['wr1', 1.4], ['wr1b', 35 / 30], ['fld1', 1.5], ['wr2', 2.1], ['stop', 1.6], ['h1', 1.0], ['gal', 1.3], ['patch', 1.5], ['h2', 1.5], ['fJin', 1.0], ['fQin', 1.0], ['fChu', 1.5], ['map', 4.2], ['gal2', 1.4],
  ['throat', 1.0], ['eyes', .8], ['maplook', .25], ['slam', 1.75], ['give', 2.1], ['give2', 3.75], ['gallop', 2.6], ['leave', 5.5], ['gate1', 3.6], ['gate2', 4.4], ['gate3', 4.4]];
export const PLACE = { lay: 'kestrel', lay2: 'kestrel', co: 'kestrel', stamp: 'kestrel', low: 'kestrel', dive: 'kestrel', look: 'kestrel', host: 'kestrel', storm: 'kestrel', down: 'kestrel', rideA: 'ride', rideB: 'ride', knife: 'kestrel',
  fld1: 'field', patch: 'field', leave: 'field', fJin: 'realm', fQin: 'realm', fChu: 'realm', gallop: 'gate', gate1: 'gate', gate2: 'gate', gate3: 'gate' };
export const placeOf = name => PLACE[name] ?? 'war';
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'war', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const TAKE = { cs: 3.99, hs: 2.79, hr: 7.11, gk: 15.64, hg: 7.26, e1: 4.48, e2: 4.03, e3: 2.40 };    // the real takes (OpenRouter: co-seal, ha-storm, ha-renege3 2026-12-15; the rest as before)
export const E = {
  // ---- Kestrel (clip 19's last frame at t = 0: Corin's blade under Haldor's chin, Qi's three guards drawn, the treaty and Qi's seal on the altar)
  TAKE_L: .3,              // Lucian's hand into his robe at his breast: the second sheet comes out in his fist
  L0: .25, L1: 3.5,        // he walks round the altar's east end (a stride of 1.7 m/s); there at 3.5
  PUTL: 3.5,               // the putDown starts (its down mark at +.5 = 4.0, the cut to co)
  CO: 3.9,                 // co-seal starts ("Now seal it." 4.17-4.71; "Luvale's fields, back to Luvale." 5.59-7.69)
  MOVE: 4.9,               // Haldor steps to the altar (there by MOVE + .9), Corin turning on the spot with him, the blade at his chin by his per-frame solve
  PICK: 5.8,               // Haldor's LEFT hand to Qi's seal on the first sheet (G.pickUp: the hand on it at +.57, the seal his from +.67)
  HOVER: 6.87,             // the seal over the second sheet, the hand shaking (0.7 s)
  PUTH: 7.57,              // his putDown starts (its down mark at +.5 = DOWN)
  LOWER: 8.9,              // Corin brings the blade down (hip by 9.75)
  BACK: 9.4,               // he steps back into Luvale's ranks
  DIVE: 9.4,               // Haldor bolts behind Bors
  SHIELD: 9.0,             // Bors's board comes up
  CLUTCH: 10.5,            // Haldor's right hand to his throat
  LOOK0: 12.7,             // his eyes round the hill
  STORM: 16.45,            // ha-storm starts
  GO: 17.6,                // he strides off
  // ---- Goldport
  RE: 31.2,                // ha-renege3 starts
  KNIFE: 32.05,            // the 9-frame flash
  GALEN: 36.2,             // Galen steps in from the south-east of the room (there by GK)
  GK: S.stop,              // ga-ke starts (its last word ends GK + 15.64 = 54.17)
  THROAT: 54.55,           // Haldor's left hand to his throat
  TAKE: 55.9,              // the hand to his belt for the deeds
  PUT: 56.45,              // the putDown starts: the deeds are the table's at +.5 = 56.95
  HG: 56.85,               // ha-ke-give starts (its first word at +.27 = 57.12: the silence is 54.17-57.12, 2.95 s)
  MSG: 60.5,               // the messenger takes the deeds up
  EN1: S.gate1 + .4, EN2: S.gate2 + 1.5, EN3: S.gate3 + 1.4,   // the envoys' murmur, one after another
};
E.DOWN = E.PUTH + 15 / 30;  // the seal lands on the second sheet (the thud, 8.07)
// the captions (STORY_CONSISTENCY rule 16; CONTINUITY section 7; B-33, B-36): the realms on their rulers' flashes, the envoys on the first wide
export const LABELS = [{ from: S.fJin + .05, to: S.fJin + 2.95, text: 'Jin · Qin · Chu  /  晋 · 秦 · 楚' }, { from: S.gate1 + .45, to: S.gate1 + 3.55, text: 'Envoys of the smaller realms  /  小国使节' }];
export const LINES = [
  { id: 'co-seal', who: 'corin', face: 'corin', start: E.CO, en: "Now seal it. Luvale's fields, back to Luvale.",
    parts: [{ at: 0, en: 'Now seal it.', zh: '盖印吧。' }, { at: 1.45, en: "Luvale's fields, back to Luvale.", zh: '鲁国的田，还给鲁国。' }] },
  { id: 'ha-storm', who: 'haldor', face: 'haldor', start: E.STORM, en: 'Back to Goldport. NOW!', parts: [{ at: 0, en: 'Back to Goldport.', zh: '回临淄！' }, { at: 1.95, en: 'NOW!', zh: '马上！' }] },
  { id: 'ha-renege3', who: 'haldor', face: 'haldor', start: E.RE, en: "A promise made at knifepoint doesn't count! Ride to our men in Luvale's fields—tell them to hold every pebble!",
    parts: [{ at: 0, en: "A promise made at knifepoint doesn't count!", zh: '刀架脖子上说的话不算数！' }, { at: 2.8, en: "Ride to our men in Luvale's fields—", zh: '快马去传令——' }, { at: 4.98, en: 'tell them to hold every pebble!', zh: '鲁国那片田，一寸也不许让！' }] },
  { id: 'ga-ke', who: 'galen', face: 'galen', start: E.GK, en: 'Stop, my lord! Trade your word for a tiny patch of dirt just to save face, and every realm under heaven will know Qi is faithless. Lose their trust, and you lose the whole world. Give them the land!',
    parts: [{ at: 0, en: 'Stop, my lord!', zh: '住手，君上。' }, { at: 2.4, en: 'Trade your word for a tiny patch of dirt just to save face,', zh: '贪图眼前一点小利图一时痛快，' }, { at: 6.85, en: 'and every realm under heaven will know Qi is faithless.', zh: '便在天下诸侯面前失尽信用，' },
      { at: 10.75, en: 'Lose their trust, and you lose the whole world.', zh: '失掉天下之援。' }, { at: 14.75, en: 'Give them the land!', zh: '不如给他！' }] },
  { id: 'ha-ke-give', who: 'haldor', face: 'haldor', start: E.HG, en: "Luvale's fields are Luvale's. I, Haldor of Qi, keep my word!",
    parts: [{ at: 0, en: "Luvale's fields are Luvale's.", zh: '鲁国田土，归于鲁国。' }, { at: 3.6, en: 'I, Haldor of Qi, keep my word!', zh: '我，齐国小白，一言九鼎！' }] },
  { id: 'en-wait1', who: 'envoyA', face: 'env0', start: E.EN1, en: 'Wait—he kept a promise made at knifepoint?!', zh: '等等——刀架脖子上的诺言他都照守不误？！' },
  { id: 'en-wait2', who: 'envoyB', face: 'env1', start: E.EN2, en: "If Qi's word is that solid...", zh: '齐国若真如此守信……' },
  { id: 'en-wait3', who: 'envoyC', face: 'env2', start: E.EN3, en: 'we can trust their banner!', zh: '这面齐旗，咱们跟定了！' },
];
