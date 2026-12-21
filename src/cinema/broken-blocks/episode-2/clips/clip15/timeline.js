import { sequence } from '../../../../cineShots.js';
import * as DR from '../../../../cineDrum.js';
import { PT } from '../clip12/battle.js';

// Clip 15 (III.5, the third drum and the countercharge; the re-made Battle of Longspoon, 2026-12-12): the shots, the battle time each shot shows, the times of what happens, the drums' strikes, the lines.
// The battle is clip12/battle.js, one record for clips 12-16; this clip is its seconds 70 (Qi's third drum) to 96 (the rout). The plan is clips/clip15/ANNOTATED_STORY.md.
//   0.0-3.0    d3     Qi's third drum: two spent drummers at their colossal drums (DRUMMING S11)
//   3.0-6.3    gasp   three of Qi's swordsmen in the mud, leaning on their shields, eyes on the silent ridges
//   6.3-11.15  ha1    ha-drum3b (from 6.5, 6.33 s; B-32, the user: "don't use the word kill. Replace with defeat"): Haldor screaming, his golden sword whipped up and waved
//   11.15-12.9 ha2    "Defeat them ALL!": the two who lead Qi, Bors looking away
//   12.9-15.5  trudge Qi's foot comes on at a walk, from behind its mass (CROWD S7's angle)
//   15.5-17.8  sees   Corin at the covered drum: his eyes flash
//   17.8-20.6  rip    the cloth torn off the drum, the mallet taken up (DRUMMING S13)
//   20.6-35.4  co-drum2 (from 20.4, 14.96 s; was co-drum, 12.11 s): c1 Corin from low | lu Lucian listening | c3 Corin close | res the reserves behind the mounds | unc the drummers rip their cloths | chg the mallet goes up
//   32.7       Luvale's drum (the battle's 79.6): from the shot it falls in, the film is the battle's own time
//   32.4-34.9  thun   Corin's first three blows, from above the skin, the lens shaken by each (S14); the row erupts on the second | 34.9-37.1 cho the row of drums answers as one, two sticks each (S15)
//   37.1-38.8  leap   the reserves over the mounds, at the lens; the row doubles its beat on the cut (S7) | 38.8-39.9 drm one of the row close, the doubled beat (S8)
//   39.9-42.1  gates  the wall swings open, from above (a turning wide) | 42.1-43.7 thru through the north gate over the heads | 43.7-45.6 cut a banner goes down with its bearer
//   45.6-47.5  flank  both sides of the bogged horse | 47.5-48.9 run3 three of Qi's run at the lens | 48.9-51.7 rear Haldor's horse rears and wheels | 51.7-55.5 rout, Qi's host in flight
// (2026-12-12, change 2 of the battle and the user's first note, B-06 "the drumming is not intense at all": Luvale's drum is on the screen 6.7 s, not 2.2: three great blows, the row's two-stick answer, its doubled beat)
// (the Opus Longspoon builder, round 01 of clip 15, 2026-12-13: every countercharge beat a copy of the army-rush test's scene, and every line on its speaker. res 4.5 s: Corin speaks "Time to fight back!
//  Luvale-UNCOVER THE DRUMS!" before the host behind him (ARMY_RUSH S2's leaderCam); unc 0.7 s: the cloths off on his word; chg 2.1 s: "Cavalry-RIDE!". The order after the row's answer: gates (82.0, the wall
//  swings open, ARMY_RUSH S20's lens over the hidden cavalry), thru (83.7, the rider who makes the cut rides out, S7), drm (the doubled beat), leap (84.2, the charge through the gap at a low lens, S9), cut (the
//  record's blade from the saddle on a bearer, S21, continuous with thru); the row doubles its beat from drm. Second pass: the order gates, drm, leap, thru, cut (the battle's time runs on through them);
//  thru's clock is set in clip15.js from the cut's (the browser's record has its own first blade from a Luvale saddle on a bearer: node's differs); rear 2.2 s (the wheel came into the lens), rout 4.4 s to the 96th second)
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { ha: 6.328, co: 14.96 };   // (B-32: ha-drum3b, its phrases at 0.06, 1.17, 2.92, 4.04 ("a THIRD time") and 5.10 ("Defeat them ALL!"); ha-drum3's were 0.02, 1.08, 2.67 and 4.85)                 // public/cinema-broken-e2/audio/manifest.json
const parts = [['d3', 3.0], ['gasp', 3.3], ['ha1', 4.85], ['ha2', 1.75], ['trudge', 2.6], ['sees', 2.3], ['rip', 2.8], ['c1', 1.0], ['f1', 1.5], ['lu', .8], ['f2', 1.0], ['c3', 1.4], ['f3', 2.1], ['res', 3.8], ['unc', 1.4], ['chg', 2.1],
  ['thun', 2.5], ['cho', 2.2], ['gates', 2.0], ['drm', 1.3], ['rise', 1.6], ['leap', 1.7], ['thru', 1.6], ['cut', 1.9], ['wheel', 1.8], ['run3', 1.4], ['rear', 2.2], ['meet', 1.95], ['clash', 1.0], ['struck', 1.6], ['draw', 1.2], ['felled', 2.05], ['rout', 2.6], ['chase', 1.8]];
// (B-27/B-28, 2026-12-14: Corin's three lines each over one tiring drum, DRUMMING S9 -> S10 -> S11 (f1, f2, f3, inside c1/lu/c3's old 7.8 s); `rise` the hidden cavalry sitting up and pushing off (HORSE_RIDING II `start`,
//  MAGIC_VFX S17); `flank` gone; after the cut: `wheel` Qi's last riders wheel and ride at Luvale's (HORSE_RIDING VII groups7), `meet` and `clash` the two troops through each other (first7, clash7), `struck` the Qi rider
//  shot from his horse (IV struck4), `draw` and `felled` a mounted archer of Luvale's looses at a spent swordsman of Qi's, who goes down where he stands (IV draw3; ARCHERY's struck man). The clip grows by 9.1 s)   // (round 02, the reviews X-6/B-08 and X-9/M-03: unc long enough for the cloths to leave on screen, 0.7 s from res; rout at S24's 2.6 s, then CROWD_SHOTS S7 over the pursuit to the battle's 96)
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'keep', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
const HA = 6.5, CO = 20.4, TB = S.thun + .3;                    // the two lines; Luvale's drum (the blow lands 9 frames into its shot: the mallet is seen coming down)
/** The battle's time a shot opens on (clip12/battle.js PT). Before Luvale's drum every shot shows a place where nothing of the battle's own moves at that time, or a stretch of the battle in order (d3 70, trudge 72.6);
 *  from `thun` the film runs with the battle, and three pairs of shots look at two places at one time (cut and flank, run3 and rear). The first frame is the battle's 70, the last its 96. */
export const BT0 = { d3: PT.drum3, gasp: 70.3, ha1: 71.6, ha2: 76.2, trudge: 73.6, sees: 75.2, rip: 76, c1: 76, lu: 76, c3: 76, res: 76.0, unc: 77.1, chg: 77.1,
  thun: PT.drumLu - .3, cho: PT.drumLu - .2, leap: 84.2, drm: PT.drumLu + 3.6, gates: PT.gates, thru: 83.7, cut: 86.5, run3: 89.0, rear: 89.4, rout: 91.6, chase: 94.2,
  f1: 76, f2: 76, f3: 76, rise: 85.2, wheel: 87.4, meet: 89.9, clash: 90.9, struck: 91.6, draw: 90.0, felled: 91.0 };   // (rise, wheel, meet, clash, struck, draw and felled are set in clip15.js from what the kits solve)
// (change 2: the gasping three at 70.3, after the third drum, spent by spirit; the walk to the boards 73.6; the drum shots 79.3-81.8 and the row 79.4-81.6 look at two places at one time; the gates from their
//  swing (82.0) to Corin's leaving the drum for his horse (PT.toHorse 84.2), so no lens sees the leaders between 84.2 and their riding out at 92.3; thru from PT.out)
export const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
export const btOf = (t, shot = shotAt(t)) => BT0[shot.name] + (t - shot.at);
export const E = {
  HA, CO, TB,
  // ---- Haldor: the sword whipped up on "Cowards!", swung over to his left on "Why", back up and held shaking through "Beat the drums", cut down toward the wall on "Defeat them ALL!"
  UP: HA - .12, SWAY1: HA + 1.24, SWAY2: HA + 2.8, THIRD: HA + 4.15, KILL: HA + 5.12, HORSE_TOSS: [HA + .45, HA + 3.15, HA + 5.22],   // (B-32: on ha-drum3b's phrases; KILL is the mark of "Defeat them ALL!")
  // ---- Corin at the drum (DRUMMING S13's cues: his hand to the cloth, his hand to the mallet)
  FLASH: S.sees + 1.05, TAKE_M: S.rip + .15, PULL: S.rip + .95,   // (the lead, 2026-12-13 00:05: the stick taken up from the cloth first, then the cloth ripped off with the other hand)
  SPIRIT: CO + .27, FADES: CO + 2.85, THIRD_C: CO + 4.58, SPENT: CO + 5.69, NOW: CO + 8.46, UNCOVER: CO + 11.73, CHARGE: CO + 14.15,   // (co-drum2, 14.96 s: "Time to fight back!" at 8.46, "Luvale-UNCOVER THE DRUMS" 10.9/11.73, "Cavalry-RIDE" 13.27/14.15)
  RISE: CO + 8.46,           // the reserves' heads come up on "NOW, Luvale"
  UNC: S.unc + .12,          // the drummers' hands go to their cloths
  // ---- the battle's own moments, at the film's time (film = battle - 46.9 from `thun`)
  LEAP: S.leap - .25, GATES: S.gates + .5, OUT: S.thru, BREAKS: S.cut + .3,      // (the reserves rise at the end of cho; the boards swing from 82.5; Qi breaks in the cut's shot)
  CUTAT: S.cut + .9,          // the blade that takes the banner's bearer
  REAR: S.rear + .25,        // Haldor's horse goes up (the battle's 89.65)
  WHEEL: S.rear + 1.35,
};
// ================================================================== the drums: one list of strikes a drum, the picture's and the sound's (cineDrum: never a drum sound at a typed time)
/** Qi's third drum: six colossal drums, one mallet each, spent (DRUMMING S11: late, weak, strokes dropped), each slower and worse than the one before; the last stroke falls under Haldor's last word. */
const third = (i) => { const more = [0, .1, -.08, .06, -.05, .12][i], from = .14 + [0, .11, .05, .19, .08, .26][i];
  const a = DR.humanize(DR.drumBeats({ from, to: 3.3, bpm: 66, hands: 'R', power: [.9, .6] }), { seed: 151 + i, spread: .02, tired: Math.min(1, .85 + more) });
  const b = DR.humanize(DR.drumBeats({ from: from + 3.64, to: 10.6, bpm: 52, hands: 'R', power: [.62, .4] }), { seed: 161 + i, spread: .03, tired: 1 });
  const c = DR.humanize(DR.drumBeats({ from: from + 11.2, to: 15.2, bpm: 40, hands: 'R', power: [.42, .3] }), { seed: 171 + i, spread: .04, tired: 1 }).filter((s, k) => (k + i) % 2 === 0);
  // (B-28, under Corin's three lines: the first drum fresh, every stroke full and together; the second flatter and spreading; the third late, weak, strokes dropped: DRUMMING S9, S10, S11 as a set)
  const f1 = DR.humanize(DR.drumBeats({ from: S.f1 + .06 + .02 * i, to: S.lu - .04, bpm: 100, hands: 'R', power: [1.2, 1.05] }), { seed: 191 + i, spread: .008 });
  const f2 = DR.humanize(DR.drumBeats({ from: S.f2 + .1 + [0, .09, .05, .14, .07, .18][i], to: S.c3 - .04, bpm: 74, hands: 'R', power: [.8, .58] }), { seed: 201 + i, spread: .03, tired: .5 });
  const f3 = DR.humanize(DR.drumBeats({ from: S.f3 + .25 + [0, .21, .1, .3, .15, .38][i], to: S.res - .1, bpm: 42, hands: 'R', power: [.42, .28] }), { seed: 211 + i, spread: .05, tired: 1 }).filter((s, k) => (k + i) % 2 === 0);
  return [...a, ...b, ...c, ...f1, ...f2, ...f3].sort((x, y) => x.t - y.t); };
export const QI_STRIKES = [0, 1, 2, 3, 4, 5].map(third);
export const QI_TIRED = t => t >= S.f1 && t < S.lu ? 0 : t >= S.f2 && t < S.c3 ? .5 : Math.min(1, .82 + .02 * t);
/** Corin at the command drum: one great blow alone (Luvale's drum, the battle's 79.6), then one every 0.8 s, each harder, until he leaves the drum for his horse (the gates' shot ends on PT.toHorse). */
export const LORD_STRIKES = Array.from({ length: Math.floor((S.drm - .3 - TB) / .8) + 1 }   /* (B-27: to the gates' end, the battle's 84, when the record has him in the saddle) */, (_, k) => TB + .8 * k).map((t, i) => ({ t: +t.toFixed(4), hand: 'R', power: +Math.min(1.42, 1.3 + .03 * i).toFixed(2) }));
/** Luvale's ten drums (DRUMMING S15, then S7's doubling): from his second blow they answer as one, two sticks each, the right with his blow and the left between (75 a minute a hand); on the cut to the leap
 *  the beat doubles for the charge (150 a minute a hand, every fourth stroke hard), to the end of the clip. */
export const ANSWER = [{ from: TB + .8, to: S.drm - .01, bpm: 75, hands: 'RL', power: 1.15, accent: 2, accentBy: .25 }, { from: S.drm, to: END + .5, bpm: 150, hands: 'RL', power: 1.08, accent: 4, accentBy: .25 }];
export const LU_STRIKES = Array.from({ length: 10 }, (_, i) => DR.humanize(DR.drumBeats(ANSWER), { seed: 181 + i, spread: .012 }));

export const LINES = [
  { id: 'ha-drum3b', who: 'haldor', face: 'haldor', start: HA, en: "Cowards! Why aren't you moving?! Beat the drums a THIRD time! Defeat them ALL!",
    parts: [{ at: 0, en: "Cowards! Why aren't you moving?!", zh: '废物！怎么全不动了？！' }, { at: 2.75, en: 'Beat the drums a THIRD time!', zh: '擂第三通鼓！' }, { at: 5.08, en: 'Defeat them ALL!', zh: '给寡人把他们全部击败！' }] },
  { id: 'co-drum2', who: 'corin', face: 'corin', start: CO, en: 'First drum fires their spirit! Second drum fades! By the third—they are completely spent! Time to fight back! Luvale—UNCOVER THE DRUMS! Cavalry—RIDE!',
    parts: [{ at: 0, en: 'First drum fires their spirit!', zh: '一鼓作气，' }, { at: 2.85, en: 'Second drum fades!', zh: '再而衰，' }, { at: 4.5, en: 'By the third—they are completely spent!', zh: '三而竭！彼竭我盈，故克之！' }, { at: 8.4, en: 'Time to fight back!', zh: '反击的时候到了！' }, { at: 10.8, en: 'Luvale—UNCOVER THE DRUMS!', zh: '鲁军——揭鼓！' }, { at: 13.2, en: 'Cavalry—RIDE!', zh: '骑兵——冲锋！' }] },
];
