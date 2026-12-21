// Skill test story for film/guides/FACIAL_ACTING.md (a face of separate pieces on a clean pixel skin, that reads at
// film distance and changes inside a shot, led by the eyes). Each act is paired with shots of the reference
// outputs/references/pillager-invasion (film/references/pillager-invasion/NOTES.md): the same kind of moment, shot size and timing, with our own
// characters (Wren, a scout; Bram, an old gate sergeant: facialActingCast.js), costumes and set (a watch-post).
//   Before  (0.0 - 3.2 s)   The same two-shot with the painted faces the films had: one expression, held
//   Act I   (3.2 - 7.2 s)   A low two-shot close-up at dusk, a fire behind, a slow push-in: she lies back groggy on her
//                           elbows across the frame, he kneels over her; his eyes go up, his head comes up in 6 frames, a beat, a blink,
//                           his brows rise and his mouth drops open, his eyes are wide; she follows 6 frames after him
//                                                                           [reference shot 1, 0.67-4.5 s at 30 fps]
//   Act II  (7.2 - 9.5 s)   A close-up from below with a Dutch tilt of 12 degrees: a cocked brow and a look aside, then
//                           the eyes come to the front, the brows drop into a scowl in 3 frames, the half-smile stays,
//                           the head dips, a fist comes up              [reference shot 11, 24.73-25.27 s]
//   Act III (9.5 - 19.5 s)  She speaks, he listens: surprise, a doubtful side-eye, his own line, a smile; the listener's
//                           face on screen for each reaction               [reference shots 20, 21: a head that acts]
//   Act IV  (19.5 - 33.5 s) The catalogue in motion: one face through thirteen emotions, each change eyes first
// Round 04 (the user, 2026-12-04: "The faces of different people are too similar ... the faces should fit the setup of
// the character"): a court of eight in a hall (facialActingCast.js buildCourt), each face made from who the person is.
//   Act V   (33.5 - 37.5 s) BEFORE: the eight on today's one layout, a slow track along the line: one face, eight paints
//   Act VI  (37.5 - 41.5 s) AFTER: the same track, every face its own
//   Act VII (41.5 - 57.5 s) The hardest pairs side by side, each face acting one beat that fits it:
//                           the emperor and the chancellor at his shoulder (disdain; a wary counsellor), the queen and
//                           the consort (composure; a thin smile), the veteran and the recruit of one army (a grim
//                           squint; open fear), the lord and the old regent (stern; weary)
import { syllableEnvelope } from '../cineFaceAct.js';

const LINES = [
  { id: 'L1', face: 'wren', start: 10.0, est: 2.3, emotion: 'fear', amount: .7, to: 'bram', en: 'Riders on the north road. Forty, maybe more.', zh: '北路有骑兵。四十骑，也许更多。',
    react: [{ who: 'bram', emotion: 'surprise', at: 1.0 }, { who: 'bram', emotion: 'doubt', at: 2.25 }] },
  { id: 'L2', face: 'bram', start: 13.0, est: 1.5, emotion: 'doubt', to: 'wren', after: 'doubt', en: 'Forty? In this snow?', zh: '四十骑？这么大的雪？' },
  { id: 'L3', face: 'wren', start: 15.0, est: 1.9, emotion: 'resolve', to: 'bram', after: 'resolve', en: 'I counted their torches myself.', zh: '火把是我亲眼数的。',
    react: [{ who: 'bram', emotion: 'smile', at: 1.6 }] }, // 16.6 s: 7 frames into his shot (cut 16.3), arrived and held 7 frames before the cut at 17.1
  { id: 'L4', face: 'bram', start: 17.6, est: 1.3, emotion: 'resolve', to: 'wren', after: 'resolve', en: 'Then we hold the gate.', zh: '那就守住城门。',
    react: [{ who: 'wren', emotion: 'smile', at: .95 }] },
  // Act VII: the court. Each line is said to the other of the pair, and the listener's face answers it with its own beat
  { id: 'L5', face: 'chancellor', start: 41.85, est: 2.1, emotion: 'doubt', amount: .7, to: 'emperor', after: 'listening', en: 'The northern lords will not kneel, Majesty.', zh: '北方诸侯不肯跪拜，陛下。',
    react: [{ who: 'emperor', emotion: 'contempt', at: 1.25 }] },
  { id: 'L6', face: 'consort', start: 45.85, est: 1.7, emotion: 'thinSmile', to: 'queen', after: 'thinSmile', en: 'You look tired, my queen.', zh: '王后看起来累了。',
    react: [{ who: 'queen', emotion: 'notice', amount: .35, at: .75 }, { who: 'queen', emotion: 'composure', at: 1.35 }] },
  { id: 'L7', face: 'recruit', start: 49.85, est: 1.6, emotion: 'fear', amount: .85, to: 'veteran', after: 'fear', en: 'How many of them are there?', zh: '他们有多少人？',
    react: [{ who: 'veteran', emotion: 'grimSquint', at: 1.0 }] },
  { id: 'L8', face: 'regent', start: 53.85, est: 2.0, emotion: 'weary', to: 'lord', after: 'weary', en: 'I have buried three kings, my lord.', zh: '我已葬过三位国王了，大人。',
    react: [{ who: 'lord', emotion: 'resolve', amount: .8, at: 1.3 }] },
];
/** Beats the catalogue does not name, written as poses (cineFaceAct.js FACE_REST channels; the bearing is added). */
export const COURT_POSES = {
  thinSmile: { lidU: .3, lidL: .16, browY: .04, browAsym: .35, smile: .32, smirk: .9, mouthW: 2.1, headRoll: .05, headPitch: .04 },  // pleased with what she knows
  composure: { lidU: .26, lidL: .04, browY: -.04, smile: .1, headPitch: .09 },                                                   // the chin up a little, nothing given away
  grimSquint: { lidU: .5, lidL: .32, browY: -.42, browTilt: 11, smile: -.22, headPitch: -.05 },                                  // he has seen how many
  weary: { lidU: .48, browY: .12, browTilt: -11, smile: -.26, headPitch: -.07, gazeY: -.2 },                                     // the inner ends of the brows up, the lids heavy
};
for (const l of LINES) if (COURT_POSES[l.emotion]) l.emotion = COURT_POSES[l.emotion];
for (const l of LINES) { if (COURT_POSES[l.after]) l.after = COURT_POSES[l.after]; for (const r of l.react ?? []) if (COURT_POSES[r.emotion]) r.emotion = COURT_POSES[r.emotion]; }
/** The court's order in the hall, left to right as the lens sees it; the pairs stand together. */
export const COURT_LINE = ['regent', 'lord', 'emperor', 'chancellor', 'queen', 'consort', 'veteran', 'recruit'];
export const COURT_PAIRS = [['emperor', 'chancellor'], ['queen', 'consort'], ['veteran', 'recruit'], ['regent', 'lord']];

export const SHEET = ['neutral', 'groggy', 'notice', 'surprise', 'alarm', 'fear', 'resolve', 'fury', 'contempt', 'doubt', 'smile', 'joy', 'grief'];
export const TIMES = { before: 0, act1: 3.2, act2: 7.2, act3: 9.5, act4: 19.5, sheetStep: 1.0, act5: 33.5, act6: 37.5, act7: 41.5, pair: 4.0, end: 57.5 };

export const FACIAL_ACTING_STORY = {
  id: 'skilltest-facial-acting',
  title: '眉眼',
  englishTitle: 'BROW AND EYE',
  tagline: 'Eyes first · brows · mouth · head',
  brand: 'BLOCKYLAND PICTURES  ·  FACIAL ACTING SKILL TEST',
  duration: TIMES.end,
  fps: 24,
  posterTime: 6.2,
  noTitle: true,
  noEndCard: true,
  english: true,
  gestures: true, // a speaker's hand and a listener's shoulders move with the voice (CHARACTER.md "Talking and listening")
  audioDir: null,
  lens: { fstop: 2.0 },
  lines: LINES,
  draftManifest: Object.fromEntries(LINES.map(l => [l.id, { duration: l.est, envelope: syllableEnvelope(l.est, l.start) }])),
  labels: [],
  // what each part shows and the reference shot it is paired with (drawn by the film's overlay)
  acts: [
    { from: 0, to: 3.2, text: 'BEFORE · painted faces as the films had them: one expression, held' },
    { from: 3.2, to: 7.2, text: 'ACT I · groggy → notices → alarm  ·  ref: pillager-invasion shot 1 (0.67-4.5 s)' },
    { from: 7.2, to: 9.5, text: 'ACT II · brows drop into a scowl, half-smile, Dutch tilt  ·  ref: shot 11 (24.7-25.3 s)' },
    { from: 9.5, to: 19.5, text: 'ACT III · a listener reacts: surprise → doubt → smile  ·  ref: shots 20-21 (40.5-43.2 s)' },
    { from: 19.5, to: 33.5, text: 'ACT IV · the catalogue: thirteen emotions, a second each' },
    { from: 33.5, to: 37.5, text: "ACT V · BEFORE: eight people on today's one layout: one face in eight colours" },
    { from: 37.5, to: 41.5, text: 'ACT VI · AFTER: every face its own, made from who the person is (faceFor)' },
    { from: 41.5, to: 45.5, text: 'VII · an emperor and the man at his shoulder: disdain / a wary counsellor' },
    { from: 45.5, to: 49.5, text: 'VII · a queen and the consort: composure / a thin smile' },
    { from: 49.5, to: 53.5, text: "VII · one army: a recruit's open fear / a veteran's grim squint" },
    { from: 53.5, to: 57.5, text: 'VII · a lord and an old regent: weary / stern' },
  ],
  moral: { zh: '', en: '' },
};
