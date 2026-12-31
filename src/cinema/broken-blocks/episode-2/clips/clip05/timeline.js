import { sequence } from '../../../../cineShots.js';
import { finisherSlowMo } from '../../../../cineCamera.js';

// Clip 5 (I.4's second half, "The double coup"), re-made 2026-12-27 on the user's note (NOTES B-55): Wylan's surprise attack on the seated Xander, his claim, the ministers' refusal, the guards called in, the chaos,
// and the ministers' bargain: whichever prince is home first takes the throne (clip 6's couriers shout it).
// Two clocks: the bodies run on SCENE time (E, CUTS below); the film runs slow on the two finishers (SWORD S10): warp(film t) -> scene time, film(scene s) -> film time.
export const FPS = 30;
const fr = t => Math.round(t * FPS);

// (2026-12-27, the sound: every time below is set from the recorded takes; "ends" is where the voice stops, not the file)
export const E = {
  XA: .4, WN: 4.65,         // Xander's jibe (ends 4.5); "No, cousin..." (4.94-6.65)
  DRAW: 7.25, GO: 7.5, AT: 8.85,  // SHING!; Wylan is off up the steps; at the throne
  RISE: 7.7, BOLT: 8.15,    // Xander is out of his seat, and runs for it
  T1: 9.55, CAT: 10.45,     // Wylan's cut (the first finisher); the crown caught
  WY: 11.95, WH: 19.05,     // wy-coup (ends 18.4); "All in favor?" (ends 20.6), two seconds of nothing, "Anyone?" (22.8-23.15)
  SHAKE: 23.55,             // five heads say no
  NC: 25.85, FLEE: 29.75,   // the eldest calls the guards (ends 29.0); the captains think better of it
  WW: 31.6, T2: 35.5,       // "Wait!" (ends 34.7, cut off by the blow's shot); the guard's cut (the second finisher)
  ND: 38.2,                 // "No duke!" (38.45-40.85)
  NW: 41.6, BACK: 45.75,    // "Who sits there next?" (ends 45.5); everybody steps back
  NH: 47.1, NJ: 49.52, SPAT: 52.2, H2: 0, J2: .92, H3: 1.72, J3: 3.3,   // Haldor! Jasper! Haldor! Jasper! (each on the other's heels)
  NE: 56.45, NR: 62.95, NY: 66.65, NO: 69.4,
};
const w1 = finisherSlowMo([{ t: E.T1, weight: 3, on: 'body', finisher: true }]);
const w2 = finisherSlowMo([{ t: w1.film(E.T2), weight: 3, on: 'body', finisher: true }]);
export const warp = t => w1(w2(t));
export const film = s => w2.film(w1.film(s));
const END1 = warp(w1.keys.at(-1).t), END2 = warp(w2.keys.at(-1).t);   // (scene time at which each slow motion is back at full speed)

// the shots, in scene time
export const CUTS = {
  court: 0, xan: 1.9, wy1: 4.65, dash: 7.6, cut: 8.9, down: END1, wylan: 11.85, seat: 15.05, seat2: 18.85,
  mins: 23.25, nobles: 25.55, doors: 29.05, wait: 31.6, blow: 34.75, down2: END2, chaos: 37.9, ring: 41.2,
  hal: 47.0, jas: 49.45, h2: E.SPAT - .06, j2: E.SPAT + E.J2 - .06, h3: E.SPAT + E.H3 - .06, j3: E.SPAT + E.J3 - .06,
  enough: 56.4, race: 62.85, idea: 66.45, ring2: 68.7, crown: 71.25,
};
const END_S = 73.4, list = Object.entries(CUTS);
export const SHOTS = sequence(0, list.map(([name, s], i) => ({ name, scene: 'keep', frames: fr(film(list[i + 1]?.[1] ?? END_S)) - fr(film(s)) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));

// the lines, `at` in scene time, `start` in film time. est: the recorded take's length (public/cinema-broken-e2/audio/manifest.json)
const L = (id, who, face, at, est, en, zh, o = {}) => ({ id, who, face, at, start: +film(at).toFixed(3), est, en, zh, ...o });
export const LINES = [
  L('xa-beg', 'xander', 'xander', E.XA, 3.97, 'Cousin Wylan! Come to beg for your stipend again?', '公孙无知！又来讨你的俸禄？'),
  L('wy-no', 'wylan', 'wylan', E.WN, 2.37, 'No, cousin...', '不，堂兄……'),
  L('wy-coup', 'wylan', 'wylan', E.WY, 6.72, 'You cut my stipend, Xander?! Now I take your throne!', '削我的俸禄？！现在王座归我了！',
    { parts: [{ at: 0, en: "You cut my stipend, Xander?!", zh: '削我的俸禄？！' }, { at: 4.25, en: "Now I take your throne!", zh: '现在王座归我了！' }] }),
  L('wy-hail', 'wylan', 'wylan', E.WH, 4.15, 'All in favor of Duke Wylan? ...Anyone?', '谁赞成寡人做国君？……有人吗？',
    { parts: [{ at: 0, en: "All in favor of Duke Wylan?", zh: '谁赞成寡人做国君？' }, { at: 3.7, en: "...Anyone?", zh: '……有人吗？' }] }),
  L('n-guards', 'noble0', 'noble0', E.NC, 3.2, 'Usurper! Guards! Cut him down!', '乱臣贼子！来人，拿下他！'),
  L('wy-wait', 'wylan', 'wylan', E.WW, 3.31, "Wait! I'm the Duke! I order you to—", '慢着！我是国君！我命令你们——'),
  L('n-noduke', 'noble4', 'noble4', E.ND, 2.94, 'No duke! We have no duke! Again!', '国君没了！国君又没了！'),
  L('n-who', 'noble2', 'noble2', E.NW, 4.07, 'Two dukes in one night. So... who sits there next?', '一夜没了两位国君。那……下一个谁来坐？',
    { parts: [{ at: 0, en: "Two dukes in one night.", zh: '一夜没了两位国君。' }, { at: 1.95, en: "So... who sits there next?", zh: '那……下一个谁来坐？' }] }),
  L('n-hal', 'noble1', 'noble1', E.NH, 2.28, "Prince Haldor! He's in Jura!", '公子小白！他在莒国！'),
  L('n-jas', 'noble3', 'noble3', E.NJ, 2.52, "Prince Jasper! He's in Luvale!", '公子纠！他在鲁国！'),
  L('n-hal2', 'noble1', 'noble1', E.SPAT + E.H2, 0.78, 'Haldor!', '小白！'),
  L('n-jas2', 'noble3', 'noble3', E.SPAT + E.J2, 0.66, 'Jasper!', '公子纠！'),
  L('n-hal3', 'noble1', 'noble1', E.SPAT + E.H3, 1.43, 'HALDOR!', '小白！！'),
  L('n-jas3', 'noble3', 'noble3', E.SPAT + E.J3, 0.76, 'JASPER!', '公子纠！！'),
  L('n-enough', 'noble0', 'noble0', E.NE, 6.32, 'Enough! Call them both home. Whichever prince gets here first takes the throne!', '够了！两位都召回来！谁先进城，谁就是国君！',
    { parts: [{ at: 0, en: 'Enough! Call them both home.', zh: '够了！两位都召回来！' }, { at: 3.1, en: 'Whichever prince gets here first takes the throne!', zh: '谁先进城，谁就是国君！' }] }),
  L('n-race', 'noble4', 'noble4', E.NR, 3.37, "We're choosing a duke... by a race?", '选国君……靠赛跑？',
    { parts: [{ at: 0, en: "We're choosing a duke...", zh: '选国君……' }, { at: 2.3, en: "...by a race?", zh: '……靠赛跑？' }] }),
  L('n-you', 'noble0', 'noble0', E.NY, 1.95, 'Would you rather sit there yourself?', '要不……你来坐？'),
  L('n-ok', 'noble4', 'noble4', E.NO, 1.52, '...A race it is.', '……还是赛跑吧。'),
];
