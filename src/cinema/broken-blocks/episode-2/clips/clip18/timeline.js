import { sequence } from '../../../../cineShots.js';

// Clip 18 (III.7, the treasury at night, about 27 s), the speed process, 2026-12-11. Goldport's treasury, lamplit: Galen stamps tax ledgers at his desk and never stops; Bors comes in and whispers to him
// (ba-wait); Haldor sits bruised beside his dented helmet on a stool, nursing his bruise, then dozing; Galen answers calmly (ga-wait), a small smile on "wait".
// PLAN (film seconds; the one table the clip is built from).
//   0-3.0 est   the room, Bors crossing to the desk, Haldor and his helmet far left, Galen stamping       3.0-7.0 two   Bors leans in to Galen (ba-wait from 2.6), Galen stamps     7.0-11.8 hal  Haldor nurses his bruise, then dozes: "He's finally starting to respect you"
//  11.8-16.4 gal  Galen, calm (ga-wait from 13.2: "Not yet. Our duke is stubborn and proud.")              16.4-21.6 two2 the two from the north: "Bruises alone won't cure him-- we keep Qi running in the dark,"
//  21.6-27.7 gal2 Galen's close-up, the small smile on "and wait for the moment he sees it with his own eyes."
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// (B-28, OPPS-clip18 row 1: CAMERA_SHOTS S12's flash montage, cameraShotsStory.js:74-77: two 9-frame flashes under "Two campaigns, two humiliations...": fR Longspoon's rout, fG Haldor's gallop for the gate with
//  arrows in his shield (clips/flashes/routs.js, shared with clip 21); the whispered two-shot runs on round them (two, twoA, twoB: one lens))
export const parts = [['est', 3.0], ['two', .4], ['fR', .3], ['twoA', .6], ['fG', .3], ['twoB', 2.4], ['hal', 4.8], ['gal', 4.6], ['two2', 5.2], ['gal2', 6.1]];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'treasury', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const TAKE = { ba: 9.98, ga: 13.31 };    // the real takes (OpenRouter, 2026-12-11)
export const E = {
  BA: 2.6,                 // ba-wait starts (the ledger's gaps: .. "He's finally" at +4.5, "push your grand plan now!" at +7.5)
  GA: 13.2,                // ga-wait starts ("Our duke" +1.8, "Bruises" +4.9, "we keep Qi" +7.65, "and wait" +10.35)
  NURSE: 6.2,              // Haldor's left hand goes up to his bruise (it is there by the cut to him at 7.0)
  SMILE: 13.2 + 10.35,     // Galen's small smile, on "and wait"
  STAMP0: 0.9, STAMP_EVERY: 2.5,
};
export const NSTAMPS = Math.floor((END - 1.2 - E.STAMP0) / E.STAMP_EVERY) + 1;
export const LINES = [
  { id: 'ba-wait', who: 'bors', face: 'bors', start: E.BA, en: "Two campaigns, two humiliations... He's finally starting to respect you, Galen—push your grand plan now!",
    parts: [{ at: 0, en: 'Two campaigns, two humiliations...', zh: '连打两仗，连栽两回……' }, { at: 4.5, en: "He's finally starting to respect you, Galen—", zh: '君上总算服你了，管仲——' }, { at: 7.5, en: 'push your grand plan now!', zh: '趁现在推出你的大计吧！' }] },
  { id: 'ga-wait', who: 'galen', face: 'galen', start: E.GA, en: "Not yet. Our duke is stubborn and proud. Bruises alone won't cure him—we keep Qi running in the dark, and wait for the moment he sees it with his own eyes.",
    parts: [{ at: 0, en: 'Not yet.', zh: '还不到时候。' }, { at: 1.8, en: 'Our duke is stubborn and proud.', zh: '君上性子骄横、主意变得快。' }, { at: 4.9, en: "Bruises alone won't cure him—", zh: '光吃败仗还不够——' }, { at: 7.65, en: 'we keep Qi running in the dark,', zh: '咱们先暗中稳住国政，' }, { at: 10.35, en: 'and wait for the moment he sees it with his own eyes.', zh: '等他自己亲眼看清答案的那一刻。' }] },
];
export const STAMP_AT = i => E.STAMP0 + i * E.STAMP_EVERY;       // the putDown gesture's start; its `down` mark (the stamp on the page) is frame 15 on, .5 s
export const STAMP_DOWN = i => STAMP_AT(i) + 15 / FPS;
